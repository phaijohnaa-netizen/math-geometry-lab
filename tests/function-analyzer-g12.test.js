/* តេស្តក្នុង browser សម្រាប់ម៉ាស៊ីនវិភាគ និងសង់ក្រាបអនុគមន៍ស្វ័យប្រវត្តិ (function-analyzer-g12 — Grade 11-12, Lesson #48)
   ដំណើរការដោយ tests/run-function-analyzer-g12.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-3 : e);
  const KH = /[ក-៿᧠-᧿]/;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};

  const E = window.FunctionAnalyzerEngine;
  ok(!!E && Array.isArray(E.PRESETS) && E.PRESETS.length === 10, 'FunctionAnalyzerEngine exported with 10 curated presets');

  /* ---------- 1. មុខងារគណិតវិទ្យាសុទ្ធ & Parser ---------- */
  {
    const r2 = E.analyzeFunction('(x^2-3x+3)/(x-1)');
    ok(r2.ok && r2.limits.vas.some((v) => near(v.x, 1)) && r2.refLine && r2.refLine.m === 1 && r2.refLine.p === -2, 'rat2: VA=1, OA y=x-2');
    ok(r2.variation.crits.length === 2, 'rat2: 2 local extrema detected');
    ok(near(E.computeArea(r2, 2, 4).value, Math.log(3), 1e-3), 'rat2: area on [2,4] = ln(3)');
  }
  {
    const ea = E.analyzeFunction('(x-1)*exp(x)-x');
    ok(ea.ok && !!ea.aux && ea.variation.crits.length === 1 && near(ea.variation.crits[0].x, 0.5671, 0.02), 'exp_aux: aux g(x) and min at alpha ≈ 0.5671');
  }
  {
    const la = E.analyzeFunction('x-(1+2*ln(x))/x');
    ok(la.ok && !!la.aux && near(E.computeArea(la, 1, Math.E).value, 2, 1e-3), 'ln_aux: aux g(x) and area on [1,e] = 2');
  }
  {
    const cu = E.analyzeFunction('(3x-1)/(x+2)');
    ok(cu.ok && cu.limits.vas.some((v) => near(v.x, -2)) && cu.refLine && near(cu.refLine.p, 3, 0.05), 'custom (3x-1)/(x+2): VA=-2, HA=3');
  }
  {
    const bad = E.analyzeFunction('(x+1');
    ok(!bad.ok && !!bad.errorKm && !!bad.errorEn && !KH.test(bad.errorEn), 'malformed formula cleanly rejected in KM/EN');
  }

  /* ---------- 2. ចុះបញ្ជីមេរៀន #48 ---------- */
  const les = GeoLab.lessons.find((l) => l.id === 'function-analyzer-g12');
  ok(!!les && GeoLab.lessons.length === 48 && les.category === 'conics' && les.grade.from === 11 && les.grade.to === 12 && les.track === 'core', 'function-analyzer-g12 registered as lesson #48 (Grade 11-12, conics, core)');

  const openFA = () => {
    $('#grade-tabs button[data-grade="all"]').click();
    $('#category-pills button[data-category="all"]').click();
    $('#lesson-list button[data-lesson="function-analyzer-g12"]').click();
  };
  const noBad = (where) => {
    const badPath = $$('#figure-pane svg path').filter((p) => /NaN|Infinity/.test(p.getAttribute('d') || ''));
    const badLive = $$('#text-pane .live [id^="v-"]').filter((s) => /NaN|undefined|Infinity/.test(s.textContent) || s.textContent === '');
    ok(badPath.length === 0 && badLive.length === 0, `${where}: 0 NaN/empty readouts or SVG paths`);
  };

  openFA();
  ok($$('#figure-pane .fa-pre-btn').length === 10, '10 Bac II / French preset buttons rendered');
  ok(!!$('#figure-pane .fa-vtable') && $$('#figure-pane .fa-card').length === 5, '5 analysis cards and variation table rendered');
  noBad('initial exp1');

  /* ---------- 3. សាកល្បងគំរូ ១០, រូបមន្តផ្ទាល់ខ្លួន, ចលនា ▶ / ⏸ ---------- */
  for (const id of ['rat1', 'rat2', 'rat3', 'exp1', 'exp2', 'exp3', 'exp_aux', 'ln1', 'ln2', 'ln_aux']) {
    $(`#figure-pane .fa-pre-btn[data-pre="${id}"]`).click();
    ok(!!$('#figure-pane .fa-vtable'), `preset ${id}: variation table rendered`);
    if (['rat1', 'rat2', 'exp3', 'ln1', 'ln2', 'ln_aux'].includes(id)) {
      ok($$('#figure-pane .fa-dbar').length >= 1, `preset ${id}: double-bar || discontinuity rendered`);
    }
    if (['exp_aux', 'ln2', 'ln_aux'].includes(id)) {
      ok(!!$('#figure-pane .fa-aux'), `preset ${id}: auxiliary function g(x) block rendered`);
    }
    noBad(`preset ${id}`);
  }

  // វាយរូបមន្តផ្ទាល់ខ្លួន + កំហុសវាក្យសម្ព័ន្ធ
  {
    const inp = $('#figure-pane .fa-input');
    const form = $('#figure-pane .fa-input-row');
    inp.value = '(x^2-2x+2)/(x-1)';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    ok($('#figure-pane .fa-error').hidden === true && ($('#figure-pane .fa-curve').getAttribute('d').match(/M/g) || []).length >= 2, 'custom (x^2-2x+2)/(x-1) plotted & cleanly split across VA');
    noBad('custom rational');

    inp.value = 'foo(x)+1';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    ok($('#figure-pane .fa-error').hidden === false, 'invalid formula displays friendly error banner');
  }

  // Play/Pause + Slider stop + Tangent/Area toggles
  {
    $('#figure-pane .fa-pre-btn[data-pre="exp1"]').click();
    const p = $('#figure-pane .btn-vec-play');
    const sls = $$('#figure-pane .fa-sliders input[type=range]');
    const bTan = $('#figure-pane .fa-tan-btn');
    const bArea = $('#figure-pane .fa-area-btn');
    p.click(); ok(p.getAttribute('aria-pressed') === 'true', 'Play starts area sweep animation');
    sls[1].value = '2.4'; sls[1].dispatchEvent(new Event('input', { bubbles: true }));
    ok(p.getAttribute('aria-pressed') === 'false', 'Slider b stops animation cleanly');
    p.click(); bTan.click();
    ok(p.getAttribute('aria-pressed') === 'false' && bTan.getAttribute('aria-pressed') === 'true', 'Tangent toggle stops animation and activates');
    bArea.click(); ok(bArea.getAttribute('aria-pressed') === 'false', 'Area toggle deactivates cleanly');
    $('#figure-pane .btn-reset').click();
    ok(bArea.getAttribute('aria-pressed') === 'true' && bTan.getAttribute('aria-pressed') === 'false', 'Reset restores default state');
  }

  /* ---------- 4. KaTeX, EN 0-Khmer & Projector Mode ---------- */
  if (window.katex) {
    ok($$('#text-pane .katex-error, #figure-pane .katex-error').length === 0, '0 KaTeX errors on function-analyzer-g12');
  }
  $('.lang-switch button[data-lang="en"]').click();
  openFA();
  for (const id of ['rat2', 'exp_aux', 'ln_aux']) {
    $(`#figure-pane .fa-pre-btn[data-pre="${id}"]`).click();
    const p = $('#figure-pane .btn-vec-play');
    p.click(); ok(p.textContent === '⏸ Pause', `EN ${id}: Pause label in English`); p.click();
    const txt = $('#figure-pane').textContent + ' ' + $$('#figure-pane [aria-label]').map((s) => s.getAttribute('aria-label')).join(' ') + ' ' + $('#text-pane').innerText;
    ok(!KH.test(txt), `EN ${id}: 0 Khmer characters` + (KH.test(txt) ? ' → ' + txt.match(/.{0,15}[ក-៿]+.{0,15}/)[0] : ''));
    noBad(`EN ${id}`);
  }
  $('.lang-switch button[data-lang="km"]').click();
  openFA();
  $('#projector-btn').click();
  ok(document.body.classList.contains('projector') && !$('#figure-pane').hidden, 'Projector mode works on function-analyzer-g12');
  $('#projector-exit').click();

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
