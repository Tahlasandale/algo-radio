/**
 * Algo Radio - Application State, Playback Loop, Queue & Transport (Optimized P0+P2)
 */
const PREFS_KEY = 'algoRadioPrefs_v2';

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
  mainGain: null,
  analyser: null,
  liveGain: null,
  noiseGain: null,
  noise: null,
  ltimer: null,
  ptimer: null,
  errs: 0,
  n: 0,
  t0: 0,
  nzType: 'off',
  masterVol: 0.85,
  noiseVol: 0.35,
  genToken: 0,
  wakeLock: null,
  mutePrev: null,
  pendingSeed: null
};

// ---- preferences & deep-link persistence ----
function savePrefs() {
  try {
    if (typeof localStorage === 'undefined') return;
    const payload = {
      want: st.want,
      family: typeof currentSelectedFamily !== 'undefined' ? currentSelectedFamily : 'House',
      masterVol: st.masterVol,
      noiseVol: st.noiseVol,
      ambient: typeof getActiveAmbientState === 'function' ? getActiveAmbientState() : {}
    };
    localStorage.setItem(PREFS_KEY, JSON.stringify(payload));
  } catch (e) {}
}

function loadPrefs() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

// ---- recording & encoding ----
let mp3 = null, parts = [], wav = [], carry = null, encQ = Promise.resolve(), recSec = 0, recBytes = 0, useWav = false;

function resetRecordingState() {
  mp3 = null;
  parts = [];
  wav = [];
  carry = null;
  encQ = Promise.resolve();
  recSec = 0;
  recBytes = 0;
  useWav = false;
  const recElem = $('rec');
  if (recElem) recElem.textContent = 'Live recording: 0:00 · 0 KB';
  const endCard = $('end');
  if (endCard) endCard.classList.add('hidden');
}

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
  if (natural && buf.length > n) {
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

function appendHistoryRow(c, played) {
  const log = $('log');
  if (!log || !c || !c.info) return;
  const empty = $('log-empty');
  if (empty) empty.remove();

  const row = document.createElement('div');
  row.className = 'flex items-center justify-between gap-2 py-2 text-xs border-b border-slate-900/5 dark:border-white/5 last:border-0';
  const fam = c.info.fam || 'House';
  const meta = FAMILY_META[fam] || FAMILY_META['House'];

  const left = document.createElement('div');
  left.className = 'flex items-center gap-2 min-w-0';
  left.innerHTML = `
    <span class="w-1.5 h-1.5 rounded-full flex-shrink-0" style="background-color: ${meta.color}"></span>
    <span class="font-medium text-slate-800 dark:text-white/90 truncate">${c.info.style}</span>
    <span class="text-slate-500 dark:text-white/50 font-mono truncate">${c.info.key} · ${c.info.bpm} BPM · #${c.info.seed}</span>
  `;

  const right = document.createElement('div');
  right.className = 'flex items-center gap-1.5 flex-shrink-0';

  const replayBtn = document.createElement('button');
  replayBtn.type = 'button';
  replayBtn.className = 'px-2 py-0.5 rounded-lg bg-slate-900/5 hover:bg-slate-900/10 dark:bg-white/10 dark:hover:bg-white/20 text-[11px] font-medium text-slate-700 dark:text-white/80 cursor-pointer';
  replayBtn.textContent = 'Replay';
  replayBtn.onclick = () => replaySeed(c.info.style, c.info.seed);

  const shareBtn = document.createElement('button');
  shareBtn.type = 'button';
  shareBtn.className = 'px-2 py-0.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-[11px] font-mono text-sky-600 dark:text-sky-400 cursor-pointer';
  shareBtn.textContent = '↗';
  shareBtn.title = 'Share seed link';
  shareBtn.onclick = () => copyShareLink(c.info.style, c.info.seed);

  const durSpan = document.createElement('span');
  durSpan.className = 'text-slate-400 dark:text-white/40 tabular-nums font-mono pl-1';
  durSpan.textContent = fmt(played);

  right.append(replayBtn, shareBtn, durSpan);
  row.append(left, right);
  log.prepend(row);
}

function endTrack(c) {
  if (!c || c.done) return;
  c.done = true;
  const p = st.pc, now = p ? p.currentTime : 0;
  const played = c.cut != null ? Math.max(0, c.cut - c.start) : Math.min(c.dur, Math.max(0, now - c.start));
  const natural = c.cut == null && played >= c.dur - 0.2;

  if (c.live) {
    c.played = played;
    c.pend = true;
    c.capEnd = c.cut != null ? c.cut : (c.start + c.dur);
    if (p && now >= c.capEnd) finalizeLive(c);
  } else {
    encQ = encQ.then(() => encodeTrack(c, played, natural)).catch(console.error);
  }

  appendHistoryRow(c, played);
}

function cancelQueuedNext() {
  if (st.next) {
    try { if (st.next.src) st.next.src.stop(); } catch (e) {}
    try { if (st.next.gain) st.next.gain.disconnect(); } catch (e) {}
    st.next = null;
  }
}

function pump(fixedSeed) {
  if (!st.on || st.busy || st.next) return;
  st.busy = true;
  const token = st.genToken;
  const want = st.want;
  if (!st.cur) {
    const np = $('np');
    if (np) np.textContent = 'Tuning in…';
  }

  makeTrack(want, null, fixedSeed).then(T => {
    if (!st.on || token !== st.genToken) return;
    st.busy = false;
    st.errs = 0;
    const now = st.pc.currentTime, c = st.cur;
    const free = c ? (c.cut != null ? Math.max(now + 0.08, c.cut - 0.5) : c.start + c.dur) : now + 0.15;
    const when = Math.max(now + 0.08, free);
    T.sk = !!(c && c.cut != null);
    schedule(T, when, T.sk);
    st.next = T;
    const nextElem = $('next');
    if (!c && nextElem) nextElem.textContent = 'Next track is ready.';
  }).catch(e => {
    if (token === st.genToken) st.busy = false;
    console.error('Track generation error:', e);
    if (st.on && ++st.errs >= 3) {
      msg('Generation failed: ' + (e && e.message || e));
      stopRadio(false);
    }
  });
}

function requestStyleChange(newWant) {
  st.want = newWant;
  st.genToken++;
  st.busy = false;
  cancelQueuedNext();
  savePrefs();

  const activeStyle = st.cur && st.cur.info ? st.cur.info.style : newWant;
  const fam = newWant.startsWith('fam:')
    ? newWant.slice(4)
    : (STYLES.find(s => s.name === newWant)?.fam || currentSelectedFamily || 'House');

  if (typeof updateLiveStylePills === 'function') updateLiveStylePills(fam, activeStyle);
  if (st.on) pump();
  showToast('Next track queued: ' + (newWant.startsWith('fam:') ? 'Auto-Mix ' + fam : newWant));
}

function replaySeed(style, seed) {
  const s = STYLES.find(x => x.name === style);
  if (s) currentSelectedFamily = s.fam;
  st.want = style;
  st.genToken++;
  st.busy = false;
  savePrefs();

  if (!st.on) {
    start(seed);
    return;
  }

  cancelQueuedNext();
  showToast('Loading ' + style + ' #' + seed + '…');
  if (typeof updateLiveStylePills === 'function') updateLiveStylePills(currentSelectedFamily, style);

  const token = st.genToken;
  st.busy = true;
  makeTrack(style, null, seed).then(T => {
    if (!st.on || token !== st.genToken) return;
    st.busy = false;
    st.errs = 0;
    const now = st.pc.currentTime;
    const c = st.cur;
    if (c && c.cut == null) {
      const g = c.live ? st.liveGain : c.gain;
      if (g) {
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(g.gain.value, now);
        g.gain.linearRampToValueAtTime(0, now + FADE);
      }
      if (c.live) LIVE.ended = true;
      else try { c.src.stop(now + FADE); } catch (e) {}
      c.cut = now + FADE;
    }
    T.sk = true;
    schedule(T, now + 0.08, true);
    st.next = T;
  }).catch(err => {
    if (token === st.genToken) st.busy = false;
    console.error('Replay seed failed:', err);
    showToast('Replay failed');
  });
}

function announce(T) {
  const i = T.info;
  const fam = i.fam || STYLES.find(s => s.name === i.style)?.fam || 'House';

  const np = $('np');
  if (np) np.textContent = i.style;
  const meta = $('meta');
  if (meta) meta.textContent = fam + ' · ' + i.key + ' · ' + i.bpm + ' BPM';
  const seedBadge = $('seed-badge');
  if (seedBadge) seedBadge.textContent = '#' + i.seed;

  updateVinylArtwork(fam);
  updateLiveStylePills(fam, i.style);

  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    try {
      const art = FAMILY_META[fam] || FAMILY_META['House'];
      navigator.mediaSession.metadata = new MediaMetadata({
        title: i.style + ' (' + i.key + ')',
        artist: 'Algo Radio · ' + fam,
        album: 'Generative Radio #' + i.seed,
        artwork: [{ src: art.cover, sizes: '600x600', type: 'image/jpeg' }]
      });
    } catch (e) {}
  }
}

function loop() {
  if (!st.on || !st.pc) return;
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
    nextElem.textContent = st.next ? 'Next track is ready (' + st.next.info.style + ').' : (st.busy ? 'Composing next track…' : 'Playing live stream');
  }

  if (!st.busy && !st.next && (!c || c.cut != null || !c.live || phase === 'play' || (now - c.start > 6))) {
    pump();
  }
}

function skip() {
  const c = st.cur;
  if (!st.on || !c || c.cut != null) return;
  const p = st.pc, now = p.currentTime, g = c.live ? st.liveGain : c.gain;
  if (g) {
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(g.gain.value, now);
    g.gain.linearRampToValueAtTime(0, now + FADE);
  }

  if (c.live) {
    LIVE.ended = true;
    c.pend = true;
    c.capEnd = now + FADE;
  } else {
    try { if (c.src) c.src.stop(now + FADE); } catch (e) {}
  }
  c.cut = now + FADE;

  // Immediate crossfade if st.next was already pre-rendered for later
  if (st.next && st.next.buf) {
    const queued = st.next;
    try { if (queued.src) queued.src.stop(); } catch (e) {}
    try { if (queued.gain) queued.gain.disconnect(); } catch (e) {}
    schedule(queued, now + 0.08, true);
    showToast('Skipping to ' + queued.info.style + '…');
  } else {
    showToast('Skipping to next track…');
    pump();
  }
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
  if (!st.on || !st.pc) return;
  if (st.paused) {
    st.pc.resume();
    st.paused = false;
    updatePlayState(true);
    startVisualizer();
    showToast('Stream resumed');
  } else {
    st.pc.suspend();
    st.paused = true;
    updatePlayState(false);
    stopVisualizer();
    showToast('Stream paused');
  }
}

function setupMediaSession() {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  const ms = navigator.mediaSession;
  if (typeof ms.setActionHandler !== 'function') return;
  try {
    ms.setActionHandler('play', () => { if (st.on && st.paused) togglePause(); else if (!st.on) start(); });
    ms.setActionHandler('pause', () => { if (st.on && !st.paused) togglePause(); });
    ms.setActionHandler('nexttrack', () => { if (st.on) skip(); });
    ms.setActionHandler('stop', () => { if (st.on) stopRadio(true); });
  } catch (e) {}
}

function start(fixedSeed) {
  if (st.on) stopRadio(false);

  $('setup').setAttribute('hidden', '');
  $('live').removeAttribute('hidden');
  msg('');
  const switchBtn = $('switch-station-btn');
  if (switchBtn) switchBtn.textContent = 'Change station ↺';

  resetRecordingState();

  const AC = window.AudioContext || window.webkitAudioContext;
  st.pc = new AC();
  st.mainGain = st.pc.createGain();
  st.mainGain.gain.value = st.masterVol;

  st.analyser = st.pc.createAnalyser();
  st.analyser.fftSize = 128;
  st.analyser.smoothingTimeConstant = 0.82;
  st.mainGain.connect(st.analyser);
  st.analyser.connect(st.pc.destination);

  st.noiseGain = st.pc.createGain();
  st.noiseGain.gain.value = st.noiseVol;
  st.noiseGain.connect(st.pc.destination);

  st.on = true;
  st.paused = false;
  st.busy = false;
  st.cur = null;
  st.next = null;
  st.liveT = null;
  st.errs = 0;
  st.n = 1;
  st.t0 = Date.now();
  st.genToken++;

  updatePlayState(true);
  setMasterVol(Math.round(st.masterVol * 100));
  if (typeof setAmbientMasterVol === 'function') setAmbientMasterVol(Math.round(st.noiseVol * 100));

  const np = $('np');
  if (np) np.textContent = st.want.startsWith('fam:') ? 'Auto-Mix ' + st.want.slice(4) : st.want;
  const time = $('time');
  if (time) time.textContent = '0:00';

  unlockIOS();

  try {
    if (typeof navigator !== 'undefined' && navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
      navigator.wakeLock.request('screen').then(wl => { st.wakeLock = wl; }).catch(() => {});
    }
  } catch (e) {}

  setupMediaSession();

  const seedToUse = fixedSeed || st.pendingSeed;
  st.pendingSeed = null;
  startLive(seedToUse);
  startVisualizer();

  clearInterval(st.ptimer);
  st.ptimer = setInterval(loop, 100);
}

function stopRadio(manual) {
  if (!st.on) return;
  st.on = false;
  st.paused = false;
  st.genToken++;
  LIVE.on = false;
  LIVE.ended = true;
  clearInterval(st.ltimer);
  clearInterval(st.ptimer);
  stopVisualizer();

  updatePlayState(false);

  // Finalize live Track 1 & current buffer before closing context
  if (st.liveT && !st.liveT.finalized) {
    st.liveT.played = st.pc ? Math.max(0, st.pc.currentTime - st.liveT.start) : 0;
    finalizeLive(st.liveT);
  }
  if (st.cur && !st.cur.live && !st.cur.done) {
    endTrack(st.cur);
  }
  cancelQueuedNext();
  st.cur = null;
  st.liveT = null;
  st.busy = false;

  if (st.wakeLock) {
    try { st.wakeLock.release(); } catch (e) {}
    st.wakeLock = null;
  }

  if (st.pc) {
    try { st.pc.close(); } catch (e) {}
    st.pc = null;
  }
  st.mainGain = null;
  st.analyser = null;
  st.noiseGain = null;

  if (manual) {
    $('setup').removeAttribute('hidden');
    $('live').setAttribute('hidden', '');
    const switchBtn = $('switch-station-btn');
    if (switchBtn) switchBtn.textContent = 'Change station ↺';
  }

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

function setMasterVol(val) {
  const num = Number(val);
  const clamped = Number.isFinite(num) ? Math.max(0, Math.min(100, num)) : Math.round(st.masterVol * 100);
  const v = clamped / 100;
  st.masterVol = v;
  if (st.mainGain) st.mainGain.gain.value = v;
  const slider = $('vol-slider');
  if (slider) slider.value = String(clamped);
  const label = $('vol-val');
  if (label) label.textContent = Math.round(clamped) + '%';
  savePrefs();
}

function setNoiseVol(val) {
  if (typeof setAmbientMasterVol === 'function') setAmbientMasterVol(val);
}

// Global functions for inline HTML handlers
window.start = start;
window.togglePause = togglePause;
window.skip = skip;
window.stopRadio = stopRadio;
window.toggleSetupView = toggleSetupView;
window.requestStyleChange = requestStyleChange;
window.replaySeed = replaySeed;
window.setMasterVol = setMasterVol;
window.setNoiseVol = setNoiseVol;

window.addEventListener('beforeunload', e => {
  if (st.on && recBytes > 0) {
    e.preventDefault();
    e.returnValue = '';
  }
});

// Keyboard controls
window.addEventListener('keydown', e => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
  if (e.code === 'Space') {
    if (st.on) {
      e.preventDefault();
      togglePause();
    }
  } else if (e.code === 'KeyN') {
    if (st.on) {
      e.preventDefault();
      skip();
    }
  } else if (e.code === 'KeyM') {
    e.preventDefault();
    if (st.masterVol > 0) {
      st.mutePrev = Math.round(st.masterVol * 100);
      window.setMasterVol(0);
      showToast('Muted');
    } else {
      window.setMasterVol(st.mutePrev || 85);
      showToast('Unmuted');
    }
  } else if (e.code === 'ArrowUp') {
    e.preventDefault();
    window.setMasterVol(Math.min(100, Math.round(st.masterVol * 100) + 5));
  } else if (e.code === 'ArrowDown') {
    e.preventDefault();
    window.setMasterVol(Math.max(0, Math.round(st.masterVol * 100) - 5));
  } else if (e.code === 'Escape') {
    if (st.on) toggleSetupView();
  }
});

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopVisualizer();
    else if (st.on && !st.paused) startVisualizer();
  });

  document.addEventListener('DOMContentLoaded', () => {
    const prefs = loadPrefs();
    let initialWant = 'Classic house';
    let initialFamily = 'House';

    if (prefs) {
      if (prefs.masterVol != null) st.masterVol = prefs.masterVol;
      if (prefs.noiseVol != null) st.noiseVol = prefs.noiseVol;
      if (prefs.family && FAMILY_META[prefs.family]) initialFamily = prefs.family;
      if (prefs.want) initialWant = prefs.want;
    }

    // Parse URL share params (?style=...&seed=...)
    try {
      const params = new URLSearchParams(window.location.search || '');
      const uStyle = params.get('style');
      const uSeed = params.get('seed');
      if (uStyle) {
        const match = STYLES.find(s => s.name === uStyle);
        if (match) {
          initialWant = match.name;
          initialFamily = match.fam;
        }
      }
      if (uSeed && /^\d+$/.test(uSeed)) {
        st.pendingSeed = Number(uSeed);
      }
    } catch (e) {}

    st.want = initialWant;
    currentSelectedFamily = initialFamily;

    initFamilyPills();
    initCustomStylePicker();
    initNoisePills();
    if (typeof initAmbientUI === 'function') initAmbientUI();

    renderStyleOptions(currentSelectedFamily);
    updateVinylArtwork(currentSelectedFamily);

    window.setMasterVol(Math.round(st.masterVol * 100));
    if (typeof setAmbientMasterVol === 'function') setAmbientMasterVol(Math.round(st.noiseVol * 100));
    if (prefs && prefs.ambient && typeof restoreAmbientState === 'function') {
      restoreAmbientState(prefs.ambient);
    }

    if (st.pendingSeed) {
      showToast('Loaded shared seed #' + st.pendingSeed + ' (' + st.want + '). Click Tune In to play!');
    }
  });
}
