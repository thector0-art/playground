'use strict';
// 게코와 불씨: 대장 대결과 따라 치기, 음표 고르기, 리듬 만들기, 음악 퀴즈
// 리듬 조각 (1박=12, 음수는 쉼표)
const CELL={q:[12],ee:[6,6],h:[24],de:[18,6],r:[-12],er:[-6,6],sxt:[6,3,3],xxs:[3,3,6],s4:[3,3,3,3],ds:[9,3],tri:[4,4,4],syn:[6,12,6]};
const POOL=[['q','q','ee','ee','h'],['q','ee','de','syn','ee','q'],['q','ee','r','er','sxt','ds'],['q','ee','tri','sxt','syn','er','tri']];
const len=p=>p.reduce((a,d)=>a+Math.abs(d),0);
function onsets(p){let t=0;const o=[];for(const d of p){if(d>0)o.push(t);t+=Math.abs(d)}return o}
function makePat(pool,R,max=9){for(let z=0;z<200;z++){const p=[],ks=[];let t=0;while(t<48){const k=pool[Math.floor(R()*pool.length)],c=CELL[k],L=len(c);if(t+L>48)continue;p.push(...c);ks.push(k);t+=L}const n=onsets(p).length;if(n<3||n>max||p[0]<0||ks.every(k=>k==='q')||(R()<.6&&new Set(ks).size<2))continue;return p}return[12,12,6,6,12]}
function hush(){for(const k of A.ticks)try{k.stop()}catch(e){}A.ticks=[]}
// 한 줄 악보: p 길이만큼 음표와 쉼표를 시간 간격대로 그려요
function staff(p,x,y,w,s,col,{hits=null,ghost=0,total=48}={}){let t=0,i=0;cx.strokeStyle=rgba(INK,.25);cx.lineWidth=Math.max(1.5,s*.07);cx.beginPath();cx.moveTo(x-s*.5,y+s*.52);cx.lineTo(x+w+s*.3,y+s*.52);cx.stroke();for(const d of p){const X=x+w*t/total,c=hits&&d>0&&hits[i]?['','#ff9d57','#2fa86a','#e08a00'][hits[i]]:col;if(!(ghost&&d>0&&!(hits&&hits[i])))glyph(cx,Math.abs(d)/12,X+s*.3,y,s,d<0?mix(INK,'#ffffff',.45):c,{rest:d<0});if(d>0)i++;t+=Math.abs(d)}}
function withCal(go,back){if(save.cal){go();return}G.calBack=back;G.after=()=>{G.after=null;go()};A.loadKit().then(calStart)}
BACK.cal=()=>{const f=G.after;G.after=null;hush();if(!f)G.scr='set';else if(G.calBack){G.scr=G.calBack;G.calBack=null}else{G.scr='song';preview(G.sel)}};
let busy=0;async function ready(ids,go){if(busy)return;busy=1;A.wake();try{await A.loadKit();for(const i of ids)if(i==='inst'){if(!window.MUSIC.i_violin)await A.file('inst')}else await A.load(i);busy=0;go()}catch(e){busy=0;console.error(e);pop('소리를 못 불러왔어요. 다시 눌러 주세요','📡')}}
// ================= 주고받기: 대장 대결과 따라 치기 =================
let B=null;
ACT.boss=b=>{const k=+b;if(!bossOpen(k)){const n=ZONES[k].songs.filter(s=>save.rec[s]).length;pop(`${ZONES[k].n}의 곡을 ${3-n}개 더 깨면 만날 수 있어요`,'🔒');return}withCal(()=>ready(['b'+k],()=>bossStart(k,'boss')),'home')};
ACT.echo=b=>withCal(()=>ready(['b'+b],()=>bossStart(+b,'echo')),'echo');
function bossStart(k,mode){const c=CHARTS['b'+k],R=rng((Date.now()/1000|0)+k*99),sec=60/c.bpm;B={k,mode,sec,lead:c.lead,end:c.end,R:[],r:0,hp:7,he:4,ok:0,msg:null,hit:-9,atk:-9,sch:0,q:[],tap:-9,hide:mode==='echo'&&k===2};
 let last='';for(let i=0;i<10;i++){let p,z=0;do{p=makePat(POOL[k],R,4+Math.min(5,(i>>1)+(k>1?2:1)))}while(p.join()===last&&z++<9);last=p.join();B.R.push({p,on:onsets(p),h:onsets(p).map(()=>0),x:0})}
 B.R.forEach((r,i)=>r.on.forEach(o=>B.q.push({at:callT(i)+o/12*sec,i})));G.fx=[];G.scr='boss';A.play('b'+k,0,{fade:.02,delay:.2})}
const callT=r=>B.lead+(4+8*r)*B.sec,ansT=r=>callT(r)+4*B.sec;
function bossTap(p){if(!B||B.over)return;const t=A.now(p);B.tap=G.t;let r=-1;for(let i=0;i<10;i++)if(t>=ansT(i)-.24&&t<ansT(i)+4*B.sec+.05)r=i;A.hit('mar',0,.7,r<0?.75:1);if(r<0||r<B.r){B.msg={s:'먼저 잘 들어요',c:'#5c7da8',t:G.t};return}
 const q=B.R[r],w=.17;let b=-1,bd=9;q.on.forEach((o,i)=>{const d=t-(ansT(r)+o/12*B.sec);if(!q.h[i]&&Math.abs(d)<Math.abs(bd)){bd=d;b=i}});if(b<0||Math.abs(bd)>w){q.x++;B.msg={s:b<0?'너무 많이 눌렀어요':'앗, 다른 박자예요',c:'#8a93a6',t:G.t};return}
 const a=Math.abs(bd);q.h[b]=a<.06?3:a<.11?2:1;B.msg={s:a<.06?'딱!':a<.11?'좋아요':bd<0?'조금 빨라요':'조금 늦어요',c:a<.06?'#e08a00':a<.11?'#1f9a5c':'#d9682a',t:G.t}}
function bossStep(t){const c=A.ctx;while(B.sch<B.q.length){const w=A.startAt+B.q[B.sch].at;if(w>c.currentTime+.25)break;if(w>c.currentTime-.02){const k=B.k,s=B.mode==='echo'?['mar',1.5]:[['taiko',1.25],['pluck',.75],['growl',1.5],['ep',.75]][k];A.hit(s[0],w,s[0]==='growl'?.55:.8,s[1]);if(B.mode==='boss')A.hit('wood',w,.25,.8)}B.sch++}
 while(B.r<10&&t>ansT(B.r)+4*B.sec-.02+(B.R[B.r].on.at(-1)>44?.12:0)){const q=B.R[B.r],n=q.h.filter(v=>v).length/q.on.length-q.x*.12;q.ok=n>=.7;q.all=n>=.99;B.r++;if(q.ok){B.ok++;B.hp--;B.hit=G.t;B.rmsg={s:q.all?'완벽한 메아리!':'성공!',c:'#e08a00',t:G.t};for(let i=0;i<(save.calm?6:18);i++)G.fx.push({k:'c',x:W*.7,y:H*.3,vx:(Math.random()-.5)*420,vy:(Math.random()-.3)*300,t:0,L:.9,c:['#ffd34d','#ff7a5c','#6aa4ff'][i%3],r:i})}
  else{B.he--;B.atk=G.t;B.rmsg={s:B.mode==='boss'?'앗, 대장의 공격!':'괜찮아요, 다음 리듬!',c:'#c23b4e',t:G.t}}
  if(B.mode==='boss'&&(B.hp<=0||B.he<=0)||B.r>=10){bossEnd();return}}}
function bossEnd(){const b=B;if(b.over)return;b.over=G.t;const win=b.mode==='echo'||b.hp<=0;b.win=win;b.star=b.mode==='echo'?(b.ok>=9?3:b.ok>=6?2:1):win?(b.he>=4?3:b.he>=2?2:1):0;
 if(win){A.fan(b.star);if(b.mode==='boss'){const f=!save.boss[b.k];b.coin=coin(f?50:15+b.star*3);const[gk,gi]=ZONES[b.k].gift;if(f){b.gift=ITEMS[gk][gi].n;save.own[gk+gi]=1}const o=save.boss[b.k]||{s:0};save.boss[b.k]={s:Math.max(o.s,b.star)};did('boss',{k:b.k})}else{b.coin=coin(4+b.star*4);if(b.star===3)bump('echo3');did('echo',{})}}else{A.tone(330,.05,.3,.12);A.tone(247,.22,.45,.12)}
 A.stop(1.1);setTimeout(()=>{if(B===b){hush();G.scr='bossend';b.et=G.t}},win?1500:1100)}
function bossPause(){if(!B||B.over)return;A.stop(.08);hush();G.scr='bossp'}
ACT.bresume=()=>{const r=B.r,q=B.R[r];q.h.fill(0);q.x=0;B.sch=B.q.findIndex(o=>o.i===r);G.scr='boss';A.play('b'+B.k,callT(r)-B.sec*(r?1:4),{fade:.2,delay:.15})};
ACT.bretry=()=>bossStart(B.k,B.mode);ACT.bquit=()=>{A.stop(.2);hush();const m=B.mode;B=null;goto(m==='boss'?'home':'echo')};
function drawBoss(p,live){const t=live&&!B.over?(B.tn=A.now(p)):B.tn||0;if(live&&!B.over)bossStep(t);const Z=ZONES[B.k],T=TH[Z.th],bt=(t-B.lead)/B.sec,beat=Math.max(0,1-(bt%1+1)%1*2.2),sk=G.t-B.atk<.4?Math.sin(G.t*70)*mn*.012*(1-(G.t-B.atk)/.4):0;cx.save();cx.translate(sk,0);drawBG(cx,getBG(Z.th),G.t*8,0,W,H);if(!save.calm)bits(cx,Z.th,G.t,W,H,0,10);
 const boss=B.mode==='boss',r=Math.min(B.r,9),call=t<ansT(r)-.12,intro=t<callT(0)-.05;
 // 조명
 cx.save();cx.globalCompositeOperation='lighter';const fx=call?W*.72:W*.26,g=cx.createLinearGradient(0,0,0,H*.62);g.addColorStop(0,'rgba(255,240,190,.3)');g.addColorStop(1,'rgba(255,240,190,0)');cx.fillStyle=g;cx.beginPath();cx.moveTo(fx-W*.03,0);cx.lineTo(fx-W*.17,H*.62);cx.lineTo(fx+W*.17,H*.62);cx.lineTo(fx+W*.03,0);cx.fill();cx.restore();
 const by=H*(land?.33:.3),br=Math.min(H*.17,W*.17),flash=B.q.some(q=>t>=q.at&&t<q.at+.13&&q.i===r),hk=Math.max(0,1-(G.t-B.hit)*1.8);
 if(boss)bossArt(cx,B.k,W*.72,by,br,{t:G.t,hit:hk,beat:flash?1:beat*.35,sad:B.over&&B.win?1:0});else{panelBird(W*.72,by,br,flash,beat)}
 const tk=Math.max(0,1-(G.t-B.tap)*6),gr=br*.62;flame(cx,W*.26-gr*1.9,by+gr*.55+Math.sin(G.t*4)*4,gr*.62,{t:G.t,sq:tk});gecko(cx,W*.26,by+br*.35,gr,{skin:save.skin,t:G.t,look:1,sq:tk||beat*.3,happy:B.over?(B.win?2:0):hk>.3?1:0,sad:B.over&&!B.win||G.t-B.atk<.5});
 // 체력
 const pad=Math.max(12,mn*.025),bs=Math.max(44,Math.min(56,mn*.11));if(live&&!B.over)btn('pause',pad,pad,bs,bs,'',{r:bs*.34,draw:(x,y,w,h)=>{cx.fillStyle='#3a4662';rr(cx,x+w*.3,y+h*.28,w*.13,h*.42,3);cx.fill();rr(cx,x+w*.57,y+h*.28,w*.13,h*.42,3);cx.fill()}});
 if(boss){const w=Math.min(W*.42,420),x=W-pad-w,h=Math.max(16,mn*.03);text(cx,Z.boss,x+4,pad+h*.7,h*1.05,T.ink,{w:900,bl:'middle',st:5});cx.fillStyle='rgba(30,35,60,.35)';rr(cx,x,pad+h*1.5,w,h,h/2);cx.fill();const f=Math.max(0,B.hp/7);if(f>0){const g=cx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#ff5a4a');g.addColorStop(1,'#ffb52e');cx.fillStyle=g;rr(cx,x,pad+h*1.5,w*f,h,h/2);cx.fill()}for(let i=0;i<4;i++)heart(cx,pad+bs+18+i*bs*.62,pad+bs*.5,bs*.25,i<B.he)}else text(cx,`${B.ok} / ${B.r} 성공`,W-pad,pad+bs*.5,bs*.4,T.ink,{w:900,al:'right',bl:'middle',st:5});
 // 박자 줄
 const q=B.R[r],lw=Math.min(W-pad*2,1000),lx=(W-lw)/2,lh=Math.min(H*.3,210),ly=H-lh-pad*1.6,ix=lx+lw*.07,iw=lw*.86,nx=k=>ix+iw*k/48;panel(lx,ly,lw,lh,22,.95);
 const my=call&&!intro?'#8a5cf0':'#2fa86a',lab=intro?(boss?Z.say:'소리를 잘 듣고 똑같이 눌러요'):call?(boss?'대장 차례 · 잘 들어요':'잘 들어요'):'내 차례 · 따라 눌러요!';cx.fillStyle=intro?'#5b6880':my;const f=Math.max(15,Math.min(24,lh*.14));cx.font=F_(900,f);const tw=cx.measureText(lab).width+f*2;rr(cx,W/2-tw/2,ly-f*1.05,tw,f*2.1,f);cx.fill();text(cx,lab,W/2,ly,f,'#fff',{w:900,al:'center',bl:'middle',max:W*.9});text(cx,`${r+1}/10`,lx+lw-16,ly+f*.95,f*.72,SUB,{w:900,al:'right',bl:'middle'});
 const yy=ly+lh*.55;for(let i=0;i<=4;i++){cx.fillStyle=i%4?'rgba(38,50,74,.13)':'rgba(38,50,74,.35)';cx.fillRect(nx(i*12)-1,yy-lh*.25,2,lh*.55);if(i<4)text(cx,String(i+1),nx(i*12)+iw*.125,ly+lh*.92,f*.7,'rgba(38,50,74,.4)',{w:900,al:'center',bl:'middle'})}
 if(!intro){const t0=call?callT(r):ansT(r),u=(t-t0)/B.sec*12;let tt=0,i=0;for(const d of q.p){const X=nx(tt)+iw*.012,on=d>0,seen=!call||u>=tt-.3,h=on?q.h[i]:0,s=Math.min(lh*.24,iw*(land?.04:.055));if(seen&&!(B.hide&&!h)){const lit=on&&(call?u-tt<3&&u>=tt:h);if(lit)glow(cx,X+s*.2,yy,s*2.2,call?'#b99cff':'#ffe27a',.9);glyph(cx,Math.abs(d)/12,X+s*.25,yy,s,!on?'#9fb2c8':h?['','#ff9d57','#2fa86a','#e08a00'][h]:call?'#6a45c9':rgba(INK,.38),{rest:!on})}else if(B.hide&&on&&seen&&call&&u-tt<3)glow(cx,W/2,yy,s*3,'#b99cff',.9);if(on)i++;tt+=Math.abs(d)}
  if(u>-1.5&&u<49){const X=nx(Math.max(0,Math.min(48,u)));cx.strokeStyle=my;cx.lineWidth=4;cx.lineCap='round';cx.beginPath();cx.moveTo(X,yy-lh*.3);cx.lineTo(X,yy+lh*.28);cx.stroke();circ(cx,X,yy-lh*.31,7);cx.fillStyle=my;cx.fill()}}
 else{const n=Math.floor(bt)+1;if(n>=1&&n<=4)text(cx,String(n),W/2,yy,lh*.42,TH[Z.th].ac,{w:900,al:'center',bl:'middle'})}
 cx.restore();const m=B.msg;if(m&&G.t-m.t<.5)text(cx,m.s,W*.26,by-br*.75-(G.t-m.t)*20,mn*.05,m.c,{w:900,al:'center',st:7});const o=B.rmsg;if(o&&G.t-o.t<1){cx.globalAlpha=Math.min(1,(1-(G.t-o.t))*3);text(cx,o.s,W/2,H*.5,mn*.075,o.c,{w:900,al:'center',bl:'middle',st:10,max:W*.9});cx.globalAlpha=1}}
function panelBird(x,y,r,on,beat){ // 따라 치기 선생님: 노래하는 마림바 로봇
 groundShadow(cx,x,y+r*1.02,r);cx.save();cx.translate(x,y);cx.scale(r*(1+(on?.06:beat*.02)),r*(1-(on?.05:0)));cx.lineJoin='round';rr(cx,-.75,-.6,1.5,1.35,.35);const g=cx.createLinearGradient(-.6,-.6,.6,.8);g.addColorStop(0,'#c9f2ff');g.addColorStop(1,'#4aa3e0');fs(cx,g,'#1f5a8c',.06);rr(cx,-.55,-.4,1.1,.62,.2);fs(cx,'#173a5c','#1f5a8c',.04);for(const k of[-1,1]){if(on){cx.beginPath();cx.arc(k*.24,-.06,.12,Math.PI*1.1,Math.PI*1.9);fs(cx,0,'#8ff7ff',.07)}else{circ(cx,k*.24,-.1,.1);fs(cx,'#8ff7ff')}}cx.beginPath();if(on)cx.arc(0,.06,.09,0,TAU);else cx.arc(0,.02,.1,.2,Math.PI-.2);fs(cx,on?'#ff9dbb':0,'#8ff7ff',.04);for(let i=0;i<4;i++){rr(cx,-.52+i*.27,.36,.2,.24-.03*i,.05);fs(cx,['#ff6f6f','#ffc23d','#5fd38a','#8a7bff'][i],'#1f5a8c',.03)}cx.beginPath();cx.moveTo(0,-.6);cx.lineTo(0,-.86);fs(cx,0,'#1f5a8c',.06);if(on)glow(cx,0,-.94,.5,'#ffe27a',1);circ(cx,0,-.94,.11);fs(cx,on?'#ffe14d':'#ff8a8a','#1f5a8c',.04);cx.restore()}
SCR.boss=p=>drawBoss(p,1);
SCR.bossp=p=>{drawBoss(p,0);dim();const w=Math.min(420,W*.86),h=Math.min(330,H*.86),[x,y]=box(w,h),u=h/6.4;text(cx,'잠깐 쉬는 중',W/2,y+u*.95,u*.62,INK,{w:900,al:'center',bl:'middle'});btn('bresume',x+w*.08,y+u*1.7,w*.84,u*1.25,'이어서 하기',{col:TH[ZONES[B.k].th].ac,ink:'#fff'});btn('bretry',x+w*.08,y+u*3.2,w*.84,u*1.15,'처음부터',{col:'#eef1f6'});btn('bquit',x+w*.08,y+u*4.6,w*.84,u*1.15,'그만하기',{col:'#eef1f6'})};
function endBox(title,stars_,lines,btns,col){dim();const w=Math.min(500,W*.9),h=Math.min(440,H*.92),[x,y]=box(w,h),u=h/9,k=Math.min(1,(G.t-(G.et||0))*1.6);text(cx,title,W/2,y+u*1.05,u*.78,col,{w:900,al:'center',bl:'middle',max:w*.9});for(let i=0;i<3;i++){const on=i<stars_&&k>(i+1)*.25;star(cx,W/2+(i-1)*u*1.7,y+u*2.75,u*(on?.8:.68));cx.fillStyle=on?'#ffb81f':'#e4e8ef';cx.fill()}lines.forEach((l,i)=>text(cx,l,W/2,y+u*(4.15+i*.72),i?u*.38:u*.48,i?SUB:INK,{w:i?600:900,al:'center',bl:'middle',max:w*.9}));btns.forEach(([id,n,c,ink],i)=>btn(id,x+w*.08,y+u*(6+i*1.4),w*.84,u*1.15,n,{col:c||'#eef1f6',ink:ink||INK}))}
SCR.bossend=p=>{drawBoss(p,0);G.et=B.et;G.btns=[];const Z=ZONES[B.k],b=B;if(b.mode==='echo')endBox(b.star===3?'귀가 정말 밝아요!':b.star===2?'잘 따라 했어요!':'끝까지 해냈어요!',b.star,[`10번 가운데 ${b.ok}번 똑같이 쳤어요`,`음표 조각 +${b.coin}`],[['bretry','한 번 더','#3d8be8','#fff'],['bquit','다른 놀이 고르기']],'#1d4a86');
 else endBox(b.win?`${Z.boss} 이기기 성공!`:'아깝다! 조금만 더!',b.star,b.win?[b.gift?`선물 ${eul(b.gift)} 받았어요!`:'멋진 메아리였어요',`음표 조각 +${b.coin}${b.gift?' · 꾸미기 가게에서 써 봐요':''}`]:[`대장 힘이 ${b.hp}칸 남았어요`,'대장이 칠 때 마음속으로 따라 세어 봐요'],[['bretry',b.win?'다시 대결':'다시 도전','#ef6c3a','#fff'],['bquit','지도로 가기']],b.win?'#c98a00':INK)};
// ================= 리듬 놀이터 고르기 =================
const LABS=[['echo','🥁','따라 치기','들은 리듬을 똑같이 쳐요','#e3f0ff','#1d4a86'],['pick','🔍','음표 고르기','듣고 알맞은 악보를 찾아요','#e0f7e6','#1c6a40'],['make','🎹','리듬 만들기','내 리듬으로 길을 만들어 달려요','#ffe3ef','#8a2f57'],['quiz','🎓','음악 퀴즈','악기 소리와 음악 말 맞히기','#fff1c2','#7a5200']];
SCR.labs=()=>{const[p,,top]=head('리듬 놀이터','neon'),co=land?2:1,g=p,w=(Math.min(W-2*p,1000)-g*(co-1))/co,x0=(W-(w*co+g*(co-1)))/2,h=Math.min(190,(H-top-p*2-g*(4/co-1))/(4/co));LABS.forEach(([id,ic,n,s,c,k],i)=>btn('lab:'+id,x0+(i%co)*(w+g),top+Math.floor(i/co)*(h+g),w,h,'',{col:c,r:24,draw:(x,y,w,h)=>{const q=Math.min(h,w*.4);circ(cx,x+q*.55,y+h*.5,q*.34);cx.fillStyle='rgba(255,255,255,.85)';cx.fill();text(cx,ic,x+q*.55,y+h*.52,q*.36,k,{al:'center',bl:'middle'});text(cx,n,x+q*1.05,y+h*.4,Math.min(32,h*.22),k,{w:900,bl:'middle',max:w-q*1.15});text(cx,s,x+q*1.05,y+h*.64,Math.min(18,h*.13),mix(k,'#ffffff',.15),{bl:'middle',max:w-q*1.15})}}))};
ACT.lab=b=>{if(b==='echo')goto('echo');else if(b==='pick')ready([],pickStart);else if(b==='make'){ready([],()=>{});goto('make')}else ready(['inst'],quizStart)};
for(const s of['echo','pick','make','quiz'])BACK[s]=()=>{hush();goto('labs')};
SCR.echo=()=>{const[p,,top]=head('따라 치기','neon'),w=Math.min(720,W-2*p),x=(W-w)/2,h=Math.min(130,(H-top-p*3)/3);[['쉬움','4분음표와 8분음표를 보면서 쳐요','#2fa86a'],['보통','점음표와 당김음까지 보면서 쳐요','#f08a1d'],['어려움','악보가 안 보여요. 귀로만 들어요!','#d8375a']].forEach(([n,s,c],i)=>btn('echo:'+i,x,top+i*(h+p),w,h,'',{col:c,r:22,draw:(x,y,w,h)=>{text(cx,n,x+h*.4,y+h*.36,Math.min(32,h*.29),'#fff',{w:900,bl:'middle'});text(cx,s,x+h*.4,y+h*.68,Math.min(18,h*.17),'#fff',{bl:'middle',max:w-h*.6})}}))};
// ================= 음표 고르기 =================
let P=null;const shuf=(a,R=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const bt=n=>{const w=Math.floor(n/12),f=n%12;return(w||!f?String(w):'')+({0:'',3:'¼',6:'½',9:'¾'}[f])+'박'};
function pickQ(i){const R=Math.random,lv=i<3?0:i<6?1:2;if(i%4===2){ // 모두 더하면 몇 박?
  const N=[48,24,12,18,6,3,9],n=lv+2;let p,s;do{p=Array.from({length:n},()=>N[Math.floor(R()*(lv?7:5))]);s=len(p)}while(s>84||s<12);const o=new Set([s]);while(o.size<4){const v=s+[-12,-6,-3,3,6,12][Math.floor(R()*6)];if(v>0)o.add(v)}return{k:'sum',p,a:s,o:shuf([...o]),q:'모두 더하면 몇 박일까요?',x:`${p.map(d=>bt(d)).join(' + ')} = ${bt(s)}`}}
 if(i%4===3){ // 빈칸 채우기
  const pool=[12,24,6,18,3,9],miss=pool[Math.floor(R()*(lv?6:4))],F={12:[[12,12,12]],24:[[12,12],[12,6,6]],6:[[12,12,12,6],[24,12,6]],18:[[12,12,6],[24,6]],3:[[12,12,12,9],[24,12,9]],9:[[12,12,12,3],[24,12,3]]}[miss],rest=F[Math.floor(R()*F.length)],at=miss%12?rest.length:Math.floor(R()*(rest.length+1)),p=rest.slice();p.splice(at,0,miss);const o=new Set([miss]);while(o.size<4)o.add(pool.concat(48)[Math.floor(R()*7)]);return{k:'gap',p,at,a:miss,o:shuf([...o]),q:'4/4박자 한 마디예요. 빈칸에 들어갈 음표는?',x:`나머지가 ${bt(48-miss)}이니까 ${bt(miss)}이 더 필요해요`}}
 const pool=[POOL[0],POOL[1].concat('sxt'),POOL[2].concat('tri')][lv],a=makePat(pool,R,8),o=[a];let z=0;while(o.length<3&&z++<400){const b=makePat(pool,R,9);if(Math.abs(onsets(b).length-onsets(a).length)<=(z<200?1:9)&&!o.some(q=>q.join()===b.join()||onsets(q).join()===onsets(b).join()))o.push(b)}return{k:'ear',p:a,a:a.join(),o:shuf(o),q:'어떤 리듬일까요? 잘 듣고 골라요',x:'한 박씩 손가락으로 짚으며 다시 들어 봐요'}}
function playPat(p){hush();const c=A.ctx,s=60/92,t0=c.currentTime+.15;for(let i=0;i<4;i++)A.hit('wood',t0+i*s,.5,i?1:1.3);let t=0;for(const d of p){if(d>0)A.hit('mar',t0+(4+t/12)*s,.85,t?1:1.12);t+=Math.abs(d)}for(let i=0;i<4;i++)A.hit('hat',t0+(4+i)*s,.22);P&&(P.pt=t0,P.ps=s)}
function pickStart(){A.stop();P={i:0,n:8,ok:0,bad:[],st:0};G.scr='pick';pickNext()}
function pickNext(){if(P.i>=P.n){P.star=P.ok>=8?3:P.ok>=5?2:1;P.coin=coin(4+P.star*4);if(P.star===3)bump('pick3');did('pick',{});A.fan(P.star);P.end=G.t;G.et=G.t;return}const old=P.re&&P.q?JSON.stringify([P.q.p,P.q.a]):'';let z=0;do P.q=pickQ(P.i);while(JSON.stringify([P.q.p,P.q.a])===old&&++z<30);P.bad=[];P.st=0;if(P.q.k==='ear')playPat(P.q.p)}
ACT.again=()=>playPat(P.q.p);
// 틀리면(st 2) 정답을 보고 같은 종류의 다른 문제를 풀어요. 맞혀야 다음으로 넘어가요
ACT.pnext=()=>{hush();P.re=P.st===2;if(!P.re)P.i++;pickNext()};ACT.pre=()=>pickStart();ACT.plabs=()=>{hush();goto('labs')};
ACT.opt=b=>{const v=P.q.o[+b],r=P.q.k==='ear'?v.join()===P.q.a:v===P.q.a;if(P.st||P.bad.includes(+b))return;window.PGPlay?.quiz(r,'music');if(r){P.st=1;if(!P.re)P.ok++;A.fan(1)}else{const q=P.q;P.st=2;P.bad.push(+b);A.tone(247,0,.3,.12);if(q.k==='ear')setTimeout(()=>{if(G.scr==='pick'&&P.q===q)playPat(q.p)},500)}};
SCR.pick=()=>{const[p,,top]=head('음표 고르기','spring');if(P.end){endBox(P.star===3?'음표 탐정이에요!':'잘했어요!',P.star,[`${P.n}문제 가운데 ${P.ok}개를 한 번에 맞혔어요`,`음표 조각 +${P.coin}`],[['pre','한 번 더','#2fa86a','#fff'],['plabs','다른 놀이 고르기']],'#1c6a40');return}
 const q=P.q,w=Math.min(900,W-2*p),x=(W-w)/2,f=Math.max(16,Math.min(26,w*.034,H*.05)),qh=Math.min(H*(H<480?.31:.27),190);panel(x,top,w,qh,20,.95);text(cx,`${P.i+1}/${P.n}`,x+w-16,top+f*.9,f*.7,SUB,{w:900,al:'right',bl:'middle'});text(cx,q.q,x+w/2,top+f*1.4+(w<500?f*.7:0),f,INK,{w:900,al:'center',bl:'middle',max:w*.9});
 const my=top+qh*.68;if(q.k==='ear'){const t=A.ctx?A.ctx.currentTime:0,b=P.pt?(t-P.pt)/P.ps:9,bw=Math.min(240,w*.5),on=b>=0&&b<8;btn('again',x+w/2-bw/2,my-Math.min(29,qh*.2),bw,Math.min(58,qh*.4),b>=0&&b<4?`준비 ${Math.floor(b)+1}`:on?'듣는 중...':'🔊 다시 듣기',{col:'#3d8be8',ink:'#fff',size:22,r:20})}
 else if(q.k==='sum'){const s=Math.min(qh*.17,w*.05),gp=Math.min(w*.17,s*4.6),x1=x+w/2-gp*(q.p.length-1)/2;q.p.forEach((d,i)=>{glyph(cx,d/12,x1+i*gp,my,s,INK);if(i)text(cx,'+',x1+(i-.5)*gp,my+s*.2,s*1.3,SUB,{w:900,al:'center',bl:'middle'})})}
 else{const s=Math.min(qh*.16,w*.045),gp=Math.min(w*.15,s*4.4),x1=x+w/2-gp*(q.p.length-1)/2;q.p.forEach((d,i)=>{if(i===q.at&&!P.st){rr(cx,x1+i*gp-s*1.3,my-s*1.4,s*2.6,s*2.8,10);cx.fillStyle='#fff1c2';cx.fill();text(cx,'?',x1+i*gp,my,s*1.7,'#a06c00',{w:900,al:'center',bl:'middle'})}else glyph(cx,d/12,x1+i*gp,my,s,i===q.at?'#2fa86a':INK)})}
 const ear=q.k==='ear',oy=top+qh+p,foot=H<480?46:Math.max(64,H*.1),n=q.o.length,co=ear?1:land?4:2,ro=Math.ceil(n/co),g=p*(H<480?.5:.7),ow=(w-g*(co-1))/co,oh=Math.min(ear?120:150,(H-oy-foot-p*2-g*(ro-1))/ro);
 q.o.forEach((v,i)=>{const bad=P.bad.includes(i),good=P.st&&(ear?v.join()===q.a:v===q.a);btn('opt:'+i,x+(i%co)*(ow+g),oy+Math.floor(i/co)*(oh+g),ow,oh,'',{col:good?'#c9f2d5':bad?'#e6e9f0':'#ffffff',edge:good?'#2fa86a':0,r:18,dis:bad||P.st,draw:(x,y,w,h)=>{cx.globalAlpha=bad?.35:1;if(ear){staff(v,x+w*.09,y+h*.46,w*.86,Math.min(h*.27,w*(land?.038:.05)),INK)}else if(q.k==='sum')text(cx,bt(v),x+w/2,y+h*.5,Math.min(40,h*.34),INK,{w:900,al:'center',bl:'middle'});else glyph(cx,v/12,x+w/2,y+h*.48,Math.min(h*.24,w*.16),INK);cx.globalAlpha=1}})});
 const fy=H-foot-p;if(P.st){btn('pnext',x+w-Math.min(220,w*.4),fy,Math.min(220,w*.4),foot*.9,P.st===2?'다른 문제':P.i+1<P.n?'다음 문제':'결과 보기',{col:P.st===2?'#ef6c3a':'#2fa86a',ink:'#fff'});text(cx,P.st===2?(ear?'초록색이 정답이에요. 다시 들어 봐요':q.x):'정답! '+(ear?'':q.x),x+6,fy+foot*.45,f*.85,P.st===2?'#8a4a12':'#1c6a40',{w:900,bl:'middle',st:5,max:w-Math.min(220,w*.4)-20})}};
// ================= 리듬 만들기 =================
const PAL=[['q','♩'],['ee',''],['h',''],['de',''],['r',''],['sxt',''],['s4',''],['ds',''],['tri','']],STY=['팝','댄스','국악'],TMP=[['느리게',84],['보통',104],['빠르게',126]];
const blank=()=>({c:['q','q','ee','q', 'q','ee','q','r', 'ee','ee','q','q', 'q','q','h','-'],st:0,tp:1});
const M=()=>{const i=G.slot||0;if(!save.my[i]||!Array.isArray(save.my[i].c)||save.my[i].c.length!==16)save.my[i]=blank();return save.my[i]};
XSONG.mine={id:'mine',name:'내가 만든 리듬',by:'나',genre:'',les:'4/4박자',pat:[1,1,1,1],txt:[''],hint:'내가 만든 리듬이에요!'};TH.mine=Object.assign({},TH.neon,{p:'star'});
const wide=k=>len(CELL[k])===24;
function put(i){const m=M(),c=m.c,k=G.pal||'ee',clr=j=>{if(c[j]==='-')c[j-1]='q',c[j]='q';else if(wide(c[j]))c[j]='q',c[j+1]='q'};clr(i);if(wide(k)){if(i%4===3)i--,clr(i);clr(i+1);c[i]=k;c[i+1]='-'}else c[i]=k;store();const t=A.ctx.currentTime+.03,s=60/TMP[m.tp][1];let u=0;hush();for(const d of CELL[k]){if(d>0)A.hit('mar',t+u/12*s,.7);u+=Math.abs(d)}}
const mPat=m=>m.c.filter(k=>k!=='-').flatMap(k=>CELL[k]);
// 만든 리듬에 드럼, 베이스, 멜로디를 붙여 음악 한 곡으로 구워요
async function bake(m){const bpm=TMP[m.tp][1],sec=60/bpm,lead=.6,end=8+48,dur=lead+end*sec+2.5,sr=44100,O=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,Math.ceil(dur*sr),sr),K=A.kit,out=O.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=4;const ga=O.createGain();ga.gain.value=.66;out.connect(ga);ga.connect(O.destination);
 const hit=(n,b,v,semi=0,pan=0)=>{const s=O.createBufferSource(),g=O.createGain();s.buffer=K[n];s.playbackRate.value=Math.pow(2,semi/12);g.gain.value=v;s.connect(g);if(O.createStereoPanner){const q=O.createStereoPanner();q.pan.value=pan;g.connect(q);q.connect(out)}else g.connect(out);s.start(lead+b*sec)};
 const CH=m.st===2?[[0,7,12,14],[-5,2,7,9],[-3,4,9,12],[0,7,12,16]]:[[0,4,7,12],[-5,-1,2,7],[-3,0,4,9],[-7,-3,0,5]],BS=m.st===2?[0,-5,-3,0]:[0,-5,-3,-7];
 const p=mPat(m),ons=[];let t=0;for(const d of p){if(d>0)ons.push([t/12,d/12]);t+=Math.abs(d)}
 for(let b=0;b<8;b++){hit('wood',b,b>3?.45:.2,b%4?0:4);if(b>3)hit('hat',b+.5,.25)}
 for(let r=0;r<3;r++)for(let br=0;br<4;br++){const b0=8+r*16+br*4,c=CH[br];
  for(let q=0;q<4;q++){const b=b0+q;if(m.st===0){if(q%2===0)hit('kick',b,.9);else hit('snare',b,.55);hit('hat',b,.3,0,.3);hit('hat',b+.5,.22,0,.3)}else if(m.st===1){hit('kick',b,.95);if(q%2)hit('clap',b,.5);hit('hat',b+.5,.4,0,.3);if(r>1){hit('hat',b+.25,.16);hit('hat',b+.75,.16)}}else{if(q===0||q===2)hit('taiko',b,.95);else hit('wood',b,.45);hit('tom',b+(q%2?.5:.75),.4);if(q===3)hit('wood',b+.5,.35)}
   hit('bass',b,.7,BS[br]+(m.st===1&&q%2?12:0));if(m.st===1)hit('bass',b+.5,.45,BS[br]+12);if(q%2===1||r)for(let i=0;i<3;i++)hit(m.st===2?'pluck':'ep',b+(m.st===1?.5:0),.17,c[i],-.3)}
  if(br===0)hit('cym',b0,.35);
  ons.filter(o=>o[0]>=br*4&&o[0]<br*4+4).forEach(([o,d],i)=>{const sc=[0,2,1,3,2,0,3,1],n=c[sc[(i*3+br+(d>=2?1:0))%8]]+(i%5===4?12:0);hit('mar',8+r*16+o,.75,n);if(r)hit(m.st===2?'pluck':'bell',8+r*16+o,r>1?.3:.18,m.st===2?n+12:n,.2)})}
 hit('kick',end,1);hit('cym',end,.6);for(const n of[0,4,7,12])hit('ep',end,.3,n);hit('mar',end,.8,12);hit('bass',end,.8,0);const b=await O.startRendering();
 const all=[];for(let r=0;r<3;r++)for(const[o,d]of ons)all.push([(8+r*16+o)*12,d*12]);all.push([end*12,36]);const cb=[],ck=[];all.forEach(([t,d],i)=>{cb.push(t);ck.push(1);if(i+1<all.length){const nx=all[i+1][0];for(let x=t+12;x<nx&&nx-t>18;x+=12)if(nx-x>=4){cb.push(x);ck.push(x<t+d-2?2:3)}}});
 CHARTS.mine={bpm,bpb:4,lead,dur,secs:[8,24,40],ch:{n:{b:cb,k:ck.join(''),f:turns(cb)}}};XSONG.mine.genre=STY[m.st];XSONG.mine.name=`내 리듬 ${(G.slot||0)+1}번`;A.buf.mine={b,off:0}}
// 길이 겹치지 않게 도는 방향을 골라요
function turns(b){let S=[{c:0,a:0,s:1,x:0,y:0,P:[[0,0]],f:'0'}];for(let i=1;i<b.length;i++){const u=(b[i]-b[i-1])/12,th=u*Math.PI,N=[];for(const q of S)for(const fl of Math.abs(u-Math.round(u))<1e-6?[0]:[0,1]){const s=fl?-q.s:q.s,a=q.a+Math.PI+s*th,x=q.x+Math.cos(a),y=q.y+Math.sin(a);let c=q.c+.12*fl-.25*Math.cos(a);for(const[v,w]of q.P){const d=(v-x)**2+(w-y)**2;if(d<.62)c+=9;else if(d<.9)c+=1.2}N.push({c,a,s,x,y,P:q.P.slice(-12).concat([[x,y]]),f:q.f+fl})}N.sort((p,q)=>p.c-q.c);S=N.slice(0,40)}return S[0].f}
ACT.slot=b=>{G.slot=+b;A.stop();M()};ACT.pal=b=>{G.pal=b};ACT.cell=b=>ready([],()=>{A.stop();put(+b)});ACT.sty=()=>{const m=M();m.st=(m.st+1)%3;A.stop();store()};ACT.tmp=()=>{const m=M();m.tp=(m.tp+1)%3;A.stop();store()};
ACT.listen=()=>{if(A.playing){A.stop();return}if(G.bk)return;ready([],async()=>{G.bk=1;try{await bake(M())}finally{G.bk=0}if(G.scr!=='make')return;A.play('mine',.6+4*60/CHARTS.mine.bpm,{fade:.05})})};
ACT.ride=()=>G.bk||withCal(()=>ready([],async()=>{A.stop();G.bk=1;try{await bake(M())}finally{G.bk=0}G.sel='mine';begin('mine','n')}),'make');
ACT.wipe=()=>{const c=M().c;for(let i=0;i<16;i++)c[i]='q';A.stop();store()};
SCR.make=()=>{const[p,,top]=head('리듬 만들기','canon'),m=M(),w=Math.min(1120,W-2*p),x=(W-w)/2,g=p*.5,bh=Math.max(42,Math.min(52,H*.07));if(A.playing&&A.ctx.currentTime-A.startAt>CHARTS.mine.dur-1)A.stop();
 const tw=(w-g*4)/5;for(let i=0;i<3;i++)btn('slot:'+i,x+i*(tw+g),top,tw,bh,`${i+1}번`,{col:(G.slot||0)===i?'#d6408f':'#fff',ink:(G.slot||0)===i?'#fff':INK,size:18});btn('sty',x+3*(tw+g),top,tw,bh,STY[m.st],{col:'#ece4ff',ink:'#4f2ba6',size:18});btn('tmp',x+4*(tw+g),top,tw,bh,TMP[m.tp][0],{col:'#fff1c2',ink:'#7a5200',size:18});
 const fy=H-p-bh*1.25,ph=land?Math.min(96,H*.13):Math.min(150,H*.19),py=fy-ph-g*1.6,gy=top+bh+g*1.8,gh=py-gy-g*1.6,co=land?2:1,ro=4/co,cw=(w-g*2*(co-1))/co,ch=(gh-g*(ro-1))/ro;
 const tb=A.playing&&A.buf.mine&&G.scr==='make'?((A.now(performance.now())-.6)/(60/CHARTS.mine.bpm)-8)%16:-1;
 for(let b=0;b<4;b++){const bx=x+(b%co)*(cw+g*2),by=gy+Math.floor(b/co)*(ch+g);panel(bx,by,cw,ch,14,.95);text(cx,String(b+1),bx+12,by+14,13,SUB,{w:900,bl:'middle'});for(let i=0;i<4;i++){const k=b*4+i,c=m.c[k];if(c==='-')continue;const n=wide(c)?2:1,u=(cw-16)/4,X=bx+8+i*u,on=tb>=k&&tb<k+n;btn('cell:'+k,X+3,by+ch*.16,u*n-6,ch*.74,'',{col:on?'#ffe27a':i%2?'#f6f3ff':'#eef6ff',r:12,draw:(x,y,w,h)=>cellArt(c,x,y,w,h,INK)});if(n===2)G.btns.push({id:'cell:'+(k+1),x:X+u,y:by+ch*.16,w:u-3,h:ch*.74})}}
 const pc=land?9:5,pr=Math.ceil(9/pc),pw=(w-g*(pc-1))/pc,pp=(ph-g*(pr-1))/pr;PAL.forEach(([k],i)=>{const on=(G.pal||'ee')===k;btn('pal:'+k,x+(i%pc)*(pw+g),py+Math.floor(i/pc)*(pp+g),pw,pp,'',{col:on?'#ffd34d':'#fff',edge:on?'#c98e00':0,r:14,draw:(x,y,w,h)=>cellArt(k,x,y,w,h,on?'#5a3b00':INK)})});
 const q=(w-g*2)/3;btn('wipe',x,fy,q*.7,bh*1.2,'모두 지우기',{col:'#eef1f6',size:17});btn('listen',x+q*.7+g,fy,q,bh*1.2,G.bk?'만드는 중...':A.playing?'■ 멈추기':'▶ 들어 보기',{col:'#3d8be8',ink:'#fff',size:20});btn('ride',x+q*1.7+g*2,fy,w-q*1.7-g*2,bh*1.2,'이 길로 달리기!',{col:'#ef6c3a',ink:'#fff',size:22})};
function cellArt(k,x,y,w,h,col){const p=CELL[k],L=len(p),s=Math.min(h*.24,w*(k==='h'?.16:wide(k)&&w>90?.1:.14));let t=0;const iw=w*.8;p.forEach((d,i)=>{const X=x+w*.1+iw*(p.length===1?.5:(t+Math.abs(d)*.0)/L+(.5/p.length)*.9);glyph(cx,Math.abs(d)/12,X,y+h*.47,s,d<0?mix(col,'#ffffff',.35):col,{rest:d<0});t+=Math.abs(d)})}
// ================= 음악 퀴즈 =================
const INST={piano:['피아노','건반을 누르면 작은 망치가 줄을 두드려 소리가 나요.'],violin:['바이올린','활로 줄을 문질러 소리 내는, 현악기 가운데 가장 높은 소리의 악기예요.'],cello:['첼로','앉아서 다리 사이에 세우고 활로 켜는, 낮고 따뜻한 소리의 현악기예요.'],flute:['플루트','금속으로 만들지만 목관악기예요. 입김을 가로로 불어 소리 내요.'],clarinet:['클라리넷','얇은 갈대 조각(리드) 하나가 떨려 소리 나는 목관악기예요.'],trumpet:['트럼펫','입술을 떨어 부는, 밝고 높은 소리의 금관악기예요.'],trombone:['트롬본','긴 관(슬라이드)을 밀고 당겨 음높이를 바꿔요.'],horn:['호른','둥글게 말린 관을 가진 부드러운 소리의 금관악기예요.'],sax:['색소폰','몸통은 금속이지만 리드로 소리 내서 목관악기로 나눠요.'],guitar:['기타','여섯 줄을 손가락이나 피크로 튕겨요.'],harp:['하프','크고 많은 줄을 두 손으로 뜯어 구슬 같은 소리를 내요.'],xylophone:['실로폰','음판을 채로 두드려 가락을 연주하는 타악기예요.'],organ:['오르간','관이나 전기로 소리 내며, 누르는 동안 소리가 계속 이어져요.'],accordion:['아코디언','주름통을 늘였다 줄이며 바람으로 소리 내요.'],harmonica:['하모니카','입으로 불고 들이마시며 소리 내는 작은 악기예요.'],oboe:['오보에','리드 두 장이 떨려 소리 나는 목관악기예요.'],tuba:['튜바','금관악기 가운데 가장 크고 가장 낮은 소리를 내요.'],contrabass:['콘트라베이스','바이올린 가족 가운데 가장 크고 가장 낮은 소리를 내요. 지금 소리는 줄을 손으로 켠 소리예요.'],timpani:['팀파니','음높이를 맞출 수 있는 커다란 북이에요.']};
INST.contrabass[1]='바이올린 가족 가운데 가장 크고 가장 낮은 소리를 내요.';
const FAM=[['violin','cello','contrabass','harp'],['flute','clarinet','oboe','sax'],['trumpet','trombone','horn','tuba'],['piano','organ','accordion','harmonica'],['guitar','xylophone','timpani','harp']];
const QZ=[
['점점 세게 연주하라는 말은?','크레셴도','데크레셴도|안단테|스타카토','크레셴도(cresc.)는 점점 세게, 데크레셴도는 점점 여리게예요.'],
['점점 여리게 연주하라는 말은?','데크레셴도','크레셴도|알레그로|포르테','데크레셴도(디미누엔도)는 소리를 점점 줄여요.'],
['셈여림표 p(피아노)의 뜻은?','여리게','세게|빠르게|길게','p는 피아노, 여리게라는 뜻이에요.'],
['셈여림표 f(포르테)의 뜻은?','세게','여리게|느리게|짧게','f는 포르테, 세게라는 뜻이에요.'],
['mf(메조포르테)의 뜻은?','조금 세게','매우 세게|조금 여리게|매우 여리게','메조는 "조금, 중간"이라는 뜻이에요.'],
['가장 센 소리를 나타내는 것은?','ff','f|mf|p','ff(포르티시모)는 매우 세게예요.'],
['스타카토는 어떻게 연주할까요?','음을 짧게 끊어서','음을 부드럽게 이어서|점점 빠르게|아주 여리게','음표 위나 아래에 점을 찍어 나타내요.'],
['레가토는 어떻게 연주할까요?','부드럽게 이어서','짧게 끊어서|아주 세게|점점 느리게','레가토는 음과 음 사이를 부드럽게 이어요.'],
['알레그로는 어떤 빠르기일까요?','빠르게','느리게|걷는 빠르기로|아주 느리게','알레그로는 이탈리아 말로 "즐겁게"에서 온 말로, 빠르게라는 뜻이에요.'],
['안단테는 어떤 빠르기일까요?','느리게, 걷는 빠르기로','매우 빠르게|점점 빠르게|가장 느리게','안단테는 천천히 걷는 듯한 빠르기예요.'],
['모데라토는 어떤 빠르기일까요?','보통 빠르기로','매우 빠르게|매우 느리게|점점 느리게','모데라토는 보통 빠르기예요.'],
['처음으로 돌아가라는 다 카포(D.C.)의 뜻은?','처음부터 다시','여기서 끝|한 옥타브 높게|한 박 쉬기','카포는 "머리", 곧 처음이라는 뜻이에요.'],
['피네(Fine)의 뜻은?','끝','처음|빠르게|반복','Fine는 이탈리아 말로 끝이에요.'],
['늘임표(페르마타)가 붙은 음은?','본래 길이보다 길게','짧게 끊어서|한 옥타브 높게|쉬어서','보통 두세 배 정도 늘여 연주해요.'],
['4분음표가 한 박이면 온음표는 몇 박?','4박','2박|3박|1박','온음표는 4분음표 네 개와 길이가 같아요.'],
['4분음표가 한 박이면 2분음표는 몇 박?','2박','1박|4박|반 박','2분음표는 4분음표 두 개 길이예요.'],
['점2분음표는 몇 박일까요? (4분음표=1박)','3박','2박|2박 반|4박','2박에 그 절반인 1박을 더해 3박이에요.'],
['점4분음표는 몇 박일까요? (4분음표=1박)','1박 반','2박|1박|반 박','1박에 반 박을 더해요.'],
['8분음표 네 개는 4분음표 몇 개와 같을까요?','2개','1개|4개|8개','8분음표 두 개가 4분음표 하나와 같아요.'],
['16분음표 네 개를 모으면?','4분음표 1개','8분음표 1개|2분음표 1개|온음표 1개','한 박을 넷으로 나눈 음표예요.'],
['3/4박자의 아래 숫자 4는 무엇을 뜻할까요?','4분음표를 한 박으로 센다','한 마디가 4박이다|네 번 반복한다|4초 동안 쉰다','아래 숫자는 한 박이 되는 음표, 위 숫자는 한 마디의 박 수예요.'],
['6/8박자의 한 마디에는 8분음표가 몇 개?','6개','8개|3개|4개','8분음표를 한 박으로 여섯 번 세요.'],
['왈츠는 보통 몇 박자일까요?','3박자','2박자|4박자|5박자','쿵-짝-짝, 쿵-짝-짝! 세 박자 춤곡이에요.'],
['행진곡에 가장 잘 어울리는 박자는?','2박자','3박자|5박자|7박자','왼발, 오른발! 두 박자가 걷기에 좋아요.'],
['붙임줄은 어떤 일을 할까요?','같은 높이의 두 음을 이어 한 음처럼','다른 높이의 음을 부드럽게|음을 짧게|음을 반음 높게','높이가 다른 음을 잇는 줄은 이음줄이에요.'],
['올림표(#)가 붙으면 음은?','반음 높아진다','반음 낮아진다|한 옥타브 높아진다|그대로다','#은 반음 올림, b(내림표)은 반음 내림이에요.'],
['내림표(b)가 붙으면 음은?','반음 낮아진다','반음 높아진다|두 배 길어진다|사라진다','b은 반음 내림이에요.'],
['"도"에서 다음 높은 "도"까지의 거리는?','한 옥타브','한 음|반음|한 마디','옥타브는 여덟 번째 음이라는 뜻이에요.'],
['장조의 느낌에 가까운 것은?','밝고 씩씩한 느낌','어둡고 슬픈 느낌|소리 없는 느낌|박자가 없는 느낌','장조는 대개 밝게, 단조는 대개 어둡고 차분하게 들려요.'],
['다장조의 으뜸음은?','도','레|파|솔','다장조는 도(C)에서 시작해서 도에서 끝나요.'],
['우리나라 음이름 "다"는 계이름으로? (다장조)','도','라|미|시','다라마바사가나 = 도레미파솔라시예요.'],
['높은음자리표는 어느 음의 자리를 알려 줄까요?','솔(사)','도(다)|파(바)|라(가)','둘째 줄이 솔이라 G자리표라고도 해요.'],
['오선은 줄이 몇 개일까요?','5개','4개|6개|7개','다섯 줄과 네 칸에 음을 적어요.'],
['당김음은 어떤 리듬일까요?','센박과 여린박 자리가 바뀐 리듬','모두 똑같은 리듬|소리가 없는 리듬|아주 느린 리듬','약한 자리에 센 느낌이 와서 톡톡 튀어요.'],
['셋잇단음표는?','둘로 나눌 음을 셋으로 똑같이 나눈 것','세 박을 쉬는 것|음을 세 번 높이는 것|세 명이 부르는 것','한 박을 똑같이 셋으로 나눠 연주해요.'],
['환희의 송가가 나오는 곡은?','베토벤 교향곡 9번 "합창"','모차르트 교향곡 40번|비발디 "사계"|하이든 "놀람"','마지막 악장에 합창이 나오는 교향곡이에요.'],
['"빠바바 밤!"으로 시작하는 베토벤의 곡은?','교향곡 5번 "운명"','교향곡 6번 "전원"|엘리제를 위하여|월광 소나타','짧은 음 셋과 긴 음 하나가 곡 전체에 나와요.'],
['"사계"를 만든 작곡가는?','비발디','베토벤|비제|슈베르트','봄, 여름, 가을, 겨울을 바이올린 협주곡으로 그렸어요.'],
['터키 행진곡(피아노 소나타 11번)을 만든 사람은?','모차르트','파헬벨|그리그|쇼팽','오스트리아 작곡가 모차르트의 곡이에요.'],
['오페라 "카르멘"을 만든 작곡가는?','비제','비발디|바흐|헨델','프랑스 작곡가 비제의 오페라예요.'],
['"산왕의 궁전에서"를 만든 그리그는 어느 나라 사람?','노르웨이','독일|이탈리아|오스트리아','극음악 "페르 귄트"에 나오는 곡이에요.'],
['"캐논 라장조"로 유명한 작곡가는?','파헬벨','하이든|비제|슈만','독일의 오르간 연주자이자 작곡가예요.'],
['캐논(돌림노래)은 어떤 음악일까요?','같은 가락을 시간차로 따라 하는 음악','혼자 부르는 음악|가락이 없는 음악|춤만 추는 음악','"다 같이 돌자 동네 한 바퀴"처럼 차례로 따라 불러요.'],
['현악 4중주에 들어가지 않는 악기는?','플루트','바이올린|비올라|첼로','바이올린 둘, 비올라, 첼로로 연주해요.'],
['목관악기가 아닌 것은?','트럼펫','플루트|오보에|클라리넷','트럼펫은 입술 떨림으로 부는 금관악기예요.'],
['오케스트라에서 가장 낮은 소리를 내는 현악기는?','콘트라베이스','바이올린|비올라|첼로','키보다 큰 악기라 서서 연주하기도 해요.'],
['지휘자가 하는 일은?','빠르기와 셈여림을 이끈다','표를 판다|피아노를 옮긴다|노래 가사를 쓴다','손과 지휘봉으로 연주자들의 호흡을 맞춰요.'],
['사물놀이에 쓰는 악기가 아닌 것은?','가야금','꽹과리|장구|징','꽹과리, 징, 장구, 북 네 가지예요.'],
['사물놀이에서 천둥에 견주는 악기는?','꽹과리','징|장구|북','꽹과리는 천둥, 징은 바람, 장구는 비, 북은 구름에 견줘요.'],
['가야금의 줄은 전통적으로 몇 줄?','12줄','6줄|2줄|25줄','요즘은 25줄로 고친 가야금도 있어요.'],
['두 줄을 활로 켜는 우리 악기는?','해금','거문고|가야금|단소','두 줄 사이에 활을 넣어 켜요.'],
['가로로 부는 우리 관악기는?','대금','단소|피리|태평소','대나무로 만든 긴 가로 피리예요.'],
['장구에서 양손을 함께 치는 소리는?','덩','덕|쿵|기덕','덩은 합장단, 덕은 채편, 쿵은 북편 소리예요.'],
['가장 느린 장단은?','진양조장단','자진모리장단|휘모리장단|중중모리장단','진양조가 가장 느리고 휘모리가 아주 빨라요.'],
['아리랑에 잘 어울리는 장단은?','세마치장단','휘모리장단|엇모리장단|단모리장단','한 마디를 크게 세 번 세는 장단이에요.'],
['판소리에서 북으로 장단을 맞추는 사람은?','고수','소리꾼|지휘자|광대','고수는 "얼씨구!" 같은 추임새도 넣어요.'],
['유네스코 인류무형유산에 오른 우리 노래는?','아리랑','애국가|고향의 봄|반달','아리랑은 2012년에 올랐어요.'],
['재즈에서 즉석으로 가락을 만드는 연주는?','즉흥 연주','돌림노래|합창|행진','정해진 악보 없이 그 자리에서 만들어요.'],
['메트로놈은 무엇을 도와줄까요?','일정한 빠르기','음의 높이|소리의 크기|가사 외우기','똑딱똑딱 같은 간격으로 박을 알려 줘요.'],
['소리굽쇠는 무엇을 맞출 때 쓸까요?','음의 높이','빠르기|셈여림|박자표','보통 1초에 440번 떨리는 "라" 음을 내요.'],
['줄이 짧고 팽팽할수록 소리는?','높아진다','낮아진다|안 난다|작아지기만 한다','더 빨리 떨리기 때문이에요. 1초에 떨리는 수가 많을수록 높은 소리예요.'],
['BPM 120은 무슨 뜻일까요?','1분에 120박','1초에 120박|120마디|120명이 연주','1분은 60초이니 1초에 두 박이에요.']];
let Q=null;
function quizStart(){A.stop();const due=Object.keys(save.qz).filter(k=>QZ[k]),txt=shuf(due).slice(0,2).map(Number);for(const i of shuf(QZ.map((_,i)=>i))){if(txt.length>=6)break;if(!txt.includes(i))txt.push(i)}const ins=shuf(Object.keys(INST)).slice(0,4),L=[];txt.forEach((i,k)=>{L.push({t:i});if(ins[k])L.push({i:ins[k]})});Q={L,n:0,ok:0,tot:10,re:false};G.scr='quiz';quizNext()}
function quizNext(){hush();if(Q.n>=Q.tot){Q.star=Q.ok>=9?3:Q.ok>=6?2:1;Q.coin=coin(4+Q.star*4);did('quiz',{});A.fan(Q.star);Q.end=G.t;G.et=G.t;return}const c=Q.L[Q.n];if(c.i){const f=FAM.filter(a=>a.includes(c.i))[0],o=new Set([c.i]);shuf(f).slice(0,2).forEach(v=>o.add(v));for(const v of shuf(Object.keys(INST)))if(o.size<4)o.add(v);Q.c={q:'무슨 악기 소리일까요?',a:INST[c.i][0],o:shuf([...o]).map(v=>INST[v][0]),x:INST[c.i][1],i:c.i};instPlay(c.i)}else{const[q,a,w,x]=QZ[c.t];Q.c={q,a,o:shuf([a,...w.split('|')]),x}}Q.pick=null}
async function instPlay(k){try{const id='i_'+k;Q.snd=Q.snd||{};if(!Q.snd[k])Q.snd[k]=await A.dec(window.MUSIC[id]);if(!Q.c||Q.c.i!==k||G.scr!=='quiz')return;hush();const s=A.ctx.createBufferSource();s.buffer=Q.snd[k];s.connect(A.sfx);s.start();A.ticks.push(s)}catch(e){console.error(e)}}
ACT.qsnd=()=>instPlay(Q.c.i);
// 틀리면 정답과 풀이를 보고 같은 종류의 다른 문제로 바꿔요. 맞혀야 다음으로 넘어가요
ACT.qnext=()=>{Q.re=Q.c.o[Q.pick]!==Q.c.a;if(!Q.re)Q.n++;else{const c=Q.L[Q.n],k=c.i?'i':'t',all=c.i?Object.keys(INST):QZ.map((_,i)=>i),free=all.filter(v=>v!==c[k]&&!Q.L.some(l=>l[k]===v));Q.L[Q.n]={[k]:shuf(free)[0]}}quizNext()};ACT.qre=()=>quizStart();
ACT.qa=b=>{if(Q.pick!==null)return;Q.pick=+b;const c=Q.L[Q.n],r=Q.c.o[+b]===Q.c.a;window.PGPlay?.quiz(r,'music');if(r){if(!Q.re)Q.ok++;bump('quiz');A.fan(1);if(c.t!==undefined)delete save.qz[c.t]}else{A.tone(247,0,.3,.12);if(c.t!==undefined)save.qz[c.t]=1}store()};
SCR.quiz=()=>{const[p,,top]=head('음악 퀴즈','jazz');if(Q.end){endBox(Q.star===3?'음악 박사님!':Q.star===2?'많이 알고 있어요!':'하나씩 배우는 중!',Q.star,[`${Q.tot}문제 가운데 ${Q.ok}개를 한 번에 맞혔어요`,`음표 조각 +${Q.coin} · 틀린 문제는 다음에 또 나와요`],[['qre','한 번 더','#6a45c9','#fff'],['plabs','다른 놀이 고르기']],'#4f2ba6');return}
 const c=Q.c,w=Math.min(860,W-2*p),x=(W-w)/2,qh=Math.min(H*(H<480?.3:.26),190),f=Math.max(17,Math.min(28,w*.036,H*.05));panel(x,top,w,qh,20,.95);text(cx,`${Q.n+1}/${Q.tot}`,x+w-16,top+f*.9,f*.7,SUB,{w:900,al:'right',bl:'middle'});const lh=f*1.4,nh=wrapT(cx,c.q,0,0,f,INK,w*.86,lh,{w:900,dry:1});wrapT(cx,c.q,x+w/2,top+(c.i?qh*.34:qh*.52)-nh/2+lh/2,f,INK,w*.86,lh,{w:900,al:'center',bl:'middle'});if(c.i){const bw=Math.min(240,w*.6);btn('qsnd',x+w/2-bw/2,top+qh*.52,bw,Math.min(56,qh*.38),'🔊 다시 듣기',{col:'#6a45c9',ink:'#fff',size:21})}
 const g=p*.7,co=land?2:1,ro=4/co,foot=H<480?78:Math.max(100,H*.2),oy=top+qh+p,ow=(w-g*(co-1))/co,oh=Math.min(92,(H-oy-foot-p*1.5-g*(ro-1))/ro);c.o.forEach((o,i)=>{const on=Q.pick!==null,good=on&&o===c.a,bad=on&&i===Q.pick&&!good;btn('qa:'+i,x+(i%co)*(ow+g),oy+Math.floor(i/co)*(oh+g),ow,oh,'',{col:good?'#c9f2d5':bad?'#ffd9dc':'#fff',edge:good?'#2fa86a':bad?'#d8375a':0,r:16,draw:(x,y,w,h)=>text(cx,o,x+w/2,y+h*.5,Math.min(23,h*.36),INK,{w:900,al:'center',bl:'middle',max:w*.92})})});
 if(Q.pick!==null){const fy=H-foot-p*.6,ok=c.o[Q.pick]===c.a,bw=Math.min(190,w*.32);panel(x,fy,w,foot,18,.97);text(cx,ok?'정답이에요!':`정답은 '${c.a}'`,x+18,fy+foot*.24,f*.86,ok?'#1c7a4c':'#b8303f',{w:900,bl:'middle',max:w-bw-40});wrapT(cx,c.x,x+18,fy+foot*.54,Math.min(17,f*.74),'#3a4662',w-bw-44,Math.min(24,f*1.02),{bl:'middle'});btn('qnext',x+w-bw-12,fy+foot*.25,bw,foot*.5,!ok?'다른 문제':Q.n+1<Q.tot?'다음':'결과 보기',{col:'#6a45c9',ink:'#fff'})}};
