/* មេរៀនថ្នាក់ទី ៩ (ក្រសួងអប់រំ យុវជន និងកីឡា) — Batch 1/3
   A) ទ្រឹស្តីបទច្រាស និងអនុវត្តន៍ពីតាហ្គ័រ   (pyth-apps)
   B) រង្វង់ និងបន្ទាត់ — មេរៀនទី ១៣           (circle-lines)
   C) លក្ខណៈមុំនៃរង្វង់ — មេរៀនទី ១៤            (circle-arcs)
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, drawGrid, attachDrag, makeHandle, arcPath, unitVec } = Construct2D.helpers;
  const D = Math.PI / 180;
  const UN = 25;                                         // 1 ឯកតា = 25 px
  const O0 = { x: 200, y: 150 };
  const f1 = (x) => x.toFixed(1);
  const f2 = (x) => x.toFixed(2);
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); };
  const setPt = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  const place = (lbl, x, y) => { lbl.setAttribute('x', x); lbl.setAttribute('y', y + 5); };
  const norm180 = (a) => { const r = ((a % 360) + 360) % 360; return r > 180 ? r - 360 : r; };
  const norm360 = (a) => ((a % 360) + 360) % 360;
  const angleAt = (p, q, r) => {
    const a = dist(q, r), b = dist(p, r), c = dist(p, q);
    return Math.acos(clamp((b * b + c * c - a * a) / (2 * b * c), -1, 1)) / D;
  };
  const onCircle = (O, R, deg) => ({ x: O.x + R * Math.cos(deg * D), y: O.y + R * Math.sin(deg * D) });
  const angOf = (O, p) => Math.atan2(p.y - O.y, p.x - O.x) / D;
  const mid = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
  const away = (O, p, k) => { const u = unitVec(O, p); return { x: p.x + u.x * k, y: p.y + u.y * k }; };

  /* ---------- helper គូររូប ---------- */
  function newSvg(stage, aria) {
    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': aria || 'figure' });
    svg.style.touchAction = 'none';
    drawGrid(svg);
    stage.appendChild(svg);
    return svg;
  }
  const line = (svg, stroke, w, extra) => el('line', Object.assign({ stroke, 'stroke-width': w || 2.5, 'stroke-linecap': 'round' }, extra || {}), svg);
  const dot = (svg, fill, r) => el('circle', { r: r || 4, fill }, svg);
  const lbl = (svg, str, extra) => text(str, extra || {}, svg);
  const valText = (svg, color) => text('', { 'font-size': 13, 'font-style': 'normal', fill: color, 'font-weight': 700, 'text-anchor': 'middle' }, svg);
  const rightMark = (node, V, Q, S, z) => {                 // សញ្ញាមុំកែងត្រង់ V រវាង VQ និង VS
    const u = unitVec(V, Q), v = unitVec(V, S);
    node.setAttribute('points', `${V.x + u.x * z},${V.y + u.y * z} ${V.x + (u.x + v.x) * z},${V.y + (u.y + v.y) * z} ${V.x + v.x * z},${V.y + v.y * z}`);
  };
  const angArc = (node, V, Q, S, r) => {
    const u = unitVec(V, Q), v = unitVec(V, S);
    node.setAttribute('d', arcPath(V, r, Math.atan2(u.y, u.x), Math.atan2(v.y, v.x)));
  };
  /** ធ្នូលើរង្វង់ពីមុំ a0 ទៅ a1 តាមទិសមុំកើន (ទ្រនិចនាឡិកាលើអេក្រង់) */
  const circArc = (O, R, a0, a1) => {
    const g = norm360(a1 - a0), p = onCircle(O, R, a0), q = onCircle(O, R, a0 + g);
    return `M ${p.x} ${p.y} A ${R} ${R} 0 ${g > 180 ? 1 : 0} 1 ${q.x} ${q.y}`;
  };
  const RMK = { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 2, 'data-kind': 'right-mark' };
  const resetBar = (L, onReset) => {
    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn-reset'; b.textContent = L.reset || 'Reset';
    b.addEventListener('click', onReset);
    bar.appendChild(b);
    return bar;
  };
  const circleBase = (svg, O, R, fill) => el('circle', { cx: O.x, cy: O.y, r: R, fill: fill || 'rgba(37,99,235,.05)', stroke: '#1f2937', 'stroke-width': 2.5 }, svg);

  /** ប៊ូតុងជ្រើសរបៀប (ប្រើ class mode-switch ដូចមេរៀនមានស្រាប់) */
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

  /** ចំណុចផ្ចិត O (ត្រឡប់ node ដើម្បីដាក់ក្នុងជំហានចលនា) */
  const cdot = (svg, O) => el('circle', { cx: O.x, cy: O.y, r: 3.5, fill: '#1f2937' }, svg);
  /** ប៊ូតុង «▶ លេងចលនាសង់» + ម៉ាស៊ីនចលនា (ដែកឈាន / បន្ទាត់ / បន្ទាត់កែង); groups = ធាតុ SVG តាមជំហាន, plans = segments តាមជំហាន */
  function addReplay(stage, svg, api, L, groups, plans) {
    const r = Construct2D.helpers.makeReplay({ labels: L, fmtNum: api.fmt }, groups, { svg, plans });
    stage.appendChild(r);
    return r;
  }

  /** មេរៀនដែលមានច្រើនរបៀប: modes = [(stage, api, L) => void]
      api.emit(prefix, values, raw) បញ្ជូនទៅបន្ទះតម្លៃ; api.show(prefix) បង្ហាញតែជួរដែល key ចាប់ផ្តើមដោយ prefix */
  function withModes(modes) {
    return function (container, hooks) {
      const L = hooks.labels || {};
      const names = L.modes || modes.map((m, i) => String(i + 1));
      let cur = -1, cleanup = null;
      const runCleanup = () => { const c = cleanup; cleanup = null; if (c) c(); };    // បញ្ឈប់ចលនា/rAF នៃរបៀបចាស់ ដោយស្អាត
      const stage = document.createElement('div');
      stage.className = 'mode-stage';
      const api = {
        fmt: hooks.fmtNum,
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

  /* =====================================================================
     មេរៀន A — ទ្រឹស្តីបទច្រាស និងអនុវត្តន៍ពីតាហ្គ័រ (pyth-apps)
     ===================================================================== */
  const PY1 = { A: { x: 80, y: 240 }, B: { x: 300, y: 240 }, INIT: { x: 124, y: 152 }, MAX_Y: 215, SNAP: 1.5 };

  /** ទ្រឹស្តីបទច្រាស: ចាត់ថ្នាក់មុំ C ពី a²+b² ធៀប c² (មុខងារសុទ្ធ) */
  function classifyTriangle(a2, b2, c2, eps) {
    const e = eps == null ? 1e-6 : eps;
    const s = a2 + b2;
    return Math.abs(s - c2) <= e ? 'right' : (s > c2 ? 'acute' : 'obtuse');
  }

  function mountPyth1(stage, api, L) {
    const { A, B } = PY1;
    let C = { ...PY1.INIT };
    const svg = newSvg(stage, L.aria);
    const tri = el('polygon', { fill: 'rgba(37,99,235,.08)', stroke: '#1f2937', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, svg);
    const rm = el('polyline', { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 2, 'data-kind': 'right-mark' }, svg);
    const arcC = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2.5 }, svg);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C');
    const sa = lbl(svg, 'a', { 'font-size': 14 }), sb = lbl(svg, 'b', { 'font-size': 14 }), sc = lbl(svg, 'c', { 'font-size': 14 });
    const tC = valText(svg, '#7c3aed');
    const hC = makeHandle(svg, 'C'); hC.setAttribute('fill', '#7c3aed');

    function update() {
      tri.setAttribute('points', `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`);
      const a = dist(B, C) / UN, b = dist(C, A) / UN, c = dist(A, B) / UN;
      const angC = angleAt(C, A, B), kind = classifyTriangle(a * a, b * b, c * c, 1e-6 + 0.0004);
      const right = kind === 'right';
      rm.style.display = right ? '' : 'none'; arcC.style.display = right ? 'none' : '';
      rightMark(rm, C, A, B, 14); angArc(arcC, C, A, B, 22);
      const w = unitVec(C, mid(A, B));
      place(tC, C.x + w.x * 42, C.y + w.y * 42 - 1); tC.textContent = f1(angC) + '°';
      place(lA, A.x - 16, A.y + 14); place(lB, B.x + 16, B.y + 14); const wc = away(mid(A, B), C, 20); place(lC, wc.x, wc.y);
      const m1 = mid(B, C), m2 = mid(C, A);
      place(sa, m1.x + 14, m1.y - 4); place(sb, m2.x - 14, m2.y - 4); place(sc, (A.x + B.x) / 2, A.y + 22);
      setPt(hC, C);
      const sym = right ? '=' : (kind === 'acute' ? '>' : '<');
      api.emit('m1_', {
        a2: a * a, b2: b * b, c2: c * c, sum: a * a + b * b, ang: angC,
        eq: `a² + b² ${sym} c²  (${f2(a * a + b * b)} ${sym} ${f2(c * c)}) — ${(L.verdict || [])[right ? 0 : (kind === 'acute' ? 1 : 2)] || kind}`
      }, { a, b, c, angC, kind, right });
    }
    attachDrag(svg, hC, (p) => {
      if (p.y > PY1.MAX_Y) return;
      const ctr = mid(A, B), r = dist(A, B) / 2, k = dist(ctr, p);
      let q = p;
      if (Math.abs(angleAt(p, A, B) - 90) <= PY1.SNAP && k > 1e-6) q = { x: ctr.x + (p.x - ctr.x) * r / k, y: ctr.y + (p.y - ctr.y) * r / k };
      C = q; update();
    });
    stage.appendChild(resetBar(L, () => { C = { ...PY1.INIT }; update(); }));
    update();
  }

  function mountPyth2(stage, api, L) {                       // អង្កត់ទ្រូងការេ d = a√2
    const X0 = 70, Y0 = 250, INIT = 125;
    let s = INIT;
    let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
    const svg = newSvg(stage, L.aria);
    const sq = el('polygon', { fill: 'rgba(37,99,235,.08)', stroke: 'none' }, svg);
    const edges = [0, 1, 2, 3].map(() => line(svg, '#1f2937', 2.5));       // បាត, ស្តាំ, លើ, ឆ្វេង
    const dg = line(svg, '#dc2626', 3, { 'stroke-dasharray': '7 4' });
    const rm = el('polyline', { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 2, 'data-kind': 'right-mark' }, svg);
    const tA = lbl(svg, 'a', { 'font-size': 14 }), tD = lbl(svg, 'd', { 'font-size': 14, fill: '#dc2626' });
    const h = makeHandle(svg, 'C'); h.setAttribute('fill', '#7c3aed');
    const pts = () => ({ O: { x: X0, y: Y0 }, R: { x: X0 + s, y: Y0 }, P: { x: X0 + s, y: Y0 - s }, T: { x: X0, y: Y0 - s } });
    function update() {
      const { O, R, P, T } = pts();
      sq.setAttribute('points', `${O.x},${O.y} ${R.x},${R.y} ${P.x},${P.y} ${T.x},${T.y}`);
      setLine(edges[0], O, R); setLine(edges[1], R, P); setLine(edges[2], T, P); setLine(edges[3], O, T);
      setLine(dg, O, P);
      rightMark(rm, R, O, P, 14);
      place(tA, X0 + s / 2, Y0 + 20); place(tD, X0 + s / 2 - 14, Y0 - s / 2 - 8);
      tA.textContent = 'a'; tD.textContent = 'd';
      setPt(h, P);
      const a = s / UN, d = a * Math.SQRT2;
      api.emit('m2_', { a, d, f: a * Math.SQRT2, eq: `d² = a² + a² = ${f2(a * a)} + ${f2(a * a)} = ${f2(d * d)}` }, { a, d });
    }
    attachDrag(svg, h, (p) => {
      s = clamp(Math.round(((p.x - X0) + (Y0 - p.y)) / 2 / 5) * 5, 25, 200); update();
    });
    stage.appendChild(resetBar(L, () => { stopA(); s = INIT; update(); }));
    update();
    h.addEventListener('pointerdown', stopA);
    replay = addReplay(stage, svg, api, L, [
      [sq, ...edges, tA, h],
      [dg, rm, tD]
    ], [
      () => { const { O, R, P, T } = pts();                  // បន្ទាត់គូសបាត → បន្ទាត់កែងសង់ជ្រុងទាំងពីរ → បន្ទាត់គូសជ្រុងលើ
        return [{ type: 'ruler', a: O, b: R, reveal: [edges[0]] },
          { type: 'square', a: R, b: P, w: { x: -1, y: 0 }, reveal: [edges[1]] },
          { type: 'square', a: O, b: T, w: { x: 1, y: 0 }, reveal: [edges[3]] },
          { type: 'ruler', a: T, b: P, reveal: [edges[2]] }]; },
      () => { const { O, P } = pts(); return [{ type: 'ruler', a: O, b: P, reveal: [dg] }]; }
    ]);
    return () => replay.destroyAnim();
  }

  /** ធ្នូខ្លី (|sw| < π) ផ្ចិត c កាំ r ចាប់ពីមុំ a0 ដោយ sw រ៉ាដ្យង់ — សម្រាប់ធ្នូសំណង់ */
  const arcSeg = (c, r, a0, sw) => `M ${c.x + r * Math.cos(a0)} ${c.y + r * Math.sin(a0)} A ${r} ${r} 0 0 ${sw > 0 ? 1 : 0} ${c.x + r * Math.cos(a0 + sw)} ${c.y + r * Math.sin(a0 + sw)}`;
  function mountPyth3(stage, api, L) {                       // កម្ពស់ត្រីកោណសម័ង្ស h = a√3/2
    const X0 = 70, Y0 = 250, INIT = 175, SW = 0.8;
    let a = INIT;
    let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
    const svg = newSvg(stage, L.aria);
    const tri = el('polygon', { fill: 'rgba(37,99,235,.08)', stroke: 'none' }, svg);
    const arcs = [0, 1].map(() => el('path', { fill: 'none', stroke: '#f59e0b', 'stroke-width': 1.6, 'stroke-dasharray': '5 4', 'stroke-linecap': 'round' }, svg));
    const eb = line(svg, '#1f2937', 2.5), eAC = line(svg, '#1f2937', 2.5), eBC = line(svg, '#1f2937', 2.5);
    const hl = line(svg, '#dc2626', 3, { 'stroke-dasharray': '7 4' });
    const rm = el('polyline', { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 2, 'data-kind': 'right-mark' }, svg);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C'), lM = lbl(svg, 'M');
    const tA = lbl(svg, 'a', { 'font-size': 14 }), tH = lbl(svg, 'h', { 'font-size': 14, fill: '#dc2626' });
    const hB = makeHandle(svg, 'B'); hB.setAttribute('fill', '#7c3aed');
    const geo = () => ({ A_: { x: X0, y: Y0 }, B_: { x: X0 + a, y: Y0 }, C_: { x: X0 + a / 2, y: Y0 - a * Math.sqrt(3) / 2 }, M: { x: X0 + a / 2, y: Y0 } });
    function update() {
      const { A_, B_, C_, M } = geo();
      tri.setAttribute('points', `${A_.x},${A_.y} ${B_.x},${B_.y} ${C_.x},${C_.y}`);
      setLine(eb, A_, B_); setLine(eAC, A_, C_); setLine(eBC, B_, C_);
      arcs[0].setAttribute('d', arcSeg(A_, a, -Math.PI / 3 + SW / 2, -SW));         // ធ្នូកាំ a ផ្ចិត A កាត់ត្រង់កំពូល C
      arcs[1].setAttribute('d', arcSeg(B_, a, -2 * Math.PI / 3 - SW / 2, SW));      // ធ្នូកាំ a ផ្ចិត B
      setLine(hl, C_, M); rightMark(rm, M, A_, C_, 12);
      place(lA, A_.x - 16, A_.y + 12); place(lB, B_.x + 16, B_.y + 12); place(lC, C_.x, C_.y - 16); place(lM, M.x, M.y + 20);
      place(tA, (A_.x + M.x) / 2, A_.y + 20); place(tH, M.x + 14, (C_.y + M.y) / 2);
      tA.textContent = 'a'; tH.textContent = 'h';
      setPt(hB, B_);
      const u = a / UN, h = u * Math.sqrt(3) / 2;
      api.emit('m3_', { a: u, h, f: u * Math.sqrt(3) / 2, eq: `h² + (a/2)² = ${f2(h * h)} + ${f2(u * u / 4)} = ${f2(u * u)} = a²` }, { a: u, h });
    }
    attachDrag(svg, hB, (p) => { a = clamp(Math.round((p.x - X0) / 5) * 5, 75, 250); update(); });
    stage.appendChild(resetBar(L, () => { stopA(); a = INIT; update(); }));
    update();
    hB.addEventListener('pointerdown', stopA);
    replay = addReplay(stage, svg, api, L, [
      [eb, lA, lB, tA, hB],
      [...arcs, eAC, eBC, tri, lC],
      [hl, rm, lM, tH]
    ], [
      () => { const { A_, B_ } = geo(); return [{ type: 'ruler', a: A_, b: B_, reveal: [eb] }]; },             // បន្ទាត់គូសបាត a
      () => { const { A_, B_, C_ } = geo();                                                                      // ដែកឈានកាំ a គូសធ្នូពីចុងទាំង ២ កាត់គ្នាត្រង់កំពូល
        return [{ type: 'compass', c: A_, r: a, a0: -Math.PI / 3 + SW / 2, sweep: -SW, reveal: [arcs[0]] },
          { type: 'compass', c: B_, r: a, a0: -2 * Math.PI / 3 - SW / 2, sweep: SW, reveal: [arcs[1]] },
          { type: 'ruler', a: A_, b: C_, reveal: [eAC] }, { type: 'ruler', a: B_, b: C_, reveal: [eBC] }]; },
      () => { const { B_, C_, M } = geo(); return [{ type: 'square', a: M, b: C_, w: unitVec(M, B_), reveal: [hl] }]; }   // បន្ទាត់កែងគូសកម្ពស់
    ]);
    return () => replay.destroyAnim();
  }

  function mountPyth4(stage, api, L) {                       // អង្កត់ទ្រូងចតុកោណកែង d = √(l²+w²)
    const X0 = 60, Y0 = 250, INIT = { l: 200, w: 125 };
    let S = { ...INIT };
    const svg = newSvg(stage, L.aria);
    const rc = el('polygon', { fill: 'rgba(37,99,235,.08)', stroke: '#1f2937', 'stroke-width': 2.5 }, svg);
    const dg = line(svg, '#dc2626', 3, { 'stroke-dasharray': '7 4' });
    const rm = el('polyline', { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 2, 'data-kind': 'right-mark' }, svg);
    const tL = lbl(svg, 'l', { 'font-size': 14 }), tW = lbl(svg, 'w', { 'font-size': 14 }), tD = lbl(svg, 'd', { 'font-size': 14, fill: '#dc2626' });
    const h = makeHandle(svg, 'C'); h.setAttribute('fill', '#7c3aed');
    function update() {
      const P = { x: X0 + S.l, y: Y0 - S.w };
      rc.setAttribute('points', `${X0},${Y0} ${X0 + S.l},${Y0} ${P.x},${P.y} ${X0},${P.y}`);
      setLine(dg, { x: X0, y: Y0 }, P);
      rightMark(rm, { x: X0 + S.l, y: Y0 }, { x: X0, y: Y0 }, P, 14);
      place(tL, X0 + S.l / 2, Y0 + 20); place(tW, X0 + S.l + 16, Y0 - S.w / 2); place(tD, X0 + S.l / 2 - 12, Y0 - S.w / 2 - 10);
      tL.textContent = 'l'; tW.textContent = 'w'; tD.textContent = 'd';
      setPt(h, P);
      const l = S.l / UN, w = S.w / UN, d = Math.hypot(l, w);
      api.emit('m4_', { l, w, d, eq: `d² = l² + w² = ${f2(l * l)} + ${f2(w * w)} = ${f2(d * d)}` }, { l, w, d });
    }
    attachDrag(svg, h, (p) => {
      S = { l: clamp(Math.round((p.x - X0) / 5) * 5, 25, 300), w: clamp(Math.round((Y0 - p.y) / 5) * 5, 25, 200) }; update();
    });
    stage.appendChild(resetBar(L, () => { S = { ...INIT }; update(); }));
    update();
  }


  /** អង្កត់ទ្រូងបាត e និងអង្កត់ទ្រូងលំហ d នៃប្រលេពីប៉ែតកែង x×y×z (មុខងារសុទ្ធ) */
  function boxDiagonals(x, y, z) { const e = Math.hypot(x, y); return { e, d: Math.hypot(e, z) }; }
  const BX = { S: 12, INIT: { x: 3, y: 4, z: 12 }, MAX: { x: 8, y: 8, z: 12 } };
  function mountPyth5(stage, api, L) {                       // អង្កត់ទ្រូងប្រលេពីប៉ែតកែង (isometric)
    const svg = newSvg(stage, L.aria);
    const g = el('g', {}, svg);
    let sl;
    const proj = (x, y, z) => ({ x: (x - y) * 0.866 * BX.S, y: (x + y) * 0.5 * BX.S - z * BX.S });
    function update() {
      const { x, y, z } = sl.values(), { e, d } = boxDiagonals(x, y, z);
      while (g.firstChild) g.removeChild(g.firstChild);
      const V = []; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) V.push(proj(i * x, j * y, k * z));
      const xs = V.map((q) => q.x), ys = V.map((q) => q.y);
      const dx = 200 - (Math.min(...xs) + Math.max(...xs)) / 2, dy = 150 - (Math.min(...ys) + Math.max(...ys)) / 2;
      const P = (a, b, c) => { const q = proj(a * x, b * y, c * z); return { x: q.x + dx, y: q.y + dy }; };
      const poly = (pts, fill) => el('polygon', { points: pts.map((q) => `${q.x},${q.y}`).join(' '), fill, stroke: 'none' }, g);
      poly([P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)], 'rgba(37,99,235,.10)');
      poly([P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)], 'rgba(37,99,235,.07)');
      poly([P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], 'rgba(37,99,235,.14)');
      const edges = [];
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { edges.push([[0, i, j], [1, i, j]]); edges.push([[i, 0, j], [i, 1, j]]); edges.push([[i, j, 0], [i, j, 1]]); }
      edges.forEach(([a, b]) => {
        const hid = (a.join('') === '000' || b.join('') === '000');
        const pa = P(...a), pb = P(...b);
        line(g, hid ? '#9ca3af' : '#1f2937', hid ? 1.5 : 2.5, Object.assign({ x1: pa.x, y1: pa.y, x2: pb.x, y2: pb.y }, hid ? { 'stroke-dasharray': '5 4' } : {}));
      });
      const O = P(0, 0, 0), C0 = P(1, 1, 0), T = P(1, 1, 1);
      line(g, '#dc2626', 3.2, { x1: O.x, y1: O.y, x2: C0.x, y2: C0.y, 'stroke-dasharray': '7 4' });
      line(g, '#059669', 3.2, { x1: O.x, y1: O.y, x2: T.x, y2: T.y });
      [O, C0, T].forEach((q, i) => el('circle', { cx: q.x, cy: q.y, r: 4, fill: ['#1f2937', '#dc2626', '#059669'][i] }, g));
      const tx = (str, q, col) => { const t = lbl(g, str, { 'font-size': 14, fill: col || '#1f2937', 'text-anchor': 'middle' }); place(t, q.x, q.y); };
      const m1 = mid(P(0, 1, 0), P(1, 1, 0)), m2 = mid(P(1, 0, 0), P(1, 1, 0)), m3 = mid(P(1, 1, 0), P(1, 1, 1)), mE = mid(O, C0), mD = mid(O, T);
      tx('x', { x: m1.x - 4, y: m1.y + 16 }); tx('y', { x: m2.x + 14, y: m2.y + 14 }); tx('z', { x: m3.x + 14, y: m3.y });
      tx('e', { x: mE.x, y: mE.y + 16 }, '#dc2626'); tx('d', { x: mD.x - 14, y: mD.y - 4 }, '#059669');
      api.emit('m5_', {
        x: String(x), y: String(y), z: String(z),
        e: `√(x² + y²) = √(${x * x + y * y}) = ${f2(e)}`,
        d: `√(x² + y² + z²) = √(${x * x + y * y + z * z}) = ${f2(d)}`,
        chk: `e² + z² = ${f2(e * e)} + ${z * z} = ${f2(d * d)}`
      }, { x, y, z, e, d });
    }
    sl = View3D.helpers.buildSliders(stage, [{ key: 'x', min: 1, max: BX.MAX.x, value: BX.INIT.x }, { key: 'y', min: 1, max: BX.MAX.y, value: BX.INIT.y }, { key: 'z', min: 1, max: BX.MAX.z, value: BX.INIT.z }], update, L.sliders);
    stage.appendChild(resetBar(L, () => { sl.reset(); update(); }));
    update();
  }

  /* =====================================================================
     មេរៀន B — រង្វង់ និងបន្ទាត់ (មេរៀនទី ១៣)
     ===================================================================== */
  /** ចម្ងាយពីផ្ចិតទៅអង្កត់ធ្នូដែលមានមុំផ្ចិត theta (មុខងារសុទ្ធ): R·cos(θ/2) */
  const chordDist = (R, thetaDeg) => R * Math.cos(thetaDeg * D / 2);
  const chordLen = (R, thetaDeg) => 2 * R * Math.sin(thetaDeg * D / 2);

  /** ចំណុចប៉ះ B, C ពី A ក្រៅរង្វង់ (O, R) */
  function tangentPoints(O, R, P) {
    const d = dist(O, P), al = Math.atan2(P.y - O.y, P.x - O.x), ph = Math.acos(R / d);
    return [{ x: O.x + R * Math.cos(al + ph), y: O.y + R * Math.sin(al + ph) }, { x: O.x + R * Math.cos(al - ph), y: O.y + R * Math.sin(al - ph) }];
  }

  const CH = { O: O0, R: 100, INIT: [200, 320, 20, 90], MIN: 20, SNAP: 2.5 };
  function mountChords(stage, api, L) {
    const { O, R } = CH;
    let ang = CH.INIT.slice();
    let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
    const svg = newSvg(stage, L.aria);
    const circ = circleBase(svg, O, R);
    const ab = line(svg, '#dc2626', 3), cd = line(svg, '#2563eb', 3);
    const om = line(svg, '#dc2626', 1.8, { 'stroke-dasharray': '5 4' }), on = line(svg, '#2563eb', 1.8, { 'stroke-dasharray': '5 4' });
    const rmM = el('polyline', { fill: 'rgba(220,38,38,.12)', stroke: '#dc2626', 'stroke-width': 1.8, 'data-kind': 'right-mark' }, svg);
    const rmN = el('polyline', { fill: 'rgba(37,99,235,.12)', stroke: '#2563eb', 'stroke-width': 1.8, 'data-kind': 'right-mark' }, svg);
    const dM = dot(svg, '#dc2626'), dN = dot(svg, '#2563eb');
    const dO = cdot(svg, O);
    const names = ['A', 'B', 'C', 'D'], ls = names.map((n) => lbl(svg, n)), lO = lbl(svg, 'O'), lM = lbl(svg, 'M'), lN = lbl(svg, 'N');
    const hs = names.map((n, i) => { const h = makeHandle(svg, n); h.setAttribute('fill', i < 2 ? '#dc2626' : '#2563eb'); return h; });
    const pts = () => ang.map((a) => onCircle(O, R, a));
    const sep = (a, b) => Math.abs(norm180(b - a));

    function update() {
      const [A, B, C, Dd] = pts(), M = mid(A, B), N = mid(C, Dd);
      setLine(ab, A, B); setLine(cd, C, Dd); setLine(om, O, M); setLine(on, O, N); setPt(dM, M); setPt(dN, N);
      const okM = dist(O, M) > 6, okN = dist(O, N) > 6;
      rmM.style.display = okM ? '' : 'none'; rmN.style.display = okN ? '' : 'none';
      if (okM) rightMark(rmM, M, O, A, 10); if (okN) rightMark(rmN, N, O, C, 10);
      [[ls[0], A], [ls[1], B], [ls[2], C], [ls[3], Dd]].forEach(([l, v]) => { const p = away(O, v, 20); place(l, p.x, p.y); });
      place(lO, O.x - 12, O.y + 20);
      const pm = okM ? away(O, M, -0) : M; place(lM, pm.x + 12, pm.y - 8); place(lN, N.x + 12, N.y - 8);
      hs.forEach((h, i) => setPt(h, [A, B, C, Dd][i]));
      const lab = dist(A, B) / UN, lcd = dist(C, Dd) / UN, dm = dist(O, M) / UN, dn = dist(O, N) / UN;
      const cmpIdx = Math.abs(lab - lcd) < 0.005 ? 0 : (lab > lcd ? 1 : 2);
      api.emit('m1_', {
        AB: lab, CD: lcd, OM: dm, ON: dn, AM: dist(A, M) / UN, MB: dist(M, B) / UN,
        eq: (L.cmp || [])[cmpIdx] || ['AB = CD ⇒ OM = ON', 'AB > CD ⇒ OM < ON', 'AB < CD ⇒ OM > ON'][cmpIdx]
      }, { AB: lab, CD: lcd, OM: dm, ON: dn, equal: cmpIdx === 0 });
    }
    hs.forEach((h, i) => attachDrag(svg, h, (p) => {
      const partner = ang[i ^ 1], other = i < 2 ? sep(ang[2], ang[3]) : sep(ang[0], ang[1]);
      let na = angOf(O, p), s = sep(partner, na);
      if (s < CH.MIN) return;
      if (Math.abs(s - other) <= CH.SNAP) { const sg = norm180(na - partner) >= 0 ? 1 : -1; na = partner + sg * other; }
      ang[i] = na; update();
    }));
    stage.appendChild(resetBar(L, () => { stopA(); ang = CH.INIT.slice(); update(); }));
    update();
    hs.forEach((h) => h.addEventListener('pointerdown', stopA));
    replay = addReplay(stage, svg, api, L, [
      [circ, dO, lO],
      [ab, ls[0], ls[1]],
      [om, dM, lM, rmM, cd, on, dN, lN, rmN, ls[2], ls[3]]
    ], [
      () => [{ type: 'compass', c: O, r: R, a0: -Math.PI / 2, sweep: Construct2D.helpers.TAU, reveal: [circ] }],
      () => { const [A, B] = pts(); return [{ type: 'ruler', a: A, b: B, reveal: [ab] }]; },
      () => { const [A, B] = pts(), M = mid(A, B); return [{ type: 'square', a: M, b: O, w: unitVec(M, B), reveal: [om] }]; }
    ]);
    return () => replay.destroyAnim();
  }

  const TG = { O: { x: 150, y: 150 }, R: 55, INIT: { x: 330, y: 90 }, MIN_K: 1.3 };
  function mountTangents(stage, api, L) {
    const { O, R } = TG;
    let P = { ...TG.INIT };
    let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
    const svg = newSvg(stage, L.aria);
    const circ = circleBase(svg, O, R, 'rgba(37,99,235,.06)');
    const circI = el('circle', { fill: 'none', stroke: '#0891b2', 'stroke-width': 1.5, 'stroke-dasharray': '5 4', 'stroke-opacity': 0.75 }, svg);
    const op = line(svg, '#9ca3af', 1.8, { 'stroke-dasharray': '5 4' });
    const ob = line(svg, '#f59e0b', 2.5), oc = line(svg, '#f59e0b', 2.5);
    const tb = line(svg, '#dc2626', 3), tc = line(svg, '#dc2626', 3);
    const arcA = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2.5 }, svg);
    const arcO = el('path', { fill: 'none', stroke: '#0891b2', 'stroke-width': 2.5 }, svg);
    const rmB = el('polyline', { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 2, 'data-kind': 'right-mark' }, svg);
    const rmC = el('polyline', { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 2, 'data-kind': 'right-mark' }, svg);
    const dB = dot(svg, '#dc2626'), dC = dot(svg, '#dc2626');
    const dO = cdot(svg, O);
    const lO = lbl(svg, 'O'), lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C');
    const dI = dot(svg, '#0891b2', 3.5), lI = lbl(svg, 'I', { fill: '#0891b2', 'font-size': 14 });
    const tA = valText(svg, '#7c3aed'), tO = valText(svg, '#0891b2');
    const hA = makeHandle(svg, 'A'); hA.setAttribute('fill', '#7c3aed');
    function update() {
      const [B, C] = tangentPoints(O, R, P), d = dist(O, P);
      setLine(op, O, P); setLine(ob, O, B); setLine(oc, O, C); setLine(tb, P, B); setLine(tc, P, C); setPt(dB, B); setPt(dC, C);
      rightMark(rmB, B, O, P, 11); rightMark(rmC, C, O, P, 11);
      angArc(arcA, P, B, C, 30); angArc(arcO, O, B, C, 22);
      const w = unitVec(P, O), wo = unitVec(O, P);
      place(tA, P.x + w.x * 52, P.y + w.y * 52 - 1); tA.textContent = f1(angleAt(P, B, C)) + '°';
      place(tO, O.x + wo.x * 40, O.y + wo.y * 40 - 1); tO.textContent = f1(angleAt(O, B, C)) + '°';
      place(lA, P.x - w.x * 20, P.y - w.y * 20); place(lO, O.x - 14, O.y + 22);
      [[lB, B], [lC, C]].forEach(([l, v]) => { const u = unitVec(O, v); place(l, v.x + u.x * 18, v.y + u.y * 18); });
      const I = mid(O, P), uI = unitVec(O, P);
      setPt(dI, I); setPt(circI, I); circI.setAttribute('r', dist(O, I));
      place(lI, I.x - uI.y * 15, I.y + uI.x * 15);
      setPt(hA, P);
      const AB = dist(P, B) / UN, AC = dist(P, C) / UN, bac = angleAt(P, B, C), boc = angleAt(O, B, C);
      api.emit('m2_', {
        AB, AC, OBA: angleAt(B, O, P), OCA: angleAt(C, O, P),
        BAO: angleAt(P, B, O), OAC: angleAt(P, O, C), BAC: bac, BOC: boc,
        eq: `∠BAC + ∠BOC = ${f1(bac)}° + ${f1(boc)}° = ${f1(bac + boc)}°`
      }, { AB, AC, bac, boc, k: d / R, OA: d / UN, R: R / UN });
    }
    attachDrag(svg, hA, (p) => { if (dist(O, p) < TG.MIN_K * R) return; P = p; update(); });
    stage.appendChild(resetBar(L, () => { stopA(); P = { ...TG.INIT }; update(); }));
    update();
    [hA].forEach((h) => h.addEventListener('pointerdown', stopA));
    replay = addReplay(stage, svg, api, L, [
      [circ, dO, lO, lA],
      [op, dI, lI],
      [circI, dB, dC, lB, lC],
      [tb, tc, ob, oc, rmB, rmC, arcA, arcO, tA, tO]
    ], [
      () => [{ type: 'compass', c: O, r: R, a0: -Math.PI / 2, sweep: Construct2D.helpers.TAU, reveal: [circ] }],
      () => [{ type: 'ruler', a: O, b: P, reveal: [op] }],
      () => { const I = mid(O, P); return [{ type: 'compass', c: I, r: dist(O, I), a0: Math.atan2(O.y - I.y, O.x - I.x), sweep: Construct2D.helpers.TAU, reveal: [circI] }]; },
      () => { const [B, C] = tangentPoints(O, R, P);
        return [{ type: 'ruler', a: P, b: B, reveal: [tb] }, { type: 'ruler', a: P, b: C, reveal: [tc] }, { type: 'ruler', a: O, b: B, reveal: [ob] }, { type: 'ruler', a: O, b: C, reveal: [oc] }]; }
    ]);
    return () => replay.destroyAnim();
  }

  /** ចំណុចកំពូលពីបន្ទាត់ប៉ះពីរត្រង់មុំ t1, t2 (មុខងារសុទ្ធ): O + R/cos(Δ/2) · dir(t1 + Δ/2) */
  function tangentVertex(O, R, t1, t2) {
    const g = norm360(t2 - t1), m = t1 + g / 2, k = R / Math.cos(g * D / 2);
    return { x: O.x + k * Math.cos(m * D), y: O.y + k * Math.sin(m * D) };
  }
  const CQ = { O: O0, R: 60, INIT: [-135, -45, 30, 130], MIN_GAP: 35, MAX_GAP: 120 };
  function cqValid(t) {
    let sum = 0;
    for (let i = 0; i < 4; i++) { const g = norm360(t[(i + 1) % 4] - t[i]); if (g < CQ.MIN_GAP || g > CQ.MAX_GAP) return false; sum += g; }
    return Math.abs(sum - 360) < 1e-6;
  }
  function mountCircumQuad(stage, api, L) {
    const { O, R } = CQ;
    let t = CQ.INIT.slice();
    let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
    const svg = newSvg(stage, L.aria);
    const quad = el('polygon', { fill: 'rgba(220,38,38,.07)', stroke: 'none' }, svg);
    const circ = circleBase(svg, O, R, 'rgba(37,99,235,.06)');
    const dO = cdot(svg, O);
    const rad = [0, 1, 2, 3].map(() => line(svg, '#f59e0b', 1.8, { 'stroke-dasharray': '5 4' }));
    const edges = [0, 1, 2, 3].map(() => line(svg, '#dc2626', 2.5));
    const verts = () => [tangentVertex(O, R, t[3], t[0]), tangentVertex(O, R, t[0], t[1]), tangentVertex(O, R, t[1], t[2]), tangentVertex(O, R, t[2], t[3])];
    const vn = ['A', 'B', 'C', 'D'], tn = ['P', 'Q', 'R', 'S'];
    const vl = vn.map((n) => lbl(svg, n)), tl = tn.map((n) => lbl(svg, n, { 'font-size': 14, fill: '#2563eb' }));
    const hs = tn.map((n) => { const h = makeHandle(svg, n); h.setAttribute('fill', '#2563eb'); return h; });
    function update() {
      const V = verts();
      edges.forEach((e, i) => setLine(e, V[i], V[(i + 1) % 4]));
      rad.forEach((r, i) => setLine(r, O, onCircle(O, R, t[i])));
      quad.setAttribute('points', V.map((p) => `${p.x},${p.y}`).join(' '));
      V.forEach((p, i) => { const q = away(O, p, 20); place(vl[i], q.x, q.y); });
      t.forEach((a, i) => { const p = onCircle(O, R, a); setPt(hs[i], p); const q = away(O, p, -17); place(tl[i], q.x, q.y); });
      const AB = dist(V[0], V[1]) / UN, BC = dist(V[1], V[2]) / UN, CD = dist(V[2], V[3]) / UN, DA = dist(V[3], V[0]) / UN;
      api.emit('m3_', {
        AB, BC, CD, DA, s1: AB + CD, s2: DA + BC,
        eq: `AB + CD = ${f2(AB + CD)}  ·  AD + BC = ${f2(DA + BC)}  ✓`
      }, { AB, BC, CD, DA, s1: AB + CD, s2: DA + BC });
    }
    hs.forEach((h, i) => attachDrag(svg, h, (p) => {
      const nt = t.slice(); nt[i] = angOf(O, p);
      if (!cqValid(nt)) return;
      t = nt; update();
    }));
    stage.appendChild(resetBar(L, () => { stopA(); t = CQ.INIT.slice(); update(); }));
    update();
    hs.forEach((h) => h.addEventListener('pointerdown', stopA));
    replay = addReplay(stage, svg, api, L, [
      [circ, dO],
      [...rad, ...tl],
      [...edges, quad, ...vl]
    ], [
      () => [{ type: 'compass', c: O, r: R, a0: -Math.PI / 2, sweep: Construct2D.helpers.TAU, reveal: [circ] }],
      () => rad.map((r, i) => ({ type: 'ruler', a: O, b: onCircle(O, R, t[i]), reveal: [r] })),
      () => { const V = verts(); return edges.map((e, i) => { const T = onCircle(O, R, t[i]); return { type: 'square', a: V[i], b: V[(i + 1) % 4], foot: T, w: unitVec(T, O), reveal: [e] }; }); }
    ]);
    return () => replay.destroyAnim();
  }

  /** ប្រលេខតង់ហ្សង់រួមនៃរង្វង់ពីរ (មុខងារសុទ្ធ) — eps=+1 ខាងក្រៅ, −1 ខាងក្នុង */
  function commonTangents(O1, r1, O2, r2) {
    const Dv = { x: O2.x - O1.x, y: O2.y - O1.y }, d = Math.hypot(Dv.x, Dv.y), res = [];
    if (d < 1e-9) return res;
    const u = { x: Dv.x / d, y: Dv.y / d }, pp = { x: -u.y, y: u.x };
    [1, -1].forEach((eps) => {
      const k = (r1 - eps * r2) / d;
      if (Math.abs(k) > 1 + 1e-9) return;
      const s = Math.sqrt(Math.max(0, 1 - k * k));
      (s < 1e-6 ? [1] : [1, -1]).forEach((sg) => {
        const n = { x: k * u.x + sg * s * pp.x, y: k * u.y + sg * s * pp.y };
        res.push({ eps, n, T1: { x: O1.x + r1 * n.x, y: O1.y + r1 * n.y }, T2: { x: O2.x + eps * r2 * n.x, y: O2.y + eps * r2 * n.y } });
      });
    });
    return res;
  }
  /** ករណីទាំង ៥: 0 ក្រៅគ្នា, 1 ប៉ះក្រៅ, 2 ប្រសព្វ, 3 ប៉ះក្នុង, 4 ស្ថិតក្នុងគ្នា */
  function circleCase(d, r1, r2) {
    const e = 1e-6, S = r1 + r2, Df = Math.abs(r1 - r2);
    if (Math.abs(d - S) <= e) return 1;
    if (d > S) return 0;
    if (Math.abs(d - Df) <= e) return 3;
    return d > Df ? 2 : 4;
  }
  const TWO = { O: { x: 140, y: 150 }, r: 60, r2: 35, INIT: { x: 320, y: 150 }, SNAP: 3 };
  function mountTwoCircles(stage, api, L) {
    const { O, r, r2 } = TWO;
    let O2 = { ...TWO.INIT };
    const svg = newSvg(stage, L.aria);
    circleBase(svg, O, r, 'rgba(37,99,235,.06)');
    const c2 = el('circle', { r: r2, fill: 'rgba(245,158,11,.10)', stroke: '#b45309', 'stroke-width': 2.5 }, svg);
    const tl = [0, 1, 2, 3].map(() => line(svg, '#dc2626', 2, { 'data-kind': 'common-tangent' }));
    const touch = dot(svg, '#059669', 5);
    dot(svg, '#1f2937', 3.5).setAttribute('cx', O.x); svg.lastChild.setAttribute('cy', O.y);
    const dO2 = dot(svg, '#1f2937', 3.5);
    const lO = lbl(svg, 'O'), lO2 = lbl(svg, 'O′'), dl = line(svg, '#6b7280', 1.5, { 'stroke-dasharray': '5 4' });
    const hO = makeHandle(svg, "O'"); hO.setAttribute('fill', '#b45309');
    function update() {
      const d = dist(O, O2);
      c2.setAttribute('cx', O2.x); c2.setAttribute('cy', O2.y); setPt(dO2, O2); setLine(dl, O, O2);
      const cs = circleCase(d, r, r2), ts = d < 1e-9 ? [] : commonTangents(O, r, O2, r2);
      tl.forEach((l, i) => {
        const T = ts[i];
        l.style.display = T ? '' : 'none';
        if (!T) return;
        l.setAttribute('stroke', T.eps === 1 ? '#dc2626' : '#2563eb');
        const w = { x: -T.n.y, y: T.n.x }, M = mid(T.T1, T.T2);
        setLine(l, { x: M.x - 220 * w.x, y: M.y - 220 * w.y }, { x: M.x + 220 * w.x, y: M.y + 220 * w.y });
      });
      touch.style.display = (cs === 1 || cs === 3) ? '' : 'none';
      if (cs === 1) setPt(touch, { x: O.x + (O2.x - O.x) * r / d, y: O.y + (O2.y - O.y) * r / d });
      if (cs === 3) { const sgn = r > r2 ? 1 : -1; setPt(touch, { x: O.x + sgn * (O2.x - O.x) * r / d, y: O.y + sgn * (O2.y - O.y) * r / d }); }
      place(lO, O.x - 14, O.y + 22); place(lO2, O2.x - 14, O2.y + 22);
      setPt(hO, O2);
      api.emit('m4_', {
        r: r / UN, r2: r2 / UN, d: d / UN, sum: (r + r2) / UN, diff: Math.abs(r - r2) / UN,
        case: (L.cases || [])[cs] || String(cs), n: String(ts.length)
      }, { d: d / UN, sum: (r + r2) / UN, diff: Math.abs(r - r2) / UN, kase: cs, n: ts.length });
    }
    attachDrag(svg, hO, (p) => {
      let q = p; const d = dist(O, p);
      if (d > 1e-6) {
        [r + r2, Math.abs(r - r2)].forEach((tgt) => { if (Math.abs(d - tgt) <= TWO.SNAP) q = { x: O.x + (p.x - O.x) * tgt / d, y: O.y + (p.y - O.y) * tgt / d }; });
      }
      O2 = q; update();
    });
    stage.appendChild(resetBar(L, () => { O2 = { ...TWO.INIT }; update(); }));
    update();
  }


  /** បន្ទាត់ប៉ះ EF ត្រង់ C ស្របនឹងអង្កត់ធ្នូ AB (OC ⟂ AB ត្រង់ M, OM = t) — មុខងារសុទ្ធ */
  function chordTangent(O, R, gDeg, t) {
    const u = { x: Math.cos(gDeg * D), y: Math.sin(gDeg * D) }, v = { x: -u.y, y: u.x };
    const h = Math.sqrt(Math.max(0, R * R - t * t)), M = { x: O.x + u.x * t, y: O.y + u.y * t };
    const C = { x: O.x + u.x * R, y: O.y + u.y * R }, Lh = 95;
    return {
      u, v, M, C, h, delta: Math.acos(clamp(t / R, -1, 1)) / D,
      A: { x: M.x + v.x * h, y: M.y + v.y * h }, B: { x: M.x - v.x * h, y: M.y - v.y * h },
      E: { x: C.x + v.x * Lh, y: C.y + v.y * Lh }, F: { x: C.x - v.x * Lh, y: C.y - v.y * Lh }
    };
  }
  const PTN = { O: O0, R: 90, INIT: { g: -60, t: 35 }, TMAX: 76 };
  function mountParTangent(stage, api, L) {
    const { O, R } = PTN;
    let S = { ...PTN.INIT };
    let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
    const svg = newSvg(stage, L.aria);
    const circ = circleBase(svg, O, R, 'rgba(37,99,235,.05)');
    const arcAC = el('path', { fill: 'none', stroke: '#dc2626', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
    const arcBC = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
    const ef = line(svg, '#dc2626', 3), ab = line(svg, '#2563eb', 3), oc = line(svg, '#f59e0b', 2.5, { 'stroke-dasharray': '6 4' });
    const rmM = el('polyline', RMK, svg), rmC = el('polyline', RMK, svg);
    const dO = cdot(svg, O);
    const lO = lbl(svg, 'O'), lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C'), lE = lbl(svg, 'E'), lF = lbl(svg, 'F'), lM = lbl(svg, 'M');
    const hC = makeHandle(svg, 'C'), hM = makeHandle(svg, 'M');
    hC.setAttribute('fill', '#dc2626'); hM.setAttribute('fill', '#2563eb');
    function update() {
      const r = chordTangent(O, R, S.g, S.t);
      setLine(ef, r.E, r.F); setLine(ab, r.A, r.B); setLine(oc, O, r.C);
      arcAC.setAttribute('d', circArc(O, R, S.g, S.g + r.delta)); arcBC.setAttribute('d', circArc(O, R, S.g - r.delta, S.g));
      rightMark(rmM, r.M, O, r.A, 10); rightMark(rmC, r.C, O, r.E, 10);
      place(lO, O.x - 14, O.y + 20);
      [[lA, r.A, 16], [lB, r.B, 16], [lE, r.E, 14], [lF, r.F, 14]].forEach(([l, p, k]) => { const q = away(O, p, k); place(l, q.x, q.y); });
      const qc = away(O, r.C, 18); place(lC, qc.x, qc.y);
      place(lM, r.M.x - r.u.x * 14 + r.v.x * 4, r.M.y - r.u.y * 14 + r.v.y * 4);
      setPt(hC, r.C); setPt(hM, r.M);
      const dirA = { x: r.B.x - r.A.x, y: r.B.y - r.A.y }, dirE = { x: r.F.x - r.E.x, y: r.F.y - r.E.y };
      const sinPar = Math.abs(dirA.x * dirE.y - dirA.y * dirE.x) / (Math.hypot(dirA.x, dirA.y) * Math.hypot(dirE.x, dirE.y));
      const dirC = { x: r.C.x - O.x, y: r.C.y - O.y }, cosPerp = Math.abs(dirC.x * dirE.x + dirC.y * dirE.y) / (Math.hypot(dirC.x, dirC.y) * Math.hypot(dirE.x, dirE.y));
      const aAC = angleAt(O, r.A, r.C), aBC = angleAt(O, r.B, r.C);
      api.emit('m5_', {
        arcAC: aAC, arcBC: aBC, AM: dist(r.A, r.M) / UN, MB: dist(r.M, r.B) / UN, OM: Math.abs(S.t) / UN,
        par: f1(Math.asin(clamp(sinPar, 0, 1)) / D) + '°', perp: f1(Math.acos(clamp(cosPerp, 0, 1)) / D) + '°',
        eq: `${L.arcWord || 'arc'} AC = ${L.arcWord || 'arc'} BC = ${f1(aAC)}°`
      }, { arcAC: aAC, arcBC: aBC, par: sinPar, perp: cosPerp, t: S.t / UN });
    }
    attachDrag(svg, hC, (p) => { S = { ...S, g: angOf(O, p) }; update(); });
    attachDrag(svg, hM, (p) => {
      const u = { x: Math.cos(S.g * D), y: Math.sin(S.g * D) };
      S = { ...S, t: clamp((p.x - O.x) * u.x + (p.y - O.y) * u.y, -PTN.TMAX, PTN.TMAX) }; update();
    });
    stage.appendChild(resetBar(L, () => { stopA(); S = { ...PTN.INIT }; update(); }));
    update();
    [hC, hM].forEach((h) => h.addEventListener('pointerdown', stopA));
    replay = addReplay(stage, svg, api, L, [
      [circ, dO, lO, oc, lC],
      [ef, rmC, lE, lF],
      [ab, rmM, lA, lB, lM, arcAC, arcBC]
    ], [
      () => { const r = chordTangent(O, R, S.g, S.t);
        return [{ type: 'compass', c: O, r: R, a0: S.g * D, sweep: Construct2D.helpers.TAU, reveal: [circ] }, { type: 'ruler', a: O, b: r.C, reveal: [oc] }]; },
      () => { const r = chordTangent(O, R, S.g, S.t); return [{ type: 'square', a: r.E, b: r.F, foot: r.C, w: unitVec(r.C, O), reveal: [ef] }]; },
      () => { const r = chordTangent(O, R, S.g, S.t); return [{ type: 'square', a: r.A, b: r.B, foot: r.M, w: unitVec(r.M, r.C), reveal: [ab] }]; }
    ]);
    return () => replay.destroyAnim();
  }

  /* =====================================================================
     មេរៀន C — លក្ខណៈមុំនៃរង្វង់ (មេរៀនទី ១៤)
     ===================================================================== */
  /** ទីតាំង (មុំលើរង្វង់) នៃចំណុចលើធ្នូធំ AB តាមប្រភាគ f (មុខងារសុទ្ធ) */
  function majorPos(a, b, f) {
    const d = norm180(b - a), sg = d >= 0 ? 1 : -1;
    return b + sg * f * (360 - Math.abs(d));
  }
  function majorFrac(a, b, phi) {
    const d = norm180(b - a), sg = d >= 0 ? 1 : -1;
    return norm360((phi - b) * sg) / (360 - Math.abs(d));
  }
  const IA = { O: O0, R: 100, INIT: { a: 200, b: 320, fc: 0.35, fd: 0.7 }, MIN_SEP: 15, MIN_F: 0.08, SNAP: 3 };

  function mountInscribed(stage, api, L) {
    const { O, R } = IA;
    let S = { ...IA.INIT };
    const svg = newSvg(stage, L.aria);
    circleBase(svg, O, R);
    const arcO = el('path', { fill: 'rgba(220,38,38,.15)', stroke: '#dc2626', 'stroke-width': 2.5 }, svg);
    const oa = line(svg, '#dc2626'), ob = line(svg, '#dc2626');
    const ca = line(svg, '#2563eb'), cb = line(svg, '#2563eb');
    const da = line(svg, '#059669', 2.5, { 'stroke-dasharray': '6 4' }), db = line(svg, '#059669', 2.5, { 'stroke-dasharray': '6 4' });
    const arcC = el('path', { fill: 'none', stroke: '#2563eb', 'stroke-width': 2.5 }, svg);
    const arcD = el('path', { fill: 'none', stroke: '#059669', 'stroke-width': 2.5 }, svg);
    dot(svg, '#1f2937', 3.5).setAttribute('cx', O.x); svg.lastChild.setAttribute('cy', O.y);
    const lO = lbl(svg, 'O'), lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C'), lD = lbl(svg, 'D');
    const tO = valText(svg, '#dc2626'), tC = valText(svg, '#2563eb'), tD = valText(svg, '#059669');
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hC = makeHandle(svg, 'C'), hD = makeHandle(svg, 'D');
    hA.setAttribute('fill', '#dc2626'); hB.setAttribute('fill', '#dc2626'); hD.setAttribute('fill', '#059669');
    const pts = () => ({ A: onCircle(O, R, S.a), B: onCircle(O, R, S.b), C: onCircle(O, R, majorPos(S.a, S.b, S.fc)), Dd: onCircle(O, R, majorPos(S.a, S.b, S.fd)) });

    function update() {
      const { A, B, C, Dd } = pts();
      setLine(oa, O, A); setLine(ob, O, B); setLine(ca, C, A); setLine(cb, C, B); setLine(da, Dd, A); setLine(db, Dd, B);
      const theta = Math.abs(norm180(S.b - S.a)), acb = angleAt(C, A, B), adb = angleAt(Dd, A, B);
      const uA = unitVec(O, A), uB = unitVec(O, B), r1 = 26, sweep = norm180(S.b - S.a) >= 0 ? 1 : 0;
      arcO.setAttribute('d', `M ${O.x} ${O.y} L ${O.x + uA.x * r1} ${O.y + uA.y * r1} A ${r1} ${r1} 0 0 ${sweep} ${O.x + uB.x * r1} ${O.y + uB.y * r1} Z`);
      angArc(arcC, C, A, B, 24); angArc(arcD, Dd, A, B, 24);
      const sx = uA.x + uB.x, sy = uA.y + uB.y, sl = Math.hypot(sx, sy), md = sl < 1e-6 ? { x: -uA.y, y: uA.x } : { x: sx / sl, y: sy / sl };
      place(tO, O.x + md.x * 46, O.y + md.y * 46 - 1); tO.textContent = f1(theta) + '°';
      const wc = unitVec(C, mid(A, B)), wd = unitVec(Dd, mid(A, B));
      place(tC, C.x + wc.x * 42, C.y + wc.y * 42 - 1); tC.textContent = f1(acb) + '°';
      place(tD, Dd.x + wd.x * 42, Dd.y + wd.y * 42 - 1); tD.textContent = f1(adb) + '°';
      [[lA, A], [lB, B], [lC, C], [lD, Dd]].forEach(([l, v]) => { const p = away(O, v, 20); place(l, p.x, p.y); });
      place(lO, O.x - 14, O.y + 22);
      setPt(hA, A); setPt(hB, B); setPt(hC, C); setPt(hD, Dd);
      api.emit('m1_', {
        aob: theta, acb, adb, twice: 2 * acb,
        eq: `∠AOB = 2 × ∠ACB  (${f1(theta)}° = 2 × ${f1(acb)}°)` + (Math.abs(acb - adb) < 0.05 ? `  ·  ∠ACB = ∠ADB` : '')
      }, { aob: theta, acb, adb });
    }
    function dragEnd(key) {
      return (p) => {
        const ns = { ...S }; ns[key] = angOf(O, p);
        const other = key === 'a' ? ns.b : ns.a;
        if (Math.abs(Math.abs(norm180(ns[key] - other)) - 180) <= IA.SNAP) ns[key] = other + 180;
        if (Math.abs(norm180(ns.b - ns.a)) < IA.MIN_SEP) return;
        S = ns; update();
      };
    }
    attachDrag(svg, hA, dragEnd('a')); attachDrag(svg, hB, dragEnd('b'));
    ['fc', 'fd'].forEach((k, i) => attachDrag(svg, i ? hD : hC, (p) => {
      const f = majorFrac(S.a, S.b, angOf(O, p));
      if (f < IA.MIN_F || f > 1 - IA.MIN_F) return;
      S = { ...S, [k]: f }; update();
    }));
    stage.appendChild(resetBar(L, () => { S = { ...IA.INIT }; update(); }));
    update();
  }

  const SC = { O: O0, R: 100, INIT: -60, MIN: 8 };
  function mountSemicircle(stage, api, L) {
    const { O, R } = SC;
    const A = { x: O.x - R, y: O.y }, B = { x: O.x + R, y: O.y };
    let g = SC.INIT;
    let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
    const svg = newSvg(stage, L.aria);
    const circ = circleBase(svg, O, R);
    const tri = el('polygon', { fill: 'rgba(37,99,235,.08)', stroke: 'none' }, svg);
    const ca = line(svg, '#2563eb', 2.5), cb = line(svg, '#2563eb', 2.5);
    const ab = line(svg, '#dc2626', 3);
    const rm = el('polyline', { fill: 'rgba(5,150,105,.2)', stroke: '#059669', 'stroke-width': 2, 'data-kind': 'right-mark' }, svg);
    const dO = cdot(svg, O);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C'), lO = lbl(svg, 'O');
    const hC = makeHandle(svg, 'C'); hC.setAttribute('fill', '#7c3aed');
    setLine(ab, A, B);
    function update() {
      const C = onCircle(O, R, g);
      tri.setAttribute('points', `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`);
      setLine(ca, C, A); setLine(cb, C, B);
      rightMark(rm, C, A, B, 16);
      place(lA, A.x - 18, A.y + 4); place(lB, B.x + 18, B.y + 4);
      const p = away(O, C, 20); place(lC, p.x, p.y); place(lO, O.x, O.y + (C.y < O.y ? 20 : -14));
      setPt(hC, C);
      const acb = angleAt(C, A, B), cab = angleAt(A, B, C), cba = angleAt(B, A, C);
      api.emit('m2_', { acb, cab, cba, sum: cab + cba, eq: `AC² + BC² = ${f2(dist(A, C) ** 2 / UN / UN)} + ${f2(dist(B, C) ** 2 / UN / UN)} = ${f2(dist(A, B) ** 2 / UN / UN)} = AB²` }, { acb, cab, cba });
    }
    attachDrag(svg, hC, (p) => {
      const ng = angOf(O, p), n = Math.abs(norm180(ng));          // 0 = ត្រង់ B, 180 = ត្រង់ A
      if (n < SC.MIN || n > 180 - SC.MIN) return;
      g = ng; update();
    });
    stage.appendChild(resetBar(L, () => { stopA(); g = SC.INIT; update(); }));
    update();
    [hC].forEach((h) => h.addEventListener('pointerdown', stopA));
    replay = addReplay(stage, svg, api, L, [
      [circ, dO, lO],
      [ab, lA, lB],
      [ca, cb, tri, rm, lC]
    ], [
      () => [{ type: 'compass', c: O, r: R, a0: -Math.PI / 2, sweep: Construct2D.helpers.TAU, reveal: [circ] }],
      () => [{ type: 'ruler', a: A, b: B, reveal: [ab] }],
      () => { const C = onCircle(O, R, g); return [{ type: 'ruler', a: C, b: A, reveal: [ca] }, { type: 'ruler', a: C, b: B, reveal: [cb] }]; }
    ]);
    return () => replay.destroyAnim();
  }

  const CY = { O: O0, R: 100, INIT: [200, 290, 20, 130], MIN_GAP: 25 };
  function cyValid(t, mn) {
    let sum = 0;
    for (let i = 0; i < 4; i++) { const g = norm360(t[(i + 1) % 4] - t[i]); if (g < mn) return false; sum += g; }
    return Math.abs(sum - 360) < 1e-6;
  }
  function mountCyclicQuad(stage, api, L) {
    const { O, R } = CY;
    let t = CY.INIT.slice();
    let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
    const svg = newSvg(stage, L.aria);
    const circ = circleBase(svg, O, R);
    const quad = el('polygon', { fill: 'rgba(124,58,237,.08)', stroke: 'none' }, svg);
    const edges = [0, 1, 2, 3].map(() => line(svg, '#7c3aed', 2.5));
    const extE = (P) => { const u = unitVec(P[1], P[2]); return { x: P[2].x + u.x * 55, y: P[2].y + u.y * 55 }; };
    const ext = line(svg, '#7c3aed', 2, { 'stroke-dasharray': '5 4' });
    const arcs = ['#dc2626', '#2563eb', '#dc2626', '#2563eb'].map((c) => el('path', { fill: 'none', stroke: c, 'stroke-width': 2.5 }, svg));
    const arcE = el('path', { fill: 'none', stroke: '#059669', 'stroke-width': 2.5 }, svg);
    const names = ['A', 'B', 'C', 'D'], ls = names.map((n) => lbl(svg, n)), lE = lbl(svg, 'E');
    const vt = ['#dc2626', '#2563eb', '#dc2626', '#2563eb'].map((c) => valText(svg, c)), tE = valText(svg, '#059669');
    const hs = names.map((n) => makeHandle(svg, n));
    function update() {
      const P = t.map((a) => onCircle(O, R, a)), [A, B, C, Dd] = P;
      quad.setAttribute('points', P.map((p) => `${p.x},${p.y}`).join(' '));
      const E = extE(P);
      edges.forEach((e, i) => setLine(e, P[i], P[(i + 1) % 4]));
      setLine(ext, C, E);
      const ang = [angleAt(A, Dd, B), angleAt(B, A, C), angleAt(C, B, Dd), angleAt(Dd, C, A)];
      [[A, Dd, B], [B, A, C], [C, B, Dd], [Dd, C, A]].forEach(([v, q, s], i) => {
        angArc(arcs[i], v, q, s, 20);
        const w = unitVec(v, mid(q, s));
        place(vt[i], v.x + w.x * 38, v.y + w.y * 38 - 1); vt[i].textContent = f1(ang[i]) + '°';
        const lp = away(O, v, 20); place(ls[i], lp.x, lp.y); setPt(hs[i], v);
      });
      angArc(arcE, C, Dd, E, 30);
      const wE = unitVec(C, mid(Dd, E)); place(tE, C.x + wE.x * 50, C.y + wE.y * 50 - 1);
      const ex = angleAt(C, Dd, E); tE.textContent = f1(ex) + '°';
      place(lE, E.x + 12, E.y);
      api.emit('m3_', {
        A: ang[0], B: ang[1], C: ang[2], D: ang[3], AC: ang[0] + ang[2], BD: ang[1] + ang[3], ext: ex
      }, { A: ang[0], B: ang[1], C: ang[2], D: ang[3], ext: ex });
    }
    hs.forEach((h, i) => attachDrag(svg, h, (p) => {
      const nt = t.slice(); nt[i] = angOf(O, p);
      if (!cyValid(nt, CY.MIN_GAP)) return;
      t = nt; update();
    }));
    stage.appendChild(resetBar(L, () => { stopA(); t = CY.INIT.slice(); update(); }));
    update();
    hs.forEach((h) => h.addEventListener('pointerdown', stopA));
    replay = addReplay(stage, svg, api, L, [
      [circ],
      [...edges, quad, ...ls],
      [ext, lE, arcE, tE, ...arcs, ...vt]
    ], [
      () => [{ type: 'compass', c: O, r: R, a0: -Math.PI / 2, sweep: Construct2D.helpers.TAU, reveal: [circ] }],
      () => { const P = t.map((a) => onCircle(O, R, a)); return edges.map((e, i) => ({ type: 'ruler', a: P[i], b: P[(i + 1) % 4], reveal: [e] })); },
      () => { const P = t.map((a) => onCircle(O, R, a)); return [{ type: 'ruler', a: P[2], b: extE(P), reveal: [ext] }]; }
    ]);
    return () => replay.destroyAnim();
  }

  /* --- ផ្នែក ៤: មុំក្នុង / មុំក្រៅ / មុំបន្ទាត់ប៉ះ-អង្កត់ធ្នូ --- */
  /** ចំនុចប្រសព្វនៃបន្ទាត់ AC និង BD (មុខងារសុទ្ធ) */
  function lineIntersect(p1, p2, p3, p4) {
    const d = (p1.x - p2.x) * (p3.y - p4.y) - (p1.y - p2.y) * (p3.x - p4.x);
    const a = p1.x * p2.y - p1.y * p2.x, b = p3.x * p4.y - p3.y * p4.x;
    return { x: (a * (p3.x - p4.x) - (p1.x - p2.x) * b) / d, y: (a * (p3.y - p4.y) - (p1.y - p2.y) * b) / d };
  }

  const IN = { O: O0, R: 100, INIT: [200, 290, 20, 130], MIN_GAP: 25 };
  function mountInteriorAngle(stage, api, L) {
    const { O, R } = IN;
    let t = IN.INIT.slice();
    const svg = newSvg(stage, L.aria);
    circleBase(svg, O, R);
    const aBC = el('path', { fill: 'none', stroke: '#f59e0b', 'stroke-width': 5 }, svg), aAD = el('path', { fill: 'none', stroke: '#059669', 'stroke-width': 5 }, svg);
    const ac = line(svg, '#dc2626', 2.5), bd = line(svg, '#2563eb', 2.5);
    const arcP = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2.5 }, svg);
    const dP = dot(svg, '#7c3aed');
    const names = ['A', 'B', 'C', 'D'], ls = names.map((n) => lbl(svg, n)), lP = lbl(svg, 'P'), tP = valText(svg, '#7c3aed');
    const hs = names.map((n) => makeHandle(svg, n));
    function update() {
      const [A, B, C, Dd] = t.map((a) => onCircle(O, R, a));
      const P = lineIntersect(A, C, B, Dd);
      setLine(ac, A, C); setLine(bd, B, Dd); setPt(dP, P);
      aBC.setAttribute('d', circArc(O, R, t[1], t[2])); aAD.setAttribute('d', circArc(O, R, t[3], t[0]));
      angArc(arcP, P, B, C, 22);
      const w = unitVec(P, mid(B, C)); place(tP, P.x + w.x * 40, P.y + w.y * 40 - 1);
      const ang = angleAt(P, B, C); tP.textContent = f1(ang) + '°';
      place(lP, P.x - w.x * 16, P.y - w.y * 16);
      [A, B, C, Dd].forEach((v, i) => { const q = away(O, v, 20); place(ls[i], q.x, q.y); setPt(hs[i], v); });
      const bc = norm360(t[2] - t[1]), ad = norm360(t[0] - t[3]);
      api.emit('m4a_', { bc, ad, half: (bc + ad) / 2, ang, eq: `∠BPC = ½(⌒BC + ⌒AD) = ½(${f1(bc)}° + ${f1(ad)}°) = ${f1((bc + ad) / 2)}°` }, { bc, ad, ang });
    }
    hs.forEach((h, i) => attachDrag(svg, h, (p) => {
      const nt = t.slice(); nt[i] = angOf(O, p);
      if (!cyValid(nt, IN.MIN_GAP)) return;
      t = nt; update();
    }));
    stage.appendChild(resetBar(L, () => { t = IN.INIT.slice(); update(); }));
    update();
  }

  const EX = { O: { x: 140, y: 150 }, R: 65, INIT: { P: { x: 340, y: 80 }, k1: -0.6, k2: 0.5 }, MIN_K: 1.6, MAX_KAPPA: 0.9, MIN_DK: 0.2 };
  /** ចំណុចកាត់ទាំងពីរ (ជិត, ឆ្ងាយ) នៃកាត់ពី P តាមទិស phi លើរង្វង់ (មុខងារសុទ្ធ) */
  function secantPoints(O, R, P, phi) {
    const u = { x: Math.cos(phi), y: Math.sin(phi) }, w = { x: P.x - O.x, y: P.y - O.y };
    const b = w.x * u.x + w.y * u.y, c = w.x * w.x + w.y * w.y - R * R, s = Math.sqrt(Math.max(0, b * b - c));
    return { near: { x: P.x + (-b - s) * u.x, y: P.y + (-b - s) * u.y }, far: { x: P.x + (-b + s) * u.x, y: P.y + (-b + s) * u.y } };
  }
  function mountExteriorAngle(stage, api, L) {
    const { O, R } = EX;
    let S = { P: { ...EX.INIT.P }, k1: EX.INIT.k1, k2: EX.INIT.k2 };
    const svg = newSvg(stage, L.aria);
    circleBase(svg, O, R);
    const aFar = el('path', { fill: 'none', stroke: '#f59e0b', 'stroke-width': 5 }, svg), aNear = el('path', { fill: 'none', stroke: '#059669', 'stroke-width': 5 }, svg);
    const s1 = line(svg, '#dc2626', 2.5), s2 = line(svg, '#2563eb', 2.5);
    const arcP = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2.5 }, svg);
    const dN1 = dot(svg, '#dc2626'), dN2 = dot(svg, '#2563eb');
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C'), lD = lbl(svg, 'D'), lP = lbl(svg, 'P'), tP = valText(svg, '#7c3aed');
    const hP = makeHandle(svg, 'P'), hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B');
    hP.setAttribute('fill', '#7c3aed'); hA.setAttribute('fill', '#dc2626');
    const gamma = () => Math.asin(R / dist(O, S.P));
    const phi0 = () => Math.atan2(O.y - S.P.y, O.x - S.P.x);
    const inArc = (a, b, x) => norm360(x - a) < norm360(b - a);
    const arcNot = (a, b, c1, c2) => { const g = norm360(b - a); return (inArc(a, b, c1) || inArc(a, b, c2)) ? 360 - g : g; };
    function update() {
      const { P } = S, g = gamma();
      const q1 = secantPoints(O, R, P, phi0() + S.k1 * g), q2 = secantPoints(O, R, P, phi0() + S.k2 * g);
      const A = q1.far, D1 = q1.near, B = q2.far, C = q2.near;      // A, B = ចុងឆ្ងាយ · D, C = ចុងជិត
      setLine(s1, P, A); setLine(s2, P, B); setPt(dN1, D1); setPt(dN2, C);
      const aA = angOf(O, A), aB = angOf(O, B), aC = angOf(O, C), aD = angOf(O, D1);
      const far = arcNot(aA, aB, aC, aD), near = arcNot(aD, aC, aA, aB);
      const farS = !(inArc(aA, aB, aC) || inArc(aA, aB, aD)) ? [aA, aB] : [aB, aA];
      const nearS = !(inArc(aD, aC, aA) || inArc(aD, aC, aB)) ? [aD, aC] : [aC, aD];
      aFar.setAttribute('d', circArc(O, R, farS[0], farS[1])); aNear.setAttribute('d', circArc(O, R, nearS[0], nearS[1]));
      angArc(arcP, P, A, B, 30);
      const w = unitVec(P, O); place(tP, P.x + w.x * 55, P.y + w.y * 55 - 1);
      const ang = angleAt(P, A, B); tP.textContent = f1(ang) + '°';
      place(lP, P.x - w.x * 20, P.y - w.y * 20);
      [[lA, A], [lB, B], [lC, C], [lD, D1]].forEach(([l, v], i) => { const q = away(O, v, i < 2 ? 18 : -17); place(l, q.x, q.y); });
      setPt(hP, P); setPt(hA, A); setPt(hB, B);
      api.emit('m4b_', { far, near, half: (far - near) / 2, ang, eq: `∠APB = ½(⌒AB − ⌒CD) = ½(${f1(far)}° − ${f1(near)}°) = ${f1((far - near) / 2)}°` }, { far, near, ang });
    }
    const kDrag = (key) => (p) => {
      const g = gamma(), phi = Math.atan2(p.y - S.P.y, p.x - S.P.x);
      const kk = clamp(norm180((phi - phi0()) / D) * D / g, -EX.MAX_KAPPA, EX.MAX_KAPPA);
      const ns = { ...S, [key]: kk };
      if (ns.k2 - ns.k1 < EX.MIN_DK) return;
      S = ns; update();
    };
    attachDrag(svg, hA, kDrag('k1')); attachDrag(svg, hB, kDrag('k2'));
    attachDrag(svg, hP, (p) => { if (dist(O, p) < EX.MIN_K * R) return; S = { ...S, P: p }; update(); });
    stage.appendChild(resetBar(L, () => { S = { P: { ...EX.INIT.P }, k1: EX.INIT.k1, k2: EX.INIT.k2 }; update(); }));
    update();
  }

  const TC = { O: O0, R: 100, INIT: { a: 200, b: 320, fc: 0.5 }, MIN_SEP: 15, MIN_F: 0.08 };
  function mountTangentChord(stage, api, L) {
    const { O, R } = TC;
    let S = { ...TC.INIT };
    let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
    const svg = newSvg(stage, L.aria);
    const circ = circleBase(svg, O, R);
    const tg = line(svg, '#dc2626', 3);
    const ab = line(svg, '#7c3aed', 2.5), ca = line(svg, '#2563eb', 2.5), cb = line(svg, '#2563eb', 2.5);
    const arcT = el('path', { fill: 'none', stroke: '#dc2626', 'stroke-width': 2.5 }, svg), arcC = el('path', { fill: 'none', stroke: '#2563eb', 'stroke-width': 2.5 }, svg);
    const arcAB = el('path', { fill: 'none', stroke: '#f59e0b', 'stroke-width': 5 }, svg);
    const rmA = el('polyline', { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 1.8, 'data-kind': 'right-mark' }, svg);
    const dO = cdot(svg, O);
    const oa = line(svg, '#f59e0b', 2, { 'stroke-dasharray': '5 4' });
    let last = null;
    const lO = lbl(svg, 'O'), lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C'), lT = lbl(svg, 'T');
    const tT = valText(svg, '#dc2626'), tC = valText(svg, '#2563eb');
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hC = makeHandle(svg, 'C');
    hA.setAttribute('fill', '#dc2626'); hC.setAttribute('fill', '#2563eb');
    function update() {
      const A = onCircle(O, R, S.a), B = onCircle(O, R, S.b), C = onCircle(O, R, majorPos(S.a, S.b, S.fc));
      const sg = norm180(S.b - S.a) >= 0 ? 1 : -1, tv = { x: -Math.sin(S.a * D) * sg, y: Math.cos(S.a * D) * sg };
      const T = { x: A.x + tv.x * 75, y: A.y + tv.y * 75 }, T2 = { x: A.x - tv.x * 75, y: A.y - tv.y * 75 };
      setLine(tg, T2, T); setLine(ab, A, B); setLine(ca, C, A); setLine(cb, C, B); setLine(oa, O, A);
      last = { A, B, C, T, T2 };
      const minor = norm180(S.b - S.a);
      arcAB.setAttribute('d', minor >= 0 ? circArc(O, R, S.a, S.b) : circArc(O, R, S.b, S.a));
      angArc(arcT, A, T, B, 24); angArc(arcC, C, A, B, 24);
      rightMark(rmA, A, O, T, 9);
      const wt = unitVec(A, mid(T, B)); place(tT, A.x + wt.x * 46, A.y + wt.y * 46 - 1);
      const wc = unitVec(C, mid(A, B)); place(tC, C.x + wc.x * 42, C.y + wc.y * 42 - 1);
      const tab = angleAt(A, T, B), acb = angleAt(C, A, B);
      tT.textContent = f1(tab) + '°'; tC.textContent = f1(acb) + '°';
      [[lA, A], [lB, B], [lC, C]].forEach(([l, v]) => { const q = away(O, v, 20); place(l, q.x, q.y); });
      place(lT, T.x + 4, T.y - 12); place(lO, O.x - 14, O.y + 22);
      setPt(hA, A); setPt(hB, B); setPt(hC, C);
      api.emit('m4c_', { arc: Math.abs(minor), tab, acb, eq: `∠TAB = ∠ACB = ½ ⌒AB = ${f1(Math.abs(minor) / 2)}°` }, { arc: Math.abs(minor), tab, acb });
    }
    const dEnd = (key) => (p) => {
      const ns = { ...S, [key]: angOf(O, p) };
      if (Math.abs(norm180(ns.b - ns.a)) < TC.MIN_SEP || Math.abs(Math.abs(norm180(ns.b - ns.a)) - 180) < 3) return;
      S = ns; update();
    };
    attachDrag(svg, hA, dEnd('a')); attachDrag(svg, hB, dEnd('b'));
    attachDrag(svg, hC, (p) => { const f = majorFrac(S.a, S.b, angOf(O, p)); if (f < TC.MIN_F || f > 1 - TC.MIN_F) return; S = { ...S, fc: f }; update(); });
    stage.appendChild(resetBar(L, () => { stopA(); S = { ...TC.INIT }; update(); }));
    update();
    [hA, hB, hC].forEach((h) => h.addEventListener('pointerdown', stopA));
    replay = addReplay(stage, svg, api, L, [
      [circ, dO, lO, oa, lA],
      [tg, rmA, lT],
      [ab, lB, ca, cb, lC, arcT, arcC, arcAB, tT, tC]
    ], [
      () => [{ type: 'compass', c: O, r: R, a0: S.a * D, sweep: Construct2D.helpers.TAU, reveal: [circ] }, { type: 'ruler', a: O, b: last.A, reveal: [oa] }],
      () => [{ type: 'square', a: last.T2, b: last.T, foot: last.A, w: unitVec(last.A, O), reveal: [tg] }],
      () => [{ type: 'ruler', a: last.A, b: last.B, reveal: [ab] }, { type: 'ruler', a: last.C, b: last.A, reveal: [ca] }, { type: 'ruler', a: last.C, b: last.B, reveal: [cb] }]
    ]);
    return () => replay.destroyAnim();
  }


  /* ---- របៀបរង «មុំផ្ចិតពីរស្មើគ្នា»: ធ្នូ AB = ធ្នូ CD ⇔ ∠AOB = ∠COD ---- */
  const CE = { O: O0, R: 100, INIT: [200, 300, 20, 90], MIN: 15, SNAP: 2.5 };
  const arcSpan = (a, b) => { const s = norm180(b - a); return { a0: s >= 0 ? a : b, g: Math.abs(s) }; };
  function mountCentralEq(stage, api, L) {
    const { O, R } = CE;
    let ang = CE.INIT.slice();
    const svg = newSvg(stage, L.aria);
    circleBase(svg, O, R);
    const secA = el('path', { fill: 'rgba(220,38,38,.15)', stroke: '#dc2626', 'stroke-width': 2 }, svg);
    const secC = el('path', { fill: 'rgba(37,99,235,.15)', stroke: '#2563eb', 'stroke-width': 2 }, svg);
    const arcA = el('path', { fill: 'none', stroke: '#dc2626', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
    const arcC = el('path', { fill: 'none', stroke: '#2563eb', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
    dot(svg, '#1f2937', 3.5).setAttribute('cx', O.x); svg.lastChild.setAttribute('cy', O.y);
    const names = ['A', 'B', 'C', 'D'], ls = names.map((n) => lbl(svg, n)), lO = lbl(svg, 'O');
    const tA = valText(svg, '#dc2626'), tC = valText(svg, '#2563eb');
    const hs = names.map((n, i) => { const h = makeHandle(svg, n); h.setAttribute('fill', i < 2 ? '#dc2626' : '#2563eb'); return h; });
    const sep = (a, b) => Math.abs(norm180(b - a));
    function shape(a, b) {
      const { a0, g } = arcSpan(a, b), p = onCircle(O, R, a0), q = onCircle(O, R, a0 + g), fl = g > 180 ? 1 : 0;
      return { sec: `M ${O.x} ${O.y} L ${p.x} ${p.y} A ${R} ${R} 0 ${fl} 1 ${q.x} ${q.y} Z`, arc: `M ${p.x} ${p.y} A ${R} ${R} 0 ${fl} 1 ${q.x} ${q.y}`, mid: onCircle(O, 42, a0 + g / 2) };
    }
    function update() {
      const [A, B, C, Dd] = ang.map((a) => onCircle(O, R, a)), s1 = shape(ang[0], ang[1]), s2 = shape(ang[2], ang[3]);
      secA.setAttribute('d', s1.sec); arcA.setAttribute('d', s1.arc); secC.setAttribute('d', s2.sec); arcC.setAttribute('d', s2.arc);
      const aob = sep(ang[0], ang[1]), cod = sep(ang[2], ang[3]);
      place(tA, s1.mid.x, s1.mid.y - 1); tA.textContent = f1(aob) + '°'; place(tC, s2.mid.x, s2.mid.y - 1); tC.textContent = f1(cod) + '°';
      [A, B, C, Dd].forEach((v, i) => { const p = away(O, v, 20); place(ls[i], p.x, p.y); setPt(hs[i], v); });
      place(lO, O.x - 14, O.y + 22);
      const rel = Math.abs(aob - cod) < 0.005 ? '=' : (aob > cod ? '>' : '<'), w = L.arcWord || 'arc';
      api.emit('m1b_', {
        aob, cod, arcAB: aob, arcCD: cod, AB: dist(A, B) / UN, CD: dist(C, Dd) / UN,
        eq: `∠AOB ${rel} ∠COD ⇔ ${w} AB ${rel} ${w} CD` + (rel === '=' ? '  ·  AB = CD' : '')
      }, { aob, cod, equal: rel === '=' });
    }
    hs.forEach((h, i) => attachDrag(svg, h, (p) => {
      const partner = ang[i ^ 1], other = i < 2 ? sep(ang[2], ang[3]) : sep(ang[0], ang[1]);
      let na = angOf(O, p), s = sep(partner, na);
      if (s < CE.MIN) return;
      if (Math.abs(s - other) <= CE.SNAP) { const sg = norm180(na - partner) >= 0 ? 1 : -1; na = partner + sg * other; }
      ang = ang.slice(); ang[i] = na; update();
    }));
    stage.appendChild(resetBar(L, () => { ang = CE.INIT.slice(); update(); }));
    update();
  }

  /* ---- របៀប ១: មុំផ្ចិត និងធ្នូ (∠AOB = ធ្នូ AB) ---- */
  function mountCentralArc(stage, api, L) {
    const { O, R } = CE;
    let a = 200, b = 320;
    const svg = newSvg(stage, L.aria);
    circleBase(svg, O, R);
    const sec = el('path', { fill: 'rgba(220,38,38,.15)', stroke: '#dc2626', 'stroke-width': 2 }, svg);
    const arc = el('path', { fill: 'none', stroke: '#dc2626', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
    const ch = line(svg, '#6b7280', 1.8, { 'stroke-dasharray': '5 4' });
    dot(svg, '#1f2937', 3.5).setAttribute('cx', O.x); svg.lastChild.setAttribute('cy', O.y);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lO = lbl(svg, 'O'), tO = valText(svg, '#dc2626'), tArc = valText(svg, '#dc2626');
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B');
    hA.setAttribute('fill', '#dc2626'); hB.setAttribute('fill', '#dc2626');
    function update() {
      const A = onCircle(O, R, a), B = onCircle(O, R, b), { a0, g } = arcSpan(a, b), p = onCircle(O, R, a0), q = onCircle(O, R, a0 + g), fl = g > 180 ? 1 : 0;
      sec.setAttribute('d', `M ${O.x} ${O.y} L ${p.x} ${p.y} A ${R} ${R} 0 ${fl} 1 ${q.x} ${q.y} Z`);
      arc.setAttribute('d', `M ${p.x} ${p.y} A ${R} ${R} 0 ${fl} 1 ${q.x} ${q.y}`);
      setLine(ch, A, B);
      const m = onCircle(O, 40, a0 + g / 2), mo = onCircle(O, R + 24, a0 + g / 2);
      place(tO, m.x, m.y - 1); tO.textContent = f1(g) + '°'; place(tArc, mo.x, mo.y - 1); tArc.textContent = f1(g) + '°';
      [[lA, A], [lB, B]].forEach(([l, v]) => { const w = away(O, v, 20); place(l, w.x, w.y); });
      place(lO, O.x - 14, O.y + 22); setPt(hA, A); setPt(hB, B);
      api.emit('m1_', { aob: g, arc: g, chord: dist(A, B) / UN, eq: `∠AOB = ${L.arcWord || 'arc'} AB = ${f1(g)}°` }, { aob: g, arc: g });
    }
    [['a', hA], ['b', hB]].forEach(([k, h]) => attachDrag(svg, h, (p) => {
      let na = angOf(O, p); const other = k === 'a' ? b : a;
      if (Math.abs(norm180(na - other)) < CE.MIN) return;
      if (Math.abs(Math.abs(norm180(na - other)) - 180) <= CE.SNAP) na = other + 180;
      if (k === 'a') a = na; else b = na; update();
    }));
    stage.appendChild(resetBar(L, () => { a = 200; b = 320; update(); }));
    update();
  }
  /** របៀប ១ មានប៊ូតុងប្តូរទៅ «មុំផ្ចិតពីរស្មើគ្នា» */
  function mountCentralToggle(stage, api, L) {
    const holder = document.createElement('div'), bar = document.createElement('div'), btn = document.createElement('button');
    bar.className = 'fig-controls'; btn.type = 'button'; btn.className = 'btn-view'; bar.appendChild(btn);
    let eq = false;
    function show() {
      holder.innerHTML = ''; api.show(eq ? 'm1b_' : 'm1_');
      btn.textContent = eq ? (L.toArc || 'Back to central angle and arc') : (L.toEqual || 'Equal central angles');
      btn.setAttribute('aria-pressed', String(eq));
      (eq ? mountCentralEq : mountCentralArc)(holder, api, L);
    }
    btn.addEventListener('click', () => { eq = !eq; show(); });
    stage.append(bar, holder);
    show();
  }

  /* ---- របៀប ៣: មុំចារឹកពីរស្ទាក់ធ្នូតែមួយ (∠APB = ∠AQB) ---- */
  function mountSameArc(stage, api, L) {
    const { O, R } = IA;
    let S = { ...IA.INIT };
    const svg = newSvg(stage, L.aria);
    circleBase(svg, O, R);
    const arcAB = el('path', { fill: 'none', stroke: '#dc2626', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
    const pa = line(svg, '#2563eb'), pb = line(svg, '#2563eb'), qa = line(svg, '#059669', 2.5, { 'stroke-dasharray': '6 4' }), qb = line(svg, '#059669', 2.5, { 'stroke-dasharray': '6 4' });
    const arcP = el('path', { fill: 'none', stroke: '#2563eb', 'stroke-width': 2.5 }, svg), arcQ = el('path', { fill: 'none', stroke: '#059669', 'stroke-width': 2.5 }, svg);
    dot(svg, '#1f2937', 3.5).setAttribute('cx', O.x); svg.lastChild.setAttribute('cy', O.y);
    const names = ['A', 'B', 'P', 'Q'], ls = names.map((n) => lbl(svg, n)), tP = valText(svg, '#2563eb'), tQ = valText(svg, '#059669');
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hP = makeHandle(svg, 'P'), hQ = makeHandle(svg, 'Q');
    hA.setAttribute('fill', '#dc2626'); hB.setAttribute('fill', '#dc2626'); hQ.setAttribute('fill', '#059669');
    function update() {
      const A = onCircle(O, R, S.a), B = onCircle(O, R, S.b), P = onCircle(O, R, majorPos(S.a, S.b, S.fc)), Q = onCircle(O, R, majorPos(S.a, S.b, S.fd));
      const { a0, g } = arcSpan(S.a, S.b); arcAB.setAttribute('d', circArc(O, R, a0, a0 + g));
      setLine(pa, P, A); setLine(pb, P, B); setLine(qa, Q, A); setLine(qb, Q, B);
      angArc(arcP, P, A, B, 24); angArc(arcQ, Q, A, B, 24);
      const apb = angleAt(P, A, B), aqb = angleAt(Q, A, B);
      const wp = unitVec(P, mid(A, B)), wq = unitVec(Q, mid(A, B));
      place(tP, P.x + wp.x * 42, P.y + wp.y * 42 - 1); tP.textContent = f1(apb) + '°'; place(tQ, Q.x + wq.x * 42, Q.y + wq.y * 42 - 1); tQ.textContent = f1(aqb) + '°';
      [A, B, P, Q].forEach((v, i) => { const w = away(O, v, 20); place(ls[i], w.x, w.y); });
      setPt(hA, A); setPt(hB, B); setPt(hP, P); setPt(hQ, Q);
      api.emit('m3_', { apb, aqb, arc: g, half: g / 2, eq: `∠APB = ∠AQB = ½ ${L.arcWord || 'arc'} AB = ${f1(g / 2)}°` }, { apb, aqb, arc: g });
    }
    const dragEnd = (key) => (p) => {
      const ns = { ...S }; ns[key] = angOf(O, p);
      const other = key === 'a' ? ns.b : ns.a;
      if (Math.abs(Math.abs(norm180(ns[key] - other)) - 180) <= IA.SNAP) ns[key] = other + 180;
      if (Math.abs(norm180(ns.b - ns.a)) < IA.MIN_SEP) return;
      S = ns; update();
    };
    attachDrag(svg, hA, dragEnd('a')); attachDrag(svg, hB, dragEnd('b'));
    ['fc', 'fd'].forEach((k, i) => attachDrag(svg, i ? hQ : hP, (p) => {
      const f = majorFrac(S.a, S.b, angOf(O, p));
      if (f < IA.MIN_F || f > 1 - IA.MIN_F) return;
      S = { ...S, [k]: f }; update();
    }));
    stage.appendChild(resetBar(L, () => { S = { ...IA.INIT }; update(); }));
    update();
  }
  /** ប្តូរ prefix នៃតម្លៃផ្ទាល់ (ដើម្បីប្រើសំណង់ដើមក្នុងលេខរបៀបថ្មី) */
  const px = (fn, map) => (stage, api, L) => fn(stage, { fmt: api.fmt, show: api.show, emit: (p, v, r) => api.emit(map[p] || p, v, r) }, L);

  const AS = { O: O0, rMin: 40, rMax: 100, INIT: { r: 50, al: 90 }, aMin: 25, aMax: 335 };
  function mountSector(stage, api, L) {
    const { O } = AS;
    let S = { ...AS.INIT };
    const svg = newSvg(stage, L.aria);
    const full = el('circle', { cx: O.x, cy: O.y, fill: 'none', stroke: '#9ca3af', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    const sec = el('path', { fill: 'rgba(37,99,235,.18)', stroke: '#2563eb', 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
    const arc = el('path', { fill: 'none', stroke: '#dc2626', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, svg);
    const arcA = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2.5 }, svg);
    dot(svg, '#1f2937', 3.5).setAttribute('cx', O.x); svg.lastChild.setAttribute('cy', O.y);
    const lO = lbl(svg, 'O'), lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), tA = valText(svg, '#7c3aed');
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B');
    hA.setAttribute('fill', '#dc2626'); hB.setAttribute('fill', '#7c3aed');
    function update() {
      const r = S.r, al = S.al, A = { x: O.x + r, y: O.y }, B = { x: O.x + r * Math.cos(al * D), y: O.y - r * Math.sin(al * D) };
      full.setAttribute('r', r);
      const large = al > 180 ? 1 : 0;
      sec.setAttribute('d', `M ${O.x} ${O.y} L ${A.x} ${A.y} A ${r} ${r} 0 ${large} 0 ${B.x} ${B.y} Z`);
      arc.setAttribute('d', `M ${A.x} ${A.y} A ${r} ${r} 0 ${large} 0 ${B.x} ${B.y}`);
      const ra = 18; arcA.setAttribute('d', `M ${O.x + ra} ${O.y} A ${ra} ${ra} 0 ${large} 0 ${O.x + ra * Math.cos(al * D)} ${O.y - ra * Math.sin(al * D)}`);
      const mA = (al / 2) * D; place(tA, O.x + 38 * Math.cos(mA), O.y - 38 * Math.sin(mA) - 1); tA.textContent = al + '°';
      place(lA, A.x + 18, A.y + 4); const pb = away(O, B, 20); place(lB, pb.x, pb.y); place(lO, O.x - 14, O.y + 20);
      setPt(hA, A); setPt(hB, B);
      const u = r / UN, len = 2 * Math.PI * u * al / 360, area = Math.PI * u * u * al / 360;
      api.emit('m5_', { r: u, al, len, area, frac: `${al} ÷ 360 = ${f2(al / 360)}` }, { r: u, al, len, area });
    }
    attachDrag(svg, hA, (p) => { S = { ...S, r: clamp(Math.round((p.x - O.x) / 5) * 5, AS.rMin, AS.rMax) }; update(); });
    attachDrag(svg, hB, (p) => {
      const a = norm360(Math.atan2(-(p.y - O.y), p.x - O.x) / D);
      S = { ...S, al: clamp(Math.round(a / 5) * 5, AS.aMin, AS.aMax) }; update();
    });
    stage.appendChild(resetBar(L, () => { S = { ...AS.INIT }; update(); }));
    update();
  }

  /* ---------- ចុះឈ្មោះសំណង់ ---------- */
  Construct2D.register('pyth-apps', withModes([mountPyth1, mountPyth2, mountPyth3, mountPyth4, mountPyth5]));
  Construct2D.register('circle-lines', withModes([mountChords, mountTangents, mountCircumQuad, mountTwoCircles, mountParTangent]));
  Construct2D.register('circle-arcs', withModes([
    mountCentralToggle, px(mountInscribed, { m1_: 'm2_' }), mountSameArc, px(mountSemicircle, { m2_: 'm4_' }), px(mountCyclicQuad, { m3_: 'm5_' }),
    px(mountInteriorAngle, { m4a_: 'm6_' }), px(mountExteriorAngle, { m4b_: 'm7_' }), px(mountTangentChord, { m4c_: 'm8_' }), px(mountSector, { m5_: 'm9_' })
  ]));

  /* ---------- មុខងារសុទ្ធ សម្រាប់តេស្ត ---------- */
  window.Grade9B1 = {
    classifyTriangle, chordDist, chordLen, tangentPoints, tangentVertex, commonTangents, circleCase,
    majorPos, majorFrac, lineIntersect, secantPoints, angleAt, cqValid, boxDiagonals, chordTangent
  };

  /* =====================================================================
     ភាសាខ្មែរ
     ===================================================================== */
  const KM_UNIT = ' ឯកតា', KM_UNIT2 = ' ឯកតា²';
  GeoLab.extendI18n('km', {
    figAria: {
      'pyth-apps': 'អនុវត្តន៍ទ្រឹស្តីបទពីតាហ្គ័រ៖ អូសចំណុចក្រហម/ស្វាយ ដើម្បីប្តូររូប',
      'circle-lines': 'រង្វង់ និងបន្ទាត់៖ អង្កត់ធ្នូ បន្ទាត់ប៉ះ ចតុកោណចារឹកក្រៅ និងរង្វង់ពីរ',
      'circle-arcs': 'លក្ខណៈមុំនៃរង្វង់៖ មុំផ្ចិត មុំចារឹក ចតុកោណចារឹកក្នុង និងចម្រៀកថាស'
    },
    figToggle: {
      'pyth-apps': {
        modes: ['១. ទ្រឹស្តីបទច្រាស', '២. អង្កត់ទ្រូងការេ', '៣. កម្ពស់ត្រីកោណសម័ង្ស', '៤. អង្កត់ទ្រូងចតុកោណកែង', '៥. អង្កត់ទ្រូងប្រលេពីប៉ែតកែង'],
        sliders: { x: 'បណ្តោយ x', y: 'ទទឹង y', z: 'កម្ពស់ z' },
        verdict: ['មុំ C ជាមុំកែង (ត្រីកោណកែង)', 'មុំ C ជាមុំស្រួច', 'មុំ C ជាមុំយ៉ាង']
      },
      'circle-lines': {
        modes: ['១. អង្កត់ធ្នូ និងកាំ', '២. បន្ទាត់ប៉ះពីចំណុចក្រៅ', '៣. ចតុកោណចារឹកក្រៅ', '៤. ទីតាំងរង្វង់ពីរ', '៥. បន្ទាត់ប៉ះស្របអង្កត់ធ្នូ'],
        arcWord: 'ធ្នូ',
        cmp: ['AB = CD ⇒ OM = ON', 'AB > CD ⇒ OM < ON (អង្កត់ធ្នូវែងជាង នៅជិតផ្ចិតជាង)', 'AB < CD ⇒ OM > ON (អង្កត់ធ្នូខ្លីជាង នៅឆ្ងាយពីផ្ចិតជាង)'],
        cases: ['រង្វង់ពីរនៅក្រៅគ្នា', 'រង្វង់ពីរប៉ះគ្នាពីខាងក្រៅ', 'រង្វង់ពីរកាត់គ្នា (ប្រសព្វពីរចំណុច)', 'រង្វង់ពីរប៉ះគ្នាពីខាងក្នុង', 'រង្វង់មួយស្ថិតក្នុងរង្វង់មួយទៀត']
      },
      'circle-arcs': {
        modes: ['១. មុំផ្ចិត និងធ្នូ', '២. មុំចារឹក និងមុំផ្ចិត', '៣. មុំចារឹកស្ទាក់ធ្នូតែមួយ', '៤. មុំចារឹកក្នុងកន្លះរង្វង់', '៥. ចតុកោណចារឹក និងមុំក្រៅ', '៦. មុំក្នុងរង្វង់', '៧. មុំក្រៅរង្វង់', '៨. បន្ទាត់ប៉ះ និងអង្កត់ធ្នូ', '៩. ប្រវែងធ្នូ និងចម្រៀកថាស'],
        toEqual: 'មុំផ្ចិតពីរស្មើគ្នា', toArc: 'ត្រឡប់ទៅមុំផ្ចិត និងធ្នូ', arcWord: 'ធ្នូ'
      }
    },
    quiz: {
      'pyth-apps': { q: 'ត្រីកោណមានជ្រុង 6, 8 និង 10 ជាប្រភេទត្រីកោណអ្វី?', options: ['ត្រីកោណស្រួច', 'ត្រីកោណកែង', 'ត្រីកោណយ៉ាង'], answer: 1, explain: '$6^2 + 8^2 = 36 + 64 = 100 = 10^2$ ដូច្នេះតាមទ្រឹស្តីបទច្រាសនៃពីតាហ្គ័រ វាជាត្រីកោណកែង។' },
      'circle-lines': { q: 'ពីចំណុច A ក្រៅរង្វង់ គូសបន្ទាត់ប៉ះ AB និង AC។ បើ $AB = 7$ នោះ AC ស្មើប៉ុន្មាន?', options: ['7', '14', '3.5'], answer: 0, explain: 'បន្ទាត់ប៉ះពីរពីចំណុចតែមួយក្រៅរង្វង់មានប្រវែងស្មើគ្នា ដូច្នេះ $AC = AB = 7$។' },
      'circle-arcs': { q: 'មុំផ្ចិត $\\angle AOB = 80^{\\circ}$ នោះមុំចារឹក $\\angle ACB$ ដែលស្ទាក់ធ្នូ AB តូចដូចគ្នា ស្មើប៉ុន្មាន?', options: ['$160^{\\circ}$', '$80^{\\circ}$', '$40^{\\circ}$'], answer: 2, explain: 'មុំចារឹកស្មើកន្លះមុំផ្ចិត៖ $\\angle ACB = \\frac{80^{\\circ}}{2} = 40^{\\circ}$។' }
    }
  });

  const KM_LIVE_HINT = 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាមរបៀបដែលបានជ្រើស)';
  GeoLab.registerLesson({
    id: 'pyth-apps', section: '2d', category: 'triangles', grade: { from: 9, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ១ ទាញ C ឱ្យមុំ $\\angle C$ ជាមុំយ៉ាង $(\\ge 100^{\\circ})$ ហើយសង្កេត $a^2 + b^2 < c^2$' }, test: (r) => r.mode === 1 && r.angC >= 100 },
      { text: { km: 'ក្នុងរបៀប ២ កំណត់ជ្រុងការេ $a = 6$ ឯកតា ហើយអានអង្កត់ទ្រូង $d \\approx 8.5$' }, test: (r) => r.mode === 2 && Math.abs(r.a - 6) < 0.05 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: KM_LIVE_HINT,
        rows: [
          { key: 'm1_a2', label: '$a^2 = BC^2$', unit: KM_UNIT2 }, { key: 'm1_b2', label: '$b^2 = CA^2$', unit: KM_UNIT2 }, { key: 'm1_c2', label: '$c^2 = AB^2$', unit: KM_UNIT2 },
          { key: 'm1_sum', label: '$a^2 + b^2$', unit: KM_UNIT2 }, { key: 'm1_ang', label: 'មុំ $\\angle C$', unit: '°' }, { key: 'm1_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm2_a', label: 'ជ្រុងការេ a', unit: KM_UNIT }, { key: 'm2_d', label: 'អង្កត់ទ្រូង d', unit: KM_UNIT }, { key: 'm2_f', label: '$a\\sqrt{2}$', unit: KM_UNIT }, { key: 'm2_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm3_a', label: 'ជ្រុង a', unit: KM_UNIT }, { key: 'm3_h', label: 'កម្ពស់ h', unit: KM_UNIT }, { key: 'm3_f', label: '$\\frac{a\\sqrt{3}}{2}$', unit: KM_UNIT }, { key: 'm3_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm4_l', label: 'បណ្តោយ l', unit: KM_UNIT }, { key: 'm4_w', label: 'ទទឹង w', unit: KM_UNIT }, { key: 'm4_d', label: 'អង្កត់ទ្រូង d', unit: KM_UNIT }, { key: 'm4_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm5_x', label: 'បណ្តោយ x', unit: KM_UNIT }, { key: 'm5_y', label: 'ទទឹង y', unit: KM_UNIT }, { key: 'm5_z', label: 'កម្ពស់ z', unit: KM_UNIT },
          { key: 'm5_e', label: 'អង្កត់ទ្រូងបាត e' }, { key: 'm5_d', label: 'អង្កត់ទ្រូងលំហ d' }, { key: 'm5_chk', label: 'ផ្ទៀងផ្ទាត់ $d^2 = e^2 + z^2$' }
        ]
      }
    },
    text: {
      km: {
        title: 'ទ្រឹស្តីបទច្រាស និងអនុវត្តន៍ពីតាហ្គ័រ',
        intro: 'ទ្រឹស្តីបទពីតាហ្គ័រប្រាប់ថា ក្នុងត្រីកោណកែង $a^2 + b^2 = c^2$។ ទ្រឹស្តីបទច្រាសប្រាប់ថា បើ $a^2 + b^2 = c^2$ នោះត្រីកោណនោះជាត្រីកោណកែង។ ចូរជ្រើសរបៀបនីមួយៗ ទាញចំណុច ហើយសង្កេតលទ្ធផល។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១៖ ទាញ C ហើយប្រៀបធៀប $a^2 + b^2$ នឹង $c^2$។ ពេលស្មើគ្នា មុំ $\\angle C = 90^{\\circ}$ (មានសញ្ញាមុំកែង)។',
          'របៀប ២៖ ទាញជ្រុងការេ a ហើយមើលអង្កត់ទ្រូង $d = a\\sqrt{2}$។',
          'របៀប ៣៖ ទាញជ្រុង a នៃត្រីកោណសម័ង្ស ហើយមើលកម្ពស់ $h = \\frac{a\\sqrt{3}}{2}$។',
          'របៀប ៤៖ ទាញជ្រុងចតុកោណកែង l និង w ហើយមើលអង្កត់ទ្រូង $d = \\sqrt{l^2 + w^2}$។',
          'របៀប ៥៖ អូស slider x, y, z នៃប្រលេពីប៉ែតកែង ហើយមើលអង្កត់ទ្រូងបាត $e = \\sqrt{x^2 + y^2}$ និងអង្កត់ទ្រូងលំហ $d = \\sqrt{x^2 + y^2 + z^2}$។'
        ],
        property: 'លក្ខណៈ៖ បើ $a^2 + b^2 = c^2$ នោះ $\\angle C = 90^{\\circ}$។ បើ $a^2 + b^2 > c^2$ នោះ $\\angle C$ ជាមុំស្រួច ហើយបើ $a^2 + b^2 < c^2$ នោះ $\\angle C$ ជាមុំយ៉ាង (c ជាជ្រុងវែងបំផុត)។',
        facts: [
          ['ទ្រឹស្តីបទច្រាស', '$a^2 + b^2 = c^2$ ⇒ ត្រីកោណកែងត្រង់ C'],
          ['អង្កត់ទ្រូងការេ', '$d = a\\sqrt{2}$'],
          ['កម្ពស់ត្រីកោណសម័ង្ស', '$h = \\frac{a\\sqrt{3}}{2}$'],
          ['អង្កត់ទ្រូងចតុកោណកែង', '$d = \\sqrt{l^2 + w^2}$'],
          ['អង្កត់ទ្រូងប្រលេពីប៉ែតកែង', '$e = \\sqrt{x^2 + y^2} \\cdot d = \\sqrt{x^2 + y^2 + z^2}$'],
          ['ត្រីកោណកែងពេញនិយម', '$3\\text{-}4\\text{-}5 \\cdot 5\\text{-}12\\text{-}13 \\cdot 6\\text{-}8\\text{-}10$']
        ],
        summary: [
          'ការផ្ទៀងផ្ទាត់ត្រីកោណកែង៖ ជ្រុង 3, 4, $5 \\to 9 + 16 = 25$ ✓។',
          'ការេជ្រុង 5៖ $d = 5\\sqrt{2} \\approx 7.07$។',
          'ត្រីកោណសម័ង្សជ្រុង 6៖ $h = \\frac{6\\sqrt{3}}{2} = 3\\sqrt{3} \\approx 5.20$។',
          'ចតុកោណកែង $8 \\times 6$៖ $d = \\sqrt{64 + 36} = 10$។',
          'ប្រលេពីប៉ែតកែង $3 \\times 4 \\times 12$៖ $e = 5$ ហើយ $d = \\sqrt{9 + 16 + 144} = 13$។'
        ],
        realLife: 'ជាងឈើពិនិត្យជ្រុងផ្ទះឱ្យកែងដោយវាស់ 3-4-5 និងវាស់អង្កត់ទ្រូងបង្អួច ឬអេក្រង់ទូរទស្សន៍ពីបណ្តោយ និងទទឹង។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'circle-lines', section: '2d', category: 'circles', grade: { from: 9, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ២ ទាញ A ឱ្យ $OA = 2R$ ហើយសង្កេត $\\angle BAC = 60^{\\circ}\\ (\\pm 1.5^{\\circ})$' }, test: (r) => r.mode === 2 && Math.abs(r.bac - 60) <= 1.5 },
      { text: { km: 'ក្នុងរបៀប ៤ ទាញ O′ ឱ្យរង្វង់ពីរប៉ះគ្នាពីខាងក្រៅ ហើយអានចំនួនបន្ទាត់ប៉ះរួម = 3' }, test: (r) => r.mode === 4 && r.n === 3 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: KM_LIVE_HINT,
        rows: [
          { key: 'm1_AB', label: 'អង្កត់ធ្នូ AB', unit: KM_UNIT }, { key: 'm1_CD', label: 'អង្កត់ធ្នូ CD', unit: KM_UNIT },
          { key: 'm1_OM', label: 'ចម្ងាយ OM (ពីផ្ចិតទៅ AB)', unit: KM_UNIT }, { key: 'm1_ON', label: 'ចម្ងាយ ON (ពីផ្ចិតទៅ CD)', unit: KM_UNIT },
          { key: 'm1_AM', label: 'AM', unit: KM_UNIT }, { key: 'm1_MB', label: 'MB', unit: KM_UNIT }, { key: 'm1_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm2_AB', label: 'AB', unit: KM_UNIT }, { key: 'm2_AC', label: 'AC', unit: KM_UNIT },
          { key: 'm2_OBA', label: '$\\angle OBA$', unit: '°' }, { key: 'm2_OCA', label: '$\\angle OCA$', unit: '°' },
          { key: 'm2_BAO', label: '$\\angle BAO$', unit: '°' }, { key: 'm2_OAC', label: '$\\angle OAC$', unit: '°' },
          { key: 'm2_BAC', label: '$\\angle BAC$', unit: '°' }, { key: 'm2_BOC', label: '$\\angle BOC$', unit: '°' }, { key: 'm2_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm3_AB', label: 'AB', unit: KM_UNIT }, { key: 'm3_BC', label: 'BC', unit: KM_UNIT }, { key: 'm3_CD', label: 'CD', unit: KM_UNIT }, { key: 'm3_DA', label: 'DA', unit: KM_UNIT },
          { key: 'm3_s1', label: '$AB + CD$', unit: KM_UNIT }, { key: 'm3_s2', label: '$AD + BC$', unit: KM_UNIT }, { key: 'm3_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm4_r', label: 'កាំ r', unit: KM_UNIT }, { key: 'm4_r2', label: 'កាំ r′', unit: KM_UNIT }, { key: 'm4_d', label: 'ចម្ងាយ $d = OO\'$', unit: KM_UNIT },
          { key: 'm4_sum', label: '$r + r\'$', unit: KM_UNIT }, { key: 'm4_diff', label: '|$r - r\'$|', unit: KM_UNIT },
          { key: 'm4_case', label: 'ទីតាំង' }, { key: 'm4_n', label: 'ចំនួនបន្ទាត់ប៉ះរួម' },
          { key: 'm5_arcAC', label: 'ធ្នូ $AC\\ (\\angle AOC)$', unit: '°' }, { key: 'm5_arcBC', label: 'ធ្នូ $BC\\ (\\angle BOC)$', unit: '°' },
          { key: 'm5_AM', label: 'AM', unit: KM_UNIT }, { key: 'm5_MB', label: 'MB', unit: KM_UNIT }, { key: 'm5_OM', label: 'ចម្ងាយ OM', unit: KM_UNIT },
          { key: 'm5_par', label: 'មុំរវាង EF និង AB' }, { key: 'm5_perp', label: 'មុំរវាង OC និង EF' }, { key: 'm5_eq', label: 'ផ្ទៀងផ្ទាត់' }
        ]
      }
    },
    text: {
      km: {
        title: 'រង្វង់ និងបន្ទាត់ (មេរៀនទី ១៣)',
        intro: 'មេរៀននេះសិក្សាអង្កត់ធ្នូ បន្ទាត់ប៉ះរង្វង់ ចតុកោណចារឹកក្រៅរង្វង់ និងទីតាំងនៃរង្វង់ពីរ។ ជ្រើសរបៀបនីមួយៗ ទាញចំណុច ហើយសង្កេតទំនាក់ទំនង។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១៖ ទាញ A, B, C, D លើរង្វង់។ កាំ OM កែងនឹង AB ត្រង់ M ដូច្នេះ $AM = MB$។ ពេល $AB = CD$ នោះ $OM = ON$ (មានជាប់បន្តិច)។',
          'របៀប ២៖ ទាញ A ក្រៅរង្វង់។ សង្កេត $AB = AC,\\ OB \\perp AB,\\ OC \\perp AC$ និង AO ពុះមុំ $\\angle BAC$ និង $\\angle BOC$។',
          'របៀប ៣៖ ទាញចំណុចប៉ះ P, Q, R, S ហើយផ្ទៀងផ្ទាត់ $AB + CD = AD + BC$ ជានិច្ច។',
          'របៀប ៤៖ ទាញ O′ ប្តូរចម្ងាយ d ធៀប $r + r\'$ និង |$r - r\'$| ហើយមើលចំនួនបន្ទាត់ប៉ះរួម។',
          'របៀប ៥៖ ទាញ C ជុំវិញរង្វង់ និងទាញ M ឡើងចុះតាម OC ដើម្បីរំកិលអង្កត់ធ្នូ AB។ EF ប៉ះត្រង់ C ហើយ $EF \\parallel AB,\\ OC \\perp EF$ ដូច្នេះធ្នូ AC = ធ្នូ BC ជានិច្ច។'
        ],
        property: 'លក្ខណៈ៖ កាំកែងនឹងអង្កត់ធ្នូ ពុះអង្កត់ធ្នូជាពីរស្មើគ្នា។ បន្ទាត់ប៉ះកែងនឹងកាំត្រង់ចំណុចប៉ះ ហើយបន្ទាត់ប៉ះពីរពីចំណុចតែមួយក្រៅរង្វង់ស្មើគ្នា។',
        facts: [
          ['$OM \\perp AB$', '$AM = MB$ (កាំកែងអង្កត់ធ្នូ ពុះអង្កត់ធ្នូជាពីរស្មើ)'],
          ['$AB = CD$', '$OM = ON$ (អង្កត់ធ្នូស្មើគ្នា មានចម្ងាយស្មើគ្នាពីផ្ចិត)'],
          ['បន្ទាត់ប៉ះពី A', '$AB = AC \\cdot OB \\perp AB \\cdot OC \\perp AC \\cdot \\angle BAC + \\angle BOC = 180^{\\circ}$'],
          ['ចតុកោណចារឹកក្រៅរង្វង់', '$AB + CD = AD + BC$'],
          ['$d > r + r\'$', 'ក្រៅគ្នា · បន្ទាត់ប៉ះរួម ៤'],
          ['$d = r + r\'$', 'ប៉ះក្រៅ · បន្ទាត់ប៉ះរួម ៣'],
          ['|$r - r\'$| $< d < r + r\'$', 'កាត់គ្នា · បន្ទាត់ប៉ះរួម ២'],
          ['d = |$r - r\'$|', 'ប៉ះក្នុង · បន្ទាត់ប៉ះរួម ១'],
          ['d < |$r - r\'$|', 'ស្ថិតក្នុងគ្នា · បន្ទាត់ប៉ះរួម ០'],
          ['បន្ទាត់ប៉ះស្របអង្កត់ធ្នូ', 'EF ប៉ះត្រង់ C, $EF \\parallel AB \\Rightarrow OC \\perp AB$ ⇒ ធ្នូ AC = ធ្នូ BC']
        ],
        summary: [
          'ចម្ងាយពីផ្ចិតទៅអង្កត់ធ្នូ៖ $OM^2 = R^2 - \\frac{AB}{2}^2$។',
          'ពីចំណុច A ក្រៅរង្វង់៖ $AB^2 = OA^2 - R^2$ ហើយ OA ជាអ័ក្សឆ្លុះនៃរូប។',
          'ចតុកោណចារឹកក្រៅរង្វង់៖ ផលបូកជ្រុងឈមគ្នាពីរគូស្មើគ្នា។',
          'រង្វង់ពីរ (r, r′) មានបន្ទាត់ប៉ះរួម ៤, ៣, ២, ១ ឬ ០ តាមតម្លៃ d។'
        ],
        realLife: 'ខ្សែក្រវ៉ាត់ជុំវិញកង់ពីរគឺជាបន្ទាត់ប៉ះរួមខាងក្រៅ ហើយខ្សែក្រវ៉ាត់ឆ្លងចុះឡើងរវាងកង់ពីរគឺជាបន្ទាត់ប៉ះរួមខាងក្នុង។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'circle-arcs', section: '2d', category: 'circles', grade: { from: 9, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ១ ទាញ A, B ឱ្យមុំផ្ចិត $\\angle AOB = 100^{\\circ}\\ (\\pm 2^{\\circ})$ ហើយសង្កេតធ្នូ $AB = 100^{\\circ}$ (រួចមើលរបៀប ២ ឃើញមុំចារឹក $50^{\\circ}$)' }, test: (r) => r.mode === 1 && Math.abs(r.aob - 100) <= 2 },
      { text: { km: 'ក្នុងរបៀប ៩ កំណត់ $r = 3$ ឯកតា និង $\\alpha = 120^{\\circ}$ ហើយអានក្រឡាផ្ទៃចម្រៀកថាស $\\approx 9.4$' }, test: (r) => r.mode === 9 && Math.abs(r.r - 3) < 0.05 && Math.abs(r.al - 120) < 0.5 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: KM_LIVE_HINT,
        rows: [
          { key: 'm1_aob', label: 'មុំផ្ចិត $\\angle AOB$', unit: '°' }, { key: 'm1_arc', label: 'ធ្នូ AB', unit: '°' }, { key: 'm1_chord', label: 'អង្កត់ធ្នូ AB', unit: KM_UNIT }, { key: 'm1_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm2_aob', label: 'មុំផ្ចិត $\\angle AOB$', unit: '°' }, { key: 'm2_acb', label: 'មុំចារឹក $\\angle ACB$', unit: '°' }, { key: 'm2_adb', label: 'មុំចារឹក $\\angle ADB$', unit: '°' },
          { key: 'm2_twice', label: '$2 \\times \\angle ACB$', unit: '°' }, { key: 'm2_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm1b_aob', label: 'មុំផ្ចិត $\\angle AOB$', unit: '°' }, { key: 'm1b_cod', label: 'មុំផ្ចិត $\\angle COD$', unit: '°' },
          { key: 'm1b_arcAB', label: 'ធ្នូ AB', unit: '°' }, { key: 'm1b_arcCD', label: 'ធ្នូ CD', unit: '°' },
          { key: 'm1b_AB', label: 'អង្កត់ធ្នូ AB', unit: KM_UNIT }, { key: 'm1b_CD', label: 'អង្កត់ធ្នូ CD', unit: KM_UNIT }, { key: 'm1b_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm3_apb', label: 'មុំចារឹក $\\angle APB$', unit: '°' }, { key: 'm3_aqb', label: 'មុំចារឹក $\\angle AQB$', unit: '°' }, { key: 'm3_arc', label: 'ធ្នូ AB', unit: '°' }, { key: 'm3_half', label: '$\\frac{1}{2}$ ធ្នូ AB', unit: '°' }, { key: 'm3_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm4_acb', label: '$\\angle ACB$', unit: '°' }, { key: 'm4_cab', label: '$\\angle CAB$', unit: '°' }, { key: 'm4_cba', label: '$\\angle CBA$', unit: '°' },
          { key: 'm4_sum', label: '$\\angle CAB + \\angle CBA$', unit: '°' }, { key: 'm4_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm5_A', label: '$\\angle A$', unit: '°' }, { key: 'm5_B', label: '$\\angle B$', unit: '°' }, { key: 'm5_C', label: '$\\angle C$', unit: '°' }, { key: 'm5_D', label: '$\\angle D$', unit: '°' },
          { key: 'm5_AC', label: '$\\angle A + \\angle C$', unit: '°' }, { key: 'm5_BD', label: '$\\angle B + \\angle D$', unit: '°' }, { key: 'm5_ext', label: 'មុំក្រៅ $\\angle DCE$', unit: '°' },
          { key: 'm6_bc', label: 'ធ្នូ BC', unit: '°' }, { key: 'm6_ad', label: 'ធ្នូ AD', unit: '°' }, { key: 'm6_half', label: '$\\frac{1}{2}$(ធ្នូ BC + ធ្នូ AD)', unit: '°' }, { key: 'm6_ang', label: 'មុំក្នុង $\\angle BPC$', unit: '°' }, { key: 'm6_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm7_far', label: 'ធ្នូឆ្ងាយ AB', unit: '°' }, { key: 'm7_near', label: 'ធ្នូជិត CD', unit: '°' }, { key: 'm7_half', label: '$\\frac{1}{2}$(ធ្នូ AB − ធ្នូ CD)', unit: '°' }, { key: 'm7_ang', label: 'មុំក្រៅ $\\angle APB$', unit: '°' }, { key: 'm7_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm8_arc', label: 'ធ្នូ AB', unit: '°' }, { key: 'm8_tab', label: '$\\angle TAB$ (បន្ទាត់ប៉ះ-អង្កត់ធ្នូ)', unit: '°' }, { key: 'm8_acb', label: '$\\angle ACB$ (មុំចារឹក)', unit: '°' }, { key: 'm8_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm9_r', label: 'កាំ r', unit: KM_UNIT }, { key: 'm9_al', label: 'មុំ $\\alpha$', unit: '°' }, { key: 'm9_frac', label: 'ប្រភាគ $\\frac{\\alpha}{360}$' },
          { key: 'm9_len', label: 'ប្រវែងធ្នូ = $2\\pi r \\cdot \\frac{\\alpha}{360}$', unit: KM_UNIT }, { key: 'm9_area', label: 'ក្រឡាផ្ទៃចម្រៀកថាស = $\\pi r^2 \\cdot \\frac{\\alpha}{360}$', unit: KM_UNIT2 }
        ]
      }
    },
    text: {
      km: {
        title: 'លក្ខណៈមុំនៃរង្វង់ (មេរៀនទី ១៤)',
        intro: 'មេរៀននេះសិក្សាមុំផ្ចិត មុំចារឹក ចតុកោណចារឹកក្នុងរង្វង់ មុំក្នុង មុំក្រៅ មុំបន្ទាត់ប៉ះ-អង្កត់ធ្នូ ព្រមទាំងប្រវែងធ្នូ និងក្រឡាផ្ទៃចម្រៀកថាស។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១៖ ទាញ A, B ហើយមើល $\\angle AOB$ = ធ្នូ AB។ ចុចប៊ូតុង «មុំផ្ចិតពីរស្មើគ្នា» រួចទាញ $\\angle AOB$ និង $\\angle COD$ ឱ្យស្មើគ្នា (មានជាប់បន្តិច) ដើម្បីផ្ទៀងផ្ទាត់ ធ្នូ AB = ធ្នូ $CD \\Leftrightarrow \\angle AOB = \\angle COD$។',
          'របៀប ២៖ ទាញ A, B, C, D ហើយប្រៀបធៀប $\\angle ACB = \\frac{1}{2}$ ធ្នូ AB និង $\\angle AOB = 2 \\times \\angle ACB$។',
          'របៀប ៣៖ ទាញ P, Q លើធ្នូធំ ហើយសង្កេត $\\angle APB = \\angle AQB$ ជានិច្ច ព្រោះស្ទាក់ធ្នូ AB តែមួយ។',
          'របៀប ៤៖ ទាញ C លើរង្វង់ ហើយសង្កេត $\\angle ACB = 90^{\\circ}$ ជានិច្ច ព្រោះ AB ជាអង្កត់ផ្ចិត។',
          'របៀប ៥៖ ទាញកំពូលទាំងបួន ហើយផ្ទៀងផ្ទាត់ $\\angle A + \\angle C = 180^{\\circ},\\ \\angle B + \\angle D = 180^{\\circ}$ ។ ជ្រុង BC ត្រូវបានពន្លាយទៅ E ដើម្បីបង្ហាញមុំក្រៅ $\\angle DCE = \\angle A$។',
          'របៀប ៦៖ ទាញកំពូលលើរង្វង់ ហើយផ្ទៀងផ្ទាត់ មុំក្នុង = $\\frac{1}{2}$(ធ្នូ BC + ធ្នូ AD) ដែលអង្កត់ធ្នូពីរកាត់គ្នាត្រង់ P។',
          'របៀប ៧៖ ទាញ P ក្រៅរង្វង់ ហើយផ្ទៀងផ្ទាត់ មុំក្រៅ = $\\frac{1}{2}$(ធ្នូឆ្ងាយ AB − ធ្នូជិត CD)។',
          'របៀប ៨៖ ទាញចំណុចលើរង្វង់ ហើយផ្ទៀងផ្ទាត់ $\\angle TAB = \\angle ACB = \\frac{1}{2}$ ធ្នូ AB ដែល AT ជាបន្ទាត់ប៉ះ។',
          'របៀប ៩៖ ទាញកាំ r និងមុំ $\\alpha$ ហើយមើលប្រវែងធ្នូ និងក្រឡាផ្ទៃចម្រៀកថាស។'
        ],
        property: 'លក្ខណៈ៖ មុំចារឹកស្មើកន្លះរង្វាស់ធ្នូដែលវាស្ទាក់ ហើយមុំចារឹកស្ទាក់កន្លះរង្វង់ស្មើ $90^{\\circ}$។',
        facts: [
          ['មុំផ្ចិត', '$\\angle AOB$ = ធ្នូ AB'],
          ['មុំផ្ចិតពីរស្មើគ្នា', 'ធ្នូ AB = ធ្នូ $CD \\Leftrightarrow \\angle AOB = \\angle COD$ (ហើយអង្កត់ធ្នូ $AB = CD$)'],
          ['មុំចារឹក', '$\\angle ACB = \\frac{1}{2}$ ធ្នូ $AB = \\frac{1}{2}\\ \\angle AOB$'],
          ['មុំចារឹកស្ទាក់ធ្នូតែមួយ', '$\\angle APB = \\angle AQB = \\frac{1}{2}$ ធ្នូ AB'],
          ['មុំចារឹកស្ទាក់កន្លះរង្វង់', '$\\angle ACB = 90^{\\circ}$'],
          ['ចតុកោណចារឹកក្នុងរង្វង់', '$\\angle A + \\angle C = 180^{\\circ} \\cdot \\angle B + \\angle D = 180^{\\circ}$ · មុំក្រៅ = មុំក្នុងឈម'],
          ['មុំក្នុងរង្វង់', '$\\frac{1}{2}$(ធ្នូ AD + ធ្នូ BC)'],
          ['មុំក្រៅរង្វង់', '$\\frac{1}{2}$(ធ្នូឆ្ងាយ AB − ធ្នូជិត CD)'],
          ['មុំបន្ទាត់ប៉ះ-អង្កត់ធ្នូ', '$\\angle TAB = \\angle ACB = \\frac{1}{2}$ ធ្នូ AB'],
          ['ប្រវែងធ្នូ', 'ធ្នូ $AB = 2\\pi r \\times \\frac{\\alpha}{360}$'],
          ['ក្រឡាផ្ទៃចម្រៀកថាស', '$S = \\pi r^2 \\times \\frac{\\alpha}{360}$']
        ],
        summary: [
          'ឧទាហរណ៍ $\\angle AOB = 100^{\\circ}$ នោះ $\\angle ACB = 50^{\\circ}$ ហើយមុំចារឹកណាក៏ដោយស្ទាក់ធ្នូ AB នោះស្មើ $50^{\\circ}$ ដែរ។',
          'បើ $\\angle AOB = \\angle COD = 70^{\\circ}$ នោះ ធ្នូ AB = ធ្នូ $CD = 70^{\\circ}$ និង $AB = CD$។',
          'ចតុកោណចារឹកក្នុងរង្វង់៖ មុំឈមគ្នាបូកគ្នាស្មើ $180^{\\circ}$។',
          'ឧទាហរណ៍ $r = 3,\\ \\alpha = 120^{\\circ}$៖ ប្រវែងធ្នូ = $2\\pi \\times 3 \\times \\frac{120}{360} = 2\\pi \\approx 6.28$។',
          'ក្រឡាផ្ទៃចម្រៀកថាស = $\\pi \\times 9 \\times \\frac{120}{360} = 3\\pi \\approx 9.42$។'
        ],
        realLife: 'ការគណនាប្រវែងខ្សែរង្វេរបត់ជុំវិញរង្វង់មូល និងការកាត់ចម្រៀកនំភីហ្សា គឺប្រើប្រវែងធ្នូ និងក្រឡាផ្ទៃចម្រៀកថាស។'
      }
    }
  });

  /* =====================================================================
     English (EN) — គ្មានអក្សរខ្មែរ
     ===================================================================== */
  const EN_HINT = 'Drag the coloured points on the figure and watch the values below update instantly (the rows change with the selected mode)';
  GeoLab.extendI18n('en', {
    figAria: {
      'pyth-apps': 'Applications of Pythagoras’ theorem: drag the coloured point to change the figure',
      'circle-lines': 'Circles and lines: chords, tangents, a circumscribed quadrilateral and two circles',
      'circle-arcs': 'Angle properties of a circle: central and inscribed angles, cyclic quadrilateral and sectors'
    },
    figToggle: {
      'pyth-apps': {
        modes: ['1. Converse', '2. Square diagonal', '3. Equilateral height', '4. Rectangle diagonal', '5. Cuboid diagonal'],
        sliders: { x: 'Length x', y: 'Width y', z: 'Height z' },
        verdict: ['∠C is a right angle (right-angled triangle)', '∠C is acute', '∠C is obtuse']
      },
      'circle-lines': {
        modes: ['1. Chords and radius', '2. Tangents from a point', '3. Circumscribed quadrilateral', '4. Two circles', '5. Tangent parallel to a chord'],
        arcWord: 'arc',
        cmp: ['AB = CD ⇒ OM = ON', 'AB > CD ⇒ OM < ON (the longer chord is nearer the centre)', 'AB < CD ⇒ OM > ON (the shorter chord is farther from the centre)'],
        cases: ['The circles are separate (outside each other)', 'The circles touch externally', 'The circles intersect at two points', 'The circles touch internally', 'One circle lies inside the other']
      },
      'circle-arcs': {
        modes: ['1. Central angle and arc', '2. Inscribed and central angle', '3. Inscribed angles on one arc', '4. Angle in a semicircle', '5. Cyclic quadrilateral and exterior angle', '6. Interior angle', '7. Exterior angle', '8. Tangent and chord', '9. Arc length and sector'],
        toEqual: 'Equal central angles', toArc: 'Back to central angle and arc', arcWord: 'arc'
      }
    },
    quiz: {
      'pyth-apps': { q: 'What type of triangle has sides 6, 8 and 10?', options: ['An acute triangle', 'A right-angled triangle', 'An obtuse triangle'], answer: 1, explain: '$6^2 + 8^2 = 36 + 64 = 100 = 10^2$, so by the converse of Pythagoras’ theorem it is right-angled.' },
      'circle-lines': { q: 'From a point A outside a circle, tangents AB and AC are drawn. If $AB = 7$, what is AC?', options: ['7', '14', '3.5'], answer: 0, explain: 'Two tangents from the same external point are equal in length, so $AC = AB = 7$.' },
      'circle-arcs': { q: 'The central angle $\\angle AOB = 80^{\\circ}$. What is the inscribed angle $\\angle ACB$ standing on the same minor arc AB?', options: ['$160^{\\circ}$', '$80^{\\circ}$', '$40^{\\circ}$'], answer: 2, explain: 'An inscribed angle is half the central angle: $\\angle ACB = \\frac{80^{\\circ}}{2} = 40^{\\circ}$.' }
    }
  });

  const U = ' units', U2 = ' units²';
  GeoLab.extendLesson('en', 'pyth-apps', {
    challenges: [
      'In mode 1, drag C so that $\\angle C$ is obtuse $(\\ge 100^{\\circ})$ and observe $a^2 + b^2 < c^2$',
      'In mode 2, set the square side $a = 6$ units and read the diagonal $d \\approx 8.5$'
    ],
    live: {
      heading: 'Values change as you drag', hint: EN_HINT,
      rows: [
        { key: 'm1_a2', label: '$a^2 = BC^2$', unit: U2 }, { key: 'm1_b2', label: '$b^2 = CA^2$', unit: U2 }, { key: 'm1_c2', label: '$c^2 = AB^2$', unit: U2 },
        { key: 'm1_sum', label: '$a^2 + b^2$', unit: U2 }, { key: 'm1_ang', label: 'Angle $\\angle C$', unit: '°' }, { key: 'm1_eq', label: 'Check' },
        { key: 'm2_a', label: 'Square side a', unit: U }, { key: 'm2_d', label: 'Diagonal d', unit: U }, { key: 'm2_f', label: '$a\\sqrt{2}$', unit: U }, { key: 'm2_eq', label: 'Check' },
        { key: 'm3_a', label: 'Side a', unit: U }, { key: 'm3_h', label: 'Height h', unit: U }, { key: 'm3_f', label: '$\\frac{a\\sqrt{3}}{2}$', unit: U }, { key: 'm3_eq', label: 'Check' },
        { key: 'm4_l', label: 'Length l', unit: U }, { key: 'm4_w', label: 'Width w', unit: U }, { key: 'm4_d', label: 'Diagonal d', unit: U }, { key: 'm4_eq', label: 'Check' },
        { key: 'm5_x', label: 'Length x', unit: U }, { key: 'm5_y', label: 'Width y', unit: U }, { key: 'm5_z', label: 'Height z', unit: U },
        { key: 'm5_e', label: 'Base diagonal e' }, { key: 'm5_d', label: 'Space diagonal d' }, { key: 'm5_chk', label: 'Check $d^2 = e^2 + z^2$' }
      ]
    },
    text: {
      title: 'Converse of Pythagoras and its applications',
      intro: 'Pythagoras’ theorem says that in a right-angled triangle $a^2 + b^2 = c^2$. Its converse says that if $a^2 + b^2 = c^2$, the triangle is right-angled. Choose each mode, drag the points and observe.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1: drag C and compare $a^2 + b^2$ with $c^2$. When they are equal, $\\angle C = 90^{\\circ}$ (a right-angle mark appears).',
        'Mode 2: drag the side a of the square and read the diagonal $d = a\\sqrt{2}$.',
        'Mode 3: drag the side a of the equilateral triangle and read the height $h = \\frac{a\\sqrt{3}}{2}$.',
        'Mode 4: drag the sides l and w of the rectangle and read the diagonal $d = \\sqrt{l^2 + w^2}$.',
        'Mode 5: move the sliders x, y, z of the cuboid and read the base diagonal $e = \\sqrt{x^2 + y^2}$ and the space diagonal $d = \\sqrt{x^2 + y^2 + z^2}$.'
      ],
      property: 'Property: if $a^2 + b^2 = c^2$ then $\\angle C = 90^{\\circ}$. If $a^2 + b^2 > c^2$ then $\\angle C$ is acute, and if $a^2 + b^2 < c^2$ then $\\angle C$ is obtuse (c is the longest side).',
      facts: [
        ['Converse', '$a^2 + b^2 = c^2$ ⇒ right angle at C'],
        ['Diagonal of a square', '$d = a\\sqrt{2}$'],
        ['Height of an equilateral triangle', '$h = \\frac{a\\sqrt{3}}{2}$'],
        ['Diagonal of a rectangle', '$d = \\sqrt{l^2 + w^2}$'],
        ['Diagonal of a cuboid', '$e = \\sqrt{x^2 + y^2} \\cdot d = \\sqrt{x^2 + y^2 + z^2}$'],
        ['Common right-angled triples', '$3\\text{-}4\\text{-}5 \\cdot 5\\text{-}12\\text{-}13 \\cdot 6\\text{-}8\\text{-}10$']
      ],
      summary: [
        'Testing for a right angle: sides 3, 4, $5 \\to 9 + 16 = 25$ ✓.',
        'Square of side 5: $d = 5\\sqrt{2} \\approx 7.07$.',
        'Equilateral triangle of side 6: $h = \\frac{6\\sqrt{3}}{2} = 3\\sqrt{3} \\approx 5.20$.',
        'Rectangle $8 \\times 6$: $d = \\sqrt{64 + 36} = 10$.',
        'Cuboid $3 \\times 4 \\times 12$: $e = 5$ and $d = \\sqrt{9 + 16 + 144} = 13$.'
      ],
      realLife: 'Carpenters check that a house corner is square with a 3-4-5 measurement, and the diagonal of a window or TV screen is found from its length and width.'
    }
  });

  GeoLab.extendLesson('en', 'circle-lines', {
    challenges: [
      'In mode 2, drag A so that $OA = 2R$ and observe $\\angle BAC = 60^{\\circ}\\ (\\pm 1.5^{\\circ})$',
      'In mode 4, drag O′ so that the circles touch externally and read the number of common tangents = 3'
    ],
    live: {
      heading: 'Values change as you drag', hint: EN_HINT,
      rows: [
        { key: 'm1_AB', label: 'Chord AB', unit: U }, { key: 'm1_CD', label: 'Chord CD', unit: U },
        { key: 'm1_OM', label: 'Distance OM (centre to AB)', unit: U }, { key: 'm1_ON', label: 'Distance ON (centre to CD)', unit: U },
        { key: 'm1_AM', label: 'AM', unit: U }, { key: 'm1_MB', label: 'MB', unit: U }, { key: 'm1_eq', label: 'Check' },
        { key: 'm2_AB', label: 'AB', unit: U }, { key: 'm2_AC', label: 'AC', unit: U },
        { key: 'm2_OBA', label: '$\\angle OBA$', unit: '°' }, { key: 'm2_OCA', label: '$\\angle OCA$', unit: '°' },
        { key: 'm2_BAO', label: '$\\angle BAO$', unit: '°' }, { key: 'm2_OAC', label: '$\\angle OAC$', unit: '°' },
        { key: 'm2_BAC', label: '$\\angle BAC$', unit: '°' }, { key: 'm2_BOC', label: '$\\angle BOC$', unit: '°' }, { key: 'm2_eq', label: 'Check' },
        { key: 'm3_AB', label: 'AB', unit: U }, { key: 'm3_BC', label: 'BC', unit: U }, { key: 'm3_CD', label: 'CD', unit: U }, { key: 'm3_DA', label: 'DA', unit: U },
        { key: 'm3_s1', label: '$AB + CD$', unit: U }, { key: 'm3_s2', label: '$AD + BC$', unit: U }, { key: 'm3_eq', label: 'Check' },
        { key: 'm4_r', label: 'Radius r', unit: U }, { key: 'm4_r2', label: 'Radius r′', unit: U }, { key: 'm4_d', label: 'Distance $d = OO\'$', unit: U },
        { key: 'm4_sum', label: '$r + r\'$', unit: U }, { key: 'm4_diff', label: '|$r - r\'$|', unit: U },
        { key: 'm4_case', label: 'Position' }, { key: 'm4_n', label: 'Number of common tangents' },
        { key: 'm5_arcAC', label: 'Arc $AC\\ (\\angle AOC)$', unit: '°' }, { key: 'm5_arcBC', label: 'Arc $BC\\ (\\angle BOC)$', unit: '°' },
        { key: 'm5_AM', label: 'AM', unit: U }, { key: 'm5_MB', label: 'MB', unit: U }, { key: 'm5_OM', label: 'Distance OM', unit: U },
        { key: 'm5_par', label: 'Angle between EF and AB' }, { key: 'm5_perp', label: 'Angle between OC and EF' }, { key: 'm5_eq', label: 'Check' }
      ]
    },
    text: {
      title: 'Circles and lines (Lesson 13)',
      intro: 'This lesson studies chords, tangents to a circle, a quadrilateral circumscribed about a circle, and the positions of two circles. Choose each mode, drag the points and observe the relationships.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1: drag A, B, C, D on the circle. The radius OM is perpendicular to AB at M, so $AM = MB$. When $AB = CD,\\ OM = ON$ (it snaps lightly).',
        'Mode 2: drag A outside the circle. Observe $AB = AC,\\ OB \\perp AB,\\ OC \\perp AC$, and AO bisecting $\\angle BAC$ and $\\angle BOC$.',
        'Mode 3: drag the points of contact P, Q, R, S and check that $AB + CD = AD + BC$ always.',
        'Mode 4: drag O′ to change the distance d compared with $r + r\'$ and |$r - r\'$|, and read the number of common tangents.',
        'Mode 5: drag C around the circle and drag M up and down along OC to move the chord AB. EF touches the circle at C with $EF \\parallel AB$ and $OC \\perp EF$, so arc AC = arc BC always.'
      ],
      property: 'Property: a radius perpendicular to a chord bisects the chord. A tangent is perpendicular to the radius at the point of contact, and two tangents from one external point are equal in length.',
      facts: [
        ['$OM \\perp AB$', '$AM = MB$ (a radius perpendicular to a chord bisects it)'],
        ['$AB = CD$', '$OM = ON$ (equal chords are equidistant from the centre)'],
        ['Tangents from A', '$AB = AC \\cdot OB \\perp AB \\cdot OC \\perp AC \\cdot \\angle BAC + \\angle BOC = 180^{\\circ}$'],
        ['Quadrilateral circumscribed about a circle', '$AB + CD = AD + BC$'],
        ['$d > r + r\'$', 'separate · 4 common tangents'],
        ['$d = r + r\'$', 'touch externally · 3 common tangents'],
        ['|$r - r\'$| $< d < r + r\'$', 'intersect · 2 common tangents'],
        ['d = |$r - r\'$|', 'touch internally · 1 common tangent'],
        ['d < |$r - r\'$|', 'one inside the other · 0 common tangents'],
        ['Tangent parallel to a chord', 'EF touches at C, $EF \\parallel AB \\Rightarrow OC \\perp AB$ ⇒ arc AC = arc BC']
      ],
      summary: [
        'Distance from the centre to a chord: $OM^2 = R^2 - \\frac{AB}{2}^2$.',
        'From a point A outside the circle: $AB^2 = OA^2 - R^2$, and OA is an axis of symmetry of the figure.',
        'A quadrilateral circumscribed about a circle: the sums of the opposite sides are equal.',
        'Two circles (r, r′) have 4, 3, 2, 1 or 0 common tangents depending on d.'
      ],
      realLife: 'A belt around two wheels follows the external common tangents, and a crossed belt between the two wheels follows the internal common tangents.'
    }
  });

  GeoLab.extendLesson('en', 'circle-arcs', {
    challenges: [
      'In mode 1, drag A and B to make the central angle $\\angle AOB = 100^{\\circ}\\ (\\pm 2^{\\circ})$ and observe arc $AB = 100^{\\circ}$ (then see mode 2 for the inscribed angle $50^{\\circ}$)',
      'In mode 9, set $r = 3$ units and $\\alpha = 120^{\\circ}$ and read the sector area $\\approx 9.4$'
    ],
    live: {
      heading: 'Values change as you drag', hint: EN_HINT,
      rows: [
        { key: 'm1_aob', label: 'Central angle $\\angle AOB$', unit: '°' }, { key: 'm1_arc', label: 'Arc AB', unit: '°' }, { key: 'm1_chord', label: 'Chord AB', unit: U }, { key: 'm1_eq', label: 'Check' },
        { key: 'm2_aob', label: 'Central angle $\\angle AOB$', unit: '°' }, { key: 'm2_acb', label: 'Inscribed angle $\\angle ACB$', unit: '°' }, { key: 'm2_adb', label: 'Inscribed angle $\\angle ADB$', unit: '°' },
        { key: 'm2_twice', label: '$2 \\times \\angle ACB$', unit: '°' }, { key: 'm2_eq', label: 'Check' },
        { key: 'm1b_aob', label: 'Central angle $\\angle AOB$', unit: '°' }, { key: 'm1b_cod', label: 'Central angle $\\angle COD$', unit: '°' },
        { key: 'm1b_arcAB', label: 'Arc AB', unit: '°' }, { key: 'm1b_arcCD', label: 'Arc CD', unit: '°' },
        { key: 'm1b_AB', label: 'Chord AB', unit: U }, { key: 'm1b_CD', label: 'Chord CD', unit: U }, { key: 'm1b_eq', label: 'Check' },
        { key: 'm3_apb', label: 'Inscribed angle $\\angle APB$', unit: '°' }, { key: 'm3_aqb', label: 'Inscribed angle $\\angle AQB$', unit: '°' }, { key: 'm3_arc', label: 'Arc AB', unit: '°' }, { key: 'm3_half', label: '$\\frac{1}{2}$ arc AB', unit: '°' }, { key: 'm3_eq', label: 'Check' },
        { key: 'm4_acb', label: '$\\angle ACB$', unit: '°' }, { key: 'm4_cab', label: '$\\angle CAB$', unit: '°' }, { key: 'm4_cba', label: '$\\angle CBA$', unit: '°' },
        { key: 'm4_sum', label: '$\\angle CAB + \\angle CBA$', unit: '°' }, { key: 'm4_eq', label: 'Check' },
        { key: 'm5_A', label: '$\\angle A$', unit: '°' }, { key: 'm5_B', label: '$\\angle B$', unit: '°' }, { key: 'm5_C', label: '$\\angle C$', unit: '°' }, { key: 'm5_D', label: '$\\angle D$', unit: '°' },
        { key: 'm5_AC', label: '$\\angle A + \\angle C$', unit: '°' }, { key: 'm5_BD', label: '$\\angle B + \\angle D$', unit: '°' }, { key: 'm5_ext', label: 'Exterior angle $\\angle DCE$', unit: '°' },
        { key: 'm6_bc', label: 'Arc BC', unit: '°' }, { key: 'm6_ad', label: 'Arc AD', unit: '°' }, { key: 'm6_half', label: '$\\frac{1}{2}$(arc BC + arc AD)', unit: '°' }, { key: 'm6_ang', label: 'Interior angle $\\angle BPC$', unit: '°' }, { key: 'm6_eq', label: 'Check' },
        { key: 'm7_far', label: 'Far arc AB', unit: '°' }, { key: 'm7_near', label: 'Near arc CD', unit: '°' }, { key: 'm7_half', label: '$\\frac{1}{2}$(arc AB − arc CD)', unit: '°' }, { key: 'm7_ang', label: 'Exterior angle $\\angle APB$', unit: '°' }, { key: 'm7_eq', label: 'Check' },
        { key: 'm8_arc', label: 'Arc AB', unit: '°' }, { key: 'm8_tab', label: '$\\angle TAB$ (tangent–chord)', unit: '°' }, { key: 'm8_acb', label: '$\\angle ACB$ (inscribed)', unit: '°' }, { key: 'm8_eq', label: 'Check' },
        { key: 'm9_r', label: 'Radius r', unit: U }, { key: 'm9_al', label: 'Angle $\\alpha$', unit: '°' }, { key: 'm9_frac', label: 'Fraction $\\frac{\\alpha}{360}$' },
        { key: 'm9_len', label: 'Arc length = $2\\pi r \\cdot \\frac{\\alpha}{360}$', unit: U }, { key: 'm9_area', label: 'Sector area = $\\pi r^2 \\cdot \\frac{\\alpha}{360}$', unit: U2 }
      ]
    },
    text: {
      title: 'Angle properties of a circle (Lesson 14)',
      intro: 'This lesson studies central and inscribed angles, cyclic quadrilaterals, interior and exterior angles, the tangent–chord angle, and the arc length and area of a sector.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1: drag A, B and read $\\angle AOB$ = arc AB. Press “Equal central angles” and make $\\angle AOB$ and $\\angle COD$ equal (it snaps lightly) to check arc AB = arc $CD \\Leftrightarrow \\angle AOB = \\angle COD$.',
        'Mode 2: drag A, B, C, D and compare $\\angle ACB = \\frac{1}{2}$ arc AB and $\\angle AOB = 2 \\times \\angle ACB$.',
        'Mode 3: drag P and Q on the major arc and observe $\\angle APB = \\angle AQB$ always, because both stand on the same arc AB.',
        'Mode 4: drag C on the circle and observe $\\angle ACB = 90^{\\circ}$ always, because AB is a diameter.',
        'Mode 5: drag the four vertices and check $\\angle A + \\angle C = 180^{\\circ}$ and $\\angle B + \\angle D = 180^{\\circ}$. Side BC is extended to E to show the exterior angle $\\angle DCE = \\angle A$.',
        'Mode 6: drag the vertices on the circle and check interior angle = $\\frac{1}{2}$(arc BC + arc AD), where the two chords meet at P.',
        'Mode 7: drag P outside the circle and check exterior angle = $\\frac{1}{2}$(far arc AB − near arc CD).',
        'Mode 8: drag the point on the circle and check $\\angle TAB = \\angle ACB = \\frac{1}{2}$ arc AB, where AT is the tangent.',
        'Mode 9: drag the radius r and the angle $\\alpha$ and read the arc length and the sector area.'
      ],
      property: 'Property: an inscribed angle is half of the arc it stands on, and an inscribed angle standing on a semicircle is $90^{\\circ}$.',
      facts: [
        ['Central angle', '$\\angle AOB$ = arc AB'],
        ['Equal central angles', 'arc AB = arc $CD \\Leftrightarrow \\angle AOB = \\angle COD$ (and chord $AB = CD$)'],
        ['Inscribed angle', '$\\angle ACB = \\frac{1}{2}$ arc $AB = \\frac{1}{2}\\ \\angle AOB$'],
        ['Inscribed angles on one arc', '$\\angle APB = \\angle AQB = \\frac{1}{2}$ arc AB'],
        ['Inscribed angle on a semicircle', '$\\angle ACB = 90^{\\circ}$'],
        ['Cyclic quadrilateral', '$\\angle A + \\angle C = 180^{\\circ} \\cdot \\angle B + \\angle D = 180^{\\circ}$ · exterior angle = opposite interior angle'],
        ['Interior angle (two chords)', '$\\frac{1}{2}$(arc AD + arc BC)'],
        ['Exterior angle (two secants)', '$\\frac{1}{2}$(far arc AB − near arc CD)'],
        ['Tangent–chord angle', '$\\angle TAB = \\angle ACB = \\frac{1}{2}$ arc AB'],
        ['Arc length', 'arc $AB = 2\\pi r \\times \\frac{\\alpha}{360}$'],
        ['Sector area', '$S = \\pi r^2 \\times \\frac{\\alpha}{360}$']
      ],
      summary: [
        'Example: $\\angle AOB = 100^{\\circ}$ gives $\\angle ACB = 50^{\\circ}$, and so does every inscribed angle standing on arc AB.',
        'If $\\angle AOB = \\angle COD = 70^{\\circ}$ then arc AB = arc $CD = 70^{\\circ}$ and $AB = CD$.',
        'Cyclic quadrilateral: opposite angles add up to $180^{\\circ}$.',
        'Example $r = 3,\\ \\alpha = 120^{\\circ}$: arc length = $2\\pi \\times 3 \\times \\frac{120}{360} = 2\\pi \\approx 6.28$.',
        'Sector area = $\\pi \\times 9 \\times \\frac{120}{360} = 3\\pi \\approx 9.42$.'
      ],
      realLife: 'Finding the length of a curved road around a roundabout and cutting a slice of pizza both use arc length and sector area.'
    }
  });
})();
