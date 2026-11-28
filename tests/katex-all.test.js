/* តេស្ត KaTeX ទូទាំង ២៨ មេរៀន (KM + EN): គ្មាន $ ឆៅ, គ្មាន KaTeX parse error, គ្មាន NaN, គ្មានអក្សរខ្មែរក្នុង EN
   ដំណើរការដោយ tests/run-katex.sh (បញ្ចូល hook កត់ត្រាអត្ថបទមេរៀនទាំងអស់ក្រោម app.js ជា window.__rec) */
(function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const KH = /[ក-៿᧠-᧿]/;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  Element.prototype.setPointerCapture = function () {};
  const lessons = GeoLab.lessons;
  const rawDollar = (el) => /\$/.test(el.textContent);
  const errs = (el) => el.querySelectorAll('.katex-error').length;

  ok(lessons.length === 28, 'the app has 28 lessons (' + lessons.length + ')');
  ok(typeof window.renderMathInContainer === 'function' && typeof window.renderMathTex === 'function' && typeof window.MathTexify === 'object', 'renderMathInContainer / renderMathTex / MathTexify are available');
  ok(!!window.katex && /vendor\/katex/.test(Array.from(document.scripts).map((s) => s.src).join(' ')), 'KaTeX is loaded from the local vendor/katex/ folder (offline-ready)');
  ok($$('link[href="vendor/katex/katex.min.css"]').length === 1, 'local katex.min.css is linked');

  /* ---------- A. ខ្សែអត្ថបទទាំងអស់ដែលចុះបញ្ជី (texts of every lesson, KM + EN) ---------- */
  const EXC = /figToggle|fig3dLesson|figAria|\.key$|\.unit$|\.id$/;
  const UI = (window.__rec || []).filter(([k]) => !EXC.test(k.split('|')[1]) && /\.(text|live|challenges|quiz)/.test(k.split('|')[1].replace(/^[^.]*/, '')));
  ok(UI.length > 2000, 'recorded ' + UI.length + ' lesson strings to check');
  const dollars = UI.filter(([, s]) => s.indexOf('$') >= 0);
  ok(dollars.length > 500, dollars.length + ' strings contain $…$ LaTeX');
  const unbalanced = dollars.filter(([, s]) => (s.match(/\$/g) || []).length % 2 !== 0);
  ok(unbalanced.length === 0, 'every string has balanced $ delimiters' + (unbalanced.length ? ' → ' + unbalanced.slice(0, 3).map((x) => x[1]).join(' | ') : ''));
  const scratch = document.createElement('div'); document.body.appendChild(scratch);
  let leftover = [], bad = [], khInEn = [];
  dollars.forEach(([k, s]) => {
    scratch.innerHTML = ''; scratch.textContent = s; window.renderMathInContainer(scratch);
    if (errs(scratch)) bad.push(s);
    if (/\$/.test(scratch.textContent.replace(/\\\$/g, ''))) leftover.push(s);
  });
  ok(bad.length === 0, 'no KaTeX parse errors in any lesson string' + (bad.length ? ' → ' + bad.slice(0, 3).join(' | ') : ''));
  ok(leftover.length === 0, 'no raw $ left after rendering any lesson string' + (leftover.length ? ' → ' + leftover.slice(0, 3).join(' | ') : ''));
  scratch.remove();
  const enStrings = UI.filter(([k]) => /^(extendLesson:en|i18n:en)/.test(k));
  khInEn = enStrings.filter(([, s]) => KH.test(s));
  ok(enStrings.length > 1000 && khInEn.length === 0, 'EN strings contain no Khmer (' + enStrings.length + ' checked)' + (khInEn.length ? ' → ' + khInEn[0][1] : ''));

  /* ---------- B. បើកមេរៀននីមួយៗ ទាំង KM និង EN ---------- */
  const open = (l) => {
    $(`#section-tabs button[data-section="${l.section}"]`).click();
    $('#category-pills button[data-category="all"]').click();
    $(`#lesson-list button[data-lesson="${l.id}"]`).click();
  };
  const modeCtl = () => $('#figure-pane > .mode-select-wrap > select') || null;
  const modeBtns = () => $$('#figure-pane > .mode-switch > button');
  const setMode = (i) => { const s = modeCtl(); if (s) { s.selectedIndex = i; s.dispatchEvent(new Event('change', { bubbles: true })); } else modeBtns()[i].click(); };
  const nModes = () => (modeCtl() ? modeCtl().options.length : modeBtns().length);
  const pageProblems = (tag) => {
    const regions = [$('#text-pane'), $('#lesson-list'), $('#figure-pane')];
    regions.forEach((r) => {
      const name = r.id;
      const t = r.textContent;
      if (rawDollar(r)) bad.push(`${tag} ${name}: raw $ → ${(t.match(/.{0,25}\$.{0,25}/) || [''])[0]}`);
      if (errs(r)) bad.push(`${tag} ${name}: .katex-error`);
      if (/NaN|undefined|Infinity/.test($$('#text-pane .live [id^="v-"]').filter((s) => s.closest('tr').style.display !== 'none').map((s) => s.textContent).join(' ')) && name === 'text-pane') bad.push(`${tag}: NaN/undefined in live values`);
    });
  };
  ['km', 'en'].forEach((lang) => {
    $(`.lang-switch button[data-lang="${lang}"]`).click();
    bad = []; let khLeak = [], withMath = 0, katexCount = 0;
    lessons.forEach((l) => {
      open(l);
      const tag = `${lang} ${l.id}`;
      pageProblems(tag + ' (initial)');
      if ($('#text-pane .katex')) withMath++;
      katexCount += $$('#text-pane .katex, #lesson-list .katex').length;
      // ជួរ live ទាំងអស់ត្រូវមានតម្លៃ ហើយមិនមាន NaN: ដើរតាមរបៀបទាំងអស់
      const n = nModes();
      for (let i = 0; i < n; i++) { setMode(i); pageProblems(`${tag} mode ${i + 1}`); }
      // quiz: ចុចជម្រើសខុស រួចត្រូវ → បង្ហាញការពន្យល់ (render KaTeX)
      const opts = $$('#quiz-box .quiz-opt');
      if (opts.length) {
        const Q = null; opts[0].click(); opts.length > 1 && $$('#quiz-box .quiz-opt')[1].click(); $$('#quiz-box .quiz-opt')[2] && $$('#quiz-box .quiz-opt')[2].click();
        pageProblems(tag + ' (quiz)');
        const box = $('#quiz-box'); if (rawDollar(box)) bad.push(tag + ' quiz raw $');
      }
      if (lang === 'en') {
        const txt = $('#figure-pane').textContent + ' ' + $$('#figure-pane [aria-label]').map((s) => s.getAttribute('aria-label')).join(' ') + ' ' + $('#text-pane').innerText + ' ' + $('#lesson-list').innerText;
        if (KH.test(txt)) khLeak.push(`${l.id}: ${(txt.match(/.{0,20}[ក-៿]+.{0,20}/) || [''])[0]}`);
      }
    });
    ok(bad.length === 0, `${lang.toUpperCase()}: all 28 lessons × all modes — no raw $, no .katex-error, no NaN` + (bad.length ? ' → ' + bad.slice(0, 5).join(' | ') : ''));
    ok(withMath >= 20, `${lang.toUpperCase()}: ${withMath}/28 lessons show rendered KaTeX in the text pane (${katexCount} formulas)`);
    if (lang === 'en') ok(khLeak.length === 0, 'EN: no Khmer characters left on any of the 28 lessons' + (khLeak.length ? ' → ' + khLeak.slice(0, 3).join(' | ') : ''));
  });

  /* ---------- C. ប្តូរភាសាកំពុងបើកមេរៀន: render ឡើងវិញ ---------- */
  open(lessons.find((l) => l.id === 'pythagoras')); $('.lang-switch button[data-lang="km"]').click();
  const f0 = $$('#text-pane .math-tex').length; $('.lang-switch button[data-lang="en"]').click(); const f1 = $$('#text-pane .math-tex').length;
  ok(f0 > 3 && f1 > 3 && !rawDollar($('#text-pane')), `language switch re-renders formulas (KM ${f0} → EN ${f1})`);
  $('.lang-switch button[data-lang="km"]').click();

  /* ---------- D. Projector Mode ---------- */
  open(lessons.find((l) => l.id === 'trig-ratios')); $('#projector-btn').click();
  ok(document.body.classList.contains('projector') && $$('#text-pane .katex').length > 5 && getComputedStyle($('#text-pane .math-tex .katex')).fontSize !== '', 'Projector Mode keeps KaTeX formulas');
  $('#projector-exit').click();

  /* ---------- E. renderMathInContainer: ឥរិយាបថ ---------- */
  { const d = document.createElement('div'); d.innerHTML = 'ក $a^2 + b^2 = c^2$ ខ $$\\frac{1}{2}$$ គ 5 $ និង ១០ ៛'; window.renderMathInContainer(d);
    ok(d.querySelectorAll('.math-tex').length === 2 && d.querySelectorAll('.math-display').length === 1 && /ក .* ខ .* គ/.test(d.textContent.replace(/\s+/g, ' ')), 'delimiters: $…$ inline, $$…$$ display, a lone $ stays text, Khmer text untouched'); }
  { const d = document.createElement('div'); d.textContent = '$\\badcommand{x}$'; window.renderMathInContainer(d); ok(!!d.querySelector('.katex-error, .katex'), 'invalid TeX does not throw (rendered as an error span)'); }
  { const html = window.renderMathTex('\\frac{\\sqrt{3}}{2}'); ok(/class="katex"/.test(html) && /sqrt|√/.test(html), 'renderMathTex renders stacked fractions and radicals'); }
  { const M = window.MathTexify.convert; ok(M('a ÷ sin A = 2R') === '$\\frac{a}{\\sin A} = 2R$' && M('h = a√3/2') === '$h = \\frac{a\\sqrt{3}}{2}$' && M('V = ⅓πR²h') === '$V = \\frac{1}{3}\\pi R^2h$' && M('សួស្តី ១២៣') === 'សួស្តី ១២៣' && M('Pythagoras’ theorem') === 'Pythagoras’ theorem', 'MathTexify converts formulas and leaves prose / Khmer untouched'); }

  ok(window.__errors.length === 0, 'no uncaught JS errors: ' + window.__errors.join(' | '));
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + `\nSUMMARY: ${out.length - fails}/${out.length} passed, ${fails} failed`;
  document.body.appendChild(pre);
})();
