/* មេរៀនថ្នាក់ទី ១២ — ប្លង់កុំផ្លិច (complex-plane-g12, Lesson #46)
   ៥ របៀបអន្តរកម្ម (Dropdown ១ ជួរ + ចលនា ▶ លេងចលនា / ⏸ ផ្អាក លើរបៀប ១–៤):
     ១) ទម្រង់ពិជគណិត និងត្រីកោណមាត្រ (Algebraic & Polar Form)
     ២) ផលបូក និងកុំផ្លិចឆ្លាស់ (Addition & Conjugate)
     ៣) ផលគុណកុំផ្លិច — បង្វិល និងពង្រីក (Multiplication: Rotate & Scale)
     ៤) ឫសទី n នៃឯកតា (De Moivre & n-th Roots of Unity)
     ៥) លំហាត់អនុវត្ត (Interactive Complex Plane Quiz — 2-Stage Reveal)
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, attachDrag, makeHandle } = Construct2D.helpers;
  const BLUE = '#2563eb', GREEN = '#059669', RED = '#dc2626', ORANGE = '#ea580c', PURP = '#7c3aed', SLATE = '#64748b';
  const OX = 200, OY = 150, SC = 24;
  const D = Math.PI / 180;
  const pxX = (x) => OX + x * SC;
  const pxY = (y) => OY - y * SC;
  const toPx = (z) => ({ x: pxX(z.re), y: pxY(z.im) });
  const toMath = (p) => ({ re: (p.x - OX) / SC, im: (OY - p.y) / SC });
  const half = (v) => Math.round(v * 2) / 2;
  const clean0 = (v) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 100) / 100);
  const fm2 = (v) => { const r = clean0(v); return r === 0 ? '0' : String(r); };
  const sNum = (v) => { const r = clean0(v); return r < 0 ? '−' + fm2(-r) : fm2(r); };
  const texNum = (v) => { const r = clean0(v); return r === 0 ? '0' : String(r); };
  const mathHtml = (tex, display) => (window.renderMathTex ? window.renderMathTex(tex, display) : String(tex));
  const mv = (tex, plain) => ({ tex, plain });

  /* ---------- មុខងារគណិតវិទ្យាសុទ្ធ (សម្រាប់តេស្ត) ---------- */
  const cAdd = (z1, z2) => ({ re: clean0(z1.re + z2.re), im: clean0(z1.im + z2.im) });
  const cMul = (z1, z2) => ({ re: clean0(z1.re * z2.re - z1.im * z2.im), im: clean0(z1.re * z2.im + z1.im * z2.re) });
  const cConj = (z) => ({ re: clean0(z.re), im: clean0(-z.im) });
  const cMod = (z) => Math.hypot(z.re, z.im);
  function cArgDeg(z) {
    if (Math.abs(z.re) < 1e-9 && Math.abs(z.im) < 1e-9) return 0;
    const a = Math.atan2(z.im, z.re) / D;
    return clean0(a < 0 ? a + 360 : a);
  }
  function rootsOfUnity(n) {
    const out = [];
    for (let k = 0; k < n; k++) {
      const rad = (2 * Math.PI * k) / n;
      out.push({ k, re: Math.abs(Math.cos(rad)) < 1e-12 ? 0 : Math.cos(rad), im: Math.abs(Math.sin(rad)) < 1e-12 ? 0 : Math.sin(rad), deg: (360 * k) / n });
    }
    return out;
  }

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; }
  function fracPiTex(k, n) {
    if (k === 0) return '0';
    const num = 2 * k, g = gcd(num, n), p = num / g, q = n / g;
    const pStr = p === 1 ? '\\pi' : `${p}\\pi`;
    return q === 1 ? pStr : `\\frac{${pStr}}{${q}}`;
  }
  function fracPiPlain(k, n) {
    if (k === 0) return '0';
    const num = 2 * k, g = gcd(num, n), p = num / g, q = n / g;
    const pStr = p === 1 ? 'π' : `${p}π`;
    return q === 1 ? pStr : `${pStr}/${q}`;
  }

  function cTex(z) {
    const a = clean0(z.re), b = clean0(z.im);
    if (a === 0 && b === 0) return '0';
    const imPart = (v) => (Math.abs(v) === 1 ? 'i' : `${texNum(Math.abs(v))}i`);
    if (a === 0) return (b < 0 ? '-' : '') + imPart(b);
    if (b === 0) return texNum(a);
    return `${texNum(a)} ${b < 0 ? '-' : '+'} ${imPart(b)}`;
  }
  function cPlain(z) {
    return cTex(z).replace(/-/g, '−');
  }
  function modTex(z) {
    const s2 = clean0(z.re * z.re + z.im * z.im), m = Math.sqrt(s2), mr = Math.round(m);
    if (Math.abs(m - mr) < 1e-6) return `${mr}`;
    return `\\sqrt{${texNum(s2)}} \\approx ${fm2(m)}`;
  }

  /* ---------- helper គូរ SVG & UI ---------- */
  const line = (svg, stroke, w, extra) => el('line', Object.assign({ stroke, 'stroke-width': w || 2, 'stroke-linecap': 'round' }, extra || {}), svg);
  const lbl = (svg, str, extra) => text(str, Object.assign({ 'font-size': 12.5, 'font-style': 'normal', 'font-weight': 700, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 3.5, 'paint-order': 'stroke' }, extra || {}), svg);
  const setPt = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); };
  const place = (t, x, y) => { t.setAttribute('x', clamp(x, 16, W - 16)); t.setAttribute('y', clamp(y + 4, 14, HT - 6)); };
  const vis = (n, on) => { n.style.display = on ? '' : 'none'; };
  const clampZ = (z) => ({ re: clamp(half(z.re), -7, 7), im: clamp(half(z.im), -5, 5) });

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

  function argandSvg(stage, aria, unitMode) {
    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': aria || 'complex-plane' });
    svg.style.touchAction = 'none';
    if (!unitMode) {
      const g = el('g', { stroke: '#e5e7eb', 'stroke-width': 1 }, svg);
      for (let k = -8; k <= 8; k++) el('line', { x1: pxX(k), y1: 0, x2: pxX(k), y2: HT }, g);
      for (let k = -6; k <= 6; k++) el('line', { x1: 0, y1: pxY(k), x2: W, y2: pxY(k) }, g);
    }
    el('line', { x1: 0, y1: OY, x2: W, y2: OY, stroke: '#475569', 'stroke-width': 1.5 }, svg);
    el('line', { x1: OX, y1: 0, x2: OX, y2: HT, stroke: '#475569', 'stroke-width': 1.5 }, svg);
    el('polygon', { points: `${W - 2},${OY} ${W - 10},${OY - 3.5} ${W - 10},${OY + 3.5}`, fill: '#475569' }, svg);
    el('polygon', { points: `${OX},2 ${OX - 3.5},10 ${OX + 3.5},10`, fill: '#475569' }, svg);
    const tk = { 'font-size': 10, 'font-style': 'normal', fill: SLATE, 'text-anchor': 'middle' };
    if (!unitMode) {
      for (let k = -6; k <= 6; k += 2) if (k) text(k < 0 ? '−' + (-k) : String(k), Object.assign({}, tk, { x: pxX(k), y: OY + 12 }), svg);
      for (let k = -4; k <= 4; k += 2) if (k) text((k < 0 ? '−' + (-k) : String(k)) + 'i', Object.assign({}, tk, { x: OX - 6, y: pxY(k) + 3.5, 'text-anchor': 'end' }), svg);
    }
    text('0', Object.assign({}, tk, { x: OX - 6, y: OY + 12, 'text-anchor': 'end' }), svg);
    text('Re', Object.assign({}, tk, { x: W - 14, y: OY - 8, 'font-size': 11.5, 'font-weight': 700, fill: '#334155' }), svg);
    text('Im', Object.assign({}, tk, { x: OX + 14, y: 12, 'font-size': 11.5, 'font-weight': 700, fill: '#334155' }), svg);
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

  function makeAnim(L, onFrame, onStop, dur) {
    let playing = false, rafId = null, lastTs = 0, elapsed = 0;
    const DUR = dur || 4600;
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

  function setAngleArc(path, r, deg) {
    if (r < 5 || deg < 1 || deg > 359) { vis(path, false); return; }
    const ex = OX + r * Math.cos(deg * D), ey = OY - r * Math.sin(deg * D);
    path.setAttribute('d', `M ${(OX + r).toFixed(1)} ${OY} A ${r.toFixed(1)} ${r.toFixed(1)} 0 ${deg > 180 ? 1 : 0} 0 ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    vis(path, true);
  }

  /* =====================================================================
     Mode 1 — ទម្រង់ពិជគណិត និងត្រីកោណមាត្រ (Algebraic & Polar Form)
     ===================================================================== */
  function mountPolar(stage, api, L) {
    let z = { re: 3, im: 4 }, orbR = 5, orbA0 = cArgDeg(z);
    const svg = argandSvg(stage, L.aria);
    const orbit = el('circle', { cx: OX, cy: OY, fill: 'none', stroke: '#cbd5e1', 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, svg);
    const legRe = line(svg, BLUE, 1.8, { 'stroke-dasharray': '5 4' });
    const legIm = line(svg, RED, 1.8, { 'stroke-dasharray': '5 4' });
    const arc = el('path', { fill: 'none', stroke: PURP, 'stroke-width': 2.2 }, svg);
    const arrZ = makeArrow(svg, BLUE, 3);
    const lRe = lbl(svg, '', { fill: BLUE, 'font-size': 11.5 });
    const lIm = lbl(svg, '', { fill: RED, 'font-size': 11.5 });
    const lZ = lbl(svg, '', { fill: BLUE, 'font-size': 12 });
    const lTh = lbl(svg, '', { fill: PURP, 'font-size': 11.5 });
    const hZ = makeHandle(svg, 'z'); hZ.setAttribute('fill', BLUE);

    function update() {
      const O = toPx({ re: 0, im: 0 }), P = toPx(z), Px = toPx({ re: z.re, im: 0 }), Py = toPx({ re: 0, im: z.im });
      const r = cMod(z), ang = cArgDeg(z);
      orbit.setAttribute('r', (r * SC).toFixed(1)); vis(orbit, r > 0.25);
      arrZ.set(O, P); setPt(hZ, P);
      setLine(legRe, P, Px); setLine(legIm, P, Py);
      vis(lRe, Math.abs(z.re) > 0.15); lRe.textContent = `a = ${sNum(z.re)}`; place(lRe, Px.x, OY + (z.im >= 0 ? 15 : -14));
      vis(lIm, Math.abs(z.im) > 0.15); lIm.textContent = `b = ${sNum(z.im)}`; place(lIm, OX + (z.re >= 0 ? -24 : 24), Py.y);
      lZ.textContent = `z = ${cPlain(z)}`; place(lZ, P.x + (z.re >= 0 ? 28 : -28), P.y + (z.im >= 0 ? -12 : 16));
      const ar = Math.min(28, r * SC * 0.45);
      setAngleArc(arc, ar, ang);
      vis(lTh, r > 0.25 && ang > 2 && ang < 358);
      if (r > 0.25) {
        lTh.textContent = `${fm2(ang)}°`;
        const mA = (ang / 2) * D;
        place(lTh, OX + (ar + 14) * Math.cos(mA), OY - (ar + 14) * Math.sin(mA));
      }
      api.emit('m1_', {
        z: mv(`z = ${cTex(z)}`, `z = ${cPlain(z)}`),
        mod: mv(`r = |z| = ${modTex(z)}`, `|z| = ${fm2(r)}`),
        arg: mv(`\\theta = \\arg(z) = ${fm2(ang)}^{\\circ}`, `arg(z) = ${fm2(ang)}°`),
        polar: mv(`z = ${fm2(r)}(\\cos ${fm2(ang)}^{\\circ} + i\\sin ${fm2(ang)}^{\\circ})`, `${fm2(r)}(cos ${fm2(ang)}° + i sin ${fm2(ang)}°)`)
      }, { re: z.re, im: z.im, r, ang });
    }

    const anim = makeAnim(L, (t) => {
      const a = (orbA0 + t * 360) % 360;
      const rr = clamp(orbR, 1.5, 5);
      z = { re: clean0(rr * Math.cos(a * D)), im: clean0(rr * Math.sin(a * D)) };
      update();
    }, () => {
      z = clampZ(z); orbR = Math.max(1.5, cMod(z)); orbA0 = cArgDeg(z); update();
    }, 6400);

    attachDrag(svg, hZ, (pt) => { anim.stop(); z = clampZ(toMath(pt)); orbR = Math.max(1.5, cMod(z)); orbA0 = cArgDeg(z); update(); });
    stage.appendChild(resetBar(L, () => { anim.stop(); z = { re: 3, im: 4 }; orbR = 5; orbA0 = cArgDeg(z); update(); }, [anim.btn]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 2 — ផលបូក និងកុំផ្លិចឆ្លាស់ (Addition & Conjugate)
     ===================================================================== */
  function mountAddConj(stage, api, L) {
    let z1 = { re: 3, im: 2 }, z2 = { re: 1, im: 3 }, showConj = false;
    const svg = argandSvg(stage, L.aria);
    const paraFill = el('polygon', { fill: 'rgba(234,88,12,0.08)', stroke: 'none' }, svg);
    const ghost2 = makeArrow(svg, GREEN, 1.8, '5 4');
    const ghost1 = makeArrow(svg, BLUE, 1.8, '5 4');
    const conjConn = line(svg, PURP, 1.6, { 'stroke-dasharray': '4 3' });
    const arr1 = makeArrow(svg, BLUE, 2.8);
    const arr2 = makeArrow(svg, GREEN, 2.8);
    const arrSum = makeArrow(svg, ORANGE, 3.2);
    const arrConj = makeArrow(svg, PURP, 2.8, '6 3');
    const ghostFold = makeArrow(svg, PURP, 2.4); vis(ghostFold.g, false);
    const l1 = lbl(svg, 'z₁', { fill: BLUE }), l2 = lbl(svg, 'z₂', { fill: GREEN });
    const lS = lbl(svg, 'z₁ + z₂', { fill: ORANGE }), lC = lbl(svg, 'z̄₁', { fill: PURP });
    const h1 = makeHandle(svg, 'z1'), h2 = makeHandle(svg, 'z2');
    h1.setAttribute('fill', BLUE); h2.setAttribute('fill', GREEN);

    const bConj = document.createElement('button');
    bConj.type = 'button'; bConj.className = 'cp-conj-btn';
    bConj.textContent = L.showConj || 'Conjugate z̄₁';

    function update() {
      const s = cAdd(z1, z2), cj = cConj(z1);
      const O = toPx({ re: 0, im: 0 }), P1 = toPx(z1), P2 = toPx(z2), PS = toPx(s), PC = toPx(cj);
      arr1.set(O, P1); arr2.set(O, P2); arrSum.set(O, PS);
      ghost2.set(P1, PS); ghost1.set(P2, PS);
      paraFill.setAttribute('points', `${O.x},${O.y} ${P1.x},${P1.y} ${PS.x},${PS.y} ${P2.x},${P2.y}`);
      vis(paraFill, true); paraFill.style.opacity = '1';
      vis(ghostFold.g, false);
      setPt(h1, P1); setPt(h2, P2);
      bConj.setAttribute('aria-pressed', String(showConj));
      if (showConj) {
        arrConj.set(O, PC); setLine(conjConn, P1, PC); vis(conjConn, true); vis(lC, true);
        place(lC, PC.x + (cj.re >= 0 ? 16 : -16), PC.y + (cj.im >= 0 ? -10 : 14));
      } else {
        vis(arrConj.g, false); vis(conjConn, false); vis(lC, false);
      }
      place(l1, P1.x + (z1.re >= 0 ? 14 : -14), P1.y - 10);
      place(l2, P2.x + (z2.re >= 0 ? 14 : -14), P2.y - 10);
      vis(lS, true); place(lS, PS.x + (s.re >= 0 ? 24 : -24), PS.y + (s.im >= 0 ? -10 : 14));
      api.emit('m2_', {
        z1: mv(`z_1 = ${cTex(z1)}`, `z₁ = ${cPlain(z1)}`),
        z2: mv(`z_2 = ${cTex(z2)}`, `z₂ = ${cPlain(z2)}`),
        sum: mv(`z_1 + z_2 = ${cTex(s)}`, `z₁ + z₂ = ${cPlain(s)}`),
        conj: mv(`\\overline{z_1} = ${cTex(cj)}`, `z̄₁ = ${cPlain(cj)}`)
      }, { sRe: s.re, sIm: s.im, showConj });
    }

    const anim = makeAnim(L, (t) => {
      const s = cAdd(z1, z2), cj = cConj(z1);
      const O = toPx({ re: 0, im: 0 }), P1 = toPx(z1), P2 = toPx(z2), PS = toPx(s), PC = toPx(cj);
      if (showConj) {
        const p = ease(clamp(t / 0.78, 0, 1));
        ghostFold.set(O, lerpPt(P1, PC, p));
      } else {
        vis(ghostFold.g, false);
        const pSlide = ease(clamp(t / 0.45, 0, 1));
        const pSum = ease(clamp((t - 0.45) / 0.37, 0, 1));
        ghost2.set(lerpPt(O, P1, pSlide), lerpPt(P2, PS, pSlide));
        ghost1.set(lerpPt(O, P2, pSlide), lerpPt(P1, PS, pSlide));
        paraFill.style.opacity = String(pSum);
        if (pSum > 0.02) arrSum.set(O, lerpPt(O, PS, pSum)); else vis(arrSum.g, false);
        vis(lS, pSum > 0.7);
      }
    }, update, 4200);

    bConj.addEventListener('click', () => { anim.stop(); showConj = !showConj; update(); });
    attachDrag(svg, h1, (pt) => { anim.stop(); z1 = clampZ(toMath(pt)); update(); });
    attachDrag(svg, h2, (pt) => { anim.stop(); z2 = clampZ(toMath(pt)); update(); });
    stage.appendChild(resetBar(L, () => { anim.stop(); z1 = { re: 3, im: 2 }; z2 = { re: 1, im: 3 }; showConj = false; update(); }, [anim.btn, bConj]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 3 — ផលគុណកុំផ្លិច — បង្វិល និងពង្រីក (Multiplication: Rotate & Scale)
     ===================================================================== */
  function mountMul(stage, api, L) {
    let z1 = { re: 2, im: 1 }, z2 = { re: 0, im: 1 };
    const svg = argandSvg(stage, L.aria);
    const arc1 = el('path', { fill: 'none', stroke: BLUE, 'stroke-width': 1.8 }, svg);
    const arc2 = el('path', { fill: 'none', stroke: GREEN, 'stroke-width': 1.8 }, svg);
    const arcP = el('path', { fill: 'none', stroke: ORANGE, 'stroke-width': 2.2 }, svg);
    const arr1 = makeArrow(svg, BLUE, 2.8);
    const arr2 = makeArrow(svg, GREEN, 2.8);
    const arrP = makeArrow(svg, ORANGE, 3.2);
    const arrGhost = makeArrow(svg, PURP, 2.8, '5 3'); vis(arrGhost.g, false);
    const l1 = lbl(svg, 'z₁', { fill: BLUE }), l2 = lbl(svg, 'z₂', { fill: GREEN }), lP = lbl(svg, 'z₁·z₂', { fill: ORANGE });
    const h1 = makeHandle(svg, 'z1'), h2 = makeHandle(svg, 'z2');
    h1.setAttribute('fill', BLUE); h2.setAttribute('fill', GREEN);

    const bMulI = document.createElement('button');
    bMulI.type = 'button'; bMulI.className = 'cp-muli-btn';
    bMulI.textContent = L.mulI || '× i (+90°)';

    function update() {
      const prod = cMul(z1, z2);
      const r1 = cMod(z1), r2 = cMod(z2), rp = cMod(prod);
      const a1 = cArgDeg(z1), a2 = cArgDeg(z2), ap = cArgDeg(prod);
      const O = toPx({ re: 0, im: 0 }), P1 = toPx(z1), P2 = toPx(z2), PP = toPx(prod);
      arr1.set(O, P1); arr2.set(O, P2); arrP.set(O, PP); vis(arrGhost.g, false);
      setPt(h1, P1); setPt(h2, P2);
      setAngleArc(arc1, 20, a1); setAngleArc(arc2, 28, a2); setAngleArc(arcP, 36, ap);
      place(l1, P1.x + (z1.re >= 0 ? 14 : -14), P1.y - 10);
      place(l2, P2.x + (z2.re >= 0 ? 14 : -14), P2.y - 10);
      vis(lP, rp > 0.15); place(lP, PP.x + (prod.re >= 0 ? 22 : -22), PP.y + (prod.im >= 0 ? -10 : 14));
      api.emit('m3_', {
        z1: mv(`z_1 = ${cTex(z1)}`, `z₁ = ${cPlain(z1)}`),
        z2: mv(`z_2 = ${cTex(z2)}`, `z₂ = ${cPlain(z2)}`),
        prod: mv(`z_1 \\cdot z_2 = ${cTex(prod)}`, `z₁·z₂ = ${cPlain(prod)}`),
        mod: mv(`|z_1 z_2| = r_1 r_2 = ${fm2(r1)} \\times ${fm2(r2)} = ${fm2(rp)}`, `|z₁z₂| = ${fm2(rp)}`),
        arg: mv(`\\arg(z_1 z_2) = ${fm2(a1)}^{\\circ} + ${fm2(a2)}^{\\circ} \\equiv ${fm2(ap)}^{\\circ}`, `arg = ${fm2(ap)}°`)
      }, { pRe: prod.re, pIm: prod.im, r1, r2, rp, a1, a2, ap });
    }

    const anim = makeAnim(L, (t) => {
      const r1 = cMod(z1), r2 = cMod(z2), a1 = cArgDeg(z1), a2 = cArgDeg(z2);
      const pRot = ease(clamp(t / 0.45, 0, 1));
      const pScl = ease(clamp((t - 0.45) / 0.40, 0, 1));
      const curA = a1 + a2 * pRot;
      const curR = lerp(r1, r1 * r2, pScl);
      const curZ = { re: curR * Math.cos(curA * D), im: curR * Math.sin(curA * D) };
      arrGhost.set(toPx({ re: 0, im: 0 }), toPx(curZ));
    }, update, 4400);

    bMulI.addEventListener('click', () => { anim.stop(); z2 = { re: 0, im: 1 }; update(); });
    attachDrag(svg, h1, (pt) => { anim.stop(); z1 = clampZ(toMath(pt)); update(); });
    attachDrag(svg, h2, (pt) => { anim.stop(); z2 = clampZ(toMath(pt)); update(); });
    stage.appendChild(resetBar(L, () => { anim.stop(); z1 = { re: 2, im: 1 }; z2 = { re: 0, im: 1 }; update(); }, [anim.btn, bMulI]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 4 — ឫសទី n នៃឯកតា (De Moivre & n-th Roots of Unity)
     ===================================================================== */
  function mountRoots(stage, api, L) {
    let n = 6, activeK = 0;
    const R = 104;
    const svg = argandSvg(stage, L.aria, true);
    el('circle', { cx: OX, cy: OY, r: R, fill: 'rgba(37,99,235,0.05)', stroke: '#94a3b8', 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, svg);
    text('1', { x: OX + R + 9, y: OY + 13, 'font-size': 10.5, fill: SLATE, 'text-anchor': 'start' }, svg);
    text('i', { x: OX + 8, y: OY - R - 4, 'font-size': 11, fill: SLATE, 'text-anchor': 'start' }, svg);
    const poly = el('polygon', { fill: 'rgba(37,99,235,0.12)', stroke: BLUE, 'stroke-width': 2 }, svg);
    const spokesG = el('g', {}, svg);
    const activeArc = el('path', { fill: 'none', stroke: PURP, 'stroke-width': 2.6 }, svg);
    const activeArr = makeArrow(svg, RED, 3);
    const dotsG = el('g', {}, svg);

    const slWrap = document.createElement('div'); slWrap.className = 'sliders';
    const slRow = document.createElement('label'); slRow.className = 'slider-row';
    const slNm = document.createElement('span'); slNm.className = 'sl-name'; slNm.textContent = L.rootN || 'Order n';
    const slInp = document.createElement('input'); slInp.type = 'range'; slInp.min = '2'; slInp.max = '8'; slInp.step = '1'; slInp.value = String(n);
    slInp.setAttribute('aria-label', L.rootN || 'Order n');
    const slOut = document.createElement('output'); slOut.className = 'sl-out';
    slRow.append(slNm, slInp, slOut); slWrap.appendChild(slRow);

    function update() {
      const roots = rootsOfUnity(n);
      activeK = ((activeK % n) + n) % n;
      slInp.value = String(n); slOut.textContent = String(n);
      const pts = roots.map((rt) => ({ x: OX + rt.re * R, y: OY - rt.im * R }));
      poly.setAttribute('points', pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
      spokesG.innerHTML = ''; dotsG.innerHTML = '';
      pts.forEach((p, k) => {
        line(spokesG, '#cbd5e1', 1.2, { x1: OX, y1: OY, x2: p.x.toFixed(1), y2: p.y.toFixed(1), 'stroke-dasharray': '3 3' });
        const isAct = k === activeK;
        el('circle', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: isAct ? 6 : 4, fill: isAct ? RED : BLUE, stroke: '#fff', 'stroke-width': 1.5 }, dotsG);
        const lx = OX + roots[k].re * (R + 17), ly = OY - roots[k].im * (R + 17);
        const lb = lbl(dotsG, `z${k}`, { fill: isAct ? RED : BLUE, 'font-size': isAct ? 12.5 : 11 });
        place(lb, lx, ly);
      });
      const act = roots[activeK];
      activeArr.set({ x: OX, y: OY }, pts[activeK]);
      setAngleArc(activeArc, 30, act.deg);
      const angTex = fracPiTex(activeK, n), angPlain = fracPiPlain(activeK, n);
      api.emit('m4_', {
        eq: mv(`z^{${n}} = 1`, `z^${n} = 1`),
        n: mv(`n = ${n}`, `n = ${n}`),
        zk: mv(`z_{${activeK}} = e^{i\\,${angTex}} = ${cTex(act)}`, `z_${activeK} = ${cPlain(act)}`),
        ang: mv(`\\theta_{${activeK}} = ${angTex} = ${fm2(act.deg)}^{\\circ}`, `θ_${activeK} = ${angPlain} = ${fm2(act.deg)}°`)
      }, { n, k: activeK, deg: act.deg });
    }

    const anim = makeAnim(L, (t) => {
      const k = Math.min(n - 1, Math.floor(t * n));
      if (k !== activeK) { activeK = k; update(); }
    }, () => { activeK = 0; update(); }, 5200);

    slInp.addEventListener('input', () => {
      const nv = +slInp.value;
      anim.stop();
      n = clamp(Math.round(nv), 2, 8);
      activeK = 0;
      update();
    });
    stage.append(slWrap, resetBar(L, () => { anim.stop(); n = 6; activeK = 0; update(); }, [anim.btn]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 5 — លំហាត់អនុវត្ត (Interactive Complex Plane Quiz — 2-Stage Reveal)
     ===================================================================== */
  const QUIZ_BANK = [
    { kind: 'mod', z1: { re: 3, im: 4 } },
    { kind: 'mod', z1: { re: -3, im: 4 } },
    { kind: 'mod', z1: { re: 2, im: -2 } },
    { kind: 'arg', z1: { re: 2, im: 2 } },    // 45°
    { kind: 'arg', z1: { re: -2, im: 2 } },   // 135°
    { kind: 'arg', z1: { re: 0, im: 3 } },    // 90°
    { kind: 'conj', z1: { re: 3, im: -2 } },
    { kind: 'conj', z1: { re: -4, im: 3 } },
    { kind: 'mul', z1: { re: 2, im: 1 }, z2: { re: 0, im: 1 } },
    { kind: 'mul', z1: { re: 2, im: 1 }, z2: { re: 1, im: 2 } }
  ];

  function mountQuiz(stage, api, L) {
    let filter = 'rand', idx = 0, revealStage = 0;
    const svg = argandSvg(stage, L.aria);
    const arr1 = makeArrow(svg, BLUE, 3);
    const arr2 = makeArrow(svg, GREEN, 2.8);
    const arrAns = makeArrow(svg, ORANGE, 3.2, '6 3');
    const l1 = lbl(svg, 'z', { fill: BLUE }), l2 = lbl(svg, 'z₂', { fill: GREEN }), lA = lbl(svg, '', { fill: ORANGE });

    const bar = document.createElement('div'); bar.className = 'fig-controls ci-bar cpq-bar';
    const fBtns = [
      ['rand', L.qRand || 'Random'],
      ['mod', '|z|'],
      ['arg', 'arg(z)'],
      ['conj', 'z̄'],
      ['mul', 'z₁ · z₂']
    ].map(([k, txt]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cpq-type-btn'; b.dataset.kind = k; b.textContent = txt;
      b.addEventListener('click', () => { filter = k; pickNew(true); });
      bar.appendChild(b); return b;
    });
    const bNew = document.createElement('button'); bNew.type = 'button'; bNew.className = 'cpq-new ci-primary'; bNew.textContent = L.qNew || 'New Problem';
    const bHint = document.createElement('button'); bHint.type = 'button'; bHint.className = 'cpq-hint-btn'; bHint.textContent = L.qHint || '1. Show Hint';
    const bRev = document.createElement('button'); bRev.type = 'button'; bRev.className = 'cpq-reveal-btn ci-reveal'; bRev.textContent = L.qReveal || '2. Reveal Answer';
    const bRes = document.createElement('button'); bRes.type = 'button'; bRes.className = 'btn-reset'; bRes.textContent = L.reset || 'Reset';
    bar.append(bNew, bHint, bRev, bRes);

    const card = document.createElement('div'); card.className = 'tq-card cpq-card';
    const head = document.createElement('div'); head.className = 'tq-head';
    const promptEl = document.createElement('div'); promptEl.className = 'tq-angle cpq-prompt';
    const badgeEl = document.createElement('span'); badgeEl.className = 'tq-stage-badge';
    head.append(promptEl, badgeEl);
    const hintEl = document.createElement('div'); hintEl.className = 'tq-hint cpq-hint'; hintEl.hidden = true;
    const ansBox = document.createElement('div'); ansBox.className = 'tq-cell cpq-ans';
    const ansFn = document.createElement('div'); ansFn.className = 'tq-fn';
    const ansVal = document.createElement('div'); ansVal.className = 'tq-val cpq-val';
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
      const prob = QUIZ_BANK[idx], z1 = prob.z1, z2 = prob.z2;
      const O = toPx({ re: 0, im: 0 }), P1 = toPx(z1);
      arr1.set(O, P1); l1.textContent = z2 ? 'z₁' : 'z'; place(l1, P1.x + (z1.re >= 0 ? 14 : -14), P1.y - 10);
      if (z2) {
        const P2 = toPx(z2); arr2.set(O, P2); vis(l2, true); place(l2, P2.x + (z2.re >= 0 ? 14 : -14), P2.y - 10);
      } else { vis(arr2.g, false); vis(l2, false); }

      if (revealStage === 2 && (prob.kind === 'conj' || prob.kind === 'mul')) {
        const res = prob.kind === 'conj' ? cConj(z1) : cMul(z1, z2);
        const PA = toPx(res);
        arrAns.set(O, PA); vis(lA, true); lA.textContent = prob.kind === 'conj' ? 'z̄' : 'z₁·z₂';
        place(lA, PA.x + (res.re >= 0 ? 18 : -18), PA.y + (res.im >= 0 ? -10 : 14));
      } else { vis(arrAns.g, false); vis(lA, false); }

      fBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === filter)));
      bHint.setAttribute('aria-pressed', String(revealStage >= 1));
      bRev.setAttribute('aria-pressed', String(revealStage >= 2));

      let typeLbl, qTex, hTex, aTex, aPlain;
      if (prob.kind === 'mod') {
        typeLbl = L.qFindMod || 'Find |z|';
        qTex = `z = ${cTex(z1)},\\ |z| =\\ ?`;
        hTex = `|a + bi| = \\sqrt{a^2 + b^2} = \\sqrt{(${texNum(z1.re)})^2 + (${texNum(z1.im)})^2}`;
        aTex = `|z| = ${modTex(z1)}`;
        aPlain = `|z| = ${fm2(cMod(z1))}`;
      } else if (prob.kind === 'arg') {
        const deg = cArgDeg(z1);
        typeLbl = L.qFindArg || 'Find arg(z)';
        qTex = `z = ${cTex(z1)},\\ \\arg(z) =\\ ?`;
        hTex = `a = ${texNum(z1.re)},\\ b = ${texNum(z1.im)},\\ \\tan\\theta = \\frac{b}{a}`;
        aTex = `\\arg(z) = ${fm2(deg)}^{\\circ}`;
        aPlain = `${fm2(deg)}°`;
      } else if (prob.kind === 'conj') {
        const cj = cConj(z1);
        typeLbl = L.qFindConj || 'Find conjugate z̄';
        qTex = `z = ${cTex(z1)},\\ \\overline{z} =\\ ?`;
        hTex = `\\overline{a + bi} = a - bi`;
        aTex = `\\overline{z} = ${cTex(cj)}`;
        aPlain = cPlain(cj);
      } else {
        const pr = cMul(z1, z2);
        typeLbl = L.qFindMul || 'Find z₁ · z₂';
        qTex = `(${cTex(z1)})(${cTex(z2)}) =\\ ?`;
        hTex = `(a+bi)(c+di) = (ac - bd) + (ad + bc)i`;
        aTex = `z_1 \\cdot z_2 = ${cTex(pr)}`;
        aPlain = cPlain(pr);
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
        given: revealStage >= 1 ? mv(qTex, typeLbl) : '?',
        ans: revealStage === 2 ? mv(aTex, aPlain) : '?'
      }, { kind: prob.kind, idx, stage: revealStage });
    }

    stage.append(bar, card);
    update();
  }

  const ID = 'complex-plane-g12';
  Construct2D.register(ID, withModes([mountPolar, mountAddConj, mountMul, mountRoots, mountQuiz]));
  window.ComplexPlaneG12 = { cAdd, cMul, cConj, cMod, cArgDeg, rootsOfUnity, QUIZ_BANK };

  /* ---------- តារាងតម្លៃផ្ទាល់ (KM/EN) ---------- */
  const SPEC = [
    ['m1_z', 'ចំនួនកុំផ្លិច $z = a + bi$', 'Complex number $z = a + bi$'],
    ['m1_mod', 'ម៉ូឌុល $r = |z|$', 'Modulus $r = |z|$'],
    ['m1_arg', 'អាគុយម៉ង់ $\\theta = \\arg(z)$', 'Argument $\\theta = \\arg(z)$'],
    ['m1_polar', 'ទម្រង់ត្រីកោណមាត្រ', 'Polar form'],
    ['m2_z1', 'ចំនួន $z_1$', 'Number $z_1$'],
    ['m2_z2', 'ចំនួន $z_2$', 'Number $z_2$'],
    ['m2_sum', 'ផលបូក $z_1 + z_2$', 'Sum $z_1 + z_2$'],
    ['m2_conj', 'កុំផ្លិចឆ្លាស់ $\\overline{z_1}$', 'Conjugate $\\overline{z_1}$'],
    ['m3_z1', 'ចំនួន $z_1$', 'Number $z_1$'],
    ['m3_z2', 'ចំនួន $z_2$', 'Number $z_2$'],
    ['m3_prod', 'ផលគុណ $z_1 \\cdot z_2$', 'Product $z_1 \\cdot z_2$'],
    ['m3_mod', 'ម៉ូឌុល $|z_1 z_2| = r_1 r_2$', 'Modulus $|z_1 z_2| = r_1 r_2$'],
    ['m3_arg', 'អាគុយម៉ង់ $\\arg(z_1 z_2)$', 'Argument $\\arg(z_1 z_2)$'],
    ['m4_eq', 'សមីការឫសឯកតា', 'Roots equation'],
    ['m4_n', 'លំដាប់ឫស $n$', 'Order $n$'],
    ['m4_zk', 'ឫស $z_k = e^{i\\frac{2\\pi k}{n}}$', 'Root $z_k = e^{i\\frac{2\\pi k}{n}}$'],
    ['m4_ang', 'មុំ $\\theta_k = \\frac{2\\pi k}{n}$', 'Angle $\\theta_k = \\frac{2\\pi k}{n}$'],
    ['m5_type', 'ប្រភេទលំហាត់', 'Problem type'],
    ['m5_given', 'បម្រាប់', 'Given'],
    ['m5_ans', 'ចម្លើយ', 'Answer']
  ];
  const rowsOf = (lang) => SPEC.map(([key, km, en]) => ({ key, label: lang === 'km' ? km : en }));

  /* ---------- ភាសាខ្មែរ ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [ID]: 'ប្លង់កុំផ្លិច៖ ទម្រង់ពិជគណិត ត្រីកោណមាត្រ ផលបូក កុំផ្លិចឆ្លាស់ ផលគុណ ឫសទី n នៃឯកតា និងលំហាត់អនុវត្ត' },
    figToggle: {
      [ID]: {
        modes: [
          '១. ទម្រង់ពិជគណិត និងត្រីកោណមាត្រ',
          '២. ផលបូក និងកុំផ្លិចឆ្លាស់',
          '៣. ផលគុណកុំផ្លិច (បង្វិល-ពង្រីក)',
          '៤. ឫសទី n នៃឯកតា',
          '៥. លំហាត់អនុវត្ត (Quiz)'
        ],
        modeLabel: 'ជ្រើសរបៀបរៀន', prevMode: 'របៀបមុន', nextMode: 'របៀបបន្ទាប់',
        animPlay: '▶ លេងចលនា', animPause: '⏸ ផ្អាក',
        showConj: 'បង្ហាញកុំផ្លិចឆ្លាស់ z̄₁', mulI: '× i (+90°)', rootN: 'លំដាប់ឫស n',
        qRand: 'ចៃដន្យ', qNew: 'បង្កើតលំហាត់ថ្មី', qHint: '១. មើលតម្រុយ', qReveal: '២. បង្ហាញចម្លើយ',
        qHidden: 'លាក់ចម្លើយ', qHintTitle: 'បង្ហាញតម្រុយ', qShown: 'បង្ហាញចម្លើយ',
        qFormula: 'រូបមន្ត', qAnswerLbl: 'ចម្លើយ',
        qFindMod: 'រកម៉ូឌុល', qFindArg: 'រកអាគុយម៉ង់', qFindConj: 'រកកុំផ្លិចឆ្លាស់', qFindMul: 'រកផលគុណ'
      }
    },
    quiz: {
      [ID]: {
        q: 'ក្នុងប្លង់កុំផ្លិច តើការគុណចំនួនកុំផ្លិច $z$ នឹងឯកតានិម្មិត $i$ ត្រូវនឹងបំលែងធរណីមាត្រណា?',
        options: ['បង្វិលជុំវិញគល់ $O$ មុំ $+90^{\\circ}$', 'ឆ្លុះធៀបអ័ក្សពិត $\\mathrm{Re}$', 'បម្លាស់ទីតាមវ៉ិចទ័រ $(0, 1)$'],
        answer: 0,
        explain: 'ព្រោះ $|i| = 1$ និង $\\arg(i) = 90^{\\circ}$ ដូច្នេះ $i \\cdot z$ បង្វិល $z$ ដោយមុំ $+90^{\\circ}$ ច្រាសទ្រនិចនាឡិកា។'
      }
    }
  });

  GeoLab.registerLesson({
    id: ID, section: '2d', category: 'transformations', grade: { from: 12, to: 12 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ១ ទាញ $z$ ទៅ $3 + 4i$ ដើម្បីផ្ទៀងផ្ទាត់ម៉ូឌុល $|z| = 5$' }, test: (r) => r.mode === 1 && r.re === 3 && r.im === 4 },
      { text: { km: 'ក្នុងរបៀប ២ បើកប៊ូតុង «បង្ហាញកុំផ្លិចឆ្លាស់» ដើម្បីសង្កេត $\\overline{z_1}$ ឆ្លុះធៀបអ័ក្សពិត' }, test: (r) => r.mode === 2 && r.showConj === true },
      { text: { km: 'ក្នុងរបៀប ៤ កំណត់ $n = 8$ ដើម្បីមើលឫសទី ៨ នៃឯកតាបង្កើតជាអដ្ឋកោណនិយ័ត' }, test: (r) => r.mode === 4 && r.n === 8 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញចំណុច $z, z_1, z_2$ លើប្លង់កុំផ្លិច ឬអូសស្លាយឌើរ $n$ និងចុច ▶ លេងចលនា ដើម្បីសង្កេតភ្លាមៗ',
        rows: rowsOf('km')
      }
    },
    text: {
      km: {
        title: 'ប្លង់កុំផ្លិច (ថ្នាក់ទី ១២)',
        intro: 'ចំនួនកុំផ្លិច $z = a + bi$ តំណាងដោយចំណុច $M(a, b)$ លើប្លង់កុំផ្លិច (ប្លង់អាកង់) ដែលមានអ័ក្សពិត $\\mathrm{Re}$ និងអ័ក្សនិម្មិត $\\mathrm{Im}$។ មេរៀននេះបង្ហាញទម្រង់ត្រីកោណមាត្រ ផលបូក កុំផ្លិចឆ្លាស់ ផលគុណ (បង្វិល-ពង្រីក) និងឫសទី $n$ នៃឯកតាដោយផ្ទាល់។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១៖ អូស $M(z)$ ដើម្បីមើលម៉ូឌុល $r = |z| = \\sqrt{a^2 + b^2}$ អាគុយម៉ង់ $\\theta$ និងទម្រង់ត្រីកោណមាត្រ $z = r(\\cos\\theta + i\\sin\\theta)$។',
          'របៀប ២៖ អូស $z_1, z_2$ ដើម្បីផ្ទៀងផ្ទាត់ផលបូកតាមវិធានប្រលេឡូក្រាម និងចុចបង្ហាញកុំផ្លិចឆ្លាស់ $\\overline{z_1} = a - bi$ (ឆ្លុះធៀបអ័ក្សពិត)។',
          'របៀប ៣៖ អូស $z_1, z_2$ រួចចុច «▶ លេងចលនា» ដើម្បីមើល $z_1 \\cdot z_2$ បង្វិល $z_1$ ដោយមុំ $\\theta_2$ និងពង្រីកតាម $r_2$ (ជាពិសេស $\\times i$ បង្វិល $90^{\\circ}$)។',
          'របៀប ៤៖ អូសស្លាយឌើរ $n \\in [2, 8]$ ដើម្បីមើលឫសទី $n$ នៃឯកតា $z_k = e^{i\\frac{2\\pi k}{n}}$ បង្កើតជាពហុកោណនិយ័តលើរង្វង់ឯកតា។',
          'របៀប ៥៖ ដោះស្រាយលំហាត់ចៃដន្យលើប្លង់កុំផ្លិច រួចបើកតម្រុយ និងចម្លើយ KaTeX តាម ២ ដំណាក់កាល។'
        ],
        property: 'លក្ខណៈសំខាន់៖ ចំពោះផលគុណកុំផ្លិច $|z_1 z_2| = |z_1||z_2|$ និង $\\arg(z_1 z_2) \\equiv \\arg(z_1) + \\arg(z_2) \\pmod{360^{\\circ}}$។',
        facts: [
          ['ម៉ូឌុល $|z|$', '$r = |a + bi| = \\sqrt{a^2 + b^2}$'],
          ['ទម្រង់ត្រីកោណមាត្រ', '$z = r(\\cos\\theta + i\\sin\\theta) = re^{i\\theta}$'],
          ['រូបមន្តដឺម័រ (De Moivre)', '$(\\cos\\theta + i\\sin\\theta)^n = \\cos(n\\theta) + i\\sin(n\\theta)$'],
          ['ឫសទី $n$ នៃឯកតា', '$z_k = e^{i\\frac{2\\pi k}{n}}$ ($k = 0, 1, \\dots, n-1$)']
        ],
        summary: [
          'កុំផ្លិចឆ្លាស់ $\\overline{z} = a - bi$ ជាចំណុចឆ្លុះនៃ $z$ ធៀបនឹងអ័ក្សពិត $\\mathrm{Re}$ ហើយ $z\\overline{z} = |z|^2$។',
          'ផលបូក $z_1 + z_2$ ត្រូវនឹងផលបូកវ៉ិចទ័រតាមវិធានប្រលេឡូក្រាម។',
          'ផលគុណ $z_1 z_2$ បង្វិល $z_1$ ដោយមុំ $\\arg(z_2)$ និងពង្រីកប្រវែងតាម $|z_2|$ ដង។',
          'ឫសទី $n$ នៃឯកតាទាំង $n$ ចែករង្វង់ឯកតាជា $n$ ធ្នូស្មើគ្នា បង្កើតជាពហុកោណនិយ័ត $n$ ជ្រុង។'
        ],
        realLife: 'ប្លង់កុំផ្លិច និងរូបមន្តអយល័រ $e^{i\\theta}$ ប្រើប្រាស់ក្នុងវិស្វកម្មអគ្គិសនី (សៀគ្វីចរន្តឆ្លាស់ AC) ការវិភាគសញ្ញាសំឡេង-រូបភាព (Fourier Transform) និងរូបវិទ្យាកង់ទិច។'
      }
    }
  });

  /* ---------- English (EN) — 0 Khmer characters ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [ID]: 'Complex plane: algebraic and polar form, addition, conjugate, multiplication, n-th roots of unity and practice quiz' },
    figToggle: {
      [ID]: {
        modes: [
          '1. Algebraic & Polar Form',
          '2. Addition & Conjugate',
          '3. Multiplication (Rotate & Scale)',
          '4. n-th Roots of Unity',
          '5. Interactive Quiz'
        ],
        modeLabel: 'Select mode', prevMode: 'Previous mode', nextMode: 'Next mode',
        animPlay: '▶ Play animation', animPause: '⏸ Pause',
        showConj: 'Show conjugate z̄₁', mulI: '× i (+90°)', rootN: 'Order n',
        qRand: 'Random', qNew: 'New Problem', qHint: '1. Show Hint', qReveal: '2. Reveal Answer',
        qHidden: 'Answer hidden', qHintTitle: 'Hint shown', qShown: 'Solution revealed',
        qFormula: 'Formula', qAnswerLbl: 'Answer',
        qFindMod: 'Find modulus', qFindArg: 'Find argument', qFindConj: 'Find conjugate', qFindMul: 'Find product'
      }
    },
    quiz: {
      [ID]: {
        q: 'In the complex plane, multiplying a complex number $z$ by the imaginary unit $i$ corresponds to which geometric transformation?',
        options: ['Rotation about the origin $O$ by $+90^{\\circ}$', 'Reflection across the Real axis $\\mathrm{Re}$', 'Translation by vector $(0, 1)$'],
        answer: 0,
        explain: 'Since $|i| = 1$ and $\\arg(i) = 90^{\\circ}$, multiplying $z$ by $i$ rotates $z$ counterclockwise by $90^{\\circ}$.'
      }
    }
  });

  GeoLab.extendLesson('en', ID, {
    challenges: [
      'In Mode 1 drag $z$ to $3 + 4i$ to verify that its modulus is $|z| = 5$',
      'In Mode 2 toggle “Show conjugate z̄₁” to observe $\\overline{z_1}$ reflected across the Real axis',
      'In Mode 4 set $n = 8$ to see the 8th roots of unity form a regular octagon'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag $z, z_1, z_2$ on the Argand plane or slide $n$, and press ▶ Play animation to watch live',
      rows: rowsOf('en')
    },
    text: {
      title: 'Complex Plane (Grade 12)',
      intro: 'Every complex number $z = a + bi$ corresponds to a point $M(a, b)$ on the Argand plane with Real axis $\\mathrm{Re}$ and Imaginary axis $\\mathrm{Im}$. Explore polar form, addition, conjugates, rotation-scaling multiplication, and $n$-th roots of unity interactively.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1: drag $M(z)$ to inspect modulus $r = |z| = \\sqrt{a^2 + b^2}$, argument $\\theta$, and polar form $z = r(\\cos\\theta + i\\sin\\theta)$.',
        'Mode 2: drag $z_1, z_2$ to see parallelogram addition and toggle the conjugate $\\overline{z_1} = a - bi$ (reflection across $\\mathrm{Re}$).',
        'Mode 3: drag $z_1, z_2$ and press “▶ Play animation” to watch $z_1 \\cdot z_2$ rotate $z_1$ by $\\theta_2$ and scale by $r_2$ (try $\\times i$ for $+90^{\\circ}$).',
        'Mode 4: slide $n \\in [2, 8]$ to plot all $n$-th roots of unity $z_k = e^{i\\frac{2\\pi k}{n}}$ forming a regular $n$-gon on the unit circle.',
        'Mode 5: practice random Argand-plane problems with 2-stage reveal (formula hint then exact KaTeX solution).'
      ],
      property: 'Key property: for complex multiplication, $|z_1 z_2| = |z_1||z_2|$ and $\\arg(z_1 z_2) \\equiv \\arg(z_1) + \\arg(z_2) \\pmod{360^{\\circ}}$.',
      facts: [
        ['Modulus $|z|$', '$r = |a + bi| = \\sqrt{a^2 + b^2}$'],
        ['Polar & Euler form', '$z = r(\\cos\\theta + i\\sin\\theta) = re^{i\\theta}$'],
        ["De Moivre's theorem", '$(\\cos\\theta + i\\sin\\theta)^n = \\cos(n\\theta) + i\\sin(n\\theta)$'],
        ['$n$-th roots of unity', '$z_k = e^{i\\frac{2\\pi k}{n}}$ ($k = 0, 1, \\dots, n-1$)']
      ],
      summary: [
        'The conjugate $\\overline{z} = a - bi$ is the reflection of $z$ across the Real axis, with $z\\overline{z} = |z|^2$.',
        'Complex addition $z_1 + z_2$ follows the parallelogram rule of vector addition.',
        'Multiplying $z_1$ by $z_2$ rotates $z_1$ by $\\arg(z_2)$ and scales its length by $|z_2|$.',
        'The $n$-th roots of unity divide the unit circle into $n$ equal arcs, forming a regular $n$-gon.'
      ],
      realLife: 'The complex plane and Euler’s formula $e^{i\\theta}$ underpin AC electrical engineering, audio/image signal processing (Fourier transforms), and quantum mechanics.'
    }
  });
})();
