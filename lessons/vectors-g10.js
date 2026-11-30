/* មេរៀនថ្នាក់ទី ១០ — វ៉ិចទ័រក្នុងប្លង់ (vectors-2d-g10, Lesson #43)
   ៥ របៀបអន្តរកម្ម (Dropdown ១ ជួរ):
     ១) និយមន័យ និងកូអរដោនេ (Components & Magnitude)
     ២) ផលបូកវ៉ិចទ័រ (Parallelogram & Triangle Rules)
     ៣) ផលដក និងផលគុណនឹងចំនួនពិត (Subtraction & Scalar Multiplication)
     ៤) ផលគុណស្កាលែ និងមុំរវាងវ៉ិចទ័រ (Dot Product, Angle & Projection)
     ៥) លំហាត់អនុវត្ត (Interactive Vector Quiz — 2-Stage Reveal)
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, attachDrag, makeHandle } = Construct2D.helpers;
  const BLUE = '#2563eb', GREEN = '#059669', RED = '#dc2626', ORANGE = '#ea580c', PURP = '#7c3aed', TEAL = '#0d9488';
  const OX = 200, OY = 150, SC = 24;
  const D = Math.PI / 180;
  const pxX = (x) => OX + x * SC;
  const pxY = (y) => OY - y * SC;
  const toPx = (p) => ({ x: pxX(p.x), y: pxY(p.y) });
  const toMath = (p) => ({ x: (p.x - OX) / SC, y: (OY - p.y) / SC });
  const half = (v) => Math.round(v * 2) / 2;
  const fm2 = (v) => { const r = Math.round(v * 100) / 100; return r === 0 ? '0' : String(r); };
  const sNum = (v) => (v < 0 ? '−' + fm2(-v) : fm2(v));
  const texNum = (v) => { const r = Math.round(v * 100) / 100; return r === 0 ? '0' : String(r); };
  const mathHtml = (tex, display) => (window.renderMathTex ? window.renderMathTex(tex, display) : String(tex));
  const mv = (tex, plain) => ({ tex, plain });

  /* ---------- មុខងារគណិតវិទ្យាសុទ្ធ (សម្រាប់តេស្ត) ---------- */
  const vecMag = (u) => Math.hypot(u.x, u.y);
  const vecAngle = (u) => {
    if (Math.abs(u.x) < 1e-9 && Math.abs(u.y) < 1e-9) return 0;
    const a = Math.atan2(u.y, u.x) / D;
    return a < 0 ? a + 360 : a;
  };
  const vecAdd = (u, v) => ({ x: u.x + v.x, y: u.y + v.y });
  const vecSub = (u, v) => ({ x: u.x - v.x, y: u.y - v.y });
  const vecScale = (u, k) => ({ x: u.x * k, y: u.y * k });
  const vecDot = (u, v) => u.x * v.x + u.y * v.y;
  function vecBetween(u, v) {
    const mu = vecMag(u), mv2 = vecMag(v);
    if (mu < 1e-9 || mv2 < 1e-9) return 0;
    return Math.acos(clamp(vecDot(u, v) / (mu * mv2), -1, 1)) / D;
  }
  function vecProj(u, v) {
    const d2 = v.x * v.x + v.y * v.y;
    if (d2 < 1e-9) return { x: 0, y: 0, scalar: 0 };
    const t = vecDot(u, v) / d2;
    return { x: v.x * t, y: v.y * t, scalar: vecDot(u, v) / Math.sqrt(d2) };
  }
  const vecPerp = (u, v) => vecMag(u) > 1e-6 && vecMag(v) > 1e-6 && Math.abs(vecDot(u, v)) < 1e-6;
  const ptPlain = (p) => `(${sNum(p.x)}, ${sNum(p.y)})`;
  const ptTex = (p) => `(${texNum(p.x)},\\ ${texNum(p.y)})`;
  function magTex(u) {
    const s2 = Math.round((u.x * u.x + u.y * u.y) * 100) / 100;
    const m = Math.sqrt(s2), mr = Math.round(m);
    if (Math.abs(m - mr) < 1e-6) return `\\sqrt{${texNum(s2)}} = ${mr}`;
    return `\\sqrt{${texNum(s2)}} \\approx ${fm2(m)}`;
  }
  function magPlain(u) {
    const s2 = Math.round((u.x * u.x + u.y * u.y) * 100) / 100;
    const m = Math.sqrt(s2), mr = Math.round(m);
    if (Math.abs(m - mr) < 1e-6) return `√${fm2(s2)} = ${mr}`;
    return `√${fm2(s2)} ≈ ${fm2(m)}`;
  }

  /* ---------- helper គូរ SVG & UI ---------- */
  const line = (svg, stroke, w, extra) => el('line', Object.assign({ stroke, 'stroke-width': w || 2.2, 'stroke-linecap': 'round' }, extra || {}), svg);
  const lbl = (svg, str, extra) => text(str, Object.assign({ 'font-size': 13, 'font-style': 'normal', 'font-weight': 700, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 3.5, 'paint-order': 'stroke' }, extra || {}), svg);
  const setPt = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); };
  const place = (t, x, y) => { t.setAttribute('x', clamp(x, 16, W - 16)); t.setAttribute('y', clamp(y + 4, 14, HT - 6)); };
  const vis = (n, on) => { n.style.display = on ? '' : 'none'; };
  const clampVec = (p) => ({ x: clamp(half(p.x), -7, 7), y: clamp(half(p.y), -5, 5) });

  /** គូរព្រួញវ៉ិចទ័រ (អង្កត់ + ក្បាលព្រួញត្រីកោណ) */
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

  /** ប្លង់កូអរដោនេ Oxy ([-8, 8] × [-6, 6], 1 ឯកតា = 24px) */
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
    const tk = { 'font-size': 10, 'font-style': 'normal', fill: '#64748b', 'text-anchor': 'middle' };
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
  function makeVecAnim(L, onFrame, onStop, dur) {
    let playing = false, rafId = null, lastTs = 0, elapsed = 0;
    const DUR = dur || 4200;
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
    return {
      btn,
      isPlaying: () => playing,
      stop: () => stop(true),
      kill: () => stop(false)
    };
  }

  /* =====================================================================
     Mode 1 — និយមន័យ និងកូអរដោនេ (Components & Magnitude)
     ===================================================================== */
  function mountVec1(stage, api, L) {
    let u = { x: 4, y: 3 };
    const svg = coordSvg(stage, L.aria);
    const legX = line(svg, BLUE, 2, { 'stroke-dasharray': '5 4' });
    const legY = line(svg, RED, 2, { 'stroke-dasharray': '5 4' });
    const rt = el('polyline', { fill: 'none', stroke: '#475569', 'stroke-width': 1.5 }, svg);
    const arc = el('path', { fill: 'none', stroke: PURP, 'stroke-width': 2.2 }, svg);
    const arrU = makeArrow(svg, BLUE, 3);
    const lX = lbl(svg, '', { fill: BLUE, 'font-size': 12 });
    const lY = lbl(svg, '', { fill: RED, 'font-size': 12 });
    const lU = lbl(svg, '', { fill: BLUE, 'font-size': 12.5 });
    const lTh = lbl(svg, '', { fill: PURP, 'font-size': 11.5 });
    const hU = makeHandle(svg, 'u'); hU.setAttribute('fill', BLUE);

    function renderArc(O, mag, ang, frac) {
      const a = ang * frac;
      if (mag > 0.25 && a > 0.5 && a < 359.5) {
        const r = Math.min(26, mag * SC * 0.45);
        const ex = O.x + r * Math.cos(a * D), ey = O.y - r * Math.sin(a * D);
        arc.setAttribute('d', `M ${O.x + r} ${O.y} A ${r} ${r} 0 ${a > 180 ? 1 : 0} 0 ${ex.toFixed(1)} ${ey.toFixed(1)}`);
        vis(arc, true); vis(lTh, frac > 0.4);
        lTh.textContent = `${fm2(ang)}°`;
        const midA = (a / 2) * D;
        place(lTh, O.x + (r + 14) * Math.cos(midA), O.y - (r + 14) * Math.sin(midA));
      } else { vis(arc, false); vis(lTh, false); }
    }

    function update() {
      const O = toPx({ x: 0, y: 0 }), P = toPx(u), Px = toPx({ x: u.x, y: 0 });
      arrU.set(O, P); setPt(hU, P);
      vis(legX, true); vis(legY, true);
      setLine(legX, O, Px); setLine(legY, Px, P);
      const showRt = Math.abs(u.x) >= 0.5 && Math.abs(u.y) >= 0.5;
      vis(rt, showRt);
      if (showRt) {
        const sx = u.x > 0 ? -9 : 9, sy = u.y > 0 ? -9 : 9;
        rt.setAttribute('points', `${Px.x + sx},${Px.y} ${Px.x + sx},${Px.y + sy} ${Px.x},${Px.y + sy}`);
      }
      const mag = vecMag(u), ang = vecAngle(u);
      vis(lX, Math.abs(u.x) > 0.1);
      lX.textContent = `x = ${sNum(u.x)}`; place(lX, (O.x + Px.x) / 2, OY + (u.y >= 0 ? 16 : -14));
      vis(lY, Math.abs(u.y) > 0.1);
      lY.textContent = `y = ${sNum(u.y)}`; place(lY, Px.x + (u.x >= 0 ? 24 : -24), (Px.y + P.y) / 2);
      vis(lU, true); lU.textContent = `u${ptPlain(u)}`; place(lU, P.x + (u.x >= 0 ? 16 : -16), P.y + (u.y >= 0 ? -12 : 16));
      renderArc(O, mag, ang, 1);
      api.emit('m1_', {
        u: mv(`\\vec{u} = ${ptTex(u)}`, `u = ${ptPlain(u)}`),
        xy: mv(`x = ${texNum(u.x)},\\ y = ${texNum(u.y)}`, `x = ${sNum(u.x)}, y = ${sNum(u.y)}`),
        mag: mv(`\\|\\vec{u}\\| = ${magTex(u)}`, `||u|| = ${magPlain(u)}`),
        ang: mv(`\\theta = ${fm2(ang)}^{\\circ}`, `${fm2(ang)}°`)
      }, { ux: u.x, uy: u.y, mag, ang });
    }

    function onFrame(t) {
      const O = toPx({ x: 0, y: 0 }), P = toPx(u), Px = toPx({ x: u.x, y: 0 });
      const mag = vecMag(u), ang = vecAngle(u);
      const px = ease(clamp(t / 0.28, 0, 1));
      const py = ease(clamp((t - 0.28) / 0.28, 0, 1));
      const pu = ease(clamp((t - 0.56) / 0.28, 0, 1));
      vis(legX, px > 0.01); setLine(legX, O, lerpPt(O, Px, px));
      vis(lX, px > 0.35 && Math.abs(u.x) > 0.1);
      vis(legY, py > 0.01); setLine(legY, Px, lerpPt(Px, P, py));
      vis(lY, py > 0.35 && Math.abs(u.y) > 0.1);
      vis(rt, py > 0.15 && Math.abs(u.x) >= 0.5 && Math.abs(u.y) >= 0.5);
      if (pu > 0.02) arrU.set(O, lerpPt(O, P, pu)); else vis(arrU.g, false);
      vis(lU, pu > 0.65);
      renderArc(O, mag, ang, pu);
    }

    const anim = makeVecAnim(L, onFrame, update, 4200);
    attachDrag(svg, hU, (pt) => { anim.stop(); u = clampVec(toMath(pt)); update(); });
    stage.appendChild(resetBar(L, () => { anim.stop(); u = { x: 4, y: 3 }; update(); }, [anim.btn]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 2 — ផលបូកវ៉ិចទ័រ (Parallelogram & Triangle Rules)
     ===================================================================== */
  function mountVec2(stage, api, L) {
    let u = { x: 3, y: 1 }, v = { x: 1, y: 3 }, rule = 'para';
    const svg = coordSvg(stage, L.aria);
    const paraFill = el('polygon', { fill: 'rgba(234,88,12,0.08)', stroke: 'none' }, svg);
    const ghostV = makeArrow(svg, GREEN, 1.8, '5 4');
    const ghostU = makeArrow(svg, BLUE, 1.8, '5 4');
    const arrU = makeArrow(svg, BLUE, 2.8);
    const arrV = makeArrow(svg, GREEN, 2.8);
    const arrVShift = makeArrow(svg, GREEN, 2.8);
    const arrSum = makeArrow(svg, ORANGE, 3.2);
    const lU = lbl(svg, 'u', { fill: BLUE }), lV = lbl(svg, 'v', { fill: GREEN }), lS = lbl(svg, 'u + v', { fill: ORANGE });
    const hU = makeHandle(svg, 'u'), hV = makeHandle(svg, 'v');
    hU.setAttribute('fill', BLUE); hV.setAttribute('fill', GREEN);

    const bPara = document.createElement('button'); bPara.type = 'button'; bPara.className = 'vec-rule-btn'; bPara.dataset.rule = 'para'; bPara.textContent = L.rulePara || 'Parallelogram Rule';
    const bTri = document.createElement('button'); bTri.type = 'button'; bTri.className = 'vec-rule-btn'; bTri.dataset.rule = 'tri'; bTri.textContent = L.ruleTri || 'Triangle Rule (Head-to-Tail)';

    function update() {
      const s = vecAdd(u, v);
      const O = toPx({ x: 0, y: 0 }), U = toPx(u), V = toPx(v), S = toPx(s);
      arrU.set(O, U); arrSum.set(O, S);
      setPt(hU, U); setPt(hV, V);
      bPara.setAttribute('aria-pressed', String(rule === 'para'));
      bTri.setAttribute('aria-pressed', String(rule === 'tri'));
      paraFill.style.opacity = '1';
      if (rule === 'para') {
        arrV.set(O, V); arrV.g.style.opacity = '1';
        ghostV.set(U, S); ghostU.set(V, S); vis(arrVShift.g, false);
        paraFill.setAttribute('points', `${O.x},${O.y} ${U.x},${U.y} ${S.x},${S.y} ${V.x},${V.y}`); vis(paraFill, true);
        place(lV, (O.x + V.x) / 2 - 12, (O.y + V.y) / 2 - 8);
      } else {
        arrV.set(O, V); arrV.g.style.opacity = '0.32';
        arrVShift.set(U, S); vis(ghostV.g, false); vis(ghostU.g, false); vis(paraFill, false);
        place(lV, (U.x + S.x) / 2 + 12, (U.y + S.y) / 2 - 8);
      }
      vis(lS, true);
      place(lU, (O.x + U.x) / 2, (O.y + U.y) / 2 + 14);
      place(lS, S.x + (s.x >= 0 ? 22 : -22), S.y + (s.y >= 0 ? -10 : 14));
      api.emit('m2_', {
        u: mv(`\\vec{u} = ${ptTex(u)}`, `u = ${ptPlain(u)}`),
        v: mv(`\\vec{v} = ${ptTex(v)}`, `v = ${ptPlain(v)}`),
        sum: mv(`\\vec{u} + \\vec{v} = (${texNum(u.x)} + ${texNum(v.x)},\\ ${texNum(u.y)} + ${texNum(v.y)}) = ${ptTex(s)}`, `u + v = ${ptPlain(s)}`),
        mag: mv(`\\|\\vec{u} + \\vec{v}\\| = ${magTex(s)}`, `||u + v|| = ${magPlain(s)}`)
      }, { ux: u.x, uy: u.y, vx: v.x, vy: v.y, sx: s.x, sy: s.y, rule });
    }

    function onFrame(t) {
      const s = vecAdd(u, v);
      const O = toPx({ x: 0, y: 0 }), U = toPx(u), V = toPx(v), S = toPx(s);
      const pSlide = ease(clamp(t / 0.45, 0, 1));
      const pSum = ease(clamp((t - 0.45) / 0.37, 0, 1));
      arrU.set(O, U); arrV.set(O, V);
      arrV.g.style.opacity = rule === 'para' ? '1' : '0.32';
      const vStart = lerpPt(O, U, pSlide), vEnd = lerpPt(V, S, pSlide);
      if (rule === 'para') {
        ghostV.set(vStart, vEnd);
        ghostU.set(lerpPt(O, V, pSlide), lerpPt(U, S, pSlide));
        vis(arrVShift.g, false);
        vis(paraFill, pSum > 0.05); paraFill.style.opacity = String(pSum);
      } else {
        arrVShift.set(vStart, vEnd);
        vis(ghostV.g, false); vis(ghostU.g, false); vis(paraFill, false);
      }
      if (pSum > 0.02) arrSum.set(O, lerpPt(O, S, pSum)); else vis(arrSum.g, false);
      vis(lS, pSum > 0.7);
    }

    const anim = makeVecAnim(L, onFrame, update, 4200);
    bPara.addEventListener('click', () => { anim.stop(); rule = 'para'; update(); });
    bTri.addEventListener('click', () => { anim.stop(); rule = 'tri'; update(); });
    attachDrag(svg, hU, (pt) => { anim.stop(); u = clampVec(toMath(pt)); update(); });
    attachDrag(svg, hV, (pt) => { anim.stop(); v = clampVec(toMath(pt)); update(); });
    stage.appendChild(resetBar(L, () => { anim.stop(); u = { x: 3, y: 1 }; v = { x: 1, y: 3 }; rule = 'para'; update(); }, [anim.btn, bPara, bTri]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 3 — ផលដក និងផលគុណនឹងចំនួនពិត (Subtraction & Scalar Multiplication)
     ===================================================================== */
  function mountVec3(stage, api, L) {
    let u = { x: 2, y: 1.5 }, v = { x: 1, y: 3 }, k = 1.5;
    const svg = coordSvg(stage, L.aria);
    const negV = makeArrow(svg, '#94a3b8', 1.8, '5 4');
    const arrU = makeArrow(svg, BLUE, 2.8);
    const arrV = makeArrow(svg, GREEN, 2.6);
    const arrSub = makeArrow(svg, RED, 3);
    const arrKU = makeArrow(svg, PURP, 3.2);
    const lU = lbl(svg, 'u', { fill: BLUE }), lV = lbl(svg, 'v', { fill: GREEN });
    const lSub = lbl(svg, 'u − v', { fill: RED }), lKU = lbl(svg, 'ku', { fill: PURP });
    const banner = lbl(svg, '', { fill: PURP, 'font-size': 12 });
    const hU = makeHandle(svg, 'u'), hV = makeHandle(svg, 'v');
    hU.setAttribute('fill', BLUE); hV.setAttribute('fill', GREEN);

    const slWrap = document.createElement('div'); slWrap.className = 'sliders';
    const slRow = document.createElement('label'); slRow.className = 'slider-row';
    const slNm = document.createElement('span'); slNm.className = 'sl-name'; slNm.textContent = L.scalarK || 'Scalar k';
    const slInp = document.createElement('input'); slInp.type = 'range'; slInp.min = '-3'; slInp.max = '3'; slInp.step = '0.5'; slInp.value = String(k);
    slInp.setAttribute('aria-label', L.scalarK || 'Scalar k');
    const slOut = document.createElement('output'); slOut.className = 'sl-out';
    slRow.append(slNm, slInp, slOut); slWrap.appendChild(slRow);

    function update() {
      const sub = vecSub(u, v), ku = vecScale(u, k);
      const O = toPx({ x: 0, y: 0 }), U = toPx(u), V = toPx(v), Sub = toPx(sub), KU = toPx(ku), NV = toPx({ x: -v.x, y: -v.y });
      arrU.set(O, U); arrV.set(O, V); negV.set(O, NV); arrSub.set(O, Sub); arrKU.set(O, KU);
      setPt(hU, U); setPt(hV, V);
      slInp.value = String(k); slOut.textContent = sNum(k);
      place(lU, U.x + (u.x >= 0 ? 12 : -12), U.y - 10);
      place(lV, V.x + (v.x >= 0 ? 12 : -12), V.y - 10);
      vis(lSub, vecMag(sub) > 0.2); place(lSub, Sub.x + (sub.x >= 0 ? 18 : -18), Sub.y + (sub.y >= 0 ? -10 : 14));
      vis(lKU, vecMag(ku) > 0.2); lKU.textContent = `${sNum(k)}u`; place(lKU, KU.x + (ku.x >= 0 ? 18 : -18), KU.y + (ku.y >= 0 ? -12 : 14));
      const dirTxt = k < 0 ? (L.dirRev || 'Reversed direction (k < 0)') : k === 0 ? (L.dirZero || 'Zero vector (k = 0)') : (L.dirSame || 'Same direction (k > 0)');
      banner.textContent = dirTxt; banner.setAttribute('fill', k < 0 ? RED : PURP);
      place(banner, W / 2, 16);
      api.emit('m3_', {
        u: mv(`\\vec{u} = ${ptTex(u)}`, `u = ${ptPlain(u)}`),
        v: mv(`\\vec{v} = ${ptTex(v)}`, `v = ${ptPlain(v)}`),
        sub: mv(`\\vec{u} - \\vec{v} = ${ptTex(sub)}`, `u - v = ${ptPlain(sub)}`),
        k: mv(`k = ${texNum(k)}`, `k = ${sNum(k)}`),
        ku: mv(`k\\vec{u} = ${ptTex(ku)}`, `ku = ${ptPlain(ku)}`),
        dir: dirTxt
      }, { ux: u.x, uy: u.y, vx: v.x, vy: v.y, k, subX: sub.x, subY: sub.y, kuX: ku.x, kuY: ku.y });
    }

    function onFrame(t) {
      // ចលនា k: 1 → 2 → 0 → -2 → 1
      let kv;
      if (t < 0.22) kv = lerp(1, 2, ease(t / 0.22));
      else if (t < 0.50) kv = lerp(2, 0, ease((t - 0.22) / 0.28));
      else if (t < 0.78) kv = lerp(0, -2, ease((t - 0.50) / 0.28));
      else kv = lerp(-2, 1, ease((t - 0.78) / 0.22));
      k = Math.round(kv * 20) / 20;
      if (Math.abs(k) < 0.04) k = 0;
      update();
    }

    const anim = makeVecAnim(L, onFrame, () => { k = half(k); update(); }, 5600);
    slInp.addEventListener('input', () => { const nv = +slInp.value; anim.stop(); k = nv; update(); });
    attachDrag(svg, hU, (pt) => { anim.stop(); u = clampVec(toMath(pt)); update(); });
    attachDrag(svg, hV, (pt) => { anim.stop(); v = clampVec(toMath(pt)); update(); });
    stage.append(slWrap, resetBar(L, () => { anim.stop(); u = { x: 2, y: 1.5 }; v = { x: 1, y: 3 }; k = 1.5; update(); }, [anim.btn]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 4 — ផលគុណស្កាលែ និងមុំរវាងវ៉ិចទ័រ (Dot Product, Angle & Projection)
     ===================================================================== */
  function mountVec4(stage, api, L) {
    let u = { x: 3, y: 3 }, v = { x: 4, y: 0 }, rotR = vecMag(u), rotA0 = vecAngle(u);
    const svg = coordSvg(stage, L.aria);
    const projDrop = line(svg, '#94a3b8', 1.5, { 'stroke-dasharray': '4 3' });
    const projArr = makeArrow(svg, '#d97706', 3.4);
    const rtMark = el('polyline', { fill: 'rgba(5,150,105,0.18)', stroke: GREEN, 'stroke-width': 2.2, 'data-perp-mark': '1' }, svg);
    const angArc = el('path', { fill: 'none', stroke: PURP, 'stroke-width': 2.4 }, svg);
    const arrU = makeArrow(svg, BLUE, 3);
    const arrV = makeArrow(svg, GREEN, 3);
    const lU = lbl(svg, 'u', { fill: BLUE }), lV = lbl(svg, 'v', { fill: GREEN }), lP = lbl(svg, 'proj', { fill: '#d97706', 'font-size': 11 });
    const lTh = lbl(svg, '', { fill: PURP, 'font-size': 12 });
    const banner = lbl(svg, '', { fill: GREEN, 'font-size': 12.5 });
    const hU = makeHandle(svg, 'u'), hV = makeHandle(svg, 'v');
    hU.setAttribute('fill', BLUE); hV.setAttribute('fill', GREEN);

    function update() {
      const O = toPx({ x: 0, y: 0 }), U = toPx(u), V = toPx(v);
      const dot = vecDot(u, v), mu = vecMag(u), mv2 = vecMag(v), th = vecBetween(u, v), pr = vecProj(u, v);
      const Ppx = toPx(pr), isPerp = vecPerp(u, v);
      arrU.set(O, U); arrV.set(O, V); setPt(hU, U); setPt(hV, V);
      place(lU, U.x + (u.x >= 0 ? 12 : -12), U.y - 10);
      place(lV, V.x + (v.x >= 0 ? 12 : -12), V.y + (v.y >= 0 ? -10 : 14));
      if (mv2 > 0.25 && mu > 0.25) {
        setLine(projDrop, U, Ppx); vis(projDrop, true);
        projArr.set(O, Ppx);
        vis(lP, vecMag(pr) > 0.35); place(lP, (O.x + Ppx.x) / 2, (O.y + Ppx.y) / 2 + 14);
        if (isPerp) {
          const uu = { x: (U.x - O.x) / (mu * SC), y: (U.y - O.y) / (mu * SC) };
          const uv = { x: (V.x - O.x) / (mv2 * SC), y: (V.y - O.y) / (mv2 * SC) };
          const z = 12;
          rtMark.setAttribute('points', `${O.x + uu.x * z},${O.y + uu.y * z} ${O.x + (uu.x + uv.x) * z},${O.y + (uu.y + uv.y) * z} ${O.x + uv.x * z},${O.y + uv.y * z}`);
          vis(rtMark, true); vis(angArc, false);
          lTh.textContent = '90°'; lTh.setAttribute('fill', GREEN);
          place(lTh, O.x + (uu.x + uv.x) * 22, O.y + (uu.y + uv.y) * 22); vis(lTh, true);
        } else {
          vis(rtMark, false);
          const a1 = Math.atan2(O.y - U.y, U.x - O.x), a2 = Math.atan2(O.y - V.y, V.x - O.x);
          let da = a2 - a1; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
          const r = Math.min(26, Math.min(mu, mv2) * SC * 0.45);
          if (Math.abs(da) > 0.04) {
            const p1 = { x: O.x + r * Math.cos(a1), y: O.y - r * Math.sin(a1) };
            const p2 = { x: O.x + r * Math.cos(a1 + da), y: O.y - r * Math.sin(a1 + da) };
            angArc.setAttribute('d', `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r} ${r} 0 0 ${da > 0 ? 0 : 1} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`);
            vis(angArc, true);
            const am = a1 + da / 2;
            lTh.textContent = `${fm2(th)}°`; lTh.setAttribute('fill', PURP);
            place(lTh, O.x + (r + 14) * Math.cos(am), O.y - (r + 14) * Math.sin(am)); vis(lTh, true);
          } else { vis(angArc, false); vis(lTh, false); }
        }
      } else { vis(projDrop, false); vis(projArr.g, false); vis(lP, false); vis(rtMark, false); vis(angArc, false); vis(lTh, false); }
      const rel = isPerp ? (L.relPerp || 'Perpendicular (u·v = 0)') : dot > 0 ? (L.relAcute || 'Acute angle (u·v > 0)') : dot < 0 ? (L.relObtuse || 'Obtuse angle (u·v < 0)') : (L.relZero || 'Zero vector');
      vis(banner, isPerp);
      banner.textContent = isPerp ? (L.perpBanner || '⊥ Perpendicular (u·v = 0)') : '';
      place(banner, W / 2, 16);
      api.emit('m4_', {
        u: mv(`\\vec{u} = ${ptTex(u)}`, `u = ${ptPlain(u)}`),
        v: mv(`\\vec{v} = ${ptTex(v)}`, `v = ${ptPlain(v)}`),
        dot: mv(`\\vec{u}\\cdot\\vec{v} = (${texNum(u.x)})(${texNum(v.x)}) + (${texNum(u.y)})(${texNum(v.y)}) = ${texNum(dot)}`, `u·v = ${sNum(dot)}`),
        ang: mv(`\\theta = ${fm2(th)}^{\\circ}`, `${fm2(th)}°`),
        proj: mv(`\\mathrm{proj}_{\\vec{v}}\\vec{u} = ${ptTex(pr)}`, `proj = ${ptPlain(pr)}`),
        rel
      }, { ux: u.x, uy: u.y, vx: v.x, vy: v.y, dot, th, perp: isPerp });
    }

    function onFrame(t) {
      const a = (rotA0 + t * 360) % 360;
      const r = clamp(rotR, 2, 4.5);
      let cand = { x: r * Math.cos(a * D), y: r * Math.sin(a * D) };
      const mv2 = vecMag(v);
      if (mv2 > 0.25 && Math.abs(vecBetween(cand, v) - 90) <= 4.5) {
        // snap ឱ្យកែងពិតប្រាកដពេលឆ្លង 90° ដើម្បីបង្ហាញសញ្ញាមុំកែងពណ៌បៃតងច្បាស់
        const sgn = (cand.x * (-v.y) + cand.y * v.x) >= 0 ? 1 : -1;
        cand = { x: sgn * (-v.y / mv2) * r, y: sgn * (v.x / mv2) * r };
      }
      u = { x: Math.round(cand.x * 100) / 100, y: Math.round(cand.y * 100) / 100 };
      update();
    }

    const anim = makeVecAnim(L, onFrame, () => { u = clampVec(u); rotR = Math.max(2, vecMag(u)); rotA0 = vecAngle(u); update(); }, 7200);
    attachDrag(svg, hU, (pt) => { anim.stop(); u = clampVec(toMath(pt)); rotR = Math.max(2, vecMag(u)); rotA0 = vecAngle(u); update(); });
    attachDrag(svg, hV, (pt) => { anim.stop(); v = clampVec(toMath(pt)); update(); });
    const bPerp = document.createElement('button'); bPerp.type = 'button'; bPerp.className = 'btn-perp-ex'; bPerp.textContent = L.perpEx || '⊥ Try 90°';
    bPerp.addEventListener('click', () => { anim.stop(); u = { x: 3, y: 2 }; v = { x: -2, y: 3 }; rotR = vecMag(u); rotA0 = vecAngle(u); update(); });
    stage.appendChild(resetBar(L, () => { anim.stop(); u = { x: 3, y: 3 }; v = { x: 4, y: 0 }; rotR = vecMag(u); rotA0 = vecAngle(u); update(); }, [anim.btn, bPerp]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 5 — លំហាត់អនុវត្ត (Interactive Vector Quiz — 2-Stage Reveal)
     ===================================================================== */
  const QUIZ_BANK = [
    { kind: 'sum', u: { x: 3, y: 1 }, v: { x: 2, y: 3 } },
    { kind: 'sum', u: { x: -2, y: 3 }, v: { x: 5, y: -1 } },
    { kind: 'sum', u: { x: 4, y: -2 }, v: { x: -1, y: 4 } },
    { kind: 'mag', u: { x: 3, y: 4 }, v: null },
    { kind: 'mag', u: { x: -4, y: 3 }, v: null },
    { kind: 'mag', u: { x: 2, y: 3 }, v: null },
    { kind: 'mag', u: { x: -5, y: -2 }, v: null },
    { kind: 'dot', u: { x: 3, y: 2 }, v: { x: 4, y: -1 } },
    { kind: 'dot', u: { x: 2, y: 3 }, v: { x: -3, y: 2 } },
    { kind: 'dot', u: { x: -2, y: 4 }, v: { x: 3, y: 1 } }
  ];
  function mountVec5(stage, api, L) {
    let filter = 'rand', idx = 0, revealStage = 0;
    const svg = coordSvg(stage, L.aria);
    const arrU = makeArrow(svg, BLUE, 3);
    const arrV = makeArrow(svg, GREEN, 3);
    const arrRes = makeArrow(svg, ORANGE, 3.2, '6 3');
    const lU = lbl(svg, 'u', { fill: BLUE }), lV = lbl(svg, 'v', { fill: GREEN }), lR = lbl(svg, 'u + v', { fill: ORANGE });

    const bar = document.createElement('div'); bar.className = 'fig-controls ci-bar vq-bar';
    const fBtns = [['rand', L.qRand || 'Random'], ['sum', 'u + v'], ['mag', '||u||'], ['dot', 'u · v']].map(([k, txt]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'vq-type-btn'; b.dataset.kind = k; b.textContent = txt;
      b.addEventListener('click', () => { filter = k; pickNew(true); });
      bar.appendChild(b); return b;
    });
    const bNew = document.createElement('button'); bNew.type = 'button'; bNew.className = 'vq-new ci-primary'; bNew.textContent = L.qNew || 'New Problem';
    const bHint = document.createElement('button'); bHint.type = 'button'; bHint.className = 'vq-hint-btn'; bHint.textContent = L.qHint || '1. Show Hint';
    const bRev = document.createElement('button'); bRev.type = 'button'; bRev.className = 'vq-reveal-btn ci-reveal'; bRev.textContent = L.qReveal || '2. Reveal Answer';
    const bRes = document.createElement('button'); bRes.type = 'button'; bRes.className = 'btn-reset'; bRes.textContent = L.reset || 'Reset';
    bar.append(bNew, bHint, bRev, bRes);

    const card = document.createElement('div'); card.className = 'tq-card vq-card';
    const head = document.createElement('div'); head.className = 'tq-head';
    const promptEl = document.createElement('div'); promptEl.className = 'tq-angle vq-prompt';
    const badgeEl = document.createElement('span'); badgeEl.className = 'tq-stage-badge';
    head.append(promptEl, badgeEl);
    const hintEl = document.createElement('div'); hintEl.className = 'tq-hint vq-hint'; hintEl.hidden = true;
    const ansBox = document.createElement('div'); ansBox.className = 'tq-cell vq-ans';
    const ansFn = document.createElement('div'); ansFn.className = 'tq-fn';
    const ansVal = document.createElement('div'); ansVal.className = 'tq-val vq-val';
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
      const prob = QUIZ_BANK[idx], u = prob.u, v = prob.v;
      const O = toPx({ x: 0, y: 0 }), U = toPx(u);
      arrU.set(O, U); place(lU, U.x + (u.x >= 0 ? 12 : -12), U.y - 10);
      if (v) {
        const V = toPx(v); arrV.set(O, V); vis(lV, true); place(lV, V.x + (v.x >= 0 ? 12 : -12), V.y - 10);
      } else { vis(arrV.g, false); vis(lV, false); }
      if (prob.kind === 'sum' && revealStage === 2) {
        const s = vecAdd(u, v), S = toPx(s);
        arrRes.set(O, S); vis(lR, true); place(lR, S.x + 18, S.y - 10);
      } else { vis(arrRes.g, false); vis(lR, false); }

      fBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === filter)));
      bHint.setAttribute('aria-pressed', String(revealStage >= 1));
      bRev.setAttribute('aria-pressed', String(revealStage >= 2));

      let qTex, hTex, aTex, aPlain, typeLbl;
      if (prob.kind === 'sum') {
        const s = vecAdd(u, v);
        typeLbl = L.qFindSum || 'Find u + v';
        qTex = '\\vec{u} + \\vec{v} =\\ ?';
        hTex = `\\vec{u}=${ptTex(u)},\\ \\vec{v}=${ptTex(v)},\\ \\vec{u}+\\vec{v}=(x_1+x_2,\\ y_1+y_2)`;
        aTex = `\\vec{u} + \\vec{v} = ${ptTex(s)}`;
        aPlain = ptPlain(s);
      } else if (prob.kind === 'mag') {
        typeLbl = L.qFindMag || 'Find ||u||';
        qTex = '\\|\\vec{u}\\| =\\ ?';
        hTex = `\\vec{u}=${ptTex(u)},\\ \\|\\vec{u}\\|=\\sqrt{x^2+y^2}`;
        aTex = `\\|\\vec{u}\\| = ${magTex(u)}`;
        aPlain = magPlain(u);
      } else {
        const d = vecDot(u, v);
        typeLbl = L.qFindDot || 'Find u · v';
        qTex = '\\vec{u} \\cdot \\vec{v} =\\ ?';
        hTex = `\\vec{u}=${ptTex(u)},\\ \\vec{v}=${ptTex(v)},\\ \\vec{u}\\cdot\\vec{v}=x_1x_2+y_1y_2`;
        aTex = `\\vec{u} \\cdot \\vec{v} = ${texNum(d)}`;
        aPlain = sNum(d);
      }

      promptEl.innerHTML = `${typeLbl}: ${mathHtml(qTex)}`;
      badgeEl.className = 'tq-stage-badge' + (revealStage === 2 ? ' done' : '');
      badgeEl.textContent = revealStage === 0 ? (L.qHidden || 'Answer hidden') : revealStage === 1 ? (L.qHintTitle || 'Hint shown') : (L.qShown || 'Solution revealed');
      hintEl.hidden = revealStage < 1;
      if (revealStage >= 1) hintEl.innerHTML = `<strong>${L.qFormula || 'Formula'}:</strong> ${mathHtml(hTex)}`;
      ansBox.classList.toggle('revealed', revealStage === 2);
      ansFn.textContent = L.qAnswerLbl || 'Answer';
      if (revealStage < 2) { ansVal.textContent = '?'; ansVal.dataset.plain = '?'; }
      else { ansVal.innerHTML = mathHtml(aTex); ansVal.dataset.plain = aPlain; }

      api.emit('m5_', {
        type: typeLbl,
        u: revealStage >= 1 ? mv(`\\vec{u} = ${ptTex(u)}`, ptPlain(u)) : '?',
        v: v ? (revealStage >= 1 ? mv(`\\vec{v} = ${ptTex(v)}`, ptPlain(v)) : '?') : '—',
        ans: revealStage === 2 ? mv(aTex, aPlain) : '?'
      }, { kind: prob.kind, idx, stage: revealStage });
    }

    stage.append(bar, card);
    update();
  }

  const ID = 'vectors-2d-g10';
  Construct2D.register(ID, withModes([mountVec1, mountVec2, mountVec3, mountVec4, mountVec5]));
  window.VectorsG10 = { vecMag, vecAngle, vecAdd, vecSub, vecScale, vecDot, vecBetween, vecProj, vecPerp, QUIZ_BANK };

  /* ---------- តារាងតម្លៃផ្ទាល់ (KM/EN) ---------- */
  const SPEC = [
    ['m1_u', 'វ៉ិចទ័រ $\\vec{u}$', 'Vector $\\vec{u}$'],
    ['m1_xy', 'កូអរដោនេ $(x, y)$', 'Components $(x, y)$'],
    ['m1_mag', 'ណម $\\|\\vec{u}\\| = \\sqrt{x^2 + y^2}$', 'Magnitude $\\|\\vec{u}\\| = \\sqrt{x^2 + y^2}$'],
    ['m1_ang', 'មុំទិសដៅ $\\theta$', 'Direction angle $\\theta$'],
    ['m2_u', 'វ៉ិចទ័រ $\\vec{u}$', 'Vector $\\vec{u}$'],
    ['m2_v', 'វ៉ិចទ័រ $\\vec{v}$', 'Vector $\\vec{v}$'],
    ['m2_sum', 'ផលបូក $\\vec{u} + \\vec{v}$', 'Sum $\\vec{u} + \\vec{v}$'],
    ['m2_mag', 'ណម $\\|\\vec{u} + \\vec{v}\\|$', 'Magnitude $\\|\\vec{u} + \\vec{v}\\|$'],
    ['m3_u', 'វ៉ិចទ័រ $\\vec{u}$', 'Vector $\\vec{u}$'],
    ['m3_v', 'វ៉ិចទ័រ $\\vec{v}$', 'Vector $\\vec{v}$'],
    ['m3_sub', 'ផលដក $\\vec{u} - \\vec{v}$', 'Difference $\\vec{u} - \\vec{v}$'],
    ['m3_k', 'ចំនួនពិត $k$', 'Scalar $k$'],
    ['m3_ku', 'ផលគុណ $k\\vec{u}$', 'Scaled vector $k\\vec{u}$'],
    ['m3_dir', 'ទិសដៅ $k\\vec{u}$', 'Direction of $k\\vec{u}$'],
    ['m4_u', 'វ៉ិចទ័រ $\\vec{u}$', 'Vector $\\vec{u}$'],
    ['m4_v', 'វ៉ិចទ័រ $\\vec{v}$', 'Vector $\\vec{v}$'],
    ['m4_dot', 'ផលគុណស្កាលែ $\\vec{u}\\cdot\\vec{v}$', 'Dot product $\\vec{u}\\cdot\\vec{v}$'],
    ['m4_ang', 'មុំរវាងវ៉ិចទ័រ $\\theta$', 'Angle $\\theta$'],
    ['m4_proj', 'ចំណោលកែងលើ $\\vec{v}$', 'Projection onto $\\vec{v}$'],
    ['m4_rel', 'ទំនាក់ទំនងមុំ', 'Angle relation'],
    ['m5_type', 'ប្រភេទលំហាត់', 'Problem type'],
    ['m5_u', 'វ៉ិចទ័រ $\\vec{u}$', 'Vector $\\vec{u}$'],
    ['m5_v', 'វ៉ិចទ័រ $\\vec{v}$', 'Vector $\\vec{v}$'],
    ['m5_ans', 'ចម្លើយ', 'Answer']
  ];
  const rowsOf = (lang) => SPEC.map(([key, km, en]) => ({ key, label: lang === 'km' ? km : en }));

  /* ---------- ភាសាខ្មែរ ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [ID]: 'វ៉ិចទ័រក្នុងប្លង់៖ កូអរដោនេ ណម ផលបូក ផលដក ផលគុណនឹងចំនួនពិត ផលគុណស្កាលែ និងលំហាត់អនុវត្ត' },
    figToggle: {
      [ID]: {
        modes: [
          '១. និយមន័យ និងកូអរដោនេ',
          '២. ផលបូកវ៉ិចទ័រ',
          '៣. ផលដក និងផលគុណនឹងចំនួនពិត',
          '៤. ផលគុណស្កាលែ និងមុំរវាងវ៉ិចទ័រ',
          '៥. លំហាត់អនុវត្ត (Quiz)'
        ],
        modeLabel: 'ជ្រើសរបៀបរៀន', prevMode: 'របៀបមុន', nextMode: 'របៀបបន្ទាប់',
        animPlay: '▶ លេងចលនា', animPause: '⏸ ផ្អាក',
        rulePara: 'វិធានប្រលេឡូក្រាម', ruleTri: 'វិធានត្រីកោណ',
        scalarK: 'ចំនួនពិត k', dirRev: 'ទិសដៅបញ្ច្រាស (k < 0)', dirZero: 'វ៉ិចទ័រសូន្យ (k = 0)', dirSame: 'ទិសដៅដូចគ្នា (k > 0)',
        relPerp: 'កែងគ្នា (u · v = 0)', relAcute: 'មុំស្រួច (u · v > 0)', relObtuse: 'មុំទាល (u · v < 0)', relZero: 'វ៉ិចទ័រសូន្យ',
        perpBanner: '⊥ កែងគ្នា (u · v = 0)', perpEx: '⊥ សាកមុំ 90°',
        qRand: 'ចៃដន្យ', qNew: 'បង្កើតលំហាត់ថ្មី', qHint: '១. មើលតម្រុយ', qReveal: '២. បង្ហាញចម្លើយ',
        qHidden: 'លាក់ចម្លើយ', qHintTitle: 'បង្ហាញតម្រុយ', qShown: 'បង្ហាញចម្លើយ',
        qFormula: 'រូបមន្ត', qAnswerLbl: 'ចម្លើយ',
        qFindSum: 'រកផលបូក', qFindMag: 'រកណម', qFindDot: 'រកផលគុណស្កាលែ'
      }
    },
    quiz: {
      [ID]: {
        q: 'គេឱ្យវ៉ិចទ័រ $\\vec{u} = (3, 4)$ និង $\\vec{v} = (-4, 3)$។ តើផលគុណស្កាលែ $\\vec{u}\\cdot\\vec{v}$ ស្មើប៉ុន្មាន?',
        options: ['$0$ (វ៉ិចទ័រទាំងពីរកែងគ្នា)', '$24$', '$-25$'],
        answer: 0,
        explain: '$\\vec{u}\\cdot\\vec{v} = 3(-4) + 4(3) = -12 + 12 = 0$ ដូច្នេះ $\\vec{u} \\perp \\vec{v}$។'
      }
    }
  });

  GeoLab.registerLesson({
    id: ID, section: '2d', category: 'transformations', grade: { from: 10, to: 10 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ១ ទាញវ៉ិចទ័រ $\\vec{u}$ ទៅ $(3, 4)$ ហើយផ្ទៀងផ្ទាត់ណម $\\|\\vec{u}\\| = 5$' }, test: (r) => r.mode === 1 && r.ux === 3 && r.uy === 4 },
      { text: { km: 'ក្នុងរបៀប ៣ កំណត់ស្លាយឌើរ $k = -2$ ដើម្បីសង្កេត $k\\vec{u}$ បញ្ច្រាសទិសដៅ និងវែងជាងមុន ២ ដង' }, test: (r) => r.mode === 3 && r.k === -2 },
      { text: { km: 'ក្នុងរបៀប ៤ ទាញ $\\vec{u}, \\vec{v}$ ឱ្យកែងគ្នា ($\\vec{u}\\cdot\\vec{v} = 0$, $\\theta = 90^{\\circ}$)' }, test: (r) => r.mode === 4 && r.perp === true }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញចុងវ៉ិចទ័រពណ៌លើក្រឡាកូអរដោនេ ឬអូសស្លាយឌើរ k ដើម្បីសង្កេតតម្លៃភ្លាមៗ',
        rows: rowsOf('km')
      }
    },
    text: {
      km: {
        title: 'វ៉ិចទ័រក្នុងប្លង់ (ថ្នាក់ទី ១០)',
        intro: 'វ៉ិចទ័រក្នុងប្លង់ $\\vec{u} = (x, y)$ កំណត់ដោយប្រវែង (ណម) និងទិសដៅ។ មេរៀននេះជួយឱ្យសិស្សមើលឃើញកូអរដោនេ ណម ផលបូកតាមវិធានប្រលេឡូក្រាម-ត្រីកោណ ផលដក ផលគុណនឹងចំនួនពិត និងផលគុណស្កាលែដោយផ្ទាល់លើប្លង់កូអរដោនេ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១៖ អូសចុងវ៉ិចទ័រ $\\vec{u}$ ដើម្បីមើលកូអរដោនេ $(x, y)$ ជាជ្រុងត្រីកោណកែង ណម $\\|\\vec{u}\\| = \\sqrt{x^2 + y^2}$ និងមុំទិសដៅ $\\theta$។',
          'របៀប ២៖ អូស $\\vec{u}$ និង $\\vec{v}$ រួចប្តូររវាង «វិធានប្រលេឡូក្រាម» និង «វិធានត្រីកោណ» ដើម្បីផ្ទៀងផ្ទាត់ $\\vec{u} + \\vec{v} = (x_1 + x_2, y_1 + y_2)$។',
          'របៀប ៣៖ អូសស្លាយឌើរ $k \\in [-3, 3]$ ដើម្បីមើល $k\\vec{u}$ ប្តូរប្រវែង និងបញ្ច្រាសទិសដៅពេល $k < 0$ ព្រមទាំងផលដក $\\vec{u} - \\vec{v}$។',
          'របៀប ៤៖ អូស $\\vec{u}, \\vec{v}$ ដើម្បីមើលចំណោលកែង មុំ $\\theta$ និងផលគុណស្កាលែ $\\vec{u}\\cdot\\vec{v} = x_1x_2 + y_1y_2$ (សញ្ញាកែងបង្ហាញពេល $\\vec{u}\\cdot\\vec{v} = 0$)។',
          'របៀប ៥៖ ចុច «បង្កើតលំហាត់ថ្មី» ដើម្បីអានកូអរដោនេពីក្រឡា រកចម្លើយដោយខ្លួនឯង រួចបើកតម្រុយ និងចម្លើយពិតប្រាកដតាម ២ ដំណាក់កាល។'
        ],
        property: 'លក្ខណៈសំខាន់៖ វ៉ិចទ័រពីរ $\\vec{u} = (x_1, y_1)$ និង $\\vec{v} = (x_2, y_2)$ កែងគ្នា លុះត្រាតែ $\\vec{u}\\cdot\\vec{v} = x_1x_2 + y_1y_2 = 0$។',
        facts: [
          ['ណមវ៉ិចទ័រ', '$\\|\\vec{u}\\| = \\sqrt{x^2 + y^2}$'],
          ['ផលបូក និងផលដក', '$\\vec{u} \\pm \\vec{v} = (x_1 \\pm x_2,\\ y_1 \\pm y_2)$'],
          ['ផលគុណនឹងចំនួនពិត', '$k\\vec{u} = (kx,\\ ky)$ · $k < 0$ បញ្ច្រាសទិសដៅ'],
          ['ផលគុណស្កាលែ', '$\\vec{u}\\cdot\\vec{v} = x_1x_2 + y_1y_2 = \\|\\vec{u}\\|\\|\\vec{v}\\|\\cos\\theta$']
        ],
        summary: [
          'កូអរដោនេវ៉ិចទ័រ $\\vec{u} = (x, y)$ មានណម $\\|\\vec{u}\\| = \\sqrt{x^2 + y^2}$។',
          'ផលបូក $\\vec{u} + \\vec{v}$ ជាអង្កត់ទ្រូងនៃប្រលេឡូក្រាម ឬជាជ្រុងបិទត្រីកោណ (ចុងតគល់)។',
          'ពេលគុណនឹង $k < 0$ វ៉ិចទ័រ $k\\vec{u}$ បញ្ច្រាសទិសដៅពី $\\vec{u}$ ហើយមានប្រវែង $|k|\\|\\vec{u}\\|$។',
          'លក្ខខណ្ឌកែងគ្នា៖ $\\vec{u} \\perp \\vec{v} \\Leftrightarrow \\vec{u}\\cdot\\vec{v} = 0$។'
        ],
        realLife: 'ក្នុងរូបវិទ្យា និងវិស្វកម្ម វ៉ិចទ័រប្រើសម្រាប់តំណាងកម្លាំង ល្បឿន និងទិសដៅយន្តហោះ-នាវា (ការបូកកម្លាំង និងការគណនាការងារ $W = \\vec{F}\\cdot\\vec{d}$)។'
      }
    }
  });

  /* ---------- English (EN) — 0 Khmer characters ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [ID]: 'Vectors in 2D: components, magnitude, addition, subtraction, scalar multiplication, dot product and practice quiz' },
    figToggle: {
      [ID]: {
        modes: [
          '1. Components & Magnitude',
          '2. Vector Addition',
          '3. Subtraction & Scalar Multiplication',
          '4. Dot Product & Angle',
          '5. Interactive Vector Quiz'
        ],
        modeLabel: 'Select mode', prevMode: 'Previous mode', nextMode: 'Next mode',
        animPlay: '▶ Play animation', animPause: '⏸ Pause',
        rulePara: 'Parallelogram Rule', ruleTri: 'Triangle Rule (Head-to-Tail)',
        scalarK: 'Scalar k', dirRev: 'Reversed direction (k < 0)', dirZero: 'Zero vector (k = 0)', dirSame: 'Same direction (k > 0)',
        relPerp: 'Perpendicular (u · v = 0)', relAcute: 'Acute angle (u · v > 0)', relObtuse: 'Obtuse angle (u · v < 0)', relZero: 'Zero vector',
        perpBanner: '⊥ Perpendicular (u · v = 0)', perpEx: '⊥ Try 90°',
        qRand: 'Random', qNew: 'New Problem', qHint: '1. Show Hint', qReveal: '2. Reveal Answer',
        qHidden: 'Answer hidden', qHintTitle: 'Hint shown', qShown: 'Solution revealed',
        qFormula: 'Formula', qAnswerLbl: 'Answer',
        qFindSum: 'Find sum', qFindMag: 'Find magnitude', qFindDot: 'Find dot product'
      }
    },
    quiz: {
      [ID]: {
        q: 'Given $\\vec{u} = (3, 4)$ and $\\vec{v} = (-4, 3)$, what is the dot product $\\vec{u}\\cdot\\vec{v}$?',
        options: ['$0$ (the vectors are perpendicular)', '$24$', '$-25$'],
        answer: 0,
        explain: '$\\vec{u}\\cdot\\vec{v} = 3(-4) + 4(3) = -12 + 12 = 0$, so $\\vec{u} \\perp \\vec{v}$.'
      }
    }
  });

  GeoLab.extendLesson('en', ID, {
    challenges: [
      'In Mode 1 drag $\\vec{u}$ to $(3, 4)$ and verify that its magnitude is $\\|\\vec{u}\\| = 5$',
      'In Mode 3 set the slider to $k = -2$ to observe $k\\vec{u}$ reversing direction and doubling in length',
      'In Mode 4 drag $\\vec{u}$ and $\\vec{v}$ until they are perpendicular ($\\vec{u}\\cdot\\vec{v} = 0$, $\\theta = 90^{\\circ}$)'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag the coloured vector tips on the coordinate grid or move slider k to watch the values update live',
      rows: rowsOf('en')
    },
    text: {
      title: 'Vectors in 2D (Grade 10)',
      intro: 'A 2D vector $\\vec{u} = (x, y)$ is defined by its magnitude and direction. This lesson lets students explore components, magnitude, parallelogram and head-to-tail addition, subtraction, scalar multiplication, and the dot product directly on a coordinate grid.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1: drag the tip of $\\vec{u}$ to see its right-triangle components $(x, y)$, magnitude $\\|\\vec{u}\\| = \\sqrt{x^2 + y^2}$, and direction angle $\\theta$.',
        'Mode 2: drag $\\vec{u}$ and $\\vec{v}$ and switch between the Parallelogram Rule and Triangle (Head-to-Tail) Rule to verify $\\vec{u} + \\vec{v} = (x_1 + x_2, y_1 + y_2)$.',
        'Mode 3: move slider $k \\in [-3, 3]$ to watch $k\\vec{u}$ scale and reverse direction when $k < 0$, alongside the difference $\\vec{u} - \\vec{v}$.',
        'Mode 4: drag $\\vec{u}$ and $\\vec{v}$ to inspect the orthogonal projection, angle $\\theta$, and dot product $\\vec{u}\\cdot\\vec{v} = x_1x_2 + y_1y_2$ (a right-angle mark appears when $\\vec{u}\\cdot\\vec{v} = 0$).',
        'Mode 5: press “New Problem” to read integer coordinates from the grid, deduce the answer, then reveal the formula hint and exact KaTeX solution in two stages.'
      ],
      property: 'Key property: two non-zero vectors $\\vec{u} = (x_1, y_1)$ and $\\vec{v} = (x_2, y_2)$ are perpendicular if and only if $\\vec{u}\\cdot\\vec{v} = x_1x_2 + y_1y_2 = 0$.',
      facts: [
        ['Magnitude', '$\\|\\vec{u}\\| = \\sqrt{x^2 + y^2}$'],
        ['Addition & subtraction', '$\\vec{u} \\pm \\vec{v} = (x_1 \\pm x_2,\\ y_1 \\pm y_2)$'],
        ['Scalar multiplication', '$k\\vec{u} = (kx,\\ ky)$ · $k < 0$ reverses direction'],
        ['Dot product', '$\\vec{u}\\cdot\\vec{v} = x_1x_2 + y_1y_2 = \\|\\vec{u}\\|\\|\\vec{v}\\|\\cos\\theta$']
      ],
      summary: [
        'A vector $\\vec{u} = (x, y)$ has magnitude $\\|\\vec{u}\\| = \\sqrt{x^2 + y^2}$.',
        'The sum $\\vec{u} + \\vec{v}$ is the diagonal of the parallelogram or the closing side of the head-to-tail triangle.',
        'Multiplying by $k < 0$ reverses the direction of $\\vec{u}$ and scales its length by $|k|$.',
        'Perpendicular condition: $\\vec{u} \\perp \\vec{v} \\Leftrightarrow \\vec{u}\\cdot\\vec{v} = 0$.'
      ],
      realLife: 'In physics and engineering, vectors represent forces, velocities, and navigation headings—combining forces by vector addition and computing mechanical work via the dot product $W = \\vec{F}\\cdot\\vec{d}$.'
    }
  });
})();
