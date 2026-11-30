/* តេស្តក្នុង browser សម្រាប់មេរៀនបន្ទាត់ និងប្លង់ក្នុងលំហ 3D (lines-planes-3d-g12 — Grade 12, 8 Modes)
   ដំណើរការដោយ tests/run-lines-planes-3d-g12.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-6 : e);
  const KH = /[ក-៿᧠-᧿]/;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};

  const LP = window.LinesPlanes3DG12;
  ok(!!LP, 'LinesPlanes3DG12 helpers exported');

  /* ---------- 1. មុខងារគណិតវិទ្យា 3D សុទ្ធ ---------- */
  ok(LP.vec3Dot([2, -1, 1], [1, 3, 1]) === 0, 'vec3Dot perpendicular = 0');
  { const c = LP.vec3Cross([1, 0, 0], [0, 1, 0]); ok(c[0] === 0 && c[1] === 0 && c[2] === 1, 'vec3Cross i × j = k'); }
  ok(near(LP.vec3Mag([1, 2, 2]), 3), 'vec3Mag(1,2,2) = 3');
  ok(near(LP.pointPlaneDist([1, 2, 1], { a: 2, b: 1, c: -2, d: 4 }), 2), 'pointPlaneDist M(1,2,1) to 2x+y-2z+4=0 is 2');
  { const H = LP.footOnPlane([1, 2, 1], { a: 2, b: 1, c: -2, d: 4 });
    ok(near(LP.planeEval({ a: 2, b: 1, c: -2, d: 4 }, H), 0, 1e-6), 'footOnPlane lies on (P)'); }
  { const M = LP.lineAt([1, -1, 1], [1, 1, 1], 2); ok(M[0] === 3 && M[1] === 1 && M[2] === 3, 'lineAt A+2u = (3,1,3)'); }
  ok(LP.planeRelation({ a: 1, b: 1, c: 2, d: -2 }, { a: 2, b: 2, c: 4, d: 4 }) === 'parallel', 'planeRelation detects parallel');
  ok(LP.planeRelation({ a: 1, b: 0, c: 0, d: 0 }, { a: 0, b: 0, c: 1, d: 0 }) === 'perpendicular' && near(LP.planeAngleDeg({ a: 1, b: 0, c: 0, d: 0 }, { a: 0, b: 0, c: 1, d: 0 }), 90), 'planeRelation detects perpendicular (90°)');
  { const ln = LP.planeIntersectionLine({ a: 1, b: 0, c: 0, d: 0 }, { a: 0, b: 1, c: 0, d: 0 });
    ok(!!ln && near(Math.abs(ln.dir[2]), 1), 'planeIntersectionLine x=0 ∩ y=0 is Oz'); }
  ok(near(LP.parallelPlaneDist({ a: 1, b: 2, c: 2, d: -3 }, { a: 1, b: 2, c: 2, d: 3 }), 2), 'parallelPlaneDist |-3-3|/3 = 2');
  { const sk = LP.lineLineDist([0, 0, 1], [1, 0, 0], [0, 0, -2], [0, 1, 0]);
    const pa = LP.lineLineDist([0, 0, 0], [1, 0, 0], [0, 3, 4], [1, 0, 0]);
    ok(sk.kind === 'skew' && near(sk.dist, 3) && pa.kind === 'parallel' && near(pa.dist, 5), 'lineLineDist skew (3) & parallel (5)'); }
  { const s1 = LP.spherePlaneRelation([0, 0, 0], 5, { a: 0, b: 0, c: 1, d: -3 });
    const s2 = LP.spherePlaneRelation([0, 0, 0], 5, { a: 0, b: 0, c: 1, d: -5 });
    const s3 = LP.spherePlaneRelation([0, 0, 0], 5, { a: 0, b: 0, c: 1, d: -7 });
    ok(s1.status === 'intersecting' && near(s1.r, 4) && s2.status === 'tangent' && s3.status === 'disjoint' && near(s3.gap, 2), 'spherePlaneRelation intersecting (r=4), tangent, disjoint (gap=2)'); }

  /* ---------- 2. ចុះបញ្ជីមេរៀន #45 (8 របៀប) ---------- */
  const les = GeoLab.lessons.find((l) => l.id === 'lines-planes-3d-g12');
  ok(!!les && GeoLab.lessons.length === 47 && les.section === '3d' && les.grade.from === 12 && les.grade.to === 12 && les.track === 'core', 'lines-planes-3d-g12 registered (47 lessons total, 3D, Grade 12, core)');

  const openLP = () => {
    $('#grade-tabs button[data-grade="all"]').click();
    $('#category-pills button[data-category="all"]').click();
    $('#lesson-list button[data-lesson="lines-planes-3d-g12"]').click();
  };
  const sel = () => $('#figure-pane select.mode-select');
  const setMode = (i) => { const s = sel(); s.selectedIndex = i - 1; s.dispatchEvent(new Event('change', { bubbles: true })); };
  const visibleRows = () => $$('#text-pane .live [id^="v-"]').filter((s) => s.closest('tr').style.display !== 'none');
  const val = (k) => { const n = document.getElementById('v-' + k); return n ? (n.dataset.plain != null ? n.dataset.plain : n.textContent) : null; };
  const noBad = (where) => {
    const bad = visibleRows().filter((s) => /NaN|undefined|Infinity/.test(s.textContent) || s.textContent === '');
    ok(bad.length === 0, `${where}: no NaN/empty readouts`);
  };

  openLP();
  ok(!!sel() && sel().options.length === 8 && !!$('#figure-pane .mode-prev') && !!$('#figure-pane .mode-next'), '8-mode single-row dropdown with Prev/Next buttons');

  /* ---------- 3. របៀបទាំង ៨ + ចលនា ▶ / ⏸ ---------- */
  // Mode 1
  setMode(1);
  ok(!!$('#figure-pane canvas') && visibleRows().length === 4, 'Mode 1: 3D canvas + 4 live rows');
  { const p = $('#figure-pane .btn-vec-play');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 1: Play starts animation');
    p.click(); ok(p.getAttribute('aria-pressed') === 'false', 'Mode 1: Pause pauses animation');
    p.click(); $('#figure-pane .btn-reset').click(); ok(p.getAttribute('aria-pressed') === 'false', 'Mode 1: Reset stops animation'); }
  noBad('Mode 1');

  // Mode 2
  setMode(2);
  { const sl = $('#figure-pane .sliders input[type=range]'), p = $('#figure-pane .btn-vec-play');
    p.click(); sl.value = '2'; sl.dispatchEvent(new Event('input', { bubbles: true }));
    ok(p.getAttribute('aria-pressed') === 'false' && /\(3, 1, 3\)/.test(val('m2_M')), 'Mode 2: slider stops animation and updates M(2)=(3,1,3)'); }
  noBad('Mode 2');

  // Mode 3
  setMode(3);
  { const p = $('#figure-pane .btn-vec-play');
    p.click(); $('#figure-pane .lp-rel-btn[data-rel="perp"]').click();
    ok(p.getAttribute('aria-pressed') === 'false' && /90°/.test(val('m3_ang')), 'Mode 3: Perpendicular preset stops animation and shows 90°'); }
  noBad('Mode 3');

  // Mode 4
  setMode(4);
  { const p = $('#figure-pane .btn-vec-play');
    p.click(); $('#figure-pane .btn-reset').click();
    ok(p.getAttribute('aria-pressed') === 'false' && /2\.67/.test(val('m4_d')), 'Mode 4: Reset stops animation, initial d = 2.67'); }
  noBad('Mode 4');

  // Mode 5: Parallel Planes Distance
  setMode(5);
  { const p = $('#figure-pane .btn-vec-play');
    ok(/d = 2/.test(val('m5_d')), 'Mode 5 initial parallel plane distance = 2');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 5: Play starts sliding animation');
    $('#figure-pane .btn-reset').click(); ok(p.getAttribute('aria-pressed') === 'false', 'Mode 5: Reset stops animation'); }
  noBad('Mode 5');

  // Mode 6: Two Lines Distance (Skew & Parallel)
  setMode(6);
  { const p = $('#figure-pane .btn-vec-play');
    ok($$('#figure-pane .lp-ll-btn').length === 2 && /d = 2/.test(val('m6_d')), 'Mode 6: Skew/Parallel toggle, initial skew d = 2');
    p.click(); $('#figure-pane .lp-ll-btn[data-kind="para"]').click();
    ok(p.getAttribute('aria-pressed') === 'false' && /2\.24/.test(val('m6_d')), 'Mode 6: Parallel preset stops animation and updates d = √5 ≈ 2.24'); }
  noBad('Mode 6');

  // Mode 7: Sphere & Plane Intersection
  setMode(7);
  { const sls = $$('#figure-pane .sliders input[type=range]'), p = $('#figure-pane .btn-vec-play');
    ok(/r = 2/.test(val('m7_r')), 'Mode 7 initial intersecting circle r = 2 (R=2.5, d=1.5)');
    p.click(); sls[1].value = '2.5'; sls[1].dispatchEvent(new Event('input', { bubbles: true }));
    ok(p.getAttribute('aria-pressed') === 'false' && /d = R/.test(val('m7_status')), 'Mode 7: slider h=2.5 stops animation and detects Tangent (d = R)');
    sls[1].value = '3.5'; sls[1].dispatchEvent(new Event('input', { bubbles: true }));
    ok(/d > R/.test(val('m7_status')), 'Mode 7: slider h=3.5 detects Disjoint (d > R)'); }
  noBad('Mode 7');

  // Mode 8: Interactive 3D Quiz (2-stage reveal)
  setMode(8);
  ok(!$('#figure-pane .btn-vec-play'), 'Mode 8: no Play animation button on Quiz mode');
  ok($('#figure-pane .lp3q-val').textContent === '?' && $('#figure-pane .lp3q-hint').hidden && val('m8_ans') === '?', 'Mode 8 stage 0: answer & hint hidden');
  $('#figure-pane .lp3q-hint-btn').click();
  ok(!$('#figure-pane .lp3q-hint').hidden && $('#figure-pane .lp3q-val').textContent === '?', 'Mode 8 stage 1: formula/hint shown, answer still hidden');
  $('#figure-pane .lp3q-reveal-btn').click();
  ok($('#figure-pane .lp3q-val').dataset.plain !== '?' && val('m8_ans') !== '?', 'Mode 8 stage 2: exact KaTeX solution revealed');
  $('#figure-pane .lp3q-type-btn[data-kind="sph"]').click();
  $('#figure-pane .lp3q-reveal-btn').click();
  ok(/r = 4/.test($('#figure-pane .lp3q-val').dataset.plain), 'Mode 8 Sphere-Plane quiz reveals r = 4');
  noBad('Mode 8');

  /* ---------- 4. KaTeX & Projector & EN 0-Khmer ---------- */
  if (window.katex) {
    ok($$('#text-pane .katex-error, #figure-pane .katex-error').length === 0, '0 KaTeX errors on lines-planes-3d-g12');
  }
  $('.lang-switch button[data-lang="en"]').click();
  openLP();
  for (let m = 1; m <= 8; m++) {
    setMode(m);
    if (m <= 7) { const p = $('#figure-pane .btn-vec-play'); p.click(); ok(p.textContent === '⏸ Pause', `EN mode ${m}: Pause label in English`); p.click(); }
    if (m === 8) { $('#figure-pane .lp3q-hint-btn').click(); $('#figure-pane .lp3q-reveal-btn').click(); }
    const txt = $('#figure-pane').textContent + ' ' + $$('#figure-pane [aria-label]').map((s) => s.getAttribute('aria-label')).join(' ') + ' ' + $('#text-pane').innerText;
    ok(!KH.test(txt), `EN lines-planes-3d-g12 mode ${m}: 0 Khmer characters` + (KH.test(txt) ? ' → ' + txt.match(/.{0,15}[ក-៿]+.{0,15}/)[0] : ''));
    noBad(`EN mode ${m}`);
  }
  $('.lang-switch button[data-lang="km"]').click();
  openLP();
  $('#projector-btn').click();
  ok(document.body.classList.contains('projector') && !$('#figure-pane').hidden, 'Projector mode works on lines-planes-3d-g12');
  $('#projector-exit').click();

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
