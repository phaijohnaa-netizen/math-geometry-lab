# Math_Geometry-Lab — ច្បាប់ការងារ / Working Rules

**Language Rule:** Always respond, explain, and report to the user strictly in **Khmer (ភាសាខ្មែរ)** — never reply in Thai or other languages.

## 1. Token Efficiency & Targeted Editing
- កុំស្វែងរកទូទាំងគម្រោងដោយគ្មានគោលដៅ។ កុំអានឯកសារធំទាំងមូល បើដឹងថាត្រូវកែត្រង់ណា — អានតែផ្នែក/បន្ទាត់ដែលពាក់ព័ន្ធ។
  ឯកសារសំខាន់: `construct-2d.js`, `lessons/grade9-moeys-b1.js`, `lessons/grade9-moeys-b2.js`, `lessons/grade9-moeys-b3.js`, `index.html`, `styles.css`, `app.js`។
- កុំអានឯកសារតេស្តធំៗទាំងមូល លើកលែងតែត្រូវកែ/ពិនិត្យករណីតេស្តជាក់លាក់។
- ពេលកែ ១ មុខងារ/ជំហានតូច រត់តែ test script ដែលពាក់ព័ន្ធមុន (ឧ. `run-construct-anim.sh` ឬ `grade9-b1`)។
  មុន `git commit` ទើបរត់ឈុតពេញ: `b1`, `b2`, `b3`, `katex`, `construct-anim` + `node --check`។

## 2. System & Quality Guardrails
- រក្សា HTML, CSS, JS សាមញ្ញ ដាច់ដោយឡែកជាម៉ូឌុល។ គ្មាន framework ធ្ងន់។
- UI/ស្លាក/អត្ថបទ/បេសកកម្ម/សំណួរ quiz ថ្មីទាំងអស់ ត្រូវមាន KM និង EN គ្រប់ទី (គ្មានអក្សរខ្មែរក្នុង EN, គ្មានអង់គ្លេសឆៅក្នុង KM) ហើយដំណើរការល្អក្នុង Projector Mode។
- ការពារ `NaN`, `Infinity`, `.katex-error`, `$` ឆៅ និងការហូរចេញក្រៅ `viewBox` ពេលអូសចំណុច ឬប្តូរទំហំ។
- ធ្វើម្តងមួយជំហានតាមសំណើ → តេស្តឱ្យជាប់ → `git commit`។ **កុំ `git push`** រហូតមានបញ្ជាច្បាស់។

## 3. Concise Reporting & Context Hygiene
- ចប់ ១ ជំហាន: សង្ខេបខ្លីៗ — ឯកសារកែ, លទ្ធផលតេស្ត, commit hash, ចំណុចកត់សម្គាល់សំខាន់។
- ចប់ជំហានតូច ឬមុនជំហានថ្មី បើ context វែង ណែនាំអ្នកប្រើប្រើ `/clear` ឬបើកវគ្គថ្មី។

## 4. Session Reminder Rule
ពេលចាប់ផ្តើមវគ្គថ្មី ឬក្រោយ `/clear`: ពិនិត្យ `git status` និង `git log -n 3` ដោយសង្ខេប រួចរំលឹក ៣ ចំណុច៖
1. ជំហានបច្ចុប្បន្ន និងជំហានបន្ទាប់ដែលត្រូវធ្វើ។
2. ចំណុចដែលគួរពិនិត្យលើ Browser មុន `git push` ទៅ GitHub Pages។
3. សួរថាចង់ធ្វើតែ ១ ជំហានតូចណាមួយមុន។

## 5. Quick File Map (ផែនទីឯកសារ)
- `index.html` — ទំព័រ/Dashboard; `app.js` — logic UI, nav, ភាសា KM/EN; `styles.css` — រចនាប័ទ្ម + Projector Mode។
- `construct-2d.js` — `Construct2D` ចលនាសង់ 2D; `tools-2d.js` — ឧបករណ៍ 2D; `view-3d.js` — 3D; `mathtex.js` — KaTeX។
- `lessons/` — `grade9-moeys-b1|b2|b3.js` (ថ្នាក់ទី ៩), `angles|circles|quads|triangles|transforms|solids-3d.js`។
- `tests/` — `*.test.js` + `run-*.sh` (`construct-anim`, `grade9-b1|b2|b3`, `katex`, `nav`)។
- `vendor/`, `fonts/` — បណ្ណាល័យ/ពុម្ពអក្សរ (កុំអាន/កែ)។

## 6. Construction Animation Standard (ស្តង់ដារចលនាសង់)
- រាល់ចលនាសង់ `Construct2D` ត្រូវបង្ហាញជំហានឧបករណ៍ពិតប្រាកដ៖ ធ្នូដែកឈានពុះមុំ/រកចំណុចកណ្តាល, បន្ទាត់កែងរំកិលគូសបន្ទាត់ស្រប/កែង។
- ហាមគូសបន្ទាត់ចុងក្រោយកាត់ផ្ទាល់ដោយរំលងធ្នូ។
- ធ្នូ និងសញ្ញាបណ្តោះអាសន្នទាំងអស់ ត្រូវបន្ថយ opacity ឬលាក់ភ្លាមៗ ពេលអូសចំណុច ប្តូរ Tab ឬចុច Reset។

## 7. Grade Roadmap (លំដាប់ផែនការ)
ថ្នាក់ទី ៩ (បង្ហើយ ១០០% រួមទាំង Thales គ្រប់ទម្រង់ និង Dashboard) → ថ្នាក់ទី ៧ → ថ្នាក់ទី ៨ → ថ្នាក់ទី ១០–១២ (ខ្សែកោងកោណិច៖ ប៉ារ៉ាបូល, អេលីប, អ៊ីពែបូល ដោយឧបករណ៍សង់តាមនិយមន័យធរណីមាត្រ និង វ៉ិចទ័រ 2D & 3D)។
