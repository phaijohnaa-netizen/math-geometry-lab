/* តេស្ត Dashboard: ច្រោះថ្នាក់, ចំនួនត្រឹមត្រូវ, Quick Search, icon, ✓, KM/EN — ដំណើរការដោយ tests/run-nav.sh */
(async function () {
  const out = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; out.push((c ? 'PASS ' : 'FAIL ') + m); };
  const KH = /[ក-៿᧠-᧿]/;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const num = (s) => parseInt(String(s).replace(/[០-៩]/g, (d) => '០១២៣៤៥៦៧៨៩'.indexOf(d)).replace(/\D/g, ''), 10);
  const lessons = window.GeoLab.lessons, total = lessons.length;
  const gradeBtn = (g) => $(`#grade-tabs button[data-grade="${g}"]`);
  const pillCount = (c) => num($(`#category-pills button[data-category="${c}"] .count`).textContent);
  const cats = () => $$('#category-pills button[data-category]').map((b) => b.dataset.category).filter((c) => c !== 'all');
  const listN = () => $$('#lesson-items button[data-lesson]').length;
  const search = (q) => { const i = $('#lesson-search'); i.value = q; i.dispatchEvent(new Event('input', { bubbles: true })); };
  const ids = () => $$('#lesson-items button[data-lesson]').map((b) => b.dataset.lesson);

  try {
    ok(total === 48, 'registry has 48 lessons: ' + total);
    ok($$('.dash-row').length === 2 && !!$('.dash-row-1 #grade-tabs') && !!$('.dash-row-2 #category-pills'), 'dashboard has 2 rows');
    ok($$('#grade-tabs button').length === 5 && !!$('.dash-row-1 #projector-btn') && !!$('.dash-row-1 .lang-switch') && !!$('.dash-row-1 #progress-reset'), 'row 1: 5 grade buttons + projector + lang + reset');
    ok($$('#category-pills button svg.ico').length === cats().length + 1, 'every topic chip has an SVG icon');

    ok(pillCount('all') === total && listN() === total, 'All count = ' + total + ' = list length');
    ok(cats().reduce((a, c) => a + pillCount(c), 0) === total, 'topic counts sum to total');
    ok(num($('#progress-text').textContent.split('/')[1]) === total, 'progress denominator = total');
    let gsum = 0;
    for (const g of ['g7', 'g8', 'g9', 'g1012']) {
      gradeBtn(g).click();
      const n = listN(); gsum += n;
      ok(pillCount('all') === n && cats().reduce((a, c) => a + pillCount(c), 0) === n, `${g}: All count ${n} = list = topic sum`);
      ok(n > 0, `${g}: has lessons`);
      if (g === 'g9') ok(n === 7, 'g9 has 7 lessons: ' + n);
      if (g === 'g1012') ok(n === 13, 'g1012 has 13 lessons (including trig-ratios & function-analyzer-g12): ' + n);
      const gk = (l) => { const f = l.grade.from; return f <= 7 ? 'g7' : f === 8 ? 'g8' : f === 9 ? 'g9' : 'g1012'; };
      ok(ids().every((i) => gk(lessons.find((l) => l.id === i)) === g), `${g}: list shows only that grade`);
    }
    ok(gsum === total, 'grade buckets partition all lessons: ' + gsum);
    gradeBtn('all').click();

    $('#category-pills button[data-category="circles"]').click();
    ok(listN() === pillCount('circles'), 'circles filter = chip count');
    $('#category-pills button[data-category="all"]').click();

    search('តាលែស'); ok(listN() >= 1, 'search តាលែស → ' + ids().join(','));
    search('thales'); ok(listN() >= 1, 'search thales (EN) → ' + ids().join(','));
    search('កូស៊ីនុស'); ok(listN() >= 1, 'search កូស៊ីនុស → ' + listN());
    search('cosine'); ok(listN() >= 1, 'search cosine → ' + listN());
    search('ប៉ះ'); ok(listN() >= 1, 'search ប៉ះ → ' + listN());
    search('ពន្លា'); ok(listN() >= 1, 'search ពន្លា → ' + listN());
    search('ពីរ៉ាមីត'); ok(listN() >= 1, 'search ពីរ៉ាមីត → ' + listN());
    search('pyramid'); ok(listN() >= 1, 'search pyramid → ' + listN());
    search('#1'); ok(ids().includes(lessons[0].id), 'search by lesson number #1');
    search('ថ្នាក់ទី ៩'); ok(listN() >= 1, 'search by grade text → ' + listN());
    search('zzzqqq'); ok(listN() === 0 && !!$('#lesson-items .soon-note'), 'no results message');
    ok(pillCount('all') === 0, 'chips count follows search (0)');
    search(''); ok(listN() === total, 'clearing search restores all ' + total);
    search('circle'); gradeBtn('g1012').click();
    ok(ids().every((i) => lessons.find((l) => l.id === i).grade.from >= 10), 'grade + search combine');
    search(''); gradeBtn('all').click();

    localStorage.clear(); $('#progress-reset').click(); $('#progress-reset').click();
    const first = $('#lesson-items button[data-lesson]'); first.click();
    ok(!!first.querySelector('.lesson-ico svg') && !!first.querySelector('.lesson-no') && first.querySelectorAll('.grade-chip').length === 2, 'list item: icon + number + short badges');
    ok(!$('#lesson-items .done-mark'), 'no check mark before completion');
    const n = $$('#text-pane .quiz-opt').length; ok(n > 0, 'lesson has quiz');
    for (let i = 0; i < n && !$('#lesson-items .done-mark'); i++) $$('#text-pane .quiz-opt')[i].click();
    ok(!!$('#lesson-items .done-mark') && /✓/.test($('#lesson-items .done-mark').textContent), 'check mark shown for completed lesson');

    $('.lang-switch button[data-lang="en"]').click(); await wait(50);
    const enText = $$('.dash-row-1 > :not(.lang-switch), .dash-row-2').map((e) => e.innerText).join(' ') + ' ' + $('#lesson-list').innerText + ' ' + $('#lesson-search').placeholder + ' ' + $('#lesson-search').getAttribute('aria-label') + ' ' + $('#grade-tabs').getAttribute('aria-label') + ' ' + $('#category-pills').getAttribute('aria-label');
    ok(!KH.test(enText), 'EN: no Khmer in dashboard/list/placeholder' + (KH.test(enText) ? ' → ' + (enText.match(/.{0,20}[ក-៿]+.{0,10}/) || [''])[0] : ''));
    ok($('#lesson-search').placeholder === 'Search lesson or theorem...', 'EN placeholder');
    search('zzzqqq'); ok(!KH.test($('#lesson-list').innerText), 'EN no-results has no Khmer'); search('');
    $('.lang-switch button[data-lang="km"]').click(); await wait(50);
    ok($('#lesson-search').placeholder === 'ស្វែងរកមេរៀន ឬ ទ្រឹស្តីបទ...', 'KM placeholder');
    ok(!/[A-Za-z]{4,}/.test($('#grade-tabs').innerText + $('#category-pills').innerText), 'KM: no raw English in grade/topic chips');

    /* Sidebar slide in/out (ភាសាបច្ចុប្បន្ន = KM) */
    const nt = document.createElement('style'); nt.textContent = '*{transition:none!important}'; document.head.appendChild(nt);
    const lay = $('.layout'), tg = $('#sidebar-toggle'), cols = () => getComputedStyle(lay).gridTemplateColumns.split(' ')[0];
    ok(!!tg && tg.getAttribute('aria-expanded') === 'true' && !document.body.classList.contains('sidebar-collapsed'), 'sidebar open by default');
    ok(parseFloat(cols()) > 200, 'sidebar column wide when open: ' + cols());
    tg.click(); await wait(100);
    ok(document.body.classList.contains('sidebar-collapsed') && tg.getAttribute('aria-expanded') === 'false', 'toggle collapses sidebar');
    ok(parseFloat(cols()) < 5 && getComputedStyle($('#lesson-list')).visibility === 'hidden', 'sidebar column ~0 and hidden when collapsed: ' + cols());
    ok(KH.test(tg.textContent) && !/[A-Za-z]{3,}/.test(tg.textContent), 'KM toggle label pure Khmer (collapsed)');
    ok(localStorage.getItem('geolab.sidebar') === 'closed', 'sidebar state persisted');
    $('.lang-switch button[data-lang="en"]').click(); await wait(50);
    ok(/Show lessons/.test(tg.textContent) && !KH.test(tg.textContent), 'EN toggle label (collapsed)');
    tg.click(); await wait(100);
    ok(!document.body.classList.contains('sidebar-collapsed') && parseFloat(cols()) > 200, 'toggle reopens sidebar');
    ok(/Hide lessons/.test(tg.textContent), 'EN toggle label (open)');
    $('.lang-switch button[data-lang="km"]').click(); await wait(50);

    /* Direct Link #hash */
    const tabs = () => $$('#figure-pane > .mode-switch > button');
    window.location.hash = '#thales/2'; await wait(150);
    ok($('#lesson-items button.active').dataset.lesson === 'thales', 'hash #thales/2 opens thales');
    ok(tabs()[2].getAttribute('aria-pressed') === 'true', 'hash tab index 2 → Tab 3 active');
    ok(location.hash === '#thales/2', 'hash stays #thales/2: ' + location.hash);
    tabs()[1].click();
    ok(location.hash === '#thales/1', 'switching tab updates hash: ' + location.hash);
    tabs()[0].click();
    ok(location.hash === '#thales', 'Tab 1 → #thales: ' + location.hash);
    const other = lessons.find((l) => l.id !== 'thales').id;
    window.location.hash = '#' + other; await wait(150);
    ok($('#lesson-items button.active').dataset.lesson === other, 'hashchange opens ' + other);
    window.location.hash = '#nope-xyz/9'; await wait(150);
    ok($('#lesson-items button.active').dataset.lesson === other && !/nope/.test(location.hash), 'invalid hash → normal dashboard, no error');
    window.location.hash = '#pythagoras/2'; await wait(150);
    ok($('#lesson-items button.active').dataset.lesson === 'pythagoras-g8' && location.hash === '#pythagoras-g8/2' && tabs()[2].getAttribute('aria-pressed') === 'true', 'old link #pythagoras/2 redirects to #pythagoras-g8/2 (tab 3): ' + location.hash);
    window.location.hash = '#thales'; await wait(150);
    window.location.hash = '#pythagoras'; await wait(150);
    ok($('#lesson-items button.active').dataset.lesson === 'pythagoras-g8' && location.hash === '#pythagoras-g8', 'old link #pythagoras redirects to #pythagoras-g8: ' + location.hash);
    ok(!GeoLab.lessons.find((l) => l.id === 'pythagoras') && !!GeoLab.lessons.find((l) => l.id === 'pythagoras-g8'), 'old pythagoras lesson removed, pythagoras-g8 kept');
    window.location.hash = '#thales/99'; await wait(150);
    ok($('#lesson-items button.active').dataset.lesson === 'thales' && location.hash === '#thales', 'out-of-range tab → tab 1');
    // deep link ត្រូវនៅដើរ ទោះ Sidebar បិទ និងបំបែកថ្នាក់ក៏ដោយ
    gradeBtn('g9').click(); tg.click(); await wait(300);
    window.location.hash = '#thales'; await wait(150);
    ok($('#lesson-items button.active').dataset.lesson === 'thales' && location.hash === '#thales', 'hash works with grade filter + collapsed sidebar');
    tg.click(); await wait(300); gradeBtn('all').click();
    ok(!!$('#copy-link-btn') && /ចម្លងតំណ/.test($('#copy-link-btn').textContent), 'KM copy-link button');
    $('.lang-switch button[data-lang="en"]').click(); await wait(50);
    ok($('#copy-link-btn').textContent === '🔗 Copy Link', 'EN copy-link button');
    let copied = ''; try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: (u) => { copied = u; return Promise.resolve(); } }, configurable: true }); } catch (e) { /* */ }
    $('#copy-link-btn').click(); await wait(300);
    ok(/#thales$/.test(copied), 'copied full URL with hash: ' + copied.slice(-30));
    ok($('#copy-link-btn').textContent === '✓ Copied', 'EN copied message');
    // QR modal
    ok(!!$('#qr-btn') && $('#qr-btn').textContent === 'QR', 'QR button next to copy-link');
    tabs()[1].click(); await wait(100);
    $('#qr-btn').click(); await wait(100);
    ok(!!$('#qr-modal'), 'QR modal opens');
    const cv = $('#qr-modal canvas');
    ok(!!cv && cv.width >= 200 && cv.width === cv.height, 'QR canvas rendered');
    ok(!!cv && cv.getContext('2d').getImageData(Math.floor(cv.width / 2), 0, 1, 1).data[0] === 255 && cv.toDataURL('image/png').length > 500, 'QR has quiet zone + PNG data');
    ok(/Download PNG/.test($('#qr-dl').textContent) && /Close/.test($('#qr-close').textContent), 'EN QR labels');
    ok($('#qr-modal .qr-url').textContent === location.href && /#thales\/1$/.test(location.href), 'QR encodes current href with hash');
    ok($('#qr-modal h3').textContent.length > 0 && /Tab/.test($('#qr-modal .qr-sub').textContent), 'QR shows title + tab');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(50);
    ok(!$('#qr-modal'), 'Esc closes QR modal');
    $('#qr-btn').click(); await wait(50); $('#qr-modal').click(); await wait(50);
    ok(!$('#qr-modal'), 'backdrop click closes QR modal');
    $('#qr-btn').click(); await wait(50); $('#qr-close').click(); await wait(50);
    ok(!$('#qr-modal'), 'Close button closes QR modal');
    tabs()[0].click(); await wait(50);
    $('.lang-switch button[data-lang="km"]').click(); await wait(50);

    $('#projector-btn').click();
    ok(getComputedStyle($('.dash')).display === 'none', 'projector hides dashboard');
    $('#projector-exit').click();
    ok(getComputedStyle($('.dash')).display !== 'none', 'dashboard returns after projector');
    ok((window.__errors || []).length === 0, 'no JS errors ' + (window.__errors || []).join('|'));
  } catch (e) { ok(false, 'EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  const pre = document.createElement('pre'); pre.id = '__result';
  pre.textContent = out.join('\n') + '\n' + (fails ? 'FAIL: ' + fails : 'ALL PASS') + ' (' + out.length + ')';
  document.body.appendChild(pre);
})();
