'use strict';
// 게코와 불씨: 리듬 세계지도, 대장 대결, 꾸미기 가게, 오늘의 도전, 업적, 콤보 무대
const SCR={},ACT={},BACK={},SCROLL={home:1,shop:1,ach:1,make:1,kids:1,labs:1};
const ROADS={'':{n:'보통 길',s:''},fast:{n:'빠른 길',s:'1.2배 빠르게'},ghost:{n:'사라지는 돌',s:'귀로 들어요'},fog:{n:'안개 길',s:'앞이 안 보여요'}};
const ZONES=[
 {n:'소리 마을',th:'ode',songs:['ode','neon','elise','canon'],boss:'둥둥 북대장',say:'내 북소리를 따라 할 수 있겠어?',gift:['hat',8]},
 {n:'바람 들판',th:'spring',songs:['spring','arirang','gugak','turk'],boss:'깜빡 도깨비',say:'금 나와라 뚝딱! 장단 맞춰 볼까?',gift:['hat',9]},
 {n:'불꽃 협곡',th:'rock',songs:['rock','carmen','fifth','king'],boss:'우르릉 바위왕',say:'쉬는 박자까지 맞혀야 이긴다!',gift:['hat',10]},
 {n:'별빛 하늘',th:'space',songs:['jazz','hero','space','robot'],boss:'은하수 용',say:'가장 어려운 리듬을 보여 주지!',gift:['hat',11]}];
const ORDER=ZONES.flatMap(z=>z.songs);
// ---------- 꾸미기: 음표 조각으로 사거나 대장을 이기면 받아요 ----------
const FLAMES=[{n:'주황 불씨',c:['#ff6a2b','#ffb02e','#ffe680','#b5361a'],p:0},{n:'파란 불씨',c:['#3d8bff','#7cc4ff','#e3f5ff','#1f4fa8'],p:40},{n:'초록 불씨',c:['#2fb765','#93e07a','#f1ffc9','#1c7343'],p:40},{n:'분홍 불씨',c:['#ff5f9e','#ffa6c9','#fff0f6','#b02462'],p:50},{n:'보라 달빛',c:['#8a5cf0','#c3a4ff','#fdf3ff','#4f2ba6'],p:80},{n:'무지개 불씨',c:['#ff6a2b','#ffb02e','#ffe680','#b5361a'],rain:1,p:150}];
const ITEMS={
 hat:[{n:'없음',p:0},{n:'파티 모자',p:30},{n:'밀짚모자',p:40},{n:'새싹 핀',p:20},{n:'요리사 모자',p:60},{n:'야구 모자',p:60},{n:'마법사 모자',p:100},{n:'꽃 화관',p:90},{n:'헤드폰',p:-1},{n:'도깨비 뿔',p:-2},{n:'바위 투구',p:-3},{n:'별 왕관',p:-4}],
 eye:[{n:'없음',p:0},{n:'동그란 안경',p:30},{n:'선글라스',p:60},{n:'별 안경',p:90},{n:'하트 안경',p:90},{n:'해적 안대',p:70}],
 tail:[{n:'없음',p:0},{n:'빨간 리본',p:30},{n:'금방울',p:40},{n:'꽃 장식',p:50},{n:'음표 장식',p:70},{n:'별똥별',p:110}],
 fl:FLAMES};
const TABS=[['skin','게코 색'],['hat','모자'],['eye','안경'],['tail','꼬리'],['fl','불씨']];
const eul=w=>w+((w.charCodeAt(w.length-1)-44032)%28?'을':'를');
const owns=(k,i)=>i===0||!!save.own[k+i];
function poly(c,p){c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.closePath()}
function fs(c,f,l,w=.05){if(f){c.fillStyle=f;c.fill()}if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke()}}
const GLOW={};function glow(c,x,y,r,col,a=1){let g=GLOW[col];if(!g){g=GLOW[col]=mk(128,128);const q=g.getContext('2d'),k=q.createRadialGradient(64,64,4,64,64,64),h=col[0]==='#'?a2=>rgba(col,a2):a2=>col;k.addColorStop(0,h(.85));k.addColorStop(.35,h(.35));k.addColorStop(1,rgba(col,0));q.fillStyle=k;q.fillRect(0,0,128,128)}const o=c.globalAlpha;c.globalAlpha=o*a;c.drawImage(g,x-r,y-r,r*2,r*2);c.globalAlpha=o}
let SHD=null;function groundShadow(c,x,y,r){if(!SHD){SHD=mk(128,64);const q=SHD.getContext('2d');q.scale(1,.5);const g=q.createRadialGradient(64,64,6,64,64,62);g.addColorStop(0,'rgba(20,25,50,.42)');g.addColorStop(1,'rgba(20,25,50,0)');q.fillStyle=g;q.fillRect(0,0,128,128)}c.drawImage(SHD,x-r,y-r*.32,r*2,r*.64)}
function dress(c,w,t){const K='#3a2a22';c.lineJoin=c.lineCap='round';
 switch(w.eye){
  case 1:for(const k of[-1,1]){circ(c,k*.53,-.24,.38);fs(c,'rgba(200,235,255,.22)','#4a3428',.075)}c.beginPath();c.moveTo(-.16,-.27);c.quadraticCurveTo(0,-.36,.16,-.27);fs(c,0,'#4a3428',.075);break;
  case 2:for(const k of[-1,1]){rr(c,k*.53-.4,-.5,.8,.52,.2);const g=c.createLinearGradient(0,-.5,0,.02);g.addColorStop(0,'#1c2333');g.addColorStop(1,'#5b6f9c');fs(c,g,'#10141f',.06);c.beginPath();c.moveTo(k*.53-.26,-.4);c.lineTo(k*.53-.06,-.4);fs(c,0,'rgba(255,255,255,.7)',.06)}c.beginPath();c.moveTo(-.16,-.36);c.lineTo(.16,-.36);fs(c,0,'#10141f',.09);break;
  case 3:for(const k of[-1,1]){star(c,k*.53,-.24,.52,.55);fs(c,'rgba(255,214,64,.55)','#d98e00',.075)}c.beginPath();c.moveTo(-.12,-.28);c.lineTo(.12,-.28);fs(c,0,'#d98e00',.075);break;
  case 4:for(const k of[-1,1]){const x=k*.53;c.beginPath();c.moveTo(x,.16);c.bezierCurveTo(x-.62,-.16,x-.4,-.68,x,-.42);c.bezierCurveTo(x+.4,-.68,x+.62,-.16,x,.16);fs(c,'rgba(255,95,145,.5)','#c92a62',.075)}break;
  case 5:c.beginPath();c.moveTo(-.98,-.46);c.lineTo(.95,-.02);fs(c,0,'#1d1f2b',.07);c.beginPath();c.ellipse(.53,-.22,.37,.34,.1,0,TAU);fs(c,'#262a3a','#10121a',.05);text(c,'☠',.53,-.2,.42,'#f3f5fb',{al:'center',bl:'middle'});break}
 switch(w.hat){
  case 1:poly(c,[[-.4,-.82],[0,-1.75],[.4,-.82]]);fs(c,'#ff5f8f','#a82a58');for(let i=0;i<3;i++){c.beginPath();c.moveTo(-.3+i*.09,-1.02-i*.24);c.lineTo(.36-i*.12,-.92-i*.26);fs(c,0,['#ffd34d','#7fe0ff','#ffffff'][i],.09)}glow(c,0,-1.76,.35,'#ffe98a',.9);circ(c,0,-1.76,.13);fs(c,'#ffe14d','#c98e00',.04);break;
  case 2:c.beginPath();c.ellipse(0,-.8,1.05,.24,0,0,TAU);fs(c,'#f0c869','#a4752a');c.beginPath();c.moveTo(-.56,-.84);c.bezierCurveTo(-.52,-1.5,.52,-1.5,.56,-.84);c.quadraticCurveTo(0,-.68,-.56,-.84);fs(c,'#f7d983','#a4752a');c.beginPath();c.moveTo(-.55,-.95);c.quadraticCurveTo(0,-.78,.55,-.95);fs(c,0,'#d9483b',.14);break;
  case 3:c.beginPath();c.moveTo(0,-.88);c.quadraticCurveTo(.02,-1.15,-.02,-1.3);fs(c,0,'#3f8f2f',.08);for(const k of[-1,1]){c.beginPath();c.moveTo(0,-1.28);c.quadraticCurveTo(k*.2,-1.72,k*.52,-1.5);c.quadraticCurveTo(k*.4,-1.2,0,-1.28);fs(c,'#7fd957','#3f8f2f',.045)}break;
  case 4:for(const[a,b,r]of[[-.42,-1.42,.33],[.42,-1.42,.33],[0,-1.58,.4]]){circ(c,a,b,r);fs(c,'#ffffff','#b9c2d2')}rr(c,-.5,-1.32,1,.52,.1);fs(c,'#ffffff','#b9c2d2');for(const a of[-.22,0,.22]){c.beginPath();c.moveTo(a,-1.26);c.lineTo(a,-1.0);fs(c,0,'#dbe2ee',.04)}break;
  case 5:c.beginPath();c.moveTo(-.66,-.78);c.bezierCurveTo(-.66,-1.52,.66,-1.52,.66,-.78);c.quadraticCurveTo(0,-.92,-.66,-.78);fs(c,'#2f7de0','#173f86');c.beginPath();c.moveTo(.1,-.86);c.quadraticCurveTo(.9,-.98,1.18,-.7);c.quadraticCurveTo(.7,-.72,.1,-.78);fs(c,'#1d5bb5','#173f86');star(c,-.02,-1.1,.17);fs(c,'#ffd34d');break;
  case 6:c.beginPath();c.ellipse(0,-.8,.95,.2,0,0,TAU);fs(c,'#5b3fb5','#2d1b6b');c.beginPath();c.moveTo(-.55,-.84);c.quadraticCurveTo(-.2,-1.4,.28,-1.95);c.quadraticCurveTo(.34,-1.3,.55,-.84);c.quadraticCurveTo(0,-.7,-.55,-.84);fs(c,'#7354d6','#2d1b6b');for(const[a,b,r]of[[-.18,-1.05,.09],[.2,-1.25,.11],[.12,-1.62,.07]]){star(c,a,b,r);fs(c,'#ffe14d')}break;
  case 7:for(let i=0;i<7;i++){const a=-2.62+i*.348,x=Math.cos(a)*.84,y=-.32+Math.sin(a)*.62;for(let j=0;j<5;j++){circ(c,x+Math.cos(j*TAU/5)*.1,y+Math.sin(j*TAU/5)*.1,.085);fs(c,['#ff8fb5','#fff3a3','#b7a0ff'][i%3])}circ(c,x,y,.06);fs(c,'#ffb51f')}break;
  case 8:c.beginPath();c.arc(0,-.28,.98,Math.PI*1.08,Math.PI*1.92);fs(c,0,'#252a3b',.15);for(const k of[-1,1]){rr(c,k*1.0-.17,-.6,.34,.66,.15);fs(c,k<0?'#ff5f8f':'#38c0ff','#252a3b',.06)}break;
  case 9:for(const k of[-1,1]){c.beginPath();c.moveTo(k*.2,-.86);c.quadraticCurveTo(k*.24,-1.35,k*.52,-1.6);c.quadraticCurveTo(k*.62,-1.2,k*.52,-.8);c.closePath();fs(c,'#ffcf4a','#a56b00');for(let i=0;i<2;i++){c.beginPath();c.moveTo(k*.25,-1.02-i*.2);c.lineTo(k*.54,-.98-i*.22);fs(c,0,'#d98e1c',.05)}}break;
  case 10:c.beginPath();c.moveTo(-.86,-.62);c.bezierCurveTo(-.8,-1.42,.8,-1.42,.86,-.62);c.quadraticCurveTo(0,-.98,-.86,-.62);fs(c,'#8b93a5','#474e60');poly(c,[[-.2,-1.12],[0,-1.75],[.2,-1.12]]);fs(c,'#b9c0cf','#474e60');c.beginPath();c.moveTo(-.5,-.98);c.lineTo(-.34,-1.16);c.moveTo(.4,-.92);c.lineTo(.56,-1.08);fs(c,0,'#5d6578',.05);circ(c,0,-1.0,.1);fs(c,'#ff6a2b','#8f2b10',.04);break;
  case 11:glow(c,0,-1.2,1,'#ffe27a',.55+.15*Math.sin(t*4));poly(c,[[-.58,-.76],[-.66,-1.38],[-.3,-1.08],[0,-1.6],[.3,-1.08],[.66,-1.38],[.58,-.76]]);fs(c,'#ffd23d','#b47700');for(const[a,b,q]of[[0,-1.0,'#ff5f8f'],[-.36,-.96,'#38c0ff'],[.36,-.96,'#5fd97a']]){circ(c,a,b,.08);fs(c,q,'#fff',.03)}star(c,0,-1.66,.15);fs(c,'#fff6cf','#b47700',.03);break}}
function charm(c,k,x,y,r,t){c.save();c.translate(x,y);c.scale(r*1.5,r*1.5);c.rotate(Math.sin(t*4)*.18);c.lineJoin='round';
 if(k===1){for(const s of[-1,1]){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*.6,-.95,s*1.1,-.5);c.quadraticCurveTo(s*1.1,.6,0,0);fs(c,'#ff4f64','#a81f36',.12)}circ(c,0,0,.26);fs(c,'#ff7a8a','#a81f36',.1)}
 else if(k===2){circ(c,0,.35,.72);fs(c,'#ffd34d','#a87200',.12);c.beginPath();c.moveTo(-.68,.4);c.lineTo(.68,.4);fs(c,0,'#a87200',.1);circ(c,0,.72,.14);fs(c,'#7a4a00');circ(c,-.25,.08,.15);fs(c,'rgba(255,255,255,.8)')}
 else if(k===3){for(let j=0;j<6;j++){circ(c,Math.cos(j*TAU/6)*.55,Math.sin(j*TAU/6)*.55,.42);fs(c,'#ff9ac4','#d4568c',.06)}circ(c,0,0,.36);fs(c,'#ffd34d','#c98e00',.06)}
 else if(k===4){circ(c,0,0,.95);fs(c,'#fff','#5b3fb5',.12);glyph(c,.5,0,.1,.75,'#5b3fb5')}
 else if(k===5){glow(c,0,0,2.4,'#ffe27a',.8);star(c,0,0,1);fs(c,'#ffe14d','#c98e00',.1)}
 c.restore()}
// ---------- 콤보 무대: 콤보가 쌓이면 불빛과 소리 막대가 음악에 맞춰 살아나요 ----------
let stK=0;
function stage(run,dt){if(save.calm)return;const lv=run.kid?.8:run.combo>=50?3:run.combo>=25?2:run.combo>=10?1:0;stK+=(lv-stK)*(1-Math.exp(-dt*(lv<stK?5:1.6)));if(stK<.04)return;const T=TH[run.id],F=A.freq;if(A.an&&A.playing)A.an.getByteFrequencyData(F);else if(F)F.fill(0);if(!F)return;
 let bs=0;for(let i=1;i<5;i++)bs+=F[i];bs=bs/4/255;const k=Math.min(1,stK);cx.save();
 // 소리 막대
 const n=land?34:20,w=W/n;for(let i=0;i<n;i++){const j=Math.abs(i-n/2+.5),v=F[2+Math.floor(j*2.1)]/255,h=(.03+v*v*.34)*H*k;cx.fillStyle=rgba(i%2?T.ac:T.ink,.2);rr(cx,i*w+w*.14,H-h,w*.72,h+10,w*.25);cx.fill()}
 // 무대 조명
 if(stK>1&&!G.slow){const m=Math.min(1,stK-1);cx.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const a=Math.sin(G.t*(.7+i*.17)+i*1.9)*.5,x=W*(.14+i*.24),l=H*1.25,cw=.09,g=cx.createLinearGradient(x,0,x+Math.sin(a)*l,l);g.addColorStop(0,rgba(['#ffb347','#ff6fa8','#6fb8ff','#8fe27a'][i],(.15+bs*.17)*m));g.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=g;cx.beginPath();cx.moveTo(x-6,-10);cx.lineTo(x+Math.sin(a-cw)*l,Math.cos(a-cw)*l);cx.lineTo(x+Math.sin(a+cw)*l,Math.cos(a+cw)*l);cx.lineTo(x+6,-10);cx.fill()}cx.globalCompositeOperation='source-over'}
 // 불꽃 무대: 떠오르는 불티
 if(stK>2){const m=Math.min(1,stK-2);for(let i=0;i<16;i++){const u=(G.t*(.16+i%5*.04)+i*.137)%1,x=W*((i*.381)%1)+Math.sin(G.t*2+i)*14;glow(cx,x,H*(1.02-u*.9),mn*.022*(1-u*.6),i%2?'#ffb02e':'#ff6a2b',m*(1-u))}}
 cx.restore()}
function mist(){const g=cx.createLinearGradient(W*.42,0,W*.85,0),c=TH[G.run.id].sky[2];g.addColorStop(0,rgba(c,0));g.addColorStop(.55,rgba(c,.6));g.addColorStop(1,rgba(c,.85));cx.fillStyle=g;cx.fillRect(0,0,W,H)}
// ---------- 음표 조각, 알림 ----------
const toasts=[];function pop(s,ic='🎵'){toasts.push({s,ic,t:G.t})}
function toast(){const q=toasts[0];if(!q)return;if(q.on===undefined)q.on=G.t;const a=G.t-q.on;if(a>2.6){toasts.shift();return}const k=Math.min(1,a*5,(2.6-a)*5),f=Math.max(15,Math.min(20,mn*.034));cx.font=F_(900,f);const w=Math.min(W*.92,cx.measureText(q.s).width+f*3.6),y=-f*3+k*(f*3+Math.max(10,H*.02));panel((W-w)/2,y,w,f*2.3,f*1.1,.98);text(cx,q.ic,(W-w)/2+f*.8,y+f*1.2,f*1.1,INK,{bl:'middle'});text(cx,q.s,(W-w)/2+f*2.4,y+f*1.2,f,INK,{w:900,bl:'middle',max:w-f*3})}
function coin(n){save.coin=(save.coin||0)+n;return n}
const bump=(k,n=1)=>save.cnt[k]=(save.cnt[k]||0)+n;
const clears=()=>ORDER.filter(s=>save.rec[s]).length,bossN=()=>Object.keys(save.boss).length,roadN=()=>Object.values(save.mods).reduce((a,m)=>a+Object.keys(m).length,0);
function songDone(run,s){run.coin=coin(4+s*4+(run.d==='n'?3:run.d==='h'?6:0)+(run.mod?6:0));if(run.mod)(save.mods[run.id]=save.mods[run.id]||{})[run.mod]=1;bump('song');save.cnt.combo=Math.max(save.cnt.combo||0,run.best);did('song',{id:run.id,s,mod:run.mod,combo:run.best,d:run.d})}
function mineDone(run,s){run.coin=coin(4+s*2);did('make',{})}
// ---------- 업적 ----------
const ACH=[
 ['first','첫 발자국','곡 하나를 끝까지 가기',()=>clears()>=1,10],['four','마을 여행자','서로 다른 곡 4개 깨기',()=>clears()>=4,20],['ten','리듬 모험가','서로 다른 곡 10개 깨기',()=>clears()>=10,40],['all','세계 일주','모든 곡 깨기',()=>clears()>=ORDER.length,100],
 ['c30','콤보 불꽃','30콤보 이어 가기',()=>(save.cnt.combo||0)>=30,20],['c100','멈추지 않는 박자','100콤보 이어 가기',()=>(save.cnt.combo||0)>=100,50],
 ['perf','딱! 딱! 딱!','한 곡을 모두 딱!으로',()=>Object.values(save.rec).some(r=>Object.values(r).some(q=>q.w)),60],['hard','어려움 도전자','어려움에서 별 3개',()=>Object.values(save.rec).some(r=>r.h&&r.h.s===3),50],
 ['s30','별 모으기','별 30개 모으기',()=>stars()>=30,30],['s80','별 부자','별 80개 모으기',()=>stars()>=80,80],
 ['b1','첫 승리','대장 한 명 이기기',()=>bossN()>=1,30],['b4','네 대장의 친구','대장 네 명 모두 이기기',()=>bossN()>=4,100],
 ['road','길 탐험가','특별한 길 3번 깨기',()=>roadN()>=3,30],['road12','길 박사','특별한 길 12번 깨기',()=>roadN()>=12,80],
 ['echo','메아리 귀','따라 치기에서 별 3개',()=>(save.cnt.echo3||0)>=1,30],['pick','음표 탐정','음표 고르기 만점',()=>(save.cnt.pick3||0)>=1,30],
 ['make','꼬마 작곡가','내가 만든 리듬으로 달리기',()=>(save.cnt.make||0)>=1,30],['quiz','음악 박사','음악 퀴즈 50문제 맞히기',()=>(save.cnt.quiz||0)>=50,60],
 ['shop','멋쟁이 게코','꾸미기 5개 모으기',()=>Object.keys(save.own).length>=5,30],['day7','꾸준한 연습','오늘의 도전을 7일 끝내기',()=>(save.days||0)>=7,100]];
function did(ev,o){if(ev==='make')bump('make');dayCheck(ev,o||{});for(const[id,n,,f,c]of ACH)if(!save.ach[id]&&f()){save.ach[id]=1;coin(c);pop(`업적 '${n}' 달성! 음표 조각 +${c}`,'🏅')}store()}
// ---------- 오늘의 도전: 날마다 세 가지 ----------
const today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
function missions(){const n=today(),R=rng(n),pk=a=>a[Math.floor(R()*a.length)],s1=pk(ORDER),s2=pk(ORDER.filter(s=>s!==s1)),rd=pk(['fast','ghost','fog']),mini=pk([['echo','따라 치기 한 판 하기'],['pick','음표 고르기 한 판 하기'],['quiz','음악 퀴즈 한 판 하기'],['make','리듬을 만들어 달려 보기']]);const d=clears()>=6?'n':'e';
 return[{e:'song',id:s1,d,t:`'${song(s1).name}' ${DIFF[d].n}에서 별 2개`,ok:o=>o.id===s1&&(o.d===d||o.d==='h'||(o.d==='n'))&&o.s>=2},R()<.5?{e:'song',id:s2,mod:rd,t:`'${song(s2).name}' ${ROADS[rd].n} 가기`,ok:o=>o.id===s2&&o.mod===rd}:{e:'song',id:s2,t:`'${song(s2).name}'에서 ${clears()>=6?40:20}콤보`,ok:o=>o.id===s2&&o.combo>=(clears()>=6?40:20)},{e:mini[0],t:mini[1],ok:()=>1}]}
function dayState(){const n=today();if(save.day.n!==n)save.day={n,ok:[0,0,0],all:0};return save.day}
function dayCheck(ev,o){const D=dayState();missions().forEach((m,i)=>{if(!D.ok[i]&&m.e===ev&&m.ok(o)){D.ok[i]=1;coin(15);pop('오늘의 도전 성공! 음표 조각 +15','📅')}});if(!D.all&&D.ok.every(v=>v)){D.all=1;save.days=(save.days||0)+1;coin(30);pop('오늘 도전을 모두 끝냈어요! +30','🎉')}}
// ---------- 공통 화면 조각 ----------
function pill(xr,y,h,ic,s){cx.font=F_(900,h*.42);const w=cx.measureText(s).width+h*1.35;panel(xr-w,y,w,h,h*.4);if(ic==='star'){star(cx,xr-w+h*.52,y+h*.5,h*.26);cx.fillStyle='#ffb81f';cx.fill()}else{circ(cx,xr-w+h*.52,y+h*.5,h*.28);cx.fillStyle='#8a5cf0';cx.fill();glyph(cx,.5,xr-w+h*.5,y+h*.52,h*.24,'#fff')}text(cx,s,xr-w+h*.92,y+h*.52,h*.42,INK,{w:900,bl:'middle'});return w}
function head(t,sky='hero',shift=14){drawBG(cx,getBG(sky),G.t*shift,0,W,H);const[p,b]=backBtn(),T=TH[sky];const pw=pill(W-p,p+3,b*.86,'coin',String(save.coin||0));text(cx,t,p+b+14,p+b*.5,Math.min(b*.52,W*.06),T.ink,{w:900,bl:'middle',st:6,max:W-p*3-b-14-pw});return[p,b,p*2+b]}
function sc(top,tot){G.maxScroll=Math.max(0,tot-H);G.scroll=Math.max(0,Math.min(G.maxScroll,G.scroll));cx.save();cx.beginPath();cx.rect(0,top,W,H-top);cx.clip();cx.translate(0,-G.scroll)}
const goto=s=>{G.scr=s;G.scroll=0};
// ---------- 리듬 세계지도 ----------
function setZone(z){z=Math.max(0,Math.min(ZONES.length-1,z));if(z!==save.zone){save.zone=z;G.zt=G.t;G.zoneBG=0;store()}}
const bossOpen=z=>!!save.boss[z]||ZONES[z].songs.filter(s=>save.rec[s]).length>=3;
SCR.home=()=>{const zi=save.zone=Math.max(0,Math.min(3,save.zone|0)),Z=ZONES[zi],T=TH[Z.th];drawBG(cx,getBG(Z.th),G.t*10,0,W,H);if(!save.calm)bits(cx,Z.th,G.t,W,H,G.t*10,8);
 const pad=Math.max(12,mn*.028),bs=Math.max(44,Math.min(56,mn*.105)),hd=land?Math.max(66,H*.145):bs*2+pad*1.6;
 // 제목과 오른쪽 위 버튼
 const ts=land?Math.min(hd*.5,W*.042,52):Math.min(W*.095,46),ty=land?pad+hd*.27:pad+bs*1.55;text(cx,'게코와 불씨',pad+4,ty,ts,'#14305e',{w:900,bl:'middle',st:ts*.18});cx.font=F_(900,ts);const tw=cx.measureText('게코와 불씨').width;if(land)text(cx,'시우의 리듬 모험',pad+6,ty+ts*.92,ts*.38,'#24508f',{w:900,bl:'middle',st:4});else text(cx,'시우의 리듬 모험',pad+tw+14,ty+ts*.12,ts*.36,'#24508f',{w:900,bl:'middle',st:4});
 G.pg=land?[pad+tw+24,pad+3]:[pad,pad+3];
 let xr=W-pad;btn('set',xr-bs,pad,bs,bs*.92,'',{r:bs*.34,draw:(x,y,w,h)=>gear(x+w/2,y+h/2,w*.26)});xr-=bs+pad*.7;xr-=pill(xr,pad,bs*.86,'coin',String(save.coin||0))+pad*.7;pill(xr,pad,bs*.86,'star',`${stars()}/${ORDER.length*9}`);
 // 구역 고르기
 const zy=hd+pad*.6,zh=Math.max(40,Math.min(52,H*.075)),zg=pad*.5,zw=(Math.min(W,1160)-pad*2-zg*3)/4,zx=(W-(zw*4+zg*3))/2;ZONES.forEach((z,i)=>{const on=i===zi,K=TH[z.th];btn('zone:'+i,zx+i*(zw+zg),zy,zw,zh,'',{col:on?K.ac:'#ffffff',edge:on?mix(K.ac,'#26324a',.35):0,r:zh*.4,draw:(x,y,w,h)=>{const m=W>560?Math.min(h*.42,20):Math.min(h*.32,w*.19);text(cx,z.n,x+w/2,y+h*.5,m,on?'#fff':K.ink,{w:900,al:'center',bl:'middle',max:w*.9})}})});
 // 아래 메뉴
 const dk=Math.max(62,Math.min(84,H*.115)),dy=H-dk-pad,D=[['kids','🧸','동생 놀이','#ffe3ef','#8a2f57'],['labs','🎼','리듬 놀이터','#e3f0ff','#1d4a86'],['daily','📅','오늘의 도전','#fff1c2','#7a5200'],['shop','🎩','꾸미기 가게','#ece4ff','#4f2ba6'],['ach','🏅','업적','#e0f7e6','#1c6a40'],...(window.PGLink&&PGLink.ready?[['link','🤝','친구와 대결','#ffe6d1','#8a3d0c']]:[])],dg=pad*.5,dn=D.length,dw=(Math.min(W,1160)-pad*2-dg*(dn-1))/dn,dx=(W-(dw*dn+dg*(dn-1)))/2;
 const left=dayState().ok.filter(v=>!v).length;
 D.forEach(([id,ic,n,c,k],i)=>btn(id,dx+i*(dw+dg),dy,dw,dk,'',{col:c,r:dk*.26,draw:(x,y,w,h)=>{const row=w>h*1.9;if(row){text(cx,ic,x+h*.52,y+h*.5,h*.42,k,{al:'center',bl:'middle'});text(cx,n,x+h*.92,y+h*.5,Math.min(h*.27,21),k,{w:900,bl:'middle',max:w-h*1.05})}else{text(cx,ic,x+w/2,y+h*.36,h*.36,k,{al:'center',bl:'middle'});text(cx,n,x+w/2,y+h*.76,Math.min(h*.2,16),k,{w:900,al:'center',bl:'middle',max:w*.92})}if(id==='daily'&&left){circ(cx,x+w-10,y+8,12);cx.fillStyle='#e8364f';cx.fill();text(cx,String(left),x+w-10,y+8.5,14,'#fff',{w:900,al:'center',bl:'middle'})}}}));
 // 지도: 길과 섬
 const x0=Math.max(pad,(W-1160)/2),mw=W-2*x0,y0=zy+zh+pad*1.1,mh=dy-y0-pad*.9,ease=1-Math.pow(1-Math.min(1,(G.t-(G.zt||-9))*2.6),3);
 const P=land?[[.13,.66],[.34,.3],[.55,.68],[.74,.28],[.9,.68]]:[[.25,.13],[.73,.27],[.27,.47],[.73,.63],[.4,.87]];const pt=k=>[x0+P[k][0]*mw,y0+P[k][1]*mh+(1-ease)*30*(k%2?1:-1)];
 const iw=land?Math.min(mw*.2,mh*.62,215):Math.min(mw*.46,mh*.3),ih=land?Math.min(iw*.74,mh*.44):Math.min(iw*.7,mh*.195);
 cx.globalAlpha=ease;cx.lineCap='round';for(const[c,w,ds]of[[rgba(T.ink,.22),mn*.036,0],['#fff7e2',mn*.026,0],[T.edge,mn*.006,1]]){cx.strokeStyle=c;cx.lineWidth=w;cx.setLineDash(ds?[mn*.012,mn*.016]:[]);cx.beginPath();for(let k=0;k<5;k++){const[x,y]=pt(k);if(!k)cx.moveTo(x,y);else{const[a,b]=pt(k-1);land?cx.bezierCurveTo((a+x)/2,b,(a+x)/2,y,x,y):cx.bezierCurveTo(a,(b+y)/2,x,(b+y)/2,x,y)}}cx.stroke()}cx.setLineDash([]);
 let here=Z.songs.findIndex(s=>!save.rec[s]);if(here<0)here=save.boss[zi]?3:4;
 Z.songs.forEach((id,k)=>{const[mx,my]=pt(k),s=song(id),K=TH[id],x=mx-iw/2,y=my-ih/2;btn('s:'+id,x,y,iw,ih,'',{col:K.sky[2],edge:mix(K.edge,K.ink,.25),r:ih*.2,draw:(x,y,w,h)=>{cx.save();rr(cx,x+3,y+3,w-6,h-8,h*.18);cx.clip();cx.drawImage(thumb(id,Math.round(w),Math.round(h)),x,y,w,h);const g=cx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,rgba(K.sky[2],.94));g.addColorStop(.6,rgba(K.sky[2],.7));g.addColorStop(1,rgba(K.sky[2],.05));cx.fillStyle=g;cx.fillRect(x,y,w,h);cx.restore();
   const f=Math.min(h*.2,w*.115),r=f*.78;circ(cx,x+r+h*.1,y+r+h*.1,r);cx.fillStyle=K.ac;cx.fill();text(cx,String(ORDER.indexOf(id)+1),x+r+h*.1,y+r+h*.11,r*1.1,'#fff',{w:900,al:'center',bl:'middle'});text(cx,s.name,x+r*2+h*.16,y+r+h*.11,f,K.ink,{w:900,bl:'middle',max:w-r*2-h*.26});text(cx,s.les,x+h*.12,y+h*.47,Math.min(f*.76,17),mix(K.ink,'#ffffff',.12),{bl:'middle',max:w*.8});
   const sr=Math.min(h*.062,w*.029);cx.fillStyle='rgba(255,255,255,.86)';rr(cx,x+h*.08,y+h*.68,Math.min(sr*25,w-h*.16),h*.2,h*.1);cx.fill();['e','n','h'].forEach((d,j)=>{const q=rec(id,d),xx=x+h*.12+sr+j*sr*8;for(let i=0;i<3;i++){star(cx,xx+i*sr*2.15,y+h*.78,sr);cx.fillStyle=q&&i<q.s?DIFF[d].col:'rgba(38,50,74,.16)';cx.fill()}});
   const md=Object.keys(save.mods[id]||{}).length;for(let i=0;i<md;i++){const xx=x+w-h*.14-i*h*.13;cx.fillStyle='#2fa86a';cx.beginPath();cx.moveTo(xx,y+h*.36);cx.lineTo(xx+h*.1,y+h*.41);cx.lineTo(xx,y+h*.46);cx.fill();cx.fillRect(xx-1,y+h*.36,2,h*.2)}}})});
 // 대장
 {const[mx,my]=pt(4),op=bossOpen(zi),won=save.boss[zi],bw=iw*(land?.95:1),bh=ih*(land?1.25:1.12);btn('boss:'+zi,mx-bw/2,my-bh/2,bw,bh,'',{col:op?mix(T.ac,'#ffffff',.72):'#dfe4ee',edge:op?T.ac:'#a9b3c6',r:bh*.2,draw:(x,y,w,h)=>{const r=Math.min(h*.27,w*.24);cx.save();if(!op)cx.globalAlpha=.4;bossArt(cx,zi,x+w/2,y+h*.4,r,{t:G.t});cx.restore();text(cx,Z.boss,x+w/2,y+h*.79,Math.min(h*.13,w*.115),INK,{w:900,al:'center',bl:'middle',max:w*.92,st:4});const n=Z.songs.filter(s=>save.rec[s]).length;text(cx,won?'이겼어요! 다시 대결':op?'대결하러 가기!':`곡 ${3-n}개 더 깨면 열려요`,x+w/2,y+h*.92,Math.min(h*.095,w*.08,14),op?'#a8321c':SUB,{w:900,al:'center',bl:'middle',max:w*.92});if(won)text(cx,'👑',x+w*.88,y+h*.12,h*.17,INK,{al:'center',bl:'middle'})}})}
 {const[mx,my]=pt(here),r=Math.min(iw*.17,ih*.27),hop=Math.abs(Math.sin(G.t*3))*r*.25,by=here===4?ih*(land?.62:.56):ih*.5,gx=mx+iw*.42,gy=my-by-r*.45-hop;const an=G.t*2.4;gecko(cx,gx,gy,r,{skin:save.skin,t:G.t,happy:1});flame(cx,gx+Math.cos(an)*r*1.5,gy+Math.sin(an)*r*.35+r*.1,r*.5,{t:G.t})}
 cx.globalAlpha=1};
ACT.zone=b=>setZone(+b);ACT.mod=b=>{G.mod=b};
for(const s of['kids','labs','shop','ach','daily'])ACT[s]=()=>goto(s);
ACT.skins=()=>{A.stop(.2);G.run=null;G.shop='hat';goto('shop')};
ACT.quit=()=>{A.stop(.2);const r=G.run;G.run=null;goto(r&&r.kid?'kids':r&&r.id==='mine'?'make':'home')};
// ---------- 오늘의 도전 화면 ----------
SCR.daily=()=>{const[p,,top]=head('오늘의 도전','ode'),D=dayState(),M=missions(),w=Math.min(720,W-2*p),x=(W-w)/2,h=Math.min(110,(H-top-p*2)/4.4),d=new Date();
 text(cx,`${d.getMonth()+1}월 ${d.getDate()}일 · 지금까지 ${save.days||0}일 완성`,W/2,top+h*.22,Math.min(20,h*.24),TH.ode.ink,{w:900,al:'center',bl:'middle',st:4});
 M.forEach((m,i)=>{const y=top+h*.5+i*(h+p*.6),ok=D.ok[i];btn('go3:'+i,x,y,w,h,'',{col:ok?'#dff5e6':'#ffffff',r:18,dis:ok,draw:(x,y,w,h)=>{circ(cx,x+h*.5,y+h*.48,h*.28);cx.fillStyle=ok?'#2fa86a':'#fff1c2';cx.fill();text(cx,ok?'✓':['🎯','🌟','🎼'][i],x+h*.5,y+h*.5,h*.3,ok?'#fff':INK,{w:900,al:'center',bl:'middle'});text(cx,m.t,x+h,y+h*.38,Math.min(21,h*.24),INK,{w:900,bl:'middle',max:w-h*1.2});text(cx,ok?'성공했어요!':'누르면 바로 가요 · 음표 조각 +15',x+h,y+h*.68,Math.min(15,h*.18),ok?'#1c7a4c':SUB,{bl:'middle',max:w-h*1.2})}})});
 text(cx,D.all?'모두 끝! 내일 새로운 도전이 와요':'셋 다 하면 +30 · 하루 쉬어도 기록은 사라지지 않아요',W/2,top+h*.5+3*(h+p*.6)+h*.25,Math.min(17,h*.2),TH.ode.ink,{al:'center',bl:'middle',st:4,max:W*.94})};
ACT.go3=b=>{const m=missions()[+b];if(m.e==='song'){save.zone=ZONES.findIndex(z=>z.songs.includes(m.id));if(m.d)G.diff=m.d;G.mod=m.mod||'';open(m.id)}else act('lab:'+m.e)};
// ---------- 업적 화면 ----------
SCR.ach=()=>{const[p,,top]=head('업적','hero'),n=ACH.filter(a=>save.ach[a[0]]).length,co=W>1000?3:W>620?2:1,g=p*.7,w=(Math.min(W-2*p,1160)-g*(co-1))/co,x0=(W-(w*co+g*(co-1)))/2,h=Math.max(70,Math.min(88,H*.12));sc(top,top+34+Math.ceil(ACH.length/co)*(h+g)+p);text(cx,`${ACH.length}개 가운데 ${n}개를 모았어요`,W/2,top+14,17,TH.hero.ink,{w:900,al:'center',bl:'middle',st:4});
 ACH.forEach(([id,t,s,,c],i)=>{const x=x0+(i%co)*(w+g),y=top+34+Math.floor(i/co)*(h+g),ok=save.ach[id];panel(x,y,w,h,16,ok?.98:.72);circ(cx,x+h*.5,y+h*.5,h*.32);cx.fillStyle=ok?'#ffd34d':'#d5dbe6';cx.fill();text(cx,ok?'🏅':'?',x+h*.5,y+h*.52,h*.34,'#fff',{w:900,al:'center',bl:'middle'});text(cx,t,x+h,y+h*.35,Math.min(19,h*.25),INK,{w:900,bl:'middle',max:w-h*1.8});text(cx,s,x+h,y+h*.68,Math.min(14.5,h*.19),SUB,{bl:'middle',max:w-h*1.75});text(cx,'+'+c,x+w-14,y+h*.5,16,ok?'#b9c2d2':'#6a45c9',{w:900,al:'right',bl:'middle'})});cx.restore()};
// ---------- 꾸미기 가게 ----------
SCR.shop=()=>{const[p,,top]=head('꾸미기 가게','canon'),tab=G.shop||(G.shop='hat'),Wd=save.wear;
 const lw=land?Math.min(W*.3,330):W-2*p,lh=land?H-top-p:Math.min(H*.23,200),try_=Object.assign({},Wd,G.tryOn||{});panel(p,top,lw,lh,20,.94);const r=Math.min(lw*.25,lh*(land?.17:.3)),gy=top+lh*(land?.45:.56),gx=land?p+lw/2:p+lw*.32;glow(cx,gx,gy,r*2.6,'#ffd9ec',.8);
 {const keep=save.wear;save.wear=try_;const f=[gx+r*1.75,gy+r*.35+Math.sin(G.t*2)*r*.12];tailLink(cx,gx+r*.2,gy+r*.5,f[0],f[1],r*2.4,save.skin,G.t);flame(cx,f[0],f[1],r*.6,{t:G.t});gecko(cx,gx,gy,r,{skin:save.skin,t:G.t,happy:1});save.wear=keep}
 if(land&&lh>380){text(cx,'내 게코',p+lw/2,top+lh*.82,24,INK,{w:900,al:'center',bl:'middle'});text(cx,'곡, 대장, 도전, 퀴즈에서',p+lw/2,top+lh*.88,15,SUB,{al:'center',bl:'middle',max:lw*.9});text(cx,'음표 조각을 모아요',p+lw/2,top+lh*.915,15,SUB,{al:'center',bl:'middle',max:lw*.9})}
 const x0=land?p*2+lw:p,w=W-x0-p,y0=land?top:top+lh+p*.8,th=46,tg=6,tw=(w-tg*4)/5;TABS.forEach(([k,n],i)=>btn('tab:'+k,x0+i*(tw+tg),y0,tw,th,n,{col:tab===k?'#d6408f':'#fff',ink:tab===k?'#fff':INK,size:Math.min(18,tw*.24),r:14}));
 const L=tab==='skin'?SKINS:ITEMS[tab],gt=y0+th+p*.8,co=w>640?4:w>430?3:2+(w>330?1:0),g=p*.6,cw=(w-g*(co-1))/co,ch=Math.max(118,Math.min(cw*.98,(H-gt-p-g*2)/3));sc(gt-8,gt+Math.ceil(L.length/co)*(ch+g)+p);
 L.forEach((it,i)=>{const x=x0+(i%co)*(cw+g),y=gt+Math.floor(i/co)*(ch+g),sk=tab==='skin',ok=sk?stars()>=it.need:owns(tab,i),on=sk?save.skin===i:Wd[tab]===i,can=!ok&&!sk&&it.p>0&&save.coin>=it.p;btn('buy:'+i,x,y,cw,ch,'',{scroll:1,col:on?'#fff1c2':ok?'#ffffff':'#f0f2f7',edge:on?'#e3b23c':0,r:18,draw:(x,y,w,h)=>{const r=Math.min(h*.23,w*.22),none={hat:0,eye:0,tail:0,fl:0};cx.globalAlpha=ok||can?1:.55;if(tab==='fl')flame(cx,x+w/2,y+h*.42,r*1.05,{t:G.t+i,fl:i});else if(tab==='tail'){if(i)charm(cx,i,x+w/2,y+h*.38,r*.5,G.t);else text(cx,'–',x+w/2,y+h*.38,r,SUB,{w:900,al:'center',bl:'middle'})}else gecko(cx,x+w/2,y+h*(tab==='hat'?.47:.42),r*(tab==='hat'?.86:1),{skin:sk?i:save.skin,t:G.t+i,wear:sk?none:Object.assign({},none,{[tab]:i})});cx.globalAlpha=1;
   text(cx,it.n,x+w/2,y+h*.76,Math.min(17,h*.12,w*.12),INK,{w:900,al:'center',bl:'middle',max:w*.92});const lab=on?'하고 있어요':ok?'눌러서 하기':sk?`별 ${it.need}개`:it.p<0?`${ZONES[-it.p-1].n} 대장 선물`:`♪ ${it.p}`;text(cx,lab,x+w/2,y+h*.89,Math.min(14.5,h*.1),on?'#a06c00':ok?'#1c7a4c':can?'#6a45c9':SUB,{w:900,al:'center',bl:'middle',max:w*.92})}})});cx.restore()};
ACT.tab=b=>{G.shop=b;G.scroll=0};
ACT.buy=b=>{const k=G.shop,i=+b;if(k==='skin'){if(stars()>=SKINS[i].need)save.skin=i;else pop(`별을 ${SKINS[i].need-stars()}개 더 모으면 열려요`,'⭐');store();return}const it=ITEMS[k][i];if(owns(k,i))save.wear[k]=save.wear[k]===i?0:i;else if(it.p<0)pop(`${eul(ZONES[-it.p-1].boss)} 이기면 받아요`,'👑');else if(save.coin>=it.p){save.coin-=it.p;save.own[k+i]=1;save.wear[k]=i;A.fan(2);pop(`${eul(it.n)} 얻었어요!`,'🎁');did('shop')}else pop(`음표 조각이 ${it.p-save.coin}개 더 필요해요`);store()};
// ---------- 대장 그림 ----------
function bossArt(c,k,x,y,r,{t=0,hit=0,beat=0,sad=0}={}){groundShadow(c,x,y+r*1.12,r*1.15);c.save();c.translate(x+(hit?Math.sin(t*60)*r*.07*hit:0),y);c.scale(r*(1+beat*.09),r*(1-beat*.07));c.lineJoin=c.lineCap='round';const G2=(a,b,c1,c2)=>{const g=c.createRadialGradient(-.35,-.45,.1,0,0,1.25);g.addColorStop(0,a);g.addColorStop(.6,b);g.addColorStop(1,c1);return g};
 const eyes=(ex,ey,s,col='#2a1a1a')=>{for(const q of[-1,1]){circ(c,q*ex,ey,s);fs(c,'#fff','rgba(30,20,20,.7)',.045);if(sad){c.beginPath();c.moveTo(q*ex-s*.5,ey-s*.3);c.lineTo(q*ex+s*.5,ey+s*.4);c.moveTo(q*ex+s*.5,ey-s*.3);c.lineTo(q*ex-s*.5,ey+s*.4);fs(c,0,col,.07)}else{circ(c,q*ex-s*.12,ey+s*.08,s*.52);fs(c,col);circ(c,q*ex-s*.28,ey-s*.14,s*.18);fs(c,'#fff')}c.beginPath();c.moveTo(q*(ex-s*1.0),ey-s*(sad?1.3:.85));c.lineTo(q*(ex+s*.9),ey-s*(sad?.9:1.4));fs(c,0,col,.1)}};
 if(k===0){ // 북대장
  for(const q of[-1,1]){const a=beat*.9+Math.sin(t*3+q)*.12;c.save();c.translate(q*.98,.05);c.rotate(q*(-.5-a));c.beginPath();c.moveTo(0,0);c.lineTo(q*.12,-.85);fs(c,0,'#a86a35',.13);circ(c,q*.13,-.92,.17);fs(c,'#ffe9c2','#a86a35',.05);c.restore()}
  c.beginPath();c.ellipse(0,.66,.92,.3,0,0,TAU);fs(c,'#8f1f2a','#4d0e16');c.beginPath();c.moveTo(-.92,-.42);c.bezierCurveTo(-1.12,0,-1.1,.4,-.92,.66);c.lineTo(.92,.66);c.bezierCurveTo(1.1,.4,1.12,0,.92,-.42);c.closePath();const g=c.createLinearGradient(-1,0,1,0);g.addColorStop(0,'#ff7d6a');g.addColorStop(.4,'#e23c44');g.addColorStop(1,'#8f1f2a');fs(c,g,'#4d0e16');for(let i=0;i<5;i++){c.beginPath();c.moveTo(-.95+i*.38,-.4);c.lineTo(-.76+i*.38,.66);c.lineTo(-.57+i*.38,-.4);fs(c,0,'rgba(255,220,120,.75)',.04)}
  c.beginPath();c.ellipse(0,-.42,.94,.32,0,0,TAU);const g2=c.createRadialGradient(-.2,-.5,.05,0,-.42,.95);g2.addColorStop(0,'#fffdf2');g2.addColorStop(1,'#ecd3a0');fs(c,g2,'#4d0e16');c.beginPath();c.ellipse(0,-.42,.84,.26,0,0,TAU);fs(c,0,'#ffcf4a',.05);eyes(.34,.08,.22);c.beginPath();if(sad)c.arc(0,.6,.18,Math.PI*1.15,Math.PI*1.85);else c.arc(0,.3,.24,.1,Math.PI-.1);fs(c,sad?0:'#5a0f18','#4d0e16',.06);for(const q of[-1,1]){rr(c,q*.45-.2,.86,.4,.24,.12);fs(c,'#ffcf4a','#a86a00')}}
 else if(k===1){ // 도깨비
  c.save();c.translate(1.02,.2);c.rotate(.35-beat*.8);c.beginPath();c.moveTo(-.09,.5);c.lineTo(-.22,-.8);c.quadraticCurveTo(0,-1.05,.22,-.8);c.lineTo(.09,.5);c.closePath();fs(c,'#b98a4a','#5f3f16');for(const[a,b]of[[-.1,-.7],[.1,-.55],[-.08,-.38],[.08,-.2]]){circ(c,a,b,.055);fs(c,'#ffe08a','#8a6010',.02)}c.restore();
  c.beginPath();c.ellipse(0,.62,.66,.5,0,0,TAU);fs(c,G2('#8fe6c8','#3fb58f','#1f7a62'),'#0f4a3c');c.beginPath();c.moveTo(-.62,.6);c.quadraticCurveTo(0,.86,.62,.6);c.lineTo(.56,.98);c.quadraticCurveTo(0,1.2,-.56,.98);c.closePath();fs(c,'#f2a93b','#7a4a0a');for(let i=0;i<4;i++){c.beginPath();c.moveTo(-.4+i*.26,.76);c.lineTo(-.34+i*.26,.94);fs(c,0,'#5a3408',.07)}
  for(let i=0;i<9;i++){const a=-Math.PI*.95+i*Math.PI*.9/8;c.beginPath();c.moveTo(Math.cos(a-.16)*.72,-.18+Math.sin(a-.16)*.7);c.lineTo(Math.cos(a)*1.02,-.18+Math.sin(a)*(1+.06*Math.sin(t*5+i)));c.lineTo(Math.cos(a+.16)*.72,-.18+Math.sin(a+.16)*.7);fs(c,'#f0653a','#7a2410',.04)}
  c.beginPath();c.ellipse(0,-.14,.82,.68,0,0,TAU);fs(c,G2('#a4f0d4','#4cc29a','#218066'),'#0f4a3c');c.beginPath();c.moveTo(-.16,-.76);c.quadraticCurveTo(0,-1.5,.12,-1.42);c.quadraticCurveTo(.26,-1.1,.18,-.76);fs(c,'#ffd34d','#8a5a00');eyes(.32,-.18,.23);c.beginPath();if(sad)c.arc(0,.38,.18,Math.PI*1.15,Math.PI*1.85);else{c.moveTo(-.34,.14);c.quadraticCurveTo(0,.5,.34,.14);c.closePath()}fs(c,sad?0:'#5a1020','#0f4a3c',.06);if(!sad)for(const q of[-1,1]){poly(c,[[q*.24,.18],[q*.17,.02],[q*.1,.21]]);fs(c,'#fff','#0f4a3c',.03)}}
 else if(k===2){ // 바위왕
  for(const q of[-1,1]){c.save();c.translate(q*1.02,.3-beat*.25);poly(c,[[-.24,-.26],[.1,-.34],[.3,-.05],[.22,.3],[-.1,.36],[-.3,.1]]);fs(c,G2('#c5b6a6','#8d7a6b','#54453c'),'#2c211b');c.restore()}
  poly(c,[[-.62,-.86],[.1,-1.04],[.7,-.78],[1.0,-.14],[.92,.62],[.5,1.02],[-.46,1.04],[-.94,.6],[-1.02,-.16]]);fs(c,G2('#d5c6b4','#937f6e','#4f4037'),'#2c211b',.06);c.save();c.clip();for(const[a,b,d,e]of[[-.8,-.5,-.3,-.72],[.3,-.86,.62,-.4],[.96,.1,.56,.34],[-1,.3,-.6,.56],[-.2,1,-.05,.74]]){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);fs(c,0,'rgba(44,33,27,.55)',.05)}c.restore();
  const gl=.5+.5*Math.sin(t*4);for(const[a,b,d,e,f,g]of[[-.5,.72,-.2,.6,.02,.78],[.1,.7,.34,.58,.52,.74]]){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.lineTo(f,g);fs(c,0,`rgba(255,${120+60*gl|0},40,.95)`,.07)}glow(c,0,.7,.7,'#ff7a2b',.35+.25*gl);poly(c,[[-.52,-.84],[-.56,-1.3],[-.24,-1.08],[.04,-1.46],[.28,-1.08],[.6,-1.26],[.56,-.82],[.05,-.98]]);fs(c,'#ffb52e','#7a4300');
  for(const q of[-1,1]){poly(c,[[q*.1,-.4],[q*.58,-.56],[q*.56,-.1],[q*.16,-.06]]);fs(c,'#2c211b');if(sad){c.beginPath();c.moveTo(q*.2,-.2);c.lineTo(q*.5,-.34);fs(c,0,'#ffb347',.07)}else{glow(c,q*.35,-.26,.34,'#ffb347',.9);circ(c,q*.35,-.26,.12);fs(c,'#fff0c2')}}
  if(sad){c.beginPath();c.arc(0,.5,.24,Math.PI*1.15,Math.PI*1.85);fs(c,0,'#2c211b',.08)}else{poly(c,[[-.42,.16],[.42,.12],[.34,.44],[-.34,.46]]);fs(c,'#2c211b');for(let i=0;i<4;i++){rr(c,-.32+i*.17,.17,.12,.12,.02);fs(c,'#efe2cf')}}}
 else{ // 은하수 용
  c.beginPath();for(let i=0;i<=30;i++){const u=i/30,X=.55+u*1.2*Math.cos(u*3.6+.4)-.1,Y=.35+u*.95+Math.sin(u*7+t*2)*.1;c[i?'lineTo':'moveTo'](X-u*.9,Math.min(1.05,Y))}fs(c,0,'#2a1f6b',.52);c.beginPath();for(let i=0;i<=30;i++){const u=i/30,X=.55+u*1.2*Math.cos(u*3.6+.4)-.1,Y=.35+u*.95+Math.sin(u*7+t*2)*.1;c[i?'lineTo':'moveTo'](X-u*.9,Math.min(1.05,Y))}fs(c,0,'#6b5ae0',.42);
  for(const q of[-1,1]){c.save();c.translate(q*.62,-.05);c.scale(q,1);c.rotate(-.2-Math.sin(t*4)*.14-beat*.3);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.35,-.85,1.0,-.8);c.quadraticCurveTo(.82,-.5,.9,-.22);c.quadraticCurveTo(.62,-.28,.6,.02);c.quadraticCurveTo(.35,-.08,.2,.2);c.closePath();fs(c,'rgba(170,140,255,.92)','#2a1f6b');c.restore()}
  c.beginPath();c.ellipse(0,-.12,.78,.74,0,0,TAU);fs(c,G2('#b9a8ff','#6f5be6','#33248f'),'#1d1452',.06);c.beginPath();c.ellipse(0,.3,.56,.36,0,0,TAU);fs(c,'#cfc2ff','#1d1452',.05);for(const q of[-1,1]){c.beginPath();c.moveTo(q*.3,-.74);c.quadraticCurveTo(q*.34,-1.2,q*.72,-1.38);c.quadraticCurveTo(q*.7,-1.0,q*.56,-.6);fs(c,'#ffe08a','#8a6010');circ(c,q*.16,.2,.05);fs(c,'#1d1452');c.beginPath();c.moveTo(q*.5,.34);c.quadraticCurveTo(q*1.0,.3+Math.sin(t*3)*.1,q*1.2,.6+Math.sin(t*3+q)*.12);fs(c,0,'#ffe08a',.05)}
  for(let i=0;i<9;i++){const R=rng(i+3),a=R()*TAU,d=R()*.6;star(c,Math.cos(a)*d,-.2+Math.sin(a)*d*.8,.05+.03*Math.sin(t*3+i));fs(c,'rgba(255,255,255,.8)')}eyes(.32,-.2,.23,'#1d1452');c.beginPath();if(sad)c.arc(0,.58,.18,Math.PI*1.15,Math.PI*1.85);else{c.moveTo(-.34,.38);c.quadraticCurveTo(0,.62,.34,.38)}fs(c,0,'#1d1452',.06);if(!sad)for(const q of[-1,1]){poly(c,[[q*.28,.42],[q*.22,.58],[q*.15,.47]]);fs(c,'#fff')}star(c,0,-.72,.17);fs(c,'#ffe14d','#8a6010',.03)}
 c.restore()}
