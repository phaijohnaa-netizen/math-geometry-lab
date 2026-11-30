/* មេរៀនថ្នាក់ទី ១១–១២ — ក្រាបអនុគមន៍ (function-grapher-g12, Lesson #47)
   ៧ របៀបអន្តរកម្ម (Dropdown ១ ជួរ + ចលនា ▶ លេងចលនា / ⏸ ផ្អាក លើរបៀប ១–៦):
     ១) អនុគមន៍អិចស្ប៉ូណង់ស្យែល y = a·e^(bx) + c
     ២) អនុគមន៍លោការីតនេប៉ែ y = a·ln(bx + c) + d
     ៣) អនុគមន៍សនិទាន — ហូម៉ូក្រាហ្វិក y = (ax + b)/(cx + d)
     ៤) អនុគមន៍សនិទាន — អាស៊ីមតូតទ្រេត y = ax + b + c/(x - d)
     ៥) អនុគមន៍ពហុធា និងប្រភាគផ្សេងៗ (Cubic, Biquadratic, xe^-x, lnx/x, 1/(x²+1))
     ៦) សិក្សាអនុគមន៍បាក់ឌុប — Exp & Ln (Bac II Function Study + Shaded Integral Area)
     ៧) លំហាត់អនុវត្ត (Interactive Graph Quiz — 2-Stage Reveal)
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, attachDrag, makeHandle } = Construct2D.helpers;
  const BLUE = '#2563eb', GREEN = '#059669', RED = '#dc2626', ORANGE = '#ea580c', PURP = '#7c3aed', SLATE = '#64748b';
  const OX = 200, OY = 150, SC = 24;
  const pxX = (x) => OX + x * SC;
  const pxY = (y) => OY - y * SC;
  const toPx = (x, y) => ({ x: pxX(x), y: pxY(y) });
  const toMathX = (px) => (px - OX) / SC;
  const clean0 = (v) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 100) / 100);
  const fm2 = (v) => { const r = clean0(v); return r === 0 ? '0' : String(r); };
  const sNum = (v) => { const r = clean0(v); return r < 0 ? '−' + fm2(-r) : fm2(r); };
  const texNum = (v) => { const r = clean0(v); return r === 0 ? '0' : String(r); };
  const mathHtml = (tex, display) => (window.renderMathTex ? window.renderMathTex(tex, display) : String(tex));
  const mv = (tex, plain) => ({ tex, plain });

  /* ---------- មុខងារគណិតវិទ្យាសុទ្ធ (សម្រាប់តេស្ត) ---------- */
  const evalExp = (x, a, b, c) => a * Math.exp(b * x) + c;

  function evalLn(x, a, b, c, d) {
    const arg = b * x + c;
    if (arg <= 1e-9) return null;
    return a * Math.log(arg) + d;
  }

  function evalHomographic(x, a, b, c, d) {
    const den = c * x + d;
    if (Math.abs(den) < 1e-9) return null;
    return (a * x + b) / den;
  }

  function evalOblique(x, a, b, c, d) {
    const den = x - d;
    if (Math.abs(den) < 1e-9) return null;
    return a * x + b + c / den;
  }

  function homographicAsymptotes(a, b, c, d) {
    if (Math.abs(c) < 1e-9) return null;
    const va = clean0(-d / c), ha = clean0(a / c);
    return { va, ha, center: { x: va, y: ha } };
  }

  function obliqueAsymptotes(a, b, c, d) {
    const extrema = [];
    if (a * c > 1e-9) {
      const s = Math.sqrt(c / a);
      const x1 = d - s, x2 = d + s;
      extrema.push({ x: clean0(x1), y: clean0(evalOblique(x1, a, b, c, d)) });
      extrema.push({ x: clean0(x2), y: clean0(evalOblique(x2, a, b, c, d)) });
    }
    return { va: clean0(d), slope: clean0(a), intercept: clean0(b), extrema };
  }

  function linTex(a, b, v) {
    v = v || 'x';
    const A = clean0(a), B = clean0(b);
    if (A === 0) return texNum(B);
    const aStr = A === 1 ? v : A === -1 ? `-${v}` : `${texNum(A)}${v}`;
    if (B === 0) return aStr;
    return `${aStr} ${B < 0 ? '-' : '+'} ${texNum(Math.abs(B))}`;
  }
  const shiftConst = (c) => { const r = clean0(c); return r === 0 ? '' : (r < 0 ? ` - ${texNum(-r)}` : ` + ${texNum(r)}`); };

  /* ---------- helper គូរ SVG, ខ្សែកោងបំបែកដាច់ & UI ---------- */
  const line = (svg, stroke, w, extra) => el('line', Object.assign({ stroke, 'stroke-width': w || 2, 'stroke-linecap': 'round' }, extra || {}), svg);
  const lbl = (svg, str, extra) => text(str, Object.assign({ 'font-size': 12, 'font-style': 'normal', 'font-weight': 700, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 3.5, 'paint-order': 'stroke' }, extra || {}), svg);
  const setPt = (c, p) => { c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1)); };
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x.toFixed(1)); l.setAttribute('y1', p.y.toFixed(1)); l.setAttribute('x2', q.x.toFixed(1)); l.setAttribute('y2', q.y.toFixed(1)); };
  const place = (t, x, y) => { t.setAttribute('x', clamp(x, 18, W - 18)); t.setAttribute('y', clamp(y + 4, 14, HT - 6)); };
  const vis = (n, on) => { n.style.display = on ? '' : 'none'; };

  /** បង្កើត path SVG ដោយបំបែកដាច់ស្វ័យប្រវត្តិត្រង់អាស៊ីមតូតឈរ ឬក្រៅដែនកំណត់ (គ្មានបន្ទាត់លោត និងគ្មាន NaN) */
  function buildCurvePath(fn, vaX, xLo, xHi) {
    const lo = xLo == null ? -8.2 : xLo, hi = xHi == null ? 8.2 : xHi, N = 280;
    const step = (hi - lo) / N;
    let d = '', pen = false, prevX = null, prevY = null;
    for (let i = 0; i <= N; i++) {
      const x = lo + i * step;
      if (vaX != null && Math.abs(x - vaX) < 0.04) { pen = false; prevX = x; prevY = null; continue; }
      const y = fn(x);
      if (y === null || !Number.isFinite(y) || Math.abs(y) > 7.4) {
        pen = false; prevX = x; prevY = null; continue;
      }
      const crossedVa = vaX != null && prevX != null && ((prevX < vaX && x > vaX) || (prevX > vaX && x < vaX));
      const jumped = prevY != null && Math.abs(y - prevY) > 6.5;
      if (crossedVa || jumped) pen = false;
      const px = pxX(x), py = pxY(y);
      d += (pen ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1) + ' ';
      pen = true; prevX = x; prevY = y;
    }
    return d.trim();
  }

  function coordSvg(stage, aria) {
    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': aria || 'function-graph' });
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

  /** ស្លាយឌើរសុវត្ថិភាព: អានតម្លៃថ្មីមុនហៅ onChange ជានិច្ច */
  function makeSliders(stage, specs, onChange) {
    const wrap = document.createElement('div'); wrap.className = 'sliders';
    const vals = {}, inps = {}, outs = {};
    specs.forEach((sp) => {
      vals[sp.key] = sp.value;
      const row = document.createElement('label'); row.className = 'slider-row';
      const nm = document.createElement('span'); nm.className = 'sl-name'; nm.textContent = sp.label;
      const inp = document.createElement('input');
      inp.type = 'range'; inp.min = String(sp.min); inp.max = String(sp.max); inp.step = String(sp.step || 0.5); inp.value = String(sp.value);
      inp.setAttribute('aria-label', sp.label);
      const out = document.createElement('output'); out.className = 'sl-out'; out.textContent = sNum(sp.value);
      inp.addEventListener('input', () => {
        const nv = +inp.value;
        vals[sp.key] = nv; out.textContent = sNum(nv);
        onChange(Object.assign({}, vals), sp.key);
      });
      row.append(nm, inp, out); wrap.appendChild(row);
      inps[sp.key] = inp; outs[sp.key] = out;
    });
    stage.appendChild(wrap);
    return {
      el: wrap,
      set(k, v) { vals[k] = v; inps[k].value = String(v); outs[k].textContent = sNum(v); },
      config(k, min, max, step) {
        if (min != null) inps[k].min = String(min);
        if (max != null) inps[k].max = String(max);
        if (step != null) inps[k].step = String(step);
      },
      reset() { specs.forEach((sp) => this.set(sp.key, sp.value)); },
      values: () => Object.assign({}, vals)
    };
  }

  function resetBar(L, onReset, extraBtns) {
    const bar = document.createElement('div'); bar.className = 'fig-controls';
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
    sel.className = 'mode-select'; sel.setAttribute('aria-label', L.modeLabel || 'Select mode');
    labels.forEach((txt, i) => {
      const opt = document.createElement('option'); opt.value = String(i); opt.textContent = txt; sel.appendChild(opt);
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
    return { sw: wrap, set(i) { sel.selectedIndex = i; prev.disabled = i <= 0; next.disabled = i >= labels.length - 1; } };
  }

  function withModes(modes) {
    return function (container, hooks) {
      const L = hooks.labels || {};
      const names = L.modes || modes.map((m, i) => String(i + 1));
      let cur = -1, cleanup = null;
      const runCleanup = () => { const c = cleanup; cleanup = null; if (c) c(); };
      const stage = document.createElement('div'); stage.className = 'mode-stage';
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

  function makeAnim(L, onFrame, onStop, dur) {
    let playing = false, rafId = null, lastTs = 0, elapsed = 0;
    const DUR = dur || 5200;
    const sched = () => Construct2D.scheduler || { request: (fn) => requestAnimationFrame(fn), cancel: (id) => cancelAnimationFrame(id) };
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn-vec-play';
    const sync = () => {
      btn.setAttribute('aria-pressed', String(playing));
      btn.textContent = playing ? (L.animPause || '⏸ Pause') : (L.animPlay || '▶ Play animation');
    };
    function tick(ts) {
      if (!playing) return;
      const dt = lastTs ? Math.min(100, Math.max(0, ts - lastTs)) : 16;
      lastTs = ts; elapsed = (elapsed + dt) % DUR;
      onFrame(elapsed / DUR);
      rafId = sched().request(tick);
    }
    function start() {
      if (playing) return;
      playing = true; lastTs = 0; sync();
      onFrame(elapsed / DUR);
      rafId = sched().request(tick);
    }
    function pause() { if (rafId !== null) { sched().cancel(rafId); rafId = null; } playing = false; sync(); }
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

  /* =====================================================================
     Mode 1 — អនុគមន៍អិចស្ប៉ូណង់ស្យែល y = a·e^(bx) + c
     ===================================================================== */
  function mountExp(stage, api, L) {
    let a = 1, b = 1, c = 0, x0 = 0;
    const svg = coordSvg(stage, L.aria);
    const haLine = line(svg, ORANGE, 1.8, { 'stroke-dasharray': '6 4' });
    const tanLine = line(svg, GREEN, 1.8, { 'stroke-dasharray': '4 3' });
    const curve = el('path', { fill: 'none', stroke: BLUE, 'stroke-width': 2.8, 'stroke-linecap': 'round' }, svg);
    const yDot = el('circle', { r: 4, fill: RED, stroke: '#fff', 'stroke-width': 1.5 }, svg);
    const lHA = lbl(svg, '', { fill: ORANGE, 'font-size': 11.5 });
    const lY0 = lbl(svg, '', { fill: RED, 'font-size': 11 });
    const hT = makeHandle(svg, 'x0'); hT.setAttribute('fill', GREEN);

    const presets = [
      ['e^x', 1, 1, 0],
      ['e^{−x}', 1, -1, 0],
      ['2e^x − 1', 2, 1, -1]
    ].map(([txt, pa, pb, pc]) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'fg-exp-pre'; btn.textContent = txt.replace('{−x}', '⁻ˣ');
      btn.addEventListener('click', () => {
        anim.stop(); a = pa; b = pb; c = pc;
        sl.set('a', a); sl.set('b', b); sl.set('c', c); update();
      });
      return btn;
    });

    function update() {
      curve.setAttribute('d', buildCurvePath((x) => evalExp(x, a, b, c), null));
      setLine(haLine, toPx(-8, c), toPx(8, c));
      lHA.textContent = `y = ${sNum(c)}`; place(lHA, W - 36, pxY(c) - 10);
      const yInt = a + c;
      vis(yDot, Math.abs(yInt) <= 5.8); vis(lY0, Math.abs(yInt) <= 5.8);
      if (Math.abs(yInt) <= 5.8) {
        setPt(yDot, toPx(0, yInt)); lY0.textContent = `(0, ${sNum(yInt)})`; place(lY0, OX + 28, pxY(yInt) - 8);
      }
      const y0 = evalExp(x0, a, b, c), slope = a * b * Math.exp(b * x0);
      const showT = Number.isFinite(y0) && Math.abs(y0) <= 5.8;
      vis(hT, showT); vis(tanLine, showT);
      if (showT) {
        setPt(hT, toPx(x0, y0));
        setLine(tanLine, toPx(x0 - 2.2, y0 - slope * 2.2), toPx(x0 + 2.2, y0 + slope * 2.2));
      }
      const bStr = b === 1 ? 'x' : b === -1 ? '-x' : `${texNum(b)}x`;
      const aStr = a === 1 ? '' : a === -1 ? '-' : `${texNum(a)}`;
      const eqTex = `y = ${aStr}e^{${bStr}}${shiftConst(c)}`;
      api.emit('m1_', {
        eq: mv(eqTex, `y = ${sNum(a)}e^(${sNum(b)}x) + ${sNum(c)}`),
        ha: mv(`y = ${texNum(c)}`, `y = ${sNum(c)}`),
        yint: mv(`(0,\\ ${texNum(yInt)})`, `(0, ${sNum(yInt)})`),
        tan: mv(`x_0 = ${texNum(x0)},\\ f'(x_0) = ${fm2(slope)}`, `x₀=${sNum(x0)}, f'=${fm2(slope)}`)
      }, { a, b, c, x0, slope });
    }

    const anim = makeAnim(L, (t) => {
      const w = t < 0.5 ? ease(t * 2) : ease((1 - t) * 2);
      b = clean0(lerp(-1.5, 1.5, w));
      if (Math.abs(b) < 0.15) b = b < 0 ? -0.2 : 0.2;
      sl.set('b', b); update();
    }, () => { b = Math.round(b * 2) / 2 || 0.5; sl.set('b', b); update(); }, 5200);

    const sl = makeSliders(stage, [
      { key: 'a', min: -3, max: 3, step: 0.5, value: 1, label: 'a' },
      { key: 'b', min: -2, max: 2, step: 0.5, value: 1, label: 'b' },
      { key: 'c', min: -3, max: 3, step: 0.5, value: 0, label: 'c' }
    ], (v) => {
      anim.stop();
      a = v.a === 0 ? 0.5 : v.a; b = v.b === 0 ? 0.5 : v.b; c = v.c;
      sl.set('a', a); sl.set('b', b); update();
    });
    attachDrag(svg, hT, (pt) => { anim.stop(); x0 = clamp(Math.round(toMathX(pt.x) * 2) / 2, -4, 4); update(); });
    stage.appendChild(resetBar(L, () => {
      anim.stop(); a = 1; b = 1; c = 0; x0 = 0; sl.reset(); update();
    }, [anim.btn, ...presets]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 2 — អនុគមន៍លោការីតនេប៉ែ y = a·ln(bx + c) + d
     ===================================================================== */
  function mountLn(stage, api, L) {
    let a = 1, b = 1, c = 0, d = 0, showInv = false;
    const svg = coordSvg(stage, L.aria);
    const domShade = el('rect', { y: 0, height: HT, fill: 'rgba(148,163,184,0.14)' }, svg);
    const mirror = line(svg, '#94a3b8', 1.4, { 'stroke-dasharray': '4 4' });
    const expInv = el('path', { fill: 'none', stroke: PURP, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);
    const vaLine = line(svg, ORANGE, 1.8, { 'stroke-dasharray': '6 4' });
    const curve = el('path', { fill: 'none', stroke: BLUE, 'stroke-width': 2.8, 'stroke-linecap': 'round' }, svg);
    const xDot = el('circle', { r: 4, fill: RED, stroke: '#fff', 'stroke-width': 1.5 }, svg);
    const lVA = lbl(svg, '', { fill: ORANGE, 'font-size': 11.5 });
    const lInv = lbl(svg, 'y = eˣ', { fill: PURP, 'font-size': 11.5 });

    const bInv = document.createElement('button');
    bInv.type = 'button'; bInv.className = 'fg-inv-btn'; bInv.textContent = L.showInv || 'Overlay y = eˣ & y = x';

    function update() {
      const va = -c / b;
      const dPath = buildCurvePath((x) => evalLn(x, a, b, c, d), va);
      curve.setAttribute('d', dPath);
      setLine(vaLine, toPx(va, -6), toPx(va, 6));
      lVA.textContent = `x = ${sNum(va)}`; place(lVA, pxX(va) + 28, 18);
      // លាបពណ៌ផ្នែកក្រៅដែនកំណត់ bx + c <= 0
      const vx = clamp(pxX(va), 0, W);
      if (b > 0) { domShade.setAttribute('x', '0'); domShade.setAttribute('width', vx.toFixed(1)); }
      else { domShade.setAttribute('x', vx.toFixed(1)); domShade.setAttribute('width', (W - vx).toFixed(1)); }
      bInv.setAttribute('aria-pressed', String(showInv));
      vis(mirror, showInv); vis(expInv, showInv); vis(lInv, showInv);
      if (showInv) {
        setLine(mirror, toPx(-6, -6), toPx(6, 6));
        expInv.setAttribute('d', buildCurvePath((x) => Math.exp(x), null));
        place(lInv, pxX(1.6), pxY(4.9));
      }
      const xInt = (Math.exp(-d / a) - c) / b;
      vis(xDot, Number.isFinite(xInt) && Math.abs(xInt) <= 7.5);
      if (Math.abs(xInt) <= 7.5) setPt(xDot, toPx(xInt, 0));
      const aStr = a === 1 ? '' : a === -1 ? '-' : texNum(a);
      const eqTex = `y = ${aStr}\\ln(${linTex(b, c)})${shiftConst(d)}`;
      const domTex = b > 0 ? `(${texNum(va)},\\ +\\infty)` : `(-\\infty,\\ ${texNum(va)})`;
      api.emit('m2_', {
        eq: mv(eqTex, `y = ${sNum(a)} ln(${sNum(b)}x + ${sNum(c)}) + ${sNum(d)}`),
        dom: mv(`D = ${domTex}`, `D = ${b > 0 ? `(${sNum(va)}, +∞)` : `(−∞, ${sNum(va)})`}`),
        va: mv(`x = ${texNum(va)}`, `x = ${sNum(va)}`),
        xint: mv(`(${fm2(xInt)},\\ 0)`, `(${fm2(xInt)}, 0)`)
      }, { a, b, c, d, va, showInv });
    }

    const anim = makeAnim(L, (t) => {
      const w = t < 0.5 ? ease(t * 2) : ease((1 - t) * 2);
      c = clean0(lerp(-2, 3, w)); sl.set('c', c); update();
    }, () => { c = Math.round(c * 2) / 2; sl.set('c', c); update(); }, 5000);

    const sl = makeSliders(stage, [
      { key: 'a', min: -3, max: 3, step: 0.5, value: 1, label: 'a' },
      { key: 'b', min: -2, max: 2, step: 1, value: 1, label: 'b' },
      { key: 'c', min: -3, max: 3, step: 0.5, value: 0, label: 'c' },
      { key: 'd', min: -3, max: 3, step: 0.5, value: 0, label: 'd' }
    ], (v) => {
      anim.stop();
      a = v.a === 0 ? 0.5 : v.a; b = v.b === 0 ? 1 : v.b; c = v.c; d = v.d;
      sl.set('a', a); sl.set('b', b); update();
    });
    bInv.addEventListener('click', () => { anim.stop(); showInv = !showInv; update(); });
    stage.appendChild(resetBar(L, () => {
      anim.stop(); a = 1; b = 1; c = 0; d = 0; showInv = false; sl.reset(); update();
    }, [anim.btn, bInv]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 3 — អនុគមន៍សនិទាន ហូម៉ូក្រាហ្វិក y = (ax + b)/(cx + d)
     ===================================================================== */
  function mountHomo(stage, api, L) {
    let a = 2, b = 1, c = 1, d = -1;
    const svg = coordSvg(stage, L.aria);
    const vaLine = line(svg, ORANGE, 1.8, { 'stroke-dasharray': '6 4' });
    const haLine = line(svg, GREEN, 1.8, { 'stroke-dasharray': '6 4' });
    const curve = el('path', { fill: 'none', stroke: BLUE, 'stroke-width': 2.8, 'stroke-linecap': 'round' }, svg);
    const iDot = el('circle', { r: 4.5, fill: RED, stroke: '#fff', 'stroke-width': 1.5 }, svg);
    const lVA = lbl(svg, '', { fill: ORANGE, 'font-size': 11 });
    const lHA = lbl(svg, '', { fill: GREEN, 'font-size': 11 });
    const lI = lbl(svg, 'I', { fill: RED, 'font-size': 12 });

    function update() {
      const asy = homographicAsymptotes(a, b, c, d);
      curve.setAttribute('d', buildCurvePath((x) => evalHomographic(x, a, b, c, d), asy.va));
      setLine(vaLine, toPx(asy.va, -6), toPx(asy.va, 6));
      setLine(haLine, toPx(-8, asy.ha), toPx(8, asy.ha));
      setPt(iDot, toPx(asy.va, asy.ha));
      lVA.textContent = `x = ${sNum(asy.va)}`; place(lVA, pxX(asy.va) + 28, 18);
      lHA.textContent = `y = ${sNum(asy.ha)}`; place(lHA, W - 36, pxY(asy.ha) - 10);
      place(lI, pxX(asy.va) + 12, pxY(asy.ha) - 12);
      api.emit('m3_', {
        eq: mv(`y = \\frac{${linTex(a, b)}}{${linTex(c, d)}}`, `y = (${sNum(a)}x+${sNum(b)})/(${sNum(c)}x+${sNum(d)})`),
        va: mv(`x = -\\frac{d}{c} = ${texNum(asy.va)}`, `x = ${sNum(asy.va)}`),
        ha: mv(`y = \\frac{a}{c} = ${texNum(asy.ha)}`, `y = ${sNum(asy.ha)}`),
        ctr: mv(`I\\left(${texNum(asy.va)},\\ ${texNum(asy.ha)}\\right)`, `I(${sNum(asy.va)}, ${sNum(asy.ha)})`)
      }, { a, b, c, d, va: asy.va, ha: asy.ha });
    }

    const anim = makeAnim(L, (t) => {
      const w = t < 0.5 ? ease(t * 2) : ease((1 - t) * 2);
      d = clean0(lerp(-3, 3, w)); sl.set('d', d); update();
    }, () => { d = Math.round(d * 2) / 2; sl.set('d', d); update(); }, 5200);

    const sl = makeSliders(stage, [
      { key: 'a', min: -3, max: 3, step: 1, value: 2, label: 'a' },
      { key: 'b', min: -4, max: 4, step: 1, value: 1, label: 'b' },
      { key: 'c', min: 1, max: 2, step: 1, value: 1, label: 'c' },
      { key: 'd', min: -3, max: 3, step: 1, value: -1, label: 'd' }
    ], (v) => { anim.stop(); a = v.a; b = v.b; c = v.c; d = v.d; update(); });
    stage.appendChild(resetBar(L, () => { anim.stop(); a = 2; b = 1; c = 1; d = -1; sl.reset(); update(); }, [anim.btn]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 4 — អនុគមន៍សនិទាន អាស៊ីមតូតទ្រេត y = ax + b + c/(x - d)
     ===================================================================== */
  function mountOblique(stage, api, L) {
    let a = 1, b = 0, c = 1, d = 1;
    const svg = coordSvg(stage, L.aria);
    const vaLine = line(svg, ORANGE, 1.8, { 'stroke-dasharray': '6 4' });
    const oaLine = line(svg, GREEN, 1.8, { 'stroke-dasharray': '6 4' });
    const curve = el('path', { fill: 'none', stroke: BLUE, 'stroke-width': 2.8, 'stroke-linecap': 'round' }, svg);
    const extDots = [0, 1].map(() => el('circle', { r: 4.5, fill: RED, stroke: '#fff', 'stroke-width': 1.5 }, svg));
    const lVA = lbl(svg, '', { fill: ORANGE, 'font-size': 11 });
    const lOA = lbl(svg, '', { fill: GREEN, 'font-size': 11 });

    function update() {
      const asy = obliqueAsymptotes(a, b, c, d);
      curve.setAttribute('d', buildCurvePath((x) => evalOblique(x, a, b, c, d), d));
      setLine(vaLine, toPx(d, -6), toPx(d, 6));
      setLine(oaLine, toPx(-8, a * (-8) + b), toPx(8, a * 8 + b));
      lVA.textContent = `x = ${sNum(d)}`; place(lVA, pxX(d) + 28, 18);
      lOA.textContent = `y = ${sNum(a)}x${b === 0 ? '' : (b > 0 ? '+' + sNum(b) : '−' + sNum(-b))}`;
      place(lOA, W - 46, pxY(clamp(a * 5 + b, -4.8, 4.8)) - 12);
      extDots.forEach((dot, i) => {
        const ex = asy.extrema[i];
        const show = !!ex && Math.abs(ex.x) <= 7.5 && Math.abs(ex.y) <= 5.6;
        vis(dot, show);
        if (show) setPt(dot, toPx(ex.x, ex.y));
      });
      const extTex = asy.extrema.length
        ? `(${texNum(asy.extrema[0].x)},\\ ${texNum(asy.extrema[0].y)}),\\ (${texNum(asy.extrema[1].x)},\\ ${texNum(asy.extrema[1].y)})`
        : (L.noExt || 'None');
      const eqTex = `y = ${linTex(a, b)} ${c < 0 ? '-' : '+'} \\frac{${texNum(Math.abs(c))}}{${linTex(1, -d)}}`;
      api.emit('m4_', {
        eq: mv(eqTex, `y = ${sNum(a)}x + ${sNum(b)} + ${sNum(c)}/(x−${sNum(d)})`),
        va: mv(`x = ${texNum(d)}`, `x = ${sNum(d)}`),
        oa: mv(`y = ${linTex(a, b)}`, `y = ${sNum(a)}x + ${sNum(b)}`),
        ext: asy.extrema.length ? mv(extTex, `(${sNum(asy.extrema[0].x)},${sNum(asy.extrema[0].y)}), (${sNum(asy.extrema[1].x)},${sNum(asy.extrema[1].y)})`) : (L.noExt || 'None')
      }, { a, b, c, d, hasExt: asy.extrema.length > 0 });
    }

    const anim = makeAnim(L, (t) => {
      const w = t < 0.5 ? ease(t * 2) : ease((1 - t) * 2);
      c = clean0(lerp(-3, 3, w));
      if (Math.abs(c) < 0.15) c = c < 0 ? -0.25 : 0.25;
      sl.set('c', c); update();
    }, () => { c = Math.round(c * 2) / 2 || 0.5; sl.set('c', c); update(); }, 5400);

    const sl = makeSliders(stage, [
      { key: 'a', min: -2, max: 2, step: 0.5, value: 1, label: 'a' },
      { key: 'b', min: -2, max: 2, step: 1, value: 0, label: 'b' },
      { key: 'c', min: -3, max: 3, step: 0.5, value: 1, label: 'c' },
      { key: 'd', min: -3, max: 3, step: 1, value: 1, label: 'd' }
    ], (v) => {
      anim.stop();
      a = v.a === 0 ? 0.5 : v.a; b = v.b; c = v.c === 0 ? 0.5 : v.c; d = v.d;
      sl.set('a', a); sl.set('c', c); update();
    });
    stage.appendChild(resetBar(L, () => { anim.stop(); a = 1; b = 0; c = 1; d = 1; sl.reset(); update(); }, [anim.btn]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 5 — អនុគមន៍ពហុធា និងប្រភាគផ្សេងៗ (Polynomials & Classic Presets)
     ===================================================================== */
  function mountPoly(stage, api, L) {
    let preset = 'cubic', a = 1, b = -3, c = 0, x0 = 1;
    const svg = coordSvg(stage, L.aria);
    const tanLine = line(svg, GREEN, 1.8, { 'stroke-dasharray': '4 3' });
    const curve = el('path', { fill: 'none', stroke: BLUE, 'stroke-width': 2.8, 'stroke-linecap': 'round' }, svg);
    const critDots = [0, 1, 2].map(() => el('circle', { r: 4, fill: ORANGE, stroke: '#fff', 'stroke-width': 1.5 }, svg));
    const traceDot = el('circle', { r: 5, fill: RED, stroke: '#fff', 'stroke-width': 1.5 }, svg);

    const pBtns = [
      ['cubic', 'x³ + bx + c'],
      ['biquad', 'x⁴ + bx² + c'],
      ['xexp', 'xe⁻ˣ'],
      ['lnx', 'ln(x)/x'],
      ['bell', '1/(x²+1)']
    ].map(([id, txt]) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'fg-poly-btn'; btn.dataset.pre = id; btn.textContent = txt;
      btn.addEventListener('click', () => {
        anim.stop(); preset = id;
        if (id === 'cubic') { a = 0.5; b = -2; c = 0; x0 = 0; }
        else if (id === 'biquad') { a = 0.5; b = -2; c = 1; x0 = 1; }
        else if (id === 'xexp') { a = 3; b = 1; c = 0; x0 = 1; }
        else if (id === 'lnx') { a = 3; b = 1; c = 0; x0 = 2; }
        else { a = 4; b = 1; c = 0; x0 = 0; }
        sl.set('a', a); sl.set('b', b); sl.set('c', c); update();
      });
      return btn;
    });

    function evalCur(x) {
      if (preset === 'cubic') return a * x * x * x + b * x + c;
      if (preset === 'biquad') return a * x * x * x * x + b * x * x + c;
      if (preset === 'xexp') return a * x * Math.exp(-x) + c;
      if (preset === 'lnx') return x <= 1e-4 ? null : (a * Math.log(x)) / x + c;
      return a / (x * x + 1) + c;
    }
    function derivCur(x) {
      const h = 1e-4, y1 = evalCur(x - h), y2 = evalCur(x + h);
      return (y1 === null || y2 === null) ? 0 : (y2 - y1) / (2 * h);
    }

    function update() {
      pBtns.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.pre === preset)));
      curve.setAttribute('d', buildCurvePath(evalCur, preset === 'lnx' ? 0 : null));
      const crits = [];
      if (preset === 'cubic' && a * b < 0) {
        const s = Math.sqrt(-b / (3 * a)); crits.push(-s, s);
      } else if (preset === 'biquad') {
        crits.push(0);
        if (a * b < 0) { const s = Math.sqrt(-b / (2 * a)); crits.push(-s, s); }
      } else if (preset === 'xexp') crits.push(1);
      else if (preset === 'lnx') crits.push(Math.E);
      else crits.push(0);

      critDots.forEach((dot, i) => {
        const cx = crits[i], cy = cx != null ? evalCur(cx) : null;
        const show = cx != null && cy !== null && Math.abs(cx) <= 7.5 && Math.abs(cy) <= 5.6;
        vis(dot, show); if (show) setPt(dot, toPx(cx, cy));
      });

      const tx = preset === 'lnx' ? Math.max(0.35, x0) : x0;
      const ty = evalCur(tx), slp = derivCur(tx);
      const showTr = ty !== null && Math.abs(ty) <= 5.8;
      vis(traceDot, showTr); vis(tanLine, showTr);
      if (showTr) {
        setPt(traceDot, toPx(tx, ty));
        setLine(tanLine, toPx(tx - 1.8, ty - slp * 1.8), toPx(tx + 1.8, ty + slp * 1.8));
      }

      const eqMap = {
        cubic: `y = ${texNum(a)}x^3 ${b < 0 ? '-' : '+'} ${texNum(Math.abs(b))}x${shiftConst(c)}`,
        biquad: `y = ${texNum(a)}x^4 ${b < 0 ? '-' : '+'} ${texNum(Math.abs(b))}x^2${shiftConst(c)}`,
        xexp: `y = ${texNum(a)}xe^{-x}${shiftConst(c)}`,
        lnx: `y = ${texNum(a)}\\frac{\\ln x}{x}${shiftConst(c)}`,
        bell: `y = \\frac{${texNum(a)}}{x^2 + 1}${shiftConst(c)}`
      };
      const featMap = {
        cubic: crits.length ? `x = \\pm ${fm2(Math.abs(crits[0]))}` : (L.noExt || 'None'),
        biquad: crits.length > 1 ? `x = 0,\\ \\pm ${fm2(Math.abs(crits[1]))}` : 'x = 0',
        xexp: `x = 1,\\ y = ${fm2(evalCur(1))}`,
        lnx: `x = e \\approx 2.72,\\ y = ${fm2(evalCur(Math.E))}`,
        bell: `x = 0,\\ y = ${fm2(evalCur(0))},\\ y = ${texNum(c)}`
      };
      api.emit('m5_', {
        eq: mv(eqMap[preset], preset),
        crit: mv(featMap[preset], featMap[preset]),
        pt: mv(`x_0 = ${fm2(tx)},\\ y_0 = ${fm2(ty || 0)}`, `(${fm2(tx)}, ${fm2(ty || 0)})`),
        slp: mv(`f'(x_0) = ${fm2(slp)}`, `f' = ${fm2(slp)}`)
      }, { preset, a, b, c, tx });
    }

    const anim = makeAnim(L, (t) => {
      const w = t < 0.5 ? ease(t * 2) : ease((1 - t) * 2);
      x0 = preset === 'lnx' ? clean0(lerp(0.4, 6, w)) : clean0(lerp(-3.5, 3.5, w));
      update();
    }, () => { x0 = preset === 'lnx' ? 2 : 1; update(); }, 5200);

    const sl = makeSliders(stage, [
      { key: 'a', min: -3, max: 4, step: 0.5, value: 0.5, label: 'a' },
      { key: 'b', min: -4, max: 4, step: 0.5, value: -2, label: 'b' },
      { key: 'c', min: -3, max: 3, step: 0.5, value: 0, label: 'c' }
    ], (v) => {
      anim.stop(); a = v.a === 0 ? 0.5 : v.a; b = v.b; c = v.c; sl.set('a', a); update();
    });
    a = 0.5; b = -2; c = 0;
    stage.appendChild(resetBar(L, () => {
      anim.stop(); preset = 'cubic'; a = 0.5; b = -2; c = 0; x0 = 0; sl.reset(); update();
    }, [anim.btn, ...pBtns]));
    update();
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 6 — សិក្សាអនុគមន៍បាក់ឌុប — Exp & Ln (Bac II Function Study)
     ===================================================================== */
  const bac2Presets = [
    {
      id: 'exp1', chip: 'x−1+e⁻ˣ', va: null, bMin: -2, bMax: 4, defA: 0, defB: 1, stdA: 0, stdB: 1,
      f: (x) => x - 1 + Math.exp(-x), yD: (x) => x - 1, dLbl: 'y = x − 1',
      ext: { x: 0, y: 0, lbl: 'min(0, 0)' },
      eqTex: 'f(x) = x - 1 + e^{-x}',
      limTex: '\\lim_{x\\to -\\infty} f(x) = +\\infty,\\ \\lim_{x\\to +\\infty} f(x) = +\\infty',
      asyTex: '(D): y = x - 1,\\ (C) > (D)',
      extTex: "f'(x) = 1 - e^{-x},\\ \\min(0,\\ 0)",
      exactDefTex: '1 - e^{-1}'
    },
    {
      id: 'exp2', chip: '2x−1+e⁻ˣ', va: null, bMin: -2, bMax: 3, defA: 0, defB: 1, stdA: 0, stdB: 1,
      f: (x) => 2 * x - 1 + Math.exp(-x), yD: (x) => 2 * x - 1, dLbl: 'y = 2x − 1',
      ext: { x: -Math.LN2, y: 1 - 2 * Math.LN2, lbl: 'min(−ln2, 1−2ln2)' },
      eqTex: 'f(x) = 2x - 1 + e^{-x}',
      limTex: '\\lim_{x\\to -\\infty} f(x) = +\\infty,\\ \\lim_{x\\to +\\infty} f(x) = +\\infty',
      asyTex: '(D): y = 2x - 1,\\ (C) > (D)',
      extTex: "f'(x) = 2 - e^{-x},\\ \\min(-\\ln 2,\\ 1 - 2\\ln 2)",
      exactDefTex: '1 - e^{-1}'
    },
    {
      id: 'exp3', chip: '(x+1)e⁻ˣ', va: null, bMin: -1, bMax: 4, defA: 0, defB: 1, stdA: 0, stdB: 1,
      f: (x) => (x + 1) * Math.exp(-x), yD: () => 0, dLbl: 'y = 0',
      ext: { x: 0, y: 1, lbl: 'max(0, 1)' },
      eqTex: 'f(x) = (x + 1)e^{-x}',
      limTex: '\\lim_{x\\to -\\infty} f(x) = -\\infty,\\ \\lim_{x\\to +\\infty} f(x) = 0',
      asyTex: '(D): y = 0,\\ (C) > (D)\\ (x > -1)',
      extTex: "f'(x) = -xe^{-x},\\ \\max(0,\\ 1)",
      exactDefTex: '2 - 3e^{-1}'
    },
    {
      id: 'ln1', chip: 'x−1−ln x', va: 0, bMin: 0.2, bMax: 5, defA: 1, defB: 2.72, stdA: 1, stdB: Math.E,
      f: (x) => (x <= 1e-6 ? null : x - 1 - Math.log(x)), yD: (x) => x - 1, dLbl: 'y = x − 1',
      ext: { x: 1, y: 0, lbl: 'min(1, 0)' },
      eqTex: 'f(x) = x - 1 - \\ln x\\ (x > 0)',
      limTex: '\\lim_{x\\to 0^+} f(x) = +\\infty,\\ \\lim_{x\\to +\\infty} f(x) = +\\infty',
      asyTex: 'x = 0,\\ (D): y = x - 1,\\ (C) < (D)\\ (x > 1)',
      extTex: "f'(x) = 1 - \\frac{1}{x},\\ \\min(1,\\ 0)",
      exactDefTex: '1'
    },
    {
      id: 'ln2', chip: 'x+1+ln(x)/x', va: 0, bMin: 0.2, bMax: 5, defA: 1, defB: 2.72, stdA: 1, stdB: Math.E,
      f: (x) => (x <= 1e-6 ? null : x + 1 + Math.log(x) / x), yD: (x) => x + 1, dLbl: 'y = x + 1',
      ext: null, cross: { x: 1, y: 2 },
      eqTex: 'f(x) = x + 1 + \\frac{\\ln x}{x}\\ (x > 0)',
      limTex: '\\lim_{x\\to 0^+} f(x) = -\\infty,\\ \\lim_{x\\to +\\infty} f(x) = +\\infty',
      asyTex: 'x = 0,\\ (D): y = x + 1,\\ (C) > (D)\\ (x > 1)',
      extTex: "f'(x) = 1 + \\frac{1 - \\ln x}{x^2} > 0",
      exactDefTex: '\\frac{1}{2}'
    }
  ];

  /** គណនាផ្ទៃក្រឡា S = ∫_a^b |f(x) - y_D(x)| dx ដោយវិធីស៊ីមសុន (Simpson) */
  function bac2Area(presetId, a, b) {
    const p = bac2Presets.find((it) => it.id === presetId);
    if (!p) return 0;
    let lo = Math.min(a, b), hi = Math.max(a, b);
    if (p.va !== null) lo = Math.max(lo, p.va + 1e-4);
    if (hi <= lo + 1e-9) return 0;
    const N = 200, h = (hi - lo) / N;
    const g = (x) => {
      const fv = p.f(x), dv = p.yD(x);
      return (fv === null || !Number.isFinite(fv) || !Number.isFinite(dv)) ? 0 : Math.abs(fv - dv);
    };
    let sum = g(lo) + g(hi);
    for (let i = 1; i < N; i++) sum += (i % 2 === 0 ? 2 : 4) * g(lo + i * h);
    return (sum * h) / 3;
  }

  function mountBac2(stage, api, L) {
    let pIdx = 0, a = bac2Presets[0].defA, b = bac2Presets[0].defB;
    const svg = coordSvg(stage, L.aria);
    const shade = el('path', { fill: 'rgba(37,99,235,0.22)', stroke: 'none' }, svg);
    const vaLine = line(svg, ORANGE, 1.8, { 'stroke-dasharray': '6 4' });
    const asyLine = line(svg, GREEN, 1.8, { 'stroke-dasharray': '6 4' });
    const bndA = line(svg, PURP, 1.6, { 'stroke-dasharray': '3 3' });
    const bndB = line(svg, PURP, 1.6, { 'stroke-dasharray': '3 3' });
    const curve = el('path', { fill: 'none', stroke: BLUE, 'stroke-width': 2.8, 'stroke-linecap': 'round' }, svg);
    const hTan = line(svg, RED, 1.8, { 'stroke-dasharray': '4 3' });
    const extDot = el('circle', { r: 4.5, fill: RED, stroke: '#fff', 'stroke-width': 1.5 }, svg);
    const lD = lbl(svg, '', { fill: GREEN, 'font-size': 11 });
    const lExt = lbl(svg, '', { fill: RED, 'font-size': 10.5 });
    const lS = lbl(svg, 'S', { fill: BLUE, 'font-size': 12.5 });

    const pBtns = bac2Presets.map((p, i) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'fg-bac2-btn'; btn.dataset.pre = p.id; btn.textContent = p.chip;
      btn.addEventListener('click', () => { anim.stop(); selectPreset(i); });
      return btn;
    });

    function buildShadePath(p, lo, hi) {
      if (hi <= lo + 1e-4) return '';
      const M = 64, ptsTop = [], ptsBot = [];
      for (let i = 0; i <= M; i++) {
        const x = lo + ((hi - lo) * i) / M;
        const fv = p.f(x), dv = p.yD(x);
        if (fv === null || !Number.isFinite(fv) || !Number.isFinite(dv)) continue;
        ptsTop.push(toPx(x, clamp(fv, -6.4, 6.4)));
        ptsBot.push(toPx(x, clamp(dv, -6.4, 6.4)));
      }
      if (ptsTop.length < 2) return '';
      let d = `M${ptsTop[0].x.toFixed(1)} ${ptsTop[0].y.toFixed(1)}`;
      for (let i = 1; i < ptsTop.length; i++) d += ` L${ptsTop[i].x.toFixed(1)} ${ptsTop[i].y.toFixed(1)}`;
      for (let i = ptsBot.length - 1; i >= 0; i--) d += ` L${ptsBot[i].x.toFixed(1)} ${ptsBot[i].y.toFixed(1)}`;
      return d + ' Z';
    }

    function selectPreset(i) {
      pIdx = i;
      const p = bac2Presets[pIdx];
      sl.config('a', p.bMin, p.bMax - 0.2, 0.02);
      sl.config('b', p.bMin + 0.2, p.bMax, 0.02);
      a = p.defA; b = p.defB;
      sl.set('a', a); sl.set('b', b);
      update();
    }

    function update() {
      const p = bac2Presets[pIdx];
      pBtns.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === pIdx)));
      curve.setAttribute('d', buildCurvePath(p.f, p.va));
      vis(vaLine, p.va !== null);
      if (p.va !== null) setLine(vaLine, toPx(p.va, -6), toPx(p.va, 6));
      setLine(asyLine, toPx(-8, p.yD(-8)), toPx(8, p.yD(8)));
      lD.textContent = p.dLbl;
      place(lD, W - 46, pxY(clamp(p.yD(5.2), -4.8, 4.8)) + 14);

      const lo = p.va !== null ? Math.max(p.va + 0.05, Math.min(a, b)) : Math.min(a, b);
      const hi = Math.max(lo, Math.max(a, b));
      shade.setAttribute('d', buildShadePath(p, lo, hi));

      const fLo = p.f(lo), fHi = p.f(hi);
      const showBnd = hi > lo + 1e-4 && fLo !== null && fHi !== null && Number.isFinite(fLo) && Number.isFinite(fHi);
      vis(bndA, showBnd); vis(bndB, showBnd); vis(lS, showBnd);
      if (showBnd) {
        setLine(bndA, toPx(lo, clamp(fLo, -6.2, 6.2)), toPx(lo, clamp(p.yD(lo), -6.2, 6.2)));
        setLine(bndB, toPx(hi, clamp(fHi, -6.2, 6.2)), toPx(hi, clamp(p.yD(hi), -6.2, 6.2)));
        const mx = (lo + hi) / 2, mf = p.f(mx);
        if (mf !== null && Number.isFinite(mf)) place(lS, pxX(mx), pxY(clamp((mf + p.yD(mx)) / 2, -5.2, 5.2)));
      }

      const showExt = !!p.ext && Math.abs(p.ext.x) <= 7.5 && Math.abs(p.ext.y) <= 5.6;
      const showCross = !p.ext && !!p.cross;
      vis(extDot, showExt || showCross);
      vis(hTan, showExt);
      vis(lExt, showExt);
      if (showExt) {
        setPt(extDot, toPx(p.ext.x, p.ext.y));
        setLine(hTan, toPx(p.ext.x - 0.9, p.ext.y), toPx(p.ext.x + 0.9, p.ext.y));
        lExt.textContent = p.ext.lbl; place(lExt, pxX(p.ext.x) + 18, pxY(p.ext.y) - 12);
      } else if (showCross) {
        setPt(extDot, toPx(p.cross.x, p.cross.y));
      }

      const evalHi = Math.abs(hi - Math.E) < 0.02 ? Math.E : hi;
      const area = bac2Area(p.id, lo, evalHi);
      const isStd = Math.abs(lo - p.stdA) < 0.03 && Math.abs(evalHi - p.stdB) < 0.03;
      const hiTex = Math.abs(evalHi - Math.E) < 0.02 ? 'e' : texNum(hi);
      const areaNum = (Math.round(area * 10000) / 10000).toFixed(4);
      const areaTex = isStd
        ? `S = \\int_{${texNum(lo)}}^{${hiTex}} |f(x)-y_D|\\,dx = ${p.exactDefTex} \\approx ${areaNum}`
        : `S = \\int_{${texNum(lo)}}^{${hiTex}} |f(x)-y_D|\\,dx \\approx ${areaNum}`;

      api.emit('m6_', {
        eq: mv(p.eqTex, p.chip),
        lim: mv(p.limTex, p.id),
        asy: mv(p.asyTex, p.dLbl),
        ext: mv(p.extTex, p.ext ? p.ext.lbl : 'f\'(x) > 0'),
        area: mv(areaTex, `S ≈ ${areaNum}`)
      }, { preset: p.id, a: lo, b: hi, area });
    }

    const anim = makeAnim(L, (t) => {
      const p = bac2Presets[pIdx];
      const w = t < 0.5 ? ease(t * 2) : ease((1 - t) * 2);
      const bLo = Math.min(p.bMax - 0.1, a + 0.15);
      b = clean0(lerp(bLo, p.bMax, w));
      sl.set('b', b); update();
    }, () => {
      const p = bac2Presets[pIdx];
      b = clamp(Math.round(b * 20) / 20, a + 0.1, p.bMax);
      sl.set('b', b); update();
    }, 5200);

    const sl = makeSliders(stage, [
      { key: 'a', min: -2, max: 3.8, step: 0.02, value: 0, label: 'a' },
      { key: 'b', min: -1.8, max: 4, step: 0.02, value: 1, label: 'b' }
    ], (v, changed) => {
      anim.stop();
      const p = bac2Presets[pIdx];
      a = v.a; b = v.b;
      if (b <= a + 0.08) {
        if (changed === 'a') { b = clamp(clean0(a + 0.2), p.bMin + 0.2, p.bMax); sl.set('b', b); }
        else { a = clamp(clean0(b - 0.2), p.bMin, p.bMax - 0.2); sl.set('a', a); }
      }
      update();
    });

    stage.appendChild(resetBar(L, () => { anim.stop(); selectPreset(pIdx); }, [anim.btn, ...pBtns]));
    selectPreset(0);
    return () => anim.kill();
  }

  /* =====================================================================
     Mode 7 — លំហាត់អនុវត្ត (Interactive Graph Quiz — 2-Stage Reveal)
     ===================================================================== */
  const QUIZ_BANK = [
    { kind: 'exp', a: 1, b: 1, c: -2, hintTex: 'y = -2,\\ (0, -1)', ansTex: 'y = e^x - 2', ansPlain: 'y = e^x − 2' },
    { kind: 'exp', a: 2, b: -1, c: 1, hintTex: 'y = 1,\\ (0, 3)', ansTex: 'y = 2e^{-x} + 1', ansPlain: 'y = 2e^(−x) + 1' },
    { kind: 'ln', a: 1, b: 1, c: -2, d: 0, hintTex: 'D = (2,\\ +\\infty),\\ x = 2', ansTex: 'y = \\ln(x - 2)', ansPlain: 'y = ln(x − 2)' },
    { kind: 'ln', a: 1, b: 1, c: 1, d: 1, hintTex: 'D = (-1,\\ +\\infty),\\ x = -1', ansTex: 'y = \\ln(x + 1) + 1', ansPlain: 'y = ln(x + 1) + 1' },
    { kind: 'homo', a: 2, b: 1, c: 1, d: -1, hintTex: 'x = 1,\\ y = 2', ansTex: 'y = \\frac{2x + 1}{x - 1}', ansPlain: 'y = (2x+1)/(x−1)' },
    { kind: 'homo', a: -1, b: 3, c: 1, d: 2, hintTex: 'x = -2,\\ y = -1', ansTex: 'y = \\frac{-x + 3}{x + 2}', ansPlain: 'y = (−x+3)/(x+2)' },
    { kind: 'obl', a: 1, b: 0, c: 1, d: 1, hintTex: 'x = 1,\\ y = x', ansTex: 'y = x + \\frac{1}{x - 1}', ansPlain: 'y = x + 1/(x−1)' },
    { kind: 'obl', a: 1, b: -1, c: 2, d: -1, hintTex: 'x = -1,\\ y = x - 1', ansTex: 'y = x - 1 + \\frac{2}{x + 1}', ansPlain: 'y = x − 1 + 2/(x+1)' }
  ];

  function mountQuiz(stage, api, L) {
    let filter = 'rand', idx = 0, revealStage = 0;
    const svg = coordSvg(stage, L.aria);
    const asy1 = line(svg, ORANGE, 1.8, { 'stroke-dasharray': '6 4' });
    const asy2 = line(svg, GREEN, 1.8, { 'stroke-dasharray': '6 4' });
    const curve = el('path', { fill: 'none', stroke: BLUE, 'stroke-width': 2.8, 'stroke-linecap': 'round' }, svg);

    const bar = document.createElement('div'); bar.className = 'fig-controls ci-bar fgq-bar';
    const fBtns = [
      ['rand', L.qRand || 'Random'],
      ['exp', 'eˣ'],
      ['ln', 'ln(x)'],
      ['homo', '(ax+b)/(cx+d)'],
      ['obl', 'ax+b+c/(x−d)']
    ].map(([k, txt]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fgq-type-btn'; b.dataset.kind = k; b.textContent = txt;
      b.addEventListener('click', () => { filter = k; pickNew(true); });
      bar.appendChild(b); return b;
    });
    const bNew = document.createElement('button'); bNew.type = 'button'; bNew.className = 'fgq-new ci-primary'; bNew.textContent = L.qNew || 'New Problem';
    const bHint = document.createElement('button'); bHint.type = 'button'; bHint.className = 'fgq-hint-btn'; bHint.textContent = L.qHint || '1. Show Hint';
    const bRev = document.createElement('button'); bRev.type = 'button'; bRev.className = 'fgq-reveal-btn ci-reveal'; bRev.textContent = L.qReveal || '2. Reveal Answer';
    const bRes = document.createElement('button'); bRes.type = 'button'; bRes.className = 'btn-reset'; bRes.textContent = L.reset || 'Reset';
    bar.append(bNew, bHint, bRev, bRes);

    const card = document.createElement('div'); card.className = 'tq-card fgq-card';
    const head = document.createElement('div'); head.className = 'tq-head';
    const promptEl = document.createElement('div'); promptEl.className = 'tq-angle fgq-prompt';
    const badgeEl = document.createElement('span'); badgeEl.className = 'tq-stage-badge';
    head.append(promptEl, badgeEl);
    const hintEl = document.createElement('div'); hintEl.className = 'tq-hint fgq-hint'; hintEl.hidden = true;
    const ansBox = document.createElement('div'); ansBox.className = 'tq-cell fgq-ans';
    const ansFn = document.createElement('div'); ansFn.className = 'tq-fn';
    const ansVal = document.createElement('div'); ansVal.className = 'tq-val fgq-val';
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
      const p = QUIZ_BANK[idx];
      vis(asy1, false); vis(asy2, false);
      if (p.kind === 'exp') {
        curve.setAttribute('d', buildCurvePath((x) => evalExp(x, p.a, p.b, p.c), null));
        vis(asy1, true); setLine(asy1, toPx(-8, p.c), toPx(8, p.c));
      } else if (p.kind === 'ln') {
        const va = -p.c / p.b;
        curve.setAttribute('d', buildCurvePath((x) => evalLn(x, p.a, p.b, p.c, p.d), va));
        vis(asy1, true); setLine(asy1, toPx(va, -6), toPx(va, 6));
      } else if (p.kind === 'homo') {
        const asy = homographicAsymptotes(p.a, p.b, p.c, p.d);
        curve.setAttribute('d', buildCurvePath((x) => evalHomographic(x, p.a, p.b, p.c, p.d), asy.va));
        vis(asy1, true); setLine(asy1, toPx(asy.va, -6), toPx(asy.va, 6));
        vis(asy2, true); setLine(asy2, toPx(-8, asy.ha), toPx(8, asy.ha));
      } else {
        curve.setAttribute('d', buildCurvePath((x) => evalOblique(x, p.a, p.b, p.c, p.d), p.d));
        vis(asy1, true); setLine(asy1, toPx(p.d, -6), toPx(p.d, 6));
        vis(asy2, true); setLine(asy2, toPx(-8, p.a * (-8) + p.b), toPx(8, p.a * 8 + p.b));
      }

      fBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === filter)));
      bHint.setAttribute('aria-pressed', String(revealStage >= 1));
      bRev.setAttribute('aria-pressed', String(revealStage >= 2));

      promptEl.textContent = L.qPrompt || 'Identify the asymptotes & equation of this curve:';
      badgeEl.className = 'tq-stage-badge' + (revealStage === 2 ? ' done' : '');
      badgeEl.textContent = revealStage === 0 ? (L.qHidden || 'Answer hidden') : revealStage === 1 ? (L.qHintTitle || 'Hint shown') : (L.qShown || 'Solution revealed');
      hintEl.hidden = revealStage < 1;
      if (revealStage >= 1) hintEl.innerHTML = `<strong>${L.qHintLbl || 'Asymptotes / Domain'}:</strong> ${mathHtml(p.hintTex)}`;
      ansBox.classList.toggle('revealed', revealStage === 2);
      ansFn.textContent = L.qAnswerLbl || 'Equation';
      if (revealStage < 2) { ansVal.textContent = '?'; ansVal.dataset.plain = '?'; }
      else { ansVal.innerHTML = mathHtml(p.ansTex); ansVal.dataset.plain = p.ansPlain; }

      api.emit('m7_', {
        hint: revealStage >= 1 ? mv(p.hintTex, p.kind) : '?',
        ans: revealStage === 2 ? mv(p.ansTex, p.ansPlain) : '?'
      }, { kind: p.kind, idx, stage: revealStage });
    }

    stage.append(bar, card);
    update();
  }

  const ID = 'function-grapher-g12';
  Construct2D.register(ID, withModes([mountExp, mountLn, mountHomo, mountOblique, mountPoly, mountBac2, mountQuiz]));
  window.FunctionGrapherG12 = {
    evalExp, evalLn, evalHomographic, evalOblique, homographicAsymptotes, obliqueAsymptotes, bac2Presets, bac2Area, QUIZ_BANK
  };

  /* ---------- តារាងតម្លៃផ្ទាល់ (KM/EN) ---------- */
  const SPEC = [
    ['m1_eq', 'អនុគមន៍អិចស្ប៉ូណង់ស្យែល', 'Exponential function'],
    ['m1_ha', 'អាស៊ីមតូតដេក', 'Horizontal asymptote'],
    ['m1_yint', 'ប្រសព្វអ័ក្ស $Oy$', '$y$-intercept'],
    ['m1_tan', 'បន្ទាត់ប៉ះត្រង់ $x_0$', 'Tangent at $x_0$'],
    ['m2_eq', 'អនុគមន៍លោការីតនេប៉ែ', 'Natural logarithm'],
    ['m2_dom', 'ដែនកំណត់ $D$', 'Domain $D$'],
    ['m2_va', 'អាស៊ីមតូតឈរ', 'Vertical asymptote'],
    ['m2_xint', 'ប្រសព្វអ័ក្ស $Ox$', '$x$-intercept'],
    ['m3_eq', 'អនុគមន៍ហូម៉ូក្រាហ្វិក', 'Homographic function'],
    ['m3_va', 'អាស៊ីមតូតឈរ', 'Vertical asymptote'],
    ['m3_ha', 'អាស៊ីមតូតដេក', 'Horizontal asymptote'],
    ['m3_ctr', 'ផ្ចិតឆ្លុះ $I$', 'Symmetry center $I$'],
    ['m4_eq', 'អនុគមន៍សនិទាន', 'Rational function'],
    ['m4_va', 'អាស៊ីមតូតឈរ', 'Vertical asymptote'],
    ['m4_oa', 'អាស៊ីមតូតទ្រេត', 'Oblique asymptote'],
    ['m4_ext', 'ចំណុចបរមា (Extrema)', 'Local extrema'],
    ['m5_eq', 'សមីការអនុគមន៍', 'Function equation'],
    ['m5_crit', 'ចំណុចសំខាន់ / បរមា', 'Critical points'],
    ['m5_pt', 'ចំណុចលើក្រាប $(x_0, y_0)$', 'Point $(x_0, y_0)$'],
    ['m5_slp', 'មេគុណប្រាប់ទិស $f\'(x_0)$', 'Slope $f\'(x_0)$'],
    ['m6_eq', 'អនុគមន៍បាក់ឌុប $f(x)$', 'Bac II function $f(x)$'],
    ['m6_lim', 'លីមីតចុងដែន', 'Boundary limits'],
    ['m6_asy', 'អាស៊ីមតូត $(D)$ និងទីតាំង', 'Asymptote $(D)$ & position'],
    ['m6_ext', 'ដេរីវេ $f\'(x)$ និងបរមា', 'Derivative $f\'(x)$ & extremum'],
    ['m6_area', 'ផ្ទៃក្រឡា $S$ លើ $[a, b]$', 'Integral area $S$ on $[a, b]$'],
    ['m7_hint', 'តម្រុយអាស៊ីមតូត / ដែន', 'Asymptote / Domain hint'],
    ['m7_ans', 'សមីការអនុគមន៍', 'Function equation']
  ];
  const rowsOf = (lang) => SPEC.map(([key, km, en]) => ({ key, label: lang === 'km' ? km : en }));

  /* ---------- ភាសាខ្មែរ ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [ID]: 'ក្រាបអនុគមន៍៖ អិចស្ប៉ូណង់ស្យែល លោការីត ហូម៉ូក្រាហ្វិក អាស៊ីមតូតទ្រេត ពហុធា សិក្សាអនុគមន៍បាក់ឌុប និងលំហាត់អនុវត្ត' },
    figToggle: {
      [ID]: {
        modes: [
          '១. អនុគមន៍អិចស្ប៉ូណង់ស្យែល',
          '២. អនុគមន៍លោការីតនេប៉ែ',
          '៣. អនុគមន៍សនិទាន — ហូម៉ូក្រាហ្វិក',
          '៤. អនុគមន៍សនិទាន — អាស៊ីមតូតទ្រេត',
          '៥. អនុគមន៍ពហុធា និងប្រភាគផ្សេងៗ',
          '៦. សិក្សាអនុគមន៍បាក់ឌុប — Exp & Ln',
          '៧. លំហាត់អនុវត្ត (Quiz)'
        ],
        modeLabel: 'ជ្រើសរបៀបរៀន', prevMode: 'របៀបមុន', nextMode: 'របៀបបន្ទាប់',
        animPlay: '▶ លេងចលនា', animPause: '⏸ ផ្អាក',
        showInv: 'បង្ហាញ y = eˣ និង y = x', noExt: 'គ្មានបរមា',
        qRand: 'ចៃដន្យ', qNew: 'បង្កើតលំហាត់ថ្មី', qHint: '១. មើលតម្រុយ', qReveal: '២. បង្ហាញចម្លើយ',
        qHidden: 'លាក់ចម្លើយ', qHintTitle: 'បង្ហាញតម្រុយ', qShown: 'បង្ហាញចម្លើយ',
        qPrompt: 'កំណត់អាស៊ីមតូត និងសមីការនៃក្រាបនេះ៖', qHintLbl: 'អាស៊ីមតូត / ដែនកំណត់', qAnswerLbl: 'សមីការអនុគមន៍'
      }
    },
    quiz: {
      [ID]: {
        q: 'តើអនុគមន៍ហូម៉ូក្រាហ្វិក $y = \\frac{2x + 1}{x - 1}$ មានអាស៊ីមតូតឈរ និងអាស៊ីមតូតដេកជាបន្ទាត់ណា?',
        options: ['$x = 1$ និង $y = 2$', '$x = -1$ និង $y = 2$', '$x = 2$ និង $y = 1$'],
        answer: 0,
        explain: 'ភាគបែង $x - 1 = 0 \\Rightarrow x = 1$ (អាស៊ីមតូតឈរ) និង $\\lim_{x\\to\\pm\\infty}\\frac{2x+1}{x-1} = 2 \\Rightarrow y = 2$ (អាស៊ីមតូតដេក)។'
      }
    }
  });

  GeoLab.registerLesson({
    id: ID, section: '2d', category: 'conics', grade: { from: 11, to: 12 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ២ បើក «បង្ហាញ y = eˣ និង y = x» ដើម្បីមើលភាពឆ្លុះគ្នារវាង $\\ln x$ និង $e^x$' }, test: (r) => r.mode === 2 && r.showInv === true },
      { text: { km: 'ក្នុងរបៀប ៣ កែ $a, d$ ឱ្យផ្ចិតឆ្លុះ $I$ ស្ថិតត្រង់ $(2, 2)$' }, test: (r) => r.mode === 3 && r.va === 2 && r.ha === 2 },
      { text: { km: 'ក្នុងរបៀប ៦ ជ្រើស $f(x) = x - 1 - \\ln x$ ដើម្បីសង្កេតផ្ទៃក្រឡា $S = 1$ លើ $[1, e]$' }, test: (r) => r.mode === 6 && r.preset === 'ln1' }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការអូស',
        hint: 'អូសស្លាយឌើរ $a, b, c, d$ ឬចុច ▶ លេងចលនា ដើម្បីសង្កេតអាស៊ីមតូត ដែនកំណត់ បរមា និងផ្ទៃក្រឡាអាំងតេក្រាលភ្លាមៗ',
        rows: rowsOf('km')
      }
    },
    text: {
      km: {
        title: 'ក្រាបអនុគមន៍ (ថ្នាក់ទី ១១–១២)',
        intro: 'ការសិក្សាអថេរភាព សង់ក្រាបអនុគមន៍ និងគណនាផ្ទៃក្រឡាដោយអាំងតេក្រាលជាជំពូកសំខាន់បំផុតក្នុងថ្នាក់ទី ១១–១២ និងប្រឡងបាក់ឌុប (៣០ ពិន្ទុ)។ មេរៀននេះជួយឱ្យសិស្សមើលឃើញអនុគមន៍អិចស្ប៉ូណង់ស្យែល លោការីតនេប៉ែ ហូម៉ូក្រាហ្វិក អាស៊ីមតូតទ្រេត ពហុធា និងអនុគមន៍បាក់ឌុបស្តង់ដាដោយផ្ទាល់។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១ ($y = ae^{bx} + c$)៖ កែ $a, b, c$ និងអូសចំណុចប៉ះ $x_0$ ដើម្បីមើលអាស៊ីមតូតដេក $y = c$ និងកំណើន-តំណយ។',
          'របៀប ២ ($y = a\\ln(bx+c) + d$)៖ សង្កេតដែនកំណត់ $bx + c > 0$ អាស៊ីមតូតឈរ $x = -\\frac{c}{b}$ និងបើកភាពឆ្លុះជាមួយ $y = e^x$។',
          'របៀប ៣ ($y = \\frac{ax+b}{cx+d}$)៖ មើលអាស៊ីមតូតឈរ $x = -\\frac{d}{c}$ អាស៊ីមតូតដេក $y = \\frac{a}{c}$ និងផ្ចិតឆ្លុះ $I$។',
          'របៀប ៤ ($y = ax + b + \\frac{c}{x - d}$)៖ មើលអាស៊ីមតូតឈរ $x = d$ អាស៊ីមតូតទ្រេត $y = ax + b$ និងចំណុចបរមា។',
          'របៀប ៥–៦៖ សង្កេតក្រាបពហុធា-ប្រភាគពិសេស និងសិក្សាអនុគមន៍បាក់ឌុប Exp & Ln ព្រមទាំងផ្ទៃក្រឡា $S = \\int_a^b |f(x)-y_D|\\,dx$។',
          'របៀប ៧៖ អនុវត្តលំហាត់ទស្សន៍ទាយអាស៊ីមតូត និងសមីការក្រាប (Quiz)។'
        ],
        property: 'លក្ខណៈសំខាន់៖ ក្រាប $y = e^x$ និង $y = \\ln x$ ឆ្លុះគ្នាធៀបនឹង $y = x$ ហើយក្នុងលំហាត់បាក់ឌុប ផ្ទៃក្រឡាផ្នែកខណ្ឌដោយ $(C)$, $(D)$ និង $x = a, x = b$ គឺ $S = \\int_a^b |f(x) - y_D(x)|\\,dx$។',
        facts: [
          ['អិចស្ប៉ូណង់ស្យែល', '$y = ae^{bx} + c$ · អាស៊ីមតូតដេក $y = c$'],
          ['លោការីតនេប៉ែ', '$y = a\\ln(bx+c)+d$ · $bx+c > 0$, $x = -\\frac{c}{b}$'],
          ['ហូម៉ូក្រាហ្វិក', '$x = -\\frac{d}{c}$ (ឈរ) · $y = \\frac{a}{c}$ (ដេក)'],
          ['បាក់ឌុប Exp & Ln', '$S = \\int_a^b |f(x) - y_D(x)|\\,dx$ · ឧ. $\\int_0^1 e^{-x}dx = 1 - e^{-1}$']
        ],
        summary: [
          'អាស៊ីមតូតដេកកើតឡើងពេល $\\lim_{x\\to\\pm\\infty} f(x) = y_0$ ហើយអាស៊ីមតូតឈរកើតឡើងពេល $\\lim_{x\\to x_0} f(x) = \\pm\\infty$។',
          'អាស៊ីមតូតទ្រេត $y = ax + b$ ផ្ទៀងផ្ទាត់ $\\lim_{x\\to\\pm\\infty}[f(x) - (ax + b)] = 0$។',
          'ចំណុចបរមាកើតឡើងត្រង់ $f\'(x) = 0$ ដែលដេរីវេប្តូរសញ្ញា និងមានបន្ទាត់ប៉ះដេក។',
          'ផ្ទៃក្រឡារវាងក្រាប $(C)$ និងអាស៊ីមតូត $(D)$ លើ $[a, b]$ គណនាដោយ $S = \\int_a^b |f(x) - y_D(x)|\\,dx$។'
        ],
        realLife: 'ក្រាបអិចស្ប៉ូណង់ស្យែល លោការីត និងអាំងតេក្រាលផ្ទៃក្រឡាប្រើក្នុងការគណនាការប្រាក់សមាស ការបំបែកវិទ្យុសកម្ម ប្រូបាប៊ីលីតេ និងវិស្វកម្ម។'
      }
    }
  });

  /* ---------- English (EN) — 0 Khmer characters ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [ID]: 'Function grapher: exponential, natural logarithm, homographic, oblique asymptote, polynomials, Bac II study and practice quiz' },
    figToggle: {
      [ID]: {
        modes: [
          '1. Exponential Function',
          '2. Natural Logarithm',
          '3. Homographic Rational',
          '4. Oblique Asymptote Rational',
          '5. Polynomials & Classic Curves',
          '6. Bac II Function Study — Exp & Ln',
          '7. Interactive Graph Quiz'
        ],
        modeLabel: 'Select mode', prevMode: 'Previous mode', nextMode: 'Next mode',
        animPlay: '▶ Play animation', animPause: '⏸ Pause',
        showInv: 'Overlay y = eˣ & y = x', noExt: 'None',
        qRand: 'Random', qNew: 'New Problem', qHint: '1. Show Hint', qReveal: '2. Reveal Answer',
        qHidden: 'Answer hidden', qHintTitle: 'Hint shown', qShown: 'Solution revealed',
        qPrompt: 'Identify the asymptotes & equation of this curve:', qHintLbl: 'Asymptotes / Domain', qAnswerLbl: 'Equation'
      }
    },
    quiz: {
      [ID]: {
        q: 'What are the vertical and horizontal asymptotes of $y = \\frac{2x + 1}{x - 1}$?',
        options: ['$x = 1$ and $y = 2$', '$x = -1$ and $y = 2$', '$x = 2$ and $y = 1$'],
        answer: 0,
        explain: 'Setting $x - 1 = 0$ gives vertical asymptote $x = 1$, and $\\lim_{x\\to\\pm\\infty}\\frac{2x+1}{x-1} = 2$ gives horizontal asymptote $y = 2$.'
      }
    }
  });

  GeoLab.extendLesson('en', ID, {
    challenges: [
      'In Mode 2 toggle “Overlay y = eˣ & y = x” to observe inverse symmetry between $\\ln x$ and $e^x$',
      'In Mode 3 adjust $a, d$ so that the symmetry center $I$ lies at $(2, 2)$',
      'In Mode 6 select $f(x) = x - 1 - \\ln x$ to observe the area $S = 1$ on $[1, e]$'
    ],
    live: {
      heading: 'Values change as you explore',
      hint: 'Move sliders $a, b, c, d$ or press ▶ Play animation to inspect asymptotes, domains, extrema, and integral areas live',
      rows: rowsOf('en')
    },
    text: {
      title: 'Function Grapher (Grade 11–12)',
      intro: 'Curve sketching, asymptote analysis, and integral area computation are core topics in Grades 11–12 calculus and the Cambodian Bac II exam. This interactive grapher covers exponential, logarithmic, homographic, oblique-asymptote rational, classic curves, and standard Bac II Exp & Ln studies.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1 ($y = ae^{bx} + c$): adjust $a, b, c$ and drag tangent point $x_0$ to see horizontal asymptote $y = c$ and growth vs decay.',
        'Mode 2 ($y = a\\ln(bx+c) + d$): inspect domain $bx + c > 0$, vertical asymptote $x = -\\frac{c}{b}$, and inverse symmetry with $y = e^x$.',
        'Mode 3 ($y = \\frac{ax+b}{cx+d}$): view vertical asymptote $x = -\\frac{d}{c}$, horizontal asymptote $y = \\frac{a}{c}$, and symmetry center $I$.',
        'Mode 4 ($y = ax + b + \\frac{c}{x - d}$): explore vertical asymptote $x = d$, oblique asymptote $y = ax + b$, and local extrema.',
        'Modes 5–6: explore classic curves and Cambodian Bac II Exp & Ln exam functions with shaded integral area $S = \\int_a^b |f(x) - y_D|\\,dx$.',
        'Mode 7: test curve and asymptote recognition in the 2-stage interactive quiz.'
      ],
      property: 'Key property: $y = e^x$ and $y = \\ln x$ reflect across $y = x$, and the area bounded by $(C)$, $(D)$, $x = a$, and $x = b$ is $S = \\int_a^b |f(x) - y_D(x)|\\,dx$.',
      facts: [
        ['Exponential', '$y = ae^{bx} + c$ · horizontal asymptote $y = c$'],
        ['Natural logarithm', '$y = a\\ln(bx+c)+d$ · $bx+c > 0$, $x = -\\frac{c}{b}$'],
        ['Homographic', '$x = -\\frac{d}{c}$ (vertical) · $y = \\frac{a}{c}$ (horizontal)'],
        ['Bac II Exp & Ln', '$S = \\int_a^b |f(x) - y_D(x)|\\,dx$ · e.g. $\\int_0^1 e^{-x}dx = 1 - e^{-1}$']
      ],
      summary: [
        'Horizontal asymptotes satisfy $\\lim_{x\\to\\pm\\infty} f(x) = y_0$ and vertical asymptotes occur where $\\lim_{x\\to x_0} f(x) = \\pm\\infty$.',
        'An oblique asymptote $y = ax + b$ satisfies $\\lim_{x\\to\\pm\\infty}[f(x) - (ax + b)] = 0$.',
        'Local extrema occur where $f\'(x) = 0$ changes sign, marked by a horizontal tangent.',
        'The integral area between $(C)$ and $(D)$ on $[a, b]$ is $S = \\int_a^b |f(x) - y_D(x)|\\,dx$.'
      ],
      realLife: 'Exponential, logarithmic, and integral area curves model compound interest, radioactive decay, probability distributions, and engineering systems.'
    }
  });
})();
