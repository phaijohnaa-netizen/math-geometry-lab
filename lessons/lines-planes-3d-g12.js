/* មេរៀនថ្នាក់ទី ១២ — បន្ទាត់ និងប្លង់ក្នុងលំហ 3D (lines-planes-3d-g12, Lesson #45)
   ៨ របៀបអន្តរកម្ម (Dropdown ១ ជួរ + ចលនា ▶ លេងចលនា / ⏸ ផ្អាក លើរបៀប ១–៧):
     ១) សមីការប្លង់ និងវ៉ិចទ័រណរម៉ាល់ (Plane Equation & Normal Vector)
     ២) បន្ទាត់ក្នុងលំហ (Parametric Line in 3D)
     ៣) ទីតាំងធៀបនៃប្លង់ពីរ (Relative Position of Two Planes)
     ៤) ចម្ងាយពីចំណុចទៅប្លង់ (Distance from Point to Plane)
     ៥) ចម្ងាយរវាងប្លង់ស្របពីរ (Distance Between Two Parallel Planes)
     ៦) ចម្ងាយរវាងបន្ទាត់ពីរក្នុងលំហ (Distance Between Two Lines — Parallel & Skew)
     ៧) ស្វ៊ែរ និងប្លង់ (Sphere & Plane Intersection)
     ៨) លំហាត់អនុវត្ត 3D (Interactive 3D Quiz — 2-Stage Reveal)
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, View3D.helpers) */
(function () {
  'use strict';

  const { W, H, SCALE, CAM, FONT, clamp, rotate, makeCanvas, attachRotation, buildSliders } = View3D.helpers;
  const BLUE = '#2563eb', GREEN = '#059669', RED = '#dc2626', ORANGE = '#ea580c', PURP = '#7c3aed', SLATE = '#475569';
  const INIT3D = { rx: 0.42, ry: -0.62 };
  const K3 = 0.36; // មាត្រដ្ឋានពីឯកតាគណិតវិទ្យា [-3.5, 3.5] → លំហ View3D
  const D = Math.PI / 180;

  const clean0 = (v) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 100) / 100);
  const z0 = (v) => (Math.abs(v) < 1e-12 ? 0 : v);
  const fm2 = (v) => { const r = clean0(v); return r === 0 ? '0' : String(r); };
  const sNum = (v) => { const r = clean0(v); return r < 0 ? '−' + fm2(-r) : fm2(r); };
  const texNum = (v) => { const r = clean0(v); return r === 0 ? '0' : String(r); };
  const mathHtml = (tex, display) => (window.renderMathTex ? window.renderMathTex(tex, display) : String(tex));
  const mv = (tex, plain) => ({ tex, plain });
  const pt3Plain = (p) => `(${sNum(p[0])}, ${sNum(p[1])}, ${sNum(p[2])})`;
  const pt3Tex = (p) => `(${texNum(p[0])},\\ ${texNum(p[1])},\\ ${texNum(p[2])})`;

  /* ---------- មុខងារគណិតវិទ្យា 3D សុទ្ធ (សម្រាប់តេស្ត) ---------- */
  const vec3Sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vec3Dot = (u, v) => clean0(u[0] * v[0] + u[1] * v[1] + u[2] * v[2]);
  const vec3DotRaw = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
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
    return Math.abs(P.a * M[0] + P.b * M[1] + P.c * M[2] + P.d) / m;
  }

  function footOnPlane(M, P) {
    const n2 = P.a * P.a + P.b * P.b + P.c * P.c;
    if (n2 < 1e-9) return [z0(M[0]), z0(M[1]), z0(M[2])];
    const t = (P.a * M[0] + P.b * M[1] + P.c * M[2] + P.d) / n2;
    return [z0(M[0] - P.a * t), z0(M[1] - P.b * t), z0(M[2] - P.c * t)];
  }

  const lineAt = (A, u, t) => [z0(A[0] + t * u[0]), z0(A[1] + t * u[1]), z0(A[2] + t * u[2])];

  function planeAngleDeg(P1, P2) {
    const n1 = [P1.a, P1.b, P1.c], n2 = [P2.a, P2.b, P2.c];
    const m1 = vec3Mag(n1), m2 = vec3Mag(n2);
    if (m1 < 1e-9 || m2 < 1e-9) return 0;
    return Math.acos(clamp(Math.abs(vec3DotRaw(n1, n2)) / (m1 * m2), 0, 1)) / D;
  }

  function planeRelation(P1, P2) {
    const n1 = [P1.a, P1.b, P1.c], n2 = [P2.a, P2.b, P2.c];
    const cr = vec3Cross(n1, n2);
    if (vec3Mag(cr) < 1e-6) {
      const m1 = P1.a * P1.a + P1.b * P1.b + P1.c * P1.c;
      if (m1 < 1e-9) return 'parallel';
      const k = vec3DotRaw(n2, n1) / m1;
      return Math.abs(P2.d - k * P1.d) < 1e-5 ? 'coincident' : 'parallel';
    }
    if (Math.abs(vec3DotRaw(n1, n2)) < 1e-6) return 'perpendicular';
    return 'intersecting';
  }

  function planeIntersectionLine(P1, P2) {
    const n1 = [P1.a, P1.b, P1.c], n2 = [P2.a, P2.b, P2.c];
    const dir = vec3Cross(n1, n2);
    const d2 = dir[0] * dir[0] + dir[1] * dir[1] + dir[2] * dir[2];
    if (d2 < 1e-9) return null;
    const n1d2 = [P2.d * n1[0] - P1.d * n2[0], P2.d * n1[1] - P1.d * n2[1], P2.d * n1[2] - P1.d * n2[2]];
    const c = vec3Cross(n1d2, dir);
    const pt = [z0(c[0] / d2), z0(c[1] / d2), z0(c[2] / d2)];
    return { pt, dir: vec3Norm(dir) };
  }

  /** ចម្ងាយរវាងប្លង់ស្របពីរ (P1) // (P2) */
  function parallelPlaneDist(P1, P2) {
    const n1 = [P1.a, P1.b, P1.c], n2 = [P2.a, P2.b, P2.c];
    const m1 = vec3Mag(n1), m1sq = m1 * m1;
    if (m1 < 1e-9) return 0;
    const k = vec3DotRaw(n2, n1) / m1sq;
    if (Math.abs(k) < 1e-9) return 0;
    return Math.abs(P1.d - P2.d / k) / m1;
  }

  /** ចម្ងាយ និងចំណោលកែងរួម H1H2 រវាងបន្ទាត់ពីរក្នុងលំហ (ស្រប ឬ ខ្វែង) */
  function lineLineDist(A1, u1, A2, u2) {
    const w0 = vec3Sub(A1, A2);
    const a = vec3DotRaw(u1, u1), b = vec3DotRaw(u1, u2), c = vec3DotRaw(u2, u2);
    const d = vec3DotRaw(u1, w0), e = vec3DotRaw(u2, w0);
    const denom = a * c - b * b;
    if (Math.abs(denom) < 1e-8) {
      const H1 = [z0(A1[0]), z0(A1[1]), z0(A1[2])];
      const t2 = c > 1e-9 ? vec3DotRaw(u2, w0) / c : 0;
      const H2 = lineAt(A2, u2, t2);
      const dist = vec3Mag(vec3Sub(H1, H2));
      return { kind: 'parallel', dist, H1, H2 };
    }
    const t1 = (b * e - c * d) / denom;
    const t2 = (a * e - b * d) / denom;
    const H1 = lineAt(A1, u1, t1), H2 = lineAt(A2, u2, t2);
    const dist = vec3Mag(vec3Sub(H1, H2));
    return { kind: dist < 1e-6 ? 'intersecting' : 'skew', dist, H1, H2 };
  }

  /** ទំនាក់ទំនងរវាងស្វ៊ែរ (S)(I, R) និងប្លង់ (P) */
  function spherePlaneRelation(I, R, P) {
    const dist = pointPlaneDist(I, P);
    const H = footOnPlane(I, P);
    if (Math.abs(dist - R) < 1e-4) return { dist, H, status: 'tangent', r: 0, gap: 0 };
    if (dist < R) return { dist, H, status: 'intersecting', r: Math.sqrt(Math.max(0, R * R - dist * dist)), gap: 0 };
    return { dist, H, status: 'disjoint', r: 0, gap: dist - R };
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
  const planeEqPlain = (P) => planeEqTex(P).replace(/-/g, '−');

  function paramTermTex(x0, a) {
    const v0 = clean0(x0), va = clean0(a);
    if (va === 0) return texNum(v0);
    const aStr = Math.abs(va) === 1 ? 't' : `${texNum(Math.abs(va))}t`;
    if (v0 === 0) return (va < 0 ? '-' : '') + aStr;
    return `${texNum(v0)} ${va < 0 ? '-' : '+'} ${aStr}`;
  }

  function fracRootTex(num, n2) {
    const nu = clean0(num), sq = clean0(n2);
    if (sq < 1e-9 || nu === 0) return '0';
    const sr = Math.sqrt(sq), srInt = Math.round(sr), d = nu / sr;
    if (Math.abs(sr - srInt) < 1e-6) return `\\frac{${texNum(nu)}}{${srInt}} = ${fm2(d)}`;
    return `\\frac{${texNum(nu)}}{\\sqrt{${texNum(sq)}}} \\approx ${fm2(d)}`;
  }
  const distTex = (M, P) => fracRootTex(Math.abs(planeEval(P, M)), P.a * P.a + P.b * P.b + P.c * P.c);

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
    ctx.strokeStyle = color; ctx.lineWidth = width || 2; ctx.lineCap = 'round';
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
    const u = vec3Norm(d1), v = vec3Norm(d2), s = sz || 0.4;
    const p1 = [foot[0] + u[0] * s, foot[1] + u[1] * s, foot[2] + u[2] * s];
    const p2 = [p1[0] + v[0] * s, p1[1] + v[1] * s, p1[2] + v[2] * s];
    const p3 = [foot[0] + v[0] * s, foot[1] + v[1] * s, foot[2] + v[2] * s];
    const q1 = proj3(p1, st), q2 = proj3(p2, st), q3 = proj3(p3, st);
    ctx.save();
    ctx.strokeStyle = color || GREEN; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(q1.x, q1.y); ctx.lineTo(q2.x, q2.y); ctx.lineTo(q3.x, q3.y); ctx.stroke();
    ctx.restore();
  }

  function drawCircle3D(ctx, st, ctr, r, e1, e2, stroke, fill, width) {
    if (r < 0.04) return;
    const N = 48;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2, ca = Math.cos(a) * r, sa = Math.sin(a) * r;
      const p = proj3([ctr[0] + ca * e1[0] + sa * e2[0], ctr[1] + ca * e1[1] + sa * e2[1], ctr[2] + ca * e1[2] + sa * e2[2]], st);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.strokeStyle = stroke || GREEN; ctx.lineWidth = width || 2.4; ctx.stroke();
    ctx.restore();
  }

  function drawSphere3D(ctx, st, ctr, R) {
    const cP = proj3(ctr, st);
    const rv = R * K3;
    const f = CAM / Math.max(1.2, CAM - cP.z);
    const radPx = rv * SCALE * f;
    ctx.save();
    ctx.beginPath(); ctx.arc(cP.x, cP.y, radPx, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(124,58,237,0.09)'; ctx.fill();
    ctx.strokeStyle = PURP; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    // ខ្សែអេក្វាទ័រ និងមេរីឌៀនស្រាលៗ
    drawCircle3D(ctx, st, ctr, R, [1, 0, 0], [0, 1, 0], 'rgba(124,58,237,0.32)', null, 1.1);
    drawCircle3D(ctx, st, ctr, R, [1, 0, 0], [0, 0, 1], 'rgba(124,58,237,0.22)', null, 1.0);
    drawCircle3D(ctx, st, ctr, R, [0, 1, 0], [0, 0, 1], 'rgba(124,58,237,0.22)', null, 1.0);
  }

  function planeBasis(P) {
    const n = vec3Norm([P.a, P.b, P.c]);
    const ref = Math.abs(n[2]) < 0.85 ? [0, 0, 1] : [1, 0, 0];
    const e1 = vec3Norm(vec3Cross(n, ref));
    const e2 = vec3Cross(n, e1);
    const f0 = footOnPlane([0, 0, 0], P);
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
    ctx.fillStyle = fill || 'rgba(37,99,235,0.16)'; ctx.fill();
    ctx.strokeStyle = stroke || BLUE; ctx.lineWidth = 1.6; ctx.stroke();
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
    drawSeg3D(ctx, st, [-3, 0, 0], [0, 0, 0], '#cbd5e1', 1.2, [4, 4]);
    drawSeg3D(ctx, st, [0, -3, 0], [0, 0, 0], '#cbd5e1', 1.2, [4, 4]);
    drawSeg3D(ctx, st, [0, 0, -3], [0, 0, 0], '#cbd5e1', 1.2, [4, 4]);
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
      P.a = Math.round(baseA); sl.set('a', P.a); baseRy = st.ry; draw(); report();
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
      drawSeg3D(ctx, st, lineAt(A, u, -3), lineAt(A, u, 3), BLUE, 2.4);
      const M = lineAt(A, u, tVal);
      drawArrow3D(ctx, st, A, lineAt(A, u, 1), GREEN, 2.8, 'u');
      drawDot3D(ctx, st, A, ORANGE, 4.5, 'A');
      drawDot3D(ctx, st, M, RED, 5.5, 'M(t)');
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
      sl.set('t', tVal); draw(); report();
    }, () => { tVal = Math.round(tVal * 2) / 2; sl.set('t', tVal); draw(); report(); }, 5200);

    canvas.addEventListener('pointerdown', () => anim.stop());
    const detach = attachRotation(canvas, st, draw);
    stage.appendChild(resetBar(L, () => {
      anim.stop(); st.rx = INIT3D.rx; st.ry = INIT3D.ry; st.vx = st.vy = 0;
      sl.reset(); A = [1, -1, 1]; u = [1, 1, 1]; tVal = 1; draw(); report();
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
    let preset = 'inter', P1 = Object.assign({}, PRESETS.inter.P1), P2 = Object.assign({}, PRESETS.inter.P2);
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
      if (info1) drawArrow3D(ctx, st, info1.ctr, [info1.ctr[0] + info1.n[0] * 1.4, info1.ctr[1] + info1.n[1] * 1.4, info1.ctr[2] + info1.n[2] * 1.4], BLUE, 2.4, 'n₁');
      if (info2) drawArrow3D(ctx, st, info2.ctr, [info2.ctr[0] + info2.n[0] * 1.4, info2.ctr[1] + info2.n[1] * 1.4, info2.ctr[2] + info2.n[2] * 1.4], GREEN, 2.4, 'n₂');
      const ln = planeIntersectionLine(P1, P2);
      if (ln) {
        drawSeg3D(ctx, st, lineAt(ln.pt, ln.dir, -2.8), lineAt(ln.pt, ln.dir, 2.8), ORANGE, 3.2);
        const mid = proj3(lineAt(ln.pt, ln.dir, 2.1), st);
        drawLabel(ctx, 'd', mid.x + 10, mid.y - 10, ORANGE, 13);
      }
    }

    function report() {
      const rel = planeRelation(P1, P2), ang = planeAngleDeg(P1, P2);
      const dotVal = vec3Dot([P1.a, P1.b, P1.c], [P2.a, P2.b, P2.c]);
      const relMap = {
        parallel: L.stPara || 'Parallel (n₁ ∥ n₂)', coincident: L.stCoinc || 'Coincident',
        perpendicular: L.stPerp || 'Perpendicular (n₁ · n₂ = 0)', intersecting: L.stInter || 'Intersecting along line d'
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
      P2 = { a: v.a2, b: v.b2, c: v.c2, d: v.d2 }; preset = ''; draw(); report();
    }, L.sliders3);

    function applyPreset(id) {
      anim.stop(); preset = id;
      P1 = Object.assign({}, PRESETS[id].P1); P2 = Object.assign({}, PRESETS[id].P2);
      sl.set('a2', P2.a); sl.set('b2', P2.b); sl.set('c2', P2.c); sl.set('d2', P2.d);
      draw(); report();
    }
    pBtns.forEach((b) => b.addEventListener('click', () => applyPreset(b.dataset.rel)));

    const anim = makeAnim(L, (t) => { st.ry = baseRy + t * Math.PI * 2; draw(); }, () => { baseRy = st.ry; draw(); }, 7000);
    canvas.addEventListener('pointerdown', () => { anim.stop(); baseRy = st.ry; });
    const detach = attachRotation(canvas, st, draw);
    stage.appendChild(resetBar(L, () => {
      st.rx = INIT3D.rx; st.ry = INIT3D.ry; st.vx = st.vy = 0; baseRy = INIT3D.ry; applyPreset('inter');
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
    let M = [2, 1, 3], baseM = [2, 1, 3], P = { a: 1, b: 2, c: 2, d: -2 };

    function draw() {
      drawAxes(ctx, st);
      const info = drawPlanePatch(ctx, st, P, 'rgba(37,99,235,0.16)', BLUE, 2.3);
      const Hpt = footOnPlane(M, P);
      drawSeg3D(ctx, st, M, Hpt, RED, 2.4, [5, 4]);
      if (info && pointPlaneDist(M, P) > 0.2) drawRightAngle3D(ctx, st, Hpt, vec3Sub(M, Hpt), info.e1, GREEN, 0.38);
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
      anim.stop(); M = [v.x0, v.y0, v.z0]; baseM = M.slice(); P = { a: 1, b: 2, c: 2, d: v.d }; draw(); report();
    }, L.sliders4);

    const anim = makeAnim(L, (t) => {
      const Hpt = footOnPlane(baseM, P), frac = t < 0.5 ? ease(t * 2) : ease((1 - t) * 2);
      M = [clean0(lerp(baseM[0], Hpt[0], frac)), clean0(lerp(baseM[1], Hpt[1], frac)), clean0(lerp(baseM[2], Hpt[2], frac))];
      draw(); report();
    }, () => { M = baseM.slice(); draw(); report(); }, 4400);

    canvas.addEventListener('pointerdown', () => anim.stop());
    const detach = attachRotation(canvas, st, draw);
    stage.appendChild(resetBar(L, () => {
      anim.stop(); st.rx = INIT3D.rx; st.ry = INIT3D.ry; st.vx = st.vy = 0;
      sl.reset(); M = [2, 1, 3]; baseM = [2, 1, 3]; P = { a: 1, b: 2, c: 2, d: -2 }; draw(); report();
    }, [anim.btn]));
    draw(); report();
    return () => { anim.kill(); detach(); };
  }

  /* =====================================================================
     Mode 5 — ចម្ងាយរវាងប្លង់ស្របពីរ (Distance Between Two Parallel Planes)
     ===================================================================== */
  function mountParPlanes(stage, api, L) {
    const { canvas, ctx } = makeCanvas(stage, L.aria || '3d-parallel-planes');
    canvas.tabIndex = 0; canvas.style.cursor = 'grab';
    const st = { rx: INIT3D.rx, ry: INIT3D.ry, vx: 0, vy: 0 };
    let a = 1, b = 2, c = 2, d1 = -3, d2 = 3;

    function draw() {
      drawAxes(ctx, st);
      const P1 = { a, b, c, d: d1 }, P2 = { a, b, c, d: d2 };
      const info1 = drawPlanePatch(ctx, st, P1, 'rgba(37,99,235,0.16)', BLUE, 2.2);
      const info2 = drawPlanePatch(ctx, st, P2, 'rgba(5,150,105,0.16)', GREEN, 2.2);
      if (info1 && info2) {
        const H1 = footOnPlane([0, 0, 0], P1), H2 = footOnPlane(H1, P2);
        drawSeg3D(ctx, st, H1, H2, RED, 2.6, [5, 4]);
        if (parallelPlaneDist(P1, P2) > 0.25) {
          const dir12 = vec3Sub(H2, H1), dir21 = vec3Sub(H1, H2);
          drawRightAngle3D(ctx, st, H1, dir12, info1.e1, BLUE, 0.36);
          drawRightAngle3D(ctx, st, H2, dir21, info2.e1, GREEN, 0.36);
        }
        drawDot3D(ctx, st, H1, BLUE, 4.5, 'H₁');
        drawDot3D(ctx, st, H2, GREEN, 4.5, 'H₂', 14);
      }
    }

    function report() {
      const P1 = { a, b, c, d: d1 }, P2 = { a, b, c, d: d2 };
      const dist = parallelPlaneDist(P1, P2), n2 = a * a + b * b + c * c;
      api.emit('m5_', {
        p1: mv(`(P_1):\\ ${planeEqTex(P1)}`, `(P₁): ${planeEqPlain(P1)}`),
        p2: mv(`(P_2):\\ ${planeEqTex(P2)}`, `(P₂): ${planeEqPlain(P2)}`),
        n: mv(`\\vec{n} = ${pt3Tex([a, b, c])}`, `n = ${pt3Plain([a, b, c])}`),
        d: mv(`d((P_1),(P_2)) = \\frac{|${texNum(d1)} - (${texNum(d2)})|}{\\sqrt{${texNum(n2)}}} = ${fracRootTex(Math.abs(d1 - d2), n2)}`, `d = ${fm2(dist)}`)
      }, { d1, d2, dist });
    }

    const sl = buildSliders(stage, [
      { key: 'd1', min: -4, max: 4, step: 1, value: -3, label: 'd₁' },
      { key: 'd2', min: -4, max: 4, step: 1, value: 3, label: 'd₂' },
      { key: 'a', min: -2, max: 2, step: 1, value: 1, label: 'a' },
      { key: 'c', min: -2, max: 2, step: 1, value: 2, label: 'c' }
    ], (v) => {
      anim.stop();
      d1 = v.d1; d2 = v.d2; a = v.a; c = v.c;
      draw(); report();
    }, L.sliders5);

    const anim = makeAnim(L, (t) => {
      const wave = t < 0.5 ? ease(t * 2) : ease((1 - t) * 2);
      d2 = clean0(lerp(-3, 4, wave));
      sl.set('d2', d2); draw(); report();
    }, () => { d2 = Math.round(d2); sl.set('d2', d2); draw(); report(); }, 4800);

    canvas.addEventListener('pointerdown', () => anim.stop());
    const detach = attachRotation(canvas, st, draw);
    stage.appendChild(resetBar(L, () => {
      anim.stop(); st.rx = INIT3D.rx; st.ry = INIT3D.ry; st.vx = st.vy = 0;
      sl.reset(); a = 1; b = 2; c = 2; d1 = -3; d2 = 3; draw(); report();
    }, [anim.btn]));
    draw(); report();
    return () => { anim.kill(); detach(); };
  }

  /* =====================================================================
     Mode 6 — ចម្ងាយរវាងបន្ទាត់ពីរក្នុងលំហ (Distance Between Two Lines)
     ===================================================================== */
  function mountLineDist(stage, api, L) {
    const { canvas, ctx } = makeCanvas(stage, L.aria || '3d-line-line-dist');
    canvas.tabIndex = 0; canvas.style.cursor = 'grab';
    const st = { rx: INIT3D.rx, ry: INIT3D.ry, vx: 0, vy: 0 };
    let mode = 'skew', zGap = 2, yShift = 2, baseRy = st.ry;

    const mBtns = [
      ['skew', L.llSkew || 'Skew Lines'],
      ['para', L.llPara || 'Parallel Lines']
    ].map(([id, txt]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'lp-ll-btn'; b.dataset.kind = id; b.textContent = txt;
      return b;
    });

    function getLines() {
      if (mode === 'skew') {
        return { A1: [0, 0, zGap / 2], u1: [1, 0, 0], A2: [0, 0, -zGap / 2], u2: [0, 1, 0] };
      }
      return { A1: [0, -yShift / 2, 0], u1: [1, 0, 0], A2: [0, yShift / 2, zGap / 2], u2: [1, 0, 0] };
    }

    function draw() {
      drawAxes(ctx, st);
      const { A1, u1, A2, u2 } = getLines();
      const res = lineLineDist(A1, u1, A2, u2);
      drawSeg3D(ctx, st, lineAt(A1, u1, -2.8), lineAt(A1, u1, 2.8), BLUE, 2.5);
      drawSeg3D(ctx, st, lineAt(A2, u2, -2.8), lineAt(A2, u2, 2.8), GREEN, 2.5);
      const l1p = proj3(lineAt(A1, u1, 2.4), st), l2p = proj3(lineAt(A2, u2, 2.4), st);
      drawLabel(ctx, 'd₁', l1p.x + 8, l1p.y - 10, BLUE, 12.5);
      drawLabel(ctx, 'd₂', l2p.x + 8, l2p.y - 10, GREEN, 12.5);
      drawSeg3D(ctx, st, res.H1, res.H2, RED, 2.8, [5, 4]);
      if (res.dist > 0.25) {
        drawRightAngle3D(ctx, st, res.H1, vec3Sub(res.H2, res.H1), u1, BLUE, 0.36);
        drawRightAngle3D(ctx, st, res.H2, vec3Sub(res.H1, res.H2), u2, GREEN, 0.36);
      }
      drawDot3D(ctx, st, res.H1, RED, 4.5, 'H₁');
      drawDot3D(ctx, st, res.H2, RED, 4.5, 'H₂', 14);
    }

    function report() {
      const { A1, u1, A2, u2 } = getLines();
      const res = lineLineDist(A1, u1, A2, u2);
      mBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === mode)));
      const formTex = mode === 'skew'
        ? `d = \\frac{|\\overrightarrow{A_1A_2}\\cdot(\\vec{u}_1\\times\\vec{u}_2)|}{\\|\\vec{u}_1\\times\\vec{u}_2\\|} = ${fm2(res.dist)}`
        : `d = \\frac{\\|\\overrightarrow{A_1A_2}\\times\\vec{u}\\|}{\\|\\vec{u}\\|} = ${fm2(res.dist)}`;
      api.emit('m6_', {
        kind: mode === 'skew' ? (L.llSkew || 'Skew Lines') : (L.llPara || 'Parallel Lines'),
        h1: mv(`H_1${pt3Tex(res.H1)}`, `H₁${pt3Plain(res.H1)}`),
        h2: mv(`H_2${pt3Tex(res.H2)}`, `H₂${pt3Plain(res.H2)}`),
        d: mv(formTex, `d = ${fm2(res.dist)}`)
      }, { modeLL: mode, dist: res.dist });
    }

    const sl = buildSliders(stage, [
      { key: 'zGap', min: 0, max: 4, step: 0.5, value: 2, label: 'Δz' },
      { key: 'yShift', min: 0, max: 4, step: 0.5, value: 2, label: 'Δy' }
    ], (v) => {
      anim.stop(); zGap = v.zGap; yShift = v.yShift; draw(); report();
    }, L.sliders6);

    mBtns.forEach((b) => b.addEventListener('click', () => { anim.stop(); mode = b.dataset.kind; draw(); report(); }));
    const anim = makeAnim(L, (t) => { st.ry = baseRy + t * Math.PI * 2; draw(); }, () => { baseRy = st.ry; draw(); }, 7000);
    canvas.addEventListener('pointerdown', () => { anim.stop(); baseRy = st.ry; });
    const detach = attachRotation(canvas, st, draw);
    stage.appendChild(resetBar(L, () => {
      anim.stop(); st.rx = INIT3D.rx; st.ry = INIT3D.ry; st.vx = st.vy = 0; baseRy = INIT3D.ry;
      mode = 'skew'; zGap = 2; yShift = 2; sl.reset(); draw(); report();
    }, [anim.btn, ...mBtns]));
    draw(); report();
    return () => { anim.kill(); detach(); };
  }

  /* =====================================================================
     Mode 7 — ស្វ៊ែរ និងប្លង់ (Sphere & Plane Intersection)
     ===================================================================== */
  function mountSpherePlane(stage, api, L) {
    const { canvas, ctx } = makeCanvas(stage, L.aria || '3d-sphere-plane');
    canvas.tabIndex = 0; canvas.style.cursor = 'grab';
    const st = { rx: INIT3D.rx, ry: INIT3D.ry, vx: 0, vy: 0 };
    const I = [0, 0, 0];
    let R = 2.5, h = 1.5;

    function draw() {
      drawAxes(ctx, st);
      const P = { a: 0, b: 0, c: 1, d: -h };
      const rel = spherePlaneRelation(I, R, P);
      drawSphere3D(ctx, st, I, R);
      const info = drawPlanePatch(ctx, st, P, 'rgba(37,99,235,0.14)', BLUE, 2.6);
      drawSeg3D(ctx, st, I, rel.H, RED, 2.2, [4, 3]);
      if (rel.status === 'intersecting' && info) {
        drawCircle3D(ctx, st, rel.H, rel.r, info.e1, info.e2, GREEN, 'rgba(5,150,105,0.16)', 2.6);
        const A = [rel.H[0] + rel.r * info.e1[0], rel.H[1] + rel.r * info.e1[1], rel.H[2] + rel.r * info.e1[2]];
        drawSeg3D(ctx, st, rel.H, A, GREEN, 2.2);
        drawSeg3D(ctx, st, I, A, ORANGE, 2.2);
        if (rel.dist > 0.2) drawRightAngle3D(ctx, st, rel.H, vec3Sub(I, rel.H), info.e1, GREEN, 0.32);
        drawDot3D(ctx, st, A, ORANGE, 4, 'A');
        drawDot3D(ctx, st, rel.H, GREEN, 4.5, 'H', 14);
      } else if (rel.status === 'tangent') {
        drawDot3D(ctx, st, rel.H, GREEN, 6, 'H');
        const hp = proj3(rel.H, st);
        drawLabel(ctx, L.spTanBadge || 'Tangent (d = R)', hp.x, hp.y - 18, GREEN, 12);
      } else {
        drawDot3D(ctx, st, rel.H, RED, 4.5, 'H');
      }
      drawDot3D(ctx, st, I, PURP, 4.5, 'I', -12);
    }

    function report() {
      const P = { a: 0, b: 0, c: 1, d: -h };
      const rel = spherePlaneRelation(I, R, P);
      const statusTxt = rel.status === 'intersecting' ? (L.spInter || 'Intersecting Circle (d < R)')
        : rel.status === 'tangent' ? (L.spTan || 'Tangent Plane (d = R)')
        : (L.spDisj || 'Disjoint (d > R)');
      const rVal = rel.status === 'intersecting'
        ? mv(`r = \\sqrt{R^2 - d^2} = \\sqrt{${texNum(R * R - rel.dist * rel.dist)}} = ${fm2(rel.r)}`, `r = ${fm2(rel.r)}`)
        : rel.status === 'tangent' ? mv('r = 0\\ (H\\text{ tangent})', 'r = 0')
        : mv(`d - R = ${fm2(rel.gap)} > 0`, `gap = ${fm2(rel.gap)}`);
      api.emit('m7_', {
        R: mv(`R = ${texNum(R)}`, `R = ${fm2(R)}`),
        d: mv(`d(I, (P)) = ${fm2(rel.dist)}`, `d = ${fm2(rel.dist)}`),
        status: statusTxt,
        r: rVal
      }, { R, d: rel.dist, status: rel.status, r: rel.r });
    }

    const sl = buildSliders(stage, [
      { key: 'R', min: 1, max: 4, step: 0.5, value: 2.5, label: 'R' },
      { key: 'h', min: -4, max: 4, step: 0.5, value: 1.5, label: 'z (d)' }
    ], (v) => {
      anim.stop(); R = v.R; h = v.h; draw(); report();
    }, L.sliders7);

    const anim = makeAnim(L, (t) => {
      const wave = t < 0.5 ? ease(t * 2) : ease((1 - t) * 2);
      h = clean0(lerp(-3.5, 3.5, wave));
      sl.set('h', h); draw(); report();
    }, () => { h = Math.round(h * 2) / 2; sl.set('h', h); draw(); report(); }, 5800);

    canvas.addEventListener('pointerdown', () => anim.stop());
    const detach = attachRotation(canvas, st, draw);
    stage.appendChild(resetBar(L, () => {
      anim.stop(); st.rx = INIT3D.rx; st.ry = INIT3D.ry; st.vx = st.vy = 0;
      sl.reset(); R = 2.5; h = 1.5; draw(); report();
    }, [anim.btn]));
    draw(); report();
    return () => { anim.kill(); detach(); };
  }

  /* =====================================================================
     Mode 8 — លំហាត់អនុវត្ត (Interactive 3D Quiz — 2-Stage Reveal)
     ===================================================================== */
  const QUIZ_BANK = [
    { kind: 'normal', P: { a: 2, b: -1, c: 3, d: -4 } },
    { kind: 'normal', P: { a: 1, b: 0, c: -2, d: 5 } },
    { kind: 'normal', P: { a: -3, b: 2, c: 1, d: 0 } },
    { kind: 'rel', P1: { a: 1, b: 2, c: -1, d: 1 }, P2: { a: 2, b: 4, c: -2, d: -5 } },
    { kind: 'rel', P1: { a: 2, b: -1, c: 1, d: 0 }, P2: { a: 1, b: 3, c: 1, d: -2 } },
    { kind: 'rel', P1: { a: 1, b: 1, c: 0, d: -1 }, P2: { a: 1, b: -1, c: 2, d: 0 } },
    { kind: 'dist', M: [2, 1, 3], P: { a: 1, b: 2, c: 2, d: -2 } },
    { kind: 'dist', M: [1, 2, 1], P: { a: 2, b: 1, c: -2, d: 4 } },
    { kind: 'dist', M: [3, 0, -1], P: { a: 0, b: 3, c: 4, d: -6 } },
    { kind: 'dist', M: [1, -1, 2], P: { a: 1, b: 2, c: 2, d: 3 } },
    { kind: 'ppdist', P1: { a: 1, b: 2, c: 2, d: -3 }, P2: { a: 1, b: 2, c: 2, d: 3 } },
    { kind: 'ppdist', P1: { a: 2, b: -1, c: 2, d: 1 }, P2: { a: 2, b: -1, c: 2, d: 10 } },
    { kind: 'lldist', A1: [0, 0, 1], u1: [1, 0, 0], A2: [0, 0, -2], u2: [0, 1, 0] },
    { kind: 'lldist', A1: [0, 0, 2], u1: [1, 0, 0], A2: [0, 0, -2], u2: [0, 1, 0] },
    { kind: 'sph', I: [0, 0, 0], R: 5, P: { a: 0, b: 0, c: 1, d: -3 } },
    { kind: 'sph', I: [0, 0, 0], R: 2.5, P: { a: 0, b: 0, c: 1, d: -1.5 } }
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
          drawArrow3D(ctx, st, info.ctr, [info.ctr[0] + info.n[0] * 1.8, info.ctr[1] + info.n[1] * 1.8, info.ctr[2] + info.n[2] * 1.8], RED, 3, 'n');
        }
      } else if (prob.kind === 'rel' || prob.kind === 'ppdist') {
        drawPlanePatch(ctx, st, prob.P1, 'rgba(37,99,235,0.16)', BLUE, 2.1);
        drawPlanePatch(ctx, st, prob.P2, 'rgba(5,150,105,0.16)', GREEN, 2.1);
        if (prob.kind === 'rel') {
          const ln = planeIntersectionLine(prob.P1, prob.P2);
          if (ln && revealStage === 2) drawSeg3D(ctx, st, lineAt(ln.pt, ln.dir, -2.6), lineAt(ln.pt, ln.dir, 2.6), ORANGE, 3);
        } else if (revealStage === 2) {
          const H1 = footOnPlane([0, 0, 0], prob.P1), H2 = footOnPlane(H1, prob.P2);
          drawSeg3D(ctx, st, H1, H2, RED, 2.6, [5, 4]);
          drawDot3D(ctx, st, H1, BLUE, 4.5, 'H₁'); drawDot3D(ctx, st, H2, GREEN, 4.5, 'H₂', 14);
        }
      } else if (prob.kind === 'lldist') {
        drawSeg3D(ctx, st, lineAt(prob.A1, prob.u1, -2.5), lineAt(prob.A1, prob.u1, 2.5), BLUE, 2.5);
        drawSeg3D(ctx, st, lineAt(prob.A2, prob.u2, -2.5), lineAt(prob.A2, prob.u2, 2.5), GREEN, 2.5);
        if (revealStage === 2) {
          const res = lineLineDist(prob.A1, prob.u1, prob.A2, prob.u2);
          drawSeg3D(ctx, st, res.H1, res.H2, RED, 2.6, [5, 4]);
          drawDot3D(ctx, st, res.H1, RED, 4.5, 'H₁'); drawDot3D(ctx, st, res.H2, RED, 4.5, 'H₂', 14);
        }
      } else if (prob.kind === 'sph') {
        const sc = prob.R > 3 ? 0.55 : 1;
        const Pvis = { a: prob.P.a, b: prob.P.b, c: prob.P.c, d: prob.P.d * sc };
        drawSphere3D(ctx, st, prob.I, prob.R * sc);
        const info = drawPlanePatch(ctx, st, Pvis, 'rgba(37,99,235,0.14)', BLUE, 2.4);
        if (revealStage === 2 && info) {
          const rel = spherePlaneRelation(prob.I, prob.R * sc, Pvis);
          if (rel.status === 'intersecting') drawCircle3D(ctx, st, rel.H, rel.r, info.e1, info.e2, GREEN, 'rgba(5,150,105,0.16)', 2.4);
          drawSeg3D(ctx, st, prob.I, rel.H, RED, 2.2, [4, 3]);
        }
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
      ['dist', L.qDist || 'Point-Plane'],
      ['ppdist', L.qPP || 'Parallel Planes'],
      ['lldist', L.qLL || 'Skew Lines'],
      ['sph', L.qSph || 'Sphere-Plane']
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
      } else if (prob.kind === 'ppdist') {
        const d = parallelPlaneDist(prob.P1, prob.P2), n2 = prob.P1.a ** 2 + prob.P1.b ** 2 + prob.P1.c ** 2;
        typeLbl = L.qFindPP || 'Parallel plane distance';
        qTex = `(P_1): ${planeEqTex(prob.P1)},\\ (P_2): ${planeEqTex(prob.P2)}`;
        hTex = `d((P_1),(P_2)) = \\frac{|d_1 - d_2|}{\\sqrt{a^2 + b^2 + c^2}}`;
        aTex = `d = ${fracRootTex(Math.abs(prob.P1.d - prob.P2.d), n2)}`;
        aPlain = `d = ${fm2(d)}`;
      } else if (prob.kind === 'lldist') {
        const res = lineLineDist(prob.A1, prob.u1, prob.A2, prob.u2);
        typeLbl = L.qFindLL || 'Skew line distance';
        qTex = `A_1${pt3Tex(prob.A1)},\\ \\vec{u}_1${pt3Tex(prob.u1)};\\ A_2${pt3Tex(prob.A2)},\\ \\vec{u}_2${pt3Tex(prob.u2)}`;
        hTex = `d(d_1, d_2) = \\frac{|\\overrightarrow{A_1A_2}\\cdot(\\vec{u}_1\\times\\vec{u}_2)|}{\\|\\vec{u}_1\\times\\vec{u}_2\\|}`;
        aTex = `d(d_1, d_2) = ${fm2(res.dist)}`;
        aPlain = `d = ${fm2(res.dist)}`;
      } else if (prob.kind === 'sph') {
        const rel = spherePlaneRelation(prob.I, prob.R, prob.P);
        typeLbl = L.qFindSph || 'Intersection circle radius';
        qTex = `R = ${texNum(prob.R)},\\ d(I,(P)) = ${fm2(rel.dist)}`;
        hTex = `r = \\sqrt{R^2 - d^2}`;
        aTex = `r = \\sqrt{${texNum(prob.R)}^2 - ${fm2(rel.dist)}^2} = ${fm2(rel.r)}`;
        aPlain = `r = ${fm2(rel.r)}`;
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
      api.emit('m8_', {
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
  View3D.register(ID, withModes3D([
    mountPlane, mountLine, mountTwoPlanes, mountDist,
    mountParPlanes, mountLineDist, mountSpherePlane, mountQuiz3D
  ]));
  window.LinesPlanes3DG12 = {
    vec3Dot, vec3Cross, vec3Mag, planeEval, pointPlaneDist, footOnPlane,
    lineAt, planeRelation, planeAngleDeg, planeIntersectionLine,
    parallelPlaneDist, lineLineDist, spherePlaneRelation, QUIZ_BANK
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
    ['m5_p1', 'ប្លង់ទី ១ $(P_1)$', 'Plane 1 $(P_1)$'],
    ['m5_p2', 'ប្លង់ទី ២ $(P_2)$', 'Plane 2 $(P_2)$'],
    ['m5_n', 'ណរម៉ាល់រួម $\\vec{n}$', 'Common normal $\\vec{n}$'],
    ['m5_d', 'ចម្ងាយ $d((P_1),(P_2))$', 'Distance $d((P_1),(P_2))$'],
    ['m6_kind', 'ប្រភេទបន្ទាត់ពីរ', 'Line pair type'],
    ['m6_h1', 'ជើងកែង $H_1 \\in d_1$', 'Foot $H_1 \\in d_1$'],
    ['m6_h2', 'ជើងកែង $H_2 \\in d_2$', 'Foot $H_2 \\in d_2$'],
    ['m6_d', 'ចម្ងាយ $d(d_1, d_2)$', 'Distance $d(d_1, d_2)$'],
    ['m7_R', 'កាំស្វ៊ែរ $R$', 'Sphere radius $R$'],
    ['m7_d', 'ចម្ងាយ $d(I, (P))$', 'Distance $d(I, (P))$'],
    ['m7_status', 'ទីតាំងធៀបស្វ៊ែរ-ប្លង់', 'Sphere-plane relation'],
    ['m7_r', 'កាំរង្វង់ប្រសព្វ $r$', 'Intersection radius $r$'],
    ['m8_type', 'ប្រភេទលំហាត់', 'Problem type'],
    ['m8_given', 'បម្រាប់', 'Given'],
    ['m8_ans', 'ចម្លើយ', 'Answer']
  ];
  const rowsOf = (lang) => SPEC.map(([key, km, en]) => ({ key, label: lang === 'km' ? km : en }));

  /* ---------- ភាសាខ្មែរ ---------- */
  GeoLab.extendI18n('km', {
    fig3dLesson: {
      [ID]: {
        aria: 'បន្ទាត់ ប្លង់ និងស្វ៊ែរក្នុងលំហ 3D (អូសបង្វិលបាន)',
        modes: [
          '១. សមីការប្លង់ និងវ៉ិចទ័រណរម៉ាល់',
          '២. បន្ទាត់ក្នុងលំហ (ប៉ារ៉ាម៉ែត្រ)',
          '៣. ទីតាំងធៀបនៃប្លង់ពីរ',
          '៤. ចម្ងាយពីចំណុចទៅប្លង់',
          '៥. ចម្ងាយរវាងប្លង់ស្របពីរ',
          '៦. ចម្ងាយរវាងបន្ទាត់ពីរក្នុងលំហ',
          '៧. ស្វ៊ែរ និងប្លង់',
          '៨. លំហាត់អនុវត្ត 3D (Quiz)'
        ],
        modeLabel: 'ជ្រើសរបៀបរៀន', prevMode: 'របៀបមុន', nextMode: 'របៀបបន្ទាប់',
        animPlay: '▶ លេងចលនា', animPause: '⏸ ផ្អាក',
        relInter: 'កាត់គ្នា', relPara: 'ស្របគ្នា', relPerp: 'កែងគ្នា',
        stPara: 'ស្របគ្នា (n₁ ∥ n₂)', stCoinc: 'ត្រួតស៊ីគ្នា', stPerp: 'កែងគ្នា (n₁ · n₂ = 0)', stInter: 'កាត់គ្នាតាមបន្ទាត់ d',
        llSkew: 'បន្ទាត់ខ្វែងគ្នា', llPara: 'បន្ទាត់ស្របគ្នា',
        spInter: 'កាត់គ្នាជារង្វង់ (d < R)', spTan: 'ប៉ះគ្នា (d = R)', spDisj: 'មិនកាត់គ្នា (d > R)', spTanBadge: 'ប៉ះគ្នា (d = R)',
        qRand: 'ចៃដន្យ', qNorm: 'ណរម៉ាល់ n', qRel: 'ប្លង់ពីរ', qDist: 'ចំណុច-ប្លង់', qPP: 'ប្លង់ស្រប', qLL: 'បន្ទាត់ខ្វែង', qSph: 'ស្វ៊ែរ-ប្លង់',
        qNew: 'បង្កើតលំហាត់ថ្មី', qHint: '១. មើលតម្រុយ', qReveal: '២. បង្ហាញចម្លើយ',
        qHidden: 'លាក់ចម្លើយ', qHintTitle: 'បង្ហាញតម្រុយ', qShown: 'បង្ហាញចម្លើយ',
        qFormula: 'រូបមន្ត', qAnswerLbl: 'ចម្លើយ',
        qFindNorm: 'រកវ៉ិចទ័រណរម៉ាល់', qFindRel: 'កំណត់ទីតាំងធៀប', qFindDist: 'គណនាចម្ងាយ',
        qFindPP: 'ចម្ងាយប្លង់ស្របពីរ', qFindLL: 'ចម្ងាយបន្ទាត់ខ្វែង', qFindSph: 'រកកាំរង្វង់ប្រសព្វ'
      }
    },
    quiz: {
      [ID]: {
        q: 'គេឱ្យស្វ៊ែរកាំ $R = 5$ និងប្លង់ $(P)$ ដែលមានចម្ងាយពីផ្ចិត $d(I, (P)) = 3$។ តើកាំរង្វង់ប្រសព្វ $r$ ស្មើប៉ុន្មាន?',
        options: ['$4$', '$2$', '$\\sqrt{34}$'],
        answer: 0,
        explain: 'តាមទ្រឹស្តីបទពីតាគ័រក្នុងត្រីកោណកែង $IHA$: $r = \\sqrt{R^2 - d^2} = \\sqrt{5^2 - 3^2} = \\sqrt{16} = 4$។'
      }
    }
  });

  GeoLab.registerLesson({
    id: ID, section: '3d', category: 'prism', grade: { from: 12, to: 12 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ក្នុងរបៀប ២ អូសស្លាយឌើរ $t = 2$ ដើម្បីមើលចំណុច $M(2) = A + 2\\vec{u}$ ផ្លាស់ទីតាមបន្ទាត់' }, test: (r) => r.mode === 2 && r.t === 2 },
      { text: { km: 'ក្នុងរបៀប ៣ ចុច «កែងគ្នា» ដើម្បីផ្ទៀងផ្ទាត់ $\\vec{n}_1 \\cdot \\vec{n}_2 = 0$ និង $\\theta = 90^{\\circ}$' }, test: (r) => r.mode === 3 && r.rel === 'perpendicular' },
      { text: { km: 'ក្នុងរបៀប ៧ អូសប្លង់ឱ្យប៉ះស្វ៊ែរ ($d(I, (P)) = R$)' }, test: (r) => r.mode === 7 && r.status === 'tangent' }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមការអូស',
        hint: 'អូសលើរូប 3D ដើម្បីបង្វិលមុំមើល អូសស្លាយឌើរ ឬចុច ▶ លេងចលនា ដើម្បីសង្កេតបន្ទាត់ ប្លង់ និងស្វ៊ែរក្នុងលំហ',
        rows: rowsOf('km')
      }
    },
    text: {
      km: {
        title: 'បន្ទាត់ និងប្លង់ក្នុងលំហ 3D (ថ្នាក់ទី ១២)',
        intro: 'ក្នុងលំហប្រព័ន្ធកូអរដោនេ $Oxyz$ ប្លង់មួយកំណត់ដោយ $ax + by + cz + d = 0$ បន្ទាត់កំណត់ដោយ $M(t) = A + t\\vec{u}$ និងស្វ៊ែរកំណត់ដោយផ្ចិត $I$ កាំ $R$។ មេរៀន 3D នេះមាន ៨ របៀបគ្របដណ្តប់ទាំងទីតាំងធៀប ចម្ងាយ និងប្រសព្វស្វ៊ែរ-ប្លង់។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'របៀប ១–២៖ សង្កេតសមីការប្លង់ វ៉ិចទ័រណរម៉ាល់ $\\vec{n} = (a, b, c)$ និងបន្ទាត់ប៉ារ៉ាម៉ែត្រ $M(t) = A + t\\vec{u}$។',
          'របៀប ៣–៤៖ ពិនិត្យទីតាំងធៀបនៃប្លង់ពីរ (កាត់គ្នា ស្រប កែង) និងចម្ងាយពីចំណុចទៅប្លង់ $d(M, (P))$។',
          'របៀប ៥ (ប្លង់ស្របពីរ)៖ អូស $d_1, d_2$ ដើម្បីមើលអង្កត់កែង $H_1H_2$ និង $d((P_1),(P_2)) = \\frac{|d_1 - d_2|}{\\sqrt{a^2+b^2+c^2}}$។',
          'របៀប ៦ (បន្ទាត់ពីរ)៖ ប្តូររវាងបន្ទាត់ខ្វែង និងបន្ទាត់ស្រប រួចបង្វិលមើលអង្កត់កែងរួម $H_1H_2$។',
          'របៀប ៧–៨ (ស្វ៊ែរ-ប្លង់ និងលំហាត់)៖ អូសប្លង់ឆ្លងស្វ៊ែរ ($d < R, d = R, d > R$) និងអនុវត្តលំហាត់ 3D ២ ដំណាក់កាល។'
        ],
        property: 'លក្ខណៈសំខាន់៖ ពេលប្លង់ $(P)$ កាត់ស្វ៊ែរ $(S)(I, R)$ ($d < R$) ប្រសព្វជារង្វង់មានកាំ $r = \\sqrt{R^2 - d^2}$ ($R^2 = d^2 + r^2$)។',
        facts: [
          ['ចម្ងាយប្លង់ស្របពីរ', '$d((P_1),(P_2)) = \\frac{|d_1 - d_2|}{\\sqrt{a^2 + b^2 + c^2}}$'],
          ['ចម្ងាយបន្ទាត់ខ្វែង', '$d(d_1, d_2) = \\frac{|\\overrightarrow{A_1A_2} \\cdot (\\vec{u}_1 \\times \\vec{u}_2)|}{\\|\\vec{u}_1 \\times \\vec{u}_2\\|}$'],
          ['ចម្ងាយបន្ទាត់ស្រប', '$d(d_1, d_2) = \\frac{\\|\\overrightarrow{A_1A_2} \\times \\vec{u}\\|}{\\|\\vec{u}\\|}$'],
          ['ស្វ៊ែរ និងប្លង់ ($d < R$)', '$r = \\sqrt{R^2 - d^2}$ · ប៉ះគ្នាពេល $d = R$']
        ],
        summary: [
          'ចម្ងាយរវាងប្លង់ស្របពីរ $(P_1), (P_2)$ ដែលមានណរម៉ាល់ដូចគ្នាគឺ $\\frac{|d_1 - d_2|}{\\sqrt{a^2+b^2+c^2}}$។',
          'អង្កត់កែងរួម $H_1H_2$ កំណត់ចម្ងាយខ្លីបំផុតរវាងបន្ទាត់ខ្វែង ឬបន្ទាត់ស្របពីរក្នុងលំហ។',
          'ស្វ៊ែរ និងប្លង់មាន ៣ ករណី៖ កាត់គ្នាជារង្វង់ ($d < R$), ប៉ះគ្នាត្រង់ $H$ ($d = R$) និងមិនកាត់គ្នា ($d > R$)។',
          'ចម្ងាយពីចំណុច $M$ ទៅប្លង់ $(P)$ គឺ $d(M, (P)) = \\frac{|ax_0 + by_0 + cz_0 + d|}{\\sqrt{a^2 + b^2 + c^2}}$។'
        ],
        realLife: 'ចម្ងាយរវាងបន្ទាត់ខ្វែង និងប្រសព្វស្វ៊ែរ-ប្លង់ប្រើក្នុងការរក្សាចម្ងាយសុវត្ថិភាពយន្តហោះ ការរចនាស្ពាន-ផ្លូវអាកាស ការស្កេន CT/MRI និងក្រាហ្វិកហ្គេម 3D។'
      }
    }
  });

  /* ---------- English (EN) — 0 Khmer characters ---------- */
  GeoLab.extendI18n('en', {
    fig3dLesson: {
      [ID]: {
        aria: 'Lines, planes and spheres in 3D space (drag to orbit)',
        modes: [
          '1. Plane Equation & Normal Vector',
          '2. Parametric Line in 3D',
          '3. Relative Position of Two Planes',
          '4. Distance from Point to Plane',
          '5. Distance Between Parallel Planes',
          '6. Distance Between Two Lines',
          '7. Sphere & Plane Intersection',
          '8. Interactive 3D Quiz'
        ],
        modeLabel: 'Select mode', prevMode: 'Previous mode', nextMode: 'Next mode',
        animPlay: '▶ Play animation', animPause: '⏸ Pause',
        relInter: 'Intersecting', relPara: 'Parallel', relPerp: 'Perpendicular',
        stPara: 'Parallel (n₁ ∥ n₂)', stCoinc: 'Coincident', stPerp: 'Perpendicular (n₁ · n₂ = 0)', stInter: 'Intersecting along line d',
        llSkew: 'Skew Lines', llPara: 'Parallel Lines',
        spInter: 'Intersecting Circle (d < R)', spTan: 'Tangent Plane (d = R)', spDisj: 'Disjoint (d > R)', spTanBadge: 'Tangent (d = R)',
        qRand: 'Random', qNorm: 'Normal n', qRel: 'Two Planes', qDist: 'Point-Plane', qPP: 'Parallel Planes', qLL: 'Skew Lines', qSph: 'Sphere-Plane',
        qNew: 'New Problem', qHint: '1. Show Hint', qReveal: '2. Reveal Answer',
        qHidden: 'Answer hidden', qHintTitle: 'Hint shown', qShown: 'Solution revealed',
        qFormula: 'Formula', qAnswerLbl: 'Answer',
        qFindNorm: 'Find normal vector', qFindRel: 'Find relative position', qFindDist: 'Find distance',
        qFindPP: 'Parallel plane distance', qFindLL: 'Skew line distance', qFindSph: 'Intersection circle radius'
      }
    },
    quiz: {
      [ID]: {
        q: 'A sphere of radius $R = 5$ is cut by a plane $(P)$ at distance $d(I, (P)) = 3$ from its centre. What is the radius $r$ of the intersection circle?',
        options: ['$4$', '$2$', '$\\sqrt{34}$'],
        answer: 0,
        explain: 'By the Pythagorean theorem in right triangle $IHA$, $r = \\sqrt{R^2 - d^2} = \\sqrt{5^2 - 3^2} = \\sqrt{16} = 4$.'
      }
    }
  });

  GeoLab.extendLesson('en', ID, {
    challenges: [
      'In Mode 2 set parameter $t = 2$ to watch $M(2) = A + 2\\vec{u}$ move along the 3D line',
      'In Mode 3 choose “Perpendicular” to verify $\\vec{n}_1 \\cdot \\vec{n}_2 = 0$ and $\\theta = 90^{\\circ}$',
      'In Mode 7 slide the plane until it is tangent to the sphere ($d(I, (P)) = R$)'
    ],
    live: {
      heading: 'Values change as you explore',
      hint: 'Drag the 3D canvas to orbit, adjust the sliders, or press ▶ Play animation to explore lines, planes, and spheres in 3D',
      rows: rowsOf('en')
    },
    text: {
      title: 'Lines & Planes in 3D (Grade 12)',
      intro: 'In 3D space $Oxyz$, planes satisfy $ax + by + cz + d = 0$, lines follow $M(t) = A + t\\vec{u}$, and spheres are defined by centre $I$ and radius $R$. This 8-mode 3D lab covers relative positions, distances, and sphere-plane intersections.',
      stepsTitle: 'How to observe',
      steps: [
        'Modes 1–2: inspect plane equations, normal vector $\\vec{n} = (a, b, c)$, and parametric lines $M(t) = A + t\\vec{u}$.',
        'Modes 3–4: explore two-plane positions (intersecting, parallel, perpendicular) and point-to-plane distance $d(M, (P))$.',
        'Mode 5 (Parallel Planes): slide $d_1, d_2$ to see perpendicular segment $H_1H_2$ and $d((P_1),(P_2)) = \\frac{|d_1 - d_2|}{\\sqrt{a^2+b^2+c^2}}$.',
        'Mode 6 (Two Lines): toggle Skew vs Parallel lines and orbit 3D to view the unique common perpendicular $H_1H_2$.',
        'Modes 7–8 (Sphere-Plane & Quiz): sweep the plane through the sphere ($d < R, d = R, d > R$) and solve 2-stage 3D quiz problems.'
      ],
      property: 'Key property: when a plane $(P)$ cuts sphere $(S)(I, R)$ ($d < R$), the intersection is a circle of radius $r = \\sqrt{R^2 - d^2}$ ($R^2 = d^2 + r^2$).',
      facts: [
        ['Parallel planes distance', '$d((P_1),(P_2)) = \\frac{|d_1 - d_2|}{\\sqrt{a^2 + b^2 + c^2}}$'],
        ['Skew lines distance', '$d(d_1, d_2) = \\frac{|\\overrightarrow{A_1A_2} \\cdot (\\vec{u}_1 \\times \\vec{u}_2)|}{\\|\\vec{u}_1 \\times \\vec{u}_2\\|}$'],
        ['Parallel lines distance', '$d(d_1, d_2) = \\frac{\\|\\overrightarrow{A_1A_2} \\times \\vec{u}\\|}{\\|\\vec{u}\\|}$'],
        ['Sphere & plane ($d < R$)', '$r = \\sqrt{R^2 - d^2}$ · tangent when $d = R$']
      ],
      summary: [
        'Two parallel planes with common normal $(a, b, c)$ are separated by $\\frac{|d_1 - d_2|}{\\sqrt{a^2+b^2+c^2}}$.',
        'The common perpendicular $H_1H_2$ gives the shortest distance between skew or parallel lines in space.',
        'A plane and sphere are intersecting ($d < R$), tangent ($d = R$), or disjoint ($d > R$).',
        'Point-to-plane distance is $d(M, (P)) = \\frac{|ax_0 + by_0 + cz_0 + d|}{\\sqrt{a^2 + b^2 + c^2}}$.'
      ],
      realLife: 'Skew-line clearance and sphere-plane slicing power aviation traffic separation, overpass engineering, medical CT/MRI cross-sections, and 3D computer graphics.'
    }
  });
})();
