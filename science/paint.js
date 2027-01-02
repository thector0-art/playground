// 과학 실험섬: 섬 화면 그래픽(WebGL). 알갱이 칸을 부드러운 물·흙·얼음·용암으로 바꿔 그려요.
// 기기가 WebGL을 못 쓰면 draw.js가 예전처럼 점으로 그려요.
(() => {
'use strict';
const { T, GAS } = Sim;
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;
varying vec2 v; uniform sampler2D uC,uD,uL; uniform vec2 uG; uniform float uT,uP,uK,uH,uR;
vec3 warm(float t){float v=clamp((t-15.)/75.,0.,1.);return mix(mix(vec3(.20,.55,.95),vec3(.72,.45,.80),smoothstep(0.,.5,v)),vec3(.97,.34,.22),smoothstep(.45,1.,v));}
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
// 조약돌 무늬: x 가장자리까지 거리, y 돌마다 다른 밝기
vec2 vo(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,k=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),q=i+g;float d=length(g+vec2(h(q),h(q+17.))*.8+.1-f);if(d<a){b=a;a=d;k=h(q+5.);}else if(d<b)b=d;}return vec2(b-a,k);}
vec3 petal(float c){if(c<.5)return vec3(.46,.28,.15);if(c<1.5)return vec3(.93,.27,.27);if(c<2.5)return vec3(1.,.78,.16);if(c<3.5)return vec3(.3,.48,.95);if(c<4.5)return vec3(1.,.5,.71);if(c<5.5)return vec3(1.);return vec3(.64,.42,.91);}
vec4 D(vec2 p){return texture2D(uD,p/uG);}
bool is(float a,int b){return abs(a-float(b))<.5;}
void main(){
  vec2 p0=v*uG,p=p0+(vec2(n(p0*.8),n(p0*.8+40.))-.5)*.55*uR,c=floor(p),f=p-c;
  vec3 wx=vec3(.5*(1.-f.x)*(1.-f.x),.75-(f.x-.5)*(f.x-.5),.5*f.x*f.x),wy=vec3(.5*(1.-f.y)*(1.-f.y),.75-(f.y-.5)*(f.y-.5),.5*f.y*f.y),dx=vec3(f.x-1.,1.-2.*f.x,f.x),dy=vec3(f.y-1.,1.-2.*f.y,f.y);
  float t[9],w[9],u[9],air=0.,lo=99.,hi=0.,ua=0.;vec2 N=vec2(0.);
  for(int j=0;j<3;j++)for(int i=0;i<3;i++){float X=i==0?wx.x:i==1?wx.y:wx.z,Y=j==0?wy.x:j==1?wy.y:wy.z,E=i==0?dx.x:i==1?dx.y:dx.z,F=j==0?dy.x:j==1?dy.y:dy.z;vec2 q=clamp(c+vec2(float(i)-1.,float(j)-1.),vec2(0.),uG-1.);vec4 s=texture2D(uC,(q+.5)/uG);float k=floor(s.r*255.+.5),W=X*Y;
    for(int z=0;z<9;z++)if(z==j*3+i){t[z]=k;w[z]=W;u[z]=s.g*255.;}
    lo=min(lo,k);hi=max(hi,k);ua+=W*s.g*255.;if(k<.5){air+=W;N+=vec2(E*Y,X*F);}}
  float best=-1.,k=0.,au=0.;
  if(hi-lo<.5){k=hi;au=ua;}else for(int i=0;i<9;i++){if(t[i]<.5)continue;float s=0.,a=0.;for(int j=0;j<9;j++)if(abs(t[j]-t[i])<.5){s+=w[j];a+=w[j]*u[j];}if(s>best){best=s;k=t[i];au=a/s;}}
  vec4 d=D(p0);float top=d.r*255.,dep=d.b*255.,T=uT,lit=dot(N,vec2(-.45,-.89)),glow;vec4 L=texture2D(uL,v);glow=L.r;
  float cov=clamp((.62-air)*uP+.5,0.,1.);vec3 C=vec3(0.);float A=1.;float g=h(floor(p0*3.)),em=0.;
  if(cov>0.){
    if(is(k,${T.SAND})){C=mix(vec3(.98,.86,.57),vec3(.83,.62,.34),clamp(dep/26.,0.,1.));C+=(n(p0*vec2(.35,1.3))-.5)*.10+(g-.5)*.11;C+=step(.985,g)*.25;}
    else if(is(k,${T.WATER})||is(k,${T.SALTW})){float q=1.-exp(-top*.055);C=mix(vec3(.36,.80,.94),vec3(.04,.27,.58),q);if(is(k,${T.SALTW}))C=mix(C,vec3(.05,.45,.58),.28);
      vec2 r=p0*.22+vec2(sin(p0.y*.3+T*.9),cos(p0.x*.26-T*.7))*.35;float ca=pow(1.-abs(2.*n(r+T*.16)-1.),7.)+pow(1.-abs(2.*n(r*1.6-T*.13+9.)-1.),9.);C+=ca*.17*(1.-q*.75);
      float sf=smoothstep(2.1+sin(p0.x*.35+T*1.8)*.5,.3,top);if(uH>-.5){float tt=uH>200.?au/2.5:uH;C=mix(C,warm(tt)*(1.06-.35*q),.82);}C=mix(C,vec3(.93,.99,1.),sf*.8);C+=vec3(.10,.16,.14)*smoothstep(6.,1.,top);A=mix(.74,.95,q);A=max(A,sf*.95);lit*=.4;}
    else if(is(k,${T.SOIL})){vec2 b=vo(p0*.24);C=mix(vec3(.60,.38,.23),vec3(.36,.21,.14),clamp(dep/30.,0.,1.));C+=(fb(p0*.45)-.5)*.16+(g-.5)*.05;if(b.y>.72)C=mix(C,vec3(.66,.52,.40),smoothstep(.12,.3,b.x)*.75);C*=1.-.34*clamp(au/170.,0.,1.);
      float bl=1.5+n(vec2(p0.x*2.6,3.))*1.9+n(vec2(p0.x*.5,9.))*1.1;if(top<bl+1.2){float z=smoothstep(bl+1.2,bl-.2,top);vec3 G=mix(vec3(.24,.52,.20),vec3(.56,.80,.30),clamp(1.-top/2.6,0.,1.));G+=(n(vec2(p0.x*3.2,p0.y*.5))-.5)*.16;C=mix(C,G,z);}}
    else if(is(k,${T.ROCK})){vec2 b=vo(p0*vec2(.10,.15)+n(p0*.1)*.7);C=mix(vec3(.55,.47,.44),vec3(.27,.23,.27),clamp(dep/44.,0.,1.));C*=.84+b.y*.26;C*=.72+.28*smoothstep(.0,.09,b.x);C+=(fb(p0*.6)-.5)*.11;C+=vec3(.16,.14,.10)*smoothstep(1.8,.2,dep);}
    else if(is(k,${T.STONE})){vec2 b=vo(p0*.30);C=vec3(.60,.62,.67)*(.78+b.y*.34);C*=.66+.34*smoothstep(0.,.14,b.x);C+=(fb(p0*.9)-.5)*.12;float q=smoothstep(40.,190.,au);C=mix(C,vec3(.95,.36,.12),q*(.35+.5*(1.-smoothstep(0.,.2,b.x))));em=q*.4;}
    else if(is(k,${T.ICE})){float s=n(vec2(p0.x*.35-p0.y*.5,p0.y*.12+p0.x*.05)*1.5);C=mix(vec3(.60,.86,.98),vec3(.86,.97,1.),s);vec2 b=vo(p0*.16);C+=.22*(1.-smoothstep(0.,.05,b.x));C+=smoothstep(.72,.8,s)*.14;C+=smoothstep(.05,.45,air)*.20;A=.90;lit*=1.5;}
    else if(is(k,${T.SNOW})){C=vec3(.95,.98,1.)-(1.-n(p0*.8))*.07;C+=step(.97,g)*.1;}
    else if(is(k,${T.WOOD})){float r=n(vec2(p0.x*.28,p0.y*2.1)+n(p0*.3)*1.5);C=mix(vec3(.50,.30,.16),vec3(.78,.53,.30),r);float y=fract(p0.y/5.);C*=.8+.2*smoothstep(0.,.1,y)*smoothstep(1.,.9,y);if(au>.4)C=mix(C,vec3(.17,.14,.14)+r*.08,clamp(au,0.,1.)*.88);}
    else if(is(k,${T.BURN})||is(k,${T.OILF})){float r=fb(p0*.9+vec2(0.,T*.5));C=mix(vec3(.20,.09,.06),vec3(1.,.52,.10),smoothstep(.36,.66,r));C+=vec3(.5,.3,.05)*smoothstep(.62,.8,r);em=.6;lit*=.3;}
    else if(is(k,${T.LAVA})){float r=fb(p0*.19+vec2(T*.09,sin(T*.13)*.5)+fb(p0*.12-T*.05)*1.3);C=mix(vec3(.55,.07,.03),vec3(1.,.42,.06),smoothstep(.28,.52,r));C=mix(C,vec3(1.,.88,.38),smoothstep(.52,.74,r));C+=vec3(.45,.30,.08)*smoothstep(3.,.2,dep);em=1.;lit*=.2;}
    else if(is(k,${T.OIL})){C=mix(vec3(1.,.82,.30),vec3(.70,.43,.06),1.-exp(-dep*.06));C+=pow(1.-abs(2.*n(p0*vec2(.12,.4)+T*.07)-1.),6.)*.2;C=mix(C,vec3(1.,.97,.75),smoothstep(1.7,.3,top)*.7);A=.92;lit*=.4;}
    else if(is(k,${T.GLASS})){float s=n(vec2(p0.x*.5+p0.y*.35,1.));C=mix(vec3(.62,.88,.84),vec3(.92,1.,.98),smoothstep(.55,.75,s));C=mix(C,vec3(1.,.55,.25),smoothstep(40.,190.,au)*.6);C+=smoothstep(.1,.5,air)*.25;A=.66+smoothstep(.1,.5,air)*.25;}
    else if(is(k,${T.WALL})){C=vec3(.62,.84,.93);float e=smoothstep(.06,.42,air);A=.42+e*.45;C+=e*.2;C-=.16*smoothstep(.05,.3,N.x);}
    else if(is(k,${T.FILTER})){C=vec3(.97,.95,.88)-step(.5,n(p0*3.))*.06;}
    else if(is(k,${T.IRON})){C=vec3(.24,.26,.31)+(g-.4)*.24;C+=step(.93,g)*.35;}
    else if(is(k,${T.ALU})){C=vec3(.74,.77,.82)+(g-.5)*.3;C+=step(.94,g)*.25;}
    else if(is(k,${T.SALT})||is(k,${T.ALUM})||is(k,${T.SUGAR})){vec2 b=vo(p0*.9);C=vec3(.98,.97,.98)*(.84+b.y*.18)-(1.-smoothstep(0.,.16,b.x))*.10;C+=step(.97,g)*.1;}
    else if(is(k,${T.SEED})){C=petal(floor(au+.5))*(.82+.3*lit);}
    else if(is(k,${T.VINE})){vec2 b=vo(p0*.34+vec2(n(p0*.2),0.));C=mix(vec3(.16,.46,.20),vec3(.50,.82,.34),b.y*.7+.3*smoothstep(0.,.5,b.x));C*=.62+.38*smoothstep(0.,.16,b.x);}
    else C=vec3(.75)+(g-.5)*.1;
    if(em<.5)C*=1.+lit*.42;C+=vec3(1.,.46,.14)*glow*(em>.5?.05:.42);
  }
  vec4 O=vec4(C*A,A)*cov;
  // 공기: 둘레를 비추는 빛, 불꽃, 연기, 김
  O.rgb+=vec3(1.,.50,.15)*glow*.38*(1.-O.a);
  if(L.g>.004){vec2 q=vec2(n(p0*.42+vec2(0.,T*3.2)),n(p0*.5+vec2(20.,T*2.4)))-.5;vec2 fp=p0+vec2(q.x*1.7,.9+q.y*1.4);
    float F=D(fp).a*.5+D(fp+vec2(.9,.4)).a*.24+D(fp+vec2(-.9,.4)).a*.24+D(fp+vec2(0.,1.5)).a*.34+D(fp+vec2(0.,2.8)).a*.18;
    if(F>.03){vec3 K=mix(vec3(.90,.20,.03),vec3(1.,.55,.08),smoothstep(.12,.42,F));K=mix(K,vec3(1.,.90,.48),smoothstep(.50,1.15,F));float a=smoothstep(.05,.26,F)*.95;if(cov>.5)a*=.75;O=vec4(K*a,a*.9)+O*(1.-a);}}
  float st=L.b+L.a;if(st>.004){float z=.62+.76*n(p0*.28+vec2(T*.25,T*.6));float a=min(.5,L.a*2.2*z);O=vec4(vec3(.25,.24,.27)*a,a)+O*(1.-a);a=min(.88,(L.b*1.7+D(p0).g*.22)*z);float wl=.92+.08*z;O=vec4(vec3(wl,wl,1.)*a,a)+O*(1.-a);}
  gl_FragColor=O*uK;
}`;
let R = null, dead = false;
function boot() {
  if (R || dead) return R; try {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) throw 0;
    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); if (!hp || !hp.precision) throw 0;
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const tex = ['uC', 'uD', 'uL'].map((name, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); const f = i ? gl.LINEAR : gl.NEAREST; for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.uniform1i(gl.getUniformLocation(pr, name), i); return t; }), U = {}; for (const k of ['uG', 'uT', 'uP', 'uK', 'uH', 'uR']) U[k] = gl.getUniformLocation(pr, k);
    cv.addEventListener('webglcontextlost', () => { dead = true; R = null; }); gl.clearColor(0, 0, 0, 0); R = { cv, gl, U, tex }; return R;
  } catch (e) { console.warn('섬 그래픽: 점으로 그리기', e); dead = true; return null; }
}
let buf = {};
// w: 칸 세상, pw×ph: 그릴 크기(픽셀). 그린 캔버스를 돌려줘요
function paint(w, pw, ph, time, heat = -1, rough = 1) {
  const r = boot(); if (!r) return null; const { gl, cv, U } = r, { W, H, t, a } = w; if (gl.isContextLost()) { dead = true; R = null; return null; }
  if (buf.W !== W || buf.H !== H) { const lw = W >> 2 || 1, lh = H >> 2 || 1; buf = { W, H, lw, lh, c: new Uint8Array(W * H * 4), d: new Uint8Array(W * H * 4), l: new Uint8Array(lw * lh * 4), h: new Float32Array(lw * lh), f: new Float32Array(lw * lh), s: new Float32Array(lw * lh), m: new Float32Array(lw * lh), k: new Float32Array(lw * lh) }; }
  const { c, d, l, lw, lh } = buf, ch = [buf.h, buf.f, buf.s, buf.m], k = buf.k; for (const z of ch) z.fill(0);
  for (let x = 0; x < W; x++) { let dep = 0; const X = Math.min(lw - 1, x >> 2); for (let y = 0; y < H; y++) { const i = y * W + x, o = i * 4, q = t[i], gas = GAS[q]; dep = gas ? 0 : dep < 250 ? dep + 1 : 250; c[o] = gas ? 0 : q; c[o + 1] = a[i]; d[o] = d[o + 2] = dep; d[o + 1] = q === T.STEAM ? 255 : 0; const f = q === T.FIRE ? 150 + Math.min(105, a[i] * 4) : q === T.BURN ? 120 : q === T.OILF ? 150 : 0; d[o + 3] = f; const j = Math.min(lh - 1, y >> 2) * lw + X; if (f) { ch[0][j] += .09; ch[1][j] += .3; } else if (q === T.LAVA) ch[0][j] += .045; else if (q === T.STEAM) ch[2][j] += .085; else if (q === T.SMOKE) ch[3][j] += Math.min(1, a[i] / 30) * .05; } }
  // 옆이 트인 곳도 얕은 것으로: 세로줄 그늘이 생기지 않아요
  for (let y = 0; y < H; y++) { const r = y * W * 4 + 2; for (let x = 1; x < W; x++) { const v = d[r + x * 4 - 4] + 1; if (d[r + x * 4] > v) d[r + x * 4] = v; } for (let x = W - 2; x >= 0; x--) { const v = d[r + x * 4 + 4] + 1; if (d[r + x * 4] > v) d[r + x * 4] = v; } }
  ch.forEach((h, z) => { let any = false; for (let i = 0; i < h.length; i++) if (h[i]) { any = true; break; } if (any) for (let n = 0; n < (z === 0 ? 3 : z === 1 ? 2 : 1); n++) { for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) { const i = y * lw + x; k[i] = (h[i] * 2 + (x ? h[i - 1] : 0) + (x < lw - 1 ? h[i + 1] : 0)) / 4; } for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) { const i = y * lw + x; h[i] = (k[i] * 2 + (y ? k[i - lw] : 0) + (y < lh - 1 ? k[i + lw] : 0)) / 4; } } for (let i = 0; i < h.length; i++) l[i * 4 + z] = Math.min(255, h[i] * (z ? 255 : 300)); });
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; } gl.viewport(0, 0, pw, ph);
  const up = (i, tw, th, data) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); }; up(0, W, H, c); up(1, W, H, d); up(2, lw, lh, l);
  gl.uniform2f(U.uG, W, H); gl.uniform1f(U.uT, time / 60 % 1000); gl.uniform1f(U.uP, pw / W); gl.uniform1f(U.uK, 1); gl.uniform1f(U.uR, rough); gl.uniform1f(U.uH, heat); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
}
window.Paint = { paint, get ok() { return !!boot(); } };
})();
