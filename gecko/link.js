'use strict';
// 게코와 불씨: 태블릿 두 대 리듬 겨루기. 같은 곡을 같은 순간에 시작하고, 난이도는 각자 골라요 (연결은 놀이터 link 폴더)
// 불씨가 꺼지지 않고, 더 정확하게 친 쪽이 이겨요. 겨루기 점수는 시우의 별과 기록에 남지 않아요
const LKG={M:null,mine:null,foe:null,tm:0};
const lkPct=a=>(Math.round(a*1000)/10)+'%';
function lkAcc(run){if(run.kid)return Math.min(1,(run.kn||0)/run.taps);const s=run.S,n=s.p+s.g+s.o+s.m;return n?acc(run):0}
async function lkStart(M){const kid=M.mode==='kid',id=String(M.pick),on=()=>LKG.M===M;Object.assign(LKG,{M,mine:null,foe:null,f:{p:0,a:0}});A.wake();A.stop(.1);G.run=null;G.prac=0;G.scr='lkwait';G.lkId=id;
 const d=kid?'k':await M.choose('난이도를 골라요',[{id:'e',i:'🌱',n:'쉬움',c:'#2fa86a'},{id:'n',i:'🔥',n:'보통',c:'#f08a1d'},{id:'h',i:'⚡',n:'어려움',c:'#d8375a'}],'친구와 달라도 괜찮아요. 더 정확하게 친 쪽이 이겨요.');if(!on())return;
 M.tell('🎵 음악을 준비하고 있어요');try{await A.loadKit();await A.load(id)}catch(e){console.error(e);if(on())M.leave('음악을 불러오지 못했어요. 인터넷이 켜져 있는지 어른과 확인해요.');return}if(!on())return;M.tell('');
 await M.sync();if(!on())return;begin(id,d,0,{mod:'',kid:kid?(M.kid==='rinwoo'?'r':'y'):''});G.run.link=1;
 clearInterval(LKG.tm);LKG.tm=setInterval(()=>{const r=G.run;if(!on()||!r||!r.link){clearInterval(LKG.tm);return}const p=Math.max(0,(r.i+1)/r.T.length),a=lkAcc(r);if(!r.done)M.fast([p,a,r.combo]);lkBar(p,a)},600)}
function lkBar(p,a){const t=q=>G.run&&G.run.kid?'⭐ '+Math.round(q*G.run.taps):lkPct(q),f=LKG.foe?{p:1,a:LKG.foe.a}:LKG.f;LKG.M.bar({p,t:t(a)},{p:f.p,t:t(f.a)})}
function lkCheck(){const{M,mine:a,foe:b}=LKG;if(!M||!a)return;if(!b){M.tell(`🎵 ${M.jo(M.foe,'이가')} 아직 연주하고 있어요`);return}M.tell('');clearInterval(LKG.tm);lkBar(1,a.a);
 const x=Math.round(a.a*1000),y=Math.round(b.a*1000),w=x!==y?x-y:a.c-b.c;setTimeout(()=>{if(LKG.M===M)M.end(w>0?'me':w<0?'foe':'draw',(G.run&&G.run.kid?`나 ⭐ ${Math.round(a.a*G.run.taps)}개, 친구 ⭐ ${Math.round(b.a*G.run.taps)}개`:`나 ${lkPct(a.a)}, 친구 ${lkPct(b.a)}`)+(x===y&&w?` (콤보 ${a.c} 대 ${b.c})`:''))},900)}
// 겨루는 동안에는 불씨가 꺼지지 않고, 곡이 끝나면 결과 화면 대신 친구를 기다려요
const lkHurt0=hurt,lkWin0=win,lkPause0=doPause;
hurt=(run,n)=>{if(!run.link)lkHurt0(run,n)};
win=run=>{if(!run.link){lkWin0(run);return}if(run.done)return;run.done=G.t;run.acc=lkAcc(run);A.fan(3);const M=LKG.M;if(!M)return;LKG.mine={a:run.acc,c:run.combo>run.best?run.combo:run.best};setTimeout(()=>{if(LKG.M!==M)return;M.send({a:LKG.mine.a,c:LKG.mine.c});lkCheck()},1500)};
doPause=()=>{if(G.scr==='play'&&G.run&&G.run.link){if(!G.run.done){G.scr='lkpause';A.stop(.08)}return}lkPause0()};
SCR.lkwait=()=>{drawBG(cx,getBG(TH[G.lkId]?G.lkId:'hero'),G.t*14,0,W,H)};
SCR.lkpause=(p,dt)=>{drawPlay(p,dt);dim();const w=Math.min(420,W*.86),h=Math.min(210,H*.6),[x,y]=box(w,h);text(cx,'잠깐 쉬는 중',W/2,y+h*.26,h*.17,INK,{w:900,al:'center',bl:'middle'});btn('resume',x+w*.08,y+h*.5,w*.84,h*.34,'이어서 하기',{col:TH[G.run.id].ac,ink:'#fff'})};
const lkLobby=window.PGLobby&&PGLobby({game:'gecko',title:'리듬 겨루기',place:{top:'auto',bottom:'36px',width:'min(470px,calc(100vw - 16px))'},
 modes:[{id:'song',i:'🎵',n:'리듬 겨루기',s:'같은 곡을 누가 더 정확하게?',ask:'어떤 곡으로 겨룰까요?',picks:()=>SONGS.map(s=>({id:s.id,n:s.name,s:s.genre,c:TH[s.id].ac}))},
  {id:'kid',i:'🧸',n:'동요 콩콩',s:'동생도 쉽게 할 수 있어요',ask:'어떤 노래로 할까요?',picks:()=>KS.map(([id,n,i,c])=>({id,i,n,s:'동요',c}))}],
 start:lkStart,fast(d){if(Array.isArray(d)&&LKG.f&&Number.isFinite(d[0])&&Number.isFinite(d[1]))LKG.f={p:d[0],a:d[1]}},
 msg(d){if(d&&Number.isFinite(d.a)){LKG.foe={a:Math.max(0,Math.min(1,d.a)),c:d.c|0};lkCheck()}},
 stop(){clearInterval(LKG.tm);LKG.M=null;A.stop(.2);G.run=null;goto('home')}});
ACT.link=()=>{A.wake();A.stop(.2);lkLobby.open()};
