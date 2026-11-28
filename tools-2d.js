/* ឧបករណ៍សង់ធរណីមាត្រ 2D: ឈាន (Compass) + បន្ទាត់ (Ruler) + ចំណុចប្រសព្វស្វ័យប្រវត្តិ
   - ធរណីមាត្រសុទ្ធ (intersect*, isPerpBisector) ប្រើបានក្នុង Node ផងដែរ
   - Tools2D.createBoard(svg, opts) បន្ថែមរបៀបសង់ផ្ទាល់លើ SVG (Mouse + Touch + Pen)
   - Tools2D.buildToolbar(board, labels) បង្កើតរបារឧបករណ៍
   ត្រូវផ្ទុកមុន construct-2d.js */
(function (global) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const EPS = 1e-9;

  /* ---------- ធរណីមាត្រសុទ្ធ ---------- */
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  /** រង្វង់ពីរ (c1,r1), (c2,r2) → [] / [P] / [P,Q] */
  function intersectCircleCircle(c1, r1, c2, r2) {
    const dx = c2.x - c1.x, dy = c2.y - c1.y, d = Math.hypot(dx, dy);
    if (d < EPS || d > r1 + r2 + 1e-7 || d < Math.abs(r1 - r2) - 1e-7) return [];
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    const mx = c1.x + (a * dx) / d, my = c1.y + (a * dy) / d;
    const ox = (-dy / d) * h, oy = (dx / d) * h;
    return h < 1e-6 ? [{ x: mx, y: my }] : [{ x: mx + ox, y: my + oy }, { x: mx - ox, y: my - oy }];
  }

  /** បន្ទាត់ឆ្លងកាត់ p1,p2 (គ្មានដែនកំណត់) និងរង្វង់ (c,r) */
  function intersectLineCircle(p1, p2, c, r) {
    const len = dist(p1, p2);
    if (len < EPS) return [];
    const ux = (p2.x - p1.x) / len, uy = (p2.y - p1.y) / len;
    const t = (c.x - p1.x) * ux + (c.y - p1.y) * uy;
    const fx = p1.x + t * ux, fy = p1.y + t * uy;
    const dd = Math.hypot(c.x - fx, c.y - fy);
    if (dd > r + 1e-7) return [];
    const h = Math.sqrt(Math.max(0, r * r - dd * dd));
    return h < 1e-6 ? [{ x: fx, y: fy }] : [{ x: fx + ux * h, y: fy + uy * h }, { x: fx - ux * h, y: fy - uy * h }];
  }

  /** បន្ទាត់ពីរ (ឆ្លងកាត់ a1,a2 និង b1,b2) → [] បើស្រប */
  function intersectLineLine(a1, a2, b1, b2) {
    const rx = a2.x - a1.x, ry = a2.y - a1.y, sx = b2.x - b1.x, sy = b2.y - b1.y;
    const den = rx * sy - ry * sx;
    if (Math.abs(den) < EPS * Math.hypot(rx, ry) * Math.hypot(sx, sy) || Math.abs(den) < EPS) return [];
    const t = ((b1.x - a1.x) * sy - (b1.y - a1.y) * sx) / den;
    return [{ x: a1.x + t * rx, y: a1.y + t * ry }];
  }

  /** ចំណុចប្រសព្វរបស់វត្ថុពីរ: {type:'circle',c,r} | {type:'line',p1,p2} */
  function intersectObjects(o1, o2) {
    if (o1.type === 'circle' && o2.type === 'circle') return intersectCircleCircle(o1.c, o1.r, o2.c, o2.r);
    if (o1.type === 'line' && o2.type === 'line') return intersectLineLine(o1.p1, o1.p2, o2.p1, o2.p2);
    const ln = o1.type === 'line' ? o1 : o2, ci = o1.type === 'circle' ? o1 : o2;
    return intersectLineCircle(ln.p1, ln.p2, ci.c, ci.r);
  }

  /** ពិនិត្យថាបន្ទាត់ជាមេដ្យាទ័រនៃអង្កត់ AB (កែង ក្នុងកម្រិត angleTol° និងកាត់ M ក្នុងកម្រិត distTol) */
  function isPerpBisector(line, A, B, tol) {
    const o = Object.assign({ angleTol: 3, distTol: 6 }, tol);
    const ll = dist(line.p1, line.p2), ab = dist(A, B);
    if (ll < EPS || ab < EPS) return { ok: false, angleDev: NaN, dist: NaN };
    const lx = (line.p2.x - line.p1.x) / ll, ly = (line.p2.y - line.p1.y) / ll;
    const ax = (B.x - A.x) / ab, ay = (B.y - A.y) / ab;
    const angleDev = Math.asin(Math.min(1, Math.abs(lx * ax + ly * ay))) * 180 / Math.PI;   // 0 = កែងពិត
    const M = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
    const d = Math.abs((M.x - line.p1.x) * ly - (M.y - line.p1.y) * lx);
    return { ok: angleDev <= o.angleTol && d <= o.distTol, angleDev, dist: d };
  }

  /** ផ្ចិតរង្វង់ចារឹកក្រៅត្រីកោណ ABC (null បើ A, B, C ស្ទើររាបត្រង់) */
  function circumcenter(A, B, C) {
    const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    if (Math.abs(d) < 1e-6) return null;
    const a2 = A.x * A.x + A.y * A.y, b2 = B.x * B.x + B.y * B.y, c2 = C.x * C.x + C.y * C.y;
    return {
      x: (a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2 * (A.y - B.y)) / d,
      y: (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / d
    };
  }

  /** ពិនិត្យថាបន្ទាត់ជាកន្លះបន្ទាត់ពុះមុំ AOB (ឆ្លងកាត់ O ក្នុងកម្រិត distTol និងទិសលម្អៀង ≤ angleTol° ពីកន្លះបន្ទាត់ពិត) */
  function isAngleBisector(line, O, A, B, tol) {
    const o = Object.assign({ angleTol: 3, distTol: 6 }, tol);
    const ll = dist(line.p1, line.p2), oa = dist(O, A), ob = dist(O, B);
    if (ll < EPS || oa < EPS || ob < EPS) return { ok: false, angleDev: NaN, dist: NaN, angA: NaN, angB: NaN };
    const lx = (line.p2.x - line.p1.x) / ll, ly = (line.p2.y - line.p1.y) / ll;
    const ax = (A.x - O.x) / oa, ay = (A.y - O.y) / oa, bx = (B.x - O.x) / ob, by = (B.y - O.y) / ob;
    let wx = ax + bx, wy = ay + by;
    const wl = Math.hypot(wx, wy);
    if (wl < 1e-6) return { ok: false, angleDev: NaN, dist: NaN, angA: NaN, angB: NaN };   // មុំរាប 180°
    wx /= wl; wy /= wl;
    const angleDev = Math.asin(Math.min(1, Math.abs(lx * wy - ly * wx))) * 180 / Math.PI;  // 0 = ត្រូវនឹងកន្លះបន្ទាត់ពិត
    const d = Math.abs((O.x - line.p1.x) * ly - (O.y - line.p1.y) * lx);
    const acute = (ux, uy) => Math.acos(Math.min(1, Math.abs(lx * ux + ly * uy))) * 180 / Math.PI;
    return { ok: angleDev <= o.angleTol && d <= o.distTol, angleDev, dist: d, angA: acute(ax, ay), angB: acute(bx, by) };
  }

  /** ពិនិត្យថារង្វង់ជារង្វង់ចារឹកក្រៅត្រីកោណ ABC: ផ្ចិតជិតផ្ចិតពិត ហើយកាំស្មើចម្ងាយដល់ A, B, C */
  function isCircumcircle(circle, A, B, C, tol) {
    const o = Object.assign({ centerTol: 8, radiusTol: 8 }, tol);
    const O = circumcenter(A, B, C);
    if (!O) return { ok: false, centerDev: NaN, radiusDev: NaN };
    const centerDev = dist(circle.c, O);
    const radiusDev = Math.max(Math.abs(circle.r - dist(circle.c, A)), Math.abs(circle.r - dist(circle.c, B)), Math.abs(circle.r - dist(circle.c, C)));
    return { ok: centerDev <= o.centerTol && radiusDev <= o.radiusTol, centerDev, radiusDev };
  }

  /** ដឺក្រេ → ចន្លោះ (-180, 180] */
  const norm180 = (a) => { let r = ((a % 360) + 360) % 360; if (r > 180) r -= 360; return r; };

  /** snap មុំ phi ទៅមុំជិតបំផុតក្នុង cands (ក្នុងកម្រិត tol°) ។ ត្រឡប់ {angle, snapped} */
  function snapAngle(phi, cands, tol) {
    let best = null, bd = tol + 1e-9;
    cands.forEach((c) => { const diff = norm180(c - phi); if (Math.abs(diff) <= bd) { bd = Math.abs(diff); best = phi + diff; } });
    return best == null ? { angle: phi, snapped: false } : { angle: best, snapped: true };
  }

  /** ទិសបន្ទាត់ (ដឺក្រេ ក្នុងស៊ុម y-ចុះក្រោម) */
  const lineAngle = (l) => Math.atan2(l.p2.y - l.p1.y, l.p2.x - l.p1.x) * 180 / Math.PI;

  /** ចំណុចកំពូលនៃបន្ទាត់កែង (ត្រីកោណកែង): R (មុំកែង), E1 (ចុងជ្រុងទី ១ តាមទិស rot), E2 (ចុងជ្រុងទី ២ កែងនឹងទី ១) */
  function squarePoints(st) {
    const t = st.rot * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
    return {
      R: { x: st.x, y: st.y },
      E1: { x: st.x + st.a * c, y: st.y + st.a * s },
      E2: { x: st.x + st.b * s, y: st.y - st.b * c },
      dir1: { x: c, y: s }, dir2: { x: s, y: -c }
    };
  }

  /** ចំណុចលើគែមរ៉ាប់ព័រទ័រត្រង់មុំ deg (0° = ចុងស្តាំនៃជើង) */
  function protractorPoint(st, deg, r) {
    const t = st.rot * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), a = deg * Math.PI / 180, rr = r == null ? st.r : r;
    const lx = rr * Math.cos(a), ly = -rr * Math.sin(a);
    return { x: st.x + lx * c - ly * s, y: st.y + lx * s + ly * c };
  }

  /* ---------- Board (DOM) ---------- */
  function el(name, attrs, parent) {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  /**
   * opts: { W, H, points: [{x,y}], snap = 14, minDrag = 6, mode = 'compass',
   *         guides: [{p1,p2,ray?}] — បន្ទាត់/កាំរស្មីថេរ (មិនអាចលុប) ដែលរួមចូលក្នុងការរកចំណុចប្រសព្វ }
   * ត្រឡប់ API: setMode, getMode, undo, clear, objects, snapPoints, onChange, destroy, overlay
   */
  function createBoard(svg, opts) {
    const W = opts.W, H = opts.H, SNAP = opts.snap || 14, MIN_DRAG = opts.minDrag || 6;
    const base = (opts.points || []).map((p) => ({ x: p.x, y: p.y }));
    const guides = (opts.guides || []).map((g) => ({ type: 'line', p1: { x: g.p1.x, y: g.p1.y }, p2: { x: g.p2.x, y: g.p2.y }, ray: !!g.ray }));
    let objects = [], inter = [], mode = opts.mode || 'compass', drag = null;
    const listeners = [];

    svg.style.touchAction = 'none';
    const gObj = el('g', {}, svg);
    const overlay = el('g', {}, svg);                         // សម្រាប់មេរៀនគូរបន្ថែម (សញ្ញាកែង ។ល។)
    const gPrev = el('g', { 'pointer-events': 'none' }, svg);
    const gPts = el('g', { 'pointer-events': 'none' }, svg);
    const gTools = el('g', { class: 'tool-overlays' }, svg);          // បន្ទាត់កែង + រ៉ាប់ព័រទ័រ (ថ្លា)
    const snapRing = el('circle', { r: 9, fill: 'none', stroke: '#2563eb', 'stroke-width': 2, display: 'none', 'pointer-events': 'none' }, svg);

    const snapPoints = () => base.concat(inter);

    const onRay = (o, p) => !o.ray || (p.x - o.p1.x) * (o.p2.x - o.p1.x) + (p.y - o.p1.y) * (o.p2.y - o.p1.y) >= -1e-6;
    function recompute() {                                    // ចំណុចប្រសព្វស្វ័យប្រវត្តិ (រួមទាំង guides)
      const found = [], all = guides.concat(objects), G = guides.length;
      for (let i = 0; i < all.length; i++) {
        for (let j = i + 1; j < all.length; j++) {
          if (j < G) continue;                                // guide ជាមួយ guide មិនគណនា
          intersectObjects(all[i], all[j]).forEach((p) => {
            if (!onRay(all[i], p) || !onRay(all[j], p)) return;
            if (p.x < -1 || p.x > W + 1 || p.y < -1 || p.y > H + 1) return;
            if (base.concat(found).some((q) => dist(p, q) < 0.5)) return;
            found.push(p);
          });
        }
      }
      inter = found;
    }

    function render() {
      gObj.innerHTML = ''; gPts.innerHTML = '';
      objects.forEach((o) => {
        if (o.type === 'circle') el('circle', { cx: o.c.x, cy: o.c.y, r: o.r, fill: 'none', stroke: '#f59e0b', 'stroke-width': 1.8 }, gObj);
        else {
          const len = dist(o.p1, o.p2), ux = (o.p2.x - o.p1.x) / len, uy = (o.p2.y - o.p1.y) / len, L = 1000;
          el('line', { x1: o.p1.x - ux * L, y1: o.p1.y - uy * L, x2: o.p1.x + ux * L, y2: o.p1.y + uy * L, stroke: '#dc2626', 'stroke-width': 2 }, gObj);
        }
      });
      inter.forEach((p) => el('circle', { cx: p.x, cy: p.y, r: 3.5, fill: '#f59e0b', stroke: '#fff', 'stroke-width': 1, 'data-kind': 'intersection' }, gPts));
      base.forEach((p) => el('circle', { cx: p.x, cy: p.y, r: 4, fill: '#1f2937', 'data-kind': 'base' }, gPts));
    }

    function changed() {
      recompute(); render();
      listeners.forEach((fn) => fn(api));
    }

    const same = (a, b) => a.type === b.type && (a.type === 'circle'
      ? dist(a.c, b.c) < 0.5 && Math.abs(a.r - b.r) < 0.5
      : (intersectLineLine(a.p1, a.p2, b.p1, b.p2).length === 0 && Math.abs((b.p1.x - a.p1.x) * (a.p2.y - a.p1.y) - (b.p1.y - a.p1.y) * (a.p2.x - a.p1.x)) / dist(a.p1, a.p2) < 0.5));

    function commit(o) {
      if (objects.some((x) => same(x, o))) return false;
      objects.push(o); changed(); return true;
    }

    function toSvg(e) {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      return { x: Math.min(W, Math.max(0, p.x)), y: Math.min(H, Math.max(0, p.y)) };
    }
    function snapTo(p) {
      let best = null, bd = SNAP;
      snapPoints().forEach((q) => { const d = dist(p, q); if (d <= bd) { bd = d; best = q; } });
      return best ? { x: best.x, y: best.y, snapped: true } : { x: p.x, y: p.y, snapped: false };
    }
    function showRing(s) {
      snapRing.setAttribute('display', s.snapped ? '' : 'none');
      if (s.snapped) { snapRing.setAttribute('cx', s.x); snapRing.setAttribute('cy', s.y); }
    }

    /* ធរណីមាត្រដែកឈាន: ជើងដែកស្រួចនៅ a, ជើងខ្មៅដៃនៅ b, ក្បាលតភ្ជាប់ H ជាកំពូលត្រីកោណសមបាត */
    function compassGeom(a, b) {
      const r = dist(a, b);
      const leg = Math.max(90, r * 0.6);                      // ប្រវែងជើង > r/2 ដើម្បី h > 0 ជានិច្ច
      const h = Math.sqrt(leg * leg - (r * r) / 4);
      let nx = r > 1e-6 ? (b.y - a.y) / r : 0, ny = r > 1e-6 ? -(b.x - a.x) / r : -1;
      if (ny > 0) { nx = -nx; ny = -ny; }                     // ក្បាលនៅខាងលើជានិច្ច
      const H = { x: (a.x + b.x) / 2 + nx * h, y: (a.y + b.y) / 2 + ny * h };
      const tip = (from, len) => {
        const d = dist(from, H) || 1;
        return { x: from.x + (H.x - from.x) / d * len, y: from.y + (H.y - from.y) / d * len };
      };
      return { H, ns: tip(a, 14), ps: tip(b, 14) };
    }
    const setA = (node, attrs) => { for (const k in attrs) node.setAttribute(k, attrs[k]); };
    function drawVisualCompass(a, b) {
      const g = el('g', { class: 'visual-compass', 'pointer-events': 'none' }, gPrev);
      const q = compassGeom(a, b);
      el('line', { x1: a.x, y1: a.y, x2: q.H.x, y2: q.H.y, stroke: '#6b7280', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
      el('line', { x1: b.x, y1: b.y, x2: q.H.x, y2: q.H.y, stroke: '#6b7280', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
      el('line', { x1: a.x, y1: a.y, x2: q.ns.x, y2: q.ns.y, stroke: '#111827', 'stroke-width': 2, 'stroke-linecap': 'round', 'data-part': 'needle' }, g);
      el('line', { x1: b.x, y1: b.y, x2: q.ps.x, y2: q.ps.y, stroke: '#2563eb', 'stroke-width': 4, 'stroke-linecap': 'round', 'data-part': 'pencil' }, g);
      el('circle', { cx: q.H.x, cy: q.H.y, r: 6, fill: '#374151', stroke: '#fff', 'stroke-width': 1.5, 'data-part': 'hinge' }, g);
    }

    function drawPreview(a, b) {
      gPrev.innerHTML = '';
      if (mode === 'compass') {
        const r = dist(a, b);
        el('circle', { cx: a.x, cy: a.y, r, fill: 'none', stroke: '#f59e0b', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, gPrev);
        el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: '#f59e0b', 'stroke-width': 1.2 }, gPrev);
        drawVisualCompass(a, b);
      } else if (dist(a, b) > 0.5) {
        const len = dist(a, b), ux = (b.x - a.x) / len, uy = (b.y - a.y) / len, L = 1000;
        el('line', { x1: a.x - ux * L, y1: a.y - uy * L, x2: a.x + ux * L, y2: a.y + uy * L, stroke: '#dc2626', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, gPrev);
      }
    }

    let floatingActive = () => false;                         // កំណត់ខាងក្រោយ (ឈាន/បន្ទាត់អណ្តែត)
    function onDown(e) {
      if (e.button != null && e.button > 0) return;           // ប៊ូតុងខាងឆ្វេង/touch/pen តែប៉ុណ្ណោះ
      if (floatingActive()) return;                           // ឈាន/បន្ទាត់អណ្តែតបើក: ប្រើ handles ជំនួសការអូសលើផ្ទាំង
      if (e.preventDefault) e.preventDefault();
      const s = snapTo(toSvg(e));
      drag = { a: s, id: e.pointerId };
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      showRing(s); drawPreview(s, s);
    }
    function onMove(e) {
      if (!drag) { showRing(snapTo(toSvg(e))); return; }
      const s = snapTo(toSvg(e));
      drag.b = s; showRing(s); drawPreview(drag.a, s);
    }
    function endDrag() { drag = null; gPrev.innerHTML = ''; snapRing.setAttribute('display', 'none'); }
    function onUp(e) {
      if (!drag) return;
      const a = drag.a, b = snapTo(toSvg(e));
      endDrag();
      if (dist(a, b) < MIN_DRAG) return;                      // ចុចខ្លីពេក មិនគូស
      if (mode === 'compass') commit({ type: 'circle', c: { x: a.x, y: a.y }, r: dist(a, b) });
      else commit({ type: 'line', p1: { x: a.x, y: a.y }, p2: { x: b.x, y: b.y } });
    }

    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', endDrag);
    svg.addEventListener('pointerleave', () => { if (!drag) snapRing.setAttribute('display', 'none'); });
    svg.style.cursor = 'crosshair';

    /* ---------- ឧបករណ៍ overlay: បន្ទាត់កែង (Set Square) + រ៉ាប់ព័រទ័រ (Protractor) ---------- */
    const D = Math.PI / 180;
    const SNAP_ANGLE = 4, SNAP_MOVE = 12;
    const sq = { visible: false, x: 70, y: 255, rot: 0, a: 150, b: 100 };
    const pr = { visible: false, x: 200, y: 215, rot: 0, r: 110 };
    const refLines = () => (opts.refLines || []).concat(objects.filter((o) => o.type === 'line'));

    function trackDrag(e, onMove, onEnd) {
      if (e.button != null && e.button > 0) return;
      e.preventDefault(); e.stopPropagation();
      const t = e.currentTarget;
      try { t.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const mv = (ev) => { ev.stopPropagation(); onMove(toSvg(ev)); };
      const up = (ev) => {
        ev.stopPropagation();
        t.removeEventListener('pointermove', mv); t.removeEventListener('pointerup', up); t.removeEventListener('pointercancel', up);
        if (onEnd) onEnd(toSvg(ev));
      };
      t.addEventListener('pointermove', mv); t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
    }
    const snapPos = (p) => {                                        // ទីតាំង snap ស្រាលទៅចំណុចដែលមាន
      let best = null, bd = SNAP_MOVE;
      snapPoints().forEach((q) => { const d = dist(p, q); if (d <= bd) { bd = d; best = q; } });
      return best ? { x: best.x, y: best.y } : p;
    };
    const clampP = (p) => ({ x: Math.min(W, Math.max(0, p.x)), y: Math.min(H, Math.max(0, p.y)) });
    const hit = (name, attrs, parent) => {                          // ធាតុចាប់ព្រឹត្តិការណ៍ ថ្លា
      const e = el(name, Object.assign({ fill: 'transparent', stroke: 'transparent' }, attrs), parent);
      e.style.touchAction = 'none';
      return e;
    };

    // --- បន្ទាត់កែង ---
    const gSq = el('g', { class: 'tool-square', display: 'none' }, gTools);
    const sqBody = hit('polygon', { points: `0,0 ${sq.a},0 0,${-sq.b}`, fill: 'rgba(16,185,129,.2)', stroke: '#059669', 'stroke-width': 2, 'stroke-linejoin': 'round', cursor: 'move', 'data-part': 'body' }, gSq);
    el('polyline', { points: '16,0 16,-16 0,-16', fill: 'none', stroke: '#059669', 'stroke-width': 1.5, 'pointer-events': 'none' }, gSq);
    for (let i = 25; i < sq.a; i += 25) el('line', { x1: i, y1: 0, x2: i, y2: -5, stroke: '#059669', 'pointer-events': 'none' }, gSq);
    for (let i = 25; i < sq.b; i += 25) el('line', { x1: 0, y1: -i, x2: 5, y2: -i, stroke: '#059669', 'pointer-events': 'none' }, gSq);
    const sqLeg1 = hit('line', { x1: 0, y1: 0, x2: sq.a, y2: 0, 'stroke-width': 14, cursor: 'crosshair', 'data-part': 'leg1' }, gSq);
    const sqLeg2 = hit('line', { x1: 0, y1: 0, x2: 0, y2: -sq.b, 'stroke-width': 14, cursor: 'crosshair', 'data-part': 'leg2' }, gSq);
    const sqRot = hit('circle', { cx: sq.a + 18, cy: 0, r: 10, fill: '#059669', 'fill-opacity': 0.85, stroke: '#fff', 'stroke-width': 2, cursor: 'grab', 'data-part': 'rotate' }, gSq);
    sqRot.setAttribute('aria-label', 'rotate set square');

    function placeSq() {
      gSq.setAttribute('transform', `translate(${sq.x} ${sq.y}) rotate(${sq.rot})`);
      gSq.setAttribute('display', sq.visible ? '' : 'none');
    }
    sqBody.addEventListener('pointerdown', (e) => {
      const off = (() => { const p = toSvg(e); return { x: p.x - sq.x, y: p.y - sq.y }; })();
      trackDrag(e, (p) => { const q = clampP(snapPos({ x: p.x - off.x, y: p.y - off.y })); sq.x = q.x; sq.y = q.y; placeSq(); });
    });
    sqRot.addEventListener('pointerdown', (e) => {
      trackDrag(e, (p) => {
        const phi = Math.atan2(p.y - sq.y, p.x - sq.x) * 180 / Math.PI;
        const cands = [];
        refLines().forEach((l) => { const d0 = lineAngle(l); for (let k = 0; k < 4; k++) cands.push(d0 + 90 * k); });
        sq.rot = snapAngle(phi, cands, SNAP_ANGLE).angle; placeSq();
      });
    });
    function squareLine(which) {                                    // បន្ទាត់តាមគែមជ្រុងទី 1 ឬ 2 (ឆ្លងកាត់ R)
      const g = squarePoints(sq), d = which === 2 ? g.dir2 : g.dir1;
      return { type: 'line', p1: { x: g.R.x, y: g.R.y }, p2: { x: g.R.x + d.x * 100, y: g.R.y + d.y * 100 } };
    }
    [[sqLeg1, 1], [sqLeg2, 2]].forEach(([node, which]) => {
      node.addEventListener('pointerdown', (e) => {
        const start = toSvg(e); let moved = 0;
        trackDrag(e, (p) => {
          moved = Math.max(moved, dist(start, p));
          const l = squareLine(which), len = 1000, d = which === 2 ? squarePoints(sq).dir2 : squarePoints(sq).dir1;
          gPrev.innerHTML = '';
          el('line', { x1: l.p1.x - d.x * len, y1: l.p1.y - d.y * len, x2: l.p1.x + d.x * len, y2: l.p1.y + d.y * len, stroke: '#dc2626', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, gPrev);
        }, () => { gPrev.innerHTML = ''; if (moved >= MIN_DRAG) commit(squareLine(which)); });
      });
    });

    // --- រ៉ាប់ព័រទ័រ ---
    const gPr = el('g', { class: 'tool-protractor', display: 'none' }, gTools);
    const R0 = pr.r;
    el('path', { d: `M ${-R0} 0 A ${R0} ${R0} 0 0 1 ${R0} 0 Z`, fill: 'rgba(37,99,235,.10)', stroke: '#2563eb', 'stroke-width': 1.5, 'pointer-events': 'none' }, gPr);
    for (let a = 0; a <= 180; a += 10) {
      const major = a % 30 === 0, len = major ? 13 : 7;
      const p1 = { x: R0 * Math.cos(a * D), y: -R0 * Math.sin(a * D) }, p2 = { x: (R0 - len) * Math.cos(a * D), y: -(R0 - len) * Math.sin(a * D) };
      el('line', { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, stroke: '#2563eb', 'stroke-width': major ? 1.4 : 1, 'data-tick': a, 'pointer-events': 'none' }, gPr);
      if (major) {
        const q = { x: (R0 - 24) * Math.cos(a * D), y: -(R0 - 24) * Math.sin(a * D) };
        const t = el('text', { x: q.x, y: q.y + 4, 'text-anchor': 'middle', 'font-size': 11, fill: '#1d4ed8', 'pointer-events': 'none', 'data-label': a }, gPr);
        t.textContent = a + '°';
      }
    }
    el('circle', { cx: 0, cy: 0, r: 3, fill: '#2563eb', 'pointer-events': 'none' }, gPr);
    el('line', { x1: -R0, y1: 0, x2: R0, y2: 0, stroke: '#2563eb', 'stroke-width': 1.5, 'pointer-events': 'none' }, gPr);
    // បន្ទាត់ចាប់ទាញ: គែមរង្វង់ និងជើង (ខាងក្នុងទុកឱ្យឈាន/បន្ទាត់ដំណើរការឆ្លងកាត់)
    const prRim = hit('path', { d: `M ${-R0} 0 A ${R0} ${R0} 0 0 1 ${R0} 0 Z`, 'stroke-width': 16, cursor: 'move', 'data-part': 'body' }, gPr);
    prRim.setAttribute('pointer-events', 'stroke');
    const prRot = hit('circle', { cx: R0 + 18, cy: 0, r: 10, fill: '#2563eb', 'fill-opacity': 0.85, stroke: '#fff', 'stroke-width': 2, cursor: 'grab', 'data-part': 'rotate' }, gPr);
    prRot.setAttribute('aria-label', 'rotate protractor');
    function placePr() {
      gPr.setAttribute('transform', `translate(${pr.x} ${pr.y}) rotate(${pr.rot})`);
      gPr.setAttribute('display', pr.visible ? '' : 'none');
    }
    prRim.addEventListener('pointerdown', (e) => {
      const p0 = toSvg(e), off = { x: p0.x - pr.x, y: p0.y - pr.y };
      trackDrag(e, (p) => { const q = clampP(snapPos({ x: p.x - off.x, y: p.y - off.y })); pr.x = q.x; pr.y = q.y; placePr(); });
    });
    prRot.addEventListener('pointerdown', (e) => {
      trackDrag(e, (p) => {
        const phi = Math.atan2(p.y - pr.y, p.x - pr.x) * 180 / Math.PI;
        const cands = [];
        refLines().forEach((l) => { const d0 = lineAngle(l); cands.push(d0, d0 + 180); });   // តម្រឹមជើង 0° តាមបន្ទាត់/កាំ
        snapPoints().forEach((q) => { if (dist(q, pr) > 3) cands.push(Math.atan2(q.y - pr.y, q.x - pr.x) * 180 / Math.PI); });
        pr.rot = snapAngle(phi, cands, SNAP_ANGLE).angle; placePr();
      });
    });

    // --- ឈាន (Compass) អណ្តែត ---
    const cp = { visible: false, a: { x: 130, y: 110 }, b: { x: 230, y: 110 } };
    const gCp = el('g', { class: 'tool-compass', display: 'none' }, gTools);
    const cpLegA = el('line', { stroke: '#6b7280', 'stroke-width': 4, 'stroke-linecap': 'round', 'pointer-events': 'none', 'data-part': 'leg-needle' }, gCp);
    const cpLegB = el('line', { stroke: '#6b7280', 'stroke-width': 4, 'stroke-linecap': 'round', 'pointer-events': 'none', 'data-part': 'leg-pencil' }, gCp);
    const cpNeedle = el('line', { stroke: '#111827', 'stroke-width': 2, 'stroke-linecap': 'round', 'pointer-events': 'none', 'data-part': 'needle' }, gCp);
    const cpPencil = el('line', { stroke: '#2563eb', 'stroke-width': 4, 'stroke-linecap': 'round', 'pointer-events': 'none', 'data-part': 'pencil' }, gCp);
    const cpHinge = el('circle', { r: 6, fill: '#374151', stroke: '#fff', 'stroke-width': 1.5, 'pointer-events': 'none', 'data-part': 'hinge' }, gCp);
    const cpRing = el('circle', { fill: 'none', stroke: '#f59e0b', 'stroke-width': 1.2, 'stroke-dasharray': '5 4', 'pointer-events': 'none', 'data-part': 'radius-ring' }, gCp);
    const cpPivot = hit('circle', { r: 11, fill: '#111827', 'fill-opacity': 0.25, stroke: '#111827', 'stroke-width': 2, cursor: 'grab', 'data-part': 'pivot' }, gCp);
    const cpPen = hit('circle', { r: 11, fill: '#2563eb', 'fill-opacity': 0.3, stroke: '#2563eb', 'stroke-width': 2, cursor: 'grab', 'data-part': 'pencil-handle' }, gCp);
    cpPivot.setAttribute('aria-label', 'compass pivot'); cpPen.setAttribute('aria-label', 'compass pencil');
    function placeCp() {
      gCp.setAttribute('display', cp.visible ? '' : 'none');
      const q = compassGeom(cp.a, cp.b);
      setA(cpLegA, { x1: cp.a.x, y1: cp.a.y, x2: q.H.x, y2: q.H.y });
      setA(cpLegB, { x1: cp.b.x, y1: cp.b.y, x2: q.H.x, y2: q.H.y });
      setA(cpNeedle, { x1: cp.a.x, y1: cp.a.y, x2: q.ns.x, y2: q.ns.y });
      setA(cpPencil, { x1: cp.b.x, y1: cp.b.y, x2: q.ps.x, y2: q.ps.y });
      setA(cpHinge, { cx: q.H.x, cy: q.H.y });
      setA(cpRing, { cx: cp.a.x, cy: cp.a.y, r: dist(cp.a, cp.b) });
      setA(cpPivot, { cx: cp.a.x, cy: cp.a.y }); setA(cpPen, { cx: cp.b.x, cy: cp.b.y });
    }
    cpPivot.addEventListener('pointerdown', (e) => {                // អូសម្ជុល: រក្សាកាំ ផ្លាស់ទីទាំងមូល
      const off = { x: cp.b.x - cp.a.x, y: cp.b.y - cp.a.y };
      trackDrag(e, (p) => {
        const q = clampP(snapPos(p));
        const nb = { x: q.x + off.x, y: q.y + off.y };
        cp.a = q; cp.b = clampP(nb);
        if (cp.b.x !== nb.x || cp.b.y !== nb.y) cp.a = { x: cp.b.x - off.x, y: cp.b.y - off.y };
        placeCp();
      });
    });
    cpPen.addEventListener('pointerdown', (e) => {                  // អូសខ្មៅដៃ: កែកាំ + ទិស
      trackDrag(e, (p) => {
        const q = clampP(snapPos(p));
        if (dist(cp.a, q) >= MIN_DRAG) { cp.b = q; placeCp(); }
      });
    });

    // --- បន្ទាត់ (Ruler) អណ្តែត ---
    const rl = { visible: false, p1: { x: 80, y: 60 }, p2: { x: 280, y: 60 } };
    const gRl = el('g', { class: 'tool-ruler', display: 'none' }, gTools);
    const rlBody = hit('polygon', { fill: 'rgba(245,158,11,.18)', stroke: '#d97706', 'stroke-width': 1.5, 'stroke-linejoin': 'round', cursor: 'move', 'data-part': 'body' }, gRl);
    const rlTicks = el('g', { 'pointer-events': 'none' }, gRl);
    const rlEdge = el('line', { stroke: '#b45309', 'stroke-width': 2, 'pointer-events': 'none', 'data-part': 'edge' }, gRl);
    const rlH1 = hit('circle', { r: 10, fill: '#d97706', 'fill-opacity': 0.85, stroke: '#fff', 'stroke-width': 2, cursor: 'grab', 'data-part': 'end1' }, gRl);
    const rlH2 = hit('circle', { r: 10, fill: '#d97706', 'fill-opacity': 0.85, stroke: '#fff', 'stroke-width': 2, cursor: 'grab', 'data-part': 'end2' }, gRl);
    rlH1.setAttribute('aria-label', 'ruler end 1'); rlH2.setAttribute('aria-label', 'ruler end 2');
    const RW = 30, UNIT = 25;                                       // ទទឹងបន្ទាត់ / 1 ឯកតា = 25
    function placeRl() {
      gRl.setAttribute('display', rl.visible ? '' : 'none');
      const len = Math.max(dist(rl.p1, rl.p2), 1);
      const ang = Math.atan2(rl.p2.y - rl.p1.y, rl.p2.x - rl.p1.x) / D;
      gRl.setAttribute('transform', `translate(${rl.p1.x} ${rl.p1.y}) rotate(${ang})`);
      rlBody.setAttribute('points', `0,0 ${len},0 ${len},${-RW} 0,${-RW}`);
      setA(rlEdge, { x1: 0, y1: 0, x2: len, y2: 0 });
      setA(rlH1, { cx: 0, cy: 0 }); setA(rlH2, { cx: len, cy: 0 });
      rlTicks.innerHTML = '';
      for (let i = 0, n = Math.floor(len / (UNIT / 5)); i <= n; i++) {   // ក្រិតរៀងរាល់ 1/5 ឯកតា
        const x = i * (UNIT / 5), major = i % 5 === 0;
        el('line', { x1: x, y1: 0, x2: x, y2: major ? -10 : -5, stroke: '#b45309', 'stroke-width': major ? 1.3 : 0.9, 'data-tick': i }, rlTicks);
        if (major && i > 0 && x < len - 6) el('text', { x, y: -13, 'text-anchor': 'middle', 'font-size': 9, 'font-style': 'normal', fill: '#92400e', 'data-label': i / 5 }, rlTicks).textContent = String(i / 5);
      }
    }
    rlH1.addEventListener('pointerdown', (e) => trackDrag(e, (p) => { const q = clampP(snapPos(p)); if (dist(q, rl.p2) >= MIN_DRAG) { rl.p1 = q; placeRl(); } }));
    rlH2.addEventListener('pointerdown', (e) => trackDrag(e, (p) => { const q = clampP(snapPos(p)); if (dist(rl.p1, q) >= MIN_DRAG) { rl.p2 = q; placeRl(); } }));
    rlBody.addEventListener('pointerdown', (e) => {
      const s0 = toSvg(e), o1 = { x: rl.p1.x, y: rl.p1.y }, o2 = { x: rl.p2.x, y: rl.p2.y };
      trackDrag(e, (p) => {
        let dx = p.x - s0.x, dy = p.y - s0.y;
        dx = Math.max(-Math.min(o1.x, o2.x), Math.min(W - Math.max(o1.x, o2.x), dx));
        dy = Math.max(-Math.min(o1.y, o2.y), Math.min(H - Math.max(o1.y, o2.y), dy));
        rl.p1 = { x: o1.x + dx, y: o1.y + dy }; rl.p2 = { x: o2.x + dx, y: o2.y + dy }; placeRl();
      });
    });
    floatingActive = () => cp.visible || rl.visible;
    const circleDraw = () => (cp.visible ? commit({ type: 'circle', c: { x: cp.a.x, y: cp.a.y }, r: dist(cp.a, cp.b) }) : false);
    const rulerDraw = () => (rl.visible && dist(rl.p1, rl.p2) >= MIN_DRAG ? commit({ type: 'line', p1: { x: rl.p1.x, y: rl.p1.y }, p2: { x: rl.p2.x, y: rl.p2.y } }) : false);
    placeCp(); placeRl();
    placeSq(); placePr();

    function notify() { listeners.forEach((fn) => fn(api)); }
    const toolState = (name) => (name === 'square' ? sq : name === 'protractor' ? pr : name === 'compass' ? cp : name === 'ruler' ? rl : null);
    const placeAll = () => { placeSq(); placePr(); placeCp(); placeRl(); };
    const toolApi = {
      toggleTool(name, on) {
        const st = toolState(name);
        if (!st) return false;
        st.visible = on == null ? !st.visible : !!on;
        if (st.visible && (name === 'compass' || name === 'ruler')) { mode = name === 'ruler' ? 'line' : 'compass'; endDrag(); }
        placeAll(); notify(); return st.visible;
      },
      isToolVisible: (name) => { const st = toolState(name); return st ? st.visible : false; },
      getTool: (name) => { const st = toolState(name); return st ? Object.assign({}, st) : null; },
      setTool(name, patch) {
        const st = toolState(name);
        if (!st) return;
        Object.assign(st, patch); placeAll();
      },
      squareDraw(which) { return sq.visible ? commit(squareLine(which === 2 ? 2 : 1)) : false; },
      compassDraw: circleDraw,
      rulerDraw
    };

    const api = Object.assign(toolApi, {
      overlay,
      setMode(m) { if (m === 'compass' || m === 'line') { mode = m; endDrag(); listeners.forEach((fn) => fn(api)); } },
      getMode: () => mode,
      undo() { endDrag(); if (!objects.length) return false; objects.pop(); changed(); return true; },
      clear() { endDrag(); if (!objects.length) return false; objects = []; changed(); return true; },
      objects: () => objects.slice(),
      snapPoints: () => snapPoints().slice(),
      intersections: () => inter.slice(),
      commit,                                                  // ប្រើក្នុងតេស្ត/កម្មវិធី: បន្ថែមវត្ថុដោយផ្ទាល់
      onChange(fn) { listeners.push(fn); },
      destroy() {
        svg.removeEventListener('pointerdown', onDown); svg.removeEventListener('pointermove', onMove);
        svg.removeEventListener('pointerup', onUp); svg.removeEventListener('pointercancel', endDrag);
      }
    });
    render();
    return api;
  }

  /** របារឧបករណ៍: ឈាន · បន្ទាត់ · ត្រឡប់ក្រោយ · លុបទាំងអស់ */
  function buildToolbar(board, labels) {
    const L = labels || {};
    const bar = document.createElement('div');
    bar.className = 'fig-controls tools2d';
    bar.setAttribute('role', 'toolbar');
    const mk = (txt, cls) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = txt; if (cls) b.className = cls;
      bar.appendChild(b); return b;
    };
    const bC = mk('⌔ ' + (L.compass || 'Compass'), 'tool-toggle');
    const bL = mk('╱ ' + (L.ruler || 'Ruler'), 'tool-toggle');
    const bCd = mk('◯ ' + (L.drawCircle || 'Draw circle'), 'tool-leg');
    const bLd = mk('╱ ' + (L.drawRuler || 'Draw along ruler'), 'tool-leg');
    const bS = mk('◺ ' + (L.square || 'Set square'), 'tool-toggle');
    const bP = mk('◠ ' + (L.protractor || 'Protractor'), 'tool-toggle');
    const bS1 = mk('┗ ' + (L.squareLeg1 || 'Draw along edge 1'), 'tool-leg');
    const bS2 = mk('┃ ' + (L.squareLeg2 || 'Draw along edge 2'), 'tool-leg');
    const bU = mk('↶ ' + (L.undo || 'Undo'), 'tool-aux tool-undo');
    const bX = mk('✕ ' + (L.clear || 'Clear'), 'tool-aux');
    bS.addEventListener('click', () => board.toggleTool('square'));
    bP.addEventListener('click', () => board.toggleTool('protractor'));
    bS1.addEventListener('click', () => board.squareDraw(1));
    bS2.addEventListener('click', () => board.squareDraw(2));
    bC.addEventListener('click', () => board.toggleTool('compass'));
    bL.addEventListener('click', () => board.toggleTool('ruler'));
    bCd.addEventListener('click', () => board.compassDraw());
    bLd.addEventListener('click', () => board.rulerDraw());
    bU.addEventListener('click', () => board.undo());
    bX.addEventListener('click', () => board.clear());
    function sync() {
      bC.setAttribute('aria-pressed', String(board.isToolVisible('compass')));
      bL.setAttribute('aria-pressed', String(board.isToolVisible('ruler')));
      bCd.hidden = !board.isToolVisible('compass');
      bLd.hidden = !board.isToolVisible('ruler');
      bS.setAttribute('aria-pressed', String(board.isToolVisible('square')));
      bP.setAttribute('aria-pressed', String(board.isToolVisible('protractor')));
      bS1.hidden = bS2.hidden = !board.isToolVisible('square');
      bU.disabled = bX.disabled = board.objects().length === 0;
    }
    board.onChange(sync); sync();
    bar.buttons = { compass: bC, line: bL, drawCircle: bCd, drawRuler: bLd, square: bS, protractor: bP, leg1: bS1, leg2: bS2, undo: bU, clear: bX };
    return bar;
  }

  const Tools2D = {
    dist, snapAngle, squarePoints, protractorPoint, lineAngle, intersectCircleCircle, intersectLineCircle, intersectLineLine, intersectObjects, isPerpBisector, isAngleBisector, isCircumcircle, circumcenter,
    createBoard, buildToolbar
  };
  global.Tools2D = Tools2D;
  if (typeof module !== 'undefined' && module.exports) module.exports = Tools2D;
})(typeof window !== 'undefined' ? window : globalThis);
