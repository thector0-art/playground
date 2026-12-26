// 점수 서버 시험: 내 컴퓨터에서만 도는 가짜 서버(wrangler dev)로 확인해요.  npm install && npm test
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { weekOf } from './worker.js';

const PORT = 8799, U = `http://127.0.0.1:${PORT}`, PASS = 'test-pass-1234', dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rank-'));
const dev = spawn('npx', ['wrangler', 'dev', '--port', PORT, '--ip', '127.0.0.1', '--persist-to', dir, '--var', `PARENT_PASS:${PASS}`], { stdio: 'pipe', detached: true });
let log = ''; dev.stdout.on('data', d => log += d); dev.stderr.on('data', d => log += d);
const call = async (p, body, token) => { const r = await fetch(U + p, { method: body ? 'POST' : 'GET', headers: { ...(token && { Authorization: 'Bearer ' + token }) }, body: body && JSON.stringify(body) }); return [r.status, await r.json()]; };
const ok = async (...a) => { const [s, j] = await call(...a); assert.equal(s, 200, JSON.stringify(j)); return j; };
const no = async (status, ...a) => assert.equal((await call(...a))[0], status);
try {
  // 월요일 0시(한국 시간)에 주가 바뀐다
  assert.equal(weekOf(Date.parse('2026-12-27T23:59:59+09:00')), '2026-12-21'); assert.equal(weekOf(Date.parse('2026-12-28T00:00:00+09:00')), '2026-12-28');
  let up = false; for (let i = 0; i < 80 && !up; i++) { await new Promise(r => setTimeout(r, 500)); up = await fetch(U).then(r => r.ok, () => false); } assert(up, log);
  assert.deepEqual(await ok('/').then(j => [j.db, j.pass]), [true, true]);

  await no(401, '/board'); await no(403, '/join', { pass: 'wrong' }); await no(403, '/invite', { pass: '' });
  const a = await ok('/join', { pass: PASS }), a2 = await ok('/join', { pass: PASS }); assert.equal(a.house, 'home');
  let b = await ok('/sync', { players: [{ key: 'k1', nick: '우주대장', face: '🚀' }, { key: 'k2', nick: '<b>로봇', face: '🤖' }], scores: [{ game: 'darts', key: 'k1', score: 300, at: Date.now() }, { game: 'darts', key: 'k1', score: 200, at: Date.now() }] }, a.token);
  assert.equal(b.players.find(p => p.id === 'home:k2').nick, 'b로봇'); assert.deepEqual(b.scores.map(s => s.score), [300]);
  // 이상한 점수는 버린다
  b = await ok('/sync', { scores: [{ game: 'darts', key: 'k1', score: 99999 }, { game: 'hack', key: 'k1', score: 5 }, { game: 'constructor', key: 'k1', score: 5 }, { game: 'darts', key: 'zz', score: 5 }, { game: 'darts', key: 'k1', score: 301.5 }, null] }, a.token); assert.equal(b.scores.length, 1); assert.equal(b.best[0].score, 300);
  // 지난주에 한 점수는 지난주 칸과 최고 기록으로 간다
  b = await ok('/sync', { scores: [{ game: 'darts', key: 'k2', score: 700, at: Date.now() - 7 * 864e5 }] }, a2.token); assert.equal(b.scores.length, 1); assert.equal(b.before[0].score, 700); assert.equal(b.best.length, 2);

  // 친척 초대: 한 번만 쓸 수 있는 코드
  const inv = await ok('/invite', { pass: PASS, label: '사촌네' }), c = await ok('/join', { code: inv.code.toLowerCase() }); assert.notEqual(c.house, 'home'); await no(403, '/join', { code: inv.code });
  b = await ok('/sync', { players: [{ key: 'k1', nick: '번개', face: '⚡' }], scores: [{ game: 'darts', key: 'k1', score: 500, at: Date.now() }] }, c.token); assert.equal(b.players.length, 3); assert.equal(b.players.filter(p => p.mine).length, 1);
  // 다른 집 선수는 못 지우고, 자기 집 선수만 지운다
  b = await ok('/remove-player', { key: 'k2' }, c.token); assert.equal(b.players.length, 3);
  b = await ok('/remove-player', { key: 'k2' }, a.token); assert.equal(b.players.length, 2); assert.equal(b.before.length, 0);
  // 같은 집 다른 기기 코드
  const inv2 = await ok('/invite', { pass: PASS, house: c.house }), c2 = await ok('/join', { code: inv2.code }); assert.equal(c2.house, c.house); assert.equal(c2.players[0].nick, '번개');
  // 집 지우기: 연결도 끊긴다
  assert.equal((await ok('/houses', { pass: PASS })).houses.length, 2); await no(400, '/remove-house', { pass: PASS, house: 'home' });
  await ok('/remove-house', { pass: PASS, house: c.house }); await no(401, '/board', null, c.token); assert.equal((await ok('/board', null, a.token)).players.length, 1);
  await no(400, '/sync', { players: Array(9).fill({ key: 'a', nick: 'a', face: 'a' }) }, a.token);
  // 여러 번 틀리면 잠긴다 (맞는 비밀번호도 다음 정각까지)
  for (let i = 0; i < 12; i++) await call('/join', { pass: 'x' + i }); await no(429, '/join', { pass: PASS }); await ok('/board', null, a.token);
  console.log('점수 서버 시험 통과');
} catch (e) { console.error(e); console.error(log.slice(-1500)); process.exitCode = 1; } finally { try { process.kill(-dev.pid); } catch (e) {} fs.rmSync(dir, { recursive: true, force: true }); }
