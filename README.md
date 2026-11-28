# Math_Geometry-Lab — មន្ទីរពិសោធន៍ធរណីមាត្រ

## ខ្មែរ

កម្មវិធីរៀនធរណីមាត្រអន្តរកម្ម សម្រាប់សិស្សថ្នាក់ទី ៧–១២។

- **២៨ មេរៀន** ទាំងធរណីមាត្រ 2D និងរូបធាតុ 3D
- **ឧបករណ៍សង់ផ្ទាល់** — អូស ប្តូរ និងសង់រូបភាពដោយខ្លួនឯង ឃើញលទ្ធផលភ្លាមៗ
- **ពីរភាសា** ខ្មែរ / English (ប្តូរបានគ្រប់ពេល)
- **ប្រើបានគ្រប់ទីកន្លែង** — បើក `index.html` ដោយផ្ទាល់ (offline មិនចាំបាច់មានអ៊ីនធឺណិត) ឬដាក់លើ GitHub Pages

### របៀបប្រើ
បើកឯកសារ `index.html` ក្នុង browser ។ គ្មានការដំឡើង ឬ build ទេ។

## English

An interactive geometry learning app for students in grades 7–12.

- **28 lessons** covering 2D geometry and 3D solids
- **Live construction tools** — drag, adjust and build figures and see results instantly
- **Bilingual** Khmer / English (switch at any time)
- **Works anywhere** — open `index.html` directly (fully offline) or host on GitHub Pages

### Usage
Open `index.html` in a browser. No install or build step required.

English mode follows Cambridge (UK) terminology (e.g. *trapezium*).

## Structure

| Path | Purpose |
|------|---------|
| `index.html` | Entry point |
| `app.js` | App shell, i18n, quiz, built-in lessons |
| `lessons/` | Lesson modules (angles, triangles, quadrilaterals, circles, transformations, 3D solids, Grade 9 MoEYS batches 1–3) |
| `tests/` | Headless-Chrome tests: `tests/run-grade9-b1.sh`, `tests/run-grade9-b2.sh`, `tests/run-grade9-b3.sh`, `tests/run-katex.sh` (KaTeX across all 28 lessons, KM + EN) |
| `tools-2d.js`, `construct-2d.js`, `view-3d.js` | Shared 2D tools, constructions and 3D viewer |
| `fonts/` | Bundled Khmer fonts |
| `vendor/katex/` | KaTeX 0.16.11 (MIT), bundled so the app works offline; lesson text writes maths as `$...$` / `$$...$$` and `renderMathInContainer()` renders it |
| `mathtex.js` | `MathTexify.convert()` — turns plain-text formulas in live values (e.g. `a ÷ sin A`, `√3/2`) into LaTeX at runtime |
