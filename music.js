// Background music: a lo-fi track from a file, or an original piano piece played live by the browser.
var Music=(()=>{
const hz=n=>440*2**((n-69)/12);
// One slow, soft piano piece. ch: left hand, one broken chord per bar. mel: right hand, one step per half beat, 0 is a rest.
const SONGS={rain:{n:'Rain (lo-fi)',file:'rain.mp3'},piano:{n:'Calm piano',bpm:63,
 ch:[[41,48,57,60],[38,45,53,60],[34,46,53,62],[36,48,55,64],[33,45,52,60],[38,45,53,57],[31,43,50,58],[36,43,53,58]],
 mel:[72,0,0,0,69,0,67,0, 65,0,0,0,0,0,0,0, 70,0,0,69,0,0,65,0, 67,0,0,0,0,0,0,0,
  76,0,0,0,72,0,71,0, 69,0,0,0,0,0,72,0, 70,0,0,0,67,0,65,0, 67,0,0,0,0,0,0,0]}};
function rig(x,vol){const out=x.createGain();out.gain.value=vol;const c=x.createDynamicsCompressor();out.connect(c).connect(x.destination);
 const d=x.createDelay(1),f=x.createGain(),w=x.createGain();d.delayTime.value=.42;f.gain.value=.32;w.gain.value=.35;d.connect(f).connect(d);d.connect(w).connect(out);
 const nb=x.createBuffer(1,x.sampleRate*.2,x.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;return{x,out,d,nb}}
function tone(r,t,f,type,g,at,len,echo,cut){const o=r.x.createOscillator(),v=r.x.createGain();o.type=type;o.frequency.value=f;v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+at);v.gain.exponentialRampToValueAtTime(.0001,t+len);
 let e=o;if(cut){const l=r.x.createBiquadFilter();l.type='lowpass';l.frequency.value=cut;o.connect(l);e=l}e.connect(v);v.connect(r.out);if(echo)v.connect(r.d);o.start(t);o.stop(t+len+.05)}
const box=(r,t,n,g)=>{tone(r,t,hz(n),'sine',g,.006,1.7,1);tone(r,t,hz(n)*3,'sine',g*.16,.004,.5,1)};
function hat(r,t,g){const s=r.x.createBufferSource(),h=r.x.createBiquadFilter(),v=r.x.createGain();s.buffer=r.nb;h.type='highpass';h.frequency.value=6500;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+.07);s.connect(h).connect(v).connect(r.out);s.start(t);s.stop(t+.1)}
function kick(r,t,g){const o=r.x.createOscillator(),v=r.x.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(v).connect(r.out);o.start(t);o.stop(t+.3)}
// a felt piano note: soft overtones that fade one after another, two strings a hair apart, a quiet hammer
function key(r,n){const k='p'+n;if(r[k])return r[k];const x=r.x,sr=22050,f=hz(n),T=Math.min(7,3+(84-n)*.09),L=Math.floor(sr*T),b=x.createBuffer(2,L,sr);
 for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let h=1;h<9;h++){const fh=f*h*Math.sqrt(1+.00035*h*h);if(fh>5000)break;const g=Math.exp(-(h-1)*(.62+(n-40)*.012))/h**.35,q=(1.1+h*.55)*(1+(n-48)*.018)/T*1.9;
   for(const dt of[-.00028,.00031]){const w=2*Math.PI*fh*(1+dt)/sr,co=2*Math.cos(w),ph=c*.5+h*1.3;let y1=Math.sin(ph-w),y2=Math.sin(ph-2*w),e=g*.5,m=Math.exp(-q/sr);for(let i=0;i<L;i++){const y=co*y1-y2;y2=y1;y1=y;d[i]+=y*e;e*=m}}}
  let lp=0;for(let i=0;i<sr*.03;i++){lp+=.06*((Math.random()*2-1)-lp);d[i]+=lp*.35*(1-i/(sr*.03))}
  const A=sr*.007,R=sr*.6;for(let i=0;i<L;i++)d[i]*=.4*Math.min(1,i/A)*Math.min(1,(L-i)/R)}
 return r[k]=b}
// a quiet room around the piano
function room(r){if(r.room)return r.room;const x=r.x,sr=x.sampleRate,L=Math.floor(sr*3.2),b=x.createBuffer(2,L,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<L;i++){const p=i/L;lp+=(.34-.28*p)*((Math.random()*2-1)-lp);d[i]=lp*Math.min(1,i/(sr*.02))*Math.pow(1-p,3.2)}}
 const i=x.createGain(),l=x.createBiquadFilter(),v=x.createConvolver(),w=x.createGain();l.type='lowpass';l.frequency.value=2600;v.buffer=b;w.gain.value=.5;i.connect(l);l.connect(r.out);l.connect(v).connect(w).connect(r.out);return r.room=i}
function press(r,t,n,g){const s=r.x.createBufferSource(),v=r.x.createGain();s.buffer=key(r,n);v.gain.value=g*(.88+Math.random()*.24);s.connect(v).connect(room(r));s.start(t+Math.random()*.014)}
// i counts half beats from the start. The left hand rolls each chord; the melody rests every third time.
function step(r,S,i,t){const bar=Math.floor(i/8),p=i%8,b=bar%8,turn=Math.floor(bar/8)%3,c=S.ch[b],m=S.mel[i%64];
 const a=[0,1,2,3,-1,2,-1,1][p];if(a>=0&&!(turn==2&&p==7))press(r,t,c[a],[.34,.2,.21,.22,0,.17,0,.14][p]);
 if(m&&bar>1&&turn<2){press(r,t+.012,m,p?.3:.36);if(turn==1&&p==0)press(r,t+.02,m-12,.15)}
 if(turn==2&&p==4&&b%2==0)press(r,t,c[3]+12,.17)}
// a note whose pitch moves: pts is [[seconds, Hz], ...]
function glide(r,t,pts,type,g,len,o={}){const s=r.x.createOscillator(),v=r.x.createGain(),f=r.x.createBiquadFilter();s.type=type;pts.forEach(([a,h],i)=>i?s.frequency.exponentialRampToValueAtTime(h,t+a):s.frequency.setValueAtTime(h,t+a));
 if(o.vib){const l=r.x.createOscillator(),m=r.x.createGain();l.frequency.value=o.vib;m.gain.setValueAtTime(o.dep||8,t);if(o.fade)m.gain.linearRampToValueAtTime(.1,t+len);l.connect(m).connect(s.frequency);l.start(t);l.stop(t+len)}
 f.type=o.ft||'lowpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(o.f0||3000,t);if(o.f1)f.frequency.linearRampToValueAtTime(o.f1,t+len*(o.fp||.4));if(o.f2)f.frequency.linearRampToValueAtTime(o.f2,t+len);
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+.02);v.gain.setValueAtTime(g,t+len*.7);v.gain.linearRampToValueAtTime(.0001,t+len);s.connect(f).connect(v).connect(r.out);s.start(t);s.stop(t+len+.02)}
function clap(r,t,g){const s=r.x.createBufferSource(),b=r.x.createBiquadFilter(),v=r.x.createGain();s.buffer=r.nb;s.playbackRate.value=.8+Math.random()*.5;b.type='bandpass';b.frequency.value=900+Math.random()*1300;b.Q.value=1.1;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+.05+Math.random()*.04);s.connect(b).connect(v).connect(r.out);s.start(t);s.stop(t+.12)}
const crowd=(r,t,len,g)=>{for(let i=0;i<len*75;i++){const u=Math.random();clap(r,t+u*len,g*(.5+Math.random()*.7)*Math.min(1,u*8)*(1-u*u*.85))}};
const woo=(r,t,h)=>glide(r,t,[[0,h],[.25,h*1.9],[.55,h*1.5]],'triangle',.09,.6,{vib:7,dep:12,f0:2400});
const brass=(r,t,ns,len,g=.055)=>ns.forEach(n=>glide(r,t,[[0,hz(n)*.98],[.04,hz(n)]],'sawtooth',g,len,{f0:700,f1:3200,f2:1300,fp:.2}));
const wah=(r,t,n,len,end)=>glide(r,t,[[0,hz(n)*1.02],[len*.6,hz(n)],[len,hz(n)*(end||.98)]],'sawtooth',.2,len,{f0:300,f1:1500,f2:320,q:4,vib:end?6:0,dep:7});
const quack=(r,t,h)=>{glide(r,t,[[0,h],[.05,h*1.25],[.17,h*.8]],'sawtooth',.7,.18,{ft:'bandpass',q:3,f0:900,f1:1500,f2:850});glide(r,t,[[0,h],[.05,h*1.25],[.17,h*.8]],'square',.2,.18,{ft:'bandpass',q:5,f0:2300})};
const FX={
no:[(r,t)=>{[62,61,60].forEach((n,i)=>wah(r,t+i*.3,n-5,.27));wah(r,t+.9,54,.95,.8)}, // sad horn
 (r,t)=>{glide(r,t,[[0,120],[.09,420],[.9,150]],'triangle',.2,.95,{vib:17,dep:90,fade:1,f0:2600})}, // spring
 (r,t)=>{quack(r,t,300);quack(r,t+.23,290);quack(r,t+.62,235)}, // confused duck
 (r,t)=>{glide(r,t,[[0,1500],[.75,190]],'sine',.2,.78,{vib:9,dep:25});kick(r,t+.82,.55);clap(r,t+.82,.3);glide(r,t+1.02,[[0,210],[.3,120]],'triangle',.2,.32,{vib:14,dep:30})}], // falls down
ok:[(r,t)=>{brass(r,t,[60,64,67],.14);brass(r,t+.2,[65,69,72,77],.75);crowd(r,t+.3,1.5,.2)}, // ta-da and applause
 (r,t)=>{crowd(r,t,1.7,.24);woo(r,t+.12,430);woo(r,t+.42,560)}, // cheering crowd
 (r,t)=>{[72,76,79,84,88].forEach((n,i)=>box(r,t+i*.08,n,.17));crowd(r,t+.35,1.1,.17)}, // sparkle
 (r,t)=>{[0,.18,.27,.45].forEach((a,i)=>kick(r,t+a,i==3?.5:.32));[[67,0],[69,.18],[71,.27],[74,.45]].forEach(([n,a])=>brass(r,t+a,[n,n-12],a==.45?.6:.13,.07));crowd(r,t+.5,1.1,.2);woo(r,t+.55,500)}], // drums and cheer
win:[(r,t)=>{brass(r,t,[60,64,67],.16);brass(r,t+.2,[60,64,67],.16);brass(r,t+.4,[62,65,70],.3);brass(r,t+.75,[64,67,72,76],1.3);kick(r,t+.75,.5);crowd(r,t+.6,3.2,.24);woo(r,t+1,430);woo(r,t+1.4,560);woo(r,t+2,480)}],
meow:[(r,t)=>glide(r,t,[[0,430],[.16,760],[.42,690],[.72,400]],'sawtooth',.3,.75,{ft:'bandpass',q:2.4,f0:800,f1:1900,f2:750,vib:6,dep:9}),(r,t)=>glide(r,t,[[0,520],[.1,820],[.34,560]],'sawtooth',.3,.36,{ft:'bandpass',q:2.4,f0:900,f1:2000,f2:900})],
ape:[(r,t)=>{for(let i=0;i<9;i++)kick(r,t+i*.085,.38+(i%2)*.16);glide(r,t+.8,[[0,95],[.18,185],[.6,120],[.95,70]],'sawtooth',.5,.98,{ft:'bandpass',q:1.6,f0:380,f1:820,f2:360,vib:23,dep:16})},(r,t)=>{glide(r,t,[[0,110],[.15,210],[.5,130]],'sawtooth',.5,.55,{ft:'bandpass',q:1.6,f0:420,f1:900,f2:420,vib:26,dep:18});for(let i=0;i<7;i++)kick(r,t+.6+i*.08,.36+(i%2)*.18)}],
s3:[(r,t)=>{crowd(r,t,1.1,.2);[76,79,83,88].forEach((n,i)=>box(r,t+i*.07,n,.16))}],
s5:[(r,t)=>{brass(r,t,[60,64,67],.13);brass(r,t+.16,[64,67,72],.13);brass(r,t+.32,[67,72,76],.6);crowd(r,t+.3,1.9,.24);woo(r,t+.5,480)}],
quack:[(r,t)=>{quack(r,t,290);quack(r,t+.24,270)},(r,t)=>{quack(r,t,330)}],duckno:[(r,t)=>{[0,.16,.32,.48].forEach((a,i)=>quack(r,t+a,300+i*22))}],
low:[(r,t)=>{[62,61,60].forEach((n,i)=>wah(r,t+i*.32,n-5,.29));wah(r,t+.96,54,1.2,.7);quack(r,t+2.35,270)}]};
// short recordings. They load once, after the first tap; until then the drawn sounds play
const CLIP={oops:['oops.mp3','no'],gorilla:['gorilla.mp3','ape'],cat:['cat.mp3','meow']},buf={};
const load=()=>{for(const k in CLIP)buf[k]=buf[k]||fetch(CLIP[k][0]).then(a=>{if(!a.ok)throw 0;return a.arrayBuffer()}).then(b=>new Promise((y,n)=>r.x.decodeAudioData(b,y,n))).catch(()=>null)};
// the music file runs through the same volume control; it gets quieter while a recording plays
let el=null,mus=null;const duck=(v,t)=>{if(mus)mus.gain.setTargetAtTime(v,t,.15)};
function track(S){if(!el){el=new Audio();el.loop=true;mus=r.x.createGain();r.x.createMediaElementSource(el).connect(mus).connect(r.out)}if(!el.src.endsWith(S.file))el.src=S.file;el.play().catch(()=>{})}
const last={};let bus=null,turn=0;
function hush(){turn++;if(bus&&r){const o=bus.gain,t=r.x.currentTime;o.cancelScheduledValues(t);o.setTargetAtTime(0,t,.03);if(mus){mus.gain.cancelScheduledValues(t);duck(1,t)}bus=null}}
let r=null,vol=.6,now=null,i=0,next=0,timer=0,fx=false;
const wake=()=>{const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;if(!r)r=rig(new A(),vol);if(r.x.state!='running')r.x.resume().catch(()=>{});if(fx)load();return r};
function pump(){const S=SONGS[now];if(!S||S.file||!r||r.x.state!='running')return;if(next<r.x.currentTime)next=r.x.currentTime+.08;while(next<r.x.currentTime+.6){step(r,S,i++,next);next+=30/S.bpm}}
const fade=v=>{if(r){const g=r.out.gain,t=r.x.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.12)}};
document.addEventListener('visibilitychange',()=>{if(!r)return;if(document.hidden){r.x.suspend();el&&el.pause()}else if(now||fx){r.x.resume();if(el&&now&&SONGS[now].file)el.play().catch(()=>{})}});
return{SONGS,FX,rig,step,
 play(k){clearInterval(timer);now=SONGS[k]?k:null;if(el&&!(now&&SONGS[now].file))el.pause();if(!now)return;if(!wake())return;fade(vol);if(SONGS[now].file)return track(SONGS[now]);i=0;next=0;pump();timer=setInterval(pump,150)},
 volume(v){vol=v;fade(v)},effects(v,quiet){fx=v;if(!v)hush();if(v&&!quiet)wake()},hush,
 ping(k){if(!fx||!wake())return;hush();if(!CLIP[k])return synth(k);const me=turn,at=Date.now();
  buf[k].then(b=>{if(me!=turn||!fx)return;if(!b||Date.now()-at>2500)return synth(CLIP[k][1]);bus=r.x.createGain();bus.gain.value=.9;bus.connect(r.out);const s=r.x.createBufferSource(),t=r.x.currentTime+.02;s.buffer=b;s.connect(bus);s.start(t);duck(.25,t);duck(1,t+b.duration)})}}
function synth(k){
  bus=r.x.createGain();bus.connect(r.out);const q={x:r.x,out:bus,d:r.d,nb:r.nb},t=r.x.currentTime+.03;
  if(k=='tap')return box(q,t,72,.07);const L=FX[k];let n;do n=Math.floor(Math.random()*L.length);while(L.length>1&&n==last[k]);last[k]=n;L[n](q,t)}})();
