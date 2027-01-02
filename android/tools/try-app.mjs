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
let ws, id = 0, errors = [];
const waiting = new Map();
async function connect() {
  const pid = adb('shell', 'pidof', PKG).toString().trim();
  adb('forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`);
  const page = (await (await fetch('http://127.0.0.1:9222/json')).json()).find(t => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id) { waiting.get(d.id)?.(d.result); waiting.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description?.slice(0, 300) || d.params.exceptionDetails.text);
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(d.params.entry.text.slice(0, 200) + ' ' + (d.params.entry.url || ''));
  };
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
}
const send = (method, params = {}) => new Promise(r => { waiting.set(++id, r); setTimeout(r, 60000, {}); ws.send(JSON.stringify({ id, method, params })); });
const run = async js => (await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true, userGesture: true })).result?.value;
await connect();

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

let bad = 0;
// 그림책의 그림 마법: 어른 설정에 칸이 보이고, 웹의 relay.html을 거쳐 바깥에 부탁할 수 있어야 해요 (Worker 대신 아무나 읽는 주소로)
await run(`localStorage.setItem('pg.who',JSON.stringify({id:'guest',at:Date.now()}))`);
await send('Page.navigate', { url: ORIGIN + '/makePictureBook/index.html' }); await wait(9000);
const magic = await run(`(async()=>{const d=document.createElement('div');d.innerHTML=App.magic.settingsHtml();document.body.append(d);App.magic.settingsBind(d);
  d.querySelector('#s-ai-url').value='https://api.github.com/zen';d.querySelector('#s-ai-test').click();const out=d.querySelector('#s-ai-res');
  for(let i=0;i<80&&/확인 중/.test(out.textContent);i++)await new Promise(r=>setTimeout(r,500));
  const f=document.querySelector('iframe[src$="relay.html"]');
  const got=f?await new Promise(ok=>{addEventListener('message',e=>{if(e.data.id===9999)ok(e.data.status||'실패')});f.contentWindow.postMessage({id:9999,url:'https://api.github.com/zen'},'*');setTimeout(()=>ok('시간 넘음'),20000)}):'다리 없음';
  d.remove();return [!!f,got].join()})()`);
if (magic !== 'true,200') bad++;
note('그림책 그림 마법 다리: ' + magic);
await send('Page.navigate', { url: ORIGIN + '/index.html' }); await wait(5000);

// 태블릿 연결: 앱 안에서 방을 만들고 들어가 말을 주고받기 (진짜 서버)
await send('Page.navigate', { url: ORIGIN + '/Pokemon/index.html' }); await wait(12000);
const linked = await run(`new Promise(ok=>{setTimeout(()=>ok('시간 넘음'),25000);if(!window.PGLink||!PGLink.ready)return ok('연결 코드 없음');
  let b;const a=PGLink.open({game:'test',on(t,d){if(t==='room'&&!d.seat&&!b){b=PGLink.open({game:'test',on(t,d){if(t==='msg'){ok(d+' '+!document.getElementById('linkBtn').classList.contains('hidden'));a.bye()}if(t==='no')ok('들어가기 '+d)}});b.join(d.code)}if(t==='peer'&&d)a.send('안녕');if(t==='no')ok('만들기 '+d)}});a.make()})`);
if (linked !== '안녕 true') bad++;
note('태블릿 연결: ' + linked);
await send('Page.navigate', { url: ORIGIN + '/index.html' }); await wait(6000);   // 게임 목록은 첫 화면에 있어요

const only = (process.env.ONLY || '').split(',').filter(Boolean);
const games = (await run('GAMES.map(g=>g.url)')).filter(g => !only.length || only.includes(g.split('/')[1]));
adb('shell', 'cmd', 'connectivity', 'airplane-mode', 'enable'); await wait(3000);     // 게임과 목소리는 인터넷 없이도 돼야 해요
await run(`localStorage.setItem('pg.who',JSON.stringify({id:'guest',at:Date.now()}))`);      // '누가 놀까요?'가 화면을 가리지 않게 슈연린팜으로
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
    const tag=document.querySelector('script[src*="voice.js"][data-game]');if(!tag)return '';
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
// 놀이 기록: 연우로 문제를 풀면 부모님 화면에 나오고, 슈연린팜으로 놀면 늘지 않아야 해요
for (const [id, want] of [['yeonwoo', 1], ['guest', 1]]) {
  await run(`PGPlay.setPlayer('${id}')`);      // 슈연린팜으로 연 게임에서는 localStorage가 따로라서 이 함수로
  await send('Page.navigate', { url: ORIGIN + '/draw/index.html' }); await wait(9000);
  await run(`PGPlay.quiz(true,'math');PGPlay.mark('시험',7)`); await wait(1000);
  await send('Page.navigate', { url: ORIGIN + '/play/index.html' }); await wait(4000);
  await run(`(async()=>{for(let i=0;i<4;i++){[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='0').click();await new Promise(r=>setTimeout(r,200))}})()`); await wait(1500);
  await run(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='연우').click()`); await wait(1500);
  const n = await run(`PGPlay.read('yeonwoo').reduce((a,x)=>a+x.n,0)`), seen = await run(`/수학 1\\/1/.test(document.body.innerText)`);
  if (n !== want || !seen) bad++;
  note(`놀이 기록 ${id}: 연우 문제 ${n}개, 부모님 화면 ${seen ? '나옴' : '안 나옴'}`); shot('70-play-' + id);
}
// 이번 주 등수: 다른 태블릿에서 받아 둔 점수가 인터넷 없이도 이 기기 점수와 함께 나와야 해요 (열쇠는 가짜)
await run(`(()=>{const d=new Date(Date.now()+9*36e5),w=new Date(d-((d.getUTCDay()+6)%7)*864e5).toISOString().slice(0,10);
  localStorage.setItem('pg.net',JSON.stringify({repo:'me/none',token:'github_pat_TEST',from:'here',dev:'00000001',sha:{},todo:{},seen:0}));
  localStorage.setItem('pg.rank.net',JSON.stringify({'00000002':{sha:'x',doc:{v:1,players:[],weeks:{[w]:{darts:{k3:{score:777,at:1}}}},best:{darts:{k3:777}}}}}))})()`);
await send('Page.navigate', { url: ORIGIN + '/rank/index.html' }); await wait(6000);
const ranked = await run(`document.querySelector('#rows').innerText.replace(/\\s+/g,' ')`); if (!/777/.test(ranked)) bad++;
note('이번 주 등수: ' + ranked); shot('75-rank');
await run(`localStorage.removeItem('pg.net');localStorage.removeItem('pg.rank.net')`);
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
// 피아노 타자 극장: 소리, 기기의 파일 고르기로 음원 넣기, 앱을 껐다 켠 뒤 남는지, 악보, 메인으로 가기
if (!only.length || only.includes('piano')) {
  const say = (ok, t) => { if (!ok) bad++; note(`피아노 ${ok ? '됨' : '안 됨'}: ${t}`); };
  const dir = new URL('./try/', import.meta.url).pathname;
  for (const f of ['song-mp3.mp3', 'song-midi.mid']) {
    adb('push', dir + f, '/sdcard/Download/' + f);
    adb('shell', 'am', 'broadcast', '-a', 'android.intent.action.MEDIA_SCANNER_SCAN_FILE', '-d', 'file:///sdcard/Download/' + f);
  }
  const lobby = async () => {
    await send('Page.navigate', { url: ORIGIN + '/piano/index.html' }); await wait(6000);
    await run(`(()=>{const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d instanceof AudioDestinationNode&&!(d.context instanceof OfflineAudioContext)){const n=window.__an=d.context.createAnalyser();n.fftSize=32768;c.call(this,n);c.call(n,d);return d}return c.call(this,d,...a)}})()`);
    await run(`document.querySelector('.kid[data-k=siwoo]').click()`); await wait(1500);
    await run(`document.querySelector('[data-w=piano]').click()`); await wait(800);
  };
  const names = () => run(`[...document.querySelectorAll('[data-my] b')].map(b=>b.textContent).join()`);
  const peak = () => run(`(()=>{const d=new Float32Array(__an.fftSize);__an.getFloatTimeDomainData(d);return [Sound.ctx.state,+Math.max(...d.map(Math.abs)).toFixed(3)]})()`);
  const seen = () => {                                          // 지금 안드로이드 화면에 보이는 글자
    let x = ''; try { adb('shell', 'uiautomator', 'dump', '--compressed', '/sdcard/ui.xml'); x = adb('shell', 'cat', '/sdcard/ui.xml').toString(); } catch (e) { }
    return x;
  };
  const words = x => [...x.matchAll(/ (?:text|content-desc)="([^"]+)"/g)].map(m => m[1]).join(' | ').slice(0, 700);
  const front = () => (adb('shell', 'dumpsys', 'activity', 'activities').toString().match(/(?:topResumedActivity|ResumedActivity)[^\n]*/) || [''])[0];
  const tap = async re => {                                     // 안드로이드 화면에서 글자를 찾아 눌러요
    for (let t = 0; t < 2; t++) {
      const x = seen(); if (t === 0) note(`  화면(${front()}): ${words(x)}`);
      const n = (x.match(/<node[^>]*>/g) || []).find(n => re.test((n.match(/ (?:text|content-desc)="[^"]*"/g) || []).join(' ')));
      if (n) { const [a, b, c, d] = n.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).slice(1).map(Number); note(`  누름 ${n.slice(0, 400)}`); adb('shell', 'input', 'tap', String((a + c) >> 1), String((b + d) >> 1)); return true; }
      await wait(2500);
    }
    return false;
  };
  errors = [];
  await lobby(); await run('Sound.piano(60);Sound.piano(67)'); await wait(400);
  const p = await peak(); say(p && p[0] === 'running' && p[1] > .01, '건반 소리 ' + JSON.stringify(p));
  for (const f of ['song-mp3', 'song-midi']) {
    await run(`document.querySelector('#f-my').click()`); await wait(5000); shot('70-pick-' + f);
    const file = new RegExp(` text="${f}`);                      // 옆의 '미리 보기' 단추는 다른 앱을 열어요
    let ok = await tap(file);
    if (!ok && await tap(/Show roots|Open navigation/i)) { await wait(1500); await tap(/"Downloads"/); await wait(2500); ok = await tap(file); }
    await wait(9000); note(`  고른 뒤(${front()}) ${await run("location.pathname+' '+document.visibilityState+' '+(document.querySelector('#f-my')?document.querySelector('#f-my').files.length:'없음')+' '+Sound.ctx.state+' '+MySongs.list.length")}`); const n = await names(); shot('71-' + f);
    say(ok && n && n.includes(f), `${f} 고르기 (${ok ? '파일 누름' : '파일을 못 찾음'}, 목록: ${n}) ${await run(`document.querySelector('#modal').hidden?'':document.querySelector('#modal').innerText`)}`);
    if (!ok) { adb('shell', 'input', 'keyevent', 'BACK'); await wait(2000); }
  }
  note(adb('logcat', '-d').toString().split('\n').filter(l => /chromium: |documentsui.*(rror|xception)|WIN DEATH|has died/i.test(l)).slice(-15).join('\n'));
  adb('shell', 'am', 'force-stop', PKG); await wait(2000);
  adb('shell', 'am', 'start', '-n', `${PKG}/.MainActivity`); await wait(10000);
  ws.close(); await connect(); await lobby();
  const kept = await names(); say(kept && kept.includes('song-mp3') && kept.includes('song-midi'), '껐다 켠 뒤 음원 ' + kept);
  await run(`[...document.querySelectorAll('[data-my]')].find(b=>/mp3/.test(b.textContent)).click()`); await wait(6000); shot('72-ready');
  await run(`document.querySelector('#modal [data-m=show]').click()`); await wait(7000);
  const q = await peak(); shot('73-play'); say(q && q[1] > .01 && !await run(`document.querySelector('#play').hidden`), '넣은 MP3로 공연 ' + JSON.stringify(q));
  await lobby(); await run(`document.querySelector('[data-w=sheet]').click()`); await wait(800);
  await run(`[...document.querySelectorAll('[data-my]')].find(b=>/midi/.test(b.textContent)).click()`); await wait(5000); shot('74-sheet');
  say(await run(`!document.querySelector('#sheet').hidden&&document.querySelectorAll('#sheet svg path').length>20`), 'MIDI 악보 보기');
  adb('shell', 'settings', 'put', 'system', 'user_rotation', '1'); await wait(4000); shot('75-portrait');
  say(await run('innerHeight>innerWidth&&document.documentElement.scrollWidth<=innerWidth+1'), '세로 화면');
  adb('shell', 'settings', 'put', 'system', 'user_rotation', '0'); await wait(3000);
  await send('Page.navigate', { url: ORIGIN + '/piano/index.html' }); await wait(5000);
  await run(`document.querySelector('#pg-home').click()`); await wait(5000);
  say(await run(`location.pathname==='/index.html'&&!!document.querySelector('#openGuide')`), '메인으로 가기 ' + await run('location.pathname'));
  say(!errors.length, '오류 ' + JSON.stringify([...new Set(errors)]));
}
adb('shell', 'am', 'force-stop', PKG);
note('앱 멈춤 기록: ' + (adb('logcat', '-d', '-b', 'crash').toString().slice(0, 1500) || '없음'));
fs.writeFileSync(`${out}/report.txt`, report.join('\n') + '\n');
ws.close();
process.exit(bad ? 1 : 0);
