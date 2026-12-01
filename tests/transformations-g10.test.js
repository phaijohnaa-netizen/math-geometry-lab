/* តេស្តក្នុង browser សម្រាប់មេរៀនបំលែងធរណីមាត្រ (transformations-g10 — Grade 10-11, Lesson #44)
   ដំណើរការដោយ tests/run-transformations-g10.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-6 : e);
  const KH = /[ក-៿᧠-᧿]/;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};

  const T = window.TransformsG10;
  ok(!!T, 'TransformsG10 helpers exported');

  /* ---------- 1. មុខងារគណិតវិទ្យាសុទ្ធ ---------- */
  { const p = T.translatePt({ x: -5, y: 1 }, { x: 5, y: -3 }); ok(p.x === 0 && p.y === -2, 'translatePt(-5,1)+(5,-3)=(0,-2)'); }
  { const r1 = T.reflectPt({ x: 2, y: 3 }, 'ox'), r2 = T.reflectPt({ x: 2, y: 3 }, 'oy');
    const r3 = T.reflectPt({ x: 2, y: 3 }, 'yx'), r4 = T.reflectPt({ x: 2, y: 3 }, 'ynx');
    ok(r1.x === 2 && r1.y === -3 && r2.x === -2 && r2.y === 3 && r3.x === 3 && r3.y === 2 && r4.x === -3 && r4.y === -2, 'reflectPt across Ox, Oy, y=x, y=-x'); }
  { const q1 = T.rotatePt({ x: 2, y: 3 }, 90), q2 = T.rotatePt({ x: 2, y: 3 }, 180), q3 = T.rotatePt({ x: 2, y: 3 }, -90);
    ok(q1.x === -3 && q1.y === 2 && q2.x === -2 && q2.y === -3 && q3.x === 3 && q3.y === -2, 'rotatePt 90°, 180°, -90° exact'); }
  { const d = T.dilatePt({ x: 2, y: -1.5 }, -2); ok(d.x === -4 && d.y === 3, 'dilatePt (2,-1.5) by k=-2 → (-4,3)'); }
  { const s = T.triArea({ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 2, y: 2.5 });
    const sp = T.triArea(T.dilatePt({ x: 1, y: 1 }, -2), T.dilatePt({ x: 3, y: 1 }, -2), T.dilatePt({ x: 2, y: 2.5 }, -2));
    ok(near(s, 1.5) && near(sp, 6), 'triArea scales by k² = 4 (1.5 → 6)'); }

  /* ---------- 2. ចុះបញ្ជីមេរៀន #44 ---------- */
  const les = GeoLab.lessons.find((l) => l.id === 'transformations-g10');
  ok(!!les && GeoLab.lessons.length === 48 && les.category === 'transformations' && les.grade.from === 10 && les.grade.to === 11 && les.track === 'core', 'transformations-g10 registered (48 lessons total, Grade 10-11, transformations, core)');

  const openTf = () => {
    $('#grade-tabs button[data-grade="all"]').click();
    $('#category-pills button[data-category="all"]').click();
    $('#lesson-list button[data-lesson="transformations-g10"]').click();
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

  openTf();
  ok(!!sel() && sel().options.length === 5 && !!$('#figure-pane .mode-prev') && !!$('#figure-pane .mode-next'), '5-mode single-row dropdown with Prev/Next buttons');

  /* ---------- 3. របៀបទាំង ៥ + ចលនា ▶ / ⏸ ---------- */
  // Mode 1: Translation
  setMode(1);
  ok(handles().length === 4 && visibleRows().length === 6, 'Mode 1: 4 draggable handles (A,B,C,v) + 6 live rows');
  ok(/\(0, −2\)/.test(val('m1_A')), 'Mode 1 initial A(-5,1) + (5,-3) → A\'(0,-2)');
  { const p = $('#figure-pane .btn-vec-play');
    ok(!!p && p.getAttribute('aria-pressed') === 'false', 'Mode 1: Play animation button present');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 1: Play starts animation');
    p.click(); ok(p.getAttribute('aria-pressed') === 'false', 'Mode 1: Pause pauses animation');
    p.click(); $('#figure-pane .btn-reset').click(); ok(p.getAttribute('aria-pressed') === 'false', 'Mode 1: Reset stops animation'); }
  noBad('Mode 1');

  // Mode 2: Reflection
  setMode(2);
  ok(handles().length === 3 && $$('#figure-pane .tf-axis-btn').length === 4, 'Mode 2: 3 handles + 4 mirror-axis buttons');
  { const p = $('#figure-pane .btn-vec-play');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 2: Play starts reflection animation');
    $('#figure-pane .tf-axis-btn[data-axis="yx"]').click();
    ok(p.getAttribute('aria-pressed') === 'false' && /\(y, x\)/.test(val('m2_rule')), 'Mode 2: switching axis to y=x stops animation and updates rule'); }
  noBad('Mode 2');

  // Mode 3: Rotation
  setMode(3);
  { const sl = $('#figure-pane .sliders input[type=range]'), p = $('#figure-pane .btn-vec-play');
    ok(!!sl && +sl.min === -180 && +sl.max === 180 && $$('#figure-pane .tf-ang-btn').length === 3, 'Mode 3: angle slider [-180,180] + 3 quick-snap chips');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 3: Play starts rotation animation');
    $('#figure-pane .tf-ang-btn[data-ang="180"]').click();
    ok(p.getAttribute('aria-pressed') === 'false' && /180°/.test(val('m3_ang')) && /\(−x, −y\)/.test(val('m3_rule')), 'Mode 3: 180° chip stops animation and updates rule');
    noBad('Mode 3'); }

  // Mode 4: Homothety
  setMode(4);
  { const sl = $('#figure-pane .sliders input[type=range]'), p = $('#figure-pane .btn-vec-play');
    ok(!!sl && +sl.min === -2.5 && +sl.max === 2.5, 'Mode 4: scale slider k in [-2.5, 2.5]');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 4: Play starts homothety animation');
    sl.value = '-2'; sl.dispatchEvent(new Event('input', { bubbles: true }));
    ok(p.getAttribute('aria-pressed') === 'false' && /k² = 4/.test(val('m4_area')), 'Mode 4: slider stops animation and updates S\'/S = k² = 4');
    noBad('Mode 4'); }

  // Mode 5: Interactive Quiz (2-stage reveal)
  setMode(5);
  ok(!$('#figure-pane .btn-vec-play'), 'Mode 5: no Play animation button on Quiz mode');
  ok($('#figure-pane .tfq-val').textContent === '?' && $('#figure-pane .tfq-hint').hidden && val('m5_ans') === '?', 'Mode 5 stage 0: answer & hint hidden');
  $('#figure-pane .tfq-hint-btn').click();
  ok(!$('#figure-pane .tfq-hint').hidden && $('#figure-pane .tfq-val').textContent === '?' && val('m5_src') !== '?', 'Mode 5 stage 1: rule hint shown, answer still hidden');
  $('#figure-pane .tfq-reveal-btn').click();
  ok($('#figure-pane .tfq-val').dataset.plain !== '?' && val('m5_ans') !== '?', 'Mode 5 stage 2: exact KaTeX solution revealed');
  $('#figure-pane .tfq-new').click();
  ok($('#figure-pane .tfq-val').textContent === '?' && $('#figure-pane .tfq-hint').hidden, 'Mode 5 New Problem resets to stage 0');
  noBad('Mode 5');

  /* ---------- 4. KaTeX & Projector & EN 0-Khmer ---------- */
  if (window.katex) {
    ok($$('#text-pane .katex-error, #figure-pane .katex-error').length === 0, '0 KaTeX errors on transformations-g10');
  }
  $('.lang-switch button[data-lang="en"]').click();
  openTf();
  for (let m = 1; m <= 5; m++) {
    setMode(m);
    if (m <= 4) { const p = $('#figure-pane .btn-vec-play'); p.click(); ok(p.textContent === '⏸ Pause', `EN mode ${m}: Pause label in English`); p.click(); }
    if (m === 5) { $('#figure-pane .tfq-hint-btn').click(); $('#figure-pane .tfq-reveal-btn').click(); }
    const txt = $('#figure-pane').textContent + ' ' + $$('#figure-pane [aria-label]').map((s) => s.getAttribute('aria-label')).join(' ') + ' ' + $('#text-pane').innerText;
    ok(!KH.test(txt), `EN transformations-g10 mode ${m}: 0 Khmer characters` + (KH.test(txt) ? ' → ' + txt.match(/.{0,15}[ក-៿]+.{0,15}/)[0] : ''));
    noBad(`EN mode ${m}`);
  }
  $('.lang-switch button[data-lang="km"]').click();
  openTf();
  $('#projector-btn').click();
  ok(document.body.classList.contains('projector') && !$('#figure-pane').hidden, 'Projector mode works on transformations-g10');
  $('#projector-exit').click();

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
