/* តេស្តក្នុង browser សម្រាប់មេរៀនថ្នាក់ទី ៩ Batch 2 — ដំណើរការដោយ tests/run-grade9-b2.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-6 : e);
  const KH = /[ក-៿᧠-᧿]/;
  const IDS = ['thales', 'similar-metric', 'polygons'];
  const MODES = { 'thales': 3, 'similar-metric': 2, 'polygons': 3 };
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};

  function openLesson(id) {
    $('#section-tabs button[data-section="2d"]').click();
    $('#category-pills button[data-category="all"]').click();
    $(`#lesson-list button[data-lesson="${id}"]`).click();
  }
  const setMode = (i) => $$('#figure-pane > .mode-switch > button')[i - 1].click();
  const visibleRows = () => $$('#text-pane .live [id^="v-"]').filter((s) => s.closest('tr').style.display !== 'none');
  const val = (k) => { const n = document.getElementById('v-' + k); return n ? (n.dataset.plain != null ? n.dataset.plain : n.textContent) : null; };   // KaTeX: data-plain = អត្ថបទធម្មតា
  const num = (k) => parseFloat(val(k));
  const pair = (k) => val(k).split(' = ').map(parseFloat);
  function toClient(svg, p) { const pt = svg.createSVGPoint(); pt.x = p.x; pt.y = p.y; return pt.matrixTransform(svg.getScreenCTM()); }
  function dragTo(h, p) {
    const svg = h.ownerSVGElement, c = toClient(svg, p);
    const mk = (t) => new PointerEvent(t, { clientX: c.x, clientY: c.y, pointerId: 1, bubbles: true, cancelable: true });
    h.dispatchEvent(mk('pointerdown')); h.dispatchEvent(mk('pointermove')); h.dispatchEvent(mk('pointerup'));
  }
  const handles = () => $$('#figure-pane svg circle[tabindex]');
  const badRow = (s) => /NaN|undefined|Infinity/.test(s.textContent) || s.textContent === '';
  const noBad = (where) => { const bad = visibleRows().filter(badRow); ok(bad.length === 0, `${where}: no NaN/empty readouts (${bad.map((b) => b.id).join(',')})`); };
  let seed = 4242; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const fuzz = (where, n) => {
    let bad = 0;
    for (let k = 0; k < n; k++) {
      const hs = handles(); if (!hs.length) break;
      dragTo(hs[Math.floor(rnd() * hs.length)], { x: 10 + rnd() * 380, y: 10 + rnd() * 280 });
      if (visibleRows().some(badRow)) bad++;
      if ($$('#figure-pane svg [d*="NaN"], #figure-pane svg [x*="NaN"], #figure-pane svg [y*="NaN"], #figure-pane svg [cx*="NaN"], #figure-pane svg [cy*="NaN"], #figure-pane svg [points*="NaN"], #figure-pane svg [x1*="NaN"], #figure-pane svg [y2*="NaN"]').length) bad++;
    }
    ok(bad === 0, `${where}: fuzz ${n} random drags → no NaN in readouts/SVG`);
  };
  const setN = (n) => { const r = $('#figure-pane .poly-n'); r.value = String(n); r.dispatchEvent(new Event('input', { bubbles: true })); };
  const setK = (k) => { const r = $('#figure-pane .k-slider'); r.value = String(k); r.dispatchEvent(new Event('input', { bubbles: true })); };
  const subs = () => $$('#figure-pane .sub-switch button');
  const D = Math.PI / 180;

  /* ---------- មុខងារសុទ្ធ ---------- */
  const G = window.Grade9B2;
  { const A = { x: 170, y: 38 }, B = { x: 45, y: 252 }, C = { x: 355, y: 252 };
    for (const t of [0.1, 0.4, 0.5, 0.77]) { const r = G.thalesTriangle(A, B, C, t, t);
      ok(near(r.r1, r.r2, 1e-9) && near(r.r2, r.r3, 1e-9) && near(r.r4, r.r5, 1e-9) && near(r.r4, t / (1 - t), 1e-9) && r.parallel, 'thales triangle t=' + t); }
    const r = G.thalesTriangle(A, B, C, 0.5, 0.5); ok(near(r.EF, r.BC / 2, 1e-9), 'midpoint theorem EF = BC/2');
    ok(!G.thalesTriangle(A, B, C, 0.4, 0.6).parallel, 'converse: unequal ratios → not parallel'); }
  { const A = { x: 130, y: 55 }, B = { x: 285, y: 55 }, C = { x: 355, y: 250 }, Dd = { x: 45, y: 250 };
    for (const t of [0.2, 1 / 3, 0.5, 0.8]) { const r = G.trapezoidParallel(A, B, C, Dd, t);
      ok(near(r.r1, r.r2, 1e-9) && near(r.r3, r.r4, 1e-9) && near(r.EF, r.AB + t * (r.DC - r.AB), 1e-9) && near(r.E.y, r.F.y, 1e-9), 'trapezium EF ∥ bases, ratios equal t=' + t.toFixed(2)); } }
  for (const Hx of [170, 250, 300, 385]) { const r = G.interceptPoints(Hx);
    ok(near(r.a[0], r.a[1], 1e-9) && near(r.a[1], r.a[2], 1e-9) && near(r.b[0], r.b[1], 1e-9) && near(r.k[0], r.k[2], 1e-9), 'parallels: equal segments + constant ratio Hx=' + Hx); }
  { const T = { A: { x: 60, y: 165 }, B: { x: 25, y: 265 }, C: { x: 120, y: 265 } };
    for (const k of [0.5, 1, 1.5, 2]) { const [a, b, c] = G.similarImage(T, k);
      ok(near(G.angleAt(a, b, c), G.angleAt(T.A, T.B, T.C), 1e-9) && near(Math.hypot(a.x - b.x, a.y - b.y), k * Math.hypot(T.A.x - T.B.x, T.A.y - T.B.y), 1e-9), 'similarImage k=' + k + ': angles equal, sides × k'); } }
  { const B = { x: 50, y: 240 }, C = { x: 350, y: 240 }, O = { x: 200, y: 240 };
    for (const ph of [12, 45, 55, 90, 130, 168]) { const A = { x: O.x + 150 * Math.cos(ph * D), y: O.y - 150 * Math.sin(ph * D) }; const r = G.rightRelations(A, B, C);
      ok([r.f1, r.f2, r.f3, r.f4, r.f5, r.f6].every((f) => near(f[0], f[1], 1e-6 * Math.max(1, Math.abs(f[1])))), 'right-triangle 6 relations hold φ=' + ph); } }
  { const s = G.regularStats(6, 4); ok(near(s.c, 4, 1e-9) && near(s.a, 2 * Math.sqrt(3), 1e-9) && near(s.p, 24, 1e-9) && near(s.interior, 120, 1e-9) && near(s.S, 12 * Math.sqrt(3) * 2, 1e-9) || near(s.S, 41.5692, 1e-3), 'regularStats hexagon R=4'); }
  ok(G.polyDiagonals(3) === 0 && G.polyDiagonals(4) === 2 && G.polyDiagonals(8) === 20 && G.polyDiagonals(10) === 35 && G.polyInterior(6) === 720, 'diagonal / interior-sum formulas');
  for (let n = 3; n <= 10; n++) { const R = 100, P = Array.from({ length: n }, (_, i) => ({ x: R * Math.cos(2 * Math.PI * i / n), y: R * Math.sin(2 * Math.PI * i / n) })); const st = G.regularStats(n, R);
    ok(near(G.polygonArea(P), st.S, 1e-6 * st.S), 'S = ½ap = shoelace area, n=' + n); }

  /* ---------- registry ---------- */
  const total = GeoLab.lessons.length;
  ok(IDS.every((id) => GeoLab.lessons.some((l) => l.id === id && l.grade.from === 9 && l.grade.to === 9 && l.track === 'core' && l.section === '2d')), 'three lessons registered: 2D · grade 9 · core(MoEYS)');
  ok(GeoLab.lessons.find((l) => l.id === 'polygons').category === 'polygons' && GeoLab.lessons.find((l) => l.id === 'thales').category === 'triangles' && GeoLab.lessons.find((l) => l.id === 'similar-metric').category === 'triangles', 'categories: triangles / triangles / polygons');
  ok(total >= 26, 'total lessons >= 26 (got ' + total + ')');
  ok(new RegExp(String(total)).test($('#progress-text').textContent.replace(/[០-៩]/g, (d) => '០១២៣៤៥៦៧៨៩'.indexOf(d))), 'progress bar shows total: ' + $('#progress-text').textContent);

  /* ---------- មេរៀននីមួយៗ ---------- */
  IDS.forEach((id) => {
    openLesson(id);
    const n = MODES[id];
    ok($$('#figure-pane > .mode-switch > button').length === n, `${id}: ${n} mode buttons`);
    ok(!!$('#text-pane .grade-chip, #text-pane .badge'), `${id}: grade/track badges`);
    for (let m = 1; m <= n; m++) {
      setMode(m);
      const variants = id === 'similar-metric' && m === 1 ? [0, 1, 2] : [null];
      variants.forEach((v) => {
        if (v !== null) subs()[v].click();
        const tag = `${id} mode ${m}` + (v !== null ? ' sub ' + (v + 1) : '');
        const rows = visibleRows();
        ok(rows.length >= 6, `${tag}: ${rows.length} live rows`);
        noBad(`${tag} (initial)`);
        ok(handles().length >= 1, `${tag}: has draggable handles`);
        fuzz(tag, 120);
        $('#figure-pane .btn-reset').click(); noBad(`${tag} after reset`);
      });
    }
  });
  ok(true, 'polygons n=3..10 fuzz below');
  openLesson('polygons');
  for (let m = 1; m <= 3; m++) { setMode(m); for (let n = 3; n <= 10; n++) { setN(n); noBad(`polygons mode ${m} n=${n}`); fuzz(`polygons mode ${m} n=${n}`, 25); } }

  /* ---------- invariants: thales ---------- */
  openLesson('thales'); setMode(1);
  { const A = { x: 170, y: 38 }, B = { x: 45, y: 252 }, C = { x: 355, y: 252 };
    const pt = (P, Q, t) => ({ x: P.x + (Q.x - P.x) * t, y: P.y + (Q.y - P.y) * t });
    const eqAll = (tag) => ok(near(num('m1_r1'), num('m1_r2'), 0.0011) && near(num('m1_r2'), num('m1_r3'), 0.0011) && near(num('m1_r4'), num('m1_r5'), 0.003), `thales m1 ${tag}: AE/AB = AF/AC = EF/BC, AE/EB = AF/FC (${val('m1_r1')}, ${val('m1_r2')}, ${val('m1_r3')}, ${val('m1_r4')}, ${val('m1_r5')})`);
    eqAll('initial');
    for (const t of [0.15, 0.3, 0.62, 0.85]) { dragTo(handles()[0], pt(A, B, t)); eqAll('t=' + t); ok(near(num('m1_r1'), t, 0.003), 'thales m1: AE/AB = t = ' + t); }
    dragTo(handles()[0], pt(A, B, 0.5)); ok(near(num('m1_EF'), num('m1_BC') / 2, 0.011) && /÷ 2/.test(val('m1_mid')) && /∥/.test(val('m1_eq')), 'thales m1: midpoint theorem EF = BC/2 (' + val('m1_mid') + ')');
    dragTo(handles()[1], pt(A, C, 0.8)); ok(/≠/.test(val('m1_eq')) && !/÷ 2/.test(val('m1_mid')), 'thales m1: F moved → not parallel (' + val('m1_eq') + ')');
    dragTo(handles()[1], pt(A, C, 0.5)); ok(/∥/.test(val('m1_eq')) && near(num('m1_r1'), num('m1_r2'), 0.0011), 'thales m1: converse — equal ratios → EF ∥ BC');
    fuzz('thales m1 mixed', 60); }
  setMode(2);
  { const A = { x: 130, y: 55 }, Dd = { x: 45, y: 250 };
    const chk = (tag) => ok(near(num('m2_r1'), num('m2_r2'), 0.0011) && near(num('m2_r3'), num('m2_r4'), 0.004), `thales m2 ${tag}: AE/AD = BF/BC, AE/DE = BF/FC (${val('m2_r1')}, ${val('m2_r2')}, ${val('m2_r3')}, ${val('m2_r4')})`);
    chk('initial');
    for (const t of [0.2, 0.55, 0.8]) { dragTo(handles()[0], { x: A.x + (Dd.x - A.x) * t, y: A.y + (Dd.y - A.y) * t }); chk('t=' + t); }
    dragTo(handles()[1], { x: 285 + 70 * 0.333, y: 55 + 195 * 0.333 }); ok(near(num('m2_r1'), 1 / 3, 0.001) && near(num('m2_r3'), 0.5, 0.001), 'thales m2: snaps to 1/3 → AE/DE = 0.5 (' + val('m2_r3') + ')');
    fuzz('thales m2 invariants', 80); chk('after fuzz'); }
  setMode(3);
  { const chk = (tag) => ok(near(num('m3_a1'), num('m3_a2'), 0.011) && near(num('m3_a2'), num('m3_a3'), 0.011) && near(num('m3_b1'), num('m3_b2'), 0.011) && near(num('m3_b2'), num('m3_b3'), 0.011) && near(num('m3_k1'), num('m3_k2'), 0.0011) && near(num('m3_k2'), num('m3_k3'), 0.0011), `thales m3 ${tag}: equal segments, constant ratio (${val('m3_k1')}, ${val('m3_k2')}, ${val('m3_k3')})`);
    chk('initial'); const k0 = num('m3_k1');
    for (const x of [175, 250, 380]) { dragTo(handles()[0], { x, y: 210 }); chk('Hx=' + x); }
    ok(!near(num('m3_k1'), k0, 0.01), 'thales m3: ratio changes with angle of d′'); }

  /* ---------- invariants: similar-metric ---------- */
  openLesson('similar-metric'); setMode(1);
  { subs()[0].click();
    const angs = () => ['A', 'B', 'C'].every((v) => near(num('m1a_' + v), num('m1a_' + v + '2'), 0.06));
    ok(angs() && near(num('m1a_r1'), 1.5, 0.0011) && near(num('m1a_r2'), 1.5, 0.0011) && near(num('m1a_r3'), 1.5, 0.0011), 'AA: initial angles equal, ratios = k = 1.5');
    setK(0.5); ok(near(num('m1a_r1'), 0.5, 0.0011) && near(num('m1a_r3'), 0.5, 0.0011) && val('m1a_k') === '0.50', 'AA: k = 0.5');
    setK(2); ok(near(num('m1a_r2'), 2, 0.0011) && val('m1a_k') === '2.00' && angs(), 'AA: k = 2.0');
    fuzz('AA invariants', 80); ok(angs() && near(num('m1a_r1'), 2, 0.0011) && near(num('m1a_r2'), 2, 0.0011) && near(num('m1a_r3'), 2, 0.0011), 'AA: invariants after drags');
    ok(/∠A = ∠A′/.test(val('m1a_eq')), 'AA: verdict shown');
    subs()[1].click(); setK(1.2); fuzz('SAS invariants', 60);
    ok(near(num('m1b_r1'), num('m1b_r2'), 0.0011) && near(num('m1b_r2'), num('m1b_r3'), 0.0011) && near(num('m1b_A'), num('m1b_A2'), 0.06) && near(num('m1b_A2B2'), 1.2 * num('m1b_AB'), 0.03), 'SAS: A′B′/AB = A′C′/AC = k, ∠A = ∠A′');
    subs()[2].click(); setK(1.7); fuzz('SSS invariants', 60);
    ok(near(num('m1c_r1'), 1.7, 0.0011) && near(num('m1c_r2'), 1.7, 0.0011) && near(num('m1c_r3'), 1.7, 0.0011) && near(num('m1c_B2C2'), 1.7 * num('m1c_BC'), 0.04), 'SSS: three ratios = k = 1.7'); }
  setMode(2);
  { const O = { x: 200, y: 240 }, at = (ph) => ({ x: O.x + 150 * Math.cos(ph * D), y: O.y - 150 * Math.sin(ph * D) });
    const six = (tag) => ok(['f1', 'f2', 'f3', 'f4', 'f5', 'f6'].every((f) => { const [l, r] = pair('m2_' + f); return near(l, r, 0.0151); }), `right-tri ${tag}: 6 formulas (${['f1', 'f2', 'f3', 'f4', 'f5', 'f6'].map((f) => val('m2_' + f)).join(' | ')})`);
    six('initial');
    for (const ph of [20, 60, 100, 150]) { dragTo(handles()[0], at(ph)); six('φ=' + ph); }
    dragTo(handles()[0], at(88)); ok(near(num('m2_AB'), num('m2_AC'), 0.011) && near(num('m2_AH'), num('m2_HB'), 0.011) && near(num('m2_HB'), num('m2_HC'), 0.011) && near(num('m2_BC'), 12, 0.011), 'right-tri: snap to 90° → AB = AC, AH = HB = HC = 6');
    fuzz('right-tri invariants', 120); six('after fuzz');
    ok(!!$('#figure-pane svg polyline[data-kind="right-mark"]'), 'right-angle marks drawn'); }

  /* ---------- invariants: polygons ---------- */
  openLesson('polygons'); setMode(1);
  for (let n = 3; n <= 10; n++) { setN(n);
    ok(near(num('m1_sum'), (n - 2) * 180, 0.06) && near(num('m1_ext'), 360, 0.06) && num('m1_tri') === n - 2 && num('m1_n') === n && $$('#figure-pane svg polygon').length >= n - 1, `polygon m1 n=${n}: Σint=${(n - 2) * 180}, Σext=360, ${n - 2} triangles (${val('m1_sum')}, ${val('m1_ext')})`);
    fuzz('polygons m1 invariants n=' + n, 20);
    ok(near(num('m1_sum'), (n - 2) * 180, 0.1) && near(num('m1_ext'), 360, 0.1), `polygon m1 n=${n}: invariants after drags`); }
  setN(6); $('#figure-pane .btn-view').click(); fuzz('polygons m1 exterior view', 20); ok(near(num('m1_ext'), 360, 0.1), 'polygons m1: exterior view still 360°'); $('#figure-pane .btn-view').click();
  $$('#figure-pane .n-step')[1].click(); ok(num('m1_n') === 7, 'stepper + → n=7'); $$('#figure-pane .n-step')[0].click(); $$('#figure-pane .n-step')[0].click(); ok(num('m1_n') === 5, 'stepper − − → n=5');
  for (let i = 0; i < 8; i++) $$('#figure-pane .n-step')[0].click(); ok(num('m1_n') === 3, 'stepper clamps at n=3');
  for (let i = 0; i < 12; i++) $$('#figure-pane .n-step')[1].click(); ok(num('m1_n') === 10, 'stepper clamps at n=10');
  setMode(2);
  for (let n = 3; n <= 10; n++) { setN(n); const d = n * (n - 3) / 2;
    ok(num('m2_cnt') === d && num('m2_per') === n - 3 && /✓/.test(val('m2_eq')), `polygon m2 n=${n}: diagonals counted = n(n−3)/2 = ${d}`);
    fuzz('polygons m2 n=' + n, 15); ok(num('m2_cnt') === d, `polygon m2 n=${n}: count unchanged after drags`); }
  setMode(3);
  for (let n = 3; n <= 10; n++) { setN(n);
    const R = num('m3_R'), c = num('m3_c'), a = num('m3_a'), p = num('m3_p');
    ok(near(c, 2 * R * Math.sin(Math.PI / n), 0.011) && near(a, R * Math.cos(Math.PI / n), 0.011) && near(p, n * c, 0.06) && near(num('m3_int'), (n - 2) * 180 / n, 0.011) && near(num('m3_S'), 0.5 * a * p, 0.12) && near(num('m3_S'), num('m3_chk'), 0.011), `polygon m3 n=${n}: c, a, p, interior angle, S = ½ap = measured (${val('m3_S')} vs ${val('m3_chk')})`); }
  setN(6); dragTo(handles()[0], { x: 200, y: 50 });
  ok(near(num('m3_R'), 4, 0.011) && near(num('m3_c'), 4, 0.011) && near(num('m3_p'), 24, 0.011) && near(num('m3_S'), 41.57, 0.011) && near(num('m3_int'), 120, 0.011), 'polygon m3: hexagon R=4 → c=4, p=24, S≈41.57, 120° (' + val('m3_S') + ')');
  dragTo(handles()[0], { x: 200, y: 150 }); ok(near(num('m3_R'), 1.6, 0.011), 'polygon m3: R clamped to minimum 1.6 (' + val('m3_R') + ')');
  fuzz('polygons m3 invariants', 80); ok(near(num('m3_S'), num('m3_chk'), 0.011), 'polygon m3: S = measured after drags');
  ok(/ឆកោណ/.test($('#figure-pane .poly-name').textContent), 'KM name of hexagon in selector');

  /* ---------- បេសកកម្ម (challenges) ---------- */
  const challengeDone = () => /challenge-ok/.test($('#challenge-box').innerHTML);
  openLesson('thales'); setMode(1);
  dragTo(handles()[0], { x: 170 + (45 - 170) * 0.5, y: 38 + (252 - 38) * 0.5 }); ok(challengeDone(), 'thales challenge 1 completes (midpoint)');
  $('#challenge-box [data-challenge-next]') && $('#challenge-box [data-challenge-next]').click(); setMode(2);
  dragTo(handles()[0], { x: 130 + (45 - 130) / 3, y: 55 + (250 - 55) / 3 }); ok(challengeDone(), 'thales challenge 2 completes (AE/AD = 1/3)');
  openLesson('similar-metric'); setMode(1); setK(2); ok(challengeDone(), 'similar challenge 1 completes (k = 2)');
  $('#challenge-box [data-challenge-next]') && $('#challenge-box [data-challenge-next]').click(); setMode(2);
  dragTo(handles()[0], { x: 200 + 150 * Math.cos(89 * D), y: 240 - 150 * Math.sin(89 * D) }); ok(challengeDone(), 'similar challenge 2 completes (AB = AC)');
  openLesson('polygons'); setMode(1); setN(8); ok(challengeDone(), 'polygons challenge 1 completes (n = 8)');
  $('#challenge-box [data-challenge-next]') && $('#challenge-box [data-challenge-next]').click(); setMode(3); setN(6); dragTo(handles()[0], { x: 200, y: 50 }); ok(challengeDone(), 'polygons challenge 2 completes (hexagon R = 4)');

  /* ---------- Quiz + progress + localStorage ---------- */
  localStorage.clear(); document.getElementById('progress-reset').click(); document.getElementById('progress-reset').click();
  const before = +$('#progress-text').dataset.done;
  const ANS = [1, 2, 0];
  IDS.forEach((id, i) => {
    openLesson(id);
    const opts = $$('#quiz-box .quiz-opt'); ok(opts.length === 3, `${id}: quiz has 3 options`);
    opts[(ANS[i] + 1) % 3].click();
    ok(!$('#quiz-box .quiz-ok'), `${id}: wrong answer not accepted`);
    $$('#quiz-box .quiz-opt')[ANS[i]].click();
    ok(!!$('#quiz-box .quiz-ok'), `${id}: correct answer accepted`);
    ok(+$('#progress-text').dataset.done === before + i + 1, `${id}: progress +1 → ${$('#progress-text').dataset.done}`);
  });
  ok(JSON.parse(localStorage.getItem('geolab_done_v1')).filter((x) => IDS.includes(x)).length === 3, 'localStorage geolab_done_v1 saved 3 new ids');
  ok(!!$('#lesson-list .done-mark'), 'done ✓ mark in list');

  /* ---------- EN: គ្មានអក្សរខ្មែរ ---------- */
  $('.lang-switch button[data-lang="en"]').click();
  IDS.forEach((id) => {
    openLesson(id);
    for (let m = 1; m <= MODES[id]; m++) {
      setMode(m);
      if (id === 'similar-metric' && m === 1) subs().forEach((b) => b.click());
      if (id === 'polygons') for (let n = 3; n <= 10; n++) setN(n);
      if (id === 'thales' && m === 1) { dragTo(handles()[1], { x: 300, y: 200 }); }
      const txt = $('#figure-pane').textContent + ' ' + $$('#figure-pane svg').map((s) => s.getAttribute('aria-label')).join(' ') + ' ' + $$('#figure-pane [aria-label]').map((s) => s.getAttribute('aria-label')).join(' ') + ' ' + $('#text-pane').innerText + ' ' + $('#lesson-list').innerText;
      ok(!KH.test(txt), `EN ${id} mode ${m}: no Khmer characters` + (KH.test(txt) ? ' → ' + txt.match(/.{0,20}[ក-៿]+.{0,20}/)[0] : ''));
      noBad(`EN ${id} mode ${m}`);
    }
    const rows = $$('#text-pane .live th').map((t) => t.textContent); ok(rows.length > 20 && rows.every((r) => /[A-Za-z∠|(²]/.test(r)), `EN ${id}: ${rows.length} live rows labelled`);
    ok(!!$('#challenge-box') && !KH.test($('#challenge-box').innerText) && !KH.test($('#quiz-box').innerText), `EN ${id}: challenges + quiz in English`);
  });
  openLesson('polygons'); setMode(1); setN(6); ok($('#figure-pane .poly-name').textContent.indexOf('Hexagon') > -1 && val('m1_name') === 'Hexagon', 'EN polygon name: Hexagon'); setN(10); ok(val('m1_name') === 'Decagon', 'EN polygon name: Decagon');
  ok(!KH.test($('#progress-text').textContent + $('#app-title').textContent), 'EN progress/header no Khmer');
  $('.lang-switch button[data-lang="km"]').click(); openLesson('polygons'); setMode(1); setN(3);
  ok(/ត្រីកោណ/.test($('#figure-pane .poly-name').textContent) && /ទ្រឹស្តី|ពហុកោណ/.test($('#text-pane').innerText), 'KM mode shows Khmer text');
  setN(10); ok(/ទសកោណ/.test($('#figure-pane .poly-name').textContent), 'KM name: ទសកោណ');

  /* ---------- Projector ---------- */
  IDS.forEach((id) => {
    openLesson(id);
    $('#projector-btn').click(); ok(document.body.classList.contains('projector') && !document.querySelector('.pane-figure').hidden, `projector mode on with ${id}`);
    fuzz('projector fuzz ' + id, 15); $('#projector-exit').click(); ok(!document.body.classList.contains('projector'), `projector mode off (${id})`);
  });

  /* ---------- ចលនាសង់ដោយដែកឈាន / បន្ទាត់ / បន្ទាត់កែង (pyth-apps, thales, similar-metric — មេរៀនទី ១៥–១៦) ---------- */
  {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    async function until(cond, limit, step) { for (let t = 0; t < (limit || 20000); t += (step || 40)) { if (cond()) return true; await wait(step || 40); } return cond(); }
    Construct2D.animSpeed = 10;
    Construct2D.scheduler = { request: (fn) => setTimeout(() => fn(performance.now()), 16), cancel: (h) => clearTimeout(h) };   // rAF មិនដើរក្នុង headless virtual-time
    $('.lang-switch button[data-lang="km"]').click();
    const stageSvg = () => $('#figure-pane .mode-stage svg');
    const bar = () => $('#figure-pane .replay-bar');
    const btn = (c) => bar().querySelector(c);
    const tool = () => stageSvg().querySelector('.anim-layer').getAttribute('data-tool');
    const nanAttr = () => { let bad = 0; stageSvg().querySelectorAll('*').forEach((n) => { for (const a of n.attributes) if (/NaN|undefined|Infinity/.test(a.value)) bad++; }); return bad; };
    const clean = () => stageSvg().querySelectorAll('mask').length === 0 && stageSvg().querySelectorAll('[mask]').length === 0 && stageSvg().querySelectorAll('.anim-temp').length === 0 && stageSvg().querySelectorAll('.step-hidden').length === 0 && tool() === 'none';
    // [មេរៀន, របៀប, ឧបករណ៍តាមជំហាន]
    const PLAN = [
      ['pyth-apps', 2, ['ruler+square', 'ruler']],
      ['pyth-apps', 3, ['ruler', 'compass+ruler', 'square']],
      ['thales', 1, ['ruler', null, 'square']],
      ['thales', 2, ['ruler+square', 'ruler', 'square']],
      ['similar-metric', 2, ['ruler', 'compass', 'ruler', 'square']],
      ['polygons', 3, ['compass', 'protractor', 'ruler', 'square']]          // មេរៀនទី ១៧ — ដែកឈាន → រ៉ាប់ព័រទ័រ → បន្ទាត់ → បន្ទាត់កែង
    ];
    const NOANIM = [['pyth-apps', 1], ['pyth-apps', 4], ['pyth-apps', 5], ['thales', 3], ['similar-metric', 1], ['polygons', 1], ['polygons', 2]];
    const fresh = (id, m) => { openLesson(id); setMode(m); };
    const err0 = window.__errors.length;

    NOANIM.forEach(([id, m]) => { fresh(id, m); ok(!bar(), `anim ${id} mode ${m}: no construction demo (not requested)`); });

    for (const [id, m, tools] of PLAN) {
      const tag = `anim ${id} m${m}`, N = tools.length;
      fresh(id, m);
      ok(!!bar() && !!btn('.rp-play') && /▶ លេងចលនាសង់/.test(btn('.rp-play').textContent), `${tag}: KM «▶ លេងចលនាសង់» button`);
      ok($$('#figure-pane .replay-bar > *').map((n) => n.className.split(' ')[0]).join() === 'rp-prev,replay-ind,rp-next,rp-play,rp-all', `${tag}: Prev / Next / ▶ / Show all`);
      // Play ពីជំហាន ១ ដល់ចុង
      const seen = tools.map(() => []); const steps = new Set(); let bad = 0;
      btn('.rp-play').click();
      ok(bar().dataset.anim === 'running' && /⏸ ផ្អាក/.test(btn('.rp-play').textContent), `${tag}: Play → running, «⏸ ផ្អាក»`);
      for (let k = 0; k < 4000 && bar().dataset.anim !== 'idle'; k++) {
        await wait(16);
        const st = +bar().dataset.step; if (st >= 1) { steps.add(st); const t = tool(); if (!seen[st - 1].includes(t)) seen[st - 1].push(t); }
        if (nanAttr()) bad++;
      }
      ok(bar().dataset.anim === 'idle' && bar().dataset.step === String(N) && steps.size === N, `${tag}: Play visits steps 1…${N} then idles`);
      tools.forEach((want, i) => { const got = seen[i].filter((t) => t !== 'none').sort().join('+') || null; ok(got === want, `${tag}: step ${i + 1} tool = ${want || 'none'} (saw ${got})`); });
      ok(bad === 0 && nanAttr() === 0, `${tag}: no NaN while animating`);
      ok(clean() && /▶/.test(btn('.rp-play').textContent), `${tag}: end state — masks/temp removed, all visible, tools hidden, button back to ▶`);
      // Pause / resume
      btn('.rp-all').click(); btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
      btn('.rp-play').click();
      ok(bar().dataset.anim === 'paused' && /▶/.test(btn('.rp-play').textContent), `${tag}: Pause → paused`);
      const snap = stageSvg().querySelector('.anim-layer').innerHTML; await wait(300);
      ok(stageSvg().querySelector('.anim-layer').innerHTML === snap, `${tag}: paused animation is frozen`);
      btn('.rp-play').click(); await until(() => bar().dataset.anim === 'idle', 15000, 16);
      ok(bar().dataset.step === String(N) && clean(), `${tag}: resume completes`);
      // សុវត្ថិភាព ១: អូសចំណុចពេលកំពុងលេង
      btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16); await wait(40);
      dragTo(handles()[0], { x: 150 + rnd() * 100, y: 100 + rnd() * 100 });
      ok(bar().dataset.anim === 'idle' && tool() === 'none' && stageSvg().querySelectorAll('[mask]').length === 0 && stageSvg().querySelectorAll('.anim-temp').length === 0, `${tag}: dragging a point stops the demo & hides tools`);
      await wait(200); ok(nanAttr() === 0 && bar().dataset.anim === 'idle', `${tag}: no NaN / no zombie after drag`);
      // ជំហានបន្ទាប់ — លេងតែជំហានមួយ
      btn('.rp-all').click(); btn('.rp-next').click();
      ok(bar().dataset.step === '1' && bar().dataset.anim === 'running', `${tag}: Next animates step 1`);
      await until(() => bar().dataset.anim === 'idle', 8000, 16);
      ok(bar().dataset.step === '1' && bar().dataset.anim === 'idle', `${tag}: Next plays ONLY that step`);
      // សុវត្ថិភាព ២: កំណត់ទីតាំងដើម
      btn('.rp-all').click(); btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16); await wait(40);
      $('#figure-pane .btn-reset').click();
      ok(bar().dataset.anim === 'idle' && tool() === 'none', `${tag}: Reset stops the demo & hides tools`);
      await wait(150); ok(nanAttr() === 0, `${tag}: no NaN after Reset`);
      // សុវត្ថិភាព ៣: ប្តូរ Tab/របៀប
      btn('.rp-all').click(); btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
      const e1 = window.__errors.length; setMode(m === 1 ? 2 : 1);
      await wait(300);
      ok(window.__errors.length === e1 && (!bar() || bar().dataset.anim === 'idle') && nanAttr() === 0, `${tag}: switching mode mid-play → clean, no error`);
      // សុវត្ថិភាព ៤: ប្តូរមេរៀន
      fresh(id, m); btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
      openLesson('polygons'); await wait(300);
      ok(window.__errors.length === e1 && !!$('#figure-pane svg'), `${tag}: switching lesson mid-play → no error`);
    }
    // ភាសា EN និង Projector
    $('.lang-switch button[data-lang="en"]').click();
    for (const [id, m] of PLAN) {
      fresh(id, m);
      const t0 = btn('.rp-play').textContent;
      ok(t0 === '▶ Play construction' && !KH.test($('#figure-pane').textContent + $('#text-pane').innerText), `anim EN ${id} m${m}: «${t0}», no Khmer`);
      btn('.rp-play').click(); ok(btn('.rp-play').textContent === '⏸ Pause', `anim EN ${id} m${m}: «⏸ Pause»`);
      await until(() => bar().dataset.anim === 'idle', 15000, 16);
      ok(!KH.test($('#figure-pane').textContent + $('#text-pane').innerText + $$('#figure-pane svg').map((x) => x.getAttribute('aria-label')).join()) && nanAttr() === 0, `anim EN ${id} m${m}: still no Khmer / NaN after play`);
    }
    $('.lang-switch button[data-lang="km"]').click();
    for (const [id, m] of [PLAN[1], PLAN[3], PLAN[4], PLAN[5]]) {
      fresh(id, m); $('#projector-btn').click();
      ok(document.body.classList.contains('projector') && btn('.rp-play').offsetParent !== null, `anim projector ${id} m${m}: Play button visible`);
      btn('.rp-play').click(); await until(() => bar().dataset.anim === 'idle', 15000, 16);
      ok(clean() && nanAttr() === 0, `anim projector ${id} m${m}: play completes cleanly`);
      $('#projector-exit').click();
    }
    /* ---- ពហុកោណនិយ័ត: រ៉ាប់ព័រទ័រ ៣៦០°/n ដាក់កំពូលទាំង n, បន្ទាត់ភ្ជាប់ n ជ្រុង, អាប៉ូតែម a ---- */
    $('.lang-switch button[data-lang="km"]').click();
    for (const n of [3, 4, 7, 10]) {
      const tag = `polygon anim n=${n}`;
      fresh('polygons', 3); setN(n);
      const e1 = window.__errors.length;
      const layer = () => stageSvg().querySelector('.anim-layer'), prot = () => layer().querySelector('.anim-protractor');
      ok(stageSvg().querySelectorAll('line[stroke="#1f2937"]').length >= n, `${tag}: n edges drawn as separate lines`);
      btn('.rp-all').click(); btn('.rp-next').click(); await until(() => bar().dataset.anim === 'idle', 8000, 16); btn('.rp-next').click();   // ជំហានទី ២ (រ៉ាប់ព័រទ័រ)
      const labels = new Set(); let shown = 0, badT = 0;
      for (let k = 0; k < 3000 && bar().dataset.anim !== 'idle'; k++) {
        await wait(16);
        if (tool() === 'protractor') { shown++; const t = layer().querySelector(':scope > text'); if (t) { labels.add(t.textContent); if (!/^\d+°$/.test(t.textContent)) badT++; } }
      }
      ok(shown > 0 && prot().getAttribute('display') === 'none', `${tag}: protractor overlay shows during step 2 then hides`);
      const vals = [...labels].map((x) => parseInt(x, 10));
      ok(badT === 0 && vals.length > 0 && vals.every((v) => v >= 0 && v <= 180), `${tag}: protractor reads whole angles 0–180° (${vals.slice(-3).join(',')})`);
      ok(vals.some((v) => Math.abs(v - 360 / n) <= 0.51) || vals.some((v) => Math.abs(v - 360 / n) <= 1), `${tag}: first vertex measured at 360°/n = ${(360 / n).toFixed(1)}°`);
      // លេងពេញ: n កំពូល, a = R cos(π/n)
      btn('.rp-all').click(); btn('.rp-play').click(); await until(() => bar().dataset.anim === 'idle', 60000, 16);
      ok(bar().dataset.step === '4' && clean() && nanAttr() === 0, `${tag}: full play ends clean`);
      const ln = $$('#figure-pane .mode-stage svg line').filter((x) => x.getAttribute('stroke') === '#dc2626' && x.getAttribute('stroke-width') === '3')[0];
      const aLen = ln ? Math.hypot(+ln.getAttribute('x2') - +ln.getAttribute('x1'), +ln.getAttribute('y2') - +ln.getAttribute('y1')) : NaN;
      ok(near(aLen, 100 * Math.cos(Math.PI / n), 0.01), `${tag}: apothem a = R·cos(π/n) = ${aLen.toFixed(2)}`);
      // ប្តូរ n ពេលកំពុងលេង → ឈប់ស្អាត
      btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
      setN(n === 3 ? 5 : 3); await wait(250);
      ok(window.__errors.length === e1 && bar().dataset.anim === 'idle' && tool() === 'none' && nanAttr() === 0, `${tag}: changing n mid-play → stops, no error`);
    }
    ok(window.__errors.length === err0, 'anim: no uncaught JS errors during demos');
    Construct2D.animSpeed = 1;
  }

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
