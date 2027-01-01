// 가상 태블릿에 수학 공책(math.apk)을 깔고 세 아이 문제를 풀어 봐요: node try-math.mjs <math.apk> <화면 폴더>
// PLAYGROUND=놀이터 apk 를 주면 두 앱이 함께 깔리는지도 봐요.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
const [apk, out] = process.argv.slice(2), PKG = 'io.github.thector0art.mathbook', ACT = `${PKG}/io.github.thector0art.playground.MainActivity`;
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 1 << 28 }), wait = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(out, { recursive: true });
let bad = 0, ws, id = 0, errors = []; const waiting = new Map();
const say = (ok, t) => { if (!ok) bad++; console.log(`${ok ? '됨' : '안 됨'}: ${t}`); };
if (process.env.PLAYGROUND) adb('install', process.env.PLAYGROUND);
adb('install', '-r', apk);
if (process.env.PLAYGROUND) say(adb('shell', 'pm', 'list', 'packages', 'io.github.thector0art').toString().trim().split('\n').length === 2, '놀이터 앱과 함께 깔림');
adb('shell', 'settings', 'put', 'secure', 'immersive_mode_confirmations', 'confirmed');
const send = (method, params = {}) => new Promise(r => { waiting.set(++id, r); setTimeout(r, 60000, {}); ws.send(JSON.stringify({ id, method, params })); });
const run = async js => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) errors.push('시험 코드: ' + r.exceptionDetails.exception?.description?.slice(0, 200)); return r.result?.value; };
async function open() {
  adb('shell', 'am', 'start', '-n', ACT); await wait(12000);
  adb('forward', 'tcp:9222', `localabstract:webview_devtools_remote_${adb('shell', 'pidof', PKG).toString().trim()}`);
  const page = (await (await fetch('http://127.0.0.1:9222/json')).json()).find(t => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { waiting.get(d.id)?.(d.result || {}); waiting.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description?.slice(0, 300) || d.params.exceptionDetails.text);
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(d.params.entry.text.slice(0, 200) + ' ' + (d.params.entry.url || '')); };
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
}
// 화면은 파일로도 남기고, 로그에도 작은 그림(base64)으로 남겨요
const shot = async n => { fs.writeFileSync(`${out}/${n}.png`, adb('exec-out', 'screencap', '-p')); const b = adb('exec-out', 'screencap'), w = b.readUInt32LE(0), h = b.readUInt32LE(4), o = b.length - w * h * 4, k = 3, W = w / k | 0, H = h / k | 0, d = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) { let s = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) s += b[o + ((y * k + j) * w + x * k + i) * 4 + c]; d[y * (W * 3 + 1) + 1 + x * 3 + c] = (s / 9) & 0xf0; }
  console.log(`그림 ${n} ${W} ${H} ${zlib.deflateSync(d, { level: 9 }).toString('base64')}`); };
const answer = (k, right) => run(`(()=>{const s=__mb.st.kids.${k}.day,c=s.sim||s.list[s.i],a=__mb.make(c.id,c.seed,c.max).a,C=x=>document.querySelector(x).click();
  if(a.t==='pick'){let i=a.v;if(!${right})i=[...a.opts.keys()].find(j=>j!==a.v);C('[data-o="'+i+'"]')}
  else if(a.t==='frac'){C('[data-f=n]');for(const d of String(${right}?a.n:1))C('[data-n="'+d+'"]');C('[data-f=d]');for(const d of String(${right}?a.d:997))C('[data-n="'+d+'"]')}
  else for(const d of String(${right}?a.v:(a.v==3?4:3)))C('[data-n="'+d+'"]');
  const o=document.querySelector('#ok');if(o)o.click()})()`);
await open(); await shot('home');
const perm = adb('shell', 'dumpsys', 'package', PKG).toString(); say(!/RECORD_AUDIO/.test(perm) && /INTERNET/.test(perm), '마이크 권한 없음, 인터넷 권한 있음(기록 모으기용)');
console.log('기록 모으기 주소: ' + await run(`fetch('https://api.github.com/zen',{headers:{'X-GitHub-Api-Version':'2022-11-28'}}).then(r=>'닿음 '+r.status).catch(e=>'안 닿음 '+e)`));
await run(`Object.assign(__mb.st.kids.siwoo.look,{ride:'rocket'});Object.assign(__mb.st.kids.yeonwoo.look,{ride:'bike'});Object.assign(__mb.st.kids.rinwoo.look,{ride:'swing'});__mb.save()`);
console.log('목소리: ' + await run('JSON.stringify(speechSynthesis.getVoices().map(v=>v.name))'));
console.log('읽어 주기: ' + await run(`new Promise(r=>{const u=new SpeechSynthesisUtterance('안녕, 같이 풀자');u.lang='ko-KR';u.onend=()=>r('끝까지 읽음');u.onerror=e=>r('오류 '+e.error);speechSynthesis.speak(u);setTimeout(()=>r('시간 넘음'),20000)})`));
adb('shell', 'cmd', 'connectivity', 'airplane-mode', 'enable'); await wait(2000);      // 문제 풀기는 인터넷 없이
for (const k of ['siwoo', 'yeonwoo', 'rinwoo']) {
  await run(`document.querySelector('[data-go=${k}]').click()`); await wait(4000); if (k === 'yeonwoo') await shot('kid');
  await run(`document.querySelector('#start').click()`); await wait(7000); await wait(8000); await shot(k);
  say(await run(`!!document.querySelector('.buddy canvas')&&!!document.querySelector('.solve .scene, .scene')&&document.documentElement.scrollWidth<=innerWidth`), `${k} 풀이 화면에 캐릭터와 배경`);
  const fps = await run(`new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t<3000?requestAnimationFrame(f):r(Math.round(n/3))})()})`); console.log(`  1초에 ${fps}번 그림 (가상 기기라 참고만)`);
  if (k !== 'siwoo') say(await run(`Say.play(['맞았어요.','3 + 4 = 7'],0)`) === true, `${k} 선생님 목소리`);
  const p0 = await run(`__mb.st.kids.${k}.pts`);
  await answer(k, true); await wait(1500); await run(`document.querySelector('#nx').click()`); await wait(800);
  await answer(k, false); await wait(2500); if (k === 'rinwoo') await shot('hint');
  await answer(k, true); await wait(1000); await run(`document.querySelector('#nx').click()`); await wait(800);
  const [p, i] = await run(`[__mb.st.kids.${k}.pts,__mb.st.kids.${k}.day.i]`) || []; say(i === 2 && p > p0, `${k} 두 문제 풀기 (${p}점)`);
  if (k === 'yeonwoo') { await run(`(()=>{const s=__mb.st.kids.yeonwoo.day;s.i=s.list.length-1;__mb.solve('yeonwoo',s,1)})()`); await wait(2000); await answer(k, true); await wait(1000); await run(`document.querySelector('#nx').click()`); await wait(6000); await shot('rank'); say(await run(`document.querySelectorAll('#rank li').length`) === 3, '다 풀면 점수 순위'); await run(`__mb.st.kids.yeonwoo.day.i=2;__mb.save()`); }
  await run(`document.querySelector('.back').click()`); await wait(700); await run(`document.querySelector('.back').click()`); await wait(1500);
}
await run(`document.querySelector('.pg').click()`); await wait(800); for (let i = 0; i < 4; i++) { await run(`document.querySelector('[data-pn="0"]').click()`); await wait(200); } await wait(1000); await run(`document.querySelector('[data-v=set]').click()`); await wait(1200); await run(`document.querySelector('#out').click()`); await wait(3000);
say(/mathbook-.*json/.test(adb('shell', 'find', '/sdcard/Download', '/sdcard/Documents', '-name', '*mathbook*').toString()), '기록 파일 저장 ' + adb('shell', 'find', '/sdcard/Download', '/sdcard/Documents', '-name', '*mathbook*').toString().trim());
// 저장한 파일을 안드로이드 파일 고르기로 다시 가져와요
await run(`__mb.st.kids.siwoo.pts=0;__mb.save();document.querySelector('#pick').click()`); await wait(6000);
const tap = re => { adb('shell', 'uiautomator', 'dump', '--compressed', '/sdcard/ui.xml'); const x = adb('shell', 'cat', '/sdcard/ui.xml').toString(), n = (x.match(/<node[^>]*>/g) || []).find(n => re.test((n.match(/ (?:text|content-desc)="[^"]*"/g) || []).join(' '))); if (!n) { console.log('  화면 글자: ' + [...x.matchAll(/ text="([^"]+)"/g)].map(m => m[1]).join(' | ').slice(0, 500)); return false; } const [a, b, c, d] = n.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).slice(1).map(Number); adb('shell', 'input', 'tap', String((a + c) >> 1), String((b + d) >> 1)); return true; };
const file = / text="mathbook/; let got = tap(file);
if (!got && tap(/Show roots|Open navigation/i)) { await wait(2000); tap(/"Downloads"/); await wait(3000); got = tap(file); if (!got && tap(/슈연린팜|수학 공책/)) { await wait(2500); got = tap(file); } }
await wait(5000); const yes = await run(`!!document.querySelector('#yes')`); if (yes) { await run(`document.querySelector('#yes').click()`); await wait(1500); }
const back = await run('__mb.st.kids.siwoo.pts'); say(got && yes && back > 0, `기록 파일 다시 가져오기 (시우 ${back}점)`);
if (!got) { adb('shell', 'input', 'keyevent', 'BACK'); await wait(1500); }
const before = await run(`JSON.stringify(['siwoo','yeonwoo','rinwoo'].map(k=>[__mb.st.kids[k].pts,__mb.st.kids[k].day.i]))`);
await run(`(async()=>{for(let i=0;i<70;i++){__mb.st.kids.rinwoo.pts++;__mb.save();await new Promise(r=>setTimeout(r,400))}})()`);      // 짧은 사이 여러 번 저장한 바로 뒤에 앱을 끔
const want = JSON.parse(before); want[2][0] += 70; ws.close(); adb('shell', 'am', 'force-stop', PKG); await wait(2000); await open();
const after = await run(`JSON.stringify(['siwoo','yeonwoo','rinwoo'].map(k=>[__mb.st.kids[k].pts,__mb.st.kids[k].day.i]))`); say(JSON.stringify(want) === after, `바로 껐다 켠 뒤 기록 ${JSON.stringify(want)} ${after}`);
adb('shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0'); adb('shell', 'settings', 'put', 'system', 'user_rotation', '1'); await wait(5000);
await run(`document.querySelector('[data-go=yeonwoo]').click()`); await wait(1000); await run(`document.querySelector('#start').click()`); await wait(6000); await shot('portrait');
say(await run('innerHeight>innerWidth&&document.documentElement.scrollWidth<=innerWidth'), '세로 화면');
/* 공개 앱에는 열쇠 파일이 없는 것이 맞다 */
const fail = [...new Set(errors)].filter(e => !/404.*\/key\.json$/.test(e)); say(!fail.length, '오류 ' + JSON.stringify(fail));
process.exit(bad ? 1 : 0);
