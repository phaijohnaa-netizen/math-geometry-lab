/* តេស្តក្នុង browser សម្រាប់មេរៀនវ៉ិចទ័រក្នុងប្លង់ (vectors-2d-g10 — Grade 10, Lesson #43)
   ដំណើរការដោយ tests/run-vectors-g10.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-6 : e);
  const KH = /[ក-៿᧠-᧿]/;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};

  const V = window.VectorsG10;
  ok(!!V, 'VectorsG10 helpers exported');

  /* ---------- 1. មុខងារគណិតវិទ្យាសុទ្ធ ---------- */
  ok(near(V.vecMag({ x: 3, y: 4 }), 5) && near(V.vecMag({ x: -3, y: -4 }), 5), 'vecMag(3,4) = 5');
  ok(near(V.vecAngle({ x: 1, y: 0 }), 0) && near(V.vecAngle({ x: 0, y: 1 }), 90) && near(V.vecAngle({ x: -1, y: 0 }), 180) && near(V.vecAngle({ x: 0, y: -1 }), 270), 'vecAngle cardinal directions');
  { const s = V.vecAdd({ x: 3, y: 1 }, { x: 1, y: 3 }); ok(s.x === 4 && s.y === 4, 'vecAdd (3,1)+(1,3)=(4,4)'); }
  { const d = V.vecSub({ x: 3, y: 2 }, { x: 1, y: 3 }); ok(d.x === 2 && d.y === -1, 'vecSub (3,2)-(1,3)=(2,-1)'); }
  { const sc = V.vecScale({ x: 2, y: -1.5 }, -2); ok(sc.x === -4 && sc.y === 3, 'vecScale (-2)*(2,-1.5)=(-4,3)'); }
  ok(V.vecDot({ x: 3, y: 2 }, { x: -2, y: 3 }) === 0 && V.vecPerp({ x: 3, y: 2 }, { x: -2, y: 3 }), 'vecDot=0 & vecPerp true for perpendicular vectors');
  ok(near(V.vecBetween({ x: 1, y: 0 }, { x: 0, y: 1 }), 90) && near(V.vecBetween({ x: 1, y: 1 }, { x: 1, y: 0 }), 45), 'vecBetween 90° and 45°');
  { const pr = V.vecProj({ x: 3, y: 3 }, { x: 4, y: 0 }); ok(near(pr.x, 3) && near(pr.y, 0) && near(pr.scalar, 3), 'vecProj (3,3) onto (4,0) = (3,0)'); }

  /* ---------- 2. ចុះបញ្ជីមេរៀន #43 ---------- */
  const les = GeoLab.lessons.find((l) => l.id === 'vectors-2d-g10');
  ok(!!les && GeoLab.lessons.length === 47 && les.category === 'transformations' && les.grade.from === 10 && les.grade.to === 10 && les.track === 'core', 'vectors-2d-g10 registered (47 lessons total, Grade 10, transformations, core)');

  const openVec = () => {
    $('#grade-tabs button[data-grade="all"]').click();
    $('#category-pills button[data-category="all"]').click();
    $('#lesson-list button[data-lesson="vectors-2d-g10"]').click();
  };
  const sel = () => $('#figure-pane select.mode-select');
  const setMode = (i) => { const s = sel(); s.selectedIndex = i - 1; s.dispatchEvent(new Event('change', { bubbles: true })); };
  const visibleRows = () => $$('#text-pane .live [id^="v-"]').filter((s) => s.closest('tr').style.display !== 'none');
  const val = (k) => { const n = document.getElementById('v-' + k); return n ? (n.dataset.plain != null ? n.dataset.plain : n.textContent) : null; };
  const handles = () => $$('#figure-pane svg circle[tabindex]');
  const noBad = (where) => {
    const bad = visibleRows().filter((s) => /NaN|undefined|Infinity/.test(s.textContent) || s.textContent === '');
    ok(bad.length === 0, `${where}: no NaN/empty readouts`);
  };

  openVec();
  ok(!!sel() && sel().options.length === 5 && !!$('#figure-pane .mode-prev') && !!$('#figure-pane .mode-next'), '5-mode single-row dropdown with Prev/Next buttons');

  /* ---------- 3. របៀបទាំង ៥ ---------- */
  // Mode 1: Components & Magnitude
  setMode(1);
  ok(handles().length === 1 && visibleRows().length === 4, 'Mode 1: 1 draggable handle + 4 live rows');
  ok(/\(4, 3\)/.test(val('m1_u')) && /5/.test(val('m1_mag')), 'Mode 1 initial (4,3) → ||u|| = 5');
  { const p = $('#figure-pane .btn-vec-play');
    ok(!!p && p.getAttribute('aria-pressed') === 'false', 'Mode 1: Play animation button present');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 1: Play starts animation');
    p.click(); ok(p.getAttribute('aria-pressed') === 'false', 'Mode 1: Pause pauses animation');
    p.click(); $('#figure-pane .btn-reset').click(); ok(p.getAttribute('aria-pressed') === 'false', 'Mode 1: Reset stops animation'); }
  noBad('Mode 1');

  // Mode 2: Vector Addition
  setMode(2);
  ok(handles().length === 2 && $$('#figure-pane .vec-rule-btn').length === 2, 'Mode 2: 2 handles + Parallelogram/Triangle toggle');
  ok(/\(4, 4\)/.test(val('m2_sum')), 'Mode 2 initial (3,1)+(1,3)=(4,4)');
  { const p = $('#figure-pane .btn-vec-play');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 2: Play starts animation');
    $('#figure-pane .vec-rule-btn[data-rule="tri"]').click();
    ok(p.getAttribute('aria-pressed') === 'false' && $('#figure-pane .vec-rule-btn[data-rule="tri"]').getAttribute('aria-pressed') === 'true', 'Mode 2: switching to Triangle rule stops animation'); }
  noBad('Mode 2');

  // Mode 3: Subtraction & Scalar Multiplication
  setMode(3);
  { const sl = $('#figure-pane .sliders input[type=range]'), p = $('#figure-pane .btn-vec-play');
    ok(!!sl && +sl.min === -3 && +sl.max === 3 && +sl.step === 0.5, 'Mode 3: scalar slider k in [-3, 3] step 0.5');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 3: Play starts scalar animation');
    sl.value = '-2'; sl.dispatchEvent(new Event('input', { bubbles: true }));
    ok(p.getAttribute('aria-pressed') === 'false' && /−4, −3/.test(val('m3_ku')) && /k < 0/.test(val('m3_dir')), 'Mode 3: slider stops animation, k=-2 reverses direction');
    noBad('Mode 3'); }

  // Mode 4: Dot Product & Angle
  setMode(4);
  ok(/12/.test(val('m4_dot')), 'Mode 4 initial (3,3)·(4,0) = 12');
  { const p = $('#figure-pane .btn-vec-play');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 4: Play starts rotation animation');
    $('#figure-pane .btn-perp-ex').click();
    ok(p.getAttribute('aria-pressed') === 'false' && /u·v = 0/.test(val('m4_dot')) && $('#figure-pane svg [data-perp-mark="1"]').style.display === '', 'Mode 4: Try 90° stops animation and shows right-angle mark'); }
  noBad('Mode 4');

  // Mode 5: Interactive Vector Quiz (2-stage reveal)
  setMode(5);
  ok(!$('#figure-pane .btn-vec-play'), 'Mode 5: no Play animation button on Quiz mode');
  ok($('#figure-pane .vq-val').textContent === '?' && $('#figure-pane .vq-hint').hidden && val('m5_ans') === '?', 'Mode 5 stage 0: answer & hint hidden');
  $('#figure-pane .vq-hint-btn').click();
  ok(!$('#figure-pane .vq-hint').hidden && $('#figure-pane .vq-val').textContent === '?' && val('m5_u') !== '?', 'Mode 5 stage 1: formula/hint shown, answer still hidden');
  $('#figure-pane .vq-reveal-btn').click();
  ok($('#figure-pane .vq-val').dataset.plain !== '?' && val('m5_ans') !== '?', 'Mode 5 stage 2: exact KaTeX solution revealed');
  $('#figure-pane .vq-new').click();
  ok($('#figure-pane .vq-val').textContent === '?' && $('#figure-pane .vq-hint').hidden, 'Mode 5 New Problem resets to stage 0');
  noBad('Mode 5');

  /* ---------- 4. KaTeX & Projector & EN 0-Khmer ---------- */
  if (window.katex) {
    ok($$('#text-pane .katex-error, #figure-pane .katex-error').length === 0, '0 KaTeX errors on vectors-2d-g10');
  }
  $('.lang-switch button[data-lang="en"]').click();
  openVec();
  for (let m = 1; m <= 5; m++) {
    setMode(m);
    if (m <= 4) { const p = $('#figure-pane .btn-vec-play'); p.click(); ok(p.textContent === '⏸ Pause', `EN mode ${m}: Pause label in English`); p.click(); }
    if (m === 5) { $('#figure-pane .vq-hint-btn').click(); $('#figure-pane .vq-reveal-btn').click(); }
    const txt = $('#figure-pane').textContent + ' ' + $$('#figure-pane [aria-label]').map((s) => s.getAttribute('aria-label')).join(' ') + ' ' + $('#text-pane').innerText;
    ok(!KH.test(txt), `EN vectors-2d-g10 mode ${m}: 0 Khmer characters` + (KH.test(txt) ? ' → ' + txt.match(/.{0,15}[ក-៿]+.{0,15}/)[0] : ''));
    noBad(`EN mode ${m}`);
  }
  $('.lang-switch button[data-lang="km"]').click();
  openVec();
  $('#projector-btn').click();
  ok(document.body.classList.contains('projector') && !$('#figure-pane').hidden, 'Projector mode works on vectors-2d-g10');
  $('#projector-exit').click();

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
