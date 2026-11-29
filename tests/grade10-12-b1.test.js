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
  const tabs = () => $$('#figure-pane > .mode-switch > button');
  const ab = () => $('#figure-pane .btn-anim');
  const handles = () => $$('#figure-pane svg circle.handle');
  const slider = () => $('#figure-pane [data-role="slider"] input[type="range"]');

  function dragTo(handle, pt) {
    const svg = handle.closest('svg'), r = svg.getBoundingClientRect();
    const cx = r.left + (pt.x / 400) * r.width, cy = r.top + (pt.y / 300) * r.height;
    const o = { bubbles: true, cancelable: true, clientX: cx, clientY: cy, pointerId: 1 };
    handle.dispatchEvent(new PointerEvent('pointerdown', o));
    svg.dispatchEvent(new PointerEvent('pointermove', o));
    svg.dispatchEvent(new PointerEvent('pointerup', o));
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
    ok(!!les && GeoLab.lessons.length === 42 && les.category === 'conics' && les.grade.from === 12, 'parabola-g12 registered (42 lessons total, category=conics)');
    window.location.hash = '#parabola-g12'; await wait(120);
    ok($('#lesson-items button.active').dataset.lesson === 'parabola-g12', 'opened parabola-g12 via hash');
    ok(tabs().length === 5, '5 tabs rendered (including Parabola Ruler tab)');

    // Tab 1: PF = PH + animation
    ok(val('m1_PF') === val('m1_PH') && parseFloat(val('m1_PF')) > 0, 'tab1: PF = PH (' + val('m1_PF') + ')');
    ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'tab1: construction animation completes');
    dragTo(handles()[1], { x: 248, y: 120 }); ok(ab().dataset.state === 'idle', 'tab1: dragging P stops animation');
    noBad('tab1');

    // Tab 2: Vertical axis
    tabs()[1].click(); await wait(50);
    ok(/=/.test(val('m2_eq')) && /V\(/.test(val('m2_V')), 'tab2: equation & vertex shown');
    ab().click(); ab().seek(0.25); ab().seek(0.8); ab().seek(1); ok(ab().dataset.state === 'done', 'tab2: sweep animation completes');
    slider().value = '-1'; slider().dispatchEvent(new Event('input', { bubbles: true }));
    ok(/−4/.test(val('m2_eq')), 'tab2: p = -1 updates equation to -4');
    noBad('tab2');

    // Tab 3: Horizontal axis
    tabs()[2].click(); await wait(50);
    ok(/y/.test(val('m3_eq')) && /x =/.test(val('m3_dir')), 'tab3: horizontal equation & directrix shown');
    ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'tab3: sweep animation completes');
    noBad('tab3');

    // Tab 4: Tangent & reflection
    tabs()[3].click(); await wait(50);
    ok(/\(T\):/.test(val('m4_tan')), 'tab4: tangent equation shown');
    ab().click(); ab().seek(0.3); ab().seek(0.75); ab().seek(1); ok(ab().dataset.state === 'done', 'tab4: light-ray reflection animation completes');
    noBad('tab4');

    // Tab 5: Paper sketch with transparent Parabola Ruler + pencil
    tabs()[4].click(); await wait(50);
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
    ok($('#lesson-items button.active').dataset.lesson === 'ellipse-g12' && tabs().length === 5, 'opened ellipse-g12 with 5 tabs');
    ok(/= 10 = 2a/.test(val('m1_sum')), 'ellipse tab1: d1 + d2 = 10 = 2a');
    ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'ellipse tab1: string animation completes');
    noBad('ell-tab1');
    tabs()[1].click(); await wait(50); ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'ellipse tab2: sweep animation completes'); noBad('ell-tab2');
    tabs()[2].click(); await wait(50); ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'ellipse tab3: sweep animation completes'); noBad('ell-tab3');
    tabs()[3].click(); await wait(50); ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'ellipse tab4: wave reflection completes'); noBad('ell-tab4');
    tabs()[4].click(); await wait(50); ab().click(); ab().seek(0.3); ab().seek(0.65); ab().seek(1); ok(ab().dataset.state === 'done', 'ellipse tab5: 4-quadrant orange French curve drawing completes'); noBad('ell-tab5');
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
    ok($('#lesson-items button.active').dataset.lesson === 'hyperbola-g12' && tabs().length === 5, 'opened hyperbola-g12 with 5 tabs');
    ok(/= 6 = 2a/.test(val('m1_diff')), 'hyperbola tab1: |d1 - d2| = 6 = 2a');
    ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'hyperbola tab1: construction animation completes'); noBad('hyp-tab1');
    tabs()[1].click(); await wait(50); ab().click(); ab().seek(0.3); ab().seek(0.75); ab().seek(1); ok(ab().dataset.state === 'done', 'hyperbola tab2: 4-step asymptote build completes'); noBad('hyp-tab2');
    tabs()[2].click(); await wait(50); ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'hyperbola tab3: 4-step asymptote build completes'); noBad('hyp-tab3');
    tabs()[3].click(); await wait(50); ab().click(); ab().seek(0.5); ab().seek(1); ok(ab().dataset.state === 'done', 'hyperbola tab4: telescope reflection completes'); noBad('hyp-tab4');
    tabs()[4].click(); await wait(50); ab().click(); ab().seek(0.3); ab().seek(0.65); ab().seek(1); ok(ab().dataset.state === 'done', 'hyperbola tab5: 4-arm orange French curve drawing completes'); noBad('hyp-tab5');
    $$('#text-pane .quiz-opt')[0].click(); ok(!!$('#text-pane .quiz-ok'), 'hyperbola KM quiz answer 0 is correct');
    $('.lang-switch button[data-lang="en"]').click(); await wait(80);
    ok(!KH.test($('#text-pane').innerText + ' ' + $('#figure-pane').innerText), 'EN: zero Khmer characters in hyperbola-g12');
    noBad('hyperbola EN');
    $('.lang-switch button[data-lang="km"]').click(); await wait(80);
    ok((window.__errors || []).length === 0, 'no JS errors: ' + (window.__errors || []).join('|'));
  } catch (e) { ok(false, 'EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + '\n' + (fails ? 'FAIL: ' + fails : 'ALL PASS') + ' (' + out.length + ')';
  document.body.appendChild(pre);
})();
