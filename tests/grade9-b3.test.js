/* តេស្តក្នុង browser សម្រាប់មេរៀនថ្នាក់ទី ៩ Batch 3 — ដំណើរការដោយ tests/run-grade9-b3.sh */
(function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-6 : e);
  const KH = /[ក-៿᧠-᧿]/;
  const IDS = ['solids-g9', 'trig-ratios'];
  const MODES = { 'solids-g9': 4, 'trig-ratios': 3 };
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};
  const D = Math.PI / 180, PI = Math.PI;

  function openLesson(id, section) {
    $(`#section-tabs button[data-section="${section}"]`).click();
    $('#category-pills button[data-category="all"]').click();
    $(`#lesson-list button[data-lesson="${id}"]`).click();
  }
  const open3 = (id) => openLesson(id, '3d'), open2 = (id) => openLesson(id, '2d');
  const openAny2 = (id) => openLesson(id, id === 'solids-g9' ? '3d' : '2d');
  const openAny = (id) => (id === 'solids-g9' ? open3(id) : open2(id));
  const setMode = (i) => $$('#figure-pane > .mode-switch > button')[i - 1].click();
  const visibleRows = () => $$('#text-pane .live [id^="v-"]').filter((s) => s.closest('tr').style.display !== 'none');
  const val = (k) => { const n = document.getElementById('v-' + k); return n ? n.textContent : null; };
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
  for (const d of G.SPECIAL) { const t = G.trigTable(d);
    ok(near(t[0].val, Math.sin(d * D), 1e-9) && near(t[1].val, Math.cos(d * D), 1e-9) && (t[2].exact === null) === (d === 90) && (t[3].exact === null) === (d === 180), 'trigTable ' + d + '°: sin/cos exact, tan/cot undefined only at 90°/180°');
    if (d !== 90) ok(near(t[2].val, Math.tan(d * D), 1e-9), 'tan ' + d + '°'); if (d !== 180) ok(near(t[3].val, 1 / Math.tan(d * D), 1e-9) || near(t[3].val, 0, 1e-9), 'cot ' + d + '°'); }
  { const ex = (s) => ({ '1/2': 0.5, '√3/2': Math.sqrt(3) / 2, '√3/3': Math.sqrt(3) / 3, '√3': Math.sqrt(3), '√2/2': Math.SQRT1_2, '1': 1, '0': 0, '−1/2': -0.5, '−√3': -Math.sqrt(3), '−√3/3': -Math.sqrt(3) / 3, '−1': -1 })[s];
    ok(G.SPECIAL.every((d) => G.EXACT[d].every((s, i) => s === null || near(ex(s), G.trigTable(d)[i].val, 1e-9))), 'exact radical strings match numeric values'); }

  /* ---------- registry ---------- */
  const total = GeoLab.lessons.length;
  const L3 = GeoLab.lessons.find((l) => l.id === 'solids-g9'), L2 = GeoLab.lessons.find((l) => l.id === 'trig-ratios');
  ok(!!L3 && L3.section === '3d' && L3.grade.from === 9 && L3.grade.to === 9 && L3.track === 'core', 'solids-g9: 3D · grade 9 · core');
  ok(!!L2 && L2.section === '2d' && L2.category === 'triangles' && L2.grade.from === 9 && L2.grade.to === 9 && L2.track === 'core', 'trig-ratios: 2D · triangles · grade 9 · core');
  ok(total === 28, 'total lessons = 28 (got ' + total + ')');
  ok(/28/.test($('#progress-text').textContent.replace(/[០-៩]/g, (d) => '០១២៣៤៥៦៧៨៩'.indexOf(d))), 'progress bar shows total 28: ' + $('#progress-text').textContent);

  /* ---------- មេរៀននីមួយៗ ---------- */
  IDS.forEach((id) => {
    openAny(id);
    const n = MODES[id];
    ok($$('#figure-pane > .mode-switch > button').length === n, `${id}: ${n} mode buttons`);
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
  { const cols = () => $$('#figure-pane .trig-col'); ok(cols().length === 6, 'angle table: 6 columns (30,45,60,90,120,180)');
    ok(!!$('#figure-pane td[data-deg="90"][data-fn="tan"]') && $('#figure-pane td[data-deg="90"][data-fn="tan"]').textContent === '—' && $('#figure-pane td[data-deg="180"][data-fn="cot"]').textContent === '—', 'table shows — at tan 90° and cot 180°');
    G.SPECIAL.forEach((d, i) => { cols()[i].click(); const t = G.trigTable(d);
      ok(num('m3_ang') === d && (approx('m3_sin') === null ? false : near(approx('m3_sin'), t[0].val, 0.0006)) && near(approx('m3_cos'), t[1].val, 0.0006), `table ${d}°: sin ≈ ${val('m3_sin')}, cos ≈ ${val('m3_cos')}`);
      ok(t[2].exact === null ? val('m3_tan') === '—' : near(approx('m3_tan'), t[2].val, 0.0006), `table ${d}°: tan = ${val('m3_tan')}`);
      ok(t[3].exact === null ? val('m3_cot') === '—' : near(approx('m3_cot'), t[3].val, 0.0006), `table ${d}°: cot = ${val('m3_cot')}`);
      ok(near(last('m3_eq'), 1, 0.0011), `table ${d}°: sin² + cos² = 1`);
      ok($('#figure-pane td[data-deg="' + d + '"]').style.background !== '' && $('#figure-pane td[data-deg="' + ((d % 180) + 30 === 210 ? 30 : (G.SPECIAL[(i + 1) % 6]))  + '"]').style.background === '', `table ${d}°: column highlighted`); });
    ok(/√3\/2/.test(val('m3_sin')) === false, 'after the loop (180°) sin is 0');
    cols()[4].click(); ok(/√3\/2/.test(val('m3_sin')) && /−1\/2/.test(val('m3_cos')) && /−√3/.test(val('m3_tan')), '120°: sin √3/2, cos −1/2, tan −√3');
    dragTo(handles()[0], { x: 200 + 100, y: 215 - 5 }); ok(num('m3_ang') === 30, 'drag P near 0° → nearest special angle 30°');
    $('#figure-pane circle[data-deg="60"]').dispatchEvent(new Event('click')); ok(num('m3_ang') === 60, 'click marker on circle selects 60°');
    fuzz('trig m3 invariants', 80); noBad('trig m3 after fuzz'); }

  /* ---------- បេសកកម្ម (challenges) ---------- */
  const challengeDone = () => /challenge-ok/.test($('#challenge-box').innerHTML);
  const nextCh = () => { const b = $('#challenge-box [data-challenge-next]'); if (b) b.click(); };
  open3('solids-g9'); setMode(1);
  if (!/ការ៉េ|Square/i.test(val('m1_base'))) $$('#figure-pane .fig-controls button')[2].click();
  setSlider(0, 6); setSlider(1, 4); ok(challengeDone(), 'solids challenge 1 completes (square pyramid c=6, h=4)'); nextCh();
  setMode(4); setSlider(0, 2); ok(challengeDone(), 'solids challenge 2 completes (k = 2)');
  open2('trig-ratios'); setMode(1); dragTo(handles()[0], { x: 60, y: 255 - 100 }); dragTo(handles()[1], { x: 160, y: 255 }); ok(challengeDone(), 'trig challenge 1 completes (a = b → 45°)'); nextCh();
  setMode(3); $$('#figure-pane .trig-col')[4].click(); ok(challengeDone(), 'trig challenge 2 completes (120°)');

  /* ---------- ការគ្របដណ្តប់មេរៀនក្រសួងទាំងអស់ (b1–b3): រូបមន្ត, តម្លៃផ្ទាល់, Tab រៀបជួរ ---------- */
  { const COV = {
      'pyth-apps': [['d = a√2', 'd = √(l² + w²)', 'd = √(x² + y² + z²)', 'a² + b² = c²'], 5],
      'circle-lines': [['AM = MB', 'OM = ON', '∠BAC + ∠BOC = 180°', 'AB + CD = AD + BC', 'd = r + r′', 'EF ∥ AB'], 5],
      'circle-arcs': [['∠AOB = ធ្នូ AB', '∠A + ∠C = 180°', '½(ធ្នូ AD + ធ្នូ BC)', '∠TAB = ∠ACB', 'S = πr² × α ÷ 360', '∠APB = ∠AQB'], 9],
      'thales': [['AE÷AB = AF÷AC = EF÷BC', 'AE÷EB = AF÷FC', 'EF = BC ÷ 2', 'AE÷AD = BF÷BC'], 3],
      'similar-metric': [['AC² = BC · HC', 'AB² = BC · HB', 'HA² = HC · HB', 'AB · AC = BC · AH', 'BC² = AB² + AC²', '1 ÷ AC² + 1 ÷ AB² = 1 ÷ AH²'], 2],
      'polygons': [['(n − 2) × 180°', '360°', 'd = n(n − 3) ÷ 2', 'S = ½ × a × p'], 3],
      'solids-g9': [['S_L = ½ × p × a', 'V = ⅓ × S_B × h', 'S = 4πR²', 'V = (4/3)πR³', 'S₂ ÷ S₁ = k²', 'S_L = ½ × a × 2πR = πRa'], 4],
      'trig-ratios': [['a ÷ c', 'tan A = sin A ÷ cos A', '1 : √3 : 2', '1 : 1 : √2', '√3/3'], 3]
    };
    Object.keys(COV).forEach((id) => {
      openAny2(id);
      const needs = COV[id][0], nm = COV[id][1], txt = $('#text-pane').textContent;
      const missing = needs.filter((x) => txt.indexOf(x) < 0);
      ok(missing.length === 0, `coverage ${id}: all key formulas present` + (missing.length ? ' → missing ' + missing.join(' | ') : ''));
      const sw = $('#figure-pane > .mode-switch'), btns = $$('#figure-pane > .mode-switch > button');
      ok(btns.length === nm && getComputedStyle(sw).flexWrap === 'wrap', `coverage ${id}: ${nm} mode tabs, flex-wrap: wrap`);
      const fp = $('#figure-pane'), old = fp.style.width; fp.style.width = '280px';
      ok(sw.scrollWidth <= sw.clientWidth + 1 && btns.every((b) => b.offsetParent !== null), `coverage ${id}: tabs wrap inside a narrow (280px) figure pane`); fp.style.width = old;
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

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})();
