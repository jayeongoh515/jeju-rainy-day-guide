// AI 연결 담당: 요청 만들기 → 보내기 → 답 검사. 화면은 건드리지 않습니다.
// 설정은 config.js, 고정 지시는 prompts/system-prompt.md에서 읽습니다.
(function () {
  // 설정: config.js(올라감) 위에 config.local.js(내 컴퓨터에만 있고 올라가지 않음)가 있으면 덮어씀
  const cfg = () => Object.assign({}, window.AI_CONFIG || {}, window.AI_CONFIG_LOCAL || {});
  const VERSION = 1;
  let promptCache = null;

  function isEnabled() { const c = cfg(); return !!(c.enabled && c.endpoint); }

  async function loadSystemPrompt() {
    if (promptCache) return promptCache;
    const r = await fetch(cfg().systemPromptPath || 'prompts/system-prompt.md', { cache: 'no-cache' });
    if (!r.ok) throw new Error('prompt');
    promptCache = await r.text();
    return promptCache;
  }

  // 사용자가 적은 글에서 이메일·전화번호·긴 숫자를 지우고 보냄 (개인정보를 AI에게 넘기지 않기 위함)
  function maskNote(t) {
    return String(t || '')
      .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '')
      .replace(/\+?\d[\d\s().-]{6,}\d/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  // AI에게 보낼 요청의 형식 (prompts/system-prompt.md의 '요청의 형식'과 같음)
  function buildRequest({ conditions, candidates, userNote, ruleIds, count }) {
    return {
      version: VERSION,
      conditions,
      userNote: maskNote(userNote).slice(0, cfg().maxNoteLength || 120),
      candidates,
      ruleCourse: ruleIds || [],
      count
    };
  }

  const str = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

  // 받은 답이 약속한 형식인지 검사: 후보에 없는 id가 하나라도 있으면 통째로 버림
  function validate(data, req) {
    if (typeof data === 'string') {
      try { data = JSON.parse(data.replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim()); }
      catch (e) { return { ok: false, reason: 'not_json' }; }
    }
    if (!data || typeof data !== 'object') return { ok: false, reason: 'not_object' };
    // AI가 약속한 '답할 수 없음' 형식: 코스는 없고 이유만 있음
    if (data.error !== undefined) {
      const known = ['no_candidates', 'request_not_possible'];
      return { ok: false, reason: known.includes(data.error) ? 'ai_' + data.error : 'ai_error' };
    }
    if (!str(data.summary, 300)) return { ok: false, reason: 'bad_summary' };
    if (!Array.isArray(data.picks) || data.picks.length < 2 || data.picks.length > req.count) return { ok: false, reason: 'bad_count' };
    const allowed = new Set(req.candidates.map(c => c.id));
    const seen = new Set();
    const picks = [];
    for (const p of data.picks) {
      if (!p || !allowed.has(p.id)) return { ok: false, reason: 'unknown_id' };
      if (seen.has(p.id)) return { ok: false, reason: 'duplicate_id' };
      if (!str(p.reason, 120)) return { ok: false, reason: 'bad_reason' };
      if (p.tip != null && !str(p.tip, 120)) return { ok: false, reason: 'bad_tip' };
      seen.add(p.id);
      picks.push({ id: p.id, reason: p.reason.trim(), tip: p.tip ? p.tip.trim() : '' });
    }
    return { ok: true, answer: { summary: data.summary.trim(), picks } };
  }

  // 결과: {ok:true, answer} 또는 {ok:false, reason}. 실패해도 예외를 던지지 않음 → 화면은 규칙 추천으로 대신함
  async function ask(req) {
    if (!isEnabled()) return { ok: false, reason: 'disabled' };
    const c = cfg();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), c.timeoutMs || 15000);
    try {
      const system = await loadSystemPrompt();
      const res = await fetch(c.endpoint, {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, c.headers || {}),
        body: JSON.stringify({ system, input: req, model: c.model || undefined }),
        signal: ctrl.signal
      });
      if (!res.ok) return { ok: false, reason: 'http_' + res.status };
      let data = await res.json();
      if (data && data.answer !== undefined) data = data.answer;
      return validate(data, req);
    } catch (e) {
      return { ok: false, reason: e && e.name === 'AbortError' ? 'timeout' : 'error' };
    } finally { clearTimeout(timer); }
  }

  window.JejuAI = { isEnabled, loadSystemPrompt, buildRequest, maskNote, validate, ask };
})();
