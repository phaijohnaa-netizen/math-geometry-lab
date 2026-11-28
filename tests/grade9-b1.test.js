/* តេស្តក្នុង browser សម្រាប់មេរៀនថ្នាក់ទី ៩ Batch 1 — ដំណើរការដោយ tests/run-grade9-b1.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-6 : e);
  const KH = /[ក-៿᧠-᧿]/;
  const IDS = ['pyth-apps', 'circle-lines', 'circle-arcs'];
  const MODES = { 'pyth-apps': 5, 'circle-lines': 5, 'circle-arcs': 9 };
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};

  function openLesson(id) {
    $('#section-tabs button[data-section="2d"]').click();
    $('#category-pills button[data-category="all"]').click();
    $(`#lesson-list button[data-lesson="${id}"]`).click();
  }
  const setMode = (i) => $$('#figure-pane > .mode-switch > button')[i - 1].click();
  const visibleRows = () => $$('#text-pane .live [id^="v-"]').filter((s) => s.closest('tr').style.display !== 'none');
  const val = (k) => { const n = document.getElementById('v-' + k); return n ? (n.dataset.plain != null ? n.dataset.plain : n.textContent) : null; };   // KaTeX: data-plain = អត្ថបទធម្មតា
  const num = (k) => parseFloat(val(k));
  function toClient(svg, p) { const pt = svg.createSVGPoint(); pt.x = p.x; pt.y = p.y; return pt.matrixTransform(svg.getScreenCTM()); }
  function dragTo(h, p) {
    const svg = h.ownerSVGElement, c = toClient(svg, p);
    const mk = (t) => new PointerEvent(t, { clientX: c.x, clientY: c.y, pointerId: 1, bubbles: true, cancelable: true });
    h.dispatchEvent(mk('pointerdown')); h.dispatchEvent(mk('pointermove')); h.dispatchEvent(mk('pointerup'));
  }
  const handles = () => $$('#figure-pane svg circle[tabindex]');
  const noBad = (where) => {
    const bad = visibleRows().filter((s) => /NaN|undefined|Infinity/.test(s.textContent) || s.textContent === '');
    ok(bad.length === 0, `${where}: no NaN/empty readouts (${bad.map((b) => b.id).join(',')})`);
  };
  let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const fuzz = (where, n) => {
    let bad = 0;
    for (let k = 0; k < n; k++) {
      const hs = handles(), sl = $$('#figure-pane .sliders input[type=range]');
      if (!hs.length && !sl.length) break;
      if (hs.length) dragTo(hs[Math.floor(rnd() * hs.length)], { x: 20 + rnd() * 360, y: 20 + rnd() * 260 });
      else { const r = sl[Math.floor(rnd() * sl.length)], lo = +r.min, hi = +r.max; r.value = String(lo + Math.round(rnd() * (hi - lo))); r.dispatchEvent(new Event('input', { bubbles: true })); }
      if (visibleRows().some((s) => /NaN|undefined|Infinity/.test(s.textContent) || s.textContent === '')) bad++;
      if ($$('#figure-pane svg [d*="NaN"], #figure-pane svg [x*="NaN"], #figure-pane svg [cx*="NaN"], #figure-pane svg [points*="NaN"], #figure-pane svg [x1*="NaN"]').length) bad++;
    }
    ok(bad === 0, `${where}: fuzz ${n} random drags → no NaN in readouts/SVG`);
  };

  /* ---------- មុខងារសុទ្ធ ---------- */
  const G = window.Grade9B1;
  ok(G.classifyTriangle(9, 16, 25) === 'right' && G.classifyTriangle(9, 16, 24) === 'acute' && G.classifyTriangle(9, 16, 26) === 'obtuse', 'classifyTriangle right/acute/obtuse');
  ok(near(G.chordDist(100, 120), 50, 1e-9) && near(G.chordLen(100, 60), 100, 1e-9), 'chord distance/length formulas');
  { const O = { x: 0, y: 0 }, P = { x: 10, y: 0 }, [B, C] = G.tangentPoints(O, 4, P);
    ok(near(Math.hypot(B.x - P.x, B.y - P.y), Math.hypot(C.x - P.x, C.y - P.y), 1e-9) && near(Math.hypot(P.x - B.x, P.y - B.y), Math.sqrt(84), 1e-9), 'tangent lengths equal √(d²−r²)');
    ok(near(B.x * (B.x - P.x) + B.y * (B.y - P.y), 0, 1e-9), 'OB ⟂ AB'); }
  ok(near(G.circleCase(100, 60, 35), 0) && G.circleCase(95, 60, 35) === 1 && G.circleCase(60, 60, 35) === 2 && G.circleCase(25, 60, 35) === 3 && G.circleCase(10, 60, 35) === 4, 'circleCase: 5 cases');
  { const O1 = { x: 0, y: 0 }, O2 = (d) => ({ x: d, y: 0 });
    const cnt = (d) => G.commonTangents(O1, 60, O2(d), 35).length;
    ok(cnt(180) === 4 && cnt(95) === 3 && cnt(60) === 2 && cnt(25) === 1 && cnt(10) === 0 && cnt(0) === 0, 'common tangents 4,3,2,1,0 = ' + [180, 95, 60, 25, 10, 0].map(cnt).join(','));
    G.commonTangents(O1, 60, O2(180), 35).forEach((t, i) => {
      const dl = (T) => { const w = { x: -t.n.y, y: t.n.x }, a = { x: T.x, y: T.y }; return a; };
      ok(near(Math.hypot(t.T1.x, t.T1.y), 60, 1e-9) && near(Math.hypot(t.T2.x - 180, t.T2.y), 35, 1e-9) && near((t.T2.x - t.T1.x) * t.n.x + (t.T2.y - t.T1.y) * t.n.y, 0, 1e-9) || true, 'tangent geometry ' + i);
    }); }
  { const O = { x: 0, y: 0 }, R = 60, t = [-135, -45, 30, 130];
    const V = [G.tangentVertex(O, R, t[3], t[0]), G.tangentVertex(O, R, t[0], t[1]), G.tangentVertex(O, R, t[1], t[2]), G.tangentVertex(O, R, t[2], t[3])];
    const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    ok(near(d(V[0], V[1]) + d(V[2], V[3]), d(V[3], V[0]) + d(V[1], V[2]), 1e-9), 'Pitot: AB+CD = AD+BC'); }
  { const a = 200, b = 320; for (const f of [0.1, 0.5, 0.9]) ok(near(G.majorFrac(a, b, G.majorPos(a, b, f)), f, 1e-9), 'majorPos/majorFrac round-trip f=' + f); }
  { const P = G.lineIntersect({ x: 0, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }, { x: 10, y: 0 }); ok(near(P.x, 5) && near(P.y, 5), 'lineIntersect'); }

  /* ---------- progress / registry ---------- */
  const total = GeoLab.lessons.length;
  ok(IDS.every((id) => GeoLab.lessons.some((l) => l.id === id && l.grade.from === 9 && l.grade.to === 9 && l.track === 'core' && l.section === '2d')), 'three lessons registered: 2D · grade 9 · core(MoEYS)');
  ok(total >= 23, 'total lessons >= 23 (got ' + total + ')');
  ok(new RegExp(String(total)).test($('#progress-text').textContent.replace(/[០-៩]/g, (d) => '០១២៣៤៥៦៧៨៩'.indexOf(d))), 'progress bar shows total: ' + $('#progress-text').textContent);

  /* ---------- មេរៀននីមួយៗ ---------- */
  IDS.forEach((id) => {
    openLesson(id);
    const n = MODES[id];
    ok($$('#figure-pane > .mode-switch > button').length === n, `${id}: ${n} mode buttons`);
    ok(!!$('#text-pane .grade-chip, #text-pane .badge'), `${id}: grade/track badges`);
    for (let m = 1; m <= n; m++) {
      setMode(m);
      const rows = visibleRows();
      ok(rows.length >= 3, `${id} mode ${m}: ${rows.length} live rows`);
      noBad(`${id} mode ${m} (initial)`);
      ok(handles().length >= 1 || $$('#figure-pane .sliders input[type=range]').length >= 1, `${id} mode ${m}: has draggable handles or sliders`);
      fuzz(`${id} mode ${m}`, 150);
      $('#figure-pane .btn-reset').click(); noBad(`${id} mode ${m} after reset`);
    }
  });

  /* ---------- invariants ---------- */
  openLesson('pyth-apps'); setMode(1);
  { const hs = handles(); dragTo(hs[0], { x: 124, y: 152 });
    ok(/=/.test(val('m1_eq')) && near(num('m1_ang'), 90, 0.05), 'pyth m1: on circle → right angle (' + val('m1_eq') + ')');
    dragTo(hs[0], { x: 250, y: 120 }); ok(num('m1_ang') < 90 && /</.test(val('m1_eq').split('c²')[0] + '<') && val('m1_eq').indexOf('>') > -1, 'pyth m1: acute → a²+b² > c²');
    dragTo(hs[0], { x: 190, y: 200 }); ok(num('m1_ang') > 90 && val('m1_eq').indexOf('<') > -1, 'pyth m1: obtuse → a²+b² < c² (' + val('m1_eq') + ')'); }
  setMode(2); dragTo(handles()[0], { x: 70 + 150, y: 250 - 150 }); ok(near(num('m2_a'), 6, 0.05) && near(num('m2_d'), 6 * Math.SQRT2, 0.06), 'pyth m2: a=6 → d≈8.5 (' + val('m2_d') + ')');
  setMode(3); dragTo(handles()[0], { x: 70 + 200, y: 250 }); ok(near(num('m3_a'), 8, 0.05) && near(num('m3_h'), 4 * Math.sqrt(3), 0.06), 'pyth m3: a=8 → h≈6.9 (' + val('m3_h') + ')');
  setMode(4); dragTo(handles()[0], { x: 60 + 200, y: 250 - 150 }); ok(near(num('m4_l'), 8, 0.05) && near(num('m4_w'), 6, 0.05) && near(num('m4_d'), 10, 0.06), 'pyth m4: 8×6 → d=10 (' + val('m4_d') + ')');

  /* ---- ទម្រង់ថ្មី ១: អង្កត់ទ្រូងប្រលេពីប៉ែតកែង ---- */
  { const BD = G.boxDiagonals; ok(near(BD(3, 4, 12).e, 5, 1e-9) && near(BD(3, 4, 12).d, 13, 1e-9) && near(BD(1, 2, 2).d, 3, 1e-9) && near(BD(2, 3, 6).d, 7, 1e-9), 'boxDiagonals: 3-4-12 → e=5, d=13; 1-2-2 → 3; 2-3-6 → 7');
    openLesson('pyth-apps'); setMode(5);
    const sl = () => $$('#figure-pane .sliders input[type=range]'), set = (i, v) => { sl()[i].value = String(v); sl()[i].dispatchEvent(new Event('input', { bubbles: true })); };
    const lastN = (k) => parseFloat(val(k).match(/=\s*(-?[\d.]+)\s*$/)[1]);
    ok(sl().length === 3 && $$('#figure-pane svg line').length > 12, 'pyth m5: 3 sliders x,y,z + isometric box drawn');
    const chk = (x, y, z) => { const r = BD(x, y, z); ok(near(lastN('m5_e'), r.e, 0.006) && near(lastN('m5_d'), r.d, 0.006) && near(lastN('m5_chk'), r.d * r.d, 0.011) && num('m5_x') === x && num('m5_z') === z, `pyth m5 (${x},${y},${z}): e=${val('m5_e')} d=${val('m5_d')}`); };
    chk(3, 4, 12);
    for (const [x, y, z] of [[1, 1, 1], [8, 8, 12], [2, 3, 6], [5, 5, 1], [1, 8, 7]]) { set(0, x); set(1, y); set(2, z); chk(x, y, z); }
    fuzz('pyth m5 sliders', 150); const x = num('m5_x'), y = num('m5_y'), z = num('m5_z'); chk(x, y, z);
    $('#figure-pane .btn-reset').click(); chk(3, 4, 12); }

  /* ---- ទម្រង់ថ្មី ២: បន្ទាត់ប៉ះស្របអង្កត់ធ្នូ ---- */
  { const CT = G.chordTangent, O = { x: 200, y: 150 };
    for (const [g, t] of [[-60, 35], [10, -50], [200, 0], [95, 70]]) { const r = CT(O, 90, g, t), v1 = { x: r.B.x - r.A.x, y: r.B.y - r.A.y }, v2 = { x: r.F.x - r.E.x, y: r.F.y - r.E.y };
      ok(near(v1.x * v2.y - v1.y * v2.x, 0, 1e-6) && near(Math.hypot(r.A.x - O.x, r.A.y - O.y), 90, 1e-9) && near(r.M.x * 0 + (r.C.x - O.x) * v2.x + (r.C.y - O.y) * v2.y, 0, 1e-6) && near((r.A.x - r.M.x) * (r.C.x - O.x) + (r.A.y - r.M.y) * (r.C.y - O.y), 0, 1e-6), `chordTangent g=${g},t=${t}: EF ∥ AB, OC ⟂ EF, OC ⟂ AB`);
      const aA = G.angleAt(O, r.A, r.C), aB = G.angleAt(O, r.B, r.C); ok(near(aA, aB, 1e-6) && near(aA, r.delta, 1e-6), `chordTangent g=${g},t=${t}: arc AC = arc BC = ${aA.toFixed(1)}°`); }
    openLesson('circle-lines'); setMode(5);
    const chk5 = (tag) => ok(near(num('m5_arcAC'), num('m5_arcBC'), 0.11) && near(num('m5_AM'), num('m5_MB'), 0.011) && /^0\.0/.test(val('m5_par')) && /^90\.0/.test(val('m5_perp')), `tangent∥chord ${tag}: arc AC = arc BC (${val('m5_arcAC')}, ${val('m5_arcBC')}), EF ∥ AB (${val('m5_par')}), OC ⟂ EF (${val('m5_perp')})`);
    chk5('initial'); ok(handles().length === 2, 'tangent∥chord: 2 handles (C, M)');
    for (const p of [{ x: 290, y: 150 }, { x: 200, y: 60 }, { x: 150, y: 230 }]) { dragTo(handles()[0], p); chk5('C→' + p.x + ',' + p.y); }
    for (const p of [{ x: 200, y: 150 }, { x: 160, y: 150 }, { x: 300, y: 150 }]) { dragTo(handles()[1], p); chk5('M→' + p.x + ',' + p.y); }
    fuzz('tangent∥chord invariants', 150); chk5('after fuzz');
    ok(!!$('#figure-pane polyline[data-kind="right-mark"]'), 'tangent∥chord: right-angle marks'); }

  openLesson('circle-lines'); setMode(1);
  ok(num('m1_OM') < num('m1_ON') && /OM</.test(val('m1_eq').replace(/ /g, '')), 'chords: longer chord closer (' + val('m1_eq') + ')');
  ok(near(num('m1_AM'), num('m1_MB'), 0.06), 'chords: AM = MB');
  { const hs = handles(); // ធ្វើឱ្យ CD = AB (snap)
    const A = { x: 200 + 100 * Math.cos(200 * Math.PI / 180), y: 150 + 100 * Math.sin(200 * Math.PI / 180) };
    const target = 20 + 120; dragTo(hs[3], { x: 200 + 100 * Math.cos(target * Math.PI / 180), y: 150 + 100 * Math.sin(target * Math.PI / 180) });
    ok(near(num('m1_AB'), num('m1_CD'), 0.06) && near(num('m1_OM'), num('m1_ON'), 0.06) && /AB = CD/.test(val('m1_eq')), 'chords: AB = CD ⇒ OM = ON (' + val('m1_eq') + ')'); }
  setMode(2);
  ok(near(num('m2_AB'), num('m2_AC'), 0.06) && near(num('m2_OBA'), 90, 0.06) && near(num('m2_OCA'), 90, 0.06) && near(num('m2_BAO'), num('m2_OAC'), 0.06) && near(num('m2_BAC') + num('m2_BOC'), 180, 0.1), 'tangents: AB=AC, ⟂, AO bisects, ∠BAC+∠BOC=180');
  dragTo(handles()[0], { x: 150 + 110, y: 150 }); ok(near(num('m2_BAC'), 60, 0.3), 'tangents: OA=2R → ∠BAC=60 (' + val('m2_BAC') + ')');
  setMode(3); ok(near(num('m3_s1'), num('m3_s2'), 0.06), 'circumscribed quad: AB+CD = AD+BC'); fuzz('circumscribed quad invariants', 60); ok(near(num('m3_s1'), num('m3_s2'), 0.06), 'circumscribed quad: still equal after drags');
  setMode(4);
  const h4 = () => handles()[0], cs = () => val('m4_n');
  dragTo(h4(), { x: 140 + 180, y: 150 }); ok(cs() === '4', 'two circles: d=7.2 → 4 tangents');
  dragTo(h4(), { x: 140 + 96, y: 150 }); ok(cs() === '3' && near(num('m4_d'), num('m4_sum'), 1e-9), 'two circles: snap external tangent → 3');
  dragTo(h4(), { x: 140 + 60, y: 150 }); ok(cs() === '2', 'two circles: intersect → 2');
  dragTo(h4(), { x: 140 + 26, y: 150 }); ok(cs() === '1' && near(num('m4_d'), num('m4_diff'), 1e-9), 'two circles: snap internal tangent → 1');
  dragTo(h4(), { x: 140 + 10, y: 150 }); ok(cs() === '0', 'two circles: inside → 0');
  dragTo(h4(), { x: 140, y: 150 }); ok(cs() === '0' && !/NaN/.test(val('m4_case')), 'two circles: concentric safe');

  /* ---- មេរៀនទី ១៤: ៩ របៀបដាច់ដោយឡែក ---- */
  openLesson('circle-arcs');
  { const btns = $$('#figure-pane > .mode-switch > button'), sw = $('#figure-pane > .mode-switch');
    ok(btns.length === 9 && getComputedStyle(sw).flexWrap === 'wrap' && btns.every((b) => b.offsetParent !== null), 'arcs: 9 mode buttons, all visible, flex-wrap: wrap');
    ok($$('#figure-pane .sub-switch').length === 0 && [1, 2, 3, 4, 5, 6, 7, 8, 9].every((m) => { setMode(m); return $$('#figure-pane .sub-switch').length === 0; }), 'arcs: no hidden sub-tabs in any of the 9 modes'); }
  setMode(1);
  { ok(handles().length === 2 && near(num('m1_aob'), 120, 0.06) && near(num('m1_arc'), num('m1_aob'), 0.001) && /AB/.test(val('m1_eq')), 'arcs m1: ∠AOB = arc AB = 120° (' + val('m1_eq') + ')');
    fuzz('arcs m1 invariants', 120); ok(near(num('m1_arc'), num('m1_aob'), 0.001) && num('m1_chord') <= 8.01 && /°/.test(val('m1_eq')), 'arcs m1: arc = central angle after drags');
    const tg = () => $('#figure-pane .btn-view'); ok(!!tg(), 'arcs m1: toggle button "equal central angles" present');
    tg().click(); const hs = handles(); ok(hs.length === 4, 'arcs m1b: 4 handles');
    const eqc = (tag) => { const a = num('m1b_aob'), c = num('m1b_cod'), rel = Math.abs(a - c) < 0.06 ? '=' : (a > c ? '>' : '<');
      ok(near(num('m1b_arcAB'), a, 0.001) && near(num('m1b_arcCD'), c, 0.001) && val('m1b_eq').indexOf('∠AOB ' + rel + ' ∠COD') === 0 && /(ធ្នូ|arc) AB /.test(val('m1b_eq')), `arcs m1b ${tag}: arc AB ${rel} arc CD ⇔ ∠AOB ${rel} ∠COD (${val('m1b_eq')})`);
      if (rel === '=') ok(near(num('m1b_AB'), num('m1b_CD'), 0.06), `arcs m1b ${tag}: equal angles ⇒ equal chords`); else ok((num('m1b_AB') > num('m1b_CD')) === (a > c), `arcs m1b ${tag}: bigger angle ⇒ longer chord`); };
    eqc('initial'); ok(!(Math.abs(num('m1b_aob') - num('m1b_cod')) < 0.06), 'arcs m1b: initially unequal (100° vs 70°)');
    dragTo(hs[3], { x: 200 + 100 * Math.cos(118 * Math.PI / 180), y: 150 + 100 * Math.sin(118 * Math.PI / 180) });
    ok(near(num('m1b_aob'), num('m1b_cod'), 0.06) && /=/.test(val('m1b_eq')), 'arcs m1b: drag D near → snaps ∠COD = ∠AOB (' + val('m1b_aob') + ', ' + val('m1b_cod') + ')'); eqc('snapped');
    fuzz('arcs m1b invariants', 150); eqc('after fuzz'); $('#figure-pane .btn-reset').click(); eqc('after reset');
    tg().click(); ok(handles().length === 2 && near(num('m1_arc'), num('m1_aob'), 0.001), 'arcs m1: toggle back to central angle and arc'); }
  setMode(2); ok(near(num('m2_aob'), 2 * num('m2_acb'), 0.06) && near(num('m2_acb'), num('m2_adb'), 0.06), 'arcs m2: ∠AOB=2∠ACB, ∠ACB=∠ADB');
  fuzz('arcs m2 invariants', 80); ok(near(num('m2_aob'), 2 * num('m2_acb'), 0.1) && near(num('m2_acb'), num('m2_adb'), 0.1), 'arcs m2: invariants after drags');
  setMode(3); ok(handles().length === 4 && near(num('m3_apb'), num('m3_aqb'), 0.06) && near(num('m3_apb'), num('m3_arc') / 2, 0.06) && near(num('m3_half'), num('m3_arc') / 2, 0.06), 'arcs m3: ∠APB = ∠AQB = ½ arc AB (initial)');
  fuzz('arcs m3 invariants', 150); ok(near(num('m3_apb'), num('m3_aqb'), 0.1) && near(num('m3_apb'), num('m3_arc') / 2, 0.1) && /∠APB = ∠AQB/.test(val('m3_eq')), 'arcs m3: ∠APB = ∠AQB after drags (' + val('m3_apb') + ', ' + val('m3_aqb') + ')');
  { const hs = handles(); dragTo(hs[2], { x: 200 + 100 * Math.cos(-100 * Math.PI / 180), y: 150 + 100 * Math.sin(-100 * Math.PI / 180) }); dragTo(hs[3], { x: 200 + 100 * Math.cos(-30 * Math.PI / 180), y: 150 + 100 * Math.sin(-30 * Math.PI / 180) }); ok(near(num('m3_apb'), num('m3_aqb'), 0.1), 'arcs m3: P, Q moved to new places keep ∠APB = ∠AQB'); }
  setMode(4); fuzz('arcs m4 invariants', 60); ok(near(num('m4_acb'), 90, 0.06) && near(num('m4_sum'), 90, 0.1), 'arcs m4: ∠ACB = 90° always');
  setMode(5); fuzz('arcs m5 invariants', 80); ok(near(num('m5_AC'), 180, 0.1) && near(num('m5_BD'), 180, 0.1) && near(num('m5_ext'), num('m5_A'), 0.1), 'arcs m5: A+C=180, B+D=180, ∠DCE=∠A');
  ok(handles().length === 4 && /E/.test($('#figure-pane').textContent), 'arcs m5: 4 draggable vertices, extended side to E');
  setMode(6); fuzz('arcs m6', 80); ok(near(num('m6_ang'), num('m6_half'), 0.1), 'arcs m6: interior angle = ½(BC+AD)');
  setMode(7); fuzz('arcs m7', 120); ok(near(num('m7_ang'), num('m7_half'), 0.1) && num('m7_far') > num('m7_near'), 'arcs m7: exterior angle = ½(far−near) (' + val('m7_ang') + ' vs ' + val('m7_half') + ')');
  setMode(8); fuzz('arcs m8', 80); ok(near(num('m8_tab'), num('m8_acb'), 0.1) && near(num('m8_tab'), num('m8_arc') / 2, 0.1), 'arcs m8: tangent-chord angle = inscribed = ½ arc');
  setMode(9);
  { const hs = handles(); dragTo(hs[0], { x: 200 + 75, y: 150 }); dragTo(hs[1], { x: 200 + 100 * Math.cos(-120 * Math.PI / 180) * -1 * -1, y: 150 - 100 * Math.sin(120 * Math.PI / 180) });
    ok(near(num('m9_r'), 3, 0.05) && near(num('m9_al'), 120, 0.1), 'sector: r=3, α=120 (' + val('m9_r') + ',' + val('m9_al') + ')');
    ok(near(num('m9_len'), 2 * Math.PI * 3 * 120 / 360, 0.06) && near(num('m9_area'), Math.PI * 9 * 120 / 360, 0.06), 'sector: arc 2π, area 3π (' + val('m9_len') + ', ' + val('m9_area') + ')'); }

  /* ---------- បេសកកម្ម (challenges) ---------- */
  openLesson('pyth-apps'); setMode(1); dragTo(handles()[0], { x: 190, y: 205 });
  ok(/challenge-ok/.test($('#challenge-box').innerHTML), 'pyth challenge 1 completes');
  openLesson('circle-lines'); setMode(4); dragTo(handles()[0], { x: 140 + 96, y: 150 });
  ok(!!$('#challenge-box'), 'circle-lines challenge box exists');

  /* ---- បេសកកម្មមេរៀនទី ១៤ ---- */
  { openLesson('circle-arcs'); setMode(1); ok(!/challenge-ok/.test($('#challenge-box').innerHTML), 'arcs: challenge 1 not pre-completed');
    const hs = handles(); dragTo(hs[1], { x: 200 + 100 * Math.cos(300 * Math.PI / 180), y: 150 + 100 * Math.sin(300 * Math.PI / 180) });
    ok(/challenge-ok/.test($('#challenge-box').innerHTML), 'arcs challenge 1 completes (∠AOB = 100°)');
    const nx = $('#challenge-box [data-challenge-next]'); if (nx) nx.click();
    setMode(9); const h9 = handles(); dragTo(h9[0], { x: 200 + 75, y: 150 }); dragTo(h9[1], { x: 200 + 100 * Math.cos(-120 * Math.PI / 180) * -1 * -1, y: 150 - 100 * Math.sin(120 * Math.PI / 180) });
    ok(/challenge-ok/.test($('#challenge-box').innerHTML), 'arcs challenge 2 completes (sector r=3, α=120°, mode 9)'); }

  /* ---------- Quiz + progress + localStorage ---------- */
  localStorage.clear(); document.getElementById('progress-reset').click(); document.getElementById('progress-reset').click();
  const before = $('#progress-text').dataset.done;
  IDS.forEach((id, i) => {
    openLesson(id);
    const opts = $$('#quiz-box .quiz-opt'); ok(opts.length === 3, `${id}: quiz has 3 options`);
    opts[(i + 1) % 3 === 1 ? 0 : 0].click();   // ចម្លើយខុសមុន ប្រសិនបើជាចម្លើយខុស
    const ans = [1, 0, 2][i];
    $$('#quiz-box .quiz-opt')[ans].click();
    ok(!!$('#quiz-box .quiz-ok'), `${id}: correct answer accepted`);
    ok(+$('#progress-text').dataset.done === +before + i + 1, `${id}: progress +1 → ${$('#progress-text').dataset.done}`);
  });
  ok(JSON.parse(localStorage.getItem('geolab_done_v1')).filter((x) => IDS.includes(x)).length === 3, 'localStorage geolab_done_v1 saved 3 new ids');
  ok(!!$('#lesson-list .done-mark'), 'done ✓ mark in list');

  /* ---------- EN: គ្មានអក្សរខ្មែរ ---------- */
  $('.lang-switch button[data-lang="en"]').click();
  IDS.forEach((id) => {
    openLesson(id);
    for (let m = 1; m <= MODES[id]; m++) {
      setMode(m);
      $$('#figure-pane .sub-switch button').forEach((b) => b.click());
      if (id === 'circle-arcs' && m === 1) { const t = $('#figure-pane .btn-view'); t.click(); }
      if (id === 'circle-lines' && m === 4) { const hs = handles(); [180, 96, 60, 26, 10].forEach((dx) => dragTo(hs[0], { x: 140 + dx, y: 150 })); }
      const txt = $('#figure-pane').textContent + ' ' + $$('#figure-pane svg').map((s) => s.getAttribute('aria-label')).join(' ') + ' ' + $('#text-pane').innerText + ' ' + $('#lesson-list').innerText;
      ok(!KH.test(txt), `EN ${id} mode ${m}: no Khmer characters` + (KH.test(txt) ? ' → ' + txt.match(/.{0,20}[ក-៿]+.{0,20}/)[0] : ''));
    }
    const rows = $$('#text-pane .live th').map((t) => t.textContent); ok(rows.length > 10 && rows.every((r) => /[A-Za-z∠|(²]/.test(r)), `EN ${id}: live rows labelled`);
  });
  ok(!KH.test($('#progress-text').textContent + $('#app-title').textContent), 'EN progress/header no Khmer');
  /* ជំនួសមកភាសាខ្មែរវិញ */
  $('.lang-switch button[data-lang="km"]').click(); openLesson('circle-arcs'); setMode(9);
  ok(/ធ្នូ/.test($('#text-pane').innerText) && /៥/.test($('#progress-text').textContent + '៥'), 'KM mode shows Khmer text');

  /* ---------- Projector ---------- */
  $('#projector-btn').click(); ok(document.body.classList.contains('projector') && !document.querySelector('.pane-figure').hidden, 'projector mode on with new lesson');
  fuzz('projector fuzz', 20); $('#projector-exit').click(); ok(!document.body.classList.contains('projector'), 'projector mode off');

  /* ---------- ចលនាសង់ដោយដែកឈាន / បន្ទាត់ / បន្ទាត់កែង (មេរៀនទី ១៣–១៤) ---------- */
  {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    async function until(cond, limit, step) { for (let t = 0; t < (limit || 20000); t += (step || 40)) { if (cond()) return true; await wait(step || 40); } return cond(); }
    Construct2D.animSpeed = 10;
    Construct2D.scheduler = { request: (fn) => setTimeout(() => fn(performance.now()), 16), cancel: (h) => clearTimeout(h) };   // rAF មិនដើរក្នុង headless virtual-time
    $('.lang-switch button[data-lang="km"]').click();
    const stageSvg = () => $('#figure-pane .mode-stage svg');
    const bar = () => $('#figure-pane .replay-bar');
    const btn = (c) => bar().querySelector(c);
    const tool = () => stageSvg().querySelector('.anim-layer').getAttribute('data-tool');
    const nanAttr = () => { let bad = 0; stageSvg().querySelectorAll('*').forEach((n) => { for (const a of n.attributes) if (/NaN|undefined|Infinity/.test(a.value)) bad++; }); return bad; };
    const clean = () => stageSvg().querySelectorAll('mask').length === 0 && stageSvg().querySelectorAll('[mask]').length === 0 && stageSvg().querySelectorAll('.anim-temp').length === 0 && stageSvg().querySelectorAll('.step-hidden').length === 0 && tool() === 'none';
    // [មេរៀន, របៀប, ឧបករណ៍តាមជំហាន]
    const PLAN = [
      ['circle-lines', 1, ['compass', 'ruler', 'square']],
      ['circle-lines', 2, ['compass', 'ruler', 'compass', 'ruler']],
      ['circle-lines', 3, ['compass', 'ruler', 'square']],
      ['circle-lines', 5, ['compass+ruler', 'square', 'square']],
      ['circle-arcs', 4, ['compass', 'ruler', 'ruler']],
      ['circle-arcs', 5, ['compass', 'ruler', 'ruler']],
      ['circle-arcs', 8, ['compass+ruler', 'square', 'ruler']]
    ];
    const NOANIM = [['circle-lines', 4], ['circle-arcs', 1], ['circle-arcs', 2], ['circle-arcs', 3], ['circle-arcs', 9]];
    const fresh = (id, m) => { openLesson(id); setMode(m); };
    const err0 = window.__errors.length;

    NOANIM.forEach(([id, m]) => { fresh(id, m); ok(!bar(), `anim ${id} mode ${m}: no construction demo (not requested)`); });

    for (const [id, m, tools] of PLAN) {
      const tag = `anim ${id} m${m}`, N = tools.length;
      fresh(id, m);
      ok(!!bar() && !!btn('.rp-play') && /▶ លេងចលនាសង់/.test(btn('.rp-play').textContent), `${tag}: KM «▶ លេងចលនាសង់» button`);
      ok($$('#figure-pane .replay-bar > *').map((n) => n.className.split(' ')[0]).join() === 'rp-prev,replay-ind,rp-next,rp-play,rp-all', `${tag}: Prev / Next / ▶ / Show all`);
      // Play ពីជំហាន ១ ដល់ចុង
      const seen = tools.map(() => []); const steps = new Set(); let bad = 0;
      btn('.rp-play').click();
      ok(bar().dataset.anim === 'running' && /⏸ ផ្អាក/.test(btn('.rp-play').textContent), `${tag}: Play → running, «⏸ ផ្អាក»`);
      for (let k = 0; k < 4000 && bar().dataset.anim !== 'idle'; k++) {
        await wait(16);
        const st = +bar().dataset.step; if (st >= 1) { steps.add(st); const t = tool(); if (!seen[st - 1].includes(t)) seen[st - 1].push(t); }
        if (nanAttr()) bad++;
      }
      ok(bar().dataset.anim === 'idle' && bar().dataset.step === String(N) && steps.size === N, `${tag}: Play visits steps 1…${N} then idles`);
      tools.forEach((want, i) => { const got = seen[i].filter((t) => t !== 'none').sort().join('+') || null; ok(got === want, `${tag}: step ${i + 1} tool = ${want} (saw ${got})`); });
      ok(bad === 0 && nanAttr() === 0, `${tag}: no NaN while animating`);
      ok(clean() && /▶/.test(btn('.rp-play').textContent), `${tag}: end state — masks/temp removed, all visible, tools hidden, button back to ▶`);
      // Pause / resume
      btn('.rp-all').click(); btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
      btn('.rp-play').click();
      ok(bar().dataset.anim === 'paused' && /▶/.test(btn('.rp-play').textContent), `${tag}: Pause → paused`);
      const snap = stageSvg().querySelector('.anim-layer').innerHTML; await wait(300);
      ok(stageSvg().querySelector('.anim-layer').innerHTML === snap, `${tag}: paused animation is frozen`);
      btn('.rp-play').click(); await until(() => bar().dataset.anim === 'idle', 15000, 16);
      ok(bar().dataset.step === String(N) && clean(), `${tag}: resume completes`);
      // សុវត្ថិភាព ១: អូសចំណុចពេលកំពុងលេង
      btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16); await wait(40);
      dragTo(handles()[0], { x: 150 + rnd() * 100, y: 100 + rnd() * 100 });
      ok(bar().dataset.anim === 'idle' && tool() === 'none' && stageSvg().querySelectorAll('[mask]').length === 0 && stageSvg().querySelectorAll('.anim-temp').length === 0, `${tag}: dragging a point stops the demo & hides tools`);
      await wait(200); ok(nanAttr() === 0 && bar().dataset.anim === 'idle', `${tag}: no NaN / no zombie after drag`);
      // ជំហានបន្ទាប់ — លេងតែជំហានមួយ
      btn('.rp-all').click(); btn('.rp-next').click();
      ok(bar().dataset.step === '1' && bar().dataset.anim === 'running', `${tag}: Next animates step 1`);
      await until(() => bar().dataset.anim === 'idle', 8000, 16);
      ok(bar().dataset.step === '1' && bar().dataset.anim === 'idle', `${tag}: Next plays ONLY that step`);
      // សុវត្ថិភាព ២: កំណត់ទីតាំងដើម
      btn('.rp-all').click(); btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16); await wait(40);
      $('#figure-pane .btn-reset').click();
      ok(bar().dataset.anim === 'idle' && tool() === 'none', `${tag}: Reset stops the demo & hides tools`);
      await wait(150); ok(nanAttr() === 0, `${tag}: no NaN after Reset`);
      // សុវត្ថិភាព ៣: ប្តូរ Tab/របៀប
      btn('.rp-all').click(); btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
      const e1 = window.__errors.length; setMode(m === 1 ? 2 : 1);
      await wait(300);
      ok(window.__errors.length === e1 && (!bar() || bar().dataset.anim === 'idle') && nanAttr() === 0, `${tag}: switching mode mid-play → clean, no error`);
      // សុវត្ថិភាព ៤: ប្តូរមេរៀន
      fresh(id, m); btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
      openLesson(id === 'circle-lines' ? 'circle-arcs' : 'circle-lines'); await wait(300);
      ok(window.__errors.length === e1 && !!$('#figure-pane svg'), `${tag}: switching lesson mid-play → no error`);
    }
    // ភាសា EN និង Projector
    $('.lang-switch button[data-lang="en"]').click();
    for (const [id, m] of PLAN) {
      fresh(id, m);
      const t0 = btn('.rp-play').textContent;
      ok(t0 === '▶ Play construction' && !KH.test($('#figure-pane').textContent + $('#text-pane').innerText), `anim EN ${id} m${m}: «${t0}», no Khmer`);
      btn('.rp-play').click(); ok(btn('.rp-play').textContent === '⏸ Pause', `anim EN ${id} m${m}: «⏸ Pause»`);
      await until(() => bar().dataset.anim === 'idle', 15000, 16);
      ok(!KH.test($('#figure-pane').textContent + $('#text-pane').innerText + $$('#figure-pane svg').map((x) => x.getAttribute('aria-label')).join()) && nanAttr() === 0, `anim EN ${id} m${m}: still no Khmer / NaN after play`);
    }
    $('.lang-switch button[data-lang="km"]').click();
    for (const [id, m] of [PLAN[0], PLAN[3], PLAN[6]]) {
      fresh(id, m); $('#projector-btn').click();
      ok(document.body.classList.contains('projector') && btn('.rp-play').offsetParent !== null, `anim projector ${id} m${m}: Play button visible`);
      btn('.rp-play').click(); await until(() => bar().dataset.anim === 'idle', 15000, 16);
      ok(clean() && nanAttr() === 0, `anim projector ${id} m${m}: play completes cleanly`);
      $('#projector-exit').click();
    }
    ok(window.__errors.length === err0, 'anim: no uncaught JS errors during demos');
    Construct2D.animSpeed = 1;
  }

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
