/**
 * Algo Radio - Liquid Glass UI Controller, Visualizer & Moodist Ambient UI
 */
const $ = id => document.getElementById(id);

let toastTimer = null;
function showToast(text, duration = 3000) {
  const toast = $('toast');
  const m = $('toast-msg');
  if (!toast || !m) return;
  m.textContent = text;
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
  if (!m) return;
  m.textContent = text || '';
  if (text) m.classList.remove('hidden');
  else m.classList.add('hidden');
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

// ---- Real-Time Audio Visualizer ----
let vizRaf = null;
let vizBins = null;

function stopVisualizer() {
  if (vizRaf != null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(vizRaf);
  }
  vizRaf = null;
}

function drawVisualizerFrame() {
  vizRaf = null;
  if (!st.on || st.paused || !st.analyser || (typeof document !== 'undefined' && document.hidden)) return;
  const canvas = $('visualizer');
  if (!canvas || typeof canvas.getContext !== 'function') return;
  const g2 = canvas.getContext('2d');
  if (!g2) return;

  const w = canvas.width || 600;
  const h = canvas.height || 44;
  if (!vizBins || vizBins.length !== st.analyser.frequencyBinCount) {
    vizBins = new Uint8Array(st.analyser.frequencyBinCount || 64);
  }
  st.analyser.getByteFrequencyData(vizBins);

  g2.clearRect(0, 0, w, h);
  const fam = (st.cur && st.cur.info && st.cur.info.fam) || currentSelectedFamily || 'House';
  const color = (FAMILY_META[fam] && FAMILY_META[fam].color) || '#38bdf8';

  const bars = Math.min(40, vizBins.length);
  const gap = 3;
  const bw = Math.max(2, (w - gap * (bars - 1)) / bars);
  g2.fillStyle = color;

  for (let i = 0; i < bars; i++) {
    const val = vizBins[i] / 255;
    const bh = Math.max(3, val * (h - 6));
    const x = i * (bw + gap);
    const y = (h - bh) / 2;
    g2.globalAlpha = 0.28 + val * 0.65;
    g2.beginPath();
    if (typeof g2.roundRect === 'function') g2.roundRect(x, y, bw, bh, Math.min(bw / 2, 3));
    else g2.rect(x, y, bw, bh);
    g2.fill();
  }
  g2.globalAlpha = 1;

  if (typeof requestAnimationFrame === 'function') {
    vizRaf = requestAnimationFrame(drawVisualizerFrame);
  }
}

function startVisualizer() {
  stopVisualizer();
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    } catch (e) {}
  }
  if (!st.on || st.paused || !st.analyser) return;
  if (typeof requestAnimationFrame === 'function') {
    vizRaf = requestAnimationFrame(drawVisualizerFrame);
  }
}

// ---- Dynamic Live Style Variation Pills ----
function updateLiveStylePills(fam, activeName) {
  const container = $('live-style-pills');
  if (!container) return;
  container.innerHTML = '';

  const currentFam = fam || (st.cur && st.cur.info && st.cur.info.fam) || STYLES.find(s => s.name === activeName)?.fam || 'House';
  const matching = STYLES.filter(s => s.fam === currentFam);
  const isAutoMix = typeof st.want === 'string' && st.want === 'fam:' + currentFam;

  const autoBtn = document.createElement('button');
  autoBtn.type = 'button';
  autoBtn.className = isAutoMix
    ? 'px-3.5 py-1.5 rounded-full text-xs font-semibold bg-sky-600 text-white border border-sky-500 shadow-sm transition-all cursor-pointer'
    : 'px-3.5 py-1.5 rounded-full text-xs font-medium bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-500/20 transition-all cursor-pointer';
  autoBtn.textContent = 'Auto-Mix ' + currentFam;
  autoBtn.title = 'Automatically vary between all ' + currentFam + ' styles on each track';
  autoBtn.onclick = () => {
    if (typeof requestStyleChange === 'function') requestStyleChange('fam:' + currentFam);
    else st.want = 'fam:' + currentFam;
  };
  container.append(autoBtn);

  matching.forEach(s => {
    const b = document.createElement('button');
    b.type = 'button';
    const isCur = !isAutoMix && (activeName ? s.name === activeName : st.want === s.name);
    b.className = isCur
      ? 'px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-900 text-white dark:bg-white/25 dark:text-white border border-slate-900 dark:border-white/35 shadow-sm transition-all cursor-pointer'
      : 'px-3.5 py-1.5 rounded-full text-xs font-medium bg-white/50 hover:bg-white/80 text-slate-700 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] dark:text-white/75 border border-slate-900/10 dark:border-white/10 transition-all cursor-pointer';

    b.textContent = s.name;
    b.title = s.sig + ' (' + s.bpm[0] + '-' + s.bpm[1] + ' BPM)';
    b.onclick = () => {
      if (typeof requestStyleChange === 'function') requestStyleChange(s.name);
      else {
        st.want = s.name;
        updateLiveStylePills(currentFam, s.name);
        showToast('Next track queued: "' + s.name + '"');
      }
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

  // Auto-Mix Family card
  const autoWant = 'fam:' + fam;
  const isAuto = st.want === autoWant;
  const autoCard = document.createElement('button');
  autoCard.type = 'button';
  autoCard.className = 'w-full text-left p-3.5 rounded-2xl transition-all cursor-pointer border ' +
    (isAuto
      ? 'bg-sky-500/15 dark:bg-sky-500/20 border-sky-500/50 shadow-sm'
      : 'bg-white/40 hover:bg-white/70 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border-slate-900/5 dark:border-white/10');
  autoCard.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <span class="font-sans font-semibold text-sm text-sky-700 dark:text-sky-300">Auto-Mix ${fam}</span>
      <span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300">
        SHUFFLE
      </span>
    </div>
    <p class="text-xs text-slate-500 dark:text-white/60 mt-1 line-clamp-2 leading-relaxed">
      Shuffles across all ${styles.length} ${fam} sub-styles automatically on every track.
    </p>
  `;
  autoCard.onclick = () => {
    st.want = autoWant;
    renderStyleOptions(fam);
    updateSetupSignature(null, fam);
    if (typeof savePrefs === 'function') savePrefs();
    showToast('Station set to Auto-Mix ' + fam);
  };
  container.append(autoCard);

  styles.forEach(s => {
    const card = document.createElement('button');
    const isSelected = st.want === s.name;

    card.type = 'button';
    card.className = 'w-full text-left p-3.5 rounded-2xl transition-all cursor-pointer border ' +
      (isSelected
        ? 'bg-slate-900/10 dark:bg-white/15 border-slate-900/30 dark:border-white/35 shadow-sm'
        : 'bg-white/40 hover:bg-white/70 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border-slate-900/5 dark:border-white/10');

    card.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="font-sans font-semibold text-sm text-slate-900 dark:text-white">${s.name}</span>
        <span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-900/5 dark:bg-white/10 text-slate-600 dark:text-white/70">
          ${s.bpm[0]}-${s.bpm[1]} BPM
        </span>
      </div>
      <p class="text-xs text-slate-500 dark:text-white/60 mt-1 line-clamp-2 leading-relaxed">
        ${s.sig}
      </p>
    `;

    card.onclick = () => {
      st.want = s.name;
      renderStyleOptions(fam);
      updateSetupSignature(s, fam);
      if (typeof savePrefs === 'function') savePrefs();
      showToast('Station set to ' + s.name);
    };

    container.append(card);
  });

  const activeStyle = st.want === autoWant ? null : (styles.find(s => s.name === st.want) || styles[0]);
  updateSetupSignature(activeStyle, fam);
}

function updateSetupSignature(s, famOverride) {
  const fam = (s && s.fam) || famOverride || currentSelectedFamily || 'House';
  const sigElem = $('sig');
  if (sigElem) {
    sigElem.textContent = s ? s.sig : ('Dynamic Auto-Mix across all ' + fam + ' sub-styles on every new track.');
  }
  const previewImg = $('setup-cover-preview');
  if (previewImg) {
    const meta = FAMILY_META[fam] || FAMILY_META['House'];
    previewImg.src = meta.cover;
    previewImg.alt = fam;
  }
}

// ---- Setup Family Pills ----
function initFamilyPills() {
  const famsContainer = $('fams');
  if (!famsContainer) return;
  famsContainer.innerHTML = '';

  const families = ['House', 'Techno', 'Trance', 'Lo-fi'];
  families.forEach(f => {
    const meta = FAMILY_META[f];
    const b = document.createElement('button');
    b.type = 'button';
    const isDefault = f === currentSelectedFamily;

    b.className = isDefault
      ? 'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-md transition-all cursor-pointer flex items-center gap-1.5'
      : 'px-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white/60 hover:bg-white/90 text-slate-700 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white/80 border border-slate-900/10 dark:border-white/10 transition-all cursor-pointer flex items-center gap-1.5';

    b.innerHTML = `<span>${meta.icon}</span> <span>${f}</span>`;

    b.onclick = () => {
      currentSelectedFamily = f;
      Array.from(famsContainer.children).forEach(child => {
        child.className = 'px-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white/60 hover:bg-white/90 text-slate-700 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white/80 border border-slate-900/10 dark:border-white/10 transition-all cursor-pointer flex items-center gap-1.5';
      });
      b.className = 'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-md transition-all cursor-pointer flex items-center gap-1.5';

      const firstStyle = STYLES.find(s => s.fam === f);
      if (firstStyle) st.want = firstStyle.name;
      renderStyleOptions(f);
      updateVinylArtwork(f);
      if (typeof savePrefs === 'function') savePrefs();
    };

    famsContainer.append(b);
  });
}

// ---- Quick Noise Pills Generator ----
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
        ? 'px-3 py-1 rounded-full text-xs font-semibold bg-slate-900 text-white dark:bg-white/25 dark:text-white border border-slate-900 dark:border-white/35 shadow-sm transition-all cursor-pointer'
        : 'px-3 py-1 rounded-full text-xs font-medium bg-white/40 hover:bg-white/70 text-slate-600 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] dark:text-white/70 border border-slate-900/5 dark:border-white/10 transition-all cursor-pointer';
      b.onclick = () => setNoise(t);
      c.append(b);
    });
  });
}

// ---- Moodist Ambient Soundscapes UI ----
let currentAmbientCat = 'all';

function renderAmbientPresets() {
  const host = $('ambient-presets');
  if (!host || typeof AMBIENT_PRESETS === 'undefined') return;
  host.innerHTML = '';
  AMBIENT_PRESETS.forEach(p => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium bg-white/55 hover:bg-white/85 text-slate-700 dark:bg-white/[0.06] dark:hover:bg-white/[0.14] dark:text-white/85 border border-slate-900/10 dark:border-white/10 transition-all cursor-pointer flex items-center gap-1.5';
    b.innerHTML = `<span>${p.icon}</span><span>${p.name}</span>`;
    b.onclick = () => applyAmbientPreset(p.id);
    host.append(b);
  });
}

function renderAmbientCats() {
  const host = $('ambient-cats');
  if (!host || typeof AMBIENT_CATEGORIES === 'undefined') return;
  host.innerHTML = '';
  AMBIENT_CATEGORIES.forEach(c => {
    const b = document.createElement('button');
    b.type = 'button';
    const isAct = c.id === currentAmbientCat;
    b.className = isAct
      ? 'px-3 py-1 rounded-full text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm transition-all cursor-pointer flex items-center gap-1'
      : 'px-3 py-1 rounded-full text-xs font-medium bg-white/45 hover:bg-white/75 text-slate-600 dark:bg-white/[0.05] dark:hover:bg-white/[0.12] dark:text-white/75 border border-slate-900/5 dark:border-white/10 transition-all cursor-pointer flex items-center gap-1';
    b.innerHTML = `<span>${c.icon}</span><span>${c.label}</span>`;
    b.onclick = () => {
      currentAmbientCat = c.id;
      renderAmbientCats();
      renderAmbientGrid();
    };
    host.append(b);
  });
}

function renderAmbientGrid(catOverride) {
  const host = $('ambient-grid');
  if (!host || typeof AMBIENT_SOUNDS === 'undefined') return;
  if (catOverride) currentAmbientCat = catOverride;
  host.innerHTML = '';

  const list = currentAmbientCat === 'all'
    ? AMBIENT_SOUNDS
    : AMBIENT_SOUNDS.filter(s => s.cat === currentAmbientCat);

  list.forEach(item => {
    const active = typeof ambientActive !== 'undefined' && ambientActive[item.id];
    const tile = document.createElement('div');
    tile.className = 'ambient-tile rounded-2xl p-3 flex flex-col justify-between gap-2 cursor-pointer select-none ' + (active ? 'ambient-tile-active' : '');
    tile.onclick = () => toggleAmbientSound(item.id);

    const top = document.createElement('div');
    top.className = 'flex items-center justify-between gap-2';
    top.innerHTML = `
      <div class="flex items-center gap-2 min-w-0">
        <span class="text-base flex-shrink-0">${item.icon}</span>
        <span class="text-xs font-semibold text-slate-800 dark:text-white/90 truncate">${item.name}</span>
      </div>
      <span class="w-2 h-2 rounded-full flex-shrink-0 ${active ? 'bg-sky-500 animate-pulse' : 'bg-slate-400/30'}"></span>
    `;
    tile.append(top);

    if (active) {
      const sliderWrap = document.createElement('div');
      sliderWrap.className = 'flex items-center gap-2 pt-1';
      sliderWrap.onclick = e => e.stopPropagation();

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.min = '0';
      slider.max = '100';
      slider.value = String(Math.round(active.vol * 100));
      slider.setAttribute('aria-label', item.name + ' volume');
      slider.className = 'w-full ambient-mini-slider appearance-none bg-slate-900/15 dark:bg-white/20 rounded-lg cursor-pointer';

      const pct = document.createElement('span');
      pct.className = 'text-[10px] font-mono text-slate-600 dark:text-white/70 w-7 text-right tabular-nums';
      pct.textContent = Math.round(active.vol * 100) + '%';

      slider.oninput = e => {
        e.stopPropagation();
        const v = Number(slider.value);
        pct.textContent = v + '%';
        setAmbientSoundVol(item.id, v / 100);
      };

      sliderWrap.append(slider, pct);
      tile.append(sliderWrap);
    }

    host.append(tile);
  });
}

function updateAmbientBadge() {
  const badge = $('ambient-count');
  if (!badge || typeof ambientActive === 'undefined') return;
  const count = Object.keys(ambientActive).length;
  badge.textContent = count > 0 ? count + ' active' : 'Off';
}

function toggleAmbientPanel(forceOpen) {
  const body = $('ambient-body');
  const btn = $('ambient-toggle-btn');
  if (!body) return;
  const shouldOpen = forceOpen === true ? true : body.hasAttribute('hidden');
  if (shouldOpen) {
    body.removeAttribute('hidden');
    if (btn) {
      btn.textContent = 'Collapse ↑';
      btn.setAttribute('aria-expanded', 'true');
    }
    if (forceOpen === true && typeof body.scrollIntoView === 'function') {
      body.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } else {
    body.setAttribute('hidden', '');
    if (btn) {
      btn.textContent = 'Expand ↓';
      btn.setAttribute('aria-expanded', 'false');
    }
  }
}

function initAmbientUI() {
  renderAmbientPresets();
  renderAmbientCats();
  renderAmbientGrid('all');
  updateAmbientBadge();
}

// ---- Seed Sharing ----
function copyShareLink(style, seed) {
  if (!style || !seed) return;
  let baseUrl = '';
  try {
    if (typeof window !== 'undefined' && window.location && window.location.href) {
      baseUrl = window.location.href.split('?')[0];
    }
  } catch (e) {}
  const url = baseUrl + '?style=' + encodeURIComponent(style) + '&seed=' + encodeURIComponent(String(seed));
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(url).catch(() => {});
    }
  } catch (e) {}
  showToast('Copied track link (' + style + ' #' + seed + ')');
}

function copyCurrentSeedLink() {
  if (!st.cur || !st.cur.info) return;
  copyShareLink(st.cur.info.style, st.cur.info.seed);
}

// Screen navigation
function toggleSetupView() {
  const setup = $('setup');
  const liveEl = $('live');
  const switchBtn = $('switch-station-btn');
  if (!setup || !liveEl) return;

  const isSetupHidden = setup.hasAttribute('hidden');
  if (isSetupHidden) {
    setup.removeAttribute('hidden');
    liveEl.setAttribute('hidden', '');
    if (switchBtn) switchBtn.textContent = 'Back to live player →';
  } else {
    setup.setAttribute('hidden', '');
    liveEl.removeAttribute('hidden');
    if (switchBtn) switchBtn.textContent = 'Change station ↺';
  }
}

if (typeof window !== 'undefined') {
  window.toggleAmbientPanel = toggleAmbientPanel;
  window.copyShareLink = copyShareLink;
  window.copyCurrentSeedLink = copyCurrentSeedLink;
}
