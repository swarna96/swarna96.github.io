/* =====================================================================
   Swarna Chakraborty — Academic Portfolio
   script.js
   ---------------------------------------------------------------------
   1. Scroll-reveal animation
   2. Mobile nav toggle
   3. Live appearance settings (the "knobs")

   HOW DEFAULTS WORK:
   styles.css is the single source of truth. On load, each slider READS
   its starting value from the CSS variables in :root — so anything you
   edit in styles.css shows up on the site AND in the panel. Moving a
   knob writes an inline override (and saves it on this device); the
   "Reset to defaults" button removes all overrides and returns to
   whatever styles.css says.
   ===================================================================== */

(function () {
  'use strict';

  /* ---------- 1. SCROLL REVEAL ---------- */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  /* ---------- 2. MOBILE NAV ---------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- 3. APPEARANCE SETTINGS ---------- */
  const root = document.documentElement;
  const STORE_KEY = 'swarna.appearance.v4';

  // type: 'num'   -> numeric slider; CSS value is number + unit
  //       'color' -> color input; CSS value is a hex string
  //       'font'  -> select; CSS value is a font-family list
  const KNOBS = {
    max:        { cssVar: '--max',          type: 'num',   unit: 'px',  fmt: (v) => v + 'px',                     label: 'maxVal' },
    navH:       { cssVar: '--nav-h',        type: 'num',   unit: 'px',  fmt: (v) => v + 'px',                     label: 'navHVal' },
    pad:        { cssVar: '--pad',          type: 'num',   unit: 'rem', fmt: (v) => Number(v).toFixed(2) + 'rem', label: 'padVal' },
    radius:     { cssVar: '--radius',       type: 'num',   unit: 'px',  fmt: (v) => v + 'px',                     label: 'radiusVal' },

    h1Size:     { cssVar: '--h1-size',      type: 'num',   unit: 'px',  fmt: (v) => v + 'px',  label: 'h1SizeVal' },
    h1Weight:   { cssVar: '--h1-weight',    type: 'num',   unit: '',    fmt: (v) => v,         label: 'h1WeightVal' },
    stSize:     { cssVar: '--st-size',      type: 'num',   unit: 'px',  fmt: (v) => v + 'px',  label: 'stSizeVal' },
    stWeight:   { cssVar: '--st-weight',    type: 'num',   unit: '',    fmt: (v) => v,         label: 'stWeightVal' },
    shSize:     { cssVar: '--sh-size',      type: 'num',   unit: 'px',  fmt: (v) => v + 'px',  label: 'shSizeVal' },
    shWeight:   { cssVar: '--sh-weight',    type: 'num',   unit: '',    fmt: (v) => v,         label: 'shWeightVal' },
    bodySize:   { cssVar: '--body-size',    type: 'num',   unit: 'px',  fmt: (v) => v + 'px',  label: 'bodySizeVal' },
    bodyWeight: { cssVar: '--body-weight',  type: 'num',   unit: '',    fmt: (v) => v,         label: 'bodyWeightVal' },

    accent:  { cssVar: '--accent',       type: 'color', unit: '', fmt: (v) => v.toUpperCase(), label: 'accentHex' },
    ink:     { cssVar: '--ink',          type: 'color', unit: '', fmt: (v) => v.toUpperCase(), label: 'inkHex' },
    paper:   { cssVar: '--paper',        type: 'color', unit: '', fmt: (v) => v.toUpperCase(), label: 'paperHex' },
    display: { cssVar: '--font-display', type: 'font',  unit: '', fmt: null,                   label: null },
    body:    { cssVar: '--font-body',    type: 'font',  unit: '', fmt: null,                   label: null },
  };

  const inputs = {
    max:        document.getElementById('ctrlMax'),
    navH:       document.getElementById('ctrlNavH'),
    pad:        document.getElementById('ctrlPad'),
    radius:     document.getElementById('ctrlRadius'),
    h1Size:     document.getElementById('ctrlH1Size'),
    h1Weight:   document.getElementById('ctrlH1Weight'),
    stSize:     document.getElementById('ctrlStSize'),
    stWeight:   document.getElementById('ctrlStWeight'),
    shSize:     document.getElementById('ctrlShSize'),
    shWeight:   document.getElementById('ctrlShWeight'),
    bodySize:   document.getElementById('ctrlBodySize'),
    bodyWeight: document.getElementById('ctrlBodyWeight'),
    accent:  document.getElementById('ctrlAccent'),
    ink:     document.getElementById('ctrlInk'),
    paper:   document.getElementById('ctrlPaper'),
    display: document.getElementById('ctrlDisplay'),
    body:    document.getElementById('ctrlBody'),
  };

  // Read the current value of a knob's CSS variable from the STYLESHEET
  // (computed on :root), converted to an input-friendly value.
  function readCssValue(key) {
    const knob = KNOBS[key];
    const raw = getComputedStyle(root).getPropertyValue(knob.cssVar).trim();
    if (!raw) return null;
    if (knob.type === 'num') {
      const n = parseFloat(raw);
      return isNaN(n) ? null : n;
    }
    if (knob.type === 'color') {
      return /^#([0-9a-f]{6})$/i.test(raw) ? raw.toLowerCase() : null;
    }
    // font: try to match one of the select options (loose comparison)
    const norm = (s) => s.toLowerCase().replace(/['"\s]/g, '');
    const el = inputs[key];
    if (!el) return null;
    const match = [...el.options].find((o) => norm(o.value) === norm(raw));
    return match ? match.value : null;
  }

  // Sync one input + its readout label to a given value (no CSS write).
  function syncInput(key, value) {
    const knob = KNOBS[key];
    const el = inputs[key];
    if (!el || value == null) return;
    el.value = value;
    if (knob.label && knob.fmt) {
      const lbl = document.getElementById(knob.label);
      if (lbl) lbl.textContent = knob.fmt(el.value);
    }
  }

  // Write an inline override for a knob (used only when a knob is moved
  // or saved settings are restored).
  function applyKnob(key, value) {
    const knob = KNOBS[key];
    if (!knob) return;
    const cssValue = knob.unit && !String(value).endsWith(knob.unit)
      ? value + knob.unit
      : value;
    root.style.setProperty(knob.cssVar, cssValue);
    if (knob.label && knob.fmt) {
      const lbl = document.getElementById(knob.label);
      if (lbl) lbl.textContent = knob.fmt(value);
    }
  }

  // Initialise every input from the stylesheet's current values.
  function syncAllFromCSS() {
    Object.keys(KNOBS).forEach((key) => syncInput(key, readCssValue(key)));
  }

  function readState() {
    const state = {};
    Object.keys(inputs).forEach((k) => { if (inputs[k]) state[k] = inputs[k].value; });
    return state;
  }

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(readState())); } catch (e) { /* ignore */ }
  }

  // Effective-width note: warns when the browser window, not the knob,
  // is limiting the content width.
  const mainEl = document.querySelector('main');
  const widthNote = document.getElementById('widthNote');
  function updateWidthNote() {
    if (!widthNote || !inputs.max || !mainEl) return;
    const target = parseInt(inputs.max.value, 10);
    const actual = Math.round(mainEl.clientWidth);
    if (actual < target - 1) {
      widthNote.textContent = 'Showing ' + actual + 'px — limited by window size. Widen the window or lower the padding to use more.';
    } else {
      widthNote.textContent = '';
    }
  }

  // Wire every input: moving a knob writes an override + saves.
  Object.keys(inputs).forEach((key) => {
    const el = inputs[key];
    if (!el) return;
    el.addEventListener('input', () => {
      applyKnob(key, el.value);
      if (key === 'max' || key === 'pad') updateWidthNote();
      save();
    });
  });

  window.addEventListener('resize', updateWidthNote);

  // ---- Startup ----
  // 1. Inputs mirror whatever styles.css currently says (source of truth).
  syncAllFromCSS();
  // 2. If the user previously moved knobs on this device, restore those
  //    overrides on top.
  let saved = null;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch (e) { saved = null; }
  if (saved) {
    Object.keys(saved).forEach((k) => {
      if (KNOBS[k] && inputs[k]) {
        inputs[k].value = saved[k];
        applyKnob(k, saved[k]);
      }
    });
  }
  updateWidthNote();

  /* ---- Panel open / close ---- */
  const fab = document.getElementById('settingsFab');
  const panel = document.getElementById('settingsPanel');
  const backdrop = document.getElementById('settingsBackdrop');
  const closeBtn = document.getElementById('settingsClose');

  function openPanel() {
    panel.classList.add('open');
    backdrop.classList.add('open');
    updateWidthNote();
  }
  function closePanel() {
    panel.classList.remove('open');
    backdrop.classList.remove('open');
  }

  if (fab) fab.addEventListener('click', openPanel);
  if (closeBtn) closeBtn.addEventListener('click', closePanel);
  if (backdrop) backdrop.addEventListener('click', closePanel);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePanel();
  });

  /* ---- Reset: remove ALL overrides, return to styles.css values ---- */
  const resetBtn = document.getElementById('settingsReset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      Object.keys(KNOBS).forEach((k) => root.style.removeProperty(KNOBS[k].cssVar));
      try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
      syncAllFromCSS();
      updateWidthNote();
    });
  }
})();
