'use strict';
// ---------- songs, lessons, saved data, audio ----------
const SONGS=[
 {id:'ode',name:'환희의 송가',by:'베토벤',genre:'팝 록',les:'4분음표',pat:[1,1,1,1],
  txt:['한 박을 세는 음표예요. 반 바퀴를 돌면 딱 한 박!','4/4박자는 한 마디에 4분음표가 네 개 들어가요.'],hint:'하나, 둘, 셋, 넷! 고르게 눌러요'},
 {id:'neon',name:'네온 점프',by:'새 곡',genre:'전자음악',les:'8분음표',pat:[.5,.5,1,.5,.5,1],
  txt:['4분음표의 절반, 반 박이에요.','길이 직각으로 꺾이면 8분음표! 두 개가 모이면 한 박이에요.'],hint:'직각으로 꺾이면 반 박이에요'},
 {id:'elise',name:'엘리제를 위하여',by:'베토벤',genre:'재즈 왈츠',les:'3/4박자',pat:[1,1,1,1,1,1],
  txt:['한 마디에 4분음표가 세 개예요. 하나 둘 셋, 하나 둘 셋!','원래 악보는 3/8박자인데, 여기서는 두 배로 늘려 적었어요.'],hint:'금빛 돌이 마디의 첫 박이에요'},
 {id:'rock',name:'불꽃 질주',by:'새 곡',genre:'록',les:'4분쉼표',pat:[1,1,-1,1],
  txt:['한 박 동안 쉬어요. 구름 돌에서는 누르지 않아요.','쉬는 동안에도 마음속으로 박자를 세어 봐요.'],hint:'구름 돌에서는 손을 떼요'},
 {id:'spring',name:'사계 중 봄',by:'비발디',genre:'댄스',les:'점4분음표',pat:[1.5,.5,1.5,.5],
  txt:['음표 옆의 점은 길이를 절반만큼 더 늘려요.','한 박에 반 박을 더해 한 박 반! 4분의 3바퀴를 돌아요.'],hint:'점이 붙으면 더 오래 기다려요'},
 {id:'jazz',name:'달밤의 게코',by:'새 곡',genre:'재즈',les:'셋잇단음표',pat:[1/3,1/3,1/3,1,2/3,1/3,1],
  txt:['한 박을 똑같이 셋으로 나눈 음표예요.','길게, 짧게 흔들리는 느낌은 스윙이라고 해요. 따안-따, 따안-따!'],hint:'작은 3이 보이면 한 박을 셋으로!'},
 {id:'gugak',name:'달빛 장단',by:'새 곡',genre:'국악 퓨전',les:'12/8박자',comp:1,pat:[1,1,2/3,1/3,2/3,1/3],
  txt:['8분음표 세 개가 모여 한 박이 되고, 그런 박이 네 번이에요.','우리 자진모리장단이 이 박자예요. 덩, 덩, 덩-덕 쿵-덕!'],hint:'한 박 안에 하나 둘 셋이 들어 있어요'},
 {id:'fifth',name:'운명 교향곡',by:'베토벤',genre:'심포닉 메탈',les:'8분쉼표',pat:[-.5,.5,.5,.5,1,1],
  txt:['반 박 동안 쉬어요. 작은 구름 돌에서 잠깐만 기다려요.','쉬고, 빠바바 밤! 그 유명한 시작이 바로 쉼표예요.'],hint:'쉬고, 빠바바 밤!'},
 {id:'carmen',name:'카르멘 서곡',by:'비제',genre:'오케스트라와 사물놀이',les:'점8분음표',pat:[1,.75,.25,1,1],
  txt:['점8분음표는 16분음표 세 개만큼 길어요.','뒤에 짧은 16분음표가 톡 따라와요. 따아-다, 따아-다!'],hint:'길게 기다렸다가 두 번 톡톡!'},
 {id:'hero',name:'하늘성의 용사',by:'새 곡',genre:'오케스트라',les:'16분음표',pat:[1,.5,.25,.25,1,1],
  txt:['한 박을 넷으로 나눈 아주 짧은 음표예요.','8분음표 하나에 16분음표 둘, 따-따다! 말이 달리는 리듬이에요.'],hint:'뾰족한 길은 빠르게 따다!'},
 {id:'turk',name:'터키 행진곡',by:'모차르트',genre:'펑크 록',les:'2/4박자',pat:[1,1,.5,.5,1],
  txt:['한 마디에 4분음표가 두 개예요. 하나 둘, 하나 둘!','발맞춰 걷기 좋은 행진곡 박자예요.'],hint:'하나 둘, 하나 둘! 행진해요'},
 {id:'canon',name:'캐논',by:'파헬벨',genre:'신스 팝',les:'2분음표',pat:[2,2,1,1,2],
  txt:['두 박 동안 길게 이어지는 음표예요. 한 바퀴를 돌면 두 박!','캐논은 한 멜로디를 여러 악기가 차례로 따라 부르는 곡이에요.'],hint:'길게, 길게! 한 바퀴를 다 돌아요'},
 {id:'arirang',name:'아리랑',by:'우리 민요',genre:'국악 오케스트라',les:'9/8박자',comp:1,pat:[1,2/3,1/3,1,1,2/3,1/3,1],
  txt:['8분음표 세 개가 모인 큰 박이 세 번이에요.','아리랑의 세마치장단이 이 박자예요. 덩, 덩, 덕쿵덕!'],hint:'하나, 둘, 셋! 크게 세 번 세요'},
 {id:'king',name:'산왕의 궁전에서',by:'그리그',genre:'오케스트라 록',les:'셈여림',pat:[.5,.5,.5,.5,1,1],
  txt:['피아노(p)는 여리게, 포르테(f)는 세게 연주해요.','크레셴도는 점점 세게! 이 곡은 살금살금 시작해서 우르릉 끝나요.'],hint:'살금살금 시작해서 점점 세게!'},
 {id:'space',name:'우주 열차',by:'새 곡',genre:'신스웨이브',les:'당김음',pat:[.5,1,.5,1,1],
  txt:['센박이 아닌 곳을 세게 눌러 리듬을 밀고 당겨요.','짧게-길게-짧게! 두 번째 음이 박과 박 사이에서 튀어나와요.'],hint:'짧게, 길게, 짧게!'},
 {id:'robot',name:'다섯 발 로봇',by:'새 곡',genre:'칩튠',les:'5/4박자',pat:[1.5,1.5,1,1],
  txt:['한 마디에 4분음표가 다섯 개인 신기한 박자예요.','하나 둘 셋, 넷 다섯! 셋과 둘로 나눠서 세면 쉬워요.'],hint:'하나 둘 셋, 넷 다섯!'}];
const DIFF={e:{n:'쉬움',hp:8,win:[.075,.125,.17],col:'#2fa86a'},n:{n:'보통',hp:6,win:[.058,.1,.14],col:'#f08a1d'},h:{n:'어려움',hp:5,win:[.044,.078,.11],col:'#d8375a'},k:{n:'동생',hp:9,win:[.17,.26,.34],col:'#ff8a3c'}};
const SKINS=[{n:'새싹',need:0,a:'#a9d94a',b:'#f4f7c8',c:'#6fae2c',e:'#f0a52a'},{n:'노을',need:6,a:'#ff9f5a',b:'#ffe9c4',c:'#e06a2f',e:'#5a3a8c'},{n:'딸기우유',need:15,a:'#ff9dbb',b:'#fff1f5',c:'#e8618c',e:'#3d8f7a'},
 {n:'밤하늘',need:27,a:'#5b7be0',b:'#d9e4ff',c:'#3650a8',e:'#ffd34d'},{n:'포도',need:42,a:'#a77be6',b:'#f0e4ff',c:'#7447b8',e:'#7fd957'},{n:'황금',need:60,a:'#ffcf3d',b:'#fff6cf',c:'#d99a11',e:'#d8375a'}];
const KEY='siwoo-gecko-rhythm-v1';
const save={rec:{},off:0,cal:0,skin:0,tick:1,note:1,guide:1,calm:0,coin:0,own:{},wear:{hat:0,eye:0,tail:0,fl:0},boss:{},mods:{},day:{},days:0,ach:{},cnt:{},qz:{},my:[],kid:{},zone:0};
try{Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
for(const[k,v]of Object.entries({own:{},boss:{},mods:{},day:{},ach:{},cnt:{},qz:{},my:[],kid:{}}))if(!save[k]||typeof save[k]!=='object')save[k]=v;
save.wear=Object.assign({hat:0,eye:0,tail:0,fl:0},save.wear);
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
const stars=()=>{let n=0;for(const s in save.rec)for(const d in save.rec[s])n+=save.rec[s][d].s||0;return n};

// ---------- audio: everything is timed from the audio clock ----------
const A={rate:1,kit:null,ctx:null,buf:{},src:null,startAt:0,playing:false,base:0,skew:null,ticks:[],
 init(){if(this.ctx)return;const C=window.AudioContext||window.webkitAudioContext;this.ctx=new C({latencyHint:'interactive'});this.out=this.ctx.createGain();this.out.connect(this.ctx.destination);this.music=this.ctx.createGain();this.music.connect(this.out);this.an=this.ctx.createAnalyser();this.an.fftSize=256;this.an.smoothingTimeConstant=.7;this.music.connect(this.an);this.freq=new Uint8Array(128);this.sfx=this.ctx.createGain();this.sfx.gain.value=.8;this.sfx.connect(this.out)},
 wake(){this.init();if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{})},
 // 음악은 곡을 고를 때 music/ 폴더에서 한 곡씩 불러와요 (인터넷 없이 파일로 열어도 되게 .js로 담았어요)
 file(n){this.fl=this.fl||{};return this.fl[n]||(this.fl[n]=new Promise((r,j)=>{const s=document.createElement('script');s.src='music/'+n+'.js';s.onload=()=>r();s.onerror=()=>{delete this.fl[n];s.remove();j(new Error('music '+n))};document.head.appendChild(s)}))},
 dec(b64){return new Promise((r,j)=>{const p=this.ctx.decodeAudioData(this.bytes(b64),r,j);if(p&&p.catch)p.catch(j)})},
 async loadKit(){this.init();if(this.kit)return;await this.file('kit');const k={};await Promise.all(Object.entries(window.MUSIC.kit).map(async([n,s])=>{k[n]=await this.dec(s)}));this.kit=k},
 bytes(s){const b=atob(s.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer},
 async load(id){this.init();if(this.buf[id])return this.buf[id];await this.file(id);const b=await this.dec(window.MUSIC[id]);delete window.MUSIC[id];delete this.fl[id];
  // an MP3 decoder may add a little silence: a short blip near the start marks the true time
  let off=0;{const d=b.getChannelData(0),n=Math.min(d.length,b.sampleRate*.22|0);let m=0,k=0;for(let i=0;i<n;i++){const v=Math.abs(d[i]);if(v>m){m=v;k=i}}off=k/b.sampleRate-.052+.25}
  const o={b,off};const keys=Object.keys(this.buf);if(keys.length>2)delete this.buf[keys[0]];return this.buf[id]=o},
 lat(){const c=this.ctx;return c?(c.outputLatency||c.baseLatency||0):0},
 // clock(): smooth audio-clock reading for a performance.now() time
 clock(p){const raw=this.ctx.currentTime-performance.now()/1000;if(this.skew===null||Math.abs(raw-this.skew)>.06)this.skew=raw;else this.skew+=(raw>this.skew?.12:.02)*(raw-this.skew);return p/1000+this.skew},
 now(p){return(this.clock(p)-this.startAt-this.lat()-save.off)*this.rate},
 play(id,from,{vol=1,fade=.02,delay=.12,rate=1}={}){this.stop();this.rate=rate;const o=this.buf[id],c=this.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=o.b;s.playbackRate.value=rate;s.connect(g);g.connect(this.music);const t0=c.currentTime+delay;this.startAt=t0-from/rate;
  const w=from<0?t0-from/rate:t0,at=Math.max(0,from);g.gain.setValueAtTime(0.0001,w);g.gain.linearRampToValueAtTime(vol,w+fade);s.start(w,at+o.off);this.src=s;this.g=g;this.playing=true;this.ticks=[]},
 stop(fade=.05){if(!this.src)return;const s=this.src,g=this.g,t=this.ctx.currentTime;try{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+fade);s.stop(t+fade+.02)}catch(e){}this.src=null;this.playing=false;for(const k of this.ticks)try{k.stop()}catch(e){}this.ticks=[]},
 wind(){if(!this.src)return;const t=this.ctx.currentTime;try{this.src.playbackRate.setValueAtTime(this.rate,t);this.src.playbackRate.linearRampToValueAtTime(.35,t+.55)}catch(e){}this.stop(.6)},
 tick(at,vol=.5,rate=1){const o=this.kit&&this.kit.wood;if(!o)return;const c=this.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=o;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g);g.connect(this.sfx);s.start(Math.max(at,c.currentTime));this.ticks.push(s);if(this.ticks.length>40)this.ticks.shift()},
 tone(f,t=0,d=.18,v=.18,type='triangle'){if(!this.ctx)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain(),w=c.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0.0001,w);g.gain.linearRampToValueAtTime(v,w+.008);g.gain.exponentialRampToValueAtTime(.0008,w+d);o.connect(g);g.connect(this.sfx);o.start(w);o.stop(w+d+.03)},
 hit(n,at=0,vol=.6,rate=1){const o=this.kit&&this.kit[n];if(!o)return;const c=this.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=o;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g);g.connect(this.sfx);s.start(Math.max(at,c.currentTime));this.ticks.push(s);if(this.ticks.length>90)this.ticks.shift()},
 ui(){this.tone(880,0,.09,.09)},fan(n){[523,659,784,1047,1319].slice(0,2+n).forEach((f,i)=>this.tone(f,i*.11,.5,.14))}
};
// ---------- build a playable run from chart data ----------
function buildRun(id,d){const c=CHARTS[id],h=c.ch[d],sec=60/c.bpm,T=[];let a=0,s=1,x=0,y=0;
 for(let i=0;i<h.b.length;i++){const b=h.b[i]/12;let fl=0;if(i){const th=(b-T[i-1].b)*Math.PI;fl=+h.f[i];if(fl){s=-s;T[i-1].sw=1}a=a+Math.PI+s*th;x+=Math.cos(a);y+=Math.sin(a)}T.push({b,t:c.lead+b*sec,k:+h.k[i],x,y,a,s,bar:Math.abs(b%c.bpb)<.01})}
 finish(T,c.bpb);const ck=[0];for(const q of c.secs){const i=T.findIndex(t=>t.k===1&&t.b>=q-.6);if(i>0&&!ck.includes(i)&&T.length-i>12)ck.push(i)}
 return{id,d,T,sec,bpb:c.bpb,comp:song(id).comp,ck,lead:c.lead,dur:c.dur,taps:T.filter(t=>t.k===1).length}}
function finish(T){for(let i=0;i<T.length;i++){const n=T[i+1];T[i].len=n?n.b-T[i].b:1}
 // a tap that is tied over the next stones is written as one longer note
 for(let i=0;i<T.length;i++){let L=T[i].len;if(T[i].k===1)for(let j=i+1;j<T.length&&T[j].k===2;j++)L+=T[j].len;T[i].note=[1/3,2/3,1,4/3,2,.25,.5,.75,1.5,3,4].some(v=>Math.abs(v-L)<.02)?L:T[i].len}}
function demoRun(pat,bpb,comp){const T=[];let a=0,s=1,x=0,y=0,b=0;for(let r=0;r<3;r++)for(const p of pat){const L=Math.abs(p);if(T.length){const q=T[T.length-1],th=(b-q.b)*Math.PI;const c1=Math.cos(a+Math.PI+s*th),c2=Math.cos(a+Math.PI-s*th);if(c2>c1+.01||(Math.abs(c2-c1)<.02&&Math.abs(y+Math.sin(a+Math.PI-s*th))<Math.abs(y+Math.sin(a+Math.PI+s*th))-.01)){s=-s;q.sw=1}a=a+Math.PI+s*th;x+=Math.cos(a);y+=Math.sin(a)}T.push({b,t:b*.62,k:p<0?3:1,x,y,a,s,bar:Math.abs(b%bpb)<.01,st:0});b+=L}
 finish(T);return{T,sec:.62,bpb,comp,demo:1,end:b*.62}}

// ---------- drawing helpers ----------
const TAU=Math.PI*2,F_=(w,s)=>`${w>700?'900':'600'} ${s}px ${w>700?'GT':'GB'}, sans-serif`;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hex=h=>h.length===4?[1,2,3].map(i=>parseInt(h[i]+h[i],16)):[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{const p=hex(a),q=hex(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')},rgba=(h,a)=>{const p=hex(h);return`rgba(${p[0]},${p[1]},${p[2]},${a})`};
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function circ(c,x,y,r){c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU)}
function text(c,s,x,y,size,col,{w=600,al='left',max=0,bl='alphabetic',st=0,sc='#fff'}={}){c.font=F_(w,size);if(max){let m=c.measureText(s).width;if(m>max){size*=max/m;c.font=F_(w,size)}}c.textAlign=al;c.textBaseline=bl;if(st){c.lineJoin='round';c.strokeStyle=sc;c.lineWidth=st;c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y);return size}
function wrapT(c,s,x,y,size,col,max,lh,o={}){c.font=F_(o.w||600,size);const out=[];let l='';for(const w of s.split(' ')){const t=l?l+' '+w:w;if(c.measureText(t).width>max&&l){out.push(l);l=w}else l=t}if(l)out.push(l);if(!o.dry)out.forEach((q,i)=>text(c,q,x,y+i*lh,size,col,o));return out.length*lh}
// ---------- music symbols, drawn by hand: d = length in beats ----------
function glyph(c,d,x,y,s,col,{rest=0,comp=0}={}){
 c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';
 const near=(a,b)=>Math.abs(a-b)<.02;let kind,dot=0,tri=0;
 if(comp){ // one beat is a dotted quarter
  if(near(d,1/3))kind=8;else if(near(d,2/3))kind=4;else if(near(d,1)){kind=4;dot=1}else if(near(d,2)){kind=2;dot=1}else if(near(d,4/3)){kind=2}else kind=d>2?1:4}
 else if(near(d,1/3)){kind=8;tri=1}else if(near(d,2/3)){kind=4;tri=1}else if(near(d,.25))kind=16;else if(near(d,.5))kind=8;else if(near(d,.75)){kind=8;dot=1}else if(near(d,1.5)){kind=4;dot=1}else if(d<1.45)kind=4;else if(d<2.6)kind=2;else if(d<3.6){kind=2;dot=1}else kind=1;
 if(rest){
  if(kind===8||kind===16){const n=kind===16?2:1;c.lineWidth=.13;c.beginPath();c.moveTo(.34,-.55);c.lineTo(-.02,.72);c.stroke();for(let i=0;i<n;i++){const yy=-.42+i*.42,xx=.3-i*.12;circ(c,xx-.52,yy,.15);c.fill();c.beginPath();c.moveTo(xx-.52,yy+.1);c.quadraticCurveTo(xx-.2,yy+.2,xx,yy-.08);c.stroke()}}
  else if(kind===4){c.lineWidth=.17;c.beginPath();c.moveTo(-.16,-.82);c.lineTo(.2,-.36);c.quadraticCurveTo(-.22,-.05,.22,.34);c.stroke();c.lineWidth=.14;c.beginPath();c.moveTo(.22,.34);c.quadraticCurveTo(-.34,.12,-.2,.5);c.quadraticCurveTo(-.14,.68,.06,.8);c.stroke()}
  else{c.fillRect(-.42,-.05,.84,.26);c.fillRect(-.6,.2,1.2,.07)}
 }else{
  c.save();c.translate(-.12,.52);c.rotate(-.35);c.beginPath();c.ellipse(0,0,.4,.29,0,0,TAU);if(kind>=4)c.fill();else{c.lineWidth=.14;c.stroke()}c.restore();
  if(kind>1){c.lineWidth=.11;c.beginPath();c.moveTo(.23,.42);c.lineTo(.23,-.9);c.stroke()}
  for(let i=0;i<(kind===8?1:kind===16?2:0);i++){const y0=-.9+i*.36;c.beginPath();c.moveTo(.23,y0);c.quadraticCurveTo(.3,y0+.36,.62,y0+.5);c.quadraticCurveTo(.76,y0+.66,.62,y0+.95);c.quadraticCurveTo(.66,y0+.62,.23,y0+.42);c.closePath();c.fill()}
 }
 if(dot){circ(c,rest?.5:.52,rest?.1:.5,.12);c.fill()}
 if(tri)text(c,'3',rest?.5:.0,rest?-.5:1.38,.62,col,{w:900,al:'center'});
 c.restore()}
// ---------- heroes ----------
function gecko(c,x,y,r,{wear=save.wear,skin=0,t=0,look=0,sq=0,happy=0,sad=0,tail=1}={}){const S=SKINS[skin]||SKINS[0];groundShadow(c,x,y+r*.98,r*.8);c.save();c.translate(x,y);c.scale(r*(1+sq*.14),r*(1-sq*.16));c.lineJoin=c.lineCap='round';
 const line=mix(S.c,'#23301a',.45),bl=(Math.sin(t*.9)>.985||(t%4.3)<.12)?1:0;
 // little body and paws
 c.fillStyle=S.a;c.strokeStyle=line;c.lineWidth=.055;c.beginPath();c.ellipse(0,.62,.5,.38,0,0,TAU);c.fill();c.stroke();c.fillStyle=S.b;c.beginPath();c.ellipse(0,.68,.3,.27,0,0,TAU);c.fill();
 for(const k of[-1,1]){c.save();c.translate(k*.52,.72+Math.sin(t*9+k)*.02);c.rotate(k*(.35));c.fillStyle=S.a;c.beginPath();c.ellipse(0,0,.2,.15,0,0,TAU);c.fill();c.stroke();c.fillStyle=S.b;for(let i=-1;i<2;i++){circ(c,k*.13+i*.0+.02*k,i*.105+.02,.066);c.fill();c.lineWidth=.03;c.stroke();c.lineWidth=.055}c.restore()}
 // crest fringe behind the head
 c.fillStyle=S.c;for(const k of[-1,1])for(let i=0;i<5;i++){const a=-Math.PI/2+k*(.24+i*.23),R=.86-i*.012,w=.12;c.beginPath();c.moveTo(Math.cos(a-w)*R*1.06,Math.sin(a-w)*R*.9-.12);c.lineTo(Math.cos(a)*(R+.24-i*.022)*1.06,Math.sin(a)*(R+.24-i*.022)*.9-.12);c.lineTo(Math.cos(a+w)*R*1.06,Math.sin(a+w)*R*.9-.12);c.fill()}
 // head: wide rounded triangle
 c.fillStyle=S.a;c.beginPath();c.moveTo(0,-.93);c.bezierCurveTo(.62,-.98,1.02,-.56,.98,-.16);c.bezierCurveTo(.94,.3,.46,.54,0,.54);c.bezierCurveTo(-.46,.54,-.94,.3,-.98,-.16);c.bezierCurveTo(-1.02,-.56,-.62,-.98,0,-.93);c.closePath();c.fill();c.stroke();
 {const g=c.createRadialGradient(-.3,-.75,.05,0,-.2,1.15);g.addColorStop(0,'rgba(255,255,255,.42)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,rgba(S.c,.55));c.fillStyle=g;c.fill()}
 // cream saddle between the crests and muzzle
 c.fillStyle=S.b;c.beginPath();c.moveTo(-.2,-.9);c.quadraticCurveTo(0,-.96,.2,-.9);c.quadraticCurveTo(.12,-.4,.1,-.14);c.quadraticCurveTo(.56,.02,.52,.24);c.quadraticCurveTo(.3,.5,0,.5);c.quadraticCurveTo(-.3,.5,-.52,.24);c.quadraticCurveTo(-.56,.02,-.1,-.14);c.quadraticCurveTo(-.12,-.4,-.2,-.9);c.fill();
 c.fillStyle=rgba(S.c,.5);for(const[p,q,s]of[[-.72,.1,.05],[-.6,.24,.04],[.72,.1,.05],[.62,.24,.04],[-.36,-.72,.05],[.38,-.7,.05]]){circ(c,p,q,s);c.fill()}
 // eyes
 for(const k of[-1,1]){const ex=k*.53,ey=-.24;c.fillStyle='#fff';circ(c,ex,ey,.32);c.fill();c.lineWidth=.05;c.stroke();
  if(bl||happy>1){c.lineWidth=.07;c.beginPath();if(happy>1)c.arc(ex,ey+.1,.17,Math.PI*1.12,Math.PI*1.88);else c.arc(ex,ey-.05,.17,Math.PI*.15,Math.PI*.85);c.stroke()}
  else{c.fillStyle=S.e;circ(c,ex+look*.05,ey,.25);c.fill();c.fillStyle='#20242c';c.beginPath();c.ellipse(ex+look*.07,ey,.095,.2,0,0,TAU);c.fill();c.fillStyle='#fff';circ(c,ex+look*.05-.08,ey-.1,.075);c.fill();circ(c,ex+look*.05+.09,ey+.1,.035);c.fill()}}
 // smile and cheeks
 c.strokeStyle=line;c.lineWidth=.06;c.beginPath();if(sad)c.arc(0,.42,.2,Math.PI*1.15,Math.PI*1.85);else{c.moveTo(-.34,.16);c.quadraticCurveTo(0,.44,.34,.16)}c.stroke();if(happy&&!sad){c.fillStyle='#e8506a';c.beginPath();c.moveTo(-.2,.235);c.quadraticCurveTo(0,.31,.2,.235);c.quadraticCurveTo(.12,.47,0,.46);c.quadraticCurveTo(-.12,.47,-.2,.235);c.fill()}
 c.fillStyle='rgba(255,110,120,.35)';for(const k of[-1,1]){circ(c,k*.66,.12,.1);c.fill()}c.fillStyle=line;for(const k of[-1,1]){circ(c,k*.07,.04,.025);c.fill()}
 if(wear)dress(c,wear,t);
 c.restore()}
function flame(c,x,y,r,{t=0,look=0,sq=0,happy=0,sad=0,cool=0,fl=save.wear.fl}={}){glow(c,x,y,r*2.3,cool?'#6fc0ff':(FLAMES[fl]||FLAMES[0]).c[1],.5+.08*Math.sin(t*9));const F=(FLAMES[fl]||FLAMES[0]),FC=F.rain?[0,1,2,3].map(i=>`hsl(${(t*70+[0,35,60,0][i])%360},${i===3?70:95}%,${[60,68,86,34][i]}%)`):F.c;c.save();c.translate(x,y);c.scale(r*(1+sq*.14),r*(1-sq*.16));c.lineJoin=c.lineCap='round';
 const w=(a,b)=>Math.sin(t*a+b)*.06,A1=cool?'#5db8ff':FC[0],B1=cool?'#a7dbff':FC[1],C1=cool?'#e9f7ff':FC[2],L=cool?'#2d6fb5':FC[3];
 const body=(k,dy)=>{c.beginPath();c.moveTo(w(7,0)*2.2*k,-1.38*k+dy);c.bezierCurveTo(.22*k,-1.0*k+dy,.98*k+w(6,1),-.55*k+dy,.92*k,.12*k+dy);c.bezierCurveTo(.88*k,.72*k+dy,.42*k,.96*k+dy,0,.96*k+dy);c.bezierCurveTo(-.42*k,.96*k+dy,-.88*k,.72*k+dy,-.92*k,.12*k+dy);c.bezierCurveTo(-.94*k+w(5,2),-.2*k+dy,-.68*k,-.42*k+dy,-.6*k+w(8,3),-.86*k+dy);c.bezierCurveTo(-.42*k,-.66*k+dy,-.18*k,-.82*k+dy,w(7,0)*2.2*k,-1.38*k+dy);c.closePath()};
 c.fillStyle=A1;c.strokeStyle=L;c.lineWidth=.06;body(1,0);c.fill();c.stroke();c.fillStyle=B1;body(.76,.16);c.fill();c.fillStyle=C1;c.beginPath();c.ellipse(0,.5,.46,.36,0,0,TAU);c.fill();
 const bl=(t%3.7)<.12;for(const k of[-1,1]){const ex=k*.33,ey=.06;if(bl||happy>1){c.strokeStyle='#4a1c12';c.lineWidth=.07;c.beginPath();if(happy>1)c.arc(ex,ey+.08,.15,Math.PI*1.12,Math.PI*1.88);else c.arc(ex,ey-.04,.14,Math.PI*.15,Math.PI*.85);c.stroke()}else{c.fillStyle='#fff';c.beginPath();c.ellipse(ex,ey,.21,.25,0,0,TAU);c.fill();c.fillStyle='#4a1c12';c.beginPath();c.ellipse(ex+look*.05,ey+.02,.135,.18,0,0,TAU);c.fill();c.fillStyle='#fff';circ(c,ex+look*.05-.05,ey-.06,.058);c.fill()}}
 c.strokeStyle='#4a1c12';c.lineWidth=.06;c.beginPath();if(sad)c.arc(0,.6,.14,Math.PI*1.15,Math.PI*1.85);else c.arc(0,.38,.15,Math.PI*.12,Math.PI*.88);c.stroke();if(happy&&!sad){c.fillStyle='#fff';c.beginPath();c.arc(0,.39,.13,0,Math.PI);c.fill();c.stroke()}
 c.fillStyle='rgba(255,70,70,.35)';for(const k of[-1,1]){circ(c,k*.6,.32,.1);c.fill()}
 c.restore()}
// the gecko's tail reaches out and holds the flame
function tailLink(c,x1,y1,x2,y2,R,skin,t){const S=SKINS[skin]||SKINS[0],dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,n=14;c.save();c.lineCap='round';
 for(const[col,wd]of[[mix(S.c,'#23301a',.35),.17],[S.a,.125]]){for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,f=k=>{const o=Math.sin(k*Math.PI*2+t*5)*R*.035*Math.sin(k*Math.PI);return[x1+dx*k+nx*o,y1+dy*k+ny*o]},p=f(a),q=f(b);c.strokeStyle=col;c.lineWidth=R*wd*(1-.6*a)+(wd>.15?0:0);c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke()}}
 c.fillStyle=S.b;for(let i=2;i<n-1;i+=2){const k=i/n,o=Math.sin(k*Math.PI*2+t*5)*R*.035*Math.sin(k*Math.PI);circ(c,x1+dx*k+nx*o,y1+dy*k+ny*o,R*.028*(1-.5*k));c.fill()}if(save.wear.tail)charm(c,save.wear.tail,x1+dx*.5,y1+dy*.5,R*.13,t);c.restore()}
// ---------- places ----------
const TH={
 ode:{sky:['#ffd9a0','#fff1d6','#fffaf0'],far:'#f7c98f',mid:'#f3a968',near:'#e88a5a',stone:'#fffdf7',edge:'#e0a878',rope:'#f0b98a',ink:'#7a3d1e',ac:'#ef6c3a',k:'town',p:'light'},
 neon:{sky:['#bfe9ff','#e6e0ff','#ffe3f6'],far:'#cfc4f7',mid:'#b49df0',near:'#8f7ae6',stone:'#ffffff',edge:'#a895ea',rope:'#c7b8f5',ink:'#3d2c86',ac:'#e83e8c',k:'city',p:'square'},
 elise:{sky:['#d8f0ec','#f3f8ee','#fff8ea'],far:'#b9ded5',mid:'#8cc7bb',near:'#5fae9f',stone:'#fffefa',edge:'#8bbcb0',rope:'#acd4ca',ink:'#1f5a50',ac:'#d9534f',k:'cafe',p:'note'},
 rock:{sky:['#ffe08a','#ffc58a','#ffb08c'],far:'#f0946a',mid:'#db6b4b',near:'#b94a3c',stone:'#fff6ea',edge:'#a8503e',rope:'#d57e62',ink:'#6b1f1a',ac:'#c81e2c',k:'canyon',p:'spark'},
 spring:{sky:['#c4ecff','#e9f8ff','#fff5fa'],far:'#bfe3b4',mid:'#96d089',near:'#6cba67',stone:'#fffdfe',edge:'#8cc183',rope:'#b4dca9',ink:'#2c6a33',ac:'#ef5f97',k:'blossom',p:'petal'},
 jazz:{sky:['#7d8fe0','#b7a9ec','#f3c9dc'],far:'#8b86d6',mid:'#6d69c2',near:'#514fa6',stone:'#fffaf0',edge:'#6a63b4',rope:'#a9a4e6',ink:'#2f2c78',ac:'#f0a11e',k:'roofs',p:'star'},
 gugak:{sky:['#cfe6ea','#e8f0e6','#f8f3e2'],far:'#b5d0cf',mid:'#86b3ac',near:'#4f8a80',stone:'#fffdf4',edge:'#87a89b',rope:'#b0cbbf',ink:'#1e4d49',ac:'#d1443c',k:'hanok',p:'leaf'},
 fifth:{sky:['#b9c3dc','#d8d9ea','#f2ebf0'],far:'#a5abc9',mid:'#7f86ae',near:'#5d6390',stone:'#ffffff',edge:'#7e85ad',rope:'#aab0ce',ink:'#2c3160',ac:'#7a3fc4',k:'peaks',p:'snow'},
 carmen:{sky:['#ffe9b8','#fff3d9','#fff9ee'],far:'#f6cf8c',mid:'#e59a5c',near:'#cf4f3f',stone:'#fffdf8',edge:'#d08a63',rope:'#edb98f',ink:'#7a231c',ac:'#d32f2f',k:'fiesta',p:'confetti'},
 hero:{sky:['#8fd0ff','#c9e8ff','#f4fbff'],far:'#c6def7',mid:'#a3c6ee',near:'#eef6ff',stone:'#ffffff',edge:'#8fb4de',rope:'#b9d3ee',ink:'#1d4a86',ac:'#e8a013',k:'castle',p:'light'},
 canon:{sky:['#ffd9ec','#ffeef2','#fff8ee'],far:'#f3c3d6',mid:'#d99fc4',near:'#a56fae',stone:'#fffdfe',edge:'#c08fbb',rope:'#e3bcd8',ink:'#5a2464',ac:'#d6408f',k:'cafe',p:'petal'},
 arirang:{sky:['#ffd0b0','#ffe6cf','#fbf4e4'],far:'#e6bfa4',mid:'#a9b48f',near:'#5f8f74',stone:'#fffdf4',edge:'#a89a78',rope:'#d5c7a4',ink:'#4a3a1e',ac:'#d1543c',k:'hanok',p:'petal'},
 king:{sky:['#a7b6c9','#cbd5df','#ece6dc'],far:'#93a2b6',mid:'#66758f',near:'#3f4a66',stone:'#fdfcff',edge:'#6d7894',rope:'#9aa5bd',ink:'#23304d',ac:'#c4461f',k:'peaks',p:'spark'},
 space:{sky:['#3b3f8f','#7a5fc0','#f29ac0'],far:'#6f5fc4',mid:'#4a45a0',near:'#2b2f78',stone:'#fdfbff',edge:'#5b55b8',rope:'#8f86e0',ink:'#23235f',ac:'#ff5fa2',k:'roofs',p:'star'},
 robot:{sky:['#a8f0e4','#d6f7ee','#fbfde9'],far:'#9adfd2',mid:'#5cbfb4',near:'#2f8f8f',stone:'#ffffff',edge:'#58b0a8',rope:'#98dcd2',ink:'#0f4d55',ac:'#f2701d',k:'city',p:'square'},
 turk:{sky:['#ffd7c2','#ffe9d8','#fff6ec'],far:'#f2bfae',mid:'#de9384',near:'#b9606a',stone:'#fffdf9',edge:'#c98579',rope:'#e8b3a5',ink:'#6d2436',ac:'#1d8f8a',k:'domes',p:'confetti'}};
function bg(id,w,h){const T=TH[id],R=rng(id.length*77+id.charCodeAt(0)*13+id.charCodeAt(1)),sky=mk(w,h),c=sky.getContext('2d'),g=c.createLinearGradient(0,0,0,h);T.sky.forEach((q,i)=>g.addColorStop(i/2,q));c.fillStyle=g;c.fillRect(0,0,w,h);
 const m=Math.min(w,h),sx=w*(id==='ode'?.5:.78),sy=h*(id==='ode'?.52:.2);
 // light rays
 c.save();c.translate(sx,sy);if(!['jazz','gugak','space','k_star'].includes(id))for(let i=0;i<18;i++){const a=i*TAU/18+R()*.2,l=Math.max(w,h),q=.03+R()*.06,rg=c.createRadialGradient(0,0,m*.1,0,0,l*.8);rg.addColorStop(0,'rgba(255,255,255,.2)');rg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=rg;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a-q)*l,Math.sin(a-q)*l);c.lineTo(Math.cos(a+q)*l,Math.sin(a+q)*l);c.fill()}c.restore();
 if(id==='space'||id==='jazz'||id==='k_star')for(let i=0;i<90;i++){c.fillStyle='rgba(255,255,255,'+(.25+R()*.6)+')';circ(c,R()*w,R()*h*.6,m*(.0012+R()*.0026));c.fill()}
 // sun or moon
 const moon=id==='jazz'||id==='gugak'||id==='space'||id==='k_star';const rg=c.createRadialGradient(sx,sy,m*.05,sx,sy,m*(id==='ode'?.75:.4));rg.addColorStop(0,moon?'rgba(255,250,220,.75)':'rgba(255,255,255,.8)');rg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=rg;c.fillRect(0,0,w,h);
 if(id!=='fifth'){c.fillStyle=moon?'#fff6d0':(id==='ode'?'#ffcf70':'rgba(255,255,255,.75)');circ(c,sx,sy,m*(id==='ode'?.19:moon?.1:.075));c.fill();if(moon){c.fillStyle='rgba(230,205,140,.35)';for(const[a,b,r]of[[-.03,-.02,.02],[.03,.02,.026],[.01,-.05,.013]]){circ(c,sx+a*m,sy+b*m,r*m);c.fill()}}}
 const W=Math.round(w*1.6),L=[];
 const layer=(par,fn)=>{const cv=mk(W,h),x=cv.getContext('2d');fn(x);x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,h*(.42+par*.7),0,h);g.addColorStop(0,'rgba(255,255,255,'+(.34-par*.3)+')');g.addColorStop(.45,'rgba(255,255,255,0)');g.addColorStop(1,rgba(T.ink,par>.1?.3:.12));x.fillStyle=g;x.fillRect(0,0,W,h);x.globalCompositeOperation='source-over';if(par<.08){L.push({cv,par,W});return}const c2=mk(W,h),y=c2.getContext('2d');y.shadowColor=rgba(T.ink,.3);y.shadowBlur=m*.025;y.shadowOffsetY=-m*.006;y.drawImage(cv,0,0);y.shadowColor='transparent';if(par<.35){const f=y.createLinearGradient(0,h*.62,0,h);f.addColorStop(0,rgba(T.sky[2],0));f.addColorStop(1,rgba(T.sky[2],.34));y.globalCompositeOperation='source-atop';y.fillStyle=f;y.fillRect(0,0,W,h)}L.push({cv:c2,par,W})};
 const at=(x,cx,ww,fn)=>{for(const o of[0,-W,W])if(cx+o+ww>0&&cx+o-ww<W){x.save();x.translate(cx+o,0);fn(x);x.restore()}};
 const hills=(x,base,amp,col,n)=>{const ph=R()*9;x.fillStyle=col;x.beginPath();x.moveTo(0,h);for(let i=0;i<=W;i+=8){const a=i/W*TAU;x.lineTo(i,base-amp*(.5+.5*Math.sin(a*n+ph))-amp*.35*Math.sin(a*(n*2+1)+ph*2))}x.lineTo(W,h);x.fill()};
 const cloud=(x,cx,cy,s,col='rgba(255,255,255,.85)')=>at(x,cx,s*2,k=>{k.fillStyle=col;for(const[a,b,r]of[[-.9,.08,.42],[-.35,-.18,.56],[.3,-.1,.5],[.85,.1,.38]]){circ(k,a*s,cy+b*s,r*s);k.fill()}k.fillRect(-.9*s,cy+.05*s,1.8*s,.44*s)});
 layer(.05,x=>{for(let i=0;i<6;i++)cloud(x,R()*W,h*(.08+R()*.32),m*(.05+R()*.05),`rgba(255,255,255,${id==='jazz'?.4:.75})`)});
 const K=T.k;
 const block=(x,n,col,hi,lo,win,fn)=>{let cx=0;while(cx<W){const bw=m*(.09+R()*.1),bh=h*(lo+R()*(hi-lo)),k=cx;x.fillStyle=col;at(x,k,bw,q=>{q.fillStyle=col;q.fillRect(0,h-bh,bw+1,bh);fn&&fn(q,bw,bh);if(win){q.fillStyle=win;const u=bw/5;for(let a=0;a<2;a++)for(let b=0;b<Math.floor(bh/(u*1.9))-1;b++)if(R()>.3)q.fillRect(u*(1+a*1.9),h-bh+u*(1+b*1.9),u*1.05,u*1.05)}});cx+=bw*(1.02+R()*.5)}};
 if(K==='city'||K==='roofs'||K==='town'||K==='cafe'){
  layer(.12,x=>block(x,9,T.far,.44,.2,'rgba(255,255,255,.35)',(q,b,H)=>{if(K==='town'){q.beginPath();q.moveTo(-b*.06,h-H);q.lineTo(b/2,h-H-b*.5);q.lineTo(b*1.06,h-H);q.fill()}}));
  layer(.24,x=>block(x,9,T.mid,.3,.12,K==='roofs'?'rgba(255,226,140,.85)':'rgba(255,255,255,.45)',(q,b,H)=>{if(K==='town'||K==='cafe'){q.beginPath();q.moveTo(-b*.08,h-H);q.lineTo(b/2,h-H-b*.42);q.lineTo(b*1.08,h-H);q.fill()}if(K==='roofs'&&b>m*.13){q.fillRect(b*.6,h-H-b*.4,b*.16,b*.4)}if(K==='city'&&b>m*.13){q.fillRect(b*.46,h-H-b*.5,b*.08,b*.5)}}));
  layer(.42,x=>{hills(x,h*.95,h*.03,T.near,3);for(let i=0;i<9;i++){const cx=(i+.5)*W/9,s=m*.05;at(x,cx,s*3,q=>{q.fillStyle=mix(T.near,'#ffffff',.12);if(K==='city'){rr(q,-s*1.1,h*.93-s*2.1,s*2.2,s*1.1,s*.3);q.fill();q.fillRect(-s*.12,h*.93-s,s*.24,s*1.4)}else{circ(q,0,h*.93-s*1.5,s*1.05);q.fill();q.fillRect(-s*.12,h*.93-s,s*.24,s*1.5)}})}});}
 else if(K==='canyon'){const mesa=(x,col,lo,hi)=>{let cx=0;while(cx<W){const bw=m*(.24+R()*.24),bh=h*(lo+R()*(hi-lo));at(x,cx,bw*1.4,q=>{q.fillStyle=col;q.beginPath();q.moveTo(-bw*.16,h);q.lineTo(bw*.06,h-bh);q.lineTo(bw*.3,h-bh*1.05);q.lineTo(bw*.86,h-bh);q.lineTo(bw*1.12,h);q.fill();q.fillStyle='rgba(255,255,255,.13)';for(let i=1;i<4;i++)q.fillRect(bw*(.06-.05*i),h-bh*(1-.22*i),bw*(.8+.09*i),bh*.05)});cx+=bw*(.9+R()*.6)}hills(x,h*(1-lo*.32),h*.02,col,3)};layer(.12,x=>mesa(x,T.far,.26,.44));layer(.24,x=>mesa(x,T.mid,.13,.27));layer(.42,x=>{hills(x,h*.94,h*.035,T.near,4);for(let i=0;i<7;i++){const cx=(i+.3+R()*.4)*W/7,s=m*.045;at(x,cx,s*3,q=>{q.strokeStyle=mix(T.near,'#3b7a4a',.55);q.lineCap='round';q.lineWidth=s*.62;q.beginPath();q.moveTo(0,h*.95);q.lineTo(0,h*.95-s*2.6);q.moveTo(0,h*.95-s*1.1);q.lineTo(s*.9,h*.95-s*1.3);q.lineTo(s*.9,h*.95-s*2);q.moveTo(0,h*.95-s*.8);q.lineTo(-s*.8,h*.95-s*1);q.lineTo(-s*.8,h*.95-s*1.6);q.stroke()})}})}
 else if(K==='peaks'){const pk=(x,col,lo,hi,sn)=>{let cx=0;while(cx<W){const bw=m*(.34+R()*.3),bh=h*(lo+R()*(hi-lo));at(x,cx,bw,q=>{q.fillStyle=col;q.beginPath();q.moveTo(-bw*.6,h);q.lineTo(0,h-bh);q.lineTo(bw*.18,h-bh*.8);q.lineTo(bw*.6,h);q.fill();if(sn){q.fillStyle='rgba(255,255,255,.75)';q.beginPath();q.moveTo(0,h-bh);q.lineTo(-bw*.15,h-bh*.75);q.lineTo(-bw*.05,h-bh*.79);q.lineTo(bw*.03,h-bh*.7);q.lineTo(bw*.18*1.02,h-bh*.8);q.fill()}});cx+=bw*(.55+R()*.35)}};layer(.1,x=>pk(x,T.far,.34,.58,1));layer(.22,x=>pk(x,T.mid,.18,.34,1));layer(.42,x=>{hills(x,h*.94,h*.03,T.near,3);for(let i=0;i<16;i++){const cx=R()*W,s=m*(.035+R()*.03);at(x,cx,s*2,q=>{q.fillStyle=mix(T.near,'#2a4a52',.35);for(let j=0;j<3;j++){q.beginPath();q.moveTo(-s*(1-j*.22),h*.95-j*s*.8);q.lineTo(0,h*.95-s*1.5-j*s*.8);q.lineTo(s*(1-j*.22),h*.95-j*s*.8);q.fill()}})}})}
 else if(K==='blossom'){layer(.1,x=>hills(x,h*.8,h*.14,T.far,2));layer(.22,x=>{hills(x,h*.9,h*.1,T.mid,3);for(let i=0;i<9;i++){const cx=(i+R()*.6)*W/9,s=m*(.05+R()*.035),y=h*.86;at(x,cx,s*4,q=>{q.strokeStyle='#9a6b56';q.lineWidth=s*.34;q.lineCap='round';q.beginPath();q.moveTo(0,y+s*1.6);q.lineTo(0,y-s*.4);q.stroke();for(const[a,b,r,o]of[[-.9,-.7,.85,0],[.9,-.8,.8,1],[0,-1.5,1.05,0],[0,-.6,.9,1]]){q.fillStyle=o?'#ffc4dc':'#ffd9e8';circ(q,a*s,y+b*s,r*s);q.fill()}})}});layer(.42,x=>{hills(x,h*.97,h*.035,T.near,4);for(let i=0;i<34;i++){const cx=R()*W,s=m*.011,y=h*(.945+R()*.04);at(x,cx,s*4,q=>{q.fillStyle=['#fff','#ffe066','#ff9ac0'][i%3];for(let j=0;j<5;j++){circ(q,Math.cos(j*TAU/5)*s,y+Math.sin(j*TAU/5)*s,s*.62);q.fill()}q.fillStyle='#f6b21b';circ(q,0,y,s*.5);q.fill()})}})}
 else if(K==='hanok'){layer(.1,x=>{hills(x,h*.74,h*.2,mix(T.far,'#ffffff',.25),2);hills(x,h*.84,h*.14,T.far,3)});const house=(q,s,y,col)=>{q.fillStyle='#f8f1de';q.fillRect(-s*.95,y-s*.72,s*1.9,s*.74);q.fillStyle='#a5643f';for(const a of[-.95,-.34,.28,.86])q.fillRect(a*s,y-s*.72,s*.09,s*.74);q.fillStyle=col;q.beginPath();q.moveTo(-s*1.45,y-s*.72);q.quadraticCurveTo(-s*.95,y-s*.86,-s*.72,y-s*1.32);q.lineTo(s*.72,y-s*1.32);q.quadraticCurveTo(s*.95,y-s*.86,s*1.45,y-s*.72);q.quadraticCurveTo(0,y-s*.56,-s*1.45,y-s*.72);q.fill();q.fillStyle=mix(col,'#ffffff',.18);q.fillRect(-s*.78,y-s*1.4,s*1.56,s*.11)};layer(.22,x=>{hills(x,h*.92,h*.07,T.mid,2);for(let i=0;i<6;i++){const cx=(i+.4)*W/6,s=m*(.075+R()*.02),y=h*(.89+R()*.03);at(x,cx,s*2,q=>house(q,s,y,'#41606b'))}});layer(.42,x=>{hills(x,h*.97,h*.03,T.near,3);for(let i=0;i<10;i++){const cx=(i+R()*.7)*W/10,s=m*(.04+R()*.02);at(x,cx,s*4,q=>{const y=h*.97;q.strokeStyle='#7b5a45';q.lineWidth=s*.3;q.beginPath();q.moveTo(0,y);q.quadraticCurveTo(s*.4,y-s*1.4,0,y-s*2.2);q.stroke();q.fillStyle='#3c776c';for(const[a,b,r]of[[-.8,-2.1,.75],[.6,-2.5,.8],[0,-3,.7]]){q.beginPath();q.ellipse(a*s,y+b*s,r*s*1.3,r*s*.55,0,0,TAU);q.fill()}})}})}
 else if(K==='fiesta'||K==='domes'){const dome=(q,s,y,col,top)=>{q.fillStyle=col;q.fillRect(-s,y-s*1.1,s*2,s*1.2);q.beginPath();q.moveTo(-s*1.02,y-s*1.08);q.bezierCurveTo(-s*1.3,y-s*1.9,-s*.3,y-s*2.1,0,y-s*2.7);q.bezierCurveTo(s*.3,y-s*2.1,s*1.3,y-s*1.9,s*1.02,y-s*1.08);q.fill();q.fillStyle=top;q.fillRect(-s*.04,y-s*3.05,s*.08,s*.4);circ(q,0,y-s*3.05,s*.1);q.fill();q.fillStyle='rgba(255,255,255,.35)';q.beginPath();q.arc(0,y-s*.42,s*.32,Math.PI,0);q.fillRect(-s*.32,y-s*.42,s*.64,s*.52);q.fill()},tent=(q,s,y,a,b)=>{q.fillStyle=a;q.fillRect(-s,y-s*.9,s*2,s*.95);for(let i=0;i<6;i++){q.fillStyle=i%2?a:b;q.beginPath();q.moveTo(0,y-s*1.95);q.lineTo(-s*1.2+i*s*.4,y-s*.88);q.lineTo(-s*1.2+(i+1)*s*.4,y-s*.88);q.fill();q.fillRect(-s+i*s/3,y-s*.88,s/3+1,s*.93)}q.fillStyle=b;q.fillRect(-s*.03,y-s*2.35,s*.06,s*.45);q.beginPath();q.moveTo(0,y-s*2.35);q.lineTo(s*.42,y-s*2.2);q.lineTo(0,y-s*2.05);q.fill()};
  layer(.12,x=>{hills(x,h*.86,h*.08,T.far,2);for(let i=0;i<6;i++){const cx=(i+.5)*W/6,s=m*(.06+R()*.03);at(x,cx,s*2,q=>dome(q,s,h*.82,K==='domes'?T.far:mix(T.far,'#ffffff',.15),T.mid))}});layer(.24,x=>{hills(x,h*.93,h*.05,T.mid,3);for(let i=0;i<7;i++){const cx=(i+.3)*W/7,s=m*(.065+R()*.02);at(x,cx,s*3,q=>K==='domes'?dome(q,s,h*.91,mix(T.mid,'#ffffff',.12),T.ac):tent(q,s,h*.92,'#fff3e2',i%2?'#d94a3f':'#e8a12c'))}});layer(.42,x=>{hills(x,h*.97,h*.025,T.near,3);if(K==='fiesta')for(let r=0;r<2;r++){const n=22;for(let i=0;i<n;i++){const cx=i*W/n,yy=h*(.05+r*.06)+Math.sin(i/n*TAU*4)*h*.018;at(x,cx,30,q=>{q.fillStyle=['#e4574a','#f2b134','#3fa796','#5a8fd8'][i%4];q.beginPath();q.moveTo(-W/n*.36,yy);q.lineTo(W/n*.36,yy);q.lineTo(0,yy+m*.045);q.fill()})}}else for(let i=0;i<8;i++){const cx=(i+R()*.5)*W/8,s=m*.05;at(x,cx,s*4,q=>{const y=h*.97;q.strokeStyle='#8a5a44';q.lineWidth=s*.28;q.beginPath();q.moveTo(0,y);q.quadraticCurveTo(s*.5,y-s*1.4,s*.2,y-s*2.4);q.stroke();q.strokeStyle='#3f9a78';q.lineWidth=s*.24;q.lineCap='round';for(let j=0;j<6;j++){const a=-Math.PI+j*Math.PI/5;q.beginPath();q.moveTo(s*.2,y-s*2.4);q.quadraticCurveTo(s*.2+Math.cos(a)*s*.9,y-s*2.9+Math.sin(a)*s*.5,s*.2+Math.cos(a)*s*1.5,y-s*2.1+Math.sin(a)*s*.5);q.stroke()}})}})}
 else{ // sky castle
  const isl=(q,s,y,cas)=>{q.fillStyle='#9fc48d';q.beginPath();q.ellipse(0,y,s*1.5,s*.34,0,0,TAU);q.fill();q.fillStyle='#b7a48e';q.beginPath();q.moveTo(-s*1.42,y+s*.08);q.quadraticCurveTo(-s*.5,y+s*.5,0,y+s*1.5);q.quadraticCurveTo(s*.6,y+s*.5,s*1.42,y+s*.08);q.quadraticCurveTo(0,y+s*.5,-s*1.42,y+s*.08);q.fill();if(!cas)return;q.fillStyle='#fbfdff';for(const[a,w,H]of[[-.9,.34,1.2],[.56,.34,1.2],[-.45,.9,.9],[-.17,.34,1.75]]){q.fillRect(a*s,y-H*s,w*s,H*s)}q.fillStyle='#5f8fd6';for(const[a,w,H]of[[-.9,.34,1.2],[.56,.34,1.2],[-.17,.34,1.75]]){q.beginPath();q.moveTo((a-.07)*s,y-H*s);q.lineTo((a+w/2)*s,y-(H+.52)*s);q.lineTo((a+w+.07)*s,y-H*s);q.fill()}q.fillStyle='#7fa6db';q.beginPath();q.arc(0,y-s*.26,s*.16,Math.PI,0);q.fillRect(-s*.16,y-s*.26,s*.32,s*.26);q.fill();q.fillStyle='#ffc94d';q.beginPath();q.moveTo(0,y-s*2.55);q.lineTo(s*.34,y-s*2.42);q.lineTo(0,y-s*2.29);q.fill()};
  layer(.1,x=>{for(let i=0;i<4;i++){const cx=(i+.5)*W/4,s=m*(.085+R()*.05),y=h*(.5+R()*.22);at(x,cx,s*2,q=>isl(q,s,y,i%2===0))}});layer(.22,x=>{for(let i=0;i<12;i++)cloud(x,R()*W,h*(.86+R()*.08),m*(.12+R()*.08),'rgba(255,255,255,.8)')});layer(.42,x=>{for(let i=0;i<16;i++)cloud(x,(i+.5)*W/16,h*(.985+R()*.03),m*(.14+R()*.05),'#ffffff')})}
 return{sky,L,w,h,id}}
function drawBG(c,B,camx,camy,w,h){c.drawImage(B.sky,0,0,w,h);for(const l of B.L){let o=-((camx*l.par)%l.W);if(o>0)o-=l.W;const y=Math.max(-h*.04,Math.min(h*.04,-camy*l.par*.12));for(let x=o;x<w;x+=l.W)c.drawImage(l.cv,x,y,l.W,h)}}
// ---------- drifting bits ----------
function bits(c,id,t,w,h,camx,n){const T=TH[id],k=T.p,R=rng(5);for(let i=0;i<n;i++){const a=R(),b=R(),s=.6+R()*.9,sp=.02+R()*.03;let x=((a*w*1.2+Math.sin(t*.7+i)*18-camx*.5*s-(k==='petal'||k==='leaf'?t*22*s:0))%(w*1.2)+w*1.2)%(w*1.2)-w*.1,y=k==='spark'||k==='light'||k==='note'||k==='square'?h-((b*h+t*h*sp*1.4)%(h*1.1)):((b*h+t*h*sp*1.6)%(h*1.1))-h*.05;const u=Math.min(w,h)*.011*s;c.save();c.translate(x,y);c.rotate(t*(.4+a)+i);c.globalAlpha=.75;
 if(k==='petal'){c.fillStyle='#ffb3cf';c.beginPath();c.ellipse(0,0,u*1.3,u*.7,0,0,TAU);c.fill()}else if(k==='leaf'){c.fillStyle=i%2?'#e0b84c':'#cf7a4a';c.beginPath();c.moveTo(-u*1.5,0);c.quadraticCurveTo(0,-u*1.3,u*1.5,0);c.quadraticCurveTo(0,u*1.3,-u*1.5,0);c.fill()}else if(k==='snow'||k==='light'){c.fillStyle='#fff';circ(c,0,0,u*.7);c.fill()}else if(k==='spark'){c.fillStyle=i%2?'#fff0a8':'#ff7a3c';circ(c,0,0,u*.6);c.fill()}else if(k==='confetti'){c.fillStyle=['#e4574a','#f2b134','#3fa796','#5a8fd8'][i%4];c.fillRect(-u,-u*.5,u*2,u)}else if(k==='star'){c.fillStyle='#fff3bf';star(c,0,0,u*1.1);c.fill()}else if(k==='square'){c.strokeStyle=i%2?'#ff8fc2':'#7ec8ff';c.lineWidth=u*.35;c.strokeRect(-u*.8,-u*.8,u*1.6,u*1.6)}else{c.rotate(-(t*(.4+a)+i));glyph(c,i%2?.5:1,0,0,u*1.6,'rgba(95,174,159,.8)')}c.restore()}}
function star(c,x,y,r,k=.48){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*k:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()}
function heart(c,x,y,r,full){c.save();c.translate(x,y);c.scale(r,r);c.beginPath();c.moveTo(0,-1.1);c.bezierCurveTo(.2,-.75,.8,-.35,.75,.25);c.bezierCurveTo(.7,.78,.3,.95,0,.95);c.bezierCurveTo(-.3,.95,-.7,.78,-.75,.25);c.bezierCurveTo(-.76,-.1,-.5,-.3,-.45,-.65);c.bezierCurveTo(-.3,-.5,-.12,-.65,0,-1.1);c.fillStyle=full?'#ff6a2b':'rgba(60,60,80,.18)';c.fill();if(full){c.fillStyle='#ffd34d';c.beginPath();c.ellipse(0,.45,.36,.38,0,0,TAU);c.fill()}c.restore()}

// ---------- canvas, buttons, frame loop ----------
const cv=document.getElementById('c'),cx=cv.getContext('2d');let W=0,H=0,DPR=1,mn=0,land=true,safe=0;
const G={scr:'home',sel:'ode',diff:'e',run:null,demo:null,t:0,btns:[],press:null,scroll:0,maxScroll:0,fx:[],msg:null,bgs:{},prac:0,auto:0,cam:{x:0,y:0},loading:0,confetti:0};
function size(){const r=Math.min(G.slow?1.25:2,window.devicePixelRatio||1),w=Math.max(280,window.innerWidth),h=Math.max(280,window.innerHeight);if(w===W&&h===H&&r===DPR)return;W=w;H=h;DPR=r;cv.width=W*r;cv.height=H*r;cv.style.width=W+'px';cv.style.height=H+'px';mn=Math.min(W,H);land=W>H*1.05;G.bgs={};G.scroll=0}
const thumbs={};function thumb(id,w,h){const k=id+(w|0)+'x'+(h|0);if(!thumbs[k]){const q=Math.min(2,DPR),B=bg(id,w*q|0,h*q|0),c=mk(w*q,h*q),x=c.getContext('2d');drawBG(x,B,B.w*.6,0,c.width,c.height);thumbs[k]=c}return thumbs[k]}
const THUMB_=1,getBG=id=>{if(!G.bgs[id]){const k=Object.keys(G.bgs);if(k.length>1)delete G.bgs[k[0]];G.bgs[id]=bg(id,W,H)}return G.bgs[id]};
const XSONG={},song=id=>XSONG[id||G.sel]||SONGS.find(s=>s.id===(id||G.sel)),rec=(id,d)=>(save.rec[id]||{})[d];
function btn(id,x,y,w,h,label,{col='#ffffff',ink='#26324a',size=0,edge=0,on=0,r=0,draw=null,scroll=0,dis=0}={}){const p=G.press===id&&!dis?1:0,e=edge||mix(col,'#26324a',.22),d=Math.min(7,h*.1);G.btns.push({id,x,y,w,h,scroll,dis});cx.fillStyle=e;rr(cx,x,y+d*.3,w,h,r||h*.3);cx.fill();{const y0=y-d*(p?0:.7)+d*.3*p,g=cx.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,mix(col,'#ffffff',.3));g.addColorStop(.5,on?mix(col,'#ffffff',.08):col);g.addColorStop(1,mix(col,e,.12));cx.fillStyle=g;rr(cx,x,y0,w,h-d*.3,r||h*.3);cx.fill();cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=1.5;rr(cx,x+1.5,y0+1.5,w-3,h-d*.3-3,(r||h*.3)-1.5);cx.stroke()}const yy=y-d*(p?0:.7);if(draw)draw(x,yy,w,h);else text(cx,label,x+w/2,yy+h*.5,size||h*.4,dis?mix(ink,col,.55):ink,{w:900,al:'center',bl:'middle',max:w*.88})}
const panel=(x,y,w,h,r,a=.93)=>{cx.fillStyle='rgba(40,50,80,.07)';for(const k of[14,8,4]){rr(cx,x-k*.3,y+k*.6,w+k*.6,h+k*.2,r+k*.3);cx.fill()}cx.fillStyle=`rgba(255,255,255,${a})`;rr(cx,x,y,w,h,r);cx.fill();cx.strokeStyle='rgba(255,255,255,.9)';cx.lineWidth=1.5;cx.stroke()};
// ---------- world: stones, rope, heroes ----------

// 특별한 길: 사라지는 돌은 가까워지면 옅어지고, 안개 길은 앞이 조금만 보여요
function roadFade(run,q,k,i,t){if(!run.mod||k<=i)return 1;const d=(q.t-t)/run.sec;if(run.mod==='ghost')return Math.max(.1,Math.min(1,(d-1.1)/1.2));if(run.mod==='fog')return Math.max(0,Math.min(1,(3.4-d)/1.1));return 1}
function drawWorld(c,run,t,o){ // o:{x,y,R,th,i,face,small}
 const T=run.T,R=o.R,P=k=>[o.x+(T[k].x-o.cx)*R,o.y+(T[k].y-o.cy)*R],th=TH[o.th],n=T.length,a=Math.max(0,o.i-7),far=Math.ceil((W+H)/R)+4,b=Math.min(n-1,o.i+(o.small?n:Math.min(46,far)));
 const vis=k=>{const[x,y]=P(k);return o.small||(x>-R&&x<W+R&&y>-R&&y<H+R)};
 // rope
 c.lineCap='round';c.lineJoin='round';for(const[col,w]of[[th.edge,.17],[th.rope,.115]]){c.strokeStyle=col;c.lineWidth=R*w;c.beginPath();let st=0;for(let k=a?Math.max(a-1,o.i-5):-1;k<=b;k++){if(run.mod==='fog'&&k>o.i&&T[k].t-t>run.sec*2.8)break;const p=k<0?[o.x+(-1-o.cx)*R,o.y+(0-o.cy)*R]:P(k);st?c.lineTo(...p):c.moveTo(...p);st=1}c.stroke()}
 if(a===0&&o.i<6){const x=o.x+(-1-o.cx)*R,y=o.y-o.cy*R;stone(c,x,y,R*.36,th,{start:1})}
 for(let k=b;k>=a;k--){if(!vis(k))continue;const q=T[k],[x,y]=P(k),past=k<=o.i,near=k===o.i+1;let r=R*(q.k===1?.325:.27);const pop=q.hitAt!==undefined?Math.max(0,1-(t-q.hitAt)*5):0;r*=1+pop*.16;
  stone(c,x,y,r,th,{kind:q.k,bar:q.bar,st:past?q.st||0:0,past,sw:q.sw,last:k===n-1,run,q,t,ck:run.ck&&run.ck.includes(k)&&k>0,near,fade:o.small?1:(k<o.i-3?Math.max(0,1-(o.i-3-k)*.25):roadFade(run,q,k,o.i,t))})}
}
const SPR={};let sprN=0;
function stoneBody(c,x,y,r,th,kind,st,past,bar,start){const S=Math.max(24,Math.ceil(r*DPR/8)*8),key=[th.ink,th.edge,kind,st,past?1:0,bar&&!start?1:0,S].join();let v=SPR[key];
 if(!v){if(sprN++>260){for(const k in SPR)delete SPR[k];sprN=0}v=SPR[key]=mk(S*4,S*4);const q=v.getContext('2d');q.translate(S*2,S*1.9);q.scale(S,S);paintStone(q,th,kind,st,past,bar&&!start)}
 c.drawImage(v,x-r*2,y-r*1.9,r*4,r*4)}
function paintStone(q,th,kind,st,past,bar){const cols={3:'#ffd34d',2:'#8fe0a6',1:'#ffc58f',4:'#c3c8d4'};
 const sh=q.createRadialGradient(0,.62,.2,0,.62,1.35);sh.addColorStop(0,'rgba(30,30,60,.34)');sh.addColorStop(1,'rgba(30,30,60,0)');q.save();q.scale(1,.55);q.translate(0,.75);q.fillStyle=sh;circ(q,0,.62,1.35);q.fill();q.restore();
 if(kind===1){const top=st?cols[st]:th.stone,side=st?mix(top,'#4a3a2a',.42):mix(th.edge,th.ink,.12);
  let g=q.createLinearGradient(-1,0,1,0);g.addColorStop(0,mix(side,'#ffffff',.22));g.addColorStop(.35,side);g.addColorStop(1,mix(side,'#1a1a30',.3));q.fillStyle=g;circ(q,0,.24,1.02);q.fill();
  g=q.createRadialGradient(-.32,-.42,.08,0,0,1.08);g.addColorStop(0,mix(top,'#ffffff',.75));g.addColorStop(.55,top);g.addColorStop(1,mix(top,st?'#7a4a1a':th.edge,st?.3:.42));q.fillStyle=g;circ(q,0,0,1);q.fill();
  q.lineWidth=bar?.13:.07;q.strokeStyle=bar?(st?'rgba(255,255,255,.85)':'#f2b01e'):'rgba(255,255,255,.85)';circ(q,0,0,.88);q.stroke();
  if(bar&&!st){q.lineWidth=.035;q.strokeStyle='rgba(255,255,255,.8)';circ(q,0,0,.83);q.stroke()}
  q.fillStyle='rgba(255,255,255,.5)';q.beginPath();q.ellipse(-.3,-.62,.36,.13,-.42,0,TAU);q.fill()}
 else if(kind===3){const P=[[-.62,.18,.55],[0,-.02,.78],[.62,.18,.55]];q.fillStyle='#7fb0d6';for(const[a,b,s]of P){circ(q,a,b+.16,s*1.08);q.fill()}for(const[a,b,s]of P){const g=q.createRadialGradient(a-.15,b-.25,.05,a,b,s*1.05);g.addColorStop(0,'#ffffff');g.addColorStop(1,past?'#c4dcee':'#cfe8fa');q.fillStyle=g;circ(q,a,b,s*1.02);q.fill()}}
 else{q.fillStyle=mix(th.edge,th.ink,.15);rr(q,-.85,-.34,1.7,.95,.45);q.fill();const a=past?mix(th.rope,'#ffffff',.5):mix(th.stone,th.rope,.45),g=q.createLinearGradient(0,-.52,0,.43);g.addColorStop(0,mix(a,'#ffffff',.6));g.addColorStop(1,mix(a,th.edge,.3));q.fillStyle=g;rr(q,-.85,-.52,1.7,.95,.45);q.fill()}}
function stone(c,x,y,r,th,{kind=1,bar=0,st=0,past=0,sw=0,last=0,start=0,run=null,q=null,ck=0,near=0,fade=1,t=0}={}){if(fade<=0)return;c.globalAlpha=fade;
 stoneBody(c,x,y,r,th,kind,st,past,bar,start);
 if(ck){c.strokeStyle='#5b6472';c.lineWidth=r*.1;c.beginPath();c.moveTo(x+r*.75,y-r*.5);c.lineTo(x+r*.75,y-r*2);c.stroke();c.fillStyle=past?'#2fa86a':'#fff';c.beginPath();c.moveTo(x+r*.8,y-r*2);c.lineTo(x+r*1.75,y-r*1.68);c.lineTo(x+r*.8,y-r*1.32);c.closePath();c.fill();c.strokeStyle='#2fa86a';c.lineWidth=r*.08;c.stroke()}
 const ink=past&&!(run&&run.demo)?rgba(th.ink,.4):th.ink;
 if(last)star(c,x,y,r*.68),c.fillStyle=past?'#fff':'#f2b01e',c.fill();
 else if(run&&run.kid&&q&&kind===1)text(c,String(Math.floor(q.b%run.bpb+.01)+1),x,y+r*.04,r*1.15,past?rgba(th.ink,.5):th.ink,{w:900,al:'center',bl:'middle'});
 else if(!start&&save.note!==0&&q){if(kind===1){glyph(c,q.note,x-(q.note<.45||Math.abs(q.note-.5)<.02?r*.06:0),y+r*(run.comp?.0:-.02),r*.6,ink,{comp:run.comp})}else if(kind===3)glyph(c,q.len,x,y+r*.02,r*.56,'#2f6c9c',{rest:1,comp:run.comp});else{c.strokeStyle=ink;c.lineWidth=r*.12;c.beginPath();c.moveTo(x-r*.5,y+r*.08);c.quadraticCurveTo(x,y-r*.42,x+r*.5,y+r*.08);c.stroke()}}
 if(sw&&!last){ // turning direction changes here
  c.strokeStyle=past?rgba(th.ac,.2):rgba(th.ac,.6);c.fillStyle=c.strokeStyle;c.lineWidth=r*.09;const u=kind===1?r*1.2:r*1.12;for(const s0 of[0,Math.PI]){c.beginPath();c.arc(x,y,u,s0-.95,s0+.35);c.stroke();const e=s0+.35,px=x+Math.cos(e)*u,py=y+Math.sin(e)*u;c.save();c.translate(px,py);c.rotate(e);c.beginPath();c.moveTo(-r*.17,-r*.04);c.lineTo(r*.17,-r*.04);c.lineTo(0,r*.24);c.closePath();c.fill();c.restore()}}
 c.globalAlpha=1}
// orbit angle of the moving hero while i is the standing stone
function orbit(run,i,t){const n=run.T[i+1];return n?n.a-n.s*Math.PI*(n.t-t)/run.sec:run.T[i].a+Math.PI+t*2.2}
function heroes(c,run,i,t,x,y,R,o={}){const an=orbit(run,i,t),ox=x+Math.cos(an)*R,oy=y+Math.sin(an)*R,gecP=((i%2)+2)%2===0,L=Math.cos(an)>0?1:-1,sq=o.sq||0,hp=o.happy||0;
 const g=gecP?[x,y]:[ox,oy],f=gecP?[ox,oy]:[x,y],r=R*.31;tailLink(c,g[0],g[1]+r*.3,f[0],f[1]+r*.2,R,save.skin,t);
 const lift=gecP?-R*.13:0;flame(c,f[0],f[1]+(gecP?0:-R*.13),r*.86,{t:G.t,look:gecP?-L:L,sq:gecP?0:sq,happy:hp,sad:o.sad});gecko(c,g[0],g[1]+lift,r,{skin:save.skin,t:G.t,look:gecP?L:-L,sq:gecP?sq:0,happy:hp,sad:o.sad});return[ox,oy]}
// ---------- playing ----------
function begin(id,d,k=0,{auto=0,mod=auto?'':G.mod,kid=''}={}){if(id==='mine'||kid)mod='';const same=G.run&&G.run.id===id&&G.run.d===d&&k>0,run=same?G.run:buildRun(id,d);G.run=run;if(same){mod=run.mod;kid=run.kid}run.mod=mod;run.kid=kid;run.rate=mod==='fast'?1.2:1;const T=run.T;
 Object.assign(run,{i:k-1,k0:k,auto,from:k>0?k:0,hp:DIFF[d].hp,combo:0,over:0,done:0,nt:0,lastHit:-9,tickI:k,hintT:0});if(!same){run.S={p:0,g:0,o:0,m:0,x:0};run.best=0;run.dts=[];run.used=0;run.ckI=0;run.judged={}}
 if(k>0){run.used=1;for(let j=k;j<T.length;j++){delete T[j].st;delete T[j].hitAt;const u=run.judged[j];if(u){run.S[u]--;delete run.judged[j]}}run.S.x=Math.floor(run.S.x*.5)}
 const lead=run.sec*4,t0=T[k].t-lead-.02;const from=k===0?Math.min(0,t0):t0;G.pre=from;G.scr='play';G.cam={x:T[Math.max(0,k-1)].x-(k?0:1),y:T[Math.max(0,k-1)].y};G.fx=[];G.msg=null;A.play(id,from,{fade:k>0?.35:.02,delay:.15,rate:run.rate});run.count=T[k].t}
function tapAt(p){const run=G.run;if(!run||run.over||run.done||run.auto)return;const t=A.now(p),T=run.T,w=DIFF[run.d].win.map(v=>v*run.rate);if(run.kid){kidTap(run,t);return}if(run.resumeAt!==undefined&&t<run.resumeAt-.1&&run.resumeAt-t<4)return;advance(t);let k=run.i+1;while(k<T.length&&T[k].k!==1)k++;if(k>=T.length)return;const q=T[k],pv=k>0?T[k-1].t:-9,lim=Math.min(w[2],.52*(q.t-pv)),dt=t-q.t;
 if(dt<-lim){if(t<T[run.k0].t-run.sec*1.5&&k===run.k0)return;const nx=T[run.i+1];run.combo=0;run.S.x++;if(run.strayK!==k){run.strayK=k;hurt(run,.5)}say(nx&&nx.k===3&&nx.t-t<run.sec*1.1?'쉬는 곳이에요':'아직이에요','#5c7da8',.75);run.nt=.12;return}
 judge(run,k,dt,t)}
function judge(run,k,dt,t){const T=run.T,q=T[k],w=DIFF[run.d].win.map(v=>v*run.rate),a=Math.abs(dt),g=a<=w[0]?'p':a<=w[1]?'g':'o';q.st=g==='p'?3:g==='g'?2:1;q.hitAt=t;run.S[g]++;run.judged[k]=g;run.i=k;run.combo++;run.best=Math.max(run.best,run.combo);run.dts.push(dt/run.rate);run.lastHit=t;run.lastDt=dt;if(run.combo%12===0&&run.hp<DIFF[run.d].hp)run.hp=Math.min(DIFF[run.d].hp,run.hp+1);
 burst(q,g);say(g==='p'?'딱!':g==='g'?'좋아요':dt<0?'조금 빨라요':'조금 늦어요',g==='p'?'#e08a00':g==='g'?'#1f9a5c':'#d9682a',1);if(run.ck.includes(k)&&k>run.ckI){run.ckI=k;run.flag=t}
 if(k===T.length-1)win(run)}
function hurt(run,n){if(G.prac||run.auto)return;run.hp-=n;if(run.hp<=0&&!run.over){run.over=G.t;A.wind();A.tone(330,.05,.3,.12);A.tone(247,.22,.45,.12);setTimeout(()=>{if(G.run===run&&run.over)G.scr='fail'},620)}}
function advance(t,wait=0){const run=G.run,T=run.T,w=DIFF[run.d].win.map(v=>v*run.rate);while(run.i+1<T.length&&!run.over){const k=run.i+1,q=T[k];if(q.k!==1){if(t<q.t)break;run.i=k;q.st=0;q.hitAt=q.t;continue}
  if(run.kid){if(t<q.t)break;kidStep(run,k,q);continue}
  if(run.auto){if(t<q.t)break;judge(run,k,0,t);continue}
  const nx=T[k+1],lim=Math.min(w[2],nx?.52*(nx.t-q.t):w[2]);if(t<=q.t+lim+wait)break;q.st=4;q.hitAt=q.t;run.S.m++;run.judged[k]='m';run.i=k;run.combo=0;say('놓쳤어요','#8a93a6',.9);hurt(run,1);if(k===T.length-1&&!run.over)win(run)}}
function acc(run){const s=run.S,n=s.p+s.g+s.o+s.m;return n?Math.max(0,(s.p+s.g*.75+s.o*.4)/(n+s.x*.35)):0}
function win(run){run.done=G.t;if(run.kid){kidWin(run);return}const a=acc(run);run.acc=a;let s=a>=.93?3:a>=.8?2:1;if(run.used)s=Math.min(2,s);run.stars=s;run.crown=run.S.p===run.taps&&!run.S.x&&!run.used;
 if(!run.auto&&run.id==='mine')mineDone(run,s);else if(!run.auto&&!G.prac){const r=save.rec[run.id]||(save.rec[run.id]={}),o=r[run.d]||{s:0,a:0,c:0};const b=stars();run.isNew=a>o.a;r[run.d]={s:Math.max(o.s,s),a:Math.max(o.a,a),c:Math.max(o.c,run.best),w:o.w||run.crown?1:0};const n=stars();run.gain=n-b;run.unlock=SKINS.findIndex(q=>q.need>b&&q.need<=n);songDone(run,s);store();setTimeout(()=>{if(window.PGRank)PGRank.add('gecko',a*1000*({n:1.5,h:2}[run.d]||1)*(run.used?.8:1))},1900)}
 for(let i=0;i<46;i++)G.fx.push({k:'c',x:W*Math.random(),y:-20-Math.random()*H*.4,vx:(Math.random()-.5)*50,vy:120+Math.random()*150,t:0,L:3.2,c:['#ffd34d','#ff7a5c','#5ac8a8','#6aa4ff','#ff9dc4'][i%5],r:Math.random()*6});A.fan(s);setTimeout(()=>{if(G.run===run&&G.scr==='play'){G.scr='result';G.resT=G.t}},1900)}
function say(s,col,k){G.msg={s,col,t:G.t,k}}
function burst(q,g){const n=save.calm?0:g==='p'?9:5;G.fx.push({k:'r',wx:q.x,wy:q.y,t:0,L:.34,c:g==='p'?'#ffcf3d':g==='g'?'#6fd694':'#ffb27a'});for(let i=0;i<n;i++){const a=Math.random()*TAU,v=.8+Math.random()*1.6;G.fx.push({k:'s',wx:q.x,wy:q.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.5,t:0,L:.45,c:i%2?'#ffcf3d':'#ff8a4a',z:.05+Math.random()*.04})}}
function R0(){return Math.max(54,Math.min(116,mn*(land?.172:.2)))}
function drawPlay(p,dt){const run=G.run,T=run.T,frozen=G.scr!=='play'||run.over;let t=frozen?run.tNow:A.now(p);if(!frozen){run.tNow=t;advance(t,.028);ticks(t)}
 const i=run.i,base=i<0?{x:-1,y:0}:T[i],R=R0();let ax=base.x,ay=base.y,aw=1;for(let j=i+1;j<T.length&&j<i+16&&T[j].t<t+1.7;j++){ax+=T[j].x*.55;ay+=T[j].y*.55;aw+=.55}const mxd=(land?W*.2:W*.16)/R,myd=H*.24/R,tx=base.x+Math.max(-mxd,Math.min(mxd,ax/aw-base.x)),ty=base.y+Math.max(-myd,Math.min(myd,ay/aw-base.y)),ks=1-Math.exp(-dt*(i<0?20:4.6));G.cam.x+=(tx-G.cam.x)*ks;G.cam.y+=(ty-G.cam.y)*ks;
 drawBG(cx,getBG(run.id),G.cam.x*R,G.cam.y*R,W,H);if(!save.calm)bits(cx,run.id,G.t,W,H,G.cam.x*R,land?16:12);
 cx.fillStyle='rgba(255,255,255,.16)';cx.fillRect(0,0,W,H);stage(run,dt);
 const ox=W*(land?.4:.37),oy=H*.53;drawWorld(cx,run,t,{x:ox,y:oy,cx:G.cam.x,cy:G.cam.y,R,th:run.id,i});
 const px=ox+(base.x-G.cam.x)*R,py=oy+(base.y-G.cam.y)*R,q=T[i+1];
 if(q&&save.guide&&!run.done&&run.mod!=='ghost'){const an=orbit(run,i,t),pr=Math.max(0,Math.min(1,1-(q.t-t)/run.sec)),X=ox+(q.x-G.cam.x)*R,Y=oy+(q.y-G.cam.y)*R,col=q.k===1?TH[run.id].ac:'#5a9ccb';cx.strokeStyle=rgba(col,.3);cx.lineWidth=R*.075;cx.lineCap='round';if(q.t-t>.02&&q.t-t<run.sec*2){cx.beginPath();cx.arc(px,py,R,an,q.a,q.s<0);cx.stroke()}if(q.k===1){cx.strokeStyle=rgba(col,.35+.55*pr);cx.lineWidth=R*.05;circ(cx,X,Y,R*(.4+.34*(1-pr)));cx.stroke()}}
 if(run.mod==='fog')mist();
 for(const f of G.fx)if(f.wx!==undefined){const x=ox+(f.wx-G.cam.x)*R,y=oy+(f.wy-G.cam.y)*R,k=f.t/f.L;cx.globalAlpha=1-k;if(f.k==='r'){cx.strokeStyle=f.c;cx.lineWidth=R*.08*(1-k)+1;circ(cx,x,y,R*(.34+k*.42));cx.stroke()}else{cx.fillStyle=f.c;star(cx,x+f.vx*(.42+k*.6)*R*.62,y+(f.vy*(.42+k*.6)+k*k*.9)*R*.62,R*f.z*2);cx.fill()}cx.globalAlpha=1}
 const since=t-run.lastHit;heroes(cx,run,i,t,px,py,R,{sq:since<.16?Math.sin(since/.16*Math.PI)*.85:0,happy:run.done?2:run.combo>=10?1:0,sad:run.over});
 // judgement word above the heroes
 const m=G.msg;if(m&&G.t-m.t<.55){const k=(G.t-m.t)/.55;cx.globalAlpha=k>.6?(1-k)/.4:1;text(cx,m.s,px,py-R*(1.42+k*.16),R*.36*m.k,m.col,{w:900,al:'center',st:R*.1,sc:'#fff'});cx.globalAlpha=1}
 hud(run,t);
 // count in
 const c0=(run.count-t)/run.sec;if(c0>0&&c0<4.05&&!run.over){const n=Math.ceil(c0),f=n-c0;if(n<=4){cx.globalAlpha=1-f*.6;text(cx,String(5-n),W/2,H*(land?.3:.27),mn*.17*(1.12-f*.12),'#fff',{w:900,al:'center',st:mn*.035,sc:TH[run.id].ink});cx.globalAlpha=1}}
 if(run.i<2&&!run.used){const s=song(run.id),tx2=run.kid==='r'?'콩콩! 화면을 마음껏 눌러요':run.kid?'숫자를 세면서 콩콩 눌러요':run.auto?'시범이에요. 눈으로 박자를 따라가 봐요':run.id==='ode'&&!rec('ode',run.d)?'다음 돌에 닿는 순간 화면을 눌러요!':s.hint,fs=Math.min(26,mn*.05);cx.font=F_(900,fs);const w=cx.measureText(tx2).width+fs*2;panel((W-w)/2,H*(land?.8:.76),w,fs*2.3,fs);text(cx,tx2,W/2,H*(land?.8:.76)+fs*1.2,fs,TH[run.id].ink,{w:900,al:'center',bl:'middle'})}
}
function ticks(t){const run=G.run,T=run.T,c=A.ctx;if(!save.tick&&run.count<t)return;const ahead=.25;
 while(run.cnt===undefined||run.cntFor!==run.count){run.cnt=4;run.cntFor=run.count}
 while(run.cnt>0){const at=run.count-run.cnt*run.sec;if(at>t+ahead+A.lat()+save.off)break;const w=A.startAt+at/A.rate;if(w>c.currentTime-.03&&(run.count-run.sec*4<run.lead+run.sec*3||run.used))A.tick(w,.42,run.cnt===4?1.25:1);run.cnt--}
 if(!save.tick||run.kid)return;while(run.tickI<T.length){const q=T[run.tickI],w=A.startAt+q.t/A.rate;if(w>c.currentTime+ahead)break;if(q.k===1&&w>c.currentTime-.02)A.tick(w,q.bar?.34:.24,q.bar?1.18:1);run.tickI++}}
function hud(run,t){const s=Math.max(44,Math.min(58,mn*.115)),pad=Math.max(10,mn*.022),T=run.T;
 if(G.scr==='play'&&!run.over&&!run.done)btn('pause',pad,pad+4,s,s,'',{col:'#ffffff',r:s*.34,draw:(x,y,w,h)=>{cx.fillStyle='#3a4662';rr(cx,x+w*.3,y+h*.28,w*.13,h*.42,3);cx.fill();rr(cx,x+w*.57,y+h*.28,w*.13,h*.42,3);cx.fill()}});
 const bx=pad*2+s,bw=W-bx-pad-(land?s*2.1:s*1.5),by=pad+8,bh=Math.max(9,mn*.02),pr=Math.max(0,Math.min(1,(run.i+1)/T.length));cx.fillStyle='rgba(255,255,255,.75)';rr(cx,bx,by,bw,bh,bh/2);cx.fill();cx.fillStyle=TH[run.id].ac;if(pr>.004){rr(cx,bx,by,Math.max(bh,bw*pr),bh,bh/2);cx.fill()}for(const k of run.ck)if(k){const x=bx+bw*(k/T.length);cx.fillStyle=run.i>=k?'#fff':TH[run.id].ink;circ(cx,x,by+bh/2,bh*.34);cx.fill()}
 const hs=Math.max(8,mn*.0185);if(run.kid){text(cx,'⭐ '+(run.kn||0),bx,by+bh+hs*3,hs*3.2,'#c77a00',{w:900,st:5});return}if(run.mod)text(cx,ROADS[run.mod].n,W-pad,by+s*1.2,s*.26,TH[run.id].ink,{w:900,al:'right',bl:'middle',st:4});if(G.prac||run.auto)text(cx,run.auto?'시범':'연습',bx,by+bh+hs*2.5,hs*2,'#1f7a50',{w:900,st:4});else for(let i=0;i<DIFF[run.d].hp;i++){const f=run.hp>=i+1?1:run.hp>i?.5:0;cx.globalAlpha=f===.5?.6:1;heart(cx,bx+hs*1.1+i*hs*2.25,by+bh+hs*1.7,hs,f>0);cx.globalAlpha=1}
 const a=run.S.p+run.S.g+run.S.o+run.S.m?Math.round(acc(run)*100):100;text(cx,a+'%',W-pad,by+bh*.5,s*.46,TH[run.id].ink,{w:900,al:'right',bl:'middle',st:5});
 if(run.combo>=5)text(cx,run.combo+' 콤보',W-pad,by+s*.72,s*.33,TH[run.id].ac,{w:900,al:'right',bl:'middle',st:5});
 // early/late meter
 if(run.dts.length&&G.scr==='play'){const w=Math.min(220,W*.4),x=W/2-w/2,y=H-pad-10,m=DIFF[run.d].win[2];cx.fillStyle='rgba(255,255,255,.8)';rr(cx,x-8,y-8,w+16,16,8);cx.fill();cx.fillStyle='#ffe39a';const pw=w*DIFF[run.d].win[0]/m;cx.fillRect(W/2-pw/2,y-5,pw,10);cx.fillStyle='#3a4662';cx.fillRect(W/2-1,y-7,2,14);run.dts.slice(-8).forEach((d,i,l)=>{cx.globalAlpha=(i+1)/l.length;cx.fillStyle=TH[run.id].ac;circ(cx,W/2+Math.max(-1,Math.min(1,d/m))*w/2,y,4);cx.fill();cx.globalAlpha=1});text(cx,'빠름',x-14,y,12,'#3a4662',{al:'right',bl:'middle',st:3});text(cx,'늦음',x+w+14,y,12,'#3a4662',{bl:'middle',st:3})}}
// ---------- screens ----------
const INK='#26324a',SUB='#5b6880';
function starsRow(x,y,r,n,crown){for(let i=0;i<3;i++){star(cx,x+i*r*2.15,y,r);cx.fillStyle=i<n?'#ffb81f':'rgba(38,50,74,.14)';cx.fill()}if(crown)text(cx,'완벽',x+r*7.2,y,r*1.9,'#c98a00',{w:900,bl:'middle'})}
function gear(x,y,r){cx.fillStyle='#3a4662';for(let i=0;i<8;i++){cx.save();cx.translate(x,y);cx.rotate(i*TAU/8);cx.fillRect(-r*.2,-r*1.25,r*.4,r*.5);cx.restore()}circ(cx,x,y,r*.92);cx.fill();cx.fillStyle='#fff';circ(cx,x,y,r*.38);cx.fill()}
function backBtn(){const s=Math.max(46,Math.min(58,mn*.12)),p=Math.max(12,mn*.028);btn('back',p,p+3,s,s,'',{r:s*.34,draw:(x,y,w,h)=>{cx.strokeStyle='#3a4662';cx.lineWidth=w*.1;cx.lineCap=cx.lineJoin='round';cx.beginPath();cx.moveTo(x+w*.58,y+h*.28);cx.lineTo(x+w*.36,y+h*.48);cx.lineTo(x+w*.58,y+h*.68);cx.stroke()}});return[p,s]}
function detail(){const s=song(),T=TH[s.id];drawBG(cx,getBG(s.id),G.t*18,0,W,H);bits(cx,s.id,G.t,W,H,G.t*18,10);const[p,b]=backBtn(),g=p*.8;
 const x0=Math.max(p,(W-1180)/2);let lx,ly,lw,lh,rx,ry,rw,rh;
 if(land){const top=p+b+g*.9;lx=x0;lw=(W-2*x0-g)*.46;rx=lx+lw+g;rw=W-x0-rx;ly=ry=top;lh=rh=H-top-p-6}else{lx=rx=x0;lw=rw=W-2*x0;ry=p+b+g*1.7;rh=(H-ry-p)*.47;ly=ry+rh+g;lh=H-ly-p-6}
 const ty=p+b*.32,tm=W-p*2-b-g*1.5;text(cx,s.name,p+b+g,ty,Math.min(b*.6,mn*.075),T.ink,{w:900,bl:'middle',st:6,max:tm});text(cx,`${s.by==='새 곡'?'시우를 위해 만든 새 곡':s.by+' 원곡'} · ${s.genre}`,p+b+g,ty+b*.58,Math.min(b*.32,17),mix(T.ink,'#ffffff',.1),{bl:'middle',st:4,max:tm});
 // lesson card
 panel(rx,ry,rw,rh,18);const q=Math.min(rw,rh*(land?1.25:1.7)),fs=Math.max(14,Math.min(20,q*.046)),hd=Math.max(20,Math.min(34,q*.085));text(cx,'오늘의 박자',rx+fs*1.2,ry+fs*1.5,fs*.85,T.ac,{w:900,bl:'middle'});text(cx,s.les,rx+fs*1.2,ry+fs*1.5+hd*1.05,hd,INK,{w:900,bl:'middle'});
 const gx=rx+rw-hd*1.7,gy=ry+fs*1.2+hd*.95;lessonIcon(s,gx,gy,hd*.95,T);
 let yy=ry+fs*1.5+hd*2+fs*.3;for(const l of s.txt)yy+=wrapT(cx,l,rx+fs*1.2,yy+fs*.6,fs,'#3a4662',rw-fs*2.4,fs*1.42)+fs*.22;
 const D=G.demo&&G.demo.id===s.id?G.demo:(G.demo=Object.assign(demoRun(s.pat,CHARTS[s.id].bpb,s.comp),{id:s.id,t0:G.t}));const dh=ry+rh-yy-fs*.5;if(dh>56){demo(D,rx+fs*.8,yy,rw-fs*1.6,dh,s.id)}
 // controls
 panel(lx,ly,lw,lh,18);const cp=Math.max(12,Math.min(20,lw*.04)),iw=lw-cp*2,u=Math.min(lh/(land?8.3:7.2),70);let y=ly+cp;const bw=(iw-g)/3;
 ['e','n','h'].forEach((d,i)=>{const on=G.diff===d,x=lx+cp+i*(bw+g/2),r=rec(s.id,d),h=u*1.75;btn('d:'+d,x,y,bw,h,'',{col:on?DIFF[d].col:'#eef1f6',r:14,draw:(x,y,w,h)=>{text(cx,DIFF[d].n,x+w/2,y+h*.36,Math.min(h*.3,w*.25),on?'#fff':INK,{w:900,al:'center',bl:'middle'});const sr=Math.min(h*.1,w*.075);for(let k=0;k<3;k++){star(cx,x+w/2+(k-1)*sr*2.3,y+h*.7,sr);cx.fillStyle=r&&k<r.s?'#ffd34d':on?'rgba(255,255,255,.35)':'rgba(38,50,74,.15)';cx.fill()}}})});y+=u*1.75+cp*.8;
 const r=rec(s.id,G.diff);text(cx,r?`최고 기록 ${Math.round(r.a*100)}%   콤보 ${r.c}${r.w?'   완벽!':''}`:'아직 기록이 없어요',lx+lw/2,y+u*.24,Math.min(17,u*.36),r&&r.w?'#b87a00':SUB,{al:'center',bl:'middle',max:iw});y+=u*.62+cp*.3;
 const hh=u*.98;tog('prac',lx+cp,y,iw,hh,'연습 모드','불씨가 꺼지지 않아요',G.prac);y+=hh+cp*.6;{const ks=['','fast','ghost','fog'],q=(iw-g*.5*3)/4,h2=u*.95;ks.forEach((k,i)=>btn('mod:'+k,lx+cp+i*(q+g*.5),y,q,h2,'',{col:(G.mod||'')===k?'#ffe08a':'#eef1f6',edge:(G.mod||'')===k?'#d9a520':0,r:12,draw:(x,y,w,h)=>{text(cx,ROADS[k].n,x+w/2,y+h*(k?.36:.48),Math.min(h*.3,17),INK,{w:900,al:'center',bl:'middle',max:w*.92});if(k)text(cx,(save.mods[s.id]||{})[k]?'깃발 획득!':ROADS[k].s,x+w/2,y+h*.7,Math.min(h*.23,13),(save.mods[s.id]||{})[k]?'#1f8a53':SUB,{al:'center',bl:'middle',max:w*.92})}}));y+=h2+cp*.6}
 const rest=ly+lh-cp-y,sh=Math.min(u*1.55,rest-(rest>u*2.4?u*.9+cp*.6:0));const loading=G.loading&&!A.buf[s.id];if(rest>u*2.4){btn('demo',lx+cp,y,iw,u*.86,'시범 보기',{col:'#e8f4ff',ink:'#1d5a96',r:14,size:Math.min(19,u*.36),dis:loading});y+=u*.86+cp*.7}
 const by=ly+lh-cp-sh;btn('go',lx+cp,by,iw,sh,loading?'음악 준비 중':G.err?'다시 불러오기':'시작!',{col:T.ac,ink:'#ffffff',r:18,size:Math.min(34,sh*.44),dis:loading})}
function lessonIcon(s,x,y,r,T){const f=s.les.includes('/');if(f){const[a,b]=s.les.replace('박자','').split('/');text(cx,a,x,y-r*.42,r*.95,T.ac,{w:900,al:'center',bl:'middle'});text(cx,b,x,y+r*.42,r*.95,T.ac,{w:900,al:'center',bl:'middle'})}else{if(s.les==='셈여림'){text(cx,'p',x-r*.55,y,r*1.1,T.ac,{w:900,al:'center',bl:'middle'});text(cx,'f',x+r*.6,y,r*1.9,T.ac,{w:900,al:'center',bl:'middle'});return}const m={'2분음표':[2],'당김음':[.5],'4분음표':[1],'8분음표':[.5],'4분쉼표':[1,1],'점4분음표':[1.5],'셋잇단음표':[1/3],'8분쉼표':[.5,1],'점8분음표':[.75],'16분음표':[.25]}[s.les];glyph(cx,m[0],x,y,r*.92,T.ac,{rest:m[1]})}}
function demo(D,x,y,w,h,id){const R=Math.min(h*.34,w*.15,92),L=D.end*D.sec,t=(G.t-D.t0)%(L-.001),T=D.T;let i=0;while(i+1<T.length&&T[i+1].t<=t)i++;cx.save();cx.beginPath();cx.rect(x,y,w,h);cx.clip();const b=T[i],nx=T[Math.min(T.length-1,i+2)];const ax=b.x*.6+nx.x*.4,ay=b.y*.6+nx.y*.4;if(D.cx===undefined||t<.1){D.cx=ax;D.cy=ay}D.cx+=(ax-D.cx)*.1;D.cy+=(ay-D.cy)*.1;for(let k=0;k<T.length;k++){T[k].st=k<=i&&T[k].k===1?2:0;T[k].hitAt=k<=i?T[k].t:undefined}const n=save.note;save.note=1;drawWorld(cx,D,t,{x:x+w/2,y:y+h*.54,cx:D.cx,cy:D.cy,R,th:id,i,small:1});save.note=n;if(i+1<T.length){const px=x+w/2+(b.x-D.cx)*R,py=y+h*.54+(b.y-D.cy)*R,q=T[i+1],an=orbit(D,i,t);cx.strokeStyle=rgba(TH[id].ac,.4);cx.lineWidth=R*.08;if(q.t-t>.02){cx.beginPath();cx.arc(px,py,R,an,q.a,q.s<0);cx.stroke()}heroes(cx,D,i,t,px,py,R,{})}cx.restore()}
function tog(id,x,y,w,h,a,b,on){btn(id,x,y,w,h,'',{col:'#f3f6fb',r:14,draw:(x,y,w,h)=>{const s=Math.min(h*.36,19),sw=h*1.1;text(cx,a,x+14,y+h*(b?.34:.48),s,INK,{w:900,bl:'middle',max:w-sw-36});if(b)text(cx,b,x+14,y+h*.7,Math.max(12,s*.74),SUB,{bl:'middle',max:w-sw-36});cx.fillStyle=on?'#2fa86a':'#c5cddb';rr(cx,x+w-sw-12,y+h*.24,sw,h*.48,h*.24);cx.fill();cx.fillStyle='#fff';circ(cx,x+w-12-(on?h*.24:sw-h*.24),y+h*.48,h*.19);cx.fill()}})}
function dim(){cx.fillStyle='rgba(28,38,64,.42)';cx.fillRect(0,0,W,H);G.btns=[]}
function box(w,h){const x=(W-w)/2,y=(H-h)/2;panel(x,y,w,h,24,1);return[x,y]}
function pause(){dim();const w=Math.min(420,W*.86),h=Math.min(340,H*.86),[x,y]=box(w,h),u=h/6.4;text(cx,'잠깐 쉬는 중',W/2,y+u*.95,u*.62,INK,{w:900,al:'center',bl:'middle'});btn('resume',x+w*.08,y+u*1.7,w*.84,u*1.25,'이어서 하기',{col:TH[G.run.id].ac,ink:'#fff'});btn('retry',x+w*.08,y+u*3.2,w*.84,u*1.15,'처음부터',{col:'#eef1f6'});btn('quit',x+w*.08,y+u*4.6,w*.84,u*1.15,'곡 고르기',{col:'#eef1f6'})}
function fail(){const run=G.run;dim();const w=Math.min(460,W*.88),h=Math.min(390,H*.9),[x,y]=box(w,h),u=h/7.4;flame(cx,W/2-u*.8,y+u*1.05,u*.55,{t:G.t,sad:1,cool:1});gecko(cx,W/2+u*.75,y+u*1.1,u*.6,{skin:save.skin,t:G.t,look:-1,sad:1});text(cx,'앗, 불씨가 꺼졌어요',W/2,y+u*2.3,u*.58,INK,{w:900,al:'center',bl:'middle',max:w*.9});text(cx,`${Math.round((run.i+1)/run.T.length*100)}%까지 갔어요`,W/2,y+u*2.98,u*.38,SUB,{al:'center',bl:'middle'});btn('cont',x+w*.07,y+u*3.45,w*.86,u*1.2,run.ckI?'깃발부터 다시':'다시 도전',{col:TH[run.id].ac,ink:'#fff'});btn('retry',x+w*.07,y+u*4.85,w*.415,u*1.05,'처음부터',{col:'#eef1f6'});btn('quit',x+w*.515,y+u*4.85,w*.415,u*1.05,'곡 고르기',{col:'#eef1f6'});btn('pracgo',x+w*.07,y+u*6.1,w*.86,u*1.0,'연습 모드로 해 보기',{col:'#e3f6ea',ink:'#1c7a4c'})}
function result(){const run=G.run,s=song(run.id),T=TH[run.id];dim();const w=Math.min(land?760:480,W*.93),h=Math.min(land?430:640,H*.93),[x,y]=box(w,h),k=Math.min(1,(G.t-G.resT)*1.6);
 const cL=land?x+w*.27:x+w/2,u=land?h/8:h/12.4;text(cx,run.auto?'시범 끝!':G.prac?'연습 완료!':run.crown?'완벽해요!':run.stars===3?'최고예요!':run.stars===2?'멋져요!':'끝까지 갔어요!',cL,y+u*.95,u*.62,T.ac,{w:900,al:'center',bl:'middle',max:land?w*.46:w*.9});
 const show=run.auto?0:run.stars;for(let i=0;i<3;i++){const on=!G.prac&&i<show&&k>(i+1)*.25;star(cx,cL+(i-1)*u*1.45,y+u*2.35+(i===1?-u*.14:0),u*(on?.68:.58));cx.fillStyle=on?'#ffb81f':'#e4e8ef';cx.fill()}
 text(cx,s.name,cL,y+u*3.65,u*.44,INK,{w:900,al:'center',bl:'middle',max:land?w*.46:w*.9});text(cx,run.auto?'이제 직접 해 봐요':G.prac?'연습은 별 없이 마음껏!':run.used?'깃발에서 이어 해서 별은 두 개까지예요':run.isNew?'새 기록이에요!':DIFF[run.d].n,cL,y+u*4.25,Math.max(12.5,u*.3),SUB,{al:'center',bl:'middle',max:land?w*.46:w*.9});
 // numbers
 const nx=land?x+w*.53:x+w*.08,nw=land?w*.42:w*.84;let ny=land?y+u*.6:y+u*4.9;const S=run.S;if(!run.auto){text(cx,Math.round(run.acc*100)+'%',nx,ny+u*.42,u*.8,INK,{w:900,bl:'middle'});cx.font=F_(900,u*.8);text(cx,'정확도',nx+cx.measureText(Math.round(run.acc*100)+'%').width+u*.22,ny+u*.5,u*.32,SUB,{bl:'middle'});text(cx,`최고 콤보 ${run.best}`,nx+nw,ny+u*.46,u*.36,INK,{w:900,al:'right',bl:'middle',max:nw*.45});ny+=u*1.15;
  [['딱!',S.p,'#ffb81f'],['좋아요',S.g,'#4fc07f'],['조금 어긋남',S.o,'#ff9d57'],['놓침',S.m,'#a9b1c2']].forEach(([a,n,c],i)=>{const yy=ny+i*u*.58,m=Math.max(1,run.taps);text(cx,a,nx,yy+u*.26,Math.max(12.5,u*.31),'#3a4662',{bl:'middle'});cx.fillStyle='#eef1f6';rr(cx,nx+nw*.33,yy+u*.1,nw*.5,u*.3,u*.15);cx.fill();if(n){cx.fillStyle=c;rr(cx,nx+nw*.33,yy+u*.1,Math.max(u*.3,nw*.5*n/m*k),u*.3,u*.15);cx.fill()}text(cx,String(n),nx+nw,yy+u*.27,Math.max(13,u*.33),INK,{w:900,al:'right',bl:'middle'})});ny+=u*2.45;
  const d=run.dts.slice().sort((a,b)=>a-b),md=d.length?d[d.length>>1]:0,ms=Math.round(md*1000);let tip=Math.abs(ms)<16?'박자가 아주 고르네요':ms<0?'조금 빨리 누르는 편이에요':'조금 늦게 누르는 편이에요';if(Math.abs(ms)>40)tip=ms<0?'계속 빠르게 나오면 설정에서 소리를 맞춰요':'계속 늦게 나오면 설정에서 소리를 맞춰요';if(run.coin)tip+=` · 음표 조각 +${run.coin}`;if(run.unlock>0)tip=`새 게코 색 '${SKINS[run.unlock].n}' 열림! · 음표 조각 +${run.coin||0}`;text(cx,tip,nx,ny+u*.3,Math.max(12.5,u*.32),run.unlock>0?'#b87a00':SUB,{w:run.unlock>0?900:600,bl:'middle',max:nw})}
 const by=y+h-u*(land?3.05:3.25),ii=ORDER.indexOf(run.id),bh=u*1.12;const bx=land?nx:x+w*.08,bw=land?nw:w*.84;btn(run.auto?'go2':run.id==='mine'?'quit':ii<ORDER.length-1?'next':'skins',bx,by,bw,bh,run.auto?'내가 해 볼게요':run.id==='mine'?'리듬 고치러 가기':ii<ORDER.length-1?'다음 곡':'꾸미기 가게 구경',{col:T.ac,ink:'#fff'});btn('retry',bx,by+bh+u*.3,bw*.485,bh,'다시 하기',{col:'#eef1f6'});btn('quit',bx+bw*.515,by+bh+u*.3,bw*.485,bh,'곡 고르기',{col:'#eef1f6'})}
function settings(){drawBG(cx,getBG('hero'),G.t*14,0,W,H);const[p,b]=backBtn();text(cx,'설정',p+b+14,p+b*.5,b*.55,'#14305e',{w:900,bl:'middle',st:6});const w=Math.min(620,W-2*p),x=(W-w)/2,top=p*2+b,n=6,g=Math.min(10,H*.014),h=Math.min(74,(H-top-p-g*(n-1))/n);let y=top;const q=(f)=>{f(y);y+=h+g};
 q(y=>btn('cal',x,y,w,h,'',{col:'#fff1c2',edge:'#e3b23c',r:16,draw:(x,y,w,h)=>{text(cx,'소리 맞추기',x+16,y+h*.34,Math.min(19,h*.34),INK,{w:900,bl:'middle'});text(cx,save.cal?`지금 ${Math.round(save.off*1000)}ms로 맞춰져 있어요`:'소리와 터치가 안 맞으면 눌러요',x+16,y+h*.7,Math.max(12,h*.21),SUB,{bl:'middle',max:w-32})}}));
 q(y=>tog('t:tick',x,y,w,h,'박자 소리','눌러야 할 때 나무 소리가 나요',save.tick));q(y=>tog('t:note',x,y,w,h,'돌에 음표 보기','음표와 쉼표 모양을 돌에 그려요',save.note));q(y=>tog('t:guide',x,y,w,h,'도는 길 보기','다음 돌까지 도는 길을 보여 줘요',save.guide));q(y=>tog('t:calm',x,y,w,h,'차분한 화면','반짝임과 흩날림을 줄여요',save.calm));q(y=>btn('info',x,y,w,h,'이 게임과 음악 이야기',{r:16,size:Math.min(18,h*.32)}))}
const CRED=['클래식과 민요, 동요는 저작권이 끝난 옛 노래의 음을 바탕으로 새로 편곡했고, 나머지 곡과 대장 음악은 이 게임을 위해 만들었어요.','음악은 AI(Claude)가 작곡하고 편곡했어요. 피아노, 현악기, 관악기, 기타, 드럼은 실제 악기를 녹음한 소리예요.','국악 곡의 가야금, 대금, 해금, 장구는 비슷한 다른 나라 악기의 녹음으로, 꽹과리는 만든 소리로 흉내 냈어요. 진짜 국악기 소리와는 달라요.','악기 소리: VSCO 2 CE와 VCSL(Versilian Studios), Karoryfer Lecolds 기타와 베이스는 CC0. 드럼은 AVL Drumkits(Glen MacArthur), CC BY-SA 3.0. 드럼이 들어간 곡 파일도 같은 조건을 따라요. 캐논, 아리랑, 산왕의 궁전에서, 우주 열차, 다섯 발 로봇과 동생 노래, 대장 음악, 악기 퀴즈 소리: FluidR3 GM(Frank Wen), MIT License.','글꼴: Pretendard, SIL Open Font License 1.1.'];
function info(){drawBG(cx,getBG('hero'),G.t*14,0,W,H);const[p,b]=backBtn();text(cx,'이 게임과 음악 이야기',p+b+14,p+b*.5,b*.42,'#14305e',{w:900,bl:'middle',st:6,max:W-b-p*3});const w=Math.min(760,W-2*p),x=(W-w)/2,top=p*2+b,fs=Math.max(13,Math.min(17,W*.036,H*.036));panel(x,top,w,H-top-p,20,.96);let y=top+fs*1.9;for(const l of CRED)y+=wrapT(cx,l,x+fs*1.4,y,fs,'#3a4662',w-fs*2.8,fs*1.5)+fs*.7}
// ---------- calibration ----------
function calStart(){A.wake();A.stop();G.scr='cal';G.cal={n:0,taps:[],t0:A.ctx.currentTime+.8,next:0,sec:.6,done:0,tests:0};G.loading=0}
function calib(p){const C=G.cal;drawBG(cx,getBG('ode'),G.t*12,0,W,H);const[pp,b]=backBtn();text(cx,'소리 맞추기',pp+b+14,pp+b*.5,b*.5,TH.ode.ink,{w:900,bl:'middle',st:6});
 const now=A.ctx.currentTime;while(!C.done&&C.t0+C.next*C.sec<now+.3){A.tick(C.t0+C.next*C.sec,.8,C.next%4===0?1.25:1);C.next++}
 const w=Math.min(600,W-2*pp),h=Math.min(380,H-b-pp*3.4),x=(W-w)/2,y=pp*2+b+(H-b-pp*3-h)/2*.6;panel(x,y,w,h,24,.97);const fs=Math.max(14,Math.min(21,w*.036,h*.06));
 if(!C.done){text(cx,'똑, 똑, 똑 소리에 맞춰 화면을 눌러요',W/2,y+fs*2,fs*1.1,INK,{w:900,al:'center',bl:'middle',max:w*.92});text(cx,'눈은 감고 귀로만 들으면 더 잘 맞아요',W/2,y+fs*3.7,fs*.86,SUB,{al:'center',bl:'middle',max:w*.92});const n=C.taps.length,k=G.t-(C.hit||-9);gecko(cx,W/2,y+h*.56,h*.17,{skin:save.skin,t:G.t,sq:k<.15?Math.sin(k/.15*Math.PI):0,happy:1});for(let i=0;i<12;i++){circ(cx,W/2+(i-5.5)*fs*1.5,y+h*.88,fs*.45);cx.fillStyle=i<n?'#2fa86a':'#dfe5ee';cx.fill()}}
 else{text(cx,C.bad?'조금 들쭉날쭉했어요':'잘 맞췄어요!',W/2,y+fs*2,fs*1.35,C.bad?'#c25a1e':'#1f8a53',{w:900,al:'center',bl:'middle'});text(cx,C.bad?'한 번 더 해 보면 더 정확해져요':`이 기기에서는 소리가 ${Math.round(save.off*1000)}ms ${save.off>=0?'늦게':'빠르게'} 느껴져요`,W/2,y+fs*3.8,fs*.9,SUB,{al:'center',bl:'middle',max:w*.92});
  const u=Math.min(58,h*.17),yy=y+h*.36;btn('off-',W/2-w*.38,yy,u*1.3,u,'-5',{col:'#eef1f6'});btn('off+',W/2+w*.38-u*1.3,yy,u*1.3,u,'+5',{col:'#eef1f6'});text(cx,Math.round(save.off*1000)+'ms',W/2,yy+u*.45,u*.5,INK,{w:900,al:'center',bl:'middle'});btn('calok',x+w*.08,y+h*.6,w*.84,u*1.05,G.after?'좋아요, 시작!':'좋아요',{col:'#2fa86a',ink:'#fff'});btn('calre',x+w*.08,y+h*.6+u*1.3,w*.84,u*.9,'다시 맞추기',{col:'#eef1f6'})}
 if(G.after&&!C.done)btn('calskip',W-pp-120,pp+3,120,b*.86,'건너뛰기',{col:'#ffffff',size:17})}
function calTap(p){const C=G.cal;if(!C||C.done)return;C.hit=G.t;const at=A.clock(p)-A.lat(),b=(at-C.t0)/C.sec,k=Math.round(b);if(k<2)return;C.taps.push((b-k)*C.sec);if(C.taps.length>=12){const d=C.taps.slice(2).sort((a,b)=>a-b),m=(d[4]+d[5])/2,dev=d.map(v=>Math.abs(v-m)).sort((a,b)=>a-b)[7];C.bad=dev>.05;C.done=1;save.off=Math.max(-.15,Math.min(.35,Math.round(m*1000)/1000));save.cal=1;store();A.stop();for(const q of A.ticks)try{q.stop()}catch(e){}A.fan(1)}}
// ---------- actions ----------
async function open(id){G.sel=id;G.scr='song';G.demo=null;G.err=0;A.wake();await prep(id)}
async function prep(id){G.loading=1;try{await A.loadKit();await new Promise(r=>setTimeout(r,30));await A.load(id);G.err=0}catch(e){G.err=1;console.error(e)}G.loading=0;if(G.scr==='song'&&G.sel===id&&!G.err)preview(id)}
function preview(id){const c=CHARTS[id],q=c.secs[Math.max(0,c.secs.length-(id==='ode'||id==='jazz'?1:2))],t=c.lead+q*60/c.bpm-.05;A.play(id,t,{vol:.55,fade:.6,delay:.05});G.pvEnd=c.dur-1.2;G.pvFrom=t}
function start(auto=0){const go=()=>{G.after=null;begin(G.sel,G.diff,0,{auto})};if(!A.buf[G.sel])return;if(!save.cal&&!auto){G.after=go;calStart()}else go()}
function act(id){if(id!=='pause')A.ui();const[a,b]=id.split(':');
 if(ACT[a]&&ACT[a](b,id)!==false)return;
 if(a==='s')open(b);else if(a==='d')G.diff=b;else if(a==='t'){save[b]=save[b]?0:1;store()}
 else if(id==='prac')G.prac=G.prac?0:1;else if(id==='go'){if(G.err){prep(G.sel);return}start()}else if(id==='demo')start(1);else if(id==='go2')start(0);
 else if(id==='back'){A.stop(.2);if(BACK[G.scr]){BACK[G.scr]();return}if(G.scr==='cal'){const s=G.after?'song':'set';G.after=null;G.scr=s;if(s==='song')preview(G.sel)}else if(G.scr==='info')G.scr='set';else{G.scr='home'}}
 else if(id==='pause')doPause();else if(id==='resume'){const r=G.run,t=r.tNow;r.count=-99;r.cnt=0;r.cntFor=-99;const f=t-r.sec*3;G.scr='play';A.play(r.id,f,{fade:.5,delay:.12,rate:r.rate});while(r.tickI>0&&r.T[r.tickI-1].t>t)r.tickI--;r.resumeAt=t}
 else if(id==='retry')begin(G.run.id,G.run.d,0,{auto:G.run.auto});else if(id==='cont')begin(G.run.id,G.run.d,G.run.ckI);else if(id==='pracgo'){G.prac=1;begin(G.run.id,G.run.d,G.run.ckI)}
 else if(id==='quit'){A.stop(.2);G.run=null;G.scr='home'}else if(id==='next'){const i=ORDER.indexOf(G.run.id);G.run=null;if(i<ORDER.length-1){save.zone=ZONES.findIndex(z=>z.songs.includes(ORDER[i+1]));open(ORDER[i+1])}else G.scr='home'}
 else if(id==='skins'){if(G.scr==='result')A.stop(.2),G.run=null;G.scr='skins'}else if(id==='set')G.scr='set';else if(id==='info')G.scr='info';else if(id==='cal')A.wake(),A.loadKit().then(calStart);else if(id==='calre')calStart();else if(id==='calskip'){save.cal=1;store();const f=G.after;f&&f()}
 else if(id==='calok'){const f=G.after;if(f)f();else G.scr='set'}else if(id==='off-'||id==='off+'){save.off=Math.round((save.off+(id==='off+'?.005:-.005))*1000)/1000;store()}}
function doPause(){if(G.scr==='boss'){bossPause();return}if(G.scr==='play'&&G.run&&!G.run.over&&!G.run.done){G.scr='pause';A.stop(.08)}}
// ---------- input: any finger, mouse, space bar ----------
const hitB=(x,y)=>{for(let i=G.btns.length-1;i>=0;i--){const b=G.btns[i],yy=y+(b.scroll?G.scroll:0);if(x>=b.x&&x<=b.x+b.w&&yy>=b.y-4&&yy<=b.y+b.h+4)return b}return null};
const drag={id:null};
function down(e){e.preventDefault&&e.preventDefault();A.ctx&&A.wake();const x=e.clientX,y=e.clientY,p=stamp(e),b=hitB(x,y);if(G.scr==='play'){if(b&&b.id==='pause'){doPause();return}tapAt(p);return}
 if(G.scr==='boss'){if(b&&b.id==='pause')doPause();else bossTap(p);return}
 if(G.scr==='cal'&&!b){calTap(p);return}if(G.scr==='result'&&G.t-G.resT<.45||G.scr==='fail'&&G.t-G.run.over<1)return;Object.assign(drag,{id:e.pointerId,x,y,s:G.scroll,mv:0});G.press=b&&!b.dis?b.id:null}
function move(e){if(drag.id!==e.pointerId)return;const d=e.clientY-drag.y;if(Math.abs(d)>9)drag.mv=1;if(drag.mv&&SCROLL[G.scr]&&G.maxScroll>0){G.scroll=Math.max(0,Math.min(G.maxScroll,drag.s-d));G.press=null}}
function up(e){if(drag.id!==e.pointerId)return;drag.id=null;const sx=e.clientX-drag.x;if(G.scr==='home'&&Math.abs(sx)>70&&Math.abs(sx)>Math.abs(e.clientY-drag.y)*1.6){G.press=null;setZone(save.zone+(sx<0?1:-1));return}const b=hitB(e.clientX,e.clientY),p=G.press;G.press=null;if(p&&b&&b.id===p&&!b.dis){A.wake();act(p)}}
const stamp=e=>{const n=performance.now(),s=e.timeStamp;return s>0&&s<=n+2&&n-s<250?s:n};
cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{if(drag.id===e.pointerId){drag.id=null;G.press=null}});
for(const k of['contextmenu','dblclick','gesturestart','selectstart'])document.addEventListener(k,e=>e.preventDefault());for(const k of['touchstart','touchmove'])document.addEventListener(k,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
addEventListener('wheel',e=>{if(SCROLL[G.scr])G.scroll=Math.max(0,Math.min(G.maxScroll,G.scroll+e.deltaY))},{passive:true});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/^F\d+$/.test(e.key))return;if(e.key==='Escape'){if(G.scr==='play'||G.scr==='boss')doPause();else if(G.scr==='pause')act('resume');else if(G.scr!=='home'&&hasB('back'))act('back');return}if(e.key==='Tab'||e.repeat)return;if(G.scr==='play'){e.preventDefault();tapAt(stamp(e))}else if(G.scr==='boss'){e.preventDefault();bossTap(stamp(e))}else if(G.scr==='cal'&&!G.cal.done){e.preventDefault();calTap(stamp(e))}else if(e.key===' '||e.key==='Enter'){e.preventDefault();const d={song:'go',pause:'resume',fail:'cont',result:G.run&&G.run.auto?'go2':'next',cal:'calok'}[G.scr];if(d&&hasB(d)&&!(G.scr==='result'&&G.t-G.resT<.6))act(d)}else if(G.scr==='home'&&/^[1-4]$/.test(e.key))open(ZONES[save.zone].songs[+e.key-1])});
const hasB=id=>G.btns.some(b=>b.id===id&&!b.dis);
addEventListener('resize',size);document.addEventListener('visibilitychange',()=>{if(document.hidden){doPause();if(G.scr==='song'||G.scr==='make')A.stop();if(window.speechSynthesis)speechSynthesis.cancel()}});addEventListener('blur',()=>{if(G.scr==='play'||G.scr==='boss')doPause()});
// ---------- frame ----------
let last=0;function frame(p){const dt=Math.min(.05,Math.max(.001,(p-last)/1000||.016));if(last&&!document.hidden){const d=p-last;if(d<200)G.ms=(G.ms||16)*.985+d*.015;if(!G.slow&&G.t>4&&G.ms>27)G.slow=1}last=p;G.t+=dt;size();cx.setTransform(DPR,0,0,DPR,0,0);G.btns=[];for(const f of G.fx)f.t+=dt;G.fx=G.fx.filter(f=>f.t<f.L);if(A.ctx)A.clock(p);
 const s=G.scr;if(s==='song'){detail();if(A.playing&&G.pvEnd&&A.ctx.currentTime-A.startAt>G.pvEnd){preview(G.sel)}}else if(SCR[s])SCR[s](p,dt);else if(s==='set')settings();else if(s==='info')info();else if(s==='cal')calib(p);else if(G.run){drawPlay(p,dt);if(s==='pause')pause();else if(s==='fail')fail();else if(s==='result')result()}
 for(const f of G.fx)if(f.k==='c'){f.x+=f.vx*dt;f.y+=f.vy*dt;cx.save();cx.translate(f.x,f.y);cx.rotate(f.r+f.t*4);cx.fillStyle=f.c;cx.fillRect(-5,-3,10,6);cx.restore()}
 toast()}
function loop(p){try{frame(p)}catch(e){if(!G.crash)console.error(e);G.crash=1}requestAnimationFrame(loop)}
// 화면을 여는 일은 다른 파일(plus.js, games.js, kids.js)까지 다 읽은 뒤에 해요
function boot(){size();if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('900 20px GT','가'),document.fonts.load('600 20px GB','가')]).catch(()=>{});requestAnimationFrame(loop)}
