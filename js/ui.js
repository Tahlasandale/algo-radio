/**
 * Algo Radio - Studio Hi-Fi Minimal UI Controller, Dynamic Accent, Visualizer & Ambient UI
 */
const $ = id => document.getElementById(id);

// ---- Crisp 1.5px Stroke SVG Icon Library (Zero Emojis) ----
const ICON_PATHS = {
  house: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  techno: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  trance: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2"/>',
  lofi: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="12" r="2"/><path d="M8 14h8"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  wave: '<path d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/>',
  pulse: '<path d="M3 12h3l2-6 4 12 3-8 2 2h4"/>',
  rain: '<path d="M4 14.5A4.5 4.5 0 018.5 10h.5a5 5 0 019.6 1.5A3.5 3.5 0 0118 18H7m2 2l-1 3m5-3l-1 3m5-3l-1 3"/>',
  leaf: '<path d="M11 20A7 7 0 019.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  pin: '<path d="M12 21s-6-5.686-6-10a6 6 0 1112 0c0 4.314-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>',
  disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>',
  feather: '<path d="M20.24 12.24a6 6 0 00-8.49-8.49L5 10.5V19h8.5z"/><path d="M16 8L2 22"/><path d="M17.5 15H9"/>',
  bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  flame: '<path d="M12 2c.5 4-3 6-3 10a5 5 0 0010 0c0-3-2-5-3-7-1 2-2 2.5-4 2.5 0-2 0-3.5 0-5.5z"/>',
  wind: '<path d="M17.7 7.7a2.5 2.5 0 111.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1111 8H2"/><path d="M12.6 19.4A2 2 0 1014 16H2"/>',
  drop: '<path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z"/>',
  cup: '<path d="M17 8h1a4 4 0 110 8h-1"/><path d="M3 8h14v9a4 4 0 01-4 4H7a4 4 0 01-4-4Z"/><path d="M6 2v3m4-3v3m4-3v3"/>',
  moon: '<path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>',
  train: '<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 17l-2 4m10-4l2 4"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="14" r="1"/>',
  plane: '<path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bell: '<path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>'
};

function svgIcon(name, cls = 'w-3.5 h-3.5') {
  const path = ICON_PATHS[name] || ICON_PATHS.disc;
  return `<svg class="${cls} flex-shrink-0" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
}

// ---- Dynamic Family Accent (--accent) ----
function hexToRgba(hex, alpha) {
  const clean = (hex || '#f59e0b').replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function applyFamilyAccent(fam) {
  const meta = (typeof FAMILY_META !== 'undefined' && FAMILY_META[fam]) || { color: '#f59e0b' };
  const color = meta.color || '#f59e0b';
  if (typeof document !== 'undefined' && document.documentElement && document.documentElement.style && typeof document.documentElement.style.setProperty === 'function') {
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--accent', color);
    rootStyle.setProperty('--accent-soft', hexToRgba(color, 0.14));
    rootStyle.setProperty('--accent-border', hexToRgba(color, 0.45));
  }
}

// ---- Light / Dark Theme Toggle ----
function toggleTheme() {
  if (typeof document === 'undefined' || !document.documentElement) return;
  const html = document.documentElement;
  const isDark = html.classList ? html.classList.toggle('dark') : false;
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem('algoRadioTheme', isDark ? 'dark' : 'light');
  } catch (e) {}
}

// ---- Live Tabbed Drawer (Variations / Ambiance / History) ----
function switchLiveTab(tab) {
  const tabs = ['variations', 'ambiance', 'history'];
  tabs.forEach(t => {
    const panel = $('tab-panel-' + t);
    const btn = $('tab-btn-' + t);
    const active = t === tab;
    if (panel) {
      if (active) panel.removeAttribute('hidden');
      else panel.setAttribute('hidden', '');
    }
    if (btn) {
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      btn.className = active
        ? 'flex-1 min-h-[38px] rounded-xl text-xs font-semibold transition-all bg-white dark:bg-[#111318] text-slate-900 dark:text-white shadow-sm'
        : 'flex-1 min-h-[38px] rounded-xl text-xs font-medium transition-all text-slate-600 dark:text-white/60 hover:text-slate-900 dark:hover:text-white';
    }
  });
}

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
  const color = (FAMILY_META[fam] && FAMILY_META[fam].color) || '#f59e0b';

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
    ? 'px-3.5 min-h-[36px] rounded-full text-xs font-semibold border transition-all accent-chip-active'
    : 'studio-pill px-3.5 min-h-[36px] rounded-full text-xs font-medium text-slate-700 dark:text-white/80';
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
      ? 'px-3.5 min-h-[36px] rounded-full text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 transition-all'
      : 'studio-pill px-3.5 min-h-[36px] rounded-full text-xs font-medium text-slate-700 dark:text-white/75';

    b.textContent = s.name;
    b.title = s.sig + ' (' + s.bpm[0] + '-' + s.bpm[1] + ' BPM)';
    b.onclick = () => {
      if (typeof requestStyleChange === 'function') requestStyleChange(s.name);
      else {
        st.want = s.name;
        updateLiveStylePills(currentFam, s.name);
        showToast('Next track queued: ' + s.name);
      }
    };
    container.append(b);
  });
}

// ---- Custom Style Selector (Setup Screen) ----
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
  autoCard.className = 'w-full text-left p-3.5 rounded-2xl transition-all border ' +
    (isAuto
      ? 'accent-chip-active'
      : 'studio-panel hover:border-slate-900/20 dark:hover:border-white/20');
  autoCard.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <span class="font-sans font-semibold text-sm ${isAuto ? 'accent-text' : 'text-slate-900 dark:text-white'}">Auto-Mix ${fam}</span>
      <span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-900/5 dark:bg-white/10 text-slate-600 dark:text-white/70">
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
    card.className = 'w-full text-left p-3.5 rounded-2xl transition-all border ' +
      (isSelected
        ? 'accent-chip-active'
        : 'studio-panel hover:border-slate-900/20 dark:hover:border-white/20');

    card.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="font-sans font-semibold text-sm ${isSelected ? 'accent-text' : 'text-slate-900 dark:text-white'}">${s.name}</span>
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
  applyFamilyAccent(fam);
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

  const families = ['House', 'Techno', 'Trance', 'Lo-fi', 'Synthwave', 'Ambient', 'Hard'];
  families.forEach(f => {
    const meta = FAMILY_META[f];
    const b = document.createElement('button');
    b.type = 'button';
    const isDefault = f === currentSelectedFamily;

    b.className = isDefault
      ? 'px-4 min-h-[40px] rounded-full text-xs sm:text-sm font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 transition-all flex items-center gap-2'
      : 'studio-pill px-4 min-h-[40px] rounded-full text-xs sm:text-sm font-medium text-slate-700 dark:text-white/80 flex items-center gap-2';

    b.innerHTML = `${svgIcon(meta.icon, 'w-3.5 h-3.5')}<span>${f}</span>`;

    b.onclick = () => {
      currentSelectedFamily = f;
      Array.from(famsContainer.children).forEach(child => {
        child.className = 'studio-pill px-4 min-h-[40px] rounded-full text-xs sm:text-sm font-medium text-slate-700 dark:text-white/80 flex items-center gap-2';
      });
      b.className = 'px-4 min-h-[40px] rounded-full text-xs sm:text-sm font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 transition-all flex items-center gap-2';

      const firstStyle = STYLES.find(s => s.fam === f);
      if (firstStyle) st.want = firstStyle.name;
      applyFamilyAccent(f);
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
        ? 'px-3.5 min-h-[36px] rounded-full text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 transition-all'
        : 'studio-pill px-3.5 min-h-[36px] rounded-full text-xs font-medium text-slate-600 dark:text-white/75';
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
    b.className = 'studio-pill flex-shrink-0 px-3.5 min-h-[36px] rounded-full text-xs font-medium text-slate-700 dark:text-white/85 flex items-center gap-1.5';
    b.innerHTML = `${svgIcon(p.icon, 'w-3.5 h-3.5')}<span>${p.name}</span>`;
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
      ? 'px-3.5 min-h-[36px] rounded-full text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 transition-all flex items-center gap-1.5'
      : 'studio-pill px-3.5 min-h-[36px] rounded-full text-xs font-medium text-slate-600 dark:text-white/75 flex items-center gap-1.5';
    b.innerHTML = `${svgIcon(c.icon, 'w-3.5 h-3.5')}<span>${c.label}</span>`;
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
    tile.className = 'ambient-tile rounded-2xl p-3 flex flex-col justify-between gap-2 cursor-pointer select-none min-h-[52px] ' + (active ? 'ambient-tile-active' : '');
    tile.onclick = () => toggleAmbientSound(item.id);

    const top = document.createElement('div');
    top.className = 'flex items-center justify-between gap-2';
    top.innerHTML = `
      <div class="flex items-center gap-2 min-w-0 ${active ? 'accent-text' : 'text-slate-600 dark:text-white/70'}">
        ${svgIcon(item.icon, 'w-4 h-4')}
        <span class="text-xs font-semibold text-slate-800 dark:text-white/90 truncate">${item.name}</span>
      </div>
      <span class="w-2 h-2 rounded-full flex-shrink-0 ${active ? 'accent-bg animate-pulse' : 'bg-slate-400/30'}"></span>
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
      btn.textContent = 'Collapse';
      btn.setAttribute('aria-expanded', 'true');
    }
    if (forceOpen === true && typeof body.scrollIntoView === 'function') {
      body.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } else {
    body.setAttribute('hidden', '');
    if (btn) {
      btn.textContent = 'Expand';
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
    if (switchBtn) switchBtn.textContent = 'Back to Player';
  } else {
    setup.setAttribute('hidden', '');
    liveEl.removeAttribute('hidden');
    if (switchBtn) switchBtn.textContent = 'Stations';
  }
}

if (typeof window !== 'undefined') {
  window.toggleAmbientPanel = toggleAmbientPanel;
  window.copyShareLink = copyShareLink;
  window.copyCurrentSeedLink = copyCurrentSeedLink;
  window.switchLiveTab = switchLiveTab;
  window.toggleTheme = toggleTheme;
}
