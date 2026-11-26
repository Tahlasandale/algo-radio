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
  'Mixolydian':   [0,2,4,5,7,9,10]
};
const BAD={
  'natural minor':[1,5],
  'Dorian':       [1,5],
  'Phrygian':     [4],
  'harmonic minor':[1,6],
  'major':        [6],
  'Mixolydian':   [6]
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

const KIT={
  kick:{
    '808':{p:[['o','sine',150,42,.035,.45,1,1]],rev:0},
    '909':{p:[['o','sine',180,48,.03,.35,1,1],['n','bandpass',320,1.2,.02,.35]],rev:0},
    'House':{p:[['o','sine',165,46,.032,.38,1,1],['n','bandpass',450,1.4,.018,.25]],rev:0},
    'Punch':{p:[['o','sine',220,52,.025,.28,1,1],['n','bandpass',800,2,.015,.4]],drv:1,rev:0},
    'Hard':{p:[['o','sine',190,44,.035,.42,1,1],['n','bandpass',600,1.5,.025,.5]],drv:1,rev:0},
    'Rumble':{p:[['o','sine',140,38,.045,.55,1,1]],rev:.18},
    'Trance':{p:[['o','sine',240,54,.02,.26,1,1],['n','bandpass',1100,2,.012,.35]],drv:1,rev:0},
    'Psy':{p:[['o','sine',260,58,.016,.2,1,1],['n','bandpass',1400,2.5,.01,.3]],drv:1,rev:0}},
  clap:{
    'Clap 909':{p:[['b',1200,.18,.9],['n','bandpass',1100,1.3,.18,.5]],rev:.15},
    'Clap 808':{p:[['b',950,.15,.8],['n','bandpass',900,1.1,.15,.4]],rev:.12},
    'Snare':{p:[['o','sine',210,140,.018,.11,.7],['n','highpass',1400,1,.15,1]],rev:.18},
    'Rim':{p:[['o','sine',420,290,.008,.04,1],['n','bandpass',1800,2,.025,.6]],rev:.08},
    'Snap':{p:[['n','bandpass',2400,3,.015,1],['b',2800,.05,.7]],rev:.1},
    'Layered':{p:[['o','sine',190,130,.02,.12,.6],['b',1100,.16,.7],['n','highpass',1600,1,.18,.8]],rev:.22}},
  hat:{
    '808':{p:[['n','highpass',7000,.7,.045,1]],rev:0},
    '909':{p:[['m',3800,6500,.04,1]],rev:0},
    'Shaker':{p:[['n','bandpass',5500,1.8,.055,.8,0.015]],rev:.08},
    'Tight':{p:[['m',4400,8000,.025,1]],rev:0},
    'Tambourine':{p:[['n','highpass',6000,.8,.07,.9],['m',5000,7000,.06,.5]],rev:.15}},
  ohat:{
    '808':{p:[['n','highpass',6500,.7,.28,1]],rev:.08},
    '909':{p:[['m',3800,6000,.32,1]],rev:.1},
    'Sizzle':{p:[['m',3400,5500,.42,1]],rev:.18},
    'Ride':{p:[['m',3000,5000,.55,.9],['n','highpass',8000,.6,.35,.3]],rev:.2}},
  perc:{
    'Congas':{p3:[[['o','sine',260,195,.015,.14,1]],[['o','sine',195,150,.018,.16,1]],[['o','sine',150,110,.02,.2,1]]],rev:.12},
    'Bongos':{p3:[[['o','sine',480,360,.012,.1,1]],[['o','sine',360,270,.014,.12,1]],[['o','sine',270,200,.016,.14,1]]],rev:.1},
    'Toms':{p3:[[['o','sine',220,95,.03,.22,1]],[['o','sine',165,75,.035,.26,1]],[['o','sine',125,55,.04,.32,1]]],rev:.15},
    '808 kit':{p3:[[['o','sine',320,180,.02,.15,1]],[['o','sine',240,140,.025,.18,1]],[['o','sine',175,100,.03,.24,1]]],rev:.12},
    'Shakers':{p3:[[['n','bandpass',6000,2,.04,.8,.01]],[['n','bandpass',5200,2,.05,.9,.012]],[['n','bandpass',4500,2,.06,1,.015]]],rev:.08},
    'Zaps':{p3:[[['o','sawtooth',1800,120,.04,.06,1]],[['o','sawtooth',1200,90,.045,.07,1]],[['o','sawtooth',800,60,.05,.09,1]]],rev:.2},
    'Woodblocks':{p3:[[['o','sine',850,700,.006,.03,1]],[['o','sine',680,560,.006,.035,1]],[['o','sine',520,430,.007,.04,1]]],rev:.06},
    'Clicks':{p3:[[['n','bandpass',3500,4,.012,1]],[['n','bandpass',2500,4,.015,1]],[['n','bandpass',1800,3,.018,1]]],rev:.04},
    'Tabla':{p3:[[['o','sine',340,240,.015,.16,1]],[['o','sine',220,130,.025,.22,1]],[['o','sine',140,70,.04,.35,1]]],rev:.14}}
};

const SYN={
  bass:{
    'Sub':{o:[['sine',0,0,1],['sine',0,12,.18]],d:.38,s:.8,r:.06,hold:1},
    'Square':{o:[['square',0,0,.9],['triangle',0,0,.4]],f:['lowpass',350,1.2,.18,1.4],d:.35,s:.7,r:.05,hold:1,sw:1.5},
    'Saw':{o:[['sawtooth',0,0,.8],['sawtooth',-8,0,.5]],f:['lowpass',480,2,.2,1.3],d:.34,s:.7,r:.05,hold:1,sw:2},
    'Acid':{o:[['sawtooth',0,0,1]],f:['lowpass',320,6,.18,18],d:.26,s:.45,r:.04,hold:1,drv:.3,sw:4},
    'Reese':{o:[['sawtooth',-11,0,.5],['sawtooth',11,0,.5],['sawtooth',-4,-12,.4]],f:['lowpass',420,1.5,.3,1.2],d:.45,s:.8,r:.08,hold:1,w:.5},
    'Organ':{o:[['organ',0,0,.9],['sine',0,12,.3]],d:.28,s:.85,r:.04,hold:1,g:1.1},
    'FM':{o:[['sine',0,0,1]],fm:[1,2,.15,.2],d:.3,s:.7,r:.05,hold:1},
    'Pluck':{o:[['triangle',0,0,1],['sawtooth',0,0,.4]],f:['lowpass',600,1.8,.18,1.3],d:.22,s:0,r:.08,sw:1.2},
    'Psy':{o:[['sawtooth',0,0,1]],f:['lowpass',260,8,.1,22],d:.14,s:.1,r:.03,hold:1,drv:.4,sw:5}},
  chords:{
    'Piano':{o:[['triangle',-2,0,.7],['triangle',2,0,.7],['sine',0,0,.5]],d:.9,s:.35,r:.25,hold:1,air:[4,.8],w:.3,rev:.18},
    'Organ':{o:[['organ',-3,0,.6],['organ',3,0,.6],['organ',0,12,.35]],d:.45,s:.85,r:.08,hold:1,w:.4,rev:.2},
    'Rhodes':{o:[['sine',0,0,.9],['sine',0,12,.35]],fm:[1,1.2,.25,.1],d:1.1,s:.4,r:.3,hold:1,vib:[4.8,6],rev:.25},
    'Supersaw':{o:[['sawtooth',-14,0,.35],['sawtooth',-7,0,.35],['sawtooth',0,0,.35],['sawtooth',7,0,.35],['sawtooth',14,0,.35]],f:['lowpass',3200,1.1,.3,1.2],d:.7,s:.6,r:.2,hold:1,w:.8,rev:.3},
    'Dub':{o:[['sawtooth',-8,0,.5],['sawtooth',8,0,.5],['square',0,-12,.3]],f:['lowpass',900,2.5,.18,1.4],d:.25,s:0,r:.12,dly:.35,rev:.4},
    'Pluck':{o:[['square',0,0,.7],['sawtooth',0,12,.4]],f:['lowpass',1800,1.4,.22,1.3],d:.3,s:0,r:.15,w:.4,rev:.22},
    'Stab':{o:[['sawtooth',-10,0,.4],['sawtooth',10,0,.4],['sawtooth',0,0,.5]],f:['lowpass',1400,2,.12,1.8],d:.18,s:.2,r:.08,hold:1,drv:.2,rev:.25}},
  pad:{
    'Strings':{o:[['sawtooth',-9,0,.4],['sawtooth',9,0,.4],['sawtooth',-4,12,.3],['sawtooth',4,12,.3]],f:['lowpass',2400,.8,1,1],a:.3,d:1.8,s:.85,r:.6,hold:1,w:.85,rev:.45},
    'Warm':{o:[['triangle',-6,0,.6],['triangle',6,0,.6],['sine',0,0,.5]],f:['lowpass',1200,.7,1,1],a:.25,d:1.6,s:.8,r:.5,hold:1,w:.6,rev:.4},
    'Choir':{o:[['sawtooth',-6,0,.35],['sawtooth',6,0,.35],['sine',0,0,.4]],fmts:[[[800,80,.8],[1200,90,.6],[2500,120,.3]],[[300,60,.9],[1900,100,.5],[2600,120,.3]],[[400,60,.9],[900,80,.6],[2700,120,.3]]],a:.35,d:1.8,s:.85,r:.6,hold:1,w:.7,rev:.5},
    'Glass':{o:[['sine',0,0,.7],['sine',0,12,.4],['sine',0,24,.2]],fm:[2,1.4,.4,.2],a:.2,d:1.6,s:.75,r:.5,hold:1,w:.7,rev:.45},
    'Drone':{o:[['sawtooth',-5,0,.4],['sawtooth',5,0,.4],['triangle',0,-12,.7]],f:['lowpass',500,1.8,1.2,1],a:.4,d:2,s:.9,r:.7,hold:1,low:true,rev:.4},
    'Noise':{o:[['triangle',-4,0,.5],['triangle',4,0,.5]],f:['lowpass',900,.7,1,1],air:[3,1.2],a:.3,d:1.6,s:.8,r:.5,hold:1,rev:.5}},
  arp:{
    'Pluck':{o:[['triangle',0,0,.8],['square',0,0,.4]],f:['lowpass',2600,1.6,.15,1.2],d:.14,s:0,r:.06,dly:.28,rev:.2},
    'Bell':{o:[['sine',0,0,1],['sine',0,12,.4]],fm:[2.76,1.8,.12,.1],d:.25,s:0,r:.12,dly:.3,rev:.3},
    'Marimba':{o:[['sine',0,0,1],['triangle',0,12,.2]],f:['lowpass',1400,2,.08,1.2],d:.16,s:0,r:.06,rev:.15},
    'Pizzicato':{o:[['sawtooth',0,0,.6],['triangle',0,0,.6]],f:['lowpass',2200,2,.09,1.3],d:.11,s:0,r:.05,dly:.22,rev:.18},
    'Blip':{o:[['sine',0,0,1]],f:['lowpass',3400,1,.05,1.8],d:.08,s:0,r:.03,dly:.28,rev:.18},
    'Acid':{o:[['sawtooth',0,0,1]],f:['lowpass',450,5,.12,14],d:.13,s:.3,r:.03,hold:1,drv:.25,sw:3,dly:.25},
    'Glass':{o:[['sine',0,0,.8],['sine',0,24,.3]],fm:[3.5,1.2,.1,.1],d:.22,s:0,r:.1,dly:.32,rev:.28}},
  lead:{
    'Pluck':{o:[['sawtooth',-5,0,.5],['sawtooth',5,0,.5],['triangle',0,0,.5]],f:['lowpass',2200,1.4,.22,1.3],d:.3,s:0,r:.12,w:.4,dly:.32,rev:.25},
    'Saw':{o:[['sawtooth',-7,0,.5],['sawtooth',7,0,.5],['square',0,0,.3]],f:['lowpass',1800,1.2,.26,1.2],d:.45,s:.75,r:.12,hold:1,w:.5,vib:[5.2,8],dly:.28,rev:.25},
    'Square':{o:[['square',-5,0,.6],['square',5,0,.6]],f:['lowpass',1400,1.1,.2,1.2],d:.4,s:.7,r:.1,hold:1,w:.4,vib:[5,7],dly:.26,rev:.22},
    'Fuzz':{o:[['sawtooth',0,0,.8],['sawtooth',0,12,.3]],f:['lowpass',1100,1.5,.18,1.3],d:.38,s:.8,r:.1,hold:1,drv:.45,sw:2,rev:.22},
    'Supersaw':{o:[['sawtooth',-12,0,.35],['sawtooth',-5,0,.35],['sawtooth',0,0,.35],['sawtooth',5,0,.35],['sawtooth',12,0,.35]],f:['lowpass',3600,1,.28,1.2],d:.5,s:.7,r:.15,hold:1,w:.8,dly:.3,rev:.3},
    'Bell':{o:[['sine',0,0,.9],['sine',0,12,.5]],fm:[2,1.6,.18,.15],d:.45,s:0,r:.2,dly:.35,rev:.35},
    'Whistle':{o:[['sine',0,0,.85],['triangle',0,0,.3]],f:['lowpass',2800,.8,.3,1],air:[2,.8],d:.45,s:.85,r:.15,hold:1,vib:[5.5,12],dly:.3,rev:.3},
    'Vox':{o:[['sawtooth',-4,0,.4],['sawtooth',4,0,.4]],fmt:[[600,80,.9],[1040,90,.6],[2250,120,.4]],d:.45,s:.8,r:.15,hold:1,vib:[5.2,10],w:.5,dly:.3,rev:.32},
    'Marimba':{o:[['sine',0,0,1],['triangle',0,12,.25]],f:['lowpass',1600,1.8,.12,1.2],d:.22,s:0,r:.08,dly:.2,rev:.18},
    'Acid':{o:[['square',0,0,.7]],f:['lowpass',500,6,.1,13],d:.18,s:.4,r:.03,hold:1,drv:.3,g:2.2,sw:4,dly:.25}}};
const LIB=id=>KIT[id]||SYN[id];

// ---- styles ----


// ---------- Mixing Levels & Trim ----------
const HOME = { roots: [0, 0, 0, 0], inv: [0, 0, 0, 0] };
const EMPTY = { bi: 0, v: {}, pd: null, bass: null, lead: null, chordHit: null, pad: null, arp: null, gapFrom: 16 };
const LEVEL = { kick: 1, clap: 0.58, hat: 0.26, ohat: 0.2, perc: 0.3, bass: 0.3, chords: 0.26, pad: 0.12, arp: 0.12, lead: 0.25 };
const TRIM = {
  "kick": { "808": 0.84, "909": 1.03, "House": 0.97, "Punch": 1.09, "Hard": 0.93, "Rumble": 0.93, "Trance": 1.07, "Psy": 1.19 },
  "clap": { "Clap 909": 1.25, "Clap 808": 1.49, "Snare": 0.55, "Rim": 0.83, "Snap": 1.8, "Layered": 0.72 },
  "hat": { "808": 1.36, "909": 1.0, "Shaker": 0.57, "Tight": 0.55, "Tambourine": 1.0 },
  "ohat": { "808": 1.11, "909": 1.13, "Sizzle": 0.55, "Ride": 0.91 },
  "perc": { "Congas": 0.74, "Bongos": 0.9, "Toms": 0.64, "808 kit": 1.14, "Shakers": 1.67, "Zaps": 1.56, "Woodblocks": 1.0, "Clicks": 1.8, "Tabla": 0.78 },
  "bass": { "Sub": 0.92, "Square": 0.96, "Saw": 1.0, "Acid": 0.89, "Reese": 1.0, "Organ": 1.51, "FM": 1.19, "Pluck": 1.8, "Psy": 1.8 },
  "chords": { "Piano": 1.2, "Organ": 0.55, "Rhodes": 0.55, "Supersaw": 1.0, "Dub": 0.9, "Pluck": 1.7, "Stab": 1.09 },
  "pad": { "Strings": 1.02, "Warm": 0.84, "Choir": 1.05, "Glass": 0.98, "Drone": 0.58, "Noise": 1.18 },
  "arp": { "Pluck": 1.0, "Bell": 0.64, "Marimba": 0.74, "Pizzicato": 1.76, "Blip": 1.05, "Acid": 0.62, "Glass": 1.0 },
  "lead": { "Pluck": 1.8, "Saw": 1.8, "Square": 0.92, "Fuzz": 0.93, "Supersaw": 1.08, "Bell": 0.86, "Whistle": 0.71, "Vox": 1.27, "Marimba": 1.1, "Acid": 0.66 }
};
const trim = (id, nm) => (TRIM[id] && TRIM[id][nm]) || 1;

