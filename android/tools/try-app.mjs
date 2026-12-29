// 가상 기기에 앱을 깔고 게임을 하나씩 열어 오류와 화면을 모아요.
//   node try-app.mjs <apk> <화면을 저장할 폴더>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const [apk, out] = process.argv.slice(2);
const PKG = 'io.github.thector0art.playground', ORIGIN = 'https://appassets.androidplatform.net';
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 1 << 28 });
const wait = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(out, { recursive: true });
const shot = n => fs.writeFileSync(`${out}/${n}.png`, adb('exec-out', 'screencap', '-p'));

if (process.env.OLD && fs.existsSync(process.env.OLD)) adb('install', process.env.OLD);       // 예전 앱 위에 덮어 설치되는지
adb('install', '-r', apk);
adb('logcat', '-c');
adb('shell', 'settings', 'put', 'secure', 'immersive_mode_confirmations', 'confirmed');
adb('shell', 'am', 'start', '-n', `${PKG}/.MainActivity`);
await wait(12000);
const pid = adb('shell', 'pidof', PKG).toString().trim();
adb('forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`);
const page = (await (await fetch('http://127.0.0.1:9222/json')).json()).find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
let id = 0, errors = [];
const waiting = new Map();
ws.onmessage = m => {
  const d = JSON.parse(m.data);
  if (d.id) { waiting.get(d.id)?.(d.result); waiting.delete(d.id); }
  if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description?.slice(0, 300) || d.params.exceptionDetails.text);
  if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(d.params.entry.text.slice(0, 200) + ' ' + (d.params.entry.url || ''));
};
const send = (method, params = {}) => new Promise(r => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async js => (await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true })).result?.value;
await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');

const report = [];
const note = s => { console.log(s); report.push(s); };
await wait(5000); shot('00-home');
note('WebView: ' + await run('navigator.userAgent'));
note('목소리: ' + await run('JSON.stringify(speechSynthesis.getVoices().map(v=>v.name))'));
for (const [lang, text] of [['ko-KR', '안녕, 같이 놀자'], ['en-US', 'Hello, let us play']])
  note(`읽어 주기 ${lang}: ` + await run(`new Promise(r=>{const ev=[],u=new SpeechSynthesisUtterance('${text}');u.lang='${lang}';for(const t of ['start','boundary','end','error'])u['on'+t]=()=>{ev.push(t);if(t==='end'||t==='error')r(ev.join())};speechSynthesis.speak(u);setTimeout(()=>r(ev.join()+' (시간 넘음)'),20000)})`));
note('음성 기록: ' + adb('logcat', '-d').toString().split('\n').filter(l => /AndroidApp|TTS|TextToSpeech|tts/.test(l)).slice(-25).join('\n'));
await run(`(()=>{const c=document.createElement('canvas');c.width=c.height=64;c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='시험.png';a.click()})})()`);
await wait(2000);
note('사진 저장: ' + adb('shell', 'ls', '-R', '/sdcard/Pictures').toString().replace(/\s+/g, ' '));

const only = (process.env.ONLY || '').split(',').filter(Boolean);
const games = (await run('GAMES.map(g=>g.url)')).filter(g => !only.length || only.includes(g.split('/')[1]));
adb('shell', 'cmd', 'connectivity', 'airplane-mode', 'enable'); await wait(3000);     // 게임과 목소리는 인터넷 없이도 돼야 해요
let bad = 0;
for (const [i, g] of games.entries()) {
  errors = [];
  await send('Page.navigate', { url: ORIGIN + g });
  const name = g.split('/')[1];
  let state = '';
  for (let t = 0; t < 30 && state !== 'complete ' + g; t++) {      // 가상 기기는 3D가 느려서 넉넉히 기다려요
    await wait(2000);
    state = await Promise.race([run(`document.readyState+' '+location.pathname`), wait(5000).then(() => '응답 없음')]);
  }
  await wait(10000);
  const ok = state === 'complete ' + g;
  // 캐릭터 목소리: 이 게임의 대사 하나를 말하게 해서, 만들어 둔 소리로 끝까지 말하는지 봐요 (인터넷을 끈 채로)
  const said = ok ? await run(`(async()=>{
    const tag=document.querySelector('script[data-game]');if(!tag)return '';
    const out=[];
    for(const m of tag.dataset.game.split(' ').filter(Boolean)){
      const all=Object.keys(await (await fetch(FarmVoice.base+m+'.json')).json()),t=all.find(k=>k.length>5)||all[0],miss=FarmVoice.miss.length;let clip=null;FarmVoice.log=(x,p)=>clip=p[0][0];
      const r=await new Promise(ok=>{const ev=[],u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';for(const k of ['start','end','error'])u['on'+k]=()=>{ev.push(k);if(k!=='start')ok(ev.join())};speechSynthesis.cancel();speechSynthesis.speak(u);setTimeout(()=>ok(ev.join()+' (시간 넘음)'),25000)});
      out.push(m+' '+(clip&&r==='start,end'?'나옴 '+clip:'안 나옴 '+r+' '+(FarmVoice.miss.length-miss)));
    }
    return out.join(', ')})()`) : '';
  if (/안 나옴/.test(said)) bad++;
  shot(String(i + 1).padStart(2, '0') + '-' + name);
  if (!ok || errors.length) bad++;
  note(`${ok ? '열림' : '안 열림(' + state + ')'} ${name} ${JSON.stringify([...new Set(errors)])}${said ? ' 목소리: ' + said : ''}`);
}
// 태블릿을 세로로 들어도 그림책은 가로로 열리고, 메인은 세로로 돌아와야 해요 (픽셀 태블릿은 가로가 기본이라 1이 세로)
adb('shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0');
adb('shell', 'settings', 'put', 'system', 'user_rotation', '1');
for (const [u, want] of [['/index.html', false], ['/makePictureBook/index.html', true], ['/index.html', false]]) {
  await send('Page.navigate', { url: ORIGIN + u }); await wait(9000);
  const land = await run('innerWidth>innerHeight'), turned = await run('!!(window.Rot&&Rot.on)');
  if (land !== want || turned) bad++;
  note(`세로로 들었을 때 ${u}: ${land ? '가로' : '세로'}${turned ? ' (내용만 돌림)' : ''}`);
  shot('80-' + (want ? 'book' : 'home'));
}
adb('shell', 'settings', 'put', 'system', 'user_rotation', '0'); await wait(3000);
adb('shell', 'input', 'keyevent', 'BACK'); await wait(4000); shot('90-back');
adb('shell', 'am', 'force-stop', PKG);
note('앱 멈춤 기록: ' + (adb('logcat', '-d', '-b', 'crash').toString().slice(0, 1500) || '없음'));
fs.writeFileSync(`${out}/report.txt`, report.join('\n') + '\n');
ws.close();
process.exit(bad ? 1 : 0);
