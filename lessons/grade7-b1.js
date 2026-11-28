/* មេរៀនថ្នាក់ទី ៧ — Batch 1
   មេរៀនទី ១២៖ សញ្ញាណដំបូងនៃរូបធរណីមាត្រ (geo-basics-g7) — ៤ របៀប:
     ១) ចំណុច បន្ទាត់ កន្លះបន្ទាត់ អង្កត់ + ស្វ័យសត្យ ២
     ២) ចំណុចកណ្តាល និងប្រៀបធៀបអង្កត់
     ៣) ប្រមាណវិធីលើអង្កត់ (បូក ដក គុណ ចែក)
     ៤) ប្លង់ និងកន្លះប្លង់
   មេរៀនទី ១៦៖ បរិមាត្រ និងផ្ទៃក្រឡាពហុកោណ (perimeter-area-g7) — ៤ របៀប
   មេរៀនទី ១៧៖ រង្វង់ (circle-basics-g7) — ៤ របៀប
   មេរៀនទី ១៨៖ មាឌ និងផ្ទៃក្រឡានៃសូលីត (solids-basics-g7) — ៤ របៀប
   មេរៀនទី ១៩៖ ភាពឆ្លុះ (reflection-basics-g7) — ៤ របៀប (ចុងឯកសារ)
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers, View3D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, drawGrid, attachDrag, makeHandle, unitVec } = Construct2D.helpers;
  const UN = 25;                                           // 1 ឯកតា = 25 px
  const D = Math.PI / 180;
  const f1 = (x) => x.toFixed(1);
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const mid = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
  const round2 = (x) => Math.round(x * 100) / 100;
  const fm = (api, v) => (api.fmt ? api.fmt(f1(v)) : f1(v));
  const t2 = (x) => String(+x.toFixed(2));                         // ២ ខ្ទង់ ដោយលុបសូន្យចុង (7.5 → 7.5, 3.75 → 3.75)
  const fm2 = (api, v) => (api.fmt ? api.fmt(t2(v)) : t2(v));      // លេខក្នុងរូប (ខ្មែរ/អង់គ្លេស)

  /* ---------- មុខងារសុទ្ធ (សម្រាប់តេស្ត) ---------- */
  /** t > 0 ធំបំផុត ដែលចំណុច P + t·d នៅក្នុងស៊ុម [m, W−m] × [m, H−m] */
  function exitT(P, d, w, h, m) {
    const mg = m == null ? 8 : m, ww = w == null ? W : w, hh = h == null ? HT : h;
    const tx = d.x > 1e-12 ? (ww - mg - P.x) / d.x : (d.x < -1e-12 ? (mg - P.x) / d.x : Infinity);
    const ty = d.y > 1e-12 ? (hh - mg - P.y) / d.y : (d.y < -1e-12 ? (mg - P.y) / d.y : Infinity);
    return Math.max(0, Math.min(tx, ty));
  }
  /** ចំហៀងនៃចំណុច P ធៀបបន្ទាត់ XY: +1 = កន្លះប្លង់ (I) (ខាងលើ), −1 = (II) (ខាងក្រោម), 0 = លើបន្ទាត់ (|ចម្ងាយ| ≤ tol) */
  function sideOf(P, X, Y, tol) {
    const dx = Y.x - X.x, dy = Y.y - X.y, len = Math.hypot(dx, dy);
    const cr = dx * (P.y - X.y) - dy * (P.x - X.x);
    if (len < 1e-9 || Math.abs(cr) / len <= (tol == null ? 5 : tol)) return 0;
    return cr < 0 ? 1 : -1;
  }
  /** ប្រៀបធៀបប្រវែង (ជុំ ២ ខ្ទង់): 0 ស្មើ, 1 ធំជាង, −1 តូចជាង */
  function cmpLen(a, b) {
    const x = round2(a), y = round2(b);
    return Math.abs(x - y) < 0.005 ? 0 : (x > y ? 1 : -1);
  }
  const midpoint = mid;

  /* ---------- helper គូររូប ---------- */
  function newSvg(stage, aria, h) {
    const svg = el('svg', { viewBox: `0 0 ${W} ${h || HT}`, role: 'img', 'aria-label': aria || 'figure' });
    svg.style.touchAction = 'none';
    drawGrid(svg);
    stage.appendChild(svg);
    return svg;
  }
  const line = (svg, stroke, w, extra) => el('line', Object.assign({ stroke, 'stroke-width': w || 2.5, 'stroke-linecap': 'round' }, extra || {}), svg);
  const dot = (svg, fill, r) => el('circle', { r: r || 4, fill }, svg);
  const lbl = (svg, str, extra) => text(str, extra || {}, svg);
  const valText = (svg, color, size) => text('', { 'font-size': size || 13, 'font-style': 'normal', fill: color, 'font-weight': 700, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke' }, svg);
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); };
  const setPt = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  const place = (t, x, y) => { t.setAttribute('x', clamp(x, 12, W - 12)); t.setAttribute('y', y + 5); };
  const setPoly = (n, pts) => n.setAttribute('points', pts.map((p) => `${p.x},${p.y}`).join(' '));
  const vis = (n, on) => { n.style.display = on ? '' : 'none'; };
  /** ក្បាលព្រួញនៅចុង tip តាមទិស u */
  const arrowAt = (node, tip, u) => {
    const nx = -u.y, ny = u.x;
    setPoly(node, [tip, { x: tip.x - u.x * 11 + nx * 5, y: tip.y - u.y * 11 + ny * 5 }, { x: tip.x - u.x * 11 - nx * 5, y: tip.y - u.y * 11 - ny * 5 }]);
  };
  const tickAt = (node, p, u, h) => setLine(node, { x: p.x - u.y * h, y: p.y + u.x * h }, { x: p.x + u.y * h, y: p.y - u.x * h });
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
  const mkBtn = (label, onClick) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
  };

  /** ប៊ូតុងជ្រើសរបៀប (class mode-switch ដូចមេរៀនមានស្រាប់) + ម៉ាស៊ីនប្តូរបន្ទះតម្លៃ */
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
     របៀប ១ — ចំណុច បន្ទាត់ កន្លះបន្ទាត់ អង្កត់ + ស្វ័យសត្យ
     ===================================================================== */
  const OFFS = [30, 60, 90, 120, 150, 15, 45, 75, 105, 135, 165];     // មុំបន្ថែម (°) ធៀបនឹង (AB) ដើម្បីគូសបន្ទាត់ឆ្លងកាត់ A
  const B1 = { A: { x: 110, y: 205 }, B: { x: 270, y: 115 } };

  function mountBasics(stage, api, L) {
    let A = { ...B1.A }, B = { ...B1.B }, kind = 0, extra = 0;
    const svg = newSvg(stage, L.aria);
    const faint = line(svg, '#9ca3af', 1.5, { 'stroke-dasharray': '5 4' });
    const extras = OFFS.map(() => line(svg, '#94a3b8', 1.8));
    const bold = line(svg, '#2563eb', 3.5);
    const arr1 = el('polygon', { fill: '#2563eb' }, svg), arr2 = el('polygon', { fill: '#2563eb' }, svg);
    const tk1 = line(svg, '#2563eb', 3), tk2 = line(svg, '#2563eb', 3);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B');
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B');
    hA.setAttribute('fill', '#2563eb'); hB.setAttribute('fill', '#dc2626');

    function update() {
      const u = unitVec(A, B), back = { x: -u.x, y: -u.y };
      const P1 = { x: A.x + back.x * exitT(A, back), y: A.y + back.y * exitT(A, back) };
      const P2 = { x: A.x + u.x * exitT(A, u), y: A.y + u.y * exitT(A, u) };
      setLine(faint, P1, P2);
      const base = Math.atan2(u.y, u.x);
      extras.forEach((l, k) => {
        vis(l, k < extra);
        if (k >= extra) return;
        const e = { x: Math.cos(base + OFFS[k] * D), y: Math.sin(base + OFFS[k] * D) }, eb = { x: -e.x, y: -e.y };
        const t1 = exitT(A, eb), t2 = exitT(A, e);
        setLine(l, { x: A.x + eb.x * t1, y: A.y + eb.y * t1 }, { x: A.x + e.x * t2, y: A.y + e.y * t2 });
      });
      if (kind === 0) {
        setLine(bold, { x: P1.x + u.x * 8, y: P1.y + u.y * 8 }, { x: P2.x - u.x * 8, y: P2.y - u.y * 8 });
        arrowAt(arr1, P1, back); arrowAt(arr2, P2, u);
      } else if (kind === 1) {
        setLine(bold, A, { x: P2.x - u.x * 8, y: P2.y - u.y * 8 });
        arrowAt(arr2, P2, u); tickAt(tk1, A, u, 9);
      } else {
        setLine(bold, A, B);
        tickAt(tk1, A, u, 9); tickAt(tk2, B, u, 9);
      }
      vis(arr1, kind === 0); vis(arr2, kind <= 1); vis(tk1, kind >= 1); vis(tk2, kind === 2);
      const la = { x: A.x - u.x * 20 + u.y * 14, y: A.y - u.y * 20 - u.x * 14 }, lb = { x: B.x + u.x * 20 + u.y * 14, y: B.y + u.y * 20 - u.x * 14 };
      place(lA, la.x, la.y); place(lB, lb.x, lb.y);
      setPt(hA, A); setPt(hB, B);
      const len = dist(A, B) / UN;
      api.emit('m1_', {
        len, kind: (L.kindNames || [])[kind] || String(kind),
        nA: (L.nA || '{n}').replace('{n}', api.fmt ? api.fmt(extra + 1) : String(extra + 1)),
        nAB: L.only || '1'
      }, { kind, extra, len });
    }
    attachDrag(svg, hA, (p) => { if (dist(p, B) >= UN) { A = p; update(); } });
    attachDrag(svg, hB, (p) => { if (dist(p, A) >= UN) { B = p; update(); } });

    const kindBtns = (L.kinds || []).map((s, i) => mkBtn(s, () => { kind = i; sync(); update(); }));
    const addBtn = mkBtn(L.addLine || '+', () => { if (extra < OFFS.length) { extra++; sync(); update(); } });
    addBtn.dataset.act = 'add-line';
    function sync() {
      kindBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === kind)));
      addBtn.disabled = extra >= OFFS.length;
    }
    stage.appendChild(resetBar(L, () => { A = { ...B1.A }; B = { ...B1.B }; kind = 0; extra = 0; sync(); update(); }, kindBtns.concat([addBtn])));
    sync(); update();
  }

  /* =====================================================================
     របៀប ២ — ចំណុចកណ្តាល និងប្រៀបធៀបអង្កត់
     ===================================================================== */
  const M2 = { A: { x: 60, y: 120 }, B: { x: 240, y: 70 }, C: { x: 20, y: 188 }, D: { x: 240, y: 188 }, MAXY: 150, MAXAB: 13.5, X0: 20 };
  const snap5 = (v) => Math.round(v / (UN / 2)) * (UN / 2);

  function mountMid(stage, api, L) {
    const { C } = M2;
    let A = { ...M2.A }, B = { ...M2.B }, Dp = { ...M2.D };
    const svg = newSvg(stage, L.aria);
    const seg = line(svg, '#1f2937', 3);
    const tIA = line(svg, '#059669', 3), tIB = line(svg, '#059669', 3);       // សញ្ញាស្មើគ្នា IA = IB
    const segCD = line(svg, '#dc2626', 3);
    const axis = line(svg, '#6b7280', 1.5, {});
    for (let k = 0; k <= 14; k++) setLine(line(svg, '#6b7280', 1.2), { x: M2.X0 + k * UN, y: 284 }, { x: M2.X0 + k * UN, y: 290 });
    setLine(axis, { x: M2.X0, y: 284 }, { x: M2.X0 + 14 * UN, y: 284 });
    const barAB = line(svg, '#2563eb', 5), barCD = line(svg, '#dc2626', 5);
    const vAB = line(svg, '#2563eb', 1.2, { 'stroke-dasharray': '3 3' }), vCD = line(svg, '#dc2626', 1.2, { 'stroke-dasharray': '3 3' });
    const I = dot(svg, '#059669', 5);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lI = lbl(svg, 'I', { fill: '#059669' }), lC = lbl(svg, 'C'), lD = lbl(svg, 'D');
    const tHalf = valText(svg, '#059669');
    const tAB = valText(svg, '#2563eb', 12), tCD = valText(svg, '#dc2626', 12), tCmp = valText(svg, '#7c3aed', 14);
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hD = makeHandle(svg, 'D');
    hA.setAttribute('fill', '#2563eb'); hB.setAttribute('fill', '#2563eb'); hD.setAttribute('fill', '#dc2626');
    setLine(segCD, C, C);

    function update() {
      const Im = mid(A, B), u = unitVec(A, B);
      setLine(seg, A, B); setPt(I, Im);
      tickAt(tIA, mid(A, Im), u, 7); tickAt(tIB, mid(Im, B), u, 7);
      const ab = dist(A, B) / UN, cd = dist(C, Dp) / UN, half = ab / 2;
      const nrm = { x: u.y, y: -u.x };
      place(lA, A.x - u.x * 18 + nrm.x * 8, A.y - u.y * 18 + nrm.y * 8); place(lB, B.x + u.x * 18 + nrm.x * 8, B.y + u.y * 18 + nrm.y * 8);
      place(lI, Im.x - nrm.x * 18, Im.y - nrm.y * 18);
      tHalf.textContent = `IA = IB = ${fm2(api, half)}`; place(tHalf, Im.x + nrm.x * 20, Im.y + nrm.y * 20 - 6);
      setLine(segCD, C, Dp);
      place(lC, C.x, C.y - 20); place(lD, Dp.x, Dp.y - 20);   // y ≈ 168
      const lenAB = ab * UN, lenCD = cd * UN;
      setLine(barAB, { x: M2.X0, y: 242 }, { x: M2.X0 + lenAB, y: 242 });
      setLine(barCD, { x: M2.X0, y: 268 }, { x: M2.X0 + lenCD, y: 268 });
      setLine(vAB, { x: M2.X0 + lenAB, y: 242 }, { x: M2.X0 + lenAB, y: 284 });
      setLine(vCD, { x: M2.X0 + lenCD, y: 268 }, { x: M2.X0 + lenCD, y: 284 });
      tAB.textContent = `AB = ${fm2(api, ab)}`; place(tAB, 200, 221);          // ស្លាកនៅលើរបារ AB មានគម្លាតច្បាស់
      tCD.textContent = `CD = ${fm2(api, cd)}`; place(tCD, 200, 252);          // ស្លាកនៅលើរបារ CD (ក្រោមរបារ AB)
      const c = cmpLen(ab, cd), sym = c === 0 ? '=' : (c > 0 ? '>' : '<');
      tCmp.textContent = `AB ${sym} CD`; place(tCmp, 200, 207);
      setPt(hA, A); setPt(hB, B); setPt(hD, Dp);
      api.emit('m2_', {
        AB: t2(ab), IA: t2(half), IB: t2(half), half: t2(half),
        eq: `IA = IB = AB ÷ 2 = ${fm2(api, half)}`, CD: t2(cd),
        cmp: (L.cmp || [])[c === 0 ? 0 : (c > 0 ? 1 : 2)] || sym
      }, { AB: ab, IA: half, IB: half, CD: cd, cmp: c });
    }
    const moveAB = (key) => (p) => {
      const q = { x: snap5(p.x), y: Math.min(snap5(p.y), M2.MAXY) };
      const o = key === 'A' ? B : A;
      if (dist(q, o) < UN || dist(q, o) / UN > M2.MAXAB) return;
      if (key === 'A') A = q; else B = q;
      update();
    };
    attachDrag(svg, hA, moveAB('A'));
    attachDrag(svg, hB, moveAB('B'));
    attachDrag(svg, hD, (p) => {
      let x = clamp(C.x + Math.round((p.x - C.x) / (UN / 2)) * (UN / 2), C.x + UN, M2.X0 + 14 * UN);
      const lenAB = dist(A, B);
      if (Math.abs(x - C.x - lenAB) < 0.15 * UN && C.x + lenAB <= M2.X0 + 14 * UN) x = C.x + lenAB;   // ទាញជិតស្មើ → ស្ទាក់ឱ្យ CD = AB
      Dp = { x, y: C.y }; update();
    });
    stage.appendChild(resetBar(L, () => { A = { ...M2.A }; B = { ...M2.B }; Dp = { ...M2.D }; update(); }));
    update();
  }

  /* =====================================================================
     របៀប ៣ — ប្រមាណវិធីលើអង្កត់
     ===================================================================== */
  const O3 = { X0: 25, Y1: 38, AB0: 8, AM0: 3, AB2: 2, N0: 3 };

  function mountOps(stage, api, L) {
    /* ---- ផ្នែក ក: បូក/ដក ---- */
    let ab = O3.AB0, am = O3.AM0;
    const svgA = newSvg(stage, L.aria, 125);
    const segAM = line(svgA, '#2563eb', 4.5), segMB = line(svgA, '#dc2626', 4.5);
    const br = (color) => ({ l: line(svgA, color, 2), a: line(svgA, color, 2), b: line(svgA, color, 2) });
    const bAM = br('#2563eb'), bMB = br('#dc2626'), bAB = br('#6b7280');
    const setBr = (b, x1, x2, y) => { setLine(b.l, { x: x1, y }, { x: x2, y }); setLine(b.a, { x: x1, y: y - 5 }, { x: x1, y: y + 5 }); setLine(b.b, { x: x2, y: y - 5 }, { x: x2, y: y + 5 }); };
    const tAM = valText(svgA, '#2563eb'), tMB = valText(svgA, '#dc2626'), tAB = valText(svgA, '#374151');
    const lA = lbl(svgA, 'A'), lM = lbl(svgA, 'M', { fill: '#7c3aed' }), lB = lbl(svgA, 'B');
    const hB = makeHandle(svgA, 'B'), hM = makeHandle(svgA, 'M');
    hB.setAttribute('fill', '#dc2626'); hM.setAttribute('fill', '#7c3aed');

    function updateA() {
      const xa = O3.X0, xm = xa + am * UN, xb = xa + ab * UN, y = O3.Y1, mb = ab - am;
      setLine(segAM, { x: xa, y }, { x: xm, y }); setLine(segMB, { x: xm, y }, { x: xb, y });
      setBr(bAM, xa, xm, 72); setBr(bMB, xm, xb, 72); setBr(bAB, xa, xb, 104);
      tAM.textContent = `AM = ${fm(api, am)}`; place(tAM, (xa + xm) / 2, 60);
      tMB.textContent = `MB = ${fm(api, mb)}`; place(tMB, (xm + xb) / 2, 60);
      tAB.textContent = `AB = AM + MB = ${fm(api, ab)}`; place(tAB, (xa + xb) / 2, 92);
      place(lA, xa, y - 22); place(lM, xm, y - 22); place(lB, xb, y - 22);
      setPt(hB, { x: xb, y }); setPt(hM, { x: xm, y });
      api.emit('m3_', {
        AM: am, MB: mb, AB: ab, sum: am + mb, dif: ab - mb,
        eq1: `AM + MB = ${fm(api, am)} + ${fm(api, mb)} = ${fm(api, am + mb)} = AB`,
        eq2: `AM = AB − MB = ${fm(api, ab)} − ${fm(api, mb)} = ${fm(api, ab - mb)}`
      }, { AM: am, MB: mb, AB: ab });
    }
    attachDrag(svgA, hB, (p) => {
      ab = clamp(Math.round((p.x - O3.X0) / (UN / 2)) / 2, 2, 13);
      am = clamp(am, 0.5, ab - 0.5); updateA();
    });
    attachDrag(svgA, hM, (p) => { am = clamp(Math.round((p.x - O3.X0) / (UN / 2)) / 2, 0.5, ab - 0.5); updateA(); });

    /* ---- ផ្នែក ខ: គុណ/ចែក ---- */
    let ub = O3.AB2, n = O3.N0;
    const svgB = newSvg(stage, L.aria, 215);
    const Y1 = 40, Y2 = 150, cols = ['#2563eb', '#7c3aed'];
    const copies = [0, 1, 2, 3, 4].map((k) => line(svgB, cols[k % 2], 5));
    const ticks1 = [0, 1, 2, 3, 4, 5].map(() => line(svgB, '#1f2937', 1.8));
    const pq = line(svgB, '#6b7280', 5);
    const parts = [0, 1, 2, 3, 4].map((k) => line(svgB, k === 0 ? '#2563eb' : '#9ca3af', 5));
    const ticks2 = [0, 1, 2, 3, 4, 5].map(() => line(svgB, '#1f2937', 1.8));
    const lA2 = lbl(svgB, 'A'), lB2 = lbl(svgB, 'B'), lF = lbl(svgB, 'F'), lP = lbl(svgB, 'P'), lQ = lbl(svgB, 'Q');
    const tMul = valText(svgB, '#7c3aed'), tDiv = valText(svgB, '#2563eb');
    const hB2 = makeHandle(svgB, 'B'); hB2.setAttribute('fill', '#dc2626');
    let sl = null;

    function updateB() {
      n = sl ? sl.values().n : n;
      const x0 = O3.X0, w = ub * UN, tot = n * w;
      copies.forEach((c, k) => { vis(c, k < n); if (k < n) setLine(c, { x: x0 + k * w, y: Y1 }, { x: x0 + (k + 1) * w, y: Y1 }); });
      ticks1.forEach((t, k) => { vis(t, k <= n); if (k <= n) setLine(t, { x: x0 + k * w, y: Y1 - 8 }, { x: x0 + k * w, y: Y1 + 8 }); });
      place(lA2, x0, Y1 - 24); place(lB2, x0 + w, Y1 - 24); place(lF, x0 + tot + 2, Y1 - 24);
      lB2.style.display = n > 1 ? '' : 'none';
      tMul.textContent = `AF = n × AB = ${fm(api, n)} × ${fm(api, ub)} = ${fm(api, n * ub)}`; place(tMul, 200, Y1 + 32);
      setLine(pq, { x: x0, y: Y2 }, { x: x0 + tot, y: Y2 });
      parts.forEach((c, k) => { vis(c, k < n); if (k < n) setLine(c, { x: x0 + k * w, y: Y2 }, { x: x0 + (k + 1) * w, y: Y2 }); });
      ticks2.forEach((t, k) => { vis(t, k <= n); if (k <= n) setLine(t, { x: x0 + k * w, y: Y2 - 8 }, { x: x0 + k * w, y: Y2 + 8 }); });
      place(lP, x0, Y2 - 24); place(lQ, x0 + tot + 2, Y2 - 24);
      const pqv = n * ub;
      tDiv.textContent = `AB = PQ ÷ n = ${fm(api, pqv)} ÷ ${fm(api, n)} = ${fm(api, pqv / n)}`; place(tDiv, 200, Y2 + 34);
      setPt(hB2, { x: x0 + w, y: Y1 });
      api.emit('m3_', {
        n, AB2: ub, AF: n * ub, PQ: pqv, div: pqv / n,
        eq3: `AF = n × AB = ${fm(api, n * ub)}`, eq4: `AB = PQ ÷ n = ${fm(api, pqv / n)}`
      }, { n, ab: ub, AF: n * ub, PQ: pqv });
    }
    attachDrag(svgB, hB2, (p) => { ub = clamp(Math.round((p.x - O3.X0) / (UN / 2)) / 2, 1, 2.5); updateB(); });
    sl = View3D.helpers.buildSliders(stage, [{ key: 'n', min: 2, max: 5, value: O3.N0 }], () => updateB(), { n: L.slN || 'n' });

    stage.appendChild(resetBar(L, () => { ab = O3.AB0; am = O3.AM0; ub = O3.AB2; sl.reset(); updateA(); updateB(); }));
    updateA(); updateB();
  }

  /* =====================================================================
     របៀប ៤ — ប្លង់ និងកន្លះប្លង់
     ===================================================================== */
  const PL = { O: { x: 60, y: 235 }, U: { x: 240, y: 0 }, V: { x: 70, y: -140 } };
  const planePt = (u, v) => ({ x: PL.O.x + u * PL.U.x + v * PL.V.x, y: PL.O.y + v * PL.V.y });
  const uvOf = (p) => { const v = (PL.O.y - p.y) / 140; return { u: (p.x - PL.O.x - v * PL.V.x) / PL.U.x, v }; };
  const P4 = { X: planePt(0, 0.45), Y: planePt(1, 0.55) };

  function mountPlane(stage, api, L) {
    const { X, Y } = P4;
    const INIT = { s: 0.86, N: planePt(0.25, 0.8), K: planePt(0.7, 0.2) };
    let s = INIT.s, N = { ...INIT.N }, K = { ...INIT.K };
    const svg = newSvg(stage, L.aria);
    const hp1 = el('polygon', { fill: 'rgba(37,99,235,.10)', stroke: 'none' }, svg);
    const hp2 = el('polygon', { fill: 'rgba(245,158,11,.14)', stroke: 'none' }, svg);
    setPoly(hp1, [X, Y, planePt(1, 1), planePt(0, 1)]);
    setPoly(hp2, [X, Y, planePt(1, 0), planePt(0, 0)]);
    el('polygon', { fill: 'none', stroke: '#1f2937', 'stroke-width': 2.5, 'stroke-linejoin': 'round', points: [planePt(0, 0), planePt(1, 0), planePt(1, 1), planePt(0, 1)].map((p) => `${p.x},${p.y}`).join(' ') }, svg);
    const uXY = unitVec(X, Y);
    setLine(line(svg, '#059669', 3), { x: X.x - uXY.x * 12, y: X.y - uXY.y * 12 }, { x: Y.x + uXY.x * 12, y: Y.y + uXY.y * 12 });
    const nk = line(svg, '#16a34a', 2.5, { 'stroke-dasharray': '6 4' });
    const H = dot(svg, '#dc2626', 4.5);
    const lP = lbl(svg, 'P', { 'font-size': 20 }), lX = lbl(svg, 'x'), lY = lbl(svg, 'y'), lD = lbl(svg, 'd', { fill: '#059669' });
    const lM = lbl(svg, 'M', { fill: '#dc2626' }), lN = lbl(svg, 'N', { fill: '#2563eb' }), lK = lbl(svg, 'K', { fill: '#7c3aed' }), lH = lbl(svg, 'H', { fill: '#dc2626' });
    const l1 = lbl(svg, '(I)', { 'font-size': 18, fill: '#2563eb' }), l2 = lbl(svg, '(II)', { 'font-size': 18, fill: '#b45309' });
    const hM = makeHandle(svg, 'M'), hN = makeHandle(svg, 'N'), hK = makeHandle(svg, 'K');
    hM.setAttribute('fill', '#dc2626'); hN.setAttribute('fill', '#2563eb'); hK.setAttribute('fill', '#7c3aed');
    const nrm = { x: -uXY.y, y: uXY.x };
    place(lP, planePt(0.07, 0.1).x, planePt(0.07, 0.1).y); place(lX, X.x - uXY.x * 24, X.y - uXY.y * 24); place(lY, Y.x + uXY.x * 24, Y.y + uXY.y * 24);
    place(lD, planePt(0.12, 0.34).x, planePt(0.12, 0.34).y);
    place(l1, planePt(0.1, 0.86).x, planePt(0.1, 0.86).y); place(l2, planePt(0.85, 0.12).x, planePt(0.85, 0.12).y);

    const sideName = (sd) => (L.sides || [])[sd === 1 ? 0 : (sd === -1 ? 1 : 2)] || String(sd);
    function update() {
      const Mp = { x: X.x + (Y.x - X.x) * s, y: X.y + (Y.y - X.y) * s };
      setPt(hM, Mp); place(lM, Mp.x + nrm.x * 22, Mp.y + nrm.y * 22);   // M នៅខាងក្រោមបន្ទាត់ d
      setPt(hN, N); setPt(hK, K);
      place(lN, N.x + 16, N.y - 12); place(lK, K.x + 16, K.y - 12);
      const sN = sideOf(N, X, Y), sK = sideOf(K, X, Y);
      const rel = sN === 0 || sK === 0 ? 2 : (sN === sK ? 0 : 1), cross = rel === 1;
      setLine(nk, N, K);
      nk.setAttribute('stroke', cross ? '#dc2626' : '#16a34a');
      vis(H, cross); vis(lH, cross);
      if (cross) {
        const dx = Y.x - X.x, dy = Y.y - X.y, d1 = dx * (N.y - X.y) - dy * (N.x - X.x), d2 = dx * (K.y - X.y) - dy * (K.x - X.x), w = d1 / (d1 - d2);
        const Hp = { x: N.x + (K.x - N.x) * w, y: N.y + (K.y - N.y) * w };
        setPt(H, Hp); place(lH, Hp.x + 16, Hp.y - 16);          // H នៅខាងលើស្តាំ
      }
      api.emit('m4_', {
        M: L.mIn || 'M ∈ d ⇒ M ∈ P', sN: sideName(sN), sK: sideName(sK),
        rel: (L.rel || [])[rel] || '', cut: (L.cut || [])[rel] || ''
      }, { sN, sK, rel, cross, same: rel === 0 });
    }
    attachDrag(svg, hM, (p) => {
      const dx = Y.x - X.x, dy = Y.y - X.y;
      s = clamp(((p.x - X.x) * dx + (p.y - X.y) * dy) / (dx * dx + dy * dy), 0.03, 0.97); update();
    });
    const inPlane = (setter) => (p) => {
      const { u, v } = uvOf(p);
      setter(planePt(clamp(u, 0.04, 0.96), clamp(v, 0.04, 0.96))); update();
    };
    attachDrag(svg, hN, inPlane((q) => { N = q; }));
    attachDrag(svg, hK, inPlane((q) => { K = q; }));
    stage.appendChild(resetBar(L, () => { s = INIT.s; N = { ...INIT.N }; K = { ...INIT.K }; update(); }));
    update();
  }

  /* ---------- ចុះឈ្មោះសំណង់ ---------- */
  Construct2D.register('geo-basics-g7', withModes([mountBasics, mountMid, mountOps, mountPlane]));

  window.Grade7B1 = { exitT, sideOf, cmpLen, midpoint, planePt, uvOf };

  /* =====================================================================
     ភាសាខ្មែរ
     ===================================================================== */
  const KM_UNIT = ' ឯកតា';
  const ID = 'geo-basics-g7';
  GeoLab.extendI18n('km', {
    figAria: { [ID]: 'សញ្ញាណដំបូងនៃរូបធរណីមាត្រ៖ បន្ទាត់ កន្លះបន្ទាត់ អង្កត់ ចំណុចកណ្តាល ប្រមាណវិធីលើអង្កត់ ប្លង់ និងកន្លះប្លង់' },
    figToggle: {
      [ID]: {
        modes: ['១. ចំណុច បន្ទាត់ កន្លះបន្ទាត់ អង្កត់', '២. ចំណុចកណ្តាល និងប្រៀបធៀបអង្កត់', '៣. ប្រមាណវិធីលើអង្កត់', '៤. ប្លង់ និងកន្លះប្លង់'],
        kinds: ['បន្ទាត់ (AB)', 'កន្លះបន្ទាត់ [AB)', 'អង្កត់ [AB]'],
        kindNames: ['បន្ទាត់ (AB)', 'កន្លះបន្ទាត់ [AB)', 'អង្កត់ [AB]'],
        addLine: 'បន្ថែមបន្ទាត់ឆ្លងកាត់ A',
        nA: 'រាប់មិនអស់ (បានគូស {n})', only: 'មួយគត់',
        cmp: ['AB = CD (អង្កត់ស្មើគ្នា)', 'AB > CD (AB វែងជាង)', 'AB < CD (AB ខ្លីជាង)'],
        slN: 'n',
        sides: ['កន្លះប្លង់ (I)', 'កន្លះប្លង់ (II)', 'នៅលើបន្ទាត់ xy'],
        rel: ['នៅម្ខាងដូចគ្នានៃ xy', 'នៅម្ខាងផ្ទុយគ្នានៃ xy', 'មានចំណុចមួយនៅលើ xy'],
        cut: ['[NK] មិនកាត់បន្ទាត់ xy', '[NK] កាត់បន្ទាត់ xy នៅ H', 'ចំណុចមួយនៅលើ xy (មិនចែកចេញពីគ្នា)'],
        mIn: 'M ∈ d ⇒ M ∈ P'
      }
    },
    quiz: {
      [ID]: { q: 'ចំណុច I ជាចំណុចកណ្តាលនៃអង្កត់ $[AB]$ ដែល $AB = 10$។ តើ $IA$ ស្មើប៉ុន្មាន?', options: ['$10$', '$5$', '$20$'], answer: 1, explain: '$IA = IB = \\frac{AB}{2} = \\frac{10}{2} = 5$។' }
    }
  });

  GeoLab.registerLesson({
    id: ID, section: '2d', category: 'lines-angles', grade: { from: 7, to: 7 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ១ ចុចប៊ូតុង «បន្ថែមបន្ទាត់ឆ្លងកាត់ A» ឱ្យបានយ៉ាងតិច ៥ បន្ទាត់បន្ថែម ហើយសង្កេតថាតាម A និង B មានបន្ទាត់តែ ១' }, test: (r) => r.mode === 1 && r.extra >= 5 },
      { text: { km: 'ក្នុងរបៀប ២ ទាញ D ឱ្យ $CD = AB$ ហើយមើលសញ្ញា $AB = CD$ នៅលើអ័ក្សរង្វាស់' }, test: (r) => r.mode === 2 && r.cmp === 0 },
      { text: { km: 'ក្នុងរបៀប ៣ ដាក់ slider $n = 4$ ហើយអាន $AF = 4 \\times AB$' }, test: (r) => r.mode === 3 && r.n === 4 },
      { text: { km: 'ក្នុងរបៀប ៤ ទាញ N និង K ឱ្យនៅម្ខាងផ្ទុយគ្នានៃបន្ទាត់ $xy$ ហើយមើលចំណុច H' }, test: (r) => r.mode === 4 && r.cross === true }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាមរបៀបដែលបានជ្រើស)',
        rows: [
          { key: 'm1_len', label: 'ប្រវែង $AB$', unit: KM_UNIT }, { key: 'm1_kind', label: 'កំពុងបង្ហាញ' },
          { key: 'm1_nA', label: 'ចំនួនបន្ទាត់ឆ្លងកាត់ $A$' }, { key: 'm1_nAB', label: 'ចំនួនបន្ទាត់ឆ្លងកាត់ $A$ និង $B$' },
          { key: 'm2_AB', label: '$AB$', unit: KM_UNIT }, { key: 'm2_IA', label: '$IA$', unit: KM_UNIT }, { key: 'm2_IB', label: '$IB$', unit: KM_UNIT },
          { key: 'm2_half', label: '$\\frac{AB}{2}$', unit: KM_UNIT }, { key: 'm2_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm2_CD', label: '$CD$', unit: KM_UNIT }, { key: 'm2_cmp', label: 'ប្រៀបធៀប $AB$ និង $CD$' },
          { key: 'm3_AM', label: '$AM$', unit: KM_UNIT }, { key: 'm3_MB', label: '$MB$', unit: KM_UNIT }, { key: 'm3_AB', label: '$AB$', unit: KM_UNIT },
          { key: 'm3_sum', label: '$AM + MB$', unit: KM_UNIT }, { key: 'm3_dif', label: '$AB - MB$', unit: KM_UNIT },
          { key: 'm3_eq1', label: 'ផ្ទៀងផ្ទាត់ ១' }, { key: 'm3_eq2', label: 'ផ្ទៀងផ្ទាត់ ២' },
          { key: 'm3_n', label: 'ចំនួនដង $n$' }, { key: 'm3_AB2', label: '$AB$', unit: KM_UNIT }, { key: 'm3_AF', label: '$AF = n \\times AB$', unit: KM_UNIT },
          { key: 'm3_PQ', label: '$PQ$', unit: KM_UNIT }, { key: 'm3_div', label: '$\\frac{PQ}{n}$', unit: KM_UNIT },
          { key: 'm3_eq3', label: 'ផ្ទៀងផ្ទាត់ ៣' }, { key: 'm3_eq4', label: 'ផ្ទៀងផ្ទាត់ ៤' },
          { key: 'm4_M', label: 'ចំណុច $M$' }, { key: 'm4_sN', label: 'ចំណុច $N$ នៅ' }, { key: 'm4_sK', label: 'ចំណុច $K$ នៅ' },
          { key: 'm4_rel', label: 'ទីតាំង $N$ និង $K$' }, { key: 'm4_cut', label: 'អង្កត់ $[NK]$' }
        ]
      }
    },
    text: {
      km: {
        title: 'សញ្ញាណដំបូងនៃរូបធរណីមាត្រ (មេរៀនទី ១២)',
        intro: 'មេរៀននេះណែនាំសញ្ញាណដំបូងនៃរូបធរណីមាត្រ៖ ចំណុច បន្ទាត់ កន្លះបន្ទាត់ អង្កត់ ចំណុចកណ្តាល ប្រមាណវិធីលើអង្កត់ ប្លង់ និងកន្លះប្លង់។ ជ្រើសរបៀបនីមួយៗ ទាញចំណុចពណ៌ ហើយសង្កេតតម្លៃខាងក្រោម។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១៖ ទាញ $A, B$ ហើយប្តូរប៊ូតុងរវាងបន្ទាត់ $(AB)$ កន្លះបន្ទាត់ $[AB)$ និងអង្កត់ $[AB]$។ ចុច «បន្ថែមបន្ទាត់ឆ្លងកាត់ A» ដើម្បីឃើញថាតាមចំណុចមួយគូសបន្ទាត់បានរាប់មិនអស់ តែតាមចំណុចពីរ $A, B$ មានបន្ទាត់តែមួយគត់។',
          'របៀប ២៖ ទាញ $A, B$ ហើយមើលចំណុចកណ្តាល $I$ ដែល $IA = IB = \\frac{AB}{2}$។ ទាញ $D$ ដើម្បីប្រៀបធៀប $[AB]$ និង $[CD]$ លើអ័ក្សរង្វាស់។',
          'របៀប ៣៖ ទាញ $M$ លើ $[AB]$ ដើម្បីផ្ទៀងផ្ទាត់ $AM + MB = AB$។ អូស slider $n$ ពី $2$ ដល់ $5$ ដើម្បីមើល $AF = n \\times AB$ និង $AB = \\frac{PQ}{n}$។',
          'របៀប ៤៖ ទាញ $M$ តាមបន្ទាត់ $d$ ក្នុងប្លង់ $P$។ ទាញ $N, K$ ហើយមើលថាវានៅម្ខាងដូចគ្នា ឬផ្ទុយគ្នានៃបន្ទាត់ $xy$។'
        ],
        property: 'លក្ខណៈ៖ តាមចំណុចពីរខុសគ្នាគូសបានបន្ទាត់តែមួយគត់។ បើ $I$ ជាចំណុចកណ្តាលនៃ $[AB]$ នោះ $IA = IB = \\frac{AB}{2}$។ បន្ទាត់មួយក្នុងប្លង់ ចែកប្លង់នោះជាពីរកន្លះប្លង់។',
        facts: [
          ['ស្វ័យសត្យ ១', 'តាមចំណុចមួយ គូសបន្ទាត់បានរាប់មិនអស់'],
          ['ស្វ័យសត្យ ២', 'តាមចំណុចពីរខុសគ្នា $A, B$ គូសបានបន្ទាត់តែមួយគត់ $(AB)$'],
          ['សញ្ញាណ', '$(AB)$ បន្ទាត់ · $[AB)$ កន្លះបន្ទាត់ · $[AB]$ អង្កត់'],
          ['ចំណុចកណ្តាល', '$IA = IB = \\frac{AB}{2}$'],
          ['បូក និងដកអង្កត់', '$AM + MB = AB \\cdot AM = AB - MB$'],
          ['គុណ និងចែកអង្កត់', '$AF = n \\times AB \\cdot AB = \\frac{PQ}{n}$'],
          ['ប្លង់', '$M \\in d,\\ d \\subset P \\Rightarrow M \\in P$'],
          ['កន្លះប្លង់', 'បន្ទាត់ $xy$ ចែកប្លង់ $P$ ជាកន្លះប្លង់ $(I)$ និង $(II)$']
        ],
        summary: [
          'ចំណុច $A, B$ ខុសគ្នា ឱ្យបន្ទាត់ $(AB)$ តែមួយ ក្នុងចំណោមបន្ទាត់រាប់មិនអស់ដែលឆ្លងកាត់ $A$។',
          'បើ $AB = 8$ នោះចំណុចកណ្តាល $I$ ឱ្យ $IA = IB = 4$។',
          'បើ $AB = 8,\\ MB = 5$ នោះ $AM = AB - MB = 3$។',
          'បើ $AB = 2$ ហើយ $n = 4$ នោះ $AF = 4 \\times 2 = 8$ ហើយ $\\frac{PQ}{n} = \\frac{8}{4} = 2 = AB$។',
          'ចំណុច $N, K$ នៅម្ខាងផ្ទុយគ្នានៃ $xy$ លុះត្រាតែ $[NK]$ កាត់បន្ទាត់ $xy$។'
        ],
        realLife: 'ជាងឈើវាស់ក្តារពាក់កណ្តាលដើម្បីរកចំណុចកណ្តាល ហើយជញ្ជាំងនៃបន្ទប់ជាប្លង់ដែលបន្ទាត់ក្តារ ឬខ្សែចែកវាជាពីរផ្នែក។'
      }
    }
  });

  /* =====================================================================
     English (EN) — គ្មានអក្សរខ្មែរ
     ===================================================================== */
  const U = ' units';
  GeoLab.extendI18n('en', {
    figAria: { [ID]: 'First notions of geometry: lines, rays, segments, midpoint, segment operations, planes and half-planes' },
    figToggle: {
      [ID]: {
        modes: ['1. Points, lines, rays, segments', '2. Midpoint and comparing segments', '3. Segment operations', '4. Planes and half-planes'],
        kinds: ['Line (AB)', 'Ray [AB)', 'Segment [AB]'],
        kindNames: ['Line (AB)', 'Ray [AB)', 'Segment [AB]'],
        addLine: 'Add a line through A',
        nA: 'infinitely many ({n} drawn)', only: 'exactly one',
        cmp: ['AB = CD (equal segments)', 'AB > CD (AB is longer)', 'AB < CD (AB is shorter)'],
        slN: 'n',
        sides: ['Half-plane (I)', 'Half-plane (II)', 'On the line xy'],
        rel: ['On the same side of xy', 'On opposite sides of xy', 'One point lies on xy'],
        cut: ['[NK] does not cross line xy', '[NK] crosses line xy at H', 'One point lies on xy (not separated)'],
        mIn: 'M ∈ d ⇒ M ∈ P'
      }
    },
    quiz: {
      [ID]: { q: 'The point I is the midpoint of segment $[AB]$ with $AB = 10$. What is $IA$?', options: ['$10$', '$5$', '$20$'], answer: 1, explain: '$IA = IB = \\frac{AB}{2} = \\frac{10}{2} = 5$.' }
    }
  });

  GeoLab.extendLesson('en', ID, {
    challenges: [
      'In mode 1 press “Add a line through A” at least 5 times, and notice that only one line passes through both A and B',
      'In mode 2 drag D so that $CD = AB$ and look at the sign $AB = CD$ on the measuring axis',
      'In mode 3 set the slider $n = 4$ and read $AF = 4 \\times AB$',
      'In mode 4 drag N and K to opposite sides of the line $xy$ and look at the point H'
    ],
    live: {
      heading: 'Values change as you drag', hint: 'Drag the coloured points on the figure and watch the values below update instantly (the rows change with the selected mode)',
      rows: [
        { key: 'm1_len', label: 'Length $AB$', unit: U }, { key: 'm1_kind', label: 'Showing' },
        { key: 'm1_nA', label: 'Lines through $A$' }, { key: 'm1_nAB', label: 'Lines through $A$ and $B$' },
        { key: 'm2_AB', label: '$AB$', unit: U }, { key: 'm2_IA', label: '$IA$', unit: U }, { key: 'm2_IB', label: '$IB$', unit: U },
        { key: 'm2_half', label: '$\\frac{AB}{2}$', unit: U }, { key: 'm2_eq', label: 'Check' },
        { key: 'm2_CD', label: '$CD$', unit: U }, { key: 'm2_cmp', label: 'Compare $AB$ and $CD$' },
        { key: 'm3_AM', label: '$AM$', unit: U }, { key: 'm3_MB', label: '$MB$', unit: U }, { key: 'm3_AB', label: '$AB$', unit: U },
        { key: 'm3_sum', label: '$AM + MB$', unit: U }, { key: 'm3_dif', label: '$AB - MB$', unit: U },
        { key: 'm3_eq1', label: 'Check 1' }, { key: 'm3_eq2', label: 'Check 2' },
        { key: 'm3_n', label: 'Multiplier $n$' }, { key: 'm3_AB2', label: '$AB$', unit: U }, { key: 'm3_AF', label: '$AF = n \\times AB$', unit: U },
        { key: 'm3_PQ', label: '$PQ$', unit: U }, { key: 'm3_div', label: '$\\frac{PQ}{n}$', unit: U },
        { key: 'm3_eq3', label: 'Check 3' }, { key: 'm3_eq4', label: 'Check 4' },
        { key: 'm4_M', label: 'Point $M$' }, { key: 'm4_sN', label: 'Point $N$ lies in' }, { key: 'm4_sK', label: 'Point $K$ lies in' },
        { key: 'm4_rel', label: 'Position of $N$ and $K$' }, { key: 'm4_cut', label: 'Segment $[NK]$' }
      ]
    },
    text: {
      title: 'First notions of geometry (Lesson 12)',
      intro: 'This lesson introduces the first notions of geometry: points, lines, rays, segments, the midpoint, operations on segments, planes and half-planes. Choose each mode, drag the coloured points and watch the values below.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1: drag $A, B$ and switch between the line $(AB)$, the ray $[AB)$ and the segment $[AB]$. Press “Add a line through A” to see that infinitely many lines pass through one point, but only one line passes through the two points $A, B$.',
        'Mode 2: drag $A, B$ and watch the midpoint $I$ with $IA = IB = \\frac{AB}{2}$. Drag $D$ to compare $[AB]$ and $[CD]$ on the measuring axis.',
        'Mode 3: drag $M$ on $[AB]$ to check $AM + MB = AB$. Move the slider $n$ from $2$ to $5$ to see $AF = n \\times AB$ and $AB = \\frac{PQ}{n}$.',
        'Mode 4: drag $M$ along the line $d$ in the plane $P$. Drag $N, K$ and see whether they lie on the same side or on opposite sides of the line $xy$.'
      ],
      property: 'Property: exactly one line passes through two distinct points. If $I$ is the midpoint of $[AB]$ then $IA = IB = \\frac{AB}{2}$. A line in a plane divides that plane into two half-planes.',
      facts: [
        ['Axiom 1', 'Infinitely many lines pass through one point'],
        ['Axiom 2', 'Exactly one line $(AB)$ passes through two distinct points $A, B$'],
        ['Notation', '$(AB)$ line · $[AB)$ ray · $[AB]$ segment'],
        ['Midpoint', '$IA = IB = \\frac{AB}{2}$'],
        ['Adding and subtracting segments', '$AM + MB = AB \\cdot AM = AB - MB$'],
        ['Multiplying and dividing segments', '$AF = n \\times AB \\cdot AB = \\frac{PQ}{n}$'],
        ['Plane', '$M \\in d,\\ d \\subset P \\Rightarrow M \\in P$'],
        ['Half-planes', 'The line $xy$ divides the plane $P$ into half-planes $(I)$ and $(II)$']
      ],
      summary: [
        'Two distinct points $A, B$ give one line $(AB)$ among the infinitely many lines through $A$.',
        'If $AB = 8$ then the midpoint $I$ gives $IA = IB = 4$.',
        'If $AB = 8,\\ MB = 5$ then $AM = AB - MB = 3$.',
        'If $AB = 2$ and $n = 4$ then $AF = 4 \\times 2 = 8$ and $\\frac{PQ}{n} = \\frac{8}{4} = 2 = AB$.',
        'The points $N, K$ lie on opposite sides of $xy$ exactly when $[NK]$ crosses the line $xy$.'
      ],
      realLife: 'A carpenter folds a board in half to find its midpoint, and a wall of a room is a plane that a board edge or a string divides into two parts.'
    }
  });

  /* =====================================================================
     មេរៀនទី ១៦៖ បរិមាត្រ និងផ្ទៃក្រឡាពហុកោណ (perimeter-area-g7) — ៤ របៀប:
       ១) បរិមាត្រ P និងផ្ទៃក្រឡា S លើក្រឡាចត្រង្គឯកតា  ២) ចតុកោណកែង  ៣) ការេ  ៤) ត្រីកោណ
     ===================================================================== */
  const PX0 = 25, PY0 = 270;                                   // ជ្រុងខាងឆ្វេង-ក្រោមនៃរូប (px)
  const snapTo = (v, st) => Math.round(v / st) * st;
  const rectP = (a, b) => 2 * (a + b);
  const rectS = (a, b) => a * b;
  const sqP = (a) => 4 * a;
  const sqS = (a) => a * a;
  /** រូបអក្សរ L: ចតុកោណកែង a×b ដកជ្រុងខាងលើស្តាំ c×d → បរិមាត្រ 2(a+b), ផ្ទៃក្រឡា ab − cd */
  const lShape = (a, b, c, d) => ({ P: rectP(a, b), S: rectS(a, b) - c * d });
  /** រង្វាស់ត្រីកោណ (px): បាត AB, កម្ពស់ h = ចម្ងាយ C ទៅបន្ទាត់ AB, ជើងកម្ពស់ H, outside = H នៅក្រៅ [AB] */
  function triMetrics(A, B, C) {
    const b = dist(A, B), ux = b > 1e-9 ? (B.x - A.x) / b : 1, uy = b > 1e-9 ? (B.y - A.y) / b : 0;
    const t = (C.x - A.x) * ux + (C.y - A.y) * uy;
    const Hp = { x: A.x + ux * t, y: A.y + uy * t };
    return { b, h: dist(C, Hp), H: Hp, t, u: { x: ux, y: uy }, outside: t < -1e-9 || t > b + 1e-9, AC: dist(A, C), BC: dist(B, C),
      S: Math.abs((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x)) / 2 };
  }
  const rightMark = (node, p, u, v, s) => setPoly(node, [{ x: p.x + u.x * s, y: p.y + u.y * s }, { x: p.x + (u.x + v.x) * s, y: p.y + (u.y + v.y) * s }, { x: p.x + v.x * s, y: p.y + v.y * s }]);
  const mkRight = (svg) => el('polyline', { fill: 'none', stroke: '#1f2937', 'stroke-width': 1.8 }, svg);

  /* ---- របៀប ១ ---- */
  function mountPA1(stage, api, L) {
    const MA = 14, MB = 10, INIT = { a: 6, b: 5, c: 2, d: 2 };
    let a = INIT.a, b = INIT.b, c = INIT.c, d = INIT.d, view = 2;
    const svg = newSvg(stage, L.aria);
    const cells = [];
    for (let j = 0; j < MB; j++) for (let i = 0; i < MA; i++) cells.push(el('rect', { x: PX0 + i * UN, y: PY0 - (j + 1) * UN, width: UN, height: UN, fill: '#93c5fd', 'fill-opacity': 0.6, stroke: '#2563eb', 'stroke-width': 1 }, svg));
    const bound = el('rect', { fill: 'none', stroke: '#9ca3af', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    const shape = el('polygon', { fill: 'rgba(148,163,184,.12)', 'stroke-linejoin': 'round' }, svg);
    const dots = []; for (let k = 0; k < rectP(MA, MB); k++) dots.push(el('circle', { r: 3.4, fill: '#dc2626', stroke: '#fff', 'stroke-width': 1 }, svg));
    const lA = lbl(svg, 'a'), lB = lbl(svg, 'b'), lC = lbl(svg, 'c', { fill: '#b45309' }), lD = lbl(svg, 'd', { fill: '#b45309' });
    const hA = makeHandle(svg, 'a,b'), hN = makeHandle(svg, 'c,d');
    hA.setAttribute('fill', '#2563eb'); hN.setAttribute('fill', '#f59e0b');
    const gp = (x, y) => ({ x: PX0 + x * UN, y: PY0 - y * UN });

    function update() {
      const V = [[0, 0], [a, 0], [a, b - d], [a - c, b - d], [a - c, b], [0, b]];
      setPoly(shape, V.map((q) => gp(q[0], q[1])));
      const showP = view !== 1, showS = view !== 0;
      shape.setAttribute('stroke', showP ? '#dc2626' : '#1f2937'); shape.setAttribute('stroke-width', showP ? 4 : 2.5);
      cells.forEach((n, k) => { const i = k % MA, j = Math.floor(k / MA); vis(n, showS && i < a && j < b && !(i >= a - c && j >= b - d)); });
      let k = 0;
      V.forEach((q, e) => {
        const r = V[(e + 1) % V.length], n = Math.abs(r[0] - q[0]) + Math.abs(r[1] - q[1]), dx = Math.sign(r[0] - q[0]), dy = Math.sign(r[1] - q[1]);
        for (let s = 0; s < n; s++) { if (k < dots.length) { setPt(dots[k], gp(q[0] + dx * s, q[1] + dy * s)); vis(dots[k], showP); } k++; }
      });
      for (; k < dots.length; k++) vis(dots[k], false);
      const bl = gp(0, b);
      bound.setAttribute('x', bl.x); bound.setAttribute('y', bl.y); bound.setAttribute('width', a * UN); bound.setAttribute('height', b * UN);
      setPt(hA, gp(a, b)); setPt(hN, gp(a - c, b - d));
      place(lA, gp(a / 2, 0).x, gp(0, 0).y + 16); place(lB, 12, gp(0, b / 2).y);
      place(lC, gp(a - c / 2, b).x, gp(0, b).y - 12); place(lD, gp(a, b - d / 2).x + 14, gp(0, b - d / 2).y);
      const { P, S } = lShape(a, b, c, d), n = (v) => fm2(api, v);
      api.emit('m1_', {
        a: n(a), b: n(b), cd: `${n(c)} × ${n(d)}`, P: `P = 2(a + b) = 2(${n(a)} + ${n(b)}) = ${n(P)}`, S: `S = a × b − c × d = ${n(a * b)} − ${n(c * d)} = ${n(S)}`,
        cmp: `P ${P > S ? '>' : (P < S ? '<' : '=')} S (${n(P)} ${P > S ? '>' : (P < S ? '<' : '=')} ${n(S)})`
      }, { a, b, c, d, P, S, view });
    }
    attachDrag(svg, hA, (p) => { a = clamp(Math.round((p.x - PX0) / UN), c + 1, MA); b = clamp(Math.round((PY0 - p.y) / UN), d + 1, MB); update(); });
    attachDrag(svg, hN, (p) => { c = clamp(a - Math.round((p.x - PX0) / UN), 1, a - 1); d = clamp(b - Math.round((PY0 - p.y) / UN), 1, b - 1); update(); });
    const btns = (L.views || []).map((s, i) => mkBtn(s, () => { view = i; sync(); update(); }));
    const sync = () => btns.forEach((x, i) => x.setAttribute('aria-pressed', String(i === view)));
    stage.appendChild(resetBar(L, () => { a = INIT.a; b = INIT.b; c = INIT.c; d = INIT.d; view = 2; sync(); update(); }, btns));
    sync(); update();
  }

  /* ---- របៀប ២ ---- */
  function mountPA2(stage, api, L) {
    const MA = 14, MB = 10, INIT = { a: 6, b: 4 };
    let a = INIT.a, b = INIT.b;
    const svg = newSvg(stage, L.aria);
    const rect = el('rect', { fill: 'rgba(37,99,235,.14)', stroke: '#1f2937', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    const ticks = [0, 1, 2, 3, 4, 5].map(() => line(svg, '#059669', 2.5));
    const rm = [mkRight(svg), mkRight(svg), mkRight(svg), mkRight(svg)];
    const lA = lbl(svg, 'a', { fill: '#2563eb' }), lB = lbl(svg, 'b', { fill: '#dc2626' });
    const hR = makeHandle(svg, 'a'), hU = makeHandle(svg, 'b'), hC = makeHandle(svg, 'a,b');
    hR.setAttribute('fill', '#2563eb'); hU.setAttribute('fill', '#dc2626'); hC.setAttribute('fill', '#7c3aed');
    function update() {
      const w = a * UN, h = b * UN, T = PY0 - h, R = PX0 + w;
      rect.setAttribute('x', PX0); rect.setAttribute('y', T); rect.setAttribute('width', w); rect.setAttribute('height', h);
      const bm = { x: PX0 + w / 2, y: PY0 }, tm = { x: PX0 + w / 2, y: T }, lm = { x: PX0, y: T + h / 2 }, rmid = { x: R, y: T + h / 2 }, hu = { x: 1, y: 0 }, vu = { x: 0, y: 1 };
      tickAt(ticks[0], bm, hu, 6); tickAt(ticks[1], tm, hu, 6);
      tickAt(ticks[2], { x: lm.x, y: lm.y - 3 }, vu, 6); tickAt(ticks[3], { x: lm.x, y: lm.y + 3 }, vu, 6);
      tickAt(ticks[4], { x: rmid.x, y: rmid.y - 3 }, vu, 6); tickAt(ticks[5], { x: rmid.x, y: rmid.y + 3 }, vu, 6);
      rightMark(rm[0], { x: PX0, y: PY0 }, { x: 1, y: 0 }, { x: 0, y: -1 }, 10); rightMark(rm[1], { x: R, y: PY0 }, { x: -1, y: 0 }, { x: 0, y: -1 }, 10);
      rightMark(rm[2], { x: PX0, y: T }, { x: 1, y: 0 }, { x: 0, y: 1 }, 10); rightMark(rm[3], { x: R, y: T }, { x: -1, y: 0 }, { x: 0, y: 1 }, 10);
      setPt(hR, { x: R, y: PY0 }); setPt(hU, { x: PX0, y: T }); setPt(hC, { x: R, y: T });
      place(lA, bm.x, PY0 + 18); place(lB, 12, lm.y);
      const n = (v) => fm2(api, v), P = rectP(a, b), S = rectS(a, b);
      api.emit('m2_', {
        a: n(a), b: n(b), P: `P = 2(a + b) = 2(${n(a)} + ${n(b)}) = ${n(P)}`, Pv: n(P),
        S: `S = a × b = ${n(a)} × ${n(b)} = ${n(S)}`, Sv: n(S)
      }, { a, b, P, S });
    }
    const sa = (p) => clamp(snapTo((p.x - PX0) / UN, 0.5), 1, MA), sb = (p) => clamp(snapTo((PY0 - p.y) / UN, 0.5), 1, MB);
    attachDrag(svg, hR, (p) => { a = sa(p); update(); });
    attachDrag(svg, hU, (p) => { b = sb(p); update(); });
    attachDrag(svg, hC, (p) => { a = sa(p); b = sb(p); update(); });
    stage.appendChild(resetBar(L, () => { a = INIT.a; b = INIT.b; update(); }));
    update();
  }

  /* ---- របៀប ៣ ---- */
  function mountPA3(stage, api, L) {
    const MX = 10, INIT = 5;
    let a = INIT;
    const svg = newSvg(stage, L.aria);
    const sq = el('rect', { fill: 'rgba(5,150,105,.14)', stroke: '#1f2937', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    const ticks = [0, 1, 2, 3].map(() => line(svg, '#059669', 2.5));
    const rm = [mkRight(svg), mkRight(svg), mkRight(svg), mkRight(svg)];
    const lbs = [0, 1, 2, 3].map(() => lbl(svg, 'a', { fill: '#2563eb' }));
    const hR = makeHandle(svg, 'a'), hC = makeHandle(svg, 'a');
    hR.setAttribute('fill', '#2563eb'); hC.setAttribute('fill', '#7c3aed');
    function update() {
      const w = a * UN, T = PY0 - w, R = PX0 + w, hu = { x: 1, y: 0 }, vu = { x: 0, y: 1 };
      sq.setAttribute('x', PX0); sq.setAttribute('y', T); sq.setAttribute('width', w); sq.setAttribute('height', w);
      tickAt(ticks[0], { x: PX0 + w / 2, y: PY0 }, hu, 6); tickAt(ticks[1], { x: PX0 + w / 2, y: T }, hu, 6);
      tickAt(ticks[2], { x: PX0, y: T + w / 2 }, vu, 6); tickAt(ticks[3], { x: R, y: T + w / 2 }, vu, 6);
      rightMark(rm[0], { x: PX0, y: PY0 }, { x: 1, y: 0 }, { x: 0, y: -1 }, 10); rightMark(rm[1], { x: R, y: PY0 }, { x: -1, y: 0 }, { x: 0, y: -1 }, 10);
      rightMark(rm[2], { x: PX0, y: T }, { x: 1, y: 0 }, { x: 0, y: 1 }, 10); rightMark(rm[3], { x: R, y: T }, { x: -1, y: 0 }, { x: 0, y: 1 }, 10);
      setPt(hR, { x: R, y: PY0 }); setPt(hC, { x: R, y: T });
      place(lbs[0], PX0 + w / 2, PY0 + 18); place(lbs[1], PX0 + w / 2, T - 14); place(lbs[2], PX0 - 11 < 12 ? 12 : PX0 - 11, T + w / 2); place(lbs[3], R + 14, T + w / 2);
      const n = (v) => fm2(api, v), P = sqP(a), S = sqS(a);
      api.emit('m3_', { a: n(a), P: `P = 4a = 4 × ${n(a)} = ${n(P)}`, Pv: n(P), S: `S = a² = ${n(a)}² = ${n(S)}`, Sv: n(S) }, { a, P, S });
    }
    attachDrag(svg, hR, (p) => { a = clamp(snapTo((p.x - PX0) / UN, 0.5), 1, MX); update(); });
    attachDrag(svg, hC, (p) => { a = clamp(snapTo(((p.x - PX0) + (PY0 - p.y)) / 2 / UN, 0.5), 1, MX); update(); });
    stage.appendChild(resetBar(L, () => { a = INIT; update(); }));
    update();
  }

  /* ---- របៀប ៤ ---- */
  const T4 = { A: { x: 50, y: 250 }, B: { x: 250, y: 250 }, C: { x: 150, y: 100 } };
  function mountPA4(stage, api, L) {
    let A = { ...T4.A }, B = { ...T4.B }, C = { ...T4.C };
    const svg = newSvg(stage, L.aria);
    const tri = el('polygon', { fill: 'rgba(245,158,11,.14)', stroke: '#1f2937', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    const ext = line(svg, '#2563eb', 2.5, { 'stroke-dasharray': '6 4' });
    const hl = line(svg, '#dc2626', 2.5, { 'stroke-dasharray': '6 4' });
    const rm = mkRight(svg), foot = dot(svg, '#dc2626', 3.5);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C'), lb = lbl(svg, 'b', { fill: '#2563eb' }), lh = lbl(svg, 'h', { fill: '#dc2626' }), lH = lbl(svg, 'H', { fill: '#dc2626' });
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hC = makeHandle(svg, 'C');
    hA.setAttribute('fill', '#2563eb'); hB.setAttribute('fill', '#2563eb'); hC.setAttribute('fill', '#dc2626');
    function update() {
      const m = triMetrics(A, B, C), cen = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
      setPoly(tri, [A, B, C]); setPt(hA, A); setPt(hB, B); setPt(hC, C);
      [[lA, A], [lB, B], [lC, C]].forEach(([t, p]) => { const u = unitVec(cen, p); place(t, p.x + u.x * 20, p.y + u.y * 20); });
      const hasH = m.h > 4;
      vis(hl, hasH); vis(rm, hasH); vis(foot, hasH); vis(lh, hasH); vis(lH, hasH);
      setLine(hl, C, m.H); setPt(foot, m.H);
      const nrm = hasH ? { x: (C.x - m.H.x) / m.h, y: (C.y - m.H.y) / m.h } : { x: 0, y: -1 };
      if (hasH) rightMark(rm, m.H, { x: m.u.x * (m.t < m.b / 2 ? 1 : -1), y: m.u.y * (m.t < m.b / 2 ? 1 : -1) }, nrm, 9);
      vis(ext, m.outside && hasH);
      if (m.outside) setLine(ext, m.t < 0 ? A : B, m.H);
      place(lb, (A.x + B.x) / 2 - nrm.x * 16, (A.y + B.y) / 2 - nrm.y * 16);
      place(lh, (C.x + m.H.x) / 2 + (m.u.y) * 14, (C.y + m.H.y) / 2 - (m.u.x) * 14); place(lH, m.H.x - nrm.x * 14, m.H.y - nrm.y * 14);
      const n = (v) => fm2(api, v), r2 = (px) => round2(px / UN);
      const AB = r2(m.b), AC = r2(m.AC), BC = r2(m.BC), P = round2(AB + AC + BC), S = round2(m.S / (UN * UN));
      api.emit('m4_', {
        AB: n(AB), AC: n(AC), BC: n(BC), P: `P = AB + AC + BC = ${n(AB)} + ${n(AC)} + ${n(BC)} = ${n(P)}`, Pv: n(P),
        h: n(r2(m.h)), S: `S = b × h ÷ 2 = ${n(S)}`, Sv: n(S), foot: (L.foot || [])[m.outside ? 1 : 0] || ''
      }, { AB, AC, BC, P, S, h: r2(m.h), outside: m.outside && hasH });
    }
    const snap = (p) => ({ x: snapTo(p.x, UN / 2), y: snapTo(p.y, UN / 2) });
    attachDrag(svg, hA, (p) => { A = snap(p); update(); });
    attachDrag(svg, hB, (p) => { B = snap(p); update(); });
    attachDrag(svg, hC, (p) => { C = snap(p); update(); });
    stage.appendChild(resetBar(L, () => { A = { ...T4.A }; B = { ...T4.B }; C = { ...T4.C }; update(); }));
    update();
  }

  Construct2D.register('perimeter-area-g7', withModes([mountPA1, mountPA2, mountPA3, mountPA4]));
  Object.assign(window.Grade7B1, { rectP, rectS, sqP, sqS, lShape, triMetrics });

  /* ---------- ភាសាខ្មែរ (មេរៀនទី ១៦) ---------- */
  const PID = 'perimeter-area-g7';
  const KM_SQ = ' ឯកតាការេ';
  GeoLab.extendI18n('km', {
    figAria: { [PID]: 'បរិមាត្រ និងផ្ទៃក្រឡាពហុកោណ៖ ក្រឡាចត្រង្គឯកតា ចតុកោណកែង ការេ និងត្រីកោណ' },
    figToggle: {
      [PID]: {
        modes: ['១. បរិមាត្រ និងផ្ទៃក្រឡា', '២. ចតុកោណកែង', '៣. ការេ', '៤. ត្រីកោណ'],
        views: ['បរិមាត្រ P', 'ផ្ទៃក្រឡា S', 'ទាំងពីរ'],
        foot: ['ជើងកម្ពស់ H នៅលើ [AB]', 'ជើងកម្ពស់ H នៅក្រៅ [AB] (បន្លាយបាត)']
      }
    },
    quiz: {
      [PID]: { q: 'ត្រីកោណមានបាត $b = 8$ និងកម្ពស់ $h = 5$។ តើផ្ទៃក្រឡា $S$ ស្មើប៉ុន្មាន?', options: ['$40$', '$20$', '$13$'], answer: 1, explain: '$S = \\frac{b \\times h}{2} = \\frac{8 \\times 5}{2} = 20$។' }
    }
  });
  GeoLab.registerLesson({
    id: PID, section: '2d', category: 'polygons', grade: { from: 7, to: 7 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab ១ ទាញចំណុចពណ៌ឱ្យ $P = S$ (បរិមាត្រស្មើផ្ទៃក្រឡាក្នុងតម្លៃ) ហើយសង្កេតថាឯកតាខុសគ្នា' }, test: (r) => r.mode === 1 && r.P === r.S },
      { text: { km: 'ក្នុង Tab ២ ធ្វើចតុកោណកែងមាន $P = 20$ និង $S = 25$ (វាជាការេ!)' }, test: (r) => r.mode === 2 && r.P === 20 && r.S === 25 },
      { text: { km: 'ក្នុង Tab ៣ ទាញការេឱ្យ $a = 7$ ហើយអាន $P = 28$ និង $S = 49$' }, test: (r) => r.mode === 3 && r.a === 7 },
      { text: { km: 'ក្នុង Tab ៤ ទាញ $C$ ឱ្យជើងកម្ពស់ $H$ នៅក្រៅ $[AB]$ ហើយមើលបាតត្រូវបន្លាយ' }, test: (r) => r.mode === 4 && r.outside === true }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាម Tab ដែលបានជ្រើស)',
        rows: [
          { key: 'm1_a', label: 'ទទឹង $a$', unit: KM_UNIT }, { key: 'm1_b', label: 'បណ្តោយ $b$', unit: KM_UNIT }, { key: 'm1_cd', label: 'ជ្រុងកាត់ $c \\times d$' },
          { key: 'm1_P', label: 'បរិមាត្រ $P$' }, { key: 'm1_S', label: 'ផ្ទៃក្រឡា $S$' }, { key: 'm1_cmp', label: 'ប្រៀបធៀប $P$ និង $S$' },
          { key: 'm2_a', label: 'ទទឹង $a$', unit: KM_UNIT }, { key: 'm2_b', label: 'បណ្តោយ $b$', unit: KM_UNIT },
          { key: 'm2_P', label: 'បរិមាត្រ $P$' }, { key: 'm2_Pv', label: '$P$', unit: KM_UNIT },
          { key: 'm2_S', label: 'ផ្ទៃក្រឡា $S$' }, { key: 'm2_Sv', label: '$S$', unit: KM_SQ },
          { key: 'm3_a', label: 'ជ្រុង $a$', unit: KM_UNIT },
          { key: 'm3_P', label: 'បរិមាត្រ $P$' }, { key: 'm3_Pv', label: '$P$', unit: KM_UNIT },
          { key: 'm3_S', label: 'ផ្ទៃក្រឡា $S$' }, { key: 'm3_Sv', label: '$S$', unit: KM_SQ },
          { key: 'm4_AB', label: 'បាត $b = AB$', unit: KM_UNIT }, { key: 'm4_AC', label: '$AC$', unit: KM_UNIT }, { key: 'm4_BC', label: '$BC$', unit: KM_UNIT },
          { key: 'm4_P', label: 'បរិមាត្រ $P$' }, { key: 'm4_Pv', label: '$P$', unit: KM_UNIT },
          { key: 'm4_h', label: 'កម្ពស់ $h$', unit: KM_UNIT }, { key: 'm4_S', label: 'ផ្ទៃក្រឡា $S$' }, { key: 'm4_Sv', label: '$S$', unit: KM_SQ },
          { key: 'm4_foot', label: 'ទីតាំងកម្ពស់' }
        ]
      }
    },
    text: {
      km: {
        title: 'បរិមាត្រ និងផ្ទៃក្រឡាពហុកោណ (មេរៀនទី ១៦)',
        intro: 'មេរៀននេះប្រៀបធៀបបរិមាត្រ $P$ (ប្រវែងខ្សែព័ទ្ធជុំវិញ) និងផ្ទៃក្រឡា $S$ (ចំនួនក្រឡាការេឯកតាខាងក្នុង) ហើយរកធ្វើរូបមន្តរបស់ចតុកោណកែង ការេ និងត្រីកោណ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab ១៖ ទាញ $a, b$ និងជ្រុងកាត់ $c, d$ លើក្រឡាចត្រង្គឯកតា។ ប្តូរប៊ូតុងរវាងបរិមាត្រ $P$ (ចំណុចក្រហមតាមខ្សែ) ផ្ទៃក្រឡា $S$ (ក្រឡាការេ) ឬទាំងពីរ ហើយសង្កេតថា $P$ មិនប្រែពេលកាត់ជ្រុង តែ $S$ ថយ។',
          'Tab ២៖ ទាញកំពូលចតុកោណកែងតាមជំហាន $0{,}5$ ឯកតា ហើយអានរូបមន្ត $P = 2(a + b)$ និង $S = a \\times b$។',
          'Tab ៣៖ ទាញជ្រុង $a$ នៃការេ (រក្សារាងការេជានិច្ច) ហើយអាន $P = 4a$ និង $S = a^2$។',
          'Tab ៤៖ ទាញ $A, B, C$ ហើយមើលបាត $b$ កម្ពស់ $h$ (បន្ទាត់ដាច់ៗកែងនឹងបាត) នៅពេលមុំទាល បាតត្រូវបន្លាយ។'
        ],
        property: 'លក្ខណៈ៖ បរិមាត្រគិតជាឯកតាប្រវែង ហើយផ្ទៃក្រឡាគិតជាឯកតាការេ ដូច្នេះមិនអាចប្រៀបធៀបជាមួយគ្នាផ្ទាល់បានទេ។',
        facts: [
          ['បរិមាត្រ និងផ្ទៃក្រឡា', '$P$ = ប្រវែងខ្សែព័ទ្ធជុំវិញ · $S$ = ចំនួនក្រឡាការេ $1 \\times 1$'],
          ['ចតុកោណកែង', '$P = 2(a + b) \\cdot S = a \\times b$'],
          ['ការេ', '$P = 4a \\cdot S = a^2$'],
          ['ត្រីកោណ', '$P = AB + AC + BC \\cdot S = \\frac{b \\times h}{2}$'],
          ['កម្ពស់ត្រីកោណ', 'កម្ពស់ $h$ កែងនឹងបាត $b$ (ឬបន្លាយបាតពេលមុំទាល)']
        ],
        summary: [
          'ចតុកោណកែង $a = 6,\\ b = 4$៖ $P = 2(6 + 4) = 20$ និង $S = 6 \\times 4 = 24$។',
          'ការេ $a = 5$៖ $P = 4 \\times 5 = 20$ និង $S = 5^2 = 25$។',
          'ត្រីកោណ $b = 8,\\ h = 5$៖ $S = \\frac{8 \\times 5}{2} = 20$។',
          'បរិមាត្រស្មើគ្នា មិនមានន័យថាផ្ទៃក្រឡាស្មើគ្នាទេ។'
        ],
        realLife: 'ការបាញ់ព្រំរបងចម្ការរាប់ជាបរិមាត្រ ចំណែកការស្រោបក្រឡាត្រូវគិតតាមផ្ទៃក្រឡា។'
      }
    }
  });

  /* ---------- English (មេរៀនទី ១៦) ---------- */
  const USQ = ' sq. units';
  GeoLab.extendI18n('en', {
    figAria: { [PID]: 'Perimeter and area of polygons: unit grid, rectangle, square and triangle' },
    figToggle: {
      [PID]: {
        modes: ['1. Perimeter and area', '2. Rectangle', '3. Square', '4. Triangle'],
        views: ['Perimeter P', 'Area S', 'Both'],
        foot: ['Foot H lies on [AB]', 'Foot H lies outside [AB] (base extended)']
      }
    },
    quiz: {
      [PID]: { q: 'A triangle has base $b = 8$ and height $h = 5$. What is its area $S$?', options: ['$40$', '$20$', '$13$'], answer: 1, explain: '$S = \\frac{b \\times h}{2} = \\frac{8 \\times 5}{2} = 20$.' }
    }
  });
  GeoLab.extendLesson('en', PID, {
    challenges: [
      'In Tab 1 drag the coloured points so that $P = S$ (equal in value) and notice the units differ',
      'In Tab 2 make a rectangle with $P = 20$ and $S = 25$ (it is a square!)',
      'In Tab 3 drag the square to $a = 7$ and read $P = 28$ and $S = 49$',
      'In Tab 4 drag $C$ so that the foot $H$ lies outside $[AB]$ and watch the base being extended'
    ],
    live: {
      heading: 'Values change as you drag', hint: 'Drag the coloured points on the figure and watch the values below update instantly (the rows change with the selected tab)',
      rows: [
        { key: 'm1_a', label: 'Width $a$', unit: U }, { key: 'm1_b', label: 'Length $b$', unit: U }, { key: 'm1_cd', label: 'Cut-out $c \\times d$' },
        { key: 'm1_P', label: 'Perimeter $P$' }, { key: 'm1_S', label: 'Area $S$' }, { key: 'm1_cmp', label: 'Compare $P$ and $S$' },
        { key: 'm2_a', label: 'Width $a$', unit: U }, { key: 'm2_b', label: 'Length $b$', unit: U },
        { key: 'm2_P', label: 'Perimeter $P$' }, { key: 'm2_Pv', label: '$P$', unit: U },
        { key: 'm2_S', label: 'Area $S$' }, { key: 'm2_Sv', label: '$S$', unit: USQ },
        { key: 'm3_a', label: 'Side $a$', unit: U },
        { key: 'm3_P', label: 'Perimeter $P$' }, { key: 'm3_Pv', label: '$P$', unit: U },
        { key: 'm3_S', label: 'Area $S$' }, { key: 'm3_Sv', label: '$S$', unit: USQ },
        { key: 'm4_AB', label: 'Base $b = AB$', unit: U }, { key: 'm4_AC', label: '$AC$', unit: U }, { key: 'm4_BC', label: '$BC$', unit: U },
        { key: 'm4_P', label: 'Perimeter $P$' }, { key: 'm4_Pv', label: '$P$', unit: U },
        { key: 'm4_h', label: 'Height $h$', unit: U }, { key: 'm4_S', label: 'Area $S$' }, { key: 'm4_Sv', label: '$S$', unit: USQ },
        { key: 'm4_foot', label: 'Height position' }
      ]
    },
    text: {
      title: 'Perimeter and area of polygons (Lesson 16)',
      intro: 'This lesson compares the perimeter $P$ (length of the boundary) with the area $S$ (number of unit squares inside) and builds the formulas for the rectangle, the square and the triangle.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: drag $a, b$ and the cut-out $c, d$ on the unit grid. Switch between perimeter $P$ (red dots along the boundary), area $S$ (unit squares) or both, and notice that $P$ stays the same when a corner is cut out but $S$ shrinks.',
        'Tab 2: drag the corners of the rectangle in steps of $0.5$ unit and read $P = 2(a + b)$ and $S = a \\times b$.',
        'Tab 3: drag the side $a$ of the square (it always stays a square) and read $P = 4a$ and $S = a^2$.',
        'Tab 4: drag $A, B, C$ and watch the base $b$ and the height $h$ (dashed line perpendicular to the base). For an obtuse angle the base is extended.'
      ],
      property: 'Property: perimeter is measured in units of length and area in square units, so they cannot be compared directly.',
      facts: [
        ['Perimeter and area', '$P$ = length of the boundary · $S$ = number of $1 \\times 1$ unit squares'],
        ['Rectangle', '$P = 2(a + b) \\cdot S = a \\times b$'],
        ['Square', '$P = 4a \\cdot S = a^2$'],
        ['Triangle', '$P = AB + AC + BC \\cdot S = \\frac{b \\times h}{2}$'],
        ['Height of a triangle', 'The height $h$ is perpendicular to the base $b$ (or to its extension for an obtuse angle)']
      ],
      summary: [
        'Rectangle $a = 6,\\ b = 4$: $P = 2(6 + 4) = 20$ and $S = 6 \\times 4 = 24$.',
        'Square $a = 5$: $P = 4 \\times 5 = 20$ and $S = 5^2 = 25$.',
        'Triangle $b = 8,\\ h = 5$: $S = \\frac{8 \\times 5}{2} = 20$.',
        'Equal perimeters do not mean equal areas.'
      ],
      realLife: 'Fencing a field is measured by perimeter, while covering the ground with tiles is measured by area.'
    }
  });

  /* =====================================================================
     មេរៀនទី ១៧៖ រង្វង់ (circle-basics-g7) — ៤ របៀប:
       ១) ធាតុនៃរង្វង់  ២) បរិមាត្រ និងផ្ទៃក្រឡាថាស  ៣) មុំផ្ចិត និងប្រវែងធ្នូ  ៤) ផ្ទៃក្រឡាចម្រៀកថាស
     ===================================================================== */
  const CX = 200, CY = 150, RMAX = 5;
  const circC = (r) => 2 * Math.PI * r;
  const circS = (r) => Math.PI * r * r;
  const arcLen = (r, a) => 2 * Math.PI * r * a / 360;
  const sectorS = (r, a) => Math.PI * r * r * a / 360;
  /** ប្រវែងអង្កត់ធ្នូ ដែលជាប់មុំផ្ចិត θ (°) */
  const chordLen = (r, th) => 2 * r * Math.sin(th * D / 2);
  /** ផលដកមុំ (°) ធ្វើឱ្យចូលចន្លោះ (−180, 180] */
  const angDiff = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d <= -180) d += 360; return d; };
  const onC = (r, deg) => ({ x: CX + r * UN * Math.cos(deg * D), y: CY - r * UN * Math.sin(deg * D) });
  const degOf = (p) => Math.atan2(CY - p.y, p.x - CX) / D;
  const arcD = (R, a0, a1, sweepCcw) => {            // ធ្នូពីមុំ a0 ទៅ a1 (°) កាំ R px
    const s = { x: CX + R * Math.cos(a0 * D), y: CY - R * Math.sin(a0 * D) }, e = { x: CX + R * Math.cos(a1 * D), y: CY - R * Math.sin(a1 * D) };
    const span = Math.abs(a1 - a0);
    return `M ${s.x} ${s.y} A ${R} ${R} 0 ${span > 180 ? 1 : 0} ${sweepCcw ? 0 : 1} ${e.x} ${e.y}`;
  };
  const dN = (api, v) => fm2(api, v) + '°';

  function baseCircle(svg, fill) {
    return el('circle', { cx: CX, cy: CY, fill: fill || 'rgba(37,99,235,.08)', stroke: '#64748b', 'stroke-width': 2 }, svg);
  }
  const setR = (c, r) => c.setAttribute('r', r * UN);

  /* ---- របៀប ១ ---- */
  function mountCB1(stage, api, L) {
    const INIT = { r: 3, phi: 30, beta: 140, view: 5 };
    let r = INIT.r, phi = INIT.phi, beta = INIT.beta, view = INIT.view;
    const svg = newSvg(stage, L.aria);
    const circ = baseCircle(svg); setR(circ, r);
    const arc = el('path', { fill: 'none', stroke: '#f59e0b', 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
    const diam = line(svg, '#2563eb', 3.5), rad = line(svg, '#dc2626', 3.5), chord = line(svg, '#059669', 3.5);
    const ring = el('circle', { cx: CX, cy: CY, r: 11, fill: 'none', stroke: '#dc2626', 'stroke-width': 2.5 }, svg);
    const O = dot(svg, '#1f2937', 4.5); setPt(O, { x: CX, y: CY });
    const lO = lbl(svg, 'O'), lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lr = lbl(svg, 'r', { fill: '#dc2626' }), lD = lbl(svg, 'D', { fill: '#2563eb' });
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B');
    hA.setAttribute('fill', '#dc2626'); hB.setAttribute('fill', '#f59e0b');
    function update() {
      const A = onC(r, phi), B = onC(r, beta), A2 = onC(r, phi + 180), d = angDiff(phi, beta), th = Math.abs(d);
      setR(circ, r); setPt(hA, A); setPt(hB, B);
      setLine(rad, { x: CX, y: CY }, A); setLine(diam, A, A2); setLine(chord, A, B);
      arc.setAttribute('d', th < 0.5 ? '' : arcD(r * UN, phi, phi + d, d > 0));
      vis(ring, view === 0 || view === 5); vis(rad, view === 1 || view === 5); vis(lr, view === 1 || view === 5);
      vis(diam, view === 2 || view === 5); vis(lD, view === 2 || view === 5);
      vis(chord, view === 3 || view === 5); vis(arc, view === 4 || view === 5);
      const u = { x: Math.cos(phi * D), y: -Math.sin(phi * D) };
      place(lO, CX - 14, CY + 14); place(lA, A.x + u.x * 20, A.y + u.y * 20);
      const ub = { x: Math.cos(beta * D), y: -Math.sin(beta * D) }; place(lB, B.x + ub.x * 20, B.y + ub.y * 20);
      place(lr, (CX + A.x) / 2 - u.y * 14, (CY + A.y) / 2 + u.x * 14);
      place(lD, A2.x - u.x * 20, A2.y - u.y * 20);
      const n = (v) => fm2(api, v), ch = chordLen(r, th), al = arcLen(r, th);
      api.emit('m1_', {
        r: n(r), D: `D = 2r = 2 × ${n(r)} = ${n(2 * r)}`, chord: n(ch), theta: dN(api, th), arc: n(al),
        show: (L.views || [])[view] || ''
      }, { r, D: 2 * r, chord: ch, theta: th, arc: al, view });
    }
    attachDrag(svg, hA, (p) => { r = clamp(snapTo(Math.hypot(p.x - CX, p.y - CY) / UN, 0.5), 1, RMAX); phi = snapTo(degOf(p), 5); update(); });
    attachDrag(svg, hB, (p) => { beta = snapTo(degOf(p), 5); update(); });
    const btns = (L.views || []).map((s, i) => mkBtn(s, () => { view = i; sync(); update(); }));
    const sync = () => btns.forEach((x, i) => x.setAttribute('aria-pressed', String(i === view)));
    stage.appendChild(resetBar(L, () => { r = INIT.r; phi = INIT.phi; beta = INIT.beta; view = INIT.view; sync(); update(); }, btns));
    sync(); update();
  }

  /* ---- របៀប ២ ---- */
  function mountCB2(stage, api, L) {
    const INIT = 3;
    let r = INIT;
    const svg = newSvg(stage, L.aria);
    const disc = el('circle', { cx: CX, cy: CY, fill: 'rgba(37,99,235,.16)', stroke: '#dc2626', 'stroke-width': 5 }, svg);
    const rad = line(svg, '#2563eb', 3.5), diam = line(svg, '#7c3aed', 2, { 'stroke-dasharray': '6 4' });
    const O = dot(svg, '#1f2937', 4.5); setPt(O, { x: CX, y: CY });
    const lr = lbl(svg, 'r', { fill: '#2563eb' }), lO = lbl(svg, 'O'), lD = lbl(svg, 'D', { fill: '#7c3aed' });
    const hR = makeHandle(svg, 'r'), hT = makeHandle(svg, 'r');
    hR.setAttribute('fill', '#2563eb'); hT.setAttribute('fill', '#7c3aed');
    function update() {
      setR(disc, r); setPt(hR, { x: CX + r * UN, y: CY }); setPt(hT, { x: CX, y: CY - r * UN });
      setLine(rad, { x: CX, y: CY }, { x: CX + r * UN, y: CY }); setLine(diam, { x: CX, y: CY - r * UN }, { x: CX, y: CY + r * UN });
      place(lr, CX + r * UN / 2, CY + 16); place(lO, CX - 14, CY + 14); place(lD, CX - 14, CY + r * UN * 0.55);
      const n = (v) => fm2(api, v), C = circC(r), S = circS(r);
      api.emit('m2_', {
        r: n(r), D: `D = 2r = 2 × ${n(r)} = ${n(2 * r)}`,
        C: `C = 2πr = 2 × π × ${n(r)} ≈ ${n(C)}`, Cd: `C = πD = π × ${n(2 * r)} ≈ ${n(C)}`, Cv: n(C),
        S: `S = πr² = π × ${n(r)}² ≈ ${n(S)}`, Sv: n(S)
      }, { r, D: 2 * r, C, S });
    }
    const sr = (p) => clamp(snapTo(Math.hypot(p.x - CX, p.y - CY) / UN, 0.5), 1, RMAX);
    attachDrag(svg, hR, (p) => { r = sr(p); update(); });
    attachDrag(svg, hT, (p) => { r = sr(p); update(); });
    stage.appendChild(resetBar(L, () => { r = INIT; update(); }));
    update();
  }

  /* ---- របៀប ៣ និង ៤ (រូបរួម: មុំផ្ចិត α និងកាំ r) ---- */
  function mountSectorMode(sector) {
    return function (stage, api, L) {
      const INIT = { r: 4, a: sector ? 120 : 90 };
      let r = INIT.r, a = INIT.a;
      const pre = sector ? 'm4_' : 'm3_';
      const svg = newSvg(stage, L.aria);
      const circ = baseCircle(svg, 'rgba(148,163,184,.10)'); setR(circ, r);
      const wedge = el('path', { fill: 'rgba(245,158,11,.38)', stroke: 'none' }, svg);
      const arc = el('path', { fill: 'none', stroke: '#f59e0b', 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
      const r1 = line(svg, '#dc2626', 3), r2 = line(svg, '#dc2626', 3);
      const mark = el('path', { fill: 'none', stroke: '#1f2937', 'stroke-width': 2 }, svg);
      const O = dot(svg, '#1f2937', 4.5); setPt(O, { x: CX, y: CY });
      const lO = lbl(svg, 'O'), lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lr = lbl(svg, 'r', { fill: '#dc2626' }), la = lbl(svg, 'α', { fill: '#1f2937' });
      const hR = makeHandle(svg, 'r'), hA = makeHandle(svg, 'α');
      hR.setAttribute('fill', '#dc2626'); hA.setAttribute('fill', '#f59e0b');
      function update() {
        const A = onC(r, 0), B = onC(r, a), R = r * UN;
        setR(circ, r); setPt(hR, A); setPt(hA, B);
        setLine(r1, { x: CX, y: CY }, A); setLine(r2, { x: CX, y: CY }, B);
        const ad = arcD(R, 0, a, true);
        arc.setAttribute('d', ad); mark.setAttribute('d', arcD(14, 0, a, true));
        wedge.setAttribute('d', ad.replace(/^M [^A]*/, `M ${CX} ${CY} L ${A.x} ${A.y} `) + ' Z');
        vis(wedge, sector);
        const lab = { x: CX + 30 * Math.cos(a * D / 2), y: CY - 30 * Math.sin(a * D / 2) };
        place(lO, CX - 14, CY + 14); place(lA, A.x + 18, A.y + 4); place(lB, B.x + 20 * Math.cos(a * D), B.y - 20 * Math.sin(a * D));
        place(lr, CX + R / 2, CY + 16); place(la, lab.x, lab.y);
        const n = (v) => fm2(api, v), C = circC(r), Lv = arcLen(r, a), S = sectorS(r, a), fr = `${n(a)}/360 = ${n(a / 360)}`;
        if (sector) api.emit(pre, {
          r: n(r), alpha: dN(api, a), frac: fr, Sfull: `πr² = π × ${n(r)}² ≈ ${n(circS(r))}`,
          S: `S = πr² × α/360° = π × ${n(r)}² × ${n(a)}/360 ≈ ${n(S)}`, Sv: n(S)
        }, { r, alpha: a, S, L: Lv });
        else api.emit(pre, {
          r: n(r), alpha: dN(api, a), frac: fr, C: `C = 2πr = 2 × π × ${n(r)} ≈ ${n(C)}`,
          L: `L = 2πr × α/360° = 2 × π × ${n(r)} × ${n(a)}/360 ≈ ${n(Lv)}`, Lv: n(Lv)
        }, { r, alpha: a, S, L: Lv });
      }
      attachDrag(svg, hR, (p) => { r = clamp(snapTo(Math.hypot(p.x - CX, p.y - CY) / UN, 0.5), 1.5, RMAX); update(); });
      attachDrag(svg, hA, (p) => { const d = degOf(p); a = clamp(snapTo(d < 0 ? d + 360 : d, 5), 30, 330); update(); });
      stage.appendChild(resetBar(L, () => { r = INIT.r; a = INIT.a; update(); }));
      update();
    };
  }

  Construct2D.register('circle-basics-g7', withModes([mountCB1, mountCB2, mountSectorMode(false), mountSectorMode(true)]));
  Object.assign(window.Grade7B1, { circC, circS, arcLen, sectorS, chordLen, angDiff });

  /* ---------- ភាសាខ្មែរ (មេរៀនទី ១៧) ---------- */
  const CID = 'circle-basics-g7';
  GeoLab.extendI18n('km', {
    figAria: { [CID]: 'រង្វង់៖ ធាតុនៃរង្វង់ បរិមាត្រ ផ្ទៃក្រឡាថាស មុំផ្ចិត ប្រវែងធ្នូ និងចម្រៀកថាស' },
    figToggle: {
      [CID]: {
        modes: ['១. ធាតុនៃរង្វង់', '២. បរិមាត្រ និងផ្ទៃថាស', '៣. មុំផ្ចិត និងធ្នូ', '៤. ចម្រៀកថាស'],
        views: ['ផ្ចិត O', 'កាំ r', 'អង្កត់ផ្ចិត D', 'អង្កត់ធ្នូ', 'ធ្នូ', 'ទាំងអស់']
      }
    },
    quiz: {
      [CID]: { q: 'ចម្រៀកថាសមានកាំ $r = 6$ និងមុំផ្ចិត $\\alpha = 90^\\circ$។ តើផ្ទៃក្រឡា $S$ ស្មើប៉ុន្មាន?', options: ['$9\\pi$', '$36\\pi$', '$3\\pi$'], answer: 0, explain: '$S = \\pi r^2 \\times \\frac{\\alpha}{360^\\circ} = \\pi \\times 6^2 \\times \\frac{90^\\circ}{360^\\circ} = 9\\pi$។' }
    }
  });
  GeoLab.registerLesson({
    id: CID, section: '2d', category: 'circles', grade: { from: 7, to: 7 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab ១ ទាញចំណុច $B$ ឱ្យអង្កត់ធ្នូ $AB$ ក្លាយជាអង្កត់ផ្ចិត (ស្មើ $D = 2r$)' }, test: (r) => r.mode === 1 && Math.abs(r.theta - 180) < 0.01 },
      { text: { km: 'ក្នុង Tab ២ ទាញកាំ $r = 4$ ហើយអាន $C \\approx 25{,}13$ និង $S \\approx 50{,}27$' }, test: (r) => r.mode === 2 && r.r === 4 },
      { text: { km: 'ក្នុង Tab ៣ ធ្វើឱ្យធ្នូជាកន្លះរង្វង់ $\\alpha = 180^\\circ$ ហើយប្រៀបធៀប $L$ នឹង $\\frac{C}{2}$' }, test: (r) => r.mode === 3 && r.alpha === 180 },
      { text: { km: 'ក្នុង Tab ៤ ធ្វើឱ្យ $r = 3$ និង $\\alpha = 120^\\circ$ (ចម្រៀកថាសមួយភាគបីនៃថាស)' }, test: (r) => r.mode === 4 && r.r === 3 && r.alpha === 120 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាម Tab ដែលបានជ្រើស)',
        rows: [
          { key: 'm1_r', label: 'កាំ $r$', unit: KM_UNIT }, { key: 'm1_D', label: 'អង្កត់ផ្ចិត $D$' }, { key: 'm1_chord', label: 'អង្កត់ធ្នូ $AB$', unit: KM_UNIT },
          { key: 'm1_theta', label: 'មុំផ្ចិតនៃធ្នូ' }, { key: 'm1_arc', label: 'ប្រវែងធ្នូ $AB$', unit: KM_UNIT }, { key: 'm1_show', label: 'កំពុងបង្ហាញ' },
          { key: 'm2_r', label: 'កាំ $r$', unit: KM_UNIT }, { key: 'm2_D', label: 'អង្កត់ផ្ចិត $D$' },
          { key: 'm2_C', label: 'បរិមាត្រ $C$' }, { key: 'm2_Cd', label: 'បរិមាត្រ $C$ (តាម $D$)' }, { key: 'm2_Cv', label: '$C$', unit: KM_UNIT },
          { key: 'm2_S', label: 'ផ្ទៃក្រឡា $S$' }, { key: 'm2_Sv', label: '$S$', unit: KM_SQ },
          { key: 'm3_r', label: 'កាំ $r$', unit: KM_UNIT }, { key: 'm3_alpha', label: 'មុំផ្ចិត $\\alpha$' }, { key: 'm3_frac', label: 'សមាមាត្រ $\\frac{\\alpha}{360^\\circ}$' },
          { key: 'm3_C', label: 'បរិមាត្រ $C$' }, { key: 'm3_L', label: 'ប្រវែងធ្នូ $L$' }, { key: 'm3_Lv', label: '$L$', unit: KM_UNIT },
          { key: 'm4_r', label: 'កាំ $r$', unit: KM_UNIT }, { key: 'm4_alpha', label: 'មុំផ្ចិត $\\alpha$' }, { key: 'm4_frac', label: 'សមាមាត្រ $\\frac{\\alpha}{360^\\circ}$' },
          { key: 'm4_Sfull', label: 'ផ្ទៃថាសទាំងមូល' }, { key: 'm4_S', label: 'ផ្ទៃចម្រៀកថាស $S$' }, { key: 'm4_Sv', label: '$S$', unit: KM_SQ }
        ]
      }
    },
    text: {
      km: {
        title: 'រង្វង់ បរិមាត្រ ផ្ទៃក្រឡា និងចម្រៀកថាស (មេរៀនទី ១៧)',
        intro: 'មេរៀននេះស្គាល់ធាតុនៃរង្វង់ (ផ្ចិត កាំ អង្កត់ផ្ចិត អង្កត់ធ្នូ ធ្នូ) រួចរកបរិមាត្រ ផ្ទៃក្រឡាថាស ប្រវែងធ្នូ និងផ្ទៃក្រឡាចម្រៀកថាស។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab ១៖ ទាញ $A$ ដើម្បីប្តូរកាំ $r$ ហើយទាញ $B$ ដើម្បីប្តូរអង្កត់ធ្នូ និងធ្នូ។ ចុចប៊ូតុងដើម្បីបង្ហាញធាតុនីមួយៗ ហើយសង្កេតថា $D = 2r$។',
          'Tab ២៖ ទាញកាំ $r$ ហើយអានបរិមាត្រ $C = 2\\pi r$ និងផ្ទៃក្រឡា $S = \\pi r^2$។',
          'Tab ៣៖ ទាញ $\\alpha$ និង $r$ ហើយមើលធ្នូពណ៌លឿង៖ $L = 2\\pi r \\times \\frac{\\alpha}{360^\\circ}$។',
          'Tab ៤៖ ទាញ $\\alpha$ និង $r$ ហើយមើលចម្រៀកថាសដែលផាត់ពណ៌៖ $S = \\pi r^2 \\times \\frac{\\alpha}{360^\\circ}$។'
        ],
        property: 'លក្ខណៈ៖ អង្កត់ផ្ចិតជាអង្កត់ធ្នូវែងបំផុត ហើយស្មើពីរដងនៃកាំ ($D = 2r$)។',
        facts: [
          ['អង្កត់ផ្ចិត', '$D = 2r$'],
          ['បរិមាត្រ', '$C = 2\\pi r = \\pi D$'],
          ['ផ្ទៃក្រឡាថាស', '$S = \\pi r^2$'],
          ['ប្រវែងធ្នូ', '$L = 2\\pi r \\times \\frac{\\alpha}{360^\\circ}$'],
          ['ផ្ទៃចម្រៀកថាស', '$S = \\pi r^2 \\times \\frac{\\alpha}{360^\\circ}$']
        ],
        summary: [
          'រង្វង់ $r = 3$៖ $D = 6$, $C = 2\\pi \\times 3 = 6\\pi$ និង $S = \\pi \\times 3^2 = 9\\pi$។',
          'ធ្នូ $r = 4,\\ \\alpha = 90^\\circ$៖ $L = 2\\pi \\times 4 \\times \\frac{90^\\circ}{360^\\circ} = 2\\pi$។',
          'ចម្រៀកថាស $r = 3,\\ \\alpha = 120^\\circ$៖ $S = \\pi \\times 3^2 \\times \\frac{120^\\circ}{360^\\circ} = 3\\pi$។',
          'ពេល $\\alpha = 360^\\circ$ ធ្នូក្លាយជាបរិមាត្រ ហើយចម្រៀកថាសក្លាយជាថាសទាំងមូល។'
        ],
        realLife: 'ឡានបត់ជុំរង្វង់មូលរាប់ប្រវែងធ្នូ ហើយចម្រៀកនំភីហ្សាជាចម្រៀកថាស។'
      }
    }
  });

  /* ---------- English (មេរៀនទី ១៧) ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [CID]: 'Circle: elements of a circle, circumference, area of a disc, central angle, arc length and sector' },
    figToggle: {
      [CID]: {
        modes: ['1. Elements', '2. Circumference & area', '3. Central angle & arc', '4. Sector'],
        views: ['Centre O', 'Radius r', 'Diameter D', 'Chord', 'Arc', 'All']
      }
    },
    quiz: {
      [CID]: { q: 'A sector has radius $r = 6$ and central angle $\\alpha = 90^\\circ$. What is its area $S$?', options: ['$9\\pi$', '$36\\pi$', '$3\\pi$'], answer: 0, explain: '$S = \\pi r^2 \\times \\frac{\\alpha}{360^\\circ} = \\pi \\times 6^2 \\times \\frac{90^\\circ}{360^\\circ} = 9\\pi$.' }
    }
  });
  GeoLab.extendLesson('en', CID, {
    challenges: [
      'In Tab 1 drag $B$ so that the chord $AB$ becomes a diameter (equal to $D = 2r$)',
      'In Tab 2 drag the radius to $r = 4$ and read $C \\approx 25.13$ and $S \\approx 50.27$',
      'In Tab 3 make the arc a half circle $\\alpha = 180^\\circ$ and compare $L$ with $\\frac{C}{2}$',
      'In Tab 4 set $r = 3$ and $\\alpha = 120^\\circ$ (a sector that is one third of the disc)'
    ],
    live: {
      heading: 'Values change as you drag', hint: 'Drag the coloured points on the figure and watch the values below update instantly (the rows change with the selected tab)',
      rows: [
        { key: 'm1_r', label: 'Radius $r$', unit: U }, { key: 'm1_D', label: 'Diameter $D$' }, { key: 'm1_chord', label: 'Chord $AB$', unit: U },
        { key: 'm1_theta', label: 'Central angle of the arc' }, { key: 'm1_arc', label: 'Arc length $AB$', unit: U }, { key: 'm1_show', label: 'Showing' },
        { key: 'm2_r', label: 'Radius $r$', unit: U }, { key: 'm2_D', label: 'Diameter $D$' },
        { key: 'm2_C', label: 'Circumference $C$' }, { key: 'm2_Cd', label: 'Circumference $C$ (via $D$)' }, { key: 'm2_Cv', label: '$C$', unit: U },
        { key: 'm2_S', label: 'Area $S$' }, { key: 'm2_Sv', label: '$S$', unit: USQ },
        { key: 'm3_r', label: 'Radius $r$', unit: U }, { key: 'm3_alpha', label: 'Central angle $\\alpha$' }, { key: 'm3_frac', label: 'Ratio $\\frac{\\alpha}{360^\\circ}$' },
        { key: 'm3_C', label: 'Circumference $C$' }, { key: 'm3_L', label: 'Arc length $L$' }, { key: 'm3_Lv', label: '$L$', unit: U },
        { key: 'm4_r', label: 'Radius $r$', unit: U }, { key: 'm4_alpha', label: 'Central angle $\\alpha$' }, { key: 'm4_frac', label: 'Ratio $\\frac{\\alpha}{360^\\circ}$' },
        { key: 'm4_Sfull', label: 'Whole disc area' }, { key: 'm4_S', label: 'Sector area $S$' }, { key: 'm4_Sv', label: '$S$', unit: USQ }
      ]
    },
    text: {
      title: 'Circle: circumference, area and sector (Lesson 17)',
      intro: 'This lesson names the elements of a circle (centre, radius, diameter, chord, arc) and then finds the circumference, the area of the disc, the arc length and the area of a sector.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: drag $A$ to change the radius $r$ and drag $B$ to change the chord and the arc. Press the buttons to show each element and notice that $D = 2r$.',
        'Tab 2: drag the radius $r$ and read the circumference $C = 2\\pi r$ and the area $S = \\pi r^2$.',
        'Tab 3: drag $\\alpha$ and $r$ and watch the yellow arc: $L = 2\\pi r \\times \\frac{\\alpha}{360^\\circ}$.',
        'Tab 4: drag $\\alpha$ and $r$ and watch the shaded sector: $S = \\pi r^2 \\times \\frac{\\alpha}{360^\\circ}$.'
      ],
      property: 'Property: the diameter is the longest chord and is twice the radius ($D = 2r$).',
      facts: [
        ['Diameter', '$D = 2r$'],
        ['Circumference', '$C = 2\\pi r = \\pi D$'],
        ['Area of a disc', '$S = \\pi r^2$'],
        ['Arc length', '$L = 2\\pi r \\times \\frac{\\alpha}{360^\\circ}$'],
        ['Area of a sector', '$S = \\pi r^2 \\times \\frac{\\alpha}{360^\\circ}$']
      ],
      summary: [
        'Circle $r = 3$: $D = 6$, $C = 2\\pi \\times 3 = 6\\pi$ and $S = \\pi \\times 3^2 = 9\\pi$.',
        'Arc $r = 4,\\ \\alpha = 90^\\circ$: $L = 2\\pi \\times 4 \\times \\frac{90^\\circ}{360^\\circ} = 2\\pi$.',
        'Sector $r = 3,\\ \\alpha = 120^\\circ$: $S = \\pi \\times 3^2 \\times \\frac{120^\\circ}{360^\\circ} = 3\\pi$.',
        'When $\\alpha = 360^\\circ$ the arc becomes the circumference and the sector becomes the whole disc.'
      ],
      realLife: 'A car turning on a round track travels an arc length, and a slice of pizza is a sector.'
    }
  });

  /* =====================================================================
     មេរៀនទី ១៨៖ មាឌ និងផ្ទៃក្រឡានៃសូលីត (solids-basics-g7) — ៤ របៀប:
       ១) ស្គាល់សូលីត (គូប ប្រលេពីប៉ែតកែង ស៊ីឡាំង)  ២) គូប  ៣) ប្រលេពីប៉ែតកែង  ៤) ស៊ីឡាំង
     ===================================================================== */
  const SK = 24, SOX = 100, SOY = 255, DEPX = 0.5 * Math.cos(40 * D), DEPY = 0.5 * Math.sin(40 * D);
  const sProj = (x, y, z) => ({ x: SOX + (x + y * DEPX) * SK, y: SOY - (z + y * DEPY) * SK });
  const CYX = 200, CYY = 250, KC = 22, RYF = 0.32;
  const cubeSL = (a) => 4 * a * a, cubeST = (a) => 6 * a * a, cubeV = (a) => a * a * a;
  const boxSL = (a, b, c) => 2 * (a + b) * c, boxST = (a, b, c) => 2 * (a * b + b * c + c * a), boxV = (a, b, c) => a * b * c;
  const cylSL = (r, h) => 2 * Math.PI * r * h, cylST = (r, h) => 2 * Math.PI * r * (h + r), cylV = (r, h) => Math.PI * r * r * h;
  const F_BASE = 'rgba(37,99,235,.38)', F_LAT = 'rgba(245,158,11,.40)', F_NONE = 'rgba(148,163,184,.10)', F_CLEAR = 'rgba(0,0,0,0)';

  /** រូបសូលីត: គូប/ប្រលេពីប៉ែតកែង (ការព្យាករទ្រេត) និងស៊ីឡាំង — គូរម្តង រួចបង្ហាញ/លាក់តាមប្រភេទ */
  function makeSolidView(svg) {
    const poly = () => el('polygon', { stroke: '#475569', 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
    const hid = () => line(svg, '#64748b', 1.8, { 'stroke-dasharray': '5 4' });
    const bot = poly(); bot.setAttribute('stroke-dasharray', '5 4');
    const hl = [hid(), hid(), hid()];
    const front = poly(), right = poly(), top = poly();
    const hLine = line(svg, '#dc2626', 4);
    const cBot = el('ellipse', { stroke: '#475569', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg);
    const cBody = el('path', { stroke: '#475569', 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
    const cTop = el('ellipse', { stroke: '#475569', 'stroke-width': 2 }, svg);
    const axis = line(svg, '#dc2626', 4, { 'stroke-dasharray': '7 5' }), rad = line(svg, '#2563eb', 4);
    const t1 = lbl(svg, '', { fill: '#2563eb' }), t2 = lbl(svg, '', { fill: '#059669' }), t3 = lbl(svg, '', { fill: '#dc2626' });
    const boxEls = [bot, ...hl, front, right, top, hLine], cylEls = [cBot, cBody, cTop, axis, rad];
    return {
      /** kind 0 គូប · 1 ប្រលេពីប៉ែតកែង · 2 ស៊ីឡាំង; d = {a,b,c,r,h}; fl = {base,height,lateral} */
      draw(kind, d, fl) {
        boxEls.forEach((n) => vis(n, kind < 2)); cylEls.forEach((n) => vis(n, kind === 2));
        const lat = fl.lateral ? F_LAT : F_NONE, bas = fl.base ? F_BASE : F_NONE;
        if (kind < 2) {
          const a = d.a, b = kind === 0 ? d.a : d.b, c = kind === 0 ? d.a : d.c;
          const P = (x, y, z) => sProj(x, y, z);
          const pts = (arr) => arr.map((p) => `${p.x},${p.y}`).join(' ');
          bot.setAttribute('points', pts([P(0, 0, 0), P(a, 0, 0), P(a, b, 0), P(0, b, 0)])); bot.setAttribute('fill', fl.base ? F_BASE : F_CLEAR);
          front.setAttribute('points', pts([P(0, 0, 0), P(a, 0, 0), P(a, 0, c), P(0, 0, c)])); front.setAttribute('fill', lat);
          right.setAttribute('points', pts([P(a, 0, 0), P(a, b, 0), P(a, b, c), P(a, 0, c)])); right.setAttribute('fill', lat);
          top.setAttribute('points', pts([P(0, 0, c), P(a, 0, c), P(a, b, c), P(0, b, c)])); top.setAttribute('fill', bas);
          setLine(hl[0], P(0, 0, 0), P(0, b, 0)); setLine(hl[1], P(0, b, 0), P(a, b, 0)); setLine(hl[2], P(0, b, 0), P(0, b, c));
          setLine(hLine, P(a, 0, 0), P(a, 0, c)); vis(hLine, !!fl.height);
          const m1 = mid(P(0, 0, 0), P(a, 0, 0)), m2 = mid(P(a, 0, 0), P(a, b, 0)), m3 = mid(P(0, 0, 0), P(0, 0, c));
          t1.textContent = 'a'; place(t1, m1.x, m1.y + 18);
          t2.textContent = kind === 0 ? 'a' : 'b'; place(t2, m2.x + 16, m2.y + 10);
          t3.textContent = kind === 0 ? 'a' : 'c'; place(t3, m3.x - 14, m3.y);
          vis(t2, true); vis(t3, true);
          return { p1: P(a, 0, 0), p2: kind === 0 ? P(0, 0, a) : P(0, 0, c), p3: P(a, b, c) };
        }
        const rx = d.r * KC, ry = rx * RYF, yb = CYY, yt = CYY - d.h * KC;
        const setE = (e, cy, f) => { e.setAttribute('cx', CYX); e.setAttribute('cy', cy); e.setAttribute('rx', rx); e.setAttribute('ry', ry); e.setAttribute('fill', f); };
        setE(cBot, yb, fl.base ? F_BASE : F_CLEAR); setE(cTop, yt, bas);
        cBot.setAttribute('stroke-dasharray', '5 4');
        cBody.setAttribute('d', `M ${CYX - rx} ${yt} L ${CYX - rx} ${yb} A ${rx} ${ry} 0 0 0 ${CYX + rx} ${yb} L ${CYX + rx} ${yt} A ${rx} ${ry} 0 0 1 ${CYX - rx} ${yt} Z`);
        cBody.setAttribute('fill', lat);
        setLine(axis, { x: CYX, y: yb }, { x: CYX, y: yt }); vis(axis, !!fl.height);
        setLine(rad, { x: CYX, y: yb }, { x: CYX + rx, y: yb }); vis(rad, !!fl.base);
        t1.textContent = 'r'; place(t1, CYX + rx / 2, yb + 18);
        t3.textContent = 'h'; place(t3, CYX + 14, (yb + yt) / 2);
        vis(t2, false); vis(t3, true);
        return { p1: { x: CYX + rx, y: yb }, p2: { x: CYX, y: yt }, p3: { x: CYX, y: yt } };
      }
    };
  }
  const clampStep = (v, lo, hi) => clamp(snapTo(v, 0.5), lo, hi);
  const depthOf = (p, a, c) => {            // b ពីចំណុចអូស ដោយចាត់ចំណុច P(a,0,c) ជាគោល
    const vx = p.x - (SOX + a * SK), vy = p.y - (SOY - c * SK), dx = DEPX * SK, dy = -DEPY * SK;
    return (vx * dx + vy * dy) / (dx * dx + dy * dy);
  };

  /* ---- របៀប ១ ---- */
  function mountSB1(stage, api, L) {
    const INIT = () => ({ kind: 0, view: 3, a: 3, b: 3, c: 2, r: 2, h: 3, ca: 4 });
    let s = INIT();
    const svg = newSvg(stage, L.aria);
    const sv = makeSolidView(svg);
    const h1 = makeHandle(svg, 'x'), h2 = makeHandle(svg, 'y');
    h1.setAttribute('fill', '#2563eb'); h2.setAttribute('fill', '#dc2626');
    function update() {
      const fl = { base: s.view === 0 || s.view === 3, height: s.view === 1 || s.view === 3, lateral: s.view === 2 || s.view === 3 };
      const pos = sv.draw(s.kind, s.kind === 2 ? { r: s.r, h: s.h } : (s.kind === 0 ? { a: s.a } : { a: s.ca, b: 3, c: s.c }), fl);
      setPt(h1, pos.p1); setPt(h2, pos.p2);
      const n = (v) => fm2(api, v);
      const dims = s.kind === 0 ? `a = ${n(s.a)}` : (s.kind === 1 ? `a = ${n(s.ca)}, b = 3, c = ${n(s.c)}` : `r = ${n(s.r)}, h = ${n(s.h)}`);
      api.emit('m1_', { solid: (L.solids || [])[s.kind] || '', dims, base: (L.bases || [])[s.kind] || '', show: (L.elems || [])[s.view] || '' }, { kind: s.kind, view: s.view, a: s.a, c: s.c, r: s.r, h: s.h });
    }
    attachDrag(svg, h1, (p) => {
      if (s.kind === 0) s.a = clampStep((p.x - SOX) / SK, 1, 6);
      else if (s.kind === 1) s.ca = clampStep((p.x - SOX) / SK, 1, 6);
      else s.r = clampStep((p.x - CYX) / KC, 1, 4);
      update();
    });
    attachDrag(svg, h2, (p) => {
      if (s.kind === 0) s.a = clampStep((SOY - p.y) / SK, 1, 6);
      else if (s.kind === 1) s.c = clampStep((SOY - p.y) / SK, 1, 5);
      else s.h = clampStep((CYY - p.y) / KC, 1, 6);
      update();
    });
    const bar = document.createElement('div'); bar.className = 'fig-controls';
    const kb = (L.solids || []).map((t, i) => mkBtn(t, () => { s.kind = i; sync(); update(); }));
    kb.forEach((b) => bar.appendChild(b));
    const eb = (L.elems || []).map((t, i) => mkBtn(t, () => { s.view = i; sync(); update(); }));
    const sync = () => { kb.forEach((b, i) => b.setAttribute('aria-pressed', String(i === s.kind))); eb.forEach((b, i) => b.setAttribute('aria-pressed', String(i === s.view))); };
    stage.appendChild(bar);
    stage.appendChild(resetBar(L, () => { s = INIT(); sync(); update(); }, eb));
    sync(); update();
  }

  /* ---- របៀប ២ (គូប) ---- */
  function mountSB2(stage, api, L) {
    const INIT = 3; let a = INIT;
    const svg = newSvg(stage, L.aria), sv = makeSolidView(svg);
    const hA = makeHandle(svg, 'a'), hT = makeHandle(svg, 'a');
    hA.setAttribute('fill', '#2563eb'); hT.setAttribute('fill', '#7c3aed');
    function update() {
      const pos = sv.draw(0, { a }, { base: true, height: true, lateral: true });
      setPt(hA, pos.p1); setPt(hT, pos.p2);
      const n = (v) => fm2(api, v), SL = cubeSL(a), ST = cubeST(a), V = cubeV(a);
      api.emit('m2_', {
        a: n(a), SL: `4a² = 4 × ${n(a)}² = ${n(SL)}`, SLv: n(SL), ST: `6a² = 6 × ${n(a)}² = ${n(ST)}`, STv: n(ST), V: `a³ = ${n(a)}³ = ${n(V)}`, Vv: n(V)
      }, { a, SL, ST, V });
    }
    attachDrag(svg, hA, (p) => { a = clampStep((p.x - SOX) / SK, 1, 6); update(); });
    attachDrag(svg, hT, (p) => { a = clampStep((SOY - p.y) / SK, 1, 6); update(); });
    stage.appendChild(resetBar(L, () => { a = INIT; update(); }));
    update();
  }

  /* ---- របៀប ៣ (ប្រលេពីប៉ែតកែង) ---- */
  function mountSB3(stage, api, L) {
    const INIT = { a: 3, b: 2, c: 2 }; let a = INIT.a, b = INIT.b, c = INIT.c;
    const svg = newSvg(stage, L.aria), sv = makeSolidView(svg);
    const hA = makeHandle(svg, 'a'), hB = makeHandle(svg, 'b'), hC = makeHandle(svg, 'c');
    hA.setAttribute('fill', '#2563eb'); hB.setAttribute('fill', '#059669'); hC.setAttribute('fill', '#dc2626');
    function update() {
      const pos = sv.draw(1, { a, b, c }, { base: true, height: true, lateral: true });
      setPt(hA, pos.p1); setPt(hC, pos.p2); setPt(hB, pos.p3);
      const n = (v) => fm2(api, v), SL = boxSL(a, b, c), ST = boxST(a, b, c), V = boxV(a, b, c);
      api.emit('m3_', {
        a: n(a), b: n(b), c: n(c),
        SL: `2(a+b)c = 2 × (${n(a)}+${n(b)}) × ${n(c)} = ${n(SL)}`, SLv: n(SL),
        ST: `2(ab+bc+ca) = 2 × (${n(a * b)}+${n(b * c)}+${n(c * a)}) = ${n(ST)}`, STv: n(ST),
        V: `abc = ${n(a)} × ${n(b)} × ${n(c)} = ${n(V)}`, Vv: n(V)
      }, { a, b, c, SL, ST, V });
    }
    attachDrag(svg, hA, (p) => { a = clampStep((p.x - SOX) / SK, 1, 6); update(); });
    attachDrag(svg, hC, (p) => { c = clampStep((SOY - p.y) / SK, 1, 5); update(); });
    attachDrag(svg, hB, (p) => { b = clampStep(depthOf(p, a, c), 1, 5); update(); });
    stage.appendChild(resetBar(L, () => { a = INIT.a; b = INIT.b; c = INIT.c; update(); }));
    update();
  }

  /* ---- របៀប ៤ (ស៊ីឡាំង) ---- */
  function mountSB4(stage, api, L) {
    const INIT = { r: 2, h: 3 }; let r = INIT.r, h = INIT.h;
    const svg = newSvg(stage, L.aria), sv = makeSolidView(svg);
    const hR = makeHandle(svg, 'r'), hH = makeHandle(svg, 'h');
    hR.setAttribute('fill', '#2563eb'); hH.setAttribute('fill', '#dc2626');
    function update() {
      const pos = sv.draw(2, { r, h }, { base: true, height: true, lateral: true });
      setPt(hR, pos.p1); setPt(hH, pos.p2);
      const n = (v) => fm2(api, v), SL = cylSL(r, h), ST = cylST(r, h), V = cylV(r, h);
      api.emit('m4_', {
        r: n(r), h: n(h),
        SL: `2πrh = 2 × π × ${n(r)} × ${n(h)} ≈ ${n(SL)}`, SLv: n(SL),
        ST: `2πr(h+r) = 2 × π × ${n(r)} × (${n(h)}+${n(r)}) ≈ ${n(ST)}`, STv: n(ST),
        V: `πr²h = π × ${n(r)}² × ${n(h)} ≈ ${n(V)}`, Vv: n(V)
      }, { r, h, SL, ST, V });
    }
    attachDrag(svg, hR, (p) => { r = clampStep((p.x - CYX) / KC, 1, 4); update(); });
    attachDrag(svg, hH, (p) => { h = clampStep((CYY - p.y) / KC, 1, 6); update(); });
    stage.appendChild(resetBar(L, () => { r = INIT.r; h = INIT.h; update(); }));
    update();
  }

  Construct2D.register('solids-basics-g7', withModes([mountSB1, mountSB2, mountSB3, mountSB4]));
  Object.assign(window.Grade7B1, { cubeSL, cubeST, cubeV, boxSL, boxST, boxV, cylSL, cylST, cylV });

  /* ---------- ភាសាខ្មែរ (មេរៀនទី ១៨) ---------- */
  const SID = 'solids-basics-g7';
  const KM_CU = ' ឯកតាគូប', UCU = ' cubic units';
  GeoLab.extendI18n('km', {
    figAria: { [SID]: 'សូលីត៖ គូប ប្រលេពីប៉ែតកែង និងស៊ីឡាំង ជាមួយបាត កម្ពស់ ផ្ទៃខាង ផ្ទៃក្រឡា និងមាឌ' },
    figToggle: {
      [SID]: {
        modes: ['១. ស្គាល់សូលីត', '២. គូប', '៣. ប្រលេពីប៉ែតកែង', '៤. ស៊ីឡាំង'],
        solids: ['គូប', 'ប្រលេពីប៉ែតកែង', 'ស៊ីឡាំង'], bases: ['ការេ', 'ចតុកោណកែង', 'រង្វង់'],
        elems: ['បាត', 'កម្ពស់/ទ្រនុង', 'ផ្ទៃខាង', 'ទាំងអស់']
      }
    },
    quiz: {
      [SID]: { q: 'ប្រលេពីប៉ែតកែងមានបណ្តោយ $a = 5$ ទទឹង $b = 4$ និងកម្ពស់ $c = 3$។ តើមាឌ $V$ ស្មើប៉ុន្មាន?', options: ['$60$', '$47$', '$94$'], answer: 0, explain: '$V = abc = 5 \\times 4 \\times 3 = 60$។' }
    }
  });
  GeoLab.registerLesson({
    id: SID, section: '2d', category: 'polygons', grade: { from: 7, to: 7 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab ១ ជ្រើសស៊ីឡាំង ហើយចុច «ផ្ទៃខាង» ដើម្បីមើលផ្ទៃខាងតែមួយ' }, test: (r) => r.mode === 1 && r.kind === 2 && r.view === 2 },
      { text: { km: 'ក្នុង Tab ២ ទាញទ្រនុង $a = 4$ ហើយអាន $S_T = 96$ និង $V = 64$' }, test: (r) => r.mode === 2 && r.a === 4 },
      { text: { km: 'ក្នុង Tab ៣ កំណត់ $a = 4$, $b = 3$, $c = 2$ ហើយអានមាឌ $V = 24$' }, test: (r) => r.mode === 3 && r.a === 4 && r.b === 3 && r.c === 2 },
      { text: { km: 'ក្នុង Tab ៤ កំណត់ $r = 3$ និង $h = 4$ ហើយអានមាឌ $V = 36\\pi \\approx 113{,}10$' }, test: (r) => r.mode === 4 && r.r === 3 && r.h === 4 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាម Tab ដែលបានជ្រើស)',
        rows: [
          { key: 'm1_solid', label: 'សូលីត' }, { key: 'm1_dims', label: 'វិមាត្រ' }, { key: 'm1_base', label: 'រាងបាត' }, { key: 'm1_show', label: 'កំពុងបង្ហាញ' },
          { key: 'm2_a', label: 'ទ្រនុង $a$', unit: KM_UNIT },
          { key: 'm2_SL', label: 'ក្រឡាផ្ទៃខាង $S_L$' }, { key: 'm2_SLv', label: '$S_L$', unit: KM_SQ },
          { key: 'm2_ST', label: 'ក្រឡាផ្ទៃសរុប $S_T$' }, { key: 'm2_STv', label: '$S_T$', unit: KM_SQ },
          { key: 'm2_V', label: 'មាឌ $V$' }, { key: 'm2_Vv', label: '$V$', unit: KM_CU },
          { key: 'm3_a', label: 'បណ្តោយ $a$', unit: KM_UNIT }, { key: 'm3_b', label: 'ទទឹង $b$', unit: KM_UNIT }, { key: 'm3_c', label: 'កម្ពស់ $c$', unit: KM_UNIT },
          { key: 'm3_SL', label: 'ក្រឡាផ្ទៃខាង $S_L$' }, { key: 'm3_SLv', label: '$S_L$', unit: KM_SQ },
          { key: 'm3_ST', label: 'ក្រឡាផ្ទៃសរុប $S_T$' }, { key: 'm3_STv', label: '$S_T$', unit: KM_SQ },
          { key: 'm3_V', label: 'មាឌ $V$' }, { key: 'm3_Vv', label: '$V$', unit: KM_CU },
          { key: 'm4_r', label: 'កាំ $r$', unit: KM_UNIT }, { key: 'm4_h', label: 'កម្ពស់ $h$', unit: KM_UNIT },
          { key: 'm4_SL', label: 'ក្រឡាផ្ទៃខាង $S_L$' }, { key: 'm4_SLv', label: '$S_L$', unit: KM_SQ },
          { key: 'm4_ST', label: 'ក្រឡាផ្ទៃសរុប $S_T$' }, { key: 'm4_STv', label: '$S_T$', unit: KM_SQ },
          { key: 'm4_V', label: 'មាឌ $V$' }, { key: 'm4_Vv', label: '$V$', unit: KM_CU }
        ]
      }
    },
    text: {
      km: {
        title: 'មាឌ និងផ្ទៃក្រឡានៃសូលីត៖ គូប ប្រលេពីប៉ែតកែង ស៊ីឡាំង (មេរៀនទី ១៨)',
        intro: 'មេរៀននេះស្គាល់ធាតុនៃសូលីត (បាត កម្ពស់ ទ្រនុង ផ្ទៃខាង) រួចរកក្រឡាផ្ទៃខាង $S_L$ ក្រឡាផ្ទៃសរុប $S_T$ និងមាឌ $V$ នៃគូប ប្រលេពីប៉ែតកែង និងស៊ីឡាំង។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab ១៖ ជ្រើសគូប ប្រលេពីប៉ែតកែង ឬស៊ីឡាំង ហើយចុចប៊ូតុងដើម្បីបង្ហាញបាត (ពណ៌ខៀវ) កម្ពស់/ទ្រនុង (ពណ៌ក្រហម) និងផ្ទៃខាង (ពណ៌ទឹកក្រូច)។',
          'Tab ២៖ ទាញទ្រនុង $a$ ហើយអាន $S_L = 4a^2$, $S_T = 6a^2$ និង $V = a^3$។',
          'Tab ៣៖ ទាញ $a$, $b$, $c$ ហើយអាន $S_L = 2(a+b)c$, $S_T = 2(ab+bc+ca)$ និង $V = abc$។',
          'Tab ៤៖ ទាញកាំ $r$ និងកម្ពស់ $h$ ហើយអាន $S_L = 2\\pi rh$, $S_T = 2\\pi r(h+r)$ និង $V = \\pi r^2 h$។'
        ],
        property: 'លក្ខណៈ៖ $S_T = S_L + $ ក្រឡាបាតទាំងពីរ ហើយមាឌ $V$ = ក្រឡាបាត $\\times$ កម្ពស់។',
        facts: [
          ['គូប', '$S_L = 4a^2,\\ S_T = 6a^2,\\ V = a^3$'],
          ['ប្រលេពីប៉ែតកែង', '$S_L = 2(a+b)c,\\ S_T = 2(ab+bc+ca),\\ V = abc$'],
          ['ស៊ីឡាំង', '$S_L = 2\\pi rh,\\ S_T = 2\\pi r(h+r),\\ V = \\pi r^2 h$']
        ],
        summary: [
          'គូប $a = 3$៖ $S_L = 4 \\times 9 = 36$, $S_T = 6 \\times 9 = 54$ និង $V = 3^3 = 27$។',
          'ប្រលេពីប៉ែតកែង $a = 4,\\ b = 3,\\ c = 2$៖ $S_L = 2 \\times 7 \\times 2 = 28$, $S_T = 52$ និង $V = 24$។',
          'ស៊ីឡាំង $r = 3,\\ h = 4$៖ $S_L = 24\\pi$, $S_T = 42\\pi$ និង $V = 36\\pi$។',
          'ក្រឡាផ្ទៃរាប់ជាឯកតាការេ ហើយមាឌរាប់ជាឯកតាគូប។'
        ],
        realLife: 'ប្រអប់ក្រដាសជាប្រលេពីប៉ែតកែង ធុងទឹកជាស៊ីឡាំង ហើយមាឌប្រាប់ថាវាផ្ទុកទឹកបានប៉ុន្មាន។'
      }
    }
  });

  /* ---------- English (មេរៀនទី ១៨) ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [SID]: 'Solids: cube, cuboid and cylinder with base, height, lateral surface, surface area and volume' },
    figToggle: {
      [SID]: {
        modes: ['1. Meet the solids', '2. Cube', '3. Cuboid', '4. Cylinder'],
        solids: ['Cube', 'Cuboid', 'Cylinder'], bases: ['Square', 'Rectangle', 'Circle'],
        elems: ['Base', 'Height / edge', 'Lateral surface', 'All']
      }
    },
    quiz: {
      [SID]: { q: 'A cuboid has length $a = 5$, width $b = 4$ and height $c = 3$. What is its volume $V$?', options: ['$60$', '$47$', '$94$'], answer: 0, explain: '$V = abc = 5 \\times 4 \\times 3 = 60$.' }
    }
  });
  GeoLab.extendLesson('en', SID, {
    challenges: [
      'In Tab 1 choose the cylinder and press "Lateral surface" to see only the lateral surface',
      'In Tab 2 drag the edge to $a = 4$ and read $S_T = 96$ and $V = 64$',
      'In Tab 3 set $a = 4$, $b = 3$, $c = 2$ and read the volume $V = 24$',
      'In Tab 4 set $r = 3$ and $h = 4$ and read the volume $V = 36\\pi \\approx 113.10$'
    ],
    live: {
      heading: 'Values change as you drag', hint: 'Drag the coloured points on the figure and watch the values below update instantly (the rows change with the selected tab)',
      rows: [
        { key: 'm1_solid', label: 'Solid' }, { key: 'm1_dims', label: 'Dimensions' }, { key: 'm1_base', label: 'Shape of base' }, { key: 'm1_show', label: 'Showing' },
        { key: 'm2_a', label: 'Edge $a$', unit: U },
        { key: 'm2_SL', label: 'Lateral area $S_L$' }, { key: 'm2_SLv', label: '$S_L$', unit: USQ },
        { key: 'm2_ST', label: 'Total area $S_T$' }, { key: 'm2_STv', label: '$S_T$', unit: USQ },
        { key: 'm2_V', label: 'Volume $V$' }, { key: 'm2_Vv', label: '$V$', unit: UCU },
        { key: 'm3_a', label: 'Length $a$', unit: U }, { key: 'm3_b', label: 'Width $b$', unit: U }, { key: 'm3_c', label: 'Height $c$', unit: U },
        { key: 'm3_SL', label: 'Lateral area $S_L$' }, { key: 'm3_SLv', label: '$S_L$', unit: USQ },
        { key: 'm3_ST', label: 'Total area $S_T$' }, { key: 'm3_STv', label: '$S_T$', unit: USQ },
        { key: 'm3_V', label: 'Volume $V$' }, { key: 'm3_Vv', label: '$V$', unit: UCU },
        { key: 'm4_r', label: 'Radius $r$', unit: U }, { key: 'm4_h', label: 'Height $h$', unit: U },
        { key: 'm4_SL', label: 'Lateral area $S_L$' }, { key: 'm4_SLv', label: '$S_L$', unit: USQ },
        { key: 'm4_ST', label: 'Total area $S_T$' }, { key: 'm4_STv', label: '$S_T$', unit: USQ },
        { key: 'm4_V', label: 'Volume $V$' }, { key: 'm4_Vv', label: '$V$', unit: UCU }
      ]
    },
    text: {
      title: 'Volume and surface area of solids: cube, cuboid, cylinder (Lesson 18)',
      intro: 'This lesson names the parts of a solid (base, height, edge, lateral surface) and then finds the lateral area $S_L$, the total area $S_T$ and the volume $V$ of a cube, a cuboid and a cylinder.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: choose the cube, cuboid or cylinder and press the buttons to show the base (blue), height/edge (red) and lateral surface (orange).',
        'Tab 2: drag the edge $a$ and read $S_L = 4a^2$, $S_T = 6a^2$ and $V = a^3$.',
        'Tab 3: drag $a$, $b$, $c$ and read $S_L = 2(a+b)c$, $S_T = 2(ab+bc+ca)$ and $V = abc$.',
        'Tab 4: drag the radius $r$ and the height $h$ and read $S_L = 2\\pi rh$, $S_T = 2\\pi r(h+r)$ and $V = \\pi r^2 h$.'
      ],
      property: 'Property: $S_T = S_L +$ the areas of the two bases, and the volume $V$ = base area $\\times$ height.',
      facts: [
        ['Cube', '$S_L = 4a^2,\\ S_T = 6a^2,\\ V = a^3$'],
        ['Cuboid', '$S_L = 2(a+b)c,\\ S_T = 2(ab+bc+ca),\\ V = abc$'],
        ['Cylinder', '$S_L = 2\\pi rh,\\ S_T = 2\\pi r(h+r),\\ V = \\pi r^2 h$']
      ],
      summary: [
        'Cube $a = 3$: $S_L = 4 \\times 9 = 36$, $S_T = 6 \\times 9 = 54$ and $V = 3^3 = 27$.',
        'Cuboid $a = 4,\\ b = 3,\\ c = 2$: $S_L = 2 \\times 7 \\times 2 = 28$, $S_T = 52$ and $V = 24$.',
        'Cylinder $r = 3,\\ h = 4$: $S_L = 24\\pi$, $S_T = 42\\pi$ and $V = 36\\pi$.',
        'Areas are measured in square units and volumes in cubic units.'
      ],
      realLife: 'A cardboard box is a cuboid and a water tank is a cylinder; the volume tells how much water it can hold.'
    }
  });

  /* =====================================================================
     មេរៀនទី ១៩៖ ភាពឆ្លុះ (reflection-basics-g7) — ៤ របៀប:
       ១) ឆ្លុះធៀបនឹងចំណុច  ២) អង្កត់ និងមុំឆ្លុះ  ៣) ឆ្លុះធៀបនឹងបន្ទាត់  ៤) អ័ក្សឆ្លុះនៃរូប
     ===================================================================== */
  const RG = 25, RM = 25, RC = { x: 200, y: 150 }, SYM_R = 85;
  const reflPt = (P, O) => ({ x: 2 * O.x - P.x, y: 2 * O.y - P.y });
  /** ឆ្លុះចំណុច P ធៀបបន្ទាត់កាត់ C ទិស deg (អង្កត់ខាងលើ = វិជ្ជមាន) */
  function reflLine(P, C, deg) {
    const c = Math.cos(deg * D), s = -Math.sin(deg * D), vx = P.x - C.x, vy = P.y - C.y, k = 2 * (vx * c + vy * s);
    return { x: C.x + k * c - vx, y: C.y + k * s - vy };
  }
  function angleAt(A, X, Y) {
    const ux = X.x - A.x, uy = X.y - A.y, vx = Y.x - A.x, vy = Y.y - A.y, lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
    if (lu < 1e-9 || lv < 1e-9) return 0;
    return Math.acos(clamp((ux * vx + uy * vy) / (lu * lv), -1, 1)) / D;
  }
  const SYM = [
    { id: 'iso', axes: [90], verts: [{ x: 200, y: 55 }, { x: 125, y: 235 }, { x: 275, y: 235 }] },
    { id: 'rect', axes: [0, 90], verts: [{ x: 110, y: 95 }, { x: 290, y: 95 }, { x: 290, y: 205 }, { x: 110, y: 205 }] },
    { id: 'eq', axes: [90, 30, 150], verts: [90, 210, 330].map((a) => ({ x: RC.x + 100 * Math.cos(a * D), y: RC.y - 100 * Math.sin(a * D) })) },
    { id: 'sq', axes: [0, 90, 45, 135], verts: [{ x: 130, y: 80 }, { x: 270, y: 80 }, { x: 270, y: 220 }, { x: 130, y: 220 }] },
    { id: 'circ', axes: null, verts: [] }
  ];
  /** រូបឆ្លុះធៀបអ័ក្ស deg ត្រួតគ្នាលើរូបដើមឬទេ */
  function symFits(sh, deg) {
    if (!sh.axes) return true;
    return sh.verts.every((v) => { const r = reflLine(v, RC, deg); return sh.verts.some((w) => dist(r, w) < 0.5); });
  }
  const snapG = (v) => Math.round(v / RG) * RG;
  const snapP = (p) => ({ x: clamp(snapG(p.x), RM, W - RM), y: clamp(snapG(p.y), RM, HT - RM) });
  /** ចំណុច P (កំណត់ដោយ O) ដែលរូបឆ្លុះ 2O−P នៅក្នុងស៊ុម */
  const clampAbout = (p, O) => {
    const q = snapP(p);
    return { x: clamp(q.x, Math.max(RM, 2 * O.x - (W - RM)), Math.min(W - RM, 2 * O.x - RM)), y: clamp(q.y, Math.max(RM, 2 * O.y - (HT - RM)), Math.min(HT - RM, 2 * O.y - RM)) };
  };
  /** ផ្ចិត O ដែលរូបឆ្លុះនៃចំណុចទាំងអស់ក្នុង pts នៅក្នុងស៊ុម */
  const clampCenter = (p, pts) => {
    const q = snapP(p); let xl = RM, xh = W - RM, yl = RM, yh = HT - RM;
    pts.forEach((P) => { xl = Math.max(xl, (P.x + RM) / 2); xh = Math.min(xh, (P.x + W - RM) / 2); yl = Math.max(yl, (P.y + RM) / 2); yh = Math.min(yh, (P.y + HT - RM) / 2); });
    const cl = (v, lo, hi) => { const a = Math.ceil(lo / RG) * RG, b = Math.floor(hi / RG) * RG; return a > b ? (lo + hi) / 2 : clamp(v, a, b); };
    return { x: cl(q.x, xl, xh), y: cl(q.y, yl, yh) };
  };
  const inFrame = (p) => p.x >= 10 && p.x <= W - 10 && p.y >= 10 && p.y <= HT - 10;
  /** ទាញ p ទៅរក C រហូតរូបឆ្លុះធៀបបន្ទាត់ deg នៅក្នុងស៊ុម */
  const fitLine = (p, deg) => {
    for (let t = 1; t >= 0; t -= 0.02) {
      const q = snapP({ x: RC.x + (p.x - RC.x) * t, y: RC.y + (p.y - RC.y) * t });
      if (inFrame(reflLine(q, RC, deg))) return q;
    }
    return { x: RC.x, y: RC.y };
  };
  const dirOf = (deg) => ({ x: Math.cos(deg * D), y: -Math.sin(deg * D) });
  const fullLine = (l, deg) => {
    const d = dirOf(deg), t1 = exitT(RC, d, W, HT, 8), t2 = exitT(RC, { x: -d.x, y: -d.y }, W, HT, 8);
    setLine(l, { x: RC.x + d.x * t1, y: RC.y + d.y * t1 }, { x: RC.x - d.x * t2, y: RC.y - d.y * t2 });
  };
  const mkTicks = (svg, c) => [line(svg, c, 2.2), line(svg, c, 2.2)];
  const eqTicks = (ts, p, q) => {
    const m = mid(p, q), l = dist(p, q);
    if (l < 1e-6) { ts.forEach((t) => vis(t, false)); return; }
    const u = { x: (q.x - p.x) / l, y: (q.y - p.y) / l };
    ts.forEach((t, i) => { vis(t, true); tickAt(t, { x: m.x + u.x * (i ? 3.5 : -3.5), y: m.y + u.y * (i ? 3.5 : -3.5) }, u, 7); });
  };
  const lab = (t, p, dx, dy) => place(t, p.x + dx, clamp(p.y + dy, 16, HT - 10));
  const mkLab = (svg, str, col) => lbl(svg, str, { 'font-size': 15, 'font-weight': 700, fill: col, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke' });
  const toU = (p) => ({ x: p.x / UN, y: (HT - p.y) / UN });
  const pstr = (api, p) => { const u = toU(p); return `(${fm2(api, u.x)}, ${fm2(api, u.y)})`; };
  const BLUE = '#2563eb', GREEN = '#16a34a', RED = '#dc2626', PURP = '#7c3aed';

  /* ---- របៀប ១ (ឆ្លុះធៀបនឹងចំណុច) ---- */
  function mountRF1(stage, api, L) {
    const INIT = { O: { x: 200, y: 150 }, M: { x: 125, y: 100 } };
    let O = { ...INIT.O }, M = { ...INIT.M };
    const svg = newSvg(stage, L.aria);
    const link = line(svg, '#64748b', 1.8, { 'stroke-dasharray': '6 4' });
    const s1 = line(svg, BLUE, 3.5), s2 = line(svg, GREEN, 3.5);
    const t1 = mkTicks(svg, RED), t2 = mkTicks(svg, RED);
    const dMp = dot(svg, GREEN, 7);
    const tM = mkLab(svg, 'M', BLUE), tMp = mkLab(svg, 'M′', GREEN), tO = mkLab(svg, 'O', RED);
    const hO = makeHandle(svg, 'O'), hM = makeHandle(svg, 'M');
    hO.setAttribute('fill', RED); hM.setAttribute('fill', BLUE);
    function update() {
      const Mp = reflPt(M, O), a = dist(O, M) / UN, b = dist(O, Mp) / UN;
      setPt(hO, O); setPt(hM, M); setPt(dMp, Mp);
      setLine(link, M, Mp); setLine(s1, O, M); setLine(s2, O, Mp);
      eqTicks(t1, O, M); eqTicks(t2, O, Mp);
      lab(tM, M, 14, -12); lab(tMp, Mp, 14, -12); lab(tO, O, -14, 22);
      const n = (v) => fm2(api, v);
      api.emit('m1_', { M: pstr(api, M), Mp: pstr(api, Mp), O: pstr(api, O), OM: n(a), OMp: n(b) }, { OM: round2(a), OMp: round2(b), Mx: toU(M).x, My: toU(M).y, Ox: toU(O).x, Oy: toU(O).y });
    }
    attachDrag(svg, hM, (p) => { M = clampAbout(p, O); update(); });
    attachDrag(svg, hO, (p) => { O = clampCenter(p, [M]); update(); });
    stage.appendChild(resetBar(L, () => { O = { ...INIT.O }; M = { ...INIT.M }; update(); }));
    update();
  }

  /* ---- របៀប ២ (អង្កត់ និងមុំឆ្លុះ) ---- */
  const rfArcD = (P, u1, u2, r) => {
    const a1 = Math.atan2(u1.y, u1.x), a2 = Math.atan2(u2.y, u2.x); let d = a2 - a1;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d <= -Math.PI) d += 2 * Math.PI;
    return `M ${P.x + r * Math.cos(a1)} ${P.y + r * Math.sin(a1)} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${P.x + r * Math.cos(a2)} ${P.y + r * Math.sin(a2)}`;
  };
  function mountRF2(stage, api, L) {
    const INIT = { O: { x: 200, y: 175 }, A: { x: 100, y: 100 }, B: { x: 175, y: 75 }, Y: { x: 150, y: 150 }, view: 0 };
    let O = { ...INIT.O }, A = { ...INIT.A }, B = { ...INIT.B }, Y = { ...INIT.Y }, view = INIT.view;
    const svg = newSvg(stage, L.aria);
    const links = [0, 1, 2].map(() => line(svg, '#94a3b8', 1.5, { 'stroke-dasharray': '5 4' }));
    const sAB = line(svg, BLUE, 3.5), sApBp = line(svg, GREEN, 3.5);
    const tAB = mkTicks(svg, RED), tApBp = mkTicks(svg, RED);
    const rX = line(svg, BLUE, 3), rY = line(svg, BLUE, 3), rXp = line(svg, GREEN, 3), rYp = line(svg, GREEN, 3);
    const arc = el('path', { fill: 'rgba(37,99,235,.15)', stroke: BLUE, 'stroke-width': 2.5 }, svg), arcP = el('path', { fill: 'rgba(22,163,74,.15)', stroke: GREEN, 'stroke-width': 2.5 }, svg);
    const vA = valText(svg, BLUE, 13), vAp = valText(svg, GREEN, 13);
    const dAp = dot(svg, GREEN, 7), dBp = dot(svg, GREEN, 7), dYp = dot(svg, GREEN, 7);
    const tA = mkLab(svg, 'A', BLUE), tB = mkLab(svg, 'B', BLUE), tY = mkLab(svg, 'y', BLUE), tO = mkLab(svg, 'O', RED);
    const tAp = mkLab(svg, 'A′', GREEN), tBp = mkLab(svg, 'B′', GREEN), tYp = mkLab(svg, 'y′', GREEN);
    const hO = makeHandle(svg, 'O'), hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hY = makeHandle(svg, 'y');
    hO.setAttribute('fill', RED); hA.setAttribute('fill', BLUE); hB.setAttribute('fill', BLUE); hY.setAttribute('fill', BLUE);
    const ray = (l, P, Q) => {
      const len = dist(P, Q);
      if (len < 1e-9) { vis(l, false); return null; }
      const d = { x: (Q.x - P.x) / len, y: (Q.y - P.y) / len };
      vis(l, true); setLine(l, P, { x: P.x + d.x * exitT(P, d, W, HT, 8), y: P.y + d.y * exitT(P, d, W, HT, 8) });
      return d;
    };
    function update() {
      const Ap = reflPt(A, O), Bp = reflPt(B, O), Yp = reflPt(Y, O);
      const seg = view === 0, ang = angleAt(A, B, Y), angp = angleAt(Ap, Bp, Yp);
      setPt(hO, O); setPt(hA, A); setPt(hB, B); setPt(hY, Y); setPt(dAp, Ap); setPt(dBp, Bp); setPt(dYp, Yp);
      vis(hY, !seg); vis(dYp, !seg); vis(tY, !seg); vis(tYp, !seg);
      setLine(links[0], A, Ap); setLine(links[1], B, Bp); setLine(links[2], Y, Yp); vis(links[2], !seg);
      vis(sAB, seg); vis(sApBp, seg); setLine(sAB, A, B); setLine(sApBp, Ap, Bp);
      if (seg) { eqTicks(tAB, A, B); eqTicks(tApBp, Ap, Bp); } else { [tAB, tApBp].forEach((ts) => ts.forEach((t) => vis(t, false))); }
      const ux = seg ? null : ray(rX, A, B), uy = seg ? null : ray(rY, A, Y);
      if (seg) [rX, rY, rXp, rYp].forEach((l) => vis(l, false));
      else { ray(rXp, Ap, Bp); ray(rYp, Ap, Yp); }
      const okA = !seg && ux && uy;
      vis(arc, !!okA); vis(arcP, !!okA); vis(vA, !!okA); vis(vAp, !!okA);
      if (okA) {
        arc.setAttribute('d', rfArcD(A, ux, uy, 22)); arcP.setAttribute('d', rfArcD(Ap, { x: -ux.x, y: -ux.y }, { x: -uy.x, y: -uy.y }, 22));
        const bx = ux.x + uy.x, by = ux.y + uy.y, bl = Math.hypot(bx, by) || 1;
        vA.textContent = fm(api, ang) + '°'; vAp.textContent = fm(api, angp) + '°';
        lab(vA, { x: A.x + (bx / bl) * 46, y: A.y + (by / bl) * 46 }, 0, 0);
        lab(vAp, { x: Ap.x - (bx / bl) * 46, y: Ap.y - (by / bl) * 46 }, 0, 0);
      }
      tB.textContent = seg ? 'B' : 'x'; tBp.textContent = seg ? 'B′' : 'x′';
      lab(tA, A, -14, -10); lab(tB, B, 14, -12); lab(tY, Y, 14, -12); lab(tO, O, -14, 22);
      lab(tAp, Ap, -14, -10); lab(tBp, Bp, 14, -12); lab(tYp, Yp, 14, -12);
      const n = (v) => fm2(api, v), ab = dist(A, B) / UN, abp = dist(Ap, Bp) / UN;
      api.emit('m2_', { AB: n(ab), ABp: n(abp), ang: n(ang) + '°', angp: n(angp) + '°', O: pstr(api, O), show: (L.views || [])[view] || '' },
        { view, AB: round2(ab), ABp: round2(abp), ang: round2(ang), angp: round2(angp) });
    }
    const allPts = () => [A, B, Y];
    attachDrag(svg, hA, (p) => { A = clampAbout(p, O); update(); });
    attachDrag(svg, hB, (p) => { B = clampAbout(p, O); update(); });
    attachDrag(svg, hY, (p) => { Y = clampAbout(p, O); update(); });
    attachDrag(svg, hO, (p) => { O = clampCenter(p, allPts()); update(); });
    const bar = document.createElement('div'); bar.className = 'fig-controls';
    const vb = (L.views || []).map((t, i) => mkBtn(t, () => { view = i; sync(); update(); }));
    vb.forEach((b) => bar.appendChild(b));
    const sync = () => vb.forEach((b, i) => b.setAttribute('aria-pressed', String(i === view)));
    stage.appendChild(bar);
    stage.appendChild(resetBar(L, () => { O = { ...INIT.O }; A = { ...INIT.A }; B = { ...INIT.B }; Y = { ...INIT.Y }; view = INIT.view; sync(); update(); }));
    sync(); update();
  }

  /* ---- របៀប ៣ (ឆ្លុះធៀបនឹងបន្ទាត់) ---- */
  function mountRF3(stage, api, L) {
    const INIT = { A: { x: 100, y: 100 }, deg: 30 };
    let A = { ...INIT.A }, deg = INIT.deg;
    const svg = newSvg(stage, L.aria);
    const ld = line(svg, PURP, 3.5);
    const link = line(svg, '#64748b', 1.8, { 'stroke-dasharray': '6 4' });
    const t1 = mkTicks(svg, RED), t2 = mkTicks(svg, RED);
    const rt = mkRight(svg);
    const dH = dot(svg, '#64748b', 4), dAp = dot(svg, GREEN, 7);
    const tA = mkLab(svg, 'A', BLUE), tAp = mkLab(svg, 'A′', GREEN), tD = mkLab(svg, '(d)', PURP), tH = mkLab(svg, 'H', '#475569');
    const hA = makeHandle(svg, 'A'), hD = makeHandle(svg, 'd');
    hA.setAttribute('fill', BLUE); hD.setAttribute('fill', PURP);
    function update() {
      const Ap = reflLine(A, RC, deg), H = mid(A, Ap), d = dirOf(deg);
      const ah = dist(A, H) / UN, off = ah * UN < 0.5;
      setPt(hA, A); setPt(dAp, Ap); setPt(dH, H); fullLine(ld, deg);
      const D3 = { x: RC.x + d.x * 110, y: RC.y + d.y * 110 }; setPt(hD, D3);
      vis(link, !off); vis(dH, !off); vis(rt, !off); vis(tH, !off); vis(dAp, !off); vis(tAp, !off);
      if (!off) {
        setLine(link, A, Ap); eqTicks(t1, A, H); eqTicks(t2, H, Ap);
        const L1 = dist(A, Ap), v = { x: (A.x - Ap.x) / L1, y: (A.y - Ap.y) / L1 };
        rightMark(rt, H, d, v, 11);
      } else { t1.forEach((t) => vis(t, false)); t2.forEach((t) => vis(t, false)); }
      lab(tA, A, 14, -12); lab(tAp, Ap, 14, -12); lab(tH, H, 14, 20); lab(tD, D3, 18, -14);
      const n = (v) => fm2(api, v);
      api.emit('m3_', { deg: n(deg) + '°', A: pstr(api, A), Ap: pstr(api, Ap), AH: n(ah), HAp: n(ah), perp: off ? (L.onLine || '') : '90°' }, { deg, AH: round2(ah), HAp: round2(ah), onLine: off });
    }
    attachDrag(svg, hA, (p) => { A = fitLine(p, deg); update(); });
    attachDrag(svg, hD, (p) => {
      if (dist(p, RC) < 10) return;
      const a = ((Math.atan2(-(p.y - RC.y), p.x - RC.x) / D) % 180 + 180) % 180;
      deg = (Math.round(a / 15) * 15) % 180; A = fitLine(A, deg); update();
    });
    stage.appendChild(resetBar(L, () => { A = { ...INIT.A }; deg = INIT.deg; update(); }));
    update();
  }

  /* ---- របៀប ៤ (អ័ក្សឆ្លុះនៃរូបធរណីមាត្រ) ---- */
  function mountRF4(stage, api, L) {
    const INIT = () => ({ shape: 0, axis: 0, theta: 90, fold: false });
    let s = INIT();
    const svg = newSvg(stage, L.aria);
    const polyF = el('polygon', { fill: 'rgba(37,99,235,.18)', stroke: BLUE, 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    const circF = el('circle', { cx: RC.x, cy: RC.y, r: SYM_R, fill: 'rgba(37,99,235,.18)', stroke: BLUE, 'stroke-width': 3 }, svg);
    const ghost = el('polygon', { fill: 'rgba(22,163,74,.14)', stroke: GREEN, 'stroke-width': 2.5, 'stroke-dasharray': '7 4', 'stroke-linejoin': 'round' }, svg);
    const faint = [0, 1, 2, 3, 4, 5].map(() => line(svg, '#a78bfa', 1.5, { 'stroke-dasharray': '5 4' }));
    const axL = line(svg, PURP, 3.5);
    const link = line(svg, '#64748b', 1.6, { 'stroke-dasharray': '4 3' });
    const mk = dot(svg, '#f59e0b', 6), mkI = dot(svg, GREEN, 6);
    const hD = makeHandle(svg, 'axis'); hD.setAttribute('fill', PURP);
    const theta = () => { const sh = SYM[s.shape]; return sh.axes ? sh.axes[s.axis] : s.theta; };
    function update() {
      const sh = SYM[s.shape], th = theta(), circ = !sh.axes;
      vis(polyF, !circ); vis(circF, circ); vis(ghost, s.fold && !circ);
      if (!circ) { setPoly(polyF, sh.verts); if (s.fold) setPoly(ghost, sh.verts.map((v) => reflLine(v, RC, th))); }
      const list = circ ? [0, 30, 60, 90, 120, 150] : sh.axes;
      faint.forEach((l, i) => { if (i < list.length) { vis(l, true); fullLine(l, list[i]); } else vis(l, false); });
      fullLine(axL, th);
      const d = dirOf(th); setPt(hD, { x: RC.x + d.x * 120, y: RC.y + d.y * 120 });
      const m0 = circ ? { x: RC.x + SYM_R * Math.cos(40 * D), y: RC.y - SYM_R * Math.sin(40 * D) } : { x: sh.verts[0].x * 0.65 + sh.verts[1].x * 0.35, y: sh.verts[0].y * 0.65 + sh.verts[1].y * 0.35 };
      const mi = reflLine(m0, RC, th);
      setPt(mk, m0); setPt(mkI, mi); setLine(link, m0, mi); vis(mkI, s.fold); vis(link, s.fold);
      const fits = symFits(sh, th), n = (v) => fm2(api, v), count = circ ? 0 : sh.axes.length;
      api.emit('m4_', { shape: (L.shapes || [])[s.shape] || '', count: circ ? (L.many || '') : n(count), axis: n(th) + '°', fit: s.fold ? (fits ? (L.yes || '') : (L.no || '')) : (L.idle || '') },
        { shape: s.shape, count, inf: circ, theta: th, fold: s.fold, fits });
      syncBtns();
    }
    attachDrag(svg, hD, (p) => {
      if (dist(p, RC) < 10) return;
      const sh = SYM[s.shape], a = ((Math.atan2(-(p.y - RC.y), p.x - RC.x) / D) % 180 + 180) % 180;
      if (sh.axes) {
        let best = 0, bd = 1e9;
        sh.axes.forEach((t, i) => { const df = Math.abs(a - t), dd = Math.min(df, 180 - df); if (dd < bd) { bd = dd; best = i; } });
        s.axis = best;
      } else s.theta = (Math.round(a / 15) * 15) % 180;
      update();
    });
    const bar = document.createElement('div'); bar.className = 'fig-controls';
    const sb = (L.shapes || []).map((t, i) => mkBtn(t, () => { s.shape = i; s.axis = 0; update(); }));
    sb.forEach((b) => bar.appendChild(b));
    const fb = mkBtn(L.fold || 'Fold', () => { s.fold = !s.fold; update(); });
    const nb = mkBtn(L.nextAxis || 'Next', () => { const sh = SYM[s.shape]; if (sh.axes) s.axis = (s.axis + 1) % sh.axes.length; else s.theta = (s.theta + 15) % 180; update(); });
    function syncBtns() { sb.forEach((b, i) => b.setAttribute('aria-pressed', String(i === s.shape))); fb.setAttribute('aria-pressed', String(s.fold)); }
    stage.appendChild(bar);
    stage.appendChild(resetBar(L, () => { s = INIT(); update(); }, [fb, nb]));
    update();
  }

  Construct2D.register('reflection-basics-g7', withModes([mountRF1, mountRF2, mountRF3, mountRF4]));
  Object.assign(window.Grade7B1, { reflPt, reflLine, angleAt, symFits, SYM });

  /* ---------- ភាសាខ្មែរ (មេរៀនទី ១៩) ---------- */
  const RID = 'reflection-basics-g7';
  GeoLab.extendI18n('km', {
    figAria: { [RID]: 'ភាពឆ្លុះ៖ ឆ្លុះធៀបនឹងចំណុច ឆ្លុះធៀបនឹងបន្ទាត់ និងអ័ក្សឆ្លុះនៃរូបធរណីមាត្រ' },
    figToggle: {
      [RID]: {
        modes: ['១. ឆ្លុះធៀបនឹងចំណុច', '២. អង្កត់ និងមុំឆ្លុះ', '៣. ឆ្លុះធៀបនឹងបន្ទាត់', '៤. អ័ក្សឆ្លុះនៃរូប'],
        views: ['អង្កត់ AB', 'មុំ xAy'],
        shapes: ['ត្រីកោណសមបាត', 'ចតុកោណកែង', 'ត្រីកោណសម័ង្ស', 'ការេ', 'រង្វង់'],
        fold: 'បត់/ឆ្លុះរូប', nextAxis: 'អ័ក្សបន្ទាប់', yes: 'ត្រួតគ្នាពិតប្រាកដ', no: 'មិនត្រួតគ្នា', idle: 'ចុច «បត់/ឆ្លុះរូប»',
        many: 'ច្រើនរាប់មិនអស់', onLine: 'ចំណុចនៅលើបន្ទាត់'
      }
    },
    quiz: {
      [RID]: { q: 'ចតុកោណកែងមួយ (មិនមែនការេ) មានអ័ក្សឆ្លុះប៉ុន្មាន?', options: ['$1$', '$2$', '$4$'], answer: 1, explain: 'ចតុកោណកែងមានអ័ក្សឆ្លុះ $2$ គឺបន្ទាត់កណ្តាលទាំងពីរដែលកែងនឹងជ្រុង។ អង្កត់ទ្រូងមិនមែនអ័ក្សឆ្លុះទេ លើកលែងតែការេ។' }
    }
  });
  GeoLab.registerLesson({
    id: RID, section: '2d', category: 'transformations', grade: { from: 7, to: 7 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab ១ ទាញ $M$ ឱ្យ $OM = 3$ ឯកតា ហើយអាន $OM\' = 3$' }, test: (r) => r.mode === 1 && r.OM === 3 && r.OMp === 3 },
      { text: { km: 'ក្នុង Tab ២ ជ្រើស «មុំ xAy» ហើយកំណត់មុំឱ្យស្មើ $90^\\circ$ ដើម្បីឃើញមុំឆ្លុះក៏ $90^\\circ$ ដែរ' }, test: (r) => r.mode === 2 && r.view === 1 && Math.abs(r.ang - 90) < 0.5 && Math.abs(r.angp - 90) < 0.5 },
      { text: { km: 'ក្នុង Tab ៣ បង្វិលបន្ទាត់ $(d)$ ទៅ $45^\\circ$ ហើយមើលបន្ទាត់ $(d)$ កែងត្រង់ចំណុចកណ្តាលនៃ $[AA\']$' }, test: (r) => r.mode === 3 && r.deg === 45 && !r.onLine },
      { text: { km: 'ក្នុង Tab ៤ ជ្រើសការេ ហើយចុចបត់/ឆ្លុះរូបតាមអ័ក្សទាំង ៤' }, test: (r) => r.mode === 4 && r.shape === 3 && r.fold && r.fits }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាម Tab ដែលបានជ្រើស)',
        rows: [
          { key: 'm1_M', label: 'ចំណុច $M$' }, { key: 'm1_Mp', label: 'ចំណុចឆ្លុះ $M\'$' }, { key: 'm1_O', label: 'ផ្ចិតឆ្លុះ $O$' },
          { key: 'm1_OM', label: '$OM$', unit: KM_UNIT }, { key: 'm1_OMp', label: '$OM\'$', unit: KM_UNIT },
          { key: 'm2_show', label: 'កំពុងបង្ហាញ' }, { key: 'm2_AB', label: '$AB$', unit: KM_UNIT }, { key: 'm2_ABp', label: '$A\'B\'$', unit: KM_UNIT },
          { key: 'm2_ang', label: '$\\angle xAy$' }, { key: 'm2_angp', label: '$\\angle x\'A\'y\'$' }, { key: 'm2_O', label: 'ផ្ចិតឆ្លុះ $O$' },
          { key: 'm3_deg', label: 'ទិសបន្ទាត់ $(d)$' }, { key: 'm3_A', label: 'ចំណុច $A$' }, { key: 'm3_Ap', label: 'ចំណុចឆ្លុះ $A\'$' },
          { key: 'm3_AH', label: '$AH$', unit: KM_UNIT }, { key: 'm3_HAp', label: '$HA\'$', unit: KM_UNIT }, { key: 'm3_perp', label: 'មុំរវាង $(d)$ និង $[AA\']$' },
          { key: 'm4_shape', label: 'រូប' }, { key: 'm4_count', label: 'ចំនួនអ័ក្សឆ្លុះ' }, { key: 'm4_axis', label: 'ទិសអ័ក្សដែលជ្រើស' }, { key: 'm4_fit', label: 'ឆ្លុះរួចត្រួតលើរូបដើម' }
        ]
      }
    },
    text: {
      km: {
        title: 'ភាពឆ្លុះ៖ ធៀបនឹងចំណុច ធៀបនឹងបន្ទាត់ និងអ័ក្សឆ្លុះ (មេរៀនទី ១៩)',
        intro: 'មេរៀននេះសិក្សាភាពឆ្លុះធៀបនឹងចំណុច $O$ (ភាពឆ្លុះផ្ចិត) ភាពឆ្លុះធៀបនឹងបន្ទាត់ $(d)$ (ភាពឆ្លុះអ័ក្ស) និងរកអ័ក្សឆ្លុះនៃរូបធរណីមាត្រ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab ១៖ ទាញ $M$ ឬ $O$ ហើយមើលថា $O$ ជាចំណុចកណ្តាលនៃ $[MM\']$ ពោលគឺ $OM = OM\'$។',
          'Tab ២៖ ជ្រើសអង្កត់ ឬមុំ ហើយទាញចំណុចដើម និង $O$។ អង្កត់ $[A\'B\']$ ស្របនឹង និងប៉ុន $[AB]$ ហើយ $\\angle x\'A\'y\' = \\angle xAy$។',
          'Tab ៣៖ ទាញ $A$ ឬបង្វិលបន្ទាត់ $(d)$ ហើយមើលថា $(d)$ កែងត្រង់ចំណុចកណ្តាល $H$ នៃ $[AA\']$ ពោលគឺ $AH = HA\'$។',
          'Tab ៤៖ ជ្រើសរូប ទាញចំណុចពណ៌ស្វាយលើអ័ក្ស ហើយចុចបត់/ឆ្លុះរូប ដើម្បីឃើញរូបឆ្លុះត្រួតលើរូបដើម។'
        ],
        property: 'លក្ខណៈ៖ ភាពឆ្លុះរក្សាប្រវែង និងមុំ ($A\'B\' = AB$ និង $\\angle x\'A\'y\' = \\angle xAy$) ហើយរូបឆ្លុះមានទំហំស្មើរូបដើម។',
        facts: [
          ['ឆ្លុះធៀបនឹងចំណុច $O$', '$O$ ជាចំណុចកណ្តាលនៃ $[MM\']$ ដូច្នេះ $OM = OM\'$'],
          ['ឆ្លុះធៀបនឹងបន្ទាត់ $(d)$', '$(d) \\perp [AA\']$ ត្រង់ចំណុចកណ្តាលនៃ $[AA\']$'],
          ['ចំនួនអ័ក្សឆ្លុះ', 'ត្រីកោណសមបាត $1$, ចតុកោណកែង $2$, ត្រីកោណសម័ង្ស $3$, ការេ $4$, រង្វង់ $\\infty$']
        ],
        summary: [
          'បើ $OM = 3$ នោះ $OM\' = 3$ ហើយ $M, O, M\'$ ស្ថិតលើបន្ទាត់តែមួយ។',
          'ភាពឆ្លុះធៀបនឹងចំណុចបំលែងអង្កត់ $[AB]$ ទៅជា $[A\'B\']$ ស្រប និងស្មើ $[AB]$។',
          'ភាពឆ្លុះធៀបនឹងបន្ទាត់ $(d)$៖ $AH = HA\'$ និង $(d) \\perp [AA\']$។',
          'អ័ក្សឆ្លុះជាបន្ទាត់ដែលបត់រូបឱ្យពាក់កណ្តាលទាំងពីរត្រួតគ្នាបានពិតប្រាកដ។'
        ],
        realLife: 'រូបខ្លួនអ្នកក្នុងកញ្ចក់ជាភាពឆ្លុះធៀបនឹងបន្ទាត់ ហើយស្លឹកឈើ ឬស្លាបមេអំបៅមានអ័ក្សឆ្លុះ។'
      }
    }
  });

  /* ---------- English (មេរៀនទី ១៩) ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [RID]: 'Symmetry: point reflection, line reflection and axes of symmetry of geometric figures' },
    figToggle: {
      [RID]: {
        modes: ['1. Point reflection', '2. Segment & angle', '3. Line reflection', '4. Axes of symmetry'],
        views: ['Segment AB', 'Angle xAy'],
        shapes: ['Isosceles triangle', 'Rectangle', 'Equilateral triangle', 'Square', 'Circle'],
        fold: 'Fold / reflect', nextAxis: 'Next axis', yes: 'Coincides exactly', no: 'Does not coincide', idle: 'Press "Fold / reflect"',
        many: 'Infinitely many', onLine: 'Point is on the line'
      }
    },
    quiz: {
      [RID]: { q: 'How many axes of symmetry does a rectangle (that is not a square) have?', options: ['$1$', '$2$', '$4$'], answer: 1, explain: 'A rectangle has $2$ axes of symmetry: the two midlines perpendicular to its sides. The diagonals are not axes of symmetry unless the rectangle is a square.' }
    }
  });
  GeoLab.extendLesson('en', RID, {
    challenges: [
      'In Tab 1 drag $M$ so that $OM = 3$ units and read $OM\' = 3$',
      'In Tab 2 choose "Angle xAy" and set the angle to $90^\\circ$ to see that the reflected angle is also $90^\\circ$',
      'In Tab 3 turn the line $(d)$ to $45^\\circ$ and see that $(d)$ is perpendicular to $[AA\']$ at its midpoint',
      'In Tab 4 choose the square and fold/reflect it over each of its 4 axes'
    ],
    live: {
      heading: 'Values change as you drag', hint: 'Drag the coloured points on the figure and watch the values below update instantly (the rows change with the selected tab)',
      rows: [
        { key: 'm1_M', label: 'Point $M$' }, { key: 'm1_Mp', label: 'Image $M\'$' }, { key: 'm1_O', label: 'Centre $O$' },
        { key: 'm1_OM', label: '$OM$', unit: U }, { key: 'm1_OMp', label: '$OM\'$', unit: U },
        { key: 'm2_show', label: 'Showing' }, { key: 'm2_AB', label: '$AB$', unit: U }, { key: 'm2_ABp', label: '$A\'B\'$', unit: U },
        { key: 'm2_ang', label: '$\\angle xAy$' }, { key: 'm2_angp', label: '$\\angle x\'A\'y\'$' }, { key: 'm2_O', label: 'Centre $O$' },
        { key: 'm3_deg', label: 'Direction of $(d)$' }, { key: 'm3_A', label: 'Point $A$' }, { key: 'm3_Ap', label: 'Image $A\'$' },
        { key: 'm3_AH', label: '$AH$', unit: U }, { key: 'm3_HAp', label: '$HA\'$', unit: U }, { key: 'm3_perp', label: 'Angle between $(d)$ and $[AA\']$' },
        { key: 'm4_shape', label: 'Figure' }, { key: 'm4_count', label: 'Number of axes' }, { key: 'm4_axis', label: 'Selected axis direction' }, { key: 'm4_fit', label: 'Image fits the figure' }
      ]
    },
    text: {
      title: 'Symmetry: point reflection, line reflection and axes (Lesson 19)',
      intro: 'This lesson studies reflection in a point $O$ (central symmetry), reflection in a line $(d)$ (axial symmetry) and finds the axes of symmetry of geometric figures.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: drag $M$ or $O$ and see that $O$ is the midpoint of $[MM\']$, i.e. $OM = OM\'$.',
        'Tab 2: choose the segment or the angle and drag the original points and $O$. Segment $[A\'B\']$ is parallel and equal to $[AB]$, and $\\angle x\'A\'y\' = \\angle xAy$.',
        'Tab 3: drag $A$ or turn the line $(d)$ and see that $(d)$ is perpendicular to $[AA\']$ at its midpoint $H$, i.e. $AH = HA\'$.',
        'Tab 4: choose a figure, drag the handle along the axes and press Fold / reflect to see the image coincide with the figure.'
      ],
      property: 'Property: reflections keep lengths and angles ($A\'B\' = AB$ and $\\angle x\'A\'y\' = \\angle xAy$), so the image has the same size as the original.',
      facts: [
        ['Reflection in a point $O$', '$O$ is the midpoint of $[MM\']$, so $OM = OM\'$'],
        ['Reflection in a line $(d)$', '$(d) \\perp [AA\']$ at the midpoint of $[AA\']$'],
        ['Number of axes', 'Isosceles triangle $1$, rectangle $2$, equilateral triangle $3$, square $4$, circle $\\infty$']
      ],
      summary: [
        'If $OM = 3$ then $OM\' = 3$ and $M, O, M\'$ lie on one line.',
        'Reflection in a point sends segment $[AB]$ to $[A\'B\']$, parallel and equal to $[AB]$.',
        'Reflection in a line $(d)$: $AH = HA\'$ and $(d) \\perp [AA\']$.',
        'An axis of symmetry is a line that folds the figure so both halves coincide exactly.'
      ],
      realLife: 'Your image in a mirror is a reflection in a line, and a leaf or a butterfly wing has an axis of symmetry.'
    }
  });
})();
