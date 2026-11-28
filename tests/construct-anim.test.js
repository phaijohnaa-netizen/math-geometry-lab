/* តេស្តក្នុង browser: Auto-fit + ចលនាសង់ (ដែកឈាន/បន្ទាត់) នៃ ៣ មេរៀនសំណង់ — ដំណើរការដោយ tests/run-construct-anim.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); let pp = document.getElementById('__partial'); if (!pp) { pp = document.createElement('pre'); pp.id = '__partial'; pp.hidden = true; document.body.appendChild(pp); } pp.textContent = out.join('\n') + '\nERRORS: ' + window.__errors.join(' | '); };
  const KH = /[ក-៿᧠-᧿]/;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};
  const W = 400, H = 300;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function until(cond, limit, step) {
    for (let t = 0; t < (limit || 20000); t += (step || 40)) { if (cond()) return true; await wait(step || 40); }
    return cond();
  }
  const IDS = ['perp-bisector', 'angle-bisector', 'circumcircle'];
  const TOOLS = { 'perp-bisector': ['ruler', 'compass', 'compass', 'ruler'], 'angle-bisector': [null, 'compass', 'compass', 'ruler'], circumcircle: [null, 'compass+ruler', 'compass+ruler', 'compass'] };
  function openLesson(id) {
    $('#grade-tabs button[data-grade="all"]').click();
    $('#category-pills button[data-category="all"]').click();
    $(`#lesson-list button[data-lesson="${id}"]`).click();
  }
  const stageSvg = () => $('#figure-pane .mode-stage svg');
  const bar = () => $('#figure-pane .replay-bar');
  const btn = (c) => bar().querySelector(c);
  const handles = () => $$('#figure-pane .mode-stage svg circle[tabindex]');
  const layerTool = () => stageSvg().querySelector('.anim-layer').getAttribute('data-tool');
  function toClient(svg, p) { const pt = svg.createSVGPoint(); pt.x = p.x; pt.y = p.y; return pt.matrixTransform(svg.getScreenCTM()); }
  function dragTo(h, p) {
    const c = toClient(h.ownerSVGElement, p);
    const mk = (t) => new PointerEvent(t, { clientX: c.x, clientY: c.y, pointerId: 1, bubbles: true, cancelable: true });
    h.dispatchEvent(mk('pointerdown')); h.dispatchEvent(mk('pointermove')); h.dispatchEvent(mk('pointerup'));
  }
  const nanAttr = () => {
    let bad = 0;
    stageSvg().querySelectorAll('*').forEach((n) => { for (const a of n.attributes) if (/NaN|undefined|Infinity/.test(a.value)) bad++; });
    return bad;
  };
  /** ធាតុ SVG ដែលមើលឃើញ (circle/path/polygon/text + handles) ត្រូវនៅក្នុង viewBox ពេញ; បន្ទាត់/កាំកន្លះបន្ទាត់ ត្រូវបានលើកលែង */
  function outside() {
    const bad = [];
    stageSvg().querySelectorAll('circle,path,polygon,text').forEach((n) => {
      if (n.closest('.anim-layer, defs, mask') || n.classList.contains('step-hidden')) return;
      if (n.closest('[display="none"], [style*="display: none"]')) return;
      const b = n.getBBox();
      if (b.width === 0 && b.height === 0) return;
      if (b.x < -0.5 || b.y < -0.5 || b.x + b.width > W + 0.5 || b.y + b.height > H + 0.5) bad.push(`${n.tagName}@${Math.round(b.x)},${Math.round(b.y)},${Math.round(b.width)}x${Math.round(b.height)}`);
    });
    return bad;
  }
  let seed = 4242; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  Construct2D.animSpeed = 10;
  Construct2D.scheduler = { request: (fn) => setTimeout(() => fn(performance.now()), 16), cancel: (h) => clearTimeout(h) };   // rAF មិនដើរក្នុង headless virtual-time

  /* ---------- (ក) Auto-fit ---------- */
  for (const id of IDS) {
    openLesson(id);
    ok(outside().length === 0, `fit ${id}: initial figure (circles, arcs, points, labels) fully inside the viewBox` + (outside().length ? ' → ' + outside().join(' ') : ''));
    if (id === 'perp-bisector') {
      const circs = $$('#figure-pane .mode-stage svg g[stroke-dasharray] > circle');
      ok(circs.length === 2 && circs.every((c) => +c.getAttribute('cx') - +c.getAttribute('r') >= 0 && +c.getAttribute('cx') + +c.getAttribute('r') <= W && +c.getAttribute('cy') - +c.getAttribute('r') >= 0 && +c.getAttribute('cy') + +c.getAttribute('r') <= H),
        'fit perp-bisector: both circles (A and B) lie entirely inside 0..400 × 0..300 — P and Q not clipped');
      let bad = 0, firstBad = '';
      for (let k = 0; k < 80; k++) {
        const hs = handles(); dragTo(hs[Math.floor(rnd() * 2)], { x: 10 + rnd() * 380, y: 10 + rnd() * 280 });
        const o = outside(); if (o.length || nanAttr()) { bad++; if (!firstBad) firstBad = o.join(' ') + ' nan=' + nanAttr(); }
      }
      ok(bad === 0, 'fit perp-bisector: 80 random drags of A/B → circles always inside the viewBox, no NaN' + (firstBad ? ' → ' + firstBad : ''));
      const r0 = circs.map((c) => +c.getAttribute('r'));
      ok(r0.every((r) => r > 0) && Math.abs(r0[0] - r0[1]) < 1e-6, 'fit perp-bisector: equal positive radii after drags');
    } else {
      let bad = 0;
      for (let k = 0; k < 40; k++) { const hs = handles(); dragTo(hs[Math.floor(rnd() * hs.length)], { x: 10 + rnd() * 380, y: 10 + rnd() * 280 }); if (nanAttr()) bad++; }
      ok(bad === 0, `fit ${id}: 40 random drags → no NaN`);
    }
  }

  /* ---------- (ខ) Play / Next / Pause / Stop ---------- */
  for (const id of IDS) {
    openLesson(id);
    const li = () => $$('#text-pane ol.steps > li');
    ok(!!btn('.rp-play') && /▶/.test(btn('.rp-play').textContent) && KH.test(btn('.rp-play').textContent), `${id}: KM «▶ លេងចលនាសង់» button next to Prev/Next`);
    const order = $$('#figure-pane .replay-bar > *').map((n) => n.className.split(' ')[0] || n.tagName);
    ok(order.join() === 'rp-prev,replay-ind,rp-next,rp-play,rp-all', `${id}: button order ${order.join()}`);
    // Play: ដើរពីជំហាន ១ ដល់ចុង
    const seen = [[], [], [], []]; let bad = 0, hl = [], states = new Set();
    btn('.rp-play').click();
    ok(bar().dataset.anim === 'running' && /⏸/.test(btn('.rp-play').textContent), `${id}: Play → running, button becomes «⏸ ផ្អាក»`);
    for (let k = 0; k < 4000 && bar().dataset.anim !== 'idle'; k++) {
      await wait(16);
      const s = +bar().dataset.step; if (s >= 1) { const t = layerTool(); if (!seen[s - 1].includes(t)) seen[s - 1].push(t); const a = li().findIndex((x) => x.classList.contains('step-active')); if (a !== s - 1) hl.push(s + ':' + a); }
      if (nanAttr()) bad++;
      states.add(bar().dataset.step);
    }
    ok(bar().dataset.anim === 'idle', `${id}: Play finishes → idle`);
    ok(['1', '2', '3', '4'].every((s) => states.has(s)), `${id}: Play visited steps 1→4 (${[...states].join(',')})`);
    ok(hl.length === 0, `${id}: current step highlighted in the steps list while drawing` + (hl.length ? ' → ' + hl.slice(0, 3) : ''));
    TOOLS[id].forEach((want, i) => {
      const got = seen[i].filter((t) => t !== 'none').sort().join('+') || null;
      ok(got === want, `${id}: step ${i + 1} tool = ${want} (saw ${got})`);
    });
    ok(bad === 0, `${id}: no NaN in any attribute during the whole animation`);
    ok(bar().dataset.step === '4' && layerTool() === 'none' && !btn('.rp-play').getAttribute('aria-pressed').includes('true') && /▶/.test(btn('.rp-play').textContent), `${id}: end state → step 4, tools hidden, button back to ▶`);
    ok(stageSvg().querySelectorAll('mask, defs mask').length === 0 && stageSvg().querySelectorAll('[mask]').length === 0 && stageSvg().querySelectorAll('.step-hidden').length === 0 && stageSvg().querySelectorAll('.anim-temp').length === 0, `${id}: masks / temp strokes cleaned, all construction visible`);
    ok(outside().length === 0, `${id}: final figure inside the viewBox`);

    // Next: ជំហានមួយៗ (ចលនាតែជំហាននោះ)
    btn('.rp-all').click();
    ok(bar().dataset.step === 'all' && bar().dataset.anim === 'idle', `${id}: Show all → idle`);
    for (let i = 1; i <= 4; i++) {
      btn('.rp-next').click();
      const tools = new Set(); let steps = new Set();
      ok(bar().dataset.step === String(i) && bar().dataset.anim === 'running', `${id}: Next → step ${i} animates`);
      for (let k = 0; k < 2000 && bar().dataset.anim !== 'idle'; k++) { await wait(16); tools.add(layerTool()); steps.add(bar().dataset.step); }
      ok(bar().dataset.anim === 'idle' && steps.size === 1, `${id}: Next animates ONLY step ${i} then stops`);
      const got = [...tools].filter((t) => t !== 'none').sort().join('+') || null;
      ok(got === TOOLS[id][i - 1], `${id}: Next step ${i} tool = ${TOOLS[id][i - 1]} (saw ${got})`);
    }
    ok(btn('.rp-next').disabled, `${id}: Next disabled at last step`);

    // Pause / resume
    btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
    btn('.rp-play').click();
    ok(bar().dataset.anim === 'paused' && /▶/.test(btn('.rp-play').textContent), `${id}: Pause → paused, button «▶ លេងចលនាសង់»`);
    const snap = stageSvg().querySelector('.anim-layer').innerHTML; await wait(400);
    ok(stageSvg().querySelector('.anim-layer').innerHTML === snap, `${id}: paused animation is frozen`);
    btn('.rp-play').click(); ok(bar().dataset.anim === 'running', `${id}: resume → running`);
    await until(() => bar().dataset.anim === 'idle', 15000, 16);
    ok(bar().dataset.anim === 'idle' && bar().dataset.step === '4', `${id}: resumed play completes`);

    // Next Step: label + pause ជាស្វ័យប្រវត្តិ + Play បន្តពីជំហានដែលផ្អាក
    btn('.rp-all').click();
    ok(/⏭/.test(btn('.rp-next').textContent) && /ជំហានបន្ទាប់/.test(btn('.rp-next').textContent), `${id}: KM Next label «${btn('.rp-next').textContent}»`);
    btn('.rp-next').click(); await until(() => bar().dataset.anim === 'idle', 8000, 16);
    ok(bar().dataset.step === '1' && /1\s*\/\s*4|១\s*\/\s*៤/.test(bar().querySelector('.replay-ind').textContent), `${id}: after Next → Step 1/4 shown, auto-paused (idle)`);
    btn('.rp-next').click(); await wait(80);
    btn('.rp-play').click();
    ok(bar().dataset.anim === 'paused' && bar().dataset.step === '2', `${id}: Pause mid single-step`);
    btn('.rp-play').click(); await until(() => bar().dataset.anim === 'idle', 15000, 16);
    ok(bar().dataset.step === '4', `${id}: Play from paused step continues to end`);
    btn('.rp-all').click(); btn('.rp-next').click(); await until(() => bar().dataset.anim === 'idle', 8000, 16);
    btn('.rp-play').click(); await wait(60);
    ok(bar().dataset.step === '2', `${id}: Play after Next continues from step 2`);
    btn('.rp-all').click();
    ok(bar().dataset.anim === 'idle' && layerTool() === 'none', `${id}: Show all clears step state & tools`);

    // Safety 1: អូសចំណុចពេលកំពុងលេង
    btn('.rp-play').click(); await until(() => bar().dataset.step === '3', 8000, 16); await wait(60);
    dragTo(handles()[0], { x: 120 + rnd() * 30, y: 150 + rnd() * 30 });
    ok(bar().dataset.anim === 'idle' && layerTool() === 'none' && stageSvg().querySelectorAll('[mask]').length === 0 && stageSvg().querySelectorAll('.anim-temp').length === 0, `${id}: dragging a point stops animation & hides tools`);
    await wait(300); ok(nanAttr() === 0 && bar().dataset.anim === 'idle', `${id}: no NaN / no zombie animation after drag`);
    // Safety 2: «កំណត់ទីតាំងដើម»
    btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16); await wait(60);
    $$('#figure-pane .fig-controls button')[1].click();
    ok(bar().dataset.anim === 'idle' && layerTool() === 'none', `${id}: Reset stops animation & hides tools`);
    // Safety 3: ប្តូរទៅ «២. សង់ផ្ទាល់»
    btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
    const err0 = window.__errors.length;
    $$('#figure-pane > .mode-switch > button')[1].click();
    await wait(600);
    ok(!$('#figure-pane .replay-bar') && !!$('#figure-pane .mode-stage svg') && window.__errors.length === err0, `${id}: switching to «២. សង់ផ្ទាល់» mid-play → clean, no error`);
    $$('#figure-pane > .mode-switch > button')[0].click();
    ok(!!$('#figure-pane .replay-bar') && bar().dataset.anim === 'idle', `${id}: back to Explore → fresh idle replay`);
    // Safety 4: ប្តូរមេរៀនពេលកំពុងលេង
    btn('.rp-play').click(); await until(() => bar().dataset.step === '2', 8000, 16);
    openLesson(IDS[(IDS.indexOf(id) + 1) % 3]); await wait(500);
    ok(window.__errors.length === err0 && !!bar(), `${id}: switching lesson mid-play → no error`);
    openLesson(id);
  }

  /* ---------- (គ) EN + Projector ---------- */
  $('.lang-switch button[data-lang="en"]').click();
  for (const id of IDS) {
    openLesson(id);
    const t = btn('.rp-play').textContent;
    ok(t === '▶ Play construction' && !KH.test($('#figure-pane').textContent + $('#text-pane').innerText), `EN ${id}: «${t}», no Khmer anywhere`);
    btn('.rp-play').click(); ok(btn('.rp-play').textContent === '⏸ Pause', `EN ${id}: «${btn('.rp-play').textContent}»`);
    await until(() => bar().dataset.anim === 'idle', 15000, 16);
    ok(!KH.test($('#figure-pane').textContent + $('#text-pane').innerText) && bar().dataset.step === '4', `EN ${id}: after play still no Khmer`);
  }
  $('.lang-switch button[data-lang="km"]').click();
  for (const id of IDS) {
    openLesson(id);
    $('#projector-btn').click();
    ok(document.body.classList.contains('projector') && btn('.rp-play').offsetParent !== null, `projector ${id}: Play button visible`);
    btn('.rp-play').click(); await until(() => bar().dataset.anim === 'idle', 15000, 16);
    ok(bar().dataset.step === '4' && nanAttr() === 0 && outside().length === 0, `projector ${id}: play completes, figure inside viewBox`);
    $('#projector-exit').click(); ok(!document.body.classList.contains('projector'), `projector ${id}: off`);
  }
  /* ---------- (ឃ) បន្ទាត់ពិសេសក្នុងត្រីកោណ: ៣ tab ---------- */
  {
    const TID = 'triangle-centers', NSTEP = { altitude: 3, median: 4, bisector: 5 };
    const TT = { altitude: ['square', 'square', 'square'], median: ['ruler', 'ruler', 'ruler', 'ruler'], bisector: ['compass+ruler', 'compass+ruler', 'compass+ruler', 'square', 'compass'] };
    const vbar = () => $$('#figure-pane .replay-bar').find((b) => b.style.display !== 'none');
    const vbtn = (c) => vbar().querySelector(c);
    const modeBtns = () => $$('#figure-pane .fig-controls button[data-mode]');
    const tools = () => $$('#figure-pane svg .anim-layer').map((l) => l.getAttribute('data-tool')).filter((t) => t !== 'none');
    const fsvg = () => $('#figure-pane svg');
    const nan = () => { let bad = 0; fsvg().querySelectorAll('*').forEach((n) => { for (const a of n.attributes) if (/NaN|undefined|Infinity/.test(a.value)) bad++; }); return bad; };
    openLesson(TID);
    const err0 = window.__errors.length;
    ok($$('#figure-pane .replay-bar').length === 3 && !!vbtn('.rp-play') && /▶ លេងចលនាសង់/.test(vbtn('.rp-play').textContent), 'triangle-centers: 3 replay bars, KM «▶ លេងចលនាសង់»');
    for (const m of ['altitude', 'median', 'bisector']) {
      modeBtns().find((b) => b.dataset.mode === m).click();
      ok($$('#figure-pane .replay-bar').filter((b) => b.style.display !== 'none').length === 1, `tc ${m}: only its own replay bar visible`);
      const seen = Array.from({ length: NSTEP[m] }, () => new Set()); let bad = 0, maxTmp = 0;
      vbtn('.rp-play').click();
      for (let k = 0; k < 6000 && vbar().dataset.anim !== 'idle'; k++) {
        await wait(16); const s = +vbar().dataset.step; if (s >= 1) tools().forEach((t) => seen[s - 1].add(t)); if (nan()) bad++; if (m === 'bisector' && s === 1) maxTmp = Math.max(maxTmp, fsvg().querySelectorAll('.anim-temp').length);
      }
      if (m === 'bisector') ok(maxTmp === 3, `tc bisector: vertex A shows 3 temporary compass arcs (saw ${maxTmp})`);
      ok(vbar().dataset.anim === 'idle' && vbar().dataset.step === String(NSTEP[m]), `tc ${m}: Play runs all ${NSTEP[m]} steps`);
      TT[m].forEach((want, i) => ok([...seen[i]].sort().join('+') === want, `tc ${m}: step ${i + 1} tool = ${want} (saw ${[...seen[i]].sort().join('+')})`));
      ok(bad === 0 && nan() === 0 && fsvg().querySelectorAll('.step-hidden,[mask],.anim-temp').length === 0, `tc ${m}: no NaN, masks/temp cleaned, all visible`);
      vbtn('.rp-all').click(); vbtn('.rp-play').click(); await wait(200); vbtn('.rp-play').click();
      ok(vbar().dataset.anim === 'paused', `tc ${m}: Pause works`);
      dragTo($$('#figure-pane svg circle[tabindex]')[0], { x: 90 + rnd() * 10, y: 225 });
      ok(vbar().dataset.anim === 'idle' && tools().length === 0 && nan() === 0, `tc ${m}: dragging stops animation & hides tools, no NaN`);
      vbtn('.rp-play').click(); await wait(150);
      $$('#figure-pane .fig-controls .btn-reset')[0].click();
      ok($$('#figure-pane .replay-bar').every((b) => b.dataset.anim === 'idle') && tools().length === 0, `tc ${m}: Reset stops animation & hides tools`);
    }
    modeBtns()[0].click(); vbtn('.rp-play').click(); await wait(200);
    modeBtns()[2].click(); await wait(100);
    ok($$('#figure-pane .replay-bar').every((b) => b.dataset.anim === 'idle') && tools().length === 0 && window.__errors.length === err0, 'tc: switching tab mid-play stops & hides tools, no error');
    $('.lang-switch button[data-lang="en"]').click(); openLesson(TID);
    ok(vbtn('.rp-play').textContent === '▶ Play construction' && !KH.test($('#figure-pane').textContent + $('#text-pane').innerText), 'tc EN: «▶ Play construction», no Khmer');
    vbtn('.rp-play').click(); await until(() => vbar().dataset.anim === 'idle', 15000, 16);
    ok(!KH.test($('#figure-pane').textContent), 'tc EN: no Khmer after play');
    $('.lang-switch button[data-lang="km"]').click();
    ok(window.__errors.length === err0, 'tc: no JS errors');
  }
  {
    openLesson(IDS[0]); await wait(100);
    const svg = stageSvg(), h = handles()[0];
    ok(getComputedStyle(svg).touchAction === 'none' && getComputedStyle(h).touchAction === 'none', 'touch: SVG + handle have touch-action: none');
    const rc = h.getBoundingClientRect(), cx = rc.left + rc.width / 2, cy = rc.top + rc.height / 2;
    const tev = (t, x, y, tgt) => (tgt || svg).dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true }));
    const x0 = h.getAttribute('cx');
    tev('pointerdown', cx + 60, cy + 60); tev('pointermove', cx + 70, cy + 70, h); tev('pointerup', cx + 70, cy + 70, h);
    ok(h.getAttribute('cx') === x0, 'touch: far tap (60px) does not grab the point');
    tev('pointerdown', cx + 16, cy); tev('pointermove', cx + 40, cy + 20, h); tev('pointerup', cx + 40, cy + 20, h);
    ok(h.getAttribute('cx') !== x0, 'touch: finger 16px off the point still grabs and drags it (enlarged hit area)');
    ok(!nanAttr(), 'touch: no NaN after touch drag');
  }
  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})().catch((e) => { const pre = document.createElement('pre'); pre.id = '__result'; pre.textContent = 'FAIL test crashed: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); });
