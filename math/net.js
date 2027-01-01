/* 여러 태블릿의 기록 모으기. 문제를 하나 풀 때마다 이 태블릿의 기록을 인터넷 저장소(개인 GitHub 저장소)에 올리고, 다른 태블릿의 기록을 받아 온다.
   - 연결 정보(토큰)는 부모님이 넣은 태블릿 안에만 있고, 이 코드와 기록 파일에는 들어가지 않는다.
   - 아이 이름은 보내지 않는다. k1, k2, k3로만 적는다.
   - 태블릿마다 자기 파일에만 쓰므로 서로 덮어쓰지 않는다. 인터넷이 없으면 표시해 두었다가 이어지면 올린다. */
window.Net = (() => {
  'use strict';
  const KEY = 'mathbook-net', IDS = ['siwoo', 'yeonwoo', 'rinwoo'], API = 'https://api.github.com/repos/';
  let c = null, sane = null, source = null, cache = {}, state = '', busy = null, timer = 0, pulling = null; const subs = new Set(), by = {};
  try { c = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
  const db = new Promise(ok => { try { const q = indexedDB.open('mathbook-net', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch (e) { ok(null); } });
  const put = (k, v) => db.then(b => { try { if (b) b.transaction('s', 'readwrite').objectStore('s').put(v, k); } catch (e) { } }), get = k => db.then(b => b && new Promise(ok => { try { const q = b.transaction('s').objectStore('s').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); } catch (e) { ok(null); } }));
  const keep = () => { try { c ? localStorage.setItem(KEY, JSON.stringify(c)) : localStorage.removeItem(KEY); } catch (e) { } put('cfg', c); };
  const tell = s => { if (s !== undefined) state = s; subs.forEach(f => f()); };
  const call = (path, o = {}) => { const ab = new AbortController(), t = setTimeout(() => ab.abort(), 20000); return fetch(API + c.repo + path, { cache: 'no-store', signal: ab.signal, ...o, headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', Authorization: 'Bearer ' + c.token, ...(o.headers || {}) } }).finally(() => clearTimeout(t)); };
  const b64 = s => { const b = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(o); }, un64 = s => new TextDecoder().decode(Uint8Array.from(atob(s), x => x.charCodeAt(0)));
  const why = r => r.status === 401 ? 'key' : r.status === 403 || r.status === 404 ? 'deny' : 'net';
  /* 달마다 파일 하나: d/태블릿/k1-2027-01.json */
  function file(k, m) { const K = source(k), bon = {}; for (const d in K.bon || {}) if (d.startsWith(m)) bon[d] = K.bon[d]; return { v: 1, at: Date.now(), look: K.look, bon, log: K.log.filter(l => l[0].startsWith(m)) }; }
  async function send(name) {
    const [k, m] = [IDS[+name[1] - 1], name.slice(3)], path = `/contents/d/${c.dev}/${name}.json`, body = b64(IDS.reduce((t, n, i) => t.replaceAll(n, 'k' + (i + 1)), JSON.stringify(file(k, m)))); for (let i = 0; i < 3; i++) {
      const r = await call(path, { method: 'PUT', body: JSON.stringify({ message: '기록', content: body, ...(c.sha[name] ? { sha: c.sha[name] } : {}) }) }); if (r.ok) { c.sha[name] = (await r.json()).content.sha; return ''; }
      if (r.status === 409 || r.status === 422) { const g = await call(path); if (g.ok) c.sha[name] = (await g.json()).sha; else delete c.sha[name]; continue; } return why(r); } return 'net';
  }
  function flush() { if (!c || busy || !source) return busy; clearTimeout(timer); busy = (async () => { try { while (c && Object.keys(c.todo).length) { const name = Object.keys(c.todo)[0], mark = c.todo[name], e = await send(name); if (!c) return; if (e) { tell(e); return; } if (c.todo[name] === mark) delete c.todo[name]; keep(); } tell(''); } catch (e) { tell('net'); } })().finally(() => { busy = null; if (c && Object.keys(c.todo).length) { clearTimeout(timer); timer = setTimeout(flush, state ? 60000 : 1500); } }); return busy; }
  function pull() { if (!c || pulling) return pulling; pulling = (async () => { try { const r = await call('/git/trees/HEAD?recursive=1'); if (r.status === 409) { c.seen = Date.now(); tell(Object.keys(c.todo).length ? undefined : ''); return; } if (!r.ok) { tell(why(r)); return; } const want = ((await r.json()).tree || []).filter(f => /^d\/[0-9a-f]{8}\/k[123]-\d{4}-\d\d\.json$/.test(f.path) && !f.path.startsWith(`d/${c.dev}/`)); let n = 0; const have = new Set(want.map(f => f.path)); for (const p in cache) if (!have.has(p)) { delete cache[p]; n++; }
      for (const f of want) if (!cache[f.path] || cache[f.path].sha !== f.sha) { const g = await call('/git/blobs/' + f.sha); if (!g.ok) continue; try { cache[f.path] = { sha: f.sha, doc: JSON.parse(un64((await g.json()).content.replace(/\s/g, '')).replace(/"k([123])(?=[".])/g, (m, i) => '"' + IDS[i - 1])) }; n++; } catch (e) { } } if (!c) return; if (n) { IDS.forEach(k => delete by[k]); put('docs', cache); } c.seen = Date.now(); keep(); tell(Object.keys(c.todo).length ? undefined : ''); } catch (e) { tell('net'); } })().finally(() => { pulling = null; }); return pulling; }
  const S = {};
  /* 다른 태블릿의 기록 (태블릿마다 하나). 아는 모양만 골라 쓴다 */
  S.docs = k => { if (!c || !sane) return []; if (by[k]) return by[k]; const o = {}, n = 'k' + (IDS.indexOf(k) + 1); for (const p in cache) { const [, dev, f] = p.split('/'); if (!f.startsWith(n + '-')) continue; const d = sane(k, cache[p].doc); if (!d) continue; const q = o[dev] || (o[dev] = { at: 0, log: [], bon: {}, look: null, last: '' }); q.log.push(...d.log); Object.assign(q.bon, d.bon); if (d.at > q.at) { q.at = d.at; q.look = d.look; } } return by[k] = Object.values(o).map(q => { q.log.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0); q.last = q.log.length ? q.log[q.log.length - 1][0] : ''; return q; }); };
  S.push = k => { if (!c) return; c.todo[`k${IDS.indexOf(k) + 1}-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`] = Math.random(); keep(); clearTimeout(timer); timer = setTimeout(flush, 700); };
  const pushAll = () => { IDS.forEach((k, i) => { const K = source(k); if (K.log.length) new Set(K.log.map(l => l[0].slice(0, 7))).forEach(m => c.todo[`k${i + 1}-${m}`] = Math.random()); }); keep(); };
  S.pull = pull; S.on = f => { subs.add(f); return () => subs.delete(f); }; S.linked = () => !!c; S.repo = () => c && c.repo;
  /* 가족용 앱에는 연결 코드가 든 key.json이 들어 있다(공개 저장소와 웹에는 없다). 새 열쇠를 만나면 한 번 저절로 연결하고, 인터넷이 없으면 나중에 다시 해 본다.
     '연결 끊기'를 누른 태블릿은 새 열쇠가 든 앱을 깔기 전까지 다시 연결하지 않는다 */
  let auto = null; const TAKEN = 'mathbook-key', taken = () => { try { return localStorage.getItem(TAKEN); } catch (e) { return ''; } }, print = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
  async function builtIn(force) { if (auto || !S.app) return auto; auto = (async () => { try { const r = await fetch('key.json', { cache: 'no-store' }); if (!r.ok) { S.app = false; return; } const code = (await r.json()).code, id = await print(code); S.key = true; if (!force && taken() === id) return; if (c && S.code() === code) { try { localStorage.setItem(TAKEN, id); } catch (e) { } return; } if (!(await S.link(code, '')) || c && S.code() === code) try { localStorage.setItem(TAKEN, id); } catch (e) { } } catch (e) { } })().finally(() => { auto = null; }); return auto; }
  S.auto = () => builtIn(1); S.key = false; S.app = !/github\.io$/.test(location.hostname);
  /* app.js가 기록을 읽은 뒤에 부른다 */
  S.start = async (src, clean) => { source = src; sane = clean; if (!c) { const o = await Promise.race([get('cfg'), new Promise(r => setTimeout(r, 1500))]); if (o) c = o; } if (!c) return builtIn(); const d = await Promise.race([get('docs'), new Promise(r => setTimeout(r, 1500))]); if (d) cache = d; tell(); flush(); pull(); builtIn(); };
  /* 연결 코드: 저장소 이름과 토큰을 한 줄로. 링크 통째로 붙여도 된다 */
  S.code = () => c ? btoa(JSON.stringify([c.repo, c.token])).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : '';
  S.link = async (text, repo) => { const t = String(text).trim(), m = t.match(/(?:#join=)?([A-Za-z0-9_-]{60,})$/); let n = null; if (/^(github_pat_|ghp_)\w+$/.test(t)) n = [repo, t]; else if (m) try { n = JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) { } if (!n || !/^[\w.-]+\/[\w.-]+$/.test(n[0] || '') || !/^(github_pat_|ghp_)\w+$/.test(n[1] || '')) return 'bad';
    const old = c; c = { repo: n[0], token: n[1], dev: (old && old.dev) || Array.from(crypto.getRandomValues(new Uint8Array(4)), x => x.toString(16).padStart(2, '0')).join(''), sha: {}, todo: {}, seen: 0 };
    try { const r = await call(''); if (!r.ok) { c = old; return why(r); } const j = await r.json(); if (!j.private) { c = old; return 'open'; } if (j.permissions && !j.permissions.push) { c = old; return 'deny'; } } catch (e) { c = old; return 'net'; } pushAll(); tell(''); await flush(); const e = state; if (!e) await pull(); return e; };
  S.unlink = () => { c = null; cache = {}; IDS.forEach(k => delete by[k]); keep(); put('docs', {}); tell(''); };
  S.again = () => { if (!c) return; pushAll(); return flush(); };
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); return !t ? '아직 확인 전' : m < 1 ? '방금 확인함' : m < 60 ? `${m}분 전 확인함` : m < 1440 ? `${Math.round(m / 60)}시간 전 확인함` : `${Math.round(m / 1440)}일 전 확인함`; };
  S.status = () => !c ? '' : state === 'key' || state === 'deny' ? '연결 열쇠가 맞지 않아요. 부모님 화면의 설정에서 다시 연결해 주세요.' : Object.keys(c.todo).length || state ? `인터넷이 이어지면 나머지를 올려요 (${ago(c.seen)})` : `모든 태블릿의 기록을 모으고 있어요 (${ago(c.seen)})`;
  S.note = () => `<p class="nt">${c ? S.status() : '지금은 이 태블릿에서 푼 점수만 보여요.'}</p>`;
  addEventListener('online', () => { builtIn(); flush(); pull(); }); document.addEventListener('visibilitychange', () => { if (!c) return; if (document.hidden) flush(); else { flush(); pull(); } }); setInterval(() => { if (!c && !document.hidden) builtIn(); if (c && !document.hidden) { if (Object.keys(c.todo).length) flush(); pull(); } }, 60000);
  return S;
})();
