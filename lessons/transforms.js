/* មេរៀនក្រុម «បំលែងធរណីមាត្រ»: ឆ្លុះ រំកិល បង្វិល (core) + មុំទិសដៅ Bearings (extension)
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, drawGrid, attachDrag, makeHandle, unitVec } = Construct2D.helpers;
  const D = Math.PI / 180;
  const UN = 25;
  const f1 = (x) => x.toFixed(1);
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); };
  const setPt = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  const place = (lbl, x, y) => { lbl.setAttribute('x', x); lbl.setAttribute('y', y + 5); };
  const khText = (str, attrs, parent) => { const t = text(str, Object.assign({ 'font-style': 'normal' }, attrs), parent); t.style.fontFamily = 'var(--font-body)'; return t; };
  const angleAt = (p, q, r) => {
    const a = dist(q, r), b = dist(p, r), c = dist(p, q);
    return Math.acos(clamp((b * b + c * c - a * a) / (2 * b * c), -1, 1)) / D;
  };
  const arrowHead = (tip, dir, size, parent, color) => {
    const n = { x: -dir.y, y: dir.x };
    return el('polygon', { points: `${tip.x},${tip.y} ${tip.x - dir.x * size + n.x * size * 0.45},${tip.y - dir.y * size + n.y * size * 0.45} ${tip.x - dir.x * size - n.x * size * 0.45},${tip.y - dir.y * size - n.y * size * 0.45}`, fill: color }, parent);
  };

  /* =====================================================================
     មេរៀនទី ១: បំលែងធរណីមាត្រ (geo-transforms)
     ===================================================================== */
  const GT = {
    O: { x: 200, y: 150 }, V: { x: 100, y: -50 },           // វ៉ិចទ័រ v = (4, 2) ឯកតា
    INIT: { A: { x: 60, y: 200 }, B: { x: 150, y: 230 }, C: { x: 90, y: 110 } },
    ROTS: [90, 180, 270], MODES: ['reflect', 'translate', 'rotate']
  };

  /** ផ្លាស់ប្តូរចំណុច p តាមរបៀប (មុខងារសុទ្ធ) */
  function transformPoint(mode, rot, p) {
    const O = GT.O;
    if (mode === 'reflect') return { x: 2 * O.x - p.x, y: p.y };
    if (mode === 'translate') return { x: p.x + GT.V.x, y: p.y + GT.V.y };
    const t = rot * D, dx = p.x - O.x, dy = p.y - O.y;       // បង្វិលច្រាសទ្រនិចនាឡិកា (y ចុះក្រោម)
    return { x: O.x + dx * Math.cos(t) + dy * Math.sin(t), y: O.y - dx * Math.sin(t) + dy * Math.cos(t) };
  }
  const coord = (p) => {
    const fx = (x) => { const v = Math.round(x * 10) / 10; return Object.is(v, -0) ? '0' : String(v); };
    return `(${fx((p.x - GT.O.x) / UN)}, ${fx((GT.O.y - p.y) / UN)})`;
  };

  function mountGeoTransforms(container, hooks) {
    const L = hooks.labels || {}, MN = L.modes || {};
    const P = { A: { ...GT.INIT.A }, B: { ...GT.INIT.B }, C: { ...GT.INIT.C } };
    let mode = 'reflect', rot = 90;
    const O = GT.O;
    const valid = (q) => {
      if (dist(q.A, q.B) < 25 || dist(q.B, q.C) < 25 || dist(q.C, q.A) < 25) return false;
      return Math.min(angleAt(q.A, q.B, q.C), angleAt(q.B, q.C, q.A), angleAt(q.C, q.A, q.B)) >= 8;
    };

    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria || 'geometric transformations' });
    svg.style.touchAction = 'none';
    drawGrid(svg);
    el('line', { x1: 0, y1: O.y, x2: W, y2: O.y, stroke: '#9ca3af', 'stroke-width': 1.5 }, svg);
    el('line', { x1: O.x, y1: 0, x2: O.x, y2: HT, stroke: '#9ca3af', 'stroke-width': 1.5 }, svg);
    text('x', { x: W - 12, y: O.y - 6, 'font-size': 13, fill: '#6b7280' }, svg);
    text('y', { x: O.x + 12, y: 14, 'font-size': 13, fill: '#6b7280' }, svg);
    text('O', { x: O.x - 12, y: O.y + 16, 'font-size': 13, fill: '#6b7280' }, svg);
    const axis = el('line', { x1: O.x, y1: 0, x2: O.x, y2: HT, stroke: '#f59e0b', 'stroke-width': 3, 'data-kind': 'mirror-axis' }, svg);
    const conn = [0, 1, 2].map(() => el('line', { stroke: '#9ca3af', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, svg));
    const arcs = [0, 1, 2].map(() => el('path', { fill: 'none', stroke: '#d97706', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, svg));
    const rayA = el('line', { stroke: '#2563eb', 'stroke-width': 1.5, 'stroke-dasharray': '2 3' }, svg);
    const rayA2 = el('line', { stroke: '#059669', 'stroke-width': 1.5, 'stroke-dasharray': '2 3' }, svg);
    const gVec = el('g', { 'data-kind': 'vector' }, svg);
    const vLine = el('line', { stroke: '#7c3aed', 'stroke-width': 3, 'stroke-linecap': 'round' }, gVec);
    const vHead = arrowHead({ x: 140, y: 220 }, { x: 1, y: 0 }, 11, gVec, '#7c3aed');
    const vLbl = khText('v = (4, 2)', { fill: '#7c3aed', 'font-size': 14, 'font-weight': 700 }, gVec);
    const orig = el('polygon', { fill: 'rgba(37,99,235,.15)', stroke: '#2563eb', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    const img = el('polygon', { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    const mover = el('polygon', { fill: 'rgba(245,158,11,.3)', stroke: '#d97706', 'stroke-width': 3, 'stroke-linejoin': 'round', 'data-kind': 'mover' }, svg);
    mover.style.display = 'none';
    const lbl = {}, lbl2 = {};
    ['A', 'B', 'C'].forEach((n) => { lbl[n] = text(n, { fill: '#1d4ed8' }, svg); lbl2[n] = text(n + '′', { fill: '#047857' }, svg); });
    const handles = { A: makeHandle(svg, 'A'), B: makeHandle(svg, 'B'), C: makeHandle(svg, 'C') };

    function update() {
      const Q = {};
      ['A', 'B', 'C'].forEach((n) => { Q[n] = transformPoint(mode, rot, P[n]); });
      orig.setAttribute('points', `${P.A.x},${P.A.y} ${P.B.x},${P.B.y} ${P.C.x},${P.C.y}`);
      img.setAttribute('points', `${Q.A.x},${Q.A.y} ${Q.B.x},${Q.B.y} ${Q.C.x},${Q.C.y}`);
      axis.style.display = mode === 'reflect' ? '' : 'none';
      gVec.style.display = mode === 'translate' ? '' : 'none';
      [rayA, rayA2].forEach((r) => { r.style.display = mode === 'rotate' ? '' : 'none'; });
      ['A', 'B', 'C'].forEach((n, i) => {
        conn[i].style.display = mode === 'rotate' ? 'none' : '';
        arcs[i].style.display = mode === 'rotate' ? '' : 'none';
        setLine(conn[i], P[n], Q[n]);
        const r = dist(O, P[n]);
        arcs[i].setAttribute('d', `M ${P[n].x} ${P[n].y} A ${r} ${r} 0 ${rot > 180 ? 1 : 0} 0 ${Q[n].x} ${Q[n].y}`);   // ច្រាសទ្រនិចនាឡិកា
      });
      setLine(rayA, O, P.A); setLine(rayA2, O, Q.A);
      const G = { x: (P.A.x + P.B.x + P.C.x) / 3, y: (P.A.y + P.B.y + P.C.y) / 3 }, G2 = transformPoint(mode, rot, G);
      ['A', 'B', 'C'].forEach((n) => {
        const u = unitVec(G, P[n]), u2 = unitVec(G2, Q[n]);
        place(lbl[n], P[n].x + u.x * 20, P[n].y + u.y * 20); place(lbl2[n], Q[n].x + u2.x * 22, Q[n].y + u2.y * 22);
        setPt(handles[n], P[n]);
      });
      const vs = { x: 40, y: 262 }, ve = { x: vs.x + GT.V.x * 0.8, y: vs.y + GT.V.y * 0.8 }, vd = unitVec(vs, ve);
      setLine(vLine, vs, { x: ve.x - vd.x * 8, y: ve.y - vd.y * 8 });
      vHead.setAttribute('points', (() => { const n = { x: -vd.y, y: vd.x }; return `${ve.x},${ve.y} ${ve.x - vd.x * 11 + n.x * 5},${ve.y - vd.y * 11 + n.y * 5} ${ve.x - vd.x * 11 - n.x * 5},${ve.y - vd.y * 11 - n.y * 5}`; })());
      place(vLbl, vs.x + 6, vs.y - 26);

      if (hooks.onUpdate) {
        const so = [dist(P.A, P.B), dist(P.B, P.C), dist(P.C, P.A)], si = [dist(Q.A, Q.B), dist(Q.B, Q.C), dist(Q.C, Q.A)];
        const iso = so.every((x, i) => Math.abs(x - si[i]) < 1e-6);
        const row = (a, b) => `${f1(a / UN)} → ${f1(b / UN)}`;
        hooks.onUpdate({
          mode: MN[mode] || mode,
          mA: `A${coord(P.A)} → A′${coord(Q.A)}`, mB: `B${coord(P.B)} → B′${coord(Q.B)}`, mC: `C${coord(P.C)} → C′${coord(Q.C)}`,
          sAB: row(so[0], si[0]), sBC: row(so[1], si[1]), sCA: row(so[2], si[2]),
          iso: iso ? (L.isoOk || '✓ ប្រវែងជ្រុងទាំង ៣ រក្សាដដែល (Isometry)') : '✗'
        }, { mode, rot, Ax: P.A.x, A: P.A, Aimg: Q.A, iso });
      }
    }

    /* ---------- ចលនាផ្ទាល់ (Play/Pause) ---------- */
    const DUR = 1400;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    let raf = 0, animT = 0, playing = false, last = 0, playBtn = null;
    /** ទីតាំងចំណុច p នៅប៉ារ៉ាម៉ែត្រ t∈[0,1] (មុខងារសុទ្ធ) */
    function pointAt(m, rt, p, t) {
      if (m === 'reflect') return { x: O.x + (p.x - O.x) * (1 - 2 * t), y: p.y };
      if (m === 'translate') return { x: p.x + t * GT.V.x, y: p.y + t * GT.V.y };
      return transformPoint('rotate', t * rt, p);
    }
    function frame() {
      const e = ease(animT), Q = {};
      ['A', 'B', 'C'].forEach((n) => { Q[n] = pointAt(mode, rot, P[n], e); });
      mover.setAttribute('points', `${Q.A.x},${Q.A.y} ${Q.B.x},${Q.B.y} ${Q.C.x},${Q.C.y}`);
      mover.style.display = '';
      if (mode === 'rotate') setLine(rayA2, O, Q.A);
    }
    function setPlayLabel() {
      if (!playBtn) return;
      playBtn.textContent = playing ? (L.pause || '⏸ Pause') : (L.play || '▶ Play');
      playBtn.setAttribute('aria-pressed', String(playing));
    }
    function stopAnim() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0; playing = false; animT = 0;
      mover.style.display = 'none';
      setPlayLabel();
    }
    function tick(now) {
      raf = 0;
      if (!playing || !svg.isConnected) { stopAnim(); return; }
      animT = Math.min(1, animT + (now - last) / DUR); last = now;
      frame();
      if (animT >= 1) { stopAnim(); update(); return; }
      raf = requestAnimationFrame(tick);
    }
    function togglePlay() {
      if (playing) { cancelAnimationFrame(raf); raf = 0; playing = false; setPlayLabel(); return; }   // ផ្អាក (រក្សាទីតាំង)
      if (reduced()) { stopAnim(); update(); return; }                                                   // គោរព prefers-reduced-motion
      if (animT >= 1 || animT === 0) animT = 0;
      playing = true; last = performance.now(); setPlayLabel();
      frame(); raf = requestAnimationFrame(tick);
    }

    ['A', 'B', 'C'].forEach((key) => {
      attachDrag(svg, handles[key], (p) => {
        stopAnim();
        const q = { A: P.A, B: P.B, C: P.C }; q[key] = p;
        if (!valid(q)) return;
        P[key] = p; update();
      });
    });

    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const mBtns = GT.MODES.map((key) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.mode = key; b.textContent = MN[key] || key;
      b.addEventListener('click', () => { stopAnim(); mode = key; sync(); update(); });
      bar.appendChild(b); return b;
    });
    const rBtns = GT.ROTS.map((deg) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.rot = String(deg); b.className = 'btn-rot'; b.textContent = deg + '°';
      b.addEventListener('click', () => { stopAnim(); rot = deg; sync(); update(); });
      bar.appendChild(b); return b;
    });
    const reset = document.createElement('button');
    reset.type = 'button'; reset.className = 'btn-reset'; reset.textContent = L.reset || 'Reset';
    playBtn = document.createElement('button');
    playBtn.type = 'button'; playBtn.className = 'btn-play'; playBtn.dataset.play = '1';
    playBtn.addEventListener('click', togglePlay);
    setPlayLabel();
    bar.appendChild(playBtn);
    reset.addEventListener('click', () => { stopAnim(); ['A', 'B', 'C'].forEach((n) => { P[n] = { ...GT.INIT[n] }; }); mode = 'reflect'; rot = 90; sync(); update(); });
    bar.appendChild(reset);
    function sync() {
      mBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      rBtns.forEach((b) => { b.hidden = mode !== 'rotate'; b.setAttribute('aria-pressed', String(+b.dataset.rot === rot)); });
    }
    sync();
    container.append(svg, bar);
    update();
  }

  /* =====================================================================
     មេរៀនទី ២: មុំទិសដៅ (bearings) — extension
     ===================================================================== */
  const BR = { A: { x: 200, y: 150 }, RMIN: 40, RMAX: 100, INIT: { brg: 60, r: 90 } };
  const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

  /** មុំទិសដៅពី p ទៅ q (ដឺក្រេ ស្របតាមទ្រនិចនាឡិកាពីទិសខាងជើង) 0–359 ចំនួនគត់ — មុខងារសុទ្ធ */
  function bearing(p, q) {
    let b = Math.atan2(q.x - p.x, -(q.y - p.y)) / D;
    b = Math.round(((b % 360) + 360) % 360);
    return b % 360;
  }
  const pad3 = (n) => String(n).padStart(3, '0') + '°';

  function mountBearings(container, hooks) {
    const L = hooks.labels || {}, DN = L.dirs || {};
    const A = BR.A;
    let S = { ...BR.INIT };
    const at = (b, r, o) => ({ x: o.x + r * Math.sin(b * D), y: o.y - r * Math.cos(b * D) });

    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria || 'bearings' });
    svg.style.touchAction = 'none';
    drawGrid(svg);
    el('line', { x1: A.x - 120, y1: A.y, x2: A.x + 120, y2: A.y, stroke: '#d1d5db', 'stroke-dasharray': '4 4' }, svg);
    const seg = el('line', { stroke: '#1f2937', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    const northA = el('line', { stroke: '#059669', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    const headA = arrowHead({ x: 0, y: 0 }, { x: 0, y: -1 }, 10, svg, '#059669');
    const northB = el('line', { stroke: '#059669', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    const headB = arrowHead({ x: 0, y: 0 }, { x: 0, y: -1 }, 10, svg, '#059669');
    const nA = text('N', { fill: '#059669', 'font-weight': 700, 'text-anchor': 'middle' }, svg);
    const nB = text('N', { fill: '#059669', 'font-weight': 700, 'text-anchor': 'middle' }, svg);
    const arcA = el('path', { fill: 'none', stroke: '#2563eb', 'stroke-width': 3 }, svg);
    const arcB = el('path', { fill: 'none', stroke: '#d97706', 'stroke-width': 3 }, svg);
    const tA = text('', { 'font-size': 14, 'font-style': 'normal', fill: '#2563eb', 'font-weight': 700 }, svg);
    const tB = text('', { 'font-size': 14, 'font-style': 'normal', fill: '#d97706', 'font-weight': 700 }, svg);
    el('circle', { cx: A.x, cy: A.y, r: 4.5, fill: '#1f2937' }, svg);
    const lA = text('A', {}, svg), lB = text('B', {}, svg);
    const hB = makeHandle(svg, 'B');

    function arrowN(o, line, head, lbl) {
      const base = { x: o.x, y: o.y }, tip = { x: o.x, y: o.y - 40 };
      setLine(line, base, { x: tip.x, y: tip.y + 6 });
      head.setAttribute('points', `${tip.x},${tip.y} ${tip.x - 4.5},${tip.y + 10} ${tip.x + 4.5},${tip.y + 10}`);
      lbl.setAttribute('x', tip.x); lbl.setAttribute('y', tip.y - 6);
    }
    function bearingArc(o, b, r, path, label) {
      path.style.display = label.style.display = b === 0 ? 'none' : '';
      if (b === 0) return;
      const s = { x: o.x, y: o.y - r }, e = at(b, r, o);
      path.setAttribute('d', `M ${s.x} ${s.y} A ${r} ${r} 0 ${b > 180 ? 1 : 0} 1 ${e.x} ${e.y}`);
      const m = at(b / 2, r + 20, o);
      label.setAttribute('x', m.x - 14); label.setAttribute('y', m.y + 5);
      label.textContent = pad3(b);
    }

    function update() {
      const Bp = at(S.brg, S.r, A), back = (S.brg + 180) % 360;
      setLine(seg, A, Bp);
      arrowN(A, northA, headA, nA); arrowN(Bp, northB, headB, nB);
      bearingArc(A, S.brg, 30, arcA, tA); bearingArc(Bp, back, 30, arcB, tB);
      const u = unitVec(A, Bp);
      place(lA, A.x - u.x * 20, A.y - u.y * 20 + 4); place(lB, Bp.x + u.x * 20, Bp.y + u.y * 20 + 4);
      setPt(hB, Bp);
      if (hooks.onUpdate) {
        const near = Math.round(S.brg / 45) % 8, exact = Math.abs(S.brg - near * 45) <= 2 || Math.abs(S.brg - 360 - near * 45) <= 2;
        hooks.onUpdate({
          brg: pad3(S.brg), back: pad3(back), dist: S.r / UN,
          dirName: exact ? (DN[DIRS[near]] || DIRS[near]) : '—',
          rule: `${pad3(S.brg)} ${S.brg < 180 ? '+' : '−'} 180° = ${pad3(back)}`
        }, { brg: S.brg, back, r: S.r });
      }
    }
    attachDrag(svg, hB, (p) => {
      if (dist(A, p) < 8) return;
      S = { brg: bearing(A, p), r: clamp(dist(A, p), BR.RMIN, BR.RMAX) };
      update();
    });
    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const reset = document.createElement('button');
    reset.type = 'button'; reset.className = 'btn-reset'; reset.textContent = L.reset || 'Reset';
    reset.addEventListener('click', () => { S = { ...BR.INIT }; update(); });
    bar.appendChild(reset);
    container.append(svg, bar);
    update();
  }

  /* ---------- ចុះឈ្មោះ ---------- */
  Construct2D.register('geo-transforms', mountGeoTransforms);
  Construct2D.register('bearings', mountBearings);

  GeoLab.extendI18n('km', {
    figAria: {
      'geo-transforms': 'ត្រីកោណ ABC (ខៀវ) និងរូបភាព A′B′C′ (បៃតង) ក្រោមការបំលែងធរណីមាត្រ',
      'bearings': 'មុំទិសដៅពីចំណុច A ទៅ B៖ អូស B ជុំវិញ A'
    },
    figToggle: {
      'geo-transforms': { modes: { reflect: 'ឆ្លុះធៀបអ័ក្ស y', translate: 'រំកិលតាមវ៉ិចទ័រ v', rotate: 'បង្វិលជុំវិញផ្ចិត O' }, play: '▶ លេងចលនា', pause: '⏸ ផ្អាក' },
      'bearings': {
        dirs: { N: 'ទិសខាងជើង', NE: 'ឦសាន', E: 'ទិសខាងកើត', SE: 'អាគ្នេយ៍', S: 'ទិសខាងត្បូង', SW: 'និរតី', W: 'ទិសខាងលិច', NW: 'ពាយ័ព្យ' }
      }
    }
  });

  /* ---------- មេរៀន ---------- */
  GeoLab.registerLesson({
    id: 'geo-transforms', section: '2d', category: 'transformations', grade: { from: 7, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ប្តូរទៅ «បង្វិលជុំវិញផ្ចិត O» រួចជ្រើសមុំ $180^{\\circ}$' }, test: (r) => r.mode === 'rotate' && r.rot === 180 },
      { text: { km: 'ប្តូរទៅ «ឆ្លុះធៀបអ័ក្ស y» រួចអូស A ឱ្យប៉ះអ័ក្សឆ្លុះ ដើម្បីសង្កេត $A = A\'$' }, test: (r) => r.mode === 'reflect' && Math.abs(r.Ax - GT.O.x) <= 3 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញកំពូល A, B ឬ C នៃត្រីកោណខៀវ ហើយប្តូររបៀបបំលែងដោយប៊ូតុង',
        rows: [
          { key: 'mode', label: 'ការបំលែង' },
          { key: 'mA', label: 'ចំណុច A' }, { key: 'mB', label: 'ចំណុច B' }, { key: 'mC', label: 'ចំណុច C' },
          { key: 'sAB', label: '$AB \\to A\'B\'$' }, { key: 'sBC', label: '$BC \\to B\'C\'$' }, { key: 'sCA', label: '$CA \\to C\'A\'$' },
          { key: 'iso', label: 'ទំហំ' }
        ],
        notes: ['ការឆ្លុះ ការរំកិល និងការបង្វិល រក្សាប្រវែង និងមុំ (Isometry) ជានិច្ច']
      }
    },
    text: {
      km: {
        title: 'បំលែងធរណីមាត្រ (ឆ្លុះ រំកិល បង្វិល)',
        intro: 'ការបំលែងធរណីមាត្រ ផ្លាស់ប្តូរទីតាំងរូបមួយទៅរូបភាពថ្មី។ ការឆ្លុះ ការរំកិល និងការបង្វិល រក្សាទំហំ និងរាងរូប។ ចូរទាញកំពូល ហើយប្តូររបៀប។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀបឆ្លុះ៖ A′ ជារូបភាពនៃ A ធៀបអ័ក្ស $y\\ (x,\\ y) \\to (-x,\\ y)$ ហើយ AA′ កែងនឹងអ័ក្សឆ្លុះ។',
          'របៀបរំកិល៖ ចំណុចនីមួយៗរំកិលដោយវ៉ិចទ័រ $v = (4,\\ 2)$ ដូចគ្នា។',
          'របៀបបង្វិល៖ ជ្រើសមុំ $90^{\\circ},\\ 180^{\\circ}$ ឬ $270^{\\circ}$ ច្រាសទ្រនិចនាឡិកាជុំវិញ O ហើយប្រៀបធៀបប្រវែងជ្រុងដើម និងរូបភាព។'
        ],
        property: 'លក្ខណៈ៖ ការឆ្លុះ ការរំកិល និងការបង្វិល ជា Isometry គឺរក្សាប្រវែងជ្រុង និងរង្វាស់មុំ ដូច្នេះរូបភាពស្មើនឹងរូបដើម។',
        facts: [
          ['ឆ្លុះធៀបអ័ក្ស y', '$(x,\\ y) \\to (-x,\\ y)$'],
          ['រំកិលតាម $v = (a,\\ b)$', '$(x,\\ y) \\to (x + a,\\ y + b)$'],
          ['បង្វិល $90^{\\circ}$ (ច្រាសទ្រនិចនាឡិកា)', '$(x,\\ y) \\to (-y,\\ x)$'],
          ['បង្វិល $180^{\\circ}$', '$(x,\\ y) \\to (-x,\\ -y)$'],
          ['បង្វិល $270^{\\circ}$', '$(x,\\ y) \\to (y,\\ -x)$']
        ],
        summary: [
          'ចំណុចនៅលើអ័ក្សឆ្លុះ ស្មើនឹងរូបភាពរបស់វា $(A = A\')$។',
          'ចំណុចផ្ចិតបង្វិល O ស្ថិតនៅថេរ ហើយ $OA = OA\'$។',
          'ឧទាហរណ៍ ចំណុច (3, 2)៖ ឆ្លុះ → $(-3,\\ 2)$ · រំកិល $v = (4,\\ 2) \\to (7,\\ 4)$ · បង្វិល $180^{\\circ} \\to (-3,\\ -2)$។'
        ],
        realLife: 'កញ្ចក់ឆ្លុះរូបអ្នក (ឆ្លុះ) ជណ្តើរយន្ត (រំកិល) និងកង់ដែលវិល (បង្វិល) សុទ្ធតែជាការបំលែងធរណីមាត្រ។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'bearings', section: '2d', category: 'transformations', grade: { from: 8, to: 10 },
    track: 'extension', revealTheory: true,
    challenges: [
      { text: { km: 'ទាញ B ឱ្យបានទិសដៅ $090^{\\circ}$ (ទិសខាងកើត $\\pm 2^{\\circ}$)' }, test: (r) => Math.abs(r.brg - 90) <= 2 },
      { text: { km: 'ទាញ B ឱ្យបានទិសដៅ $225^{\\circ}$ (ទិសនិរតី $\\pm 2^{\\circ}$) ហើយសង្កេតទិសដៅត្រឡប់ $045^{\\circ}$' }, test: (r) => Math.abs(r.brg - 225) <= 2 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញ B ជុំវិញ A ហើយអានទិសដៅ (មុំតាមទ្រនិចនាឡិកាពីទិសខាងជើង)',
        rows: [
          { key: 'brg', label: 'ទិសដៅពី A ទៅ B' }, { key: 'back', label: 'ទិសដៅត្រឡប់ពី B ទៅ A' },
          { key: 'rule', label: 'ទំនាក់ទំនង' }, { key: 'dist', label: 'ចម្ងាយ AB', unit: ' ឯកតា' }, { key: 'dirName', label: 'ទិសសំខាន់' }
        ],
        notes: ['ទិសដៅត្រឡប់ = ទិសដៅដើម $\\pm 180^{\\circ}$ ជានិច្ច']
      }
    },
    text: {
      km: {
        title: 'មុំទិសដៅ (Bearings)',
        intro: 'មុំទិសដៅ ជាមុំវាស់តាមទ្រនិចនាឡិកាចាប់ពីទិសខាងជើង (N) រហូតដល់បន្ទាត់ទៅកាន់គោលដៅ ហើយសរសេរជាលេខ ៣ ខ្ទង់ ឧ. $045^{\\circ}$។ ចូរទាញ B ជុំវិញ A។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'ចាប់ទាញ B ជុំវិញ A ហើយអានទិសដៅពី A ទៅ B ដែលវាស់ពីព្រួញ N ត្រង់ A តាមទ្រនិចនាឡិកា។',
          'អានទិសដៅត្រឡប់ពី B ទៅ A ដែលវាស់ពីព្រួញ N ត្រង់ B។',
          'ប្រៀបធៀបទិសដៅពីរ៖ ផលខុសគ្នាស្មើ $180^{\\circ}$ ជានិច្ច។'
        ],
        property: 'លក្ខណៈ៖ ទិសដៅត្រឡប់ = ទិសដៅដើម + $180^{\\circ}$ (បើទិសដៅដើម $< 180^{\\circ}$) ឬ − $180^{\\circ}$ (បើទិសដៅដើម $\\ge 180^{\\circ}$)។',
        facts: [
          ['ជើង (N)', '$000^{\\circ}$'], ['កើត (E)', '$090^{\\circ}$'], ['ត្បូង (S)', '$180^{\\circ}$'], ['លិច (W)', '$270^{\\circ}$'],
          ['ឦសាន (NE)', '$045^{\\circ}$'], ['និរតី (SW)', '$225^{\\circ}$']
        ],
        summary: [
          'ទិសដៅវាស់តាមទ្រនិចនាឡិកាពីទិសខាងជើង ហើយសរសេរ ៣ ខ្ទង់ ($000^{\\circ}$ ដល់ $359^{\\circ}$)។',
          'ទិសដៅត្រឡប់ពី B ទៅ A = ទិសដៅពី A ទៅ $B \\pm 180^{\\circ}$។',
          'ឧទាហរណ៍ ទិសដៅពី A ទៅ $B = 045^{\\circ}$ នោះទិសដៅត្រឡប់ = $225^{\\circ}$។'
        ],
        realLife: 'ទូកនាវា យន្តហោះ និងអ្នកដើរព្រៃ ប្រើមុំទិសដៅពីត្រីវិស័យ ដើម្បីប្រាប់ទិសទៅកាន់គោលដៅ។'
      }
    }
  });

  /* ---------- English (EN) ---------- */
  GeoLab.extendI18n('en', {
    figAria: {
      'geo-transforms': 'Triangle ABC (blue) and its image A′B′C′ (green) under a geometric transformation',
      'bearings': 'Bearing from point A to B: drag B around A'
    },
    figToggle: {
      'geo-transforms': {
        modes: { reflect: 'Reflect in the y-axis', translate: 'Translate by vector v', rotate: 'Rotate about O' },
        play: '▶ Play animation', pause: '⏸ Pause',
        isoOk: '✓ All 3 side lengths are preserved (isometry)'
      },
      'bearings': {
        dirs: { N: 'North', NE: 'North-east', E: 'East', SE: 'South-east', S: 'South', SW: 'South-west', W: 'West', NW: 'North-west' }
      }
    }
  });

  GeoLab.extendLesson('en', 'geo-transforms', {
    challenges: [
      'Switch to “Rotate about O” and choose the angle $180^{\\circ}$',
      'Switch to “Reflect in the y-axis” and drag A onto the mirror line to observe $A = A\'$'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag vertex A, B or C of the blue triangle and change the transformation with the buttons',
      rows: [
        { key: 'mode', label: 'Transformation' },
        { key: 'mA', label: 'Point A' }, { key: 'mB', label: 'Point B' }, { key: 'mC', label: 'Point C' },
        { key: 'sAB', label: '$AB \\to A\'B\'$' }, { key: 'sBC', label: '$BC \\to B\'C\'$' }, { key: 'sCA', label: '$CA \\to C\'A\'$' },
        { key: 'iso', label: 'Size' }
      ],
      notes: ['Reflections, translations and rotations always preserve lengths and angles (isometries)']
    },
    text: {
      title: 'Geometric transformations (reflection, translation, rotation)',
      intro: 'A geometric transformation moves a figure to a new position called its image. Reflections, translations and rotations preserve the size and shape of the figure. Drag the vertices and change the mode.',
      stepsTitle: 'How to observe',
      steps: [
        'Reflection mode: A′ is the image of A in the y-axis $(x,\\ y) \\to (-x,\\ y)$, and AA′ is perpendicular to the mirror line.',
        'Translation mode: every point moves by the same vector $v = (4,\\ 2)$.',
        'Rotation mode: choose $90^{\\circ},\\ 180^{\\circ}$ or $270^{\\circ}$ anticlockwise about O and compare the side lengths of the original and the image.'
      ],
      property: 'Property: reflections, translations and rotations are isometries: they preserve side lengths and angle measures, so the image is congruent to the original.',
      facts: [
        ['Reflect in the y-axis', '$(x,\\ y) \\to (-x,\\ y)$'],
        ['Translate by $v = (a,\\ b)$', '$(x,\\ y) \\to (x + a,\\ y + b)$'],
        ['Rotate $90^{\\circ}$ (anticlockwise)', '$(x,\\ y) \\to (-y,\\ x)$'],
        ['Rotate $180^{\\circ}$', '$(x,\\ y) \\to (-x,\\ -y)$'],
        ['Rotate $270^{\\circ}$', '$(x,\\ y) \\to (y,\\ -x)$']
      ],
      summary: [
        'A point on the mirror line equals its image $(A = A\')$.',
        'The centre of rotation O stays fixed and $OA = OA\'$.',
        'Example the point (3, 2): reflection → $(-3,\\ 2)$ · translation by $v = (4,\\ 2) \\to (7,\\ 4)$ · rotation $180^{\\circ} \\to (-3,\\ -2)$.'
      ],
      realLife: 'The mirror image of yourself (reflection), an escalator (translation) and a turning wheel (rotation) are all geometric transformations.'
    }
  });

  GeoLab.extendLesson('en', 'bearings', {
    challenges: [
      'Drag B to obtain the bearing $090^{\\circ}$ (due East, $\\pm 2^{\\circ}$)',
      'Drag B to obtain the bearing $225^{\\circ}$ (South-west, $\\pm 2^{\\circ}$) and observe the back bearing $045^{\\circ}$'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag B around A and read the bearing (angle measured clockwise from North)',
      rows: [
        { key: 'brg', label: 'Bearing of B from A' }, { key: 'back', label: 'Back bearing of A from B' },
        { key: 'rule', label: 'Relationship' }, { key: 'dist', label: 'Distance AB', unit: ' units' }, { key: 'dirName', label: 'Main direction' }
      ],
      notes: ['The back bearing = the original bearing $\\pm 180^{\\circ}$ always']
    },
    text: {
      title: 'Bearings',
      intro: 'A bearing is an angle measured clockwise from North (N) to the line towards the destination, written with three digits, for example $045^{\\circ}$. Drag B around A.',
      stepsTitle: 'How to observe',
      steps: [
        'Drag B around A and read the bearing from A to B, measured clockwise from the N arrow at A.',
        'Read the back bearing from B to A, measured from the N arrow at B.',
        'Compare the two bearings: they always differ by $180^{\\circ}$.'
      ],
      property: 'Property: the back bearing = the original bearing + $180^{\\circ}$ (if the original bearing is $< 180^{\\circ}$) or − $180^{\\circ}$ (if it is $\\ge 180^{\\circ}$).',
      facts: [
        ['North (N)', '$000^{\\circ}$'], ['East (E)', '$090^{\\circ}$'], ['South (S)', '$180^{\\circ}$'], ['West (W)', '$270^{\\circ}$'],
        ['North-east (NE)', '$045^{\\circ}$'], ['South-west (SW)', '$225^{\\circ}$']
      ],
      summary: [
        'Bearings are measured clockwise from North and written with 3 digits ($000^{\\circ}$ to $359^{\\circ}$).',
        'The back bearing from B to A = the bearing from A to $B \\pm 180^{\\circ}$.',
        'Example: if the bearing from A to B is $045^{\\circ}$, the back bearing is $225^{\\circ}$.'
      ],
      realLife: 'Ships, aircraft and hikers use bearings from a compass to give the direction to their destination.'
    }
  });
})();
