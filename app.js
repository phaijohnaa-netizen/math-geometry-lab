/* គ្រប់គ្រងកម្មវិធី: ភាសា, ផ្នែក, ក្រុម, មេរៀន, ប្លង់ + window.GeoLab (registry មេរៀន) */
(function () {
  'use strict';

  /* ---------- ទិន្នន័យ i18n (បន្ថែម en តាមក្រោយក្នុង object នេះ) ---------- */
  const I18N = {
    km: {
      appTitle: 'មន្ទីរពិសោធន៍ធរណីមាត្រ',
      sections: {
        '2d': 'សំណង់ 2D (ថ្នាក់ទី ៧–៩)',
        '3d': 'មើល/បង្វិល 3D (ថ្នាក់ទី ១០–១២)'
      },
      lessonsHeading: 'បញ្ជីមេរៀន',
      copyLink: '🔗 ចម្លងតំណ', copied: '✓ បានចម្លង',
      qrBtn: 'QR', qrTab: 'Tab', qrDownload: 'ទាញយក PNG', qrClose: 'បិទ', qrFail: 'មិនអាចបង្កើត QR Code បានទេ',
      stepsHeading: 'ជំហាននៃសំណង់',
      summaryHeading: 'មេរៀនសង្ខេប',
      figureSoon: 'រូបនឹងបង្ហាញនៅទីនេះ',
      digits: '០១២៣៤៥៦៧៨៩',
      gradeLabel: (from, to, kh) => 'ថ្នាក់ទី ' + kh(from) + (to && to !== from ? '–' + kh(to) : ''),
      quizHeading: 'សំណួរផ្ទៀងផ្ទាត់ខ្លី',
      quizWrong: 'មិនទាន់ត្រឹមត្រូវទេ។ សូមពិនិត្យរូប និងប្រអប់តម្លៃ រួចសាកម្តងទៀត!',
      quizRight: '✓ ត្រឹមត្រូវ!',
      progress: { text: 'បានបញ្ចប់ {k} / {n} មេរៀន', reset: 'កំណត់វឌ្ឍនភាពឡើងវិញ', confirm: 'ចុចម្តងទៀតដើម្បីបញ្ជាក់', doneAria: 'បានបញ្ចប់មេរៀននេះ' },
      projector: { enter: 'បញ្ចាំងពេញអេក្រង់', exit: 'ចេញពីរបៀបបញ្ចាំង (Esc)' },
      quiz: {
        'perp-bisector': { q: 'ចំណុចណាមួយលើមេដ្យាទ័រនៃអង្កត់ AB មានលក្ខណៈអ្វី?', options: ['ចម្ងាយពី A និង B ស្មើគ្នា', 'ចម្ងាយពី A ធំជាងចម្ងាយពី B', 'នៅលើអង្កត់ AB តែប៉ុណ្ណោះ'], answer: 0, explain: 'មេដ្យាទ័រជាសំណុំចំណុចដែលមានចម្ងាយស្មើគ្នាពី A និង B។' },
        'angle-bisector': { q: 'កន្លះបន្ទាត់ពុះមុំ ABC ចែកមុំ ABC ជាអ្វី?', options: ['ពីរមុំស្មើគ្នា', 'មុំកែងពីរ', 'មុំរាបមួយ'], answer: 0, explain: '$\\angle ABD = \\angle DBC = \\frac{1}{2}\\ \\angle ABC$។' },
        'circumcircle': { q: 'ផ្ចិតរង្វង់ចារឹកក្រៅត្រីកោណ ជាចំណុចប្រសព្វនៃអ្វី?', options: ['កម្ពស់ទាំងបី', 'មេដ្យាទ័រនៃជ្រុងទាំងបី', 'មេដ្យានទាំងបី'], answer: 1, explain: 'O នៅលើមេដ្យាទ័រនៃគ្រប់ជ្រុង ដូច្នេះ OA = OB = OC។' },
        'cube-view': { q: 'គូបមានមុខ ជ្រុង និងកំពូលប៉ុន្មាន?', options: ['៦ មុខ ១២ ជ្រុង ៨ កំពូល', '៤ មុខ ៦ ជ្រុង ៤ កំពូល', '៨ មុខ ១២ ជ្រុង ៦ កំពូល'], answer: 0, explain: 'កំពូល − ជ្រុង + មុខ = 8 − 12 + 6 = 2។' },
        'pyramid-view': { q: 'ពីរ៉ាមីតមានមាឌ V ស្មើអ្វី?', options: ['ក្រឡាផ្ទៃបាត × កម្ពស់', '$\\frac{1}{2}$ × ក្រឡាផ្ទៃបាត × កម្ពស់', '$\\frac{1}{3}$ × ក្រឡាផ្ទៃបាត × កម្ពស់'], answer: 2, explain: '$V = \\frac{1}{3} \\times S$_បាត × h។' },
        'sphere-view': { q: 'ស្វ៊ែរកាំ R មានក្រឡាផ្ទៃ S ស្មើអ្វី?', options: ['$\\pi R^2$', '(4/3)πR³', '4πR²'], answer: 2, explain: 'S = 4πR² ហើយ V = (4/3)πR³។' },
        'angle-types': { q: 'មុំ $120^{\\circ}$ ជាមុំប្រភេទអ្វី?', options: ['មុំស្រួច', 'មុំទាល', 'មុំលើសរាប'], answer: 1, explain: 'មុំទាលធំជាង $90^{\\circ}$ ប៉ុន្តែតូចជាង $180^{\\circ}$។' },
        'parallel-transversal': { q: 'ពេល $d_{1} \\parallel d_{2}$ មុំឆ្លាស់ក្នុងមានទំនាក់ទំនងអ្វី?', options: ['មានផលបូក $180^{\\circ}$', 'ស្មើគ្នា', 'មានផលបូក $90^{\\circ}$'], answer: 1, explain: 'មុំឆ្លាស់ក្នុងស្មើគ្នា ពេលបន្ទាត់ទាំងពីរស្រប។' },
        'triangle-types': { q: 'ក្នុងត្រីកោណ ∠A = 50° និង ∠B = 60° នោះ ∠C ស្មើប៉ុន្មាន?', options: ['$80^{\\circ}$', '70°', '90°'], answer: 1, explain: '∠C = 180° − 50° − 60° = 70°។' },
        'triangle-centers': { q: 'មេដ្យានទាំង ៣ ក្នុងត្រីកោណកាត់គ្នាត្រង់ចំណុចអ្វី?', options: ['អរតូសង់ H', 'ផ្ចិតរង្វង់ចារឹកក្នុង I', 'ទីប្រជុំទម្ងន់ G'], answer: 2, explain: 'G ចែកមេដ្យាននីមួយៗតាមសមាមាត្រ 2 : 1 ពីកំពូល។' },
        'quad-types': { q: 'ចតុកោណមួយមានជ្រុងទាំង ៤ ស្មើគ្នា ហើយអង្កត់ទ្រូងកែងគ្នា។ វាជារូបអ្វី?', options: ['ចតុកោណកែង (មិនមែនការ៉េ)', 'ចតុកោណស្មើ', 'ចតុកោណព្នាយ'], answer: 1, explain: 'ចតុកោណស្មើមានជ្រុង ៤ ស្មើ ហើយអង្កត់ទ្រូងកែងគ្នា។' },
        'regular-polygon': { q: 'ឆកោណនិយ័តមានមុំក្នុងនីមួយៗស្មើប៉ុន្មាន?', options: ['$108^{\\circ}$', '$135^{\\circ}$', '$120^{\\circ}$'], answer: 2, explain: '$(6 - 2) \\times \\frac{180^{\\circ}}{6} = 120^{\\circ}$។' },
        'circle-angles': { q: 'មុំផ្ចិត ∠AOB = 80° នោះមុំចារឹក ∠APB (ឆ្លុះមើលធ្នូដូចគ្នា) ស្មើប៉ុន្មាន?', options: ['$160^{\\circ}$', '$80^{\\circ}$', '$40^{\\circ}$'], answer: 2, explain: '∠APB = ½ ∠AOB = 40°។' },
        'circle-tangent': { q: 'បន្ទាត់ប៉ះរង្វង់ត្រង់ A ធៀបនឹងកាំ OA?', options: ['ស្រប', 'កែង', 'ធ្វើមុំ $45^{\\circ}$'], answer: 1, explain: 'បន្ទាត់ប៉ះកែងនឹងកាំត្រង់ចំណុចប៉ះ។' },
        'geo-transforms': { q: 'ចំណុច (3, 2) ឆ្លុះធៀបអ័ក្ស y ទៅជាចំណុចអ្វី?', options: ['(3, −2)', '(−3, −2)', '(−3, 2)'], answer: 2, explain: 'ការឆ្លុះធៀបអ័ក្ស y ប្តូរ (x, y) → (−x, y)។' },
        'bearings': { q: 'ទិសដៅពី A ទៅ B គឺ 045° នោះទិសដៅត្រឡប់ពី B ទៅ A ស្មើប៉ុន្មាន?', options: ['135°', '$225^{\\circ}$', '315°'], answer: 1, explain: '045° + 180° = 225°។' },
        'cuboid': { q: 'ប្រលេឡេពីប៉ែតកែងមាន $l = 4,\\ w = 3,\\ h = 2$ នោះមាឌ V ស្មើប៉ុន្មាន?', options: ['9', '52', '24'], answer: 2, explain: '$V = l \\times w \\times h = 4 \\times 3 \\times 2 = 24$។' },
        'cylinder': { q: 'ស៊ីឡាំងកាំ R កម្ពស់ h មានមាឌ V ស្មើអ្វី?', options: ['$2\\pi Rh$', '$\\frac{1}{3}\\pi R^2h$', '$\\pi R^2h$'], answer: 2, explain: 'V = ក្រឡាផ្ទៃបាត × កម្ពស់ = πR²h។' },
        'cone': { q: 'កោណមាន $R = 3$ និង $h = 4$ នោះទ្រនុង g ស្មើប៉ុន្មាន?', options: ['7', '5', '12'], answer: 1, explain: '$g = \\sqrt{3^2 + 4^2} = 5$។' }
      },
      tracks: { core: 'ស្នូល · ក្រសួង', extension: 'បន្ថែម · អន្តរជាតិ' },
      tracksShort: { core: 'ស្នូល', extension: 'បន្ថែម' },
      nav: {
        gradesAria: 'កម្រិតថ្នាក់', topicsAria: 'ប្រធានបទធរណីមាត្រ',
        grades: { all: 'ទាំងអស់', g7: 'ថ្នាក់ទី ៧', g8: 'ថ្នាក់ទី ៨', g9: 'ថ្នាក់ទី ៩', g1012: 'ថ្នាក់ទី ១០–១២' },
        sidebarHide: 'លាក់បញ្ជីមេរៀន', sidebarShow: 'បង្ហាញបញ្ជីមេរៀន',
        searchPlaceholder: 'ស្វែងរកមេរៀន ឬ ទ្រឹស្តីបទ...', searchAria: 'ស្វែងរកមេរៀន',
        noResults: 'រកមិនឃើញមេរៀនត្រូវនឹងពាក្យស្វែងរកទេ', countAria: 'មេរៀន'
      },
      gradeShort: (from, to, kh) => 'ទី' + kh(from) + (to && to !== from ? '–' + kh(to) : ''),
      challenge: {
        heading: 'បេសកកម្មតូច', success: '✓ ជោគជ័យ!',
        next: 'បេសកកម្មបន្ទាប់ ›', allDone: '🎉 អ្នកបានបញ្ចប់បេសកកម្មទាំងអស់!'
      },
      theoryOpen: 'បើកមើលការសន្និដ្ឋាន',
      realLifeHeading: 'ឧទាហរណ៍ជីវិតពិត',
      categoriesHeading: 'ក្រុមមេរៀន',
      categories: {
        all: 'ទាំងអស់',
        'lines-angles': 'មុំ និងបន្ទាត់', triangles: 'ត្រីកោណ', polygons: 'ចតុកោណ និងពហុកោណ',
        circles: 'រង្វង់', transformations: 'បំលែងធរណីមាត្រ', conics: 'ខ្សែកោងកោណិច',
        prism: 'ព្រីស៊ឹម', pyramid: 'ពីរ៉ាមីត', revolution: 'រូបរង្វិល'
      },
      soon: {
        title: 'កំពុងរៀបចំ · ឆាប់ៗនេះ',
        list: 'មិនទាន់មានមេរៀនក្នុងក្រុមនេះទេ',
        text: 'ក្រុមនេះកំពុងត្រូវបានរៀបចំ។ សូមជ្រើសក្រុមផ្សេង ឬត្រឡប់មកវិញឆាប់ៗនេះ។',
        figure: 'ឆាប់ៗនេះ'
      },
      live: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        unit: 'ឯកតា',
        AM: 'AM', MB: 'MB', AB: 'AB',
        equal: 'AM = MB (M ជាចំណុចកណ្តាល)',
        perp: 'មេដ្យាទ័រ ⟂ AB ត្រង់ M គឺ ៩០° ជានិច្ច',
        hint: 'ចាប់ទាញចំណុច A ឬ B លើរូប'
      },
      liveAngle: {
        heading: 'រង្វាស់មុំប្រែប្រួលតាមការទាញ',
        unit: '°',
        ABC: '$\\angle ABC$ (មុំទាំងមូល)', ABD: '$\\angle ABD$', DBC: '$\\angle DBC$',
        equal: '$\\angle ABD = \\angle DBC$ (កន្លះបន្ទាត់ BD ចែកមុំជាពីរស្មើគ្នា)',
        half: '$\\angle ABD = \\angle DBC = \\frac{1}{2}\\ \\angle ABC$ ជានិច្ច',
        hint: 'ចាប់ទាញចំណុច A, B ឬ C លើរូប'
      },
      liveCircle: {
        heading: 'តម្លៃប្រែប្រួលតាមការទាញ',
        hint: 'ចាប់ទាញកំពូល A, B ឬ C លើរូប',
        sides: 'ប្រវែងជ្រុង (ឯកតា)', angles: 'រង្វាស់មុំ', radii: 'ចម្ងាយពីផ្ចិត O (ឯកតា)',
        equal: 'OA = OB = OC = R (O មានចម្ងាយស្មើគ្នាពីកំពូលទាំងបី)',
        note: 'ផ្ចិត O នៅលើមេដ្យាទ័រនៃគ្រប់ជ្រុង'
      },
      figAria: { 'perp-bisector': 'មេដ្យាទ័រនៃអង្កត់ AB', 'angle-bisector': 'កន្លះបន្ទាត់ពុះមុំ ABC', 'circumcircle': 'រង្វង់ចារឹកក្រៅត្រីកោណ ABC' },
      fig3d: {
        aria: 'គូប (អូសបង្វិលបាន)',
        hideLabels: 'លាក់ស្លាកកំពូល', showLabels: 'បង្ហាញស្លាកកំពូល',
        hideHidden: 'លាក់ជ្រុងខាងក្រោយ', showHidden: 'បង្ហាញជ្រុងខាងក្រោយ',
        reset: 'កំណត់ទីតាំងដើម'
      },
      fig3dLesson: {
        'cube-view': { aria: 'គូប (អូសបង្វិលបាន)', sliders: { a: 'ជ្រុង a' } },
        'pyramid-view': {
          aria: 'ពីរ៉ាមីត (អូសបង្វិលបាន)', sliders: { a: 'ជ្រុងបាត a', h: 'កម្ពស់ h' },
          toTriangle: 'ប្តូរទៅបាតត្រីកោណ', toSquare: 'ប្តូរទៅបាតការ៉េ',
          hideHeight: 'លាក់កម្ពស់ h', showHeight: 'បង្ហាញកម្ពស់ h'
        },
        'sphere-view': {
          aria: 'ស្វ៊ែរ (អូសបង្វិលបាន)', sliders: { R: 'កាំ R' },
          hideGrid: 'លាក់ខ្សែក្រឡា', showGrid: 'បង្ហាញខ្សែក្រឡា',
          hideRadius: 'លាក់ផ្ចិត និងកាំ R', showRadius: 'បង្ហាញផ្ចិត និងកាំ R',
          hideEquator: 'លាក់រង្វង់ធំ', showEquator: 'បង្ហាញរង្វង់ធំ'
        }
      },
      factsHeading: 'ចំនួន និងរង្វាស់សំខាន់',
      figToggle: {
        'perp-bisector': {
          modeExplore: '១. រុករក', modeConstruct: '២. សង់ផ្ទាល់',
          construct: {
            aria: 'សង់មេដ្យាទ័រនៃអង្កត់ AB ដោយឈាន និងបន្ទាត់',
            compass: 'ឈាន', ruler: 'បន្ទាត់', square: 'បន្ទាត់កែង', protractor: 'រ៉ាប់ព័រទ័រ',
            drawCircle: 'គូររង្វង់', drawRuler: 'គូសតាមបន្ទាត់', squareLeg1: 'គូសតាមជ្រុង ១', squareLeg2: 'គូសតាមជ្រុង ២', undo: 'ត្រឡប់ក្រោយ', clear: 'លុបទាំងអស់',
            hint1: 'ជំហាន ១៖ ចុច «ឈាន» រួចអូសចុងម្ជុលទៅលើ A និងអូសចុងខ្មៅដៃឱ្យកាំធំជាងកន្លះ AB តែកុំធំពេក (ប្រហែល ¾ នៃ AB) ហើយចុច «គូររង្វង់»។',
            hint2: 'ជំហាន ២៖ អូសចុងម្ជុលទៅលើ B ដោយរក្សាកាំដដែល (កាំមិនប្តូរពេលអូសម្ជុល) ហើយចុច «គូររង្វង់»។ ចំណុចប្រសព្វត្រូវនៅក្នុងផ្ទាំងរូប។',
            hint3: 'ជំហាន ៣៖ ចុច «បន្ទាត់» អូសចុងទាំងពីរទៅលើចំណុចប្រសព្វទាំងពីរ (ចំណុចពណ៌ទឹកក្រូច) ហើយចុច «គូសតាមបន្ទាត់»។',
            hintWrong: 'បន្ទាត់នេះមិនទាន់ជាមេដ្យាទ័រទេ។ ចុច «ត្រឡប់ក្រោយ» ហើយសាកម្តងទៀត៖ រង្វង់ទាំងពីរត្រូវមានកាំស្មើគ្នា និងធំជាងកន្លះ AB។',
            success: '✓ សង់បានត្រឹមត្រូវ! បន្ទាត់នេះកែងនឹង AB (90°) ហើយកាត់ត្រង់ចំណុចកណ្តាល M។'
          }
        },
        'angle-bisector': {
          modeExplore: '១. រុករក', modeConstruct: '២. សង់ផ្ទាល់',
          construct: {
            aria: 'សង់កន្លះបន្ទាត់ពុះមុំ AOB ដោយឈាន និងបន្ទាត់',
            compass: 'ឈាន', ruler: 'បន្ទាត់', square: 'បន្ទាត់កែង', protractor: 'រ៉ាប់ព័រទ័រ',
            drawCircle: 'គូររង្វង់', drawRuler: 'គូសតាមបន្ទាត់', squareLeg1: 'គូសតាមជ្រុង ១', squareLeg2: 'គូសតាមជ្រុង ២', undo: 'ត្រឡប់ក្រោយ', clear: 'លុបទាំងអស់',
            hint1: 'ជំហាន ១៖ ចុច «ឈាន» ដាក់ម្ជុលត្រង់ O ហើយអូសចុងខ្មៅដៃឱ្យកាំប្រហែល ៩០ (ខ្លីជាងជ្រុង OA, OB) រួចចុច «គូររង្វង់» ដើម្បីកាត់ជ្រុង OA និង OB ត្រង់ P និង Q។',
            hint2: 'ជំហាន ២៖ ដាក់ម្ជុលត្រង់ P គូររង្វង់ រួចដាក់ម្ជុលត្រង់ Q គូររង្វង់ដែលមានកាំស្មើគ្នា (ធំជាងកន្លះ PQ) ឱ្យរង្វង់ទាំងពីរកាត់គ្នាត្រង់ R។',
            hint3: 'ជំហាន ៣៖ ចុច «បន្ទាត់» អូសចុងទាំងពីរទៅលើ O និង R (ចំណុចពណ៌ទឹកក្រូច) ហើយចុច «គូសតាមបន្ទាត់» ដើម្បីបានកន្លះបន្ទាត់ពុះមុំ។',
            hintWrong: 'បន្ទាត់នេះមិនទាន់ពុះមុំ AOB ជាពីរស្មើគ្នាទេ។ ចុច «ត្រឡប់ក្រោយ» ហើយសាកម្តងទៀត៖ បន្ទាត់ត្រូវឆ្លងកាត់ O និង R ហើយរង្វង់ពីរត្រង់ P, Q ត្រូវមានកាំស្មើគ្នា។',
            success: '✓ សង់បានត្រឹមត្រូវ! បន្ទាត់ OR ឆ្លងកាត់ O ហើយពុះមុំ AOB ជាពីរស្មើគ្នា។'
          }
        },
        'circumcircle': {
          hideArcs: 'លាក់មេដ្យាទ័រ និងកាំ', showArcs: 'បង្ហាញមេដ្យាទ័រ និងកាំ',
          modeExplore: '១. រុករក', modeConstruct: '២. សង់ផ្ទាល់',
          construct: {
            aria: 'សង់រង្វង់ចារឹកក្រៅត្រីកោណ ABC ដោយឈាន និងបន្ទាត់',
            compass: 'ឈាន', ruler: 'បន្ទាត់', square: 'បន្ទាត់កែង', protractor: 'រ៉ាប់ព័រទ័រ',
            drawCircle: 'គូររង្វង់', drawRuler: 'គូសតាមបន្ទាត់', squareLeg1: 'គូសតាមជ្រុង ១', squareLeg2: 'គូសតាមជ្រុង ២', undo: 'ត្រឡប់ក្រោយ', clear: 'លុបទាំងអស់',
            hint1: 'ជំហាន ១៖ សង់មេដ្យាទ័រនៃជ្រុង AB៖ ដាក់ម្ជុលឈានត្រង់ A រួចត្រង់ B (កាំស្មើគ្នា ធំជាងកន្លះ AB) គូររង្វង់ទាំងពីរ រួចប្រើ «បន្ទាត់» ភ្ជាប់ចំណុចប្រសព្វទាំងពីរ។',
            hint2: 'ជំហាន ២៖ សង់មេដ្យាទ័រនៃជ្រុង BC តាមរបៀបដដែល ឱ្យកាត់មេដ្យាទ័រទី ១ ត្រង់ផ្ចិត O។',
            hint3: 'ជំហាន ៣៖ ដាក់ម្ជុលឈានត្រង់ O (ចំណុចប្រសព្វនៃមេដ្យាទ័រ) ពង្រីកកាំដល់ A (ឬ B, C) រួចចុច «គូររង្វង់»។',
            hintWrong: 'បន្ទាត់នេះមិនទាន់ជាមេដ្យាទ័រនៃជ្រុងណាមួយទេ។ ចុច «ត្រឡប់ក្រោយ» ហើយសាកម្តងទៀត៖ រង្វង់ពីរត្រូវមានកាំស្មើគ្នា និងធំជាងកន្លះជ្រុង។',
            hintWrongCircle: 'រង្វង់នេះមិនទាន់ឆ្លងកាត់ A, B, C ទេ។ ត្រូវដាក់ម្ជុលត្រង់ O ហើយអូសខ្មៅដៃទៅលើ A (ឬ B, C) ចុច «ត្រឡប់ក្រោយ» បើចាំបាច់។',
            success: '✓ សង់បានត្រឹមត្រូវ! ផ្ចិត O ស្មើចម្ងាយពី A, B, C ហើយរង្វង់ឆ្លងកាត់កំពូលទាំងបី។'
          }
        }
      },
      fig: {
        replayAria: 'បង្ហាញតាមជំហាន', replayPrev: '‹ ជំហានមុន', replayNext: '⏭ ជំហានបន្ទាប់', replayAll: 'បង្ហាញទាំងអស់',
        replayStep: 'ជំហាន {k} / {n}', replayAllInd: 'ជំហានទាំងអស់', replayPlay: '▶ លេងចលនាសង់', replayPause: '⏸ ផ្អាក',
        aria: 'មេដ្យាទ័រនៃអង្កត់ AB', hideArcs: 'លាក់ធ្នូសំណង់', showArcs: 'បង្ហាញធ្នូសំណង់', reset: 'កំណត់ទីតាំងដើម' }
    },
    en: {
      appTitle: 'Geometry Laboratory',
      sections: {
        '2d': '2D Constructions (Grades 7–9)',
        '3d': '3D View / Rotate (Grades 10–12)'
      },
      lessonsHeading: 'Lessons',
      copyLink: '🔗 Copy Link', copied: '✓ Copied',
      qrBtn: 'QR', qrTab: 'Tab', qrDownload: 'Download PNG', qrClose: 'Close', qrFail: 'Could not generate the QR code',
      stepsHeading: 'Steps of the construction',
      summaryHeading: 'Lesson summary',
      figureSoon: 'The figure will appear here',
      digits: '0123456789',
      gradeLabel: (from, to, kh) => 'Grade ' + kh(from) + (to && to !== from ? '–' + kh(to) : ''),
      tracks: { core: 'Core · MoEYS', extension: "Extension · Int'l" },
      tracksShort: { core: 'Core', extension: 'Ext.' },
      nav: {
        gradesAria: 'Grade level', topicsAria: 'Geometry topics',
        grades: { all: 'All', g7: 'Grade 7', g8: 'Grade 8', g9: 'Grade 9', g1012: 'Grades 10–12' },
        sidebarHide: 'Hide lessons', sidebarShow: 'Show lessons',
        searchPlaceholder: 'Search lesson or theorem...', searchAria: 'Search lessons',
        noResults: 'No lessons match your search', countAria: 'lessons'
      },
      gradeShort: (from, to, kh) => 'G' + kh(from) + (to && to !== from ? '–' + kh(to) : ''),
      challenge: {
        heading: 'Mini challenge', success: '✓ Success!',
        next: 'Next challenge ›', allDone: '🎉 You have completed all the challenges!'
      },
      quizHeading: 'Quick Concept Check',
      quizWrong: 'Not quite. Check the figure and the values, then try again!',
      quizRight: '✓ Correct!',
      progress: { text: 'Completed {k} / {n} lessons', reset: 'Reset progress', confirm: 'Click again to confirm', doneAria: 'Lesson completed' },
      projector: { enter: 'Projector mode', exit: 'Exit projector mode (Esc)' },
      quiz: {
        'perp-bisector': { q: 'What is true of any point on the perpendicular bisector of segment AB?', options: ['It is equidistant from A and B', 'It is farther from A than from B', 'It lies on segment AB only'], answer: 0, explain: 'The perpendicular bisector is the set of points equidistant from A and B.' },
        'angle-bisector': { q: 'Into what does the bisector of angle ABC divide the angle?', options: ['Two equal angles', 'Two right angles', 'One straight angle'], answer: 0, explain: '$\\angle ABD = \\angle DBC = \\frac{1}{2}\\ \\angle ABC$.' },
        'circumcircle': { q: 'The centre of the circumcircle of a triangle is the intersection of which lines?', options: ['The three altitudes', 'The perpendicular bisectors of the three sides', 'The three medians'], answer: 1, explain: 'O lies on the perpendicular bisector of every side, so OA = OB = OC.' },
        'cube-view': { q: 'How many faces, edges and vertices does a cube have?', options: ['6 faces, 12 edges, 8 vertices', '4 faces, 6 edges, 4 vertices', '8 faces, 12 edges, 6 vertices'], answer: 0, explain: 'Vertices − edges + faces = 8 − 12 + 6 = 2.' },
        'pyramid-view': { q: 'What is the volume V of a pyramid?', options: ['Base area × height', '$\\frac{1}{2}$ × base area × height', '$\\frac{1}{3}$ × base area × height'], answer: 2, explain: '$V = \\frac{1}{3}$ × base area × h.' },
        'sphere-view': { q: 'What is the surface area S of a sphere of radius R?', options: ['$\\pi R^2$', '(4/3)πR³', '4πR²'], answer: 2, explain: 'S = 4πR² and V = (4/3)πR³.' },
        'angle-types': { q: 'What type of angle is $120^{\\circ}$?', options: ['Acute angle', 'Obtuse angle', 'Reflex angle'], answer: 1, explain: 'An obtuse angle is greater than $90^{\\circ}$ but less than $180^{\\circ}$.' },
        'parallel-transversal': { q: 'When $d_{1} \\parallel d_{2}$, what is true of alternate interior angles?', options: ['They add up to $180^{\\circ}$', 'They are equal', 'They add up to $90^{\\circ}$'], answer: 1, explain: 'Alternate interior angles are equal when the two lines are parallel.' },
        'triangle-types': { q: 'In a triangle, ∠A = 50° and ∠B = 60°. What is ∠C?', options: ['$80^{\\circ}$', '70°', '90°'], answer: 1, explain: '∠C = 180° − 50° − 60° = 70°.' },
        'triangle-centers': { q: 'At which point do the three medians of a triangle meet?', options: ['The orthocentre H', 'The incentre I', 'The centroid G'], answer: 2, explain: 'G divides each median in the ratio 2 : 1 from the vertex.' },
        'quad-types': { q: 'A quadrilateral has four equal sides and perpendicular diagonals. What is it?', options: ['A rectangle (not a square)', 'A rhombus', 'A trapezium'], answer: 1, explain: 'A rhombus has four equal sides and its diagonals are perpendicular.' },
        'regular-polygon': { q: 'What is each interior angle of a regular hexagon?', options: ['$108^{\\circ}$', '$135^{\\circ}$', '$120^{\\circ}$'], answer: 2, explain: '$(6 - 2) \\times \\frac{180^{\\circ}}{6} = 120^{\\circ}$.' },
        'circle-angles': { q: 'The central angle ∠AOB = 80°. What is the inscribed angle ∠APB on the same arc?', options: ['$160^{\\circ}$', '$80^{\\circ}$', '$40^{\\circ}$'], answer: 2, explain: '∠APB = ½ ∠AOB = 40°.' },
        'circle-tangent': { q: 'How is a tangent at A related to the radius OA?', options: ['Parallel', 'Perpendicular', 'At $45^{\\circ}$'], answer: 1, explain: 'A tangent is perpendicular to the radius at the point of contact.' },
        'geo-transforms': { q: 'Reflecting the point (3, 2) in the y-axis gives which point?', options: ['(3, −2)', '(−3, −2)', '(−3, 2)'], answer: 2, explain: 'Reflection in the y-axis maps (x, y) → (−x, y).' },
        'bearings': { q: 'The bearing of B from A is 045°. What is the bearing of A from B?', options: ['135°', '$225^{\\circ}$', '315°'], answer: 1, explain: '045° + 180° = 225°.' },
        'cuboid': { q: 'A cuboid has $l = 4,\\ w = 3,\\ h = 2$. What is its volume V?', options: ['9', '52', '24'], answer: 2, explain: '$V = l \\times w \\times h = 4 \\times 3 \\times 2 = 24$.' },
        'cylinder': { q: 'What is the volume V of a cylinder of radius R and height h?', options: ['$2\\pi Rh$', '$\\frac{1}{3}\\pi R^2h$', '$\\pi R^2h$'], answer: 2, explain: 'V = base area × height = πR²h.' },
        'cone': { q: 'A cone has $R = 3$ and $h = 4$. What is the slant height g?', options: ['7', '5', '12'], answer: 1, explain: '$g = \\sqrt{3^2 + 4^2} = 5$.' }
      },
      theoryOpen: 'Show the conclusion',
      realLifeHeading: 'Real-life example',
      categoriesHeading: 'Lesson groups',
      categories: {
        all: 'All',
        'lines-angles': 'Angles & Lines', triangles: 'Triangles', polygons: 'Quadrilaterals & Polygons',
        circles: 'Circles', transformations: 'Geometric Transformations', conics: 'Conic Sections',
        prism: 'Prisms', pyramid: 'Pyramids', revolution: 'Solids of Revolution'
      },
      soon: {
        title: 'Coming soon',
        list: 'There are no lessons in this group yet',
        text: 'This group is being prepared. Please choose another group or come back soon.',
        figure: 'Coming soon'
      },
      live: {
        heading: 'Values change as you drag',
        unit: 'units',
        AM: 'AM', MB: 'MB', AB: 'AB',
        equal: 'AM = MB (M is the midpoint)',
        perp: 'The bisector ⟂ AB at M, always $90^{\\circ}$',
        hint: 'Drag point A or B on the figure'
      },
      liveAngle: {
        heading: 'Angle measures change as you drag',
        unit: '°',
        ABC: '$\\angle ABC$ (whole angle)', ABD: '$\\angle ABD$', DBC: '$\\angle DBC$',
        equal: '$\\angle ABD = \\angle DBC$ (ray BD divides the angle into two equal parts)',
        half: '$\\angle ABD = \\angle DBC = \\frac{1}{2}\\ \\angle ABC$ always',
        hint: 'Drag point A, B or C on the figure'
      },
      liveCircle: {
        heading: 'Values change as you drag',
        hint: 'Drag vertex A, B or C on the figure',
        sides: 'Side lengths (units)', angles: 'Angle measures', radii: 'Distance from centre O (units)',
        equal: 'OA = OB = OC = R (O is equidistant from the three vertices)',
        note: 'The centre O lies on the perpendicular bisector of every side'
      },
      figAria: { 'perp-bisector': 'Perpendicular bisector of segment AB', 'angle-bisector': 'Bisector of angle ABC', 'circumcircle': 'Circumcircle of triangle ABC' },
      fig3d: {
        aria: 'Cube (drag to rotate)',
        hideLabels: 'Hide vertex labels', showLabels: 'Show vertex labels',
        hideHidden: 'Hide hidden edges', showHidden: 'Show hidden edges',
        reset: 'Reset view'
      },
      fig3dLesson: {
        'cube-view': { aria: 'Cube (drag to rotate)', sliders: { a: 'Edge a' } },
        'pyramid-view': {
          aria: 'Pyramid (drag to rotate)', sliders: { a: 'Base side a', h: 'Height h' },
          toTriangle: 'Switch to triangular base', toSquare: 'Switch to square base',
          hideHeight: 'Hide height h', showHeight: 'Show height h'
        },
        'sphere-view': {
          aria: 'Sphere (drag to rotate)', sliders: { R: 'Radius R' },
          hideGrid: 'Hide grid lines', showGrid: 'Show grid lines',
          hideRadius: 'Hide centre and radius R', showRadius: 'Show centre and radius R',
          hideEquator: 'Hide great circle', showEquator: 'Show great circle'
        }
      },
      factsHeading: 'Key numbers and measures',
      figToggle: {
        'perp-bisector': {
          modeExplore: '1. Explore', modeConstruct: '2. Construct',
          construct: {
            aria: 'Construct the perpendicular bisector of AB with compass and ruler',
            compass: 'Compass', ruler: 'Ruler', square: 'Set square', protractor: 'Protractor',
            drawCircle: 'Draw circle', drawRuler: 'Draw along ruler', squareLeg1: 'Draw along edge 1', squareLeg2: 'Draw along edge 2', undo: 'Undo', clear: 'Clear',
            hint1: 'Step 1: press Compass, drag its pivot onto A and its pencil out to a radius greater than half of AB but not too large (about ¾ of AB), then press “Draw circle”.',
            hint2: 'Step 2: drag the pivot onto B, keeping the same radius (dragging the pivot does not change it), then press “Draw circle”. The two circles meet at two points.',
            hint3: 'Step 3: press Ruler, drag its two ends onto the two intersection points (the orange dots), then press “Draw along ruler”.',
            hintWrong: 'This line is not the perpendicular bisector yet. Press Undo and try again: both circles need the same radius, greater than half of AB.',
            success: '✓ Constructed correctly! This line is perpendicular to AB (90°) and passes through the midpoint M.'
          }
        },
        'angle-bisector': {
          modeExplore: '1. Explore', modeConstruct: '2. Construct',
          construct: {
            aria: 'Construct the bisector of angle AOB with compass and ruler',
            compass: 'Compass', ruler: 'Ruler', square: 'Set square', protractor: 'Protractor',
            drawCircle: 'Draw circle', drawRuler: 'Draw along ruler', squareLeg1: 'Draw along edge 1', squareLeg2: 'Draw along edge 2', undo: 'Undo', clear: 'Clear',
            hint1: 'Step 1: press Compass, put the pivot on O and drag the pencil out to a radius of about 90 (shorter than OA and OB), then press “Draw circle”. It cuts OA at P and OB at Q.',
            hint2: 'Step 2: put the pivot on P and draw a circle, then put it on Q and draw a circle with the same radius (greater than half of PQ) so the two circles meet at R.',
            hint3: 'Step 3: press Ruler, drag its ends onto O and R (the orange dots), then press “Draw along ruler” to get the angle bisector.',
            hintWrong: 'This line does not bisect angle AOB yet. Press Undo and try again: the line must pass through O and R, and the circles at P and Q need equal radii.',
            success: '✓ Constructed correctly! Line OR passes through O and divides angle AOB into two equal parts.'
          }
        },
        'circumcircle': {
          hideArcs: 'Hide bisectors and radii', showArcs: 'Show bisectors and radii',
          modeExplore: '1. Explore', modeConstruct: '2. Construct',
          construct: {
            aria: 'Construct the circumcircle of triangle ABC with compass and ruler',
            compass: 'Compass', ruler: 'Ruler', square: 'Set square', protractor: 'Protractor',
            drawCircle: 'Draw circle', drawRuler: 'Draw along ruler', squareLeg1: 'Draw along edge 1', squareLeg2: 'Draw along edge 2', undo: 'Undo', clear: 'Clear',
            hint1: 'Step 1: construct the perpendicular bisector of AB: put the compass on A then on B (same radius, greater than half of AB), draw both circles, then use Ruler to join the two intersection points.',
            hint2: 'Step 2: construct the perpendicular bisector of BC in the same way, so that it crosses the first bisector at the centre O.',
            hint3: 'Step 3: put the compass pivot on O (where the bisectors meet), widen the radius to A (or B, C), then press “Draw circle”.',
            hintWrong: 'This line is not the perpendicular bisector of a side yet. Press Undo and try again: both circles need the same radius, greater than half of the side.',
            hintWrongCircle: 'This circle does not pass through A, B and C yet. Put the pivot on O and drag the pencil onto A (or B, C); press Undo if needed.',
            success: '✓ Constructed correctly! The centre O is equidistant from A, B and C, and the circle passes through all three vertices.'
          }
        }
      },
      fig: {
        replayAria: 'Step by step', replayPrev: '‹ Prev', replayNext: '⏭ Next Step', replayAll: 'Show all',
        replayStep: 'Step {k} / {n}', replayAllInd: 'All steps', replayPlay: '▶ Play construction', replayPause: '⏸ Pause',
        aria: 'Perpendicular bisector of segment AB', hideArcs: 'Hide construction arcs', showArcs: 'Show construction arcs', reset: 'Reset'
      }
    }
  };

  /* ---------- មេរៀន: អត្ថបទទាំងអស់ដាក់ក្នុង text[lang] ---------- */
  const BUILTIN_LESSONS = [
    {
      id: 'perp-bisector', section: '2d', category: 'lines-angles', grade: { from: 7, to: 8 },
      text: {
        km: {
          title: 'មេដ្យាទ័រនៃអង្កត់ (បន្ទាត់កែងត្រង់ចំណុចកណ្តាល)',
          intro: 'មេដ្យាទ័រនៃអង្កត់ AB គឺជាបន្ទាត់ដែលកែងនឹង AB ត្រង់ចំណុចកណ្តាល M នៃអង្កត់នោះ។ ចូរចាប់ទាញចំណុច A ឬ B ហើយសង្កេតមើល។',
          steps: [
            'គូរអង្កត់ AB ហើយកំណត់ចំណុចកណ្តាល M (AM = MB)។',
            'ធ្វើផ្ចិត A គូររង្វង់ដែលមានកាំធំជាងកន្លះនៃ AB។',
            'ធ្វើផ្ចិត B គូររង្វង់ដែលមានកាំដដែល ឱ្យកាត់រង្វង់មុនត្រង់ពីរចំណុច P និង Q។',
            'តភ្ជាប់ P និង Q ដើម្បីបានមេដ្យាទ័រ ដែលកាត់ AB កែងត្រង់ M។'
          ],
          property: 'លក្ខណៈ៖ គ្រប់ចំណុចលើមេដ្យាទ័រមានចម្ងាយស្មើគ្នាពីចំណុច A និង B។'
        }
      }
    },
    {
      id: 'angle-bisector', section: '2d', category: 'lines-angles', grade: { from: 8, to: 9 },
      text: {
        km: {
          title: 'កន្លះបន្ទាត់ពុះមុំ',
          intro: 'កន្លះបន្ទាត់ពុះមុំនៃមុំ ABC គឺជាកន្លះបន្ទាត់ដែលចេញពីកំពូល B ហើយចែកមុំនោះជាពីរមុំស្មើគ្នា។ ចូរចាប់ទាញចំណុច A, B ឬ C ហើយសង្កេតមើល។',
          steps: [
            'គូរមុំ ABC ដែលមានកំពូល B។',
            'ធ្វើផ្ចិត B គូរធ្នូមួយកាត់ BA ត្រង់ P និងកាត់ BC ត្រង់ Q។',
            'ធ្វើផ្ចិត P រួចផ្ចិត Q គូរធ្នូពីរដែលមានកាំស្មើគ្នា ឱ្យកាត់គ្នាត្រង់ចំណុច D នៅក្នុងមុំ។',
            'គូរកន្លះបន្ទាត់ BD គឺជាកន្លះបន្ទាត់ពុះមុំ ABC។'
          ],
          property: 'លក្ខណៈ៖ $\\angle ABD = \\angle DBC = \\frac{1}{2}\\ \\angle ABC$ ហើយគ្រប់ចំណុចលើកន្លះបន្ទាត់ BD មានចម្ងាយស្មើគ្នាពីកាំ BA និង BC។'
        }
      }
    },
    {
      id: 'circumcircle', section: '2d', category: 'triangles', grade: { from: 8, to: 9 },
      text: {
        km: {
          title: 'រង្វង់ចារឹកក្រៅត្រីកោណ',
          intro: 'រង្វង់ចារឹកក្រៅត្រីកោណ ABC គឺជារង្វង់ដែលឆ្លងកាត់កំពូលទាំងបី A, B, C។ ផ្ចិតរបស់វា O ជាចំណុចប្រសព្វនៃមេដ្យាទ័រនៃជ្រុងទាំងបី។ ចូរចាប់ទាញកំពូល A, B ឬ C ហើយសង្កេតមើល។',
          steps: [
            'គូរត្រីកោណ ABC។',
            'គូរមេដ្យាទ័រនៃជ្រុងទី ១ (AB) ដោយប្រើដែកឈាន និងបន្ទាត់ (បន្ទាត់កែងត្រង់ចំណុចកណ្តាលនៃជ្រុង)។',
            'គូរមេដ្យាទ័រនៃជ្រុងទី ២ (BC) វាកាត់មេដ្យាទ័រមុនត្រង់ផ្ចិត O (មេដ្យាទ័រនៃជ្រុង CA ក៏កាត់ត្រង់ O ដែរ)។',
            'ធ្វើផ្ចិត O កាំ R = OA គូររង្វង់ ដែលឆ្លងកាត់ A, B, C។'
          ],
          property: 'លក្ខណៈ៖ ផ្ចិត O មានចម្ងាយស្មើគ្នាពីកំពូលទាំងបី OA = OB = OC = R ព្រោះ O ស្ថិតលើមេដ្យាទ័រនៃគ្រប់ជ្រុង។'
        }
      }
    },
    {
      id: 'cube-view', section: '3d', category: 'prism', grade: { from: 10, to: 12 },
      live: { km: { heading: 'តម្លៃប្រែប្រួលតាមស្លាយឌើរ', hint: 'អូសស្លាយឌើរ a ដើម្បីប្តូរទំហំគូប', rows: [
        { key: 'a', label: 'ជ្រុង a', unit: ' ឯកតា' }, { key: 'S', label: 'ក្រឡាផ្ទៃសរុប $S = 6a^2$' }, { key: 'V', label: 'មាឌ $V = a^3$' }
      ] } },
      text: {
        km: {
          title: 'គូប',
          intro: 'គូប ជាចតុមុខរាងប្រអប់ដែលមានមុខទាំង ៦ ជាការ៉េស្មើគ្នា។ ចូរចាប់ទាញបង្វិលរូបដើម្បីសង្កេតមុខ ជ្រុង និងកំពូល។',
          stepsTitle: 'របៀបសង្កេត',
          steps: [
            'ចាប់ទាញលើរូបដោយ mouse ឬម្រាមដៃដើម្បីបង្វិល (លើក្តារចុចអាចប្រើព្រួញ)។',
            'ជ្រុងបន្ទាត់ដាច់ៗជាជ្រុងនៅខាងក្រោយ ដែលមើលមិនឃើញ។ សាកលាក់ឬបង្ហាញវា។',
            'រាប់មុខ ជ្រុង និងកំពូល (A ដល់ H) ហើយពិនិត្យថា កំពូល − ជ្រុង + មុខ = ២។'
          ],
          property: 'លក្ខណៈ៖ មុខទាំង ៦ ជាការ៉េស្មើគ្នា ជ្រុងទាំង ១២ ស្មើគ្នា ហើយមុំរវាងមុខជាប់គ្នាគឺ ៩០°។',
          facts: [
            ['ចំនួនមុខ', '៦ (ការ៉េ)'],
            ['ចំនួនជ្រុង', '១២'],
            ['ចំនួនកំពូល', '៨'],
            ['អង្កត់ទ្រូងនៃមុខ', '$a\\sqrt{2}$'],
            ['អង្កត់ទ្រូងនៃគូប', '$a\\sqrt{3}$']
          ],
          summary: [
            'ក្រឡាផ្ទៃសរុប $S = 6a^2$ (a ជាប្រវែងជ្រុង)។',
            'ក្រឡាផ្ទៃខាង (៤ មុខ) $S = 4a^2$។',
            'មាឌ $V = a^3$។',
            'ទំនាក់ទំនងអយល័រ៖ កំពូល − ជ្រុង + មុខ = 8 − 12 + 6 = 2។'
          ]
        }
      }
    },
    {
      id: 'pyramid-view', section: '3d', category: 'pyramid', grade: { from: 10, to: 12 },
      live: { km: { heading: 'តម្លៃប្រែប្រួលតាមស្លាយឌើរ (ពីរ៉ាមីតបាតការ៉េ)', hint: 'អូសស្លាយឌើរ a, h ដើម្បីប្តូរទំហំ (ស្លាយឌើរបាត់ ពេលជ្រើសបាតត្រីកោណ)', rows: [
        { key: 'a', label: 'ជ្រុងបាត a', unit: ' ឯកតា' }, { key: 'h', label: 'កម្ពស់ h', unit: ' ឯកតា' },
        { key: 's', label: 'កម្ពស់ផ្ទៃខាង s' }, { key: 'S', label: 'ក្រឡាផ្ទៃសរុប $S = a^2 + 2as$' }, { key: 'V', label: 'មាឌ $V = \\frac{1}{3}a^2h$' }
      ] } },
      text: {
        km: {
          title: 'ពីរ៉ាមីត',
          intro: 'ពីរ៉ាមីត ជាចតុមុខដែលមានបាតជាពហុកោណមួយ ហើយមុខខាងទាំងអស់ជាត្រីកោណ ដែលជួបគ្នាត្រង់កំពូលតែមួយ S។ កម្ពស់ h គឺជាចម្ងាយពីកំពូល S ដល់ផ្ទៃបាត។ ចូរបង្វិលរូប ហើយសាកប្តូរបាតជាការ៉េ ឬត្រីកោណ។',
          stepsTitle: 'របៀបសង្កេត',
          steps: [
            'ចាប់ទាញលើរូបដោយ mouse ឬម្រាមដៃដើម្បីបង្វិល (លើក្តារចុចអាចប្រើព្រួញ)។',
            'ចុចប៊ូតុងដើម្បីប្តូររវាងបាតការ៉េ និងបាតត្រីកោណ រួចប្រៀបធៀបចំនួនមុខ ជ្រុង កំពូល។',
            'បង្ហាញកម្ពស់ h ពីកំពូល S ទៅជើងកម្ពស់ H ក្នុងបាត (ក្នុងពីរ៉ាមីតរាងធម្មតា H ជាផ្ចិតនៃបាត)។'
          ],
          property: 'លក្ខណៈ៖ ពីរ៉ាមីតរាងធម្មតាមានបាតជាពហុកោណធម្មតា ហើយមុខខាងជាត្រីកោណសមបាត្រស្មើគ្នា។ កម្ពស់ SH កែងនឹងបាត។',
          facts: [
            ['ចំនួនមុខ', '៥ (បាតការ៉េ) · ៤ (បាតត្រីកោណ)'],
            ['ចំនួនជ្រុង', '៨ · ៦'],
            ['ចំនួនកំពូល', '៥ · ៤'],
            ['មុខខាង', 'ត្រីកោណ ៤ · ត្រីកោណ ៣'],
            ['ពីរ៉ាមីតបាត n ជ្រុង', 'មុខ n+1 · ជ្រុង 2n · កំពូល n+1']
          ],
          summary: [
            'មាឌ $V = \\frac{1}{3} \\times S$_បាត × h (S_បាត ជាក្រឡាផ្ទៃបាត)។',
            'ក្រឡាផ្ទៃសរុប = ក្រឡាផ្ទៃបាត + ក្រឡាផ្ទៃខាង (ផលបូកក្រឡាផ្ទៃមុខខាង)។',
            'បាតការ៉េជ្រុង a៖ $V = \\frac{1}{3}a^2h$ ហើយក្រឡាផ្ទៃសរុប $S = a^2 + 2al$ (l ជាកម្ពស់នៃមុខខាងត្រីកោណ)។',
            'បាតត្រីកោណសម័ង្សជ្រុង a៖ ក្រឡាផ្ទៃបាត = $\\frac{\\sqrt{3}}{4}a^2$ ដូច្នេះ $V = \\frac{\\sqrt{3}}{12}a^2h$។',
            'ទំនាក់ទំនងអយល័រ៖ បាតការ៉េ 5 − 8 + 5 = 2 ហើយបាតត្រីកោណ 4 − 6 + 4 = 2។'
          ]
        }
      }
    },
    {
      id: 'sphere-view', section: '3d', category: 'revolution', grade: { from: 10, to: 12 },
      live: { km: { heading: 'តម្លៃប្រែប្រួលតាមស្លាយឌើរ', hint: 'អូសស្លាយឌើរ R ដើម្បីប្តូរទំហំស្វ៊ែរ', rows: [
        { key: 'R', label: 'កាំ R', unit: ' ឯកតា' }, { key: 'S', label: 'ក្រឡាផ្ទៃ $S = 4\\pi R^2$' }, { key: 'V', label: 'មាឌ $V = \\frac{4}{3}\\pi R^3$' }
      ] } },
      text: {
        km: {
          title: 'ស្វ៊ែរ',
          intro: 'ស្វ៊ែរ ជាសំណុំនៃចំណុចទាំងអស់ក្នុងលំហ ដែលមានចម្ងាយស្មើគ្នា R ពីចំណុចថេរមួយ O ហៅថាផ្ចិត។ ចូរបង្វិលរូប ហើយសង្កេតរង្វង់នៅលើផ្ទៃស្វ៊ែរ។',
          stepsTitle: 'របៀបសង្កេត',
          steps: [
            'ចាប់ទាញលើរូបដោយ mouse ឬម្រាមដៃដើម្បីបង្វិល (លើក្តារចុចអាចប្រើព្រួញ)។ ផ្នែកខាងក្រោយមើលឃើញជាបន្ទាត់ស្រាលដាច់ៗ។',
            'បង្ហាញផ្ចិត O កាំ R = OP និងអង្កត់ផ្ចិត PP′ (ដែលស្មើ 2R) ដោយប្រើប៊ូតុង។',
            'សង្កេតរង្វង់ធំពណ៌បៃតង (អេក្វាទ័រ) ដែលកាត់ផ្ចិត ហើយប្រៀបធៀបនឹងរង្វង់រយៈទទឹងផ្សេងទៀតដែលតូចជាង។'
          ],
          property: 'លក្ខណៈ៖ គ្រប់ចំណុចលើស្វ៊ែរមានចម្ងាយ R ពីផ្ចិត O ហើយប្លង់ណាក៏កាត់ស្វ៊ែរបានជារង្វង់ដែរ។ រង្វង់ធំមានកាំស្មើនឹងកាំស្វ៊ែរ ហើយជារង្វង់ធំជាងគេលើស្វ៊ែរ។',
          facts: [
            ['ផ្ចិត O', 'ចំណុចថេរក្នុងស្វ៊ែរ'],
            ['កាំ R', 'OP ដែល P ជាចំណុចលើផ្ទៃ'],
            ['អង្កត់ផ្ចិត', 'PP′ = 2R (កាត់ផ្ចិត O)'],
            ['ប្លង់កាត់ឆ្លងផ្ចិត', 'រង្វង់ធំ កាំ R'],
            ['ប្លង់កាត់មិនឆ្លងផ្ចិត', 'រង្វង់តូច កាំ $r = \\sqrt{R^2 - h^2}$ (h ជាចម្ងាយពី O ដល់ប្លង់)'],
            ['ប្រវែងរង្វង់ធំ', '$2\\pi R$']
          ],
          summary: [
            'ក្រឡាផ្ទៃស្វ៊ែរ $S = 4\\pi R^2$។',
            'មាឌ $V = \\frac{4}{3}\\pi R^3$។',
            'ក្រឡាផ្ទៃស្វ៊ែរស្មើ ៤ ដងនៃក្រឡាផ្ទៃរង្វង់ធំ $(\\pi R^2)$។',
            'ឧទាហរណ៍ $R = 3$៖ $S = 4\\pi \\times 9 = 36\\pi$ ហើយ $V = \\frac{4}{3}\\pi \\times 27 = 36\\pi$។'
          ]
        }
      }
    }
  ];

  /* ---------- Registry មេរៀន (window.GeoLab) ---------- */
  const SECTIONS = ['2d', '3d'];
  const CATEGORIES = {                           // ក្រុមច្រោះក្នុងផ្នែកនីមួយៗ (label ក្នុង I18N.km.categories)
    '2d': ['all', 'lines-angles', 'triangles', 'polygons', 'circles', 'transformations', 'conics'],
    '3d': ['all', 'prism', 'pyramid', 'revolution']
  };
  const LESSONS = [];
  const hayCache = new Map();                    // haystack ស្វែងរកក្នុងអង្គចងចាំ (សម្អាតពេលមេរៀន/អត្ថបទប្តូរ)
  let ready = false;

  function mergeDeep(target, patch) {
    Object.keys(patch).forEach((k) => {
      const v = patch[k];
      if (v && typeof v === 'object' && !Array.isArray(v)) mergeDeep(target[k] = target[k] || {}, v);
      else target[k] = v;
    });
    return target;
  }

  /** ចុះបញ្ជីមេរៀនមួយ: {id, section, category, grade:{from,to}, text:{km:{...}}, i18n?, live?} */
  function registerLesson(lesson) {
    const ok = lesson && typeof lesson.id === 'string' && SECTIONS.includes(lesson.section) &&
      lesson.text && lesson.text.km && lesson.text.km.title && Array.isArray(lesson.text.km.steps);
    if (!ok) { console.warn('GeoLab.registerLesson: មេរៀនមិនត្រឹមត្រូវ', lesson); return false; }
    if (lesson.category && !CATEGORIES[lesson.section].includes(lesson.category)) {
      console.warn('GeoLab.registerLesson: ក្រុមមិនស្គាល់', lesson.category, '— ដាក់ក្នុង «ទាំងអស់» តែប៉ុណ្ណោះ');
    }
    if (!lesson.track) lesson.track = 'core';      // លំនាំដើម: ស្នូល (មេរៀនចាស់ទាំង ៦)
    if (lesson.track !== 'core' && lesson.track !== 'extension') {
      console.warn('GeoLab.registerLesson: track មិនស្គាល់', lesson.track, '— ប្រើ core');
      lesson.track = 'core';
    }
    if (lesson.i18n) Object.keys(lesson.i18n).forEach((lang) => mergeDeep(I18N[lang] = I18N[lang] || {}, lesson.i18n[lang]));
    hayCache.clear();
    const i = LESSONS.findIndex((l) => l.id === lesson.id);
    if (i >= 0) LESSONS[i] = lesson; else LESSONS.push(lesson);
    if (ready) refreshNav();                     // មេរៀនថ្មី: ធ្វើបច្ចុប្បន្នភាពបញ្ជី មិនប៉ះរូបដែលកំពុងបង្ហាញ
    return true;
  }
  BUILTIN_LESSONS.forEach(registerLesson);

  /* អត្ថបទមេរៀនតាមភាសា (ក្រៅ lesson object): LESSON_I18N[lang][id] = {text, live, challenges: [string]} */
  const LESSON_I18N = {};
  function extendLesson(lang, id, bundle) {
    const L = LESSON_I18N[lang] = LESSON_I18N[lang] || {};
    hayCache.clear();
    L[id] = L[id] || {};
    Object.keys(bundle).forEach((k) => { L[id][k] = bundle[k]; });
  }
  const lbundle = (l) => (LESSON_I18N[state.lang] || {})[l.id] || {};
  const ltext = (l) => (l.text && l.text[state.lang]) || lbundle(l).text || l.text.km;
  const llive = (l) => (l.live && l.live[state.lang]) || lbundle(l).live || (l.live && l.live.km);
  const lchal = (l, i) => { const c = l.challenges[i]; return (c.text && c.text[state.lang]) || (lbundle(l).challenges || [])[i] || c.text.km; };

  window.GeoLab = {
    extendLesson,
    registerLesson,
    registerLessons: (arr) => arr.map(registerLesson),
    extendI18n: (lang, patch) => mergeDeep(I18N[lang] = I18N[lang] || {}, patch),
    get lessons() { return LESSONS.slice(); },
    categories: CATEGORIES
  };

  /* ---------- English (EN) សម្រាប់មេរៀនដែលមានស្រាប់ ទាំង ៦ ---------- */
  [
    ['perp-bisector', {
      text: {
        title: 'Perpendicular bisector of a segment',
        intro: 'The perpendicular bisector of segment AB is the line perpendicular to AB at its midpoint M. Drag point A or B and observe.',
        steps: [
          'Draw segment AB and mark its midpoint M (AM = MB).',
          'With centre A, draw a circle whose radius is greater than half of AB.',
          'With centre B and the same radius, draw a circle that meets the first one at two points P and Q.',
          'Join P and Q to obtain the perpendicular bisector, which meets AB at right angles at M.'
        ],
        property: 'Property: every point on the perpendicular bisector is equidistant from A and B.'
      }
    }],
    ['angle-bisector', {
      text: {
        title: 'Angle bisector',
        intro: 'The bisector of angle ABC is the ray from vertex B that divides the angle into two equal angles. Drag point A, B or C and observe.',
        steps: [
          'Draw angle ABC with vertex B.',
          'With centre B, draw an arc meeting BA at P and BC at Q.',
          'With centres P and then Q, draw two arcs of equal radius that meet at a point D inside the angle.',
          'Draw ray BD. It is the bisector of angle ABC.'
        ],
        property: 'Property: $\\angle ABD = \\angle DBC = \\frac{1}{2}\\ \\angle ABC$, and every point on ray BD is equidistant from rays BA and BC.'
      }
    }],
    ['circumcircle', {
      text: {
        title: 'Circumcircle of a triangle',
        intro: 'The circumcircle of triangle ABC is the circle through the three vertices A, B and C. Its centre O is the intersection of the perpendicular bisectors of the three sides. Drag vertex A, B or C and observe.',
        steps: [
          'Draw triangle ABC.',
          'Draw the perpendicular bisector of the first side AB with compass and ruler (the line perpendicular to the side at its midpoint).',
          'Draw the perpendicular bisector of the second side BC; it meets the first bisector at the centre O (the bisector of CA also passes through O).',
          'With centre O and radius R = OA, draw the circle through A, B and C.'
        ],
        property: 'Property: the centre O is equidistant from the three vertices, OA = OB = OC = R, because O lies on the perpendicular bisector of every side.'
      }
    }],
    ['cube-view', {
      text: {
        title: 'Cube',
        intro: 'A cube is a box-shaped solid whose 6 faces are equal squares. Drag to rotate the figure and observe the faces, edges and vertices.',
        stepsTitle: 'How to observe',
        steps: [
          'Drag on the figure with the mouse or a finger to rotate it (arrow keys also work on the keyboard).',
          'Dashed edges are hidden behind the solid. Try hiding or showing them.',
          'Count the faces, edges and vertices (A to H) and check that vertices − edges + faces = 2.'
        ],
        property: 'Property: the 6 faces are equal squares, the 12 edges are equal, and adjacent faces meet at $90^{\\circ}$.',
        facts: [
          ['Number of faces', '6 (squares)'],
          ['Number of edges', '12'],
          ['Number of vertices', '8'],
          ['Face diagonal', '$a\\sqrt{2}$'],
          ['Space diagonal', '$a\\sqrt{3}$']
        ],
        summary: [
          'Total surface area $S = 6a^2$ (a is the edge length).',
          'Lateral surface area (4 faces) $S = 4a^2$.',
          'Volume $V = a^3$.',
          "Euler's relation: vertices − edges + faces = 8 − 12 + 6 = 2."
        ]
      },
      live: {
        heading: 'Values change with the slider', hint: 'Drag slider a to change the size of the cube',
        rows: [{ key: 'a', label: 'Edge a', unit: ' units' }, { key: 'S', label: 'Total surface area $S = 6a^2$' }, { key: 'V', label: 'Volume $V = a^3$' }]
      }
    }],
    ['pyramid-view', {
      text: {
        title: 'Pyramid',
        intro: 'A pyramid is a solid whose base is a polygon and whose side faces are triangles meeting at a single apex S. The height h is the distance from the apex S to the base plane. Rotate the figure and try changing the base between a square and a triangle.',
        stepsTitle: 'How to observe',
        steps: [
          'Drag on the figure with the mouse or a finger to rotate it (arrow keys also work on the keyboard).',
          'Press the button to switch between a square base and a triangular base, then compare the numbers of faces, edges and vertices.',
          'Show the height h from the apex S to the foot H in the base (in a regular pyramid, H is the centre of the base).'
        ],
        property: 'Property: a regular pyramid has a regular polygon as its base and congruent isosceles triangles as side faces. The height SH is perpendicular to the base.',
        facts: [
          ['Number of faces', '5 (square base) · 4 (triangular base)'],
          ['Number of edges', '8 · 6'],
          ['Number of vertices', '5 · 4'],
          ['Side faces', '4 triangles · 3 triangles'],
          ['Pyramid with n-gon base', 'faces n+1 · edges 2n · vertices n+1']
        ],
        summary: [
          'Volume $V = \\frac{1}{3}$ × base area × h.',
          'Total surface area = base area + lateral area (the sum of the areas of the side faces).',
          'Square base of side a: $V = \\frac{1}{3}a^2h$ and total surface area $S = a^2 + 2as$ (s is the slant height of a side face).',
          'Equilateral triangle base of side a: base area = $\\frac{\\sqrt{3}}{4}a^2$, so $V = \\frac{\\sqrt{3}}{12}a^2h$.',
          "Euler's relation: square base 5 − 8 + 5 = 2 and triangular base 4 − 6 + 4 = 2."
        ]
      },
      live: {
        heading: 'Values change with the sliders (square-based pyramid)', hint: 'Drag sliders a and h to change the size (the sliders disappear when the triangular base is selected)',
        rows: [
          { key: 'a', label: 'Base side a', unit: ' units' }, { key: 'h', label: 'Height h', unit: ' units' },
          { key: 's', label: 'Slant height s' }, { key: 'S', label: 'Total surface area $S = a^2 + 2as$' }, { key: 'V', label: 'Volume $V = \\frac{1}{3}a^2h$' }
        ]
      }
    }],
    ['sphere-view', {
      text: {
        title: 'Sphere',
        intro: 'A sphere is the set of all points in space at the same distance R from a fixed point O, called the centre. Rotate the figure and observe the circles on the surface.',
        stepsTitle: 'How to observe',
        steps: [
          'Drag on the figure with the mouse or a finger to rotate it (arrow keys also work on the keyboard). The back part is drawn with light dashed lines.',
          'Show the centre O, the radius R = OP and the diameter PP′ (equal to 2R) using the buttons.',
          'Observe the green great circle (the equator) through the centre, and compare it with the smaller circles of latitude.'
        ],
        property: 'Property: every point of the sphere is at distance R from the centre O, and every plane cuts a sphere in a circle. A great circle has the same radius as the sphere and is the largest circle on it.',
        facts: [
          ['Centre O', 'a fixed point inside the sphere'],
          ['Radius R', 'OP, where P is a point on the surface'],
          ['Diameter', 'PP′ = 2R (through the centre O)'],
          ['Plane through the centre', 'great circle of radius R'],
          ['Plane not through the centre', 'small circle of radius $r = \\sqrt{R^2 - h^2}$ (h is the distance from O to the plane)'],
          ['Circumference of a great circle', '$2\\pi R$']
        ],
        summary: [
          'Surface area of a sphere $S = 4\\pi R^2$.',
          'Volume $V = \\frac{4}{3}\\pi R^3$.',
          'The surface area of a sphere is 4 times the area of a great circle $(\\pi R^2)$.',
          'Example $R = 3$: $S = 4\\pi \\times 9 = 36\\pi$ and $V = \\frac{4}{3}\\pi \\times 27 = 36\\pi$.'
        ]
      },
      live: {
        heading: 'Values change with the slider', hint: 'Drag slider R to change the size of the sphere',
        rows: [{ key: 'R', label: 'Radius R', unit: ' units' }, { key: 'S', label: 'Surface area $S = 4\\pi R^2$' }, { key: 'V', label: 'Volume $V = \\frac{4}{3}\\pi R^3$' }]
      }
    }]
  ].forEach(([id, b]) => window.GeoLab.extendLesson('en', id, b));

  /* ---------- ស្ថានភាព ---------- */
  const state = { lang: 'km', section: '2d', grade: 'all', category: 'all', query: '', lessonId: null, tab: 0 };
  const t = () => I18N[state.lang];

  /* ---------- វឌ្ឍនភាព (localStorage សុវត្ថិភាព) ---------- */
  const STORE_KEY = 'geolab_done_v1';
  const done = new Set();                          // id មេរៀនដែលឆ្លើយត្រូវ (សល់ក្នុងអង្គចងចាំ ទោះ storage បិទ)
  function loadDone() {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr)) arr.forEach((id) => { if (typeof id === 'string') done.add(id); });
    } catch (e) { /* private mode / storage បិទ / JSON ខូច → ចាប់ផ្តើមទទេ */ }
  }
  function saveDone() {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(Array.from(done))); } catch (e) { /* មិនអាចរក្សាទុក */ }
  }
  function clearDone() {
    done.clear();
    try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
  }
  loadDone();
  const LANG_KEY = 'geolab_lang_v1';
  function loadLang() {
    try { const v = window.localStorage.getItem(LANG_KEY); if ((v === 'km' || v === 'en') && I18N[v]) state.lang = v; } catch (e) { /* ignore */ }
  }
  function saveLang() { try { window.localStorage.setItem(LANG_KEY, state.lang); } catch (e) { /* ignore */ } }
  loadLang();
  let quizSel = { wrong: null };                   // ចម្លើយខុសចុងក្រោយក្នុងមេរៀនបច្ចុប្បន្ន
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- គូរ UI ---------- */
  /* ប៊ូតុងថ្នាក់ (ជួរទី ១): ផ្នែក = ថ្នាក់ចម្បងតាម grade.from → ១ មេរៀន = ១ ថ្នាក់ ដូច្នេះផលបូកត្រូវនឹង «ទាំងអស់» ១០០% */
  const GRADES = ['all', 'g7', 'g8', 'g9', 'g1012'];
  const gradeKey = (l) => { const f = l.grade ? l.grade.from : 9; return f <= 7 ? 'g7' : (f === 8 ? 'g8' : (f === 9 ? 'g9' : 'g1012')); };
  /* Icon SVG តូច (stroke currentColor) តាមប្រធានបទ */
  const ICON_PATHS = {
    all: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    'lines-angles': '<path d="M4 20h16"/><path d="M4 20L16 6"/><path d="M10 20a6 6 0 0 0-1.6-4"/>',
    triangles: '<path d="M12 4L21 20H3z"/>',
    polygons: '<path d="M12 3l8.5 6.2-3.2 10H6.7l-3.2-10z"/>',
    circles: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.2"/>',
    transformations: '<path d="M4 18V6l6 4z"/><path d="M20 18V6l-6 4z" stroke-dasharray="2 2"/><path d="M12 3v18" stroke-dasharray="1 3"/>',
    conics: '<path d="M4 19Q12 1 20 19"/><circle cx="12" cy="11" r="1.4"/><path d="M4 21h16" stroke-dasharray="2 2"/>',
    prism: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
    pyramid: '<path d="M12 3L21 18l-9 3-9-3z"/><path d="M12 3v18"/>',
    revolution: '<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6"/>'
  };
  const iconSvg = (cat) => `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[cat] || ICON_PATHS.all}</svg>`;
  const ALL_CATS = ['all'].concat(CATEGORIES['2d'].concat(CATEGORIES['3d']).filter((c) => c !== 'all'));

  function renderGradeTabs() {
    const G = t().nav.grades;
    $('grade-tabs').setAttribute('aria-label', t().nav.gradesAria);
    $('grade-tabs').innerHTML = GRADES.map((g) =>
      `<button type="button" data-grade="${g}" aria-pressed="${g === state.grade}" class="${g === state.grade ? 'active' : ''}">${esc(G[g])}</button>`
    ).join('');
  }

  const kh = (n) => String(n).replace(/\d/g, (d) => t().digits[d]);
  const trackLabel = (l) => (t().tracks || {})[l.track || 'core'] || '';
  const trackShort = (l) => (t().tracksShort || t().tracks || {})[l.track || 'core'] || '';
  const gradeText = (l) => (l.grade ? t().gradeLabel(l.grade.from, l.grade.to, kh) : '');
  const gradeShort = (l) => (l.grade ? t().gradeShort(l.grade.from, l.grade.to, kh) : '');
  const lessonNo = (l) => LESSONS.indexOf(l) + 1;

  /* ស្វែងរក: ឈ្មោះ/ពាក្យគន្លឹះ (KM+EN), លេខមេរៀន, ថ្នាក់, ប្រធានបទ — ផ្គូផ្គងគ្រប់ពាក្យ (AND) មិនប្រកាន់ក្រហែង/ខ្មែរ-ឡាតាំងលេខ */
  const normQ = (s) => String(s == null ? '' : s).toLowerCase().replace(/[០-៩]/g, (d) => '០១២៣៤៥៦៧៨៩'.indexOf(d)).replace(/\s+/g, ' ').trim();
  const flat = (tx) => tx ? [tx.title, tx.intro, tx.property].concat(tx.steps || [], tx.summary || [], (tx.facts || []).map((r) => r.join(' '))).join(' ') : '';
  function haystack(l) {
    const key = l.id + '|' + state.lang;
    if (hayCache.has(key)) return hayCache.get(key);
    const en = (LESSON_I18N.en || {})[l.id] || {}, km = (LESSON_I18N.km || {})[l.id] || {};
    const cats = [I18N.km.categories[l.category], I18N.en.categories[l.category], l.category].join(' ');
    const g = l.grade ? 'ថ្នាក់ទី grade g' + l.grade.from + ' ' + l.grade.from + ' ' + l.grade.to : '';
    const h = normQ([flat(l.text && l.text.km), flat(km.text), flat(l.text && l.text.en), flat(en.text), cats, g, l.id, l.id.replace(/-/g, ' '), '#' + lessonNo(l), lessonNo(l)].join(' '));
    hayCache.set(key, h);
    return h;
  }
  const matchQuery = (l) => { const q = normQ(state.query); return !q || q.split(' ').every((w) => haystack(l).indexOf(w.replace(/^#/, '')) >= 0); };
  const matchGrade = (l) => state.grade === 'all' || gradeKey(l) === state.grade;
  const base = () => LESSONS.filter((l) => matchGrade(l) && matchQuery(l));
  const inCategory = () => base().filter((l) => state.category === 'all' || l.category === state.category);
  const countOf = (cat) => (cat === 'all' ? base().length : base().filter((l) => l.category === cat).length);

  /** ជ្រើសមេរៀនដែលមានក្នុងតម្រងបច្ចុប្បន្ន (បើមិនមាន → null = «ឆាប់ៗនេះ») */
  function pickLesson() {
    const items = inCategory();
    if (!items.some((l) => l.id === state.lessonId)) state.lessonId = items.length ? items[0].id : null;
  }

  function renderPills() {
    $('category-pills').setAttribute('aria-label', t().nav.topicsAria);
    $('category-pills').innerHTML = ALL_CATS.map((cat) => {
      const n = countOf(cat);
      return `<button type="button" data-category="${cat}" aria-pressed="${cat === state.category}" ` +
        `class="pill${cat === state.category ? ' active' : ''}${n === 0 ? ' empty' : ''}">` +
        `${iconSvg(cat)}<span class="pill-name">${esc(t().categories[cat] || cat)}</span> <span class="count">(${kh(n)})</span></button>`;
    }).join('');
  }

  /** KaTeX Auto-Render: បំប្លែង $...$ (inline) និង $$...$$ (display) ក្នុង text node ទាំងអស់នៃ el ជា KaTeX — មិនប៉ះអក្សរខ្មែរខាងក្រៅ $ */
  const MATH_RE = /\$\$([^$]+?)\$\$|\$([^$\n]+?)\$/g;
  function renderMathInContainer(root) {
    if (!root || !window.renderMathTex) return root;
    const nodes = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeValue.indexOf('$') >= 0 && !(n.parentElement && n.parentElement.closest('.katex, .math-tex, script, style, textarea, option'))
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)
    });
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      const src = n.nodeValue, frag = document.createDocumentFragment();
      let last = 0, m, any = false;
      MATH_RE.lastIndex = 0;
      while ((m = MATH_RE.exec(src))) {
        any = true;
        if (m.index > last) frag.appendChild(document.createTextNode(src.slice(last, m.index)));
        const display = m[1] !== undefined, tex = (display ? m[1] : m[2]).trim();
        const span = document.createElement('span');
        span.className = display ? 'math-tex math-display' : 'math-tex';
        span.dataset.tex = tex;
        span.innerHTML = window.renderMathTex(tex, display);
        frag.appendChild(span);
        last = m.index + m[0].length;
      }
      if (!any) return;
      if (last < src.length) frag.appendChild(document.createTextNode(src.slice(last)));
      n.parentNode.replaceChild(frag, n);
    });
    return root;
  }
  window.renderMathInContainer = renderMathInContainer;

  function renderList() {
    const items = inCategory();
    $('lesson-heading').textContent = t().lessonsHeading;
    const inp = $('lesson-search');
    inp.placeholder = t().nav.searchPlaceholder; inp.setAttribute('aria-label', t().nav.searchAria);
    $('lesson-items').innerHTML = items.length
      ? items.map((l) =>
          `<button type="button" data-lesson="${l.id}" class="${l.id === state.lessonId ? 'active' : ''}${done.has(l.id) ? ' is-done' : ''}">` +
          `<span class="lesson-head"><span class="lesson-ico">${iconSvg(l.category)}</span>` +
          `<span class="lesson-no">${kh(lessonNo(l))}</span>` +
          `<span class="lesson-name">${esc(ltext(l).title)}</span>` +
          (done.has(l.id) ? `<span class="done-mark" role="img" aria-label="${esc(t().progress.doneAria)}">✓</span>` : '') + `</span>` +
          `<span class="chips"><span class="grade-chip" title="${esc(gradeText(l))}">${esc(gradeShort(l))}</span>` +
          `<span class="grade-chip track-chip track-${l.track || 'core'}" title="${esc(trackLabel(l))}">${esc(trackShort(l))}</span></span></button>`).join('')
      : `<p class="soon-note">${esc(state.query ? t().nav.noResults : t().soon.list)}</p>`;
    renderMathInContainer($('lesson-items'));
  }

  function renderSoon() {                         // ក្រុមគ្មានមេរៀន: បង្ហាញ «ឆាប់ៗនេះ» ដោយមិនមាន error
    Construct2D.unmount(); View3D.unmount();
    const S = t().soon;
    $('figure-pane').innerHTML = `<div class="placeholder soon-figure">${esc(S.figure)}</div>`;
    $('text-pane').innerHTML =
      `<span class="badge">${esc(t().categories[state.category] || '')}</span>` +
      (state.query ? `<h2>${esc(t().nav.noResults)}</h2>` : `<h2>${esc(S.title)}</h2><p>${esc(S.text)}</p>`);
  }

  /** ធ្វើបច្ចុប្បន្នភាពបញ្ជី/ក្រុម ដោយរក្សារូបដែលកំពុងបង្ហាញ */
  function refreshNav() {
    const had = state.lessonId;
    pickLesson();
    renderGradeTabs(); renderPills(); renderList(); updateProgress();
    if (state.lessonId !== had) renderLesson();
  }

  function renderLesson(pendingTab) {
    state.tab = 0;
    const lesson = LESSONS.find((l) => l.id === state.lessonId);
    if (!lesson) { renderSoon(); return; }
    state.section = lesson.section;
    const tx = ltext(lesson);
    $('text-pane').classList.remove('mode-construct');
    quizSel = { wrong: null };

    // ផ្នែកអក្សរ (បង្កើតមុន ដើម្បីឱ្យរូបអាចធ្វើបច្ចុប្បន្នភាពតម្លៃបាន)
    const summary = tx.summary
      ? `<h3>${esc(t().summaryHeading)}</h3><ul>${tx.summary.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`
      : '';
    const facts = tx.facts
      ? `<h3>${esc(t().factsHeading)}</h3><div class="facts-wrap"><table class="facts">${tx.facts.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table></div>`
      : '';
    const property = tx.property ? `<p><strong>${esc(tx.property)}</strong></p>` : '';
    const conclusion = property + facts + summary;
    const theory = lesson.revealTheory && conclusion
      ? `<details class="theory"><summary>${esc(t().theoryOpen)}</summary>${conclusion}</details>`
      : conclusion;
    const realLife = tx.realLife
      ? `<div class="reallife"><h3>${esc(t().realLifeHeading)}</h3><p>${esc(tx.realLife)}</p></div>` : '';
    chal = lesson.challenges && lesson.challenges.length
      ? { list: lesson.challenges, lesson, i: 0, done: false, armed: false } : null;
    const live = liveHTML(lesson.id);
    const catLabel = lesson.category && t().categories[lesson.category];
    $('text-pane').innerHTML =
      (chal ? `<div class="challenge" id="challenge-box">${challengeInner()}</div>` : '') +
      `<div class="badges"><span class="badge">${esc(gradeText(lesson))}</span>` +
      `<span class="badge badge-track track-${lesson.track || 'core'}">${esc(trackLabel(lesson))}</span>` +
      (catLabel ? `<span class="badge badge-cat">${esc(catLabel)}</span>` : '') +
      `<button type="button" class="copy-link-btn" id="copy-link-btn">${esc(t().copyLink)}</button>` +
      `<button type="button" class="qr-btn" id="qr-btn" aria-haspopup="dialog">${esc(t().qrBtn)}</button></div>` +
      `<h2>${esc(tx.title)}</h2><p>${esc(tx.intro)}</p>` +
      live +
      `<h3>${esc(tx.stepsTitle || t().stepsHeading)}</h3><ol class="steps">${tx.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` +
      theory + realLife + quizHTML(lesson.id);
    renderMathInContainer($('text-pane'));

    // ផ្នែករូប
    const fig = $('figure-pane');
    if (lesson.section === '2d' || Construct2D.has(lesson.id)) {   // មេរៀន 3D ដែលចុះឈ្មោះក្នុង Construct2D (ឧ. pyramid-g8) ប្រើ SVG projection
      View3D.unmount();
      Construct2D.mount(fig, lesson, { onUpdate: updateLive, fmtNum: kh, onStep: highlightStep, onMode: (m) => $('text-pane').classList.toggle('mode-construct', m === 'construct'), labels: Object.assign({}, t().fig, (t().figToggle || {})[lesson.id] || {}, { aria: (t().figAria || {})[lesson.id] || t().fig.aria }) });
    } else {
      Construct2D.unmount();
      View3D.mount(fig, lesson, { onUpdate: updateLive, fmtNum: kh, labels: Object.assign({}, t().fig3d, (t().fig3dLesson || {})[lesson.id] || {}) });
    }
    if (chal) chal.armed = true;                  // ចាប់ផ្តើមពិនិត្យបេសកកម្ម បន្ទាប់ពីរូបបង្ហាញរួច
    setupTabHash(fig, pendingTab);
  }

  /* ---------- Direct Link: #lessonId ឬ #lessonId/tabIndex (tabIndex ចាប់ពី 0; Tab ទី ១ = គ្មាន) ---------- */
  /** លីងចាស់ → ID ថ្មី (មេរៀនដែលត្រូវបានជំនួស) */
  const HASH_ALIAS = { pythagoras: 'pythagoras-g8' };
  const hashId = (id) => (Object.prototype.hasOwnProperty.call(HASH_ALIAS, id) ? HASH_ALIAS[id] : id);
  const lessonHash = () => '#' + state.lessonId + (state.tab > 0 ? '/' + state.tab : '');
  function writeHash() {
    if (!state.lessonId || location.hash === lessonHash()) return;
    try { history.replaceState(null, '', location.pathname + location.search + lessonHash()); } catch (e) { /* file:// ខ្លះមិនអនុញ្ញាត */ }
  }
  /** រក Tab ជាន់ក្រៅនៃរូប (ប៊ូតុង .mode-switch ឬ select.mode-select) */
  function setupTabHash(fig, pendingTab) {
    const sw = fig.querySelector('.mode-switch'), sel = fig.querySelector('select.mode-select');
    const btns = sw ? Array.from(sw.querySelectorAll(':scope > button')) : [];
    const count = sel ? sel.options.length : btns.length;
    const go = (i) => { if (sel) { sel.selectedIndex = i; sel.dispatchEvent(new Event('change')); } else btns[i].click(); };
    if (pendingTab > 0 && pendingTab < count) go(pendingTab);
    state.tab = pendingTab > 0 && pendingTab < count ? pendingTab : 0;
    btns.forEach((b, i) => b.addEventListener('click', () => { state.tab = i; writeHash(); }));
    if (sel) sel.addEventListener('change', () => { state.tab = sel.selectedIndex; writeHash(); });
    writeHash();
  }
  function routeHash() {
    const m = /^#([A-Za-z0-9_-]+)(?:\/(\d{1,2}))?$/.exec(location.hash);
    const lesson = m && LESSONS.find((l) => l.id === hashId(m[1]));
    if (!lesson) {                                  // hash ខុស/គ្មានមេរៀន → Dashboard ធម្មតា
      if (location.hash) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* */ } }
      return false;
    }
    const tab = m[2] ? parseInt(m[2], 10) : 0;
    if (state.lessonId === lesson.id && state.tab === tab) { writeHash(); return true; }
    state.grade = 'all'; state.category = 'all'; state.query = '';
    const q = $('lesson-search'); if (q) q.value = '';
    state.lessonId = lesson.id;
    if (ready) { renderGradeTabs(); renderPills(); renderList(); }
    renderLesson(tab);
    writeHash();
    return true;
  }
  window.addEventListener('hashchange', () => { if (location.hash !== lessonHash()) routeHash(); });
  $('text-pane').addEventListener('click', (e) => {
    const b = e.target.closest('#copy-link-btn');
    if (!b) return;
    const url = location.href.split('#')[0] + lessonHash();
    const ok = () => { b.textContent = t().copied; setTimeout(() => { if (b.isConnected) b.textContent = t().copyLink; }, 1500); };
    const fallback = () => { const ta = document.createElement('textarea'); ta.value = url; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (er) { /* */ } ta.remove(); ok(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, fallback); else fallback();
  });

  /* ---------- QR Code Modal (បង្កើតក្នុង browser ដោយ vendor/qrcode) ---------- */
  function qrCanvas(text, size) {
    const q = window.qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(), quiet = 4, cell = Math.max(1, Math.floor(size / (n + quiet * 2)));
    const px = cell * (n + quiet * 2), c = document.createElement('canvas');
    c.width = c.height = px;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, px, px); g.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + quiet) * cell, (r + quiet) * cell, cell, cell);
    return c;
  }
  function closeQR() {
    const m = $('qr-modal');
    if (!m) return;
    const opener = m._opener;
    m.parentNode.removeChild(m);
    if (opener && opener.isConnected) opener.focus();
  }
  function openQR(opener) {
    closeQR();
    const lesson = LESSONS.find((l) => l.id === state.lessonId);
    const title = (lesson && ltext(lesson).title) || state.lessonId;
    const btns = document.querySelectorAll('#figure-pane > .mode-switch > button');
    const sel = document.querySelector('#figure-pane .mode-select');
    const tabName = btns.length ? (btns[state.tab] || btns[0]).textContent.trim() : sel ? sel.options[sel.selectedIndex].text.trim() : '';
    const url = location.href;
    const m = document.createElement('div');
    m.id = 'qr-modal'; m.className = 'qr-modal'; m._opener = opener;
    m.innerHTML = `<div class="qr-card" role="dialog" aria-modal="true" aria-labelledby="qr-h"><h3 id="qr-h">${esc(title)}</h3>` +
      `<p class="qr-sub">${esc(t().qrTab)}: ${esc(tabName || String(state.tab + 1))}</p><div class="qr-img" id="qr-img"></div>` +
      `<p class="qr-url">${esc(url)}</p><div class="qr-actions"><button type="button" id="qr-dl" class="qr-act">${esc(t().qrDownload)}</button>` +
      `<button type="button" id="qr-close" class="qr-act qr-act-sec">${esc(t().qrClose)}</button></div></div>`;
    document.body.appendChild(m);
    let canvas = null;
    try { canvas = qrCanvas(url, 360); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'QR'); $('qr-img').appendChild(canvas); }
    catch (er) { $('qr-img').textContent = t().qrFail; $('qr-dl').disabled = true; }
    $('qr-dl').addEventListener('click', () => {
      if (!canvas) return;
      const a = document.createElement('a'); a.href = canvas.toDataURL('image/png');
      a.download = 'qr-' + state.lessonId + (state.tab > 0 ? '-' + state.tab : '') + '.png';
      document.body.appendChild(a); a.click(); a.parentNode.removeChild(a);
    });
    $('qr-close').addEventListener('click', closeQR);
    m.addEventListener('click', (e) => { if (e.target === m) closeQR(); });
    $('qr-close').focus();
  }
  $('text-pane').addEventListener('click', (e) => { const b = e.target.closest('#qr-btn'); if (b) openQR(b); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('qr-modal')) { e.stopPropagation(); closeQR(); } }, true);

  /* ---------- សំណួរផ្ទៀងផ្ទាត់ខ្លី (Quick Concept Check) ---------- */
  function quizInner(id) {
    const Q = (t().quiz || {})[id];
    if (!Q) return '';
    const isDone = done.has(id);
    return `<h3>${esc(t().quizHeading)}</h3><p class="quiz-q">${esc(Q.q)}</p>` +
      `<div class="quiz-opts" role="group" aria-label="${esc(t().quizHeading)}">` +
      Q.options.map((o, i) =>
        `<button type="button" data-quiz-opt="${i}" class="quiz-opt${quizSel.wrong === i ? ' wrong' : ''}${isDone && i === Q.answer ? ' correct' : ''}">${esc(o)}</button>`).join('') + `</div>` +
      (quizSel.wrong !== null ? `<p class="quiz-bad" role="status">${esc(t().quizWrong)}</p>` : '') +
      (isDone ? `<p class="quiz-ok" role="status">${esc(t().quizRight)} ${esc(Q.explain)}</p>` : '');
  }
  function quizHTML(id) {
    const inner = quizInner(id);
    return inner ? `<div class="quiz" id="quiz-box" data-lesson="${esc(id)}">${inner}</div>` : '';
  }
  function answerQuiz(i) {
    const id = state.lessonId, Q = (t().quiz || {})[id];
    if (!Q) return;
    if (i === Q.answer) {
      quizSel = { wrong: null };
      const fresh = !done.has(id);
      done.add(id);
      if (fresh) { saveDone(); renderList(); updateProgress(); }
    } else quizSel = { wrong: i };
    const box = $('quiz-box');
    if (box) { box.innerHTML = quizInner(id); renderMathInContainer(box); }
  }

  /* ---------- សូចនាករវឌ្ឍនភាព ---------- */
  let resetArmed = null;
  function updateProgress() {
    const k = LESSONS.filter((l) => done.has(l.id)).length, P = t().progress;
    $('progress-text').textContent = P.text.replace('{k}', kh(k)).replace('{n}', kh(LESSONS.length));
    $('progress-text').dataset.done = String(k);
    const b = $('progress-reset');
    b.textContent = resetArmed ? P.confirm : P.reset;
    b.classList.toggle('armed', !!resetArmed);
  }
  function disarmReset() { if (resetArmed) { clearTimeout(resetArmed); resetArmed = null; } updateProgress(); }

  /* ---------- របៀបបញ្ចាំងក្នុងថ្នាក់ (Projector / Focus Mode) ---------- */
  function setProjector(on) {
    const was = document.body.classList.contains('projector');
    document.body.classList.toggle('projector', on);
    $('projector-btn').setAttribute('aria-pressed', String(on));
    $('projector-exit').hidden = !on;
    if (on && !was) {
      try { const r = document.documentElement.requestFullscreen; if (r) { const p = r.call(document.documentElement); if (p && p.catch) p.catch(() => {}); } } catch (e) { /* ignore */ }
      $('projector-exit').focus();
    } else if (!on && was) {
      try { if (document.fullscreenElement && document.exitFullscreen) { const p = document.exitFullscreen(); if (p && p.catch) p.catch(() => {}); } } catch (e) { /* ignore */ }
      $('projector-btn').focus();
    }
  }

  /** បន្លិចជំហានទី k (1-based) ក្នុងបញ្ជីជំហាននៃ pane អក្សរ; null = លុបការបន្លិច */
  function highlightStep(k) {
    document.querySelectorAll('#text-pane ol.steps > li').forEach((li, i) => {
      const on = k != null && i + 1 === k;
      li.classList.toggle('step-active', on);
      if (on) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
  }

  /* ---------- បេសកកម្មតូច (Mini-Challenge) ---------- */
  let chal = null;                                // {list, i, done, armed} ឬ null
  function challengeInner() {
    const C = t().challenge, n = chal.list.length, cur = chal.list[chal.i];
    const last = chal.i === n - 1;
    return `<div class="challenge-head"><strong>🎯 ${esc(C.heading)}</strong>` +
      `<span class="challenge-count">${kh(chal.i + 1)} / ${kh(n)}</span></div>` +
      `<p class="challenge-text">${esc(lchal(chal.lesson, chal.i))}</p>` +
      (chal.done
        ? `<div class="challenge-ok" role="status"><span>${esc(C.success)}</span>` +
          (last ? `<span class="challenge-all">${esc(C.allDone)}</span>`
                : `<button type="button" data-challenge-next>${esc(C.next)}</button>`) + `</div>`
        : '');
  }
  function checkChallenge(raw) {
    if (!chal || !chal.armed || chal.done) return;
    let ok = false;
    try { ok = !!chal.list[chal.i].test(raw); } catch (e) { ok = false; }
    if (!ok) return;
    chal.done = true;
    const box = $('challenge-box');
    if (box) { box.innerHTML = challengeInner(); renderMathInContainer(box); }
  }

  function liveHTML(id) {
    const lesson = LESSONS.find((l) => l.id === id);
    const G = lesson && llive(lesson);     // បន្ទះតម្លៃទូទៅសម្រាប់មេរៀនថ្មីៗ
    if (G) {
      return `<div class="live" aria-live="polite"><h3>${esc(G.heading || t().live.heading)}</h3>` +
        (G.hint ? `<p class="hint">${esc(G.hint)}</p>` : '') +
        `<table>${G.rows.map((r) => `<tr><th>${esc(r.label)}</th><td><span id="v-${r.key}"></span>${esc(r.unit || '')}</td></tr>`).join('')}</table>` +
        (G.notes || []).map((n) => `<p class="ok">✓ ${esc(n)}</p>`).join('') + `</div>`;
    }
    if (id === 'angle-bisector') {
      const L = t().liveAngle;
      const row = (k) => `<tr><th>${L[k]}</th><td><span id="v-${k}"></span>${L.unit}</td></tr>`;
      return `<div class="live" aria-live="polite"><h3>${esc(L.heading)}</h3><p class="hint">${esc(L.hint)}</p>` +
        `<table>${row('ABC')}${row('ABD')}${row('DBC')}</table>` +
        `<p class="ok">✓ ${esc(L.equal)}</p><p class="ok">✓ ${esc(L.half)}</p></div>`;
    }
    if (id === 'circumcircle') {
      const L = t().liveCircle;
      const row = (name, k, u) => `<tr><th>${name}</th><td><span id="v-${k}"></span>${u}</td></tr>`;
      return `<div class="live" aria-live="polite"><h3>${esc(L.heading)}</h3><p class="hint">${esc(L.hint)}</p>` +
        `<p class="sub">${esc(L.sides)}</p><table>${row('BC', 'sBC', '')}${row('CA', 'sCA', '')}${row('AB', 'sAB', '')}</table>` +
        `<p class="sub">${esc(L.angles)}</p><table>${row('$\\angle A$', 'angA', '°')}${row('$\\angle B$', 'angB', '°')}${row('$\\angle C$', 'angC', '°')}</table>` +
        `<p class="sub">${esc(L.radii)}</p><table>${row('OA', 'OA', '')}${row('OB', 'OB', '')}${row('OC', 'OC', '')}${row('R', 'R', '')}</table>` +
        `<p class="ok">✓ ${esc(L.equal)}</p><p class="ok">✓ ${esc(L.note)}</p></div>`;
    }
    if (id !== 'perp-bisector') return '';
    const L = t().live;
    return `<div class="live" aria-live="polite"><h3>${esc(L.heading)}</h3>` +
      `<p class="hint">${esc(L.hint)}</p>` +
      `<table><tr><th>${L.AM}</th><td><span id="v-AM"></span> ${esc(L.unit)}</td></tr>` +
      `<tr><th>${L.MB}</th><td><span id="v-MB"></span> ${esc(L.unit)}</td></tr>` +
      `<tr><th>${L.AB}</th><td><span id="v-AB"></span> ${esc(L.unit)}</td></tr></table>` +
      `<p class="ok">✓ ${esc(L.equal)}</p><p class="ok">✓ ${esc(L.perp)}</p></div>`;
  }

  function updateLive(v, raw) {
    if (raw) checkChallenge(raw);
    Object.keys(v).forEach((k) => {
      const n = document.getElementById('v-' + k);
      if (!n) return;
      const x = v[k];
      if (x && typeof x === 'object' && typeof x.tex === 'string' && window.renderMathTex) {   // {tex, plain} = បង្ហាញជា KaTeX; plain ទុកសម្រាប់ផ្ទៀងផ្ទាត់
        n.innerHTML = window.renderMathTex(x.tex); n.dataset.plain = x.plain == null ? '' : String(x.plain);
      } else {
        const str = typeof x === 'number' ? x.toFixed(1) : String(x);   // string = lesson ធ្វើទ្រង់ទ្រាយខ្លួនឯង
        const tex = typeof x === 'number' || !window.MathTexify ? str : window.MathTexify.convert(str);   // កន្សោមគណិតវិទ្យាក្នុងតម្លៃ → $...$ → KaTeX
        n.textContent = tex;
        if (tex !== str) { n.dataset.plain = str; renderMathInContainer(n); } else delete n.dataset.plain;
      }
    });
  }

  /* ---------- ព្រឹត្តិការណ៍ ---------- */
  $('text-pane').addEventListener('click', (e) => {
    const qb = e.target.closest('button[data-quiz-opt]');
    if (qb) { answerQuiz(+qb.dataset.quizOpt); return; }
    if (!e.target.closest('button[data-challenge-next]') || !chal || !chal.done) return;
    if (chal.i < chal.list.length - 1) { chal.i++; chal.done = false; $('challenge-box').innerHTML = challengeInner(); renderMathInContainer($('challenge-box')); }
  });
  document.querySelector('.lang-switch').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-lang]');
    if (!b || !I18N[b.dataset.lang] || b.dataset.lang === state.lang) return;
    state.lang = b.dataset.lang;
    saveLang();
    if (resetArmed) { clearTimeout(resetArmed); resetArmed = null; }
    renderAll(state.tab);                           // បង្ហាញមេរៀនដដែលឡើងវិញជាភាសាថ្មី (វឌ្ឍនភាពមិនប្តូរ)
  });
  $('progress-reset').addEventListener('click', () => {
    if (!resetArmed) {                              // ចុចលើកទី ១ → សុំបញ្ជាក់ (បិទវិញក្រោយ ៤ វិនាទី)
      resetArmed = setTimeout(() => { resetArmed = null; updateProgress(); }, 4000);
      updateProgress();
      return;
    }
    clearTimeout(resetArmed); resetArmed = null;
    clearDone();
    renderList(); updateProgress();
    const box = $('quiz-box');
    if (box) { box.innerHTML = quizInner(box.dataset.lesson); renderMathInContainer(box); }
  });
  $('projector-btn').addEventListener('click', () => setProjector(!document.body.classList.contains('projector')));
  $('projector-exit').addEventListener('click', () => setProjector(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('projector')) setProjector(false); });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('projector')) setProjector(false); });
  $('grade-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-grade]');
    if (!b || b.dataset.grade === state.grade) return;
    state.grade = b.dataset.grade;
    applyFilters();
  });
  $('lesson-search').addEventListener('input', (e) => { state.query = e.target.value; applyFilters(); });
  $('lesson-search').addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.query) { e.stopPropagation(); e.target.value = ''; state.query = ''; applyFilters(); } });
  $('category-pills').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-category]');
    if (!b || b.dataset.category === state.category) return;
    state.category = b.dataset.category;
    applyFilters();
  });
  $('lesson-list').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-lesson]');
    if (!b) return;
    state.lessonId = b.dataset.lesson;
    renderList(); renderLesson();
    if (isSmallScreen()) setSidebar(false);          // អេក្រង់តូច: បិទបញ្ជីស្វ័យប្រវត្តិ ក្រោយជ្រើសមេរៀន
  });

  /* Sidebar រំកិលចេញ-ចូល: body.sidebar-collapsed; ចងចាំជម្រើសក្នុង localStorage */
  const SIDEBAR_KEY = 'geolab.sidebar';
  const isSmallScreen = () => window.matchMedia('(max-width: 900px)').matches;
  function renderSidebarBtn() {
    const open = !document.body.classList.contains('sidebar-collapsed');
    const btn = $('sidebar-toggle');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = (open ? '◀ ' : '☰ ') + (open ? t().nav.sidebarHide : t().nav.sidebarShow);
  }
  function setSidebar(open, persist) {
    document.body.classList.toggle('sidebar-collapsed', !open);
    renderSidebarBtn();
    if (persist) { try { localStorage.setItem(SIDEBAR_KEY, open ? 'open' : 'closed'); } catch (e) { /* */ } }
    setTimeout(() => window.dispatchEvent(new Event('resize')), 280);   // ឱ្យ canvas/3D ស្មើទំហំថ្មី
  }
  $('sidebar-toggle').addEventListener('click', () => setSidebar(document.body.classList.contains('sidebar-collapsed'), true));
  try { if (!isSmallScreen() && localStorage.getItem(SIDEBAR_KEY) === 'closed') document.body.classList.add('sidebar-collapsed'); } catch (e) { /* */ }

  /** ប្តូរតម្រង (ថ្នាក់/ប្រធានបទ/ស្វែងរក): ធ្វើបច្ចុប្បន្នភាពចំនួន+បញ្ជី; បង្ហាញមេរៀនឡើងវិញតែពេលមេរៀនសកម្មប្តូរ */
  function applyFilters() {
    const had = state.lessonId;
    pickLesson();
    renderGradeTabs(); renderPills(); renderList();
    if (state.lessonId !== had || !state.lessonId) renderLesson();
  }

  function renderAll(pendingTab) {
    document.documentElement.lang = state.lang;
    $('app-title').textContent = t().appTitle;
    document.title = t().appTitle;
    document.querySelectorAll('.lang-switch button[data-lang]').forEach((b) => {
      const on = b.dataset.lang === state.lang;
      b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on));
      if (!b.getAttribute('class')) b.removeAttribute('class');
    });
    $('projector-btn').textContent = t().projector.enter;
    $('projector-exit').textContent = '✕ ' + t().projector.exit;
    updateProgress(); renderSidebarBtn();
    renderGradeTabs(); renderPills(); renderList(); renderLesson(pendingTab);
  }

  function boot() {
    if (ready) return;
    pickLesson();
    ready = true;
    const initTab = (() => { const m = /^#([A-Za-z0-9_-]+)(?:\/(\d{1,2}))?$/.exec(location.hash); const l = m && LESSONS.find((x) => x.id === hashId(m[1])); if (l) { state.lessonId = l.id; return m[2] ? parseInt(m[2], 10) : 0; } return 0; })();
    renderAll(initTab);
    if (!state.lessonId || !location.hash.startsWith('#' + state.lessonId)) routeHash();
  }
  window.GeoLab.boot = boot;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
