import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt } from '../../src/systems/chapterTypes.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-06',
  number: 6,
  part: 'الجزء الثاني · أسس الديناميكا الهوائية (Aerodynamics Foundations)',
  partLabel: 'الجزء الثاني · أسس الديناميكا الهوائية (Aerodynamics Foundations)',
  kicker: 'الفصل السادس · حدود الرفع (Lift Limits)',
  title: 'الرفع والانهيار (Lift & Stall)',
  subtitle: 'الرفع (Lift) يزيد مع زاوية الهجوم (Angle of Attack)... حتى يتوقف. ما يحدث بعد ذلك ليس «رفعاً أكثر»، بل فقداناً مفاجئاً للسيطرة (Stall).',
  readingMinutes: 15,
  objectives: [
    'وصف العلاقة الخطية بين معامل الرفع (Lift Coefficient) وزاوية الهجوم (Angle of Attack) في المدى غير المنهار (Pre-Stall Regime).',
    'تعريف معامل الرفع الأقصى ثلاثي الأبعاد (3D Maximum Lift Coefficient) وشرح مصادر الهوامش.',
    'حساب سرعة الانهيار (Stall Speed) عند وزن (Weight) وكثافة (Air Density) محددين.',
    'التمييز بين انهيار الجذر (Root Stall) وانهيار الطرف (Tip Stall) وأثر التضييق (Taper Ratio).',
    'قراءة علامة الانهيار (Stall Flag) في اللوحة وعدم الوثوق بالأرقام بعدها.',
  ],
  preset: {
    alpha_deg: 6.0,
    altitude_m: 1500.0,
    airspeed_ms: 52.0,
  },
  scene: {
    overlays: { forceVectors: true, axes: false, liftRibbon: true, cgNp: true, vlmPanels: false },
    focus: 'wing',
    cameraPreset: 'front',
  },
  blocks: [
    {
      type: 'prose',
      html: '<p>الرفع (Lift) ليس قوة سحرية تزداد بلا نهاية. كلما زادت زاوية الهجوم (Angle of Attack)، زاد انحراف الهواء نحو الأسفل (Downwash)، وزادت قوة رد الفعل نحو الأعلى. لكن عند زاوية معينة يبدأ الجريان بالانفصال (Flow Separation) عن السطح العلوي، وينهار الرفع بسرعة فيما يعرف بالانهيار (Stall). تلك الزاوية ليست عيباً في التصميم؛ إنها حد فيزيائي لكل مقطع جناح (Airfoil).</p><p>هذا الفصل يشرح الحد من ثلاث جهات: ميل منحنى الرفع (Lift Curve Slope)، ومعامل الرفع الأقصى (Maximum Lift Coefficient)، وسرعة الانهيار (Stall Speed). وسترى أن الحلّال يعرف الحد ويحذّر عنده، لكنه لا يحاكي ما بعد الحد. هذه نقطة صدق مهمة: الأرقام بعد الانهيار (Post-Stall) ليست فيزياء، بل استمرار خطي لنموذج لم يعد صالحاً.</p>',
    },
    { type: 'heading', text: 'منحدر الرفع (Lift Curve Slope): خط مستقيم له نهاية', sub: 'في المدى العملي، C_L يزيد خطياً مع α. الميل يسمى C_Lα (Lift Curve Slope).' },
    {
      type: 'equation',
      block: {
        id: 'eq-lift-curve',
        title: 'منحنى الرفع الخطي (Linear Lift Curve)',
        tex: String.raw`C_L(\alpha) \;=\; C_{L\alpha}\,(\alpha-\alpha_0) \qquad C_{L\alpha}\approx\frac{2\pi\,AR}{AR+2}`,
        vars: [
          { sym: 'C_{L\\alpha}', name: 'ميل منحنى الرفع (Lift Curve Slope)', unit: '1/rad' },
          { sym: '\\alpha_0', name: 'زاوية الرفع الصفري (Zero-Lift Angle of Attack)', unit: 'rad' },
          { sym: 'AR', name: 'الاستطالة (Aspect Ratio)', unit: '—' },
        ],
        note: 'المعادلة الثانية تقريبية للجناح الرفيع (Thin Airfoil / Lifting-Line Approximation). الحلّال لا يستخدمها مباشرة؛ يحسب C_L من الشبيكة الدوامية (VLM). نعرضها لفهم الاتجاه، لا لتوليد النتيجة.',
        live: (ctx) => ({
          substitution: String.raw`C_L = ${fmt(ctx.output.cl_alpha_per_rad, 3)} \times \left(${fmt((ctx.flight.alpha_deg * Math.PI) / 180, 4)} - \alpha_0\right)`,
          rows: [
            { label: 'زاوية الهجوم (Angle of Attack)', sym: '\\alpha', value: fmt(ctx.flight.alpha_deg, 2), unit: 'deg', accent: 'accent' },
            { label: 'معامل الرفع (Lift Coefficient)', sym: 'C_L', value: fmt(ctx.output.cl, 4), unit: '—', accent: 'lift' },
            { label: 'ميل المنحنى (Lift Curve Slope)', sym: 'C_{L\\alpha}', value: fmt(ctx.output.cl_alpha_per_rad, 3), unit: '1/rad' },
            { label: 'الاستطالة (Aspect Ratio)', sym: 'AR', value: fmt(ctx.derived.aspectRatio, 3), unit: '—' },
          ],
        }),
      },
    },
    { type: 'chart', chart: 'dragPolar', title: 'منحنى الرفع والكبح (Lift & Drag Polar) مع زاوية الهجوم', caption: 'النقاط التي تتجاوز الحد تظهر كانهيار (Stall). لاحظ أن C_L لا يستمر في الارتفاع بعد الحد في الفيزياء الحقيقية، بينما النموذج الخطي قد يستمر.' },
    { type: 'heading', text: 'معامل الرفع الأقصى (Maximum Lift Coefficient): لماذا لا يساوي قيمة المقطع؟', sub: 'الجناح ثلاثي الأبعاد (3D Wing) لا يرفع مثل مقطعه ثنائي الأبعاد (2D Airfoil).' },
    {
      type: 'prose',
      html: '<p>مقطع (Airfoil) NACA 2412 قد يصل إلى C_L أقصى يقارب 1.55 في نفق الهواء (Wind Tunnel) ثنائي الأبعاد. لكن الجناح الحقيقي ثلاثي الأبعاد له طرفان (Wingtips)، وعند الطرفين يتسرّب الهواء من الضغط العالي إلى المنخفض مكوناً دوامات الطرف (Wingtip Vortices)، فينخفض الرفع المحلي. كذلك يبدأ الانهيار عادةً عند الجذر (Root Stall) أو الطرف (Tip Stall) قبل أن يصل المقطع كله إلى حده. لذلك نستخدم معاملاً ثلاثي الأبعاد أقل من قيمة المقطع.</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-clmax',
        title: 'الرفع الأقصى ثلاثي الأبعاد (3D Maximum Lift Coefficient)',
        tex: String.raw`C_{L,\max}^{3D} \;=\; 0.9\,C_{l,\max}\cos\Lambda`,
        vars: [
          { sym: 'C_{L,\\max}^{3D}', name: 'أقصى معامل رفع للجناح (3D Max Lift Coefficient)', unit: '—' },
          { sym: 'C_{l,\\max}', name: 'أقصى معامل رفع للمقطع (2D Section Max Lift Coefficient)', unit: '—' },
          { sym: '\\Lambda', name: 'زاوية الكنف (Sweep Angle)', unit: 'rad' },
        ],
        note: 'المعامل 0.9 هو هامش هندسي تقريبي، وليس نتيجة حلّال. الحلّال يستخدمه كحد إنذار. تغيير C_l,max في الإعدادات يغيّر الحد مباشرة.',
        live: (ctx) => ({
          substitution: String.raw`C_{L,\max}^{3D} = 0.9 \times ${fmt(ctx.config.cl_max_section, 2)} \times \cos(${fmt(ctx.config.sweep_qc_deg, 1)}^{\circ}) = ${fmt(ctx.derived.clMax3d, 3)}`,
          rows: [
            { label: 'أقصى رفع للمقطع (Section C_l,max)', sym: 'C_{l,\\max}', value: fmt(ctx.config.cl_max_section, 2), unit: '—', accent: 'warn' },
            { label: 'أقصى رفع للجناح (Wing C_L,max)', sym: 'C_{L,\\max}^{3D}', value: fmt(ctx.derived.clMax3d, 3), unit: '—', accent: 'danger' },
            { label: 'معامل الرفع الحالي (Current C_L)', sym: 'C_L', value: fmt(ctx.output.cl, 4), unit: '—', accent: 'lift' },
            { label: 'نسبة الاقتراب (Stall Ratio)', sym: 'C_L/C_{L,\\max}', value: fmt(ctx.output.cl / ctx.derived.clMax3d, 3), unit: '—', accent: 'accent' },
          ],
        }),
      },
    },
    { type: 'heading', text: 'سرعة الانهيار (Stall Speed): عندما يصبح الوزن أكبر من قدرة الجناح', sub: 'كلما زاد الوزن (Weight) أو قلّت الكثافة (Density)، احتجت سرعة أعلى لتبقى في الهواء.' },
    {
      type: 'equation',
      block: {
        id: 'eq-vstall',
        title: 'سرعة الانهيار (Stall Speed)',
        tex: String.raw`V_{\text{stall}} \;=\; \sqrt{\frac{2W}{\rho\,S\,C_{L,\max}^{3D}}}`,
        vars: [
          { sym: 'V_{\\text{stall}}', name: 'سرعة الانهيار (Stall Speed)', unit: 'm/s' },
          { sym: 'W', name: 'الوزن (Weight)', unit: 'N' },
          { sym: '\\rho', name: 'كثافة الهواء (Air Density)', unit: 'kg/m³' },
          { sym: 'S', name: 'مساحة الجناح (Wing Area)', unit: 'm²' },
        ],
        note: 'هذه سرعة الانهيار (1g Stall Speed) في الطيران الأفقي بمعامل حمل 1. عند الميلان الجانبي (Bank)، تزداد بمقدار √n. الحلّال يعرض قيمة n=1 فقط.',
        live: (ctx) => ({
          substitution: String.raw`V_{\text{stall}} = \sqrt{\frac{2 \times ${fmt(ctx.output.weights.weight_n, 0)}}{${fmt(ctx.output.atmosphere.rho, 4)} \times ${fmt(ctx.config.area_m2, 2)} \times ${fmt(ctx.derived.clMax3d, 3)}}} = ${fmt(ctx.output.v_stall_ms, 2)}`,
          rows: [
            { label: 'سرعة الانهيار (Stall Speed)', sym: 'V_{\\text{stall}}', value: fmt(ctx.output.v_stall_ms, 2), unit: 'm/s', accent: 'danger' },
            { label: 'السرعة الحالية (Airspeed)', sym: 'V', value: fmt(ctx.flight.airspeed_ms, 2), unit: 'm/s', accent: 'thrust' },
            { label: 'هامش السرعة (Speed Margin)', sym: 'V-V_{\\text{stall}}', value: fmt(ctx.flight.airspeed_ms - ctx.output.v_stall_ms, 2), unit: 'm/s', accent: ctx.flight.airspeed_ms > ctx.output.v_stall_ms ? 'thrust' : 'danger' },
            { label: 'حالة الانهيار (Stall Status)', sym: 'stall', value: ctx.output.is_stalled ? 'نعم (Stalled)' : 'لا (Safe)', accent: ctx.output.is_stalled ? 'danger' : 'thrust' },
          ],
        }),
      },
    },
    {
      type: 'callout',
      tone: 'danger',
      title: 'ما بعد الحد (Post-Stall): لا تثق بالرقم',
      html: '<p>حلّال الشبيكة الدوامية (VLM) نموذج خطي. عندما يتجاوز C_L الحد المحدد، يرفع الحلّال علامة الانهيار (Stall Flag)، لكنه لا يوقف الحساب ولا يحاكي انفصال الجريان (Flow Separation). الأرقام بعد الحد قد تستمر في الزيادة، وهذا خطأ فيزيائي. في هذا الكتاب نعرض العلامة بوضوح، ونطلب منك عدم استخدام النتائج بعدها.</p>',
    },
    {
      type: 'dialogue',
      scene: 'في نفق الهواء (Wind Tunnel) — اختبار مقطع الجناح (Airfoil)',
      lines: [
        { who: 'م/ هاني رمزي', role: 'مهندس مبتدئ (Junior Engineer)', text: 'اللوحة تقول إن C_L اقترب من الحد، لكن الرفع (Lift) ما زال يزيد. أيهما أصدّق؟', tone: 'junior' },
        { who: 'م/ نيللي كريم', role: 'مهندسة الديناميكا الهوائية (Aerodynamics Engineer)', text: 'صدّق العلامة، لا الرقم. الحلّال لا يعرف كيف ينفصل الجريان (Flow Separation)؛ إنه يواصل الحل الخطي حتى لو خرج عن الواقع. الحد هو رسالة توقف، لا نقطة بداية.', tone: 'aero' },
        { who: 'م/ حسن حسني', role: 'رئيس المهندسين (Chief Engineer)', text: 'ولهذا نضع علامة حمراء كبيرة. المهندس الجيد لا يحتاج إلى منع الحساب، بل إلى معرفة متى يتوقف عن تصديقه.', tone: 'chief' },
        { who: 'طلعت زكريا', role: 'مسؤول البوفيه', text: 'أنا توقفت عن تصديق الأرقام منذ أن قالوا إن قهوة اليوم مجانية.', tone: 'cafe' },
      ],
    },
    {
      type: 'lab',
      title: 'اقترب من حد الانهيار (Stall Limit)... ثم توقف',
      intro: 'ارفع α بخطوات 0.5 درجة. سجّل C_L وC_L/C_Lmax عند 6 و10 و14 درجة. في أي نقطة يبدأ التحذير؟',
      params: [
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: 'α', unit: 'deg', min: -2, max: 18, step: 0.1, decimals: 1 },
        { key: 'altitude_m', label: 'الارتفاع (Altitude)', symbol: 'h', unit: 'm', min: 0, max: 4000, step: 100, decimals: 0, hint: 'الارتفاع الأعلى يخفض الكثافة (Density) ويرفع سرعة الانهيار (Stall Speed).' },
        { key: 'cl_max_section', label: 'أقصى رفع للمقطع (Section C_l,max)', symbol: 'C_l,max', unit: '—', min: 1.1, max: 1.9, step: 0.01, decimals: 2 },
      ],
      note: 'غيّر C_l,max وراقب كيف تتحرك سرعة الانهيار (Stall Speed) والحد. هذا مدخل تصميمي لمقطع الجناح (Airfoil)، وليس نتيجة حساب.',
    },
    {
      type: 'results',
      title: 'حدود الرفع الآن (Current Lift Limits)',
      metrics: [
        { label: 'معامل الرفع (Lift Coefficient)', symbol: 'C_L', digits: 4, accent: 'lift', value: (c) => c.output.cl },
        { label: 'أقصى معامل (Max C_L)', symbol: 'C_Lmax', digits: 3, accent: 'danger', value: (c) => c.derived.clMax3d },
        { label: 'نسبة الاقتراب (C_L/C_Lmax)', symbol: 'C_L/C_Lmax', digits: 3, accent: 'warn', value: (c) => c.output.cl / c.derived.clMax3d },
        { label: 'الرفع (Lift)', symbol: 'L', unit: 'N', digits: 0, accent: 'lift', value: (c) => c.output.lift_n },
        { label: 'سرعة الانهيار (Stall Speed)', symbol: 'V_stall', unit: 'm/s', digits: 2, accent: 'danger', value: (c) => c.output.v_stall_ms },
        { label: 'هامش السرعة (Speed Margin)', symbol: 'ΔV', unit: 'm/s', digits: 2, value: (c) => c.flight.airspeed_ms - c.output.v_stall_ms },
        { label: 'حالة الانهيار (Stall Status)', value: (c) => (c.output.is_stalled ? 'منهار (Stalled)' : 'آمن (Safe)'), accent: 'warn' },
        { label: 'معامل الحمل (Load Factor)', symbol: 'n', digits: 3, accent: 'accent', value: (c) => c.derived.loadFactor },
      ],
    },
    {
      type: 'quiz',
      question: 'طائرة تزن 11 kN ومساحة جناحها 16 m² وC_Lmax = 1.4 على مستوى البحر (Sea Level). ماذا يحدث لسرعة الانهيار (Stall Speed) إذا ارتفعت إلى 3,000 m؟',
      options: [
        'تنخفض لأن الهواء أخف.',
        'تبقى ثابتة لأن الوزن لم يتغيّر.',
        'تزداد لأن الكثافة (Air Density) تنخفض، فتحتاج سرعة أعلى لتوليد نفس الرفع (Lift).',
        'تصبح صفراً عند تجاوز 3,000 m.',
      ],
      answer: 2,
      explain: 'سرعة الانهيار V_stall تتناسب عكسياً مع √ρ. انخفاض كثافة الهواء (Air Density) يرفع سرعة الانهيار عند نفس الوزن والمساحة وC_Lmax.',
    },
    {
      type: 'summary',
      points: [
        'معامل الرفع C_L يزيد خطياً مع α في المدى العملي، والميل C_Lα (Lift Curve Slope) يعتمد على الاستطالة (Aspect Ratio) والهندسة.',
        'C_Lmax ثلاثي الأبعاد أقل من قيمة المقطع ثنائي الأبعاد، ويُستخدم كحد إنذار.',
        'سرعة الانهيار V_stall (Stall Speed) تزداد مع الوزن وتنخفض مع الكثافة والمساحة وC_Lmax.',
        'الحلّال يضع علامة انهيار لكنه لا يحاكي ما بعد الانفصال (Post-Stall Separation)؛ الأرقام بعد الحد غير موثوقة.',
        'الاقتراب من الحد ليس خطأً في الحساب، بل حالة طيران يجب إدارتها.',
      ],
    },
  ],
};
