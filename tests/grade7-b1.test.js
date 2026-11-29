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
  $('#grade-tabs button[data-grade="g7"]').click(); ok(!!$(`#lesson-list button[data-lesson="${ID}"]`), 'lesson appears under Grade 7 filter');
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
    dragTo(hs[0], { x: 20, y: 280 }); ok(cxy(hs[0]).y <= 150, 'tab2: A kept above the CD row');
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

  /* ====================== មេរៀនទី ១៦: perimeter-area-g7 ====================== */
  { const PID = 'perimeter-area-g7';
    const val = (k) => { const n = document.getElementById('v-' + k); return n ? (n.dataset.plain != null ? n.dataset.plain : n.textContent).replace(/[០-៩]/g, (d) => '០១២៣៤៥៦៧៨៩'.indexOf(d)) : null; };
    const num = (k) => parseFloat(val(k));
    ok(G.rectP(6, 4) === 20 && G.rectS(6, 4) === 24 && G.sqP(5) === 20 && G.sqS(5) === 25, 'pure: rect/square P and S');
    { const l = G.lShape(6, 5, 2, 2); ok(l.P === 22 && l.S === 26, 'pure: L-shape keeps P = 2(a+b), S = ab − cd'); }
    { const m = G.triMetrics({ x: 50, y: 250 }, { x: 250, y: 250 }, { x: 150, y: 100 }); ok(near(m.b, 200) && near(m.h, 150) && !m.outside && near(m.S, 15000), 'pure: triangle b, h, S = b·h/2'); }
    { const m = G.triMetrics({ x: 50, y: 250 }, { x: 250, y: 250 }, { x: 300, y: 100 }); ok(m.outside && near(m.h, 150), 'pure: obtuse → foot outside base'); }
    { const m = G.triMetrics({ x: 50, y: 50 }, { x: 50, y: 50 }, { x: 80, y: 90 }); ok(isFinite(m.h) && isFinite(m.S), 'pure: degenerate base → finite'); }
    const les = GeoLab.lessons.find((l) => l.id === PID);
    ok(!!les && les.grade.from === 7 && les.grade.to === 7 && les.section === '2d' && les.track === 'core' && les.category === 'polygons', 'perimeter-area-g7 registered: 2D · grade 7 · core · polygons');
    ok(les.challenges.length === 4 && GeoLab.lessons.length === 38, '4 challenges, 38 lessons in total');
    openLesson(PID);
    $('#grade-tabs button[data-grade="g7"]').click(); ok(!!$(`#lesson-list button[data-lesson="${PID}"]`), 'PA: appears under Grade 7 filter'); openLesson(PID);
    ok($$('#figure-pane > .mode-switch > button').length === 4, 'PA: 4 tabs');
    for (let m = 1; m <= 4; m++) {
      setMode(m);
      ok(visibleRows().length >= 5 && handles().length >= 2 && handles().every((h) => h.style.touchAction === 'none') && $$('#figure-pane svg').every((s) => s.style.touchAction === 'none'), `PA tab ${m}: ${visibleRows().length} rows, ${handles().length} touch handles`);
      noBad(`PA tab ${m}`); fuzz(`PA tab ${m}`, 150);
      $('#figure-pane .btn-reset').click(); noBad(`PA tab ${m} reset`); ok(nanSvg() === 0, `PA tab ${m}: no NaN attrs`);
    }
    // Tab 1
    setMode(1);
    { const hs = handles(), gx = (u) => 25 + u * 25, gy = (u) => 270 - u * 25;
      ok(num('m1_a') === 6 && /= 22$/.test(val('m1_P')), 'PA1 initial: ' + val('m1_P') + ' | ' + val('m1_S'));
      dragTo(hs[0], { x: gx(8), y: gy(6) }); dragTo(hs[1], { x: gx(8 - 3), y: gy(6 - 2) });
      ok(/= 28$/.test(val('m1_P')) && /= 42$/.test(val('m1_S')), 'PA1: a=8,b=6,c=3,d=2 → P=28, S=42 (' + val('m1_P') + ' | ' + val('m1_S') + ')');
      const dots = () => $$('#figure-pane svg circle').filter((c) => !c.hasAttribute('tabindex') && c.getAttribute('fill') === '#dc2626' && c.style.display !== 'none').length;
      const cellsN = () => $$('#figure-pane svg rect').filter((r) => r.getAttribute('width') === '25' && r.style.display !== 'none').length;
      ok(dots() === 28 && cellsN() === 42, `PA1: ${dots()} boundary dots = P, ${cellsN()} unit cells = S`);
      const vb = $$('#figure-pane .fig-controls button[aria-pressed]');
      ok(vb.length === 3, 'PA1: 3 view buttons');
      vb[1].click(); ok(dots() === 0 && cellsN() === 42, 'PA1: area view hides perimeter dots');
      vb[0].click(); ok(dots() === 28 && cellsN() === 0, 'PA1: perimeter view hides cells');
      vb[2].click(); ok(dots() === 28 && cellsN() === 42, 'PA1: both view');
      dragTo(hs[1], { x: gx(8), y: gy(6) }); ok(num('m1_a') === 8 && /= 28$/.test(val('m1_P')), 'PA1: notch kept strictly inside (c,d ≥ 1)');
      ok(/[<>=]/.test(val('m1_cmp')), 'PA1: compare readout: ' + val('m1_cmp')); }
    // Tab 2
    setMode(2);
    { const hs = handles();
      dragTo(hs[2], { x: 25 + 7.5 * 25, y: 270 - 3.5 * 25 });
      ok(num('m2_a') === 7.5 && num('m2_b') === 3.5 && num('m2_Pv') === 22 && num('m2_Sv') === 26.25, `PA2: snaps to 0.5 → a=7.5, b=3.5, P=22, S=26.25 (${val('m2_Pv')}, ${val('m2_Sv')})`);
      ok(/2\(a \+ b\)/.test(val('m2_P')) && /a × b/.test(val('m2_S')), 'PA2: formulas shown');
      dragTo(hs[0], { x: 25 + 5 * 25, y: 270 }); dragTo(hs[1], { x: 25, y: 270 - 5 * 25 });
      ok(num('m2_Pv') === 20 && num('m2_Sv') === 25, 'PA2: a=b=5 → P=20, S=25');
      dragTo(hs[2], { x: 390, y: 5 }); ok(num('m2_a') <= 14 && num('m2_b') <= 10, 'PA2: clamped (a≤14, b≤10)');
      dragTo(hs[2], { x: 5, y: 295 }); ok(num('m2_a') >= 1 && num('m2_b') >= 1, 'PA2: clamped (≥1)');
      ok($$('#figure-pane svg polyline').length === 4, 'PA2: 4 right-angle marks'); }
    // Tab 3
    setMode(3);
    { const hs = handles();
      dragTo(hs[0], { x: 25 + 7 * 25, y: 270 }); ok(num('m3_a') === 7 && num('m3_Pv') === 28 && num('m3_Sv') === 49, 'PA3: a=7 → P=28, S=49');
      const r = $$('#figure-pane svg rect').find((x) => x.getAttribute('stroke-width') === '3');
      ok(near(+r.getAttribute('width'), +r.getAttribute('height')), 'PA3: shape stays a square (width = height)');
      dragTo(hs[1], { x: 25 + 3 * 25, y: 270 - 3 * 25 }); ok(num('m3_a') === 3 && num('m3_Pv') === 12 && num('m3_Sv') === 9, 'PA3: corner drag → a=3');
      ok($$('#figure-pane svg polyline').length === 4 && $$('#figure-pane svg text').filter((t) => t.textContent === 'a').length === 4, 'PA3: 4 right-angle marks, 4 equal-side labels'); }
    // Tab 4
    setMode(4);
    { const hs = handles(), foot = () => $$('#figure-pane svg line[stroke-dasharray="6 4"]').filter((l) => l.style.display !== 'none').length;
      ok(num('m4_AB') === 8 && num('m4_h') === 6 && num('m4_Sv') === 24 && foot() === 1, `PA4: initial b=8,h=6,S=24, height dashed line only (${foot()})`);
      dragTo(hs[2], { x: 300, y: 100 }); ok(foot() === 2 && /\[AB\]/.test(val('m4_foot')) && num('m4_Sv') === 24, 'PA4: obtuse → base extended dashed, same area (' + val('m4_foot') + ')');
      dragTo(hs[2], { x: 150, y: 250 }); noBad('PA4 collinear'); ok(num('m4_Sv') === 0, 'PA4: collinear → S = 0, no NaN');
      dragTo(hs[1], { x: 50, y: 250 }); noBad('PA4 A=B'); }
    // KM / EN
    { const checkPA = (lang) => { ok($$('#text-pane .katex').length >= 8 && $$('#text-pane .katex-error, #figure-pane .katex-error').length === 0 && !/\$/.test($('#text-pane').textContent + $('#figure-pane').textContent) && !/NaN|undefined|Infinity/.test($('#text-pane').textContent + $('#figure-pane').textContent), `PA ${lang}: KaTeX ok, no raw $/NaN`); };
      openLesson(PID); for (let m = 1; m <= 4; m++) { setMode(m); checkPA('KM tab ' + m); }
      $('.lang-switch button[data-lang="en"]').click(); openLesson(PID);
      for (let m = 1; m <= 4; m++) { setMode(m); ok(!KH.test($('#text-pane').textContent) && !KH.test($('#figure-pane').textContent), `PA EN tab ${m}: no Khmer`); checkPA('EN tab ' + m); noBad('PA EN tab ' + m); }
      const opts = () => $$('#quiz-box .quiz-opt, #text-pane .quiz-opt');
      ok(opts().length === 3, 'PA quiz: 3 options'); opts()[0].click(); ok(!!$('#text-pane .quiz-bad'), 'PA quiz: wrong → hint'); opts()[1].click();
      ok(!!$('#text-pane .quiz-ok') && /20/.test($('#text-pane .quiz-ok').textContent) && !/\$/.test($('#text-pane .quiz-ok').textContent), 'PA quiz: correct → explanation');
      $('#projector-btn').click(); ok(document.body.classList.contains('projector') && handles().length >= 2, 'PA projector: figure + handles'); fuzz('PA projector', 20); $('#projector-exit').click();
      $('.lang-switch button[data-lang="km"]').click(); openLesson(PID); setMode(1); }
  }

  /* ====================== មេរៀនទី ១៧: circle-basics-g7 ====================== */
  { const PID = 'circle-basics-g7';
    const val = (k) => { const n = document.getElementById('v-' + k); return n ? (n.dataset.plain != null ? n.dataset.plain : n.textContent).replace(/[០-៩]/g, (d) => '០១២៣៤៥៦៧៨៩'.indexOf(d)) : null; };
    const num = (k) => parseFloat(val(k));
    const at = (r, deg) => ({ x: 200 + r * 25 * Math.cos(deg * Math.PI / 180), y: 150 - r * 25 * Math.sin(deg * Math.PI / 180) });
    ok(near(G.circC(3), 6 * Math.PI) && near(G.circS(3), 9 * Math.PI) && near(G.arcLen(4, 90), 2 * Math.PI) && near(G.sectorS(3, 120), 3 * Math.PI), 'pure: C, S, L, sector S');
    ok(near(G.chordLen(3, 180), 6) && near(G.chordLen(3, 60), 3) && G.angDiff(350, 10) === 20 && G.angDiff(10, 350) === -20 && G.angDiff(0, 180) === 180, 'pure: chord length, angDiff');
    const les = GeoLab.lessons.find((l) => l.id === PID);
    ok(!!les && les.grade.from === 7 && les.grade.to === 7 && les.section === '2d' && les.track === 'core' && les.category === 'circles', 'circle-basics-g7 registered: 2D · grade 7 · core · circles');
    ok(les.challenges.length === 4 && GeoLab.lessons.length === 38 && !!GeoLab.lessons.find((l) => l.id === 'circle-angles'), '4 challenges, existing circle lessons kept, 38 lessons');
    openLesson(PID);
    $('#grade-tabs button[data-grade="g7"]').click(); ok(!!$(`#lesson-list button[data-lesson="${PID}"]`), 'CB: appears under Grade 7 filter'); openLesson(PID);
    ok($$('#figure-pane > .mode-switch > button').length === 4, 'CB: 4 tabs');
    for (let m = 1; m <= 4; m++) {
      setMode(m);
      ok(visibleRows().length >= 5 && handles().length >= 2 && handles().every((h) => h.style.touchAction === 'none') && $$('#figure-pane svg').every((s) => s.style.touchAction === 'none'), `CB tab ${m}: ${visibleRows().length} rows, ${handles().length} touch handles`);
      noBad(`CB tab ${m}`); fuzz(`CB tab ${m}`, 150); ok(inView(), `CB tab ${m}: handles inside viewBox`);
      $('#figure-pane .btn-reset').click(); noBad(`CB tab ${m} reset`); ok(nanSvg() === 0, `CB tab ${m}: no NaN attrs`);
      ok(!/\$/.test($('#text-pane .live').textContent), `CB tab ${m}: no raw $ in readouts`);
    }
    // Tab 1
    setMode(1);
    { let hs = handles();
      ok(num('m1_r') === 3 && /= 6$/.test(val('m1_D')), 'CB1 initial: r=3, ' + val('m1_D'));
      dragTo(hs[0], at(4, 0)); ok(num('m1_r') === 4 && /= 8$/.test(val('m1_D')), 'CB1: r=4 → D = 8 (' + val('m1_D') + ')');
      dragTo(hs[1], at(4, 180)); ok(parseFloat(val('m1_theta')) === 180 && near(num('m1_chord'), 8, 0.01) && near(num('m1_arc'), 4 * Math.PI, 0.01), 'CB1: B opposite A → chord = D = 8, arc = πr (' + val('m1_chord') + ', ' + val('m1_arc') + ')');
      dragTo(hs[1], at(4, 60)); ok(near(num('m1_chord'), 4, 0.01) && parseFloat(val('m1_theta')) === 60, 'CB1: 60° → chord = r');
      const vb = $$('#figure-pane .fig-controls button[aria-pressed]'), lines = () => $$('#figure-pane svg line[stroke-width="3.5"]').filter((l) => l.style.display !== 'none').length;
      ok(vb.length === 6 && lines() === 3, 'CB1: 6 element buttons, "all" shows radius+diameter+chord');
      vb[1].click(); ok(lines() === 1, 'CB1: radius view shows 1 line');
      vb[4].click(); ok(lines() === 0 && !!$$('#figure-pane svg path').find((p) => p.getAttribute('stroke') === '#f59e0b' && p.style.display !== 'none'), 'CB1: arc view shows only the arc');
      vb[5].click(); dragTo(hs[0], { x: 200, y: 150 }); noBad('CB1 drag to centre'); dragTo(hs[0], { x: 399, y: 299 }); ok(num('m1_r') <= 5 && inView(), 'CB1: r clamped ≤ 5'); }
    // Tab 2
    setMode(2);
    { const hs = handles();
      ok(num('m2_r') === 3 && near(num('m2_Cv'), 18.85, 0.01) && near(num('m2_Sv'), 28.27, 0.01), `CB2 initial: C=${val('m2_Cv')}, S=${val('m2_Sv')}`);
      dragTo(hs[0], at(4, 0)); ok(num('m2_r') === 4 && near(num('m2_Cv'), 25.13, 0.01) && near(num('m2_Sv'), 50.27, 0.01), `CB2: r=4 → C=25.13, S=50.27 (${val('m2_Cv')}, ${val('m2_Sv')})`);
      ok(/2πr/.test(val('m2_C')) && /πD/.test(val('m2_Cd')) && /πr²/.test(val('m2_S')), 'CB2: formulas shown as plain text');
      dragTo(hs[1], at(2, 90)); ok(num('m2_r') === 2, 'CB2: top handle also sets r'); dragTo(hs[0], { x: 5, y: 150 }); ok(num('m2_r') >= 1, 'CB2: r ≥ 1'); }
    // Tab 3
    setMode(3);
    { const hs = handles();
      ok(num('m3_r') === 4 && near(num('m3_Lv'), 6.28, 0.01), `CB3 initial: r=4, α=90 → L=${val('m3_Lv')}`);
      dragTo(hs[1], at(4, 180)); ok(near(num('m3_Lv'), 12.57, 0.01) && /180/.test(val('m3_alpha')), 'CB3: α=180 → L = C/2 = 12.57');
      dragTo(hs[0], at(3, 0)); ok(num('m3_r') === 3 && near(num('m3_Lv'), 9.42, 0.01), 'CB3: r=3, α=180 → L=9.42');
      dragTo(hs[1], at(3, 358)); ok(/330/.test(val('m3_alpha')), 'CB3: α clamped to 330°'); dragTo(hs[1], at(3, 2)); ok(/^30/.test(val('m3_alpha')), 'CB3: α clamped to 30°');
      ok($$('#figure-pane svg path').some((p) => p.getAttribute('stroke') === '#f59e0b' && p.getAttribute('stroke-width') === '6'), 'CB3: coloured arc on the circle'); }
    // Tab 4
    setMode(4);
    { const hs = handles(), wedge = () => $$('#figure-pane svg path').find((p) => /rgba\(245,158,11/.test(p.getAttribute('fill') || ''));
      dragTo(hs[0], at(3, 0)); dragTo(hs[1], at(3, 120));
      ok(num('m4_r') === 3 && near(num('m4_Sv'), 9.42, 0.01), `CB4: r=3, α=120 → S=${val('m4_Sv')}`);
      ok(!!wedge() && wedge().style.display !== 'none' && /Z/.test(wedge().getAttribute('d')) && !/NaN/.test(wedge().getAttribute('d')), 'CB4: sector is shaded');
      dragTo(hs[1], at(3, 270)); ok(/ 1 0 /.test(wedge().getAttribute('d')) && near(num('m4_Sv'), Math.PI * 9 * 0.75, 0.01), 'CB4: α=270 → large-arc flag, S = 0.75·πr²'); }
    // KM / EN
    { const checkCB = (lang) => { ok($$('#text-pane .katex').length >= 8 && $$('#text-pane .katex-error, #figure-pane .katex-error').length === 0 && !/\$/.test($('#text-pane').textContent + $('#figure-pane').textContent) && !/NaN|undefined|Infinity/.test($('#text-pane').textContent + $('#figure-pane').textContent), `CB ${lang}: KaTeX ok, no raw $/NaN`); };
      openLesson(PID); for (let m = 1; m <= 4; m++) { setMode(m); checkCB('KM tab ' + m); }
      $('.lang-switch button[data-lang="en"]').click(); openLesson(PID);
      for (let m = 1; m <= 4; m++) { setMode(m); ok(!KH.test($('#text-pane').textContent) && !KH.test($('#figure-pane').textContent), `CB EN tab ${m}: no Khmer`); checkCB('EN tab ' + m); noBad('CB EN tab ' + m); }
      const opts = () => $$('#quiz-box .quiz-opt, #text-pane .quiz-opt');
      ok(opts().length === 3, 'CB quiz: 3 options'); opts()[1].click(); ok(!!$('#text-pane .quiz-bad'), 'CB quiz: wrong → hint'); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && /9/.test($('#text-pane .quiz-ok').textContent) && !/\$/.test($('#text-pane .quiz-ok').textContent), 'CB quiz: correct → explanation');
      $('#projector-btn').click(); ok(document.body.classList.contains('projector') && handles().length >= 2, 'CB projector: figure + handles'); fuzz('CB projector', 20); $('#projector-exit').click();
      $('.lang-switch button[data-lang="km"]').click(); openLesson(PID); setMode(1); }
  }

  /* ====================== មេរៀនទី ១៨: solids-basics-g7 ====================== */
  { const PID = 'solids-basics-g7';
    const val = (k) => { const n = document.getElementById('v-' + k); return n ? (n.dataset.plain != null ? n.dataset.plain : n.textContent).replace(/[០-៩]/g, (d) => '០១២៣៤៥៦៧៨៩'.indexOf(d)) : null; };
    const num = (k) => parseFloat(val(k));
    const SK = 24, SOX = 100, SOY = 255, CYX = 200, CYY = 250, KC = 22;
    const PI = Math.PI;
    ok(G.cubeSL(3) === 36 && G.cubeST(3) === 54 && G.cubeV(3) === 27 && G.boxSL(4, 3, 2) === 28 && G.boxST(4, 3, 2) === 52 && G.boxV(4, 3, 2) === 24 && near(G.cylSL(3, 4), 24 * PI) && near(G.cylST(3, 4), 42 * PI) && near(G.cylV(3, 4), 36 * PI), 'pure: cube, cuboid, cylinder formulas');
    const les = GeoLab.lessons.find((l) => l.id === PID);
    ok(!!les && les.grade.from === 7 && les.grade.to === 7 && les.section === '2d' && les.track === 'core', 'solids-basics-g7 registered: grade 7 · core');
    ok(les.challenges.length === 4 && GeoLab.lessons.length === 38 && ['cuboid', 'cylinder', 'cone'].every((id) => !!GeoLab.lessons.find((l) => l.id === id)), '4 challenges, existing solid lessons kept, 38 lessons');
    openLesson(PID);
    $('#grade-tabs button[data-grade="g7"]').click(); ok(!!$(`#lesson-list button[data-lesson="${PID}"]`), 'SB: appears under Grade 7 filter'); openLesson(PID);
    ok($$('#figure-pane > .mode-switch > button').length === 4, 'SB: 4 tabs');
    for (let m = 1; m <= 4; m++) {
      setMode(m);
      ok(visibleRows().length >= 4 && handles().length >= 2 && handles().every((h) => h.style.touchAction === 'none') && $$('#figure-pane svg').every((s) => s.style.touchAction === 'none'), `SB tab ${m}: ${visibleRows().length} rows, ${handles().length} touch handles`);
      noBad(`SB tab ${m}`); fuzz(`SB tab ${m}`, 150); ok(inView(), `SB tab ${m}: handles inside viewBox`);
      $('#figure-pane .btn-reset').click(); noBad(`SB tab ${m} reset`); ok(nanSvg() === 0, `SB tab ${m}: no NaN attrs`);
      ok(!/\$/.test($('#text-pane .live').textContent), `SB tab ${m}: no raw $ in readouts`);
    }
    setMode(1);
    { const hs = handles(), bars = $$('#figure-pane .fig-controls'), kb = bars[0].querySelectorAll('button'), eb = bars[1].querySelectorAll('button');
      ok(kb.length === 3 && eb.length === 5, 'SB1: 3 solid buttons + 4 element buttons (+ reset)');
      kb[2].click(); eb[2].click(); ok(!!$$('#figure-pane svg path').find((p) => /rgba\(245,158,11/.test(p.getAttribute('fill') || '') && p.style.display !== 'none') && val('m1_dims') === 'r = 2, h = 3', 'SB1: cylinder, lateral surface shown (' + val('m1_dims') + ')');
      kb[1].click(); ok(/a = 4, b = 3, c = 2/.test(val('m1_dims')), 'SB1: cuboid dims'); kb[0].click(); ok(val('m1_dims') === 'a = 3', 'SB1: cube dims');
      dragTo(hs[0], { x: SOX + 5 * SK, y: SOY }); ok(val('m1_dims') === 'a = 5', 'SB1: drag edge a=5'); dragTo(hs[1], { x: SOX, y: SOY - 2 * SK }); ok(val('m1_dims') === 'a = 2', 'SB1: top handle also sets a'); }
    setMode(2);
    { const hs = handles();
      ok(num('m2_a') === 3 && num('m2_SLv') === 36 && num('m2_STv') === 54 && num('m2_Vv') === 27, `SB2 initial: a=3 → ${val('m2_SLv')}, ${val('m2_STv')}, ${val('m2_Vv')}`);
      dragTo(hs[0], { x: SOX + 4 * SK, y: SOY }); ok(num('m2_a') === 4 && num('m2_STv') === 96 && num('m2_Vv') === 64 && /4a² = 4 × 4² = 64/.test(val('m2_SL')), 'SB2: a=4 → S_T=96, V=64');
      dragTo(hs[0], { x: 399, y: 299 }); ok(num('m2_a') <= 6 && inView(), 'SB2: a clamped ≤ 6'); }
    setMode(3);
    { const hs = handles(), P = (x, y, z) => ({ x: SOX + (x + y * 0.5 * Math.cos(40 * PI / 180)) * SK, y: SOY - (z + y * 0.5 * Math.sin(40 * PI / 180)) * SK });
      dragTo(hs[0], { x: SOX + 4 * SK, y: SOY }); dragTo(hs[2], { x: SOX, y: SOY - 2 * SK }); dragTo(hs[1], P(4, 3, 2));
      ok(num('m3_a') === 4 && num('m3_b') === 3 && num('m3_c') === 2 && num('m3_Vv') === 24 && num('m3_SLv') === 28 && num('m3_STv') === 52, `SB3: 4×3×2 → V=${val('m3_Vv')}, S_L=${val('m3_SLv')}, S_T=${val('m3_STv')}`); }
    setMode(4);
    { const hs = handles();
      ok(num('m4_r') === 2 && num('m4_h') === 3, 'SB4 initial: r=2, h=3');
      dragTo(hs[0], { x: CYX + 3 * KC, y: CYY }); dragTo(hs[1], { x: CYX, y: CYY - 4 * KC });
      ok(num('m4_r') === 3 && num('m4_h') === 4 && near(num('m4_Vv'), 113.1, 0.01) && near(num('m4_SLv'), 75.4, 0.01) && near(num('m4_STv'), 131.95, 0.01), `SB4: r=3,h=4 → V=${val('m4_Vv')}, S_L=${val('m4_SLv')}, S_T=${val('m4_STv')}`);
      ok(/2πrh/.test(val('m4_SL')) && /πr²h/.test(val('m4_V')), 'SB4: formulas shown as plain text'); }
    { const checkSB = (lang) => { ok($$('#text-pane .katex').length >= 8 && $$('#text-pane .katex-error, #figure-pane .katex-error').length === 0 && !/\$/.test($('#text-pane').textContent + $('#figure-pane').textContent) && !/NaN|undefined|Infinity/.test($('#text-pane').textContent + $('#figure-pane').textContent), `SB ${lang}: KaTeX ok, no raw $/NaN`); };
      openLesson(PID); for (let m = 1; m <= 4; m++) { setMode(m); checkSB('KM tab ' + m); }
      $('.lang-switch button[data-lang="en"]').click(); openLesson(PID);
      for (let m = 1; m <= 4; m++) { setMode(m); ok(!KH.test($('#text-pane').textContent) && !KH.test($('#figure-pane').textContent), `SB EN tab ${m}: no Khmer`); checkSB('EN tab ' + m); noBad('SB EN tab ' + m); }
      const opts = () => $$('#quiz-box .quiz-opt, #text-pane .quiz-opt');
      ok(opts().length === 3, 'SB quiz: 3 options'); opts()[1].click(); ok(!!$('#text-pane .quiz-bad'), 'SB quiz: wrong → hint'); opts()[0].click();
      ok(!!$('#text-pane .quiz-ok') && /60/.test($('#text-pane .quiz-ok').textContent) && !/\$/.test($('#text-pane .quiz-ok').textContent), 'SB quiz: correct → explanation');
      $('#projector-btn').click(); ok(document.body.classList.contains('projector') && handles().length >= 2, 'SB projector: figure + handles'); fuzz('SB projector', 20); $('#projector-exit').click();
      $('.lang-switch button[data-lang="km"]').click(); openLesson(PID); setMode(1); }
  }

  /* ====================== មេរៀនទី ១៩: reflection-basics-g7 ====================== */
  { const PID = 'reflection-basics-g7';
    const val = (k) => { const n = document.getElementById('v-' + k); return n ? (n.dataset.plain != null ? n.dataset.plain : n.textContent).replace(/[០-៩]/g, (d) => '០១២៣៤៥៦៧៨៩'.indexOf(d)) : null; };
    const num = (k) => parseFloat(val(k));
    const xy = (k) => (val(k).match(/-?[\d.]+/g) || []).map(Number);
    const RC = { x: 200, y: 150 };
    const RL = G.reflLine, RP = G.reflPt;
    ok(near(RL({ x: 100, y: 100 }, RC, 45).x, 250) && near(RL({ x: 100, y: 100 }, RC, 45).y, 250) && near(RL({ x: 300, y: 150 }, RC, 90).x, 100) && RP({ x: 1, y: 2 }, { x: 3, y: 3 }).x === 5 && near(G.angleAt({ x: 0, y: 0 }, { x: 5, y: 0 }, { x: 0, y: 5 }), 90) && G.angleAt({ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 1 }) === 0, 'pure: point/line reflection, angle');
    ok(G.SYM.slice(0, 4).map((s) => s.axes.length).join() === '1,2,3,4' && G.SYM.slice(0, 4).every((s) => s.axes.every((a) => G.symFits(s, a))) && !G.symFits(G.SYM[3], 20) && !G.symFits(G.SYM[0], 0), 'pure: axes count 1,2,3,4 and each axis fits (a wrong line does not)');
    const les = GeoLab.lessons.find((l) => l.id === PID);
    ok(!!les && les.grade.from === 7 && les.grade.to === 7 && les.section === '2d' && les.track === 'core', 'reflection-basics-g7 registered: grade 7 · core');
    ok(les.challenges.length === 4 && GeoLab.lessons.length === 38 && !!GeoLab.lessons.find((l) => l.id === 'geo-transforms'), '4 challenges, geo-transforms kept, 38 lessons');
    openLesson(PID);
    $('#grade-tabs button[data-grade="g7"]').click(); ok(!!$(`#lesson-list button[data-lesson="${PID}"]`), 'RF: appears under Grade 7 filter'); openLesson(PID);
    ok($$('#figure-pane > .mode-switch > button').length === 4, 'RF: 4 tabs');
    for (let m = 1; m <= 4; m++) {
      setMode(m);
      ok(visibleRows().length >= 4 && handles().length >= 1 && handles().every((h) => h.style.touchAction === 'none') && $$('#figure-pane svg').every((s) => s.style.touchAction === 'none'), `RF tab ${m}: ${visibleRows().length} rows, ${handles().length} touch handles`);
      noBad(`RF tab ${m}`); fuzz(`RF tab ${m}`, 150); ok(inView(), `RF tab ${m}: handles inside viewBox`);
      $('#figure-pane .btn-reset').click(); noBad(`RF tab ${m} reset`); ok(nanSvg() === 0, `RF tab ${m}: no NaN attrs`);
      ok(!/\$/.test($('#text-pane .live').textContent), `RF tab ${m}: no raw $ in readouts`);
    }
    setMode(1);
    { const hs = handles(); // [O, M]
      dragTo(hs[1], { x: 275, y: 150 });
      ok(num('m1_OM') === 3 && num('m1_OMp') === 3 && val('m1_O') === '(8, 6)' && val('m1_M') === '(11, 6)' && val('m1_Mp') === '(5, 6)', `RF1: OM=${val('m1_OM')}=OM'=${val('m1_OMp')}, M'=${val('m1_Mp')}`);
      dragTo(hs[0], { x: 200, y: 25 }); const o = xy('m1_O'), mp = xy('m1_Mp');
      ok(o[1] * 25 <= 300 - 100 + 1e-6 && mp[1] >= 0.9 && mp[1] <= 11.1, `RF1: O clamped so M' stays in view (O=${val('m1_O')}, M'=${val('m1_Mp')})`);
      dragTo(hs[1], { x: 399, y: 0 }); ok(num('m1_OM') === num('m1_OMp') && inView() && xy('m1_Mp').every((v) => v >= 0.9 && v <= 15.1), 'RF1: M clamped, OM = OM\' always'); }
    setMode(2);
    { const hs = handles(); // [O, A, B, y]
      ok(near(num('m2_AB'), 3.16, 0.01) && num('m2_AB') === num('m2_ABp'), `RF2 segment: AB=${val('m2_AB')}=A'B'=${val('m2_ABp')}`);
      const vb = $$('#figure-pane .fig-controls')[0].querySelectorAll('button'); ok(vb.length === 2, 'RF2: 2 view buttons (segment / angle)');
      dragTo(hs[2], { x: 225, y: 50 }); ok(num('m2_AB') === num('m2_ABp'), 'RF2: drag B keeps A\'B\' = AB');
      dragTo(hs[0], { x: 200, y: 150 }); vb[1].click();
      dragTo(hs[2], { x: 150, y: 100 }); dragTo(hs[3], { x: 100, y: 50 });
      ok(near(num('m2_ang'), 90, 0.01) && near(num('m2_angp'), 90, 0.01) && val('m2_ang') === '90°', `RF2 angle: ∠xAy=${val('m2_ang')}, ∠x'A'y'=${val('m2_angp')}`);
      dragTo(hs[3], { x: 100, y: 100 }); noBad('RF2 degenerate angle'); ok(num('m2_ang') === 0 && nanSvg() === 0, 'RF2: y on A → angle 0, no NaN');
      dragTo(hs[0], { x: 399, y: 299 }); ok(inView() && nanSvg() === 0, 'RF2: O clamped'); vb[0].click(); }
    setMode(3);
    { const hs = handles(); // [A, d]
      dragTo(hs[1], { x: 200 + 110 * Math.SQRT1_2, y: 150 - 110 * Math.SQRT1_2 });
      ok(val('m3_deg') === '45°' && near(num('m3_AH'), 4.24, 0.01) && num('m3_AH') === num('m3_HAp') && val('m3_perp') === '90°' && val('m3_Ap') === '(10, 2)', `RF3: (d) 45°, AH=${val('m3_AH')}=HA'=${val('m3_HAp')}, A'=${val('m3_Ap')}`);
      dragTo(hs[1], { x: 200, y: 20 }); dragTo(hs[0], { x: 399, y: 299 });
      ok(val('m3_deg') === '90°' && xy('m3_Ap').every((v, i) => v >= 0.4 && v <= (i ? 11.6 : 15.6)), `RF3: vertical (d), A clamped so A' in view (A'=${val('m3_Ap')})`);
      dragTo(hs[0], { x: 200, y: 150 }); ok(num('m3_AH') === 0 && val('m3_perp') !== '90°' && nanSvg() === 0, 'RF3: A on (d) → degenerate handled'); }
    setMode(4);
    { const bars = $$('#figure-pane .fig-controls'), sb = bars[0].querySelectorAll('button'), xb = bars[1].querySelectorAll('button'), hD = handles()[0];
      ok(sb.length === 5 && xb.length === 3, 'RF4: 5 figure buttons + (fold, next, reset)');
      const cnt = [1, 2, 3, 4]; sb.forEach((b, i) => { if (i < 4) { b.click(); ok(num('m4_count') === cnt[i], `RF4: figure ${i + 1} → ${val('m4_count')} axes`); } });
      sb[3].click(); xb[0].click(); ok(val('m4_fit') === 'ត្រួតគ្នាពិតប្រាកដ' && val('m4_axis') === '0°', 'RF4: square fold → coincides (axis ' + val('m4_axis') + ')');
      const seen = []; for (let i = 0; i < 4; i++) { xb[1].click(); seen.push(val('m4_axis')); }
      ok(seen.join() === '90°,45°,135°,0°', 'RF4: next axis cycles through 4 axes: ' + seen.join());
      dragTo(hD, { x: 200 + 120 * Math.cos(50 * Math.PI / 180), y: 150 - 120 * Math.sin(50 * Math.PI / 180) }); ok(val('m4_axis') === '45°', 'RF4: handle snaps to nearest axis (45°)');
      sb[4].click(); ok(val('m4_count') === 'ច្រើនរាប់មិនអស់', 'RF4: circle → infinitely many axes');
      dragTo(handles()[0], { x: 200 + 100 * Math.cos(40 * Math.PI / 180), y: 150 - 100 * Math.sin(40 * Math.PI / 180) }); ok(val('m4_axis') === '45°' && val('m4_fit') === 'ត្រួតគ្នាពិតប្រាកដ', 'RF4: circle axis free (15° steps)');
      sb[1].click(); ok(num('m4_count') === 2, 'RF4: rectangle 2 axes'); }
    { const checkRF = (lang) => { ok($$('#text-pane .katex').length >= 8 && $$('#text-pane .katex-error, #figure-pane .katex-error').length === 0 && !/\$/.test($('#text-pane').textContent + $('#figure-pane').textContent) && !/NaN|undefined|Infinity/.test($('#text-pane').textContent + $('#figure-pane').textContent), `RF ${lang}: KaTeX ok, no raw $/NaN`); };
      openLesson(PID); for (let m = 1; m <= 4; m++) { setMode(m); checkRF('KM tab ' + m); }
      $('.lang-switch button[data-lang="en"]').click(); openLesson(PID);
      for (let m = 1; m <= 4; m++) { setMode(m); ok(!KH.test($('#text-pane').textContent) && !KH.test($('#figure-pane').textContent), `RF EN tab ${m}: no Khmer`); checkRF('EN tab ' + m); noBad('RF EN tab ' + m); }
      const opts = () => $$('#quiz-box .quiz-opt, #text-pane .quiz-opt');
      ok(opts().length === 3, 'RF quiz: 3 options'); opts()[0].click(); ok(!!$('#text-pane .quiz-bad'), 'RF quiz: wrong → hint'); opts()[1].click();
      ok(!!$('#text-pane .quiz-ok') && /2/.test($('#text-pane .quiz-ok').textContent) && !/\$/.test($('#text-pane .quiz-ok').textContent), 'RF quiz: correct → explanation');
      $('#projector-btn').click(); ok(document.body.classList.contains('projector') && handles().length >= 1, 'RF projector: figure + handles'); fuzz('RF projector', 20); $('#projector-exit').click();
      $('.lang-switch button[data-lang="km"]').click(); openLesson(PID); setMode(1); }
  }

  { /* geo-transforms: ចលនា Play/Pause */
    const mover = () => $('#figure-pane svg [data-kind="mover"]');
    const play = () => $('#figure-pane .btn-play');
    const modeBtn = (m) => $(`#figure-pane .fig-controls button[data-mode="${m}"]`);
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const shown = () => mover().style.display !== 'none';
    const mp = () => (mover().getAttribute('points') || '');
    openLesson('geo-transforms');
    ok(!!play() && /លេងចលនា/.test(play().textContent) && !KH.test('') && !!mover() && !shown(), 'GT anim KM: ▶ លេងចលនា button present, mover hidden');
    play().click(); ok(shown() && /ផ្អាក/.test(play().textContent), 'GT anim: click → playing, label ⏸ ផ្អាក');
    play().click(); ok(!/ផ្អាក/.test(play().textContent) && shown(), 'GT anim: pause keeps frame, label back to ▶');
    const frozen = mp(); await wait(150); ok(mp() === frozen, 'GT anim: paused frame is stable');
    modeBtn('translate').click(); ok(!shown() && /លេងចលនា/.test(play().textContent), 'GT anim: switching mode stops animation');
    play().click(); dragTo(handles()[0], { x: 70, y: 205 }); ok(!shown(), 'GT anim: dragging a vertex stops animation');
    play().click(); $('#figure-pane .btn-reset').click(); ok(!shown(), 'GT anim: Reset stops animation');
    ['reflect', 'translate', 'rotate'].forEach((m) => { modeBtn(m).click(); play().click(); ok(shown() && !/NaN|Infinity/.test(mp()), `GT anim ${m}: frame has valid points`); modeBtn(m).click(); });
    { /* headless virtual-time ไม่ยิง rAF → ใช้ตัวแทน setTimeout */ const raf0 = window.requestAnimationFrame, caf0 = window.cancelAnimationFrame; let clock = performance.now();
      window.requestAnimationFrame = (cb) => setTimeout(() => { clock += 100; cb(clock); }, 10); window.cancelAnimationFrame = (id) => clearTimeout(id);
      const pn = performance.now.bind(performance); performance.now = () => clock;
      modeBtn('reflect').click(); play().click(); await wait(1000); ok(!shown() && /លេងចលនា/.test(play().textContent) && !/NaN/.test(mp()), 'GT anim: runs to completion then returns to idle (stubbed rAF)');
      window.requestAnimationFrame = raf0; window.cancelAnimationFrame = caf0; performance.now = pn; }
    $('.lang-switch button[data-lang="en"]').click(); openLesson('geo-transforms');
    ok(/Play/.test(play().textContent) && !KH.test(play().textContent), 'GT anim EN: ▶ Play animation, no Khmer'); play().click(); ok(/Pause/.test(play().textContent) && !KH.test(play().textContent), 'GT anim EN: ⏸ Pause');
    modeBtn('rotate').click();
    $('.lang-switch button[data-lang="km"]').click(); openLesson('geo-transforms');
  }

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
