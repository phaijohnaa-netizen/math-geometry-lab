/* មេរៀនក្រុម «ត្រីកោណ» (core): ប្រភេទត្រីកោណ + បន្ទាត់ពិសេស + ទ្រឹស្តីបទពីតាហ្គ័រ
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, drawGrid, attachDrag, makeHandle, arcPath, unitVec, makeReplay } = Construct2D.helpers;
  const D = Math.PI / 180;
  const f1 = (x) => x.toFixed(1);
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const UN = 25;                                           // 1 ឯកតា = 25 ឯកតា SVG (ដូចក្រឡាចត្រង្គ)
  const KH_FONT = 'var(--font-body)';

  /** មុំនៅកំពូល p ក្នុងត្រីកោណ (p, q, r) ជាដឺក្រេ */
  function angleAt(p, q, r) {
    const a = dist(q, r), b = dist(p, r), c = dist(p, q);
    return Math.acos(clamp((b * b + c * c - a * a) / (2 * b * c), -1, 1)) / D;
  }
  function circumcenter(A, B, C) {
    const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    if (Math.abs(d) < 1e-6) return null;
    const a2 = A.x * A.x + A.y * A.y, b2 = B.x * B.x + B.y * B.y, c2 = C.x * C.x + C.y * C.y;
    return {
      x: (a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2 * (A.y - B.y)) / d,
      y: (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / d
    };
  }
  /** ចំណុចជើងកម្ពស់ពី V ទៅបន្ទាត់ PQ */
  function foot(V, P, Q) {
    const u = unitVec(P, Q), t = (V.x - P.x) * u.x + (V.y - P.y) * u.y;
    return { x: P.x + u.x * t, y: P.y + u.y * t };
  }
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); };
  const setPt = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  const place = (lbl, x, y) => { lbl.setAttribute('x', x); lbl.setAttribute('y', y + 5); };
  const khText = (str, attrs, parent) => { const t = text(str, Object.assign({ 'font-style': 'normal' }, attrs), parent); t.style.fontFamily = KH_FONT; return t; };

  /** ក្រុមធាតុរួមសម្រាប់ត្រីកោណអូសបាន (មេរៀនទី ១ និងទី ២) */
  function validTriangle(q, extra) {
    const MIN_SIDE = 30, MIN_ANGLE = 10;
    if (dist(q.A, q.B) < MIN_SIDE || dist(q.B, q.C) < MIN_SIDE || dist(q.C, q.A) < MIN_SIDE) return false;
    if (Math.min(angleAt(q.A, q.B, q.C), angleAt(q.B, q.C, q.A), angleAt(q.C, q.A, q.B)) < MIN_ANGLE) return false;
    return extra ? extra(q) : true;
  }
  function labelVertices(P, lbls) {
    const G = { x: (P.A.x + P.B.x + P.C.x) / 3, y: (P.A.y + P.B.y + P.C.y) / 3 };
    ['A', 'B', 'C'].forEach((n) => { const u = unitVec(G, P[n]); place(lbls[n], P[n].x + u.x * 24, P[n].y + u.y * 24); });
  }
  function resetBar(L, onReset) {
    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn-reset'; b.textContent = L.reset || 'Reset';
    b.addEventListener('click', onReset);
    bar.appendChild(b);
    return bar;
  }

  /* =====================================================================
     មេរៀនទី ១: ប្រភេទត្រីកោណ និងផលបូកមុំ (triangle-types)
     ===================================================================== */
  const TT_INIT = { A: { x: 70, y: 230 }, B: { x: 320, y: 210 }, C: { x: 160, y: 60 } };
  const TT_SIDE_TOL = 4;                                   // ជ្រុងស្មើ ប្រសិនបើខុសគ្នា ≤ 4 ឯកតា SVG (0.16 ឯកតា)
  const TT_ANG_TOL = 2;                                    // មុំកែង ប្រសិនបើ |មុំធំបំផុត − 90°| ≤ 2°

  /** ចាត់ថ្នាក់ត្រីកោណ (មុខងារសុទ្ធ — តេស្តបាន) */
  function classifyTriangle(A, B, C) {
    const s = [dist(B, C), dist(C, A), dist(A, B)];
    const eq = (x, y) => Math.abs(x - y) <= TT_SIDE_TOL;
    const nEq = (eq(s[0], s[1]) ? 1 : 0) + (eq(s[1], s[2]) ? 1 : 0) + (eq(s[0], s[2]) ? 1 : 0);
    const side = nEq >= 3 ? 'equilateral' : nEq >= 1 ? 'isosceles' : 'scalene';
    const ang = [angleAt(A, B, C), angleAt(B, C, A), angleAt(C, A, B)];
    const mx = Math.round(Math.max.apply(null, ang) * 10) / 10;   // តម្លៃដែលបង្ហាញ (បង្គត់ ១ ខ្ទង់)
    const angK = Math.abs(mx - 90) <= TT_ANG_TOL ? 'right' : mx > 90 ? 'obtuse' : 'acute';
    return { side, ang: angK, maxAng: mx, angles: ang, sides: s };
  }

  function mountTriangleTypes(container, hooks) {
    const L = hooks.labels || {}, K = L.kinds || {};
    const P = { A: { ...TT_INIT.A }, B: { ...TT_INIT.B }, C: { ...TT_INIT.C } };
    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria || 'triangle types' });
    svg.style.touchAction = 'none';
    drawGrid(svg);
    const tri = el('polygon', { fill: 'rgba(37,99,235,.10)', stroke: '#1f2937', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    const COL = { A: '#dc2626', B: '#2563eb', C: '#059669' };
    const arcs = {}, sq = {}, angTxt = {}, lbls = {};
    ['A', 'B', 'C'].forEach((n) => {
      arcs[n] = el('path', { fill: 'none', stroke: COL[n], 'stroke-width': 2.5 }, svg);
      sq[n] = el('polyline', { fill: 'none', stroke: COL[n], 'stroke-width': 2.5, 'data-kind': 'right-mark' }, svg);
      angTxt[n] = text('', { 'font-size': 12, 'font-style': 'normal', fill: COL[n], 'font-weight': 700 }, svg);
      lbls[n] = text(n, {}, svg);
    });
    const lblKind = khText('', { 'text-anchor': 'end', x: W - 12, y: 24, 'font-size': 15, 'font-weight': 700, fill: '#1f2937' }, svg);
    const lblKind2 = khText('', { 'text-anchor': 'end', x: W - 12, y: 46, 'font-size': 15, 'font-weight': 700, fill: '#7c3aed' }, svg);
    const handles = { A: makeHandle(svg, 'A'), B: makeHandle(svg, 'B'), C: makeHandle(svg, 'C') };

    function update() {
      const { A, B, C } = P;
      tri.setAttribute('points', `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`);
      const cl = classifyTriangle(A, B, C), angs = { A: cl.angles[0], B: cl.angles[1], C: cl.angles[2] };
      const G = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
      const others = { A: [B, C], B: [C, A], C: [A, B] };
      ['A', 'B', 'C'].forEach((n) => {
        const V = P[n], [Q, R] = others[n], u = unitVec(V, Q), v = unitVec(V, R);
        const isRight = Math.abs(Math.round(angs[n] * 10) / 10 - 90) <= TT_ANG_TOL;
        arcs[n].style.display = isRight ? 'none' : '';
        sq[n].style.display = isRight ? '' : 'none';
        arcs[n].setAttribute('d', arcPath(V, 24, Math.atan2(u.y, u.x), Math.atan2(v.y, v.x)));
        const s = 16;
        sq[n].setAttribute('points', `${V.x + u.x * s},${V.y + u.y * s} ${V.x + (u.x + v.x) * s},${V.y + (u.y + v.y) * s} ${V.x + v.x * s},${V.y + v.y * s}`);
        const w = unitVec(V, G);
        place(angTxt[n], V.x + w.x * 46, V.y + w.y * 46 - 1);
        angTxt[n].setAttribute('text-anchor', 'middle');
        angTxt[n].textContent = f1(angs[n]) + '°';
        setPt(handles[n], V);
      });
      labelVertices(P, lbls);
      lblKind.textContent = K[cl.side] || cl.side;
      lblKind2.textContent = K[cl.ang] || cl.ang;
      if (hooks.onUpdate) {
        hooks.onUpdate({
          sBC: cl.sides[0] / UN, sCA: cl.sides[1] / UN, sAB: cl.sides[2] / UN,
          angA: angs.A, angB: angs.B, angC: angs.C,
          sum: angs.A + angs.B + angs.C,
          sideType: K[cl.side] || cl.side, angType: K[cl.ang] || cl.ang
        }, { side: cl.side, ang: cl.ang, maxAng: cl.maxAng });
      }
    }
    ['A', 'B', 'C'].forEach((key) => {
      attachDrag(svg, handles[key], (p) => {
        const q = { A: P.A, B: P.B, C: P.C }; q[key] = p;
        if (!validTriangle(q)) return;
        P[key] = p; update();
      });
    });
    container.append(svg, resetBar(L, () => { ['A', 'B', 'C'].forEach((n) => { P[n] = { ...TT_INIT[n] }; }); update(); }));
    update();
  }

  /* =====================================================================
     មេរៀនទី ២: បន្ទាត់ពិសេសក្នុងត្រីកោណ (triangle-centers)
     ===================================================================== */
  const TC_INIT = { A: { x: 80, y: 230 }, B: { x: 320, y: 230 }, C: { x: 170, y: 60 } };
  const TC_MODES = ['altitude', 'median', 'bisector'];
  const TC_COLOR = { altitude: '#dc2626', median: '#2563eb', bisector: '#059669' };

  function orthocenter(A, B, C) {                          // H = A + B + C − 2O
    const O = circumcenter(A, B, C);
    return O ? { x: A.x + B.x + C.x - 2 * O.x, y: A.y + B.y + C.y - 2 * O.y } : null;
  }
  const incenter = (A, B, C) => {
    const a = dist(B, C), b = dist(C, A), c = dist(A, B), s = a + b + c;
    return { x: (a * A.x + b * B.x + c * C.x) / s, y: (a * A.y + b * B.y + c * C.y) / s, r: 0 };
  };

  function mountTriangleCenters(container, hooks) {
    const L = hooks.labels || {}, MN = L.modes || {};
    const P = { A: { ...TC_INIT.A }, B: { ...TC_INIT.B }, C: { ...TC_INIT.C } };
    let mode = 'altitude';
    const inFrame = (p) => p && p.x >= 6 && p.x <= W - 6 && p.y >= 6 && p.y <= HT - 6;
    const valid = (q) => validTriangle(q, (t) => inFrame(orthocenter(t.A, t.B, t.C)));   // H ត្រូវនៅក្នុងស៊ុម

    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria || 'special lines in a triangle' });
    svg.style.touchAction = 'none';
    drawGrid(svg);
    const tri = el('polygon', { fill: 'rgba(37,99,235,.06)', stroke: '#1f2937', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);

    // កម្ពស់: បន្ទាត់ឆ្លងពេញ (ដាច់ៗ), ផ្នែកពីកំពូលទៅជើង, ផ្នែកពង្រីកជ្រុង (ពេលជើងនៅក្រៅ), សញ្ញាកែង
    const gAlt = el('g', {}, svg);
    const altFull = [0, 1, 2].map(() => el('line', { stroke: '#dc2626', 'stroke-width': 1, 'stroke-dasharray': '4 4', 'stroke-opacity': 0.6 }, gAlt));
    const altExt = [0, 1, 2].map(() => el('line', { stroke: '#1f2937', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, gAlt));
    const altSeg = [0, 1, 2].map(() => el('line', { stroke: '#dc2626', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, gAlt));
    const altMark = [0, 1, 2].map(() => el('polyline', { fill: 'none', stroke: '#dc2626', 'stroke-width': 1.5 }, gAlt));
    const altFoot = [0, 1, 2].map(() => el('circle', { r: 3, fill: '#dc2626' }, gAlt));
    const dotH = el('circle', { r: 5, fill: '#dc2626', stroke: '#fff', 'stroke-width': 1.5 }, gAlt);
    const lblH = text('H', { fill: '#dc2626' }, gAlt);

    // មេដ្យាន
    const gMed = el('g', {}, svg);
    const medSeg = [0, 1, 2].map(() => el('line', { stroke: '#2563eb', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, gMed));
    const medMid = [0, 1, 2].map(() => el('circle', { r: 3.5, fill: '#2563eb' }, gMed));
    const medTick = [0, 1, 2, 3, 4, 5].map(() => el('line', { stroke: '#2563eb', 'stroke-width': 2 }, gMed));
    const dotG = el('circle', { r: 5, fill: '#2563eb', stroke: '#fff', 'stroke-width': 1.5 }, gMed);
    const lblG = text('G', { fill: '#2563eb' }, gMed);

    // ពុះមុំ
    const gBis = el('g', {}, svg);
    const incircle = el('circle', { fill: 'rgba(5,150,105,.10)', stroke: '#059669', 'stroke-width': 2 }, gBis);
    const bisSeg = [0, 1, 2].map(() => el('line', { stroke: '#059669', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, gBis));
    const radLine = el('line', { stroke: '#059669', 'stroke-width': 2, 'stroke-dasharray': '5 3' }, gBis);     // កាំ r កែងនឹងជ្រុង BC
    const radMark = el('polyline', { fill: 'none', stroke: '#059669', 'stroke-width': 1.5 }, gBis);
    const dotI = el('circle', { r: 5, fill: '#059669', stroke: '#fff', 'stroke-width': 1.5 }, gBis);
    const lblI = text('I', { fill: '#059669' }, gBis);

    const lbls = { A: text('A', {}, svg), B: text('B', {}, svg), C: text('C', {}, svg) };
    const handles = { A: makeHandle(svg, 'A'), B: makeHandle(svg, 'B'), C: makeHandle(svg, 'C') };
    const KIND_NAME = { altitude: MN.altitude || 'altitude', median: MN.median || 'median', bisector: MN.bisector || 'bisector' };

    /** ចុងបន្ទាត់ពុះមុំនៅលើជ្រុងទល់មុខ pq (BD : DC = AB : AC) */
    const bisEnd = (v, p, q) => {
      const wp = dist(v, p), wq = dist(v, q);
      return { x: (wq * p.x + wp * q.x) / (wp + wq), y: (wq * p.y + wp * q.y) / (wp + wq) };
    };
    function update() {
      const { A, B, C } = P;
      const V = [A, B, C], opp = [[B, C], [C, A], [A, B]];
      tri.setAttribute('points', `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`);
      gAlt.style.display = mode === 'altitude' ? '' : 'none';
      gMed.style.display = mode === 'median' ? '' : 'none';
      gBis.style.display = mode === 'bisector' ? '' : 'none';
      const out = { mode: KIND_NAME[mode] };
      const angs = [angleAt(A, B, C), angleAt(B, C, A), angleAt(C, A, B)];
      const maxAng = Math.round(Math.max.apply(null, angs) * 10) / 10;
      const raw = { mode, maxAng, rightAt: Math.abs(maxAng - 90) <= 2, obtuse: maxAng > 95 };

      if (mode === 'altitude') {
        const H = orthocenter(A, B, C), names = ['a', 'b', 'c'];
        V.forEach((v, i) => {
          const [p, q] = opp[i], F = foot(v, p, q), u = unitVec(p, q), n = unitVec(F, v);
          const L2 = 600, dir = unitVec(v, F);
          setLine(altFull[i], { x: v.x - dir.x * L2, y: v.y - dir.y * L2 }, { x: v.x + dir.x * L2, y: v.y + dir.y * L2 });
          setLine(altSeg[i], v, F);
          // ពង្រីកជ្រុង PQ ទៅជើង F ពេល F នៅក្រៅអង្កត់
          const t = (F.x - p.x) * u.x + (F.y - p.y) * u.y, len = dist(p, q);
          const outside = t < -0.5 || t > len + 0.5;
          altExt[i].style.display = outside ? '' : 'none';
          if (outside) setLine(altExt[i], t < 0 ? p : q, F);
          const su = t > len / 2 ? -1 : 1, s = 11;                            // សញ្ញាកែងត្រង់ F
          altMark[i].setAttribute('points', `${F.x + u.x * s * su},${F.y + u.y * s * su} ${F.x + (u.x * su + n.x) * s},${F.y + (u.y * su + n.y) * s} ${F.x + n.x * s},${F.y + n.y * s}`);
          setPt(altFoot[i], F);
          out['m' + (i + 1)] = `h${names[i]} (${L.from || 'ពី'} ${'ABC'[i]}) = ${f1(dist(v, F) / UN)}`;
        });
        setPt(dotH, H); place(lblH, H.x + 14, H.y - 12);
        out.where = raw.rightAt ? (L.hRight || 'H = កំពូលមុំកែង') : raw.obtuse || maxAng > 90 ? (L.hOut || 'H នៅក្រៅត្រីកោណ') : (L.hIn || 'H នៅក្នុងត្រីកោណ');
        raw.hOutside = maxAng > 92;
      } else if (mode === 'median') {
        const G = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
        V.forEach((v, i) => {
          const [p, q] = opp[i], M = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
          setLine(medSeg[i], v, M); setPt(medMid[i], M);
          // សញ្ញាស្មើ: ឆូតមួយលើ GM និងពីរលើ AG (AG = 2·GM)
          const u = unitVec(v, M), nx = -u.y, ny = u.x, t = 6;
          const mg = { x: (G.x + M.x) / 2, y: (G.y + M.y) / 2 }, ag = { x: (v.x + G.x) / 2, y: (v.y + G.y) / 2 };
          const tk = (e, c, k) => setLine(e, { x: c.x - nx * t + u.x * k, y: c.y - ny * t + u.y * k }, { x: c.x + nx * t + u.x * k, y: c.y + ny * t + u.y * k });
          tk(medTick[i * 2], mg, 0); tk(medTick[i * 2 + 1], ag, -3);
          const ratio = dist(v, G) / dist(G, M);
          out['m' + (i + 1)] = `${'ABC'[i]}G : GM${'abc'[i]} = ${f1(ratio)} : 1`;
        });
        setPt(dotG, G); place(lblG, G.x + 14, G.y - 12);
        out.where = L.gIn || 'G នៅក្នុងត្រីកោណជានិច្ច';
      } else {
        const I = incenter(A, B, C), a = dist(B, C), b = dist(C, A), c = dist(A, B);
        const area2 = Math.abs((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x));
        const r = area2 / (a + b + c);
        V.forEach((v, i) => {
          const [p, q] = opp[i], wp = dist(v, p), wq = dist(v, q);
          setLine(bisSeg[i], v, bisEnd(v, p, q));
        });
        const Fr = foot(I, B, C), ur = unitVec(B, C), nr = unitVec(Fr, I), sr = 9;
        setLine(radLine, Fr, I);
        radMark.setAttribute('points', `${Fr.x + ur.x * sr},${Fr.y + ur.y * sr} ${Fr.x + (ur.x + nr.x) * sr},${Fr.y + (ur.y + nr.y) * sr} ${Fr.x + nr.x * sr},${Fr.y + nr.y * sr}`);
        incircle.setAttribute('cx', I.x); incircle.setAttribute('cy', I.y); incircle.setAttribute('r', r);
        setPt(dotI, I); place(lblI, I.x + 14, I.y - 12);
        [[B, C, 'BC'], [C, A, 'CA'], [A, B, 'AB']].forEach(([p, q, nm], i) => {
          const F = foot(I, p, q);
          out['m' + (i + 1)] = `d(I, ${nm}) = ${f1(dist(I, F) / UN)}`;
        });
        out.where = (L.iIn || 'I នៅក្នុងត្រីកោណជានិច្ច') + ` · r = ${f1(r / UN)}`;
      }
      labelVertices(P, lbls);
      ['A', 'B', 'C'].forEach((n) => setPt(handles[n], P[n]));
      if (hooks.onUpdate) hooks.onUpdate(out, raw);
    }

    ['A', 'B', 'C'].forEach((key) => {
      attachDrag(svg, handles[key], (p) => {
        replays.forEach((r) => r.stopAnim());                                   // អូសចំណុច → បញ្ឈប់ចលនា លាក់ឧបករណ៍ភ្លាមៗ
        const q = { A: P.A, B: P.B, C: P.C }; q[key] = p;
        if (!valid(q)) return;
        P[key] = p; update();
      });
    });

    /* ---------- ចលនាសង់: បន្ទាត់កែង (កម្ពស់) / បន្ទាត់ + ដែកឈាន (មេដ្យាន, ពុះមុំ) ---------- */
    const V3 = () => [P.A, P.B, P.C];
    const sides = () => [[P.B, P.C], [P.C, P.A], [P.A, P.B]];
    const angOf = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
    const normA = (d) => { while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
    const midOf = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
    const incInfo = () => {
      const { A, B, C } = P, I = incenter(A, B, C), a = dist(B, C), b = dist(C, A), c = dist(A, B);
      const area2 = Math.abs((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x));
      return { I, r: area2 / (a + b + c), F: foot(I, B, C) };
    };
    const mkReplay = (idx, steps, plans) => makeReplay(
      Object.assign({}, hooks, { onStep: (s) => { if (hooks.onStep) hooks.onStep(s == null ? null : idx + 1); } }),   // ជំហាន → បន្ទាត់ពន្យល់តាមរបៀប
      steps, { svg, plans });
    const altPlan = (i) => () => {
      const v = V3()[i], [p, q] = sides()[i];                       // បន្ទាត់កែង: មុំកែងនៅជើង F, ខ្មៅដៃគូស F → កំពូល
      return [{ type: 'square', a: foot(v, p, q), b: v, w: unitVec(p, q), reveal: [altSeg[i]] }];
    };
    const medPlan = (i) => () => [{ type: 'ruler', a: V3()[i], b: midOf(...sides()[i]), reveal: [medSeg[i]] }];
    const bisPlan = (i) => () => {
      const v = V3()[i], [p, q] = sides()[i], a1 = angOf(v, p), sw = normA(angOf(v, q) - a1);
      const rr = Math.max(10, Math.min(30, 0.4 * Math.min(dist(v, p), dist(v, q))));
      const am = a1 + sw / 2, hd = Math.abs(sw) / 2;                       // ទិសពុះមុំ, កន្លះមុំ
      const P1 = { x: v.x + rr * Math.cos(a1), y: v.y + rr * Math.sin(a1) };
      const P2 = { x: v.x + rr * Math.cos(a1 + sw), y: v.y + rr * Math.sin(a1 + sw) };
      const D = { x: v.x + 2 * rr * Math.cos(hd) * Math.cos(am), y: v.y + 2 * rr * Math.cos(hd) * Math.sin(am) };   // កាំស្មើ rr: ចតុកោណ v P1 D P2
      const tmp = { color: '#f59e0b' }, k = 0.32;
      return [{ type: 'compass', c: v, r: rr, a0: a1, sweep: sw, temp: tmp },                          // ធ្នូទី ១: កាត់ជ្រុង P1, P2
              { type: 'compass', c: P1, r: rr, a0: angOf(P1, D) - k, sweep: 2 * k, temp: tmp },        // ធ្នូទី ២ (ម្ជុលត្រង់ P1)
              { type: 'compass', c: P2, r: rr, a0: angOf(P2, D) - k, sweep: 2 * k, temp: tmp },        // ធ្នូទី ៣ (ម្ជុលត្រង់ P2) កាត់ធ្នូទី ២ ត្រង់ D
              { type: 'ruler', a: v, b: bisEnd(v, p, q), reveal: [bisSeg[i]] }];                       // បន្ទាត់ពីកំពូលកាត់ D
    };
    const replays = [
      mkReplay(0, [0, 1, 2].map((i) => [altFull[i], altSeg[i], altExt[i], altMark[i], altFoot[i]].concat(i === 2 ? [dotH, lblH] : [])),
        [altPlan(0), altPlan(1), altPlan(2)]),
      mkReplay(1, [
        medMid,                                                      // ១. ចំណុចកណ្តាលជ្រុងទាំង ៣ (បន្ទាត់)
        [medSeg[0], medTick[0], medTick[1]], [medSeg[1], medTick[2], medTick[3]],
        [medSeg[2], medTick[4], medTick[5], dotG, lblG]
      ], [
        () => sides().map(([p, q], i) => ({ type: 'ruler', a: p, b: q, reveal: [medMid[i]] })),
        medPlan(0), medPlan(1), medPlan(2)
      ]),
      mkReplay(2, [
        [bisSeg[0]], [bisSeg[1]], [bisSeg[2], dotI, lblI],           // ១-៣. បន្ទាត់ពុះមុំ A, B, C កាត់គ្នាត្រង់ I
        [radLine, radMark],                                          // ៤. បន្ទាត់កែងទម្លាក់កាំ r
        [incircle]                                                   // ៥. ដែកឈានគូររង្វង់ចារឹកក្នុង
      ], [
        bisPlan(0), bisPlan(1), bisPlan(2),
        () => { const { I, F } = incInfo(); return [{ type: 'square', a: F, b: I, w: unitVec(P.B, P.C), reveal: [radLine] }]; },
        () => { const { I, r, F } = incInfo(); return [{ type: 'compass', c: I, r, a0: angOf(I, F), sweep: 2 * Math.PI, openFrom: 0.25, reveal: [incircle] }]; }
      ])
    ];
    /** ប្តូររបៀប / កំណត់ទីតាំងដើម: បញ្ឈប់ចលនា ហើយត្រឡប់ទៅ «បង្ហាញទាំងអស់» */
    const resetReplays = () => replays.forEach((r) => { r.stopAnim(); const a = r.querySelector('.rp-all'); if (a) a.click(); });

    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const btns = TC_MODES.map((key) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.mode = key; b.textContent = KIND_NAME[key];
      b.style.setProperty('--tool-color', TC_COLOR[key]);
      b.addEventListener('click', () => { resetReplays(); mode = key; sync(); update(); });
      bar.appendChild(b); return b;
    });
    const reset = document.createElement('button');
    reset.type = 'button'; reset.className = 'btn-reset'; reset.textContent = L.reset || 'Reset';
    reset.addEventListener('click', () => { resetReplays(); ['A', 'B', 'C'].forEach((n) => { P[n] = { ...TC_INIT[n] }; }); mode = 'altitude'; sync(); update(); });
    bar.appendChild(reset);
    function sync() {
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      replays.forEach((r, i) => { r.style.display = TC_MODES[i] === mode ? '' : 'none'; });   // បង្ហាញតែ replay នៃរបៀបបច្ចុប្បន្ន
    }
    sync();
    container.append(svg, bar, ...replays);
    Construct2D.cleanup = () => replays.forEach((r) => r.destroyAnim());
    update();
  }

  /* =====================================================================
     មេរៀនទី ៣: ទ្រឹស្តីបទពីតាហ្គ័រ (pythagoras)
     ===================================================================== */
  const PY = { S: 20, C: { x: 140, y: 195 }, MIN: 1, MAX: 4, INIT: { a: 2, b: 3 } };

  function mountPythagoras(container, hooks) {
    const L = hooks.labels || {};
    const { S, C } = PY;
    let a = PY.INIT.a, b = PY.INIT.b, showSq = true;

    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria || 'pythagorean theorem' });
    svg.style.touchAction = 'none';
    drawGrid(svg);
    const gSq = el('g', { 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, svg);
    const sqA = el('polygon', { fill: 'rgba(37,99,235,.18)', stroke: '#2563eb', 'data-kind': 'sq-a' }, gSq);
    const sqB = el('polygon', { fill: 'rgba(5,150,105,.18)', stroke: '#059669', 'data-kind': 'sq-b' }, gSq);
    const sqC = el('polygon', { fill: 'rgba(217,119,6,.18)', stroke: '#d97706', 'data-kind': 'sq-c' }, gSq);
    const tA = text('', { 'font-size': 14, 'text-anchor': 'middle', fill: '#1d4ed8', 'font-weight': 700 }, gSq);
    const tB = text('', { 'font-size': 14, 'text-anchor': 'middle', fill: '#047857', 'font-weight': 700 }, gSq);
    const tC = text('', { 'font-size': 14, 'text-anchor': 'middle', fill: '#b45309', 'font-weight': 700 }, gSq);
    const tri = el('polygon', { fill: 'rgba(31,41,55,.08)', stroke: '#1f2937', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    const mark = el('polyline', { fill: 'none', stroke: '#1f2937', 'stroke-width': 1.5 }, svg);
    const sa = text('a', { fill: '#1d4ed8' }, svg), sb = text('b', { fill: '#047857' }, svg), sc = text('c', { fill: '#b45309' }, svg);
    const lA = text('A', {}, svg), lB = text('B', {}, svg), lC = text('C', {}, svg);
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B');

    function update() {
      const Av = { x: C.x, y: C.y - b * S }, Bv = { x: C.x + a * S, y: C.y };
      const c2 = a * a + b * b, c = Math.sqrt(c2);
      tri.setAttribute('points', `${C.x},${C.y} ${Bv.x},${Bv.y} ${Av.x},${Av.y}`);
      const pts = (arr) => arr.map((p) => `${p.x},${p.y}`).join(' ');
      sqA.setAttribute('points', pts([C, Bv, { x: Bv.x, y: C.y + a * S }, { x: C.x, y: C.y + a * S }]));            // a² ខាងក្រោម BC
      sqB.setAttribute('points', pts([C, Av, { x: C.x - b * S, y: Av.y }, { x: C.x - b * S, y: C.y }]));            // b² ខាងឆ្វេង CA
      const n = { x: b * S, y: -a * S };                                                                              // ទិសឆ្ងាយពី C (កែងនឹង AB)
      sqC.setAttribute('points', pts([Av, Bv, { x: Bv.x + n.x, y: Bv.y + n.y }, { x: Av.x + n.x, y: Av.y + n.y }])); // c² លើអ៊ីប៉ូតេនុស
      const put = (t, str, x, y) => { t.textContent = str; t.setAttribute('x', x); t.setAttribute('y', y + 5); };
      put(tA, `a² = ${a * a}`, C.x + (a * S) / 2, C.y + (a * S) / 2);
      put(tB, `b² = ${b * b}`, C.x - (b * S) / 2, C.y - (b * S) / 2);
      put(tC, `c² = ${c2}`, (Av.x + Bv.x) / 2 + n.x / 2, (Av.y + Bv.y) / 2 + n.y / 2);
      gSq.style.display = showSq ? '' : 'none';
      const s = 12;
      mark.setAttribute('points', `${C.x + s},${C.y} ${C.x + s},${C.y - s} ${C.x},${C.y - s}`);
      place(sa, C.x + (a * S) / 2, C.y - 12 + 4); place(sb, C.x + 14, C.y - (b * S) / 2);
      place(sc, (Av.x + Bv.x) / 2 + 16, (Av.y + Bv.y) / 2 - 10);
      place(lC, C.x - 14, C.y + 22); place(lA, Av.x - 16, Av.y - 6); place(lB, Bv.x + 16, Bv.y + 18);
      setPt(hA, Av); setPt(hB, Bv);
      if (hooks.onUpdate) {
        const cStr = Number.isInteger(c) ? String(c) : c.toFixed(2);
        hooks.onUpdate({
          a: String(a), b: String(b), c: cStr, a2: String(a * a), b2: String(b * b), sum: String(c2), c2: String(c2),
          eq: `${a * a} + ${b * b} = ${c2}  ✓`
        }, { a, b, c, c2 });
      }
    }

    attachDrag(svg, hA, (p) => { b = clamp(Math.round((C.y - p.y) / S), PY.MIN, PY.MAX); update(); });
    attachDrag(svg, hB, (p) => { a = clamp(Math.round((p.x - C.x) / S), PY.MIN, PY.MAX); update(); });

    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const bT = document.createElement('button'); bT.type = 'button';
    const bR = document.createElement('button'); bR.type = 'button'; bR.className = 'btn-reset'; bR.textContent = L.reset || 'Reset';
    const lab = () => { bT.textContent = showSq ? (L.hideSquares || 'Hide squares') : (L.showSquares || 'Show squares'); };
    bT.addEventListener('click', () => { showSq = !showSq; lab(); update(); });
    bR.addEventListener('click', () => { a = PY.INIT.a; b = PY.INIT.b; showSq = true; lab(); update(); });
    bar.append(bT, bR); lab();
    container.append(svg, bar);
    update();
  }

  /* ---------- ចុះឈ្មោះ ---------- */
  Construct2D.register('triangle-types', mountTriangleTypes);
  Construct2D.register('triangle-centers', mountTriangleCenters);
  Construct2D.register('pythagoras', mountPythagoras);

  GeoLab.extendI18n('km', {
    figAria: {
      'triangle-types': 'ត្រីកោណ ABC៖ អូសកំពូល A, B, C',
      'triangle-centers': 'បន្ទាត់ពិសេសក្នុងត្រីកោណ ABC',
      'pythagoras': 'ត្រីកោណកែង ABC កែងត្រង់ C ជាមួយការ៉េលើជ្រុងទាំងបី'
    },
    figToggle: {
      'triangle-types': {
        kinds: {
          equilateral: 'ត្រីកោណសម័ង្ស', isosceles: 'ត្រីកោណសមបាត', scalene: 'ត្រីកោណសម័ញ្ញ',
          acute: 'មុំស្រួច (ត្រីកោណស្រួច)', right: 'មុំកែង (ត្រីកោណកែង)', obtuse: 'មុំទាល (ត្រីកោណទាល)'
        }
      },
      'triangle-centers': {
        modes: {
          altitude: 'កម្ពស់ (អរតូសង់ H)', median: 'មេដ្យាន (ទីប្រជុំទម្ងន់ G)', bisector: 'ពុះមុំ (រង្វង់ចារឹកក្នុង I)'
        },
        hIn: 'H នៅក្នុងត្រីកោណ (ត្រីកោណស្រួច)', hRight: 'H ត្រូវនឹងកំពូលមុំកែង', hOut: 'H នៅក្រៅត្រីកោណ (ត្រីកោណទាល)',
        gIn: 'G នៅក្នុងត្រីកោណជានិច្ច', iIn: 'I នៅក្នុងត្រីកោណជានិច្ច'
      },
      'pythagoras': { hideSquares: 'លាក់ការ៉េលើជ្រុង', showSquares: 'បង្ហាញការ៉េលើជ្រុង' }
    }
  });

  /* ---------- មេរៀន ---------- */
  GeoLab.registerLesson({
    id: 'triangle-types', section: '2d', category: 'triangles', grade: { from: 7, to: 8 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ទាញកំពូលឱ្យបានត្រីកោណកែង (មានមុំ $90^{\\circ} \\pm 2^{\\circ}$)' }, test: (r) => r.ang === 'right' },
      { text: { km: 'ទាញកំពូលឱ្យបានត្រីកោណទាល (មានមុំធំជាង $92^{\\circ}$)' }, test: (r) => r.ang === 'obtuse' },
      { text: { km: 'ទាញកំពូលឱ្យបានត្រីកោណសមបាត (មានជ្រុងពីរស្មើគ្នា)' }, test: (r) => r.side === 'isosceles' || r.side === 'equilateral' }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញកំពូល A, B ឬ C លើរូប',
        rows: [
          { key: 'sBC', label: 'ជ្រុង BC', unit: ' ឯកតា' }, { key: 'sCA', label: 'ជ្រុង CA', unit: ' ឯកតា' }, { key: 'sAB', label: 'ជ្រុង AB', unit: ' ឯកតា' },
          { key: 'angA', label: '$\\angle A$', unit: '°' }, { key: 'angB', label: '$\\angle B$', unit: '°' }, { key: 'angC', label: '$\\angle C$', unit: '°' },
          { key: 'sum', label: '$\\angle A + \\angle B + \\angle C$', unit: '°' },
          { key: 'sideType', label: 'តាមជ្រុង' }, { key: 'angType', label: 'តាមមុំ' }
        ],
        notes: ['$\\angle A + \\angle B + \\angle C = 180^{\\circ}$ ជានិច្ច មិនថាទាញត្រីកោណយ៉ាងណាទេ']
      }
    },
    text: {
      km: {
        title: 'ប្រភេទត្រីកោណ និងផលបូកមុំ ១៨០°',
        intro: 'ត្រីកោណមានជ្រុង ៣ និងមុំ ៣។ ចូរចាប់ទាញកំពូល A, B, C ហើយសង្កេតប្រវែងជ្រុង រង្វាស់មុំ និងឈ្មោះប្រភេទត្រីកោណដែលប្តូរតាមពេលវេលាពិត។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'ចាប់ទាញកំពូលណាមួយ ហើយមើលប្រវែងជ្រុង BC, CA, AB ក្នុងប្រអប់តម្លៃ។',
          'អានរង្វាស់មុំ $\\angle A,\\ \\angle B,\\ \\angle C$ រួចបូកវា។ ផលបូកតែងតែស្មើ $180^{\\circ}$។',
          'ទាញឱ្យជ្រុងពីរស្មើគ្នា ឬមុំមួយស្មើ $90^{\\circ}$ ឬលើស $90^{\\circ}$ ហើយមើលឈ្មោះប្រភេទប្តូរ។'
        ],
        property: 'លក្ខណៈ៖ ផលបូកមុំក្នុងនៃត្រីកោណណាមួយស្មើ $180^{\\circ}$។',
        facts: [
          ['ត្រីកោណសម័ង្ស', 'ជ្រុងទាំង ៣ ស្មើគ្នា (មុំនីមួយៗ $60^{\\circ}$)'],
          ['ត្រីកោណសមបាត', 'មានជ្រុងពីរស្មើគ្នា (មុំនៅបាតស្មើគ្នា)'],
          ['ត្រីកោណសម័ញ្ញ', 'ជ្រុងទាំង ៣ ខុសគ្នា'],
          ['ត្រីកោណស្រួច', 'មុំទាំង ៣ តូចជាង $90^{\\circ}$'],
          ['ត្រីកោណកែង', 'មានមុំមួយស្មើ $90^{\\circ}$'],
          ['ត្រីកោណទាល', 'មានមុំមួយធំជាង $90^{\\circ}$']
        ],
        summary: [
          '$\\angle A + \\angle B + \\angle C = 180^{\\circ}$។',
          'ត្រីកោណមួយមានមុំកែង ឬមុំទាលបានតែមួយប៉ុណ្ណោះ។',
          'ឧទាហរណ៍ $\\angle A = 50^{\\circ}$ និង $\\angle B = 60^{\\circ}$ ដូច្នេះ $\\angle C = 180^{\\circ} - 50^{\\circ} - 60^{\\circ} = 70^{\\circ}$។'
        ],
        realLife: 'គ្រោងដំបូលផ្ទះ និងស្ពានដែកប្រើរាងត្រីកោណ ព្រោះត្រីកោណមានរាងរឹងមាំមិនបិទបែនងាយ។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'triangle-centers', section: '2d', category: 'triangles', grade: { from: 8, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀបកម្ពស់៖ ទាញត្រីកោណឱ្យមានមុំទាល (ធំជាង $95^{\\circ}$) ដើម្បីសង្កេតអរតូសង់ H នៅក្រៅត្រីកោណ' }, test: (r) => r.mode === 'altitude' && r.obtuse },
      { text: { km: 'ក្នុងរបៀបកម្ពស់៖ ទាញត្រីកោណឱ្យមានមុំកែង $(90^{\\circ} \\pm 2^{\\circ})$ ហើយសង្កេតថា H ត្រូវនឹងកំពូលមុំកែង' }, test: (r) => r.mode === 'altitude' && r.rightAt }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញកំពូល A, B ឬ C ហើយប្តូររបៀបដោយប៊ូតុង',
        rows: [
          { key: 'mode', label: 'បន្ទាត់ពិសេស' }, { key: 'where', label: 'ទីតាំង' },
          { key: 'm1', label: 'តម្លៃ ១' }, { key: 'm2', label: 'តម្លៃ ២' }, { key: 'm3', label: 'តម្លៃ ៣' }
        ],
        notes: ['បន្ទាត់ពិសេសទាំងបីតែងតែកាត់គ្នាត្រង់ចំណុចតែមួយ (H, G ឬ I)']
      }
    },
    text: {
      km: {
        title: 'បន្ទាត់ពិសេសក្នុងត្រីកោណ',
        intro: 'ត្រីកោណមានបន្ទាត់ពិសេស ៣ ប្រភេទ៖ កម្ពស់ មេដ្យាន និងបន្ទាត់ពុះមុំ។ បន្ទាត់នីមួយៗទាំងបីកាត់គ្នាត្រង់ចំណុចតែមួយ។ ចូរចុចប៊ូតុងប្តូររបៀប ហើយទាញកំពូលសង្កេត។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀបកម្ពស់៖ បន្ទាត់កែងពីកំពូលទៅជ្រុងទល់មុខ កាត់គ្នាត្រង់អរតូសង់ H។',
          'របៀបមេដ្យាន៖ បន្ទាត់ពីកំពូលទៅចំណុចកណ្តាលជ្រុងទល់មុខ កាត់គ្នាត្រង់ទីប្រជុំទម្ងន់ G ហើយ $AG : GM = 2 : 1$។',
          'របៀបពុះមុំ៖ បន្ទាត់ពុះមុំកាត់គ្នាត្រង់ I ជាផ្ចិតរង្វង់ចារឹកក្នុង (ចម្ងាយពី I ដល់ជ្រុងទាំង ៣ ស្មើគ្នា)។'
        ],
        property: 'លក្ខណៈ៖ G និង I នៅក្នុងត្រីកោណជានិច្ច ហើយ H នៅក្នុងត្រីកោណពេលស្រួច ត្រង់កំពូលពេលមុំកែង និងនៅក្រៅពេលមុំទាល។',
        facts: [
          ['កម្ពស់', 'កែងពីកំពូលទៅជ្រុងទល់មុខ → អរតូសង់ H'],
          ['មេដ្យាន', 'ពីកំពូលទៅចំណុចកណ្តាលជ្រុងទល់មុខ → G'],
          ['ទីប្រជុំទម្ងន់ G', '$AG : GM = 2 : 1$'],
          ['បន្ទាត់ពុះមុំ', 'ចែកមុំជាពីរស្មើគ្នា → I'],
          ['រង្វង់ចារឹកក្នុង', 'ផ្ចិត I កាំ r = ក្រឡាផ្ទៃ ÷ កន្លះបរិមាត្រ']
        ],
        summary: [
          'កម្ពស់ទាំង ៣ កាត់គ្នាត្រង់ H។',
          'មេដ្យានទាំង ៣ កាត់គ្នាត្រង់ G ហើយ G ចែកមេដ្យាននីមួយៗជាសមាមាត្រ $2 : 1$ ពីកំពូល។',
          'បន្ទាត់ពុះមុំទាំង ៣ កាត់គ្នាត្រង់ I ដែលមានចម្ងាយស្មើគ្នាពីជ្រុងទាំង ៣។'
        ],
        realLife: 'ចំណុចលំនឹង G៖ បើកាត់ក្រដាសរាងត្រីកោណ អ្នកអាចទប់វាឱ្យលំនឹងលើចុងខ្មៅដៃត្រង់ទីប្រជុំទម្ងន់ G ។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'pythagoras', section: '2d', category: 'triangles', grade: { from: 8, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ទាញ A និង B ឱ្យបានត្រីកោណពីតាហ្គ័រ 3–4–5 $(c = 5)$' }, test: (r) => r.c2 === 25 },
      { text: { km: 'ទាញឱ្យបានត្រីកោណកែងសមបាត $(a = b)$ ហើយសង្កេតតម្លៃ c' }, test: (r) => r.a === r.b }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញ A (ឡើង/ចុះ) ដើម្បីប្តូរ b និងទាញ B (ឆ្វេង/ស្តាំ) ដើម្បីប្តូរ a',
        rows: [
          { key: 'a', label: '$a = BC$' }, { key: 'b', label: '$b = CA$' }, { key: 'c', label: '$c = AB$' },
          { key: 'a2', label: '$a^2$' }, { key: 'b2', label: '$b^2$' }, { key: 'sum', label: '$a^2 + b^2$' }, { key: 'c2', label: '$c^2$' },
          { key: 'eq', label: 'ផ្ទៀងផ្ទាត់' }
        ],
        notes: ['$a^2 + b^2 = c^2$ ពិតជានិច្ច ក្នុងត្រីកោណកែងត្រង់ C']
      }
    },
    text: {
      km: {
        title: 'ទ្រឹស្តីបទពីតាហ្គ័រ $(a^2 + b^2 = c^2)$',
        intro: 'ក្នុងត្រីកោណកែង ABC កែងត្រង់ C ជ្រុង $c = AB$ ជាអ៊ីប៉ូតេនុស ហើយ $a = BC,\\ b = CA$ ជាជ្រុងកែង។ ចូរទាញ A និង B ដើម្បីប្តូរ b និង a ហើយប្រៀបធៀបក្រឡាផ្ទៃការ៉េលើជ្រុងទាំងបី។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'ទាញ B ទៅឆ្វេង/ស្តាំ ដើម្បីប្តូរ a ហើយទាញ A ឡើង/ចុះ ដើម្បីប្តូរ b។',
          'អានក្រឡាផ្ទៃ $a^2,\\ b^2$ និង $c^2$ ដែលសរសេរក្នុងការ៉េពណ៌ ហើយមើលក្នុងប្រអប់តម្លៃ។',
          'បូក $a^2 + b^2$ រួចប្រៀបធៀបជាមួយ $c^2$។ ពួកវាតែងតែស្មើគ្នា។'
        ],
        property: 'លក្ខណៈ៖ ក្នុងត្រីកោណកែង ការ៉េនៃអ៊ីប៉ូតេនុសស្មើនឹងផលបូកការ៉េនៃជ្រុងកែងទាំងពីរ៖ $a^2 + b^2 = c^2$។',
        facts: [
          ['a, b', 'ជ្រុងកែង (កែងត្រង់ C)'],
          ['c', 'អ៊ីប៉ូតេនុស (ជ្រុងទល់មុខមុំកែង)'],
          ['c', '$\\sqrt{a^2 + b^2}$'],
          ['ត្រីកោណ 3–4–5', '$3^2 + 4^2 = 9 + 16 = 25 = 5^2$'],
          ['ត្រីកោណកែងសមបាត', '$a = b \\Rightarrow c = a\\sqrt{2}$']
        ],
        summary: [
          '$a^2 + b^2 = c^2$ ហើយ $c = \\sqrt{a^2 + b^2}$។',
          'ជ្រុង $a = \\sqrt{c^2 - b^2}$ និង $b = \\sqrt{c^2 - a^2}$។',
          'ឧទាហរណ៍ $a = 3,\\ b = 4$៖ $c^2 = 9 + 16 = 25$ ដូច្នេះ $c = 5$។'
        ],
        realLife: 'ជាងសំណង់ប្រើច្បាប់ 3-4-5៖ វាស់ 3 ម និង 4 ម ពីជ្រុងមួយ បើចម្ងាយប្រសព្វ 5 ម នោះជ្រុងនោះកែងពិត។'
      }
    }
  });

  /* ---------- English (EN) ---------- */
  GeoLab.extendI18n('en', {
    figAria: {
      'triangle-types': 'Triangle ABC: drag vertices A, B and C',
      'triangle-centers': 'Special lines in triangle ABC',
      'pythagoras': 'Right-angled triangle ABC with the right angle at C and squares on the three sides'
    },
    figToggle: {
      'triangle-types': {
        kinds: {
          equilateral: 'Equilateral triangle', isosceles: 'Isosceles triangle', scalene: 'Scalene triangle',
          acute: 'Acute angles (acute triangle)', right: 'Right angle (right triangle)', obtuse: 'Obtuse angle (obtuse triangle)'
        }
      },
      'triangle-centers': {
        modes: { altitude: 'Altitudes (orthocentre H)', median: 'Medians (centroid G)', bisector: 'Angle bisectors (incentre I)' },
        from: 'from',
        hIn: 'H is inside the triangle (acute triangle)', hRight: 'H coincides with the right-angled vertex', hOut: 'H is outside the triangle (obtuse triangle)',
        gIn: 'G is always inside the triangle', iIn: 'I is always inside the triangle'
      },
      'pythagoras': { hideSquares: 'Hide squares on the sides', showSquares: 'Show squares on the sides' }
    }
  });

  GeoLab.extendLesson('en', 'triangle-types', {
    challenges: [
      'Drag the vertices to make a right-angled triangle (an angle of $90^{\\circ} \\pm 2^{\\circ}$)',
      'Drag the vertices to make an obtuse triangle (an angle greater than $92^{\\circ}$)',
      'Drag the vertices to make an isosceles triangle (two equal sides)'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag vertex A, B or C on the figure',
      rows: [
        { key: 'sBC', label: 'Side BC', unit: ' units' }, { key: 'sCA', label: 'Side CA', unit: ' units' }, { key: 'sAB', label: 'Side AB', unit: ' units' },
        { key: 'angA', label: '$\\angle A$', unit: '°' }, { key: 'angB', label: '$\\angle B$', unit: '°' }, { key: 'angC', label: '$\\angle C$', unit: '°' },
        { key: 'sum', label: '$\\angle A + \\angle B + \\angle C$', unit: '°' },
        { key: 'sideType', label: 'By sides' }, { key: 'angType', label: 'By angles' }
      ],
      notes: ['$\\angle A + \\angle B + \\angle C = 180^{\\circ}$ always, however the triangle is dragged']
    },
    text: {
      title: 'Types of triangle and the $180^{\\circ}$ angle sum',
      intro: 'A triangle has 3 sides and 3 angles. Drag vertices A, B and C and watch the side lengths, the angle measures and the name of the triangle type change in real time.',
      stepsTitle: 'How to observe',
      steps: [
        'Drag any vertex and read the lengths of BC, CA and AB in the values box.',
        'Read the angles $\\angle A,\\ \\angle B$ and $\\angle C$ and add them up. The sum is always $180^{\\circ}$.',
        'Make two sides equal, or one angle equal to or greater than $90^{\\circ}$, and watch the type name change.'
      ],
      property: 'Property: the interior angles of any triangle add up to $180^{\\circ}$.',
      facts: [
        ['Equilateral triangle', 'all 3 sides equal (each angle $60^{\\circ}$)'],
        ['Isosceles triangle', 'two equal sides (equal base angles)'],
        ['Scalene triangle', 'all 3 sides different'],
        ['Acute triangle', 'all 3 angles less than $90^{\\circ}$'],
        ['Right triangle', 'one angle equal to $90^{\\circ}$'],
        ['Obtuse triangle', 'one angle greater than $90^{\\circ}$']
      ],
      summary: [
        '$\\angle A + \\angle B + \\angle C = 180^{\\circ}$.',
        'A triangle can have only one right angle or one obtuse angle.',
        'Example $\\angle A = 50^{\\circ}$ and $\\angle B = 60^{\\circ}$, so $\\angle C = 180^{\\circ} - 50^{\\circ} - 60^{\\circ} = 70^{\\circ}$.'
      ],
      realLife: 'The frames of house roofs and steel bridges are triangular, because a triangle is a rigid shape that does not deform easily.'
    }
  });

  GeoLab.extendLesson('en', 'triangle-centers', {
    challenges: [
      'In altitude mode: drag the triangle to have an obtuse angle (greater than $95^{\\circ}$) and see the orthocentre H outside the triangle',
      'In altitude mode: drag the triangle to have a right angle $(90^{\\circ} \\pm 2^{\\circ})$ and see that H coincides with the right-angled vertex'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag vertex A, B or C and switch the mode with the buttons',
      rows: [
        { key: 'mode', label: 'Special line' }, { key: 'where', label: 'Position' },
        { key: 'm1', label: 'Value 1' }, { key: 'm2', label: 'Value 2' }, { key: 'm3', label: 'Value 3' }
      ],
      notes: ['The three special lines always meet at a single point (H, G or I)']
    },
    text: {
      title: 'Special lines in a triangle',
      intro: 'A triangle has three kinds of special lines: altitudes, medians and angle bisectors. The three lines of each kind meet at a single point. Press the buttons to switch the mode and drag the vertices to observe.',
      stepsTitle: 'How to observe',
      steps: [
        'Altitude mode: the perpendiculars from the vertices to the opposite sides meet at the orthocentre H.',
        'Median mode: the lines from the vertices to the midpoints of the opposite sides meet at the centroid G, and $AG : GM = 2 : 1$.',
        'Angle-bisector mode: the bisectors meet at I, the centre of the inscribed circle (I is equidistant from the three sides).'
      ],
      property: 'Property: G and I are always inside the triangle, while H is inside for an acute triangle, at the vertex for a right angle, and outside for an obtuse angle.',
      facts: [
        ['Altitude', 'perpendicular from a vertex to the opposite side → orthocentre H'],
        ['Median', 'from a vertex to the midpoint of the opposite side → G'],
        ['Centroid G', '$AG : GM = 2 : 1$'],
        ['Angle bisector', 'divides an angle into two equal angles → I'],
        ['Inscribed circle', 'centre I, radius r = area ÷ semi-perimeter']
      ],
      summary: [
        'The 3 altitudes meet at H.',
        'The 3 medians meet at G, and G divides each median in the ratio $2 : 1$ from the vertex.',
        'The 3 angle bisectors meet at I, which is equidistant from the 3 sides.'
      ],
      realLife: 'The balance point G: a cardboard triangle balances on the tip of a pencil placed at its centroid G.'
    }
  });

  GeoLab.extendLesson('en', 'pythagoras', {
    challenges: [
      'Drag A and B to make the 3–4–5 Pythagorean triangle $(c = 5)$',
      'Drag to make an isosceles right triangle $(a = b)$ and observe the value of c'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag A (up/down) to change b and drag B (left/right) to change a',
      rows: [
        { key: 'a', label: '$a = BC$' }, { key: 'b', label: '$b = CA$' }, { key: 'c', label: '$c = AB$' },
        { key: 'a2', label: '$a^2$' }, { key: 'b2', label: '$b^2$' }, { key: 'sum', label: '$a^2 + b^2$' }, { key: 'c2', label: '$c^2$' },
        { key: 'eq', label: 'Check' }
      ],
      notes: ['$a^2 + b^2 = c^2$ always holds in a triangle with a right angle at C']
    },
    text: {
      title: 'Pythagoras’ theorem $(a^2 + b^2 = c^2)$',
      intro: 'In the right-angled triangle ABC with the right angle at C, side $c = AB$ is the hypotenuse, and $a = BC$ and $b = CA$ are the legs. Drag A and B to change b and a, and compare the areas of the squares on the three sides.',
      stepsTitle: 'How to observe',
      steps: [
        'Drag B left or right to change a, and drag A up or down to change b.',
        'Read the areas $a^2,\\ b^2$ and $c^2$ written in the coloured squares and look at the values box.',
        'Add $a^2 + b^2$ and compare it with $c^2$. They are always equal.'
      ],
      property: 'Property: in a right-angled triangle, the square of the hypotenuse equals the sum of the squares of the two legs: $a^2 + b^2 = c^2$.',
      facts: [
        ['a, b', 'the legs (perpendicular at C)'],
        ['c', 'the hypotenuse (opposite the right angle)'],
        ['c', '$\\sqrt{a^2 + b^2}$'],
        ['3–4–5 triangle', '$3^2 + 4^2 = 9 + 16 = 25 = 5^2$'],
        ['Isosceles right triangle', '$a = b \\Rightarrow c = a\\sqrt{2}$']
      ],
      summary: [
        '$a^2 + b^2 = c^2$ and $c = \\sqrt{a^2 + b^2}$.',
        '$a = \\sqrt{c^2 - b^2}$ and $b = \\sqrt{c^2 - a^2}$.',
        'Example $a = 3,\\ b = 4$: $c^2 = 9 + 16 = 25$, so $c = 5$.'
      ],
      realLife: 'Builders use the 3-4-5 rule: measure 3 m and 4 m from a corner, and if the distance between the marks is 5 m the corner is exactly square.'
    }
  });
})();
