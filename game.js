{
const $=i=>document.getElementById(i),T=TOPICS,EVERY=[],isOff=(k,i)=>OFF[k]?.includes(i),LINK=/\.github\.io$/.test(location.hostname)?location.origin+location.pathname.replace(/index\.html$/,''):location.origin+location.pathname;
for(const k in Q)Q[k].forEach((q,i)=>EVERY.push({...q,k,i,id:k+'-'+i}));
// EVERY has all questions, so that old saved games still open. ALL has only the ones that the game asks
const ALL=EVERY.filter(q=>!isOff(q.k,q.i)),size=k=>ALL.filter(q=>q.k==k).length;
const by=Object.fromEntries(EVERY.map(q=>[q.id,q])),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let store={best:null,miss:[],top:{},got:[],cur:null,tune:'rain',tv:0,vol:55,snd:true,name:'',pts:0,run:0,runb:0,rush:0,daily:null,days:0,asked:false,duck:[],board:{},mod:'soc',bests:{},dm:{},wr:{},seen:{}};
try{store={...store,...JSON.parse(localStorage.getItem('slx')||'{}')}}catch(e){}
// the modules. c: the letter in front of a challenge code. Each module has ten topics, one for each part of the sweater
const MOD={soc:{n:'Sociolinguistics',c:'',w:'sociolinguistics',nt:'The real exam asks you to write answers. Use this game to check that you understand the ideas, then practise writing with the study book. These questions were made for revision. They are not from the teacher.'},
 sla:{n:'SLA',c:'S',w:'SLA',nt:'These questions were made for revision from the lecturer’s eight slide files. The part on individual differences comes from published research. They are not from the lecturer. Many written questions come from the class forum. We do not know the form of the exam yet, so practise both choosing and writing.'},
 rm:{n:'Research Methods',c:'R',w:'research methods',nt:'In the exam you may have to name a method, explain it and give the rationale. After a round, choose one question and say all three parts aloud or write them. These questions were made for revision from the slides and Dörnyei (2007). They are not from the teacher, but two of them use her practice scenarios.'}};
// the study books. The GitHub page downloads the PDF files; this page cannot, so it opens the same pages as pictures
const BOOK={soc:['Sociolinguistics_Final_Exam_Study_Book.pdf',44],rm:['Research_Methods_Final_Exam_Study_Book.pdf',30],sla:['SLA_Final_Exam_Study_Book.pdf',24]},WEB=!/(^|\.)claude\.ai$|claudeusercontent/.test(location.hostname)&&!window.claude;
const mo=()=>MOD[store.mod]?store.mod:'soc',mk=k=>T[k].m||'soc',KS=(m=mo())=>Object.keys(T).filter(k=>mk(k)==m),POOL=(m=mo())=>ALL.filter(q=>mk(q.k)==m);
const pc=a=>a.length?Math.floor(a.filter(q=>store.got.includes(q.id)).length/a.length*100):0,misses=()=>store.miss.filter(i=>by[i]&&!isOff(by[i].k,by[i].i)&&mk(by[i].k)==mo());
const today=(m=mo())=>m=='soc'?store.daily:store.dm[m],best=()=>mo()=='soc'?store.best:store.bests[mo()];
const save=()=>{try{localStorage.setItem('slx',JSON.stringify(store))}catch(e){}};
// a random source that gives the same questions to everybody who has the same word
const seeded=w=>{let h=2166136261;for(const c of w)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mix=(a,r=Math.random)=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(r()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const day=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---- the repeating winter pattern beside the questions
const TREE=[0,1,1,2,1,3,2,4,5],C={r:'#8F2635',c:'#FBEFCF',o:'#CC6E45',d:'#6B1722',n:'#A33A47'},m_=(a,n)=>((a%n)+n)%n;
const R=46,cell=(x,y)=>{
 const cross=y0=>{const dx=Math.abs(m_(x+3,7)-3),dy=Math.abs(y-y0);return dy>1?0:dx==0?'c':dy==0?'o':0};
 if(y<3)return cross(1);if(y>42)return cross(44);
 const tree=y0=>{const h=y-y0,dx=Math.abs(m_(x+7,14)-7);return h<0||h>9?0:h==9?(dx==0?'o':0):dx<=TREE[h]?'c':0};
 if(y>3&&y<14)return tree(4);if(y>32&&y<43)return tree(33);
 if(y==13||y==32)return m_(x,4)<2?'o':0;
 const a=Math.abs(m_(x+14,28)-14),b=Math.abs(y-23),g=Math.abs(m_(x,28)-14);
 if(g+b==3||a+b==0)return'o';if(a+b<3)return 0;
 if(b==0&&a<=9||a==0&&b<=8||a==b&&a<=6)return'c';if((a<=1&&b<=6||b<=1&&a<=7)||(a+b<=5))return'c';if(Math.abs(a-b)==1&&a+b<=9)return'c';return 0};
// one knitted stitch, painted once per colour as two twisted strands of wool
const WOOL={},rgb=(c,k)=>'rgb('+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*k)))).join()+')';
function wool(c){if(WOOL[c])return WOOL[c];const cv=document.createElement('canvas');cv.width=64;cv.height=92;const g=cv.getContext('2d');
 for(const m of[1,-1]){g.save();if(m<0){g.translate(64,0);g.scale(-1,1)}g.beginPath();g.moveTo(3,8);g.bezierCurveTo(8,-4,22,2,27,16);g.bezierCurveTo(34,38,37,62,33,88);g.bezierCurveTo(24,84,10,60,4,36);g.bezierCurveTo(1,24,1,14,3,8);g.closePath();
  const l=g.createLinearGradient(2,40,36,28);l.addColorStop(0,rgb(c,.52));l.addColorStop(.28,rgb(c,.95));l.addColorStop(.55,rgb(c,1.16));l.addColorStop(.82,rgb(c,.86));l.addColorStop(1,rgb(c,.42));g.fillStyle=l;g.fill();g.clip();
  for(let i=0;i<9;i++){g.beginPath();const y=-6+i*11;g.moveTo(-2,y+16);g.quadraticCurveTo(16,y+15,38,y-4);g.lineWidth=i%2?2.2:3.4;g.strokeStyle=i%2?rgb(c,1.32):rgb(c,.6);g.globalAlpha=.34;g.stroke()}
  g.globalAlpha=.3;g.lineWidth=.8;for(let i=0;i<26;i++){const x=(i*37)%34,y=(i*53)%84;g.beginPath();g.moveTo(x,y);g.lineTo(x+7,y-5+(i%3)*3);g.strokeStyle=i%2?rgb(c,1.5):rgb(c,.45);g.stroke()}
  g.restore()}return WOOL[c]=cv}
const stitch=(g,X,Y,s,c)=>{g.fillStyle=rgb(c,.3);g.fillRect(X,Y,s+.5,s+.5);g.drawImage(wool(c),X-s*.03,Y-s*.12,s*1.06,s*1.42)};
const canvas=(cv,w,h)=>{const d=Math.min(2,devicePixelRatio||1);cv.style.height=h+'px';cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d');g.scale(d,d);g.lineCap='round';return g};
let frame=0;
function knit(cv,st,n,fit,fresh,tall){const w=cv.clientWidth;if(!w)return;cancelAnimationFrame(frame);const as=!fit,s=fit?Math.max(8,Math.min(13,w/80)):Math.max(w/28,innerWidth>820?innerHeight/R:0),H=Math.round(R*s);
 const h=Math.min(H,as?cv.parentElement.clientHeight:tall?s*14:Math.max(190,innerHeight*.36)),g=canvas(cv,w,h);g.lineWidth=s*.4;
 const cols=Math.ceil(w/s)+1,off=Math.round(cols/2),done=st.length;let sh=0;
 if(tall)sh=H-h;else if(h<H&&!as)sh=(H-h)/2;else if(h<H)sh=Math.max(0,Math.min(H-h,(R-Math.floor(done*R/n)-3)*s));
 const wait=[];
 for(let y=R-1;y>=0;y--){const Y=y*s-sh;if(Y<-s||Y>h)continue;const k=Math.min(n-1,Math.floor((R-1-y)*n/R)),v=k<done?st[k]:null;
  for(let x=0;x<cols;x++){const c=cell(x-off,y),col=v===null?C.d:v===1?C[c||'r']:v===0?'#4A0D16':C.n;
   if(fresh&&!calm&&k==done-1){stitch(g,x*s,Y,s,C.d);wait.push([x*s,Y,col])}else stitch(g,x*s,Y,s,col)}}
 // a longer streak knits faster
 if(wait.length){const per=Math.ceil(wait.length/(store.run>=10?8:store.run>=5?16:store.run>=3?26:42));let i=0;const go=()=>{for(let j=0;j<per&&i<wait.length;j++)stitch(g,...wait[i].slice(0,2),s,wait[i++][2]);if(i<wait.length)frame=requestAnimationFrame(go)};go()}}

// ---- the jumper: ten parts, one for each topic
const JW=75,JH=57,PART={beal:'Collar',lt:'Shoulders',c3:'Top band',c9:'Chest',c1:'Body',intro:'Bottom edge',c2:'Left sleeve',c5:'Right sleeve',c7:'Left cuff',myth:'Right cuff'};
const SLOT=['intro','c1','c2','c3','beal','c5','c7','c9','lt','myth'],slot=k=>SLOT[KS(mk(k)).indexOf(k)],part=k=>PART[slot(k)],topicAt=p=>KS()[SLOT.indexOf(p)];
const where=(x,y)=>{const dx=x-37,a=Math.abs(dx);if(y<0||y>=JH)return 0;if(y<7)return a<=8?'beal':0;
 if(y>=12&&y<48&&a>17){const c=20.5+(y-12)*.3;if(Math.abs(a-c)<=(y<41?5.5:4.4))return y<41?(dx<0?'c2':'c5'):(dx<0?'c7':'myth')}
 if(y<16)return a<=Math.min(17,9+(y-7)*1.5)?'lt':0;if(a>17)return 0;return y<27?'c3':y<39?'c9':y<51?'c1':a<17?'intro':0};
const dye=(p,x,y)=>{const X=x-37,cr='#FFF3D2',rd='#A12536',gn='#33684A',co='#C4602E',go='#E0A33A';
 if(p=='beal')return x%2?go:'#C98B24';if(p=='intro')return x%2?rd:'#7F1B2A';if(p=='c7'||p=='myth')return x%2?go:'#C98B24';
 if(p=='lt')return y%4==1&&m_(X,4)==(y%8==1?0:2)?cr:rd;
 if(p=='c3'){const a=Math.abs(m_(X+5,10)-5)+Math.abs(y-21);return a==4||a<=1?cr:y==16||y==26?'#7F1B2A':co}
 if(p=='c9'){const h=y-28,dx=Math.abs(m_(X+6,12)-6);return h>=0&&h<9&&dx<=TREE[h]?cr:h==9&&!dx?go:rd}
 if(p=='c1'){const z=Math.abs(m_(X,8)-4);return y-41==z?cr:y-45==z?go:gn}
 return m_(y,10)==2||m_(y,10)==6?cr:m_(y,10)==4&&x%2?go:gn};
const CELLS={};for(let y=JH-1;y>=0;y--)for(let x=0;x<JW;x++){const p=where(x,y);if(p)(CELLS[p]=CELLS[p]||[]).push([x,y])}
function jumper(){const cv=$('jump'),w=cv.clientWidth;if(!w)return;const s=w/JW,g=canvas(cv,w,JH*s);g.lineWidth=s*.42;
 for(const p in CELLS){const n=CELLS[p].length*has(topicAt(p))/size(topicAt(p));CELLS[p].forEach(([x,y],i)=>stitch(g,x*s,y*s,s,i<n?dye(p,x,y):dye(p,x,y)=='#FFF3D2'?'#EFE3CB':'#D3C2A0'))}
 // soft folds, so that the wool looks as if it hangs
 g.globalCompositeOperation='source-atop';const fold=(x,y,a,b,r)=>{const q=g.createRadialGradient(x*s,y*s,0,x*s,y*s,r*s);q.addColorStop(0,`rgba(${a},${b})`);q.addColorStop(1,`rgba(${a},0)`);g.fillStyle=q;g.fillRect(0,0,JW*s,JH*s)};
 for(const[x,y,b,r]of[[20,30,.42,8],[54,30,.42,8],[20,50,.3,9],[54,50,.34,10],[37,8,.34,8],[14,44,.3,8],[61,44,.3,8],[30,54,.2,9]])fold(x,y,'20,8,4',b,r);for(const[x,y,b,r]of[[32,28,.16,13],[43,44,.12,12],[11,28,.14,8],[64,27,.14,8]])fold(x,y,'255,246,230',b,r);
 g.globalCompositeOperation='source-over'}
$('jump').onclick=e=>{const b=$('jump').getBoundingClientRect(),s=b.width/JW,x=Math.floor((e.clientX-b.left)/s),y=Math.floor((e.clientY-b.top)/s);const p=where(x,y);if(p)round(topicAt(p))};

// ---- the duck
// ---- the cat, a professor who is hard to impress, and the gorilla, a crazy coach with too much coffee
const PURR=['Right! Nobody warned me!','Right! I have forgotten how to blink.','Right! Did you read the BOOK?','Right! Aferîn! I need to lie down.','Right! My whole face is surprised. Look.','Right! I will remember this for all nine lives.'],
HISS=['No! What did I just see?','No! I read that answer, and now I look like this.','No! Even the duck knew that one.','No! My left eye is still looking for the right answer.','No! That cost me one of my nine lives.','No! Read this, please. I cannot close my eyes.'],
COACH=['I had eleven coffees. I am very calm.','I fought a tree today. The tree said sorry.','Somebody told me to relax. I ate his chair.','I do not blink. You should not blink either.','My banana believes in you. I am still thinking.','You have 60 seconds. I have all day.'];
const calmQ=q=>!/African American|Black|Iggy|gang girls/i.test(q.q+q.o.join()+q.e);
const any=a=>a[Math.random()*a.length|0];
// n: myth number, s: what the duck says, t: the answer that beats it, b: his reply, p: the proof, x: myths too close to use as wrong answers
const DUCK=[
{n:1,s:'Words must keep their first meaning!',t:'A meaning is an agreement between people, and it can change',b:'But a real word never changes!',p:'“Nice” once meant “foolish”',x:[21]},
{n:2,s:'You can’t do science in Kurdish!',t:'Any language can build or borrow the new words it needs',b:'But great languages are born with science words!',p:'Latin also had to build its science words',x:[10,13]},
{n:3,s:'TV is destroying English!',t:'The media mostly show and spread what people already say',b:'But “between you and I” is a new mistake from TV!',p:'“Between you and I” is already in Shakespeare',x:[8,14]},
{n:4,s:'French is logical!',t:'A person can be clear or unclear in every language',b:'But in French, everything is clear!',p:'<i>Ver, verre, vert</i> and <i>vers</i> all sound the same',x:[10,16]},
{n:5,s:'English spelling is chaos!',t:'Spelling has patterns and keeps word families together',b:'But the “g” in “sign” does nothing!',p:'You can hear that letter in the word <i>signal</i>',x:[10]},
{n:6,s:'Women talk too much!',t:'It depends on the situation, and men often talk more in public',b:'But everybody knows it!',p:'In 63 studies, women talked more in only two',x:[]},
{n:7,s:'Some languages are just too hard!',t:'It depends on which language you learned first',b:'But Norwegian is hard for everybody!',p:'It is easy for a Swede, but not for a Czech',x:[]},
{n:8,s:'Young people can’t speak or write any more!',t:'People have complained about this for centuries',b:'But long ago, everybody could write!',p:'In 1850, 46% of brides could not write their names',x:[3,1]},
{n:10,s:'Some languages have no grammar!',t:'Without rules, nobody could understand who did what',b:'But I have never seen a Māori grammar rule!',p:'Māori uses small words where Latin uses endings',x:[2,13,4]},
{n:11,s:'Italian is beautiful and German is ugly!',t:'The beauty comes from what we think about the speakers',b:'But all listeners like the same sounds!',p:'Arab listeners preferred Arabic to Hebrew',x:[20,14]},
{n:13,s:'African American English is just bad English!',t:'It is a variety with its own strong rules',b:'But “they be talking” is just a mistake!',p:'That “be” has a regular meaning: they do it often',x:[2,10]},
{n:14,s:'Two negatives make a yes!',t:'A second negative makes the “no” stronger',b:'But no great writer does this!',p:'Shakespeare used double negatives too',x:[3,16]},
{n:16,s:'Never say “It is me”!',t:'That rule was copied from Latin, and English is not Latin',b:'But no other language says it like that!',p:'French people say <i>c’est moi</i>',x:[4,14]},
{n:18,s:'Spanish people speak too fast!',t:'In normal talk, the number of sounds per second is similar',b:'But my ears tell me that it is fast!',p:'We can’t hear where the words end, so it only seems fast',x:[]},
{n:20,s:'Everyone has an accent except me!',t:'The standard is an accent too, but it has more power',b:'But I have never heard my accent!',p:'People often notice their own when they move away',x:[11]},
{n:21,s:'Americans are destroying English!',t:'Both kinds of English come from the same older English',b:'But American words are all new!',p:'<i>Gotten</i> is an old form that Americans kept',x:[1]}];
let D=null;
function fight(n){const list=DUCK.filter(d=>!store.duck.includes(d.n)),d=DUCK.find(q=>q.n==n)||(list.length?mix(list)[0]:mix(DUCK)[0]);D={d,r:0,a:null};
 const far=f=>mix(DUCK.filter(q=>q!=d&&!d.x.includes(q.n)&&!q.x.includes(d.n))).slice(0,3).map(q=>q[f]);D.o=[mix([d.t,...far('t')]),mix([d.p,...far('p')])];show('duck');duckDraw();Music.ping('quack')}
function duckDraw(){const d=D.d,right=D.r?d.p:d.t,an=D.a!==null,good=an&&D.a==right,won=good&&D.r;
 $('dn').textContent=store.duck.length+' of 16 beaten';
 $('ds').textContent=won?'Fine. You win. Quack.':an&&!good?'Ha! I knew it. Quack!':D.r?d.b:d.s;
 $('dq').textContent=D.r?'Now give him the proof.':'Which answer beats this myth?';
 $('do').innerHTML=D.o[D.r].map((o,i)=>`<button data-i="${i}" class="${an?(o==right?'ok':o==D.a?'no':''):''}" ${an?'disabled':''}>${o}</button>`).join('');
 $('df').innerHTML=!an?'':won?`<b>Myth ${d.n} is beaten.</b> You gave a reason and a proof. That is what the exam wants.`:good?'<b>Good answer.</b> But the duck is not finished.':`<b>The duck wins this time.</b> The best answer is: ${right}.`;
 $('dnx').hidden=!an;$('dnx').textContent=good&&!D.r?'Listen to the duck':good?(store.duck.length>15?'Fight again':'Next myth'):'Try this myth again';
 $('eggs').innerHTML=DUCK.map(q=>`<button data-n="${q.n}" class="${store.duck.includes(q.n)?'won':''}">${q.n}. ${q.s}</button>`).join('')}
$('do').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;D.a=D.o[D.r][+b.dataset.i];const ok=D.a==(D.r?D.d.p:D.d.t);
 if(ok&&D.r){if(!store.duck.includes(D.d.n)){store.duck.push(D.d.n);store.pts+=50}save();Music.ping(store.duck.length>15?'win':'ok')}else Music.ping(ok?'s3':'duckno');duckDraw();$('dnx').focus({preventScroll:true})};
$('dnx').onclick=()=>{const good=D.a==(D.r?D.d.p:D.d.t);if(good&&!D.r){D.r=1;D.a=null;duckDraw();Music.ping('quack')}else fight(good?0:D.d.n);scrollTo(0,0)};
$('eggs').onclick=e=>{const b=e.target.closest('button');if(b)fight(+b.dataset.n)};$('dx').onclick=()=>home();

// ---- the quiz. modes: exam, topic, miss, daily, duel, rush
let G=null,tick=0;const VIEWS=['home','play','end','duck','board','duel','sweater','ready','write','read'];
const show=v=>{for(const i of VIEWS)$(i).hidden=i!=v;document.body.classList.toggle('pl',v=='play');if(v=='duel'){$('unb').hidden=false;$('uh').textContent='Challenge a friend';$('uc').textContent='Did a friend send you a code?'}if(v!='play')clearInterval(tick);scrollTo(0,0)};
// keep the unfinished game on this device; the clock stops while the page is closed
const keep=()=>{if(G&&!G.over&&G.mode!='rush'){G.left=G.end?Math.max(0,G.end-Date.now()):0;store.cur=G;save()}};
const make=r=>q=>({id:q.id,o:mix([0,1,2,3],r),a:null,h:0,x:[]});
function start(mode,list,o={}){G={mode,m:o.m||mo(),k:null,i:0,got:0,q:list.map(make(o.r)),end:mode=='exam'?Date.now()+18e5:mode=='rush'?Date.now()+6e4:0,...o};delete G.r;run()}
function run(){store.mod=MOD[G.m]?G.m:'soc';show('play');if(G.end)tick=setInterval(clock,250);clock();draw()}
function clock(){const t=$('tm');if(!G||!G.end){t.textContent='';return}const s=Math.max(0,Math.ceil((G.end-Date.now())/1e3));t.textContent=G.mode=='rush'?s+' seconds':(s/60|0)+':'+String(s%60).padStart(2,'0')+' left';t.classList.toggle('lo',s<=(G.mode=='rush'?10:60));if(!s)finish();else if(s%5==0)keep()}
const ok=e=>e.a===0,fair=()=>['daily','duel','rush'].includes(G.mode);
function draw(foc,fresh){keep();const e=G.q[G.i],q=by[e.id],ex=G.mode=='exam',ru=G.mode=='rush',an=e.a!==null,n=G.q.length;
 $('no').textContent=ru?G.got+' right':(G.i+1)+' of '+n;$('sk').textContent=!ex&&store.run>1?store.run+' in a row':'';$('sk').className=store.run>=3?'hot':'';$('quit').textContent=ru?'Stop':'Save and leave';$('qt').innerHTML=q.q;
 $('cht').innerHTML=q.g?`<div class="ch"><p>${q.g.t}</p>${q.g.r.map(([l,v,k])=>`<div>${l}<span style="--v:${v/q.g.m*100};--k:${k?'#BF5A28':'#7A1B28'}">${v}</span></div>`).join('')}</div>`:'';
 $('op').innerHTML=e.o.map((o,i)=>{let c='';if(ex)c=e.a===o?'sel':'';else if(an)c=o===0?'ok':e.a===o?'no':'';if(e.x.includes(o)&&!an)c='out';return`<button data-o="${o}" class="${c}" ${(!ex&&an)||c=='out'?'disabled':''}><i>${'ABCD'[i]}</i><span>${q.o[o]}</span></button>`}).join('');
 $('fb').innerHTML=ru?(an&&!ok(e)?'<b>3 seconds lost.</b>':''):!ex&&an?`<div class="c"><img src="cat.webp" alt="A cat with wide, shocked eyes"><div><small>The Cat</small><b>${e.say}</b>${e.p?`+${e.p} points. `:''}${q.e}</div></div>`:e.h?`<div class="c"><img src="cat.webp" alt="A cat with wide, shocked eyes"><div><small>The Cat</small><b>Psst. A hint.</b>${q.h}</div></div>`:'';
 $('back').hidden=!ex;$('back').disabled=!G.i;$('hint').hidden=ex||fair()||an||e.h>2;$('hint').textContent=e.h?'Remove a wrong answer':'Give me a hint';
 const last=G.i==n-1,left=G.q.filter(z=>z.a===null).length;$('next').hidden=ru||(!ex&&!an);$('next').textContent=last?(ex&&left?`Finish (${left} not answered)`:'See my result'):ex&&!an?'Skip':'Next';
 const st=G.q.filter(z=>z.a!==null).map(z=>ex?2:ok(z)?1:0);knit($('knit'),ru?Array(Math.min(20,G.got)).fill(1):st,ru?20:n,0,fresh);if(foc){$('qt').focus({preventScroll:true});scrollTo(0,0)}}
$('op').onclick=ev=>{const b=ev.target.closest('button');if(b&&!b.disabled)pick(+b.dataset.o)};
// points: 10 for a new right answer (5 with a hint), 2 for one you had before, plus a streak bonus
function award(e){store.seen[e.id]=met({id:e.id})+1;const good=ok(e),m=new Set(store.miss),had=store.got.includes(e.id);e.p=0;
 if(good){m.delete(e.id);if(G.mode!='rush'&&!had)store.got.push(e.id);e.p=had?2:G.mode=='rush'?3:e.h?5:10;if(G.mode!='exam'){store.run++;store.runb=Math.max(store.runb,store.run);e.p+=store.run>=10?5:store.run>=5?3:store.run>=3?1:0}store.pts+=e.p}
 else{m.add(e.id);if(G.mode!='exam')store.run=0}store.miss=[...m]}
function pick(o){const e=G.q[G.i];if(e.x.includes(o))return;if(G.mode=='exam'){e.a=o;Music.ping('tap');return draw()}if(e.a!==null)return;e.a=o;award(e);e.say=any((ok(e)?PURR:HISS).filter(z=>z!=G.said));G.said=e.say;save();
 const g=ok(e),r=store.run;Music.ping(!g?(G.mode!='rush'&&Math.random()<.25?'oops':'no'):G.mode=='rush'?'tap':r%10==0?'win':r==5?'s5':r==3?'s3':'ok');
 if(G.mode=='rush'){if(g)G.got++;else G.end-=3e3;draw(0,g);const me=G;setTimeout(()=>{if(G!==me||G.over)return;if(G.i<G.q.length-1){G.i++;draw()}else finish()},g?280:900);return}
 draw(0,g);$('next').focus({preventScroll:true})}
const has=k=>ALL.filter(q=>q.k==k&&store.got.includes(q.id)).length;
// questions that you have met the fewest times come first
const met=q=>store.seen[q.id]||(store.got.includes(q.id)||store.miss.includes(q.id)?1:0),fresh=a=>mix(a).sort((x,y)=>met(x)-met(y));
function round(k){const a=ALL.filter(q=>q.k==k),n=a.filter(q=>!store.got.includes(q.id)),b=n.length?n:a;start('topic',mix(fresh(b).slice(0,Math.ceil(b.length/Math.ceil(b.length/10)))),{k})}
$('hint').onclick=()=>{const e=G.q[G.i];if(e.h++){const w=mix([1,2,3].filter(o=>!e.x.includes(o)));e.x.push(w[0])}else Music.ping('meow');draw()};
$('next').onclick=()=>{Music.hush();if(G.i<G.q.length-1){G.i++;draw(1)}else finish()};$('back').onclick=()=>{if(G.i){G.i--;draw(1)}};
$('quit').onclick=()=>{if(G.mode=='rush')return finish();keep();home()};addEventListener('pagehide',keep);
$('cont').onclick=()=>{G=store.cur;if(G.end)G.end=Date.now()+G.left;run()};
const newExam=()=>start('exam',mix(KS().flatMap(k=>fresh(ALL.filter(q=>q.k==k)).slice(0,T[k].x))));
const rush=()=>{G=null;show('ready');$('rt').textContent=any(COACH);Music.ping('gorilla')},rushGo=()=>start('rush',fresh(POOL().filter(q=>!q.g&&q.q.length<150&&calmQ(q))));
function daily(){const d=day(),m=mo(),o=today();if(o&&o.d==d){G={mode:'daily',m,over:1,old:1,q:o.q,k:null};return finish()}const r=seeded('daily'+(m=='soc'?'':m)+d),ks=mix(KS(),r).slice(0,5);start('daily',ks.map(k=>mix(ALL.filter(q=>q.k==k),r)[0]),{r,d})}
const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',newCode=()=>MOD[mo()].c+Array.from({length:5},()=>AB[Math.random()*AB.length|0]).join('');
const codeMod=c=>c.length==5?'soc':Object.keys(MOD).find(m=>MOD[m].c&&MOD[m].c==c[0]);
function duel(code,foe){const m=codeMod(code),r=seeded('duel'+code);start('duel',mix(KS(m),r).map(k=>mix(ALL.filter(q=>q.k==k&&calmQ(q)),r)[0]),{r,code,foe,m})}
const readDuel=s=>{const m=/([A-HJ-NP-Z2-9]{5,6})(?:-(10|\d))?$/i.exec(s.trim());return m&&codeMod(m[1].toUpperCase())&&[m[1].toUpperCase(),m[2]===undefined?null:+m[2]]};

function finish(){clearInterval(tick);const ru=G.mode=='rush',qs=ru?G.q.filter(e=>e.a!==null):G.q,s=qs.filter(ok).length,n=qs.length,p=n?s/n*100:0,first=!G.over,oldRush=store.rush;
 if(first){G.over=1;if(!ru)store.cur=null;if(G.mode=='exam'){G.q.forEach(award);const b=Math.max(best()||0,s);if(mo()=='soc')store.best=b;else store.bests[mo()]=b}
  if(G.mode=='daily'){const o={d:G.d,s,q:G.q};if(mo()=='soc')store.daily=o;else store.dm[mo()]=o;store.days++;store.pts+=20}if(ru){G.rec=s>oldRush;store.rush=Math.max(oldRush,s)}if(G.mode=='duel')store.duel={c:G.code,s};
  if(!G.old)Music.ping((ru?s>7:p>=65)?'win':'low');save()}
 show('end');knit($('done'),ru?Array(Math.min(20,s)).fill(1):G.q.map(e=>ok(e)?1:0),ru?20:n,1);$('pt').textContent=ru?s:s+'/'+n;
 const foe=G.mode=='duel'&&G.foe!=null;
 $('vd').textContent=ru?(G.rec?'A new record in 60 seconds!':'right in 60 seconds. Your record is '+store.rush+'.'):foe?(s>G.foe?'You win!':s<G.foe?'Your friend wins this one.':'A draw. Play one more!'):G.mode=='daily'?(G.old?'You played today’s five already.':'Today’s five are done.'):p==100?'Perfect. Not one hole.':p>=85?'Very strong. Only a few holes left.':p>=65?'Good work. Fix the holes and try again.':p>=40?'You know some of it. Now read the weak topics.':'This is a start. Read the book first, then try again.';
 $('vs').textContent=G.mode=='daily'?'Everybody in the class gets the same five today. Paste your result in the group. New questions come tomorrow.':G.mode=='duel'?(foe?'Send your result back to your friend.':'Copy the challenge and send it to a friend. The link opens the same 10 questions.'):ru?'Copy your score for the group, or try again.':p==100?'Now practise writing your answers.':'The dark rows are your mistakes. Practise them, and they will become easy.';
 const w=ru||G.mode=='duel'?['gorilla.webp','The Gorilla says',ru?s>=15?'I am smiling. This is my smiling face.':s>=8?'Good. I told the mountain about you.':s>=4?'Not bad. I have seen a tree do worse.':'I will not tell anyone. I will only look at you like this.':!foe?'I am the referee. Send the link. I will wait here.':s>G.foe?'You win. I always knew it. I said the same to your friend.':s<G.foe?'Your friend wins. I am going to look at a wall.':'A draw. I do not like draws. Play again.']
  :['cat.webp','The Cat says',G.old?'You again? It is still today!':p==100?'PERFECT? This is my face now. For ever.':p>=85?'Very good! Look how surprised I am!':p>=65?'Good! I was ready for much worse!':p>=40?'Hmm. One of my eyes is proud of you.':'I saw everything, and I cannot forget it. Please open the book.'];
 $('wi').src=w[0];$('wt').textContent=w[2];$('wv').textContent=w[1];
 $('vsf').innerHTML=foe?`<div>You<u style="--v:${s*10}"></u>${s}</div><div>Your friend<u style="--v:${G.foe*10}"></u>${G.foe}</div>`:'';
 const t={};qs.forEach(e=>{const k=by[e.id].k;(t[k]=t[k]||[0,0])[1]++;if(ok(e))t[k][0]++});
 $('bars').innerHTML=Object.keys(T).filter(k=>t[k]).map(k=>`<div><span>${T[k].n}</span><u style="--v:${t[k][0]/t[k][1]*100}"></u><b>${t[k][0]}/${t[k][1]}</b></div>`).join('');
 $('more').hidden=!G.k&&!ru&&G.mode!='duel';$('more').textContent=ru?'Again!':G.mode=='duel'?'New challenge':G.k?(has(G.k)<size(G.k)?`Next round (${has(G.k)} of ${size(G.k)} done)`:'Part finished. Play again'):'';
 $('copy').textContent=G.mode=='duel'?(foe?'Copy my result':'Copy the challenge'):'Copy my result';$('copy').className=['duel','daily'].includes(G.mode)?'':'q';$('nmw').hidden=!!store.name;$('nm2').value=store.name;
 const bad=qs.filter(e=>!ok(e));$('fix').hidden=!bad.length;$('fix').className=G.mode=='topic'||G.mode=='miss'||G.mode=='exam'?'':'q';$('rh').hidden=!bad.length;$('rh').textContent='Look at your mistakes';
 $('rev').innerHTML=bad.map(e=>{const q=by[e.id];return`<article><h3>${q.q}</h3><p class="r">Your answer: ${e.a===null?'no answer':q.o[e.a]}</p><p class="g">Right answer: ${q.o[0]}</p><p>${q.e} ${T[q.k].r?'Read again: '+T[q.k].r:'Study book pages '+T[q.k].p}.</p></article>`}).join('')}

// ---- written answers. Drafts stay on this device; the game shows a model but cannot give a mark
let wi=0;const words=s=>(s.trim().match(/\S+/g)||[]).length,wr=i=>store.wr[mo()+i]||{};
function write(i){const L=W[mo()];wi=i;const e=L[i],d=wr(i);show('write');$('wq').textContent=e.q;$('wa').value=d.t||'';$('wn2').textContent=(i+1)+' of '+L.length;count();$('wm').hidden=true;$('wsh').hidden=false;$('wc').textContent='';
 $('wl2').innerHTML=L.map((q,j)=>`<button data-i="${j}" class="${wr(j).d?'won':''}" ${j==i?'aria-current="true"':''}>${q.q}</button>`).join('')}
const count=()=>{const n=words($('wa').value);$('wcount').textContent=n+(n==1?' word':' words')};
$('wa').oninput=()=>{store.wr[mo()+wi]={...wr(wi),t:$('wa').value};count();save()};
$('wsh').onclick=()=>{const e=W[mo()][wi],n=words($('wa').value),d=wr(wi);if(n<10&&!$('wc').textContent){$('wc').textContent='The Cat is looking at your empty page. Write two sentences first, or press again to see the model.';Music.ping('meow');return}
 $('wc').textContent='';if(n>=20&&!d.d){store.wr[mo()+wi]={t:$('wa').value,d:1};store.pts+=20;save();$('wc').textContent='+20 points for writing it yourself.';Music.ping('ok');$('wl2').children[wi].className='won'}
 $('wmb').innerHTML=e.a.map(p=>`<p>${p}</p>`).join('');$('wsr').textContent='Read again: '+e.s+'.';$('wm').hidden=false;$('wsh').hidden=true;$('wm').focus({preventScroll:true});$('wm').scrollIntoView({block:'nearest'})};
$('wnx').onclick=()=>write((wi+1)%W[mo()].length);$('wl2').onclick=e=>{const b=e.target.closest('button');if(b)write(+b.dataset.i)};$('wrx').onclick=()=>home();
$('wrb').onclick=()=>{const L=W[mo()],i=L.findIndex((_,j)=>!wr(j).d);write(i<0?0:i)};

// ---- score codes and the scoreboard. A code holds one person's numbers, so it travels through any chat.
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-a').replace(/\//g,'-b').replace(/=+$/,''),un64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-a/g,'+').replace(/-b/g,'/')),c=>c.charCodeAt(0)));
const sum=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%46656;return h.toString(36).padStart(3,'0')};
const mineRec=()=>{const o=[store.daily,...Object.values(store.dm)].filter(z=>z&&z.d==day()).sort((a,b)=>b.s-a.s)[0]||store.daily;return({n:store.name||'Me',p:store.pts,j:pc(ALL),r:store.rush,d:o?o.d:'',s:o?o.s:0,k:store.duck.length,b:store.runb})};
const code=()=>{const m=mineRec(),t=b64(JSON.stringify([m.n,m.p,m.j,m.r,m.d,m.s,m.k,m.b]));return'KNIT.'+t+'.'+sum(t)};
const decode=t=>{const m=/^KNIT\.([\w-]+)\.([0-9a-z]{3})$/.exec(t);if(!m||sum(m[1])!=m[2])return null;try{const[n,p,j,r,d,s,k,b]=JSON.parse(un64(m[1])),N=(v,x)=>Math.max(0,Math.min(x,Math.round(+v)||0));return{n:String(n).trim().slice(0,16)||'Someone',p:N(p,1e6),j:N(j,100),r:N(r,60),d:/^\d{4}-\d\d-\d\d$/.test(d)?d:'',s:N(s,5),k:N(k,16),b:N(b,9999)}}catch(e){return null}};
const TABS=[['p','Points',m=>m.p,v=>v],['s','Today’s five',m=>m.d==day()?m.s:-1,v=>v<0?'not yet':v+'/5'],['r','Rush record',m=>m.r,v=>v],['j','All modules',m=>m.j,v=>v+'%'],['k','Myths beaten',m=>m.k,v=>v+'/16']];let tabi=0;
const ranks=()=>{const f=TABS[tabi],me={...mineRec(),me:1},all=[me,...Object.values(store.board).filter(m=>m.n.toLowerCase()!=(store.name||'').toLowerCase())].map(m=>({...m,v:f[2](m)})).sort((a,b)=>b.v-a.v||b.p-a.p);all.forEach((m,i)=>m.i=i&&all[i-1].v==m.v?all[i-1].i:i+1);return all};
function board(){show('board');const f=TABS[tabi],a=ranks(),top=Math.max(1,...a.map(m=>m.v)),alone=a.length==1;$('nm').value=store.name;
 $('bi').textContent=alone?'Only you are here so far. Add your friends below.':a.length+' players. Scores change when you add new messages from the group.';
 $('tabs').innerHTML=TABS.map((t,i)=>`<button data-i="${i}" aria-pressed="${i==tabi}">${t[1]}</button>`).join('');
 $('rk').innerHTML=a.map(m=>`<li class="${m.me?'me':''}"><span>${m.i}</span><span class="nme">${esc(m.n)}${m.me&&store.name?' (you)':''}</span><span class="br"><u style="display:block;--v:${Math.max(0,m.v)/top*100}"></u></span><span>${f[3](m.v)}</span>${m.me?'<span></span>':`<button data-n="${esc(m.n.toLowerCase())}" aria-label="Remove ${esc(m.n)}">Hide</button>`}</li>`).join('')}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){tabi=+b.dataset.i;board()}};$('rk').onclick=e=>{const b=e.target.closest('button');if(b){delete store.board[b.dataset.n];save();board()}};
$('addb').onclick=()=>{const c=[...new Set($('pst').value.match(/KNIT\.[\w-]+\.[0-9a-z]{3}/g)||[])],r=c.map(decode).filter(Boolean);let n=new Set();for(const m of r){const k=m.n.toLowerCase(),o=store.board[k];if(!o||m.p>=o.p)store.board[k]=m;n.add(k)}save();board();
 $('bm').textContent=n.size?`Added or updated ${n.size} ${n.size==1?'player':'players'}.`:'No score found. A score starts with KNIT and a full stop. Copy the whole message.';if(n.size)$('pst').value='';$('bm').scrollIntoView({block:'center'})};
const setName=v=>{store.name=v.trim().slice(0,16);save()};$('nm').oninput=()=>setName($('nm').value);$('nm').onchange=()=>board();$('nm2').oninput=()=>setName($('nm2').value);
async function copy(btn,text,out){const old=btn.textContent;try{await navigator.clipboard.writeText(text);btn.textContent='Copied. Now paste it';setTimeout(()=>btn.textContent=old,3e3)}catch(e){const t=document.createElement('textarea');t.value=text;t.readOnly=true;t.rows=5;t.style.cssText='width:100%;max-width:520px;font:15px Inter;padding:10px;border-radius:10px';out.replaceChildren('Copy this text:',t);t.focus();t.select()}}
$('mine').onclick=()=>{if(!store.name){$('bm').textContent='Write your name first.';return $('nm').focus()}copy($('mine'),`${store.name}: ${store.pts} points, ${mineRec().j}% of all questions done.\n${LINK}\n${code()}`,$('bm'))};
$('tab').onclick=()=>{const f=TABS[tabi];copy($('tab'),`Scoreboard, ${f[1].toLowerCase()}\n`+ranks().map(m=>`${m.i}. ${m.n}: ${f[3](m.v)}`).join('\n'),$('bm'))};
$('copy').onclick=()=>{const s=$('pt').textContent,me=store.name?store.name+': ':'',M={daily:()=>`${me}${MOD[mo()].n}, daily five, ${today().d}: ${G.q.map(e=>ok(e)?'●':'○').join('')} ${s}\n${LINK}`,duel:()=>G.foe!=null?`${me}I got ${s} in the ${MOD[mo()].w} challenge ${G.code}. You got ${G.foe}. ${+s.split('/')[0]>G.foe?'I win!':'Good game.'}\n${LINK}`:`${me}I got ${s} in ${MOD[mo()].w}. Can you beat me? Code ${G.code}-${s.split('/')[0]}\n${LINK}#duel-${G.code.toLowerCase()}-${s.split('/')[0]}`,rush:()=>`${me}${s} right answers in 60 seconds (${MOD[mo()].w}). Can you beat me?\n${LINK}`}[G.mode]||(()=>`${me}I got ${s} in ${G.mode=='exam'?`the ${MOD[mo()].w} mock exam`:G.k?T[G.k].n:'my practice'}.\n${LINK}`);copy($('copy'),M()+(store.name?'\n'+code():''),$('vs'))};

// ---- the cat asks for a name, one time
const hello=()=>{$('hi').hidden=!store.name;$('hi').textContent='Hello, '+store.name+'.'};
const askName=()=>{if(store.name||store.asked||!$('who').showModal)return;$('who').showModal();$('wn1').focus()};
$('wf').onsubmit=e=>{e.preventDefault();const v=$('wn1').value.trim();if(!v)return $('wn1').focus();setName(v);store.asked=true;save();$('who').close();hello();Music.ping('meow')};
$('wl').onclick=()=>$('who').close();$('who').addEventListener('close',()=>{store.asked=true;save()});
// ---- home
function home(){Music.hush();G=null;D=null;show('home');hello();const u=store.cur&&store.cur.q&&store.cur.q.every(e=>by[e.id])?store.cur:null;$('cont').hidden=!u;
 if(u)$('cont').textContent=`Continue ${{exam:'my exam',topic:u.k?T[u.k].n.split(',')[0]:'',daily:'today’s five',duel:'the challenge'}[u.mode]||'my mistakes'} (${u.i+1} of ${u.q.length})`;
 const m0=mo(),ks=KS(),pool=POOL(),open=ks.filter(k=>has(k)<size(k)).sort((a,b)=>has(b)-has(a)),nx=open[0]||ks[9],j=pc(pool);
 $('mods').innerHTML=Object.keys(MOD).map(m=>`<button data-m="${m}" aria-pressed="${m==m0}">${MOD[m].n}<small>${pc(POOL(m))}% done</small></button>`).join('');$('lead').textContent=`${pool.length} ${MOD[m0].w} questions. Right answers knit your sweater. How much can you finish before the exam?`;$('books').hidden=$('bkgo').hidden=false;$('bks').innerHTML=[m0,...Object.keys(MOD).filter(m=>m!=m0)].map((m,i)=>`<a href="${WEB?BOOK[m][0]:'#'}" ${WEB?'download':'data-b="'+m+'"'} class="${i?'':'now'}"><svg viewBox="0 0 44 52" aria-hidden="true"><path d="M5 2h23l11 11v35a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#FBEFCF"/><path d="M28 2v11h11z" fill="#D9B77A"/><g class="ar"><path d="M21 17v17M13 27l8 8 8-8" fill="none" stroke="#7A1B28" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M12 42h18" stroke="#7A1B28" stroke-width="3.6" stroke-linecap="round"/></svg><span><b>${MOD[m].n}</b><small>Study book, ${WEB?'PDF, ':''}${BOOK[m][1]} pages</small></span><em>${WEB?'Download':'Open the book'}</em></a>`).join('');$('wrb').textContent=`Write answers (${W[m0].filter((_,i)=>wr(i).d).length} of ${W[m0].length})`;$('nt').textContent=MOD[m0].nt+' Your progress is saved on this device.';$('knitnext').dataset.k=nx;$('knitnext').className=u?'q':'';$('knitnext').textContent='Play: '+T[nx].n.split(/,| and /)[0];$('swt').textContent=j==100?'My sweater is finished':'My sweater ('+j+'%)';
 $('pts').innerHTML=[[store.pts,'points'],[pool.filter(q=>store.got.includes(q.id)).length+' of '+pool.length,'questions done'],[store.runb,'best streak']].map(([a,b])=>`<span><b>${a}</b>${b}</span>`).join('');
 const td=today()&&today().d==day();
 $('modes').innerHTML=[['daily','Daily five','The same five questions for everybody today',td?today().s+'/5':'Play'],['fight','Argue with the Duck','He believes every language myth. Prove him wrong',store.duck.length?store.duck.length+' of 16 beaten':'Play'],['rush','60-second race','A mistake costs 3 seconds',store.rush?'Record '+store.rush:'Play'],['duel','Challenge a friend','Send a link with the same 10 questions','Play'],['board','Scoreboard','See who is winning in your group',Object.keys(store.board).length?'Place '+(tabi=0,ranks().find(m=>m.me).i):'Open']].filter(z=>z[0]!='fight'||m0=='soc').map(([k,a,b,c])=>`<button data-m="${k}"><span>${a}<small>${b}</small></span><b>${c}</b></button>`).join('');
 $('exam').textContent=best()!=null?`Mock exam (best ${best()}/30)`:'Mock exam';const m=misses().length;$('fcs').textContent=m?`She kept your ${m==1?'mistake':m+' mistakes'}. She cannot forget them.`:'She is surprised by everything, also by right answers.';$('miss').hidden=!m;$('miss').textContent=`Practise my mistakes (${m})`;
 $('topics').innerHTML=ks.map(k=>`<button data-k="${k}"><span>${T[k].n}<small>${T[k].d}. Knits the ${part(k).toLowerCase()}.</small></span><b>${has(k)==size(k)?'Finished':has(k)+' of '+size(k)}</b></button>`).join('')}
const sweater=()=>{show('sweater');jumper();const j=pc(POOL()),k=$('knitnext').dataset.k;$('jp').textContent=j==100?`Your ${MOD[mo()].n} sweater is finished!`:j?`Your ${MOD[mo()].n} sweater is ${j}% knitted`:`Your ${MOD[mo()].n} sweater is not started yet`;$('wn').textContent=j==100?'Practise again':'Knit the '+part(k).toLowerCase()};
// the landscape follows the clock; the small button changes it
const SKY=['day','dusk','night'],hour=new Date().getHours();let sky=hour>=7&&hour<16?0:hour>=5&&hour<19?1:2;const paint=()=>{$('hero').className='hero '+SKY[sky];$('sun').textContent='Light: '+['morning','sunset','night'][sky]};paint();$('sun').onclick=()=>{sky=(sky+1)%3;paint()};
$('rgo').onclick=rushGo;$('fg').onclick=()=>rush();$('fc').onclick=()=>{misses().length?$('miss').onclick():round($('knitnext').dataset.k);Music.ping('cat')};$('rx').onclick=()=>home();
$('mods').onclick=e=>{const b=e.target.closest('button');if(b){store.mod=b.dataset.m;save();const y=scrollY;home();scrollTo(0,y);$('mods').querySelector('[aria-pressed=true]').focus({preventScroll:true})}};
$('sw').onclick=sweater;// the reader: page pictures load when they come near the screen
let rz=0;const RZ=[1,1.5,2.1,2.8],zoom=d=>{const v=$('rdv'),o=RZ[rz],y=(v.scrollTop+v.clientHeight/2)/v.scrollHeight,x=(v.scrollLeft+v.clientWidth/2)/v.scrollWidth;rz=Math.max(0,Math.min(3,rz+d));$('rds').style.setProperty('--z',RZ[rz]);$('rdm').disabled=!rz;$('rdp').disabled=rz==3;v.scrollTop=y*v.scrollHeight-v.clientHeight/2;v.scrollLeft=x*v.scrollWidth-v.clientWidth/2};
const read=m=>{const n=BOOK[m][1];show('read');rz=0;$('rdt').textContent=MOD[m].n;$('rds').innerHTML=Array.from({length:Math.ceil(n/5)},(_,i)=>`<img src="pg/${m}-${i+1}.webp" loading="lazy" width="1091" height="${1558*Math.min(5,n-i*5)}" alt="${MOD[m].n} study book, pages ${i*5+1} to ${Math.min(n,i*5+5)}">`).join('');$('rdg').max=n;$('rdg').value=1;$('rdn').textContent='of '+n;zoom(0);$('rdv').scrollTop=0};
const ph=()=>$('rds').offsetHeight/$('rdg').max;$('rdv').onscroll=()=>{if(document.activeElement!=$('rdg'))$('rdg').value=Math.min(+$('rdg').max,Math.floor(($('rdv').scrollTop+$('rdv').clientHeight/2)/ph())+1)};
$('rdg').onchange=()=>{const i=Math.max(1,Math.min(+$('rdg').max,+$('rdg').value||1));$('rdg').value=i;$('rdg').blur();$('rdv').scrollTop=Math.ceil((i-1)*ph())};
$('rdm').onclick=()=>zoom(-1);$('rdp').onclick=()=>zoom(1);$('rdx').onclick=()=>{$('rds').innerHTML='';home();$('books').scrollIntoView()};
$('bks').onclick=e=>{const a=e.target.closest('[data-b]');if(a){e.preventDefault();read(a.dataset.b)}};
$('bkgo').onclick=()=>$('books').scrollIntoView({behavior:calm?'auto':'smooth'});$('wx').onclick=()=>home();$('wn').onclick=()=>round($('knitnext').dataset.k);
$('modes').onclick=e=>{const b=e.target.closest('button');if(b)({daily,rush,board,duel:()=>show('duel'),fight:()=>fight()})[b.dataset.m]()};
$('topics').onclick=e=>{const b=e.target.closest('button');if(b)round(b.dataset.k)};$('knitnext').onclick=()=>round($('knitnext').dataset.k);
$('exam').onclick=$('again').onclick=newExam;for(const i of['hm','bx','ux'])$(i).onclick=home;$('more').onclick=()=>G.mode=='rush'?rush():G.mode=='duel'?duel(newCode(),null):round(G.k);
$('miss').onclick=()=>start('miss',mix(misses().map(i=>by[i])).slice(0,20));$('fix').onclick=()=>start('miss',mix(G.q.filter(e=>e.a!==0&&(G.mode!='rush'||e.a!==null)).map(e=>by[e.id])));
$('und').onclick=()=>duel(newCode(),null);$('ugo').onclick=()=>{const d=readDuel($('duelc').value);if(d){$('ue').textContent='';duel(...d)}else $('ue').textContent='This code is not complete. It looks like KX7PD-8.'};
addEventListener('keydown',e=>{if($('play').hidden||e.ctrlKey||e.metaKey||e.altKey)return;const i='1234'.indexOf(e.key),j='abcd'.indexOf(e.key.toLowerCase()),n=i>=0?i:j;if(n>=0){const b=$('op').children[n];if(b&&!b.disabled)b.click()}});
let rw=0;addEventListener('resize',()=>{if(innerWidth==rw)return;rw=innerWidth;if(!$('sweater').hidden)jumper();else if(!$('play').hidden)draw();else if(!$('end').hidden)knit($('done'),G.q.map(e=>ok(e)?1:0),G.q.length,1)});

// ---- sound panel
const songs=()=>{$('ms').innerHTML=[['','Music off'],...Object.entries(Music.SONGS).map(([k,v])=>[k,v.n])].map(([k,n])=>`<button data-s="${k}" aria-pressed="${store.tune==k}">${n}</button>`).join('')};
const panel=v=>{$('mp').hidden=!v;$('mb').setAttribute('aria-expanded',v)};
if(!store.tv){if(store.tune=='piano')store.tune='rain';store.tv=1}if(store.tune&&!Music.SONGS[store.tune])store.tune='rain';$('mv').value=store.vol;$('mf').checked=store.snd;Music.volume(store.vol/100);Music.effects(store.snd,1);songs();
$('mb').onclick=()=>panel($('mp').hidden);$('ms').onclick=e=>{const b=e.target.closest('button');if(!b)return;begun=1;store.tune=b.dataset.s;save();Music.play(store.tune);songs()};
$('mv').oninput=()=>{store.vol=+$('mv').value;Music.volume(store.vol/100);save()};$('mf').onchange=()=>{store.snd=$('mf').checked;save();Music.effects(store.snd);Music.ping('ok')};
addEventListener('pointerdown',e=>{if(!$('mu').contains(e.target))panel(false)});addEventListener('keydown',e=>{if(e.key=='Escape')panel(false)});
// browsers allow sound only after a tap, so the music starts with the first tap or key
let begun=0;const begin=e=>{if(begun||e&&$('mu').contains(e.target))return;if(store.tune){begun=1;Music.play(store.tune)}};
for(const k of['click','keydown'])addEventListener(k,begin,true);
// a challenge link ends in #duel-kx7pd-8; it opens a ready page, so the first tap also unlocks the sound
const invite=()=>{const m=/^#duel-(.+)$/.exec(location.hash),d=m&&readDuel(m[1]);if(!d)return false;try{history.replaceState(null,'',location.pathname)}catch(e){}show('duel');$('unb').hidden=true;$('uh').textContent='A friend challenged you!';$('uc').textContent='Your challenge code';$('duelc').value=d[0]+(d[1]==null?'':'-'+d[1]);$('ue').textContent=d[1]==null?`A friend sent you this ${MOD[codeMod(d[0])].w} challenge.`:`Your friend got ${d[1]} of 10 in ${MOD[codeMod(d[0])].w}. Press “Play it” to beat that.`;return true};
addEventListener('hashchange',invite);
const hot=window.claude?.hot;hot?.snapshot?.(()=>({G}));
const boot=d=>{home();if(!d?.G||d.G.over)askName();if(invite())return;if(d?.G?.q?.every(e=>by[e.id])){G=d.G;G.over?finish():run()}};
hot?.ready?hot.ready(boot):boot(hot?.data);
}
