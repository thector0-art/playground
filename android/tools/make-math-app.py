#!/usr/bin/env python3
"""수학 공책 앱(math.apk)을 만들어요. 놀이터 앱의 틀을 그대로 쓰고 이름, 아이콘, 속 파일만 바꿔요.
사용: python3 -I android/tools/make-math-app.py 버전번호 서명안한.apk [열쇠파일]   (그다음 zipalign -p 4, apksigner)
열쇠파일(key.json, {"code": 연결 코드})을 주면 켜자마자 기록 모으기에 연결되는 가족용 앱이 돼요. 그 파일과 가족용 앱은 공개 저장소에 절대 올리지 마세요.
필요: pillow. 마이크 권한은 필요 없어서 빼요. 인터넷 권한은 부모님이 '태블릿 기록 모으기'를 연결했을 때만 써요."""
import io, os, struct, sys, zipfile
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); VER = int(sys.argv[1]); OUT = sys.argv[2]
OLD, PKG, NONE = 'io.github.thector0art.playground', 'io.github.thector0art.mathbook', 0xffffffff
z = zipfile.ZipFile(os.path.join(ROOT, 'app/playground.apk'))

def pool_read(b, o):
    t, h, size, n, ns, flags, ss, sty = struct.unpack_from('<HHIIIIII', b, o); assert t == 1
    offs = struct.unpack_from(f'<{n}I', b, o + h); u8 = bool(flags & 256); S = []
    for k in offs:
        q = o + ss + k
        if u8:
            for _ in range(2):
                last = q; v = b[q]; q += 1
                if v & 128: v = (v & 127) << 8 | b[q]; q += 1
            S.append(b[q:q + v].decode('utf-8', 'surrogatepass'))
        else:
            v = struct.unpack_from('<H', b, q)[0]; q += 2
            if v & 0x8000: v = (v & 0x7fff) << 16 | struct.unpack_from('<H', b, q)[0]; q += 2
            S.append(b[q:q + v * 2].decode('utf-16le', 'surrogatepass'))
    return S, flags, size, ns, (b[o + h + 4 * n:o + h + 4 * (n + ns)], b[o + sty:o + size] if ns else b'')

def pool_write(S, flags, ns=0, styles=(b'', b'')):
    d = b''; offs = []; flags &= ~1
    for s in S:
        offs.append(len(d))
        if flags & 256:
            e = s.encode('utf-8', 'surrogatepass'); u = len(s.encode('utf-16le', 'surrogatepass')) // 2
            for v in (u, len(e)): d += bytes([v]) if v < 128 else bytes([v >> 8 | 128, v & 255])
            d += e + b'\0'
        else:
            e = s.encode('utf-16le', 'surrogatepass'); assert len(e) < 65000; d += struct.pack('<H', len(e) // 2) + e + b'\0\0'
    d += b'\0' * (-len(d) % 4); ss = 28 + 4 * (len(S) + ns); st = ss + len(d) if ns else 0
    return struct.pack('<HHIIIIII', 1, 28, ss + len(d) + len(styles[1]), len(S), ns, flags, ss, st) + struct.pack(f'<{len(S)}I', *offs) + styles[0] + d + styles[1]

def manifest(b):
    S, fl, size, _, _ = pool_read(b, 8); i = 8 + size; out = bytearray(); skip = None; ver = gone = 0
    DROP = {'android.permission.RECORD_AUDIO', 'android.permission.MODIFY_AUDIO_SETTINGS', 'android.hardware.microphone'}
    at = lambda c, o: struct.unpack_from('<I', c, o)[0]
    while i < len(b):
        ty, hs, sz = struct.unpack_from('<HHI', b, i); c = bytearray(b[i:i + sz]); i += sz
        if ty == 0x102:
            a0, _, cnt = struct.unpack_from('<HHH', c, hs + 8); name = S[at(c, hs + 4)]
            for j in range(cnt):
                o = hs + a0 + 20 * j; an = S[at(c, o + 4)]; raw = at(c, o + 8)
                if an == 'versionCode' and name == 'manifest': struct.pack_into('<I', c, o + 16, VER); ver += 1
                if an == 'name' and name in ('uses-permission', 'uses-feature') and raw != NONE and S[raw] in DROP: skip = name
            if skip: gone += 1; continue
        elif skip and ty == 0x103: assert S[at(c, hs + 4)] == skip; skip = None; continue
        out += c
    assert ver == 1 and gone == 3, (ver, gone)
    new = {OLD: PKG, OLD + '.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION': PKG + '.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION', OLD + '.androidx-startup': PKG + '.androidx-startup', '1.0.4': f'1.0.{VER}'}
    assert all(k in S for k in new); S = [new.get(s, s) for s in S]; r = pool_write(S, fl) + bytes(out)
    return struct.pack('<HHI', 3, 8, 8 + len(r)) + r

def strings(b):
    t, h, total, npk = struct.unpack_from('<HHII', b, 0); S, fl, size, ns, st = pool_read(b, h)
    new = {'슈연린팜 놀이터': '수학 공책', '놀이터 메인 화면으로 갈까요?': '처음 화면으로 갈까요?', '놀이터를 끝낼까요?': '수학 공책을 끝낼까요?', '계속 놀래요': '계속할래요'}
    assert all(k in S for k in new), [k for k in new if k not in S]
    r = pool_write([new.get(s, s) for s in S], fl, ns, st) + b[h + size:]; return struct.pack('<HHII', t, h, h + len(r), npk) + r

icon = Image.open(os.path.join(ROOT, 'math/icon-512.png')).convert('RGBA')
def png(old, fg):
    w, hgt = Image.open(io.BytesIO(old)).size; bg = icon.getpixel((256, 12))[:3] + (255,); im = Image.new('RGBA', (w, hgt), (0, 0, 0, 0) if fg else bg)
    if fg: k = round(w * .70); im.alpha_composite(icon.resize((k, k), Image.LANCZOS), ((w - k) // 2, (hgt - k) // 2))
    o = io.BytesIO(); im.save(o, 'PNG'); return o.getvalue()

o = zipfile.ZipFile(OUT, 'w'); n = 0
for f in z.infolist():
    if f.filename.startswith(('assets/www/', 'META-INF/')) and not f.filename.endswith(('.version', '.properties')) or f.filename.startswith('assets/www/'): continue
    d = z.read(f)
    if f.filename == 'AndroidManifest.xml': d = manifest(d)
    elif f.filename == 'resources.arsc': d = strings(d)
    elif f.filename.endswith('/ic_bg.png'): d = png(d, 0); n += 1
    elif f.filename.endswith('/ic_fg.png'): d = png(d, 1); n += 1
    o.writestr(f, d, compress_type=f.compress_type)
assert n == 2
www = {}; src = os.path.join(ROOT, 'math')
for dp, _, fs in os.walk(src):
    for x in fs:
        p = os.path.join(dp, x); r = os.path.relpath(p, src)
        if r in ('sw.js', 'manifest.webmanifest') or x.endswith('.md'): continue
        www[r] = open(p, 'rb').read()
h = www['index.html'].decode(); assert '<head>' in h and 'rel="manifest"' in h
h = h.replace('<head>', '<head>\n<script src="app-bridge.js"></script>').replace('<link rel="manifest" href="manifest.webmanifest">\n', ''); www['index.html'] = h.encode()
www['app-bridge.js'] = open(os.path.join(ROOT, 'android/web/app-bridge.js'), 'rb').read(); www['favicon.ico'] = www['icon-192.png']
assert 'key.json' not in www
if len(sys.argv) > 3: www['key.json'] = open(sys.argv[3], 'rb').read()
for r, d in sorted(www.items()): o.writestr('assets/www/' + r, d, compress_type=0 if r.endswith(('.woff2', '.png', '.webp', '.mp3')) else 8)
o.close(); print(len(www), '개 파일', os.path.getsize(OUT) // 1024, 'KB')
