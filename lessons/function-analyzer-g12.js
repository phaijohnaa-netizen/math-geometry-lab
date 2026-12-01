/* មេរៀនថ្នាក់ទី ១១–១២ — ម៉ាស៊ីនវិភាគ និងសង់ក្រាបអនុគមន៍ស្វ័យប្រវត្តិ (function-analyzer-g12, Lesson #48)
   ត្រូវផ្ទុកក្រោម app.js និង function-analyzer-engine.js (ប្រើ GeoLab, Construct2D.helpers, FunctionAnalyzerEngine) */
(function () {
  'use strict';

  const E = window.FunctionAnalyzerEngine;
  const { W, H: HT, el, text, clamp } = Construct2D.helpers;
  const BLUE = '#2563eb', GREEN = '#059669', RED = '#dc2626', ORANGE = '#ea580c', PURP = '#7c3aed', SLATE = '#64748b';
  const OX = 200, OY = 150, SC = 24;
  const pxX = (x) => OX + x * SC;
  const pxY = (y) => OY - y * SC;
  const toPx = (x, y) => ({ x: pxX(x), y: pxY(y) });
  const clean0 = (v) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 100) / 100);
  const fm2 = (v) => { const r = clean0(v); return r === 0 ? '0' : String(r); };
  const sNum = (v) => { const r = clean0(v); return r < 0 ? '−' + fm2(-r) : fm2(r); };
  const mathHtml = (tex, display) => (window.renderMathTex ? window.renderMathTex(tex, display) : String(tex));
  const mv = (tex, plain) => ({ tex, plain });
  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;

  const line = (svg, stroke, w, extra) => el('line', Object.assign({ stroke, 'stroke-width': w || 2, 'stroke-linecap': 'round' }, extra || {}), svg);
  const lbl = (svg, str, extra) => text(str, Object.assign({ 'font-size': 11.5, 'font-style': 'normal', 'font-weight': 700, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 3.5, 'paint-order': 'stroke' }, extra || {}), svg);
  const setPt = (c, p) => { c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1)); };
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x.toFixed(1)); l.setAttribute('y1', p.y.toFixed(1)); l.setAttribute('x2', q.x.toFixed(1)); l.setAttribute('y2', q.y.toFixed(1)); };
  const place = (t, x, y) => { t.setAttribute('x', clamp(x, 18, W - 18)); t.setAttribute('y', clamp(y + 4, 14, HT - 6)); };
  const vis = (n, on) => { n.style.display = on ? '' : 'none'; };

  /** បង្កើត SVG path ដោយបំបែកដាច់ស្វ័យប្រវត្តិត្រង់គ្រប់ VA និងក្រៅដែនកំណត់ (0 NaN, 0 jump line) */
  function buildCurvePath(fn, breaks) {
    const lo = -8.2, hi = 8.2, N = 320, step = (hi - lo) / N;
    const brks = breaks || [];
    let d = '', pen = false, prevX = null, prevY = null;
    for (let i = 0; i <= N; i++) {
      const x = lo + i * step;
      if (brks.some((b) => Math.abs(x - b) < 0.045)) { pen = false; prevX = x; prevY = null; continue; }
      const y = fn(x);
      if (y === null || !Number.isFinite(y) || Math.abs(y) > 7.4) { pen = false; prevX = x; prevY = null; continue; }
      const crossed = prevX !== null && brks.some((b) => (prevX < b && x > b) || (prevX > b && x < b));
      const jumped = prevY !== null && Math.abs(y - prevY) > 6.2;
      if (crossed || jumped) pen = false;
      const px = pxX(x), py = pxY(y);
      if (!Number.isFinite(px) || !Number.isFinite(py)) { pen = false; prevX = x; prevY = null; continue; }
      d += (pen ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1) + ' ';
      pen = true; prevX = x; prevY = y;
    }
    return d.trim();
  }

  function buildShadePath(fn, yRef, lo, hi, breaks) {
    if (hi <= lo + 1e-4) return '';
    const brks = breaks || [];
    if (brks.some((b) => b > lo + 1e-3 && b < hi - 1e-3)) return '';
    const M = 64, top = [], bot = [];
    for (let i = 0; i <= M; i++) {
      const x = lo + ((hi - lo) * i) / M;
      const fv = fn(x), dv = yRef(x);
      if (fv === null || dv === null || !Number.isFinite(fv) || !Number.isFinite(dv)) continue;
      top.push(toPx(x, clamp(fv, -6.4, 6.4)));
      bot.push(toPx(x, clamp(dv, -6.4, 6.4)));
    }
    if (top.length < 2) return '';
    let d = `M${top[0].x.toFixed(1)} ${top[0].y.toFixed(1)}`;
    for (let i = 1; i < top.length; i++) d += ` L${top[i].x.toFixed(1)} ${top[i].y.toFixed(1)}`;
    for (let i = bot.length - 1; i >= 0; i--) d += ` L${bot[i].x.toFixed(1)} ${bot[i].y.toFixed(1)}`;
    return d + ' Z';
  }

  function coordSvg(stage, aria) {
    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': aria || 'function-analyzer-graph' });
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

  /** បង្កើតតារាងអថេរភាព HTML + KaTeX ស្អាត (មាន || និង ↗ / ↘) */
  function renderVariationTableHtml(analysis, L) {
    const vt = analysis.variation;
    const nodes = vt.nodes, segs = vt.segments;
    const showG = !!analysis.aux && segs.some((s) => s.gSign !== null);
    const cellX = [], cellG = [], cellD = [], cellF = [];

    for (let i = 0; i < nodes.length; i++) {
      const nd = nodes[i];
      const isBar = nd.derivMark === '||';
      const barCls = isBar ? ' class="fa-vt-bar"' : '';
      cellX.push(`<td${barCls}>${mathHtml(nd.xTex)}</td>`);
      if (showG) cellG.push(`<td${barCls}>${isBar ? '<span class="fa-dbar">||</span>' : (nd.derivMark === '0' ? '0' : '')}</td>`);
      cellD.push(`<td${barCls}>${isBar ? '<span class="fa-dbar">||</span>' : (nd.derivMark === '0' ? '0' : '')}</td>`);

      if (nd.type === 'crit') {
        const cls = nd.kind === 'max' ? 'fa-vt-top' : nd.kind === 'min' ? 'fa-vt-bot' : '';
        cellF.push(`<td class="${cls}">${mathHtml(nd.fTex)}</td>`);
      } else if (nd.type === 'break') {
        cellF.push(`<td class="fa-vt-bar"><span class="fa-vt-split"><span>${mathHtml(nd.leftLimTex)}</span><span class="fa-dbar">||</span><span>${mathHtml(nd.rightLimTex)}</span></span></td>`);
      } else {
        const limT = nd.rightLimTex || nd.leftLimTex || '';
        cellF.push(`<td${barCls}>${isBar ? '<span class="fa-dbar">||</span> ' : ''}${limT ? mathHtml(limT) : ''}</td>`);
      }

      if (i < segs.length) {
        const sg = segs[i];
        cellX.push('<td class="fa-vt-sp"></td>');
        if (showG) cellG.push(`<td class="fa-vt-sign">${sg.gSign || ''}</td>`);
        cellD.push(`<td class="fa-vt-sign">${sg.sign}</td>`);
        const arrCls = sg.sign === '+' ? 'fa-vt-up' : 'fa-vt-dn';
        cellF.push(`<td class="fa-vt-arr ${arrCls}" aria-label="${sg.sign === '+' ? (L.inc || 'increasing') : (L.dec || 'decreasing')}">${sg.arrow}</td>`);
      }
    }

    const rowG = showG ? `<tr><th>${mathHtml('g(x)')}</th>${cellG.join('')}</tr>` : '';
    return `<div class="fa-vtable-wrap"><table class="fa-vtable"><tbody>
      <tr><th>${mathHtml('x')}</th>${cellX.join('')}</tr>
      ${rowG}
      <tr><th>${mathHtml("f'(x)")}</th>${cellD.join('')}</tr>
      <tr class="fa-vt-frow"><th>${mathHtml('f(x)')}</th>${cellF.join('')}</tr>
    </tbody></table></div>`;
  }

  /* =====================================================================
     Mount កម្មវិធីម៉ាស៊ីនវិភាគ និងសង់ក្រាបអនុគមន៍ស្វ័យប្រវត្តិ (Lesson #48)
     ===================================================================== */
  function mountAnalyzer(container, hooks) {
    const L = hooks.labels || {};
    const isKm = (L.lang || 'km') === 'km';
    let curAnalysis = null, activePresetId = 'exp1';
    let a = 0, b = 1, x0 = 0, showArea = true, showTan = false;

    const root = document.createElement('div'); root.className = 'fa-root';

    // ១. ប្រអប់បញ្ចូលរូបមន្ត + ប៊ូតុងវិភាគ
    const inputRow = document.createElement('form'); inputRow.className = 'fa-input-row';
    const fxLbl = document.createElement('label'); fxLbl.className = 'fa-fx-lbl'; fxLbl.innerHTML = mathHtml('f(x) =');
    const inp = document.createElement('input');
    inp.type = 'text'; inp.className = 'fa-input'; inp.spellcheck = false; inp.autocomplete = 'off';
    inp.placeholder = L.placeholder || 'e.g. (x^2-3x+3)/(x-1), x-1+exp(-x), x-1-ln(x)';
    inp.setAttribute('aria-label', L.inputAria || 'Function formula f(x)');
    const goBtn = document.createElement('button');
    goBtn.type = 'submit'; goBtn.className = 'fa-go-btn'; goBtn.textContent = L.analyzeBtn || 'Analyze';
    inputRow.append(fxLbl, inp, goBtn);

    const errBox = document.createElement('div'); errBox.className = 'fa-error'; errBox.hidden = true; errBox.setAttribute('role', 'alert');

    // ២. ប៊ូតុងអនុគមន៍ស្តង់ដា ១០ (Bac II + French)
    const preWrap = document.createElement('div'); preWrap.className = 'fa-presets';
    const pBtns = E.PRESETS.map((p) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'fa-pre-btn'; btn.dataset.pre = p.id;
      btn.textContent = p.chip;
      btn.title = isKm ? p.labelKm : p.labelEn;
      btn.addEventListener('click', () => {
        anim.stop();
        activePresetId = p.id;
        inp.value = p.expr;
        runAnalyze(p.expr, p.id);
      });
      preWrap.appendChild(btn);
      return btn;
    });

    // ៣. ក្រាប SVG ស្វ័យប្រវត្តិ
    const svgWrap = document.createElement('div'); svgWrap.className = 'fa-svg-wrap';
    const svg = coordSvg(svgWrap, L.aria);
    const shadePath = el('path', { class: 'fa-shade', fill: 'rgba(37,99,235,0.20)', stroke: 'none' }, svg);
    const vaLines = [0, 1, 2, 3].map(() => line(svg, ORANGE, 1.8, { 'stroke-dasharray': '6 4' }));
    const asyLine = line(svg, GREEN, 1.8, { 'stroke-dasharray': '6 4' });
    const bndA = line(svg, PURP, 1.5, { 'stroke-dasharray': '3 3' });
    const bndB = line(svg, PURP, 1.5, { 'stroke-dasharray': '3 3' });
    const curvePath = el('path', { class: 'fa-curve', fill: 'none', stroke: BLUE, 'stroke-width': 2.8, 'stroke-linecap': 'round' }, svg);
    const tanLine = line(svg, GREEN, 1.8, { 'stroke-dasharray': '4 3' });
    const tanDot = el('circle', { r: 4.5, fill: GREEN, stroke: '#fff', 'stroke-width': 1.5 }, svg);
    const extTans = [0, 1, 2].map(() => line(svg, RED, 1.6, { 'stroke-dasharray': '4 3' }));
    const extDots = [0, 1, 2].map(() => el('circle', { r: 4.5, fill: RED, stroke: '#fff', 'stroke-width': 1.5 }, svg));
    const lAsy = lbl(svg, '', { fill: GREEN, 'font-size': 11 });
    const lS = lbl(svg, 'S', { fill: BLUE, 'font-size': 12.5 });

    // ៤. ស្លាយឌើរ (a, b, x0) — អានតម្លៃថ្មីមុន anim.stop()
    const slWrap = document.createElement('div'); slWrap.className = 'sliders fa-sliders';
    const slRefs = {};
    [
      { key: 'a', label: 'a', min: -3, max: 3.8, step: 0.02, val: 0 },
      { key: 'b', label: 'b', min: -2.8, max: 4, step: 0.02, val: 1 },
      { key: 'x0', label: 'x₀', min: -5, max: 5, step: 0.1, val: 0 }
    ].forEach((sp) => {
      const row = document.createElement('label'); row.className = 'slider-row';
      const nm = document.createElement('span'); nm.className = 'sl-name'; nm.textContent = sp.label;
      const ri = document.createElement('input');
      ri.type = 'range'; ri.min = String(sp.min); ri.max = String(sp.max); ri.step = String(sp.step); ri.value = String(sp.val);
      ri.setAttribute('aria-label', sp.label);
      const out = document.createElement('output'); out.className = 'sl-out'; out.textContent = sNum(sp.val);
      ri.addEventListener('input', () => {
        const nv = +ri.value;
        anim.stop();
        if (sp.key === 'a') {
          a = nv;
          if (curAnalysis && b <= a + 0.08) {
            b = clamp(clean0(a + 0.2), curAnalysis.bounds.bMin + 0.2, curAnalysis.bounds.bMax);
            setSl('b', b);
          }
        } else if (sp.key === 'b') {
          b = nv;
          if (curAnalysis && b <= a + 0.08) {
            a = clamp(clean0(b - 0.2), curAnalysis.bounds.bMin, curAnalysis.bounds.bMax - 0.2);
            setSl('a', a);
          }
        } else {
          x0 = nv;
        }
        out.textContent = sNum(nv);
        renderGraphAndArea();
      });
      row.append(nm, ri, out); slWrap.appendChild(row);
      slRefs[sp.key] = { inp: ri, out, row };
    });
    function setSl(k, v) { slRefs[k].inp.value = String(v); slRefs[k].out.textContent = sNum(v); }
    function cfgSl(k, mn, mx) { slRefs[k].inp.min = String(mn); slRefs[k].inp.max = String(mx); }

    // ៥. ប៊ូតុងបញ្ជា (Play/Pause, Toggle Area, Toggle Tangent, Reset)
    const anim = makeAnim(L, (t) => {
      if (!curAnalysis) return;
      const w = t < 0.5 ? ease(t * 2) : ease((1 - t) * 2);
      if (showArea) {
        const bLo = Math.min(curAnalysis.bounds.bMax - 0.1, a + 0.15);
        b = clean0(lerp(bLo, curAnalysis.bounds.bMax, w));
        setSl('b', b);
      } else if (showTan) {
        x0 = clean0(lerp(curAnalysis.bounds.bMin, curAnalysis.bounds.bMax, w));
        setSl('x0', x0);
      }
      renderGraphAndArea();
    }, () => {
      if (!curAnalysis) return;
      b = clamp(Math.round(b * 20) / 20, a + 0.1, curAnalysis.bounds.bMax);
      setSl('b', b); renderGraphAndArea();
    }, 5200);

    const bArea = document.createElement('button'); bArea.type = 'button'; bArea.className = 'fa-area-btn';
    bArea.textContent = L.toggleArea || 'Area S';
    bArea.addEventListener('click', () => { anim.stop(); showArea = !showArea; syncToggles(); renderGraphAndArea(); });

    const bTan = document.createElement('button'); bTan.type = 'button'; bTan.className = 'fa-tan-btn';
    bTan.textContent = L.toggleTan || 'Tangent x₀';
    bTan.addEventListener('click', () => { anim.stop(); showTan = !showTan; syncToggles(); renderGraphAndArea(); });

    const bReset = document.createElement('button'); bReset.type = 'button'; bReset.className = 'btn-reset';
    bReset.textContent = L.reset || 'Reset';
    bReset.addEventListener('click', () => {
      anim.stop();
      showArea = true; showTan = false;
      activePresetId = 'exp1';
      const p0 = E.PRESETS.find((p) => p.id === 'exp1') || E.PRESETS[0];
      inp.value = p0.expr;
      runAnalyze(p0.expr, p0.id);
    });

    const ctrlBar = document.createElement('div'); ctrlBar.className = 'fig-controls fa-controls';
    ctrlBar.append(anim.btn, bArea, bTan, bReset);

    // ៦. បន្ទះវិភាគ ៥ ជំហាន (Domain, Limits/Asymptotes, Derivative/g(x), Variation Table, Area)
    const cardsBox = document.createElement('div'); cardsBox.className = 'fa-cards';

    function syncToggles() {
      bArea.setAttribute('aria-pressed', String(showArea));
      bTan.setAttribute('aria-pressed', String(showTan));
      slRefs.a.row.style.display = showArea ? '' : 'none';
      slRefs.b.row.style.display = showArea ? '' : 'none';
      slRefs.x0.row.style.display = showTan ? '' : 'none';
    }

    function renderAnalysisCards(an, areaObj) {
      const auxHtml = an.aux
        ? `<div class="fa-aux">
            <div class="fa-aux-title">${L.auxTitle || 'Auxiliary function g(x)'}</div>
            <div class="fa-math-line">${mathHtml(an.aux.gTex)} &nbsp;·&nbsp; ${mathHtml(an.aux.gpTex)} &nbsp;·&nbsp; ${mathHtml(an.aux.rootTex)}</div>
            <div class="fa-aux-note">${isKm ? an.aux.signKm : an.aux.signEn}</div>
          </div>`
        : '';
      const posHtml = an.positionTex
        ? `<div class="fa-sub-line"><strong>${L.posLbl || 'Relative position'}:</strong> ${mathHtml(an.positionTex)}</div>`
        : '';
      cardsBox.innerHTML = `
        <div class="fa-card">
          <div class="fa-card-h">${L.step1 || '1. Domain'}</div>
          <div class="fa-math-line">${mathHtml(an.eqTex)} &nbsp;·&nbsp; ${mathHtml(an.domain.domainTex)}</div>
        </div>
        <div class="fa-card">
          <div class="fa-card-h">${L.step2 || '2. Limits & Asymptotes'}</div>
          <div class="fa-math-line">${mathHtml(an.limitsTex)}</div>
          <div class="fa-sub-line"><strong>${L.asyLbl || 'Asymptotes'}:</strong> ${mathHtml(an.asymptotesTex)}</div>
          ${posHtml}
        </div>
        <div class="fa-card">
          <div class="fa-card-h">${L.step3 || "3. Derivative f'(x) & Sign"}</div>
          <div class="fa-math-line">${mathHtml(an.derivTex)}</div>
          ${auxHtml}
        </div>
        <div class="fa-card">
          <div class="fa-card-h">${L.step4 || '4. Variation Table'}</div>
          ${renderVariationTableHtml(an, L)}
        </div>
        <div class="fa-card fa-area-card">
          <div class="fa-card-h">${L.step5 || '5. Integral Area'}</div>
          <div class="fa-math-line fa-area-val">${mathHtml(areaObj.tex)}</div>
        </div>`;
    }

    function renderGraphAndArea() {
      const an = curAnalysis;
      if (!an || !an.ok) return;
      curvePath.setAttribute('d', buildCurvePath(an.evalFn, an.domain.domainBreaks));

      // អាស៊ីមតូតឈរ (VA)
      vaLines.forEach((vl, i) => {
        const va = an.limits.vas[i];
        const show = !!va && Math.abs(va.x) <= 7.8;
        vis(vl, show);
        if (show) setLine(vl, toPx(va.x, -6), toPx(va.x, 6));
      });

      // អាស៊ីមតូតដេក / ទ្រេត (D)
      const hasRef = !!an.refLine;
      vis(asyLine, hasRef); vis(lAsy, hasRef);
      if (hasRef) {
        setLine(asyLine, toPx(-8, an.refLine.fn(-8)), toPx(8, an.refLine.fn(8)));
        lAsy.textContent = an.refLine.lbl;
        place(lAsy, W - 46, pxY(clamp(an.refLine.fn(5), -4.8, 4.8)) + 14);
      }

      // ចំណុចបរមា + បន្ទាត់ប៉ះដេក
      extDots.forEach((dot, i) => {
        const c = an.variation.crits[i];
        const show = !!c && Math.abs(c.x) <= 7.5 && Math.abs(c.y) <= 5.6;
        vis(dot, show); vis(extTans[i], show);
        if (show) {
          setPt(dot, toPx(c.x, c.y));
          setLine(extTans[i], toPx(c.x - 0.85, c.y), toPx(c.x + 0.85, c.y));
        }
      });

      // បន្ទាត់ប៉ះត្រង់ x0
      const y0 = showTan ? an.evalFn(x0) : null;
      const slp = showTan ? an.derivFn(x0) : null;
      const validTan = showTan && y0 !== null && slp !== null && Number.isFinite(y0) && Number.isFinite(slp) && Math.abs(y0) <= 5.8;
      vis(tanLine, validTan); vis(tanDot, validTan);
      if (validTan) {
        setPt(tanDot, toPx(x0, y0));
        const dx = 1.8 / Math.max(1, Math.min(4, Math.abs(slp)));
        setLine(tanLine, toPx(x0 - dx, y0 - slp * dx), toPx(x0 + dx, y0 + slp * dx));
      }

      // ផ្ទៃក្រឡាអាំងតេក្រាល S
      const areaObj = E.computeArea(an, a, b);
      const yRef = an.refLine ? an.refLine.fn : () => 0;
      const lo = Math.min(a, b), hi = Math.max(a, b);
      const sPath = showArea ? buildShadePath(an.evalFn, yRef, lo, hi, an.domain.domainBreaks) : '';
      shadePath.setAttribute('d', sPath);
      const fLo = an.evalFn(lo), fHi = an.evalFn(hi);
      const showBnd = showArea && !!sPath && fLo !== null && fHi !== null;
      vis(bndA, showBnd); vis(bndB, showBnd); vis(lS, showBnd);
      if (showBnd) {
        setLine(bndA, toPx(lo, clamp(fLo, -6.2, 6.2)), toPx(lo, clamp(yRef(lo), -6.2, 6.2)));
        setLine(bndB, toPx(hi, clamp(fHi, -6.2, 6.2)), toPx(hi, clamp(yRef(hi), -6.2, 6.2)));
        const mx = 0.5 * (lo + hi), mf = an.evalFn(mx);
        if (mf !== null && Number.isFinite(mf)) place(lS, pxX(mx), pxY(clamp(0.5 * (mf + yRef(mx)), -5.2, 5.2)));
      }

      // ធ្វើបច្ចុប្បន្នភាពកាតផ្ទៃក្រឡា
      const areaEl = cardsBox.querySelector('.fa-area-val');
      if (areaEl) areaEl.innerHTML = mathHtml(areaObj.tex);

      if (hooks.onUpdate) {
        hooks.onUpdate({
          fa_eq: mv(an.eqTex, an.expr),
          fa_dom: mv(an.domain.domainTex, an.domain.domainTex),
          fa_asy: mv(an.asymptotesTex, an.refLine ? an.refLine.lbl : '—'),
          fa_deriv: mv(an.derivTex, an.expr),
          fa_area: mv(areaObj.tex, areaObj.plain)
        }, { preset: activePresetId, hasAux: !!an.aux, custom: !an.preset, area: areaObj.value });
      }
    }

    function runAnalyze(rawExpr, presetId) {
      const an = E.analyzeFunction(rawExpr, presetId);
      if (!an.ok) {
        errBox.textContent = isKm ? an.errorKm : an.errorEn;
        errBox.hidden = false;
        return;
      }
      errBox.hidden = true;
      curAnalysis = an;
      activePresetId = an.preset ? an.preset.id : null;
      pBtns.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.pre === activePresetId)));

      cfgSl('a', an.bounds.bMin, an.bounds.bMax - 0.2);
      cfgSl('b', an.bounds.bMin + 0.2, an.bounds.bMax);
      cfgSl('x0', Math.max(-6, an.bounds.bMin), Math.min(6, an.bounds.bMax));
      a = an.bounds.defA; b = an.bounds.defB;
      x0 = clamp(an.variation.crits.length ? an.variation.crits[0].x : an.bounds.defA, -5, 5);
      setSl('a', a); setSl('b', b); setSl('x0', x0);

      syncToggles();
      const areaObj = E.computeArea(an, a, b);
      renderAnalysisCards(an, areaObj);
      renderGraphAndArea();
    }

    inputRow.addEventListener('submit', (ev) => {
      ev.preventDefault();
      anim.stop();
      runAnalyze(inp.value, null);
    });

    root.append(inputRow, errBox, preWrap, svgWrap, slWrap, ctrlBar, cardsBox);
    container.appendChild(root);

    // ចាប់ផ្ដើមដោយអនុគមន៍បាក់ឌុប exp1 (x - 1 + e^-x)
    const initP = E.PRESETS.find((p) => p.id === 'exp1') || E.PRESETS[0];
    inp.value = initP.expr;
    runAnalyze(initP.expr, initP.id);

    Construct2D.cleanup = () => anim.kill();
  }

  const ID = 'function-analyzer-g12';
  Construct2D.register(ID, mountAnalyzer);

  /* ---------- តារាងតម្លៃផ្ទាល់ (KM/EN) ---------- */
  const SPEC = [
    ['fa_eq', 'អនុគមន៍ $f(x)$', 'Function $f(x)$'],
    ['fa_dom', 'ដែនកំណត់ $\\mathcal{D}$', 'Domain $\\mathcal{D}$'],
    ['fa_asy', 'អាស៊ីមតូត', 'Asymptotes'],
    ['fa_deriv', 'ដេរីវេ $f\'(x)$', 'Derivative $f\'(x)$'],
    ['fa_area', 'ផ្ទៃក្រឡា $\\mathcal{S}$', 'Integral area $\\mathcal{S}$']
  ];
  const rowsOf = (lang) => SPEC.map(([key, km, en]) => ({ key, label: lang === 'km' ? km : en }));

  /* ---------- ភាសាខ្មែរ (KM) ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [ID]: 'ម៉ាស៊ីនវិភាគ និងសង់ក្រាបអនុគមន៍ស្វ័យប្រវត្តិ៖ ដែនកំណត់ លីមីត អាស៊ីមតូត ដេរីវេ តារាងអថេរភាព និងផ្ទៃក្រឡា' },
    figToggle: {
      [ID]: {
        lang: 'km',
        placeholder: 'បញ្ចូលរូបមន្ត ឧ. (x^2-3x+3)/(x-1) ឬ x-1+exp(-x)',
        inputAria: 'រូបមន្តអនុគមន៍ f(x)',
        analyzeBtn: 'វិភាគ និងសង់ក្រាប',
        animPlay: '▶ លេងចលនា', animPause: '⏸ ផ្អាក',
        toggleArea: 'ផ្ទៃក្រឡា S', toggleTan: 'បន្ទាត់ប៉ះ x₀',
        step1: '១. ដែនកំណត់ (Domain)',
        step2: '២. លីមីត អាស៊ីមតូត និងទីតាំងធៀប',
        step3: '៣. ដេរីវេ f\'(x) និងសញ្ញា',
        step4: '៤. តារាងអថេរភាព (Variation Table)',
        step5: '៥. ផ្ទៃក្រឡាអាំងតេក្រាល S',
        asyLbl: 'អាស៊ីមតូត', posLbl: 'ទីតាំងធៀប',
        auxTitle: 'អនុគមន៍ជំនួយ g(x) សម្រាប់សិក្សាសញ្ញា f\'(x)',
        inc: 'កើន', dec: 'ចុះ'
      }
    },
    quiz: {
      [ID]: {
        q: 'សម្រាប់អនុគមន៍ $f(x) = \\dfrac{x^2 - 3x + 3}{x - 1}$ តើអាស៊ីមតូតទ្រេត $(D)$ មានសមីការដូចម្ដេច?',
        options: ['$y = x - 2$', '$y = x + 2$', '$y = x - 3$'],
        answer: 0,
        explain: 'ចែកពហុធាបាន $f(x) = x - 2 + \\dfrac{1}{x - 1}$ ដូច្នេះ $\\lim_{x\\to\\pm\\infty}[f(x)-(x-2)] = 0 \\Rightarrow (D): y = x - 2$។'
      }
    }
  });

  GeoLab.registerLesson({
    id: ID, section: '2d', category: 'conics', grade: { from: 11, to: 12 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ជ្រើសអនុគមន៍សនិទាន $\\dfrac{x^2 - 3x + 3}{x - 1}$ ដើម្បីមើលអាស៊ីមតូតទ្រេត $y = x - 2$ និងបរមា ២' }, test: (r) => r.preset === 'rat2' },
      { text: { km: 'ជ្រើសអនុគមន៍ដែលមានអនុគមន៍ជំនួយ $g(x)$ (ឧ. $(x-1)e^x - x$ ឬ $x - \\dfrac{1+2\\ln x}{x}$)' }, test: (r) => r.hasAux === true },
      { text: { km: 'វាយរូបមន្តផ្ទាល់ខ្លួនក្នុងប្រអប់បញ្ចូល (ឧ. `x*ln(x)-x` ឬ `(3x-1)/(x+2)`) រួចចុច «វិភាគ និងសង់ក្រាប»' }, test: (r) => r.custom === true }
    ],
    live: {
      km: {
        heading: 'សង្ខេបលទ្ធផលវិភាគផ្ទាល់',
        hint: 'វាយរូបមន្តអនុគមន៍ណាមួយ ឬជ្រើសគំរូបាក់ឌុប ១០ ខាងឆ្វេង ដើម្បីមើលដែនកំណត់ អាស៊ីមតូត តារាងអថេរភាព និងក្រាបភ្លាមៗ',
        rows: rowsOf('km')
      }
    },
    text: {
      km: {
        title: 'ម៉ាស៊ីនវិភាគ និងសង់ក្រាបអនុគមន៍ស្វ័យប្រវត្តិ (ថ្នាក់ទី ១១–១២)',
        intro: 'ឧបករណ៍វិភាគអនុគមន៍ស្វ័យប្រវត្តិតាមស្តង់ដាប្រឡងបាក់ឌុប (MoEYS) និងកម្មវិធីបារាំង (Terminale / Bac S)។ សិស្ស និងគ្រូអាចវាយរូបមន្តដោយផ្ទាល់ ឬជ្រើសគំរូ ១០ ដើម្បីទទួលបានដែនកំណត់ លីមីត អាស៊ីមតូត ដេរីវេ អនុគមន៍ជំនួយ $g(x)$ តារាងអថេរភាព និងក្រាបភ្លាមៗ។',
        stepsTitle: 'ជំហានសិក្សាអនុគមន៍ស្តង់ដា ៥',
        steps: [
          'កំណត់ដែនកំណត់ $\\mathcal{D}$៖ ភាគបែងខុសពីសូន្យ និងកន្សោមក្នុង $\\ln(\\cdot) > 0$។',
          'គណនាលីមីតចុងដែន កំណត់អាស៊ីមតូតឈរ ដេក ទ្រេត $(D): y = mx + p$ និងទីតាំងធៀបរវាង $(C)$ និង $(D)$។',
          'គណនាដេរីវេ $f\'(x)$ និងសិក្សាសញ្ញា (បើចាំបាច់ ប្រើអនុគមន៍ជំនួយ $g(x)$ ដើម្បីទាញសញ្ញា $f\'(x)$)។',
          'សង់តារាងអថេរភាពដោយបង្ហាញបន្ទាត់ពីរ $\\parallel$ ត្រង់ចំណុចមិនកំណត់ សញ្ញា $f\'(x)$ និងព្រួញកើន-ចុះ។',
          'សង់ក្រាប $(C)$ បន្ទាត់ប៉ះត្រង់ $x_0$ និងគណនាផ្ទៃក្រឡា $\\mathcal{S} = \\int_a^b |f(x) - y_D(x)|\\,dx$។'
        ],
        property: 'វិធីសាស្ត្រអនុគមន៍ជំនួយ៖ នៅពេលភាគយកនៃ $f\'(x)$ ជាកន្សោមលាយ $e^x$ ឬ $\\ln x$ (ដូច $g(x) = xe^x - 1$ ឬ $g(x) = x^2 - 1 + 2\\ln x$) គេសិក្សាអថេរភាព $g(x)$ មុន ដើម្បីកំណត់សញ្ញា $f\'(x)$។',
        facts: [
          ['សនិទាន ២/១', '$f(x) = \\dfrac{ax^2+bx+c}{dx+e} = mx + p + \\dfrac{r}{dx+e}$'],
          ['អាស៊ីមតូតទ្រេត', '$\\lim_{x\\to\\pm\\infty}[f(x) - (mx + p)] = 0$'],
          ['អនុគមន៍ជំនួយ', '$f\'(x) = g(x)$ ឬ $f\'(x) = \\dfrac{g(x)}{x^2}$'],
          ['ផ្ទៃក្រឡា', '$\\mathcal{S} = \\int_a^b |f(x) - y_D(x)|\\,dx$']
        ],
        summary: [
          'អាចវាយរូបមន្តប្រើ `x, e, pi, +, -, *, /, ^, exp(), ln(), sqrt(), abs(), sin(), cos()` ដោយសុវត្ថិភាព។',
          'ក្រាបបំបែកដាច់ស្វ័យប្រវត្តិត្រង់គ្រប់អាស៊ីមតូតឈរ និងក្រៅដែនកំណត់ $\\ln$។',
          'តារាងអថេរភាពបង្ហាញទាំងជួរ $g(x)$ (ពេលមានអនុគមន៍ជំនួយ) និង $f\'(x)$ ច្បាស់លាស់។'
        ],
        realLife: 'វិធីសាស្ត្រវិភាគអនុគមន៍ តារាងអថេរភាព និងអាំងតេក្រាលផ្ទៃក្រឡាជាមូលដ្ឋាននៃការបង្កើនប្រសិទ្ធភាពក្នុងសេដ្ឋកិច្ច រូបវិទ្យា និងវិស្វកម្ម។'
      }
    }
  });

  /* ---------- English (EN) — 0 Khmer characters ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [ID]: 'Automated function analyzer and grapher: domain, limits, asymptotes, derivative, variation table and integral area' },
    figToggle: {
      [ID]: {
        lang: 'en',
        placeholder: 'Enter formula e.g. (x^2-3x+3)/(x-1) or x-1+exp(-x)',
        inputAria: 'Function formula f(x)',
        analyzeBtn: 'Analyze & Plot',
        animPlay: '▶ Play animation', animPause: '⏸ Pause',
        toggleArea: 'Area S', toggleTan: 'Tangent x₀',
        step1: '1. Domain',
        step2: '2. Limits, Asymptotes & Position',
        step3: "3. Derivative f'(x) & Sign",
        step4: '4. Variation Table',
        step5: '5. Integral Area S',
        asyLbl: 'Asymptotes', posLbl: 'Relative position',
        auxTitle: "Auxiliary function g(x) for sign of f'(x)",
        inc: 'increasing', dec: 'decreasing'
      }
    },
    quiz: {
      [ID]: {
        q: 'What is the oblique asymptote $(D)$ of $f(x) = \\dfrac{x^2 - 3x + 3}{x - 1}$?',
        options: ['$y = x - 2$', '$y = x + 2$', '$y = x - 3$'],
        answer: 0,
        explain: 'Polynomial division gives $f(x) = x - 2 + \\dfrac{1}{x - 1}$, so $\\lim_{x\\to\\pm\\infty}[f(x)-(x-2)] = 0 \\Rightarrow (D): y = x - 2$.'
      }
    }
  });

  GeoLab.extendLesson('en', ID, {
    challenges: [
      'Select the rational preset $\\dfrac{x^2 - 3x + 3}{x - 1}$ to inspect oblique asymptote $y = x - 2$ and its 2 extrema',
      'Select an auxiliary-function preset $g(x)$ (such as $(x-1)e^x - x$ or $x - \\dfrac{1+2\\ln x}{x}$)',
      'Type any custom formula (e.g. `x*ln(x)-x` or `(3x-1)/(x+2)`) and click Analyze & Plot'
    ],
    live: {
      heading: 'Live Analysis Summary',
      hint: 'Type any function formula or select one of the 10 Bac II / French presets to compute domain, asymptotes, variation table, and graph live',
      rows: rowsOf('en')
    },
    text: {
      title: 'Automated Function Analyzer & Grapher (Grade 11–12)',
      intro: 'An automated calculus analyzer modeled on Cambodian Bac II (MoEYS) and French Terminale / Bac S exam problems. Type any function formula or pick from 10 curated presets to inspect domain, limits, asymptotes, derivative, auxiliary function $g(x)$, variation table, and integral area live.',
      stepsTitle: '5 Standard Study Steps',
      steps: [
        'Find domain $\\mathcal{D}$: non-zero denominators and positive arguments inside $\\ln(\\cdot) > 0$.',
        'Evaluate boundary limits, identify vertical/horizontal/oblique asymptotes $(D): y = mx + p$, and determine relative position of $(C)$ vs $(D)$.',
        'Differentiate $f\'(x)$ and determine its sign (using an auxiliary function $g(x)$ whenever needed).',
        'Build the variation table with double-bar discontinuities $\\parallel$, signs of $f\'(x)$, and monotonicity arrows.',
        'Plot $(C)$ cleanly across asymptotes, inspect tangents at $x_0$, and compute area $\\mathcal{S} = \\int_a^b |f(x) - y_D(x)|\\,dx$.'
      ],
      property: 'Auxiliary function method: when the numerator of $f\'(x)$ mixes $e^x$ or $\\ln x$ (such as $g(x) = xe^x - 1$ or $g(x) = x^2 - 1 + 2\\ln x$), studying $g(x)$ first directly determines the sign of $f\'(x)$.',
      facts: [
        ['Rational 2/1', '$f(x) = \\dfrac{ax^2+bx+c}{dx+e} = mx + p + \\dfrac{r}{dx+e}$'],
        ['Oblique asymptote', '$\\lim_{x\\to\\pm\\infty}[f(x) - (mx + p)] = 0$'],
        ['Auxiliary function', '$f\'(x) = g(x)$ or $f\'(x) = \\dfrac{g(x)}{x^2}$'],
        ['Integral area', '$\\mathcal{S} = \\int_a^b |f(x) - y_D(x)|\\,dx$']
      ],
      summary: [
        'Safely parses `x, e, pi, +, -, *, /, ^, exp(), ln(), sqrt(), abs(), sin(), cos()` without eval.',
        'Splits curves cleanly across vertical asymptotes and outside $\\ln$ domains with zero NaN or jump lines.',
        'Renders structured variation tables including auxiliary $g(x)$ sign rows when applicable.'
      ],
      realLife: 'Function analysis, variation tables, and definite integrals underpin optimization in economics, physics, probability, and engineering.'
    }
  });
})();
