/**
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
    row.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="w-1.5 h-1.5 rounded-full" style="background-color: ${meta.color}"></span>
        <span class="font-medium text-slate-800 dark:text-white/90">${c.info.style}</span>
        <span class="text-slate-500 dark:text-white/50 font-mono">${c.info.key} · ${c.info.bpm} BPM</span>
      </div>
      <span class="text-slate-400 dark:text-white/40 tabular-nums">${fmt(played)}</span>
    `;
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
