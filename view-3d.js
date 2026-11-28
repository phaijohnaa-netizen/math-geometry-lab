/* មើល/បង្វិលរូប 3D (ថ្នាក់ទី ១០–១២) — Canvas 2D + 3D projection ផ្ទាល់ (គ្មាន library)
   មេរៀន: cube-view (គូប), pyramid-view (ពីរ៉ាមីតបាតការ៉េ/ត្រីកោណ), sphere-view (ស្វ៊ែរ) — អូសបង្វិលបាន */
(function (global) {
  'use strict';

  const W = 400, H = 300;
  const FONT = '"Times New Roman", "Noto Serif", Georgia, serif';   // ដូច SVG ក្នុង styles.css (--font-math)
  const SCALE = 95, CAM = 6;                    // ទំហំរូប និងចម្ងាយកាមេរ៉ា (perspective)
  const INIT = { rx: 0.5, ry: 0.6 };
  const DRAG_SPEED = 0.01;                      // រ៉ាដ្យង់ ក្នុងមួយ px
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /* ---------- ទិន្នន័យរាងធរណីមាត្រ ----------
     faces ផ្ទុកតែបញ្ជីកំពូល; ណរម៉ាល់ចេញក្រៅគណនាក្នុង build() */
  const CUBE = {
    names: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    verts: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]],
    faces: [[0, 1, 2, 3], [4, 5, 6, 7], [3, 2, 6, 7], [0, 1, 5, 4], [0, 3, 7, 4], [1, 2, 6, 5]]
  };
  // ពីរ៉ាមីតរាងធម្មតា: បាតនៅ y = −1, កំពូល S នៅ (0, 1, 0), ជើងកម្ពស់ H នៅ (0, −1, 0)
  const PYR_SQUARE = {
    names: ['A', 'B', 'C', 'D', 'S'],
    verts: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [0, 1, 0]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]],
    faces: [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]],
    height: { apex: 4, foot: [0, -1, 0] }
  };
  const R3 = 1.2;                                   // កាំរង្វង់ចារឹកក្រៅនៃបាតត្រីកោណសម័ង្ស
  const PYR_TRIANGLE = {
    names: ['A', 'B', 'C', 'S'],
    verts: [[-R3 * Math.cos(Math.PI / 6), -1, -R3 / 2], [R3 * Math.cos(Math.PI / 6), -1, -R3 / 2], [0, -1, R3], [0, 1, 0]],
    edges: [[0, 1], [1, 2], [2, 0], [0, 3], [1, 3], [2, 3]],
    faces: [[0, 1, 2], [0, 1, 3], [1, 2, 3], [2, 0, 3]],
    height: { apex: 3, foot: [0, -1, 0] }
  };

  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  /** គណនាណរម៉ាល់ចេញក្រៅ និងតារាងជាប់គ្នា (ជ្រុង↔មុខ, កំពូល↔មុខ) */
  function build(m) {
    const n = m.verts.length;
    const ctr = [0, 1, 2].map((k) => m.verts.reduce((acc, v) => acc + v[k], 0) / n);
    m.faceN = m.faces.map((f) => {
      const v0 = m.verts[f[0]];
      let nv = cross(sub(m.verts[f[1]], v0), sub(m.verts[f[2]], v0));
      const len = Math.hypot(nv[0], nv[1], nv[2]);
      nv = nv.map((x) => x / len);
      return dot(nv, sub(v0, ctr)) < 0 ? nv.map((x) => -x) : nv;    // ឱ្យចេញក្រៅ
    });
    m.edgeFaces = m.edges.map(([a, b]) => idxs(m.faces, (f) => f.includes(a) && f.includes(b)));
    m.vertFaces = m.verts.map((_, i) => idxs(m.faces, (f) => f.includes(i)));
    return m;
  }
  function idxs(arr, pred) { const r = []; arr.forEach((x, i) => { if (pred(x)) r.push(i); }); return r; }
  [CUBE, PYR_SQUARE, PYR_TRIANGLE].forEach(build);

  /* បង្វិលជុំវិញ Y រួចជុំវិញ X */
  function rotate(p, rx, ry) {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const x1 = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy;
    return [x1, p[1] * cx - z1 * sx, p[1] * sx + z1 * cx];
  }

  /* ---------- Registry: mountFn(container, hooks, lesson) ---------- */
  const registry = {};
  const View3D = {
    cleanup: null,
    helpers: null,                                // កំណត់នៅខាងក្រោម

    /** ចុះបញ្ជីគំរូ 3D សម្រាប់មេរៀន id មួយ (បើ id ដដែល នឹងជំនួស) */
    register(id, mountFn) {
      if (typeof id !== 'string' || typeof mountFn !== 'function') throw new TypeError('View3D.register(id, mountFn)');
      registry[id] = mountFn;
    },
    has(id) { return Object.prototype.hasOwnProperty.call(registry, id); },

    mount(container, lesson, hooks) {
      this.unmount();
      container.innerHTML = '';
      if (this.has(lesson.id)) registry[lesson.id](container, hooks || {}, lesson);
      else mountPlaceholder(container, lesson);
    },
    unmount() { if (this.cleanup) this.cleanup(); this.cleanup = null; }
  };

  function makeCanvas(container, label) {
    const canvas = document.createElement('canvas');
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = W * dpr; canvas.height = H * dpr;      // ច្បាស់លើអេក្រង់ HiDPI
    canvas.setAttribute('aria-label', label);
    canvas.style.touchAction = 'none';
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { canvas, ctx };
  }

  function mountPlaceholder(container, lesson) {
    const { ctx } = makeCanvas(container, lesson.id);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#9ca3af'; ctx.font = `16px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('3D', W / 2, H / 2);
  }

  /** អូសបង្វិល (mouse/touch/pen) + inertia + ព្រួញក្តារចុច; st = {rx, ry, vx, vy}; ត្រឡប់ជា cleanup */
  function attachRotation(canvas, st, draw) {
    let raf = 0, dragging = false, last = null;

    function frame() {                                        // inertia ក្រោយលែងដៃ
      raf = 0;
      if (dragging) return;
      st.ry += st.vy; st.rx = clamp(st.rx + st.vx, -Math.PI / 2, Math.PI / 2);
      st.vx *= 0.92; st.vy *= 0.92;
      draw();
      if (Math.abs(st.vx) + Math.abs(st.vy) > 0.0004) raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      dragging = true; last = { x: e.clientX, y: e.clientY }; st.vx = st.vy = 0;
      canvas.style.cursor = 'grabbing';
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const k = DRAG_SPEED * W / (canvas.getBoundingClientRect().width || W);   // px លើអេក្រង់ → រ៉ាដ្យង់
      const dy = (e.clientY - last.y) * k, dx = (e.clientX - last.x) * k;
      last = { x: e.clientX, y: e.clientY };
      st.ry += dx; st.rx = clamp(st.rx + dy, -Math.PI / 2, Math.PI / 2);
      st.vy = dx; st.vx = dy;
      draw();
    });
    const end = () => { if (!dragging) return; dragging = false; canvas.style.cursor = 'grab'; kick(); };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('keydown', (e) => {               // ក្តារចុចព្រួញ
      const step = 0.1, m = { ArrowLeft: [0, -step], ArrowRight: [0, step], ArrowUp: [-step, 0], ArrowDown: [step, 0] }[e.key];
      if (!m) return;
      e.preventDefault();
      st.rx = clamp(st.rx + m[0], -Math.PI / 2, Math.PI / 2); st.ry += m[1]; draw();
    });
    return () => { if (raf) cancelAnimationFrame(raf); raf = 0; dragging = false; };
  }

  /** ជួរស្លាយឌើរ: specs = [{key, min, max, step?, value, label?}]; onChange(values, key)
      ត្រឡប់ {el, values(), set(key, v), reset(), setVisible(on)} */
  function buildSliders(container, specs, onChange, labels) {
    const wrap = document.createElement('div');
    wrap.className = 'sliders';
    wrap.setAttribute('role', 'group');
    const vals = {}, inputs = {}, outs = {};
    specs.forEach((sp) => {
      vals[sp.key] = sp.value;
      const row = document.createElement('label');
      row.className = 'slider-row';
      const name = document.createElement('span');
      name.className = 'sl-name'; name.textContent = (labels && labels[sp.key]) || sp.label || sp.key;
      const input = document.createElement('input');
      input.type = 'range'; input.min = sp.min; input.max = sp.max; input.step = sp.step || 1; input.value = sp.value;
      input.setAttribute('aria-label', name.textContent);
      input.style.touchAction = 'pan-y';
      const out = document.createElement('output');
      out.className = 'sl-out'; out.textContent = String(sp.value);
      input.addEventListener('input', () => {
        vals[sp.key] = +input.value; out.textContent = String(vals[sp.key]);
        input.setAttribute('aria-valuetext', String(vals[sp.key]));
        if (onChange) onChange(Object.assign({}, vals), sp.key);
      });
      row.append(name, input, out);
      wrap.appendChild(row);
      inputs[sp.key] = input; outs[sp.key] = out;
    });
    container.appendChild(wrap);
    return {
      el: wrap,
      values: () => Object.assign({}, vals),
      set(key, v) { vals[key] = v; inputs[key].value = v; outs[key].textContent = String(v); },
      reset() { specs.forEach((sp) => this.set(sp.key, sp.value)); },
      setVisible(on) { wrap.hidden = !on; }
    };
  }

  /** ពង្រីករាង (verts × [kx, ky, kz]) ត្រឡប់គំរូថ្មីមិនបានគណនា (ហៅ build()) */
  function scaleModel(m, k) {
    const sc = (v) => [v[0] * k[0], v[1] * k[1], v[2] * k[2]];
    const r = { names: m.names, edges: m.edges, faces: m.faces, verts: m.verts.map(sc) };
    if (m.height) r.height = { apex: m.height.apex, foot: sc(m.height.foot) };
    return r;
  }
  const fn2 = (x) => String(+x.toFixed(2));                  // លេខ ២ ខ្ទង់ ដោយលុបសូន្យចុង

  function mountSolid(container, hooks, models, firstKey, opts) {
    opts = opts || {};
    const labels = hooks.labels || {};
    const hasBases = Object.keys(models).length > 1;           // ពីរ៉ាមីត: ប្តូរបាតបាន
    const { canvas, ctx } = makeCanvas(container, labels.aria || 'solid');
    canvas.tabIndex = 0;
    canvas.style.cursor = 'grab';

    const st = { rx: INIT.rx, ry: INIT.ry, vx: 0, vy: 0, showLabels: true, showHidden: true, showHeight: true, key: firstKey };

    // ស្លាយឌើរ (ជម្រើស): កែទំហំរូប + តម្លៃ S, V តាមពេលវេលាពិត
    let sl = null, cache = { key: null, m: null };
    function effective() {
      if (!sl || !opts.shape) return models[st.key];
      const v = sl.values(), ck = st.key + JSON.stringify(v);
      if (cache.key !== ck) { cache.m = build(opts.shape(st.key, v)); cache.key = ck; }
      return cache.m;
    }
    function report() {
      if (!sl || !opts.report || !hooks.onUpdate) return;
      const r = opts.report(st.key, sl.values());
      hooks.onUpdate(r.values, r.raw);
    }
    function onSlide() { draw(); report(); }
    if (opts.sliders) sl = buildSliders(container, opts.sliders, onSlide, labels.sliders);
    const slVisible = () => !!sl && (!opts.sliderKeys || opts.sliderKeys.includes(st.key));

    function draw() {
      const M = effective();
      const rot = M.verts.map((p) => rotate(p, st.rx, st.ry));
      const proj = (p) => { const f = CAM / (CAM - p[2]); return { x: W / 2 + p[0] * SCALE * f, y: H / 2 - p[1] * SCALE * f }; };
      const pts = rot.map(proj);
      // មុខមើលឃើញ: ណរម៉ាល់ · (កាមេរ៉ា − ចំណុចកណ្តាលមុខ) > 0
      const cam = [0, 0, CAM];
      const faceVis = M.faces.map((f, i) => {
        const c = [0, 1, 2].map((k) => f.reduce((acc, vi) => acc + rot[vi][k], 0) / f.length);
        return dot(rotate(M.faceN[i], st.rx, st.ry), sub(cam, c)) > 0;
      });
      const vertVis = M.vertFaces.map((fs) => fs.some((i) => faceVis[i]));

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const line = (a, b) => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); };

      if (st.showHidden) {                                     // ជ្រុងដែលមើលមិនឃើញ (ដាច់ៗ)
        ctx.setLineDash([5, 4]); ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 1.5;
        M.edges.forEach(([a, b], i) => { if (!M.edgeFaces[i].some((fi) => faceVis[fi])) line(pts[a], pts[b]); });
        ctx.setLineDash([]);
      }
      M.faces.forEach((f, i) => {                              // មុខដែលមើលឃើញ
        if (!faceVis[i]) return;
        ctx.beginPath();
        f.forEach((vi, k) => (k ? ctx.lineTo(pts[vi].x, pts[vi].y) : ctx.moveTo(pts[vi].x, pts[vi].y)));
        ctx.closePath(); ctx.fillStyle = 'rgba(124,58,237,0.13)'; ctx.fill();
      });
      ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2.5;        // ជ្រុងដែលមើលឃើញ
      M.edges.forEach(([a, b], i) => { if (M.edgeFaces[i].some((fi) => faceVis[fi])) line(pts[a], pts[b]); });

      if (M.height && st.showHeight) {                         // កម្ពស់ពីកំពូល S ដល់ជើង H លើបាត
        const S = pts[M.height.apex], Hp = proj(rotate(M.height.foot, st.rx, st.ry));
        ctx.setLineDash([6, 4]); ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.5; line(S, Hp); ctx.setLineDash([]);
        ctx.fillStyle = '#d97706';
        ctx.beginPath(); ctx.arc(Hp.x, Hp.y, 3.5, 0, 2 * Math.PI); ctx.fill();
        ctx.font = `italic 15px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('h', (S.x + Hp.x) / 2 + 12, (S.y + Hp.y) / 2);
        ctx.fillText('H', Hp.x + 12, Hp.y + 12);
      }

      ctx.font = `italic 16px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      pts.forEach((p, i) => {                                  // កំពូល និងស្លាក
        ctx.fillStyle = vertVis[i] ? '#7c3aed' : '#c4b5fd';
        ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 2 * Math.PI); ctx.fill();
        if (st.showLabels) {
          const dx = p.x - W / 2, dy = p.y - H / 2, d = Math.hypot(dx, dy) || 1;
          ctx.fillStyle = vertVis[i] ? '#1f2937' : '#9ca3af';
          ctx.fillText(M.names[i], p.x + dx / d * 15, p.y + dy / d * 15);
        }
      });
    }

    const detach = attachRotation(canvas, st, draw);

    // --- ប៊ូតុង ---
    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const mk = (fn) => { const b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', fn); bar.appendChild(b); return b; };
    const bLabels = mk(() => { st.showLabels = !st.showLabels; sync(); draw(); });
    const bHidden = mk(() => { st.showHidden = !st.showHidden; sync(); draw(); });
    const bBase = hasBases ? mk(() => { st.key = st.key === 'square' ? 'triangle' : 'square'; sync(); draw(); report(); }) : null;
    const bHeight = models[firstKey].height ? mk(() => { st.showHeight = !st.showHeight; sync(); draw(); }) : null;
    const bReset = mk(() => { st.rx = INIT.rx; st.ry = INIT.ry; st.vx = st.vy = 0; st.key = firstKey; st.showHeight = true; if (sl) sl.reset(); sync(); draw(); report(); });
    bReset.textContent = labels.reset || 'Reset';
    function sync() {
      if (sl) sl.setVisible(slVisible());
      bLabels.textContent = st.showLabels ? (labels.hideLabels || 'Hide labels') : (labels.showLabels || 'Show labels');
      bHidden.textContent = st.showHidden ? (labels.hideHidden || 'Hide hidden edges') : (labels.showHidden || 'Show hidden edges');
      if (bBase) bBase.textContent = st.key === 'square' ? (labels.toTriangle || 'Triangle base') : (labels.toSquare || 'Square base');
      if (bHeight) bHeight.textContent = st.showHeight ? (labels.hideHeight || 'Hide height') : (labels.showHeight || 'Show height');
    }
    sync();
    container.appendChild(bar);

    View3D.cleanup = detach;
    draw();
    report();
  }

  /* មេរៀនទី ៣: ស្វ៊ែរ — ខ្សែរយៈទទឹង/បណ្តោយ, ផ្ចិត O, កាំ R, អង្កត់ផ្ចិត, រង្វង់ធំ (អេក្វាទ័រ) */
  function mountSphere(container, hooks) {
    const labels = hooks.labels || {};
    const { canvas, ctx } = makeCanvas(container, labels.aria || 'sphere');
    canvas.tabIndex = 0;
    canvas.style.cursor = 'grab';
    const st = { rx: INIT.rx, ry: INIT.ry, vx: 0, vy: 0, showGrid: true, showRadius: true, showEquator: true };

    // ស្លាយឌើរកាំ R (1–5): K = R/5 ជាមាត្រដ្ឋានស្វ៊ែរ (កាំ R=5 ស្មើទំហំដើម)
    let K = 0.6;
    const sl = buildSliders(container, [{ key: 'R', min: 1, max: 5, value: 3 }], () => { draw(); report(); }, labels.sliders);
    function report() {
      if (!hooks.onUpdate) return;
      const R = sl.values().R, pi = Math.PI, num = (x) => fn2(x);
      hooks.onUpdate({
        R: String(R), S: `4π × ${R}² = ${4 * R * R}π ≈ ${num(4 * pi * R * R)}`,
        V: Number.isInteger(4 * R * R * R / 3) ? `(4/3)π × ${R}³ = ${4 * R * R * R / 3}π ≈ ${num(4 / 3 * pi * R * R * R)}` : `(4/3)π × ${R}³ = ${4 * R * R * R}π/3 ≈ ${num(4 / 3 * pi * R * R * R)}`
      }, { R, S: 4 * pi * R * R, V: 4 / 3 * pi * R * R * R });
    }

    const SEG = 72;                                           // ចំនួនចំណុចក្នុងរង្វង់នីមួយៗ
    const SIL = () => SCALE * CAM * K / Math.sqrt(CAM * CAM - K * K);       // កាំគែងស្វ៊ែរលើអេក្រង់ (perspective ពិត)
    const proj = (p) => { const f = CAM / (CAM - p[2]); return { x: W / 2 + p[0] * SCALE * f, y: H / 2 - p[1] * SCALE * f }; };
    const front = (p) => p[2] > K * K / CAM;                 // ចំណុចលើផ្ទៃបែរមករកភ្នែក
    const TAU = 2 * Math.PI, D = Math.PI / 180;

    // រង្វង់រយៈទទឹង (ចំហៀង y = sin φ) និងរង្វង់បណ្តោយ (មេរីឌៀន)
    const ring = (fn) => Array.from({ length: SEG + 1 }, (_, i) => fn(i / SEG * TAU));
    const latitudes = [-60, -30, 30, 60].map((deg) => ring((t) => [Math.cos(deg * D) * Math.cos(t), Math.sin(deg * D), Math.cos(deg * D) * Math.sin(t)]));
    const meridians = Array.from({ length: 6 }, (_, k) => ring((t) => [Math.cos(t) * Math.cos(k * 30 * D), Math.sin(t), Math.cos(t) * Math.sin(k * 30 * D)]));
    const equator = ring((t) => [Math.cos(t), 0, Math.sin(t)]);
    const Pn = (() => { const v = [0.7, 0.5, 0.5], l = Math.hypot(...v); return v.map((x) => x / l); })();   // ចំណុច P លើផ្ទៃ
    const Pm = Pn.map((x) => -x);                              // ចំណុចឆ្លុះ P' (ចុងម្ខាងនៃអង្កត់ផ្ចិត)

    function drawRing(pts, rot, color, width) {
      ctx.strokeStyle = color; ctx.lineWidth = width;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = rot[i], b = rot[i + 1], vis = front(a) && front(b);
        ctx.globalAlpha = vis ? 1 : 0.22;                     // ផ្នែកខាងក្រោយស្រាលជាង
        ctx.setLineDash(vis ? [] : [3, 3]);
        const pa = proj(a), pb = proj(b);
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.setLineDash([]);
    }
    const rotAll = (pts) => pts.map((p) => rotate([p[0] * K, p[1] * K, p[2] * K], st.rx, st.ry));

    function draw() {
      K = sl.values().R / 5;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';

      // ផ្ទៃស្វ៊ែរ (គែង)
      ctx.beginPath(); ctx.arc(W / 2, H / 2, SIL(), 0, TAU);
      ctx.fillStyle = 'rgba(124,58,237,0.08)'; ctx.fill();
      ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2.5; ctx.stroke();

      if (st.showGrid) {
        latitudes.forEach((r) => drawRing(r, rotAll(r), '#7c3aed', 1.3));
        meridians.forEach((r) => drawRing(r, rotAll(r), '#7c3aed', 1.3));
      }
      if (st.showEquator) drawRing(equator, rotAll(equator), '#059669', 3);

      if (st.showRadius) {
        const O = proj([0, 0, 0]);
        const P = rotate(Pn.map((x) => x * K), st.rx, st.ry), Q = rotate(Pm.map((x) => x * K), st.rx, st.ry);
        const pp = proj(P), pq = proj(Q);
        ctx.lineWidth = 2.5; ctx.strokeStyle = '#d97706';
        ctx.setLineDash([6, 4]); ctx.globalAlpha = front(Q) ? 1 : 0.6;               // ពាក់កណ្តាលអង្កត់ផ្ចិត OP'
        ctx.beginPath(); ctx.moveTo(O.x, O.y); ctx.lineTo(pq.x, pq.y); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = front(P) ? 1 : 0.6;                    // កាំ R = OP
        ctx.beginPath(); ctx.moveTo(O.x, O.y); ctx.lineTo(pp.x, pp.y); ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.fillStyle = '#d97706';
        [pp, pq].forEach((q) => { ctx.beginPath(); ctx.arc(q.x, q.y, 4, 0, TAU); ctx.fill(); });
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(O.x, O.y, 5, 0, TAU); ctx.fill();

        ctx.font = `italic 16px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const away = (q, k) => { const dx = q.x - O.x, dy = q.y - O.y, d = Math.hypot(dx, dy) || 1; return [q.x + dx / d * k, q.y + dy / d * k]; };
        ctx.fillStyle = '#dc2626'; ctx.fillText('O', O.x + 12, O.y - 12);
        ctx.fillStyle = '#92400e';
        ctx.fillText('P', ...away(pp, 15)); ctx.fillText("P'", ...away(pq, 17));
        // ស្លាក R នៅកណ្តាលកាំ OP (ដាក់ឆ្លាតទៅមួយចំហៀង)
        const mx = (O.x + pp.x) / 2, my = (O.y + pp.y) / 2, vx = pp.x - O.x, vy = pp.y - O.y, vl = Math.hypot(vx, vy) || 1;
        ctx.fillText('R', mx - vy / vl * 12, my + vx / vl * 12);
      }
    }

    const detach = attachRotation(canvas, st, draw);

    // --- ប៊ូតុង ---
    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const mk = (fn) => { const b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', fn); bar.appendChild(b); return b; };
    const bGrid = mk(() => { st.showGrid = !st.showGrid; sync(); draw(); });
    const bRadius = mk(() => { st.showRadius = !st.showRadius; sync(); draw(); });
    const bEq = mk(() => { st.showEquator = !st.showEquator; sync(); draw(); });
    const bReset = mk(() => { st.rx = INIT.rx; st.ry = INIT.ry; st.vx = st.vy = 0; st.showGrid = st.showRadius = st.showEquator = true; sl.reset(); sync(); draw(); report(); });
    bReset.textContent = labels.reset || 'Reset';
    function sync() {
      bGrid.textContent = st.showGrid ? (labels.hideGrid || 'Hide grid') : (labels.showGrid || 'Show grid');
      bRadius.textContent = st.showRadius ? (labels.hideRadius || 'Hide center and radius') : (labels.showRadius || 'Show center and radius');
      bEq.textContent = st.showEquator ? (labels.hideEquator || 'Hide great circle') : (labels.showEquator || 'Show great circle');
    }
    sync();
    container.appendChild(bar);

    View3D.cleanup = detach;
    draw();
    report();
  }

  /* មេរៀនដែលមានស្រាប់ ចុះឈ្មោះតាមរបៀបដូចមេរៀនថ្មីៗ */
  const I = (x) => String(x);
  View3D.register('cube-view', (c, h) => mountSolid(c, h, { cube: CUBE }, 'cube', {
    sliders: [{ key: 'a', min: 1, max: 6, value: 3 }],
    shape: (k, v) => scaleModel(CUBE, [v.a / 6, v.a / 6, v.a / 6]),           // ជ្រុង a ឯកតា ⇒ កន្លះជ្រុងគំរូ = a/6
    report: (k, v) => ({ values: { a: I(v.a), S: `6 × ${v.a}² = ${6 * v.a * v.a}`, V: `${v.a}³ = ${v.a * v.a * v.a}` }, raw: { a: v.a, S: 6 * v.a * v.a, V: v.a ** 3 } })
  }));
  View3D.register('pyramid-view', (c, h) => mountSolid(c, h, { square: PYR_SQUARE, triangle: PYR_TRIANGLE }, 'square', {
    sliders: [{ key: 'a', min: 1, max: 6, value: 4 }, { key: 'h', min: 1, max: 6, value: 4 }],
    sliderKeys: ['square'],                                                   // ស្លាយឌើរសម្រាប់បាតការ៉េប៉ុណ្ណោះ
    shape: (k, v) => (k === 'square' ? scaleModel(PYR_SQUARE, [v.a / 6, v.h / 6, v.a / 6]) : PYR_TRIANGLE),
    report: (k, v) => {
      if (k !== 'square') return { values: { a: '—', h: '—', s: '—', S: '—', V: '—' }, raw: { base: 'triangle' } };
      const s = Math.sqrt(v.h * v.h + v.a * v.a / 4), S = v.a * v.a + 2 * v.a * s, V = v.a * v.a * v.h / 3;
      return {
        values: { a: I(v.a), h: I(v.h), s: `√(${v.h}² + (${v.a}/2)²) = ${fn2(s)}`, S: `${v.a}² + 2 × ${v.a} × ${fn2(s)} = ${fn2(S)}`, V: `⅓ × ${v.a}² × ${v.h} = ${fn2(V)}` },
        raw: { base: 'square', a: v.a, h: v.h, s, S, V }
      };
    }
  }));
  View3D.register('sphere-view', (c, h) => mountSphere(c, h));

  /* helper រួម សម្រាប់ឯកសារមេរៀនក្នុង lessons/ */
  View3D.helpers = {
    W, H, SCALE, CAM, INIT, FONT, clamp, rotate, dot, sub, cross, build,
    makeCanvas, attachRotation, mountSolid, mountSphere, buildSliders, scaleModel, fn2, models: { CUBE, PYR_SQUARE, PYR_TRIANGLE }
  };

  global.View3D = View3D;
})(window);
