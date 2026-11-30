/* មេរៀនថ្នាក់ទី ១០–១២ — Batch 1 (ខ្សែកោងកោណិច៖ ប៉ារ៉ាបូល parabola-g12)
   យោងតាមសៀវភៅរូបមន្តសង្ខេប គណិតវិទ្យាថ្នាក់ទី ១២ NGS (មេរៀនកោនិក — ប៉ារ៉ាបូល)៖
     ១) និយមន័យធរណីមាត្រ PF = PH និងចលនាសង់ដោយដែកឈាន និងបន្ទាត់កែង
     ២) ប៉ារ៉ាបូលអ័ក្សឆ្លុះឈរ (x − h)² = 4p(y − k)
     ៣) ប៉ារ៉ាបូលអ័ក្សឆ្លុះដេក (y − k)² = 4p(x − h)
     ៤) បន្ទាត់ប៉ះ និងលក្ខណៈចាំងពន្លឺចូលកំណុំ F
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, attachDrag, makeHandle } = Construct2D.helpers;
  const BLUE = '#2563eb', GREEN = '#16a34a', RED = '#dc2626', ORANGE = '#ea580c', PURP = '#7c3aed', TEAL = '#0d9488';
  const OX = 200, OY = 150, SC = 24;                                  // 1 ឯកតា = 24px (x ∈ [-8.33, 8.33], y ∈ [-6.25, 6.25])
  const pxX = (x) => OX + x * SC, pxY = (y) => OY - y * SC;
  const toPx = (p) => ({ x: pxX(p.x), y: pxY(p.y) });
  const toMath = (p) => ({ x: (p.x - OX) / SC, y: (OY - p.y) / SC });
  const half = (v) => Math.round(v * 2) / 2;
  const round2 = (x) => Math.round(x * 100) / 100;
  const fm2 = (v) => { const r = Math.round(v * 100) / 100; return r === 0 ? '0' : String(r); };
  const sNum = (v) => (v < 0 ? '−' + fm2(-v) : fm2(v));
  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

  /* ---------- មុខងារសុទ្ធ (សម្រាប់តេស្ត) ---------- */
  /** y លើប៉ារ៉ាបូលអ័ក្សឆ្លុះឈរ (x − h)² = 4p(y − k) */
  const paraY = (x, h, k, p) => (Math.abs(p) < 1e-9 ? k : k + ((x - h) * (x - h)) / (4 * p));
  /** x លើប៉ារ៉ាបូលអ័ក្សឆ្លុះដេក (y − k)² = 4p(x − h) */
  const paraX = (y, h, k, p) => (Math.abs(p) < 1e-9 ? h : h + ((y - k) * (y - k)) / (4 * p));
  /** ចម្ងាយ PF ពី P(x, y) ទៅកំណុំ F(fx, fy) */
  const paraDistF = (P, F) => Math.hypot(P.x - F.x, P.y - F.y);
  /** ចម្ងាយ PH ពី P(x, y) ទៅបន្ទាត់ប្រាប់ទិស y = d (ឈរ) ឬ x = d (ដេក) */
  const paraDistD = (P, d, horiz) => Math.abs((horiz ? P.x : P.y) - d);
  /** មេគុណប្រាប់ទិស និងអ័រដោនេដើមនៃបន្ទាត់ប៉ះត្រង់ M(x0, y0) នៃ x² = 4py */
  function paraTangent(x0, p) {
    const y0 = paraY(x0, 0, 0, p);
    const m = Math.abs(p) < 1e-9 ? 0 : x0 / (2 * p);
    const b = y0 - m * x0;
    return { x0, y0, m, b, yAt: (x) => m * x + b };
  }
  /** ទម្រង់ (v − c) ស្អាត (ឧ. x, (x − 1), (x + 2)) */
  const shiftExpr = (v, c) => (Math.abs(c) < 1e-9 ? v : c > 0 ? `(${v} − ${fm2(c)})` : `(${v} + ${fm2(-c)})`);
  const eqVert = (h, k, p) => `${shiftExpr('x', h)}² = ${sNum(4 * p)}${Math.abs(k) < 1e-9 ? 'y' : shiftExpr('y', k)}`;
  const eqHoriz = (h, k, p) => `${shiftExpr('y', k)}² = ${sNum(4 * p)}${Math.abs(h) < 1e-9 ? 'x' : shiftExpr('x', h)}`;
  const ptStr = (x, y) => `(${sNum(x)}, ${sNum(y)})`;

  const nonZeroP = (v, lo, hi, prev) => {
    const c = clamp(half(v), lo, hi);
    return Math.abs(c) < 0.25 ? (prev < 0 ? -0.5 : 0.5) : c;
  };
  const PARA = [
    { init: () => ({ p: 1.5, x: 3 }) },
    { init: () => ({ h: 1, k: -1, p: 1 }) },
    { init: () => ({ h: -1, k: 0.5, p: 1 }) },
    { init: () => ({ p: 1.5, x0: 3 }) },
    { init: () => ({ h: 0, k: -1.5, p: 1, horiz: false }) }
  ];
  /** ធានាថាគ្រប់ប៉ារ៉ាម៉ែត្រ និងចំណុច Handle នៅក្នុង viewBox ជានិច្ច */
  function paraFix(tab, st) {
    if (tab === 0) {
      st.p = clamp(half(+st.p || 1.5), 0.5, 2.5);
      const xm = Math.min(6, Math.floor(Math.sqrt(4 * st.p * 5.2) * 2) / 2);
      st.x = clamp(half(+st.x || 0), -xm, xm);
    } else if (tab === 1 || tab === 2 || tab === 4) {
      st.h = clamp(half(+st.h || 0), -3, 3);
      st.k = clamp(half(+st.k || 0), -2, 2);
      st.p = nonZeroP(+st.p || 1, -2, 2, st.p || 1);
      if (tab === 4) st.horiz = !!st.horiz;
    } else {
      st.p = clamp(half(+st.p || 1.5), 0.5, 2.5);
      const xm = Math.min(5.5, Math.floor(Math.sqrt(4 * st.p * 5.0) * 2) / 2);
      st.x0 = clamp(half(+st.x0 || 0), -xm, xm);
    }
    return st;
  }
  /** ចំនួន Handle ក្រៅ viewBox — សម្រាប់តេស្ត */
  function paraBad(tab, st0) {
    const st = paraFix(tab, Object.assign({}, st0));
    const pts = [];
    if (tab === 0) pts.push({ x: 0, y: st.p }, { x: st.x, y: paraY(st.x, 0, 0, st.p) }, { x: st.x, y: -st.p });
    else if (tab === 1) pts.push({ x: st.h, y: st.k }, { x: st.h, y: st.k + st.p });
    else if (tab === 2) pts.push({ x: st.h, y: st.k }, { x: st.h + st.p, y: st.k });
    else if (tab === 4) pts.push({ x: st.h, y: st.k }, st.horiz ? { x: st.h + st.p, y: st.k } : { x: st.h, y: st.k + st.p });
    else pts.push({ x: 0, y: st.p }, { x: st.x0, y: paraY(st.x0, 0, 0, st.p) });
    return pts.filter((p) => { const q = toPx(p); return !(q.x >= 4 && q.x <= W - 4 && q.y >= 4 && q.y <= HT - 4); }).length;
  }

  /* ---------- helper គូររូប & UI ---------- */
  const line = (svg, stroke, w, extra) => el('line', Object.assign({ stroke, 'stroke-width': w || 2.2, 'stroke-linecap': 'round' }, extra || {}), svg);
  const pathEl = (svg, stroke, w, extra) => el('path', Object.assign({ fill: 'none', stroke, 'stroke-width': w || 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, extra || {}), svg);
  const lbl = (svg, str, extra) => text(str, extra || {}, svg);
  const valText = (svg, color, size) => text('', { 'font-size': size || 13, 'font-style': 'normal', fill: color, 'font-weight': 700, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke' }, svg);
  const setPt = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); };
  const place = (t, x, y) => { t.setAttribute('x', clamp(x, 14, W - 14)); t.setAttribute('y', clamp(y + 4, 14, HT - 6)); };
  const vis = (n, on) => { n.style.display = on ? '' : 'none'; };
  const mkBtn = (label, onClick) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', onClick); return b; };
  const resetBar = (L, onReset, extraBtns) => {
    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    (extraBtns || []).forEach((b) => bar.appendChild(b));
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn-reset'; b.textContent = L.reset || 'Reset';
    b.addEventListener('click', onReset);
    bar.appendChild(b);
    return bar;
  };
  function makeSlider(stage, label, min, max, step, onInput) {
    const wrap = document.createElement('div');
    wrap.className = 'fig-controls'; wrap.dataset.role = 'slider';
    const lab = document.createElement('span'); lab.style.cssText = 'min-width:6em;font-weight:700'; lab.textContent = label;
    const inp = document.createElement('input');
    inp.type = 'range'; inp.min = String(min); inp.max = String(max); inp.step = String(step);
    inp.setAttribute('aria-label', label); inp.style.cssText = 'flex:1;min-width:120px';
    const out = document.createElement('span'); out.style.cssText = 'min-width:5em;font-weight:700';
    inp.addEventListener('input', () => onInput(+inp.value));
    wrap.append(lab, inp, out); stage.appendChild(wrap);
    return { inp, set(v, txt) { inp.value = String(v); out.textContent = txt; } };
  }
  function makeAnimator(L, render, restore, dur) {
    let state = 'idle', raf = 0, t0 = 0;
    const DUR = dur || 5200;
    const btn = mkBtn('', () => (state === 'run' ? stop() : start()));
    btn.className = 'btn-anim';
    const sync = () => {
      btn.textContent = state === 'run' ? (L.animStop || '⏹ Stop') : state === 'done' ? (L.animReplay || '↺ Replay') : (L.animPlay || '▶ Animate');
      btn.setAttribute('aria-pressed', String(state === 'run'));
      btn.dataset.state = state;
    };
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; state = 'idle'; restore(); sync(); }
    function start() {
      if (raf) cancelAnimationFrame(raf);
      state = 'run'; t0 = 0; sync(); render(0);
      const step = (now) => {
        if (state !== 'run') return;
        if (!t0) t0 = now;
        const t = clamp((now - t0) / DUR, 0, 1);
        render(t);
        if (t >= 1) { state = 'done'; raf = 0; sync(); } else raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
    btn.seek = (t) => {
      if (state !== 'run' && state !== 'done') return;
      if (raf) cancelAnimationFrame(raf);
      raf = 0; render(clamp(t, 0, 1));
      state = t >= 1 ? 'done' : 'run'; sync();
    };
    sync();
    return { btn, stop, kill() { if (raf) cancelAnimationFrame(raf); raf = 0; state = 'idle'; } };
  }
  function makeSwitch(labels, onSelect) {
    if (labels.length > 4) {
      const isEn = document.documentElement.lang === 'en';
      const wrap = document.createElement('div');
      wrap.className = 'mode-select-wrap'; wrap.setAttribute('role', 'group');
      const prev = document.createElement('button');
      prev.type = 'button'; prev.className = 'mode-nav-btn mode-prev'; prev.textContent = '‹';
      prev.setAttribute('aria-label', isEn ? 'Previous mode' : 'របៀបមុន');
      const sel = document.createElement('select');
      sel.className = 'mode-select';
      sel.setAttribute('aria-label', isEn ? 'Select mode' : 'ជ្រើសរបៀប');
      labels.forEach((txt, i) => {
        const opt = document.createElement('option');
        opt.value = String(i); opt.textContent = txt;
        sel.appendChild(opt);
      });
      const next = document.createElement('button');
      next.type = 'button'; next.className = 'mode-nav-btn mode-next'; next.textContent = '›';
      next.setAttribute('aria-label', isEn ? 'Next mode' : 'របៀបបន្ទាប់');
      const go = (i) => {
        const idx = clamp(i, 0, labels.length - 1);
        if (sel.selectedIndex !== idx) {
          sel.selectedIndex = idx;
          sel.dispatchEvent(new Event('change'));
        }
      };
      sel.addEventListener('change', () => onSelect(sel.selectedIndex));
      prev.addEventListener('click', () => go(sel.selectedIndex - 1));
      next.addEventListener('click', () => go(sel.selectedIndex + 1));
      wrap.append(prev, sel, next);
      return {
        sw: wrap,
        set(i) {
          sel.selectedIndex = i;
          prev.disabled = i <= 0;
          next.disabled = i >= labels.length - 1;
        }
      };
    }
    const sw = document.createElement('div');
    sw.className = 'mode-switch'; sw.setAttribute('role', 'group');
    const btns = labels.map((txt, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = txt; b.dataset.mode = String(i + 1);
      b.addEventListener('click', () => onSelect(i));
      sw.appendChild(b); return b;
    });
    return { sw, set: (i) => btns.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))) };
  }
  function withModes(modes) {
    return function (container, hooks) {
      const L = hooks.labels || {};
      const names = L.modes || modes.map((m, i) => String(i + 1));
      let cur = -1, cleanup = null;
      const runCleanup = () => { const c = cleanup; cleanup = null; if (c) c(); };
      const stage = document.createElement('div');
      stage.className = 'mode-stage';
      const api = {
        show(prefix) {
          document.querySelectorAll('#text-pane .live [id^="v-"]').forEach((s) => {
            const tr = s.closest('tr');
            if (tr) tr.style.display = s.id.indexOf('v-' + prefix) === 0 ? '' : 'none';
          });
        },
        emit(prefix, values, raw) {
          if (!hooks.onUpdate) return;
          const v = {};
          Object.keys(values).forEach((k) => { v[prefix + k] = values[k]; });
          hooks.onUpdate(v, Object.assign({ mode: cur + 1 }, raw || {}));
        }
      };
      const S = makeSwitch(names, (i) => setMode(i));
      function setMode(i) {
        if (i === cur) return;
        cur = i;
        runCleanup();
        stage.innerHTML = '';
        S.set(i);
        if (hooks.onMode) hooks.onMode('explore');
        api.show('m' + (i + 1) + '_');
        cleanup = modes[i](stage, api, L) || null;
      }
      Construct2D.cleanup = runCleanup;
      container.append(S.sw, stage);
      setMode(0);
    };
  }

  /** ប្លង់កូអរដោនេ Oxy ([-8, 8] × [-6, 6], 1 ឯកតា = 24px) */
  function coordSvg(stage, aria) {
    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': aria || 'figure' });
    svg.style.touchAction = 'none';
    const g = el('g', { stroke: '#e5e7eb', 'stroke-width': 1 }, svg);
    for (let k = -8; k <= 8; k++) el('line', { x1: pxX(k), y1: 0, x2: pxX(k), y2: HT }, g);
    for (let k = -6; k <= 6; k++) el('line', { x1: 0, y1: pxY(k), x2: W, y2: pxY(k) }, g);
    el('line', { x1: 0, y1: OY, x2: W, y2: OY, stroke: '#475569', 'stroke-width': 1.5 }, svg);
    el('line', { x1: OX, y1: 0, x2: OX, y2: HT, stroke: '#475569', 'stroke-width': 1.5 }, svg);
    const tk = { 'font-size': 10, 'font-style': 'normal', fill: '#64748b', 'text-anchor': 'middle' };
    for (let k = -6; k <= 6; k += 2) if (k) text(k < 0 ? '−' + (-k) : String(k), Object.assign({}, tk, { x: pxX(k), y: OY + 12 }), svg);
    for (let k = -4; k <= 4; k += 2) if (k) text(k < 0 ? '−' + (-k) : String(k), Object.assign({}, tk, { x: OX - 6, y: pxY(k) + 3.5, 'text-anchor': 'end' }), svg);
    text('0', Object.assign({}, tk, { x: OX - 6, y: OY + 12, 'text-anchor': 'end' }), svg);
    text('x', Object.assign({}, tk, { x: W - 9, y: OY - 6, 'font-size': 12, fill: '#334155' }), svg);
    text('y', Object.assign({}, tk, { x: OX + 9, y: 12, 'font-size': 12, fill: '#334155' }), svg);
    stage.appendChild(svg);
    return svg;
  }

  /** បង្កើត path SVG នៃប៉ារ៉ាបូលឈរ (x − h)² = 4p(y − k) ក្នុងដែន [xMin, xMax] ដែលស្ថិតក្នុង viewBox */
  function vertCurveD(h, k, p, xMin, xMax) {
    const pts = [], N = 120;
    for (let i = 0; i <= N; i++) {
      const x = xMin + ((xMax - xMin) * i) / N, y = paraY(x, h, k, p);
      if (y >= -6.6 && y <= 6.6) pts.push(toPx({ x, y }));
    }
    return pts.length > 1 ? pts.map((q, i) => (i ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1)).join(' ') : '';
  }
  /** បង្កើត path SVG នៃប៉ារ៉ាបូលដេក (y − k)² = 4p(x − h) ក្នុងដែន [yMin, yMax] ដែលស្ថិតក្នុង viewBox */
  function horizCurveD(h, k, p, yMin, yMax) {
    const pts = [], N = 120;
    for (let i = 0; i <= N; i++) {
      const y = yMin + ((yMax - yMin) * i) / N, x = paraX(y, h, k, p);
      if (x >= -8.6 && x <= 8.6) pts.push(toPx({ x, y }));
    }
    return pts.length > 1 ? pts.map((q, i) => (i ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1)).join(' ') : '';
  }
  /** ឆូតសម្គាល់ប្រវែងស្មើគ្នា (1 ឆូត) ត្រង់កណ្តាលអង្កត់ P→Q */
  function setTick(l, P, Q) {
    const dx = Q.x - P.x, dy = Q.y - P.y, len = Math.hypot(dx, dy) || 1;
    const mx = (P.x + Q.x) / 2, my = (P.y + Q.y) / 2, nx = -dy / len, ny = dx / len;
    setLine(l, { x: mx - nx * 5, y: my - ny * 5 }, { x: mx + nx * 5, y: my + ny * 5 });
  }
  const rightSq = (H, dir) => `${H.x},${H.y - 9} ${H.x + 9 * dir},${H.y - 9} ${H.x + 9 * dir},${H.y}`;

  /* =====================================================================
     Tab 1 — និយមន័យធរណីមាត្រ PF = PH និងចលនាសង់តាមដែកឈាន និងបន្ទាត់កែង
     ===================================================================== */
  function mountPara1(stage, api, L) {
    let st = PARA[0].init();
    const svg = coordSvg(stage, L.aria);
    const dirL = line(svg, RED, 2.2, { 'stroke-dasharray': '7 4' });
    const curve = pathEl(svg, BLUE, 2.8);
    const traceCurve = pathEl(svg, BLUE, 3);
    /* ធាតុចលនាសង់បណ្តោះអាសន្ន (លាក់ភ្លាមពេលអូស/Reset/ប្តូរ Tab) */
    const cPerp = line(svg, TEAL, 1.8, { 'stroke-dasharray': '5 4' });          // បន្ទាត់កែងពី H ឡើងលើ (បន្ទាត់កែង)
    const cSegFH = line(svg, '#94a3b8', 1.4, { 'stroke-dasharray': '3 3' });   // អង្កត់ FH
    const cBis = line(svg, PURP, 1.8, { 'stroke-dasharray': '6 4' });          // មេដ្យាទ័រនៃ FH
    const cArc = el('circle', { fill: 'none', stroke: ORANGE, 'stroke-width': 1.7, 'stroke-dasharray': '5 4' }, svg); // ធ្នូដែកឈានផ្ចិត F កាំ PF = PH
    const animEls = [traceCurve, cPerp, cSegFH, cBis, cArc];
    animEls.forEach((n) => vis(n, false));

    const segPF = line(svg, ORANGE, 2.3, { 'stroke-dasharray': '6 3' });
    const segPH = line(svg, ORANGE, 2.3, { 'stroke-dasharray': '6 3' });
    const tkPF = line(svg, ORANGE, 2.2), tkPH = line(svg, ORANGE, 2.2);
    const rtH = el('polyline', { fill: 'none', stroke: '#1f2937', 'stroke-width': 1.6 }, svg);
    const vDot = el('circle', { cx: OX, cy: OY, r: 3.5, fill: '#1f2937' }, svg);
    const hDot = el('circle', { r: 3.5, fill: RED }, svg);
    const lV = lbl(svg, 'V(0, 0)', { 'font-size': 11, fill: '#334155', 'font-weight': 700 });
    const lF = lbl(svg, 'F', { fill: RED, 'font-weight': 700 });
    const lP = lbl(svg, 'P', { fill: BLUE, 'font-weight': 700 });
    const lH = lbl(svg, 'H', { fill: RED, 'font-weight': 700 });
    const lD = lbl(svg, 'Δ', { fill: RED, 'font-weight': 700 });
    const dPF = valText(svg, ORANGE, 12), dPH = valText(svg, ORANGE, 12);
    const banner = valText(svg, '#15803d', 14);
    const hF = makeHandle(svg, 'F'), hP = makeHandle(svg, 'P');
    hF.setAttribute('fill', RED); hP.setAttribute('fill', BLUE);
    let an = null;

    function drawStatic(xVal, anim) {
      const p = st.p, y = paraY(xVal, 0, 0, p);
      const F = toPx({ x: 0, y: p }), P = toPx({ x: xVal, y }), H = toPx({ x: xVal, y: -p });
      setLine(dirL, toPx({ x: -8.3, y: -p }), toPx({ x: 8.3, y: -p }));
      setLine(segPF, P, F); setLine(segPH, P, H);
      setTick(tkPF, P, F); setTick(tkPH, P, H);
      rtH.setAttribute('points', rightSq(H, xVal >= 0 ? -1 : 1));
      setPt(hDot, H); setPt(hF, F); setPt(hP, P);
      place(lV, OX + 26, OY + 12);
      place(lF, F.x - 14, F.y - 4); place(lP, P.x + (xVal >= 0 ? 12 : -14), P.y - 10);
      place(lH, H.x, H.y + 14); place(lD, W - 18, H.y - 8);
      const d = paraDistF({ x: xVal, y }, { x: 0, y: p });
      dPF.textContent = fm2(d); place(dPF, (P.x + F.x) / 2, (P.y + F.y) / 2 - 10);
      dPH.textContent = fm2(d); place(dPH, P.x + (xVal >= 0 ? 22 : -22), (P.y + H.y) / 2);
      [hF, hP].forEach((n) => vis(n, !anim));
      return { y, d, F, P, H };
    }

    function renderAnim(t) {
      const p = st.p, xm = Math.min(6, Math.sqrt(4 * p * 5.2));
      const prog = ease(clamp(t / 0.88, 0, 1));
      const xCur = -xm + 2 * xm * prog;
      vis(curve, false);
      traceCurve.setAttribute('d', vertCurveD(0, 0, p, -xm, xCur)); vis(traceCurve, true);
      const { y, d, F, P, H } = drawStatic(xCur, true);
      /* ធាតុសង់ពិត៖ បន្ទាត់កែងពី H + អង្កត់ FH + មេដ្យាទ័រ FH + ធ្នូដែកឈានផ្ចិត F កាំ PF */
      setLine(cPerp, { x: H.x, y: H.y }, { x: H.x, y: 10 });
      setLine(cSegFH, F, H);
      const midFH = { x: (F.x + H.x) / 2, y: (F.y + H.y) / 2 };
      const dx = H.x - F.x, dy = H.y - F.y, len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      setLine(cBis, { x: midFH.x - nx * 160, y: midFH.y - ny * 160 }, { x: midFH.x + nx * 160, y: midFH.y + ny * 160 });
      cArc.setAttribute('cx', F.x); cArc.setAttribute('cy', F.y); cArc.setAttribute('r', String(d * SC));
      const fade = 1 - clamp((t - 0.88) / 0.12, 0, 1);
      [cPerp, cSegFH, cBis, cArc].forEach((n) => { vis(n, fade > 0.01); n.style.opacity = String(fade); });
      banner.textContent = `PF = PH = ${fm2(d)} ✓`;
      place(banner, W / 2, 16); vis(banner, true);
    }

    function update() {
      paraFix(0, st);
      animEls.forEach((n) => { vis(n, false); n.style.opacity = '1'; });
      vis(curve, true);
      curve.setAttribute('d', vertCurveD(0, 0, st.p, -8.3, 8.3));
      const { y, d } = drawStatic(st.x, false);
      banner.textContent = `PF = PH = ${fm2(d)}`;
      place(banner, W / 2, 16); vis(banner, true);
      sP.set(st.p, `p = ${fm2(st.p)}`);
      api.emit('m1_', {
        eq: `x² = ${fm2(4 * st.p)}y`,
        F: `F(0, ${fm2(st.p)})`,
        dir: `Δ: y = −${fm2(st.p)}`,
        P: `P${ptStr(st.x, y)}`,
        PF: fm2(d),
        PH: fm2(paraDistD({ x: st.x, y }, -st.p, false)),
        res: L.res1 || ''
      }, { p: st.p, x: st.x, y: round2(y), pf: round2(d), ph: round2(paraDistD({ x: st.x, y }, -st.p, false)) });
    }

    an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[0] || L.animPlay }), renderAnim, () => update());
    attachDrag(svg, hF, (pt) => { an.stop(); st.p = toMath(pt).y; paraFix(0, st); update(); });
    attachDrag(svg, hP, (pt) => { an.stop(); st.x = toMath(pt).x; paraFix(0, st); update(); });
    const sP = makeSlider(stage, L.sp || 'p', 0.5, 2.5, 0.5, (v) => { an.stop(); st.p = v; update(); });
    stage.appendChild(resetBar(L, () => { an.stop(); st = PARA[0].init(); update(); }, [an.btn]));
    update();
    return () => an.kill();
  }

  /* =====================================================================
     Tab 2 & Tab 3 — ប៉ារ៉ាបូលអ័ក្សឆ្លុះឈរ (horiz=false) និងដេក (horiz=true)
     ===================================================================== */
  function mountParaAxis(horiz) {
    const tab = horiz ? 2 : 1, pref = horiz ? 'm3_' : 'm2_';
    return function (stage, api, L) {
      let st = PARA[tab].init();
      const svg = coordSvg(stage, L.aria);
      const axisL = line(svg, TEAL, 1.8, { 'stroke-dasharray': '5 4' });
      const dirL = line(svg, RED, 2.2, { 'stroke-dasharray': '7 4' });
      const lrL = line(svg, PURP, 2, { 'stroke-dasharray': '4 3' });          // អង្កត់កាត់កំណុំ (Latus rectum = 4|p|)
      const curve = pathEl(svg, BLUE, 2.8);
      const lV = lbl(svg, 'V', { fill: GREEN, 'font-weight': 700 });
      const lF = lbl(svg, 'F', { fill: RED, 'font-weight': 700 });
      const lAx = valText(svg, TEAL, 11), lDir = valText(svg, RED, 11);
      const banner = valText(svg, BLUE, 13);
      const hV = makeHandle(svg, 'V'), hF = makeHandle(svg, 'F');
      hV.setAttribute('fill', GREEN); hF.setAttribute('fill', RED);
      let an = null;

      function draw(h, k, p, anim) {
        const V = toPx({ x: h, y: k });
        const F = toPx(horiz ? { x: h + p, y: k } : { x: h, y: k + p });
        if (!horiz) {
          curve.setAttribute('d', vertCurveD(h, k, p, -8.3, 8.3));
          setLine(axisL, toPx({ x: h, y: -6.2 }), toPx({ x: h, y: 6.2 }));
          setLine(dirL, toPx({ x: -8.3, y: k - p }), toPx({ x: 8.3, y: k - p }));
          setLine(lrL, toPx({ x: h - 2 * Math.abs(p), y: k + p }), toPx({ x: h + 2 * Math.abs(p), y: k + p }));
          lAx.textContent = `x = ${sNum(h)}`; place(lAx, V.x + 24, 34);
          lDir.textContent = `y = ${sNum(k - p)}`; place(lDir, W - 36, pxY(k - p) - 8);
          place(lV, V.x - 14, V.y + (p > 0 ? 14 : -14)); place(lF, F.x + 14, F.y - 4);
        } else {
          curve.setAttribute('d', horizCurveD(h, k, p, -6.2, 6.2));
          setLine(axisL, toPx({ x: -8.3, y: k }), toPx({ x: 8.3, y: k }));
          setLine(dirL, toPx({ x: h - p, y: -6.2 }), toPx({ x: h - p, y: 6.2 }));
          setLine(lrL, toPx({ x: h + p, y: k - 2 * Math.abs(p) }), toPx({ x: h + p, y: k + 2 * Math.abs(p) }));
          lAx.textContent = `y = ${sNum(k)}`; place(lAx, W - 34, V.y - 10);
          lDir.textContent = `x = ${sNum(h - p)}`; place(lDir, pxX(h - p) + 24, HT - 14);
          place(lV, V.x + (p > 0 ? -14 : 14), V.y - 12); place(lF, F.x, F.y - 14);
        }
        curve.setAttribute('stroke', p > 0 ? BLUE : ORANGE);
        setPt(hV, V); setPt(hF, F);
        [hV, hF].forEach((n) => vis(n, !anim));
        banner.textContent = horiz ? eqHoriz(h, k, p) : eqVert(h, k, p);
        banner.setAttribute('fill', p > 0 ? BLUE : ORANGE);
        place(banner, W / 2, 16);
      }

      function renderAnim(t) {
        // ប្តូរ p ពី +2 ទៅ −2 ដោយរំលង 0 ដើម្បីបង្ហាញទិសបើកទាំង ២
        const pAnim = t < 0.5 ? 2 - 3 * ease(t * 2) : -0.5 - 1.5 * ease((t - 0.5) * 2);
        const pSafe = Math.abs(pAnim) < 0.35 ? (t < 0.5 ? 0.35 : -0.35) : pAnim;
        draw(st.h, st.k, pSafe, true);
      }

      function update() {
        paraFix(tab, st);
        draw(st.h, st.k, st.p, false);
        sP.set(st.p, `p = ${sNum(st.p)}`);
        const open = !horiz
          ? (st.p > 0 ? (L.openUp || 'Up') : (L.openDown || 'Down'))
          : (st.p > 0 ? (L.openRight || 'Right') : (L.openLeft || 'Left'));
        const Fpt = horiz ? ptStr(st.h + st.p, st.k) : ptStr(st.h, st.k + st.p);
        const dirEq = horiz ? `x = ${sNum(st.h - st.p)}` : `y = ${sNum(st.k - st.p)}`;
        const axEq = horiz ? `y = ${sNum(st.k)}` : `x = ${sNum(st.h)}`;
        api.emit(pref, {
          eq: horiz ? eqHoriz(st.h, st.k, st.p) : eqVert(st.h, st.k, st.p),
          V: `V${ptStr(st.h, st.k)}`,
          F: `F${Fpt}`,
          dir: dirEq,
          axis: axEq,
          open,
          lr: `4|p| = ${fm2(4 * Math.abs(st.p))}`,
          res: (horiz ? L.res3 : L.res2) || ''
        }, { h: st.h, k: st.k, p: st.p });
      }

      an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[tab] || L.animPlay }), renderAnim, () => update(), 4200);
      attachDrag(svg, hV, (pt) => { an.stop(); const m = toMath(pt); st.h = m.x; st.k = m.y; paraFix(tab, st); update(); });
      attachDrag(svg, hF, (pt) => { an.stop(); const m = toMath(pt); st.p = horiz ? (m.x - st.h) : (m.y - st.k); paraFix(tab, st); update(); });
      const sP = makeSlider(stage, L.sp || 'p', -2, 2, 0.5, (v) => { an.stop(); st.p = nonZeroP(v, -2, 2, st.p); update(); });
      stage.appendChild(resetBar(L, () => { an.stop(); st = PARA[tab].init(); update(); }, [an.btn]));
      update();
      return () => an.kill();
    };
  }

  /* =====================================================================
     Tab 4 — បន្ទាត់ប៉ះ និងលក្ខណៈចាំងពន្លឺចូលកំណុំ F
     ===================================================================== */
  function mountPara4(stage, api, L) {
    let st = PARA[3].init();
    const svg = coordSvg(stage, L.aria);
    const curve = pathEl(svg, BLUE, 2.8);
    const tanL = line(svg, GREEN, 2.4);
    const rayIn = line(svg, ORANGE, 2.2), rayOut = line(svg, RED, 2.2);
    const beamIn = [-4, -2, 2, 4].map(() => line(svg, ORANGE, 1.8, { 'stroke-dasharray': '5 3' }));
    const beamOut = [-4, -2, 2, 4].map(() => line(svg, RED, 1.8));
    const photon = [-4, -2, 2, 4].map(() => el('circle', { r: 4, fill: '#f59e0b', stroke: '#fff', 'stroke-width': 1.2 }, svg));
    const animEls = beamIn.concat(beamOut, photon);
    animEls.forEach((n) => vis(n, false));

    const lF = lbl(svg, 'F', { fill: RED, 'font-weight': 700 });
    const lM = lbl(svg, 'M', { fill: GREEN, 'font-weight': 700 });
    const lT = valText(svg, GREEN, 12);
    const banner = valText(svg, '#15803d', 13);
    const hF = makeHandle(svg, 'F'), hM = makeHandle(svg, 'M');
    hF.setAttribute('fill', RED); hM.setAttribute('fill', GREEN);
    let an = null;

    function drawStatic(anim) {
      const p = st.p, T = paraTangent(st.x0, p);
      curve.setAttribute('d', vertCurveD(0, 0, p, -8.3, 8.3));
      const F = toPx({ x: 0, y: p }), M = toPx({ x: T.x0, y: T.y0 });
      setLine(tanL, toPx({ x: -8.3, y: T.yAt(-8.3) }), toPx({ x: 8.3, y: T.yAt(8.3) }));
      setLine(rayIn, toPx({ x: T.x0, y: 6.2 }), M);
      setLine(rayOut, M, F);
      setPt(hF, F); setPt(hM, M);
      place(lF, F.x - 14, F.y - 6); place(lM, M.x + (T.x0 >= 0 ? 12 : -14), M.y + 12);
      lT.textContent = '(T)'; place(lT, clamp(M.x + (T.x0 >= 0 ? 34 : -34), 24, W - 24), clamp(M.y - 16, 28, HT - 16));
      [hF, hM, tanL, rayIn, rayOut, lM, lT].forEach((n) => vis(n, !anim));
      return { T, F, M };
    }

    function renderAnim(t) {
      const p = st.p, F = toPx({ x: 0, y: p }), xs = [-4, -2, 2, 4];
      drawStatic(true);
      const p1 = clamp(t / 0.45, 0, 1), p2 = clamp((t - 0.45) / 0.45, 0, 1);
      xs.forEach((xv, i) => {
        const yv = paraY(xv, 0, 0, p), top = toPx({ x: xv, y: 6.1 }), hit = toPx({ x: xv, y: yv });
        const cur1 = { x: top.x, y: top.y + (hit.y - top.y) * p1 };
        setLine(beamIn[i], top, cur1); vis(beamIn[i], true);
        const cur2 = { x: hit.x + (F.x - hit.x) * p2, y: hit.y + (F.y - hit.y) * p2 };
        setLine(beamOut[i], hit, cur2); vis(beamOut[i], p2 > 0);
        setPt(photon[i], p2 > 0 ? cur2 : cur1); vis(photon[i], true);
      });
      banner.textContent = L.reflectDone || 'All parallel rays reflect to F ✓';
      place(banner, W / 2, 16); vis(banner, true);
    }

    function update() {
      paraFix(3, st);
      animEls.forEach((n) => vis(n, false));
      const { T } = drawStatic(false);
      const bStr = Math.abs(T.b) < 1e-9 ? '' : T.b > 0 ? ` + ${fm2(T.b)}` : ` − ${fm2(-T.b)}`;
      const tanEq = Math.abs(T.m) < 1e-9 ? `y = ${sNum(T.y0)}` : `y = ${sNum(T.m)}x${bStr}`;
      banner.textContent = `(T): ${tanEq}`;
      place(banner, W / 2, 16); vis(banner, true);
      sP.set(st.p, `p = ${fm2(st.p)}`);
      api.emit('m4_', {
        eq: `x² = ${fm2(4 * st.p)}y`,
        M: `M${ptStr(T.x0, T.y0)}`,
        slope: `m = y′(x₀) = x₀ / (2p) = ${sNum(T.m)}`,
        tan: `(T): ${tanEq}`,
        F: `F(0, ${fm2(st.p)})`,
        res: L.res4 || ''
      }, { p: st.p, x0: T.x0, y0: round2(T.y0), m: round2(T.m) });
    }

    an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[3] || L.animPlay }), renderAnim, () => update(), 4200);
    attachDrag(svg, hF, (pt) => { an.stop(); st.p = toMath(pt).y; paraFix(3, st); update(); });
    attachDrag(svg, hM, (pt) => { an.stop(); st.x0 = toMath(pt).x; paraFix(3, st); update(); });
    const sP = makeSlider(stage, L.sp || 'p', 0.5, 2.5, 0.5, (v) => { an.stop(); st.p = v; update(); });
    stage.appendChild(resetBar(L, () => { an.stop(); st = PARA[3].init(); update(); }, [an.btn]));
    update();
    return () => an.kill();
  }

  /* ---------- បន្ទាត់ប៉ារ៉ាបូលពណ៌ទឹកក្រូចស្តង់ដារ (Smooth Cubic-Bézier 32 cm Orange French Curve) + ខ្មៅដៃ ---------- */
  const FC_OUTER_D = 'M 42,0 C 56,0 64,14 64,34 C 64,55 54,73 44,73 C 37,73 34,66 36,59 C 38,52 34,47 29,51 C 22,57 20,73 24,84 C 28,93 36,92 41,87 C 47,81 51,89 50,101 C 49,113 43,120 37,114 C 31,108 28,125 29,149 C 30,170 36,184 41,180 C 44,177 45,170 48,173 C 52,178 48,199 36,200 C 23,200 12,182 6,154 C -1,118 -1,66 10,31 C 18,9 29,0 42,0 Z';
  const FC_HOLE_D = 'M 40,20 C 50,20 53,33 49,44 C 45,42 35,41 26,49 C 20,55 17,63 15,61 C 13,59 16,42 23,31 C 29,22 34,20 40,20 Z';
  const FC_EDGE_D = 'M 42,1.4 C 29.5,1.4 19,10 11.4,31.4 C 0.5,66 0.5,118 7.4,153.5';
  let fcGradSeq = 0;

  function makeFrenchCurve(svg) {
    const gid = 'fc-grad-' + (++fcGradSeq);
    const defs = el('defs', {}, svg);
    const lg = el('linearGradient', { id: gid, x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#fb923c', 'stop-opacity': '0.72' }, lg);
    el('stop', { offset: '55%', 'stop-color': '#f97316', 'stop-opacity': '0.58' }, lg);
    el('stop', { offset: '100%', 'stop-color': '#ea580c', 'stop-opacity': '0.72' }, lg);
    const g = el('g', { 'pointer-events': 'none' }, svg);
    const rig = el('g', {}, g);
    el('path', { d: FC_OUTER_D + ' ' + FC_HOLE_D, fill: `url(#${gid})`, 'fill-rule': 'evenodd', stroke: '#c2410c', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, rig);
    el('path', { d: FC_EDGE_D, fill: 'none', stroke: 'rgba(255,237,213,0.88)', 'stroke-width': 1.3, 'stroke-linecap': 'round' }, rig);
    el('circle', { cx: 26, cy: 98, r: 2.3, fill: 'rgba(255,237,213,0.9)', stroke: '#c2410c', 'stroke-width': 0.9 }, rig);
    // ចំណុចភ្ជាប់ ២ លើគែមក្រៅរលោង៖ ប៉ារ៉ាបូល (<1.3px) និងអ៊ីពែបូល (<1.86px ផ្នែករាបជាង)
    const ANCHORS = { para: [32.64, 1.75, 3.34, 136.83], hyp: [20.98, 10.58, 1.22, 105.23] };
    return {
      g,
      /** ដាក់បន្ទាត់ប៉ារ៉ាបូលរឹងរលោង 1:1 ឱ្យគែមក្រៅ A→B ផ្ទឹមចំខ្សែកោង pts[0]→pts[end] តែម្តង */
      set(pts, insidePt, transformStr, mode) {
        if (!pts || pts.length < 4) { vis(g, false); return; }
        const [AX, AY, BX, BY] = ANCHORS[mode === 'hyp' ? 'hyp' : 'para'];
        const dfx = BX - AX, dfy = BY - AY, lfc = Math.hypot(dfx, dfy);
        const ufx = dfx / lfc, ufy = dfy / lfc, nfx = ufy, nfy = -ufx;
        const p0 = pts[0], p1 = pts[pts.length - 1];
        const dtx = p1.x - p0.x, dty = p1.y - p0.y, lt = Math.hypot(dtx, dty) || 1;
        const utx = dtx / lt, uty = dty / lt;
        let ntx = -uty, nty = utx;
        const midX = (p0.x + p1.x) / 2, midY = (p0.y + p1.y) / 2;
        if (ntx * (insidePt.x - midX) + nty * (insidePt.y - midY) < 0) { ntx = -ntx; nty = -nty; }
        const s = lt / lfc;
        const a = s * (utx * ufx + ntx * nfx), b = s * (uty * ufx + nty * nfx);
        const c = s * (utx * ufy + ntx * nfy), d = s * (uty * ufy + nty * nfy);
        const e = p0.x - (a * AX + c * AY), f = p0.y - (b * AX + d * AY);
        rig.setAttribute('transform', `matrix(${a.toFixed(4)},${b.toFixed(4)},${c.toFixed(4)},${d.toFixed(4)},${e.toFixed(1)},${f.toFixed(1)})`);
        g.setAttribute('transform', transformStr || '');
      }
    };
  }
  function paraHalfPts(h, k, p, horiz, side, uMax, prog) {
    const pts = [], N = 28, end = uMax * (prog == null ? 1 : prog);
    for (let i = 0; i <= N; i++) {
      const u = (end * i) / N * side;
      pts.push(toPx(horiz ? { x: paraX(k + u, h, k, p), y: k + u } : { x: h + u, y: paraY(h + u, h, k, p) }));
    }
    return pts;
  }
  const ptsToD = (pts) => (pts.length > 1 ? pts.map((q, i) => (i ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1)).join(' ') : '');
  function makePencil(svg) {
    const g = el('g', { 'pointer-events': 'none' }, svg);
    // ចុងខ្មៅដៃត្រង់ (0, 0) តួខ្មៅដៃលាតតាមអ័ក្ស +x ដើម្បីងាយបង្វិលចេញក្រៅគែមបន្ទាត់
    el('polygon', { points: '0,0 11,-3.8 11,3.8', fill: '#fde68a', stroke: '#92400e', 'stroke-width': 0.9 }, g);
    el('polygon', { points: '0,0 4.2,-1.5 4.2,1.5', fill: '#1e293b' }, g);
    el('rect', { x: 11, y: -3.8, width: 24, height: 7.6, fill: '#f59e0b', stroke: '#b45309', 'stroke-width': 0.9 }, g);
    el('rect', { x: 35, y: -3.8, width: 6, height: 7.6, rx: 1.5, fill: '#f472b6', stroke: '#be185d', 'stroke-width': 0.9 }, g);
    vis(g, false);
    return {
      g,
      at(p, insidePt) {
        const ang = insidePt ? (Math.atan2(p.y - insidePt.y, p.x - insidePt.x) * 180) / Math.PI - 18 : -48;
        g.setAttribute('transform', `translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
      }
    };
  }

  /* =====================================================================
     Tab 5 — សង់ប៉ារ៉ាបូលលើក្រដាសដោយ «បន្ទាត់ប៉ារ៉ាបូលពណ៌ទឹកក្រូច» (គូសម្ខាងហើយត្រឡប់មកម្ខាងទៀត)
     ===================================================================== */
  function mountPara5(stage, api, L) {
    let st = PARA[4].init(), showRuler = true, rulerSide = -1;
    const svg = coordSvg(stage, L.aria);
    const axisL = line(svg, TEAL, 1.7, { 'stroke-dasharray': '5 4' });
    const dirL = line(svg, RED, 2, { 'stroke-dasharray': '7 4' });
    const lrL = line(svg, PURP, 1.8, { 'stroke-dasharray': '4 3' });
    const curve = pathEl(svg, BLUE, 2.8);
    const trace1 = pathEl(svg, BLUE, 3), trace2 = pathEl(svg, BLUE, 3);
    vis(trace1, false); vis(trace2, false);
    const fc = makeFrenchCurve(svg);
    const l1Dot = el('circle', { r: 3.6, fill: PURP }, svg), l2Dot = el('circle', { r: 3.6, fill: PURP }, svg);
    const lV = lbl(svg, 'V', { fill: GREEN, 'font-weight': 700 });
    const lF = lbl(svg, 'F', { fill: RED, 'font-weight': 700 });
    const lL1 = lbl(svg, 'L₁', { 'font-size': 11, fill: PURP, 'font-weight': 700 });
    const lL2 = lbl(svg, 'L₂', { 'font-size': 11, fill: PURP, 'font-weight': 700 });
    const banner = valText(svg, '#c2410c', 12.2);
    const hV = makeHandle(svg, 'V'), hF = makeHandle(svg, 'F');
    hV.setAttribute('fill', GREEN); hF.setAttribute('fill', RED);
    const pencil = makePencil(svg);
    let an = null;

    function setGuides(anim) {
      const { h, k, p, horiz } = st;
      const V = toPx({ x: h, y: k }), F = toPx(horiz ? { x: h + p, y: k } : { x: h, y: k + p });
      const L1 = toPx(horiz ? { x: h + p, y: k - 2 * Math.abs(p) } : { x: h - 2 * Math.abs(p), y: k + p });
      const L2 = toPx(horiz ? { x: h + p, y: k + 2 * Math.abs(p) } : { x: h + 2 * Math.abs(p), y: k + p });
      if (!horiz) {
        setLine(axisL, toPx({ x: h, y: -6.2 }), toPx({ x: h, y: 6.2 }));
        setLine(dirL, toPx({ x: -8.3, y: k - p }), toPx({ x: 8.3, y: k - p }));
      } else {
        setLine(axisL, toPx({ x: -8.3, y: k }), toPx({ x: 8.3, y: k }));
        setLine(dirL, toPx({ x: h - p, y: -6.2 }), toPx({ x: h - p, y: 6.2 }));
      }
      setLine(lrL, L1, L2); setPt(l1Dot, L1); setPt(l2Dot, L2);
      setPt(hV, V); setPt(hF, F);
      place(lV, V.x - 14, V.y + 14); place(lF, F.x + 14, F.y - 4);
      place(lL1, L1.x - 14, L1.y - 6); place(lL2, L2.x + 14, L2.y - 6);
      [hV, hF].forEach((n) => vis(n, !anim));
      return { V, F, L1, L2 };
    }

    function renderAnim(t) {
      // ៦ ជំហានសង់ពិតៗលើសៀវភៅ៖ ១) V,F → ២) អ័ក្ស,Δ,L1,L2 → ៣) ដាក់បន្ទាត់ប៉ារ៉ាបូលម្ខាងទី ១ → ៤) គូសម្ខាងទី ១ → ៥) ត្រឡប់បន្ទាត់មកម្ខាងទី ២ → ៦) គូសម្ខាងទី ២
      const { h, k, p, horiz } = st;
      const { V, F } = setGuides(true);
      const uMax = Math.min(4.2, Math.sqrt(4 * Math.abs(p) * 3.6));
      vis(curve, false);
      const s2 = clamp((t - 0.12) / 0.10, 0, 1);
      [axisL, dirL, lrL, l1Dot, l2Dot, lL1, lL2].forEach((n) => { vis(n, t >= 0.12); n.style.opacity = String(s2); });

      const side1Pts = paraHalfPts(h, k, p, horiz, -1, uMax, 1);
      const side2Pts = paraHalfPts(h, k, p, horiz, 1, uMax, 1);

      if (t < 0.24) {
        vis(fc.g, false); vis(trace1, false); vis(trace2, false); vis(pencil.g, false);
      } else if (t < 0.36) {
        // រំកិលបន្ទាត់ប៉ារ៉ាបូលមកផ្ទឹមចំហៀងទី ១ (V → L1)
        const sl = ease(clamp((t - 0.24) / 0.12, 0, 1));
        const dx = (1 - sl) * -56, dy = (1 - sl) * -36, rot = (1 - sl) * -22;
        fc.set(side1Pts, F, `translate(${dx.toFixed(1)},${dy.toFixed(1)}) rotate(${rot.toFixed(1)},${V.x.toFixed(1)},${V.y.toFixed(1)})`);
        vis(fc.g, true); fc.g.style.opacity = String(sl);
        vis(trace1, false); vis(trace2, false); vis(pencil.g, false);
      } else if (t < 0.54) {
        // គូសខ្មៅដៃតាមគែមបន្ទាត់ប៉ារ៉ាបូលចំហៀងទី ១ (V → L1)
        const dr1 = ease(clamp((t - 0.36) / 0.18, 0, 1));
        fc.set(side1Pts, F, ''); vis(fc.g, true); fc.g.style.opacity = '1';
        const p1 = paraHalfPts(h, k, p, horiz, -1, uMax, dr1);
        trace1.setAttribute('d', ptsToD(p1)); vis(trace1, true); vis(trace2, false);
        pencil.at(p1[p1.length - 1], F); vis(pencil.g, true);
      } else if (t < 0.68) {
        // ត្រឡប់ (បង្វិល) បន្ទាត់ប៉ារ៉ាបូលឆ្លងអ័ក្សឆ្លុះមកម្ខាងទី ២!
        const fp = ease(clamp((t - 0.54) / 0.14, 0, 1));
        trace1.setAttribute('d', ptsToD(side1Pts)); vis(trace1, true); vis(trace2, false); vis(pencil.g, false);
        const useSide2 = fp >= 0.5;
        const scAxis = Math.max(0.05, Math.abs(1 - 2 * fp));
        const flipTr = horiz
          ? `translate(${V.x.toFixed(1)},${V.y.toFixed(1)}) scale(1,${scAxis.toFixed(3)}) translate(${(-V.x).toFixed(1)},${(-V.y).toFixed(1)})`
          : `translate(${V.x.toFixed(1)},${V.y.toFixed(1)}) scale(${scAxis.toFixed(3)},1) translate(${(-V.x).toFixed(1)},${(-V.y).toFixed(1)})`;
        fc.set(useSide2 ? side2Pts : side1Pts, F, flipTr);
        vis(fc.g, true); fc.g.style.opacity = '1';
      } else if (t < 0.88) {
        // គូសខ្មៅដៃតាមគែមបន្ទាត់ប៉ារ៉ាបូលចំហៀងទី ២ (V → L2)
        const dr2 = ease(clamp((t - 0.68) / 0.20, 0, 1));
        fc.set(side2Pts, F, ''); vis(fc.g, true); fc.g.style.opacity = '1';
        trace1.setAttribute('d', ptsToD(side1Pts)); vis(trace1, true);
        const p2 = paraHalfPts(h, k, p, horiz, 1, uMax, dr2);
        trace2.setAttribute('d', ptsToD(p2)); vis(trace2, true);
        pencil.at(p2[p2.length - 1], F); vis(pencil.g, true);
      } else {
        // ដកបន្ទាត់ប៉ារ៉ាបូលចេញ ទុកតែក្រាបប៉ារ៉ាបូលស្អាតលើក្រដាស
        const lift = clamp((t - 0.88) / 0.12, 0, 1);
        trace1.setAttribute('d', ptsToD(side1Pts)); trace2.setAttribute('d', ptsToD(side2Pts));
        vis(trace1, true); vis(trace2, true); vis(pencil.g, false);
        fc.set(side2Pts, F, `translate(${(lift * 55).toFixed(1)},${(-lift * 35).toFixed(1)})`);
        vis(fc.g, lift < 0.99); fc.g.style.opacity = String(1 - lift);
      }
      const steps = L.paperSteps || [
        '1. Plot vertex V & focus F',
        '2. Draw axis, directrix Δ & L₁, L₂',
        '3. Place orange French curve on Side 1',
        '4. Trace Side 1 (V → L₁) with pencil',
        '5. Flip French curve over to Side 2',
        '6. Trace Side 2 (V → L₂) to finish ✓'
      ];
      banner.textContent = steps[t < 0.12 ? 0 : t < 0.24 ? 1 : t < 0.36 ? 2 : t < 0.54 ? 3 : t < 0.68 ? 4 : 5];
      place(banner, W / 2, 16);
    }

    function update() {
      paraFix(4, st);
      [axisL, dirL, lrL, l1Dot, l2Dot, lL1, lL2, curve].forEach((n) => { vis(n, true); n.style.opacity = '1'; });
      vis(trace1, false); vis(trace2, false); vis(pencil.g, false);
      const { F } = setGuides(false);
      const { h, k, p, horiz } = st;
      const uMax = Math.min(4.2, Math.sqrt(4 * Math.abs(p) * 3.6));
      curve.setAttribute('d', horiz ? horizCurveD(h, k, p, -6.2, 6.2) : vertCurveD(h, k, p, -8.3, 8.3));
      fc.set(paraHalfPts(h, k, p, horiz, rulerSide, uMax, 1), F, '');
      vis(fc.g, showRuler); fc.g.style.opacity = '1';
      rBtn.setAttribute('aria-pressed', String(showRuler));
      const oriIdx = !horiz ? (p > 0 ? 0 : 1) : (p > 0 ? 2 : 3);
      oBtns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === oriIdx)));
      banner.textContent = horiz ? eqHoriz(h, k, p) : eqVert(h, k, p);
      place(banner, W / 2, 16);
      sP.set(Math.abs(p), `|p| = ${fm2(Math.abs(p))}`);
      const Fstr = horiz ? ptStr(h + p, k) : ptStr(h, k + p);
      const Lstr = horiz
        ? `${ptStr(h + p, k - 2 * Math.abs(p))}, ${ptStr(h + p, k + 2 * Math.abs(p))}`
        : `${ptStr(h - 2 * Math.abs(p), k + p)}, ${ptStr(h + 2 * Math.abs(p), k + p)}`;
      api.emit('m5_', {
        eq: horiz ? eqHoriz(h, k, p) : eqVert(h, k, p),
        V: `V${ptStr(h, k)}`, F: `F${Fstr}`,
        lr: `L₁, L₂: ${Lstr} (4|p| = ${fm2(4 * Math.abs(p))})`,
        res: L.res5 || ''
      }, { h, k, p, horiz });
    }

    an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[4] || L.animPlay }), renderAnim, () => update(), 6800);
    const rBtn = mkBtn(L.rulerBtn || '🟠 Parabola Ruler', () => { an.stop(); showRuler = !showRuler; update(); });
    const fBtn = mkBtn(L.flipBtn || '⇄ Flip Side', () => { an.stop(); showRuler = true; rulerSide = -rulerSide; update(); });
    const oriBar = document.createElement('div'); oriBar.className = 'fig-controls';
    const oriSpec = [[false, 1], [false, -1], [true, 1], [true, -1]];
    const oLabels = L.oriLabels || ['↑ Up', '↓ Down', '→ Right', '← Left'];
    const oBtns = oriSpec.map(([hz, sgn], i) => {
      const b = mkBtn(oLabels[i], () => { an.stop(); st.horiz = hz; st.p = Math.abs(st.p) * sgn; update(); });
      oriBar.appendChild(b); return b;
    });
    stage.appendChild(oriBar);
    attachDrag(svg, hV, (pt) => { an.stop(); const m = toMath(pt); st.h = m.x; st.k = m.y; paraFix(4, st); update(); });
    attachDrag(svg, hF, (pt) => { an.stop(); const m = toMath(pt); st.p = st.horiz ? (m.x - st.h) : (m.y - st.k); paraFix(4, st); update(); });
    const sP = makeSlider(stage, L.sp || '|p|', 0.5, 2, 0.5, (v) => { an.stop(); st.p = (st.p < 0 ? -1 : 1) * v; update(); });
    stage.appendChild(resetBar(L, () => { an.stop(); showRuler = true; rulerSide = -1; st = PARA[4].init(); update(); }, [an.btn, rBtn, fBtn]));
    update();
    return () => an.kill();
  }

  const ID = 'parabola-g12';
  const ciQuiz = (tp) => (window.ConicsInteractive ? window.ConicsInteractive.mountQuiz(tp) : () => {});
  const ciPlot = (tp) => (window.ConicsInteractive ? window.ConicsInteractive.mountPlotter(tp) : () => {});
  Construct2D.register(ID, withModes([mountPara1, mountParaAxis(false), mountParaAxis(true), mountPara4, mountPara5, ciQuiz('parabola'), ciPlot('parabola')]));
  window.Grade1012B1 = { paraY, paraX, paraDistF, paraDistD, paraTangent, paraFix, paraBad, eqVert, eqHoriz, PARA };

  /* ---------- ភាសាខ្មែរ ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [ID]: 'ប៉ារ៉ាបូល៖ និយមន័យ PF = PH សមីការស្តង់ដារអ័ក្សឆ្លុះឈរ អ័ក្សឆ្លុះដេក បន្ទាត់ប៉ះ និងការសង់លើក្រដាសដោយបន្ទាត់ប៉ារ៉ាបូល' },
    figToggle: {
      [ID]: {
        modes: ['1. និយមន័យ PF = PH', '2. អ័ក្សឆ្លុះឈរ', '3. អ័ក្សឆ្លុះដេក', '4. បន្ទាត់ប៉ះ និងចាំងពន្លឺ', '5. បន្ទាត់ប៉ារ៉ាបូល (លើក្រដាស)', '6. លាក់សមីការ (Quiz)', '7. បញ្ចូលសមីការ (Plotter)'],
        animPlay: '▶ មើលចលនា',
        animPlays: ['▶ សង់តាមនិយមន័យ', '▶ ប្តូរសញ្ញា p', '▶ ប្តូរសញ្ញា p', '▶ បាញ់កាំពន្លឺ', '▶ សង់លើក្រដាសតាមជំហាន'],
        animStop: '⏹ បិទចលនា', animReplay: '↺ មើលម្តងទៀត',
        sp: 'ប៉ារ៉ាម៉ែត្រ p',
        rulerBtn: '🟠 បន្ទាត់ប៉ារ៉ាបូល', flipBtn: '⇄ ត្រឡប់ម្ខាងទៀត',
        oriLabels: ['↑ បើកលើ', '↓ បើកក្រោម', '→ បើកស្តាំ', '← បើកឆ្វេង'],
        paperSteps: ['១. ដៅកំពូល V និងកំណុំ F', '២. គូសអ័ក្សឆ្លុះ Δ និងចំណុច L₁, L₂', '៣. ដាក់បន្ទាត់ប៉ារ៉ាបូលផ្ទឹមចំហៀងទី ១ (V → L₁)', '៤. គូសខ្មៅដៃចំហៀងទី ១ តាមគែមបន្ទាត់', '៥. ត្រឡប់បន្ទាត់ប៉ារ៉ាបូលមកម្ខាងទី ២', '៦. គូសខ្មៅដៃចំហៀងទី ២ បញ្ចប់ប៉ារ៉ាបូល ✓'],
        openUp: 'បើកឡើងលើ (p > 0)', openDown: 'បើកចុះក្រោម (p < 0)',
        openRight: 'បើកទៅស្តាំ (p > 0)', openLeft: 'បើកទៅឆ្វេង (p < 0)',
        reflectDone: 'កាំពន្លឺស្របអ័ក្សឆ្លុះទាំងអស់ ចាំងចូលកំណុំ F ✓',
        res1: 'គ្រប់ចំណុច P លើប៉ារ៉ាបូលមានចម្ងាយស្មើគ្នាពីកំណុំ F និងបន្ទាត់ប្រាប់ទិស Δ (PF = PH)',
        res2: 'តួ x លើកជាការ៉េ ⇒ អ័ក្សឆ្លុះឈរ x = h; p > 0 បើកឡើងលើ, p < 0 បើកចុះក្រោម',
        res3: 'តួ y លើកជាការ៉េ ⇒ អ័ក្សឆ្លុះដេក y = k; p > 0 បើកទៅស្តាំ, p < 0 បើកទៅឆ្វេង',
        res4: 'មេគុណប្រាប់ទិសបន្ទាត់ប៉ះ m = x₀ / (2p) ហើយកាំពន្លឺស្របអ័ក្សឆ្លុះចាំងចូលកំណុំ F ជានិច្ច',
        res5: 'វិធីគូសលើសៀវភៅ៖ ដៅ V, F, L₁, L₂ → ផ្ទឹមបន្ទាត់ប៉ារ៉ាបូលពណ៌ទឹកក្រូចគូសចំហៀងទី ១ → ត្រឡប់បន្ទាត់មកម្ខាងទៀតគូសចំហៀងទី ២'
      }
    },
    quiz: {
      [ID]: {
        q: 'ប៉ារ៉ាបូលមានសមីការ $x^2 = 8y$។ តើកំណុំ $F$ និងបន្ទាត់ប្រាប់ទិស $\\Delta$ ជាអ្វី?',
        options: ['$F(0, 2)$ និង $\\Delta: y = -2$', '$F(2, 0)$ និង $\\Delta: x = -2$', '$F(0, 8)$ និង $\\Delta: y = -8$'],
        answer: 0,
        explain: 'ពី $x^2 = 4py = 8y$ នាំឱ្យ $4p = 8 \\Rightarrow p = 2$។ ដូច្នេះកំណុំ $F(0, 2)$ និងបន្ទាត់ប្រាប់ទិស $y = -2$។'
      }
    }
  });

  GeoLab.registerLesson({
    id: ID, section: '2d', category: 'conics', grade: { from: 12, to: 12 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab 1 កែឱ្យ $p = 1$ និងទាញ $P$ ទៅ $x = 2$ ដើម្បីឱ្យ $P(2, 1)$ និង $PF = PH = 2$' }, test: (r) => r.mode === 1 && r.p === 1 && r.x === 2 },
      { text: { km: 'ក្នុង Tab 2 ទាញកំពូល $V$ ទៅ $(0, 0)$ និងកំណត់ $p = -1$ (ប៉ារ៉ាបូលបើកចុះក្រោម)' }, test: (r) => r.mode === 2 && r.h === 0 && r.k === 0 && r.p === -1 },
      { text: { km: 'ក្នុង Tab 3 ទាញកំពូល $V$ ទៅ $(1, 1)$ និងកំណត់ $p = 1$ ដើម្បីបាន $(y - 1)^2 = 4(x - 1)$' }, test: (r) => r.mode === 3 && r.h === 1 && r.k === 1 && r.p === 1 },
      { text: { km: 'ក្នុង Tab 4 កំណត់ $p = 1$ និងទាញ $M$ ទៅ $x_0 = 2$ ដើម្បីឱ្យមេគុណប្រាប់ទិសបន្ទាត់ប៉ះ $m = 1$' }, test: (r) => r.mode === 4 && r.p === 1 && r.x0 === 2 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញចំណុចពណ៌លើរូប ឬ slider ហើយមើលសមីការ និងចម្ងាយប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាម Tab)',
        rows: [
          { key: 'm1_eq', label: 'សមីការប៉ារ៉ាបូល' }, { key: 'm1_F', label: 'កំណុំ' }, { key: 'm1_dir', label: 'បន្ទាត់ប្រាប់ទិស' },
          { key: 'm1_P', label: 'ចំណុចលើប៉ារ៉ាបូល' }, { key: 'm1_PF', label: 'ចម្ងាយ $PF$' }, { key: 'm1_PH', label: 'ចម្ងាយ $PH$' }, { key: 'm1_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm2_eq', label: 'សមីការស្តង់ដារ' }, { key: 'm2_V', label: 'កំពូល $V(h, k)$' }, { key: 'm2_F', label: 'កំណុំ $F(h, k+p)$' },
          { key: 'm2_dir', label: 'បន្ទាត់ប្រាប់ទិស' }, { key: 'm2_axis', label: 'អ័ក្សឆ្លុះ' }, { key: 'm2_open', label: 'ទិសដៅបើក' }, { key: 'm2_lr', label: 'ប្រវែងអង្កត់កាត់កំណុំ' }, { key: 'm2_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm3_eq', label: 'សមីការស្តង់ដារ' }, { key: 'm3_V', label: 'កំពូល $V(h, k)$' }, { key: 'm3_F', label: 'កំណុំ $F(h+p, k)$' },
          { key: 'm3_dir', label: 'បន្ទាត់ប្រាប់ទិស' }, { key: 'm3_axis', label: 'អ័ក្សឆ្លុះ' }, { key: 'm3_open', label: 'ទិសដៅបើក' }, { key: 'm3_lr', label: 'ប្រវែងអង្កត់កាត់កំណុំ' }, { key: 'm3_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm4_eq', label: 'សមីការប៉ារ៉ាបូល' }, { key: 'm4_M', label: 'ចំណុចប៉ះ $M(x_0, y_0)$' }, { key: 'm4_slope', label: 'មេគុណប្រាប់ទិស' },
          { key: 'm4_tan', label: 'សមីការបន្ទាត់ប៉ះ' }, { key: 'm4_F', label: 'កំណុំ' }, { key: 'm4_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm5_eq', label: 'សមីការប៉ារ៉ាបូល' }, { key: 'm5_V', label: 'កំពូល $V(h, k)$' }, { key: 'm5_F', label: 'កំណុំ $F$' }, { key: 'm5_lr', label: 'ចំណុចជំនួយ $L_1, L_2$' }, { key: 'm5_res', label: 'វិធីគូសលើសៀវភៅ' }
        ]
      }
    },
    text: {
      km: {
        title: 'កោនិក៖ ប៉ារ៉ាបូល',
        intro: 'ប៉ារ៉ាបូលគឺជាសំណុំចំណុច $P(x, y)$ ក្នុងប្លង់ដែលមានចម្ងាយស្មើគ្នាពីចំណុចនឹង $F$ (កំណុំ) និងបន្ទាត់នឹង $\\Delta$ (បន្ទាត់ប្រាប់ទិស)៖ $PF = PH$។ មេរៀននេះសិក្សានិយមន័យធរណីមាត្រ សមីការស្តង់ដារអ័ក្សឆ្លុះឈរ អ័ក្សឆ្លុះដេក បន្ទាត់ប៉ះ លក្ខណៈចាំងពន្លឺ និងវិធីសង់លើសៀវភៅដោយបន្ទាត់ប៉ារ៉ាបូល។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab 1៖ ទាញចំណុច $P$ តាមបណ្តោយប៉ារ៉ាបូល ឬកែ $p$ រួចចុច «សង់តាមនិយមន័យ» ដើម្បីមើលបន្ទាត់កែងពី $H$ និងធ្នូដែកឈានបង្ហាញថា $PF = PH$ ជានិច្ច។',
          'Tab 2៖ ទាញកំពូល $V(h, k)$ និងកំណុំ $F$ នៃប៉ារ៉ាបូលអ័ក្សឆ្លុះឈរ $(x - h)^2 = 4p(y - k)$ ហើយសង្កេតទិសបើកឡើងលើ ($p > 0$) ឬចុះក្រោម ($p < 0$)។',
          'Tab 3៖ ទាញកំពូល $V(h, k)$ និងកំណុំ $F$ នៃប៉ារ៉ាបូលអ័ក្សឆ្លុះដេក $(y - k)^2 = 4p(x - h)$ ហើយសង្កេតទិសបើកទៅស្តាំ ($p > 0$) ឬឆ្វេង ($p < 0$)។',
          'Tab 4៖ ទាញចំណុចប៉ះ $M(x_0, y_0)$ ដើម្បីអានសមីការបន្ទាត់ប៉ះ រួចចុច «បាញ់កាំពន្លឺ» មើលកាំពន្លឺស្របអ័ក្សឆ្លុះចាំងចូលកំណុំ $F$។',
          'Tab 5៖ ជ្រើសទិសបើក (លើ/ក្រោម/ស្តាំ/ឆ្វេង) រួចចុច «សង់លើក្រដាសតាមជំហាន» ដើម្បីមើលការផ្ទឹមបន្ទាត់ប៉ារ៉ាបូលថ្លាលើ $V$ និងអ័ក្សឆ្លុះ រួចគូសខ្មៅដៃតាមគែមដូចលើសៀវភៅពិតៗ។'
        ],
        property: 'និយមន័យ៖ $PF = d(P, \\Delta)$។ អ័ក្សឆ្លុះឈរ៖ $(x - h)^2 = 4p(y - k)$ មានកំពូល $V(h, k)$, កំណុំ $F(h, k + p)$, បន្ទាត់ប្រាប់ទិស $y = k - p$។ អ័ក្សឆ្លុះដេក៖ $(y - k)^2 = 4p(x - h)$ មានកំណុំ $F(h + p, k)$, បន្ទាត់ប្រាប់ទិស $x = h - p$។',
        facts: [
          ['និយមន័យធរណីមាត្រ', '$PF = PH = d(P, \\Delta)$'],
          ['អ័ក្សឆ្លុះឈរ', '$(x - h)^2 = 4p(y - k)$ · $F(h, k+p)$ · $y = k-p$'],
          ['អ័ក្សឆ្លុះដេក', '$(y - k)^2 = 4p(x - h)$ · $F(h+p, k)$ · $x = h-p$'],
          ['បន្ទាត់ប៉ះត្រង់ $M(x_0, y_0)$', '$y - y_0 = y\'(x_0)(x - x_0)$']
        ],
        summary: [
          'ប៉ារ៉ាបូលជាសំណុំចំណុចដែល $PF = PH$ ដោយកំពូល $V$ ជាចំណុចកណ្តាលរវាង $F$ និង $\\Delta$។',
          'សមីការ $(x - h)^2 = 4p(y - k)$ មានអ័ក្សឆ្លុះឈរ $x = h$ ($p > 0$ បើកលើ, $p < 0$ បើកក្រោម)។',
          'សមីការ $(y - k)^2 = 4p(x - h)$ មានអ័ក្សឆ្លុះដេក $y = k$ ($p > 0$ បើកស្តាំ, $p < 0$ បើកឆ្វេង)។',
          'កាំពន្លឺឬរលកដែលស្របអ័ក្សឆ្លុះ ត្រូវចាំងប្រមូលផ្តុំត្រង់កំណុំ $F$ តែមួយ។'
        ],
        realLife: 'ចានផ្កាយរណប ចង្កៀងមុខរថយន្ត កញ្ចក់ប្រមូលពន្លឺព្រះអាទិត្យ និងខ្សែកាបស្ពានយោល សុទ្ធតែប្រើរាងប៉ារ៉ាបូល ដើម្បីប្រមូល ឬបាញ់ពន្លឺនិងរលកតាមកំណុំ $F$។'
      }
    }
  });

  /* ---------- English ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [ID]: 'Parabola: geometric definition PF = PH, vertical and horizontal standard equations, tangent line, reflection property and paper drawing with a parabolic ruler' },
    figToggle: {
      [ID]: {
        modes: ['1. Definition PF = PH', '2. Vertical axis', '3. Horizontal axis', '4. Tangent & reflection', '5. Parabola Ruler (Paper)', '6. Hide Equation (Quiz)', '7. Equation Plotter'],
        animPlay: '▶ Animate',
        animPlays: ['▶ Animate Construction', '▶ Sweep p', '▶ Sweep p', '▶ Shine Light Rays', '▶ Draw on Paper'],
        animStop: '⏹ Stop animation', animReplay: '↺ Replay',
        sp: 'Parameter p',
        rulerBtn: '🟠 French Curve', flipBtn: '⇄ Flip Side',
        oriLabels: ['↑ Up', '↓ Down', '→ Right', '← Left'],
        paperSteps: ['1. Plot vertex V & focus F', '2. Draw axis, directrix Δ & L₁, L₂', '3. Place orange French curve on Side 1', '4. Trace Side 1 (V → L₁) with pencil', '5. Flip French curve over to Side 2', '6. Trace Side 2 (V → L₂) to finish ✓'],
        openUp: 'Opens upwards (p > 0)', openDown: 'Opens downwards (p < 0)',
        openRight: 'Opens right (p > 0)', openLeft: 'Opens left (p < 0)',
        reflectDone: 'All parallel rays reflect to the focus F ✓',
        res1: 'Every point P on the parabola is equidistant from the focus F and the directrix Δ (PF = PH)',
        res2: 'The x term is squared ⇒ vertical axis x = h; p > 0 opens upwards, p < 0 opens downwards',
        res3: 'The y term is squared ⇒ horizontal axis y = k; p > 0 opens right, p < 0 opens left',
        res4: 'Tangent gradient m = x₀ / (2p), and every ray parallel to the axis reflects through the focus F',
        res5: 'Notebook method: plot V, F, L₁, L₂ → trace Side 1 with the orange French curve → flip it across the axis and trace Side 2'
      }
    },
    quiz: {
      [ID]: {
        q: 'A parabola has equation $x^2 = 8y$. What are its focus $F$ and directrix $\\Delta$?',
        options: ['$F(0, 2)$ and $\\Delta: y = -2$', '$F(2, 0)$ and $\\Delta: x = -2$', '$F(0, 8)$ and $\\Delta: y = -8$'],
        answer: 0,
        explain: 'Comparing $x^2 = 4py = 8y$ gives $4p = 8 \\Rightarrow p = 2$, so the focus is $F(0, 2)$ and the directrix is $y = -2$.'
      }
    }
  });

  GeoLab.extendLesson('en', ID, {
    challenges: [
      'In Tab 1 set $p = 1$ and drag $P$ to $x = 2$ so that $P(2, 1)$ and $PF = PH = 2$',
      'In Tab 2 drag the vertex $V$ to $(0, 0)$ and set $p = -1$ (opening downwards)',
      'In Tab 3 drag the vertex $V$ to $(1, 1)$ and set $p = 1$ to get $(y - 1)^2 = 4(x - 1)$',
      'In Tab 4 set $p = 1$ and drag $M$ to $x_0 = 2$ so that the tangent gradient is $m = 1$'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag the coloured points on the figure or the slider and watch the equation and distances update instantly (rows change with the tab)',
      rows: [
        { key: 'm1_eq', label: 'Parabola equation' }, { key: 'm1_F', label: 'Focus' }, { key: 'm1_dir', label: 'Directrix' },
        { key: 'm1_P', label: 'Point on parabola' }, { key: 'm1_PF', label: 'Distance $PF$' }, { key: 'm1_PH', label: 'Distance $PH$' }, { key: 'm1_res', label: 'Conclusion' },
        { key: 'm2_eq', label: 'Standard equation' }, { key: 'm2_V', label: 'Vertex $V(h, k)$' }, { key: 'm2_F', label: 'Focus $F(h, k+p)$' },
        { key: 'm2_dir', label: 'Directrix' }, { key: 'm2_axis', label: 'Axis of symmetry' }, { key: 'm2_open', label: 'Opening' }, { key: 'm2_lr', label: 'Latus rectum' }, { key: 'm2_res', label: 'Conclusion' },
        { key: 'm3_eq', label: 'Standard equation' }, { key: 'm3_V', label: 'Vertex $V(h, k)$' }, { key: 'm3_F', label: 'Focus $F(h+p, k)$' },
        { key: 'm3_dir', label: 'Directrix' }, { key: 'm3_axis', label: 'Axis of symmetry' }, { key: 'm3_open', label: 'Opening' }, { key: 'm3_lr', label: 'Latus rectum' }, { key: 'm3_res', label: 'Conclusion' },
        { key: 'm4_eq', label: 'Parabola equation' }, { key: 'm4_M', label: 'Tangent point $M(x_0, y_0)$' }, { key: 'm4_slope', label: 'Gradient' },
        { key: 'm4_tan', label: 'Tangent equation' }, { key: 'm4_F', label: 'Focus' }, { key: 'm4_res', label: 'Conclusion' },
        { key: 'm5_eq', label: 'Parabola equation' }, { key: 'm5_V', label: 'Vertex $V(h, k)$' }, { key: 'm5_F', label: 'Focus $F$' }, { key: 'm5_lr', label: 'Guide points $L_1, L_2$' }, { key: 'm5_res', label: 'Notebook steps' }
      ]
    },
    text: {
      title: 'Conic Sections: Parabola',
      intro: 'A parabola is the set of all points $P(x, y)$ in a plane that are equidistant from a fixed point $F$ (the focus) and a fixed line $\\Delta$ (the directrix): $PF = PH$. This lesson explores the geometric definition, vertical and horizontal standard equations, tangents, reflection and sketching on paper with a parabolic ruler.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: drag point $P$ along the parabola or adjust $p$, then press "Animate Construction" to watch the perpendicular from $H$ and compass arc prove $PF = PH$ everywhere.',
        'Tab 2: drag the vertex $V(h, k)$ and focus $F$ of the vertical parabola $(x - h)^2 = 4p(y - k)$ and see how $p > 0$ opens upwards and $p < 0$ opens downwards.',
        'Tab 3: drag the vertex $V(h, k)$ and focus $F$ of the horizontal parabola $(y - k)^2 = 4p(x - h)$ and see how $p > 0$ opens right and $p < 0$ opens left.',
        'Tab 4: drag the point of tangency $M(x_0, y_0)$ to read the tangent equation, then press "Shine Light Rays" to see parallel rays reflect into the focus $F$.',
        'Tab 5: choose any opening direction (up/down/right/left) and press "Draw on Paper" to watch the transparent parabola ruler align on $V$ and trace the curve with a pencil.'
      ],
      property: 'Definition: $PF = d(P, \\Delta)$. Vertical axis: $(x - h)^2 = 4p(y - k)$ has vertex $V(h, k)$, focus $F(h, k + p)$ and directrix $y = k - p$. Horizontal axis: $(y - k)^2 = 4p(x - h)$ has focus $F(h + p, k)$ and directrix $x = h - p$.',
      facts: [
        ['Geometric definition', '$PF = PH = d(P, \\Delta)$'],
        ['Vertical axis', '$(x - h)^2 = 4p(y - k)$ · $F(h, k+p)$ · $y = k-p$'],
        ['Horizontal axis', '$(y - k)^2 = 4p(x - h)$ · $F(h+p, k)$ · $x = h-p$'],
        ['Tangent at $M(x_0, y_0)$', '$y - y_0 = y\'(x_0)(x - x_0)$']
      ],
      summary: [
        'A parabola is the locus of points with $PF = PH$; the vertex $V$ is the midpoint between $F$ and $\\Delta$.',
        '$(x - h)^2 = 4p(y - k)$ has vertical symmetry axis $x = h$ ($p > 0$ up, $p < 0$ down).',
        '$(y - k)^2 = 4p(x - h)$ has horizontal symmetry axis $y = k$ ($p > 0$ right, $p < 0$ left).',
        'Every ray parallel to the axis of symmetry reflects directly through the focus $F$.'
      ],
      realLife: 'Satellite dishes, car headlights, solar concentrators and suspension bridge cables all use the parabolic shape to focus or project waves and light through the focus $F$.'
    }
  });

  /* =====================================================================
     មេរៀនទី ២ — អេលីប (ellipse-g12)
     យោងតាមសៀវភៅរូបមន្តសង្ខេប គណិតវិទ្យាថ្នាក់ទី ១២ NGS (កោនិក — អេលីប)៖
       ១) និយមន័យធរណីមាត្រ PF₁ + PF₂ = 2a និងចលនាសង់ដោយខ្សែចងកំណុំ + ធ្នូដែកឈាន
       ២) អេលីបអ័ក្សធំដេក (x − h)²/a² + (y − k)²/b² = 1
       ៣) អេលីបអ័ក្សធំឈរ (x − h)²/b² + (y − k)²/a² = 1
       ៤) បន្ទាត់ប៉ះ xx₀/a² + yy₀/b² = 1 និងលក្ខណៈចាំងរលកពី F₁ ទៅ F₂
     ===================================================================== */
  const ellC = (a, b) => Math.sqrt(Math.max(0, a * a - b * b));
  function ellPt(h, k, a, b, deg, horiz) {
    const r = (deg * Math.PI) / 180;
    return horiz
      ? { x: h + a * Math.cos(r), y: k + b * Math.sin(r) }
      : { x: h + b * Math.cos(r), y: k + a * Math.sin(r) };
  }
  function ellSum(P, h, k, c, horiz) {
    return horiz
      ? Math.hypot(P.x - (h - c), P.y - k) + Math.hypot(P.x - (h + c), P.y - k)
      : Math.hypot(P.x - h, P.y - (k - c)) + Math.hypot(P.x - h, P.y - (k + c));
  }
  function ellTangent(x0, y0, a, b) {
    if (Math.abs(y0) < 1e-6) return { x0, y0, vertical: true, m: Infinity, b: NaN, yAt: () => NaN };
    const m = -(b * b * x0) / (a * a * y0);
    const bInt = (b * b) / y0;
    return { x0, y0, vertical: false, m, b: bInt, yAt: (x) => m * x + bInt };
  }
  function eqEll(h, k, a, b, horiz) {
    const dx = horiz ? a * a : b * b, dy = horiz ? b * b : a * a;
    return `${shiftExpr('x', h)}²/${fm2(dx)} + ${shiftExpr('y', k)}²/${fm2(dy)} = 1`;
  }
  const ELL = [
    { init: () => ({ a: 5, b: 3, deg: 50 }) },
    { init: () => ({ h: 1, k: -0.5, a: 4, b: 2.5 }) },
    { init: () => ({ h: -1, k: 0.5, a: 4, b: 2.5 }) },
    { init: () => ({ a: 5, b: 3, deg: 55 }) },
    { init: () => ({ h: 0, k: 0, a: 4.5, b: 3, horiz: true }) }
  ];
  function ellFix(tab, st) {
    if (tab === 0) {
      st.a = clamp(half(+st.a || 5), 2, 6.5);
      st.b = clamp(half(+st.b || 3), 1, Math.min(5, st.a - 0.5));
      st.deg = ((Math.round(+st.deg || 0) % 360) + 360) % 360;
    } else if (tab === 1) {
      st.h = clamp(half(+st.h || 0), -2, 2);
      st.k = clamp(half(+st.k || 0), -1.5, 1.5);
      st.a = clamp(half(+st.a || 4), 2, 5.5);
      st.b = clamp(half(+st.b || 2.5), 1, Math.min(4, st.a - 0.5));
    } else if (tab === 2) {
      st.h = clamp(half(+st.h || 0), -2.5, 2.5);
      st.k = clamp(half(+st.k || 0), -1, 1);
      st.a = clamp(half(+st.a || 4), 2, 4.5);
      st.b = clamp(half(+st.b || 2.5), 1, Math.min(4, st.a - 0.5));
    } else if (tab === 4) {
      st.horiz = st.horiz !== false;
      st.h = clamp(half(+st.h || 0), -2, 2);
      st.k = clamp(half(+st.k || 0), -1, 1);
      st.a = clamp(half(+st.a || 4.5), 2, st.horiz ? 5.5 : 4.5);
      st.b = clamp(half(+st.b || 3), 1, Math.min(4, st.a - 0.5));
    } else {
      st.a = clamp(half(+st.a || 5), 2.5, 6);
      st.b = clamp(half(+st.b || 3), 1.5, Math.min(4.5, st.a - 0.5));
      st.deg = ((Math.round(+st.deg || 55) % 360) + 360) % 360;
    }
    return st;
  }
  function ellBad(tab, st0) {
    const st = ellFix(tab, Object.assign({}, st0));
    const pts = [];
    if (tab === 0) pts.push(ellPt(0, 0, st.a, st.b, st.deg, true), { x: st.a, y: 0 }, { x: 0, y: st.b });
    else if (tab === 1) pts.push({ x: st.h, y: st.k }, { x: st.h + st.a, y: st.k }, { x: st.h, y: st.k + st.b });
    else if (tab === 2) pts.push({ x: st.h, y: st.k }, { x: st.h, y: st.k + st.a }, { x: st.h + st.b, y: st.k });
    else if (tab === 4) pts.push({ x: st.h, y: st.k }, st.horiz ? { x: st.h + st.a, y: st.k } : { x: st.h, y: st.k + st.a }, st.horiz ? { x: st.h, y: st.k + st.b } : { x: st.h + st.b, y: st.k });
    else pts.push(ellPt(0, 0, st.a, st.b, st.deg, true), { x: st.a, y: 0 });
    return pts.filter((p) => { const q = toPx(p); return !(q.x >= 4 && q.x <= W - 4 && q.y >= 4 && q.y <= HT - 4); }).length;
  }

  /* ---------- បន្ទាត់គូសអេលីបពណ៌ទឹកក្រូចស្តង់ដារ (រូបបន្ទាត់កោងខាងស្តាំក្រោមក្នុងឈុត ៣ — គែមក្រៅចំ 1/4 អេលីប 0.0px) ---------- */
  const EFC_OUTER_D = 'M 90,22 C 90,48.5 57.8,70 18,70 C 4,70 -2,60 4,51 C 10,43 20,46 18,54 C 26,52 34,42 30,33 C 26,24 14,22 14,12 C 14,3 28,-2 42,2 C 54,5 60,16 54,24 C 50,29 43,27 45,21 C 56,16 74,4 86,2 C 92,1 90,11 90,22 Z';
  const EFC_HOLE_D = 'M 76,28 C 76,44 58,58 34,58 C 30,58 30,51 37,47 C 52,39 64,30 70,24 C 74,21 76,24 76,28 Z';
  const EFC_EDGE_D = 'M 88.6,22 C 88.6,47.5 57.2,68.6 18,68.6';
  function makeEllFrenchCurve(svg) {
    const gid = 'efc-grad-' + (++fcGradSeq);
    const defs = el('defs', {}, svg);
    const lg = el('linearGradient', { id: gid, x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#fb923c', 'stop-opacity': '0.72' }, lg);
    el('stop', { offset: '55%', 'stop-color': '#f97316', 'stop-opacity': '0.58' }, lg);
    el('stop', { offset: '100%', 'stop-color': '#ea580c', 'stop-opacity': '0.72' }, lg);
    const g = el('g', { 'pointer-events': 'none' }, svg);
    const rig = el('g', {}, g);
    el('path', { d: EFC_OUTER_D + ' ' + EFC_HOLE_D, fill: `url(#${gid})`, 'fill-rule': 'evenodd', stroke: '#c2410c', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, rig);
    el('path', { d: EFC_EDGE_D, fill: 'none', stroke: 'rgba(255,237,213,0.88)', 'stroke-width': 1.3, 'stroke-linecap': 'round' }, rig);
    el('circle', { cx: 44, cy: 34, r: 2.2, fill: 'rgba(255,237,213,0.9)', stroke: '#c2410c', 'stroke-width': 0.9 }, rig);
    // ផ្ចិតកាដ្រង់ក្នុងបន្ទាត់ O_fc=(18, 22), អ័ក្សធំ rx=72 → A=(90, 22), អ័ក្សតូច ry=48 → B=(18, 70)
    const OXf = 18, OYf = 22, RXf = 72, RYf = 48;
    return {
      g,
      /** ដាក់បន្ទាត់គូសអេលីបឱ្យគែមក្រៅ A→B ជាប់ចំកាដ្រង់អេលីប Vq→Bq (លម្អៀង 0.0px) */
      setQuad(O, Vq, Bq, transformStr) {
        const ux = (Vq.x - O.x) / RXf, uy = (Vq.y - O.y) / RXf;
        const vx = (Bq.x - O.x) / RYf, vy = (Bq.y - O.y) / RYf;
        const e = O.x - (ux * OXf + vx * OYf);
        const f = O.y - (uy * OXf + vy * OYf);
        rig.setAttribute('transform', `matrix(${ux.toFixed(4)},${uy.toFixed(4)},${vx.toFixed(4)},${vy.toFixed(4)},${e.toFixed(1)},${f.toFixed(1)})`);
        g.setAttribute('transform', transformStr || '');
      }
    };
  }
  function ellQuadEndpoints(h, k, a, b, horiz, qIdx) {
    // កាដ្រង់ទាំង ៤ ជុំវិញផ្ចិត O: q=0 (+,+), q=1 (−,+), q=2 (−,−), q=3 (+,−)
    const sx = (qIdx === 0 || qIdx === 3) ? 1 : -1;
    const sy = (qIdx === 0 || qIdx === 1) ? 1 : -1;
    const O = toPx({ x: h, y: k });
    const Vq = toPx(horiz ? { x: h + sx * a, y: k } : { x: h, y: k + sy * a });
    const Bq = toPx(horiz ? { x: h, y: k + sy * b } : { x: h + sx * b, y: k });
    return { O, Vq, Bq };
  }
  function ellCurveD(h, k, a, b, horiz, maxDeg) {
    const end = maxDeg == null ? 360 : maxDeg, N = Math.max(2, Math.round((end / 360) * 144));
    const pts = [];
    for (let i = 0; i <= N; i++) pts.push(toPx(ellPt(h, k, a, b, (end * i) / N, horiz)));
    return pts.map((q, i) => (i ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1)).join(' ') + (end >= 360 ? ' Z' : '');
  }

  /* Tab 1 — និយមន័យ PF₁ + PF₂ = 2a និងចលនាសង់ដោយខ្សែ + ធ្នូដែកឈាន */
  function mountEll1(stage, api, L) {
    let st = ELL[0].init();
    const svg = coordSvg(stage, L.aria);
    const curve = pathEl(svg, BLUE, 2.8);
    const traceCurve = pathEl(svg, BLUE, 3);
    const cArc1 = el('circle', { fill: 'none', stroke: ORANGE, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    const cArc2 = el('circle', { fill: 'none', stroke: PURP, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    const animEls = [traceCurve, cArc1, cArc2];
    animEls.forEach((n) => vis(n, false));

    const seg1 = line(svg, ORANGE, 2.3), seg2 = line(svg, PURP, 2.3);
    const f1Dot = el('circle', { r: 4.5, fill: RED }, svg);
    const f2Dot = el('circle', { r: 4.5, fill: RED }, svg);
    const lF1 = lbl(svg, 'F₁', { fill: RED, 'font-weight': 700 });
    const lF2 = lbl(svg, 'F₂', { fill: RED, 'font-weight': 700 });
    const lP = lbl(svg, 'P', { fill: BLUE, 'font-weight': 700 });
    const lA = lbl(svg, 'a', { fill: GREEN, 'font-weight': 700 });
    const lB = lbl(svg, 'b', { fill: TEAL, 'font-weight': 700 });
    const d1Lbl = valText(svg, ORANGE, 12), d2Lbl = valText(svg, PURP, 12);
    const banner = valText(svg, '#15803d', 13);
    const hP = makeHandle(svg, 'P'), hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B');
    hP.setAttribute('fill', BLUE); hA.setAttribute('fill', GREEN); hB.setAttribute('fill', TEAL);
    let an = null;

    function drawStatic(degVal, anim) {
      const a = st.a, b = st.b, c = ellC(a, b);
      const Pm = ellPt(0, 0, a, b, degVal, true);
      const F1 = toPx({ x: -c, y: 0 }), F2 = toPx({ x: c, y: 0 }), P = toPx(Pm);
      const A = toPx({ x: a, y: 0 }), B = toPx({ x: 0, y: b });
      const d1 = Math.hypot(Pm.x + c, Pm.y), d2 = Math.hypot(Pm.x - c, Pm.y);
      setLine(seg1, F1, P); setLine(seg2, F2, P);
      setPt(f1Dot, F1); setPt(f2Dot, F2);
      setPt(hP, P); setPt(hA, A); setPt(hB, B);
      place(lF1, F1.x, F1.y + 15); place(lF2, F2.x, F2.y + 15);
      place(lP, P.x + (Pm.x >= 0 ? 12 : -14), P.y + (Pm.y >= 0 ? -10 : 14));
      place(lA, A.x + 10, A.y - 10); place(lB, B.x + 12, B.y - 6);
      d1Lbl.textContent = fm2(d1); place(d1Lbl, (F1.x + P.x) / 2 - 6, (F1.y + P.y) / 2 - 8);
      d2Lbl.textContent = fm2(d2); place(d2Lbl, (F2.x + P.x) / 2 + 6, (F2.y + P.y) / 2 - 8);
      [hP, hA, hB].forEach((n) => vis(n, !anim));
      return { Pm, c, d1, d2, F1, F2, P };
    }

    function renderAnim(t) {
      const prog = ease(clamp(t / 0.88, 0, 1)), degCur = 360 * prog;
      vis(curve, false);
      traceCurve.setAttribute('d', ellCurveD(0, 0, st.a, st.b, true, Math.max(2, degCur))); vis(traceCurve, true);
      const { d1, d2, F1, F2 } = drawStatic(degCur, true);
      cArc1.setAttribute('cx', F1.x); cArc1.setAttribute('cy', F1.y); cArc1.setAttribute('r', String(d1 * SC));
      cArc2.setAttribute('cx', F2.x); cArc2.setAttribute('cy', F2.y); cArc2.setAttribute('r', String(d2 * SC));
      const fade = 1 - clamp((t - 0.88) / 0.12, 0, 1);
      [cArc1, cArc2].forEach((n) => { vis(n, fade > 0.01); n.style.opacity = String(fade); });
      banner.textContent = `PF₁ + PF₂ = ${fm2(d1)} + ${fm2(d2)} = ${fm2(2 * st.a)} ✓`;
      place(banner, W / 2, 16); vis(banner, true);
    }

    function update() {
      ellFix(0, st);
      animEls.forEach((n) => { vis(n, false); n.style.opacity = '1'; });
      vis(curve, true);
      curve.setAttribute('d', ellCurveD(0, 0, st.a, st.b, true));
      const { Pm, c, d1, d2 } = drawStatic(st.deg, false);
      banner.textContent = `PF₁ + PF₂ = ${fm2(d1)} + ${fm2(d2)} = ${fm2(2 * st.a)} = 2a`;
      place(banner, W / 2, 16); vis(banner, true);
      sA.set(st.a, `a = ${fm2(st.a)}`); sB.set(st.b, `b = ${fm2(st.b)}`);
      api.emit('m1_', {
        eq: eqEll(0, 0, st.a, st.b, true),
        abc: `a = ${fm2(st.a)}, b = ${fm2(st.b)}, c = ${fm2(c)}`,
        F: `F₁(−${fm2(c)}, 0), F₂(${fm2(c)}, 0)`,
        P: `P${ptStr(Pm.x, Pm.y)}`,
        sum: `${fm2(d1)} + ${fm2(d2)} = ${fm2(2 * st.a)} = 2a`,
        ecc: `e = c/a = ${fm2(c / st.a)}`,
        res: L.res1 || ''
      }, { a: st.a, b: st.b, c: round2(c), deg: st.deg });
    }

    an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[0] || L.animPlay }), renderAnim, () => update());
    attachDrag(svg, hP, (pt) => { an.stop(); const m = toMath(pt); st.deg = (Math.atan2(m.y / st.b, m.x / st.a) * 180) / Math.PI; ellFix(0, st); update(); });
    attachDrag(svg, hA, (pt) => { an.stop(); st.a = Math.abs(toMath(pt).x); ellFix(0, st); update(); });
    attachDrag(svg, hB, (pt) => { an.stop(); st.b = Math.abs(toMath(pt).y); ellFix(0, st); update(); });
    const sA = makeSlider(stage, L.sa || 'a', 2, 6.5, 0.5, (v) => { an.stop(); st.a = v; if (st.b >= st.a) st.b = st.a - 0.5; update(); });
    const sB = makeSlider(stage, L.sb || 'b', 1, 5, 0.5, (v) => { an.stop(); st.b = Math.min(v, st.a - 0.5); update(); });
    stage.appendChild(resetBar(L, () => { an.stop(); st = ELL[0].init(); update(); }, [an.btn]));
    update();
    return () => an.kill();
  }

  /* Tab 2 & Tab 3 — អេលីបអ័ក្សធំដេក (horiz=true) និងឈរ (horiz=false) */
  function mountEllAxis(horiz) {
    const tab = horiz ? 1 : 2, pref = horiz ? 'm2_' : 'm3_';
    return function (stage, api, L) {
      let st = ELL[tab].init(), showRuler = false, quad = 0;
      const svg = coordSvg(stage, L.aria);
      const majL = line(svg, GREEN, 1.8, { 'stroke-dasharray': '5 4' });
      const minL = line(svg, TEAL, 1.8, { 'stroke-dasharray': '5 4' });
      const curve = pathEl(svg, BLUE, 2.8);
      const efc = makeEllFrenchCurve(svg);
      vis(efc.g, false);
      const f1Dot = el('circle', { r: 4, fill: RED }, svg), f2Dot = el('circle', { r: 4, fill: RED }, svg);
      const lO = lbl(svg, 'O', { fill: PURP, 'font-weight': 700 });
      const lF1 = lbl(svg, 'F₁', { fill: RED, 'font-weight': 700 }), lF2 = lbl(svg, 'F₂', { fill: RED, 'font-weight': 700 });
      const lV = lbl(svg, 'V₁', { fill: GREEN, 'font-weight': 700 }), lB = lbl(svg, 'B₁', { fill: TEAL, 'font-weight': 700 });
      const banner = valText(svg, BLUE, 12.5);
      const hO = makeHandle(svg, 'O'), hV = makeHandle(svg, 'V'), hB = makeHandle(svg, 'B');
      hO.setAttribute('fill', PURP); hV.setAttribute('fill', GREEN); hB.setAttribute('fill', TEAL);
      let an = null;

      function draw(h, k, a, b, anim) {
        const c = ellC(a, b);
        curve.setAttribute('d', ellCurveD(h, k, a, b, horiz));
        const { O, Vq, Bq } = ellQuadEndpoints(h, k, a, b, horiz, quad);
        efc.setQuad(O, Vq, Bq, '');
        vis(efc.g, showRuler && !anim);
        const V1 = toPx(horiz ? { x: h + a, y: k } : { x: h, y: k + a });
        const V2 = toPx(horiz ? { x: h - a, y: k } : { x: h, y: k - a });
        const B1 = toPx(horiz ? { x: h, y: k + b } : { x: h + b, y: k });
        const B2 = toPx(horiz ? { x: h, y: k - b } : { x: h - b, y: k });
        const F1 = toPx(horiz ? { x: h - c, y: k } : { x: h, y: k - c });
        const F2 = toPx(horiz ? { x: h + c, y: k } : { x: h, y: k + c });
        setLine(majL, V2, V1); setLine(minL, B2, B1);
        setPt(f1Dot, F1); setPt(f2Dot, F2);
        setPt(hO, O); setPt(hV, V1); setPt(hB, B1);
        place(lO, O.x - 12, O.y + 14);
        place(lF1, F1.x + (horiz ? 0 : -14), F1.y + (horiz ? 14 : 4));
        place(lF2, F2.x + (horiz ? 0 : -14), F2.y + (horiz ? 14 : -4));
        place(lV, V1.x + 12, V1.y - 6); place(lB, B1.x + 12, B1.y - 6);
        [hO, hV, hB].forEach((n) => vis(n, !anim));
        banner.textContent = `${eqEll(h, k, a, b, horiz)}  (e = ${fm2(c / a)})`;
        place(banner, W / 2, 16);
        return c;
      }

      function renderAnim(t) {
        const bLo = 1, bHi = Math.max(1.5, st.a - 0.5);
        const w = t < 0.5 ? ease(t * 2) : 1 - ease((t - 0.5) * 2);
        draw(st.h, st.k, st.a, bLo + (bHi - bLo) * w, true);
      }

      function update() {
        ellFix(tab, st);
        const c = draw(st.h, st.k, st.a, st.b, false);
        stBtn.setAttribute('aria-pressed', String(showRuler));
        sA.set(st.a, `a = ${fm2(st.a)}`); sB.set(st.b, `b = ${fm2(st.b)}`);
        const verts = horiz
          ? `${ptStr(st.h - st.a, st.k)}, ${ptStr(st.h + st.a, st.k)}`
          : `${ptStr(st.h, st.k - st.a)}, ${ptStr(st.h, st.k + st.a)}`;
        const foci = horiz
          ? `${ptStr(st.h - c, st.k)}, ${ptStr(st.h + c, st.k)}`
          : `${ptStr(st.h, st.k - c)}, ${ptStr(st.h, st.k + c)}`;
        const cov = horiz
          ? `${ptStr(st.h, st.k - st.b)}, ${ptStr(st.h, st.k + st.b)}`
          : `${ptStr(st.h - st.b, st.k)}, ${ptStr(st.h + st.b, st.k)}`;
        api.emit(pref, {
          eq: eqEll(st.h, st.k, st.a, st.b, horiz),
          O: `O${ptStr(st.h, st.k)}`,
          V: verts, F: foci, B: cov,
          axes: `2a = ${fm2(2 * st.a)}, 2b = ${fm2(2 * st.b)}`,
          ecc: `c = ${fm2(c)}, e = ${fm2(c / st.a)}`,
          res: (horiz ? L.res2 : L.res3) || ''
        }, { h: st.h, k: st.k, a: st.a, b: st.b, c: round2(c) });
      }

      an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[tab] || L.animPlay }), renderAnim, () => update(), 4200);
      const stBtn = mkBtn(L.stencilBtn || '🟠 French Curve', () => { an.stop(); showRuler = !showRuler; update(); });
      const qBtn = mkBtn(L.flipBtn || '⇄ Next Side', () => { an.stop(); showRuler = true; quad = (quad + 1) % 4; update(); });
      attachDrag(svg, hO, (pt) => { an.stop(); const m = toMath(pt); st.h = m.x; st.k = m.y; ellFix(tab, st); update(); });
      attachDrag(svg, hV, (pt) => { an.stop(); const m = toMath(pt); st.a = Math.abs(horiz ? m.x - st.h : m.y - st.k); ellFix(tab, st); update(); });
      attachDrag(svg, hB, (pt) => { an.stop(); const m = toMath(pt); st.b = Math.abs(horiz ? m.y - st.k : m.x - st.h); ellFix(tab, st); update(); });
      const sA = makeSlider(stage, L.sa || 'a', 2, horiz ? 5.5 : 4.5, 0.5, (v) => { an.stop(); st.a = v; if (st.b >= st.a) st.b = st.a - 0.5; update(); });
      const sB = makeSlider(stage, L.sb || 'b', 1, 4, 0.5, (v) => { an.stop(); st.b = Math.min(v, st.a - 0.5); update(); });
      stage.appendChild(resetBar(L, () => { an.stop(); showRuler = false; quad = 0; st = ELL[tab].init(); update(); }, [an.btn, stBtn, qBtn]));
      update();
      return () => an.kill();
    };
  }

  /* Tab 4 — បន្ទាត់ប៉ះ និងលក្ខណៈចាំងរលកពី F₁ ទៅ F₂ */
  function mountEll4(stage, api, L) {
    let st = ELL[3].init();
    const svg = coordSvg(stage, L.aria);
    const curve = pathEl(svg, BLUE, 2.8);
    const tanL = line(svg, GREEN, 2.4);
    const ray1 = line(svg, ORANGE, 2.2), ray2 = line(svg, RED, 2.2);
    const waveDegs = [35, 115, 225, 315];
    const wIn = waveDegs.map(() => line(svg, ORANGE, 1.8, { 'stroke-dasharray': '5 3' }));
    const wOut = waveDegs.map(() => line(svg, RED, 1.8));
    const pulse = waveDegs.map(() => el('circle', { r: 4, fill: '#f59e0b', stroke: '#fff', 'stroke-width': 1.2 }, svg));
    const animEls = wIn.concat(wOut, pulse);
    animEls.forEach((n) => vis(n, false));

    const f1Dot = el('circle', { r: 4.5, fill: RED }, svg), f2Dot = el('circle', { r: 4.5, fill: RED }, svg);
    const lF1 = lbl(svg, 'F₁', { fill: RED, 'font-weight': 700 }), lF2 = lbl(svg, 'F₂', { fill: RED, 'font-weight': 700 });
    const lM = lbl(svg, 'M', { fill: GREEN, 'font-weight': 700 });
    const lT = valText(svg, GREEN, 12);
    const banner = valText(svg, '#15803d', 12.5);
    const hM = makeHandle(svg, 'M'), hA = makeHandle(svg, 'A');
    hM.setAttribute('fill', GREEN); hA.setAttribute('fill', BLUE);
    let an = null;

    function drawStatic(anim) {
      const a = st.a, b = st.b, c = ellC(a, b);
      const Mm = ellPt(0, 0, a, b, st.deg, true);
      const T = ellTangent(Mm.x, Mm.y, a, b);
      curve.setAttribute('d', ellCurveD(0, 0, a, b, true));
      const F1 = toPx({ x: -c, y: 0 }), F2 = toPx({ x: c, y: 0 }), M = toPx(Mm), A = toPx({ x: a, y: 0 });
      if (T.vertical) setLine(tanL, toPx({ x: T.x0, y: -6.2 }), toPx({ x: T.x0, y: 6.2 }));
      else setLine(tanL, toPx({ x: -8.3, y: T.yAt(-8.3) }), toPx({ x: 8.3, y: T.yAt(8.3) }));
      setLine(ray1, F1, M); setLine(ray2, M, F2);
      setPt(f1Dot, F1); setPt(f2Dot, F2); setPt(hM, M); setPt(hA, A);
      place(lF1, F1.x, F1.y + 15); place(lF2, F2.x, F2.y + 15);
      place(lM, M.x + (Mm.x >= 0 ? 12 : -14), M.y + (Mm.y >= 0 ? -10 : 14));
      lT.textContent = '(T)'; place(lT, clamp(M.x + 28, 24, W - 24), clamp(M.y - 16, 28, HT - 16));
      [hM, hA, tanL, ray1, ray2, lM, lT].forEach((n) => vis(n, !anim));
      return { Mm, T, c, F1, F2 };
    }

    function renderAnim(t) {
      const a = st.a, b = st.b, c = ellC(a, b);
      const F1 = toPx({ x: -c, y: 0 }), F2 = toPx({ x: c, y: 0 });
      drawStatic(true);
      waveDegs.forEach((deg, i) => {
        const Hm = ellPt(0, 0, a, b, deg, true), H = toPx(Hm);
        const d1 = Math.hypot(Hm.x + c, Hm.y), total = 2 * a, frac = d1 / total;
        const dist = t * total;
        if (dist <= d1) {
          const u = dist / d1;
          const cur = { x: F1.x + (H.x - F1.x) * u, y: F1.y + (H.y - F1.y) * u };
          setLine(wIn[i], F1, cur); vis(wIn[i], true); vis(wOut[i], false);
          setPt(pulse[i], cur); vis(pulse[i], true);
        } else {
          const u = clamp((t - frac) / (1 - frac), 0, 1);
          const cur = { x: H.x + (F2.x - H.x) * u, y: H.y + (F2.y - H.y) * u };
          setLine(wIn[i], F1, H); vis(wIn[i], true);
          setLine(wOut[i], H, cur); vis(wOut[i], true);
          setPt(pulse[i], cur); vis(pulse[i], true);
        }
      });
      banner.textContent = L.reflectDone || 'All waves from F₁ arrive at F₂ simultaneously ✓';
      place(banner, W / 2, 16); vis(banner, true);
    }

    function update() {
      ellFix(3, st);
      animEls.forEach((n) => vis(n, false));
      const { Mm, T, c } = drawStatic(false);
      let tanEq;
      if (T.vertical) tanEq = `x = ${sNum(T.x0)}`;
      else if (Math.abs(T.m) < 1e-6) tanEq = `y = ${sNum(T.y0)}`;
      else {
        const bStr = Math.abs(T.b) < 1e-6 ? '' : T.b > 0 ? ` + ${fm2(T.b)}` : ` − ${fm2(-T.b)}`;
        tanEq = `y = ${sNum(T.m)}x${bStr}`;
      }
      banner.textContent = `(T): ${tanEq}`;
      place(banner, W / 2, 16); vis(banner, true);
      sA.set(st.a, `a = ${fm2(st.a)}`);
      api.emit('m4_', {
        eq: eqEll(0, 0, st.a, st.b, true),
        M: `M${ptStr(Mm.x, Mm.y)}`,
        std: `(${sNum(Mm.x)})x/${fm2(st.a * st.a)} + (${sNum(Mm.y)})y/${fm2(st.b * st.b)} = 1`,
        tan: `(T): ${tanEq}`,
        F: `F₁(−${fm2(c)}, 0), F₂(${fm2(c)}, 0)`,
        res: L.res4 || ''
      }, { a: st.a, b: st.b, deg: st.deg, x0: round2(Mm.x), y0: round2(Mm.y) });
    }

    an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[3] || L.animPlay }), renderAnim, () => update(), 4200);
    attachDrag(svg, hM, (pt) => { an.stop(); const m = toMath(pt); st.deg = (Math.atan2(m.y / st.b, m.x / st.a) * 180) / Math.PI; ellFix(3, st); update(); });
    attachDrag(svg, hA, (pt) => { an.stop(); st.a = Math.abs(toMath(pt).x); ellFix(3, st); update(); });
    const sA = makeSlider(stage, L.sa || 'a', 2.5, 6, 0.5, (v) => { an.stop(); st.a = v; if (st.b >= st.a) st.b = st.a - 0.5; update(); });
    stage.appendChild(resetBar(L, () => { an.stop(); st = ELL[3].init(); update(); }, [an.btn]));
    update();
    return () => an.kill();
  }

  /* =====================================================================
     Tab 5 — សង់អេលីបលើក្រដាសដោយ «បន្ទាត់គូសអេលីបពណ៌ទឹកក្រូច» (គូសម្តង ១ កាដ្រង់ ហើយត្រឡប់ ៤ ដង)
     ===================================================================== */
  function mountEll5(stage, api, L) {
    let st = ELL[4].init(), showRuler = true, quad = 0;
    const svg = coordSvg(stage, L.aria);
    const box = el('rect', { fill: 'rgba(20,184,166,0.05)', stroke: TEAL, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    const majL = line(svg, GREEN, 1.7, { 'stroke-dasharray': '5 4' });
    const minL = line(svg, TEAL, 1.7, { 'stroke-dasharray': '5 4' });
    const curve = pathEl(svg, BLUE, 2.8);
    const qPaths = [0, 1, 2, 3].map(() => pathEl(svg, BLUE, 3));
    qPaths.forEach((n) => vis(n, false));
    const efc = makeEllFrenchCurve(svg);
    const pencil = makePencil(svg);
    const v2Dot = el('circle', { r: 3.6, fill: GREEN }, svg), b2Dot = el('circle', { r: 3.6, fill: TEAL }, svg);
    const lO = lbl(svg, 'O', { fill: PURP, 'font-weight': 700 });
    const lV1 = lbl(svg, 'V₁', { fill: GREEN, 'font-weight': 700 }), lV2 = lbl(svg, 'V₂', { fill: GREEN, 'font-weight': 700 });
    const lB1 = lbl(svg, 'B₁', { fill: TEAL, 'font-weight': 700 }), lB2 = lbl(svg, 'B₂', { fill: TEAL, 'font-weight': 700 });
    const banner = valText(svg, '#c2410c', 12.2);
    const hO = makeHandle(svg, 'O'), hV = makeHandle(svg, 'V'), hB = makeHandle(svg, 'B');
    hO.setAttribute('fill', PURP); hV.setAttribute('fill', GREEN); hB.setAttribute('fill', TEAL);
    let an = null;

    function quadArcPts(h, k, a, b, horiz, qIdx, prog) {
      const d0 = qIdx * 90, pts = [], N = 24, span = 90 * (prog == null ? 1 : prog);
      for (let i = 0; i <= N; i++) pts.push(toPx(ellPt(h, k, a, b, d0 + (span * i) / N, horiz)));
      return pts;
    }
    function setGuides(anim) {
      const { h, k, a, b, horiz } = st;
      const rx = horiz ? a : b, ry = horiz ? b : a;
      const tl = toPx({ x: h - rx, y: k + ry });
      box.setAttribute('x', tl.x); box.setAttribute('y', tl.y);
      box.setAttribute('width', 2 * rx * SC); box.setAttribute('height', 2 * ry * SC);
      const O = toPx({ x: h, y: k });
      const V1 = toPx(horiz ? { x: h + a, y: k } : { x: h, y: k + a });
      const V2 = toPx(horiz ? { x: h - a, y: k } : { x: h, y: k - a });
      const B1 = toPx(horiz ? { x: h, y: k + b } : { x: h + b, y: k });
      const B2 = toPx(horiz ? { x: h, y: k - b } : { x: h - b, y: k });
      setLine(majL, V2, V1); setLine(minL, B2, B1);
      setPt(v2Dot, V2); setPt(b2Dot, B2);
      setPt(hO, O); setPt(hV, V1); setPt(hB, B1);
      place(lO, O.x - 12, O.y + 14);
      place(lV1, V1.x + 12, V1.y - 6); place(lV2, V2.x - 14, V2.y - 6);
      place(lB1, B1.x + 12, B1.y - 6); place(lB2, B2.x + 12, B2.y + 12);
      [hO, hV, hB].forEach((n) => vis(n, !anim));
      return { O, V1, V2, B1, B2 };
    }

    function renderAnim(t) {
      // ៦ ជំហានគូសអេលីបលើសៀវភៅ៖ ១) ដៅ O, V, B → ២) ប្រអប់ព្រាង 2a×2b → ៣-៦) គូសម្តង ១ កាដ្រង់ ហើយត្រឡប់បន្ទាត់ ៤ ដង
      const { h, k, a, b, horiz } = st;
      const { O } = setGuides(true);
      vis(curve, false);
      const s2 = clamp((t - 0.10) / 0.10, 0, 1);
      [box, majL, minL].forEach((n) => { vis(n, t >= 0.10); n.style.opacity = String(s2); });

      if (t < 0.22) {
        qPaths.forEach((n) => vis(n, false)); vis(efc.g, false); vis(pencil.g, false);
      } else if (t < 0.94) {
        const qT = (t - 0.22) / 0.72, idx = Math.min(3, Math.floor(qT * 4)), loc = qT * 4 - idx;
        for (let j = 0; j < 4; j++) {
          if (j < idx) { qPaths[j].setAttribute('d', ptsToD(quadArcPts(h, k, a, b, horiz, j, 1))); vis(qPaths[j], true); }
          else if (j > idx) vis(qPaths[j], false);
        }
        const cur = ellQuadEndpoints(h, k, a, b, horiz, idx);
        if (loc < 0.30) {
          // រំកិល / ត្រឡប់បន្ទាត់គូសអេលីបមកកាដ្រង់ទី idx + 1
          const fp = ease(loc / 0.30);
          if (idx === 0) {
            const dx = (1 - fp) * 52, dy = (1 - fp) * -36;
            efc.setQuad(cur.O, cur.Vq, cur.Bq, `translate(${dx.toFixed(1)},${dy.toFixed(1)})`);
            vis(efc.g, true); efc.g.style.opacity = String(fp);
          } else {
            const prev = ellQuadEndpoints(h, k, a, b, horiz, idx - 1);
            const flipH = (idx === 2); // Q1→Q2 ឆ្លងអ័ក្សឈរ, Q2→Q3 ឆ្លងអ័ក្សដេក, Q3→Q4 ឆ្លងអ័ក្សឈរ
            const sc = Math.max(0.05, Math.abs(1 - 2 * fp));
            const tr = flipH
              ? `translate(${O.x.toFixed(1)},${O.y.toFixed(1)}) scale(1,${sc.toFixed(3)}) translate(${(-O.x).toFixed(1)},${(-O.y).toFixed(1)})`
              : `translate(${O.x.toFixed(1)},${O.y.toFixed(1)}) scale(${sc.toFixed(3)},1) translate(${(-O.x).toFixed(1)},${(-O.y).toFixed(1)})`;
            const src = fp >= 0.5 ? cur : prev;
            efc.setQuad(src.O, src.Vq, src.Bq, tr); vis(efc.g, true); efc.g.style.opacity = '1';
          }
          vis(qPaths[idx], false); vis(pencil.g, false);
        } else {
          // ខ្មៅដៃគូសកាដ្រង់ទី idx + 1 តាមគែមក្រៅបន្ទាត់គូសអេលីប
          const dr = ease((loc - 0.30) / 0.70);
          efc.setQuad(cur.O, cur.Vq, cur.Bq, ''); vis(efc.g, true); efc.g.style.opacity = '1';
          const pts = quadArcPts(h, k, a, b, horiz, idx, dr);
          qPaths[idx].setAttribute('d', ptsToD(pts)); vis(qPaths[idx], true);
          if (pts.length) { pencil.at(pts[pts.length - 1], O); vis(pencil.g, true); }
        }
      } else {
        const lift = clamp((t - 0.94) / 0.06, 0, 1);
        for (let j = 0; j < 4; j++) { qPaths[j].setAttribute('d', ptsToD(quadArcPts(h, k, a, b, horiz, j, 1))); vis(qPaths[j], true); }
        const last = ellQuadEndpoints(h, k, a, b, horiz, 3);
        efc.setQuad(last.O, last.Vq, last.Bq, `translate(${(lift * 48).toFixed(1)},${(lift * 32).toFixed(1)})`);
        vis(efc.g, lift < 0.99); efc.g.style.opacity = String(1 - lift); vis(pencil.g, false);
      }
      const steps = L.paperSteps || [
        '1. Plot centre O & 4 vertices V₁, V₂, B₁, B₂',
        '2. Draw 2a × 2b guide box & axes',
        '3. Trace Quadrant 1 with orange French curve',
        '4. Flip curve → Trace Quadrant 2',
        '5. Flip curve → Trace Quadrant 3',
        '6. Flip curve → Trace Quadrant 4 ✓'
      ];
      const stepIdx = t < 0.10 ? 0 : t < 0.22 ? 1 : Math.min(5, 2 + Math.floor(((t - 0.22) / 0.72) * 4));
      banner.textContent = steps[stepIdx];
      place(banner, W / 2, 16);
    }

    function update() {
      ellFix(4, st);
      [box, majL, minL, curve].forEach((n) => { vis(n, true); n.style.opacity = '1'; });
      qPaths.forEach((n) => vis(n, false)); vis(pencil.g, false);
      setGuides(false);
      const { h, k, a, b, horiz } = st;
      curve.setAttribute('d', ellCurveD(h, k, a, b, horiz));
      const qE = ellQuadEndpoints(h, k, a, b, horiz, quad);
      efc.setQuad(qE.O, qE.Vq, qE.Bq, '');
      vis(efc.g, showRuler); efc.g.style.opacity = '1';
      rBtn.setAttribute('aria-pressed', String(showRuler));
      oBtns.forEach((btn, j) => btn.setAttribute('aria-pressed', String((j === 0) === horiz)));
      const c = ellC(a, b);
      banner.textContent = `${eqEll(h, k, a, b, horiz)}  (Q${quad + 1}/4)`;
      place(banner, W / 2, 16);
      sA.set(a, `a = ${fm2(a)}`); sB.set(b, `b = ${fm2(b)}`);
      const verts = horiz ? `${ptStr(h - a, k)}, ${ptStr(h + a, k)}` : `${ptStr(h, k - a)}, ${ptStr(h, k + a)}`;
      const cov = horiz ? `${ptStr(h, k - b)}, ${ptStr(h, k + b)}` : `${ptStr(h - b, k)}, ${ptStr(h + b, k)}`;
      api.emit('m5_', {
        eq: eqEll(h, k, a, b, horiz),
        O: `O${ptStr(h, k)}`, V: verts, B: cov,
        axes: `2a = ${fm2(2 * a)}, 2b = ${fm2(2 * b)} (c = ${fm2(c)})`,
        res: L.res5 || ''
      }, { h, k, a, b, horiz });
    }

    an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[4] || L.animPlay }), renderAnim, () => update(), 11000);
    const rBtn = mkBtn(L.stencilBtn || '🟠 Ellipse Curve', () => { an.stop(); showRuler = !showRuler; update(); });
    const qBtn = mkBtn(L.flipBtn || '⇄ Next Quadrant', () => { an.stop(); showRuler = true; quad = (quad + 1) % 4; update(); });
    const oriBar = document.createElement('div'); oriBar.className = 'fig-controls';
    const oLabels = L.oriLabels || ['↔ Horizontal', '↕ Vertical'];
    const oBtns = [true, false].map((hz, i) => {
      const btn = mkBtn(oLabels[i], () => { an.stop(); st.horiz = hz; ellFix(4, st); update(); });
      oriBar.appendChild(btn); return btn;
    });
    stage.appendChild(oriBar);
    attachDrag(svg, hO, (pt) => { an.stop(); const m = toMath(pt); st.h = m.x; st.k = m.y; ellFix(4, st); update(); });
    attachDrag(svg, hV, (pt) => { an.stop(); const m = toMath(pt); st.a = Math.abs(st.horiz ? m.x - st.h : m.y - st.k); ellFix(4, st); update(); });
    attachDrag(svg, hB, (pt) => { an.stop(); const m = toMath(pt); st.b = Math.abs(st.horiz ? m.y - st.k : m.x - st.h); ellFix(4, st); update(); });
    const sA = makeSlider(stage, L.sa || 'a', 2, 5.5, 0.5, (v) => { an.stop(); st.a = v; if (st.b >= st.a) st.b = st.a - 0.5; update(); });
    const sB = makeSlider(stage, L.sb || 'b', 1, 4, 0.5, (v) => { an.stop(); st.b = Math.min(v, st.a - 0.5); update(); });
    stage.appendChild(resetBar(L, () => { an.stop(); showRuler = true; quad = 0; st = ELL[4].init(); update(); }, [an.btn, rBtn, qBtn]));
    update();
    return () => an.kill();
  }

  const EID = 'ellipse-g12';
  Construct2D.register(EID, withModes([mountEll1, mountEllAxis(true), mountEllAxis(false), mountEll4, mountEll5, ciQuiz('ellipse'), ciPlot('ellipse')]));
  Object.assign(window.Grade1012B1, { ellC, ellPt, ellSum, ellTangent, ellFix, ellBad, eqEll, ELL });

  /* ---------- ភាសាខ្មែរ (អេលីប) ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [EID]: 'អេលីប៖ និយមន័យ PF₁ + PF₂ = 2a សមីការអ័ក្សធំដេក អ័ក្សធំឈរ បន្ទាត់ប៉ះ និងការសង់លើក្រដាសដោយបន្ទាត់គូសអេលីបពណ៌ទឹកក្រូច' },
    figToggle: {
      [EID]: {
        modes: ['1. និយមន័យ PF₁ + PF₂ = 2a', '2. អ័ក្សធំដេក', '3. អ័ក្សធំឈរ', '4. បន្ទាត់ប៉ះ និងចាំងរលក', '5. បន្ទាត់គូសអេលីប (លើក្រដាស)', '6. លាក់សមីការ (Quiz)', '7. បញ្ចូលសមីការ (Plotter)'],
        animPlay: '▶ មើលចលនា',
        animPlays: ['▶ សង់ដោយខ្សែចងកំណុំ', '▶ ប្តូរភាពសំប៉ែត e', '▶ ប្តូរភាពសំប៉ែត e', '▶ បាញ់រលកពី F₁ ទៅ F₂', '▶ សង់លើក្រដាស ៤ កាដ្រង់'],
        animStop: '⏹ បិទចលនា', animReplay: '↺ មើលម្តងទៀត',
        sa: 'កន្លះអ័ក្សធំ a', sb: 'កន្លះអ័ក្សតូច b',
        stencilBtn: '🟠 បន្ទាត់គូសអេលីប', flipBtn: '⇄ ត្រឡប់កាដ្រង់បន្ទាប់',
        oriLabels: ['↔ អ័ក្សធំដេក', '↕ អ័ក្សធំឈរ'],
        paperSteps: ['១. ដៅផ្ចិត O និងកំពូលទាំង ៤ (V₁, V₂, B₁, B₂)', '២. គូសប្រអប់ព្រាង 2a × 2b និងអ័ក្សទាំងពីរ', '៣. ដាក់បន្ទាត់គូសអេលីប → គូសកាដ្រង់ទី ១', '៤. ត្រឡប់បន្ទាត់ → គូសកាដ្រង់ទី ២', '៥. ត្រឡប់បន្ទាត់ → គូសកាដ្រង់ទី ៣', '៦. ត្រឡប់បន្ទាត់ → គូសកាដ្រង់ទី ៤ បញ្ចប់អេលីប ✓'],
        reflectDone: 'រលកគ្រប់ទិសពី F₁ មកដល់ F₂ ព្រមគ្នា ✓',
        res1: 'ផលបូកចម្ងាយពីគ្រប់ចំណុច P លើអេលីបទៅកំណុំទាំងពីរថេរជានិច្ច៖ PF₁ + PF₂ = 2a (ដោយ c² = a² − b²)',
        res2: 'ភាគបែងធំ a² នៅក្រោម (x − h)² ⇒ អ័ក្សធំដេក (ស្របអ័ក្ស Ox) ហើយកំណុំស្ថិតលើបន្ទាត់ y = k',
        res3: 'ភាគបែងធំ a² នៅក្រោម (y − k)² ⇒ អ័ក្សធំឈរ (ស្របអ័ក្ស Oy) ហើយកំណុំស្ថិតលើបន្ទាត់ x = h',
        res4: 'បន្ទាត់ប៉ះត្រង់ M(x₀, y₀) មានសមីការ xx₀/a² + yy₀/b² = 1 ហើយរលកចេញពី F₁ ចាំងចូល F₂ ព្រមគ្នា',
        res5: 'វិធីគូសលើសៀវភៅ៖ ដៅ O និងកំពូល ៤ → គូសប្រអប់ព្រាង 2a×2b → ផ្ទឹមបន្ទាត់កោងពណ៌ទឹកក្រូចគូសម្តង ១ កាដ្រង់ ហើយត្រឡប់ ៤ ដង'
      }
    },
    quiz: {
      [EID]: {
        q: 'អេលីបមានសមីការ $\\frac{x^2}{25} + \\frac{y^2}{9} = 1$។ តើចម្ងាយកំណុំ $c$ និងកំណុំទាំងពីរជាអ្វី?',
        options: ['$c = 4$, $F_1(-4, 0)$ និង $F_2(4, 0)$', '$c = 4$, $F_1(0, -4)$ និង $F_2(0, 4)$', '$c = \\sqrt{34}$, $F_1(-\\sqrt{34}, 0)$ និង $F_2(\\sqrt{34}, 0)$'],
        answer: 0,
        explain: 'យើងមាន $a^2 = 25, b^2 = 9$ (ភាគបែងធំនៅក្រោម $x^2$ ⇒ អ័ក្សធំដេក) ដូច្នេះ $c = \\sqrt{a^2 - b^2} = \\sqrt{25 - 9} = 4$ ហើយកំណុំគឺ $F_1(-4, 0)$ និង $F_2(4, 0)$។'
      }
    }
  });

  GeoLab.registerLesson({
    id: EID, section: '2d', category: 'conics', grade: { from: 12, to: 12 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab 1 កែឱ្យ $a = 5, b = 3$ ដើម្បីបាន $c = 4$ និង $PF_1 + PF_2 = 10$' }, test: (r) => r.mode === 1 && r.a === 5 && r.b === 3 },
      { text: { km: 'ក្នុង Tab 2 ទាញផ្ចិត $O$ ទៅ $(0, 0)$ និងកំណត់ $a = 5, b = 4$ ដើម្បីបាន $c = 3$' }, test: (r) => r.mode === 2 && r.h === 0 && r.k === 0 && r.a === 5 && r.b === 4 },
      { text: { km: 'ក្នុង Tab 3 ទាញផ្ចិត $O$ ទៅ $(0, 0)$ និងកំណត់ $a = 4, b = 2$ (អ័ក្សធំឈរ)' }, test: (r) => r.mode === 3 && r.h === 0 && r.k === 0 && r.a === 4 && r.b === 2 },
      { text: { km: 'ក្នុង Tab 4 ទាញចំណុចប៉ះ $M$ ទៅកំពូលលើ ($y_0 = b$) ដើម្បីឱ្យបន្ទាត់ប៉ះដេក $y = b$' }, test: (r) => r.mode === 4 && Math.abs(r.x0) < 0.25 && r.y0 > 0 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញចំណុចពណ៌លើរូប ឬ slider ហើយមើលសមីការ កំណុំ និងផលបូកចម្ងាយប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាម Tab)',
        rows: [
          { key: 'm1_eq', label: 'សមីការអេលីប' }, { key: 'm1_abc', label: 'ប៉ារ៉ាម៉ែត្រ $a, b, c$' }, { key: 'm1_F', label: 'កំណុំទាំងពីរ' },
          { key: 'm1_P', label: 'ចំណុចលើអេលីប' }, { key: 'm1_sum', label: 'ផលបូក $PF_1 + PF_2$' }, { key: 'm1_ecc', label: 'ភាពសំប៉ែត $e$' }, { key: 'm1_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm2_eq', label: 'សមីការស្តង់ដារ' }, { key: 'm2_O', label: 'ផ្ចិត $O(h, k)$' }, { key: 'm2_V', label: 'កំពូលអ័ក្សធំ $V$' },
          { key: 'm2_F', label: 'កំណុំ $F_1, F_2$' }, { key: 'm2_B', label: 'កំពូលអ័ក្សតូច $B$' }, { key: 'm2_axes', label: 'ប្រវែងអ័ក្សធំ-តូច' }, { key: 'm2_ecc', label: '$c$ និង $e$' }, { key: 'm2_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm3_eq', label: 'សមីការស្តង់ដារ' }, { key: 'm3_O', label: 'ផ្ចិត $O(h, k)$' }, { key: 'm3_V', label: 'កំពូលអ័ក្សធំ $V$' },
          { key: 'm3_F', label: 'កំណុំ $F_1, F_2$' }, { key: 'm3_B', label: 'កំពូលអ័ក្សតូច $B$' }, { key: 'm3_axes', label: 'ប្រវែងអ័ក្សធំ-តូច' }, { key: 'm3_ecc', label: '$c$ និង $e$' }, { key: 'm3_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm4_eq', label: 'សមីការអេលីប' }, { key: 'm4_M', label: 'ចំណុចប៉ះ $M(x_0, y_0)$' }, { key: 'm4_std', label: 'ទម្រង់ $xx_0/a^2 + yy_0/b^2 = 1$' },
          { key: 'm4_tan', label: 'សមីការបន្ទាត់ប៉ះ' }, { key: 'm4_F', label: 'កំណុំទាំងពីរ' }, { key: 'm4_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm5_eq', label: 'សមីការអេលីប' }, { key: 'm5_O', label: 'ផ្ចិត $O(h, k)$' }, { key: 'm5_V', label: 'កំពូលអ័ក្សធំ $V_1, V_2$' }, { key: 'm5_B', label: 'កំពូលអ័ក្សតូច $B_1, B_2$' }, { key: 'm5_axes', label: 'ប្រអប់ព្រាង $2a \times 2b$' }, { key: 'm5_res', label: 'វិធីគូសលើសៀវភៅ' }
        ]
      }
    },
    text: {
      km: {
        title: 'កោនិក៖ អេលីប',
        intro: 'អេលីបគឺជាសំណុំចំណុច $P(x, y)$ ក្នុងប្លង់ដែលផលបូកចម្ងាយពី $P$ ទៅចំណុចនឹងពីរ $F_1, F_2$ (កំណុំ) ស្មើនឹងចំនួនថេរ $2a$ ($2a > F_1F_2$)៖ $PF_1 + PF_2 = 2a$។ មេរៀននេះសិក្សានិយមន័យធរណីមាត្រ សមីការអ័ក្សធំដេក អ័ក្សធំឈរ បន្ទាត់ប៉ះ លក្ខណៈចាំងរលក និងវិធីគូសលើសៀវភៅដោយបន្ទាត់កោង។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab 1៖ ទាញចំណុច $P$ ជុំវិញអេលីប ឬកែ $a, b$ រួចចុច «សង់ដោយខ្សែចងកំណុំ» ដើម្បីមើលធ្នូដែកឈាន និងផលបូក $PF_1 + PF_2 = 2a$ ថេរជានិច្ច។',
          'Tab 2៖ ទាញផ្ចិត $O(h, k)$ កំពូល $V_1$ និង $B_1$ នៃអេលីបអ័ក្សធំដេក $\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1$ ($a > b$) ហើយសង្កេតភាពសំប៉ែត $e = c/a$។',
          'Tab 3៖ ប្រៀបធៀបជាមួយអេលីបអ័ក្សធំឈរ $\\frac{(x-h)^2}{b^2} + \\frac{(y-k)^2}{a^2} = 1$ ដែលភាគបែងធំ $a^2$ ស្ថិតនៅក្រោមតួ $y$។',
          'Tab 4៖ ទាញចំណុចប៉ះ $M(x_0, y_0)$ ដើម្បីអានសមីការបន្ទាត់ប៉ះ រួចចុច «បាញ់រលកពី $F_1$ ទៅ $F_2$» មើលរលកគ្រប់ទិសមកដល់កំណុំ $F_2$ ព្រមគ្នា។',
          'Tab 5៖ ចុច «សង់លើក្រដាស ៤ កាដ្រង់» ដើម្បីមើលការផ្ទឹមបន្ទាត់គូសអេលីបពណ៌ទឹកក្រូចគូសម្តង ១ កាដ្រង់ ហើយត្រឡប់ ៤ ដងជុំវិញផ្ចិត $O$។'
        ],
        property: 'និយមន័យ៖ $PF_1 + PF_2 = 2a$ ដោយ $a > b > 0$ និង $c^2 = a^2 - b^2$។ អ័ក្សធំដេក៖ $\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1$។ អ័ក្សធំឈរ៖ $\\frac{(x-h)^2}{b^2} + \\frac{(y-k)^2}{a^2} = 1$។ បន្ទាត់ប៉ះត្រង់ $M(x_0, y_0)$ (ផ្ចិត $O(0,0)$)៖ $\\frac{xx_0}{a^2} + \\frac{yy_0}{b^2} = 1$។',
        facts: [
          ['និយមន័យ និងទំនាក់ទំនង $a,b,c$', '$PF_1 + PF_2 = 2a$ · $c^2 = a^2 - b^2$ · $0 < e = \\frac{c}{a} < 1$'],
          ['អ័ក្សធំដេក', '$\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1$ · $F(h \\pm c, k)$ · $V(h \\pm a, k)$'],
          ['អ័ក្សធំឈរ', '$\\frac{(x-h)^2}{b^2} + \\frac{(y-k)^2}{a^2} = 1$ · $F(h, k \\pm c)$ · $V(h, k \\pm a)$'],
          ['បន្ទាត់ប៉ះត្រង់ $M(x_0, y_0)$', '$\\frac{xx_0}{a^2} + \\frac{yy_0}{b^2} = 1$ (ផ្ចិត $(0, 0)$)']
        ],
        summary: [
          'គ្រប់ចំណុច $P$ លើអេលីបផ្ទៀងផ្ទាត់ $PF_1 + PF_2 = 2a$ ដោយ $a$ ជាកន្លះអ័ក្សធំ, $b$ ជាកន្លះអ័ក្សតូច និង $c = \\sqrt{a^2 - b^2}$។',
          'សម្គាល់ទិសអ័ក្សធំតាមភាគបែងធំ $a^2$៖ នៅក្រោម $x^2$ គឺអ័ក្សធំដេក, នៅក្រោម $y^2$ គឺអ័ក្សធំឈរ។',
          'ភាពសំប៉ែត $e = c/a \\in (0, 1)$៖ $e$ កាន់តែខិតជិត $0$ រាងកាន់តែមូល, ខិតជិត $1$ កាន់តែសំប៉ែត។',
          'រលកសំឡេង ឬពន្លឺដែលចេញពីកំណុំ $F_1$ ប៉ះជញ្ជាំងអេលីប នឹងចាំងត្រង់ចូលកំណុំ $F_2$ ព្រមគ្នា។'
        ],
        realLife: 'គន្លងភពវិលជុំវិញព្រះអាទិត្យ (ច្បាប់កែប្លែរ) ដំបូលសាលសំឡេង (Whispering Gallery) និងម៉ាស៊ីនបំបែកគ្រួសក្នុងតម្រងនោមដោយរលកសំឡេង (Lithotripsy) សុទ្ធតែប្រើលក្ខណៈកំណុំទាំងពីរនៃអេលីប។'
      }
    }
  });

  /* ---------- English (Ellipse) ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [EID]: 'Ellipse: geometric definition PF₁ + PF₂ = 2a, horizontal and vertical standard equations, tangent line and focus-to-focus reflection' },
    figToggle: {
      [EID]: {
        modes: ['1. Definition PF₁ + PF₂ = 2a', '2. Horizontal major axis', '3. Vertical major axis', '4. Tangent & reflection', '5. Ellipse Curve (Paper)', '6. Hide Equation (Quiz)', '7. Equation Plotter'],
        animPlay: '▶ Animate',
        animPlays: ['▶ Animate String Construction', '▶ Sweep Eccentricity e', '▶ Sweep Eccentricity e', '▶ Emit Waves F₁ → F₂', '▶ Draw 4 Quadrants'],
        animStop: '⏹ Stop animation', animReplay: '↺ Replay',
        sa: 'Semi-major a', sb: 'Semi-minor b',
        stencilBtn: '🟠 Ellipse Curve', flipBtn: '⇄ Next Quadrant',
        oriLabels: ['↔ Horizontal', '↕ Vertical'],
        paperSteps: ['1. Plot centre O & 4 vertices V₁, V₂, B₁, B₂', '2. Draw 2a × 2b guide box & axes', '3. Place orange French curve → Trace Q1', '4. Flip curve → Trace Quadrant 2', '5. Flip curve → Trace Quadrant 3', '6. Flip curve → Trace Quadrant 4 ✓'],
        reflectDone: 'All waves from F₁ arrive at F₂ simultaneously ✓',
        res1: 'For every point P on the ellipse, the sum of distances to the two foci is constant: PF₁ + PF₂ = 2a (with c² = a² − b²)',
        res2: 'The larger denominator a² is under (x − h)² ⇒ horizontal major axis and foci along y = k',
        res3: 'The larger denominator a² is under (y − k)² ⇒ vertical major axis and foci along x = h',
        res4: 'Tangent at M(x₀, y₀) is xx₀/a² + yy₀/b² = 1, and every wave emitted from F₁ reflects directly to F₂',
        res5: 'Notebook method: plot O & 4 vertices → draw the 2a×2b guide box → trace 1 quadrant at a time with the orange French curve, flipping 4 times'
      }
    },
    quiz: {
      [EID]: {
        q: 'An ellipse has equation $\\frac{x^2}{25} + \\frac{y^2}{9} = 1$. What are its focal distance $c$ and foci?',
        options: ['$c = 4$, $F_1(-4, 0)$ and $F_2(4, 0)$', '$c = 4$, $F_1(0, -4)$ and $F_2(0, 4)$', '$c = \\sqrt{34}$, $F_1(-\\sqrt{34}, 0)$ and $F_2(\\sqrt{34}, 0)$'],
        answer: 0,
        explain: 'Here $a^2 = 25$ and $b^2 = 9$ (larger denominator under $x^2$ ⇒ horizontal major axis), so $c = \\sqrt{a^2 - b^2} = \\sqrt{25 - 9} = 4$ and the foci are $F_1(-4, 0)$ and $F_2(4, 0)$.'
      }
    }
  });

  GeoLab.extendLesson('en', EID, {
    challenges: [
      'In Tab 1 set $a = 5, b = 3$ to get $c = 4$ and $PF_1 + PF_2 = 10$',
      'In Tab 2 drag the centre $O$ to $(0, 0)$ and set $a = 5, b = 4$ to get $c = 3$',
      'In Tab 3 drag the centre $O$ to $(0, 0)$ and set $a = 4, b = 2$ (vertical major axis)',
      'In Tab 4 drag the tangent point $M$ to the top co-vertex ($y_0 = b$) so the tangent is horizontal $y = b$'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag the coloured points on the figure or the sliders and watch the equation, foci and distance sum update instantly (rows change with the tab)',
      rows: [
        { key: 'm1_eq', label: 'Ellipse equation' }, { key: 'm1_abc', label: 'Parameters $a, b, c$' }, { key: 'm1_F', label: 'Foci' },
        { key: 'm1_P', label: 'Point on ellipse' }, { key: 'm1_sum', label: 'Sum $PF_1 + PF_2$' }, { key: 'm1_ecc', label: 'Eccentricity $e$' }, { key: 'm1_res', label: 'Conclusion' },
        { key: 'm2_eq', label: 'Standard equation' }, { key: 'm2_O', label: 'Centre $O(h, k)$' }, { key: 'm2_V', label: 'Major vertices $V$' },
        { key: 'm2_F', label: 'Foci $F_1, F_2$' }, { key: 'm2_B', label: 'Co-vertices $B$' }, { key: 'm2_axes', label: 'Major & minor axes' }, { key: 'm2_ecc', label: '$c$ and $e$' }, { key: 'm2_res', label: 'Conclusion' },
        { key: 'm3_eq', label: 'Standard equation' }, { key: 'm3_O', label: 'Centre $O(h, k)$' }, { key: 'm3_V', label: 'Major vertices $V$' },
        { key: 'm3_F', label: 'Foci $F_1, F_2$' }, { key: 'm3_B', label: 'Co-vertices $B$' }, { key: 'm3_axes', label: 'Major & minor axes' }, { key: 'm3_ecc', label: '$c$ and $e$' }, { key: 'm3_res', label: 'Conclusion' },
        { key: 'm4_eq', label: 'Ellipse equation' }, { key: 'm4_M', label: 'Tangent point $M(x_0, y_0)$' }, { key: 'm4_std', label: 'Form $xx_0/a^2 + yy_0/b^2 = 1$' },
        { key: 'm4_tan', label: 'Tangent equation' }, { key: 'm4_F', label: 'Foci' }, { key: 'm4_res', label: 'Conclusion' },
        { key: 'm5_eq', label: 'Ellipse equation' }, { key: 'm5_O', label: 'Centre $O(h, k)$' }, { key: 'm5_V', label: 'Major vertices $V_1, V_2$' }, { key: 'm5_B', label: 'Co-vertices $B_1, B_2$' }, { key: 'm5_axes', label: 'Guide box $2a \times 2b$' }, { key: 'm5_res', label: 'Notebook steps' }
      ]
    },
    text: {
      title: 'Conic Sections: Ellipse',
      intro: 'An ellipse is the set of all points $P(x, y)$ in a plane whose sum of distances to two fixed points $F_1, F_2$ (the foci) is a constant $2a$ ($2a > F_1F_2$): $PF_1 + PF_2 = 2a$. This lesson explores the geometric definition, horizontal and vertical standard equations, tangents, wave reflection and sketching on paper with an orange French curve.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: drag point $P$ around the ellipse or adjust $a, b$, then press "Animate String Construction" to watch the compass arcs and see $PF_1 + PF_2 = 2a$ stay constant.',
        'Tab 2: drag the centre $O(h, k)$, vertex $V_1$ and co-vertex $B_1$ of the horizontal ellipse $\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1$ ($a > b$) and watch the eccentricity $e = c/a$.',
        'Tab 3: compare with the vertical ellipse $\\frac{(x-h)^2}{b^2} + \\frac{(y-k)^2}{a^2} = 1$ where the larger denominator $a^2$ lies under the $y$ term.',
        'Tab 4: drag the tangent point $M(x_0, y_0)$ to read the tangent equation, then press "Emit Waves F₁ → F₂" to watch waves from every direction arrive at $F_2$ at the same instant.',
        'Tab 5: press "Draw 4 Quadrants" to watch the orange French curve trace one quadrant at a time, flipping four times around centre $O$.'
      ],
      property: 'Definition: $PF_1 + PF_2 = 2a$ with $a > b > 0$ and $c^2 = a^2 - b^2$. Horizontal major axis: $\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1$. Vertical major axis: $\\frac{(x-h)^2}{b^2} + \\frac{(y-k)^2}{a^2} = 1$. Tangent at $M(x_0, y_0)$ (centre $(0,0)$): $\\frac{xx_0}{a^2} + \\frac{yy_0}{b^2} = 1$.',
      facts: [
        ['Definition & $a, b, c$ relation', '$PF_1 + PF_2 = 2a$ · $c^2 = a^2 - b^2$ · $0 < e = \\frac{c}{a} < 1$'],
        ['Horizontal major axis', '$\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1$ · $F(h \\pm c, k)$ · $V(h \\pm a, k)$'],
        ['Vertical major axis', '$\\frac{(x-h)^2}{b^2} + \\frac{(y-k)^2}{a^2} = 1$ · $F(h, k \\pm c)$ · $V(h, k \\pm a)$'],
        ['Tangent at $M(x_0, y_0)$', '$\\frac{xx_0}{a^2} + \\frac{yy_0}{b^2} = 1$ (centre $(0, 0)$)']
      ],
      summary: [
        'Every point $P$ on an ellipse satisfies $PF_1 + PF_2 = 2a$, with semi-major axis $a$, semi-minor axis $b$ and $c = \\sqrt{a^2 - b^2}$.',
        'Identify the major axis from the larger denominator $a^2$: under $x^2$ means horizontal, under $y^2$ means vertical.',
        'Eccentricity $e = c/a \\in (0, 1)$: closer to $0$ is nearly circular, closer to $1$ is more elongated.',
        'Sound or light waves emitted from one focus $F_1$ bounce off the ellipse and converge simultaneously at the other focus $F_2$.'
      ],
      realLife: 'Planetary orbits around the Sun (Kepler\'s laws), whispering-gallery domes and medical shock-wave lithotripsy machines for breaking kidney stones all rely on the two-focus property of an ellipse.'
    }
  });

  /* =====================================================================
     មេរៀនទី ៣ — អ៊ីពែបូល (hyperbola-g12)
     យោងតាមសៀវភៅរូបមន្តសង្ខេប គណិតវិទ្យាថ្នាក់ទី ១២ NGS (កោនិក — អ៊ីពែបូល)៖
       ១) និយមន័យធរណីមាត្រ |PF₁ − PF₂| = 2a និងចលនាសង់ដោយធ្នូដែកឈាន
       ២) អ៊ីពែបូលអ័ក្សទទឹងដេក (x − h)²/a² − (y − k)²/b² = 1 + ចតុកោណកែងព្រាង & អាស៊ីមតូត
       ៣) អ៊ីពែបូលអ័ក្សទទឹងឈរ (y − k)²/a² − (x − h)²/b² = 1 + ចតុកោណកែងព្រាង & អាស៊ីមតូត
       ៤) បន្ទាត់ប៉ះ xx₀/a² − yy₀/b² = 1 និងលក្ខណៈចាំងពន្លឺ (កែវយឺត Cassegrain)
     ===================================================================== */
  const hypC = (a, b) => Math.hypot(a, b);
  function hypPt(h, k, a, b, u, branch, horiz) {
    const br = branch < 0 ? -1 : 1;
    return horiz
      ? { x: h + br * a * Math.cosh(u), y: k + b * Math.sinh(u) }
      : { x: h + b * Math.sinh(u), y: k + br * a * Math.cosh(u) };
  }
  function hypDiff(P, h, k, c, horiz) {
    return horiz
      ? Math.abs(Math.hypot(P.x - (h - c), P.y - k) - Math.hypot(P.x - (h + c), P.y - k))
      : Math.abs(Math.hypot(P.x - h, P.y - (k - c)) - Math.hypot(P.x - h, P.y - (k + c)));
  }
  function hypTangent(x0, y0, a, b) {
    if (Math.abs(y0) < 1e-6) return { x0, y0, vertical: true, m: Infinity, b: NaN, yAt: () => NaN };
    const m = (b * b * x0) / (a * a * y0);
    const bInt = -(b * b) / y0;
    return { x0, y0, vertical: false, m, b: bInt, yAt: (x) => m * x + bInt };
  }
  function eqHyp(h, k, a, b, horiz) {
    return horiz
      ? `${shiftExpr('x', h)}²/${fm2(a * a)} − ${shiftExpr('y', k)}²/${fm2(b * b)} = 1`
      : `${shiftExpr('y', k)}²/${fm2(a * a)} − ${shiftExpr('x', h)}²/${fm2(b * b)} = 1`;
  }
  const HYP = [
    { init: () => ({ a: 3, b: 2, u: 0.9, br: 1 }) },
    { init: () => ({ h: 0.5, k: -0.5, a: 2.5, b: 2 }) },
    { init: () => ({ h: -0.5, k: 0.5, a: 2, b: 2.5 }) },
    { init: () => ({ a: 3, b: 2, u: 0.85 }) },
    { init: () => ({ h: 0, k: 0, a: 2.5, b: 2, horiz: true }) }
  ];
  function hypFix(tab, st) {
    if (tab === 0) {
      st.a = clamp(half(+st.a || 3), 1, 4.5);
      st.b = clamp(half(+st.b || 2), 1, 3.5);
      st.br = st.br < 0 ? -1 : 1;
      const uMax = Math.min(Math.acosh(Math.max(1, 7.2 / st.a)), Math.asinh(5.2 / st.b));
      st.u = clamp(Math.round((+st.u || 0) * 20) / 20, -uMax, uMax);
    } else if (tab === 1) {
      st.h = clamp(half(+st.h || 0), -2, 2);
      st.k = clamp(half(+st.k || 0), -1.5, 1.5);
      st.a = clamp(half(+st.a || 2.5), 1, 4);
      st.b = clamp(half(+st.b || 2), 1, 3.5);
    } else if (tab === 2) {
      st.h = clamp(half(+st.h || 0), -2, 2);
      st.k = clamp(half(+st.k || 0), -1.5, 1.5);
      st.a = clamp(half(+st.a || 2), 1, 3.5);
      st.b = clamp(half(+st.b || 2.5), 1, 4);
    } else if (tab === 4) {
      st.horiz = st.horiz !== false;
      st.h = clamp(half(+st.h || 0), -2, 2);
      st.k = clamp(half(+st.k || 0), -1.5, 1.5);
      st.a = clamp(half(+st.a || 2.5), 1, st.horiz ? 4 : 3.5);
      st.b = clamp(half(+st.b || 2), 1, st.horiz ? 3.5 : 4);
    } else {
      st.a = clamp(half(+st.a || 3), 1.5, 4.5);
      st.b = clamp(half(+st.b || 2), 1, 3.5);
      const uMax = Math.min(Math.acosh(Math.max(1, 7.2 / st.a)), Math.asinh(5.2 / st.b));
      st.u = clamp(Math.round((+st.u || 0.85) * 20) / 20, -uMax, uMax);
    }
    return st;
  }
  function hypBad(tab, st0) {
    const st = hypFix(tab, Object.assign({}, st0));
    const pts = [];
    if (tab === 0) pts.push(hypPt(0, 0, st.a, st.b, st.u, st.br, true), { x: st.a, y: 0 }, { x: 0, y: st.b });
    else if (tab === 1) pts.push({ x: st.h, y: st.k }, { x: st.h + st.a, y: st.k }, { x: st.h, y: st.k + st.b });
    else if (tab === 2) pts.push({ x: st.h, y: st.k }, { x: st.h, y: st.k + st.a }, { x: st.h + st.b, y: st.k });
    else if (tab === 4) pts.push({ x: st.h, y: st.k }, st.horiz ? { x: st.h + st.a, y: st.k } : { x: st.h, y: st.k + st.a }, st.horiz ? { x: st.h, y: st.k + st.b } : { x: st.h + st.b, y: st.k });
    else pts.push(hypPt(0, 0, st.a, st.b, st.u, 1, true), { x: st.a, y: 0 });
    return pts.filter((p) => { const q = toPx(p); return !(q.x >= 4 && q.x <= W - 4 && q.y >= 4 && q.y <= HT - 4); }).length;
  }
  function hypBranchD(h, k, a, b, branch, horiz, uMin, uMax) {
    const pts = [], N = 80;
    for (let i = 0; i <= N; i++) {
      const u = uMin + ((uMax - uMin) * i) / N;
      const p = hypPt(h, k, a, b, u, branch, horiz);
      if (p.x >= -8.8 && p.x <= 8.8 && p.y >= -6.8 && p.y <= 6.8) pts.push(toPx(p));
    }
    return pts.length > 1 ? pts.map((q, i) => (i ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1)).join(' ') : '';
  }

  /* Tab 1 — និយមន័យ |PF₁ − PF₂| = 2a និងចលនាសង់ដោយធ្នូដែកឈាន */
  function mountHyp1(stage, api, L) {
    let st = HYP[0].init();
    const svg = coordSvg(stage, L.aria);
    const asy1 = line(svg, '#cbd5e1', 1.4, { 'stroke-dasharray': '5 4' });
    const asy2 = line(svg, '#cbd5e1', 1.4, { 'stroke-dasharray': '5 4' });
    const brL = pathEl(svg, BLUE, 2.8), brR = pathEl(svg, BLUE, 2.8);
    const traceBr = pathEl(svg, BLUE, 3);
    const cArc1 = el('circle', { fill: 'none', stroke: ORANGE, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    const cArc2 = el('circle', { fill: 'none', stroke: PURP, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    const animEls = [traceBr, cArc1, cArc2];
    animEls.forEach((n) => vis(n, false));

    const seg1 = line(svg, ORANGE, 2.3), seg2 = line(svg, PURP, 2.3);
    const f1Dot = el('circle', { r: 4.5, fill: RED }, svg), f2Dot = el('circle', { r: 4.5, fill: RED }, svg);
    const lF1 = lbl(svg, 'F₁', { fill: RED, 'font-weight': 700 }), lF2 = lbl(svg, 'F₂', { fill: RED, 'font-weight': 700 });
    const lP = lbl(svg, 'P', { fill: BLUE, 'font-weight': 700 });
    const lA = lbl(svg, 'a', { fill: GREEN, 'font-weight': 700 }), lB = lbl(svg, 'b', { fill: TEAL, 'font-weight': 700 });
    const d1Lbl = valText(svg, ORANGE, 11.5), d2Lbl = valText(svg, PURP, 11.5);
    const banner = valText(svg, '#15803d', 13);
    const hP = makeHandle(svg, 'P'), hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B');
    hP.setAttribute('fill', BLUE); hA.setAttribute('fill', GREEN); hB.setAttribute('fill', TEAL);
    let an = null;

    function drawStatic(uVal, brVal, anim) {
      const a = st.a, b = st.b, c = hypC(a, b);
      const slope = b / a;
      setLine(asy1, toPx({ x: -8.3, y: -8.3 * slope }), toPx({ x: 8.3, y: 8.3 * slope }));
      setLine(asy2, toPx({ x: -8.3, y: 8.3 * slope }), toPx({ x: 8.3, y: -8.3 * slope }));
      const Pm = hypPt(0, 0, a, b, uVal, brVal, true);
      const F1 = toPx({ x: -c, y: 0 }), F2 = toPx({ x: c, y: 0 }), P = toPx(Pm);
      const A = toPx({ x: a, y: 0 }), B = toPx({ x: 0, y: b });
      const d1 = Math.hypot(Pm.x + c, Pm.y), d2 = Math.hypot(Pm.x - c, Pm.y);
      setLine(seg1, F1, P); setLine(seg2, F2, P);
      setPt(f1Dot, F1); setPt(f2Dot, F2);
      setPt(hP, P); setPt(hA, A); setPt(hB, B);
      place(lF1, F1.x, F1.y + 15); place(lF2, F2.x, F2.y + 15);
      place(lP, P.x + (Pm.x >= 0 ? 12 : -14), P.y + (Pm.y >= 0 ? -10 : 14));
      place(lA, A.x - 10, A.y + 14); place(lB, B.x + 12, B.y - 6);
      d1Lbl.textContent = fm2(d1); place(d1Lbl, (F1.x + P.x) / 2, (F1.y + P.y) / 2 - 10);
      d2Lbl.textContent = fm2(d2); place(d2Lbl, (F2.x + P.x) / 2 + 12, (F2.y + P.y) / 2 + 10);
      [hP, hA, hB].forEach((n) => vis(n, !anim));
      return { Pm, c, d1, d2, F1, F2 };
    }

    function renderAnim(t) {
      const a = st.a, b = st.b;
      const uLim = Math.min(Math.acosh(Math.max(1, 7.6 / a)), Math.asinh(5.4 / b));
      const prog = ease(clamp(t / 0.88, 0, 1)), uCur = -uLim + 2 * uLim * prog;
      vis(brR, false); brL.setAttribute('d', hypBranchD(0, 0, a, b, -1, true, -2.5, 2.5)); vis(brL, true);
      traceBr.setAttribute('d', hypBranchD(0, 0, a, b, 1, true, -uLim, uCur)); vis(traceBr, true);
      const { d1, d2, F1, F2 } = drawStatic(uCur, 1, true);
      cArc1.setAttribute('cx', F1.x); cArc1.setAttribute('cy', F1.y); cArc1.setAttribute('r', String(d1 * SC));
      cArc2.setAttribute('cx', F2.x); cArc2.setAttribute('cy', F2.y); cArc2.setAttribute('r', String(d2 * SC));
      const fade = 1 - clamp((t - 0.88) / 0.12, 0, 1);
      [cArc1, cArc2].forEach((n) => { vis(n, fade > 0.01); n.style.opacity = String(fade); });
      banner.textContent = `|PF₁ − PF₂| = |${fm2(d1)} − ${fm2(d2)}| = ${fm2(2 * a)} ✓`;
      place(banner, W / 2, 16); vis(banner, true);
    }

    function update() {
      hypFix(0, st);
      animEls.forEach((n) => { vis(n, false); n.style.opacity = '1'; });
      vis(brL, true); vis(brR, true);
      brL.setAttribute('d', hypBranchD(0, 0, st.a, st.b, -1, true, -2.6, 2.6));
      brR.setAttribute('d', hypBranchD(0, 0, st.a, st.b, 1, true, -2.6, 2.6));
      const { Pm, c, d1, d2 } = drawStatic(st.u, st.br, false);
      banner.textContent = `|PF₁ − PF₂| = |${fm2(d1)} − ${fm2(d2)}| = ${fm2(2 * st.a)} = 2a`;
      place(banner, W / 2, 16); vis(banner, true);
      sA.set(st.a, `a = ${fm2(st.a)}`); sB.set(st.b, `b = ${fm2(st.b)}`);
      api.emit('m1_', {
        eq: eqHyp(0, 0, st.a, st.b, true),
        abc: `a = ${fm2(st.a)}, b = ${fm2(st.b)}, c = ${fm2(c)}`,
        F: `F₁(−${fm2(c)}, 0), F₂(${fm2(c)}, 0)`,
        P: `P${ptStr(Pm.x, Pm.y)}`,
        diff: `|${fm2(d1)} − ${fm2(d2)}| = ${fm2(2 * st.a)} = 2a`,
        ecc: `e = c/a = ${fm2(c / st.a)} > 1`,
        res: L.res1 || ''
      }, { a: st.a, b: st.b, c: round2(c), u: st.u, br: st.br });
    }

    an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[0] || L.animPlay }), renderAnim, () => update());
    attachDrag(svg, hP, (pt) => { an.stop(); const m = toMath(pt); st.br = m.x < 0 ? -1 : 1; st.u = Math.asinh(m.y / st.b); hypFix(0, st); update(); });
    attachDrag(svg, hA, (pt) => { an.stop(); st.a = Math.abs(toMath(pt).x); hypFix(0, st); update(); });
    attachDrag(svg, hB, (pt) => { an.stop(); st.b = Math.abs(toMath(pt).y); hypFix(0, st); update(); });
    const sA = makeSlider(stage, L.sa || 'a', 1, 4.5, 0.5, (v) => { an.stop(); st.a = v; update(); });
    const sB = makeSlider(stage, L.sb || 'b', 1, 3.5, 0.5, (v) => { an.stop(); st.b = v; update(); });
    stage.appendChild(resetBar(L, () => { an.stop(); st = HYP[0].init(); update(); }, [an.btn]));
    update();
    return () => an.kill();
  }

  /* Tab 2 & Tab 3 — អ៊ីពែបូលអ័ក្សទទឹងដេក (horiz=true) និងឈរ (horiz=false) + ចលនាសង់ ៤ ជំហាន */
  function mountHypAxis(horiz) {
    const tab = horiz ? 1 : 2, pref = horiz ? 'm2_' : 'm3_';
    return function (stage, api, L) {
      let st = HYP[tab].init(), showRuler = false, armIdx = 0;
      const svg = coordSvg(stage, L.aria);
      const box = el('rect', { fill: 'rgba(20,184,166,0.06)', stroke: TEAL, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, svg);
      const asy1 = line(svg, RED, 1.7, { 'stroke-dasharray': '6 4' });
      const asy2 = line(svg, RED, 1.7, { 'stroke-dasharray': '6 4' });
      const br1 = pathEl(svg, BLUE, 2.8), br2 = pathEl(svg, BLUE, 2.8);
      const arms = [0, 1, 2, 3].map(() => pathEl(svg, BLUE, 3));
      arms.forEach((n) => vis(n, false));
      const fc = makeFrenchCurve(svg); vis(fc.g, false);
      const pencil = makePencil(svg);
      const f1Dot = el('circle', { r: 4, fill: RED }, svg), f2Dot = el('circle', { r: 4, fill: RED }, svg);
      const v2Dot = el('circle', { r: 3.5, fill: GREEN }, svg);
      const lO = lbl(svg, 'I', { fill: PURP, 'font-weight': 700 });
      const lF1 = lbl(svg, 'F₁', { fill: RED, 'font-weight': 700 }), lF2 = lbl(svg, 'F₂', { fill: RED, 'font-weight': 700 });
      const lV = lbl(svg, 'V₁', { fill: GREEN, 'font-weight': 700 }), lB = lbl(svg, 'B₁', { fill: TEAL, 'font-weight': 700 });
      const banner = valText(svg, BLUE, 12.5);
      const hO = makeHandle(svg, 'I'), hV = makeHandle(svg, 'V'), hB = makeHandle(svg, 'B');
      hO.setAttribute('fill', PURP); hV.setAttribute('fill', GREEN); hB.setAttribute('fill', TEAL);
      let an = null;

      const armSpec = [[1, 1], [1, -1], [-1, 1], [-1, -1]]; // [branch, uSign]
      function hypArmPts(h, k, a, b, br, uSign, prog) {
        const pts = [], N = 24, uEnd = 1.65 * (prog == null ? 1 : prog);
        for (let i = 0; i <= N; i++) {
          const p = hypPt(h, k, a, b, (uEnd * i) / N * uSign, br, horiz);
          if (p.x >= -8.8 && p.x <= 8.8 && p.y >= -6.8 && p.y <= 6.8) pts.push(toPx(p));
        }
        return pts;
      }
      function focusForBranch(h, k, c, br) {
        return toPx(horiz ? { x: h + br * c, y: k } : { x: h, y: k + br * c });
      }

      function setGeometry(h, k, a, b, anim) {
        const c = hypC(a, b);
        const rx = horiz ? a : b, ry = horiz ? b : a;
        const tl = toPx({ x: h - rx, y: k + ry });
        box.setAttribute('x', tl.x); box.setAttribute('y', tl.y);
        box.setAttribute('width', 2 * rx * SC); box.setAttribute('height', 2 * ry * SC);
        const m = horiz ? b / a : a / b;
        setLine(asy1, toPx({ x: -8.3, y: k + m * (-8.3 - h) }), toPx({ x: 8.3, y: k + m * (8.3 - h) }));
        setLine(asy2, toPx({ x: -8.3, y: k - m * (-8.3 - h) }), toPx({ x: 8.3, y: k - m * (8.3 - h) }));
        const O = toPx({ x: h, y: k });
        const V1 = toPx(horiz ? { x: h + a, y: k } : { x: h, y: k + a });
        const V2 = toPx(horiz ? { x: h - a, y: k } : { x: h, y: k - a });
        const B1 = toPx(horiz ? { x: h, y: k + b } : { x: h + b, y: k });
        const F1 = toPx(horiz ? { x: h - c, y: k } : { x: h, y: k - c });
        const F2 = toPx(horiz ? { x: h + c, y: k } : { x: h, y: k + c });
        setPt(v2Dot, V2); setPt(f1Dot, F1); setPt(f2Dot, F2);
        setPt(hO, O); setPt(hV, V1); setPt(hB, B1);
        place(lO, O.x - 12, O.y + 14);
        place(lF1, F1.x + (horiz ? 0 : -14), F1.y + (horiz ? 14 : 4));
        place(lF2, F2.x + (horiz ? 0 : -14), F2.y + (horiz ? 14 : -4));
        place(lV, V1.x + 12, V1.y - 6); place(lB, B1.x + 12, B1.y - 6);
        [hO, hV, hB].forEach((n) => vis(n, !anim));
        return c;
      }

      function renderAnim(t) {
        // វិធីសង់ ៤ ជំហានតាមសៀវភៅ NGS + គូសម្តងមួយចំហៀងដោយបន្ទាត់ប៉ារ៉ាបូលពណ៌ទឹកក្រូច
        const c = setGeometry(st.h, st.k, st.a, st.b, true);
        vis(br1, false); vis(br2, false);
        vis(box, t >= 0.14); box.style.opacity = String(clamp((t - 0.14) / 0.10, 0, 1));
        const aOp = clamp((t - 0.26) / 0.10, 0, 1);
        [asy1, asy2].forEach((n) => { vis(n, t >= 0.26); n.style.opacity = String(aOp); });
        if (t < 0.38) {
          arms.forEach((n) => vis(n, false)); vis(fc.g, false); vis(pencil.g, false);
        } else if (t < 0.94) {
          // គូស ៤ ចំហៀងជាបន្តបន្ទាប់ (V₁ លើ → ត្រឡប់ក្រោម → V₂ លើ → ត្រឡប់ក្រោម)
          const segT = (t - 0.38) / 0.56, idx = Math.min(3, Math.floor(segT * 4)), loc = segT * 4 - idx;
          for (let j = 0; j < 4; j++) {
            const [br, us] = armSpec[j];
            if (j < idx) { arms[j].setAttribute('d', ptsToD(hypArmPts(st.h, st.k, st.a, st.b, br, us, 1))); vis(arms[j], true); }
            else if (j === idx) {
              const fullPts = hypArmPts(st.h, st.k, st.a, st.b, br, us, 1);
              const Fbr = focusForBranch(st.h, st.k, c, br);
              fc.set(fullPts, Fbr, '', 'hyp'); vis(fc.g, true); fc.g.style.opacity = '1';
              const curPts = hypArmPts(st.h, st.k, st.a, st.b, br, us, ease(loc));
              arms[j].setAttribute('d', ptsToD(curPts)); vis(arms[j], true);
              if (curPts.length) { pencil.at(curPts[curPts.length - 1], Fbr); vis(pencil.g, true); }
            } else vis(arms[j], false);
          }
        } else {
          for (let j = 0; j < 4; j++) {
            const [br, us] = armSpec[j];
            arms[j].setAttribute('d', ptsToD(hypArmPts(st.h, st.k, st.a, st.b, br, us, 1))); vis(arms[j], true);
          }
          vis(fc.g, false); vis(pencil.g, false);
        }
        const steps = L.buildSteps || ['1. Centre & Vertices', '2. Auxiliary Rectangle', '3. Asymptotes', '4. Trace Each Arm with Orange French Curve ✓'];
        banner.textContent = steps[t < 0.14 ? 0 : t < 0.26 ? 1 : t < 0.38 ? 2 : 3];
        place(banner, W / 2, 16);
      }

      function update() {
        hypFix(tab, st);
        [box, asy1, asy2, br1, br2].forEach((n) => { vis(n, true); n.style.opacity = '1'; });
        arms.forEach((n) => vis(n, false)); vis(pencil.g, false);
        const c = setGeometry(st.h, st.k, st.a, st.b, false);
        const [br, us] = armSpec[armIdx];
        fc.set(hypArmPts(st.h, st.k, st.a, st.b, br, us, 1), focusForBranch(st.h, st.k, c, br), '', 'hyp');
        vis(fc.g, showRuler); fc.g.style.opacity = '1';
        rBtn.setAttribute('aria-pressed', String(showRuler));
        br1.setAttribute('d', hypBranchD(st.h, st.k, st.a, st.b, 1, horiz, -2.6, 2.6));
        br2.setAttribute('d', hypBranchD(st.h, st.k, st.a, st.b, -1, horiz, -2.6, 2.6));
        banner.textContent = `${eqHyp(st.h, st.k, st.a, st.b, horiz)}  (e = ${fm2(c / st.a)})`;
        place(banner, W / 2, 16);
        sA.set(st.a, `a = ${fm2(st.a)}`); sB.set(st.b, `b = ${fm2(st.b)}`);
        const verts = horiz
          ? `${ptStr(st.h - st.a, st.k)}, ${ptStr(st.h + st.a, st.k)}`
          : `${ptStr(st.h, st.k - st.a)}, ${ptStr(st.h, st.k + st.a)}`;
        const foci = horiz
          ? `${ptStr(st.h - c, st.k)}, ${ptStr(st.h + c, st.k)}`
          : `${ptStr(st.h, st.k - c)}, ${ptStr(st.h, st.k + c)}`;
        const slope = horiz ? `${fm2(st.b)}/${fm2(st.a)}` : `${fm2(st.a)}/${fm2(st.b)}`;
        const asym = `${shiftExpr('y', st.k)} = ±(${slope})${shiftExpr('x', st.h)}`;
        api.emit(pref, {
          eq: eqHyp(st.h, st.k, st.a, st.b, horiz),
          I: `I${ptStr(st.h, st.k)}`,
          V: verts, F: foci, asym,
          axes: `2a = ${fm2(2 * st.a)}, 2b = ${fm2(2 * st.b)}`,
          ecc: `c = ${fm2(c)}, e = ${fm2(c / st.a)}`,
          res: (horiz ? L.res2 : L.res3) || ''
        }, { h: st.h, k: st.k, a: st.a, b: st.b, c: round2(c) });
      }

      an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[tab] || L.animPlay }), renderAnim, () => update(), 6200);
      const rBtn = mkBtn(L.rulerBtn || '🟠 French Curve', () => { an.stop(); showRuler = !showRuler; update(); });
      const fBtn = mkBtn(L.flipBtn || '⇄ Next Side', () => { an.stop(); showRuler = true; armIdx = (armIdx + 1) % 4; update(); });
      attachDrag(svg, hO, (pt) => { an.stop(); const m = toMath(pt); st.h = m.x; st.k = m.y; hypFix(tab, st); update(); });
      attachDrag(svg, hV, (pt) => { an.stop(); const m = toMath(pt); st.a = Math.abs(horiz ? m.x - st.h : m.y - st.k); hypFix(tab, st); update(); });
      attachDrag(svg, hB, (pt) => { an.stop(); const m = toMath(pt); st.b = Math.abs(horiz ? m.y - st.k : m.x - st.h); hypFix(tab, st); update(); });
      const sA = makeSlider(stage, L.sa || 'a', 1, horiz ? 4 : 3.5, 0.5, (v) => { an.stop(); st.a = v; update(); });
      const sB = makeSlider(stage, L.sb || 'b', 1, horiz ? 3.5 : 4, 0.5, (v) => { an.stop(); st.b = v; update(); });
      stage.appendChild(resetBar(L, () => { an.stop(); showRuler = false; armIdx = 0; st = HYP[tab].init(); update(); }, [an.btn, rBtn, fBtn]));
      update();
      return () => an.kill();
    };
  }

  /* Tab 4 — បន្ទាត់ប៉ះ និងលក្ខណៈចាំងពន្លឺ (កែវយឺត Cassegrain) */
  function mountHyp4(stage, api, L) {
    let st = HYP[3].init();
    const svg = coordSvg(stage, L.aria);
    const brL = pathEl(svg, '#93c5fd', 2), brR = pathEl(svg, BLUE, 2.8);
    const tanL = line(svg, GREEN, 2.4);
    const rayIn = line(svg, ORANGE, 2.2), rayVirt = line(svg, '#94a3b8', 1.4, { 'stroke-dasharray': '4 3' });
    const rayOut = line(svg, RED, 2.2);
    const rayUs = [-1.1, -0.5, 0.5, 1.1];
    const wIn = rayUs.map(() => line(svg, ORANGE, 1.8, { 'stroke-dasharray': '5 3' }));
    const wOut = rayUs.map(() => line(svg, RED, 1.8));
    const pulse = rayUs.map(() => el('circle', { r: 4, fill: '#f59e0b', stroke: '#fff', 'stroke-width': 1.2 }, svg));
    const animEls = wIn.concat(wOut, pulse);
    animEls.forEach((n) => vis(n, false));

    const f1Dot = el('circle', { r: 4.5, fill: RED }, svg), f2Dot = el('circle', { r: 4.5, fill: RED }, svg);
    const lF1 = lbl(svg, 'F₁', { fill: RED, 'font-weight': 700 }), lF2 = lbl(svg, 'F₂', { fill: RED, 'font-weight': 700 });
    const lM = lbl(svg, 'M', { fill: GREEN, 'font-weight': 700 });
    const lT = valText(svg, GREEN, 12);
    const banner = valText(svg, '#15803d', 12.5);
    const hM = makeHandle(svg, 'M'), hA = makeHandle(svg, 'A');
    hM.setAttribute('fill', GREEN); hA.setAttribute('fill', BLUE);
    let an = null;

    function startOutside(Mm, c) {
      // ចំណុចចាប់ផ្តើមនៃកាំពន្លឺដែលតម្រង់ទៅ F₂(c, 0) ពីខាងក្រៅមែកស្តាំ
      const dx = Mm.x - c, dy = Mm.y, len = Math.hypot(dx, dy) || 1;
      return { x: Mm.x + (dx / len) * 3.2, y: Mm.y + (dy / len) * 3.2 };
    }

    function drawStatic(anim) {
      const a = st.a, b = st.b, c = hypC(a, b);
      const Mm = hypPt(0, 0, a, b, st.u, 1, true);
      const T = hypTangent(Mm.x, Mm.y, a, b);
      brL.setAttribute('d', hypBranchD(0, 0, a, b, -1, true, -2.6, 2.6));
      brR.setAttribute('d', hypBranchD(0, 0, a, b, 1, true, -2.6, 2.6));
      const F1 = toPx({ x: -c, y: 0 }), F2 = toPx({ x: c, y: 0 }), M = toPx(Mm), A = toPx({ x: a, y: 0 });
      if (T.vertical) setLine(tanL, toPx({ x: T.x0, y: -6.2 }), toPx({ x: T.x0, y: 6.2 }));
      else setLine(tanL, toPx({ x: -8.3, y: T.yAt(-8.3) }), toPx({ x: 8.3, y: T.yAt(8.3) }));
      const S = toPx(startOutside(Mm, c));
      setLine(rayIn, S, M); setLine(rayVirt, M, F2); setLine(rayOut, M, F1);
      setPt(f1Dot, F1); setPt(f2Dot, F2); setPt(hM, M); setPt(hA, A);
      place(lF1, F1.x, F1.y + 15); place(lF2, F2.x, F2.y + 15);
      place(lM, M.x + 12, M.y + (Mm.y >= 0 ? -10 : 14));
      lT.textContent = '(T)'; place(lT, clamp(M.x - 26, 24, W - 24), clamp(M.y - 16, 28, HT - 16));
      [hM, hA, tanL, rayIn, rayVirt, rayOut, lM, lT].forEach((n) => vis(n, !anim));
      return { Mm, T, c, F1, F2 };
    }

    function renderAnim(t) {
      const a = st.a, b = st.b, c = hypC(a, b);
      const F1 = toPx({ x: -c, y: 0 });
      drawStatic(true);
      const p1 = clamp(t / 0.45, 0, 1), p2 = clamp((t - 0.45) / 0.55, 0, 1);
      rayUs.forEach((uv, i) => {
        const Hm = hypPt(0, 0, a, b, uv, 1, true), H = toPx(Hm), S = toPx(startOutside(Hm, c));
        const cur1 = { x: S.x + (H.x - S.x) * p1, y: S.y + (H.y - S.y) * p1 };
        setLine(wIn[i], S, cur1); vis(wIn[i], true);
        const cur2 = { x: H.x + (F1.x - H.x) * p2, y: H.y + (F1.y - H.y) * p2 };
        setLine(wOut[i], H, cur2); vis(wOut[i], p2 > 0);
        setPt(pulse[i], p2 > 0 ? cur2 : cur1); vis(pulse[i], true);
      });
      banner.textContent = L.reflectDone || 'Rays aimed at F₂ reflect directly to F₁ ✓';
      place(banner, W / 2, 16); vis(banner, true);
    }

    function update() {
      hypFix(3, st);
      animEls.forEach((n) => vis(n, false));
      const { Mm, T, c } = drawStatic(false);
      let tanEq;
      if (T.vertical) tanEq = `x = ${sNum(T.x0)}`;
      else {
        const bStr = Math.abs(T.b) < 1e-6 ? '' : T.b > 0 ? ` + ${fm2(T.b)}` : ` − ${fm2(-T.b)}`;
        tanEq = `y = ${sNum(T.m)}x${bStr}`;
      }
      banner.textContent = `(T): ${tanEq}`;
      place(banner, W / 2, 16); vis(banner, true);
      sA.set(st.a, `a = ${fm2(st.a)}`);
      api.emit('m4_', {
        eq: eqHyp(0, 0, st.a, st.b, true),
        M: `M${ptStr(Mm.x, Mm.y)}`,
        std: `(${sNum(Mm.x)})x/${fm2(st.a * st.a)} − (${sNum(Mm.y)})y/${fm2(st.b * st.b)} = 1`,
        tan: `(T): ${tanEq}`,
        F: `F₁(−${fm2(c)}, 0), F₂(${fm2(c)}, 0)`,
        res: L.res4 || ''
      }, { a: st.a, b: st.b, u: st.u, x0: round2(Mm.x), y0: round2(Mm.y) });
    }

    an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[3] || L.animPlay }), renderAnim, () => update(), 4200);
    attachDrag(svg, hM, (pt) => { an.stop(); st.u = Math.asinh(toMath(pt).y / st.b); hypFix(3, st); update(); });
    attachDrag(svg, hA, (pt) => { an.stop(); st.a = Math.abs(toMath(pt).x); hypFix(3, st); update(); });
    const sA = makeSlider(stage, L.sa || 'a', 1.5, 4.5, 0.5, (v) => { an.stop(); st.a = v; update(); });
    stage.appendChild(resetBar(L, () => { an.stop(); st = HYP[3].init(); update(); }, [an.btn]));
    update();
    return () => an.kill();
  }

  /* =====================================================================
     Tab 5 — សង់អ៊ីពែបូលលើក្រដាសដោយ «បន្ទាត់ប៉ារ៉ាបូលពណ៌ទឹកក្រូច» (គូសម្តង ១ ចំហៀង ហើយត្រឡប់ ៤ មែក)
     ===================================================================== */
  function mountHyp5(stage, api, L) {
    let st = HYP[4].init(), showRuler = true, armIdx = 0;
    const svg = coordSvg(stage, L.aria);
    const box = el('rect', { fill: 'rgba(20,184,166,0.06)', stroke: TEAL, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, svg);
    const asy1 = line(svg, RED, 1.7, { 'stroke-dasharray': '6 4' });
    const asy2 = line(svg, RED, 1.7, { 'stroke-dasharray': '6 4' });
    const br1 = pathEl(svg, BLUE, 2.8), br2 = pathEl(svg, BLUE, 2.8);
    const arms = [0, 1, 2, 3].map(() => pathEl(svg, BLUE, 3));
    arms.forEach((n) => vis(n, false));
    const fc = makeFrenchCurve(svg);
    const pencil = makePencil(svg);
    const v2Dot = el('circle', { r: 3.6, fill: GREEN }, svg);
    const f1Dot = el('circle', { r: 3.8, fill: RED }, svg), f2Dot = el('circle', { r: 3.8, fill: RED }, svg);
    const lO = lbl(svg, 'I', { fill: PURP, 'font-weight': 700 });
    const lV1 = lbl(svg, 'V₁', { fill: GREEN, 'font-weight': 700 }), lV2 = lbl(svg, 'V₂', { fill: GREEN, 'font-weight': 700 });
    const lB1 = lbl(svg, 'B₁', { fill: TEAL, 'font-weight': 700 });
    const banner = valText(svg, '#c2410c', 12.2);
    const hO = makeHandle(svg, 'I'), hV = makeHandle(svg, 'V'), hB = makeHandle(svg, 'B');
    hO.setAttribute('fill', PURP); hV.setAttribute('fill', GREEN); hB.setAttribute('fill', TEAL);
    let an = null;

    const armSpec = [[1, 1], [1, -1], [-1, 1], [-1, -1]]; // [branch, uSign]
    function armPts(h, k, a, b, horiz, br, us, prog) {
      const pts = [], N = 24, uEnd = 1.65 * (prog == null ? 1 : prog);
      for (let i = 0; i <= N; i++) {
        const p = hypPt(h, k, a, b, (uEnd * i) / N * us, br, horiz);
        if (p.x >= -8.8 && p.x <= 8.8 && p.y >= -6.8 && p.y <= 6.8) pts.push(toPx(p));
      }
      return pts;
    }
    function fBranch(h, k, c, horiz, br) {
      return toPx(horiz ? { x: h + br * c, y: k } : { x: h, y: k + br * c });
    }
    function vBranch(h, k, a, horiz, br) {
      return toPx(horiz ? { x: h + br * a, y: k } : { x: h, y: k + br * a });
    }
    function setGuides(anim) {
      const { h, k, a, b, horiz } = st, c = hypC(a, b);
      const rx = horiz ? a : b, ry = horiz ? b : a;
      const tl = toPx({ x: h - rx, y: k + ry });
      box.setAttribute('x', tl.x); box.setAttribute('y', tl.y);
      box.setAttribute('width', 2 * rx * SC); box.setAttribute('height', 2 * ry * SC);
      const m = horiz ? b / a : a / b;
      setLine(asy1, toPx({ x: -8.3, y: k + m * (-8.3 - h) }), toPx({ x: 8.3, y: k + m * (8.3 - h) }));
      setLine(asy2, toPx({ x: -8.3, y: k - m * (-8.3 - h) }), toPx({ x: 8.3, y: k - m * (8.3 - h) }));
      const O = toPx({ x: h, y: k });
      const V1 = vBranch(h, k, a, horiz, 1), V2 = vBranch(h, k, a, horiz, -1);
      const B1 = toPx(horiz ? { x: h, y: k + b } : { x: h + b, y: k });
      const F1 = fBranch(h, k, c, horiz, -1), F2 = fBranch(h, k, c, horiz, 1);
      setPt(v2Dot, V2); setPt(f1Dot, F1); setPt(f2Dot, F2);
      setPt(hO, O); setPt(hV, V1); setPt(hB, B1);
      place(lO, O.x - 12, O.y + 14);
      place(lV1, V1.x + 12, V1.y - 6); place(lV2, V2.x - 14, V2.y - 6);
      place(lB1, B1.x + 12, B1.y - 6);
      [hO, hV, hB].forEach((n) => vis(n, !anim));
      return c;
    }

    function renderAnim(t) {
      // ៦ ជំហានគូសអ៊ីពែបូលលើសៀវភៅ៖ ១) I,V₁,V₂ → ២) ចតុកោណព្រាង+អាស៊ីមតូត → ៣-៦) គូសម្តង ១ ចំហៀងហើយត្រឡប់ ៤ មែក
      const { h, k, a, b, horiz } = st;
      const c = setGuides(true);
      vis(br1, false); vis(br2, false);
      const s2 = clamp((t - 0.10) / 0.10, 0, 1);
      [box, asy1, asy2].forEach((n) => { vis(n, t >= 0.10); n.style.opacity = String(s2); });

      if (t < 0.22) {
        arms.forEach((n) => vis(n, false)); vis(fc.g, false); vis(pencil.g, false);
      } else if (t < 0.94) {
        const aT = (t - 0.22) / 0.72, idx = Math.min(3, Math.floor(aT * 4)), loc = aT * 4 - idx;
        for (let j = 0; j < 4; j++) {
          const [brJ, usJ] = armSpec[j];
          if (j < idx) { arms[j].setAttribute('d', ptsToD(armPts(h, k, a, b, horiz, brJ, usJ, 1))); vis(arms[j], true); }
          else if (j > idx) vis(arms[j], false);
        }
        const [br, us] = armSpec[idx];
        const fullCur = armPts(h, k, a, b, horiz, br, us, 1);
        const fCur = fBranch(h, k, c, horiz, br);
        if (loc < 0.30) {
          const fp = ease(loc / 0.30);
          if (idx === 0 || idx === 2) {
            // រំកិលបន្ទាត់ប៉ារ៉ាបូលមកផ្ទឹមកំពូល V₁ ឬ V₂
            const dx = (1 - fp) * (br * 44), dy = (1 - fp) * -32;
            fc.set(fullCur, fCur, `translate(${dx.toFixed(1)},${dy.toFixed(1)})`, 'hyp');
            vis(fc.g, true); fc.g.style.opacity = String(fp);
          } else {
            // ត្រឡប់បន្ទាត់ប៉ារ៉ាបូលឆ្លងអ័ក្សទទឹងមកម្ខាងទៀតនៃកំពូលដដែល
            const [brP, usP] = armSpec[idx - 1];
            const fullPrev = armPts(h, k, a, b, horiz, brP, usP, 1);
            const Vc = vBranch(h, k, a, horiz, br);
            const sc = Math.max(0.05, Math.abs(1 - 2 * fp));
            const tr = horiz
              ? `translate(${Vc.x.toFixed(1)},${Vc.y.toFixed(1)}) scale(1,${sc.toFixed(3)}) translate(${(-Vc.x).toFixed(1)},${(-Vc.y).toFixed(1)})`
              : `translate(${Vc.x.toFixed(1)},${Vc.y.toFixed(1)}) scale(${sc.toFixed(3)},1) translate(${(-Vc.x).toFixed(1)},${(-Vc.y).toFixed(1)})`;
            fc.set(fp >= 0.5 ? fullCur : fullPrev, fCur, tr, 'hyp'); vis(fc.g, true); fc.g.style.opacity = '1';
          }
          vis(arms[idx], false); vis(pencil.g, false);
        } else {
          const dr = ease((loc - 0.30) / 0.70);
          fc.set(fullCur, fCur, '', 'hyp'); vis(fc.g, true); fc.g.style.opacity = '1';
          const curPts = armPts(h, k, a, b, horiz, br, us, dr);
          arms[idx].setAttribute('d', ptsToD(curPts)); vis(arms[idx], true);
          if (curPts.length) { pencil.at(curPts[curPts.length - 1], fCur); vis(pencil.g, true); }
        }
      } else {
        const lift = clamp((t - 0.94) / 0.06, 0, 1);
        for (let j = 0; j < 4; j++) {
          const [brJ, usJ] = armSpec[j];
          arms[j].setAttribute('d', ptsToD(armPts(h, k, a, b, horiz, brJ, usJ, 1))); vis(arms[j], true);
        }
        const [brL, usL] = armSpec[3];
        fc.set(armPts(h, k, a, b, horiz, brL, usL, 1), fBranch(h, k, c, horiz, brL), `translate(${(-lift * 46).toFixed(1)},${(lift * 30).toFixed(1)})`, 'hyp');
        vis(fc.g, lift < 0.99); fc.g.style.opacity = String(1 - lift); vis(pencil.g, false);
      }
      const steps = L.paperSteps || [
        '1. Plot centre I & vertices V₁, V₂',
        '2. Draw 2a × 2b rectangle & asymptotes',
        '3. Trace Branch V₁ — Side 1 with French curve',
        '4. Flip curve → Trace Branch V₁ — Side 2',
        '5. Move to V₂ → Trace Branch V₂ — Side 1',
        '6. Flip curve → Trace Branch V₂ — Side 2 ✓'
      ];
      const stepIdx = t < 0.10 ? 0 : t < 0.22 ? 1 : Math.min(5, 2 + Math.floor(((t - 0.22) / 0.72) * 4));
      banner.textContent = steps[stepIdx];
      place(banner, W / 2, 16);
    }

    function update() {
      hypFix(4, st);
      [box, asy1, asy2, br1, br2].forEach((n) => { vis(n, true); n.style.opacity = '1'; });
      arms.forEach((n) => vis(n, false)); vis(pencil.g, false);
      const c = setGuides(false);
      const { h, k, a, b, horiz } = st;
      br1.setAttribute('d', hypBranchD(h, k, a, b, 1, horiz, -2.6, 2.6));
      br2.setAttribute('d', hypBranchD(h, k, a, b, -1, horiz, -2.6, 2.6));
      const [br, us] = armSpec[armIdx];
      fc.set(armPts(h, k, a, b, horiz, br, us, 1), fBranch(h, k, c, horiz, br), '', 'hyp');
      vis(fc.g, showRuler); fc.g.style.opacity = '1';
      rBtn.setAttribute('aria-pressed', String(showRuler));
      oBtns.forEach((btn, j) => btn.setAttribute('aria-pressed', String((j === 0) === horiz)));
      banner.textContent = `${eqHyp(h, k, a, b, horiz)}  (${armIdx + 1}/4)`;
      place(banner, W / 2, 16);
      sA.set(a, `a = ${fm2(a)}`); sB.set(b, `b = ${fm2(b)}`);
      const verts = horiz ? `${ptStr(h - a, k)}, ${ptStr(h + a, k)}` : `${ptStr(h, k - a)}, ${ptStr(h, k + a)}`;
      const slope = horiz ? `${fm2(b)}/${fm2(a)}` : `${fm2(a)}/${fm2(b)}`;
      const asym = `${shiftExpr('y', k)} = ±(${slope})${shiftExpr('x', h)}`;
      api.emit('m5_', {
        eq: eqHyp(h, k, a, b, horiz),
        I: `I${ptStr(h, k)}`, V: verts, asym,
        axes: `2a = ${fm2(2 * a)}, 2b = ${fm2(2 * b)} (c = ${fm2(c)})`,
        res: L.res5 || ''
      }, { h, k, a, b, horiz });
    }

    an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[4] || L.animPlay }), renderAnim, () => update(), 11500);
    const rBtn = mkBtn(L.rulerBtn || '🟠 French Curve', () => { an.stop(); showRuler = !showRuler; update(); });
    const fBtn = mkBtn(L.flipBtn || '⇄ Next Side', () => { an.stop(); showRuler = true; armIdx = (armIdx + 1) % 4; update(); });
    const oriBar = document.createElement('div'); oriBar.className = 'fig-controls';
    const oLabels = L.oriLabels || ['↔ Horizontal', '↕ Vertical'];
    const oBtns = [true, false].map((hz, i) => {
      const btn = mkBtn(oLabels[i], () => { an.stop(); st.horiz = hz; hypFix(4, st); update(); });
      oriBar.appendChild(btn); return btn;
    });
    stage.appendChild(oriBar);
    attachDrag(svg, hO, (pt) => { an.stop(); const m = toMath(pt); st.h = m.x; st.k = m.y; hypFix(4, st); update(); });
    attachDrag(svg, hV, (pt) => { an.stop(); const m = toMath(pt); st.a = Math.abs(st.horiz ? m.x - st.h : m.y - st.k); hypFix(4, st); update(); });
    attachDrag(svg, hB, (pt) => { an.stop(); const m = toMath(pt); st.b = Math.abs(st.horiz ? m.y - st.k : m.x - st.h); hypFix(4, st); update(); });
    const sA = makeSlider(stage, L.sa || 'a', 1, 4, 0.5, (v) => { an.stop(); st.a = v; update(); });
    const sB = makeSlider(stage, L.sb || 'b', 1, 4, 0.5, (v) => { an.stop(); st.b = v; update(); });
    stage.appendChild(resetBar(L, () => { an.stop(); showRuler = true; armIdx = 0; st = HYP[4].init(); update(); }, [an.btn, rBtn, fBtn]));
    update();
    return () => an.kill();
  }

  const HID = 'hyperbola-g12';
  Construct2D.register(HID, withModes([mountHyp1, mountHypAxis(true), mountHypAxis(false), mountHyp4, mountHyp5, ciQuiz('hyperbola'), ciPlot('hyperbola')]));
  Object.assign(window.Grade1012B1, { hypC, hypPt, hypDiff, hypTangent, hypFix, hypBad, eqHyp, HYP });

  /* ---------- ភាសាខ្មែរ (អ៊ីពែបូល) ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [HID]: 'អ៊ីពែបូល៖ និយមន័យ |PF₁ − PF₂| = 2a សមីការអ័ក្សទទឹងដេក អ័ក្សទទឹងឈរ ចតុកោណកែងព្រាង អាស៊ីមតូត បន្ទាត់ប៉ះ និងការសង់លើក្រដាសដោយបន្ទាត់ប៉ារ៉ាបូល' },
    figToggle: {
      [HID]: {
        modes: ['1. និយមន័យ |PF₁ − PF₂| = 2a', '2. អ័ក្សទទឹងដេក', '3. អ័ក្សទទឹងឈរ', '4. បន្ទាត់ប៉ះ និងចាំងពន្លឺ', '5. បន្ទាត់គូសអ៊ីពែបូល (លើក្រដាស)', '6. លាក់សមីការ (Quiz)', '7. បញ្ចូលសមីការ (Plotter)'],
        animPlay: '▶ មើលចលនា',
        animPlays: ['▶ សង់តាមនិយមន័យ', '▶ សង់ ៤ ជំហាន (អាស៊ីមតូត)', '▶ សង់ ៤ ជំហាន (អាស៊ីមតូត)', '▶ បាញ់កាំពន្លឺកែវយឺត', '▶ សង់លើក្រដាស ៤ ចំហៀង'],
        animStop: '⏹ បិទចលនា', animReplay: '↺ មើលម្តងទៀត',
        sa: 'កន្លះអ័ក្សទទឹង a', sb: 'កន្លះអ័ក្សឆ្លាស់ b',
        rulerBtn: '🟠 បន្ទាត់ប៉ារ៉ាបូល', flipBtn: '⇄ ត្រឡប់ចំហៀងបន្ទាប់',
        oriLabels: ['↔ អ័ក្សទទឹងដេក', '↕ អ័ក្សទទឹងឈរ'],
        buildSteps: ['១. ដៅផ្ចិត I និងកំពូល V₁, V₂', '២. គូសចតុកោណកែងព្រាង 2a × 2b', '៣. គូសបន្ទាត់ខ្វែង (អាស៊ីមតូត)', '៤. ដាក់បន្ទាត់ប៉ារ៉ាបូលផ្ទឹម V₁, V₂ រួចគូសមែកអ៊ីពែបូល ✓'],
        paperSteps: ['១. ដៅផ្ចិត I និងកំពូល V₁, V₂', '២. គូសចតុកោណកែងព្រាង 2a × 2b និងអាស៊ីមតូត', '៣. ដាក់បន្ទាត់ប៉ារ៉ាបូល → គូសមែក V₁ ចំហៀងទី ១', '៤. ត្រឡប់បន្ទាត់ → គូសមែក V₁ ចំហៀងទី ២', '៥. រំកិលទៅ V₂ → គូសមែក V₂ ចំហៀងទី ១', '៦. ត្រឡប់បន្ទាត់ → គូសមែក V₂ ចំហៀងទី ២ បញ្ចប់អ៊ីពែបូល ✓'],
        reflectDone: 'កាំពន្លឺតម្រង់ទៅ F₂ ចាំងត្រង់ចូលកំណុំ F₁ ✓',
        res1: 'ផលដកដាច់ខាតនៃចម្ងាយពីគ្រប់ចំណុច P លើអ៊ីពែបូលទៅកំណុំទាំងពីរថេរជានិច្ច៖ |PF₁ − PF₂| = 2a (ដោយ c² = a² + b²)',
        res2: 'តួ (x − h)² វិជ្ជមាន ⇒ អ័ក្សទទឹងដេក, កំពូល (h ± a, k), អាស៊ីមតូត y − k = ±(b/a)(x − h)',
        res3: 'តួ (y − k)² វិជ្ជមាន ⇒ អ័ក្សទទឹងឈរ, កំពូល (h, k ± a), អាស៊ីមតូត y − k = ±(a/b)(x − h)',
        res4: 'បន្ទាត់ប៉ះត្រង់ M(x₀, y₀) គឺ xx₀/a² − yy₀/b² = 1 ហើយកាំពន្លឺតម្រង់ទៅ F₂ ចាំងចូល F₁',
        res5: 'វិធីគូសលើសៀវភៅ៖ ដៅ I, V₁, V₂ → គូសចតុកោណព្រាង និងអាស៊ីមតូត → ផ្ទឹមបន្ទាត់ប៉ារ៉ាបូលពណ៌ទឹកក្រូចគូសម្តង ១ ចំហៀង ហើយត្រឡប់ ៤ មែក'
      }
    },
    quiz: {
      [HID]: {
        q: 'អ៊ីពែបូលមានសមីការ $\\frac{x^2}{9} - \\frac{y^2}{16} = 1$។ តើចម្ងាយកំណុំ $c$ និងអាស៊ីមតូតទាំងពីរជាអ្វី?',
        options: ['$c = 5$ និង $y = \\pm \\frac{4}{3}x$', '$c = \\sqrt{7}$ និង $y = \\pm \\frac{4}{3}x$', '$c = 5$ និង $y = \\pm \\frac{3}{4}x$'],
        answer: 0,
        explain: 'យើងមាន $a^2 = 9 \\Rightarrow a = 3$, $b^2 = 16 \\Rightarrow b = 4$ (តួ $x^2$ វិជ្ជមាន ⇒ អ័ក្សទទឹងដេក) ដូច្នេះ $c = \\sqrt{a^2 + b^2} = \\sqrt{9 + 16} = 5$ និងអាស៊ីមតូត $y = \\pm \\frac{b}{a}x = \\pm \\frac{4}{3}x$។'
      }
    }
  });

  GeoLab.registerLesson({
    id: HID, section: '2d', category: 'conics', grade: { from: 12, to: 12 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab 1 កែឱ្យ $a = 3, b = 3.5$ ដើម្បីផ្ទៀងផ្ទាត់ $|PF_1 - PF_2| = 6$' }, test: (r) => r.mode === 1 && r.a === 3 && r.b === 3.5 },
      { text: { km: 'ក្នុង Tab 2 ទាញផ្ចិត $I$ ទៅ $(0, 0)$ និងកំណត់ $a = 3, b = 3$ ដើម្បីបានអាស៊ីមតូត $y = \\pm x$' }, test: (r) => r.mode === 2 && r.h === 0 && r.k === 0 && r.a === 3 && r.b === 3 },
      { text: { km: 'ក្នុង Tab 3 ទាញផ្ចិត $I$ ទៅ $(0, 0)$ និងកំណត់ $a = 2, b = 2$ (អ័ក្សទទឹងឈរ)' }, test: (r) => r.mode === 3 && r.h === 0 && r.k === 0 && r.a === 2 && r.b === 2 },
      { text: { km: 'ក្នុង Tab 4 ទាញចំណុចប៉ះ $M$ ទៅកំពូល $(a, 0)$ ដើម្បីឱ្យបន្ទាត់ប៉ះឈរ $x = a$' }, test: (r) => r.mode === 4 && Math.abs(r.y0) < 0.2 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញចំណុចពណ៌លើរូប ឬ slider ហើយមើលសមីការ អាស៊ីមតូត និងផលដកចម្ងាយប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាម Tab)',
        rows: [
          { key: 'm1_eq', label: 'សមីការអ៊ីពែបូល' }, { key: 'm1_abc', label: 'ប៉ារ៉ាម៉ែត្រ $a, b, c$' }, { key: 'm1_F', label: 'កំណុំទាំងពីរ' },
          { key: 'm1_P', label: 'ចំណុចលើអ៊ីពែបូល' }, { key: 'm1_diff', label: 'ផលដក $|PF_1 - PF_2|$' }, { key: 'm1_ecc', label: 'ភាពសំប៉ែត $e$' }, { key: 'm1_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm2_eq', label: 'សមីការស្តង់ដារ' }, { key: 'm2_I', label: 'ផ្ចិត $I(h, k)$' }, { key: 'm2_V', label: 'កំពូល $V_1, V_2$' },
          { key: 'm2_F', label: 'កំណុំ $F_1, F_2$' }, { key: 'm2_asym', label: 'អាស៊ីមតូត' }, { key: 'm2_axes', label: 'ប្រវែងអ័ក្សទទឹង-ឆ្លាស់' }, { key: 'm2_ecc', label: '$c$ និង $e$' }, { key: 'm2_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm3_eq', label: 'សមីការស្តង់ដារ' }, { key: 'm3_I', label: 'ផ្ចិត $I(h, k)$' }, { key: 'm3_V', label: 'កំពូល $V_1, V_2$' },
          { key: 'm3_F', label: 'កំណុំ $F_1, F_2$' }, { key: 'm3_asym', label: 'អាស៊ីមតូត' }, { key: 'm3_axes', label: 'ប្រវែងអ័ក្សទទឹង-ឆ្លាស់' }, { key: 'm3_ecc', label: '$c$ និង $e$' }, { key: 'm3_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm4_eq', label: 'សមីការអ៊ីពែបូល' }, { key: 'm4_M', label: 'ចំណុចប៉ះ $M(x_0, y_0)$' }, { key: 'm4_std', label: 'ទម្រង់ $xx_0/a^2 - yy_0/b^2 = 1$' },
          { key: 'm4_tan', label: 'សមីការបន្ទាត់ប៉ះ' }, { key: 'm4_F', label: 'កំណុំទាំងពីរ' }, { key: 'm4_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm5_eq', label: 'សមីការអ៊ីពែបូល' }, { key: 'm5_I', label: 'ផ្ចិត $I(h, k)$' }, { key: 'm5_V', label: 'កំពូល $V_1, V_2$' }, { key: 'm5_asym', label: 'អាស៊ីមតូត' }, { key: 'm5_axes', label: 'ចតុកោណព្រាង $2a \times 2b$' }, { key: 'm5_res', label: 'វិធីគូសលើសៀវភៅ' }
        ]
      }
    },
    text: {
      km: {
        title: 'កោនិក៖ អ៊ីពែបូល',
        intro: 'អ៊ីពែបូលគឺជាសំណុំចំណុច $P(x, y)$ ក្នុងប្លង់ដែលផលដកដាច់ខាតនៃចម្ងាយពី $P$ ទៅចំណុចនឹងពីរ $F_1, F_2$ (កំណុំ) ស្មើនឹងចំនួនថេរ $2a$៖ $|PF_1 - PF_2| = 2a$។ មេរៀននេះសិក្សានិយមន័យធរណីមាត្រ សមីការអ័ក្សទទឹងដេក-ឈរ ចតុកោណកែងព្រាង អាស៊ីមតូត បន្ទាត់ប៉ះ លក្ខណៈចាំងពន្លឺ និងវិធីគូសលើសៀវភៅដោយបន្ទាត់ប៉ារ៉ាបូល។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab 1៖ ទាញចំណុច $P$ តាមមែកឆ្វេង-ស្តាំ ឬកែ $a, b$ រួចចុច «សង់តាមនិយមន័យ» មើលធ្នូដែកឈាន និងផលដក $|PF_1 - PF_2| = 2a$ ថេរជានិច្ច។',
          'Tab 2៖ ទាញផ្ចិត $I(h, k)$ កំពូល $V_1$ និង $B_1$ នៃអ៊ីពែបូលអ័ក្សទទឹងដេក $\\frac{(x-h)^2}{a^2} - \\frac{(y-k)^2}{b^2} = 1$ រួចចុច «សង់ ៤ ជំហាន» មើលចតុកោណកែងព្រាង និងអាស៊ីមតូត។',
          'Tab 3៖ ប្រៀបធៀបជាមួយអ៊ីពែបូលអ័ក្សទទឹងឈរ $\\frac{(y-k)^2}{a^2} - \\frac{(x-h)^2}{b^2} = 1$ ដែលតួ $y^2$ មានសញ្ញាវិជ្ជមាន និងអាស៊ីមតូត $y - k = \\pm \\frac{a}{b}(x - h)$។',
          'Tab 4៖ ទាញចំណុចប៉ះ $M(x_0, y_0)$ អានសមីការបន្ទាត់ប៉ះ រួចចុច «បាញ់កាំពន្លឺកែវយឺត» មើលកាំពន្លឺតម្រង់ទៅ $F_2$ ចាំងចូលកំណុំ $F_1$។',
          'Tab 5៖ ចុច «សង់លើក្រដាស ៤ ចំហៀង» ដើម្បីមើលការផ្ទឹមបន្ទាត់ប៉ារ៉ាបូលពណ៌ទឹកក្រូចគូសម្តង ១ ចំហៀង ហើយត្រឡប់បន្តបន្ទាប់ទាំង ៤ មែកអោបអាស៊ីមតូត។'
        ],
        property: 'និយមន័យ៖ $|PF_1 - PF_2| = 2a$ ដោយ $c^2 = a^2 + b^2$ និង $e = \\frac{c}{a} > 1$។ អ័ក្សទទឹងដេក៖ $\\frac{(x-h)^2}{a^2} - \\frac{(y-k)^2}{b^2} = 1$, អាស៊ីមតូត $y - k = \\pm\\frac{b}{a}(x - h)$។ អ័ក្សទទឹងឈរ៖ $\\frac{(y-k)^2}{a^2} - \\frac{(x-h)^2}{b^2} = 1$, អាស៊ីមតូត $y - k = \\pm\\frac{a}{b}(x - h)$។',
        facts: [
          ['និយមន័យ និងទំនាក់ទំនង $a,b,c$', '$|PF_1 - PF_2| = 2a$ · $c^2 = a^2 + b^2$ · $e = \\frac{c}{a} > 1$'],
          ['អ័ក្សទទឹងដេក', '$\\frac{(x-h)^2}{a^2} - \\frac{(y-k)^2}{b^2} = 1$ · $y - k = \\pm\\frac{b}{a}(x-h)$'],
          ['អ័ក្សទទឹងឈរ', '$\\frac{(y-k)^2}{a^2} - \\frac{(x-h)^2}{b^2} = 1$ · $y - k = \\pm\\frac{a}{b}(x-h)$'],
          ['សមីការទូទៅ និងបន្ទាត់ប៉ះ', '$Ax^2 + By^2 + Cx + Dy + E = 0$ ($AB < 0$) · $\\frac{xx_0}{a^2} - \\frac{yy_0}{b^2} = 1$']
        ],
        summary: [
          'គ្រប់ចំណុច $P$ លើអ៊ីពែបូលផ្ទៀងផ្ទាត់ $|PF_1 - PF_2| = 2a$ ដោយ $c = \\sqrt{a^2 + b^2} > a$ និង $e = c/a > 1$។',
          'សម្គាល់ទិសអ័ក្សទទឹងតាមតួវិជ្ជមាន៖ តួ $x^2$ វិជ្ជមាន ⇒ ដេក (បើកឆ្វេង-ស្តាំ), តួ $y^2$ វិជ្ជមាន ⇒ ឈរ (បើកលើ-ក្រោម)។',
          'វិធីសង់រហ័ស៖ ដៅផ្ចិតនិងកំពូល → គូសចតុកោណកែងព្រាង $2a \\times 2b$ → គូសបន្ទាត់ខ្វែង (អាស៊ីមតូត) → គូសមែកអ៊ីពែបូលអោបអាស៊ីមតូត។',
          'កាំពន្លឺដែលតម្រង់ទៅកំណុំ $F_2$ ប៉ះមែកអ៊ីពែបូល នឹងចាំងត្រង់ចូលកំណុំ $F_1$។'
        ],
        realLife: 'កែវយឺតតារាសាស្ត្រ (Cassegrain Telescope) ប៉មត្រជាក់រោងចក្រអគ្គិសនី ប្រព័ន្ធកំណត់ទីតាំងតាមផលដកពេលសញ្ញា (LORAN / GPS) និងគន្លងផ្កាយដុះកន្ទុយមិនវិលត្រឡប់ សុទ្ធតែប្រើរាងអ៊ីពែបូល។'
      }
    }
  });

  /* ---------- English (Hyperbola) ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [HID]: 'Hyperbola: geometric definition |PF₁ − PF₂| = 2a, horizontal and vertical standard equations, auxiliary rectangle, asymptotes, tangent and reflection' },
    figToggle: {
      [HID]: {
        modes: ['1. Definition |PF₁ − PF₂| = 2a', '2. Horizontal transverse', '3. Vertical transverse', '4. Tangent & reflection', '5. Hyperbola Curve (Paper)', '6. Hide Equation (Quiz)', '7. Equation Plotter'],
        animPlay: '▶ Animate',
        animPlays: ['▶ Animate Construction', '▶ 4-Step Asymptote Build', '▶ 4-Step Asymptote Build', '▶ Shine Telescope Rays', '▶ Draw 4 Arms on Paper'],
        animStop: '⏹ Stop animation', animReplay: '↺ Replay',
        sa: 'Semi-transverse a', sb: 'Semi-conjugate b',
        rulerBtn: '🟠 French Curve', flipBtn: '⇄ Next Side',
        oriLabels: ['↔ Horizontal', '↕ Vertical'],
        buildSteps: ['1. Plot centre I & vertices V₁, V₂', '2. Draw auxiliary rectangle 2a × 2b', '3. Draw diagonal asymptotes', '4. Align parabola ruler on V₁, V₂ & trace ✓'],
        paperSteps: ['1. Plot centre I & vertices V₁, V₂', '2. Draw 2a × 2b rectangle & asymptotes', '3. Place French curve → Trace V₁ Side 1', '4. Flip curve → Trace V₁ Side 2', '5. Move to V₂ → Trace V₂ Side 1', '6. Flip curve → Trace V₂ Side 2 ✓'],
        reflectDone: 'Rays aimed at F₂ reflect directly into F₁ ✓',
        res1: 'For every point P on the hyperbola, the absolute difference of distances to the two foci is constant: |PF₁ − PF₂| = 2a (with c² = a² + b²)',
        res2: 'The (x − h)² term is positive ⇒ horizontal transverse axis, vertices (h ± a, k), asymptotes y − k = ±(b/a)(x − h)',
        res3: 'The (y − k)² term is positive ⇒ vertical transverse axis, vertices (h, k ± a), asymptotes y − k = ±(a/b)(x − h)',
        res4: 'Tangent at M(x₀, y₀) is xx₀/a² − yy₀/b² = 1, and any ray aimed at F₂ reflects directly into F₁',
        res5: 'Notebook method: plot I, V₁, V₂ → draw the 2a×2b rectangle & asymptotes → trace 1 arm at a time with the orange French curve, flipping across the axis'
      }
    },
    quiz: {
      [HID]: {
        q: 'A hyperbola has equation $\\frac{x^2}{9} - \\frac{y^2}{16} = 1$. What are its focal distance $c$ and asymptotes?',
        options: ['$c = 5$ and $y = \\pm \\frac{4}{3}x$', '$c = \\sqrt{7}$ and $y = \\pm \\frac{4}{3}x$', '$c = 5$ and $y = \\pm \\frac{3}{4}x$'],
        answer: 0,
        explain: 'Here $a^2 = 9 \\Rightarrow a = 3$ and $b^2 = 16 \\Rightarrow b = 4$ (positive $x^2$ ⇒ horizontal transverse axis), so $c = \\sqrt{a^2 + b^2} = \\sqrt{9 + 16} = 5$ and the asymptotes are $y = \\pm \\frac{b}{a}x = \\pm \\frac{4}{3}x$.'
      }
    }
  });

  GeoLab.extendLesson('en', HID, {
    challenges: [
      'In Tab 1 set $a = 3, b = 3.5$ and verify $|PF_1 - PF_2| = 6$',
      'In Tab 2 drag the centre $I$ to $(0, 0)$ and set $a = 3, b = 3$ to get asymptotes $y = \\pm x$',
      'In Tab 3 drag the centre $I$ to $(0, 0)$ and set $a = 2, b = 2$ (vertical transverse axis)',
      'In Tab 4 drag the tangent point $M$ to the vertex $(a, 0)$ so the tangent is vertical $x = a$'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag the coloured points on the figure or the sliders and watch the equation, asymptotes and distance difference update instantly (rows change with the tab)',
      rows: [
        { key: 'm1_eq', label: 'Hyperbola equation' }, { key: 'm1_abc', label: 'Parameters $a, b, c$' }, { key: 'm1_F', label: 'Foci' },
        { key: 'm1_P', label: 'Point on hyperbola' }, { key: 'm1_diff', label: 'Difference $|PF_1 - PF_2|$' }, { key: 'm1_ecc', label: 'Eccentricity $e$' }, { key: 'm1_res', label: 'Conclusion' },
        { key: 'm2_eq', label: 'Standard equation' }, { key: 'm2_I', label: 'Centre $I(h, k)$' }, { key: 'm2_V', label: 'Vertices $V_1, V_2$' },
        { key: 'm2_F', label: 'Foci $F_1, F_2$' }, { key: 'm2_asym', label: 'Asymptotes' }, { key: 'm2_axes', label: 'Transverse & conjugate axes' }, { key: 'm2_ecc', label: '$c$ and $e$' }, { key: 'm2_res', label: 'Conclusion' },
        { key: 'm3_eq', label: 'Standard equation' }, { key: 'm3_I', label: 'Centre $I(h, k)$' }, { key: 'm3_V', label: 'Vertices $V_1, V_2$' },
        { key: 'm3_F', label: 'Foci $F_1, F_2$' }, { key: 'm3_asym', label: 'Asymptotes' }, { key: 'm3_axes', label: 'Transverse & conjugate axes' }, { key: 'm3_ecc', label: '$c$ and $e$' }, { key: 'm3_res', label: 'Conclusion' },
        { key: 'm4_eq', label: 'Hyperbola equation' }, { key: 'm4_M', label: 'Tangent point $M(x_0, y_0)$' }, { key: 'm4_std', label: 'Form $xx_0/a^2 - yy_0/b^2 = 1$' },
        { key: 'm4_tan', label: 'Tangent equation' }, { key: 'm4_F', label: 'Foci' }, { key: 'm4_res', label: 'Conclusion' },
        { key: 'm5_eq', label: 'Hyperbola equation' }, { key: 'm5_I', label: 'Centre $I(h, k)$' }, { key: 'm5_V', label: 'Vertices $V_1, V_2$' }, { key: 'm5_asym', label: 'Asymptotes' }, { key: 'm5_axes', label: 'Guide box $2a \times 2b$' }, { key: 'm5_res', label: 'Notebook steps' }
      ]
    },
    text: {
      title: 'Conic Sections: Hyperbola',
      intro: 'A hyperbola is the set of all points $P(x, y)$ in a plane whose absolute difference of distances to two fixed points $F_1, F_2$ (the foci) is a constant $2a$: $|PF_1 - PF_2| = 2a$. This lesson explores the geometric definition, horizontal and vertical standard equations, auxiliary rectangle, asymptotes, tangents, reflection and sketching on paper with an orange French curve.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: drag point $P$ across either branch or adjust $a, b$, then press "Animate Construction" to watch the compass arcs prove $|PF_1 - PF_2| = 2a$ stays constant.',
        'Tab 2: drag the centre $I(h, k)$, vertex $V_1$ and $B_1$ of the horizontal hyperbola $\\frac{(x-h)^2}{a^2} - \\frac{(y-k)^2}{b^2} = 1$, then press "4-Step Asymptote Build" to see the auxiliary rectangle and asymptotes.',
        'Tab 3: compare with the vertical hyperbola $\\frac{(y-k)^2}{a^2} - \\frac{(x-h)^2}{b^2} = 1$ where the $y^2$ term is positive and the asymptotes are $y - k = \\pm \\frac{a}{b}(x - h)$.',
        'Tab 4: drag the tangent point $M(x_0, y_0)$ to read the tangent equation, then press "Shine Telescope Rays" to see rays aimed at $F_2$ reflect directly into $F_1$.',
        'Tab 5: press "Draw 4 Arms on Paper" to watch the orange French curve trace each half-arm one by one, flipping across the transverse axis at $V_1$ and $V_2$.'
      ],
      property: 'Definition: $|PF_1 - PF_2| = 2a$ with $c^2 = a^2 + b^2$ and $e = \\frac{c}{a} > 1$. Horizontal transverse axis: $\\frac{(x-h)^2}{a^2} - \\frac{(y-k)^2}{b^2} = 1$, asymptotes $y - k = \\pm\\frac{b}{a}(x - h)$. Vertical transverse axis: $\\frac{(y-k)^2}{a^2} - \\frac{(x-h)^2}{b^2} = 1$, asymptotes $y - k = \\pm\\frac{a}{b}(x - h)$.',
      facts: [
        ['Definition & $a, b, c$ relation', '$|PF_1 - PF_2| = 2a$ · $c^2 = a^2 + b^2$ · $e = \\frac{c}{a} > 1$'],
        ['Horizontal transverse axis', '$\\frac{(x-h)^2}{a^2} - \\frac{(y-k)^2}{b^2} = 1$ · $y - k = \\pm\\frac{b}{a}(x-h)$'],
        ['Vertical transverse axis', '$\\frac{(y-k)^2}{a^2} - \\frac{(x-h)^2}{b^2} = 1$ · $y - k = \\pm\\frac{a}{b}(x-h)$'],
        ['General form & tangent', '$Ax^2 + By^2 + Cx + Dy + E = 0$ ($AB < 0$) · $\\frac{xx_0}{a^2} - \\frac{yy_0}{b^2} = 1$']
      ],
      summary: [
        'Every point $P$ on a hyperbola satisfies $|PF_1 - PF_2| = 2a$, with $c = \\sqrt{a^2 + b^2} > a$ and $e = c/a > 1$.',
        'Identify the transverse axis from the positive squared term: $+x^2$ opens left/right, $+y^2$ opens up/down.',
        'Quick sketching steps: plot centre & vertices → draw the $2a \\times 2b$ auxiliary rectangle → draw its diagonals (asymptotes) → trace both branches.',
        'Light rays aimed at one focus $F_2$ reflect off the hyperbolic mirror straight into the other focus $F_1$.'
      ],
      realLife: 'Cassegrain reflecting telescopes, power-plant cooling towers, time-difference navigation systems (LORAN / GPS) and non-returning comet trajectories all follow hyperbolic geometry.'
    }
  });
})();
