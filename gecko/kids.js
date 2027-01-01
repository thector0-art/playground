'use strict';
// 게코와 불씨: 동생 놀이 (연우, 린우) - 느린 동요, 읽어 주기, 실패 없음
const KS=[['k_star','작은 별','⭐','#4b5bd0'],['k_plane','비행기','✈️','#2f8fe0'],['k_nabi','나비야','🦋','#e0588f'],['k_bell','징글벨','🔔','#2f9a62']];
Object.assign(TH,{k_star:Object.assign({},TH.jazz),k_plane:Object.assign({},TH.hero),k_nabi:Object.assign({},TH.spring),k_bell:Object.assign({},TH.fifth,{ac:'#d8375a'})});
for(const[id,n]of KS)XSONG[id]={id,name:n,by:'동요',genre:'동요',les:'4분음표',pat:[1],txt:[''],hint:''};
const STK=['🐶','🐱','🐰','🐻','🦊','🐼','🐸','🐧','🦁','🐨','🦄','🐳'];
// 읽어 주기: 한 문장씩 차례로, 구글 한국어 목소리 먼저, 빠르기 0.9
let voice=null;function pickVoice(){const v=window.speechSynthesis?speechSynthesis.getVoices().filter(v=>/^ko/i.test(v.lang)):[];voice=v.find(q=>/google/i.test(q.name))||v[0]||null}
if(window.speechSynthesis){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function speak(s){if(!window.speechSynthesis)return;speechSynthesis.cancel();for(const l of s.split(/(?<=[.!?])\s+/)){const u=new SpeechSynthesisUtterance(l);u.lang='ko-KR';u.rate=.9;u.pitch=1;if(voice)u.voice=voice;speechSynthesis.speak(u)}}
const kst=k=>save.kid[k]||(save.kid[k]={n:0,s:[]});
ACT.kids=()=>{goto('kids');speak('누가 할까요? 이름을 누르고, 노래를 골라요!')};
BACK.kids=()=>{if(window.speechSynthesis)speechSynthesis.cancel();goto('home')};
ACT.who=b=>{save.who=b;window.PGPlay?.who(b==='r'?'rinwoo':'yeonwoo');store();speak(b==='r'?'린우! 화면을 콩콩, 마음껏 눌러요!':'연우! 숫자를 세면서, 돌에 닿을 때 콩! 눌러요!')};
ACT.song=b=>{const[id,n]=KS[+b];speak(n+'!');ready([id],()=>{setTimeout(()=>{if(G.scr!=='kids')return;if(window.speechSynthesis)speechSynthesis.cancel();begin(id,'k',0,{kid:save.who||'y'})},900)})};
SCR.kids=()=>{const[p,b,top]=head('동생 놀이','spring'),w=Math.min(1040,W-2*p),x=(W-w)/2,g=p,who=save.who||'y',h1=Math.min(150,H*.2);
 [['y','연우','숫자 세며 콩콩','#7a5cf0'],['r','린우','마음껏 콩콩','#ff8a3c']].forEach(([k,n,s,c],i)=>btn('who:'+k,x+i*((w-g)/2+g),top,(w-g)/2,h1,'',{col:who===k?c:'#ffffff',edge:who===k?0:mix(c,'#ffffff',.4),r:28,draw:(x,y,w,h)=>{const on=who===k,q=Math.min(h*.3,w*.15);if(k==='y')gecko(cx,x+q*1.7,y+h*.5,q,{skin:3,t:G.t,happy:on?1:0,wear:{hat:3,eye:0,tail:0,fl:0}});else flame(cx,x+q*1.7,y+h*.52,q,{t:G.t,happy:on?1:0});text(cx,n,x+q*3.2,y+h*.38,Math.min(44,h*.32,w*.15),on?'#fff':INK,{w:900,bl:'middle'});text(cx,s,x+q*3.2,y+h*.7,Math.min(20,h*.15,w*.07),on?'#fff':SUB,{w:900,bl:'middle',max:w-q*3.5})}}));
 const K=kst(who),sh=Math.min(110,H*.15),y1=top+h1+g,y2=H-p-sh,co=land?4:2,ro=4/co,cw=(w-g*(co-1))/co,ch=(y2-g-y1-g*(ro-1))/ro;
 KS.forEach(([id,n,ic,c],i)=>btn('song:'+i,x+(i%co)*(cw+g),y1+Math.floor(i/co)*(ch+g),cw,ch,'',{col:TH[id].sky[2],edge:c,r:28,draw:(x,y,w,h)=>{cx.save();rr(cx,x+4,y+4,w-8,h-10,24);cx.clip();cx.drawImage(thumb(id,Math.round(w),Math.round(h)),x,y,w,h);cx.restore();const r=Math.min(w*.3,h*.24);circ(cx,x+w/2,y+h*.4,r);cx.fillStyle='rgba(255,255,255,.88)';cx.fill();text(cx,ic,x+w/2,y+h*.41+Math.sin(G.t*3+i)*4,r*1.15,INK,{al:'center',bl:'middle'});const f=Math.min(38,h*.14,w*.17);cx.fillStyle=c;rr(cx,x+w*.1,y+h*.72,w*.8,f*1.7,f*.8);cx.fill();text(cx,n,x+w/2,y+h*.72+f*.88,f,'#fff',{w:900,al:'center',bl:'middle'})}}));
 panel(x,y2,w,sh,20,.92);const u=Math.min((w-24)/12,sh*.8);STK.forEach((s,i)=>{const X=x+w/2+(i-5.5)*u,got=K.s.includes(i);circ(cx,X,y2+sh/2,u*.42);cx.fillStyle=got?'#fff6cf':'#e9edf4';cx.fill();if(got)text(cx,s,X,y2+sh/2+1,u*.5,INK,{al:'center',bl:'middle'});else text(cx,'?',X,y2+sh/2+1,u*.4,'#b4bdcc',{w:900,al:'center',bl:'middle'})})};
const PENTA=[1,1.122,1.26,1.498,1.682,2];
function kidStep(run,k,q){run.i=k;q.hitAt=q.t;if(k===run.T.length-1)win(run)}
function kidTap(run,t){const T=run.T,r=run.kid==='r';let b=-1,bd=9e9;for(let j=0;j<T.length;j++){const q=T[j];if(q.k!==1||q.st)continue;const d=Math.abs(t-q.t);if(d<bd){bd=d;b=j}}if(t<T[0].t-run.sec*1.2)return;
 A.hit(r?'bell':'mar',0,r?.35:.55,PENTA[(run.taps_=(run.taps_||0)+1)%6]);run.lastHit=t;if(b<0||(!r&&bd>.34)){G.fx.push({k:'r',wx:T[Math.max(0,run.i)].x,wy:T[Math.max(0,run.i)].y,t:0,L:.34,c:'#ffffff'});return}
 const q=T[b];q.st=r||bd<.17?3:2;q.hitAt=t;run.kn=(run.kn||0)+1;run.combo++;burst(q,'p');if(run.kn%4===1)say(['콩!','좋아!','우와!','잘한다!','신난다!'][Math.floor(Math.random()*5)],'#e08a00',1)}
function kidWin(run){window.PGPlay?.mark('동생 리듬 놀이 끝',null,run.kid==='r'?'rinwoo':'yeonwoo');const K=kst(run.kid);K.n++;const left=STK.map((_,i)=>i).filter(i=>!K.s.includes(i));run.stk=left.length?left[Math.floor(Math.random()*left.length)]:Math.floor(Math.random()*12);if(left.length)K.s.push(run.stk);store();for(let i=0;i<50;i++)G.fx.push({k:'c',x:W*Math.random(),y:-20-Math.random()*H*.4,vx:(Math.random()-.5)*50,vy:120+Math.random()*150,t:0,L:3.4,c:['#ffd34d','#ff7a5c','#5ac8a8','#6aa4ff','#ff9dc4'][i%5],r:Math.random()*6});A.fan(3);setTimeout(()=>{if(G.run===run&&G.scr==='play'){G.scr='kidend';G.resT=G.t;speak(`참 잘했어요! 별을 ${run.kn||0}개 모았어요! 새 친구 스티커를 받았어요!`)}},2000)}
SCR.kidend=(p,dt)=>{const run=G.run;drawPlay(p,dt);dim();const w=Math.min(560,W*.92),h=Math.min(460,H*.92),[x,y]=box(w,h),u=h/9,k=Math.min(1,(G.t-G.resT)*2.5);text(cx,'참 잘했어요!',W/2,y+u*1.15,u*.95,'#e08a00',{w:900,al:'center',bl:'middle'});glow(cx,W/2,y+u*3.5,u*2.6,'#ffe27a',.8);circ(cx,W/2,y+u*3.5,u*1.45*k);cx.fillStyle='#fff6cf';cx.fill();text(cx,STK[run.stk],W/2,y+u*3.55,u*1.7*k,INK,{al:'center',bl:'middle'});text(cx,`⭐ ${run.kn||0}개`,W/2,y+u*5.6,u*.7,INK,{w:900,al:'center',bl:'middle'});btn('kre',x+w*.06,y+u*6.7,w*.42,u*1.7,'또 할래!',{col:'#ff8a3c',ink:'#fff',size:Math.min(28,u*.6)});btn('quit',x+w*.52,y+u*6.7,w*.42,u*1.7,'다른 노래',{col:'#3d8be8',ink:'#fff',size:Math.min(28,u*.6)})};
ACT.kre=()=>{if(window.speechSynthesis)speechSynthesis.cancel();const r=G.run;begin(r.id,'k',0,{kid:r.kid})};
BACK.shop=BACK.ach=BACK.daily=BACK.labs=()=>goto('home');
