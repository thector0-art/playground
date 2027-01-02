// 게임 파일을 모아 앱 안에 넣을 폴더(app/src/main/assets/www)를 만들어요.
//   node android/tools/build-www.mjs [게임 저장소들을 받아 둘 폴더]
// games.js에 있는 게임을 읽어서, 다른 저장소의 게임은 GitHub에서 받고 주소를 앱 안 경로로 바꿔요.
import { execFile, execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const android = path.join(here, '..');
const root = path.join(android, '..');
const out = path.join(android, 'app/src/main/assets/www');
const cache = path.resolve(process.argv[2] || path.join(android, 'build/games'));
const SITE = 'https://thector0-art.github.io/';

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'games.js'), 'utf8'), ctx);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(cache, { recursive: true });

const SKIP = new Set(['.git', '.github', '.nojekyll', 'worker', 'test.js', 'sw.js', 'manifest.webmanifest']);
const copy = (from, to) => fs.cpSync(from, to, { recursive: true, filter: f => f === from || (!SKIP.has(path.basename(f)) && !f.endsWith('.md')) });

for (const f of ['index.html', 'games.js', 'icon.svg', 'icon-192.png']) fs.copyFileSync(path.join(root, f), path.join(out, f));
fs.copyFileSync(path.join(root, 'icon-192.png'), path.join(out, 'favicon.ico'));
fs.cpSync(path.join(root, 'shots'), path.join(out, 'shots'), { recursive: true });
fs.cpSync(path.join(android, 'web'), out, { recursive: true });

copy(path.join(root, 'rank'), path.join(out, 'rank'));   // 이번 주 등수
copy(path.join(root, 'play'), path.join(out, 'play'));   // 놀이 기록과 부모님 화면
copy(path.join(root, 'link'), path.join(out, 'link'));   // 태블릿 연결

// 캐릭터 목소리: 앱이 너무 커지지 않게(GitHub 파일 하나 100MB까지) 소리를 더 작은 ogg로 바꿔 앱 안에 넣어요.
// ffmpeg가 없으면 소리는 넣지 않고, 앱이 인터넷에서 받아 말해요(인터넷이 없으면 기기 음성).
const voice = path.join(root, 'voice');
const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0;
fs.mkdirSync(path.join(out, 'voice'), { recursive: true });
for (const f of fs.readdirSync(voice)) if (/\.(js|json)$/.test(f)) fs.copyFileSync(path.join(voice, f), path.join(out, 'voice', f));
if (hasFfmpeg) {
  const list = fs.readdirSync(voice, { recursive: true }).filter(f => f.endsWith('.mp3'));
  const made = path.join(path.dirname(cache), 'voice-ogg');       // 한 번 바꾼 소리는 다시 써요
  const one = f => new Promise((ok, no) => {
    const from = path.join(voice, f), to = path.join(made, f.replace(/mp3$/, 'ogg'));
    if (fs.existsSync(to) && fs.statSync(to).mtimeMs >= fs.statSync(from).mtimeMs) return ok();
    fs.mkdirSync(path.dirname(to), { recursive: true });
    execFile('ffmpeg', ['-v', 'error', '-y', '-i', from, '-ac', '1', '-ar', '48000', '-c:a', 'libopus', '-b:a', '24k', '-application', 'voip', '-map_metadata', '-1', to], e => e ? no(e) : ok());
  });
  let i = 0;
  await Promise.all(Array.from({ length: os.availableParallelism() }, async () => { while (i < list.length) await one(list[i++]); }));
  for (const f of list) {
    const g = f.replace(/mp3$/, 'ogg');
    fs.mkdirSync(path.join(out, 'voice', path.dirname(g)), { recursive: true });
    fs.copyFileSync(path.join(made, g), path.join(out, 'voice', g));
  }
}
const versions = [], dirs = [];
for (const g of ctx.window.GAMES) {
  if (!g.url.startsWith(SITE)) throw new Error(`${g.title}: 모르는 주소 ${g.url}`);
  const [repo, sub] = g.url.slice(SITE.length).split('/');
  if (repo === 'playground') {
    copy(path.join(root, sub), path.join(out, sub));
    dirs.push(sub);
  } else {
    const dir = path.join(cache, repo);
    fs.rmSync(dir, { recursive: true, force: true });
    execFileSync('git', ['clone', '-q', '--depth', '1', `https://github.com/thector0-art/${repo}.git`, dir], { stdio: 'inherit' });
    versions.push(`${repo} ${execFileSync('git', ['-C', dir, 'log', '-1', '--format=%h %cs %s']).toString().trim()}`);
    copy(dir, path.join(out, repo));
    dirs.push(repo);
  }
}

const FONT = /<link[^>]*href="https:\/\/fonts\.googleapis\.com\/css2\?family=Jua[^>]*>/g;
const PRECONNECT = /<link[^>]*href="https:\/\/fonts\.(googleapis|gstatic)\.com"[^>]*>/g;
const inApp = s => s
  .replaceAll(SITE + 'playground/', '/')
  .replaceAll(SITE, '/')
  .replace(FONT, '<link rel="stylesheet" href="/fonts/jua.css">')
  .replace(PRECONNECT, '')
  .replace(/<link[^>]*rel="manifest"[^>]*>/g, '');

const problems = [];
// 앱은 인터넷을 등수판에만 써요. 그림책의 AI 연결·QR 옮기기 칸을 숨기고, 물감 번지기만 된다고 알려 줘요
const APP_ONLY = {
  'makePictureBook/magic.js': [
    ['<div class="ai-set"><h3>✨ 그림 마법 (무료 AI)</h3>', '<div class="ai-set in-app"><style>.ai-set.in-app > :not(h3):not(.app-note) { display: none !important; }</style><h3>🎨 그림 마법</h3><p class="lim app-note">앱에서는 기기 안 <b>물감 번지기</b>만 할 수 있어요. AI 그림 마법은 인터넷 브라우저로 여는 웹 그림책에서 쓸 수 있어요.</p>'],
    [' 그림을 알아보고 새로 그려 주는 무료 마법은 어른 설정(⚙️ 길게 누르기)에서 연결할 수 있어요.', ''],
    ['const aiReady = () => !!st().aiUrl;', 'const aiReady = () => false;']
  ]
};
for (const d of ['', 'rank', 'voice', 'play', 'link', ...dirs]) {
  for (const f of fs.readdirSync(path.join(out, d))) {
    if (!/\.(html|js|css)$/.test(f) || f === 'app-bridge.js' || /^three/.test(f)) continue;
    const file = path.join(out, d, f);
    let s = inApp(fs.readFileSync(file, 'utf8'));
    if (f === 'index.html') {
      if (!/<head[^>]*>/i.test(s) && !/<!doctype html>/i.test(s)) problems.push(`${d}/index.html 앞부분을 못 찾음`);
      s = /<head[^>]*>/i.test(s)
        ? s.replace(/<head[^>]*>/i, m => m + '\n<script src="/app-bridge.js"></script>')
        : s.replace(/<!doctype html>/i, m => m + '\n<script src="/app-bridge.js"></script>');
    }
    // 메인으로 가는 주소는 앱 안에서 '/'만으로는 열리지 않아요(404). 자바스크립트로 만든 단추까지 모두 파일 이름을 붙여요.
    s = s.replace(/\bhref(\s*[=:,]\s*)(["'`])\/\2/g, 'href$1$2/index.html$2');
    if (/\b(href|location|assign|open)\b.{0,12}["'`]\/["'`]/.test(s)) problems.push(`${d}/${f}: 앱에서 열리지 않는 메인 주소 '/'가 남음`);
    if (f === 'games.js' && d === '') s = s.replace(/url: '([^']*)\/'/g, "url: '$1/index.html'");
    if (d === 'voice' && f === 'voice.js') {
      const ext = "base + f + '.mp3'";
      if (!s.includes(ext)) problems.push('voice/voice.js: 소리 주소를 못 찾음');
      s = s.replace(ext, () => hasFfmpeg ? "base + f + '.ogg'" : `'${SITE}playground/voice/' + f + '.mp3'`);
      fs.writeFileSync(file, s);
      continue;
    }
    if (/fonts\.googleapis|thector0-art\.github\.io/.test(s)) problems.push(`${d}/${f}: 바깥 주소가 남음`);
    for (const [from, to] of APP_ONLY[`${d}/${f}`] || []) {
      if (!s.includes(from)) problems.push(`${d}/${f}: 앱에서 바꿀 글을 못 찾음 (${from.slice(0, 30)})`);
      s = s.replace(from, () => to);
    }
    fs.writeFileSync(file, s);
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
fs.writeFileSync(path.join(out, 'versions.txt'), versions.join('\n') + '\n');
console.log(`게임 ${dirs.length}개를 앱 폴더에 넣었어요.\n` + versions.join('\n'));
