// 연결 서버 시험: 내 컴퓨터에서만 도는 가짜 서버(wrangler dev)로 확인해요.  npm install && npm test
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = 8798, U = `127.0.0.1:${PORT}`, SITE = 'https://thector0-art.github.io', dir = fs.mkdtempSync(path.join(os.tmpdir(), 'link-'));
const dev = spawn('npx', ['wrangler', 'dev', '--port', PORT, '--ip', '127.0.0.1', '--persist-to', dir], { stdio: 'pipe', detached: true });
let log = ''; dev.stdout.on('data', d => log += d); dev.stderr.on('data', d => log += d);
const open = (origin = SITE) => new Promise((ok, no) => {
  const w = new WebSocket(`ws://${U}`, { headers: { Origin: origin } }), box = [], want = [];
  w.say = o => w.send(typeof o === 'string' ? o : JSON.stringify(o));
  w.next = () => box.length ? Promise.resolve(box.shift()) : new Promise((y, n) => { const t = setTimeout(() => n(new Error('답이 없음')), 4000); want.push(v => { clearTimeout(t); y(v); }); });
  w.quiet = async () => { await new Promise(r => setTimeout(r, 300)); assert.deepEqual(box, []); };
  w.onmessage = e => { const v = e.data === 'pong' ? 'pong' : JSON.parse(e.data); want.length ? want.shift()(v) : box.push(v); };
  w.onopen = () => ok(w); w.onerror = () => no(new Error('연결 안 됨')); w.gone = new Promise(r => { w.onclose = e => r(e.code); });
});
try {
  let up = false; for (let i = 0; i < 80 && !up; i++) { await new Promise(r => setTimeout(r, 500)); up = await fetch(`http://${U}`).then(r => r.ok, () => false); } assert(up, log);
  await assert.rejects(open('https://evil.example'));   // 다른 누리집에서는 못 이어요

  const a = await open(), b = await open(), c = await open();
  a.say({ c: 'make', game: 'monster' }); const ra = await a.next(); assert.match(ra.code, /^\d{4}$/); assert.deepEqual([ra.s, ra.seat, ra.peer], ['room', 0, false]);
  c.say({ c: 'join', game: 'darts', code: ra.code }); assert.equal((await c.next()).why, 'code');   // 다른 게임
  b.say({ c: 'join', game: 'monster', code: ra.code }); const rb = await b.next(); assert.deepEqual([rb.seat, rb.peer], [1, true]); assert.deepEqual(await a.next(), { s: 'peer', on: true });
  c.say({ c: 'join', game: 'monster', code: ra.code }); assert.equal((await c.next()).why, 'code');   // 셋째는 못 들어가요
  a.say({ c: 'to', d: { hi: 1 } }); assert.deepEqual(await b.next(), { s: 'from', d: { hi: 1 } }); b.say({ c: 'to', d: [2] }); assert.deepEqual(await a.next(), { s: 'from', d: [2] });
  c.say({ c: 'to', d: 'x' }); await a.quiet(); await b.quiet();   // 방 밖에서는 못 보내요
  a.say('ping'); assert.equal(await a.next(), 'pong'); a.say('이상한 말'); a.say('null'); await a.quiet();

  // 끊겼다 다시 잇기: 열쇠가 맞아야 해요
  b.close(); assert.deepEqual(await a.next(), { s: 'peer', on: false });
  c.say({ c: 'back', code: ra.code, key: '' }); assert.equal((await c.next()).why, 'gone'); c.say({ c: 'back', code: ra.code, key: 'x' }); assert.equal((await c.next()).why, 'gone');
  const b2 = await open(); b2.say({ c: 'back', code: ra.code, key: rb.key }); assert.deepEqual([(await b2.next()).seat, (await a.next()).on], [1, true]);
  // 옛 연결이 안 끊긴 채 다시 이으면 새 연결만 남아요
  const b3 = await open(); b3.say({ c: 'back', code: ra.code, key: rb.key }); assert.equal((await b3.next()).peer, true); assert.equal(await b2.gone, 4001); assert.deepEqual(await a.next(), { s: 'peer', on: true }); await a.quiet();
  a.say({ c: 'to', d: 3 }); assert.equal((await b3.next()).d, 3);
  // 둘 다 끊겨도 방이 남아 있어요
  a.close(); b3.close(); await new Promise(r => setTimeout(r, 300));
  const a2 = await open(); a2.say({ c: 'back', code: ra.code, key: ra.key }); assert.deepEqual([(await a2.next()).peer], [false]);
  const b4 = await open(); b4.say({ c: 'back', code: ra.code, key: rb.key }); await b4.next(); await a2.next();
  // 나가면 방이 없어져요
  b4.say({ c: 'bye' }); assert.deepEqual(await a2.next(), { s: 'bye' }); c.say({ c: 'back', code: ra.code, key: ra.key }); assert.equal((await c.next()).why, 'gone');
  a2.say({ c: 'make', game: 'monster' }); assert.equal((await a2.next()).s, 'room');   // 같은 연결로 새 방
  // 너무 크거나 너무 많이 보내면 끊어요
  const d = await open(); d.say({ c: 'to', d: 'x'.repeat(5000) }); assert.equal(await d.gone, 4002);
  const e = await open(); for (let i = 0; i < 60; i++) e.say({ c: 'to', d: i }); assert.equal(await e.gone, 4002);
  // 숫자를 마구 넣으면 쉬게 해요
  let why; for (let i = 0; i < 20; i++) { c.say({ c: 'join', game: 'monster', code: '0000' }); why = (await c.next()).why; await new Promise(r => setTimeout(r, 60)); } assert.equal(why, 'wait');
  console.log('연결 서버 시험 통과');
} catch (e) { console.error(e); console.error(log.slice(-1500)); process.exitCode = 1; } finally { try { process.kill(-dev.pid); } catch (e) {} fs.rmSync(dir, { recursive: true, force: true }); setTimeout(() => process.exit(), 200); }
