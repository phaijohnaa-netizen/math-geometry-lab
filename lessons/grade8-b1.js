/* មេរៀនថ្នាក់ទី ៨ — Batch 1
   មេរៀនទី ១២៖ ទ្រឹស្តីបទពីតាគ័រ (pythagoras-g8) — ៤ របៀប:
     ១) ទ្រឹស្តីបទពីតាគ័រ  a² = b² + c²  (ការ៉េលើជ្រុងទាំង ៣)
     ២) គណនាជ្រុងដែលបាត់ (អ៊ីប៉ូតេនុស ឬ ជ្រុងមុំកែង)
     ៣) ច្រាសទ្រឹស្តីបទពីតាគ័រ (កែង / ស្រួច / ទាល)
     ៤) ចំនួនពីតាគ័រញឹកញាប់
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, drawGrid, attachDrag, makeHandle } = Construct2D.helpers;
  const D = Math.PI / 180;
  const BLUE = '#2563eb', GREEN = '#16a34a', RED = '#dc2626', ORANGE = '#ea580c', PURP = '#7c3aed';
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const round2 = (x) => Math.round(x * 100) / 100;
  const t2 = (x) => String(+x.toFixed(2));
  const fm2 = (api, v) => (api.fmt ? api.fmt(t2(v)) : t2(v));

  /* ---------- មុខងារសុទ្ធ (សម្រាប់តេស្ត) ---------- */
  /** អ៊ីប៉ូតេនុស a = √(b² + c²) */
  const hyp = (b, c) => Math.sqrt(b * b + c * c);
  /** ជ្រុងមុំកែង b = √(a² − c²)  (0 បើ a ≤ c — គ្មាន NaN) */
  const leg = (a, c) => (a > c ? Math.sqrt(a * a - c * c) : 0);
  /** ប្រៀបធៀប a² នឹង s2 = b² + c²: 0 = កែង (=), 1 = ស្រួច (a² < b²+c²), 2 = ទាល (a² > b²+c²) */
  const classifyTri = (a2, s2, tol) => {
    const d = s2 - a2;
    return Math.abs(d) <= (tol == null ? 0.01 : tol) ? 0 : (d > 0 ? 1 : 2);
  };
  /** [b, c, a] — a ជាអ៊ីប៉ូតេនុស */
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]];
  const isTriple = (b, c, a) => b * b + c * c === a * a;
  const sqrtStr = (api, n) => {
    const r = Math.sqrt(n);
    return Math.abs(r - Math.round(r)) < 1e-9 ? `√${fm2(api, n)} = ${fm2(api, Math.round(r))}` : `√${fm2(api, n)} ≈ ${fm2(api, r)}`;
  };

  /* ---------- helper គូររូប ---------- */
  function newSvg(stage, aria) {
    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': aria || 'figure' });
    svg.style.touchAction = 'none';
    drawGrid(svg);
    stage.appendChild(svg);
    return svg;
  }
  const line = (svg, stroke, w, extra) => el('line', Object.assign({ stroke, 'stroke-width': w || 2.5, 'stroke-linecap': 'round' }, extra || {}), svg);
  const poly = (svg, fill, stroke, w) => el('polygon', { fill, stroke, 'stroke-width': w || 2.5, 'stroke-linejoin': 'round' }, svg);
  const lbl = (svg, str, extra) => text(str, extra || {}, svg);
  const valText = (svg, color, size) => text('', { 'font-size': size || 13, 'font-style': 'normal', fill: color, 'font-weight': 700, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke' }, svg);
  const setPt = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  const setPoly = (n, pts) => n.setAttribute('points', pts.map((p) => `${p.x},${p.y}`).join(' '));
  const place = (t, x, y) => { t.setAttribute('x', clamp(x, 14, W - 14)); t.setAttribute('y', clamp(y + 5, 14, HT - 6)); };
  const vis = (n, on) => { n.style.display = on ? '' : 'none'; };
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); };
  const mkBtn = (label, onClick) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
  };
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
  /** ប៊ូតុងជ្រើសជម្រើស (aria-pressed) ក្នុងបន្ទះ fig-controls */
  function choiceBar(labels, onPick, extra) {
    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const btns = labels.map((t, i) => { const b = mkBtn(t, () => onPick(i)); bar.appendChild(b); return b; });
    return { bar, btns, sync: (cur) => btns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === cur))), extra };
  }
  const rightMark = (P, u, v, k) => `${P.x + u.x * k},${P.y + u.y * k} ${P.x + (u.x + v.x) * k},${P.y + (u.y + v.y) * k} ${P.x + v.x * k},${P.y + v.y * k}`;

  /** ប៊ូតុងជ្រើសរបៀប + ម៉ាស៊ីនប្តូរបន្ទះតម្លៃ (ដូច grade7-b1) */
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
     របៀប ១ — ទ្រឹស្តីបទពីតាគ័រ  a² = b² + c²  (កែងត្រង់ B; a = AC អ៊ីប៉ូតេនុស, b = BC, c = AB)
     ===================================================================== */
  function mountPy1(stage, api, L) {
    const S = 15, B = { x: 120, y: 195 }, MAXL = 6;
    let b = 3, c = 4;
    const svg = newSvg(stage, L.aria);
    const sqB = poly(svg, 'rgba(37,99,235,.18)', BLUE), sqC = poly(svg, 'rgba(22,163,74,.18)', GREEN), sqA = poly(svg, 'rgba(220,38,38,.16)', RED);
    const tri = poly(svg, 'rgba(250,204,21,.40)', '#1f2937', 3);
    const rt = poly(svg, 'none', '#1f2937', 1.8);
    const tB = valText(svg, BLUE), tC = valText(svg, GREEN), tA = valText(svg, RED);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C');
    const sa = lbl(svg, 'a', { fill: RED, 'font-weight': 700 }), sb = lbl(svg, 'b', { fill: BLUE, 'font-weight': 700 }), sc = lbl(svg, 'c', { fill: GREEN, 'font-weight': 700 });
    const hA = makeHandle(svg, 'A'), hC = makeHandle(svg, 'C');
    hA.setAttribute('fill', GREEN); hC.setAttribute('fill', BLUE);

    function update() {
      const A = { x: B.x, y: B.y - c * S }, C = { x: B.x + b * S, y: B.y };
      const a = hyp(b, c), a2 = b * b + c * c, aS = a * S;
      const n = { x: (c * S) / aS, y: -(b * S) / aS };                 // ឯកតាធម្មតាចេញក្រៅនៃ AC
      setPoly(sqB, [B, C, { x: C.x, y: C.y + b * S }, { x: B.x, y: B.y + b * S }]);
      setPoly(sqC, [A, B, { x: B.x - c * S, y: B.y }, { x: B.x - c * S, y: A.y }]);
      setPoly(sqA, [A, C, { x: C.x + n.x * aS, y: C.y + n.y * aS }, { x: A.x + n.x * aS, y: A.y + n.y * aS }]);
      setPoly(tri, [A, B, C]);
      setPoly(rt, [{ x: B.x, y: B.y - 10 }, { x: B.x + 10, y: B.y - 10 }, { x: B.x + 10, y: B.y }]);
      tB.textContent = `b² = ${fm2(api, b * b)}`; place(tB, B.x + (b * S) / 2, B.y + (b * S) / 2);
      tC.textContent = `c² = ${fm2(api, c * c)}`; place(tC, B.x - (c * S) / 2, B.y - (c * S) / 2);
      tA.textContent = `a² = ${fm2(api, a2)}`; place(tA, (A.x + C.x) / 2 + n.x * aS / 2, (A.y + C.y) / 2 + n.y * aS / 2);
      place(lA, A.x - 14, A.y - 6); place(lB, B.x - 14, B.y + 12); place(lC, C.x + 14, C.y + 12);
      place(sb, B.x + (b * S) / 2, B.y - 10); place(sc, B.x + 10, B.y - (c * S) / 2);
      place(sa, (A.x + C.x) / 2 - 14, (A.y + C.y) / 2 - 10);
      setPt(hA, A); setPt(hC, C);
      const s1 = fm2(api, b * b), s2 = fm2(api, c * c), s3 = fm2(api, a2);
      api.emit('m1_', {
        b: fm2(api, b), c: fm2(api, c), a: fm2(api, a),
        b2: s1, c2: s2, a2: s3,
        eq: `b² + c² = ${s1} + ${s2} = ${s3} = a²`
      }, { b, c, a2, sum: b * b + c * c });
    }
    attachDrag(svg, hA, (p) => { c = clamp(Math.round((B.y - p.y) / S), 1, MAXL); update(); });
    attachDrag(svg, hC, (p) => { b = clamp(Math.round((p.x - B.x) / S), 1, MAXL); update(); });
    stage.appendChild(resetBar(L, () => { b = 3; c = 4; update(); }));
    update();
  }

  /* =====================================================================
     របៀប ២ — គណនាជ្រុងដែលបាត់
     ===================================================================== */
  function mountPy2(stage, api, L) {
    const S = 20, B = { x: 60, y: 255 };
    const st = { kind: 0, b: 3, c: 4, a: 5, c2: 4 };     // kind 0: រក a (b, c) · kind 1: រក b (a, c2)
    const svg = newSvg(stage, L.aria);
    const tri = poly(svg, 'rgba(250,204,21,.40)', '#1f2937', 3);
    const rt = poly(svg, 'none', '#1f2937', 1.8);
    const ans = valText(svg, PURP, 15); ans.setAttribute('x', W / 2); ans.setAttribute('y', 26);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C');
    const sa = valText(svg, RED, 14), sb = valText(svg, BLUE, 14), sc = valText(svg, GREEN, 14);
    const hA = makeHandle(svg, 'A'), hC = makeHandle(svg, 'C');
    hA.setAttribute('fill', GREEN); hC.setAttribute('fill', BLUE);
    const cur = () => (st.kind === 0 ? { b: st.b, c: st.c, a: hyp(st.b, st.c) } : { b: leg(st.a, st.c2), c: st.c2, a: st.a });

    function update() {
      const t = cur(), A = { x: B.x, y: B.y - t.c * S }, C = { x: B.x + t.b * S, y: B.y };
      setPoly(tri, [A, B, C]);
      setPoly(rt, [{ x: B.x, y: B.y - 10 }, { x: B.x + 10, y: B.y - 10 }, { x: B.x + 10, y: B.y }]);
      place(lA, A.x - 14, A.y - 6); place(lB, B.x - 14, B.y + 12); place(lC, C.x + 14, C.y + 12);
      const unk = L.unknown || '?';
      const aTxt = st.kind === 0 ? `a = ${unk}` : `a = ${fm2(api, t.a)}`;
      const bTxt = st.kind === 0 ? `b = ${fm2(api, t.b)}` : `b = ${unk}`;
      sa.textContent = aTxt; place(sa, (A.x + C.x) / 2 + 26, (A.y + C.y) / 2 - 14);
      sb.textContent = bTxt; place(sb, B.x + (t.b * S) / 2, B.y + 20);
      sc.textContent = `c = ${fm2(api, t.c)}`; place(sc, B.x - 4 + 24, B.y - (t.c * S) / 2);
      let s1, s2, s3, res;
      if (st.kind === 0) {
        const b2 = t.b * t.b, c2 = t.c * t.c, a2 = b2 + c2;
        s1 = `a² = b² + c² = ${fm2(api, t.b)}² + ${fm2(api, t.c)}²`;
        s2 = `= ${fm2(api, b2)} + ${fm2(api, c2)} = ${fm2(api, a2)}`;
        s3 = `a = ${sqrtStr(api, a2)}`; res = t.a;
      } else {
        const a2 = t.a * t.a, c2 = t.c * t.c, b2 = a2 - c2;
        s1 = `b² = a² − c² = ${fm2(api, t.a)}² − ${fm2(api, t.c)}²`;
        s2 = `= ${fm2(api, a2)} − ${fm2(api, c2)} = ${fm2(api, b2)}`;
        s3 = `b = ${sqrtStr(api, b2)}`; res = t.b;
      }
      ans.textContent = s3;
      setPt(hA, A); setPt(hC, C);
      api.emit('m2_', { find: (L.kinds || [])[st.kind] || '', given: st.kind === 0 ? 'b, c' : 'a, c', s1, s2, s3 }, { kind: st.kind, a: round2(t.a), b: round2(t.b), c: t.c, res: round2(res), bi: st.b, ci: st.c });
      cb.sync(st.kind);
    }
    attachDrag(svg, hA, (p) => {
      if (st.kind === 0) st.c = clamp(Math.round((B.y - p.y) / S), 1, 9);
      else st.c2 = clamp(Math.round((B.y - p.y) / S), 1, st.a - 1);
      update();
    });
    attachDrag(svg, hC, (p) => {
      if (st.kind === 0) st.b = clamp(Math.round((p.x - B.x) / S), 1, 9);
      else st.a = clamp(Math.round(dist({ x: B.x, y: B.y - st.c2 * S }, p) / S), st.c2 + 1, 10);
      update();
    });
    const cb = choiceBar(L.kinds || ['a', 'b'], (i) => { st.kind = i; update(); });
    stage.appendChild(cb.bar);
    stage.appendChild(resetBar(L, () => { st.b = 3; st.c = 4; st.a = 5; st.c2 = 4; update(); }));
    update();
  }

  /* =====================================================================
     របៀប ៣ — ច្រាសទ្រឹស្តីបទពីតាគ័រ  (a = BC ថេរ; A អូសដោយសេរី)
     ===================================================================== */
  function mountPy3(stage, api, L) {
    const Bp = { x: 100, y: 235 }, Cp = { x: 300, y: 235 }, O = { x: 200, y: 235 }, R = 100, UN = 25, YMAX = 225, SNAP = 5;
    const INIT = { x: 130, y: 150 };
    let A = { ...INIT };
    const svg = newSvg(stage, L.aria);
    const circ = el('circle', { cx: O.x, cy: O.y, r: R, fill: 'none', stroke: '#a78bfa', 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, svg);
    const tri = poly(svg, 'rgba(250,204,21,.30)', '#1f2937', 3);
    const arc = el('path', { fill: 'rgba(124,58,237,.18)', stroke: PURP, 'stroke-width': 2 }, svg);
    const sq = poly(svg, 'rgba(22,163,74,.18)', GREEN, 2);
    const banner = valText(svg, '#1f2937', 14); banner.setAttribute('x', W / 2); banner.setAttribute('y', 22);
    const angT = valText(svg, PURP, 13);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C');
    const hA = makeHandle(svg, 'A'); hA.setAttribute('fill', PURP);
    const COLS = [GREEN, BLUE, ORANGE];

    function update() {
      const a = dist(Bp, Cp) / UN, b = dist(Cp, A) / UN, c = dist(A, Bp) / UN;
      const a2 = a * a, b2 = b * b, c2 = c * c, s2 = b2 + c2;
      const kind = classifyTri(a2, s2);
      const cosA = clamp((b2 + c2 - a2) / (2 * b * c), -1, 1), ang = Math.acos(cosA) / D;
      const u1 = { x: (Bp.x - A.x) / (c * UN), y: (Bp.y - A.y) / (c * UN) }, u2 = { x: (Cp.x - A.x) / (b * UN), y: (Cp.y - A.y) / (b * UN) };
      const r = 24, sweep = u1.x * u2.y - u1.y * u2.x > 0 ? 1 : 0;
      arc.setAttribute('d', `M ${A.x} ${A.y} L ${A.x + u1.x * r} ${A.y + u1.y * r} A ${r} ${r} 0 0 ${sweep} ${A.x + u2.x * r} ${A.y + u2.y * r} Z`);
      vis(arc, kind !== 0); vis(sq, kind === 0);
      setPoly(sq, [{ x: A.x + u1.x * 14, y: A.y + u1.y * 14 }, { x: A.x + (u1.x + u2.x) * 14, y: A.y + (u1.y + u2.y) * 14 }, { x: A.x + u2.x * 14, y: A.y + u2.y * 14 }, A]);
      setPoly(tri, [A, Bp, Cp]);
      tri.setAttribute('stroke', COLS[kind]);
      const bis = { x: u1.x + u2.x, y: u1.y + u2.y }, bl = Math.hypot(bis.x, bis.y) || 1;
      angT.textContent = `${fm2(api, ang)}°`; place(angT, A.x + (bis.x / bl) * 46, A.y + (bis.y / bl) * 46);
      place(lA, A.x, A.y - 18); place(lB, Bp.x - 14, Bp.y + 14); place(lC, Cp.x + 14, Cp.y + 14);
      const sym = ['=', '<', '>'][kind];
      const rel = `a² ${sym} b² + c²`;
      banner.textContent = `${fm2(api, a2)} ${sym} ${fm2(api, s2)}`;
      banner.setAttribute('fill', COLS[kind]);
      setPt(hA, A);
      api.emit('m3_', {
        a2: fm2(api, a2), b2: fm2(api, b2), c2: fm2(api, c2), sum: fm2(api, s2),
        rel: `${rel} (${fm2(api, a2)} ${sym} ${fm2(api, s2)})`,
        kind: (L.kinds || [])[kind] || String(kind), ang: `${fm2(api, ang)}°`
      }, { kind, ang: round2(ang), a2: round2(a2), s2: round2(s2) });
    }
    attachDrag(svg, hA, (p) => {
      let q = { x: p.x, y: Math.min(p.y, YMAX) };
      const d = dist(q, O);
      if (Math.abs(d - R) <= SNAP && d > 0) {
        const s = { x: O.x + ((p.x - O.x) / dist(p, O)) * R, y: O.y + ((p.y - O.y) / dist(p, O)) * R };
        if (s.y <= YMAX) q = s;
      }
      A = q; update();
    });
    stage.appendChild(resetBar(L, () => { A = { ...INIT }; update(); }));
    update();
  }

  /* =====================================================================
     របៀប ៤ — ចំនួនពីតាគ័រញឹកញាប់
     ===================================================================== */
  function mountPy4(stage, api, L) {
    const B = { x: 60, y: 250 };
    let idx = 0;
    const svg = newSvg(stage, L.aria);
    const tri = poly(svg, 'rgba(250,204,21,.40)', '#1f2937', 3);
    const rt = poly(svg, 'none', '#1f2937', 1.8);
    const ticksH = Array.from({ length: 8 }, () => line(svg, '#475569', 1.6));
    const ticksV = Array.from({ length: 15 }, () => line(svg, '#475569', 1.6));
    const ans = valText(svg, '#1f2937', 15); ans.setAttribute('x', W / 2); ans.setAttribute('y', 26);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C');
    const sa = valText(svg, RED, 14), sb = valText(svg, BLUE, 14), sc = valText(svg, GREEN, 14);

    function update() {
      const [b, c, a] = TRIPLES[idx], S = Math.min(36, 190 / Math.max(b, c));
      const A = { x: B.x, y: B.y - c * S }, C = { x: B.x + b * S, y: B.y };
      setPoly(tri, [A, B, C]);
      setPoly(rt, [{ x: B.x, y: B.y - 10 }, { x: B.x + 10, y: B.y - 10 }, { x: B.x + 10, y: B.y }]);
      ticksH.forEach((t, i) => { vis(t, i < b); if (i < b) setLine(t, { x: B.x + (i + 1) * S, y: B.y - 4 }, { x: B.x + (i + 1) * S, y: B.y + 4 }); });
      ticksV.forEach((t, i) => { vis(t, i < c); if (i < c) setLine(t, { x: B.x - 4, y: B.y - (i + 1) * S }, { x: B.x + 4, y: B.y - (i + 1) * S }); });
      place(lA, A.x - 14, A.y - 6); place(lB, B.x - 14, B.y + 12); place(lC, C.x + 14, C.y + 12);
      sa.textContent = `a = ${fm2(api, a)}`; place(sa, (A.x + C.x) / 2 + 30, (A.y + C.y) / 2 - 12);
      sb.textContent = `b = ${fm2(api, b)}`; place(sb, B.x + (b * S) / 2, B.y + 22);
      sc.textContent = `c = ${fm2(api, c)}`; place(sc, B.x + 30, B.y - (c * S) / 2);
      const eq = `${fm2(api, b)}² + ${fm2(api, c)}² = ${fm2(api, b * b)} + ${fm2(api, c * c)} = ${fm2(api, a * a)} = ${fm2(api, a)}²`;
      ans.textContent = `${fm2(api, b * b)} + ${fm2(api, c * c)} = ${fm2(api, a * a)}`;
      api.emit('m4_', {
        triple: `(${fm2(api, b)}, ${fm2(api, c)}, ${fm2(api, a)})`, b2: fm2(api, b * b), c2: fm2(api, c * c), a2: fm2(api, a * a), eq,
        note: (L.notes || [])[idx] || ''
      }, { idx, a, b, c, ok: isTriple(b, c, a) });
      cb.sync(idx);
    }
    const cb = choiceBar(TRIPLES.map((t) => `(${t[0]}, ${t[1]}, ${t[2]})`), (i) => { idx = i; update(); });
    stage.appendChild(cb.bar);
    stage.appendChild(resetBar(L, () => { idx = 0; update(); }));
    update();
  }

  Construct2D.register('pythagoras-g8', withModes([mountPy1, mountPy2, mountPy3, mountPy4]));
  window.Grade8B1 = { hyp, leg, classifyTri, isTriple, sqrtStr, TRIPLES };

  /* =====================================================================
     ភាសាខ្មែរ
     ===================================================================== */
  const KM_UNIT = ' ឯកតា', KM_SQ = ' ឯកតាការេ', EN_UNIT = ' units', EN_SQ = ' sq. units';
  const ID = 'pythagoras-g8';
  GeoLab.extendI18n('km', {
    figAria: { [ID]: 'ទ្រឹស្តីបទពីតាគ័រ៖ ការ៉េលើជ្រុងទាំងបីនៃត្រីកោណកែង ការគណនាជ្រុងដែលបាត់ ច្រាសទ្រឹស្តីបទ និងចំនួនពីតាគ័រ' },
    figToggle: {
      [ID]: {
        modes: ['១. ទ្រឹស្តីបទពីតាគ័រ', '២. គណនាជ្រុងដែលបាត់', '៣. ច្រាសទ្រឹស្តីបទ', '៤. ចំនួនពីតាគ័រ'],
        kinds: ['រកអ៊ីប៉ូតេនុស a', 'រកជ្រុងមុំកែង b'],
        unknown: '?',
        notes: ['ចំនួនពីតាគ័របឋម', 'ចំនួនពីតាគ័របឋម', 'ពហុគុណ ២ × (3, 4, 5)', 'ចំនួនពីតាគ័របឋម']
      }
    },
    quiz: {
      [ID]: { q: 'ត្រីកោណកែងមួយមានជ្រុងមុំកែង $b = 6$ និង $c = 8$។ តើអ៊ីប៉ូតេនុស $a$ ស្មើប៉ុន្មាន?', options: ['$10$', '$14$', '$12$'], answer: 0, explain: '$a^2 = b^2 + c^2 = 36 + 64 = 100$ ដូច្នេះ $a = \\sqrt{100} = 10$។' }
    }
  });
  GeoLab.registerLesson({
    id: ID, section: '2d', category: 'triangles', grade: { from: 8, to: 8 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab ១ ទាញ $A$ និង $C$ ឱ្យ $b = 4$ និង $c = 3$ ហើយអាន $a^2 = 25$' }, test: (r) => r.mode === 1 && r.b === 4 && r.c === 3 && r.a2 === 25 },
      { text: { km: 'ក្នុង Tab ២ ជ្រើស «រកជ្រុងមុំកែង» កំណត់ $a = 10$ និង $c = 6$ ហើយអាន $b = 8$' }, test: (r) => r.mode === 2 && r.kind === 1 && r.a === 10 && r.c === 6 && r.b === 8 },
      { text: { km: 'ក្នុង Tab ៣ ទាញ $A$ លើរង្វង់ដាច់ៗ ដើម្បីឱ្យ $a^2 = b^2 + c^2$ (ត្រីកោណកែងត្រង់ $A$)' }, test: (r) => r.mode === 3 && r.kind === 0 },
      { text: { km: 'ក្នុង Tab ៤ ជ្រើសចំនួនពីតាគ័រ $(8, 15, 17)$ ហើយផ្ទៀងផ្ទាត់ $64 + 225 = 289$' }, test: (r) => r.mode === 4 && r.idx === 3 && r.ok }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាម Tab ដែលបានជ្រើស)',
        rows: [
          { key: 'm1_b', label: 'ជ្រុងមុំកែង $b$', unit: KM_UNIT }, { key: 'm1_c', label: 'ជ្រុងមុំកែង $c$', unit: KM_UNIT }, { key: 'm1_a', label: 'អ៊ីប៉ូតេនុស $a$', unit: KM_UNIT },
          { key: 'm1_b2', label: 'ក្រឡាការ៉េ $b^2$', unit: KM_SQ }, { key: 'm1_c2', label: 'ក្រឡាការ៉េ $c^2$', unit: KM_SQ }, { key: 'm1_a2', label: 'ក្រឡាការ៉េ $a^2$', unit: KM_SQ },
          { key: 'm1_eq', label: 'ផ្ទៀងផ្ទាត់' },
          { key: 'm2_find', label: 'កំពុងរក' }, { key: 'm2_given', label: 'ជ្រុងដែលដឹង' },
          { key: 'm2_s1', label: 'ជំហាន ១' }, { key: 'm2_s2', label: 'ជំហាន ២' }, { key: 'm2_s3', label: 'ជំហាន ៣' },
          { key: 'm3_a2', label: '$a^2$', unit: KM_SQ }, { key: 'm3_b2', label: '$b^2$', unit: KM_SQ }, { key: 'm3_c2', label: '$c^2$', unit: KM_SQ }, { key: 'm3_sum', label: '$b^2 + c^2$', unit: KM_SQ },
          { key: 'm3_rel', label: 'ការប្រៀបធៀប' }, { key: 'm3_kind', label: 'ប្រភេទត្រីកោណ' }, { key: 'm3_ang', label: 'មុំ $\\angle A$' },
          { key: 'm4_triple', label: 'ចំនួនពីតាគ័រ $(b, c, a)$' }, { key: 'm4_b2', label: '$b^2$' }, { key: 'm4_c2', label: '$c^2$' }, { key: 'm4_a2', label: '$a^2$' },
          { key: 'm4_eq', label: 'ផ្ទៀងផ្ទាត់' }, { key: 'm4_note', label: 'កំណត់សម្គាល់' }
        ]
      }
    },
    text: {
      km: {
        title: 'ទ្រឹស្តីបទពីតាគ័រ និងច្រាសទ្រឹស្តីបទ (មេរៀនទី ១២)',
        intro: 'មេរៀននេះសិក្សាទ្រឹស្តីបទពីតាគ័រ៖ ក្នុងត្រីកោណកែង ក្រឡាការ៉េលើអ៊ីប៉ូតេនុស $a$ ស្មើផលបូកក្រឡាការ៉េលើជ្រុងមុំកែង $b$ និង $c$។ យើងប្រើវាគណនាជ្រុងដែលបាត់ ផ្ទៀងផ្ទាត់ច្រាសទ្រឹស្តីបទ និងស្គាល់ចំនួនពីតាគ័រ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab ១៖ ទាញ $A$ និង $C$ ដើម្បីប្តូរ $c$ និង $b$ ហើយមើលថា $b^2 + c^2 = a^2$ ជានិច្ច។',
          'Tab ២៖ ជ្រើសរកអ៊ីប៉ូតេនុស $a = \\sqrt{b^2 + c^2}$ ឬរកជ្រុងមុំកែង $b = \\sqrt{a^2 - c^2}$ រួចអូសប្តូរប្រវែង និងអានជំហានគណនា។',
          'Tab ៣៖ ទាញ $A$ ដោយសេរី។ បើ $a^2 = b^2 + c^2$ ត្រីកោណកែងត្រង់ $A$; បើ $a^2 < b^2 + c^2$ មុំស្រួច; បើ $a^2 > b^2 + c^2$ មុំទាល។',
          'Tab ៤៖ ជ្រើស $(3, 4, 5)$, $(5, 12, 13)$, $(6, 8, 10)$ ឬ $(8, 15, 17)$ ហើយផ្ទៀងផ្ទាត់ $b^2 + c^2 = a^2$។'
        ],
        property: 'ទ្រឹស្តីបទពីតាគ័រ៖ បើត្រីកោណកែងមានអ៊ីប៉ូតេនុស $a$ នោះ $a^2 = b^2 + c^2$។ ច្រាសទ្រឹស្តីបទ៖ បើ $a^2 = b^2 + c^2$ នោះត្រីកោណជាត្រីកោណកែង។',
        facts: [
          ['ទ្រឹស្តីបទពីតាគ័រ', '$a^2 = b^2 + c^2$'],
          ['រកអ៊ីប៉ូតេនុស / ជ្រុងមុំកែង', '$a = \\sqrt{b^2 + c^2}$, $\\ b = \\sqrt{a^2 - c^2}$'],
          ['ច្រាសទ្រឹស្តីបទ', '$a^2 = b^2 + c^2$ កែង · $a^2 < b^2 + c^2$ ស្រួច · $a^2 > b^2 + c^2$ ទាល']
        ],
        summary: [
          'ត្រីកោណកែង $b = 3,\\ c = 4$៖ $a^2 = 9 + 16 = 25$ ដូច្នេះ $a = 5$។',
          'បើ $a = 10$ និង $c = 6$ នោះ $b = \\sqrt{100 - 36} = 8$។',
          'ត្រីកោណដែលមានជ្រុង $a,\\ b,\\ c$ ហើយ $a^2 = b^2 + c^2$ ជាត្រីកោណកែង។',
          'ចំនួនពីតាគ័រ៖ $(3, 4, 5)$, $(5, 12, 13)$, $(6, 8, 10)$, $(8, 15, 17)$។'
        ],
        realLife: 'ជាងឈើប្រើសមាមាត្រ $3 : 4 : 5$ ដើម្បីពិនិត្យថាជ្រុងជញ្ជាំងកែងពិតប្រាកដ ហើយគណនាប្រវែងជណ្តើរផ្អៀងនឹងជញ្ជាំង។'
      }
    }
  });
  /* ---------- English ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [ID]: 'Pythagorean theorem: squares on the three sides of a right triangle, finding a missing side, the converse and Pythagorean triples' },
    figToggle: {
      [ID]: {
        modes: ['1. Pythagorean theorem', '2. Find the missing side', '3. The converse', '4. Pythagorean triples'],
        kinds: ['Find hypotenuse a', 'Find leg b'],
        unknown: '?',
        notes: ['Primitive triple', 'Primitive triple', 'Multiple 2 × (3, 4, 5)', 'Primitive triple']
      }
    },
    quiz: {
      [ID]: { q: 'A right triangle has legs $b = 6$ and $c = 8$. What is the hypotenuse $a$?', options: ['$10$', '$14$', '$12$'], answer: 0, explain: '$a^2 = b^2 + c^2 = 36 + 64 = 100$, so $a = \\sqrt{100} = 10$.' }
    }
  });
  GeoLab.extendLesson('en', ID, {
    challenges: [
      'In Tab 1 drag $A$ and $C$ so that $b = 4$ and $c = 3$ and read $a^2 = 25$',
      'In Tab 2 choose "Find leg b", set $a = 10$ and $c = 6$ and read $b = 8$',
      'In Tab 3 drag $A$ onto the dashed circle so that $a^2 = b^2 + c^2$ (right angle at $A$)',
      'In Tab 4 choose the triple $(8, 15, 17)$ and check $64 + 225 = 289$'
    ],
    live: {
      heading: 'Values change as you drag', hint: 'Drag the coloured points on the figure and watch the values below update instantly (the rows change with the selected tab)',
      rows: [
        { key: 'm1_b', label: 'Leg $b$', unit: EN_UNIT }, { key: 'm1_c', label: 'Leg $c$', unit: EN_UNIT }, { key: 'm1_a', label: 'Hypotenuse $a$', unit: EN_UNIT },
        { key: 'm1_b2', label: 'Square area $b^2$', unit: EN_SQ }, { key: 'm1_c2', label: 'Square area $c^2$', unit: EN_SQ }, { key: 'm1_a2', label: 'Square area $a^2$', unit: EN_SQ },
        { key: 'm1_eq', label: 'Check' },
        { key: 'm2_find', label: 'Finding' }, { key: 'm2_given', label: 'Known sides' },
        { key: 'm2_s1', label: 'Step 1' }, { key: 'm2_s2', label: 'Step 2' }, { key: 'm2_s3', label: 'Step 3' },
        { key: 'm3_a2', label: '$a^2$', unit: EN_SQ }, { key: 'm3_b2', label: '$b^2$', unit: EN_SQ }, { key: 'm3_c2', label: '$c^2$', unit: EN_SQ }, { key: 'm3_sum', label: '$b^2 + c^2$', unit: EN_SQ },
        { key: 'm3_rel', label: 'Comparison' }, { key: 'm3_kind', label: 'Type of triangle' }, { key: 'm3_ang', label: 'Angle $\\angle A$' },
        { key: 'm4_triple', label: 'Triple $(b, c, a)$' }, { key: 'm4_b2', label: '$b^2$' }, { key: 'm4_c2', label: '$c^2$' }, { key: 'm4_a2', label: '$a^2$' },
        { key: 'm4_eq', label: 'Check' }, { key: 'm4_note', label: 'Note' }
      ]
    },
    text: {
      title: 'Pythagorean theorem and its converse (Lesson 12)',
      intro: 'This lesson studies the Pythagorean theorem: in a right triangle the area of the square on the hypotenuse $a$ equals the sum of the areas of the squares on the legs $b$ and $c$. We use it to find a missing side, check the converse and meet Pythagorean triples.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: drag $A$ and $C$ to change $c$ and $b$ and see that $b^2 + c^2 = a^2$ every time.',
        'Tab 2: choose to find the hypotenuse $a = \\sqrt{b^2 + c^2}$ or a leg $b = \\sqrt{a^2 - c^2}$, then drag the lengths and read the steps.',
        'Tab 3: drag $A$ freely. If $a^2 = b^2 + c^2$ the angle at $A$ is right; if $a^2 < b^2 + c^2$ it is acute; if $a^2 > b^2 + c^2$ it is obtuse.',
        'Tab 4: choose $(3, 4, 5)$, $(5, 12, 13)$, $(6, 8, 10)$ or $(8, 15, 17)$ and check $b^2 + c^2 = a^2$.'
      ],
      property: 'Pythagorean theorem: if a right triangle has hypotenuse $a$ then $a^2 = b^2 + c^2$. Converse: if $a^2 = b^2 + c^2$ then the triangle is right-angled.',
      facts: [
        ['Pythagorean theorem', '$a^2 = b^2 + c^2$'],
        ['Hypotenuse / leg', '$a = \\sqrt{b^2 + c^2}$, $\\ b = \\sqrt{a^2 - c^2}$'],
        ['Converse', '$a^2 = b^2 + c^2$ right · $a^2 < b^2 + c^2$ acute · $a^2 > b^2 + c^2$ obtuse']
      ],
      summary: [
        'Right triangle with $b = 3,\\ c = 4$: $a^2 = 9 + 16 = 25$, so $a = 5$.',
        'If $a = 10$ and $c = 6$ then $b = \\sqrt{100 - 36} = 8$.',
        'A triangle with sides $a,\\ b,\\ c$ and $a^2 = b^2 + c^2$ is a right triangle.',
        'Pythagorean triples: $(3, 4, 5)$, $(5, 12, 13)$, $(6, 8, 10)$, $(8, 15, 17)$.'
      ],
      realLife: 'Carpenters use the ratio $3 : 4 : 5$ to check that a wall corner is truly square, and the theorem gives the length of a ladder leaning on a wall.'
    }
  });

  /* =====================================================================
     មេរៀនទី ១៣៖ ការប្រៀបធៀបត្រីកោណ (triangle-congruence-g8) — ៤ របៀប:
       ១) ជ.ជ.ជ / ជ.ម.ជ  ២) ម.ជ.ម  ៣) ត្រីកោណកែង អ.ម / អ.ជ  ៤) ប៉ុនគ្នា ≅ ធៀប ដូចគ្នា ∼
     ត្រីកោណ A′B′C′ គឺជារូបឆ្លុះ (mirror) នៃ ABC ជានិច្ច ដូច្នេះប៉ុនគ្នាពិត
     ===================================================================== */
  const ID2 = 'triangle-congruence-g8';
  const UN = 20, VC = [RED, BLUE, GREEN];
  const snapN = (v, n) => Math.round(v / n) * n;
  const mir = (p) => ({ x: W - p.x, y: p.y });
  /** មុំត្រង់ P រវាង PQ និង PR (ដឺក្រេ) — atan2 មិនចេញ NaN ទោះចំណុចត្រូវគ្នា */
  const ang3 = (P, Q, R) => {
    const ux = Q.x - P.x, uy = Q.y - P.y, vx = R.x - P.x, vy = R.y - P.y;
    return Math.atan2(Math.abs(ux * vy - uy * vx), ux * vx + uy * vy) / D;
  };
  /** កំពូល C នៃត្រីកោណដែលមានបាត AB=(ax→bx, y=Y) និងមុំ α, β (0<α,β<90) — សម្រាប់ ម.ជ.ម */
  const apexASA = (ax, bx, Y, al, be) => {
    const ta = Math.tan(al * D), tb = Math.tan(be * D), cx = (bx - ax) * tb / (ta + tb);
    return { x: ax + cx, y: Y - cx * ta };
  };
  /** មេគុណសមាមាត្រ k ∈ [0.5, 1.5] ជំហាន 0.05 ស្ទាក់ត្រង់ 1 */
  const snapK = (k) => { const c = clamp(k, 0.5, 1.5); return Math.abs(c - 1) < 0.04 ? 1 : clamp(Math.round(c * 20) / 20, 0.5, 1.5); };
  const arcD = (V, P, Q, r) => {
    const lp = Math.hypot(P.x - V.x, P.y - V.y) || 1, lq = Math.hypot(Q.x - V.x, Q.y - V.y) || 1;
    const u = { x: (P.x - V.x) / lp, y: (P.y - V.y) / lp }, w = { x: (Q.x - V.x) / lq, y: (Q.y - V.y) / lq };
    const sweep = u.x * w.y - u.y * w.x > 0 ? 1 : 0;
    return `M ${V.x + u.x * r} ${V.y + u.y * r} A ${r} ${r} 0 0 ${sweep} ${V.x + w.x * r} ${V.y + w.y * r}`;
  };
  /** ឆូតជ្រុង PQ ចំនួន n (0–3) */
  function setTicks(set, P, Q, n) {
    const dx = Q.x - P.x, dy = Q.y - P.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, mx = (P.x + Q.x) / 2, my = (P.y + Q.y) / 2;
    set.forEach((t, i) => {
      vis(t, i < n);
      if (i < n) { const o = (i - (n - 1) / 2) * 6; setLine(t, { x: mx + ux * o - uy * 6, y: my + uy * o + ux * 6 }, { x: mx + ux * o + uy * 6, y: my + uy * o - ux * 6 }); }
    });
  }
  /** ត្រីកោណមួយ + ឆូតជ្រុង (ជ្រុង i ទល់កំពូល i) + ធ្នូមុំ (១–២ ធ្នូ) + សញ្ញាមុំកែង */
  function triView(svg, names, fill) {
    const pg = poly(svg, fill, '#1f2937', 3);
    const rt = poly(svg, 'none', '#1f2937', 1.8);
    const ticks = [0, 1, 2].map(() => [0, 1, 2].map(() => line(svg, '#1f2937', 2)));
    const arcs = [0, 1, 2].map((i) => [0, 1].map(() => el('path', { fill: 'none', stroke: VC[i], 'stroke-width': 2.4 }, svg)));
    const labs = names.map((n) => lbl(svg, n, { 'font-weight': 700 }));
    return {
      set(P, o) {
        o = o || {};
        setPoly(pg, P);
        const G = { x: (P[0].x + P[1].x + P[2].x) / 3, y: (P[0].y + P[1].y + P[2].y) / 3 };
        for (let i = 0; i < 3; i++) {
          const V = P[i], U = P[(i + 1) % 3], X = P[(i + 2) % 3];
          setTicks(ticks[i], U, X, (o.ticks || [])[i] || 0);
          const na = (o.arcs || [])[i] || 0;
          arcs[i].forEach((a, j) => { vis(a, j < na); if (j < na) a.setAttribute('d', arcD(V, U, X, 20 + j * 5)); });
          const gl = Math.hypot(V.x - G.x, V.y - G.y) || 1;
          place(labs[i], V.x + ((V.x - G.x) / gl) * 16, V.y + ((V.y - G.y) / gl) * 16);
        }
        const r = o.right == null ? -1 : o.right;
        vis(rt, r >= 0);
        if (r >= 0) {
          const V = P[r], U = P[(r + 1) % 3], X = P[(r + 2) % 3];
          const lu = dist(V, U) || 1, lx = dist(V, X) || 1;
          rt.setAttribute('points', rightMark(V, { x: (U.x - V.x) / lu, y: (U.y - V.y) / lu }, { x: (X.x - V.x) / lx, y: (X.y - V.y) / lx }, 10));
        }
      }
    };
  }
  const sides3 = (R) => [dist(R[1], R[2]), dist(R[2], R[0]), dist(R[0], R[1])].map((v) => v / UN);
  const midLine = (svg) => { const m = line(svg, '#94a3b8', 1.5, { 'stroke-dasharray': '5 4' }); setLine(m, { x: W / 2, y: 20 }, { x: W / 2, y: HT - 20 }); return m; };

  /* ---------- របៀប ១ — ជ.ជ.ជ និង ជ.ម.ជ ---------- */
  function mountTc1(stage, api, L) {
    const INIT = [{ x: 90, y: 90 }, { x: 30, y: 240 }, { x: 170, y: 240 }];
    let P = INIT.map((p) => ({ ...p })), rule = 0;
    const f = (v) => fm2(api, v);
    const svg = newSvg(stage, L.aria);
    midLine(svg);
    const T1 = triView(svg, ['A', 'B', 'C'], 'rgba(250,204,21,.30)'), T2 = triView(svg, ['A′', 'B′', 'C′'], 'rgba(37,99,235,.14)');
    const hs = ['A', 'B', 'C'].map((n, i) => {
      const h = makeHandle(svg, n); h.setAttribute('fill', VC[i]);
      attachDrag(svg, h, (p) => { P[i] = { x: clamp(snapN(p.x, 10), 20, 180), y: clamp(snapN(p.y, 10), 40, 270) }; update(); });
      return h;
    });
    function update() {
      const Q = P.map(mir), s = sides3(P), s2 = sides3(Q), a1 = ang3(P[0], P[1], P[2]), a2 = ang3(Q[0], Q[1], Q[2]);
      const o = rule === 0 ? { ticks: [1, 2, 3], arcs: [1, 1, 1] } : { ticks: [0, 2, 3], arcs: [1, 0, 0] };
      T1.set(P, o); T2.set(Q, o);
      hs.forEach((h, i) => setPt(h, P[i]));
      api.emit('m1_', {
        rule: (L.rules1 || [])[rule] || '',
        a: `BC = ${f(s[0])} · B′C′ = ${f(s2[0])}`, b: `CA = ${f(s[1])} · C′A′ = ${f(s2[1])}`, c: `AB = ${f(s[2])} · A′B′ = ${f(s2[2])}`,
        ang: `∠A = ${f(a1)}° · ∠A′ = ${f(a2)}°`, res: (L.res1 || [])[rule] || ''
      }, { rule, a: round2(s[0]), b: round2(s[1]), c: round2(s[2]), angA: round2(a1), angA2: round2(a2) });
      cb.sync(rule);
    }
    const cb = choiceBar(L.rules1 || ['1', '2'], (i) => { rule = i; update(); });
    stage.appendChild(cb.bar);
    stage.appendChild(resetBar(L, () => { P = INIT.map((p) => ({ ...p })); rule = 0; update(); }));
    update();
  }

  /* ---------- របៀប ២ — ម.ជ.ម (មុំ α, β និងជ្រុង AB ចន្លោះ) ---------- */
  function mountTc2(stage, api, L) {
    const Y = 255, R = 42, HMAX = 215, INIT = { ax: 30, bx: 170, al: 50, be: 70 };
    let st = { ...INIT };
    const f = (v) => fm2(api, v);
    const apex = (s) => apexASA(s.ax, s.bx, Y, s.al, s.be);
    const valid = (s) => s.bx - s.ax >= 40 && Y - apex(s).y <= HMAX;
    const svg = newSvg(stage, L.aria);
    midLine(svg);
    const T1 = triView(svg, ['A', 'B', 'C'], 'rgba(250,204,21,.30)'), T2 = triView(svg, ['A′', 'B′', 'C′'], 'rgba(37,99,235,.14)');
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hAl = makeHandle(svg, 'alpha'), hBe = makeHandle(svg, 'beta');
    hA.setAttribute('fill', RED); hB.setAttribute('fill', BLUE); hAl.setAttribute('fill', ORANGE); hBe.setAttribute('fill', ORANGE);
    const tryApply = (cand) => { if (valid(cand)) { st = cand; } update(); };
    attachDrag(svg, hA, (p) => tryApply({ ...st, ax: clamp(snapN(p.x, 10), 20, st.bx - 40) }));
    attachDrag(svg, hB, (p) => tryApply({ ...st, bx: clamp(snapN(p.x, 10), st.ax + 40, 180) }));
    attachDrag(svg, hAl, (p) => {
      const c = { ...st, al: clamp(snapN(Math.atan2(Y - p.y, p.x - st.ax) / D, 5), 20, 80) };
      while (!valid(c) && c.al > 20) c.al -= 5;
      tryApply(c);
    });
    attachDrag(svg, hBe, (p) => {
      const c = { ...st, be: clamp(snapN(Math.atan2(Y - p.y, st.bx - p.x) / D, 5), 20, 80) };
      while (!valid(c) && c.be > 20) c.be -= 5;
      tryApply(c);
    });
    function update() {
      const A = { x: st.ax, y: Y }, B = { x: st.bx, y: Y }, C = apex(st), P = [A, B, C], Q = P.map(mir);
      const o = { ticks: [0, 0, 1], arcs: [1, 2, 0] };
      T1.set(P, o); T2.set(Q, o);
      setPt(hA, A); setPt(hB, B);
      setPt(hAl, { x: A.x + R * Math.cos(st.al * D), y: Y - R * Math.sin(st.al * D) });
      setPt(hBe, { x: B.x - R * Math.cos(st.be * D), y: Y - R * Math.sin(st.be * D) });
      const s = sides3(P), s2 = sides3(Q), aC = ang3(C, A, B), aC2 = ang3(Q[2], Q[0], Q[1]);
      api.emit('m2_', {
        base: `AB = ${f(s[2])} · A′B′ = ${f(s2[2])}`,
        angA: `∠A = ${f(st.al)}° · ∠A′ = ${f(ang3(Q[0], Q[1], Q[2]))}°`, angB: `∠B = ${f(st.be)}° · ∠B′ = ${f(ang3(Q[1], Q[2], Q[0]))}°`,
        sides: `BC = ${f(s[0])} · CA = ${f(s[1])} (B′C′ = ${f(s2[0])} · C′A′ = ${f(s2[1])})`,
        angC: `∠C = ${f(aC)}° · ∠C′ = ${f(aC2)}°`, res: L.res2 || ''
      }, { al: st.al, be: st.be, base: round2(s[2]), angC: round2(aC) });
    }
    stage.appendChild(resetBar(L, () => { st = { ...INIT }; update(); }));
    update();
  }

  /* ---------- របៀប ៣ — ត្រីកោណកែង អ.ម / អ.ជ (មុំកែងត្រង់ B ជានិច្ច) ---------- */
  function mountTc3(stage, api, L) {
    const B = { x: 40, y: 255 };
    let b = 4, c = 3, rule = 0;      // b = BC (ដេក), c = AB (ឈរ)
    const f = (v) => fm2(api, v);
    const svg = newSvg(stage, L.aria);
    midLine(svg);
    const T1 = triView(svg, ['A', 'B', 'C'], 'rgba(250,204,21,.30)'), T2 = triView(svg, ['A′', 'B′', 'C′'], 'rgba(37,99,235,.14)');
    const hA = makeHandle(svg, 'A'), hC = makeHandle(svg, 'C');
    hA.setAttribute('fill', GREEN); hC.setAttribute('fill', BLUE);
    attachDrag(svg, hA, (p) => { c = clamp(Math.round((B.y - p.y) / UN), 1, 9); update(); });
    attachDrag(svg, hC, (p) => { b = clamp(Math.round((p.x - B.x) / UN), 1, 7); update(); });
    function update() {
      const A = { x: B.x, y: B.y - c * UN }, C = { x: B.x + b * UN, y: B.y }, P = [A, B, C], Q = P.map(mir);
      const o = rule === 0 ? { ticks: [0, 2, 0], arcs: [0, 0, 1], right: 1 } : { ticks: [1, 2, 0], arcs: [0, 0, 0], right: 1 };
      T1.set(P, o); T2.set(Q, o);
      setPt(hA, A); setPt(hC, C);
      const h = hyp(b, c), aC = ang3(C, A, B), aC2 = ang3(Q[2], Q[0], Q[1]);
      api.emit('m3_', {
        rule: (L.rules3 || [])[rule] || '',
        hyp: `AC = ${f(h)} · A′C′ = ${f(dist(Q[0], Q[2]) / UN)}`, leg: `BC = ${f(b)} · B′C′ = ${f(dist(Q[1], Q[2]) / UN)}`,
        other: `AB = ${f(c)} · A′B′ = ${f(dist(Q[0], Q[1]) / UN)}`, acute: `∠C = ${f(aC)}° · ∠C′ = ${f(aC2)}°`,
        res: (L.res3 || [])[rule] || ''
      }, { rule, b, c, hyp: round2(h), angC: round2(aC) });
      cb.sync(rule);
    }
    const cb = choiceBar(L.rules3 || ['1', '2'], (i) => { rule = i; update(); });
    stage.appendChild(cb.bar);
    stage.appendChild(resetBar(L, () => { b = 4; c = 3; rule = 0; update(); }));
    update();
  }

  /* ---------- របៀប ៤ — ប៉ុនគ្នា ≅ ធៀប ដូចគ្នា ∼ ---------- */
  function mountTc4(stage, api, L) {
    const X0 = 30, X1 = 210, Y0 = 215, TX0 = 60, TX1 = 340, TY = 268, K0 = 1.25;
    const BASE = [{ x: 40, y: -100 }, { x: 0, y: 0 }, { x: 120, y: 0 }];     // A, B, C
    let k = K0;
    const f = (v) => fm2(api, v);
    const svg = newSvg(stage, L.aria);
    midLine(svg);
    line(svg, '#64748b', 4, { x1: TX0, y1: TY, x2: TX1, y2: TY });
    [0.5, 1, 1.5].forEach((v) => {
      const x = TX0 + (v - 0.5) * (TX1 - TX0);
      line(svg, '#475569', 2, { x1: x, y1: TY - 7, x2: x, y2: TY + 7 });
      const t = lbl(svg, f(v), { 'text-anchor': 'middle', 'font-size': 12 }); place(t, x, TY + 16);
    });
    const banner = valText(svg, '#1f2937', 17); banner.setAttribute('x', W / 2); banner.setAttribute('y', 26);
    const T1 = triView(svg, ['A', 'B', 'C'], 'rgba(250,204,21,.30)'), T2 = triView(svg, ['A′', 'B′', 'C′'], 'rgba(37,99,235,.14)');
    const kT = valText(svg, PURP, 13);
    const hK = makeHandle(svg, 'k'); hK.setAttribute('fill', PURP);
    attachDrag(svg, hK, (p) => { k = snapK(0.5 + (p.x - TX0) / (TX1 - TX0)); update(); });
    function update() {
      const P = BASE.map((r) => ({ x: X0 + r.x, y: Y0 + r.y })), Q = BASE.map((r) => ({ x: X1 + r.x * k, y: Y0 + r.y * k }));
      const same = k === 1, o = { ticks: same ? [1, 2, 3] : [0, 0, 0], arcs: [1, 1, 1] };
      T1.set(P, o); T2.set(Q, o);
      banner.textContent = `△ABC ${same ? '≅' : '∼'} △A′B′C′`; banner.setAttribute('fill', same ? GREEN : ORANGE);
      const hx = TX0 + (k - 0.5) * (TX1 - TX0);
      setPt(hK, { x: hx, y: TY }); kT.textContent = `k = ${f(k)}`; place(kT, hx, TY - 22);
      const s = sides3(P), s2 = sides3(Q), A = [ang3(P[0], P[1], P[2]), ang3(P[1], P[2], P[0]), ang3(P[2], P[0], P[1])], A2 = [ang3(Q[0], Q[1], Q[2]), ang3(Q[1], Q[2], Q[0]), ang3(Q[2], Q[0], Q[1])];
      api.emit('m4_', {
        k: f(k), rel: (L.rels || [])[same ? 0 : 1] || '',
        sides: `BC ${f(s[0])} → ${f(s2[0])} · CA ${f(s[1])} → ${f(s2[1])} · AB ${f(s[2])} → ${f(s2[2])}`,
        ang: `∠A = ∠A′ = ${f(A[0])}° · ∠B = ∠B′ = ${f(A[1])}° · ∠C = ∠C′ = ${f(A[2])}°`,
        area: f(k * k)
      }, { k, same, angEq: A.every((v, i) => Math.abs(v - A2[i]) < 1e-6), ratio: round2(s2[0] / s[0]) });
    }
    stage.appendChild(resetBar(L, () => { k = K0; update(); }));
    update();
  }

  Construct2D.register(ID2, withModes([mountTc1, mountTc2, mountTc3, mountTc4]));
  Object.assign(window.Grade8B1, { ang3, apexASA, snapK, snapN });

  /* ---------- ភាសាខ្មែរ ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [ID2]: 'ការប្រៀបធៀបត្រីកោណ៖ ជ.ជ.ជ ជ.ម.ជ ម.ជ.ម អ.ម អ.ជ និងភាពខុសគ្នារវាងប៉ុនគ្នា និងដូចគ្នា' },
    figToggle: {
      [ID2]: {
        modes: ['១. ជ.ជ.ជ និង ជ.ម.ជ', '២. ម.ជ.ម', '៣. ត្រីកោណកែង អ.ម / អ.ជ', '៤. ប៉ុនគ្នា ធៀប ដូចគ្នា'],
        rules1: ['ជ.ជ.ជ (៣ ជ្រុង)', 'ជ.ម.ជ (២ ជ្រុង និងមុំចន្លោះ)'],
        rules3: ['អ.ម (អ៊ីប៉ូតេនុស និងមុំស្រួច)', 'អ.ជ (អ៊ីប៉ូតេនុស និងជ្រុងមុំកែង)'],
        res1: ['ជ្រុងទាំង ៣ ប៉ុនគ្នា ⇒ ត្រីកោណប៉ុនគ្នា (ជ.ជ.ជ)', 'ជ្រុង ២ និងមុំចន្លោះប៉ុនគ្នា ⇒ ត្រីកោណប៉ុនគ្នា (ជ.ម.ជ)'],
        res2: 'មុំ ២ និងជ្រុងចន្លោះប៉ុនគ្នា ⇒ ត្រីកោណប៉ុនគ្នា (ម.ជ.ម)',
        res3: ['អ៊ីប៉ូតេនុស និងមុំស្រួច ១ ប៉ុនគ្នា ⇒ ត្រីកោណកែងប៉ុនគ្នា (អ.ម)', 'អ៊ីប៉ូតេនុស និងជ្រុងមុំកែង ១ ប៉ុនគ្នា ⇒ ត្រីកោណកែងប៉ុនគ្នា (អ.ជ)'],
        rels: ['ប៉ុនគ្នា ≅ (មុំប៉ុនគ្នា និងជ្រុងប៉ុនគ្នា)', 'ដូចគ្នា ∼ (មុំប៉ុនគ្នា តែជ្រុងសមាមាត្រគ្នា)']
      }
    },
    quiz: {
      [ID2]: { q: 'ត្រីកោណពីរមាន $AB = A^{\\prime}B^{\\prime}$, $AC = A^{\\prime}C^{\\prime}$ និង $\\angle A = \\angle A^{\\prime}$។ តើត្រីកោណទាំងពីរប៉ុនគ្នាតាមករណីណា?', options: ['ជ.ម.ជ', 'ជ.ជ.ជ', 'ម.ជ.ម'], answer: 0, explain: 'ជ្រុងពីរ និងមុំចន្លោះប៉ុនគ្នា ដូច្នេះប៉ុនគ្នាតាមករណី ជ.ម.ជ។ ករណី ជ.ជ.ជ ត្រូវការជ្រុងទាំងបី។' }
    }
  });
  GeoLab.registerLesson({
    id: ID2, section: '2d', category: 'triangles', grade: { from: 8, to: 8 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab ១ ជ្រើស ជ.ម.ជ ហើយទាញកំពូល $A, B, C$ ឱ្យ $\\angle A = 90^\\circ$' }, test: (r) => r.mode === 1 && r.rule === 1 && Math.abs(r.angA - 90) < 1 },
      { text: { km: 'ក្នុង Tab ២ ទាញចំណុចមុំពណ៌ទឹកក្រូច ឱ្យ $\\angle A = 60^\\circ$ និង $\\angle B = 60^\\circ$ ហើយអាន $\\angle C$' }, test: (r) => r.mode === 2 && r.al === 60 && r.be === 60 },
      { text: { km: 'ក្នុង Tab ៣ ជ្រើស អ.ជ ហើយទាញឱ្យ $BC = 3$ និង $AB = 4$ (អ៊ីប៉ូតេនុស $= 5$)' }, test: (r) => r.mode === 3 && r.rule === 1 && r.b === 3 && r.c === 4 },
      { text: { km: 'ក្នុង Tab ៤ ទាញ $k$ ទៅ $1$ ដើម្បីឱ្យត្រីកោណទាំងពីរប៉ុនគ្នា ($\\cong$)' }, test: (r) => r.mode === 4 && r.k === 1 && r.same }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាម Tab ដែលបានជ្រើស)',
        rows: [
          { key: 'm1_rule', label: 'ករណីដែលកំពុងប្រើ' }, { key: 'm1_a', label: 'ជ្រុង ១ (១ ឆូត)' }, { key: 'm1_b', label: 'ជ្រុង ២ (២ ឆូត)' }, { key: 'm1_c', label: 'ជ្រុង ៣ (៣ ឆូត)' },
          { key: 'm1_ang', label: 'មុំ $A$' }, { key: 'm1_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm2_base', label: 'ជ្រុងចន្លោះ $AB$' }, { key: 'm2_angA', label: 'មុំ $A$' }, { key: 'm2_angB', label: 'មុំ $B$' },
          { key: 'm2_angC', label: 'មុំ $C$ (ត្រូវគ្នាដោយឯកឯង)' }, { key: 'm2_sides', label: 'ជ្រុងដែលនៅសល់' }, { key: 'm2_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm3_rule', label: 'ករណីដែលកំពុងប្រើ' }, { key: 'm3_hyp', label: 'អ៊ីប៉ូតេនុស (២ ឆូត)' }, { key: 'm3_leg', label: 'ជ្រុង $BC$ (១ ឆូត)' },
          { key: 'm3_other', label: 'ជ្រុងមុំកែង $AB$' }, { key: 'm3_acute', label: 'មុំស្រួច $C$' }, { key: 'm3_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm4_k', label: 'មេគុណសមាមាត្រ $k$' }, { key: 'm4_rel', label: 'ទំនាក់ទំនង' }, { key: 'm4_sides', label: 'ជ្រុង (ដើម → ថ្មី)' },
          { key: 'm4_ang', label: 'មុំ' }, { key: 'm4_area', label: 'អត្រាក្រឡាផ្ទៃ $k^2$' }
        ]
      }
    },
    text: {
      km: {
        title: 'ការប្រៀបធៀបត្រីកោណ (មេរៀនទី ១៣)',
        intro: 'ត្រីកោណពីរប៉ុនគ្នា ($\\cong$) ពេលអាចដាក់ត្រួតគ្នាបានស្រួលបួល។ មេរៀននេះសិក្សាករណីប៉ុនគ្នា ជ.ជ.ជ, ជ.ម.ជ, ម.ជ.ម សម្រាប់ត្រីកោណទូទៅ អ.ម និង អ.ជ សម្រាប់ត្រីកោណកែង ហើយបែងចែកភាពប៉ុនគ្នា ($\\cong$) ពីភាពដូចគ្នា ($\\sim$)។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab ១៖ ជ្រើស ជ.ជ.ជ ឬ ជ.ម.ជ រួចទាញកំពូល $A, B, C$ ហើយមើល $\\triangle A^{\\prime}B^{\\prime}C^{\\prime}$ ប្រែតាម ដោយជ្រុងឆូតស្មើគ្នា និងធ្នូមុំស្មើគ្នា។',
          'Tab ២៖ ទាញចុង $A, B$ នៃបាត និងចំណុចមុំពណ៌ទឹកក្រូច ដើម្បីកំណត់មុំពីរ និងជ្រុងចន្លោះ (ម.ជ.ម)។',
          'Tab ៣៖ ជ្រើស អ.ម ឬ អ.ជ រួចទាញ $A$ និង $C$ ដោយមុំកែងត្រង់ $B$ នៅតែថេរ។',
          'Tab ៤៖ ទាញ $k$ ពី $0.5$ ដល់ $1.5$។ ត្រង់ $k = 1$ ត្រីកោណប៉ុនគ្នា ($\\cong$); បើ $k \\neq 1$ គ្រាន់តែដូចគ្នា ($\\sim$)។'
        ],
        property: 'ត្រីកោណប៉ុនគ្នាបើ ជ.ជ.ជ (ជ្រុងទាំងបី), ជ.ម.ជ (ជ្រុងពីរ និងមុំចន្លោះ) ឬ ម.ជ.ម (មុំពីរ និងជ្រុងចន្លោះ) ប៉ុនគ្នា។ ត្រីកោណកែងប៉ុនគ្នាបើ អ.ម ឬ អ.ជ។ ត្រីកោណដូចគ្នាមានមុំប៉ុនគ្នា តែជ្រុងសមាមាត្រតាម $k$។',
        facts: [
          ['ជ.ជ.ជ', '$AB = A^{\\prime}B^{\\prime},\\ BC = B^{\\prime}C^{\\prime},\\ CA = C^{\\prime}A^{\\prime}$'],
          ['ជ.ម.ជ', '$AB = A^{\\prime}B^{\\prime},\\ \\angle A = \\angle A^{\\prime},\\ AC = A^{\\prime}C^{\\prime}$'],
          ['ម.ជ.ម', '$\\angle A = \\angle A^{\\prime},\\ AB = A^{\\prime}B^{\\prime},\\ \\angle B = \\angle B^{\\prime}$'],
          ['ដូចគ្នា', '$\\triangle A^{\\prime}B^{\\prime}C^{\\prime} \\sim \\triangle ABC$ ដោយមេគុណ $k$; ប៉ុនគ្នា ពេល $k = 1$']
        ],
        summary: [
          'ជ.ជ.ជ៖ ជ្រុងទាំងបីប៉ុនគ្នា ⇒ ត្រីកោណប៉ុនគ្នា។',
          'ជ.ម.ជ៖ មុំត្រូវនៅចន្លោះជ្រុងទាំងពីរ ទើបប៉ុនគ្នា។',
          'ម.ជ.ម៖ ជ្រុងត្រូវនៅចន្លោះមុំទាំងពីរ ទើបប៉ុនគ្នា។',
          'ត្រីកោណកែង៖ អ.ម ឬ អ.ជ ។ ដូចគ្នា ($\\sim$) មិនមែនប៉ុនគ្នា ($\\cong$) ទេ លុះត្រាតែ $k = 1$។'
        ],
        realLife: 'ជាងសាងសង់ធ្វើប្រទាក់ដែកទ្រដំបូលឱ្យប៉ុនគ្នាទាំងអស់ ដោយវាស់តែជ្រុង ឬមុំមួយចំនួនប៉ុណ្ណោះ ហើយផែនទីតូចគឺជាត្រីកោណដូចគ្នានឹងដីពិត។'
      }
    }
  });
  /* ---------- English ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [ID2]: 'Triangle congruence: SSS, SAS, ASA, HA, HL and the difference between congruent and similar triangles' },
    figToggle: {
      [ID2]: {
        modes: ['1. SSS and SAS', '2. ASA', '3. Right triangles HA / HL', '4. Congruent vs similar'],
        rules1: ['SSS (3 sides)', 'SAS (2 sides and included angle)'],
        rules3: ['HA (hypotenuse and acute angle)', 'HL (hypotenuse and leg)'],
        res1: ['All 3 sides equal ⇒ triangles congruent (SSS)', '2 sides and the included angle equal ⇒ triangles congruent (SAS)'],
        res2: '2 angles and the included side equal ⇒ triangles congruent (ASA)',
        res3: ['Hypotenuse and one acute angle equal ⇒ right triangles congruent (HA)', 'Hypotenuse and one leg equal ⇒ right triangles congruent (HL)'],
        rels: ['Congruent ≅ (equal angles and equal sides)', 'Similar ∼ (equal angles but proportional sides)']
      }
    },
    quiz: {
      [ID2]: { q: 'Two triangles have $AB = A^{\\prime}B^{\\prime}$, $AC = A^{\\prime}C^{\\prime}$ and $\\angle A = \\angle A^{\\prime}$. By which criterion are they congruent?', options: ['SAS', 'SSS', 'ASA'], answer: 0, explain: 'Two sides and the included angle are equal, so the triangles are congruent by SAS. SSS needs all three sides.' }
    }
  });
  GeoLab.extendLesson('en', ID2, {
    challenges: [
      'In Tab 1 choose SAS and drag the vertices $A, B, C$ so that $\\angle A = 90^\\circ$',
      'In Tab 2 drag the orange angle points so that $\\angle A = 60^\\circ$ and $\\angle B = 60^\\circ$, then read $\\angle C$',
      'In Tab 3 choose HL and drag so that $BC = 3$ and $AB = 4$ (hypotenuse $= 5$)',
      'In Tab 4 drag $k$ to $1$ so that the two triangles become congruent ($\\cong$)'
    ],
    live: {
      heading: 'Values change as you drag', hint: 'Drag the coloured points on the figure and watch the values below update instantly (the rows change with the selected tab)',
      rows: [
        { key: 'm1_rule', label: 'Criterion in use' }, { key: 'm1_a', label: 'Side 1 (1 tick)' }, { key: 'm1_b', label: 'Side 2 (2 ticks)' }, { key: 'm1_c', label: 'Side 3 (3 ticks)' },
        { key: 'm1_ang', label: 'Angle $A$' }, { key: 'm1_res', label: 'Conclusion' },
        { key: 'm2_base', label: 'Included side $AB$' }, { key: 'm2_angA', label: 'Angle $A$' }, { key: 'm2_angB', label: 'Angle $B$' },
        { key: 'm2_angC', label: 'Angle $C$ (follows automatically)' }, { key: 'm2_sides', label: 'Remaining sides' }, { key: 'm2_res', label: 'Conclusion' },
        { key: 'm3_rule', label: 'Criterion in use' }, { key: 'm3_hyp', label: 'Hypotenuse (2 ticks)' }, { key: 'm3_leg', label: 'Side $BC$ (1 tick)' },
        { key: 'm3_other', label: 'Other leg $AB$' }, { key: 'm3_acute', label: 'Acute angle $C$' }, { key: 'm3_res', label: 'Conclusion' },
        { key: 'm4_k', label: 'Scale factor $k$' }, { key: 'm4_rel', label: 'Relationship' }, { key: 'm4_sides', label: 'Sides (original → new)' },
        { key: 'm4_ang', label: 'Angles' }, { key: 'm4_area', label: 'Area ratio $k^2$' }
      ]
    },
    text: {
      title: 'Triangle congruence (Lesson 13)',
      intro: 'Two triangles are congruent ($\\cong$) when one fits exactly on top of the other. This lesson studies the criteria SSS, SAS and ASA for general triangles, HA and HL for right triangles, and the difference between congruent ($\\cong$) and similar ($\\sim$) triangles.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: choose SSS or SAS, drag the vertices $A, B, C$ and watch $\\triangle A^{\\prime}B^{\\prime}C^{\\prime}$ follow, with equal side ticks and equal angle arcs.',
        'Tab 2: drag the base ends $A, B$ and the orange angle points to set two angles and the included side (ASA).',
        'Tab 3: choose HA or HL and drag $A$ and $C$; the right angle at $B$ always stays.',
        'Tab 4: drag $k$ from $0.5$ to $1.5$. At $k = 1$ the triangles are congruent ($\\cong$); if $k \\neq 1$ they are only similar ($\\sim$).'
      ],
      property: 'Triangles are congruent if SSS (three sides), SAS (two sides and the included angle) or ASA (two angles and the included side) are equal. Right triangles are congruent by HA or HL. Similar triangles have equal angles but sides in the ratio $k$.',
      facts: [
        ['SSS', '$AB = A^{\\prime}B^{\\prime},\\ BC = B^{\\prime}C^{\\prime},\\ CA = C^{\\prime}A^{\\prime}$'],
        ['SAS', '$AB = A^{\\prime}B^{\\prime},\\ \\angle A = \\angle A^{\\prime},\\ AC = A^{\\prime}C^{\\prime}$'],
        ['ASA', '$\\angle A = \\angle A^{\\prime},\\ AB = A^{\\prime}B^{\\prime},\\ \\angle B = \\angle B^{\\prime}$'],
        ['Similar', '$\\triangle A^{\\prime}B^{\\prime}C^{\\prime} \\sim \\triangle ABC$ with factor $k$; congruent when $k = 1$']
      ],
      summary: [
        'SSS: all three sides equal ⇒ congruent triangles.',
        'SAS: the angle must lie between the two equal sides.',
        'ASA: the side must lie between the two equal angles.',
        'Right triangles: HA or HL. Similar ($\\sim$) is not congruent ($\\cong$) unless $k = 1$.'
      ],
      realLife: 'Builders make identical roof trusses by measuring only a few sides or angles, and a small map is a triangle similar to the real land.'
    }
  });
})();
