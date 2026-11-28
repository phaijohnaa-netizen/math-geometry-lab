ថតសម្រាប់មេរៀនថ្មីៗ (ជំហានក្រោយ) — មិនទាន់មានមេរៀនថ្មីទេ។

ឯកសារមេរៀនមួយៗ ត្រូវដាក់ក្នុង index.html ខាងក្រោម <script src="app.js">:

  (function () {
    // 1) សំណង់រូប (2D): Construct2D.register('id', (container, hooks, lesson) => {...});
    //    helper រួម: Construct2D.helpers = { attachDrag, makeHandle, buildControls, ... }
    //    ឬ 3D:       View3D.register('id', (container, hooks, lesson) => {...});
    //    helper រួម: View3D.helpers = { attachRotation, mountSolid, ... }
    // 2) អត្ថបទ: GeoLab.registerLesson({
    //      id, section: '2d'|'3d', category, grade: { from, to },
    //      text: { km: { title, intro, steps, stepsTitle?, property?, facts?, summary? } },
    //      live?: { km: { heading?, hint?, rows: [{ key, label, unit }], notes? } },  // តម្លៃដែល onUpdate({key: value}) បញ្ជូន
    //      i18n?: { km: { figAria: {...}, figToggle: {...}, fig3dLesson: {...} } }
    //    });
  })();

ក្រុម (category) ត្រូវតែជា id មួយក្នុង GeoLab.categories (មើល app.js)។
