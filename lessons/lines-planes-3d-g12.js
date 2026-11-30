/* មេរៀនថ្នាក់ទី ១២ — បន្ទាត់ និងប្លង់ក្នុងលំហ 3D (lines-planes-3d-g12, Lesson #45)
   ៥ របៀបអន្តរកម្ម (Dropdown ១ ជួរ + ចលនា ▶ លេងចលនា / ⏸ ផ្អាក លើរបៀប ១–៤):
     ១) សមីការប្លង់ និងវ៉ិចទ័រណរម៉ាល់ (Plane Equation & Normal Vector)
     ២) បន្ទាត់ក្នុងលំហ (Parametric Line in 3D)
     ៣) ទីតាំងធៀបនៃប្លង់ពីរ (Relative Position of Two Planes)
     ៤) ចម្ងាយពីចំណុចទៅប្លង់ (Distance from Point to Plane)
     ៥) លំហាត់អនុវត្ត (Interactive 3D Quiz — 2-Stage Reveal)
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, View3D.helpers) */
(function () {
  'use strict';

  const { W, H, SCALE, CAM, FONT, clamp, rotate, makeCanvas, attachRotation, buildSliders } = View3D.helpers;
  const BLUE = '#2563eb', GREEN = '#059669', RED = '#dc2626', ORANGE = '#ea580c', PURP = '#7c3aed', SLATE = '#475569';
  const INIT3D = { rx: 0.42, ry: -0.62 };
  const K3 = 0.36; // មាត្រដ្ឋានពីឯកតាគណិតវិទ្យា [-3.5, 3.5] → លំហ View3D
  const D = Math.PI / 180;

  const clean0 = (v) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 100) / 100);
  const fm2 = (v) => { const r = clean0(v); return r === 0 ? '0' : String(r); };
  const sNum = (v) => { const r = clean0(v); return r < 0 ? '−' + fm2(-r) : fm2(r); };
  const texNum = (v) => { const r = clean0(v); return r === 0 ? '0' : String(r); };
  const mathHtml = (tex, display) => (window.renderMathTex ? window.renderMathTex(tex, display) : String(tex));
  const mv = (tex, plain) => ({ tex, plain });
  const pt3Plain = (p) => `(${sNum(p[0])}, ${sNum(p[1])}, ${sNum(p[2])})`;
  const pt3Tex = (p) => `(${texNum(p[0])},\\ ${texNum(p[1])},\\ ${texNum(p[2])})`;

  /* ---------- មុខងារគណិតវិទ្យា 3D សុទ្ធ (សម្រាប់តេស្ត) ---------- */
  const vec3Dot = (u, v) => clean0(u[0] * v[0] + u[1] * v[1] + u[2] * v[2]);
  const vec3Cross = (u, v) => [
    clean0(u[1] * v[2] - u[2] * v[1]),
    clean0(u[2] * v[0] - u[0] * v[2]),
    clean0(u[0] * v[1] - u[1] * v[0])
  ];
  const vec3Mag = (u) => Math.hypot(u[0], u[1], u[2]);
  const vec3Norm = (u) => { const m = vec3Mag(u); return m < 1e-9 ? [0, 0, 1] : [u[0] / m, u[1] / m, u[2] / m]; };
  const planeEval = (P, M) => clean0(P.a * M[0] + P.b * M[1] + P.c * M[2] + P.d);

  function pointPlaneDist(M, P) {
    const m = vec3Mag([P.a, P.b, P.c]);
    if (m < 1e-9) return 0;
    return Math.abs(planeEval(P, M)) / m;
  }

  const z0 = (v) => (Math.abs(v) < 1e-12 ? 0 : v);

  function footOnPlane(M, P) {
    const n2 = P.a * P.a + P.b * P.b + P.c * P.c;
    if (n2 < 1e-9) return [z0(M[0]), z0(M[1]), z0(M[2])];
    const t = planeEval(P, M) / n2;
    return [z0(M[0] - P.a * t), z0(M[1] - P.b * t), z0(M[2] - P.c * t)];
  }

  const lineAt = (A, u, t) => [clean0(A[0] + t * u[0]), clean0(A[1] + t * u[1]), clean0(A[2] + t * u[2])];

  function planeAngleDeg(P1, P2) {
    const n1 = [P1.a, P1.b, P1.c], n2 = [P2.a, P2.b, P2.c];
    const m1 = vec3Mag(n1), m2 = vec3Mag(n2);
    if (m1 < 1e-9 || m2 < 1e-9) return 0;
    return Math.acos(clamp(Math.abs(vec3Dot(n1, n2)) / (m1 * m2), 0, 1)) / D;
  }

  function planeRelation(P1, P2) {
    const n1 = [P1.a, P1.b, P1.c], n2 = [P2.a, P2.b, P2.c];
    const cr = vec3Cross(n1, n2);
    if (vec3Mag(cr) < 1e-6) {
      const m1 = P1.a * P1.a + P1.b * P1.b + P1.c * P1.c;
      if (m1 < 1e-9) return 'parallel';
      const k = vec3Dot(n2, n1) / m1;
      return Math.abs(P2.d - k * P1.d) < 1e-5 ? 'coincident' : 'parallel';
    }
    if (Math.abs(vec3Dot(n1, n2)) < 1e-6) return 'perpendicular';
    return 'intersecting';
  }

  function planeIntersectionLine(P1, P2) {
    const n1 = [P1.a, P1.b, P1.c], n2 = [P2.a, P2.b, P2.c];
    const dir = vec3Cross(n1, n2);
    const d2 = dir[0] * dir[0] + dir[1] * dir[1] + dir[2] * dir[2];
    if (d2 < 1e-9) return null;
    // ចំណុចជិតគល់បំផុតលើបន្ទាត់ប្រសព្វ: p = ((d2*n1 - d1*n2) × dir) / |dir|^2 ជាមួយ n·p = -d
    const n1d2 = [P2.d * n1[0] - P1.d * n2[0], P2.d * n1[1] - P1.d * n2[1], P2.d * n1[2] - P1.d * n2[2]];
    const c = vec3Cross(n1d2, dir);
    const pt = [z0(c[0] / d2), z0(c[1] / d2), z0(c[2] / d2)];
    return { pt, dir: vec3Norm(dir) };
  }

  function planeEqTex(P) {
    const parts = [];
    const addTerm = (coef, v) => {
      const c = clean0(coef);
      if (c === 0) return;
      const abs = Math.abs(c);
      const numStr = abs === 1 ? '' : texNum(abs);
      if (!parts.length) parts.push((c < 0 ? '-' : '') + numStr + v);
      else parts.push((c < 0 ? ' - ' : ' + ') + numStr + v);
    };
    addTerm(P.a, 'x'); addTerm(P.b, 'y'); addTerm(P.c, 'z');
    const d = clean0(P.d);
    if (d !== 0) {
      if (!parts.length) parts.push(texNum(d));
      else parts.push((d < 0 ? ' - ' : ' + ') + texNum(Math.abs(d)));
    }
    return (parts.length ? parts.join('') : '0') + ' = 0';
  }

  function planeEqPlain(P) {
    return planeEqTex(P).replace(/-/g, '−');
  }

  function paramTermTex(x0, a) {
    const v0 = clean0(x0), va = clean0(a);
    if (va === 0) return texNum(v0);
    const aStr = Math.abs(va) === 1 ? 't' : `${texNum(Math.abs(va))}t`;
    if (v0 === 0) return (va < 0 ? '-' : '') + aStr;
    return `${texNum(v0)} ${va < 0 ? '-' : '+'} ${aStr}`;
  }

  function distTex(M, P) {
    const num = Math.abs(planeEval(P, M));
    const n2 = clean0(P.a * P.a + P.b * P.b + P.c * P.c);
    if (n2 < 1e-9) return '0';
    const d = num / Math.sqrt(n2);
    const sr = Math.sqrt(n2), srInt = Math.round(sr);
    if (num === 0) return '0';
    if (Math.abs(sr - srInt) < 1e-6) {
      return `\\frac{${texNum(num)}}{${srInt}} = ${fm2(d)}`;
    }
    return `\\frac{${texNum(num)}}{\\sqrt{${texNum(n2)}}} \\approx ${fm2(d)}`;
  }

  /* ---------- helper គូរ 3D លើ Canvas ---------- */
  const toView = (p) => [p[0] * K3, p[2] * K3, p[1] * K3]; // z ឡើងលើ
  function proj3(p, st) {
    const r = rotate(toView(p), st.rx, st.ry);
    const f = CAM / Math.max(1.2, CAM - r[2]);
    return { x: W / 2 + r[0] * SCALE * f, y: H / 2 - r[1] * SCALE * f, z: r[2] };
  }

  function drawLabel(ctx, txt, x, y, color, size) {
    ctx.save();
    ctx.font = `700 ${size || 12.5}px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff';
    ctx.strokeText(txt, clamp(x, 14, W - 14), clamp(y, 12, H - 10));
    ctx.fillStyle = color || '#1f2937';
    ctx.fillText(txt, clamp(x, 14, W - 14), clamp(y, 12, H - 10));
    ctx.restore();
  }

  function drawSeg3D(ctx, st, p0, p1, color, width, dashed) {
    const a = proj3(p0, st), b = proj3(p1, st);
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = width || 2;
    ctx.lineCap = 'round';
    if (dashed) ctx.setLineDash(dashed);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.restore();
  }

  function drawArrow3D(ctx, st, p0, p1, color, width, label) {
    const a = proj3(p0, st), b = proj3(p1, st);
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    if (len < 2) return;
    const ux = dx / len, uy = dy / len, hl = Math.min(10, len * 0.4), hw = hl * 0.45;
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width || 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x - ux * hl * 0.7, b.y - uy * hl * 0.7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - ux * hl - uy * hw, b.y - uy * hl + ux * hw);
    ctx.lineTo(b.x - ux * hl + uy * hw, b.y - uy * hl - ux * hw);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    if (label) drawLabel(ctx, label, b.x + ux * 12, b.y + uy * 12, color, 13);
  }

  function drawDot3D(ctx, st, pt, color, r, label, dy) {
    const p = proj3(pt, st);
    ctx.save();
    ctx.fillStyle = color; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(p.x, p.y, r || 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    if (label) drawLabel(ctx, label, p.x + 12, p.y + (dy == null ? -11 : dy), color, 12.5);
  }

  function drawRightAngle3D(ctx, st, foot, d1, d2, color, sz) {
    const u = vec3Norm(d1), v = vec3Norm(d2), s = sz || 0.42;
    const p1 = [foot[0] + u[0] * s, foot[1] + u[1] * s, foot[2] + u[2] * s];
    const p2 = [p1[0] + v[0] * s, p1[1] + v[1] * s, p1[2] + v[2] * s];
    const p3 = [foot[0] + v[0] * s, foot[1] + v[1] * s, foot[2] + v[2] * s];
    const q1 = proj3(p1, st), q2 = proj3(p2, st), q3 = proj3(p3, st);
    ctx.save();
    ctx.strokeStyle = color || GREEN; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(q1.x, q1.y); ctx.lineTo(q2.x, q2.y); ctx.lineTo(q3.x, q3.y); ctx.stroke();
    ctx.restore();
  }

  function planeBasis(P) {
    const n = vec3Norm([P.a, P.b, P.c]);
    const ref = Math.abs(n[2]) < 0.85 ? [0, 0, 1] : [1, 0, 0];
    const e1 = vec3Norm(vec3Cross(n, ref));
    const e2 = vec3Cross(n, e1);
    const f0 = footOnPlane([0, 0, 0], P);
    // បើគល់ឆ្ងាយពេក កំណត់ចំណុចកណ្តាលឱ្យនៅក្នុងផ្ទាំង
    const m = vec3Mag(f0);
    const ctr = m > 3.2 ? [f0[0] * 3.2 / m, f0[1] * 3.2 / m, f0[2] * 3.2 / m] : f0;
    return { n, e1, e2, ctr };
  }

  function drawPlanePatch(ctx, st, P, fill, stroke, halfSize) {
    if (vec3Mag([P.a, P.b, P.c]) < 1e-6) return null;
    const { n, e1, e2, ctr } = planeBasis(P);
    const s = halfSize || 2.3;
    const pt = (u, v) => [ctr[0] + u * e1[0] + v * e2[0], ctr[1] + u * e1[1] + v * e2[1], ctr[2] + u * e1[2] + v * e2[2]];
    const corners = [pt(-s, -s), pt(s, -s), pt(s, s), pt(-s, s)].map((p) => proj3(p, st));
    ctx.save();
    ctx.beginPath();
    corners.forEach((c, i) => (i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y)));
    ctx.closePath();
    ctx.fillStyle = fill || 'rgba(37,99,235,0.16)';
    ctx.fill();
    ctx.strokeStyle = stroke || BLUE; ctx.lineWidth = 1.6;
    ctx.stroke();
    // ក្រឡាបន្ទាត់ស្រាលលើប្លង់ដើម្បីមើលឃើញជម្រៅ 3D
    ctx.strokeStyle = stroke || BLUE; ctx.globalAlpha = 0.25; ctx.lineWidth = 1;
    for (let k = -1; k <= 1; k++) {
      const off = k * s * 0.5;
      const a1 = proj3(pt(-s, off), st), b1 = proj3(pt(s, off), st);
      const a2 = proj3(pt(off, -s), st), b2 = proj3(pt(off, s), st);
      ctx.beginPath(); ctx.moveTo(a1.x, a1.y); ctx.lineTo(b1.x, b1.y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(a2.x, a2.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
    }
    ctx.restore();
    return { n, e1, e2, ctr };
  }

  function drawAxes(ctx, st) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
    // ខ្សែអវិជ្ជមានដាច់ៗ
    drawSeg3D(ctx, st, [-3, 0, 0], [0, 0, 0], '#cbd5e1', 1.2, [4, 4]);
    drawSeg3D(ctx, st, [0, -3, 0], [0, 0, 0], '#cbd5e1', 1.2, [4, 4]);
    drawSeg3D(ctx, st, [0, 0, -3], [0, 0, 0], '#cbd5e1', 1.2, [4, 4]);
    // អ័ក្សវិជ្ជមាន Ox, Oy, Oz
    drawArrow3D(ctx, st, [0, 0, 0], [3.2, 0, 0], '#64748b', 1.6, 'x');
    drawArrow3D(ctx, st, [0, 0, 0], [0, 3.2, 0], '#64748b', 1.6, 'y');
    drawArrow3D(ctx, st, [0, 0, 0], [0, 0, 3.2], '#64748b', 1.6, 'z');
    const O = proj3([0, 0, 0], st);
    ctx.fillStyle = SLATE;
    ctx.beginPath(); ctx.arc(O.x, O.y, 2.8, 0, Math.PI * 2); ctx.fill();
    drawLabel(ctx, 'O', O.x - 10, O.y + 11, SLATE, 11.5);
  }

  /* ---------- Dropdown & Mode Switcher & Animation ---------- */
  function makeDropdown(labels, onSelect, L) {
    const wrap = document.createElement('div');
    wrap.className = 'mode-select-wrap'; wrap.setAttribute('role', 'group');
    const prev = document.createElement('button');
    prev.type = 'button'; prev.className = 'mode-nav-btn mode-prev'; prev.textContent = '‹';
    prev.setAttribute('aria-label', L.prevMode || 'Previous mode');
    const sel = document.createElement('select');
    sel.className = 'mode-select';
    sel.setAttribute('aria-label', L.modeLabel || 'Select mode');
    labels.forEach((txt, i) => {
      const opt = document.createElement('option');
      opt.value = String(i); opt.textContent = txt;
      sel.appendChild(opt);
    });
    const next = document.createElement('button');
    next.type = 'button'; next.className = 'mode-nav-btn mode-next'; next.textContent = '›';
    next.setAttribute('aria-label', L.nextMode || 'Next mode');
    const go = (i) => {
      const idx = clamp(i, 0, labels.length - 1);
      if (sel.selectedIndex !== idx) { sel.selectedIndex = idx; sel.dispatchEvent(new Event('change')); }
    };
    sel.addEventListener('change', () => onSelect(sel.selectedIndex));
    prev.addEventListener('click', () => go(sel.selectedIndex - 1));
    next.addEventListener('click', () => go(sel.selectedIndex + 1));
    wrap.append(prev, sel, next);
    return {
      sw: wrap,
      set(i) { sel.selectedIndex = i; prev.disabled = i <= 0; next.disabled = i >= labels.length - 1; }
    };
  }

  function withModes3D(modes) {
    return function (container, hooks) {
      const L = hooks.labels || {};
      const names = L.modes || modes.map((m, i) => String(i + 1));
      let cur = -1, cleanup = null;
      const runCleanup = () => { const c = cleanup; cleanup = null; if (c) c(); };
      const stage = document.createElement('div');
      stage.className = 'mode-stage';
      const api = {
        show(prefix) {
          document.querySelectorAll('#text-pane .live [id^="v-"]').forEach((s) => {
            const tr = s.closest('tr');
            if (tr) tr.style.display = s.id.indexOf('v-' + prefix) === 0 ? '' : 'none';
          });
        },
        emit(prefix, values, raw) {
          if (!hooks.onUpdate) return;
          const v = {};
          Object.keys(values).forEach((k) => { v[prefix + k] = values[k]; });
          hooks.onUpdate(v, Object.assign({ mode: cur + 1 }, raw || {}));
        }
      };
      const S = makeDropdown(names, (i) => setMode(i), L);
      function setMode(i) {
        if (i === cur) return;
        cur = i; runCleanup(); stage.innerHTML = ''; S.set(i);
        api.show('m' + (i + 1) + '_');
        cleanup = modes[i](stage, api, L) || null;
      }
      View3D.cleanup = runCleanup;
      container.append(S.sw, stage);
      setMode(0);
    };
  }

  function resetBar(L, onReset, extraBtns) {
    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    (extraBtns || []).forEach((b) => bar.appendChild(b));
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn-reset'; b.textContent = L.reset || 'Reset';
    b.addEventListener('click', onReset);
    bar.appendChild(b);
    return bar;
  }

  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;

  /** ប៊ូតុង ▶ លេងចលនា / ⏸ ផ្អាក ជាមួយ rAF cleanup សុវត្ថិភាព */
  function makeAnim(L, onFrame, onStop, dur) {
    let playing = false, rafId = null, lastTs = 0, elapsed = 0;
    const DUR = dur || 5200;
    const sched = () => View3D.scheduler || { request: (fn) => requestAnimationFrame(fn), cancel: (id) => cancelAnimationFrame(id) };
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'btn-vec-play';
    const sync = () => {
      btn.setAttribute('aria-pressed', String(playing));
      btn.textContent = playing ? (L.animPause || '⏸ Pause') : (L.animPlay || '▶ Play animation');
    };
    function tick(ts) {
      if (!playing) return;
      const dt = lastTs ? Math.min(100, Math.max(0, ts - lastTs)) : 16;
      lastTs = ts;
      elapsed = (elapsed + dt) % DUR;
      onFrame(elapsed / DUR);
      rafId = sched().request(tick);
    }
    function start() {
      if (playing) return;
      playing = true; lastTs = 0; sync();
      onFrame(elapsed / DUR);
      rafId = sched().request(tick);
    }
    function pause() {
      if (rafId !== null) { sched().cancel(rafId); rafId = null; }
      playing = false; sync();
    }
    function stop(restore) {
      if (rafId !== null) { sched().cancel(rafId); rafId = null; }
      const was = playing || elapsed > 0;
      playing = false; elapsed = 0; lastTs = 0; sync();
      if (restore !== false && was && onStop) onStop();
    }
    btn.addEventListener('click', () => { if (playing) pause(); else start(); });
    sync();
    return { btn, isPlaying: () => playing, stop: () => stop(true), kill: () => stop(false) };
  }

  /* =====================================================================
     Mode 1 — សមីការប្លង់ និងវ៉ិចទ័រណរម៉ាល់ (Plane Equation & Normal Vector)
     ===================================================================== */
  function mountPlane(stage, api, L) {
    const { canvas, ctx } = makeCanvas(stage, L.aria || '3d-plane');
    canvas.tabIndex = 0; canvas.style.cursor = 'grab';
    const st = { rx: INIT3D.rx, ry: INIT3D.ry, vx: 0, vy: 0 };
    let P = { a: 1, b: 1, c: 2, d: -2 };
    let baseA = P.a, baseRy = st.ry;

    function draw() {
      drawAxes(ctx, st);
      const info = drawPlanePatch(ctx, st, P, 'rgba(37,99,235,0.16)', BLUE, 2.3);
      if (info) {
        const nTip = [info.ctr[0] + info.n[0] * 1.9, info.ctr[1] + info.n[1] * 1.9, info.ctr[2] + info.n[2] * 1.9];
        drawRightAngle3D(ctx, st, info.ctr, info.n, info.e1, GREEN, 0.42);
        drawDot3D(ctx, st, info.ctr, BLUE, 3.5);
        drawArrow3D(ctx, st, info.ctr, nTip, RED, 3, 'n');
      }
    }

    function report() {
      const n = [P.a, P.b, P.c], mag = vec3Mag(n), dO = pointPlaneDist([0, 0, 0], P);
      api.emit('m1_', {
        eq: mv(`(P):\\ ${planeEqTex(P)}`, `(P): ${planeEqPlain(P)}`),
        n: mv(`\\vec{n} = ${pt3Tex(n)}`, `n = ${pt3Plain(n)}`),
        nmag: mv(`\\|\\vec{n}\\| = \\sqrt{${texNum(P.a * P.a + P.b * P.b + P.c * P.c)}} \\approx ${fm2(mag)}`, `||n|| ≈ ${fm2(mag)}`),
        distO: mv(`d(O, (P)) = ${distTex([0, 0, 0], P)}`, `d(O, (P)) ≈ ${fm2(dO)}`)
      }, { a: P.a, b: P.b, c: P.c, d: P.d, mag });
    }

    const sl = buildSliders(stage, [
      { key: 'a', min: -3, max: 3, step: 1, value: 1, label: 'a' },
      { key: 'b', min: -3, max: 3, step: 1, value: 1, label: 'b' },
      { key: 'c', min: -3, max: 3, step: 1, value: 2, label: 'c' },
      { key: 'd', min: -4, max: 4, step: 1, value: -2, label: 'd' }
    ], (v) => {
      anim.stop();
      if (v.a === 0 && v.b === 0 && v.c === 0) { v.c = 1; sl.set('c', 1); }
      P = { a: v.a, b: v.b, c: v.c, d: v.d };
      baseA = P.a;
      draw(); report();
    }, L.sliders1);

    const anim = makeAnim(L, (t) => {
      st.ry = baseRy + t * Math.PI * 2;
      P.a = clean0(baseA + Math.sin(t * Math.PI * 2) * 1.5);
      if (P.a === 0 && P.b === 0 && P.c === 0) P.c = 1;
      draw(); report();
    }, () => {
      P.a = Math.round(baseA);
      sl.set('a', P.a);
      baseRy = st.ry;
      draw(); report();
    }, 6400);

    canvas.addEventListener('pointerdown', () => { anim.stop(); baseRy = st.ry; });
    const detach = attachRotation(canvas, st, draw);
    stage.appendChild(resetBar(L, () => {
      anim.stop();
      st.rx = INIT3D.rx; st.ry = INIT3D.ry; st.vx = st.vy = 0; baseRy = INIT3D.ry;
      sl.reset(); P = { a: 1, b: 1, c: 2, d: -2 }; baseA = 1;
      draw(); report();
    }, [anim.btn]));
    draw(); report();
    return () => { anim.kill(); detach(); };
  }

  /* =====================================================================
     Mode 2 — បន្ទាត់ក្នុងលំហ (Parametric Line in 3D)
     ===================================================================== */
  function mountLine(stage, api, L) {
    const { canvas, ctx } = makeCanvas(stage, L.aria || '3d-line');
    canvas.tabIndex = 0; canvas.style.cursor = 'grab';
    const st = { rx: INIT3D.rx, ry: INIT3D.ry, vx: 0, vy: 0 };
    let A = [1, -1, 1], u = [1, 1, 1], tVal = 1;

    function draw() {
      drawAxes(ctx, st);
      const pLo = lineAt(A, u, -3), pHi = lineAt(A, u, 3);
      drawSeg3D(ctx, st, pLo, pHi, BLUE, 2.4);
      const M = lineAt(A, u, tVal);
      drawArrow3D(ctx, st, A, lineAt(A, u, 1), GREEN, 2.8, 'u');
      drawDot3D(ctx, st, A, ORANGE, 4.5, 'A');
      drawDot3D(ctx, st, M, RED, 5.5, `M(t)`);
    }

    function report() {
      const M = lineAt(A, u, tVal);
      const eqTex = `\\begin{cases} x = ${paramTermTex(A[0], u[0])} \\\\ y = ${paramTermTex(A[1], u[1])} \\\\ z = ${paramTermTex(A[2], u[2])} \\end{cases}`;
      api.emit('m2_', {
        A: mv(`A${pt3Tex(A)}`, `A${pt3Plain(A)}`),
        u: mv(`\\vec{u} = ${pt3Tex(u)}`, `u = ${pt3Plain(u)}`),
        eq: mv(eqTex, `x=${paramTermTex(A[0], u[0])}, y=${paramTermTex(A[1], u[1])}, z=${paramTermTex(A[2], u[2])}`),
        t: mv(`t = ${texNum(tVal)}`, `t = ${sNum(tVal)}`),
        M: mv(`M(${texNum(tVal)}) = ${pt3Tex(M)}`, `M = ${pt3Plain(M)}`)
      }, { t: tVal, Mx: M[0], My: M[1], Mz: M[2] });
    }

    const sl = buildSliders(stage, [
      { key: 't', min: -3, max: 3, step: 0.5, value: 1, label: 't' },
      { key: 'x0', min: -2, max: 2, step: 1, value: 1, label: 'x₀' },
      { key: 'y0', min: -2, max: 2, step: 1, value: -1, label: 'y₀' },
      { key: 'z0', min: -2, max: 2, step: 1, value: 1, label: 'z₀' },
      { key: 'ux', min: -2, max: 2, step: 1, value: 1, label: 'a (uₓ)' },
      { key: 'uy', min: -2, max: 2, step: 1, value: 1, label: 'b (uᵧ)' },
      { key: 'uz', min: -2, max: 2, step: 1, value: 1, label: 'c (u_z)' }
    ], (v) => {
      anim.stop();
      if (v.ux === 0 && v.uy === 0 && v.uz === 0) { v.ux = 1; sl.set('ux', 1); }
      tVal = v.t; A = [v.x0, v.y0, v.z0]; u = [v.ux, v.uy, v.uz];
      draw(); report();
    }, L.sliders2);

    const anim = makeAnim(L, (p) => {
      const wave = p < 0.5 ? ease(p * 2) : ease((1 - p) * 2);
      tVal = clean0(lerp(-3, 3, wave));
      sl.set('t', tVal);
      draw(); report();
    }, () => {
      tVal = Math.round(tVal * 2) / 2;
      sl.set('t', tVal);
      draw(); report();
    }, 5200);

    canvas.addEventListener('pointerdown', () => anim.stop());
    const detach = attachRotation(canvas, st, draw);
    stage.appendChild(resetBar(L, () => {
      anim.stop();
      st.rx = INIT3D.rx; st.ry = INIT3D.ry; st.vx = st.vy = 0;
      sl.reset(); A = [1, -1, 1]; u = [1, 1, 1]; tVal = 1;
      draw(); report();
    }, [anim.btn]));
    draw(); report();
    return () => { anim.kill(); detach(); };
  }

  /* =====================================================================
     Mode 3 — ទីតាំងធៀបនៃប្លង់ពីរ (Relative Position of Two Planes)
     ===================================================================== */
  function mountTwoPlanes(stage, api, L) {
    const { canvas, ctx } = makeCanvas(stage, L.aria || '3d-two-planes');
    canvas.tabIndex = 0; canvas.style.cursor = 'grab';
    const st = { rx: INIT3D.rx, ry: INIT3D.ry, vx: 0, vy: 0 };
    const PRESETS = {
      inter: { P1: { a: 1, b: 0, c: 2, d: 0 }, P2: { a: 0, b: 1, c: 1, d: 0 } },
      para: { P1: { a: 1, b: 1, c: 2, d: -2 }, P2: { a: 1, b: 1, c: 2, d: 2 } },
      perp: { P1: { a: 1, b: 0, c: 0, d: 0 }, P2: { a: 0, b: 0, c: 1, d: 0 } }
    };
    let preset = 'inter';
    let P1 = Object.assign({}, PRESETS.inter.P1), P2 = Object.assign({}, PRESETS.inter.P2);
    let baseRy = st.ry;

    const pBtns = [
      ['inter', L.relInter || 'Intersecting'],
      ['para', L.relPara || 'Parallel'],
      ['perp', L.relPerp || 'Perpendicular']
    ].map(([id, txt]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'lp-rel-btn'; b.dataset.rel = id; b.textContent = txt;
      return b;
    });

    function draw() {
      drawAxes(ctx, st);
      const info1 = drawPlanePatch(ctx, st, P1, 'rgba(37,99,235,0.16)', BLUE, 2.2);
      const info2 = drawPlanePatch(ctx, st, P2, 'rgba(5,150,105,0.16)', GREEN, 2.2);
      if (info1) {
        drawArrow3D(ctx, st, info1.ctr, [info1.ctr[0] + info1.n[0] * 1.4, info1.ctr[1] + info1.n[1] * 1.4, info1.ctr[2] + info1.n[2] * 1.4], BLUE, 2.4, 'n₁');
      }
      if (info2) {
        drawArrow3D(ctx, st, info2.ctr, [info2.ctr[0] + info2.n[0] * 1.4, info2.ctr[1] + info2.n[1] * 1.4, info2.ctr[2] + info2.n[2] * 1.4], GREEN, 2.4, 'n₂');
      }
      const line = planeIntersectionLine(P1, P2);
      if (line) {
        const pA = lineAt(line.pt, line.dir, -2.8), pB = lineAt(line.pt, line.dir, 2.8);
        drawSeg3D(ctx, st, pA, pB, ORANGE, 3.2);
        const mid = proj3(lineAt(line.pt, line.dir, 2.1), st);
        drawLabel(ctx, 'd', mid.x + 10, mid.y - 10, ORANGE, 13);
      }
    }

    function report() {
      const rel = planeRelation(P1, P2), ang = planeAngleDeg(P1, P2);
      const dotVal = vec3Dot([P1.a, P1.b, P1.c], [P2.a, P2.b, P2.c]);
      const relMap = {
        parallel: L.stPara || 'Parallel (n₁ ∥ n₂)',
        coincident: L.stCoinc || 'Coincident',
        perpendicular: L.stPerp || 'Perpendicular (n₁ · n₂ = 0)',
        intersecting: L.stInter || 'Intersecting along line d'
      };
      pBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rel === preset)));
      api.emit('m3_', {
        p1: mv(`(P_1):\\ ${planeEqTex(P1)}`, `(P₁): ${planeEqPlain(P1)}`),
        p2: mv(`(P_2):\\ ${planeEqTex(P2)}`, `(P₂): ${planeEqPlain(P2)}`),
        dot: mv(`\\vec{n}_1 \\cdot \\vec{n}_2 = ${texNum(dotVal)}`, `n₁·n₂ = ${sNum(dotVal)}`),
        ang: mv(`\\theta = ${fm2(ang)}^{\\circ}`, `${fm2(ang)}°`),
        rel: relMap[rel]
      }, { rel, ang, dot: dotVal });
    }

    const sl = buildSliders(stage, [
      { key: 'a2', min: -2, max: 2, step: 1, value: P2.a, label: 'a₂' },
      { key: 'b2', min: -2, max: 2, step: 1, value: P2.b, label: 'b₂' },
      { key: 'c2', min: -2, max: 2, step: 1, value: P2.c, label: 'c₂' },
      { key: 'd2', min: -3, max: 3, step: 1, value: P2.d, label: 'd₂' }
    ], (v) => {
      anim.stop();
      if (v.a2 === 0 && v.b2 === 0 && v.c2 === 0) { v.c2 = 1; sl.set('c2', 1); }
      P2 = { a: v.a2, b: v.b2, c: v.c2, d: v.d2 };
      preset = '';
      draw(); report();
    }, L.sliders3);

    function applyPreset(id) {
      anim.stop();
      preset = id;
      P1 = Object.assign({}, PRESETS[id].P1);
      P2 = Object.assign({}, PRESETS[id].P2);
      sl.set('a2', P2.a); sl.set('b2', P2.b); sl.set('c2', P2.c); sl.set('d2', P2.d);
      draw(); report();
    }
    pBtns.forEach((b) => b.addEventListener('click', () => applyPreset(b.dataset.rel)));

    const anim = makeAnim(L, (t) => {
      st.ry = baseRy + t * Math.PI * 2;
      draw();
    }, () => { baseRy = st.ry; draw(); }, 7000);

    canvas.addEventListener('pointerdown', () => { anim.stop(); baseRy = st.ry; });
    const detach = attachRotation(canvas, st, draw);
    stage.appendChild(resetBar(L, () => {
      st.rx = INIT3D.rx; st.ry = INIT3D.ry; st.vx = st.vy = 0; baseRy = INIT3D.ry;
      applyPreset('inter');
    }, [anim.btn, ...pBtns]));
    draw(); report();
    return () => { anim.kill(); detach(); };
  }

  /* =====================================================================
     Mode 4 — ចម្ងាយពីចំណុចទៅប្លង់ (Distance from Point to Plane)
     ===================================================================== */
  function mountDist(stage, api, L) {
    const { canvas, ctx } = makeCanvas(stage, L.aria || '3d-point-plane-dist');
    canvas.tabIndex = 0; canvas.style.cursor = 'grab';
    const st = { rx: INIT3D.rx, ry: INIT3D.ry, vx: 0, vy: 0 };
    let M = [2, 1, 3], baseM = [2, 1, 3];
    let P = { a: 1, b: 2, c: 2, d: -2 };

    function draw() {
      drawAxes(ctx, st);
      const info = drawPlanePatch(ctx, st, P, 'rgba(37,99,235,0.16)', BLUE, 2.3);
      const Hpt = footOnPlane(M, P);
      drawSeg3D(ctx, st, M, Hpt, RED, 2.4, [5, 4]);
      if (info && pointPlaneDist(M, P) > 0.2) {
        const dirMH = [M[0] - Hpt[0], M[1] - Hpt[1], M[2] - Hpt[2]];
        drawRightAngle3D(ctx, st, Hpt, dirMH, info.e1, GREEN, 0.38);
      }
      drawDot3D(ctx, st, Hpt, GREEN, 4.5, 'H', 14);
      drawDot3D(ctx, st, M, RED, 5.5, 'M');
    }

    function report() {
      const Hpt = footOnPlane(M, P), d = pointPlaneDist(M, P);
      api.emit('m4_', {
        M: mv(`M${pt3Tex(M)}`, `M${pt3Plain(M)}`),
        P: mv(`(P):\\ ${planeEqTex(P)}`, `(P): ${planeEqPlain(P)}`),
        H: mv(`H${pt3Tex(Hpt)}`, `H${pt3Plain(Hpt)}`),
        d: mv(`d(M, (P)) = ${distTex(M, P)}`, `d = ${fm2(d)}`)
      }, { Mx: M[0], My: M[1], Mz: M[2], d });
    }

    const sl = buildSliders(stage, [
      { key: 'x0', min: -3, max: 3, step: 1, value: 2, label: 'x₀' },
      { key: 'y0', min: -3, max: 3, step: 1, value: 1, label: 'y₀' },
      { key: 'z0', min: -3, max: 3, step: 1, value: 3, label: 'z₀' },
      { key: 'd', min: -4, max: 4, step: 1, value: -2, label: 'd' }
    ], (v) => {
      anim.stop();
      M = [v.x0, v.y0, v.z0]; baseM = M.slice();
      P = { a: 1, b: 2, c: 2, d: v.d };
      draw(); report();
    }, L.sliders4);

    const anim = makeAnim(L, (t) => {
      const Hpt = footOnPlane(baseM, P);
      const frac = t < 0.5 ? ease(t * 2) : ease((1 - t) * 2);
      M = [
        clean0(lerp(baseM[0], Hpt[0], frac)),
        clean0(lerp(baseM[1], Hpt[1], frac)),
        clean0(lerp(baseM[2], Hpt[2], frac))
      ];
      draw(); report();
    }, () => {
      M = baseM.slice();
      draw(); report();
    }, 4400);

    canvas.addEventListener('pointerdown', () => anim.stop());
    const detach = attachRotation(canvas, st, draw);
    stage.appendChild(resetBar(L, () => {
      anim.stop();
      st.rx = INIT3D.rx; st.ry = INIT3D.ry; st.vx = st.vy = 0;
      sl.reset(); M = [2, 1, 3]; baseM = [2, 1, 3]; P = { a: 1, b: 2, c: 2, d: -2 };
      draw(); report();
    }, [anim.btn]));
    draw(); report();
    return () => { anim.kill(); detach(); };
  }

  /* =====================================================================
     Mode 5 — លំហាត់អនុវត្ត (Interactive 3D Quiz — 2-Stage Reveal)
     ===================================================================== */
  const QUIZ_BANK = [
    { kind: 'normal', P: { a: 2, b: -1, c: 3, d: -4 } },
    { kind: 'normal', P: { a: 1, b: 0, c: -2, d: 5 } },
    { kind: 'normal', P: { a: -3, b: 2, c: 1, d: 0 } },
    { kind: 'rel', P1: { a: 1, b: 2, c: -1, d: 1 }, P2: { a: 2, b: 4, c: -2, d: -5 } }, // parallel
    { kind: 'rel', P1: { a: 2, b: -1, c: 1, d: 0 }, P2: { a: 1, b: 3, c: 1, d: -2 } }, // perpendicular (2-3+1=0)
    { kind: 'rel', P1: { a: 1, b: 1, c: 0, d: -1 }, P2: { a: 1, b: -1, c: 2, d: 0 } }, // perpendicular (1-1+0=0)
    { kind: 'dist', M: [2, 1, 3], P: { a: 1, b: 2, c: 2, d: -2 } }, // |2+2+6-2|/3 = 8/3
    { kind: 'dist', M: [1, 2, 1], P: { a: 2, b: 1, c: -2, d: 4 } }, // |2+2-2+4|/3 = 6/3 = 2
    { kind: 'dist', M: [3, 0, -1], P: { a: 0, b: 3, c: 4, d: -6 } }, // |0+0-4-6|/5 = 10/5 = 2
    { kind: 'dist', M: [1, -1, 2], P: { a: 1, b: 2, c: 2, d: 3 } }  // |1-2+4+3|/3 = 6/3 = 2
  ];

  function mountQuiz3D(stage, api, L) {
    const { canvas, ctx } = makeCanvas(stage, L.aria || '3d-quiz');
    canvas.tabIndex = 0; canvas.style.cursor = 'grab';
    const st = { rx: INIT3D.rx, ry: INIT3D.ry, vx: 0, vy: 0 };
    let filter = 'rand', idx = 0, revealStage = 0;

    function draw() {
      const prob = QUIZ_BANK[idx];
      drawAxes(ctx, st);
      if (prob.kind === 'normal') {
        const info = drawPlanePatch(ctx, st, prob.P, 'rgba(37,99,235,0.16)', BLUE, 2.2);
        if (info && revealStage === 2) {
          const tip = [info.ctr[0] + info.n[0] * 1.8, info.ctr[1] + info.n[1] * 1.8, info.ctr[2] + info.n[2] * 1.8];
          drawArrow3D(ctx, st, info.ctr, tip, RED, 3, 'n');
        }
      } else if (prob.kind === 'rel') {
        drawPlanePatch(ctx, st, prob.P1, 'rgba(37,99,235,0.16)', BLUE, 2.1);
        drawPlanePatch(ctx, st, prob.P2, 'rgba(5,150,105,0.16)', GREEN, 2.1);
        const ln = planeIntersectionLine(prob.P1, prob.P2);
        if (ln && revealStage === 2) drawSeg3D(ctx, st, lineAt(ln.pt, ln.dir, -2.6), lineAt(ln.pt, ln.dir, 2.6), ORANGE, 3);
      } else {
        drawPlanePatch(ctx, st, prob.P, 'rgba(37,99,235,0.16)', BLUE, 2.2);
        drawDot3D(ctx, st, prob.M, RED, 5.5, 'M');
        if (revealStage === 2) {
          const Hpt = footOnPlane(prob.M, prob.P);
          drawSeg3D(ctx, st, prob.M, Hpt, RED, 2.4, [5, 4]);
          drawDot3D(ctx, st, Hpt, GREEN, 4.5, 'H', 14);
        }
      }
    }

    const bar = document.createElement('div'); bar.className = 'fig-controls ci-bar lp3q-bar';
    const fBtns = [
      ['rand', L.qRand || 'Random'],
      ['normal', L.qNorm || 'Normal n'],
      ['rel', L.qRel || 'Two Planes'],
      ['dist', L.qDist || 'Distance']
    ].map(([k, txt]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'lp3q-type-btn'; b.dataset.kind = k; b.textContent = txt;
      b.addEventListener('click', () => { filter = k; pickNew(true); });
      bar.appendChild(b); return b;
    });
    const bNew = document.createElement('button'); bNew.type = 'button'; bNew.className = 'lp3q-new ci-primary'; bNew.textContent = L.qNew || 'New Problem';
    const bHint = document.createElement('button'); bHint.type = 'button'; bHint.className = 'lp3q-hint-btn'; bHint.textContent = L.qHint || '1. Show Hint';
    const bRev = document.createElement('button'); bRev.type = 'button'; bRev.className = 'lp3q-reveal-btn ci-reveal'; bRev.textContent = L.qReveal || '2. Reveal Answer';
    const bRes = document.createElement('button'); bRes.type = 'button'; bRes.className = 'btn-reset'; bRes.textContent = L.reset || 'Reset';
    bar.append(bNew, bHint, bRev, bRes);

    const card = document.createElement('div'); card.className = 'tq-card lp3q-card';
    const head = document.createElement('div'); head.className = 'tq-head';
    const promptEl = document.createElement('div'); promptEl.className = 'tq-angle lp3q-prompt';
    const badgeEl = document.createElement('span'); badgeEl.className = 'tq-stage-badge';
    head.append(promptEl, badgeEl);
    const hintEl = document.createElement('div'); hintEl.className = 'tq-hint lp3q-hint'; hintEl.hidden = true;
    const ansBox = document.createElement('div'); ansBox.className = 'tq-cell lp3q-ans';
    const ansFn = document.createElement('div'); ansFn.className = 'tq-fn';
    const ansVal = document.createElement('div'); ansVal.className = 'tq-val lp3q-val';
    ansBox.append(ansFn, ansVal);
    card.append(head, hintEl, ansBox);

    function pickNew(forceFirst) {
      const pool = QUIZ_BANK.map((p, i) => ({ p, i })).filter(({ p }) => filter === 'rand' || p.kind === filter);
      const others = pool.filter(({ i }) => i !== idx);
      const chosen = forceFirst && pool.length ? pool[0] : (others.length ? others[Math.floor(Math.random() * others.length)] : pool[0]);
      idx = chosen.i; revealStage = 0; update();
    }
    bNew.addEventListener('click', () => pickNew(false));
    bHint.addEventListener('click', () => { revealStage = Math.max(revealStage, 1); update(); });
    bRev.addEventListener('click', () => { revealStage = 2; update(); });
    bRes.addEventListener('click', () => {
      st.rx = INIT3D.rx; st.ry = INIT3D.ry; st.vx = st.vy = 0;
      filter = 'rand'; idx = 0; revealStage = 0; update();
    });

    function update() {
      const prob = QUIZ_BANK[idx];
      fBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === filter)));
      bHint.setAttribute('aria-pressed', String(revealStage >= 1));
      bRev.setAttribute('aria-pressed', String(revealStage >= 2));

      let typeLbl, qTex, hTex, aTex, aPlain;
      if (prob.kind === 'normal') {
        const n = [prob.P.a, prob.P.b, prob.P.c];
        typeLbl = L.qFindNorm || 'Find normal vector';
        qTex = `(P):\\ ${planeEqTex(prob.P)}`;
        hTex = `ax + by + cz + d = 0 \\Rightarrow \\vec{n} = (a,\\ b,\\ c)`;
        aTex = `\\vec{n} = ${pt3Tex(n)}`;
        aPlain = `n = ${pt3Plain(n)}`;
      } else if (prob.kind === 'rel') {
        const rel = planeRelation(prob.P1, prob.P2);
        const n1 = [prob.P1.a, prob.P1.b, prob.P1.c], n2 = [prob.P2.a, prob.P2.b, prob.P2.c];
        typeLbl = L.qFindRel || 'Relative position';
        qTex = `(P_1): ${planeEqTex(prob.P1)},\\ (P_2): ${planeEqTex(prob.P2)}`;
        hTex = `\\vec{n}_1 = ${pt3Tex(n1)},\\ \\vec{n}_2 = ${pt3Tex(n2)},\\ \\vec{n}_1 \\cdot \\vec{n}_2 = ${texNum(vec3Dot(n1, n2))}`;
        aTex = rel === 'parallel' ? '(P_1) \\parallel (P_2)' : rel === 'perpendicular' ? '(P_1) \\perp (P_2)' : '(P_1) \\cap (P_2) = d';
        aPlain = rel === 'parallel' ? (L.stPara || 'Parallel') : rel === 'perpendicular' ? (L.stPerp || 'Perpendicular') : (L.stInter || 'Intersecting');
      } else {
        typeLbl = L.qFindDist || 'Find d(M, (P))';
        qTex = `M${pt3Tex(prob.M)},\\ (P): ${planeEqTex(prob.P)}`;
        hTex = `d(M, (P)) = \\frac{|ax_0 + by_0 + cz_0 + d|}{\\sqrt{a^2 + b^2 + c^2}}`;
        aTex = `d(M, (P)) = ${distTex(prob.M, prob.P)}`;
        aPlain = `d = ${fm2(pointPlaneDist(prob.M, prob.P))}`;
      }

      promptEl.innerHTML = `${typeLbl}: ${mathHtml(qTex)}`;
      badgeEl.className = 'tq-stage-badge' + (revealStage === 2 ? ' done' : '');
      badgeEl.textContent = revealStage === 0 ? (L.qHidden || 'Answer hidden') : revealStage === 1 ? (L.qHintTitle || 'Hint shown') : (L.qShown || 'Solution revealed');
      hintEl.hidden = revealStage < 1;
      if (revealStage >= 1) hintEl.innerHTML = `<strong>${L.qFormula || 'Formula'}:</strong> ${mathHtml(hTex)}`;
      ansBox.classList.toggle('revealed', revealStage === 2);
      ansFn.textContent = L.qAnswerLbl || 'Answer';
      if (revealStage < 2) { ansVal.textContent = '?'; ansVal.dataset.plain = '?'; }
      else { ansVal.innerHTML = mathHtml(aTex); ansVal.dataset.plain = aPlain; }

      draw();
      api.emit('m5_', {
        type: typeLbl,
        given: revealStage >= 1 ? mv(qTex, typeLbl) : '?',
        ans: revealStage === 2 ? mv(aTex, aPlain) : '?'
      }, { kind: prob.kind, idx, stage: revealStage });
    }

    const detach = attachRotation(canvas, st, draw);
    stage.append(bar, card);
    update();
    return () => detach();
  }

  const ID = 'lines-planes-3d-g12';
  View3D.register(ID, withModes3D([mountPlane, mountLine, mountTwoPlanes, mountDist, mountQuiz3D]));
  window.LinesPlanes3DG12 = {
    vec3Dot, vec3Cross, vec3Mag, planeEval, pointPlaneDist, footOnPlane,
    lineAt, planeRelation, planeAngleDeg, planeIntersectionLine, QUIZ_BANK
  };

  /* ---------- តារាងតម្លៃផ្ទាល់ (KM/EN) ---------- */
  const SPEC = [
    ['m1_eq', 'សមីការប្លង់ $(P)$', 'Plane equation $(P)$'],
    ['m1_n', 'វ៉ិចទ័រណរម៉ាល់ $\\vec{n}$', 'Normal vector $\\vec{n}$'],
    ['m1_nmag', 'ណម $\\|\\vec{n}\\|$', 'Magnitude $\\|\\vec{n}\\|$'],
    ['m1_distO', 'ចម្ងាយពីគល់ $d(O, (P))$', 'Distance from origin $d(O, (P))$'],
    ['m2_A', 'ចំណុចដើម $A$', 'Point $A$'],
    ['m2_u', 'វ៉ិចទ័រប្រាប់ទិស $\\vec{u}$', 'Direction vector $\\vec{u}$'],
    ['m2_eq', 'សមីការប៉ារ៉ាម៉ែត្រ', 'Parametric equations'],
    ['m2_t', 'ប៉ារ៉ាម៉ែត្រ $t$', 'Parameter $t$'],
    ['m2_M', 'ចំណុច $M(t) = A + t\\vec{u}$', 'Point $M(t) = A + t\\vec{u}$'],
    ['m3_p1', 'ប្លង់ទី ១ $(P_1)$', 'Plane 1 $(P_1)$'],
    ['m3_p2', 'ប្លង់ទី ២ $(P_2)$', 'Plane 2 $(P_2)$'],
    ['m3_dot', 'ផលគុណស្កាលែ $\\vec{n}_1 \\cdot \\vec{n}_2$', 'Dot product $\\vec{n}_1 \\cdot \\vec{n}_2$'],
    ['m3_ang', 'មុំរវាងប្លង់ទាំងពីរ $\\theta$', 'Dihedral angle $\\theta$'],
    ['m3_rel', 'ទីតាំងធៀប', 'Relative position'],
    ['m4_M', 'ចំណុច $M(x_0, y_0, z_0)$', 'Point $M(x_0, y_0, z_0)$'],
    ['m4_P', 'ប្លង់ $(P)$', 'Plane $(P)$'],
    ['m4_H', 'ចំណោលកែង $H \\in (P)$', 'Perpendicular foot $H \\in (P)$'],
    ['m4_d', 'ចម្ងាយ $d(M, (P))$', 'Distance $d(M, (P))$'],
    ['m5_type', 'ប្រភេទលំហាត់', 'Problem type'],
    ['m5_given', 'បម្រាប់', 'Given'],
    ['m5_ans', 'ចម្លើយ', 'Answer']
  ];
  const rowsOf = (lang) => SPEC.map(([key, km, en]) => ({ key, label: lang === 'km' ? km : en }));

  /* ---------- ភាសាខ្មែរ ---------- */
  GeoLab.extendI18n('km', {
    fig3dLesson: {
      [ID]: {
        aria: 'បន្ទាត់ និងប្លង់ក្នុងលំហ 3D (អូសបង្វិលបាន)',
        modes: [
          '១. សមីការប្លង់ និងវ៉ិចទ័រណរម៉ាល់',
          '២. បន្ទាត់ក្នុងលំហ (ប៉ារ៉ាម៉ែត្រ)',
          '៣. ទីតាំងធៀបនៃប្លង់ពីរ',
          '៤. ចម្ងាយពីចំណុចទៅប្លង់',
          '៥. លំហាត់អនុវត្ត 3D (Quiz)'
        ],
        modeLabel: 'ជ្រើសរបៀបរៀន', prevMode: 'របៀបមុន', nextMode: 'របៀបបន្ទាប់',
        animPlay: '▶ លេងចលនា', animPause: '⏸ ផ្អាក',
        relInter: 'កាត់គ្នា', relPara: 'ស្របគ្នា', relPerp: 'កែងគ្នា',
        stPara: 'ស្របគ្នា (n₁ ∥ n₂)', stCoinc: 'ត្រួតស៊ីគ្នា', stPerp: 'កែងគ្នា (n₁ · n₂ = 0)', stInter: 'កាត់គ្នាតាមបន្ទាត់ d',
        qRand: 'ចៃដន្យ', qNorm: 'ណរម៉ាល់ n', qRel: 'ប្លង់ពីរ', qDist: 'ចម្ងាយ',
        qNew: 'បង្កើតលំហាត់ថ្មី', qHint: '១. មើលតម្រុយ', qReveal: '២. បង្ហាញចម្លើយ',
        qHidden: 'លាក់ចម្លើយ', qHintTitle: 'បង្ហាញតម្រុយ', qShown: 'បង្ហាញចម្លើយ',
        qFormula: 'រូបមន្ត', qAnswerLbl: 'ចម្លើយ',
        qFindNorm: 'រកវ៉ិចទ័រណរម៉ាល់', qFindRel: 'កំណត់ទីតាំងធៀប', qFindDist: 'គណនាចម្ងាយ'
      }
    },
    quiz: {
      [ID]: {
        q: 'គេឱ្យចំណុច $M(1, 2, 1)$ និងប្លង់ $(P): 2x + y - 2z + 4 = 0$។ តើចម្ងាយ $d(M, (P))$ ស្មើប៉ុន្មាន?',
        options: ['$2$', '$3$', '$6$'],
        answer: 0,
        explain: '$d(M, (P)) = \\frac{|2(1) + 1(2) - 2(1) + 4|}{\\sqrt{2^2 + 1^2 + (-2)^2}} = \\frac{6}{3} = 2$។'
      }
    }
  });

  GeoLab.registerLesson({
    id: ID, section: '3d', category: 'prism', grade: { from: 12, to: 12 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ២ អូសស្លាយឌើរ $t = 2$ ដើម្បីមើលចំណុច $M(2) = A + 2\\vec{u}$ ផ្លាស់ទីតាមបន្ទាត់' }, test: (r) => r.mode === 2 && r.t === 2 },
      { text: { km: 'ក្នុងរបៀប ៣ ចុច «កែងគ្នា» ដើម្បីផ្ទៀងផ្ទាត់ $\\vec{n}_1 \\cdot \\vec{n}_2 = 0$ និង $\\theta = 90^{\\circ}$' }, test: (r) => r.mode === 3 && r.rel === 'perpendicular' },
      { text: { km: 'ក្នុងរបៀប ៤ កែទីតាំង $M$ ឬ $d$ ដើម្បីឱ្យចំណុច $M$ ស្ថិតនៅលើប្លង់ $(P)$ ($d(M, (P)) = 0$)' }, test: (r) => r.mode === 4 && r.d < 1e-6 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការអូស',
        hint: 'អូសលើរូប 3D ដើម្បីបង្វិលមុំមើល អូសស្លាយឌើរ ឬចុច ▶ លេងចលនា ដើម្បីសង្កេតបន្ទាត់ និងប្លង់ក្នុងលំហ',
        rows: rowsOf('km')
      }
    },
    text: {
      km: {
        title: 'បន្ទាត់ និងប្លង់ក្នុងលំហ 3D (ថ្នាក់ទី ១២)',
        intro: 'ក្នុងលំហប្រព័ន្ធកូអរដោនេ $Oxyz$ ប្លង់មួយកំណត់ដោយសមីការ $ax + by + cz + d = 0$ និងវ៉ិចទ័រណរម៉ាល់ $\\vec{n} = (a, b, c)$ ចំណែកបន្ទាត់មួយកំណត់ដោយចំណុច $A$ និងវ៉ិចទ័រប្រាប់ទិស $\\vec{u}$។ មេរៀន 3D នេះអនុញ្ញាតឱ្យបង្វិលមើលផ្ទាល់គ្រប់ជ្រុងជ្រោយ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១ (សមីការប្លង់)៖ កែ $a, b, c, d$ ហើយអូសបង្វិលរូប 3D ដើម្បីមើលវ៉ិចទ័រណរម៉ាល់ $\\vec{n} = (a, b, c)$ កែងនឹងប្លង់ $(P)$ ជានិច្ច។',
          'របៀប ២ (បន្ទាត់ក្នុងលំហ)៖ អូសស្លាយឌើរ $t \\in [-3, 3]$ ឬចុច «▶ លេងចលនា» ដើម្បីមើលចំណុច $M(t) = A + t\\vec{u}$ រំកិលគូសបន្ទាត់។',
          'របៀប ៣ (ប្លង់ពីរ)៖ ជ្រើស «កាត់គ្នា», «ស្របគ្នា» ឬ «កែងគ្នា» ដើម្បីមើលបន្ទាត់ប្រសព្វ $d$ មុំ $\\theta$ និងផលគុណស្កាលែ $\\vec{n}_1 \\cdot \\vec{n}_2$។',
          'របៀប ៤ (ចម្ងាយ)៖ កែ $M(x_0, y_0, z_0)$ និង $d$ ដើម្បីមើលចំណោលកែង $H$ និងរូបមន្ត $d(M, (P)) = \\frac{|ax_0+by_0+cz_0+d|}{\\sqrt{a^2+b^2+c^2}}$។',
          'របៀប ៥ (លំហាត់ 3D)៖ ដោះស្រាយលំហាត់ចៃដន្យដោយខ្លួនឯង រួចបើកតម្រុយ និងចម្លើយ KaTeX តាម ២ ដំណាក់កាល។'
        ],
        property: 'លក្ខណៈសំខាន់៖ ប្លង់ពីរ $(P_1)$ និង $(P_2)$ ស្របគ្នាលុះត្រាតែ $\\vec{n}_1 \\parallel \\vec{n}_2$ ហើយកែងគ្នាលុះត្រាតែ $\\vec{n}_1 \\cdot \\vec{n}_2 = 0$។',
        facts: [
          ['សមីការប្លង់ $(P)$', '$ax + by + cz + d = 0$ · $\\vec{n} = (a, b, c)$'],
          ['បន្ទាត់ប៉ារ៉ាម៉ែត្រ', '$M(t) = A + t\\vec{u}$ ($t \\in \\mathbb{R}$)'],
          ['ប្លង់ពីរកែងគ្នា', '$(P_1) \\perp (P_2) \\Leftrightarrow \\vec{n}_1 \\cdot \\vec{n}_2 = 0$'],
          ['ចម្ងាយពីចំណុចទៅប្លង់', '$d(M, (P)) = \\frac{|ax_0 + by_0 + cz_0 + d|}{\\sqrt{a^2 + b^2 + c^2}}$']
        ],
        summary: [
          'វ៉ិចទ័រណរម៉ាល់ $\\vec{n} = (a, b, c)$ កែងនឹងគ្រប់វ៉ិចទ័រក្នុងប្លង់ $(P): ax + by + cz + d = 0$។',
          'បន្ទាត់ឆ្លងកាត់ $A(x_0, y_0, z_0)$ មានវ៉ិចទ័រប្រាប់ទិស $\\vec{u} = (a, b, c)$ មានសមីការ $x = x_0 + at,\\ y = y_0 + bt,\\ z = z_0 + ct$។',
          'មុំរវាងប្លង់ពីរគណនាតាម $\\cos\\theta = \\frac{|\\vec{n}_1 \\cdot \\vec{n}_2|}{\\|\\vec{n}_1\\|\\|\\vec{n}_2\\|}$ ($0^{\\circ} \\le \\theta \\le 90^{\\circ}$)។',
          'ចម្ងាយខ្លីបំផុតពីចំណុច $M$ ទៅប្លង់ $(P)$ គឺប្រវែងអង្កត់កែង $MH = \\frac{|ax_0 + by_0 + cz_0 + d|}{\\sqrt{a^2 + b^2 + c^2}}$។'
        ],
        realLife: 'ធរណីមាត្រលំហ 3D ប្រើប្រាស់យ៉ាងទូលំទូលាយក្នុងការគណនាផ្លូវហោះហើរយន្តហោះ ការរចនាស្ថាបត្យកម្ម CAD ក្រាហ្វិកហ្គេម 3D (Ray-Plane Intersection) និងការកំណត់ទីតាំងផ្កាយរណប GPS។'
      }
    }
  });

  /* ---------- English (EN) — 0 Khmer characters ---------- */
  GeoLab.extendI18n('en', {
    fig3dLesson: {
      [ID]: {
        aria: 'Lines and planes in 3D space (drag to orbit)',
        modes: [
          '1. Plane Equation & Normal Vector',
          '2. Parametric Line in 3D',
          '3. Relative Position of Two Planes',
          '4. Distance from Point to Plane',
          '5. Interactive 3D Quiz'
        ],
        modeLabel: 'Select mode', prevMode: 'Previous mode', nextMode: 'Next mode',
        animPlay: '▶ Play animation', animPause: '⏸ Pause',
        relInter: 'Intersecting', relPara: 'Parallel', relPerp: 'Perpendicular',
        stPara: 'Parallel (n₁ ∥ n₂)', stCoinc: 'Coincident', stPerp: 'Perpendicular (n₁ · n₂ = 0)', stInter: 'Intersecting along line d',
        qRand: 'Random', qNorm: 'Normal n', qRel: 'Two Planes', qDist: 'Distance',
        qNew: 'New Problem', qHint: '1. Show Hint', qReveal: '2. Reveal Answer',
        qHidden: 'Answer hidden', qHintTitle: 'Hint shown', qShown: 'Solution revealed',
        qFormula: 'Formula', qAnswerLbl: 'Answer',
        qFindNorm: 'Find normal vector', qFindRel: 'Find relative position', qFindDist: 'Find distance'
      }
    },
    quiz: {
      [ID]: {
        q: 'Given point $M(1, 2, 1)$ and plane $(P): 2x + y - 2z + 4 = 0$, what is the distance $d(M, (P))$?',
        options: ['$2$', '$3$', '$6$'],
        answer: 0,
        explain: '$d(M, (P)) = \\frac{|2(1) + 1(2) - 2(1) + 4|}{\\sqrt{2^2 + 1^2 + (-2)^2}} = \\frac{6}{3} = 2$.'
      }
    }
  });

  GeoLab.extendLesson('en', ID, {
    challenges: [
      'In Mode 2 set parameter $t = 2$ to watch $M(2) = A + 2\\vec{u}$ move along the 3D line',
      'In Mode 3 choose “Perpendicular” to verify $\\vec{n}_1 \\cdot \\vec{n}_2 = 0$ and $\\theta = 90^{\\circ}$',
      'In Mode 4 adjust $M$ or $d$ so that $M$ lies directly on plane $(P)$ ($d(M, (P)) = 0$)'
    ],
    live: {
      heading: 'Values change as you explore',
      hint: 'Drag the 3D canvas to orbit, adjust the sliders, or press ▶ Play animation to explore lines and planes in space',
      rows: rowsOf('en')
    },
    text: {
      title: 'Lines & Planes in 3D (Grade 12)',
      intro: 'In 3D coordinate space $Oxyz$, a plane is defined by $ax + by + cz + d = 0$ with normal vector $\\vec{n} = (a, b, c)$, while a line is defined by a point $A$ and direction vector $\\vec{u}$. Drag the canvas to orbit the 3D scene from any angle.',
      stepsTitle: 'How to observe',
      steps: [
        'Mode 1 (Plane Equation): adjust $a, b, c, d$ and orbit the 3D view to see normal vector $\\vec{n} = (a, b, c)$ stay perpendicular to plane $(P)$.',
        'Mode 2 (Parametric Line): slide $t \\in [-3, 3]$ or press “▶ Play animation” to watch $M(t) = A + t\\vec{u}$ trace the line in 3D.',
        'Mode 3 (Two Planes): switch between Intersecting, Parallel, and Perpendicular to inspect the intersection line $d$, dihedral angle $\\theta$, and $\\vec{n}_1 \\cdot \\vec{n}_2$.',
        'Mode 4 (Point-to-Plane Distance): adjust $M(x_0, y_0, z_0)$ and $d$ to see perpendicular foot $H$ and $d(M, (P)) = \\frac{|ax_0+by_0+cz_0+d|}{\\sqrt{a^2+b^2+c^2}}$.',
        'Mode 5 (3D Quiz): solve random integer 3D problems and reveal the formula hint and exact KaTeX solution in two stages.'
      ],
      property: 'Key property: two planes $(P_1)$ and $(P_2)$ are parallel iff $\\vec{n}_1 \\parallel \\vec{n}_2$, and perpendicular iff $\\vec{n}_1 \\cdot \\vec{n}_2 = 0$.',
      facts: [
        ['Plane equation $(P)$', '$ax + by + cz + d = 0$ · $\\vec{n} = (a, b, c)$'],
        ['Parametric line', '$M(t) = A + t\\vec{u}$ ($t \\in \\mathbb{R}$)'],
        ['Perpendicular planes', '$(P_1) \\perp (P_2) \\Leftrightarrow \\vec{n}_1 \\cdot \\vec{n}_2 = 0$'],
        ['Point-to-plane distance', '$d(M, (P)) = \\frac{|ax_0 + by_0 + cz_0 + d|}{\\sqrt{a^2 + b^2 + c^2}}$']
      ],
      summary: [
        'The normal vector $\\vec{n} = (a, b, c)$ is perpendicular to every vector lying in $(P): ax + by + cz + d = 0$.',
        'A line through $A(x_0, y_0, z_0)$ with direction $\\vec{u} = (a, b, c)$ has parametric form $x = x_0 + at,\\ y = y_0 + bt,\\ z = z_0 + ct$.',
        'The angle between two planes satisfies $\\cos\\theta = \\frac{|\\vec{n}_1 \\cdot \\vec{n}_2|}{\\|\\vec{n}_1\\|\\|\\vec{n}_2\\|}$ ($0^{\\circ} \\le \\theta \\le 90^{\\circ}$).',
        'The shortest distance from $M$ to $(P)$ is the perpendicular segment $MH = \\frac{|ax_0 + by_0 + cz_0 + d|}{\\sqrt{a^2 + b^2 + c^2}}$.'
      ],
      realLife: '3D lines and planes are foundational in aviation flight paths, architectural CAD modeling, 3D game rendering (ray-plane intersection), and GPS satellite trilateration.'
    }
  });
})();
