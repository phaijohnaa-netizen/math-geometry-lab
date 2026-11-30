/* មុខងារអន្តរកម្ម ២ ទិសសម្រាប់ខ្សែកោងកោណិច (ប៉ារ៉ាបូល អេលីប អ៊ីពែបូល)
   Tab 6: លាក់សមីការ (Graph → Equation Quiz) — បង្កើតលំហាត់ចំនួនគត់ + បង្ហាញ ២ ដំណាក់កាល
   Tab 7: បញ្ចូលសមីការ (Equation → Graph + Steps) — បញ្ចូលប៉ារ៉ាម៉ែត្រ + គូស + ៤ ជំហានរំលេចលើក្រាប
   ត្រូវផ្ទុកក្រោម construct-2d.js និង app.js, មុន lessons/grade10-12-b1.js */
(function () {
  'use strict';

  const { W, H: HT, el, text, clamp } = Construct2D.helpers;
  const BLUE = '#2563eb', GREEN = '#16a34a', RED = '#dc2626', ORANGE = '#ea580c', PURP = '#7c3aed', TEAL = '#0d9488';

  const getLang = () => (document.documentElement.lang === 'en' ? 'en' : 'km');
  const fm2 = (v) => { const r = Math.round(v * 100) / 100; return r === 0 ? '0' : String(r); };
  const sNum = (v) => (v < 0 ? '−' + fm2(-v) : fm2(v));
  const texNum = (v) => { const r = Math.round(v * 100) / 100; return r === 0 ? '0' : String(r); };
  const shiftTex = (v, c) => (Math.abs(c) < 1e-9 ? v : c > 0 ? `(${v} - ${texNum(c)})` : `(${v} + ${texNum(-c)})`);
  const sqShiftTex = (v, c) => (Math.abs(c) < 1e-9 ? `${v}^2` : `${shiftTex(v, c)}^2`);
  const ptTex = (x, y) => `(${texNum(x)},\\, ${texNum(y)})`;
  const renderTex = (tex, display) => (typeof window.renderMathTex === 'function' ? window.renderMathTex(tex, !!display) : tex);
  const randOf = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const STR = {
    km: {
      types: { parabola: 'ប៉ារ៉ាបូល', ellipse: 'អេលីប', hyperbola: 'អ៊ីពែបូល', random: 'ចៃដន្យ' },
      oriH: 'អ័ក្សដេក', oriV: 'អ័ក្សឈរ',
      origin0: 'ផ្ចិតនៅគល់ O(0,0)', originHK: 'ផ្ចិត (h, k)',
      newProb: '🎲 បង្កើតលំហាត់ថ្មី',
      hiddenTitle: 'សមីការត្រូវបានលាក់',
      hiddenSub: 'សូមអានផ្ចិត/កំពូល និងប្រវែងអ័ក្សពីក្រាប រួចទាញរកសមីការស្តង់ដារ',
      btnHint: '💡 បង្ហាញជំហានទាញរក',
      btnReveal: '👁 បង្ហាញសមីការចម្លើយ',
      hintHead: 'ជំហានទាញរកសមីការ',
      ansHead: 'សមីការស្តង់ដារ (ចម្លើយ)',
      plotBtn: '📈 គូស និងបង្ហាញជំហាន',
      prevStep: '◀ ជំហានមុន', nextStep: 'ជំហានបន្ទាប់ ▶',
      allStep: 'បង្ហាញទាំងអស់',
      stepLbl: (i, n) => `ជំហានទី ${i}/${n}`,
      errFinite: 'សូមបញ្ចូលចំនួនពិតត្រឹមត្រូវសម្រាប់គ្រប់ប៉ារ៉ាម៉ែត្រ។',
      errPZero: 'តម្លៃ p មិនអាចស្មើ 0 បានទេ (ត្រូវតែ p ≠ 0)។',
      errABPos: 'តម្លៃ a និង b ត្រូវតែធំជាង 0 (a > 0, b > 0)។',
      errEllAB: 'សម្រាប់អេលីប ត្រូវតែ a > b > 0 (បើ a = b វាក្លាយជារង្វង់)។',
      errRange: 'សូមជ្រើស |h|, |k| ≤ 8 និង a, b, |p| ≤ 10 ដើម្បីងាយមើលលើក្រាប។',
      s1Title: '១. ផ្ចិត / កំពូល និងទិសអ័ក្ស',
      s2Title: '២. គណនាប៉ារ៉ាម៉ែត្រ និងកំណុំ',
      s3Title: '៣. កំពូល និងធាតុជំនួយ',
      s4Title: '៤. គូសខ្សែកោងពេញលេញ និងភាពសំប៉ែត',
      dirUp: 'បើកឡើងលើ', dirDown: 'បើកចុះក្រោម', dirRight: 'បើកទៅស្តាំ', dirLeft: 'បើកទៅឆ្វេង',
      majorH: 'អ័ក្សធំដេក (ស្រប Ox)', majorV: 'អ័ក្សធំឈរ (ស្រប Oy)',
      transH: 'អ័ក្សទទឹងដេក (ស្រប Ox)', transV: 'អ័ក្សទទឹងឈរ (ស្រប Oy)',
      vertexLbl: 'កំពូល', centerLbl: 'ផ្ចិត', focusLbl: 'កំណុំ', directrixLbl: 'បន្ទាត់ប្រាប់ទិស',
      verticesLbl: 'កំពូលទាំងពីរ', coverticesLbl: 'កំពូលអ័ក្សតូច', asymLbl: 'អាស៊ីមតូត',
      lrLbl: 'ចំណុចកាត់កំណុំ', eccLbl: 'ភាពសំប៉ែត',
      readCenter: 'អានផ្ចិតពីក្រាប៖', readVertex: 'អានកំពូលពីក្រាប៖',
      readP: 'ចម្ងាយពីកំពូលទៅកំណុំ៖', readAB: 'អានកន្លះអ័ក្សពីក្រាប៖',
      subStd: 'ជំនួសចូលទម្រង់ស្តង់ដារ៖'
    },
    en: {
      types: { parabola: 'Parabola', ellipse: 'Ellipse', hyperbola: 'Hyperbola', random: 'Random' },
      oriH: 'Horizontal', oriV: 'Vertical',
      origin0: 'Centre at O(0,0)', originHK: 'Centre (h, k)',
      newProb: '🎲 New Problem',
      hiddenTitle: 'Equation Hidden',
      hiddenSub: 'Read the centre/vertex and axis lengths from the grid to deduce the standard equation',
      btnHint: '💡 Show Hint / Steps',
      btnReveal: '👁 Reveal Equation',
      hintHead: 'Step-by-Step Deduction Hint',
      ansHead: 'Standard Equation (Answer)',
      plotBtn: '📈 Plot & Show Steps',
      prevStep: '◀ Prev', nextStep: 'Next ▶',
      allStep: 'Show All',
      stepLbl: (i, n) => `Step ${i}/${n}`,
      errFinite: 'Please enter valid numbers for all parameters.',
      errPZero: 'Parameter p cannot be 0 (require p ≠ 0).',
      errABPos: 'Parameters a and b must be positive (a > 0, b > 0).',
      errEllAB: 'For an ellipse, require a > b > 0 (a = b gives a circle).',
      errRange: 'Please keep |h|, |k| ≤ 8 and a, b, |p| ≤ 10 for clear plotting.',
      s1Title: '1. Centre / Vertex & Axis Orientation',
      s2Title: '2. Parameters & Foci',
      s3Title: '3. Vertices & Auxiliary Elements',
      s4Title: '4. Full Curve & Eccentricity',
      dirUp: 'opens upwards', dirDown: 'opens downwards', dirRight: 'opens right', dirLeft: 'opens left',
      majorH: 'horizontal major axis (parallel to Ox)', majorV: 'vertical major axis (parallel to Oy)',
      transH: 'horizontal transverse axis (parallel to Ox)', transV: 'vertical transverse axis (parallel to Oy)',
      vertexLbl: 'Vertex', centerLbl: 'Centre', focusLbl: 'Focus', directrixLbl: 'Directrix',
      verticesLbl: 'Vertices', coverticesLbl: 'Co-vertices', asymLbl: 'Asymptotes',
      lrLbl: 'Latus rectum endpoints', eccLbl: 'Eccentricity',
      readCenter: 'Read the centre from the grid:', readVertex: 'Read the vertex from the grid:',
      readP: 'Distance from vertex to focus:', readAB: 'Read semi-axes from the grid:',
      subStd: 'Substitute into the standard form:'
    }
  };

  /* ---------- មុខងារសុទ្ធ (Pure Math / Validation / LaTeX / Generator) ---------- */
  function eqTex(prob) {
    const { type, horiz, h, k, a, b, p } = prob;
    if (type === 'parabola') {
      const p4 = texNum(4 * p);
      return horiz
        ? `${sqShiftTex('y', k)} = ${p4}${shiftTex('x', h)}`
        : `${sqShiftTex('x', h)} = ${p4}${shiftTex('y', k)}`;
    }
    const a2 = texNum(a * a), b2 = texNum(b * b);
    if (type === 'ellipse') {
      return horiz
        ? `\\frac{${sqShiftTex('x', h)}}{${a2}} + \\frac{${sqShiftTex('y', k)}}{${b2}} = 1`
        : `\\frac{${sqShiftTex('x', h)}}{${b2}} + \\frac{${sqShiftTex('y', k)}}{${a2}} = 1`;
    }
    return horiz
      ? `\\frac{${sqShiftTex('x', h)}}{${a2}} - \\frac{${sqShiftTex('y', k)}}{${b2}} = 1`
      : `\\frac{${sqShiftTex('y', k)}}{${a2}} - \\frac{${sqShiftTex('x', h)}}{${b2}} = 1`;
  }

  function validateParams(prob, lang) {
    const T = STR[lang === 'en' ? 'en' : 'km'];
    const { type, h, k, a, b, p } = prob;
    if (!Number.isFinite(h) || !Number.isFinite(k)) return { ok: false, error: T.errFinite };
    if (Math.abs(h) > 8 || Math.abs(k) > 8) return { ok: false, error: T.errRange };
    if (type === 'parabola') {
      if (!Number.isFinite(p)) return { ok: false, error: T.errFinite };
      if (Math.abs(p) < 1e-9) return { ok: false, error: T.errPZero };
      if (Math.abs(p) > 10) return { ok: false, error: T.errRange };
      return { ok: true };
    }
    if (!Number.isFinite(a) || !Number.isFinite(b)) return { ok: false, error: T.errFinite };
    if (a <= 0 || b <= 0) return { ok: false, error: T.errABPos };
    if (a > 10 || b > 10) return { ok: false, error: T.errRange };
    if (type === 'ellipse' && a <= b) return { ok: false, error: T.errEllAB };
    return { ok: true };
  }

  function genQuizProblem(typeChoice, shifted) {
    const type = typeChoice === 'random' ? randOf(['parabola', 'ellipse', 'hyperbola']) : typeChoice;
    const horiz = Math.random() < 0.5;
    let h = 0, k = 0;
    if (shifted) {
      const pool = [-3, -2, -1, 0, 1, 2, 3];
      do { h = randOf(pool); k = randOf(pool); } while (h === 0 && k === 0);
    }
    if (type === 'parabola') {
      const p = randOf([1, 2, 3, 4]) * randOf([-1, 1]);
      return { type, horiz, h, k, p, a: 0, b: 0 };
    }
    if (type === 'ellipse') {
      const pairs = [[3, 2], [4, 2], [4, 3], [5, 2], [5, 3], [5, 4]];
      const [a, b] = randOf(pairs);
      return { type, horiz, h, k, a, b, p: 0 };
    }
    const a = randOf([2, 3, 4, 5]), b = randOf([2, 3, 4, 5]);
    return { type, horiz, h, k, a, b, p: 0 };
  }

  function cTexExpr(valSq) {
    const r = Math.sqrt(valSq);
    if (Math.abs(r - Math.round(r)) < 1e-9) return String(Math.round(r));
    return `\\sqrt{${texNum(valSq)}} \\approx ${texNum(r)}`;
  }

  function buildQuizHint(prob, lang) {
    const T = STR[lang === 'en' ? 'en' : 'km'];
    const { type, horiz, h, k, a, b, p } = prob;
    if (type === 'parabola') {
      const dir = horiz ? (p > 0 ? T.dirRight : T.dirLeft) : (p > 0 ? T.dirUp : T.dirDown);
      const F = horiz ? ptTex(h + p, k) : ptTex(h, k + p);
      const std = horiz ? '(y-k)^2 = 4p(x-h)' : '(x-h)^2 = 4p(y-k)';
      return [
        `${T.readVertex} ${renderTex(`V${ptTex(h, k)}`)} (${dir})`,
        `${T.readP} ${renderTex(`F${F} \\Rightarrow p = ${texNum(p)}`)}`,
        `${T.subStd} ${renderTex(std)}`
      ];
    }
    if (type === 'ellipse') {
      const ax = horiz ? T.majorH : T.majorV;
      const std = horiz ? '\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1' : '\\frac{(x-h)^2}{b^2} + \\frac{(y-k)^2}{a^2} = 1';
      return [
        `${T.readCenter} ${renderTex(`O${ptTex(h, k)}`)} (${ax})`,
        `${T.readAB} ${renderTex(`a = ${texNum(a)},\\; b = ${texNum(b)} \\Rightarrow a^2 = ${texNum(a * a)},\\; b^2 = ${texNum(b * b)}`)}`,
        `${T.subStd} ${renderTex(std)}`
      ];
    }
    const ax = horiz ? T.transH : T.transV;
    const std = horiz ? '\\frac{(x-h)^2}{a^2} - \\frac{(y-k)^2}{b^2} = 1' : '\\frac{(y-k)^2}{a^2} - \\frac{(x-h)^2}{b^2} = 1';
    return [
      `${T.readCenter} ${renderTex(`I${ptTex(h, k)}`)} (${ax})`,
      `${T.readAB} ${renderTex(`a = ${texNum(a)},\\; b = ${texNum(b)} \\Rightarrow a^2 = ${texNum(a * a)},\\; b^2 = ${texNum(b * b)}`)}`,
      `${T.subStd} ${renderTex(std)}`
    ];
  }

  function buildSteps(prob, lang) {
    const T = STR[lang === 'en' ? 'en' : 'km'];
    const { type, horiz, h, k, a, b, p } = prob;
    if (type === 'parabola') {
      const dir = horiz ? (p > 0 ? T.dirRight : T.dirLeft) : (p > 0 ? T.dirUp : T.dirDown);
      const axTex = horiz ? `y = ${texNum(k)}` : `x = ${texNum(h)}`;
      const fTex = horiz ? `F${ptTex(h + p, k)}` : `F${ptTex(h, k + p)}`;
      const dTex = horiz ? `x = ${texNum(h - p)}` : `y = ${texNum(k - p)}`;
      const l1 = horiz ? ptTex(h + p, k - 2 * Math.abs(p)) : ptTex(h - 2 * Math.abs(p), k + p);
      const l2 = horiz ? ptTex(h + p, k + 2 * Math.abs(p)) : ptTex(h + 2 * Math.abs(p), k + p);
      return [
        { title: T.s1Title, html: `${T.vertexLbl} ${renderTex(`V${ptTex(h, k)}`)} · ${dir} · ${renderTex(axTex)}` },
        { title: T.s2Title, html: `${renderTex(`p = ${texNum(p)}`)} · ${T.focusLbl} ${renderTex(fTex)} · ${T.directrixLbl} ${renderTex(`\\Delta: ${dTex}`)}` },
        { title: T.s3Title, html: `${T.lrLbl} ${renderTex(`L_1${l1},\\; L_2${l2}`)} · ${renderTex(`4|p| = ${texNum(4 * Math.abs(p))}`)}` },
        { title: T.s4Title, html: `${renderTex(eqTex(prob))} · ${T.eccLbl} ${renderTex('e = 1')}` }
      ];
    }
    if (type === 'ellipse') {
      const c2 = a * a - b * b, c = Math.sqrt(Math.max(0, c2));
      const ax = horiz ? T.majorH : T.majorV;
      const fTex = horiz ? `F_1${ptTex(h - c, k)},\\; F_2${ptTex(h + c, k)}` : `F_1${ptTex(h, k - c)},\\; F_2${ptTex(h, k + c)}`;
      const vTex = horiz ? `V_1${ptTex(h - a, k)},\\; V_2${ptTex(h + a, k)}` : `V_1${ptTex(h, k - a)},\\; V_2${ptTex(h, k + a)}`;
      const bTex = horiz ? `B_1${ptTex(h, k - b)},\\; B_2${ptTex(h, k + b)}` : `B_1${ptTex(h - b, k)},\\; B_2${ptTex(h + b, k)}`;
      return [
        { title: T.s1Title, html: `${T.centerLbl} ${renderTex(`O${ptTex(h, k)}`)} · ${ax}` },
        { title: T.s2Title, html: `${renderTex(`c = \\sqrt{a^2 - b^2} = ${cTexExpr(c2)}`)} · ${renderTex(fTex)}` },
        { title: T.s3Title, html: `${T.verticesLbl} ${renderTex(vTex)} · ${T.coverticesLbl} ${renderTex(bTex)}` },
        { title: T.s4Title, html: `${renderTex(eqTex(prob))} · ${T.eccLbl} ${renderTex(`e = \\frac{c}{a} \\approx ${texNum(c / a)}`)}` }
      ];
    }
    const c2 = a * a + b * b, c = Math.sqrt(c2);
    const ax = horiz ? T.transH : T.transV;
    const fTex = horiz ? `F_1${ptTex(h - c, k)},\\; F_2${ptTex(h + c, k)}` : `F_1${ptTex(h, k - c)},\\; F_2${ptTex(h, k + c)}`;
    const vTex = horiz ? `V_1${ptTex(h - a, k)},\\; V_2${ptTex(h + a, k)}` : `V_1${ptTex(h, k - a)},\\; V_2${ptTex(h, k + a)}`;
    const slopeTex = horiz ? `\\frac{${texNum(b)}}{${texNum(a)}}` : `\\frac{${texNum(a)}}{${texNum(b)}}`;
    const asymTex = `${shiftTex('y', k)} = \\pm ${slopeTex}${shiftTex('x', h)}`;
    return [
      { title: T.s1Title, html: `${T.centerLbl} ${renderTex(`I${ptTex(h, k)}`)} · ${ax}` },
      { title: T.s2Title, html: `${renderTex(`c = \\sqrt{a^2 + b^2} = ${cTexExpr(c2)}`)} · ${renderTex(fTex)}` },
      { title: T.s3Title, html: `${T.verticesLbl} ${renderTex(vTex)} · ${T.asymLbl} ${renderTex(asymTex)}` },
      { title: T.s4Title, html: `${renderTex(eqTex(prob))} · ${T.eccLbl} ${renderTex(`e = \\frac{c}{a} \\approx ${texNum(c / a)}`)}` }
    ];
  }

  /* ---------- ឧបករណ៍គូសក្រាប SVG Auto-Scale (គ្មានហៀរ viewBox) ---------- */
  function computeView(prob) {
    const { type, horiz, h, k, a, b, p } = prob;
    let spanX = 8, spanY = 6;
    if (type === 'parabola') {
      const ap = Math.abs(p);
      spanX = Math.max(7, Math.abs(h) + (horiz ? ap * 2.6 + 2 : ap * 2.5 + 2.5));
      spanY = Math.max(5.5, Math.abs(k) + (horiz ? ap * 2.5 + 2 : ap * 2.6 + 2));
    } else if (type === 'ellipse') {
      spanX = Math.max(7, Math.abs(h) + (horiz ? a : b) + 2);
      spanY = Math.max(5.5, Math.abs(k) + (horiz ? b : a) + 1.8);
    } else {
      const c = Math.hypot(a, b);
      spanX = Math.max(7.5, Math.abs(h) + (horiz ? c + 2.5 : b + 3));
      spanY = Math.max(6, Math.abs(k) + (horiz ? b + 2.5 : c + 2.5));
    }
    const sc = Math.min((W / 2 - 14) / spanX, (HT / 2 - 14) / spanY);
    const SC = clamp(sc, 10, 26);
    const OX = W / 2 - h * SC * 0.25, OY = HT / 2 + k * SC * 0.25;
    const xMin = Math.floor(-OX / SC), xMax = Math.ceil((W - OX) / SC);
    const yMin = Math.floor((OY - HT) / SC), yMax = Math.ceil(OY / SC);
    return {
      SC, OX, OY, xMin, xMax, yMin, yMax,
      toPx: (pt) => ({ x: OX + pt.x * SC, y: OY - pt.y * SC })
    };
  }

  function drawConicSvg(svg, prob, opts) {
    svg.innerHTML = '';
    const step = (opts && opts.step) || 4; // 1..4 (4 = show all)
    const view = computeView(prob);
    const { SC, OX, OY, xMin, xMax, yMin, yMax, toPx } = view;
    const { type, horiz, h, k, a, b, p } = prob;

    // ១) ក្រឡាការ៉េ និងអ័ក្សកូអរដោនេ
    const gGrid = el('g', { stroke: '#e5e7eb', 'stroke-width': 1 }, svg);
    const stepGrid = SC < 15 ? 2 : 1;
    for (let x = Math.ceil(xMin / stepGrid) * stepGrid; x <= xMax; x += stepGrid) {
      el('line', { x1: OX + x * SC, y1: 0, x2: OX + x * SC, y2: HT }, gGrid);
    }
    for (let y = Math.ceil(yMin / stepGrid) * stepGrid; y <= yMax; y += stepGrid) {
      el('line', { x1: 0, y1: OY - y * SC, x2: W, y2: OY - y * SC }, gGrid);
    }
    el('line', { x1: 0, y1: OY, x2: W, y2: OY, stroke: '#475569', 'stroke-width': 1.5 }, svg);
    el('line', { x1: OX, y1: 0, x2: OX, y2: HT, stroke: '#475569', 'stroke-width': 1.5 }, svg);
    const tk = { 'font-size': 9.5, 'font-style': 'normal', fill: '#64748b', 'text-anchor': 'middle' };
    const lblStep = SC < 16 ? 4 : 2;
    for (let x = Math.ceil(xMin / lblStep) * lblStep; x <= xMax; x += lblStep) {
      if (x && OX + x * SC > 14 && OX + x * SC < W - 14) {
        text(sNum(x), Object.assign({}, tk, { x: OX + x * SC, y: clamp(OY + 12, 12, HT - 4) }), svg);
      }
    }
    for (let y = Math.ceil(yMin / lblStep) * lblStep; y <= yMax; y += lblStep) {
      if (y && OY - y * SC > 12 && OY - y * SC < HT - 10) {
        text(sNum(y), Object.assign({}, tk, { x: clamp(OX - 6, 16, W - 8), y: OY - y * SC + 3.5, 'text-anchor': 'end' }), svg);
      }
    }
    text('x', Object.assign({}, tk, { x: W - 9, y: clamp(OY - 6, 12, HT - 6), 'font-size': 11, fill: '#334155' }), svg);
    text('y', Object.assign({}, tk, { x: clamp(OX + 9, 10, W - 10), y: 12, 'font-size': 11, fill: '#334155' }), svg);

    const addLine = (p1, p2, stroke, w, dash) => {
      const q1 = toPx(p1), q2 = toPx(p2);
      const attrs = { x1: q1.x, y1: q1.y, x2: q2.x, y2: q2.y, stroke, 'stroke-width': w || 2 };
      if (dash) attrs['stroke-dasharray'] = dash;
      return el('line', attrs, svg);
    };
    const addDot = (pt, fill, r, label, dx, dy, ring) => {
      const q = toPx(pt);
      if (ring) el('circle', { cx: q.x, cy: q.y, r: (r || 4) + 4.5, fill: 'none', stroke: fill, 'stroke-width': 2, opacity: 0.45 }, svg);
      el('circle', { cx: q.x, cy: q.y, r: r || 4, fill, stroke: '#fff', 'stroke-width': 1.2 }, svg);
      if (label) {
        text(label, {
          x: clamp(q.x + (dx || 0), 22, W - 22),
          y: clamp(q.y + (dy || -8), 14, HT - 6),
          'font-size': 11, 'font-style': 'normal', 'font-weight': 700,
          fill, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke'
        }, svg);
      }
    };
    const addPath = (pts, stroke, w) => {
      if (pts.length < 2) return;
      const d = pts.map((q, i) => (i ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1)).join(' ');
      el('path', { d, fill: 'none', stroke, 'stroke-width': w || 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    };

    // ២) គូសតាមជំហាន step (1: ផ្ចិត/អ័ក្ស, 2: កំណុំ/បន្ទាត់ប្រាប់ទិស, 3: កំពូល/ប្រអប់/អាស៊ីមតូត, 4: ខ្សែកោងពេញលេញ)
    if (type === 'parabola') {
      // Step 1: អ័ក្សឆ្លុះ និងកំពូល V
      if (horiz) addLine({ x: xMin - 1, y: k }, { x: xMax + 1, y: k }, TEAL, 1.5, '5 4');
      else addLine({ x: h, y: yMin - 1 }, { x: h, y: yMax + 1 }, TEAL, 1.5, '5 4');
      // Step 2: បន្ទាត់ប្រាប់ទិស Δ និងកំណុំ F
      if (step >= 2) {
        if (horiz) addLine({ x: h - p, y: yMin - 1 }, { x: h - p, y: yMax + 1 }, RED, step === 2 ? 2.6 : 1.8, '6 4');
        else addLine({ x: xMin - 1, y: k - p }, { x: xMax + 1, y: k - p }, RED, step === 2 ? 2.6 : 1.8, '6 4');
      }
      // Step 3: អង្កត់កាត់កំណុំ L1, L2
      if (step >= 3) {
        const L1 = horiz ? { x: h + p, y: k - 2 * Math.abs(p) } : { x: h - 2 * Math.abs(p), y: k + p };
        const L2 = horiz ? { x: h + p, y: k + 2 * Math.abs(p) } : { x: h + 2 * Math.abs(p), y: k + p };
        addLine(L1, L2, PURP, step === 3 ? 2.4 : 1.6, '4 3');
        addDot(L1, PURP, 3.6, `L₁`, -12, -6, step === 3);
        addDot(L2, PURP, 3.6, `L₂`, 12, -6, step === 3);
      }
      // Step 4: ខ្សែកោងប៉ារ៉ាបូល
      if (step >= 4) {
        const pts = [], N = 120;
        if (!horiz) {
          for (let i = 0; i <= N; i++) {
            const x = xMin - 0.5 + ((xMax - xMin + 1) * i) / N;
            const y = k + ((x - h) * (x - h)) / (4 * p);
            if (y >= yMin - 1 && y <= yMax + 1) pts.push(toPx({ x, y }));
          }
        } else {
          for (let i = 0; i <= N; i++) {
            const y = yMin - 0.5 + ((yMax - yMin + 1) * i) / N;
            const x = h + ((y - k) * (y - k)) / (4 * p);
            if (x >= xMin - 1 && x <= xMax + 1) pts.push(toPx({ x, y }));
          }
        }
        addPath(pts, BLUE, 2.8);
      }
      addDot({ x: h, y: k }, GREEN, 4.5, `V(${sNum(h)},${sNum(k)})`, 0, 15, step === 1);
      if (step >= 2) {
        const F = horiz ? { x: h + p, y: k } : { x: h, y: k + p };
        addDot(F, RED, 4.2, `F(${sNum(F.x)},${sNum(F.y)})`, 0, -10, step === 2);
      }
      return;
    }

    if (type === 'ellipse') {
      const c = Math.sqrt(Math.max(0, a * a - b * b));
      const rx = horiz ? a : b, ry = horiz ? b : a;
      // Step 1: អ័ក្សធំ-តូច និងផ្ចិត O
      addLine({ x: h - rx, y: k }, { x: h + rx, y: k }, GREEN, 1.5, '5 4');
      addLine({ x: h, y: k - ry }, { x: h, y: k + ry }, TEAL, 1.5, '5 4');
      // Step 3: ប្រអប់ព្រាង និងកំពូលទាំង ៤
      if (step >= 3) {
        const tl = toPx({ x: h - rx, y: k + ry });
        el('rect', { x: tl.x, y: tl.y, width: 2 * rx * SC, height: 2 * ry * SC, fill: 'none', stroke: '#94a3b8', 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }, svg);
      }
      // Step 4: ខ្សែកោងអេលីប
      if (step >= 4) {
        const pts = [], N = 120;
        for (let i = 0; i <= N; i++) {
          const th = (2 * Math.PI * i) / N;
          pts.push(toPx({ x: h + rx * Math.cos(th), y: k + ry * Math.sin(th) }));
        }
        addPath(pts, BLUE, 2.8);
      }
      addDot({ x: h, y: k }, PURP, 4.2, `O(${sNum(h)},${sNum(k)})`, 0, 14, step === 1);
      if (step >= 2) {
        const F1 = horiz ? { x: h - c, y: k } : { x: h, y: k - c };
        const F2 = horiz ? { x: h + c, y: k } : { x: h, y: k + c };
        addDot(F1, RED, 3.8, 'F₁', horiz ? 0 : -14, horiz ? -9 : 4, step === 2);
        addDot(F2, RED, 3.8, 'F₂', horiz ? 0 : -14, horiz ? -9 : 4, step === 2);
      }
      if (step >= 3) {
        const V1 = horiz ? { x: h - a, y: k } : { x: h, y: k - a };
        const V2 = horiz ? { x: h + a, y: k } : { x: h, y: k + a };
        const B1 = horiz ? { x: h, y: k - b } : { x: h - b, y: k };
        const B2 = horiz ? { x: h, y: k + b } : { x: h + b, y: k };
        addDot(V1, GREEN, 3.8, `(${sNum(V1.x)},${sNum(V1.y)})`, horiz ? -12 : 18, horiz ? 14 : 4, step === 3);
        addDot(V2, GREEN, 3.8, `(${sNum(V2.x)},${sNum(V2.y)})`, horiz ? 12 : 18, horiz ? 14 : 4, step === 3);
        addDot(B1, TEAL, 3.5, `(${sNum(B1.x)},${sNum(B1.y)})`, 0, horiz ? 14 : -10, step === 3);
        addDot(B2, TEAL, 3.5, `(${sNum(B2.x)},${sNum(B2.y)})`, 0, horiz ? -9 : -10, step === 3);
      }
      return;
    }

    // Hyperbola
    const c = Math.hypot(a, b);
    const rx = horiz ? a : b, ry = horiz ? b : a;
    if (horiz) addLine({ x: xMin - 1, y: k }, { x: xMax + 1, y: k }, TEAL, 1.4, '5 4');
    else addLine({ x: h, y: yMin - 1 }, { x: h, y: yMax + 1 }, TEAL, 1.4, '5 4');
    if (step >= 3) {
      const tl = toPx({ x: h - rx, y: k + ry });
      el('rect', { x: tl.x, y: tl.y, width: 2 * rx * SC, height: 2 * ry * SC, fill: 'rgba(20,184,166,0.07)', stroke: TEAL, 'stroke-width': step === 3 ? 2 : 1.4, 'stroke-dasharray': '5 4' }, svg);
      const m = horiz ? b / a : a / b;
      addLine({ x: xMin - 1, y: k + m * (xMin - 1 - h) }, { x: xMax + 1, y: k + m * (xMax + 1 - h) }, ORANGE, step === 3 ? 2.2 : 1.5, '6 4');
      addLine({ x: xMin - 1, y: k - m * (xMin - 1 - h) }, { x: xMax + 1, y: k - m * (xMax + 1 - h) }, ORANGE, step === 3 ? 2.2 : 1.5, '6 4');
    }
    if (step >= 4) {
      for (const br of [-1, 1]) {
        const pts = [], N = 90;
        for (let i = 0; i <= N; i++) {
          const u = -2.4 + (4.8 * i) / N;
          const pt = horiz
            ? { x: h + br * a * Math.cosh(u), y: k + b * Math.sinh(u) }
            : { x: h + b * Math.sinh(u), y: k + br * a * Math.cosh(u) };
          if (pt.x >= xMin - 1 && pt.x <= xMax + 1 && pt.y >= yMin - 1 && pt.y <= yMax + 1) pts.push(toPx(pt));
        }
        addPath(pts, BLUE, 2.8);
      }
    }
    addDot({ x: h, y: k }, PURP, 4.2, `I(${sNum(h)},${sNum(k)})`, 0, 14, step === 1);
    if (step >= 2) {
      const F1 = horiz ? { x: h - c, y: k } : { x: h, y: k - c };
      const F2 = horiz ? { x: h + c, y: k } : { x: h, y: k + c };
      addDot(F1, RED, 3.8, 'F₁', horiz ? 0 : 14, horiz ? -10 : 4, step === 2);
      addDot(F2, RED, 3.8, 'F₂', horiz ? 0 : 14, horiz ? -10 : 4, step === 2);
    }
    if (step >= 3) {
      const V1 = horiz ? { x: h - a, y: k } : { x: h, y: k - a };
      const V2 = horiz ? { x: h + a, y: k } : { x: h, y: k + a };
      addDot(V1, GREEN, 3.8, `V₁(${sNum(V1.x)},${sNum(V1.y)})`, horiz ? -10 : 20, horiz ? 14 : 4, step === 3);
      addDot(V2, GREEN, 3.8, `V₂(${sNum(V2.x)},${sNum(V2.y)})`, horiz ? 10 : 20, horiz ? 14 : 4, step === 3);
    }
  }

  /* =====================================================================
     Tab 6 — លាក់សមីការ (Graph → Equation Quiz Mode)
     ===================================================================== */
  function mountQuiz(defaultType) {
    return function (stage, api, L) {
      const lang = getLang(), T = STR[lang];
      let typeChoice = defaultType || 'parabola';
      let shifted = false;
      let prob = genQuizProblem(typeChoice, shifted);
      let stageState = 0; // 0 = hidden, 1 = hint shown, 2 = equation revealed

      const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria || 'conic quiz' });
      stage.appendChild(svg);

      const bar1 = document.createElement('div'); bar1.className = 'fig-controls ci-bar';
      const typeBtns = ['parabola', 'ellipse', 'hyperbola', 'random'].map((tp) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = T.types[tp]; b.dataset.qtype = tp;
        b.addEventListener('click', () => { typeChoice = tp; prob = genQuizProblem(typeChoice, shifted); stageState = 0; render(); });
        bar1.appendChild(b); return b;
      });
      stage.appendChild(bar1);

      const bar2 = document.createElement('div'); bar2.className = 'fig-controls ci-bar';
      const origBtn0 = document.createElement('button'); origBtn0.type = 'button'; origBtn0.textContent = T.origin0;
      const origBtnHK = document.createElement('button'); origBtnHK.type = 'button'; origBtnHK.textContent = T.originHK;
      const newBtn = document.createElement('button'); newBtn.type = 'button'; newBtn.className = 'ci-primary'; newBtn.textContent = T.newProb;
      origBtn0.addEventListener('click', () => { shifted = false; prob = genQuizProblem(typeChoice, shifted); stageState = 0; render(); });
      origBtnHK.addEventListener('click', () => { shifted = true; prob = genQuizProblem(typeChoice, shifted); stageState = 0; render(); });
      newBtn.addEventListener('click', () => { prob = genQuizProblem(typeChoice, shifted); stageState = 0; render(); });
      bar2.append(origBtn0, origBtnHK, newBtn);
      stage.appendChild(bar2);

      const card = document.createElement('div'); card.className = 'ci-card';
      const eqBox = document.createElement('div'); eqBox.className = 'ci-eq-box';
      const hintBox = document.createElement('div'); hintBox.className = 'ci-hint'; hintBox.hidden = true;
      const revBar = document.createElement('div'); revBar.className = 'fig-controls ci-bar';
      const hintBtn = document.createElement('button'); hintBtn.type = 'button'; hintBtn.textContent = T.btnHint; hintBtn.dataset.action = 'hint';
      const revBtn = document.createElement('button'); revBtn.type = 'button'; revBtn.className = 'ci-reveal'; revBtn.textContent = T.btnReveal; revBtn.dataset.action = 'reveal';
      hintBtn.addEventListener('click', () => { stageState = Math.max(stageState, 1); render(); });
      revBtn.addEventListener('click', () => { stageState = 2; render(); });
      revBar.append(hintBtn, revBtn);
      card.append(eqBox, hintBox, revBar);
      stage.appendChild(card);

      function render() {
        drawConicSvg(svg, prob, { step: 4 });
        typeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.qtype === typeChoice)));
        origBtn0.setAttribute('aria-pressed', String(!shifted));
        origBtnHK.setAttribute('aria-pressed', String(shifted));
        if (stageState < 2) {
          eqBox.className = 'ci-eq-box ci-hidden';
          eqBox.innerHTML = `<span class="ci-qmark">?</span><div><strong>${T.hiddenTitle}</strong><div class="ci-sub">${T.hiddenSub}</div></div>`;
        } else {
          eqBox.className = 'ci-eq-box ci-revealed';
          eqBox.innerHTML = `<div class="ci-ans-label">${T.ansHead} (${T.types[prob.type]})</div><div class="ci-ans-tex">${renderTex(eqTex(prob), true)}</div>`;
        }
        if (stageState >= 1) {
          const items = buildQuizHint(prob, lang).map((h) => `<li>${h}</li>`).join('');
          hintBox.innerHTML = `<div class="ci-hint-head">${T.hintHead}</div><ol>${items}</ol>`;
          hintBox.hidden = false;
        } else {
          hintBox.hidden = true;
          hintBox.innerHTML = '';
        }
        hintBtn.setAttribute('aria-pressed', String(stageState >= 1));
        revBtn.setAttribute('aria-pressed', String(stageState >= 2));
      }
      render();
      return () => {};
    };
  }

  /* =====================================================================
     Tab 7 — បញ្ចូលសមីការ (Equation → Graph + 4 Interactive Steps)
     ===================================================================== */
  function mountPlotter(defaultType) {
    return function (stage, api, L) {
      const lang = getLang(), T = STR[lang];
      let state = defaultType === 'parabola'
        ? { type: 'parabola', horiz: false, h: 1, k: -1, p: 2, a: 4, b: 3 }
        : defaultType === 'hyperbola'
          ? { type: 'hyperbola', horiz: true, h: 0, k: 0, a: 3, b: 2, p: 2 }
          : { type: 'ellipse', horiz: true, h: 0, k: 0, a: 4, b: 3, p: 2 };
      let activeStep = 4;

      const svg = el('svg', { viewBox: `0 0 ${W} ${HT}`, role: 'img', 'aria-label': L.aria || 'conic plotter' });
      stage.appendChild(svg);

      const bar1 = document.createElement('div'); bar1.className = 'fig-controls ci-bar';
      const typeBtns = ['parabola', 'ellipse', 'hyperbola'].map((tp) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = T.types[tp]; b.dataset.ptype = tp;
        b.addEventListener('click', () => {
          state.type = tp;
          if (tp === 'ellipse' && state.a <= state.b) { state.a = 4; state.b = 3; }
          if (tp === 'parabola' && !state.p) state.p = 2;
          syncInputs(); plotAndSteps(4);
        });
        bar1.appendChild(b); return b;
      });
      const oriH = document.createElement('button'); oriH.type = 'button'; oriH.textContent = T.oriH;
      const oriV = document.createElement('button'); oriV.type = 'button'; oriV.textContent = T.oriV;
      oriH.addEventListener('click', () => { state.horiz = true; syncInputs(); plotAndSteps(activeStep); });
      oriV.addEventListener('click', () => { state.horiz = false; syncInputs(); plotAndSteps(activeStep); });
      bar1.append(oriH, oriV);
      stage.appendChild(bar1);

      const card = document.createElement('div'); card.className = 'ci-card';
      const tplBox = document.createElement('div'); tplBox.className = 'ci-tpl';
      const form = document.createElement('div'); form.className = 'ci-form';

      function mkField(key, labelTxt, stepVal) {
        const wrap = document.createElement('label'); wrap.className = 'ci-field';
        const sp = document.createElement('span'); sp.textContent = labelTxt;
        const inp = document.createElement('input');
        inp.type = 'number'; inp.step = String(stepVal || 0.5); inp.className = 'ci-num'; inp.dataset.param = key;
        inp.setAttribute('aria-label', labelTxt);
        wrap.append(sp, inp);
        return { wrap, inp };
      }
      const fH = mkField('h', 'h', 0.5);
      const fK = mkField('k', 'k', 0.5);
      const fA = mkField('a', 'a', 0.5);
      const fB = mkField('b', 'b', 0.5);
      const fP = mkField('p', 'p', 0.5);
      const plotBtn = document.createElement('button'); plotBtn.type = 'button'; plotBtn.className = 'ci-primary'; plotBtn.textContent = T.plotBtn;
      form.append(fH.wrap, fK.wrap, fA.wrap, fB.wrap, fP.wrap, plotBtn);

      const errBox = document.createElement('div'); errBox.className = 'ci-err'; errBox.hidden = true;
      const stepNav = document.createElement('div'); stepNav.className = 'fig-controls ci-bar';
      const prevBtn = document.createElement('button'); prevBtn.type = 'button'; prevBtn.textContent = T.prevStep;
      const stepInd = document.createElement('span'); stepInd.className = 'ci-step-ind';
      const nextBtn = document.createElement('button'); nextBtn.type = 'button'; nextBtn.textContent = T.nextStep;
      const allBtn = document.createElement('button'); allBtn.type = 'button'; allBtn.textContent = T.allStep;
      stepNav.append(prevBtn, stepInd, nextBtn, allBtn);

      const stepsList = document.createElement('div'); stepsList.className = 'ci-steps';
      card.append(tplBox, form, errBox, stepNav, stepsList);
      stage.appendChild(card);

      function syncInputs() {
        fH.inp.value = String(state.h);
        fK.inp.value = String(state.k);
        fA.inp.value = String(state.a);
        fB.inp.value = String(state.b);
        fP.inp.value = String(state.p);
        const isPara = state.type === 'parabola';
        fA.wrap.hidden = isPara; fB.wrap.hidden = isPara; fP.wrap.hidden = !isPara;
        typeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ptype === state.type)));
        oriH.setAttribute('aria-pressed', String(state.horiz));
        oriV.setAttribute('aria-pressed', String(!state.horiz));
      }

      function readCandidate() {
        return {
          type: state.type, horiz: state.horiz,
          h: parseFloat(fH.inp.value), k: parseFloat(fK.inp.value),
          a: parseFloat(fA.inp.value), b: parseFloat(fB.inp.value),
          p: parseFloat(fP.inp.value)
        };
      }

      function plotAndSteps(stepNum) {
        const cand = readCandidate();
        const v = validateParams(cand, lang);
        if (!v.ok) {
          errBox.textContent = v.error; errBox.hidden = false;
          return;
        }
        errBox.hidden = true;
        state = cand;
        activeStep = clamp(stepNum || 4, 1, 4);
        tplBox.innerHTML = renderTex(eqTex(state), true);
        drawConicSvg(svg, state, { step: activeStep });
        stepInd.textContent = T.stepLbl(activeStep, 4);
        prevBtn.disabled = activeStep <= 1;
        nextBtn.disabled = activeStep >= 4;

        const steps = buildSteps(state, lang);
        stepsList.innerHTML = '';
        steps.forEach((stItem, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ci-step' + (idx + 1 === activeStep ? ' active' : '');
          btn.dataset.step = String(idx + 1);
          btn.innerHTML = `<div class="ci-step-title">${stItem.title}</div><div class="ci-step-body">${stItem.html}</div>`;
          btn.addEventListener('click', () => plotAndSteps(idx + 1));
          stepsList.appendChild(btn);
        });
      }

      plotBtn.addEventListener('click', () => plotAndSteps(4));
      prevBtn.addEventListener('click', () => plotAndSteps(activeStep - 1));
      nextBtn.addEventListener('click', () => plotAndSteps(activeStep + 1));
      allBtn.addEventListener('click', () => plotAndSteps(4));
      [fH.inp, fK.inp, fA.inp, fB.inp, fP.inp].forEach((inp) => {
        inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') plotAndSteps(4); });
      });

      syncInputs();
      plotAndSteps(4);
      return () => {};
    };
  }

  window.ConicsInteractive = { genQuizProblem, validateParams, buildQuizHint, buildSteps, eqTex, mountQuiz, mountPlotter };
})();
