/* 슈연린팜 놀이터 점수 서버 (Cloudflare Workers + D1, 무료 요금제)
   별명과 점수만 모아서 가족·친척끼리 이번 주 등수를 보여 줘요.
   - 바인딩: D1 데이터베이스, 이름 DB
   - 비밀 값: PARENT_PASS (부모님 비밀번호, 8자 이상). 우리 집 기기를 연결하거나 친척을 초대할 때 써요.
   진짜 이름, 연락처, 접속 주소(IP)는 저장하지 않아요. */
const MAX = { darts: 1440, darts50: 1440, jump: 4000, pipes: 200000, gecko: 2000, tidy: 300, science: 2100 };   // 게임마다 나올 수 있는 가장 큰 점수
const HOUR = 3600e3, DAY = 24 * HOUR, WEEK = 7 * DAY;
const CODE_DAYS = 3, MAX_HOUSES = 20, MAX_PLAYERS = 8, MAX_FAILS = 10, LATE_DAYS = 28;

const TABLES = [
  'CREATE TABLE IF NOT EXISTS houses (id TEXT PRIMARY KEY, label TEXT NOT NULL, made INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS devices (hash TEXT PRIMARY KEY, house TEXT NOT NULL, made INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS codes (hash TEXT PRIMARY KEY, house TEXT NOT NULL, label TEXT NOT NULL, ends INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS players (house TEXT NOT NULL, key TEXT NOT NULL, nick TEXT NOT NULL, face TEXT NOT NULL, PRIMARY KEY (house, key))',
  'CREATE TABLE IF NOT EXISTS weekly (week TEXT NOT NULL, game TEXT NOT NULL, house TEXT NOT NULL, key TEXT NOT NULL, score INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (week, game, house, key))',
  'CREATE TABLE IF NOT EXISTS best (game TEXT NOT NULL, house TEXT NOT NULL, key TEXT NOT NULL, score INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (game, house, key))',
  'CREATE TABLE IF NOT EXISTS fails (hour INTEGER PRIMARY KEY, n INTEGER NOT NULL)',
];
let ready = null;
const prepare = db => ready || (ready = db.batch(TABLES.map(t => db.prepare(t))).catch(e => { ready = null; throw e; }));

class Stop extends Error { constructor(status, error) { super(error); this.status = status; } }
const HEAD = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '86400' };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...HEAD, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // 헷갈리는 I, O, 0, 1은 뺐어요 (32글자라 치우침이 없어요)
const random = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => ABC[b % 32]).join('');
// 한국 시간 월요일 날짜 (예: 2026-12-21)
export const weekOf = t => { const d = new Date(t + 9 * HOUR); return new Date(d - ((d.getUTCDay() + 6) % 7) * DAY).toISOString().slice(0, 10); };
const text = (v, max) => [...String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, '').trim()].slice(0, max).join('');

// 비밀번호나 초대 코드를 마구 넣어 보는 것을 막아요: 한 시간에 10번 틀리면 다음 정각까지 쉬어요
async function guard(db, check) {
  const hour = Math.floor(Date.now() / HOUR), row = await db.prepare('SELECT n FROM fails WHERE hour = ?').bind(hour).first();
  if (row && row.n >= MAX_FAILS) throw new Stop(429, 'wait');
  const got = await check(); if (got) return got;
  await db.batch([db.prepare('DELETE FROM fails WHERE hour < ?').bind(hour), db.prepare('INSERT INTO fails VALUES (?, 1) ON CONFLICT (hour) DO UPDATE SET n = n + 1').bind(hour)]);
  throw new Stop(403, 'pass');
}
const parent = (env, pass) => guard(env.DB, async () => (await hash('p' + pass)) === (await hash('p' + env.PARENT_PASS)));

async function deviceOf(req, db) {
  const m = /^Bearer ([A-Z0-9]{40})$/.exec(req.headers.get('Authorization') || '');
  const row = m && await db.prepare('SELECT house FROM devices WHERE hash = ?').bind(await hash(m[1])).first();
  if (!row) throw new Stop(401, 'device'); return row.house;
}
async function newDevice(db, house) {
  const token = random(40); await db.prepare('INSERT INTO devices VALUES (?, ?, ?)').bind(await hash(token), house, Date.now()).run();
  const { results } = await db.prepare('SELECT key, nick, face FROM players WHERE house = ? ORDER BY key').bind(house).all();
  return { token, house, players: results };
}

async function join(env, b) {
  const db = env.DB;
  if (b.pass) {
    await parent(env, String(b.pass));
    await db.prepare('INSERT OR IGNORE INTO houses VALUES (?, ?, ?)').bind('home', '우리 집', Date.now()).run();
    return newDevice(db, 'home');
  }
  const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  // 지우면서 읽어서, 같은 코드를 두 번 쓸 수 없어요
  const c = await guard(db, async () => code.length === 10 && db.prepare('DELETE FROM codes WHERE hash = ? AND ends > ? RETURNING house, label').bind(await hash(code), Date.now()).first());
  if (c.house) { if (!await db.prepare('SELECT id FROM houses WHERE id = ?').bind(c.house).first()) throw new Stop(410, 'gone'); return newDevice(db, c.house); }
  const house = random(12); await db.prepare('INSERT INTO houses VALUES (?, ?, ?)').bind(house, c.label, Date.now()).run();
  return newDevice(db, house);
}

async function invite(env, b) {
  const db = env.DB; await parent(env, String(b.pass || ''));
  const house = String(b.house || ''), label = text(b.label, 12) || '친척 집';
  if (house) { if (!await db.prepare('SELECT id FROM houses WHERE id = ?').bind(house).first()) throw new Stop(404, 'house'); }
  else if ((await db.prepare('SELECT COUNT(*) AS n FROM houses').first()).n >= MAX_HOUSES) throw new Stop(409, 'full');
  const code = random(10), ends = Date.now() + CODE_DAYS * DAY;
  await db.batch([db.prepare('DELETE FROM codes WHERE ends < ?').bind(Date.now()), db.prepare('INSERT INTO codes VALUES (?, ?, ?, ?)').bind(await hash(code), house, label, ends)]);
  return { code, ends };
}

async function savePlayers(db, house, list) {
  if (!Array.isArray(list) || list.length > MAX_PLAYERS) throw new Stop(400, 'players');
  const rows = list.map(p => ({ key: String(p && p.key), nick: text(p && p.nick, 8), face: text(p && p.face, 4) }));
  if (rows.some(p => !/^[a-z0-9]{1,16}$/.test(p.key) || !p.nick || !p.face)) throw new Stop(400, 'players');
  const have = new Set((await db.prepare('SELECT key FROM players WHERE house = ?').bind(house).all()).results.map(r => r.key));
  rows.forEach(p => have.add(p.key)); if (have.size > MAX_PLAYERS) throw new Stop(409, 'full');
  if (rows.length) await db.batch(rows.map(p => db.prepare('INSERT INTO players VALUES (?, ?, ?, ?) ON CONFLICT (house, key) DO UPDATE SET nick = excluded.nick, face = excluded.face').bind(house, p.key, p.nick, p.face)));
}

async function saveScores(db, house, list) {
  if (!Array.isArray(list) || list.length > 60) throw new Stop(400, 'scores');
  const now = Date.now(), have = new Set((await db.prepare('SELECT key FROM players WHERE house = ?').bind(house).all()).results.map(r => r.key)), run = [];
  for (const s of list) {
    const game = s && s.game, score = s && s.score, key = s && s.key;
    if (!Object.hasOwn(MAX, game) || !Number.isInteger(score) || score < 1 || score > MAX[game] || !have.has(key)) continue;
    // 인터넷이 없을 때 한 점수는 놀았던 주에 넣어요. 기기 시계가 틀렸으면 지금으로 봐요
    const at = Number.isFinite(s.at) && s.at <= now && s.at > now - LATE_DAYS * DAY ? Math.floor(s.at) : now;
    run.push(db.prepare('INSERT INTO weekly VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (week, game, house, key) DO UPDATE SET score = excluded.score, at = excluded.at WHERE excluded.score > weekly.score').bind(weekOf(at), game, house, key, score, at),
      db.prepare('INSERT INTO best VALUES (?, ?, ?, ?, ?) ON CONFLICT (game, house, key) DO UPDATE SET score = excluded.score, at = excluded.at WHERE excluded.score > best.score').bind(game, house, key, score, at));
  }
  if (run.length) await db.batch(run);
}

async function board(db, house) {
  const now = Date.now(), week = weekOf(now), last = weekOf(now - WEEK);
  const [p, w, l, b] = await db.batch([
    db.prepare('SELECT house, key, nick, face FROM players'),
    db.prepare('SELECT game, house, key, score, at FROM weekly WHERE week = ?').bind(week),
    db.prepare('SELECT game, house, key, score, at FROM weekly WHERE week = ?').bind(last),
    db.prepare('SELECT game, house, key, score FROM best'),
  ]);
  const id = r => r.house + ':' + r.key, pack = q => q.results.map(r => ({ game: r.game, id: id(r), score: r.score, at: r.at }));
  return { week, last, house, players: p.results.map(r => ({ id: id(r), nick: r.nick, face: r.face, mine: r.house === house })), scores: pack(w), before: pack(l), best: pack(b) };
}

const wipe = (db, house, key) => ['weekly', 'best', 'players'].map(t => key ? db.prepare(`DELETE FROM ${t} WHERE house = ? AND key = ?`).bind(house, key) : db.prepare(`DELETE FROM ${t} WHERE house = ?`).bind(house));

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEAD });
    const path = new URL(req.url).pathname;
    try {
      if (path === '/') return json({ ok: true, hello: '점수 서버가 잘 돌아가고 있어요', db: !!env.DB, pass: String(env.PARENT_PASS || '').length >= 8 });
      if (!env.DB) throw new Stop(500, 'nodb');
      if (String(env.PARENT_PASS || '').length < 8) throw new Stop(500, 'nopass');
      await prepare(env.DB); const db = env.DB;
      if (req.method === 'GET' && path === '/board') return json(await board(db, await deviceOf(req, db)));
      if (req.method !== 'POST') throw new Stop(404, 'none');
      const raw = await req.text(); if (raw.length > 20000) throw new Stop(413, 'big');
      let b; try { b = JSON.parse(raw); } catch (e) { throw new Stop(400, 'json'); } if (!b || typeof b !== 'object') throw new Stop(400, 'json');
      if (path === '/join') return json(await join(env, b));
      if (path === '/invite') return json(await invite(env, b));
      if (path === '/houses') { await parent(env, String(b.pass || '')); return json({ houses: (await db.prepare('SELECT id, label FROM houses ORDER BY made').all()).results }); }
      if (path === '/remove-house') {   // 친척 집과 그 집 기록을 모두 지워요 (부모님 비밀번호)
        await parent(env, String(b.pass || '')); const h = String(b.house || ''); if (!h || h === 'home') throw new Stop(400, 'house');
        await db.batch([...wipe(db, h), db.prepare('DELETE FROM codes WHERE house = ?').bind(h), db.prepare('DELETE FROM devices WHERE house = ?').bind(h), db.prepare('DELETE FROM houses WHERE id = ?').bind(h)]); return json({ ok: true });
      }
      const house = await deviceOf(req, db);
      if (path === '/sync') { if (b.players) await savePlayers(db, house, b.players); if (b.scores) await saveScores(db, house, b.scores); return json(await board(db, house)); }
      if (path === '/remove-player') { await db.batch(wipe(db, house, String(b.key || '-'))); return json(await board(db, house)); }   // 자기 집 선수만
      throw new Stop(404, 'none');
    } catch (e) {
      if (e instanceof Stop) return json({ error: e.message }, e.status);
      console.log('error', e && e.message); return json({ error: 'server' }, 500);
    }
  },
};
