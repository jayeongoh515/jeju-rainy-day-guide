#!/usr/bin/env python3
"""내 컴퓨터에서 AI 추천을 시험하는 테스트 서버 (127.0.0.1 전용, 외부에서 접속 불가).

하는 일
  1) app/ 폴더의 앱 화면을 보여 줌            GET  /
  2) 앱의 설정을 '테스트 서버 연결'로 덮어씀    GET  /config.local.js  (파일이 아니라 서버가 즉석에서 만듦)
  3) 화면의 AI 요청을 받아 test-ai/inbox/ 에 넣고, 하위 에이전트(AI 역할)가 test-ai/outbox/ 에 쓴 답을 기다렸다가 돌려줌
                                              POST /api/recommend
  4) 하위 에이전트가 살아 있는지 알려 줌       GET  /api/status

API 키를 쓰지 않습니다. 실행:  python3 tools/ai-test-server.py   (기본 포트 8787)
"""
import json, mimetypes, os, sys, time, uuid
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "app"
TONE = ROOT / "docs" / "콘셉트.md"
RUN = ROOT / "test-ai"                     # 실행 중에만 쓰는 폴더 (.gitignore 대상)
INBOX, OUTBOX, DONE = RUN / "inbox", RUN / "outbox", RUN / "done"
ALIVE = RUN / "agent-alive"                # 하위 에이전트가 살아 있다는 표시(계속 갱신됨)
PORT = int(os.environ.get("PORT", "8787"))
WAIT_SEC = 110                             # AI 답을 기다리는 최대 시간
ALIVE_SEC = 150                            # 이 시간 안에 갱신돼야 '살아 있음'

for d in (INBOX, OUTBOX, DONE):
    d.mkdir(parents=True, exist_ok=True)

def agent_alive():
    try:
        return time.time() - ALIVE.stat().st_mtime < ALIVE_SEC
    except FileNotFoundError:
        return False

class H(BaseHTTPRequestHandler):
    server_version = "AITest/1"

    def log_message(self, fmt, *a):
        sys.stderr.write("[%s] %s\n" % (time.strftime("%H:%M:%S"), fmt % a))

    def send(self, code, body, ctype="application/json; charset=utf-8"):
        if isinstance(body, (dict, list)):
            body = json.dumps(body, ensure_ascii=False)
        if isinstance(body, str):
            body = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/config.local.js":
            cfg = {"enabled": True, "endpoint": "/api/recommend", "model": "test-subagent",
                   "timeoutMs": (WAIT_SEC + 5) * 1000}
            return self.send(200, "window.AI_CONFIG_LOCAL=" + json.dumps(cfg) + ";", "application/javascript; charset=utf-8")
        if path == "/api/status":
            return self.send(200, {"agentAlive": agent_alive(), "pending": len(list(INBOX.glob("*.json")))})
        rel = "index.html" if path in ("/", "") else path.lstrip("/")
        f = (APP / rel).resolve()
        if APP not in f.parents and f != APP or not f.is_file():
            return self.send(404, {"error": "not_found"})
        ctype = mimetypes.guess_type(str(f))[0] or "application/octet-stream"
        if f.suffix in (".html", ".js", ".md", ".css", ".json"):
            ctype += "; charset=utf-8"
        return self.send(200, f.read_bytes(), ctype)

    def do_POST(self):
        if self.path.split("?")[0] != "/api/recommend":
            return self.send(404, {"error": "not_found"})
        try:
            n = int(self.headers.get("Content-Length", "0"))
            body = json.loads(self.rfile.read(n).decode("utf-8"))
            assert isinstance(body.get("input"), dict) and isinstance(body.get("system"), str)
        except Exception:
            return self.send(400, {"error": "bad_request"})
        if not agent_alive():
            return self.send(503, {"error": "agent_not_running"})
        rid = uuid.uuid4().hex[:12]
        tone = TONE.read_text(encoding="utf-8") if TONE.exists() else ""
        req = {"id": rid, "system": body["system"], "toneGuide": tone, "input": body["input"]}
        tmp = INBOX / (rid + ".tmp")
        tmp.write_text(json.dumps(req, ensure_ascii=False, indent=1), encoding="utf-8")
        tmp.rename(INBOX / (rid + ".json"))            # 다 쓴 뒤에 이름을 바꿔서 반쯤 쓴 파일을 읽지 않게 함
        out = OUTBOX / (rid + ".json")
        t0 = time.time()
        while time.time() - t0 < WAIT_SEC:
            if out.exists():
                try:
                    ans = json.loads(out.read_text(encoding="utf-8"))
                except Exception:
                    return self.send(502, {"error": "agent_answer_not_json"})
                out.rename(DONE / (rid + ".answer.json"))
                return self.send(200, {"answer": ans})
            time.sleep(0.4)
        (INBOX / (rid + ".json")).unlink(missing_ok=True)
        return self.send(504, {"error": "agent_timeout"})

if __name__ == "__main__":
    print("AI 테스트 서버: http://127.0.0.1:%d/  (이 컴퓨터에서만 열립니다)" % PORT, flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
