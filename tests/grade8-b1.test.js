/* តេស្តក្នុង browser សម្រាប់មេរៀនថ្នាក់ទី ៨ (pythagoras-g8) — ដំណើរការដោយ tests/run-grade8-b1.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-6 : e);
  const KH = /[ក-៿᧠-᧿]/;
  const ID = 'pythagoras-g8';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};
  const openLesson = (id) => { $('#grade-tabs button[data-grade="all"]').click(); $('#category-pills button[data-category="all"]').click(); $(`#lesson-list button[data-lesson="${id}"]`).click(); };
  const setMode = (i) => $$('#figure-pane > .mode-switch > button')[i - 1].click();
  const visibleRows = () => $$('#text-pane .live [id^="v-"]').filter((s) => s.closest('tr').style.display !== 'none');
  const val = (k) => { const n = document.getElementById('v-' + k); return n ? (n.dataset.plain != null ? n.dataset.plain : n.textContent).replace(/[០-៩]/g, (d) => '០១២៣៤៥៦៧៨៩'.indexOf(d)) : null; };
  const num = (k) => parseFloat(val(k));
  function toClient(svg, p) { const pt = svg.createSVGPoint(); pt.x = p.x; pt.y = p.y; return pt.matrixTransform(svg.getScreenCTM()); }
  function dragTo(h, p) {
    const svg = h.ownerSVGElement, c = toClient(svg, p);
    const mk = (t) => new PointerEvent(t, { clientX: c.x, clientY: c.y, pointerId: 1, bubbles: true, cancelable: true });
    h.dispatchEvent(mk('pointerdown')); h.dispatchEvent(mk('pointermove')); h.dispatchEvent(mk('pointerup'));
  }
  const handles = () => $$('#figure-pane svg circle[tabindex]');
  const cxy = (h) => ({ x: +h.getAttribute('cx'), y: +h.getAttribute('cy') });
  const btns = () => $$('#figure-pane .mode-stage .fig-controls button:not(.btn-reset)');
  const noBad = (where) => {
    const bad = visibleRows().filter((s) => /NaN|undefined|Infinity/.test(s.textContent) || s.textContent === '');
    ok(bad.length === 0, `${where}: no NaN/empty readouts (${bad.map((b) => b.id).join(',')})`);
  };
  const nanSvg = () => $$('#figure-pane svg [d*="NaN"], #figure-pane svg [x*="NaN"], #figure-pane svg [y*="NaN"], #figure-pane svg [cx*="NaN"], #figure-pane svg [cy*="NaN"], #figure-pane svg [points*="NaN"], #figure-pane svg [x1*="NaN"], #figure-pane svg [y1*="NaN"], #figure-pane svg [x2*="NaN"], #figure-pane svg [y2*="NaN"]').length;
  const inView = () => handles().every((h) => { const vb = h.ownerSVGElement.viewBox.baseVal, c = cxy(h); return c.x >= 0 && c.x <= vb.width && c.y >= 0 && c.y <= vb.height; });
  /** គ្រប់ទិន្នន័យក្នុងរូប (polygon/text/line) នៅក្នុង viewBox */
  const shapesInView = () => $$('#figure-pane svg polygon').every((p) => (p.getAttribute('points') || '').trim().split(/\s+/).filter(Boolean).every((s) => { const [x, y] = s.split(',').map(Number); return x >= 0 && x <= 400 && y >= 0 && y <= 300; }));
  let seed = 4242; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const fuzz = (where, n, checkShapes) => {
    let bad = 0, out2 = 0, out3 = 0;
    for (let k = 0; k < n; k++) {
      const hs = handles(); if (!hs.length) break;
      dragTo(hs[Math.floor(rnd() * hs.length)], { x: -20 + rnd() * 440, y: -20 + rnd() * 340 });
      if (visibleRows().some((s) => /NaN|undefined|Infinity/.test(s.textContent) || s.textContent === '')) bad++;
      if (nanSvg()) bad++;
      if (!inView()) out2++;
      if (checkShapes && !shapesInView()) out3++;
    }
    ok(bad === 0, `${where}: fuzz ${n} random drags → no NaN`);
    ok(out2 === 0, `${where}: fuzz ${n} random drags → handles inside viewBox`);
    if (checkShapes) ok(out3 === 0, `${where}: fuzz ${n} random drags → squares/triangle inside viewBox`);
  };

  /* ---------- មុខងារសុទ្ធ ---------- */
  const G = window.Grade8B1;
  ok(near(G.hyp(3, 4), 5) && near(G.hyp(5, 12), 13) && near(G.hyp(1, 1), Math.SQRT2), 'pure: hyp = √(b²+c²)');
  ok(near(G.leg(10, 6), 8) && near(G.leg(5, 4), 3) && G.leg(3, 5) === 0 && G.leg(4, 4) === 0, 'pure: leg = √(a²−c²), never NaN');
  ok(G.classifyTri(25, 25) === 0 && G.classifyTri(20, 25) === 1 && G.classifyTri(30, 25) === 2 && G.classifyTri(25, 25.005) === 0, 'pure: classifyTri right / acute / obtuse');
  ok(G.TRIPLES.length === 4 && G.TRIPLES.every((t) => G.isTriple(t[0], t[1], t[2])) && !G.isTriple(2, 3, 4), 'pure: 4 Pythagorean triples verified');
  ok(/^√25 = 5$/.test(G.sqrtStr({}, 25)) && /^√50 ≈ 7\.07$/.test(G.sqrtStr({}, 50)), 'pure: sqrtStr exact / approximate');

  /* ---------- ចុះឈ្មោះ + រចនាសម្ព័ន្ធ ---------- */
  const les = GeoLab.lessons.find((l) => l.id === ID);
  ok(!!les && les.grade.from === 8 && les.grade.to === 8 && les.section === '2d' && les.track === 'core', 'pythagoras-g8 registered: 2D · grade 8 · core');
  ok(les.challenges.length === 4 && GeoLab.lessons.length === 34, '4 challenges, 34 lessons in total');
  ok(['angle-bisector', 'circumcircle', 'geo-basics-g7', 'reflection-basics-g7'].every((id) => !!GeoLab.lessons.find((l) => l.id === id)), 'older lessons kept');
  openLesson(ID);
  $('#grade-tabs button[data-grade="g8"]').click(); ok(!!$(`#lesson-list button[data-lesson="${ID}"]`), 'appears under Grade 8 filter'); openLesson(ID);
  ok($$('#figure-pane > .mode-switch > button').length === 4, '4 tabs');

  /* ---------- Tab 1 ---------- */
  setMode(1);
  ok(handles().length === 2 && handles().every((h) => h.style.touchAction === 'none') && $$('#figure-pane svg').every((s) => s.style.touchAction === 'none'), 'tab1: 2 handles + touch-action none');
  ok(num('m1_b') === 3 && num('m1_c') === 4 && num('m1_a2') === 25 && /25/.test(val('m1_eq')) && !/\$/.test(val('m1_eq')), 'tab1: default 3-4-5 → a² = 25 (' + val('m1_eq') + ')');
  { const hs = handles();   // A = hs[0] (c), C = hs[1] (b)
    dragTo(hs[1], { x: 120 + 15 * 5, y: 195 }); dragTo(hs[0], { x: 120, y: 195 - 15 * 2 });
    ok(num('m1_b') === 5 && num('m1_c') === 2 && num('m1_b2') === 25 && num('m1_c2') === 4 && num('m1_a2') === 29, 'tab1: b = 5, c = 2 → b²+c² = a² = 29');
    ok(near(num('m1_a'), Math.sqrt(29), 0.01), 'tab1: a = √29 ≈ 5.39');
    dragTo(hs[1], { x: 395, y: 195 }); ok(num('m1_b') === 6, 'tab1: b clamped to 6'); dragTo(hs[0], { x: 120, y: 21 }); ok(num('m1_c') === 6, 'tab1: c clamped to 6');
    dragTo(hs[1], { x: 20, y: 195 }); ok(num('m1_b') === 1, 'tab1: b clamped to 1');
    noBad('tab1'); }
  fuzz('tab1', 200, true);
  $('#figure-pane .btn-reset').click(); ok(num('m1_b') === 3 && num('m1_c') === 4, 'tab1: reset');

  /* ---------- Tab 2 ---------- */
  setMode(2);
  ok(handles().length === 2 && btns().length === 2 && /5/.test(val('m2_s3')), 'tab2: 2 handles, 2 kind buttons, default a = 5 (' + val('m2_s3') + ')');
  ok(/√25 = 5/.test(val('m2_s3')) && !/\$/.test(val('m2_s1') + val('m2_s2') + val('m2_s3')), 'tab2: steps shown without raw $');
  { const hs = handles();
    dragTo(hs[1], { x: 60 + 20 * 5, y: 255 }); dragTo(hs[0], { x: 60, y: 255 - 20 * 5 }); ok(/√50 ≈ 7\.07/.test(val('m2_s3')), 'tab2: b = 5, c = 5 → a = √50 ≈ 7.07 (' + val('m2_s3') + ')');
    btns()[1].click(); ok(/b/.test(val('m2_s1')) && /√9 = 3/.test(val('m2_s3')), 'tab2: leg mode default → b = √9 = 3 (' + val('m2_s3') + ')');
    dragTo(hs[1], { x: 260, y: 175 }); dragTo(hs[0], { x: 60, y: 255 - 20 * 6 });          // a = 10, then c = 6
    ok(/√64 = 8/.test(val('m2_s3')) && /100/.test(val('m2_s2')) && /36/.test(val('m2_s2')), 'tab2: a = 10, c = 6 → b = √64 = 8 (' + val('m2_s2') + ')');
    dragTo(hs[1], { x: 60, y: 255 - 20 * 6 }); ok(/√13 ≈ 3\.61/.test(val('m2_s3')), 'tab2: a dragged onto A is clamped to a = c + 1 = 7, no NaN (' + val('m2_s3') + ')');
    noBad('tab2 leg'); }
  fuzz('tab2 leg', 150, true);
  btns()[0].click(); fuzz('tab2 hyp', 150, true);
  $('#figure-pane .btn-reset').click(); noBad('tab2 reset');

  /* ---------- Tab 3 ---------- */
  setMode(3);
  ok(handles().length === 1 && handles()[0].style.touchAction === 'none', 'tab3: 1 free handle');
  { const h = handles()[0];
    dragTo(h, { x: 200, y: 136 }); ok(/=/.test(val('m3_rel')) && near(num('m3_ang'), 90, 0.01), 'tab3: A near circle (top) snaps → right angle 90° (' + val('m3_rel') + ', ' + val('m3_ang') + ')');
    dragTo(h, { x: 200 + 100 * Math.cos(0.7), y: 235 - 100 * Math.sin(0.7) + 2 }); ok(near(num('m3_ang'), 90, 0.01), 'tab3: snap works anywhere on the circle');
    dragTo(h, { x: 200, y: 200 }); ok(/>/.test(val('m3_rel')) && num('m3_ang') > 90 && /a/.test(val('m3_rel')), 'tab3: inside the circle → a² > b²+c² obtuse (' + val('m3_rel') + ')');
    dragTo(h, { x: 200, y: 60 }); ok(/</.test(val('m3_rel')) && num('m3_ang') < 90, 'tab3: outside the circle → a² < b²+c² acute (' + val('m3_rel') + ')');
    noBad('tab3'); }
  fuzz('tab3', 250, true);
  { const h = handles()[0]; dragTo(h, { x: 200, y: 395 }); ok(cxy(h).y <= 225, 'tab3: A stays above BC (no degenerate triangle)'); noBad('tab3 bottom'); }
  $('#figure-pane .btn-reset').click(); noBad('tab3 reset');

  /* ---------- Tab 4 ---------- */
  setMode(4);
  ok(btns().length === 4 && handles().length === 0, 'tab4: 4 triple buttons');
  ok(/\(3, 4, 5\)/.test(val('m4_triple')) && /9 \+ 16 = 25/.test(val('m4_eq')), 'tab4: (3,4,5) check (' + val('m4_eq') + ')');
  [[1, '25', '144', '169'], [2, '36', '64', '100'], [3, '64', '225', '289']].forEach(([i, b2, c2, a2]) => {
    btns()[i].click();
    ok(val('m4_b2') === b2 && val('m4_c2') === c2 && val('m4_a2') === a2, `tab4: ${btns()[i].textContent} → ${b2} + ${c2} = ${a2}`);
    noBad('tab4 ' + i); ok(nanSvg() === 0 && shapesInView(), 'tab4: figure valid + in view');
  });
  btns()[2].click(); ok(/2/.test(val('m4_note')) && !/\$/.test(val('m4_note')), 'tab4: (6,8,10) note = multiple of (3,4,5)');
  $('#figure-pane .btn-reset').click(); ok(/\(3, 4, 5\)/.test(val('m4_triple')), 'tab4: reset → (3,4,5)');

  /* ---------- Challenges (បញ្ចប់ពិតប្រាកដទាំង ៤) ---------- */
  { openLesson(ID);
    const done = () => !!$('#challenge-box .challenge-ok'), next = () => $('#challenge-box [data-challenge-next]').click();
    setMode(1); let hs = handles(); ok(!done(), 'challenge 1: not done initially');
    dragTo(hs[1], { x: 120 + 60, y: 195 }); dragTo(hs[0], { x: 120, y: 195 - 45 }); ok(done(), 'challenge 1 completes (b = 4, c = 3)'); next();
    setMode(2); btns()[1].click(); hs = handles(); dragTo(hs[1], { x: 260, y: 175 }); dragTo(hs[0], { x: 60, y: 255 - 120 }); ok(done(), 'challenge 2 completes (a = 10, c = 6 → b = 8)'); next();
    setMode(3); dragTo(handles()[0], { x: 200, y: 136 }); ok(done(), 'challenge 3 completes (A on the circle → right angle)'); next();
    setMode(4); btns()[3].click(); ok(done() && !!$('#challenge-box .challenge-all'), 'challenge 4 completes ((8, 15, 17)) — all done'); }

  /* ---------- Projector ---------- */
  { openLesson(ID); setMode(1); $('#projector-btn').click();
    ok(document.body.classList.contains('projector') && !document.querySelector('.pane-figure').hidden && handles().length === 2, 'projector: figure + handles visible');
    fuzz('projector', 20, true); setMode(3); noBad('projector tab 3'); setMode(4); noBad('projector tab 4');
    ok($$('#text-pane .katex').length > 5, 'projector: KaTeX formulas kept');
    $('#projector-exit').click(); ok(!document.body.classList.contains('projector'), 'projector off'); }

  for (let r = 0; r < 3; r++) for (let m = 1; m <= 4; m++) setMode(m);
  ok(nanSvg() === 0 && $$('#figure-pane .mode-stage').length === 1, 'rapid tab switching: single stage, no NaN');

  /* ---------- KM / EN + KaTeX + Quiz ---------- */
  const checkText = (lang) => {
    const pane = $('#text-pane'), fig = $('#figure-pane');
    ok($$('#text-pane .katex').length >= 10 && $$('#text-pane .katex-error, #figure-pane .katex-error').length === 0, `${lang}: KaTeX rendered (${$$('#text-pane .katex').length} formulas), 0 .katex-error`);
    ok(!/\$/.test(pane.textContent) && !/\$/.test(fig.textContent), `${lang}: no raw $ in text pane / figure`);
    ok(!/NaN|undefined|Infinity/.test(pane.textContent + fig.textContent), `${lang}: no NaN/undefined/Infinity in text`);
  };
  { openLesson(ID); checkText('KM');
    ok(KH.test($('#text-pane').textContent) && KH.test($$('#figure-pane > .mode-switch')[0].textContent), 'KM: Khmer title/intro and tab names');
    const kmTitle = $('#text-pane h2').textContent;
    $('.lang-switch button[data-lang="en"]').click(); openLesson(ID);
    for (let m = 1; m <= 4; m++) { setMode(m); ok(!KH.test($('#text-pane').textContent) && !KH.test($('#figure-pane').textContent), `EN tab ${m}: no Khmer characters`); checkText('EN tab ' + m); noBad('EN tab ' + m); }
    ok(!KH.test($(`#lesson-list button[data-lesson="${ID}"]`).textContent), 'EN: lesson list entry has no Khmer');
    ok($('#text-pane h2').textContent !== kmTitle && /Pythagorean/.test($('#text-pane h2').textContent), 'EN: title: ' + $('#text-pane h2').textContent);
    ok($$('#figure-pane > .mode-switch > button').map((b) => b.textContent).join('|') === '1. Pythagorean theorem|2. Find the missing side|3. The converse|4. Pythagorean triples', 'EN: tab names');
    setMode(2); ok(btns().map((b) => b.textContent).join('|') === 'Find hypotenuse a|Find leg b', 'EN: tab2 buttons'); setMode(4); ok(/Primitive/.test((btns(), val('m4_note'))), 'EN: tab4 note');
    const opts = () => $$('#quiz-box .quiz-opt, #text-pane .quiz-opt');
    ok(opts().length === 3, 'quiz: 3 options'); opts()[1].click();
    ok(!!$('#text-pane .quiz-bad'), 'quiz: wrong answer shows hint'); opts()[0].click();
    ok(!!$('#text-pane .quiz-ok') && /100/.test($('#text-pane .quiz-ok').textContent) && !/\$/.test($('#text-pane .quiz-ok').textContent), 'quiz: correct answer shows explanation');
    $('.lang-switch button[data-lang="km"]').click(); openLesson(ID);
    for (let m = 1; m <= 4; m++) { setMode(m); checkText('KM tab ' + m); noBad('KM tab ' + m); }
    ok(opts().length === 3, 'quiz KM: 3 options'); opts()[2].click(); opts()[0].click();
    ok(!!$('#text-pane .quiz-ok') && !/\$/.test($('#text-pane').textContent), 'quiz KM: correct answer ✓'); }

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
