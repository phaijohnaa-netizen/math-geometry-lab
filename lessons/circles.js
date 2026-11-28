/* មេរៀនក្រុម «រង្វង់» (core, ថ្នាក់ទី ៨–៩): មុំផ្ចិត/មុំចារឹក + បន្ទាត់ប៉ះនឹងរង្វង់
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp, drawGrid, attachDrag, makeHandle, arcPath, unitVec } = Construct2D.helpers;
  const D = Math.PI / 180;
  const UN = 25;
  const f1 = (x) => x.toFixed(1);
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const setLine = (l, p, q) => { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); };
  const setPt = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  const place = (lbl, x, y) => { lbl.setAttribute('x', x); lbl.setAttribute('y', y + 5); };
  const norm180 = (a) => { const r = ((a % 360) + 360) % 360; return r > 180 ? r - 360 : r; };
  const angleAt = (p, q, r) => {
    const a = dist(q, r), b = dist(p, r), c = dist(p, q);
    return Math.acos(clamp((b * b + c * c - a * a) / (2 * b * c), -1, 1)) / D;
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

  /* =====================================================================
     មេរៀនទី ១: មុំផ្ចិត និងមុំចារឹក (circle-angles)
     ===================================================================== */
  const CA = { O: { x: 200, y: 150 }, R: 100, INIT: { a: 200, b: 310, p: 75 }, MIN_SEP: 15, MIN_P: 10, SNAP: 3 };

  /** តើ P ស្ថិតលើធ្នូតូច AB (មិនរាប់ពេល AB ជាអង្កត់ផ្ចិត) */
  function inMinorArc(a, b, p) {
    const d = norm180(b - a);
    if (Math.abs(Math.abs(d) - 180) < 1e-6) return false;
    const rel = norm180(p - a);
    return d >= 0 ? (rel >= -1e-9 && rel <= d + 1e-9) : (rel <= 1e-9 && rel >= d - 1e-9);
  }
  function caValid(s) {
    return Math.abs(norm180(s.b - s.a)) >= CA.MIN_SEP &&
      Math.abs(norm180(s.p - s.a)) >= CA.MIN_P && Math.abs(norm180(s.p - s.b)) >= CA.MIN_P &&
      !inMinorArc(s.a, s.b, s.p);
  }

  function mountCircleAngles(container, hooks) {
    const L = hooks.labels || {};
    const { O, R } = CA;
    let S = { ...CA.INIT };
    const pt = (deg) => ({ x: O.x + R * Math.cos(deg * D), y: O.y + R * Math.sin(deg * D) });

    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria || 'central and inscribed angles' });
    svg.style.touchAction = 'none';
    drawGrid(svg);
    el('circle', { cx: O.x, cy: O.y, r: R, fill: 'rgba(37,99,235,.04)', stroke: '#1f2937', 'stroke-width': 2.5 }, svg);
    const oa = el('line', { stroke: '#dc2626', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
    const ob = el('line', { stroke: '#dc2626', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
    const pa = el('line', { stroke: '#2563eb', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
    const pb = el('line', { stroke: '#2563eb', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
    const arcO = el('path', { fill: 'rgba(220,38,38,.15)', stroke: '#dc2626', 'stroke-width': 2.5 }, svg);
    const arcP = el('path', { fill: 'none', stroke: '#2563eb', 'stroke-width': 2.5 }, svg);
    const rightMark = el('polyline', { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 2, 'data-kind': 'right-mark' }, svg);
    el('circle', { cx: O.x, cy: O.y, r: 3.5, fill: '#1f2937' }, svg);
    const lO = text('O', {}, svg), lA = text('A', {}, svg), lB = text('B', {}, svg), lP = text('P', {}, svg);
    const tO = text('', { 'font-size': 13, 'font-style': 'normal', fill: '#dc2626', 'font-weight': 700, 'text-anchor': 'middle' }, svg);
    const tP = text('', { 'font-size': 13, 'font-style': 'normal', fill: '#2563eb', 'font-weight': 700, 'text-anchor': 'middle' }, svg);
    const hA = makeHandle(svg, 'A'), hB = makeHandle(svg, 'B'), hP = makeHandle(svg, 'P');
    hP.setAttribute('fill', '#7c3aed');

    function update() {
      const A = pt(S.a), B = pt(S.b), P = pt(S.p);
      setLine(oa, O, A); setLine(ob, O, B); setLine(pa, P, A); setLine(pb, P, B);
      const theta = Math.abs(norm180(S.b - S.a)), apb = angleAt(P, A, B);
      const diameter = Math.abs(theta - 180) < 0.05;
      // ផ្ទៃមុំផ្ចិត (ធ្នូតូច) និងធ្នូមុំចារឹក
      const uA = unitVec(O, A), uB = unitVec(O, B), r1 = 26;
      const sweep = norm180(S.b - S.a) >= 0 ? 1 : 0;
      arcO.setAttribute('d', `M ${O.x} ${O.y} L ${O.x + uA.x * r1} ${O.y + uA.y * r1} A ${r1} ${r1} 0 0 ${sweep} ${O.x + uB.x * r1} ${O.y + uB.y * r1} Z`);
      const vA = unitVec(P, A), vB = unitVec(P, B);
      arcP.setAttribute('d', arcPath(P, 26, Math.atan2(vA.y, vA.x), Math.atan2(vB.y, vB.x)));
      const isRight = Math.abs(apb - 90) <= 1;
      rightMark.style.display = isRight ? '' : 'none';
      arcP.style.display = isRight ? 'none' : '';
      const z = 16;
      rightMark.setAttribute('points', `${P.x + vA.x * z},${P.y + vA.y * z} ${P.x + (vA.x + vB.x) * z},${P.y + (vA.y + vB.y) * z} ${P.x + vB.x * z},${P.y + vB.y * z}`);
      const sx = uA.x + uB.x, sy = uA.y + uB.y, sl = Math.hypot(sx, sy);
      const mdir = sl < 1e-6 ? { x: -uA.y, y: uA.x } : { x: sx / sl, y: sy / sl };
      place(tO, O.x + mdir.x * 46, O.y + mdir.y * 46 - 1);
      tO.textContent = f1(theta) + '°';
      const w = unitVec(P, { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 });
      place(tP, P.x + w.x * 44, P.y + w.y * 44 - 1);
      tP.textContent = f1(apb) + '°';
      [[lA, A], [lB, B], [lP, P]].forEach(([l, v]) => { const u = unitVec(O, v); place(l, v.x + u.x * 22, v.y + u.y * 22); });
      place(lO, O.x - 14, O.y + 22);
      setPt(hA, A); setPt(hB, B); setPt(hP, P);
      if (hooks.onUpdate) {
        hooks.onUpdate({
          aob: theta, apb, twice: 2 * apb,
          eq: `∠AOB = 2 × ∠APB ✓  (${f1(theta)}° = 2 × ${f1(apb)}°)`,
          special: diameter ? (L.diameterNote || 'AB ជាអង្កត់ផ្ចិត ⇒ ∠APB = 90°') : '—'
        }, { theta, apb, diameter });
      }
    }

    function replaceP(s) { const d = norm180(s.b - s.a); s.p = s.a + d / 2 + 180; return s; }
    function angleOf(p) { return Math.atan2(p.y - O.y, p.x - O.x) / D; }
    function tryS(ns) { if (!caValid(ns)) return false; S = ns; update(); return true; }
    attachDrag(svg, hA, (p) => {
      const ns = { ...S, a: angleOf(p) };
      if (Math.abs(Math.abs(norm180(ns.b - ns.a)) - 180) <= CA.SNAP) ns.a = ns.b + 180;      // snap ស្រាលទៅអង្កត់ផ្ចិត
      if (!caValid(ns)) replaceP(ns);
      tryS(ns);
    });
    attachDrag(svg, hB, (p) => {
      const ns = { ...S, b: angleOf(p) };
      if (Math.abs(Math.abs(norm180(ns.b - ns.a)) - 180) <= CA.SNAP) ns.b = ns.a + 180;
      if (!caValid(ns)) replaceP(ns);
      tryS(ns);
    });
    attachDrag(svg, hP, (p) => { tryS({ ...S, p: angleOf(p) }); });

    container.append(svg, resetBar(L, () => { S = { ...CA.INIT }; update(); }));
    update();
  }

  /* =====================================================================
     មេរៀនទី ២: បន្ទាត់ប៉ះនឹងរង្វង់ (circle-tangent)
     ===================================================================== */
  const CT = { O: { x: 200, y: 150 }, R: 50, INIT: { x: 350, y: 100 }, MIN_K: 1.08 };

  /** ចំណុចប៉ះ A, B ពី P ក្រៅរង្វង់ (O, R) — មុខងារសុទ្ធ */
  function tangentPoints(O, R, P) {
    const d = dist(O, P), al = Math.atan2(P.y - O.y, P.x - O.x), ph = Math.acos(R / d);
    return [{ x: O.x + R * Math.cos(al + ph), y: O.y + R * Math.sin(al + ph) }, { x: O.x + R * Math.cos(al - ph), y: O.y + R * Math.sin(al - ph) }];
  }

  function mountCircleTangent(container, hooks) {
    const L = hooks.labels || {};
    const { O, R } = CT;
    let P = { ...CT.INIT };

    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria || 'tangent lines to a circle' });
    svg.style.touchAction = 'none';
    drawGrid(svg);
    el('circle', { cx: O.x, cy: O.y, r: R, fill: 'rgba(37,99,235,.06)', stroke: '#1f2937', 'stroke-width': 2.5 }, svg);
    const op = el('line', { stroke: '#9ca3af', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    const oa = el('line', { stroke: '#f59e0b', 'stroke-width': 2.5 }, svg);
    const ob = el('line', { stroke: '#f59e0b', 'stroke-width': 2.5 }, svg);
    const ta = el('line', { stroke: '#dc2626', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    const tb = el('line', { stroke: '#dc2626', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    const arcP = el('path', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2.5 }, svg);
    const rmA = el('polyline', { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 2, 'data-kind': 'right-mark' }, svg);
    const rmB = el('polyline', { fill: 'rgba(5,150,105,.15)', stroke: '#059669', 'stroke-width': 2, 'data-kind': 'right-mark' }, svg);
    const rmP = el('polyline', { fill: 'none', stroke: '#7c3aed', 'stroke-width': 2, 'data-kind': 'right-mark-p' }, svg);
    const dotA = el('circle', { r: 4, fill: '#dc2626' }, svg), dotB = el('circle', { r: 4, fill: '#dc2626' }, svg);
    el('circle', { cx: O.x, cy: O.y, r: 3.5, fill: '#1f2937' }, svg);
    const lO = text('O', {}, svg), lA = text('A', {}, svg), lB = text('B', {}, svg), lP = text('P', {}, svg);
    const tP = text('', { 'font-size': 13, 'font-style': 'normal', fill: '#7c3aed', 'font-weight': 700, 'text-anchor': 'middle' }, svg);
    const hP = makeHandle(svg, 'P');
    hP.setAttribute('fill', '#7c3aed');

    function corner(V, Q, S2, z, node) {                      // សញ្ញាមុំកែងត្រង់ V រវាង VQ និង VS2
      const u = unitVec(V, Q), v = unitVec(V, S2);
      node.setAttribute('points', `${V.x + u.x * z},${V.y + u.y * z} ${V.x + (u.x + v.x) * z},${V.y + (u.y + v.y) * z} ${V.x + v.x * z},${V.y + v.y * z}`);
    }
    function update() {
      const [A, B] = tangentPoints(O, R, P);
      const d = dist(O, P), pa = dist(P, A), pb = dist(P, B);
      setLine(op, O, P); setLine(oa, O, A); setLine(ob, O, B); setLine(ta, P, A); setLine(tb, P, B);
      setPt(dotA, A); setPt(dotB, B);
      corner(A, O, P, 11, rmA); corner(B, O, P, 11, rmB);
      const apb = angleAt(P, A, B);
      const vA = unitVec(P, A), vB = unitVec(P, B);
      arcP.setAttribute('d', arcPath(P, 30, Math.atan2(vA.y, vA.x), Math.atan2(vB.y, vB.x)));
      const isRight = Math.abs(apb - 90) <= 1;
      rmP.style.display = isRight ? '' : 'none';
      corner(P, A, B, 16, rmP);
      const w = unitVec(P, O);
      place(tP, P.x + w.x * 52, P.y + w.y * 52 - 1);
      tP.textContent = f1(apb) + '°';
      place(lP, P.x - w.x * 20, P.y - w.y * 20);
      [[lA, A], [lB, B]].forEach(([l, v]) => { const u = unitVec(O, v); place(l, v.x + u.x * 18, v.y + u.y * 18); });
      place(lO, O.x - 14, O.y + 22);
      setPt(hP, P);
      if (hooks.onUpdate) {
        hooks.onUpdate({
          R: R / UN, OP: d / UN, PA: pa / UN, PB: pb / UN,
          OAP: angleAt(A, O, P), OBP: angleAt(B, O, P), APB: apb,
          eq: `PA = PB = ${f1(pa / UN)} ✓`
        }, { k: d / R, OP: d, R, apb });
      }
    }
    attachDrag(svg, hP, (p) => {
      if (dist(O, p) < CT.MIN_K * R) return;                  // P ត្រូវនៅក្រៅរង្វង់
      P = p; update();
    });
    container.append(svg, resetBar(L, () => { P = { ...CT.INIT }; update(); }));
    update();
  }

  /* ---------- ចុះឈ្មោះ ---------- */
  Construct2D.register('circle-angles', mountCircleAngles);
  Construct2D.register('circle-tangent', mountCircleTangent);

  GeoLab.extendI18n('km', {
    figAria: {
      'circle-angles': 'មុំផ្ចិត ∠AOB និងមុំចារឹក ∠APB៖ អូស A, B, P លើរង្វង់',
      'circle-tangent': 'បន្ទាត់ប៉ះ PA និង PB ពីចំណុច P ក្រៅរង្វង់ផ្ចិត O'
    }
  });

  /* ---------- មេរៀន ---------- */
  GeoLab.registerLesson({
    id: 'circle-angles', section: '2d', category: 'circles', grade: { from: 8, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ទាញ A, B ឱ្យ AB ជាអង្កត់ផ្ចិត ដើម្បីបានមុំចារឹក $\\angle APB = 90^{\\circ}\\ (\\pm 2^{\\circ})$' }, test: (r) => Math.abs(r.apb - 90) <= 2 },
      { text: { km: 'ទាញ A, B ឱ្យបានមុំផ្ចិត $\\angle AOB = 120^{\\circ}\\ (\\pm 2^{\\circ})$ ហើយសង្កេតមុំចារឹក $60^{\\circ}$' }, test: (r) => Math.abs(r.theta - 120) <= 2 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញ A, B (លើរង្វង់) និង P (លើធ្នូធំ)។ ជិតអង្កត់ផ្ចិត វាជាប់ (snap) ស្រាលៗ',
        rows: [
          { key: 'aob', label: 'មុំផ្ចិត $\\angle AOB$', unit: '°' }, { key: 'apb', label: 'មុំចារឹក $\\angle APB$', unit: '°' },
          { key: 'twice', label: '$2 \\times \\angle APB$', unit: '°' }, { key: 'eq', label: 'ផ្ទៀងផ្ទាត់' }, { key: 'special', label: 'ករណីពិសេស' }
        ],
        notes: ['$\\angle AOB = 2 \\times \\angle APB$ ជានិច្ច ពេល P នៅលើធ្នូធំ AB']
      }
    },
    text: {
      km: {
        title: 'មុំផ្ចិត និងមុំចារឹកក្នុងរង្វង់',
        intro: 'មុំផ្ចិត $\\angle AOB$ មានកំពូលត្រង់ផ្ចិត O ហើយមុំចារឹក $\\angle APB$ មានកំពូល P នៅលើរង្វង់ ដោយឆ្លុះមើលធ្នូ AB ដូចគ្នា។ ចូរទាញ A, B, P ហើយប្រៀបធៀបមុំទាំងពីរ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'ទាញ A ឬ B ដើម្បីប្តូរមុំផ្ចិត $\\angle AOB$ (ពណ៌ក្រហម) ហើយទាញ P ដើម្បីប្តូរទីតាំងមុំចារឹក $\\angle APB$ (ពណ៌ខៀវ) លើធ្នូធំ។',
          'ប្រៀបធៀប៖ $\\angle AOB$ តែងតែស្មើ $2 \\times \\angle APB$។ ទាញ P ទៅកន្លែងផ្សេង មុំចារឹកមិនប្តូរទេ។',
          'ទាញឱ្យ AB ឆ្លងកាត់ផ្ចិត O (អង្កត់ផ្ចិត) ហើយសង្កេត $\\angle APB = 90^{\\circ}$។'
        ],
        property: 'លក្ខណៈ៖ មុំចារឹកស្មើកន្លះមុំផ្ចិតដែលឆ្លុះមើលធ្នូតែមួយ ហើយមុំចារឹកឆ្លុះមើលអង្កត់ផ្ចិតស្មើ $90^{\\circ}$។',
        facts: [
          ['មុំផ្ចិត', 'កំពូលនៅផ្ចិត O · ស្មើរង្វាស់ធ្នូដែលវាឆ្លុះមើល'],
          ['មុំចារឹក', 'កំពូលនៅលើរង្វង់ · ស្មើកន្លះរង្វាស់ធ្នូ'],
          ['ទំនាក់ទំនង', '$\\angle AOB = 2 \\times \\angle APB$'],
          ['មុំចារឹកឆ្លុះមើលធ្នូតែមួយ', 'ស្មើគ្នា (P ទីតាំងណាក៏បាន)'],
          ['មុំចារឹកឆ្លុះមើលអង្កត់ផ្ចិត', '$90^{\\circ}$ (មុំកែង)']
        ],
        summary: [
          '$\\angle AOB = 2 \\times \\angle APB$ និង $\\angle APB = \\frac{1}{2}\\ \\angle AOB$។',
          'មុំចារឹកពីរដែលឆ្លុះមើលធ្នូតែមួយ ស្មើគ្នា។',
          'ឧទាហរណ៍ $\\angle AOB = 120^{\\circ}$ នោះ $\\angle APB = 60^{\\circ}$។ បើ AB ជាអង្កត់ផ្ចិត $\\angle AOB = 180^{\\circ}$ នោះ $\\angle APB = 90^{\\circ}$។'
        ],
        realLife: 'អ្នកមើលអង្គុយលើគន្លងរង្វង់ជុំវិញកីឡាដ្ឋាន ឃើញទ្វារបាល់ក្រោមមុំចារឹកដូចគ្នា ទោះអង្គុយទីតាំងណាលើធ្នូតែមួយក៏ដោយ។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'circle-tangent', section: '2d', category: 'circles', grade: { from: 8, to: 9 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ទាញ P ឱ្យ $OP = 2R\\ (\\pm 0.15R)$ ដើម្បីសង្កេត $\\angle APB = 60^{\\circ}$' }, test: (r) => Math.abs(r.OP - 2 * r.R) <= 0.15 * r.R },
      { text: { km: 'ទាញ P ឱ្យបន្ទាត់ប៉ះ PA កែងនឹង $PB\\ (\\angle APB = 90^{\\circ} \\pm 2^{\\circ})$' }, test: (r) => Math.abs(r.apb - 90) <= 2 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញចំណុច P (ក្រៅរង្វង់) បន្ទាត់ប៉ះ PA, PB ត្រូវបានគូសដោយស្វ័យប្រវត្តិ',
        rows: [
          { key: 'R', label: 'កាំ $R = OA = OB$', unit: ' ឯកតា' }, { key: 'OP', label: 'ចម្ងាយ OP', unit: ' ឯកតា' },
          { key: 'PA', label: 'PA', unit: ' ឯកតា' }, { key: 'PB', label: 'PB', unit: ' ឯកតា' },
          { key: 'OAP', label: '$\\angle OAP$', unit: '°' }, { key: 'OBP', label: '$\\angle OBP$', unit: '°' }, { key: 'APB', label: '$\\angle APB$', unit: '°' },
          { key: 'eq', label: 'ផ្ទៀងផ្ទាត់' }
        ],
        notes: ['កាំ $OA \\perp PA$ និង $OB \\perp PB$ ជានិច្ច ហើយ $PA = PB$']
      }
    },
    text: {
      km: {
        title: 'បន្ទាត់ប៉ះនឹងរង្វង់',
        intro: 'បន្ទាត់ប៉ះរង្វង់ប៉ះរង្វង់ត្រង់ចំណុចតែមួយ។ ពីចំណុច P ក្រៅរង្វង់ អាចគូសបន្ទាត់ប៉ះបានពីរ គឺ PA និង PB។ ចូរទាញ P ហើយសង្កេត។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'ទាញចំណុច P នៅក្រៅរង្វង់ ហើយមើលចំណុចប៉ះ A និង B។',
          'សង្កេតសញ្ញាមុំកែងត្រង់ A និង B៖ កាំ $OA \\perp PA$ និង $OB \\perp PB$។',
          'ប្រៀបធៀប PA និង PB ព្រមទាំងមុំ $\\angle APB$។ ពេល $OP = 2R$ មុំ $\\angle APB = 60^{\\circ}$។'
        ],
        property: 'លក្ខណៈ៖ បន្ទាត់ប៉ះកែងនឹងកាំត្រង់ចំណុចប៉ះ ហើយបន្ទាត់ប៉ះពីរពីចំណុចតែមួយក្រៅរង្វង់មានប្រវែងស្មើគ្នា $PA = PB$។',
        facts: [
          ['$OA \\perp PA$', 'កាំកែងនឹងបន្ទាត់ប៉ះត្រង់ A'],
          ['$PA = PB$', 'ប្រវែងបន្ទាត់ប៉ះស្មើគ្នា'],
          ['PA', '$\\sqrt{OP^2 - R^2}$'],
          ['$\\angle APB$', '$2 \\times \\arcsin (\\frac{R}{OP})$'],
          ['$OP = 2R$', '$\\angle APB = 60^{\\circ}$']
        ],
        summary: [
          '$PA^2 = OP^2 - R^2$ (ទ្រឹស្តីបទពីតាហ្គ័រក្នុងត្រីកោណកែង OAP)។',
          'OP ជាអ័ក្សឆ្លុះនៃរូប ដូច្នេះ $PA = PB$ និង OP ពុះមុំ $\\angle APB$។',
          'ឧទាហរណ៍ $R = 2$ និង $OP = 4$៖ $PA = \\sqrt{16 - 4} = \\sqrt{12} \\approx 3.5$ ហើយ $\\angle APB = 60^{\\circ}$។'
        ],
        realLife: 'ខ្សែក្រវ៉ាត់ជុំវិញកង់ និងផ្លូវបត់ជុំវិញរង្វង់មូល៖ ផ្លូវត្រង់ប៉ះរង្វង់ត្រង់ចំណុចប៉ះ ហើយកែងនឹងកាំ ដូចជាខ្សែស្ព្រីងប៉ះកង់។'
      }
    }
  });

  /* ---------- English (EN) ---------- */
  GeoLab.extendI18n('en', {
    figAria: {
      'circle-angles': 'Central angle ∠AOB and inscribed angle ∠APB: drag A, B and P on the circle',
      'circle-tangent': 'Tangents PA and PB from the point P outside the circle with centre O'
    },
    figToggle: {
      'circle-angles': { diameterNote: 'AB is a diameter ⇒ ∠APB = 90°' }
    }
  });

  GeoLab.extendLesson('en', 'circle-angles', {
    challenges: [
      'Drag A and B so that AB is a diameter, giving an inscribed angle $\\angle APB = 90^{\\circ}\\ (\\pm 2^{\\circ})$',
      'Drag A and B to make a central angle $\\angle AOB = 120^{\\circ}\\ (\\pm 2^{\\circ})$ and observe the inscribed angle $60^{\\circ}$'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag A and B (on the circle) and P (on the major arc). Near a diameter it snaps lightly',
      rows: [
        { key: 'aob', label: 'Central angle $\\angle AOB$', unit: '°' }, { key: 'apb', label: 'Inscribed angle $\\angle APB$', unit: '°' },
        { key: 'twice', label: '$2 \\times \\angle APB$', unit: '°' }, { key: 'eq', label: 'Check' }, { key: 'special', label: 'Special case' }
      ],
      notes: ['$\\angle AOB = 2 \\times \\angle APB$ always, while P is on the major arc AB']
    },
    text: {
      title: 'Central and inscribed angles in a circle',
      intro: 'The central angle $\\angle AOB$ has its vertex at the centre O, and the inscribed angle $\\angle APB$ has its vertex P on the circle, both standing on the same arc AB. Drag A, B and P and compare the two angles.',
      stepsTitle: 'How to observe',
      steps: [
        'Drag A or B to change the central angle $\\angle AOB$ (red), and drag P to change the position of the inscribed angle $\\angle APB$ (blue) on the major arc.',
        'Compare: $\\angle AOB$ is always equal to $2 \\times \\angle APB$. Moving P elsewhere does not change the inscribed angle.',
        'Make AB pass through the centre O (a diameter) and observe $\\angle APB = 90^{\\circ}$.'
      ],
      property: 'Property: an inscribed angle is half of the central angle standing on the same arc, and an inscribed angle standing on a diameter is $90^{\\circ}$.',
      facts: [
        ['Central angle', 'vertex at the centre O · equals the measure of its arc'],
        ['Inscribed angle', 'vertex on the circle · equals half the measure of its arc'],
        ['Relationship', '$\\angle AOB = 2 \\times \\angle APB$'],
        ['Inscribed angles on the same arc', 'equal (P anywhere)'],
        ['Inscribed angle on a diameter', '$90^{\\circ}$ (a right angle)']
      ],
      summary: [
        '$\\angle AOB = 2 \\times \\angle APB$ and $\\angle APB = \\frac{1}{2}\\ \\angle AOB$.',
        'Two inscribed angles standing on the same arc are equal.',
        'Example $\\angle AOB = 120^{\\circ}$ gives $\\angle APB = 60^{\\circ}$. If AB is a diameter, $\\angle AOB = 180^{\\circ}$ and $\\angle APB = 90^{\\circ}$.'
      ],
      realLife: 'Spectators seated on a circle around a stadium see the goal posts under the same inscribed angle, wherever they sit on the same arc.'
    }
  });

  GeoLab.extendLesson('en', 'circle-tangent', {
    challenges: [
      'Drag P so that $OP = 2R\\ (\\pm 0.15R)$ and observe $\\angle APB = 60^{\\circ}$',
      'Drag P so that the tangent PA is perpendicular to $PB\\ (\\angle APB = 90^{\\circ} \\pm 2^{\\circ})$'
    ],
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag point P (outside the circle). The tangents PA and PB are drawn automatically',
      rows: [
        { key: 'R', label: 'Radius $R = OA = OB$', unit: ' units' }, { key: 'OP', label: 'Distance OP', unit: ' units' },
        { key: 'PA', label: 'PA', unit: ' units' }, { key: 'PB', label: 'PB', unit: ' units' },
        { key: 'OAP', label: '$\\angle OAP$', unit: '°' }, { key: 'OBP', label: '$\\angle OBP$', unit: '°' }, { key: 'APB', label: '$\\angle APB$', unit: '°' },
        { key: 'eq', label: 'Check' }
      ],
      notes: ['The radius $OA \\perp PA$ and $OB \\perp PB$ always, and $PA = PB$']
    },
    text: {
      title: 'Tangents to a circle',
      intro: 'A tangent touches a circle at exactly one point. From a point P outside the circle two tangents can be drawn, PA and PB. Drag P and observe.',
      stepsTitle: 'How to observe',
      steps: [
        'Drag the point P outside the circle and look at the points of contact A and B.',
        'Look at the right-angle marks at A and B: the radius $OA \\perp PA$ and $OB \\perp PB$.',
        'Compare PA and PB and the angle $\\angle APB$. When $OP = 2R,\\ \\angle APB = 60^{\\circ}$.'
      ],
      property: 'Property: a tangent is perpendicular to the radius at the point of contact, and the two tangents from one external point are equal in length: $PA = PB$.',
      facts: [
        ['$OA \\perp PA$', 'the radius is perpendicular to the tangent at A'],
        ['$PA = PB$', 'the tangent lengths are equal'],
        ['PA', '$\\sqrt{OP^2 - R^2}$'],
        ['$\\angle APB$', '$2 \\times \\arcsin (\\frac{R}{OP})$'],
        ['$OP = 2R$', '$\\angle APB = 60^{\\circ}$']
      ],
      summary: [
        '$PA^2 = OP^2 - R^2$ (Pythagoras’ theorem in the right-angled triangle OAP).',
        'OP is an axis of symmetry of the figure, so $PA = PB$ and OP bisects $\\angle APB$.',
        'Example $R = 2$ and $OP = 4$: $PA = \\sqrt{16 - 4} = \\sqrt{12} \\approx 3.5$ and $\\angle APB = 60^{\\circ}$.'
      ],
      realLife: 'A belt around a wheel and a road curving around a roundabout: the straight section touches the circle at the point of contact and is perpendicular to the radius, like a spring touching a wheel.'
    }
  });
})();
