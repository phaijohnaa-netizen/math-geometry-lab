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
})();
