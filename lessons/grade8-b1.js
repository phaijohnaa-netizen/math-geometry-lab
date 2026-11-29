/* មេរៀនថ្នាក់ទី ៨ — Batch 1  (មេរៀនទី ១២–១៥៖ pythagoras-g8, triangle-congruence-g8, quadrilaterals-g8, polygon-area-g8)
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
})();
