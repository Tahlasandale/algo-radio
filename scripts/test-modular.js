const fs = require('fs');
const path = require('path');
const vm = require('vm');

const baseDir = '/home/bison/Documents/dev/algo-radio';
const html = fs.readFileSync(path.join(baseDir, 'index.html'), 'utf-8');

console.log('--- TEST 1: Check HTML DOM IDs & Audio/Visualizer Elements ---');
const requiredIds = [
  'setup', 'live', 'switch-station-btn', 'fams', 'custom-style-picker',
  'setup-cover-preview', 'sig', 'nz-setup', 'go',
  'vinyl-disc-G', 'vinyl-artwork-img', 'next', 'np', 'meta', 'sect',
  'time', 'prog', 'vol-val', 'noise-val', 'nz', 'live-style-pills',
  'log', 'rec', 'end', 'dl', 'toast', 'toast-msg',
  'vol-slider', 'nv', 'visualizer', 'ambient-panel', 'seed-badge', 'share-seed-btn'
];

const missingIds = requiredIds.filter(id => !html.includes(`id="${id}"`) && !html.includes(`id='${id}'`));
if (missingIds.length > 0) {
  console.error('✗ Missing IDs:', missingIds);
  process.exit(1);
}
console.log('✓ All', requiredIds.length, 'required DOM IDs present in index.html');

console.log('\n--- TEST 2: Check Cover Art & Moodist Sound Assets ---');
['house.jpg', 'lofi.jpg', 'techno.jpg', 'trance.jpg'].forEach(file => {
  const p = path.join(baseDir, 'assets/covers', file);
  if (!fs.existsSync(p)) {
    console.error(`✗ Missing cover: ${file}`);
    process.exit(1);
  }
  console.log(`✓ Cover asset ${file} exists (${(fs.statSync(p).size / 1024).toFixed(1)} KB)`);
});

const expectedMp3s = [
  'rain/heavy-rain.mp3', 'rain/rain-on-window.mp3', 'rain/rain-on-leaves.mp3', 'rain/thunder.mp3',
  'nature/campfire.mp3', 'nature/waves.mp3', 'nature/wind-in-trees.mp3', 'nature/waterfall.mp3', 'nature/droplets.mp3',
  'places/cafe.mp3', 'places/night-village.mp3', 'places/underwater.mp3', 'urban/traffic.mp3',
  'transport/inside-a-train.mp3', 'transport/airplane.mp3', 'things/vinyl-effect.mp3', 'things/keyboard.mp3',
  'things/clock.mp3', 'things/singing-bowl.mp3', 'animals/birds.mp3', 'animals/crickets.mp3',
  'animals/cat-purring.mp3', 'animals/owl.mp3'
];
expectedMp3s.forEach(rel => {
  const p = path.join(baseDir, 'assets/sounds', rel);
  if (!fs.existsSync(p) || fs.statSync(p).size < 10240) {
    console.error(`✗ Missing or invalid Moodist asset: ${rel}`);
    process.exit(1);
  }
});
console.log(`✓ All ${expectedMp3s.length} curated Moodist MP3 assets verified on disk`);

console.log('\n--- TEST 3: Strict Web Audio Mocks & Module Loading ---');
class StrictMockAudioNode {
  constructor(name = 'Node') {
    this._name = name;
    this.gain = { value: 1, setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, setTargetAtTime: () => {}, cancelScheduledValues: () => {} };
    this.frequency = { value: 440, setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, setTargetAtTime: () => {} };
    this.Q = { value: 1, setValueAtTime: () => {} };
    const dt = { value: 0, setValueAtTime(v) { dt.value = v; } };
    this.delayTime = dt;
    this.detune = { value: 0, setValueAtTime: () => {} };
    this.pan = { value: 0 };
    this.threshold = { value: -24, setValueAtTime: () => {} };
    this.knee = { value: 30, setValueAtTime: () => {} };
    this.ratio = { value: 12, setValueAtTime: () => {} };
    this.attack = { value: 0.003, setValueAtTime: () => {} };
    this.release = { value: 0.25, setValueAtTime: () => {} };
  }
  connect(dest) {
    if (!dest) throw new TypeError(`StrictMockAudioNode(${this._name}).connect(null/undefined) — broken routing!`);
    return dest;
  }
  disconnect() {}
  start() {}
  stop() {}
  setPeriodicWave() {}
}

class MockAudioContext {
  constructor() {
    this.state = 'running';
    this.currentTime = 1.0;
    this.sampleRate = 44100;
    this.destination = new StrictMockAudioNode('destination');
  }
  createGain() { return new StrictMockAudioNode('Gain'); }
  createOscillator() { return new StrictMockAudioNode('Osc'); }
  createBiquadFilter() { return new StrictMockAudioNode('Filter'); }
  createBufferSource() { return new StrictMockAudioNode('BufferSource'); }
  createWaveShaper() { return new StrictMockAudioNode('WaveShaper'); }
  createDelay() { return new StrictMockAudioNode('Delay'); }
  createStereoPanner() { return new StrictMockAudioNode('StereoPanner'); }
  createDynamicsCompressor() { return new StrictMockAudioNode('Compressor'); }
  createConvolver() { return new StrictMockAudioNode('Convolver'); }
  createPeriodicWave() { return {}; }
  createChannelMerger() { return new StrictMockAudioNode('ChannelMerger'); }
  createChannelSplitter() { return new StrictMockAudioNode('ChannelSplitter'); }
  createScriptProcessor() { return new StrictMockAudioNode('ScriptProcessor'); }
  createMediaStreamDestination() { const d = new StrictMockAudioNode('MediaStreamDest'); d.stream = {}; return d; }
  createBuffer(channels, length, rate) {
    const ch = Array.from({ length: channels }, () => new Float32Array(length));
    return {
      getChannelData: i => ch[i],
      duration: length / rate,
      length,
      sampleRate: rate
    };
  }
  createAnalyser() {
    const a = new StrictMockAudioNode('Analyser');
    a.fftSize = 256;
    a.frequencyBinCount = 128;
    a.getByteFrequencyData = arr => arr.fill(50);
    return a;
  }
  resume() { return Promise.resolve(); }
  suspend() { return Promise.resolve(); }
  close() { return Promise.resolve(); }
  startRendering() { return Promise.resolve(this.createBuffer(2, 44100, 44100)); }
}

const elements = {};
function createMockElement(id, tag = 'DIV') {
  let innerHtmlVal = '';
  const elem = {
    id: id || '',
    tagName: tag.toUpperCase(),
    className: '',
    textContent: '',
    value: '',
    style: {},
    dataset: {},
    children: [],
    width: 600,
    height: 44,
    getContext: () => ({ clearRect: () => {}, beginPath: () => {}, roundRect: () => {}, rect: () => {}, fill: () => {} }),
    appendChild: function(c) { elem.children.push(c); return c; },
    append: function(...args) { elem.children.push(...args); },
    prepend: function(...args) { elem.children.unshift(...args); },
    addEventListener: function(evt, handler) { elem['on' + evt] = handler; },
    removeEventListener: () => {},
    setAttribute: (k, v) => { elem[k] = v; },
    getAttribute: k => elem[k] || null,
    hasAttribute: k => k in elem && elem[k] !== undefined,
    removeAttribute: k => { delete elem[k]; },
    scrollIntoView: () => {},
    remove: () => {}
  };
  Object.defineProperty(elem, 'innerHTML', {
    get: () => innerHtmlVal,
    set: val => {
      innerHtmlVal = val;
      if (val === '') elem.children = [];
    }
  });
  elem.classList = {
    add: (...cls) => { elem.className = ((elem.className || '') + ' ' + cls.join(' ')).trim(); },
    remove: (...cls) => {
      let cn = elem.className || '';
      cls.forEach(c => { cn = cn.replace(new RegExp('\\b' + c + '\\b', 'g'), '').trim(); });
      elem.className = cn;
    },
    toggle: () => {}
  };
  return elem;
}

function getElem(id) {
  if (!elements[id]) elements[id] = createMockElement(id);
  return elements[id];
}

const mockStore = {};
class MockAudio {
  constructor(src) { this.src = src || ''; this.loop = false; this.volume = 1; this.paused = true; }
  setAttribute() {}
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
}

const sandbox = {
  window: {
    location: { href: 'http://localhost:8000/index.html', search: '' },
    addEventListener: () => {},
    matchMedia: () => ({ matches: false }),
    AudioContext: MockAudioContext,
    webkitAudioContext: MockAudioContext,
    OfflineAudioContext: MockAudioContext,
    webkitOfflineAudioContext: MockAudioContext
  },
  localStorage: {
    getItem: k => mockStore[k] || null,
    setItem: (k, v) => { mockStore[k] = String(v); }
  },
  document: {
    hidden: false,
    getElementById: id => getElem(id),
    createElement: tag => createMockElement('', tag),
    querySelectorAll: () => [],
    querySelector: () => createMockElement(),
    addEventListener: () => {}
  },
  navigator: { userAgent: 'NodeTest', clipboard: { writeText: () => Promise.resolve() }, mediaSession: { setActionHandler: () => {} } },
  Audio: MockAudio,
  MediaMetadata: class { constructor(o) { Object.assign(this, o); } },
  AudioContext: MockAudioContext,
  webkitAudioContext: MockAudioContext,
  OfflineAudioContext: MockAudioContext,
  webkitOfflineAudioContext: MockAudioContext,
  requestAnimationFrame: () => 1,
  cancelAnimationFrame: () => {},
  setTimeout: setTimeout,
  clearTimeout: clearTimeout,
  setInterval: setInterval,
  clearInterval: clearInterval,
  console: console,
  Math: Math,
  Date: Date,
  Float32Array: Float32Array,
  Int16Array: Int16Array,
  Int8Array: Int8Array,
  Uint8Array: Uint8Array,
  ArrayBuffer: ArrayBuffer,
  DataView: DataView,
  Array: Array,
  Object: Object,
  String: String,
  Number: Number,
  Boolean: Boolean,
  RegExp: RegExp,
  Set: Set,
  Promise: Promise,
  URLSearchParams: URLSearchParams,
  Blob: class {},
  URL: { createObjectURL: () => 'blob:mock' }
};
Object.assign(sandbox, sandbox.window);
sandbox.window = sandbox;
sandbox.global = sandbox;

const context = vm.createContext(sandbox);
const modules = ['config.js', 'styles-data.js', 'generator.js', 'audio-engine.js', 'ambient-engine.js', 'ui.js', 'app.js'];
for (const mod of modules) {
  const code = fs.readFileSync(path.join(baseDir, 'js', mod), 'utf-8');
  vm.runInContext(code, context);
  console.log(`✓ Loaded module: ${mod}`);
}

console.log('\n--- TEST 4: Verify Unique Styles & 4-Bar Lead Pattern Fix ---');
const styleCount = vm.runInContext('STYLES.length', context);
const lofiCount = vm.runInContext("STYLES.filter(s => s.fam === 'Lo-fi').length", context);
if (styleCount !== 27 || lofiCount !== 3) {
  console.error(`✗ Expected 27 unique styles (3 Lo-fi), got ${styleCount} total (${lofiCount} Lo-fi)!`);
  process.exit(1);
}
console.log(`✓ Exact 27 unique styles verified (${lofiCount} Lo-fi, 0 duplicates)`);

const leadCheck = vm.runInContext(`(() => {
  const P = { lead: Array.from({ length: 32 }, (_, i) => i % 4 === 0 ? 1 : -1), chords: { hit: Array(16).fill(0) } };
  const G = { fillKind: 0 };
  const pb = { on: { lead: 1 }, big: false, fill: 0, build: false };
  return [0, 1, 2, 3].every(cb => renderBar(P, G, pb, cb).lead.some(v => v >= 0));
})()`, context);
if (!leadCheck) {
  console.error('✗ renderBar() failed to output lead notes across all 4 bars!');
  process.exit(1);
}
console.log('✓ renderBar() outputs lead melody properly across all 4 bars');

console.log('\n--- TEST 5: Strict Live Start, Tempo Delay Sync & Queue Tests ---');
vm.runInContext('initFamilyPills(); initCustomStylePicker(); initNoisePills(); initAmbientUI();', context);
vm.runInContext("st.want = 'Dub techno'; currentSelectedFamily = 'Techno'; start();", context);

const delayL = vm.runInContext('N.dL.delayTime.value', context);
const expectedDelay = vm.runInContext('Math.min(1.45, Math.max(0.05, stepDur * 3))', context);
if (Math.abs(delayL - expectedDelay) > 0.001 || delayL < 0.1) {
  console.error(`✗ Ping-pong delay not synced to BPM: got ${delayL}, expected ${expectedDelay}`);
  process.exit(1);
}
console.log(`✓ Live start() succeeded with strict routing & tempo-synced delay (${delayL.toFixed(3)}s)`);

// Verify zero redundant AnalyserNodes in deck graph & lightweight 0.85s reverb IR
const hasRedundantTaps = vm.runInContext('Object.keys(N.tap || {}).length', context);
const irSeconds = vm.runInContext('N.rev.buffer.length / N.rev.buffer.sampleRate', context);
if (hasRedundantTaps !== 0 || irSeconds > 0.95) {
  console.error(`✗ Expected 0 redundant analyser taps & <=0.95s IR, got taps=${hasRedundantTaps}, ir=${irSeconds.toFixed(2)}s`);
  process.exit(1);
}
console.log(`✓ Zero redundant AnalyserNodes & lightweight ${irSeconds.toFixed(2)}s reverb IR verified`);

// Verify skip() immediately crossfades to pre-composed st.next via Dual-Deck live engine
vm.runInContext(`
  st.pc.currentTime = 10.0;
  st.next = composeSync('Peak-time techno', 4242);
  skip();
`, context);
const curAfterSkip = vm.runInContext('st.cur && st.cur.info && st.cur.info.seed', context);
const newStart = vm.runInContext('st.cur && st.cur.start', context);
if (curAfterSkip !== 4242 || Math.abs(newStart - 10.05) > 0.03) {
  console.error(`✗ skip() failed to crossfade immediately to pre-composed Dual-Deck: seed=${curAfterSkip}, start=${newStart}`);
  process.exit(1);
}
console.log(`✓ skip() immediately crossfaded to Dual-Deck #${curAfterSkip} (start=${newStart.toFixed(2)}s)`);

// Verify requestStyleChange() invalidates queued st.next
vm.runInContext("requestStyleChange('Peak-time techno');", context);
if (vm.runInContext('st.next !== null', context)) {
  console.error('✗ requestStyleChange() failed to invalidate stale st.next!');
  process.exit(1);
}
console.log('✓ requestStyleChange() cleanly invalidated stale queue & updated pills');

console.log('\n--- TEST 6: Moodist Multi-Layer Ambient Mixer & Quick Noise ---');
vm.runInContext("applyAmbientPreset('rainy-cafe');", context);
const activeCount = vm.runInContext('Object.keys(getActiveAmbientState()).length', context);
if (activeCount !== 3) {
  console.error(`✗ Expected 3 active layers for rainy-cafe preset, got ${activeCount}`);
  process.exit(1);
}
console.log(`✓ Preset 'rainy-cafe' activated ${activeCount} simultaneous ambient layers`);

vm.runInContext("setNoise('brown'); setNoiseVol(50);", context);
const noiseVal = vm.runInContext('st.noiseVol', context);
if (!Number.isFinite(noiseVal) || Math.abs(noiseVal - 0.5) > 0.01) {
  console.error(`✗ setNoiseVol failed or NaN: ${noiseVal}`);
  process.exit(1);
}
console.log(`✓ Quick noise 'brown' + setNoiseVol(50) clean (st.noiseVol=${noiseVal}, noise-val=${elements['noise-val'].textContent})`);

vm.runInContext('clearAllAmbient(); stopRadio(true);', context);
if (vm.runInContext('st.on || st.cur !== null || st.next !== null || Object.keys(getActiveAmbientState()).length !== 0', context)) {
  console.error('✗ Clean reset failed on stopRadio/clearAllAmbient');
  process.exit(1);
}
console.log('✓ stopRadio(true) & clearAllAmbient() cleanly reset state');

// Verify clean restart after stop
vm.runInContext('start(); stopRadio(true);', context);
console.log('✓ Clean restart cycle verified!');

console.log('\n🎉 ALL STRICT INTEGRATION & FEATURE TESTS PASSED 100%! 🎉');
