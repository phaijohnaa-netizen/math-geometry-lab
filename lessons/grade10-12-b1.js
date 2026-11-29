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
    { init: () => ({ p: 1.5, x0: 3 }) }
  ];
  /** ធានាថាគ្រប់ប៉ារ៉ាម៉ែត្រ និងចំណុច Handle នៅក្នុង viewBox ជានិច្ច */
  function paraFix(tab, st) {
    if (tab === 0) {
      st.p = clamp(half(+st.p || 1.5), 0.5, 2.5);
      const xm = Math.min(6, Math.floor(Math.sqrt(4 * st.p * 5.2) * 2) / 2);
      st.x = clamp(half(+st.x || 0), -xm, xm);
    } else if (tab === 1) {
      st.h = clamp(half(+st.h || 0), -3, 3);
      st.k = clamp(half(+st.k || 0), -2, 2);
      st.p = nonZeroP(+st.p || 1, -2, 2, st.p || 1);
    } else if (tab === 2) {
      st.h = clamp(half(+st.h || 0), -3, 3);
      st.k = clamp(half(+st.k || 0), -2, 2);
      st.p = nonZeroP(+st.p || 1, -2, 2, st.p || 1);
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

  const ID = 'parabola-g12';
  Construct2D.register(ID, withModes([mountPara1, mountParaAxis(false), mountParaAxis(true), mountPara4]));
  window.Grade1012B1 = { paraY, paraX, paraDistF, paraDistD, paraTangent, paraFix, paraBad, eqVert, eqHoriz, PARA };

  /* ---------- ភាសាខ្មែរ ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [ID]: 'ប៉ារ៉ាបូល៖ និយមន័យ PF = PH សមីការស្តង់ដារអ័ក្សឆ្លុះឈរ អ័ក្សឆ្លុះដេក បន្ទាត់ប៉ះ និងលក្ខណៈចាំងពន្លឺ' },
    figToggle: {
      [ID]: {
        modes: ['1. និយមន័យ PF = PH', '2. អ័ក្សឆ្លុះឈរ', '3. អ័ក្សឆ្លុះដេក', '4. បន្ទាត់ប៉ះ និងចាំងពន្លឺ'],
        animPlay: '▶ មើលចលនា',
        animPlays: ['▶ សង់តាមនិយមន័យ', '▶ ប្តូរសញ្ញា p', '▶ ប្តូរសញ្ញា p', '▶ បាញ់កាំពន្លឺ'],
        animStop: '⏹ បិទចលនា', animReplay: '↺ មើលម្តងទៀត',
        sp: 'ប៉ារ៉ាម៉ែត្រ p',
        openUp: 'បើកឡើងលើ (p > 0)', openDown: 'បើកចុះក្រោម (p < 0)',
        openRight: 'បើកទៅស្តាំ (p > 0)', openLeft: 'បើកទៅឆ្វេង (p < 0)',
        reflectDone: 'កាំពន្លឺស្របអ័ក្សឆ្លុះទាំងអស់ ចាំងចូលកំណុំ F ✓',
        res1: 'គ្រប់ចំណុច P លើប៉ារ៉ាបូលមានចម្ងាយស្មើគ្នាពីកំណុំ F និងបន្ទាត់ប្រាប់ទិស Δ (PF = PH)',
        res2: 'តួ x លើកជាការ៉េ ⇒ អ័ក្សឆ្លុះឈរ x = h; p > 0 បើកឡើងលើ, p < 0 បើកចុះក្រោម',
        res3: 'តួ y លើកជាការ៉េ ⇒ អ័ក្សឆ្លុះដេក y = k; p > 0 បើកទៅស្តាំ, p < 0 បើកទៅឆ្វេង',
        res4: 'មេគុណប្រាប់ទិសបន្ទាត់ប៉ះ m = x₀ / (2p) ហើយកាំពន្លឺស្របអ័ក្សឆ្លុះចាំងចូលកំណុំ F ជានិច្ច'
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
          { key: 'm4_tan', label: 'សមីការបន្ទាត់ប៉ះ' }, { key: 'm4_F', label: 'កំណុំ' }, { key: 'm4_res', label: 'សេចក្តីសន្និដ្ឋាន' }
        ]
      }
    },
    text: {
      km: {
        title: 'កោនិក៖ ប៉ារ៉ាបូល',
        intro: 'ប៉ារ៉ាបូលគឺជាសំណុំចំណុច $P(x, y)$ ក្នុងប្លង់ដែលមានចម្ងាយស្មើគ្នាពីចំណុចនឹង $F$ (កំណុំ) និងបន្ទាត់នឹង $\\Delta$ (បន្ទាត់ប្រាប់ទិស)៖ $PF = PH$។ មេរៀននេះសិក្សានិយមន័យធរណីមាត្រ សមីការស្តង់ដារអ័ក្សឆ្លុះឈរ អ័ក្សឆ្លុះដេក បន្ទាត់ប៉ះ និងលក្ខណៈចាំងពន្លឺ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab 1៖ ទាញចំណុច $P$ តាមបណ្តោយប៉ារ៉ាបូល ឬកែ $p$ រួចចុច «សង់តាមនិយមន័យ» ដើម្បីមើលបន្ទាត់កែងពី $H$ និងធ្នូដែកឈានបង្ហាញថា $PF = PH$ ជានិច្ច។',
          'Tab 2៖ ទាញកំពូល $V(h, k)$ និងកំណុំ $F$ នៃប៉ារ៉ាបូលអ័ក្សឆ្លុះឈរ $(x - h)^2 = 4p(y - k)$ ហើយសង្កេតទិសបើកឡើងលើ ($p > 0$) ឬចុះក្រោម ($p < 0$)។',
          'Tab 3៖ ទាញកំពូល $V(h, k)$ និងកំណុំ $F$ នៃប៉ារ៉ាបូលអ័ក្សឆ្លុះដេក $(y - k)^2 = 4p(x - h)$ ហើយសង្កេតទិសបើកទៅស្តាំ ($p > 0$) ឬឆ្វេង ($p < 0$)។',
          'Tab 4៖ ទាញចំណុចប៉ះ $M(x_0, y_0)$ ដើម្បីអានសមីការបន្ទាត់ប៉ះ រួចចុច «បាញ់កាំពន្លឺ» មើលកាំពន្លឺស្របអ័ក្សឆ្លុះចាំងចូលកំណុំ $F$។'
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
    figAria: { [ID]: 'Parabola: geometric definition PF = PH, vertical and horizontal standard equations, tangent line and reflection property' },
    figToggle: {
      [ID]: {
        modes: ['1. Definition PF = PH', '2. Vertical axis', '3. Horizontal axis', '4. Tangent & reflection'],
        animPlay: '▶ Animate',
        animPlays: ['▶ Animate Construction', '▶ Sweep p', '▶ Sweep p', '▶ Shine Light Rays'],
        animStop: '⏹ Stop animation', animReplay: '↺ Replay',
        sp: 'Parameter p',
        openUp: 'Opens upwards (p > 0)', openDown: 'Opens downwards (p < 0)',
        openRight: 'Opens right (p > 0)', openLeft: 'Opens left (p < 0)',
        reflectDone: 'All parallel rays reflect to the focus F ✓',
        res1: 'Every point P on the parabola is equidistant from the focus F and the directrix Δ (PF = PH)',
        res2: 'The x term is squared ⇒ vertical axis x = h; p > 0 opens upwards, p < 0 opens downwards',
        res3: 'The y term is squared ⇒ horizontal axis y = k; p > 0 opens right, p < 0 opens left',
        res4: 'Tangent gradient m = x₀ / (2p), and every ray parallel to the axis reflects through the focus F'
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
        { key: 'm4_tan', label: 'Tangent equation' }, { key: 'm4_F', label: 'Focus' }, { key: 'm4_res', label: 'Conclusion' }
      ]
    },
    text: {
      title: 'Conic Sections: Parabola',
      intro: 'A parabola is the set of all points $P(x, y)$ in a plane that are equidistant from a fixed point $F$ (the focus) and a fixed line $\\Delta$ (the directrix): $PF = PH$. This lesson explores the geometric definition, vertical and horizontal standard equations, tangents and the reflection property.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: drag point $P$ along the parabola or adjust $p$, then press "Animate Construction" to watch the perpendicular from $H$ and compass arc prove $PF = PH$ everywhere.',
        'Tab 2: drag the vertex $V(h, k)$ and focus $F$ of the vertical parabola $(x - h)^2 = 4p(y - k)$ and see how $p > 0$ opens upwards and $p < 0$ opens downwards.',
        'Tab 3: drag the vertex $V(h, k)$ and focus $F$ of the horizontal parabola $(y - k)^2 = 4p(x - h)$ and see how $p > 0$ opens right and $p < 0$ opens left.',
        'Tab 4: drag the point of tangency $M(x_0, y_0)$ to read the tangent equation, then press "Shine Light Rays" to see parallel rays reflect into the focus $F$.'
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
    { init: () => ({ a: 5, b: 3, deg: 55 }) }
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
    else pts.push(ellPt(0, 0, st.a, st.b, st.deg, true), { x: st.a, y: 0 });
    return pts.filter((p) => { const q = toPx(p); return !(q.x >= 4 && q.x <= W - 4 && q.y >= 4 && q.y <= HT - 4); }).length;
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
      let st = ELL[tab].init();
      const svg = coordSvg(stage, L.aria);
      const majL = line(svg, GREEN, 1.8, { 'stroke-dasharray': '5 4' });
      const minL = line(svg, TEAL, 1.8, { 'stroke-dasharray': '5 4' });
      const curve = pathEl(svg, BLUE, 2.8);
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
        const O = toPx({ x: h, y: k });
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
      attachDrag(svg, hO, (pt) => { an.stop(); const m = toMath(pt); st.h = m.x; st.k = m.y; ellFix(tab, st); update(); });
      attachDrag(svg, hV, (pt) => { an.stop(); const m = toMath(pt); st.a = Math.abs(horiz ? m.x - st.h : m.y - st.k); ellFix(tab, st); update(); });
      attachDrag(svg, hB, (pt) => { an.stop(); const m = toMath(pt); st.b = Math.abs(horiz ? m.y - st.k : m.x - st.h); ellFix(tab, st); update(); });
      const sA = makeSlider(stage, L.sa || 'a', 2, horiz ? 5.5 : 4.5, 0.5, (v) => { an.stop(); st.a = v; if (st.b >= st.a) st.b = st.a - 0.5; update(); });
      const sB = makeSlider(stage, L.sb || 'b', 1, 4, 0.5, (v) => { an.stop(); st.b = Math.min(v, st.a - 0.5); update(); });
      stage.appendChild(resetBar(L, () => { an.stop(); st = ELL[tab].init(); update(); }, [an.btn]));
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

  const EID = 'ellipse-g12';
  Construct2D.register(EID, withModes([mountEll1, mountEllAxis(true), mountEllAxis(false), mountEll4]));
  Object.assign(window.Grade1012B1, { ellC, ellPt, ellSum, ellTangent, ellFix, ellBad, eqEll, ELL });

  /* ---------- ភាសាខ្មែរ (អេលីប) ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [EID]: 'អេលីប៖ និយមន័យ PF₁ + PF₂ = 2a សមីការអ័ក្សធំដេក អ័ក្សធំឈរ បន្ទាត់ប៉ះ និងលក្ខណៈចាំងរលកពី F₁ ទៅ F₂' },
    figToggle: {
      [EID]: {
        modes: ['1. និយមន័យ PF₁ + PF₂ = 2a', '2. អ័ក្សធំដេក', '3. អ័ក្សធំឈរ', '4. បន្ទាត់ប៉ះ និងចាំងរលក'],
        animPlay: '▶ មើលចលនា',
        animPlays: ['▶ សង់ដោយខ្សែចងកំណុំ', '▶ ប្តូរភាពសំប៉ែត e', '▶ ប្តូរភាពសំប៉ែត e', '▶ បាញ់រលកពី F₁ ទៅ F₂'],
        animStop: '⏹ បិទចលនា', animReplay: '↺ មើលម្តងទៀត',
        sa: 'កន្លះអ័ក្សធំ a', sb: 'កន្លះអ័ក្សតូច b',
        reflectDone: 'រលកគ្រប់ទិសពី F₁ មកដល់ F₂ ព្រមគ្នា ✓',
        res1: 'ផលបូកចម្ងាយពីគ្រប់ចំណុច P លើអេលីបទៅកំណុំទាំងពីរថេរជានិច្ច៖ PF₁ + PF₂ = 2a (ដោយ c² = a² − b²)',
        res2: 'ភាគបែងធំ a² នៅក្រោម (x − h)² ⇒ អ័ក្សធំដេក (ស្របអ័ក្ស Ox) ហើយកំណុំស្ថិតលើបន្ទាត់ y = k',
        res3: 'ភាគបែងធំ a² នៅក្រោម (y − k)² ⇒ អ័ក្សធំឈរ (ស្របអ័ក្ស Oy) ហើយកំណុំស្ថិតលើបន្ទាត់ x = h',
        res4: 'បន្ទាត់ប៉ះត្រង់ M(x₀, y₀) មានសមីការ xx₀/a² + yy₀/b² = 1 ហើយរលកចេញពី F₁ ចាំងចូល F₂ ព្រមគ្នា'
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
          { key: 'm4_tan', label: 'សមីការបន្ទាត់ប៉ះ' }, { key: 'm4_F', label: 'កំណុំទាំងពីរ' }, { key: 'm4_res', label: 'សេចក្តីសន្និដ្ឋាន' }
        ]
      }
    },
    text: {
      km: {
        title: 'កោនិក៖ អេលីប',
        intro: 'អេលីបគឺជាសំណុំចំណុច $P(x, y)$ ក្នុងប្លង់ដែលផលបូកចម្ងាយពី $P$ ទៅចំណុចនឹងពីរ $F_1, F_2$ (កំណុំ) ស្មើនឹងចំនួនថេរ $2a$ ($2a > F_1F_2$)៖ $PF_1 + PF_2 = 2a$។ មេរៀននេះសិក្សានិយមន័យធរណីមាត្រ សមីការអ័ក្សធំដេក អ័ក្សធំឈរ បន្ទាត់ប៉ះ និងលក្ខណៈចាំងរលក។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab 1៖ ទាញចំណុច $P$ ជុំវិញអេលីប ឬកែ $a, b$ រួចចុច «សង់ដោយខ្សែចងកំណុំ» ដើម្បីមើលធ្នូដែកឈាន និងផលបូក $PF_1 + PF_2 = 2a$ ថេរជានិច្ច។',
          'Tab 2៖ ទាញផ្ចិត $O(h, k)$ កំពូល $V_1$ និង $B_1$ នៃអេលីបអ័ក្សធំដេក $\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1$ ($a > b$) ហើយសង្កេតភាពសំប៉ែត $e = c/a$។',
          'Tab 3៖ ប្រៀបធៀបជាមួយអេលីបអ័ក្សធំឈរ $\\frac{(x-h)^2}{b^2} + \\frac{(y-k)^2}{a^2} = 1$ ដែលភាគបែងធំ $a^2$ ស្ថិតនៅក្រោមតួ $y$។',
          'Tab 4៖ ទាញចំណុចប៉ះ $M(x_0, y_0)$ ដើម្បីអានសមីការបន្ទាត់ប៉ះ រួចចុច «បាញ់រលកពី $F_1$ ទៅ $F_2$» មើលរលកគ្រប់ទិសមកដល់កំណុំ $F_2$ ព្រមគ្នា។'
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
        modes: ['1. Definition PF₁ + PF₂ = 2a', '2. Horizontal major axis', '3. Vertical major axis', '4. Tangent & reflection'],
        animPlay: '▶ Animate',
        animPlays: ['▶ Animate String Construction', '▶ Sweep Eccentricity e', '▶ Sweep Eccentricity e', '▶ Emit Waves F₁ → F₂'],
        animStop: '⏹ Stop animation', animReplay: '↺ Replay',
        sa: 'Semi-major a', sb: 'Semi-minor b',
        reflectDone: 'All waves from F₁ arrive at F₂ simultaneously ✓',
        res1: 'For every point P on the ellipse, the sum of distances to the two foci is constant: PF₁ + PF₂ = 2a (with c² = a² − b²)',
        res2: 'The larger denominator a² is under (x − h)² ⇒ horizontal major axis and foci along y = k',
        res3: 'The larger denominator a² is under (y − k)² ⇒ vertical major axis and foci along x = h',
        res4: 'Tangent at M(x₀, y₀) is xx₀/a² + yy₀/b² = 1, and every wave emitted from F₁ reflects directly to F₂'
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
        { key: 'm4_tan', label: 'Tangent equation' }, { key: 'm4_F', label: 'Foci' }, { key: 'm4_res', label: 'Conclusion' }
      ]
    },
    text: {
      title: 'Conic Sections: Ellipse',
      intro: 'An ellipse is the set of all points $P(x, y)$ in a plane whose sum of distances to two fixed points $F_1, F_2$ (the foci) is a constant $2a$ ($2a > F_1F_2$): $PF_1 + PF_2 = 2a$. This lesson explores the geometric definition, horizontal and vertical standard equations, tangents and the wave-reflection property.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: drag point $P$ around the ellipse or adjust $a, b$, then press "Animate String Construction" to watch the compass arcs and see $PF_1 + PF_2 = 2a$ stay constant.',
        'Tab 2: drag the centre $O(h, k)$, vertex $V_1$ and co-vertex $B_1$ of the horizontal ellipse $\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1$ ($a > b$) and watch the eccentricity $e = c/a$.',
        'Tab 3: compare with the vertical ellipse $\\frac{(x-h)^2}{b^2} + \\frac{(y-k)^2}{a^2} = 1$ where the larger denominator $a^2$ lies under the $y$ term.',
        'Tab 4: drag the tangent point $M(x_0, y_0)$ to read the tangent equation, then press "Emit Waves F₁ → F₂" to watch waves from every direction arrive at $F_2$ at the same instant.'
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
})();
