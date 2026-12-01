/* មេរៀនថ្នាក់ទី ៩ (ក្រសួងអប់រំ យុវជន និងកីឡា) — Batch 3/3 (ចុងក្រោយ)
   G) សូលីត និងផលធៀបដំណូច   (solids-g9)  — មេរៀនទី ១៨ (3D: ពីរ៉ាមីតនិយ័ត, កោណ, ស្វ៊ែរ, សូលីតដូចគ្នា)
   H) ផលធៀបត្រីកោណមាត្រ     (trig-ratios) — មេរៀនទី ១៩ (2D)
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers, View3D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, drawGrid, attachDrag, makeHandle, arcPath, unitVec } = Construct2D.helpers;
  const V3 = View3D.helpers;
  const D = Math.PI / 180, PI = Math.PI;
  const UN = 25;
  const f1 = (x) => x.toFixed(1);
  const f2 = (x) => x.toFixed(2);
  const f3 = (x) => x.toFixed(3);
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const mid = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
  const away = (O, p, k) => { const u = unitVec(O, p); return { x: p.x + u.x * k, y: p.y + u.y * k }; };
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); };
  const setPt = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  const place = (lbl, x, y) => { lbl.setAttribute('x', x); lbl.setAttribute('y', y + 5); };
  const angleAt = (p, q, r) => {
    const a = dist(q, r), b = dist(p, r), c = dist(p, q);
    return Math.acos(clamp((b * b + c * c - a * a) / (2 * b * c), -1, 1)) / D;
  };
  const clearNode = (n) => { while (n.firstChild) n.removeChild(n.firstChild); };

  /* ---------- helper គូររូប 2D ---------- */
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
  const RM = { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 2, 'data-kind': 'right-mark' };
  const rightMark = (node, V, Q, S, z) => {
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
  /** Dropdown ជ្រើសរបៀប (<select class="mode-select">) ជំនួសប៊ូតុង Tab ច្រើនជួរ — interface ដូច makeSwitch */
  function makeSelect(labels, onSelect, ariaLabel) {
    const sw = document.createElement('div');
    sw.className = 'mode-select-wrap';
    const sel = document.createElement('select');
    sel.className = 'mode-select'; sel.setAttribute('aria-label', ariaLabel || 'Mode');
    labels.forEach((txt, i) => { const o = document.createElement('option'); o.value = String(i + 1); o.textContent = txt; sel.appendChild(o); });
    sel.addEventListener('change', () => onSelect(sel.selectedIndex));
    sw.appendChild(sel);
    return { sw, set: (i) => { sel.selectedIndex = i; } };
  }
  /** ប៊ូតុង «▶ លេងចលនាសង់» + ម៉ាស៊ីនចលនា (ដែកឈាន / បន្ទាត់ / បន្ទាត់កែង / រ៉ាប់ព័រទ័រ); groups = ធាតុ SVG តាមជំហាន, plans = segments តាមជំហាន */
  function addReplay(stage, svg, api, L, groups, plans) {
    const r = Construct2D.helpers.makeReplay({ labels: L, fmtNum: api.fmt }, groups, { svg, plans });
    stage.appendChild(r);
    return r;
  }
  /** ធ្នូខ្លីនៃរង្វង់ (c, r) ពីមុំ a0 ដោយ sweep រ៉ាដ្យង់ */
  const arcSeg = (c, r, a0, sw) => {
    const P = (a) => `${c.x + r * Math.cos(a)} ${c.y + r * Math.sin(a)}`;
    return `M ${P(a0)} A ${r} ${r} 0 0 ${sw > 0 ? 1 : 0} ${P(a0 + sw)}`;
  };
  const showRows = (prefix) => {
    document.querySelectorAll('#text-pane .live [id^="v-"]').forEach((s) => {
      const tr = s.closest('tr');
      if (tr) tr.style.display = s.id.indexOf('v-' + prefix) === 0 ? '' : 'none';
    });
  };

  /** មេរៀនច្រើនរបៀប (2D): modes = [(stage, api, L) => void] */
  function withModes(modes, opts) {
    return function (container, hooks) {
      const L = hooks.labels || {};
      let cur = -1, cleanup = null;
      const runCleanup = () => { const c = cleanup; cleanup = null; if (c) c(); };    // បញ្ឈប់ចលនា/rAF នៃរបៀបចាស់ ដោយស្អាត
      const stage = document.createElement('div');
      stage.className = 'mode-stage';
      const api = {
        fmt: hooks.fmtNum,
        show: showRows,
        emit(prefix, values, raw) {
          if (!hooks.onUpdate) return;
          const v = {};
          Object.keys(values).forEach((k) => { v[prefix + k] = values[k]; });
          hooks.onUpdate(v, Object.assign({ mode: cur + 1 }, raw || {}));
        }
      };
      const names = L.modes || modes.map((m, i) => String(i + 1));
      const S = opts && opts.select ? makeSelect(names, (i) => setMode(i), L.modeLabel) : makeSwitch(names, (i) => setMode(i));
      function setMode(i) {
        if (i === cur) return;
        cur = i; runCleanup(); stage.innerHTML = ''; S.set(i);
        if (hooks.onMode) hooks.onMode('explore');
        api.show('m' + (i + 1) + '_');
        cleanup = modes[i](stage, api, L) || null;
      }
      Construct2D.cleanup = runCleanup;
      container.append(S.sw, stage);
      setMode(0);
    };
  }
  function withSubs(subs, pre) {
    return function (stage, api, L) {
      const holder = document.createElement('div');
      const sub = makeSwitch(L.sub || subs.map((s, i) => String(i + 1)), (i) => pick(i));
      sub.sw.classList.add('sub-switch');
      let cur = -1, cleanup = null;
      const runCleanup = () => { const c = cleanup; cleanup = null; if (c) c(); };
      function pick(i) {
        if (i === cur) return;
        cur = i; runCleanup(); holder.innerHTML = ''; sub.set(i);
        api.show(pre[i]);
        cleanup = subs[i](holder, api, L) || null;
      }
      stage.append(sub.sw, holder);
      pick(0);
      return runCleanup;
    };
  }

  /* =====================================================================
     មេរៀន G — សូលីត និងផលធៀបដំណូច (solids-g9)  [3D]
     ===================================================================== */
  const PYR = V3.models;
  const TRI_SIDE = dist({ x: PYR.PYR_TRIANGLE.verts[0][0], y: PYR.PYR_TRIANGLE.verts[0][2] }, { x: PYR.PYR_TRIANGLE.verts[1][0], y: PYR.PYR_TRIANGLE.verts[1][2] });
  const TRI_K = 3 * TRI_SIDE;                     // 1 ឯកតាគំរូ = 3 ឯកតាពិត (ដូចមេរៀនពីរ៉ាមីតមានស្រាប់)

  /** ពីរ៉ាមីតនិយ័ត: បាតការ៉េ ឬត្រីកោណសម័ង្ស ជ្រុង c កម្ពស់ h — មុខងារសុទ្ធ */
  function pyramidStats(base, c, h) {
    const sq = base === 'square';
    const r = sq ? c / 2 : c * Math.sqrt(3) / 6;            // អាប៉ូតែមនៃបាត
    const p = (sq ? 4 : 3) * c, SB = sq ? c * c : Math.sqrt(3) / 4 * c * c;
    const a = Math.sqrt(h * h + r * r);                      // អាប៉ូតែមនៃពីរ៉ាមីត (កម្ពស់មុខខាង)
    const SL = 0.5 * p * a;
    return { r, p, SB, a, SL, ST: SL + SB, V: SB * h / 3 };
  }
  /** កោណ / ស្វ៊ែរ — មុខងារសុទ្ធ */
  function coneStats(R, h) { const a = Math.sqrt(R * R + h * h); return { a, SL: PI * R * a, ST: PI * R * (a + R), V: PI * R * R * h / 3 }; }
  function sphereStats(R) { return { S: 4 * PI * R * R, V: 4 / 3 * PI * R * R * R }; }
  /** សូលីតដូចគ្នា: ប្រលេពីប៉ែតកែង (l, w, h) × k — មុខងារសុទ្ធ */
  const BOX = { l: 3, w: 2, h: 2 };
  function similarSolids(k, mu) {
    const area = (l, w, h) => 2 * (l * w + l * h + w * h), vol = (l, w, h) => l * w * h;
    const S1 = area(BOX.l, BOX.w, BOX.h), V1 = vol(BOX.l, BOX.w, BOX.h);
    const S2 = area(BOX.l * k, BOX.w * k, BOX.h * k), V2 = vol(BOX.l * k, BOX.w * k, BOX.h * k);
    return { S1, V1, S2, V2, rS: S2 / S1, rV: V2 / V1, m1: mu * V1, m2: mu * V2, rm: (mu * V2) / (mu * V1) };
  }

  function mountSimilarSolids(container, hooks) {
    const L = hooks.labels || {};
    const { canvas, ctx } = V3.makeCanvas(container, L.aria || 'similar solids');
    canvas.tabIndex = 0; canvas.style.cursor = 'grab';
    const st = { rx: V3.INIT.rx, ry: V3.INIT.ry, vx: 0, vy: 0 };
    const U4 = 0.2, C1 = -1.15, C2 = 0.55, FLOOR = -0.5;
    const CUBE = PYR.CUBE;
    const proj = (p) => { const f = V3.CAM / (V3.CAM - p[2]); return { x: V3.W / 2 + p[0] * V3.SCALE * f, y: V3.H / 2 - p[1] * V3.SCALE * f }; };
    let sl;
    const kmu = () => { const v = sl.values(); return { k: Math.round(v.k * 10) / 10, mu: v.mu }; };
    const boxModel = (k, cx) => {
      const hx = BOX.l * U4 * k / 2, hy = BOX.h * U4 * k / 2, hz = BOX.w * U4 * k / 2;
      return V3.build({ names: CUBE.names, edges: CUBE.edges, faces: CUBE.faces, verts: CUBE.verts.map((v) => [v[0] * hx + cx, v[1] * hy + FLOOR + hy, v[2] * hz]) });
    };
    function report() {
      if (!hooks.onUpdate) return;
      const { k, mu } = kmu(), r = similarSolids(k, mu);
      hooks.onUpdate({
        m4_k: f2(k), m4_S1: f2(r.S1), m4_S2: f2(r.S2), m4_rS: `${f3(r.rS)} = k² = ${f3(k * k)}`,
        m4_V1: f2(r.V1), m4_V2: f2(r.V2), m4_rV: `${f3(r.rV)} = k³ = ${f3(k * k * k)}`,
        m4_mu: f2(mu), m4_m1: `μ × V₁ = ${f2(mu)} × ${f2(r.V1)} = ${f2(r.m1)}`, m4_m2: `μ × V₂ = ${f2(mu)} × ${f2(r.V2)} = ${f2(r.m2)}`,
        m4_rm: `${f3(r.rm)} = k³ = ${f3(k * k * k)}`
      }, { mode: 4, k, mu, rS: r.rS, rV: r.rV, rm: r.rm, S2: r.S2, V2: r.V2 });
    }
    function draw() {
      const { k } = kmu();
      const boxes = [{ M: boxModel(1, C1), c: 'rgba(124,58,237,0.16)', t: '1' }, { M: boxModel(k, C2), c: 'rgba(217,119,6,0.18)', t: '2' }];
      boxes.forEach((b) => { b.rot = b.M.verts.map((p) => V3.rotate(p, st.rx, st.ry)); b.z = b.rot.reduce((s, p) => s + p[2], 0) / 8; });
      boxes.sort((a, b) => a.z - b.z);
      ctx.clearRect(0, 0, V3.W, V3.H); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, V3.W, V3.H);
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const cam = [0, 0, V3.CAM];
      boxes.forEach((b) => {
        const pts = b.rot.map(proj), M = b.M;
        const vis = M.faces.map((f, i) => { const c = [0, 1, 2].map((q) => f.reduce((s, vi) => s + b.rot[vi][q], 0) / f.length); return V3.dot(V3.rotate(M.faceN[i], st.rx, st.ry), V3.sub(cam, c)) > 0; });
        const line2 = (p, q) => { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); };
        ctx.setLineDash([5, 4]); ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 1.4;
        M.edges.forEach(([p, q], i) => { if (!M.edgeFaces[i].some((fi) => vis[fi])) line2(pts[p], pts[q]); });
        ctx.setLineDash([]);
        M.faces.forEach((f, i) => { if (!vis[i]) return; ctx.beginPath(); f.forEach((vi, j) => (j ? ctx.lineTo(pts[vi].x, pts[vi].y) : ctx.moveTo(pts[vi].x, pts[vi].y))); ctx.closePath(); ctx.fillStyle = b.c; ctx.fill(); });
        ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2.4;
        M.edges.forEach(([p, q], i) => { if (M.edgeFaces[i].some((fi) => vis[fi])) line2(pts[p], pts[q]); });
        const top = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => pts[i]).reduce((a, c) => (c.y < a.y ? c : a));
        ctx.fillStyle = '#7c3aed'; ctx.font = `italic 18px ${V3.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(b.t, top.x, top.y - 14);
      });
    }
    sl = V3.buildSliders(container, [{ key: 'k', min: 0.5, max: 2.5, step: 0.1, value: 1.5 }, { key: 'mu', min: 1, max: 10, step: 1, value: 2 }], () => { draw(); report(); }, L.sliders);
    const detach = V3.attachRotation(canvas, st, draw);
    const bar = document.createElement('div'); bar.className = 'fig-controls';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn-reset'; b.textContent = L.reset || 'Reset';
    b.addEventListener('click', () => { st.rx = V3.INIT.rx; st.ry = V3.INIT.ry; st.vx = st.vy = 0; sl.reset(); draw(); report(); });
    bar.appendChild(b); container.appendChild(bar);
    View3D.cleanup = detach;
    draw(); report();
  }

  /** ចតុកោណកែងដូចគ្នា a₁×b₁ និង k·(a₁×b₁): S₂ ÷ S₁ = k² — មុខងារសុទ្ធ */
  function similarRects(a1, b1, k) {
    const a2 = a1 * k, b2 = b1 * k, S1 = a1 * b1, S2 = a2 * b2;
    return { a2, b2, S1, S2, rS: S2 / S1, ra: a2 / a1, rb: b2 / b1 };
  }
  /** ផ្ទៃក្រឡាខាងពីរ៉ាមីតនិយ័តពីរូបពន្លា: n ត្រីកោណ (មូលដ្ឋាន c កម្ពស់ a) — មុខងារសុទ្ធ */
  const pyramidNet = (base, c, a) => { const n = base === 'square' ? 4 : 3; return { n, tri: 0.5 * c * a, SL: n * 0.5 * c * a }; };
  /** រូបពន្លាកោណ: ចម្រៀកថាសកាំ a មុំ θ = 360·R/a និងធ្នូ 2πR — មុខងារសុទ្ធ */
  const coneNet = (R, a) => ({ theta: 360 * R / a, arc: 2 * PI * R, SL: 0.5 * a * 2 * PI * R });

  function mountSimilar2D(container, hooks) {
    const L = hooks.labels || {};
    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria2D || L.aria || 'similar rectangles' });
    svg.style.touchAction = 'none'; drawGrid(svg); container.appendChild(svg);
    const g = el('g', {}, svg);
    let sl;
    const SC = 20;
    function update() {
      const v = sl.values(), k = Math.round(v.k * 10) / 10, r = similarRects(v.a1, v.b1, k);
      clearNode(g);
      const base = 270, x1 = 25, x2 = x1 + v.a1 * SC + 40;
      const rect = (x, w, h, fill, stroke) => el('rect', { x, y: base - h, width: w, height: h, fill, stroke, 'stroke-width': 2.5 }, g);
      rect(x1, v.a1 * SC, v.b1 * SC, 'rgba(124,58,237,.14)', '#7c3aed'); rect(x2, r.a2 * SC, r.b2 * SC, 'rgba(217,119,6,.16)', '#d97706');
      const t = (str, x, y, col) => { const n = lbl(g, str, { 'font-size': 14, fill: col, 'text-anchor': 'middle' }); place(n, x, y); };
      t('a₁', x1 + v.a1 * SC / 2, base + 16, '#7c3aed'); t('b₁', x1 - 12, base - v.b1 * SC / 2, '#7c3aed');
      t('a₂', x2 + r.a2 * SC / 2, base + 16, '#d97706'); t('b₂', x2 + r.a2 * SC + 14, base - r.b2 * SC / 2, '#d97706');
      t('S₁', x1 + v.a1 * SC / 2, base - v.b1 * SC / 2, '#7c3aed'); t('S₂', x2 + r.a2 * SC / 2, base - r.b2 * SC / 2, '#d97706');
      hooks.onUpdate && hooks.onUpdate({
        m4b_k: f2(k), m4b_a1: f2(v.a1), m4b_b1: f2(v.b1), m4b_a2: f2(r.a2), m4b_b2: f2(r.b2),
        m4b_S1: `a₁ × b₁ = ${f2(v.a1)} × ${f2(v.b1)} = ${f2(r.S1)}`, m4b_S2: `a₂ × b₂ = ${f2(r.a2)} × ${f2(r.b2)} = ${f2(r.S2)}`,
        m4b_rl: `a₂ ÷ a₁ = b₂ ÷ b₁ = ${f3(r.ra)} = k`, m4b_rS: `${f3(r.rS)} = k² = ${f3(k * k)}`
      }, { mode: 4, sub: 2, k, rS: r.rS, S1: r.S1, S2: r.S2 });
    }
    sl = V3.buildSliders(container, [{ key: 'k', min: 0.5, max: 2.5, step: 0.1, value: 1.5 }, { key: 'a1', min: 1, max: 4, value: 3 }, { key: 'b1', min: 1, max: 3, value: 2 }], update, L.sliders);
    const bar = document.createElement('div'); bar.className = 'fig-controls';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn-reset'; b.textContent = L.reset || 'Reset';
    b.addEventListener('click', () => { sl.reset(); update(); });
    bar.appendChild(b); container.appendChild(bar);
    update();
  }

  /** រូបពន្លា 2D (SVG) នៃពីរ៉ាមីត ឬកោណ ពីតម្លៃ raw ចុងក្រោយ */
  function drawNet(box, kind, raw, L) {
    clearNode(box);
    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.netAria || 'net' }, box);
    svg.style.touchAction = 'none'; drawGrid(svg);
    const t = (str, x, y, col, sz) => { const n = text(str, { 'font-size': sz || 14, fill: col || '#1f2937', 'text-anchor': 'middle' }, svg); n.setAttribute('x', x); n.setAttribute('y', y + 5); };
    const poly = (pts, fill, stroke) => el('polygon', { points: pts.map((q) => `${q.x},${q.y}`).join(' '), fill, stroke: stroke || '#1f2937', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, svg);
    if (kind === 'pyramid') {
      const sq = raw.base === 'square', c = raw.c, a = raw.a;
      const sc = Math.min(25, sq ? 270 / (c + 2 * a) : 270 / (c * 0.866 + 2 * a));
      const cx = 200, cy = 150, cp = c * sc, ap = a * sc;
      if (sq) {
        poly([{ x: cx - cp / 2, y: cy - cp / 2 }, { x: cx + cp / 2, y: cy - cp / 2 }, { x: cx + cp / 2, y: cy + cp / 2 }, { x: cx - cp / 2, y: cy + cp / 2 }], 'rgba(5,150,105,.15)');
        const sides = [[0, -1], [1, 0], [0, 1], [-1, 0]];
        sides.forEach(([dx, dy]) => {
          const mx = cx + dx * cp / 2, my = cy + dy * cp / 2, px = -dy, py = dx;
          poly([{ x: mx + px * cp / 2, y: my + py * cp / 2 }, { x: mx - px * cp / 2, y: my - py * cp / 2 }, { x: mx + dx * ap, y: my + dy * ap }], 'rgba(124,58,237,.14)');
          el('line', { x1: mx, y1: my, x2: mx + dx * ap, y2: my + dy * ap, stroke: '#d97706', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg);
        });
        t('c', cx, cy + 4, '#1f2937'); t('a', cx + 10, cy - cp / 2 - ap / 2, '#d97706');
      } else {
        const hh = cp * 0.866, A = { x: cx - cp / 2, y: cy + hh / 3 }, B = { x: cx + cp / 2, y: cy + hh / 3 }, C = { x: cx, y: cy - 2 * hh / 3 };
        poly([A, B, C], 'rgba(5,150,105,.15)');
        [[A, B], [B, C], [C, A]].forEach(([P, Q]) => {
          const m = { x: (P.x + Q.x) / 2, y: (P.y + Q.y) / 2 }, o = { x: m.x - cx, y: m.y - cy + hh / 6 }, ol = Math.hypot(o.x, o.y), u = { x: o.x / ol, y: o.y / ol };
          poly([P, Q, { x: m.x + u.x * ap, y: m.y + u.y * ap }], 'rgba(124,58,237,.14)');
          el('line', { x1: m.x, y1: m.y, x2: m.x + u.x * ap, y2: m.y + u.y * ap, stroke: '#d97706', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg);
        });
        t('c', cx, cy + hh / 3 - 6, '#1f2937'); t('a', cx + 12, cy + hh / 3 + ap / 2, '#d97706');
      }
    } else {
      const R = raw.R, a = raw.g, cn = coneNet(R, a), sc = Math.min(110 / a, 80 / R, 25), rho = a * sc, rr = R * sc;
      const O = { x: 125, y: 150 }, th = cn.theta;
      const p0 = { x: O.x + rho, y: O.y }, p1 = { x: O.x + rho * Math.cos(th * D), y: O.y - rho * Math.sin(th * D) };
      el('path', { d: `M ${O.x} ${O.y} L ${p0.x} ${p0.y} A ${rho} ${rho} 0 ${th > 180 ? 1 : 0} 0 ${p1.x} ${p1.y} Z`, fill: 'rgba(124,58,237,.14)', stroke: '#1f2937', 'stroke-width': 2.2 }, svg);
      el('path', { d: `M ${p0.x} ${p0.y} A ${rho} ${rho} 0 ${th > 180 ? 1 : 0} 0 ${p1.x} ${p1.y}`, fill: 'none', stroke: '#dc2626', 'stroke-width': 4 }, svg);
      el('circle', { cx: 300, cy: 150, r: rr, fill: 'rgba(5,150,105,.15)', stroke: '#1f2937', 'stroke-width': 2.2 }, svg);
      el('line', { x1: 300, y1: 150, x2: 300 + rr, y2: 150, stroke: '#2563eb', 'stroke-width': 2.2 }, svg);
      t('a', O.x + rho / 2, O.y + 16, '#d97706'); t('θ', O.x + 26, O.y - 8, '#7c3aed');
      t('R', 300 + rr / 2, 150 - 12, '#2563eb'); t('2πR', 300, 150 + rr + 18, '#dc2626');
    }
  }

  function solidsG9(container, hooks) {
    const L = hooks.labels || {};
    let cur = -1;
    const holder = document.createElement('div');
    holder.className = 'mode-stage';
    let netOn = false, lastRaw = [null, null];
    const netBox = document.createElement('div'); netBox.className = 'net-box'; netBox.hidden = true;
    const netNote = document.createElement('p'); netNote.className = 'net-note'; netNote.style.cssText = 'margin:4px 0;font-size:13px;text-align:center'; netNote.hidden = true;
    const MAPS = [null, { R: 'm2_R', h: 'm2_h', g: 'm2_a', Sside: 'm2_SL', S: 'm2_ST', V: 'm2_V' }, { R: 'm3_R', S: 'm3_S', V: 'm3_V' }, null];
    const wrapHooks = (i) => ({
      labels: Object.assign({}, L, { aria: (L.ariaModes || [])[i] || L.aria }),
      onUpdate: (values, raw) => {
        if (!hooks.onUpdate) return;
        const v = {};
        Object.keys(values).forEach((k) => { v[MAPS[i] ? (MAPS[i][k] || 'x_' + k) : k] = values[k]; });
        if (i === 1 && raw && raw.g) { const cn = coneNet(raw.R, raw.g); v.m2_net = `½ × a × 2πR = ½ × ${f2(raw.g)} × ${f2(cn.arc)} = ${f2(cn.SL)} = πRa`; v.m2_sector = `θ = 360° × R ÷ a = ${f1(cn.theta)}°`; }
        if (i === 0 && raw && raw.c) { const pn = pyramidNet(raw.base, raw.c, raw.a); v.m1_net = `${pn.n} × ½ × c × a = ${pn.n} × ½ × ${raw.c} × ${f2(raw.a)} = ${f2(pn.SL)} = ½pa`; }
        if (i < 2 && raw) { lastRaw[i] = raw; if (netOn) { drawNet(netBox, i === 0 ? 'pyramid' : 'cone', raw, L); netNote.textContent = i === 0 ? v.m1_net : v.m2_net; } }
        hooks.onUpdate(v, Object.assign({}, raw, { mode: i + 1 }));
      }
    });
    function pyramidReport(k, v) {
      const sq = k === 'square', s = pyramidStats(k, v.c, v.h), nm = (L.baseNames || {})[k] || k;
      return {
        values: {
          m1_base: nm, m1_c: String(v.c), m1_h: String(v.h),
          m1_r: sq ? `c ÷ 2 = ${f2(s.r)}` : `c√3 ÷ 6 = ${f2(s.r)}`,
          m1_a: `√(h² + r²) = √(${v.h}² + ${f2(s.r)}²) = ${f2(s.a)}`,
          m1_p: sq ? `4 × c = ${f2(s.p)}` : `3 × c = ${f2(s.p)}`,
          m1_SB: sq ? `c² = ${f2(s.SB)}` : `(√3 ÷ 4) × c² = ${f2(s.SB)}`,
          m1_SL: `½ × p × a = ½ × ${f2(s.p)} × ${f2(s.a)} = ${f2(s.SL)}`,
          m1_ST: `S_L + S_B = ${f2(s.SL)} + ${f2(s.SB)} = ${f2(s.ST)}`,
          m1_V: `⅓ × S_B × h = ⅓ × ${f2(s.SB)} × ${v.h} = ${f2(s.V)}`
        },
        raw: { base: k, c: v.c, h: v.h, a: s.a, p: s.p, SB: s.SB, SL: s.SL, ST: s.ST, V: s.V }
      };
    }
    const mounts = [
      (i) => V3.mountSolid(holder, wrapHooks(i), { square: PYR.PYR_SQUARE, triangle: PYR.PYR_TRIANGLE }, 'square', {
        sliders: [{ key: 'c', min: 1, max: 6, value: 4 }, { key: 'h', min: 1, max: 6, value: 3 }],
        shape: (k, v) => (k === 'square' ? V3.scaleModel(PYR.PYR_SQUARE, [v.c / 6, v.h / 6, v.c / 6]) : V3.scaleModel(PYR.PYR_TRIANGLE, [v.c / TRI_K, v.h / 6, v.c / TRI_K])),
        report: pyramidReport
      }),
      (i) => View3D.mount(holder, { id: 'cone' }, wrapHooks(i)),
      (i) => View3D.mount(holder, { id: 'sphere-view' }, wrapHooks(i)),
      (i) => {
        const hh = document.createElement('div');
        const sub = makeSwitch(L.sub || ['3D', '2D'], (j) => pick(j));
        sub.sw.classList.add('sub-switch');
        let cj = -1;
        function pick(j) {
          if (j === cj) return;
          cj = j; View3D.unmount(); clearNode(hh); sub.set(j); showRows(j === 0 ? 'm4_' : 'm4b_');
          if (j === 0) mountSimilarSolids(hh, wrapHooks(3)); else mountSimilar2D(hh, wrapHooks(3));
        }
        holder.append(sub.sw, hh);
        pick(0);
      }
    ];
    const S = makeSwitch(L.modes || ['1', '2', '3', '4'], (i) => setMode(i));
    const netBtn = document.createElement('button'); netBtn.type = 'button'; netBtn.className = 'btn-net';
    const netBar = document.createElement('div'); netBar.className = 'fig-controls'; netBar.appendChild(netBtn);
    const syncNet = () => { netBtn.textContent = netOn ? (L.netHide || 'Hide net') : (L.netShow || 'Show net (2D)'); netBtn.setAttribute('aria-pressed', String(netOn)); netBox.hidden = !netOn; netNote.hidden = !netOn; };
    netBtn.addEventListener('click', () => {
      netOn = !netOn; syncNet();
      const i = cur, raw = lastRaw[i];
      if (netOn && raw) { drawNet(netBox, i === 0 ? 'pyramid' : 'cone', raw, L); netNote.textContent = i === 0 ? `${pyramidNet(raw.base, raw.c, raw.a).n} × ½ × c × a = ½pa` : '½ × a × 2πR = πRa'; }
    });
    function setMode(i) {
      if (i === cur) return;
      cur = i; View3D.unmount(); clearNode(holder); S.set(i); netOn = false; syncNet(); clearNode(netBox); netBar.hidden = i > 1;
      showRows('m' + (i + 1) + '_');
      mounts[i](i);
    }
    container.append(S.sw, holder, netBar, netBox, netNote);
    setMode(0);
  }
  View3D.register('solids-g9', solidsG9);

  /* =====================================================================
     មេរៀន H — ផលធៀបត្រីកោណមាត្រ (trig-ratios)  [2D]
     ===================================================================== */
  /** ផលធៀបត្រីកោណមាត្រនៃមុំស្រួច A ក្នុងត្រីកោណកែងត្រង់ C (a ឈម, b ជាប់) — មុខងារសុទ្ធ */
  function trigRatios(a, b) {
    const c = Math.hypot(a, b);
    return { c, sin: a / c, cos: b / c, tan: a / b, cot: b / a, A: Math.atan2(a, b) / D };
  }
  /** តារាងមុំពិសេស ១៧ មុំលើរង្វង់ 360°: exact ជាអក្សរ [sin, cos, tan, cot], null = គ្មានន័យ — មុខងារសុទ្ធ */
  const SPECIAL = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];
  const REFX = {                                          // មុំយោងក្នុងកាដ្រង់ I
    0: ['0', '1', '0', null], 30: ['1/2', '√3/2', '√3/3', '√3'], 45: ['√2/2', '√2/2', '1', '1'],
    60: ['√3/2', '1/2', '√3', '√3/3'], 90: ['1', '0', null, '0']
  };
  const negS = (s) => (s === null || s === '0' ? s : '−' + s);
  const quadOf = (deg) => Math.floor((((deg % 360) + 360) % 360) / 90);        // 0..3 → កាដ្រង់ I..IV
  const refAngle = (deg) => { const d = ((deg % 360) + 360) % 360, q = Math.floor(d / 90); return q === 0 ? d : (q === 1 ? 180 - d : (q === 2 ? d - 180 : 360 - d)); };
  function exactTrig(deg) {
    const d = ((deg % 360) + 360) % 360;
    if (d === 0) return REFX[0].slice();
    if (d === 90) return REFX[90].slice();
    if (d === 180) return ['0', '−1', '0', null];
    if (d === 270) return ['−1', '0', null, '0'];
    const q = quadOf(d), r = REFX[refAngle(d)];
    const sg = [q < 2, q === 0 || q === 3, q === 0 || q === 2, q === 0 || q === 2];
    return r.map((s, i) => (sg[i] ? s : negS(s)));
  }
  const EXACT = {};
  SPECIAL.forEach((d) => { EXACT[d] = exactTrig(d); });
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  /** មុំជារ៉ាដ្យង់ជាប្រភាគនៃ π (ឧ. 150 → 5π/6) */
  function radLabel(deg) {
    if (deg < 0) return '−' + radLabel(-deg);
    if (deg === 0) return '0';
    const g = gcd(deg, 180), n = deg / g, m = 180 / g, head = n === 1 ? 'π' : n + 'π';
    return m === 1 ? head : head + '/' + m;
  }
  /** snap មុំ (0–360) ទៅមុំពិសេសជិតបំផុតក្នុង ១៧ មុំ; 0 និង 360 ស្មើគ្នា ជ្រើសមួយជិត cur */
  function snapAngle(a, cur) {
    let best = SPECIAL[0], bd = Infinity;
    SPECIAL.forEach((d) => {
      const diff = Math.min(Math.abs(d - a), 360 - Math.abs(d - a));
      if (diff < bd - 1e-9 || (Math.abs(diff - bd) < 1e-9 && Math.abs(d - cur) < Math.abs(best - cur))) { bd = diff; best = d; }
    });
    return best;
  }
  /* ---- KaTeX: បម្លែងតម្លៃពិតប្រាកដជា TeX (ប្រភាគឈរ + ឫសការេ) — មុខងារសុទ្ធ ---- */
  const sqTex = (s) => s.replace(/√(\d+)/g, '\\sqrt{$1}');
  /** '−√3/2' → '-\\frac{\\sqrt{3}}{2}'; null → '—' */
  function exTex(s) {
    if (s === null) return '—';
    const neg = s[0] === '−', b = neg ? s.slice(1) : s, m = b.split('/');
    return (neg ? '-' : '') + (m.length === 2 ? `\\frac{${sqTex(m[0])}}{${m[1]}}` : sqTex(b));
  }
  /** មុំដឺក្រេ → រ៉ាដ្យង់ជា TeX (150 → \\frac{5\\pi}{6}) */
  function radTex(deg) {
    if (deg < 0) return '-' + radTex(-deg);
    if (deg === 0) return '0';
    const g = gcd(deg, 180), n = deg / g, m = 180 / g, head = n === 1 ? '\\pi' : n + '\\pi';
    return m === 1 ? head : `\\frac{${head}}{${m}}`;
  }
  const mathHtml = (tex, display) => (window.renderMathTex ? window.renderMathTex(tex, display) : String(tex));
  const trigTex = (s) => s.replace(/sin|cos|tan|cot/g, (m) => '\\' + m).replace(/°/g, '^{\\circ}').replace(/−/g, '-');
  function trigTable(deg) {
    const s = Math.sin(deg * D), c = Math.cos(deg * D), ex = EXACT[deg];
    const t = ex[2] === null ? null : s / c, ct = ex[3] === null ? null : c / s;
    const vals = [s, c, t, ct];
    return vals.map((v, i) => ({ exact: ex[i], val: v === null ? null : (Math.abs(v) < 1e-12 ? 0 : v) }));
  }
  const fmtTrig = (e) => (e.exact === null ? '—' : `${e.exact} ≈ ${f3(e.val)}`);
  const quadText = (deg) => {
    const d = ((deg % 360) + 360) % 360;
    if (d % 90 === 0) return ({ 0: 'Ox⁺', 90: 'Oy⁺', 180: 'Ox⁻', 270: 'Oy⁻' })[d];
    return ['I', 'II', 'III', 'IV'][quadOf(d)];
  };
  function relText(deg) {
    const d = ((deg % 360) + 360) % 360, ex = EXACT[deg];
    if (d % 90 === 0) return `sin ${deg}° = ${ex[0]}, cos ${deg}° = ${ex[1]}`;
    const q = quadOf(d), r = refAngle(d);
    if (q === 0) return `sin ${deg}° = cos ${90 - deg}°, cos ${deg}° = sin ${90 - deg}°`;
    return `sin ${deg}° = ${q < 2 ? '' : '−'}sin ${r}°, cos ${deg}° = ${q === 0 || q === 3 ? '' : '−'}cos ${r}°`;
  }

  const relTex = (deg) => trigTex(relText(deg)).replace(/,\s*/, ',\\ \\ ');

  /** ត្រីកោណទូទៅ ABC (ចំណុចជា px, k = ឯកតា/px): ជ្រុង a b c, មុំ A B C (ដឺក្រេ), កាំចារឹកក្រៅ R — មុខងារសុទ្ធ */
  function solveTriangle(A, B, C, k) {
    const s = k || 1, a = dist(B, C) * s, b = dist(A, C) * s, c = dist(A, B) * s;
    const ang = (x, y, z) => Math.acos(clamp((y * y + z * z - x * x) / (2 * y * z), -1, 1));
    const rA = ang(a, b, c), rB = ang(b, a, c), rC = Math.PI - rA - rB;
    const cross = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x);
    const area = Math.abs(cross) * s * s / 2, R = a * b * c / (4 * area);
    const d2 = 2 * cross;
    const ux = ((A.x * A.x + A.y * A.y) * (B.y - C.y) + (B.x * B.x + B.y * B.y) * (C.y - A.y) + (C.x * C.x + C.y * C.y) * (A.y - B.y)) / d2;
    const uy = ((A.x * A.x + A.y * A.y) * (C.x - B.x) + (B.x * B.x + B.y * B.y) * (A.x - C.x) + (C.x * C.x + C.y * C.y) * (B.x - A.x)) / d2;
    return {
      a, b, c, rA, rB, rC, A: rA / D, B: rB / D, C: rC / D, area, R, center: { x: ux, y: uy },
      sinA: a / Math.sin(rA), sinB: b / Math.sin(rB), sinC: c / Math.sin(rC),
      cosA: b * b + c * c - 2 * b * c * Math.cos(rA), cosB: a * a + c * c - 2 * a * c * Math.cos(rB), cosC: a * a + b * b - 2 * a * b * Math.cos(rC)
    };
  }

  /** អនុគមន៍ត្រីកោណមាត្រច្រាស: មុំគោល (រ៉ាដ្យង់/ដឺក្រេ) + ដែនកំណត់ + ដែនតម្លៃ — មុខងារសុទ្ធ */
  const INV = {
    arcsin: { lo: -90, hi: 90, closed: true, xmax: 1, dom: '[−1, 1]', rng: '[−π/2, π/2]', quad: 'IV–I', f: (x) => Math.asin(clamp(x, -1, 1)), back: Math.sin },
    arccos: { lo: 0, hi: 180, closed: true, xmax: 1, dom: '[−1, 1]', rng: '[0, π]', quad: 'I–II', f: (x) => Math.acos(clamp(x, -1, 1)), back: Math.cos },
    arctan: { lo: -90, hi: 90, closed: false, xmax: 5, dom: 'ℝ  ([−5, 5])', rng: '(−π/2, π/2)', quad: 'IV–I', f: (x) => Math.atan(x), back: Math.tan },
    arccot: { lo: 0, hi: 180, closed: false, xmax: 5, dom: 'ℝ  ([−5, 5])', rng: '(0, π)', quad: 'I–II', f: (x) => PI / 2 - Math.atan(x), back: (t) => Math.cos(t) / Math.sin(t) }
  };
  const INV_ORDER = ['arcsin', 'arccos', 'arctan', 'arccot'];
  function inverseTrig(fn, x) { const m = INV[fn], rad = m.f(x); return { rad, deg: rad / D, check: m.back(rad), ...m }; }
  /** តម្លៃ x ពិសេស (snap): 0, ±1/2, ±√2/2, ±√3/2, ±1, ±√3/3, ±√3 */
  const XSPECIAL = [['0', 0], ['1/2', 0.5], ['√2/2', Math.SQRT1_2], ['√3/2', Math.sqrt(3) / 2], ['1', 1], ['√3/3', Math.sqrt(3) / 3], ['√3', Math.sqrt(3)]];
  const XVALS = XSPECIAL.reduce((acc, [n, v]) => (v === 0 ? acc.concat([[n, 0]]) : acc.concat([[n, v], ['−' + n, -v]])), []);
  function snapX(x, xmax, tol) {
    let best = null;
    XVALS.forEach(([n, v]) => { if (Math.abs(v) <= xmax + 1e-9 && Math.abs(v - x) <= (tol == null ? 0.015 : tol) && (best === null || Math.abs(v - x) < Math.abs(best[1] - x))) best = [n, v]; });
    return best ? best[1] : x;
  }
  const xLabel = (x) => { const m = XVALS.find(([, v]) => Math.abs(v - x) < 1e-9); return m ? `${m[0]} ≈ ${f3(x)}` : f2(x); };
  /** មុំជារ៉ាដ្យង់: ជាប្រភាគ π បើជាមុំពិសេស (ពហុគុណ 15°) */
  function angText(rad) {
    const deg = rad / D, r15 = Math.round(deg / 15) * 15;
    const exact = Math.abs(deg - r15) < 1e-7;
    return exact ? `${radLabel(r15)} ≈ ${f3(rad)}` : `${f3(rad / PI)}π ≈ ${f3(rad)}`;
  }

  /* ---- របៀប ១: ត្រីកោណកែងត្រង់ C ---- */
  const TR = { C: { x: 60, y: 255 }, A0: 75, B0: 100, AMIN: 25, AMAX: 200, BMIN: 25, BMAX: 300 };
  function mountTrig1(stage, api, L) {
    const { C } = TR;
    let S = { b: TR.A0, a: TR.B0 };                      // b = CA (បញ្ឈរ), a = BC (ផ្ដេក)
    const svg = newSvg(stage, L.aria);
    const tri = el('polygon', { fill: 'rgba(37,99,235,.08)', stroke: '#1f2937', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, svg);
    const rm = el('polyline', RM, svg), arcA = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2.5 }, svg);
    const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C');
    const sa = lbl(svg, 'a', { 'font-size': 14, fill: '#dc2626' }), sb = lbl(svg, 'b', { 'font-size': 14, fill: '#2563eb' }), sc = lbl(svg, 'c', { 'font-size': 14 });
    const tA = lbl(svg, '', { 'font-size': 13, 'font-style': 'normal', 'font-weight': 700, fill: '#7c3aed', 'text-anchor': 'middle' });
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B');
    hA.setAttribute('fill', '#7c3aed'); hB.setAttribute('fill', '#2563eb');
    function update() {
      const A = { x: C.x, y: C.y - S.b }, B = { x: C.x + S.a, y: C.y };
      tri.setAttribute('points', `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`);
      rightMark(rm, C, A, B, 12); angArc(arcA, A, C, B, 28);
      place(lA, A.x, A.y - 15); place(lB, B.x + 16, B.y + 6); place(lC, C.x - 16, C.y + 14);
      place(sa, (C.x + B.x) / 2, C.y + 20); place(sb, C.x - 14, (A.y + C.y) / 2);
      const mc = mid(A, B), uc = unitVec(C, mc); place(sc, mc.x + uc.x * 14, mc.y + uc.y * 14);
      const wA = unitVec(A, mid(C, B)); place(tA, A.x + wA.x * 44, A.y + wA.y * 44);
      setPt(hA, A); setPt(hB, B);
      const a = S.a / UN, b = S.b / UN, r = trigRatios(a, b);
      tA.textContent = f1(r.A) + '°';
      api.emit('m1_', {
        a: f2(a), b: f2(b), c: f2(r.c), A: r.A,
        sin: f3(r.sin), cos: f3(r.cos), tan: f3(r.tan), cot: f3(r.cot),
        d1: `${f2(r.c * r.sin)} = ${f2(a)}`, d2: `${f2(b * r.tan)} = ${f2(a)}`,
        d3: `${f3(r.sin / r.cos)} = ${f3(r.tan)}`, d4: `${f3(r.sin * r.sin)} + ${f3(r.cos * r.cos)} = ${f3(r.sin * r.sin + r.cos * r.cos)}`
      }, { a, b, c: r.c, A: r.A, sin: r.sin, cos: r.cos, tan: r.tan, cot: r.cot });
    }
    attachDrag(svg, hA, (p) => { S = { ...S, b: clamp(Math.round((C.y - p.y) / 5) * 5, TR.AMIN, TR.AMAX) }; update(); });
    attachDrag(svg, hB, (p) => { S = { ...S, a: clamp(Math.round((p.x - C.x) / 5) * 5, TR.BMIN, TR.BMAX) }; update(); });
    stage.appendChild(resetBar(L, () => { S = { b: TR.A0, a: TR.B0 }; update(); }));
    update();
  }

  /* ---- របៀប ២: ត្រីកោណពិសេស ---- */
  const SP = { C30: { x: 50, y: 150 }, C45: { x: 50, y: 255 }, S0: 60, MIN: 30, MAX: 110 };   // C30 នៅកណ្តាលកម្ពស់ ដើម្បីដាក់ B′ (ស៊ីមេទ្រីនៃ B) ក្នុងស៊ុម
  function mountSpecial(kind) {                           // kind 30 = ½ សម័ង្ស (1:√3:2), 45 = សមបាត (1:1:√2)
    const pre = kind === 30 ? 'm2a_' : 'm2b_';
    return function (stage, api, L) {
      const C = kind === 30 ? SP.C30 : SP.C45;
      let s = SP.S0;
      let replay = null; const stopA = () => { if (replay) replay.stopAnim(); };
      const svg = newSvg(stage, L.aria);
      const tri = el('polygon', { fill: 'rgba(37,99,235,.08)', stroke: 'none' }, svg);
      const eBase = kind === 30 ? line(svg, '#6b7280', 1.8, { 'stroke-dasharray': '6 4' }) : null;      // បាតត្រីកោណសម័ង្ស BB′
      const eABp = kind === 30 ? line(svg, '#6b7280', 1.8, { 'stroke-dasharray': '6 4' }) : null;       // ជ្រុង AB′
      const arc1 = kind === 30 ? el('path', { fill: 'none', stroke: '#f59e0b', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, svg) : null;
      const arc2 = kind === 30 ? el('path', { fill: 'none', stroke: '#f59e0b', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, svg) : null;
      const arcT = kind === 45 ? el('path', { fill: 'none', stroke: '#f59e0b', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, svg) : null;   // ធ្នូផ្ទេរប្រវែង CA → CB
      const eBC = line(svg, '#1f2937', 2.5), eCA = line(svg, '#1f2937', 2.5), eAB = line(svg, '#1f2937', 2.5);
      const rm = el('polyline', RM, svg), arcA = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2.5 }, svg), arcB = el('path', { fill: 'none', stroke: '#059669', 'stroke-width': 2.5 }, svg);
      const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C'), lBp = kind === 30 ? lbl(svg, 'B′') : null;
      const sa = lbl(svg, 'a', { 'font-size': 14, fill: '#dc2626' }), sb = lbl(svg, 'b', { 'font-size': 14, fill: '#2563eb' }), sc = lbl(svg, 'c', { 'font-size': 14 });
      const tA = lbl(svg, '', { 'font-size': 13, 'font-style': 'normal', 'font-weight': 700, fill: '#7c3aed', 'text-anchor': 'middle' });
      const tB = lbl(svg, '', { 'font-size': 13, 'font-style': 'normal', 'font-weight': 700, fill: '#059669', 'text-anchor': 'middle' });
      const rt = lbl(svg, kind === 30 ? '1 : √3 : 2' : '1 : 1 : √2', { 'font-size': 15, 'font-style': 'normal', 'font-weight': 700, fill: '#1f2937', 'text-anchor': 'end' });
      place(rt, W - 14, 22);
      const h = makeHandle(svg, 'B'); h.setAttribute('fill', '#2563eb');
      const pts = () => { const bpx = kind === 30 ? s * Math.sqrt(3) : s; return { bpx, A: { x: C.x + bpx, y: C.y }, B: { x: C.x, y: C.y - s }, Bp: { x: C.x, y: C.y + s } }; };
      function update() {
        const { bpx, A, B, Bp } = pts();
        tri.setAttribute('points', `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`);
        setLine(eBC, B, C); setLine(eCA, C, A); setLine(eAB, B, A);
        if (kind === 30) {
          setLine(eBase, Bp, B); setLine(eABp, A, Bp);
          const aB = Math.atan2(A.y - B.y, A.x - B.x), aP = Math.atan2(A.y - Bp.y, A.x - Bp.x);
          arc1.setAttribute('d', arcSeg(B, 2 * s, aB - 0.3, 0.6)); arc2.setAttribute('d', arcSeg(Bp, 2 * s, aP - 0.3, 0.6));
          place(lBp, Bp.x - 16, Bp.y + 14);
        } else arcT.setAttribute('d', arcSeg(C, s, 0, -Math.PI / 2));
        rightMark(rm, C, A, B, 12); angArc(arcA, A, C, B, 30); angArc(arcB, B, A, C, 24);
        place(lA, A.x + 16, A.y + 6); place(lB, B.x, B.y - 15); place(lC, C.x - 16, C.y + 14);
        place(sa, C.x - 14, (B.y + C.y) / 2); place(sb, (C.x + A.x) / 2, C.y + 20);
        const mc = mid(A, B), uc = unitVec(C, mc); place(sc, mc.x + uc.x * 14, mc.y + uc.y * 14);
        const wA = unitVec(A, mid(B, C)), wB = unitVec(B, mid(A, C));
        place(tA, A.x + wA.x * 50, A.y + wA.y * 50 - 4); place(tB, B.x + wB.x * 40, B.y + wB.y * 40);
        tA.textContent = f1(angleAt(A, B, C)) + '°'; tB.textContent = f1(angleAt(B, A, C)) + '°';
        setPt(h, B);
        const a = s / UN, b = bpx / UN, r = trigRatios(a, b), ex = EXACT[kind];
        api.emit(pre, {
          A: angleAt(A, B, C), B: angleAt(B, A, C), a: f2(a), b: f2(b), c: f2(r.c),
          rb: f3(b / a), rc: f3(r.c / a),
          ratio: kind === 30 ? '1 : √3 : 2' : '1 : 1 : √2',
          sin: `${ex[0]} = ${f3(r.sin)}`, cos: `${ex[1]} = ${f3(r.cos)}`, tan: `${ex[2]} = ${f3(r.tan)}`
        }, { kind, s: a, a, b, c: r.c, rb: b / a, rc: r.c / a });
      }
      attachDrag(svg, h, (p) => { s = clamp(Math.round((C.y - p.y) / 5) * 5, SP.MIN, SP.MAX); update(); });
      stage.appendChild(resetBar(L, () => { stopA(); s = SP.S0; update(); }));
      update();
      h.addEventListener('pointerdown', stopA);
      if (kind === 30) {
        // (១) បន្ទាត់គូសបាត BB′ (២) ដែកឈានសង់ត្រីកោណសម័ង្ស ABB′ (៣) បន្ទាត់កែងគូសកម្ពស់ AC ពុះជាពីរ (៤) មុំ និងផលធៀប 1 : √3 : 2
        replay = addReplay(stage, svg, api, L, [
          [eBase, eBC, lB, lBp, h],
          [arc1, arc2, eAB, eABp, lA],
          [eCA, rm, lC, tri],
          [arcA, arcB, tA, tB, sa, sb, sc, rt]
        ], [
          () => { const { B, Bp } = pts(); return [{ type: 'ruler', a: Bp, b: B, reveal: [eBase] }]; },
          () => { const { A, B, Bp } = pts(), aB = Math.atan2(A.y - B.y, A.x - B.x), aP = Math.atan2(A.y - Bp.y, A.x - Bp.x);
            return [{ type: 'compass', c: B, r: 2 * s, a0: aB - 0.3, sweep: 0.6, reveal: [arc1] },
              { type: 'compass', c: Bp, r: 2 * s, a0: aP - 0.3, sweep: 0.6, reveal: [arc2] },
              { type: 'ruler', a: B, b: A, reveal: [eAB] }, { type: 'ruler', a: A, b: Bp, reveal: [eABp] }]; },
          () => { const { A } = pts(); return [{ type: 'square', a: C, b: A, w: { x: 0, y: -1 }, reveal: [eCA] }]; },
          () => []
        ]);
      } else {
        // (១) បន្ទាត់គូសជ្រុង CA (២) បន្ទាត់កែងគូសជ្រុង CB + ដែកឈានផ្ទេរប្រវែង CA → CB (៣) បន្ទាត់ភ្ជាប់អ៊ីប៉ូតេនុស AB (៤) មុំ និងផលធៀប 1 : 1 : √2
        replay = addReplay(stage, svg, api, L, [
          [eCA, lC, lA],
          [eBC, arcT, lB, rm, h],
          [eAB, tri],
          [arcA, arcB, tA, tB, sa, sb, sc, rt]
        ], [
          () => { const { A } = pts(); return [{ type: 'ruler', a: C, b: A, reveal: [eCA] }]; },
          () => { const { B } = pts(); return [{ type: 'square', a: C, b: B, w: { x: 1, y: 0 }, reveal: [eBC] },
            { type: 'compass', c: C, r: s, a0: 0, sweep: -Math.PI / 2, reveal: [arcT] }]; },
          () => { const { A, B } = pts(); return [{ type: 'ruler', a: B, b: A, reveal: [eAB] }]; },
          () => []
        ]);
      }
      return () => replay.destroyAnim();
    };
  }

  /* ---- រង្វង់ត្រីកោណមាត្រ (ប្រើក្នុងរបៀប ៣ និង ៥) ---- */
  const UC = { O: { x: 200, y: 150 }, R: 100 };
  const pol = (deg, r) => ({ x: UC.O.x + r * Math.cos(deg * D), y: UC.O.y - r * Math.sin(deg * D) });
  /** ស៊ុមសស្រាលជុំវិញស្លាក (paint-order: stroke; stroke: #fff; stroke-width: 4px) កុំឱ្យបន្ទាត់កាត់ស្លាក */
  const halo = (n) => { n.setAttribute('paint-order', 'stroke'); n.setAttribute('stroke', '#fff'); n.setAttribute('stroke-width', '4'); n.setAttribute('stroke-linejoin', 'round'); n.style.paintOrder = 'stroke'; n.style.stroke = '#fff'; n.style.strokeWidth = '4px'; n.style.pointerEvents = 'none'; return n; };
  const NUM = { 'font-style': 'normal' };
  const MATH_FONT = "KaTeX_Math, 'Times New Roman', serif", MAIN_FONT = "KaTeX_Main, 'Times New Roman', serif";
  /** ធ្នូពី 0 ដល់ deg (ទ្រនិចច្រាស) កាំ r ជុំវិញ O; deg អវិជ្ជមានបានដែរ; 360 = រង្វង់ពេញ */
  function sweepD(r, deg) {
    const O = UC.O;
    if (Math.abs(deg) < 1e-9) return '';
    const sg = deg > 0 ? 0 : 1, a = Math.abs(deg);
    const pt = (t) => `${O.x + r * Math.cos(t * D)} ${O.y - r * Math.sin(t * D)}`;
    if (a >= 359.999) return `M ${O.x + r} ${O.y} A ${r} ${r} 0 1 0 ${O.x - r} ${O.y} A ${r} ${r} 0 1 0 ${O.x + r} ${O.y}`;
    return `M ${O.x + r} ${O.y} A ${r} ${r} 0 ${a > 180 ? 1 : 0} ${sg} ${pt(deg)}`;
  }
  const arcBetween = (r, a0, a1) => `M ${pol(a0, r).x} ${pol(a0, r).y} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${pol(a1, r).x} ${pol(a1, r).y}`;

  /* ---- គេចស្លាកកុំឱ្យជាន់គ្នា (មុខងារសុទ្ធ): ប្រអប់ប៉ាន់ស្មាន + ជ្រើសទីតាំងទំនេរដំបូងបំផុតក្នុងបញ្ជីបេក្ខភាព ---- */
  const boxOf = (x, y, w, h) => ({ x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 });
  const boxHit = (a, b, g) => a.x0 < b.x1 + g && a.x1 > b.x0 - g && a.y0 < b.y1 + g && a.y1 > b.y0 - g;
  const textBox = (str, size, x, y, bold) => boxOf(x, y, String(str).length * size * (bold ? 0.5 : 0.46) + 3, size * 1.2);
  function pickSpot(w, h, cands, taken) {
    for (const c of cands) {
      const b = boxOf(c.x, c.y, w, h);
      if (b.x0 >= 3 && b.x1 <= W - 3 && b.y0 >= 2 && b.y1 <= HT - 2 && !taken.some((t) => boxHit(b, t, 1))) return { c, b };
    }
    return { c: cands[0], b: boxOf(cands[0].x, cands[0].y, w, h) };
  }
  /** បេក្ខភាពជុំវិញចំណុច base តាមលំដាប់ជិតមុន (dxs/dys តាមអាទិភាព) */
  const spread = (base, dxs, dys) => {
    const out = [];
    dys.forEach((dy) => dxs.forEach((dx) => out.push({ x: base.x + dx, y: base.y + dy })));
    return out.sort((p, q) => Math.hypot(p.x - base.x, p.y - base.y) - Math.hypot(q.x - base.x, q.y - base.y));
  };
  /** បេក្ខភាពជុំវិញចំណុច p: ចម្ងាយ dists × ទិស (ចាប់ពីទិសចេញពី O មុន) */
  function ringSpots(p, a0, dists) {
    const out = [];
    dists.forEach((r) => {
      const ds = []; for (let k = 0; k < 24; k++) ds.push(k % 2 ? Math.ceil(k / 2) * 15 : -(k / 2) * 15);
      ds.sort((a, b) => Math.abs(a) - Math.abs(b)).forEach((d) => out.push({ x: p.x + r * Math.cos((a0 + d) * D), y: p.y - r * Math.sin((a0 + d) * D) }));
    });
    return out;
  }
  /** ប្រភាគឈរ SVG (ដូចក្នុងសៀវភៅ): ភាគយក/ភាគបែង + បន្ទាត់ប្រភាគផ្ដេក; π ទ្រេតតាម KaTeX_Math */
  function mathText(svg, str, size, fill) {
    const t = lbl(svg, '', { 'font-size': size, 'font-style': 'normal', 'font-family': MAIN_FONT, fill });
    String(str).split(/(π)/).filter(Boolean).forEach((part) => { const s = el('tspan', part === 'π' ? { 'font-style': 'italic', 'font-family': MATH_FONT } : { 'font-style': 'normal' }, t); s.textContent = part; });
    return halo(t);
  }
  function svgFrac(svg, num, den, size, fill) {
    const g = el('g', { 'data-rad': den === null ? num : num + '/' + den, 'aria-hidden': 'true' }, svg); g.style.pointerEvents = 'none';
    const n = mathText(g, num, size, fill);
    if (den === null) return { g, w: String(num).length * size * 0.5 + 4, h: size * 1.2, at(x, y) { n.setAttribute('x', x); n.setAttribute('y', y + size * 0.35); } };
    const bar = line(g, fill, 1.1, { 'stroke-linecap': 'butt' }), barHalo = line(g, '#fff', 4, { 'stroke-linecap': 'butt' });
    g.insertBefore(barHalo, n); g.insertBefore(bar, n);
    const d = mathText(g, den, size, fill), w = Math.max(String(num).length, String(den).length) * size * 0.52 + 3;
    return {
      g, w, h: size * 2.3,
      at(x, y) {
        [bar, barHalo].forEach((b) => setLine(b, { x: x - w / 2 + 1, y }, { x: x + w / 2 - 1, y }));
        n.setAttribute('x', x); n.setAttribute('y', y - 2.5); d.setAttribute('x', x); d.setAttribute('y', y + size * 0.85 + 1.5);
      }
    };
  }
  /** គូរអ័ក្ស + រង្វង់ + (បើ labelled) ស្លាកដឺក្រេខាងក្នុង និងរ៉ាដ្យង់ជាប្រភាគខាងក្រៅ; ត្រឡប់បញ្ជីប្រអប់ស្លាកថេរ */
  function circleBase(svg, labelled) {
    const { O, R } = UC, fixed = [];
    el('circle', { cx: O.x, cy: O.y, r: R, fill: 'rgba(37,99,235,.05)', stroke: '#9ca3af', 'stroke-width': 2 }, svg);
    line(svg, '#6b7280', 1.5, { x1: O.x - 138, y1: O.y, x2: O.x + 138, y2: O.y });
    line(svg, '#6b7280', 1.5, { x1: O.x, y1: O.y + 138, x2: O.x, y2: O.y - 138 });
    el('polygon', { points: `${O.x + 142},${O.y} ${O.x + 133},${O.y - 4} ${O.x + 133},${O.y + 4}`, fill: '#6b7280' }, svg);
    el('polygon', { points: `${O.x},${O.y - 142} ${O.x - 4},${O.y - 133} ${O.x + 4},${O.y - 133}`, fill: '#6b7280' }, svg);
    const ox = lbl(svg, 'Ox', Object.assign({ 'font-size': 12 }, NUM)); place(ox, O.x + 152, O.y + 14); fixed.push(textBox('Ox', 12, O.x + 152, O.y + 15));
    const oy = lbl(svg, 'Oy', Object.assign({ 'font-size': 12 }, NUM)); place(oy, O.x - 14, O.y - 142); fixed.push(textBox('Oy', 12, O.x - 14, O.y - 141));
    [['I', 45], ['II', 135], ['III', 225], ['IV', 315]].forEach(([n, a]) => { const q = lbl(svg, n, Object.assign({ 'font-size': 15, fill: '#cbd5e1', 'font-weight': 700 }, NUM)); const p = pol(a, R * 0.5); place(q, p.x, p.y); q.style.pointerEvents = 'none'; });
    if (labelled) {
      SPECIAL.forEach((d) => {
        if (d === 360) return;
        /* ដឺក្រេ: ជួរក្នុង (ជិតគែមរង្វង់); រ៉ាដ្យង់: ជួរក្រៅ — ពីរជួរដាច់ពីគ្នា មិនជាន់ */
        let pd = pol(d, R - 20), pr = pol(d, R + 27);
        if (d === 0) { pd = { x: O.x + R - 31, y: O.y - 11 }; pr = { x: O.x + R + 25, y: O.y + 15 }; }
        else if (d === 90) { pd = { x: O.x + 17, y: O.y - R + 20 }; pr = { x: O.x + 17, y: O.y - R - 27 }; }
        else if (d === 180) { pd = { x: O.x - R + 22, y: O.y - 11 }; pr = { x: O.x - R - 20, y: O.y + 15 }; }
        else if (d === 270) { pd = { x: O.x + 17, y: O.y + R - 20 }; pr = { x: O.x + 17, y: O.y + R + 27 }; }
        const dtxt = d === 0 ? '0°/360°' : d + '°';
        const dn = halo(lbl(svg, dtxt, Object.assign({ 'font-size': 10.5, fill: '#1f2937' }, NUM)));
        place(dn, pd.x, pd.y); fixed.push(textBox(dtxt, 10.5, pd.x, pd.y + 1));
        let fr;
        if (d === 0) { fr = svgFrac(svg, '0 / 2π', null, 10.5, '#4b5563'); fr.at(pr.x, pr.y); }
        else {
          const g = gcd(d, 180), n = d / g, m = 180 / g;
          fr = svgFrac(svg, n === 1 ? 'π' : n + 'π', m === 1 ? null : String(m), 10.5, '#4b5563'); fr.at(pr.x, pr.y);
        }
        fixed.push(boxOf(pr.x, pr.y, fr.w, fr.h));
      });
    }
    return fixed;
  }

  /* ---- របៀប ៣: រង្វង់ត្រីកោណមាត្រ 360° (ដឺក្រេ & រ៉ាដ្យង់) ---- */
  function mountTable(stage, api, L) {
    const { O, R } = UC;
    let deg = 30;
    const layers = { sin: true, cos: true, tan: true, cot: true };
    const svg = newSvg(stage, L.aria);
    const fixed = circleBase(svg, true);
    fixed.push(textBox('O', 16, O.x - 10, O.y + 15));
    const COL = { cos: '#2563eb', sin: '#dc2626', tan: '#d97706', cot: '#059669' };
    /* ដាក់បន្ទាត់កោង/កាំនៅខាងក្រោមស្លាកដឺក្រេ-រ៉ាដ្យង់ កុំឱ្យបន្ទាត់ cot θ កាត់លើ π/3 */
    const lineLayer = el('g', { class: 'uc-lines' });
    const firstLbl = Array.from(svg.children).find((n) => n.tagName === 'text' && n.textContent === '0°/360°');
    if (firstLbl) svg.insertBefore(lineLayer, firstLbl); else svg.appendChild(lineLayer);
    const guideV = line(lineLayer, '#9ca3af', 1.2, { 'stroke-dasharray': '4 3' }), guideH = line(lineLayer, '#9ca3af', 1.2, { 'stroke-dasharray': '4 3' });
    const tanRay = line(lineLayer, COL.tan, 1.2, { 'stroke-dasharray': '5 3', 'data-ray': 'tan' }), cotRay = line(lineLayer, COL.cot, 1.2, { 'stroke-dasharray': '5 3', 'data-ray': 'cot' });
    const tanLine = line(lineLayer, COL.tan, 3.4, { 'data-seg': 'tan' }), cotLine = line(lineLayer, COL.cot, 3.4, { 'data-seg': 'cot' });
    const cosL = line(lineLayer, COL.cos, 3.4, { 'data-seg': 'cos' }), sinL = line(lineLayer, COL.sin, 3.4, { 'data-seg': 'sin' }), rad = line(lineLayer, '#1f2937', 2.6);
    const arc = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2.5 }, lineLayer);
    const marks = SPECIAL.map((d) => {
      const m = dot(svg, '#9ca3af', 4.5); m.dataset.deg = String(d); setPt(m, pol(d, R));
      if (d === 360) m.style.pointerEvents = 'none'; else m.style.cursor = 'pointer';
      m.addEventListener('click', () => select(d === 0 && deg === 0 ? 360 : d));
      if (d === 360) m.setAttribute('r', 3);
      return m;
    });
    const tags = {};
    [['cos', 'cos θ'], ['sin', 'sin θ'], ['tan', 'tan θ'], ['cot', 'cot θ']].forEach(([k, s]) => { tags[k] = halo(lbl(svg, s, Object.assign({ 'font-size': 11, fill: COL[k], 'font-weight': 700 }, NUM))); tags[k].dataset.tag = k; });
    const lO = lbl(svg, 'O'), lP = halo(lbl(svg, 'P', Object.assign({ 'font-size': 14, 'font-weight': 700, fill: '#7c3aed' }, NUM))), tA = halo(lbl(svg, '', Object.assign({ 'font-size': 11, 'font-weight': 700, fill: '#7c3aed' }, NUM)));
    lP.dataset.tag = 'P'; tA.dataset.tag = 'angle';
    place(lO, O.x - 10, O.y + 14);
    const hP = makeHandle(svg, 'P'); hP.setAttribute('fill', '#7c3aed');
    const show = (n, on) => { n.style.display = on ? '' : 'none'; };
    /* ប៊ូតុងបិទ/បើកស្រទាប់ sin θ, cos θ, tan θ, cot θ ដោយឯករាជ្យ */
    const togBar = document.createElement('div'); togBar.className = 'fig-controls trig-toggles'; togBar.setAttribute('role', 'group');
    const togBtns = {};
    [['sin', 'sin θ'], ['cos', 'cos θ'], ['tan', 'tan θ'], ['cot', 'cot θ']].forEach(([k, label]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'trig-layer-btn'; b.dataset.layer = k; b.textContent = label;
      b.setAttribute('aria-pressed', 'true');
      b.addEventListener('click', () => { layers[k] = !layers[k]; b.setAttribute('aria-pressed', String(layers[k])); update(); });
      togBar.appendChild(b); togBtns[k] = b;
    });
    /* តារាង HTML: ១ ជួរក្នុងមួយមុំ (១៧ ជួរ) — តម្លៃទាំងអស់ជា KaTeX (data-plain = អត្ថបទធម្មតាសម្រាប់ផ្ទៀងផ្ទាត់) */
    const wrap = document.createElement('div'); wrap.className = 'trig-table-wrap'; wrap.style.cssText = 'overflow:auto;max-height:230px;margin-top:8px';
    const tbl = document.createElement('table'); tbl.className = 'trig-table'; tbl.style.cssText = 'border-collapse:collapse;margin:0 auto;font-size:13px;text-align:center';
    const head = document.createElement('tr');
    [['θ°', '\\theta^{\\circ}'], ['θ rad', '\\theta\\ \\mathrm{rad}'], ['sin θ', '\\sin\\theta'], ['cos θ', '\\cos\\theta'], ['tan θ', '\\tan\\theta'], ['cot θ', '\\cot\\theta']].forEach(([plain, tex]) => {
      const th = document.createElement('th'); th.innerHTML = mathHtml(tex); th.dataset.plain = plain; th.style.cssText = 'position:sticky;top:0;z-index:3;background:#f3f4f6'; head.appendChild(th);
    });
    tbl.appendChild(head);
    const cells = {}, rows = {}, colBtn = [];
    SPECIAL.forEach((d) => {
      const tr = document.createElement('tr'); tr.dataset.deg = String(d); rows[d] = tr;
      const t0 = document.createElement('td'), b = document.createElement('button');
      b.type = 'button'; b.className = 'trig-col'; b.dataset.deg = String(d); b.textContent = d + '°'; b.addEventListener('click', () => select(d)); t0.appendChild(b); tr.appendChild(t0); colBtn.push(b);
      const t1 = document.createElement('td'); t1.innerHTML = mathHtml(radTex(d)); t1.dataset.plain = radLabel(d); tr.appendChild(t1);
      ['sin', 'cos', 'tan', 'cot'].forEach((n, ri) => {
        const td = document.createElement('td'), ex = EXACT[d][ri]; td.dataset.deg = String(d); td.dataset.fn = n;
        if (ex === null) td.textContent = '—'; else { td.innerHTML = mathHtml(exTex(ex)); td.dataset.plain = ex; }
        cells[n + d] = td; tr.appendChild(td);
      });
      tbl.appendChild(tr);
    });
    tbl.querySelectorAll('td,th').forEach((c) => { c.style.border = '1px solid #d1d5db'; c.style.padding = '3px 6px'; });
    wrap.appendChild(tbl);
    function update() {
      const P = pol(deg, R), Px = { x: P.x, y: O.y }, Py = { x: O.x, y: P.y };
      setLine(rad, O, P); setLine(cosL, O, Px); setLine(sinL, O, Py); setPt(hP, P);
      setLine(guideV, P, Px); setLine(guideH, P, Py);
      show(cosL, layers.cos); show(guideV, layers.cos); show(sinL, layers.sin); show(guideH, layers.sin);
      const t = trigTable(deg), s = t[0].val, c = t[1].val;
      const tv = t[2].val, cv = t[3].val;
      const showTan = layers.tan && tv !== null, showCot = layers.cot && cv !== null;
      show(tanLine, showTan); show(tanRay, showTan); show(tags.tan, showTan);
      show(cotLine, showCot); show(cotRay, showCot); show(tags.cot, showCot);
      /* ស្លាកផ្លាស់ទីដាក់ទៅកន្លែងទំនេរ: រក្សាបញ្ជីប្រអប់ដែលបានកាន់ (ស្លាកដឺក្រេ/រ៉ាដ្យង់ + ស្លាកដែលបានដាក់រួច) */
      const taken = fixed.slice(), wdt = (n, sz, bold) => String(n.textContent).length * sz * (bold ? 0.5 : 0.46) + 3;
      const put = (node, sz, bold, cands) => { const w = wdt(node, sz, bold), h = sz * 1.2, r = pickSpot(w, h + 2, cands.map((p) => ({ x: p.x, y: p.y + 1 })), taken); place(node, r.c.x, r.c.y - 1); taken.push(r.b); };
      taken.push(boxOf(P.x, P.y, 18, 18));                 // ចំណុចអូស P
      if (showTan) {
        const ty = clamp(O.y - R * tv, O.y - 140, O.y + 140), T = { x: O.x + R, y: ty };
        setLine(tanLine, { x: O.x + R, y: O.y }, T); setLine(tanRay, c >= 0 ? O : P, T);
        const my = (O.y + ty) / 2, bx = O.x + R + 22;
        put(tags.tan, 11, true, spread({ x: bx, y: my }, [0, 8, 16, -44, -52], [0, -12, 12, -24, 24, -36, 36, -50, 50]).concat(spread({ x: O.x + R - 24, y: my }, [0, -10], [0, -14, 14, -28, 28])));
      }
      if (showCot) {
        const cx = clamp(O.x + R * cv, O.x - 140, O.x + 140), C = { x: cx, y: O.y - R }, mx = (O.x + cx) / 2, up = O.y - R - 11, dn = O.y - R + 13;
        setLine(cotLine, { x: O.x, y: O.y - R }, C); setLine(cotRay, s >= 0 ? O : P, C);
        put(tags.cot, 11, true, spread({ x: mx, y: up }, [0, 14, -14, 28, -28, 42, -42, 56, -56], [0]).concat(spread({ x: mx, y: dn }, [0, 14, -14, 28, -28, 42, -42], [0, 12])));
      }
      const side = s >= 0 ? 1 : -1;
      const showCosTag = layers.cos && Math.abs(c) > 0.05, showSinTag = layers.sin && Math.abs(s) > 0.05;
      show(tags.cos, showCosTag); show(tags.sin, showSinTag);
      if (showCosTag) put(tags.cos, 11, true, spread({ x: (O.x + Px.x) / 2, y: O.y + side * 13 }, [0, 12, -12, 24, -24, 36, -36], [0, -2 * side * 13 + 0.001, side * 12]));
      if (showSinTag) put(tags.sin, 11, true, spread({ x: O.x + (c >= 0 ? -23 : 23), y: (O.y + Py.y) / 2 }, [0, (c >= 0 ? -6 : 6), (c >= 0 ? 46 : -46)], [0, -12, 12, -24, 24, -36, 36]));
      /* ស្លាកដែលមានកន្លែងជ្រើសច្រើន (P និងមុំ θ) ដាក់ក្រោយគេ ដើម្បីគេចស្លាកបន្ទាត់ដែលមានកន្លែងតិច */
      const mA = deg === 0 ? 0 : (deg === 360 ? 45 : deg / 2); tA.textContent = deg + '°';
      put(tA, 11, true, [30, 36, 42, 48, 54].map((r) => pol(mA, r)).concat(ringSpots(pol(mA, 40), mA, [10, 18])));
      put(lP, 14, true, ringSpots(P, deg, [15, 21, 27, 34]));
      arc.setAttribute('d', sweepD(24, deg));
      SPECIAL.forEach((d, i) => { marks[i].setAttribute('fill', d === deg ? '#7c3aed' : '#9ca3af'); colBtn[i].setAttribute('aria-pressed', String(d === deg)); });
      Object.keys(cells).forEach((k) => { const sel = +cells[k].dataset.deg === deg; cells[k].style.background = sel ? '#ede9fe' : ''; cells[k].style.fontWeight = sel ? '700' : ''; });
      colBtn.forEach((b) => { b.style.background = +b.dataset.deg === deg ? '#7c3aed' : ''; b.style.color = +b.dataset.deg === deg ? '#fff' : ''; });
      rows[deg].querySelectorAll('td:nth-child(2)').forEach((x) => { x.style.background = '#ede9fe'; });
      SPECIAL.forEach((d) => { if (d !== deg) rows[d].querySelectorAll('td:nth-child(2)').forEach((x) => { x.style.background = ''; }); });
      const rt = rows[deg].offsetTop; if (wrap.clientHeight) wrap.scrollTop = Math.max(0, rt - wrap.clientHeight / 2);
      const mv = (tex, plain) => ({ tex, plain });
      const ft = (e) => (e.exact === null ? '—' : mv(`${exTex(e.exact)} \\approx ${f3(e.val)}`, fmtTrig(e)));
      api.emit('m3_', {
        ang: deg, rad: mv(`${radTex(deg)} \\approx ${f3(deg * D)}`, `${radLabel(deg)} ≈ ${f3(deg * D)}`), quad: quadText(deg), sin: ft(t[0]), cos: ft(t[1]), tan: ft(t[2]), cot: ft(t[3]),
        eq: mv(`${f3(s * s)} + ${f3(c * c)} = ${f3(s * s + c * c)}`, `${f3(s * s)} + ${f3(c * c)} = ${f3(s * s + c * c)}`), rel: mv(relTex(deg), relText(deg))
      }, { deg, sin: s, cos: c, tan: tv, cot: cv });
    }
    function select(d) { deg = d; update(); }
    attachDrag(svg, hP, (p) => {
      let a = Math.atan2(O.y - p.y, p.x - O.x) / D;
      if (a < 0) a += 360;
      select(snapAngle(a, deg));
    });
    stage.append(togBar, wrap, resetBar(L, () => {
      deg = 30;
      Object.keys(layers).forEach((k) => { layers[k] = true; togBtns[k].setAttribute('aria-pressed', 'true'); });
      update();
    }));
    update();
  }

  /* ---- របៀប ៤: ទ្រឹស្តីបទស៊ីនុស និងកូស៊ីនុស ---- */
  const LW = { A0: { x: 175, y: 55 }, B0: { x: 75, y: 225 }, C0: { x: 315, y: 215 }, MINANG: 8, MINSIDE: 30 };
  function mountLaws(stage, api, L) {
    let S = { A: { ...LW.A0 }, B: { ...LW.B0 }, C: { ...LW.C0 } }, showCirc = true;
    const svg = newSvg(stage, L.aria);
    const circ = el('circle', { fill: 'rgba(124,58,237,.05)', stroke: '#7c3aed', 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);
    const rLine = line(svg, '#7c3aed', 1.8, { 'stroke-dasharray': '4 3' });
    const tri = el('polygon', { fill: 'rgba(37,99,235,.08)', stroke: '#1f2937', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, svg);
    const arcs = ['#dc2626', '#2563eb', '#059669'].map((col) => el('path', { fill: 'none', stroke: col, 'stroke-width': 2.2 }, svg));
    const lv = ['A', 'B', 'C'].map((s) => lbl(svg, s)), cO = dot(svg, '#7c3aed', 4), lOc = lbl(svg, 'O', { fill: '#7c3aed' }), lR = lbl(svg, 'R', { fill: '#7c3aed', 'font-size': 14 });
    const ls = [['a', '#dc2626'], ['b', '#2563eb'], ['c', '#059669']].map(([s, col]) => lbl(svg, s, { 'font-size': 14, fill: col }));
    const lang = [0, 1, 2].map((i) => halo(lbl(svg, '', Object.assign({ 'font-size': 11, 'font-weight': 700, fill: ['#dc2626', '#2563eb', '#059669'][i] }, NUM))));
    const hs = ['A', 'B', 'C'].map((k, i) => { const h = makeHandle(svg, k); h.setAttribute('fill', ['#dc2626', '#2563eb', '#059669'][i]); return h; });
    function update() {
      const { A, B, C } = S, r = solveTriangle(A, B, C, 1 / UN), cen = r.center, Rpx = r.R * UN;
      tri.setAttribute('points', `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`);
      const g = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
      angArc(arcs[0], A, B, C, 22); angArc(arcs[1], B, C, A, 22); angArc(arcs[2], C, A, B, 22);
      [[A, 0, B, C], [B, 1, C, A], [C, 2, A, B]].forEach(([V, i, Q, T]) => {
        const w = unitVec(V, { x: (Q.x + T.x) / 2, y: (Q.y + T.y) / 2 }); place(lang[i], V.x + w.x * 40, V.y + w.y * 40 - 1); lang[i].textContent = f1([r.A, r.B, r.C][i]) + '°';
        const o = unitVec(g, V); place(lv[i], V.x + o.x * 17, V.y + o.y * 17);
      });
      [[B, C, A, 0], [A, C, B, 1], [A, B, C, 2]].forEach(([P, Q, opp, i]) => { const m = mid(P, Q), o = unitVec(opp, m); place(ls[i], m.x + o.x * 14, m.y + o.y * 14); });
      circ.setAttribute('cx', cen.x); circ.setAttribute('cy', cen.y); circ.setAttribute('r', Rpx);
      setPt(cO, cen); place(lOc, cen.x - 10, cen.y + 14); setLine(rLine, cen, A); const mR = mid(cen, A); place(lR, mR.x + 10, mR.y - 4);
      [circ, rLine, cO, lOc, lR].forEach((n) => { n.style.display = showCirc ? '' : 'none'; });
      hs.forEach((h, i) => setPt(h, [A, B, C][i]));
      api.emit('m4_', {
        a: f2(r.a), b: f2(r.b), c: f2(r.c), A: r.A, B: r.B, C: r.C,
        sa: f3(r.sinA), sb: f3(r.sinB), sc: f3(r.sinC), R2: f3(2 * r.R),
        la: `${f2(r.a * r.a)} = ${f2(r.cosA)}`, lb: `${f2(r.b * r.b)} = ${f2(r.cosB)}`, lc: `${f2(r.c * r.c)} = ${f2(r.cosC)}`
      }, { a: r.a, b: r.b, c: r.c, A: r.A, B: r.B, C: r.C, R: r.R, sinA: r.sinA, sinB: r.sinB, sinC: r.sinC });
    }
    ['A', 'B', 'C'].forEach((k, i) => attachDrag(svg, hs[i], (p) => {
      const T = { ...S, [k]: p }, r = solveTriangle(T.A, T.B, T.C, 1);
      if (Math.min(r.A, r.B, r.C) < LW.MINANG || Math.min(r.a, r.b, r.c) < LW.MINSIDE) return;      // ការពារត្រីកោណរាប
      S = T; update();
    }));
    const bar = resetBar(L, () => { S = { A: { ...LW.A0 }, B: { ...LW.B0 }, C: { ...LW.C0 } }; showCirc = true; setLabel(); update(); });
    const tg = document.createElement('button'); tg.type = 'button'; tg.className = 'btn-circ';
    const setLabel = () => { tg.textContent = showCirc ? (L.hideCirc || 'Hide circumcircle') : (L.showCirc || 'Show circumcircle'); tg.setAttribute('aria-pressed', String(showCirc)); };
    tg.addEventListener('click', () => { showCirc = !showCirc; setLabel(); update(); });
    bar.insertBefore(tg, bar.firstChild); setLabel();
    stage.appendChild(bar);
    update();
  }

  /* ---- របៀប ៥: អនុគមន៍ត្រីកោណមាត្រច្រាស ---- */
  function mountInverse(stage, api, L) {
    const { O, R } = UC;
    let fn = 'arcsin', x = 0.5;
    const svg = newSvg(stage, L.aria);
    circleBase(svg, false);
    const rangeArc = el('path', { fill: 'none', stroke: '#16a34a', 'stroke-width': 8, 'stroke-opacity': 0.4, 'stroke-linecap': 'butt' }, svg);
    const ends = [0, 1].map(() => el('circle', { r: 4.5, 'stroke-width': 2 }, svg));
    const guide = line(svg, '#d97706', 3), ray = line(svg, '#d97706', 1.3, { 'stroke-dasharray': '5 3' }), rad = line(svg, '#1f2937', 2.6);
    const arc = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2.5 }, svg);
    const P = dot(svg, '#7c3aed', 6);
    const lP = lbl(svg, 'P'), lX = halo(lbl(svg, 'x', Object.assign({ 'font-size': 12, 'font-weight': 700, fill: '#d97706' }, NUM)));
    const tDom = lbl(svg, '', Object.assign({ 'font-size': 12, 'text-anchor': 'start', fill: '#374151' }, NUM)), tRng = lbl(svg, '', Object.assign({ 'font-size': 12, 'text-anchor': 'start', fill: '#15803d', 'font-weight': 700 }, NUM));
    tDom.setAttribute('x', 8); tDom.setAttribute('y', 18); tRng.setAttribute('x', 8); tRng.setAttribute('y', 36);
    /* ប៊ូតុងជ្រើសអនុគមន៍ */
    const bar = document.createElement('div'); bar.className = 'fig-controls fn-bar';
    const btns = INV_ORDER.map((k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fn-btn'; b.dataset.fn = k; b.textContent = k + '(x)'; b.addEventListener('click', () => pick(k)); bar.appendChild(b); return b; });
    /* slider x */
    const sl = document.createElement('div'); sl.className = 'sliders'; sl.setAttribute('role', 'group');
    const row = document.createElement('label'); row.className = 'slider-row';
    const nm = document.createElement('span'); nm.className = 'sl-name'; nm.textContent = 'x';
    const inp = document.createElement('input'); inp.type = 'range'; inp.step = '0.01'; inp.setAttribute('aria-label', 'x'); inp.style.touchAction = 'pan-y';
    const out = document.createElement('output'); out.className = 'sl-out'; out.style.minWidth = '4.5em'; row.style.gridTemplateColumns = 'minmax(2em, auto) 1fr 5em';
    row.append(nm, inp, out); sl.appendChild(row);
    function setRange() { const m = INV[fn]; inp.min = -m.xmax; inp.max = m.xmax; }
    function pick(k) { fn = k; x = clamp(x, -INV[k].xmax, INV[k].xmax); setRange(); update(); }
    inp.addEventListener('input', () => { x = snapX(clamp(+inp.value, -INV[fn].xmax, INV[fn].xmax), INV[fn].xmax); update(); });
    function update() {
      const m = INV[fn], r = inverseTrig(fn, x), th = r.deg;
      inp.value = String(x); out.textContent = xLabel(x).split(' ')[0] === f2(x) ? f2(x) : xLabel(x).split(' ')[0];
      btns.forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.fn === fn)); });
      rangeArc.setAttribute('d', arcBetween(R, m.lo, m.hi));
      ends.forEach((e, i) => { setPt(e, pol(i ? m.hi : m.lo, R)); e.setAttribute('stroke', '#16a34a'); e.setAttribute('fill', m.closed ? '#16a34a' : '#fff'); });
      const Q = pol(th, R); setPt(P, Q); setLine(rad, O, Q); arc.setAttribute('d', sweepD(22, th));
      const q = away(O, Q, 15); place(lP, q.x, q.y);
      let G, E;
      if (fn === 'arcsin') { G = [{ x: O.x, y: Q.y }, Q]; E = null; }
      else if (fn === 'arccos') { G = [{ x: Q.x, y: O.y }, Q]; E = null; }
      else if (fn === 'arctan') { G = [{ x: O.x + R, y: O.y }, { x: O.x + R, y: clamp(O.y - R * x, O.y - 140, O.y + 140) }]; E = Math.min(R / Math.cos(th * D), 150); }
      else { G = [{ x: O.x, y: O.y - R }, { x: clamp(O.x + R * x, O.x - 140, O.x + 140), y: O.y - R }]; E = Math.min(R / Math.sin(th * D), 150); }
      setLine(guide, G[0], G[1]);
      if (E !== null) { const u = { x: Math.cos(th * D), y: -Math.sin(th * D) }; setLine(ray, O, { x: O.x + u.x * E, y: O.y + u.y * E }); ray.style.display = ''; } else ray.style.display = 'none';
      place(lX, (G[0].x + G[1].x) / 2 + (fn === 'arctan' ? 14 : 0), (G[0].y + G[1].y) / 2 + (fn === 'arcsin' ? -10 : (fn === 'arccot' ? -12 : 10)));
      lX.textContent = 'x = ' + (Math.abs(x) < 1e-9 ? '0' : xLabel(x).split(' ')[0]);
      tDom.textContent = `x ∈ ${m.dom}`; tRng.textContent = `${fn}(x) ∈ ${m.rng}`;
      api.emit('m5_', {
        fn: fn + '(x)', x: xLabel(x), rad: angText(r.rad), deg: th, dom: m.dom, rng: m.rng, quad: m.quad, chk: `${(fn === 'arcsin' ? 'sin' : fn === 'arccos' ? 'cos' : fn === 'arctan' ? 'tan' : 'cot')}(${fn}(x)) = ${f3(r.check)} = ${f3(x)}`
      }, { fn, x, rad: r.rad, deg: th, check: r.check });
    }
    stage.append(bar, sl, resetBar(L, () => { fn = 'arcsin'; x = 0.5; setRange(); update(); }));
    setRange(); update();
  }

  /* ---- របៀប ៦: រង្វង់ត្រីកោណមាត្រ + ក្រាបរលក sin θ / cos θ ---- */
  function mountWave(stage, api, L) {
    const O = { x: 78, y: 150 }, R = 60, GX0 = 166, GW = 216, GY = 150;
    let deg = 30, showSin = true, showCos = true, playing = false, rafId = null, lastTs = 0;
    const svg = newSvg(stage, L.aria);
    const gx = (d) => GX0 + (d / 360) * GW;
    const wavePath = (fn, upTo) => {
      const pts = [];
      const maxD = Math.max(0, Math.min(360, upTo));
      for (let d = 0; d <= maxD; d += 3) pts.push(`${d === 0 ? 'M' : 'L'} ${gx(d).toFixed(1)} ${(GY - R * fn(d * D)).toFixed(1)}`);
      if (maxD % 3 !== 0) pts.push(`L ${gx(maxD).toFixed(1)} ${(GY - R * fn(maxD * D)).toFixed(1)}`);
      return pts.join(' ');
    };
    /* រង្វង់ខាងឆ្វេង */
    el('circle', { cx: O.x, cy: O.y, r: R, fill: 'rgba(37,99,235,.05)', stroke: '#9ca3af', 'stroke-width': 2 }, svg);
    line(svg, '#6b7280', 1.3, { x1: O.x - R - 12, y1: O.y, x2: O.x + R + 12, y2: O.y });
    line(svg, '#6b7280', 1.3, { x1: O.x, y1: O.y + R + 14, x2: O.x, y2: O.y - R - 14 });
    const lO = lbl(svg, 'O', Object.assign({ 'font-size': 11, fill: '#374151' }, NUM)); place(lO, O.x - 9, O.y + 12);
    /* អ័ក្សក្រាបរលកខាងស្ដាំ */
    line(svg, '#6b7280', 1.4, { x1: GX0 - 6, y1: GY, x2: GX0 + GW + 10, y2: GY });
    line(svg, '#6b7280', 1.4, { x1: GX0, y1: GY + R + 16, x2: GX0, y2: GY - R - 16 });
    line(svg, '#e5e7eb', 1.1, { x1: GX0, y1: GY - R, x2: GX0 + GW, y2: GY - R, 'stroke-dasharray': '4 3' });
    line(svg, '#e5e7eb', 1.1, { x1: GX0, y1: GY + R, x2: GX0 + GW, y2: GY + R, 'stroke-dasharray': '4 3' });
    [[0, '0'], [90, 'π/2'], [180, 'π'], [270, '3π/2'], [360, '2π']].forEach(([d, txt]) => {
      const x = gx(d);
      if (d > 0) line(svg, '#e5e7eb', 1, { x1: x, y1: GY - R - 6, x2: x, y2: GY + R + 6 });
      const t = lbl(svg, txt, Object.assign({ 'font-size': 10, fill: '#4b5563', 'text-anchor': 'middle' }, NUM)); place(t, x, GY + R + 22);
    });
    const t1 = lbl(svg, '+1', Object.assign({ 'font-size': 10, fill: '#4b5563', 'text-anchor': 'end' }, NUM)); place(t1, GX0 - 5, GY - R + 3);
    const tm1 = lbl(svg, '−1', Object.assign({ 'font-size': 10, fill: '#4b5563', 'text-anchor': 'end' }, NUM)); place(tm1, GX0 - 5, GY + R + 3);
    const tTh = lbl(svg, 'θ', Object.assign({ 'font-size': 12, fill: '#374151', 'font-weight': 700 }, NUM)); place(tTh, GX0 + GW + 10, GY + 13);
    /* ក្រាបរលកពេញ (ស្រាល) + ក្រាបគូសតាម θ (ដិត) */
    const sinGhost = el('path', { d: wavePath(Math.sin, 360), fill: 'none', stroke: '#dc2626', 'stroke-width': 1.4, 'stroke-opacity': 0.25 }, svg);
    const cosGhost = el('path', { d: wavePath(Math.cos, 360), fill: 'none', stroke: '#2563eb', 'stroke-width': 1.4, 'stroke-opacity': 0.25 }, svg);
    const sinTrace = el('path', { fill: 'none', stroke: '#dc2626', 'stroke-width': 2.6, 'data-wave-path': 'sin' }, svg);
    const cosTrace = el('path', { fill: 'none', stroke: '#2563eb', 'stroke-width': 2.6, 'data-wave-path': 'cos' }, svg);
    /* ខ្សែបញ្ចាំងផ្ដេកពី P → ក្រាប sin θ និងបន្ទាត់ឈរត្រង់ θ */
    const projH = line(svg, '#dc2626', 1.4, { 'stroke-dasharray': '5 3', 'data-wave-proj': 'sin' });
    const vCursor = line(svg, '#9ca3af', 1.2, { 'stroke-dasharray': '3 3' });
    const cosSeg = line(svg, '#2563eb', 3), sinSeg = line(svg, '#dc2626', 3), radL = line(svg, '#1f2937', 2.2);
    const angPath = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2 }, svg);
    const dotSin = dot(svg, '#dc2626', 4.5), dotCos = dot(svg, '#2563eb', 4.5);
    const lP = halo(lbl(svg, 'P', Object.assign({ 'font-size': 12, 'font-weight': 700, fill: '#7c3aed' }, NUM)));
    const lDeg = halo(lbl(svg, '', Object.assign({ 'font-size': 11, 'font-weight': 700, fill: '#7c3aed', 'text-anchor': 'middle' }, NUM))); place(lDeg, O.x, O.y - R - 22);
    const lLegendS = halo(lbl(svg, 'y = sin θ', Object.assign({ 'font-size': 11, 'font-weight': 700, fill: '#dc2626', 'text-anchor': 'start' }, NUM))); place(lLegendS, GX0 + 8, 20);
    const lLegendC = halo(lbl(svg, 'y = cos θ', Object.assign({ 'font-size': 11, 'font-weight': 700, fill: '#2563eb', 'text-anchor': 'start' }, NUM))); place(lLegendC, GX0 + 96, 20);
    const hP = makeHandle(svg, 'P'); hP.setAttribute('fill', '#7c3aed');
    const show = (n, on) => { n.style.display = on ? '' : 'none'; };
    const sched = () => Construct2D.scheduler || { request: (fn) => requestAnimationFrame(fn), cancel: (id) => cancelAnimationFrame(id) };
    function stopPlay() {
      if (rafId !== null) { sched().cancel(rafId); rafId = null; }
      playing = false;
      btnPlay.setAttribute('aria-pressed', 'false');
      btnPlay.textContent = L.wavePlay || '▶ Play';
    }
    function tick(ts) {
      if (!playing) return;
      const dt = lastTs ? Math.min(0.1, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      deg = (deg + dt * 60) % 360;
      update();
      rafId = sched().request(tick);
    }
    function startPlay() {
      if (playing) return;
      playing = true; lastTs = 0;
      btnPlay.setAttribute('aria-pressed', 'true');
      btnPlay.textContent = L.wavePause || '⏸ Pause';
      rafId = sched().request(tick);
    }
    /* របារបញ្ជា: លេង/ផ្អាក + បិទបើក sin/cos + កំណត់ដើម */
    const bar = document.createElement('div'); bar.className = 'fig-controls trig-wave-bar';
    const btnPlay = document.createElement('button'); btnPlay.type = 'button'; btnPlay.className = 'btn-wave-play';
    btnPlay.textContent = L.wavePlay || '▶ Play'; btnPlay.setAttribute('aria-pressed', 'false');
    btnPlay.addEventListener('click', () => { if (playing) stopPlay(); else startPlay(); });
    const btnSin = document.createElement('button'); btnSin.type = 'button'; btnSin.className = 'wave-toggle'; btnSin.dataset.wave = 'sin'; btnSin.textContent = 'y = sin θ'; btnSin.setAttribute('aria-pressed', 'true');
    btnSin.addEventListener('click', () => { showSin = !showSin; btnSin.setAttribute('aria-pressed', String(showSin)); update(); });
    const btnCos = document.createElement('button'); btnCos.type = 'button'; btnCos.className = 'wave-toggle'; btnCos.dataset.wave = 'cos'; btnCos.textContent = 'y = cos θ'; btnCos.setAttribute('aria-pressed', 'true');
    btnCos.addEventListener('click', () => { showCos = !showCos; btnCos.setAttribute('aria-pressed', String(showCos)); update(); });
    const btnRes = document.createElement('button'); btnRes.type = 'button'; btnRes.className = 'btn-reset'; btnRes.textContent = L.reset || 'Reset';
    btnRes.addEventListener('click', () => { stopPlay(); deg = 30; showSin = true; showCos = true; btnSin.setAttribute('aria-pressed', 'true'); btnCos.setAttribute('aria-pressed', 'true'); update(); });
    bar.append(btnPlay, btnSin, btnCos, btnRes);
    function update() {
      const radV = deg * D, s = Math.sin(radV), c = Math.cos(radV);
      const P = { x: O.x + R * c, y: O.y - R * s };
      const wx = gx(deg), ys = GY - R * s, yc = GY - R * c;
      setLine(radL, O, P); setLine(cosSeg, O, { x: P.x, y: O.y }); setLine(sinSeg, { x: P.x, y: O.y }, P); setPt(hP, P);
      const lp = away(O, P, 14); place(lP, lp.x, lp.y);
      lDeg.textContent = `θ = ${Math.round(deg)}°`;
      if (deg < 0.5) angPath.setAttribute('d', '');
      else if (deg >= 359.5) angPath.setAttribute('d', `M ${O.x + 18} ${O.y} A 18 18 0 1 0 ${O.x - 18} ${O.y} A 18 18 0 1 0 ${O.x + 18} ${O.y}`);
      else angPath.setAttribute('d', `M ${O.x + 18} ${O.y} A 18 18 0 ${deg > 180 ? 1 : 0} 0 ${O.x + 18 * c} ${O.y - 18 * s}`);
      sinTrace.setAttribute('d', wavePath(Math.sin, deg));
      cosTrace.setAttribute('d', wavePath(Math.cos, deg));
      setLine(projH, P, { x: wx, y: ys });
      setLine(vCursor, { x: wx, y: GY - R - 6 }, { x: wx, y: GY + R + 6 });
      setPt(dotSin, { x: wx, y: ys }); setPt(dotCos, { x: wx, y: yc });
      [sinGhost, sinTrace, projH, dotSin, sinSeg, lLegendS].forEach((n) => show(n, showSin));
      [cosGhost, cosTrace, dotCos, cosSeg, lLegendC].forEach((n) => show(n, showCos));
      const dRound = Math.round(deg);
      const radStr = SPECIAL.includes(dRound) ? `${radLabel(dRound)} ≈ ${f3(radV)}` : `${f3(radV / PI)}π ≈ ${f3(radV)}`;
      api.emit('m6_', {
        ang: deg, rad: radStr, sin: f3(s), cos: f3(c),
        phase: `${f3(c)} = ${f3(Math.sin((deg + 90) * D))}`
      }, { deg, sin: s, cos: c, playing });
    }
    attachDrag(svg, hP, (p) => {
      stopPlay();
      let a = Math.atan2(O.y - p.y, p.x - O.x) / D;
      if (a < 0) a += 360;
      const sn = snapAngle(a, deg);
      deg = Math.abs(sn - a) <= 3.5 ? sn : Math.round(a);
      update();
    });
    stage.appendChild(bar);
    update();
    return stopPlay;
  }

  /* ---- របៀប ៧: លាក់តម្លៃ (Unit Circle Quiz — 2-Stage Reveal) ---- */
  const Q1_ANGLES = [0, 30, 45, 60, 90];
  const ALL_Q_ANGLES = SPECIAL.slice(0, 16); // 0°..330°
  function mountTrigQuiz(stage, api, L) {
    const { O, R } = UC;
    let scope = 'all', deg = 120, revealStage = 0;
    const svg = newSvg(stage, L.aria);
    circleBase(svg, false);
    const refTri = el('polygon', { fill: 'rgba(245,166,35,.16)', stroke: '#d97706', 'stroke-width': 1.8, 'stroke-dasharray': '4 3' }, svg);
    const guideV = line(svg, '#9ca3af', 1.2, { 'stroke-dasharray': '4 3' }), guideH = line(svg, '#9ca3af', 1.2, { 'stroke-dasharray': '4 3' });
    const cosL = line(svg, '#2563eb', 3.4), sinL = line(svg, '#dc2626', 3.4), rad = line(svg, '#1f2937', 2.6);
    const arc = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2.5 }, svg);
    const pDot = dot(svg, '#7c3aed', 6.5);
    const lO = lbl(svg, 'O'); place(lO, O.x - 10, O.y + 14);
    const lP = halo(lbl(svg, 'P', Object.assign({ 'font-size': 14, 'font-weight': 700, fill: '#7c3aed' }, NUM)));
    const lAng = halo(lbl(svg, '', Object.assign({ 'font-size': 13, 'font-weight': 700, fill: '#7c3aed', 'text-anchor': 'start' }, NUM)));
    lAng.setAttribute('x', 10); lAng.setAttribute('y', 22);
    const lRef = halo(lbl(svg, '', Object.assign({ 'font-size': 12, 'font-weight': 700, fill: '#d97706', 'text-anchor': 'start' }, NUM)));
    lRef.setAttribute('x', 10); lRef.setAttribute('y', 42);
    const show = (n, on) => { n.style.display = on ? '' : 'none'; };
    /* របារប៊ូតុង Quiz */
    const bar = document.createElement('div'); bar.className = 'fig-controls ci-bar tq-bar';
    const bQ1 = document.createElement('button'); bQ1.type = 'button'; bQ1.className = 'tq-scope-btn'; bQ1.dataset.scope = 'q1'; bQ1.textContent = L.qScopeQ1 || 'Quadrant I (0°–90°)';
    const bAll = document.createElement('button'); bAll.type = 'button'; bAll.className = 'tq-scope-btn'; bAll.dataset.scope = 'all'; bAll.textContent = L.qScopeAll || 'All 4 Quadrants';
    const bNew = document.createElement('button'); bNew.type = 'button'; bNew.className = 'tq-new ci-primary'; bNew.textContent = L.qNew || 'New Problem';
    const bHint = document.createElement('button'); bHint.type = 'button'; bHint.className = 'tq-hint-btn'; bHint.textContent = L.qHint || '1. Show Hint';
    const bRev = document.createElement('button'); bRev.type = 'button'; bRev.className = 'tq-reveal-btn ci-reveal'; bRev.textContent = L.qReveal || '2. Reveal Values';
    const bRes = document.createElement('button'); bRes.type = 'button'; bRes.className = 'btn-reset'; bRes.textContent = L.reset || 'Reset';
    bar.append(bQ1, bAll, bNew, bHint, bRev, bRes);
    /* កាត Quiz ខាងក្រោម */
    const card = document.createElement('div'); card.className = 'tq-card';
    const head = document.createElement('div'); head.className = 'tq-head';
    const angEl = document.createElement('div'); angEl.className = 'tq-angle';
    const badgeEl = document.createElement('span'); badgeEl.className = 'tq-stage-badge';
    head.append(angEl, badgeEl);
    const hintEl = document.createElement('div'); hintEl.className = 'tq-hint'; hintEl.hidden = true;
    const grid = document.createElement('div'); grid.className = 'tq-grid';
    const qCells = {};
    [['sin', '\\sin\\theta'], ['cos', '\\cos\\theta'], ['tan', '\\tan\\theta'], ['cot', '\\cot\\theta']].forEach(([k, tex]) => {
      const c = document.createElement('div'); c.className = 'tq-cell'; c.dataset.fn = k;
      const f = document.createElement('div'); f.className = 'tq-fn'; f.innerHTML = mathHtml(tex);
      const v = document.createElement('div'); v.className = 'tq-val';
      c.append(f, v); grid.appendChild(c); qCells[k] = { c, v };
    });
    card.append(head, hintEl, grid);
    function pickNew() {
      const pool = (scope === 'q1' ? Q1_ANGLES : ALL_Q_ANGLES).filter((d) => d !== deg);
      deg = pool[Math.floor(Math.random() * pool.length)];
      revealStage = 0; update();
    }
    bQ1.addEventListener('click', () => { scope = 'q1'; if (!Q1_ANGLES.includes(deg)) deg = 30; revealStage = 0; update(); });
    bAll.addEventListener('click', () => { scope = 'all'; revealStage = 0; update(); });
    bNew.addEventListener('click', pickNew);
    bHint.addEventListener('click', () => { revealStage = Math.max(revealStage, 1); update(); });
    bRev.addEventListener('click', () => { revealStage = 2; update(); });
    bRes.addEventListener('click', () => { scope = 'all'; deg = 120; revealStage = 0; update(); });
    function signRule(d) {
      const q = quadOf(d);
      const signs = [
        'sin +, cos +, tan +, cot +',
        'sin +, cos −, tan −, cot −',
        'sin −, cos −, tan +, cot +',
        'sin −, cos +, tan −, cot −'
      ];
      return d % 90 === 0 ? (L.qAxisNote || 'On coordinate axis') : signs[q];
    }
    function update() {
      const P = pol(deg, R), Px = { x: P.x, y: O.y }, Py = { x: O.x, y: P.y };
      setLine(rad, O, P); setPt(pDot, P);
      const lp = away(O, P, 15); place(lP, lp.x, lp.y);
      arc.setAttribute('d', sweepD(24, deg));
      setLine(guideV, P, Px); setLine(guideH, P, Py);
      setLine(cosL, O, Px); setLine(sinL, O, Py);
      refTri.setAttribute('points', `${O.x},${O.y} ${Px.x},${Px.y} ${P.x},${P.y}`);
      const rAng = refAngle(deg), qTxt = quadText(deg);
      show(refTri, revealStage >= 1 && deg % 90 !== 0);
      show(lRef, revealStage >= 1);
      show(cosL, revealStage >= 2); show(sinL, revealStage >= 2);
      lAng.textContent = `θ = ${deg}° (${radLabel(deg)})`;
      lRef.textContent = deg % 90 === 0 ? qTxt : `α = ${rAng}° (${qTxt})`;
      bQ1.setAttribute('aria-pressed', String(scope === 'q1'));
      bAll.setAttribute('aria-pressed', String(scope === 'all'));
      bHint.setAttribute('aria-pressed', String(revealStage >= 1));
      bRev.setAttribute('aria-pressed', String(revealStage >= 2));
      angEl.innerHTML = mathHtml(`\\theta = ${deg}^{\\circ} = ${radTex(deg)}`);
      badgeEl.className = 'tq-stage-badge' + (revealStage === 2 ? ' done' : '');
      badgeEl.textContent = revealStage === 0 ? (L.qHidden || 'Values hidden') : (revealStage === 1 ? (L.qHintTitle || 'Hint shown') : (L.qShown || 'Values revealed'));
      hintEl.hidden = revealStage < 1;
      if (revealStage >= 1) {
        const qLbl = L.qQuadLabel || 'Quadrant / Axis', rLbl = L.qRefLabel || 'Reference angle', sLbl = L.qSignLabel || 'Signs';
        hintEl.innerHTML = `<strong>${qLbl}:</strong> ${qTxt} &nbsp;|&nbsp; <strong>${rLbl}:</strong> ${mathHtml(rAng + '^{\\circ} = ' + radTex(rAng))} &nbsp;|&nbsp; <strong>${sLbl}:</strong> ${signRule(deg)}`;
      }
      const t = trigTable(deg), ex = EXACT[deg];
      ['sin', 'cos', 'tan', 'cot'].forEach((k, i) => {
        const cell = qCells[k];
        cell.c.classList.toggle('revealed', revealStage === 2);
        if (revealStage < 2) { cell.v.textContent = '?'; cell.v.dataset.plain = '?'; }
        else if (ex[i] === null) { cell.v.textContent = '—'; cell.v.dataset.plain = '—'; }
        else { cell.v.innerHTML = mathHtml(exTex(ex[i])); cell.v.dataset.plain = ex[i]; }
      });
      const mv = (tex, plain) => ({ tex, plain });
      const cellOut = (i) => (revealStage < 2 ? '?' : (ex[i] === null ? '—' : mv(exTex(ex[i]), ex[i])));
      api.emit('m7_', {
        ang: deg, rad: mv(radTex(deg), radLabel(deg)),
        quad: revealStage >= 1 ? qTxt : '?',
        ref: revealStage >= 1 ? `${rAng}° (${radLabel(rAng)})` : '?',
        sin: cellOut(0), cos: cellOut(1), tan: cellOut(2), cot: cellOut(3)
      }, { deg, scope, stage: revealStage, sin: t[0].val, cos: t[1].val });
    }
    stage.append(bar, card);
    update();
  }

  Construct2D.register('trig-ratios', withModes([mountTrig1, withSubs([mountSpecial(30), mountSpecial(45)], ['m2a_', 'm2b_']), mountTable, mountLaws, mountInverse, mountWave, mountTrigQuiz], { select: true }));

  /* ---------- មុខងារសុទ្ធ សម្រាប់តេស្ត ---------- */
  window.Grade9B3 = { similarRects, pyramidNet, coneNet, pyramidStats, coneStats, sphereStats, similarSolids, trigRatios, trigTable, SPECIAL, EXACT, TRI_K, radLabel, exTex, radTex, pickSpot, boxOf, boxHit, UC, snapAngle, relText, solveTriangle, inverseTrig, INV, snapX, angText, refAngle, quadOf, quadText };

  /* =====================================================================
     តារាងតម្លៃផ្ទាល់ (KM/EN): [key, label KM, label EN, unit]
     ===================================================================== */
  const UNITS = { km: { u: ' ឯកតា', d: '°' }, en: { u: ' units', d: '°' } };
  const rowsOf = (spec, lang) => spec.map((r) => {
    const o = { key: r[0], label: lang === 'km' ? r[1] : r[2] };
    const u = UNITS[lang][r[3]]; if (u) o.unit = u;
    return o;
  });
  const S1 = (key, label, unit) => [key, label, label, unit];
  const CK = ['ផ្ទៀងផ្ទាត់', 'Check'];
  const SPEC_G = [
    ['m1_base', 'ប្រភេទបាត', 'Base type'], ['m1_c', 'ជ្រុងបាត c', 'Base side c', 'u'], ['m1_h', 'កម្ពស់ h', 'Height h', 'u'],
    ['m1_r', 'អាប៉ូតែមបាត r', 'Base apothem r'], ['m1_a', 'អាប៉ូតែមពីរ៉ាមីត a', 'Pyramid apothem a'],
    ['m1_p', 'បរិមាត្របាត p', 'Base perimeter p'], ['m1_SB', 'ក្រឡាផ្ទៃបាត $S_{B}$', 'Base area $S_{B}$'],
    ['m1_SL', 'ក្រឡាផ្ទៃខាង $S_{L} = \\frac{1}{2}pa$', 'Lateral area $S_{L} = \\frac{1}{2}pa$'], ['m1_ST', 'ក្រឡាផ្ទៃសរុប $S_{T}$', 'Total area $S_{T}$'], ['m1_V', 'មាឌ $V = \\frac{1}{3} \\cdot S_{B} \\cdot h$', 'Volume $V = \\frac{1}{3} \\cdot S_{B} \\cdot h$'],
    ['m2_R', 'កាំបាត R', 'Base radius R', 'u'], ['m2_h', 'កម្ពស់ h', 'Height h', 'u'], ['m2_a', 'ជនេត្រ $a = \\sqrt{R^2 + h^2}$', 'Slant height $a = \\sqrt{R^2 + h^2}$'],
    ['m2_SL', 'ក្រឡាផ្ទៃខាង $S_{L} = \\pi Ra$', 'Lateral area $S_{L} = \\pi Ra$'], ['m2_ST', 'ក្រឡាផ្ទៃសរុប $S_{T} = \\pi R(a + R)$', 'Total area $S_{T} = \\pi R(a + R)$'], ['m2_V', 'មាឌ $V = \\frac{1}{3}\\pi R^2h$', 'Volume $V = \\frac{1}{3}\\pi R^2h$'],
    ['m3_R', 'កាំ R', 'Radius R'], ['m3_S', 'ក្រឡាផ្ទៃ $S = 4\\pi R^2$', 'Surface area $S = 4\\pi R^2$'], ['m3_V', 'មាឌ $V = \\frac{4}{3}\\pi R^3$', 'Volume $V = \\frac{4}{3}\\pi R^3$'],
    ['m1_net', 'សម្រាយ $S_{L}$ ពីរូបពន្លា', '$S_{L}$ from the net'], ['m2_net', 'សម្រាយ $S_{L}$ ពីរូបពន្លា', '$S_{L}$ from the net'], ['m2_sector', 'មុំចម្រៀកថាស $\\theta$', 'Sector angle $\\theta$'],
    ['m4_k', 'ផលធៀបជ្រុង k', 'Scale factor k'], ['m4_S1', 'ក្រឡាផ្ទៃសូលីត ១ $(S_{1})$', 'Area of solid $1\\ (S_{1})$'], ['m4_S2', 'ក្រឡាផ្ទៃសូលីត ២ $(S_{2})$', 'Area of solid $2\\ (S_{2})$'],
    ['m4_rS', '$\\frac{S_{2}}{S_{1}}$', '$\\frac{S_{2}}{S_{1}}$'], ['m4_V1', 'មាឌសូលីត ១ $(V_{1})$', 'Volume of solid $1\\ (V_{1})$'], ['m4_V2', 'មាឌសូលីត ២ $(V_{2})$', 'Volume of solid $2\\ (V_{2})$'],
    ['m4_rV', '$\\frac{V_{2}}{V_{1}}$', '$\\frac{V_{2}}{V_{1}}$'], ['m4_mu', 'ម៉ាសមាឌ $\\mu$', 'Density $\\mu$'], ['m4_m1', 'ម៉ាស $m_{1} = \\mu V_{1}$', 'Mass $m_{1} = \\mu V_{1}$'], ['m4_m2', 'ម៉ាស $m_{2} = \\mu V_{2}$', 'Mass $m_{2} = \\mu V_{2}$'], ['m4_rm', '$\\frac{m_{2}}{m_{1}}$', '$\\frac{m_{2}}{m_{1}}$'],
    ['m4b_k', 'ផលធៀបជ្រុង k', 'Scale factor k'], ['m4b_a1', '$a_{1}$', '$a_{1}$', 'u'], ['m4b_b1', '$b_{1}$', '$b_{1}$', 'u'], ['m4b_a2', '$a_{2} = k \\cdot a_{1}$', '$a_{2} = k \\cdot a_{1}$', 'u'], ['m4b_b2', '$b_{2} = k \\cdot b_{1}$', '$b_{2} = k \\cdot b_{1}$', 'u'],
    ['m4b_S1', 'ក្រឡាផ្ទៃ $S_{1}$', 'Area $S_{1}$'], ['m4b_S2', 'ក្រឡាផ្ទៃ $S_{2}$', 'Area $S_{2}$'], ['m4b_rl', 'ផលធៀបជ្រុងត្រូវគ្នា', 'Ratio of corresponding sides'], ['m4b_rS', '$\\frac{S_{2}}{S_{1}}$', '$\\frac{S_{2}}{S_{1}}$']
  ];
  const SPEC_H = [
    ['m1_a', 'ជ្រុងឈម $a = BC$', 'Opposite side $a = BC$', 'u'], ['m1_b', 'ជ្រុងជាប់ $b = CA$', 'Adjacent side $b = CA$', 'u'], ['m1_c', 'អ៊ីប៉ូតេនុស $c = AB$', 'Hypotenuse $c = AB$', 'u'], ['m1_A', 'មុំ $\\angle A$', 'Angle $\\angle A$', 'd'],
    ['m1_sin', '$\\sin A = \\frac{a}{c}$', '$\\sin A = \\frac{a}{c}$'], ['m1_cos', '$\\cos A = \\frac{b}{c}$', '$\\cos A = \\frac{b}{c}$'], ['m1_tan', '$\\tan A = \\frac{a}{b}$', '$\\tan A = \\frac{a}{b}$'], ['m1_cot', '$\\cot A = \\frac{b}{a}$', '$\\cot A = \\frac{b}{a}$'],
    ['m1_d1', '$c \\cdot \\sin A = a$', '$c \\cdot \\sin A = a$'], ['m1_d2', '$b \\cdot \\tan A = a$', '$b \\cdot \\tan A = a$'], ['m1_d3', '$\\frac{\\sin A}{\\cos A} = \\tan A$', '$\\frac{\\sin A}{\\cos A} = \\tan A$'], ['m1_d4', '$\\sin ^2A + \\cos ^2A$', '$\\sin ^2A + \\cos ^2A$']
  ].concat(['m2a_', 'm2b_'].reduce((acc, p) => acc.concat([
    S1(p + 'A', '$\\angle A$', 'd'), S1(p + 'B', '$\\angle B$', 'd'), S1(p + 'a', 'a', 'u'), S1(p + 'b', 'b', 'u'), S1(p + 'c', 'c', 'u'),
    ['' + p + 'rb', '$\\frac{b}{a}$', '$\\frac{b}{a}$'], ['' + p + 'rc', '$\\frac{c}{a}$', '$\\frac{c}{a}$'], [p + 'ratio', '$a : b : c$', '$a : b : c$'],
    [p + 'sin', 'sin A', 'sin A'], [p + 'cos', 'cos A', 'cos A'], [p + 'tan', 'tan A', 'tan A']
  ]), []), [
    ['m3_ang', 'មុំ $\\theta$ (ដឺក្រេ)', 'Angle $\\theta$ (degrees)', 'd'], ['m3_rad', 'មុំ $\\theta$ (រ៉ាដ្យង់)', 'Angle $\\theta$ (radians)'], ['m3_quad', 'កាដ្រង់ / អ័ក្ស', 'Quadrant / axis'],
    ['m3_sin', '$\\sin \\theta$ (លើអ័ក្ស Oy)', '$\\sin \\theta$ (on axis Oy)'], ['m3_cos', '$\\cos \\theta$ (លើអ័ក្ស Ox)', '$\\cos \\theta$ (on axis Ox)'], ['m3_tan', '$\\tan \\theta$', '$\\tan \\theta$'], ['m3_cot', '$\\cot \\theta$', '$\\cot \\theta$'],
    ['m3_eq', '$\\sin ^2\\theta + \\cos ^2\\theta$', '$\\sin ^2\\theta + \\cos ^2\\theta$'], ['m3_rel', 'ទំនាក់ទំនងមុំយោង', 'Reference-angle link'],
    ['m4_a', 'ជ្រុង $a = BC$', 'Side $a = BC$', 'u'], ['m4_b', 'ជ្រុង $b = CA$', 'Side $b = CA$', 'u'], ['m4_c', 'ជ្រុង $c = AB$', 'Side $c = AB$', 'u'],
    ['m4_A', 'មុំ $\\angle A$', 'Angle $\\angle A$', 'd'], ['m4_B', 'មុំ $\\angle B$', 'Angle $\\angle B$', 'd'], ['m4_C', 'មុំ $\\angle C$', 'Angle $\\angle C$', 'd'],
    ['m4_sa', '$\\frac{a}{\\sin A}$', '$\\frac{a}{\\sin A}$'], ['m4_sb', '$\\frac{b}{\\sin B}$', '$\\frac{b}{\\sin B}$'], ['m4_sc', '$\\frac{c}{\\sin C}$', '$\\frac{c}{\\sin C}$'], ['m4_R2', '2R (ពីកាំរង្វង់ចារឹកក្រៅ)', '2R (from the circumradius)'],
    ['m4_la', '$a^2 = b^2 + c^2 - 2bc \\cdot \\cos A$', '$a^2 = b^2 + c^2 - 2bc \\cdot \\cos A$'], ['m4_lb', '$b^2 = a^2 + c^2 - 2ac \\cdot \\cos B$', '$b^2 = a^2 + c^2 - 2ac \\cdot \\cos B$'], ['m4_lc', '$c^2 = a^2 + b^2 - 2ab \\cdot \\cos C$', '$c^2 = a^2 + b^2 - 2ab \\cdot \\cos C$'],
    ['m5_fn', 'អនុគមន៍', 'Function'], ['m5_x', 'តម្លៃ x', 'Value x'], ['m5_rad', 'លទ្ធផល (រ៉ាដ្យង់)', 'Result (radians)'], ['m5_deg', 'លទ្ធផល (ដឺក្រេ)', 'Result (degrees)', 'd'],
    ['m5_dom', 'ដែនកំណត់ x', 'Domain of x'], ['m5_rng', 'ដែនតម្លៃ (មុំគោល)', 'Range (principal value)'], ['m5_quad', 'កាដ្រង់នៃមុំ', 'Quadrants of the angle'], ['m5_chk', 'ផ្ទៀងផ្ទាត់', 'Check'],
    ['m6_ang', 'មុំ $\\theta$ (ដឺក្រេ)', 'Angle $\\theta$ (degrees)', 'd'], ['m6_rad', 'មុំ $\\theta$ (រ៉ាដ្យង់)', 'Angle $\\theta$ (radians)'],
    ['m6_sin', '$y = \\sin \\theta$', '$y = \\sin \\theta$'], ['m6_cos', '$y = \\cos \\theta$', '$y = \\cos \\theta$'], ['m6_phase', '$\\cos \\theta = \\sin (\\theta + 90^{\\circ})$', '$\\cos \\theta = \\sin (\\theta + 90^{\\circ})$'],
    ['m7_ang', 'មុំ $\\theta$ (ដឺក្រេ)', 'Angle $\\theta$ (degrees)', 'd'], ['m7_rad', 'មុំ $\\theta$ (រ៉ាដ្យង់)', 'Angle $\\theta$ (radians)'],
    ['m7_quad', 'កាដ្រង់ / អ័ក្ស', 'Quadrant / axis'], ['m7_ref', 'មុំយោង $\\alpha$', 'Reference angle $\\alpha$'],
    ['m7_sin', '$\\sin \\theta$', '$\\sin \\theta$'], ['m7_cos', '$\\cos \\theta$', '$\\cos \\theta$'], ['m7_tan', '$\\tan \\theta$', '$\\tan \\theta$'], ['m7_cot', '$\\cot \\theta$', '$\\cot \\theta$']
  ]);

  /* =====================================================================
     ភាសាខ្មែរ
     ===================================================================== */
  const KM_HINT_3D = 'អូសស្លាយឌើរ ហើយអូសរូបបង្វិលដើម្បីសង្កេត (ជួរតម្លៃប្តូរតាមរបៀបដែលបានជ្រើស)';
  const KM_HINT_2D = 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាមរបៀបដែលបានជ្រើស)';
  GeoLab.extendI18n('km', {
    figAria: { 'trig-ratios': 'ត្រីកោណមាត្រ៖ ត្រីកោណកែង ត្រីកោណពិសេស រង្វង់ត្រីកោណមាត្រ 360° ទ្រឹស្តីបទស៊ីនុស-កូស៊ីនុស និងអនុគមន៍ច្រាស' },
    fig3dLesson: {
      'solids-g9': {
        aria: 'សូលីត (អូសបង្វិលបាន)',
        ariaModes: ['ពីរ៉ាមីតនិយ័ត (អូសបង្វិលបាន)', 'កោណ (អូសបង្វិលបាន)', 'ស្វ៊ែរ (អូសបង្វិលបាន)', 'សូលីតដូចគ្នាពីរ (អូសបង្វិលបាន)'],
        modes: ['១. ពីរ៉ាមីតនិយ័ត', '២. កោណ', '៣. ស្វ៊ែរ', '៤. សូលីតដូចគ្នា'],
        sliders: { c: 'ជ្រុងបាត c', h: 'កម្ពស់ h', R: 'កាំ R', k: 'ផលធៀបជ្រុង k', mu: 'ម៉ាសមាឌ μ', a1: 'ជ្រុង a₁', b1: 'ជ្រុង b₁' },
        sub: ['សូលីត 3D (k³)', 'រូប 2D ដូចគ្នា (k²)'], aria2D: 'ចតុកោណកែងដូចគ្នាពីរ', netAria: 'រូបពន្លា 2D', netShow: 'ពន្លារូប (2D Net)', netHide: 'លាក់រូបពន្លា',
        baseNames: { square: 'បាតការ៉េ', triangle: 'បាតត្រីកោណសម័ង្ស' },
        toTriangle: 'ប្តូរទៅបាតត្រីកោណ', toSquare: 'ប្តូរទៅបាតការ៉េ', hideHeight: 'លាក់កម្ពស់ h', showHeight: 'បង្ហាញកម្ពស់ h',
        hideGrid: 'លាក់ខ្សែក្រឡា', showGrid: 'បង្ហាញខ្សែក្រឡា', hideRadius: 'លាក់ផ្ចិត និងកាំ R', showRadius: 'បង្ហាញផ្ចិត និងកាំ R',
        hideEquator: 'លាក់រង្វង់ធំ', showEquator: 'បង្ហាញរង្វង់ធំ'
      }
    },
    figToggle: {
      'trig-ratios': {
        modes: ['១. ផលធៀបក្នុងត្រីកោណកែង', '២. ត្រីកោណពិសេស', '៣. រង្វង់ត្រីកោណមាត្រ 360°', '៤. ទ្រឹស្តីបទស៊ីនុស-កូស៊ីនុស', '៥. អនុគមន៍ត្រីកោណមាត្រច្រាស', '៦. រង្វង់ + ក្រាបរលក', '៧. លាក់តម្លៃ (Quiz)'], modeLabel: 'ជ្រើសរបៀបរៀន',
        hideCirc: 'លាក់រង្វង់ចារឹកក្រៅ', showCirc: 'បង្ហាញរង្វង់ចារឹកក្រៅ',
        sub: ['30°-60°-90° (កន្លះសម័ង្ស)', '45°-45°-90° (កែងសមបាត)'],
        wavePlay: '▶ លេងចលនា', wavePause: '⏸ ផ្អាក',
        qScopeQ1: 'កាដ្រង់ I (0°–90°)', qScopeAll: 'ទាំង ៤ កាដ្រង់ (0°–360°)',
        qNew: 'បង្កើតលំហាត់ថ្មី', qHint: '១. មើលតម្រុយ', qReveal: '២. បង្ហាញចម្លើយ',
        qHidden: 'លាក់តម្លៃ', qHintTitle: 'បង្ហាញតម្រុយ', qShown: 'បង្ហាញចម្លើយ',
        qQuadLabel: 'កាដ្រង់ / អ័ក្ស', qRefLabel: 'មុំយោង', qSignLabel: 'សញ្ញា', qAxisNote: 'ស្ថិតលើអ័ក្សកូអរដោនេ'
      }
    },
    quiz: {
      'solids-g9': { q: 'សូលីតពីរដូចគ្នាមានផលធៀបជ្រុង $k = 2$។ តើមាឌសូលីតធំជាងមាឌសូលីតតូចប៉ុន្មានដង?', options: ['4 ដង', '8 ដង', '2 ដង'], answer: 1, explain: 'ផលធៀបមាឌ = $k^3 = 2^3 = 8$ (ឯផលធៀបក្រឡាផ្ទៃ = $k^2 = 4$)។' },
      'trig-ratios': { q: 'ក្នុងត្រីកោណ ABC កែងត្រង់ C មាន $AC = 4,\\ BC = 3,\\ AB = 5$។ តើ tan A ស្មើប៉ុន្មាន?', options: ['$\\frac{4}{3}$', '$\\frac{3}{5}$', '$\\frac{3}{4}$'], answer: 2, explain: 'tan A = ជ្រុងឈម ÷ ជ្រុងជាប់ = $\\frac{BC}{AC} = \\frac{3}{4}$។' }
    }
  });

  GeoLab.registerLesson({
    id: 'solids-g9', section: '3d', category: 'pyramid', grade: { from: 9, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ១ (បាតការ៉េ) កំណត់ $c = 6$ និង $h = 4$ ហើយអាន $S_{T} = 96$ និង $V = 48$' }, test: (r) => r.mode === 1 && r.base === 'square' && r.c === 6 && r.h === 4 },
      { text: { km: 'ក្នុងរបៀប ៤ កំណត់ផលធៀបជ្រុង $k = 2.0$ ហើយអានផលធៀបក្រឡាផ្ទៃ 4 និងផលធៀបមាឌ 8' }, test: (r) => r.mode === 4 && Math.abs(r.k - 2) < 1e-9 }
    ],
    live: { km: { heading: 'តម្លៃប្រែប្រួលតាមស្លាយឌើរ', hint: KM_HINT_3D, rows: rowsOf(SPEC_G, 'km') } },
    text: {
      km: {
        title: 'សូលីត និងផលធៀបដំណូច (មេរៀនទី ១៨)',
        intro: 'មេរៀននេះសិក្សាពីរ៉ាមីតនិយ័ត កោណ និងស្វ៊ែរ ព្រមទាំងសូលីតដូចគ្នា។ ជ្រើសរបៀបនីមួយៗ អូសស្លាយឌើរ ហើយអូសរូបបង្វិលមើលក្នុង 3D ដើម្បីផ្ទៀងផ្ទាត់ក្រឡាផ្ទៃ និងមាឌ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១៖ ជ្រើសបាតការ៉េ ឬបាតត្រីកោណសម័ង្ស ទាញ c និង h ហើយមើលអាប៉ូតែម a ក្រឡាផ្ទៃខាង $S_{L} = \\frac{1}{2}pa$ ក្រឡាផ្ទៃសរុប $S_{T}$ និងមាឌ $V = \\frac{1}{3}S_{B} \\cdot h$។',
          'របៀប ២៖ ទាញ R និង h នៃកោណ ហើយមើលជនេត្រ $a = \\sqrt{R^2 + h^2},\\ S_{L} = \\pi Ra,\\ S_{T} = \\pi R(a + R)$ និង $V = \\frac{1}{3}\\pi R^2h$។',
          'របៀប ៣៖ ទាញកាំ R នៃស្វ៊ែរ ហើយមើល $S = 4\\pi R^2$ និង $V = \\frac{4}{3}\\pi R^3$។',
          'របៀប ៤៖ ទាញផលធៀបជ្រុង k ហើយផ្ទៀងផ្ទាត់ $\\frac{S_{2}}{S_{1}} = k^2,\\ \\frac{V_{2}}{V_{1}} = k^3$ និងម៉ាស $m = \\mu V$ (សូលីតទាំងពីរធ្វើពីសារធាតុដូចគ្នា)។ ក្នុងរបៀបរង «រូប 2D ដូចគ្នា» ផ្ទៀងផ្ទាត់ក្រឡាផ្ទៃចតុកោណកែងដូចគ្នា $\\frac{S_{2}}{S_{1}} = k^2$ ដោយឡែក។',
          'ចុចប៊ូតុង «ពន្លារូប (2D Net)» ក្នុងរបៀប ១ និង ២ ដើម្បីមើលរូបពន្លា និងសម្រាយ $S_{L} = 4 \\times \\frac{1}{2} \\times c \\times a = \\frac{1}{2}pa$ (ពីរ៉ាមីត) ឬ $S_{L} = \\pi Ra$ (កោណ)។'
        ],
        property: 'លក្ខណៈ៖ សូលីតដូចគ្នាដែលមានផលធៀបជ្រុង k មានផលធៀបក្រឡាផ្ទៃ $k^2$ និងផលធៀបមាឌ $k^3$។',
        facts: [
          ['ពីរ៉ាមីតនិយ័ត', '$S_{L} = \\frac{1}{2} \\times p \\times a \\cdot S_{T} = S_{L} + S_{B} \\cdot V = \\frac{1}{3} \\times S_{B} \\times h$'],
          ['អាប៉ូតែមពីរ៉ាមីត', '$a = \\sqrt{h^2 + r^2}$ (r ជាអាប៉ូតែមនៃបាត)'],
          ['កោណ', '$a = \\sqrt{R^2 + h^2} \\cdot S_{L} = \\pi Ra \\cdot S_{T} = \\pi R(a + R) \\cdot V = \\frac{1}{3}\\pi R^2h$'],
          ['ស្វ៊ែរ', '$S = 4\\pi R^2 \\cdot V = \\frac{4}{3}\\pi R^3$'],
          ['សូលីតដូចគ្នា (ផលធៀប k)', '$\\frac{S_{2}}{S_{1}} = k^2 \\cdot \\frac{V_{2}}{V_{1}} = k^3$'],
          ['ម៉ាសមាឌ', '$\\mu = \\frac{m}{V} \\Rightarrow m = \\mu \\times V$'],
          ['រូបពន្លាពីរ៉ាមីត', '$S_{L} = n \\times \\frac{1}{2} \\times c \\times a = \\frac{1}{2} \\times p \\times a$ ($n = 4$ ឬ 3)'],
          ['រូបពន្លាកោណ', 'ចម្រៀកថាសកាំ a ធ្នូ $2\\pi R \\Rightarrow S_{L} = \\frac{1}{2} \\times a \\times 2\\pi R = \\pi Ra \\cdot \\theta = 360^{\\circ} \\times \\frac{R}{a}$'],
          ['រូប 2D ដូចគ្នា', '$\\frac{a_{2}}{a_{1}} = \\frac{b_{2}}{b_{1}} = k \\Rightarrow \\frac{S_{2}}{S_{1}} = k^2$']
        ],
        summary: [
          'ពីរ៉ាមីតបាតការ៉េ $c = 6,\\ h = 4$៖ $a = 5,\\ S_{L} = \\frac{1}{2} \\times 24 \\times 5 = 60,\\ S_{T} = 96,\\ V = 48$។',
          'កោណ $R = 3,\\ h = 4$៖ $a = 5,\\ S_{L} = 15\\pi ,\\ S_{T} = 24\\pi ,\\ V = 12\\pi$។',
          'ស្វ៊ែរ $R = 3$៖ $S = 36\\pi ,\\ V = 36\\pi$។',
          'បើ $k = 2$៖ ក្រឡាផ្ទៃធំជាង ៤ ដង មាឌធំជាង ៨ ដង ហើយម៉ាសធំជាង ៨ ដង (សារធាតុដូចគ្នា)។',
          'ចតុកោណកែង $3 \\times 2$ ដូចគ្នា $k = 1.5$៖ $4.5 \\times 3 = 13.5$ ហើយ $\\frac{13.5}{6} = 2.25 = k^2$។',
          'កោណ $R = 3,\\ a = 5$៖ $\\theta = 360^{\\circ} \\times \\frac{3}{5} = 216^{\\circ}$ ហើយ $S_{L} = \\frac{1}{2} \\times 5 \\times 6\\pi = 15\\pi$។'
        ],
        realLife: 'ដំបូលពីរ៉ាមីត ផ្លែស្វាយក្រៀម (កោណ) និងបាល់ ប្រើរូបមន្តក្រឡាផ្ទៃ និងមាឌនេះ។ គំរូអគារតូចមានមាឌ $k^3$ ធៀបនឹងអគារពិត ដូច្នេះម៉ាសក៏ប្តូរតាម $k^3$ ដែរ។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'trig-ratios', section: '2d', category: 'triangles', grade: { from: 10, to: 12 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ១ ទាញ A ឬ B ឱ្យ $a = b$ ហើយសង្កេត $\\angle A = 45^{\\circ},\\ \\sin A = \\cos A$ និង $\\tan A = 1$' }, test: (r) => r.mode === 1 && Math.abs(r.A - 45) < 0.01 },
      { text: { km: 'ក្នុងរបៀប ៣ ជ្រើសមុំ $120^{\\circ}$ ហើយអាន $\\sin = \\frac{\\sqrt{3}}{2}$ និង $\\cos = -\\frac{1}{2}$' }, test: (r) => r.mode === 3 && r.deg === 120 },
      { text: { km: 'ក្នុងរបៀប ៣ ជ្រើសមុំ $210^{\\circ}$ ហើយអាន $\\sin = -\\frac{1}{2}$ និង $\\cos = -\\frac{\\sqrt{3}}{2}$ (កាដ្រង់ III)' }, test: (r) => r.mode === 3 && r.deg === 210 },
      { text: { km: 'ក្នុងរបៀប ៤ ទាញកំពូលឱ្យ $\\angle C \\approx 90^{\\circ}$ ហើយសង្កេត $c = 2R$ និង $c^2 = a^2 + b^2$' }, test: (r) => r.mode === 4 && Math.abs(r.C - 90) < 1.5 },
      { text: { km: 'ក្នុងរបៀប ៥ ជ្រើស arcsin(x) ហើយ snap $x = \\frac{1}{2}$ ដើម្បីបាន $\\frac{\\pi}{6}\\ (30^{\\circ})$' }, test: (r) => r.mode === 5 && r.fn === 'arcsin' && Math.abs(r.x - 0.5) < 1e-9 }
    ],
    live: { km: { heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: KM_HINT_2D, rows: rowsOf(SPEC_H, 'km') } },
    text: {
      km: {
        title: 'ត្រីកោណមាត្រ (មេរៀនទី ១៩ · ថ្នាក់ទី ១០–១២)',
        intro: 'ក្នុងត្រីកោណកែង ផលធៀបនៃជ្រុងពីរអាស្រ័យតែនឹងមុំស្រួចប៉ុណ្ណោះ។ ផលធៀបទាំងនោះគឺ sin, cos, tan និង cot ដែលជួយរកជ្រុង ឬមុំដែលមិនស្គាល់។ ពីថ្នាក់ទី ១០ ដល់ ១២ យើងពង្រីកទៅរង្វង់ត្រីកោណមាត្រពេញ $360^{\\circ}$ ទ្រឹស្តីបទស៊ីនុស-កូស៊ីនុស និងអនុគមន៍ច្រាស។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១៖ ទាញ A (កែប b) និង B (កែប a) ហើយមើល sin A, cos A, tan A, cot A ព្រមទាំងរូបមន្តទាញ $a = c \\cdot \\sin A = b \\cdot \\tan A$ និង $\\tan A = \\frac{\\sin A}{\\cos A}$។',
          'របៀប ២៖ ជ្រើសត្រីកោណកន្លះសម័ង្ស $(1 : \\sqrt{3} : 2)$ ឬត្រីកោណកែងសមបាត $(1 : 1 : \\sqrt{2})$ ហើយទាញ B ដើម្បីប្តូរទំហំ ផលធៀបនៅថេរជានិច្ច។',
          'របៀប ៣៖ អូសចំណុច P ជុំវិញរង្វង់ត្រីកោណមាត្រ $0^{\\circ} \\to 360^{\\circ}$ (snap ជាប់មុំពិសេសទាំង ១៧) ឬចុចមុំលើរង្វង់/លើតារាង ដើម្បីមើល $\\cos \\theta$ (លើ Ox), $\\sin \\theta$ (លើ Oy), បន្ទាត់ $\\tan \\theta ,\\ \\cot \\theta$ ជាដឺក្រេ និងរ៉ាដ្យង់។ — មានន័យថាមិនមានតម្លៃ។',
          'របៀប ៤៖ អូសកំពូល A, B, C នៃត្រីកោណ ABC ដោយសេរី បើក/បិទរង្វង់ចារឹកក្រៅកាំ R ហើយផ្ទៀងផ្ទាត់ $\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$ និងទ្រឹស្តីបទកូស៊ីនុសទាំងបី។',
          'របៀប ៥៖ ជ្រើស arcsin, arccos, arctan ឬ arccot ហើយរុញ slider x (snap ត្រង់តម្លៃពិសេស)។ ធ្នូពណ៌បៃតងលើរង្វង់ជាដែនតម្លៃគោល ហើយមុំលទ្ធផលបង្ហាញជារ៉ាដ្យង់ និងដឺក្រេ។',
          'របៀប ៦៖ អូសចំណុច P ឬចុច «▶ លេងចលនា» ដើម្បីមើលចំណុចលើរង្វង់ត្រីកោណមាត្របញ្ចាំងផ្ដេកបង្កើតជាក្រាបរលក $y = \\sin \\theta$ និង $y = \\cos \\theta$។',
          'របៀប ៧៖ ចុច «បង្កើតលំហាត់ថ្មី» ដើម្បីលាក់តម្លៃត្រីកោណមាត្រ រួចបើកតម្រុយ (កាដ្រង់ និងមុំយោង) មុននឹងបង្ហាញចម្លើយពិតប្រាកដទាំង ៤។'
        ],
        property: 'លក្ខណៈ៖ ក្នុងត្រីកោណកែង sin A = ឈម ÷ អ៊ីប៉ូតេនុស, cos A = ជាប់ ÷ អ៊ីប៉ូតេនុស, tan A = ឈម ÷ ជាប់, cot A = ជាប់ ÷ ឈម ហើយ $\\sin ^2A + \\cos ^2A = 1$។',
        facts: [
          ['sin A', '$\\frac{a}{c}$ (ឈម ÷ អ៊ីប៉ូតេនុស)'],
          ['cos A', '$\\frac{b}{c}$ (ជាប់ ÷ អ៊ីប៉ូតេនុស)'],
          ['$\\tan A \\cdot \\cot A$', '$\\frac{a}{b} \\cdot \\frac{b}{a} \\Rightarrow \\tan A = \\frac{\\sin A}{\\cos A},\\ \\tan A \\times \\cot A = 1$'],
          ['រូបមន្តទាញ', '$a = c \\cdot \\sin A = b \\cdot \\tan A \\cdot b = c \\cdot \\cos A$'],
          ['ត្រីកោណ $30^{\\circ} - 60^{\\circ} - 90^{\\circ}$', 'ជ្រុង $1 : \\sqrt{3} : 2$'],
          ['ត្រីកោណ $45^{\\circ} - 45^{\\circ} - 90^{\\circ}$', 'ជ្រុង $1 : 1 : \\sqrt{2}$'],
          ['តម្លៃមុំពិសេស', '$30^{\\circ}$: $\\frac{1}{2},\\ \\frac{\\sqrt{3}}{2},\\ \\frac{\\sqrt{3}}{3},\\ \\sqrt{3}$\n$45^{\\circ}$: $\\frac{\\sqrt{2}}{2},\\ \\frac{\\sqrt{2}}{2},\\ 1,\\ 1$\n$60^{\\circ}$: $\\frac{\\sqrt{3}}{2},\\ \\frac{1}{2},\\ \\sqrt{3},\\ \\frac{\\sqrt{3}}{3}$'],
          ['$90^{\\circ} \\cdot 120^{\\circ} \\cdot 180^{\\circ}$', '$90^{\\circ}$: $1,\\ 0,\\ \\text{—},\\ 0$\n$120^{\\circ}$: $\\frac{\\sqrt{3}}{2},\\ -\\frac{1}{2},\\ -\\sqrt{3},\\ -\\frac{\\sqrt{3}}{3}$\n$180^{\\circ}$: $0,\\ -1,\\ 0,\\ \\text{—}$'],
          ['រង្វង់ $360^{\\circ}$', 'មុំពិសេស ១៧៖\n$0^{\\circ},\\ 30^{\\circ},\\ 45^{\\circ},\\ 60^{\\circ},\\ 90^{\\circ},\\ 120^{\\circ},\\ 135^{\\circ},\\ 150^{\\circ},\\ 180^{\\circ}$\n$210^{\\circ},\\ 225^{\\circ},\\ 240^{\\circ},\\ 270^{\\circ},\\ 300^{\\circ},\\ 315^{\\circ},\\ 330^{\\circ},\\ 360^{\\circ}$\n$\\Leftrightarrow 0,\\ \\frac{\\pi}{6},\\ \\frac{\\pi}{4},\\ \\frac{\\pi}{3},\\ \\frac{\\pi}{2},\\ \\frac{2\\pi}{3},\\ \\frac{3\\pi}{4},\\ \\frac{5\\pi}{6},\\ \\pi$\n$\\frac{7\\pi}{6},\\ \\frac{5\\pi}{4},\\ \\frac{4\\pi}{3},\\ \\frac{3\\pi}{2},\\ \\frac{5\\pi}{3},\\ \\frac{7\\pi}{4},\\ \\frac{11\\pi}{6},\\ 2\\pi$'],
          ['ទំនាក់ទំនងមុំ', '$\\sin (180^{\\circ} - \\theta) = \\sin \\theta \\quad\\cdot\\quad \\cos (180^{\\circ} - \\theta) = -\\cos \\theta$\n$\\sin (\\theta + 180^{\\circ}) = -\\sin \\theta \\quad\\cdot\\quad \\cos (360^{\\circ} - \\theta) = \\cos \\theta$'],
          ['ទ្រឹស្តីបទស៊ីនុស', '$\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$'],
          ['ទ្រឹស្តីបទកូស៊ីនុស', '$a^2 = b^2 + c^2 - 2bc \\cdot \\cos A$\n$b^2 = a^2 + c^2 - 2ac \\cdot \\cos B$\n$c^2 = a^2 + b^2 - 2ab \\cdot \\cos C$'],
          ['$\\arcsin \\cdot \\arccos$', '$\\arcsin x \\in [-\\frac{\\pi}{2},\\ \\frac{\\pi}{2}] \\cdot \\arccos x \\in [0,\\ \\pi]$\nដែន $x \\in [-1,\\ 1]$'],
          ['$\\arctan \\cdot \\operatorname{arccot}$', '$\\arctan x \\in (-\\frac{\\pi}{2},\\ \\frac{\\pi}{2}) \\cdot \\operatorname{arccot} x \\in (0,\\ \\pi)$\n$\\operatorname{arccot} x = \\frac{\\pi}{2} - \\arctan x$ · ដែន $x \\in \\mathbb{R}$']
        ],
        summary: [
          '$a = 4,\\ b = 3,\\ c = 5$៖ $\\sin A = \\frac{4}{5},\\ \\cos A = \\frac{3}{5},\\ \\tan A = \\frac{4}{3},\\ \\cot A = \\frac{3}{4}$។',
          'ត្រីកោណ $30^{\\circ} - 60^{\\circ} - 90^{\\circ}$ មានជ្រុងខ្លីបំផុត 3៖ ជ្រុងទាំងបីគឺ 3, $3\\sqrt{3}$, 6។',
          'ត្រីកោណកែងសមបាតមានជ្រុងកែង 5៖ អ៊ីប៉ូតេនុស = $5\\sqrt{2}$។',
          '$\\sin 120^{\\circ} = \\sin 60^{\\circ} = \\frac{\\sqrt{3}}{2}$ ហើយ $\\cos 120^{\\circ} = -\\cos 60^{\\circ} = -\\frac{1}{2}$។',
          '$\\sin 210^{\\circ} = -\\sin 30^{\\circ} = -\\frac{1}{2}$ ហើយ $\\cos 330^{\\circ} = \\cos 30^{\\circ} = \\frac{\\sqrt{3}}{2}$។',
          'ត្រីកោណមាន $A = 30^{\\circ},\\ a = 5$៖ $2R = \\frac{5}{\\sin 30^{\\circ}} = 10$ ដូច្នេះ $R = 5$។',
          '$a = 3,\\ b = 5,\\ C = 60^{\\circ}$៖ $c^2 = 9 + 25 - 2 \\cdot 3 \\cdot 5 \\cdot \\cos 60^{\\circ} = 19$។',
          '$\\arcsin (\\frac{1}{2}) = \\frac{\\pi}{6},\\ \\arccos (-\\frac{1}{2}) = \\frac{2\\pi}{3},\\ \\arctan (\\sqrt{3}) = \\frac{\\pi}{3},\\ \\operatorname{arccot} (-1) = \\frac{3\\pi}{4}$។'
        ],
        realLife: 'ជាងសំណង់ និងអ្នកស្ទង់វាស់ប្រើ sin, cos, tan ដើម្បីរកកម្ពស់អគារ ឬទំនោរដំបូលពីមុំ និងចម្ងាយដែលវាស់បាន។'
      }
    }
  });

  /* =====================================================================
     English (EN) — គ្មានអក្សរខ្មែរ
     ===================================================================== */
  const EN_HINT_3D = 'Drag the sliders and drag the figure to rotate it (the rows change with the selected mode)';
  const EN_HINT_2D = 'Drag the coloured points on the figure and watch the values below update instantly (the rows change with the selected mode)';
  GeoLab.extendI18n('en', {
    figAria: { 'trig-ratios': 'Trigonometry: right-angled triangle, special triangles, the 360° unit circle, Law of Sines and Cosines, and inverse trigonometric functions' },
    fig3dLesson: {
      'solids-g9': {
        aria: 'Solids (drag to rotate)',
        ariaModes: ['Regular pyramid (drag to rotate)', 'Cone (drag to rotate)', 'Sphere (drag to rotate)', 'Two similar solids (drag to rotate)'],
        modes: ['1. Regular pyramid', '2. Cone', '3. Sphere', '4. Similar solids'],
        sliders: { c: 'Base side c', h: 'Height h', R: 'Radius R', k: 'Scale factor k', mu: 'Density μ', a1: 'Side a₁', b1: 'Side b₁' },
        sub: ['3D solids (k³)', 'Similar 2D shapes (k²)'], aria2D: 'Two similar rectangles', netAria: '2D net', netShow: 'Unfold (2D net)', netHide: 'Hide net',
        baseNames: { square: 'Square base', triangle: 'Equilateral triangle base' },
        toTriangle: 'Switch to triangular base', toSquare: 'Switch to square base', hideHeight: 'Hide height h', showHeight: 'Show height h',
        hideGrid: 'Hide grid lines', showGrid: 'Show grid lines', hideRadius: 'Hide centre and radius R', showRadius: 'Show centre and radius R',
        hideEquator: 'Hide great circle', showEquator: 'Show great circle'
      }
    },
    figToggle: {
      'trig-ratios': {
        modes: ['1. Ratios in a right-angled triangle', '2. Special triangles', '3. The 360° unit circle', '4. Law of Sines and Cosines', '5. Inverse trigonometric functions', '6. Unit Circle → Sine/Cosine Wave', '7. Unit Circle Quiz'], modeLabel: 'Choose a mode',
        hideCirc: 'Hide circumcircle', showCirc: 'Show circumcircle',
        sub: ['30°-60°-90° (half equilateral)', '45°-45°-90° (isosceles right-angled)'],
        wavePlay: '▶ Play', wavePause: '⏸ Pause',
        qScopeQ1: 'Quadrant I (0°–90°)', qScopeAll: 'All 4 Quadrants (0°–360°)',
        qNew: 'New Problem', qHint: '1. Show Hint', qReveal: '2. Reveal Values',
        qHidden: 'Values hidden', qHintTitle: 'Hint shown', qShown: 'Values revealed',
        qQuadLabel: 'Quadrant / Axis', qRefLabel: 'Reference angle', qSignLabel: 'Signs', qAxisNote: 'On coordinate axis'
      }
    },
    quiz: {
      'solids-g9': { q: 'Two similar solids have scale factor $k = 2$. How many times larger is the volume of the bigger solid?', options: ['4 times', '8 times', '2 times'], answer: 1, explain: 'Volume ratio = $k^3 = 2^3 = 8$ (the area ratio is $k^2 = 4$).' },
      'trig-ratios': { q: 'In triangle ABC, right-angled at C, $AC = 4,\\ BC = 3$ and $AB = 5$. What is tan A?', options: ['$\\frac{4}{3}$', '$\\frac{3}{5}$', '$\\frac{3}{4}$'], answer: 2, explain: 'tan A = opposite ÷ adjacent = $\\frac{BC}{AC} = \\frac{3}{4}$.' }
    }
  });

  GeoLab.extendLesson('en', 'solids-g9', {
    challenges: [
      'In mode 1 (square base) set $c = 6$ and $h = 4$ and read $S_{T} = 96$ and $V = 48$',
      'In mode 4 set the scale factor $k = 2.0$ and read the area ratio 4 and the volume ratio 8'
    ],
    live: { heading: 'Values change as you move the sliders', hint: EN_HINT_3D, rows: rowsOf(SPEC_G, 'en') },
    text: {
      title: 'Solids and scale factor (Lesson 18)',
      intro: 'This lesson studies the regular pyramid, the cone and the sphere, and similar solids. Choose each mode, move the sliders and rotate the 3D figure to check the surface areas and volumes.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1: choose a square or an equilateral-triangle base, move c and h and read the apothem a, the lateral area $S_{L} = \\frac{1}{2}pa$, the total area $S_{T}$ and the volume $V = \\frac{1}{3}S_{B} \\cdot h$.',
        'Mode 2: move R and h of the cone and read the slant height $a = \\sqrt{R^2 + h^2},\\ S_{L} = \\pi Ra,\\ S_{T} = \\pi R(a + R)$ and $V = \\frac{1}{3}\\pi R^2h$.',
        'Mode 3: move the radius R of the sphere and read $S = 4\\pi R^2$ and $V = \\frac{4}{3}\\pi R^3$.',
        'Mode 4: move the scale factor k and check $\\frac{S_{2}}{S_{1}} = k^2,\\ \\frac{V_{2}}{V_{1}} = k^3$ and the mass $m = \\mu V$ (both solids are made of the same material). In the sub-mode “Similar 2D shapes” check $\\frac{S_{2}}{S_{1}} = k^2$ for similar rectangles on its own.',
        'Press “Unfold (2D net)” in modes 1 and 2 to see the net and the proof $S_{L} = 4 \\times \\frac{1}{2} \\times c \\times a = \\frac{1}{2}pa$ (pyramid) or $S_{L} = \\pi Ra$ (cone).'
      ],
      property: 'Property: similar solids with scale factor k have area ratio $k^2$ and volume ratio $k^3$.',
      facts: [
        ['Regular pyramid', '$S_{L} = \\frac{1}{2} \\times p \\times a \\cdot S_{T} = S_{L} + S_{B} \\cdot V = \\frac{1}{3} \\times S_{B} \\times h$'],
        ['Pyramid apothem', '$a = \\sqrt{h^2 + r^2}$ (r is the apothem of the base)'],
        ['Cone', '$a = \\sqrt{R^2 + h^2} \\cdot S_{L} = \\pi Ra \\cdot S_{T} = \\pi R(a + R) \\cdot V = \\frac{1}{3}\\pi R^2h$'],
        ['Sphere', '$S = 4\\pi R^2 \\cdot V = \\frac{4}{3}\\pi R^3$'],
        ['Similar solids (scale factor k)', '$\\frac{S_{2}}{S_{1}} = k^2 \\cdot \\frac{V_{2}}{V_{1}} = k^3$'],
        ['Density', '$\\mu = \\frac{m}{V} \\Rightarrow m = \\mu \\times V$'],
        ['Net of a pyramid', '$S_{L} = n \\times \\frac{1}{2} \\times c \\times a = \\frac{1}{2} \\times p \\times a$ ($n = 4$ or 3)'],
        ['Net of a cone', 'a sector of radius a with arc $2\\pi R \\Rightarrow S_{L} = \\frac{1}{2} \\times a \\times 2\\pi R = \\pi Ra \\cdot \\theta = 360^{\\circ} \\times \\frac{R}{a}$'],
        ['Similar 2D shapes', '$\\frac{a_{2}}{a_{1}} = \\frac{b_{2}}{b_{1}} = k \\Rightarrow \\frac{S_{2}}{S_{1}} = k^2$']
      ],
      summary: [
        'Square pyramid $c = 6,\\ h = 4$: $a = 5,\\ S_{L} = \\frac{1}{2} \\times 24 \\times 5 = 60,\\ S_{T} = 96,\\ V = 48$.',
        'Cone $R = 3,\\ h = 4$: $a = 5,\\ S_{L} = 15\\pi ,\\ S_{T} = 24\\pi ,\\ V = 12\\pi$.',
        'Sphere $R = 3$: $S = 36\\pi ,\\ V = 36\\pi$.',
        'If $k = 2$: the area is 4 times larger, the volume 8 times larger and the mass 8 times larger (same material).',
        'Similar $3 \\times 2$ rectangles with $k = 1.5$: $4.5 \\times 3 = 13.5$ and $\\frac{13.5}{6} = 2.25 = k^2$.',
        'Cone $R = 3,\\ a = 5$: $\\theta = 360^{\\circ} \\times \\frac{3}{5} = 216^{\\circ}$ and $S_{L} = \\frac{1}{2} \\times 5 \\times 6\\pi = 15\\pi$.'
      ],
      realLife: 'Pyramid roofs, ice-cream cones and balls all use these formulas. A scale model of a building has volume $k^3$ compared with the real one, so its mass changes with $k^3$ too.'
    }
  });

  GeoLab.extendLesson('en', 'trig-ratios', {
    challenges: [
      'In mode 1 drag A or B so that $a = b$ and observe $\\angle A = 45^{\\circ},\\ \\sin A = \\cos A$ and $\\tan A = 1$',
      'In mode 3 select the angle $120^{\\circ}$ and read $\\sin = \\frac{\\sqrt{3}}{2}$ and $\\cos = -\\frac{1}{2}$',
      'In mode 3 select the angle $210^{\\circ}$ and read $\\sin = -\\frac{1}{2}$ and $\\cos = -\\frac{\\sqrt{3}}{2}$ (quadrant III)',
      'In mode 4 drag a vertex until $\\angle C \\approx 90^{\\circ}$ and observe $c = 2R$ and $c^2 = a^2 + b^2$',
      'In mode 5 choose arcsin(x) and snap $x = \\frac{1}{2}$ to get $\\frac{\\pi}{6}\\ (30^{\\circ})$'
    ],
    live: { heading: 'Values change as you drag', hint: EN_HINT_2D, rows: rowsOf(SPEC_H, 'en') },
    text: {
      title: 'Trigonometry (Lesson 19 · Grades 10–12)',
      intro: 'In a right-angled triangle the ratio of two sides depends only on the acute angle. These ratios are sin, cos, tan and cot, and they help us find unknown sides or angles. In Grades 10–12 we extend them to the full $360^{\\circ}$ unit circle, the Law of Sines and Cosines, and inverse functions.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1: drag A (changes b) and B (changes a) and read sin A, cos A, tan A, cot A and the derived formulas $a = c \\cdot \\sin A = b \\cdot \\tan A$ and $\\tan A = \\frac{\\sin A}{\\cos A}$.',
        'Mode 2: choose the half-equilateral triangle $(1 : \\sqrt{3} : 2)$ or the isosceles right-angled triangle $(1 : 1 : \\sqrt{2})$ and drag B to change the size: the ratios never change.',
        'Mode 3: drag the point P around the unit circle $0^{\\circ} \\to 360^{\\circ}$ (it snaps to the 17 special angles) or click an angle on the circle or in the table to read $\\cos \\theta$ (on Ox), $\\sin \\theta$ (on Oy), the $\\tan \\theta$ and $\\cot \\theta$ lines in degrees and radians; — means undefined.',
        'Mode 4: drag the vertices A, B and C of triangle ABC freely, show or hide the circumcircle of radius R, and check $\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$ and the three cosine rules.',
        'Mode 5: choose arcsin, arccos, arctan or arccot and move the slider x (it snaps at special values). The green arc on the circle is the principal value range, and the result angle is shown in radians and degrees.',
        'Mode 6: drag point P or press “▶ Play” to watch the unit circle project horizontally onto the $y = \\sin \\theta$ and $y = \\cos \\theta$ waves.',
        'Mode 7: press “New Problem” to hide all four exact ratios, reveal the quadrant and reference-angle hint first, then reveal the exact KaTeX values.'
      ],
      property: 'Property: in a right-angled triangle sin A = opposite ÷ hypotenuse, cos A = adjacent ÷ hypotenuse, tan A = opposite ÷ adjacent, cot A = adjacent ÷ opposite, and $\\sin ^2A + \\cos ^2A = 1$.',
      facts: [
        ['sin A', '$\\frac{a}{c}$ (opposite ÷ hypotenuse)'],
        ['cos A', '$\\frac{b}{c}$ (adjacent ÷ hypotenuse)'],
        ['$\\tan A \\cdot \\cot A$', '$\\frac{a}{b} \\cdot \\frac{b}{a} \\Rightarrow \\tan A = \\frac{\\sin A}{\\cos A},\\ \\tan A \\times \\cot A = 1$'],
        ['Derived formulas', '$a = c \\cdot \\sin A = b \\cdot \\tan A \\cdot b = c \\cdot \\cos A$'],
        ['$30^{\\circ} - 60^{\\circ} - 90^{\\circ}$ triangle', 'sides $1 : \\sqrt{3} : 2$'],
        ['$45^{\\circ} - 45^{\\circ} - 90^{\\circ}$ triangle', 'sides $1 : 1 : \\sqrt{2}$'],
        ['Special angle values', '$30^{\\circ}$: $\\frac{1}{2},\\ \\frac{\\sqrt{3}}{2},\\ \\frac{\\sqrt{3}}{3},\\ \\sqrt{3}$\n$45^{\\circ}$: $\\frac{\\sqrt{2}}{2},\\ \\frac{\\sqrt{2}}{2},\\ 1,\\ 1$\n$60^{\\circ}$: $\\frac{\\sqrt{3}}{2},\\ \\frac{1}{2},\\ \\sqrt{3},\\ \\frac{\\sqrt{3}}{3}$'],
        ['$90^{\\circ} \\cdot 120^{\\circ} \\cdot 180^{\\circ}$', '$90^{\\circ}$: $1,\\ 0,\\ \\text{—},\\ 0$\n$120^{\\circ}$: $\\frac{\\sqrt{3}}{2},\\ -\\frac{1}{2},\\ -\\sqrt{3},\\ -\\frac{\\sqrt{3}}{3}$\n$180^{\\circ}$: $0,\\ -1,\\ 0,\\ \\text{—}$'],
        ['The $360^{\\circ}$ circle', '17 special angles:\n$0^{\\circ},\\ 30^{\\circ},\\ 45^{\\circ},\\ 60^{\\circ},\\ 90^{\\circ},\\ 120^{\\circ},\\ 135^{\\circ},\\ 150^{\\circ},\\ 180^{\\circ}$\n$210^{\\circ},\\ 225^{\\circ},\\ 240^{\\circ},\\ 270^{\\circ},\\ 300^{\\circ},\\ 315^{\\circ},\\ 330^{\\circ},\\ 360^{\\circ}$\n$\\Leftrightarrow 0,\\ \\frac{\\pi}{6},\\ \\frac{\\pi}{4},\\ \\frac{\\pi}{3},\\ \\frac{\\pi}{2},\\ \\frac{2\\pi}{3},\\ \\frac{3\\pi}{4},\\ \\frac{5\\pi}{6},\\ \\pi$\n$\\frac{7\\pi}{6},\\ \\frac{5\\pi}{4},\\ \\frac{4\\pi}{3},\\ \\frac{3\\pi}{2},\\ \\frac{5\\pi}{3},\\ \\frac{7\\pi}{4},\\ \\frac{11\\pi}{6},\\ 2\\pi$'],
        ['Angle relations', '$\\sin (180^{\\circ} - \\theta) = \\sin \\theta \\quad\\cdot\\quad \\cos (180^{\\circ} - \\theta) = -\\cos \\theta$\n$\\sin (\\theta + 180^{\\circ}) = -\\sin \\theta \\quad\\cdot\\quad \\cos (360^{\\circ} - \\theta) = \\cos \\theta$'],
        ['Law of Sines', '$\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$'],
        ['Law of Cosines', '$a^2 = b^2 + c^2 - 2bc \\cdot \\cos A$\n$b^2 = a^2 + c^2 - 2ac \\cdot \\cos B$\n$c^2 = a^2 + b^2 - 2ab \\cdot \\cos C$'],
        ['$\\arcsin \\cdot \\arccos$', '$\\arcsin x \\in [-\\frac{\\pi}{2},\\ \\frac{\\pi}{2}] \\cdot \\arccos x \\in [0,\\ \\pi]$\nDomain $x \\in [-1,\\ 1]$'],
        ['$\\arctan \\cdot \\operatorname{arccot}$', '$\\arctan x \\in (-\\frac{\\pi}{2},\\ \\frac{\\pi}{2}) \\cdot \\operatorname{arccot} x \\in (0,\\ \\pi)$\n$\\operatorname{arccot} x = \\frac{\\pi}{2} - \\arctan x$ · domain $x \\in \\mathbb{R}$']
      ],
      summary: [
        '$a = 4,\\ b = 3,\\ c = 5$: $\\sin A = \\frac{4}{5},\\ \\cos A = \\frac{3}{5},\\ \\tan A = \\frac{4}{3},\\ \\cot A = \\frac{3}{4}$.',
        '$A\\ 30^{\\circ} - 60^{\\circ} - 90^{\\circ}$ triangle with shortest side 3 has sides 3, $3\\sqrt{3}$, 6.',
        'An isosceles right-angled triangle with legs 5 has hypotenuse $5\\sqrt{2}$.',
        '$\\sin 120^{\\circ} = \\sin 60^{\\circ} = \\frac{\\sqrt{3}}{2}$ and $\\cos 120^{\\circ} = -\\cos 60^{\\circ} = -\\frac{1}{2}$.',
        '$\\sin 210^{\\circ} = -\\sin 30^{\\circ} = -\\frac{1}{2}$ and $\\cos 330^{\\circ} = \\cos 30^{\\circ} = \\frac{\\sqrt{3}}{2}$.',
        'A triangle with $A = 30^{\\circ}$ and $a = 5$: $2R = \\frac{5}{\\sin 30^{\\circ}} = 10$, so $R = 5$.',
        '$a = 3,\\ b = 5,\\ C = 60^{\\circ}$: $c^2 = 9 + 25 - 2 \\cdot 3 \\cdot 5 \\cdot \\cos 60^{\\circ} = 19$.',
        '$\\arcsin (\\frac{1}{2}) = \\frac{\\pi}{6},\\ \\arccos (-\\frac{1}{2}) = \\frac{2\\pi}{3},\\ \\arctan (\\sqrt{3}) = \\frac{\\pi}{3},\\ \\operatorname{arccot} (-1) = \\frac{3\\pi}{4}$.'
      ],
      realLife: 'Builders and surveyors use sin, cos and tan to find the height of a building or the pitch of a roof from a measured angle and distance.'
    }
  });
})();
