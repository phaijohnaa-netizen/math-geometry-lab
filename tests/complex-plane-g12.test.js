/* តេស្តក្នុង browser សម្រាប់មេរៀនប្លង់កុំផ្លិច (complex-plane-g12 — Grade 12, Lesson #46)
   ដំណើរការដោយ tests/run-complex-plane-g12.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-6 : e);
  const KH = /[ក-៿᧠-᧿]/;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};

  const C = window.ComplexPlaneG12;
  ok(!!C, 'ComplexPlaneG12 helpers exported');

  /* ---------- 1. មុខងារគណិតវិទ្យាសុទ្ធ ---------- */
  { const s = C.cAdd({ re: 3, im: 2 }, { re: 1, im: 3 }); ok(s.re === 4 && s.im === 5, 'cAdd (3+2i)+(1+3i)=4+5i'); }
  { const p = C.cMul({ re: 2, im: 1 }, { re: 0, im: 1 }); ok(p.re === -1 && p.im === 2, 'cMul (2+i)*i = -1+2i (+90°)'); }
  { const cj = C.cConj({ re: 3, im: -2 }); ok(cj.re === 3 && cj.im === 2, 'cConj(3-2i) = 3+2i'); }
  ok(near(C.cMod({ re: 3, im: 4 }), 5), 'cMod(3+4i) = 5');
  ok(near(C.cArgDeg({ re: 2, im: 2 }), 45) && near(C.cArgDeg({ re: 0, im: 3 }), 90) && near(C.cArgDeg({ re: -2, im: 0 }), 180), 'cArgDeg 45°, 90°, 180°');
  { const r4 = C.rootsOfUnity(4); ok(r4.length === 4 && near(r4[1].re, 0) && near(r4[1].im, 1) && near(r4[2].re, -1), 'rootsOfUnity(4) = {1, i, -1, -i}'); }

  /* ---------- 2. ចុះបញ្ជីមេរៀន #46 ---------- */
  const les = GeoLab.lessons.find((l) => l.id === 'complex-plane-g12');
  ok(!!les && GeoLab.lessons.length === 47 && les.category === 'transformations' && les.grade.from === 12 && les.grade.to === 12 && les.track === 'core', 'complex-plane-g12 registered (47 lessons total, Grade 12, transformations, core)');

  const openCP = () => {
    $('#grade-tabs button[data-grade="all"]').click();
    $('#category-pills button[data-category="all"]').click();
    $('#lesson-list button[data-lesson="complex-plane-g12"]').click();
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

  openCP();
  ok(!!sel() && sel().options.length === 5 && !!$('#figure-pane .mode-prev') && !!$('#figure-pane .mode-next'), '5-mode single-row dropdown with Prev/Next buttons');

  /* ---------- 3. របៀបទាំង ៥ + ចលនា ▶ / ⏸ ---------- */
  // Mode 1: Algebraic & Polar Form
  setMode(1);
  ok(handles().length === 1 && visibleRows().length === 4, 'Mode 1: 1 draggable handle + 4 live rows');
  ok(/\|z\| = 5/.test(val('m1_mod')), 'Mode 1 initial z=3+4i → |z| = 5');
  { const p = $('#figure-pane .btn-vec-play');
    ok(!!p && p.getAttribute('aria-pressed') === 'false', 'Mode 1: Play animation button present');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 1: Play starts orbit animation');
    p.click(); ok(p.getAttribute('aria-pressed') === 'false', 'Mode 1: Pause pauses animation');
    p.click(); $('#figure-pane .btn-reset').click(); ok(p.getAttribute('aria-pressed') === 'false', 'Mode 1: Reset stops animation'); }
  noBad('Mode 1');

  // Mode 2: Addition & Conjugate
  setMode(2);
  ok(handles().length === 2 && /4 \+ 5i/.test(val('m2_sum')), 'Mode 2: 2 handles, initial sum 4 + 5i');
  { const p = $('#figure-pane .btn-vec-play'), c = $('#figure-pane .cp-conj-btn');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 2: Play starts animation');
    c.click(); ok(p.getAttribute('aria-pressed') === 'false' && c.getAttribute('aria-pressed') === 'true', 'Mode 2: Conjugate toggle stops animation and activates'); }
  noBad('Mode 2');

  // Mode 3: Multiplication (Rotate & Scale)
  setMode(3);
  ok(/−1 \+ 2i/.test(val('m3_prod')), 'Mode 3 initial (2+i)*i = -1+2i');
  { const p = $('#figure-pane .btn-vec-play');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 3: Play starts rotate-scale animation');
    $('#figure-pane .cp-muli-btn').click(); ok(p.getAttribute('aria-pressed') === 'false', 'Mode 3: × i button stops animation'); }
  noBad('Mode 3');

  // Mode 4: n-th Roots of Unity
  setMode(4);
  { const sl = $('#figure-pane .sliders input[type=range]'), p = $('#figure-pane .btn-vec-play');
    ok(!!sl && +sl.min === 2 && +sl.max === 8, 'Mode 4: slider n in [2, 8]');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 4: Play starts roots stepping animation');
    sl.value = '8'; sl.dispatchEvent(new Event('input', { bubbles: true }));
    ok(p.getAttribute('aria-pressed') === 'false' && /n = 8/.test(val('m4_n')), 'Mode 4: slider stops animation and updates n = 8'); }
  noBad('Mode 4');

  // Mode 5: Interactive Quiz (2-stage reveal)
  setMode(5);
  ok(!$('#figure-pane .btn-vec-play'), 'Mode 5: no Play animation button on Quiz mode');
  ok($('#figure-pane .cpq-val').textContent === '?' && $('#figure-pane .cpq-hint').hidden && val('m5_ans') === '?', 'Mode 5 stage 0: answer & hint hidden');
  $('#figure-pane .cpq-hint-btn').click();
  ok(!$('#figure-pane .cpq-hint').hidden && $('#figure-pane .cpq-val').textContent === '?', 'Mode 5 stage 1: formula hint shown, answer still hidden');
  $('#figure-pane .cpq-reveal-btn').click();
  ok($('#figure-pane .cpq-val').dataset.plain !== '?' && val('m5_ans') !== '?', 'Mode 5 stage 2: exact KaTeX solution revealed');
  $('#figure-pane .cpq-new').click();
  ok($('#figure-pane .cpq-val').textContent === '?' && $('#figure-pane .cpq-hint').hidden, 'Mode 5 New Problem resets to stage 0');
  noBad('Mode 5');

  /* ---------- 4. KaTeX & Projector & EN 0-Khmer ---------- */
  if (window.katex) {
    ok($$('#text-pane .katex-error, #figure-pane .katex-error').length === 0, '0 KaTeX errors on complex-plane-g12');
  }
  $('.lang-switch button[data-lang="en"]').click();
  openCP();
  for (let m = 1; m <= 5; m++) {
    setMode(m);
    if (m <= 4) { const p = $('#figure-pane .btn-vec-play'); p.click(); ok(p.textContent === '⏸ Pause', `EN mode ${m}: Pause label in English`); p.click(); }
    if (m === 5) { $('#figure-pane .cpq-hint-btn').click(); $('#figure-pane .cpq-reveal-btn').click(); }
    const txt = $('#figure-pane').textContent + ' ' + $$('#figure-pane [aria-label]').map((s) => s.getAttribute('aria-label')).join(' ') + ' ' + $('#text-pane').innerText;
    ok(!KH.test(txt), `EN complex-plane-g12 mode ${m}: 0 Khmer characters` + (KH.test(txt) ? ' → ' + txt.match(/.{0,15}[ក-៿]+.{0,15}/)[0] : ''));
    noBad(`EN mode ${m}`);
  }
  $('.lang-switch button[data-lang="km"]').click();
  openCP();
  $('#projector-btn').click();
  ok(document.body.classList.contains('projector') && !$('#figure-pane').hidden, 'Projector mode works on complex-plane-g12');
  $('#projector-exit').click();

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
