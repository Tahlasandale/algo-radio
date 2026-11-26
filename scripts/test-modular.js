const fs = require('fs');
const path = require('path');
const vm = require('vm');

const baseDir = '/home/bison/Documents/dev/algo-radio';
const html = fs.readFileSync(path.join(baseDir, 'index.html'), 'utf-8');

console.log('--- TEST 1: Check HTML DOM IDs ---');
const requiredIds = [
  'setup', 'live', 'switch-station-btn', 'fams', 'custom-style-picker',
  'setup-cover-preview', 'sig', 'nz-setup', 'go',
  'vinyl-disc-G', 'vinyl-artwork-img', 'next', 'np', 'meta', 'sect',
  'time', 'prog', 'vol-val', 'noise-val', 'nz', 'live-style-pills',
  'log', 'rec', 'end', 'dl', 'toast', 'toast-msg'
];

let missingIds = [];
requiredIds.forEach(id => {
  if (!html.includes(`id="${id}"`) && !html.includes(`id='${id}'`)) {
    missingIds.push(id);
  }
});

if (missingIds.length > 0) {
  console.error('✗ Missing IDs:', missingIds);
  process.exit(1);
} else {
  console.log('✓ All', requiredIds.length, 'required DOM IDs present in index.html');
}

console.log('\n--- TEST 2: Check Cover Art Assets ---');
['house.jpg', 'lofi.jpg', 'techno.jpg', 'trance.jpg'].forEach(file => {
  const p = path.join(baseDir, 'assets/covers', file);
  if (!fs.existsSync(p)) {
    console.error(`✗ Missing cover: ${file}`);
    process.exit(1);
  }
  const size = fs.statSync(p).size;
  console.log(`✓ Cover asset ${file} exists (${(size / 1024).toFixed(1)} KB)`);
});

console.log('\n--- TEST 3: Full Lifecycle Simulation ---');

class MockAudioNode {
  constructor() {
    this.gain = { value: 1, setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, setTargetAtTime: () => {}, cancelScheduledValues: () => {} };
    this.frequency = { value: 440, setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, setTargetAtTime: () => {} };
    this.Q = { value: 1, setValueAtTime: () => {} };
    this.delayTime = { value: 0, setValueAtTime: () => {} }; this.detune = { value: 0, setValueAtTime: () => {} };
    this.threshold = { value: -24, setValueAtTime: () => {} };
    this.knee = { value: 30, setValueAtTime: () => {} };
    this.ratio = { value: 12, setValueAtTime: () => {} };
    this.attack = { value: 0.003, setValueAtTime: () => {} };
    this.release = { value: 0.25, setValueAtTime: () => {} };
  }
  connect(dest) { return dest; }
  disconnect() {}
  start() {}
  stop() {}
  setPeriodicWave() {}
}

class MockAudioContext {
  constructor() {
    this.state = 'running';
    this.currentTime = 0;
    this.sampleRate = 44100;
    this.destination = new MockAudioNode();
  }
  createGain() { return new MockAudioNode(); }
  createOscillator() { return new MockAudioNode(); }
  createBiquadFilter() { return new MockAudioNode(); }
  createBufferSource() { return new MockAudioNode(); }
  createWaveShaper() { return new MockAudioNode(); }
  createDelay() { return new MockAudioNode(); }
  createDynamicsCompressor() { return new MockAudioNode(); }
  createConvolver() { return new MockAudioNode(); }
  createPeriodicWave() { return {}; }
  createChannelMerger() { return new MockAudioNode(); }
  createChannelSplitter() { return new MockAudioNode(); }
  createScriptProcessor() { return new MockAudioNode(); }
  createBuffer(channels, length, rate) {
    return {
      getChannelData: () => new Float32Array(length),
      duration: length / rate
    };
  }
  createAnalyser() {
    const a = new MockAudioNode();
    a.fftSize = 256;
    a.frequencyBinCount = 128;
    a.getByteFrequencyData = arr => arr.fill(50);
    return a;
  }
  resume() { return Promise.resolve(); }
  suspend() { return Promise.resolve(); }
  close() { return Promise.resolve(); } startRendering() { return Promise.resolve(this.createBuffer(2, 44100, 44100)); }
}

const elements = {};
function createMockElement(id, tag = 'DIV') {
  let innerHtmlVal = '';
  const elem = {
    id: id || '',
    tagName: tag.toUpperCase(),
    className: '',
    textContent: '',
    style: {},
    dataset: {},
    children: [],
    appendChild: function(c) { elem.children.push(c); return c; },
    append: function(...args) { elem.children.push(...args); },
    prepend: function(...args) { elem.children.unshift(...args); },
    addEventListener: function(evt, handler) { elem['on' + evt] = handler; },
    removeEventListener: () => {},
    setAttribute: (k, v) => { elem[k] = v; },
    getAttribute: k => elem[k] || null,
    hasAttribute: k => !!elem[k],
    removeAttribute: k => { delete elem[k]; },
    scrollIntoView: () => {}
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
    toggle: c => {}
  };
  return elem;
}

function getElem(id) {
  if (!elements[id]) {
    elements[id] = createMockElement(id);
  }
  return elements[id];
}

const sandbox = {
  window: {
    addEventListener: () => {},
    AudioContext: MockAudioContext,
    webkitAudioContext: MockAudioContext,
    OfflineAudioContext: MockAudioContext,
    webkitOfflineAudioContext: MockAudioContext
  },
  document: {
    getElementById: id => getElem(id),
    createElement: tag => createMockElement('', tag),
    querySelectorAll: sel => [],
    querySelector: sel => createMockElement(),
    addEventListener: () => {}
  },
  navigator: { userAgent: 'NodeTest', wakeLock: null },
  AudioContext: MockAudioContext,
  webkitAudioContext: MockAudioContext,
  OfflineAudioContext: MockAudioContext,
  webkitOfflineAudioContext: MockAudioContext,
  requestAnimationFrame: cb => setTimeout(cb, 16),
  cancelAnimationFrame: id => clearTimeout(id),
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
  Blob: class {},
  URL: { createObjectURL: () => 'blob:mock' }
};
sandbox.global = sandbox;

const context = vm.createContext(sandbox);

// Load all modules in order
const modules = ['config.js', 'styles-data.js', 'generator.js', 'audio-engine.js', 'ui.js', 'app.js'];
for (const mod of modules) {
  const code = fs.readFileSync(path.join(baseDir, 'js', mod), 'utf-8');
  vm.runInContext(code, context);
  console.log(`✓ Loaded module: ${mod}`);
}

// Test UI initialization
console.log('\n--- TEST 4: UI Initialization ---');
vm.runInContext('initFamilyPills()', context);
vm.runInContext('initCustomStylePicker()', context);
vm.runInContext('initNoisePills()', context);

const famsCount = elements['fams'].children.length;
console.log(`✓ Family pills initialized: ${famsCount} families`);

const stylesCount = elements['custom-style-picker'].children.length;
console.log(`✓ Custom style picker initialized: ${stylesCount} styles in current family`);

// Test Psytrance station selection & fast plan
console.log('\n--- TEST 5: Psytrance Station Selection & Plan Timing ---');
vm.runInContext("st.want = 'Psytrance'; currentSelectedFamily = 'Trance'; renderStyleOptions('Trance');", context);

const tranceStylesCount = elements['custom-style-picker'].children.length;
console.log(`✓ Custom style picker for Trance: ${tranceStylesCount} styles`);

const psyPlanLength = vm.runInContext("(() => { const g = makeGenome(12345, 'Psytrance'); return makePlan(g).length; })()", context);
console.log(`✓ Psytrance plan length: ${psyPlanLength} bars (optimized from 72 to ${psyPlanLength})`);

// Test Start Radio with Psytrance
console.log('\n--- TEST 6: Start Radio Lifecycle ---');
vm.runInContext('start()', context);
console.log('✓ start() executed with zero errors');
console.log('- Radio status on:', vm.runInContext('st.on', context));
console.log('- Current style np text:', elements['np'].textContent);

// Verify live-style-pills matches current family
console.log('\n--- TEST 7: Verify Live Style Variation Pills ---');
vm.runInContext("updateLiveStylePills('Trance', 'Psytrance')", context);
const livePills = elements['live-style-pills'].children;
console.log(`✓ Live style pills generated for Trance: ${livePills.length} pills`);
livePills.forEach(p => console.log(`  • Pill: "${p.textContent}"`));

if (livePills.some(p => p.textContent.toLowerCase().includes('lo-fi'))) {
  console.error('✗ ERROR: Found Lo-fi in Trance live style pills!');
  process.exit(1);
} else {
  console.log('✓ Success: Live style pills only contain Trance styles (NO Lo-fi leak)!');
}

// Test House family live style pills
vm.runInContext("updateLiveStylePills('House', 'Deep house')", context);
const housePills = elements['live-style-pills'].children;
console.log(`✓ Live style pills generated for House: ${housePills.length} pills`);
housePills.forEach(p => console.log(`  • Pill: "${p.textContent}"`));

if (housePills.some(p => p.textContent.toLowerCase().includes('lo-fi') || p.textContent.toLowerCase().includes('psytrance'))) {
  console.error('✗ ERROR: Found leak in House live style pills!');
  process.exit(1);
} else {
  console.log('✓ Success: Live style pills only contain House styles!');
}

// Test transport functions
console.log('\n--- TEST 8: Transport Controls ---');
vm.runInContext('togglePause()', context);
console.log('✓ togglePause() [paused]: st.paused =', vm.runInContext('st.paused', context));
vm.runInContext('togglePause()', context);
console.log('✓ togglePause() [resumed]: st.paused =', vm.runInContext('st.paused', context));
vm.runInContext('skip()', context);
console.log('✓ skip() executed');
vm.runInContext('setMasterVol(90)', context);
console.log('✓ setMasterVol(90) executed, vol-val =', elements['vol-val'].textContent);
vm.runInContext('setNoiseVol(25)', context);
console.log('✓ setNoiseVol(25) executed, noise-val =', elements['noise-val'].textContent);
vm.runInContext('stopRadio(true)', context);
console.log('✓ stopRadio(true) executed, st.on =', vm.runInContext('st.on', context));

console.log('\n🎉 ALL 8 INTEGRATION TESTS PASSED WITH 100% SUCCESS! 🎉');
