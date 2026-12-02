/**
 * Algo Radio - Application State, Dual-Deck Live Transport & Optional MediaRecorder
 */
const PREFS_KEY = 'algoRadioPrefs_v2';

// ---- global radio state ----
const st = {
  on: false,
  paused: false,
  busy: false,
  want: 'Classic house',
  cur: null,
  next: null,       // Pre-composed lightweight track plan from Web Worker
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

// ---- Optional Native MediaRecorder (Zero Main-Thread Overhead, Off by Default) ----
const rec = {
  active: false,
  dest: null,
  recorder: null,
  chunks: [],
  bytes: 0,
  startedAt: 0,
  blobUrl: null,
  mime: 'audio/webm'
};

function pickRecorderMime() {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return '';
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  for (const m of candidates) {
    try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) {}
  }
  return '';
}

function updateRecUI() {
  const recElem = $('rec');
  const dot = $('rec-dot');
  const btn = $('rec-toggle');
  if (rec.active) {
    const sec = Math.max(0, (Date.now() - rec.startedAt) / 1000);
    const kb = Math.round(rec.bytes / 1024);
    const sz = kb > 1024 ? (kb / 1024).toFixed(1) + ' MB' : kb + ' KB';
    if (recElem) recElem.textContent = 'Recording: ' + fmt(sec) + ' · ' + sz;
    if (dot) { dot.classList.remove('bg-slate-400', 'dark:bg-white/30'); dot.classList.add('bg-rose-500', 'animate-pulse'); }
    if (btn) btn.textContent = 'Stop Rec';
  } else {
    if (recElem) recElem.textContent = rec.bytes > 0 ? 'Recording ready (' + (rec.bytes > 1048576 ? (rec.bytes / 1048576).toFixed(1) + ' MB' : Math.round(rec.bytes / 1024) + ' KB') + ')' : 'Recorder: Off';
    if (dot) { dot.classList.remove('bg-rose-500', 'animate-pulse'); dot.classList.add('bg-slate-400', 'dark:bg-white/30'); }
    if (btn) btn.textContent = 'Record';
  }
}

function resetRecordingState() {
  stopRecording(true);
  rec.chunks = [];
  rec.bytes = 0;
  if (rec.blobUrl && typeof URL !== 'undefined' && URL.revokeObjectURL) {
    try { URL.revokeObjectURL(rec.blobUrl); } catch (e) {}
  }
  rec.blobUrl = null;
  const endCard = $('end');
  if (endCard) endCard.classList.add('hidden');
  updateRecUI();
}

function startRecording() {
  if (rec.active || !st.on || !st.pc || !st.mainGain) return;
  if (typeof MediaRecorder === 'undefined' || typeof st.pc.createMediaStreamDestination !== 'function') {
    showToast('Recording not supported in this browser');
    return;
  }
  try {
    if (rec.blobUrl && typeof URL !== 'undefined' && URL.revokeObjectURL) {
      try { URL.revokeObjectURL(rec.blobUrl); } catch (e) {}
      rec.blobUrl = null;
    }
    const endCard = $('end');
    if (endCard) endCard.classList.add('hidden');

    rec.dest = st.pc.createMediaStreamDestination();
    st.mainGain.connect(rec.dest);
    const mime = pickRecorderMime();
    rec.mime = mime || 'audio/webm';
    rec.chunks = [];
    rec.bytes = 0;
    rec.startedAt = Date.now();

    const opts = mime ? { mimeType: mime } : undefined;
    rec.recorder = new MediaRecorder(rec.dest.stream, opts);
    rec.recorder.ondataavailable = e => {
      if (e.data && e.data.size > 0) {
        rec.chunks.push(e.data);
        rec.bytes += e.data.size;
      }
    };
    rec.recorder.onstop = () => {
      if (rec.chunks.length > 0 && typeof Blob !== 'undefined') {
        const blob = new Blob(rec.chunks, { type: rec.mime });
        rec.bytes = blob.size;
        const ext = rec.mime.includes('mp4') ? 'm4a' : (rec.mime.includes('ogg') ? 'ogg' : 'webm');
        const url = URL.createObjectURL(blob);
        rec.blobUrl = url;
        const ec = $('end');
        if (ec) ec.classList.remove('hidden');
        const dl = $('dl');
        if (dl) {
          dl.href = url;
          dl.download = 'AlgoRadio_Session_' + (new Date().toISOString().slice(0, 10)) + '.' + ext;
          dl.textContent = 'Download (' + (blob.size > 1048576 ? (blob.size / 1048576).toFixed(1) + ' MB' : Math.round(blob.size / 1024) + ' KB') + ')';
        }
      }
      updateRecUI();
    };
    rec.recorder.start(1000);
    rec.active = true;
    updateRecUI();
    showToast('Recording started');
  } catch (e) {
    console.error('MediaRecorder start failed:', e);
    showToast('Could not start recording');
  }
}

function stopRecording(silent) {
  if (!rec.active) return;
  rec.active = false;
  try {
    if (rec.recorder && rec.recorder.state !== 'inactive') rec.recorder.stop();
  } catch (e) {}
  if (rec.dest && st.mainGain) {
    try { st.mainGain.disconnect(rec.dest); } catch (e) {}
  }
  rec.dest = null;
  rec.recorder = null;
  updateRecUI();
  if (!silent) showToast('Recording stopped — ready to download');
}

function toggleRecording() {
  if (rec.active) stopRecording(false);
  else startRecording();
}

// ---- History & Announcements ----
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
  appendHistoryRow(c, played);
}

function cancelQueuedNext() {
  st.next = null;
}

// ---- Dual-Deck Queue & Pump (Background Web Worker Composition) ----
function pump(fixedSeed) {
  if (!st.on || st.busy || st.next) return;
  st.busy = true;
  const token = st.genToken;
  const want = st.want;

  composeTrackAsync(want, fixedSeed).then(composed => {
    if (!st.on || token !== st.genToken) return;
    st.busy = false;
    st.errs = 0;
    st.next = composed;
    const nextElem = $('next');
    if (nextElem) nextElem.textContent = 'Next track ready (' + composed.info.style + ')';
  }).catch(e => {
    if (token === st.genToken) st.busy = false;
    console.error('Track composition error:', e);
    if (st.on && ++st.errs >= 3) {
      msg('Generation failed: ' + (e && e.message || e));
      stopRadio(false);
    }
  });
}

function transitionToComposed(composed, fadeIn) {
  if (!st.on || !st.pc || !composed) return null;
  const prev = st.cur;
  if (prev) {
    fadeOutDeck(prev, FADE);
    endTrack(prev);
  }
  const now = st.pc.currentTime;
  const deck = launchLiveDeck(composed, now + 0.05, fadeIn !== false);
  st.cur = deck;
  st.liveT = deck;
  st.n++;
  announce(deck);
  return deck;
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
  composeTrackAsync(style, seed).then(composed => {
    if (!st.on || token !== st.genToken) return;
    st.busy = false;
    st.errs = 0;
    transitionToComposed(composed, true);
    pump();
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
  if (typeof applyFamilyAccent === 'function') applyFamilyAccent(fam);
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
  const c = st.cur;

  if (rec.active) updateRecUI();

  if (c) {
    const endAt = c.cut != null ? c.cut : (c.start + c.dur);
    const el = Math.max(0, Math.min(now - c.start, c.dur));
    const prog = $('prog');
    if (prog) prog.style.transform = 'scaleX(' + (c.dur > 0 ? Math.max(0, Math.min(1, el / c.dur)) : 0) + ')';
    const sect = $('sect');
    if (sect) sect.textContent = c.sections[Math.min(c.sections.length - 1, Math.floor(el / c.barDur))] || 'Playing';
    const time = $('time');
    if (time) time.textContent = fmt(el) + ' / ' + fmt(c.dur);

    // Seamless Dual-Deck crossfade when current track reaches its natural end
    if (!c._fadingOut && (now >= endAt - FADE || c.ended)) {
      if (st.next) {
        const queued = st.next;
        st.next = null;
        transitionToComposed(queued, true);
        pump();
      } else if (!st.busy) {
        pump();
      }
    }
  }

  const nextElem = $('next');
  if (nextElem) {
    nextElem.textContent = st.next
      ? 'Next track ready (' + st.next.info.style + ')'
      : (st.busy ? 'Composing next track…' : 'Live streaming');
  }

  // Pre-compose next track in background Web Worker (~20ms, 0 audio RAM)
  if (!st.busy && !st.next && c && (now - c.start > 2)) {
    pump();
  }
}

function skip() {
  const c = st.cur;
  if (!st.on || !c || c._fadingOut) return;

  if (st.next) {
    const queued = st.next;
    st.next = null;
    transitionToComposed(queued, true);
    showToast('Skipping to ' + queued.info.style + '…');
    pump();
  } else {
    showToast('Skipping to next track…');
    const composed = composeSync(st.want, null);
    transitionToComposed(composed, true);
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
  if (label) label.textContent = playing ? 'Pause' : 'Resume';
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
  if (switchBtn) switchBtn.textContent = 'Stations';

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
  st.ptimer = setInterval(loop, 120);
}

function stopRadio(manual) {
  if (!st.on) return;
  st.on = false;
  st.paused = false;
  st.genToken++;

  if (rec.active) stopRecording(true);

  clearInterval(st.ltimer);
  st.ltimer = null;
  clearInterval(st.ptimer);
  st.ptimer = null;
  stopVisualizer();

  updatePlayState(false);

  if (st.cur && !st.cur.done) {
    endTrack(st.cur);
  }
  destroyAllDecks();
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
window.toggleRecording = toggleRecording;

window.addEventListener('beforeunload', e => {
  if (rec.active) {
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
