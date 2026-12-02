/**
 * Algo Radio - 100% Live Streaming Dual-Deck Web Audio Engine
 * Features:
 * - Off-thread Web Worker composition (runAll + makePlan) with sync fallback
 * - Dual-Deck A/B live synthesis with seamless crossfade (0 OfflineAudioContext full-track render)
 * - Per-track pre-rendered drum one-shot AudioBuffer cache (5-8x fewer nodes)
 * - Automatic node disconnection onended (zero audio graph leaks)
 * - Lightweight 0.85s reverb IR + cached WaveShaper curves + zero redundant AnalyserNodes
 */

let G = null, ctx = null, phase = 'play', arrBar = -1, plan = null, stepDur = 0.12, q = [];
let ac = null, N = { bus: {}, tap: {} }, noiseBuf = null, metalBuf = null;
let isOfflineRender = false;
let SR = 44100;
const TAIL = 1.6, FADE = 0.6;
const LIVE_LOOKAHEAD = 0.35;
const LIVE_TICK_MS = 40;

const BUF_CACHE = {};
const CURVE_CACHE = {};
const LIVE = { on: false, ended: false, decks: [], activeDeck: null };

function isLowPowerDevice() {
  try {
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
    if (typeof navigator !== 'undefined' && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) return true;
  } catch (e) {}
  return false;
}

// ---------- audio: buffer & waveshaper caches ----------
function getCachedAudioData(sr) {
  if (BUF_CACHE[sr]) return BUF_CACHE[sr];
  const nLen = sr * 2;
  const noise = new Float32Array(nLen);
  for (let i = 0; i < nLen; i++) noise[i] = Math.random() * 2 - 1;

  // Precomputed TR-808/909 6-oscillator metallic noise buffer
  const metal = new Float32Array(nLen);
  const freqs = [80, 120, 166.4, 217.2, 271.6, 328.4];
  const w = 2 * Math.PI;
  for (let i = 0; i < nLen; i++) {
    const t = i / sr;
    let s = 0;
    for (let f = 0; f < 6; f++) {
      s += (Math.sin(w * freqs[f] * t) >= 0 ? 0.17 : -0.17);
    }
    metal[i] = s;
  }

  // Lightweight 0.85s stereo reverb IR (~2x faster FFT convolution than 1.6s)
  const irLen = Math.floor(sr * 0.85);
  const irL = new Float32Array(irLen);
  const irR = new Float32Array(irLen);
  for (let i = 0; i < irLen; i++) {
    const env = Math.pow(1 - i / irLen, 2.2);
    irL[i] = (Math.random() * 2 - 1) * env;
    irR[i] = (Math.random() * 2 - 1) * env;
  }

  BUF_CACHE[sr] = { noise, metal, irL, irR };
  return BUF_CACHE[sr];
}

function tanhCurve(k) {
  if (CURVE_CACHE[k]) return CURVE_CACHE[k];
  const n = 1024, a = new Float32Array(n), d = Math.tanh(k);
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1) * 2 - 1;
    a[i] = Math.tanh(k * x) / d;
  }
  CURVE_CACHE[k] = a;
  return a;
}

function filt(c, type, f, qv) {
  const b = c.createBiquadFilter();
  b.type = type;
  b.frequency.value = f;
  if (qv) b.Q.value = qv;
  return b;
}
function gain(c, v) { const n = c.createGain(); n.gain.value = v; return n; }
function panNode(c, v) {
  if (c.createStereoPanner) {
    const p = c.createStereoPanner();
    p.pan.value = v;
    return p;
  }
  return c.createGain();
}
function chain() { for (let i = 0; i < arguments.length - 1; i++) arguments[i].connect(arguments[i + 1]); }
function comp(c, th, kn, ra, at, re) {
  const n = c.createDynamicsCompressor();
  n.threshold.value = th; n.knee.value = kn; n.ratio.value = ra;
  n.attack.value = at; n.release.value = re;
  return n;
}

function createSharedContextBuffers(audioCtx) {
  const sr = audioCtx.sampleRate || 44100;
  if (audioCtx._algoShared && audioCtx._algoShared.sr === sr) return audioCtx._algoShared;
  const cached = getCachedAudioData(sr);

  const nb = audioCtx.createBuffer(1, cached.noise.length, sr);
  nb.getChannelData(0).set(cached.noise);

  const mb = audioCtx.createBuffer(1, cached.metal.length, sr);
  mb.getChannelData(0).set(cached.metal);

  const ir = audioCtx.createBuffer(2, cached.irL.length, sr);
  ir.getChannelData(0).set(cached.irL);
  ir.getChannelData(1).set(cached.irR);

  const re = new Float32Array(9), im = new Float32Array([0, 1, .8, .45, .3, 0, .2, 0, .12]);
  const organ = audioCtx.createPeriodicWave(re, im);

  const crackleLen = sr * 6;
  const crackle = audioCtx.createBuffer(1, crackleLen, sr);
  const cd = crackle.getChannelData(0);
  for (let i = 0; i < crackleLen; i++) {
    cd[i] = (Math.random() * 2 - 1) * 0.0011;
    if (Math.random() < 0.0003) cd[i] += (Math.random() * 2 - 1) * 0.008;
  }
  let t = Math.random() * 0.4;
  while (t < 5.95) {
    const pos = Math.floor(t * sr), amp = (Math.random() < 0.12 ? 0.09 : 0.015) + Math.random() * 0.04;
    for (let k = 0; k < Math.floor(0.003 * sr) && pos + k < crackleLen; k++) {
      cd[pos + k] += amp * (Math.random() * 2 - 1) * Math.exp(-k / (0.0006 * sr));
    }
    t += 0.08 + Math.random() * 0.45;
  }

  audioCtx._algoShared = { sr, noiseBuf: nb, metalBuf: mb, irBuf: ir, organ, crackleBuf: crackle };
  return audioCtx._algoShared;
}

function buildAudioGraph(audioCtx, destNode) {
  const shared = createSharedContextBuffers(audioCtx);
  const g = { bus: {}, tap: {}, _nodes: [] };

  g.pre = gain(audioCtx, 0.8);
  const hp = filt(audioCtx, 'highpass', 28, 0.7);
  const ls = filt(audioCtx, 'lowshelf', 90); ls.gain.value = 1.5;
  const hs = filt(audioCtx, 'highshelf', 8500); hs.gain.value = 2.8;
  const busComp = comp(audioCtx, -16, 10, 3, 0.012, 0.2);
  g.clip = audioCtx.createWaveShaper();
  g.clip.curve = tanhCurve(1.3);
  g.clip.oversample = isLowPowerDevice() ? 'none' : '2x';
  const lim = comp(audioCtx, -3, 0, 20, 0.001, 0.06);
  g.out = gain(audioCtx, 1);

  // Zero redundant AnalyserNodes: main visualizer already uses st.analyser on st.mainGain
  chain(g.pre, hp, ls, hs, busComp, g.clip, lim, g.out);
  if (destNode) g.out.connect(destNode);

  g.drum = gain(audioCtx, 1); g.drum.connect(g.pre);
  g.duck = gain(audioCtx, 1); g.duck.connect(g.pre);
  g.dhp = filt(audioCtx, 'highpass', 30, 0.7); g.dhp.connect(g.drum);
  g.mlp = filt(audioCtx, 'lowpass', 18000, 0.9); g.mlp.connect(g.duck);

  IDS.forEach(id => {
    const b = gain(audioCtx, 1);
    g.bus[id] = b;
    b.connect(id === 'bass' ? g.duck : (id === 'chords' || id === 'lead' || id === 'pad' || id === 'arp') ? g.mlp : g.dhp);
  });

  g.kickSh = audioCtx.createWaveShaper(); g.kickSh.curve = tanhCurve(2.2); g.kickSh.connect(g.bus.kick);
  g.hard = audioCtx.createWaveShaper(); g.hard.curve = tanhCurve(7);
  const hardLp = filt(audioCtx, 'lowpass', 3200, 2.8);
  const hg = gain(audioCtx, 0.78); g.hard.connect(hardLp); hardLp.connect(hg); hg.connect(g.bus.kick);
  g.bassSh = audioCtx.createWaveShaper(); g.bassSh.curve = tanhCurve(1.6); g.bassSh.connect(g.bus.bass);
  g.curve3 = tanhCurve(3);
  g.organ = shared.organ;
  g.noiseBuf = shared.noiseBuf;
  g.metalBuf = shared.metalBuf;
  g.crackleBuf = shared.crackleBuf;

  g.rev = audioCtx.createConvolver(); g.rev.buffer = shared.irBuf;
  g.revIn = gain(audioCtx, 1);
  const pd = audioCtx.createDelay(0.1); pd.delayTime.value = 0.02;
  const revRet = gain(audioCtx, 0.5);
  chain(g.revIn, filt(audioCtx, 'highpass', 250, 0.7), pd, g.rev, revRet, g.duck);

  g.ppIn = gain(audioCtx, 1);
  g.dL = audioCtx.createDelay(1.5);
  g.dR = audioCtx.createDelay(1.5);
  const lpL = filt(audioCtx, 'lowpass', 3400);
  const lpR = filt(audioCtx, 'lowpass', 3400);
  const fbL = gain(audioCtx, 0.4);
  const fbR = gain(audioCtx, 0.4);
  const ret = gain(audioCtx, 0.5); ret.connect(g.duck);
  chain(g.ppIn, g.dL, lpL, panNode(audioCtx, -0.75), ret);
  chain(lpL, fbL, g.dR, lpR, panNode(audioCtx, 0.75), ret);
  chain(lpR, fbR, g.dL);

  g._disconnectAll = () => {
    const nodes = [g.out, g.pre, g.drum, g.duck, g.dhp, g.mlp, g.revIn, g.rev, g.ppIn, g.dL, g.dR, lpL, lpR, fbL, fbR, ret, g.kickSh, g.hard, hg, g.bassSh, ...Object.values(g.bus)];
    nodes.forEach(n => { try { if (n) n.disconnect(); } catch (e) {} });
  };
  return g;
}

function syncDeckDelayTempo(deck) {
  if (deck && deck.ac && deck.N && deck.N.dL && deck.N.dR) {
    const dt = Math.min(1.45, Math.max(0.05, deck.stepDur * 3));
    deck.N.dL.delayTime.setValueAtTime(dt, deck.ac.currentTime);
    deck.N.dR.delayTime.setValueAtTime(dt, deck.ac.currentTime);
  }
}

function syncDelayTempo() {
  if (LIVE.activeDeck) syncDeckDelayTempo(LIVE.activeDeck);
}

function unlockIOS() {
  if (N && N._iosKeep) return;
  try {
    const n = 4000, bytes = new Uint8Array(44 + n), dv = new DataView(bytes.buffer), wr = (o, s) => { for (let i = 0; i < s.length; i++) bytes[o + i] = s.charCodeAt(i); };
    wr(0, 'RIFF'); dv.setUint32(4, 36 + n, true); wr(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); wr(36, 'data'); dv.setUint32(40, n, true); bytes.fill(128, 44);
    let s = ''; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    const a = new Audio('data:audio/wav;base64,' + btoa(s)); a.loop = true; a.setAttribute('playsinline', '');
    const p = a.play(); if (p && p.catch) p.catch(() => {});
    if (N) N._iosKeep = a;
  } catch (e) {}
}

// ---------- voice helpers with auto-disconnect onended ----------
function attachCleanup(src, outNode) {
  if (!src || !outNode) return;
  src.onended = () => { try { outNode.disconnect(); } catch (e) {} };
}

function noiseNode(c, nb, t, dur) {
  const s = c.createBufferSource();
  s.buffer = nb; s.loop = true;
  s.start(t, Math.random() * 1.5); s.stop(t + dur);
  return s;
}

function metalNoiseNode(c, mb, t, dur) {
  const s = c.createBufferSource();
  s.buffer = mb; s.loop = true;
  s.start(t, Math.random() * 1.5); s.stop(t + dur);
  return s;
}

function sendNode(c, src, dest, v) {
  const s = c.createGain();
  s.gain.value = v;
  src.connect(s); s.connect(dest);
  return s;
}

// ---------- instruments ----------
function drumRaw(c, nb, mb, revDest, t, v, parts, bus, pan, tune, rev) {
  const out = c.createGain();
  let lastOut = out;
  if (pan) {
    const p = panNode(c, pan);
    out.connect(p); p.connect(bus);
    lastOut = p;
  } else {
    out.connect(bus);
  }
  const revSend = (rev && revDest) ? sendNode(c, out, revDest, rev) : null;
  let longestStop = 0, longestSrc = null;

  for (const q of parts) {
    const g = c.createGain(), s = t + (q[8] || 0);
    g.gain.value = 0; g.connect(out);
    if (q[0] === 'o') {
      const o = c.createOscillator(), k = q[7] ? tune : 1;
      o.type = q[1];
      o.frequency.setValueAtTime(q[2] * k, s);
      o.frequency.exponentialRampToValueAtTime(q[3] * k, s + q[4]);
      g.gain.setValueAtTime(0.0001, s);
      g.gain.linearRampToValueAtTime(v * q[6], s + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, s + q[5]);
      o.connect(g);
      const stp = s + q[5] + 0.03;
      o.start(s); o.stop(stp);
      if (stp > longestStop) { longestStop = stp; longestSrc = o; }
    } else if (q[0] === 'n') {
      const at = q[6] || 0.001, dur = at + q[4] + 0.05;
      const n = noiseNode(c, nb, s, dur), f = filt(c, q[1], q[2], q[3]);
      g.gain.setValueAtTime(0.0001, s);
      g.gain.linearRampToValueAtTime(v * q[5], s + at);
      g.gain.exponentialRampToValueAtTime(0.0001, s + at + q[4]);
      n.connect(f); f.connect(g);
      if (s + dur > longestStop) { longestStop = s + dur; longestSrc = n; }
    } else if (q[0] === 'm') {
      const dur = q[3] + 0.06;
      const m = metalNoiseNode(c, mb, s, dur), mg = gain(c, 1.3), bp = filt(c, 'bandpass', q[1], 0.7), hp = filt(c, 'highpass', q[2]);
      const n = noiseNode(c, nb, s, dur), ng = gain(c, 0.4);
      g.gain.setValueAtTime(0.0001, s);
      g.gain.linearRampToValueAtTime(v * q[4], s + 0.001);
      g.gain.exponentialRampToValueAtTime(0.0001, s + q[3]);
      m.connect(mg); mg.connect(bp); bp.connect(hp); n.connect(ng); ng.connect(hp); hp.connect(g);
      if (s + dur > longestStop) { longestStop = s + dur; longestSrc = m; }
    } else {
      const dur = q[2] + 0.1;
      const n = noiseNode(c, nb, s, dur), bp = filt(c, 'bandpass', q[1], 1.1), gg = g.gain;
      for (let i = 0; i < 3; i++) {
        const a = s + i * 0.011;
        gg.setValueAtTime(v * q[3], a);
        gg.exponentialRampToValueAtTime(v * q[3] * 0.2, a + 0.009);
      }
      gg.setValueAtTime(v * q[3], s + 0.033);
      gg.exponentialRampToValueAtTime(0.0001, s + 0.033 + q[2]);
      n.connect(bp); bp.connect(g);
      if (s + dur > longestStop) { longestStop = s + dur; longestSrc = n; }
    }
  }
  if (longestSrc) {
    longestSrc.onended = () => {
      try { lastOut.disconnect(); } catch (e) {}
      try { out.disconnect(); } catch (e) {}
      if (revSend) try { revSend.disconnect(); } catch (e) {}
    };
  }
}

// ---------- Per-deck one-shot drum buffer cache (5-8x fewer live nodes) ----------
function estimateDrumDur(parts) {
  let maxD = 0.25;
  for (const q of parts) {
    const off = q[8] || 0;
    const d = q[0] === 'o' ? q[5] + 0.05 : q[0] === 'n' ? (q[6] || 0.001) + q[4] + 0.07 : q[0] === 'm' ? q[3] + 0.08 : q[2] + 0.15;
    if (off + d > maxD) maxD = off + d;
  }
  return Math.min(0.85, maxD);
}

async function renderOneShotBuffer(parts, tune, sr) {
  const OC = (typeof window !== 'undefined') && (window.OfflineAudioContext || window.webkitOfflineAudioContext);
  if (!OC) return null;
  const dur = estimateDrumDur(parts);
  const len = Math.max(256, Math.ceil(sr * dur));
  const oc = new OC(1, len, sr);
  const cached = getCachedAudioData(sr);
  const nb = oc.createBuffer(1, cached.noise.length, sr); nb.getChannelData(0).set(cached.noise);
  const mb = oc.createBuffer(1, cached.metal.length, sr); mb.getChannelData(0).set(cached.metal);
  drumRaw(oc, nb, mb, null, 0.002, 1.0, parts, oc.destination, 0, tune, 0);
  return oc.startRendering();
}

function buildDrumCache(deck) {
  const sr = deck.ac.sampleRate || 44100;
  const I = deck.G.inst;
  const tasks = [
    ['kick', KIT.kick[I.kick].p, deck.G.kickHz],
    ['clap', KIT.clap[I.clap].p, 1],
    ['hat', KIT.hat[I.hat].p, 1],
    ['ohat', KIT.ohat[I.ohat].p, 1],
    ['ride', KIT.ohat.Ride.p, 1],
    ['perc1', KIT.perc[I.perc].p3[0], 1],
    ['perc2', KIT.perc[I.perc].p3[1], 1],
    ['perc3', KIT.perc[I.perc].p3[2], 1]
  ];
  Promise.all(tasks.map(([key, parts, tune]) =>
    renderOneShotBuffer(parts, tune, sr)
      .then(buf => { if (buf && deck.active) deck.drumCache[key] = buf; })
      .catch(() => {})
  ));
}

function playCachedDrum(deck, key, t, v, bus, pan, rev) {
  const buf = deck.drumCache && deck.drumCache[key];
  if (!buf) return false;
  const c = deck.ac;
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.value = v;
  src.connect(g);
  let last = g;
  if (pan) {
    const p = panNode(c, pan);
    g.connect(p); p.connect(bus);
    last = p;
  } else {
    g.connect(bus);
  }
  const revSend = rev ? sendNode(c, g, deck.N.revIn, rev) : null;
  src.onended = () => {
    try { last.disconnect(); } catch (e) {}
    try { g.disconnect(); } catch (e) {}
    if (revSend) try { revSend.disconnect(); } catch (e) {}
  };
  src.start(t);
  return true;
}

function toneDeck(deck, t, midi, dur, vel, P, bus, sw, br) {
  const c = deck.ac, D = deck.N;
  const hz = mtof(midi), a = P.a || 0.004, hold = P.s > 0;
  const end = hold ? t + Math.max(dur, a + 0.03) : t + P.d;
  const rel = P.r || 0.05;
  const stop = (hold ? end + rel * 5 : t + P.d * 1.5) + 0.02;
  const pk = vel * (P.g || 1), g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(pk, t + a);
  if (hold) {
    g.gain.setTargetAtTime(pk * P.s, t + a, P.d / 3);
    g.gain.setTargetAtTime(0, end, rel);
  } else {
    g.gain.setTargetAtTime(0, t + a, P.d / 4);
  }

  let src, node;
  const fm = P.fmts ? P.fmts[midi % P.fmts.length] : P.fmt;
  if (fm) {
    src = c.createGain(); node = c.createGain();
    for (const q of fm) {
      const b = filt(c, 'bandpass', q[0], q[1]), bg = gain(c, q[2] * 3);
      src.connect(b); b.connect(bg); bg.connect(node);
    }
  } else if (P.f) {
    const F = P.f, base = Math.min(16000, (F[5] ? hz * F[1] : F[1]) * (br || 1) * (1 + (sw || 0) * (P.sw || 0)));
    const f = filt(c, F[0], base, F[4] || 0.7);
    if (F[2] > 1) {
      f.frequency.setValueAtTime(Math.min(18000, base * F[2]), t);
      f.frequency.setTargetAtTime(base, t + 0.003, F[3] / 3);
    }
    src = node = f;
  } else {
    src = node = c.createGain();
  }

  const n = P.o.length;
  let lfo = null;
  if (P.vib) {
    const l = c.createOscillator();
    lfo = c.createGain();
    l.frequency.value = P.vib[0];
    lfo.gain.setValueAtTime(0, t);
    lfo.gain.linearRampToValueAtTime(P.vib[1], t + 0.25);
    l.connect(lfo); l.start(t); l.stop(stop);
  }

  let cleanupOsc = null;
  P.o.forEach((q, i) => {
    const o = c.createOscillator(), og = gain(c, q[3]), fr = hz * Math.pow(2, q[2]);
    if (q[0] === 'organ') o.setPeriodicWave(D.organ); else o.type = q[0];
    o.frequency.value = fr; o.detune.value = q[1];
    if (P.fm) {
      const m = c.createOscillator(), mg = c.createGain(), ix = fr * P.fm[1];
      m.frequency.value = fr * P.fm[0];
      mg.gain.setValueAtTime(ix, t); mg.gain.setTargetAtTime(ix * P.fm[3], t, P.fm[2] / 3);
      m.connect(mg); mg.connect(o.frequency); m.start(t); m.stop(stop);
    }
    if (lfo) lfo.connect(o.detune);
    o.connect(og);
    if (P.w && n > 1) {
      const pn = panNode(c, P.w * (i / (n - 1) * 2 - 1));
      og.connect(pn); pn.connect(src);
    } else {
      og.connect(src);
    }
    o.start(t); o.stop(stop);
    if (i === 0) cleanupOsc = o;
  });

  if (P.air) {
    const nz = noiseNode(c, D.noiseBuf, t, stop - t);
    const bp = filt(c, 'bandpass', Math.min(12000, hz * P.air[0]), P.air[1]);
    nz.connect(bp); bp.connect(src);
  }

  node.connect(g);
  let out = g;
  if (P.drv) {
    const ws = c.createWaveShaper(), og = gain(c, P.drv);
    ws.curve = D.curve3; g.connect(ws); ws.connect(og); out = og;
  }
  out.connect(bus);
  const dlyS = P.dly ? sendNode(c, out, D.ppIn, P.dly) : null;
  const revS = P.rev ? sendNode(c, out, D.revIn, P.rev) : null;

  if (cleanupOsc) {
    cleanupOsc.onended = () => {
      try { out.disconnect(); } catch (e) {}
      try { g.disconnect(); } catch (e) {}
      try { node.disconnect(); } catch (e) {}
      if (dlyS) try { dlyS.disconnect(); } catch (e) {}
      if (revS) try { revS.disconnect(); } catch (e) {}
    };
  }
}

function pDrumDeck(deck, id, nm, t, v, pan, tune, rev, cacheKey) {
  const P = KIT[id][nm];
  const finalV = v * LEVEL[id] * trim(id, nm);
  const finalRev = rev == null ? P.rev : rev;
  if (cacheKey && (!tune || tune === 1) && playCachedDrum(deck, cacheKey, t, finalV, deck.N.bus[id], pan, finalRev)) return;
  drumRaw(deck.ac, deck.N.noiseBuf, deck.N.metalBuf, deck.N.revIn, t, finalV, P.p, deck.N.bus[id], pan, tune || 1, finalRev);
}

function pKickDeck(deck, t, v) {
  const nm = deck.G.inst.kick, P = KIT.kick[nm];
  const finalV = v * LEVEL.kick * trim('kick', nm);
  const bus = P.drv ? deck.N.hard : deck.N.kickSh;
  if (!playCachedDrum(deck, 'kick', t, finalV, bus, 0, 0)) {
    drumRaw(deck.ac, deck.N.noiseBuf, deck.N.metalBuf, deck.N.revIn, t, finalV, P.p, bus, 0, deck.G.kickHz, 0);
  }
  deck.N.duck.gain.setTargetAtTime(deck.G.duck, t, 0.004);
  deck.N.duck.gain.setTargetAtTime(1, t + 0.06, 0.07);
}

function pPercDeck(deck, t, v, d) {
  const nm = deck.G.inst.perc, P = KIT.perc[nm];
  const finalV = v * LEVEL.perc * trim('perc', nm);
  const pan = deck.G.percPan * (d - 2);
  if (!playCachedDrum(deck, 'perc' + d, t, finalV, deck.N.bus.perc, pan, P.rev)) {
    drumRaw(deck.ac, deck.N.noiseBuf, deck.N.metalBuf, deck.N.revIn, t, finalV, P.p3[d - 1], deck.N.bus.perc, pan, 1, P.rev);
  }
}

function pToneDeck(deck, id, t, midi, dur, vm, sw, bus) {
  const nm = deck.G.inst[id];
  toneDeck(deck, t, midi, dur, LEVEL[id] * trim(id, nm) * vm, SYN[id][nm], bus || deck.N.bus[id], sw, deck.G.br[id]);
}

function crashDeck(deck, t, v) {
  const c = deck.ac, D = deck.N;
  const n = noiseNode(c, D.noiseBuf, t, 1.7), hp = filt(c, 'highpass', 4500), g = c.createGain();
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
  n.connect(hp); hp.connect(g); g.connect(D.drum);
  const rs = sendNode(c, g, D.revIn, 0.3);
  n.onended = () => { try { g.disconnect(); rs.disconnect(); } catch (e) {} };
}

function riserDeck(deck, t, d, v) {
  v = v || 0.2;
  const c = deck.ac, D = deck.N;
  const n = noiseNode(c, D.noiseBuf, t, d + 0.1), f = filt(c, 'bandpass', 300, 1.4), g = c.createGain();
  f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(9000, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d); g.gain.linearRampToValueAtTime(0.0001, t + d + 0.05);
  n.connect(f); f.connect(g); g.connect(D.drum);
  attachCleanup(n, g);

  const o = c.createOscillator(), og = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(mtof(deck.G.low + 36), t); o.frequency.exponentialRampToValueAtTime(mtof(deck.G.low + 60), t + d);
  og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(v * 0.3, t + d); og.gain.linearRampToValueAtTime(0.0001, t + d + 0.05);
  o.connect(og); og.connect(D.drum);
  const rs = sendNode(c, og, D.revIn, 0.4);
  o.onended = () => { try { og.disconnect(); rs.disconnect(); } catch (e) {} };
  o.start(t); o.stop(t + d + 0.1);
}

function downliftDeck(deck, t, d) {
  const c = deck.ac, D = deck.N;
  const n = noiseNode(c, D.noiseBuf, t, d + 0.1), f = filt(c, 'lowpass', 9000, 1), g = c.createGain();
  f.frequency.setValueAtTime(9000, t); f.frequency.exponentialRampToValueAtTime(200, t + d);
  g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  n.connect(f); f.connect(g); g.connect(D.drum);
  const rs = sendNode(c, g, D.revIn, 0.3);
  n.onended = () => { try { g.disconnect(); rs.disconnect(); } catch (e) {} };
}

function impactDeck(deck, t) {
  const c = deck.ac, D = deck.N;
  const o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(deck.G.kickHz * 3, t); o.frequency.exponentialRampToValueAtTime(deck.G.kickHz * 0.75, t + 0.5);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
  o.connect(g); g.connect(D.drum);
  attachCleanup(o, g);
  o.start(t); o.stop(t + 1.4);
}

function onBarDeck(deck, t0) {
  if (deck.arrBar + 1 >= deck.plan.length) {
    deck.ended = true;
    deck.live = EMPTY;
    return;
  }
  deck.arrBar++;
  const pb = deck.plan[deck.arrBar], bd = deck.stepDur * 16;
  deck.live = renderBar(deck.ctx.pat, deck.G, pb, deck.arrBar);
  deck.live.thr = pb.fill === 2;
  deck.N.mlp.frequency.setValueAtTime(pb.lp[0], t0);
  if (pb.lp[1] !== pb.lp[0]) deck.N.mlp.frequency.exponentialRampToValueAtTime(pb.lp[1], t0 + bd - 0.005);
  deck.N.dhp.frequency.setValueAtTime(pb.hp[0], t0);
  if (pb.hp[1] !== pb.hp[0]) deck.N.dhp.frequency.exponentialRampToValueAtTime(pb.hp[1], t0 + bd - 0.005);
  if (deck.G.plan === 'lofi' || deck.G.plan === 'ambient') return;
  if (pb.first) {
    if (pb.drop) { impactDeck(deck, t0); crashDeck(deck, t0, 0.2); }
    else if (pb.n === 'Break') { downliftDeck(deck, t0, bd * 2); crashDeck(deck, t0, 0.12); }
    else if (pb.n === 'Groove' || pb.n === 'Outro') crashDeck(deck, t0, 0.12);
  }
  if (pb.build && pb.e === 3) riserDeck(deck, t0, bd * 4 - deck.stepDur * 4);
  if (pb.pre) riserDeck(deck, t0, bd, 0.12);
}

function schedDeck(deck, s, t0) {
  if (s === 0) onBarDeck(deck, t0);
  if (deck.ended) return;
  const L = deck.live, dG = deck.G, sd = deck.stepDur;
  const t = t0 + (s % 2 ? dG.swing * sd : 0), v = L.v, now = deck.ac.currentTime, I = dG.inst;
  if (s >= L.gapFrom) return;
  if (v.kick && v.kick[s]) pKickDeck(deck, t, v.kick[s]);
  if (v.clap && v.clap[s]) {
    const tc = Math.max(now, t + dG.feel.clap);
    if (L.roll) pDrumDeck(deck, 'clap', 'Snare', tc, v.clap[s] * 0.9, 0, 1 + 0.6 * (L.rp + s / 64), null, null);
    else pDrumDeck(deck, 'clap', I.clap, tc, v.clap[s], 0, 1, L.thr && s >= 12 ? 0.7 : null, 'clap');
  }
  if (v.ohat && v.ohat[s]) pDrumDeck(deck, 'ohat', I.ohat, t + dG.feel.hat, 1, 0.2, 1, null, 'ohat');
  if (v.hat && v.hat[s]) pDrumDeck(deck, 'hat', I.hat, t + dG.feel.hat, v.hat[s] * (0.92 + Math.random() * 0.16), s % 4 === 2 ? 0.22 : -0.14, 1, null, 'hat');
  if (v.perc && v.perc[s]) pPercDeck(deck, t + dG.feel.perc, v.perc[s] * (0.9 + Math.random() * 0.1), L.pd[s]);
  if (L.ride && L.ride[s]) {
    const rv = 0.5 * LEVEL.ohat * trim('ohat', 'Ride') * L.ride[s];
    if (!playCachedDrum(deck, 'ride', t + dG.feel.hat, rv, deck.N.dhp, 0.3, 0)) {
      drumRaw(deck.ac, deck.N.noiseBuf, deck.N.metalBuf, deck.N.revIn, t + dG.feel.hat, rv, KIT.ohat.Ride.p, deck.N.dhp, 0.3, 1, 0);
    }
  }
  const pr = deck.ctx.pat.chords || HOME, rt = pr.roots[L.bi];
  const sw = deck.arrBar >= 0 ? ((deck.arrBar % 8) + s / 16) / 8 : 0.35;
  if (L.bass && L.bass[s] >= 0) {
    let k = 1; while (k < 4 && L.bass[(s + k) % 16] < 0) k++;
    pToneDeck(deck, 'bass', t + dG.feel.bass, bassMidi(rt, L.bass[s], dG), Math.min(k, dG.bassGate) * sd * 0.92, L.bass[s] === 2 ? 1.2 : 1, sw, deck.N.bassSh);
  }
  if (L.chordHit && L.chordHit[s]) {
    let k = 1; while (s + k < L.gapFrom && !L.chordHit[s + k]) k++;
    const vv = voicing(rt, pr.inv[L.bi], dG), P = SYN.chords[I.chords];
    vv.forEach((m, ix) => pToneDeck(deck, 'chords', t + ix * (dG.strum || 0), m, k * sd * (P.len || 0.5), 1 / Math.sqrt(vv.length), sw));
  }
  if (L.pad && L.pad[s] && (s === 0 || !L.pad[s - 1])) {
    let k = 1; while (s + k < L.gapFrom && L.pad[s + k]) k++;
    const b0 = bassMidi(rt, 0, dG), vv = SYN.pad[I.pad].low ? [b0 + 12, b0 + 19] : voicing(rt, pr.inv[L.bi], dG);
    for (const m of vv) pToneDeck(deck, 'pad', t, m, k * sd * 0.97, 1 / Math.sqrt(vv.length), sw);
  }
  if (L.arp && L.arp[s] >= 0) pToneDeck(deck, 'arp', t, arpNote(rt, L.arp[s], dG), sd * 0.9, 1, sw);
  if (L.lead && L.lead[s] >= 0) {
    let k = 1; while (s + k < 16 && L.lead[s + k] < 0) k++;
    const m = dG.leadBase + semi(L.lead[s], dG), d = Math.min(k, 8) * sd * 0.95, lv = dG.riff ? 0.8 : 1;
    pToneDeck(deck, 'lead', t, m, d, lv, sw);
    if (L.oct) pToneDeck(deck, 'lead', t, m + 12, d, lv * 0.34, sw);
  }
}

// ---------- Off-thread Web Worker Composition (with sync fallback) ----------
let composerWorker = null;
let workerFailed = false;
const workerCallbacks = new Map();

function composeSync(want, fixedSeed) {
  const seed = (fixedSeed && Number.isFinite(+fixedSeed)) ? (+fixedSeed | 0) : (((Math.random() * 90000) | 0) + 1000);
  const run = runAll(seed, want);
  run.ctx.pass = 2;
  const fullPlan = makePlan(run.G);
  const fam = run.G.fam || (STYLES.find(s => s.name === run.G.style)?.fam) || 'House';
  const sd = 60 / run.G.bpm / 4;
  const bd = sd * 16;
  return {
    G: run.G,
    ctx: run.ctx,
    plan: fullPlan,
    stepDur: sd,
    barDur: bd,
    dur: fullPlan.length * bd,
    sections: fullPlan.map(p => p.n),
    info: { fam, style: run.G.style, key: run.G.keyName, bpm: run.G.bpm, seed: run.G.seed }
  };
}

function getComposerWorker() {
  if (workerFailed) return null;
  if (composerWorker) return composerWorker;
  try {
    if (typeof Worker === 'undefined') { workerFailed = true; return null; }
    if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
      workerFailed = true;
      return null;
    }
    composerWorker = new Worker('js/composer-worker.js');
    composerWorker.onmessage = e => {
      const { ok, token, composed, error } = e.data || {};
      const cb = workerCallbacks.get(token);
      if (!cb) return;
      workerCallbacks.delete(token);
      if (ok) cb.resolve(composed);
      else cb.reject(new Error(error || 'Worker composition failed'));
    };
    composerWorker.onerror = () => {
      workerFailed = true;
      composerWorker = null;
      workerCallbacks.forEach(cb => cb.fallback());
      workerCallbacks.clear();
    };
    return composerWorker;
  } catch (e) {
    workerFailed = true;
    return null;
  }
}

function composeTrackAsync(want, fixedSeed) {
  const seed = (fixedSeed && Number.isFinite(+fixedSeed)) ? (+fixedSeed | 0) : (((Math.random() * 90000) | 0) + 1000);
  const w = getComposerWorker();
  if (!w) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try { resolve(composeSync(want, seed)); }
        catch (err) { reject(err); }
      }, 0);
    });
  }
  const token = 'cmp_' + Date.now() + '_' + Math.random().toString(36).slice(2);
  return new Promise((resolve, reject) => {
    workerCallbacks.set(token, {
      resolve,
      reject,
      fallback: () => {
        try { resolve(composeSync(want, seed)); }
        catch (err) { reject(err); }
      }
    });
    w.postMessage({ seed, want, token });
  });
}

// ---------- Dual-Deck Lifecycle ----------
const sleep = ms => new Promise(r => setTimeout(r, ms));

function destroyDeck(deck) {
  if (!deck || deck._destroyed) return;
  deck._destroyed = true;
  deck.active = false;
  deck.ended = true;
  if (deck.lofiOscs) {
    deck.lofiOscs.forEach(o => { try { o.stop(); o.disconnect(); } catch (e) {} });
    deck.lofiOscs = [];
  }
  if (deck.lofiCrackle) {
    try { deck.lofiCrackle.stop(); deck.lofiCrackle.disconnect(); } catch (e) {}
    deck.lofiCrackle = null;
  }
  if (deck.N && deck.N._disconnectAll) deck.N._disconnectAll();
  if (deck.deckGain) { try { deck.deckGain.disconnect(); } catch (e) {} }
  deck.drumCache = null;
  LIVE.decks = LIVE.decks.filter(d => d !== deck);
}

function destroyAllDecks() {
  LIVE.decks.slice().forEach(destroyDeck);
  LIVE.decks = [];
  LIVE.activeDeck = null;
  LIVE.on = false;
  LIVE.ended = true;
}

function launchLiveDeck(composed, when, fadeIn) {
  const p = st.pc;
  const startAt = Math.max(p.currentTime + 0.02, when || (p.currentTime + 0.02));
  const deckGain = gain(p, fadeIn ? 0 : 1);
  if (fadeIn) {
    deckGain.gain.setValueAtTime(0, startAt);
    deckGain.gain.linearRampToValueAtTime(1, startAt + 0.5);
  } else {
    deckGain.gain.setValueAtTime(1, startAt);
  }
  deckGain.connect(st.mainGain);

  const deckN = buildAudioGraph(p, null);
  const lofiOscs = [];
  let lofiCrackle = null;
  let tail = deckN.out;

  if (composed.info.fam === 'Lo-fi') {
    const dl = p.createDelay(0.05);
    dl.delayTime.value = 0.003;
    [[0.3 + Math.random() * 0.3, 0.0011], [4.5 + Math.random() * 2, 0.00004]].forEach(a => {
      const o = p.createOscillator(), g = gain(p, a[1]);
      o.frequency.value = a[0]; o.connect(g); g.connect(dl.delayTime); o.start(startAt);
      lofiOscs.push(o);
    });
    const sh = p.createWaveShaper(); sh.curve = tanhCurve(1.35);
    chain(tail, dl, filt(p, 'lowpass', 4300, 0.7), filt(p, 'lowpass', 4300, 0.7), sh);
    tail = sh;
    const cs = p.createBufferSource();
    cs.buffer = deckN.crackleBuf; cs.loop = true; cs.connect(deckGain); cs.start(startAt);
    lofiCrackle = cs;
  }
  tail.connect(deckGain);

  const deck = {
    isLive: true,
    active: true,
    ended: false,
    done: false,
    cut: null,
    ac: p,
    N: deckN,
    deckGain,
    gain: deckGain,
    lofiOscs,
    lofiCrackle,
    G: composed.G,
    ctx: composed.ctx,
    plan: composed.plan,
    info: composed.info,
    stepDur: composed.stepDur,
    barDur: composed.barDur,
    dur: composed.dur,
    sections: composed.sections,
    start: startAt,
    nextT: startAt,
    arrBar: -1,
    step: 0,
    gbar: 0,
    liveBar: EMPTY,
    live: EMPTY,
    drumCache: {}
  };
  // Keep deck.live as boolean-truthy flag for UI/tests? Use deck.isLive = true and deck.live = EMPTY for bar state
  deck.isLive = true;

  syncDeckDelayTempo(deck);
  buildDrumCache(deck);

  // Sync legacy global pointers for diagnostics & tests
  G = deck.G;
  ctx = deck.ctx;
  plan = deck.plan;
  stepDur = deck.stepDur;
  ac = p;
  N = deckN;
  SR = p.sampleRate || 44100;

  LIVE.decks.push(deck);
  LIVE.activeDeck = deck;
  LIVE.on = true;
  LIVE.ended = false;
  st.liveGain = deckGain;

  liveTick();
  if (!st.ltimer) {
    st.ltimer = setInterval(liveTick, LIVE_TICK_MS);
  }
  return deck;
}

function fadeOutDeck(deck, fadeDur) {
  if (!deck || deck._fadingOut || deck._destroyed) return;
  deck._fadingOut = true;
  const fd = fadeDur != null ? fadeDur : FADE;
  const now = deck.ac ? deck.ac.currentTime : 0;
  deck.ended = true;
  deck.cut = now + fd;
  if (deck.deckGain) {
    try {
      deck.deckGain.gain.cancelScheduledValues(now);
      deck.deckGain.gain.setValueAtTime(deck.deckGain.gain.value, now);
      deck.deckGain.gain.linearRampToValueAtTime(0, now + fd);
    } catch (e) {}
  }
  setTimeout(() => destroyDeck(deck), Math.round((fd + 0.15) * 1000));
}

function startLive(fixedSeed) {
  const composed = composeSync(st.want, fixedSeed);
  const deck = launchLiveDeck(composed, st.pc.currentTime + 0.02, false);
  st.cur = deck;
  st.liveT = deck;
  announce(deck);
  const sect = $('sect');
  if (sect) sect.textContent = deck.sections[0] || '';
}

function liveTick() {
  if (!LIVE.on || !st.on || !st.pc || st.paused) return;
  const now = st.pc.currentTime;
  const lim = now + LIVE_LOOKAHEAD;
  for (let i = 0; i < LIVE.decks.length; i++) {
    const deck = LIVE.decks[i];
    if (!deck.active || deck.ended) continue;
    if (deck.nextT < now - 0.5) deck.nextT = now + 0.02;
    while (deck.nextT < lim && !deck.ended) {
      schedDeck(deck, deck.step, deck.nextT);
      deck.nextT += deck.stepDur;
      deck.step = (deck.step + 1) % 16;
      if (deck.step === 0) deck.gbar++;
    }
  }
}

// Legacy alias kept for compatibility with external tools/tests
function makeTrack(want, maxBars, fixedSeed) {
  return composeTrackAsync(want, fixedSeed).then(composed => {
    if (maxBars && maxBars > 0 && maxBars < composed.plan.length) {
      composed.plan = composed.plan.slice(0, maxBars);
      composed.dur = composed.plan.length * composed.barDur;
      composed.sections = composed.plan.map(p => p.n);
    }
    return composed;
  });
}
