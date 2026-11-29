/* មេរៀនថ្នាក់ទី ៨ — Batch 1  (មេរៀនទី ១២–១៨៖ pythagoras-g8, triangle-congruence-g8, quadrilaterals-g8, polygon-area-g8, transformations-g8, pyramid-g8, triangular-prism-g8)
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
  /* pythagoras-g8: ប្រើលេខសកល 0–9 ជានិច្ច (ទាំង KM និង EN) */
  const fm2 = (api, v) => t2(v);
  const fmK = (api, v) => (api.fmt ? api.fmt(t2(v)) : t2(v));   // មេរៀនផ្សេងៗ: លេខខ្មែរក្នុង KM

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

  /* ---------- Perigal's Dissection (មុខងារសុទ្ធ — គណនាពីកូអរដោនេពិត) ----------
     ការ៉េជ្រុងកែងធំជាង (p = max(b, c)) ត្រូវកាត់ដោយបន្ទាត់ ២ កែងគ្នាកាត់ផ្ចិត (មួយស្របអ៊ីប៉ូតេនុស AC, មួយកែងនឹង AC)
     ជា ៤ បំណែក។ បំណែកនីមួយៗ រំកិលត្រង់ៗ (គ្មានបង្វិល) ទៅជ្រុងមួយនៃការ៉េអ៊ីប៉ូតេនុស; ការ៉េតូចជាង រំកិលទៅកណ្តាល។ */
  const cleanPoly = (pts) => pts.filter((q, i) => { const r = pts[(i + 1) % pts.length]; return Math.hypot(q.x - r.x, q.y - r.y) > 1e-9; });
  function clipHalf(pts, O, nx, ny) {             // រក្សាផ្នែក (P − O)·(nx, ny) ≥ 0  (Sutherland–Hodgman)
    const f = (q) => (q.x - O.x) * nx + (q.y - O.y) * ny, out = [];
    pts.forEach((q, i) => {
      const r = pts[(i + 1) % pts.length], fq = f(q), fr = f(r);
      if (fq >= 0) out.push(q);
      if ((fq > 0 && fr < 0) || (fq < 0 && fr > 0)) { const k = fq / (fq - fr); out.push({ x: q.x + (r.x - q.x) * k, y: q.y + (r.y - q.y) * k }); }
    });
    return cleanPoly(out);
  }
  /** @returns {{big:string, O:Object, pieces:Array, small:Object, cuts:Array, center:Object, aS:number}} */
  function perigal(b, c, S, B) {
    const A = { x: B.x, y: B.y - c * S }, C = { x: B.x + b * S, y: B.y };
    const aS = hyp(b, c) * S, u = { x: (C.x - A.x) / aS, y: (C.y - A.y) / aS }, n = { x: c / hyp(b, c), y: -b / hyp(b, c) };
    const sqBp = [B, C, { x: C.x, y: C.y + b * S }, { x: B.x, y: B.y + b * S }];
    const sqCp = [A, B, { x: B.x - c * S, y: B.y }, { x: B.x - c * S, y: A.y }];
    const bigIsB = b >= c;
    const bigPts = bigIsB ? sqBp : sqCp, smallPts = bigIsB ? sqCp : sqBp, p = Math.max(b, c), q = Math.min(b, c);
    const mid = (pts) => ({ x: (pts[0].x + pts[2].x) / 2, y: (pts[0].y + pts[2].y) / 2 });
    const O = mid(bigPts), Os = mid(smallPts), h = (p * S) / 2;
    const at = (s, t) => ({ x: A.x + u.x * s + n.x * t, y: A.y + u.y * s + n.y * t });
    const pieces = [];
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sy]) => {
      const pts = clipHalf(clipHalf(bigPts, O, u.x * sx, u.y * sx), O, n.x * sy, n.y * sy);
      const T = at(sx > 0 ? 0 : aS, sy > 0 ? 0 : aS);             // ជ្រុងនៃការ៉េ a² ដែលបំណែកនេះត្រូវទៅ
      pieces.push({ pts, dx: T.x - O.x, dy: T.y - O.y });
    });
    const Tc = at(aS / 2, aS / 2);
    const cut = (d) => { const r = h / Math.max(Math.abs(d.x), Math.abs(d.y)); return [{ x: O.x - d.x * r, y: O.y - d.y * r }, { x: O.x + d.x * r, y: O.y + d.y * r }]; };
    return { big: bigIsB ? 'b' : 'c', p, q, O, pieces, small: { pts: smallPts, dx: Tc.x - Os.x, dy: Tc.y - Os.y }, cuts: [cut(u), cut(n)], center: Tc, aS };
  }
  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

  /* =====================================================================
     របៀប ១ — ទ្រឹស្តីបទពីតាគ័រ  a² = b² + c²  (កែងត្រង់ B; a = AC អ៊ីប៉ូតេនុស, b = BC, c = AB)
     ===================================================================== */
  function mountPy1(stage, api, L) {
    /* S=16, MAXL=6: ប្រអប់ព័ទ្ធជុំវិញ ((b+2c)S × (c+2b)S) ធំបំផុត 288×288 នៅចំកណ្តាល viewBox 400×300 ជានិច្ច */
    const S = 16, B = { x: 152, y: 198 }, MAXL = 6;
    let b = 3, c = 4;
    const svg = newSvg(stage, L.aria);
    const sqB = poly(svg, 'rgba(37,99,235,.18)', BLUE), sqC = poly(svg, 'rgba(22,163,74,.18)', GREEN), sqA = poly(svg, 'rgba(220,38,38,.16)', RED);
    const tri = poly(svg, 'rgba(250,204,21,.40)', '#1f2937', 3);
    const rt = poly(svg, 'none', '#1f2937', 1.8);
    const tB = valText(svg, BLUE), tC = valText(svg, GREEN), tA = valText(svg, RED);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C');
    const sa = lbl(svg, 'a', { fill: RED, 'font-weight': 700 }), sb = lbl(svg, 'b', { fill: BLUE, 'font-weight': 700 }), sc = lbl(svg, 'c', { fill: GREEN, 'font-weight': 700 });
    /* ធាតុចលនា Perigal (លាក់ពេលមិនលេង) */
    const anim = { pieces: [0, 1, 2, 3].map(() => poly(svg, 'none', BLUE, 1.8)), small: poly(svg, 'none', GREEN, 1.8), cuts: [0, 1].map(() => line(svg, '#111827', 2, { 'stroke-dasharray': '6 4' })), ok: valText(svg, '#15803d', 14) };
    const animEls = anim.pieces.concat([anim.small], anim.cuts, [anim.ok]);
    animEls.forEach((n) => vis(n, false));
    const hA = makeHandle(svg, 'A'), hC = makeHandle(svg, 'C');
    hA.setAttribute('fill', GREEN); hC.setAttribute('fill', BLUE);
    let state = 'idle', raf = 0, t0 = 0;                               // idle | run | done
    const DUR = 4300;

    function syncBtn() {
      animBtn.textContent = state === 'run' ? (L.animStop || '⏹ Stop animation') : state === 'done' ? (L.animReplay || '↺ Replay') : (L.animPlay || '▶ Animate Proof');
      animBtn.setAttribute('aria-pressed', String(state === 'run'));
      animBtn.dataset.state = state;
    }
    /** ការ៉េលូតពីជ្រុងត្រីកោណ: pts[0],pts[1] = ជ្រុងមូលដ្ឋាន; pts[3] ភ្ជាប់ pts[0]; pts[2] ភ្ជាប់ pts[1]; g ∈ [0,1] */
    const grow = (pts, g) => [pts[0], pts[1], { x: pts[1].x + (pts[2].x - pts[1].x) * g, y: pts[1].y + (pts[2].y - pts[1].y) * g }, { x: pts[0].x + (pts[3].x - pts[0].x) * g, y: pts[0].y + (pts[3].y - pts[0].y) * g }];
    /** គូរបណ្តោះអាសន្ន ត្រង់ progress t ∈ [0,1]
        ជំហាន ១ (0–30%) ការ៉េ b² → c² → a² លូតម្តងមួយៗ · ២ (30–50%) បន្ទាត់កាត់ ២ កែងគ្នា
        ជំហាន ៣ (50–90%) រំកិលបំណែកទាំង ៤ + ការ៉េតូច ចូលក្នុង a² · ៤ (90–100%) សញ្ញា "c² + b² = a² ✓" */
    function renderAnim(t) {
      const M = perigal(b, c, S, B), bigCol = M.big === 'b' ? BLUE : GREEN, smallCol = M.big === 'b' ? GREEN : BLUE;
      const A = { x: B.x, y: B.y - c * S }, C = { x: B.x + b * S, y: B.y };
      const aS = hyp(b, c) * S, n = { x: (c * S) / aS, y: -(b * S) / aS };
      const gB = ease(clamp(t / 0.1, 0, 1)), gC = ease(clamp((t - 0.1) / 0.1, 0, 1)), gA = ease(clamp((t - 0.2) / 0.1, 0, 1));
      const p2 = clamp((t - 0.3) / 0.2, 0, 1), e = ease(clamp((t - 0.5) / 0.4, 0, 1)), p4 = clamp((t - 0.9) / 0.1, 0, 1);
      const split = t >= 0.3;                                           // ចាប់ពីជំហាន ២ ការ៉េជ្រុងកែង → បំណែក
      [tB, tC, tA].forEach((n2) => vis(n2, false));
      setPoly(sqB, grow([B, C, { x: C.x, y: C.y + b * S }, { x: B.x, y: B.y + b * S }], gB)); vis(sqB, !split && gB > 0);
      setPoly(sqC, grow([B, A, { x: A.x - c * S, y: A.y }, { x: B.x - c * S, y: B.y }], gC)); vis(sqC, !split && gC > 0);
      setPoly(sqA, grow([A, C, { x: C.x + n.x * aS, y: C.y + n.y * aS }, { x: A.x + n.x * aS, y: A.y + n.y * aS }], gA)); vis(sqA, gA > 0);
      const mv = (n2, pc, col, fill) => {
        setPoly(n2, pc.pts.map((q) => ({ x: q.x + pc.dx * e, y: q.y + pc.dy * e })));
        n2.setAttribute('stroke', col); n2.setAttribute('fill', fill); vis(n2, split);
      };
      const fills = ['rgba(37,99,235,.22)', 'rgba(37,99,235,.36)', 'rgba(37,99,235,.28)', 'rgba(37,99,235,.42)'];
      const gfills = ['rgba(22,163,74,.22)', 'rgba(22,163,74,.36)', 'rgba(22,163,74,.28)', 'rgba(22,163,74,.42)'];
      M.pieces.forEach((pc, i) => mv(anim.pieces[i], pc, bigCol, (M.big === 'b' ? fills : gfills)[i]));
      mv(anim.small, M.small, smallCol, M.big === 'b' ? 'rgba(22,163,74,.30)' : 'rgba(37,99,235,.30)');
      M.cuts.forEach((cu, i) => {                                       // បន្ទាត់កាត់លូតពីផ្ចិតចេញ
        const O = M.O;
        setLine(anim.cuts[i], { x: O.x + (cu[0].x - O.x) * p2, y: O.y + (cu[0].y - O.y) * p2 }, { x: O.x + (cu[1].x - O.x) * p2, y: O.y + (cu[1].y - O.y) * p2 });
        anim.cuts[i].style.opacity = String(1 - ease(clamp((t - 0.5) / 0.1, 0, 1)));
        vis(anim.cuts[i], split);
      });
      anim.ok.textContent = 'c² + b² = a² ✓';
      place(anim.ok, M.center.x, M.center.y);
      anim.ok.style.opacity = String(p4); vis(anim.ok, p4 > 0);
    }
    function stopAnim() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0; state = 'idle';
      animEls.forEach((n) => vis(n, false));
      [sqB, sqC, sqA, tB, tC, tA].forEach((n) => vis(n, true));
      update();
      syncBtn();
    }
    function startAnim() {
      if (raf) cancelAnimationFrame(raf);
      state = 'run'; t0 = 0; syncBtn(); renderAnim(0);
      const step = (now) => {
        if (state !== 'run') return;
        if (!t0) t0 = now;
        const t = clamp((now - t0) / DUR, 0, 1);
        renderAnim(t);
        if (t >= 1) { state = 'done'; raf = 0; syncBtn(); } else raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
    const animBtn = mkBtn('', () => { if (state === 'run') stopAnim(); else startAnim(); });
    animBtn.className = 'btn-anim';
    /** hook សម្រាប់តេស្ត (headless Chrome មិនរត់ rAF ជាប់ៗ): លោតទៅ progress t ដោយផ្ទាល់ */
    animBtn.seek = (t) => {
      if (state !== 'run' && state !== 'done') return;
      if (raf) cancelAnimationFrame(raf);
      raf = 0; renderAnim(clamp(t, 0, 1));
      state = t >= 1 ? 'done' : 'run'; syncBtn();
    };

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
      place(sa, (A.x + C.x) / 2 + n.x * 16, (A.y + C.y) / 2 + n.y * 16);       // កណ្តាល AC ចេញក្រៅតាមកែង — ឆ្ងាយពី c
      setPt(hA, A); setPt(hC, C);
      const s1 = fm2(api, b * b), s2 = fm2(api, c * c), s3 = fm2(api, a2);
      api.emit('m1_', {
        b: fm2(api, b), c: fm2(api, c), a: fm2(api, a),
        b2: s1, c2: s2, a2: s3,
        eq: `b² + c² = ${s1} + ${s2} = ${s3} = a²`
      }, { b, c, a2, sum: b * b + c * c });
    }
    attachDrag(svg, hA, (p) => { stopAnim(); c = clamp(Math.round((B.y - p.y) / S), 1, MAXL); update(); });
    attachDrag(svg, hC, (p) => { stopAnim(); b = clamp(Math.round((p.x - B.x) / S), 1, MAXL); update(); });
    stage.appendChild(resetBar(L, () => { stopAnim(); b = 3; c = 4; update(); }, [animBtn]));
    syncBtn();
    update();
    return () => { if (raf) cancelAnimationFrame(raf); raf = 0; state = 'idle'; };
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
  window.Grade8B1 = { perigal, hyp, leg, classifyTri, isTriple, sqrtStr, TRIPLES };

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
        animPlay: '▶ ស្រាយបញ្ជាក់ដោយចលនា', animStop: '⏹ បិទចលនា', animReplay: '↺ មើលម្តងទៀត',
        notes: ['ចំនួនពីតាគ័របឋម', 'ចំនួនពីតាគ័របឋម', 'ពហុគុណ 2 × (3, 4, 5)', 'ចំនួនពីតាគ័របឋម']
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
        animPlay: '▶ Animate Proof', animStop: '⏹ Stop animation', animReplay: '↺ Replay',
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
    const f = (v) => fmK(api, v);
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
    const f = (v) => fmK(api, v);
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
    const f = (v) => fmK(api, v);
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
    const f = (v) => fmK(api, v);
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

  /* =====================================================================
     មេរៀនទី ១៤៖ ចតុកោណ (quadrilaterals-g8) — ៤ របៀប:
       ១) ប្រលេឡូក្រាម  ២) ចតុកោណកែង / ចតុកោណស្មើ  ៣) ការេ  ៤) ចតុកោណព្នាយ / សមបាត
     រាល់លក្ខណៈត្រូវបានគណនាពីចំណុចពិត (មិនមែនសរសេរថេរ) ហើយរូបនៅក្នុង viewBox ជានិច្ច
     ===================================================================== */
  const ID3 = 'quadrilaterals-g8';
  const OC = { x: 200, y: 150 };
  const mid = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
  /** ចំណុចកូអរដោនេប៉ូលពី O (មុំគណិតវិទ្យា — y ចុះក្រោម) */
  const polar = (O, r, deg) => ({ x: O.x + r * Math.cos(deg * D), y: O.y - r * Math.sin(deg * D) });
  /** ចំណុចប្រសព្វ PQ និង RS (បើស្របគ្នា → ចំណុចកណ្តាល PQ — គ្មាន NaN) */
  const inter = (P, Q, R, S) => {
    const d = (Q.x - P.x) * (S.y - R.y) - (Q.y - P.y) * (S.x - R.x);
    if (Math.abs(d) < 1e-9) return mid(P, Q);
    const t = ((R.x - P.x) * (S.y - R.y) - (R.y - P.y) * (S.x - R.x)) / d;
    return { x: P.x + t * (Q.x - P.x), y: P.y + t * (Q.y - P.y) };
  };
  /** មុំក្នុងត្រង់កំពូល i នៃចតុកោណ (ដឺក្រេ) */
  const angQ = (P, i) => ang3(P[i], P[(i + 1) % 4], P[(i + 3) % 4]);
  const modDeg = (x) => ((x % 360) + 360) % 360;
  /** សញ្ញាព្រួញស្រប n (1–2) លើជ្រុង PQ */
  function setArrows(set, P, Q, n) {
    const dx = Q.x - P.x, dy = Q.y - P.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, mx = (P.x + Q.x) / 2, my = (P.y + Q.y) / 2;
    set.forEach((c, i) => {
      vis(c, i < n);
      if (i < n) {
        const o = (i - (n - 1) / 2) * 8 + 4, tx = mx + ux * o, ty = my + uy * o;
        c.setAttribute('points', `${tx - ux * 7 - uy * 5},${ty - uy * 7 + ux * 5} ${tx},${ty} ${tx - ux * 7 + uy * 5},${ty - uy * 7 - ux * 5}`);
      }
    });
  }
  /** ចតុកោណ ABCD + សញ្ញាគ្រប់ប្រភេទ (ព្រួញស្រប, ឆូតជ្រុង, ធ្នូមុំ, មុំកែង, អង្កត់ទ្រូង, ចំណុច O) */
  function quadView(svg, names) {
    const pg = poly(svg, 'rgba(250,204,21,.30)', '#1f2937', 3);
    const dg = [0, 1].map(() => line(svg, '#64748b', 1.8, { 'stroke-dasharray': '5 4' }));
    const arrows = [0, 1, 2, 3].map(() => [0, 1].map(() => el('polyline', { fill: 'none', stroke: BLUE, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg)));
    const mk3 = () => [0, 1, 2].map(() => line(svg, '#1f2937', 2));
    const ticks = [0, 1, 2, 3].map(mk3), hticks = [0, 1, 2, 3].map(mk3), dticks = [0, 1].map(mk3);
    const arcCol = [GREEN, PURP, GREEN, PURP];
    const arcs = [0, 1, 2, 3].map((i) => [0, 1].map(() => el('path', { fill: 'none', stroke: arcCol[i], 'stroke-width': 2.4 }, svg)));
    const bis = [0, 1, 2, 3].map(() => el('path', { fill: 'none', stroke: RED, 'stroke-width': 2.4 }, svg));
    const rights = [0, 1, 2, 3].map(() => poly(svg, 'none', '#1f2937', 1.8));
    const oRt = poly(svg, 'none', '#1f2937', 1.8);
    const oDot = el('circle', { r: 3.5, fill: '#1f2937' }, svg);
    const oLab = lbl(svg, 'O', { 'font-weight': 700 });
    const labs = names.map((n) => lbl(svg, n, { 'font-weight': 700 }));
    return {
      set(P, o) {
        o = o || {};
        setPoly(pg, P);
        const G = { x: (P[0].x + P[1].x + P[2].x + P[3].x) / 4, y: (P[0].y + P[1].y + P[2].y + P[3].y) / 4 };
        dg.forEach((d, i) => { vis(d, !!o.diag); if (o.diag) setLine(d, P[i], P[i + 2]); });
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4, V = P[i], U = P[j], X = P[(i + 3) % 4];
          // ជ្រុង 0,1 ទិសទៅមុខ; ជ្រុង 2,3 ត្រឡប់ ដើម្បីឱ្យព្រួញស្របទិសតែមួយ (AB↔DC, BC↔AD)
          const fwd = i < 2;
          setArrows(arrows[i], fwd ? V : U, fwd ? U : V, (o.arrows || [])[i] || 0);
          setTicks(ticks[i], V, U, (o.ticks || [])[i] || 0);
          const na = (o.arcs || [])[i] || 0;
          arcs[i].forEach((a, k) => { vis(a, k < na); if (k < na) a.setAttribute('d', arcD(V, U, X, 18 + k * 5)); });
          const r = (o.rights || [])[i];
          vis(rights[i], !!r);
          if (r) {
            const lu = dist(V, U) || 1, lx = dist(V, X) || 1;
            rights[i].setAttribute('points', rightMark(V, { x: (U.x - V.x) / lu, y: (U.y - V.y) / lu }, { x: (X.x - V.x) / lx, y: (X.y - V.y) / lx }, 11));
          }
          const gl = Math.hypot(V.x - G.x, V.y - G.y) || 1;
          place(labs[i], V.x + ((V.x - G.x) / gl) * 16, V.y + ((V.y - G.y) / gl) * 16);
        }
        const O = o.showO ? inter(P[0], P[2], P[1], P[3]) : G;
        for (let i = 0; i < 4; i++) {
          const n = o.showO ? (o.hticks || [])[i] || 0 : 0;
          setTicks(hticks[i], P[i], O, n);
        }
        dticks.forEach((t, i) => setTicks(t, P[i], P[i + 2], (o.dticks || [])[i] || 0));
        vis(oDot, !!o.showO); vis(oLab, !!o.showO);
        if (o.showO) { setPt(oDot, O); place(oLab, O.x + 12, O.y - 14); }
        vis(oRt, !!(o.showO && o.oRight));
        if (o.showO && o.oRight) {
          const l0 = dist(O, P[0]) || 1, l1 = dist(O, P[1]) || 1;
          oRt.setAttribute('points', rightMark(O, { x: (P[0].x - O.x) / l0, y: (P[0].y - O.y) / l0 }, { x: (P[1].x - O.x) / l1, y: (P[1].y - O.y) / l1 }, 10));
        }
        const b = !!(o.showO && o.bis);
        bis.forEach((a, i) => {
          vis(a, b);
          if (b) { const V = i < 2 ? 0 : 2, W2 = i % 2 === 0 ? V + 1 : (V + 3) % 4; a.setAttribute('d', arcD(P[V], P[W2], O, 28)); }
        });
        return O;
      }
    };
  }

  /* ---------- របៀប ១ — ប្រលេឡូក្រាម (អូស A, B; AD = BC = E ថេរ) ---------- */
  function mountQd1(stage, api, L) {
    const E = { x: 40, y: -100 }, INIT = { A: { x: 60, y: 230 }, B: { x: 200, y: 230 } };
    let A = { ...INIT.A }, B = { ...INIT.B };
    const f = (v) => fmK(api, v);
    const svg = newSvg(stage, L.aria);
    const V = quadView(svg, ['A', 'B', 'C', 'D']);
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B');
    hA.setAttribute('fill', RED); hB.setAttribute('fill', BLUE);
    const fix = () => {
      A = { x: clamp(A.x, 20, 150), y: clamp(A.y, 130, 230) };
      B = { x: clamp(B.x, A.x + 60, 340), y: clamp(B.y, Math.max(130, A.y - 40), Math.min(270, A.y + 40)) };
    };
    attachDrag(svg, hA, (p) => { A = { x: snapN(p.x, 10), y: snapN(p.y, 10) }; fix(); update(); });
    attachDrag(svg, hB, (p) => { B = { x: snapN(p.x, 10), y: snapN(p.y, 10) }; fix(); update(); });
    function update() {
      const C = { x: B.x + E.x, y: B.y + E.y }, Dd = { x: A.x + E.x, y: A.y + E.y }, P = [A, B, C, Dd];
      const O = V.set(P, { arrows: [2, 1, 2, 1], arcs: [1, 2, 1, 2], diag: true, showO: true, hticks: [1, 2, 1, 2] });
      setPt(hA, A); setPt(hB, B);
      const a = [0, 1, 2, 3].map((i) => angQ(P, i)), ao = dist(A, O) / UN, co = dist(C, O) / UN, bo = dist(B, O) / UN, dO = dist(Dd, O) / UN;
      api.emit('m1_', {
        par: 'AD ∥ BC · AB ∥ DC',
        opp: `∠A = ∠C = ${f(a[0])}° · ∠B = ∠D = ${f(a[1])}°`,
        adj: `∠A + ∠B = ${f(a[0] + a[1])}° · ∠B + ∠C = ${f(a[1] + a[2])}°`,
        diag: `AO = CO = ${f(ao)} · BO = DO = ${f(bo)}`, res: L.res1 || ''
      }, { angA: round2(a[0]), angB: round2(a[1]), angC: round2(a[2]), angD: round2(a[3]), ao: round2(ao), co: round2(co), bo: round2(bo), dO: round2(dO), sumAB: round2(a[0] + a[1]) });
    }
    stage.appendChild(resetBar(L, () => { A = { ...INIT.A }; B = { ...INIT.B }; update(); }));
    update();
  }

  /* ---------- របៀប ២ — ចតុកោណកែង / ចតុកោណស្មើ (កណ្តាល O ថេរ) ---------- */
  function mountQd2(stage, api, L) {
    const INIT = { p: 100, th: 35, phi: 70, q: 60 };
    let st = { ...INIT }, kind = 0;
    const f = (v) => fmK(api, v);
    const svg = newSvg(stage, L.aria);
    const V = quadView(svg, ['A', 'B', 'C', 'D']);
    const hC = makeHandle(svg, 'C'), hB = makeHandle(svg, 'B');
    hC.setAttribute('fill', BLUE); hB.setAttribute('fill', ORANGE);
    const rel = (p) => ({ dx: p.x - OC.x, dy: OC.y - p.y });
    attachDrag(svg, hC, (p) => { const r = rel(p); st.p = clamp(snapN(Math.hypot(r.dx, r.dy), 10), 30, 120); st.th = snapN(Math.atan2(r.dy, r.dx) / D, 5); update(); });
    attachDrag(svg, hB, (p) => {
      const r = rel(p);
      if (kind === 0) {
        let phi = modDeg(st.th - Math.atan2(r.dy, r.dx) / D); if (phi > 180) phi = 360 - phi;
        st.phi = clamp(snapN(phi, 5), 30, 150);
      } else {
        const a = (st.th - 90) * D;
        st.q = clamp(snapN(Math.abs(r.dx * Math.cos(a) + r.dy * Math.sin(a)), 10), 20, 100);
      }
      update();
    });
    function update() {
      const C = polar(OC, st.p, st.th), A = polar(OC, st.p, st.th + 180);
      const B = kind === 0 ? polar(OC, st.p, st.th - st.phi) : polar(OC, st.q, st.th - 90);
      const Dd = { x: 2 * OC.x - B.x, y: 2 * OC.y - B.y }, P = [A, B, C, Dd];
      const o = kind === 0
        ? { ticks: [1, 2, 1, 2], rights: [1, 1, 1, 1], diag: true, showO: true, hticks: [1, 1, 1, 1] }
        : { ticks: [1, 1, 1, 1], diag: true, showO: true, hticks: [1, 2, 1, 2], oRight: true, bis: true };
      V.set(P, o);
      setPt(hC, C); setPt(hB, B);
      const a = [0, 1, 2, 3].map((i) => angQ(P, i)), ac = dist(A, C) / UN, bd = dist(B, Dd) / UN;
      const sd = [dist(A, B), dist(B, C), dist(C, Dd), dist(Dd, A)].map((v) => v / UN);
      const aoB = ang3(OC, A, B), h1 = ang3(A, B, OC), h2 = ang3(A, Dd, OC);
      api.emit('m2_', {
        kind: (L.kinds2 || [])[kind] || '',
        sides: kind === 0 ? `AB = DC = ${f(sd[0])} · AD = BC = ${f(sd[1])}` : `AB = BC = CD = DA = ${f(sd[0])}`,
        angles: `∠A = ${f(a[0])}° · ∠B = ${f(a[1])}° · ∠C = ${f(a[2])}° · ∠D = ${f(a[3])}°`,
        diag: kind === 0 ? `AC = BD = ${f(ac)}` : `AC = ${f(ac)} · BD = ${f(bd)} · ∠AOB = ${f(aoB)}°`,
        extra: kind === 0 ? `AO = BO = CO = DO = ${f(ac / 2)}` : `∠BAC = ${f(h1)}° · ∠DAC = ${f(h2)}°`,
        res: (L.res2 || [])[kind] || ''
      }, { kind, p: round2(st.p / UN), q: kind === 1 ? round2(st.q / UN) : null, ac: round2(ac), bd: round2(bd), side: round2(sd[0]), angA: round2(a[0]), aoB: round2(aoB), h1: round2(h1), h2: round2(h2) });
      cb.sync(kind);
    }
    const cb = choiceBar(L.kinds2 || ['1', '2'], (i) => { kind = i; update(); });
    stage.appendChild(cb.bar);
    stage.appendChild(resetBar(L, () => { st = { ...INIT }; kind = 0; update(); }));
    update();
  }

  /* ---------- របៀប ៣ — ការេ (ចតុកោណកែង + ចតុកោណស្មើ) ---------- */
  function mountQd3(stage, api, L) {
    const INIT = { p: 70, th: 45 };
    let st = { ...INIT };
    const f = (v) => fmK(api, v);
    const svg = newSvg(stage, L.aria);
    const V = quadView(svg, ['A', 'B', 'C', 'D']);
    const badge = valText(svg, GREEN, 14); badge.setAttribute('x', W / 2); badge.setAttribute('y', 292);
    const hC = makeHandle(svg, 'C'); hC.setAttribute('fill', BLUE);
    attachDrag(svg, hC, (p) => {
      const dx = p.x - OC.x, dy = OC.y - p.y;
      st.p = clamp(snapN(Math.hypot(dx, dy), 10), 30, 110); st.th = snapN(Math.atan2(dy, dx) / D, 5); update();
    });
    function update() {
      const C = polar(OC, st.p, st.th), A = polar(OC, st.p, st.th + 180), B = polar(OC, st.p, st.th - 90), Dd = polar(OC, st.p, st.th + 90), P = [A, B, C, Dd];
      V.set(P, { ticks: [1, 1, 1, 1], rights: [1, 1, 1, 1], diag: true, showO: true, hticks: [1, 1, 1, 1], oRight: true });
      setPt(hC, C);
      badge.textContent = L.sqBadge || '';
      const a = [0, 1, 2, 3].map((i) => angQ(P, i)), ac = dist(A, C) / UN, bd = dist(B, Dd) / UN, s = dist(A, B) / UN, aoB = ang3(OC, A, B);
      api.emit('m3_', {
        sides: `AB = BC = CD = DA = ${f(s)}`,
        angles: `∠A = ${f(a[0])}° · ∠B = ${f(a[1])}° · ∠C = ${f(a[2])}° · ∠D = ${f(a[3])}°`,
        diag: `AC = BD = ${f(ac)} · AO = BO = CO = DO = ${f(ac / 2)}`,
        perp: `AC ⊥ BD · ∠AOB = ${f(aoB)}°`, res: L.res3 || ''
      }, { diag: round2(ac), diag2: round2(bd), side: round2(s), angA: round2(a[0]), aoB: round2(aoB) });
    }
    stage.appendChild(resetBar(L, () => { st = { ...INIT }; update(); }));
    update();
  }

  /* ---------- របៀប ៤ — ចតុកោណព្នាយ / ព្នាយសមបាត (AB ∥ DC; a = AB, b = DC) ---------- */
  function mountQd4(stage, api, L) {
    const Y = 255, DX = 30, INIT = { a: 100, b: 240, h: 140, s: 30 };
    let st = { ...INIT }, kind = 0;
    const f = (v) => fmK(api, v);
    const svg = newSvg(stage, L.aria);
    const hLine = line(svg, GREEN, 1.8, { 'stroke-dasharray': '5 4' });
    const V = quadView(svg, ['A', 'B', 'C', 'D']);
    const tA = lbl(svg, 'a', { fill: RED, 'font-weight': 700 }), tB = lbl(svg, 'b', { fill: BLUE, 'font-weight': 700 }), tH = lbl(svg, 'h', { fill: GREEN, 'font-weight': 700 });
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hC = makeHandle(svg, 'C');
    hA.setAttribute('fill', RED); hB.setAttribute('fill', RED); hC.setAttribute('fill', BLUE);
    const fix = () => {
      st.h = clamp(st.h, 50, 200); st.b = clamp(st.b, 60, 340); st.a = clamp(st.a, 20, st.b - 20);
      st.s = clamp(st.s, -10, 350 - st.a);
    };
    const pts = () => {
      if (kind === 1) return { A: { x: 200 - st.a / 2, y: Y - st.h }, B: { x: 200 + st.a / 2, y: Y - st.h }, C: { x: 200 + st.b / 2, y: Y }, D: { x: 200 - st.b / 2, y: Y } };
      return { A: { x: DX + st.s, y: Y - st.h }, B: { x: DX + st.s + st.a, y: Y - st.h }, C: { x: DX + st.b, y: Y }, D: { x: DX, y: Y } };
    };
    attachDrag(svg, hA, (p) => {
      st.h = snapN(Y - p.y, 10);
      if (kind === 1) st.a = snapN(2 * (200 - p.x), 20);
      else { const bx = DX + st.s + st.a; st.a = bx - snapN(p.x, 10); st.s = snapN(p.x, 10) - DX; }
      fix(); update();
    });
    attachDrag(svg, hB, (p) => {
      st.h = snapN(Y - p.y, 10);
      if (kind === 1) st.a = snapN(2 * (p.x - 200), 20);
      else st.a = snapN(p.x, 10) - DX - st.s;
      fix(); update();
    });
    attachDrag(svg, hC, (p) => { st.b = kind === 1 ? snapN(2 * (p.x - 200), 20) : snapN(p.x, 10) - DX; fix(); update(); });
    function update() {
      fix();
      const Q = pts(), P = [Q.A, Q.B, Q.C, Q.D];
      const iso = kind === 1;
      V.set(P, iso
        ? { arrows: [1, 0, 1, 0], ticks: [0, 1, 0, 1], arcs: [2, 2, 1, 1], diag: true, dticks: [2, 2] }
        : { arrows: [1, 0, 1, 0], arcs: [1, 2, 2, 1], diag: true });
      setPt(hA, Q.A); setPt(hB, Q.B); setPt(hC, Q.C);
      setLine(hLine, Q.A, { x: Q.A.x, y: Y });
      place(tA, (Q.A.x + Q.B.x) / 2, Q.A.y - 22); place(tB, (Q.D.x + Q.C.x) / 2, Y + 18); place(tH, Q.A.x + 12, Y - st.h / 2);
      const a = [0, 1, 2, 3].map((i) => angQ(P, i)), ac = dist(Q.A, Q.C) / UN, bd = dist(Q.B, Q.D) / UN;
      api.emit('m4_', {
        kind: (L.kinds4 || [])[kind] || '',
        bases: `AB ∥ DC · a = ${f(st.a / UN)} · b = ${f(st.b / UN)} · h = ${f(st.h / UN)}`,
        sum: `∠A + ∠D = ${f(a[0] + a[3])}° · ∠B + ∠C = ${f(a[1] + a[2])}°`,
        base: `∠D = ${f(a[3])}° · ∠C = ${f(a[2])}°`,
        diag: `AC = ${f(ac)} · BD = ${f(bd)}`, res: (L.res4 || [])[kind] || ''
      }, { kind, a: round2(st.a / UN), b: round2(st.b / UN), h: round2(st.h / UN), sumAD: round2(a[0] + a[3]), sumBC: round2(a[1] + a[2]), angC: round2(a[2]), angD: round2(a[3]), ac: round2(ac), bd: round2(bd) });
      cb.sync(kind);
    }
    const cb = choiceBar(L.kinds4 || ['1', '2'], (i) => { kind = i; update(); });
    stage.appendChild(cb.bar);
    stage.appendChild(resetBar(L, () => { st = { ...INIT }; kind = 0; update(); }));
    update();
  }

  Construct2D.register(ID3, withModes([mountQd1, mountQd2, mountQd3, mountQd4]));
  Object.assign(window.Grade8B1, { polar, inter, angQ });

  /* ---------- ភាសាខ្មែរ ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [ID3]: 'ចតុកោណ៖ ប្រលេឡូក្រាម ចតុកោណកែង ចតុកោណស្មើ ការេ និងចតុកោណព្នាយ' },
    figToggle: {
      [ID3]: {
        modes: ['១. ប្រលេឡូក្រាម', '២. ចតុកោណកែង និង ចតុកោណស្មើ', '៣. ការេ', '៤. ចតុកោណព្នាយ'],
        kinds2: ['ចតុកោណកែង', 'ចតុកោណស្មើ'],
        kinds4: ['ចតុកោណព្នាយទូទៅ', 'ចតុកោណព្នាយសមបាត'],
        sqBadge: 'ចតុកោណកែង ✓ · ចតុកោណស្មើ ✓',
        res1: 'ជ្រុងឈមស្របគ្នា មុំឈមប៉ុនគ្នា មុំជាប់គ្នាបូកបាន 180° និងអង្កត់ទ្រូងពុះគ្នាត្រង់ O',
        res2: ['មុំកែងទាំង ៤ និងអង្កត់ទ្រូងប៉ុនគ្នា AC = BD', 'ជ្រុងទាំង ៤ ប៉ុនគ្នា អង្កត់ទ្រូងកែងគ្នា AC ⊥ BD និងពុះមុំ'],
        res3: 'ការេមានទាំងលក្ខណៈចតុកោណកែង និងចតុកោណស្មើ៖ ជ្រុង ៤ ប៉ុនគ្នា មុំកែង ៤ អង្កត់ទ្រូងប៉ុនគ្នា និងកែងគ្នា',
        res4: ['មានតែបាត AB ស្រប DC ប៉ុណ្ណោះ ហើយ ∠A + ∠D = 180°', 'ជ្រុងឆៀងប៉ុនគ្នា មុំបាតប៉ុនគ្នា និងអង្កត់ទ្រូងប៉ុនគ្នា AC = BD']
      }
    },
    quiz: {
      [ID3]: { q: 'ចតុកោណមួយមានអង្កត់ទ្រូងពុះគ្នា និងកែងគ្នា ប៉ុន្តែអង្កត់ទ្រូងមិនប៉ុនគ្នា។ តើវាជាអ្វី?', options: ['ចតុកោណស្មើ', 'ចតុកោណកែង', 'ការេ'], answer: 0, explain: 'អង្កត់ទ្រូងពុះគ្នា ⇒ ប្រលេឡូក្រាម; កែងគ្នា ⇒ ចតុកោណស្មើ។ ការេត្រូវការអង្កត់ទ្រូងប៉ុនគ្នាផង។' }
    }
  });
  GeoLab.registerLesson({
    id: ID3, section: '2d', category: 'polygons', grade: { from: 8, to: 8 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab ១ ទាញកំពូល $A, B$ ឱ្យ $\\angle A = 90^\\circ$ (ប្រលេឡូក្រាមក្លាយជាចតុកោណកែង)' }, test: (r) => r.mode === 1 && Math.abs(r.angA - 90) < 0.5 },
      { text: { km: 'ក្នុង Tab ២ ជ្រើសចតុកោណស្មើ ហើយទាញឱ្យអង្កត់ទ្រូង $AC = BD$ (ក្លាយជាការេ)' }, test: (r) => r.mode === 2 && r.kind === 1 && r.p === r.q },
      { text: { km: 'ក្នុង Tab ៣ ទាញចំណុច $C$ ឱ្យអង្កត់ទ្រូង $AC = 8$ ហើយអានជ្រុងការេ' }, test: (r) => r.mode === 3 && r.diag === 8 },
      { text: { km: 'ក្នុង Tab ៤ ជ្រើសចតុកោណព្នាយសមបាត ហើយទាញឱ្យ $a = 4$ និង $b = 8$' }, test: (r) => r.mode === 4 && r.kind === 1 && r.a === 4 && r.b === 8 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាម Tab ដែលបានជ្រើស)',
        rows: [
          { key: 'm1_par', label: 'ជ្រុងស្រប' }, { key: 'm1_opp', label: 'មុំឈម' }, { key: 'm1_adj', label: 'មុំជាប់គ្នា' },
          { key: 'm1_diag', label: 'អង្កត់ទ្រូងពុះគ្នាត្រង់ $O$' }, { key: 'm1_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm2_kind', label: 'ប្រភេទ' }, { key: 'm2_sides', label: 'ជ្រុង' }, { key: 'm2_angles', label: 'មុំ' },
          { key: 'm2_diag', label: 'អង្កត់ទ្រូង' }, { key: 'm2_extra', label: 'កំណត់សម្គាល់' }, { key: 'm2_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm3_sides', label: 'ជ្រុង' }, { key: 'm3_angles', label: 'មុំ' }, { key: 'm3_diag', label: 'អង្កត់ទ្រូង' },
          { key: 'm3_perp', label: 'អង្កត់ទ្រូងកែងគ្នា' }, { key: 'm3_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm4_kind', label: 'ប្រភេទ' }, { key: 'm4_bases', label: 'បាត និងកម្ពស់' }, { key: 'm4_sum', label: 'មុំជាប់គ្នាលើជ្រុងឆៀង' },
          { key: 'm4_base', label: 'មុំបាតធំ' }, { key: 'm4_diag', label: 'អង្កត់ទ្រូង' }, { key: 'm4_res', label: 'សេចក្តីសន្និដ្ឋាន' }
        ]
      }
    },
    text: {
      km: {
        title: 'ចតុកោណ (មេរៀនទី ១៤)',
        intro: 'មេរៀននេះសិក្សាលក្ខណៈនៃចតុកោណពិសេស៖ ប្រលេឡូក្រាម, ចតុកោណកែង, ចតុកោណស្មើ, ការេ និងចតុកោណព្នាយ។ ទាញកំពូលរួចសង្កេតលក្ខណៈដែលនៅតែពិតជានិច្ច។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab ១៖ ទាញ $A, B$ ហើយមើលព្រួញ $AD \\parallel BC$, $AB \\parallel DC$ មុំឈម $\\angle A = \\angle C$, $\\angle A + \\angle B = 180^\\circ$ និង $AO = CO$, $BO = DO$។',
          'Tab ២៖ ជ្រើសចតុកោណកែង (មុំកែង ៤, $AC = BD$) ឬចតុកោណស្មើ (ជ្រុង ៤ ប៉ុនគ្នា, $AC \\perp BD$) រួចទាញចំណុច $C$ និង $B$។',
          'Tab ៣៖ ទាញ $C$ ដើម្បីប្តូរទំហំការេ ហើយសង្កេតថាការេមានលក្ខណៈទាំងចតុកោណកែង និងចតុកោណស្មើ។',
          'Tab ៤៖ ជ្រើសចតុកោណព្នាយទូទៅ ឬសមបាត រួចទាញ $A, B, C$ ដើម្បីប្តូរ $a$, $b$ និងកម្ពស់ $h$។'
        ],
        property: 'ប្រលេឡូក្រាម៖ ជ្រុងឈមស្របគ្នា មុំឈមប៉ុនគ្នា មុំជាប់គ្នាបូកបាន $180^\\circ$ អង្កត់ទ្រូងពុះគ្នា។ ចតុកោណកែង៖ មុំកែង ៤ និង $AC = BD$។ ចតុកោណស្មើ៖ ជ្រុង ៤ ប៉ុនគ្នា និង $AC \\perp BD$។ ការេ៖ ទាំងពីរ។ ចតុកោណព្នាយ៖ $AB \\parallel DC$ ហើយ $\\angle A + \\angle D = 180^\\circ$។',
        facts: [
          ['ប្រលេឡូក្រាម', '$AB \\parallel DC,\\ AD \\parallel BC,\\ \\angle A = \\angle C,\\ AO = CO,\\ BO = DO$'],
          ['ចតុកោណកែង', '$\\angle A = \\angle B = \\angle C = \\angle D = 90^\\circ,\\ AC = BD$'],
          ['ចតុកោណស្មើ', '$AB = BC = CD = DA,\\ AC \\perp BD$'],
          ['ការេ', 'ទាំងចតុកោណកែង និងចតុកោណស្មើ៖ $AB = BC = CD = DA,\\ AC = BD,\\ AC \\perp BD$'],
          ['ចតុកោណព្នាយ', '$AB \\parallel DC,\\ \\angle A + \\angle D = 180^\\circ$; សមបាត៖ $\\angle D = \\angle C,\\ AC = BD$']
        ],
        summary: [
          'ប្រលេឡូក្រាម៖ អង្កត់ទ្រូងពុះគ្នាត្រង់ $O$ ហើយមុំឈមប៉ុនគ្នា។',
          'ចតុកោណកែងមានអង្កត់ទ្រូងប៉ុនគ្នា; ចតុកោណស្មើមានអង្កត់ទ្រូងកែងគ្នា។',
          'ការេ = ចតុកោណកែង + ចតុកោណស្មើ ($AB = BC$ និង $\\angle A = 90^\\circ$)។',
          'ចតុកោណព្នាយសមបាតមានមុំបាតប៉ុនគ្នា និង $AC = BD$។'
        ],
        realLife: 'ទ្វារ បង្អួច និងអេក្រង់ជាចតុកោណកែង ក្រឡាឥដ្ឋជាការេ ហើយទ្វារដែកបត់ជាប្រលេឡូក្រាមដែលប្តូរទ្រង់ទ្រាយបាន។'
      }
    }
  });
  /* ---------- English ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [ID3]: 'Quadrilaterals: parallelogram, rectangle, rhombus, square and trapezoid' },
    figToggle: {
      [ID3]: {
        modes: ['1. Parallelogram', '2. Rectangle and rhombus', '3. Square', '4. Trapezoid'],
        kinds2: ['Rectangle', 'Rhombus'],
        kinds4: ['General trapezoid', 'Isosceles trapezoid'],
        sqBadge: 'Rectangle ✓ · Rhombus ✓',
        res1: 'Opposite sides are parallel, opposite angles are equal, adjacent angles add up to 180° and the diagonals bisect each other at O',
        res2: ['4 right angles and equal diagonals AC = BD', '4 equal sides, perpendicular diagonals AC ⊥ BD that bisect the angles'],
        res3: 'A square is both a rectangle and a rhombus: 4 equal sides, 4 right angles, equal and perpendicular diagonals',
        res4: ['Only the bases AB and DC are parallel, and ∠A + ∠D = 180°', 'Equal legs, equal base angles and equal diagonals AC = BD']
      }
    },
    quiz: {
      [ID3]: { q: 'A quadrilateral has diagonals that bisect each other and are perpendicular, but the diagonals are not equal. What is it?', options: ['Rhombus', 'Rectangle', 'Square'], answer: 0, explain: 'Diagonals that bisect each other ⇒ parallelogram; perpendicular ⇒ rhombus. A square would also need equal diagonals.' }
    }
  });
  GeoLab.extendLesson('en', ID3, {
    challenges: [
      'In Tab 1 drag the vertices $A, B$ so that $\\angle A = 90^\\circ$ (the parallelogram becomes a rectangle)',
      'In Tab 2 choose the rhombus and drag so that the diagonals $AC = BD$ (it becomes a square)',
      'In Tab 3 drag point $C$ so that the diagonal $AC = 8$, then read the side of the square',
      'In Tab 4 choose the isosceles trapezoid and drag so that $a = 4$ and $b = 8$'
    ],
    live: {
      heading: 'Values change as you drag', hint: 'Drag the coloured points on the figure and watch the values below update instantly (the rows change with the selected tab)',
      rows: [
        { key: 'm1_par', label: 'Parallel sides' }, { key: 'm1_opp', label: 'Opposite angles' }, { key: 'm1_adj', label: 'Adjacent angles' },
        { key: 'm1_diag', label: 'Diagonals bisect at $O$' }, { key: 'm1_res', label: 'Conclusion' },
        { key: 'm2_kind', label: 'Type' }, { key: 'm2_sides', label: 'Sides' }, { key: 'm2_angles', label: 'Angles' },
        { key: 'm2_diag', label: 'Diagonals' }, { key: 'm2_extra', label: 'Note' }, { key: 'm2_res', label: 'Conclusion' },
        { key: 'm3_sides', label: 'Sides' }, { key: 'm3_angles', label: 'Angles' }, { key: 'm3_diag', label: 'Diagonals' },
        { key: 'm3_perp', label: 'Perpendicular diagonals' }, { key: 'm3_res', label: 'Conclusion' },
        { key: 'm4_kind', label: 'Type' }, { key: 'm4_bases', label: 'Bases and height' }, { key: 'm4_sum', label: 'Angles on each leg' },
        { key: 'm4_base', label: 'Angles at the long base' }, { key: 'm4_diag', label: 'Diagonals' }, { key: 'm4_res', label: 'Conclusion' }
      ]
    },
    text: {
      title: 'Quadrilaterals (Lesson 14)',
      intro: 'This lesson studies the properties of special quadrilaterals: the parallelogram, rectangle, rhombus, square and trapezoid. Drag the vertices and watch the properties that always stay true.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: drag $A, B$ and watch the arrows $AD \\parallel BC$, $AB \\parallel DC$, opposite angles $\\angle A = \\angle C$, $\\angle A + \\angle B = 180^\\circ$ and $AO = CO$, $BO = DO$.',
        'Tab 2: choose the rectangle (4 right angles, $AC = BD$) or the rhombus (4 equal sides, $AC \\perp BD$), then drag points $C$ and $B$.',
        'Tab 3: drag $C$ to resize the square and notice it has the properties of both a rectangle and a rhombus.',
        'Tab 4: choose the general or isosceles trapezoid and drag $A, B, C$ to change $a$, $b$ and the height $h$.'
      ],
      property: 'Parallelogram: opposite sides parallel, opposite angles equal, adjacent angles add up to $180^\\circ$, diagonals bisect each other. Rectangle: 4 right angles and $AC = BD$. Rhombus: 4 equal sides and $AC \\perp BD$. Square: both. Trapezoid: $AB \\parallel DC$ and $\\angle A + \\angle D = 180^\\circ$.',
      facts: [
        ['Parallelogram', '$AB \\parallel DC,\\ AD \\parallel BC,\\ \\angle A = \\angle C,\\ AO = CO,\\ BO = DO$'],
        ['Rectangle', '$\\angle A = \\angle B = \\angle C = \\angle D = 90^\\circ,\\ AC = BD$'],
        ['Rhombus', '$AB = BC = CD = DA,\\ AC \\perp BD$'],
        ['Square', 'Both a rectangle and a rhombus: $AB = BC = CD = DA,\\ AC = BD,\\ AC \\perp BD$'],
        ['Trapezoid', '$AB \\parallel DC,\\ \\angle A + \\angle D = 180^\\circ$; isosceles: $\\angle D = \\angle C,\\ AC = BD$']
      ],
      summary: [
        'Parallelogram: the diagonals bisect each other at $O$ and opposite angles are equal.',
        'A rectangle has equal diagonals; a rhombus has perpendicular diagonals.',
        'Square = rectangle + rhombus ($AB = BC$ and $\\angle A = 90^\\circ$).',
        'An isosceles trapezoid has equal base angles and $AC = BD$.'
      ],
      realLife: 'Doors, windows and screens are rectangles, floor tiles are squares, and a folding gate is a parallelogram whose shape can change.'
    }
  });

  /* =====================================================================
     មេរៀនទី ១៥៖ ផ្ទៃក្រឡាពហុកោណ (polygon-area-g8) — ៤ របៀប (មានចលនាកាត់ផ្គុំគ្រប់ Tab):
       ១) ប្រលេឡូក្រាម S = b × h   ២) ត្រីកោណ S = ½ × b × h
       ៣) ចតុកោណព្នាយ S = ½ × (a + b) × h   ៤) ចតុកោណស្មើ S = ½ × d₁ × d₂
     ប្រវែង/ផ្ទៃក្រឡាទាំងអស់គណនាពីកូអរដោនេពិត (shoelace) · លេខ 0–9 ជានិច្ច · រូបនៅក្នុង viewBox ជានិច្ច
     ===================================================================== */
  const ID4 = 'polygon-area-g8';
  const SA = 28;                                                    // 1 ឯកតា = 28px
  const shoelace = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + (p.x * q.y - q.x * p.y); }, 0)) / 2;
  const areaPara = (b, h) => b * h;
  const areaTri = (b, h) => (b * h) / 2;
  const areaTrap = (a, b, h) => ((a + b) * h) / 2;
  const areaRhomb = (d1, d2) => (d1 * d2) / 2;
  const rotP = (P, M, th) => { const c = Math.cos(th), s = Math.sin(th), dx = P.x - M.x, dy = P.y - M.y; return { x: M.x + dx * c - dy * s, y: M.y + dx * s + dy * c }; };
  const inBox = (p, m) => p.x >= m && p.x <= W - m && p.y >= m && p.y <= HT - m;
  /** ទិសបង្វិល ±1 ដែលផ្លូវធ្នូ (បង្វិល 180° ជុំវិញ M) នៅក្នុង viewBox ច្រើនជាង (dx = ការរំកិលដេក) */
  function pickSign(pts, M, dx) {
    const bad = (sg) => { let n = 0; for (let k = 0; k <= 24; k++) pts.forEach((p) => { const q = rotP(p, M, (sg * Math.PI * k) / 24); if (!inBox({ x: q.x + dx, y: q.y }, 4)) n++; }); return n; };
    const a = bad(1), b = bad(-1);
    return { sg: a <= b ? 1 : -1, bad: Math.min(a, b) };
  }
  /** ទិសបង្វិល ±1 និងការរំកិល (dx, dy) ដែលដាក់រូបទាំងមូល (រូបឋិត + រូបបង្រួម + ផ្លូវបង្វិល) ចំកណ្តាលប្រអប់ [4, W−4] × [38, H−4]
      (ទី 38 ខាងលើទុកសម្រាប់អត្ថបទសន្និដ្ឋាន) — over > 0 ប្រសិនបើរូបធំជាងប្រអប់ */
  function swept(S, U, groups) {
    let best = null;
    [1, -1].forEach((sg) => {
      const all = S.concat(U);
      groups.forEach((r) => { for (let k = 0; k <= 24; k++) r.pts.forEach((p) => all.push(rotP(p, r.M, (sg * Math.PI * k) / 24))); });
      const xs = all.map((p) => p.x), ys = all.map((p) => p.y);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const c = { sg, over: Math.max(0, x1 - x0 - (W - 8), y1 - y0 - (HT - 42)), dx: W / 2 - (x0 + x1) / 2, dy: (38 + HT - 4) / 2 - (y0 + y1) / 2, h: y1 - y0 };
      if (!best || c.over < best.over || (c.over === best.over && c.h < best.h)) best = c;
    });
    return best;
  }

  /* ---------- Tab 1: ប្រលេឡូក្រាម D(60,240) — b = DC, s = ទំនោរ, h ---------- */
  const P1Y = 240;
  const fixPa1 = (st) => { st.b = clamp(st.b, 3, 8); st.s = clamp(st.s, 0, Math.min(st.b, 11 - st.b)); st.h = clamp(st.h, 2, 6); };
  function layPa1(st) {
    const Dp = { x: 60, y: P1Y }, C = { x: 60 + st.b * SA, y: P1Y }, A = { x: 60 + st.s * SA, y: P1Y - st.h * SA };
    const B = { x: A.x + st.b * SA, y: A.y }, F = { x: A.x, y: P1Y }, Fb = { x: B.x, y: P1Y };
    return { D: Dp, C, B, A, F, Fb, S: [Dp, C, B, A], dx: 0, dy: 0 };
  }
  /* ---------- Tab 2: ត្រីកោណ B(80,250) C = B + b, A = (p, h) ---------- */
  const S2 = 30, P2Y = 250;
  const fixPa2 = (st) => {
    st.b = clamp(st.b, 3, 8); st.p = clamp(st.p, -2, Math.min(10, 11 - st.b)); st.h = clamp(st.h, 2, 5);
    while (layPa2(st).rotBad && st.h > 2) st.h--;                  // ធានាថាចលនាបង្វិលនៅក្នុង viewBox ជានិច្ច
    while (layPa2(st).rotBad && (st.p < 0 || st.p > st.b)) st.p += st.p < 0 ? 1 : -1;
    while (layPa2(st).rotBad && st.b > 3) st.b--;
  };
  function layPa2(st) {
    const B = { x: 80, y: P2Y }, C = { x: 80 + st.b * S2, y: P2Y }, A = { x: 80 + st.p * S2, y: P2Y - st.h * S2 };
    const B2 = { x: A.x + C.x - B.x, y: A.y + C.y - B.y }, F = { x: A.x, y: P2Y }, M = mid(A, C);
    const U = [B, C, B2, A], sw = swept([B, C, A, F], U, [{ pts: [A, B, C], M }]);
    return { B, C, A, B2, F, M, S: [B, C, A, F], U, dx: sw.dx, dy: sw.dy, sg: sw.sg, rotBad: sw.over > 0 ? 1 : 0 };
  }
  /* ---------- Tab 3: ចតុកោណព្នាយ D(102,250) — a = AB (លើ), b = DC (ក្រោម), s = ទំនោរ ---------- */
  const P3Y = 250, P3X = 102;
  const fixPa3 = (st) => {
    st.b = clamp(st.b, 3, 9); st.a = clamp(st.a, 1, Math.min(st.b - 1, 12 - st.b));
    st.s = clamp(st.s, 0, Math.min(st.b - st.a, 12 - st.a - st.b)); st.h = clamp(st.h, 2, 6);
    while (layPa3(st).rotBad && st.h > 2) st.h--;                  // ធានាថាចលនាបង្វិលនៅក្នុង viewBox ជានិច្ច
    while (layPa3(st).rotBad && st.s > 0) st.s--;
    while (layPa3(st).rotBad && st.a > 1) st.a--;
  };
  function layPa3(st) {
    const Dp = { x: P3X, y: P3Y }, C = { x: P3X + st.b * SA, y: P3Y }, A = { x: P3X + st.s * SA, y: P3Y - st.h * SA };
    const B = { x: A.x + st.a * SA, y: A.y }, F = { x: A.x, y: P3Y }, M = mid(B, C);
    const A2 = { x: B.x + C.x - A.x, y: B.y + C.y - A.y }, D2 = { x: B.x + C.x - Dp.x, y: B.y + C.y - Dp.y };
    const U = [Dp, A2, D2, A], sw = swept([Dp, C, B, A], U, [{ pts: [A, B, C, Dp], M }]);
    return { D: Dp, C, B, A, F, A2, D2, M, S: [Dp, C, B, A], U, dx: sw.dx, dy: sw.dy, sg: sw.sg, rotBad: sw.over > 0 ? 1 : 0 };
  }
  /* ---------- Tab 4: ចតុកោណស្មើ O(200,150) — d₁ = AC (ដេក), d₂ = BD (បញ្ឈរ) ---------- */
  const O4 = { x: 200, y: 150 };
  const fixPa4 = (st) => { st.d1 = clamp(st.d1, 3, 10); st.d2 = clamp(st.d2, 2, 8); };
  function layPa4(st) {
    const hx = (st.d1 * SA) / 2, hy = (st.d2 * SA) / 2;
    const A = { x: O4.x - hx, y: O4.y }, B = { x: O4.x, y: O4.y - hy }, C = { x: O4.x + hx, y: O4.y }, Dp = { x: O4.x, y: O4.y + hy };
    const T = [{ x: A.x, y: B.y }, { x: C.x, y: B.y }, { x: C.x, y: Dp.y }, { x: A.x, y: Dp.y }];
    const sides = [[A, B], [B, C], [C, Dp], [Dp, A]];
    const rots = sides.map((sd, i) => { const M = mid(sd[0], sd[1]), pts = [sd[0], sd[1], T[i]]; const ps = pickSign(pts, M, 0); return { pts, M, sg: ps.sg, bad: ps.bad }; });
    return { A, B, C, D: Dp, O: O4, T, S: [A, B, C, Dp].concat(T), rots, dx: 0, dy: 0, rotBad: rots.reduce((s, r) => s + r.bad, 0) };
  }
  const PA = [
    { fix: fixPa1, lay: layPa1, init: { b: 7, h: 5, s: 3 } }, { fix: fixPa2, lay: layPa2, init: { b: 7, p: 3, h: 4 } },
    { fix: fixPa3, lay: layPa3, init: { a: 3, b: 7, h: 5, s: 1 } }, { fix: fixPa4, lay: layPa4, init: { d1: 10, d2: 7 } }
  ];
  /** ចំនួនចំណុចក្រៅ viewBox (រូបឋិត + រូបបង្រួម + ផ្លូវបង្វិល) — សម្រាប់តេស្ត */
  function paBad(tab, st0) {
    const st = { ...st0 }; PA[tab].fix(st);
    const Ly = PA[tab].lay(st);
    return Ly.S.filter((p) => !inBox(p, 2)).length + (Ly.rotBad || 0);
  }

  /** ប៊ូតុងចលនា + ម៉ាស៊ីន rAF (seek សម្រាប់តេស្ត) */
  function makeAnimator(L, render, restore) {
    let state = 'idle', raf = 0, t0 = 0;
    const DUR = 6000;
    const btn = mkBtn('', () => (state === 'run' ? stop() : start()));
    btn.className = 'btn-anim';
    const sync = () => {
      btn.textContent = state === 'run' ? (L.animStop || '⏹ Stop animation') : state === 'done' ? (L.animReplay || '↺ Replay') : (L.animPlay || '▶ Animate Proof');
      btn.setAttribute('aria-pressed', String(state === 'run'));
      btn.dataset.state = state;
    };
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; state = 'idle'; restore(); sync(); }
    function start() {
      if (raf) cancelAnimationFrame(raf);
      state = 'run'; t0 = 0; sync(); render(0);
      const step = (now) => {
        if (state !== 'run') return;
        if (!t0) t0 = now;
        const t = clamp((now - t0) / DUR, 0, 1);
        render(t);
        if (t >= 1) { state = 'done'; raf = 0; sync(); } else raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
    btn.seek = (t) => {
      if (state !== 'run' && state !== 'done') return;
      if (raf) cancelAnimationFrame(raf);
      raf = 0; render(clamp(t, 0, 1));
      state = t >= 1 ? 'done' : 'run'; sync();
    };
    sync();
    return { btn, stop, kill() { if (raf) cancelAnimationFrame(raf); raf = 0; state = 'idle'; } };
  }
  const dashed = (n) => { n.setAttribute('stroke-dasharray', '7 4'); return n; };
  const dotAt = (svg, col) => el('circle', { r: 4.5, fill: col, stroke: '#fff', 'stroke-width': 1.5 }, svg);
  const rightAt = (F, dir) => `${F.x},${F.y - 9} ${F.x + 9 * dir},${F.y - 9} ${F.x + 9 * dir},${F.y}`;

  /* ---------- របៀប ១ — ប្រលេឡូក្រាម ---------- */
  function mountPa1(stage, api, L) {
    let st = { ...PA[0].init };
    const f = (v) => fm2(api, v);
    const svg = newSvg(stage, L.aria);
    const para = poly(svg, 'rgba(250,204,21,.40)', '#1f2937', 3);
    const rect = dashed(poly(svg, 'rgba(22,163,74,.14)', GREEN, 2.5));
    const tri = poly(svg, 'rgba(234,88,12,.42)', ORANGE, 3);
    const hl = line(svg, GREEN, 2.2, { 'stroke-dasharray': '6 4' });
    const rm = poly(svg, 'none', '#1f2937', 1.6);
    const tB = valText(svg, BLUE, 14), tH = valText(svg, GREEN, 14), info = valText(svg, RED, 14), ok = valText(svg, '#15803d', 15);
    const vl = ['A', 'B', 'C', 'D'].map((k) => lbl(svg, k));
    const hA = makeHandle(svg, 'A'), hC = makeHandle(svg, 'C');
    hA.setAttribute('fill', GREEN); hC.setAttribute('fill', BLUE);
    const statics = [tB, tH, info, rm].concat(vl), animEls = [rect, tri, ok];
    attachDrag(svg, hA, (p) => { an.stop(); st.s = Math.round((p.x - 60) / SA); st.h = Math.round((P1Y - p.y) / SA); fixPa1(st); update(); });
    attachDrag(svg, hC, (p) => { an.stop(); st.b = Math.round((p.x - 60) / SA); fixPa1(st); update(); });

    function renderAnim(t) {
      const P = layPa1(st), pc = ease(clamp(t / 0.2, 0, 1)), cut = t >= 0.2, mv = ease(clamp((t - 0.3) / 0.5, 0, 1)), ro = clamp((t - 0.8) / 0.1, 0, 1), p4 = clamp((t - 0.9) / 0.1, 0, 1);
      statics.forEach((n) => vis(n, false)); [hA, hC].forEach((n) => vis(n, false));
      setLine(hl, P.A, { x: P.A.x, y: P.A.y + (P.F.y - P.A.y) * pc }); vis(hl, true);
      setPoly(para, cut ? [P.A, P.F, P.C, P.B] : [P.D, P.C, P.B, P.A]); vis(para, true);
      const dx = st.b * SA * mv;
      setPoly(tri, [P.D, P.A, P.F].map((q) => ({ x: q.x + dx, y: q.y }))); vis(tri, cut && st.s > 0);
      setPoly(rect, [P.F, P.Fb, P.B, P.A]); rect.style.opacity = String(ro); vis(rect, ro > 0);
      ok.textContent = `S = b × h = ${f(st.b)} × ${f(st.h)} = ${f(shoelace(P.S) / (SA * SA))} ✓`;
      place(ok, W / 2, 28); ok.style.opacity = String(p4); vis(ok, p4 > 0);
    }
    function update() {
      fixPa1(st);
      const P = layPa1(st);
      animEls.forEach((n) => vis(n, false)); statics.forEach((n) => vis(n, true)); [hA, hC, para, hl].forEach((n) => vis(n, true));
      setPoly(para, [P.D, P.C, P.B, P.A]); setLine(hl, P.A, P.F);
      const dir = P.F.x + 9 <= P.C.x ? 1 : -1; rm.setAttribute('points', rightAt(P.F, dir));
      const b = dist(P.D, P.C) / SA, h = (P.F.y - P.A.y) / SA, area = shoelace(P.S) / (SA * SA);
      tB.textContent = `b = ${f(b)}`; place(tB, (P.D.x + P.C.x) / 2, P1Y + 20);
      tH.textContent = `h = ${f(h)}`; place(tH, P.F.x + 28, (P.A.y + P.F.y) / 2);
      info.textContent = `S = b × h = ${f(b)} × ${f(h)} = ${f(area)}`; place(info, W / 2, 26);
      place(vl[0], P.A.x - 14, P.A.y - 8); place(vl[1], P.B.x + 14, P.B.y - 8); place(vl[2], P.C.x + 14, P.C.y + 14); place(vl[3], P.D.x - 14, P.D.y + 14);
      setPt(hA, P.A); setPt(hC, P.C);
      api.emit('m1_', {
        dims: `b = ${f(b)} · h = ${f(h)}`, area: `S = b × h = ${f(b)} × ${f(h)} = ${f(area)}`,
        rect: `${f(b)} × ${f(h)} = ${f(areaPara(b, h))}`, res: L.res1 || ''
      }, { b: round2(b), h: round2(h), s: st.s, area: round2(area) });
    }
    const an = makeAnimator(L, renderAnim, () => update());
    stage.appendChild(resetBar(L, () => { an.stop(); st = { ...PA[0].init }; update(); }, [an.btn]));
    update();
    return () => an.kill();
  }

  /* ---------- របៀប ២ — ត្រីកោណ ---------- */
  function mountPa2(stage, api, L) {
    let st = { ...PA[1].init };
    const f = (v) => fm2(api, v);
    const svg = newSvg(stage, L.aria);
    const pg = dashed(poly(svg, 'rgba(22,163,74,.12)', GREEN, 2.5));
    const tri = poly(svg, 'rgba(250,204,21,.42)', '#1f2937', 3);
    const cp = poly(svg, 'rgba(234,88,12,.42)', ORANGE, 3);
    const ext = line(svg, '#64748b', 1.6, { 'stroke-dasharray': '4 4' });
    const hl = line(svg, GREEN, 2.2, { 'stroke-dasharray': '6 4' });
    const rm = poly(svg, 'none', '#1f2937', 1.6), md = dotAt(svg, RED);
    const tB = valText(svg, BLUE, 14), tH = valText(svg, GREEN, 14), info = valText(svg, RED, 14), ok = valText(svg, '#15803d', 15);
    const vl = ['A', 'B', 'C'].map((k) => lbl(svg, k));
    const hA = makeHandle(svg, 'A'), hC = makeHandle(svg, 'C');
    hA.setAttribute('fill', GREEN); hC.setAttribute('fill', BLUE);
    const statics = [tB, tH, info, rm, ext].concat(vl), animEls = [pg, cp, md, ok];
    attachDrag(svg, hA, (p) => { an.stop(); st.p = Math.round((p.x - 80) / S2); st.h = Math.round((P2Y - p.y) / S2); fixPa2(st); update(); });
    attachDrag(svg, hC, (p) => { an.stop(); st.b = Math.round((p.x - 80) / S2); fixPa2(st); update(); });

    function renderAnim(t) {
      const P = layPa2(st), e0 = ease(clamp(t / 0.15, 0, 1)), dx = P.dx * e0, dy = P.dy * e0, pa = clamp((t - 0.15) / 0.15, 0, 1);
      const th = P.sg * Math.PI * ease(clamp((t - 0.3) / 0.5, 0, 1)), po = clamp((t - 0.8) / 0.1, 0, 1), p4 = clamp((t - 0.9) / 0.1, 0, 1);
      const sx = (q) => ({ x: q.x + dx, y: q.y + dy });
      statics.forEach((n) => vis(n, false)); [hA, hC].forEach((n) => vis(n, false));
      setPoly(tri, [P.A, P.B, P.C].map(sx)); vis(tri, true);
      setLine(hl, sx(P.A), sx(P.F)); vis(hl, true);
      setPoly(cp, [P.A, P.B, P.C].map((q) => sx(rotP(q, P.M, th)))); cp.style.opacity = String(pa); vis(cp, pa > 0);
      setPt(md, sx(P.M)); vis(md, pa > 0);
      setPoly(pg, po > 0 ? [P.B, P.C, P.B2, P.A].map(sx) : [P.B, P.C, P.A]); pg.style.opacity = String(po); vis(pg, po > 0);
      const area = shoelace([P.A, P.B, P.C]) / (S2 * S2);
      ok.textContent = `2S = b × h → S = ½ × b × h = ${f(area)} ✓`; place(ok, W / 2, 28); ok.style.opacity = String(p4); vis(ok, p4 > 0);
    }
    function update() {
      fixPa2(st);
      const P = layPa2(st);
      animEls.forEach((n) => vis(n, false)); statics.forEach((n) => vis(n, true)); [hA, hC, tri, hl].forEach((n) => vis(n, true));
      tri.style.opacity = ''; setPoly(tri, [P.A, P.B, P.C]); setLine(hl, P.A, P.F);
      const outside = P.F.x < P.B.x || P.F.x > P.C.x;
      if (outside) setLine(ext, P.F.x < P.B.x ? P.B : P.C, P.F); vis(ext, outside);
      rm.setAttribute('points', rightAt(P.F, P.F.x + 9 <= P.C.x || P.F.x < P.B.x ? 1 : -1));
      const b = dist(P.B, P.C) / S2, h = (P.F.y - P.A.y) / S2, area = shoelace([P.A, P.B, P.C]) / (S2 * S2);
      const mx = Math.max(ang3(P.A, P.B, P.C), ang3(P.B, P.A, P.C), ang3(P.C, P.A, P.B));
      const kind = Math.abs(mx - 90) < 0.05 ? 1 : mx > 90 ? 2 : 0;
      tB.textContent = `b = ${f(b)}`; place(tB, (P.B.x + P.C.x) / 2, P2Y + 20);
      tH.textContent = `h = ${f(h)}`; place(tH, P.F.x + (P.F.x > P.C.x ? -28 : 28), (P.A.y + P.F.y) / 2);
      info.textContent = `S = ½ × b × h = ½ × ${f(b)} × ${f(h)} = ${f(area)}`; place(info, W / 2, 26);
      place(vl[0], P.A.x, P.A.y - 14); place(vl[1], P.B.x - 14, P.B.y + 14); place(vl[2], P.C.x + 14, P.C.y + 14);
      setPt(hA, P.A); setPt(hC, P.C);
      api.emit('m2_', {
        dims: `b = ${f(b)} · h = ${f(h)}`, type: (L.types || [])[kind] || '',
        area: `S = ½ × b × h = ½ × ${f(b)} × ${f(h)} = ${f(area)}`, dbl: `2S = b × h = ${f(areaPara(b, h))}`, res: L.res2 || ''
      }, { b: round2(b), h: round2(h), p: st.p, area: round2(area), kind });
    }
    const an = makeAnimator(L, renderAnim, () => update());
    stage.appendChild(resetBar(L, () => { an.stop(); st = { ...PA[1].init }; update(); }, [an.btn]));
    update();
    return () => an.kill();
  }

  /* ---------- របៀប ៣ — ចតុកោណព្នាយ ---------- */
  function mountPa3(stage, api, L) {
    let st = { ...PA[2].init };
    const f = (v) => fm2(api, v);
    const svg = newSvg(stage, L.aria);
    const pg = dashed(poly(svg, 'rgba(22,163,74,.12)', GREEN, 2.5));
    const tr = poly(svg, 'rgba(250,204,21,.42)', '#1f2937', 3);
    const cp = poly(svg, 'rgba(234,88,12,.42)', ORANGE, 3);
    const hl = line(svg, GREEN, 2.2, { 'stroke-dasharray': '6 4' });
    const rm = poly(svg, 'none', '#1f2937', 1.6), md = dotAt(svg, RED);
    const tA = valText(svg, RED, 14), tB = valText(svg, BLUE, 14), tH = valText(svg, GREEN, 14), info = valText(svg, RED, 14), ok = valText(svg, '#15803d', 15);
    const vl = ['A', 'B', 'C', 'D'].map((k) => lbl(svg, k));
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hC = makeHandle(svg, 'C');
    hA.setAttribute('fill', GREEN); hB.setAttribute('fill', RED); hC.setAttribute('fill', BLUE);
    const statics = [tA, tB, tH, info, rm].concat(vl), animEls = [pg, cp, md, ok];
    attachDrag(svg, hA, (p) => { an.stop(); st.s = Math.round((p.x - P3X) / SA); st.h = Math.round((P3Y - p.y) / SA); fixPa3(st); update(); });
    attachDrag(svg, hB, (p) => { an.stop(); st.a = Math.round((p.x - P3X) / SA) - st.s; st.h = Math.round((P3Y - p.y) / SA); fixPa3(st); update(); });
    attachDrag(svg, hC, (p) => { an.stop(); st.b = Math.round((p.x - P3X) / SA); fixPa3(st); update(); });

    function renderAnim(t) {
      const P = layPa3(st), e0 = ease(clamp(t / 0.15, 0, 1)), dx = P.dx * e0, dy = P.dy * e0, pa = clamp((t - 0.15) / 0.15, 0, 1);
      const th = P.sg * Math.PI * ease(clamp((t - 0.3) / 0.5, 0, 1)), po = clamp((t - 0.8) / 0.1, 0, 1), p4 = clamp((t - 0.9) / 0.1, 0, 1);
      const sx = (q) => ({ x: q.x + dx, y: q.y + dy });
      statics.forEach((n) => vis(n, false)); [hA, hB, hC].forEach((n) => vis(n, false));
      setPoly(tr, [P.D, P.C, P.B, P.A].map(sx)); vis(tr, true);
      setLine(hl, sx(P.A), sx(P.F)); vis(hl, true);
      setPoly(cp, [P.D, P.C, P.B, P.A].map((q) => sx(rotP(q, P.M, th)))); cp.style.opacity = String(pa); vis(cp, pa > 0);
      setPt(md, sx(P.M)); vis(md, pa > 0);
      setPoly(pg, po > 0 ? [P.D, P.A2, P.D2, P.A].map(sx) : [P.D, P.C, P.B, P.A]); pg.style.opacity = String(po); vis(pg, po > 0);
      const area = shoelace(P.S) / (SA * SA);
      ok.textContent = `2S = (a + b) × h → S = ½ × (a + b) × h = ${f(area)} ✓`; place(ok, W / 2, 28); ok.style.opacity = String(p4); vis(ok, p4 > 0);
    }
    function update() {
      fixPa3(st);
      const P = layPa3(st);
      animEls.forEach((n) => vis(n, false)); statics.forEach((n) => vis(n, true)); [hA, hB, hC, tr, hl].forEach((n) => vis(n, true));
      setPoly(tr, [P.D, P.C, P.B, P.A]); setLine(hl, P.A, P.F);
      rm.setAttribute('points', rightAt(P.F, P.F.x + 9 <= P.C.x ? 1 : -1));
      const a = dist(P.A, P.B) / SA, b = dist(P.D, P.C) / SA, h = (P.F.y - P.A.y) / SA, area = shoelace(P.S) / (SA * SA);
      tA.textContent = `a = ${f(a)}`; place(tA, (P.A.x + P.B.x) / 2, P.A.y - 20);
      tB.textContent = `b = ${f(b)}`; place(tB, (P.D.x + P.C.x) / 2, P3Y + 20);
      tH.textContent = `h = ${f(h)}`; place(tH, P.F.x + 28, (P.A.y + P.F.y) / 2);
      info.textContent = `S = ½ × (a + b) × h = ½ × (${f(a)} + ${f(b)}) × ${f(h)} = ${f(area)}`; place(info, W / 2, 26);
      place(vl[0], P.A.x - 14, P.A.y - 8); place(vl[1], P.B.x + 14, P.B.y - 8); place(vl[2], P.C.x + 14, P.C.y + 14); place(vl[3], P.D.x - 14, P.D.y + 14);
      setPt(hA, P.A); setPt(hB, P.B); setPt(hC, P.C);
      api.emit('m3_', {
        dims: `a = ${f(a)} · b = ${f(b)} · h = ${f(h)}`, sum: `a + b = ${f(a)} + ${f(b)} = ${f(a + b)}`,
        area: `S = ½ × (a + b) × h = ½ × ${f(a + b)} × ${f(h)} = ${f(area)}`, para: `(a + b) × h = ${f(areaPara(a + b, h))} = 2S`, res: L.res3 || ''
      }, { a: round2(a), b: round2(b), h: round2(h), s: st.s, area: round2(area) });
    }
    const an = makeAnimator(L, renderAnim, () => update());
    stage.appendChild(resetBar(L, () => { an.stop(); st = { ...PA[2].init }; update(); }, [an.btn]));
    update();
    return () => an.kill();
  }

  /* ---------- របៀប ៤ — ចតុកោណស្មើ ---------- */
  function mountPa4(stage, api, L) {
    let st = { ...PA[3].init };
    const f = (v) => fm2(api, v);
    const svg = newSvg(stage, L.aria);
    const rect = dashed(poly(svg, 'rgba(22,163,74,.12)', GREEN, 2.5));
    const rh = poly(svg, 'rgba(250,204,21,.42)', '#1f2937', 3);
    const trs = [0, 1, 2, 3].map(() => poly(svg, 'rgba(234,88,12,.42)', ORANGE, 2.5));
    const g1 = dashed(line(svg, RED, 2, {})), g2 = dashed(line(svg, BLUE, 2, {}));
    const rm = poly(svg, 'none', '#1f2937', 1.6);
    const t1 = valText(svg, RED, 14), t2l = valText(svg, BLUE, 14), info = valText(svg, RED, 14), ok = valText(svg, '#15803d', 15);
    const vl = ['A', 'B', 'C', 'D', 'O'].map((k) => lbl(svg, k));
    const hC = makeHandle(svg, 'C'), hB = makeHandle(svg, 'B');
    hC.setAttribute('fill', RED); hB.setAttribute('fill', BLUE);
    const statics = [t1, t2l, info, rm].concat(vl), animEls = [rect, ok].concat(trs);
    attachDrag(svg, hC, (p) => { an.stop(); st.d1 = Math.round((2 * (p.x - O4.x)) / SA); fixPa4(st); update(); });
    attachDrag(svg, hB, (p) => { an.stop(); st.d2 = Math.round((2 * (O4.y - p.y)) / SA); fixPa4(st); update(); });

    function renderAnim(t) {
      const P = layPa4(st), g = ease(clamp(t / 0.2, 0, 1)), ta = clamp((t - 0.2) / 0.1, 0, 1), th = Math.PI * ease(clamp((t - 0.3) / 0.55, 0, 1)), p4 = clamp((t - 0.9) / 0.1, 0, 1);
      statics.forEach((n) => vis(n, false)); [hC, hB].forEach((n) => vis(n, false));
      setPoly(rect, P.T.map((q) => ({ x: O4.x + (q.x - O4.x) * g, y: O4.y + (q.y - O4.y) * g }))); vis(rect, g > 0);
      setPoly(rh, [P.A, P.B, P.C, P.D]); vis(rh, true); setLine(g1, P.A, P.C); setLine(g2, P.B, P.D); vis(g1, true); vis(g2, true);
      trs.forEach((n, i) => {
        const r = P.rots[i];
        setPoly(n, r.pts.map((q) => rotP(q, r.M, r.sg * th))); n.style.opacity = String(ta); vis(n, ta > 0);
      });
      ok.textContent = `S = ½ × d₁ × d₂ = ½ × ${f(st.d1 * st.d2)} = ${f(shoelace([P.A, P.B, P.C, P.D]) / (SA * SA))} ✓`;
      place(ok, W / 2, 28); ok.style.opacity = String(p4); vis(ok, p4 > 0);
    }
    function update() {
      fixPa4(st);
      const P = layPa4(st);
      animEls.forEach((n) => vis(n, false)); statics.forEach((n) => vis(n, true)); [hC, hB, rh, g1, g2].forEach((n) => vis(n, true));
      setPoly(rh, [P.A, P.B, P.C, P.D]); setLine(g1, P.A, P.C); setLine(g2, P.B, P.D);
      rm.setAttribute('points', `${O4.x + 9},${O4.y} ${O4.x + 9},${O4.y - 9} ${O4.x},${O4.y - 9}`);
      const d1 = dist(P.A, P.C) / SA, d2 = dist(P.B, P.D) / SA, area = shoelace([P.A, P.B, P.C, P.D]) / (SA * SA), side = dist(P.A, P.B) / SA;
      t1.textContent = `d₁ = ${f(d1)}`; place(t1, (O4.x + P.C.x) / 2, O4.y + 20);
      t2l.textContent = `d₂ = ${f(d2)}`; place(t2l, O4.x + 30, (O4.y + P.B.y) / 2);
      info.textContent = `S = ½ × d₁ × d₂ = ½ × ${f(d1)} × ${f(d2)} = ${f(area)}`; place(info, W / 2, 26);
      place(vl[0], P.A.x - 14, P.A.y); place(vl[1], P.B.x, P.B.y - 14); place(vl[2], P.C.x + 14, P.C.y); place(vl[3], P.D.x, P.D.y + 18); place(vl[4], O4.x - 12, O4.y + 16);
      setPt(hC, P.C); setPt(hB, P.B);
      api.emit('m4_', {
        dims: `d₁ = ${f(d1)} · d₂ = ${f(d2)}`, rect: `d₁ × d₂ = ${f(d1)} × ${f(d2)} = ${f(areaPara(d1, d2))}`,
        area: `S = ½ × d₁ × d₂ = ½ × ${f(d1)} × ${f(d2)} = ${f(area)}`, side: `AB = ${f(side)}`, res: L.res4 || ''
      }, { d1: round2(d1), d2: round2(d2), area: round2(area), side: round2(side) });
    }
    const an = makeAnimator(L, renderAnim, () => update());
    stage.appendChild(resetBar(L, () => { an.stop(); st = { ...PA[3].init }; update(); }, [an.btn]));
    update();
    return () => an.kill();
  }

  Construct2D.register(ID4, withModes([mountPa1, mountPa2, mountPa3, mountPa4]));
  Object.assign(window.Grade8B1, { shoelace, areaPara, areaTri, areaTrap, areaRhomb, rotP, paBad, PA });

  /* ---------- ភាសាខ្មែរ (មេរៀនទី 15) ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [ID4]: 'ផ្ទៃក្រឡាពហុកោណ៖ ប្រលេឡូក្រាម ត្រីកោណ ចតុកោណព្នាយ និងចតុកោណស្មើ' },
    figToggle: {
      [ID4]: {
        modes: ['1. ប្រលេឡូក្រាម', '2. ត្រីកោណ', '3. ចតុកោណព្នាយ', '4. ចតុកោណស្មើ'],
        animPlay: '▶ មើលចលនាកាត់ផ្គុំ', animStop: '⏹ បិទចលនា', animReplay: '↺ មើលម្តងទៀត',
        types: ['ត្រីកោណស្រួច', 'ត្រីកោណកែង', 'ត្រីកោណទាល'],
        res1: 'កាត់ត្រីកោណកែងនៅម្ខាង រំកិលទៅផ្គុំម្ខាងទៀត ក្លាយជាចតុកោណកែង b × h ដូច្នេះ S = b × h',
        res2: 'ចម្លងត្រីកោណ បង្វិល 180° ផ្គុំជាប្រលេឡូក្រាមបាត b កម្ពស់ h ដូច្នេះត្រីកោណជាពាក់កណ្តាល៖ S = ½ × b × h',
        res3: 'ចម្លងចតុកោណព្នាយ បង្វិល 180° ផ្គុំជាប្រលេឡូក្រាមបាត (a + b) កម្ពស់ h ដូច្នេះ S = ½ × (a + b) × h',
        res4: 'ចតុកោណកែងព័ទ្ធជុំវិញ d₁ × d₂ មានត្រីកោណកែងទាំង 4 ស្មើត្រីកោណក្នុងចតុកោណស្មើ ដូច្នេះ S = ½ × d₁ × d₂'
      }
    },
    quiz: {
      [ID4]: { q: 'ចតុកោណព្នាយមួយមានបាត $a = 4$, $b = 10$ និងកម្ពស់ $h = 5$។ តើផ្ទៃក្រឡាស្មើប៉ុន្មាន?', options: ['$35$', '$70$', '$50$'], answer: 0, explain: '$S = \\frac{1}{2}(a + b)h = \\frac{1}{2}(4 + 10) \\cdot 5 = 35$។' }
    }
  });
  GeoLab.registerLesson({
    id: ID4, section: '2d', category: 'polygons', grade: { from: 8, to: 8 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab 1 ទាញកំពូលឱ្យ $b = 6$ និង $h = 4$ ហើយអានផ្ទៃក្រឡា $S = 24$' }, test: (r) => r.mode === 1 && r.b === 6 && r.h === 4 },
      { text: { km: 'ក្នុង Tab 2 ទាញកំពូល $A$ ឱ្យក្លាយជាត្រីកោណកែង ហើយ $S = 12$' }, test: (r) => r.mode === 2 && r.kind === 1 && r.area === 12 },
      { text: { km: 'ក្នុង Tab 3 ទាញឱ្យ $a = 3$, $b = 5$ និង $h = 4$ ហើយអានផ្ទៃក្រឡា $S = 16$' }, test: (r) => r.mode === 3 && r.a === 3 && r.b === 5 && r.h === 4 },
      { text: { km: 'ក្នុង Tab 4 ទាញឱ្យ $d_1 = 8$ និង $d_2 = 5$ ហើយអានផ្ទៃក្រឡា $S = 20$' }, test: (r) => r.mode === 4 && r.d1 === 8 && r.d2 === 5 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ ចុចប៊ូតុងចលនាដើម្បីមើលការកាត់ផ្គុំ (ជួរតម្លៃប្តូរតាម Tab)',
        rows: [
          { key: 'm1_dims', label: 'បាត និងកម្ពស់' }, { key: 'm1_area', label: 'ផ្ទៃក្រឡា' }, { key: 'm1_rect', label: 'ចតុកោណកែងក្រោយកាត់ផ្គុំ' }, { key: 'm1_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm2_dims', label: 'បាត និងកម្ពស់' }, { key: 'm2_type', label: 'ប្រភេទត្រីកោណ' }, { key: 'm2_area', label: 'ផ្ទៃក្រឡា' }, { key: 'm2_dbl', label: 'ប្រលេឡូក្រាមពីត្រីកោណ 2 ចម្លង' }, { key: 'm2_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm3_dims', label: 'បាត និងកម្ពស់' }, { key: 'm3_sum', label: 'បាតប្រលេឡូក្រាម' }, { key: 'm3_area', label: 'ផ្ទៃក្រឡា' }, { key: 'm3_para', label: 'ប្រលេឡូក្រាមពីចតុកោណព្នាយ 2 ចម្លង' }, { key: 'm3_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm4_dims', label: 'អង្កត់ទ្រូង' }, { key: 'm4_rect', label: 'ចតុកោណកែងព័ទ្ធជុំវិញ' }, { key: 'm4_area', label: 'ផ្ទៃក្រឡា' }, { key: 'm4_side', label: 'ជ្រុង' }, { key: 'm4_res', label: 'សេចក្តីសន្និដ្ឋាន' }
        ]
      }
    },
    text: {
      km: {
        title: 'ផ្ទៃក្រឡាពហុកោណ (មេរៀនទី 15)',
        intro: 'មេរៀននេះស្រាយបញ្ជាក់រូបមន្តផ្ទៃក្រឡានៃប្រលេឡូក្រាម ត្រីកោណ ចតុកោណព្នាយ និងចតុកោណស្មើ ដោយការកាត់ផ្គុំ។ ទាញកំពូលរួចចុច «មើលចលនាកាត់ផ្គុំ» ក្នុងគ្រប់ Tab។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab 1៖ ទាញ $A$ និង $C$ ដើម្បីប្តូរ $b$ និង $h$ រួចមើលត្រីកោណកែងមួយត្រូវកាត់ រំកិលទៅផ្គុំម្ខាងទៀតជាចតុកោណកែង $b \\times h$។',
          'Tab 2៖ ទាញ $A$ ឱ្យត្រីកោណជាស្រួច កែង ឬទាល រួចមើលត្រីកោណចម្លងបង្វិល $180^\\circ$ ផ្គុំជាប្រលេឡូក្រាម។',
          'Tab 3៖ ទាញ $A, B, C$ ដើម្បីប្តូរ $a$, $b$, $h$ រួចមើលចតុកោណព្នាយចម្លងបង្វិល $180^\\circ$ ផ្គុំជាប្រលេឡូក្រាមបាត $a + b$។',
          'Tab 4៖ ទាញ $C$ និង $B$ ដើម្បីប្តូរ $d_1$ និង $d_2$ រួចមើលត្រីកោណកែងទាំង 4 ពេញចតុកោណស្មើ ស្មើពាក់កណ្តាលចតុកោណកែង $d_1 \\times d_2$។'
        ],
        property: 'ប្រលេឡូក្រាម $S = b \\times h$។ ត្រីកោណ $S = \\frac{1}{2} \\times b \\times h$។ ចតុកោណព្នាយ $S = \\frac{1}{2} \\times (a + b) \\times h$។ ចតុកោណស្មើ $S = \\frac{1}{2} \\times d_1 \\times d_2$។ កម្ពស់ត្រូវតែកែងនឹងបាត។',
        facts: [
          ['ប្រលេឡូក្រាម', '$S = b \\times h$'],
          ['ត្រីកោណ', '$S = \\frac{1}{2} \\times b \\times h$'],
          ['ចតុកោណព្នាយ', '$S = \\frac{1}{2} \\times (a + b) \\times h$'],
          ['ចតុកោណស្មើ', '$S = \\frac{1}{2} \\times d_1 \\times d_2$']
        ],
        summary: [
          'ប្រលេឡូក្រាមកាត់ផ្គុំជាចតុកោណកែង $b \\times h$ ដូច្នេះ $S = b \\times h$។',
          'ត្រីកោណជាពាក់កណ្តាលប្រលេឡូក្រាម ដូច្នេះ $S = \\frac{1}{2} b h$។',
          'ចតុកោណព្នាយ 2 ចម្លងផ្គុំជាប្រលេឡូក្រាមបាត $a + b$ ដូច្នេះ $S = \\frac{1}{2}(a + b)h$។',
          'ចតុកោណស្មើជាពាក់កណ្តាលចតុកោណកែងព័ទ្ធជុំវិញ ដូច្នេះ $S = \\frac{1}{2} d_1 d_2$។'
        ],
        realLife: 'ជាងសំណង់ ជាងប្រក់ដំបូល និងអ្នកវាស់ដីប្រើរូបមន្តទាំងនេះ ដើម្បីគណនាផ្ទៃនៃដីរាងប្រលេឡូក្រាម ត្រីកោណ និងចតុកោណព្នាយ ហើយក្រដាសសន្ទះរាងចតុកោណស្មើក៏ប្រើរូបមន្តដូចគ្នា។'
      }
    }
  });
  /* ---------- English (Lesson 15) ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [ID4]: 'Area of polygons: parallelogram, triangle, trapezoid and rhombus' },
    figToggle: {
      [ID4]: {
        modes: ['1. Parallelogram', '2. Triangle', '3. Trapezoid', '4. Rhombus'],
        animPlay: '▶ Animate Proof', animStop: '⏹ Stop animation', animReplay: '↺ Replay',
        types: ['Acute triangle', 'Right triangle', 'Obtuse triangle'],
        res1: 'Cut a right triangle off one side and slide it to the other side: it becomes a rectangle b × h, so S = b × h',
        res2: 'Copy the triangle and rotate it 180° to form a parallelogram with base b and height h, so the triangle is half: S = ½ × b × h',
        res3: 'Copy the trapezoid and rotate it 180° to form a parallelogram with base (a + b) and height h, so S = ½ × (a + b) × h',
        res4: 'The bounding rectangle d₁ × d₂ holds 4 right triangles that match the 4 inside the rhombus, so S = ½ × d₁ × d₂'
      }
    },
    quiz: {
      [ID4]: { q: 'A trapezoid has bases $a = 4$, $b = 10$ and height $h = 5$. What is its area?', options: ['$35$', '$70$', '$50$'], answer: 0, explain: '$S = \\frac{1}{2}(a + b)h = \\frac{1}{2}(4 + 10) \\cdot 5 = 35$.' }
    }
  });
  GeoLab.extendLesson('en', ID4, {
    challenges: [
      'In Tab 1 drag the vertices so that $b = 6$ and $h = 4$, then read the area $S = 24$',
      'In Tab 2 drag vertex $A$ to make a right triangle with $S = 12$',
      'In Tab 3 drag so that $a = 3$, $b = 5$ and $h = 4$, then read the area $S = 16$',
      'In Tab 4 drag so that $d_1 = 8$ and $d_2 = 5$, then read the area $S = 20$'
    ],
    live: {
      heading: 'Values change as you drag', hint: 'Drag the coloured points on the figure and watch the values below update instantly. Press the animation button to see the cut-and-fit proof (rows change with the tab)',
      rows: [
        { key: 'm1_dims', label: 'Base and height' }, { key: 'm1_area', label: 'Area' }, { key: 'm1_rect', label: 'Rectangle after cutting' }, { key: 'm1_res', label: 'Conclusion' },
        { key: 'm2_dims', label: 'Base and height' }, { key: 'm2_type', label: 'Triangle type' }, { key: 'm2_area', label: 'Area' }, { key: 'm2_dbl', label: 'Parallelogram from 2 copies' }, { key: 'm2_res', label: 'Conclusion' },
        { key: 'm3_dims', label: 'Bases and height' }, { key: 'm3_sum', label: 'Parallelogram base' }, { key: 'm3_area', label: 'Area' }, { key: 'm3_para', label: 'Parallelogram from 2 copies' }, { key: 'm3_res', label: 'Conclusion' },
        { key: 'm4_dims', label: 'Diagonals' }, { key: 'm4_rect', label: 'Bounding rectangle' }, { key: 'm4_area', label: 'Area' }, { key: 'm4_side', label: 'Side' }, { key: 'm4_res', label: 'Conclusion' }
      ]
    },
    text: {
      title: 'Area of Polygons (Lesson 15)',
      intro: 'This lesson proves the area formulas of the parallelogram, triangle, trapezoid and rhombus by cutting and fitting pieces. Drag the vertices, then press "Animate Proof" in every tab.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: drag $A$ and $C$ to change $b$ and $h$, then watch one right triangle being cut and slid to the other side to form the rectangle $b \\times h$.',
        'Tab 2: drag $A$ to make the triangle acute, right or obtuse, then watch the copy rotate $180^\\circ$ to form a parallelogram.',
        'Tab 3: drag $A, B, C$ to change $a$, $b$, $h$, then watch the copied trapezoid rotate $180^\\circ$ to form a parallelogram with base $a + b$.',
        'Tab 4: drag $C$ and $B$ to change $d_1$ and $d_2$, then watch the 4 right triangles fill the rhombus: half of the rectangle $d_1 \\times d_2$.'
      ],
      property: 'Parallelogram $S = b \\times h$. Triangle $S = \\frac{1}{2} \\times b \\times h$. Trapezoid $S = \\frac{1}{2} \\times (a + b) \\times h$. Rhombus $S = \\frac{1}{2} \\times d_1 \\times d_2$. The height must be perpendicular to the base.',
      facts: [
        ['Parallelogram', '$S = b \\times h$'],
        ['Triangle', '$S = \\frac{1}{2} \\times b \\times h$'],
        ['Trapezoid', '$S = \\frac{1}{2} \\times (a + b) \\times h$'],
        ['Rhombus', '$S = \\frac{1}{2} \\times d_1 \\times d_2$']
      ],
      summary: [
        'A parallelogram can be cut and refitted into a rectangle $b \\times h$, so $S = b \\times h$.',
        'A triangle is half of a parallelogram, so $S = \\frac{1}{2} b h$.',
        'Two copies of a trapezoid form a parallelogram with base $a + b$, so $S = \\frac{1}{2}(a + b)h$.',
        'A rhombus is half of its bounding rectangle, so $S = \\frac{1}{2} d_1 d_2$.'
      ],
      realLife: 'Builders, roofers and land surveyors use these formulas to find the area of parallelogram, triangle and trapezoid plots, and rhombus-shaped panels such as kite paper.'
    }
  });

  /* =====================================================================
     មេរៀនទី ១៦៖ បម្លែងធរណីមាត្រ (transformations-g8) — ៤ របៀប (មានចលនារូបដើម → រូបភាពគ្រប់ Tab):
       ១) ការរំកិល (វ៉ិចទ័រ v)   ២) ការឆ្លុះ (អ័ក្ស Oy · Ox · y = x)
       ៣) ការបង្វិលជុំវិញ O(0, 0)  ៤) លក្ខណៈរក្សាទំហំ និងរាង (តារាងប្រៀបធៀប)
     ក្រឡាចត្រង្គ 1 ឯកតា = 24px · O នៅ (200, 150) · កូអរដោនេទាំងអស់គណនាពិត · លេខ 0–9 ជានិច្ច · រូបនៅក្នុង viewBox ជានិច្ច
     ===================================================================== */
  const ID5 = 'transformations-g8';
  const TS = 24, TOX = 200, TOY = 150;
  const tx = (x) => TOX + x * TS, ty = (y) => TOY - y * TS;
  const tpx = (p) => ({ x: tx(p.x), y: ty(p.y) });
  const cl9 = (v) => { const r = Math.round(v * 1e9) / 1e9; return r === 0 ? 0 : r; };
  /** ជើងកែងពីចំណុច p ទៅអ័ក្សឆ្លុះ (0 = Oy, 1 = Ox, 2 = y = x) */
  const tFoot = (axis, p) => (axis === 0 ? { x: 0, y: p.y } : axis === 1 ? { x: p.x, y: 0 } : { x: (p.x + p.y) / 2, y: (p.x + p.y) / 2 });
  const tDist = (axis, p) => (axis === 0 ? Math.abs(p.x) : axis === 1 ? Math.abs(p.y) : Math.abs(p.x - p.y) / Math.SQRT2);
  /** បម្លែងមួយផ្នែក e ∈ [0, 1]: kind 0 = រំកិល par = {x, y}; 1 = ឆ្លុះ (បត់) par = axis; 2 = បង្វិល par = ដឺក្រេ · e = 1 ជារូបភាពពិត */
  function tfPoint(kind, par, p, e) {
    if (kind === 0) return { x: cl9(p.x + par.x * e), y: cl9(p.y + par.y * e) };
    if (kind === 1) { const f = tFoot(par, p), c = Math.cos(Math.PI * e); return { x: cl9(f.x + (p.x - f.x) * c), y: cl9(f.y + (p.y - f.y) * c) }; }
    const th = par * D * e, c = Math.cos(th), s = Math.sin(th);
    return { x: cl9(p.x * c - p.y * s), y: cl9(p.x * s + p.y * c) };
  }
  const tSide = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  /** មុំនៅ q រវាងកាំ q→p និង q→r (ដឺក្រេ, គ្មាន NaN ទោះរួមចំណុច) */
  const tAngle = (q, p, r) => { const ux = p.x - q.x, uy = p.y - q.y, vx = r.x - q.x, vy = r.y - q.y; if (Math.hypot(ux, uy) < 1e-9 || Math.hypot(vx, vy) < 1e-9) return 0; return Math.atan2(Math.abs(ux * vy - uy * vx), ux * vx + uy * vy) / D; };
  function tSnap(p, box, r2) {
    let best = null, bd = Infinity;
    for (let x = box[0]; x <= box[1]; x++) for (let y = box[2]; y <= box[3]; y++) {
      if (x * x + y * y > r2) continue;
      const d = (x - p.x) * (x - p.x) + (y - p.y) * (y - p.y);
      if (d < bd) { bd = d; best = { x, y }; }
    }
    return best || { x: 0, y: 0 };
  }
  const tBox = (tab, st) => (tab === 0 ? [-7, 7, -4, 4] : tab === 1 ? (st.axis === 2 ? [-6, 6, -4, 4] : [-7, 7, -4, 4]) : tab === 2 ? [-6, 6, -6, 6] : [-6, 4, -4, 4]);
  const tR2 = (tab) => (tab >= 2 ? 38 : Infinity);
  const T4P = [{ x: 4, y: 2 }, 0, 180];                              // Tab 4: រំកិល (4, 2) · ឆ្លុះអ័ក្ស Oy · បង្វិល 180°
  const TANGS = [90, 180, 270, -90];
  /** ធានាថារូបដើម + រូបភាព + ផ្លូវចលនា នៅក្នុង viewBox ជានិច្ច */
  function tFix(tab, st) {
    if (tab === 1) st.axis = clamp(Math.round(st.axis) || 0, 0, 2);
    if (tab === 2) st.ang = clamp(Math.round(st.ang) || 0, -270, 270);
    if (tab === 3) st.kind = clamp(Math.round(st.kind) || 0, 0, 2);
    const bx = tBox(tab, st), r2 = tR2(tab);
    st.tri = st.tri.map((p) => tSnap({ x: Math.round(p.x), y: Math.round(p.y) }, bx, r2));
    if (tab === 0) {
      const xs = st.tri.map((p) => p.x), ys = st.tri.map((p) => p.y);
      st.v = {
        x: clamp(Math.round(st.v.x) || 0, Math.max(-7, -8 - Math.min(...xs)), Math.min(7, 8 - Math.max(...xs))),
        y: clamp(Math.round(st.v.y) || 0, Math.max(-5, -6 - Math.min(...ys)), Math.min(5, 6 - Math.max(...ys)))
      };
    }
    return st;
  }
  const tKP = (tab, st) => (tab === 0 ? [0, st.v] : tab === 1 ? [1, st.axis] : tab === 2 ? [2, st.ang] : [st.kind, T4P[st.kind]]);
  const TF = [
    { init: () => ({ tri: [{ x: -6, y: -1 }, { x: 0, y: -3 }, { x: -4, y: 2 }], v: { x: 6, y: 1 } }) },
    { init: () => ({ tri: [{ x: -6, y: -1 }, { x: -2, y: -3 }, { x: -4, y: 2 }], axis: 0 }) },
    { init: () => ({ tri: [{ x: -6, y: -1 }, { x: -2, y: 3 }, { x: -1, y: -6 }], ang: 90 }) },
    { init: () => ({ tri: [{ x: -6, y: -1 }, { x: 2, y: -3 }, { x: -3, y: 3 }], kind: 0 }) }
  ];
  /** ចំនួនចំណុចក្រៅ viewBox (រូបដើម + រូបភាព + ផ្លូវចលនា 0…1 + ក្បាលវ៉ិចទ័រ) — សម្រាប់តេស្ត */
  function tfBad(tab, st0) {
    const st = tFix(tab, JSON.parse(JSON.stringify(st0)));
    const [kind, par] = tKP(tab, st);
    let n = 0;
    const chk = (p) => { const q = tpx(p); if (!(q.x >= 0 && q.x <= W && q.y >= 0 && q.y <= HT)) n++; };
    for (let k = 0; k <= 24; k++) st.tri.forEach((p) => chk(tfPoint(kind, par, p, k / 24)));
    if (tab === 0) chk(st.v);
    return n;
  }

  function tfSvg(stage, aria) {
    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': aria || 'figure' });
    svg.style.touchAction = 'none';
    const g = el('g', { stroke: '#e5e7eb', 'stroke-width': 1 }, svg);
    for (let k = -8; k <= 8; k++) el('line', { x1: tx(k), y1: 0, x2: tx(k), y2: HT }, g);
    for (let k = -6; k <= 6; k++) el('line', { x1: 0, y1: ty(k), x2: W, y2: ty(k) }, g);
    el('line', { x1: 0, y1: TOY, x2: W, y2: TOY, stroke: '#475569', 'stroke-width': 1.6 }, svg);
    el('line', { x1: TOX, y1: 0, x2: TOX, y2: HT, stroke: '#475569', 'stroke-width': 1.6 }, svg);
    const tk = { 'font-size': 10, 'font-style': 'normal', fill: '#475569', 'text-anchor': 'middle' };
    const num = (k) => (k < 0 ? '−' + (-k) : String(k));
    for (let k = -7; k <= 7; k++) if (k) text(num(k), Object.assign({}, tk, { x: tx(k), y: TOY + 13 }), svg);
    for (let k = -5; k <= 5; k++) if (k) text(num(k), Object.assign({}, tk, { x: TOX - 5, y: ty(k) + 3.5, 'text-anchor': 'end' }), svg);
    text('0', Object.assign({}, tk, { x: TOX - 5, y: TOY + 13, 'text-anchor': 'end' }), svg);
    text('x', Object.assign({}, tk, { x: W - 9, y: TOY - 6, 'font-size': 12 }), svg);
    text('y', Object.assign({}, tk, { x: TOX + 9, y: 13, 'font-size': 12 }), svg);
    stage.appendChild(svg);
    return svg;
  }

  /** មុខងារដំណើរការរួម សម្រាប់ទាំង ៤ Tab (tab = 0…3) */
  function mountTf(tab) {
    return function (stage, api, L) {
      let st = TF[tab].init();
      const f = (v) => fm2(api, v);
      const svg = tfSvg(stage, L.aria);
      const axes = L.axes || ['Oy', 'Ox', 'y = x'], kinds = L.kinds || ['', '', ''];
      const names = ['A', 'B', 'C'];
      const mirror = line(svg, RED, 2.6, { 'stroke-dasharray': '8 5' });
      const po = poly(svg, 'rgba(37,99,235,.20)', BLUE, 3), pi = poly(svg, 'rgba(22,163,74,.32)', GREEN, 3);
      const trc = [0, 1, 2].map(() => line(svg, '#64748b', 1.8, { 'stroke-dasharray': '6 4' }));
      const rad = [0, 1].map(() => line(svg, PURP, 1.6, { 'stroke-dasharray': '5 4' }));
      const arc = el('polyline', { fill: 'none', stroke: PURP, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      const marks = [0, 1, 2].map(() => el('polyline', { fill: 'none', stroke: '#1f2937', 'stroke-width': 1.6 }, svg));
      const odot = el('circle', { r: 4.5, fill: PURP, stroke: '#fff', 'stroke-width': 1.5, cx: TOX, cy: TOY }, svg);
      const vecL = line(svg, ORANGE, 3.5), vecH = poly(svg, ORANGE, ORANGE, 1), vecT = lbl(svg, 'v');
      const lo = names.map((k) => lbl(svg, k)), li = names.map((k) => lbl(svg, k + '′'));
      const lO = lbl(svg, 'O');
      const info = valText(svg, RED, 13), info2 = valText(svg, BLUE, 13), ok = valText(svg, '#15803d', 15);
      const dA = valText(svg, GREEN, 12), dA2 = valText(svg, GREEN, 12);
      const hs = names.map((k, i) => { const h = makeHandle(svg, k); h.setAttribute('fill', [BLUE, GREEN, RED][i]); return h; });
      const hV = tab === 0 ? makeHandle(svg, 'v') : null;
      if (hV) hV.setAttribute('fill', ORANGE);
      const statics = [info, info2, dA, dA2].concat(marks, hs, hV ? [hV] : []);
      const gp = (p) => ({ x: Math.round((p.x - TOX) / TS), y: Math.round((TOY - p.y) / TS) });
      hs.forEach((h, i) => attachDrag(svg, h, (p) => { an.stop(); st.tri[i] = gp(p); tFix(tab, st); update(); }));
      if (hV) attachDrag(svg, hV, (p) => { an.stop(); st.v = gp(p); tFix(tab, st); update(); });

      const label = (t, P, c) => { const dx = P.x - c.x, dy = P.y - c.y, n = Math.hypot(dx, dy) || 1; place(t, P.x + (dx / n) * 16, P.y + (dy / n) * 16 - 1); };
      const cen = (Q) => ({ x: (Q[0].x + Q[1].x + Q[2].x) / 3, y: (Q[0].y + Q[1].y + Q[2].y) / 3 });
      /** គូររូបនៅដំណាក់កាល e ∈ [0, 1] (anim = ក្នុងពេលចលនា → លាក់ចំណុចអូស និងអត្ថបទបង្ហាញតម្លៃ) */
      function draw(e, anim) {
        const [kind, par] = tKP(tab, st);
        const T = st.tri, I = T.map((p) => tfPoint(kind, par, p, e)), Ts = T.map(tpx), Is = I.map(tpx);
        setPoly(po, Ts); setPoly(pi, Is);
        const cT = cen(Ts), cI = cen(Is);
        names.forEach((k, i) => { label(lo[i], Ts[i], cT); label(li[i], Is[i], cI); });
        statics.forEach((n) => vis(n, !anim));
        if (kind !== 1) { vis(dA, false); vis(dA2, false); }
        // រំកិល / ឆ្លុះ: បន្ទាត់ចម្លងពីកំពូលទៅរូបភាព
        trc.forEach((l, i) => { setLine(l, Ts[i], Is[i]); vis(l, kind <= 1 && tSide(Ts[i], Is[i]) > 0.5); });
        // ឆ្លុះ: អ័ក្ស + សញ្ញាកែង
        const mp = [[{ x: 0, y: -5.9 }, { x: 0, y: 5.9 }], [{ x: -7.9, y: 0 }, { x: 7.9, y: 0 }], [{ x: -5.9, y: -5.9 }, { x: 5.9, y: 5.9 }]][kind === 1 ? par : 0];
        setLine(mirror, tpx(mp[0]), tpx(mp[1])); vis(mirror, kind === 1);
        marks.forEach((m, i) => {
          const on = kind === 1 && !anim && tDist(par, T[i]) > 1e-6;
          if (on) {
            const F = tpx(tFoot(par, T[i])), dx = Ts[i].x - F.x, dy = Ts[i].y - F.y, n = Math.hypot(dx, dy) || 1;
            const u = { x: dx / n, y: dy / n }, v = par === 0 ? { x: 0, y: 1 } : par === 1 ? { x: 1, y: 0 } : { x: Math.SQRT1_2, y: -Math.SQRT1_2 };
            m.setAttribute('points', rightMark(F, u, v, 9));
          }
          vis(m, on);
        });
        // បង្វិល: ផ្ចិត O, កាំ, ធ្នូ A → A′
        vis(odot, kind === 2); vis(lO, kind === 2); place(lO, TOX - 11, TOY + 17);
        const r0 = Math.hypot(T[0].x, T[0].y), th = kind === 2 ? par * e : 0, showArc = kind === 2 && r0 > 0 && Math.abs(th) >= 0.5;
        if (showArc) {
          const n = Math.max(2, Math.ceil(Math.abs(th) / 4)), pts = [];
          for (let k = 0; k <= n; k++) { const q = tpx(tfPoint(2, par, T[0], (e * k) / n)); pts.push(`${q.x},${q.y}`); }
          arc.setAttribute('points', pts.join(' '));
        }
        vis(arc, showArc);
        setLine(rad[0], { x: TOX, y: TOY }, Ts[0]); setLine(rad[1], { x: TOX, y: TOY }, Is[0]);
        vis(rad[0], kind === 2 && r0 > 0); vis(rad[1], kind === 2 && r0 > 0);
        // ចម្ងាយ A និង A′ ដល់អ័ក្ស (ឆ្លុះ)
        if (kind === 1 && !anim) {
          const F = tpx(tFoot(par, T[0])), d = tDist(par, T[0]);
          dA.textContent = f(d); dA2.textContent = f(tDist(par, I[0]));
          place(dA, (Ts[0].x + F.x) / 2 + 10, (Ts[0].y + F.y) / 2 - 4); place(dA2, (Is[0].x + F.x) / 2 + 10, (Is[0].y + F.y) / 2 - 4);
          vis(dA, d > 1e-6); vis(dA2, d > 1e-6);
        }
        // វ៉ិចទ័រ v (Tab 1)
        const showV = tab === 0 && Math.hypot(st.v.x, st.v.y) > 0;
        if (tab === 0) {
          const V = tpx(st.v), O = { x: TOX, y: TOY }, len = Math.hypot(V.x - O.x, V.y - O.y) || 1, ux = (V.x - O.x) / len, uy = (V.y - O.y) / len;
          setLine(vecL, O, { x: V.x - ux * 9, y: V.y - uy * 9 });
          vecH.setAttribute('points', `${V.x},${V.y} ${V.x - ux * 14 - uy * 6},${V.y - uy * 14 + ux * 6} ${V.x - ux * 14 + uy * 6},${V.y - uy * 14 - ux * 6}`);
          place(vecT, (V.x + O.x) / 2 - uy * 14, (V.y + O.y) / 2 + ux * 14 - 4);
          setPt(hV, V);
        }
        [vecL, vecH, vecT].forEach((n) => vis(n, showV));
        hs.forEach((h, i) => setPt(h, Ts[i]));
        return { kind, par, T, I };
      }
      const cs = (P) => `(${f(P.x)}, ${f(P.y)})`;
      const row = (k, P, Q) => `${k}${cs(P)} → ${k}′${cs(Q)}`;
      let sl = null, slVal = null, cb = null, tbl = null, cells = null;

      function renderAnim(t) {
        const [kind] = tKP(tab, st);
        draw(ease(clamp(t / 0.85, 0, 1)), true);
        ok.textContent = `${kinds[kind] || ''}: ABC → A′B′C′ ✓`;
        const p4 = clamp((t - 0.9) / 0.1, 0, 1);
        place(ok, W / 2, 14); ok.style.opacity = String(p4); vis(ok, p4 > 0);
      }
      function update() {
        tFix(tab, st);
        vis(ok, false);
        const { kind, par, T, I } = draw(1, false);
        const [A, B, C] = T, [A2, B2, C2] = I;
        info.textContent = row('A', A, A2); place(info, W / 2, 14); place(info2, W / 2, 32);
        const raw = { kind, ax: A.x, ay: A.y };
        if (tab === 0) {
          const len = tSide(A, A2);
          info2.textContent = `AA′ ∥ BB′ ∥ CC′ · |AA′| = ${f(round2(len))}`;
          api.emit('m1_', {
            v: `v = (${f(st.v.x)}, ${f(st.v.y)})`, A: row('A', A, A2), B: row('B', B, B2), C: row('C', C, C2),
            par: `AA′ ∥ BB′ ∥ CC′ · |AA′| = |BB′| = |CC′| = ${f(round2(len))}`, res: L.res1 || ''
          }, Object.assign(raw, { dx: st.v.x, dy: st.v.y }));
        } else if (tab === 1) {
          info2.textContent = `AA′ ⊥ ${axes[par]} (⊥)`;
          const dd = (P, Q, k) => `d(${k}) = ${f(round2(tDist(par, P)))} · d(${k}′) = ${f(round2(tDist(par, Q)))}`;
          api.emit('m2_', {
            axis: axes[par], A: row('A', A, A2), B: row('B', B, B2), C: row('C', C, C2),
            dA: dd(A, A2, 'A'), dB: dd(B, B2, 'B'), dC: dd(C, C2, 'C'), res: L.res2 || ''
          }, Object.assign(raw, { axis: par, dA: round2(tDist(par, A)), dA2: round2(tDist(par, A2)) }));
        } else if (tab === 2) {
          const r = Math.hypot(A.x, A.y), r2 = Math.hypot(A2.x, A2.y);
          info2.textContent = `θ = ${f(par)}° · |OA| = |OA′| = ${f(round2(r))}`;
          sl.value = String(par); slVal.textContent = `θ = ${f(par)}°`; cb.sync(TANGS.indexOf(par));
          api.emit('m3_', {
            ang: `θ = ${f(par)}°`, A: row('A', A, A2), B: row('B', B, B2), C: row('C', C, C2),
            rad: `|OA| = ${f(round2(r))} · |OA′| = ${f(round2(r2))}`, res: L.res3 || ''
          }, Object.assign(raw, { ang: par, r: round2(r), r2: round2(r2) }));
        } else {
          cb.sync(kind);
          info2.textContent = 'AB = A′B′ · BC = B′C′ · CA = C′A′';
          const sd = [['AB', A, B, A2, B2], ['BC', B, C, B2, C2], ['CA', C, A, C2, A2]].map(([k, p, q, p2, q2]) => ({ k, a: round2(tSide(p, q)), b: round2(tSide(p2, q2)) }));
          const an3 = [['A', A, B, C, A2, B2, C2], ['B', B, C, A, B2, C2, A2], ['C', C, A, B, C2, A2, B2]].map(([k, q, p, r, q2, p2, r2]) => ({ k, a: round2(tAngle(q, p, r)), b: round2(tAngle(q2, p2, r2)) }));
          const vals = {};
          sd.forEach((s) => { vals[s.k] = `${s.k} = ${f(s.a)} · ${s.k[0]}′${s.k[1]}′ = ${f(s.b)}`; });
          an3.forEach((s) => { vals['ang' + s.k] = `∠${s.k} = ${f(s.a)}° · ∠${s.k}′ = ${f(s.b)}°`; });
          api.emit('m4_', Object.assign({ kind: kinds[kind] }, vals, { res: L.res4 || '' }), Object.assign(raw, { AB: sd[0].a, AB2: sd[0].b, BC: sd[1].a, CA: sd[2].a, angA: an3[0].a, angA2: an3[0].b }));
          const rows = sd.map((s) => [`${s.k} ↔ ${s.k[0]}′${s.k[1]}′`, f(s.a), f(s.b), s.a === s.b ? '=' : '≠']).concat(an3.map((s) => [`∠${s.k} ↔ ∠${s.k}′`, f(s.a) + '°', f(s.b) + '°', s.a === s.b ? '=' : '≠']));
          rows.forEach((r, i) => r.forEach((v, j) => { cells[i][j].textContent = v; }));
          return;
        }
        if (tab === 1) cb.sync(par);
      }

      const an = makeAnimator(L, renderAnim, () => update());
      const reset = () => { an.stop(); st = TF[tab].init(); update(); };
      if (tab === 1) {
        cb = choiceBar(axes, (i) => { an.stop(); st.axis = i; update(); }); cb.bar.dataset.role = 'choice'; stage.appendChild(cb.bar);
      } else if (tab === 2) {
        cb = choiceBar(TANGS.map((a) => `${a < 0 ? '−' : ''}${Math.abs(a)}°`), (i) => { an.stop(); st.ang = TANGS[i]; update(); });
        cb.bar.dataset.role = 'choice'; stage.appendChild(cb.bar);
        const wrap = document.createElement('div');
        wrap.className = 'fig-controls'; wrap.dataset.role = 'slider';
        sl = document.createElement('input'); sl.type = 'range'; sl.min = '-270'; sl.max = '270'; sl.step = '15'; sl.value = '90';
        sl.setAttribute('aria-label', L.angle || 'Angle'); sl.style.cssText = 'flex:1;min-width:160px';
        slVal = document.createElement('span'); slVal.style.cssText = 'min-width:5.5em;font-weight:700';
        sl.addEventListener('input', () => { const v = +sl.value; an.stop(); st.ang = v; update(); });
        wrap.append(sl, slVal); stage.appendChild(wrap);
      } else if (tab === 3) {
        cb = choiceBar(kinds, (i) => { an.stop(); st.kind = i; update(); }); cb.bar.dataset.role = 'choice'; stage.appendChild(cb.bar);
        tbl = document.createElement('table'); tbl.className = 'tf-cmp';
        tbl.style.cssText = 'margin:.4rem auto;border-collapse:collapse;font-size:.85em;text-align:center';
        const mkRow = (vals, th) => { const tr = document.createElement('tr'); return { tr, cs: vals.map((v) => { const c = document.createElement(th ? 'th' : 'td'); c.textContent = v; c.style.cssText = 'padding:1px 10px;border:1px solid #cbd5e1'; tr.appendChild(c); return c; }) }; };
        const hd = mkRow(L.cmpHead || ['', '', '', ''], true); tbl.appendChild(hd.tr);
        cells = [];
        for (let i = 0; i < 6; i++) { const r = mkRow(['', '', '', ''], false); tbl.appendChild(r.tr); cells.push(r.cs); }
        stage.appendChild(tbl);
      }
      stage.appendChild(resetBar(L, reset, [an.btn]));
      update();
      return () => an.kill();
    };
  }

  Construct2D.register(ID5, withModes([0, 1, 2, 3].map(mountTf)));
  Object.assign(window.Grade8B1, { tfPoint, tFix, tfBad, tAngle, tSide, tDist, tFoot, TF, tKP });

  /* ---------- ភាសាខ្មែរ (មេរៀនទី 16) ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [ID5]: 'បម្លែងធរណីមាត្រ៖ ការរំកិល ការឆ្លុះ ការបង្វិល និងលក្ខណៈរក្សាទំហំ និងរាងនៃត្រីកោណ ABC' },
    figToggle: {
      [ID5]: {
        modes: ['1. ការរំកិល', '2. ការឆ្លុះ', '3. ការបង្វិល', '4. រក្សាទំហំ និងរាង'],
        animPlay: '▶ មើលចលនាបម្លែង', animStop: '⏹ បិទចលនា', animReplay: '↺ មើលម្តងទៀត',
        axes: ['អ័ក្ស Oy', 'អ័ក្ស Ox', 'បន្ទាត់ y = x'], kinds: ['ការរំកិល', 'ការឆ្លុះ', 'ការបង្វិល'], angle: 'មុំបង្វិល',
        cmpHead: ['រង្វាស់', 'រូបដើម', 'រូបភាព', 'ប្រៀបធៀប'],
        res1: 'រំកិលតាមវ៉ិចទ័រ v ចំណុចនីមួយៗរំកិលដោយ (dx, dy) ដូចគ្នា ដូច្នេះ AA′, BB′, CC′ ស្របគ្នា និងស្មើគ្នា',
        res2: 'ចំណុច និងរូបភាពនៅចម្ងាយស្មើគ្នាពីអ័ក្សឆ្លុះ ហើយអ័ក្សឆ្លុះកែងនឹង AA′, BB′, CC′',
        res3: 'បង្វិលជុំវិញ O ចំណុចនីមួយៗវិលតាមធ្នូរង្វង់កាំ OA ដដែល ដូច្នេះ OA = OA′',
        res4: 'រំកិល ឆ្លុះ និងបង្វិលរក្សាប្រវែងជ្រុង និងមុំទាំងអស់ ដូច្នេះរូបភាពស្មើរូបដើមទាំងស្រុង'
      }
    },
    quiz: {
      [ID5]: { q: 'ចំណុច $A(3, 1)$ ត្រូវឆ្លុះធៀបអ័ក្ស $Oy$។ តើកូអរដោនេនៃ $A\'$ ជាអ្វី?', options: ['$(-3, 1)$', '$(3, -1)$', '$(-3, -1)$'], answer: 0, explain: 'ការឆ្លុះធៀបអ័ក្ស $Oy$ ប្តូរសញ្ញា $x$ រក្សា $y$៖ $(x, y) \\to (-x, y)$ ដូច្នេះ $A\'(-3, 1)$។' }
    }
  });
  GeoLab.registerLesson({
    id: ID5, section: '2d', category: 'transformations', grade: { from: 8, to: 8 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab 1 ទាញក្បាលវ៉ិចទ័រ ឱ្យ $v = (3, 2)$ ហើយអានកូអរដោនេ $A\'$' }, test: (r) => r.mode === 1 && r.dx === 3 && r.dy === 2 },
      { text: { km: 'ក្នុង Tab 2 ជ្រើសបន្ទាត់ $y = x$ ហើយទាញ $A$ ទៅ $(3, 1)$ ដើម្បីឱ្យ $A\'(1, 3)$' }, test: (r) => r.mode === 2 && r.axis === 2 && r.ax === 3 && r.ay === 1 },
      { text: { km: 'ក្នុង Tab 3 ជ្រើសមុំ $90^\\circ$ ហើយទាញ $A$ ទៅ $(3, 1)$ ដើម្បីឱ្យ $A\'(-1, 3)$' }, test: (r) => r.mode === 3 && r.ang === 90 && r.ax === 3 && r.ay === 1 },
      { text: { km: 'ក្នុង Tab 4 ជ្រើសការបង្វិល ហើយទាញឱ្យ $AB = 5$ រួចមើលថា $A\'B\' = 5$' }, test: (r) => r.mode === 4 && r.kind === 2 && r.AB === 5 && r.AB2 === 5 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ ចុចប៊ូតុងចលនាដើម្បីមើលរូបដើមក្លាយជារូបភាព (ជួរតម្លៃប្តូរតាម Tab)',
        rows: [
          { key: 'm1_v', label: 'វ៉ិចទ័ររំកិល' }, { key: 'm1_A', label: 'កំពូល A' }, { key: 'm1_B', label: 'កំពូល B' }, { key: 'm1_C', label: 'កំពូល C' }, { key: 'm1_par', label: 'បន្ទាត់ចម្លង' }, { key: 'm1_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm2_axis', label: 'អ័ក្សឆ្លុះ' }, { key: 'm2_A', label: 'កំពូល A' }, { key: 'm2_B', label: 'កំពូល B' }, { key: 'm2_C', label: 'កំពូល C' }, { key: 'm2_dA', label: 'ចម្ងាយពី A ដល់អ័ក្ស' }, { key: 'm2_dB', label: 'ចម្ងាយពី B ដល់អ័ក្ស' }, { key: 'm2_dC', label: 'ចម្ងាយពី C ដល់អ័ក្ស' }, { key: 'm2_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm3_ang', label: 'មុំបង្វិល' }, { key: 'm3_A', label: 'កំពូល A' }, { key: 'm3_B', label: 'កំពូល B' }, { key: 'm3_C', label: 'កំពូល C' }, { key: 'm3_rad', label: 'ចម្ងាយពីផ្ចិត O' }, { key: 'm3_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm4_kind', label: 'បម្លែង' }, { key: 'm4_AB', label: 'ជ្រុង AB' }, { key: 'm4_BC', label: 'ជ្រុង BC' }, { key: 'm4_CA', label: 'ជ្រុង CA' }, { key: 'm4_angA', label: 'មុំ A' }, { key: 'm4_angB', label: 'មុំ B' }, { key: 'm4_angC', label: 'មុំ C' }, { key: 'm4_res', label: 'សេចក្តីសន្និដ្ឋាន' }
        ]
      }
    },
    text: {
      km: {
        title: 'បម្លែងធរណីមាត្រ (មេរៀនទី 16)',
        intro: 'មេរៀននេះសិក្សាបម្លែង 3 ប្រភេទ គឺការរំកិល ការឆ្លុះ និងការបង្វិល នៃត្រីកោណ $ABC$ លើប្លង់កូអរដោនេ ហើយបញ្ជាក់ថាបម្លែងទាំងនេះរក្សាទំហំ និងរាង។ ទាញកំពូលរួចចុច «មើលចលនាបម្លែង» ក្នុងគ្រប់ Tab។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab 1៖ ទាញកំពូល ឬក្បាលវ៉ិចទ័រ $v = (d_x, d_y)$ ហើយមើល $A(x, y) \\to A\'(x + d_x, y + d_y)$ និង $AA\' \\parallel BB\' \\parallel CC\'$។',
          'Tab 2៖ ជ្រើសអ័ក្សឆ្លុះ ទាញកំពូល ហើយមើលចម្ងាយស្មើគ្នាពីកំពូល និងរូបភាពទៅអ័ក្ស ព្រមទាំងសញ្ញាកែង។',
          'Tab 3៖ ជ្រើសមុំ $90^\\circ$, $180^\\circ$, $270^\\circ$, $-90^\\circ$ ឬទាញ slider ហើយមើលធ្នូរង្វង់ $A \\to A\'$ ជុំវិញ $O(0, 0)$។',
          'Tab 4៖ ប្តូររវាងការរំកិល ការឆ្លុះ និងការបង្វិល រួចមើលតារាង $AB = A\'B\'$, $BC = B\'C\'$, $CA = C\'A\'$ និង $\\angle A = \\angle A\'$។'
        ],
        property: 'ការរំកិល៖ $(x, y) \\to (x + d_x, y + d_y)$។ ការឆ្លុះធៀបអ័ក្ស $Oy$៖ $(x, y) \\to (-x, y)$ ធៀបអ័ក្ស $Ox$៖ $(x, -y)$ ធៀបបន្ទាត់ $y = x$៖ $(y, x)$។ ការបង្វិល $90^\\circ$ ជុំវិញ $O$៖ $(x, y) \\to (-y, x)$។ បម្លែងទាំង 3 រក្សាប្រវែង និងមុំ។',
        facts: [
          ['ការរំកិល', '$(x, y) \\to (x + d_x, y + d_y)$'],
          ['ការឆ្លុះធៀបអ័ក្ស $Oy$', '$(x, y) \\to (-x, y)$'],
          ['ការបង្វិល $90^\\circ$', '$(x, y) \\to (-y, x)$'],
          ['ការបង្វិល $180^\\circ$', '$(x, y) \\to (-x, -y)$']
        ],
        summary: [
          'ការរំកិលតាមវ៉ិចទ័រ $v$ រំកិលគ្រប់ចំណុចដោយចម្ងាយ និងទិសដូចគ្នា ដូច្នេះ $AA\' \\parallel BB\' \\parallel CC\'$។',
          'ការឆ្លុះធៀបអ័ក្សមួយ ធ្វើឱ្យចំណុច និងរូបភាពនៅចម្ងាយស្មើគ្នាពីអ័ក្ស ហើយអ័ក្សកែងនឹងបន្ទាត់ភ្ជាប់។',
          'ការបង្វិលជុំវិញ $O$ រក្សាចម្ងាយ $OA = OA\'$ ហើយចំណុចវិលតាមធ្នូរង្វង់។',
          'រំកិល ឆ្លុះ និងបង្វិលរក្សាប្រវែងជ្រុង និងមុំ ដូច្នេះ $\\triangle ABC = \\triangle A\'B\'C\'$។'
        ],
        realLife: 'ចលនាស្លាបកង្ហារ (បង្វិល) រូបឆ្លុះក្នុងកញ្ចក់ (ការឆ្លុះ) និងការរុញទូតាមផ្លូវត្រង់ (ការរំកិល) សុទ្ធតែជាបម្លែងធរណីមាត្រ ដែលរូបរាង និងទំហំមិនប្រែ។'
      }
    }
  });
  /* ---------- English (Lesson 16) ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [ID5]: 'Geometric transformations: translation, reflection, rotation and congruence of triangle ABC' },
    figToggle: {
      [ID5]: {
        modes: ['1. Translation', '2. Reflection', '3. Rotation', '4. Congruence'],
        animPlay: '▶ Animate', animStop: '⏹ Stop animation', animReplay: '↺ Replay',
        axes: ['Oy axis', 'Ox axis', 'Line y = x'], kinds: ['Translation', 'Reflection', 'Rotation'], angle: 'Rotation angle',
        cmpHead: ['Measure', 'Original', 'Image', 'Compare'],
        res1: 'Under the translation v every point moves by the same (dx, dy), so AA′, BB′, CC′ are parallel and equal',
        res2: 'A point and its image are the same distance from the mirror line, and the mirror line is perpendicular to AA′, BB′, CC′',
        res3: 'Rotating about O moves every point along a circle of the same radius, so OA = OA′',
        res4: 'Translation, reflection and rotation keep all side lengths and angles, so the image is congruent to the original'
      }
    },
    quiz: {
      [ID5]: { q: 'Point $A(3, 1)$ is reflected in the $Oy$ axis. What are the coordinates of $A\'$?', options: ['$(-3, 1)$', '$(3, -1)$', '$(-3, -1)$'], answer: 0, explain: 'Reflection in the $Oy$ axis changes the sign of $x$ and keeps $y$: $(x, y) \\to (-x, y)$, so $A\'(-3, 1)$.' }
    }
  });
  GeoLab.extendLesson('en', ID5, {
    challenges: [
      'In Tab 1 drag the vector head to $v = (3, 2)$ and read the coordinates of $A\'$',
      'In Tab 2 choose the line $y = x$ and drag $A$ to $(3, 1)$ so that $A\'(1, 3)$',
      'In Tab 3 choose $90^\\circ$ and drag $A$ to $(3, 1)$ so that $A\'(-1, 3)$',
      'In Tab 4 choose rotation and drag so that $AB = 5$, then check $A\'B\' = 5$'
    ],
    live: {
      heading: 'Values change as you drag', hint: 'Drag the coloured points on the figure and watch the values below update instantly. Press the animation button to see the original become its image (rows change with the tab)',
      rows: [
        { key: 'm1_v', label: 'Translation vector' }, { key: 'm1_A', label: 'Vertex A' }, { key: 'm1_B', label: 'Vertex B' }, { key: 'm1_C', label: 'Vertex C' }, { key: 'm1_par', label: 'Joining segments' }, { key: 'm1_res', label: 'Conclusion' },
        { key: 'm2_axis', label: 'Mirror line' }, { key: 'm2_A', label: 'Vertex A' }, { key: 'm2_B', label: 'Vertex B' }, { key: 'm2_C', label: 'Vertex C' }, { key: 'm2_dA', label: 'Distance from A to the axis' }, { key: 'm2_dB', label: 'Distance from B to the axis' }, { key: 'm2_dC', label: 'Distance from C to the axis' }, { key: 'm2_res', label: 'Conclusion' },
        { key: 'm3_ang', label: 'Rotation angle' }, { key: 'm3_A', label: 'Vertex A' }, { key: 'm3_B', label: 'Vertex B' }, { key: 'm3_C', label: 'Vertex C' }, { key: 'm3_rad', label: 'Distance from centre O' }, { key: 'm3_res', label: 'Conclusion' },
        { key: 'm4_kind', label: 'Transformation' }, { key: 'm4_AB', label: 'Side AB' }, { key: 'm4_BC', label: 'Side BC' }, { key: 'm4_CA', label: 'Side CA' }, { key: 'm4_angA', label: 'Angle A' }, { key: 'm4_angB', label: 'Angle B' }, { key: 'm4_angC', label: 'Angle C' }, { key: 'm4_res', label: 'Conclusion' }
      ]
    },
    text: {
      title: 'Geometric Transformations (Lesson 16)',
      intro: 'This lesson studies three transformations of triangle $ABC$ on the coordinate plane: translation, reflection and rotation, and shows that they preserve size and shape. Drag the vertices, then press "Animate" in every tab.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: drag a vertex or the vector head $v = (d_x, d_y)$ and watch $A(x, y) \\to A\'(x + d_x, y + d_y)$ and $AA\' \\parallel BB\' \\parallel CC\'$.',
        'Tab 2: choose a mirror line, drag the vertices, and watch the equal distances from a point and its image to the line, with the right-angle marks.',
        'Tab 3: choose $90^\\circ$, $180^\\circ$, $270^\\circ$, $-90^\\circ$ or drag the slider and watch the arc $A \\to A\'$ around $O(0, 0)$.',
        'Tab 4: switch between translation, reflection and rotation and read the table $AB = A\'B\'$, $BC = B\'C\'$, $CA = C\'A\'$ and $\\angle A = \\angle A\'$.'
      ],
      property: 'Translation: $(x, y) \\to (x + d_x, y + d_y)$. Reflection in $Oy$: $(x, y) \\to (-x, y)$, in $Ox$: $(x, -y)$, in the line $y = x$: $(y, x)$. Rotation by $90^\\circ$ about $O$: $(x, y) \\to (-y, x)$. All three keep lengths and angles.',
      facts: [
        ['Translation', '$(x, y) \\to (x + d_x, y + d_y)$'],
        ['Reflection in the $Oy$ axis', '$(x, y) \\to (-x, y)$'],
        ['Rotation by $90^\\circ$', '$(x, y) \\to (-y, x)$'],
        ['Rotation by $180^\\circ$', '$(x, y) \\to (-x, -y)$']
      ],
      summary: [
        'A translation by $v$ moves every point by the same distance and direction, so $AA\' \\parallel BB\' \\parallel CC\'$.',
        'A reflection puts a point and its image at equal distances from the mirror line, and the line is perpendicular to the segment joining them.',
        'A rotation about $O$ keeps the distance $OA = OA\'$ and moves points along a circle.',
        'Translation, reflection and rotation keep side lengths and angles, so $\\triangle ABC \\cong \\triangle A\'B\'C\'$.'
      ],
      realLife: 'A spinning fan blade (rotation), your image in a mirror (reflection) and a cabinet pushed along a straight path (translation) are all geometric transformations that keep shape and size.'
    }
  });
  /* =====================================================================
     មេរៀនទី ១៧៖ ពីរ៉ាមីត និងរូបពន្លា (pyramid-g8) — ៤ របៀប (មានចលនា + slider/handle គ្រប់ Tab):
       ១) ពីរ៉ាមីតបាតការ៉េ + ត្រីកោណកែង (h, a/2, s)   ២) រូបពន្លា + ផ្ទៃក្រឡា
       ៣) មាឌ V = ⅓ B h (ចាក់ពីរ៉ាមីត → ព្រីស)         ៤) ពីរ៉ាមីតបាតត្រីកោណសម័ង្ស (ពន្លា + ផ្ទៃក្រឡា + មាឌ)
     3D projection ដោយ SVG: yaw/pitch + orthographic · ពន្លា = បត់មុខចំហៀងជុំវិញគែមបាត (កូអរដោនេ 3D ពិត)
     Tab 1, 3: k = 48 ថេរ (ត្រឡប់ handle ដោយ affine) · Tab 2, 4: fit ទៅ viewBox ដោយរួមគ្រប់ដំណាក់កាលពន្លា · លេខ 0–9 ជានិច្ច
     ===================================================================== */
  const ID6 = 'pyramid-g8';
  const PK = 48, PYAW = 30, PPITCH = 18;
  const PFILL = ['rgba(251,146,60,.38)', 'rgba(96,165,250,.38)', 'rgba(52,211,153,.38)', 'rgba(244,114,182,.38)'];
  const half = (v) => Math.round(v * 2) / 2;
  const pyRange = (tab) => ({ a: [2, 5], h: [2, tab === 2 ? 4 : 4.5] });
  /** ពីរ៉ាមីតធម្មតា n ជ្រុងបាត (n = 4 ការ៉េ, 3 ត្រីកោណសម័ង្ស): កំពូលបាត B, ទិសចេញ o, កាំចារឹក inr, កម្ពស់មុខចំហៀង s, ផ្ទៃក្រឡា, មាឌ, មុំបត់ th */
  function pyGeo(n, a, h) {
    const R = a / (2 * Math.sin(Math.PI / n)), inr = a / (2 * Math.tan(Math.PI / n)), s = Math.hypot(h, inr), B = [], o = [];
    for (let i = 0; i < n; i++) {
      const f = (-90 - 180 / n + (i * 360) / n) * D, m = (-90 + (i * 360) / n) * D;
      B.push({ x: R * Math.cos(f), y: R * Math.sin(f) }); o.push({ x: Math.cos(m), y: Math.sin(m) });
    }
    const area = (n * a * a) / (4 * Math.tan(Math.PI / n)), lat = (n * a * s) / 2;
    return { n, a, h, R, inr, s, B, o, area, lat, total: area + lat, vol: (area * h) / 3, th: Math.PI - Math.acos(clamp(inr / s, -1, 1)) };
  }
  function pyFix(tab, st) {
    const r = pyRange(tab);
    st.a = clamp(half(+st.a || r.a[0]), r.a[0], r.a[1]);
    st.h = clamp(half(+st.h || r.h[0]), r.h[0], r.h[1]);
    st.u = clamp(Math.round((+st.u || 0) / 5) * 5, 0, 100);
    return st;
  }
  /** ចំណាត់ orthographic: បង្វិល yaw ជុំវិញអ័ក្ស Z រួចមើលពីមុំ pitch; d = ជម្រៅ (ធំ = ជិតភ្នែក) */
  function pyProj(P, cam) {
    const cy = Math.cos(cam.yaw * D), sy = Math.sin(cam.yaw * D), cp = Math.cos(cam.pitch * D), sp = Math.sin(cam.pitch * D);
    const x1 = P.x * cy - P.y * sy, y1 = P.x * sy + P.y * cy, z = P.z - cam.oz;
    return { x: cam.cx + cam.k * x1, y: cam.cy - cam.k * (z * cp + y1 * sp), d: z * sp - y1 * cp };
  }
  /** មុខដែលមាន normal (nx, ny, nz) បែរមករកអ្នកមើលឬទេ */
  function pyFront(cam, nx, ny, nz) {
    const cy = Math.cos(cam.yaw * D), sy = Math.sin(cam.yaw * D), cp = Math.cos(cam.pitch * D), sp = Math.sin(cam.pitch * D);
    return -(nx * sy + ny * cy) * cp + nz * sp > 1e-9;
  }
  /** កំពូលមុខចំហៀង i នៅដំណាក់កាលពន្លា u ∈ [0, 1] (u = 0 ពីរ៉ាមីត, u = 1 រាបស្មើ) — បត់ជុំវិញគែមបាត */
  function pyApex(g, i, u) {
    const th = g.th * (1 - u), j = (i + 1) % g.n, mx = (g.B[i].x + g.B[j].x) / 2, my = (g.B[i].y + g.B[j].y) / 2, c = g.s * Math.cos(th);
    return { x: mx + c * g.o[i].x, y: my + c * g.o[i].y, z: g.s * Math.sin(th) };
  }
  const pyCam = (tab, g, yaw) => ({ yaw, pitch: PPITCH, k: PK, cx: W / 2, cy: tab === 0 ? HT / 2 - (PK * g.R * Math.sin(PPITCH * D)) / 2 : HT / 2, oz: g.h / 2 });
  const pyNetCam = (u, fit) => ({ yaw: PYAW * (1 - u), pitch: PPITCH + (90 - PPITCH) * u, k: fit.k, cx: fit.cx, cy: fit.cy, oz: 0 });
  /** k, cx, cy ដែលធានាថារូបពន្លា (គ្រប់ u) នៅក្នុង viewBox ជានិច្ច */
  function pyNetFit(g) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let j = 0; j <= 20; j++) {
      const u = j / 20, cam = pyNetCam(u, { k: 1, cx: 0, cy: 0 });
      const pts = g.B.map((v) => ({ x: v.x, y: v.y, z: 0 })).concat(g.B.map((_, i) => pyApex(g, i, u)));
      pts.forEach((p) => { const q = pyProj(p, cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); });
    }
    const k = Math.min((0.8 * W) / (x1 - x0), (0.93 * HT) / (y1 - y0));
    return { k, cx: W / 2 - (k * (x0 + x1)) / 2, cy: HT / 2 - (k * (y0 + y1)) / 2 };
  }
  /** ចំនួនចំណុចក្រៅ viewBox (រូប + ផ្លូវបង្វិល/ពន្លា) — សម្រាប់តេស្ត */
  function pyBad(tab, st0) {
    const st = pyFix(tab, Object.assign({}, st0)), g = pyGeo(tab === 3 ? 3 : 4, st.a, st.h);
    let bad = 0;
    const chk = (q) => { if (!(q.x >= 0 && q.x <= W && q.y >= 0 && q.y <= HT)) bad++; };
    if (tab === 0 || tab === 2) {
      const yaws = tab === 0 ? Array.from({ length: 37 }, (_, i) => PYAW + i * 10) : [PYAW];
      yaws.forEach((yw) => {
        const cam = pyCam(tab, g, yw);
        g.B.forEach((v) => { chk(pyProj({ x: v.x, y: v.y, z: 0 }, cam)); if (tab === 2) chk(pyProj({ x: v.x, y: v.y, z: g.h }, cam)); });
        chk(pyProj({ x: 0, y: 0, z: g.h }, cam));
      });
    } else {
      const fit = pyNetFit(g);
      for (let j = 0; j <= 20; j++) {
        const u = j / 20, cam = pyNetCam(u, fit);
        g.B.forEach((v, i) => { chk(pyProj({ x: v.x, y: v.y, z: 0 }, cam)); chk(pyProj(pyApex(g, i, u), cam)); });
      }
    }
    return bad;
  }
  function pySlider(stage, label, min, max, step, onInput) {
    const wrap = document.createElement('div');
    wrap.className = 'fig-controls'; wrap.dataset.role = 'slider';
    const lab = document.createElement('span'); lab.style.cssText = 'min-width:6.5em;font-weight:700'; lab.textContent = label;
    const inp = document.createElement('input');
    inp.type = 'range'; inp.min = String(min); inp.max = String(max); inp.step = String(step); inp.setAttribute('aria-label', label); inp.style.cssText = 'flex:1;min-width:120px';
    const out = document.createElement('span'); out.style.cssText = 'min-width:5em;font-weight:700';
    inp.addEventListener('input', () => onInput(+inp.value));
    wrap.append(lab, inp, out); stage.appendChild(wrap);
    return { inp, set(v, txt) { inp.value = String(v); out.textContent = txt; } };
  }
  const pyInvert = (fn, p) => {
    const q2 = fn(2), q3 = fn(3), dx = q3.x - q2.x, dy = q3.y - q2.y, dd = dx * dx + dy * dy || 1;
    return 2 + ((p.x - q2.x) * dx + (p.y - q2.y) * dy) / dd;
  };
  const pySvg = (stage, aria) => {
    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': aria || 'figure' });
    svg.style.touchAction = 'none'; stage.appendChild(svg);
    return svg;
  };
  const pyDash = (n, hid) => { n.setAttribute('stroke-dasharray', hid ? '6 5' : 'none'); n.setAttribute('stroke-opacity', hid ? 0.5 : 1); };
  const pyTx = (svg, str, col, size) => lbl(svg, str, { fill: col, 'font-size': size || 15, 'font-weight': 700, 'font-style': 'normal', stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke' });
  const pyMid = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });

  /** Tab 1 (tab = 0): ពីរ៉ាមីតបាតការ៉េ + ត្រីកោណកែង S-H-M · Tab 3 (tab = 2): មាឌ ប្រៀបធៀបនឹងព្រីស */
  function mountPySolid(tab) {
    return function (stage, api, L) {
      const vol = tab === 2, st = pyFix(tab, { a: 4.5, h: 3.5 });
      const f = (v) => fm2(api, v);
      const svg = pySvg(stage, L.aria);
      const fp = [0, 1, 2, 3].map((i) => poly(svg, PFILL[i], 'none', 0));
      const lq = vol ? [0, 1, 2, 3, 4].map(() => poly(svg, 'rgba(14,165,233,.5)', 'none', 0)) : [];
      const pq = vol ? [0, 1, 2, 3, 4].map(() => poly(svg, 'rgba(14,165,233,.42)', 'none', 0)) : [];
      const pr = vol ? Array.from({ length: 12 }, () => line(svg, '#64748b', 2)) : [];
      const pe = Array.from({ length: 8 }, () => line(svg, '#1f2937', 2.6));
      const lvl = vol ? poly(svg, 'none', ORANGE, 2.4) : null;
      if (lvl) lvl.setAttribute('stroke-dasharray', '7 4');
      const tri = vol ? null : poly(svg, 'rgba(234,88,12,.4)', ORANGE, 3);
      const rmk = vol ? null : el('polyline', { fill: 'none', stroke: '#1f2937', 'stroke-width': 1.6 }, svg);
      const lh = vol ? null : pyTx(svg, 'h', RED), lhalf = vol ? null : pyTx(svg, 'a/2', BLUE), ls = vol ? null : pyTx(svg, 's', ORANGE), la = pyTx(svg, 'a', GREEN);
      const lv = vol ? pyTx(svg, 'h/3', ORANGE, 13) : null;
      const info = valText(svg, RED, 13), info2 = valText(svg, BLUE, 13), okT = valText(svg, '#15803d', 14);
      const hA = makeHandle(svg, 'a'), hH = makeHandle(svg, 'h');
      hA.setAttribute('fill', GREEN); hH.setAttribute('fill', RED);
      const statics = [info, info2, hA, hH];
      const nb = L.nb || 'B', npr = L.npr || 'prism', npy = L.npy || 'pyramid';
      let an = null;

      function draw(yaw, p, anim) {
        const g = pyGeo(4, st.a, st.h), cam = pyCam(tab, g, yaw), P = (x, y, z) => pyProj({ x, y, z }, cam);
        const Bp = g.B.map((v) => P(v.x, v.y, 0)), Sp = P(0, 0, g.h);
        const fr = [pyFront(cam, 0, 0, -1)].concat(g.o.map((o) => pyFront(cam, o.x * g.h, o.y * g.h, g.inr)));
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          setPoly(fp[i], [Bp[i], Bp[j], Sp]); vis(fp[i], fr[i + 1]);
          setLine(pe[i], Bp[i], Bp[j]); pyDash(pe[i], !fr[0] && !fr[i + 1]);
          setLine(pe[4 + i], Sp, Bp[i]); pyDash(pe[4 + i], !fr[((i + 3) % 4) + 1] && !fr[i + 1]);
        }
        setPt(hA, Bp[1]); setPt(hH, Sp);
        statics.forEach((n) => vis(n, !anim));
        const m0 = pyMid(Bp[0], Bp[1]); place(la, m0.x, m0.y + 14);
        if (!vol) {
          const H = P(0, 0, 0), M = P(0, -g.inr, 0), m = 0.4;
          setPoly(tri, [Sp, H, M]);
          const q = [P(0, -m, 0), P(0, -m, m), P(0, 0, m)];
          rmk.setAttribute('points', q.map((v) => `${v.x},${v.y}`).join(' '));
          const a1 = pyMid(Sp, H), a2 = pyMid(H, M), a3 = pyMid(Sp, M);
          place(lh, a1.x - 15, a1.y); place(lhalf, a2.x, a2.y + 16); place(ls, a3.x + 17, a3.y - 2);
          return { g, p };
        }
        const side = g.o.map((o) => pyFront(cam, o.x, o.y, 0)), Kt = g.B.map((v) => P(v.x, v.y, g.h));
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          setLine(pr[i], Bp[i], Bp[j]); pyDash(pr[i], !side[i]);
          setLine(pr[4 + i], Kt[i], Kt[j]); pyDash(pr[4 + i], false);
          setLine(pr[8 + i], Bp[i], Kt[i]); pyDash(pr[8 + i], !side[(i + 3) % 4] && !side[i]);
        }
        const zf = g.h * (1 - Math.cbrt(p)), zp = (g.h * p) / 3, q = 1 - zf / g.h;
        const C = g.B.map((v) => P(v.x * q, v.y * q, zf)), Z = g.B.map((v) => P(v.x, v.y, zp)), Lv = g.B.map((v) => P(v.x, v.y, g.h / 3));
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          setPoly(lq[i], [Bp[i], Bp[j], C[j], C[i]]); vis(lq[i], fr[i + 1] && zf > 1e-4);
          setPoly(pq[i], [Bp[i], Bp[j], Z[j], Z[i]]); vis(pq[i], side[i] && zp > 1e-4);
        }
        setPoly(lq[4], C); vis(lq[4], zf > 1e-4 && q > 0.01);
        setPoly(pq[4], Z); vis(pq[4], zp > 1e-4);
        setPoly(lvl, Lv); vis(lvl, p > 0.02); vis(lv, p > 0.02); place(lv, Lv[1].x + 20, Lv[1].y);
        return { g, p };
      }

      function renderAnim(t) {
        const g = pyGeo(4, st.a, st.h);
        if (!vol) {
          draw(PYAW + 360 * ease(clamp(t / 0.8, 0, 1)), 0, true);
          okT.textContent = `s² = h² + (a/2)² → s = ${f(round2(g.s))}`;
        } else {
          draw(PYAW, ease(clamp((t - 0.1) / 0.6, 0, 1)), true);
          okT.textContent = `V_${npr} = 3 × V_${npy}`;
        }
        const p4 = clamp((t - 0.8) / 0.2, 0, 1);
        place(okT, W / 2, 14); okT.style.opacity = String(p4); vis(okT, p4 > 0);
      }
      function update() {
        pyFix(tab, st); vis(okT, false);
        const { g } = draw(PYAW, 0, false), S = round2(g.s);
        place(info, W / 2, 14); place(info2, W / 2, 32);
        sA.set(st.a, `a = ${f(st.a)}`); sH.set(st.h, `h = ${f(st.h)}`);
        const raw = { a: st.a, h: st.h };
        if (!vol) {
          info.textContent = `s = √(h² + (a/2)²) = ${f(S)}`;
          info2.textContent = `h = ${f(st.h)} · a/2 = ${f(g.inr)}`;
          api.emit('m1_', {
            a: `a = ${f(st.a)}`, h: `h = ${f(st.h)}`, half: `a/2 = ${f(g.inr)}`,
            s: `s = √(${f(st.h)}² + ${f(g.inr)}²) = ${f(S)}`, tri: `s² = h² + (a/2)² = ${f(round2(st.h * st.h))} + ${f(round2(g.inr * g.inr))} = ${f(round2(g.s * g.s))}`, res: L.res1 || ''
          }, Object.assign(raw, { s: S, half: g.inr }));
        } else {
          const B = st.a * st.a, Vb = B * st.h, Vp = g.vol;
          info.textContent = `V_${npr} = a²h = ${f(round2(Vb))}`;
          info2.textContent = `V_${npy} = ⅓ a²h = ${f(round2(Vp))}`;
          api.emit('m3_', {
            a: `a = ${f(st.a)}`, h: `h = ${f(st.h)}`, B: `${nb} = a² = ${f(round2(B))}`, Vb: `V_${npr} = ${nb} × h = ${f(round2(Vb))}`,
            Vp: `V_${npy} = ⅓ × ${nb} × h = ${f(round2(Vp))}`, ratio: `V_${npr} : V_${npy} = 3 : 1`, res: L.res3 || ''
          }, Object.assign(raw, { B, Vb: round2(Vb), Vp: round2(Vp) }));
        }
      }
      an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[tab] || L.animPlay }), renderAnim, () => update());
      const sA = pySlider(stage, L.sa || 'a', 2, 5, 0.5, (v) => { an.stop(); st.a = v; update(); });
      const sH = pySlider(stage, L.sh || 'h', 2, pyRange(tab).h[1], 0.5, (v) => { an.stop(); st.h = v; update(); });
      attachDrag(svg, hA, (p) => {
        an.stop();
        st.a = pyInvert((v) => { const g = pyGeo(4, v, st.h); return pyProj({ x: g.B[1].x, y: g.B[1].y, z: 0 }, pyCam(tab, g, PYAW)); }, p); update();
      });
      attachDrag(svg, hH, (p) => {
        an.stop();
        st.h = pyInvert((v) => { const g = pyGeo(4, st.a, v); return pyProj({ x: 0, y: 0, z: v }, pyCam(tab, g, PYAW)); }, p); update();
      });
      const reset = () => { an.stop(); st.a = 4.5; st.h = 3.5; update(); };
      stage.appendChild(resetBar(L, reset, [an.btn]));
      update();
      return () => an.kill();
    };
  }

  /** Tab 2 (tab = 1): ពន្លាពីរ៉ាមីតបាតការ៉េ · Tab 4 (tab = 3): ពន្លាពីរ៉ាមីតបាតត្រីកោណ + មាឌ */
  function mountPyNet(tab) {
    const n = tab === 1 ? 4 : 3;
    return function (stage, api, L) {
      const st = pyFix(tab, { a: 4.5, h: 3.5, u: 0 });
      const f = (v) => fm2(api, v);
      const svg = pySvg(stage, L.aria);
      const gF = el('g', {}, svg);
      const fp = Array.from({ length: n + 1 }, (_, i) => poly(gF, i === 0 ? 'rgba(148,163,184,.55)' : PFILL[(i - 1) % 4], '#1f2937', 2.2));
      const la = pyTx(svg, 'a', GREEN), ls = pyTx(svg, 's', ORANGE);
      const fl = Array.from({ length: n + 1 }, () => pyTx(svg, '', '#1f2937', 11));
      const info = Array.from({ length: tab === 3 ? 4 : 3 }, (_, i) => { const t = valText(svg, [BLUE, GREEN, RED, PURP][i], 12); t.setAttribute('text-anchor', 'start'); return t; });
      const okT = valText(svg, '#15803d', 12); okT.setAttribute('text-anchor', 'start');
      const hF = makeHandle(svg, 'fold'); hF.setAttribute('fill', ORANGE);
      const nb = L.nb || 'B', nl = L.nl || 'lat', nt = L.nt || 'tot';
      let an = null;

      function draw(u, anim) {
        const g = pyGeo(n, st.a, st.h), fit = pyNetFit(g), cam = pyNetCam(u, fit), P = (p) => pyProj(p, cam);
        const Bp = g.B.map((v) => P({ x: v.x, y: v.y, z: 0 })), Ap = g.B.map((_, i) => P(pyApex(g, i, u)));
        const faces = [Bp].concat(Bp.map((b, i) => [b, Bp[(i + 1) % n], Ap[i]]));
        faces.forEach((pts, i) => setPoly(fp[i], pts));
        gF.appendChild(fp[0]);
        faces.map((pts, i) => ({ i, d: pts.reduce((s, q) => s + q.d, 0) / pts.length })).slice(1).sort((x, y) => x.d - y.d).forEach((o) => gF.appendChild(fp[o.i]));
        const m0 = pyMid(Bp[0], Bp[1]), m1 = pyMid(Bp[1], Ap[0]);
        place(la, m0.x, m0.y + 15); place(ls, m1.x + 13, m1.y);
        const cen = (pts) => ({ x: pts.reduce((s, q) => s + q.x, 0) / pts.length, y: pts.reduce((s, q) => s + q.y, 0) / pts.length });
        faces.forEach((pts, i) => {
          const c = cen(pts); fl[i].textContent = i === 0 ? (n === 4 ? 'a²' : '√3a²/4') : '½as';
          place(fl[i], c.x, c.y - 3); vis(fl[i], u >= 0.9);
        });
        setPt(hF, Ap[0]); vis(hF, !anim);
        return { g, Bp, Ap };
      }
      const val = (g) => {
        const Sb = round2(g.area), Sl = round2(g.lat), St = round2(Sb + Sl);
        return { Sb, Sl, St, V: round2(g.vol) };
      };
      function lines(g, anim) {
        const v = val(g), tx = [`S_${nb} = ${f(v.Sb)}`, `S_${nl} = ${f(v.Sl)}`, `S_${nt} = ${f(v.St)}`];
        if (tab === 3) tx.push(`V = ${f(v.V)}`);
        info.forEach((t, i) => { t.textContent = tx[i]; place(t, 14, 16 + i * 17); vis(t, true); });
      }
      function renderAnim(t) {
        const u = ease(clamp(t / 0.85, 0, 1)), { g } = draw(u, true);
        lines(g, true);
        okT.textContent = tab === 1 ? L.netDone2 || '' : L.netDone4 || '';
        place(okT, 14, HT - 12);
        const p4 = clamp((t - 0.9) / 0.1, 0, 1); okT.style.opacity = String(p4); vis(okT, p4 > 0);
      }
      function update() {
        pyFix(tab, st); vis(okT, false);
        const { g } = draw(st.u / 100, false), v = val(g), S = round2(g.s);
        lines(g, false);
        sA.set(st.a, `a = ${f(st.a)}`); sH.set(st.h, `h = ${f(st.h)}`); sU.set(st.u, `${f(st.u)}%`);
        const raw = { a: st.a, h: st.h, u: st.u, St: v.St };
        if (tab === 1) {
          api.emit('m2_', {
            a: `a = ${f(st.a)}`, h: `h = ${f(st.h)}`, s: `s = √(h² + (a/2)²) = ${f(S)}`,
            base: `S_${nb} = a² = ${f(v.Sb)}`, lat: `S_${nl} = 4 × ½as = 2as = 2 × ${f(st.a)} × ${f(S)} = ${f(v.Sl)}`,
            tot: `S_${nt} = a² + 2as = ${f(v.Sb)} + ${f(v.Sl)} = ${f(v.St)}`, fold: `${f(st.u)}%`, res: L.res2 || ''
          }, raw);
        } else {
          api.emit('m4_', {
            a: `a = ${f(st.a)}`, h: `h = ${f(st.h)}`, r: `r = a/(2√3) = ${f(round2(g.inr))}`, s: `s = √(h² + r²) = ${f(S)}`,
            base: `S_${nb} = (√3/4)a² = ${f(v.Sb)}`, lat: `S_${nl} = 3 × ½as = ${f(v.Sl)}`,
            tot: `S_${nt} = S_${nb} + S_${nl} = ${f(v.Sb)} + ${f(v.Sl)} = ${f(v.St)}`, vol: `V = ⅓ × S_${nb} × h = ⅓ × ${f(v.Sb)} × ${f(st.h)} = ${f(v.V)}`, res: L.res4 || ''
          }, Object.assign(raw, { V: v.V }));
        }
      }
      an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[tab] || L.animPlay }), renderAnim, () => update());
      const sA = pySlider(stage, L.sa || 'a', 2, 5, 0.5, (v) => { an.stop(); st.a = v; update(); });
      const sH = pySlider(stage, L.sh || 'h', 2, pyRange(tab).h[1], 0.5, (v) => { an.stop(); st.h = v; update(); });
      const sU = pySlider(stage, L.sf || 'Unfold', 0, 100, 5, (v) => { an.stop(); st.u = v; update(); });
      attachDrag(svg, hF, (p) => {
        an.stop();
        const g = pyGeo(n, st.a, st.h), fit = pyNetFit(g);
        let best = 0, bd = Infinity;
        for (let j = 0; j <= 40; j++) {
          const u = j / 40, q = pyProj(pyApex(g, 0, u), pyNetCam(u, fit)), d = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y);
          if (d < bd) { bd = d; best = u; }
        }
        st.u = best * 100; update();
      });
      const reset = () => { an.stop(); st.a = 4.5; st.h = 3.5; st.u = 0; update(); };
      stage.appendChild(resetBar(L, reset, [an.btn]));
      update();
      return () => an.kill();
    };
  }

  Construct2D.register(ID6, withModes([mountPySolid(0), mountPyNet(1), mountPySolid(2), mountPyNet(3)]));
  Object.assign(window.Grade8B1, { pyGeo, pyProj, pyApex, pyFix, pyBad, pyNetFit, pyNetCam, pyCam, pyFront });

  /* ---------- ភាសាខ្មែរ (មេរៀនទី 17) ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [ID6]: 'ពីរ៉ាមីត៖ ធាតុនៃពីរ៉ាមីតបាតការ៉េ រូបពន្លា ផ្ទៃក្រឡា មាឌ និងពីរ៉ាមីតបាតត្រីកោណ' },
    figToggle: {
      [ID6]: {
        modes: ['1. ពីរ៉ាមីតបាតការ៉េ', '2. រូបពន្លា', '3. មាឌពីរ៉ាមីត', '4. បាតត្រីកោណ'],
        animPlay: '▶ មើលចលនា', animPlays: ['▶ មើលចលនា', '▶ ពន្លាជារូប 2D', '▶ មើលចលនា', '▶ ពន្លាជារូប 2D'],
        animStop: '⏹ បិទចលនា', animReplay: '↺ មើលម្តងទៀត',
        sa: 'ជ្រុងបាត a', sh: 'កម្ពស់ h', sf: 'ពន្លា / បត់',
        nb: 'បាត', nl: 'ចំហៀង', nt: 'សរុប', npr: 'ព្រីស', npy: 'ពីរ៉ាមីត',
        netDone2: 'រូបពន្លា = បាតការ៉េ 1 + ត្រីកោណ 4', netDone4: 'រូបពន្លា = បាតត្រីកោណ 1 + ត្រីកោណ 3',
        res1: 'ត្រីកោណកែង S-H-M មានជ្រុងកែង h និង a/2 ហើយអ៊ីប៉ូតេនុស s ដូច្នេះ s² = h² + (a/2)²',
        res2: 'រូបពន្លាមានបាតការ៉េ 1 និងត្រីកោណសមបាត្រ 4 ដូច្នេះ S = a² + 4 × ½as = a² + 2as',
        res3: 'ចាក់ពីរ៉ាមីតពេញ 3 ដងទើបពេញព្រីស ដូច្នេះ V_ពីរ៉ាមីត = ⅓ × V_ព្រីស',
        res4: 'ពីរ៉ាមីតបាតត្រីកោណមានមុខចំហៀង 3 និងបាត 1 ហើយមាឌ V = ⅓ × S_បាត × h'
      }
    },
    quiz: {
      [ID6]: { q: 'ពីរ៉ាមីតបាតការ៉េមានជ្រុងបាត $a = 6$ និងកម្ពស់ $h = 4$។ តើមាឌ $V$ ស្មើប៉ុន្មាន?', options: ['$48$', '$144$', '$24$'], answer: 0, explain: '$V = \\frac{1}{3} \\times a^2 \\times h = \\frac{1}{3} \\times 36 \\times 4 = 48$។' }
    }
  });
  GeoLab.registerLesson({
    id: ID6, section: '3d', category: 'pyramid', grade: { from: 8, to: 8 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab 1 កែឱ្យ $a = 3$ និង $h = 2$ ហើយអានកម្ពស់មុខចំហៀង $s = 2.5$' }, test: (r) => r.mode === 1 && r.a === 3 && r.h === 2 && Math.abs(r.s - 2.5) < 1e-9 },
      { text: { km: 'ក្នុង Tab 2 កែឱ្យ $a = 3$, $h = 2$ ហើយទាញ slider ពន្លាដល់ $100\\%$ ដើម្បីឱ្យ $S_{សរុប} = 24$' }, test: (r) => r.mode === 2 && r.a === 3 && r.h === 2 && r.u === 100 && Math.abs(r.St - 24) < 1e-9 },
      { text: { km: 'ក្នុង Tab 3 កែឱ្យ $a = 3$ និង $h = 4$ ដើម្បីឱ្យ $V_{ព្រីស} = 36$ និង $V_{ពីរ៉ាមីត} = 12$' }, test: (r) => r.mode === 3 && r.a === 3 && r.h === 4 && r.Vb === 36 && r.Vp === 12 },
      { text: { km: 'ក្នុង Tab 4 កែឱ្យ $a = 2$ និង $h = 3$ ហើយអានមាឌ $V \\approx 1.73$' }, test: (r) => r.mode === 4 && r.a === 2 && r.h === 3 && Math.abs(r.V - 1.73) < 1e-9 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការកែ', hint: 'ទាញចំណុចពណ៌លើរូប ឬ slider ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ ចុចប៊ូតុងចលនាដើម្បីមើលពីរ៉ាមីតបង្វិល ពន្លា ឬបំពេញ (ជួរតម្លៃប្តូរតាម Tab)',
        rows: [
          { key: 'm1_a', label: 'ជ្រុងបាត' }, { key: 'm1_h', label: 'កម្ពស់ពីរ៉ាមីត' }, { key: 'm1_half', label: 'ពាក់កណ្តាលជ្រុងបាត' }, { key: 'm1_s', label: 'កម្ពស់មុខចំហៀង' }, { key: 'm1_tri', label: 'ត្រីកោណកែង' }, { key: 'm1_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm2_a', label: 'ជ្រុងបាត' }, { key: 'm2_h', label: 'កម្ពស់ពីរ៉ាមីត' }, { key: 'm2_s', label: 'កម្ពស់មុខចំហៀង' }, { key: 'm2_base', label: 'ក្រឡាផ្ទៃបាត' }, { key: 'm2_lat', label: 'ក្រឡាផ្ទៃចំហៀង' }, { key: 'm2_tot', label: 'ក្រឡាផ្ទៃសរុប' }, { key: 'm2_fold', label: 'ពន្លា' }, { key: 'm2_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm3_a', label: 'ជ្រុងបាត' }, { key: 'm3_h', label: 'កម្ពស់' }, { key: 'm3_B', label: 'ក្រឡាផ្ទៃបាត' }, { key: 'm3_Vb', label: 'មាឌព្រីស' }, { key: 'm3_Vp', label: 'មាឌពីរ៉ាមីត' }, { key: 'm3_ratio', label: 'ផលធៀប' }, { key: 'm3_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm4_a', label: 'ជ្រុងបាត' }, { key: 'm4_h', label: 'កម្ពស់ពីរ៉ាមីត' }, { key: 'm4_r', label: 'កាំរង្វង់ចារឹកបាត' }, { key: 'm4_s', label: 'កម្ពស់មុខចំហៀង' }, { key: 'm4_base', label: 'ក្រឡាផ្ទៃបាត' }, { key: 'm4_lat', label: 'ក្រឡាផ្ទៃចំហៀង' }, { key: 'm4_tot', label: 'ក្រឡាផ្ទៃសរុប' }, { key: 'm4_vol', label: 'មាឌ' }, { key: 'm4_res', label: 'សេចក្តីសន្និដ្ឋាន' }
        ]
      }
    },
    text: {
      km: {
        title: 'ពីរ៉ាមីត និងរូបពន្លា (មេរៀនទី 17)',
        intro: 'មេរៀននេះសិក្សាពីរ៉ាមីតបាតការ៉េ និងបាតត្រីកោណសម័ង្ស៖ ធាតុ ($h$, $a/2$, $s$) រូបពន្លា ក្រឡាផ្ទៃ និងមាឌ $V = \\frac{1}{3} \\times B \\times h$។ កែ $a$ និង $h$ ដោយទាញចំណុច ឬ slider រួចចុចប៊ូតុងចលនាក្នុងគ្រប់ Tab។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab 1៖ កែ $a$ និង $h$ ហើយមើលត្រីកោណកែងខាងក្នុងដែលមានជ្រុង $h$, $a/2$ និងអ៊ីប៉ូតេនុស $s = \\sqrt{h^2 + (a/2)^2}$។',
          'Tab 2៖ ទាញ slider «ពន្លា / បត់» ឬចុចប៊ូតុងចលនា ដើម្បីលាមុខត្រីកោណ 4 ចេញជារូប 2D ហើយអាន $S = a^2 + 2as$។',
          'Tab 3៖ មើលពីរ៉ាមីតក្នុងព្រីសដែលមានបាត និងកម្ពស់ដូចគ្នា ហើយចុចចលនាដើម្បីចាក់ពីរ៉ាមីតចូលព្រីស (បានតែ $\\frac{1}{3}$)។',
          'Tab 4៖ កែពីរ៉ាមីតបាតត្រីកោណសម័ង្ស ហើយពន្លាជារូប 2D (បាត 1 + មុខចំហៀង 3) រួចអានក្រឡាផ្ទៃ និងមាឌ។'
        ],
        property: 'ពីរ៉ាមីតបាតការ៉េ៖ $s = \\sqrt{h^2 + (a/2)^2}$, $S_{បាត} = a^2$, $S_{ចំហៀង} = 2as$, $S_{សរុប} = a^2 + 2as$។ មាឌពីរ៉ាមីត $V = \\frac{1}{3} \\times B \\times h$ (ស្មើ $\\frac{1}{3}$ នៃព្រីសដែលមានបាត និងកម្ពស់ដូចគ្នា)។ បាតត្រីកោណសម័ង្ស៖ $B = \\frac{\\sqrt{3}}{4}a^2$។',
        facts: [
          ['កម្ពស់មុខចំហៀង (បាតការ៉េ)', '$s = \\sqrt{h^2 + (a/2)^2}$'],
          ['ក្រឡាផ្ទៃសរុប (បាតការ៉េ)', '$S = a^2 + 2as$'],
          ['មាឌពីរ៉ាមីត', '$V = \\frac{1}{3} \\times B \\times h$'],
          ['ក្រឡាបាតត្រីកោណសម័ង្ស', '$B = \\frac{\\sqrt{3}}{4}a^2$']
        ],
        summary: [
          'ក្នុងពីរ៉ាមីតបាតការ៉េ ត្រីកោណកែងដែលមានជ្រុង $h$, $a/2$ និងអ៊ីប៉ូតេនុស $s$ ផ្តល់ $s = \\sqrt{h^2 + (a/2)^2}$។',
          'រូបពន្លាមានបាត 1 និងមុខត្រីកោណសមបាត្រ ដូច្នេះ $S = a^2 + 2as$ (បាតការ៉េ)។',
          'មាឌពីរ៉ាមីតស្មើ $\\frac{1}{3}$ នៃមាឌព្រីសដែលមានបាត $B$ និងកម្ពស់ $h$ ដូចគ្នា ដូច្នេះ $V = \\frac{1}{3}Bh$។',
          'ពីរ៉ាមីតបាតត្រីកោណសម័ង្សមានមុខចំហៀង 3 ហើយ $V = \\frac{1}{3} \\times S_{បាត} \\times h$។'
        ],
        realLife: 'ពីរ៉ាមីតអេស៊ីប ដំបូលរាងពីរ៉ាមីត និងប្រអប់កាដូរាងពីរ៉ាមីត សុទ្ធតែប្រើរូបមន្តក្រឡាផ្ទៃ និងមាឌពីរ៉ាមីត ដើម្បីគណនាសម្ភារៈ និងចំណុះ។'
      }
    }
  });
  /* ---------- English (Lesson 17) ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [ID6]: 'Pyramids: elements of a square pyramid, net, surface area, volume and the triangular pyramid' },
    figToggle: {
      [ID6]: {
        modes: ['1. Square pyramid', '2. Net & area', '3. Volume', '4. Triangular base'],
        animPlay: '▶ Animate', animPlays: ['▶ Animate', '▶ Unfold Net', '▶ Animate', '▶ Unfold Net'],
        animStop: '⏹ Stop animation', animReplay: '↺ Replay',
        sa: 'Base side a', sh: 'Height h', sf: 'Unfold / Fold',
        nb: 'base', nl: 'lateral', nt: 'total', npr: 'prism', npy: 'pyramid',
        netDone2: 'Net = 1 square base + 4 triangles', netDone4: 'Net = 1 triangular base + 3 triangles',
        res1: 'The right triangle S-H-M has legs h and a/2 and hypotenuse s, so s² = h² + (a/2)²',
        res2: 'The net has 1 square base and 4 congruent isosceles triangles, so S = a² + 4 × ½as = a² + 2as',
        res3: 'Pouring the full pyramid 3 times fills the prism, so V_pyramid = ⅓ × V_prism',
        res4: 'The triangular pyramid has 3 lateral faces and 1 base, and its volume is V = ⅓ × S_base × h'
      }
    },
    quiz: {
      [ID6]: { q: 'A square pyramid has base side $a = 6$ and height $h = 4$. What is its volume $V$?', options: ['$48$', '$144$', '$24$'], answer: 0, explain: '$V = \\frac{1}{3} \\times a^2 \\times h = \\frac{1}{3} \\times 36 \\times 4 = 48$.' }
    }
  });
  GeoLab.extendLesson('en', ID6, {
    challenges: [
      'In Tab 1 set $a = 3$ and $h = 2$ and read the slant height $s = 2.5$',
      'In Tab 2 set $a = 3$, $h = 2$ and drag the unfold slider to $100\\%$ so that $S_{total} = 24$',
      'In Tab 3 set $a = 3$ and $h = 4$ so that $V_{prism} = 36$ and $V_{pyramid} = 12$',
      'In Tab 4 set $a = 2$ and $h = 3$ and read the volume $V \\approx 1.73$'
    ],
    live: {
      heading: 'Values change as you adjust', hint: 'Drag the coloured points on the figure or the sliders and watch the values below update instantly. Press the animation button to see the pyramid rotate, unfold or fill (rows change with the tab)',
      rows: [
        { key: 'm1_a', label: 'Base side' }, { key: 'm1_h', label: 'Pyramid height' }, { key: 'm1_half', label: 'Half of the base side' }, { key: 'm1_s', label: 'Slant height' }, { key: 'm1_tri', label: 'Right triangle' }, { key: 'm1_res', label: 'Conclusion' },
        { key: 'm2_a', label: 'Base side' }, { key: 'm2_h', label: 'Pyramid height' }, { key: 'm2_s', label: 'Slant height' }, { key: 'm2_base', label: 'Base area' }, { key: 'm2_lat', label: 'Lateral area' }, { key: 'm2_tot', label: 'Total surface area' }, { key: 'm2_fold', label: 'Unfolded' }, { key: 'm2_res', label: 'Conclusion' },
        { key: 'm3_a', label: 'Base side' }, { key: 'm3_h', label: 'Height' }, { key: 'm3_B', label: 'Base area' }, { key: 'm3_Vb', label: 'Prism volume' }, { key: 'm3_Vp', label: 'Pyramid volume' }, { key: 'm3_ratio', label: 'Ratio' }, { key: 'm3_res', label: 'Conclusion' },
        { key: 'm4_a', label: 'Base side' }, { key: 'm4_h', label: 'Pyramid height' }, { key: 'm4_r', label: 'Inradius of the base' }, { key: 'm4_s', label: 'Slant height' }, { key: 'm4_base', label: 'Base area' }, { key: 'm4_lat', label: 'Lateral area' }, { key: 'm4_tot', label: 'Total surface area' }, { key: 'm4_vol', label: 'Volume' }, { key: 'm4_res', label: 'Conclusion' }
      ]
    },
    text: {
      title: 'Pyramids and Nets (Lesson 17)',
      intro: 'This lesson studies the square pyramid and the equilateral-triangle pyramid: its elements ($h$, $a/2$, $s$), net, surface area and volume $V = \\frac{1}{3} \\times B \\times h$. Change $a$ and $h$ by dragging a point or a slider, then press the animation button in every tab.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: change $a$ and $h$ and watch the inner right triangle with legs $h$, $a/2$ and hypotenuse $s = \\sqrt{h^2 + (a/2)^2}$.',
        'Tab 2: drag the "Unfold / Fold" slider or press the animation button to unfold the 4 triangles into a 2D net, and read $S = a^2 + 2as$.',
        'Tab 3: see the pyramid inside the prism with the same base and height, and press the animation to pour the pyramid into the prism (it fills only $\\frac{1}{3}$).',
        'Tab 4: change the equilateral-triangle pyramid, unfold it into a 2D net (1 base + 3 lateral faces), then read the area and the volume.'
      ],
      property: 'Square pyramid: $s = \\sqrt{h^2 + (a/2)^2}$, $S_{base} = a^2$, $S_{lateral} = 2as$, $S_{total} = a^2 + 2as$. Pyramid volume $V = \\frac{1}{3} \\times B \\times h$ (one third of the prism with the same base and height). Equilateral-triangle base: $B = \\frac{\\sqrt{3}}{4}a^2$.',
      facts: [
        ['Slant height (square base)', '$s = \\sqrt{h^2 + (a/2)^2}$'],
        ['Total surface area (square base)', '$S = a^2 + 2as$'],
        ['Pyramid volume', '$V = \\frac{1}{3} \\times B \\times h$'],
        ['Area of an equilateral-triangle base', '$B = \\frac{\\sqrt{3}}{4}a^2$']
      ],
      summary: [
        'In a square pyramid the right triangle with legs $h$, $a/2$ and hypotenuse $s$ gives $s = \\sqrt{h^2 + (a/2)^2}$.',
        'The net has one base and congruent isosceles triangles, so $S = a^2 + 2as$ (square base).',
        'The volume of a pyramid is $\\frac{1}{3}$ of the prism with the same base $B$ and height $h$, so $V = \\frac{1}{3}Bh$.',
        'An equilateral-triangle pyramid has 3 lateral faces, and $V = \\frac{1}{3} \\times S_{base} \\times h$.'
      ],
      realLife: 'The Egyptian pyramids, pyramid-shaped roofs and pyramid gift boxes all use the surface-area and volume formulas of a pyramid to work out materials and capacity.'
    }
  });
  /* =====================================================================
     មេរៀនទី ១៨៖ ព្រីសត្រង់បាតត្រីកោណ (triangular-prism-g8) — ៤ របៀប (មានចលនា + slider/handle គ្រប់ Tab):
       ១) ធាតុព្រីស (មុខ 5, ទ្រនុង 9, កំពូល 6)   ២) រូបពន្លា + ផ្ទៃក្រឡា (បត់ជុំវិញគែមបញ្ឈរ/ផ្តេក)
       ៣) មាឌ V = S_បាត × L (រុញបាតតាមបណ្តោយ L)   ៤) កាត់ប្រលេឡេពីប៉ែតកែងតាមអង្កត់ទ្រូង → ព្រីស 2 ប៉ុនគ្នា
     3D projection ដោយ SVG (pyProj/pyFront ពីមេរៀនទី 17) · k បត់បែន (fit) ហើយ handle ស្វែងរកតម្លៃជិតបំផុត · លេខ 0–9 ជានិច្ច
     ===================================================================== */
  const ID7 = 'triangular-prism-g8';
  const PRFILL = ['rgba(251,146,60,.42)', 'rgba(251,146,60,.42)', 'rgba(96,165,250,.38)', 'rgba(52,211,153,.38)', 'rgba(167,139,250,.40)'];
  const PRGMAX = 0.7;                                               // ចម្ងាយញែកព្រីសនីមួយៗ (ឯកតា) ក្នុង Tab 4
  const prR = (tab) => (tab === 3 ? { a: [2, 5], b: [2, 5], L: [2, 5] } : { b: [2, 6], ht: [2, 4], L: [2, 5] });
  const prDef = (tab) => (tab === 3 ? { a: 5, b: 4, L: 4, u: 0 } : { b: 6, ht: 4, L: 3, u: 0 });
  function prFix(tab, st) {
    const r = prR(tab);
    Object.keys(r).forEach((k) => { st[k] = clamp(half(+st[k] || r[k][0]), r[k][0], r[k][1]); });
    st.u = clamp(Math.round((+st.u || 0) / 5) * 5, 0, 100);
    return st;
  }
  /** ព្រីសត្រង់បាតត្រីកោណសមបាត្រ: បាត b, កម្ពស់ត្រីកោណ ht, កម្ពស់ព្រីស L, ជ្រុងទ្រេត s */
  function prGeo(b, ht, L) {
    const s = Math.hypot(b / 2, ht), P = b + 2 * s, Sb = (b * ht) / 2;
    return { b, ht, L, s, P, Sb, Sl: P * L, St: 2 * Sb + P * L, V: Sb * L, T: [{ x: -b / 2, y: -ht / 2 }, { x: b / 2, y: -ht / 2 }, { x: 0, y: ht / 2 }] };
  }
  const prCub = (a, b, L) => ({ a, b, L, Vc: a * b * L, Vp: (a * b * L) / 2, Sb: (a * b) / 2, d: Math.hypot(a, b) });
  const prV = (T, z0, z1, off) => ({ bot: T.map((t) => ({ x: t.x + (off ? off.x : 0), y: t.y + (off ? off.y : 0), z: z0 })), top: T.map((t) => ({ x: t.x + (off ? off.x : 0), y: t.y + (off ? off.y : 0), z: z1 })) });
  /** ត្រីកោណកែង 2 នៃប្រលេឡេពីប៉ែតកែង (កាត់តាមអង្កត់ទ្រូងបាត) + វ៉ិចទ័រកែងនឹងអង្កត់ទ្រូង */
  function prHalves(c, sep) {
    const a = c.a, b = c.b, nx = -b / c.d, ny = a / c.d, g = PRGMAX * sep;
    return [
      prV([{ x: -a / 2, y: -b / 2 }, { x: a / 2, y: -b / 2 }, { x: a / 2, y: b / 2 }], 0, c.L, { x: -g * nx, y: -g * ny }),
      prV([{ x: -a / 2, y: -b / 2 }, { x: a / 2, y: b / 2 }, { x: -a / 2, y: b / 2 }], 0, c.L, { x: g * nx, y: g * ny })
    ];
  }
  /** ព្រីសបត់/ពន្លា u ∈ [0, 1]: មុខចំហៀងកណ្តាល (b × L) ថេរ; មុខ s × L ពីរបត់ជុំវិញគែមបញ្ឈរ; ត្រីកោណ 2 បត់ជុំវិញគែមផ្តេក */
  function prFold(g, u) {
    const { b, ht, L, s } = g, y0 = -ht / 2, psi = Math.atan2(ht, -b / 2) * (1 - u), th = (Math.PI / 2) * (1 - u);
    const face = (X, dir, ang) => { const x = X + dir * s * Math.cos(ang), y = y0 + dir * s * Math.sin(ang); return [{ x: X, y: y0, z: 0 }, { x, y, z: 0 }, { x, y, z: L }, { x: X, y: y0, z: L }]; };
    return [
      [{ x: -b / 2, y: y0, z: 0 }, { x: b / 2, y: y0, z: 0 }, { x: b / 2, y: y0, z: L }, { x: -b / 2, y: y0, z: L }],
      face(b / 2, 1, psi), face(-b / 2, -1, -psi),
      [{ x: -b / 2, y: y0, z: L }, { x: b / 2, y: y0, z: L }, { x: 0, y: y0 + ht * Math.sin(th), z: L + ht * Math.cos(th) }],
      [{ x: -b / 2, y: y0, z: 0 }, { x: b / 2, y: y0, z: 0 }, { x: 0, y: y0 + ht * Math.sin(th), z: -ht * Math.cos(th) }]
    ];
  }
  /** cam ទូទៅ: ដាក់រូបនៅកណ្តាល idle (75% ទទឹង) ហើយបន្ថយ k ឱ្យគ្រប់ frame បង្វិល / ចំណុចបន្ថែម នៅក្នុង viewBox */
  function prFit(pts, frames, extra) {
    const zs = pts.map((p) => p.z), oz = (Math.min(...zs) + Math.max(...zs)) / 2;
    const box = (arr, yaw, pitch) => arr.map((p) => pyProj(p, { yaw, pitch, k: 1, cx: 0, cy: 0, oz }));
    const q0 = box(pts, PYAW, PPITCH), xs = q0.map((q) => q.x), ys = q0.map((q) => q.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    let k = Math.min((0.75 * W) / Math.max(x1 - x0, 1e-6), (0.9 * HT) / Math.max(y1 - y0, 1e-6));
    const lim = (qs) => qs.forEach((q) => { const dx = Math.abs(q.x - mx), dy = Math.abs(q.y - my); if (dx > 1e-9) k = Math.min(k, (0.47 * W) / dx); if (dy > 1e-9) k = Math.min(k, (0.47 * HT) / dy); });
    (frames || []).forEach((f) => lim(box(pts, f.yaw, f.pitch)));
    if (extra) lim(box(extra, PYAW, PPITCH));
    return { yaw: PYAW, pitch: PPITCH, k, cx: W / 2 - k * mx, cy: HT / 2 - k * my, oz };
  }
  const prRot = (p) => ({ yaw: PYAW + 360 * p, pitch: PPITCH * Math.cos(2 * Math.PI * p) });   // បង្វិលពេញ 1 ជុំ + មើលពីលើ → ពីក្រោម → ពីលើ
  /** បង្រួម cam ដោយរក្សាកណ្តាល viewBox ឱ្យគ្រប់ចំណុចនៅក្នុង viewBox (ប្រើពេលបង្វិល — zoom តិចៗ) */
  function prShrink(cam, pts) {
    let s = 1;
    pts.forEach((p) => { const q = pyProj(p, cam), dx = Math.abs(q.x - W / 2), dy = Math.abs(q.y - HT / 2); if (dx > 1e-9) s = Math.min(s, (0.47 * W) / dx); if (dy > 1e-9) s = Math.min(s, (0.47 * HT) / dy); });
    return Object.assign({}, cam, { k: cam.k * s, cx: W / 2 + s * (cam.cx - W / 2), cy: HT / 2 + s * (cam.cy - HT / 2) });
  }
  const prPts = (g) => g.T.map((t) => ({ x: t.x, y: t.y, z: 0 })).concat(g.T.map((t) => ({ x: t.x, y: t.y, z: g.L })));
  /** cam idle នៃ Tab 1, 3, 4 (tab = 0, 2, 3) */
  function prCamFor(tab, st0) {
    const st = prFix(tab, Object.assign({}, st0));
    if (tab === 3) {
      const c = prCub(st.a, st.b, st.L), hv = prHalves(c, 1), ex = [];
      hv.forEach((v) => v.bot.concat(v.top).forEach((p) => ex.push(p)));
      const cor = [];
      [-1, 1].forEach((i) => [-1, 1].forEach((j) => [0, c.L].forEach((z) => cor.push({ x: (i * c.a) / 2, y: (j * c.b) / 2, z }))));
      return prFit(cor, [], ex);
    }
    const g = prGeo(st.b, st.ht, st.L);
    return prFit(prPts(g), [], null);
  }
  function prHandlePos(tab, st0, key) {
    const st = prFix(tab, Object.assign({}, st0)), cam = prCamFor(tab, st);
    let p;
    if (tab === 3) p = key === 'a' ? { x: st.a / 2, y: -st.b / 2, z: 0 } : key === 'b' ? { x: st.a / 2, y: st.b / 2, z: 0 } : { x: -st.a / 2, y: -st.b / 2, z: st.L };
    else p = key === 'b' ? { x: st.b / 2, y: -st.ht / 2, z: 0 } : key === 'ht' ? { x: 0, y: st.ht / 2, z: st.L } : { x: -st.b / 2, y: -st.ht / 2, z: st.L };
    return pyProj(p, cam);
  }
  /** តម្លៃ half-step នៃ param key ដែល handle ជិត p បំផុត (ប្រើជំនួស pyInvert ព្រោះ k បត់បែន) */
  function prSearch(tab, st, key, p) {
    const r = prR(tab)[key]; let best = r[0], bd = Infinity;
    for (let v = r[0]; v <= r[1] + 1e-9; v += 0.5) {
      const q = prHandlePos(tab, Object.assign({}, st, { [key]: v }), key), d = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y);
      if (d < bd) { bd = d; best = v; }
    }
    return best;
  }
  function prNetFit(g) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let j = 0; j <= 20; j++) {
      const u = j / 20, cam = { yaw: PYAW * (1 - u), pitch: PPITCH * (1 - u), k: 1, cx: 0, cy: 0, oz: g.L / 2 };
      prFold(g, u).forEach((f) => f.forEach((p) => { const q = pyProj(p, cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }));
    }
    const k = Math.min((0.8 * W) / (x1 - x0), (0.93 * HT) / (y1 - y0));
    return { k, cx: W / 2 - (k * (x0 + x1)) / 2, cy: HT / 2 - (k * (y0 + y1)) / 2, oz: g.L / 2 };
  }
  const prNetCam = (u, fit) => ({ yaw: PYAW * (1 - u), pitch: PPITCH * (1 - u), k: fit.k, cx: fit.cx, cy: fit.cy, oz: fit.oz });
  /** ចំនួនចំណុចក្រៅ viewBox (រូប + ផ្លូវបង្វិល/ពន្លា/ញែក) — សម្រាប់តេស្ត */
  function prBad(tab, st0) {
    const st = prFix(tab, Object.assign({}, st0));
    let bad = 0;
    const chk = (q) => { if (!(q.x >= 0 && q.x <= W && q.y >= 0 && q.y <= HT)) bad++; };
    if (tab === 1) {
      const g = prGeo(st.b, st.ht, st.L), fit = prNetFit(g);
      for (let j = 0; j <= 20; j++) { const cam = prNetCam(j / 20, fit); prFold(g, j / 20).forEach((f) => f.forEach((p) => chk(pyProj(p, cam)))); }
      return bad;
    }
    const cam = prCamFor(tab, st);
    if (tab === 3) {
      const c = prCub(st.a, st.b, st.L);
      [0, 0.5, 1].forEach((sp) => prHalves(c, sp).forEach((v) => v.bot.concat(v.top).forEach((p) => chk(pyProj(p, cam)))));
      return bad;
    }
    const g = prGeo(st.b, st.ht, st.L), fr = tab === 0 ? Array.from({ length: 37 }, (_, i) => prRot(i / 36)) : [{ yaw: PYAW, pitch: PPITCH }];
    fr.forEach((f) => { const c2 = tab === 0 ? prShrink(Object.assign({}, cam, f), prPts(g)) : cam; prPts(g).forEach((p) => chk(pyProj(p, c2))); });
    return bad;
  }
  /** ព្រីសត្រីកោណ 1 ដុំ (5 មុខ + 9 ទ្រនុង): មុខខាងក្រោយលាក់ ទ្រនុងខាងក្រោយបន្ទាត់ដាច់ */
  function prSolid(parent, fills, lw, ecol) {
    const g = el('g', {}, parent);
    const fp = fills.map((c) => poly(g, c, 'none', 0));
    const pe = Array.from({ length: 9 }, () => line(g, ecol || '#1f2937', lw || 2.6));
    const sub = (p, q) => ({ x: p.x - q.x, y: p.y - q.y, z: p.z - q.z });
    const avg = (a) => ({ x: a.reduce((s, p) => s + p.x, 0) / a.length, y: a.reduce((s, p) => s + p.y, 0) / a.length, z: a.reduce((s, p) => s + p.z, 0) / a.length });
    return {
      g,
      set(V, cam) {
        const cen = avg(V.bot.concat(V.top)), faces = [V.bot, V.top];
        for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; faces.push([V.bot[i], V.bot[j], V.top[j], V.top[i]]); }
        const fr = faces.map((f) => {
          const a = sub(f[1], f[0]), b = sub(f[2], f[0]), fc = sub(avg(f), cen);
          let n = { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x };
          if (n.x * fc.x + n.y * fc.y + n.z * fc.z < 0) n = { x: -n.x, y: -n.y, z: -n.z };
          return pyFront(cam, n.x, n.y, n.z);
        });
        const Pb = V.bot.map((p) => pyProj(p, cam)), Pt = V.top.map((p) => pyProj(p, cam));
        faces.forEach((f, i) => { setPoly(fp[i], f.map((p) => pyProj(p, cam))); vis(fp[i], fr[i]); });
        for (let i = 0; i < 3; i++) {
          const j = (i + 1) % 3;
          setLine(pe[i], Pb[i], Pb[j]); pyDash(pe[i], !fr[0] && !fr[2 + i]);
          setLine(pe[3 + i], Pt[i], Pt[j]); pyDash(pe[3 + i], !fr[1] && !fr[2 + i]);
          setLine(pe[6 + i], Pb[i], Pt[i]); pyDash(pe[6 + i], !fr[2 + ((i + 2) % 3)] && !fr[2 + i]);
        }
        return { Pb, Pt, d: Pb.concat(Pt).reduce((s, q) => s + q.d, 0) / 6 };
      },
      show(on) { vis(g, on); }
    };
  }
  const prCen = (pts) => ({ x: pts.reduce((s, q) => s + q.x, 0) / pts.length, y: pts.reduce((s, q) => s + q.y, 0) / pts.length });
  /** ទ្រនុង slider + handle រួម: param key ក្នុង tab */
  function prHandles(svg, tab, st, an, update, specs) {
    return specs.map((sp) => {
      const h = makeHandle(svg, sp.key); h.setAttribute('fill', sp.col);
      attachDrag(svg, h, (p) => { an.stop(); st[sp.key] = prSearch(tab, st, sp.key, p); update(); });
      return h;
    });
  }

  /** Tab 1 (tab = 0): ធាតុព្រីស · Tab 3 (tab = 2): មាឌ V = S_បាត × L */
  function mountPrSolid(tab) {
    return function (stage, api, L) {
      const vol = tab === 2, st = prFix(tab, prDef(tab));
      const f = (v) => fm2(api, v);
      const svg = pySvg(stage, L.aria);
      const base = prSolid(svg, vol ? ['none', 'none', 'none', 'none', 'none'] : PRFILL, vol ? 2 : 2.6, vol ? '#94a3b8' : '#1f2937');
      const slices = vol ? Array.from({ length: 9 }, () => poly(svg, 'rgba(14,165,233,.16)', '#0284c7', 1.3)) : [];
      const sweep = vol ? prSolid(svg, ['rgba(251,146,60,.5)', 'rgba(251,146,60,.55)', 'rgba(14,165,233,.36)', 'rgba(14,165,233,.36)', 'rgba(14,165,233,.36)'], 2.6) : null;
      const hline = line(svg, RED, 2.4, { 'stroke-dasharray': '6 4' });
      const lb = pyTx(svg, 'b', BLUE), lh = pyTx(svg, 'h_t', RED), lL = pyTx(svg, 'L', GREEN), lS = vol ? pyTx(svg, `S_${L.nb || 'base'}`, ORANGE, 12) : null;
      const info = [RED, BLUE, GREEN].map((c) => valText(svg, c, 13)), okT = valText(svg, '#15803d', 14);
      const hs = prHandles(svg, tab, st, { stop: () => an.stop() }, () => update(), [{ key: 'b', col: BLUE }, { key: 'ht', col: RED }, { key: 'L', col: GREEN }]);
      const nb = L.nb || 'base', npr = L.npr || 'prism', nF = L.nF || 'faces', nE = L.nE || 'edges', nV = L.nV || 'vertices';
      let an = null;

      function draw(cam, zc, ns, anim) {
        const g = prGeo(st.b, st.ht, st.L), V = prV(g.T, 0, g.L), P = (p) => pyProj(p, cam);
        const r = base.set(V, cam);
        const T = V.top, B = V.bot;
        setLine(hline, P(T[2]), P({ x: 0, y: -g.ht / 2, z: g.L }));
        setPt(hs[0], r.Pb[1]); setPt(hs[1], r.Pt[2]); setPt(hs[2], r.Pt[0]);
        hs.forEach((h) => vis(h, !anim));
        const m1 = pyMid(r.Pb[0], r.Pb[1]), m2 = pyMid(P(T[2]), P({ x: 0, y: -g.ht / 2, z: g.L })), m3 = pyMid(r.Pb[0], r.Pt[0]);
        place(lb, m1.x, m1.y + 15); place(lh, m2.x + 16, m2.y); place(lL, m3.x - 12, m3.y);
        if (vol) {
          const sv = prV(g.T, 0, Math.max(zc, 1e-9));
          vis(sweep.g, zc > 1e-6);
          if (zc > 1e-6) sweep.set(sv, cam);
          slices.forEach((s, j) => { const z = (g.L * (j + 1)) / 10; setPoly(s, B.map((p) => P({ x: p.x, y: p.y, z }))); vis(s, ns && z < zc - 1e-9); });
          const c = prCen(r.Pb); place(lS, c.x, c.y + 4);
        }
        return { g, r };
      }
      const camOf = () => prCamFor(tab, st);
      function renderAnim(t) {
        const g = prGeo(st.b, st.ht, st.L), cam = camOf();
        if (!vol) {
          const p = ease(clamp(t / 0.8, 0, 1)), rr = prRot(p);
          draw(prShrink(Object.assign({}, cam, rr), prPts(g)), 0, false, true);
          okT.textContent = `${nV} 6 − ${nE} 9 + ${nF} 5 = 2`;
          info[0].textContent = `${nF} = 5`; info[1].textContent = `${nE} = 9`; info[2].textContent = `${nV} = 6`;
        } else {
          const zc = g.L * ease(clamp((t - 0.05) / 0.7, 0, 1));
          draw(cam, zc, true, true);
          info[0].textContent = `S_${nb} = ${f(round2(g.Sb))}`; info[1].textContent = `L = ${f(round2(zc))}`; info[2].textContent = `V = ${f(round2(g.Sb))} × ${f(round2(zc))} = ${f(round2(g.Sb * zc))}`;
          okT.textContent = `V = ${f(round2(g.Sb))} × ${f(g.L)} = ${f(round2(g.V))}`;
        }
        info.forEach((n, i) => { place(n, W / 2, 14 + i * 17); vis(n, true); });
        const p4 = clamp((t - 0.88) / 0.12, 0, 1);
        place(okT, W / 2, HT - 12); okT.style.opacity = String(p4); vis(okT, p4 > 0);
      }
      function update() {
        prFix(tab, st); vis(okT, false);
        const { g } = draw(camOf(), st.L, false, false), raw = { b: st.b, ht: st.ht, L: st.L };
        info.forEach((n, i) => { place(n, W / 2, 14 + i * 17); vis(n, true); });
        sB.set(st.b, `b = ${f(st.b)}`); sT.set(st.ht, `h_t = ${f(st.ht)}`); sL.set(st.L, `L = ${f(st.L)}`);
        if (!vol) {
          info[0].textContent = `b = ${f(st.b)} · h_t = ${f(st.ht)} · L = ${f(st.L)}`;
          info[1].textContent = `${nF} = 5 · ${nE} = 9 · ${nV} = 6`; info[2].textContent = `${nV} − ${nE} + ${nF} = 6 − 9 + 5 = 2`;
          api.emit('m1_', {
            b: `b = ${f(st.b)}`, ht: `h_t = ${f(st.ht)}`, L: `L = ${f(st.L)}`, faces: `${nF} = 5 = 2 + 3`, edges: `${nE} = 9 = 3 × 3`, verts: `${nV} = 6 = 2 × 3`,
            euler: `${nV} − ${nE} + ${nF} = 6 − 9 + 5 = 2`, res: L.res1 || ''
          }, Object.assign(raw, { F: 5, E: 9, V: 6 }));
        } else {
          const Sb = round2(g.Sb), Vv = round2(g.V);
          info[0].textContent = `S_${nb} = ½ × b × h_t = ${f(Sb)}`; info[1].textContent = `L = ${f(st.L)}`; info[2].textContent = `V_${npr} = S_${nb} × L = ${f(Vv)}`;
          api.emit('m3_', {
            b: `b = ${f(st.b)}`, ht: `h_t = ${f(st.ht)}`, L: `L = ${f(st.L)}`, base: `S_${nb} = ½ × b × h_t = ½ × ${f(st.b)} × ${f(st.ht)} = ${f(Sb)}`,
            V: `V_${npr} = S_${nb} × L = ${f(Sb)} × ${f(st.L)} = ${f(Vv)}`, res: L.res3 || ''
          }, Object.assign(raw, { Sb, V: Vv }));
        }
      }
      an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[tab] || L.animPlay }), renderAnim, () => update());
      const sB = pySlider(stage, L.sb || 'b', 2, 6, 0.5, (v) => { an.stop(); st.b = v; update(); });
      const sT = pySlider(stage, L.st || 'h_t', 2, 4, 0.5, (v) => { an.stop(); st.ht = v; update(); });
      const sL = pySlider(stage, L.sl || 'L', 2, 5, 0.5, (v) => { an.stop(); st.L = v; update(); });
      stage.appendChild(resetBar(L, () => { an.stop(); Object.assign(st, prDef(tab)); update(); }, [an.btn]));
      update();
      return () => an.kill();
    };
  }

  /** Tab 2 (tab = 1): ពន្លាព្រីស 3D → 2D (ចតុកោណកែង 3 + ត្រីកោណ 2) + ក្រឡាផ្ទៃ */
  function mountPrNet(stage, api, L) {
    const tab = 1, st = prFix(tab, prDef(tab));
    const f = (v) => fm2(api, v);
    const svg = pySvg(stage, L.aria);
    const gF = el('g', {}, svg), FILL = ['rgba(96,165,250,.45)', 'rgba(52,211,153,.45)', 'rgba(167,139,250,.45)', 'rgba(251,146,60,.5)', 'rgba(251,146,60,.5)'];
    const fp = FILL.map((c) => poly(gF, c, '#1f2937', 2.2));
    const fl = ['b × L', 's × L', 's × L', '½ b h_t', '½ b h_t'].map((s) => pyTx(svg, s, '#1f2937', 11));
    const info = [BLUE, GREEN, RED].map((c) => { const t = valText(svg, c, 12); t.setAttribute('text-anchor', 'start'); return t; });
    const okT = valText(svg, '#15803d', 12); okT.setAttribute('text-anchor', 'start');
    const hF = makeHandle(svg, 'fold'); hF.setAttribute('fill', ORANGE);
    const nb = L.nb || 'base', nl = L.nl || 'lat', nt = L.nt || 'tot';
    let an = null;
    function draw(u, anim) {
      const g = prGeo(st.b, st.ht, st.L), fit = prNetFit(g), cam = prNetCam(u, fit), F = prFold(g, u).map((fc) => fc.map((p) => pyProj(p, cam)));
      F.forEach((pts, i) => setPoly(fp[i], pts));
      F.map((pts, i) => ({ i, d: pts.reduce((s, q) => s + q.d, 0) / pts.length })).sort((x, y) => x.d - y.d).forEach((o) => gF.appendChild(fp[o.i]));
      F.forEach((pts, i) => { const c = prCen(pts); place(fl[i], c.x, c.y - 3); vis(fl[i], u >= 0.9); });
      setPt(hF, F[1][2]); vis(hF, !anim);
      return { g };
    }
    const lines = (g) => {
      const tx = [`S_${nb} = ½ × b × h_t = ${f(round2(g.Sb))}`, `S_${nl} = P × L = ${f(round2(g.Sl))}`, `S_${nt} = 2 × S_${nb} + S_${nl} = ${f(round2(g.St))}`];
      info.forEach((t, i) => { t.textContent = tx[i]; place(t, 14, 16 + i * 17); vis(t, true); });
    };
    function renderAnim(t) {
      const { g } = draw(ease(clamp(t / 0.85, 0, 1)), true);
      lines(g); okT.textContent = L.netDone || ''; place(okT, 14, HT - 12);
      const p4 = clamp((t - 0.9) / 0.1, 0, 1); okT.style.opacity = String(p4); vis(okT, p4 > 0);
    }
    function update() {
      prFix(tab, st); vis(okT, false);
      const { g } = draw(st.u / 100, false), Sb = round2(g.Sb), Sl = round2(g.Sl), St = round2(g.St), S = round2(g.s), P = round2(g.P);
      lines(g);
      sB.set(st.b, `b = ${f(st.b)}`); sT.set(st.ht, `h_t = ${f(st.ht)}`); sL.set(st.L, `L = ${f(st.L)}`); sU.set(st.u, `${f(st.u)}%`);
      api.emit('m2_', {
        b: `b = ${f(st.b)}`, ht: `h_t = ${f(st.ht)}`, L: `L = ${f(st.L)}`, s: `s = √((b/2)² + h_t²) = ${f(S)}`, P: `P = b + 2s = ${f(st.b)} + 2 × ${f(S)} = ${f(P)}`,
        base: `S_${nb} = ½ × b × h_t = ${f(Sb)}`, lat: `S_${nl} = P × L = ${f(P)} × ${f(st.L)} = ${f(Sl)}`,
        tot: `S_${nt} = 2 × S_${nb} + S_${nl} = 2 × ${f(Sb)} + ${f(Sl)} = ${f(St)}`, fold: `${f(st.u)}%`, res: L.res2 || ''
      }, { b: st.b, ht: st.ht, L: st.L, u: st.u, s: S, P, Sb, Sl, St });
    }
    an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[tab] || L.animPlay }), renderAnim, () => update());
    const sB = pySlider(stage, L.sb || 'b', 2, 6, 0.5, (v) => { an.stop(); st.b = v; update(); });
    const sT = pySlider(stage, L.st || 'h_t', 2, 4, 0.5, (v) => { an.stop(); st.ht = v; update(); });
    const sL = pySlider(stage, L.sl || 'L', 2, 5, 0.5, (v) => { an.stop(); st.L = v; update(); });
    const sU = pySlider(stage, L.sf || 'Unfold', 0, 100, 5, (v) => { an.stop(); st.u = v; update(); });
    attachDrag(svg, hF, (p) => {
      an.stop();
      const g = prGeo(st.b, st.ht, st.L), fit = prNetFit(g);
      let best = 0, bd = Infinity;
      for (let j = 0; j <= 40; j++) { const u = j / 40, q = pyProj(prFold(g, u)[1][2], prNetCam(u, fit)), d = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y); if (d < bd) { bd = d; best = u; } }
      st.u = best * 100; update();
    });
    stage.appendChild(resetBar(L, () => { an.stop(); Object.assign(st, prDef(tab)); update(); }, [an.btn]));
    update();
    return () => an.kill();
  }

  /** Tab 4 (tab = 3): ប្រលេឡេពីប៉ែតកែង → ព្រីសត្រីកោណកែង 2 ប៉ុនគ្នា */
  function mountPrCuboid(stage, api, L) {
    const tab = 3, st = prFix(tab, prDef(tab));
    const f = (v) => fm2(api, v);
    const svg = pySvg(stage, L.aria);
    const SA = prSolid(svg, ['rgba(251,146,60,.42)', 'rgba(251,146,60,.42)', 'rgba(251,146,60,.42)', 'rgba(251,146,60,.42)', 'rgba(251,146,60,.42)'], 2.6);
    const SB = prSolid(svg, ['rgba(96,165,250,.42)', 'rgba(96,165,250,.42)', 'rgba(96,165,250,.42)', 'rgba(96,165,250,.42)', 'rgba(96,165,250,.42)'], 2.6);
    const cut = poly(svg, 'rgba(239,68,68,.30)', RED, 2); cut.setAttribute('stroke-dasharray', '7 4');
    const la = pyTx(svg, 'a', BLUE), lb = pyTx(svg, 'b', GREEN), lL = pyTx(svg, 'L', RED);
    const info = [BLUE, RED].map((c) => valText(svg, c, 13)), okT = valText(svg, '#15803d', 14);
    const hs = prHandles(svg, tab, st, { stop: () => an.stop() }, () => update(), [{ key: 'a', col: BLUE }, { key: 'b', col: GREEN }, { key: 'L', col: RED }]);
    const npr = L.npr || 'prism', ncu = L.ncu || 'cuboid';
    let an = null;
    function draw(sep, cutOp, anim) {
      const c = prCub(st.a, st.b, st.L), cam = prCamFor(tab, st), P = (p) => pyProj(p, cam), hv = prHalves(c, sep);
      const rA = SA.set(hv[0], cam), rB = SB.set(hv[1], cam);
      (rA.d <= rB.d ? [SA, SB] : [SB, SA]).forEach((s) => svg.insertBefore(s.g, cut));
      setPoly(cut, [{ x: -c.a / 2, y: -c.b / 2, z: 0 }, { x: c.a / 2, y: c.b / 2, z: 0 }, { x: c.a / 2, y: c.b / 2, z: c.L }, { x: -c.a / 2, y: -c.b / 2, z: c.L }].map(P));
      cut.style.opacity = String(cutOp); vis(cut, cutOp > 0.01);
      const cor = (x, y, z) => P({ x, y, z });
      setPt(hs[0], cor(c.a / 2, -c.b / 2, 0)); setPt(hs[1], cor(c.a / 2, c.b / 2, 0)); setPt(hs[2], cor(-c.a / 2, -c.b / 2, c.L));
      hs.forEach((h) => vis(h, !anim));
      const m1 = pyMid(cor(-c.a / 2, -c.b / 2, 0), cor(c.a / 2, -c.b / 2, 0)), m2 = pyMid(cor(c.a / 2, -c.b / 2, 0), cor(c.a / 2, c.b / 2, 0)), m3 = pyMid(cor(-c.a / 2, -c.b / 2, 0), cor(-c.a / 2, -c.b / 2, c.L));
      place(la, m1.x, m1.y + 15); place(lb, m2.x + 14, m2.y + 10); place(lL, m3.x - 12, m3.y);
      return c;
    }
    function texts(c) {
      info[0].textContent = `V_${ncu} = a × b × L = ${f(round2(c.Vc))}`; info[1].textContent = `V_${npr} = ½ × a × b × L = ${f(round2(c.Vp))}`;
      info.forEach((n, i) => { place(n, W / 2, 14 + i * 17); vis(n, true); });
    }
    function renderAnim(t) {
      const sep = ease(clamp((t - 0.35) / 0.5, 0, 1)), cutOp = clamp(t / 0.12, 0, 1) * (1 - clamp((t - 0.3) / 0.1, 0, 1));
      const c = draw(sep, cutOp, true); texts(c);
      okT.textContent = `V_${npr} = ½ × V_${ncu}`; place(okT, W / 2, HT - 12);
      const p4 = clamp((t - 0.88) / 0.12, 0, 1); okT.style.opacity = String(p4); vis(okT, p4 > 0);
    }
    function update() {
      prFix(tab, st); vis(okT, false);
      const c = draw(0, 0, false); texts(c);
      sA.set(st.a, `a = ${f(st.a)}`); sB.set(st.b, `b = ${f(st.b)}`); sL.set(st.L, `L = ${f(st.L)}`);
      const Vc = round2(c.Vc), Vp = round2(c.Vp), Sb = round2(c.Sb);
      api.emit('m4_', {
        a: `a = ${f(st.a)}`, b: `b = ${f(st.b)}`, L: `L = ${f(st.L)}`, Vc: `V_${ncu} = a × b × L = ${f(st.a)} × ${f(st.b)} × ${f(st.L)} = ${f(Vc)}`,
        base: `S_${L.nb || 'base'} = ½ × a × b = ${f(Sb)}`, Vp: `V_${npr} = S_${L.nb || 'base'} × L = ${f(Sb)} × ${f(st.L)} = ${f(Vp)}`,
        ratio: `V_${npr} : V_${ncu} = 1 : 2`, res: L.res4 || ''
      }, { a: st.a, b: st.b, L: st.L, Vc, Vp, Sb });
    }
    an = makeAnimator(Object.assign({}, L, { animPlay: (L.animPlays || [])[tab] || L.animPlay }), renderAnim, () => update());
    const sA = pySlider(stage, L.sa || 'a', 2, 5, 0.5, (v) => { an.stop(); st.a = v; update(); });
    const sB = pySlider(stage, L.sb || 'b', 2, 5, 0.5, (v) => { an.stop(); st.b = v; update(); });
    const sL = pySlider(stage, L.sl || 'L', 2, 5, 0.5, (v) => { an.stop(); st.L = v; update(); });
    stage.appendChild(resetBar(L, () => { an.stop(); Object.assign(st, prDef(tab)); update(); }, [an.btn]));
    update();
    return () => an.kill();
  }

  Construct2D.register(ID7, withModes([mountPrSolid(0), mountPrNet, mountPrSolid(2), mountPrCuboid]));
  Object.assign(window.Grade8B1, { prGeo, prFold, prFix, prBad, prFit, prShrink, prCamFor, prHandlePos, prSearch, prNetFit, prNetCam, prCub, prHalves, prRot });

  /* ---------- ភាសាខ្មែរ (មេរៀនទី 18) ---------- */
  GeoLab.extendI18n('km', {
    figAria: { [ID7]: 'ព្រីសត្រង់បាតត្រីកោណ៖ ធាតុ រូបពន្លា ផ្ទៃក្រឡា មាឌ និងប្រលេឡេពីប៉ែតកែងកាត់ជាព្រីស 2' },
    figToggle: {
      [ID7]: {
        modes: ['1. ធាតុព្រីស', '2. រូបពន្លា', '3. មាឌព្រីស', '4. ព្រីស និងប្រលេឡេពីប៉ែតកែង'],
        animPlay: '▶ មើលចលនា', animPlays: ['▶ មើលចលនា', '▶ ពន្លាជារូប 2D', '▶ មើលចលនា', '▶ មើលចលនា'],
        animStop: '⏹ បិទចលនា', animReplay: '↺ មើលម្តងទៀត',
        sa: 'ជ្រុង a', sb: 'ជ្រុងបាត b', st: 'កម្ពស់ត្រីកោណ h_t', sl: 'កម្ពស់ព្រីស L', sf: 'ពន្លា / បត់',
        nb: 'បាត', nl: 'ចំហៀង', nt: 'សរុប', npr: 'ព្រីស', ncu: 'ប្រលេឡេពីប៉ែតកែង', nF: 'មុខ', nE: 'ទ្រនុង', nV: 'កំពូល',
        netDone: 'រូបពន្លា = ចតុកោណកែង 3 + ត្រីកោណ 2',
        res1: 'ព្រីសត្រង់បាតត្រីកោណមានមុខ 5 (បាត 2 + ចំហៀង 3) ទ្រនុង 9 និងកំពូល 6 ដូច្នេះ 6 − 9 + 5 = 2',
        res2: 'រូបពន្លាមានចតុកោណកែង 3 តគ្នា និងត្រីកោណ 2 ដូច្នេះ S_សរុប = 2 × S_បាត + P × L',
        res3: 'រុញបាតត្រីកោណតាមបណ្តោយ L ដូច្នេះ V = S_បាត × L = (½ × b × h_t) × L',
        res4: 'កាត់ប្រលេឡេពីប៉ែតកែងតាមអង្កត់ទ្រូងបាត បានព្រីស 2 ប៉ុនគ្នា ដូច្នេះ V_ព្រីស = ½ × V_ប្រលេឡេពីប៉ែតកែង'
      }
    },
    quiz: {
      [ID7]: { q: 'ព្រីសត្រង់បាតត្រីកោណមានបាតត្រីកោណ $b = 6$, $h_t = 4$ និងកម្ពស់ព្រីស $L = 10$។ តើមាឌ $V$ ស្មើប៉ុន្មាន?', options: ['$120$', '$240$', '$60$'], answer: 0, explain: '$S_{បាត} = \\frac{1}{2} \\times 6 \\times 4 = 12$ ដូច្នេះ $V = 12 \\times 10 = 120$។' }
    }
  });
  GeoLab.registerLesson({
    id: ID7, section: '3d', category: 'prism', grade: { from: 8, to: 8 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុង Tab 1 កែឱ្យ $b = 6$, $h_t = 4$ និង $L = 5$ ហើយអានជ្រុងទ្រេតនៃបាតត្រីកោណ $s = 5$' }, test: (r) => r.mode === 1 && r.b === 6 && r.ht === 4 && r.L === 5 && r.F === 5 },
      { text: { km: 'ក្នុង Tab 2 កែឱ្យ $b = 6$, $h_t = 4$, $L = 5$ ហើយទាញ slider ពន្លាដល់ $100\\%$ ដើម្បីឱ្យ $S_{សរុប} = 104$' }, test: (r) => r.mode === 2 && r.b === 6 && r.ht === 4 && r.L === 5 && r.u === 100 && Math.abs(r.St - 104) < 1e-9 },
      { text: { km: 'ក្នុង Tab 3 កែឱ្យ $b = 4$, $h_t = 3$ និង $L = 5$ ដើម្បីឱ្យមាឌ $V = 30$' }, test: (r) => r.mode === 3 && r.b === 4 && r.ht === 3 && r.L === 5 && r.V === 30 },
      { text: { km: 'ក្នុង Tab 4 កែឱ្យ $a = 4$, $b = 5$ និង $L = 3$ ដើម្បីឱ្យ $V_{ប្រលេឡេពីប៉ែតកែង} = 60$ និង $V_{ព្រីស} = 30$' }, test: (r) => r.mode === 4 && r.a === 4 && r.b === 5 && r.L === 3 && r.Vc === 60 && r.Vp === 30 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការកែ', hint: 'ទាញចំណុចពណ៌លើរូប ឬ slider ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ ចុចប៊ូតុងចលនាដើម្បីមើលព្រីសបង្វិល ពន្លា រុញបាត ឬកាត់ (ជួរតម្លៃប្តូរតាម Tab)',
        rows: [
          { key: 'm1_b', label: 'បាតត្រីកោណ' }, { key: 'm1_ht', label: 'កម្ពស់ត្រីកោណ' }, { key: 'm1_L', label: 'កម្ពស់ព្រីស' }, { key: 'm1_faces', label: 'ចំនួនមុខ' }, { key: 'm1_edges', label: 'ចំនួនទ្រនុង' }, { key: 'm1_verts', label: 'ចំនួនកំពូល' }, { key: 'm1_euler', label: 'កំពូល − ទ្រនុង + មុខ' }, { key: 'm1_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm2_b', label: 'បាតត្រីកោណ' }, { key: 'm2_ht', label: 'កម្ពស់ត្រីកោណ' }, { key: 'm2_L', label: 'កម្ពស់ព្រីស' }, { key: 'm2_s', label: 'ជ្រុងទ្រេតបាត' }, { key: 'm2_P', label: 'បរិមាត្របាត' }, { key: 'm2_base', label: 'ក្រឡាផ្ទៃបាត' }, { key: 'm2_lat', label: 'ក្រឡាផ្ទៃចំហៀង' }, { key: 'm2_tot', label: 'ក្រឡាផ្ទៃសរុប' }, { key: 'm2_fold', label: 'ពន្លា' }, { key: 'm2_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm3_b', label: 'បាតត្រីកោណ' }, { key: 'm3_ht', label: 'កម្ពស់ត្រីកោណ' }, { key: 'm3_L', label: 'កម្ពស់ព្រីស' }, { key: 'm3_base', label: 'ក្រឡាផ្ទៃបាត' }, { key: 'm3_V', label: 'មាឌព្រីស' }, { key: 'm3_res', label: 'សេចក្តីសន្និដ្ឋាន' },
          { key: 'm4_a', label: 'ជ្រុង a' }, { key: 'm4_b', label: 'ជ្រុង b' }, { key: 'm4_L', label: 'កម្ពស់ L' }, { key: 'm4_Vc', label: 'មាឌប្រលេឡេពីប៉ែតកែង' }, { key: 'm4_base', label: 'ក្រឡាផ្ទៃបាតព្រីស' }, { key: 'm4_Vp', label: 'មាឌព្រីស' }, { key: 'm4_ratio', label: 'ផលធៀប' }, { key: 'm4_res', label: 'សេចក្តីសន្និដ្ឋាន' }
        ]
      }
    },
    text: {
      km: {
        title: 'ព្រីសត្រង់បាតត្រីកោណ (មេរៀនទី 18)',
        intro: 'មេរៀននេះសិក្សាព្រីសត្រង់បាតត្រីកោណ៖ ធាតុ (មុខ 5, ទ្រនុង 9, កំពូល 6) រូបពន្លា ក្រឡាផ្ទៃ មាឌ $V = S_{បាត} \\times L$ និងទំនាក់ទំនងជាមួយប្រលេឡេពីប៉ែតកែង។ កែ $b$, $h_t$, $L$ ដោយទាញចំណុច ឬ slider រួចចុចប៊ូតុងចលនាក្នុងគ្រប់ Tab។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'Tab 1៖ កែ $b$, $h_t$, $L$ ហើយចុចចលនាដើម្បីបង្វិលមើលមុខទាំង 5 (បាតត្រីកោណ 2 និងចតុកោណកែងចំហៀង 3)។',
          'Tab 2៖ ទាញ slider «ពន្លា / បត់» ឬចុចប៊ូតុងចលនាដើម្បីពន្លាព្រីសជារូប 2D ហើយអាន $S_{សរុប} = 2 \\times S_{បាត} + P \\times L$។',
          'Tab 3៖ ចុចចលនាដើម្បីមើលបាតត្រីកោណរុញតាមបណ្តោយ $L$ ជាបន្ទះៗ ហើយអាន $V = (\\frac{1}{2} \\times b \\times h_t) \\times L$។',
          'Tab 4៖ ចុចចលនាដើម្បីមើលប្រលេឡេពីប៉ែតកែងត្រូវកាត់តាមអង្កត់ទ្រូងបាតជាព្រីស 2 ប៉ុនគ្នា រួចញែកចេញ។'
        ],
        property: 'ព្រីសត្រង់បាតត្រីកោណសមបាត្រ៖ $S_{បាត} = \\frac{1}{2} b h_t$, $s = \\sqrt{(b/2)^2 + h_t^2}$, $P = b + 2s$, $S_{ចំហៀង} = P \\times L$, $S_{សរុប} = 2 S_{បាត} + S_{ចំហៀង}$, $V = S_{បាត} \\times L$។ កាត់ប្រលេឡេពីប៉ែតកែងតាមអង្កត់ទ្រូងបាត៖ $V_{ព្រីស} = \\frac{1}{2} V_{ប្រលេឡេពីប៉ែតកែង}$។',
        facts: [
          ['ក្រឡាផ្ទៃបាតត្រីកោណ', '$S_{បាត} = \\frac{1}{2} \\times b \\times h_t$'],
          ['ក្រឡាផ្ទៃចំហៀង', '$S_{ចំហៀង} = P_{បាត} \\times L$'],
          ['ក្រឡាផ្ទៃសរុប', '$S_{សរុប} = 2 \\times S_{បាត} + S_{ចំហៀង}$'],
          ['មាឌព្រីស', '$V = S_{បាត} \\times L$']
        ],
        summary: [
          'ព្រីសត្រង់បាតត្រីកោណមានមុខ 5 ទ្រនុង 9 កំពូល 6 ហើយ $6 - 9 + 5 = 2$។',
          'រូបពន្លាមានចតុកោណកែង 3 និងត្រីកោណ 2 ដូច្នេះ $S_{សរុប} = 2 \\times S_{បាត} + P \\times L$។',
          'មាឌព្រីសស្មើក្រឡាផ្ទៃបាតគុណកម្ពស់ ដូច្នេះ $V = (\\frac{1}{2} \\times b \\times h_t) \\times L$។',
          'ប្រលេឡេពីប៉ែតកែងកាត់តាមអង្កត់ទ្រូងបាតបានព្រីស 2 ប៉ុនគ្នា ដូច្នេះ $V_{ព្រីស} = \\frac{1}{2} V_{ប្រលេឡេពីប៉ែតកែង}$។'
        ],
        realLife: 'ដំបូលផ្ទះរាងត្រីកោណ ប្រអប់ការ៉ុងសូកូឡាបែបត្រីកោណ និងតង់បោះជំរំ សុទ្ធតែជាព្រីសត្រង់បាតត្រីកោណ ដែលប្រើក្រឡាផ្ទៃ និងមាឌដើម្បីគណនាសម្ភារៈ និងចំណុះ។'
      }
    }
  });
  /* ---------- English (Lesson 18) ---------- */
  GeoLab.extendI18n('en', {
    figAria: { [ID7]: 'Triangular prism: elements, net, surface area, volume and a cuboid cut into 2 prisms' },
    figToggle: {
      [ID7]: {
        modes: ['1. Prism elements', '2. Net & area', '3. Volume', '4. Prism vs cuboid'],
        animPlay: '▶ Animate', animPlays: ['▶ Animate', '▶ Unfold Net', '▶ Animate', '▶ Animate'],
        animStop: '⏹ Stop animation', animReplay: '↺ Replay',
        sa: 'Side a', sb: 'Base side b', st: 'Triangle height h_t', sl: 'Prism height L', sf: 'Unfold / Fold',
        nb: 'base', nl: 'lateral', nt: 'total', npr: 'prism', ncu: 'cuboid', nF: 'faces', nE: 'edges', nV: 'vertices',
        netDone: 'Net = 3 rectangles + 2 triangles',
        res1: 'A triangular prism has 5 faces (2 bases + 3 lateral), 9 edges and 6 vertices, so 6 − 9 + 5 = 2',
        res2: 'The net has 3 rectangles in a row and 2 triangles, so S_total = 2 × S_base + P × L',
        res3: 'Sliding the triangular base along L gives V = S_base × L = (½ × b × h_t) × L',
        res4: 'Cutting a cuboid along the base diagonal gives 2 equal prisms, so V_prism = ½ × V_cuboid'
      }
    },
    quiz: {
      [ID7]: { q: 'A triangular prism has base triangle $b = 6$, $h_t = 4$ and prism height $L = 10$. What is its volume $V$?', options: ['$120$', '$240$', '$60$'], answer: 0, explain: '$S_{base} = \\frac{1}{2} \\times 6 \\times 4 = 12$, so $V = 12 \\times 10 = 120$.' }
    }
  });
  GeoLab.extendLesson('en', ID7, {
    challenges: [
      'In Tab 1 set $b = 6$, $h_t = 4$ and $L = 5$ and read the slant side of the base triangle $s = 5$',
      'In Tab 2 set $b = 6$, $h_t = 4$, $L = 5$ and drag the unfold slider to $100\\%$ so that $S_{total} = 104$',
      'In Tab 3 set $b = 4$, $h_t = 3$ and $L = 5$ so that the volume is $V = 30$',
      'In Tab 4 set $a = 4$, $b = 5$ and $L = 3$ so that $V_{cuboid} = 60$ and $V_{prism} = 30$'
    ],
    live: {
      heading: 'Values change as you adjust', hint: 'Drag the coloured points on the figure or the sliders and watch the values below update instantly. Press the animation button to see the prism rotate, unfold, extrude or be cut (rows change with the tab)',
      rows: [
        { key: 'm1_b', label: 'Triangle base' }, { key: 'm1_ht', label: 'Triangle height' }, { key: 'm1_L', label: 'Prism height' }, { key: 'm1_faces', label: 'Faces' }, { key: 'm1_edges', label: 'Edges' }, { key: 'm1_verts', label: 'Vertices' }, { key: 'm1_euler', label: 'Vertices − edges + faces' }, { key: 'm1_res', label: 'Conclusion' },
        { key: 'm2_b', label: 'Triangle base' }, { key: 'm2_ht', label: 'Triangle height' }, { key: 'm2_L', label: 'Prism height' }, { key: 'm2_s', label: 'Slant side of the base' }, { key: 'm2_P', label: 'Base perimeter' }, { key: 'm2_base', label: 'Base area' }, { key: 'm2_lat', label: 'Lateral area' }, { key: 'm2_tot', label: 'Total surface area' }, { key: 'm2_fold', label: 'Unfolded' }, { key: 'm2_res', label: 'Conclusion' },
        { key: 'm3_b', label: 'Triangle base' }, { key: 'm3_ht', label: 'Triangle height' }, { key: 'm3_L', label: 'Prism height' }, { key: 'm3_base', label: 'Base area' }, { key: 'm3_V', label: 'Prism volume' }, { key: 'm3_res', label: 'Conclusion' },
        { key: 'm4_a', label: 'Side a' }, { key: 'm4_b', label: 'Side b' }, { key: 'm4_L', label: 'Height L' }, { key: 'm4_Vc', label: 'Cuboid volume' }, { key: 'm4_base', label: 'Prism base area' }, { key: 'm4_Vp', label: 'Prism volume' }, { key: 'm4_ratio', label: 'Ratio' }, { key: 'm4_res', label: 'Conclusion' }
      ]
    },
    text: {
      title: 'Triangular Prism (Lesson 18)',
      intro: 'This lesson studies the right triangular prism: its elements (5 faces, 9 edges, 6 vertices), net, surface area, volume $V = S_{base} \\times L$ and its link with the cuboid. Change $b$, $h_t$, $L$ by dragging a point or a slider, then press the animation button in every tab.',
      stepsTitle: 'How to observe',
      steps: [
        'Tab 1: change $b$, $h_t$, $L$ and press the animation to rotate and see all 5 faces (2 triangular bases and 3 rectangular lateral faces).',
        'Tab 2: drag the "Unfold / Fold" slider or press the animation button to unfold the prism into a 2D net, and read $S_{total} = 2 \\times S_{base} + P \\times L$.',
        'Tab 3: press the animation to watch the triangular base slide along $L$ in slices, and read $V = (\\frac{1}{2} \\times b \\times h_t) \\times L$.',
        'Tab 4: press the animation to see a cuboid cut along the base diagonal into 2 equal prisms, then pulled apart.'
      ],
      property: 'Isosceles triangular prism: $S_{base} = \\frac{1}{2} b h_t$, $s = \\sqrt{(b/2)^2 + h_t^2}$, $P = b + 2s$, $S_{lateral} = P \\times L$, $S_{total} = 2 S_{base} + S_{lateral}$, $V = S_{base} \\times L$. Cutting a cuboid along its base diagonal: $V_{prism} = \\frac{1}{2} V_{cuboid}$.',
      facts: [
        ['Area of the triangular base', '$S_{base} = \\frac{1}{2} \\times b \\times h_t$'],
        ['Lateral area', '$S_{lateral} = P_{base} \\times L$'],
        ['Total surface area', '$S_{total} = 2 \\times S_{base} + S_{lateral}$'],
        ['Prism volume', '$V = S_{base} \\times L$']
      ],
      summary: [
        'A triangular prism has 5 faces, 9 edges and 6 vertices, and $6 - 9 + 5 = 2$.',
        'The net has 3 rectangles and 2 triangles, so $S_{total} = 2 \\times S_{base} + P \\times L$.',
        'The volume of a prism is the base area times the height, so $V = (\\frac{1}{2} \\times b \\times h_t) \\times L$.',
        'A cuboid cut along its base diagonal gives 2 equal prisms, so $V_{prism} = \\frac{1}{2} V_{cuboid}$.'
      ],
      realLife: 'Triangular roofs, triangular chocolate boxes and camping tents are all triangular prisms, and their surface area and volume formulas give the material and capacity needed.'
    }
  });
})();
