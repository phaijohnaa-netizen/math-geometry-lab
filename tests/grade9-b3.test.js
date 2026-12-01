/* តេស្តក្នុង browser សម្រាប់មេរៀនថ្នាក់ទី ៩ Batch 3 — ដំណើរការដោយ tests/run-grade9-b3.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-6 : e);
  const KH = /[ក-៿᧠-᧿]/;
  const IDS = ['solids-g9', 'trig-ratios'];
  const MODES = { 'solids-g9': 4, 'trig-ratios': 7 };
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};
  const D = Math.PI / 180, PI = Math.PI;

  function openLesson(id, section) {
    $('#grade-tabs button[data-grade="all"]').click();
    $('#category-pills button[data-category="all"]').click();
    $(`#lesson-list button[data-lesson="${id}"]`).click();
  }
  const open3 = (id) => openLesson(id, '3d'), open2 = (id) => openLesson(id, '2d');
  const openAny2 = (id) => openLesson(id, id === 'solids-g9' ? '3d' : '2d');
  const openAny = (id) => (id === 'solids-g9' ? open3(id) : open2(id));
  const modeSel = () => $('#figure-pane > .mode-select-wrap > select.mode-select');
  const setMode = (i) => { const s = modeSel(); if (s) { s.selectedIndex = i - 1; s.dispatchEvent(new Event('change', { bubbles: true })); } else $$('#figure-pane > .mode-switch > button')[i - 1].click(); };
  const modeCount = () => { const s = modeSel(); return s ? s.options.length : $$('#figure-pane > .mode-switch > button').length; };
  const visibleRows = () => $$('#text-pane .live [id^="v-"]').filter((s) => s.closest('tr').style.display !== 'none');
  const val = (k) => { const n = document.getElementById('v-' + k); return n ? (n.dataset.plain != null ? n.dataset.plain : n.textContent) : null; };   // KaTeX: data-plain = អត្ថបទធម្មតា
  const plainOf = (n) => (n.dataset.plain != null ? n.dataset.plain : n.textContent);
  const num = (k) => parseFloat(val(k));
  const last = (k) => { const m = val(k).match(/[=≈]\s*(-?[\d.]+)\s*$/); return m ? parseFloat(m[1]) : NaN; };
  const netN = (k) => parseFloat(val(k).match(/([\d.]+) = [^=]*$/)[1]);
  const first = (k) => parseFloat(val(k).split(' = ')[0]);
  const pair = (k) => val(k).split(' = ').map(parseFloat);
  const approx = (k) => { const m = val(k).match(/[≈=]\s*(-?[\d.]+)\s*$/); return m ? parseFloat(m[1]) : null; };
  function toClient(svg, p) { const pt = svg.createSVGPoint(); pt.x = p.x; pt.y = p.y; return pt.matrixTransform(svg.getScreenCTM()); }
  function dragTo(h, p) {
    const svg = h.ownerSVGElement, c = toClient(svg, p);
    const mk = (t) => new PointerEvent(t, { clientX: c.x, clientY: c.y, pointerId: 1, bubbles: true, cancelable: true });
    h.dispatchEvent(mk('pointerdown')); h.dispatchEvent(mk('pointermove')); h.dispatchEvent(mk('pointerup'));
  }
  const handles = () => $$('#figure-pane svg circle[tabindex]');
  const badRow = (s) => /NaN|undefined|Infinity/.test(s.textContent) || s.textContent === '';
  const noBad = (where) => { const bad = visibleRows().filter(badRow); ok(bad.length === 0, `${where}: no NaN/empty readouts (${bad.map((b) => b.id).join(',')})`); };
  let seed = 777; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const sliders = () => $$('#figure-pane .sliders input[type=range]');
  const setSlider = (i, v) => { const r = sliders()[i]; r.value = String(v); r.dispatchEvent(new Event('input', { bubbles: true })); };
  function rotateCanvas(dx, dy) {
    const c = $('#figure-pane canvas'), r = c.getBoundingClientRect();
    const mk = (t, x, y) => new PointerEvent(t, { clientX: r.left + x, clientY: r.top + y, pointerId: 1, bubbles: true, cancelable: true });
    c.dispatchEvent(mk('pointerdown', 100, 100)); c.dispatchEvent(mk('pointermove', 100 + dx, 100 + dy)); c.dispatchEvent(mk('pointerup', 100 + dx, 100 + dy));
  }
  const fuzz = (where, n) => {
    let bad = 0;
    for (let k = 0; k < n; k++) {
      const hs = handles(), sl = sliders();
      if (hs.length) dragTo(hs[Math.floor(rnd() * hs.length)], { x: 10 + rnd() * 380, y: 10 + rnd() * 280 });
      else if (sl.length) { const r = sl[Math.floor(rnd() * sl.length)], lo = +r.min, hi = +r.max, st = +r.step || 1; r.value = String(lo + Math.round(rnd() * (hi - lo) / st) * st); r.dispatchEvent(new Event('input', { bubbles: true })); if ($('#figure-pane canvas')) rotateCanvas((rnd() - 0.5) * 300, (rnd() - 0.5) * 300); }
      if (visibleRows().some(badRow)) bad++;
      if ($$('#figure-pane svg [d*="NaN"], #figure-pane svg [x*="NaN"], #figure-pane svg [y*="NaN"], #figure-pane svg [cx*="NaN"], #figure-pane svg [cy*="NaN"], #figure-pane svg [points*="NaN"], #figure-pane svg [x1*="NaN"], #figure-pane svg [y2*="NaN"]').length) bad++;
    }
    ok(bad === 0, `${where}: fuzz ${n} random drags/rotations → no NaN`);
  };
  const subs = () => $$('#figure-pane .sub-switch button');

  /* ---------- មុខងារសុទ្ធ ---------- */
  const G = window.Grade9B3;
  { const s = G.pyramidStats('square', 6, 4); ok(near(s.a, 5, 1e-9) && near(s.p, 24, 1e-9) && near(s.SB, 36, 1e-9) && near(s.SL, 60, 1e-9) && near(s.ST, 96, 1e-9) && near(s.V, 48, 1e-9), 'square pyramid c=6,h=4 → a=5, S_L=60, S_T=96, V=48');
    const t = G.pyramidStats('triangle', 6, 3); ok(near(t.SB, 9 * Math.sqrt(3), 1e-9) && near(t.r, Math.sqrt(3), 1e-9) && near(t.a, Math.sqrt(12), 1e-9) && near(t.SL, 0.5 * 18 * Math.sqrt(12), 1e-9) && near(t.V, 9 * Math.sqrt(3), 1e-9), 'triangular pyramid c=6,h=3 formulas'); }
  { const c = G.coneStats(3, 4); ok(near(c.a, 5, 1e-9) && near(c.SL, 15 * PI, 1e-9) && near(c.ST, 24 * PI, 1e-9) && near(c.V, 12 * PI, 1e-9), 'cone R=3,h=4 → a=5, S_L=15π, S_T=24π, V=12π'); }
  { const s = G.sphereStats(3); ok(near(s.S, 36 * PI, 1e-9) && near(s.V, 36 * PI, 1e-9), 'sphere R=3 → 36π, 36π'); }
  for (const k of [0.5, 1, 1.5, 2, 2.5]) { const r = G.similarSolids(k, 3); ok(near(r.rS, k * k, 1e-9) && near(r.rV, k ** 3, 1e-9) && near(r.rm, k ** 3, 1e-9) && near(r.m2, 3 * r.V2, 1e-9), 'similar solids k=' + k + ': S ratio k², V ratio k³, m = μV'); }
  { const r = G.trigRatios(4, 3); ok(near(r.c, 5, 1e-9) && near(r.sin, 0.8, 1e-9) && near(r.cos, 0.6, 1e-9) && near(r.tan, 4 / 3, 1e-9) && near(r.cot, 0.75, 1e-9) && near(r.A, Math.atan(4 / 3) / D, 1e-9), 'trigRatios 3-4-5'); }
  ok(G.SPECIAL.length === 17 && G.SPECIAL[0] === 0 && G.SPECIAL[16] === 360 && G.SPECIAL.every((d, i) => i === 0 || (d > G.SPECIAL[i - 1] && d % 15 === 0)), 'SPECIAL = the 17 angles 0°…360°');
  for (const d of G.SPECIAL) { const t = G.trigTable(d);
    ok(near(t[0].val, Math.sin(d * D), 1e-9) && near(t[1].val, Math.cos(d * D), 1e-9) && (t[2].exact === null) === (d % 180 === 90) && (t[3].exact === null) === (d % 180 === 0), 'trigTable ' + d + '°: sin/cos exact, tan undefined only at 90°/270°, cot only at 0°/180°/360°');
    if (d % 180 !== 90) ok(near(t[2].val, Math.tan(d * D), 1e-9), 'tan ' + d + '°'); if (d % 180 !== 0) ok(near(t[3].val, 1 / Math.tan(d * D), 1e-9) || near(t[3].val, 0, 1e-9), 'cot ' + d + '°'); }
  { const ex = (s) => { if (s === null) return null; const neg = s[0] === '−', t = neg ? s.slice(1) : s; const v = ({ '1/2': 0.5, '√3/2': Math.sqrt(3) / 2, '√3/3': Math.sqrt(3) / 3, '√3': Math.sqrt(3), '√2/2': Math.SQRT1_2, '1': 1, '0': 0 })[t]; return neg ? -v : v; };
    ok(G.SPECIAL.every((d) => G.EXACT[d].every((s, i) => s === null || near(ex(s), G.trigTable(d)[i].val, 1e-9))), 'exact radical strings match numeric values (all 17 angles)');
    ok(G.EXACT[210].join() === '−1/2,−√3/2,√3/3,√3' && G.EXACT[225].join() === '−√2/2,−√2/2,1,1' && G.EXACT[300].join() === '−√3/2,1/2,−√3,−√3/3' && G.EXACT[315].join() === '−√2/2,√2/2,−1,−1' && G.EXACT[270].join() === '−1,0,,0', 'EXACT strings in quadrants III/IV and on the axes'); }
  { const R = { 0: '0', 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 330: '11π/6', 360: '2π' };
    ok(G.SPECIAL.every((d) => G.radLabel(d) === R[d]), 'radLabel: 0, π/6, π/4, … 11π/6, 2π'); }
  ok(G.snapAngle(5, 30) === 0 && G.snapAngle(355, 330) === 360 && G.snapAngle(355, 30) === 0 && G.snapAngle(352, 0) === 0 && G.snapAngle(100, 30) === 90 && G.snapAngle(110, 0) === 120 && G.snapAngle(200, 0) === 210 && G.snapAngle(259, 0) === 270, 'snapAngle: nearest of the 17 special angles (0/360 by current)');
  ok(/sin 210° = −sin 30°/.test(G.relText(210)) && /cos 210° = −cos 30°/.test(G.relText(210)) && /sin 330° = −sin 30°/.test(G.relText(330)) && /cos 330° = cos 30°/.test(G.relText(330)), 'relText: reference-angle relations');
  { let allOk = true; for (const [A, B, C] of [[{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }], [{ x: 1, y: 2 }, { x: 7, y: 1 }, { x: 4, y: 8 }], [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 3, y: 1 }], [{ x: 175, y: 55 }, { x: 75, y: 225 }, { x: 315, y: 215 }]]) {
      const t = G.solveTriangle(A, B, C, 1); const R2 = 2 * t.R;
      allOk = allOk && near(t.A + t.B + t.C, 180, 1e-9) && near(t.sinA, R2, 1e-8) && near(t.sinB, R2, 1e-8) && near(t.sinC, R2, 1e-8) && near(t.cosA, t.a * t.a, 1e-8) && near(t.cosB, t.b * t.b, 1e-8) && near(t.cosC, t.c * t.c, 1e-8)
        && near(Math.hypot(t.center.x - A.x, t.center.y - A.y), t.R, 1e-8) && near(Math.hypot(t.center.x - B.x, t.center.y - B.y), t.R, 1e-8) && near(Math.hypot(t.center.x - C.x, t.center.y - C.y), t.R, 1e-8); }
    ok(allOk, 'solveTriangle: A+B+C=180°, Law of Sines = 2R, Law of Cosines (3 forms), circumcenter equidistant'); }
  { const t = G.solveTriangle({ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }, 1); ok(near(t.A, 90, 1e-9) && near(t.R, 2.5, 1e-9) && near(t.a, 5, 1e-9), '3-4-5 triangle: A = 90°, R = 2.5 = a/2'); }
  { const T = (f, x) => G.inverseTrig(f, x); const c = [['arcsin', 0.5, 30], ['arcsin', -0.5, -30], ['arcsin', Math.SQRT1_2, 45], ['arcsin', -1, -90], ['arcsin', 1, 90], ['arccos', 0.5, 60], ['arccos', -0.5, 120], ['arccos', -Math.SQRT1_2, 135], ['arccos', -1, 180], ['arccos', 1, 0], ['arccos', Math.sqrt(3) / 2, 30],
      ['arctan', 1, 45], ['arctan', -1, -45], ['arctan', Math.sqrt(3), 60], ['arctan', -Math.sqrt(3), -60], ['arctan', 0, 0], ['arccot', 1, 45], ['arccot', -1, 135], ['arccot', 0, 90], ['arccot', Math.sqrt(3), 30], ['arccot', -Math.sqrt(3), 150]];
    ok(c.every(([f, x, d]) => near(T(f, x).deg, d, 1e-9)), 'inverseTrig: arcsin/arccos/arctan/arccot special values'); 
    let rng = true; for (let x = -5; x <= 5; x += 0.25) { const xs = Math.max(-1, Math.min(1, x)); rng = rng && T('arcsin', xs).deg >= -90 && T('arcsin', xs).deg <= 90 && T('arccos', xs).deg >= 0 && T('arccos', xs).deg <= 180 && T('arctan', x).deg > -90 && T('arctan', x).deg < 90 && T('arccot', x).deg > 0 && T('arccot', x).deg < 180 && near(T('arctan', x).check, x, 1e-9) && near(T('arccot', x).check, x, 1e-9) && near(T('arcsin', xs).check, xs, 1e-9) && near(T('arccos', xs).check, xs, 1e-9); }
    ok(rng, 'inverseTrig: principal ranges and f(f⁻¹(x)) = x over the domain'); }
  ok(G.snapX(0.71, 1) === Math.SQRT1_2 && G.snapX(0.51, 1) === 0.5 && G.snapX(-0.87, 1) === -Math.sqrt(3) / 2 && G.snapX(1.73, 5) === Math.sqrt(3) && G.snapX(1.73, 1) === 1.73 && G.snapX(0.3, 1) === 0.3 && G.snapX(0.005, 1) === 0, 'snapX: snaps to 0, ±1/2, ±√2/2, ±√3/2, ±1, ±√3 (only inside the range)');

  /* ---------- registry ---------- */
  const total = GeoLab.lessons.length;
  const L3 = GeoLab.lessons.find((l) => l.id === 'solids-g9'), L2 = GeoLab.lessons.find((l) => l.id === 'trig-ratios');
  ok(!!L3 && L3.section === '3d' && L3.grade.from === 9 && L3.grade.to === 9 && L3.track === 'core', 'solids-g9: 3D · grade 9 · core');
  ok(!!L2 && L2.section === '2d' && L2.category === 'triangles' && L2.grade.from === 10 && L2.grade.to === 12 && L2.track === 'core', 'trig-ratios: 2D · triangles · grades 10–12 · core');
  ok(total === 48, 'total lessons = 48 (got ' + total + ')');
  ok(/48/.test($('#progress-text').textContent.replace(/[០-៩]/g, (d) => '០១២៣៤៥៦៧៨៩'.indexOf(d))), 'progress bar shows total 48: ' + $('#progress-text').textContent);

  /* ---------- មេរៀននីមួយៗ ---------- */
  IDS.forEach((id) => {
    openAny(id);
    const n = MODES[id];
    ok(modeCount() === n, `${id}: ${n} modes (${modeSel() ? 'dropdown' : 'buttons'})`);
    ok((id === 'trig-ratios') === !!modeSel() && (id !== 'trig-ratios' || ($$('#figure-pane > .mode-switch').length === 0 && $$('#figure-pane select.mode-select').length === 1)), `${id}: ${id === 'trig-ratios' ? 'one <select class="mode-select"> replaces the tab buttons' : 'keeps its tab buttons'}`);
    ok(!!$('#text-pane .grade-chip, #text-pane .badge'), `${id}: grade/track badges`);
    for (let m = 1; m <= n; m++) {
      setMode(m);
      const variants = (id === 'trig-ratios' && m === 2) || (id === 'solids-g9' && m === 4) ? [0, 1] : [null];
      variants.forEach((v) => {
        if (v !== null) subs()[v].click();
        const tag = `${id} mode ${m}` + (v !== null ? ' sub ' + (v + 1) : '');
        ok(visibleRows().length >= 3, `${tag}: ${visibleRows().length} live rows`);
        noBad(`${tag} (initial)`);
        if (id === 'solids-g9') { ok(sliders().length >= 1 && (!!$('#figure-pane canvas') || v === 1), `${tag}: canvas + sliders`); if ($('#figure-pane canvas')) { rotateCanvas(80, -40); noBad(`${tag} after rotate`); } }
        else if (id === 'trig-ratios' && m === 5) ok(sliders().length === 1 && $$('#figure-pane .fn-btn').length === 4, `${tag}: 4 function buttons + x slider`);
        else if (id === 'trig-ratios' && m === 7) ok(!!$('#figure-pane .tq-new') && !!$('#figure-pane .tq-hint-btn') && !!$('#figure-pane .tq-reveal-btn'), `${tag}: quiz controls present`);
        else ok(handles().length >= 1, `${tag}: has draggable handles`);
        fuzz(tag, 100);
        $('#figure-pane .btn-reset, #figure-pane .fig-controls button:last-child').click(); noBad(`${tag} after reset`);
      });
    }
  });

  /* ---------- invariants: solids ---------- */
  open3('solids-g9'); setMode(1);
  { const combos = [[4, 3], [6, 4], [1, 1], [5, 6], [2, 5]];
    for (const base of ['square', 'triangle']) {
      if ((base === 'triangle') !== /triangle|ត្រីកោណ|Triangular/i.test(val('m1_base'))) $$('#figure-pane .fig-controls button')[2].click();
      for (const [c, h] of combos) { setSlider(0, c); setSlider(1, h); const s = G.pyramidStats(base, c, h);
        ok(near(last('m1_a'), s.a, 0.006) && near(last('m1_SB'), s.SB, 0.006) && near(last('m1_SL'), s.SL, 0.01) && near(last('m1_ST'), s.ST, 0.01) && near(last('m1_V'), s.V, 0.01) && near(last('m1_p'), s.p, 0.006), `pyramid ${base} c=${c},h=${h}: a, p, S_B, S_L, S_T, V (V=${val('m1_V')})`); } }
    $$('#figure-pane .fig-controls button')[2].click(); setSlider(0, 6); setSlider(1, 4);
    ok(/ត្រីកោណ|Triangle|triangle|ការ៉េ|Square/i.test(val('m1_base')) && near(last('m1_V'), G.pyramidStats(/ការ៉េ|Square/i.test(val('m1_base')) ? 'square' : 'triangle', 6, 4).V, 0.01), 'pyramid base toggle updates values'); }
  setMode(2);
  { for (const [R, h] of [[2, 3], [3, 4], [5, 6], [1, 1], [4, 2]]) { setSlider(0, R); setSlider(1, h); const c = G.coneStats(R, h);
      ok(near(last('m2_a'), c.a, 0.006) && near(last('m2_SL'), c.SL, 0.011) && near(last('m2_ST'), c.ST, 0.011) && near(last('m2_V'), c.V, 0.011), `cone R=${R},h=${h}: a, S_L, S_T, V (${val('m2_ST')})`); } }
  setMode(3);
  { for (const R of [1, 2, 3, 4, 5]) { setSlider(0, R); const s = G.sphereStats(R); ok(near(last('m3_S'), s.S, 0.011) && near(last('m3_V'), s.V, 0.011), `sphere R=${R}: S=4πR², V=(4/3)πR³`); } }
  setMode(4);
  { for (const k of [0.5, 0.8, 1, 1.5, 2, 2.5]) { setSlider(0, k);
      ok(near(first('m4_rS'), k * k, 0.002) && near(first('m4_rV'), k ** 3, 0.002) && near(first('m4_rm'), k ** 3, 0.002) && near(num('m4_k'), k, 0.006), `similar solids k=${k}: S₂/S₁=k² (${val('m4_rS')}), V₂/V₁=k³ (${val('m4_rV')})`); }
    setSlider(0, 2); const r = G.similarSolids(2, 5); setSlider(1, 5);
    ok(near(num('m4_S1'), r.S1, 0.006) && near(num('m4_S2'), r.S2, 0.006) && near(num('m4_V1'), r.V1, 0.006) && near(num('m4_V2'), r.V2, 0.006) && near(last('m4_m1'), r.m1, 0.011) && near(last('m4_m2'), r.m2, 0.011) && near(first('m4_rm'), 8, 0.002), 'similar solids k=2, μ=5: S, V, m = μV, m₂/m₁ = 8');
    fuzz('similar solids invariants', 60); ok(near(first('m4_rS'), Math.pow(num('m4_k'), 2), 0.003) && near(first('m4_rV'), Math.pow(num('m4_k'), 3), 0.004), 'similar solids: invariants after fuzz'); }

  /* ---------- ទម្រង់ថ្មី: រូបពន្លា 2D និង 2D ដូចគ្នា ---------- */
  { for (let k = 1; k <= 5; k++) for (const [a1, b1] of [[3, 2], [1, 1], [4, 3]]) { const r = G.similarRects(a1, b1, k / 2); ok(near(r.rS, (k / 2) ** 2, 1e-9) && near(r.ra, k / 2, 1e-9) && near(r.rb, k / 2, 1e-9), `similarRects ${a1}×${b1} k=${k / 2}: S₂/S₁ = k²`); }
    for (const [base, c, h] of [['square', 4, 3], ['triangle', 6, 5], ['square', 1, 6]]) { const st = G.pyramidStats(base, c, h), nt = G.pyramidNet(base, c, st.a); ok(near(nt.SL, st.SL, 1e-9) && nt.n === (base === 'square' ? 4 : 3), `pyramidNet ${base}: n × ½ca = ½pa`); }
    for (const [R, h] of [[3, 4], [1, 6], [5, 1]]) { const st = G.coneStats(R, h), nt = G.coneNet(R, st.a); ok(near(nt.SL, st.SL, 1e-9) && near(nt.arc, 2 * PI * R, 1e-9) && near((nt.theta / 360) * PI * st.a * st.a, st.SL, 1e-9) && nt.theta > 0 && nt.theta < 360, `coneNet R=${R},h=${h}: ½·a·2πR = πRa = (θ/360)·πa², θ=${nt.theta.toFixed(1)}`); }
    ok(near(G.coneNet(3, 5).theta, 216, 1e-9), 'coneNet R=3,a=5 → θ = 216°');
    const net = () => $('#figure-pane .net-box'), btn = () => $('#figure-pane .btn-net'), svgs = () => $$('#figure-pane .net-box svg'), pts = () => $$('#figure-pane .net-box svg polygon').map((p) => p.getAttribute('points')).join('|');
    open3('solids-g9'); setMode(1);
    ok(!!btn() && net().hidden && svgs().length === 0, 'net: button present, net hidden by default');
    if (!/ការ៉េ/.test(val('m1_base'))) $$('#figure-pane .fig-controls button')[2].click();
    setSlider(0, 4); setSlider(1, 3); btn().click();
    ok(!net().hidden && svgs().length === 1 && $$('#figure-pane .net-box polygon').length === 5, 'net square pyramid: base + 4 triangles'); const p0 = pts();
    ok(near(netN('m1_net'), G.pyramidStats('square', 4, 3).SL, 0.01) && /4 × ½ × c × a/.test(val('m1_net')) && /½pa/.test(val('m1_net')), 'net square pyramid: S_L = 4 × ½ × c × a = ½pa (' + val('m1_net') + ')');
    setSlider(1, 6); ok(pts() !== p0, 'net redraws when slider h changes'); setSlider(0, 6); fuzz('net pyramid square', 60);
    $$('#figure-pane .fig-controls button')[2].click(); ok($$('#figure-pane .net-box polygon').length === 4 && /3 × ½ × c × a/.test(val('m1_net')) && near(netN('m1_net'), G.pyramidStats('triangle', num('m1_c'), num('m1_h')).SL, 0.011), 'net triangular pyramid: base + 3 triangles, S_L = 3 × ½ × c × a');
    fuzz('net pyramid triangle', 60); btn().click(); ok(net().hidden, 'net: hide button works');
    setMode(2); ok(!btn().parentNode.hidden, 'net button available in cone mode'); setSlider(0, 3); setSlider(1, 4); btn().click();
    ok(!net().hidden && $$('#figure-pane .net-box path').length === 2 && $$('#figure-pane .net-box circle').length === 1, 'net cone: sector + base circle');
    ok(near(parseFloat(val('m2_sector').match(/([\d.]+)°\s*$/)[1]), 216, 0.06) && near(parseFloat(val('m2_net').match(/=\s*([\d.]+)\s*=/)[1]), 15 * PI, 0.011) && /πRa/.test(val('m2_net')), 'net cone: θ = 216°, S_L = ½ × a × 2πR = 15π (' + val('m2_net') + ')');
    fuzz('net cone', 80); noBad('net cone'); setMode(3); ok($('#figure-pane .btn-net').parentNode.hidden && net().hidden, 'net button hidden in sphere mode; net closed after mode change'); setMode(4); ok($('#figure-pane .btn-net').parentNode.hidden, 'net button hidden in similar-solids mode');
    const sub = () => $$('#figure-pane .sub-switch button'); ok(sub().length === 2, 'similar solids: 2 sub-tabs (3D / 2D)');
    sub()[1].click(); ok(!$('#figure-pane canvas') && sliders().length === 3 && $$('#figure-pane svg rect').length === 2, 'similar 2D: two rectangles, sliders k, a₁, b₁');
    const chk2 = (tag) => { const k = num('m4b_k'), a1 = num('m4b_a1'), b1 = num('m4b_b1'), r = G.similarRects(a1, b1, k);
      ok(near(num('m4b_a2'), r.a2, 0.006) && near(num('m4b_b2'), r.b2, 0.006) && near(last('m4b_S1'), r.S1, 0.006) && near(last('m4b_S2'), r.S2, 0.006) && near(first('m4b_rS'), k * k, 0.002) && near(first('m4b_rS'), r.S2 / r.S1, 0.002) && /= k$/.test(val('m4b_rl')), `similar 2D ${tag}: k=${k}, S₂/S₁ = k² (${val('m4b_rS')})`); };
    chk2('initial'); for (const [k, a1, b1] of [[0.5, 1, 1], [2.5, 4, 3], [2, 3, 2], [1.3, 2, 3]]) { setSlider(0, k); setSlider(1, a1); setSlider(2, b1); chk2(`k=${k}`); }
    fuzz('similar 2D invariants', 120); chk2('after fuzz'); sub()[0].click(); setSlider(0, 2); ok(near(first('m4_rV'), 8, 0.002) && !!$('#figure-pane canvas'), 'back to 3D sub-tab: V₂/V₁ = 8 at k=2'); }

  /* ---------- invariants: trig ---------- */
  open2('trig-ratios'); setMode(1);
  { const chk = (tag) => {
      const a = num('m1_a'), b = num('m1_b'), c = num('m1_c'), sn = num('m1_sin'), cs = num('m1_cos'), tn = num('m1_tan'), ct = num('m1_cot');
      ok(near(sn, a / c, 0.0036) && near(cs, b / c, 0.0036) && near(tn, a / b, 0.006) && near(ct, b / a, 0.006) && near(c * c, a * a + b * b, 0.1) && near(num('m1_A'), Math.atan2(a, b) / D, 0.1), `trig m1 ${tag}: sin=a/c, cos=b/c, tan=a/b, cot=b/a, Pythagoras (${val('m1_sin')}, ${val('m1_cos')}, ${val('m1_tan')}, ${val('m1_cot')})`);
      const d1 = pair('m1_d1'), d2 = pair('m1_d2'), d3 = pair('m1_d3');
      ok(near(d1[0], d1[1], 0.02) && near(d2[0], d2[1], 0.02) && near(d3[0], d3[1], 0.003) && near(last('m1_d4'), 1, 0.0011), `trig m1 ${tag}: a=c·sinA=b·tanA, tanA=sinA/cosA, sin²+cos²=1`); };
    chk('initial'); ok(near(num('m1_c'), 5, 0.006) && near(num('m1_sin'), 0.8, 0.0011), 'trig m1: default 3-4-5');
    dragTo(handles()[0], { x: 60, y: 255 - 150 }); chk('b=6'); dragTo(handles()[1], { x: 60 + 200, y: 255 }); chk('a=8');
    dragTo(handles()[0], { x: 60, y: 255 - 100 }); dragTo(handles()[1], { x: 60 + 100, y: 255 }); chk('a=b'); ok(near(num('m1_A'), 45, 0.06) && near(num('m1_tan'), 1, 0.0011) && near(num('m1_sin'), num('m1_cos'), 0.0011), 'trig m1: a=b → 45°, tan=1, sin=cos');
    fuzz('trig m1 invariants', 100); chk('after fuzz'); }
  setMode(2);
  { subs()[0].click();
    const s30 = (tag) => ok(near(num('m2a_A'), 30, 0.06) && near(num('m2a_B'), 60, 0.06) && near(num('m2a_rb'), Math.sqrt(3), 0.003) && near(num('m2a_rc'), 2, 0.0011) && val('m2a_ratio') === '1 : √3 : 2', `special 30-60-90 ${tag}: b/a=√3, c/a=2`);
    s30('initial'); for (const y of [255 - 30, 255 - 85, 255 - 110]) { dragTo(handles()[0], { x: 50, y }); s30('y=' + y); }
    ok(near(approx('m2a_sin'), 0.5, 0.0011) && /1\/2/.test(val('m2a_sin')) && /√3\/2/.test(val('m2a_cos')), 'special 30°: sin = 1/2, cos = √3/2');
    subs()[1].click();
    const s45 = (tag) => ok(near(num('m2b_A'), 45, 0.06) && near(num('m2b_B'), 45, 0.06) && near(num('m2b_rb'), 1, 0.0011) && near(num('m2b_rc'), Math.SQRT2, 0.003) && val('m2b_ratio') === '1 : 1 : √2', `special 45-45-90 ${tag}: b/a=1, c/a=√2`);
    s45('initial'); for (const y of [255 - 30, 255 - 70, 255 - 110]) { dragTo(handles()[0], { x: 50, y }); s45('y=' + y); }
    ok(near(num('m2b_a'), num('m2b_b'), 0.006), 'special 45°: a = b'); fuzz('special 45 fuzz', 40); s45('after fuzz'); }
  setMode(3);
  { const cols = () => $$('#figure-pane .trig-col'); ok(cols().length === 17, 'unit circle table: 17 rows/buttons (0°…360°)');
    ok($$('#figure-pane circle[data-deg]').length === 17, '17 special-angle markers on the circle');
    ok($$('#figure-pane svg text').map((t) => t.textContent).filter((t) => /^(0°\/360°|\d+°)$/.test(t)).length === 17 && $$('#figure-pane svg g[data-rad]').length === 16, 'circle labels: 17 degree labels (inner ring) + 16 radian labels (outer ring)');
    ok($$('#figure-pane svg g[data-rad] line').length === 28 && ['π/6', 'π/2', '2π/3', '7π/6', '11π/6'].every((r) => !!$(`#figure-pane svg g[data-rad="${r}"] line`)), 'radians drawn as SVG stacked fractions (π/6, 2π/3, 7π/6… with a horizontal bar)');
    ok($$('#figure-pane svg g[data-rad] tspan').some((t) => /KaTeX_Math/.test(t.getAttribute('font-family')) && t.getAttribute('font-style') === 'italic') && !$$('#figure-pane svg text').some((t) => /^\d+π\/\d+$/.test(t.textContent)), 'radian labels use the KaTeX_Math italic font, not flat "5π/6" strings');
    { const five = $$('#figure-pane svg text').filter((t) => /^(P|sin θ|cos θ|tan θ|cot θ)$/.test(t.textContent));
      ok(five.length === 5 && five.every((t) => t.style.paintOrder === 'stroke' && t.style.strokeWidth === '4px' && /255, 255, 255|fff/i.test(t.style.stroke + t.getAttribute('stroke'))), 'P / sin θ / cos θ / tan θ / cot θ labels have a white halo (paint-order: stroke, 4px)'); }
    { const R0 = G.UC.R; ok(R0 >= 100, `unit circle enlarged (R = ${R0} > 76)`);
      const bb = (n) => { const b = n.getBBox(); return { x0: b.x, x1: b.x + b.width, y0: b.y, y1: b.y + b.height }; };
      const inRange = (n) => { const b = bb(n); return b.x0 >= -1 && b.x1 <= 401 && b.y0 >= -1 && b.y1 <= 301; };
      const hit = (a, b) => a.x0 < b.x1 - 0.5 && a.x1 > b.x0 + 0.5 && a.y0 < b.y1 - 0.5 && a.y1 > b.y0 + 0.5;
      const bad = [];
      G.SPECIAL.forEach((d, i) => { cols()[i].click();
        const fixedBoxes = $$('#figure-pane svg text:not([data-tag]):not(g[data-rad] text), #figure-pane svg g[data-rad]').filter((n) => n.style.display !== 'none' && n.textContent.trim() !== '' && !/^(O|I|II|III|IV|Ox|Oy)$/.test(n.textContent.trim())).map((n) => ({ n, b: bb(n) }));
        const movers = $$('#figure-pane svg text[data-tag]').filter((n) => n.style.display !== 'none');
        movers.forEach((m, mi) => {
          const mb = bb(m); if (!inRange(m)) bad.push(`${d}°: ${m.dataset.tag} outside the figure`);
          fixedBoxes.forEach(({ n, b }) => { if (hit(mb, b)) bad.push(`${d}°: ${m.dataset.tag} overlaps "${n.textContent}"`); });
          movers.slice(mi + 1).forEach((o) => { if (hit(mb, bb(o))) bad.push(`${d}°: ${m.dataset.tag} overlaps ${o.dataset.tag}`); });
        });
        if (d === 0) fixedBoxes.forEach(({ n, b }, ix) => fixedBoxes.slice(ix + 1).forEach(({ n: n2, b: b2 }) => { if (hit(b, b2)) bad.push(`static "${n.textContent}" overlaps "${n2.textContent}"`); }));
      });
      cols()[3].click();
      ok(bad.length === 0, 'no overlapping labels at all 17 angles (P, θ°, sin/cos/tan/cot tags vs. degree & radian labels)' + (bad.length ? ' → ' + bad.slice(0, 8).join(' | ') : '')); }
    if (window.katex) {
      ok($$('#figure-pane .trig-table .katex').length >= 17 * 5 && $$('#figure-pane .trig-table .katex .mfrac').length >= 17 && $$('#figure-pane .trig-table .katex .sqrt').length >= 8, `table is 100% KaTeX (${$$('#figure-pane .trig-table .katex').length} formulas, stacked fractions + radicals)`);
      const rSvg = $('#figure-pane .trig-table .katex .sqrt svg');
      if (rSvg) { const cs = getComputedStyle(rSvg); ok(cs.borderRadius === '0px' && cs.backgroundColor !== 'rgb(255, 255, 255)' && rSvg.getBoundingClientRect().width > 10, 'KaTeX radical SVG inside .trig-table is not collapsed by .pane-figure svg'); }
    }
    { cols()[1].click(); // 30°
      ok(!!$('#figure-pane svg line[data-ray="tan"]') && !!$('#figure-pane svg line[data-ray="cot"]') && $('#figure-pane svg line[data-ray="cot"]').style.display === '', 'unit circle: dashed tan and cot ray extensions present and visible at 30°');
      const lbs = $$('#figure-pane .trig-layer-btn'); ok(lbs.length === 4 && lbs.every((b) => b.getAttribute('aria-pressed') === 'true'), 'unit circle: 4 layer toggles (sin, cos, tan, cot) ON by default');
      lbs[2].click(); ok(lbs[2].getAttribute('aria-pressed') === 'false' && $('#figure-pane svg line[data-seg="tan"]').style.display === 'none' && $('#figure-pane svg line[data-ray="tan"]').style.display === 'none', 'layer toggle hides tan segment & ray');
      lbs[3].click(); ok(lbs[3].getAttribute('aria-pressed') === 'false' && $('#figure-pane svg line[data-seg="cot"]').style.display === 'none' && $('#figure-pane svg line[data-ray="cot"]').style.display === 'none', 'layer toggle hides cot segment & ray');
      $('#figure-pane .btn-reset').click(); ok(lbs.every((b) => b.getAttribute('aria-pressed') === 'true') && $('#figure-pane svg line[data-seg="cot"]').style.display === '', 'unit circle Reset restores all 4 layers'); }
    ok($$('#figure-pane .trig-table td[data-fn]').every((td) => td.dataset.plain != null || td.textContent === '—') && $$('#figure-pane .trig-table td:nth-child(2)').every((td) => td.dataset.plain != null), 'table: every value cell is a formula (or — when undefined)');
    { if (window.katex) ok(!!$('#v-m3_sin .katex') && !!$('#v-m3_rad .katex'), 'live panel values are rendered with KaTeX'); ok(window.renderMathTex('\\frac{1}{2}', false).length > 5 && !/<script/i.test(window.renderMathTex('<script>alert(1)</script>')), 'renderMathTex returns safe HTML'); }
    ok($('#figure-pane td[data-deg="90"][data-fn="tan"]').textContent === '—' && $('#figure-pane td[data-deg="270"][data-fn="tan"]').textContent === '—' && $('#figure-pane td[data-deg="180"][data-fn="cot"]').textContent === '—' && $('#figure-pane td[data-deg="0"][data-fn="cot"]').textContent === '—' && $('#figure-pane td[data-deg="360"][data-fn="cot"]').textContent === '—', 'table shows — where tan/cot are undefined');
    ok(plainOf($('#figure-pane td[data-deg="210"][data-fn="sin"]')) === '−1/2' && plainOf($('#figure-pane td[data-deg="225"][data-fn="cos"]')) === '−√2/2' && G.exTex('−√3/3') === '-\\frac{\\sqrt{3}}{3}' && G.radTex(210) === '\\frac{7\\pi}{6}', 'table exact values: sin 210° = −1/2, cos 225° = −√2/2');
    ok(!!$('#figure-pane svg [stroke="#2563eb"]') && $$('#figure-pane svg line').length >= 8, 'circle has axes and cos/sin/tan/cot segments');
    G.SPECIAL.forEach((d, i) => { cols()[i].click(); const t = G.trigTable(d);
      ok(num('m3_ang') === d && near(approx('m3_sin'), t[0].val, 0.0006) && near(approx('m3_cos'), t[1].val, 0.0006), `circle ${d}°: sin ≈ ${val('m3_sin')}, cos ≈ ${val('m3_cos')}`);
      ok(val('m3_rad').indexOf(G.radLabel(d)) === 0 && near(approx('m3_rad'), d * D, 0.0006), `circle ${d}°: radians ${val('m3_rad')}`);
      ok(t[2].exact === null ? val('m3_tan') === '—' : near(approx('m3_tan'), t[2].val, 0.0006), `circle ${d}°: tan = ${val('m3_tan')}`);
      ok(t[3].exact === null ? val('m3_cot') === '—' : near(approx('m3_cot'), t[3].val, 0.0006), `circle ${d}°: cot = ${val('m3_cot')}`);
      ok(near(last('m3_eq'), 1, 0.0011), `circle ${d}°: sin² + cos² = 1`);
      ok($('#figure-pane td[data-deg="' + d + '"]').style.background !== '' && $('#figure-pane td[data-deg="' + G.SPECIAL[(i + 1) % 17] + '"]').style.background === '', `circle ${d}°: row highlighted`); });
    cols()[5].click(); ok(/√3\/2/.test(val('m3_sin')) && /−1\/2/.test(val('m3_cos')) && /−√3/.test(val('m3_tan')), '120°: sin √3/2, cos −1/2, tan −√3');
    cols()[9].click(); ok(/−1\/2/.test(val('m3_sin')) && /−√3\/2/.test(val('m3_cos')) && /√3\/3/.test(val('m3_tan')) && val('m3_quad') === 'III' && /−sin 30°/.test(val('m3_rel')), '210°: sin −1/2, cos −√3/2, tan √3/3, quadrant III');
    cols()[14].click(); ok(/−√2\/2/.test(val('m3_sin')) && /√2\/2/.test(val('m3_cos')) && /−1/.test(val('m3_tan')) && val('m3_quad') === 'IV', '315°: sin −√2/2, cos √2/2, tan −1, quadrant IV');
    cols()[8].click(); ok(val('m3_quad') === 'Ox⁻', '180° lies on the Ox axis');
    const P = (deg) => ({ x: 200 + G.UC.R * Math.cos(deg * D), y: 150 - G.UC.R * Math.sin(deg * D) });
    dragTo(handles()[0], P(212)); ok(num('m3_ang') === 210, 'drag P near 212° → snaps to 210°');
    dragTo(handles()[0], P(268)); ok(num('m3_ang') === 270, 'drag P near 268° → snaps to 270°');
    dragTo(handles()[0], P(333)); ok(num('m3_ang') === 330, 'drag P near 333° → snaps to 330°');
    dragTo(handles()[0], P(100)); ok(num('m3_ang') === 90, 'drag P near 100° → snaps to 90°');
    dragTo(handles()[0], P(359)); ok(num('m3_ang') === 360 || num('m3_ang') === 0, 'drag P near 359° → 0°/360°');
    $('#figure-pane circle[data-deg="60"]').dispatchEvent(new Event('click')); ok(num('m3_ang') === 60, 'click marker on circle selects 60°');
    $('#figure-pane circle[data-deg="360"]').dispatchEvent(new Event('click')); ok(num('m3_ang') === 360 && /2π/.test(val('m3_rad')), 'click marker 360° selects 2π');
    fuzz('trig m3 invariants', 120); noBad('trig m3 after fuzz');
    ok($$('#figure-pane svg line, #figure-pane svg path').every((n) => !/NaN/.test(n.outerHTML)), 'unit circle: no NaN in drawing'); }

  /* ---------- របៀប ៤: ទ្រឹស្តីបទស៊ីនុស/កូស៊ីនុស ---------- */
  setMode(4);
  { const chk = (tag) => {
      const a = num('m4_a'), b = num('m4_b'), c = num('m4_c'), A = num('m4_A'), B = num('m4_B'), C = num('m4_C'), R2 = num('m4_R2');
      ok(near(A + B + C, 180, 0.2) && near(num('m4_sa'), R2, 0.004) && near(num('m4_sb'), R2, 0.004) && near(num('m4_sc'), R2, 0.004), `law of sines ${tag}: a/sinA = b/sinB = c/sinC = 2R = ${R2}`);
      ok(near(a * Math.sin(B * D), b * Math.sin(A * D), 0.012 * Math.max(a, b) + 0.03) && near(R2, a / Math.sin(A * D), 0.012 * R2 + 0.02), `law of sines ${tag}: consistent with the readout angles`);
      const p1 = pair('m4_la'), p2 = pair('m4_lb'), p3 = pair('m4_lc');
      ok(near(p1[0], p1[1], 0.011) && near(p2[0], p2[1], 0.011) && near(p3[0], p3[1], 0.011), `law of cosines ${tag}: a², b², c² = (${val('m4_la')}; ${val('m4_lb')}; ${val('m4_lc')})`);
      const tl = (x) => 0.03 * x * x + 0.1; ok(near(p1[0], a * a, tl(a)) && near(p2[0], b * b, tl(b)) && near(p3[0], c * c, tl(c)) && near(b * b + c * c - 2 * b * c * Math.cos(A * D), a * a, tl(a)) && near(a * a + b * b - 2 * a * b * Math.cos(C * D), c * c, tl(c)), `law of cosines ${tag}: matches the displayed sides and angles`); };
    chk('initial'); ok(handles().length === 3, 'law tab: 3 draggable vertices A, B, C');
    const circ = () => $$('#figure-pane svg circle').filter((c) => c.getAttribute('stroke') === '#7c3aed' && c.getAttribute('stroke-dasharray'))[0];
    ok(circ() && circ().style.display === '' && /Hide|លាក់/.test($('#figure-pane .btn-circ').textContent), 'circumcircle visible, toggle says hide');
    $('#figure-pane .btn-circ').click(); ok(circ().style.display === 'none' && /Show|បង្ហាញ/.test($('#figure-pane .btn-circ').textContent), 'circumcircle toggled off'); chk('circle hidden'); $('#figure-pane .btn-circ').click(); ok(circ().style.display === '', 'circumcircle toggled on');
    for (const [A, B, C] of [[{ x: 100, y: 60 }, { x: 60, y: 240 }, { x: 330, y: 200 }], [{ x: 200, y: 40 }, { x: 40, y: 250 }, { x: 360, y: 250 }], [{ x: 60, y: 60 }, { x: 60, y: 250 }, { x: 300, y: 250 }], [{ x: 50, y: 150 }, { x: 350, y: 120 }, { x: 200, y: 260 }]]) {
      dragTo(handles()[0], A); dragTo(handles()[1], B); dragTo(handles()[2], C); chk(`A(${A.x},${A.y}) B(${B.x},${B.y}) C(${C.x},${C.y})`); }
    dragTo(handles()[0], { x: 60, y: 250 }); dragTo(handles()[1], { x: 60, y: 250 }); noBad('law tab: coincident-vertex drag rejected');
    dragTo(handles()[2], { x: 60, y: 249 }); chk('after degenerate drag attempt');
    fuzz('law tab invariants', 120); chk('after fuzz');
    $('#figure-pane .btn-reset').click(); chk('after reset'); ok(near(num('m4_A') + num('m4_B') + num('m4_C'), 180, 0.2), 'law tab reset OK'); }

  /* ---------- របៀប ៥: អនុគមន៍ត្រីកោណមាត្រច្រាស ---------- */
  setMode(5);
  { const fnBtn = (k) => $('#figure-pane .fn-btn[data-fn="' + k + '"]'), sl = () => sliders()[0];
    const setX = (v) => { sl().value = String(v); sl().dispatchEvent(new Event('input', { bubbles: true })); };
    ok($$('#figure-pane .fn-btn').map((b) => b.textContent).join() === 'arcsin(x),arccos(x),arctan(x),arccot(x)', 'inverse tab: buttons arcsin(x), arccos(x), arctan(x), arccot(x)');
    ok(fnBtn('arcsin').getAttribute('aria-pressed') === 'true' && +sl().min === -1 && +sl().max === 1, 'arcsin: slider range [−1, 1]');
    const chkF = (f, x, deg, tag) => { setX(x); ok(near(num('m5_deg'), deg, 0.06) && val('m5_fn') === f + '(x)', `${f} ${tag}: ${val('m5_x')} → ${val('m5_rad')} = ${val('m5_deg')}°`); };
    const S3 = Math.sqrt(3);
    fnBtn('arcsin').click(); chkF('arcsin', 0.5, 30, 'x=1/2'); ok(/^π\/6 ≈ 0\.524$/.test(val('m5_rad')) && /^1\/2/.test(val('m5_x')), 'arcsin(1/2) = π/6 shown exactly');
    chkF('arcsin', 0.71, 45, 'snap 0.71→√2/2'); ok(/^π\/4/.test(val('m5_rad')) && /^√2\/2/.test(val('m5_x')), 'slider snaps to √2/2 and shows π/4');
    chkF('arcsin', -0.87, -60, 'snap −0.87→−√3/2'); ok(/^−π\/3/.test(val('m5_rad')) && /^−√3\/2/.test(val('m5_x')), 'arcsin(−√3/2) = −π/3');
    chkF('arcsin', 1, 90, 'x=1'); chkF('arcsin', -1, -90, 'x=−1'); chkF('arcsin', 0, 0, 'x=0'); chkF('arcsin', 0.3, Math.asin(0.3) / D, 'x=0.3');
    ok(/π ≈/.test(val('m5_rad')) && !/NaN/.test(val('m5_rad')), 'non-special arcsin shows decimal multiple of π');
    ok(val('m5_dom') === '[−1, 1]' && val('m5_rng') === '[−π/2, π/2]' && val('m5_quad') === 'IV–I', 'arcsin domain [−1,1], range [−π/2, π/2], quadrants IV–I');
    ok($$('#figure-pane svg path').some((p) => p.getAttribute('stroke') === '#16a34a' && new RegExp('A ' + G.UC.R + ' ' + G.UC.R).test(p.getAttribute('d'))) && $$('#figure-pane svg circle').filter((c) => c.getAttribute('stroke') === '#16a34a').every((c) => c.getAttribute('fill') === '#16a34a'), 'arcsin: principal arc highlighted, closed end-points');
    fnBtn('arccos').click(); ok(fnBtn('arccos').getAttribute('aria-pressed') === 'true' && +sl().min === -1 && +sl().max === 1, 'arccos: slider range [−1, 1]');
    chkF('arccos', 0.5, 60, 'x=1/2'); chkF('arccos', -0.5, 120, 'x=−1/2'); ok(/^2π\/3/.test(val('m5_rad')), 'arccos(−1/2) = 2π/3'); chkF('arccos', -0.71, 135, 'x=−√2/2'); ok(/^3π\/4/.test(val('m5_rad')), 'arccos(−√2/2) = 3π/4');
    chkF('arccos', 1, 0, 'x=1'); chkF('arccos', -1, 180, 'x=−1'); ok(/^π ≈ 3\.142$/.test(val('m5_rad')), 'arccos(−1) = π'); ok(val('m5_rng') === '[0, π]' && val('m5_quad') === 'I–II', 'arccos range [0, π], quadrants I–II');
    fnBtn('arctan').click(); ok(+sl().min === -5 && +sl().max === 5, 'arctan: slider range [−5, 5]');
    chkF('arctan', 1, 45, 'x=1'); chkF('arctan', -1, -45, 'x=−1'); chkF('arctan', 1.73, 60, 'snap 1.73→√3'); ok(/^π\/3/.test(val('m5_rad')) && /^√3 ≈/.test(val('m5_x')), 'arctan(√3) = π/3');
    chkF('arctan', -1.73, -60, 'x=−√3'); chkF('arctan', 0.58, 30, 'snap 0.58→√3/3'); chkF('arctan', 5, Math.atan(5) / D, 'x=5'); chkF('arctan', -5, -Math.atan(5) / D, 'x=−5');
    ok(val('m5_rng') === '(−π/2, π/2)' && val('m5_quad') === 'IV–I' && num('m5_deg') > -90, 'arctan range open (−π/2, π/2)');
    ok($$('#figure-pane svg circle').filter((c) => c.getAttribute('stroke') === '#16a34a').every((c) => c.getAttribute('fill') === '#fff'), 'arctan: open end-points (hollow)');
    fnBtn('arccot').click(); ok(+sl().min === -5 && +sl().max === 5, 'arccot: slider range [−5, 5]');
    chkF('arccot', 1, 45, 'x=1'); chkF('arccot', -1, 135, 'x=−1'); ok(/^3π\/4/.test(val('m5_rad')), 'arccot(−1) = 3π/4'); chkF('arccot', 0, 90, 'x=0'); chkF('arccot', 1.73, 30, 'x=√3'); chkF('arccot', -1.73, 150, 'x=−√3'); chkF('arccot', 5, Math.atan(1 / 5) / D, 'x=5'); chkF('arccot', -5, 180 - Math.atan(1 / 5) / D, 'x=−5');
    ok(val('m5_rng') === '(0, π)' && val('m5_quad') === 'I–II' && num('m5_deg') > 0 && num('m5_deg') < 180, 'arccot range open (0, π), quadrants I–II');
    for (const f of ['arcsin', 'arccos', 'arctan', 'arccot']) { fnBtn(f).click(); const mx = +sl().max;
      for (let k = 0; k <= 20; k++) { setX(-mx + (2 * mx * k) / 20); const x = (val('m5_x').match(/≈ (-?[\d.]+)$/) || [null, val('m5_x')])[1]; ok(!visibleRows().some(badRow) && near(+x, -mx + (2 * mx * k) / 20, 0.016) && near(approx('m5_chk'), +x, 0.0011), `${f} sweep k=${k}: no NaN, check ${val('m5_chk')}`); }
      const r0 = G.inverseTrig(f, 0.25).deg; setX(0.25); ok(near(num('m5_deg'), r0, 0.06), `${f}(0.25) = ${num('m5_deg')}°`); }
    fuzz('inverse tab fuzz', 120); noBad('inverse tab after fuzz');
    $('#figure-pane .btn-reset').click(); ok(fnBtn('arcsin').getAttribute('aria-pressed') === 'true' && near(num('m5_deg'), 30, 0.001), 'inverse tab reset → arcsin(1/2) = 30°'); }

  /* ---------- របៀប ៦: រង្វង់ + ក្រាបរលក (Unit Circle → Sine/Cosine Wave) ---------- */
  setMode(6);
  { ok(!!$('#figure-pane svg path[data-wave-path="sin"]') && !!$('#figure-pane svg path[data-wave-path="cos"]') && !!$('#figure-pane svg line[data-wave-proj="sin"]'), 'wave tab: sine/cosine wave paths and horizontal projection line drawn');
    ok(near(num('m6_ang'), 30, 0.1) && near(num('m6_sin'), 0.5, 0.002) && near(num('m6_cos'), Math.sqrt(3) / 2, 0.002), 'wave tab initial 30°: sin=0.500, cos=0.866');
    const ph = pair('m6_phase'); ok(near(ph[0], ph[1], 0.002), 'wave tab: cos θ = sin(θ + 90°)');
    const bSin = $('#figure-pane .wave-toggle[data-wave="sin"]'), bCos = $('#figure-pane .wave-toggle[data-wave="cos"]'), bPlay = $('#figure-pane .btn-wave-play');
    bCos.click(); ok(bCos.getAttribute('aria-pressed') === 'false' && $('#figure-pane svg path[data-wave-path="cos"]').style.display === 'none', 'wave tab: cos wave toggles off');
    bCos.click(); ok(bCos.getAttribute('aria-pressed') === 'true' && $('#figure-pane svg path[data-wave-path="cos"]').style.display === '', 'wave tab: cos wave toggles on');
    bPlay.click(); ok(bPlay.getAttribute('aria-pressed') === 'true', 'wave tab: Play starts animation');
    bPlay.click(); ok(bPlay.getAttribute('aria-pressed') === 'false', 'wave tab: Pause stops animation');
    fuzz('wave tab fuzz', 60); noBad('wave tab after fuzz');
    $('#figure-pane .btn-reset').click(); ok(near(num('m6_ang'), 30, 0.1) && bSin.getAttribute('aria-pressed') === 'true' && bCos.getAttribute('aria-pressed') === 'true', 'wave tab reset → 30°, both waves ON'); }

  /* ---------- របៀប ៧: លាក់តម្លៃ (Unit Circle Quiz — 2-Stage Reveal) ---------- */
  setMode(7);
  { const vals = () => $$('#figure-pane .tq-val').map((v) => v.dataset.plain || v.textContent);
    ok(vals().every((x) => x === '?') && $('#figure-pane .tq-hint').hidden && val('m7_sin') === '?', 'quiz tab stage 0: values & hint hidden');
    $('#figure-pane .tq-hint-btn').click();
    ok(!$('#figure-pane .tq-hint').hidden && vals().every((x) => x === '?') && val('m7_quad') !== '?' && val('m7_ref') !== '?', 'quiz tab stage 1: quadrant & reference-angle hint shown, values still hidden');
    $('#figure-pane .tq-reveal-btn').click();
    const d0 = num('m7_ang'), ex0 = G.EXACT[d0].map((x) => (x === null ? '—' : x));
    ok(vals().join(',') === ex0.join(',') && val('m7_sin') === ex0[0], `quiz tab stage 2: exact values revealed for ${d0}° (${ex0.join(', ')})`);
    if (window.katex) ok($$('#figure-pane .tq-card .katex').length >= 4, 'quiz tab stage 2: KaTeX formulas rendered in card');
    $('#figure-pane .tq-scope-btn[data-scope="q1"]').click();
    for (let k = 0; k < 6; k++) { $('#figure-pane .tq-new').click(); ok([0, 30, 45, 60, 90].includes(num('m7_ang')) && vals().every((x) => x === '?'), `quiz tab Q1 new problem #${k + 1}: angle ${num('m7_ang')}° in Q1, reset to hidden`); }
    $('#figure-pane .tq-scope-btn[data-scope="all"]').click(); $('#figure-pane .tq-new').click();
    ok(G.SPECIAL.includes(num('m7_ang')) && vals().every((x) => x === '?'), 'quiz tab All-4-Quadrants new problem resets to hidden');
    $('#figure-pane .btn-reset').click(); ok(num('m7_ang') === 120 && vals().every((x) => x === '?'), 'quiz tab reset → 120° hidden'); }

  /* ---------- បេសកកម្ម (challenges) ---------- */
  const challengeDone = () => /challenge-ok/.test($('#challenge-box').innerHTML);
  const nextCh = () => { const b = $('#challenge-box [data-challenge-next]'); if (b) b.click(); };
  open3('solids-g9'); setMode(1);
  if (!/ការ៉េ|Square/i.test(val('m1_base'))) $$('#figure-pane .fig-controls button')[2].click();
  setSlider(0, 6); setSlider(1, 4); ok(challengeDone(), 'solids challenge 1 completes (square pyramid c=6, h=4)'); nextCh();
  setMode(4); setSlider(0, 2); ok(challengeDone(), 'solids challenge 2 completes (k = 2)');
  open2('trig-ratios'); setMode(1); dragTo(handles()[0], { x: 60, y: 255 - 100 }); dragTo(handles()[1], { x: 160, y: 255 }); ok(challengeDone(), 'trig challenge 1 completes (a = b → 45°)'); nextCh();
  setMode(3); $$('#figure-pane .trig-col')[5].click(); ok(challengeDone(), 'trig challenge 2 completes (120°)'); nextCh();
  $$('#figure-pane .trig-col')[9].click(); ok(challengeDone(), 'trig challenge 3 completes (210°)'); nextCh();
  setMode(4); dragTo(handles()[0], { x: 60, y: 60 }); dragTo(handles()[1], { x: 60, y: 250 }); dragTo(handles()[2], { x: 300, y: 250 });
  dragTo(handles()[0], { x: 300, y: 60 }); dragTo(handles()[1], { x: 60, y: 60 }); dragTo(handles()[2], { x: 300, y: 250 }); ok(challengeDone(), 'trig challenge 4 completes (∠C ≈ 90°, c = 2R)'); nextCh();
  setMode(5); { const x = sliders()[0]; x.value = '0.5'; x.dispatchEvent(new Event('input', { bubbles: true })); } ok(challengeDone(), 'trig challenge 5 completes (arcsin 1/2 = π/6)');

  /* ---------- ការគ្របដណ្តប់មេរៀនក្រសួងទាំងអស់ (b1–b3): រូបមន្ត, តម្លៃផ្ទាល់, Tab រៀបជួរ ---------- */
  { const COV = {
      'pyth-apps': [['d = a√2', 'd = √(l² + w²)', 'd = √(x² + y² + z²)', 'a² + b² = c²'], 5],
      'circle-lines': [['AM = MB', 'OM = ON', '∠BAC + ∠BOC = 180°', 'AB + CD = AD + BC', 'd = r + r′', 'EF ∥ AB'], 5],
      'circle-arcs': [['∠AOB = ធ្នូ AB', '∠A + ∠C = 180°', '½(ធ្នូ AD + ធ្នូ BC)', '∠TAB = ∠ACB', 'S = πr² × α ÷ 360', '∠APB = ∠AQB'], 9],
      'thales': [['AE÷AB = AF÷AC = EF÷BC', 'AE÷EB = AF÷FC', 'EF = BC ÷ 2', 'AE÷AD = BF÷BC'], 4],
      'similar-metric': [['AC² = BC · HC', 'AB² = BC · HB', 'HA² = HC · HB', 'AB · AC = BC · AH', 'BC² = AB² + AC²', '1 ÷ AC² + 1 ÷ AB² = 1 ÷ AH²'], 2],
      'polygons': [['(n − 2) × 180°', '360°', 'd = n(n − 3) ÷ 2', 'S = ½ × a × p'], 3],
      'solids-g9': [['S_L = ½ × p × a', 'V = ⅓ × S_B × h', 'S = 4πR²', 'V = (4/3)πR³', 'S₂ ÷ S₁ = k²', 'S_L = ½ × a × 2πR = πRa'], 4],
      'trig-ratios': [['a ÷ c', 'tan A = sin A ÷ cos A', '1 : √3 : 2', '1 : 1 : √2', '√3/3', 'a ÷ sin A = b ÷ sin B = c ÷ sin C = 2R', 'a² = b² + c² − 2bc·cos A', 'c² = a² + b² − 2ab·cos C', 'arcsin x ∈ [−π/2, π/2]', 'arccos x ∈ [0, π]', 'arctan x ∈ (−π/2, π/2)', 'arccot x ∈ (0, π)', '11π/6'], 7]
    };
    Object.keys(COV).forEach((id) => {
      openAny2(id);
      const needs = COV[id][0], nm = COV[id][1], txt = $('#text-pane').textContent;
      const srcOf = (el) => { const c = el.cloneNode(true); c.querySelectorAll('.math-tex').forEach((m) => m.replaceWith('$' + m.dataset.tex + '$')); return c.textContent; };
      const norm = (x) => x.replace(/\$/g, '').replace(/\s+/g, '');   // រូបមន្តក្នុងមេរៀនជា LaTeX: ប្រៀបធៀបក្រោយបំប្លែងកន្សោមរំពឹងទុកដូចគ្នា
      const body = norm(srcOf($('#text-pane')));
      const missing = needs.filter((x) => body.indexOf(norm(window.MathTexify.convert(x))) < 0);
      ok(missing.length === 0, `coverage ${id}: all key formulas present` + (missing.length ? ' → missing ' + missing.join(' | ') : ''));
      const sw = $('#figure-pane > .mode-switch, #figure-pane > .mode-select-wrap'), btns = $$('#figure-pane > .mode-switch > button, #figure-pane > .mode-select-wrap > select');
      if (modeSel()) ok(modeSel().options.length === nm && getComputedStyle(modeSel()).borderRadius !== '0px' && modeSel().offsetParent !== null, `coverage ${id}: ${nm}-option dropdown, styled`);
      else ok(btns.length === nm && getComputedStyle(sw).flexWrap === 'wrap', `coverage ${id}: ${nm} mode tabs, flex-wrap: wrap`);
      const fp = $('#figure-pane'), old = fp.style.width; fp.style.width = '280px';
      ok(sw.scrollWidth <= sw.clientWidth + 1 && btns.every((b) => b.offsetParent !== null), `coverage ${id}: mode picker fits inside a narrow (280px) figure pane`); fp.style.width = old;
      for (let m = 1; m <= nm; m++) { setMode(m); ok(visibleRows().length >= 3, `coverage ${id} mode ${m}: live values shown (${visibleRows().length})`); }
      ok($$('#text-pane .live tr').length >= 8 && !!$('#challenge-box') && !!$('#quiz-box'), `coverage ${id}: live table, challenges and quiz present`);
    }); }

  /* ---------- Quiz + progress + localStorage ---------- */
  localStorage.clear(); document.getElementById('progress-reset').click(); document.getElementById('progress-reset').click();
  const before = +$('#progress-text').dataset.done;
  const ANS = [1, 2];
  IDS.forEach((id, i) => {
    openAny(id);
    const opts = $$('#quiz-box .quiz-opt'); ok(opts.length === 3, `${id}: quiz has 3 options`);
    opts[(ANS[i] + 1) % 3].click(); ok(!$('#quiz-box .quiz-ok'), `${id}: wrong answer not accepted`);
    $$('#quiz-box .quiz-opt')[ANS[i]].click();
    ok(!!$('#quiz-box .quiz-ok'), `${id}: correct answer accepted`);
    ok(+$('#progress-text').dataset.done === before + i + 1, `${id}: progress +1 → ${$('#progress-text').dataset.done}`);
  });
  ok(JSON.parse(localStorage.getItem('geolab_done_v1')).filter((x) => IDS.includes(x)).length === 2, 'localStorage geolab_done_v1 saved 2 new ids');

  /* ---------- EN: គ្មានអក្សរខ្មែរ ---------- */
  $('.lang-switch button[data-lang="en"]').click();
  IDS.forEach((id) => {
    openAny(id);
    for (let m = 1; m <= MODES[id]; m++) {
      setMode(m);
      if (id === 'trig-ratios' && m === 2) subs().forEach((b) => b.click());
      if (id === 'trig-ratios' && m === 3) $$('#figure-pane .trig-col').forEach((b) => b.click());
      if (id === 'trig-ratios' && m === 4) { $('#figure-pane .btn-circ').click(); $('#figure-pane .btn-circ').click(); }
      if (id === 'trig-ratios' && m === 5) $$('#figure-pane .fn-btn').forEach((b) => b.click());
      if (id === 'trig-ratios' && m === 6) { $('#figure-pane .btn-wave-play').click(); $('#figure-pane .btn-wave-play').click(); }
      if (id === 'trig-ratios' && m === 7) { $('#figure-pane .tq-hint-btn').click(); $('#figure-pane .tq-reveal-btn').click(); }
      if (id === 'solids-g9' && m === 1) { const bt = $$('#figure-pane .fig-controls button')[2]; bt.click(); if (!$('#figure-pane .net-box svg')) $('#figure-pane .btn-net').click(); }
      if (id === 'solids-g9' && m === 2) { if (!$('#figure-pane .net-box svg')) $('#figure-pane .btn-net').click(); }
      if (id === 'solids-g9' && m === 4) subs().forEach((b) => b.click());
      const txt = $('#figure-pane').textContent + ' ' + $$('#figure-pane [aria-label]').map((s) => s.getAttribute('aria-label')).join(' ') + ' ' + $('#text-pane').innerText + ' ' + $('#lesson-list').innerText;
      ok(!KH.test(txt), `EN ${id} mode ${m}: no Khmer characters` + (KH.test(txt) ? ' → ' + txt.match(/.{0,20}[ក-៿]+.{0,20}/)[0] : ''));
      noBad(`EN ${id} mode ${m}`);
    }
    const rows = $$('#text-pane .live th').map((t) => t.textContent); ok(rows.length > 10 && rows.every((r) => /[A-Za-z∠|(²θ]/.test(r)), `EN ${id}: ${rows.length} live rows labelled`);
    ok(!!$('#challenge-box') && !KH.test($('#challenge-box').innerText) && !KH.test($('#quiz-box').innerText), `EN ${id}: challenges + quiz in English`);
  });
  ok(!KH.test($('#progress-text').textContent + $('#app-title').textContent), 'EN progress/header no Khmer');
  $('.lang-switch button[data-lang="km"]').click(); open3('solids-g9'); setMode(2);
  ok(/កោណ/.test($('#figure-pane').innerText) && /ទ្រឹស្តី|សូលីត/.test($('#text-pane').innerText) && /ជនេត្រ/.test($('#text-pane').innerText), 'KM mode shows Khmer text');

  /* ---------- Projector ---------- */
  IDS.forEach((id) => {
    openAny(id);
    $('#projector-btn').click(); ok(document.body.classList.contains('projector') && !document.querySelector('.pane-figure').hidden, `projector mode on with ${id}`);
    fuzz('projector fuzz ' + id, 12); $('#projector-exit').click(); ok(!document.body.classList.contains('projector'), `projector mode off (${id})`);
  });

  /* ---------- ចលនាសង់ត្រីកោណពិសេស (trig-ratios របៀប ២ — មេរៀនទី ១៩) ---------- */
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
    // [របៀបរង (0 = 30°–60°–90°, 1 = 45°–45°–90°), ឧបករណ៍តាមជំហាន]
    const PLAN = [[0, ['ruler', 'compass+ruler', 'square', null]], [1, ['ruler', 'compass+square', 'ruler', null]]];
    const fresh = (sub) => { open2('trig-ratios'); setMode(2); subs()[sub].click(); };
    const err0 = window.__errors.length;

    // របៀបផ្សេងមិនមានប៊ូតុងចលនា
    open2('trig-ratios'); for (const m of [1, 3, 4, 5, 6, 7]) { setMode(m); ok(!bar(), `anim trig-ratios mode ${m}: no construction demo (not requested)`); }

    for (const [sub, tools] of PLAN) {
      const tag = `anim trig-ratios m2 ${sub ? '45-45-90' : '30-60-90'}`, N = tools.length;
      fresh(sub);
      ok(!!bar() && !!btn('.rp-play') && /▶ លេងចលនាសង់/.test(btn('.rp-play').textContent), `${tag}: KM «▶ លេងចលនាសង់» button`);
      ok($$('#figure-pane .replay-bar > *').map((n) => n.className.split(' ')[0]).join() === 'rp-prev,replay-ind,rp-next,rp-play,rp-all', `${tag}: Prev / Next / ▶ / Show all`);
      const seen = tools.map(() => []); const steps = new Set(); let bad = 0;
      btn('.rp-play').click();
      ok(bar().dataset.anim === 'running' && /⏸ ផ្អាក/.test(btn('.rp-play').textContent), `${tag}: Play → running, «⏸ ផ្អាក»`);
      for (let k = 0; k < 4000 && bar().dataset.anim !== 'idle'; k++) {
        await wait(16);
        const st = +bar().dataset.step; if (st >= 1) { steps.add(st); const t = tool(); if (!seen[st - 1].includes(t)) seen[st - 1].push(t); }
        if (nanAttr()) bad++;
      }
      ok(bar().dataset.anim === 'idle' && bar().dataset.step === String(N) && steps.size === N, `${tag}: Play visits steps 1…${N} then idles`);
      tools.forEach((want, i) => { const got = seen[i].filter((t) => t !== 'none').sort().join('+') || null; ok(got === want, `${tag}: step ${i + 1} tool = ${want || 'none'} (saw ${got})`); });
      ok(bad === 0 && nanAttr() === 0, `${tag}: no NaN while animating`);
      ok(clean() && /▶/.test(btn('.rp-play').textContent), `${tag}: end state — masks/temp removed, all visible, tools hidden, button back to ▶`);
      // ផលធៀប និងមុំចុងក្រោយ
      const A = num(sub ? 'm2b_A' : 'm2a_A'), B = num(sub ? 'm2b_B' : 'm2a_B');
      ok(near(A, sub ? 45 : 30, 0.06) && near(B, sub ? 45 : 60, 0.06) && val(sub ? 'm2b_ratio' : 'm2a_ratio') === (sub ? '1 : 1 : √2' : '1 : √3 : 2'), `${tag}: angles ${A}°, ${B}°, 90° and ratio ${val(sub ? 'm2b_ratio' : 'm2a_ratio')}`);
      ok($$('#figure-pane .mode-stage svg text').some((t) => t.textContent === (sub ? '1 : 1 : √2' : '1 : √3 : 2')), `${tag}: ratio label drawn on the figure`);
      // Pause / resume
      btn('.rp-all').click(); btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
      btn('.rp-play').click();
      ok(bar().dataset.anim === 'paused' && /▶/.test(btn('.rp-play').textContent), `${tag}: Pause → paused`);
      const snap = stageSvg().querySelector('.anim-layer').innerHTML; await wait(300);
      ok(stageSvg().querySelector('.anim-layer').innerHTML === snap, `${tag}: paused animation is frozen`);
      btn('.rp-play').click(); await until(() => bar().dataset.anim === 'idle', 15000, 16);
      ok(bar().dataset.step === String(N) && clean(), `${tag}: resume completes`);
      // សុវត្ថិភាព ១: អូសចំណុច
      btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16); await wait(40);
      dragTo(handles()[0], { x: 50, y: 60 + rnd() * 40 });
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
      // សុវត្ថិភាព ៣: ប្តូររបៀបរង
      btn('.rp-all').click(); btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
      const e1 = window.__errors.length; subs()[1 - sub].click(); await wait(300);
      ok(window.__errors.length === e1 && !!bar() && bar().dataset.anim === 'idle' && nanAttr() === 0, `${tag}: switching sub-mode mid-play → clean, no error`);
      // សុវត្ថិភាព ៤: ប្តូរ Dropdown របៀប
      fresh(sub); btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
      setMode(3); await wait(300);
      ok(window.__errors.length === e1 && !bar() && !!$('#figure-pane svg'), `${tag}: Dropdown → another mode mid-play → no error, demo gone`);
      // សុវត្ថិភាព ៥: ប្តូរមេរៀន
      fresh(sub); btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
      open3('solids-g9'); await wait(300);
      ok(window.__errors.length === e1 && !!$('#figure-pane canvas, #figure-pane svg'), `${tag}: switching lesson mid-play → no error`);
      // ទំហំ s ផ្សេង: បន្ទាត់ទាំងអស់នៅក្នុងស៊ុម (B′ ក៏ដូចគ្នា)
      fresh(sub);
      for (const y of [150 - 30, 150 - 110]) { dragTo(handles()[0], { x: 50, y: sub ? 255 - (150 - y) : y }); }
      ok(!$$('#figure-pane svg circle,#figure-pane svg path,#figure-pane svg text').filter((n) => !n.closest('.anim-layer')).some((n) => { const b = n.getBBox(); return b.width && (b.y < -0.5 || b.y + b.height > 300.5 || b.x < -0.5 || b.x + b.width > 400.5); }), `${tag}: max size — figure incl. B′ stays inside the frame`);
    }
    // ភាសា EN និង Projector
    $('.lang-switch button[data-lang="en"]').click();
    for (const [sub] of PLAN) {
      fresh(sub);
      const t0 = btn('.rp-play').textContent;
      ok(t0 === '▶ Play construction' && !KH.test($('#figure-pane').textContent + $('#text-pane').innerText), `anim EN trig m2 sub${sub}: «${t0}», no Khmer`);
      btn('.rp-play').click(); ok(btn('.rp-play').textContent === '⏸ Pause', `anim EN trig m2 sub${sub}: «⏸ Pause»`);
      await until(() => bar().dataset.anim === 'idle', 15000, 16);
      ok(!KH.test($('#figure-pane').textContent + $('#text-pane').innerText + $$('#figure-pane svg').map((x) => x.getAttribute('aria-label')).join()) && nanAttr() === 0, `anim EN trig m2 sub${sub}: still no Khmer / NaN after play`);
    }
    $('.lang-switch button[data-lang="km"]').click();
    for (const [sub] of PLAN) {
      fresh(sub); $('#projector-btn').click();
      ok(document.body.classList.contains('projector') && btn('.rp-play').offsetParent !== null, `anim projector trig m2 sub${sub}: Play button visible`);
      btn('.rp-play').click(); await until(() => bar().dataset.anim === 'idle', 15000, 16);
      ok(clean() && nanAttr() === 0, `anim projector trig m2 sub${sub}: play completes cleanly`);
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
