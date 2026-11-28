/* តេស្តក្នុង browser សម្រាប់មេរៀនថ្នាក់ទី ៧ (geo-basics-g7) — ដំណើរការដោយ tests/run-grade7-b1.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-6 : e);
  const KH = /[ក-៿᧠-᧿]/;
  const ID = 'geo-basics-g7';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};

  function openLesson(id) {
    $('#grade-tabs button[data-grade="all"]').click();
    $('#category-pills button[data-category="all"]').click();
    $(`#lesson-list button[data-lesson="${id}"]`).click();
  }
  const setMode = (i) => $$('#figure-pane > .mode-switch > button')[i - 1].click();
  const visibleRows = () => $$('#text-pane .live [id^="v-"]').filter((s) => s.closest('tr').style.display !== 'none');
  const val = (k) => { const n = document.getElementById('v-' + k); return n ? (n.dataset.plain != null ? n.dataset.plain : n.textContent) : null; };
  const num = (k) => parseFloat(val(k));
  function toClient(svg, p) { const pt = svg.createSVGPoint(); pt.x = p.x; pt.y = p.y; return pt.matrixTransform(svg.getScreenCTM()); }
  function dragTo(h, p) {
    const svg = h.ownerSVGElement, c = toClient(svg, p);
    const mk = (t) => new PointerEvent(t, { clientX: c.x, clientY: c.y, pointerId: 1, bubbles: true, cancelable: true });
    h.dispatchEvent(mk('pointerdown')); h.dispatchEvent(mk('pointermove')); h.dispatchEvent(mk('pointerup'));
  }
  const handles = () => $$('#figure-pane svg circle[tabindex]');
  const cxy = (h) => ({ x: +h.getAttribute('cx'), y: +h.getAttribute('cy') });
  const noBad = (where) => {
    const bad = visibleRows().filter((s) => /NaN|undefined|Infinity/.test(s.textContent) || s.textContent === '');
    ok(bad.length === 0, `${where}: no NaN/empty readouts (${bad.map((b) => b.id).join(',')})`);
  };
  const nanSvg = () => $$('#figure-pane svg [d*="NaN"], #figure-pane svg [x*="NaN"], #figure-pane svg [y*="NaN"], #figure-pane svg [cx*="NaN"], #figure-pane svg [cy*="NaN"], #figure-pane svg [points*="NaN"], #figure-pane svg [x1*="NaN"], #figure-pane svg [y1*="NaN"], #figure-pane svg [x2*="NaN"], #figure-pane svg [y2*="NaN"]').length;
  /** គ្រប់ចំណុចទាញ (handle) ត្រូវនៅក្នុង viewBox */
  const inView = () => handles().every((h) => { const svg = h.ownerSVGElement, vb = svg.viewBox.baseVal, c = cxy(h); return c.x >= 0 && c.x <= vb.width && c.y >= 0 && c.y <= vb.height; });
  let seed = 777; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const fuzz = (where, n) => {
    let bad = 0, out2 = 0;
    for (let k = 0; k < n; k++) {
      const hs = handles(), sl = $$('#figure-pane .sliders input[type=range]');
      if (!hs.length && !sl.length) break;
      if (hs.length && (!sl.length || rnd() < 0.8)) dragTo(hs[Math.floor(rnd() * hs.length)], { x: 5 + rnd() * 390, y: 5 + rnd() * 290 });
      else { const r = sl[Math.floor(rnd() * sl.length)], lo = +r.min, hi = +r.max; r.value = String(lo + Math.round(rnd() * (hi - lo))); r.dispatchEvent(new Event('input', { bubbles: true })); }
      if (visibleRows().some((s) => /NaN|undefined|Infinity/.test(s.textContent) || s.textContent === '')) bad++;
      if (nanSvg()) bad++;
      if (!inView()) out2++;
    }
    ok(bad === 0, `${where}: fuzz ${n} random drags → no NaN in readouts/SVG`);
    ok(out2 === 0, `${where}: fuzz ${n} random drags → handles stay inside viewBox`);
  };

  /* ---------- មុខងារសុទ្ធ ---------- */
  const G = window.Grade7B1;
  { const t = G.exitT({ x: 100, y: 100 }, { x: 1, y: 0 }); ok(near(t, 400 - 8 - 100), 'exitT: ray to the right edge');
    const d = { x: 0.6, y: 0.8 }, P = { x: 200, y: 150 }, q = G.exitT(P, d); const e = { x: P.x + d.x * q, y: P.y + d.y * q };
    ok(e.x <= 392 + 1e-9 && e.y <= 292 + 1e-9 && (near(e.x, 392, 1e-9) || near(e.y, 292, 1e-9)), 'exitT: diagonal ray ends on the frame');
    ok(G.exitT({ x: 0, y: 0 }, { x: 1, y: 0 }) >= 0, 'exitT: never negative'); }
  { const X = { x: 0, y: 100 }, Y = { x: 100, y: 100 };
    ok(G.sideOf({ x: 50, y: 50 }, X, Y) === 1 && G.sideOf({ x: 50, y: 150 }, X, Y) === -1 && G.sideOf({ x: 50, y: 102 }, X, Y) === 0, 'sideOf: (I) above, (II) below, 0 on the line');
    ok(G.sideOf({ x: 50, y: 50 }, X, X) === 0, 'sideOf: degenerate line → 0 (no NaN)'); }
  ok(G.cmpLen(6, 6) === 0 && G.cmpLen(6.004, 6) === 0 && G.cmpLen(7, 6) === 1 && G.cmpLen(5, 6) === -1, 'cmpLen: equal / greater / less');
  { const M = G.midpoint({ x: 0, y: 0 }, { x: 10, y: 6 }); ok(M.x === 5 && M.y === 3, 'midpoint'); }
  { const P = G.planePt(0.3, 0.6), q = G.uvOf(P); ok(near(q.u, 0.3, 1e-9) && near(q.v, 0.6, 1e-9), 'planePt ↔ uvOf round-trip'); }

  /* ---------- registry ---------- */
  const lesson = GeoLab.lessons.find((l) => l.id === ID);
  ok(!!lesson && lesson.grade.from === 7 && lesson.grade.to === 7 && lesson.section === '2d' && lesson.track === 'core', 'geo-basics-g7 registered: 2D · grade 7 · core');
  ok(lesson.challenges.length === 4, '4 challenges registered');
  openLesson(ID);
  ok($$('#figure-pane > .mode-switch > button').length === 4, '4 interactive tabs (mode buttons)');
  ok(/៧|7/.test($(`#lesson-list button[data-lesson="${ID}"] .grade-chip`).textContent), 'lesson list shows grade 7 chip: ' + $(`#lesson-list button[data-lesson="${ID}"] .grade-chip`).textContent);
  ok(/៧|7/.test($('#text-pane .badges').textContent), 'lesson header shows grade 7 badge');
  $('#grade-tabs button[data-grade="g78"]').click(); ok(!!$(`#lesson-list button[data-lesson="${ID}"]`), 'lesson appears under Grades 7–8 filter');
  openLesson(ID);

  /* ---------- គ្រប់ Tab: readouts + fuzz + touch + reset ---------- */
  for (let m = 1; m <= 4; m++) {
    setMode(m);
    ok(visibleRows().length >= 4, `tab ${m}: ${visibleRows().length} live rows`);
    noBad(`tab ${m} initial`);
    ok(handles().length >= 2 && handles().every((h) => h.style.touchAction === 'none' && h.hasAttribute('tabindex')), `tab ${m}: ${handles().length} touch handles (makeHandle, touch-action none)`);
    ok($$('#figure-pane svg').every((s) => s.style.touchAction === 'none'), `tab ${m}: svg touch-action none`);
    fuzz(`tab ${m}`, 150);
    $('#figure-pane .btn-reset').click(); noBad(`tab ${m} after reset`);
    ok(nanSvg() === 0, `tab ${m}: no NaN attributes after reset`);
  }

  /* ---------- Tab 1 ---------- */
  setMode(1);
  { const hs = handles();
    dragTo(hs[0], { x: 100, y: 200 }); dragTo(hs[1], { x: 300, y: 100 });
    ok(near(num('m1_len'), Math.hypot(200, 100) / 25, 0.06), 'tab1: AB length = ' + val('m1_len'));
    const kb = $$('#figure-pane .mode-stage .fig-controls button[aria-pressed]');
    ok(kb.length === 3 && kb[0].getAttribute('aria-pressed') === 'true', 'tab1: 3 kind buttons (line / ray / segment)');
    const seen = new Set([val('m1_kind')]);
    kb[1].click(); seen.add(val('m1_kind')); kb[2].click(); seen.add(val('m1_kind'));
    ok(seen.size === 3 && /\[AB\]/.test(val('m1_kind')), 'tab1: kind readout changes: ' + Array.from(seen).join(' | '));
    const bold = $$('#figure-pane svg line').find((l) => l.getAttribute('stroke-width') === '3.5');
    const segLen = Math.hypot(+bold.getAttribute('x2') - +bold.getAttribute('x1'), +bold.getAttribute('y2') - +bold.getAttribute('y1'));
    ok(near(segLen, 200 * 1.118034, 0.5), 'tab1: segment drawn exactly from A to B (' + segLen.toFixed(1) + ')');
    kb[0].click();
    const bl = Math.hypot(+bold.getAttribute('x2') - +bold.getAttribute('x1'), +bold.getAttribute('y2') - +bold.getAttribute('y1'));
    ok(bl > segLen * 1.5, 'tab1: line is much longer than the segment');
    const ln = $$('#figure-pane svg line').filter((l) => l.getAttribute('stroke-dasharray') === '5 4')[0];
    ok(['x1', 'y1', 'x2', 'y2'].every((a) => +ln.getAttribute(a) >= 0 && +ln.getAttribute(a) <= 400), 'tab1: line stays inside viewBox');
    ok(val('m1_nAB') && !/NaN/.test(val('m1_nAB')), 'tab1: axiom 2 readout "exactly one": ' + val('m1_nAB'));
    const add = $('#figure-pane button[data-act="add-line"]'), vis0 = () => $$('#figure-pane svg line').filter((l) => l.getAttribute('stroke') === '#94a3b8' && l.style.display !== 'none').length;
    ok(vis0() === 0, 'tab1: no extra lines initially');
    add.click(); add.click(); add.click(); ok(vis0() === 3, 'tab1: add-line button adds lines through A (' + vis0() + ')');
    const e0 = $$('#figure-pane svg line').filter((l) => l.getAttribute('stroke') === '#94a3b8' && l.style.display !== 'none')[0];
    const onA = (l) => { const A = cxy(handles()[0]), x1 = +l.getAttribute('x1'), y1 = +l.getAttribute('y1'), x2 = +l.getAttribute('x2'), y2 = +l.getAttribute('y2'); return Math.abs((x2 - x1) * (A.y - y1) - (y2 - y1) * (A.x - x1)) / Math.hypot(x2 - x1, y2 - y1); };
    ok(onA(e0) < 0.01, 'tab1: extra line passes through A');
    dragTo(handles()[0], { x: 150, y: 220 }); ok(onA(e0) < 0.01, 'tab1: extra line follows A when dragged');
    for (let i = 0; i < 20; i++) add.click();
    ok(add.disabled && vis0() === 11, 'tab1: add-line capped at 11 (then disabled)');
    $('#figure-pane .btn-reset').click(); ok(vis0() === 0 && !add.disabled, 'tab1: reset clears extra lines');
    dragTo(handles()[0], { x: 300, y: 100 }); noBad('tab1 A dragged onto B (rejected, no NaN)'); }

  /* ---------- Tab 2 ---------- */
  setMode(2);
  { const hs = handles();                                    // A, B, D
    dragTo(hs[0], { x: 75, y: 100 }); dragTo(hs[1], { x: 225, y: 100 });
    ok(near(num('m2_AB'), 6, 0.01) && near(num('m2_IA'), 3, 0.01) && near(num('m2_IB'), 3, 0.01) && near(num('m2_half'), 3, 0.01), 'tab2: AB=6 → IA = IB = AB/2 = 3');
    ok(/IA = IB/.test(val('m2_eq')), 'tab2: equality readout: ' + val('m2_eq'));
    const midDot = $$('#figure-pane svg circle').find((c) => c.getAttribute('fill') === '#059669' && !c.hasAttribute('tabindex'));
    ok(near(+midDot.getAttribute('cx'), 150, 0.01) && near(+midDot.getAttribute('cy'), 100, 0.01), 'tab2: midpoint I drawn at the centre');
    ok($$('#figure-pane svg line[stroke="#059669"]').length === 2, 'tab2: two equal-tick marks on IA and IB');
    dragTo(hs[2], { x: 20 + 150, y: 205 }); ok(near(num('m2_CD'), 6, 0.01) && /=/.test(val('m2_cmp')) && !/[<>]/.test(val('m2_cmp').split('(')[0]), 'tab2: CD=6 → AB = CD (' + val('m2_cmp') + ')');
    dragTo(hs[2], { x: 20 + 250, y: 205 }); ok(near(num('m2_CD'), 10, 0.01) && /</.test(val('m2_cmp')), 'tab2: CD=10 → AB < CD');
    dragTo(hs[2], { x: 20 + 75, y: 205 }); ok(near(num('m2_CD'), 3, 0.01) && />/.test(val('m2_cmp')), 'tab2: CD=3 → AB > CD');
    dragTo(hs[2], { x: 20 + 152, y: 205 }); ok(near(num('m2_CD'), 6, 0.01), 'tab2: CD snaps to equal AB when dragged close (' + val('m2_CD') + ')');
    ok(near(+$$('#figure-pane svg line').find((l) => l.getAttribute('stroke-width') === '5' && l.getAttribute('stroke') === '#2563eb').getAttribute('x2'), 20 + 150, 0.01), 'tab2: measuring axis bar for AB has length 6 units');
    dragTo(hs[0], { x: 20, y: 280 }); ok(cxy(hs[0]).y <= 165, 'tab2: A kept above the CD row');
    dragTo(hs[1], { x: 390, y: 20 }); noBad('tab2 long AB'); }

  /* ---------- Tab 3 ---------- */
  setMode(3);
  { const hs = handles(), sl = () => $$('#figure-pane .sliders input[type=range]')[0];      // B, M, B′
    ok(hs.length === 3 && !!sl() && sl().min === '2' && sl().max === '5', 'tab3: handles B, M, B′ + slider n ∈ [2,5]');
    dragTo(hs[0], { x: 25 + 10 * 25, y: 38 }); dragTo(hs[1], { x: 25 + 4 * 25, y: 38 });
    ok(near(num('m3_AB'), 10, 0.01) && near(num('m3_AM'), 4, 0.01) && near(num('m3_MB'), 6, 0.01), 'tab3: AB=10, AM=4, MB=6');
    ok(near(num('m3_sum'), num('m3_AB'), 0.01) && near(num('m3_dif'), num('m3_AM'), 0.01), 'tab3: AM + MB = AB and AB − MB = AM');
    fuzz('tab3 M/B drags', 0);
    for (let i = 0; i < 40; i++) { dragTo(hs[i % 2], { x: 20 + rnd() * 360, y: 38 }); if (!(near(num('m3_sum'), num('m3_AB'), 0.011) && near(num('m3_dif'), num('m3_AM'), 0.011) && num('m3_AM') > 0 && num('m3_MB') > 0)) { ok(false, 'tab3: invariant broken at drag ' + i); break; } if (i === 39) ok(true, 'tab3: 40 random drags keep AM + MB = AB, M strictly inside [AB]'); }
    dragTo(hs[2], { x: 25 + 2 * 25, y: 40 });
    const setN = (v) => { sl().value = String(v); sl().dispatchEvent(new Event('input', { bubbles: true })); };
    for (const n of [2, 3, 4, 5]) { setN(n); ok(num('m3_n') === n && near(num('m3_AF'), n * 2, 0.01) && near(num('m3_PQ'), n * 2, 0.01) && near(num('m3_div'), 2, 0.01) && near(num('m3_AB2'), 2, 0.01), `tab3: n=${n}: AF = n×AB = ${n * 2}, PQ/n = AB = 2`); }
    dragTo(hs[2], { x: 25 + 2.5 * 25, y: 40 }); setN(5);
    ok(near(num('m3_AF'), 12.5, 0.01) && near(num('m3_div'), 2.5, 0.01), 'tab3: AB=2.5, n=5 → AF=12.5 (max) and PQ/n = 2.5');
    ok($$('#figure-pane svg line').every((l) => ['x1', 'x2'].every((a) => +l.getAttribute(a) >= 0 && +l.getAttribute(a) <= 400)), 'tab3: every line inside the viewBox at max n × AB');
    const vis = $$('#figure-pane svg line[stroke-width="5"]').filter((l) => l.style.display !== 'none').length;
    ok(vis === 11, 'tab3: 5 copies + PQ + 5 equal parts visible at n=5 (' + vis + ')');
    setN(2); ok($$('#figure-pane svg line[stroke-width="5"]').filter((l) => l.style.display !== 'none').length === 5, 'tab3: only 2 copies + PQ + 2 parts at n=2');
    $('#figure-pane .btn-reset').click(); ok(num('m3_n') === 3 && num('m3_AB') === 8 && num('m3_AM') === 3, 'tab3: reset restores n=3, AB=8, AM=3'); }

  /* ---------- Tab 4 ---------- */
  setMode(4);
  { const hs = handles();                                    // M, N, K
    ok(hs.length === 3, 'tab4: handles M, N, K');
    ok(/∈/.test(val('m4_M')) && /⇒/.test(val('m4_M')), 'tab4: M ∈ d ⇒ M ∈ P readout: ' + val('m4_M'));
    const X = G.planePt(0, 0.45), Y = G.planePt(1, 0.55);
    const offLine = (p) => Math.abs((Y.x - X.x) * (p.y - X.y) - (Y.y - X.y) * (p.x - X.x)) / Math.hypot(Y.x - X.x, Y.y - X.y);
    for (const q of [{ x: 100, y: 40 }, { x: 330, y: 250 }, { x: 200, y: 160 }]) { dragTo(hs[0], q); const c = cxy(hs[0]); ok(offLine(c) < 0.01 && G.uvOf(c).u >= 0 && G.uvOf(c).u <= 1, `tab4: M stays on d (dist ${offLine(c).toFixed(3)})`); }
    const nk = () => $$('#figure-pane svg line[stroke-dasharray="6 4"]')[0];
    ok(/\(I\)/.test(val('m4_sN')) && !/\(II\)/.test(val('m4_sN')) && /\(II\)/.test(val('m4_sK')), 'tab4: initial N ∈ (I), K ∈ (II): ' + val('m4_sN') + ' | ' + val('m4_sK'));
    ok(/H/.test(val('m4_cut')) && nk().getAttribute('stroke') === '#dc2626' && $$('#figure-pane svg circle').some((c) => !c.hasAttribute('tabindex') && c.style.display !== 'none' && c.getAttribute('fill') === '#dc2626'), 'tab4: opposite sides → [NK] crosses xy, H shown (' + val('m4_cut') + ')');
    dragTo(hs[2], G.planePt(0.6, 0.9));
    ok(/\(I\)/.test(val('m4_sK')) && !/\(II\)/.test(val('m4_sK')) && !/H/.test(val('m4_cut')) && nk().getAttribute('stroke') === '#16a34a', 'tab4: both in (I) → same side, no crossing (' + val('m4_rel') + ')');
    dragTo(hs[1], G.planePt(0.3, 0.1)); dragTo(hs[2], G.planePt(0.8, 0.2));
    ok(/\(II\)/.test(val('m4_sN')) && /\(II\)/.test(val('m4_sK')) && nk().getAttribute('stroke') === '#16a34a', 'tab4: both in (II) → same side');
    dragTo(hs[1], { x: -50, y: -50 }); { const q = G.uvOf(cxy(hs[1])); ok(q.u >= 0 && q.u <= 1 && q.v >= 0 && q.v <= 1, 'tab4: N is clamped inside the plane P'); }
    dragTo(hs[1], { x: 500, y: 500 }); { const q = G.uvOf(cxy(hs[1])); ok(q.u >= 0 && q.u <= 1 && q.v >= 0 && q.v <= 1, 'tab4: N clamped (bottom-right)'); }
    dragTo(hs[1], X); noBad('tab4 N dragged onto xy'); ok(val('m4_sN') !== '' , 'tab4: point on the line xy handled: ' + val('m4_sN'));
    $('#figure-pane .btn-reset').click(); ok(/\(I\)/.test(val('m4_sN')) && /\(II\)/.test(val('m4_sK')), 'tab4: reset → N ∈ (I), K ∈ (II)'); }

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
    for (let m = 1; m <= 4; m++) { setMode(m); ok(!KH.test($('#text-pane').textContent) && !KH.test($('#figure-pane').textContent), `EN tab ${m}: no Khmer characters in text pane or figure`); checkText('EN tab ' + m); noBad('EN tab ' + m); }
    ok(!KH.test($(`#lesson-list button[data-lesson="${ID}"]`).textContent), 'EN: lesson list entry has no Khmer');
    ok($('#text-pane h2').textContent !== kmTitle && /First notions of geometry/.test($('#text-pane h2').textContent), 'EN: title switches: ' + $('#text-pane h2').textContent);
    ok($$('#figure-pane > .mode-switch > button').map((b) => b.textContent).join('|') === '1. Points, lines, rays, segments|2. Midpoint and comparing segments|3. Segment operations|4. Planes and half-planes', 'EN: tab names');
    // Quiz (EN)
    const opts = () => $$('#quiz-box .quiz-opt, #text-pane .quiz-opt');
    ok(opts().length === 3, 'quiz: 3 options'); opts()[0].click();
    ok(!!$('#text-pane .quiz-bad'), 'quiz: wrong answer shows hint'); opts()[1].click();
    ok(!!$('#text-pane .quiz-ok') && /5/.test($('#text-pane .quiz-ok').textContent) && !/\$/.test($('#text-pane .quiz-ok').textContent), 'quiz: correct answer shows explanation (KaTeX)');
    $('.lang-switch button[data-lang="km"]').click(); openLesson(ID);
    for (let m = 1; m <= 4; m++) { setMode(m); checkText('KM tab ' + m); noBad('KM tab ' + m); }
    ok(opts().length === 3, 'quiz KM: 3 options'); opts()[2].click(); opts()[1].click();
    ok(!!$('#text-pane .quiz-ok') && !/\$/.test($('#text-pane').textContent), 'quiz KM: correct answer ✓'); }

  /* ---------- Projector Mode ---------- */
  { openLesson(ID); setMode(1); $('#projector-btn').click();
    ok(document.body.classList.contains('projector') && !document.querySelector('.pane-figure').hidden && handles().length >= 2, 'projector: figure + handles visible');
    fuzz('projector', 20); setMode(3); setMode(4); noBad('projector tab 4'); ok($$('#text-pane .katex').length > 5, 'projector: KaTeX formulas kept');
    $('#projector-exit').click(); ok(!document.body.classList.contains('projector'), 'projector off'); }

  /* ---------- គ្មានលើសកម្រិត: tab-switch / reset ជាប់ជាប្រចាំ ---------- */
  for (let r = 0; r < 3; r++) for (let m = 1; m <= 4; m++) setMode(m);
  ok(nanSvg() === 0 && $$('#figure-pane .mode-stage').length === 1, 'rapid tab switching: single stage, no NaN');

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
