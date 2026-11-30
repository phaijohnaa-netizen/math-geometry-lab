/* តេស្ត Grade 10-12 Batch 1 (parabola-g12) — ដំណើរការដោយ tests/run-grade10-12-b1.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const near = (a, b, eps) => Math.abs(a - b) <= (eps == null ? 0.02 : eps);
  const KH = /[ក-៿᧠-᧿]/;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const val = (k) => { const n = $('#v-' + k); return n ? (n.dataset.plain || n.textContent).trim() : ''; };
  const modeSel = () => $('#figure-pane select.mode-select');
  const modeCount = () => (modeSel() ? modeSel().options.length : $$('#figure-pane > .mode-switch > button').length);
  const selectTab = (i) => {
    const s = modeSel();
    if (s) { s.selectedIndex = i; s.dispatchEvent(new Event('change')); }
    else $$('#figure-pane > .mode-switch > button')[i].click();
  };
  const ab = () => $('#figure-pane .btn-anim');
  const handles = () => $$('#figure-pane svg circle[cursor="grab"]');
  const slider = () => $('#figure-pane [data-role="slider"] input[type="range"]');

  function dragTo(handle, pt) {
    const svg = handle.closest('svg'), r = svg.getBoundingClientRect();
    const cx = r.left + (pt.x / 400) * r.width, cy = r.top + (pt.y / 300) * r.height;
    const o = { bubbles: true, cancelable: true, clientX: cx, clientY: cy, pointerId: 1 };
    handle.dispatchEvent(new PointerEvent('pointerdown', o));
    handle.dispatchEvent(new PointerEvent('pointermove', o));
    handle.dispatchEvent(new PointerEvent('pointerup', o));
  }
  function noBad(tag) {
    const t = $('#text-pane').innerText + ' ' + $('#figure-pane').innerText;
    ok(!/\bNaN\b|Infinity|undefined/.test(t), tag + ': no NaN/Infinity/undefined');
    ok($$('#text-pane .katex-error').length === 0, tag + ': no .katex-error');
  }

  try {
    const G = window.Grade1012B1;
    ok(!!G && typeof G.paraY === 'function' && typeof G.paraTangent === 'function', 'Grade1012B1 helpers exported');

    // តេស្តមុខងារសុទ្ធ
    ok(near(G.paraY(2, 0, 0, 1), 1, 1e-9), 'paraY(2, 0, 0, 1) = 1');
    ok(near(G.paraX(2, 0, 0, 1), 1, 1e-9), 'paraX(2, 0, 0, 1) = 1');
    for (const p of [0.5, 1, 1.5, 2, 2.5]) {
      for (const x of [-4, -2, 0, 2, 4]) {
        const y = G.paraY(x, 0, 0, p);
        ok(near(G.paraDistF({ x, y }, { x: 0, y: p }), G.paraDistD({ x, y }, -p, false), 1e-9), `PF = PH at p=${p}, x=${x}`);
      }
    }
    const T = G.paraTangent(2, 1);
    ok(near(T.y0, 1, 1e-9) && near(T.m, 1, 1e-9) && near(T.b, -1, 1e-9), 'tangent at (2, 1) for x²=4y: y = x - 1');
    for (let tab = 0; tab < 5; tab++) {
      ok(G.paraBad(tab, G.PARA[tab].init()) === 0, `tab ${tab + 1}: default state inside viewBox`);
    }

    // តេស្ត UI & Registry (parabola-g12)
    const les = GeoLab.lessons.find((l) => l.id === 'parabola-g12');
    ok(!!les && GeoLab.lessons.length === 47 && les.category === 'conics' && les.grade.from === 12, 'parabola-g12 registered (47 lessons total, category=conics)');
    window.location.hash = '#parabola-g12'; await wait(120);
    ok($('#lesson-items button.active').dataset.lesson === 'parabola-g12', 'opened parabola-g12 via hash');
    ok(!!modeSel() && modeCount() === 7 && !!$('#figure-pane .mode-prev') && !!$('#figure-pane .mode-next'), 'single-row dropdown with 7 modes + Prev/Next rendered');

    // Tab 1: PF = PH + animation
    ok(val('m1_PF') === val('m1_PH') && parseFloat(val('m1_PF')) > 0, 'tab1: PF = PH (' + val('m1_PF') + ')');
    ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'tab1: construction animation completes');
    dragTo(handles()[1], { x: 248, y: 120 }); ok(ab().dataset.state === 'idle', 'tab1: dragging P stops animation');
    noBad('tab1');

    // Tab 2: Vertical axis (test Next button + #hash update)
    $('#figure-pane .mode-next').click(); await wait(50);
    ok(modeSel().selectedIndex === 1 && location.hash === '#parabola-g12/1', 'mode-next advances to tab 2 & updates hash: ' + location.hash);
    ok(/=/.test(val('m2_eq')) && /V\(/.test(val('m2_V')), 'tab2: equation & vertex shown');
    ab().click(); ab().seek(0.25); ab().seek(0.8); ab().seek(1); ok(ab().dataset.state === 'done', 'tab2: sweep animation completes');
    slider().value = '-1'; slider().dispatchEvent(new Event('input', { bubbles: true }));
    ok(/−4/.test(val('m2_eq')), 'tab2: p = -1 updates equation to -4');
    noBad('tab2');

    // Tab 3: Horizontal axis
    selectTab(2); await wait(50);
    ok(/y/.test(val('m3_eq')) && /x =/.test(val('m3_dir')), 'tab3: horizontal equation & directrix shown');
    ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'tab3: sweep animation completes');
    noBad('tab3');

    // Tab 4: Tangent & reflection
    selectTab(3); await wait(50);
    ok(/\(T\):/.test(val('m4_tan')), 'tab4: tangent equation shown');
    ab().click(); ab().seek(0.3); ab().seek(0.75); ab().seek(1); ok(ab().dataset.state === 'done', 'tab4: light-ray reflection animation completes');
    noBad('tab4');

    // Tab 5: Paper sketch with transparent Parabola Ruler + pencil
    selectTab(4); await wait(50);
    ok(/V\(/.test(val('m5_V')) && /L₁, L₂/.test(val('m5_lr')), 'tab5: paper sketch vertex & latus rectum shown');
    ab().click(); ab().seek(0.2); ab().seek(0.5); ab().seek(0.8); ab().seek(1); ok(ab().dataset.state === 'done', 'tab5: 5-step parabola ruler & pencil animation completes');
    noBad('tab5');

    // Quiz & Bilingual KM/EN (parabola-g12)
    $$('#text-pane .quiz-opt')[0].click();
    ok(!!$('#text-pane .quiz-ok'), 'parabola KM quiz answer 0 is correct');
    $('.lang-switch button[data-lang="en"]').click(); await wait(80);
    ok(!KH.test($('#text-pane').innerText + ' ' + $('#figure-pane').innerText), 'EN: zero Khmer characters in parabola-g12');
    noBad('parabola EN');
    $('.lang-switch button[data-lang="km"]').click(); await wait(80);

    // តេស្តមេរៀនទី ២៖ អេលីប (ellipse-g12)
    ok(near(G.ellC(5, 3), 4, 1e-9), 'ellC(5, 3) = 4');
    for (const deg of [0, 45, 90, 150, 240, 315]) {
      const P = G.ellPt(0, 0, 5, 3, deg, true);
      ok(near(G.ellSum(P, 0, 0, 4, true), 10, 1e-9), `ellipse PF1+PF2 = 10 at deg=${deg}`);
    }
    for (let tab = 0; tab < 5; tab++) ok(G.ellBad(tab, G.ELL[tab].init()) === 0, `ellipse tab ${tab + 1}: default inside viewBox`);
    const les2 = GeoLab.lessons.find((l) => l.id === 'ellipse-g12');
    ok(!!les2 && les2.category === 'conics' && les2.grade.from === 12, 'ellipse-g12 registered');
    window.location.hash = '#ellipse-g12'; await wait(120);
    ok($('#lesson-items button.active').dataset.lesson === 'ellipse-g12' && !!modeSel() && modeCount() === 7, 'opened ellipse-g12 with 7-mode dropdown');
    ok(/= 10 = 2a/.test(val('m1_sum')), 'ellipse tab1: d1 + d2 = 10 = 2a');
    ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'ellipse tab1: string animation completes');
    noBad('ell-tab1');
    selectTab(1); await wait(50); ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'ellipse tab2: sweep animation completes'); noBad('ell-tab2');
    selectTab(2); await wait(50); ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'ellipse tab3: sweep animation completes'); noBad('ell-tab3');
    selectTab(3); await wait(50); ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'ellipse tab4: wave reflection completes'); noBad('ell-tab4');
    selectTab(4); await wait(50); ab().click(); ab().seek(0.3); ab().seek(0.65); ab().seek(1); ok(ab().dataset.state === 'done', 'ellipse tab5: 4-quadrant orange French curve drawing completes'); noBad('ell-tab5');
    $$('#text-pane .quiz-opt')[0].click(); ok(!!$('#text-pane .quiz-ok'), 'ellipse KM quiz answer 0 is correct');
    $('.lang-switch button[data-lang="en"]').click(); await wait(80);
    ok(!KH.test($('#text-pane').innerText + ' ' + $('#figure-pane').innerText), 'EN: zero Khmer characters in ellipse-g12');
    noBad('ellipse EN');
    $('.lang-switch button[data-lang="km"]').click(); await wait(80);

    // តេស្តមេរៀនទី ៣៖ អ៊ីពែបូល (hyperbola-g12)
    ok(near(G.hypC(3, 4), 5, 1e-9), 'hypC(3, 4) = 5');
    for (const u of [-1, -0.4, 0, 0.6, 1.1]) {
      const P = G.hypPt(0, 0, 3, 2, u, 1, true);
      ok(near(G.hypDiff(P, 0, 0, G.hypC(3, 2), true), 6, 1e-8), `hyperbola |PF1-PF2| = 6 at u=${u}`);
    }
    for (let tab = 0; tab < 5; tab++) ok(G.hypBad(tab, G.HYP[tab].init()) === 0, `hyperbola tab ${tab + 1}: default inside viewBox`);
    const les3 = GeoLab.lessons.find((l) => l.id === 'hyperbola-g12');
    ok(!!les3 && les3.category === 'conics' && les3.grade.from === 12, 'hyperbola-g12 registered');
    window.location.hash = '#hyperbola-g12'; await wait(120);
    ok($('#lesson-items button.active').dataset.lesson === 'hyperbola-g12' && !!modeSel() && modeCount() === 7, 'opened hyperbola-g12 with 7-mode dropdown');
    ok(/= 6 = 2a/.test(val('m1_diff')), 'hyperbola tab1: |d1 - d2| = 6 = 2a');
    ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'hyperbola tab1: construction animation completes'); noBad('hyp-tab1');
    selectTab(1); await wait(50); ab().click(); ab().seek(0.3); ab().seek(0.75); ab().seek(1); ok(ab().dataset.state === 'done', 'hyperbola tab2: 4-step asymptote build completes'); noBad('hyp-tab2');
    selectTab(2); await wait(50); ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'hyperbola tab3: 4-step asymptote build completes'); noBad('hyp-tab3');
    selectTab(3); await wait(50); ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'hyperbola tab4: telescope reflection completes'); noBad('hyp-tab4');
    selectTab(4); await wait(50); ab().click(); ab().seek(0.3); ab().seek(0.65); ab().seek(1); ok(ab().dataset.state === 'done', 'hyperbola tab5: 4-arm orange French curve drawing completes'); noBad('hyp-tab5');
    $$('#text-pane .quiz-opt')[0].click(); ok(!!$('#text-pane .quiz-ok'), 'hyperbola KM quiz answer 0 is correct');
    $('.lang-switch button[data-lang="en"]').click(); await wait(80);
    ok(!KH.test($('#text-pane').innerText + ' ' + $('#figure-pane').innerText), 'EN: zero Khmer characters in hyperbola-g12');
    noBad('hyperbola EN');
    $('.lang-switch button[data-lang="km"]').click(); await wait(80);

    // តេស្ត ConicsInteractive (Tab 6 Quiz & Tab 7 Equation Plotter)
    const CI = window.ConicsInteractive;
    ok(!!CI && typeof CI.genQuizProblem === 'function' && typeof CI.validateParams === 'function' && typeof CI.buildSteps === 'function', 'ConicsInteractive helpers exported');
    for (const tp of ['parabola', 'ellipse', 'hyperbola', 'random']) {
      const q0 = CI.genQuizProblem(tp, false);
      ok(q0.h === 0 && q0.k === 0, `quiz(${tp}, origin): h=0, k=0`);
      const q1 = CI.genQuizProblem(tp, true);
      ok(Number.isInteger(q1.h) && q1.h >= -3 && q1.h <= 3 && Number.isInteger(q1.k) && q1.k >= -3 && q1.k <= 3, `quiz(${tp}, shifted): h,k in [-3,3]`);
      if (q1.type === 'ellipse') ok(q1.a > q1.b && q1.b >= 2, `quiz(${tp}): ellipse a > b >= 2`);
      if (q1.type === 'parabola') ok(q1.p !== 0 && Math.abs(q1.p) <= 4, `quiz(${tp}): parabola |p| in [1,4]`);
    }
    ok(!CI.validateParams({ type: 'ellipse', horiz: true, h: 0, k: 0, a: 2, b: 5 }, 'km').ok, 'validateParams rejects ellipse a <= b');
    ok(!CI.validateParams({ type: 'parabola', horiz: false, h: 0, k: 0, p: 0 }, 'en').ok, 'validateParams rejects parabola p = 0');
    ok(CI.validateParams({ type: 'hyperbola', horiz: true, h: 1, k: -2, a: 3, b: 4 }, 'km').ok, 'validateParams accepts valid hyperbola');
    ok(CI.buildSteps({ type: 'hyperbola', horiz: true, h: 1, k: -2, a: 3, b: 4 }, 'km').length === 4, 'buildSteps returns 4 steps');

    // UI: Tab 6 (Quiz) & Tab 7 (Plotter) លើ hyperbola-g12
    selectTab(5); await wait(60);
    ok(!!$('#figure-pane .ci-eq-box.ci-hidden') && !!$('#figure-pane svg'), 'tab6: quiz hidden card & SVG rendered');
    $('#figure-pane button[data-action="hint"]').click(); await wait(40);
    ok(!$('#figure-pane .ci-hint').hidden, 'tab6: hint revealed on click');
    $('#figure-pane button[data-action="reveal"]').click(); await wait(40);
    ok(!!$('#figure-pane .ci-eq-box.ci-revealed') && $$('#figure-pane .ci-eq-box .katex').length > 0, 'tab6: KaTeX equation revealed');
    noBad('tab6-quiz');

    $('#figure-pane .mode-next').click(); await wait(60);
    ok(modeSel().selectedIndex === 6 && location.hash === '#hyperbola-g12/6', 'mode-next advances to tab 7 & updates hash: ' + location.hash);
    ok($$('#figure-pane .ci-step').length === 4, 'tab7: 4 interactive steps rendered');
    $$('#figure-pane .ci-step')[0].click(); await wait(40);
    ok($$('#figure-pane .ci-step')[0].classList.contains('active'), 'tab7: clicking step 1 highlights step 1');
    noBad('tab7-plotter');

    $('.lang-switch button[data-lang="en"]').click(); await wait(80);
    selectTab(6); await wait(60);
    ok(!KH.test($('#figure-pane').innerText), 'EN: zero Khmer characters in Tab 7 Plotter');
    $('#figure-pane .mode-prev').click(); await wait(60);
    ok(modeSel().selectedIndex === 5 && !KH.test($('#figure-pane').innerText), 'EN: mode-prev returns to Tab 6 Quiz with 0 Khmer');
    $('.lang-switch button[data-lang="km"]').click(); await wait(80);

    ok((window.__errors || []).length === 0, 'no JS errors: ' + (window.__errors || []).join('|'));
  } catch (e) { ok(false, 'EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + '\n' + (fails ? 'FAIL: ' + fails : 'ALL PASS') + ' (' + out.length + ')';
  document.body.appendChild(pre);
})();
