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
  const showRows = (prefix) => {
    document.querySelectorAll('#text-pane .live [id^="v-"]').forEach((s) => {
      const tr = s.closest('tr');
      if (tr) tr.style.display = s.id.indexOf('v-' + prefix) === 0 ? '' : 'none';
    });
  };

  /** មេរៀនច្រើនរបៀប (2D): modes = [(stage, api, L) => void] */
  function withModes(modes) {
    return function (container, hooks) {
      const L = hooks.labels || {};
      let cur = -1;
      const stage = document.createElement('div');
      stage.className = 'mode-stage';
      const api = {
        show: showRows,
        emit(prefix, values, raw) {
          if (!hooks.onUpdate) return;
          const v = {};
          Object.keys(values).forEach((k) => { v[prefix + k] = values[k]; });
          hooks.onUpdate(v, Object.assign({ mode: cur + 1 }, raw || {}));
        }
      };
      const S = makeSwitch(L.modes || modes.map((m, i) => String(i + 1)), (i) => setMode(i));
      function setMode(i) {
        if (i === cur) return;
        cur = i; stage.innerHTML = ''; S.set(i);
        if (hooks.onMode) hooks.onMode('explore');
        api.show('m' + (i + 1) + '_');
        modes[i](stage, api, L);
      }
      container.append(S.sw, stage);
      setMode(0);
    };
  }
  function withSubs(subs, pre) {
    return function (stage, api, L) {
      const holder = document.createElement('div');
      const sub = makeSwitch(L.sub || subs.map((s, i) => String(i + 1)), (i) => pick(i));
      sub.sw.classList.add('sub-switch');
      let cur = -1;
      function pick(i) {
        if (i === cur) return;
        cur = i; holder.innerHTML = ''; sub.set(i);
        api.show(pre[i]);
        subs[i](holder, api, L);
      }
      stage.append(sub.sw, holder);
      pick(0);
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
  /** តារាងមុំពិសេស: exact ជាអក្សរ, val ជាលេខ (null = គ្មានន័យ) */
  const SPECIAL = [30, 45, 60, 90, 120, 180];
  const EXACT = {
    30: ['1/2', '√3/2', '√3/3', '√3'],
    45: ['√2/2', '√2/2', '1', '1'],
    60: ['√3/2', '1/2', '√3', '√3/3'],
    90: ['1', '0', null, '0'],
    120: ['√3/2', '−1/2', '−√3', '−√3/3'],
    180: ['0', '−1', '0', null]
  };
  function trigTable(deg) {
    const s = Math.sin(deg * D), c = Math.cos(deg * D), ex = EXACT[deg];
    const t = ex[2] === null ? null : s / c, ct = ex[3] === null ? null : c / s;
    const vals = [s, c, t, ct];
    return vals.map((v, i) => ({ exact: ex[i], val: v === null ? null : (Math.abs(v) < 1e-12 ? 0 : v) }));
  }
  const fmtTrig = (e) => (e.exact === null ? '—' : `${e.exact} ≈ ${f3(e.val)}`);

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
  const SP = { C: { x: 50, y: 255 }, S0: 60, MIN: 30, MAX: 110 };
  function mountSpecial(kind) {                           // kind 30 = ½ សម័ង្ស (1:√3:2), 45 = សមបាត (1:1:√2)
    const pre = kind === 30 ? 'm2a_' : 'm2b_';
    return function (stage, api, L) {
      const { C } = SP;
      let s = SP.S0;
      const svg = newSvg(stage, L.aria);
      const tri = el('polygon', { fill: 'rgba(37,99,235,.08)', stroke: '#1f2937', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, svg);
      const rm = el('polyline', RM, svg), arcA = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2.5 }, svg), arcB = el('path', { fill: 'none', stroke: '#059669', 'stroke-width': 2.5 }, svg);
      const lA = lbl(svg, 'A'), lB = lbl(svg, 'B'), lC = lbl(svg, 'C');
      const sa = lbl(svg, 'a', { 'font-size': 14, fill: '#dc2626' }), sb = lbl(svg, 'b', { 'font-size': 14, fill: '#2563eb' }), sc = lbl(svg, 'c', { 'font-size': 14 });
      const tA = lbl(svg, '', { 'font-size': 13, 'font-style': 'normal', 'font-weight': 700, fill: '#7c3aed', 'text-anchor': 'middle' });
      const tB = lbl(svg, '', { 'font-size': 13, 'font-style': 'normal', 'font-weight': 700, fill: '#059669', 'text-anchor': 'middle' });
      const h = makeHandle(svg, 'B'); h.setAttribute('fill', '#2563eb');
      function update() {
        const bpx = kind === 30 ? s * Math.sqrt(3) : s;
        const A = { x: C.x + bpx, y: C.y }, B = { x: C.x, y: C.y - s };
        tri.setAttribute('points', `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`);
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
      stage.appendChild(resetBar(L, () => { s = SP.S0; update(); }));
      update();
    };
  }

  /* ---- របៀប ៣: តារាងមុំពិសេស ---- */
  const UC = { O: { x: 200, y: 215 }, R: 110 };
  function mountTable(stage, api, L) {
    const { O, R } = UC;
    let deg = 30;
    const svg = newSvg(stage, L.aria);
    el('path', { d: `M ${O.x - R} ${O.y} A ${R} ${R} 0 0 1 ${O.x + R} ${O.y}`, fill: 'rgba(37,99,235,.05)', stroke: '#9ca3af', 'stroke-width': 2 }, svg);
    line(svg, '#9ca3af', 1.5, { x1: O.x - R - 12, y1: O.y, x2: O.x + R + 12, y2: O.y });
    const cosL = line(svg, '#2563eb', 3), sinL = line(svg, '#dc2626', 3), rad = line(svg, '#1f2937', 2.8);
    const arc = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2.5 }, svg);
    const marks = SPECIAL.map((d) => { const m = dot(svg, '#9ca3af', 5); m.dataset.deg = String(d); m.style.cursor = 'pointer'; setPt(m, { x: O.x + R * Math.cos(d * D), y: O.y - R * Math.sin(d * D) }); m.addEventListener('click', () => select(d)); return m; });
    const lO = lbl(svg, 'O'), lP = lbl(svg, 'P'), tA = lbl(svg, '', { 'font-size': 13, 'font-style': 'normal', 'font-weight': 700, fill: '#7c3aed', 'text-anchor': 'middle' });
    place(lO, O.x - 12, O.y + 16);
    const hP = makeHandle(svg, 'P'); hP.setAttribute('fill', '#7c3aed');
    /* តារាង HTML */
    const wrap = document.createElement('div'); wrap.className = 'trig-table-wrap'; wrap.style.overflowX = 'auto';
    const tbl = document.createElement('table'); tbl.className = 'trig-table'; tbl.style.cssText = 'border-collapse:collapse;margin:8px auto;font-size:13px;text-align:center';
    const rowsDef = [['sin', 0], ['cos', 1], ['tan', 2], ['cot', 3]];
    const head = document.createElement('tr'), th0 = document.createElement('th'); th0.textContent = 'θ'; head.appendChild(th0);
    const cells = {};
    const colBtn = SPECIAL.map((d) => { const th = document.createElement('th'), b = document.createElement('button'); b.type = 'button'; b.className = 'trig-col'; b.dataset.deg = String(d); b.textContent = d + '°'; b.addEventListener('click', () => select(d)); th.appendChild(b); head.appendChild(th); return b; });
    tbl.appendChild(head);
    rowsDef.forEach(([n, ri]) => {
      const tr = document.createElement('tr'), th = document.createElement('th'); th.textContent = n; tr.appendChild(th);
      SPECIAL.forEach((d) => { const td = document.createElement('td'); td.dataset.deg = String(d); td.dataset.fn = n; td.textContent = EXACT[d][ri] === null ? '—' : EXACT[d][ri]; cells[n + d] = td; tr.appendChild(td); });
      tbl.appendChild(tr);
    });
    tbl.querySelectorAll('th,td').forEach((c) => { c.style.border = '1px solid #d1d5db'; c.style.padding = '3px 6px'; });
    wrap.appendChild(tbl);
    function update() {
      const P = { x: O.x + R * Math.cos(deg * D), y: O.y - R * Math.sin(deg * D) }, Px = { x: P.x, y: O.y };
      setLine(rad, O, P); setLine(cosL, O, Px); setLine(sinL, Px, P); setPt(hP, P);
      arc.setAttribute('d', `M ${O.x + 26} ${O.y} A 26 26 0 0 0 ${O.x + 26 * Math.cos(deg * D)} ${O.y - 26 * Math.sin(deg * D)}`);
      const mA = deg / 2 * D; place(tA, O.x + 46 * Math.cos(mA), O.y - 46 * Math.sin(mA) - 1); tA.textContent = deg + '°';
      const q = away(O, P, 16); place(lP, q.x, q.y);
      SPECIAL.forEach((d, i) => { marks[i].setAttribute('fill', d === deg ? '#7c3aed' : '#9ca3af'); colBtn[i].setAttribute('aria-pressed', String(d === deg)); });
      Object.keys(cells).forEach((k) => { const sel = +cells[k].dataset.deg === deg; cells[k].style.background = sel ? '#ede9fe' : ''; cells[k].style.fontWeight = sel ? '700' : ''; });
      colBtn.forEach((b) => { b.style.background = +b.dataset.deg === deg ? '#7c3aed' : ''; b.style.color = +b.dataset.deg === deg ? '#fff' : ''; });
      const t = trigTable(deg), s = t[0].val, c = t[1].val;
      const rel = deg < 90 ? `sin ${deg}° = cos ${90 - deg}°` : (deg === 90 ? `sin 90° = 1, cos 90° = 0` : (deg < 180 ? `sin ${deg}° = sin ${180 - deg}°, cos ${deg}° = −cos ${180 - deg}°` : 'sin 180° = 0, cos 180° = −1'));
      api.emit('m3_', {
        ang: deg, sin: fmtTrig(t[0]), cos: fmtTrig(t[1]), tan: fmtTrig(t[2]), cot: fmtTrig(t[3]),
        eq: `${f3(s * s)} + ${f3(c * c)} = ${f3(s * s + c * c)}`, rel
      }, { deg, sin: s, cos: c, tan: t[2].val, cot: t[3].val });
    }
    function select(d) { deg = d; update(); }
    attachDrag(svg, hP, (p) => {
      let a = Math.atan2(O.y - p.y, p.x - O.x) / D;
      if (p.y > O.y) a = p.x < O.x ? 180 : 0;
      let best = SPECIAL[0];
      SPECIAL.forEach((d) => { if (Math.abs(d - a) < Math.abs(best - a)) best = d; });
      select(best);
    });
    stage.append(wrap, resetBar(L, () => { deg = 30; update(); }));
    update();
  }

  Construct2D.register('trig-ratios', withModes([mountTrig1, withSubs([mountSpecial(30), mountSpecial(45)], ['m2a_', 'm2b_']), mountTable]));

  /* ---------- មុខងារសុទ្ធ សម្រាប់តេស្ត ---------- */
  window.Grade9B3 = { similarRects, pyramidNet, coneNet, pyramidStats, coneStats, sphereStats, similarSolids, trigRatios, trigTable, SPECIAL, EXACT, TRI_K };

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
    ['m1_p', 'បរិមាត្របាត p', 'Base perimeter p'], ['m1_SB', 'ក្រឡាផ្ទៃបាត S_B', 'Base area S_B'],
    ['m1_SL', 'ក្រឡាផ្ទៃខាង S_L = ½pa', 'Lateral area S_L = ½pa'], ['m1_ST', 'ក្រឡាផ្ទៃសរុប S_T', 'Total area S_T'], ['m1_V', 'មាឌ V = ⅓·S_B·h', 'Volume V = ⅓·S_B·h'],
    ['m2_R', 'កាំបាត R', 'Base radius R', 'u'], ['m2_h', 'កម្ពស់ h', 'Height h', 'u'], ['m2_a', 'ជនេត្រ a = √(R² + h²)', 'Slant height a = √(R² + h²)'],
    ['m2_SL', 'ក្រឡាផ្ទៃខាង S_L = πRa', 'Lateral area S_L = πRa'], ['m2_ST', 'ក្រឡាផ្ទៃសរុប S_T = πR(a + R)', 'Total area S_T = πR(a + R)'], ['m2_V', 'មាឌ V = ⅓πR²h', 'Volume V = ⅓πR²h'],
    ['m3_R', 'កាំ R', 'Radius R'], ['m3_S', 'ក្រឡាផ្ទៃ S = 4πR²', 'Surface area S = 4πR²'], ['m3_V', 'មាឌ V = (4/3)πR³', 'Volume V = (4/3)πR³'],
    ['m1_net', 'សម្រាយ S_L ពីរូបពន្លា', 'S_L from the net'], ['m2_net', 'សម្រាយ S_L ពីរូបពន្លា', 'S_L from the net'], ['m2_sector', 'មុំចម្រៀកថាស θ', 'Sector angle θ'],
    ['m4_k', 'ផលធៀបជ្រុង k', 'Scale factor k'], ['m4_S1', 'ក្រឡាផ្ទៃសូលីត ១ (S₁)', 'Area of solid 1 (S₁)'], ['m4_S2', 'ក្រឡាផ្ទៃសូលីត ២ (S₂)', 'Area of solid 2 (S₂)'],
    ['m4_rS', 'S₂ ÷ S₁', 'S₂ ÷ S₁'], ['m4_V1', 'មាឌសូលីត ១ (V₁)', 'Volume of solid 1 (V₁)'], ['m4_V2', 'មាឌសូលីត ២ (V₂)', 'Volume of solid 2 (V₂)'],
    ['m4_rV', 'V₂ ÷ V₁', 'V₂ ÷ V₁'], ['m4_mu', 'ម៉ាសមាឌ μ', 'Density μ'], ['m4_m1', 'ម៉ាស m₁ = μV₁', 'Mass m₁ = μV₁'], ['m4_m2', 'ម៉ាស m₂ = μV₂', 'Mass m₂ = μV₂'], ['m4_rm', 'm₂ ÷ m₁', 'm₂ ÷ m₁'],
    ['m4b_k', 'ផលធៀបជ្រុង k', 'Scale factor k'], ['m4b_a1', 'a₁', 'a₁', 'u'], ['m4b_b1', 'b₁', 'b₁', 'u'], ['m4b_a2', 'a₂ = k·a₁', 'a₂ = k·a₁', 'u'], ['m4b_b2', 'b₂ = k·b₁', 'b₂ = k·b₁', 'u'],
    ['m4b_S1', 'ក្រឡាផ្ទៃ S₁', 'Area S₁'], ['m4b_S2', 'ក្រឡាផ្ទៃ S₂', 'Area S₂'], ['m4b_rl', 'ផលធៀបជ្រុងត្រូវគ្នា', 'Ratio of corresponding sides'], ['m4b_rS', 'S₂ ÷ S₁', 'S₂ ÷ S₁']
  ];
  const SPEC_H = [
    ['m1_a', 'ជ្រុងឈម a = BC', 'Opposite side a = BC', 'u'], ['m1_b', 'ជ្រុងជាប់ b = CA', 'Adjacent side b = CA', 'u'], ['m1_c', 'អ៊ីប៉ូតេនុស c = AB', 'Hypotenuse c = AB', 'u'], ['m1_A', 'មុំ ∠A', 'Angle ∠A', 'd'],
    ['m1_sin', 'sin A = a ÷ c', 'sin A = a ÷ c'], ['m1_cos', 'cos A = b ÷ c', 'cos A = b ÷ c'], ['m1_tan', 'tan A = a ÷ b', 'tan A = a ÷ b'], ['m1_cot', 'cot A = b ÷ a', 'cot A = b ÷ a'],
    ['m1_d1', 'c · sin A = a', 'c · sin A = a'], ['m1_d2', 'b · tan A = a', 'b · tan A = a'], ['m1_d3', 'sin A ÷ cos A = tan A', 'sin A ÷ cos A = tan A'], ['m1_d4', 'sin²A + cos²A', 'sin²A + cos²A']
  ].concat(['m2a_', 'm2b_'].reduce((acc, p) => acc.concat([
    S1(p + 'A', '∠A', 'd'), S1(p + 'B', '∠B', 'd'), S1(p + 'a', 'a', 'u'), S1(p + 'b', 'b', 'u'), S1(p + 'c', 'c', 'u'),
    ['' + p + 'rb', 'b ÷ a', 'b ÷ a'], ['' + p + 'rc', 'c ÷ a', 'c ÷ a'], [p + 'ratio', 'a : b : c', 'a : b : c'],
    [p + 'sin', 'sin A', 'sin A'], [p + 'cos', 'cos A', 'cos A'], [p + 'tan', 'tan A', 'tan A']
  ]), []), [
    ['m3_ang', 'មុំ θ', 'Angle θ', 'd'], ['m3_sin', 'sin θ', 'sin θ'], ['m3_cos', 'cos θ', 'cos θ'], ['m3_tan', 'tan θ', 'tan θ'], ['m3_cot', 'cot θ', 'cot θ'],
    ['m3_eq', 'sin²θ + cos²θ', 'sin²θ + cos²θ'], ['m3_rel', 'ទំនាក់ទំនងមុំបំពេញ/បន្ថែម', 'Complementary / supplementary link']
  ]);

  /* =====================================================================
     ភាសាខ្មែរ
     ===================================================================== */
  const KM_HINT_3D = 'អូសស្លាយឌើរ ហើយអូសរូបបង្វិលដើម្បីសង្កេត (ជួរតម្លៃប្តូរតាមរបៀបដែលបានជ្រើស)';
  const KM_HINT_2D = 'ចាប់ទាញចំណុចពណ៌លើរូប ហើយមើលតម្លៃខាងក្រោមប្រែប្រួលភ្លាមៗ (ជួរតម្លៃប្តូរតាមរបៀបដែលបានជ្រើស)';
  GeoLab.extendI18n('km', {
    figAria: { 'trig-ratios': 'ផលធៀបត្រីកោណមាត្រ៖ ត្រីកោណកែង ត្រីកោណពិសេស និងតារាងមុំពិសេស' },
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
        modes: ['១. ផលធៀបក្នុងត្រីកោណកែង', '២. ត្រីកោណពិសេស', '៣. តារាងមុំពិសេស'],
        sub: ['30°-60°-90° (កន្លះសម័ង្ស)', '45°-45°-90° (កែងសមបាត)']
      }
    },
    quiz: {
      'solids-g9': { q: 'សូលីតពីរដូចគ្នាមានផលធៀបជ្រុង k = 2។ តើមាឌសូលីតធំជាងមាឌសូលីតតូចប៉ុន្មានដង?', options: ['4 ដង', '8 ដង', '2 ដង'], answer: 1, explain: 'ផលធៀបមាឌ = k³ = 2³ = 8 (ឯផលធៀបក្រឡាផ្ទៃ = k² = 4)។' },
      'trig-ratios': { q: 'ក្នុងត្រីកោណ ABC កែងត្រង់ C មាន AC = 4, BC = 3, AB = 5។ តើ tan A ស្មើប៉ុន្មាន?', options: ['4/3', '3/5', '3/4'], answer: 2, explain: 'tan A = ជ្រុងឈម ÷ ជ្រុងជាប់ = BC ÷ AC = 3/4។' }
    }
  });

  GeoLab.registerLesson({
    id: 'solids-g9', section: '3d', category: 'pyramid', grade: { from: 9, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ១ (បាតការ៉េ) កំណត់ c = 6 និង h = 4 ហើយអាន S_T = 96 និង V = 48' }, test: (r) => r.mode === 1 && r.base === 'square' && r.c === 6 && r.h === 4 },
      { text: { km: 'ក្នុងរបៀប ៤ កំណត់ផលធៀបជ្រុង k = 2.0 ហើយអានផលធៀបក្រឡាផ្ទៃ 4 និងផលធៀបមាឌ 8' }, test: (r) => r.mode === 4 && Math.abs(r.k - 2) < 1e-9 }
    ],
    live: { km: { heading: 'តម្លៃប្រែប្រួលតាមស្លាយឌើរ', hint: KM_HINT_3D, rows: rowsOf(SPEC_G, 'km') } },
    text: {
      km: {
        title: 'សូលីត និងផលធៀបដំណូច (មេរៀនទី ១៨)',
        intro: 'មេរៀននេះសិក្សាពីរ៉ាមីតនិយ័ត កោណ និងស្វ៊ែរ ព្រមទាំងសូលីតដូចគ្នា។ ជ្រើសរបៀបនីមួយៗ អូសស្លាយឌើរ ហើយអូសរូបបង្វិលមើលក្នុង 3D ដើម្បីផ្ទៀងផ្ទាត់ក្រឡាផ្ទៃ និងមាឌ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១៖ ជ្រើសបាតការ៉េ ឬបាតត្រីកោណសម័ង្ស ទាញ c និង h ហើយមើលអាប៉ូតែម a ក្រឡាផ្ទៃខាង S_L = ½pa ក្រឡាផ្ទៃសរុប S_T និងមាឌ V = ⅓S_B·h។',
          'របៀប ២៖ ទាញ R និង h នៃកោណ ហើយមើលជនេត្រ a = √(R² + h²), S_L = πRa, S_T = πR(a + R) និង V = ⅓πR²h។',
          'របៀប ៣៖ ទាញកាំ R នៃស្វ៊ែរ ហើយមើល S = 4πR² និង V = (4/3)πR³។',
          'របៀប ៤៖ ទាញផលធៀបជ្រុង k ហើយផ្ទៀងផ្ទាត់ S₂ ÷ S₁ = k², V₂ ÷ V₁ = k³ និងម៉ាស m = μV (សូលីតទាំងពីរធ្វើពីសារធាតុដូចគ្នា)។ ក្នុងរបៀបរង «រូប 2D ដូចគ្នា» ផ្ទៀងផ្ទាត់ក្រឡាផ្ទៃចតុកោណកែងដូចគ្នា S₂ ÷ S₁ = k² ដោយឡែក។',
          'ចុចប៊ូតុង «ពន្លារូប (2D Net)» ក្នុងរបៀប ១ និង ២ ដើម្បីមើលរូបពន្លា និងសម្រាយ S_L = 4 × ½ × c × a = ½pa (ពីរ៉ាមីត) ឬ S_L = πRa (កោណ)។'
        ],
        property: 'លក្ខណៈ៖ សូលីតដូចគ្នាដែលមានផលធៀបជ្រុង k មានផលធៀបក្រឡាផ្ទៃ k² និងផលធៀបមាឌ k³។',
        facts: [
          ['ពីរ៉ាមីតនិយ័ត', 'S_L = ½ × p × a · S_T = S_L + S_B · V = ⅓ × S_B × h'],
          ['អាប៉ូតែមពីរ៉ាមីត', 'a = √(h² + r²) (r ជាអាប៉ូតែមនៃបាត)'],
          ['កោណ', 'a = √(R² + h²) · S_L = πRa · S_T = πR(a + R) · V = ⅓πR²h'],
          ['ស្វ៊ែរ', 'S = 4πR² · V = (4/3)πR³'],
          ['សូលីតដូចគ្នា (ផលធៀប k)', 'S₂ ÷ S₁ = k² · V₂ ÷ V₁ = k³'],
          ['ម៉ាសមាឌ', 'μ = m ÷ V ⇒ m = μ × V'],
          ['រូបពន្លាពីរ៉ាមីត', 'S_L = n × ½ × c × a = ½ × p × a (n = 4 ឬ 3)'],
          ['រូបពន្លាកោណ', 'ចម្រៀកថាសកាំ a ធ្នូ 2πR ⇒ S_L = ½ × a × 2πR = πRa · θ = 360° × R ÷ a'],
          ['រូប 2D ដូចគ្នា', 'a₂ ÷ a₁ = b₂ ÷ b₁ = k ⇒ S₂ ÷ S₁ = k²']
        ],
        summary: [
          'ពីរ៉ាមីតបាតការ៉េ c = 6, h = 4៖ a = 5, S_L = ½ × 24 × 5 = 60, S_T = 96, V = 48។',
          'កោណ R = 3, h = 4៖ a = 5, S_L = 15π, S_T = 24π, V = 12π។',
          'ស្វ៊ែរ R = 3៖ S = 36π, V = 36π។',
          'បើ k = 2៖ ក្រឡាផ្ទៃធំជាង ៤ ដង មាឌធំជាង ៨ ដង ហើយម៉ាសធំជាង ៨ ដង (សារធាតុដូចគ្នា)។',
          'ចតុកោណកែង 3 × 2 ដូចគ្នា k = 1.5៖ 4.5 × 3 = 13.5 ហើយ 13.5 ÷ 6 = 2.25 = k²។',
          'កោណ R = 3, a = 5៖ θ = 360° × 3 ÷ 5 = 216° ហើយ S_L = ½ × 5 × 6π = 15π។'
        ],
        realLife: 'ដំបូលពីរ៉ាមីត ផ្លែស្វាយក្រៀម (កោណ) និងបាល់ ប្រើរូបមន្តក្រឡាផ្ទៃ និងមាឌនេះ។ គំរូអគារតូចមានមាឌ k³ ធៀបនឹងអគារពិត ដូច្នេះម៉ាសក៏ប្តូរតាម k³ ដែរ។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'trig-ratios', section: '2d', category: 'triangles', grade: { from: 9, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ១ ទាញ A ឬ B ឱ្យ a = b ហើយសង្កេត ∠A = 45°, sin A = cos A និង tan A = 1' }, test: (r) => r.mode === 1 && Math.abs(r.A - 45) < 0.01 },
      { text: { km: 'ក្នុងរបៀប ៣ ជ្រើសមុំ 120° ហើយអាន sin = √3/2 និង cos = −1/2' }, test: (r) => r.mode === 3 && r.deg === 120 }
    ],
    live: { km: { heading: 'តម្លៃប្រែប្រួលតាមការទាញ', hint: KM_HINT_2D, rows: rowsOf(SPEC_H, 'km') } },
    text: {
      km: {
        title: 'ផលធៀបត្រីកោណមាត្រ (មេរៀនទី ១៩)',
        intro: 'ក្នុងត្រីកោណកែង ផលធៀបនៃជ្រុងពីរអាស្រ័យតែនឹងមុំស្រួចប៉ុណ្ណោះ។ ផលធៀបទាំងនោះគឺ sin, cos, tan និង cot ដែលជួយរកជ្រុង ឬមុំដែលមិនស្គាល់។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១៖ ទាញ A (កែប b) និង B (កែប a) ហើយមើល sin A, cos A, tan A, cot A ព្រមទាំងរូបមន្តទាញ a = c·sin A = b·tan A និង tan A = sin A ÷ cos A។',
          'របៀប ២៖ ជ្រើសត្រីកោណកន្លះសម័ង្ស (1 : √3 : 2) ឬត្រីកោណកែងសមបាត (1 : 1 : √2) ហើយទាញ B ដើម្បីប្តូរទំហំ ផលធៀបនៅថេរជានិច្ច។',
          'របៀប ៣៖ ចុចជ្រើសមុំ 30°, 45°, 60°, 90°, 120° ឬ 180° (លើរង្វង់ ឬលើតារាង) ដើម្បី highlight ជួរឈរ និងមើលតម្លៃ ដែល — មានន័យថាមិនមានតម្លៃ។'
        ],
        property: 'លក្ខណៈ៖ ក្នុងត្រីកោណកែង sin A = ឈម ÷ អ៊ីប៉ូតេនុស, cos A = ជាប់ ÷ អ៊ីប៉ូតេនុស, tan A = ឈម ÷ ជាប់, cot A = ជាប់ ÷ ឈម ហើយ sin²A + cos²A = 1។',
        facts: [
          ['sin A', 'a ÷ c (ឈម ÷ អ៊ីប៉ូតេនុស)'],
          ['cos A', 'b ÷ c (ជាប់ ÷ អ៊ីប៉ូតេនុស)'],
          ['tan A · cot A', 'a ÷ b · b ÷ a ⇒ tan A = sin A ÷ cos A, tan A × cot A = 1'],
          ['រូបមន្តទាញ', 'a = c·sin A = b·tan A · b = c·cos A'],
          ['ត្រីកោណ 30°-60°-90°', 'ជ្រុង 1 : √3 : 2'],
          ['ត្រីកោណ 45°-45°-90°', 'ជ្រុង 1 : 1 : √2'],
          ['តម្លៃមុំពិសេស', '30°: ½, √3/2, √3/3, √3 · 45°: √2/2, √2/2, 1, 1 · 60°: √3/2, ½, √3, √3/3'],
          ['90° · 120° · 180°', '90°: 1, 0, —, 0 · 120°: √3/2, −½, −√3, −√3/3 · 180°: 0, −1, 0, —']
        ],
        summary: [
          'a = 4, b = 3, c = 5៖ sin A = 4/5, cos A = 3/5, tan A = 4/3, cot A = 3/4។',
          'ត្រីកោណ 30°-60°-90° មានជ្រុងខ្លីបំផុត 3៖ ជ្រុងទាំងបីគឺ 3, 3√3, 6។',
          'ត្រីកោណកែងសមបាតមានជ្រុងកែង 5៖ អ៊ីប៉ូតេនុស = 5√2។',
          'sin 120° = sin 60° = √3/2 ហើយ cos 120° = −cos 60° = −½។'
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
    figAria: { 'trig-ratios': 'Trigonometric ratios: a right-angled triangle, special triangles and a table of special angles' },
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
        modes: ['1. Ratios in a right-angled triangle', '2. Special triangles', '3. Table of special angles'],
        sub: ['30°-60°-90° (half equilateral)', '45°-45°-90° (isosceles right-angled)']
      }
    },
    quiz: {
      'solids-g9': { q: 'Two similar solids have scale factor k = 2. How many times larger is the volume of the bigger solid?', options: ['4 times', '8 times', '2 times'], answer: 1, explain: 'Volume ratio = k³ = 2³ = 8 (the area ratio is k² = 4).' },
      'trig-ratios': { q: 'In triangle ABC, right-angled at C, AC = 4, BC = 3 and AB = 5. What is tan A?', options: ['4/3', '3/5', '3/4'], answer: 2, explain: 'tan A = opposite ÷ adjacent = BC ÷ AC = 3/4.' }
    }
  });

  GeoLab.extendLesson('en', 'solids-g9', {
    challenges: [
      'In mode 1 (square base) set c = 6 and h = 4 and read S_T = 96 and V = 48',
      'In mode 4 set the scale factor k = 2.0 and read the area ratio 4 and the volume ratio 8'
    ],
    live: { heading: 'Values change as you move the sliders', hint: EN_HINT_3D, rows: rowsOf(SPEC_G, 'en') },
    text: {
      title: 'Solids and scale factor (Lesson 18)',
      intro: 'This lesson studies the regular pyramid, the cone and the sphere, and similar solids. Choose each mode, move the sliders and rotate the 3D figure to check the surface areas and volumes.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1: choose a square or an equilateral-triangle base, move c and h and read the apothem a, the lateral area S_L = ½pa, the total area S_T and the volume V = ⅓S_B·h.',
        'Mode 2: move R and h of the cone and read the slant height a = √(R² + h²), S_L = πRa, S_T = πR(a + R) and V = ⅓πR²h.',
        'Mode 3: move the radius R of the sphere and read S = 4πR² and V = (4/3)πR³.',
        'Mode 4: move the scale factor k and check S₂ ÷ S₁ = k², V₂ ÷ V₁ = k³ and the mass m = μV (both solids are made of the same material). In the sub-mode “Similar 2D shapes” check S₂ ÷ S₁ = k² for similar rectangles on its own.',
        'Press “Unfold (2D net)” in modes 1 and 2 to see the net and the proof S_L = 4 × ½ × c × a = ½pa (pyramid) or S_L = πRa (cone).'
      ],
      property: 'Property: similar solids with scale factor k have area ratio k² and volume ratio k³.',
      facts: [
        ['Regular pyramid', 'S_L = ½ × p × a · S_T = S_L + S_B · V = ⅓ × S_B × h'],
        ['Pyramid apothem', 'a = √(h² + r²) (r is the apothem of the base)'],
        ['Cone', 'a = √(R² + h²) · S_L = πRa · S_T = πR(a + R) · V = ⅓πR²h'],
        ['Sphere', 'S = 4πR² · V = (4/3)πR³'],
        ['Similar solids (scale factor k)', 'S₂ ÷ S₁ = k² · V₂ ÷ V₁ = k³'],
        ['Density', 'μ = m ÷ V ⇒ m = μ × V'],
        ['Net of a pyramid', 'S_L = n × ½ × c × a = ½ × p × a (n = 4 or 3)'],
        ['Net of a cone', 'a sector of radius a with arc 2πR ⇒ S_L = ½ × a × 2πR = πRa · θ = 360° × R ÷ a'],
        ['Similar 2D shapes', 'a₂ ÷ a₁ = b₂ ÷ b₁ = k ⇒ S₂ ÷ S₁ = k²']
      ],
      summary: [
        'Square pyramid c = 6, h = 4: a = 5, S_L = ½ × 24 × 5 = 60, S_T = 96, V = 48.',
        'Cone R = 3, h = 4: a = 5, S_L = 15π, S_T = 24π, V = 12π.',
        'Sphere R = 3: S = 36π, V = 36π.',
        'If k = 2: the area is 4 times larger, the volume 8 times larger and the mass 8 times larger (same material).',
        'Similar 3 × 2 rectangles with k = 1.5: 4.5 × 3 = 13.5 and 13.5 ÷ 6 = 2.25 = k².',
        'Cone R = 3, a = 5: θ = 360° × 3 ÷ 5 = 216° and S_L = ½ × 5 × 6π = 15π.'
      ],
      realLife: 'Pyramid roofs, ice-cream cones and balls all use these formulas. A scale model of a building has volume k³ compared with the real one, so its mass changes with k³ too.'
    }
  });

  GeoLab.extendLesson('en', 'trig-ratios', {
    challenges: [
      'In mode 1 drag A or B so that a = b and observe ∠A = 45°, sin A = cos A and tan A = 1',
      'In mode 3 select the angle 120° and read sin = √3/2 and cos = −1/2'
    ],
    live: { heading: 'Values change as you drag', hint: EN_HINT_2D, rows: rowsOf(SPEC_H, 'en') },
    text: {
      title: 'Trigonometric ratios (Lesson 19)',
      intro: 'In a right-angled triangle the ratio of two sides depends only on the acute angle. These ratios are sin, cos, tan and cot, and they help us find unknown sides or angles.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1: drag A (changes b) and B (changes a) and read sin A, cos A, tan A, cot A and the derived formulas a = c·sin A = b·tan A and tan A = sin A ÷ cos A.',
        'Mode 2: choose the half-equilateral triangle (1 : √3 : 2) or the isosceles right-angled triangle (1 : 1 : √2) and drag B to change the size: the ratios never change.',
        'Mode 3: select 30°, 45°, 60°, 90°, 120° or 180° (on the circle or in the table) to highlight its column and read the values; — means undefined.'
      ],
      property: 'Property: in a right-angled triangle sin A = opposite ÷ hypotenuse, cos A = adjacent ÷ hypotenuse, tan A = opposite ÷ adjacent, cot A = adjacent ÷ opposite, and sin²A + cos²A = 1.',
      facts: [
        ['sin A', 'a ÷ c (opposite ÷ hypotenuse)'],
        ['cos A', 'b ÷ c (adjacent ÷ hypotenuse)'],
        ['tan A · cot A', 'a ÷ b · b ÷ a ⇒ tan A = sin A ÷ cos A, tan A × cot A = 1'],
        ['Derived formulas', 'a = c·sin A = b·tan A · b = c·cos A'],
        ['30°-60°-90° triangle', 'sides 1 : √3 : 2'],
        ['45°-45°-90° triangle', 'sides 1 : 1 : √2'],
        ['Special angle values', '30°: ½, √3/2, √3/3, √3 · 45°: √2/2, √2/2, 1, 1 · 60°: √3/2, ½, √3, √3/3'],
        ['90° · 120° · 180°', '90°: 1, 0, —, 0 · 120°: √3/2, −½, −√3, −√3/3 · 180°: 0, −1, 0, —']
      ],
      summary: [
        'a = 4, b = 3, c = 5: sin A = 4/5, cos A = 3/5, tan A = 4/3, cot A = 3/4.',
        'A 30°-60°-90° triangle with shortest side 3 has sides 3, 3√3, 6.',
        'An isosceles right-angled triangle with legs 5 has hypotenuse 5√2.',
        'sin 120° = sin 60° = √3/2 and cos 120° = −cos 60° = −½.'
      ],
      realLife: 'Builders and surveyors use sin, cos and tan to find the height of a building or the pitch of a roof from a measured angle and distance.'
    }
  });
})();
