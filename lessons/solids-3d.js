/* មេរៀន 3D បន្ថែម (core, ថ្នាក់ទី ៨–១២): ប្រលេឡេពីប៉ែតកែង + ស៊ីឡាំង + កោណ — មានស្លាយឌើរកែទំហំ និងតម្លៃ S, V
   ត្រូវផ្ទុកក្រោម app.js (ប្រើ GeoLab, View3D.helpers) */
(function () {
  'use strict';

  const { W, H: HT, SCALE, CAM, INIT, FONT, rotate, dot, sub, makeCanvas, attachRotation, mountSolid, buildSliders, scaleModel, fn2, models } = View3D.helpers;
  const PI = Math.PI, TAU = 2 * PI;
  const I = (x) => String(x);

  /* =====================================================================
     មេរៀនទី ១: ប្រលេឡេពីប៉ែតកែង (cuboid) — ប្រើ mountSolid រួម
     ===================================================================== */
  function mountCuboid(container, hooks) {
    mountSolid(container, hooks, { cuboid: models.CUBE }, 'cuboid', {
      sliders: [{ key: 'l', min: 1, max: 6, value: 3 }, { key: 'w', min: 1, max: 6, value: 2 }, { key: 'h', min: 1, max: 6, value: 2 }],
      shape: (k, v) => scaleModel(models.CUBE, [v.l / 6, v.h / 6, v.w / 6]),      // x = បណ្តោយ, y = កម្ពស់, z = ទទឹង
      report: (k, v) => {
        const { l, w, h } = v, S = 2 * (l * w + l * h + w * h), V = l * w * h, d = Math.sqrt(l * l + w * w + h * h);
        return {
          values: {
            l: I(l), w: I(w), h: I(h),
            S: `2(${l}×${w} + ${l}×${h} + ${w}×${h}) = ${S}`,
            V: `${l} × ${w} × ${h} = ${V}`,
            d: `√(${l}² + ${w}² + ${h}²) = ${fn2(d)}`
          },
          raw: { l, w, h, S, V, d }
        };
      }
    });
  }

  /* =====================================================================
     មេរៀនទី ២–៣: ស៊ីឡាំង / កោណ (រូបរង្វិល) — គូរលើ Canvas ដោយ projection ផ្ទាល់
     ===================================================================== */
  const U = 0.2, N = 48;                                   // មាត្រដ្ឋាន (R = 5 ⇒ កាំគំរូ 1) និងចំនួនចំណុចលើរង្វង់

  function hull(pts) {                                      // convex hull (monotone chain)
    const p = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y);
    const cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lo = [], up = [];
    p.forEach((q) => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }

  function mountRound(kind, container, hooks) {
    const labels = hooks.labels || {};
    const cone = kind === 'cone';
    const { canvas, ctx } = makeCanvas(container, labels.aria || kind);
    canvas.tabIndex = 0;
    canvas.style.cursor = 'grab';
    const st = { rx: INIT.rx, ry: INIT.ry, vx: 0, vy: 0, showHidden: true };
    const specs = [{ key: 'R', min: 1, max: 5, value: 2 }, { key: 'h', min: 1, max: 6, value: cone ? 3 : 4 }];
    const proj = (p) => { const f = CAM / (CAM - p[2]); return { x: W / 2 + p[0] * SCALE * f, y: HT / 2 - p[1] * SCALE * f }; };
    const rot = (p) => rotate(p, st.rx, st.ry);
    const CAMV = [0, 0, CAM];

    function report() {
      if (!hooks.onUpdate) return;
      const { R, h } = sl.values();
      let values, raw;
      if (!cone) {
        const Sside = 2 * PI * R * h, S = 2 * PI * R * (R + h), V = PI * R * R * h;
        values = {
          R: I(R), h: I(h),
          Sside: `2π × ${R} × ${h} = ${fn2(Sside)}`,
          S: `2π × ${R} × (${R} + ${h}) = ${fn2(S)}`,
          V: `π × ${R}² × ${h} = ${R * R * h}π ≈ ${fn2(V)}`
        };
        raw = { R, h, Sside, S, V };
      } else {
        const g = Math.sqrt(R * R + h * h), Sside = PI * R * g, S = PI * R * (R + g), V = PI * R * R * h / 3, c3 = R * R * h;
        values = {
          R: I(R), h: I(h),
          g: `√(${R}² + ${h}²) = ${fn2(g)}`,
          Sside: `π × ${R} × ${fn2(g)} = ${fn2(Sside)}`,
          S: `π × ${R} × (${R} + ${fn2(g)}) = ${fn2(S)}`,
          V: `⅓ × π × ${R}² × ${h} = ${c3 % 3 === 0 ? c3 / 3 : c3 + '/3'}π ≈ ${fn2(V)}`
        };
        raw = { R, h, g, Sside, S, V };
      }
      hooks.onUpdate(values, raw);
    }

    function draw() {
      const { R, h } = sl.values();
      const r = R * U, hh = h * U / 2;
      ctx.clearRect(0, 0, W, HT);
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, HT);
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const line = (a, b) => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); };

      // រង្វង់បាត (y = −hh) និង (ស៊ីឡាំង) រង្វង់លើ (y = +hh)
      const rings = [{ y: -hh, capN: [0, -1, 0] }];
      if (!cone) rings.push({ y: hh, capN: [0, 1, 0] });
      const allPts = [];
      rings.forEach((rg) => {
        rg.p3 = Array.from({ length: N }, (_, i) => [r * Math.cos(i / N * TAU), rg.y, r * Math.sin(i / N * TAU)]);
        rg.pr = rg.p3.map(rot); rg.px = rg.pr.map(proj);
        rg.capVis = dot(rot(rg.capN), sub(CAMV, rot([0, rg.y, 0]))) > 0;
        rg.segVis = rg.p3.map((_, i) => {
          const tm = (i + 0.5) / N * TAU, pm = rot([r * Math.cos(tm), rg.y, r * Math.sin(tm)]);
          let n = cone ? [2 * hh * Math.cos(tm), r, 2 * hh * Math.sin(tm)] : [Math.cos(tm), 0, Math.sin(tm)];
          const len = Math.hypot(n[0], n[1], n[2]); n = n.map((x) => x / len);
          return rg.capVis || dot(rot(n), sub(CAMV, pm)) > 0;
        });
        rg.px.forEach((q) => allPts.push(q));
      });
      const apex = cone ? proj(rot([0, hh, 0])) : null;
      if (apex) allPts.push(apex);

      // តួរូប (convex hull នៃចំណុចទាំងអស់ = គែងខាងក្រៅ)
      const hp = hull(allPts);
      ctx.beginPath(); hp.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath();
      ctx.fillStyle = 'rgba(124,58,237,0.10)'; ctx.fill();
      ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2.5; ctx.stroke();
      rings.forEach((rg) => {                                  // មុខបាតដែលមើលឃើញ
        if (!rg.capVis) return;
        ctx.beginPath(); rg.px.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath();
        ctx.fillStyle = 'rgba(124,58,237,0.14)'; ctx.fill();
      });
      // គែងរង្វង់: មើលឃើញ = ដាច់មិនដាច់; មើលមិនឃើញ = ដាច់ៗ
      rings.forEach((rg) => {
        for (let i = 0; i < N; i++) {
          const a = rg.px[i], b = rg.px[(i + 1) % N];
          if (rg.segVis[i]) { ctx.setLineDash([]); ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2.5; line(a, b); }
          else if (st.showHidden) { ctx.setLineDash([5, 4]); ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 1.5; line(a, b); ctx.setLineDash([]); }
        }
      });

      // អ័ក្សកម្ពស់ h, កាំ R (និងទ្រនុង g សម្រាប់កោណ)
      const Obot = proj(rot([0, -hh, 0])), Otop = proj(rot([0, hh, 0]));
      const ptR = proj(rot([r, cone ? -hh : hh, 0]));
      ctx.font = `italic 16px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.setLineDash([6, 4]); ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.5; line(Obot, Otop); ctx.setLineDash([]);
      ctx.fillStyle = '#d97706'; ctx.fillText('h', (Obot.x + Otop.x) / 2 + 12, (Obot.y + Otop.y) / 2);
      const Rfrom = cone ? Obot : Otop;
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.5; line(Rfrom, ptR);
      ctx.fillStyle = '#dc2626'; ctx.fillText('R', (Rfrom.x + ptR.x) / 2, (Rfrom.y + ptR.y) / 2 - 12);
      if (cone) {
        const ptG = proj(rot([r, -hh, 0]));
        ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.5; line(Otop, ptG);
        ctx.fillStyle = '#2563eb'; ctx.fillText('g', (Otop.x + ptG.x) / 2 + 12, (Otop.y + ptG.y) / 2 - 6);
      }
      [Obot, Otop].forEach((q, i) => { if (cone && i === 1) return; ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.arc(q.x, q.y, 3.5, 0, TAU); ctx.fill(); });
      ctx.fillStyle = '#7c3aed';
      [ptR].forEach((q) => { ctx.beginPath(); ctx.arc(q.x, q.y, 3.5, 0, TAU); ctx.fill(); });
      if (cone) { ctx.beginPath(); ctx.arc(Otop.x, Otop.y, 4.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#1f2937'; ctx.fillText('S', Otop.x, Otop.y - 14); }
    }

    const sl = buildSliders(container, specs, () => { draw(); report(); }, labels.sliders);
    const detach = attachRotation(canvas, st, draw);

    const bar = document.createElement('div');
    bar.className = 'fig-controls';
    const mk = (fn) => { const b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', fn); bar.appendChild(b); return b; };
    const bHidden = mk(() => { st.showHidden = !st.showHidden; sync(); draw(); });
    const bReset = mk(() => { st.rx = INIT.rx; st.ry = INIT.ry; st.vx = st.vy = 0; st.showHidden = true; sl.reset(); sync(); draw(); report(); });
    bReset.textContent = labels.reset || 'Reset';
    function sync() { bHidden.textContent = st.showHidden ? (labels.hideHidden || 'Hide hidden edges') : (labels.showHidden || 'Show hidden edges'); }
    sync();
    container.appendChild(bar);
    View3D.cleanup = detach;
    draw();
    report();
  }

  /* ---------- ចុះឈ្មោះ ---------- */
  View3D.register('cuboid', mountCuboid);
  View3D.register('cylinder', (c, h) => mountRound('cylinder', c, h));
  View3D.register('cone', (c, h) => mountRound('cone', c, h));

  GeoLab.extendI18n('km', {
    fig3dLesson: {
      'cuboid': { aria: 'ប្រលេឡេពីប៉ែតកែង (អូសបង្វិលបាន)', sliders: { l: 'បណ្តោយ l', w: 'ទទឹង w', h: 'កម្ពស់ h' } },
      'cylinder': { aria: 'ស៊ីឡាំង (អូសបង្វិលបាន)', sliders: { R: 'កាំ R', h: 'កម្ពស់ h' } },
      'cone': { aria: 'កោណ (អូសបង្វិលបាន)', sliders: { R: 'កាំ R', h: 'កម្ពស់ h' } }
    }
  });

  /* ---------- មេរៀន ---------- */
  GeoLab.registerLesson({
    id: 'cuboid', section: '3d', category: 'prism', grade: { from: 8, to: 12 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ទាញស្លាយឌើរ l, w, h ឱ្យបានមាឌ $V = 24$' }, test: (r) => r.V === 24 },
      { text: { km: 'ទាញស្លាយឌើរឱ្យ $l = w = h$ ដើម្បីក្លាយជាគូប' }, test: (r) => r.l === r.w && r.w === r.h }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមស្លាយឌើរ',
        hint: 'អូសស្លាយឌើរ l, w, h ហើយអូសរូបបង្វិលដើម្បីសង្កេត',
        rows: [
          { key: 'l', label: 'បណ្តោយ l', unit: ' ឯកតា' }, { key: 'w', label: 'ទទឹង w', unit: ' ឯកតា' }, { key: 'h', label: 'កម្ពស់ h', unit: ' ឯកតា' },
          { key: 'S', label: 'ក្រឡាផ្ទៃសរុប S' }, { key: 'V', label: 'មាឌ V' }, { key: 'd', label: 'អង្កត់ទ្រូងក្នុង d' }
        ],
        notes: ['ពេល $l = w = h$ ប្រលេឡេពីប៉ែតកែងក្លាយជាគូប៖ $S = 6a^2$ និង $V = a^3$']
      }
    },
    text: {
      km: {
        title: 'ប្រលេឡេពីប៉ែតកែង (Cuboid)',
        intro: 'ប្រលេឡេពីប៉ែតកែងមានមុខ ៦ ជាចតុកោណកែង មានវិមាត្រ បណ្តោយ l ទទឹង w និងកម្ពស់ h។ ចូរអូសស្លាយឌើរ ហើយសង្កេតក្រឡាផ្ទៃ និងមាឌ។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'អូសស្លាយឌើរ l, w, h ដើម្បីប្តូរទំហំ ហើយអូសរូបបង្វិល (mouse, ម្រាមដៃ ឬព្រួញ)។',
          'អានក្រឡាផ្ទៃសរុប $S = 2$(lw + lh + wh) និងមាឌ V = lwh ក្នុងប្រអប់តម្លៃ។',
          'សង្កេតអង្កត់ទ្រូងក្នុង $d = \\sqrt{l^2 + w^2 + h^2}$ ហើយសាកទាញឱ្យ $l = w = h$ ដើម្បីបានគូប។'
        ],
        property: 'លក្ខណៈ៖ មុខទល់មុខស្មើគ្នា ជ្រុងទាំង ១២ ចែកជា ៣ ក្រុមស្មើគ្នា (l, w, h) ហើយអង្កត់ទ្រូងក្នុងទាំង ៤ ស្មើគ្នា។',
        facts: [
          ['ចំនួនមុខ / ជ្រុង / កំពូល', '៦ / ១២ / ៨'],
          ['ក្រឡាផ្ទៃសរុប S', '2(lw + lh + wh)'],
          ['មាឌ V', '$l \\times w \\times h$'],
          ['អង្កត់ទ្រូងក្នុង d', '$\\sqrt{l^2 + w^2 + h^2}$'],
          ['ករណី $l = w = h$', 'គូប៖ $S = 6a^2,\\ V = a^3$']
        ],
        summary: [
          '$S = 2$(lw + lh + wh) និង V = lwh។',
          'អង្កត់ទ្រូងក្នុង $d = \\sqrt{l^2 + w^2 + h^2}$ (ពីតាហ្គ័រពីរដង)។',
          'ឧទាហរណ៍ $l = 3,\\ w = 2,\\ h = 2$៖ $S = 2(6 + 6 + 4) = 32,\\ V = 12,\\ d = \\sqrt{17} \\approx 4.12$។'
        ],
        realLife: 'ប្រអប់ក្រដាសកាតុង ទូរទឹកកក និងឥដ្ឋសំណង់មានរាងប្រលេឡេពីប៉ែតកែង ហើយមាឌប្រាប់ថាវាផ្ទុកបានប៉ុន្មាន។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'cylinder', section: '3d', category: 'revolution', grade: { from: 8, to: 12 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ទាញស្លាយឌើរឱ្យ $R = 3$ និង $h = 4$ ហើយសង្កេតមាឌ $36\\pi \\approx 113.1$' }, test: (r) => r.R === 3 && r.h === 4 },
      { text: { km: 'ទាញស្លាយឌើរឱ្យ $h = 2R$ (កម្ពស់ស្មើអង្កត់ផ្ចិត)' }, test: (r) => r.h === 2 * r.R }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមស្លាយឌើរ',
        hint: 'អូសស្លាយឌើរ R, h ហើយអូសរូបបង្វិលដើម្បីសង្កេត',
        rows: [
          { key: 'R', label: 'កាំ R', unit: ' ឯកតា' }, { key: 'h', label: 'កម្ពស់ h', unit: ' ឯកតា' },
          { key: 'Sside', label: 'ក្រឡាផ្ទៃខាង' }, { key: 'S', label: 'ក្រឡាផ្ទៃសរុប S' }, { key: 'V', label: 'មាឌ V' }
        ],
        notes: ['ក្រឡាផ្ទៃសរុប = ក្រឡាផ្ទៃខាង + ក្រឡាផ្ទៃបាតពីរ $(2\\pi R^2)$']
      }
    },
    text: {
      km: {
        title: 'ស៊ីឡាំង (Cylinder)',
        intro: 'ស៊ីឡាំងមានបាតរង្វង់ពីរស្របគ្នា កាំ R និងកម្ពស់ h ជាចម្ងាយរវាងបាតទាំងពីរ។ ចូរអូសស្លាយឌើរ R, h ហើយបង្វិលរូប។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'អូសស្លាយឌើរ R និង h ហើយមើលកាំ (ក្រហម) និងកម្ពស់ (ទឹកក្រូច) ប្តូរលើរូប។',
          'អានក្រឡាផ្ទៃខាង $2\\pi Rh$ ក្រឡាផ្ទៃសរុប $2\\pi R(R + h)$ និងមាឌ $\\pi R^2h$។',
          'បង្វិលរូប ហើយសង្កេតគែងរង្វង់ខាងក្រោយ (ដាច់ៗ) និងបាតអេលីបលើ/ក្រោម។'
        ],
        property: 'លក្ខណៈ៖ ក្រឡាផ្ទៃខាងរបស់ស៊ីឡាំងគ្រាន់តែជាចតុកោណកែងពេលលាតចេញ មានបណ្តោយ $2\\pi R$ និងទទឹង h។',
        facts: [
          ['ក្រឡាផ្ទៃខាង', '$2\\pi Rh$'],
          ['ក្រឡាផ្ទៃបាតមួយ', '$\\pi R^2$'],
          ['ក្រឡាផ្ទៃសរុប S', '$2\\pi R(R + h)$'],
          ['មាឌ V', '$\\pi R^2h$'],
          ['ពេល $h = 2R$', '$S = 6\\pi R^2,\\ V = 2\\pi R^3$']
        ],
        summary: [
          'S_ខាង = $2\\pi Rh$ ហើយ $S = 2\\pi R^2 + 2\\pi Rh = 2\\pi R(R + h)$។',
          '$V = \\pi R^2h$ (ក្រឡាផ្ទៃបាត × កម្ពស់)។',
          'ឧទាហរណ៍ $R = 3,\\ h = 4$៖ S_ខាង = $24\\pi \\approx 75.40,\\ S = 42\\pi \\approx 131.95,\\ V = 36\\pi \\approx 113.10$។'
        ],
        realLife: 'កំប៉ុងភេសជ្ជៈ ធុងទឹក និងបំពង់ទឹកមានរាងស៊ីឡាំង។ មាឌ $\\pi R^2h$ ប្រាប់ថាវាផ្ទុកទឹកបានប៉ុន្មាន។'
      }
    }
  });

  GeoLab.registerLesson({
    id: 'cone', section: '3d', category: 'revolution', grade: { from: 8, to: 12 },
    track: 'core', revealTheory: true,
    challenges: [
      { text: { km: 'ទាញស្លាយឌើរឱ្យ $R = 3$ និង $h = 4$ ហើយសង្កេតទ្រនុង $g = 5$ (ពីតាហ្គ័រ)' }, test: (r) => r.R === 3 && r.h === 4 },
      { text: { km: 'ទាញស្លាយឌើរឱ្យមាឌ $V \\ge 50$' }, test: (r) => r.V >= 50 }
    ],
    live: {
      km: {
        heading: 'តម្លៃប្រែប្រួលតាមស្លាយឌើរ',
        hint: 'អូសស្លាយឌើរ R, h ហើយអូសរូបបង្វិលដើម្បីសង្កេត',
        rows: [
          { key: 'R', label: 'កាំ R', unit: ' ឯកតា' }, { key: 'h', label: 'កម្ពស់ h', unit: ' ឯកតា' }, { key: 'g', label: 'ទ្រនុង g' },
          { key: 'Sside', label: 'ក្រឡាផ្ទៃខាង' }, { key: 'S', label: 'ក្រឡាផ្ទៃសរុប S' }, { key: 'V', label: 'មាឌ V' }
        ],
        notes: ['$g^2 = R^2 + h^2$ (ត្រីកោណកែងដែលមានជ្រុង R, h និងអ៊ីប៉ូតេនុស g)']
      }
    },
    text: {
      km: {
        title: 'កោណ (Cone)',
        intro: 'កោណមានបាតជារង្វង់កាំ R កំពូល S និងកម្ពស់ h។ ទ្រនុង g ជាចម្ងាយពីកំពូលដល់ចំណុចណាមួយលើរង្វង់បាត។ ចូរអូសស្លាយឌើរ R, h ហើយបង្វិលរូប។',
        stepsTitle: 'របៀបសង្កេត',
        steps: [
          'អូសស្លាយឌើរ R និង h ហើយមើលកាំ (ក្រហម) កម្ពស់ (ទឹកក្រូច) និងទ្រនុង g (ខៀវ)។',
          'ពិនិត្យ $g = \\sqrt{R^2 + h^2}$ ជាអ៊ីប៉ូតេនុសនៃត្រីកោណកែងដែលមានជ្រុង R និង h។',
          'អានក្រឡាផ្ទៃខាង $\\pi Rg$ ក្រឡាផ្ទៃសរុប $\\pi R(R + g)$ និងមាឌ $\\frac{1}{3}\\pi R^2h$។'
        ],
        property: 'លក្ខណៈ៖ មាឌនៃកោណស្មើមួយភាគបីនៃមាឌស៊ីឡាំងដែលមានបាត និងកម្ពស់ដូចគ្នា $(V = \\frac{1}{3}\\pi R^2h)$។',
        facts: [
          ['ទ្រនុង g', '$\\sqrt{R^2 + h^2}$'],
          ['ក្រឡាផ្ទៃខាង', '$\\pi Rg$'],
          ['ក្រឡាផ្ទៃសរុប S', '$\\pi R(R + g)$'],
          ['មាឌ V', '$\\frac{1}{3}\\pi R^2h$'],
          ['$R = 3,\\ h = 4$', '$g = 5$ (ត្រីកោណ 3–4–5)']
        ],
        summary: [
          '$g^2 = R^2 + h^2$ ហើយ S_ខាង = $\\pi Rg$។',
          '$S = \\pi R^2 + \\pi Rg = \\pi R(R + g)$ និង $V = \\frac{1}{3}\\pi R^2h$។',
          'ឧទាហរណ៍ $R = 3,\\ h = 4$៖ $g = 5$, S_ខាង = $15\\pi \\approx 47.12,\\ S = 24\\pi \\approx 75.40,\\ V = 12\\pi \\approx 37.70$។'
        ],
        realLife: 'មួករាងកោណ កោណចរាចរណ៍ និងរូបភ្នំភ្លើងមានរាងកោណ។ ក្រឡាផ្ទៃខាងប្រាប់ថាត្រូវប្រើក្រដាស ឬក្រណាត់ប៉ុន្មាន។'
      }
    }
  });

  /* ---------- English (EN) ---------- */
  GeoLab.extendI18n('en', {
    fig3dLesson: {
      'cuboid': { aria: 'Cuboid (drag to rotate)', sliders: { l: 'Length l', w: 'Width w', h: 'Height h' } },
      'cylinder': { aria: 'Cylinder (drag to rotate)', sliders: { R: 'Radius R', h: 'Height h' } },
      'cone': { aria: 'Cone (drag to rotate)', sliders: { R: 'Radius R', h: 'Height h' } }
    }
  });

  GeoLab.extendLesson('en', 'cuboid', {
    challenges: [
      'Drag the sliders l, w, h to obtain a volume $V = 24$',
      'Drag the sliders so that $l = w = h$ and the cuboid becomes a cube'
    ],
    live: {
      heading: 'Values change with the sliders',
      hint: 'Drag the sliders l, w, h and rotate the figure to observe',
      rows: [
        { key: 'l', label: 'Length l', unit: ' units' }, { key: 'w', label: 'Width w', unit: ' units' }, { key: 'h', label: 'Height h', unit: ' units' },
        { key: 'S', label: 'Total surface area S' }, { key: 'V', label: 'Volume V' }, { key: 'd', label: 'Space diagonal d' }
      ],
      notes: ['When $l = w = h$ the cuboid becomes a cube: $S = 6a^2$ and $V = a^3$']
    },
    text: {
      title: 'Cuboid',
      intro: 'A cuboid has 6 rectangular faces with dimensions length l, width w and height h. Drag the sliders and observe the surface area and the volume.',
      stepsTitle: 'How to observe',
      steps: [
        'Drag the sliders l, w, h to change the size, and drag the figure to rotate it (mouse, finger or arrow keys).',
        'Read the total surface area $S = 2$(lw + lh + wh) and the volume V = lwh in the values box.',
        'Observe the space diagonal $d = \\sqrt{l^2 + w^2 + h^2}$ and try $l = w = h$ to obtain a cube.'
      ],
      property: 'Property: opposite faces are equal, the 12 edges fall into 3 groups of equal length (l, w, h), and the 4 space diagonals are equal.',
      facts: [
        ['Faces / edges / vertices', '$\\frac{\\frac{6}{12}}{8}$'],
        ['Total surface area S', '2(lw + lh + wh)'],
        ['Volume V', '$l \\times w \\times h$'],
        ['Space diagonal d', '$\\sqrt{l^2 + w^2 + h^2}$'],
        ['Case $l = w = h$', 'cube: $S = 6a^2,\\ V = a^3$']
      ],
      summary: [
        '$S = 2$(lw + lh + wh) and V = lwh.',
        'The space diagonal $d = \\sqrt{l^2 + w^2 + h^2}$ (Pythagoras twice).',
        'Example $l = 3,\\ w = 2,\\ h = 2$: $S = 2(6 + 6 + 4) = 32,\\ V = 12,\\ d = \\sqrt{17} \\approx 4.12$.'
      ],
      realLife: 'Cardboard boxes, refrigerators and bricks are cuboids, and the volume tells how much each can hold.'
    }
  });

  GeoLab.extendLesson('en', 'cylinder', {
    challenges: [
      'Drag the sliders to $R = 3$ and $h = 4$ and observe the volume $36\\pi \\approx 113.1$',
      'Drag the sliders so that $h = 2R$ (the height equals the diameter)'
    ],
    live: {
      heading: 'Values change with the sliders',
      hint: 'Drag the sliders R, h and rotate the figure to observe',
      rows: [
        { key: 'R', label: 'Radius R', unit: ' units' }, { key: 'h', label: 'Height h', unit: ' units' },
        { key: 'Sside', label: 'Lateral surface area' }, { key: 'S', label: 'Total surface area S' }, { key: 'V', label: 'Volume V' }
      ],
      notes: ['Total surface area = lateral area + the two bases $(2\\pi R^2)$']
    },
    text: {
      title: 'Cylinder',
      intro: 'A cylinder has two parallel circular bases of radius R, and the height h is the distance between them. Drag the sliders R, h and rotate the figure.',
      stepsTitle: 'How to observe',
      steps: [
        'Drag the sliders R and h and watch the radius (red) and the height (orange) change on the figure.',
        'Read the lateral area $2\\pi Rh$, the total surface area $2\\pi R(R + h)$ and the volume $\\pi R^2h$.',
        'Rotate the figure and observe the hidden back edges (dashed) and the elliptical top and bottom faces.'
      ],
      property: 'Property: when unrolled, the lateral surface of a cylinder is a rectangle of length $2\\pi R$ and width h.',
      facts: [
        ['Lateral surface area', '$2\\pi Rh$'],
        ['Area of one base', '$\\pi R^2$'],
        ['Total surface area S', '$2\\pi R(R + h)$'],
        ['Volume V', '$\\pi R^2h$'],
        ['When $h = 2R$', '$S = 6\\pi R^2,\\ V = 2\\pi R^3$']
      ],
      summary: [
        '$S_{\\text{lateral}} = 2\\pi Rh$ and $S = 2\\pi R^2 + 2\\pi Rh = 2\\pi R(R + h)$.',
        '$V = \\pi R^2h$ (base area × height).',
        'Example $R = 3,\\ h = 4$: $S_{\\text{lateral}} = 24\\pi \\approx 75.40,\\ S = 42\\pi \\approx 131.95,\\ V = 36\\pi \\approx 113.10$.'
      ],
      realLife: 'Drink cans, water tanks and pipes are cylinders. The volume $\\pi R^2h$ tells how much water they hold.'
    }
  });

  GeoLab.extendLesson('en', 'cone', {
    challenges: [
      'Drag the sliders to $R = 3$ and $h = 4$ and observe the slant height $g = 5$ (Pythagoras)',
      'Drag the sliders so that the volume $V \\ge 50$'
    ],
    live: {
      heading: 'Values change with the sliders',
      hint: 'Drag the sliders R, h and rotate the figure to observe',
      rows: [
        { key: 'R', label: 'Radius R', unit: ' units' }, { key: 'h', label: 'Height h', unit: ' units' }, { key: 'g', label: 'Slant height g' },
        { key: 'Sside', label: 'Lateral surface area' }, { key: 'S', label: 'Total surface area S' }, { key: 'V', label: 'Volume V' }
      ],
      notes: ['$g^2 = R^2 + h^2$ (a right-angled triangle with legs R, h and hypotenuse g)']
    },
    text: {
      title: 'Cone',
      intro: 'A cone has a circular base of radius R, an apex S and a height h. The slant height g is the distance from the apex to any point on the base circle. Drag the sliders R, h and rotate the figure.',
      stepsTitle: 'How to observe',
      steps: [
        'Drag the sliders R and h and watch the radius (red), the height (orange) and the slant height g (blue).',
        'Check that $g = \\sqrt{R^2 + h^2}$ is the hypotenuse of the right-angled triangle with legs R and h.',
        'Read the lateral area $\\pi Rg$, the total surface area $\\pi R(R + g)$ and the volume $\\frac{1}{3}\\pi R^2h$.'
      ],
      property: 'Property: the volume of a cone is one third of the volume of the cylinder with the same base and height $(V = \\frac{1}{3}\\pi R^2h)$.',
      facts: [
        ['Slant height g', '$\\sqrt{R^2 + h^2}$'],
        ['Lateral surface area', '$\\pi Rg$'],
        ['Total surface area S', '$\\pi R(R + g)$'],
        ['Volume V', '$\\frac{1}{3}\\pi R^2h$'],
        ['$R = 3,\\ h = 4$', '$g = 5$ (a 3–4–5 triangle)']
      ],
      summary: [
        '$g^2 = R^2 + h^2$ and $S_{\\text{lateral}} = \\pi Rg$.',
        '$S = \\pi R^2 + \\pi Rg = \\pi R(R + g)$ and $V = \\frac{1}{3}\\pi R^2h$.',
        'Example $R = 3,\\ h = 4$: $g = 5,\\ S_{\\text{lateral}} = 15\\pi \\approx 47.12,\\ S = 24\\pi \\approx 75.40,\\ V = 12\\pi \\approx 37.70$.'
      ],
      realLife: 'Party hats, traffic cones and volcanoes are cones. The lateral area tells how much paper or fabric is needed.'
    }
  });
})();
