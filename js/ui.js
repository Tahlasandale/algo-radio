/**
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
    
    b.innerHTML = `<span>${meta.icon}</span> <span>${f}</span>`;
    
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
