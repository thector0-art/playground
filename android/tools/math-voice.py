# 수학 공책 목소리 만들기: 말 토막마다 선생님 목소리(gd, AI로 만든 목소리)로 mp3를 만들고, 받아쓰기로 다시 들어 확인한다.
# 쓰는 법: python android/tools/math-voice.py 몇번째 모두몇
import json, os, re, subprocess, sys, time, unicodedata, difflib
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
me, parts = [int(x) for x in sys.argv[1].split(',')], int(sys.argv[2]); out = 'math/voice'; os.makedirs(out, exist_ok=True)
todo = [x for x in json.load(open('android/tools/math-voice.json')) if not os.path.exists(f'{out}/{x[0]}.mp3')]
todo.sort(key=lambda x: (len(x[1]), x[1])); todo = [x for i, x in enumerate(todo) if i % parts in me]; print('할 일', len(todo), flush=True)
if not todo: sys.exit()
S = ['', *'일이삼사오육칠팔구']; N1 = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉']; N10 = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔']
def sino(n):
    n = int(n); o = ''
    if not n: return '영'
    for d, u in ((1000, '천'), (100, '백'), (10, '십')):
        q = n // d
        if q: o += (S[q] if q > 1 and q < 10 else '') + u
        n %= d
    return o + S[n]
def native(n): n = int(n); return sino(n) if not n or n > 99 else '스무' if n == 20 else N10[n // 10] + N1[n % 10]
flat = lambda s: unicodedata.normalize('NFD', re.sub(r'[^가-힣]', '', s))
def like(heard, want):
    h = heard.replace('+', '더하기').replace('×', '곱하기').replace('-', '빼기'); w = flat(want)
    return max(difflib.SequenceMatcher(None, flat(re.sub(r'\d+', lambda m: f(m[0]), h)), w, autojunk=False).ratio() for f in (sino, native))
def trim(x, sr):
    f = int(sr * .01); e = np.array([np.sqrt(np.mean(x[i:i + f] ** 2)) for i in range(0, len(x) - f, f)]); on = np.where(e > max(e.max() * .03, .002))[0]
    if not len(on): return x[:0]
    x = x[max(0, on[0] * f - int(.03 * sr)):(on[-1] + 1) * f + int(.07 * sr)].copy(); n = int(.012 * sr); x[:n] *= np.linspace(0, 1, n); x[-n * 3:] *= np.linspace(1, 0, n * 3); return x
subprocess.run('ffmpeg -v error -y -i voice/gd/821ff3fa04.mp3 -i voice/gd/9ebd9dfe05.mp3 -filter_complex [0][1]concat=n=2:v=0:a=1 /tmp/ref.wav', shell=True, check=True)
torch.set_num_threads(os.cpu_count()); m = Qwen3TTSModel.from_pretrained(os.environ.get('TTS', 'Qwen/Qwen3-TTS-12Hz-0.6B-Base'), device_map='cpu', dtype=torch.bfloat16 if os.environ.get('BF16') else torch.float32)
p = m.create_voice_clone_prompt(ref_audio='/tmp/ref.wav', ref_text='세발자전거 네 대의 바퀴는 모두 몇 개일까요? 개미 같은 곤충의 다리는 모두 몇 개일까요?')
done = set(); last = [time.time()]
def save(low=0):
    for k, (q, x, h, t, d) in best.items():
        if q < low or (k, q) in done: continue
        done.add((k, q))
        x = np.clip(x * min(6, .1 / max(1e-4, float(np.sqrt(np.mean(x ** 2))))), -.97, .97); sf.write('/tmp/a.wav', x, sr); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/a.wav', '-ac', '1', '-ar', '24000', '-b:a', '40k', f'{out}/{k}.mp3'], check=True)
    # 중간에 멈춰도 만든 것이 남게 4분마다 올린다
    if os.environ.get('GITHUB_ACTIONS') and time.time() - last[0] > 240:
        last[0] = time.time(); b = os.environ['GITHUB_REF_NAME']
        subprocess.run(f'git config user.name "github-actions[bot]"; git config user.email "41898282+github-actions[bot]@users.noreply.github.com"; git add math/voice; git commit -q -m "수학 공책 목소리 {me[0]}"; for i in 1 2 3 4 5; do git pull -q --rebase origin {b} && git push -q origin HEAD:{b} && break; sleep $((RANDOM % 9 + 2)); done', shell=True, executable='/bin/bash')
ear = WhisperModel('small', device='cpu', compute_type='int8'); best = {}; t0 = time.time(); work = todo
for turn in range(4):
    i = 0
    while i < len(work):
        n = 12 if len(work[i][1]) < 12 else 6; b = work[i:i + n]; i += n  # 긴 말은 조금씩 (메모리)
        w, sr = m.generate_voice_clone(text=[t for _, t in b], language=['Korean'] * len(b), voice_clone_prompt=p, max_new_tokens=int(18 + max(len(re.sub(r'\W', '', t)) for _, t in b) * 3.4))
        for (k, t), x in zip(b, w):
            x = trim(np.asarray(x, dtype=np.float32), sr); n = len(re.sub(r'\W', '', t)); d = len(x) / sr
            if d < .12: continue
            y = resample_poly(np.concatenate([np.zeros(sr // 3, np.float32), x, np.zeros(sr // 3, np.float32)]), 2, 3).astype(np.float32); h = ''.join(s.text for s in ear.transcribe(y, language='ko', beam_size=3, condition_on_previous_text=False)[0]); q = like(h, t) - (.35 if d > n * .32 + .75 or d < n * .085 else 0)
            if k not in best or q > best[k][0]: best[k] = (q, x, h.strip(), t, d)
        print(turn, i, len(work), '%.0f초' % (time.time() - t0), flush=True)
        save(.9)
        if time.time() - t0 > 75 * 60: break
    work = [x for x in todo if x[0] not in best or best[x[0]][0] < (.86 if len(x[1]) > 4 else .7)]; print('다시', len(work), flush=True)
    if not work or time.time() - t0 > 60 * 60: break
    save()
save()
for q, x, h, t, d in best.values():
    if q < .8: print('낮음 %.2f %.1fs | %s | %s' % (q, d, t, h))
print('끝', len(best), '평균 %.3f' % np.mean([v[0] for v in best.values()]))
