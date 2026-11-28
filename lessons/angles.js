/* មេរៀនក្រុម «មុំ និងបន្ទាត់» (ថ្នាក់ទី ៧–៨): ប្រភេទមុំទាំងអស់ + បន្ទាត់ស្រប/បន្ទាត់កាត់ទទឹង
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, Construct2D.helpers) */
(function () {
  'use strict';

  const H = Construct2D.helpers;
  const { W, H: HT, el, text, clamp, drawGrid, attachDrag, makeHandle, buildControls } = H;
  const D = Math.PI / 180;
  const fmt = (x) => x.toFixed(1);
  const KH_FONT = 'var(--font-body)';                     // អក្សរខ្មែរលើ SVG ប្រើ Battambang

  /* =====================================================================
     មេរៀនទី ១: ប្រភេទមុំទាំងអស់ (angle-types)
     ===================================================================== */
  const AT = { O: { x: 140, y: 155 }, R: 110, INIT: 50, SNAP: 3, PAST: 45, SPECIAL: [0, 90, 180, 270, 360] };
  const AT_COLOR = { zero: '#6b7280', acute: '#2563eb', right: '#dc2626', obtuse: '#7c3aed', straight: '#059669', reflex: '#d97706', full: '#6b7280' };

  function classify(t) {                                  // t គឺតម្លៃបានបង្គត់ ១ ខ្ទង់ (ស៊ីគ្នាជាមួយអ្វីដែលបង្ហាញ)
    if (t === 0) return 'zero';
    if (t < 90) return 'acute';
    if (t === 90) return 'right';
    if (t < 180) return 'obtuse';
    if (t === 180) return 'straight';
    if (t < 360) return 'reflex';
    return 'full';
  }

  function mountAngleTypes(container, hooks) {
    const L = hooks.labels || {};
    const types = L.types || {}, rules = L.rules || {};
    const O = AT.O;
    const pt = (deg, r) => ({ x: O.x + r * Math.cos(deg * D), y: O.y - r * Math.sin(deg * D) });
    let theta = AT.INIT, showArcs = true;

    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria || 'angle types' });
    svg.style.touchAction = 'none';
    drawGrid(svg);

    const guides = el('g', { stroke: '#9ca3af', 'stroke-width': 1, 'stroke-dasharray': '3 4' }, svg);
    [90, 180, 270].forEach((a) => {
      const q = pt(a, AT.R + 14);
      el('line', { x1: O.x, y1: O.y, x2: q.x, y2: q.y }, guides);
    });
    const wedge = el('path', { 'stroke-width': 2 }, svg);
    const full = el('circle', { cx: O.x, cy: O.y, r: 34, 'stroke-width': 2 }, svg);
    const square = el('polyline', { fill: 'none', 'stroke-width': 2 }, svg);
    const comp = el('path', { fill: 'none', stroke: '#d97706', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, svg);
    const supp = el('path', { fill: 'none', stroke: '#059669', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, svg);
    const ray1 = el('line', { x1: O.x, y1: O.y, x2: O.x + AT.R + 14, y2: O.y, stroke: '#1f2937', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    const ray2 = el('line', { 'stroke-width': 3.5, 'stroke-linecap': 'round' }, svg);
    el('circle', { cx: O.x, cy: O.y, r: 4, fill: '#1f2937' }, svg);
    text('O', {}, svg).setAttribute('x', O.x - 14); svg.lastChild.setAttribute('y', O.y + 20);
    const lblTheta = text('θ', { 'font-size': 15 }, svg);
    const lblName = text('', { 'font-style': 'normal', 'font-size': 17, 'text-anchor': 'end', x: W - 14, y: 32, 'font-weight': 700 }, svg);
    lblName.style.fontFamily = KH_FONT;
    const lblVal = text('', { 'text-anchor': 'end', x: W - 14, y: 54, 'font-size': 15 }, svg);
    const handle = makeHandle(svg, 'θ');

    function update() {
      const tr = Math.round(theta * 10) / 10;              // តម្លៃដែលបង្ហាញ
      const id = classify(tr), color = AT_COLOR[id];
      const end = pt(theta, AT.R + 14), hp = pt(theta, AT.R);
      ray2.setAttribute('x1', O.x); ray2.setAttribute('y1', O.y);
      ray2.setAttribute('x2', end.x); ray2.setAttribute('y2', end.y); ray2.setAttribute('stroke', color);
      handle.setAttribute('cx', hp.x); handle.setAttribute('cy', hp.y); handle.setAttribute('fill', color);

      // ផ្ទៃមុំ (wedge) — ពី 0° ទៅ θ ច្រាសទ្រនិចនាឡិកា
      const isFull = tr >= 360, isZero = tr <= 0;
      wedge.style.display = isFull || isZero ? 'none' : '';
      full.style.display = isFull ? '' : 'none';
      [wedge, full].forEach((e) => { e.setAttribute('fill', color); e.setAttribute('fill-opacity', 0.15); e.setAttribute('stroke', color); });
      if (!isFull && !isZero) {
        const a = pt(0, 34), b = pt(theta, 34);
        wedge.setAttribute('d', `M ${O.x} ${O.y} L ${a.x} ${a.y} A 34 34 0 ${theta > 180 ? 1 : 0} 0 ${b.x} ${b.y} Z`);
      }
      // សញ្ញាមុំកែង
      const s = 18;
      square.style.display = id === 'right' ? '' : 'none';
      square.setAttribute('stroke', color);
      square.setAttribute('points', `${O.x + s},${O.y} ${O.x + s},${O.y - s} ${O.x},${O.y - s}`);

      // មុំបំពេញ (θ→90°) និងមុំបន្ថែម (θ→180°)
      const arc = (e, r, to, on) => {
        e.style.display = on ? '' : 'none';
        if (!on) return;
        const a = pt(theta, r), b = pt(to, r);
        e.setAttribute('d', `M ${a.x} ${a.y} A ${r} ${r} 0 0 0 ${b.x} ${b.y}`);
      };
      arc(comp, 62, 90, showArcs && tr < 90);
      arc(supp, 78, 180, showArcs && tr < 180);

      const m = pt(theta / 2, 50);
      lblTheta.setAttribute('x', m.x); lblTheta.setAttribute('y', m.y + 5);
      lblTheta.style.display = isZero || isFull ? 'none' : '';
      lblName.textContent = types[id] || id; lblName.setAttribute('fill', color);
      lblVal.textContent = `θ = ${fmt(tr)}°`;

      if (hooks.onUpdate) {
        hooks.onUpdate({
          theta: `${fmt(tr)}°`, type: types[id] || id, rule: rules[id] || '',
          comp: tr <= 90 ? `${fmt(90 - tr)}°` : '—',
          supp: tr <= 180 ? `${fmt(180 - tr)}°` : '—'
        }, { theta: tr });
      }
    }

    attachDrag(svg, handle, (p) => {
      const dx = p.x - O.x, dy = O.y - p.y;
      if (Math.hypot(dx, dy) < 10) return;                 // ជិតកំពូល O ពេក
      let raw = Math.atan2(dy, dx) / D;
      if (raw < 0) raw += 360;
      const diff = raw - theta;
      // ឆ្លងបន្ទាត់ 0°/360° ក្នុងការអូសតែមួយ → ឈប់ត្រង់ចុង (0° ឬ 360°); បើផុត ៤៥° ហួសចុង ទើបទទួលទីតាំងថ្មី
      if (diff > 180) raw = raw >= 360 - AT.PAST ? 0 : raw;
      else if (diff < -180) raw = raw <= AT.PAST ? 360 : raw;
      AT.SPECIAL.forEach((s) => { if (Math.abs(raw - s) <= AT.SNAP) raw = s; });   // snap ស្រាល
      theta = raw;
      update();
    });

    const bar = buildControls(L, () => showArcs,
      () => { showArcs = !showArcs; update(); },
      () => { theta = AT.INIT; showArcs = true; update(); });
    container.append(svg, bar);
    update();
  }

  /* =====================================================================
     មេរៀនទី ២: បន្ទាត់ស្រប និងបន្ទាត់កាត់ទទឹង (parallel-transversal)
     ===================================================================== */
  const PT = { C: { x: 200, y: 150 }, GAP: 55, LEN: 130, PHI0: 70, PHI_MIN: 30, PHI_MAX: 150, RAD: 28 };
  const PT_PAIRS = {            // គូមុំតាមប្រភេទ (ក្នុងលេខ 1–8) និងទំនាក់ទំនង: 'eq' ស្មើ, 'sum' ផលបូក 180°
    'alt-in':  { rel: 'eq',  pairs: [[3, 6], [4, 5]] },
    'alt-out': { rel: 'eq',  pairs: [[1, 8], [2, 7]] },
    corr:      { rel: 'eq',  pairs: [[1, 5], [2, 6], [3, 7], [4, 8]] },
    'co-in':   { rel: 'sum', pairs: [[3, 5], [4, 6]] },
    vert:      { rel: 'eq',  pairs: [[1, 4], [2, 3], [5, 8], [6, 7]] }
  };
  const PT_ORDER = ['alt-in', 'alt-out', 'corr', 'co-in', 'vert'];
  const PT_COLORS = ['#2563eb', '#dc2626', '#059669', '#d97706'];

  function mountParallel(container, hooks) {
    const L = hooks.labels || {};
    const names = L.pairNames || {};
    const { C, GAP, LEN, RAD } = PT;
    let phi = PT.PHI0, sel = 'alt-in';

    const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria || 'parallel lines and transversal' });
    svg.style.touchAction = 'none';
    drawGrid(svg);

    const y1 = C.y - GAP, y2 = C.y + GAP;
    // បន្ទាត់ស្រប d1, d2 (ព្រួញស្របលើចុងស្តាំ)
    [y1, y2].forEach((y, i) => {
      el('line', { x1: 14, y1: y, x2: W - 14, y2: y, stroke: '#1f2937', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
      el('polyline', { points: `${W - 46},${y - 6} ${W - 38},${y} ${W - 46},${y + 6}`, fill: 'none', stroke: '#1f2937', 'stroke-width': 2 }, svg);
      const lb = text('d', { x: 26, y: y - 10, 'font-size': 16 }, svg);
      el('tspan', { 'font-size': 10, dy: 4 }, lb).textContent = String(i + 1);
    });

    const wedges = [], nums = [], arcs = [];
    for (let k = 1; k <= 8; k++) {
      wedges.push(el('path', { stroke: '#9ca3af', 'stroke-width': 1, fill: '#9ca3af', 'fill-opacity': 0.08 }, svg));
      nums.push(text(String(k), { 'font-size': 13, 'font-style': 'normal' }, svg));
    }
    const tLine = el('line', { stroke: '#7c3aed', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    const tLbl = text('t', { fill: '#7c3aed' }, svg);
    const dots = [el('circle', { r: 4, fill: '#7c3aed' }, svg), el('circle', { r: 4, fill: '#7c3aed' }, svg)];
    const handle = makeHandle(svg, 't');
    handle.setAttribute('fill', '#7c3aed');

    function sizes() { return [180 - phi, phi, phi, 180 - phi].concat([180 - phi, phi, phi, 180 - phi]); }   // ∠1..∠8
    function sector(k) {                                   // [ចាប់ផ្តើម, ចប់] ជាដឺក្រេ ច្រាសទ្រនិចនាឡិកា
      return [[phi, 180], [0, phi], [180, phi + 180], [phi + 180, 360]][(k - 1) % 4];
    }

    function update() {
      const ux = Math.cos(phi * D), uy = -Math.sin(phi * D);            // ទិស t (ឡើងលើ)
      const P = { x: C.x + (GAP / Math.sin(phi * D)) * ux, y: y1 };     // t ∩ d1
      const Q = { x: C.x - (GAP / Math.sin(phi * D)) * ux, y: y2 };     // t ∩ d2
      tLine.setAttribute('x1', C.x - ux * LEN); tLine.setAttribute('y1', C.y - uy * LEN);
      tLine.setAttribute('x2', C.x + ux * LEN); tLine.setAttribute('y2', C.y + uy * LEN);
      handle.setAttribute('cx', C.x + ux * LEN); handle.setAttribute('cy', C.y + uy * LEN);
      tLbl.setAttribute('x', C.x - ux * (LEN + 14)); tLbl.setAttribute('y', C.y - uy * (LEN + 14) + 5);
      [P, Q].forEach((p, i) => { dots[i].setAttribute('cx', p.x); dots[i].setAttribute('cy', p.y); });

      // ពណ៌គូមុំដែលបានជ្រើស (គូនីមួយៗពណ៌ផ្សេងគ្នា)
      const color = {};
      PT_PAIRS[sel].pairs.forEach((pr, i) => pr.forEach((k) => { color[k] = PT_COLORS[i]; }));
      for (let k = 1; k <= 8; k++) {
        const c = k <= 4 ? P : Q, [a0, a1] = sector(k);
        const s = c.x + RAD * Math.cos(a0 * D), sy = c.y - RAD * Math.sin(a0 * D);
        const e = c.x + RAD * Math.cos(a1 * D), ey = c.y - RAD * Math.sin(a1 * D);
        const w = wedges[k - 1];
        w.setAttribute('d', `M ${c.x} ${c.y} L ${s} ${sy} A ${RAD} ${RAD} 0 0 0 ${e} ${ey} Z`);
        const col = color[k];
        w.setAttribute('fill', col || '#9ca3af'); w.setAttribute('fill-opacity', col ? 0.45 : 0.08);
        w.setAttribute('stroke', col || '#9ca3af'); w.setAttribute('stroke-width', col ? 2 : 1);
        const mid = (a0 + a1) / 2;
        nums[k - 1].setAttribute('x', c.x + (RAD + 13) * Math.cos(mid * D));
        nums[k - 1].setAttribute('y', c.y - (RAD + 13) * Math.sin(mid * D) + 5);
        nums[k - 1].setAttribute('fill', col || '#6b7280');
        nums[k - 1].setAttribute('font-weight', col ? 700 : 400);
      }

      if (hooks.onUpdate) {
        const sz = sizes(), def = PT_PAIRS[sel], out = { sel: names[sel] || sel, phi: `${fmt(phi)}°` };
        for (let i = 0; i < 4; i++) {
          const pr = def.pairs[i];
          if (!pr) { out['p' + (i + 1)] = '—'; continue; }
          const a = sz[pr[0] - 1], b = sz[pr[1] - 1];
          const ok = def.rel === 'eq' ? Math.abs(a - b) < 1e-9 : Math.abs(a + b - 180) < 1e-9;
          out['p' + (i + 1)] = `∠${pr[0]} = ${fmt(a)}° , ∠${pr[1]} = ${fmt(b)}°` +
            (def.rel === 'eq' ? '' : ` → ${fmt(a + b)}°`) + (ok ? ' ✓' : ' ✗');
        }
        out.rel = def.rel === 'eq' ? (L.relEq || 'equal') : (L.relSum || 'sum = 180°');
        hooks.onUpdate(out, { phi, sel });
      }
    }

    attachDrag(svg, handle, (p) => {                       // អូសចុង t ដើម្បីប្តូរទ្រេត
      const dx = p.x - C.x, dy = C.y - p.y;
      if (dy <= 0) return;                                 // កុំឱ្យវាធ្លាក់ក្រោមចំណុចកណ្តាល
      phi = clamp(Math.atan2(dy, dx) / D, PT.PHI_MIN, PT.PHI_MAX);
      update();
    });

    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const btns = PT_ORDER.map((key) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = names[key] || key;
      b.addEventListener('click', () => { sel = key; sync(); update(); });
      bar.appendChild(b);
      return [key, b];
    });
    const reset = document.createElement('button');
    reset.type = 'button'; reset.className = 'btn-reset'; reset.textContent = L.reset || 'Reset';
    reset.addEventListener('click', () => { phi = PT.PHI0; sel = 'alt-in'; sync(); update(); });
    bar.appendChild(reset);
    function sync() { btns.forEach(([key, b]) => { b.setAttribute('aria-pressed', String(key === sel)); }); }
    sync();

    container.append(svg, bar);
    update();
  }

  /* ---------- ចុះឈ្មោះ ---------- */
  Construct2D.register('angle-types', mountAngleTypes);
  Construct2D.register('parallel-transversal', mountParallel);

  GeoLab.extendI18n('km', {
    figAria: {
      'angle-types': 'ប្រភេទមុំ៖ អូសកាំទី ២ ជុំវិញកំពូល O',
      'parallel-transversal': 'បន្ទាត់ស្រប d₁ ∥ d₂ កាត់ដោយបន្ទាត់កាត់ទទឹង t'
    },
    figToggle: {
      'angle-types': {
        hideArcs: 'លាក់មុំបំពេញ/បន្ថែម', showArcs: 'បង្ហាញមុំបំពេញ/បន្ថែម',
        types: { zero: 'មុំសូន្យ', acute: 'មុំស្រួច', right: 'មុំកែង', obtuse: 'មុំទាល', straight: 'មុំរាប', reflex: 'មុំលើសរាប', full: 'មុំពេញ' },
        rules: {
          zero: 'θ = 0°', acute: '0° < θ < 90°', right: 'θ = 90°', obtuse: '90° < θ < 180°',
          straight: 'θ = 180°', reflex: '180° < θ < 360°', full: 'θ = 360°'
        }
      },
      'parallel-transversal': {
        pairNames: {
          'alt-in': 'មុំឆ្លាស់ក្នុង', 'alt-out': 'មុំឆ្លាស់ក្រៅ', corr: 'មុំស្របគ្នា',
          'co-in': 'មុំក្នុងខាងតែមួយ (ផលបូក ១៨០°)', vert: 'មុំទល់កំពូល'
        },
        relEq: 'ស្មើគ្នា (✓ គូនីមួយៗមានរង្វាស់ស្មើគ្នា)',
        relSum: 'ផលបូក ១៨០° (✓ គូនីមួយៗ)'
      }
    }
  });

  /* ---------- មេរៀន ---------- */
  GeoLab.registerLesson({
    id: 'angle-types', section: '2d', category: 'lines-angles', grade: { from: 7, to: 8 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ទាញកាំទី ២ ឱ្យបានមុំកែង $\\theta = 90^{\\circ}$' }, test: (r) => r.theta === 90 },
      { text: { km: 'ទាញឱ្យបានមុំទាល $\\theta = 120^{\\circ}$ (ខុសបានមិនលើស $\\pm 2^{\\circ}$)' }, test: (r) => Math.abs(r.theta - 120) <= 2 },
      { text: { km: 'ទាញឱ្យបានមុំរាប $\\theta = 180^{\\circ}$' }, test: (r) => r.theta === 180 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញចំណុចលើកាំទី ២ ជុំវិញកំពូល O (មាន snap ស្រាលត្រង់ $0^{\\circ},\\ 90^{\\circ},\\ 180^{\\circ},\\ 270^{\\circ},\\ 360^{\\circ}$)',
        rows: [
          { key: 'theta', label: 'រង្វាស់មុំ $\\theta$' },
          { key: 'type', label: 'ប្រភេទមុំ' },
          { key: 'rule', label: 'លក្ខខណ្ឌ' },
          { key: 'comp', label: 'មុំបំពេញ $(90^{\\circ} - \\theta)$' },
          { key: 'supp', label: 'មុំបន្ថែម $(180^{\\circ} - \\theta)$' }
        ],
        notes: ['មុំបំពេញមានតែពេល $\\theta \\le 90^{\\circ}$ ហើយមុំបន្ថែមមានតែពេល $\\theta \\le 180^{\\circ}$']
      }
    },
    text: {
      km: {
        title: 'ប្រភេទមុំទាំងអស់',
        intro: 'មុំមួយបង្កើតឡើងដោយកាំពីរចេញពីកំពូល O។ ចូរចាប់ទាញចំណុចលើកាំទី ២ ដើម្បីរង្វាស់មុំ $\\theta$ ពី $0^{\\circ}$ ដល់ $360^{\\circ}$ ហើយសង្កេតឈ្មោះប្រភេទមុំ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'ចាប់ទាញចំណុចពណ៌លើកាំទី ២។ ពេលជិត $0^{\\circ},\\ 90^{\\circ},\\ 180^{\\circ},\\ 270^{\\circ}$ ឬ $360^{\\circ}$ វានឹងជាប់ (snap) ត្រង់តម្លៃពិសេស។',
          'អានឈ្មោះប្រភេទមុំលើរូប និងក្នុងប្រអប់តម្លៃ ហើយប្រៀបធៀបជាមួយតារាងខាងក្រោម។',
          'សង្កេតធ្នូដាច់ៗ៖ ពណ៌ទឹកក្រូចជាមុំបំពេញ (ដល់ $90^{\\circ}$) ហើយពណ៌បៃតងជាមុំបន្ថែម (ដល់ $180^{\\circ}$)។'
        ],
        property: 'លក្ខណៈ៖ មុំបំពេញពីរមានផលបូក $90^{\\circ}$ ហើយមុំបន្ថែមពីរមានផលបូក $180^{\\circ}$។',
        facts: [
          ['មុំសូន្យ', '$\\theta = 0^{\\circ}$'],
          ['មុំស្រួច', '$0^{\\circ} < \\theta < 90^{\\circ}$'],
          ['មុំកែង', '$\\theta = 90^{\\circ}$'],
          ['មុំទាល', '$90^{\\circ} < \\theta < 180^{\\circ}$'],
          ['មុំរាប', '$\\theta = 180^{\\circ}$'],
          ['មុំលើសរាប', '$180^{\\circ} < \\theta < 360^{\\circ}$'],
          ['មុំពេញ', '$\\theta = 360^{\\circ}$']
        ],
        summary: [
          'មុំបំពេញនៃ $\\theta$ គឺ $90^{\\circ} - \\theta$ (ពេល $\\theta \\le 90^{\\circ}$)។',
          'មុំបន្ថែមនៃ $\\theta$ គឺ $180^{\\circ} - \\theta$ (ពេល $\\theta \\le 180^{\\circ}$)។',
          'ឧទាហរណ៍ $\\theta = 35^{\\circ}$៖ មុំបំពេញ = $55^{\\circ}$ ហើយមុំបន្ថែម = $145^{\\circ}$។'
        ],
        realLife: 'ម្ជុលនាឡិកាត្រង់ម៉ោង ៣ បង្កើតមុំកែង $90^{\\circ}$ ហើយត្រង់ម៉ោង ៦ បង្កើតមុំរាប $180^{\\circ}$។ ជ្រុងក្រដាស A4 ក៏ជាមុំកែងដែរ។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'parallel-transversal', section: '2d', category: 'lines-angles', grade: { from: 7, to: 8 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ទាញ t ឱ្យមុំក្នុងខាងតែមួយស្មើ $90^{\\circ}$ ទាំងពីរ (t កែងនឹង $d_{1}$ និង $d_{2}$)' }, test: (r) => Math.abs(r.phi - 90) <= 0.5 },
      { text: { km: 'ទាញ t ឱ្យមុំឆ្លាស់ក្នុងស្មើ $60^{\\circ}$ (ខុសបានមិនលើស $\\pm 2^{\\circ}$)' }, test: (r) => Math.abs(r.phi - 60) <= 2 || Math.abs(r.phi - 120) <= 2 }
    ],
    live: {
      km: {
        heading: 'រង្វាស់មុំក្នុងគូដែលបានជ្រើស',
        hint: 'ចាប់ទាញចុងនៃបន្ទាត់ t ដើម្បីប្តូរទ្រេត ហើយជ្រើសប្រភេទគូមុំដោយប៊ូតុង',
        rows: [
          { key: 'sel', label: 'ប្រភេទគូ' },
          { key: 'phi', label: 'មុំ $\\angle 2$ (ទ្រេតនៃ t)' },
          { key: 'p1', label: 'គូទី ១' },
          { key: 'p2', label: 'គូទី ២' },
          { key: 'p3', label: 'គូទី ៣' },
          { key: 'p4', label: 'គូទី ៤' },
          { key: 'rel', label: 'ទំនាក់ទំនង' }
        ],
        notes: ['ពេល $d_{1} \\parallel d_{2}$ ទំនាក់ទំនងនេះពិតជានិច្ច មិនថា t ទ្រេតយ៉ាងណាទេ']
      }
    },
    text: {
      km: {
        title: 'បន្ទាត់ស្រប និងបន្ទាត់កាត់ទទឹង',
        intro: 'បន្ទាត់ស្រប $d_{1} \\parallel d_{2}$ ត្រូវបានកាត់ដោយបន្ទាត់កាត់ទទឹង t បង្កើតបានមុំ ៨ ដាក់លេខ 1 ដល់ 8។ ចូរអូសចុង t ហើយជ្រើសគូមុំដើម្បីបន្លិច។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'ចាប់ទាញចំណុចពណ៌ស្វាយលើចុងបន្ទាត់ t ដើម្បីប្តូរទ្រេត។',
          'ចុចប៊ូតុងមួយក្នុងចំណោម មុំឆ្លាស់ក្នុង, មុំឆ្លាស់ក្រៅ, មុំស្របគ្នា, មុំក្នុងខាងតែមួយ, មុំទល់កំពូល។ គូមុំត្រូវបានបន្លិចពណ៌ផ្សេងគ្នា។',
          'អានរង្វាស់មុំក្នុងប្រអប់តម្លៃ ហើយពិនិត្យថាស្មើគ្នា ឬមានផលបូក $180^{\\circ}$។'
        ],
        property: 'លក្ខណៈ៖ ពេល $d_{1} \\parallel d_{2}$ មុំឆ្លាស់ក្នុង មុំឆ្លាស់ក្រៅ មុំស្របគ្នា និងមុំទល់កំពូលស្មើគ្នា ហើយមុំក្នុងខាងតែមួយមានផលបូក $180^{\\circ}$។',
        facts: [
          ['មុំឆ្លាស់ក្នុង', '(3, 6) និង (4, 5) · ស្មើគ្នា'],
          ['មុំឆ្លាស់ក្រៅ', '(1, 8) និង (2, 7) · ស្មើគ្នា'],
          ['មុំស្របគ្នា', '(1, 5), (2, 6), (3, 7), (4, 8) · ស្មើគ្នា'],
          ['មុំក្នុងខាងតែមួយ', '(3, 5) និង (4, 6) · ផលបូក $180^{\\circ}$'],
          ['មុំទល់កំពូល', '(1, 4), (2, 3), (5, 8), (6, 7) · ស្មើគ្នា']
        ],
        summary: [
          'ប្រសិនបើមុំឆ្លាស់ក្នុង (ឬមុំស្របគ្នា) ស្មើគ្នា នោះបន្ទាត់ទាំងពីរស្រប។',
          'ប្រសិនបើមុំក្នុងខាងតែមួយមានផលបូក $180^{\\circ}$ នោះបន្ទាត់ទាំងពីរស្រប។',
          'មុំទល់កំពូលស្មើគ្នាជានិច្ច មិនថាបន្ទាត់ស្របឬអត់។'
        ],
        realLife: 'ផ្លូវរថភ្លើងពីរខ្សែស្របគ្នា ត្រូវកាត់ដោយផ្លូវឆ្លងកាត់មួយ ដែលបង្កើតបានមុំឆ្លាស់ និងមុំស្របគ្នាដូចក្នុងរូប។'
      }
    }
  });

  /* ---------- English (EN) ---------- */
  GeoLab.extendI18n('en', {
    figAria: {
      'angle-types': 'Angle types: drag the second ray around vertex O',
      'parallel-transversal': 'Parallel lines d₁ ∥ d₂ cut by a transversal t'
    },
    figToggle: {
      'angle-types': {
        hideArcs: 'Hide complementary/supplementary arcs', showArcs: 'Show complementary/supplementary arcs',
        types: { zero: 'Zero angle', acute: 'Acute angle', right: 'Right angle', obtuse: 'Obtuse angle', straight: 'Straight angle', reflex: 'Reflex angle', full: 'Full angle' },
        rules: {
          zero: 'θ = 0°', acute: '0° < θ < 90°', right: 'θ = 90°', obtuse: '90° < θ < 180°',
          straight: 'θ = 180°', reflex: '180° < θ < 360°', full: 'θ = 360°'
        }
      },
      'parallel-transversal': {
        pairNames: {
          'alt-in': 'Alternate interior angles', 'alt-out': 'Alternate exterior angles', corr: 'Corresponding angles',
          'co-in': 'Co-interior angles (sum 180°)', vert: 'Vertically opposite angles'
        },
        relEq: 'Equal (✓ each pair has equal measures)',
        relSum: 'Sum 180° (✓ each pair)'
      }
    }
  });

  GeoLab.extendLesson('en', 'angle-types', {
    live: {
      heading: 'Values change as you drag',
      hint: 'Drag the point on the second ray around vertex O (light snap at $0^{\\circ},\\ 90^{\\circ},\\ 180^{\\circ},\\ 270^{\\circ},\\ 360^{\\circ}$)',
      rows: [
        { key: 'theta', label: 'Angle $\\theta$' },
        { key: 'type', label: 'Angle type' },
        { key: 'rule', label: 'Condition' },
        { key: 'comp', label: 'Complementary angle $(90^{\\circ} - \\theta)$' },
        { key: 'supp', label: 'Supplementary angle $(180^{\\circ} - \\theta)$' }
      ],
      notes: ['The complement exists only when $\\theta \\le 90^{\\circ}$ and the supplement only when $\\theta \\le 180^{\\circ}$']
    },
    challenges: [
      'Drag the second ray to make a right angle $\\theta = 90^{\\circ}$',
      'Drag to an obtuse angle $\\theta = 120^{\\circ}$ (within $\\pm 2^{\\circ}$)',
      'Drag to a straight angle $\\theta = 180^{\\circ}$'
    ],
    text: {
      title: 'All the types of angle',
      intro: 'An angle is formed by two rays from a vertex O. Drag the point on the second ray to measure the angle $\\theta$ from $0^{\\circ}$ to $360^{\\circ}$ and watch the name of the angle type.',
      stepsTitle: 'How to observe',
      steps: [
        'Drag the coloured point on the second ray. Near $0^{\\circ},\\ 90^{\\circ},\\ 180^{\\circ},\\ 270^{\\circ}$ or $360^{\\circ}$ it snaps to the special value.',
        'Read the angle type on the figure and in the values box, and compare it with the table below.',
        'Look at the dashed arcs: the orange one is the complementary angle (up to $90^{\\circ}$) and the green one is the supplementary angle (up to $180^{\\circ}$).'
      ],
      property: 'Property: two complementary angles add up to $90^{\\circ}$ and two supplementary angles add up to $180^{\\circ}$.',
      facts: [
        ['Zero angle', '$\\theta = 0^{\\circ}$'],
        ['Acute angle', '$0^{\\circ} < \\theta < 90^{\\circ}$'],
        ['Right angle', '$\\theta = 90^{\\circ}$'],
        ['Obtuse angle', '$90^{\\circ} < \\theta < 180^{\\circ}$'],
        ['Straight angle', '$\\theta = 180^{\\circ}$'],
        ['Reflex angle', '$180^{\\circ} < \\theta < 360^{\\circ}$'],
        ['Full angle', '$\\theta = 360^{\\circ}$']
      ],
      summary: [
        'The complement of $\\theta$ is $90^{\\circ} - \\theta$ (when $\\theta \\le 90^{\\circ}$).',
        'The supplement of $\\theta$ is $180^{\\circ} - \\theta$ (when $\\theta \\le 180^{\\circ}$).',
        'Example $\\theta = 35^{\\circ}$: complement = $55^{\\circ}$ and supplement = $145^{\\circ}$.'
      ],
      realLife: 'The hands of a clock at 3 o’clock make a right angle of $90^{\\circ}$, and at 6 o’clock a straight angle of $180^{\\circ}$. The corner of an A4 sheet is also a right angle.'
    }
  });

  GeoLab.extendLesson('en', 'parallel-transversal', {
    live: {
      heading: 'Angle measures in the selected pair',
      hint: 'Drag the end of line t to change its slope and choose a pair of angles with the buttons',
      rows: [
        { key: 'sel', label: 'Type of pair' },
        { key: 'phi', label: 'Angle $\\angle 2$ (slope of t)' },
        { key: 'p1', label: 'Pair 1' }, { key: 'p2', label: 'Pair 2' }, { key: 'p3', label: 'Pair 3' }, { key: 'p4', label: 'Pair 4' },
        { key: 'rel', label: 'Relationship' }
      ],
      notes: ['When $d_{1} \\parallel d_{2}$ this relationship always holds, however t is tilted']
    },
    challenges: [
      'Drag t so that both co-interior angles equal $90^{\\circ}$ (t is perpendicular to $d_{1}$ and $d_{2}$)',
      'Drag t so that the alternate interior angle equals $60^{\\circ}$ (within $\\pm 2^{\\circ}$)'
    ],
    text: {
      title: 'Parallel lines and a transversal',
      intro: 'The parallel lines $d_{1} \\parallel d_{2}$ are cut by a transversal t, forming 8 angles numbered 1 to 8. Drag the end of t and choose a pair of angles to highlight.',
      stepsTitle: 'How to observe',
      steps: [
        'Drag the purple point at the end of line t to change its slope.',
        'Press one of the buttons: alternate interior, alternate exterior, corresponding, co-interior, vertically opposite. Each pair is highlighted in a different colour.',
        'Read the angle measures in the values box and check whether they are equal or add up to $180^{\\circ}$.'
      ],
      property: 'Property: when $d_{1} \\parallel d_{2}$, alternate interior, alternate exterior, corresponding and vertically opposite angles are equal, and co-interior angles add up to $180^{\\circ}$.',
      facts: [
        ['Alternate interior angles', '(3, 6) and (4, 5) · equal'],
        ['Alternate exterior angles', '(1, 8) and (2, 7) · equal'],
        ['Corresponding angles', '(1, 5), (2, 6), (3, 7), (4, 8) · equal'],
        ['Co-interior angles', '(3, 5) and (4, 6) · sum $180^{\\circ}$'],
        ['Vertically opposite angles', '(1, 4), (2, 3), (5, 8), (6, 7) · equal']
      ],
      summary: [
        'If alternate interior angles (or corresponding angles) are equal, the two lines are parallel.',
        'If co-interior angles add up to $180^{\\circ}$, the two lines are parallel.',
        'Vertically opposite angles are always equal, whether or not the lines are parallel.'
      ],
      realLife: 'Two parallel railway tracks crossed by a road form alternate and corresponding angles just like in the figure.'
    }
  });
})();
