/* សំណង់ធរណីមាត្រ 2D (ថ្នាក់ទី ៧–៩)
   មេរៀនទី ១ (perp-bisector): មេដ្យាទ័រនៃអង្កត់ — អូសចំណុច A, B បាន */
(function (global) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const W = 400, H = 300, UNIT = 25;           // 1 ឯកតា = 25 ឯកតា SVG
  const MARGIN = 20, MIN_LEN = 25;
  const INITIAL = { A: { x: 90, y: 190 }, B: { x: 290, y: 120 } };          // របៀប «សង់ផ្ទាល់» (មិនប្តូរ)
  const EXPLORE_INIT = { A: { x: 125, y: 165 }, B: { x: 275, y: 135 } };    // របៀប «រុករក»: រង្វង់ទាំងពីរនៅក្នុងស៊ុមពេញ
  const FIT_PAD = 4, MIN_ARC = 0.55;                                        // គម្លាតពីគែម / កាំតូចបំផុត = 0.55·AB (> ½AB ដើម្បីកាត់គ្នា)

  function el(name, attrs, parent) {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function text(str, attrs, parent) {
    const t = el('text', Object.assign({ 'font-size': 16, 'font-style': 'italic', 'text-anchor': 'middle' }, attrs), parent);
    t.textContent = str;
    return t;
  }
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /* ---------- Registry: មេរៀននីមួយៗចុះឈ្មោះ mountFn(container, hooks, lesson) ---------- */
  const registry = {};
  const Construct2D = {
    cleanup: null,
    animSpeed: 1,                                 // ×ល្បឿនចលនាសង់ (តេស្តអាចបង្កើនល្បឿន)
    scheduler: { request: (fn) => requestAnimationFrame(fn), cancel: (h) => cancelAnimationFrame(h) },   // តេស្ត headless អាចជំនួស
    helpers: null,                                // កំណត់នៅខាងក្រោម (attachDrag, makeHandle, ...)

    /** ចុះបញ្ជីសំណង់ 2D សម្រាប់មេរៀន id មួយ (បើ id ដដែល នឹងជំនួស) */
    register(id, mountFn) {
      if (typeof id !== 'string' || typeof mountFn !== 'function') throw new TypeError('Construct2D.register(id, mountFn)');
      registry[id] = mountFn;
    },
    has(id) { return Object.prototype.hasOwnProperty.call(registry, id); },

    mount(container, lesson, hooks) {
      this.unmount();
      container.innerHTML = '';
      if (this.has(lesson.id)) registry[lesson.id](container, hooks || {}, lesson);
      else mountGrid(container, lesson);          // គ្មានសំណង់ → ក្រឡាចត្រង្គទទេ
    },
    unmount() { if (this.cleanup) this.cleanup(); this.cleanup = null; }
  };

  function toSvg(svg, e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }

  /** ចាប់ទាញចំណុច h; tryMove(p) ទទួលកូអរដោនេក្នុងស៊ុម (mouse + touch + pen) */
  function attachDrag(svg, h, tryMove) {
    h.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { h.setPointerCapture(e.pointerId); } catch (err) { /* pointer สังเคราะห์/ផុតកំណត់ */ }
      h.setAttribute('cursor', 'grabbing');
      const move = (ev) => {
        const p = toSvg(svg, ev);
        tryMove({ x: clamp(p.x, MARGIN, W - MARGIN), y: clamp(p.y, MARGIN, H - MARGIN) });
      };
      const up = () => {
        h.setAttribute('cursor', 'grab');
        h.removeEventListener('pointermove', move);
        h.removeEventListener('pointerup', up);
        h.removeEventListener('pointercancel', up);
      };
      h.addEventListener('pointermove', move);
      h.addEventListener('pointerup', up);
      h.addEventListener('pointercancel', up);
    });
  }

  function makeHandle(svg, key) {
    const h = el('circle', { r: 11, fill: '#2563eb', 'fill-opacity': 0.9, stroke: '#fff', 'stroke-width': 2, cursor: 'grab', tabindex: 0, 'aria-label': key }, svg);
    h.style.touchAction = 'none';
    registerHandle(svg, h);
    return h;
  }

  /** ផ្ទៃប៉ះធំសម្រាប់ម្រាមដៃ: ប៉ះ/ប៊ិចក្នុងកាំ TOUCH_R px (លើអេក្រង់) ជុំវិញចំណុច → ចាប់ចំណុចជិតបំផុត (គ្មានរូបធំជ្រុលលើកុំព្យូទ័រ) */
  const TOUCH_R = 22;
  function registerHandle(svg, h) {
    svg.style.touchAction = 'none';
    if (!svg.__handles) {
      svg.__handles = [];
      svg.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' || e.__forwarded || e.target.closest('.tool-overlays')) return;
        if (svg.__handles.indexOf(e.target) >= 0) return;
        let best = null, bd = TOUCH_R;
        svg.__handles.forEach((c) => {
          if (!c.isConnected || !c.getClientRects().length) return;
          const r = c.getBoundingClientRect();
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          if (d <= bd) { bd = d; best = c; }
        });
        if (!best) return;
        e.preventDefault();
        const ev = new PointerEvent('pointerdown', { pointerId: e.pointerId, pointerType: e.pointerType, clientX: e.clientX, clientY: e.clientY, isPrimary: e.isPrimary, bubbles: true, cancelable: true });
        ev.__forwarded = true;
        best.dispatchEvent(ev);
      });
    }
    svg.__handles.push(h);
  }

  /** ប៊ូតុង «បង្ហាញ/លាក់ធ្នូ» និង «កំណត់ទីតាំងដើម» */
  function buildControls(labels, isShown, onToggle, onReset) {
    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const btnArcs = document.createElement('button'); btnArcs.type = 'button';
    const btnReset = document.createElement('button'); btnReset.type = 'button';
    btnReset.textContent = labels.reset || 'Reset';
    const setLabel = () => { btnArcs.textContent = isShown() ? (labels.hideArcs || 'Hide arcs') : (labels.showArcs || 'Show arcs'); };
    btnArcs.addEventListener('click', () => { onToggle(); setLabel(); });
    btnReset.addEventListener('click', onReset);
    bar.append(btnArcs, btnReset);
    setLabel();
    bar.refresh = setLabel;
    return bar;
  }

  function arcPath(c, r, a0, a1) {            // ធ្នូខ្លីពីមុំ a0 ទៅ a1
    let d = a1 - a0;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d <= -Math.PI) d += 2 * Math.PI;
    const x0 = c.x + r * Math.cos(a0), y0 = c.y + r * Math.sin(a0);
    const x1 = c.x + r * Math.cos(a0 + d), y1 = c.y + r * Math.sin(a0 + d);
    return `M ${x0} ${y0} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${x1} ${y1}`;
  }

  function drawGrid(svg) {
    const g = el('g', { stroke: '#e5e7eb', 'stroke-width': 1 }, svg);
    for (let x = 0; x <= W; x += UNIT) el('line', { x1: x, y1: 0, x2: x, y2: H }, g);
    for (let y = 0; y <= H; y += UNIT) el('line', { x1: 0, y1: y, x2: W, y2: y }, g);
  }

  /* ---------- ចលនាសង់ជាមួយ ដែកឈាន (Compass) និង បន្ទាត់ (Ruler) ----------
     segment ម្តងៗ:
       {type:'compass', c, r, a0, sweep, reveal:[node], temp:{color}?, openFrom?}  ម្ជុលនៅ c, ខ្មៅដៃបង្វិលពីមុំ a0 ដោយ sweep រ៉ាដ្យង់
       {type:'ruler', a, b, reveal:[node], temp:{color}?}                         បន្ទាត់ដាក់តាម a→b ហើយខ្មៅដៃអូសពី a ទៅ b
       {type:'square', a, b, foot?, w?, reveal:[node]}                           បន្ទាត់កែង: មុំកែងនៅ foot (លំនាំដើម a), ជើងមួយតាម a→b, ជើងមួយតាមទិស w; ខ្មៅដៃអូស a→b
       {type:'protractor', c, r, a0, sweep, reveal:[node]}                       រ៉ាប់ព័រទ័រ: ផ្ចិត c, គល់បន្ទាត់តាមមុំ a0, ម្ជុលវាស់បង្វិលដល់មុំ a0+sweep (|sweep| ≤ π; sweep<0 = ត្រឡប់ទិស) ហើយខ្មៅដៃគូសកាំ c→(a0+sweep, r)
     reveal = ធាតុពិតដែលបង្ហាញបន្តិចម្តងៗតាមខ្មៅដៃ (mask + stroke-dashoffset); ធាតុផ្សេងទៀតរបស់ជំហាននោះ fade-in នៅចុងជំហាន */
  const TAU = Math.PI * 2;
  const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpP = (p, q, t) => ({ x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t) });
  const sat = (v) => Math.min(1, Math.max(0, v));
  const fin = (v) => (Number.isFinite(v) ? v : 0);
  const shortSweep = (a0, a1) => {
    let d = a1 - a0;
    while (d > Math.PI) d -= TAU;
    while (d <= -Math.PI) d += TAU;
    return d;
  };
  /** ផ្លូវធ្នូ (អាចពេញរង្វង់) ចែកជាបំណែក ≤ 135° */
  function arcD(c, r, a0, sw) {
    const n = Math.max(1, Math.ceil(Math.abs(sw) / (Math.PI * 0.75)));
    let d = '';
    for (let k = 0; k <= n; k++) {
      const a = a0 + sw * k / n, x = fin(c.x + r * Math.cos(a)), y = fin(c.y + r * Math.sin(a));
      d += k ? ` A ${r} ${r} 0 0 ${sw > 0 ? 1 : 0} ${x} ${y}` : `M ${x} ${y}`;
    }
    return d;
  }
  /** ចន្លោះ t ដែលបន្ទាត់ p + t·d នៅក្នុងស៊ុម SVG */
  function boxRange(p, d) {
    let lo = -Infinity, hi = Infinity;
    [['x', W], ['y', H]].forEach(([k, M]) => {
      if (Math.abs(d[k]) < 1e-9) return;
      const t1 = -p[k] / d[k], t2 = (M - p[k]) / d[k];
      lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
    });
    return [lo, hi];
  }
  /** ធរណីមាត្រដែកឈាន (ដូច tools-2d.js): ក្បាល H នៅខាងលើជានិច្ច */
  function compassGeom(a, b) {
    const r = Math.hypot(b.x - a.x, b.y - a.y);
    const leg = Math.max(90, r * 0.6), h = Math.sqrt(leg * leg - (r * r) / 4);
    let nx = r > 1e-6 ? (b.y - a.y) / r : 0, ny = r > 1e-6 ? -(b.x - a.x) / r : -1;
    if (ny > 0) { nx = -nx; ny = -ny; }
    const Hh = { x: (a.x + b.x) / 2 + nx * h, y: (a.y + b.y) / 2 + ny * h };
    const tip = (from, len) => { const d = Math.hypot(from.x - Hh.x, from.y - Hh.y) || 1; return { x: from.x + (Hh.x - from.x) / d * len, y: from.y + (Hh.y - from.y) / d * len }; };
    return { H: Hh, ns: tip(a, 14), ps: tip(b, 14) };
  }
  const setA = (node, attrs) => { for (const k in attrs) node.setAttribute(k, fin(attrs[k]) === attrs[k] ? attrs[k] : 0); };
  let animUid = 0;

  /** ស្រទាប់ SVG overlay សម្រាប់ឧបករណ៍ + ដំណើរការរត់ចលនា; គ្មាន state ក្រៅពី run បច្ចុប្បន្ន */
  function createAnimLayer(svg) {
    const uid = ++animUid;
    const defs = el('defs', {}, svg);
    const layer = el('g', { class: 'anim-layer', 'pointer-events': 'none', 'data-tool': 'none' }, svg);
    const temp = el('g', { fill: 'none', 'stroke-linecap': 'round' }, layer);
    // ដែកឈាន
    const gC = el('g', { class: 'anim-compass', display: 'none' }, layer);
    const cLegA = el('line', { stroke: '#6b7280', 'stroke-width': 4, 'stroke-linecap': 'round' }, gC);
    const cLegB = el('line', { stroke: '#6b7280', 'stroke-width': 4, 'stroke-linecap': 'round' }, gC);
    const cNeedle = el('line', { stroke: '#111827', 'stroke-width': 2, 'stroke-linecap': 'round' }, gC);
    const cPencil = el('line', { stroke: '#2563eb', 'stroke-width': 4, 'stroke-linecap': 'round' }, gC);
    const cHinge = el('circle', { r: 6, fill: '#374151', stroke: '#fff', 'stroke-width': 1.5 }, gC);
    // បន្ទាត់
    const RW = 30, RUNIT = 25;
    const gR = el('g', { class: 'anim-ruler', display: 'none' }, layer);
    const rBody = el('polygon', { fill: 'rgba(245,158,11,.22)', stroke: '#d97706', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, gR);
    const rTicks = el('g', {}, gR);
    const rEdge = el('line', { stroke: '#b45309', 'stroke-width': 2 }, gR);
    // បន្ទាត់កែង (Set Square): ត្រីកោណកែង, មុំកែងនៅ foot; ជើងមួយតាមទិសខ្មៅដៃ ជើងមួយតាមមូលដ្ឋាន
    const gS = el('g', { class: 'anim-square', display: 'none' }, layer);
    const sBody = el('polygon', { fill: 'rgba(16,185,129,.22)', stroke: '#059669', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }, gS);
    const sMark = el('polyline', { fill: 'none', stroke: '#047857', 'stroke-width': 1.4 }, gS);
    // រ៉ាប់ព័រទ័រ (Protractor): ពាក់កណ្តាលថាស កាំ PR, ស្នាម ១០°/៥° ; ក្នុងប្រព័ន្ធក្នុង: គល់នៅតាមអ័ក្ស +x, ថាសនៅខាង +y
    const PR = 70;
    const gP = el('g', { class: 'anim-protractor', display: 'none' }, layer);
    el('path', { d: `M ${PR} 0 A ${PR} ${PR} 0 0 1 ${-PR} 0 Z`, fill: 'rgba(124,58,237,.13)', stroke: '#7c3aed', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, gP);
    for (let d = 0; d <= 180; d += 5) {
      const major = d % 10 === 0, t = major ? 9 : 5, a = d * Math.PI / 180;
      el('line', { x1: PR * Math.cos(a), y1: PR * Math.sin(a), x2: (PR - t) * Math.cos(a), y2: (PR - t) * Math.sin(a), stroke: '#6d28d9', 'stroke-width': major ? 1.1 : 0.7 }, gP);
    }
    el('line', { x1: -PR - 8, y1: 0, x2: PR + 8, y2: 0, stroke: '#6d28d9', 'stroke-width': 1.6 }, gP);
    const pInd = el('line', { x1: 0, y1: 0, x2: PR, y2: 0, stroke: '#dc2626', 'stroke-width': 2, 'stroke-linecap': 'round' }, gP);
    const pDot = el('circle', { cx: PR, cy: 0, r: 3.5, fill: '#dc2626', stroke: '#fff', 'stroke-width': 1 }, gP);
    el('circle', { cx: 0, cy: 0, r: 3, fill: '#4c1d95' }, gP);
    const pTxt = el('text', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#7c3aed', 'font-style': 'normal', display: 'none', 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 3 }, layer);
    let tickLen = -1, penAt = null;
    const gPenOut = el('g', { class: 'anim-pen-out', display: 'none' }, layer);     // ខ្មៅដៃបន្ទាត់ (នៅក្រៅ transform របស់បន្ទាត់)
    el('line', { x1: 0, y1: 0, x2: 7, y2: -16, stroke: '#2563eb', 'stroke-width': 4, 'stroke-linecap': 'round' }, gPenOut);
    el('circle', { cx: 0, cy: 0, r: 3, fill: '#1d4ed8' }, gPenOut);

    const hideP = () => { gP.setAttribute('display', 'none'); pTxt.setAttribute('display', 'none'); };
    function hideTools() { gC.setAttribute('display', 'none'); gR.setAttribute('display', 'none'); gS.setAttribute('display', 'none'); hideP(); layer.setAttribute('data-tool', 'none'); }
    /** រ៉ាប់ព័រទ័រ: ផ្ចិត c, គល់តាមមុំ base (រ៉ាដ្យង់), sgn = ±1 ទិសថាស, rel = ម្ជុលវាស់ (រ៉ាដ្យង់ ≥ 0 ពីគល់) */
    function showProtractor(c, base, sgn, rel, alpha) {
      gP.setAttribute('transform', `translate(${fin(c.x)} ${fin(c.y)}) rotate(${fin(base * 180 / Math.PI)}) scale(1 ${sgn})`);
      setA(pInd, { x2: PR * Math.cos(rel), y2: PR * Math.sin(rel) }); setA(pDot, { cx: PR * Math.cos(rel), cy: PR * Math.sin(rel) });
      const w = base + sgn * rel, k = PR + 14;
      setA(pTxt, { x: c.x + k * Math.cos(w), y: c.y + k * Math.sin(w) + 4 });
      pTxt.textContent = `${Math.round(fin(rel * 180 / Math.PI))}°`;
      pTxt.setAttribute('opacity', fin(alpha)); pTxt.setAttribute('display', '');
      gP.setAttribute('opacity', fin(alpha)); gP.setAttribute('display', '');
      gC.setAttribute('display', 'none'); gR.setAttribute('display', 'none'); gS.setAttribute('display', 'none');
      layer.setAttribute('data-tool', 'protractor');
    }
    function showCompass(a, b, alpha) {
      const q = compassGeom(a, b);
      setA(cLegA, { x1: a.x, y1: a.y, x2: q.H.x, y2: q.H.y }); setA(cLegB, { x1: b.x, y1: b.y, x2: q.H.x, y2: q.H.y });
      setA(cNeedle, { x1: a.x, y1: a.y, x2: q.ns.x, y2: q.ns.y }); setA(cPencil, { x1: b.x, y1: b.y, x2: q.ps.x, y2: q.ps.y });
      setA(cHinge, { cx: q.H.x, cy: q.H.y });
      gC.setAttribute('opacity', fin(alpha)); gC.setAttribute('display', ''); gR.setAttribute('display', 'none'); gS.setAttribute('display', 'none'); hideP();
      layer.setAttribute('data-tool', 'compass');
    }
    function showRuler(p1, p2, alpha) {                      // p1 → p2 : គែមបន្ទាត់ (ឆ្វេង→ស្តាំ)
      const len = Math.max(Math.hypot(p2.x - p1.x, p2.y - p1.y), 1), ext = 16, ang = Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI;
      gR.setAttribute('transform', `translate(${fin(p1.x)} ${fin(p1.y)}) rotate(${fin(ang)})`);
      rBody.setAttribute('points', `${-ext},0 ${len + ext},0 ${len + ext},${-RW} ${-ext},${-RW}`);
      setA(rEdge, { x1: -ext, y1: 0, x2: len + ext, y2: 0 });
      if (Math.abs(len - tickLen) > 0.5) {
        tickLen = len; rTicks.innerHTML = '';
        for (let i = 0, n = Math.floor(len / (RUNIT / 5)); i <= n; i++) {
          const x = i * (RUNIT / 5), major = i % 5 === 0;
          el('line', { x1: x, y1: 0, x2: x, y2: major ? -10 : -5, stroke: '#b45309', 'stroke-width': major ? 1.3 : 0.9 }, rTicks);
        }
      }
      gR.setAttribute('opacity', fin(alpha)); gR.setAttribute('display', ''); gC.setAttribute('display', 'none'); gS.setAttribute('display', 'none'); hideP();
      layer.setAttribute('data-tool', 'ruler');
    }
    function showSquare(P, alpha) {
      const { V, d, w, Lp, Lb } = P, z = 9, pt = (u, k) => `${fin(V.x + u.x * k)},${fin(V.y + u.y * k)}`;
      sBody.setAttribute('points', `${pt(d, 0)} ${pt(d, Lp)} ${pt(w, Lb)}`);
      sMark.setAttribute('points', `${pt(d, z)} ${fin(V.x + (d.x + w.x) * z)},${fin(V.y + (d.y + w.y) * z)} ${pt(w, z)}`);
      gS.setAttribute('opacity', fin(alpha)); gS.setAttribute('display', ''); gC.setAttribute('display', 'none'); gR.setAttribute('display', 'none'); hideP();
      layer.setAttribute('data-tool', 'square');
    }
    /** ទីតាំងបន្ទាត់កែង: មុំកែងនៅ foot (លំនាំដើម = a); ខ្មៅដៃអូស a→b; w = ទិសមូលដ្ឋាន (ឯកតា) */
    function squarePose(o) {
      const f = o.foot || o.a, len = Math.hypot(o.b.x - o.a.x, o.b.y - o.a.y) || 1, d = { x: (o.b.x - o.a.x) / len, y: (o.b.y - o.a.y) / len };
      let w = o.w || { x: -d.y, y: d.x };
      const wl = Math.hypot(w.x, w.y) || 1; w = { x: w.x / wl, y: w.y / wl };
      return { V: { x: f.x, y: f.y }, d, w, Lp: Math.min(130, Math.max(44, Math.hypot(o.b.x - f.x, o.b.y - f.y) + 14)), Lb: 44 };
    }
    const unitOr = (v, fb) => { const m = Math.hypot(v.x, v.y); return m > 1e-6 ? { x: v.x / m, y: v.y / m } : fb; };
    const lerpPose = (p, q, t) => ({ V: lerpP(p.V, q.V, t), d: unitOr(lerpP(p.d, q.d, t), q.d), w: unitOr(lerpP(p.w, q.w, t), q.w), Lp: lerp(p.Lp, q.Lp, t), Lb: q.Lb });
    function placePen(alpha, on) {
      if (!on || !penAt) { gPenOut.setAttribute('display', 'none'); return; }
      gPenOut.setAttribute('transform', `translate(${fin(penAt.x)} ${fin(penAt.y)})`);
      gPenOut.setAttribute('opacity', fin(alpha)); gPenOut.setAttribute('display', '');
    }

    const startPose = (s) => (s.type === 'compass'
      ? { a: { x: s.c.x, y: s.c.y }, b: { x: s.c.x + s.r * Math.cos(s.a0), y: s.c.y + s.r * Math.sin(s.a0) } }
      : { a: s.a, b: s.b });
    const endPose = (s) => (s.type === 'compass'
      ? { a: { x: s.c.x, y: s.c.y }, b: { x: s.c.x + s.r * Math.cos(s.a0 + s.sweep), y: s.c.y + s.r * Math.sin(s.a0 + s.sweep) } }
      : { a: s.a, b: s.b });
    const bodyEnds = (p) => ((p.a.x > p.b.x || (p.a.x === p.b.x && p.a.y > p.b.y)) ? [p.b, p.a] : [p.a, p.b]);
    /** បន្ទាត់ខ្លី ≤ 240 រអិលតាមខ្មៅដៃ e∈[0,1] ដើម្បីមិនបាំងរូប; ត្រឡប់ចុងគែមបន្ទាត់ [ឆ្វេង, ស្តាំ] */
    function rulerEnds(o, e) {
      const len = Math.hypot(o.b.x - o.a.x, o.b.y - o.a.y) || 1, ux = (o.b.x - o.a.x) / len, uy = (o.b.y - o.a.y) / len;
      const RL = Math.min(len + 32, 240), sOff = lerp(-16, len + 16 - RL, e);
      const at = (t) => ({ x: o.a.x + ux * t, y: o.a.y + uy * t });
      return bodyEnds({ a: at(sOff + 16), b: at(sOff + RL - 16) });
    }

    function createRun(segs, nodes) {
      let t = 0;
      const list = segs.map((s, j) => {
        const same = j > 0 && segs[j - 1].type === s.type;
        const len = (s.type === 'compass' || s.type === 'protractor') ? Math.abs(s.r * s.sweep) : Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y);
        const o = Object.assign({}, s, { same, t0: t, dA: same ? 380 : 450, dD: Math.min(2000, Math.max(800, fin(len) / 300 * 1000)), dH: 200, started: false, mp: null, tp: null });
        t += o.dA + o.dD + o.dH;
        return o;
      });
      const revealed = new Set();
      list.forEach((o) => (o.reveal || []).forEach((n) => revealed.add(n)));
      const late = nodes.filter((n) => !revealed.has(n));
      const tLate = t, dLate = late.length ? (list.length ? 500 : 700) : 0;
      const total = tLate + dLate + (list.length ? 350 : 150);
      return { list, late, tLate, dLate, total, elapsed: 0, nodes, masks: 0 };
    }

    const protEnd = (s) => ({ x: s.c.x + s.r * Math.cos(s.a0 + s.sweep), y: s.c.y + s.r * Math.sin(s.a0 + s.sweep) });
    function pathOf(s) {
      if (s.type === 'protractor') { const q = protEnd(s); return `M ${fin(s.c.x)} ${fin(s.c.y)} L ${fin(q.x)} ${fin(q.y)}`; }
      return s.type === 'compass' ? arcD(s.c, s.r, s.a0, s.sweep) : `M ${fin(s.a.x)} ${fin(s.a.y)} L ${fin(s.b.x)} ${fin(s.b.y)}`;
    }
    function startSeg(run, o) {
      o.started = true;
      const d = pathOf(o);
      if (o.reveal && o.reveal.length) {
        const id = `am-${uid}-${++run.masks}`;
        const mask = el('mask', { id, maskUnits: 'userSpaceOnUse', x: -W, y: -H, width: 3 * W, height: 3 * H }, defs);
        o.mp = el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 14, pathLength: 1, 'stroke-dasharray': '1 2', 'stroke-dashoffset': 1, 'stroke-linecap': 'butt' }, mask);
        o.reveal.forEach((n) => { n.setAttribute('mask', `url(#${id})`); n.classList.remove('step-hidden'); });
      }
      if (o.temp) o.tp = el('path', { d, stroke: o.temp.color || '#f59e0b', 'stroke-width': 1.8, 'stroke-dasharray': '1 2', 'stroke-dashoffset': 1, pathLength: 1, class: 'anim-temp' }, temp);
    }

    function render(run) {
      const tt = run.elapsed;
      let active = null;
      run.list.forEach((o) => {
        const local = tt - o.t0;
        if (local < 0) return;
        if (!o.started) startSeg(run, o);
        active = o;
        const e0 = ease(sat((local - o.dA) / o.dD)), e = o.type === 'protractor' ? sat((e0 - 0.55) / 0.45) : e0;   // រ៉ាប់ព័រទ័រ: វាស់មុំមុន (០–៥៥%) រួចគូសកាំ
        if (o.mp) o.mp.setAttribute('stroke-dashoffset', fin(1 - e));
        if (o.tp) o.tp.setAttribute('stroke-dashoffset', fin(1 - e));
      });
      const fade = run.list.length ? 1 - ease(sat((tt - (run.total - 350)) / 350)) : 0;
      if (!active) { hideTools(); placePen(0, false); }
      else {
        const o = active, local = tt - o.t0;
        if (o.type === 'protractor') {
          const sg = o.sweep < 0 ? -1 : 1, tot = Math.abs(o.sweep), p = o.same ? prevOf(run, o) : null;
          const from = p && (p.sweep < 0 ? -1 : 1) === sg && p.a0 === o.a0 ? Math.abs(p.sweep) : 0;   // ម្ជុលបន្តពីមុំមុន បើគល់ដូចគ្នា
          const u = ease(sat(local / o.dA)), e = ease(sat((local - o.dA) / o.dD)), m = sat(e / 0.55), k = sat((e - 0.55) / 0.45);
          const alpha = local < o.dA && !o.same ? u : 1;
          showProtractor(o.c, o.a0, sg, lerp(from, tot, ease(m)), alpha * fade);
          const q = protEnd(o);
          if (e > 0.55) { penAt = { x: lerp(o.c.x, q.x, ease(k)), y: lerp(o.c.y, q.y, ease(k)) }; placePen(alpha * fade, true); } else placePen(0, false);
        } else if (o.type === 'compass') {
          const sp = startPose(o);
          let a, b, alpha = 1;
          if (local < o.dA) {
            const u = ease(sat(local / o.dA));
            if (o.same) { const pe = endPose(prevOf(run, o)); a = lerpP(pe.a, sp.a, u); b = lerpP(pe.b, sp.b, u); }
            else {
              const f = o.openFrom != null ? lerp(o.openFrom, 1, u) : 1;
              a = { x: sp.a.x, y: sp.a.y - 24 * (1 - u) };
              b = { x: a.x + (sp.b.x - sp.a.x) * f, y: a.y + (sp.b.y - sp.a.y) * f };
              alpha = u;
            }
          } else {
            const e = ease(sat((local - o.dA) / o.dD)), ang = o.a0 + o.sweep * e;
            a = sp.a; b = { x: o.c.x + o.r * Math.cos(ang), y: o.c.y + o.r * Math.sin(ang) };
          }
          showCompass(a, b, alpha * fade); placePen(0, false);
        } else if (o.type === 'square') {
          const want = squarePose(o);
          let P = want, off = { x: 0, y: 0 }, alpha = 1;
          if (local < o.dA) {
            const u = ease(sat(local / o.dA));
            if (o.same) P = lerpPose(squarePose(prevOf(run, o)), want, u);
            else { off = { x: -want.w.x * 40 * (1 - u), y: -want.w.y * 40 * (1 - u) }; alpha = u; }
          }
          const e = ease(sat((local - o.dA) / o.dD));
          showSquare(Object.assign({}, P, { V: { x: P.V.x + off.x, y: P.V.y + off.y } }), alpha * fade);
          penAt = { x: lerp(o.a.x, o.b.x, e) + off.x, y: lerp(o.a.y, o.b.y, e) + off.y }; placePen(alpha * fade, true);
        } else {
          const want = rulerEnds(o, 0);
          let p1 = want[0], p2 = want[1], off = { x: 0, y: 0 }, alpha = 1;
          if (local < o.dA) {
            const u = ease(sat(local / o.dA));
            if (o.same) { const pe = rulerEnds(prevOf(run, o), 1); p1 = lerpP(pe[0], want[0], u); p2 = lerpP(pe[1], want[1], u); }
            else {
              const len = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
              off = { x: -(p2.y - p1.y) / len * 40 * (1 - u), y: (p2.x - p1.x) / len * 40 * (1 - u) };
              p1 = { x: p1.x + off.x, y: p1.y + off.y }; p2 = { x: p2.x + off.x, y: p2.y + off.y };
              alpha = u;
            }
          }
          const e = ease(sat((local - o.dA) / o.dD));
          if (local >= o.dA) { const re = rulerEnds(o, e); p1 = re[0]; p2 = re[1]; }
          const pen = { x: lerp(o.a.x, o.b.x, e) + off.x, y: lerp(o.a.y, o.b.y, e) + off.y };
          showRuler(p1, p2, alpha * fade);
          penAt = pen; placePen(alpha * fade, true);
        }
      }
      if (tt >= run.tLate) {
        const k = run.dLate ? ease(sat((tt - run.tLate) / run.dLate)) : 1;
        run.late.forEach((n) => { n.classList.remove('step-hidden'); n.style.opacity = String(fin(k)); });
      }
    }
    const prevOf = (run, o) => run.list[run.list.indexOf(o) - 1];

    function cleanup(run) {
      if (run) {
        run.list.forEach((o) => (o.reveal || []).forEach((n) => n.removeAttribute('mask')));
        run.nodes.forEach((n) => { n.style.opacity = ''; });
      }
      defs.innerHTML = ''; temp.innerHTML = '';
      hideTools(); placePen(0, false);
    }
    return { createRun, render, cleanup };
  }

  /** Step-by-Step Replay: steps = [[ធាតុ SVG នៃជំហាន 1], ..., [ជំហាន N]]; ធាតុមិននៅក្នុង steps តែងតែបង្ហាញ
      step = null → បង្ហាញទាំងអស់ (លំនាំដើម, ដូចដើម) ; 1..N → បង្ហាញដល់ជំហានទី step
      anim (ជាជម្រើស) = { svg, plans: [() => segments, ...], before?(i) } → បន្ថែមប៊ូតុង «▶ លេងចលនាសង់»
      ហើយ «ជំហានបន្ទាប់» លេងចលនាឧបករណ៍គូសសម្រាប់ជំហាននោះ */
  function makeReplay(hooks, steps, anim) {
    const L = hooks.labels || {};
    const N = steps.length, fmt = hooks.fmtNum || String;
    let step = null, run = null, playing = false, paused = false, raf = 0, lastTs = 0, alive = true;
    const layer = anim ? createAnimLayer(anim.svg) : null;
    const bar = document.createElement('div');
    bar.className = 'replay-bar';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', L.replayAria || 'step-by-step');
    const mk = (txt, cls) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; if (cls) b.className = cls; return b; };
    const bPrev = mk(L.replayPrev || '‹ Previous', 'rp-prev');
    const ind = document.createElement('span'); ind.className = 'replay-ind'; ind.setAttribute('aria-live', 'polite');
    const bNext = mk(L.replayNext || 'Next ›', 'rp-next');
    const bPlay = anim ? mk(L.replayPlay || '▶ Play construction', 'rp-play') : null;
    const bAll = mk(L.replayAll || 'Show all', 'rp-all');
    bar.append(bPrev, ind, bNext);
    if (bPlay) bar.append(bPlay);
    bar.append(bAll);

    const showNodes = (hideCur) => steps.forEach((group, i) => group.forEach((node) =>
      node.classList.toggle('step-hidden', step != null && (i + 1 > step || (hideCur && i + 1 === step)))));
    function syncUI() {
      const k = step == null ? N : step;
      ind.textContent = step == null ? (L.replayAllInd || 'All steps')
        : (L.replayStep || 'Step {k} / {n}').replace('{k}', fmt(step)).replace('{n}', fmt(N));
      bPrev.disabled = k <= 1 && step != null;
      bNext.disabled = step === N;
      bAll.disabled = step == null;
      bar.dataset.step = step == null ? 'all' : String(step);
      bar.dataset.anim = run ? (paused ? 'paused' : 'running') : 'idle';
      if (bPlay) {
        const active = !!run && !paused;
        bPlay.textContent = active ? (L.replayPause || '⏸ Pause') : (L.replayPlay || '▶ Play construction');
        bPlay.setAttribute('aria-pressed', String(active));
      }
    }
    function apply() {
      showNodes(false);
      syncUI();
      if (hooks.onStep) hooks.onStep(step);
    }

    function killRun() {
      if (raf) Construct2D.scheduler.cancel(raf);
      raf = 0; paused = false;
      if (layer) layer.cleanup(run);
      run = null;
    }
    function startStep(i) {
      killRun();
      step = i;
      showNodes(true);                                   // ជំហានមុនៗបង្ហាញពេញ; ជំហាន i លាក់ រង់ចាំឧបករណ៍គូរ
      if (anim.before) anim.before(i);
      run = layer.createRun(anim.plans[i - 1]() || [], steps[i - 1]);
      layer.render(run);
      syncUI();
      if (hooks.onStep) hooks.onStep(step);
      schedule();
    }
    function finishRun() {
      killRun(); showNodes(false);
      if (playing && step < N) startStep(step + 1);
      else { playing = false; syncUI(); }
    }
    function frame(ts) {
      raf = 0;
      if (!alive || !run) return;
      const dt = lastTs ? Math.min(Math.max(ts - lastTs, 0), 80) : 16;
      lastTs = ts;
      if (!paused) {
        run.elapsed += dt * (Construct2D.animSpeed || 1);
        layer.render(run);
        if (run.elapsed >= run.total) { finishRun(); return; }
      }
      raf = Construct2D.scheduler.request(frame);
    }
    function schedule() { if (alive && run && !raf) { lastTs = 0; raf = Construct2D.scheduler.request(frame); } }
    /** បញ្ឈប់ចលនាភ្លាមៗ (អូសចំណុច / កំណត់ទីតាំងដើម / ប្តូររបៀប) — បង្ហាញជំហានបច្ចុប្បន្នពេញ គ្មាន error */
    function stop() {
      if (!run && !playing) return;
      killRun(); playing = false;
      if (step != null) showNodes(false);
      syncUI();
    }

    bPrev.addEventListener('click', () => { killRun(); playing = false; step = Math.max(1, (step == null ? N : step) - 1); apply(); });
    bNext.addEventListener('click', () => {
      playing = false;
      const nxt = step == null ? 1 : Math.min(N, step + 1);
      if (anim) startStep(nxt); else { step = nxt; apply(); }
    });
    bAll.addEventListener('click', () => { killRun(); playing = false; step = null; apply(); });
    if (bPlay) bPlay.addEventListener('click', () => {
      if (run && !paused) { paused = true; syncUI(); }                              // ⏸ ផ្អាក (ទាំងលេងបន្ត ឬជំហានតែមួយ)
      else if (run && paused) { playing = true; paused = false; syncUI(); schedule(); } // បន្តលេងពីជំហានដែលផ្អាក
      else { playing = true; startStep(step != null && step < N ? step + 1 : 1); }     // បន្តពីជំហានបន្ទាប់ ឬចាប់ពីទី ១
    });
    bar.stopAnim = stop;
    bar.destroyAnim = () => { alive = false; killRun(); playing = false; };
    apply();
    return bar;
  }

  function mountGrid(container, lesson) {
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': lesson.id });
    drawGrid(svg);
    container.appendChild(svg);
  }

  function mountPerpExplore(container, hooks) {
    const labels = hooks.labels || {};
    const P = { A: { ...EXPLORE_INIT.A }, B: { ...EXPLORE_INIT.B } };
    let showArcs = true, replay = null, ctrl = null;
    const edge = (p) => Math.min(p.x, W - p.x, p.y, H - p.y);
    const fitR = (A, B) => Math.min(edge(A), edge(B)) - FIT_PAD;           // កាំធំបំផុតដែលរង្វង់ផ្ចិត A, B នៅក្នុងស៊ុម
    const arcR = (A, B, d) => Math.min(0.75 * d, fitR(A, B));
    const fits = (A, B) => fitR(A, B) >= MIN_ARC * Math.hypot(B.x - A.x, B.y - A.y);

    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': labels.aria || 'perpendicular bisector' });
    svg.style.touchAction = 'none';            // កុំឱ្យទូរស័ព្ទរំកិលទំព័រពេលអូស
    drawGrid(svg);

    const arcs = el('g', { fill: 'none', stroke: '#f59e0b', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    const arcA = el('circle', {}, arcs), arcB = el('circle', {}, arcs);
    const cross = el('g', { fill: '#f59e0b' }, svg);
    const pP = el('circle', { r: 3.5 }, cross), pQ = el('circle', { r: 3.5 }, cross);

    const bis = el('line', { stroke: '#dc2626', 'stroke-width': 2 }, svg);
    const seg = el('line', { stroke: '#1f2937', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    const tickAM = el('line', { stroke: '#2563eb', 'stroke-width': 2.5 }, svg);
    const tickMB = el('line', { stroke: '#2563eb', 'stroke-width': 2.5 }, svg);
    const rightAngle = el('polyline', { fill: 'none', stroke: '#dc2626', 'stroke-width': 1.5 }, svg);
    const m = el('circle', { r: 4, fill: '#dc2626' }, svg);
    const lblM = text('M', { fill: '#dc2626' }, svg);
    const lblA = text('A', {}, svg), lblB = text('B', {}, svg);
    const lblRight = text('90°', { 'font-size': 12, 'font-style': 'normal', fill: '#dc2626' }, svg);

    const handles = { A: makeHandle(svg, 'A'), B: makeHandle(svg, 'B') };

    function update() {
      const { A, B } = P;
      const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
      const ux = dx / d, uy = dy / d;           // ទិសតាម AB
      const nx = -uy, ny = ux;                  // ទិសកែង
      const M = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };

      seg.setAttribute('x1', A.x); seg.setAttribute('y1', A.y);
      seg.setAttribute('x2', B.x); seg.setAttribute('y2', B.y);

      const L = 500;                            // បន្ទាត់មេដ្យាទ័រវែងលើសអេក្រង់
      bis.setAttribute('x1', M.x - nx * L); bis.setAttribute('y1', M.y - ny * L);
      bis.setAttribute('x2', M.x + nx * L); bis.setAttribute('y2', M.y + ny * L);

      m.setAttribute('cx', M.x); m.setAttribute('cy', M.y);

      // សញ្ញាស្មើប្រវែង: ឆូតកាត់កណ្តាល AM និង MB
      const t = 7;
      [[tickAM, (A.x + M.x) / 2, (A.y + M.y) / 2], [tickMB, (M.x + B.x) / 2, (M.y + B.y) / 2]].forEach(([tk, cx, cy]) => {
        tk.setAttribute('x1', cx - nx * t); tk.setAttribute('y1', cy - ny * t);
        tk.setAttribute('x2', cx + nx * t); tk.setAttribute('y2', cy + ny * t);
      });

      // សញ្ញាកែង 90° ត្រង់ M (ការ៉េតូច ក្នុងទិស u និង n)
      const s = 12;
      rightAngle.setAttribute('points',
        `${M.x + ux * s},${M.y + uy * s} ` +
        `${M.x + ux * s + nx * s},${M.y + uy * s + ny * s} ` +
        `${M.x + nx * s},${M.y + ny * s}`);
      const put = (lbl, x, y) => { lbl.setAttribute('x', clamp(x, 20, W - 20)); lbl.setAttribute('y', clamp(y, 16, H - 8)); };   // ស្លាកមិនដាច់គែម
      put(lblRight, M.x + (ux + nx) * 26, M.y + (uy + ny) * 26 + 4);

      // ធ្នូសំណង់: រង្វង់ផ្ចិត A និង B កាំ 0.75·AB កាត់គ្នាត្រង់ P, Q ដែលនៅលើមេដ្យាទ័រ
      const r = arcR(A, B, d), hgt = Math.sqrt(Math.max(0, r * r - (d / 2) * (d / 2)));
      [[arcA, A], [arcB, B]].forEach(([c, p]) => {
        c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', r);
      });
      pP.setAttribute('cx', M.x + nx * hgt); pP.setAttribute('cy', M.y + ny * hgt);
      pQ.setAttribute('cx', M.x - nx * hgt); pQ.setAttribute('cy', M.y - ny * hgt);
      arcs.style.display = cross.style.display = showArcs ? '' : 'none';

      // ស្លាកឈ្មោះចំណុច ដាក់ក្រៅអង្កត់
      const off = 24;
      put(lblA, A.x - ux * off, A.y - uy * off + 5);
      put(lblB, B.x + ux * off, B.y + uy * off + 5);
      put(lblM, M.x - nx * 14 - ux * 4, M.y - ny * 14 + 5);

      handles.A.setAttribute('cx', A.x); handles.A.setAttribute('cy', A.y);
      handles.B.setAttribute('cx', B.x); handles.B.setAttribute('cy', B.y);

      if (hooks.onUpdate) {
        const AM = Math.hypot(M.x - A.x, M.y - A.y) / UNIT;
        const MB = Math.hypot(B.x - M.x, B.y - M.y) / UNIT;
        hooks.onUpdate({ AM, MB, AB: d / UNIT, angle: 90 });
      }
    }

    // --- អូស ---
    ['A', 'B'].forEach((key) => {
      const o = key === 'A' ? 'B' : 'A';
      attachDrag(svg, handles[key], (p) => {
        if (Math.hypot(p.x - P[o].x, p.y - P[o].y) < MIN_LEN) return;   // កុំឱ្យ A ត្រូវ B
        if (!fits(key === 'A' ? p : P.A, key === 'B' ? p : P.B)) return;  // រង្វង់ទាំងពីរត្រូវនៅក្នុងស៊ុម ១០០%
        P[key] = p;
        update();
      });
      handles[key].addEventListener('pointerdown', () => replay.stopAnim());
    });

    const geom = () => {
      const { A, B } = P, d = Math.hypot(B.x - A.x, B.y - A.y), n = { x: -(B.y - A.y) / d, y: (B.x - A.x) / d };
      return { A, B, d, n, M: { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 }, r: arcR(A, B, d) };
    };
    ctrl = buildControls(labels, () => showArcs,
      () => { replay.stopAnim(); showArcs = !showArcs; update(); },
      () => { replay.stopAnim(); P.A = { ...EXPLORE_INIT.A }; P.B = { ...EXPLORE_INIT.B }; update(); });

    replay = makeReplay(hooks, [
      [seg, tickAM, tickMB, m, lblM],           // ១. អង្កត់ AB និងចំណុចកណ្តាល M
      [arcA],                                   // ២. រង្វង់ផ្ចិត A
      [arcB, pP, pQ],                           // ៣. រង្វង់ផ្ចិត B និងចំណុចប្រសព្វ P, Q
      [bis, rightAngle, lblRight]               // ៤. មេដ្យាទ័រ PQ
    ], {
      svg,
      before: () => { if (!showArcs) { showArcs = true; update(); ctrl.refresh(); } },
      plans: [
        () => { const g = geom(); return [{ type: 'ruler', a: g.A, b: g.B, reveal: [seg] }]; },
        () => { const g = geom(); return [{ type: 'compass', c: g.A, r: g.r, a0: Math.atan2(g.B.y - g.A.y, g.B.x - g.A.x), sweep: TAU, reveal: [arcA] }]; },
        () => { const g = geom(); return [{ type: 'compass', c: g.B, r: g.r, a0: Math.atan2(g.A.y - g.B.y, g.A.x - g.B.x), sweep: TAU, reveal: [arcB] }]; },
        () => { const g = geom(), [lo, hi] = boxRange(g.M, g.n);
          return [{ type: 'ruler', a: { x: g.M.x + g.n.x * lo, y: g.M.y + g.n.y * lo }, b: { x: g.M.x + g.n.x * hi, y: g.M.y + g.n.y * hi }, reveal: [bis] }]; }
      ]
    });
    container.append(svg, ctrl, replay);
    update();
    return () => replay.destroyAnim();
  }

  /* របៀប «សង់ផ្ទាល់»: មានតែ AB; សិស្សប្រើឈាន + បន្ទាត់ (Tools2D) ដើម្បីសង់មេដ្យាទ័រ */
  function mountPerpConstruct(container, hooks) {
    const labels = hooks.labels || {};
    const T = labels.construct || {};
    const A = { ...INITIAL.A }, B = { ...INITIAL.B };
    const M = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
    const d = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / d, uy = (B.y - A.y) / d;

    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': T.aria || 'construct the perpendicular bisector' });
    drawGrid(svg);
    el('line', { x1: A.x, y1: A.y, x2: B.x, y2: B.y, stroke: '#1f2937', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    const board = Tools2D.createBoard(svg, { W, H, points: [A, B], mode: 'compass', refLines: [{ p1: A, p2: B }] });
    text('A', { x: A.x - ux * 24, y: A.y - uy * 24 + 5, 'pointer-events': 'none' }, svg);
    text('B', { x: B.x + ux * 24, y: B.y + uy * 24 + 5, 'pointer-events': 'none' }, svg);

    const { bar, status } = constructUI(board, T);

    function onChange() {
      const objs = board.objects();
      const circles = objs.filter((o) => o.type === 'circle').length;
      const lines = objs.filter((o) => o.type === 'line');
      const good = lines.find((ln) => Tools2D.isPerpBisector(ln, A, B, { angleTol: 3, distTol: 6 }).ok);
      const ov = board.overlay;
      ov.innerHTML = '';
      status.classList.toggle('ok', !!good);
      if (good) {
        const len = Math.hypot(good.p2.x - good.p1.x, good.p2.y - good.p1.y);
        let nx = (good.p2.x - good.p1.x) / len, ny = (good.p2.y - good.p1.y) / len;
        const L2 = 1000;
        el('line', { x1: good.p1.x - nx * L2, y1: good.p1.y - ny * L2, x2: good.p1.x + nx * L2, y2: good.p1.y + ny * L2, stroke: '#16a34a', 'stroke-width': 3.5 }, ov);
        if (nx * uy - ny * ux < 0) { nx = -nx; ny = -ny; }          // ទិសឆ្ពោះទៅក្រោមអង្កត់ មិនសំខាន់ — ជ្រើសទិសតែមួយ
        const s = 14;
        el('polyline', { points: `${M.x + ux * s},${M.y + uy * s} ${M.x + ux * s + nx * s},${M.y + uy * s + ny * s} ${M.x + nx * s},${M.y + ny * s}`, fill: 'rgba(22,163,74,.15)', stroke: '#16a34a', 'stroke-width': 2, 'data-kind': 'right-angle' }, ov);
        el('circle', { cx: M.x, cy: M.y, r: 4, fill: '#16a34a' }, ov);
        text('M', { x: M.x - nx * 16 - ux * 6, y: M.y - ny * 16 + 5, fill: '#16a34a' }, ov);
        text('90°', { x: M.x + (ux + nx) * 30, y: M.y + (uy + ny) * 30 + 4, 'font-size': 13, 'font-style': 'normal', fill: '#16a34a' }, ov);
        status.textContent = T.success || '✓ Constructed correctly!';
      } else {
        status.textContent = (lines.length ? T.hintWrong : circles === 0 ? T.hint1 : circles === 1 ? T.hint2 : T.hint3) || '';
      }
    }
    board.onChange(onChange);
    container.append(svg, bar, status);
    onChange();
    return board;
  }

  /** របារឧបករណ៍ + ប្រអប់ស្ថានភាព រួមគ្នាសម្រាប់ «សង់ផ្ទាល់» ទាំងអស់ (ប្រើ Tools2D ដដែល) */
  function constructUI(board, T) {
    const bar = Tools2D.buildToolbar(board, T);
    const status = document.createElement('p');
    status.className = 'construct-status'; status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    return { bar, status };
  }

  /** បន្ទាត់ពេញដែលឆ្លងកាត់ខ្សែ ln (ក្នុងស៊ុម SVG) */
  function fullLine(ln, attrs, parent) {
    const len = Math.hypot(ln.p2.x - ln.p1.x, ln.p2.y - ln.p1.y) || 1, nx = (ln.p2.x - ln.p1.x) / len, ny = (ln.p2.y - ln.p1.y) / len, L2 = 1000;
    return el('line', Object.assign({ x1: ln.p1.x - nx * L2, y1: ln.p1.y - ny * L2, x2: ln.p1.x + nx * L2, y2: ln.p1.y + ny * L2 }, attrs), parent);
  }

  /* របៀប «សង់ផ្ទាល់» នៃមេរៀនកន្លះបន្ទាត់ពុះមុំ: មុំ AOB; ឈាន (O, P, Q) + បន្ទាត់ OR */
  function mountAngleConstruct(container, hooks) {
    const T = (hooks.labels || {}).construct || {};
    const O = { x: 90, y: 215 }, A = { x: 260, y: 60 }, B = { x: 340, y: 255 };
    const uv = (p) => unitVec(O, p), uA = uv(A), uB = uv(B);

    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': T.aria || 'construct the angle bisector' });
    drawGrid(svg);
    [uA, uB].forEach((u) => el('line', { x1: O.x, y1: O.y, x2: O.x + u.x * 600, y2: O.y + u.y * 600, stroke: '#1f2937', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg));
    const board = Tools2D.createBoard(svg, {
      W, H, points: [O, A, B], mode: 'compass',
      guides: [{ p1: O, p2: A, ray: true }, { p1: O, p2: B, ray: true }],
      refLines: [{ p1: O, p2: A }, { p1: O, p2: B }]
    });
    text('O', { x: O.x - 20, y: O.y + 6, 'pointer-events': 'none' }, svg);
    text('A', { x: A.x + uA.x * 22, y: A.y + uA.y * 22 + 5, 'pointer-events': 'none' }, svg);
    text('B', { x: B.x + uB.x * 22, y: B.y + uB.y * 22 + 5, 'pointer-events': 'none' }, svg);

    const { bar, status } = constructUI(board, T);
    const near = (p, q) => Math.hypot(p.x - q.x, p.y - q.y) < 6;

    function onChange() {
      const objs = board.objects();
      const circles = objs.filter((o) => o.type === 'circle');
      const lines = objs.filter((o) => o.type === 'line');
      const good = lines.find((ln) => Tools2D.isAngleBisector(ln, O, A, B, { angleTol: 3, distTol: 6 }).ok);
      const ov = board.overlay;
      ov.innerHTML = '';
      status.classList.toggle('ok', !!good);
      if (good) {
        let d = { x: good.p2.x - good.p1.x, y: good.p2.y - good.p1.y };
        const dl = Math.hypot(d.x, d.y); d = { x: d.x / dl, y: d.y / dl };
        if (d.x * (uA.x + uB.x) + d.y * (uA.y + uB.y) < 0) d = { x: -d.x, y: -d.y };       // ទិសចូលក្នុងមុំ
        el('line', { x1: O.x, y1: O.y, x2: O.x + d.x * 600, y2: O.y + d.y * 600, stroke: '#16a34a', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, ov);
        const aW = Math.atan2(d.y, d.x), aA = Math.atan2(uA.y, uA.x), aB = Math.atan2(uB.y, uB.x), k = 36;
        el('path', { d: arcPath(O, k, aA, aW), fill: 'none', stroke: '#16a34a', 'stroke-width': 2, 'data-kind': 'half-angle' }, ov);
        el('path', { d: arcPath(O, k + 5, aA, aW), fill: 'none', stroke: '#16a34a', 'stroke-width': 2 }, ov);
        el('path', { d: arcPath(O, k, aW, aB), fill: 'none', stroke: '#16a34a', 'stroke-width': 2, 'data-kind': 'half-angle' }, ov);
        el('path', { d: arcPath(O, k + 5, aW, aB), fill: 'none', stroke: '#16a34a', 'stroke-width': 2 }, ov);
        status.textContent = T.success || '✓ Constructed correctly!';
      } else {
        const atO = circles.some((c) => near(c.c, O));
        const others = circles.filter((c) => !near(c.c, O)).length;
        status.textContent = (lines.length ? T.hintWrong : !atO ? T.hint1 : others < 2 ? T.hint2 : T.hint3) || '';
      }
    }
    board.onChange(onChange);
    container.append(svg, bar, status);
    onChange();
    return board;
  }

  /* របៀប «សង់ផ្ទាល់» នៃមេរៀនរង្វង់ចារឹកក្រៅ: ត្រីកោណ ABC; មេដ្យាទ័រពីរ → O → រង្វង់ */
  function mountCircumConstruct(container, hooks) {
    const T = (hooks.labels || {}).construct || {};
    const A = { x: 100, y: 215 }, B = { x: 260, y: 225 }, C = { x: 170, y: 85 };
    const G = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };

    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': T.aria || 'construct the circumcircle' });
    drawGrid(svg);
    el('polygon', { points: `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`, fill: 'rgba(37,99,235,.08)', stroke: '#1f2937', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    const board = Tools2D.createBoard(svg, {
      W, H, points: [A, B, C], mode: 'compass',
      refLines: [{ p1: A, p2: B }, { p1: B, p2: C }, { p1: C, p2: A }]
    });
    [['A', A], ['B', B], ['C', C]].forEach(([n, v]) => {
      const u = unitVec(G, v);
      text(n, { x: v.x + u.x * 24, y: v.y + u.y * 24 + 5, 'pointer-events': 'none' }, svg);
    });

    const { bar, status } = constructUI(board, T);
    const sides = [[A, B], [B, C], [C, A]];

    function onChange() {
      const objs = board.objects();
      const lines = objs.filter((o) => o.type === 'line');
      const circles = objs.filter((o) => o.type === 'circle');
      const isBis = (ln) => sides.findIndex(([p, q]) => Tools2D.isPerpBisector(ln, p, q, { angleTol: 3, distTol: 6 }).ok);
      const done = new Set(lines.map(isBis).filter((i) => i >= 0));
      const good = circles.find((c) => Tools2D.isCircumcircle(c, A, B, C, { centerTol: 8, radiusTol: 8 }).ok);
      const ov = board.overlay;
      ov.innerHTML = '';
      status.classList.toggle('ok', !!good);
      if (good) {
        el('circle', { cx: good.c.x, cy: good.c.y, r: good.r, fill: 'none', stroke: '#16a34a', 'stroke-width': 3.5, 'data-kind': 'circumcircle' }, ov);
        [A, B, C].forEach((v) => el('line', { x1: good.c.x, y1: good.c.y, x2: v.x, y2: v.y, stroke: '#16a34a', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, ov));
        el('circle', { cx: good.c.x, cy: good.c.y, r: 4.5, fill: '#16a34a' }, ov);
        text('O', { x: good.c.x + 14, y: good.c.y - 8, fill: '#16a34a' }, ov);
        status.textContent = T.success || '✓ Constructed correctly!';
      } else if (done.size >= 2) {
        status.textContent = (circles.length > 2 ? T.hintWrongCircle : T.hint3) || '';
      } else {
        status.textContent = ((lines.length > done.size) ? T.hintWrong : done.size === 0 ? T.hint1 : T.hint2) || '';
      }
    }
    board.onChange(onChange);
    container.append(svg, bar, status);
    onChange();
    return board;
  }

  /** មេរៀនដែលមានរបៀប «១. រុករក» / «២. សង់ផ្ទាល់»: ប្រើ switch ដូចគ្នាទាំងអស់ */
  function withConstructMode(mountExplore, mountConstruct) {
    return function (container, hooks) {
      const L = hooks.labels || {};
      const sw = document.createElement('div');
      sw.className = 'mode-switch'; sw.setAttribute('role', 'group');
      const stage = document.createElement('div');
      stage.className = 'mode-stage';
      const modes = [['explore', L.modeExplore || '1. Explore'], ['construct', L.modeConstruct || '2. Construct']];
      const btns = modes.map(([key, txt]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = txt; b.dataset.mode = key;
        b.addEventListener('click', () => setMode(key));
        sw.appendChild(b); return b;
      });
      let mode = null, cleanup = null;
      const runCleanup = () => { const c = cleanup; cleanup = null; if (c) c(); };    // បញ្ឈប់ចលនា/rAF នៃរបៀបចាស់ ដោយស្អាត
      function setMode(key) {
        if (key === mode) return;
        mode = key;
        runCleanup();
        stage.innerHTML = '';
        btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === key)));
        if (hooks.onMode) hooks.onMode(key);
        if (key === 'explore') cleanup = mountExplore(stage, hooks) || null;
        else { if (hooks.onStep) hooks.onStep(null); mountConstruct(stage, hooks); }
      }
      Construct2D.cleanup = runCleanup;
      container.append(sw, stage);
      setMode('explore');
    };
  }

  /* មេរៀនទី ២: កន្លះបន្ទាត់ពុះមុំ — អូសចំណុច A, B (កំពូល), C */
  function mountAngleBisector(container, hooks) {
    const labels = hooks.labels || {};
    const INIT = { A: { x: 340, y: 200 }, B: { x: 100, y: 210 }, C: { x: 260, y: 60 } };
    const P = { A: { ...INIT.A }, B: { ...INIT.B }, C: { ...INIT.C } };
    const MIN_R = 30, MIN_ANGLE = 10, MAX_ANGLE = 170;     // កំហិត (ម៉ែត្រ SVG / ដឺក្រេ)
    let showArcs = true, replay = null, ctrl = null;

    const unit = (from, to) => {
      const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy);
      return { x: dx / d, y: dy / d, d };
    };
    const angleOf = (u, v) => Math.atan2(Math.abs(u.x * v.y - u.y * v.x), u.x * v.x + u.y * v.y) * 180 / Math.PI;
    const valid = (q) =>
      unit(q.B, q.A).d >= MIN_R && unit(q.B, q.C).d >= MIN_R &&
      (() => { const t = angleOf(unit(q.B, q.A), unit(q.B, q.C)); return t >= MIN_ANGLE && t <= MAX_ANGLE; })();

    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': labels.aria || 'angle bisector' });
    svg.style.touchAction = 'none';
    drawGrid(svg);

    const rayA = el('line', { stroke: '#1f2937', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    const rayC = el('line', { stroke: '#1f2937', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    const arcs = el('g', { fill: 'none', stroke: '#f59e0b', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    const arcB = el('path', {}, arcs), arcP = el('path', {}, arcs), arcQ = el('path', {}, arcs);
    const cross = el('g', { fill: '#f59e0b' }, svg);
    const dotP = el('circle', { r: 3.5 }, cross), dotQ = el('circle', { r: 3.5 }, cross);
    const bis = el('line', { stroke: '#dc2626', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
    const marks = el('g', { fill: 'none', stroke: '#2563eb', 'stroke-width': 2 }, svg);
    const m1a = el('path', {}, marks), m1b = el('path', {}, marks), m2a = el('path', {}, marks), m2b = el('path', {}, marks);
    const dotD = el('circle', { r: 4, fill: '#dc2626' }, svg);
    const lblA = text('A', {}, svg), lblB = text('B', {}, svg), lblC = text('C', {}, svg);
    const lblD = text('D', { fill: '#dc2626' }, svg);
    const handles = { A: makeHandle(svg, 'A'), B: makeHandle(svg, 'B'), C: makeHandle(svg, 'C') };

    function setLine(l, p, u, len) {
      l.setAttribute('x1', p.x); l.setAttribute('y1', p.y);
      l.setAttribute('x2', p.x + u.x * len); l.setAttribute('y2', p.y + u.y * len);
    }
    const place = (lbl, x, y) => { lbl.setAttribute('x', x); lbl.setAttribute('y', y + 5); };

    function geom() {
      const { A, B, C } = P;
      const uA = unit(B, A), uC = unit(B, C);
      const sx = uA.x + uC.x, sy = uA.y + uC.y, sl = Math.hypot(sx, sy);
      const w = { x: sx / sl, y: sy / sl };                     // ទិសកន្លះបន្ទាត់ពុះមុំ
      const r = Math.min(55, 0.6 * Math.min(uA.d, uC.d));       // កាំសំណង់
      const Pp = { x: B.x + r * uA.x, y: B.y + r * uA.y };      // ធ្នូ B កាត់ BA
      const Qp = { x: B.x + r * uC.x, y: B.y + r * uC.y };      // ធ្នូ B កាត់ BC
      const D = { x: B.x + r * sx, y: B.y + r * sy };           // ធ្នូពី P និង Q (កាំ r) កាត់គ្នា
      return { A, B, C, uA, uC, sx, sy, w, r, Pp, Qp, D };
    }

    function update() {
      const { A, B, C, uA, uC, sx, sy, w, r, Pp, Qp, D } = geom();

      const L = 500;
      setLine(rayA, B, uA, L); setLine(rayC, B, uC, L); setLine(bis, B, w, L);

      const aA = Math.atan2(uA.y, uA.x), aC = Math.atan2(uC.y, uC.x), aW = Math.atan2(w.y, w.x);
      arcB.setAttribute('d', arcPath(B, r, aA, aC));
      arcP.setAttribute('d', arcPath(Pp, r, Math.atan2(D.y - Pp.y, D.x - Pp.x) - 0.5, Math.atan2(D.y - Pp.y, D.x - Pp.x) + 0.5));
      arcQ.setAttribute('d', arcPath(Qp, r, Math.atan2(D.y - Qp.y, D.x - Qp.x) - 0.5, Math.atan2(D.y - Qp.y, D.x - Qp.x) + 0.5));
      [[dotP, Pp], [dotQ, Qp]].forEach(([d, p]) => { d.setAttribute('cx', p.x); d.setAttribute('cy', p.y); });
      arcs.style.display = cross.style.display = showArcs ? '' : 'none';

      // សញ្ញាមុំស្មើគ្នា: ធ្នូពីរជាន់ក្នុងមុំតូចនីមួយៗ
      const k = Math.min(r * 0.5 + 10, 30);
      m1a.setAttribute('d', arcPath(B, k, aA, aW)); m1b.setAttribute('d', arcPath(B, k + 5, aA, aW));
      m2a.setAttribute('d', arcPath(B, k, aW, aC)); m2b.setAttribute('d', arcPath(B, k + 5, aW, aC));

      dotD.setAttribute('cx', D.x); dotD.setAttribute('cy', D.y);
      place(lblD, D.x + w.x * 16, D.y + w.y * 16);
      place(lblA, A.x + uA.x * 22, A.y + uA.y * 22);
      place(lblC, C.x + uC.x * 22, C.y + uC.y * 22);
      place(lblB, B.x - w.x * 22, B.y - w.y * 22);
      ['A', 'B', 'C'].forEach((n) => { handles[n].setAttribute('cx', P[n].x); handles[n].setAttribute('cy', P[n].y); });

      if (hooks.onUpdate) {
        hooks.onUpdate({ ABC: angleOf(uA, uC), ABD: angleOf(uA, w), DBC: angleOf(w, uC) });
      }
    }

    ['A', 'B', 'C'].forEach((key) => {
      attachDrag(svg, handles[key], (p) => {
        const q = { A: P.A, B: P.B, C: P.C }; q[key] = p;
        if (!valid(q)) return;                 // កុំឱ្យមុំរាបជ្រុល ឬចំណុចត្រូវគ្នា
        P[key] = p; update();
      });
      handles[key].addEventListener('pointerdown', () => replay.stopAnim());
    });

    ctrl = buildControls(labels, () => showArcs,
      () => { replay.stopAnim(); showArcs = !showArcs; update(); },
      () => { replay.stopAnim(); ['A', 'B', 'C'].forEach((n) => { P[n] = { ...INIT[n] }; }); update(); });

    const ang = (from, to) => Math.atan2(to.y - from.y, to.x - from.x);
    replay = makeReplay(hooks, [
      [rayA, rayC],                             // ១. មុំ ABC (កំពូល B)
      [arcB, dotP, dotQ],                       // ២. ធ្នូផ្ចិត B កាត់ BA ត្រង់ P, BC ត្រង់ Q
      [arcP, arcQ, dotD, lblD],                 // ៣. ធ្នូផ្ចិត P, Q កាត់គ្នាត្រង់ D
      [bis, m1a, m1b, m2a, m2b]                 // ៤. កន្លះបន្ទាត់ BD និងសញ្ញាមុំស្មើ
    ], {
      svg,
      before: () => { if (!showArcs) { showArcs = true; update(); ctrl.refresh(); } },
      plans: [
        () => [],
        () => { const g = geom(); const a0 = ang(g.B, g.A);
          return [{ type: 'compass', c: g.B, r: g.r, a0, sweep: shortSweep(a0, ang(g.B, g.C)), reveal: [arcB] }]; },
        () => { const g = geom(), tp = ang(g.Pp, g.D), tq = ang(g.Qp, g.D);
          return [{ type: 'compass', c: g.Pp, r: g.r, a0: tp - 0.5, sweep: 1, reveal: [arcP] },
                  { type: 'compass', c: g.Qp, r: g.r, a0: tq - 0.5, sweep: 1, reveal: [arcQ] }]; },
        () => { const g = geom(), hi = boxRange(g.B, g.w)[1];
          return [{ type: 'ruler', a: g.B, b: { x: g.B.x + g.w.x * hi, y: g.B.y + g.w.y * hi }, reveal: [bis] }]; }
      ]
    });
    container.append(svg, ctrl, replay);
    update();
    return () => replay.destroyAnim();
  }

  /* មេរៀនទី ៣: រង្វង់ចារឹកក្រៅត្រីកោណ — អូសកំពូល A, B, C */
  function mountCircumcircle(container, hooks) {
    const labels = hooks.labels || {};
    const INIT = { A: { x: 100, y: 200 }, B: { x: 290, y: 210 }, C: { x: 185, y: 70 } };   // រង្វង់ចារឹកក្រៅនៅក្នុងស៊ុមពេញ
    const P = { A: { ...INIT.A }, B: { ...INIT.B }, C: { ...INIT.C } };
    const MIN_SIDE = 30, MIN_ANGLE = 10;       // កំហិត: ជ្រុងខ្លីបំផុត / មុំតូចបំផុត (ដឺក្រេ)
    let showAux = true, replay = null, ctrl = null;

    const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
    const deg = (x) => Math.acos(clamp(x, -1, 1)) * 180 / Math.PI;
    // មុំនៅកំពូល p ក្នុងត្រីកោណ (p, q, r)
    const angleAt = (p, q, r) => {
      const a = dist(q, r), b = dist(p, r), c = dist(p, q);
      return deg((b * b + c * c - a * a) / (2 * b * c));
    };
    function circumcenter(A, B, C) {
      const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
      if (Math.abs(d) < 1e-6) return null;
      const a2 = A.x * A.x + A.y * A.y, b2 = B.x * B.x + B.y * B.y, c2 = C.x * C.x + C.y * C.y;
      return {
        x: (a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2 * (A.y - B.y)) / d,
        y: (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / d
      };
    }
    function valid(q) {
      if (dist(q.A, q.B) < MIN_SIDE || dist(q.B, q.C) < MIN_SIDE || dist(q.C, q.A) < MIN_SIDE) return false;
      if (Math.min(angleAt(q.A, q.B, q.C), angleAt(q.B, q.C, q.A), angleAt(q.C, q.A, q.B)) < MIN_ANGLE) return false;
      const o = circumcenter(q.A, q.B, q.C);
      return !!o && o.x >= 0 && o.x <= W && o.y >= 0 && o.y <= H;   // ឱ្យផ្ចិត O នៅក្នុងស៊ុម
    }

    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': labels.aria || 'circumcircle' });
    svg.style.touchAction = 'none';
    drawGrid(svg);

    const circle = el('circle', { fill: 'none', stroke: '#059669', 'stroke-width': 2.5 }, svg);
    const tri = el('polygon', { fill: 'rgba(37,99,235,.08)', stroke: '#1f2937', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    const aux = el('g', {}, svg);
    const bisectors = [0, 1, 2].map(() => el('line', { stroke: '#dc2626', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, aux));
    const radii = [0, 1, 2].map(() => el('line', { stroke: '#f59e0b', 'stroke-width': 2 }, aux));
    const mids = [0, 1, 2].map(() => el('circle', { r: 3.5, fill: '#dc2626' }, aux));
    const dotO = el('circle', { r: 4.5, fill: '#dc2626' }, svg);
    const lblO = text('O', { fill: '#dc2626' }, svg);
    const lblA = text('A', {}, svg), lblB = text('B', {}, svg), lblC = text('C', {}, svg);
    const handles = { A: makeHandle(svg, 'A'), B: makeHandle(svg, 'B'), C: makeHandle(svg, 'C') };

    function update() {
      const { A, B, C } = P;
      const O = circumcenter(A, B, C);
      const R = dist(O, A);

      tri.setAttribute('points', `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`);
      circle.setAttribute('cx', O.x); circle.setAttribute('cy', O.y); circle.setAttribute('r', R);
      dotO.setAttribute('cx', O.x); dotO.setAttribute('cy', O.y);
      lblO.setAttribute('x', O.x + 14); lblO.setAttribute('y', O.y - 8);

      // មេដ្យាទ័រនៃជ្រុង AB, BC, CA (កាត់កែងត្រង់ចំណុចកណ្តាល) និងកាំ OA, OB, OC
      [[A, B], [B, C], [C, A]].forEach(([p, q], i) => {
        const M = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
        const u = unitVec(p, q), nx = -u.y, ny = u.x, L = 500;
        const l = bisectors[i];
        l.setAttribute('x1', M.x - nx * L); l.setAttribute('y1', M.y - ny * L);
        l.setAttribute('x2', M.x + nx * L); l.setAttribute('y2', M.y + ny * L);
        mids[i].setAttribute('cx', M.x); mids[i].setAttribute('cy', M.y);
      });
      [A, B, C].forEach((v, i) => {
        radii[i].setAttribute('x1', O.x); radii[i].setAttribute('y1', O.y);
        radii[i].setAttribute('x2', v.x); radii[i].setAttribute('y2', v.y);
      });
      aux.style.display = showAux ? '' : 'none';

      // ស្លាកកំពូល ដាក់ក្រៅត្រីកោណ (ទិសឆ្ងាយពីចំណុចទម្ងន់)
      const G = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
      [[lblA, A], [lblB, B], [lblC, C]].forEach(([lbl, v]) => {
        const u = unitVec(G, v);
        lbl.setAttribute('x', v.x + u.x * 24); lbl.setAttribute('y', v.y + u.y * 24 + 5);
      });
      ['A', 'B', 'C'].forEach((n) => { handles[n].setAttribute('cx', P[n].x); handles[n].setAttribute('cy', P[n].y); });

      if (hooks.onUpdate) {
        hooks.onUpdate({
          R: R / UNIT,
          OA: dist(O, A) / UNIT, OB: dist(O, B) / UNIT, OC: dist(O, C) / UNIT,
          sBC: dist(B, C) / UNIT, sCA: dist(C, A) / UNIT, sAB: dist(A, B) / UNIT,
          angA: angleAt(A, B, C), angB: angleAt(B, C, A), angC: angleAt(C, A, B)
        });
      }
    }

    ['A', 'B', 'C'].forEach((key) => {
      attachDrag(svg, handles[key], (p) => {
        const q = { A: P.A, B: P.B, C: P.C }; q[key] = p;
        if (!valid(q)) return;                 // ចំណុចជាន់គ្នា / ស្ទើរត្រង់ / O ចេញក្រៅស៊ុម
        P[key] = p; update();
      });
      handles[key].addEventListener('pointerdown', () => replay.stopAnim());
    });

    ctrl = buildControls(labels, () => showAux,
      () => { replay.stopAnim(); showAux = !showAux; update(); },
      () => { replay.stopAnim(); ['A', 'B', 'C'].forEach((n) => { P[n] = { ...INIT[n] }; }); update(); });

    /** មេដ្យាទ័រនៃជ្រុង pq: ឈាន (ម្ជុល p) → ឈាន (ម្ជុល q) កាំស្មើគ្នា គូរធ្នូបណ្តោះអាសន្នកាត់គ្នា → បន្ទាត់គូសមេដ្យាទ័រ */
    function bisectorSegs(p, q, node) {
      const len = dist(p, q), M = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, u = unitVec(p, q), n = { x: -u.y, y: u.x };
      const [lo, hi] = boxRange(M, n);
      const hgt = Math.max(0.12 * len, Math.min(0.45 * len, Math.min(-lo, hi) - 12));
      const r = Math.hypot(len / 2, hgt);
      const I1 = { x: M.x + n.x * hgt, y: M.y + n.y * hgt }, I2 = { x: M.x - n.x * hgt, y: M.y - n.y * hgt };
      const arcAt = (c) => {
        const t1 = Math.atan2(I1.y - c.y, I1.x - c.x), t2 = Math.atan2(I2.y - c.y, I2.x - c.x), d = shortSweep(t1, t2), sg = d < 0 ? -1 : 1;
        return { type: 'compass', c, r, a0: t1 - sg * 0.28, sweep: d + sg * 0.56, temp: { color: '#f59e0b' } };
      };
      return [arcAt(p), arcAt(q), { type: 'ruler', a: { x: M.x + n.x * lo, y: M.y + n.y * lo }, b: { x: M.x + n.x * hi, y: M.y + n.y * hi }, reveal: [node] }];
    }
    replay = makeReplay(hooks, [
      [tri],                                            // ១. ត្រីកោណ ABC
      [bisectors[0], mids[0]],                          // ២. មេដ្យាទ័រនៃជ្រុងទី ១ (AB)
      [bisectors[1], mids[1], bisectors[2], mids[2], dotO, lblO],   // ៣. មេដ្យាទ័រជ្រុងទី ២ (BC) កាត់ត្រង់ O (CA ក៏កាត់ត្រង់ O ដែរ)
      [circle, radii[0], radii[1], radii[2]]            // ៤. រង្វង់ផ្ចិត O កាំ R = OA
    ], {
      svg,
      before: () => { if (!showAux) { showAux = true; update(); ctrl.refresh(); } },
      plans: [
        () => [],
        () => bisectorSegs(P.A, P.B, bisectors[0]),
        () => bisectorSegs(P.B, P.C, bisectors[1]),
        () => { const O = circumcenter(P.A, P.B, P.C);
          return [{ type: 'compass', c: O, r: dist(O, P.A), a0: Math.atan2(P.A.y - O.y, P.A.x - O.x), sweep: TAU, openFrom: 0.25, reveal: [circle] }]; }
      ]
    });
    container.append(svg, ctrl, replay);
    update();
    return () => replay.destroyAnim();
  }

  function unitVec(from, to) {
    const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy) || 1;
    return { x: dx / d, y: dy / d };
  }

  /* មេរៀនដែលមានស្រាប់ ចុះឈ្មោះតាមរបៀបដូចមេរៀនថ្មីៗ */
  Construct2D.register('perp-bisector', withConstructMode(mountPerpExplore, mountPerpConstruct));
  Construct2D.register('angle-bisector', withConstructMode(mountAngleBisector, mountAngleConstruct));
  Construct2D.register('circumcircle', withConstructMode(mountCircumcircle, mountCircumConstruct));

  /* helper រួម សម្រាប់ឯកសារមេរៀនក្នុង lessons/ */
  Construct2D.helpers = {
    W, H, UNIT, MARGIN, el, text, clamp, drawGrid, toSvg, attachDrag, makeHandle, buildControls, arcPath, unitVec, makeReplay, TAU
  };

  global.Construct2D = Construct2D;
})(window);
