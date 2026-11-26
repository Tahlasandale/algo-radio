/**
 * Algo Radio - Web Audio Synthesizer, Master Chain & Renderer
 */
let G = null, ctx = null, phase = "play", arrBar = -1, plan = null, stepDur = 0.12, q = [];
let ac = null, N = { bus: {}, tap: {} }, noiseBuf = null, fbin = null, fdata = null;

// ---------- audio: mixer ----------
function tanhCurve(k){const n=1024,a=new Float32Array(n),d=Math.tanh(k);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;a[i]=Math.tanh(k*x)/d}return a}
function filt(type,f,qv){const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;if(qv)b.Q.value=qv;return b}
function gain(v){const n=ac.createGain();n.gain.value=v;return n}
function panNode(v){if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=v;return p}return ac.createGain()}
function chain(){for(let i=0;i<arguments.length-1;i++)arguments[i].connect(arguments[i+1])}
function comp(th,kn,ra,at,re){const c=ac.createDynamicsCompressor();c.threshold.value=th;c.knee.value=kn;c.ratio.value=ra;c.attack.value=at;c.release.value=re;return c}

function initAudio(octx){
  const AC=window.AudioContext||window.webkitAudioContext;ac=octx||new AC();
  N.pre=gain(.8);const ls=filt('lowshelf',90),hs=filt('highshelf',8500);ls.gain.value=1.5;hs.gain.value=2.8;
  N.clip=ac.createWaveShaper();N.clip.curve=tanhCurve(1.3);N.clip.oversample='2x';
  N.an=ac.createAnalyser();N.an.fftSize=2048;N.an.smoothingTimeConstant=.8;
  chain(N.pre,filt('highpass',28,.7),ls,hs,comp(-16,10,3,.012,.2),N.clip,comp(-3,0,20,.001,.06),N.an,ac.destination);
  N.drum=gain(1);N.drum.connect(N.pre);N.duck=gain(1);N.duck.connect(N.pre);
  N.dhp=filt('highpass',30,.7);N.dhp.connect(N.drum);N.mlp=filt('lowpass',18000,.9);N.mlp.connect(N.duck);
  IDS.forEach(id=>{const b=gain(1);N.bus[id]=b;b.connect(id==='bass'?N.duck:(id==='chords'||id==='lead'||id==='pad'||id==='arp')?N.mlp:N.dhp);
    const a=ac.createAnalyser();a.fftSize=2048;a.smoothingTimeConstant=0;b.connect(a);N.tap[id]=a});
  N.kickSh=ac.createWaveShaper();N.kickSh.curve=tanhCurve(2.2);N.kickSh.connect(N.bus.kick);
  N.hard=ac.createWaveShaper();N.hard.curve=tanhCurve(6);const hg=gain(.8);N.hard.connect(hg);hg.connect(N.bus.kick);
  N.bassSh=ac.createWaveShaper();N.bassSh.curve=tanhCurve(1.6);N.bassSh.connect(N.bus.bass);
  N.curve3=tanhCurve(3);
  const re=new Float32Array(9),im=new Float32Array([0,1,.8,.45,.3,0,.2,0,.12]);N.organ=ac.createPeriodicWave(re,im);
  const len=Math.floor(ac.sampleRate*1.6),ir=ac.createBuffer(2,len,ac.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.4)}
  N.rev=ac.createConvolver();N.rev.buffer=ir;N.revIn=gain(1);const pd=ac.createDelay(.1);pd.delayTime.value=.02;
  chain(N.revIn,filt('highpass',250,.7),pd,N.rev,gain(.5),N.duck);
  N.ppIn=gain(1);N.dL=ac.createDelay(1.5);N.dR=ac.createDelay(1.5);const lpL=filt('lowpass',3400),lpR=filt('lowpass',3400),ret=gain(.5);ret.connect(N.duck);
  chain(N.ppIn,N.dL,lpL,panNode(-.75),ret);chain(lpL,gain(.4),N.dR,lpR,panNode(.75),ret);chain(lpR,gain(.4),N.dL);
  N.metal=gain(1);[2,3,4.16,5.43,6.79,8.21].forEach(r=>{const o=ac.createOscillator();o.type='square';o.frequency.value=40*r;const og=gain(.17);o.connect(og);og.connect(N.metal);o.start()});
  noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const nd=noiseBuf.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const bins=1024,edges=[20,80,250,800,2500,7000,20000];fbin=new Int8Array(bins);fdata=new Float32Array(bins);
  for(let k=0;k<bins;k++){const f=k*ac.sampleRate/2048;let b=-1;for(let e=0;e<6;e++)if(f>=edges[e]&&f<edges[e+1])b=e;fbin[k]=b}
}
function unlockIOS(){if(N.keep)return;try{const n=4000,bytes=new Uint8Array(44+n),dv=new DataView(bytes.buffer),wr=(o,s)=>{for(let i=0;i<s.length;i++)bytes[o+i]=s.charCodeAt(i)};
  wr(0,'RIFF');dv.setUint32(4,36+n,true);wr(8,'WAVEfmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,8000,true);dv.setUint32(28,8000,true);dv.setUint16(32,1,true);dv.setUint16(34,8,true);wr(36,'data');dv.setUint32(40,n,true);bytes.fill(128,44);
  let s='';for(let i=0;i<bytes.length;i++)s+=String.fromCharCode(bytes[i]);
  const a=new Audio('data:audio/wav;base64,'+btoa(s));a.loop=true;a.setAttribute('playsinline','');const p=a.play();if(p&&p.catch)p.catch(()=>{});N.keep=a}catch(e){}}
function noise(t,dur){const s=ac.createBufferSource();s.buffer=noiseBuf;s.loop=true;s.start(t,Math.random()*1.5);s.stop(t+dur);return s}
function send(src,dest,v){const s=ac.createGain();s.gain.value=v;src.connect(s);s.connect(dest)}

// ---------- instruments ----------
function drum(t,v,parts,bus,pan,tune,rev){const out=ac.createGain();if(pan){const p=panNode(pan);out.connect(p);p.connect(bus)}else out.connect(bus);if(rev)send(out,N.revIn,rev);
  for(const q of parts){const g=ac.createGain(),s=t+(q[8]||0);g.gain.value=0;g.connect(out);
    if(q[0]==='o'){const o=ac.createOscillator(),k=q[7]?tune:1;o.type=q[1];o.frequency.setValueAtTime(q[2]*k,s);o.frequency.exponentialRampToValueAtTime(q[3]*k,s+q[4]);
      g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v*q[6],s+.002);g.gain.exponentialRampToValueAtTime(.0001,s+q[5]);o.connect(g);o.start(s);o.stop(s+q[5]+.03)}
    else if(q[0]==='n'){const at=q[6]||.001,n=noise(s,at+q[4]+.05),f=filt(q[1],q[2],q[3]);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v*q[5],s+at);g.gain.exponentialRampToValueAtTime(.0001,s+at+q[4]);n.connect(f);f.connect(g)}
    else if(q[0]==='m'){const mg=gain(1.3),bp=filt('bandpass',q[1],.7),hp=filt('highpass',q[2]),n=noise(s,q[3]+.06),ng=gain(.4);
      g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v*q[4],s+.001);g.gain.exponentialRampToValueAtTime(.0001,s+q[3]);
      N.metal.connect(mg);mg.connect(bp);bp.connect(hp);n.connect(ng);ng.connect(hp);hp.connect(g);n.onended=()=>{try{N.metal.disconnect(mg)}catch(e){}}}
    else{const n=noise(s,q[2]+.1),bp=filt('bandpass',q[1],1.1),gg=g.gain;for(let i=0;i<3;i++){const a=s+i*.011;gg.setValueAtTime(v*q[3],a);gg.exponentialRampToValueAtTime(v*q[3]*.2,a+.009)}
      gg.setValueAtTime(v*q[3],s+.033);gg.exponentialRampToValueAtTime(.0001,s+.033+q[2]);n.connect(bp);bp.connect(g)}}}
function tone(t,midi,dur,vel,P,bus,sw,br){
  const hz=mtof(midi),a=P.a||.004,hold=P.s>0,end=hold?t+Math.max(dur,a+.03):t+P.d,rel=P.r||.05,stop=(hold?end+rel*5:t+P.d*1.5)+.02,pk=vel*(P.g||1),g=ac.createGain();
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(pk,t+a);
  if(hold){g.gain.setTargetAtTime(pk*P.s,t+a,P.d/3);g.gain.setTargetAtTime(0,end,rel)}else g.gain.setTargetAtTime(0,t+a,P.d/4);
  let src,node;const fm=P.fmts?P.fmts[midi%P.fmts.length]:P.fmt;
  if(fm){src=ac.createGain();node=ac.createGain();for(const q of fm){const b=filt('bandpass',q[0],q[1]),bg=gain(q[2]*3);src.connect(b);b.connect(bg);bg.connect(node)}}
  else if(P.f){const F=P.f,base=Math.min(16000,(F[5]?hz*F[1]:F[1])*(br||1)*(1+(sw||0)*(P.sw||0))),f=filt(F[0],base,F[4]||.7);
    if(F[2]>1){f.frequency.setValueAtTime(Math.min(18000,base*F[2]),t);f.frequency.setTargetAtTime(base,t+.003,F[3]/3)}src=node=f}
  else src=node=ac.createGain();
  const n=P.o.length;let lfo=null;
  if(P.vib){const l=ac.createOscillator();lfo=ac.createGain();l.frequency.value=P.vib[0];lfo.gain.setValueAtTime(0,t);lfo.gain.linearRampToValueAtTime(P.vib[1],t+.25);l.connect(lfo);l.start(t);l.stop(stop)}
  P.o.forEach((q,i)=>{const o=ac.createOscillator(),og=gain(q[3]),fr=hz*Math.pow(2,q[2]);
    if(q[0]==='organ')o.setPeriodicWave(N.organ);else o.type=q[0];o.frequency.value=fr;o.detune.value=q[1];
    if(P.fm){const m=ac.createOscillator(),mg=ac.createGain(),ix=fr*P.fm[1];m.frequency.value=fr*P.fm[0];mg.gain.setValueAtTime(ix,t);mg.gain.setTargetAtTime(ix*P.fm[3],t,P.fm[2]/3);m.connect(mg);mg.connect(o.frequency);m.start(t);m.stop(stop)}
    if(lfo)lfo.connect(o.detune);
    o.connect(og);if(P.w&&n>1){const pn=panNode(P.w*(i/(n-1)*2-1));og.connect(pn);pn.connect(src)}else og.connect(src);
    o.start(t);o.stop(stop)});
  if(P.air){const nz=noise(t,stop-t),bp=filt('bandpass',Math.min(12000,hz*P.air[0]),P.air[1]);nz.connect(bp);bp.connect(src)}
  node.connect(g);let out=g;
  if(P.drv){const ws=ac.createWaveShaper(),og=gain(P.drv);ws.curve=N.curve3;g.connect(ws);ws.connect(og);out=og}
  out.connect(bus);if(P.dly)send(out,N.ppIn,P.dly);if(P.rev)send(out,N.revIn,P.rev)}
function pDrum(id,nm,t,v,pan,tune,rev){const P=KIT[id][nm];drum(t,v*LEVEL[id]*trim(id,nm),P.p,N.bus[id],pan,tune||1,rev==null?P.rev:rev)}
function pKick(t,v){const nm=G.inst.kick,P=KIT.kick[nm];drum(t,v*LEVEL.kick*trim('kick',nm),P.p,P.drv?N.hard:N.kickSh,0,G.kickHz);N.duck.gain.setTargetAtTime(G.duck,t,.004);N.duck.gain.setTargetAtTime(1,t+.06,.07)}
function pPerc(t,v,d){const nm=G.inst.perc,P=KIT.perc[nm];drum(t,v*LEVEL.perc*trim('perc',nm),P.p3[d-1],N.bus.perc,G.percPan*(d-2),1,P.rev)}
function pTone(id,t,midi,dur,vm,sw,bus){const nm=G.inst[id];tone(t,midi,dur,LEVEL[id]*trim(id,nm)*vm,SYN[id][nm],bus||N.bus[id],sw,G.br[id])}
function crash(t,v){const n=noise(t,1.7),hp=filt('highpass',4500),g=ac.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+1.5);n.connect(hp);hp.connect(g);g.connect(N.drum);send(g,N.revIn,.3)}
function riser(t,d,v){v=v||.2;const n=noise(t,d+.1),f=filt('bandpass',300,1.4),g=ac.createGain();f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(9000,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d);g.gain.linearRampToValueAtTime(.0001,t+d+.05);n.connect(f);f.connect(g);g.connect(N.drum);
  const o=ac.createOscillator(),og=ac.createGain();o.type='sine';o.frequency.setValueAtTime(mtof(G.low+36),t);o.frequency.exponentialRampToValueAtTime(mtof(G.low+60),t+d);og.gain.setValueAtTime(.0001,t);og.gain.linearRampToValueAtTime(v*.3,t+d);og.gain.linearRampToValueAtTime(.0001,t+d+.05);o.connect(og);og.connect(N.drum);send(og,N.revIn,.4);o.start(t);o.stop(t+d+.1)}
function downlift(t,d){const n=noise(t,d+.1),f=filt('lowpass',9000,1),g=ac.createGain();f.frequency.setValueAtTime(9000,t);f.frequency.exponentialRampToValueAtTime(200,t+d);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(f);f.connect(g);g.connect(N.drum);send(g,N.revIn,.3)}
function impact(t){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(G.kickHz*3,t);o.frequency.exponentialRampToValueAtTime(G.kickHz*.75,t+.5);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.5,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+1.3);o.connect(g);g.connect(N.drum);o.start(t);o.stop(t+1.4)}

function sched(s,t0){
  if(s===0)onBar(t0);
  const L=live,t=t0+(s%2?G.swing*stepDur:0),v=L.v,now=ac.currentTime,I=G.inst;
  q.push({t:t0,s});
  if(s>=L.gapFrom)return;
  if(v.kick&&v.kick[s])pKick(t,v.kick[s]);
  if(v.clap&&v.clap[s]){const tc=Math.max(now,t+G.feel.clap);if(L.roll)pDrum('clap','Snare',tc,v.clap[s]*.9,0,1+.6*(L.rp+s/64));else pDrum('clap',I.clap,tc,v.clap[s],0,1,L.thr&&s>=12?.7:null)}
  if(v.ohat&&v.ohat[s])pDrum('ohat',I.ohat,t+G.feel.hat,1,.2);
  if(v.hat&&v.hat[s])pDrum('hat',I.hat,t+G.feel.hat,v.hat[s]*(.92+Math.random()*.16),s%4===2?.22:-.14);
  if(v.perc&&v.perc[s])pPerc(t+G.feel.perc,v.perc[s]*(.9+Math.random()*.1),L.pd[s]);
  if(L.ride&&L.ride[s])drum(t+G.feel.hat,.5*LEVEL.ohat*trim('ohat','Ride')*L.ride[s],KIT.ohat.Ride.p,N.dhp,.3,1);
  const pr=ctx.pat.chords||HOME,rt=pr.roots[L.bi],sw=phase==='play'&&arrBar>=0?((arrBar%8)+s/16)/8:.35;
  if(L.bass&&L.bass[s]>=0){let k=1;while(k<4&&L.bass[(s+k)%16]<0)k++;pTone('bass',t+G.feel.bass,bassMidi(rt,L.bass[s],G),Math.min(k,G.bassGate)*stepDur*.92,L.bass[s]===2?1.2:1,sw,N.bassSh)}
  if(L.chordHit&&L.chordHit[s]){let k=1;while(s+k<L.gapFrom&&!L.chordHit[s+k])k++;const vv=voicing(rt,pr.inv[L.bi],G),P=SYN.chords[I.chords];vv.forEach((m,ix)=>pTone('chords',t+ix*(G.strum||0),m,k*stepDur*(P.len||.5),1/Math.sqrt(vv.length),sw))}
  if(L.pad&&L.pad[s]&&(s===0||!L.pad[s-1])){let k=1;while(s+k<L.gapFrom&&L.pad[s+k])k++;const b0=bassMidi(rt,0,G),vv=SYN.pad[I.pad].low?[b0+12,b0+19]:voicing(rt,pr.inv[L.bi],G);for(const m of vv)pTone('pad',t,m,k*stepDur*.97,1/Math.sqrt(vv.length),sw)}
  if(L.arp&&L.arp[s]>=0)pTone('arp',t,arpNote(rt,L.arp[s],G),stepDur*.9,1,sw);
  if(L.lead&&L.lead[s]>=0){let k=1;while(s+k<16&&L.lead[s+k]<0)k++;const m=G.leadBase+semi(L.lead[s],G),d=Math.min(k,8)*stepDur*.95,lv=G.riff?.8:1;pTone('lead',t,m,d,lv,sw);if(L.oct)pTone('lead',t,m+12,d,lv*.34,sw)}}

let live=EMPTY,rng=null,S=null,stages=[],qi=0,step=0,gbar=0,nextT=0;
const LIVE={on:false,ended:false,rec:false,t0:null,cl:[],cr:[],proc:null};
const snap=()=>({G,ctx,phase,arrBar,plan,stepDur,q,ac,N,noiseBuf,fbin,fdata,live});
const rest=s=>{({G,ctx,phase,arrBar,plan,stepDur,q,ac,N,noiseBuf,fbin,fdata,live}=s)};
function startStage(){const s=stages[qi];ctx.pass=s.pass;ctx.F=F0;return newSearch(s.i,ctx,rng)}
function onBar(t0){
  if(phase==='search'){
    if(S){polish(S,ctx,rng);ctx.pat[S.L.id]=S.pat;S=null;qi++}
    if(qi<stages.length){S=startStage();if(S.pass===2)stepSearch(S,ctx,rng);else stepSearch(S,ctx,rng);ctx.pat[S.L.id]=S.pat;live=renderBar(ctx.pat,G,null,gbar);return}
    phase='play';arrBar=-1}
  if(LIVE.on&&ac===st.pc&&arrBar+1>=plan.length){LIVE.ended=true;live=EMPTY;return}
  arrBar++;const k=arrBar%plan.length,pb=plan[k],bd=stepDur*16;
  live=renderBar(ctx.pat,G,pb,arrBar);live.thr=pb.fill===2;
  N.mlp.frequency.setValueAtTime(pb.lp[0],t0);if(pb.lp[1]!==pb.lp[0])N.mlp.frequency.exponentialRampToValueAtTime(pb.lp[1],t0+bd-.005);
  N.dhp.frequency.setValueAtTime(pb.hp[0],t0);if(pb.hp[1]!==pb.hp[0])N.dhp.frequency.exponentialRampToValueAtTime(pb.hp[1],t0+bd-.005);
  if(G.plan==='lofi')return;
  if(pb.first){if(pb.drop){impact(t0);crash(t0,.2)}else if(pb.n==='Break'){downlift(t0,bd*2);crash(t0,.12)}else if(pb.n==='Groove'||pb.n==='Outro')crash(t0,.12)}
  if(pb.build&&pb.e===3)riser(t0,bd*4-stepDur*4);
  if(pb.pre)riser(t0,bd,.12)}

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let SR=44100;const TAIL=3.2,FADE=.6;

// ---- lo-fi tape effect ----
function tape(L,R,sr,g){const n=L.length,rs=rngFrom(g.seed*13+5),ph1=rs()*6.28,ph2=rs()*6.28,f1=.3+rs()*.3,f2=4.5+rs()*2,a=1-Math.exp(-6.2832*4300/sr),ch=[L,R];
  const dl=new Float32Array(n);for(let i=0;i<n;i++){const t=i/sr;dl[i]=(.0011*Math.sin(6.2832*f1*t+ph1)+.00004*Math.sin(6.2832*f2*t+ph2)+.002)*sr}
  const pops=[];let t=rs()*.4;while(t<n/sr){pops.push([Math.floor(t*sr),(rs()<.12?.09:.015)+rs()*.04]);t+=.08+rs()*.45}
  ch.forEach((x,c)=>{const y=new Float32Array(n);let z1=0,z2=0;
    for(let i=0;i<n;i++){const p=i-dl[i],i0=Math.floor(p),fr=p-i0,v=i0>=0?x[i0]*(1-fr)+x[i0+1]*fr:0;z1+=a*(v-z1);z2+=a*(z1-z1*0-z2);
      let o=Math.tanh(1.35*z2)/Math.tanh(1.35);o+=(rs()*2-1)*.0011;if(rs()<.0003)o+=(rs()*2-1)*.008;y[i]=o}
    for(const [pos,amp] of pops){const len=Math.floor(.003*sr);for(let k=0;k<len&&pos+k<n;k++)y[pos+k]+=amp*(rs()*2-1)*Math.exp(-k/(.0006*sr))*(c?.8:1)}
    x.set(y)})}
function loud(L,R){let pk=0;for(let i=0;i<L.length;i++){const m=Math.max(Math.abs(L[i]),Math.abs(R[i]));if(m>pk)pk=m}
  if(pk>.97){const g=.97/pk;for(let i=0;i<L.length;i++){L[i]*=g;R[i]*=g}}}

// ---- compose & render offline for subsequent tracks ----
async function makeTrack(want, maxBars){
  const seed=((Math.random()*90000)|0)+1000;
  const keep=snap();let off,bars,barDur,oc,secs;
  try{
    phase='play';
    const run=runAll(seed,want);
    G=run.G;ctx=run.ctx;ctx.pass=2;
    let fullPlan=makePlan(G);
    if(maxBars&&maxBars>0&&maxBars<fullPlan.length)plan=fullPlan.slice(0,maxBars);
    else plan=fullPlan;
    stepDur=60/G.bpm/4;arrBar=-1;q=[];live=EMPTY;
    bars=plan.length;barDur=stepDur*16;secs=plan.map(p=>p.n);const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    oc=new OC(2,Math.ceil(SR*(bars*barDur+TAIL)),SR);N={bus:{},tap:{}};initAudio(oc);off=snap()
  }finally{rest(keep)}
  for(let b0=0;b0<bars;b0+=8){
    const k=snap();rest(off);
    try{for(let b=b0;b<Math.min(bars,b0+8);b++)for(let s=0;s<16;s++)sched(s,.02+(b*16+s)*stepDur)}
    finally{off=snap();rest(k)}
    await sleep(0)
  }
  const fam=off.G.fam||STYLES.find(s=>s.name===off.G.style)?.fam||'House';
  const info={fam,style:off.G.style,key:off.G.keyName,bpm:off.G.bpm,seed:off.G.seed},gg=off.G;
  const buf=await oc.startRendering(),L=buf.getChannelData(0),R=buf.getChannelData(1);
  await sleep(0);if(fam==='Lo-fi')tape(L,R,SR,gg);loud(L,R);
  return{buf,dur:bars*barDur,sections:secs,barDur,info}}

// ---- first track: live composition for instant startup ----
function crackleBuf(p){const sr=p.sampleRate,n=sr*8,b=p.createBuffer(1,n,sr),d=b.getChannelData(0);
  for(let i=0;i<n;i++){d[i]=(Math.random()*2-1)*.0011;if(Math.random()<.0003)d[i]+=(Math.random()*2-1)*.008}
  let t=Math.random()*.4;while(t<8-.01){const pos=Math.floor(t*sr),amp=(Math.random()<.12?.09:.015)+Math.random()*.04;
    for(let k=0;k<Math.floor(.003*sr)&&pos+k<n;k++)d[pos+k]+=amp*(Math.random()*2-1)*Math.exp(-k/(.0006*sr));t+=.08+Math.random()*.45}return b}
function liveOutput(){const p=st.pc;N.an.disconnect();const lg=gain(1);st.liveGain=lg;let tail=N.an;
  if(G.fam==='Lo-fi'){const dl=p.createDelay(.05);dl.delayTime.value=.003;
    [[.3+Math.random()*.3,.0011],[4.5+Math.random()*2,.00004]].forEach(a=>{const o=p.createOscillator(),g=gain(a[1]);o.frequency.value=a[0];o.connect(g);g.connect(dl.delayTime);o.start()});
    const sh=ac.createWaveShaper();sh.curve=tanhCurve(1.35);chain(N.an,dl,filt('lowpass',4300,.7),filt('lowpass',4300,.7),sh);tail=sh;
    const cs=p.createBufferSource();cs.buffer=crackleBuf(p);cs.loop=true;cs.connect(lg);cs.start()}
  tail.connect(lg);lg.connect(st.master);
  const pr=p.createScriptProcessor(4096,2,2),mute=gain(0);lg.connect(pr);pr.connect(mute);mute.connect(p.destination);
  LIVE.proc=pr;LIVE.cl=[];LIVE.cr=[];LIVE.t0=null;LIVE.rec=true;
  pr.onaudioprocess=e=>{if(!LIVE.rec)return;if(LIVE.t0==null)LIVE.t0=e.playbackTime;LIVE.cl.push(e.inputBuffer.getChannelData(0).slice());LIVE.cr.push(e.inputBuffer.getChannelData(1).slice())}}
function startLive(){const seed=((Math.random()*90000)|0)+1000;
  G=makeGenome(seed,st.want);rng=rngFrom(seed*31+7);ctx={G,pat:{},pass:1,F:F0};S=null;phase='search';arrBar=-1;plan=makePlan(G);
  stages=LAYERS.map((L,i)=>({i,pass:1})).concat(PASS2.map(id=>({i:IDS.indexOf(id),pass:2})));qi=0;live=EMPTY;step=0;gbar=0;stepDur=60/G.bpm/4;q=[];
  N={bus:{},tap:{}};ac=st.pc;initAudio(st.pc);liveOutput();LIVE.N=N;LIVE.on=true;LIVE.ended=false;
  const bd=stepDur*16,start=st.pc.currentTime+.02;nextT=start;
  const T={live:true,start,barDur:bd,dur:(stages.length+plan.length)*bd,info:{fam:G.fam||STYLES.find(s=>s.name===G.style)?.fam||'House',style:G.style,key:G.keyName,bpm:G.bpm,seed},
    sections:stages.map(s=>(s.pass===1?'Composing · ':'Tuning the mix · ')+LAYERS[s.i].name).concat(plan.map(p=>p.n))};
  st.cur=T;st.liveT=T;announce(T);$('sect').textContent=T.sections[0]||'';
  liveTick();clearInterval(st.ltimer);st.ltimer=setInterval(liveTick,25)}
function liveTick(){if(!LIVE.on||ac!==st.pc&&!st.on)return;const p=st.pc,lim=p.currentTime+2.5;if(nextT<p.currentTime-.5)nextT=p.currentTime+.02;
  while(nextT<lim&&!LIVE.ended){sched(step,nextT);nextT+=stepDur;step=(step+1)%16;if(step===0)gbar++}q.length=0;
  if(LIVE.ended){LIVE.on=false;clearInterval(st.ltimer)}}

// ---- background noise generator ----
function noiseBuf2(type){const p=st.pc,n=Math.floor(p.sampleRate*6),X=Math.floor(p.sampleRate*.2),b=p.createBuffer(2,n,p.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c),t=new Float32Array(n+X);let l=0,b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
    for(let i=0;i<n+X;i++){const w=Math.random()*2-1;
      if(type==='white')t[i]=w*.5;
      else if(type==='pink'){b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;t[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}
      else{l=(l+.02*w)/1.02;t[i]=l*3.5}}
    for(let i=0;i<n;i++)d[i]=i<X?t[i]*(i/X)+t[n+i]*(1-i/X):t[i]}return b}
function setNoise(type){st.nzType=type;
  document.querySelectorAll('[data-nz]').forEach(b=>{
    const match=b.dataset.nz===type;
    b.className=match
      ?'px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-900 text-white dark:bg-white/25 dark:text-white border border-slate-900 dark:border-white/35 shadow-sm transition-all cursor-pointer'
      :'px-3 py-1.5 rounded-full text-xs font-medium bg-white/50 hover:bg-white/80 text-slate-700 dark:bg-white/[0.06] dark:hover:bg-white/[0.14] dark:text-white/80 border border-slate-900/10 dark:border-white/15 transition-all cursor-pointer';
  });
  if(!st.pc)return;
  if(st.noise){try{st.noise.src.stop()}catch(e){}st.noise=null}
  if(type==='off'){showToast('Ambient noise turned off');return}
  const p=st.pc,s=p.createBufferSource(),g=p.createGain();s.buffer=noiseBuf2(type);s.loop=true;s.connect(g);g.connect(p.destination);s.start();st.noise={src:s,gain:g};setNoiseVol();
  showToast('Ambient noise: '+type);
}
function setNoiseVol(v){
  if(v!==undefined)$('nv').value=v;
  const val=$('nv').value/100;
  $('noise-val').textContent=Math.round(val*100)+'%';
  if(st.noise&&st.pc)st.noise.gain.gain.setTargetAtTime(val*val*.4,st.pc.currentTime,.02);
}
function setMasterVol(v){
  if(v!==undefined)$('vol-slider').value=v;
  const val=$('vol-slider').value/100;
  $('vol-val').textContent=Math.round(val*100)+'%';
  if(st.master&&st.pc)st.master.gain.setTargetAtTime(val*.9,st.pc.currentTime,.02);
}