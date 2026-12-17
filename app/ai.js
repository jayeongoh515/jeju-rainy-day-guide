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
  // task: 'course'(코스 짜기, 기본) | 'revise'(말로 코스 고치기) | 'replace'(닫은 곳 대체) | 'taxi'(택시 기사님께 한국어 문장)
  function buildRequest({ task, conditions, candidates, userNote, ruleIds, count, adjacency, course, closed, currentCourse, place, materials }) {
    const req = {
      version: VERSION,
      task: task || 'course',
      conditions,
      adjacency: adjacency || {},
      userNote: maskNote(userNote).slice(0, cfg().maxNoteLength || 120),
      candidates: candidates || [],
      ruleCourse: ruleIds || [],
      count: count || 0
    };
    if (course) req.course = course;               // replace: 남는 코스 [{id, region}]
    if (closed) req.closed = closed;               // replace: 닫은 장소 {id, region, type}
    if (currentCourse) req.currentCourse = currentCourse; // revise: 지금 코스의 id 순서
    if (materials) req.materials = materials;      // 재료: toneExamples, unavailable, standardSentences(taxi)
    if (place) req.place = place;                  // taxi: {id, region, order, total}
    return req;
  }

  // 이동수단·지역 규칙: 버스·도보는 한 지역, 렌터카·택시는 이웃한 2개 지역까지
  function regionsOk(regions, move, adjacency) {
    const rs = [...new Set(regions)];
    const carLike = move === '렌터카' || move === '택시';
    if (!carLike && rs.length > 1) return false;
    if (rs.length > 2) return false;
    if (rs.length === 2 && adjacency && Object.keys(adjacency).length) {
      const [a, b] = rs;
      if (!((adjacency[a] || []).includes(b) || (adjacency[b] || []).includes(a))) return false;
    }
    return true;
  }

  // ---- 답 검사에 쓰는 도구 ----
  let known = []; // 앱이 가진 장소 25곳의 이름 (이 밖의 장소 이름이 답에 나오면 버림)
  function setKnownPlaces(list) { known = (list || []).map(norm); }
  function norm(t) { return String(t).replace(/[\s·.,!?'"“”‘’()\[\]\-]/g, ''); }
  const inKnown = (t) => { const n = norm(t); return known.some(k => k.includes(n) || n.includes(k)); };
  // 두 글에 같은 6글자 이상 구절이 있으면 되풀이로 봄
  function overlap(a, b, n = 6) {
    a = norm(a); b = norm(b);
    if (!a || !b) return false;
    if (a.length < n || b.length < n) return a === b;
    for (let i = 0; i + n <= a.length; i++) if (b.includes(a.slice(i, i + n))) return true;
    return false;
  }
  const PLACE_RE = /[가-힣A-Za-z0-9]+(?:미술관|박물관|기념관|오름|해변|해수욕장|폭포|공원|시장|전시관|성당|동굴|올레)/g;
  const NOTE_PLACE_RE = /[가-힣A-Za-z0-9]{2,}(?:미술관|박물관|기념관|오름|해변|해수욕장|폭포|공원|시장|전시관|성당|동굴|올레|일출봉|한라산|우도|봉|산|섬)/g;
  const WALK_RE = /산책|걸어|걷|도보|둘러\s*보며\s*걸/;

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
    if (req.task === 'taxi') return validateTaxi(data, req);
    const isReplace = req.task === 'replace';
    const minN = isReplace ? 1 : 2, maxN = isReplace ? 2 : req.count;
    if (!str(data.summary, 300)) return { ok: false, reason: 'bad_summary' };
    if (!Array.isArray(data.picks) || data.picks.length < minN || data.picks.length > maxN) return { ok: false, reason: 'bad_count' };
    const allowed = new Set(req.candidates.map(c => c.id));
    const byId = Object.fromEntries(req.candidates.map(c => [c.id, c]));
    const cond = req.conditions || {};
    const note = req.userNote || '';
    const walkSensitive = !!cond.walkLess || /걷|도보|적게/.test(note);
    const seen = new Set();
    const picks = [];
    let droppedTips = 0;
    for (const p of data.picks) {
      if (!p || !allowed.has(p.id)) return { ok: false, reason: 'unknown_id' };
      if (seen.has(p.id)) return { ok: false, reason: 'duplicate_id' };
      if (!str(p.reason, 120)) return { ok: false, reason: 'bad_reason' };
      if (p.tip != null && !str(p.tip, 120)) return { ok: false, reason: 'bad_tip' };
      // 팁 정리(답을 버리지 않고 팁만 뺌): reason을 되풀이하거나, 후보의 팁을 그대로 옮기거나, 걷기 적게와 어긋나면 뺌
      let tip = p.tip ? p.tip.trim() : '';
      if (tip && (overlap(tip, p.reason) || overlap(tip, byId[p.id].tip || '') || (walkSensitive && WALK_RE.test(tip)))) { tip = ''; droppedTips++; }
      seen.add(p.id);
      picks.push({ id: p.id, reason: p.reason.trim(), tip });
    }
    // 이동수단·지역 규칙: 버스·도보는 한 지역, 렌터카·택시는 이웃한 2개 지역까지, 걷기 적게는 최대 2개 지역
    if (isReplace) {
      // 대체 장소: 남는 코스의 지역과 합쳐도 규칙을 지켜야 함 (각각 따로 따짐)
      const keep = (req.course || []).map(c => c.region);
      for (const p of picks) if (!regionsOk([...keep, byId[p.id].region], cond.move, req.adjacency)) return { ok: false, reason: 'region_violation' };
    } else if (!regionsOk(picks.map(p => byId[p.id].region), cond.move, req.adjacency)) return { ok: false, reason: 'region_violation' };
    // 후보에 없는 장소 이름이 글에 나오면 버림 (사용자가 요청에 쓴 이름을 따라 쓴 경우 포함)
    const texts = [data.summary, ...picks.map(p => p.reason), ...picks.map(p => p.tip)].join(' ');
    if (known.length) {
      for (const m of (texts.match(PLACE_RE) || [])) if (!inKnown(m)) return { ok: false, reason: 'unknown_place_in_text' };
      for (const m of (note.match(NOTE_PLACE_RE) || [])) if (!inKnown(m) && texts.includes(m)) return { ok: false, reason: 'echoes_outside_place' };
    }
    return { ok: true, answer: { summary: data.summary.trim(), picks, droppedTips } };
  }

  // 택시 기사님께 보여 줄 한국어 문장: 장소 이름·주소는 앱이 따로 보여 주므로 AI는 문장만 씀. 숫자(요금·전화번호)와 주소는 못 쓰게 막음
  function validateTaxi(data, req) {
    if (!str(data.korean, 120) || !/[가-힣]/.test(data.korean)) return { ok: false, reason: 'bad_korean' };
    if (/\d|https?:|www\./i.test(data.korean)) return { ok: false, reason: 'number_in_sentence' };
    const lang = (req.conditions || {}).language;
    if (lang !== 'ko' && !str(data.meaning, 200)) return { ok: false, reason: 'bad_meaning' };
    const texts = data.korean + ' ' + (data.meaning || '');
    if (known.length) for (const m of (texts.match(PLACE_RE) || [])) if (!inKnown(m)) return { ok: false, reason: 'unknown_place_in_text' };
    return { ok: true, answer: { korean: data.korean.trim(), meaning: lang === 'ko' ? '' : (data.meaning || '').trim() } };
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

  window.JejuAI = { isEnabled, loadSystemPrompt, buildRequest, maskNote, setKnownPlaces, validate, regionsOk, ask };
})();
