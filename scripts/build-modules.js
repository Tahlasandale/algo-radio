const fs = require('fs');
const path = require('path');

const baseDir = '/home/bison/Documents/dev/algo-radio';
const origHtml = fs.readFileSync(path.join(baseDir, 'algo-radio.html'), 'utf-8');

const logicScript = origHtml.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const radioScript = origHtml.match(/<script id="radio">([\s\S]*?)<\/script>/)[1];

console.log('Extracting and assembling modular files...');

// =========================================================================
// 1. js/config.js
// =========================================================================
const defIdx = logicScript.indexOf('const DEF={');
const logicConfigPart = logicScript.slice(0, defIdx).trim();

const extraConfig = `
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
`;

const configContent = `/**
 * Algo Radio - Musical Configuration, Scales, Synthesizers & Kits
 */
${logicConfigPart}

${extraConfig}
`;
fs.writeFileSync(path.join(baseDir, 'js/config.js'), configContent);
console.log('✓ Created js/config.js');

// =========================================================================
// 2. js/styles-data.js
// =========================================================================
const planIdx = logicScript.indexOf('// ---- arrangement: section plans ----');
const stylesPart = logicScript.slice(defIdx, planIdx).trim();

const familyMetaPart = `
// ---------- Genre Family Metadata & Covers ----------
const FAMILY_META = {
  'House': {
    icon: '🪩',
    cover: 'assets/covers/house.jpg',
    tagline: 'Groove, 909 beats & French touch',
    color: '#f59e0b'
  },
  'Techno': {
    icon: '⚡',
    cover: 'assets/covers/techno.jpg',
    tagline: 'Industrial, hypnotic & driving loops',
    color: '#06b6d4'
  },
  'Trance': {
    icon: '🌀',
    cover: 'assets/covers/trance.jpg',
    tagline: 'Euphoric supersaws & psychedelic gallop',
    color: '#a855f7'
  },
  'Lo-fi': {
    icon: '☕',
    cover: 'assets/covers/lofi.jpg',
    tagline: 'Dusty vinyl, warm Rhodes & cozy study vibes',
    color: '#ec4899'
  }
};
`;

const stylesDataContent = `/**
 * Algo Radio - Styles & Genome Definitions
 */
${stylesPart}

${familyMetaPart}
`;
fs.writeFileSync(path.join(baseDir, 'js/styles-data.js'), stylesDataContent);
console.log('✓ Created js/styles-data.js');

// =========================================================================
// 3. js/generator.js
// =========================================================================
// In generator, we optimize makePlan for Trance and cap polish rounds for faster generation!
const generatorRaw = logicScript.slice(planIdx).trim();

// Replace trance plan in makePlan with optimized 52-bar plan
let generatorOptimized = generatorRaw.replace(
  `:G.plan==='trance'?[
    {n:'Intro',len:8,on:['kick','hat'],add:{4:['bass','ohat']}},
    {n:'Groove',len:8,on:['kick','hat','ohat','clap','bass','perc','arp']},
    {n:'Build',len:4,on:['pad','chords','arp','hat','ohat','perc'],build:true,lp:[3000,18000],hp:[30,300]},
    {n:'Drop',len:16,on:all,big:true,drop:true},
    {n:'Break',len:8,on:['pad','chords','lead'],lp:[2000,8000]},
    {n:'Build 2',len:4,on:['pad','chords','arp','lead','hat'],build:true,lp:[6000,18000],hp:[30,400]},
    {n:'Climax',len:16,on:all,big:true,drop:true},
    {n:'Outro',len:8,on:['kick','bass','hat']}]`,
  `:G.plan==='trance'?[
    {n:'Intro',len:4,on:['kick','hat'],add:{2:['bass','ohat']}},
    {n:'Groove',len:8,on:['kick','hat','ohat','clap','bass','perc','arp']},
    {n:'Build',len:4,on:['pad','chords','arp','hat','ohat','perc'],build:true,lp:[3000,18000],hp:[30,300]},
    {n:'Drop',len:12,on:all,big:true,drop:true},
    {n:'Break',len:4,on:['pad','chords','lead'],lp:[2000,8000]},
    {n:'Build 2',len:4,on:['pad','chords','arp','lead','hat'],build:true,lp:[6000,18000],hp:[30,400]},
    {n:'Climax',len:12,on:all,big:true,drop:true},
    {n:'Outro',len:4,on:['kick','bass','hat']}]`
);

// Optimize polish rounds from 40 to 20 for much faster pattern synthesis
generatorOptimized = generatorOptimized.replace(
  `function polish(S,ctx,rng){let n=0;while(n++<40&&round(S,ctx,rng));S.done=true}`,
  `function polish(S,ctx,rng){let n=0;while(n++<20&&round(S,ctx,rng));S.done=true}`
);

const generatorContent = `/**
 * Algo Radio - Music Generation Engine & Pattern Optimization
 */
${generatorOptimized}
`;
fs.writeFileSync(path.join(baseDir, 'js/generator.js'), generatorContent);
console.log('✓ Created js/generator.js');

// =========================================================================
// 4. js/audio-engine.js
// =========================================================================
// Extract audio engine components: mixer, instruments, tape, makeTrack, liveOutput, liveTick, noise generator
const audioMixerIdx = radioScript.indexOf('// ---------- audio: mixer ----------');
const recIdx = radioScript.indexOf('// ---- recording & encoding ----');
const liveOutputIdx = radioScript.indexOf('// ---- first track: live composition for instant startup ----');
const startStopIdx = radioScript.indexOf('// ---- start / stop / pause ----');

// Part A: from audio: mixer to recording & encoding
const audioPartA = radioScript.slice(audioMixerIdx, recIdx).trim();
// Part B: from live composition to start / stop / pause
const audioPartB = radioScript.slice(liveOutputIdx, startStopIdx).trim();

// Combine and optimize audio engine:
// 1. Optimize convolver reverb length from 2.8s to 1.6s
let audioEngineCode = (audioPartA + '\n\n' + audioPartB);

audioEngineCode = audioEngineCode.replace(
  `const len=Math.floor(ac.sampleRate*2.8),ir=ac.createBuffer(2,len,ac.sampleRate);`,
  `const len=Math.floor(ac.sampleRate*1.6),ir=ac.createBuffer(2,len,ac.sampleRate);`
);

// 2. In makeTrack: remove artificial await sleep(30), chunk in 8 bars instead of 4, ensure fam is populated in info
audioEngineCode = audioEngineCode.replace(
  `const seed=((Math.random()*90000)|0)+1000;await sleep(30);`,
  `const seed=((Math.random()*90000)|0)+1000;`
);

audioEngineCode = audioEngineCode.replace(
  `for(let b0=0;b0<bars;b0+=4){const k=snap();rest(off);try{for(let b=b0;b<Math.min(bars,b0+4);b++)for(let s=0;s<16;s++)sched(s,.02+(b*16+s)*stepDur)}finally{off=snap();rest(k)}await sleep(0)}`,
  `for(let b0=0;b0<bars;b0+=8){const k=snap();rest(off);try{for(let b=b0;b<Math.min(bars,b0+8);b++)for(let s=0;s<16;s++)sched(s,.02+(b*16+s)*stepDur)}finally{off=snap();rest(k)}await sleep(0)}`
);

audioEngineCode = audioEngineCode.replace(
  `const info={style:off.G.style,key:off.G.keyName,bpm:off.G.bpm,seed:off.G.seed},fam=off.G.fam,gg=off.G;`,
  `const fam=off.G.fam||STYLES.find(s=>s.name===off.G.style)?.fam||'House';
  const info={fam,style:off.G.style,key:off.G.keyName,bpm:off.G.bpm,seed:off.G.seed},gg=off.G;`
);

// In startLive: ensure fam is in info
audioEngineCode = audioEngineCode.replace(
  `info:{style:G.style,key:G.keyName,bpm:G.bpm,seed}`,
  `info:{fam:G.fam||STYLES.find(s=>s.name===G.style)?.fam||'House',style:G.style,key:G.keyName,bpm:G.bpm,seed}`
);

// Ensure variables like G, ctx, phase, arrBar, plan, stepDur, q, ac, N, LIVE, etc. are declared
const audioPreamble = `/**
 * Algo Radio - Web Audio Synthesizer, Master Chain & Renderer
 */
let G = null, ctx = null, phase = 'play', arrBar = -1, plan = null, stepDur = 0.12, q = [];
let ac = null, N = { bus: {}, tap: {} }, noiseBuf = null, fbin = null, fdata = null;
let S = null, rng = null, stages = [], qi = 0, live = EMPTY, step = 0, gbar = 0, nextT = 0;
const LIVE = { on: false, ended: false, N: null };

function snap(){
  return {
    G: G ? Object.assign({}, G) : null,
    ctx: ctx ? { G: ctx.G, pat: Object.assign({}, ctx.pat), pass: ctx.pass, F: ctx.F } : null,
    phase, arrBar, plan, stepDur, q: q.slice(), N, live, step, gbar
  };
}
function rest(k){
  G = k.G; ctx = k.ctx; phase = k.phase; arrBar = k.arrBar; plan = k.plan;
  stepDur = k.stepDur; q = k.q; N = k.N; live = k.live; step = k.step; gbar = k.gbar;
}
`;

fs.writeFileSync(path.join(baseDir, 'js/audio-engine.js'), audioPreamble + '\n' + audioEngineCode);
console.log('✓ Created js/audio-engine.js');

// =========================================================================
// 5. js/ui.js
// =========================================================================
// UI module manages custom Liquid Glass style dropdown, family pills, live style pills, vinyl cover art, toast, etc.
const uiCode = `/**
 * Algo Radio - Liquid Glass UI Controller & Components
 */
const $ = id => document.getElementById(id);

let toastTimer = null;
function showToast(text, duration = 3000) {
  const toast = $('toast');
  const msg = $('toast-msg');
  if (!toast || !msg) return;
  msg.textContent = text;
  toast.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
  toast.classList.add('opacity-100', 'translate-y-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('opacity-100', 'translate-y-0');
    toast.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
  }, duration);
}

function msg(text) {
  const m = $('msg');
  if (m) m.textContent = text;
}

function fmt(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ':' + (s < 10 ? '0' : '') + s;
}

// ---- Vinyl Turntable Display ----
function updateVinylArtwork(fam) {
  const img = $('vinyl-artwork-img');
  if (!img) return;
  const meta = FAMILY_META[fam] || FAMILY_META['House'];
  img.style.opacity = '0.3';
  setTimeout(() => {
    img.src = meta.cover;
    img.alt = fam + ' Cover';
    img.style.opacity = '1';
  }, 150);
}

function updateVinylState(isPlaying) {
  const disc = $('vinyl-disc-G');
  if (!disc) return;
  if (isPlaying) {
    disc.classList.remove('vinyl-disc-paused');
    disc.classList.add('vinyl-disc-rotating');
  } else {
    disc.classList.add('vinyl-disc-paused');
  }
}

// ---- Dynamic Live Style Variation Pills ----
function updateLiveStylePills(fam, activeName) {
  const container = $('live-style-pills');
  if (!container) return;
  container.innerHTML = '';
  
  const currentFam = fam || (st.cur && st.cur.info && st.cur.info.fam) || STYLES.find(s => s.name === activeName)?.fam || 'House';
  const matching = STYLES.filter(s => s.fam === currentFam);
  
  matching.forEach(s => {
    const b = document.createElement('button');
    const isCur = activeName ? s.name === activeName : st.want === s.name;
    b.className = isCur
      ? 'px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-900 text-white dark:bg-white/25 dark:text-white border border-slate-900 dark:border-white/35 shadow-sm transition-all cursor-pointer'
      : 'px-3.5 py-1.5 rounded-full text-xs font-medium bg-white/50 hover:bg-white/80 text-slate-700 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] dark:text-white/75 border border-slate-900/10 dark:border-white/10 transition-all cursor-pointer';
    
    b.textContent = s.name;
    b.title = s.sig + ' (' + s.bpm[0] + '-' + s.bpm[1] + ' BPM)';
    b.onclick = () => {
      st.want = s.name;
      updateLiveStylePills(currentFam, s.name);
      showToast('Next track queued: "' + s.name + '"');
    };
    container.append(b);
  });
}

// ---- Custom Liquid Glass Style Selector (Setup Screen) ----
let currentSelectedFamily = 'House';

function initCustomStylePicker() {
  const container = $('custom-style-picker');
  if (!container) return;
  
  renderStyleOptions(currentSelectedFamily);
}

function renderStyleOptions(fam) {
  const container = $('custom-style-picker');
  if (!container) return;
  container.innerHTML = '';
  
  const styles = STYLES.filter(s => s.fam === fam);
  styles.forEach(s => {
    const card = document.createElement('button');
    const isSelected = st.want === s.name;
    
    card.type = 'button';
    card.className = 'w-full text-left p-3.5 rounded-2xl transition-all cursor-pointer border ' + 
      (isSelected 
        ? 'bg-slate-900/10 dark:bg-white/15 border-slate-900/30 dark:border-white/35 shadow-sm' 
        : 'bg-white/40 hover:bg-white/70 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border-slate-900/5 dark:border-white/10');
    
    card.innerHTML = \`
      <div class="flex items-center justify-between gap-2">
        <span class="font-sans font-semibold text-sm text-slate-900 dark:text-white">\${s.name}</span>
        <span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-900/5 dark:bg-white/10 text-slate-600 dark:text-white/70">
          \${s.bpm[0]}-\${s.bpm[1]} BPM
        </span>
      </div>
      <p class="text-xs text-slate-500 dark:text-white/60 mt-1 line-clamp-2 leading-relaxed">
        \${s.sig}
      </p>
    \`;
    
    card.onclick = () => {
      st.want = s.name;
      renderStyleOptions(fam);
      updateSetupSignature(s);
      showToast('Station set to ' + s.name);
    };
    
    container.append(card);
  });
  
  // Update signature card
  const activeStyle = styles.find(s => s.name === st.want) || styles[0];
  if (activeStyle && st.want.startsWith('fam:')) {
    st.want = activeStyle.name;
  }
  updateSetupSignature(activeStyle);
}

function updateSetupSignature(s) {
  const sigElem = $('sig');
  if (sigElem) {
    sigElem.textContent = s ? s.sig : 'Automatic generation from this music family on every track.';
  }
  const previewImg = $('setup-cover-preview');
  if (previewImg && s) {
    const meta = FAMILY_META[s.fam] || FAMILY_META['House'];
    previewImg.src = meta.cover;
    previewImg.alt = s.fam;
  }
}

// ---- Setup Family Pills ----
function initFamilyPills() {
  const famsContainer = $('fams');
  if (!famsContainer) return;
  famsContainer.innerHTML = '';
  
  const families = ['House', 'Techno', 'Trance', 'Lo-fi'];
  families.forEach((f, idx) => {
    const meta = FAMILY_META[f];
    const b = document.createElement('button');
    b.type = 'button';
    const isDefault = f === currentSelectedFamily;
    
    b.className = isDefault
      ? 'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-md transition-all cursor-pointer flex items-center gap-1.5'
      : 'px-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white/60 hover:bg-white/90 text-slate-700 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white/80 border border-slate-900/10 dark:border-white/10 transition-all cursor-pointer flex items-center gap-1.5';
    
    b.innerHTML = \`<span>\${meta.icon}</span> <span>\${f}</span>\`;
    
    b.onclick = () => {
      currentSelectedFamily = f;
      // Highlight selected family pill
      Array.from(famsContainer.children).forEach(child => {
        child.className = 'px-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white/60 hover:bg-white/90 text-slate-700 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white/80 border border-slate-900/10 dark:border-white/10 transition-all cursor-pointer flex items-center gap-1.5';
      });
      b.className = 'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-md transition-all cursor-pointer flex items-center gap-1.5';
      
      const firstStyle = STYLES.find(s => s.fam === f);
      if (firstStyle) st.want = firstStyle.name;
      renderStyleOptions(f);
      updateVinylArtwork(f);
    };
    
    famsContainer.append(b);
  });
}

// ---- Noise Pills Generator ----
function initNoisePills() {
  const noiseTypes = [['off', 'Off'], ['white', 'White noise'], ['pink', 'Pink noise'], ['brown', 'Brown noise']];
  ['nz-setup', 'nz'].forEach(id => {
    const c = $(id);
    if (!c) return;
    c.innerHTML = '';
    noiseTypes.forEach(([t, n]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.nz = t;
      b.textContent = n;
      b.className = t === 'off'
        ? 'px-3 py-1 rounded-full text-xs font-semibold bg-slate-900 text-white dark:bg-white/20 dark:text-white border border-slate-900 dark:border-white/30 transition-all cursor-pointer'
        : 'px-3 py-1 rounded-full text-xs font-medium bg-white/40 hover:bg-white/70 text-slate-600 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] dark:text-white/70 border border-slate-900/5 dark:border-white/10 transition-all cursor-pointer';
      b.onclick = () => setNoise(t);
      c.append(b);
    });
  });
}

// Screen navigation
function toggleSetupView() {
  const setup = $('setup');
  const live = $('live');
  const switchBtn = $('switch-station-btn');
  if (!setup || !live) return;
  
  const isSetupHidden = setup.hasAttribute('hidden');
  if (isSetupHidden) {
    setup.removeAttribute('hidden');
    live.setAttribute('hidden', '');
    if (switchBtn) switchBtn.textContent = 'Back to live player →';
  } else {
    setup.setAttribute('hidden', '');
    live.removeAttribute('hidden');
    if (switchBtn) switchBtn.textContent = 'Change station ↺';
  }
}
`;
fs.writeFileSync(path.join(baseDir, 'js/ui.js'), uiCode);
console.log('✓ Created js/ui.js');

// =========================================================================
// 6. js/app.js
// =========================================================================
// App orchestrator: radio state, pump queue, playback loop, recording/export, transport
const appCode = `/**
 * Algo Radio - Application State, Playback Loop & Transport
 */
// ---- global radio state ----
const st = {
  on: false,
  paused: false,
  busy: false,
  want: 'Classic house',
  cur: null,
  next: null,
  liveT: null,
  pc: null,
  liveGain: null,
  ltimer: null,
  ptimer: null,
  errs: 0,
  n: 0,
  t0: 0,
  noise: null,
  nzType: 'off',
  masterVol: 0.85,
  noiseVol: 0.15
};

// ---- recording & encoding ----
let mp3 = null, parts = [], wav = [], carry = null, encQ = Promise.resolve(), recSec = 0, recBytes = 0, useWav = false;

function encoder() {
  if (mp3 || useWav) return;
  try {
    if (typeof lamejs !== 'undefined' && lamejs.Mp3Encoder) {
      mp3 = new lamejs.Mp3Encoder(2, SR, 128);
    } else {
      useWav = true;
    }
  } catch (e) {
    useWav = true;
  }
}

function pushPcm(a, b) {
  if (mp3) {
    const d = mp3.encodeBuffer(a, b);
    if (d.length) {
      parts.push(d);
      recBytes += d.length;
    }
  } else {
    const m = new Int16Array(a.length >> 1);
    for (let i = 0; i < m.length; i++) {
      m[i] = (a[2 * i] + a[2 * i + 1] + b[2 * i] + b[2 * i + 1]) >> 2;
    }
    wav.push(m);
    recBytes += m.length * 2;
  }
}

async function encodeTrack(T, played, natural) {
  encoder();
  const buf = T.buf, n = Math.min(buf.length, Math.max(0, Math.round(played * SR)));
  if (n < SR / 2) {
    carry = null;
    return;
  }
  const l = buf.getChannelData(0).slice(0, n), r = buf.getChannelData(1).slice(0, n);
  if (carry) {
    const m = Math.min(n, carry.l.length);
    for (let i = 0; i < m; i++) {
      l[i] += carry.l[i];
      r[i] += carry.r[i];
    }
  }
  if (T.fadeIn) {
    const f = Math.min(n, Math.floor(0.5 * SR));
    for (let i = 0; i < f; i++) {
      l[i] *= i / f;
      r[i] *= i / f;
    }
  }
  if (natural) {
    const e = Math.min(buf.length, n + Math.floor(TAIL * SR));
    if (e > n) {
      carry = { l: buf.getChannelData(0).slice(n, e), r: buf.getChannelData(1).slice(n, e) };
    } else carry = null;
  } else {
    const f = Math.min(n, Math.floor(FADE * SR));
    for (let i = 0; i < f; i++) {
      const g = 1 - i / f;
      l[n - 1 - i] *= g;
      r[n - 1 - i] *= g;
    }
    carry = null;
  }
  const CHUNK = 8192;
  for (let i = 0; i < n; i += CHUNK) {
    const end = Math.min(n, i + CHUNK), len = end - i;
    const a = new Int16Array(len), b = new Int16Array(len);
    for (let j = 0; j < len; j++) {
      a[j] = Math.max(-32768, Math.min(32767, l[i + j] * 32767));
      b[j] = Math.max(-32768, Math.min(32767, r[i + j] * 32767));
    }
    pushPcm(a, b);
  }
  recSec += n / SR;
  const kb = Math.round(recBytes / 1024);
  const recElem = $('rec');
  if (recElem) recElem.textContent = 'Live recording: ' + fmt(recSec) + ' · ' + (kb > 1024 ? (kb / 1024).toFixed(1) + ' MB' : kb + ' KB');
  await sleep(0);
}

function wavBlob(pcm, sr) {
  let len = 0;
  for (const p of pcm) len += p.length;
  const buf = new ArrayBuffer(44 + len * 2), v = new DataView(buf);
  const s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  s(0, 'RIFF'); v.setUint32(4, 36 + len * 2, true); s(8, 'WAVE'); s(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  s(36, 'data'); v.setUint32(40, len * 2, true);
  let off = 44;
  for (const p of pcm) {
    for (let i = 0; i < p.length; i++) {
      v.setInt16(off, p[i], true);
      off += 2;
    }
  }
  return new Blob([buf], { type: 'audio/wav' });
}

// ---- Stream Queue & Pump ----
function schedule(T, when, fadeIn) {
  const p = st.pc, src = p.createBufferSource();
  src.buffer = T.buf;
  const g = p.createGain();
  src.connect(g);
  g.connect(st.mainGain);
  T.src = src;
  T.gain = g;
  T.start = when;
  T.fadeIn = fadeIn;
  if (fadeIn) {
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(1, when + 0.5);
  } else {
    g.gain.setValueAtTime(1, when);
  }
  src.start(when);
}

function endTrack(c) {
  if (!c || c.done) return;
  c.done = true;
  const p = st.pc, now = p.currentTime, played = c.cut != null ? c.cut - c.start : Math.min(c.dur, now - c.start);
  const natural = c.cut == null && played >= c.dur - 0.2;
  
  if (!c.live) {
    encQ = encQ.then(() => encodeTrack(c, played, natural)).catch(console.error);
  }
  
  // Add to played history
  const log = $('log');
  const empty = $('log-empty');
  if (log) {
    if (empty) empty.remove();
    const row = document.createElement('div');
    row.className = 'flex items-center justify-between py-2 text-xs border-b border-slate-900/5 dark:border-white/5 last:border-0';
    const fam = c.info.fam || 'House';
    const meta = FAMILY_META[fam] || FAMILY_META['House'];
    row.innerHTML = \`
      <div class="flex items-center gap-2">
        <span class="w-1.5 h-1.5 rounded-full" style="background-color: \${meta.color}"></span>
        <span class="font-medium text-slate-800 dark:text-white/90">\${c.info.style}</span>
        <span class="text-slate-500 dark:text-white/50 font-mono">\${c.info.key} · \${c.info.bpm} BPM</span>
      </div>
      <span class="text-slate-400 dark:text-white/40 tabular-nums">\${fmt(played)}</span>
    \`;
    log.prepend(row);
  }
}

function pump() {
  if (!st.on || st.busy || st.next) return;
  st.busy = true;
  if (!st.cur) {
    const np = $('np');
    if (np) np.textContent = 'Tuning in…';
  }
  
  makeTrack(st.want).then(T => {
    st.busy = false;
    st.errs = 0;
    if (!st.on) return;
    const now = st.pc.currentTime, c = st.cur, free = c ? (c.cut != null ? c.cut - 0.5 : c.start + c.dur) : now + 0.15;
    const when = Math.max(now + 0.1, free);
    T.sk = !!(c && c.cut != null);
    schedule(T, when, T.sk);
    st.next = T;
    const nextElem = $('next');
    if (!c && nextElem) nextElem.textContent = 'Next track is ready.';
  }).catch(e => {
    st.busy = false;
    console.error('Track generation error:', e);
    if (++st.errs >= 3) {
      msg('Generation failed: ' + (e && e.message || e));
      stopRadio(false);
    }
  });
}

function announce(T) {
  const i = T.info;
  const fam = i.fam || STYLES.find(s => s.name === i.style)?.fam || 'House';
  
  const np = $('np');
  if (np) np.textContent = i.style;
  const meta = $('meta');
  if (meta) meta.textContent = fam + ' · ' + i.key + ' · ' + i.bpm + ' BPM';
  
  updateVinylArtwork(fam);
  updateLiveStylePills(fam, i.style);
  
  if ('mediaSession' in navigator) {
    try {
      const art = FAMILY_META[fam] || FAMILY_META['House'];
      navigator.mediaSession.metadata = new MediaMetadata({
        title: i.style + ' (' + i.key + ')',
        artist: 'Algo Radio · ' + fam,
        album: 'Generative Radio Live',
        artwork: [{ src: art.cover, sizes: '600x600', type: 'image/jpeg' }]
      });
    } catch (e) {}
  }
}

function loop() {
  if (!st.on) return;
  const p = st.pc, now = p.currentTime;
  
  if (st.next && now >= st.next.start) {
    endTrack(st.cur);
    st.cur = st.next;
    st.next = null;
    st.n++;
    announce(st.cur);
  }
  
  const lt = st.liveT;
  if (lt && lt.pend && now >= lt.capEnd) finalizeLive(lt);
  
  const c = st.cur;
  if (c) {
    const end = c.cut != null ? c.cut : c.start + c.dur;
    if (now >= end) endTrack(c);
    const el = Math.max(0, Math.min(now - c.start, c.dur));
    const prog = $('prog');
    if (prog) prog.style.width = (el / c.dur * 100) + '%';
    const sect = $('sect');
    if (sect) sect.textContent = c.sections[Math.min(c.sections.length - 1, Math.floor(el / c.barDur))] || 'Playing';
    const time = $('time');
    if (time) time.textContent = fmt(el) + ' / ' + fmt(c.dur);
    
    if (c.done && !st.next) {
      const np = $('np');
      if (np) np.textContent = 'Composing next track…';
    }
  }
  
  const nextElem = $('next');
  if (nextElem) {
    nextElem.textContent = st.next ? 'Next track is ready.' : (st.busy ? 'Composing next track…' : 'Playing live stream');
  }
  
  if (!st.busy && !st.next && (!c || c.cut != null || !c.live || phase === 'play' || (now - c.start > 6))) {
    pump();
  }
}

function skip() {
  const c = st.cur;
  if (!c || c.cut != null) return;
  const p = st.pc, now = p.currentTime, g = c.live ? st.liveGain : c.gain;
  g.gain.cancelScheduledValues(now);
  g.gain.setValueAtTime(g.gain.value, now);
  g.gain.linearRampToValueAtTime(0, now + FADE);
  
  if (c.live) LIVE.ended = true;
  else {
    try { c.src.stop(now + FADE); } catch (e) {}
  }
  c.cut = now + FADE;
  showToast('Skipping to next track…');
  pump();
}

function updatePlayState(playing) {
  const icon = document.querySelector('.play-icon');
  const label = document.querySelector('.play-label');
  if (icon) {
    icon.innerHTML = playing
      ? '<rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect>'
      : '<polygon points="5 3 19 12 5 21 5 3"></polygon>';
  }
  if (label) label.textContent = playing ? 'Pause stream' : 'Resume stream';
  updateVinylState(playing);
}

function togglePause() {
  if (!st.on) return;
  if (st.paused) {
    st.pc.resume();
    st.paused = false;
    updatePlayState(true);
    showToast('Stream resumed');
  } else {
    st.pc.suspend();
    st.paused = true;
    updatePlayState(false);
    showToast('Stream paused');
  }
}

function start() {
  $('setup').setAttribute('hidden', '');
  $('live').removeAttribute('hidden');
  const switchBtn = $('switch-station-btn');
  if (switchBtn) switchBtn.textContent = 'Change station ↺';
  
  const AC = window.AudioContext || window.webkitAudioContext;
  st.pc = new AC();
  st.mainGain = st.pc.createGain();
  st.mainGain.gain.value = st.masterVol;
  st.mainGain.connect(st.pc.destination);
  
  st.noiseGain = st.pc.createGain();
  st.noiseGain.gain.value = st.noiseVol;
  st.noiseGain.connect(st.pc.destination);
  
  st.on = true;
  st.paused = false;
  st.n = 1;
  st.t0 = Date.now();
  
  updatePlayState(true);
  
  // Format initial display
  const np = $('np');
  if (np) np.textContent = st.want;
  const time = $('time');
  if (time) time.textContent = '0:00';
  
  setNoise(st.nzType);
  unlockIOS();
  
  try {
    if (navigator.wakeLock) navigator.wakeLock.request('screen');
  } catch (e) {}
  
  // Start composition immediately
  startLive();
  
  clearInterval(st.ptimer);
  st.ptimer = setInterval(loop, 100);
}

function stopRadio(manual) {
  if (!st.on) return;
  st.on = false;
  LIVE.on = false;
  LIVE.ended = true;
  clearInterval(st.ltimer);
  clearInterval(st.ptimer);
  
  updatePlayState(false);
  
  if (st.pc) {
    try { st.pc.close(); } catch (e) {}
    st.pc = null;
  }
  
  if (manual) {
    $('setup').removeAttribute('hidden');
    $('live').setAttribute('hidden', '');
  }
  
  // Finalize recording for download
  if (recBytes > 0) {
    encQ.then(() => {
      let blob, ext;
      if (mp3 && parts.length) {
        const end = mp3.flush();
        if (end.length) parts.push(end);
        blob = new Blob(parts, { type: 'audio/mp3' });
        ext = 'mp3';
      } else if (wav.length) {
        blob = wavBlob(wav, SR);
        ext = 'wav';
      }
      if (blob) {
        const url = URL.createObjectURL(blob);
        const endCard = $('end');
        if (endCard) endCard.classList.remove('hidden');
        const dl = $('dl');
        if (dl) {
          dl.href = url;
          dl.download = 'AlgoRadio_Session_' + (new Date().toISOString().slice(0, 10)) + '.' + ext;
          dl.textContent = 'Download session (' + (blob.size > 1048576 ? (blob.size / 1048576).toFixed(1) + ' MB' : Math.round(blob.size / 1024) + ' KB') + ')';
        }
      }
    });
  }
}

// Global functions for inline HTML handlers
window.start = start;
window.togglePause = togglePause;
window.skip = skip;
window.stopRadio = stopRadio;
window.toggleSetupView = toggleSetupView;

window.setMasterVol = function(val) {
  const v = val / 100;
  st.masterVol = v;
  if (st.mainGain) st.mainGain.gain.value = v;
  const label = $('vol-val');
  if (label) label.textContent = val + '%';
};

window.setNoiseVol = function(val) {
  const v = val / 100;
  st.noiseVol = v;
  if (st.noiseGain) st.noiseGain.gain.value = v;
  const label = $('noise-val');
  if (label) label.textContent = val + '%';
};

window.addEventListener('beforeunload', e => {
  if (st.on && recBytes > 0) {
    e.preventDefault();
    e.returnValue = '';
  }
});

// Keyboard controls
window.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.code === 'Space') {
    e.preventDefault();
    togglePause();
  } else if (e.code === 'KeyN') {
    e.preventDefault();
    skip();
  } else if (e.code === 'Escape') {
    if (st.on) toggleSetupView();
  }
});

// Initialize UI on load
document.addEventListener('DOMContentLoaded', () => {
  initFamilyPills();
  initCustomStylePicker();
  initNoisePills();
  
  // Set default initial station
  st.want = 'Classic house';
  currentSelectedFamily = 'House';
  renderStyleOptions('House');
  updateVinylArtwork('House');
});
`;
fs.writeFileSync(path.join(baseDir, 'js/app.js'), appCode);
console.log('✓ Created js/app.js');

console.log('\nAll modular JavaScript files assembled successfully!');
