/* 여러 태블릿의 놀이 기록 모으기. 수학 공책(math/net.js)과 같은 방식이고, 같은 비공개 저장소에 놀이터 것만 p/ 폴더에 따로 올린다.
   - 연결 열쇠는 부모님이 넣은 태블릿 안에만 있고, 이 코드와 기록 파일에는 들어가지 않는다.
   - 가족용 앱에는 열쇠가 미리 들어 있다(window.PG_KEY). 앱을 만들 때만 넣고 공개 저장소와 웹에는 없다.
   - 같은 브라우저에서 수학 공책을 이미 연결했으면 그 연결을 그대로 쓴다.
   - 아이 이름은 보내지 않는다. k1, k2, k3로만 적는다.
   - 태블릿마다 자기 파일에만 쓰므로 서로 덮어쓰지 않는다. 인터넷이 없으면 표시해 두었다가 이어지면 올린다. */
window.PGNet = (() => {
  'use strict';
  const KEY = 'pg.net', MATH = 'mathbook-net', { raw, IDS } = window.PGPlay, API = 'https://api.github.com/repos/';
  let c = null, source = null, clean = null, cache = {}, state = '', busy = null, timer = 0, pulling = null, onlySend = false; const subs = new Set(), by = {};
  const db = new Promise(ok => { try { const q = indexedDB.open('pg-net', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch (e) { ok(null); } });
  const put = (k, v) => db.then(b => { try { if (b) b.transaction('s', 'readwrite').objectStore('s').put(v, k); } catch (e) {} });
  const get = k => db.then(b => b && new Promise(ok => { try { const q = b.transaction('s').objectStore('s').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); } catch (e) { ok(null); } }));
  const keep = () => { if (c) raw.set(KEY, c); };
  const tell = s => { if (s !== undefined) state = s; subs.forEach(f => f()); };
  const call = (path, o = {}) => { const ab = new AbortController(), t = setTimeout(() => ab.abort(), 20000); return fetch(API + c.repo + path, { cache: 'no-store', signal: ab.signal, ...o, headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', Authorization: 'Bearer ' + c.token } }).finally(() => clearTimeout(t)); };
  const b64 = s => { const b = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(o); };
  const un64 = s => new TextDecoder().decode(Uint8Array.from(atob(s), x => x.charCodeAt(0)));
  const why = r => r.status === 401 ? 'key' : r.status === 403 || r.status === 404 ? 'deny' : 'net';
  const newDev = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), x => x.toString(16).padStart(2, '0')).join('');
  const fresh = (repo, token, from) => ({ repo, token, from, dev: (c && c.dev) || (raw.get(KEY) || {}).dev || newDev(), sha: {}, todo: {}, seen: 0 });
  const month = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

  /* 이번 주 등수: p/태블릿/rank.json 하나에 이 기기의 점수를 담고, 다른 태블릿 것은 RN에 받아 둔다. 합치는 일은 rank/score.js가 한다.
     별명과 k1, k2, k3만 올리고 어느 아이인지(kid)는 올리지 않는다 */
  const RN = 'pg.rank.net', hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length; };
  const rankBody = () => { const s = raw.get('pg.rank'); if (!s || !(Object.keys(s.best || {}).length || Object.keys(s.gone || {}).length || (s.players || []).some(p => p.nat))) return ''; return JSON.stringify({ v: 1, players: (s.players || []).map(({ key, nick, face, nat }) => ({ key, nick, face, nat })), gone: s.gone, weeks: s.weeks, best: s.best }); };
  function rank() { if (!c) return; const b = rankBody(); if (b && hash(b) !== c.ranked) { c.todo.rank = Math.random(); keep(); later(onlySend ? 4000 : 500); } }
  async function pullRank(tree) {
    const old = raw.get(RN) || {}, now = {}; let n = 0;
    for (const f of tree) { const m = /^p\/([0-9a-f]{8})\/rank\.json$/.exec(f.path); if (!m || m[1] === c.dev) continue; now[m[1]] = old[m[1]];
      if (!old[m[1]] || old[m[1]].sha !== f.sha) { const g = await call('/git/blobs/' + f.sha); if (g.ok) try { now[m[1]] = { sha: f.sha, doc: JSON.parse(un64((await g.json()).content.replace(/\s/g, ''))) }; n++; } catch (e) {} if (!now[m[1]]) delete now[m[1]]; } }
    if (c && (n || Object.keys(old).some(d => !now[d]))) { raw.set(RN, now); dispatchEvent(new Event('pgranknet')); }
  }

  /* 달마다 파일 하나: p/태블릿/k1-2027-01.json. 이 기기에 그 달 기록이 없으면 올리지 않는다(빈 것으로 덮지 않게) */
  async function send(name) {
    const rk = name === 'rank' ? rankBody() : '', log = name === 'rank' ? rk : source(IDS[+name[1] - 1]).filter(x => x.t.startsWith(name.slice(3))); if (!log.length) return '';
    const path = `/contents/p/${c.dev}/${name}.json`, body = b64(rk || JSON.stringify({ v: 1, at: Date.now(), log }));
    for (let i = 0; i < 3; i++) {
      const r = await call(path, { method: 'PUT', body: JSON.stringify({ message: '놀이 기록', content: body, ...(c.sha[name] ? { sha: c.sha[name] } : {}) }) });
      if (r.ok) { c.sha[name] = (await r.json()).content.sha; if (rk) c.ranked = hash(rk); return ''; }
      if (r.status === 409 || r.status === 422) { const g = await call(path); if (g.ok) c.sha[name] = (await g.json()).sha; else delete c.sha[name]; continue; }
      return why(r);
    }
    return 'net';
  }
  function flush() {
    if (!c || busy || !source) return busy; clearTimeout(timer); timer = 0;
    busy = (async () => {
      try { while (c && Object.keys(c.todo).length) { const name = Object.keys(c.todo)[0], mark = c.todo[name], e = await send(name); if (!c) return; if (e) { tell(e); return; } if (c.todo[name] === mark) delete c.todo[name]; keep(); } tell(''); } catch (e) { tell('net'); }
    })().finally(() => { busy = null; if (c && Object.keys(c.todo).length) later(60000); });
    return busy;
  }
  let due = 0; const later = ms => { const t = Date.now() + ms; if (timer && due <= t) return; clearTimeout(timer); due = t; timer = setTimeout(() => { timer = 0; flush(); }, ms); };
  function pull() {
    if (!c || pulling) return pulling;
    pulling = (async () => {
      try {
        const r = await call('/git/trees/HEAD?recursive=1'); if (r.status === 409) { c.seen = Date.now(); keep(); tell(''); return; } if (!r.ok) { tell(why(r)); return; }
        const tree = (await r.json()).tree || []; await pullRank(tree); if (!c) return; if (onlySend) { if (!Object.keys(c.todo).length) tell(''); return; }   // 게임에서는 등수만 받는다
        const want = tree.filter(f => /^p\/[0-9a-f]{8}\/k[123]-\d{4}-\d\d\.json$/.test(f.path) && !f.path.startsWith(`p/${c.dev}/`)), have = new Set(want.map(f => f.path)); let n = 0;
        for (const p in cache) if (!have.has(p)) { delete cache[p]; n++; }
        for (const f of want) if (!cache[f.path] || cache[f.path].sha !== f.sha) { const g = await call('/git/blobs/' + f.sha); if (!g.ok) continue; try { cache[f.path] = { sha: f.sha, doc: JSON.parse(un64((await g.json()).content.replace(/\s/g, ''))) }; n++; } catch (e) {} }
        if (!c) return; if (n) { IDS.forEach(k => delete by[k]); put('docs', cache); } c.seen = Date.now(); keep(); tell(Object.keys(c.todo).length ? undefined : '');
      } catch (e) { tell('net'); }
    })().finally(() => { pulling = null; });
    return pulling;
  }
  const S = { flush, pull, rank, state: () => state };
  /* 다른 태블릿의 기록. 아는 모양만 골라 쓴다 */
  S.docs = k => { if (!c || !clean) return []; if (by[k]) return by[k]; const n = '/k' + (IDS.indexOf(k) + 1) + '-'; return by[k] = Object.keys(cache).filter(p => p.includes(n)).flatMap(p => clean(cache[p].doc && cache[p].doc.log)); };
  S.push = k => { if (!c) return; c.todo[`k${IDS.indexOf(k) + 1}-${month()}`] = Math.random(); keep(); later(onlySend ? 90000 : 1500); };   // 노는 동안에는 1분 반에 한 번만
  const pushAll = () => { IDS.forEach((k, i) => new Set(source(k).map(x => x.t.slice(0, 7))).forEach(m => { c.todo[`k${i + 1}-${m}`] = Math.random(); })); keep(); };
  S.on = f => { subs.add(f); return () => subs.delete(f); }; S.linked = () => !!c; S.adopted = () => !!c && c.from === 'math';
  /* 온 가족이 함께 쓰는 설정: p/family/이름.json. 값을 주면 올리고, 안 주면 받는다(없으면 null, 못 하면 오류) */
  S.shared = async (name, val) => {
    if (!c) throw Error('off'); const path = `/contents/p/family/${name}.json`, g = await call(path); if (!g.ok && g.status !== 404) throw Error(why(g));
    const old = g.ok ? await g.json() : null; if (val === undefined) return old && JSON.parse(un64(old.content.replace(/\s/g, '')));
    const r = await call(path, { method: 'PUT', body: JSON.stringify({ message: '함께 쓰는 설정', content: b64(JSON.stringify(val)), ...(old ? { sha: old.sha } : {}) }) }); if (!r.ok) throw Error(why(r));
  };
  S.start = async (src, tidy, sendOnly) => {
    source = src; clean = tidy; onlySend = !!sendOnly; c = raw.get(KEY); const m = raw.get(MATH); if (c && c.off) c = null;
    else if (m && m.token && m.repo && (!c || (c.from === 'math' && c.token !== m.token))) { c = fresh(m.repo, m.token, 'math'); pushAll(); }   // 수학 공책과 같은 연결
    const K = window.PG_KEY; if (K && !(raw.get(KEY) || {}).off && (!c || (c.from === 'app' && c.token !== K[1]))) { c = fresh(K[0], K[1], 'app'); pushAll(); }
    if (!c || !c.token) { c = null; tell(); return; }
    if (!onlySend) { const d = await Promise.race([get('docs'), new Promise(r => setTimeout(r, 1500))]); if (d) cache = d; IDS.forEach(k => delete by[k]); }
    tell(); if (!onlySend) flush(); else if (Object.keys(c.todo).length) later(20000); rank(); pull();
  };
  /* 연결 코드: 저장소 이름과 열쇠를 한 줄로. 수학 공책의 연결 링크도 그대로 쓸 수 있다 */
  S.code = () => c ? btoa(JSON.stringify([c.repo, c.token])).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : '';
  S.link = async (text, repo) => {
    const t = String(text).trim(), m = t.match(/(?:#join=)?([A-Za-z0-9_-]{60,})$/); let n = null; if (/^(github_pat_|ghp_)\w+$/.test(t)) n = [repo, t]; else if (m) try { n = JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) {}
    if (!n || !/^[\w.-]+\/[\w.-]+$/.test(n[0] || '') || !/^(github_pat_|ghp_)\w+$/.test(n[1] || '')) return 'bad';
    const old = c; c = fresh(n[0], n[1], 'here');
    try { const r = await call(''); if (!r.ok) { const e = why(r); c = old; return e; } const j = await r.json(); if (!j.private) { c = old; return 'open'; } if (j.permissions && !j.permissions.push) { c = old; return 'deny'; } } catch (e) { c = old; return 'net'; }
    pushAll(); rank(); tell(''); await flush(); const e = state; if (!e) await pull(); return e;
  };
  S.unlink = () => { const dev = c ? c.dev : (raw.get(KEY) || {}).dev; c = null;   // 다시 연결해도 같은 태블릿으로 친다(더하는 등수가 두 번 세어지지 않게)
    cache = {}; IDS.forEach(k => delete by[k]); raw.set(KEY, { off: 1, dev }); raw.del(RN); put('docs', {}); tell(''); };
  S.again = () => { if (!c) return; pushAll(); return flush(); };
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); return !t ? '아직 확인 전' : m < 1 ? '방금 확인함' : m < 60 ? `${m}분 전 확인함` : m < 1440 ? `${Math.round(m / 60)}시간 전 확인함` : `${Math.round(m / 1440)}일 전 확인함`; };
  S.status = () => !c ? '' : state === 'key' || state === 'deny' ? '연결 열쇠가 맞지 않아요. 아래에서 연결을 끊고 다시 연결해 주세요.' : Object.keys(c.todo).length || state ? `인터넷이 이어지면 나머지를 올려요 (${ago(c.seen)})` : `모든 태블릿의 놀이 기록을 모으고 있어요 (${ago(c.seen)})`;
  /* 게임에 다녀온 사이 저장된 연결 정보를 다시 읽는다 */
  addEventListener('pageshow', e => { if (e.persisted && c) { const n = raw.get(KEY); if (n && n.token) c = n; flush(); pull(); } });
  addEventListener('online', () => { flush(); pull(); });
  document.addEventListener('visibilitychange', () => { if (!c || onlySend) return; flush(); if (!document.hidden) pull(); });
  setInterval(() => { if (c && !onlySend && !document.hidden) { if (Object.keys(c.todo).length) flush(); pull(); } }, 60000);
  return S;
})();
