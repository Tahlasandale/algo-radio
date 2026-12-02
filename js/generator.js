/**
 * Algo Radio - Music Generation Engine & Pattern Optimization
 */
// ---- arrangement: section plans ----
function makePlan(G){const all=IDS.slice(),noLead=all.filter(x=>x!=='lead'),late=G.lateLead;
  const secs=G.plan==='ambient'?[
    {n:'Drift',len:4,on:['pad'],lp:[900,2400]},
    {n:'Horizon',len:6,on:['pad','chords','arp'],lp:[2400,4800]},
    {n:'Deep',len:8,on:['pad','chords','arp','bass','lead'],add:{4:['perc']},lp:[4800,6200]},
    {n:'Shimmer',len:6,on:['pad','chords','arp','lead'],lp:[6200,3200]},
    {n:'Fade',len:4,on:['pad','chords'],lp:[3200,1100]}]
  :G.plan==='lofi'?[
    {n:'Intro',len:4,on:['chords','pad'],lp:[1400,3400]},
    {n:'Groove',len:8,on:['chords','pad','kick','clap','hat','bass'],add:{4:['perc']},lp:[3400,3400]},
    {n:'Loop',len:8,on:['chords','pad','kick','clap','hat','bass','perc','arp'],add:{4:['lead']},lp:[3600,3600]},
    {n:'Break',len:4,on:['chords','pad','lead'],lp:[3400,1900]},
    {n:'Loop B',len:8,on:all,lp:[3600,3600]},
    {n:'Outro',len:4,on:['chords','pad','hat'],lp:[3400,1000]}]
  :G.plan==='techno'?[
    {n:'Intro',len:4,on:['kick','hat'],add:{2:['perc']}},
    {n:'Groove',len:8,on:['kick','hat','perc','clap','ohat','bass'],add:{4:['arp']}},
    {n:'Peak A',len:8,on:noLead,add:{4:['lead']},drop:true},
    {n:'Break',len:4,on:['pad','chords','arp'],lp:[1200,6000]},
    {n:'Build',len:4,on:['pad','chords','arp','perc','hat','lead'],build:true,lp:[6000,18000],hp:[30,400]},
    {n:'Peak B',len:8,on:all,big:true,drop:true},
    {n:'Outro',len:4,on:['kick','hat','perc','bass'],cut:{2:['bass']}}]
  :G.plan==='trance'?[
    {n:'Intro',len:4,on:['kick','hat'],add:{2:['bass','ohat']}},
    {n:'Groove',len:8,on:['kick','hat','ohat','clap','bass','perc','arp']},
    {n:'Drop A',len:8,on:all,drop:true},
    {n:'Break',len:8,on:['pad'],add:{2:['chords'],4:['lead','arp']},lp:[700,4500]},
    {n:'Build',len:4,on:['pad','chords','lead','arp','hat'],build:true,lp:[4500,18000],hp:[30,500]},
    {n:'Drop B',len:8,on:all,big:true,drop:true},
    {n:'Outro',len:4,on:['kick','hat','ohat','bass','pad'],cut:{2:['bass','ohat']}}]
  :[
    {n:'Intro',len:4,on:['kick','hat'],add:{2:['perc']}},
    {n:'Groove',len:8,on:['kick','hat','perc','clap','ohat','bass'],add:{4:['arp']}},
    {n:'Drop A',len:8,on:late?noLead:all,add:late?{4:['lead']}:{},drop:true},
    {n:'Break',len:4,on:['pad','chords','lead'],add:{2:['perc','arp']},lp:[900,5000]},
    {n:'Build',len:4,on:['pad','chords','lead','arp','perc','hat'],build:true,lp:[5000,18000],hp:[30,450]},
    {n:'Drop B',len:8,on:all,big:true,drop:true},
    {n:'Outro',len:4,on:['kick','hat','perc','clap','bass','pad'],cut:{2:['clap','bass','pad']}}];
  const plan=[];
  secs.forEach((sc,si)=>{const on={};sc.on.forEach(x=>{on[x]=1});const f=(a,k)=>a[0]*Math.pow(a[1]/a[0],k/sc.len);
    for(let i=0;i<sc.len;i++){if(sc.add&&sc.add[i])sc.add[i].forEach(x=>{on[x]=1});if(sc.cut&&sc.cut[i])sc.cut[i].forEach(x=>{delete on[x]});
      const e=sc.len-1-i;
      plan.push({si,n:sc.n,i,len:sc.len,e,on:Object.assign({},on),first:i===0,drop:!!sc.drop,big:!!sc.big,build:!!sc.build,roll:!!sc.build&&e<=3,
        fill:on.kick&&G.plan!=='lofi'?((i+1)%8===0?2:(i+1)%4===0?1:0):0,
        lp:sc.lp?[f(sc.lp,i),f(sc.lp,i+1)]:[18000,18000],hp:sc.hp?[f(sc.hp,i),f(sc.hp,i+1)]:[30,30]})}});
  plan.forEach((b,k)=>{const nx=plan[(k+1)%plan.length];b.pre=nx.first&&nx.drop&&!b.build});
  return plan}
function renderBar(P,G,pb,cb){const on=id=>P[id]&&(!pb||pb.on[id]),fill=pb?pb.fill:0,
    L={bi:cb%4,v:{},pd:null,bass:null,lead:null,chordHit:null,pad:null,arp:null,ride:null,oct:false,gapFrom:16,roll:!!(pb&&pb.roll),rp:pb&&pb.roll?(3-pb.e)/4:0};
  if(on('kick')){L.v.kick=P.kick.map((x,i)=>x?(i%4===0?1:.78):0);if(fill===2){if(G.fillKind===0)for(let s=12;s<16;s++)L.v.kick[s]=0;else{L.v.kick[14]=.8;L.v.kick[15]=.9}}}
  if(on('clap')){L.v.clap=P.clap.map(x=>LV[x]);if(fill===1&&!L.v.clap[15])L.v.clap[15]=.35;if(fill===2)for(let k=0;k<4;k++)L.v.clap[12+k]=Math.max(L.v.clap[12+k],.4+.18*k)}
  if(L.roll){const c=Array(16).fill(0),e=pb.e;for(let s=0;s<16;s++){if(e>=2){if(s%4===0)c[s]=.45}else if(e===1){if(s%2===0)c[s]=.4+.02*s}else c[s]=.35+.05*s}L.v.clap=c}
  if(on('hat')){L.v.hat=P.hat.map(x=>LV[x]);if(pb&&pb.big)for(let s=1;s<16;s+=2)if(!L.v.hat[s])L.v.hat[s]=.3;if(fill===1){L.v.hat[13]=Math.max(L.v.hat[13],.5);L.v.hat[15]=Math.max(L.v.hat[15],.6)}}
  if(on('ohat')){L.v.ohat=P.ohat.map(x=>x?1:0);if(fill>=1&&!(L.v.kick&&L.v.kick[14]))L.v.ohat[14]=1}
  if(L.v.hat&&L.v.ohat)for(let s=0;s<16;s++)if(L.v.ohat[s])L.v.hat[s]=0;
  if(on('perc')){L.pd=P.perc.slice();L.v.perc=P.perc.map((x,i)=>x?(i%4===2?1:i%2?.6:.85):0);
    if(fill===2&&G.fillKind===1)for(let k=0;k<4;k++){L.v.perc[12+k]=Math.max(L.v.perc[12+k],.5+.15*k);if(!L.pd[12+k])L.pd[12+k]=3-(k%3)}}
  if(on('bass')){L.bass=P.bass.slice();if(fill>=1){if(!(L.v.kick&&L.v.kick[13]))L.bass[13]=2;if(!(L.v.kick&&L.v.kick[15]))L.bass[15]=1}}
  if(on('chords'))L.chordHit=P.chords.hit.slice();
  if(on('pad'))L.pad=P.pad.slice();
  if(on('arp'))L.arp=P.arp.slice();
  if(on('lead')){const o=(cb%2)*16;L.lead=P.lead.slice(o,o+16);L.oct=!!(pb&&pb.big)}
  if(pb&&pb.big)L.ride=W.map((x,i)=>i%2?0:(i%4===2?.9:.6));
  if(pb&&pb.build&&pb.e===0)L.gapFrom=12;
  return L}


// ---------- Lo-fi Rules & Feel Overrides ----------
const KICK = [
  { n: "Anchor on one", w: 4, why: "The groove starts with a kick on the downbeat.", f: p => p[0] ? 1 : 0 },
  { n: "Boom-bap push", w: 3, why: "A second kick just before beat two or three keeps it rolling.", f: p => (p[6] || p[7] || p[10] || p[9]) ? 1 : 0.2 },
  { n: "Snare lane clear", w: 3, why: "No kick on beats two and four, where the snare lives.", f: p => 1 - (has(p, 4) + has(p, 12)) / 2 },
  { n: "Sparse", w: 2.5, why: "About three or four kicks per bar.", f: p => near(cnt(p), 3.5, 3) },
  { n: "Room to ring", w: 1.5, why: "No kicks back to back.", f: p => { let b = 0; for (let i = 0; i < 16; i++) if (p[i] && p[(i + 1) % 16]) b++; return b ? 0 : 1; } }
];
const FIFTHS = { n: "Falling fifths", w: 2.5, why: "Roots that fall a fifth (two-five-one) are the jazz sound.", f: p => { let k = 0; for (let i = 0; i < 4; i++) if (((p.roots[(i + 1) % 4] - p.roots[i]) + 7) % 7 === 3) k++; return k / 4; } };
const PEDAL_BASS = { n: "Pedal tone", w: 3.5, why: "A steady root drone on beat 1 anchors the harmonic space.", f: p => (p[0] >= 0 ? 1 : 0) * near(cnt(bin(p)), 2, 2) };
const OUTRUN_DRIVE = { n: "Driving 8th/16th pulse", w: 3, why: "A relentless eighth or sixteenth note pulse drives the Outrun groove.", f: p => { let e = 0; for (let i = 0; i < 16; i += 2) if (p[i] >= 0) e++; return e / 8; } };
const HARD_FOUR = { n: "Strict four-on-the-floor", w: 5, why: "Hardstyle and Schranz require locked quarter-note kicks with zero clutter.", f: p => (p[0] && p[4] && p[8] && p[12] && cnt(p) === 4) ? 1 : 0 };

const _rulesOf = rulesOf;
rulesOf = function(L, pass, G) {
  const b = _rulesOf(L, pass, G);
  if (!G) return b;
  if (G.fam === "Lo-fi") {
    if (L.id === "kick") return KICK;
    if (L.id === "chords" && pass === 1) return b.concat([FIFTHS]);
  } else if (G.fam === "Ambient") {
    if (L.id === "bass") return b.concat([PEDAL_BASS]);
  } else if (G.fam === "Synthwave") {
    if (L.id === "bass" && G.style !== "Vaporwave") return b.concat([OUTRUN_DRIVE]);
    if (L.id === "chords" && G.style === "Vaporwave" && pass === 1) return b.concat([FIFTHS]);
  } else if (G.fam === "Hard") {
    if (L.id === "kick") return [HARD_FOUR];
  }
  return b;
};
const _mg = makeGenome;
makeGenome = function(seed, want) {
  const G = _mg(seed, want);
  if (G.fam === "Lo-fi") {
    const r = rngFrom(seed * 17 + 3);
    G.feel = { hat: rf(r, 0.004, 0.014), clap: rf(r, 0.012, 0.03), perc: rf(r, 0.004, 0.016), bass: rf(r, 0.006, 0.016) };
    G.duck = rf(r, 0.72, 0.88);
    G.strum = rf(r, 0.012, 0.03);
  }
  return G;
};
