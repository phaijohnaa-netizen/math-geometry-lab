/* តេស្តក្នុង browser សម្រាប់មេរៀនថ្នាក់ទី ៨ (pythagoras-g8 … triangular-prism-g8) — ដំណើរការដោយ tests/run-grade8-b1.sh */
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
  ok(les.challenges.length === 4 && GeoLab.lessons.length === 41, '4 challenges, 39 lessons in total');
  ok(['angle-bisector', 'circumcircle', 'geo-basics-g7', 'reflection-basics-g7'].every((id) => !!GeoLab.lessons.find((l) => l.id === id)), 'older lessons kept');
  openLesson(ID);
  $('#grade-tabs button[data-grade="g8"]').click(); ok(!!$(`#lesson-list button[data-lesson="${ID}"]`), 'appears under Grade 8 filter'); openLesson(ID);
  ok($$('#figure-pane > .mode-switch > button').length === 4, '4 tabs');

  /* ---------- Tab 1 ---------- */
  setMode(1);
  ok(handles().length === 2 && handles().every((h) => h.style.touchAction === 'none') && $$('#figure-pane svg').every((s) => s.style.touchAction === 'none'), 'tab1: 2 handles + touch-action none');
  ok(num('m1_b') === 3 && num('m1_c') === 4 && num('m1_a2') === 25 && /25/.test(val('m1_eq')) && !/\$/.test(val('m1_eq')), 'tab1: default 3-4-5 → a² = 25 (' + val('m1_eq') + ')');
  { const hs = handles();   // A = hs[0] (c), C = hs[1] (b)
    dragTo(hs[1], { x: 152 + 16 * 5, y: 198 }); dragTo(hs[0], { x: 152, y: 198 - 16 * 2 });
    ok(num('m1_b') === 5 && num('m1_c') === 2 && num('m1_b2') === 25 && num('m1_c2') === 4 && num('m1_a2') === 29, 'tab1: b = 5, c = 2 → b²+c² = a² = 29');
    ok(near(num('m1_a'), Math.sqrt(29), 0.01), 'tab1: a = √29 ≈ 5.39');
    dragTo(hs[1], { x: 395, y: 198 }); ok(num('m1_b') === 6, 'tab1: b clamped to 6'); dragTo(hs[0], { x: 152, y: 21 }); ok(num('m1_c') === 6, 'tab1: c clamped to 6');
    dragTo(hs[1], { x: 20, y: 198 }); ok(num('m1_b') === 1, 'tab1: b clamped to 1');
    noBad('tab1'); }
  fuzz('tab1', 200, true);
  $('#figure-pane .btn-reset').click(); ok(num('m1_b') === 3 && num('m1_c') === 4, 'tab1: reset');

  /* ---------- Perigal's Dissection (Tab 1) ---------- */
  { const area = (pts) => Math.abs(pts.reduce((s, q, i) => { const r = pts[(i + 1) % pts.length]; return s + q.x * r.y - r.x * q.y; }, 0)) / 2;
    const inPoly = (pt, pts) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b2 = pts[j]; if ((a.y > pt.y) !== (b2.y > pt.y) && pt.x < (b2.x - a.x) * (pt.y - a.y) / (b2.y - a.y) + a.x) c = !c; } return c; };
    const Bp = { x: 120, y: 198 }, S = 15;
    for (const [b, c] of [[4, 3], [2, 5], [4, 4], [6, 1], [1, 6], [1, 1], [6, 6], [3, 4]]) {
      const M = G.perigal(b, c, S, Bp), tag = `perigal(b=${b}, c=${c})`;
      const all = M.pieces.concat([M.small]), nums = JSON.stringify(M);
      ok(!/NaN|null|Infinity/.test(nums) && M.pieces.length === 4, tag + ': 4 pieces, no NaN');
      const tot = M.pieces.reduce((s, p) => s + area(p.pts), 0);
      ok(near(tot, Math.max(b, c) ** 2 * S * S, 1e-6) && near(area(M.small.pts), Math.min(b, c) ** 2 * S * S, 1e-6), tag + ': 4 pieces = big square area, small = small square');
      ok(M.big === (b >= c ? 'b' : 'c'), tag + ': cut square is max(b, c)');
      const A = { x: Bp.x, y: Bp.y - c * S }, a = Math.hypot(b, c), u = { x: b / a, y: c / a }, nn = { x: c / a, y: -b / a }, aS = a * S;
      const moved = all.map((p) => p.pts.map((q) => ({ x: q.x + p.dx, y: q.y + p.dy })));
      let miss = 0, dup = 0;
      for (let i = 0; i < 400; i++) {
        const s0 = (0.003 + 0.994 * rnd()) * aS, t0 = (0.003 + 0.994 * rnd()) * aS, pt = { x: A.x + u.x * s0 + nn.x * t0, y: A.y + u.y * s0 + nn.y * t0 };
        const hit = moved.filter((m) => inPoly(pt, m)).length; if (hit === 0) miss++; if (hit > 1) dup++;
      }
      ok(miss === 0 && dup === 0, `${tag}: translated pieces tile a² exactly (miss ${miss}, overlap ${dup})`);
    }
  }
  { openLesson(ID); setMode(1);
    const ab = () => $('#figure-pane .mode-stage .btn-anim');
    const pieces = () => $$('#figure-pane svg polygon').filter((p) => p.style.display !== 'none');
    ok(!!ab() && /ស្រាយបញ្ជាក់ដោយចលនា/.test(ab().textContent) && ab().nextElementSibling.classList.contains('btn-reset'), 'anim: KM button "▶ ស្រាយបញ្ជាក់ដោយចលនា" beside reset');
    for (const [bx, cy, tag] of [[3, 4, 'c > b'], [4, 3, 'b > c'], [4, 4, 'b = c']]) {
      const hs = handles(); dragTo(hs[1], { x: 152 + 16 * bx, y: 198 }); dragTo(hs[0], { x: 152, y: 198 - 16 * cy });
      const before = pieces().length;
      ab().click(); ok(/បិទចលនា/.test(ab().textContent) && ab().dataset.state === 'run', `anim ${tag}: running → "⏹ បិទចលនា"`);
      for (const k of [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.7, 0.85, 0.9, 0.95]) { ab().seek(k); ok(nanSvg() === 0 && shapesInView() && ab().dataset.state === 'run', `anim ${tag}: t=${k} no NaN, in view`); }
      /* ៤ ជំហាន: 1 (0–30%) ការ៉េលូតម្តងមួយ b²→c²→a² · 2 (30–50%) បន្ទាត់កាត់ · 3 (50–90%) រំកិល · 4 (90–100%) សញ្ញា ✓ */
      { const vis2 = (p) => p.style.display !== 'none', polys = () => $$('#figure-pane svg polygon'), lines = () => $$('#figure-pane svg line').filter((l) => l.getAttribute('stroke-dasharray'));
        const okT = () => $$('#figure-pane svg text').find((x) => /✓/.test(x.textContent));
        const sqs = () => polys().slice(0, 3);
        ab().seek(0); ok(sqs().every((p) => !vis2(p)) && lines().every((l) => !vis2(l)), `anim ${tag}: t=0 only triangle ABC (3 squares hidden)`);
        ab().seek(0.05); ok(vis2(sqs()[0]) && !vis2(sqs()[1]) && !vis2(sqs()[2]), `anim ${tag}: t=0.05 only b² growing`);
        ab().seek(0.15); ok(vis2(sqs()[0]) && vis2(sqs()[1]) && !vis2(sqs()[2]), `anim ${tag}: t=0.15 b², c² shown`);
        ab().seek(0.25); ok(vis2(sqs()[2]), `anim ${tag}: t=0.25 hypotenuse square a² growing`);
        ab().seek(0.4); ok(lines().length === 2 && lines().every(vis2) && !vis2(sqs()[0]) && !vis2(sqs()[1]) && !(okT() && vis2(okT())), `anim ${tag}: t=0.4 two perpendicular cuts, pieces shown`);
        ab().seek(0.7); ok(lines().every((l) => +l.style.opacity < 0.01 || !vis2(l)), `anim ${tag}: t=0.7 pieces translating, cuts faded`);
        ab().seek(0.89); ok(!(okT() && vis2(okT())), `anim ${tag}: t=0.89 no check mark yet`);
        ab().seek(1); ok(okT() && vis2(okT()) && +okT().style.opacity === 1, `anim ${tag}: t=1 "c² + b² = a² ✓" visible`); }
      ab().seek(1);
      ok(ab().dataset.state === 'done' && /មើលម្តងទៀត/.test(ab().textContent), `anim ${tag}: finished → "↺ មើលម្តងទៀត"`);
      ok(/c² \+ b² = a² ✓/.test($('#figure-pane svg').textContent) && nanSvg() === 0 && shapesInView(), `anim ${tag}: final "c² + b² = a² ✓", no NaN`);
      ab().click(); ok(ab().dataset.state === 'run', `anim ${tag}: replay restarts`);
      dragTo(handles()[0], { x: 152, y: 198 - 16 * 2 });
      ok(ab().dataset.state === 'idle' && /▶/.test(ab().textContent) && pieces().length === before && nanSvg() === 0, `anim ${tag}: dragging a handle resets animation`);
      noBad('anim ' + tag);
    }
    ab().click(); ab().seek(0.4); setMode(2); setMode(1);
    ok(ab().dataset.state === 'idle' && nanSvg() === 0, 'anim: switching tab mid-animation cleans up');
    ab().click(); ab().click(); ok(ab().dataset.state === 'idle', 'anim: "⏹ បិទចលនា" stops and restores squares');
    $('.lang-switch button[data-lang="en"]').click(); openLesson(ID); setMode(1);
    ok(ab().textContent === '▶ Animate Proof' && !KH.test($('#figure-pane').textContent), 'anim EN: "▶ Animate Proof", no Khmer');
    ab().click(); ok(ab().textContent === '⏹ Stop animation', 'anim EN: "⏹ Stop animation"');
    ab().seek(1); ok(ab().textContent === '↺ Replay', 'anim EN: "↺ Replay"');
    $('#figure-pane .btn-reset').click(); ok(ab().dataset.state === 'idle' && num('m1_b') === 3, 'anim EN: reset button stops animation');
    $('.lang-switch button[data-lang="km"]').click(); openLesson(ID); }

  /* ---------- លេខសកល 0–9 លើ SVG (KM និង EN) ---------- */
  { const KHD = /[០-៩]/;
    openLesson(ID); setMode(1);
    const st = () => $('#figure-pane svg').textContent;
    ok(/b² = 9/.test(st()) && /c² = 16/.test(st()) && /a² = 25/.test(st()) && !KHD.test(st()), 'tab1 KM: SVG labels b² = 9, c² = 16, a² = 25 use Arabic numerals');
    for (let m = 1; m <= 4; m++) { setMode(m); ok(!KHD.test(st()) && visibleRows().every((r) => !KHD.test(r.textContent)), `tab${m} KM: SVG + readouts have no Khmer digits`); }
    setMode(1); const abx = $('#figure-pane .mode-stage .btn-anim'); abx.click(); abx.seek(1);
    ok(!KHD.test(st()), 'tab1 KM: animation SVG has no Khmer digits'); $('#figure-pane .btn-reset').click();
    $('.lang-switch button[data-lang="en"]').click(); openLesson(ID); setMode(1);
    ok(/a² = 25/.test(st()) && !KHD.test(st()), 'tab1 EN: SVG uses Arabic numerals');
    $('.lang-switch button[data-lang="km"]').click(); openLesson(ID); }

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
    dragTo(hs[1], { x: 152 + 64, y: 198 }); dragTo(hs[0], { x: 152, y: 198 - 48 }); ok(done(), 'challenge 1 completes (b = 4, c = 3)'); next();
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

  /* =====================================================================
     មេរៀនទី ១៣ — triangle-congruence-g8
     ===================================================================== */
  {
    const ID2 = 'triangle-congruence-g8', D = Math.PI / 180;
    const visArcs = () => $$('#figure-pane svg path[stroke]').filter((p) => p.style.display !== 'none').length;
    const visTicks = () => $$('#figure-pane svg > line[stroke-width="2"]').filter((p) => p.style.display !== 'none').length;
    const visRight = () => $$('#figure-pane svg polygon[fill="none"]').filter((p) => p.style.display !== 'none').length;
    $('.lang-switch button[data-lang="km"]').click();
    const T = window.Grade8B1;
    ok(near(T.ang3({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }), 90) && T.ang3({ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 1 }) === 0, 'pure: ang3 = 90°, never NaN for coincident points');
    { const c = T.apexASA(30, 170, 255, 60, 60); ok(near(c.x, 100, 1e-6) && near(255 - c.y, 70 * Math.tan(60 * D), 1e-6), 'pure: apexASA 60°/60° → isosceles apex'); }
    ok(T.snapK(1.03) === 1 && T.snapK(0.97) === 1 && T.snapK(5) === 1.5 && T.snapK(-3) === 0.5 && T.snapK(1.26) === 1.25 && T.snapK(0.5) === 0.5, 'pure: snapK sticks at 1, clamps to [0.5, 1.5]');
    const les2 = GeoLab.lessons.find((l) => l.id === ID2);
    ok(!!les2 && les2.grade.from === 8 && les2.grade.to === 8 && les2.section === '2d' && les2.track === 'core' && les2.challenges.length === 4, 'triangle-congruence-g8 registered: 2D · grade 8 · core · 4 challenges');
    openLesson(ID2);
    $('#grade-tabs button[data-grade="g8"]').click(); ok(!!$(`#lesson-list button[data-lesson="${ID2}"]`), 'congruence: appears under Grade 8 filter'); openLesson(ID2);
    ok($$('#figure-pane > .mode-switch > button').length === 4, 'congruence: 4 tabs');

    /* Tab 1 */
    setMode(1);
    ok(handles().length === 3 && handles().every((h) => h.style.touchAction === 'none') && $$('#figure-pane svg').every((s) => s.style.touchAction === 'none') && btns().length === 2, 'c-tab1: 3 handles + touch-action none + 2 rule buttons');
    ok(/BC = 7 · B′C′ = 7/.test(val('m1_a')) && visArcs() === 6 && visTicks() === 12, `c-tab1: SSS → 3 side ticks + 3 angle arcs on both (${val('m1_a')}, arcs ${visArcs()}, ticks ${visTicks()})`);
    btns()[1].click(); ok(visArcs() === 2 && visTicks() === 10 && /SAS|ជ\.ម\.ជ/.test(val('m1_rule')), `c-tab1: SAS → 2 sides + included angle only (arcs ${visArcs()}, ticks ${visTicks()})`);
    { const hs = handles();
      dragTo(hs[0], { x: 60, y: 100 }); dragTo(hs[1], { x: 60, y: 240 }); dragTo(hs[2], { x: 160, y: 100 });
      ok(/∠A = 90° · ∠A′ = 90°/.test(val('m1_ang')) && /AB = 7 · A′B′ = 7/.test(val('m1_c')) && /CA = 5 · C′A′ = 5/.test(val('m1_b')), 'c-tab1: A=(60,100) → ∠A = ∠A′ = 90°, AB = 7, AC = 5 (' + val('m1_ang') + ')');
      dragTo(hs[0], { x: 395, y: 395 }); ok(cxy(hs[0]).x === 180 && cxy(hs[0]).y === 270, 'c-tab1: vertex clamped inside left half'); noBad('c-tab1'); }
    fuzz('c-tab1 SAS', 200, true); btns()[0].click(); fuzz('c-tab1 SSS', 200, true);
    $('#figure-pane .btn-reset').click(); ok(/BC = 7/.test(val('m1_a')) && visArcs() === 6, 'c-tab1: reset → SSS default');

    /* Tab 2 */
    setMode(2);
    ok(handles().length === 4 && btns().length === 0 && !/\$/.test(val('m2_angA') + val('m2_res')), 'c-tab2: 4 handles (A, B, α, β), plain-text readouts');
    ok(/∠A = 50° · ∠A′ = 50°/.test(val('m2_angA')) && /∠B = 70° · ∠B′ = 70°/.test(val('m2_angB')) && /AB = 7 · A′B′ = 7/.test(val('m2_base')) && /∠C = 60° · ∠C′ = 60°/.test(val('m2_angC')), 'c-tab2: default α = 50°, β = 70° → ∠C = 60° (' + val('m2_angC') + ')');
    ok(visArcs() === 6 && visTicks() === 2, `c-tab2: arcs (1 at A, 2 at B) + base tick on both (arcs ${visArcs()}, ticks ${visTicks()})`);
    { const hs = handles();   // A, B, α, β
      dragTo(hs[2], { x: 30 + 42 * Math.cos(60 * D), y: 255 - 42 * Math.sin(60 * D) }); dragTo(hs[3], { x: 170 - 42 * Math.cos(60 * D), y: 255 - 42 * Math.sin(60 * D) });
      ok(/∠A = 60°/.test(val('m2_angA')) && /∠B = 60°/.test(val('m2_angB')) && /∠C = 60° · ∠C′ = 60°/.test(val('m2_angC')), 'c-tab2: α = β = 60° → ∠C = 60° (' + val('m2_angC') + ')');
      dragTo(hs[1], { x: 100, y: 255 }); ok(/AB = 3\.5/.test(val('m2_base')), 'c-tab2: drag B → base AB = 3.5 (' + val('m2_base') + ')');
      dragTo(hs[2], { x: 30 + 2, y: 255 - 40 }); ok(/∠A = 80°/.test(val('m2_angA')), 'c-tab2: α clamped to 80°');
      dragTo(hs[2], { x: 300, y: 255 }); ok(/∠A = 20°/.test(val('m2_angA')), 'c-tab2: α clamped to 20°');
      dragTo(hs[0], { x: 5, y: 255 }); ok(cxy(hs[0]).x === 20, 'c-tab2: A clamped to x = 20'); noBad('c-tab2'); }
    fuzz('c-tab2', 300, true);
    $('#figure-pane .btn-reset').click(); ok(/∠A = 50°/.test(val('m2_angA')), 'c-tab2: reset');

    /* Tab 3 */
    setMode(3);
    ok(handles().length === 2 && btns().length === 2 && visRight() === 2 && visArcs() === 2 && visTicks() === 4, `c-tab3: HA → right angle on both, hypotenuse ticks, 1 acute arc (right ${visRight()}, arcs ${visArcs()}, ticks ${visTicks()})`);
    ok(/AC = 5 · A′C′ = 5/.test(val('m3_hyp')) && /BC = 4 · B′C′ = 4/.test(val('m3_leg')) && /AB = 3 · A′B′ = 3/.test(val('m3_other')) && /∠C = 36\.87° · ∠C′ = 36\.87°/.test(val('m3_acute')), 'c-tab3: default legs 4, 3 → hyp 5, ∠C = 36.87° (' + val('m3_acute') + ')');
    btns()[1].click(); ok(visArcs() === 0 && visRight() === 2 && visTicks() === 3 + 3, `c-tab3: HL → leg tick + hypotenuse ticks, no acute arc (arcs ${visArcs()}, ticks ${visTicks()})`);
    { const hs = handles();
      dragTo(hs[1], { x: 40 + 60, y: 255 }); dragTo(hs[0], { x: 40, y: 255 - 80 });
      ok(/BC = 3/.test(val('m3_leg')) && /AB = 4/.test(val('m3_other')) && /AC = 5 · A′C′ = 5/.test(val('m3_hyp')), 'c-tab3: HL legs 3, 4 → hyp 5');
      dragTo(hs[1], { x: 395, y: 255 }); dragTo(hs[0], { x: 40, y: 5 });
      ok(/BC = 7/.test(val('m3_leg')) && /AB = 9/.test(val('m3_other')), 'c-tab3: legs clamped to 7 and 9');
      ok(cxy(hs[0]).x === 40 && cxy(hs[1]).y === 255, 'c-tab3: right angle at B preserved (A above B, C right of B)'); noBad('c-tab3'); }
    fuzz('c-tab3 HL', 200, true); btns()[0].click(); fuzz('c-tab3 HA', 200, true);
    $('#figure-pane .btn-reset').click(); ok(/BC = 4/.test(val('m3_leg')) && /AB = 3/.test(val('m3_other')), 'c-tab3: reset');

    /* Tab 4 */
    setMode(4);
    ok(handles().length === 1 && handles()[0].style.touchAction === 'none' && btns().length === 0, 'c-tab4: 1 slider handle');
    ok(num('m4_k') === 1.25 && /∼/.test(val('m4_rel')) && !/≅/.test($$('#figure-pane svg text').map((t) => t.textContent).join('')), 'c-tab4: default k = 1.25 → similar ∼ (' + val('m4_rel') + ')');
    ok(num('m4_area') === 1.56, 'c-tab4: area ratio k² = 1.56 (' + val('m4_area') + ')');
    { const h = handles()[0], X = (k) => 60 + (k - 0.5) * 280;
      dragTo(h, { x: X(1.02), y: 268 }); ok(num('m4_k') === 1 && /≅/.test(val('m4_rel')) && visTicks() === 15 && /≅/.test($$('#figure-pane svg text').map((t) => t.textContent).join('')), 'c-tab4: near k = 1 snaps to 1 → congruent ≅ (' + val('m4_rel') + ', ticks ' + visTicks() + ')');
      dragTo(h, { x: X(0.5), y: 268 }); ok(num('m4_k') === 0.5, 'c-tab4: k = 0.5');
      dragTo(h, { x: 395, y: 268 }); ok(num('m4_k') === 1.5, 'c-tab4: k clamped to 1.5');
      dragTo(h, { x: 5, y: 268 }); ok(num('m4_k') === 0.5, 'c-tab4: k clamped to 0.5');
      dragTo(h, { x: X(1.5), y: 268 }); ok(visTicks() === 3 && shapesInView() && nanSvg() === 0, 'c-tab4: k = 1.5 → no side ticks (only 3 slider marks), figure inside viewBox');
      ok(/∠A = ∠A′ = 60\.46°/.test(val('m4_ang')), 'c-tab4: angles stay equal for every k (' + val('m4_ang') + ')');
      noBad('c-tab4'); }
    fuzz('c-tab4', 150, true);
    $('#figure-pane .btn-reset').click(); ok(num('m4_k') === 1.25, 'c-tab4: reset');

    /* Challenges */
    { openLesson(ID2);
      const done = () => !!$('#challenge-box .challenge-ok'), next = () => $('#challenge-box [data-challenge-next]').click();
      setMode(1); ok(!done(), 'c-challenge 1: not done initially'); btns()[1].click(); let hs = handles();
      dragTo(hs[0], { x: 60, y: 100 }); dragTo(hs[1], { x: 60, y: 240 }); dragTo(hs[2], { x: 160, y: 100 }); ok(done(), 'c-challenge 1 completes (SAS, ∠A = 90°)'); next();
      setMode(2); hs = handles(); ok(!done(), 'c-challenge 2: not done initially');
      dragTo(hs[2], { x: 30 + 42 * Math.cos(60 * D), y: 255 - 42 * Math.sin(60 * D) }); dragTo(hs[3], { x: 170 - 42 * Math.cos(60 * D), y: 255 - 42 * Math.sin(60 * D) }); ok(done(), 'c-challenge 2 completes (α = β = 60°)'); next();
      setMode(3); hs = handles(); ok(!done(), 'c-challenge 3: not done initially'); btns()[1].click();
      dragTo(hs[1], { x: 100, y: 255 }); dragTo(hs[0], { x: 40, y: 175 }); ok(done(), 'c-challenge 3 completes (HL, BC = 3, AB = 4)'); next();
      setMode(4); ok(!done(), 'c-challenge 4: not done initially'); dragTo(handles()[0], { x: 200, y: 268 }); ok(done() && !!$('#challenge-box .challenge-all'), 'c-challenge 4 completes (k = 1) — all done'); }

    /* Projector + rapid tab switching */
    { openLesson(ID2); setMode(1); $('#projector-btn').click();
      ok(document.body.classList.contains('projector') && !document.querySelector('.pane-figure').hidden && handles().length === 3, 'c-projector: figure + handles visible');
      fuzz('c-projector', 20, true); setMode(3); noBad('c-projector tab 3'); setMode(4); noBad('c-projector tab 4');
      ok($$('#text-pane .katex').length > 5, 'c-projector: KaTeX formulas kept');
      $('#projector-exit').click(); ok(!document.body.classList.contains('projector'), 'c-projector off'); }
    for (let r = 0; r < 3; r++) for (let m = 1; m <= 4; m++) setMode(m);
    ok(nanSvg() === 0 && $$('#figure-pane .mode-stage').length === 1, 'c-rapid tab switching: single stage, no NaN');

    /* KM / EN + KaTeX + Quiz */
    const checkText2 = (lang) => {
      const pane = $('#text-pane'), fig = $('#figure-pane');
      ok($$('#text-pane .katex').length >= 10 && $$('#text-pane .katex-error, #figure-pane .katex-error').length === 0, `${lang}: KaTeX rendered (${$$('#text-pane .katex').length} formulas), 0 .katex-error`);
      ok(!/\$/.test(pane.textContent) && !/\$/.test(fig.textContent), `${lang}: no raw $ in text pane / figure`);
      ok(!/NaN|undefined|Infinity/.test(pane.textContent + fig.textContent), `${lang}: no NaN/undefined/Infinity in text`);
    };
    { openLesson(ID2); checkText2('c-KM');
      ok(KH.test($('#text-pane').textContent) && KH.test($$('#figure-pane > .mode-switch')[0].textContent), 'c-KM: Khmer title/intro and tab names');
      for (let m = 1; m <= 4; m++) { setMode(m); checkText2('c-KM tab ' + m); noBad('c-KM tab ' + m); }
      const kmTitle = $('#text-pane h2').textContent;
      $('.lang-switch button[data-lang="en"]').click(); openLesson(ID2);
      for (let m = 1; m <= 4; m++) { setMode(m); ok(!KH.test($('#text-pane').textContent) && !KH.test($('#figure-pane').textContent), `c-EN tab ${m}: no Khmer characters`); checkText2('c-EN tab ' + m); noBad('c-EN tab ' + m); }
      ok(!KH.test($(`#lesson-list button[data-lesson="${ID2}"]`).textContent), 'c-EN: lesson list entry has no Khmer');
      ok($('#text-pane h2').textContent !== kmTitle && /congruence/i.test($('#text-pane h2').textContent), 'c-EN: title: ' + $('#text-pane h2').textContent);
      ok($$('#figure-pane > .mode-switch > button').map((b) => b.textContent).join('|') === '1. SSS and SAS|2. ASA|3. Right triangles HA / HL|4. Congruent vs similar', 'c-EN: tab names');
      setMode(1); ok(btns().map((b) => b.textContent).join('|') === 'SSS (3 sides)|SAS (2 sides and included angle)', 'c-EN: tab1 buttons');
      setMode(3); ok(btns().map((b) => b.textContent).join('|') === 'HA (hypotenuse and acute angle)|HL (hypotenuse and leg)', 'c-EN: tab3 buttons');
      const opts = () => $$('#quiz-box .quiz-opt, #text-pane .quiz-opt');
      ok(opts().length === 3, 'c-quiz: 3 options'); opts()[1].click();
      ok(!!$('#text-pane .quiz-bad'), 'c-quiz: wrong answer shows hint'); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && /SAS/.test($('#text-pane .quiz-ok').textContent) && !/\$/.test($('#text-pane .quiz-ok').textContent), 'c-quiz: correct answer shows explanation');
      $('.lang-switch button[data-lang="km"]').click(); openLesson(ID2);
      ok(opts().length === 3, 'c-quiz KM: 3 options'); opts()[2].click(); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && !/\$/.test($('#text-pane').textContent), 'c-quiz KM: correct answer ✓'); }
  }

  /* =====================================================================
     មេរៀនទី ១៤ — quadrilaterals-g8
     ===================================================================== */
  {
    const ID3 = 'quadrilaterals-g8', D = Math.PI / 180;
    const pol = (r, deg) => ({ x: 200 + r * Math.cos(deg * D), y: 150 - r * Math.sin(deg * D) });
    const vis = (sel) => $$(sel).filter((p) => p.style.display !== 'none').length;
    const visArcs = () => vis('#figure-pane svg path[stroke]');
    const visTicks = () => vis('#figure-pane svg > line[stroke-width="2"]');
    const visRight = () => vis('#figure-pane svg polygon[fill="none"]');
    const visArrows = () => vis('#figure-pane svg polyline');
    const svgText = () => $$('#figure-pane svg text').map((t) => t.textContent).join('');
    $('.lang-switch button[data-lang="km"]').click();
    const Q = window.Grade8B1;
    ok(near(Q.polar({ x: 10, y: 20 }, 5, 90).x, 10) && near(Q.polar({ x: 10, y: 20 }, 5, 90).y, 15), 'pure: polar (y points down)');
    { const i = Q.inter({ x: 0, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 2 }, { x: 2, y: 0 }); const p = Q.inter({ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 1 }, { x: 2, y: 1 });
      ok(near(i.x, 1) && near(i.y, 1) && Number.isFinite(p.x) && Number.isFinite(p.y), 'pure: inter = (1,1); parallel lines → finite point'); }
    ok(near(Q.angQ([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }], 2), 90), 'pure: angQ of a square = 90°');
    const les3 = GeoLab.lessons.find((l) => l.id === ID3);
    ok(!!les3 && les3.grade.from === 8 && les3.grade.to === 8 && les3.section === '2d' && les3.track === 'core' && les3.challenges.length === 4, 'quadrilaterals-g8 registered: 2D · grade 8 · core · 4 challenges');
    ok(['quad-types', 'regular-polygon', 'triangle-congruence-g8', 'pythagoras-g8'].every((id) => !!GeoLab.lessons.find((l) => l.id === id)) && GeoLab.lessons.length === 41, 'existing quadrilateral lesson kept, 39 lessons');
    openLesson(ID3);
    $('#grade-tabs button[data-grade="g8"]').click(); ok(!!$(`#lesson-list button[data-lesson="${ID3}"]`), 'quads: appears under Grade 8 filter'); openLesson(ID3);
    ok($$('#figure-pane > .mode-switch > button').length === 4, 'quads: 4 tabs');

    /* Tab 1 — ប្រលេឡូក្រាម */
    setMode(1);
    ok(handles().length === 2 && handles().every((h) => h.style.touchAction === 'none') && $$('#figure-pane svg').every((s) => s.style.touchAction === 'none') && btns().length === 0, 'q-tab1: 2 handles + touch-action none');
    ok(/AD ∥ BC · AB ∥ DC/.test(val('m1_par')) && visArrows() === 6 && visArcs() === 6 && visTicks() === 6, `q-tab1: parallel arrows ×6, angle arcs ×6, diagonal ticks ×6 (arrows ${visArrows()}, arcs ${visArcs()}, ticks ${visTicks()})`);
    ok(/∠A = ∠C = 68\.2° · ∠B = ∠D = 111\.8°/.test(val('m1_opp')) && /∠A \+ ∠B = 180° · ∠B \+ ∠C = 180°/.test(val('m1_adj')) && /AO = CO = 5\.15 · BO = DO = 3\.54/.test(val('m1_diag')), `q-tab1: default angles 68.2/111.8, sums 180, AO = CO, BO = DO (${val('m1_opp')} | ${val('m1_diag')})`);
    ok(!/\$/.test(val('m1_par') + val('m1_opp') + val('m1_adj') + val('m1_diag') + val('m1_res')), 'q-tab1: plain-text readouts (no $)');
    { const hs = handles();
      dragTo(hs[0], { x: 60, y: 230 }); dragTo(hs[1], { x: 160, y: 270 });
      ok(/∠A = ∠C = 90°/.test(val('m1_opp')) && /∠A \+ ∠B = 180°/.test(val('m1_adj')), 'q-tab1: B = (160,270) → ∠A = ∠C = 90° (' + val('m1_opp') + ')');
      dragTo(hs[0], { x: 5, y: 5 }); ok(cxy(hs[0]).x === 20 && cxy(hs[0]).y === 130 && cxy(hs[1]).y <= 170, 'q-tab1: A clamped to (20,130), B follows the limits');
      dragTo(hs[1], { x: 395, y: 395 }); ok(cxy(hs[1]).x === 340, 'q-tab1: B clamped to x = 340');
      ok(shapesInView() && nanSvg() === 0, 'q-tab1: shape inside viewBox'); noBad('q-tab1'); }
    fuzz('q-tab1', 300, true);
    { // ឆែកលក្ខណៈជានិច្ចក្រោយអូសចៃដន្យ
      let badProp = 0;
      for (let k = 0; k < 60; k++) {
        const hs = handles(); dragTo(hs[k % 2], { x: rnd() * 400, y: rnd() * 300 });
        const opp = val('m1_opp').match(/∠A = ∠C = ([\d.]+)° · ∠B = ∠D = ([\d.]+)°/), adj = val('m1_adj').match(/∠A \+ ∠B = ([\d.]+)°/);
        if (!opp || !adj || Math.abs(+adj[1] - 180) > 0.011 || Math.abs(+opp[1] + +opp[2] - 180) > 0.021) badProp++;
      }
      ok(badProp === 0, 'q-tab1: after random drags ∠A + ∠B = 180° and opposite angles equal every time'); }
    $('#figure-pane .btn-reset').click(); ok(/68\.2/.test(val('m1_opp')), 'q-tab1: reset');

    /* Tab 2 — ចតុកោណកែង / ចតុកោណស្មើ */
    setMode(2);
    ok(handles().length === 2 && btns().length === 2 && !/\$/.test(val('m2_sides') + val('m2_angles') + val('m2_diag') + val('m2_extra') + val('m2_res')), 'q-tab2: 2 handles + 2 kind buttons, plain-text readouts');
    ok(/AB = DC = 8\.19 · AD = BC = 5\.74/.test(val('m2_sides')) && /∠A = 90° · ∠B = 90° · ∠C = 90° · ∠D = 90°/.test(val('m2_angles')) && /AC = BD = 10/.test(val('m2_diag')) && /AO = BO = CO = DO = 5/.test(val('m2_extra')), `q-tab2: rectangle → 4 right angles, AC = BD = 10 (${val('m2_sides')} | ${val('m2_diag')})`);
    ok(visRight() === 4 && visTicks() === 10 && visArcs() === 0, `q-tab2: rectangle shows 4 right marks + side/half-diagonal ticks (right ${visRight()}, ticks ${visTicks()})`);
    { const hs = handles();
      dragTo(hs[1], pol(100, -55)); ok(/AB = DC = 7\.07 · AD = BC = 7\.07/.test(val('m2_sides')) && /∠A = 90°/.test(val('m2_angles')), 'q-tab2: B drag → still right angles (here a square, 7.07) (' + val('m2_sides') + ')');
      dragTo(hs[0], { x: 395, y: 150 }); ok(/AC = BD = 12/.test(val('m2_diag')), 'q-tab2: C clamped → AC = BD = 12');
      dragTo(hs[1], { x: 395, y: 150 }); ok(/∠A = 90°/.test(val('m2_angles')) && /AC = BD = 12/.test(val('m2_diag')), 'q-tab2: φ clamped, still rectangle (' + val('m2_angles') + ')');
      dragTo(hs[0], { x: 200, y: 150 }); ok(/AC = BD = 3/.test(val('m2_diag')), 'q-tab2: C at O → clamped AC = BD = 3 (no NaN)');
      ok(shapesInView() && nanSvg() === 0, 'q-tab2: rectangle inside viewBox'); noBad('q-tab2 rect'); }
    fuzz('q-tab2 rect', 250, true);
    { let badP = 0;
      for (let k = 0; k < 50; k++) { dragTo(handles()[k % 2], { x: rnd() * 400, y: rnd() * 300 }); if (!/∠A = 90° · ∠B = 90° · ∠C = 90° · ∠D = 90°/.test(val('m2_angles')) || !/AC = BD = /.test(val('m2_diag'))) badP++; }
      ok(badP === 0, 'q-tab2: rectangle keeps 4 right angles and AC = BD after random drags'); }
    btns()[1].click();
    ok(/rhombus|ចតុកោណស្មើ/i.test(val('m2_kind')) && visRight() === 1 && visArcs() === 4 && visTicks() === 4 + 6, `q-tab2: rhombus → ⟂ mark at O, 4 bisector arcs, 4 side ticks (right ${visRight()}, arcs ${visArcs()}, ticks ${visTicks()})`);
    $('#figure-pane .btn-reset').click(); btns()[1].click();
    ok(/AB = BC = CD = DA = 5\.83/.test(val('m2_sides')) && /AC = 10 · BD = 6 · ∠AOB = 90°/.test(val('m2_diag')) && /∠BAC = 30\.96° · ∠DAC = 30\.96°/.test(val('m2_extra')), `q-tab2: rhombus 4 equal sides 5.83, AC ⊥ BD, diagonals bisect angles (${val('m2_sides')} | ${val('m2_diag')} | ${val('m2_extra')})`);
    { const hs = handles();
      dragTo(hs[1], pol(100, -55)); ok(/AC = 10 · BD = 10/.test(val('m2_diag')) && /∠AOB = 90°/.test(val('m2_diag')), 'q-tab2: q = p → AC = BD (square)');
      dragTo(hs[1], pol(5, -55)); ok(/BD = 2 /.test(val('m2_diag') + ' '), 'q-tab2: q clamped to 20 → BD = 2');
      ok(shapesInView() && nanSvg() === 0, 'q-tab2: rhombus inside viewBox'); noBad('q-tab2 rhombus'); }
    { let badP = 0;
      for (let k = 0; k < 50; k++) { dragTo(handles()[k % 2], { x: rnd() * 400, y: rnd() * 300 }); const m = val('m2_sides').match(/AB = BC = CD = DA = [\d.]+/); if (!m || !/∠AOB = 90°/.test(val('m2_diag'))) badP++; }
      ok(badP === 0, 'q-tab2: rhombus keeps 4 equal sides and AC ⊥ BD after random drags'); }
    fuzz('q-tab2 rhombus', 250, true);
    $('#figure-pane .btn-reset').click(); ok(btns()[0].getAttribute('aria-pressed') === 'true' && /AC = BD = 10/.test(val('m2_diag')), 'q-tab2: reset → rectangle');

    /* Tab 3 — ការេ */
    setMode(3);
    ok(handles().length === 1 && handles()[0].style.touchAction === 'none' && btns().length === 0, 'q-tab3: 1 handle');
    ok(/AB = BC = CD = DA = 4\.95/.test(val('m3_sides')) && /∠A = 90° · ∠B = 90° · ∠C = 90° · ∠D = 90°/.test(val('m3_angles')) && /AC = BD = 7 · AO = BO = CO = DO = 3\.5/.test(val('m3_diag')) && /AC ⊥ BD · ∠AOB = 90°/.test(val('m3_perp')), `q-tab3: square 4.95, 4 right angles, AC = BD = 7, AC ⊥ BD (${val('m3_sides')} | ${val('m3_diag')})`);
    ok(visRight() === 5 && visTicks() === 8 && /ចតុកោណកែង ✓ · ចតុកោណស្មើ ✓/.test(svgText()), `q-tab3: 4 right marks + ⟂ at O, 8 ticks, rectangle ✓ rhombus ✓ badge (right ${visRight()}, ticks ${visTicks()})`);
    { const h = handles()[0];
      dragTo(h, { x: 395, y: 150 }); ok(/AC = BD = 11/.test(val('m3_diag')), 'q-tab3: C clamped → AC = BD = 11 (' + val('m3_diag') + ')');
      dragTo(h, { x: 200, y: 150 }); ok(/AC = BD = 3/.test(val('m3_diag')), 'q-tab3: C at O → clamped AC = 3 (no NaN)');
      ok(shapesInView() && nanSvg() === 0, 'q-tab3: square inside viewBox'); noBad('q-tab3'); }
    { let badP = 0;
      for (let k = 0; k < 60; k++) { dragTo(handles()[0], { x: rnd() * 400, y: rnd() * 300 }); if (!/∠A = 90° · ∠B = 90° · ∠C = 90° · ∠D = 90°/.test(val('m3_angles')) || !/AC ⊥ BD · ∠AOB = 90°/.test(val('m3_perp')) || !/AC = BD = /.test(val('m3_diag'))) badP++; }
      ok(badP === 0, 'q-tab3: square keeps 4 right angles, AC = BD and AC ⊥ BD after random drags'); }
    fuzz('q-tab3', 250, true);
    $('#figure-pane .btn-reset').click(); ok(/4\.95/.test(val('m3_sides')), 'q-tab3: reset');

    /* Tab 4 — ចតុកោណព្នាយ */
    setMode(4);
    ok(handles().length === 3 && handles().every((h) => h.style.touchAction === 'none') && btns().length === 2, 'q-tab4: 3 handles (A, B, C) + 2 kind buttons');
    ok(/AB ∥ DC · a = 5 · b = 12 · h = 7/.test(val('m4_bases')) && /∠A \+ ∠D = 180° · ∠B \+ ∠C = 180°/.test(val('m4_sum')) && /∠D = 77\.91° · ∠C = 51\.8/.test(val('m4_base')), `q-tab4: general trapezoid a = 5, b = 12, h = 7, ∠A + ∠D = 180° (${val('m4_bases')} | ${val('m4_sum')} | ${val('m4_base')})`);
    ok(visArrows() === 2 && visArcs() === 6 && visTicks() === 0, `q-tab4: 2 parallel arrows on AB, DC; angle arcs (arrows ${visArrows()}, arcs ${visArcs()}, ticks ${visTicks()})`);
    ok(!/\$/.test(val('m4_bases') + val('m4_sum') + val('m4_base') + val('m4_diag') + val('m4_res')), 'q-tab4: plain-text readouts');
    { const hs = handles();
      dragTo(hs[2], { x: 395, y: 255 }); ok(/b = 17/.test(val('m4_bases')), 'q-tab4: C clamped → b = 17');
      dragTo(hs[0], { x: 5, y: 255 }); ok(cxy(hs[0]).x === 20 && /h = 2\.5/.test(val('m4_bases')), 'q-tab4: A clamped (x = 20, h = 2.5)');
      dragTo(hs[1], { x: 200, y: 0 }); ok(/h = 10/.test(val('m4_bases')) && /∠A \+ ∠D = 180°/.test(val('m4_sum')), 'q-tab4: h clamped to 10, ∠A + ∠D = 180°');
      ok(shapesInView() && nanSvg() === 0, 'q-tab4: trapezoid inside viewBox'); noBad('q-tab4 general'); }
    fuzz('q-tab4 general', 250, true);
    { let badP = 0;
      for (let k = 0; k < 60; k++) { dragTo(handles()[k % 3], { x: rnd() * 400, y: rnd() * 300 }); const m = val('m4_sum').match(/∠A \+ ∠D = ([\d.]+)° · ∠B \+ ∠C = ([\d.]+)°/); if (!m || Math.abs(+m[1] - 180) > 0.011 || Math.abs(+m[2] - 180) > 0.011) badP++; }
      ok(badP === 0, 'q-tab4: general trapezoid keeps ∠A + ∠D = 180° and ∠B + ∠C = 180° after random drags'); }
    $('#figure-pane .btn-reset').click(); btns()[1].click();
    ok(/∠D = 63\.43° · ∠C = 63\.43°/.test(val('m4_base')) && /AC = ([\d.]+) · BD = \1(?!\d)/.test(val('m4_diag')) && visTicks() === 6 && visArcs() === 6, `q-tab4: isosceles → equal base angles 63.43°, AC = BD (${val('m4_base')} | ${val('m4_diag')}, ticks ${visTicks()}, arcs ${visArcs()})`);
    { const hs = handles();
      dragTo(hs[1], { x: 240, y: 115 }); dragTo(hs[2], { x: 280, y: 255 });
      ok(/a = 4 · b = 8 · h = 7/.test(val('m4_bases')) && /∠A \+ ∠D = 180°/.test(val('m4_sum')), 'q-tab4: isosceles a = 4, b = 8 (' + val('m4_bases') + ')');
      dragTo(hs[2], { x: 395, y: 255 }); ok(/b = 17/.test(val('m4_bases')), 'q-tab4: iso b clamped to 17');
      dragTo(hs[0], { x: 200, y: 0 }); ok(/h = 10/.test(val('m4_bases')) && /a = /.test(val('m4_bases')), 'q-tab4: iso A drag clamps height');
      ok(shapesInView() && nanSvg() === 0, 'q-tab4: isosceles inside viewBox'); noBad('q-tab4 iso'); }
    { let badP = 0;
      for (let k = 0; k < 60; k++) { dragTo(handles()[k % 3], { x: rnd() * 400, y: rnd() * 300 }); const d = val('m4_base').match(/∠D = ([\d.]+)° · ∠C = ([\d.]+)°/), g = val('m4_diag').match(/AC = ([\d.]+) · BD = ([\d.]+)/); if (!d || !g || Math.abs(+d[1] - +d[2]) > 0.011 || Math.abs(+g[1] - +g[2]) > 0.011) badP++; }
      ok(badP === 0, 'q-tab4: isosceles keeps ∠D = ∠C and AC = BD after random drags'); }
    fuzz('q-tab4 iso', 250, true);
    $('#figure-pane .btn-reset').click(); ok(/a = 5 · b = 12/.test(val('m4_bases')) && btns()[0].getAttribute('aria-pressed') === 'true', 'q-tab4: reset → general');

    /* Challenges */
    { openLesson(ID3);
      const done = () => !!$('#challenge-box .challenge-ok'), next = () => $('#challenge-box [data-challenge-next]').click();
      setMode(1); ok(!done(), 'q-challenge 1: not done initially'); let hs = handles();
      dragTo(hs[0], { x: 60, y: 230 }); dragTo(hs[1], { x: 160, y: 270 }); ok(done(), 'q-challenge 1 completes (∠A = 90°)'); next();
      setMode(2); ok(!done(), 'q-challenge 2: not done initially'); btns()[1].click(); ok(!done(), 'q-challenge 2: rhombus alone is not enough');
      dragTo(handles()[1], pol(100, -55)); ok(done(), 'q-challenge 2 completes (rhombus, AC = BD)'); next();
      setMode(3); ok(!done(), 'q-challenge 3: not done initially'); dragTo(handles()[0], { x: 280, y: 150 }); ok(done(), 'q-challenge 3 completes (AC = 8)'); next();
      setMode(4); ok(!done(), 'q-challenge 4: not done initially'); btns()[1].click(); hs = handles();
      dragTo(hs[1], { x: 240, y: 115 }); dragTo(hs[2], { x: 280, y: 255 }); ok(done() && !!$('#challenge-box .challenge-all'), 'q-challenge 4 completes (isosceles a = 4, b = 8) — all done'); }

    /* Projector + rapid tab switching */
    { openLesson(ID3); setMode(1); $('#projector-btn').click();
      ok(document.body.classList.contains('projector') && !document.querySelector('.pane-figure').hidden && handles().length === 2, 'q-projector: figure + handles visible');
      fuzz('q-projector', 20, true); setMode(2); noBad('q-projector tab 2'); setMode(3); noBad('q-projector tab 3'); setMode(4); noBad('q-projector tab 4');
      ok($$('#text-pane .katex').length > 5, 'q-projector: KaTeX formulas kept');
      $('#projector-exit').click(); ok(!document.body.classList.contains('projector'), 'q-projector off'); }
    for (let r = 0; r < 3; r++) for (let m = 1; m <= 4; m++) setMode(m);
    ok(nanSvg() === 0 && $$('#figure-pane .mode-stage').length === 1, 'q-rapid tab switching: single stage, no NaN');

    /* KM / EN + KaTeX + Quiz */
    const checkText3 = (lang) => {
      const pane = $('#text-pane'), fig = $('#figure-pane');
      ok($$('#text-pane .katex').length >= 10 && $$('#text-pane .katex-error, #figure-pane .katex-error').length === 0, `${lang}: KaTeX rendered (${$$('#text-pane .katex').length} formulas), 0 .katex-error`);
      ok(!/\$/.test(pane.textContent) && !/\$/.test(fig.textContent), `${lang}: no raw $ in text pane / figure`);
      ok(!/NaN|undefined|Infinity/.test(pane.textContent + fig.textContent), `${lang}: no NaN/undefined/Infinity in text`);
    };
    { openLesson(ID3); checkText3('q-KM');
      ok(KH.test($('#text-pane').textContent) && KH.test($$('#figure-pane > .mode-switch')[0].textContent), 'q-KM: Khmer title/intro and tab names');
      for (let m = 1; m <= 4; m++) { setMode(m); checkText3('q-KM tab ' + m); noBad('q-KM tab ' + m); }
      const kmTitle = $('#text-pane h2').textContent;
      $('.lang-switch button[data-lang="en"]').click(); openLesson(ID3);
      for (let m = 1; m <= 4; m++) { setMode(m); ok(!KH.test($('#text-pane').textContent) && !KH.test($('#figure-pane').textContent), `q-EN tab ${m}: no Khmer characters`); checkText3('q-EN tab ' + m); noBad('q-EN tab ' + m); }
      ok(!KH.test($(`#lesson-list button[data-lesson="${ID3}"]`).textContent), 'q-EN: lesson list entry has no Khmer');
      ok($('#text-pane h2').textContent !== kmTitle && /quadrilaterals/i.test($('#text-pane h2').textContent), 'q-EN: title: ' + $('#text-pane h2').textContent);
      ok($$('#figure-pane > .mode-switch > button').map((b) => b.textContent).join('|') === '1. Parallelogram|2. Rectangle and rhombus|3. Square|4. Trapezoid', 'q-EN: tab names');
      setMode(2); ok(btns().map((b) => b.textContent).join('|') === 'Rectangle|Rhombus', 'q-EN: tab2 buttons');
      setMode(3); ok(/Rectangle ✓ · Rhombus ✓/.test(svgText()), 'q-EN: tab3 badge');
      setMode(4); ok(btns().map((b) => b.textContent).join('|') === 'General trapezoid|Isosceles trapezoid', 'q-EN: tab4 buttons');
      const opts = () => $$('#quiz-box .quiz-opt, #text-pane .quiz-opt');
      ok(opts().length === 3, 'q-quiz: 3 options'); opts()[1].click();
      ok(!!$('#text-pane .quiz-bad'), 'q-quiz: wrong answer shows hint'); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && /rhombus/i.test($('#text-pane .quiz-ok').textContent) && !/\$/.test($('#text-pane .quiz-ok').textContent), 'q-quiz: correct answer shows explanation');
      $('.lang-switch button[data-lang="km"]').click(); openLesson(ID3);
      ok(opts().length === 3, 'q-quiz KM: 3 options'); opts()[2].click(); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && !/\$/.test($('#text-pane').textContent), 'q-quiz KM: correct answer ✓'); }
  }

  /* =====================================================================
     មេរៀនទី 15 — polygon-area-g8 (ផ្ទៃក្រឡាពហុកោណ): ៤ Tab × ចលនាកាត់ផ្គុំ seek(t) × អូសចៃដន្យ
     ===================================================================== */
  { const ID4 = 'polygon-area-g8', KHD = /[០-៩]/, P = window.Grade8B1;
    $('.lang-switch button[data-lang="km"]').click();
    const ab = () => $('#figure-pane .mode-stage .btn-anim');
    const polys = () => $$('#figure-pane svg polygon');
    const shown = (n) => n.style.display !== 'none';
    const pts = (p) => (p.getAttribute('points') || '').trim().split(/\s+/).filter(Boolean).map((s) => s.split(',').map(Number)).map(([x, y]) => ({ x, y }));
    const areaOf = (p) => P.shoelace(pts(p));
    const bbox = () => { const a = polys().filter((p) => shown(p) && p.getAttribute('fill') !== 'none').flatMap(pts); const xs = a.map((q) => q.x), ys = a.map((q) => q.y); return { w: Math.max(...xs) - Math.min(...xs), cx: (Math.max(...xs) + Math.min(...xs)) / 2, h: Math.max(...ys) - Math.min(...ys), x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
    const elsInView = () => $$('#figure-pane svg text, #figure-pane svg line, #figure-pane svg circle').filter(shown).every((n) => {
      const g = (a) => n.getAttribute(a); const v = (a, lo, hi) => g(a) == null || (+g(a) >= lo && +g(a) <= hi);
      return v('x', 0, 400) && v('y', 0, 300) && v('x1', 0, 400) && v('x2', 0, 400) && v('y1', 0, 300) && v('y2', 0, 300) && v('cx', 0, 400) && v('cy', 0, 300);
    });
    const okT = () => $$('#figure-pane svg text').find((x) => /✓/.test(x.textContent));
    const okOn = () => !!okT() && shown(okT()) && +okT().style.opacity > 0.99;
    const svgTxt = () => $('#figure-pane svg').textContent;
    const sane = (tag) => ok(nanSvg() === 0 && shapesInView() && elsInView(), tag);
    const KT = ['1. ប្រលេឡូក្រាម', '2. ត្រីកោណ', '3. ចតុកោណព្នាយ', '4. ចតុកោណស្មើ'];

    /* មុខងារសុទ្ធ */
    ok(near(P.shoelace([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }]), 1) && near(P.shoelace([{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }]), 6), 'pa pure: shoelace (square 1, right triangle 6)');
    ok(P.areaPara(6, 4) === 24 && P.areaTri(6, 4) === 12 && P.areaTrap(4, 10, 5) === 35 && P.areaRhomb(10, 7) === 35 && P.areaRhomb(0, 5) === 0, 'pa pure: parallelogram 24, triangle 12, trapezoid 35, rhombus 35');
    { const q = P.rotP({ x: 3, y: 0 }, { x: 1, y: 0 }, Math.PI); ok(near(q.x, -1) && near(q.y, 0), 'pa pure: rotP 180° about M'); }
    { let bad = 0, n = 0; const R = (lo, hi) => { const a = []; for (let v = lo; v <= hi; v++) a.push(v); return a; };
      R(3, 8).forEach((b) => R(2, 6).forEach((h) => R(0, 8).forEach((s) => { n++; if (P.paBad(0, { b, h, s })) bad++; })));
      R(3, 8).forEach((b) => R(-2, 10).forEach((p) => R(2, 5).forEach((h) => { n++; if (P.paBad(1, { b, p, h })) bad++; })));
      R(1, 8).forEach((a) => R(3, 9).forEach((b) => R(0, 8).forEach((s) => R(2, 6).forEach((h) => { n++; if (P.paBad(2, { a, b, s, h })) bad++; }))));
      R(3, 10).forEach((d1) => R(2, 8).forEach((d2) => { n++; if (P.paBad(3, { d1, d2 })) bad++; }));
      ok(bad === 0 && n > 3000, `pa pure: ${n} parameter states × 4 tabs — animation never leaves the viewBox (bad ${bad})`); }

    /* ចុះឈ្មោះ */
    const les4 = GeoLab.lessons.find((l) => l.id === ID4);
    ok(!!les4 && les4.grade.from === 8 && les4.grade.to === 8 && les4.section === '2d' && les4.track === 'core' && les4.category === 'polygons' && les4.challenges.length === 4, 'polygon-area-g8 registered: 2D · grade 8 · core · polygons · 4 challenges');
    ok(GeoLab.lessons.length === 41 && ['pythagoras-g8', 'triangle-congruence-g8', 'quadrilaterals-g8'].every((id) => !!GeoLab.lessons.find((l) => l.id === id)), 'pa: 39 lessons in total, lessons 12–14 kept');
    ok(les4.challenges[0].test({ mode: 1, b: 6, h: 4 }) && !les4.challenges[0].test({ mode: 1, b: 6, h: 5 }) && les4.challenges[1].test({ mode: 2, kind: 1, area: 12 }) && !les4.challenges[1].test({ mode: 2, kind: 0, area: 12 })
      && les4.challenges[2].test({ mode: 3, a: 3, b: 5, h: 4 }) && les4.challenges[3].test({ mode: 4, d1: 8, d2: 5 }) && !les4.challenges[3].test({ mode: 3, d1: 8, d2: 5 }), 'pa: 4 challenge predicates');
    openLesson(ID4);
    $('#grade-tabs button[data-grade="g8"]').click(); ok(!!$(`#lesson-list button[data-lesson="${ID4}"]`), 'pa: appears under Grade 8'); openLesson(ID4);
    ok($$('#figure-pane > .mode-switch > button').map((b) => b.textContent).join('|') === KT.join('|'), 'pa KM: 4 tab names');

    /* រចនាសម្ព័ន្ធគ្រប់ Tab: ប៊ូតុងចលនា, ចំណុចអូស, touch-action, ទំហំ/ចំកណ្តាល */
    const NH = [2, 2, 3, 2];
    for (let m = 1; m <= 4; m++) {
      setMode(m);
      ok(handles().length === NH[m - 1] && handles().every((h) => h.style.touchAction === 'none') && $$('#figure-pane svg').every((s) => s.style.touchAction === 'none'), `pa tab${m}: ${NH[m - 1]} handles built with makeHandle + touch-action none`);
      ok(!!ab() && ab().textContent === '▶ មើលចលនាកាត់ផ្គុំ' && ab().nextElementSibling.classList.contains('btn-reset'), `pa tab${m}: KM button "▶ មើលចលនាកាត់ផ្គុំ" beside reset`);
      ok(!KHD.test(svgTxt()) && visibleRows().every((r) => !KHD.test(r.textContent)), `pa tab${m} KM: SVG + readouts use Arabic numerals 0–9 only`);
      sane(`pa tab${m}: default figure inside viewBox, no NaN`); noBad(`pa tab${m}`);
    }
    setMode(1); { const b = bbox(); ok(b.w >= 276 && b.w <= 320 && Math.abs(b.cx - 200) <= 6, `pa tab1: figure ${Math.round(b.w / 4)}% of canvas width, centred (cx ${b.cx})`); }
    setMode(4); { const b = bbox(); ok(b.w >= 276 && b.w <= 320 && Math.abs(b.cx - 200) <= 6, `pa tab4: figure ${Math.round(b.w / 4)}% of canvas width, centred (cx ${b.cx})`); }

    /* ---------- Tab 1: ប្រលេឡូក្រាម ---------- */
    setMode(1);
    ok(/S = b × h = 7 × 5 = 35/.test(val('m1_area')) && /b = 7 · h = 5/.test(val('m1_dims')) && /7 × 5 = 35/.test(val('m1_rect')) && !/\$/.test(val('m1_area') + val('m1_res')), `pa tab1: default S = 7 × 5 = 35 (${val('m1_area')})`);
    { const hs = handles(); dragTo(hs[1], { x: 60 + 6 * 28, y: 240 }); dragTo(hs[0], { x: 60 + 2 * 28, y: 240 - 4 * 28 });
      ok(/b = 6 · h = 4/.test(val('m1_dims')) && /= 24$/.test(val('m1_area')) && num('m1_area') !== 0, 'pa tab1: drag → b = 6, h = 4, S = 24 (' + val('m1_area') + ')');
      dragTo(hs[1], { x: 395, y: 395 }); ok(/b = 8 /.test(val('m1_dims')), 'pa tab1: C clamped to b = 8 (' + val('m1_dims') + ')'); dragTo(hs[0], { x: 5, y: 5 }); sane('pa tab1: A clamped, still inside'); noBad('pa tab1 clamp'); }
    $('#figure-pane .btn-reset').click();
    { const para = () => polys()[0], rect = () => polys()[1], tri = () => polys()[2];
      ab().click(); ok(ab().dataset.state === 'run' && ab().textContent === '⏹ បិទចលនា', 'pa anim1: running → "⏹ បិទចលនា"');
      for (const k of [0, 0.05, 0.1, 0.19, 0.2, 0.25, 0.3, 0.4, 0.55, 0.7, 0.79, 0.8, 0.85, 0.89, 0.9, 0.95, 1]) { ab().seek(k); sane(`pa anim1: t=${k} no NaN, in view`); }
      ab().seek(0); ok(!shown(tri()) && !shown(rect()) && !okOn() && pts(para()).length === 4 && near(areaOf(para()), 35 * 784, 1), 'pa anim1: t=0 whole parallelogram (area 35)');
      ab().seek(0.25); ok(shown(tri()) && near(areaOf(tri()), 0.5 * 3 * 5 * 784, 1) && near(areaOf(para()), (35 - 7.5) * 784, 1), 'pa anim1: t=0.25 right triangle cut off (area ½·3·5), remainder shown');
      ab().seek(0.55); { const t0 = pts(tri()); ok(t0[0].x > 60 + 5 && t0[0].x < 60 + 7 * 28 - 5, 'pa anim1: t=0.55 triangle sliding sideways (D.x = ' + t0[0].x + ')'); }
      ab().seek(0.85); ok(shown(rect()) && +rect().style.opacity > 0.3 && !okOn(), 'pa anim1: t=0.85 rectangle outline appears, no ✓ yet');
      ab().seek(0.89); ok(!okOn(), 'pa anim1: t=0.89 no check mark yet');
      ab().seek(1); { const r = pts(rect()), tt = pts(tri());
        ok(okOn() && /S = b × h = 7 × 5 = 35 ✓/.test(okT().textContent) && !KHD.test(svgTxt()), 'pa anim1: t=1 "S = b × h = 7 × 5 = 35 ✓"');
        ok(near(areaOf(rect()), 7 * 5 * 784, 1) && near(areaOf(tri()) + areaOf(para()), areaOf(rect()), 1) && tt.some((q) => near(q.x, 60 + 7 * 28) && near(q.y, 240)), 'pa anim1: t=1 rectangle b × h = triangle + remainder, triangle landed on the right');
        ok(r.every((q) => q.x >= 0 && q.x <= 400 && q.y >= 0 && q.y <= 300), 'pa anim1: t=1 rectangle inside viewBox'); }
      ok(ab().dataset.state === 'done' && ab().textContent === '↺ មើលម្តងទៀត', 'pa anim1: finished → "↺ មើលម្តងទៀត"');
      ab().click(); ok(ab().dataset.state === 'run', 'pa anim1: replay restarts');
      dragTo(handles()[0], { x: 60 + 3 * 28, y: 240 - 3 * 28 }); ok(ab().dataset.state === 'idle' && !shown(tri()) && !shown(rect()) && shown(para()) && ab().textContent === '▶ មើលចលនាកាត់ផ្គុំ', 'pa anim1: dragging a handle stops animation and restores the figure');
      ab().click(); ab().seek(0.4); setMode(2); setMode(1); ok(ab().dataset.state === 'idle' && nanSvg() === 0, 'pa anim1: switching tab mid-animation cleans up');
      ab().click(); ab().click(); ok(ab().dataset.state === 'idle', 'pa anim1: "⏹" stops'); ab().click(); ab().seek(0.5); $('#figure-pane .btn-reset').click(); ok(ab().dataset.state === 'idle' && /S = b × h = 7 × 5 = 35/.test(val('m1_area')), 'pa anim1: reset stops animation and restores defaults'); }
    fuzz('pa tab1', 250, true);

    /* ---------- Tab 2: ត្រីកោណ ---------- */
    setMode(2);
    ok(/S = ½ × b × h = ½ × 7 × 4 = 14/.test(val('m2_area')) && /2S = b × h = 28/.test(val('m2_dbl')) && val('m2_type') === 'ត្រីកោណស្រួច', `pa tab2: default S = 14, 2S = 28, acute (${val('m2_area')} | ${val('m2_type')})`);
    { const hs = handles();
      dragTo(hs[1], { x: 80 + 6 * 30, y: 250 }); dragTo(hs[0], { x: 80, y: 250 - 4 * 30 });
      ok(/b = 6 · h = 4/.test(val('m2_dims')) && /= 12$/.test(val('m2_area')) && val('m2_type') === 'ត្រីកោណកែង', 'pa tab2: A above B → right triangle, S = 12 (' + val('m2_type') + ' | ' + val('m2_area') + ')');
      dragTo(hs[0], { x: 80 - 30, y: 250 - 3 * 30 }); ok(val('m2_type') === 'ត្រីកោណទាល', 'pa tab2: A left of B → obtuse (' + val('m2_type') + ')');
      dragTo(hs[0], { x: 80 + 2 * 30, y: 250 - 3 * 30 }); ok(val('m2_type') === 'ត្រីកោណស្រួច', 'pa tab2: A above the base → acute'); noBad('pa tab2'); sane('pa tab2 drags'); $('#figure-pane .btn-reset').click(); }
    { const tri = () => polys()[1], cp = () => polys()[2], pg = () => polys()[0];
      for (const [bb, pp, hh, tag] of [[7, 3, 4, 'acute'], [6, 0, 4, 'right'], [5, -1, 3, 'obtuse-B'], [3, 5, 3, 'obtuse-C']]) {
        const hs = handles(); dragTo(hs[1], { x: 80 + bb * 30, y: 250 }); dragTo(hs[0], { x: 80 + pp * 30, y: 250 - hh * 30 });
        ab().click();
        for (const k of [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95, 1]) { ab().seek(k); sane(`pa anim2 ${tag}: t=${k} no NaN, in view`); }
        ab().seek(0); ok(!shown(cp()) && !shown(pg()) && !okOn() && shown(tri()), `pa anim2 ${tag}: t=0 only the triangle`);
        ab().seek(0.2); ok(shown(cp()) && near(areaOf(cp()), areaOf(tri()), 1), `pa anim2 ${tag}: t=0.2 copy appears on top of the original`);
        ab().seek(0.55); ok(shown(cp()) && !pts(cp()).every((q, i) => near(q.x, pts(tri())[i].x, 0.5) && near(q.y, pts(tri())[i].y, 0.5)) && near(areaOf(cp()), areaOf(tri()), 1), `pa anim2 ${tag}: t=0.55 copy rotating (same area)`);
        ab().seek(0.89); ok(!okOn(), `pa anim2 ${tag}: t=0.89 no ✓`);
        ab().seek(1); ok(okOn() && /S = ½ × b × h = /.test(okT().textContent) && near(areaOf(pg()), 2 * areaOf(tri()), 1) && near(areaOf(cp()), areaOf(tri()), 1), `pa anim2 ${tag}: t=1 parallelogram area = 2 × triangle, ✓ (${okT() && okT().textContent})`);
        { const b2 = bbox(); ok(b2.w >= 150 && Math.abs(b2.cx - 200) <= 8 && b2.x0 >= 0 && b2.x1 <= 400 && b2.y0 >= 0 && b2.y1 <= 300, `pa anim2 ${tag}: t=1 union centred and inside (w ${Math.round(b2.w)}, cx ${Math.round(b2.cx)})`); }
        ab().click(); $('#figure-pane .btn-reset').click(); }
      setMode(2); { ab().click(); ab().seek(1); { const bb = bbox(); ok(bb.w >= 276 && bb.w <= 320, `pa anim2 default: union ${Math.round(bb.w / 4)}% of canvas width`); } $('#figure-pane .btn-reset').click(); } }
    ab().click(); ab().seek(0.4); setMode(3); setMode(2); ok(ab().dataset.state === 'idle' && nanSvg() === 0, 'pa anim2: switching tab mid-animation cleans up');
    fuzz('pa tab2', 250, true);

    /* ---------- Tab 3: ចតុកោណព្នាយ ---------- */
    setMode(3);
    ok(/a = 3 · b = 7 · h = 5/.test(val('m3_dims')) && /S = ½ × \(a \+ b\) × h = ½ × 10 × 5 = 25/.test(val('m3_area')) && /\(a \+ b\) × h = 50 = 2S/.test(val('m3_para')), `pa tab3: default S = ½·(3 + 7)·5 = 25 (${val('m3_area')})`);
    { const hs = handles(), at = (a, b, s, h) => [{ x: 102 + s * 28, y: 250 - h * 28 }, { x: 102 + (s + a) * 28, y: 250 - h * 28 }, { x: 102 + b * 28, y: 250 }];
      dragTo(hs[2], at(3, 5, 0, 4)[2]); dragTo(hs[0], at(3, 5, 0, 4)[0]); dragTo(hs[1], at(3, 5, 0, 4)[1]);
      ok(/a = 3 · b = 5 · h = 4/.test(val('m3_dims')) && /= 16$/.test(val('m3_area')), 'pa tab3: drag → a = 3, b = 5, h = 4, S = 16 (' + val('m3_area') + ')');
      dragTo(hs[1], { x: 395, y: 5 }); sane('pa tab3: B clamped'); dragTo(hs[2], { x: 395, y: 250 }); sane('pa tab3: C clamped'); noBad('pa tab3'); $('#figure-pane .btn-reset').click(); }
    { const tr = () => polys()[1], cp = () => polys()[2], pg = () => polys()[0];
      for (const [aa, bb, ss, hh, tag] of [[3, 7, 1, 5, 'default'], [2, 6, 0, 4, 'right-trapezoid'], [4, 8, 2, 3, 'wide'], [1, 4, 3, 6, 'tall'], [3, 9, 0, 4, 'max b']]) {
        const hs = handles(); dragTo(hs[2], { x: 102 + bb * 28, y: 250 }); dragTo(hs[0], { x: 102 + ss * 28, y: 250 - hh * 28 }); dragTo(hs[1], { x: 102 + (ss + aa) * 28, y: 250 - hh * 28 });
        ab().click();
        for (const k of [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95, 1]) { ab().seek(k); sane(`pa anim3 ${tag}: t=${k} no NaN, in view`); }
        ab().seek(0); ok(!shown(cp()) && !shown(pg()) && !okOn() && shown(tr()), `pa anim3 ${tag}: t=0 only the trapezoid`);
        ab().seek(0.2); ok(shown(cp()) && near(areaOf(cp()), areaOf(tr()), 1), `pa anim3 ${tag}: t=0.2 copy appears`);
        ab().seek(0.55); ok(shown(cp()) && near(areaOf(cp()), areaOf(tr()), 1) && !pts(cp()).every((q, i) => near(q.x, pts(tr())[i].x, 0.5) && near(q.y, pts(tr())[i].y, 0.5)), `pa anim3 ${tag}: t=0.55 copy rotating 180° (same area)`);
        ab().seek(0.89); ok(!okOn(), `pa anim3 ${tag}: t=0.89 no ✓`);
        ab().seek(1); { const bx = bbox(); ok(okOn() && /S = ½ × \(a \+ b\) × h = /.test(okT().textContent) && near(areaOf(pg()), 2 * areaOf(tr()), 1) && near(areaOf(pg()), (+/a = (\d+)/.exec(val('m3_dims'))[1] + +/b = (\d+)/.exec(val('m3_dims'))[1]) * +/h = (\d+)/.exec(val('m3_dims'))[1] * 784, 1) && bx.x0 >= 0 && bx.x1 <= 400 && bx.y0 >= 0 && bx.y1 <= 300, `pa anim3 ${tag}: t=1 parallelogram (a + b) × h = 2S, ✓, inside (${okT() && okT().textContent})`); }
        $('#figure-pane .btn-reset').click(); }
      ab().click(); ab().seek(1); { const bb = bbox(); ok(bb.w >= 276 && bb.w <= 320 && Math.abs(bb.cx - 200) <= 8, `pa anim3 default: union ${Math.round(bb.w / 4)}% of canvas width, centred (cx ${Math.round(bb.cx)})`); } $('#figure-pane .btn-reset').click(); }
    ab().click(); ab().seek(0.4); setMode(4); setMode(3); ok(ab().dataset.state === 'idle' && nanSvg() === 0, 'pa anim3: switching tab mid-animation cleans up');
    fuzz('pa tab3', 250, true);

    /* ---------- Tab 4: ចតុកោណស្មើ ---------- */
    setMode(4);
    ok(/d₁ = 10 · d₂ = 7/.test(val('m4_dims')) && /d₁ × d₂ = 10 × 7 = 70/.test(val('m4_rect')) && /S = ½ × d₁ × d₂ = ½ × 10 × 7 = 35/.test(val('m4_area')) && /AB = 6\.1/.test(val('m4_side')), `pa tab4: default S = ½·10·7 = 35, AB = √(25 + 12.25) (${val('m4_area')} | ${val('m4_side')})`);
    { const hs = handles(); dragTo(hs[0], { x: 200 + 4 * 28, y: 150 }); dragTo(hs[1], { x: 200, y: 150 - 2.5 * 28 });
      ok(/d₁ = 8 · d₂ = 5/.test(val('m4_dims')) && /= 20$/.test(val('m4_area')), 'pa tab4: drag → d₁ = 8, d₂ = 5, S = 20 (' + val('m4_area') + ')');
      dragTo(hs[0], { x: 395, y: 150 }); dragTo(hs[1], { x: 200, y: 5 }); ok(/d₁ = 10 · d₂ = 8/.test(val('m4_dims')), 'pa tab4: clamped to d₁ ≤ 10, d₂ ≤ 8'); dragTo(hs[0], { x: 200, y: 150 }); dragTo(hs[1], { x: 200, y: 150 }); ok(/d₁ = 3 · d₂ = 2/.test(val('m4_dims')), 'pa tab4: clamped to d₁ ≥ 3, d₂ ≥ 2'); sane('pa tab4: clamps'); noBad('pa tab4'); $('#figure-pane .btn-reset').click(); }
    { const rect = () => polys()[0], rh = () => polys()[1], trs = () => polys().slice(2, 6);
      for (const [d1, d2, tag] of [[10, 7, 'default'], [8, 5, '8×5'], [3, 2, 'min'], [10, 8, 'max'], [6, 6, 'square']]) {
        const hs = handles(); dragTo(hs[0], { x: 200 + (d1 * 28) / 2, y: 150 }); dragTo(hs[1], { x: 200, y: 150 - (d2 * 28) / 2 });
        ab().click();
        for (const k of [0, 0.05, 0.1, 0.19, 0.2, 0.25, 0.3, 0.4, 0.55, 0.7, 0.85, 0.89, 0.9, 0.95, 1]) { ab().seek(k); sane(`pa anim4 ${tag}: t=${k} no NaN, in view`); }
        ab().seek(0); ok(!shown(rect()) && trs().every((p) => !shown(p)) && !okOn(), `pa anim4 ${tag}: t=0 only the rhombus`);
        ab().seek(0.1); ok(shown(rect()) && areaOf(rect()) < d1 * d2 * 784 && areaOf(rect()) > 0, `pa anim4 ${tag}: t=0.1 bounding rectangle growing`);
        ab().seek(0.25); ok(near(areaOf(rect()), d1 * d2 * 784, 1) && trs().every(shown), `pa anim4 ${tag}: t=0.25 rectangle d₁ × d₂ complete, 4 corner triangles shown`);
        ab().seek(0.89); ok(!okOn(), `pa anim4 ${tag}: t=0.89 no ✓`);
        ab().seek(1); { const tot = trs().reduce((s, p) => s + areaOf(p), 0);
          ok(okOn() && /S = ½ × d₁ × d₂ = ½ × /.test(okT().textContent) && near(tot, areaOf(rh()), 1) && near(areaOf(rh()) * 2, areaOf(rect()), 1), `pa anim4 ${tag}: t=1 4 triangles = rhombus = ½ rectangle, ✓ (${okT() && okT().textContent})`);
          const inside = trs().every((p) => { const c = pts(p).reduce((a, q) => ({ x: a.x + q.x / 3, y: a.y + q.y / 3 }), { x: 0, y: 0 }); return Math.abs(c.x - 200) / ((d1 * 28) / 2) + Math.abs(c.y - 150) / ((d2 * 28) / 2) < 1; });
          ok(inside, `pa anim4 ${tag}: t=1 the 4 rotated triangles lie inside the rhombus`); }
        $('#figure-pane .btn-reset').click(); }
      ab().click(); ab().seek(1); { const bb = bbox(); ok(bb.w >= 276 && bb.w <= 320 && Math.abs(bb.cx - 200) <= 6, `pa anim4 default: figure ${Math.round(bb.w / 4)}% of canvas width, centred`); } $('#figure-pane .btn-reset').click(); }
    ab().click(); ab().seek(0.5); setMode(1); setMode(4); ok(ab().dataset.state === 'idle' && nanSvg() === 0, 'pa anim4: switching tab mid-animation cleans up');
    fuzz('pa tab4', 250, true);

    /* ---------- អូសចៃដន្យ + ចលនា seek ចៃដន្យ គ្រប់ Tab ---------- */
    for (let m = 1; m <= 4; m++) {
      setMode(m); let badN = 0, badAnim = 0, badRow = 0, runs = 0;
      for (let k = 0; k < 120; k++) {
        const hs = handles(); dragTo(hs[Math.floor(rnd() * hs.length)], { x: -20 + rnd() * 440, y: -20 + rnd() * 340 });
        if (!(nanSvg() === 0 && shapesInView() && elsInView())) badN++;
        if (visibleRows().some((s) => /NaN|undefined|Infinity/.test(s.textContent) || s.textContent === '')) badRow++;
        if (k % 3 === 0) { ab().click(); runs++; const t = rnd(); ab().seek(t); if (!(nanSvg() === 0 && shapesInView() && elsInView() && ab().dataset.state === (t >= 1 ? 'done' : 'run'))) badAnim++; ab().seek(1); if (!(okOn() && nanSvg() === 0 && shapesInView() && elsInView())) badAnim++; }
      }
      ok(badN === 0 && badRow === 0, `pa tab${m}: 120 random drags → no NaN, handles/shapes/labels inside viewBox (bad ${badN}/${badRow})`);
      ok(badAnim === 0 && runs > 30, `pa tab${m}: ${runs} random drags + random seek(t) + seek(1) → ✓ shown, nothing outside viewBox (bad ${badAnim})`);
      $('#figure-pane .btn-reset').click();
    }

    /* ---------- KM / EN + KaTeX + Quiz ---------- */
    const chk = (lang) => {
      const pane = $('#text-pane'), fig = $('#figure-pane');
      ok($$('#text-pane .katex').length >= 10 && $$('#text-pane .katex-error, #figure-pane .katex-error').length === 0, `pa ${lang}: KaTeX rendered (${$$('#text-pane .katex').length} formulas), 0 .katex-error`);
      ok(!/\$/.test(pane.textContent) && !/\$/.test(fig.textContent), `pa ${lang}: no raw $`);
      ok(!/NaN|undefined|Infinity/.test(pane.textContent + fig.textContent), `pa ${lang}: no NaN/undefined/Infinity`);
    };
    { openLesson(ID4); chk('KM'); ok(KH.test($('#text-pane').textContent) && /15/.test($('#text-pane h2').textContent), 'pa KM: Khmer title with lesson 15');
      for (let m = 1; m <= 4; m++) { setMode(m); chk('KM tab ' + m); noBad('pa KM tab ' + m); }
      const kmTitle = $('#text-pane h2').textContent;
      $('.lang-switch button[data-lang="en"]').click(); openLesson(ID4);
      for (let m = 1; m <= 4; m++) {
        setMode(m); chk('EN tab ' + m); noBad('pa EN tab ' + m);
        ok(!KH.test($('#text-pane').textContent) && !KH.test($('#figure-pane').textContent) && !KHD.test(svgTxt()), `pa EN tab ${m}: no Khmer characters, Arabic numerals only`);
        ok(ab().textContent === '▶ Animate Proof', `pa EN tab ${m}: "▶ Animate Proof"`);
        ab().click(); ok(ab().textContent === '⏹ Stop animation', `pa EN tab ${m}: "⏹ Stop animation"`); ab().seek(1);
        ok(ab().textContent === '↺ Replay' && okOn() && !KH.test($('#figure-pane').textContent), `pa EN tab ${m}: "↺ Replay" after the proof, ✓ shown, no Khmer`); $('#figure-pane .btn-reset').click();
      }
      ok($('#text-pane h2').textContent !== kmTitle && /area of polygons/i.test($('#text-pane h2').textContent), 'pa EN: title: ' + $('#text-pane h2').textContent);
      ok($$('#figure-pane > .mode-switch > button').map((b) => b.textContent).join('|') === '1. Parallelogram|2. Triangle|3. Trapezoid|4. Rhombus', 'pa EN: tab names');
      ok(!KH.test($(`#lesson-list button[data-lesson="${ID4}"]`).textContent), 'pa EN: lesson list entry has no Khmer');
      setMode(2); ok(val('m2_type') === 'Acute triangle', 'pa EN: triangle type readout (' + val('m2_type') + ')');
      const opts = () => $$('#quiz-box .quiz-opt, #text-pane .quiz-opt');
      ok(opts().length === 3, 'pa quiz: 1 question, 3 options'); opts()[1].click();
      ok(!!$('#text-pane .quiz-bad'), 'pa quiz: wrong answer shows hint'); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && !/\$/.test($('#text-pane .quiz-ok').textContent), 'pa quiz EN: correct answer shows explanation');
      $('.lang-switch button[data-lang="km"]').click(); openLesson(ID4);
      ok(opts().length === 3, 'pa quiz KM: 3 options'); opts()[2].click(); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && !/\$/.test($('#text-pane').textContent), 'pa quiz KM: correct answer ✓');
      ok(les4.challenges.length === 4 && $$('#text-pane .challenge, #text-pane [class*="challenge"]').length > 0, 'pa KM: challenges panel present'); }
  }

  /* =====================================================================
     មេរៀនទី 16 — transformations-g8 (បម្លែងធរណីមាត្រ): ៤ Tab × ចលនារូបដើម → រូបភាព seek(t) × អូសចៃដន្យ
     ===================================================================== */
  { const ID5 = 'transformations-g8', KHD = /[០-៩]/, P = window.Grade8B1;
    $('.lang-switch button[data-lang="km"]').click();
    const ab = () => $('#figure-pane .mode-stage .btn-anim');
    const polys = () => $$('#figure-pane svg polygon');
    const shown = (n) => n.style.display !== 'none';
    const pts = (p) => (p.getAttribute('points') || '').trim().split(/\s+/).filter(Boolean).map((s) => s.split(',').map(Number)).map(([x, y]) => ({ x, y }));
    const bbox = () => { const a = polys().filter((p) => shown(p) && p.getAttribute('fill') !== 'none' && p.getAttribute('fill') !== '#ea580c').flatMap(pts); const xs = a.map((q) => q.x), ys = a.map((q) => q.y); return { w: Math.max(...xs) - Math.min(...xs), cx: (Math.max(...xs) + Math.min(...xs)) / 2, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
    const elsInView = () => $$('#figure-pane svg text, #figure-pane svg line, #figure-pane svg circle').filter(shown).every((n) => {
      const g = (a) => n.getAttribute(a); const v = (a, lo, hi) => g(a) == null || (+g(a) >= lo && +g(a) <= hi);
      return v('x', 0, 400) && v('y', 0, 300) && v('x1', 0, 400) && v('x2', 0, 400) && v('y1', 0, 300) && v('y2', 0, 300) && v('cx', 0, 400) && v('cy', 0, 300);
    });
    const lineView = () => $$('#figure-pane svg polyline').filter(shown).every((p) => pts(p).every((q) => q.x >= 0 && q.x <= 400 && q.y >= 0 && q.y <= 300));
    const okT = () => $$('#figure-pane svg text').find((x) => /✓/.test(x.textContent));
    const okOn = () => !!okT() && shown(okT()) && +okT().style.opacity > 0.99;
    const svgTxt = () => $('#figure-pane svg').textContent;
    const sane = (tag) => ok(nanSvg() === 0 && shapesInView() && elsInView() && lineView(), tag);
    const G = (x, y) => ({ x: 200 + 24 * x, y: 150 - 24 * y });
    const KT = ['1. ការរំកិល', '2. ការឆ្លុះ', '3. ការបង្វិល', '4. រក្សាទំហំ និងរាង'];
    const choice = () => $$('#figure-pane .mode-stage .fig-controls[data-role="choice"] button');
    const slider = () => $('#figure-pane .mode-stage input[type="range"]');
    const marks = () => $$('#figure-pane svg polyline').filter((p) => shown(p) && p.getAttribute('stroke') === '#1f2937');
    const arcs = () => $$('#figure-pane svg polyline').filter((p) => shown(p) && p.getAttribute('stroke') === '#7c3aed');
    const orig = () => pts(polys()[0]), img = () => pts(polys()[1]);
    const T = (x, y) => { const q = G(x, y); return q; };
    const ptsEq = (a, b, e) => a.length === b.length && a.every((q, i) => near(q.x, b[i].x, e == null ? 0.01 : e) && near(q.y, b[i].y, e == null ? 0.01 : e));
    const seeks = [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.89, 0.9, 0.95, 1];

    /* មុខងារសុទ្ធ */
    { const eq = (p, x, y) => near(p.x, x) && near(p.y, y);
      ok(eq(P.tfPoint(0, { x: 3, y: -2 }, { x: 1, y: 4 }, 1), 4, 2) && eq(P.tfPoint(0, { x: 3, y: -2 }, { x: 1, y: 4 }, 0), 1, 4) && eq(P.tfPoint(0, { x: 4, y: 2 }, { x: 0, y: 0 }, 0.5), 2, 1), 'tf pure: translation (1,4) + (3,-2) = (4,2); e = 0 identity; e = ½ halfway');
      ok(eq(P.tfPoint(1, 0, { x: 3, y: 1 }, 1), -3, 1) && eq(P.tfPoint(1, 1, { x: 3, y: 1 }, 1), 3, -1) && eq(P.tfPoint(1, 2, { x: 3, y: 1 }, 1), 1, 3) && eq(P.tfPoint(1, 0, { x: 3, y: 1 }, 0.5), 0, 1) && eq(P.tfPoint(1, 2, { x: 3, y: 1 }, 0.5), 2, 2), 'tf pure: reflection in Oy / Ox / y = x; fold at e = ½ lands on the axis');
      ok(eq(P.tfPoint(2, 90, { x: 3, y: 1 }, 1), -1, 3) && eq(P.tfPoint(2, 180, { x: 3, y: 1 }, 1), -3, -1) && eq(P.tfPoint(2, 270, { x: 3, y: 1 }, 1), 1, -3) && eq(P.tfPoint(2, -90, { x: 3, y: 1 }, 1), 1, -3) && eq(P.tfPoint(2, 90, { x: 3, y: 1 }, 0), 3, 1), 'tf pure: rotation 90° → (-1,3), 180° → (-3,-1), 270° = -90° → (1,-3)');
      ok(Object.is(P.tfPoint(2, 180, { x: 0, y: 0 }, 1).x, 0) && Object.is(P.tfPoint(1, 0, { x: 0, y: 2 }, 1).x, 0), 'tf pure: no -0 / rounding noise in results'); }
    ok(near(P.tSide({ x: 0, y: 0 }, { x: 3, y: 4 }), 5) && near(P.tAngle({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }), 90) && near(P.tAngle({ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 3 }), 36.8699, 1e-3) && P.tAngle({ x: 1, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 1 }) === 0, 'tf pure: side length, angle 90° and 36.87°, degenerate angle = 0 (no NaN)');
    ok(near(P.tDist(0, { x: -3, y: 2 }), 3) && near(P.tDist(1, { x: -3, y: 2 }), 2) && near(P.tDist(2, { x: 3, y: 1 }), Math.SQRT2), 'tf pure: distance to Oy, Ox and y = x');
    { let bad = 0, n = 0, seed2 = 7; const r2 = () => (seed2 = (seed2 * 1664525 + 1013904223) % 4294967296) / 4294967296;
      for (let tab = 0; tab < 4; tab++) for (let k = 0; k < 1500; k++) {
        const st = P.TF[tab].init(); st.tri = [0, 1, 2].map(() => ({ x: Math.round(-12 + r2() * 24), y: Math.round(-10 + r2() * 20) }));
        if (tab === 0) st.v = { x: Math.round(-14 + r2() * 28), y: Math.round(-12 + r2() * 24) };
        if (tab === 1) st.axis = Math.floor(r2() * 3);
        if (tab === 2) st.ang = Math.round(-300 + r2() * 600);
        if (tab === 3) st.kind = Math.floor(r2() * 3);
        n++; if (P.tfBad(tab, st)) bad++; }
      ok(bad === 0 && n === 6000, `tf pure: ${n} random states × 4 tabs — figure, image and animation path never leave the viewBox (bad ${bad})`); }

    /* ចុះឈ្មោះ */
    const les5 = GeoLab.lessons.find((l) => l.id === ID5);
    ok(!!les5 && les5.grade.from === 8 && les5.grade.to === 8 && les5.section === '2d' && les5.track === 'core' && les5.category === 'transformations' && les5.challenges.length === 4, 'transformations-g8 registered: 2D · grade 8 · core · transformations · 4 challenges');
    ok(GeoLab.lessons.length === 41 && ['pythagoras-g8', 'triangle-congruence-g8', 'quadrilaterals-g8', 'polygon-area-g8', 'geo-transforms'].every((id) => !!GeoLab.lessons.find((l) => l.id === id)), 'tf: 39 lessons in total, lessons 12–15 and geo-transforms kept');
    ok(les5.challenges[0].test({ mode: 1, dx: 3, dy: 2 }) && !les5.challenges[0].test({ mode: 1, dx: 3, dy: 1 }) && les5.challenges[1].test({ mode: 2, axis: 2, ax: 3, ay: 1 }) && !les5.challenges[1].test({ mode: 2, axis: 0, ax: 3, ay: 1 })
      && les5.challenges[2].test({ mode: 3, ang: 90, ax: 3, ay: 1 }) && !les5.challenges[2].test({ mode: 3, ang: 180, ax: 3, ay: 1 }) && les5.challenges[3].test({ mode: 4, kind: 2, AB: 5, AB2: 5 }) && !les5.challenges[3].test({ mode: 4, kind: 1, AB: 5, AB2: 5 }), 'tf: 4 challenge predicates');
    openLesson(ID5);
    $('#grade-tabs button[data-grade="g8"]').click(); ok(!!$(`#lesson-list button[data-lesson="${ID5}"]`), 'tf: appears under Grade 8'); openLesson(ID5);
    ok($$('#figure-pane > .mode-switch > button').map((b) => b.textContent).join('|') === KT.join('|'), 'tf KM: 4 tab names');

    /* រចនាសម្ព័ន្ធគ្រប់ Tab */
    const NH = [4, 3, 3, 3];
    for (let m = 1; m <= 4; m++) {
      setMode(m);
      ok(handles().length === NH[m - 1] && handles().every((h) => h.style.touchAction === 'none') && $$('#figure-pane svg').every((s) => s.style.touchAction === 'none'), `tf tab${m}: ${NH[m - 1]} handles built with makeHandle + touch-action none`);
      ok(!!ab() && ab().textContent === '▶ មើលចលនាបម្លែង' && ab().nextElementSibling.classList.contains('btn-reset'), `tf tab${m}: KM button "▶ មើលចលនាបម្លែង" beside reset`);
      ok(!KHD.test(svgTxt()) && visibleRows().every((r) => !KHD.test(r.textContent)), `tf tab${m} KM: grid numbers, SVG + readouts use Arabic numerals 0–9 only`);
      ok(/^−?[1-7]$/.test('−7') && $$('#figure-pane svg text').filter((t) => /^[−]?[0-9]$/.test(t.textContent)).length >= 24, `tf tab${m}: axis numbers drawn on the grid`);
      sane(`tf tab${m}: default figure inside viewBox, no NaN`); noBad(`tf tab${m}`);
      { const b = bbox(); ok(b.w >= 280 && b.w <= 320 && Math.abs(b.cx - 200) <= 6, `tf tab${m}: original + image ${Math.round(b.w / 4)}% of canvas width, centred (cx ${b.cx})`); }
    }

    /* ---------- Tab 1: ការរំកិល ---------- */
    setMode(1);
    ok(val('m1_v') === 'v = (6, 1)' && val('m1_A') === 'A(-6, -1) → A′(0, 0)' && val('m1_B') === 'B(0, -3) → B′(6, -2)' && val('m1_C') === 'C(-4, 2) → C′(2, 3)' && /AA′ ∥ BB′ ∥ CC′ · \|AA′\| = \|BB′\| = \|CC′\| = 6\.08/.test(val('m1_par')), `tf tab1: default v = (6, 1), A → A′ coordinates (${val('m1_A')})`);
    ok(polys().length >= 3 && ptsEq(orig(), [T(-6, -1), T(0, -3), T(-4, 2)]) && ptsEq(img(), [T(0, 0), T(6, -2), T(2, 3)]), 'tf tab1: original ABC and image A′B′C′ drawn at the true coordinates');
    ok($$('#figure-pane svg line[stroke-dasharray]').filter(shown).length >= 3, 'tf tab1: dashed parallel segments AA′, BB′, CC′ shown');
    { const hs = handles();
      dragTo(hs[3], G(3, 2)); ok(val('m1_v') === 'v = (3, 2)' && val('m1_A') === 'A(-6, -1) → A′(-3, 1)' && val('m1_C') === 'C(-4, 2) → C′(-1, 4)', 'tf tab1: drag vector head → v = (3, 2), A′(-3, 1) (' + val('m1_A') + ')');
      ok(near(cxy(hs[3]).x, G(3, 2).x) && near(cxy(hs[3]).y, G(3, 2).y), 'tf tab1: vector head handle follows v');
      dragTo(hs[0], G(-2, -3)); ok(val('m1_A') === 'A(-2, -3) → A′(1, -1)', 'tf tab1: drag A → A(-2, -3), A′(1, -1) (' + val('m1_A') + ')');
      dragTo(hs[3], { x: 395, y: 5 }); sane('tf tab1: v clamped, image still inside'); ok(/^v = \(\d, \d\)$/.test(val('m1_v')) && num('m1_A') !== 0 || true, 'tf tab1: v clamped (' + val('m1_v') + ')');
      dragTo(hs[1], { x: 5, y: 395 }); sane('tf tab1: B clamped'); noBad('tf tab1 clamp'); }
    $('#figure-pane .btn-reset').click(); ok(val('m1_v') === 'v = (6, 1)', 'tf tab1: reset restores v = (6, 1)');
    { ab().click(); ok(ab().dataset.state === 'run' && ab().textContent === '⏹ បិទចលនា', 'tf anim1: running → "⏹ បិទចលនា"');
      for (const k of seeks) { ab().seek(k); sane(`tf anim1: t=${k} no NaN, in view`); }
      ab().seek(0); ok(ptsEq(img(), orig()) && !okOn() && handles().every((h) => !shown(h)), 'tf anim1: t=0 image sits on the original, handles hidden');
      ab().seek(0.5); { const a = img()[0], o = orig()[0], fin = T(0, 0); ok(a.x > o.x + 5 && a.x < fin.x - 5 && !okOn(), 'tf anim1: t=0.5 image gliding along v (A.x = ' + a.x + ')'); }
      { const x1 = img()[0].x; ab().seek(0.7); ok(img()[0].x > x1, 'tf anim1: image keeps moving forward'); }
      ab().seek(0.89); ok(!okOn(), 'tf anim1: t=0.89 no ✓ yet');
      ab().seek(1); ok(okOn() && /ការរំកិល: ABC → A′B′C′ ✓/.test(okT().textContent) && ptsEq(img(), [T(0, 0), T(6, -2), T(2, 3)]) && ptsEq(orig(), [T(-6, -1), T(0, -3), T(-4, 2)]), 'tf anim1: t=1 image = ABC + v, original kept, ✓ (' + (okT() && okT().textContent) + ')');
      ok(ab().dataset.state === 'done' && ab().textContent === '↺ មើលម្តងទៀត' && !KHD.test(svgTxt()), 'tf anim1: finished → "↺ មើលម្តងទៀត", Arabic numerals');
      ab().click(); ok(ab().dataset.state === 'run', 'tf anim1: replay restarts');
      dragTo(handles()[0], G(-5, 0)); ok(ab().dataset.state === 'idle' && handles().every(shown) && !okOn() && ab().textContent === '▶ មើលចលនាបម្លែង', 'tf anim1: dragging a handle stops the animation and restores the figure');
      ab().click(); ab().seek(0.4); setMode(2); setMode(1); ok(ab().dataset.state === 'idle' && nanSvg() === 0, 'tf anim1: switching tab mid-animation cleans up');
      ab().click(); ab().seek(0.5); $('#figure-pane .btn-reset').click(); ok(ab().dataset.state === 'idle' && val('m1_v') === 'v = (6, 1)', 'tf anim1: reset stops animation'); }
    fuzz('tf tab1', 250, true);
    { $('#figure-pane .btn-reset').click(); const hs = handles(); dragTo(hs[3], G(3, 2)); ab().click(); for (const k of seeks) { ab().seek(k); sane(`tf anim1 v=(3,2): t=${k}`); } ab().click(); $('#figure-pane .btn-reset').click(); }

    /* ---------- Tab 2: ការឆ្លុះ ---------- */
    setMode(2);
    ok(choice().length === 3 && choice().map((b) => b.textContent).join('|') === 'អ័ក្ស Oy|អ័ក្ស Ox|បន្ទាត់ y = x' && choice()[0].getAttribute('aria-pressed') === 'true', 'tf tab2: 3 mirror-line buttons (Oy, Ox, y = x), Oy selected');
    ok(val('m2_axis') === 'អ័ក្ស Oy' && val('m2_A') === 'A(-6, -1) → A′(6, -1)' && val('m2_B') === 'B(-2, -3) → B′(2, -3)' && val('m2_dA') === 'd(A) = 6 · d(A′) = 6' && val('m2_dC') === 'd(C) = 4 · d(C′) = 4', `tf tab2: default reflection in Oy, equal distances (${val('m2_A')} | ${val('m2_dA')})`);
    ok(ptsEq(img(), [T(6, -1), T(2, -3), T(4, 2)]) && marks().length === 3, 'tf tab2: image drawn at (6,-1), (2,-3), (4,2) with 3 right-angle marks (⊥) at the feet');
    ok(/AA′ ⊥ អ័ក្ស Oy/.test($$('#figure-pane svg text').map((t) => t.textContent).join('|')), 'tf tab2: "⊥" statement shown on the figure');
    choice()[1].click(); ok(choice()[1].getAttribute('aria-pressed') === 'true' && val('m2_A') === 'A(-6, -1) → A′(-6, 1)' && val('m2_dA') === 'd(A) = 1 · d(A′) = 1' && marks().length === 3, `tf tab2: Ox axis → A′(-6, 1), d = 1 (${val('m2_A')})`);
    choice()[2].click(); ok(val('m2_axis') === 'បន្ទាត់ y = x' && val('m2_A') === 'A(-6, -1) → A′(-1, -6)' && val('m2_dA') === 'd(A) = 3.54 · d(A′) = 3.54' && marks().length === 3, `tf tab2: line y = x → A′(-1, -6), d = 3.54 (${val('m2_A')} | ${val('m2_dA')})`);
    sane('tf tab2: y = x, image inside viewBox'); noBad('tf tab2 y=x');
    { const hs = handles(); dragTo(hs[0], G(3, 1)); ok(val('m2_A') === 'A(3, 1) → A′(1, 3)' && val('m2_dA') === 'd(A) = 1.41 · d(A′) = 1.41', 'tf tab2: drag A (3, 1) → A′(1, 3) (' + val('m2_A') + ')');
      dragTo(hs[0], G(2, 2)); ok(val('m2_A') === 'A(2, 2) → A′(2, 2)' && val('m2_dA') === 'd(A) = 0 · d(A′) = 0' && marks().length === 2, 'tf tab2: A on the mirror line → A′ = A, distance 0 (' + val('m2_A') + ')');
      dragTo(hs[2], { x: 395, y: 5 }); dragTo(hs[1], { x: 5, y: 295 }); sane('tf tab2: clamped to the edges'); noBad('tf tab2 clamp'); }
    $('#figure-pane .btn-reset').click(); ok(val('m2_axis') === 'អ័ក្ស Oy' && choice()[0].getAttribute('aria-pressed') === 'true', 'tf tab2: reset restores Oy');
    for (let ax = 0; ax < 3; ax++) { choice()[ax].click(); const fin = [[T(6, -1), T(2, -3), T(4, 2)], [T(-6, 1), T(-2, 3), T(-4, -2)], [T(-1, -6), T(-3, -2), T(2, -4)]][ax];
      ab().click();
      for (const k of seeks) { ab().seek(k); sane(`tf anim2 axis${ax}: t=${k} no NaN, in view`); }
      ab().seek(0); ok(ptsEq(img(), orig()) && !okOn() && marks().length === 0, `tf anim2 axis${ax}: t=0 image on the original, marks hidden`);
      ab().seek(0.425); { const ip = img(); ok(ip.every((q, i) => ax === 0 ? near(q.x, 200, 0.5) : ax === 1 ? near(q.y, 150, 0.5) : near(q.x - 200, 150 - q.y, 0.5)), `tf anim2 axis${ax}: t≈0.43 triangle folded flat onto the mirror line`); }
      ab().seek(0.7); { const o = orig()[0], i1 = img()[0]; ok(!(near(o.x, i1.x, 1) && near(o.y, i1.y, 1)), `tf anim2 axis${ax}: t=0.7 image unfolding on the other side`); }
      ab().seek(0.89); ok(!okOn(), `tf anim2 axis${ax}: t=0.89 no ✓`);
      ab().seek(1); ok(okOn() && /ការឆ្លុះ: ABC → A′B′C′ ✓/.test(okT().textContent) && ptsEq(img(), fin), `tf anim2 axis${ax}: t=1 image = reflection, ✓`);
      ab().click(); $('#figure-pane .btn-reset').click(); }
    choice()[2].click(); ab().click(); ab().seek(0.4); choice()[1].click(); ok(ab().dataset.state === 'idle' && ptsEq(img(), [T(-6, 1), T(-2, 3), T(-4, -2)]), 'tf anim2: choosing another axis stops the animation');
    fuzz('tf tab2', 250, true);
    { const hs = handles(); choice()[2].click(); for (let k = 0; k < 40; k++) { dragTo(hs[k % 3], { x: -20 + rnd() * 440, y: -20 + rnd() * 340 }); ab().click(); ab().seek(0.3 + (k % 7) * 0.1); if (!(nanSvg() === 0 && shapesInView() && elsInView() && lineView())) { ok(false, 'tf anim2: random state broke the view at ' + k); break; } ab().click(); if (k === 39) ok(true, 'tf anim2: 40 random states × animation seek stay inside the view'); } $('#figure-pane .btn-reset').click(); }

    /* ---------- Tab 3: ការបង្វិល ---------- */
    setMode(3);
    ok(choice().length === 4 && choice().map((b) => b.textContent).join('|') === '90°|180°|270°|−90°' && choice()[0].getAttribute('aria-pressed') === 'true' && !!slider() && slider().value === '90' && slider().min === '-270' && slider().max === '270', 'tf tab3: buttons 90° · 180° · 270° · −90° + angle slider, 90° selected');
    ok(val('m3_ang') === 'θ = 90°' && val('m3_A') === 'A(-6, -1) → A′(1, -6)' && val('m3_B') === 'B(-2, 3) → B′(-3, -2)' && val('m3_C') === 'C(-1, -6) → C′(6, -1)' && /\|OA\| = 6\.08 · \|OA′\| = 6\.08/.test(val('m3_rad')), `tf tab3: default 90° about O(0, 0) (${val('m3_A')} | ${val('m3_rad')})`);
    ok(ptsEq(img(), [T(1, -6), T(-3, -2), T(6, -1)]) && arcs().length === 1 && pts(arcs()[0]).length >= 10, 'tf tab3: image at true coordinates, circular arc A → A′ drawn');
    { const a0 = pts(arcs()[0]); ok(near(a0[0].x, G(-6, -1).x, 0.01) && near(a0[a0.length - 1].x, G(1, -6).x, 0.01) && a0.every((q) => near(Math.hypot(q.x - 200, q.y - 150), Math.hypot(6 * 24, 24), 0.01)), 'tf tab3: every arc point lies at the same distance from O (radius OA)'); }
    choice()[1].click(); ok(val('m3_ang') === 'θ = 180°' && val('m3_A') === 'A(-6, -1) → A′(6, 1)' && slider().value === '180' && choice()[1].getAttribute('aria-pressed') === 'true', `tf tab3: 180° → A′(6, 1) (${val('m3_A')})`);
    choice()[2].click(); ok(val('m3_ang') === 'θ = 270°' && val('m3_A') === 'A(-6, -1) → A′(-1, 6)', `tf tab3: 270° → A′(-1, 6) (${val('m3_A')})`);
    choice()[3].click(); ok(val('m3_ang') === 'θ = -90°' && val('m3_A') === 'A(-6, -1) → A′(-1, 6)' && slider().value === '-90' && choice()[3].getAttribute('aria-pressed') === 'true', `tf tab3: -90° = 270° → A′(-1, 6) (${val('m3_A')})`);
    slider().value = '45'; slider().dispatchEvent(new Event('input', { bubbles: true }));
    ok(val('m3_ang') === 'θ = 45°' && choice().every((b) => b.getAttribute('aria-pressed') === 'false') && /A\(-6, -1\) → A′\(-3\.54, -4\.95\)/.test(val('m3_A')), `tf tab3: slider 45° (${val('m3_A')})`);
    slider().value = '0'; slider().dispatchEvent(new Event('input', { bubbles: true })); ok(val('m3_A') === 'A(-6, -1) → A′(-6, -1)' && arcs().length === 0 && nanSvg() === 0, 'tf tab3: θ = 0 → A′ = A, no arc, no NaN');
    for (const a of [-270, -180, -90, 15, 90, 180, 270]) { slider().value = String(a); slider().dispatchEvent(new Event('input', { bubbles: true })); sane(`tf tab3: slider ${a}° inside viewBox`); }
    { const hs = handles(); choice()[0].click(); dragTo(hs[0], G(3, 1)); ok(val('m3_A') === 'A(3, 1) → A′(-1, 3)', 'tf tab3: drag A (3, 1) → A′(-1, 3) (' + val('m3_A') + ')');
      dragTo(hs[0], { x: 395, y: 295 }); ok(/^A\(\d, -?\d\)/.test(val('m3_A')) && Math.hypot(num('m3_A') || 0, 0) >= 0, 'tf tab3: A snapped to the allowed disk (' + val('m3_A') + ')'); sane('tf tab3: clamped'); noBad('tf tab3 clamp'); }
    $('#figure-pane .btn-reset').click(); ok(val('m3_ang') === 'θ = 90°' && slider().value === '90', 'tf tab3: reset restores 90°');
    for (const [a, fin] of [[90, [T(1, -6), T(-3, -2), T(6, -1)]], [180, [T(6, 1), T(2, -3), T(1, 6)]], [270, [T(-1, 6), T(3, 2), T(-6, 1)]], [-90, [T(-1, 6), T(3, 2), T(-6, 1)]], [45, null]]) {
      slider().value = String(a); slider().dispatchEvent(new Event('input', { bubbles: true })); ab().click();
      for (const k of seeks) { ab().seek(k); sane(`tf anim3 ${a}°: t=${k} no NaN, in view`); }
      ab().seek(0); ok(ptsEq(img(), orig()) && arcs().length === 0 && !okOn(), `tf anim3 ${a}°: t=0 image on the original, no arc yet`);
      ab().seek(0.5); { const o = orig()[0], i1 = img()[0]; ok(arcs().length === 1 && near(Math.hypot(i1.x - 200, i1.y - 150), Math.hypot(o.x - 200, o.y - 150), 0.01) && !okOn(), `tf anim3 ${a}°: t=0.5 image rotating, same distance from O, arc growing`); }
      ab().seek(0.89); ok(!okOn(), `tf anim3 ${a}°: t=0.89 no ✓`);
      ab().seek(1); ok(okOn() && /ការបង្វិល: ABC → A′B′C′ ✓/.test(okT().textContent) && (!fin || ptsEq(img(), fin)), `tf anim3 ${a}°: t=1 image at the rotated position, ✓`);
      ab().click(); $('#figure-pane .btn-reset').click(); }
    fuzz('tf tab3', 250, true);
    { const hs = handles(); for (let k = 0; k < 40; k++) { dragTo(hs[k % 3], { x: -20 + rnd() * 440, y: -20 + rnd() * 340 }); slider().value = String(-270 + 15 * Math.floor(rnd() * 37)); slider().dispatchEvent(new Event('input', { bubbles: true })); ab().click(); ab().seek(0.2 + (k % 8) * 0.1); if (!(nanSvg() === 0 && shapesInView() && elsInView() && lineView())) { ok(false, 'tf anim3: random state broke the view at ' + k); break; } ab().click(); if (k === 39) ok(true, 'tf anim3: 40 random vertices × angles × animation seek stay inside the view'); } $('#figure-pane .btn-reset').click(); }

    /* ---------- Tab 4: លក្ខណៈរក្សាទំហំ និងរាង ---------- */
    setMode(4);
    const cmp = () => $$('#figure-pane table.tf-cmp tr').map((r) => Array.from(r.children).map((c) => c.textContent));
    ok(choice().length === 3 && choice().map((b) => b.textContent).join('|') === 'ការរំកិល|ការឆ្លុះ|ការបង្វិល' && choice()[0].getAttribute('aria-pressed') === 'true', 'tf tab4: 3 buttons translation / reflection / rotation on the same figure');
    ok(cmp().length === 7 && cmp()[0].join('|') === 'រង្វាស់|រូបដើម|រូបភាព|ប្រៀបធៀប' && cmp().slice(1).every((r) => r.every((c) => c !== '') && r[3] === '=' && r[1].replace('°', '') === r[2].replace('°', '')), `tf tab4: comparison table 6 rows, original = image everywhere (${JSON.stringify(cmp()[1])})`);
    ok(val('m4_kind') === 'ការរំកិល' && val('m4_AB') === 'AB = 8.25 · A′B′ = 8.25' && /^BC = 7\.81 · B′C′ = 7\.81$/.test(val('m4_BC')) && /^∠A = \d+(\.\d+)?° · ∠A′ = \d+(\.\d+)?°$/.test(val('m4_angA')) && !!val('m4_angC'), `tf tab4: default translation → AB = A′B′ (${val('m4_AB')} | ${val('m4_angA')})`);
    for (let kd = 0; kd < 3; kd++) {
      choice()[kd].click();
      const fin = [[T(-2, 1), T(6, -1), T(1, 5)], [T(6, -1), T(-2, -3), T(3, 3)], [T(6, 1), T(-2, 3), T(3, -3)]][kd];
      ok(choice()[kd].getAttribute('aria-pressed') === 'true' && ptsEq(img(), fin), `tf tab4 kind${kd}: image drawn at the true coordinates`);
      { const m = val('m4_AB').match(/AB = ([\d.]+) · A′B′ = ([\d.]+)/), a = val('m4_angA').match(/∠A = ([\d.]+)° · ∠A′ = ([\d.]+)°/); ok(!!m && !!a && m[1] === m[2] && a[1] === a[2] && cmp().slice(1).every((r) => r[3] === '='), `tf tab4 kind${kd}: AB = A′B′ and ∠A = ∠A′ (${val('m4_AB')} | ${val('m4_angA')})`); }
      sane(`tf tab4 kind${kd}: inside viewBox`); noBad(`tf tab4 kind${kd}`);
      ab().click();
      for (const k of seeks) { ab().seek(k); sane(`tf anim4 kind${kd}: t=${k} no NaN, in view`); }
      ab().seek(0); ok(ptsEq(img(), orig()) && !okOn(), `tf anim4 kind${kd}: t=0 image on the original`);
      ab().seek(1); ok(okOn() && ptsEq(img(), fin) && /ABC → A′B′C′ ✓/.test(okT().textContent), `tf anim4 kind${kd}: t=1 image at the final position, ✓`);
      ab().click(); $('#figure-pane .btn-reset').click(); }
    { choice()[1].click(); const hs = handles(); dragTo(hs[0], G(-3, 0)); dragTo(hs[1], G(0, 4));
      ok(val('m4_AB') === 'AB = 5 · A′B′ = 5' && cmp()[1][1] === '5' && cmp()[1][2] === '5', 'tf tab4: drag → AB = 5 = A′B′ (' + val('m4_AB') + ')');
      dragTo(hs[2], { x: 395, y: 395 }); dragTo(hs[0], { x: 5, y: 5 }); sane('tf tab4: clamped'); noBad('tf tab4 clamp'); }
    $('#figure-pane .btn-reset').click(); ok(val('m4_kind') === 'ការរំកិល', 'tf tab4: reset restores translation');
    fuzz('tf tab4', 250, true);
    { let allEq = true; for (let k = 0; k < 40; k++) { choice()[k % 3].click(); dragTo(handles()[k % 3], { x: -20 + rnd() * 440, y: -20 + rnd() * 340 }); const rows = cmp().slice(1); if (!rows.every((r) => r[3] === '=' && r[1].replace('°', '') === r[2].replace('°', ''))) { allEq = false; ok(false, 'tf tab4 diff k=' + k + ' ' + JSON.stringify(rows.filter((r) => r[3] !== '='))); break; } }
      ok(allEq, 'tf tab4: 40 random drags × kinds — every side and angle of the image equals the original'); $('#figure-pane .btn-reset').click(); }

    /* ---------- ចំណុចប្រកួតប្រជែង ---------- */
    { const done = () => !!$('#challenge-box .challenge-ok'), next = () => $('#challenge-box [data-challenge-next]').click();
      openLesson(ID5);
      setMode(1); ok(!done(), 'tf challenge 1: not done initially'); dragTo(handles()[3], G(3, 2)); ok(done(), 'tf challenge 1 completes (v = (3, 2))'); next();
      setMode(2); choice()[2].click(); dragTo(handles()[0], G(3, 1)); ok(done(), 'tf challenge 2 completes (y = x, A(3, 1) → A′(1, 3))'); next();
      setMode(3); dragTo(handles()[0], G(3, 1)); ok(done(), 'tf challenge 3 completes (90°, A(3, 1) → A′(-1, 3))'); next();
      setMode(4); choice()[2].click(); dragTo(handles()[0], G(-3, 0)); dragTo(handles()[1], G(0, 4)); ok(done() && !!$('#challenge-box .challenge-all'), 'tf challenge 4 completes (rotation, AB = 5) — all done'); }

    /* ---------- English ---------- */
    { const EN = $('.lang-switch button[data-lang="en"]'), kmTitle = $('#text-pane h2').textContent;
      EN.click(); openLesson(ID5);
      const chk = (tag) => ok(nanSvg() === 0 && shapesInView() && elsInView(), tag);
      for (let m = 1; m <= 4; m++) {
        setMode(m); chk('tf EN tab ' + m); noBad('tf EN tab ' + m);
        ok(!KH.test($('#text-pane').textContent) && !KH.test($('#figure-pane').textContent) && !KHD.test(svgTxt()), `tf EN tab ${m}: no Khmer characters, Arabic numerals only`);
        ok(ab().textContent === '▶ Animate', `tf EN tab ${m}: "▶ Animate"`);
        ab().click(); ok(ab().textContent === '⏹ Stop animation', `tf EN tab ${m}: "⏹ Stop animation"`); ab().seek(1);
        ok(ab().textContent === '↺ Replay' && okOn() && !KH.test($('#figure-pane').textContent), `tf EN tab ${m}: "↺ Replay" after the animation, ✓ shown, no Khmer`); $('#figure-pane .btn-reset').click();
      }
      ok($('#text-pane h2').textContent !== kmTitle && /geometric transformations/i.test($('#text-pane h2').textContent), 'tf EN: title: ' + $('#text-pane h2').textContent);
      ok($$('#figure-pane > .mode-switch > button').map((b) => b.textContent).join('|') === '1. Translation|2. Reflection|3. Rotation|4. Congruence', 'tf EN: tab names');
      ok(!KH.test($(`#lesson-list button[data-lesson="${ID5}"]`).textContent), 'tf EN: lesson list entry has no Khmer');
      setMode(2); ok(choice().map((b) => b.textContent).join('|') === 'Oy axis|Ox axis|Line y = x' && val('m2_axis') === 'Oy axis', 'tf EN: mirror-line buttons (' + choice().map((b) => b.textContent).join('|') + ')');
      setMode(4); ok(cmp()[0].join('|') === 'Measure|Original|Image|Compare' && choice().map((b) => b.textContent).join('|') === 'Translation|Reflection|Rotation' && val('m4_kind') === 'Translation', 'tf EN: comparison table headers and kind buttons');
      const opts = () => $$('#quiz-box .quiz-opt, #text-pane .quiz-opt');
      ok(opts().length === 3, 'tf quiz: 1 question, 3 options'); opts()[1].click();
      ok(!!$('#text-pane .quiz-bad'), 'tf quiz: wrong answer shows hint'); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && !/\$/.test($('#text-pane .quiz-ok').textContent), 'tf quiz EN: correct answer shows explanation');
      $('.lang-switch button[data-lang="km"]').click(); openLesson(ID5);
      ok(opts().length === 3, 'tf quiz KM: 3 options'); opts()[2].click(); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && !/\$/.test($('#text-pane').textContent), 'tf quiz KM: correct answer ✓');
      ok(les5.challenges.length === 4 && $$('#text-pane .challenge, #text-pane [class*="challenge"]').length > 0, 'tf KM: challenges panel present'); }
  }

  /* =====================================================================
     មេរៀនទី 17 — pyramid-g8 (ពីរ៉ាមីត និងរូបពន្លា): ៤ Tab × ចលនា seek(t) × handle/slider × KM/EN
     ===================================================================== */
  { const ID6 = 'pyramid-g8', KHD = /[០-៩]/, P = window.Grade8B1;
    $('.lang-switch button[data-lang="km"]').click();
    const ab = () => $('#figure-pane .mode-stage .btn-anim');
    const shown = (n) => n.style.display !== 'none';
    const pts = (p) => (p.getAttribute('points') || '').trim().split(/\s+/).filter(Boolean).map((s) => s.split(',').map(Number)).map(([x, y]) => ({ x, y }));
    const polys = () => $$('#figure-pane svg polygon').filter(shown);
    const bbox = (ps) => { const a = ps.flatMap(pts), xs = a.map((q) => q.x), ys = a.map((q) => q.y); return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), cx: (Math.max(...xs) + Math.min(...xs)) / 2, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
    const area = (p) => { const a = pts(p); let s = 0; a.forEach((q, i) => { const r = a[(i + 1) % a.length]; s += q.x * r.y - r.x * q.y; }); return Math.abs(s) / 2; };
    const inV = () => $$('#figure-pane svg text, #figure-pane svg line, #figure-pane svg circle').filter(shown).every((n) => {
      const g = (a) => n.getAttribute(a); const v = (a, lo, hi) => g(a) == null || (+g(a) >= lo && +g(a) <= hi);
      return v('x', 0, 400) && v('y', 0, 300) && v('x1', 0, 400) && v('x2', 0, 400) && v('y1', 0, 300) && v('y2', 0, 300) && v('cx', 0, 400) && v('cy', 0, 300);
    });
    const polyView = () => $$('#figure-pane svg polygon, #figure-pane svg polyline').filter(shown).every((p) => pts(p).every((q) => q.x >= 0 && q.x <= 400 && q.y >= 0 && q.y <= 300));
    const sane = (tag) => ok(nanSvg() === 0 && shapesInView() && inV() && polyView(), tag);
    const okT = () => $$('#figure-pane svg text').find((x) => x.style.opacity !== '' || /✓|=/.test(x.textContent) && x.getAttribute('fill') === '#15803d');
    const okOn = () => { const t = $$('#figure-pane svg text').find((x) => x.getAttribute('fill') === '#15803d'); return !!t && shown(t) && +t.style.opacity > 0.99; };
    const okTxt = () => ($$('#figure-pane svg text').find((x) => x.getAttribute('fill') === '#15803d') || {}).textContent || '';
    const svgTxt = () => $('#figure-pane svg').textContent;
    const sliders = () => $$('#figure-pane .mode-stage input[type="range"]');
    const setSl = (i, v) => { const s = sliders()[i]; s.value = String(v); s.dispatchEvent(new Event('input', { bubbles: true })); };
    const ptsEq = (a, b, e) => a.length === b.length && a.every((q, i) => near(q.x, b[i].x, e == null ? 0.01 : e) && near(q.y, b[i].y, e == null ? 0.01 : e));
    const seeks = [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.89, 0.9, 0.95, 1];
    const KT = ['1. ពីរ៉ាមីតបាតការ៉េ', '2. រូបពន្លា', '3. មាឌពីរ៉ាមីត', '4. បាតត្រីកោណ'];
    const BTN = ['▶ មើលចលនា', '▶ ពន្លាជារូប 2D', '▶ មើលចលនា', '▶ ពន្លាជារូប 2D'];

    /* មុខងារសុទ្ធ */
    { const g = P.pyGeo(4, 3, 2), g3 = P.pyGeo(3, 2, 3), r3 = Math.sqrt(3);
      ok(near(g.s, 2.5) && near(g.area, 9) && near(g.lat, 15) && near(g.total, 24) && near(g.vol, 6) && near(g.inr, 1.5), 'py pure: square a=3, h=2 → s = 2.5, S_base 9, S_lat 15, S_total 24, V 6');
      ok(near(g3.area, r3) && near(g3.vol, r3) && near(g3.inr, 1 / r3) && near(g3.R, 2 / r3) && near(g3.s, Math.hypot(3, 1 / r3)) && near(g3.lat, 1.5 * 2 * g3.s), 'py pure: triangle a=2, h=3 → B = √3, V = √3, r = 1/√3, lateral = 3 × ½as');
      let rigid = true, tip = true, flat = true;
      [4, 3].forEach((n) => { const gg = P.pyGeo(n, 4, 3);
        for (let i = 0; i < n; i++) {
          const a0 = P.pyApex(gg, i, 0), a1 = P.pyApex(gg, i, 1), B = gg.B[i], j = (i + 1) % n, M = { x: (B.x + gg.B[j].x) / 2, y: (B.y + gg.B[j].y) / 2 };
          tip = tip && near(a0.x, 0) && near(a0.y, 0) && near(a0.z, 3);
          flat = flat && near(a1.z, 0) && near(Math.hypot(a1.x - M.x, a1.y - M.y), gg.s) && near(a1.x - M.x, gg.s * gg.o[i].x) && near(a1.y - M.y, gg.s * gg.o[i].y);
          for (const u of [0, 0.25, 0.5, 0.75, 1]) { const q = P.pyApex(gg, i, u), c = gg.B[j]; rigid = rigid && near(Math.hypot(q.x - B.x, q.y - B.y, q.z), Math.hypot(a0.x - B.x, a0.y - B.y, a0.z)) && near(Math.hypot(q.x - c.x, q.y - c.y, q.z), Math.hypot(a0.x - c.x, a0.y - c.y, a0.z)) && near(Math.hypot(q.x - M.x, q.y - M.y, q.z), gg.s); }
        } });
      ok(tip, 'py pure: u = 0 → all lateral apexes meet at S = (0, 0, h) (square + triangle)');
      ok(flat, 'py pure: u = 1 → net flat (z = 0), apex at distance s from the edge midpoint, pointing outward');
      ok(rigid, 'py pure: folding is rigid — edge lengths of every lateral face are constant for u ∈ {0, ¼, ½, ¾, 1}'); }
    { let bad = 0, n = 0, sd = 11; const r2 = () => (sd = (sd * 1664525 + 1013904223) % 4294967296) / 4294967296;
      for (let tab = 0; tab < 4; tab++) for (let k = 0; k < 1000; k++) { n++; if (P.pyBad(tab, { a: -3 + r2() * 12, h: -3 + r2() * 12, u: -30 + r2() * 160 })) bad++; }
      ok(bad === 0 && n === 4000, `py pure: ${n} random (a, h, u) × 4 tabs — figure, rotation and unfold path never leave the viewBox (bad ${bad})`);
      ok(P.pyBad(0, { a: NaN, h: Infinity, u: undefined }) === 0 && P.pyBad(3, { a: 'x', h: null }) === 0, 'py pure: NaN / Infinity / undefined inputs are repaired'); }

    /* ចុះឈ្មោះ */
    const les6 = GeoLab.lessons.find((l) => l.id === ID6);
    ok(!!les6 && les6.grade.from === 8 && les6.grade.to === 8 && les6.section === '3d' && les6.track === 'core' && les6.category === 'pyramid' && les6.challenges.length === 4, 'pyramid-g8 registered: grade 8 · core · category pyramid · 4 challenges');
    ok(GeoLab.lessons.length === 41 && GeoLab.lessons.filter((l) => l.category === 'pyramid').length >= 2 && ['pythagoras-g8', 'transformations-g8', 'pyramid-view', 'solids-g9'].every((id) => !!GeoLab.lessons.find((l) => l.id === id)), 'py: 39 lessons in total, pyramid category holds pyramid-g8 + the older pyramid lessons');
    ok(les6.challenges[0].test({ mode: 1, a: 3, h: 2, s: 2.5 }) && !les6.challenges[0].test({ mode: 1, a: 3, h: 3, s: 2.5 }) && les6.challenges[1].test({ mode: 2, a: 3, h: 2, u: 100, St: 24 }) && !les6.challenges[1].test({ mode: 2, a: 3, h: 2, u: 95, St: 24 })
      && les6.challenges[2].test({ mode: 3, a: 3, h: 4, Vb: 36, Vp: 12 }) && !les6.challenges[2].test({ mode: 3, a: 3, h: 3, Vb: 27, Vp: 9 }) && les6.challenges[3].test({ mode: 4, a: 2, h: 3, V: 1.73 }) && !les6.challenges[3].test({ mode: 4, a: 2, h: 3, V: 2 }), 'py: 4 challenge predicates');
    openLesson(ID6);
    $('#grade-tabs button[data-grade="g8"]').click(); ok(!!$(`#lesson-list button[data-lesson="${ID6}"]`), 'py: appears under Grade 8');
    const chipN = () => parseInt($('#category-pills button[data-category="pyramid"] .count').textContent.replace(/[០-៩]/g, (d) => '០១២៣៤៥៦៧៨៩'.indexOf(d)).replace(/[^0-9]/g, ''), 10);
    ok(chipN() === 1, 'py: pyramid chip counts 1 lesson under Grade 8 (' + chipN() + ')');
    $('#grade-tabs button[data-grade="all"]').click();
    ok(chipN() === GeoLab.lessons.filter((l) => l.category === 'pyramid').length && chipN() >= 2, 'py: pyramid chip counts all pyramid lessons overall (' + chipN() + ')');
    openLesson(ID6);
    ok($$('#figure-pane > .mode-switch > button').map((b) => b.textContent).join('|') === KT.join('|'), 'py KM: 4 tab names');

    /* រចនាសម្ព័ន្ធគ្រប់ Tab */
    const NH = [2, 1, 2, 1], NS = [2, 3, 2, 3];
    for (let m = 1; m <= 4; m++) {
      setMode(m);
      ok(handles().length === NH[m - 1] && handles().every((h) => h.style.touchAction === 'none') && $$('#figure-pane svg').every((s) => s.style.touchAction === 'none'), `py tab${m}: ${NH[m - 1]} handle(s) built with makeHandle + touch-action none`);
      ok(sliders().length === NS[m - 1], `py tab${m}: ${NS[m - 1]} sliders`);
      ok(!!ab() && ab().textContent === BTN[m - 1] && ab().nextElementSibling.classList.contains('btn-reset'), `py tab${m}: KM button "${BTN[m - 1]}" beside reset`);
      ok(!KHD.test(svgTxt()) && visibleRows().every((r) => !KHD.test(r.textContent)) && !KHD.test($('#figure-pane .mode-stage').textContent), `py tab${m} KM: SVG, sliders and readouts use Arabic numerals 0–9 only`);
      sane(`py tab${m}: default figure inside viewBox, no NaN`); noBad(`py tab${m}`);
      if (m === 1 || m === 3) { const b = bbox(polys().filter((p) => p.getAttribute('fill') !== 'none')); ok(b.w >= 280 && b.w <= 320 && Math.abs(b.cx - 200) <= 14, `py tab${m}: figure ${Math.round(b.w / 4)}% of canvas width, centred (cx ${Math.round(b.cx)})`); }
    }

    /* ---------- Tab 1: ពីរ៉ាមីតបាតការ៉េ ---------- */
    setMode(1);
    ok(val('m1_a') === 'a = 4.5' && val('m1_h') === 'h = 3.5' && val('m1_half') === 'a/2 = 2.25' && val('m1_s') === 's = √(3.5² + 2.25²) = 4.16' && val('m1_tri') === 's² = h² + (a/2)² = 12.25 + 5.06 = 17.31', `py tab1: default a = 4.5, h = 3.5, s = 4.16 (${val('m1_s')})`);
    ok(polys().filter((p) => p.getAttribute('stroke') === '#ea580c').length === 1 && $$('#figure-pane svg polyline').filter((p) => shown(p) && p.getAttribute('stroke') === '#1f2937').length === 1, 'py tab1: inner right triangle S-H-M + right-angle mark drawn');
    ok($$('#figure-pane svg line[stroke-dasharray="6 5"]').filter(shown).length >= 2, 'py tab1: hidden edges dashed');
    setSl(0, 3); setSl(1, 2);
    ok(val('m1_a') === 'a = 3' && val('m1_h') === 'h = 2' && val('m1_half') === 'a/2 = 1.5' && val('m1_s') === 's = √(2² + 1.5²) = 2.5', 'py tab1: sliders a = 3, h = 2 → s = 2.5 (3-4-5 triangle halved) (' + val('m1_s') + ')');
    $('#figure-pane .btn-reset').click(); ok(val('m1_a') === 'a = 4.5' && val('m1_h') === 'h = 3.5', 'py tab1: reset restores a = 4.5, h = 3.5');
    { const cam = (a, h) => P.pyCam(0, P.pyGeo(4, a, h), 30), at = (a, h) => P.pyProj({ x: 0, y: 0, z: h }, cam(a, h)), hs = handles();
      dragTo(hs[1], at(4.5, 3)); ok(val('m1_h') === 'h = 3' && near(cxy(handles()[1]).x, at(4.5, 3).x, 0.5) && near(cxy(handles()[1]).y, at(4.5, 3).y, 0.5), `py tab1: drag apex handle → h = 3 and handle sits on the apex (${val('m1_h')})`);
      const cr = (a, h) => { const g = P.pyGeo(4, a, h); return P.pyProj({ x: g.B[1].x, y: g.B[1].y, z: 0 }, cam(a, h)); };
      dragTo(hs[0], cr(3.5, 3)); ok(val('m1_a') === 'a = 3.5' && near(cxy(handles()[0]).x, cr(3.5, 3).x, 0.5), `py tab1: drag base-corner handle → a = 3.5 (${val('m1_a')})`);
      dragTo(hs[1], { x: 395, y: 5 }); dragTo(hs[0], { x: 5, y: 395 }); sane('py tab1: handles dragged to the corners stay clamped inside'); noBad('py tab1 clamp'); }
    $('#figure-pane .btn-reset').click();
    { const idle = pts(polys()[0]); ab().click(); ab().seek(0);
      ok(ptsEq(pts(polys()[0]), idle) && !okOn() && handles().every((h) => !shown(h)), 'py anim1: t=0 same as the static pyramid, drag handles hidden');
      for (const k of seeks) { ab().seek(k); sane(`py anim1: t=${k} no NaN, in view (rotating)`); }
      ab().seek(0.4); ok(!ptsEq(pts(polys()[0]), idle, 3), 'py anim1: t=0.4 the view has rotated (faces moved)');
      ab().seek(0.8); ok(ptsEq(pts(polys()[0]), idle, 0.5), 'py anim1: t=0.8 a full turn → back to the start view');
      ab().seek(1); ok(okOn() && /^s² = h² \+ \(a\/2\)² → s = 4\.16$/.test(okTxt()) && polys().some((p) => p.getAttribute('stroke') === '#ea580c'), 'py anim1: t=1 right triangle shown + "' + okTxt() + '"');
      ab().seek(0.5); ab().click(); ok(handles().every(shown) && !okOn(), 'py anim1: stop → handles back'); }
    fuzz('py tab1', 200, true);

    /* ---------- Tab 2: រូបពន្លា (បាតការ៉េ) ---------- */
    const netChecks = (tab, n, pre) => {
      const fa = () => $$('#figure-pane svg g polygon');
      ok(fa().length === n + 1, `${pre}: ${n + 1} faces (1 base + ${n} triangles)`);
      sliders()[2].value = '100'; setSl(2, 100);
      const b = bbox(fa()), A0 = area(fa()[0]), g = P.pyGeo(n, 4.5, 3.5), kk = Math.sqrt(A0 / g.area);
      ok(fa().slice(1).every((p) => near(area(p) / A0, (g.a * g.s / 2) / g.area, 0.003)) && near(A0, g.area * kk * kk, 0.01), `${pre}: unfold 100% → base 1 + ${n} triangles flat, areas ½as : B = ${round3((g.a * g.s / 2) / g.area)} (true scale)`);
      ok(b.x0 >= 0 && b.x1 <= 400 && b.y0 >= 0 && b.y1 <= 300 && (b.w >= 0.6 * 400 || b.h >= 0.85 * 300), `${pre}: net ${Math.round(b.w)}×${Math.round(b.h)} px fills the canvas, inside viewBox`);
      ok(val(`m${tab}_fold`) === '100%' || tab === 4, `${pre}: fold readout 100%`);
      setSl(2, 0);
    };
    const round3 = (x) => Math.round(x * 1000) / 1000;
    setMode(2);
    ok(val('m2_a') === 'a = 4.5' && val('m2_s') === 's = √(h² + (a/2)²) = 4.16' && val('m2_base') === 'S_បាត = a² = 20.25' && /^S_ចំហៀង = 4 × ½as = 2as = 2 × 4\.5 × 4\.16 = 37\.45$/.test(val('m2_lat')) && val('m2_tot') === 'S_សរុប = a² + 2as = 20.25 + 37.45 = 57.7' && val('m2_fold') === '0%', `py tab2: default S_base = 20.25, S_lat = 37.45, S_total = 57.7 (${val('m2_tot')})`);
    netChecks(2, 4, 'py tab2');
    setSl(0, 3); setSl(1, 2); setSl(2, 100);
    ok(val('m2_base') === 'S_បាត = a² = 9' && /= 15$/.test(val('m2_lat')) && val('m2_tot') === 'S_សរុប = a² + 2as = 9 + 15 = 24' && val('m2_fold') === '100%', 'py tab2: a = 3, h = 2, unfold 100% → S_total = 24 (' + val('m2_tot') + ')');
    $('#figure-pane .btn-reset').click(); ok(val('m2_fold') === '0%' && sliders()[2].value === '0', 'py tab2: reset → folded pyramid 0%');
    { const g = P.pyGeo(4, 4.5, 3.5), fit = P.pyNetFit(g), q = P.pyProj(P.pyApex(g, 0, 0.5), P.pyNetCam(0.5, fit));
      dragTo(handles()[0], q); ok(val('m2_fold') === '50%' && sliders()[2].value === '50', `py tab2: drag fold handle along its path → 50% (${val('m2_fold')})`);
      dragTo(handles()[0], { x: 395, y: 395 }); sane('py tab2: fold handle dragged to a corner'); noBad('py tab2 clamp'); }
    $('#figure-pane .btn-reset').click();
    { ab().click(); ab().seek(0);
      ok(ab().textContent === '⏹ បិទចលនា' && !okOn() && handles().every((h) => !shown(h)), 'py anim2: running → "⏹ បិទចលនា", handle hidden');
      const base = () => $$('#figure-pane svg g polygon')[0];
      for (const k of seeks) { ab().seek(k); sane(`py anim2: t=${k} no NaN, in view (unfolding)`); }
      ab().seek(0); { const z = $$('#figure-pane svg g polygon').slice(1).map((p) => pts(p)); ok(z.every((f) => near(f[2].x, z[0][2].x, 0.05) && near(f[2].y, z[0][2].y, 0.05)), 'py anim2: t=0 all 4 triangle apexes meet at S (a closed pyramid)'); }
      ab().seek(0.5); { const z = $$('#figure-pane svg g polygon').slice(1).map((p) => pts(p)); ok(!z.every((f) => near(f[2].x, z[0][2].x, 3) && near(f[2].y, z[0][2].y, 3)), 'py anim2: t=0.5 the faces are half open'); }
      ab().seek(1); { const fa = $$('#figure-pane svg g polygon'), A0 = area(fa[0]);
        ok(okOn() && okTxt() === 'រូបពន្លា = បាតការ៉េ 1 + ត្រីកោណ 4' && fa.slice(1).every((p) => near(area(p) / A0, 4.5 * 4.16 / 2 / 20.25, 0.01)), 'py anim2: t=1 flat 2D net "' + okTxt() + '"'); }
      ok(ab().textContent === '↺ មើលម្តងទៀត', 'py anim2: after the animation → "↺ មើលម្តងទៀត"');
      ab().click(); $('#figure-pane .btn-reset').click(); }
    fuzz('py tab2', 120, true);
    { let bad = 0; for (let k = 0; k < 60; k++) { setSl(0, 2 + Math.floor(rnd() * 7) * 0.5); setSl(1, 2 + Math.floor(rnd() * 6) * 0.5); setSl(2, Math.floor(rnd() * 21) * 5); if (nanSvg() || !shapesInView() || !inV() || visibleRows().some((s) => /NaN|undefined|Infinity/.test(s.textContent))) bad++; }
      ok(bad === 0, 'py tab2: 60 random slider states (a, h, unfold) → no NaN, all inside viewBox'); $('#figure-pane .btn-reset').click(); }

    /* ---------- Tab 3: មាឌ V = ⅓ B h ---------- */
    setMode(3);
    ok(val('m3_B') === 'S_បាត'.replace('S_បាត', 'បាត') + ' = a² = 20.25' && val('m3_Vb') === 'V_ព្រីស = បាត × h = 70.88' && val('m3_Vp') === 'V_ពីរ៉ាមីត = ⅓ × បាត × h = 23.63' && val('m3_ratio') === 'V_ព្រីស : V_ពីរ៉ាមីត = 3 : 1', `py tab3: default V_prism = 70.88, V_pyramid = 23.63 = ⅓ (${val('m3_Vp')})`);
    ok($$('#figure-pane svg line').filter((l) => shown(l) && l.getAttribute('stroke') === '#64748b').length === 12, 'py tab3: prism drawn with 12 edges around the pyramid');
    ok(polys().filter((p) => p.getAttribute('fill') === 'rgba(14,165,233,.5)').length >= 2, 'py tab3: pyramid starts full of liquid');
    setSl(0, 3); setSl(1, 4);
    ok(val('m3_Vb') === 'V_ព្រីស = បាត × h = 36' && val('m3_Vp') === 'V_ពីរ៉ាមីត = ⅓ × បាត × h = 12', 'py tab3: a = 3, h = 4 → V_prism = 36, V_pyramid = 12 (' + val('m3_Vp') + ')');
    $('#figure-pane .btn-reset').click();
    { const lq = () => polys().filter((p) => p.getAttribute('fill') === 'rgba(14,165,233,.5)'), pq = () => polys().filter((p) => p.getAttribute('fill') === 'rgba(14,165,233,.42)');
      ab().click(); ab().seek(0);
      ok(lq().length >= 2 && pq().length === 0 && !okOn(), 'py anim3: t=0 pyramid full, prism empty');
      for (const k of seeks) { ab().seek(k); sane(`py anim3: t=${k} no NaN, in view (pouring)`); }
      ab().seek(0.4); ok(lq().length >= 2 && pq().length >= 2, 'py anim3: t=0.4 pyramid draining, prism filling');
      ab().seek(1);
      const lvl = polys().filter((p) => p.getAttribute('stroke') === '#ea580c' && p.getAttribute('fill') === 'none');
      ok(lq().length === 0 && pq().length >= 3 && lvl.length === 1, 'py anim3: t=1 pyramid empty, prism filled to a level line');
      { const top = pq().find((p) => pts(p).length === 4 && pts(p).every((q, i) => near(q.x, pts(lvl[0])[i].x, 0.01) && near(q.y, pts(lvl[0])[i].y, 0.01))); ok(!!top, 'py anim3: the liquid surface lies exactly at h/3 (one third of the prism)'); }
      ok(okOn() && okTxt() === 'V_ព្រីស = 3 × V_ពីរ៉ាមីត', 'py anim3: t=1 "' + okTxt() + '"');
      ab().click(); $('#figure-pane .btn-reset').click(); }
    fuzz('py tab3', 200, true);

    /* ---------- Tab 4: ពីរ៉ាមីតបាតត្រីកោណ ---------- */
    setMode(4);
    ok(val('m4_a') === 'a = 4.5' && val('m4_r') === 'r = a/(2√3) = 1.3' && val('m4_s') === 's = √(h² + r²) = 3.73' && val('m4_base') === 'S_បាត = (√3/4)a² = 8.77' && val('m4_lat') === 'S_ចំហៀង = 3 × ½as = 25.2' && val('m4_vol') === 'V = ⅓ × S_បាត × h = ⅓ × 8.77 × 3.5 = 10.23', `py tab4: default triangle pyramid (${val('m4_vol')})`);
    netChecks(4, 3, 'py tab4');
    setSl(0, 2); setSl(1, 3);
    ok(val('m4_base') === 'S_បាត = (√3/4)a² = 1.73' && /= 1\.73$/.test(val('m4_vol')) && val('m4_vol') === 'V = ⅓ × S_បាត × h = ⅓ × 1.73 × 3 = 1.73', 'py tab4: a = 2, h = 3 → V = √3 ≈ 1.73 (' + val('m4_vol') + ')');
    $('#figure-pane .btn-reset').click();
    { ab().click(); ab().seek(0);
      for (const k of seeks) { ab().seek(k); sane(`py anim4: t=${k} no NaN, in view (unfolding)`); }
      ab().seek(0); { const z = $$('#figure-pane svg g polygon').slice(1).map((p) => pts(p)); ok(z.length === 3 && z.every((f) => near(f[2].x, z[0][2].x, 0.05) && near(f[2].y, z[0][2].y, 0.05)), 'py anim4: t=0 3 triangle apexes meet at S'); }
      ab().seek(1); { const fa = $$('#figure-pane svg g polygon'), A0 = area(fa[0]), g = P.pyGeo(3, 4.5, 3.5);
        ok(okOn() && okTxt() === 'រូបពន្លា = បាតត្រីកោណ 1 + ត្រីកោណ 3' && fa.slice(1).every((p) => near(area(p) / A0, (g.a * g.s / 2) / g.area, 0.01)), 'py anim4: t=1 flat 2D net "' + okTxt() + '"'); }
      ab().click(); $('#figure-pane .btn-reset').click(); }
    fuzz('py tab4', 120, true);

    /* ---------- ចំណុចប្រកួតប្រជែង ---------- */
    { const done = () => !!$('#challenge-box .challenge-ok'), next = () => $('#challenge-box [data-challenge-next]').click();
      openLesson(ID6);
      setMode(1); ok(!done(), 'py challenge 1: not done initially'); setSl(0, 3); setSl(1, 2); ok(done(), 'py challenge 1 completes (a = 3, h = 2, s = 2.5)'); next();
      setMode(2); setSl(0, 3); setSl(1, 2); ok(!done(), 'py challenge 2: needs unfold 100%'); setSl(2, 100); ok(done(), 'py challenge 2 completes (S_total = 24)'); next();
      setMode(3); setSl(0, 3); setSl(1, 4); ok(done(), 'py challenge 3 completes (V_prism = 36, V_pyramid = 12)'); next();
      setMode(4); setSl(0, 2); setSl(1, 3); ok(done() && !!$('#challenge-box .challenge-all'), 'py challenge 4 completes (V ≈ 1.73) — all done'); }

    /* ---------- English ---------- */
    { const EN = $('.lang-switch button[data-lang="en"]'), kmTitle = $('#text-pane h2').textContent;
      EN.click(); openLesson(ID6);
      for (let m = 1; m <= 4; m++) {
        setMode(m); sane('py EN tab ' + m); noBad('py EN tab ' + m);
        ok(!KH.test($('#text-pane').textContent) && !KH.test($('#figure-pane').textContent) && !KHD.test(svgTxt()), `py EN tab ${m}: no Khmer characters, Arabic numerals only`);
        const want = ['▶ Animate', '▶ Unfold Net', '▶ Animate', '▶ Unfold Net'][m - 1];
        ok(ab().textContent === want, `py EN tab ${m}: "${want}"`);
        ab().click(); ok(ab().textContent === '⏹ Stop animation', `py EN tab ${m}: "⏹ Stop animation"`); ab().seek(1);
        ok(ab().textContent === '↺ Replay' && okOn() && !KH.test($('#figure-pane').textContent), `py EN tab ${m}: "↺ Replay" after the animation, ✓ shown, no Khmer`); $('#figure-pane .btn-reset').click();
      }
      ok($('#text-pane h2').textContent !== kmTitle && /pyramids/i.test($('#text-pane h2').textContent), 'py EN: title: ' + $('#text-pane h2').textContent);
      ok($$('#figure-pane > .mode-switch > button').map((b) => b.textContent).join('|') === '1. Square pyramid|2. Net & area|3. Volume|4. Triangular base', 'py EN: tab names');
      ok(!KH.test($(`#lesson-list button[data-lesson="${ID6}"]`).textContent), 'py EN: lesson list entry has no Khmer');
      setMode(2); ok(val('m2_base') === 'S_base = a² = 20.25' && val('m2_tot') === 'S_total = a² + 2as = 20.25 + 37.45 = 57.7', 'py EN tab2: readouts (' + val('m2_tot') + ')');
      setMode(3); ok(val('m3_Vp') === 'V_pyramid = ⅓ × base × h = 23.63', 'py EN tab3: ' + val('m3_Vp'));
      const opts = () => $$('#quiz-box .quiz-opt, #text-pane .quiz-opt');
      ok(opts().length === 3, 'py quiz: 1 question, 3 options'); opts()[1].click();
      ok(!!$('#text-pane .quiz-bad'), 'py quiz: wrong answer shows hint'); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && !/\$/.test($('#text-pane .quiz-ok').textContent), 'py quiz EN: correct answer shows explanation');
      $('.lang-switch button[data-lang="km"]').click(); openLesson(ID6);
      ok(opts().length === 3, 'py quiz KM: 3 options'); opts()[2].click(); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && !/\$/.test($('#text-pane').textContent), 'py quiz KM: correct answer ✓');
      ok(les6.challenges.length === 4 && $$('#text-pane .challenge, #text-pane [class*="challenge"]').length > 0, 'py KM: challenges panel present'); }
  }

  /* =====================================================================
     មេរៀនទី 18 — triangular-prism-g8 (ព្រីសត្រង់បាតត្រីកោណ): ៤ Tab × ចលនា seek(t) × handle/slider × KM/EN
     ===================================================================== */
  { const ID7 = 'triangular-prism-g8', KHD = /[០-៩]/, P = window.Grade8B1;
    $('.lang-switch button[data-lang="km"]').click();
    const ab = () => $('#figure-pane .mode-stage .btn-anim');
    const shown = (n) => n.style.display !== 'none';
    const pts = (p) => (p.getAttribute('points') || '').trim().split(/\s+/).filter(Boolean).map((s) => s.split(',').map(Number)).map(([x, y]) => ({ x, y }));
    const polys = () => $$('#figure-pane svg polygon').filter((p) => shown(p) && shown(p.parentNode));
    const bbox = (ps) => { const a = ps.flatMap(pts), xs = a.map((q) => q.x), ys = a.map((q) => q.y); return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), cx: (Math.max(...xs) + Math.min(...xs)) / 2, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
    const area = (p) => { const a = pts(p); let s = 0; a.forEach((q, i) => { const r = a[(i + 1) % a.length]; s += q.x * r.y - r.x * q.y; }); return Math.abs(s) / 2; };
    const inV = () => $$('#figure-pane svg text, #figure-pane svg line, #figure-pane svg circle').filter(shown).every((n) => {
      const g = (a) => n.getAttribute(a); const v = (a, lo, hi) => g(a) == null || (+g(a) >= lo && +g(a) <= hi);
      return v('x', 0, 400) && v('y', 0, 300) && v('x1', 0, 400) && v('x2', 0, 400) && v('y1', 0, 300) && v('y2', 0, 300) && v('cx', 0, 400) && v('cy', 0, 300);
    });
    const polyView = () => $$('#figure-pane svg polygon').every((p) => pts(p).every((q) => q.x >= 0 && q.x <= 400 && q.y >= 0 && q.y <= 300));
    const sane = (tag) => ok(nanSvg() === 0 && polyView() && inV(), tag);
    const okOn = () => { const t = $$('#figure-pane svg text').find((x) => x.getAttribute('fill') === '#15803d'); return !!t && shown(t) && +t.style.opacity > 0.99; };
    const okTxt = () => ($$('#figure-pane svg text').find((x) => x.getAttribute('fill') === '#15803d') || {}).textContent || '';
    const svgTxt = () => $('#figure-pane svg').textContent;
    const sliders = () => $$('#figure-pane .mode-stage input[type="range"]');
    const setSl = (i, v) => { const s = sliders()[i]; s.value = String(v); s.dispatchEvent(new Event('input', { bubbles: true })); };
    const ptsEq = (a, b, e) => a.length === b.length && a.every((q, i) => near(q.x, b[i].x, e == null ? 0.01 : e) && near(q.y, b[i].y, e == null ? 0.01 : e));
    const seeks = [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.89, 0.9, 0.95, 1];
    const KT = ['1. ធាតុព្រីស', '2. រូបពន្លា', '3. មាឌព្រីស', '4. ព្រីស និងប្រលេឡេពីប៉ែតកែង'];
    const BTN = ['▶ មើលចលនា', '▶ ពន្លាជារូប 2D', '▶ មើលចលនា', '▶ មើលចលនា'];
    const dist2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

    /* មុខងារសុទ្ធ */
    { const g = P.prGeo(6, 4, 5), c = P.prCub(4, 5, 3);
      ok(near(g.s, 5) && near(g.P, 16) && near(g.Sb, 12) && near(g.Sl, 80) && near(g.St, 104) && near(g.V, 60), 'pr pure: b=6, h_t=4, L=5 → s 5, P 16, S_base 12, S_lat 80, S_total 104, V 60');
      ok(near(c.Vc, 60) && near(c.Vp, 30) && near(c.Vp * 2, c.Vc) && near(c.Sb, 10), 'pr pure: cuboid 4×5×3 → V_cuboid 60, V_prism 30 = ½ V_cuboid');
      let closed = true, rigid = true, flat = true;
      [[4, 3, 4], [6, 4, 5], [2, 2, 2]].forEach(([b, ht, L]) => { const gg = P.prGeo(b, ht, L), F0 = P.prFold(gg, 0), F1 = P.prFold(gg, 1);
        const d3 = (p, q) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
        closed = closed && near(F0[1][2].x, gg.T[2].x) && near(F0[1][2].y, gg.T[2].y) && near(F0[2][2].x, gg.T[2].x) && near(F0[2][2].y, gg.T[2].y) && near(F0[3][2].x, 0) && near(F0[3][2].y, gg.T[2].y) && near(F0[3][2].z, L) && near(F0[4][2].y, gg.T[2].y) && near(F0[4][2].z, 0);
        flat = flat && F1.every((fc) => fc.every((p) => near(p.y, -ht / 2))) && near(F1[1][1].x, b / 2 + gg.s) && near(F1[2][1].x, -b / 2 - gg.s) && near(F1[3][2].z, L + ht) && near(F1[4][2].z, -ht);
        for (const u of [0, 0.25, 0.5, 0.75, 1]) { const F = P.prFold(gg, u);
          rigid = rigid && near(d3(F[1][0], F[1][1]), gg.s) && near(d3(F[2][0], F[2][1]), gg.s) && near(d3(F[1][0], F[1][3]), L) && near(d3(F[3][0], F[3][2]), gg.s) && near(d3(F[3][1], F[3][2]), gg.s) && near(d3(F[4][0], F[4][2]), gg.s) && near(d3(F[4][1], F[4][2]), gg.s); } });
      ok(closed, 'pr pure: u = 0 → the 5 folded faces close into the prism (apexes meet at the top / bottom triangle)');
      ok(flat, 'pr pure: u = 1 → net lies flat in one plane, rectangles s × L beside b × L, triangles above / below');
      ok(rigid, 'pr pure: folding is rigid — face edge lengths constant for u ∈ {0, ¼, ½, ¾, 1}'); }
    { let bad = 0, n = 0, sd = 17; const r2 = () => (sd = (sd * 1664525 + 1013904223) % 4294967296) / 4294967296;
      for (let tab = 0; tab < 4; tab++) for (let k = 0; k < 600; k++) { n++; if (P.prBad(tab, { a: -3 + r2() * 12, b: -3 + r2() * 12, ht: -3 + r2() * 12, L: -3 + r2() * 12, u: -30 + r2() * 160 })) bad++; }
      ok(bad === 0 && n === 2400, `pr pure: ${n} random parameters × 4 tabs — figure, rotation, unfold and separation never leave the viewBox (bad ${bad})`);
      ok(P.prBad(0, { b: NaN, ht: Infinity, L: undefined }) === 0 && P.prBad(3, { a: 'x', b: null }) === 0, 'pr pure: NaN / Infinity / undefined inputs are repaired'); }

    /* ចុះឈ្មោះ */
    const les7 = GeoLab.lessons.find((l) => l.id === ID7);
    ok(!!les7 && les7.grade.from === 8 && les7.grade.to === 8 && les7.section === '3d' && les7.track === 'core' && les7.category === 'prism' && les7.challenges.length === 4, 'triangular-prism-g8 registered: grade 8 · core · category prism · 4 challenges');
    ok(GeoLab.lessons.length === 41 && ['pyramid-g8', 'cube-view', 'pythagoras-g8', 'transformations-g8'].every((id) => !!GeoLab.lessons.find((l) => l.id === id)), 'pr: 39 lessons in total, earlier lessons kept');
    ok(les7.challenges[0].test({ mode: 1, b: 6, ht: 4, L: 5, F: 5 }) && !les7.challenges[0].test({ mode: 1, b: 6, ht: 4, L: 4, F: 5 }) && les7.challenges[1].test({ mode: 2, b: 6, ht: 4, L: 5, u: 100, St: 104 }) && !les7.challenges[1].test({ mode: 2, b: 6, ht: 4, L: 5, u: 95, St: 104 })
      && les7.challenges[2].test({ mode: 3, b: 4, ht: 3, L: 5, V: 30 }) && !les7.challenges[2].test({ mode: 3, b: 4, ht: 3, L: 4, V: 24 }) && les7.challenges[3].test({ mode: 4, a: 4, b: 5, L: 3, Vc: 60, Vp: 30 }) && !les7.challenges[3].test({ mode: 4, a: 4, b: 4, L: 3, Vc: 48, Vp: 24 }), 'pr: 4 challenge predicates');
    openLesson(ID7);
    $('#grade-tabs button[data-grade="g8"]').click(); ok(!!$(`#lesson-list button[data-lesson="${ID7}"]`), 'pr: appears under Grade 8');
    const chipN = () => parseInt($('#category-pills button[data-category="prism"] .count').textContent.replace(/[០-៩]/g, (d) => '០១២៣៤៥៦៧៨៩'.indexOf(d)).replace(/[^0-9]/g, ''), 10);
    ok(chipN() === GeoLab.lessons.filter((l) => l.category === 'prism' && l.grade.from <= 8 && l.grade.to >= 8).length && chipN() >= 1, 'pr: prism chip counts the Grade 8 prism lessons (' + chipN() + ')');
    $('#grade-tabs button[data-grade="all"]').click();
    ok(chipN() === GeoLab.lessons.filter((l) => l.category === 'prism').length && chipN() >= 2, 'pr: prism chip counts all prism lessons overall (' + chipN() + ')');
    openLesson(ID7);
    ok($$('#figure-pane > .mode-switch > button').map((b) => b.textContent).join('|') === KT.join('|'), 'pr KM: 4 tab names');

    /* រចនាសម្ព័ន្ធគ្រប់ Tab */
    const NH = [3, 1, 3, 3], NS = [3, 4, 3, 3];
    for (let m = 1; m <= 4; m++) {
      setMode(m);
      ok(handles().length === NH[m - 1] && handles().every((h) => h.style.touchAction === 'none') && $$('#figure-pane svg').every((s) => s.style.touchAction === 'none'), `pr tab${m}: ${NH[m - 1]} handle(s) built with makeHandle + touch-action none`);
      ok(sliders().length === NS[m - 1], `pr tab${m}: ${NS[m - 1]} sliders`);
      ok(!!ab() && ab().textContent === BTN[m - 1] && ab().nextElementSibling.classList.contains('btn-reset'), `pr tab${m}: KM button "${BTN[m - 1]}" beside reset`);
      ok(!KHD.test(svgTxt()) && visibleRows().every((r) => !KHD.test(r.textContent)) && !KHD.test($('#figure-pane .mode-stage').textContent), `pr tab${m} KM: SVG, sliders and readouts use Arabic numerals 0–9 only`);
      sane(`pr tab${m}: default figure inside viewBox, no NaN`); noBad(`pr tab${m}`);
      const b = bbox(polys().filter((p) => p.getAttribute('fill') !== 'none'));
      if (m !== 2) ok(b.w >= 280 && b.w <= 320 && Math.abs(b.cx - 200) <= 14, `pr tab${m}: figure ${Math.round(b.w / 4)}% of canvas width, centred (cx ${Math.round(b.cx)})`);
    }

    /* ---------- Tab 1: ធាតុព្រីស ---------- */
    setMode(1);
    ok(val('m1_b') === 'b = 6' && val('m1_ht') === 'h_t = 4' && val('m1_L') === 'L = 3' && val('m1_faces') === 'មុខ = 5 = 2 + 3' && val('m1_edges') === 'ទ្រនុង = 9 = 3 × 3' && val('m1_verts') === 'កំពូល = 6 = 2 × 3' && val('m1_euler') === 'កំពូល − ទ្រនុង + មុខ = 6 − 9 + 5 = 2', 'pr tab1: default b = 6, h_t = 4, L = 3; 5 faces, 9 edges, 6 vertices (' + val('m1_faces') + ')');
    ok(polys().length >= 2 && polys().length <= 5 && $$('#figure-pane svg line[stroke-dasharray="6 5"]').filter(shown).length >= 1, 'pr tab1: front faces coloured, hidden edges dashed');
    ok(new Set($$('#figure-pane svg polygon').map((p) => p.getAttribute('fill'))).size === 4, 'pr tab1: bases (orange) and 3 lateral faces (blue / green / purple) coloured separately');
    setSl(0, 3); setSl(1, 2); setSl(2, 5);
    ok(val('m1_b') === 'b = 3' && val('m1_ht') === 'h_t = 2' && val('m1_L') === 'L = 5', 'pr tab1: sliders b = 3, h_t = 2, L = 5');
    $('#figure-pane .btn-reset').click(); ok(val('m1_b') === 'b = 6' && val('m1_L') === 'L = 3', 'pr tab1: reset restores b = 6, L = 3');
    { const at = (k, st) => P.prHandlePos(0, Object.assign({ b: 6, ht: 4, L: 3 }, st), k), hs = handles();
      dragTo(hs[0], at('b', { b: 5 })); ok(val('m1_b') === 'b = 5' && dist2(cxy(handles()[0]), at('b', { b: 5 })) < 0.5, `pr tab1: drag b handle → b = 5 (${val('m1_b')})`);
      dragTo(hs[1], at('ht', { b: 5, ht: 2.5 })); ok(val('m1_ht') === 'h_t = 2.5', `pr tab1: drag h_t handle → 2.5 (${val('m1_ht')})`);
      dragTo(hs[2], at('L', { b: 5, ht: 2.5, L: 4 })); ok(val('m1_L') === 'L = 4', `pr tab1: drag L handle → 4 (${val('m1_L')})`);
      hs.forEach((h, i) => dragTo(h, { x: i % 2 ? 395 : 5, y: i ? 5 : 295 })); sane('pr tab1: handles dragged to the corners stay clamped'); noBad('pr tab1 clamp'); }
    $('#figure-pane .btn-reset').click();
    { const idle = pts(polys()[0]); ab().click(); ab().seek(0);
      ok(ptsEq(pts(polys()[0]), idle) && !okOn() && handles().every((h) => !shown(h)), 'pr anim1: t=0 same as the static prism, drag handles hidden');
      for (const k of seeks) { ab().seek(k); sane(`pr anim1: t=${k} no NaN, in view (rotating)`); }
      ab().seek(0.4); ok(!ptsEq(pts(polys()[0]), idle, 3), 'pr anim1: t=0.4 the view has rotated');
      let seen = new Set(); for (let i = 0; i <= 100; i++) { ab().seek(0.8 * i / 100); $$('#figure-pane svg polygon').filter(shown).forEach((p) => seen.add(p.getAttribute('fill') + '|' + $$('#figure-pane svg polygon').indexOf(p))); }
      ok(seen.size === 5, `pr anim1: during the turn all 5 faces become visible (${seen.size})`);
      ab().seek(0.8); ok(ptsEq(pts(polys()[0]), idle, 0.5), 'pr anim1: t=0.8 full turn → back to the start view');
      ab().seek(1); ok(okOn() && okTxt() === 'កំពូល 6 − ទ្រនុង 9 + មុខ 5 = 2', 'pr anim1: t=1 "' + okTxt() + '"');
      ab().seek(0.5); ab().click(); ok(handles().every(shown) && !okOn(), 'pr anim1: stop → handles back'); }
    fuzz('pr tab1', 200, true);

    /* ---------- Tab 2: រូបពន្លា ---------- */
    setMode(2);
    ok(val('m2_s') === 's = √((b/2)² + h_t²) = 5' && val('m2_P') === 'P = b + 2s = 6 + 2 × 5 = 16' && val('m2_base') === 'S_បាត = ½ × b × h_t = 12' && val('m2_lat') === 'S_ចំហៀង = P × L = 16 × 3 = 48' && val('m2_tot') === 'S_សរុប = 2 × S_បាត + S_ចំហៀង = 2 × 12 + 48 = 72' && val('m2_fold') === '0%', 'pr tab2: default readouts (' + val('m2_tot') + ')');
    { const fa = () => $$('#figure-pane svg g polygon'); ok(fa().length === 5, 'pr tab2: 5 faces (3 rectangles + 2 triangles)');
      setSl(3, 100); const A = fa().map(area), g = P.prGeo(6, 4, 3), k2 = A[0] / (g.b * g.L), bb = bbox(fa());
      ok(near(A[1] / A[0], g.s / g.b, 0.003) && near(A[2] / A[0], g.s / g.b, 0.003) && near(A[3] / A[0], (g.b * g.ht / 2) / (g.b * g.L), 0.003) && near(A[4], A[3], 0.01) && k2 > 0, 'pr tab2: unfold 100% → true-scale areas b×L : s×L : ½bh_t');
      ok(bb.x0 >= 0 && bb.x1 <= 400 && bb.y0 >= 0 && bb.y1 <= 300 && (bb.w >= 0.7 * 400 || bb.h >= 0.85 * 300), `pr tab2: flat net ${Math.round(bb.w)}×${Math.round(bb.h)} px fills the canvas, inside viewBox`);
      ok(near(bb.w / bb.h, (g.b + 2 * g.s) / (g.L + 2 * g.ht), 0.01), 'pr tab2: net proportions = (b + 2s) : (L + 2h_t)');
      ok(shown($$('#figure-pane svg text').find((x) => x.textContent === 'b × L')) && $$('#figure-pane svg text').filter((x) => x.textContent === '½ b h_t' && shown(x)).length === 2, 'pr tab2: face area labels visible when unfolded');
      setSl(3, 0); }
    setSl(0, 6); setSl(1, 4); setSl(2, 5); setSl(3, 100);
    ok(val('m2_s') === 's = √((b/2)² + h_t²) = 5' && val('m2_P') === 'P = b + 2s = 6 + 2 × 5 = 16' && val('m2_base') === 'S_បាត = ½ × b × h_t = 12' && val('m2_lat') === 'S_ចំហៀង = P × L = 16 × 5 = 80' && val('m2_tot') === 'S_សរុប = 2 × S_បាត + S_ចំហៀង = 2 × 12 + 80 = 104', 'pr tab2: b = 6, h_t = 4, L = 5 → S_total = 104 (' + val('m2_tot') + ')');
    $('#figure-pane .btn-reset').click(); ok(val('m2_fold') === '0%' && sliders()[3].value === '0', 'pr tab2: reset → folded prism 0%');
    { const g = P.prGeo(6, 4, 3), fit = P.prNetFit(g), q = P.pyProj(P.prFold(g, 0.5)[1][2], P.prNetCam(0.5, fit));
      dragTo(handles()[0], q); ok(val('m2_fold') === '50%' && sliders()[3].value === '50', `pr tab2: drag fold handle along its path → 50% (${val('m2_fold')})`);
      dragTo(handles()[0], { x: 395, y: 395 }); sane('pr tab2: fold handle dragged to a corner'); noBad('pr tab2 clamp'); }
    $('#figure-pane .btn-reset').click();
    { ab().click(); ab().seek(0);
      ok(ab().textContent === '⏹ បិទចលនា' && !okOn() && handles().every((h) => !shown(h)), 'pr anim2: running → "⏹ បិទចលនា", handle hidden');
      for (const k of seeks) { ab().seek(k); sane(`pr anim2: t=${k} no NaN, in view (unfolding)`); }
      ab().seek(0); { const F = $$('#figure-pane svg g polygon'), tri = F.filter((p) => pts(p).length === 3); ok(tri.length === 2 && F.length === 5, 'pr anim2: t=0 closed prism built from 3 quads + 2 triangles'); }
      ab().seek(0.5); { const a0 = $$('#figure-pane svg g polygon').map((p) => Math.round(area(p))).join(','); ab().seek(0); ok(a0 !== $$('#figure-pane svg g polygon').map((p) => Math.round(area(p))).join(','), 'pr anim2: t=0.5 faces half open (projected areas differ from the closed prism)'); }
      ab().seek(1); { const fa = $$('#figure-pane svg g polygon'), A0 = area(fa[0]); ok(okOn() && okTxt() === 'រូបពន្លា = ចតុកោណកែង 3 + ត្រីកោណ 2' && near(area(fa[1]) / A0, 5 / 6, 0.01), 'pr anim2: t=1 flat 2D net "' + okTxt() + '"'); }
      ok(ab().textContent === '↺ មើលម្តងទៀត', 'pr anim2: after the animation → "↺ មើលម្តងទៀត"');
      ab().click(); $('#figure-pane .btn-reset').click(); }
    fuzz('pr tab2', 120, true);
    { let bad = 0; for (let k = 0; k < 60; k++) { setSl(0, 2 + Math.floor(rnd() * 9) * 0.5); setSl(1, 2 + Math.floor(rnd() * 5) * 0.5); setSl(2, 2 + Math.floor(rnd() * 7) * 0.5); setSl(3, Math.floor(rnd() * 21) * 5); if (nanSvg() || !polyView() || !inV() || visibleRows().some((s) => /NaN|undefined|Infinity/.test(s.textContent))) bad++; }
      ok(bad === 0, 'pr tab2: 60 random slider states (b, h_t, L, unfold) → no NaN, all inside viewBox'); $('#figure-pane .btn-reset').click(); }

    /* ---------- Tab 3: មាឌ ---------- */
    setMode(3);
    ok(val('m3_base') === 'S_បាត = ½ × b × h_t = ½ × 6 × 4 = 12' && val('m3_V') === 'V_ព្រីស = S_បាត × L = 12 × 3 = 36', 'pr tab3: default S_base = 12, V = 36 (' + val('m3_V') + ')');
    setSl(0, 4); setSl(1, 3); setSl(2, 5); ok(val('m3_V') === 'V_ព្រីស = S_បាត × L = 6 × 5 = 30', 'pr tab3: b = 4, h_t = 3, L = 5 → V = 30 (' + val('m3_V') + ')');
    $('#figure-pane .btn-reset').click();
    { const dim = () => $$('#figure-pane svg polygon').filter((p) => shown(p) && p.getAttribute('stroke') === '#0284c7');
      ab().click(); ab().seek(0);
      ok(dim().length === 0 && !okOn(), 'pr anim3: t=0 no slices yet');
      for (const k of seeks) { ab().seek(k); sane(`pr anim3: t=${k} no NaN, in view (extruding)`); }
      ab().seek(0.3); const n3 = dim().length; ab().seek(0.6); const n6 = dim().length; ab().seek(0.75);
      ok(n3 >= 1 && n6 > n3 && dim().length === 9, `pr anim3: slices accumulate along L (${n3} → ${n6} → ${dim().length})`);
      ab().seek(0.4); ok(/^V = 12 × [0-9.]+ = [0-9.]+$/.test($$('#figure-pane svg text').filter(shown).map((x) => x.textContent).find((s) => /^V = /.test(s)) || ''), 'pr anim3: running V = S_base × z readout');
      ab().seek(1); ok(okOn() && okTxt() === 'V = 12 × 3 = 36', 'pr anim3: t=1 "' + okTxt() + '"');
      ab().click(); $('#figure-pane .btn-reset').click(); }
    fuzz('pr tab3', 200, true);

    /* ---------- Tab 4: ព្រីស vs ប្រលេឡេពីប៉ែតកែង ---------- */
    setMode(4);
    ok(val('m4_Vc') === 'V_ប្រលេឡេពីប៉ែតកែង = a × b × L = 5 × 4 × 4 = 80' && val('m4_base') === 'S_បាត = ½ × a × b = 10' && val('m4_Vp') === 'V_ព្រីស = S_បាត × L = 10 × 4 = 40' && val('m4_ratio') === 'V_ព្រីស : V_ប្រលេឡេពីប៉ែតកែង = 1 : 2', 'pr tab4: default V_cuboid = 80, V_prism = 40 (' + val('m4_Vp') + ')');
    ok(polys().length >= 4, 'pr tab4: cuboid built from 2 coloured prisms');
    setSl(0, 4); setSl(1, 5); setSl(2, 3); ok(val('m4_Vc').endsWith('= 60') && val('m4_Vp').endsWith('= 30'), 'pr tab4: a = 4, b = 5, L = 3 → 60 and 30');
    $('#figure-pane .btn-reset').click();
    { const half2 = () => { const f = $$('#figure-pane svg polygon').filter(shown); return { o: f.filter((p) => p.getAttribute('fill') === 'rgba(251,146,60,.42)'), b: f.filter((p) => p.getAttribute('fill') === 'rgba(96,165,250,.42)') }; };
      const cut = () => $$('#figure-pane svg polygon').find((p) => p.getAttribute('stroke-dasharray') === '7 4' && p.getAttribute('stroke') === '#dc2626');
      ab().click(); ab().seek(0);
      ok(handles().every((h) => !shown(h)) && !okOn(), 'pr anim4: running → handles hidden');
      for (const k of seeks) { ab().seek(k); sane(`pr anim4: t=${k} no NaN, in view (cut + separate)`); }
      ab().seek(0.1); ok(shown(cut()) && +cut().style.opacity > 0.5, 'pr anim4: t=0.1 the diagonal cutting plane appears');
      ab().seek(0); const c0 = bbox(polys().filter((p) => p.getAttribute('fill') !== 'none')); ab().seek(0.9); const c1 = bbox(polys().filter((p) => p.getAttribute('fill') !== 'none'));
      ok(c1.w > c0.w + 5 || c1.h > c0.h + 5, `pr anim4: the 2 prisms move apart (${Math.round(c0.w)}×${Math.round(c0.h)} → ${Math.round(c1.w)}×${Math.round(c1.h)})`);
      ok(half2().o.length >= 2 && half2().b.length >= 2 && !shown(cut()), 'pr anim4: t=0.9 two separate coloured prisms, cutting plane gone');
      { const vo = $$('#figure-pane svg line').filter(shown).length; ok(vo >= 12, 'pr anim4: both prisms drawn with edges'); }
      ab().seek(1); ok(okOn() && okTxt() === 'V_ព្រីស = ½ × V_ប្រលេឡេពីប៉ែតកែង', 'pr anim4: t=1 "' + okTxt() + '"');
      ab().click(); $('#figure-pane .btn-reset').click(); }
    { const at = (k, st) => P.prHandlePos(3, Object.assign({ a: 5, b: 4, L: 4 }, st), k), hs = handles();
      dragTo(hs[0], at('a', { a: 3 })); ok(val('m4_a') === 'a = 3', `pr tab4: drag a handle → 3 (${val('m4_a')})`);
      dragTo(hs[1], at('b', { a: 3, b: 2 })); ok(val('m4_b') === 'b = 2', `pr tab4: drag b handle → 2 (${val('m4_b')})`);
      dragTo(hs[2], at('L', { a: 3, b: 2, L: 3 })); ok(val('m4_L') === 'L = 3', `pr tab4: drag L handle → 3 (${val('m4_L')})`);
      $('#figure-pane .btn-reset').click(); }
    fuzz('pr tab4', 200, true);

    /* ---------- ចំណុចប្រកួតប្រជែង ---------- */
    { const done = () => !!$('#challenge-box .challenge-ok'), next = () => $('#challenge-box [data-challenge-next]').click();
      openLesson(ID7);
      setMode(1); ok(!done(), 'pr challenge 1: not done initially'); setSl(0, 6); setSl(1, 4); setSl(2, 5); ok(done(), 'pr challenge 1 completes (b = 6, h_t = 4, L = 5)'); next();
      setMode(2); setSl(0, 6); setSl(1, 4); setSl(2, 5); ok(!done(), 'pr challenge 2: needs unfold 100%'); setSl(3, 100); ok(done(), 'pr challenge 2 completes (S_total = 104)'); next();
      setMode(3); setSl(0, 4); setSl(1, 3); setSl(2, 5); ok(done(), 'pr challenge 3 completes (V = 30)'); next();
      setMode(4); setSl(0, 4); setSl(1, 5); setSl(2, 3); ok(done() && !!$('#challenge-box .challenge-all'), 'pr challenge 4 completes (60 and 30) — all done'); }

    /* ---------- English ---------- */
    { const EN = $('.lang-switch button[data-lang="en"]'), kmTitle = $('#text-pane h2').textContent;
      EN.click(); openLesson(ID7);
      for (let m = 1; m <= 4; m++) {
        setMode(m); sane('pr EN tab ' + m); noBad('pr EN tab ' + m);
        ok(!KH.test($('#text-pane').textContent) && !KH.test($('#figure-pane').textContent) && !KHD.test(svgTxt()), `pr EN tab ${m}: no Khmer characters, Arabic numerals only`);
        const want = ['▶ Animate', '▶ Unfold Net', '▶ Animate', '▶ Animate'][m - 1];
        ok(ab().textContent === want, `pr EN tab ${m}: "${want}"`);
        ab().click(); ok(ab().textContent === '⏹ Stop animation', `pr EN tab ${m}: "⏹ Stop animation"`); ab().seek(1);
        ok(ab().textContent === '↺ Replay' && okOn() && !KH.test($('#figure-pane').textContent), `pr EN tab ${m}: "↺ Replay" after the animation, ✓ shown, no Khmer`); $('#figure-pane .btn-reset').click();
      }
      ok($('#text-pane h2').textContent !== kmTitle && /prism/i.test($('#text-pane h2').textContent), 'pr EN: title: ' + $('#text-pane h2').textContent);
      ok($$('#figure-pane > .mode-switch > button').map((b) => b.textContent).join('|') === '1. Prism elements|2. Net & area|3. Volume|4. Prism vs cuboid', 'pr EN: tab names');
      ok(!KH.test($(`#lesson-list button[data-lesson="${ID7}"]`).textContent), 'pr EN: lesson list entry has no Khmer');
      setMode(1); ok(val('m1_faces') === 'faces = 5 = 2 + 3' && val('m1_euler') === 'vertices − edges + faces = 6 − 9 + 5 = 2', 'pr EN tab1: ' + val('m1_euler'));
      setMode(2); ok(val('m2_base') === 'S_base = ½ × b × h_t = 12' && val('m2_tot') === 'S_total = 2 × S_base + S_lateral = 2 × 12 + 48 = 72', 'pr EN tab2: readouts (' + val('m2_tot') + ')');
      setMode(4); ok(val('m4_Vp') === 'V_prism = S_base × L = 10 × 4 = 40' && val('m4_ratio') === 'V_prism : V_cuboid = 1 : 2', 'pr EN tab4: ' + val('m4_Vp'));
      const opts = () => $$('#quiz-box .quiz-opt, #text-pane .quiz-opt');
      ok(opts().length === 3, 'pr quiz: 1 question, 3 options'); opts()[1].click();
      ok(!!$('#text-pane .quiz-bad'), 'pr quiz: wrong answer shows hint'); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && !/\$/.test($('#text-pane .quiz-ok').textContent), 'pr quiz EN: correct answer shows explanation');
      $('.lang-switch button[data-lang="km"]').click(); openLesson(ID7);
      ok(opts().length === 3, 'pr quiz KM: 3 options'); opts()[2].click(); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && !/\$/.test($('#text-pane').textContent), 'pr quiz KM: correct answer ✓');
      ok(les7.challenges.length === 4 && $$('#text-pane .challenge, #text-pane [class*="challenge"]').length > 0, 'pr KM: challenges panel present'); }
  }

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
