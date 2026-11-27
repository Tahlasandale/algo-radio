/**
 * Algo Radio - Moodist Multi-Layer Ambient Soundscapes Engine
 * Supports 31 mixable ambient layers: Procedural Noise (3), Binaural Beats (5),
 * and Curated Local Loops from remvze/moodist (23), working offline & on file://.
 */

const AMBIENT_CATEGORIES = [
  { id: 'all', label: 'All', icon: '✨' },
  { id: 'noise', label: 'Noise', icon: '〰️' },
  { id: 'binaural', label: 'Binaural', icon: '🧠' },
  { id: 'rain', label: 'Rain', icon: '🌧️' },
  { id: 'nature', label: 'Nature', icon: '🌿' },
  { id: 'places', label: 'Places', icon: '☕' },
  { id: 'things', label: 'Things', icon: '🕰️' },
  { id: 'animals', label: 'Animals', icon: '🦉' }
];

const AMBIENT_SOUNDS = [
  // Procedural Noise (Web Audio)
  { id: 'white', name: 'White Noise', cat: 'noise', icon: '🤍', kind: 'noise', defVol: 0.45 },
  { id: 'pink', name: 'Pink Noise', cat: 'noise', icon: '🌸', kind: 'noise', defVol: 0.50 },
  { id: 'brown', name: 'Brown Noise', cat: 'noise', icon: '🟤', kind: 'noise', defVol: 0.55 },

  // Procedural Binaural Beats (Web Audio stereo headphones)
  { id: 'binaural-alpha', name: 'Alpha · Focus', cat: 'binaural', icon: '🧘', kind: 'binaural', baseHz: 200, beatHz: 10, defVol: 0.40 },
  { id: 'binaural-beta', name: 'Beta · Alert', cat: 'binaural', icon: '⚡', kind: 'binaural', baseHz: 200, beatHz: 18, defVol: 0.35 },
  { id: 'binaural-theta', name: 'Theta · Calm', cat: 'binaural', icon: '🌊', kind: 'binaural', baseHz: 180, beatHz: 6, defVol: 0.40 },
  { id: 'binaural-delta', name: 'Delta · Deep', cat: 'binaural', icon: '🌙', kind: 'binaural', baseHz: 150, beatHz: 2, defVol: 0.40 },
  { id: 'binaural-gamma', name: 'Gamma · Clarity', cat: 'binaural', icon: '🔮', kind: 'binaural', baseHz: 220, beatHz: 40, defVol: 0.35 },

  // Rain
  { id: 'heavy-rain', name: 'Heavy Rain', cat: 'rain', icon: '⛈️', kind: 'mp3', src: 'assets/sounds/rain/heavy-rain.mp3', defVol: 0.55 },
  { id: 'rain-on-window', name: 'Rain on Window', cat: 'rain', icon: '🪟', kind: 'mp3', src: 'assets/sounds/rain/rain-on-window.mp3', defVol: 0.65 },
  { id: 'rain-on-leaves', name: 'Rain on Leaves', cat: 'rain', icon: '🍃', kind: 'mp3', src: 'assets/sounds/rain/rain-on-leaves.mp3', defVol: 0.55 },
  { id: 'thunder', name: 'Thunder', cat: 'rain', icon: '🌩️', kind: 'mp3', src: 'assets/sounds/rain/thunder.mp3', defVol: 0.45 },

  // Nature
  { id: 'campfire', name: 'Campfire', cat: 'nature', icon: '🔥', kind: 'mp3', src: 'assets/sounds/nature/campfire.mp3', defVol: 0.65 },
  { id: 'waves', name: 'Ocean Waves', cat: 'nature', icon: '🌊', kind: 'mp3', src: 'assets/sounds/nature/waves.mp3', defVol: 0.60 },
  { id: 'wind-in-trees', name: 'Wind in Trees', cat: 'nature', icon: '🌲', kind: 'mp3', src: 'assets/sounds/nature/wind-in-trees.mp3', defVol: 0.50 },
  { id: 'waterfall', name: 'Waterfall', cat: 'nature', icon: '💦', kind: 'mp3', src: 'assets/sounds/nature/waterfall.mp3', defVol: 0.50 },
  { id: 'droplets', name: 'Droplets', cat: 'nature', icon: '💧', kind: 'mp3', src: 'assets/sounds/nature/droplets.mp3', defVol: 0.45 },

  // Places & Urban / Transport
  { id: 'cafe', name: 'Cafe', cat: 'places', icon: '☕', kind: 'mp3', src: 'assets/sounds/places/cafe.mp3', defVol: 0.50 },
  { id: 'night-village', name: 'Night Village', cat: 'places', icon: '🏘️', kind: 'mp3', src: 'assets/sounds/places/night-village.mp3', defVol: 0.50 },
  { id: 'underwater', name: 'Underwater', cat: 'places', icon: '🫧', kind: 'mp3', src: 'assets/sounds/places/underwater.mp3', defVol: 0.50 },
  { id: 'traffic', name: 'City Traffic', cat: 'places', icon: '🚦', kind: 'mp3', src: 'assets/sounds/urban/traffic.mp3', defVol: 0.40 },
  { id: 'inside-a-train', name: 'Inside a Train', cat: 'places', icon: '🚆', kind: 'mp3', src: 'assets/sounds/transport/inside-a-train.mp3', defVol: 0.55 },
  { id: 'airplane', name: 'Airplane Cabin', cat: 'places', icon: '✈️', kind: 'mp3', src: 'assets/sounds/transport/airplane.mp3', defVol: 0.50 },

  // Things
  { id: 'vinyl-effect', name: 'Vinyl Crackle', cat: 'things', icon: '💿', kind: 'mp3', src: 'assets/sounds/things/vinyl-effect.mp3', defVol: 0.45 },
  { id: 'keyboard', name: 'Mechanical Keys', cat: 'things', icon: '⌨️', kind: 'mp3', src: 'assets/sounds/things/keyboard.mp3', defVol: 0.40 },
  { id: 'clock', name: 'Clock Ticking', cat: 'things', icon: '🕰️', kind: 'mp3', src: 'assets/sounds/things/clock.mp3', defVol: 0.35 },
  { id: 'singing-bowl', name: 'Singing Bowl', cat: 'things', icon: '🔔', kind: 'mp3', src: 'assets/sounds/things/singing-bowl.mp3', defVol: 0.40 },

  // Animals
  { id: 'birds', name: 'Forest Birds', cat: 'animals', icon: '🐦', kind: 'mp3', src: 'assets/sounds/animals/birds.mp3', defVol: 0.45 },
  { id: 'crickets', name: 'Night Crickets', cat: 'animals', icon: '🦗', kind: 'mp3', src: 'assets/sounds/animals/crickets.mp3', defVol: 0.40 },
  { id: 'cat-purring', name: 'Cat Purring', cat: 'animals', icon: '🐈', kind: 'mp3', src: 'assets/sounds/animals/cat-purring.mp3', defVol: 0.55 },
  { id: 'owl', name: 'Night Owl', cat: 'animals', icon: '🦉', kind: 'mp3', src: 'assets/sounds/animals/owl.mp3', defVol: 0.40 }
];

const AMBIENT_PRESETS = [
  { id: 'rainy-cafe', name: 'Rainy Cafe', icon: '☕', mix: { 'rain-on-window': 0.65, 'cafe': 0.40, 'vinyl-effect': 0.25 } },
  { id: 'cozy-campfire', name: 'Cozy Campfire', icon: '🔥', mix: { 'campfire': 0.65, 'crickets': 0.35, 'wind-in-trees': 0.30 } },
  { id: 'deep-focus', name: 'Deep Focus', icon: '🧠', mix: { 'brown': 0.45, 'binaural-alpha': 0.35, 'rain-on-leaves': 0.40 } },
  { id: 'night-train', name: 'Night Train', icon: '🚆', mix: { 'inside-a-train': 0.55, 'rain-on-window': 0.50, 'thunder': 0.30 } },
  { id: 'ocean-breeze', name: 'Ocean Breeze', icon: '🌊', mix: { 'waves': 0.65, 'wind-in-trees': 0.25, 'birds': 0.30 } }
];

// Dedicated Ambient Audio Engine State (independent of st.pc so soundscapes survive station switches)
let ambientCtx = null;
let ambientMasterGain = null;
const ambientNoiseCache = {};
const ambientActive = {}; // { id: { item, vol, type, audio?, src?, gain?, oscL?, oscR?, merger? } }

function ensureAmbientCtx() {
  if (!ambientCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ambientCtx = new AC();
    ambientMasterGain = ambientCtx.createGain();
    ambientMasterGain.gain.value = st.noiseVol;
    ambientMasterGain.connect(ambientCtx.destination);
  }
  if (ambientCtx.state === 'suspended' && typeof ambientCtx.resume === 'function') {
    ambientCtx.resume().catch(() => {});
  }
  return ambientCtx;
}

function buildNoiseBuffer(p, type) {
  if (ambientNoiseCache[type]) return ambientNoiseCache[type];
  const sr = p.sampleRate || 44100;
  const n = Math.floor(sr * 6), X = Math.floor(sr * 0.2);
  const b = p.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c), t = new Float32Array(n + X);
    let l = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < n + X; i++) {
      const w = Math.random() * 2 - 1;
      if (type === 'white') t[i] = w * 0.35;
      else if (type === 'pink') {
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.016898;
        t[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.09;
        b6 = w * 0.115926;
      } else {
        l = (l + 0.02 * w) / 1.02;
        t[i] = l * 2.8;
      }
    }
    for (let i = 0; i < n; i++) d[i] = i < X ? t[i] * (i / X) + t[n + i] * (1 - i / X) : t[i];
  }
  ambientNoiseCache[type] = b;
  return b;
}

function computeLayerGain(item, layerVol) {
  if (item.kind === 'binaural') return layerVol * layerVol * 0.14;
  return layerVol * layerVol * 0.55;
}

function syncAudioElementVol(entry) {
  if (entry && entry.audio) {
    entry.audio.volume = Math.max(0, Math.min(1, Math.pow(entry.vol * st.noiseVol, 1.25)));
  }
}

function startAmbientLayer(item, initialVol) {
  if (ambientActive[item.id]) return;
  const vol = initialVol != null ? Math.max(0, Math.min(1, initialVol)) : item.defVol;
  const entry = { id: item.id, item, vol, type: item.kind };

  if (item.kind === 'noise') {
    const p = ensureAmbientCtx();
    const s = p.createBufferSource();
    s.buffer = buildNoiseBuffer(p, item.id);
    s.loop = true;
    const g = p.createGain();
    g.gain.value = computeLayerGain(item, vol);
    s.connect(g);
    g.connect(ambientMasterGain);
    s.start();
    entry.src = s;
    entry.gain = g;
  } else if (item.kind === 'binaural') {
    const p = ensureAmbientCtx();
    const oscL = p.createOscillator();
    const oscR = p.createOscillator();
    oscL.type = 'sine';
    oscR.type = 'sine';
    oscL.frequency.value = item.baseHz;
    oscR.frequency.value = item.baseHz + item.beatHz;
    const merger = p.createChannelMerger(2);
    const g = p.createGain();
    g.gain.value = computeLayerGain(item, vol);
    oscL.connect(merger, 0, 0);
    oscR.connect(merger, 0, 1);
    merger.connect(g);
    g.connect(ambientMasterGain);
    oscL.start();
    oscR.start();
    entry.oscL = oscL;
    entry.oscR = oscR;
    entry.merger = merger;
    entry.gain = g;
  } else {
    const audio = new Audio(item.src);
    audio.loop = true;
    audio.preload = 'none';
    entry.audio = audio;
    syncAudioElementVol(entry);
    const pr = audio.play();
    if (pr && typeof pr.catch === 'function') {
      pr.catch(err => {
        console.warn('Ambient playback notice for ' + item.id + ':', err && err.message ? err.message : err);
      });
    }
  }

  ambientActive[item.id] = entry;
}

function stopAmbientLayer(id) {
  const entry = ambientActive[id];
  if (!entry) return;
  delete ambientActive[id];
  try {
    if (entry.src) {
      entry.src.stop();
      entry.src.disconnect();
    }
    if (entry.oscL) {
      entry.oscL.stop();
      entry.oscL.disconnect();
    }
    if (entry.oscR) {
      entry.oscR.stop();
      entry.oscR.disconnect();
    }
    if (entry.gain) entry.gain.disconnect();
    if (entry.audio) {
      entry.audio.pause();
      entry.audio.src = '';
    }
  } catch (e) {}
}

function toggleAmbientSound(id, forceVol) {
  const item = AMBIENT_SOUNDS.find(s => s.id === id);
  if (!item) return false;
  if (ambientActive[id] && forceVol === undefined) {
    stopAmbientLayer(id);
  } else if (ambientActive[id] && forceVol !== undefined) {
    setAmbientSoundVol(id, forceVol);
  } else {
    startAmbientLayer(item, forceVol);
    if (st.noiseVol <= 0.01) setAmbientMasterVol(35);
  }
  syncQuickNoisePills();
  if (typeof renderAmbientGrid === 'function') renderAmbientGrid();
  if (typeof updateAmbientBadge === 'function') updateAmbientBadge();
  if (typeof savePrefs === 'function') savePrefs();
  return !!ambientActive[id];
}

function setAmbientSoundVol(id, vol01) {
  const entry = ambientActive[id];
  if (!entry) return;
  const v = Math.max(0, Math.min(1, Number(vol01) || 0));
  entry.vol = v;
  if (entry.gain && ambientCtx) {
    entry.gain.gain.setTargetAtTime(computeLayerGain(entry.item, v), ambientCtx.currentTime, 0.02);
  }
  if (entry.audio) {
    syncAudioElementVol(entry);
  }
  if (typeof savePrefs === 'function') savePrefs();
}

function setAmbientMasterVol(pct0to100) {
  const num = Number(pct0to100);
  const clamped = Number.isFinite(num) ? Math.max(0, Math.min(100, num)) : Math.round((st.noiseVol || 0.35) * 100);
  const val = clamped / 100;
  st.noiseVol = val;

  const slider = $('nv');
  if (slider) slider.value = String(clamped);
  const label = $('noise-val');
  if (label) label.textContent = Math.round(clamped) + '%';

  if (ambientMasterGain && ambientCtx) {
    ambientMasterGain.gain.setTargetAtTime(val, ambientCtx.currentTime, 0.02);
  }
  Object.values(ambientActive).forEach(syncAudioElementVol);
  if (typeof savePrefs === 'function') savePrefs();
}

function applyAmbientPreset(presetId) {
  const preset = AMBIENT_PRESETS.find(p => p.id === presetId);
  if (!preset) return;
  clearAllAmbient(true);
  if (st.noiseVol < 0.15) setAmbientMasterVol(45);
  Object.entries(preset.mix).forEach(([id, v]) => {
    const item = AMBIENT_SOUNDS.find(s => s.id === id);
    if (item) startAmbientLayer(item, v);
  });
  syncQuickNoisePills();
  if (typeof renderAmbientGrid === 'function') renderAmbientGrid();
  if (typeof updateAmbientBadge === 'function') updateAmbientBadge();
  if (typeof showToast === 'function') showToast('Soundscape: ' + preset.name);
  if (typeof savePrefs === 'function') savePrefs();
}

function clearAllAmbient(silent) {
  Object.keys(ambientActive).forEach(stopAmbientLayer);
  st.nzType = 'off';
  syncQuickNoisePills();
  if (!silent) {
    if (typeof renderAmbientGrid === 'function') renderAmbientGrid();
    if (typeof updateAmbientBadge === 'function') updateAmbientBadge();
    if (typeof showToast === 'function') showToast('All ambient sounds muted');
    if (typeof savePrefs === 'function') savePrefs();
  }
}

function syncQuickNoisePills() {
  const activeColor = ['white', 'pink', 'brown'].find(t => !!ambientActive[t]) || 'off';
  st.nzType = activeColor;
  if (typeof document !== 'undefined' && document.querySelectorAll) {
    document.querySelectorAll('[data-nz]').forEach(b => {
      const match = b.dataset.nz === activeColor;
      b.className = match
        ? 'px-3 py-1 rounded-full text-xs font-semibold bg-slate-900 text-white dark:bg-white/25 dark:text-white border border-slate-900 dark:border-white/35 shadow-sm transition-all cursor-pointer'
        : 'px-3 py-1 rounded-full text-xs font-medium bg-white/40 hover:bg-white/70 text-slate-600 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] dark:text-white/70 border border-slate-900/5 dark:border-white/10 transition-all cursor-pointer';
    });
  }
}

function setNoise(type) {
  ['white', 'pink', 'brown'].forEach(t => {
    if (t !== type && ambientActive[t]) stopAmbientLayer(t);
  });
  if (type && type !== 'off') {
    const item = AMBIENT_SOUNDS.find(s => s.id === type);
    if (item && !ambientActive[type]) {
      startAmbientLayer(item, item.defVol);
      if (st.noiseVol <= 0.01) setAmbientMasterVol(35);
    }
    st.nzType = type;
    if (typeof showToast === 'function') showToast('Ambient noise: ' + type);
  } else {
    st.nzType = 'off';
    if (typeof showToast === 'function') showToast('Quick noise off');
  }
  syncQuickNoisePills();
  if (typeof renderAmbientGrid === 'function') renderAmbientGrid();
  if (typeof updateAmbientBadge === 'function') updateAmbientBadge();
  if (typeof savePrefs === 'function') savePrefs();
}

function getActiveAmbientState() {
  const out = {};
  Object.entries(ambientActive).forEach(([id, entry]) => {
    out[id] = entry.vol;
  });
  return out;
}

function restoreAmbientState(map) {
  if (!map || typeof map !== 'object') return;
  clearAllAmbient(true);
  Object.entries(map).forEach(([id, v]) => {
    const item = AMBIENT_SOUNDS.find(s => s.id === id);
    if (item) startAmbientLayer(item, Number(v));
  });
  syncQuickNoisePills();
  if (typeof renderAmbientGrid === 'function') renderAmbientGrid();
  if (typeof updateAmbientBadge === 'function') updateAmbientBadge();
}

if (typeof window !== 'undefined') {
  window.toggleAmbientSound = toggleAmbientSound;
  window.setAmbientSoundVol = setAmbientSoundVol;
  window.setAmbientMasterVol = setAmbientMasterVol;
  window.applyAmbientPreset = applyAmbientPreset;
  window.clearAllAmbient = clearAllAmbient;
  window.setNoise = setNoise;
  window.setNoiseVol = setAmbientMasterVol;
}
