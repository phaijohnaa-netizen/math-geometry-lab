/* តេស្តក្នុង browser សម្រាប់មេរៀនក្រាបអនុគមន៍ (function-grapher-g12 — Grade 11-12, Lesson #47)
   ដំណើរការដោយ tests/run-function-grapher-g12.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-6 : e);
  const KH = /[ក-៿᧠-᧿]/;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};

  const F = window.FunctionGrapherG12;
  ok(!!F, 'FunctionGrapherG12 helpers exported');

  /* ---------- 1. មុខងារគណិតវិទ្យាសុទ្ធ ---------- */
  ok(near(F.evalExp(0, 2, 1, -1), 1), 'evalExp(0, 2, 1, -1) = 1');
  ok(F.evalLn(0, 1, 1, 0, 0) === null && near(F.evalLn(1, 1, 1, 0, 0), 0), 'evalLn domain check & ln(1) = 0');
  ok(F.evalHomographic(1, 2, 1, 1, -1) === null && near(F.evalHomographic(2, 2, 1, 1, -1), 5), 'evalHomographic discontinuity & value');
  ok(F.evalOblique(1, 1, 0, 1, 1) === null && near(F.evalOblique(2, 1, 0, 1, 1), 3), 'evalOblique discontinuity & value');
  { const h = F.homographicAsymptotes(2, 1, 1, -1); ok(h.va === 1 && h.ha === 2, 'homographicAsymptotes VA=1, HA=2'); }
  { const ob = F.obliqueAsymptotes(1, 0, 1, 1); ok(ob.va === 1 && ob.slope === 1 && ob.extrema.length === 2, 'obliqueAsymptotes VA=1, y=x, 2 extrema'); }
  ok(Array.isArray(F.bac2Presets) && F.bac2Presets.length === 5, 'bac2Presets exports 5 Cambodian Bac II functions');
  ok(near(F.bac2Area('exp1', 0, 1), 1 - Math.exp(-1), 1e-4), 'bac2Area exp1 on [0,1] = 1 - e^-1 ≈ 0.6321');
  ok(near(F.bac2Area('exp3', 0, 1), 2 - 3 * Math.exp(-1), 1e-4), 'bac2Area exp3 on [0,1] = 2 - 3e^-1 ≈ 0.8964');
  ok(near(F.bac2Area('ln1', 1, Math.E), 1, 1e-4), 'bac2Area ln1 on [1,e] = 1');
  ok(near(F.bac2Area('ln2', 1, Math.E), 0.5, 1e-4), 'bac2Area ln2 on [1,e] = 0.5');

  /* ---------- 2. ចុះបញ្ជីមេរៀន #47 ---------- */
  const les = GeoLab.lessons.find((l) => l.id === 'function-grapher-g12');
  ok(!!les && GeoLab.lessons.length === 48 && les.category === 'conics' && les.grade.from === 11 && les.grade.to === 12 && les.track === 'core', 'function-grapher-g12 registered (48 lessons total, Grade 11-12, conics, core)');

  const openFG = () => {
    $('#grade-tabs button[data-grade="all"]').click();
    $('#category-pills button[data-category="all"]').click();
    $('#lesson-list button[data-lesson="function-grapher-g12"]').click();
  };
  const sel = () => $('#figure-pane select.mode-select');
  const setMode = (i) => { const s = sel(); s.selectedIndex = i - 1; s.dispatchEvent(new Event('change', { bubbles: true })); };
  const visibleRows = () => $$('#text-pane .live [id^="v-"]').filter((s) => s.closest('tr').style.display !== 'none');
  const val = (k) => { const n = document.getElementById('v-' + k); return n ? (n.dataset.plain != null ? n.dataset.plain : n.textContent) : null; };
  const noBad = (where) => {
    const bad = visibleRows().filter((s) => /NaN|undefined|Infinity/.test(s.textContent) || s.textContent === '');
    const badPath = $$('#figure-pane svg path').filter((p) => /NaN|Infinity/.test(p.getAttribute('d') || ''));
    ok(bad.length === 0 && badPath.length === 0, `${where}: no NaN/empty readouts or SVG paths`);
  };

  openFG();
  ok(!!sel() && sel().options.length === 7 && !!$('#figure-pane .mode-prev') && !!$('#figure-pane .mode-next'), '7-mode single-row dropdown with Prev/Next buttons');

  /* ---------- 3. របៀបទាំង ៦ + ចលនា ▶ / ⏸ ---------- */
  // Mode 1: Exponential
  setMode(1);
  { const p = $('#figure-pane .btn-vec-play');
    ok(!!p && /y = 0/.test(val('m1_ha')), 'Mode 1: Play button & HA y = 0');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 1: Play starts animation');
    p.click(); ok(p.getAttribute('aria-pressed') === 'false', 'Mode 1: Pause pauses animation');
    p.click(); $('#figure-pane .btn-reset').click(); ok(p.getAttribute('aria-pressed') === 'false', 'Mode 1: Reset stops animation'); }
  noBad('Mode 1');

  // Mode 2: Natural Logarithm
  setMode(2);
  { const p = $('#figure-pane .btn-vec-play'), inv = $('#figure-pane .fg-inv-btn');
    p.click(); inv.click();
    ok(p.getAttribute('aria-pressed') === 'false' && inv.getAttribute('aria-pressed') === 'true', 'Mode 2: Inverse overlay toggle stops animation and activates'); }
  noBad('Mode 2');

  // Mode 3: Homographic Rational
  setMode(3);
  { const p = $('#figure-pane .btn-vec-play'), sls = $$('#figure-pane .sliders input[type=range]');
    const dStr = $('#figure-pane svg path').getAttribute('d') || '';
    ok((dStr.match(/M/g) || []).length >= 2, 'Mode 3: hyperbola cleanly split into ≥2 subpaths across VA');
    p.click(); sls[3].value = '-2'; sls[3].dispatchEvent(new Event('input', { bubbles: true }));
    ok(p.getAttribute('aria-pressed') === 'false' && /x = 2/.test(val('m3_va')), 'Mode 3: slider d=-2 stops animation and sets VA x = 2'); }
  noBad('Mode 3');

  // Mode 4: Oblique Asymptote Rational
  setMode(4);
  { const p = $('#figure-pane .btn-vec-play');
    const dStr = $('#figure-pane svg path').getAttribute('d') || '';
    ok((dStr.match(/M/g) || []).length >= 2 && /x = 1/.test(val('m4_va')), 'Mode 4: split across VA x=1');
    p.click(); $('#figure-pane .btn-reset').click(); ok(p.getAttribute('aria-pressed') === 'false', 'Mode 4: Reset stops animation'); }
  noBad('Mode 4');

  // Mode 5: Polynomials & Classic Presets
  setMode(5);
  { const p = $('#figure-pane .btn-vec-play');
    ok($$('#figure-pane .fg-poly-btn').length === 5, 'Mode 5: 5 classic curve presets');
    p.click(); $('#figure-pane .fg-poly-btn[data-pre="lnx"]').click();
    ok(p.getAttribute('aria-pressed') === 'false', 'Mode 5: preset lnx stops animation cleanly'); }
  noBad('Mode 5');

  // Mode 6: Bac II Exp & Ln Function Study
  setMode(6);
  { const p = $('#figure-pane .btn-vec-play');
    ok($$('#figure-pane .fg-bac2-btn').length === 5, 'Mode 6: 5 Bac II Exp & Ln presets');
    ok(/0\.6321/.test(val('m6_area')), 'Mode 6: default exp1 area ≈ 0.6321 (1 - e^-1)');
    const paths = $$('#figure-pane svg path');
    ok(paths.length >= 2 && /Z$/.test(paths[0].getAttribute('d') || ''), 'Mode 6: closed shaded integral region SVG path present');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Mode 6: Play sweeps upper bound b');
    $('#figure-pane .fg-bac2-btn[data-pre="ln1"]').click();
    ok(p.getAttribute('aria-pressed') === 'false' && /1\.000/.test(val('m6_area')), 'Mode 6: preset ln1 stops animation and shows area ≈ 1.000');
    $('#figure-pane .fg-bac2-btn[data-pre="ln2"]').click();
    ok(/0\.500/.test(val('m6_area')), 'Mode 6: preset ln2 shows area ≈ 0.500');
    const sls = $$('#figure-pane .sliders input[type=range]');
    p.click(); sls[1].value = '3.5'; sls[1].dispatchEvent(new Event('input', { bubbles: true }));
    ok(p.getAttribute('aria-pressed') === 'false', 'Mode 6: bound slider b stops animation cleanly'); }
  noBad('Mode 6');

  // Mode 7: Interactive Quiz (2-stage reveal)
  setMode(7);
  ok(!$('#figure-pane .btn-vec-play'), 'Mode 7: no Play animation button on Quiz mode');
  ok($('#figure-pane .fgq-val').textContent === '?' && $('#figure-pane .fgq-hint').hidden && val('m7_ans') === '?', 'Mode 7 stage 0: answer & hint hidden');
  $('#figure-pane .fgq-hint-btn').click();
  ok(!$('#figure-pane .fgq-hint').hidden && $('#figure-pane .fgq-val').textContent === '?', 'Mode 7 stage 1: asymptote/domain hint shown, answer still hidden');
  $('#figure-pane .fgq-reveal-btn').click();
  ok($('#figure-pane .fgq-val').dataset.plain !== '?' && val('m7_ans') !== '?', 'Mode 7 stage 2: exact KaTeX equation revealed');
  $('#figure-pane .fgq-new').click();
  ok($('#figure-pane .fgq-val').textContent === '?' && $('#figure-pane .fgq-hint').hidden, 'Mode 7 New Problem resets to stage 0');
  noBad('Mode 7');

  /* ---------- 4. KaTeX & Projector & EN 0-Khmer ---------- */
  if (window.katex) {
    ok($$('#text-pane .katex-error, #figure-pane .katex-error').length === 0, '0 KaTeX errors on function-grapher-g12');
  }
  $('.lang-switch button[data-lang="en"]').click();
  openFG();
  for (let m = 1; m <= 7; m++) {
    setMode(m);
    if (m <= 6) { const p = $('#figure-pane .btn-vec-play'); p.click(); ok(p.textContent === '⏸ Pause', `EN mode ${m}: Pause label in English`); p.click(); }
    if (m === 7) { $('#figure-pane .fgq-hint-btn').click(); $('#figure-pane .fgq-reveal-btn').click(); }
    const txt = $('#figure-pane').textContent + ' ' + $$('#figure-pane [aria-label]').map((s) => s.getAttribute('aria-label')).join(' ') + ' ' + $('#text-pane').innerText;
    ok(!KH.test(txt), `EN function-grapher-g12 mode ${m}: 0 Khmer characters` + (KH.test(txt) ? ' → ' + txt.match(/.{0,15}[ក-៿]+.{0,15}/)[0] : ''));
    noBad(`EN mode ${m}`);
  }
  $('.lang-switch button[data-lang="km"]').click();
  openFG();
  $('#projector-btn').click();
  ok(document.body.classList.contains('projector') && !$('#figure-pane').hidden, 'Projector mode works on function-grapher-g12');
  $('#projector-exit').click();

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
