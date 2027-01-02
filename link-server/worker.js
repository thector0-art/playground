/* 슈연린팜 놀이터 연결 서버 (Cloudflare Workers + Durable Objects, 무료 요금제)
   태블릿 두 대를 네 자리 숫자로 이어 주고, 게임이 보낸 말을 상대에게 그대로 건네줘요.
   - 이름, 점수, 놀이 내용은 저장하지 않아요. 방 번호와 들어온 사람의 임시 열쇠만 잠깐 두고, 놀이가 끝나면 지워요.
   - 접속 주소(IP)는 숫자를 마구 넣어 보는 것을 막는 데만 잠깐 쓰고 저장하지 않아요.
   태블릿이 보내는 말: make(방 만들기) join(들어가기) back(끊겼다 다시 잇기) to(상대에게) bye(나가기)
   서버가 보내는 말:   room(방에 들어옴) peer(상대가 있음/없음) from(상대의 말) bye(상대가 나감) no(안 됨) */
import { DurableObject } from 'cloudflare:workers';

const SITES = ['https://thector0-art.github.io', 'https://appassets.androidplatform.net'];   // 웹 놀이터와 놀이터 앱
const MIN = 60e3, WAIT = 10 * MIN, LOST = 5 * MIN, LONG = 3 * 60 * MIN;   // 친구 기다리기, 둘 다 끊긴 방, 가장 오래 가는 방
const MAX_ROOMS = 40, MAX_SOCKETS = 120, MAX_SIZE = 4000, MAX_RATE = 20, MAX_MISS = 15;
const HEAD = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' };

export default {
  async fetch(req, env) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response(JSON.stringify({ ok: true, hello: '연결 서버가 잘 돌아가고 있어요' }), { headers: HEAD });
    const from = req.headers.get('Origin') || '';
    if (!SITES.includes(from) && from !== env.TEST_SITE) return new Response('놀이터에서만 이을 수 있어요', { status: 403 });
    return env.HUB.get(env.HUB.idFromName('hub')).fetch(req);
  }
};

const random = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');

export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.miss = new Map(); this.rate = new WeakMap();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));   // 살아 있는지 묻는 말에는 잠든 채로 대답해요
  }
  async fetch(req) {
    if (this.ctx.getWebSockets().length >= MAX_SOCKETS) return new Response('지금은 사람이 많아요', { status: 503 });
    const [a, b] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(b);
    b.serializeAttachment({ ip: req.headers.get('CF-Connecting-IP') || '' });
    return new Response(null, { status: 101, webSocket: a });
  }

  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch (e) {} }
  sockets(code) { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && (w.deserializeAttachment() || {}).code === code); }
  peer(ws) { const me = ws.deserializeAttachment(); return me.code && this.sockets(me.code).find(w => w !== ws && w.deserializeAttachment().seat !== me.seat); }
  room(code) { return this.ctx.storage.get('r' + code); }
  async seat(ws, code, room, seat) {
    for (const w of this.sockets(code)) if (w !== ws && w.deserializeAttachment().seat === seat) { w.serializeAttachment({}); w.close(4001, 'moved'); }
    ws.serializeAttachment({ ...ws.deserializeAttachment(), code, seat });
    const other = this.peer(ws);
    this.send(ws, { s: 'room', code, seat, key: room.keys[seat], peer: !!other });
    if (other) this.send(other, { s: 'peer', on: true });
  }
  async drop(code) { for (const w of this.sockets(code)) { const a = w.deserializeAttachment(); w.serializeAttachment({ ip: a.ip }); } await this.ctx.storage.delete('r' + code); }

  // 숫자를 마구 넣어 보면 10분쯤 쉬게 해요
  wrong(ws, add) {
    const ip = ws.deserializeAttachment().ip, now = Date.now(); let m = this.miss.get(ip);
    if (!m || now - m.at > WAIT) this.miss.set(ip, m = { n: 0, at: now });
    if (this.miss.size > 500) this.miss.clear();
    if (add) m.n++;
    return m.n >= MAX_MISS;
  }
  busy(ws) { const s = Math.floor(Date.now() / 1000); let r = this.rate.get(ws); if (!r || r.s !== s) this.rate.set(ws, r = { s, n: 0 }); return ++r.n > MAX_RATE; }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > MAX_SIZE || this.busy(ws)) { ws.close(4002, 'too much'); return; }
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    const me = ws.deserializeAttachment(), store = this.ctx.storage, game = String(m.game || '').slice(0, 12), code = /^\d{4}$/.test(m.code) ? m.code : '';
    if (m.c === 'to') { const p = this.peer(ws); if (p) this.send(p, { s: 'from', d: m.d }); return; }
    if (m.c === 'bye') { if (!me.code) return; const p = this.peer(ws); if (p) this.send(p, { s: 'bye' }); await this.drop(me.code); return; }
    if (me.code) return;   // 이미 방에 있어요
    if (m.c === 'make') {
      const used = await store.list({ prefix: 'r' });
      if (used.size >= MAX_ROOMS) { this.send(ws, { s: 'no', why: 'busy' }); return; }
      let c; do c = String(1000 + crypto.getRandomValues(new Uint16Array(1))[0] % 9000); while (used.has('r' + c));
      const room = { game, keys: [random(16), ''], at: Date.now(), seen: Date.now() };
      await store.put('r' + c, room);
      if (await store.getAlarm() == null) await store.setAlarm(Date.now() + MIN);
      await this.seat(ws, c, room, 0);
    } else if (m.c === 'join') {
      if (this.wrong(ws)) { this.send(ws, { s: 'no', why: 'wait' }); return; }
      const room = code && await this.room(code);
      if (!room || room.game !== game || room.keys[1]) { this.wrong(ws, true); this.send(ws, { s: 'no', why: 'code' }); return; }
      room.keys[1] = random(16); await store.put('r' + code, room);
      await this.seat(ws, code, room, 1);
    } else if (m.c === 'back') {
      const room = code && await this.room(code), seat = room && m.key ? room.keys.indexOf(String(m.key)) : -1;
      if (seat < 0) { this.send(ws, { s: 'no', why: 'gone' }); return; }
      await this.seat(ws, code, room, seat);
    }
  }
  webSocketClose(ws) {
    try { ws.close(); } catch (e) {}   // 바로 대답해야 끊긴 쪽이 빨리 다시 이을 수 있어요
    const p = this.peer(ws), me = ws.deserializeAttachment(); if (p && !this.sockets(me.code).some(w => w !== ws && w.deserializeAttachment().seat === me.seat)) this.send(p, { s: 'peer', on: false });
  }
  webSocketError(ws) { this.webSocketClose(ws); }

  // 1분마다 안 쓰는 방을 치워요. 방이 없으면 멈춰요
  async alarm() {
    const now = Date.now(), rooms = await this.ctx.storage.list({ prefix: 'r' }); let left = 0;
    for (const [k, r] of rooms) {
      const code = k.slice(1), on = this.sockets(code);
      if (on.length && now - r.seen > MIN) { r.seen = now; await this.ctx.storage.put(k, r); }
      if (now - r.at > LONG || (!r.keys[1] && now - r.at > WAIT) || (!on.length && now - r.seen > LOST)) { on.forEach(w => this.send(w, { s: 'bye' })); await this.drop(code); } else left++;
    }
    if (left) await this.ctx.storage.setAlarm(now + MIN);
  }
}
