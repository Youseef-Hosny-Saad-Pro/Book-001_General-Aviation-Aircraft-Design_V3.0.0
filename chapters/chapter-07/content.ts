import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt } from '../../src/systems/chapterTypes.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-07',
  number: 7,
  part: 'الجزء الثاني · أسس الديناميكا الهوائية (Aerodynamics Foundations)',
  partLabel: 'الجزء الثاني · أسس الديناميكا الهوائية (Aerodynamics Foundations)',
  kicker: 'الفصل السابع · مقاومة الهواء (Aerodynamic Drag)',
  title: 'الكبح وقطبية الكبح (Drag & Drag Polar)',
  subtitle: 'الرفع (Lift) له ثمن. قطبية الكبح (Drag Polar) توضح أن الطيران الاقتصادي ليس عند أقل سرعة، ولا عند أعلى سرعة.',
  readingMinutes: 15,
  objectives: [
    'تفكيك معامل الكبح الكلي (Total Drag Coefficient, C_D) إلى كبح طفيلي (Parasite Drag) وكبح مستحث (Induced Drag).',
    'شرح مصادر الكبح الطفيلي (Parasite Drag) في هذه الطائرة وترتيبها.',
    'رسم وقراءة قطبية الكبح (Drag Polar) وربطها بزاوية الهجوم (Angle of Attack).',
    'حساب شرط أفضل نسبة رفع إلى كبح (Maximum Lift-to-Drag Ratio, (L/D)_max).',
    'التمييز بين القدرة المطلوبة (Power Required) والقدرة المتاحة (Power Available) وتحديد فائض القدرة (Excess Power).',
  ],
  preset: {
    alpha_deg: 4.0,
    altitude_m: 2438.4,
    airspeed_ms: 63.0,
  },
  scene: {
    overlays: { forceVectors: true, axes: false, liftRibbon: true, cgNp: false, vlmPanels: false },
    focus: 'wing',
    cameraPreset: 'side',
  },
  blocks: [
    {
      type: 'prose',
      html: '<p>الكبح (Drag) هو الضريبة التي يدفعها كل جسم يتحرك في الهواء. لكن ليس كل الكبح متشابهاً. جزء منه يأتي من الاحتكاك السطحي (Skin Friction) والضغط حول الأسطح، ويسمى <b>الكبح الطفيلي (Parasite Drag)</b>؛ لا علاقة له بالرفع، ويزداد مع مربع السرعة. وجزء آخر يأتي من الرفع نفسه، ويسمى <b>الكبح المستحث (Induced Drag)</b>؛ ينخفض مع زيادة السرعة عند وزن ثابت.</p><p>عندما نجمع الاثنين، نحصل على منحنى على شكل قوس: عند السرعات المنخفضة يسيطر الكبح المستحث (Induced Drag)، وعند السرعات العالية يسيطر الكبح الطفيلي (Parasite Drag). بينهما نقطة واحدة يكون فيها المجموع أدنى، وهناك تكون أفضل نسبة رفع إلى كبح (Best Lift-to-Drag Ratio, L/D).</p>',
    },
    { type: 'heading', text: 'معادلة القطب (Drag Polar Equation)', sub: 'قطبية الكبح (Drag Polar) ليست رسماً تجميلياً؛ إنه خلاصة الهندسة في معادلة واحدة.' },
    {
      type: 'equation',
      block: {
        id: 'eq-polar',
        title: 'قطبية الكبح (Drag Polar)',
        tex: String.raw`C_D \;=\; C_{D0} + \frac{C_L^{2}}{\pi\,e\,AR} \;=\; C_{D0} + k\,C_L^{2}`,
        vars: [
          { sym: 'C_D', name: 'معامل الكبح الكلي (Total Drag Coefficient)', unit: '—' },
          { sym: 'C_{D0}', name: 'معامل الكبح الطفيلي (Zero-Lift / Parasite Drag Coefficient)', unit: '—' },
          { sym: 'C_L', name: 'معامل الرفع (Lift Coefficient)', unit: '—' },
          { sym: 'e', name: 'كفاءة توزيع الرفع (Oswald Efficiency)', unit: '—' },
          { sym: 'AR', name: 'الاستطالة (Aspect Ratio)', unit: '—' },
          { sym: 'k', name: 'معامل الكبح المستحث (Induced Drag Factor)', unit: '—' },
        ],
        note: 'الحلّال يستخدم C_Di من الشبيكة الدوامية (VLM)، وC_D0 من بناء رايمر (Raymer Component Build-up) للمساحات المبلولة (Wetted Areas). القطب المعروض ليس تركيباً يدوياً، بل نتيجة الحلّال.',
        live: (ctx) => {
          const k = ctx.output.cl !== 0 ? ctx.output.cdi / (ctx.output.cl * ctx.output.cl) : 0;
          return {
            substitution: String.raw`C_D = ${fmt(ctx.output.cd0, 5)} + ${fmt(k, 4)} \times ${fmt(ctx.output.cl, 4)}^{2} = ${fmt(ctx.output.cd_total, 5)}`,
            rows: [
              { label: 'الكبح الطفيلي (Parasite Drag)', sym: 'C_{D0}', value: fmt(ctx.output.cd0, 5), unit: '—', accent: 'drag' },
              { label: 'الكبح المستحث (Induced Drag)', sym: 'C_{Di}', value: fmt(ctx.output.cdi, 5), unit: '—', accent: 'drag' },
              { label: 'الكبح الكلي (Total Drag)', sym: 'C_D', value: fmt(ctx.output.cd_total, 5), unit: '—', accent: 'drag' },
              { label: 'نسبة الرفع للكبح (L/D)', sym: 'L/D', value: fmt(ctx.output.ld_ratio, 2), unit: '—', accent: 'thrust' },
            ],
          };
        },
      },
    },
    { type: 'chart', chart: 'dragPolar', title: 'قطبية الكبح (Drag Polar)', caption: 'المحور الأفقي C_D والمحور الرأسي C_L. النقطة الحالية معلّمة. أقل C_D ليس بالضرورة أفضل L/D.' },
    { type: 'heading', text: 'من أين يأتي الكبح الطفيلي (Parasite Drag)؟', sub: 'في طائرة بعجلات ثابتة (Fixed Gear)، قد تفاجئك مساهمة العجلات والتبريد.' },
    {
      type: 'table',
      caption: 'مساهمات مساحة الكبح المكافئة الثابتة (Equivalent Flat-Plate Drag Area, f = D/q) في هذا النموذج',
      headers: ['المصدر (Source)', 'مساحة الكبح (Drag Area)', 'ملاحظة (Note)'],
      rows: [
        ['العجلات الثابتة (Fixed Landing Gear)', '0.162 m²', 'تُلغى إذا كانت العجلات قابلة للسحب (Retractable Gear)'],
        ['دعامات الجناح (Wing Struts)', '0.045 m²', 'دعامات C172S التقليدية'],
        ['تبريد المحرك (Engine Cooling)', '0.040 m²', 'تدفق الهواء حول المحرك'],
        ['الأسطح المبلولة (Wetted Surfaces)', 'محسوبة (Computed)', 'جسم، جناح، ذيل أفقي، ذيل رأسي'],
        ['الزجاج والقمرة (Windshield & Cabin)', 'مضمّنة تقريبياً', 'ضمن هامش 7% على الأسطح النظيفة'],
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'لماذا C_D0 يتغيّر مع السرعة؟',
      html: '<p>في النموذج، C_D0 ليس ثابتاً تماماً. رقم رينولدز (Reynolds Number, Re) يتغيّر مع السرعة والارتفاع، ومعامل الاحتكاك السطحي (Skin Friction Coefficient, C_f) يعتمد عليه. كذلك يظهر تصحيح ماخ صغير حتى عند السرعات المنخفضة. هذا يجعل القطب أقل «نظافة» من معادلة الكتاب، وهو أقرب إلى الواقع.</p>',
    },
    { type: 'heading', text: 'أفضل نسبة رفع إلى كبح (Best L/D)', sub: 'النقطة التي يتحقق فيها أقصى مدى نظري (Maximum Range) للطائرة المروحية.' },
    {
      type: 'equation',
      block: {
        id: 'eq-ldmax',
        title: 'شرط أفضل نسبة رفع لكبح (Maximum L/D Condition)',
        tex: String.raw`\left(\frac{L}{D}\right)_{\max}=\frac{1}{2\sqrt{C_{D0}k}} \qquad C_{L}^{*}=\sqrt{\frac{C_{D0}}{k}}`,
        vars: [
          { sym: '(L/D)_{\\max}', name: 'أفضل نسبة رفع لكبح (Max L/D)', unit: '—' },
          { sym: 'C_L^{*}', name: 'معامل الرفع عند أفضل L/D (Optimal C_L)', unit: '—' },
          { sym: 'k', name: 'معامل الكبح المستحث (Induced Drag Factor)', unit: '—' },
        ],
        note: 'عند أفضل L/D يكون الكبح المستحث (Induced Drag) مساوياً للكبح الطفيلي (Parasite Drag). هذه نتيجة مشتقة من القطب، وليست افتراضاً مستقلاً.',
        live: (ctx) => {
          const k = ctx.output.cl !== 0 ? ctx.output.cdi / (ctx.output.cl * ctx.output.cl) : 0;
          const ldMax = k > 0 ? 1 / (2 * Math.sqrt(ctx.output.cd0 * k)) : 0;
          return {
            substitution: String.raw`C_L^{*}=\sqrt{\frac{${fmt(ctx.output.cd0, 5)}}{${fmt(k, 4)}}} = ${fmt(k > 0 ? Math.sqrt(ctx.output.cd0 / k) : 0, 4)}`,
            rows: [
              { label: 'C_L عند أفضل L/D (Optimal C_L)', sym: 'C_L^{*}', value: fmt(k > 0 ? Math.sqrt(ctx.output.cd0 / k) : 0, 4), unit: '—', accent: 'lift' },
              { label: 'أفضل L/D (Max L/D)', sym: '(L/D)_{\\max}', value: fmt(ldMax, 2), unit: '—', accent: 'thrust' },
              { label: 'L/D الحالي (Current L/D)', sym: 'L/D', value: fmt(ctx.output.ld_ratio, 2), unit: '—', accent: 'accent' },
              { label: 'نسبة الاقتراب (L/D Ratio)', sym: 'L/D_{\\max}', value: fmt(ldMax > 0 ? ctx.output.ld_ratio / ldMax : 0, 3), unit: '—' },
            ],
          };
        },
      },
    },
    { type: 'chart', chart: 'power', title: 'القدرة المطلوبة والمتاحة (Power Required vs. Available)', caption: 'الفرق بين المنحنيين هو فائض القدرة (Excess Power). عند تقاطعهما تصبح الطائرة غير قادرة على الحفاظ على الارتفاع.' },
    { type: 'heading', text: 'القدرة (Power): من الكبح إلى المحرك', sub: 'P_req = D·V. القوة وحدها لا تكفي؛ يجب تحويلها إلى قدرة.' },
    {
      type: 'equation',
      block: {
        id: 'eq-power',
        title: 'القدرة المطلوبة والمتاحة (Power Required & Available)',
        tex: String.raw`P_{\text{req}} = D\,V = \tfrac{1}{2}\rho V^{3} S\,C_D \qquad P_{\text{avail}}=\eta\,P_{\text{shaft}}`,
        vars: [
          { sym: 'P_{\\text{req}}', name: 'القدرة المطلوبة (Power Required)', unit: 'W' },
          { sym: 'P_{\\text{avail}}', name: 'القدرة المتاحة (Power Available)', unit: 'W' },
          { sym: '\\eta', name: 'كفاءة المروحة (Propeller Efficiency)', unit: '—' },
        ],
        note: 'القدرة المطلوبة تتناسب مع V³ عند ثبات C_D، لكن C_D نفسها تتغيّر مع CL. لذلك المنحنى ليس تكعيبياً بسيطاً.',
        live: (ctx) => ({
          substitution: String.raw`P_{\text{req}} = ${fmt(ctx.output.drag_n, 0)} \times ${fmt(ctx.flight.airspeed_ms, 2)} = ${fmt(ctx.output.p_req_w, 0)}\ \text{W}`,
          rows: [
            { label: 'القدرة المطلوبة (Power Required)', sym: 'P_{\\text{req}}', value: fmt(ctx.output.p_req_w / 1000, 2), unit: 'kW', accent: 'drag' },
            { label: 'القدرة المتاحة (Power Available)', sym: 'P_{\\text{avail}}', value: fmt(ctx.output.p_avail_w / 1000, 2), unit: 'kW', accent: 'thrust' },
            { label: 'فائض القدرة (Excess Power)', sym: '\\Delta P', value: fmt((ctx.output.p_avail_w - ctx.output.p_req_w) / 1000, 2), unit: 'kW', accent: ctx.output.p_avail_w > ctx.output.p_req_w ? 'thrust' : 'danger' },
            { label: 'معدل الصعود (Rate of Climb)', sym: 'ROC', value: fmt(ctx.output.roc_ms, 2), unit: 'm/s', accent: 'thrust' },
          ],
        }),
      },
    },
    {
      type: 'dialogue',
      scene: 'غرفة الأداء (Performance Room) — مراجعة رحلة تدريب',
      lines: [
        { who: 'م/ هاني رمزي', role: 'مهندس مبتدئ (Junior Engineer)', text: 'أقل كبح (Minimum Drag) ممكن يعني أفضل طيران، صحيح؟', tone: 'junior' },
        { who: 'م/ نيللي كريم', role: 'مهندسة الديناميكا الهوائية (Aerodynamics Engineer)', text: 'أقل C_D يحدث عند C_L قريب من الصفر، أي عند سرعة عالية جداً وبرفع قليل. لكن الوزن ثابت، فإن لم يرفع الجناح الوزن ستهبط الطائرة. الأفضل هو أقل كبح <b>عند الرفع المطلوب</b>.', tone: 'aero' },
        { who: 'م/ حسن حسني', role: 'رئيس المهندسين (Chief Engineer)', text: 'ولهذا نستخدم نسبة الرفع للكبح (Lift-to-Drag Ratio, L/D) لا C_D وحدها. النسبة تجمع ما نريده وما ندفعه في رقم واحد.', tone: 'chief' },
      ],
    },
    {
      type: 'lab',
      title: 'ابحث عن قاع القطب (Drag Polar Minimum)',
      intro: 'غيّر السرعة (Airspeed) بخطوات 5 m/s وسجّل L/D. ستجد قمة واضحة. ثم غيّر الاستطالة (Aspect Ratio) عبر الباع (Span) وأعد البحث: هل تحركت القمة؟',
      params: [
        { key: 'airspeed_ms', label: 'السرعة (Airspeed)', symbol: 'V', unit: 'm/s', min: 28, max: 95, step: 0.5, decimals: 1 },
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: 'α', unit: 'deg', min: -2, max: 14, step: 0.1, decimals: 1 },
        { key: 'span_m', label: 'الباع (Wingspan)', symbol: 'b', unit: 'm', min: 8, max: 14, step: 0.1, decimals: 1 },
      ],
      note: 'لتجربة العجلات القابلة للسحب (Retractable Landing Gear)، يمكنك تفعيلها في الإعدادات؛ هنا نركّز على السرعة والزاوية والاستطالة.',
    },
    {
      type: 'results',
      title: 'أداء الكبح الآن (Drag & Power Performance)',
      metrics: [
        { label: 'الكبح الطفيلي (C_D0)', symbol: 'C_D0', digits: 5, accent: 'drag', value: (c) => c.output.cd0 },
        { label: 'الكبح المستحث (C_Di)', symbol: 'C_Di', digits: 5, accent: 'drag', value: (c) => c.output.cdi },
        { label: 'الكبح الكلي (C_D)', symbol: 'C_D', digits: 5, accent: 'drag', value: (c) => c.output.cd_total },
        { label: 'معامل الرفع (C_L)', symbol: 'C_L', digits: 4, accent: 'lift', value: (c) => c.output.cl },
        { label: 'نسبة الرفع للكبح (L/D)', digits: 2, accent: 'thrust', value: (c) => c.output.ld_ratio },
        { label: 'الكبح (Drag)', symbol: 'D', unit: 'N', digits: 0, accent: 'drag', value: (c) => c.output.drag_n },
        { label: 'القدرة المطلوبة (P_req)', unit: 'kW', digits: 2, value: (c) => c.output.p_req_w / 1000 },
        { label: 'فائض القدرة (Excess Power)', unit: 'kW', digits: 2, accent: 'thrust', value: (c) => (c.output.p_avail_w - c.output.p_req_w) / 1000 },
      ],
    },
    {
      type: 'quiz',
      question: 'طائرة بعجلات ثابتة (Fixed Gear). إذا أضفنا عجلات قابلة للسحب (Retractable Gear) مع الحفاظ على كل شيء آخر، ماذا يحدث؟',
      options: [
        'ينخفض C_D0 ويزداد L/D عند نفس C_L، لكن يزداد وزن النظام وتعقيده.',
        'ينخفض الكبح المستحث (Induced Drag, C_Di) لأن العجلات لم تعد تولّد رفعاً.',
        'يزداد C_D0 لأن السحب يضيف كبحاً.',
        'لا يتغيّر شيء لأن العجلات لا تدخل في الحساب.',
      ],
      answer: 0,
      explain: 'العجلات الثابتة (Fixed Landing Gear) تضيف مساحة كبح ثابتة 0.162 m². سحبها يخفض C_D0، فيرتفع L/D عند نفس C_L. لكن نظام السحب يضيف وزناً وميكانيكا وصيانة، وهذه مقايضة.',
    },
    {
      type: 'summary',
      points: [
        'قطبية الكبح C_D = C_D0 + C_L²/(πeAR): الكبح الطفيلي (Parasite Drag) يسيطر عند السرعات العالية، والمستحث (Induced Drag) عند المنخفضة.',
        'أقل C_D ليس أفضل L/D؛ الأفضل يحدث عندما يتساوى الكبح الطفيلي والمستحث.',
        'C_D0 في هذا النموذج يعتمد على رقم رينولدز (Reynolds Number) والمساحات المبلولة (Wetted Areas) ومساحات ثابتة للعجلات والدعامات والتبريد.',
        'القدرة المطلوبة P_req = D·V، وفائض القدرة (Excess Power) هو ما يحدد معدل الصعود (Rate of Climb, ROC).',
        'العجلات القابلة للسحب (Retractable Landing Gear) تخفض الكبح لكنها تضيف وزناً وتعقيداً.',
      ],
    },
  ],
};
