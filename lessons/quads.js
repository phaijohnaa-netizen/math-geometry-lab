/* មេរៀនក្រុម «ចតុកោណ និងពហុកោណ» (core): ចតុកោណពិសេសទាំង ៥ + ពហុកោណនិយ័ត
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, drawGrid, attachDrag, makeHandle, arcPath, unitVec } = Construct2D.helpers;
  const D = Math.PI / 180;
  const UN = 25;                                           // 1 ឯកតា = 25 ឯកតា SVG
  const f1 = (x) => x.toFixed(1);
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const KH_FONT = 'var(--font-body)';
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); };
  const setPt = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  const place = (lbl, x, y) => { lbl.setAttribute('x', x); lbl.setAttribute('y', y + 5); };
  const khText = (str, attrs, parent) => { const t = text(str, Object.assign({ 'font-style': 'normal' }, attrs), parent); t.style.fontFamily = KH_FONT; return t; };
  const angleAt = (p, q, r) => {
    const a = dist(q, r), b = dist(p, r), c = dist(p, q);
    return Math.acos(clamp((b * b + c * c - a * a) / (2 * b * c), -1, 1)) / D;
  };
  const polar = (r, deg) => ({ x: r * Math.cos(deg * D), y: r * Math.sin(deg * D) });

  /* =====================================================================
     មេរៀនទី ១: ចតុកោណពិសេសទាំង ៥ (quad-types)
     ===================================================================== */
  const O = { x: 200, y: 150 };
  const SIDE_TOL = 3, ANG_TOL = 1.5, PAR_TOL = 1;          // px / ដឺក្រេ / ដឺក្រេ
  const Q_MODES = ['square', 'rectangle', 'parallelogram', 'rhombus', 'trapezium'];
  const Q_INIT = () => ({
    square: { r: 85, th: -135 },
    rectangle: { r: 95, th: -150, phi: 120 },
    parallelogram: { P: { x: -90, y: -35 }, Q: { x: 40, y: -60 } },
    rhombus: { r: 95, th: 180, q: 60 },
    trapezium: { yt: 90, yb: 210, A: 150, B: 260, D: 70, C: 330 }
  });

  /** ចំណុចកំពូល A,B,C,D (តាមទ្រនិចនាឡិកា) នៃរូបតាមស្ថានភាព */
  function quadVerts(mode, s) {
    if (mode === 'trapezium') return [{ x: s.A, y: s.yt }, { x: s.B, y: s.yt }, { x: s.C, y: s.yb }, { x: s.D, y: s.yb }];
    let P, Q;
    if (mode === 'square') { P = polar(s.r, s.th); Q = polar(s.r, s.th + 90); }
    else if (mode === 'rectangle') { P = polar(s.r, s.th); Q = polar(s.r, s.th + s.phi); }
    else if (mode === 'rhombus') { P = polar(s.r, s.th); Q = polar(s.q, s.th + 90); }
    else { P = s.P; Q = s.Q; }
    return [{ x: O.x + P.x, y: O.y + P.y }, { x: O.x + Q.x, y: O.y + Q.y }, { x: O.x - P.x, y: O.y - P.y }, { x: O.x - Q.x, y: O.y - Q.y }];
  }
  function quadValid(mode, s) {
    const V = quadVerts(mode, s);
    if (!V.every((p) => p.x >= 10 && p.x <= W - 10 && p.y >= 10 && p.y <= HT - 10)) return false;
    if (mode === 'square') return s.r >= 30;
    if (mode === 'rectangle') return s.r >= 30 && s.phi >= 25 && s.phi <= 155;
    if (mode === 'rhombus') return s.r >= 30 && s.q >= 20;
    if (mode === 'parallelogram') return Math.hypot(s.P.x, s.P.y) >= 25 && Math.hypot(s.Q.x, s.Q.y) >= 20 && s.P.x * s.Q.y - s.P.y * s.Q.x >= 1500;
    return s.yb - s.yt >= 40 && s.B - s.A >= 20 && s.C - s.D >= 20;
  }
  const clone = (s) => JSON.parse(JSON.stringify(s));

  function mountQuadTypes(container, hooks) {
    const L = hooks.labels || {}, SN = L.shapes || {};
    const states = Q_INIT();
    let mode = 'square', showDiag = false;

    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria || 'special quadrilaterals' });
    svg.style.touchAction = 'none';
    drawGrid(svg);
    const body = el('polygon', { fill: 'rgba(37,99,235,.10)', stroke: '#1f2937', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    const gDiag = el('g', {}, svg);
    const dgAC = el('line', { stroke: '#7c3aed', 'stroke-width': 2, 'stroke-dasharray': '6 4' }, gDiag);
    const dgBD = el('line', { stroke: '#7c3aed', 'stroke-width': 2, 'stroke-dasharray': '6 4' }, gDiag);
    const dotE = el('circle', { r: 4, fill: '#7c3aed' }, gDiag);
    const markE = el('polyline', { fill: 'none', stroke: '#dc2626', 'stroke-width': 2, 'data-kind': 'diag-right' }, gDiag);
    const lblE = text('90°', { 'font-size': 12, 'font-style': 'normal', fill: '#dc2626', 'data-kind': 'diag-right' }, gDiag);
    const ticks = [], chev = [], rmark = [], angTxt = [], lbls = [];
    for (let i = 0; i < 8; i++) ticks.push(el('line', { stroke: '#1d4ed8', 'stroke-width': 2 }, svg));
    for (let i = 0; i < 8; i++) chev.push(el('polyline', { fill: 'none', stroke: '#059669', 'stroke-width': 2 }, svg));
    for (let i = 0; i < 4; i++) {
      rmark.push(el('polyline', { fill: 'none', stroke: '#dc2626', 'stroke-width': 1.8, 'data-kind': 'right-mark' }, svg));
      angTxt.push(text('', { 'font-size': 11, 'font-style': 'normal', fill: '#374151', 'text-anchor': 'middle' }, svg));
      lbls.push(text('ABCD'[i], {}, svg));
    }
    const lblName = khText('', { x: W / 2, y: 26, 'font-size': 16, 'font-weight': 400, fill: '#1f2937', 'text-anchor': 'middle' }, svg);
    lblName.style.fontFamily = "'Khmer OS Muol Light', 'Moul', serif";
    const handles = [0, 1, 2, 3].map((i) => makeHandle(svg, 'ABCD'[i]));

    function update() {
      const s = states[mode], V = quadVerts(mode, s);
      body.setAttribute('points', V.map((p) => `${p.x},${p.y}`).join(' '));
      const side = [0, 1, 2, 3].map((i) => dist(V[i], V[(i + 1) % 4]));
      const ang = [0, 1, 2, 3].map((i) => angleAt(V[i], V[(i + 3) % 4], V[(i + 1) % 4]));
      const dAC = dist(V[0], V[2]), dBD = dist(V[1], V[3]);
      const u1 = unitVec(V[0], V[2]), u2 = unitVec(V[1], V[3]);
      const diagAng = Math.acos(Math.min(1, Math.abs(u1.x * u2.x + u1.y * u2.y))) / D;      // មុំស្រួចរវាងអង្កត់ទ្រូង (0–90)
      const G = { x: (V[0].x + V[1].x + V[2].x + V[3].x) / 4, y: (V[0].y + V[1].y + V[2].y + V[3].y) / 4 };

      // ជ្រុងស្មើ: បែងចែកថ្នាក់តាម tolerance
      const classes = [];
      const cls = side.map((len) => {
        let k = classes.findIndex((c) => Math.abs(c - len) <= SIDE_TOL);
        if (k < 0) { classes.push(len); k = classes.length - 1; }
        return k;
      });
      const multi = classes.map((_, k) => cls.filter((c) => c === k).length >= 2);
      const order = {}; let nOrd = 0;
      classes.forEach((_, k) => { if (multi[k]) order[k] = ++nOrd; });
      ticks.forEach((t) => { t.style.display = 'none'; });
      side.forEach((_, i) => {
        if (!multi[cls[i]]) return;
        const a = V[i], b = V[(i + 1) % 4], u = unitVec(a, b), nx = -u.y, ny = u.x, m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        for (let j = 0; j < order[cls[i]] && j < 2; j++) {
          const off = (j - (Math.min(order[cls[i]], 2) - 1) / 2) * 6, t = ticks[i * 2 + j];
          t.style.display = '';
          setLine(t, { x: m.x + u.x * off - nx * 6, y: m.y + u.y * off - ny * 6 }, { x: m.x + u.x * off + nx * 6, y: m.y + u.y * off + ny * 6 });
        }
      });
      const sideInfo = [];
      if (classes.length === 1) sideInfo.push('AB = BC = CD = DA');
      else {
        if (Math.abs(side[0] - side[2]) <= SIDE_TOL) sideInfo.push('AB = CD');
        if (Math.abs(side[1] - side[3]) <= SIDE_TOL) sideInfo.push('BC = DA');
      }

      // ជ្រុងស្រប
      const par = (i, j) => {
        const a = unitVec(V[i], V[(i + 1) % 4]), b = unitVec(V[j], V[(j + 1) % 4]);
        return Math.abs(a.x * b.y - a.y * b.x) <= Math.sin(PAR_TOL * D);
      };
      const p1 = par(0, 2), p2 = par(1, 3);
      chev.forEach((c) => { c.style.display = 'none'; });
      [[0, p1, 1], [2, p1, 1], [1, p2, 2], [3, p2, 2]].forEach(([i, on, cnt]) => {
        if (!on) return;
        let a = V[i], b = V[(i + 1) % 4];
        if (i >= 2) { const t = a; a = b; b = t; }                         // CD ជា D→C, DA ជា A→D
        const u = unitVec(a, b), nx = -u.y, ny = u.x, m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        for (let j = 0; j < cnt; j++) {
          const c = chev[i * 2 + j], o = (j - (cnt - 1) / 2) * 7;
          c.style.display = '';
          c.setAttribute('points', `${m.x + u.x * (o - 3) + nx * 5},${m.y + u.y * (o - 3) + ny * 5} ${m.x + u.x * (o + 3)},${m.y + u.y * (o + 3)} ${m.x + u.x * (o - 3) - nx * 5},${m.y + u.y * (o - 3) - ny * 5}`);
        }
      });
      const parInfo = [];
      if (p1) parInfo.push('AB ∥ CD');
      if (p2) parInfo.push('BC ∥ DA');

      // មុំកែង + តម្លៃមុំ
      V.forEach((v, i) => {
        const isRight = Math.abs(ang[i] - 90) <= ANG_TOL;
        const u = unitVec(v, V[(i + 3) % 4]), w = unitVec(v, V[(i + 1) % 4]), z = 13;
        rmark[i].style.display = isRight ? '' : 'none';
        rmark[i].setAttribute('points', `${v.x + u.x * z},${v.y + u.y * z} ${v.x + (u.x + w.x) * z},${v.y + (u.y + w.y) * z} ${v.x + w.x * z},${v.y + w.y * z}`);
        const g = unitVec(v, G);
        place(angTxt[i], v.x + g.x * 34, v.y + g.y * 34 - 1);
        angTxt[i].textContent = f1(ang[i]) + '°';
        const out = unitVec(G, v);
        place(lbls[i], v.x + out.x * 18, v.y + out.y * 18);
        setPt(handles[i], v);
      });
      handles.forEach((h, i) => {
        const on = mode === 'trapezium' || (mode !== 'square' && i < 2) || (mode === 'square' && i === 0);
        h.style.display = on ? '' : 'none';
      });

      // អង្កត់ទ្រូង
      gDiag.style.display = showDiag ? '' : 'none';
      setLine(dgAC, V[0], V[2]); setLine(dgBD, V[1], V[3]);
      const E = { x: 0, y: 0 };
      {
        const r = { x: V[2].x - V[0].x, y: V[2].y - V[0].y }, q = { x: V[3].x - V[1].x, y: V[3].y - V[1].y };
        const den = r.x * q.y - r.y * q.x, t = ((V[1].x - V[0].x) * q.y - (V[1].y - V[0].y) * q.x) / den;
        E.x = V[0].x + t * r.x; E.y = V[0].y + t * r.y;
      }
      setPt(dotE, E);
      const perp = Math.abs(diagAng - 90) <= ANG_TOL;
      markE.style.display = lblE.style.display = perp ? '' : 'none';
      { const s2 = 12; markE.setAttribute('points', `${E.x + u1.x * s2},${E.y + u1.y * s2} ${E.x + (u1.x + u2.x) * s2},${E.y + (u1.y + u2.y) * s2} ${E.x + u2.x * s2},${E.y + u2.y * s2}`); }
      place(lblE, E.x + (u1.x + u2.x) * 26, E.y + (u1.y + u2.y) * 26 - 1);
      lblE.setAttribute('text-anchor', 'middle');

      lblName.textContent = SN[mode] || mode;
      const diagInfo = [];
      if (Math.abs(dAC - dBD) <= SIDE_TOL) diagInfo.push('AC = BD');
      if (perp) diagInfo.push('AC ⟂ BD');
      const bis1 = dist(E, V[0]) , bis2 = dist(E, V[2]), bis3 = dist(E, V[1]), bis4 = dist(E, V[3]);
      if (Math.abs(bis1 - bis2) <= SIDE_TOL && Math.abs(bis3 - bis4) <= SIDE_TOL) diagInfo.push(L.bisect || 'កាត់ត្រង់ចំណុចកណ្តាលគ្នា');

      if (hooks.onUpdate) {
        hooks.onUpdate({
          shape: SN[mode] || mode,
          sAB: side[0] / UN, sBC: side[1] / UN, sCD: side[2] / UN, sDA: side[3] / UN,
          angA: ang[0], angB: ang[1], angC: ang[2], angD: ang[3], sumAng: ang[0] + ang[1] + ang[2] + ang[3],
          dAC: dAC / UN, dBD: dBD / UN, diagAng,
          sideInfo: sideInfo.concat(parInfo).join(' ; ') || '—',
          diagInfo: diagInfo.join(' ; ') || '—'
        }, {
          mode, showDiag, diagPerp: perp, diagAng,
          allSidesEqual: classes.length === 1, equalDiag: Math.abs(dAC - dBD) <= SIDE_TOL, sides: side, angles: ang
        });
      }
    }

    function tryState(s) { if (!quadValid(mode, s)) return false; states[mode] = s; update(); return true; }
    attachDrag(svg, handles[0], (p) => {
      const s = clone(states[mode]), v = { x: p.x - O.x, y: p.y - O.y };
      if (mode === 'trapezium') { s.A = p.x; s.yt = p.y; }
      else if (mode === 'parallelogram') s.P = v;
      else { s.r = Math.hypot(v.x, v.y); s.th = Math.atan2(v.y, v.x) / D; }
      tryState(s);
    });
    attachDrag(svg, handles[1], (p) => {
      const s = clone(states[mode]), v = { x: p.x - O.x, y: p.y - O.y };
      if (mode === 'trapezium') { s.B = p.x; s.yt = p.y; }
      else if (mode === 'parallelogram') s.Q = v;
      else if (mode === 'rectangle') {
        let dd = ((Math.atan2(v.y, v.x) / D - s.th) % 360 + 360) % 360;
        if (dd > 180) dd -= 360;
        dd = clamp(dd, 25, 155);
        if (Math.abs(dd - 90) <= 3) dd = 90;                              // snap ស្រាលទៅ 90° (ក្លាយជាការ៉េ)
        s.phi = dd;
      } else if (mode === 'rhombus') {
        const u = polar(1, s.th + 90);
        s.q = v.x * u.x + v.y * u.y;
      } else return;
      tryState(s);
    });
    attachDrag(svg, handles[2], (p) => { if (mode !== 'trapezium') return; const s = clone(states[mode]); s.C = p.x; s.yb = p.y; tryState(s); });
    attachDrag(svg, handles[3], (p) => { if (mode !== 'trapezium') return; const s = clone(states[mode]); s.D = p.x; s.yb = p.y; tryState(s); });

    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const mBtns = Q_MODES.map((key) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.shape = key; b.textContent = SN[key] || key;
      b.addEventListener('click', () => { mode = key; sync(); update(); });
      bar.appendChild(b); return b;
    });
    const bDiag = document.createElement('button'); bDiag.type = 'button'; bDiag.className = 'btn-diag';
    const bReset = document.createElement('button'); bReset.type = 'button'; bReset.className = 'btn-reset'; bReset.textContent = L.reset || 'Reset';
    bDiag.addEventListener('click', () => { showDiag = !showDiag; sync(); update(); });
    bReset.addEventListener('click', () => { states[mode] = Q_INIT()[mode]; update(); });
    bar.append(bDiag, bReset);
    function sync() {
      mBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.shape === mode)));
      bDiag.textContent = showDiag ? (L.hideDiag || 'Hide diagonals') : (L.showDiag || 'Show diagonals');
    }
    sync();
    container.append(svg, bar);
    update();
  }

  /* =====================================================================
     មេរៀនទី ២: ពហុកោណនិយ័ត និងផលបូកមុំក្នុង (regular-polygon)
     ===================================================================== */
  const RP = { O: { x: 200, y: 150 }, R: 105, MIN: 3, MAX: 10, INIT: 5 };
  const fmtDeg = (x) => (Math.abs(x - Math.round(x)) < 0.05 ? String(Math.round(x)) : x.toFixed(1)) + '°';
  const TRI_FILL = ['rgba(37,99,235,.18)', 'rgba(5,150,105,.18)', 'rgba(217,119,6,.18)', 'rgba(124,58,237,.18)', 'rgba(220,38,38,.16)', 'rgba(8,145,178,.18)', 'rgba(101,163,13,.20)', 'rgba(219,39,119,.16)'];

  function mountRegularPolygon(container, hooks) {
    const L = hooks.labels || {}, NM = L.names || {};
    let n = RP.INIT, showTri = false, showExt = true;
    const Oc = RP.O;

    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria || 'regular polygon' });
    drawGrid(svg);
    const fills = TRI_FILL.map((c) => el('polygon', { fill: c, stroke: 'none', 'data-kind': 'tri-fill' }, svg));
    const body = el('polygon', { fill: 'rgba(37,99,235,.06)', stroke: '#1f2937', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    const diags = [];
    for (let i = 0; i < 7; i++) diags.push(el('line', { stroke: '#dc2626', 'stroke-width': 2, 'stroke-dasharray': '6 4', 'data-kind': 'diag' }, svg));
    const gExt = el('g', {}, svg);
    const rays = [], arcs = [], labels = [];
    for (let i = 0; i < RP.MAX; i++) {
      rays.push(el('line', { stroke: '#d97706', 'stroke-width': 2, 'stroke-dasharray': '3 3' }, gExt));
      arcs.push(el('path', { fill: 'none', stroke: '#d97706', 'stroke-width': 3 }, gExt));
      labels.push(text('', { 'font-size': 14, 'text-anchor': 'middle' }, svg));
    }
    const lblName = khText('', { x: 12, y: 24, 'font-size': 16, 'font-weight': 700, fill: '#1f2937' }, svg);
    const lblF = khText('', { x: 12, y: HT - 12, 'font-size': 13, fill: '#374151' }, svg);
    lblF.style.fontFamily = 'var(--font-math)';

    function update() {
      const V = [];
      for (let k = 0; k < n; k++) V.push({ x: Oc.x + RP.R * Math.cos((-90 + (360 * k) / n) * D), y: Oc.y + RP.R * Math.sin((-90 + (360 * k) / n) * D) });
      body.setAttribute('points', V.map((p) => `${p.x},${p.y}`).join(' '));
      fills.forEach((f, k) => {
        const on = showTri && k < n - 2;
        f.style.display = on ? '' : 'none';
        if (on) f.setAttribute('points', `${V[0].x},${V[0].y} ${V[k + 1].x},${V[k + 1].y} ${V[k + 2].x},${V[k + 2].y}`);
      });
      diags.forEach((d, i) => {
        const k = i + 2, on = showTri && k <= n - 2;
        d.style.display = on ? '' : 'none';
        if (on) setLine(d, V[0], V[k]);
      });
      gExt.style.display = showExt ? '' : 'none';
      for (let k = 0; k < RP.MAX; k++) {
        const on = k < n;
        rays[k].style.display = arcs[k].style.display = on ? '' : 'none';
        labels[k].style.display = on ? '' : 'none';
        if (!on) continue;
        const prev = V[(k + n - 1) % n], cur = V[k], next = V[(k + 1) % n];
        const din = unitVec(prev, cur), dout = unitVec(cur, next);
        setLine(rays[k], cur, { x: cur.x + din.x * 34, y: cur.y + din.y * 34 });
        arcs[k].setAttribute('d', arcPath(cur, 22, Math.atan2(din.y, din.x), Math.atan2(dout.y, dout.x)));
        const out = unitVec(Oc, cur);
        labels[k].setAttribute('x', cur.x + out.x * (showExt ? 48 : 20)); labels[k].setAttribute('y', cur.y + out.y * (showExt ? 48 : 20) + 5);
        labels[k].textContent = 'ABCDEFGHIJ'[k];
      }
      const sum = (n - 2) * 180, each = sum / n, ext = 360 / n;
      lblName.textContent = `n = ${n} · ${NM[n] || ''}`;
      lblF.textContent = `(n − 2) × 180° = ${sum}° · ${L.eachInterior || 'មុំក្នុងនីមួយៗ'} = ${fmtDeg(each)}`;
      if (hooks.onUpdate) {
        hooks.onUpdate({
          n: String(n), name: NM[n] || '', tri: String(n - 2), sum: `${n - 2} × 180° = ${sum}°`,
          each: `${sum}° ÷ ${n} = ${fmtDeg(each)}`, ext: `360° ÷ ${n} = ${fmtDeg(ext)}`, extSum: `${n} × ${fmtDeg(ext)} = 360°`
        }, { n, sum, interior: each, exterior: ext });
      }
    }

    const bar = document.createElement('div');
    bar.className = 'fig-controls poly-controls';
    const mk = (txt, cls) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; if (cls) b.className = cls; bar.appendChild(b); return b; };
    const bMinus = mk('−', 'btn-n btn-minus'); bMinus.setAttribute('aria-label', L.minus || 'fewer sides');
    const nOut = document.createElement('span'); nOut.className = 'n-readout'; nOut.setAttribute('aria-live', 'polite'); bar.appendChild(nOut);
    const bPlus = mk('+', 'btn-n btn-plus'); bPlus.setAttribute('aria-label', L.plus || 'more sides');
    const range = document.createElement('input');
    range.type = 'range'; range.min = RP.MIN; range.max = RP.MAX; range.step = 1; range.value = n;
    range.className = 'n-range'; range.setAttribute('aria-label', L.sliderAria || 'number of sides');
    bar.appendChild(range);
    const bTri = mk('', 'btn-tri'), bExt = mk('', 'btn-ext'), bReset = mk(L.reset || 'Reset', 'btn-reset');
    function setN(v) { n = clamp(v, RP.MIN, RP.MAX); sync(); update(); }
    function sync() {
      nOut.textContent = `n = ${n}`; range.value = n;
      bMinus.disabled = n <= RP.MIN; bPlus.disabled = n >= RP.MAX;
      bTri.textContent = showTri ? (L.triOff || 'Clear triangulation') : (L.triOn || 'Triangulate from one vertex');
      bExt.textContent = showExt ? (L.extHide || 'Hide exterior angles') : (L.extShow || 'Show exterior angles');
      bTri.setAttribute('aria-pressed', String(showTri)); bExt.setAttribute('aria-pressed', String(showExt));
    }
    bMinus.addEventListener('click', () => setN(n - 1));
    bPlus.addEventListener('click', () => setN(n + 1));
    range.addEventListener('input', () => setN(+range.value));
    bTri.addEventListener('click', () => { showTri = !showTri; sync(); update(); });
    bExt.addEventListener('click', () => { showExt = !showExt; sync(); update(); });
    bReset.addEventListener('click', () => { n = RP.INIT; showTri = false; showExt = true; sync(); update(); });
    sync();
    container.append(svg, bar);
    update();
  }

  /* ---------- ចុះឈ្មោះ ---------- */
  Construct2D.register('quad-types', mountQuadTypes);
  Construct2D.register('regular-polygon', mountRegularPolygon);

  GeoLab.extendI18n('km', {
    figAria: {
      'quad-types': 'ចតុកោណពិសេស ABCD៖ អូសកំពូល',
      'regular-polygon': 'ពហុកោណនិយ័តដែលមាន n ជ្រុង'
    },
    figToggle: {
      'quad-types': {
        shapes: { square: 'ការ៉េ', rectangle: 'ចតុកោណកែង', parallelogram: 'ប្រលេឡូក្រាម', rhombus: 'ចតុកោណស្មើ (Rhombus)', trapezium: 'ចតុកោណព្នាយ (Trapezium)' },
        showDiag: 'បង្ហាញអង្កត់ទ្រូង', hideDiag: 'លាក់អង្កត់ទ្រូង', bisect: 'កាត់ត្រង់ចំណុចកណ្តាលគ្នា'
      },
      'regular-polygon': {
        names: { 3: 'ត្រីកោណសម័ង្ស', 4: 'ការ៉េ', 5: 'បញ្ចកោណ', 6: 'ឆកោណ', 7: 'សត្តកោណ', 8: 'អដ្ឋកោណ', 9: 'នវកោណ', 10: 'ទសកោណ' },
        minus: 'កាត់បន្ថយចំនួនជ្រុង', plus: 'បន្ថែមចំនួនជ្រុង', sliderAria: 'ចំនួនជ្រុង n (3 ដល់ 10)',
        triOn: 'បែងចែកជាត្រីកោណពីកំពូលមួយ', triOff: 'លុបការបែងចែក',
        extHide: 'លាក់មុំក្រៅ', extShow: 'បង្ហាញមុំក្រៅ'
      }
    }
  });

  /* ---------- មេរៀន ---------- */
  GeoLab.registerLesson({
    id: 'quad-types', section: '2d', category: 'polygons', grade: { from: 7, to: 8 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ជ្រើស «ចតុកោណស្មើ» ហើយបើក «បង្ហាញអង្កត់ទ្រូង» ដើម្បីសង្កេតមុំប្រសព្វ $90^{\\circ}$' }, test: (r) => r.mode === 'rhombus' && r.showDiag && r.diagPerp },
      { text: { km: 'ជ្រើស «ចតុកោណកែង» ហើយទាញចំណុច B ឱ្យជ្រុងទាំង ៤ ស្មើគ្នា ក្លាយជាការ៉េ' }, test: (r) => r.mode === 'rectangle' && r.allSidesEqual },
      { text: { km: 'ជ្រើស «ប្រលេឡូក្រាម» ហើយទាញកំពូលឱ្យអង្កត់ទ្រូងស្មើគ្នា (ក្លាយជាចតុកោណកែង)' }, test: (r) => r.mode === 'parallelogram' && r.equalDiag }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ជ្រើសរូប ហើយទាញចំណុចកំពូលពណ៌ខៀវលើរូប (រូបរក្សាលក្ខណៈរបស់វាជានិច្ច)',
        rows: [
          { key: 'shape', label: 'រូប' },
          { key: 'sAB', label: 'AB', unit: ' ឯកតា' }, { key: 'sBC', label: 'BC', unit: ' ឯកតា' }, { key: 'sCD', label: 'CD', unit: ' ឯកតា' }, { key: 'sDA', label: 'DA', unit: ' ឯកតា' },
          { key: 'angA', label: '$\\angle A$', unit: '°' }, { key: 'angB', label: '$\\angle B$', unit: '°' }, { key: 'angC', label: '$\\angle C$', unit: '°' }, { key: 'angD', label: '$\\angle D$', unit: '°' },
          { key: 'sumAng', label: '$\\angle A + \\angle B + \\angle C + \\angle D$', unit: '°' },
          { key: 'dAC', label: 'អង្កត់ទ្រូង AC', unit: ' ឯកតា' }, { key: 'dBD', label: 'អង្កត់ទ្រូង BD', unit: ' ឯកតា' },
          { key: 'diagAng', label: 'មុំប្រសព្វអង្កត់ទ្រូង', unit: '°' },
          { key: 'sideInfo', label: 'ជ្រុងស្មើ/ស្រប' }, { key: 'diagInfo', label: 'អង្កត់ទ្រូង' }
        ],
        notes: ['ផលបូកមុំក្នុងនៃចតុកោណណាមួយស្មើ $360^{\\circ}$ ជានិច្ច']
      }
    },
    text: {
      km: {
        title: 'ចតុកោណពិសេសទាំង ៥ និងអង្កត់ទ្រូង',
        intro: 'ចតុកោណមានជ្រុង ៤ មុំ ៤ និងអង្កត់ទ្រូង ២។ ចូរប្តូររវាងរូបទាំង ៥ ទាញកំពូល ហើយបើកអង្កត់ទ្រូង ដើម្បីប្រៀបធៀបលក្ខណៈរបស់ពួកវា។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'ជ្រើសរូបមួយ ហើយទាញចំណុចកំពូល។ រូបប្តូរទំហំ ឬទ្រេត ប៉ុន្តែរក្សាលក្ខណៈរបស់វា។',
          'សង្កេតសញ្ញាជ្រុងស្មើ (ឆូត) និងជ្រុងស្រប (ព្រួញ) ព្រមទាំងសញ្ញាមុំកែង។',
          'បើកអង្កត់ទ្រូង AC, BD ហើយប្រៀបធៀបប្រវែង និងមុំប្រសព្វ។ ផលបូកមុំទាំង ៤ ស្មើ $360^{\\circ}$។'
        ],
        property: 'លក្ខណៈ៖ ផលបូកមុំក្នុងនៃចតុកោណណាមួយស្មើ $360^{\\circ}$។ ការ៉េមានលក្ខណៈទាំងចតុកោណកែង និងចតុកោណស្មើ។',
        facts: [
          ['ការ៉េ', 'ជ្រុង ៤ ស្មើ មុំ ៤ កែង · អង្កត់ទ្រូងស្មើ កែងគ្នា កាត់ត្រង់ចំណុចកណ្តាល'],
          ['ចតុកោណកែង', 'មុំ ៤ កែង ជ្រុងទល់មុខគ្នាស្មើ · អង្កត់ទ្រូងស្មើ កាត់ត្រង់ចំណុចកណ្តាល'],
          ['ប្រលេឡូក្រាម', 'ជ្រុងទល់មុខគ្នាស្រប និងស្មើ · អង្កត់ទ្រូងកាត់ត្រង់ចំណុចកណ្តាលគ្នា'],
          ['ចតុកោណស្មើ', 'ជ្រុង ៤ ស្មើ · អង្កត់ទ្រូងកែងគ្នា កាត់ត្រង់ចំណុចកណ្តាល'],
          ['ចតុកោណព្នាយ', 'មានជ្រុងស្របតែមួយគូ (គូបាត)']
        ],
        summary: [
          'ការ៉េ ⊂ ចតុកោណកែង ⊂ ប្រលេឡូក្រាម ហើយការ៉េ ⊂ ចតុកោណស្មើ ⊂ ប្រលេឡូក្រាម។',
          'អង្កត់ទ្រូងស្មើគ្នា ⇒ ប្រលេឡូក្រាមនោះជាចតុកោណកែង។',
          'អង្កត់ទ្រូងកែងគ្នា ⇒ ប្រលេឡូក្រាមនោះជាចតុកោណស្មើ។'
        ],
        realLife: 'ទ្វារ បង្អួច និងអេក្រង់ទូរស័ព្ទជាចតុកោណកែង ក្រឡាក្នុងក្តារអុកជាការ៉េ ហើយស្ពានលើកមួយចំនួនប្រើរាងប្រលេឡូក្រាម ព្រោះវាបត់បែនបាន។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'regular-polygon', section: '2d', category: 'polygons', grade: { from: 8, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ស្វែងរកពហុកោណនិយ័តដែលមានមុំក្នុងនីមួយៗស្មើ $120^{\\circ}$' }, test: (r) => Math.abs(r.interior - 120) < 1e-9 },
      { text: { km: 'ស្វែងរកពហុកោណនិយ័តដែលមានផលបូកមុំក្នុង $1080^{\\circ}$' }, test: (r) => r.sum === 1080 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមចំនួនជ្រុង n',
        hint: 'ប្រើប៊ូតុង − / + ឬស្លាយឌើរ ដើម្បីប្តូរ n ពី 3 ដល់ 10',
        rows: [
          { key: 'n', label: 'ចំនួនជ្រុង n' }, { key: 'name', label: 'ឈ្មោះ' }, { key: 'tri', label: 'ចំនួនត្រីកោណ $n - 2$' },
          { key: 'sum', label: 'ផលបូកមុំក្នុង' }, { key: 'each', label: 'មុំក្នុងនីមួយៗ' },
          { key: 'ext', label: 'មុំក្រៅនីមួយៗ' }, { key: 'extSum', label: 'ផលបូកមុំក្រៅ' }
        ],
        notes: ['ផលបូកមុំក្រៅ = $360^{\\circ}$ ជានិច្ច មិនថា n ប៉ុន្មានទេ']
      }
    },
    text: {
      km: {
        title: 'ពហុកោណនិយ័ត និងផលបូកមុំក្នុង',
        intro: 'ពហុកោណនិយ័តមានជ្រុងស្មើគ្នាទាំងអស់ និងមុំស្មើគ្នាទាំងអស់។ ចូរប្តូរចំនួនជ្រុង n ហើយបែងចែកវាជាត្រីកោណ ដើម្បីរកផលបូកមុំក្នុង។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'ប្តូរ n ពី 3 ដល់ 10 ហើយអានឈ្មោះពហុកោណ។',
          'ចុច «បែងចែកជាត្រីកោណពីកំពូលមួយ» រួចរាប់ត្រីកោណ៖ តែងតែមាន $n - 2$។',
          'ផលបូកមុំក្នុង = $(n - 2) \\times 180^{\\circ}$ ហើយមុំក្រៅនីមួយៗ = $\\frac{360^{\\circ}}{n}$។ សង្កេតមុំក្រៅ (ពណ៌ទឹកក្រូច)។'
        ],
        property: 'លក្ខណៈ៖ ផលបូកមុំក្នុង = $(n - 2) \\times 180^{\\circ}$ និងផលបូកមុំក្រៅ = $360^{\\circ}$ ជានិច្ច។',
        facts: [
          ['ចំនួនត្រីកោណ', '$n - 2$'],
          ['ផលបូកមុំក្នុង', '$(n - 2) \\times 180^{\\circ}$'],
          ['មុំក្នុងនីមួយៗ', '$(n - 2) \\times \\frac{180^{\\circ}}{n}$'],
          ['មុំក្រៅនីមួយៗ', '$\\frac{360^{\\circ}}{n}$'],
          ['ផលបូកមុំក្រៅ', '$360^{\\circ}$']
        ],
        summary: [
          'ឆកោណ $(n = 6)$៖ ផលបូកមុំក្នុង = $4 \\times 180^{\\circ} = 720^{\\circ}$ ហើយមុំក្នុងនីមួយៗ = $120^{\\circ}$។',
          'អដ្ឋកោណ $(n = 8)$៖ ផលបូកមុំក្នុង = $6 \\times 180^{\\circ} = 1080^{\\circ}$ ហើយមុំក្នុងនីមួយៗ = $135^{\\circ}$។',
          'មុំក្នុង + មុំក្រៅ = $180^{\\circ}$ ត្រង់កំពូលនីមួយៗ។'
        ],
        realLife: 'សម្បុកឃ្មុំមានរាងឆកោណ ព្រោះរៀបគ្នាជិតស្និទ្ធដោយគ្មានចន្លោះ ហើយផ្លាកសញ្ញាចរាចរណ៍ «ឈប់» មានរាងអដ្ឋកោណ។'
      }
    }
  });

  /* ---------- English (EN) ---------- */
  GeoLab.extendI18n('en', {
    figAria: {
      'quad-types': 'Special quadrilateral ABCD: drag the vertices',
      'regular-polygon': 'Regular polygon with n sides'
    },
    figToggle: {
      'quad-types': {
        shapes: { square: 'Square', rectangle: 'Rectangle', parallelogram: 'Parallelogram', rhombus: 'Rhombus', trapezium: 'Trapezium' },
        showDiag: 'Show diagonals', hideDiag: 'Hide diagonals', bisect: 'bisect each other',
        eachInterior: 'each interior angle'
      },
      'regular-polygon': {
        names: { 3: 'Equilateral triangle', 4: 'Square', 5: 'Pentagon', 6: 'Hexagon', 7: 'Heptagon', 8: 'Octagon', 9: 'Nonagon', 10: 'Decagon' },
        minus: 'Fewer sides', plus: 'More sides', sliderAria: 'Number of sides n (3 to 10)',
        triOn: 'Divide into triangles from one vertex', triOff: 'Clear the division',
        extHide: 'Hide exterior angles', extShow: 'Show exterior angles',
        eachInterior: 'each interior angle'
      }
    }
  });

  GeoLab.extendLesson('en', 'quad-types', {
    challenges: [
      'Choose “Rhombus” and turn on “Show diagonals” to observe the $90^{\\circ}$ angle between the diagonals',
      'Choose “Rectangle” and drag point B until all 4 sides are equal, making a square',
      'Choose “Parallelogram” and drag the vertices until the diagonals are equal (making a rectangle)'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Choose a shape and drag the blue vertex points on the figure (the shape always keeps its properties)',
      rows: [
        { key: 'shape', label: 'Shape' },
        { key: 'sAB', label: 'AB', unit: ' units' }, { key: 'sBC', label: 'BC', unit: ' units' }, { key: 'sCD', label: 'CD', unit: ' units' }, { key: 'sDA', label: 'DA', unit: ' units' },
        { key: 'angA', label: '$\\angle A$', unit: '°' }, { key: 'angB', label: '$\\angle B$', unit: '°' }, { key: 'angC', label: '$\\angle C$', unit: '°' }, { key: 'angD', label: '$\\angle D$', unit: '°' },
        { key: 'sumAng', label: '$\\angle A + \\angle B + \\angle C + \\angle D$', unit: '°' },
        { key: 'dAC', label: 'Diagonal AC', unit: ' units' }, { key: 'dBD', label: 'Diagonal BD', unit: ' units' },
        { key: 'diagAng', label: 'Angle between diagonals', unit: '°' },
        { key: 'sideInfo', label: 'Equal / parallel sides' }, { key: 'diagInfo', label: 'Diagonals' }
      ],
      notes: ['The interior angles of any quadrilateral always add up to $360^{\\circ}$']
    },
    text: {
      title: 'The five special quadrilaterals and their diagonals',
      intro: 'A quadrilateral has 4 sides, 4 angles and 2 diagonals. Switch between the five shapes, drag the vertices and turn on the diagonals to compare their properties.',
      stepsTitle: 'How to observe',
      steps: [
        'Choose a shape and drag a vertex. The shape changes size or tilt but keeps its properties.',
        'Look at the equal-side marks (ticks), the parallel-side marks (arrows) and the right-angle marks.',
        'Turn on the diagonals AC and BD and compare their lengths and the angle between them. The four angles add up to $360^{\\circ}$.'
      ],
      property: 'Property: the interior angles of any quadrilateral add up to $360^{\\circ}$. A square is both a rectangle and a rhombus.',
      facts: [
        ['Square', '4 equal sides, 4 right angles · diagonals equal, perpendicular, bisecting each other'],
        ['Rectangle', '4 right angles, opposite sides equal · diagonals equal, bisecting each other'],
        ['Parallelogram', 'opposite sides parallel and equal · diagonals bisect each other'],
        ['Rhombus', '4 equal sides · diagonals perpendicular, bisecting each other'],
        ['Trapezium', 'exactly one pair of parallel sides (the bases)']
      ],
      summary: [
        'Square ⊂ rectangle ⊂ parallelogram, and square ⊂ rhombus ⊂ parallelogram.',
        'Equal diagonals ⇒ the parallelogram is a rectangle.',
        'Perpendicular diagonals ⇒ the parallelogram is a rhombus.'
      ],
      realLife: 'Doors, windows and phone screens are rectangles, the squares of a chessboard are squares, and some lifting bridges use a parallelogram frame because it can flex.'
    }
  });

  GeoLab.extendLesson('en', 'regular-polygon', {
    challenges: [
      'Find the regular polygon whose interior angles are each $120^{\\circ}$',
      'Find the regular polygon whose interior angles add up to $1080^{\\circ}$'
    ],
    live: {
      heading: 'Values change with the number of sides n',
      hint: 'Use the − / + buttons or the slider to change n from 3 to 10',
      rows: [
        { key: 'n', label: 'Number of sides n' }, { key: 'name', label: 'Name' }, { key: 'tri', label: 'Number of triangles $n - 2$' },
        { key: 'sum', label: 'Sum of interior angles' }, { key: 'each', label: 'Each interior angle' },
        { key: 'ext', label: 'Each exterior angle' }, { key: 'extSum', label: 'Sum of exterior angles' }
      ],
      notes: ['The sum of the exterior angles is always $360^{\\circ}$, whatever n is']
    },
    text: {
      title: 'Regular polygons and the sum of interior angles',
      intro: 'A regular polygon has all sides equal and all angles equal. Change the number of sides n and divide the polygon into triangles to find the sum of the interior angles.',
      stepsTitle: 'How to observe',
      steps: [
        'Change n from 3 to 10 and read the name of the polygon.',
        'Press “Divide into triangles from one vertex” and count the triangles: there are always $n - 2$.',
        'The sum of the interior angles = $(n - 2) \\times 180^{\\circ}$ and each exterior angle = $\\frac{360^{\\circ}}{n}$. Look at the exterior angles (orange).'
      ],
      property: 'Property: the sum of the interior angles = $(n - 2) \\times 180^{\\circ}$ and the sum of the exterior angles = $360^{\\circ}$ always.',
      facts: [
        ['Number of triangles', '$n - 2$'],
        ['Sum of interior angles', '$(n - 2) \\times 180^{\\circ}$'],
        ['Each interior angle', '$(n - 2) \\times \\frac{180^{\\circ}}{n}$'],
        ['Each exterior angle', '$\\frac{360^{\\circ}}{n}$'],
        ['Sum of exterior angles', '$360^{\\circ}$']
      ],
      summary: [
        'Hexagon $(n = 6)$: sum of interior angles = $4 \\times 180^{\\circ} = 720^{\\circ}$ and each interior angle = $120^{\\circ}$.',
        'Octagon $(n = 8)$: sum of interior angles = $6 \\times 180^{\\circ} = 1080^{\\circ}$ and each interior angle = $135^{\\circ}$.',
        'Interior angle + exterior angle = $180^{\\circ}$ at every vertex.'
      ],
      realLife: 'A honeycomb is made of hexagons because they fit together with no gaps, and a “STOP” traffic sign is an octagon.'
    }
  });
})();
