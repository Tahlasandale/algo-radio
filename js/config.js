/**
 * Algo Radio - Musical Configuration, Scales, Synthesizers & Kits
 */
// ---------- pure logic: instruments, styles, genome, rules, search, arrangement (no DOM, no audio) ----------
const W=[5,1,2,1,3,1,2,1,4,1,2,1,3,1,2,1];            // metrical weight of each 16th step
const IDS=['kick','clap','hat','ohat','perc','bass','chords','pad','arp','lead'];
const PASS2=['hat','perc','bass','chords','arp','lead'];
const LV=[0,.35,.7,1];                                  // hit level 0..3 -> loudness
const BANDS=['Sub','Bass','Low mid','Mid','High','Air'];
const F0={kick:[1,.5,.15,.05,.03,.01],clap:[0,.01,.15,.5,.3,.1],hat:[0,0,0,.004,.06,.2],ohat:[0,0,0,.006,.08,.2],perc:[0,.03,.24,.15,.06,.015],bass:[.48,.6,.3,.09,.02,0],chords:[0,.08,.36,.32,.12,.02],pad:[0,.04,.2,.2,.06,.01],arp:[0,0,.06,.22,.14,.03],lead:[0,.015,.15,.3,.15,.03]};
const NOTE=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const SCALES={
  'natural minor':[0,2,3,5,7,8,10],
  'Dorian':       [0,2,3,5,7,9,10],
  'Phrygian':     [0,1,3,5,7,8,10],
  'harmonic minor':[0,2,3,5,7,8,11],
  'major':        [0,2,4,5,7,9,11],
  'Mixolydian':   [0,2,4,5,7,9,10],
  'Lydian':       [0,2,4,6,7,9,11]
};
const BAD={
  'natural minor':[1,5],
  'Dorian':       [1,5],
  'Phrygian':     [4],
  'harmonic minor':[1,6],
  'major':        [6],
  'Mixolydian':   [6],
  'Lydian':       [3]
};
function mtof(m){return 440*Math.pow(2,(m-69)/12)}
function c01(x){return Math.max(0,Math.min(1,x))}
function near(x,t,s){return c01(1-Math.abs(x-t)/s)}
function cnt(b){let c=0;for(let i=0;i<b.length;i++)if(b[i])c++;return c}
function bin(p){return p.map(x=>x>=0?1:0)}
function has(p,i){return p[i]?1:0}
function plural(n,w){return n===1?'1 '+w:n+' '+w+'s'}
function rngFrom(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ri(r,a,b){return a+Math.floor(r()*(b-a+1))}
function rf(r,a,b){return a+r()*(b-a)}
function pick(r,arr){return arr[Math.floor(r()*arr.length)]}
const BOFF=[0,4,2,7];
function sync(b){let s=0;for(let i=0;i<16;i++){if(!b[i])continue;let j=(i+1)%16,mx=0;while(!b[j]&&j!==i){if(W[j]>mx)mx=W[j];j=(j+1)%16}if(mx>W[i])s+=mx-W[i]}return s}
function evenness(b){const pos=[];for(let i=0;i<16;i++)if(b[i])pos.push(i);const k=pos.length;if(k<2)return k?1:0;const ideal=16/k;let d=0;for(let i=0;i<k;i++){const ioi=((pos[(i+1)%k]-pos[i])+16)%16||16;d+=Math.abs(ioi-ideal)}return c01(1-d/k/ideal)}
function semi(deg,G){const o=Math.floor(deg/7),i=((deg%7)+7)%7;return G.scale[i]+12*o}
function chordDegs(root,G){const d=[root,root+2,root+4];if(G.ext>=4)d.push(root+6);if(G.ext>=5&&semi(root+8,G)-semi(root,G)===14)d.push(root+8);return d}
function voicing(root,inv,G){const n=chordDegs(root,G).map(d=>G.chordTonic+semi(d,G));for(let k=0;k<inv;k++)n[k%n.length]+=12;const mean=n.reduce((a,b)=>a+b,0)/n.length,sh=Math.round((62-mean)/12)*12;return n.map(x=>x+sh).sort((a,b)=>a-b)}
function vlDist(A,B){let s=0;for(const a of A){let m=99;for(const b of B)m=Math.min(m,Math.abs(a-b));s+=m}for(const b of B){let m=99;for(const a of A)m=Math.min(m,Math.abs(a-b));s+=m}return s/(A.length+B.length)}
function bassMidi(rd,idx,G){let m=G.low+G.scale[rd];if(m>=40)m-=12;return m+semi(rd+BOFF[idx],G)-semi(rd,G)}
function arpNote(root,idx,G){const o=chordDegs(root,G).map(d=>semi(d,G)-semi(root,G)).filter(x=>x<12).sort((a,b)=>a-b),m=o.length;let b=G.chordTonic+12+semi(root,G);if(b>72)b-=12;return b+o[idx%m]+12*Math.floor(idx/m)}
function chordInfo(root,G){const t=semi(root+2,G)-semi(root,G),f=semi(root+4,G)-semi(root,G),sv=semi(root+6,G)-semi(root,G),minor=t===3,dim=f===6,n=chordDegs(root,G).length;
  let q=dim?'dim':(minor?'m':'');if(n>=4)q+=sv===10?(minor?'7':'7'):(sv===11?'maj7':'7');if(n>=5)q=q.replace('7','9');
  const pc=(G.chordTonic+semi(root,G))%12;return NOTE[pc]+q}

const K9=[['o','sine',3.6,1,.07,.3,1,1],['o','triangle',8,2,.028,.07,.45,1],['n','highpass',3000,.7,.012,.2]];
const KIT={
 kick:{
  '909':{p:K9},
  '808':{p:[['o','sine',2.2,1,.05,.6,1,1],['n','highpass',2500,.7,.008,.1]]},
  'House':{p:[['o','sine',3,1,.09,.36,1,1],['o','triangle',5,2,.03,.06,.3,1],['n','lowpass',1200,.7,.02,.12]]},
  'Punch':{p:[['o','sine',4.5,1,.05,.24,1,1],['o','triangle',10,2,.02,.05,.5,1],['n','highpass',4000,.7,.008,.25]]},
  'Hard':{drv:1,p:[['o','sine',5,1.05,.09,.34,1.3,1],['o','square',6,1,.05,.1,.25,1],['n','highpass',2500,.7,.015,.3]]},
  'Rumble':{p:K9.concat([['o','sine',1,.95,.2,.26,.5,1,.12]])},
  'Trance':{p:[['o','sine',4,1,.06,.26,1,1],['o','triangle',9,2.5,.02,.05,.5,1],['n','highpass',5000,.7,.01,.3]]},
  'Psy':{p:[['o','sine',6,1,.035,.16,1.1,1],['n','highpass',4000,.7,.006,.2]]},
  'Hardstyle':{drv:1,p:[['o','sine',14,1,.055,.44,1.35,1],['o','triangle',6,1.1,.02,.08,.55,1],['n','bandpass',2400,3.5,.015,.35]]}},
 clap:{
  'Clap 909':{rev:.24,p:[['c',1500,.16,1],['n','highpass',4200,.7,.09,.35,.001,0,.02]]},
  'Clap 808':{rev:.3,p:[['c',1100,.22,1]]},
  'Snare':{rev:.2,p:[['o','triangle',260,185,.04,.09,.8,1],['n','highpass',1400,.7,.13,1]]},
  'Gated 80s':{rev:.42,p:[['o','triangle',240,160,.04,.1,.9,1],['n','bandpass',1600,1.2,.14,.95,.001,0,.004],['n','highpass',3200,.8,.11,.55,.001,0,.012]]},
  'Rim':{rev:.15,p:[['o','triangle',1700,1650,.01,.03,.9],['o','square',480,470,.01,.025,.4],['n','highpass',3000,.7,.02,.3]]},
  'Snap':{rev:.25,p:[['n','bandpass',2300,3,.05,1.4],['n','bandpass',2500,3,.06,1,.001,0,.013]]},
  'Layered':{rev:.28,p:[['c',1500,.16,.8],['o','triangle',240,180,.04,.09,.6,1],['n','highpass',2000,.7,.11,.5]]}},
 hat:{
  '909':{p:[['m',10000,8000,.045,1]]},
  '808':{p:[['m',7500,6500,.035,.9]]},
  'Shaker':{p:[['n','bandpass',7500,1.2,.06,1.2,.012]]},
  'Tight':{p:[['n','highpass',8500,.7,.028,1.2]]},
  'Tambourine':{p:[['m',9000,7000,.07,.6],['n','bandpass',8500,2,.05,.6,.004]]}},
 ohat:{
  '909':{p:[['m',8500,6800,.24,1]]},
  '808':{p:[['m',7000,5800,.3,.9]]},
  'Sizzle':{p:[['n','highpass',7000,.7,.2,1,.005]]},
  'Ride':{p:[['m',6500,4500,.3,1]]}},
 perc:{   // three drums per kit: low, middle, high
  'Congas':{rev:.16,p3:[[['o','sine',260,200,.03,.16,1]],[['o','sine',330,270,.03,.13,1]],[['o','sine',420,350,.02,.1,1],['n','bandpass',2500,2,.02,.25]]]},
  'Bongos':{rev:.16,p3:[[['o','sine',400,340,.02,.09,1]],[['o','sine',520,450,.02,.08,1]],[['o','triangle',700,640,.015,.06,.8],['n','bandpass',3000,2,.015,.2]]]},
  'Toms':{rev:.2,p3:[[['o','sine',160,90,.08,.26,1]],[['o','sine',220,130,.07,.22,1]],[['o','sine',300,190,.06,.18,1]]]},
  '808 kit':{rev:.14,p3:[[['o','square',540,540,.01,.12,.4],['o','square',800,800,.01,.12,.4]],[['o','triangle',1700,1650,.01,.03,.9],['n','highpass',3000,.7,.02,.3]],[['o','sine',2500,2500,.01,.05,.9]]]},
  'Shakers':{rev:.1,p3:[[['n','bandpass',5000,1.5,.07,1,.012]],[['m',9000,7000,.07,.6],['n','bandpass',8500,2,.05,.5,.004]],[['n','highpass',9000,.7,.03,1]]]},
  'Zaps':{rev:.2,p3:[[['o','sawtooth',1800,120,.09,.1,.5]],[['o','square',2600,200,.07,.08,.4]],[['o','sine',4000,400,.05,.07,.8]]]},
  'Woodblocks':{rev:.18,p3:[[['o','sine',800,780,.01,.045,1],['n','bandpass',1600,3,.008,.2]],[['o','sine',1050,1020,.01,.04,1],['n','bandpass',2100,3,.008,.2]],[['o','sine',1400,1350,.01,.035,1],['n','bandpass',2800,3,.008,.2]]]},
  'Clicks':{rev:.22,p3:[[['n','bandpass',3000,6,.012,2]],[['n','bandpass',5000,6,.01,2]],[['n','highpass',8000,.7,.008,1.5]]]},
  'Tabla':{rev:.2,p3:[[['o','sine',180,95,.12,.3,1]],[['o','sine',420,400,.02,.12,.9],['n','bandpass',1800,3,.01,.2]],[['o','sine',700,690,.01,.08,.8],['n','bandpass',3200,4,.01,.2]]]}}};
// Synth patches. o: oscillators [wave,cents,octave,level]. f: filter [type,baseHz,envelopeMultiple,envelopeSec,Q,keyTracked].
// a,d,s,r: attack, decay, sustain level, release (s = 0 means a pluck of length d). fm: [ratio,index,decaySec,floor].
// fmt: vowel formants [Hz,Q,level]. air: tuned noise [multiple,Q]. w: stereo width. dly, rev: sends. drv: distortion out level.
// vib: [Hz,cents]. sw: how far the filter opens over 8 bars. hold: the note lasts until the next one. len: share of the gap a chord fills.

const SAW7=[-24,-14,-6,0,6,14,24].map(c=>['sawtooth',c,0,.36]),SAW5=[-18,-8,0,8,18].map(c=>['sawtooth',c,0,.42]),AH=[[750,7,1],[1150,8,.7],[2800,9,.3]],OH=[[450,7,1],[800,8,.6],[2830,9,.25]],EE=[[300,7,1],[2300,9,.5],[3000,9,.3]];
const SYN={
 bass:{
  'Sub':{o:[['sine',0,0,1],['triangle',0,0,.25]],a:.006,d:.25,s:.8,r:.03},
  'Square':{o:[['square',0,0,.6],['sine',0,0,.6]],f:['lowpass',700,3,.14,2],d:.2,s:.7,r:.02},
  'Saw':{o:[['sawtooth',0,0,.6],['sawtooth',9,0,.3],['sine',0,0,.6]],f:['lowpass',800,3,.14,3],d:.2,s:.7,r:.02},
  'Acid':{o:[['sawtooth',0,0,.8]],f:['lowpass',420,6,.12,12],d:.16,s:.5,r:.02,drv:.5,g:2,sw:2.5},
  'Reese':{o:[['sawtooth',-22,0,.5],['sawtooth',22,0,.5],['sine',0,0,.5]],f:['lowpass',520,1.5,.3,1.5],a:.01,d:.3,s:.9,r:.04},
  'Organ':{o:[['organ',0,0,.9]],f:['lowpass',1800,1,0,.7],a:.003,d:.12,s:.75,r:.03},
  'FM':{o:[['sine',0,0,1]],fm:[1,2.2,.18,.15],d:.3,s:.6,r:.03},
  'Pluck':{o:[['sawtooth',0,0,.7],['square',0,-1,.3]],f:['lowpass',500,7,.07,3],d:.22,s:0},
  'Psy':{o:[['sawtooth',0,0,.9]],f:['lowpass',380,9,.045,4],d:.1,s:0},
  'Outrun':{o:[['sawtooth',-7,0,.6],['sawtooth',7,0,.4],['square',0,-1,.5]],f:['lowpass',420,4.2,.16,2.2],d:.18,s:.55,r:.04,drv:.25},
  'Reverse':{o:[['sine',0,0,.85],['sawtooth',0,0,.45]],f:['lowpass',620,2.2,.18,2.5],a:.045,d:.2,s:.85,r:.03,drv:.35}},
 chords:{
  'Piano':{o:[['sawtooth',-4,0,.5],['sawtooth',4,0,.5],['square',0,1,.12]],f:['lowpass',2.2,5,.18,1,1],a:.003,d:.8,s:0,rev:.25,w:.3},
  'Organ':{o:[['organ',0,0,1]],f:['lowpass',3000,1,0,.7],a:.003,d:.25,s:.8,r:.04,len:.45,rev:.2},
  'Rhodes':{o:[['sine',0,0,1],['sine',6,0,.5]],fm:[1,1.6,.35,.12],a:.004,d:1.1,s:0,rev:.3,w:.4},
  'Supersaw':{o:SAW5,f:['lowpass',2600,2.2,.12,1],a:.004,d:.3,s:0,w:.9,rev:.3,dly:.2,sw:.6},
  'Dub':{o:[['sawtooth',-8,0,.5],['sawtooth',8,0,.5]],f:['lowpass',700,2.5,.25,5],a:.006,d:.5,s:0,dly:.75,rev:.4,sw:1.5},
  'Pluck':{o:[['sawtooth',-6,0,.5],['sawtooth',6,0,.5]],f:['lowpass',600,6,.07,2],d:.25,s:0,dly:.3,rev:.25,w:.5},
  'Stab':{o:[['sawtooth',-10,0,.5],['sawtooth',10,0,.5],['square',0,0,.3]],f:['lowpass',900,4,.2,2],a:.01,d:.35,s:0,rev:.3,w:.6}},
 pad:{
  'Strings':{o:SAW7,f:['lowpass',1500,1,0,.7],a:.25,d:.5,s:.85,r:.35,w:1,rev:.4,sw:1.2},
  'Warm':{o:[['triangle',-7,0,.7],['sawtooth',7,0,.35],['sine',0,-1,.4]],f:['lowpass',900,1,0,.8],a:.3,d:.5,s:.9,r:.4,w:.7,rev:.35},
  'Choir':{o:[['sawtooth',-9,0,.5],['sawtooth',9,0,.5]],fmt:[[650,6,1],[1100,7,.7],[2700,8,.3]],a:.2,d:.4,s:.9,r:.3,w:.8,rev:.45,g:1.6},
  'Glass':{o:[['sine',0,0,.8],['sine',4,1,.3]],fm:[2,.8,.6,.4],a:.15,d:.6,s:.7,r:.5,w:.5,rev:.5,dly:.2},
  'Drone':{low:1,o:[['sawtooth',-12,0,.5],['sawtooth',12,0,.5],['square',0,-1,.3]],f:['lowpass',320,1,0,3],a:.4,d:.5,s:.9,r:.4,sw:2,rev:.3},
  'Noise':{o:[],air:[4,14],a:.4,d:.5,s:.9,r:.5,rev:.5,g:5},
  'Juno':{o:[['sawtooth',-11,0,.45],['sawtooth',11,0,.45],['triangle',0,-1,.4]],f:['lowpass',1100,1.6,.35,1],a:.28,d:.5,s:.88,r:.45,w:1,rev:.45,dly:.25,sw:1.3},
  'Space':{o:[['sine',-6,0,.55],['triangle',6,0,.45],['sawtooth',14,0,.22]],f:['lowpass',750,1.4,.8,1.2],a:.9,d:.8,s:.9,r:1.4,w:1,rev:.7,dly:.45,sw:1.4}},
 arp:{
  'Pluck':{o:[['sawtooth',0,0,.6],['square',0,0,.3]],f:['lowpass',900,5,.06,2],d:.16,s:0,dly:.4,rev:.2},
  'Bell':{o:[['sine',0,0,1]],fm:[3.5,2.2,.3,.05],d:.5,s:0,dly:.35,rev:.4},
  'Marimba':{o:[['sine',0,0,1]],fm:[4,1.6,.07,0],d:.3,s:0,rev:.25,dly:.2},
  'Pizzicato':{o:[['sawtooth',-5,0,.5],['sawtooth',5,0,.5]],f:['lowpass',1,6,.03,1,1],d:.14,s:0,rev:.35,w:.4},
  'Blip':{o:[['square',0,0,.8]],f:['lowpass',3800,1,0,1],d:.1,s:0,dly:.35},
  'Acid':{o:[['sawtooth',0,0,.8]],f:['lowpass',600,5,.08,12],d:.12,s:0,drv:.3,g:2.2,sw:3,dly:.2},
  'Glass':{o:[['sine',0,1,.8]],fm:[2,1,.2,.1],d:.3,s:0,dly:.45,rev:.4},
  'Shimmer':{o:[['sine',0,1,.75],['sine',5,2,.35]],fm:[2.5,1.2,.4,.15],d:.65,s:0,dly:.6,rev:.65}},
 lead:{
  'Pluck':{o:[['sawtooth',-7,0,.5],['sawtooth',7,0,.5]],f:['lowpass',900,5.8,.13,3],d:.28,s:0,dly:.38,rev:.22,w:.6},
  'Saw':{o:[['sawtooth',-8,0,.5],['sawtooth',8,0,.5]],f:['lowpass',2400,1.8,.2,1.5],a:.01,d:.3,s:.7,r:.08,vib:[5.5,7],hold:1,dly:.3,rev:.25,w:.5},
  'Square':{o:[['square',0,0,.5],['square',5,0,.3]],f:['lowpass',1800,2.5,.1,2],d:.2,s:.5,r:.05,hold:1,dly:.3,rev:.15},
  'Fuzz':{o:[['sawtooth',-9,0,.5],['sawtooth',0,0,.5],['sawtooth',9,0,.5]],f:['lowpass',500,2.6,.08,7],d:.2,s:0,drv:.3,g:2.5,sw:5.2,dly:.12,rev:.14},
  'Supersaw':{o:SAW7,f:['lowpass',3200,1.6,.2,1],a:.008,d:.4,s:.75,r:.12,hold:1,w:1,dly:.3,rev:.35},
  'Bell':{o:[['sine',0,0,1]],fm:[3.5,2.2,.5,.05],d:.9,s:0,dly:.35,rev:.4},
  'Whistle':{o:[['sine',0,0,1]],a:.03,d:.3,s:.85,r:.1,vib:[5,12],hold:1,dly:.3,rev:.4},
  'Vox':{o:[['sawtooth',-6,0,.5],['sawtooth',6,0,.5]],fmts:[AH,OH,EE],a:.01,d:.18,s:.6,r:.06,hold:1,dly:.35,rev:.3},
  'Marimba':{o:[['sine',0,0,1]],fm:[4,1.6,.07,0],d:.35,s:0,rev:.25,dly:.2},
  'Acid':{o:[['square',0,0,.7]],f:['lowpass',500,6,.1,13],d:.18,s:.4,r:.03,hold:1,drv:.3,g:2.2,sw:4,dly:.25},
  'Screech':{o:[['sawtooth',-14,0,.55],['sawtooth',14,0,.55],['square',0,0,.3]],f:['lowpass',750,4.5,.14,5.5],a:.006,d:.22,s:.55,r:.06,hold:1,drv:.45,g:1.8,sw:3.5,dly:.2,rev:.25,w:.75}}};
const LIB=id=>KIT[id]||SYN[id];

// ---- styles ----

// ---------- Mixing Levels & Trim ----------
const HOME = { roots: [0, 0, 0, 0], inv: [0, 0, 0, 0] };
const EMPTY = { bi: 0, v: {}, pd: null, bass: null, lead: null, chordHit: null, pad: null, arp: null, gapFrom: 16 };
const LEVEL = { kick: 1, clap: 0.58, hat: 0.26, ohat: 0.2, perc: 0.3, bass: 0.3, chords: 0.26, pad: 0.12, arp: 0.12, lead: 0.25 };
const TRIM = {
  "kick": { "808": 0.84, "909": 1.03, "House": 0.97, "Punch": 1.09, "Hard": 0.93, "Hardstyle": 0.90, "Rumble": 0.93, "Trance": 1.07, "Psy": 1.19 },
  "clap": { "Clap 909": 1.25, "Clap 808": 1.49, "Snare": 0.55, "Gated 80s": 0.65, "Rim": 0.83, "Snap": 1.8, "Layered": 0.72 },
  "hat": { "808": 1.36, "909": 1.0, "Shaker": 0.85, "Tight": 0.85, "Tambourine": 1.0 },
  "ohat": { "808": 1.11, "909": 1.13, "Sizzle": 0.9, "Ride": 0.91 },
  "perc": { "Congas": 0.74, "Bongos": 0.9, "Toms": 0.64, "808 kit": 1.14, "Shakers": 1.67, "Zaps": 1.56, "Woodblocks": 1.0, "Clicks": 1.8, "Tabla": 0.78 },
  "bass": { "Sub": 0.92, "Square": 0.96, "Saw": 1.0, "Acid": 0.89, "Reese": 1.0, "Organ": 1.51, "FM": 1.19, "Pluck": 1.8, "Psy": 1.8, "Outrun": 1.05, "Reverse": 1.0 },
  "chords": { "Piano": 1.2, "Organ": 0.55, "Rhodes": 0.55, "Supersaw": 1.0, "Dub": 0.9, "Pluck": 1.7, "Stab": 1.09 },
  "pad": { "Strings": 1.02, "Warm": 0.84, "Choir": 1.05, "Glass": 0.98, "Drone": 0.58, "Noise": 1.18, "Juno": 0.9, "Space": 0.92 },
  "arp": { "Pluck": 1.0, "Bell": 0.64, "Marimba": 0.74, "Pizzicato": 1.76, "Blip": 1.05, "Acid": 0.62, "Glass": 1.0, "Shimmer": 0.85 },
  "lead": { "Pluck": 1.8, "Saw": 1.8, "Square": 0.92, "Fuzz": 0.93, "Supersaw": 1.08, "Bell": 0.86, "Whistle": 0.71, "Vox": 1.27, "Marimba": 1.1, "Acid": 0.66, "Screech": 0.88 }
};
const trim = (id, nm) => (TRIM[id] && TRIM[id][nm]) || 1;

