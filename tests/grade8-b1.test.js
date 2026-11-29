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
  ok(les.challenges.length === 4 && GeoLab.lessons.length === 35, '4 challenges, 35 lessons in total');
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
    ok(['quad-types', 'regular-polygon', 'triangle-congruence-g8', 'pythagoras-g8'].every((id) => !!GeoLab.lessons.find((l) => l.id === id)) && GeoLab.lessons.length === 35, 'existing quadrilateral lesson kept, 35 lessons');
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

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
