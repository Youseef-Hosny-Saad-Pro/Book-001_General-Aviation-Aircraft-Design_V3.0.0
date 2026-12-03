# إضافة حلقة جديدة

المحرك (الطائرة، الحظيرة، المحلل، المخزن) لا يُلمس. الحلقة الجديدة بيانات فقط.

## الخطوات

### 1. أنشئ مجلد الحلقة

```bash
mkdir chapters/chapter-11
```

### 2. انسخ صفحة HTML

انسخ `chapters/chapter-10/index.html` إلى `chapters/chapter-11/index.html` وعدّل:

- `<title>` وعنوان الغلاف.
- `data-chapter="chapter-11"` على `<body>`.
- لا تحتاج تعديل المسار، فكل الملفات النسبية متطابقة (`/src/main.tsx`).

`vite.config.ts` يكتشف مجلدات `chapters/chapter-*` تلقائيًا، فلا حاجة لتسجيل
المدخل يدويًا.

### 3. اكتب المحتوى

```ts
// chapters/chapter-11/content.ts
import type { ChapterContent } from '../../src/systems/chapterTypes';

export const chapter: ChapterContent = {
  id: 'chapter-11',
  number: 11,
  part: 5,
  partLabel: 'الجزء الخامس — التصميم',
  title: 'عنوان الحلقة',
  subtitle: 'سطر توضيحي',
  readingMinutes: 12,
  objectives: ['هدف أول', 'هدف ثانٍ'],
  preset: { flight: { alpha: 4, altitude: 1500, velocity: 65 } },
  sceneInstruction: 'ما يجب أن يلاحظه المتعلّم في المشهد',
  blocks: [ /* ... */ ],
  quiz: { question: '...', options: [...], correct: 1, explanation: '...' },
  summary: ['...'],
};
```

`preset` يطبّق سيناريو المشهد عبر `loadPreset`، وكل قيمة فيه يجب أن تقع داخل
حدود المختبرات (يفحصها الاختبار).

### 4. سجّل الحلقة

- `src/systems/chapterManifest.ts`: أضف عنصرًا بالمعرّف والعنوان والجزء.
  ترتيب الأجزاء الحالي: 1 = 1–3، 2 = 4/6/7، 3 = 5، 4 = 8/9، 5 = 10.
- `src/systems/ChapterRegistry.ts`: أضف مدخل التحميل الكسول:

```ts
'chapter-11': () => import('../../chapters/chapter-11/content'),
```

### 5. أضف بطاقة الانتقال

في محتوى الحلقة السابقة، عدّل بطاقة «الحلقة التالية» لتشير إلى `chapter-11`
(إن كانت آلية فستُحدَّث من الفهرس).

## أنواع الكتل المتاحة

| النوع | الاستخدام |
|-------|-----------|
| `prose` | نص تعليمي |
| `dialogue` | حوار بين شخصيات `cast.ts` |
| `equation` | معادلة LaTeX مع تعويض حيّ (`live`) |
| `lab` | مختبر شرائح (Sliders) |
| `metrics` | نتائج رقمية حيّة |
| `chart` | رسم من البيانات (`forces`, `polar`, `liftDistribution`, `atmosphere`, `power`, `stability`, `planform`, `vlmPanels`) |
| `table` | جدول ثابت |
| `note` | تنبيه أو تحذير |
| `quote` | اقتباس |

## قواعد يجب احترامها

1. **لا تحسب داخل المحتوى.** اقرأ القيم الحيّة من `ChapterView` عبر الكتل،
   ولا تكتب رقمًا ثابتًا مكان نتيجة محلّل.
2. **لا تستورد** `src/scene` أو `src/core/vlm|empirical` في `content.ts`.
   الاختبار يفشل عند المخالفة.
3. **المعادلات**: استخدم `equation` مع `live` لتعويض القيم الحالية، واذكر
   الصيغة العامة منفصلة عن النتيجة المحسوبة.
4. **الشخصيات**: الأسماء الأربعة فقط، من `cast.ts`.
5. **الوحدات SI**، والأرقام بـ `IBM Plex Mono` واتجاه LTR داخل سياق RTL.
6. **حدود المحلّل** تُذكر عند عرض نتائج VLM أو الانهيار.

## تحقّق قبل الدمج

```bash
npm test        # يشمل فحص سلامة الفهرس والعزل
npm run build   # يبني صفحة الحلقة الجديدة
```

افتح `/chapters/chapter-11/` مباشرة للتأكد من أنها تعمل وحدها، ثم تنقّل إليها
من الحلقة السابقة وتأكد أن `Canvas` لم يُعد بناؤه (عدّاد اللوحات يبقى 1).
