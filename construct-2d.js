/* សំណង់ធរណីមាត្រ 2D (ថ្នាក់ទី ៧–៩)
   មេរៀនទី ១ (perp-bisector): មេដ្យាទ័រនៃអង្កត់ — អូសចំណុច A, B បាន */
(function (global) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const W = 400, H = 300, UNIT = 25;           // 1 ឯកតា = 25 ឯកតា SVG
  const MARGIN = 20, MIN_LEN = 25;
  const INITIAL = { A: { x: 90, y: 190 }, B: { x: 290, y: 120 } };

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
      h.setPointerCapture(e.pointerId);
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
    return h;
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

  /** Step-by-Step Replay: steps = [[ធាតុ SVG នៃជំហាន 1], ..., [ជំហាន N]]; ធាតុមិននៅក្នុង steps តែងតែបង្ហាញ
      step = null → បង្ហាញទាំងអស់ (លំនាំដើម, ដូចដើម) ; 1..N → បង្ហាញដល់ជំហានទី step */
  function makeReplay(hooks, steps) {
    const L = hooks.labels || {};
    const N = steps.length, fmt = hooks.fmtNum || String;
    let step = null;
    const bar = document.createElement('div');
    bar.className = 'replay-bar';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', L.replayAria || 'step-by-step');
    const mk = (txt, cls) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; if (cls) b.className = cls; return b; };
    const bPrev = mk(L.replayPrev || '‹ Previous', 'rp-prev');
    const ind = document.createElement('span'); ind.className = 'replay-ind'; ind.setAttribute('aria-live', 'polite');
    const bNext = mk(L.replayNext || 'Next ›', 'rp-next');
    const bAll = mk(L.replayAll || 'Show all', 'rp-all');
    bar.append(bPrev, ind, bNext, bAll);

    function apply() {
      steps.forEach((group, i) => group.forEach((node) => node.classList.toggle('step-hidden', step != null && i + 1 > step)));
      const k = step == null ? N : step;
      ind.textContent = step == null ? (L.replayAllInd || 'All steps')
        : (L.replayStep || 'Step {k} / {n}').replace('{k}', fmt(step)).replace('{n}', fmt(N));
      bPrev.disabled = k <= 1 && step != null;
      bNext.disabled = step === N;
      bAll.disabled = step == null;
      bar.dataset.step = step == null ? 'all' : String(step);
      if (hooks.onStep) hooks.onStep(step);
    }
    bPrev.addEventListener('click', () => { step = Math.max(1, (step == null ? N : step) - 1); apply(); });
    bNext.addEventListener('click', () => { step = step == null ? 1 : Math.min(N, step + 1); apply(); });
    bAll.addEventListener('click', () => { step = null; apply(); });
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
    const P = { A: { ...INITIAL.A }, B: { ...INITIAL.B } };
    let showArcs = true;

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
      lblRight.setAttribute('x', M.x + (ux + nx) * 26);
      lblRight.setAttribute('y', M.y + (uy + ny) * 26 + 4);

      // ធ្នូសំណង់: រង្វង់ផ្ចិត A និង B កាំ 0.75·AB កាត់គ្នាត្រង់ P, Q ដែលនៅលើមេដ្យាទ័រ
      const r = 0.75 * d, hgt = Math.sqrt(r * r - (d / 2) * (d / 2));
      [[arcA, A], [arcB, B]].forEach(([c, p]) => {
        c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', r);
      });
      pP.setAttribute('cx', M.x + nx * hgt); pP.setAttribute('cy', M.y + ny * hgt);
      pQ.setAttribute('cx', M.x - nx * hgt); pQ.setAttribute('cy', M.y - ny * hgt);
      arcs.style.display = cross.style.display = showArcs ? '' : 'none';

      // ស្លាកឈ្មោះចំណុច ដាក់ក្រៅអង្កត់
      const off = 24;
      lblA.setAttribute('x', A.x - ux * off); lblA.setAttribute('y', A.y - uy * off + 5);
      lblB.setAttribute('x', B.x + ux * off); lblB.setAttribute('y', B.y + uy * off + 5);
      lblM.setAttribute('x', M.x - nx * 14 - ux * 4); lblM.setAttribute('y', M.y - ny * 14 + 5);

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
        P[key] = p;
        update();
      });
    });

    const bar = buildControls(labels, () => showArcs,
      () => { showArcs = !showArcs; update(); },
      () => { P.A = { ...INITIAL.A }; P.B = { ...INITIAL.B }; update(); });

    container.append(svg, bar, makeReplay(hooks, [
      [tickAM, tickMB, m, lblM],                // ១. អង្កត់ AB និងចំណុចកណ្តាល M
      [arcA],                                   // ២. រង្វង់ផ្ចិត A
      [arcB, pP, pQ],                           // ៣. រង្វង់ផ្ចិត B និងចំណុចប្រសព្វ P, Q
      [bis, rightAngle, lblRight]               // ៤. មេដ្យាទ័រ PQ
    ]));
    update();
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
      let mode = null;
      function setMode(key) {
        if (key === mode) return;
        mode = key;
        stage.innerHTML = '';
        btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === key)));
        if (hooks.onMode) hooks.onMode(key);
        if (key === 'explore') mountExplore(stage, hooks);
        else { if (hooks.onStep) hooks.onStep(null); mountConstruct(stage, hooks); }
      }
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
    let showArcs = true;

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

    function update() {
      const { A, B, C } = P;
      const uA = unit(B, A), uC = unit(B, C);
      const sx = uA.x + uC.x, sy = uA.y + uC.y, sl = Math.hypot(sx, sy);
      const w = { x: sx / sl, y: sy / sl };                     // ទិសកន្លះបន្ទាត់ពុះមុំ
      const r = Math.min(55, 0.6 * Math.min(uA.d, uC.d));       // កាំសំណង់
      const Pp = { x: B.x + r * uA.x, y: B.y + r * uA.y };      // ធ្នូ B កាត់ BA
      const Qp = { x: B.x + r * uC.x, y: B.y + r * uC.y };      // ធ្នូ B កាត់ BC
      const D = { x: B.x + r * sx, y: B.y + r * sy };           // ធ្នូពី P និង Q (កាំ r) កាត់គ្នា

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
    });

    const bar = buildControls(labels, () => showArcs,
      () => { showArcs = !showArcs; update(); },
      () => { ['A', 'B', 'C'].forEach((n) => { P[n] = { ...INIT[n] }; }); update(); });

    container.append(svg, bar, makeReplay(hooks, [
      [],                                       // ១. មុំ ABC (កំពូល B) — កាំ BA, BC បង្ហាញជានិច្ច
      [arcB, dotP, dotQ],                       // ២. ធ្នូផ្ចិត B កាត់ BA ត្រង់ P, BC ត្រង់ Q
      [arcP, arcQ, dotD, lblD],                 // ៣. ធ្នូផ្ចិត P, Q កាត់គ្នាត្រង់ D
      [bis, m1a, m1b, m2a, m2b]                 // ៤. កន្លះបន្ទាត់ BD និងសញ្ញាមុំស្មើ
    ]));
    update();
  }

  /* មេរៀនទី ៣: រង្វង់ចារឹកក្រៅត្រីកោណ — អូសកំពូល A, B, C */
  function mountCircumcircle(container, hooks) {
    const labels = hooks.labels || {};
    const INIT = { A: { x: 80, y: 220 }, B: { x: 320, y: 230 }, C: { x: 200, y: 60 } };
    const P = { A: { ...INIT.A }, B: { ...INIT.B }, C: { ...INIT.C } };
    const MIN_SIDE = 30, MIN_ANGLE = 10;       // កំហិត: ជ្រុងខ្លីបំផុត / មុំតូចបំផុត (ដឺក្រេ)
    let showAux = true;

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
    });

    const bar = buildControls(labels, () => showAux,
      () => { showAux = !showAux; update(); },
      () => { ['A', 'B', 'C'].forEach((n) => { P[n] = { ...INIT[n] }; }); update(); });

    container.append(svg, bar, makeReplay(hooks, [
      [],                                       // ១. ត្រីកោណ ABC — បង្ហាញជានិច្ច
      [bisectors[0], bisectors[1], mids[0], mids[1]],   // ២. មេដ្យាទ័រនៃ AB និង BC
      [bisectors[2], mids[2], dotO, lblO],      // ៣. ចំណុចប្រសព្វ O (មេដ្យាទ័រ CA ក៏កាត់ត្រង់ O)
      [circle, radii[0], radii[1], radii[2]]    // ៤. រង្វង់ផ្ចិត O កាំ R = OA
    ]));
    update();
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
    W, H, UNIT, MARGIN, el, text, clamp, drawGrid, toSvg, attachDrag, makeHandle, buildControls, arcPath, unitVec
  };

  global.Construct2D = Construct2D;
})(window);
