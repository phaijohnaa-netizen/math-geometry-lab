/* មេរៀនថ្នាក់ទី ១០–១១ — បំលែងធរណីមាត្រ (transformations-g10, Lesson #44)
   ៥ របៀបអន្តរកម្ម (Dropdown ១ ជួរ + ចលនា ▶ លេងចលនា / ⏸ ផ្អាក លើរបៀប ១–៤):
     ១) បម្លាស់ទី (Translation T_v)
     ២) ឆ្លុះធៀបបន្ទាត់ (Reflection S_d)
     ៣) បង្វិលជុំវិញចំណុច (Rotation R(O, θ))
     ៤) អូម៉ូតេទី (Homothety / Dilation H(O, k))
     ៥) លំហាត់អនុវត្ត (Interactive Quiz — 2-Stage Reveal)
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, attachDrag, makeHandle } = Construct2D.helpers;
  const BLUE = '#2563eb', GREEN = '#059669', RED = '#dc2626', ORANGE = '#ea580c', PURP = '#7c3aed', SLATE = '#64748b';
  const OX = 200, OY = 150, SC = 24;
  const D = Math.PI / 180;
  const pxX = (x) => OX + x * SC;
  const pxY = (y) => OY - y * SC;
  const toPx = (p) => ({ x: pxX(p.x), y: pxY(p.y) });
  const toMath = (p) => ({ x: (p.x - OX) / SC, y: (OY - p.y) / SC });
  const half = (v) => Math.round(v * 2) / 2;
  const clean0 = (v) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 100) / 100);
  const fm2 = (v) => { const r = clean0(v); return r === 0 ? '0' : String(r); };
  const sNum = (v) => { const r = clean0(v); return r < 0 ? '−' + fm2(-r) : fm2(r); };
  const texNum = (v) => { const r = clean0(v); return r === 0 ? '0' : String(r); };
  const mathHtml = (tex, display) => (window.renderMathTex ? window.renderMathTex(tex, display) : String(tex));
  const mv = (tex, plain) => ({ tex, plain });
  const ptPlain = (p) => `(${sNum(p.x)}, ${sNum(p.y)})`;
  const ptTex = (p) => `(${texNum(p.x)},\\ ${texNum(p.y)})`;

  /* ---------- មុខងារគណិតវិទ្យាសុទ្ធ (សម្រាប់តេស្ត) ---------- */
  const translatePt = (p, v) => ({ x: clean0(p.x + v.x), y: clean0(p.y + v.y) });

  function reflectPt(p, axis) {
    if (axis === 'ox') return { x: clean0(p.x), y: clean0(-p.y) };
    if (axis === 'oy') return { x: clean0(-p.x), y: clean0(p.y) };
    if (axis === 'yx') return { x: clean0(p.y), y: clean0(p.x) };
    if (axis === 'ynx') return { x: clean0(-p.y), y: clean0(-p.x) };
    return { x: clean0(p.x), y: clean0(p.y) };
  }

  function rotatePt(p, deg) {
    const a = ((deg % 360) + 360) % 360;
    if (a === 0) return { x: clean0(p.x), y: clean0(p.y) };
    if (a === 90) return { x: clean0(-p.y), y: clean0(p.x) };
    if (a === 180) return { x: clean0(-p.x), y: clean0(-p.y) };
    if (a === 270) return { x: clean0(p.y), y: clean0(-p.x) };
    const rad = deg * D, c = Math.cos(rad), s = Math.sin(rad);
    return { x: clean0(p.x * c - p.y * s), y: clean0(p.x * s + p.y * c) };
  }

  const dilatePt = (p, k) => ({ x: clean0(p.x * k), y: clean0(p.y * k) });

  const triArea = (A, B, C) => clean0(Math.abs((B.x - A.x) * (C.y - A.y) - (C.x - A.x) * (B.y - A.y)) / 2);

  /* ---------- helper គូរ SVG & UI ---------- */
  const line = (svg, stroke, w, extra) => el('line', Object.assign({ stroke, 'stroke-width': w || 2, 'stroke-linecap': 'round' }, extra || {}), svg);
  const lbl = (svg, str, extra) => text(str, Object.assign({ 'font-size': 12.5, 'font-style': 'normal', 'font-weight': 700, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 3.5, 'paint-order': 'stroke' }, extra || {}), svg);
  const setPt = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); };
  const place = (t, x, y) => { t.setAttribute('x', clamp(x, 16, W - 16)); t.setAttribute('y', clamp(y + 4, 14, HT - 6)); };
  const vis = (n, on) => { n.style.display = on ? '' : 'none'; };
  const clampPt = (p) => ({ x: clamp(half(p.x), -7, 7), y: clamp(half(p.y), -5, 5) });
  const setTri = (poly, A, B, C) => {
    const a = toPx(A), b = toPx(B), c = toPx(C);
    poly.setAttribute('points', `${a.x.toFixed(1)},${a.y.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)} ${c.x.toFixed(1)},${c.y.toFixed(1)}`);
  };

  function labelOffset(p, cent, dist) {
    const P = toPx(p), C = toPx(cent);
    const dx = P.x - C.x, dy = P.y - C.y, len = Math.hypot(dx, dy) || 1;
    const d = dist || 14;
    return { x: P.x + (dx / len) * d, y: P.y + (dy / len) * d };
  }
  const centroid = (A, B, C) => ({ x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 });

  function makeArrow(svg, color, width, dashed) {
    const g = el('g', {}, svg);
    const seg = line(g, color, width || 2.8, dashed ? { 'stroke-dasharray': dashed } : {});
    const head = el('polygon', { fill: color }, g);
    return {
      g, seg, head,
      set(p0, p1) {
        const dx = p1.x - p0.x, dy = p1.y - p0.y, len = Math.hypot(dx, dy);
        if (len < 2) { vis(g, false); return; }
        vis(g, true);
        const ux = dx / len, uy = dy / len, hl = Math.min(11, len * 0.45), hw = hl * 0.44;
        const bx = p1.x - ux * hl, by = p1.y - uy * hl;
        setLine(seg, p0, { x: bx, y: by });
        head.setAttribute('points', `${p1.x.toFixed(1)},${p1.y.toFixed(1)} ${(bx - uy * hw).toFixed(1)},${(by + ux * hw).toFixed(1)} ${(bx + uy * hw).toFixed(1)},${(by - ux * hw).toFixed(1)}`);
      }
    };
  }

  function coordSvg(stage, aria) {
    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': aria || 'figure' });
    svg.style.touchAction = 'none';
    const g = el('g', { stroke: '#e5e7eb', 'stroke-width': 1 }, svg);
    for (let k = -8; k <= 8; k++) el('line', { x1: pxX(k), y1: 0, x2: pxX(k), y2: HT }, g);
    for (let k = -6; k <= 6; k++) el('line', { x1: 0, y1: pxY(k), x2: W, y2: pxY(k) }, g);
    el('line', { x1: 0, y1: OY, x2: W, y2: OY, stroke: '#475569', 'stroke-width': 1.5 }, svg);
    el('line', { x1: OX, y1: 0, x2: OX, y2: HT, stroke: '#475569', 'stroke-width': 1.5 }, svg);
    el('polygon', { points: `${W - 2},${OY} ${W - 10},${OY - 3.5} ${W - 10},${OY + 3.5}`, fill: '#475569' }, svg);
    el('polygon', { points: `${OX},2 ${OX - 3.5},10 ${OX + 3.5},10`, fill: '#475569' }, svg);
    const tk = { 'font-size': 10, 'font-style': 'normal', fill: SLATE, 'text-anchor': 'middle' };
    for (let k = -6; k <= 6; k += 2) if (k) text(k < 0 ? '−' + (-k) : String(k), Object.assign({}, tk, { x: pxX(k), y: OY + 12 }), svg);
    for (let k = -4; k <= 4; k += 2) if (k) text(k < 0 ? '−' + (-k) : String(k), Object.assign({}, tk, { x: OX - 6, y: pxY(k) + 3.5, 'text-anchor': 'end' }), svg);
    text('0', Object.assign({}, tk, { x: OX - 6, y: OY + 12, 'text-anchor': 'end' }), svg);
    text('x', Object.assign({}, tk, { x: W - 9, y: OY - 8, 'font-size': 12, fill: '#334155' }), svg);
    text('y', Object.assign({}, tk, { x: OX + 10, y: 12, 'font-size': 12, fill: '#334155' }), svg);
    stage.appendChild(svg);
    return svg;
  }

  function resetBar(L, onReset, extraBtns) {
    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    (extraBtns || []).forEach((b) => bar.appendChild(b));
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn-reset'; b.textContent = L.reset || 'Reset';
    b.addEventListener('click', onReset);
    bar.appendChild(b);
    return bar;
  }

  function makeDropdown(labels, onSelect, L) {
    const wrap = document.createElement('div');
    wrap.className = 'mode-select-wrap'; wrap.setAttribute('role', 'group');
    const prev = document.createElement('button');
    prev.type = 'button'; prev.className = 'mode-nav-btn mode-prev'; prev.textContent = '‹';
    prev.setAttribute('aria-label', L.prevMode || 'Previous mode');
    const sel = document.createElement('select');
    sel.className = 'mode-select';
    sel.setAttribute('aria-label', L.modeLabel || 'Select mode');
    labels.forEach((txt, i) => {
      const opt = document.createElement('option');
      opt.value = String(i); opt.textContent = txt;
      sel.appendChild(opt);
    });
    const next = document.createElement('button');
    next.type = 'button'; next.className = 'mode-nav-btn mode-next'; next.textContent = '›';
    next.setAttribute('aria-label', L.nextMode || 'Next mode');
    const go = (i) => {
      const idx = clamp(i, 0, labels.length - 1);
      if (sel.selectedIndex !== idx) { sel.selectedIndex = idx; sel.dispatchEvent(new Event('change')); }
    };
    sel.addEventListener('change', () => onSelect(sel.selectedIndex));
    prev.addEventListener('click', () => go(sel.selectedIndex - 1));
    next.addEventListener('click', () => go(sel.selectedIndex + 1));
    wrap.append(prev, sel, next);
    return {
      sw: wrap,
      set(i) { sel.selectedIndex = i; prev.disabled = i <= 0; next.disabled = i >= labels.length - 1; }
    };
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
      const S = makeDropdown(names, (i) => setMode(i), L);
      function setMode(i) {
        if (i === cur) return;
        cur = i; runCleanup(); stage.innerHTML = ''; S.set(i);
        if (hooks.onMode) hooks.onMode('explore');
        api.show('m' + (i + 1) + '_');
        cleanup = modes[i](stage, api, L) || null;
      }
      Construct2D.cleanup = runCleanup;
      container.append(S.sw, stage);
      setMode(0);
    };
  }

  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpPt = (p, q, t) => ({ x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t) });

  /** ប៊ូតុង ▶ លេងចលនា / ⏸ ផ្អាក ជាមួយ rAF cleanup សុវត្ថិភាព */
  function makeAnim(L, onFrame, onStop, dur) {
    let playing = false, rafId = null, lastTs = 0, elapsed = 0;
    const DUR = dur || 4000;
    const sched = () => Construct2D.scheduler || { request: (fn) => requestAnimationFrame(fn), cancel: (id) => cancelAnimationFrame(id) };
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'btn-vec-play';
    const sync = () => {
      btn.setAttribute('aria-pressed', String(playing));
      btn.textContent = playing ? (L.animPause || '⏸ Pause') : (L.animPlay || '▶ Play animation');
    };
    function tick(ts) {
      if (!playing) return;
      const dt = lastTs ? Math.min(100, Math.max(0, ts - lastTs)) : 16;
      lastTs = ts;
      elapsed = (elapsed + dt) % DUR;
      onFrame(elapsed / DUR);
      rafId = sched().request(tick);
    }
    function start() {
      if (playing) return;
      playing = true; lastTs = 0; sync();
      onFrame(elapsed / DUR);
      rafId = sched().request(tick);
    }
    function pause() {
      if (rafId !== null) { sched().cancel(rafId); rafId = null; }
      playing = false; sync();
    }
    function stop(restore) {
      if (rafId !== null) { sched().cancel(rafId); rafId = null; }
      const was = playing || elapsed > 0;
      playing = false; elapsed = 0; lastTs = 0; sync();
      if (restore !== false && was && onStop) onStop();
    }
    btn.addEventListener('click', () => { if (playing) pause(); else start(); });
    sync();
    return { btn, isPlaying: () => playing, stop: () => stop(true), kill: () => stop(false) };
  }

  function formatShiftTex(v, axis) {
    if (v === 0) return axis;
    return v > 0 ? `${axis} + ${texNum(v)}` : `${axis} - ${texNum(-v)}`;
  }

  /* =====================================================================
     Mode 1 — បម្លាស់ទី (Translation T_v)
     ===================================================================== */
  function mountTrans(stage, api, L) {
    let A = { x: -5, y: 1 }, B = { x: -2, y: 1 }, C = { x: -4, y: 4 };
    let v = { x: 5, y: -3 };
    const svg = coordSvg(stage, L.aria);
    const tracks = [0, 1, 2].map(() => line(svg, '#94a3b8', 1.6, { 'stroke-dasharray': '5 4' }));
    const polySrc = el('polygon', { fill: 'rgba(37,99,235,0.14)', stroke: BLUE, 'stroke-width': 2.2 }, svg);
    const polyImg = el('polygon', { fill: 'rgba(5,150,105,0.16)', stroke: GREEN, 'stroke-width': 2.2 }, svg);
    const polyGhost = el('polygon', { fill: 'rgba(124,58,237,0.18)', stroke: PURP, 'stroke-width': 2.2, 'stroke-dasharray': '5 3' }, svg);
    vis(polyGhost, false);
    const arrV = makeArrow(svg, ORANGE, 3);
    const imgDots = [0, 1, 2].map(() => el('circle', { r: 3.5, fill: GREEN }, svg));
    const lSrc = ['A', 'B', 'C'].map((n) => lbl(svg, n, { fill: BLUE }));
    const lImg = ["A'", "B'", "C'"].map((n) => lbl(svg, n, { fill: GREEN }));
    const lV = lbl(svg, 'v', { fill: ORANGE });
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hC = makeHandle(svg, 'C'), hV = makeHandle(svg, 'v');
    [hA, hB, hC].forEach((h) => h.setAttribute('fill', BLUE));
    hV.setAttribute('fill', ORANGE);

    function update() {
      const Ap = translatePt(A, v), Bp = translatePt(B, v), Cp = translatePt(C, v);
      const src = [A, B, C], img = [Ap, Bp, Cp];
      setTri(polySrc, A, B, C); setTri(polyImg, Ap, Bp, Cp); vis(polyGhost, false);
      const O = toPx({ x: 0, y: 0 }), Vp = toPx(v);
      arrV.set(O, Vp); setPt(hV, Vp);
      place(lV, Vp.x + (v.x >= 0 ? 14 : -14), Vp.y + (v.y >= 0 ? -10 : 14));
      const cSrc = centroid(A, B, C), cImg = centroid(Ap, Bp, Cp);
      [hA, hB, hC].forEach((h, i) => setPt(h, toPx(src[i])));
      for (let i = 0; i < 3; i++) {
        setLine(tracks[i], toPx(src[i]), toPx(img[i]));
        setPt(imgDots[i], toPx(img[i]));
        const p1 = labelOffset(src[i], cSrc, 14), p2 = labelOffset(img[i], cImg, 14);
        place(lSrc[i], p1.x, p1.y); place(lImg[i], p2.x, p2.y);
      }
      const s = triArea(A, B, C);
      api.emit('m1_', {
        v: mv(`\\vec{v} = ${ptTex(v)}`, `v = ${ptPlain(v)}`),
        rule: mv(`(x, y) \\mapsto (${formatShiftTex(v.x, 'x')},\\ ${formatShiftTex(v.y, 'y')})`, `(x, y) → (x+${sNum(v.x)}, y+${sNum(v.y)})`),
        A: mv(`A${ptTex(A)} \\mapsto A'${ptTex(Ap)}`, `A${ptPlain(A)} → A'${ptPlain(Ap)}`),
        B: mv(`B${ptTex(B)} \\mapsto B'${ptTex(Bp)}`, `B${ptPlain(B)} → B'${ptPlain(Bp)}`),
        C: mv(`C${ptTex(C)} \\mapsto C'${ptTex(Cp)}`, `C${ptPlain(C)} → C'${ptPlain(Cp)}`),
        area: mv(`S' = S = ${texNum(s)}`, `S' = S = ${fm2(s)}`)
      }, { vx: v.x, vy: v.y, Ax: A.x, Ay: A.y, Apx: Ap.x, Apy: Ap.y });
    }

    function onFrame(t) {
      const p = ease(clamp(t / 0.78, 0, 1));
      const Ap = translatePt(A, v), Bp = translatePt(B, v), Cp = translatePt(C, v);
      vis(polyGhost, true);
      setTri(polyGhost, lerpPt(A, Ap, p), lerpPt(B, Bp, p), lerpPt(C, Cp, p));
    }

    const anim = makeAnim(L, onFrame, update, 3600);
    attachDrag(svg, hA, (pt) => { anim.stop(); A = clampPt(toMath(pt)); update(); });
    attachDrag(svg, hB, (pt) => { anim.stop(); B = clampPt(toMath(pt)); update(); });
    attachDrag(svg, hC, (pt) => { anim.stop(); C = clampPt(toMath(pt)); update(); });
    attachDrag(svg, hV, (pt) => { anim.stop(); v = clampPt(toMath(pt)); update(); });
    stage.appendChild(resetBar(L, () => {
      anim.stop(); A = { x: -5, y: 1 }; B = { x: -2, y: 1 }; C = { x: -4, y: 4 }; v = { x: 5, y: -3 }; update();
    }, [anim.btn]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 2 — ឆ្លុះធៀបបន្ទាត់ (Reflection S_d)
     ===================================================================== */
  function mountRefl(stage, api, L) {
    let A = { x: 1, y: 1 }, B = { x: 4, y: 1 }, C = { x: 2, y: 4 }, axis = 'oy';
    const svg = coordSvg(stage, L.aria);
    const mirror = line(svg, ORANGE, 2.8, { 'stroke-dasharray': '7 4' });
    const conns = [0, 1, 2].map(() => line(svg, '#94a3b8', 1.5, { 'stroke-dasharray': '4 3' }));
    const mids = [0, 1, 2].map(() => el('circle', { r: 3, fill: ORANGE }, svg));
    const polySrc = el('polygon', { fill: 'rgba(37,99,235,0.14)', stroke: BLUE, 'stroke-width': 2.2 }, svg);
    const polyImg = el('polygon', { fill: 'rgba(5,150,105,0.16)', stroke: GREEN, 'stroke-width': 2.2 }, svg);
    const polyGhost = el('polygon', { fill: 'rgba(124,58,237,0.18)', stroke: PURP, 'stroke-width': 2.2, 'stroke-dasharray': '5 3' }, svg);
    vis(polyGhost, false);
    const imgDots = [0, 1, 2].map(() => el('circle', { r: 3.5, fill: GREEN }, svg));
    const lSrc = ['A', 'B', 'C'].map((n) => lbl(svg, n, { fill: BLUE }));
    const lImg = ["A'", "B'", "C'"].map((n) => lbl(svg, n, { fill: GREEN }));
    const lAxis = lbl(svg, '', { fill: ORANGE, 'font-size': 12 });
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hC = makeHandle(svg, 'C');
    [hA, hB, hC].forEach((h) => h.setAttribute('fill', BLUE));

    const AXES = [
      ['ox', 'Ox (y = 0)', 'Ox:\\ y = 0', '(x, y) \\mapsto (x,\\ -y)', '(x, y) → (x, −y)'],
      ['oy', 'Oy (x = 0)', 'Oy:\\ x = 0', '(x, y) \\mapsto (-x,\\ y)', '(x, y) → (−x, y)'],
      ['yx', 'y = x', 'd:\\ y = x', '(x, y) \\mapsto (y,\\ x)', '(x, y) → (y, x)'],
      ['ynx', 'y = −x', 'd:\\ y = -x', '(x, y) \\mapsto (-y,\\ -x)', '(x, y) → (−y, −x)']
    ];
    const axBtns = AXES.map(([id, label]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tf-axis-btn'; b.dataset.axis = id; b.textContent = label;
      return b;
    });

    function update() {
      const Ap = reflectPt(A, axis), Bp = reflectPt(B, axis), Cp = reflectPt(C, axis);
      const src = [A, B, C], img = [Ap, Bp, Cp];
      setTri(polySrc, A, B, C); setTri(polyImg, Ap, Bp, Cp); vis(polyGhost, false);
      if (axis === 'ox') { setLine(mirror, toPx({ x: -8, y: 0 }), toPx({ x: 8, y: 0 })); lAxis.textContent = 'Ox (y = 0)'; place(lAxis, W - 46, OY - 12); }
      else if (axis === 'oy') { setLine(mirror, toPx({ x: 0, y: -6 }), toPx({ x: 0, y: 6 })); lAxis.textContent = 'Oy (x = 0)'; place(lAxis, OX + 38, 18); }
      else if (axis === 'yx') { setLine(mirror, toPx({ x: -6, y: -6 }), toPx({ x: 6, y: 6 })); lAxis.textContent = 'y = x'; place(lAxis, pxX(5), pxY(5.4)); }
      else { setLine(mirror, toPx({ x: -6, y: 6 }), toPx({ x: 6, y: -6 })); lAxis.textContent = 'y = −x'; place(lAxis, pxX(-5), pxY(5.4)); }
      axBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.axis === axis)));
      const cSrc = centroid(A, B, C), cImg = centroid(Ap, Bp, Cp);
      [hA, hB, hC].forEach((h, i) => setPt(h, toPx(src[i])));
      for (let i = 0; i < 3; i++) {
        setLine(conns[i], toPx(src[i]), toPx(img[i]));
        setPt(mids[i], toPx({ x: (src[i].x + img[i].x) / 2, y: (src[i].y + img[i].y) / 2 }));
        setPt(imgDots[i], toPx(img[i]));
        const p1 = labelOffset(src[i], cSrc, 14), p2 = labelOffset(img[i], cImg, 14);
        place(lSrc[i], p1.x, p1.y); place(lImg[i], p2.x, p2.y);
      }
      const meta = AXES.find((a) => a[0] === axis) || AXES[0];
      api.emit('m2_', {
        axis: mv(meta[2], meta[1]),
        rule: mv(meta[3], meta[4]),
        A: mv(`A${ptTex(A)} \\mapsto A'${ptTex(Ap)}`, `A${ptPlain(A)} → A'${ptPlain(Ap)}`),
        B: mv(`B${ptTex(B)} \\mapsto B'${ptTex(Bp)}`, `B${ptPlain(B)} → B'${ptPlain(Bp)}`),
        C: mv(`C${ptTex(C)} \\mapsto C'${ptTex(Cp)}`, `C${ptPlain(C)} → C'${ptPlain(Cp)}`)
      }, { axis, Ax: A.x, Ay: A.y, Apx: Ap.x, Apy: Ap.y });
    }

    function onFrame(t) {
      const p = ease(clamp(t / 0.78, 0, 1));
      const Ap = reflectPt(A, axis), Bp = reflectPt(B, axis), Cp = reflectPt(C, axis);
      vis(polyGhost, true);
      setTri(polyGhost, lerpPt(A, Ap, p), lerpPt(B, Bp, p), lerpPt(C, Cp, p));
    }

    const anim = makeAnim(L, onFrame, update, 3600);
    axBtns.forEach((b) => b.addEventListener('click', () => { anim.stop(); axis = b.dataset.axis; update(); }));
    attachDrag(svg, hA, (pt) => { anim.stop(); A = clampPt(toMath(pt)); update(); });
    attachDrag(svg, hB, (pt) => { anim.stop(); B = clampPt(toMath(pt)); update(); });
    attachDrag(svg, hC, (pt) => { anim.stop(); C = clampPt(toMath(pt)); update(); });
    stage.appendChild(resetBar(L, () => {
      anim.stop(); A = { x: 1, y: 1 }; B = { x: 4, y: 1 }; C = { x: 2, y: 4 }; axis = 'oy'; update();
    }, [anim.btn, ...axBtns]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 3 — បង្វិលជុំវិញចំណុច (Rotation R(O, θ))
     ===================================================================== */
  function mountRot(stage, api, L) {
    let A = { x: 1, y: 1 }, B = { x: 4, y: 1 }, C = { x: 2, y: 3 }, theta = 90;
    const svg = coordSvg(stage, L.aria);
    const arcs = [0, 1, 2].map(() => el('path', { fill: 'none', stroke: '#94a3b8', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, svg));
    const polySrc = el('polygon', { fill: 'rgba(37,99,235,0.14)', stroke: BLUE, 'stroke-width': 2.2 }, svg);
    const polyImg = el('polygon', { fill: 'rgba(5,150,105,0.16)', stroke: GREEN, 'stroke-width': 2.2 }, svg);
    const polyGhost = el('polygon', { fill: 'rgba(124,58,237,0.18)', stroke: PURP, 'stroke-width': 2.2, 'stroke-dasharray': '5 3' }, svg);
    vis(polyGhost, false);
    const piv = el('circle', { cx: OX, cy: OY, r: 4.5, fill: ORANGE, stroke: '#fff', 'stroke-width': 1.5 }, svg);
    const imgDots = [0, 1, 2].map(() => el('circle', { r: 3.5, fill: GREEN }, svg));
    const lSrc = ['A', 'B', 'C'].map((n) => lbl(svg, n, { fill: BLUE }));
    const lImg = ["A'", "B'", "C'"].map((n) => lbl(svg, n, { fill: GREEN }));
    const lO = lbl(svg, 'O', { fill: ORANGE, 'font-size': 12 }); place(lO, OX - 12, OY + 14);
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hC = makeHandle(svg, 'C');
    [hA, hB, hC].forEach((h) => h.setAttribute('fill', BLUE));

    const slWrap = document.createElement('div'); slWrap.className = 'sliders';
    const slRow = document.createElement('label'); slRow.className = 'slider-row';
    const slNm = document.createElement('span'); slNm.className = 'sl-name'; slNm.textContent = L.rotAngle || 'Angle θ';
    const slInp = document.createElement('input'); slInp.type = 'range'; slInp.min = '-180'; slInp.max = '180'; slInp.step = '15'; slInp.value = String(theta);
    slInp.setAttribute('aria-label', L.rotAngle || 'Angle θ');
    const slOut = document.createElement('output'); slOut.className = 'sl-out';
    slRow.append(slNm, slInp, slOut); slWrap.appendChild(slRow);

    const angBtns = [[90, '90°'], [180, '180°'], [-90, '−90°']].map(([deg, txt]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tf-ang-btn'; b.dataset.ang = String(deg); b.textContent = txt;
      return b;
    });

    function setArc(path, P, deg) {
      const r = Math.hypot(P.x, P.y) * SC;
      if (r < 4 || Math.abs(deg) < 1) { vis(path, false); return; }
      const Q = rotatePt(P, deg), p1 = toPx(P), p2 = toPx(Q);
      const large = Math.abs(deg) > 180 ? 1 : 0;
      const sweep = deg > 0 ? 0 : 1;
      path.setAttribute('d', `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 ${large} ${sweep} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`);
      vis(path, true);
    }

    function rotRule(deg) {
      if (deg === 90) return mv('(x, y) \\mapsto (-y,\\ x)', '(x, y) → (−y, x)');
      if (deg === -90) return mv('(x, y) \\mapsto (y,\\ -x)', '(x, y) → (y, −x)');
      if (Math.abs(deg) === 180) return mv('(x, y) \\mapsto (-x,\\ -y)', '(x, y) → (−x, −y)');
      if (deg === 0) return mv('(x, y) \\mapsto (x,\\ y)', '(x, y) → (x, y)');
      return mv('(x, y) \\mapsto (x\\cos\\theta - y\\sin\\theta,\\ x\\sin\\theta + y\\cos\\theta)', `(x cos ${sNum(deg)}° − y sin ${sNum(deg)}°, x sin ${sNum(deg)}° + y cos ${sNum(deg)}°)`);
    }

    function update() {
      const Ap = rotatePt(A, theta), Bp = rotatePt(B, theta), Cp = rotatePt(C, theta);
      const src = [A, B, C], img = [Ap, Bp, Cp];
      setTri(polySrc, A, B, C); setTri(polyImg, Ap, Bp, Cp); vis(polyGhost, false);
      slInp.value = String(theta); slOut.textContent = `${sNum(theta)}°`;
      angBtns.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.ang === theta)));
      const cSrc = centroid(A, B, C), cImg = centroid(Ap, Bp, Cp);
      [hA, hB, hC].forEach((h, i) => setPt(h, toPx(src[i])));
      for (let i = 0; i < 3; i++) {
        setArc(arcs[i], src[i], theta);
        setPt(imgDots[i], toPx(img[i]));
        const p1 = labelOffset(src[i], cSrc, 14), p2 = labelOffset(img[i], cImg, 14);
        place(lSrc[i], p1.x, p1.y); place(lImg[i], p2.x, p2.y);
      }
      api.emit('m3_', {
        ang: mv(`\\theta = ${texNum(theta)}^{\\circ}`, `${sNum(theta)}°`),
        rule: rotRule(theta),
        A: mv(`A${ptTex(A)} \\mapsto A'${ptTex(Ap)}`, `A${ptPlain(A)} → A'${ptPlain(Ap)}`),
        B: mv(`B${ptTex(B)} \\mapsto B'${ptTex(Bp)}`, `B${ptPlain(B)} → B'${ptPlain(Bp)}`),
        C: mv(`C${ptTex(C)} \\mapsto C'${ptTex(Cp)}`, `C${ptPlain(C)} → C'${ptPlain(Cp)}`)
      }, { theta, Ax: A.x, Ay: A.y, Apx: Ap.x, Apy: Ap.y });
    }

    function onFrame(t) {
      const target = theta === 0 ? 90 : theta;
      const curA = target * ease(clamp(t / 0.78, 0, 1));
      vis(polyGhost, true);
      setTri(polyGhost, rotatePt(A, curA), rotatePt(B, curA), rotatePt(C, curA));
    }

    const anim = makeAnim(L, onFrame, update, 3800);
    slInp.addEventListener('input', () => { const nv = +slInp.value; anim.stop(); theta = nv; update(); });
    angBtns.forEach((b) => b.addEventListener('click', () => { anim.stop(); theta = +b.dataset.ang; update(); }));
    attachDrag(svg, hA, (pt) => { anim.stop(); A = clampPt(toMath(pt)); update(); });
    attachDrag(svg, hB, (pt) => { anim.stop(); B = clampPt(toMath(pt)); update(); });
    attachDrag(svg, hC, (pt) => { anim.stop(); C = clampPt(toMath(pt)); update(); });
    stage.append(slWrap, resetBar(L, () => {
      anim.stop(); A = { x: 1, y: 1 }; B = { x: 4, y: 1 }; C = { x: 2, y: 3 }; theta = 90; update();
    }, [anim.btn, ...angBtns]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 4 — អូម៉ូតេទី (Homothety / Dilation H(O, k))
     ===================================================================== */
  function mountHomo(stage, api, L) {
    let A = { x: 1, y: 1 }, B = { x: 3, y: 1 }, C = { x: 2, y: 2.5 }, k = 2;
    const svg = coordSvg(stage, L.aria);
    const rays = [0, 1, 2].map(() => line(svg, '#94a3b8', 1.4, { 'stroke-dasharray': '4 3' }));
    const polySrc = el('polygon', { fill: 'rgba(37,99,235,0.14)', stroke: BLUE, 'stroke-width': 2.2 }, svg);
    const polyImg = el('polygon', { fill: 'rgba(5,150,105,0.16)', stroke: GREEN, 'stroke-width': 2.2 }, svg);
    el('circle', { cx: OX, cy: OY, r: 4.5, fill: ORANGE, stroke: '#fff', 'stroke-width': 1.5 }, svg);
    const imgDots = [0, 1, 2].map(() => el('circle', { r: 3.5, fill: GREEN }, svg));
    const lSrc = ['A', 'B', 'C'].map((n) => lbl(svg, n, { fill: BLUE }));
    const lImg = ["A'", "B'", "C'"].map((n) => lbl(svg, n, { fill: GREEN }));
    const lO = lbl(svg, 'O', { fill: ORANGE, 'font-size': 12 }); place(lO, OX - 12, OY + 14);
    const banner = lbl(svg, '', { fill: PURP, 'font-size': 12 });
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hC = makeHandle(svg, 'C');
    [hA, hB, hC].forEach((h) => h.setAttribute('fill', BLUE));

    const slWrap = document.createElement('div'); slWrap.className = 'sliders';
    const slRow = document.createElement('label'); slRow.className = 'slider-row';
    const slNm = document.createElement('span'); slNm.className = 'sl-name'; slNm.textContent = L.scaleK || 'Scale k';
    const slInp = document.createElement('input'); slInp.type = 'range'; slInp.min = '-2.5'; slInp.max = '2.5'; slInp.step = '0.5'; slInp.value = String(k);
    slInp.setAttribute('aria-label', L.scaleK || 'Scale k');
    const slOut = document.createElement('output'); slOut.className = 'sl-out';
    slRow.append(slNm, slInp, slOut); slWrap.appendChild(slRow);

    function setRay(ln, P, Q) {
      const O = toPx({ x: 0, y: 0 }), p1 = toPx(P), p2 = toPx(Q);
      if (k < 0) setLine(ln, p1, p2);
      else setLine(ln, O, Math.abs(k) >= 1 ? p2 : p1);
    }

    function update() {
      const Ap = dilatePt(A, k), Bp = dilatePt(B, k), Cp = dilatePt(C, k);
      const src = [A, B, C], img = [Ap, Bp, Cp];
      setTri(polySrc, A, B, C); setTri(polyImg, Ap, Bp, Cp);
      polyImg.setAttribute('stroke', k < 0 ? PURP : GREEN);
      polyImg.setAttribute('fill', k < 0 ? 'rgba(124,58,237,0.16)' : 'rgba(5,150,105,0.16)');
      slInp.value = String(k); slOut.textContent = sNum(k);
      const cSrc = centroid(A, B, C), cImg = centroid(Ap, Bp, Cp);
      [hA, hB, hC].forEach((h, i) => setPt(h, toPx(src[i])));
      for (let i = 0; i < 3; i++) {
        setRay(rays[i], src[i], img[i]);
        imgDots[i].setAttribute('fill', k < 0 ? PURP : GREEN);
        setPt(imgDots[i], toPx(img[i]));
        lImg[i].setAttribute('fill', k < 0 ? PURP : GREEN);
        const p1 = labelOffset(src[i], cSrc, 14), p2 = labelOffset(img[i], cImg, 14);
        place(lSrc[i], p1.x, p1.y); place(lImg[i], p2.x, p2.y);
      }
      const ak = Math.abs(k);
      const kindTxt = k < 0 ? (L.kInv || 'Inversion (k < 0)') : ak > 1 ? (L.kEnl || 'Enlargement (|k| > 1)') : ak < 1 ? (L.kRed || 'Reduction (0 < |k| < 1)') : (L.kId || 'Identity (k = 1)');
      banner.textContent = kindTxt; banner.setAttribute('fill', k < 0 ? PURP : GREEN);
      place(banner, W / 2, 16);
      const s = triArea(A, B, C), sp = triArea(Ap, Bp, Cp), k2 = clean0(k * k);
      api.emit('m4_', {
        k: mv(`k = ${texNum(k)}`, `k = ${sNum(k)}`),
        rule: mv(`(x, y) \\mapsto (${texNum(k)}x,\\ ${texNum(k)}y)`, `(x, y) → (${sNum(k)}x, ${sNum(k)}y)`),
        A: mv(`A${ptTex(A)} \\mapsto A'${ptTex(Ap)}`, `A${ptPlain(A)} → A'${ptPlain(Ap)}`),
        B: mv(`B${ptTex(B)} \\mapsto B'${ptTex(Bp)}`, `B${ptPlain(B)} → B'${ptPlain(Bp)}`),
        C: mv(`C${ptTex(C)} \\mapsto C'${ptTex(Cp)}`, `C${ptPlain(C)} → C'${ptPlain(Cp)}`),
        area: mv(`\\frac{S'}{S} = k^2 = ${texNum(k2)} \\quad (S = ${texNum(s)},\\ S' = ${texNum(sp)})`, `S'/S = k² = ${fm2(k2)} (S=${fm2(s)}, S'=${fm2(sp)})`)
      }, { k, k2, s, sp });
    }

    function onFrame(t) {
      // ចលនា k: 1 → 2 → 0.5 → -1.5 → 1 (រំលង 0)
      let kv;
      if (t < 0.25) kv = lerp(1, 2, ease(t / 0.25));
      else if (t < 0.50) kv = lerp(2, 0.5, ease((t - 0.25) / 0.25));
      else if (t < 0.78) kv = lerp(0.5, -1.5, ease((t - 0.50) / 0.28));
      else kv = lerp(-1.5, 1, ease((t - 0.78) / 0.22));
      if (Math.abs(kv) < 0.12) kv = kv < 0 ? -0.15 : 0.15;
      k = clean0(kv);
      update();
    }

    const anim = makeAnim(L, onFrame, () => { k = half(k) || 0.5; update(); }, 5400);
    slInp.addEventListener('input', () => {
      let nv = +slInp.value;
      anim.stop();
      if (nv === 0) nv = k < 0 ? 0.5 : -0.5;
      k = nv; update();
    });
    attachDrag(svg, hA, (pt) => { anim.stop(); A = clampPt(toMath(pt)); update(); });
    attachDrag(svg, hB, (pt) => { anim.stop(); B = clampPt(toMath(pt)); update(); });
    attachDrag(svg, hC, (pt) => { anim.stop(); C = clampPt(toMath(pt)); update(); });
    stage.append(slWrap, resetBar(L, () => {
      anim.stop(); A = { x: 1, y: 1 }; B = { x: 3, y: 1 }; C = { x: 2, y: 2.5 }; k = 2; update();
    }, [anim.btn]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 5 — លំហាត់អនុវត្ត (Interactive Quiz — 2-Stage Reveal)
     ===================================================================== */
  const QUIZ_BANK = [
    { kind: 'trans', A: { x: -4, y: 1 }, B: { x: -1, y: 1 }, C: { x: -3, y: 4 }, v: { x: 5, y: -2 } },
    { kind: 'trans', A: { x: -3, y: -2 }, B: { x: 0, y: -2 }, C: { x: -2, y: 1 }, v: { x: 4, y: 3 } },
    { kind: 'refl', A: { x: 1, y: 1 }, B: { x: 4, y: 1 }, C: { x: 2, y: 4 }, axis: 'oy' },
    { kind: 'refl', A: { x: -4, y: 1 }, B: { x: -1, y: 1 }, C: { x: -2, y: 4 }, axis: 'ox' },
    { kind: 'refl', A: { x: 1, y: 3 }, B: { x: 4, y: 2 }, C: { x: 2, y: 5 }, axis: 'yx' },
    { kind: 'rot', A: { x: 1, y: 1 }, B: { x: 4, y: 1 }, C: { x: 2, y: 3 }, deg: 90 },
    { kind: 'rot', A: { x: 1, y: 2 }, B: { x: 4, y: 1 }, C: { x: 2, y: 4 }, deg: 180 },
    { kind: 'rot', A: { x: -3, y: 1 }, B: { x: -1, y: 1 }, C: { x: -2, y: 4 }, deg: -90 },
    { kind: 'homo', A: { x: 1, y: 1 }, B: { x: 3, y: 1 }, C: { x: 2, y: 2 }, k: 2 },
    { kind: 'homo', A: { x: 2, y: 1 }, B: { x: 4, y: 1 }, C: { x: 3, y: 3 }, k: -1 }
  ];

  function applyQuizProb(prob, P) {
    if (prob.kind === 'trans') return translatePt(P, prob.v);
    if (prob.kind === 'refl') return reflectPt(P, prob.axis);
    if (prob.kind === 'rot') return rotatePt(P, prob.deg);
    return dilatePt(P, prob.k);
  }

  function mountQuiz(stage, api, L) {
    let filter = 'rand', idx = 0, revealStage = 0;
    const svg = coordSvg(stage, L.aria);
    const mirror = line(svg, ORANGE, 2.4, { 'stroke-dasharray': '7 4' });
    const arrV = makeArrow(svg, ORANGE, 2.8);
    const polySrc = el('polygon', { fill: 'rgba(37,99,235,0.14)', stroke: BLUE, 'stroke-width': 2.2 }, svg);
    const polyImg = el('polygon', { fill: 'rgba(5,150,105,0.16)', stroke: GREEN, 'stroke-width': 2.2, 'stroke-dasharray': '5 3' }, svg);
    const srcDots = [0, 1, 2].map(() => el('circle', { r: 3.5, fill: BLUE }, svg));
    const imgDots = [0, 1, 2].map(() => el('circle', { r: 3.5, fill: GREEN }, svg));
    const lSrc = ['A', 'B', 'C'].map((n) => lbl(svg, n, { fill: BLUE }));
    const lImg = ["A'", "B'", "C'"].map((n) => lbl(svg, n, { fill: GREEN }));

    const bar = document.createElement('div'); bar.className = 'fig-controls ci-bar tfq-bar';
    const fBtns = [
      ['rand', L.qRand || 'Random'],
      ['trans', L.qTrans || 'Translation'],
      ['refl', L.qRefl || 'Reflection'],
      ['rot', L.qRot || 'Rotation'],
      ['homo', L.qHomo || 'Homothety']
    ].map(([k, txt]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tfq-type-btn'; b.dataset.kind = k; b.textContent = txt;
      b.addEventListener('click', () => { filter = k; pickNew(true); });
      bar.appendChild(b); return b;
    });
    const bNew = document.createElement('button'); bNew.type = 'button'; bNew.className = 'tfq-new ci-primary'; bNew.textContent = L.qNew || 'New Problem';
    const bHint = document.createElement('button'); bHint.type = 'button'; bHint.className = 'tfq-hint-btn'; bHint.textContent = L.qHint || '1. Show Hint';
    const bRev = document.createElement('button'); bRev.type = 'button'; bRev.className = 'tfq-reveal-btn ci-reveal'; bRev.textContent = L.qReveal || '2. Reveal Answer';
    const bRes = document.createElement('button'); bRes.type = 'button'; bRes.className = 'btn-reset'; bRes.textContent = L.reset || 'Reset';
    bar.append(bNew, bHint, bRev, bRes);

    const card = document.createElement('div'); card.className = 'tq-card tfq-card';
    const head = document.createElement('div'); head.className = 'tq-head';
    const promptEl = document.createElement('div'); promptEl.className = 'tq-angle tfq-prompt';
    const badgeEl = document.createElement('span'); badgeEl.className = 'tq-stage-badge';
    head.append(promptEl, badgeEl);
    const hintEl = document.createElement('div'); hintEl.className = 'tq-hint tfq-hint'; hintEl.hidden = true;
    const ansBox = document.createElement('div'); ansBox.className = 'tq-cell tfq-ans';
    const ansFn = document.createElement('div'); ansFn.className = 'tq-fn';
    const ansVal = document.createElement('div'); ansVal.className = 'tq-val tfq-val';
    ansBox.append(ansFn, ansVal);
    card.append(head, hintEl, ansBox);

    function pickNew(forceFirst) {
      const pool = QUIZ_BANK.map((p, i) => ({ p, i })).filter(({ p }) => filter === 'rand' || p.kind === filter);
      const others = pool.filter(({ i }) => i !== idx);
      const chosen = forceFirst && pool.length ? pool[0] : (others.length ? others[Math.floor(Math.random() * others.length)] : pool[0]);
      idx = chosen.i; revealStage = 0; update();
    }
    bNew.addEventListener('click', () => pickNew(false));
    bHint.addEventListener('click', () => { revealStage = Math.max(revealStage, 1); update(); });
    bRev.addEventListener('click', () => { revealStage = 2; update(); });
    bRes.addEventListener('click', () => { filter = 'rand'; idx = 0; revealStage = 0; update(); });

    function update() {
      const prob = QUIZ_BANK[idx];
      const src = [prob.A, prob.B, prob.C];
      const img = src.map((P) => applyQuizProb(prob, P));
      setTri(polySrc, src[0], src[1], src[2]);
      const cSrc = centroid(src[0], src[1], src[2]), cImg = centroid(img[0], img[1], img[2]);
      for (let i = 0; i < 3; i++) {
        setPt(srcDots[i], toPx(src[i]));
        const p1 = labelOffset(src[i], cSrc, 14); place(lSrc[i], p1.x, p1.y);
      }
      vis(mirror, prob.kind === 'refl');
      if (prob.kind === 'refl') {
        if (prob.axis === 'ox') setLine(mirror, toPx({ x: -8, y: 0 }), toPx({ x: 8, y: 0 }));
        else if (prob.axis === 'oy') setLine(mirror, toPx({ x: 0, y: -6 }), toPx({ x: 0, y: 6 }));
        else setLine(mirror, toPx({ x: -6, y: -6 }), toPx({ x: 6, y: 6 }));
      }
      if (prob.kind === 'trans') arrV.set(toPx({ x: 0, y: 0 }), toPx(prob.v));
      else vis(arrV.g, false);

      const showImg = revealStage === 2;
      vis(polyImg, showImg);
      if (showImg) setTri(polyImg, img[0], img[1], img[2]);
      for (let i = 0; i < 3; i++) {
        vis(imgDots[i], showImg); vis(lImg[i], showImg);
        if (showImg) {
          setPt(imgDots[i], toPx(img[i]));
          const p2 = labelOffset(img[i], cImg, 14); place(lImg[i], p2.x, p2.y);
        }
      }

      fBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === filter)));
      bHint.setAttribute('aria-pressed', String(revealStage >= 1));
      bRev.setAttribute('aria-pressed', String(revealStage >= 2));

      let typeLbl, qTex, hTex;
      if (prob.kind === 'trans') {
        typeLbl = L.qTrans || 'Translation';
        qTex = `T_{\\vec{v}},\\ \\vec{v} = ${ptTex(prob.v)}`;
        hTex = `(x, y) \\mapsto (${formatShiftTex(prob.v.x, 'x')},\\ ${formatShiftTex(prob.v.y, 'y')})`;
      } else if (prob.kind === 'refl') {
        typeLbl = L.qRefl || 'Reflection';
        const axMap = { ox: ['Ox', '(x,\\ -y)'], oy: ['Oy', '(-x,\\ y)'], yx: ['y = x', '(y,\\ x)'] };
        const ax = axMap[prob.axis] || axMap.ox;
        qTex = `S_{${ax[0]}}`;
        hTex = `(x, y) \\mapsto ${ax[1]}`;
      } else if (prob.kind === 'rot') {
        typeLbl = L.qRot || 'Rotation';
        qTex = `R(O,\\ ${texNum(prob.deg)}^{\\circ})`;
        hTex = prob.deg === 90 ? '(x, y) \\mapsto (-y,\\ x)' : prob.deg === -90 ? '(x, y) \\mapsto (y,\\ -x)' : '(x, y) \\mapsto (-x,\\ -y)';
      } else {
        typeLbl = L.qHomo || 'Homothety';
        qTex = `H(O,\\ k = ${texNum(prob.k)})`;
        hTex = `(x, y) \\mapsto (${texNum(prob.k)}x,\\ ${texNum(prob.k)}y)`;
      }

      const aTex = `A'${ptTex(img[0])},\\ B'${ptTex(img[1])},\\ C'${ptTex(img[2])}`;
      const aPlain = `A'${ptPlain(img[0])}, B'${ptPlain(img[1])}, C'${ptPlain(img[2])}`;
      promptEl.innerHTML = `${typeLbl}: ${mathHtml(qTex)}`;
      badgeEl.className = 'tq-stage-badge' + (revealStage === 2 ? ' done' : '');
      badgeEl.textContent = revealStage === 0 ? (L.qHidden || 'Answer hidden') : revealStage === 1 ? (L.qHintTitle || 'Hint shown') : (L.qShown || 'Solution revealed');
      hintEl.hidden = revealStage < 1;
      if (revealStage >= 1) {
        hintEl.innerHTML = `<strong>${L.qFormula || 'Rule'}:</strong> ${mathHtml(hTex)} &nbsp;·&nbsp; ${mathHtml(`A${ptTex(src[0])},\\ B${ptTex(src[1])},\\ C${ptTex(src[2])}`)}`;
      }
      ansBox.classList.toggle('revealed', revealStage === 2);
      ansFn.textContent = L.qAnswerLbl || 'Image vertices';
      if (revealStage < 2) { ansVal.textContent = '?'; ansVal.dataset.plain = '?'; }
      else { ansVal.innerHTML = mathHtml(aTex); ansVal.dataset.plain = aPlain; }

      api.emit('m5_', {
        type: typeLbl,
        src: revealStage >= 1 ? mv(`A${ptTex(src[0])},\\ B${ptTex(src[1])},\\ C${ptTex(src[2])}`, `A${ptPlain(src[0])}, B${ptPlain(src[1])}, C${ptPlain(src[2])}`) : '?',
        ans: revealStage === 2 ? mv(aTex, aPlain) : '?'
      }, { kind: prob.kind, idx, stage: revealStage });
    }

    stage.append(bar, card);
    update();
  }

  const ID = 'transformations-g10';
  Construct2D.register(ID, withModes([mountTrans, mountRefl, mountRot, mountHomo, mountQuiz]));
  window.TransformsG10 = { translatePt, reflectPt, rotatePt, dilatePt, triArea, QUIZ_BANK };

  /* ---------- តារាងតម្លៃផ្ទាល់ (KM/EN) ---------- */
  const SPEC = [
    ['m1_v', 'វ៉ិចទ័របម្លាស់ទី $\\vec{v}$', 'Translation vector $\\vec{v}$'],
    ['m1_rule', 'រូបមន្តបំលែង', 'Mapping rule'],
    ['m1_A', 'ចំណុច $A \\mapsto A\'$', 'Vertex $A \\mapsto A\'$'],
    ['m1_B', 'ចំណុច $B \\mapsto B\'$', 'Vertex $B \\mapsto B\'$'],
    ['m1_C', 'ចំណុច $C \\mapsto C\'$', 'Vertex $C \\mapsto C\'$'],
    ['m1_area', 'ផ្ទៃក្រឡា (រក្សាដដែល)', 'Area (preserved)'],
    ['m2_axis', 'អ័ក្សឆ្លុះ $d$', 'Mirror axis $d$'],
    ['m2_rule', 'រូបមន្តឆ្លុះ', 'Reflection rule'],
    ['m2_A', 'ចំណុច $A \\mapsto A\'$', 'Vertex $A \\mapsto A\'$'],
    ['m2_B', 'ចំណុច $B \\mapsto B\'$', 'Vertex $B \\mapsto B\'$'],
    ['m2_C', 'ចំណុច $C \\mapsto C\'$', 'Vertex $C \\mapsto C\'$'],
    ['m3_ang', 'មុំបង្វិល $\\theta$', 'Rotation angle $\\theta$'],
    ['m3_rule', 'រូបមន្តបង្វិល', 'Rotation rule'],
    ['m3_A', 'ចំណុច $A \\mapsto A\'$', 'Vertex $A \\mapsto A\'$'],
    ['m3_B', 'ចំណុច $B \\mapsto B\'$', 'Vertex $B \\mapsto B\'$'],
    ['m3_C', 'ចំណុច $C \\mapsto C\'$', 'Vertex $C \\mapsto C\'$'],
    ['m4_k', 'ផលធៀបអូម៉ូតេទី $k$', 'Scale factor $k$'],
    ['m4_rule', 'រូបមន្តអូម៉ូតេទី', 'Homothety rule'],
    ['m4_A', 'ចំណុច $A \\mapsto A\'$', 'Vertex $A \\mapsto A\'$'],
    ['m4_B', 'ចំណុច $B \\mapsto B\'$', 'Vertex $B \\mapsto B\'$'],
    ['m4_C', 'ចំណុច $C \\mapsto C\'$', 'Vertex $C \\mapsto C\'$'],
    ['m4_area', 'ផលធៀបផ្ទៃក្រឡា $S\'/S$', 'Area ratio $S\'/S$'],
    ['m5_type', 'ប្រភេទបំលែង', 'Transformation type'],
    ['m5_src', 'កំពូលដើម $A, B, C$', 'Original vertices $A, B, C$'],
    ['m5_ans', 'រូបភាព $A\', B\', C\'$', 'Image vertices $A\', B\', C\'$']
  ];
  const rowsOf = (lang) => SPEC.map(([key, km, en]) => ({ key, label: lang === 'km' ? km : en }));

  /* ---------- ភាសាខ្មែរ ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [ID]: 'បំលែងធរណីមាត្រក្នុងប្លង់៖ បម្លាស់ទី ឆ្លុះធៀបបន្ទាត់ បង្វិលជុំវិញចំណុច អូម៉ូតេទី និងលំហាត់អនុវត្ត' },
    figToggle: {
      [ID]: {
        modes: [
          '១. បម្លាស់ទី (Translation)',
          '២. ឆ្លុះធៀបបន្ទាត់ (Reflection)',
          '៣. បង្វិលជុំវិញចំណុច (Rotation)',
          '៤. អូម៉ូតេទី (Homothety)',
          '៥. លំហាត់អនុវត្ត (Quiz)'
        ],
        modeLabel: 'ជ្រើសរបៀបរៀន', prevMode: 'របៀបមុន', nextMode: 'របៀបបន្ទាប់',
        animPlay: '▶ លេងចលនា', animPause: '⏸ ផ្អាក',
        rotAngle: 'មុំបង្វិល θ', scaleK: 'ផលធៀប k',
        kInv: 'បញ្ច្រាសទិស (k < 0)', kEnl: 'ពង្រីក (|k| > 1)', kRed: 'បង្រួម (0 < |k| < 1)', kId: 'រក្សាទំហំ (k = 1)',
        qRand: 'ចៃដន្យ', qTrans: 'បម្លាស់ទី', qRefl: 'ឆ្លុះ', qRot: 'បង្វិល', qHomo: 'អូម៉ូតេទី',
        qNew: 'បង្កើតលំហាត់ថ្មី', qHint: '១. មើលតម្រុយ', qReveal: '២. បង្ហាញចម្លើយ',
        qHidden: 'លាក់ចម្លើយ', qHintTitle: 'បង្ហាញតម្រុយ', qShown: 'បង្ហាញចម្លើយ',
        qFormula: 'រូបមន្ត', qAnswerLbl: 'រូបភាព A\', B\', C\''
      }
    },
    quiz: {
      [ID]: {
        q: 'តើរូបភាពនៃចំណុច $A(2, 3)$ តាមការបង្វិលជុំវិញគល់ $O$ ដោយមុំ $90^{\\circ}$ (ច្រាសទ្រនិចនាឡិកា) គឺជាចំណុចណា?',
        options: ['$A\'(-3, 2)$', '$A\'(3, -2)$', '$A\'(-2, -3)$'],
        answer: 0,
        explain: 'តាមរូបមន្ត $R(O, 90^{\\circ}): (x, y) \\mapsto (-y, x)$ ដូច្នេះ $A(2, 3) \\mapsto A\'(-3, 2)$។'
      }
    }
  });

  GeoLab.registerLesson({
    id: ID, section: '2d', category: 'transformations', grade: { from: 10, to: 11 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ១ ទាញវ៉ិចទ័រ $\\vec{v}$ ទៅ $(3, 2)$ ដើម្បីផ្ទៀងផ្ទាត់ $(x, y) \\mapsto (x+3, y+2)$' }, test: (r) => r.mode === 1 && r.vx === 3 && r.vy === 2 },
      { text: { km: 'ក្នុងរបៀប ២ ប្តូរអ័ក្សឆ្លុះទៅ $y = x$ ដើម្បីសង្កេតកូអរដោនេប្តូរទីតាំង $(x, y) \\mapsto (y, x)$' }, test: (r) => r.mode === 2 && r.axis === 'yx' },
      { text: { km: 'ក្នុងរបៀប ៤ កំណត់ $k = -2$ ដើម្បីផ្ទៀងផ្ទាត់រូបភាពត្រឡប់ច្រាស និងផ្ទៃក្រឡាកើន $k^2 = 4$ ដង' }, test: (r) => r.mode === 4 && r.k === -2 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញកំពូលត្រីកោណ $A, B, C$ វ៉ិចទ័រ $\\vec{v}$ ឬអូសស្លាយឌើរ $\\theta, k$ និងចុច ▶ លេងចលនា ដើម្បីមើលបំលែងផ្ទាល់',
        rows: rowsOf('km')
      }
    },
    text: {
      km: {
        title: 'បំលែងធរណីមាត្រ (ថ្នាក់ទី ១០–១១)',
        intro: 'បំលែងធរណីមាត្រក្នុងប្លង់ប្តូរទីតាំង ទិសដៅ ឬទំហំរបស់រូបធរណីមាត្រតាមរូបមន្តកូអរដោនេច្បាស់លាស់។ មេរៀននេះគ្របដណ្តប់បម្លាស់ទី ឆ្លុះធៀបបន្ទាត់ បង្វិលជុំវិញគល់ $O$ និងអូម៉ូតេទី ព្រមទាំងចលនាបង្ហាញផ្ទាល់លើប្លង់កូអរដោនេ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១ (បម្លាស់ទី)៖ អូសកំពូល $\\triangle ABC$ ឬចុងវ៉ិចទ័រ $\\vec{v} = (a, b)$ រួចចុច «▶ លេងចលនា» ដើម្បីមើលរូបរំកិលស្របគ្នា $(x, y) \\mapsto (x+a, y+b)$។',
          'របៀប ២ (ឆ្លុះធៀបបន្ទាត់)៖ ជ្រើសអ័ក្សឆ្លុះ $Ox, Oy, y=x, y=-x$ រួចចុចលេងចលនា ដើម្បីមើលរូបបត់ឆ្លុះកាត់កែង និងចំណុចកណ្តាលនៅលើបន្ទាត់ឆ្លុះ។',
          'របៀប ៣ (បង្វិលជុំវិញ $O$)៖ អូសស្លាយឌើរ $\\theta \\in [-180^{\\circ}, 180^{\\circ}]$ ឬចុចមុំពិសេស $90^{\\circ}, 180^{\\circ}, -90^{\\circ}$ ដើម្បីមើលធ្នូបង្វិល និងរូបមន្តកូអរដោនេ។',
          'របៀប ៤ (អូម៉ូតេទី)៖ អូសស្លាយឌើរ $k \\in [-2.5, 2.5]$ ដើម្បីមើលការពង្រីក ($|k|>1$) បង្រួម ($0<|k|<1$) បញ្ច្រាសទិស ($k<0$) និងផលធៀបផ្ទៃក្រឡា $S\'/S = k^2$។',
          'របៀប ៥ (លំហាត់អនុវត្ត)៖ អានកូអរដោនេ $\\triangle ABC$ គណនា $A\', B\', C\'$ ដោយខ្លួនឯង រួចបើកតម្រុយ និងចម្លើយតាម ២ ដំណាក់កាល។'
        ],
        property: 'លក្ខណៈសំខាន់៖ បម្លាស់ទី ឆ្លុះ និងបង្វិលជា «អ៊ីសូមេទ្រី» (រក្សាប្រវែង មុំ និងផ្ទៃក្រឡា $S\' = S$) ចំណែកអូម៉ូតេទី $H(O, k)$ រក្សាមុំ ប្តូរប្រវែងតាម $|k|$ និងផ្ទៃក្រឡាតាម $S\' = k^2 S$។',
        facts: [
          ['បម្លាស់ទី $T_{\\vec{v}}$', '$(x, y) \\mapsto (x + a,\\ y + b)$'],
          ['ឆ្លុះ $Ox, Oy, y = x$', '$(x, -y)$, $(-x, y)$, $(y, x)$'],
          ['បង្វិល $R(O, 90^{\\circ})$', '$(x, y) \\mapsto (-y,\\ x)$ · $180^{\\circ}: (-x, -y)$'],
          ['អូម៉ូតេទី $H(O, k)$', '$(x, y) \\mapsto (kx,\\ ky)$ · $S\' / S = k^2$']
        ],
        summary: [
          'បម្លាស់ទី $T_{\\vec{v}}$ បន្ថែមកូអរដោនេ $(a, b)$ ទៅគ្រប់ចំណុចនៃរូប ហើយរក្សាទំហំនិងទិសដៅដដែល។',
          'ឆ្លុះធៀបបន្ទាត់ $d$ ធ្វើឱ្យ $d$ ជាបន្ទាត់មេដ្យាទ័រនៃអង្កត់ $MM\'$ ហើយប្តូរទិសដៅរូប (Orientation)។',
          'បង្វិលជុំវិញ $O$ ដោយមុំ $\\theta$ រក្សាចម្ងាយពី $O$ ($OM\' = OM$) និងមុំ $\\widehat{MOM\'} = \\theta$។',
          'អូម៉ូតេទី $H(O, k)$ គុណកូអរដោនេនឹង $k$ ហើយផ្ទៃក្រឡាប្រែប្រួលតាម $S\' = k^2 S$។'
        ],
        realLife: 'បំលែងធរណីមាត្រជាមូលដ្ឋាននៃក្រាហ្វិកកុំព្យូទ័រ (ហ្គេម 2D/3D និង Animation) ការរចនាស្ថាបត្យកម្ម ការពង្រីក-បង្រួមផែនទី និងការបង្វិលដៃមនុស្សយន្ត។'
      }
    }
  });

  /* ---------- English (EN) — 0 Khmer characters ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [ID]: 'Geometric transformations in 2D: translation, reflection, rotation, homothety and interactive quiz' },
    figToggle: {
      [ID]: {
        modes: [
          '1. Translation',
          '2. Reflection',
          '3. Rotation',
          '4. Homothety (Dilation)',
          '5. Interactive Quiz'
        ],
        modeLabel: 'Select mode', prevMode: 'Previous mode', nextMode: 'Next mode',
        animPlay: '▶ Play animation', animPause: '⏸ Pause',
        rotAngle: 'Angle θ', scaleK: 'Scale k',
        kInv: 'Inversion (k < 0)', kEnl: 'Enlargement (|k| > 1)', kRed: 'Reduction (0 < |k| < 1)', kId: 'Identity (k = 1)',
        qRand: 'Random', qTrans: 'Translation', qRefl: 'Reflection', qRot: 'Rotation', qHomo: 'Homothety',
        qNew: 'New Problem', qHint: '1. Show Hint', qReveal: '2. Reveal Answer',
        qHidden: 'Answer hidden', qHintTitle: 'Hint shown', qShown: 'Solution revealed',
        qFormula: 'Rule', qAnswerLbl: 'Image vertices A\', B\', C\''
      }
    },
    quiz: {
      [ID]: {
        q: 'What is the image of $A(2, 3)$ under a $90^{\\circ}$ counterclockwise rotation about the origin $O$?',
        options: ['$A\'(-3, 2)$', '$A\'(3, -2)$', '$A\'(-2, -3)$'],
        answer: 0,
        explain: 'Using $R(O, 90^{\\circ}): (x, y) \\mapsto (-y, x)$, we get $A(2, 3) \\mapsto A\'(-3, 2)$.'
      }
    }
  });

  GeoLab.extendLesson('en', ID, {
    challenges: [
      'In Mode 1 drag vector $\\vec{v}$ to $(3, 2)$ to verify $(x, y) \\mapsto (x+3, y+2)$',
      'In Mode 2 switch the mirror axis to $y = x$ and observe coordinates swapping $(x, y) \\mapsto (y, x)$',
      'In Mode 4 set $k = -2$ to verify inversion across $O$ and area scaling $k^2 = 4$'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag triangle vertices $A, B, C$, vector $\\vec{v}$, or sliders $\\theta, k$, and press ▶ Play animation to watch each transformation live',
      rows: rowsOf('en')
    },
    text: {
      title: 'Geometric Transformations (Grade 10–11)',
      intro: 'Geometric transformations move, flip, rotate, or scale figures in the coordinate plane using exact coordinate rules. This lesson covers translation, reflection, rotation about the origin $O$, and homothety (dilation) with live step-by-step animations.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1 (Translation): drag the vertices of $\\triangle ABC$ or vector $\\vec{v} = (a, b)$ and press “▶ Play animation” to watch the figure slide along parallel tracks $(x, y) \\mapsto (x+a, y+b)$.',
        'Mode 2 (Reflection): choose mirror line $Ox, Oy, y=x,$ or $y=-x$ and play the fold animation to inspect perpendicular connectors and midpoints on the mirror axis.',
        'Mode 3 (Rotation about $O$): drag slider $\\theta \\in [-180^{\\circ}, 180^{\\circ}]$ or tap quick angles $90^{\\circ}, 180^{\\circ}, -90^{\\circ}$ to trace circular arcs and coordinate formulas.',
        'Mode 4 (Homothety): move slider $k \\in [-2.5, 2.5]$ to explore enlargement ($|k|>1$), reduction ($0<|k|<1$), inversion ($k<0$), and the area ratio $S\'/S = k^2$.',
        'Mode 5 (Interactive Quiz): read the coordinates of $\\triangle ABC$, compute $A\', B\', C\'$, then reveal the rule hint and exact KaTeX solution in two stages.'
      ],
      property: 'Key property: translation, reflection, and rotation are isometries (preserving lengths, angles, and area $S\' = S$), whereas homothety $H(O, k)$ preserves angles, scales lengths by $|k|$, and scales area by $S\' = k^2 S$.',
      facts: [
        ['Translation $T_{\\vec{v}}$', '$(x, y) \\mapsto (x + a,\\ y + b)$'],
        ['Reflection $Ox, Oy, y = x$', '$(x, -y)$, $(-x, y)$, $(y, x)$'],
        ['Rotation $R(O, 90^{\\circ})$', '$(x, y) \\mapsto (-y,\\ x)$ · $180^{\\circ}: (-x, -y)$'],
        ['Homothety $H(O, k)$', '$(x, y) \\mapsto (kx,\\ ky)$ · $S\' / S = k^2$']
      ],
      summary: [
        'Translation $T_{\\vec{v}}$ adds $(a, b)$ to every point while preserving size and orientation.',
        'Reflection across line $d$ makes $d$ the perpendicular bisector of $MM\'$ and reverses orientation.',
        'Rotation about $O$ by $\\theta$ preserves distance from $O$ ($OM\' = OM$) with $\\widehat{MOM\'} = \\theta$.',
        'Homothety $H(O, k)$ multiplies coordinates by $k$ and scales area by $S\' = k^2 S$.'
      ],
      realLife: 'Geometric transformations power computer graphics (2D/3D games and animations), architectural symmetry, map scaling, and robotic arm kinematics.'
    }
  });
})();
