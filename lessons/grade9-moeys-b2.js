/* មេរៀនថ្នាក់ទី ៩ (ក្រសួងអប់រំ យុវជន និងកីឡា) — Batch 2/3
   D) ទ្រឹស្តីបទតាលែស                          (thales)         — មេរៀនទី ១៥
   E) ត្រីកោណដូចគ្នា និងទំនាក់ទំនងមាត្រ          (similar-metric) — មេរៀនទី ១៦
   F) ពហុកោណ                                    (polygons)       — មេរៀនទី ១៧
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, drawGrid, attachDrag, makeHandle, arcPath, unitVec } = Construct2D.helpers;
  const D = Math.PI / 180;
  const UN = 25;                                         // 1 ឯកតា = 25 px
  const f1 = (x) => x.toFixed(1);
  const f2 = (x) => x.toFixed(2);
  const f3 = (x) => x.toFixed(3);
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const mid = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
  const lerp = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
  const projT = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y; return ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy); };
  const away = (O, p, k) => { const u = unitVec(O, p); return { x: p.x + u.x * k, y: p.y + u.y * k }; };
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); };
  const setPt = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  const place = (lbl, x, y) => { lbl.setAttribute('x', x); lbl.setAttribute('y', y + 5); };
  const angleAt = (p, q, r) => {
    const a = dist(q, r), b = dist(p, r), c = dist(p, q);
    return Math.acos(clamp((b * b + c * c - a * a) / (2 * b * c), -1, 1)) / D;
  };
  const triArea = (A, B, C) => Math.abs((B.x - A.x) * (C.y - A.y) - (C.x - A.x) * (B.y - A.y)) / 2;
  const polygonArea = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p.x * q.y - q.x * p.y; } return Math.abs(s) / 2; };
  const centroid = (P) => ({ x: P.reduce((s, p) => s + p.x, 0) / P.length, y: P.reduce((s, p) => s + p.y, 0) / P.length });
  const onCircle = (O, R, deg) => ({ x: O.x + R * Math.cos(deg * D), y: O.y + R * Math.sin(deg * D) });
  const angOf = (O, p) => Math.atan2(p.y - O.y, p.x - O.x) / D;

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
  const rightMark = (node, V, Q, S, z) => {                 // សញ្ញាមុំកែងត្រង់ V រវាង VQ និង VS
    const u = unitVec(V, Q), v = unitVec(V, S);
    node.setAttribute('points', `${V.x + u.x * z},${V.y + u.y * z} ${V.x + (u.x + v.x) * z},${V.y + (u.y + v.y) * z} ${V.x + v.x * z},${V.y + v.y * z}`);
  };
  const angArc = (node, V, Q, S, r) => {
    const u = unitVec(V, Q), v = unitVec(V, S);
    node.setAttribute('d', arcPath(V, r, Math.atan2(u.y, u.x), Math.atan2(v.y, v.x)));
  };
  const resetBar = (L, onReset) => {
    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn-reset'; b.textContent = L.reset || 'Reset';
    b.addEventListener('click', onReset);
    bar.appendChild(b);
    return bar;
  };
  /** ប៊ូតុង «▶ លេងចលនាសង់» + ម៉ាស៊ីនចលនា (ដែកឈាន / បន្ទាត់ / បន្ទាត់កែង); groups = ធាតុ SVG តាមជំហាន, plans = segments តាមជំហាន */
  function addReplay(stage, svg, api, L, groups, plans) {
    const r = Construct2D.helpers.makeReplay({ labels: L, fmtNum: api.fmt }, groups, { svg, plans });
    stage.appendChild(r);
    return r;
  }
  /** បន្ទាត់កែងរំកិល: ទិសកែង (ឯកតា) នឹង d ដែលចង្អុលទៅខាង toward */
  const perpToward = (d, from, toward) => {
    const u = unitVec({ x: 0, y: 0 }, d); let w = { x: -u.y, y: u.x };
    if (w.x * (toward.x - from.x) + w.y * (toward.y - from.y) < 0) w = { x: -w.x, y: -w.y };
    return w;
  };
  const clear = (n) => { while (n.firstChild) n.removeChild(n.firstChild); };
  const RM = { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 2, 'data-kind': 'right-mark' };

  /** ប៊ូតុងជ្រើសរបៀប (class mode-switch ដូចមេរៀនមានស្រាប់) */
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

  /** មេរៀនច្រើនរបៀប: modes = [(stage, api, L) => void] */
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

  /** របៀបដែលមានរបៀបរង (sub-switch): subs = [mountFn], pre = [prefix] */
  function withSubs(subs, pre) {
    return function (stage, api, L) {
      const holder = document.createElement('div');
      const sub = makeSwitch(L.sub || subs.map((s, i) => String(i + 1)), (i) => pick(i));
      sub.sw.classList.add('sub-switch');
      let cur = -1, subClean = null;
      const stopSub = () => { const c = subClean; subClean = null; if (c) c(); };
      function pick(i) {
        if (i === cur) return;
        stopSub();
        cur = i; holder.innerHTML = ''; sub.set(i);
        api.show(pre[i]);
        subClean = subs[i](holder, api, L) || null;
      }
      stage.append(sub.sw, holder);
      pick(0);
      return stopSub;
    };
  }

  /* =====================================================================
     មេរៀន D — ទ្រឹស្តីបទតាលែស (thales) — ៤ Tab តាមមេរៀនទី ១៥
       Tab 1 បន្ទាត់ស្របស្មើចម្ងាយ · Tab 2 តាលែស (បន្ទាត់ស្រប ៣ + ខ្នាត់ ២)
       Tab 3 ក្នុងត្រីកោណ (+ បាតមធ្យម, ច្រាសតាលែស) · Tab 4 ក្នុងចតុកោណព្នាយ (+ បាតមធ្យម, ច្រាស)
     ===================================================================== */
  const TH = { A: { x: 170, y: 38 }, B: { x: 45, y: 252 }, C: { x: 355, y: 252 }, T0: 0.4, S0: 0.7, MIN: 0.1, MAX: 0.9, SNAP: 0.03, PSNAP: 0.02,
    BOX: { x0: 22, x1: 378, y0: 30, y1: 272 }, MIN_AREA: 4000 };
  /** ផលធៀបទាំងអស់ស្មើគ្នា → "a = b = c" បើមិនស្មើ → "a ≠ b" */
  const eqStr = (xs) => (xs.every((x) => Math.abs(x - xs[0]) < 1e-9) ? xs.map(f3).join(' = ') : xs.map(f3).join(' ≠ '));
  const joinU = (xs) => xs.map((x) => f2(x / UN)).join(' = ');
  const snapHalf = (v) => (Math.abs(v - 0.5) < TH.SNAP ? 0.5 : v);

  /** សញ្ញាស្មើគ្នា (tick) n ដើមលើអង្កត់ p–q */
  function tickSet(svg, n, color) {
    const ls = Array.from({ length: n }, () => line(svg, color, 2.2));
    return {
      nodes: ls,
      set(p, q) {
        const m = mid(p, q), u = unitVec(p, q);
        ls.forEach((l, i) => { const o = (i - (n - 1) / 2) * 5, c = { x: m.x + u.x * o, y: m.y + u.y * o };
          setLine(l, { x: c.x + u.y * 6, y: c.y - u.x * 6 }, { x: c.x - u.y * 6, y: c.y + u.x * 6 }); });
      }
    };
  }
  /** ស្លាកស្ថានភាពស្រប/មិនស្រប លើរូប (មិនមានអក្សរតាមភាសា) */
  const badge = (svg) => lbl(svg, '', { 'font-size': 14, 'font-style': 'normal', 'font-weight': 700 });
  const setBadge = (b, on, show, txt) => {
    b.textContent = txt; b.setAttribute('fill', on ? '#059669' : '#d97706'); b.setAttribute('display', show ? 'inline' : 'none'); place(b, 335, 22);
  };
  const extend = (P, s) => { const u = unitVec(P[0], P[P.length - 1]); return [{ x: P[0].x - u.x * s, y: P[0].y - u.y * s }, { x: P[P.length - 1].x + u.x * s, y: P[P.length - 1].y + u.y * s }]; };

  /* ---- Tab 1: បន្ទាត់ស្រប ៤ ស្មើចម្ងាយ ---- */
  const PL3 = { Y0: 60, DX0: 60, DX1: 130, QX: 250, HX0: 320, HMIN: 190, HMAX: 360, GMIN: 20, GMAX: 140, GAP0: 50, GAPMIN: 35, GAPMAX: 55 };
  /** ចំណុចប្រសព្វនៃ d និង d′ ជាមួយបន្ទាត់ស្រប ៤ (គម្លាត gap) — មុខងារសុទ្ធ */
  function interceptPoints(Hx, Gx, gap) {
    if (Gx == null) Gx = PL3.DX1;
    if (gap == null) gap = PL3.GAP0;
    const y0 = PL3.Y0, span = 3 * gap;
    const Y = [0, 1, 2, 3].map((i) => y0 + i * gap);
    const d = Y.map((y) => ({ x: PL3.DX0 + (Gx - PL3.DX0) * (y - y0) / span, y }));
    const e = Y.map((y) => ({ x: PL3.QX + (Hx - PL3.QX) * (y - y0) / span, y }));
    const a = [0, 1, 2].map((i) => dist(d[i], d[i + 1])), b = [0, 1, 2].map((i) => dist(e[i], e[i + 1]));
    return { d, e, a, b, k: a.map((x, i) => x / b[i]) };
  }
  /* ---- Tab 2: បន្ទាត់ស្រប ៣ (AA′ ∥ BB′ ∥ CC′) កាត់ខ្នាត់ d, d′ ---- */
  const TL = { YA: 60, YC: 235, YB0: 135, YBMIN: 95, YBMAX: 200 };
  function thalesLines(yB, Gx, Hx) {
    if (Gx == null) Gx = PL3.DX1;
    if (Hx == null) Hx = PL3.HX0;
    const u = (yB - TL.YA) / (TL.YC - TL.YA);
    const A = { x: PL3.DX0, y: TL.YA }, C = { x: Gx, y: TL.YC }, B = lerp(A, C, u);
    const A2 = { x: PL3.QX, y: TL.YA }, C2 = { x: Hx, y: TL.YC }, B2 = lerp(A2, C2, u);
    const AB = dist(A, B), BC = dist(B, C), AC = dist(A, C), A2B2 = dist(A2, B2), B2C2 = dist(B2, C2), A2C2 = dist(A2, C2);
    return { d: [A, B, C], e: [A2, B2, C2], AB, BC, AC, A2B2, B2C2, A2C2, r1: AB / BC, r2: A2B2 / B2C2, k1: AB / A2B2, k2: BC / B2C2, k3: AC / A2C2 };
  }
  /** kind 0 = ស្មើចម្ងាយ (៤ បន្ទាត់), 1 = តាលែស (៣ បន្ទាត់) */
  function mountLines(kind) {
    return function (stage, api, L) {
      const pre = kind ? 'm2_' : 'm1_', n = kind ? 3 : 4, NM = ['A', 'B', 'C', 'D'].slice(0, n);
      const S0 = { Hx: PL3.HX0, Gx: PL3.DX1, gap: PL3.GAP0, yB: TL.YB0 };
      let S = Object.assign({}, S0), R = null;
      let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
      const svg = newSvg(stage, L.aria);
      const par = NM.map(() => line(svg, '#9ca3af', 2.5));
      const dl = line(svg, '#dc2626', 3), el2 = line(svg, '#2563eb', 3);
      const dd = NM.map(() => dot(svg, '#dc2626', 4)), de = NM.map(() => dot(svg, '#2563eb', 4));
      const lD = lbl(svg, 'd', { fill: '#dc2626' }), lE = lbl(svg, 'd′', { fill: '#2563eb' });
      const pD = NM.map((nm) => lbl(svg, nm, { fill: '#dc2626' })), pE = NM.map((nm) => lbl(svg, nm + '′', { fill: '#2563eb' }));
      const tk = kind === 0 ? { d: [0, 1, 2].map(() => tickSet(svg, 1, '#dc2626')), e: [0, 1, 2].map(() => tickSet(svg, 2, '#2563eb')) } : null;
      const hE = makeHandle(svg, 'd′'), hD = makeHandle(svg, 'd'), hX = makeHandle(svg, kind ? 'B' : 'gap');
      hE.setAttribute('fill', '#2563eb'); hD.setAttribute('fill', '#dc2626'); hX.setAttribute('fill', '#7c3aed');
      function update() {
        const r = R = kind ? thalesLines(S.yB, S.Gx, S.Hx) : interceptPoints(S.Hx, S.Gx, S.gap);
        const [d0, d1] = extend(r.d, 25), [e0, e1] = extend(r.e, 25);
        setLine(dl, d0, d1); setLine(el2, e0, e1);
        r.d.forEach((p, i) => {
          setPt(dd[i], p); setPt(de[i], r.e[i]);
          setLine(par[i], { x: p.x - 22, y: p.y }, { x: r.e[i].x + 22, y: p.y });
          place(pD[i], p.x - 15, p.y - 10); place(pE[i], r.e[i].x + 16, r.e[i].y - 10);
        });
        place(lD, d0.x - 12, d0.y - 4); place(lE, e0.x + 14, e0.y - 4);
        setPt(hE, r.e[n - 1]); setPt(hD, r.d[n - 1]); setPt(hX, kind ? r.d[1] : mid(r.d[3], r.e[3]));
        if (tk) [0, 1, 2].forEach((i) => { tk.d[i].set(r.d[i], r.d[i + 1]); tk.e[i].set(r.e[i], r.e[i + 1]); });
        if (kind === 0) {
          const eq = r.a.every((x) => Math.abs(x - r.a[0]) < 1e-6) && r.b.every((x) => Math.abs(x - r.b[0]) < 1e-6);
          api.emit(pre, {
            AB: f2(r.a[0] / UN), BC: f2(r.a[1] / UN), CD: f2(r.a[2] / UN), A2B2: f2(r.b[0] / UN), B2C2: f2(r.b[1] / UN), C2D2: f2(r.b[2] / UN),
            ed: joinU(r.a), ee: joinU(r.b), k: eqStr(r.k),
            eq: `${L.equalNote || 'equal segments'} ${eq ? '✓' : ''} · ${eqStr(r.k)}`
          }, { Hx: S.Hx, Gx: S.Gx, gap: S.gap, k: r.k[0], equal: eq });
        } else {
          api.emit(pre, {
            AB: f2(r.AB / UN), BC: f2(r.BC / UN), AC: f2(r.AC / UN), A2B2: f2(r.A2B2 / UN), B2C2: f2(r.B2C2 / UN), A2C2: f2(r.A2C2 / UN),
            one: eqStr([r.r1, r.r2]), two: eqStr([r.k1, r.k2, r.k3]), eq: `${L.holds || 'equal ratios'} ✓`
          }, { yB: S.yB, Gx: S.Gx, Hx: S.Hx, r1: r.r1, k: r.k1 });
        }
      }
      attachDrag(svg, hE, (p) => { S.Hx = clamp(p.x, PL3.HMIN, PL3.HMAX); update(); });
      attachDrag(svg, hD, (p) => { S.Gx = clamp(p.x, PL3.GMIN, PL3.GMAX); update(); });
      attachDrag(svg, hX, kind
        ? (p) => { let y = clamp(p.y, TL.YBMIN, TL.YBMAX); const m = (TL.YA + TL.YC) / 2; if (Math.abs(y - m) < 4) y = m; S.yB = y; update(); }
        : (p) => { S.gap = clamp((p.y - PL3.Y0) / 3, PL3.GAPMIN, PL3.GAPMAX); update(); });
      stage.appendChild(resetBar(L, () => { stopA(); S = Object.assign({}, S0); update(); }));
      update();
      [hE, hD, hX].forEach((h) => h.addEventListener('pointerdown', stopA));
      const ticks = tk ? [].concat(...tk.d.map((t) => t.nodes), ...tk.e.map((t) => t.nodes)) : [];
      replay = addReplay(stage, svg, api, L, [
        [dl, el2, lD, lE],
        [].concat(par, dd, de, pD, pE, ticks, [hE, hD, hX])
      ], [
        () => { const [d0, d1] = extend(R.d, 25), [e0, e1] = extend(R.e, 25);                                      // បន្ទាត់គូសខ្នាត់ d និង d′
          return [{ type: 'ruler', a: d0, b: d1, reveal: [dl] }, { type: 'ruler', a: e0, b: e1, reveal: [el2] }]; },
        () => { const sg = R.d.map((p, i) => ({ a: { x: p.x - 22, y: p.y }, b: { x: R.e[i].x + 22, y: p.y } })), w = { x: 0, y: 1 };   // គូស AA′ ដោយបន្ទាត់ រួចរំកិលបន្ទាត់កែងគូសបន្ទាត់ស្រប
          return [{ type: 'ruler', a: sg[0].a, b: sg[0].b, reveal: [par[0]] }, { type: 'square', a: sg[0].a, b: sg[0].b, w }]
            .concat(sg.slice(1).map((s, i) => ({ type: 'square', a: s.a, b: s.b, w, reveal: [par[i + 1]] }))); }
      ]);
      return () => replay.destroyAnim();
    };
  }

  /* ---- Tab 3: តាលែសក្នុងត្រីកោណ ---- */
  /** តាលែសក្នុងត្រីកោណ: E លើ AB (AE = t·AB), F លើ AC (AF = s·AC) — មុខងារសុទ្ធ */
  function thalesTriangle(A, B, C, t, s) {
    const E = lerp(A, B, t), F = lerp(A, C, s);
    const AB = dist(A, B), AC = dist(A, C), AE = dist(A, E), EB = dist(E, B), AF = dist(A, F), FC = dist(F, C), EF = dist(E, F), BC = dist(B, C);
    return { E, F, AB, AC, AE, EB, AF, FC, EF, BC, r1: AE / AB, r2: AF / AC, r3: EF / BC, r4: AE / EB, r5: AF / FC, parallel: Math.abs(s - t) < 1e-9 };
  }
  /** ដែកឈាន: ធ្នូពីចុង X, Y (កាំ 0.75·XY) កាត់គ្នាត្រង់ P, Q → បន្ទាត់ PQ កាត់ XY ត្រង់ចំណុចកណ្តាល */
  function midpointPlan(X, Y) {
    const d = dist(X, Y), r = 0.75 * d, M = mid(X, Y), u = unitVec(X, Y), nv = { x: -u.y, y: u.x };
    const h = Math.sqrt(Math.max(0, r * r - d * d / 4)), P = { x: M.x + nv.x * h, y: M.y + nv.y * h }, Q = { x: M.x - nv.x * h, y: M.y - nv.y * h };
    const k = 12 * D, tmp = { color: '#f59e0b' };
    const arc = (c) => {
      const aP = Math.atan2(P.y - c.y, P.x - c.x); let sw = Math.atan2(Q.y - c.y, Q.x - c.x) - aP;
      while (sw > Math.PI) sw -= 2 * Math.PI;
      while (sw <= -Math.PI) sw += 2 * Math.PI;
      const sg = sw < 0 ? -1 : 1;
      return { type: 'compass', c, r, a0: aP - sg * k, sweep: sw + sg * 2 * k, temp: tmp };
    };
    return [arc(X), arc(Y), { type: 'ruler', a: P, b: Q, temp: tmp }];
  }
  /** kind 0 = ទ្រឹស្តីបទ, 1 = បាតមធ្យម, 2 = ច្រាសតាលែស */
  function mountTri(kind) {
    const pre = ['m3a_', 'm3b_', 'm3c_'][kind];
    return function (stage, api, L) {
      const V0 = () => ({ A: { ...TH.A }, B: { ...TH.B }, C: { ...TH.C } });
      let P = V0(), S = kind === 1 ? { t: 0.5, s: 0.5 } : { t: TH.T0, s: kind === 2 ? TH.S0 : TH.T0 };
      let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
      const svg = newSvg(stage, L.aria);
      const triF = el('polygon', { fill: 'rgba(37,99,235,.07)', stroke: 'none' }, svg);
      const eAB = line(svg, '#1f2937', 2.5), eBC = line(svg, '#1f2937', 2.5), eCA = line(svg, '#1f2937', 2.5);
      const ef = line(svg, '#dc2626', 3.5);
      const tk = kind === 1 ? { AE: tickSet(svg, 1, '#2563eb'), EB: tickSet(svg, 1, '#2563eb'), AF: tickSet(svg, 2, '#7c3aed'), FC: tickSet(svg, 2, '#7c3aed') } : null;
      const dE = dot(svg, '#dc2626'), dF = dot(svg, '#2563eb');
      const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C'), lE = lbl(svg, 'E'), lF = lbl(svg, 'F');
      const bd = badge(svg);
      let hs = [];
      if (kind === 1) hs = ['A', 'B', 'C'].map((n) => { const h = makeHandle(svg, n); h.setAttribute('fill', '#7c3aed'); return h; });
      else { const hE = makeHandle(svg, 'E'), hF = makeHandle(svg, 'F'); hE.setAttribute('fill', '#dc2626'); hF.setAttribute('fill', '#2563eb'); hs = [hE, hF]; }
      const Gc = () => centroid([P.A, P.B, P.C]);
      const put = (l, p) => { const q = away(Gc(), p, 16); place(l, clamp(q.x, 12, W - 12), clamp(q.y - 5, 14, HT - 12)); };
      function update() {
        const { A, B, C } = P, r = thalesTriangle(A, B, C, S.t, S.s), par = r.parallel;
        triF.setAttribute('points', `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`);
        setLine(eAB, A, B); setLine(eBC, B, C); setLine(eCA, C, A);
        setLine(ef, r.E, r.F); setPt(dE, r.E); setPt(dF, r.F);
        if (kind === 1) { hs.forEach((h, i) => setPt(h, [A, B, C][i])); tk.AE.set(A, r.E); tk.EB.set(r.E, B); tk.AF.set(A, r.F); tk.FC.set(r.F, C); }
        else { setPt(hs[0], r.E); setPt(hs[1], r.F); }
        ef.setAttribute('stroke', kind === 2 ? (par ? '#059669' : '#f59e0b') : '#dc2626');
        eBC.setAttribute('stroke', kind === 2 && par ? '#059669' : '#1f2937');
        setBadge(bd, par, kind === 2, par ? 'EF ∥ BC ✓' : 'EF ∦ BC ✗');
        put(lA, A); put(lB, B); put(lC, C); put(lE, r.E); put(lF, r.F);
        const vd = L.verdict || [], mdl = L.mid || [], U = (v) => f2(v / UN);
        const midOk = par && Math.abs(S.t - 0.5) < 1e-9;
        const raw = { t: S.t, s: S.s, par, kind, mid: midOk, r1: r.r1, r2: r.r2, r3: r.r3, r4: r.r4, r5: r.r5 };
        const base = { AE: U(r.AE), EB: U(r.EB), AF: U(r.AF), FC: U(r.FC), EF: U(r.EF), BC: U(r.BC) };
        if (kind === 0) {
          api.emit(pre, Object.assign(base, {
            one: eqStr([r.r1, r.r2, r.r3]), two: eqStr([r.r4, r.r5]),
            mid: midOk ? `${mdl[0] || 'E, F are midpoints'}: EF = ${U(r.EF)} = ${U(r.BC)} ÷ 2` : (mdl[1] || 'Not the midpoint'),
            eq: `${vd[0] || 'EF ∥ BC'}`
          }), raw);
        } else if (kind === 1) {
          api.emit(pre, Object.assign(base, { half: `${U(r.EF)} = ${U(r.BC / 2)}`, eq: mdl[0] || 'E, F are midpoints' }), raw);
        } else {
          api.emit(pre, { AE: U(r.AE), AB: U(r.AB), AF: U(r.AF), AC: U(r.AC), EF: U(r.EF), BC: U(r.BC),
            one: eqStr([r.r1, r.r2]), eq: par ? (vd[0] || 'EF ∥ BC') : (vd[1] || 'EF not parallel to BC') }, raw);
        }
      }
      if (kind === 1) {
        const nm = ['A', 'B', 'C'];
        hs.forEach((h, i) => attachDrag(svg, h, (p) => {
          const q = { x: clamp(p.x, TH.BOX.x0, TH.BOX.x1), y: clamp(p.y, TH.BOX.y0, TH.BOX.y1) };
          const nt = { A: { ...P.A }, B: { ...P.B }, C: { ...P.C } }; nt[nm[i]] = q;
          if (triArea(nt.A, nt.B, nt.C) < TH.MIN_AREA) return;
          P = nt; update();
        }));
      } else {
        attachDrag(svg, hs[0], (p) => {
          let t = clamp(projT(p, P.A, P.B), TH.MIN, TH.MAX);
          if (kind === 0) { t = snapHalf(t); S = { t, s: t }; } else { if (Math.abs(t - S.s) < TH.PSNAP) t = S.s; S = { t, s: S.s }; }
          update();
        });
        attachDrag(svg, hs[1], (p) => {
          let s = clamp(projT(p, P.A, P.C), TH.MIN, TH.MAX);
          if (kind === 0) { s = snapHalf(s); S = { t: s, s }; } else { if (Math.abs(s - S.t) < TH.PSNAP) s = S.t; S = { t: S.t, s }; }
          update();
        });
      }
      stage.appendChild(resetBar(L, () => { stopA(); P = V0(); S = kind === 1 ? { t: 0.5, s: 0.5 } : { t: TH.T0, s: kind === 2 ? TH.S0 : TH.T0 }; update(); }));
      update();
      hs.forEach((h) => h.addEventListener('pointerdown', stopA));
      const sqEF = () => { const { A, B, C } = P, r = thalesTriangle(A, B, C, S.t, S.s);             // បន្ទាត់កែងរំកិលតាម BC → គូស EF (បើស្រប) ឬបន្ទាត់ត្រង់ (បើមិនស្រប)
        if (!r.parallel) return [{ type: 'ruler', a: r.E, b: r.F, reveal: [ef] }];
        return [{ type: 'square', a: B, b: C, w: perpToward({ x: C.x - B.x, y: C.y - B.y }, B, A) },
          { type: 'square', a: r.E, b: r.F, w: perpToward({ x: r.F.x - r.E.x, y: r.F.y - r.E.y }, r.E, A), reveal: [ef] }]; };
      const sides = [triF, eAB, eBC, eCA, lA, lB, lC];
      const rulers = () => [{ type: 'ruler', a: P.B, b: P.C, reveal: [eBC] }, { type: 'ruler', a: P.B, b: P.A, reveal: [eAB] }, { type: 'ruler', a: P.A, b: P.C, reveal: [eCA] }];
      if (kind === 1) {
        replay = addReplay(stage, svg, api, L, [sides.concat(hs), [dE, dF, lE, lF].concat(tk.AE.nodes, tk.EB.nodes, tk.AF.nodes, tk.FC.nodes), [ef]],
          [rulers, () => midpointPlan(P.A, P.B).concat(midpointPlan(P.A, P.C)), sqEF]);
      } else {
        replay = addReplay(stage, svg, api, L, [sides, [dE, lE, hs[0]], [ef, dF, lF, hs[1], bd]], [rulers, () => [], sqEF]);
      }
      return () => replay.destroyAnim();
    };
  }

  /* ---- Tab 4: ចតុកោណព្នាយ ABCD (AB ∥ DC) ---- */
  const TP = { A: { x: 130, y: 55 }, B: { x: 285, y: 55 }, D: { x: 45, y: 250 }, C: { x: 355, y: 250 }, T0: 0.4, MIN: 0.1, MAX: 0.9 };
  /** E = A + t·(D − A), F = B + s·(C − B) (s = t ⇒ EF ∥ AB ∥ DC) — មុខងារសុទ្ធ */
  function trapezoidParallel(A, B, C, D, t, s) {
    if (s == null) s = t;
    const E = lerp(A, D, t), F = lerp(B, C, s);
    const AE = dist(A, E), DE = dist(D, E), AD = dist(A, D), BF = dist(B, F), FC = dist(F, C), BC = dist(B, C);
    return { E, F, AE, DE, AD, BF, FC, BC, EF: dist(E, F), AB: dist(A, B), DC: dist(D, C),
      r1: AE / AD, r2: BF / BC, r3: AE / DE, r4: BF / FC, r5: DE / AD, r6: FC / BC, r7: AD / AE, r8: BC / BF, parallel: Math.abs(s - t) < 1e-9 };
  }
  function mountThalesTrap(stage, api, L) {
    const { A, B, C, D: Dd } = TP;
    let t = TP.T0, s = TP.T0, conv = false;
    let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
    const svg = newSvg(stage, L.aria);
    const trF = el('polygon', { points: `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y} ${Dd.x},${Dd.y}`, fill: 'rgba(37,99,235,.07)', stroke: 'none' }, svg);
    const eDC = line(svg, '#1f2937', 2.5), eAB = line(svg, '#1f2937', 2.5), eAD = line(svg, '#1f2937', 2.5), eBC = line(svg, '#1f2937', 2.5);
    setLine(eDC, Dd, C); setLine(eAB, A, B); setLine(eAD, A, Dd); setLine(eBC, B, C);
    const ef = line(svg, '#dc2626', 3.5);
    const dE = dot(svg, '#dc2626'), dF = dot(svg, '#dc2626');
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C'), lD = lbl(svg, 'D'), lE = lbl(svg, 'E'), lF = lbl(svg, 'F');
    const bd = badge(svg);
    const hE = makeHandle(svg, 'E'), hF = makeHandle(svg, 'F');
    hE.setAttribute('fill', '#dc2626'); hF.setAttribute('fill', '#dc2626');
    place(lA, A.x - 8, A.y - 14); place(lB, B.x + 8, B.y - 14); place(lC, C.x + 16, C.y + 14); place(lD, Dd.x - 16, Dd.y + 14);
    const bar = resetBar(L, () => { stopA(); t = s = TP.T0; conv = false; update(); });
    const mkBtn = (cls, txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = txt; b.addEventListener('click', () => { stopA(); fn(); update(); }); return b; };
    const bMid = mkBtn('btn-mid', L.midBtn || 'Midline', () => { t = s = 0.5; });
    const bConv = mkBtn('btn-conv', L.convBtn || 'Converse', () => { conv = !conv; if (conv) s = t + 0.2 <= TP.MAX ? t + 0.2 : t - 0.2; else s = t; });
    bar.prepend(bMid, bConv);
    function update() {
      const r = trapezoidParallel(A, B, C, Dd, t, s), par = r.parallel, U = (v) => f2(v / UN), vd = L.verdictT || [];
      setLine(ef, r.E, r.F); setPt(dE, r.E); setPt(dF, r.F); setPt(hE, r.E); setPt(hF, r.F);
      ef.setAttribute('stroke', conv ? (par ? '#059669' : '#f59e0b') : '#dc2626');
      setBadge(bd, par, conv, par ? 'EF ∥ AB ✓' : 'EF ∦ AB ✗');
      bConv.setAttribute('aria-pressed', String(conv)); bMid.setAttribute('aria-pressed', String(par && Math.abs(t - 0.5) < 1e-9));
      place(lE, r.E.x - 16, r.E.y); place(lF, r.F.x + 16, r.F.y);
      const midOk = par && Math.abs(t - 0.5) < 1e-9;
      api.emit('m4_', {
        AB: U(r.AB), DC: U(r.DC), AE: U(r.AE), DE: U(r.DE), BF: U(r.BF), FC: U(r.FC), EF: U(r.EF),
        r1: eqStr([r.r1, r.r2]), r2: eqStr([r.r5, r.r6]), r3: eqStr([r.r3, r.r4]), r4: eqStr([r.r7, r.r8]),
        mid: midOk ? `${U(r.EF)} = ${U((r.AB + r.DC) / 2)}` : (L.midOff || 'Not the midline'),
        eq: par ? (vd[0] || 'EF ∥ AB ∥ DC') : (vd[1] || 'EF not parallel to AB')
      }, { t, s, par, conv, mid: midOk, r1: r.r1, r2: r.r2, r3: r.r3, r4: r.r4 });
    }
    const snapT = (v) => { v = clamp(v, TP.MIN, TP.MAX); for (const q of [1 / 3, 0.5, 2 / 3]) if (Math.abs(v - q) < 0.02) return q; return v; };
    attachDrag(svg, hE, (p) => { let v = snapT(projT(p, A, Dd)); if (conv) { if (Math.abs(v - s) < 0.02) v = s; t = v; } else { t = s = v; } update(); });
    attachDrag(svg, hF, (p) => { let v = snapT(projT(p, B, C)); if (conv) { if (Math.abs(v - t) < 0.02) v = t; s = v; } else { t = s = v; } update(); });
    stage.appendChild(bar);
    update();
    [hE, hF].forEach((h) => h.addEventListener('pointerdown', stopA));
    const dir = { x: C.x - Dd.x, y: C.y - Dd.y }, wUp = perpToward(dir, Dd, A);          // បន្ទាត់កែងដាក់លើ DC រំកិលទៅខាង AB
    replay = addReplay(stage, svg, api, L, [
      [trF, eDC, eAB, lC, lD, lA, lB],
      [eAD, eBC],
      [ef, dE, dF, lE, lF, hE, hF, bd]
    ], [
      () => [{ type: 'ruler', a: Dd, b: C, reveal: [eDC] },                                                    // គូសបាត DC
        { type: 'square', a: Dd, b: C, w: wUp }, { type: 'square', a: A, b: B, w: wUp, reveal: [eAB] }],       // រំកិលបន្ទាត់កែង គូស AB ∥ DC
      () => [{ type: 'ruler', a: A, b: Dd, reveal: [eAD] }, { type: 'ruler', a: B, b: C, reveal: [eBC] }],      // ភ្ជាប់ AD, BC
      () => { const r = trapezoidParallel(A, B, C, Dd, t, s);                                                    // បន្ទាត់កែងរំកិលគូស EF ∥ AB ∥ DC (បើមិនស្រប ប្រើបន្ទាត់)
        return r.parallel ? [{ type: 'square', a: Dd, b: C, w: wUp }, { type: 'square', a: r.E, b: r.F, w: wUp, reveal: [ef] }]
          : [{ type: 'ruler', a: r.E, b: r.F, reveal: [ef] }]; }
    ]);
    return () => replay.destroyAnim();
  }

  /* =====================================================================
     មេរៀន E — ត្រីកោណដូចគ្នា និងទំនាក់ទំនងមាត្រ (similar-metric)
     ===================================================================== */
  const SM = {
    INIT: { A: { x: 60, y: 165 }, B: { x: 25, y: 265 }, C: { x: 120, y: 265 } },
    BOX: { x0: 20, x1: 125, y0: 150, y1: 270 }, MIN_AREA: 700, AX: 160, AY: 272, K0: 1.5, KMIN: 0.5, KMAX: 2
  };
  /** ត្រីកោណរូបភាពដូចត្រីកោណដើមដោយផលធៀប k (ដាក់ជាប់មុំខាងក្រោម-ឆ្វេងនៃប្រអប់) — មុខងារសុទ្ធ */
  function similarImage(T, k) {
    const P = [T.A, T.B, T.C], mnx = Math.min(P[0].x, P[1].x, P[2].x), mxy = Math.max(P[0].y, P[1].y, P[2].y);
    return P.map((q) => ({ x: SM.AX + k * (q.x - mnx), y: SM.AY - k * (mxy - q.y) }));
  }
  const cloneT = (T) => ({ A: { ...T.A }, B: { ...T.B }, C: { ...T.C } });

  const SIDE_COL = [['#1f2937', '#1f2937', '#1f2937'], ['#dc2626', '#1f2937', '#2563eb'], ['#dc2626', '#059669', '#2563eb']];
  function mountSimilar(kind) {
    const pre = ['m1a_', 'm1b_', 'm1c_'][kind];
    return function (stage, api, L) {
      let T = cloneT(SM.INIT), k = SM.K0;
      const svg = newSvg(stage, L.aria);
      const polyO = el('polygon', { fill: 'rgba(37,99,235,.08)', stroke: 'none' }, svg);
      const polyI = el('polygon', { fill: 'rgba(245,158,11,.10)', stroke: 'none' }, svg);
      const sO = SIDE_COL[kind].map((c) => line(svg, c, 2.8)), sI = SIDE_COL[kind].map((c) => line(svg, c, 2.8));
      const arcs = [];                                                    // [{o, i, v}] v: ជ្រុង 0=A 1=B
      const arcCols = ['#7c3aed', '#059669'];
      const shown = kind === 0 ? 2 : (kind === 1 ? 1 : 0);
      for (let j = 0; j < shown; j++) arcs.push({ o: el('path', { fill: 'none', stroke: arcCols[j], 'stroke-width': 2.5 }, svg), i: el('path', { fill: 'none', stroke: arcCols[j], 'stroke-width': 2.5 }, svg) });
      const nm = ['A', 'B', 'C'];
      const lO = nm.map((n) => lbl(svg, n)), lI = nm.map((n) => lbl(svg, n + '′', { fill: '#b45309' }));
      const hs = nm.map((n) => { const h = makeHandle(svg, n); h.setAttribute('fill', '#2563eb'); return h; });
      function update() {
        const Pi = similarImage(T, k), Po = [T.A, T.B, T.C];
        const [A, B, C] = Po, [A2, B2, C2] = Pi;
        polyO.setAttribute('points', Po.map((p) => `${p.x},${p.y}`).join(' ')); polyI.setAttribute('points', Pi.map((p) => `${p.x},${p.y}`).join(' '));
        [[0, 1], [1, 2], [2, 0]].forEach(([i, j], s) => { setLine(sO[s], Po[i], Po[j]); setLine(sI[s], Pi[i], Pi[j]); });
        if (arcs[0]) { angArc(arcs[0].o, A, B, C, 18); angArc(arcs[0].i, A2, B2, C2, 18); }
        if (arcs[1]) { angArc(arcs[1].o, B, C, A, 18); angArc(arcs[1].i, B2, C2, A2, 18); }
        const G1 = centroid(Po), G2 = centroid(Pi);
        Po.forEach((p, i) => { const q = away(G1, p, 16); place(lO[i], q.x, q.y); setPt(hs[i], p); });
        Pi.forEach((p, i) => { const q = away(G2, p, 16); place(lI[i], q.x, q.y); });
        const AB = dist(A, B), BC = dist(B, C), CA = dist(C, A), A2B2 = dist(A2, B2), B2C2 = dist(B2, C2), C2A2 = dist(C2, A2);
        const r1 = A2B2 / AB, r2 = B2C2 / BC, r3 = C2A2 / CA;
        const aA = angleAt(A, B, C), aB = angleAt(B, C, A), aC = angleAt(C, A, B), bA = angleAt(A2, B2, C2), bB = angleAt(B2, C2, A2), bC = angleAt(C2, A2, B2);
        const vd = L.sim || [];
        const raw = { k, r1, r2, r3, aA, aB, aC, bA, bB, bC };
        if (kind === 0) {
          api.emit(pre, {
            A: aA, A2: bA, B: aB, B2: bB, C: aC, C2: bC, r1: f3(r1), r2: f3(r2), r3: f3(r3), k: f2(k),
            eq: `∠A = ∠A′, ∠B = ∠B′ ⇒ ${vd[0] || 'similar'} (k = ${f2(k)})`
          }, raw);
        } else if (kind === 1) {
          api.emit(pre, {
            AB: f2(AB / UN), A2B2: f2(A2B2 / UN), AC: f2(CA / UN), A2C2: f2(C2A2 / UN), r1: f3(r1), r2: f3(r3), A: aA, A2: bA, r3: f3(r2), k: f2(k),
            eq: `A′B′ ÷ AB = A′C′ ÷ AC = ${f3(r1)}, ∠A = ∠A′ ⇒ ${vd[1] || 'similar'}`
          }, raw);
        } else {
          api.emit(pre, {
            AB: f2(AB / UN), BC: f2(BC / UN), CA: f2(CA / UN), A2B2: f2(A2B2 / UN), B2C2: f2(B2C2 / UN), C2A2: f2(C2A2 / UN),
            r1: f3(r1), r2: f3(r2), r3: f3(r3), k: f2(k),
            eq: `${f3(r1)} = ${f3(r2)} = ${f3(r3)} ⇒ ${vd[2] || 'similar'}`
          }, raw);
        }
      }
      hs.forEach((h, i) => attachDrag(svg, h, (p) => {
        const q = { x: clamp(p.x, SM.BOX.x0, SM.BOX.x1), y: clamp(p.y, SM.BOX.y0, SM.BOX.y1) };
        const nt = cloneT(T); nt[nm[i]] = q;
        if (triArea(nt.A, nt.B, nt.C) < SM.MIN_AREA) return;
        T = nt; update();
      }));
      const bar = resetBar(L, () => { T = cloneT(SM.INIT); k = SM.K0; input.value = String(k); update(); });
      const wrap = document.createElement('label'); wrap.className = 'k-control';
      const cap = document.createElement('span'); cap.textContent = (L.kLabel || 'k') + ' ';
      const input = document.createElement('input');
      input.type = 'range'; input.className = 'k-slider'; input.min = String(SM.KMIN); input.max = String(SM.KMAX); input.step = '0.1'; input.value = String(k);
      input.setAttribute('aria-label', L.kLabel || 'k');
      input.addEventListener('input', () => { k = clamp(Math.round(parseFloat(input.value) * 10) / 10, SM.KMIN, SM.KMAX); update(); });
      wrap.append(cap, input); bar.prepend(wrap);
      stage.appendChild(bar);
      update();
    };
  }

  /* ---- ទំនាក់ទំនងមាត្រក្នុងត្រីកោណកែង ---- */
  const RT = { B: { x: 50, y: 240 }, C: { x: 350, y: 240 }, PHI0: 55, MIN: 12, MAX: 168 };
  /** ត្រីកោណ ABC កែងត្រង់ A (A លើកន្លះរង្វង់អង្កត់ផ្ចិត BC), H ជាជើងកម្ពស់ — មុខងារសុទ្ធ */
  function rightRelations(A, B, C) {
    const H = { x: A.x, y: B.y };
    const AB = dist(A, B), AC = dist(A, C), BC = dist(B, C), AH = dist(A, H), HB = dist(H, B), HC = dist(H, C);
    return {
      H, AB, AC, BC, AH, HB, HC,
      f1: [AC * AC, BC * HC], f2: [AB * AB, BC * HB], f3: [AH * AH, HC * HB], f4: [AB * AC, BC * AH],
      f5: [BC * BC, AB * AB + AC * AC], f6: [1 / (AC * AC) + 1 / (AB * AB), 1 / (AH * AH)]
    };
  }
  function mountRightTri(stage, api, L) {
    const { B, C } = RT, O = mid(B, C), R = dist(B, C) / 2;
    let phi = RT.PHI0;
    let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
    const svg = newSvg(stage, L.aria);
    const semi = el('path', { d: `M ${B.x} ${B.y} A ${R} ${R} 0 0 1 ${C.x} ${C.y}`, fill: 'rgba(37,99,235,.05)', stroke: '#9ca3af', 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, svg);
    const tri = el('polygon', { fill: 'rgba(37,99,235,.10)', stroke: 'none' }, svg);
    const eBC = line(svg, '#1f2937', 2.5), eAB = line(svg, '#1f2937', 2.5), eAC = line(svg, '#1f2937', 2.5);
    setLine(eBC, B, C);
    const ah = line(svg, '#dc2626', 3, { 'stroke-dasharray': '7 4' });
    const rmA = el('polyline', RM, svg), rmH = el('polyline', RM, svg);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C'), lH = lbl(svg, 'H');
    const h = makeHandle(svg, 'A'); h.setAttribute('fill', '#7c3aed');
    place(lB, B.x - 16, B.y + 14); place(lC, C.x + 16, C.y + 14);
    const apex = () => ({ x: O.x + R * Math.cos(phi * D), y: O.y - R * Math.sin(phi * D) });
    function update() {
      const A = apex();
      const r = rightRelations(A, B, C);
      tri.setAttribute('points', `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`);
      setLine(eAB, B, A); setLine(eAC, A, C);
      setLine(ah, A, r.H); rightMark(rmA, A, B, C, 12); rightMark(rmH, r.H, A, C, 11);
      place(lA, A.x, A.y - 16); place(lH, r.H.x, r.H.y + 18);
      setPt(h, A);
      const u = (v) => f2(v / UN), sq = (p) => [p[0] / (UN * UN), p[1] / (UN * UN)], eqs = (p) => `${f2(p[0])} = ${f2(p[1])}`;
      api.emit('m2_', {
        AB: u(r.AB), AC: u(r.AC), BC: u(r.BC), AH: u(r.AH), HB: u(r.HB), HC: u(r.HC),
        f1: eqs(sq(r.f1)), f2: eqs(sq(r.f2)), f3: eqs(sq(r.f3)),
        f4: eqs([r.f4[0] / (UN * UN), r.f4[1] / (UN * UN)]), f5: eqs(sq(r.f5)),
        f6: `${(r.f6[0] * UN * UN).toFixed(4)} = ${(r.f6[1] * UN * UN).toFixed(4)}`
      }, { phi, AB: r.AB / UN, AC: r.AC / UN, AH: r.AH / UN, HB: r.HB / UN, HC: r.HC / UN, BC: r.BC / UN });
    }
    attachDrag(svg, h, (p) => {
      let a = Math.atan2(O.y - p.y, p.x - O.x) / D;                      // ទិស: y ឡើងលើ
      if (p.y > O.y) a = p.x < O.x ? 180 : 0;
      a = clamp(a, RT.MIN, RT.MAX);
      if (Math.abs(a - 90) <= 2.5) a = 90;
      phi = a; update();
    });
    stage.appendChild(resetBar(L, () => { stopA(); phi = RT.PHI0; update(); }));
    update();
    h.addEventListener('pointerdown', stopA);
    replay = addReplay(stage, svg, api, L, [
      [eBC, lB, lC],
      [semi],
      [eAB, eAC, tri, rmA, lA, h],
      [ah, rmH, lH]
    ], [
      () => [{ type: 'ruler', a: B, b: C, reveal: [eBC] }],                                                     // បន្ទាត់គូសអ៊ីប៉ូតេនុស BC
      () => [{ type: 'compass', c: O, r: R, a0: Math.PI, sweep: Math.PI, reveal: [semi] }],                     // ដែកឈានគូរកន្លះរង្វង់អង្កត់ផ្ចិត BC
      () => { const A = apex(); return [{ type: 'ruler', a: B, b: A, reveal: [eAB] }, { type: 'ruler', a: A, b: C, reveal: [eAC] }]; },   // ភ្ជាប់ AB, AC → ∠A = 90°
      () => { const A = apex(), H = rightRelations(A, B, C).H; return [{ type: 'square', a: H, b: A, w: unitVec(H, C), reveal: [ah] }]; }  // បន្ទាត់កែងពី A ចុះ BC ត្រង់ H
    ]);
    return () => replay.destroyAnim();
  }

  /* =====================================================================
     មេរៀន F — ពហុកោណ (polygons)
     ===================================================================== */
  const PG = { O: { x: 200, y: 150 }, R: 105, MIN_GAP: 12, N_MIN: 3, N_MAX: 10, R0: 100, RMIN: 40, RMAX: 120 };
  const POLY = { n: 6 };
  const polyInterior = (n) => (n - 2) * 180;
  const polyDiagonals = (n) => n * (n - 3) / 2;
  const regAngles = (n) => Array.from({ length: n }, (_, i) => -90 + i * 360 / n);
  /** ពហុកោណនិយ័តកាំរង្វង់ចារឹកក្រៅ R — មុខងារសុទ្ធ */
  function regularStats(n, R) {
    const c = 2 * R * Math.sin(Math.PI / n), a = R * Math.cos(Math.PI / n), p = n * c;
    return { c, a, p, interior: (n - 2) * 180 / n, S: 0.5 * a * p };
  }
  const TRI_FILL = ['rgba(37,99,235,.15)', 'rgba(245,158,11,.20)', 'rgba(5,150,105,.17)'];

  /** ចំនួនជ្រុង n: ប៊ូតុង − / + និង slider 3…10 (ឈ្មោះពហុកោណតាម L.names) */
  function nControl(L, onChange) {
    const bar = document.createElement('div');
    bar.className = 'fig-controls n-control';
    const mk = (txt, step, aria) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'n-step'; b.textContent = txt; b.dataset.step = String(step); b.setAttribute('aria-label', aria);
      return b;
    };
    const dec = mk('−', -1, L.dec || 'Decrease'), inc = mk('+', 1, L.inc || 'Increase');
    const input = document.createElement('input');
    input.type = 'range'; input.className = 'poly-n'; input.min = String(PG.N_MIN); input.max = String(PG.N_MAX); input.step = '1';
    input.setAttribute('aria-label', L.nLabel || 'n');
    const cap = document.createElement('span'); cap.className = 'poly-name';
    const refresh = () => { input.value = String(POLY.n); cap.textContent = `${L.nLabel || 'n'} = ${POLY.n} · ${(L.names || [])[POLY.n - 3] || ''}`; };
    const set = (v) => {
      v = clamp(Math.round(v), PG.N_MIN, PG.N_MAX);
      if (v === POLY.n) { refresh(); return; }
      POLY.n = v; refresh(); onChange();
    };
    dec.addEventListener('click', () => set(POLY.n - 1));
    inc.addEventListener('click', () => set(POLY.n + 1));
    input.addEventListener('input', () => set(parseFloat(input.value)));
    bar.append(dec, input, inc, cap);
    refresh();
    return bar;
  }
  function withPoly(build) {
    return function (stage, api, L) {
      const fig = document.createElement('div');
      let cu = null;
      const runCu = () => { const c = cu; cu = null; if (c) c(); };                  // បញ្ឈប់ចលនារបស់ពហុកោណចាស់មុនគូរថ្មី
      const ctl = nControl(L, () => { runCu(); clear(fig); cu = build(fig, api, L) || null; });
      stage.append(ctl, fig);
      cu = build(fig, api, L) || null;
      return runCu;
    };
  }
  const polyName = (L, n) => (L.names || [])[n - 3] || String(n);

  /** ពហុកោណប៉ោងចារឹកក្នុងរង្វង់ (អូសកំពូលបាន) — kind 1: មុំ, kind 2: អង្កត់ទ្រូង */
  function buildCyclic(kind) {
    return function (fig, api, L) {
      const n = POLY.n, { O, R } = PG, pre = kind === 1 ? 'm1_' : 'm2_';
      let a = regAngles(n), view = 0;
      const svg = newSvg(fig, L.aria);
      const gS = el('g', {}, svg), gT = el('g', {}, svg);
      const hs = a.map((_, i) => { const h = makeHandle(svg, String.fromCharCode(65 + i)); h.setAttribute('fill', '#7c3aed'); return h; });
      const vtx = () => a.map((x) => onCircle(O, R, x));
      function update() {
        clear(gS); clear(gT);
        const P = vtx(), G = centroid(P), pts = P.map((p) => `${p.x},${p.y}`).join(' ');
        P.forEach((p, i) => setPt(hs[i], p));
        if (kind === 1) {
          for (let k = 1; k <= n - 2; k++) el('polygon', { points: `${P[0].x},${P[0].y} ${P[k].x},${P[k].y} ${P[k + 1].x},${P[k + 1].y}`, fill: TRI_FILL[(k - 1) % 3] }, gS);
          for (let k = 2; k <= n - 2; k++) el('line', { x1: P[0].x, y1: P[0].y, x2: P[k].x, y2: P[k].y, stroke: '#6b7280', 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, gS);
          el('polygon', { points: pts, fill: 'none', stroke: '#1f2937', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, gS);
          let sumI = 0, sumE = 0;
          P.forEach((p, i) => {
            const ang = angleAt(p, P[(i + n - 1) % n], P[(i + 1) % n]);
            sumI += ang; sumE += 180 - ang;
            if (view === 1) {
              const u = unitVec(P[(i + n - 1) % n], p);
              el('line', { x1: p.x, y1: p.y, x2: p.x + u.x * 24, y2: p.y + u.y * 24, stroke: '#ea580c', 'stroke-width': 2, 'stroke-linecap': 'round' }, gS);
            }
            const q = view === 1 ? away(G, p, 34) : away(p, G, 30);
            const tx = text((view === 1 ? 180 - ang : ang).toFixed(0) + '°', { 'font-size': 11, 'font-style': 'normal', 'font-weight': 700, fill: view === 1 ? '#ea580c' : '#7c3aed', 'text-anchor': 'middle' }, gT);
            place(tx, q.x, q.y - 1);
          });
          api.emit('m1_', {
            n: String(n), name: polyName(L, n), tri: String(n - 2), sum: f1(sumI),
            formula: `(n − 2) × 180° = ${n - 2} × 180° = ${polyInterior(n)}°`, ext: f1(sumE),
            eq: `${f1(sumI)}° = ${polyInterior(n)}° · ${f1(sumE)}° = 360°`
          }, { n, sumI, sumE, tri: n - 2 });
        } else {
          let cnt = 0;
          for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
            if (i === 0 && j === n - 1) continue;
            cnt++;
            if (i !== 0) el('line', { x1: P[i].x, y1: P[i].y, x2: P[j].x, y2: P[j].y, stroke: '#9ca3af', 'stroke-width': 1.3 }, gS);
          }
          for (let j = 2; j <= n - 2; j++) el('line', { x1: P[0].x, y1: P[0].y, x2: P[j].x, y2: P[j].y, stroke: '#dc2626', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, gS);
          el('polygon', { points: pts, fill: 'none', stroke: '#1f2937', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, gS);
          P.forEach((p, i) => { const q = away(G, p, 20); const tx = lbl(gT, String.fromCharCode(65 + i)); place(tx, q.x, q.y); });
          api.emit('m2_', {
            n: String(n), name: polyName(L, n), pairs: String(n * (n - 1) / 2), sides: String(n), per: String(n - 3), cnt: String(cnt),
            formula: `n(n − 3) ÷ 2 = ${n}×${n - 3} ÷ 2 = ${polyDiagonals(n)}`,
            eq: `${n * (n - 1) / 2} − ${n} = ${cnt} = ${polyDiagonals(n)} ✓`
          }, { n, cnt, formula: polyDiagonals(n) });
        }
      }
      hs.forEach((h, i) => attachDrag(svg, h, (p) => {
        const cur = a[i], na = cur + (((angOf(O, p) - cur + 540) % 360) - 180);
        const prev = i === 0 ? a[n - 1] - 360 : a[i - 1], next = i === n - 1 ? a[0] + 360 : a[i + 1];
        a = a.slice(); a[i] = clamp(na, prev + PG.MIN_GAP, next - PG.MIN_GAP); update();
      }));
      const bar = resetBar(L, () => { a = regAngles(n); update(); });
      if (kind === 1) {
        const vb = document.createElement('button');
        vb.type = 'button'; vb.className = 'btn-view';
        const setLbl = () => { vb.textContent = view === 0 ? (L.viewExt || 'Show exterior angles') : (L.viewInt || 'Show interior angles'); };
        vb.addEventListener('click', () => { view = 1 - view; setLbl(); update(); });
        setLbl(); bar.appendChild(vb);
      }
      fig.appendChild(bar);
      update();
    };
  }

  /** ពហុកោណនិយ័ត: អូសកំពូលលើ ដើម្បីកែកាំ R; ▶ លេងចលនាសង់ = ដែកឈាន → រ៉ាប់ព័រទ័រ (៣៦០°/n) → បន្ទាត់ → បន្ទាត់កែង (អាប៉ូតែម) */
  function buildRegular(fig, api, L) {
    const n = POLY.n, { O } = PG, A0 = -Math.PI / 2;
    let Rpx = PG.R0;
    let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
    const svg = newSvg(fig, L.aria);
    const circ = el('circle', { cx: O.x, cy: O.y, fill: 'none', stroke: '#9ca3af', 'stroke-width': 1.5, 'stroke-dasharray': '3 4' }, svg);
    const poly = el('polygon', { fill: 'rgba(37,99,235,.10)', stroke: 'none' }, svg);
    const edges = Array.from({ length: n }, () => line(svg, '#1f2937', 2.5));
    const rads = Array.from({ length: n }, (_, k) => line(svg, '#9ca3af', k ? 1.4 : 1.8, { 'stroke-dasharray': '5 4' }));
    const vd = Array.from({ length: n - 1 }, () => dot(svg, '#1f2937', 3.5));
    const ap = line(svg, '#dc2626', 3);
    const rm = el('polyline', RM, svg);
    const dO = dot(svg, '#1f2937', 3.5); dO.setAttribute('cx', O.x); dO.setAttribute('cy', O.y);
    const lO = lbl(svg, 'O'), lA = lbl(svg, 'a', { fill: '#dc2626', 'font-size': 14 }), lC = lbl(svg, 'c', { fill: '#1f2937', 'font-size': 14 });
    const h = makeHandle(svg, 'R'); h.setAttribute('fill', '#7c3aed');
    const verts = () => Array.from({ length: n }, (_, i) => onCircle(O, Rpx, -90 + i * 360 / n));
    function update() {
      const P = verts();
      const M = mid(P[0], P[1]);
      circ.setAttribute('r', Rpx);
      poly.setAttribute('points', P.map((p) => `${p.x},${p.y}`).join(' '));
      P.forEach((p, k) => { setLine(edges[k], p, P[(k + 1) % n]); setLine(rads[k], O, p); if (k) setPt(vd[k - 1], p); });
      setLine(ap, O, M); rightMark(rm, M, O, P[0], 9);
      place(lO, O.x - 12, O.y + 18);
      const pa = mid(O, M);
      place(lA, pa.x - 14, pa.y); const pc = away(O, M, 16); place(lC, pc.x, pc.y);
      setPt(h, P[0]);
      const Ru = Rpx / UN, st = regularStats(n, Ru), area = polygonArea(P) / (UN * UN);
      api.emit('m3_', {
        n: String(n), name: polyName(L, n), R: f2(Ru), c: f2(st.c), a: f2(st.a), p: f2(st.p), int: f2(st.interior), S: f2(st.S), chk: f2(area),
        eq: `S = ½ × a × p = ½ × ${f2(st.a)} × ${f2(st.p)} = ${f2(st.S)}`
      }, { n, R: Ru, c: st.c, a: st.a, p: st.p, S: st.S, area });
    }
    attachDrag(svg, h, (p) => { Rpx = clamp(Math.round(dist(O, p) / 5) * 5, PG.RMIN, PG.RMAX); update(); });
    fig.appendChild(resetBar(L, () => { stopA(); Rpx = PG.R0; update(); }));
    update();
    h.addEventListener('pointerdown', stopA);
    replay = addReplay(fig, svg, api, L, [
      [circ, dO, lO, rads[0], h],                          // (១) ដែកឈានគូររង្វង់ផ្ចិត O កាំ R
      [...rads.slice(1), ...vd],                           // (២) រ៉ាប់ព័រទ័រ ៣៦០°/n ដាក់កំពូលលើរង្វង់
      [...edges, poly],                                    // (៣) បន្ទាត់ភ្ជាប់កំពូលបន្តបន្ទាប់
      [ap, rm, lA, lC]                                     // (៤) បន្ទាត់កែង: អាប៉ូតែម a
    ], [
      () => [{ type: 'compass', c: O, r: Rpx, a0: A0, sweep: 2 * Math.PI, reveal: [circ] }],
      () => Array.from({ length: n - 1 }, (_, i) => { const th = (i + 1) * 2 * Math.PI / n;
        return { type: 'protractor', c: O, r: Rpx, a0: A0, sweep: th <= Math.PI + 1e-9 ? th : th - 2 * Math.PI, reveal: [rads[i + 1]] }; }),
      () => { const P = verts(); return P.map((p, k) => ({ type: 'ruler', a: p, b: P[(k + 1) % n], reveal: [edges[k]] })); },
      () => { const P = verts(), M = mid(P[0], P[1]); return [{ type: 'square', a: M, b: O, w: unitVec(P[0], P[1]), reveal: [ap] }]; }
    ]);
    return () => replay.destroyAnim();
  }

  /* ---------- ចុះឈ្មោះសំណង់ ---------- */
  Construct2D.register('thales', withModes([
    mountLines(0), mountLines(1), withSubs([mountTri(0), mountTri(1), mountTri(2)], ['m3a_', 'm3b_', 'm3c_']), mountThalesTrap
  ]));
  Construct2D.register('similar-metric', withModes([
    withSubs([mountSimilar(0), mountSimilar(1), mountSimilar(2)], ['m1a_', 'm1b_', 'm1c_']), mountRightTri
  ]));
  Construct2D.register('polygons', withModes([withPoly(buildCyclic(1)), withPoly(buildCyclic(2)), withPoly(buildRegular)]));

  /* ---------- មុខងារសុទ្ធ សម្រាប់តេស្ត ---------- */
  window.Grade9B2 = {
    thalesTriangle, trapezoidParallel, interceptPoints, thalesLines, similarImage, rightRelations,
    regularStats, polyInterior, polyDiagonals, polygonArea, angleAt, POLY
  };

  /* =====================================================================
     តារាងតម្លៃផ្ទាល់ (ប្រើរួមគ្នា KM/EN): [key, label KM, label EN, unit]
     unit: u = ប្រវែង, u2 = ក្រឡាផ្ទៃ, d = ដឺក្រេ, '' = គ្មាន
     ===================================================================== */
  const UNITS = { km: { u: ' ឯកតា', u2: ' ឯកតា²', d: '°' }, en: { u: ' units', u2: ' units²', d: '°' } };
  const rowsOf = (spec, lang) => spec.map((r) => {
    const o = { key: r[0], label: lang === 'km' ? r[1] : r[2] };
    const u = UNITS[lang][r[3]]; if (u) o.unit = u;
    return o;
  });
  const S1 = (key, label, unit) => [key, label, label, unit];
  const CK = ['ផ្ទៀងផ្ទាត់', 'Check'];

  const SPEC = {
    thales: [
      S1('m1_AB', 'AB', 'u'), S1('m1_BC', 'BC', 'u'), S1('m1_CD', 'CD', 'u'), S1('m1_A2B2', 'A′B′', 'u'), S1('m1_B2C2', 'B′C′', 'u'), S1('m1_C2D2', 'C′D′', 'u'),
      S1('m1_ed', '$AB = BC = CD$'), S1('m1_ee', '$A\'B\' = B\'C\' = C\'D\'$'),
      S1('m1_k', '$\\frac{AB}{A\'B\'} = \\frac{BC}{B\'C\'} = \\frac{CD}{C\'D\'}$'), ['m1_eq', CK[0], CK[1]],
      S1('m2_AB', 'AB', 'u'), S1('m2_BC', 'BC', 'u'), S1('m2_AC', 'AC', 'u'), S1('m2_A2B2', 'A′B′', 'u'), S1('m2_B2C2', 'B′C′', 'u'), S1('m2_A2C2', 'A′C′', 'u'),
      S1('m2_one', '$\\frac{AB}{BC} = \\frac{A\'B\'}{B\'C\'}$'), S1('m2_two', '$\\frac{AB}{A\'B\'} = \\frac{BC}{B\'C\'} = \\frac{AC}{A\'C\'}$'), ['m2_eq', CK[0], CK[1]],
      S1('m3a_AE', 'AE', 'u'), S1('m3a_EB', 'EB', 'u'), S1('m3a_AF', 'AF', 'u'), S1('m3a_FC', 'FC', 'u'), S1('m3a_EF', 'EF', 'u'), S1('m3a_BC', 'BC', 'u'),
      S1('m3a_one', '$\\frac{AE}{AB} = \\frac{AF}{AC} = \\frac{EF}{BC}$'), S1('m3a_two', '$\\frac{AE}{EB} = \\frac{AF}{FC}$'),
      ['m3a_mid', 'ទ្រឹស្តីបទចំណុចកណ្តាល', 'Midpoint theorem'], ['m3a_eq', CK[0], CK[1]],
      S1('m3b_AE', 'AE', 'u'), S1('m3b_EB', 'EB', 'u'), S1('m3b_AF', 'AF', 'u'), S1('m3b_FC', 'FC', 'u'), S1('m3b_EF', 'EF', 'u'), S1('m3b_BC', 'BC', 'u'),
      S1('m3b_half', '$EF = \\frac{BC}{2}$'), ['m3b_eq', CK[0], CK[1]],
      S1('m3c_AE', 'AE', 'u'), S1('m3c_AB', 'AB', 'u'), S1('m3c_AF', 'AF', 'u'), S1('m3c_AC', 'AC', 'u'), S1('m3c_EF', 'EF', 'u'), S1('m3c_BC', 'BC', 'u'),
      S1('m3c_one', '$\\frac{AE}{AB} = \\frac{AF}{AC}$'), ['m3c_eq', CK[0], CK[1]],
      S1('m4_AB', 'AB', 'u'), S1('m4_DC', 'DC', 'u'), S1('m4_AE', 'AE', 'u'), S1('m4_DE', 'DE', 'u'), S1('m4_BF', 'BF', 'u'), S1('m4_FC', 'FC', 'u'), S1('m4_EF', 'EF', 'u'),
      S1('m4_r1', '$\\frac{AE}{AD} = \\frac{BF}{BC}$'), S1('m4_r2', '$\\frac{DE}{AD} = \\frac{CF}{BC}$'),
      S1('m4_r3', '$\\frac{AE}{DE} = \\frac{BF}{FC}$'), S1('m4_r4', '$\\frac{AD}{AE} = \\frac{BC}{BF}$'),
      S1('m4_mid', '$EF = \\frac{AB + DC}{2}$'), ['m4_eq', CK[0], CK[1]]
    ],
    similar: [
      S1('m1a_A', '$\\angle A$', 'd'), S1('m1a_A2', '$\\angle A\'$', 'd'), S1('m1a_B', '$\\angle B$', 'd'), S1('m1a_B2', '$\\angle B\'$', 'd'), S1('m1a_C', '$\\angle C$', 'd'), S1('m1a_C2', '$\\angle C\'$', 'd'),
      S1('m1a_r1', '$\\frac{A\'B\'}{AB}$'), S1('m1a_r2', '$\\frac{B\'C\'}{BC}$'), S1('m1a_r3', '$\\frac{C\'A\'}{CA}$'), ['m1a_k', 'ផលធៀបដំណូច k', 'Scale factor k'], ['m1a_eq', CK[0], CK[1]],
      S1('m1b_AB', 'AB', 'u'), S1('m1b_A2B2', 'A′B′', 'u'), S1('m1b_AC', 'AC', 'u'), S1('m1b_A2C2', 'A′C′', 'u'),
      S1('m1b_r1', '$\\frac{A\'B\'}{AB}$'), S1('m1b_r2', '$\\frac{A\'C\'}{AC}$'), S1('m1b_A', '$\\angle A$', 'd'), S1('m1b_A2', '$\\angle A\'$', 'd'), S1('m1b_r3', '$\\frac{B\'C\'}{BC}$'),
      ['m1b_k', 'ផលធៀបដំណូច k', 'Scale factor k'], ['m1b_eq', CK[0], CK[1]],
      S1('m1c_AB', 'AB', 'u'), S1('m1c_BC', 'BC', 'u'), S1('m1c_CA', 'CA', 'u'), S1('m1c_A2B2', 'A′B′', 'u'), S1('m1c_B2C2', 'B′C′', 'u'), S1('m1c_C2A2', 'C′A′', 'u'),
      S1('m1c_r1', '$\\frac{A\'B\'}{AB}$'), S1('m1c_r2', '$\\frac{B\'C\'}{BC}$'), S1('m1c_r3', '$\\frac{C\'A\'}{CA}$'), ['m1c_k', 'ផលធៀបដំណូច k', 'Scale factor k'], ['m1c_eq', CK[0], CK[1]],
      S1('m2_AB', 'AB', 'u'), S1('m2_AC', 'AC', 'u'), S1('m2_BC', 'BC', 'u'), S1('m2_AH', 'AH', 'u'), S1('m2_HB', 'HB', 'u'), S1('m2_HC', 'HC', 'u'),
      S1('m2_f1', '$AC^2 = BC \\cdot HC$'), S1('m2_f2', '$AB^2 = BC \\cdot HB$'), S1('m2_f3', '$HA^2 = HC \\cdot HB$'), S1('m2_f4', '$AB \\cdot AC = BC \\cdot AH$'),
      S1('m2_f5', '$BC^2 = AB^2 + AC^2$'), S1('m2_f6', '$\\frac{1}{AC^2} + \\frac{1}{AB^2} = \\frac{1}{AH^2}$')
    ],
    polygons: [
      ['m1_n', 'ចំនួនជ្រុង n', 'Number of sides n'], ['m1_name', 'ឈ្មោះពហុកោណ', 'Polygon name'], ['m1_tri', 'ចំនួនត្រីកោណ $n - 2$', 'Number of triangles $n - 2$'],
      ['m1_sum', 'ផលបូកមុំក្នុង (វាស់)', 'Sum of interior angles (measured)', 'd'], ['m1_formula', 'រូបមន្ត', 'Formula'],
      ['m1_ext', 'ផលបូកមុំក្រៅ (វាស់)', 'Sum of exterior angles (measured)', 'd'], ['m1_eq', CK[0], CK[1]],
      ['m2_n', 'ចំនួនជ្រុង n', 'Number of sides n'], ['m2_name', 'ឈ្មោះពហុកោណ', 'Polygon name'], ['m2_pairs', 'ចំនួនគូកំពូលទាំងអស់', 'All pairs of vertices'],
      ['m2_sides', 'ចំនួនជ្រុង', 'Number of sides'], ['m2_per', 'អង្កត់ទ្រូងចេញពីកំពូលមួយ $(n - 3)$', 'Diagonals from one vertex $(n - 3)$'],
      ['m2_cnt', 'អង្កត់ទ្រូងសរុប (រាប់)', 'Total diagonals (counted)'], ['m2_formula', 'រូបមន្ត', 'Formula'], ['m2_eq', CK[0], CK[1]],
      ['m3_n', 'ចំនួនជ្រុង n', 'Number of sides n'], ['m3_name', 'ឈ្មោះពហុកោណ', 'Polygon name'], ['m3_R', 'កាំរង្វង់ចារឹកក្រៅ R', 'Circumradius R', 'u'],
      ['m3_c', 'ជ្រុង c', 'Side c', 'u'], ['m3_a', 'អាប៉ូតែម a', 'Apothem a', 'u'], ['m3_p', 'បរិមាត្រ $p = n \\cdot c$', 'Perimeter $p = n \\cdot c$', 'u'],
      ['m3_int', 'មុំក្នុងមួយ $(n - 2) \\cdot \\frac{180^{\\circ}}{n}$', 'Each interior angle $(n - 2) \\cdot \\frac{180^{\\circ}}{n}$', 'd'], ['m3_S', 'ក្រឡាផ្ទៃ $S = \\frac{1}{2} \\cdot a \\cdot p$', 'Area $S = \\frac{1}{2} \\cdot a \\cdot p$', 'u2'],
      ['m3_chk', 'ក្រឡាផ្ទៃវាស់ពីកំពូល', 'Area measured from vertices', 'u2'], ['m3_eq', CK[0], CK[1]]
    ]
  };

  /* =====================================================================
     ភាសាខ្មែរ
     ===================================================================== */
  const KM_LIVE_HINT = 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាមរបៀបដែលបានជ្រើស)';
  GeoLab.extendI18n('km', {
    figAria: {
      'thales': 'ទ្រឹស្តីបទតាលែស៖ បន្ទាត់ស្របស្មើចម្ងាយ ត្រីកោណ និងចតុកោណព្នាយ',
      'similar-metric': 'ត្រីកោណដូចគ្នា និងទំនាក់ទំនងមាត្រក្នុងត្រីកោណកែង',
      'polygons': 'ពហុកោណ៖ មុំ អង្កត់ទ្រូង និងពហុកោណនិយ័ត'
    },
    figToggle: {
      'thales': {
        modes: ['១. បន្ទាត់ស្របស្មើចម្ងាយ', '២. ទ្រឹស្តីបទតាលែស', '៣. ក្នុងត្រីកោណ', '៤. ក្នុងចតុកោណព្នាយ'],
        sub: ['ទ្រឹស្តីបទតាលែស', 'បាតមធ្យម', 'ច្រាសតាលែស'],
        verdict: ['EF ∥ BC (ទ្រឹស្តីបទតាលែសច្រាស)', 'EF មិនស្របនឹង BC'],
        verdictT: ['EF ∥ AB ∥ DC (ទ្រឹស្តីបទតាលែសច្រាស)', 'EF មិនស្របនឹង AB'],
        mid: ['E, F ជាចំណុចកណ្តាល ⇒ EF ∥ BC និង EF = BC ÷ 2', 'មិនមែនចំណុចកណ្តាលទេ (ទាញ E ទៅកណ្តាល AB)'],
        midOff: 'មិនមែនបាតមធ្យមទេ (ចុចប៊ូតុង «បាតមធ្យម» ឬទាញ E ទៅកណ្តាល AD)',
        midBtn: 'បាតមធ្យម', convBtn: 'ច្រាសតាលែស',
        equalNote: 'អង្កត់ស្មើគ្នា', holds: 'ផលធៀបស្មើគ្នា'
      },
      'similar-metric': {
        modes: ['១. ករណីដូចគ្នា', '២. ទំនាក់ទំនងមាត្រក្នុងត្រីកោណកែង'],
        sub: ['ម.ម (មុំ-មុំ)', 'ជ.ម.ជ (ជ្រុង-មុំ-ជ្រុង)', 'ជ.ជ.ជ (ជ្រុង-ជ្រុង-ជ្រុង)'],
        sim: ['ត្រីកោណដូចគ្នា (ម.ម)', 'ត្រីកោណដូចគ្នា (ជ.ម.ជ)', 'ត្រីកោណដូចគ្នា (ជ.ជ.ជ)'],
        kLabel: 'ផលធៀបដំណូច k'
      },
      'polygons': {
        modes: ['១. មុំក្នុង និងមុំក្រៅ', '២. អង្កត់ទ្រូង', '៣. ពហុកោណនិយ័ត'],
        names: ['ត្រីកោណ', 'ចតុកោណ', 'បញ្ចកោណ', 'ឆកោណ', 'សប្តកោណ', 'អដ្ឋកោណ', 'នវកោណ', 'ទសកោណ'],
        nLabel: 'ចំនួនជ្រុង n', dec: 'បន្ថយចំនួនជ្រុង', inc: 'បង្កើនចំនួនជ្រុង',
        viewExt: 'បង្ហាញមុំក្រៅ', viewInt: 'បង្ហាញមុំក្នុង'
      }
    },
    quiz: {
      'thales': { q: 'ក្នុងត្រីកោណ ABC មាន E លើ AB, F លើ AC និង $EF \\parallel BC$។ បើ $AE = 3,\\ EB = 6$ និង $AF = 4$ នោះ FC ស្មើប៉ុន្មាន?', options: ['2', '8', '12'], answer: 1, explain: 'តាមទ្រឹស្តីបទតាលែស $\\frac{AE}{EB} = \\frac{AF}{FC} \\Rightarrow \\frac{3}{6} = \\frac{4}{FC} \\Rightarrow FC = 8$។' },
      'similar-metric': { q: 'ត្រីកោណ ABC កែងត្រង់ A មានកម្ពស់ $AH \\perp BC$។ បើ $HB = 4$ និង $HC = 9$ នោះ AH ស្មើប៉ុន្មាន?', options: ['13', '36', '6'], answer: 2, explain: '$HA^2 = HB \\cdot HC = 4 \\times 9 = 36$ ដូច្នេះ $AH = 6$។' },
      'polygons': { q: 'ផលបូកមុំក្នុងនៃឆកោន (ពហុកោណ ៦ ជ្រុង) ស្មើប៉ុន្មាន?', options: ['$720^{\\circ}$', '$540^{\\circ}$', '$360^{\\circ}$'], answer: 0, explain: 'ផលបូកមុំក្នុង = $(n - 2) \\times 180^{\\circ} = (6 - 2) \\times 180^{\\circ} = 720^{\\circ}$។' }
    }
  });

  GeoLab.registerLesson({
    id: 'thales', section: '2d', category: 'triangles', grade: { from: 9, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab ៣ (ទ្រឹស្តីបទតាលែស) ទាញ E ទៅចំណុចកណ្តាល AB (F តាមដោយស្រប BC) ហើយសង្កេត $EF = \\frac{BC}{2}$' }, test: (r) => r.mode === 3 && r.kind === 0 && r.par === true && r.mid === true },
      { text: { km: 'ក្នុង Tab ៤ ទាញ EF ឱ្យ $\\frac{AE}{AD} = \\frac{1}{3}$ ហើយអាន $\\frac{AE}{DE} = 0.5$' }, test: (r) => r.mode === 4 && Math.abs(r.t - 1 / 3) < 0.001 },
      { text: { km: 'ក្នុង Tab ៣ របៀបរង «ច្រាសតាលែស» ទាញ F ឱ្យ $\\frac{AF}{AC} = \\frac{AE}{AB}$ ហើយសង្កេតថា EF ស្រប BC' }, test: (r) => r.mode === 3 && r.kind === 2 && r.par === true }
    ],
    live: { km: { heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: KM_LIVE_HINT, rows: rowsOf(SPEC.thales, 'km') } },
    text: {
      km: {
        title: 'ទ្រឹស្តីបទតាលែស (មេរៀនទី ១៥)',
        intro: 'ទ្រឹស្តីបទតាលែសប្រាប់ថា បន្ទាត់ស្របកាត់ខ្នាត់ពីរ នោះកាត់ជាអង្កត់សមាមាត្រគ្នា។ មេរៀននេះមាន ៤ Tab តាមសៀវភៅ៖ បន្ទាត់ស្របស្មើចម្ងាយ ទ្រឹស្តីបទតាលែស ការអនុវត្តក្នុងត្រីកោណ (រួមទាំងបាតមធ្យម និងទ្រឹស្តីបទច្រាស) និងក្នុងចតុកោណព្នាយ។ ចុច «▶ លេងចលនាសង់» ដើម្បីមើលបន្ទាត់ និងបន្ទាត់កែងរំកិលគូសបន្ទាត់ស្រប។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab ១៖ បន្ទាត់ស្រប ៤ ($AA\' \\parallel BB\' \\parallel CC\' \\parallel DD\'$) ស្មើចម្ងាយ កាត់ខ្នាត់ $d$ និង $d\'$។ ទាញចុងខ្នាត់ ឬចំណុចគម្លាតបន្ទាត់ស្រប ហើយសង្កេតថា $AB = BC = CD$ ត្រូវនឹង $A\'B\' = B\'C\' = C\'D\'$ (សញ្ញាស្មើគ្នា)។',
          'Tab ២៖ បន្ទាត់ស្រប ៣ ($AA\' \\parallel BB\' \\parallel CC\'$) កាត់ខ្នាត់ $d, d\'$។ ទាញបន្ទាត់កណ្តាល $BB\'$ និងចុងខ្នាត់ ហើយមើល $\\frac{AB}{BC} = \\frac{A\'B\'}{B\'C\'}$ និង $\\frac{AB}{A\'B\'} = \\frac{BC}{B\'C\'} = \\frac{AC}{A\'C\'}$។',
          'Tab ៣៖ ក្នុងត្រីកោណ $ABC$ មាន $E \\in AB,\\ F \\in AC,\\ EF \\parallel BC$។ ទាញ E ហើយមើល $\\frac{AE}{AB} = \\frac{AF}{AC} = \\frac{EF}{BC}$ និង $\\frac{AE}{EB} = \\frac{AF}{FC}$។ របៀបរង «បាតមធ្យម»៖ E, F ជាចំណុចកណ្តាល ហើយ $EF = \\frac{BC}{2}$។ របៀបរង «ច្រាសតាលែស»៖ ទាញ E និង F ដោយឯករាជ្យ ហើយសង្កេតថាពេល $\\frac{AE}{AB} = \\frac{AF}{AC}$ ទើប $EF \\parallel BC$។',
          'Tab ៤៖ ក្នុងចតុកោណព្នាយ $ABCD\\ (AB \\parallel DC)$ ទាញ $E$ លើ $AD$ ហើយមើលផលធៀបទាំង ៤។ ចុច «បាតមធ្យម» ឃើញ $EF = \\frac{AB + DC}{2}$។ ចុច «ច្រាសតាលែស» ដើម្បីទាញ E និង F ដោយឡែក ហើយសាកល្បងថាស្មើគ្នាទើបស្រប។'
        ],
        property: 'លក្ខណៈ៖ បើ $EF \\parallel BC$ នោះ $\\frac{AE}{AB} = \\frac{AF}{AC} = \\frac{EF}{BC}$។ ច្រាសមកវិញ បើ $\\frac{AE}{AB} = \\frac{AF}{AC}$ នោះ $EF \\parallel BC$។',
        facts: [
          ['បន្ទាត់ស្របស្មើចម្ងាយ', 'កាត់ខ្នាត់ពីរ ⇒ $AB = BC = CD \\Rightarrow A\'B\' = B\'C\' = C\'D\'$'],
          ['ទ្រឹស្តីបទតាលែស (បន្ទាត់ស្រប ៣)', '$AA\' \\parallel BB\' \\parallel CC\' \\Rightarrow \\frac{AB}{BC} = \\frac{A\'B\'}{B\'C\'}$ និង $\\frac{AB}{A\'B\'} = \\frac{BC}{B\'C\'} = \\frac{AC}{A\'C\'}$'],
          ['ទ្រឹស្តីបទតាលែសក្នុងត្រីកោណ', '$EF \\parallel BC \\Rightarrow \\frac{AE}{AB} = \\frac{AF}{AC} = \\frac{EF}{BC}$'],
          ['ផលធៀបអង្កត់', '$EF \\parallel BC \\Rightarrow \\frac{AE}{EB} = \\frac{AF}{FC}$'],
          ['ទ្រឹស្តីបទតាលែសច្រាស', '$\\frac{AE}{AB} = \\frac{AF}{AC} \\Rightarrow EF \\parallel BC$'],
          ['បាតមធ្យមនៃត្រីកោណ', 'E, F ជាចំណុចកណ្តាលនៃ AB, $AC \\Rightarrow EF \\parallel BC$ និង $EF = \\frac{BC}{2}$'],
          ['ចតុកោណព្នាយ $ABCD\\ (AB \\parallel DC)$', '$EF \\parallel AB \\Rightarrow \\frac{AE}{AD} = \\frac{BF}{BC},\\ \\frac{DE}{AD} = \\frac{CF}{BC},\\ \\frac{AE}{DE} = \\frac{BF}{FC},\\ \\frac{AD}{AE} = \\frac{BC}{BF}$'],
          ['បាតមធ្យមនៃចតុកោណព្នាយ', 'E, F ជាចំណុចកណ្តាលនៃ AD, $BC \\Rightarrow EF = \\frac{AB + DC}{2}$'],
          ['ច្រាសក្នុងចតុកោណព្នាយ', '$\\frac{AE}{AD} = \\frac{BF}{BC} \\Rightarrow EF \\parallel AB \\parallel DC$']
        ],
        summary: [
          'បើ $AE = 3,\\ EB = 6,\\ AF = 4$ នោះ $\\frac{3}{6} = \\frac{4}{FC} \\Rightarrow FC = 8$។',
          'បើ $BC = 10$ ហើយ E, F ជាចំណុចកណ្តាល នោះ $EF = 5$។',
          'ក្នុងចតុកោណព្នាយ បើ $\\frac{AE}{AD} = \\frac{1}{3}$ នោះ $\\frac{AE}{DE} = \\frac{1}{2}$។',
          'ក្នុងចតុកោណព្នាយ បើ $AB = 6,\\ DC = 10$ ហើយ E, F ជាចំណុចកណ្តាល នោះ $EF = \\frac{6 + 10}{2} = 8$។',
          'ពីអង្កត់ស្មើគ្នាលើ $d\\ (AB = BC = CD)$ ទាញបានអង្កត់ស្មើគ្នាលើ $d\'\\ (A\'B\' = B\'C\' = C\'D\')$។'
        ],
        realLife: 'ជាងសំណង់ និងអ្នកស្ទង់វាស់ប្រើទ្រឹស្តីបទតាលែស ដើម្បីវាស់កម្ពស់ដើមឈើ ឬអគារដែលវាស់ផ្ទាល់មិនបាន ដោយប្រៀបធៀបជាមួយអង្កត់ដែលដឹងប្រវែង។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'similar-metric', section: '2d', category: 'triangles', grade: { from: 9, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ១ កំណត់ផលធៀបដំណូច $k = 2.0$ ហើយសង្កេតជ្រុងរូបភាពវែងជាងដើមពីរដង ឯមុំនៅដដែល' }, test: (r) => r.mode === 1 && Math.abs(r.k - 2) < 1e-9 },
      { text: { km: 'ក្នុងរបៀប ២ ទាញ A ឱ្យ $AB = AC$ (ត្រីកោណកែងសមបាត) ហើយផ្ទៀងផ្ទាត់ $AH = HB = HC$' }, test: (r) => r.mode === 2 && Math.abs(r.phi - 90) < 0.01 }
    ],
    live: { km: { heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: KM_LIVE_HINT, rows: rowsOf(SPEC.similar, 'km') } },
    text: {
      km: {
        title: 'ត្រីកោណដូចគ្នា និងទំនាក់ទំនងមាត្រ (មេរៀនទី ១៦)',
        intro: 'ត្រីកោណពីរដូចគ្នា ពេលមុំត្រូវគ្នាស្មើគ្នា ហើយជ្រុងត្រូវគ្នាសមាមាត្រតាមផលធៀប k។ ក្នុងត្រីកោណកែង កម្ពស់ពីកំពូលមុំកែងបំបែកត្រីកោណជាត្រីកោណដូចគ្នាពីរ ដែលបង្កើតបានរូបមន្តមាត្រ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១៖ ជ្រើសរបៀបរង ម.ម, ជ.ម.ជ ឬ ជ.ជ.ជ។ ទាញ A, B, C នៃត្រីកោណដើម និងអូស slider k ពី 0.5 ដល់ 2.0។ មុំត្រូវគ្នាស្មើគ្នា ហើយជ្រុងត្រូវគ្នាមានផលធៀប k ដូចគ្នា។',
          'របៀប ២៖ ទាញ A លើកន្លះរង្វង់អង្កត់ផ្ចិត BC (កែងត្រង់ A) ហើយផ្ទៀងផ្ទាត់រូបមន្តទាំង ៦ ដែលតម្លៃពីរខាងក្រោមស្មើគ្នាជានិច្ច។'
        ],
        property: 'លក្ខណៈ៖ ត្រីកោណដូចគ្នា ⇒ មុំត្រូវគ្នាស្មើ និងជ្រុងត្រូវគ្នាសមាមាត្រ។ ក្នុងត្រីកោណកែង ABC (កែងត្រង់ A, $AH \\perp BC$) ត្រីកោណ ABC, HBA និង HAC ដូចគ្នា។',
        facts: [
          ['ម.ម (មុំ-មុំ)', 'មុំពីរស្មើគ្នាពីរៗ ⇒ ដូចគ្នា'],
          ['ជ.ម.ជ (ជ្រុង-មុំ-ជ្រុង)', 'ជ្រុងពីរសមាមាត្រ និងមុំរវាងស្មើគ្នា ⇒ ដូចគ្នា'],
          ['ជ.ជ.ជ (ជ្រុង-ជ្រុង-ជ្រុង)', 'ជ្រុងទាំងបីសមាមាត្រ ⇒ ដូចគ្នា'],
          ['$AC^2$ និង $AB^2$', '$AC^2 = BC \\cdot HC$ និង $AB^2 = BC \\cdot HB$'],
          ['កម្ពស់ AH', '$HA^2 = HC \\cdot HB$'],
          ['ផលគុណជ្រុងកែង', '$AB \\cdot AC = BC \\cdot AH$'],
          ['ពីតាហ្គ័រ', '$BC^2 = AB^2 + AC^2$'],
          ['ច្រាសការេ', '$\\frac{1}{AC^2} + \\frac{1}{AB^2} = \\frac{1}{AH^2}$']
        ],
        summary: [
          'បើ $k = 2$ នោះជ្រុងត្រីកោណរូបភាពវែងជាងដើម ២ ដង ហើយក្រឡាផ្ទៃធំជាង ៤ ដង។',
          'បើ $HB = 4,\\ HC = 9$ នោះ $AH^2 = 4 \\times 9 = 36 \\Rightarrow AH = 6$។',
          'បើ $BC = 13,\\ HC = 9$ នោះ $AC^2 = 13 \\times 9 = 117$។',
          'ត្រីកោណកែងសមបាត $(AB = AC)$៖ $AH = HB = HC = \\frac{BC}{2}$។'
        ],
        realLife: 'ផែនទី និងគំរូអគារគឺជារូបដូចគ្នានឹងរបស់ពិត ដោយមានផលធៀបខ្នាត k។ ការវាស់កម្ពស់ដើមឈើពីស្រមោល ក៏ប្រើត្រីកោណដូចគ្នាដែរ។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'polygons', section: '2d', category: 'polygons', grade: { from: 9, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ១ ជ្រើស $n = 8$ (អដ្ឋកោណ) ហើយអានផលបូកមុំក្នុង = $1080^{\\circ}$' }, test: (r) => r.mode === 1 && r.n === 8 },
      { text: { km: 'ក្នុងរបៀប ៣ ជ្រើស $n = 6$ ហើយទាញកាំ $R = 4$ ឯកតា រួចអានក្រឡាផ្ទៃ $\\approx 41.57$' }, test: (r) => r.mode === 3 && r.n === 6 && Math.abs(r.R - 4) < 0.05 }
    ],
    live: { km: { heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: KM_LIVE_HINT, rows: rowsOf(SPEC.polygons, 'km') } },
    text: {
      km: {
        title: 'ពហុកោណ (មេរៀនទី ១៧)',
        intro: 'មេរៀននេះសិក្សាពហុកោណប៉ោង n ជ្រុង (n ពី 3 ដល់ 10)៖ ផលបូកមុំក្នុង និងមុំក្រៅ អង្កត់ទ្រូង និងពហុកោណនិយ័តដែលមានអាប៉ូតែម បរិមាត្រ និងក្រឡាផ្ទៃ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១៖ ជ្រើស n ហើយមើលពហុកោណបែងចែកជា $(n - 2)$ ត្រីកោណ។ ទាញកំពូល ហើយមើលផលបូកមុំក្នុង = $(n - 2) \\times 180^{\\circ}$ ឯផលបូកមុំក្រៅ = $360^{\\circ}$ ជានិច្ច។',
          'របៀប ២៖ រាប់អង្កត់ទ្រូងទាំងអស់ ហើយផ្ទៀងផ្ទាត់ $d = \\frac{n(n - 3)}{2}$។ អង្កត់ក្រហមគឺអង្កត់ទ្រូងចេញពីកំពូល A (មាន $n - 3$)។',
          'របៀប ៣៖ ក្នុងពហុកោណនិយ័ត ទាញកំពូលដើម្បីកែកាំ R ហើយមើលជ្រុង c អាប៉ូតែម a បរិមាត្រ p មុំក្នុងមួយ និងក្រឡាផ្ទៃ $S = \\frac{1}{2}ap$។'
        ],
        property: 'លក្ខណៈ៖ ផលបូកមុំក្នុងនៃពហុកោណប៉ោង n ជ្រុងស្មើ $(n - 2) \\times 180^{\\circ}$ ហើយផលបូកមុំក្រៅស្មើ $360^{\\circ}$ មិនអាស្រ័យនឹង n។',
        facts: [
          ['ផលបូកមុំក្នុង', '$(n - 2) \\times 180^{\\circ}$'],
          ['ផលបូកមុំក្រៅ', '$360^{\\circ}$ (មិនអាស្រ័យនឹង n)'],
          ['ចំនួនអង្កត់ទ្រូង', '$d = \\frac{n(n - 3)}{2}$'],
          ['ពហុកោណនិយ័ត — មុំក្នុងមួយ', '$(n - 2) \\times \\frac{180^{\\circ}}{n}$'],
          ['ពហុកោណនិយ័ត — បរិមាត្រ', '$p = n \\times c$'],
          ['ពហុកោណនិយ័ត — ក្រឡាផ្ទៃ', '$S = \\frac{1}{2} \\times a \\times p$ (a ជាអាប៉ូតែម)'],
          ['ឈ្មោះ', '3 ត្រីកោណ · 4 ចតុកោណ · 5 បញ្ចកោណ · 6 ឆកោណ · 7 សប្តកោណ · 8 អដ្ឋកោណ · 9 នវកោណ · 10 ទសកោណ']
        ],
        summary: [
          'ឆកោណ $(n = 6)$៖ ផលបូកមុំក្នុង = $4 \\times 180^{\\circ} = 720^{\\circ}$ ហើយមុំក្នុងមួយនៃឆកោននិយ័ត = $120^{\\circ}$។',
          'អដ្ឋកោណ $(n = 8)$៖ អង្កត់ទ្រូង = $8 \\times \\frac{5}{2} = 20$។',
          'ឆកោណនិយ័តកាំ $R = 4$៖ $c = 4,\\ a = 2\\sqrt{3} \\approx 3.46,\\ p = 24 \\Rightarrow S = \\frac{1}{2} \\times 3.46 \\times 24 \\approx 41.57$។',
          'មុំក្រៅនៃពហុកោណនិយ័ត n ជ្រុងមួយ = $\\frac{360^{\\circ}}{n}$។'
        ],
        realLife: 'ក្រឡាបន្ទះឃ្មុំជាឆកោននិយ័ត ហើយផ្លាកសញ្ញាឈប់ជាអដ្ឋកោណនិយ័ត។ ជាងប្រើការគណនាមុំ ដើម្បីកាត់ក្រឡាថ្មឱ្យតម្រឹមគ្នាបានល្អ។'
      }
    }
  });

  /* =====================================================================
     English (EN) — គ្មានអក្សរខ្មែរ
     ===================================================================== */
  const EN_HINT = 'Drag the coloured points on the figure and watch the values below update instantly (the rows change with the selected mode)';
  GeoLab.extendI18n('en', {
    figAria: {
      'thales': 'Thales’ theorem: equally spaced parallel lines, a triangle and a trapezium',
      'similar-metric': 'Similar triangles and metric relations in a right-angled triangle',
      'polygons': 'Polygons: angles, diagonals and regular polygons'
    },
    figToggle: {
      'thales': {
        modes: ['1. Equal intercepts', '2. Thales’ theorem', '3. In a triangle', '4. In a trapezium'],
        sub: ['Thales’ theorem', 'Midpoint', 'Converse'],
        verdict: ['EF ∥ BC (converse of Thales)', 'EF is not parallel to BC'],
        verdictT: ['EF ∥ AB ∥ DC (converse of Thales)', 'EF is not parallel to AB'],
        mid: ['E and F are midpoints ⇒ EF ∥ BC and EF = BC ÷ 2', 'Not the midpoint (drag E to the middle of AB)'],
        midOff: 'Not the midline (press “Midline” or drag E to the middle of AD)',
        midBtn: 'Midline', convBtn: 'Converse',
        equalNote: 'equal segments', holds: 'equal ratios'
      },
      'similar-metric': {
        modes: ['1. Similarity cases', '2. Right-angled triangle relations'],
        sub: ['AA (angle–angle)', 'SAS (side–angle–side)', 'SSS (side–side–side)'],
        sim: ['Similar triangles (AA)', 'Similar triangles (SAS)', 'Similar triangles (SSS)'],
        kLabel: 'Scale factor k'
      },
      'polygons': {
        modes: ['1. Interior and exterior angles', '2. Diagonals', '3. Regular polygons'],
        names: ['Triangle', 'Quadrilateral', 'Pentagon', 'Hexagon', 'Heptagon', 'Octagon', 'Nonagon', 'Decagon'],
        nLabel: 'Number of sides n', dec: 'Fewer sides', inc: 'More sides',
        viewExt: 'Show exterior angles', viewInt: 'Show interior angles'
      }
    },
    quiz: {
      'thales': { q: 'In triangle ABC, E lies on AB, F lies on AC and $EF \\parallel BC$. If $AE = 3,\\ EB = 6$ and $AF = 4$, what is FC?', options: ['2', '8', '12'], answer: 1, explain: 'By Thales’ theorem $\\frac{AE}{EB} = \\frac{AF}{FC} \\Rightarrow \\frac{3}{6} = \\frac{4}{FC} \\Rightarrow FC = 8$.' },
      'similar-metric': { q: 'Triangle ABC is right-angled at A with altitude $AH \\perp BC$. If $HB = 4$ and $HC = 9$, what is AH?', options: ['13', '36', '6'], answer: 2, explain: '$HA^2 = HB \\cdot HC = 4 \\times 9 = 36$, so $AH = 6$.' },
      'polygons': { q: 'What is the sum of the interior angles of a hexagon (6 sides)?', options: ['$720^{\\circ}$', '$540^{\\circ}$', '$360^{\\circ}$'], answer: 0, explain: 'Sum of interior angles = $(n - 2) \\times 180^{\\circ} = (6 - 2) \\times 180^{\\circ} = 720^{\\circ}$.' }
    }
  });

  GeoLab.extendLesson('en', 'thales', {
    challenges: [
      'In Tab 3 (Thales’ theorem) drag E to the midpoint of AB (F follows, keeping $EF \\parallel BC$) and observe $EF = \\frac{BC}{2}$',
      'In Tab 4 drag EF so that $\\frac{AE}{AD} = \\frac{1}{3}$ and read $\\frac{AE}{DE} = 0.5$',
      'In Tab 3, sub-mode “Converse”, drag F so that $\\frac{AF}{AC} = \\frac{AE}{AB}$ and observe that EF becomes parallel to BC'
    ],
    live: { heading: 'Values change as you drag', hint: EN_HINT, rows: rowsOf(SPEC.thales, 'en') },
    text: {
      title: 'Thales’ theorem (Lesson 15)',
      intro: 'Thales’ theorem says that parallel lines cutting two transversals make proportional segments. The lesson has 4 tabs following the textbook: equally spaced parallel lines, Thales’ theorem, applications in a triangle (with the midpoint theorem and the converse) and in a trapezium. Press “▶ Play construction” to watch a ruler and a sliding set square draw the parallel lines.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: four equally spaced parallel lines ($AA\' \\parallel BB\' \\parallel CC\' \\parallel DD\'$) cut the transversals $d$ and $d\'$. Drag the ends of the transversals or the spacing handle and observe that $AB = BC = CD$ matches $A\'B\' = B\'C\' = C\'D\'$ (tick marks).',
        'Tab 2: three parallel lines ($AA\' \\parallel BB\' \\parallel CC\'$) cut the transversals $d, d\'$. Drag the middle line $BB\'$ and the ends of the transversals and read $\\frac{AB}{BC} = \\frac{A\'B\'}{B\'C\'}$ and $\\frac{AB}{A\'B\'} = \\frac{BC}{B\'C\'} = \\frac{AC}{A\'C\'}$.',
        'Tab 3: in triangle $ABC$ let $E \\in AB,\\ F \\in AC,\\ EF \\parallel BC$. Drag E and read $\\frac{AE}{AB} = \\frac{AF}{AC} = \\frac{EF}{BC}$ and $\\frac{AE}{EB} = \\frac{AF}{FC}$. Sub-mode “Midpoint”: E, F are midpoints and $EF = \\frac{BC}{2}$. Sub-mode “Converse”: drag E and F independently and see that only when $\\frac{AE}{AB} = \\frac{AF}{AC}$ is $EF \\parallel BC$.',
        'Tab 4: in the trapezium $ABCD\\ (AB \\parallel DC)$ drag $E$ along $AD$ and read the four ratios. Press “Midline” to see $EF = \\frac{AB + DC}{2}$. Press “Converse” to drag E and F separately and test that the lines are parallel only when the ratios are equal.'
      ],
      property: 'Property: if $EF \\parallel BC$ then $\\frac{AE}{AB} = \\frac{AF}{AC} = \\frac{EF}{BC}$. Conversely, if $\\frac{AE}{AB} = \\frac{AF}{AC}$ then $EF \\parallel BC$.',
      facts: [
        ['Equally spaced parallel lines', 'cutting two transversals ⇒ $AB = BC = CD \\Rightarrow A\'B\' = B\'C\' = C\'D\'$'],
        ['Thales’ theorem (3 parallel lines)', '$AA\' \\parallel BB\' \\parallel CC\' \\Rightarrow \\frac{AB}{BC} = \\frac{A\'B\'}{B\'C\'}$ and $\\frac{AB}{A\'B\'} = \\frac{BC}{B\'C\'} = \\frac{AC}{A\'C\'}$'],
        ['Thales’ theorem in a triangle', '$EF \\parallel BC \\Rightarrow \\frac{AE}{AB} = \\frac{AF}{AC} = \\frac{EF}{BC}$'],
        ['Ratio of segments', '$EF \\parallel BC \\Rightarrow \\frac{AE}{EB} = \\frac{AF}{FC}$'],
        ['Converse of Thales’ theorem', '$\\frac{AE}{AB} = \\frac{AF}{AC} \\Rightarrow EF \\parallel BC$'],
        ['Midpoint theorem (triangle)', 'E, F midpoints of AB, $AC \\Rightarrow EF \\parallel BC$ and $EF = \\frac{BC}{2}$'],
        ['Trapezium $ABCD\\ (AB \\parallel DC)$', '$EF \\parallel AB \\Rightarrow \\frac{AE}{AD} = \\frac{BF}{BC},\\ \\frac{DE}{AD} = \\frac{CF}{BC},\\ \\frac{AE}{DE} = \\frac{BF}{FC},\\ \\frac{AD}{AE} = \\frac{BC}{BF}$'],
        ['Midline of a trapezium', 'E, F midpoints of AD, $BC \\Rightarrow EF = \\frac{AB + DC}{2}$'],
        ['Converse in a trapezium', '$\\frac{AE}{AD} = \\frac{BF}{BC} \\Rightarrow EF \\parallel AB \\parallel DC$']
      ],
      summary: [
        'If $AE = 3,\\ EB = 6$ and $AF = 4$ then $\\frac{3}{6} = \\frac{4}{FC} \\Rightarrow FC = 8$.',
        'If $BC = 10$ and E, F are midpoints then $EF = 5$.',
        'In a trapezium, if $\\frac{AE}{AD} = \\frac{1}{3}$ then $\\frac{AE}{DE} = \\frac{1}{2}$.',
        'In a trapezium with $AB = 6,\\ DC = 10$ and E, F midpoints, $EF = \\frac{6 + 10}{2} = 8$.',
        'Equal segments on $d\\ (AB = BC = CD)$ give equal segments on $d\'\\ (A\'B\' = B\'C\' = C\'D\')$.'
      ],
      realLife: 'Builders and surveyors use Thales’ theorem to find the height of a tree or a building that cannot be measured directly, by comparing it with a segment of known length.'
    }
  });

  GeoLab.extendLesson('en', 'similar-metric', {
    challenges: [
      'In mode 1, set the scale factor $k = 2.0$ and observe that the image sides are twice as long while the angles stay the same',
      'In mode 2, drag A so that $AB = AC$ (an isosceles right-angled triangle) and check $AH = HB = HC$'
    ],
    live: { heading: 'Values change as you drag', hint: EN_HINT, rows: rowsOf(SPEC.similar, 'en') },
    text: {
      title: 'Similar triangles and metric relations (Lesson 16)',
      intro: 'Two triangles are similar when corresponding angles are equal and corresponding sides are in the same ratio k. In a right-angled triangle, the altitude from the right angle splits it into two similar triangles, which gives the metric relations.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1: choose the sub-mode AA, SAS or SSS. Drag A, B, C of the original triangle and move the slider k from 0.5 to 2.0. Corresponding angles stay equal and corresponding sides keep the same ratio k.',
        'Mode 2: drag A along the semicircle on the diameter BC (right angle at A) and check the six relations, where the two values shown are always equal.'
      ],
      property: 'Property: similar triangles ⇒ equal corresponding angles and proportional corresponding sides. In a right-angled triangle ABC (right angle at A, $AH \\perp BC$) the triangles ABC, HBA and HAC are similar.',
      facts: [
        ['AA (angle–angle)', 'two pairs of equal angles ⇒ similar'],
        ['SAS (side–angle–side)', 'two proportional sides and equal included angles ⇒ similar'],
        ['SSS (side–side–side)', 'three proportional sides ⇒ similar'],
        ['$AC^2$ and $AB^2$', '$AC^2 = BC \\cdot HC$ and $AB^2 = BC \\cdot HB$'],
        ['Altitude AH', '$HA^2 = HC \\cdot HB$'],
        ['Product of the legs', '$AB \\cdot AC = BC \\cdot AH$'],
        ['Pythagoras', '$BC^2 = AB^2 + AC^2$'],
        ['Reciprocals of squares', '$\\frac{1}{AC^2} + \\frac{1}{AB^2} = \\frac{1}{AH^2}$']
      ],
      summary: [
        'If $k = 2$, the image sides are twice as long and its area is four times as large.',
        'If $HB = 4$ and $HC = 9$ then $AH^2 = 4 \\times 9 = 36 \\Rightarrow AH = 6$.',
        'If $BC = 13$ and $HC = 9$ then $AC^2 = 13 \\times 9 = 117$.',
        'Isosceles right-angled triangle $(AB = AC)$: $AH = HB = HC = \\frac{BC}{2}$.'
      ],
      realLife: 'Maps and scale models are similar to the real objects with scale factor k. Finding the height of a tree from its shadow also uses similar triangles.'
    }
  });

  GeoLab.extendLesson('en', 'polygons', {
    challenges: [
      'In mode 1, choose $n = 8$ (octagon) and read the sum of the interior angles = $1080^{\\circ}$',
      'In mode 3, choose $n = 6$, drag the radius to $R = 4$ units and read the area $\\approx 41.57$'
    ],
    live: { heading: 'Values change as you drag', hint: EN_HINT, rows: rowsOf(SPEC.polygons, 'en') },
    text: {
      title: 'Polygons (Lesson 17)',
      intro: 'This lesson studies convex polygons with n sides (n from 3 to 10): the sums of the interior and exterior angles, the diagonals, and regular polygons with their apothem, perimeter and area.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1: choose n and see the polygon split into $(n - 2)$ triangles. Drag the vertices and read the sum of interior angles = $(n - 2) \\times 180^{\\circ}$, while the sum of exterior angles is always $360^{\\circ}$.',
        'Mode 2: count all the diagonals and check $d = \\frac{n(n - 3)}{2}$. The red segments are the diagonals from vertex A (there are $n - 3$ of them).',
        'Mode 3: in a regular polygon drag a vertex to change the radius R and read the side c, apothem a, perimeter p, each interior angle and the area $S = \\frac{1}{2}ap$.'
      ],
      property: 'Property: the interior angles of a convex n-sided polygon add up to $(n - 2) \\times 180^{\\circ}$ and the exterior angles add up to $360^{\\circ}$, whatever n is.',
      facts: [
        ['Sum of interior angles', '$(n - 2) \\times 180^{\\circ}$'],
        ['Sum of exterior angles', '$360^{\\circ}$ (independent of n)'],
        ['Number of diagonals', '$d = \\frac{n(n - 3)}{2}$'],
        ['Regular polygon — each interior angle', '$(n - 2) \\times \\frac{180^{\\circ}}{n}$'],
        ['Regular polygon — perimeter', '$p = n \\times c$'],
        ['Regular polygon — area', '$S = \\frac{1}{2} \\times a \\times p$ (a is the apothem)'],
        ['Names', '3 triangle · 4 quadrilateral · 5 pentagon · 6 hexagon · 7 heptagon · 8 octagon · 9 nonagon · 10 decagon']
      ],
      summary: [
        'Hexagon $(n = 6)$: sum of interior angles = $4 \\times 180^{\\circ} = 720^{\\circ}$, and each angle of a regular hexagon is $120^{\\circ}$.',
        'Octagon $(n = 8)$: diagonals = $8 \\times \\frac{5}{2} = 20$.',
        'Regular hexagon of radius $R = 4$: $c = 4,\\ a = 2\\sqrt{3} \\approx 3.46,\\ p = 24 \\Rightarrow S = \\frac{1}{2} \\times 3.46 \\times 24 \\approx 41.57$.',
        'Each exterior angle of a regular n-sided polygon = $\\frac{360^{\\circ}}{n}$.'
      ],
      realLife: 'Honeycomb cells are regular hexagons and a stop sign is a regular octagon. Builders use angle calculations to cut tiles so they fit together neatly.'
    }
  });
})();
