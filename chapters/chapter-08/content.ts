import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt } from '../../src/systems/chapterTypes.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-08',
  number: 8,
  part: 'الجزء الرابع · طريقة الشبيكة الدوامية (Vortex Lattice Method)',
  partLabel: 'الجزء الرابع · طريقة الشبيكة الدوامية (Vortex Lattice Method)',
  kicker: 'الفصل الثامن · داخل الحلّال (Inside the Solver)',
  title: 'طريقة الشبيكة الدوامية (Vortex Lattice Method)',
  subtitle: 'كيف يتحوّل الجناح (Wing) إلى شبكة من الدوامات (Vortex Lattice)، وكيف يحلّ الحاسوب معادلة واحدة بمئة مجهول؟',
  readingMinutes: 18,
  objectives: [
    'شرح فكرة الشبيكة الدوامية (Vortex Lattice Method, VLM): لوحات (Panels)، دوامات حدية (Bound Vortices)، ودوامات ذيلية (Trailing Vortices).',
    'كتابة شرط عدم النفاذية (No-Penetration Boundary Condition) عند نقاط التجميع (Collocation Points).',
    'شرح قانون كوتا-جوكوفسكي (Kutta-Joukowski Theorem) ودور شدة الدوران (Circulation) في توليد الرفع (Lift).',
    'قراءة تشخيص الشبكة (Mesh Diagnostics): عدد اللوحات (Panels)، حجم مصفوفة التأثيرات الهوائية (Aerodynamic Influence Coefficient Matrix, AIC)، وشدة الدوران (Circulation).',
    'تحديد حدود الحلّال الخطي (Linear Solver Limitations) ومتى لا يجوز الاعتماد عليه.',
  ],
  preset: {
    alpha_deg: 4.0,
    altitude_m: 2000.0,
    airspeed_ms: 60.0,
  },
  scene: {
    overlays: { forceVectors: false, axes: true, liftRibbon: true, cgNp: true, vlmPanels: true },
    focus: 'wing',
    cameraPreset: 'perspective',
  },
  blocks: [
    {
      type: 'prose',
      html: '<p>حتى الآن تعاملنا مع الرفع (Lift) كأنه رقم يخرج من صندوق. في هذا الفصل نفتح الصندوق. الحلّال (Solver) المستخدم في هذا الكتاب هو <b>شبيكة دوامية (Vortex Lattice Method, VLM)</b> من نوع حدوة الحصان (Horseshoe VLM): يقسّم الجناح (Wing) والذيل الأفقي (Horizontal Tail) إلى لوحات (Panels) صغيرة، ويضع في كل لوحة دوامة حدية (Bound Vortex) مع ذيلين حرّين (Trailing Vortices)، ثم يطلب من الجريان (Flow) ألا يعبر سطح اللوحة. النتيجة نظام معادلات خطي كبير، وحلّه يعطينا شدة الدوران (Circulation) لكل لوحة، ومن الدوران نحسب الرفع (Lift) والعزم (Pitching Moment).</p><p>هذه الطريقة ليست محاكاة ديناميكا موائع حسابية (Computational Fluid Dynamics, CFD) كاملة. إنها نموذج جريان كامن خطي (Linear Potential Flow Model) سريع ومناسب للمرحلة المفاهيمية (Conceptual Design)، وله حدود واضحة. معرفة الحدود جزء من فهم الطريقة، لا اعتذار عنها.</p>',
    },
    { type: 'heading', text: 'الفكرة في ثلاث خطوات', sub: 'لوحات (Panels)، شروط حدودية (Boundary Conditions)، ثم حل مصفوفة (Matrix Solution).' },
    {
      type: 'steps',
      title: 'كيف تُبنى الشبكة (Mesh)؟',
      items: [
        '<b>التقسيم (Discretization):</b> الجناح (Wing) يُقسّم إلى 12 شريطاً على نصف الباع (Semi-Span) و4 لوحات في الوتر (Chordwise Panels)، أي 48 لوحة للجناح. الذيل الأفقي (Horizontal Tail) يُقسّم بنفس الطريقة، فيصبح المجموع 96 لوحة (Panels).',
        '<b>الدوامة (Vortex):</b> كل لوحة تحمل دوامة حدوة حصان (Horseshoe Vortex) تتكوّن من ضلع حدّي (Bound Vortex) على خط الوتر الربعي (Quarter-Chord Line)، وذراعين حرّين (Trailing Vortices) يمتدان إلى ما لا نهاية في اتجاه الجريان (Freestream Direction).',
        '<b>نقطة التجميع (Collocation Point):</b> عند 75% من وتر اللوحة (Three-Quarter Chord)، نطلب أن تكون السرعة العمودية (Normal Velocity) على اللوحة صفراً. هذا هو شرط عدم النفاذية (No-Penetration Boundary Condition).',
        '<b>الحل (Solution):</b> تُجمع مساهمات كل دوامة في كل نقطة تجميع، فتتكوّن مصفوفة التأثيرات الهوائية (Aerodynamic Influence Coefficient Matrix, AIC). حلّها يعطي شدة الدوران (Circulation) Γ لكل لوحة.',
        '<b>القوى (Forces):</b> من Γ نحسب قوة كوتا-جوكوفسكي (Kutta-Joukowski Force) على كل لوحة، ثم نجمعها للحصول على معامل الرفع C_L ومعامل الكبح المستحث (Induced Drag Coefficient) C_Di ومعامل عزم الميلان (Pitching Moment Coefficient) C_m.',
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-biot',
        title: 'قانون بيو-سافار (Biot-Savart Law)',
        tex: String.raw`\vec{V}(\vec{r}) = \frac{\Gamma}{4\pi}\int \frac{d\vec{l}\times(\vec{r}-\vec{r}')}{|\vec{r}-\vec{r}'|^{3}}`,
        vars: [
          { sym: '\\vec{V}', name: 'السرعة المستحثة (Induced Velocity)', unit: 'm/s' },
          { sym: '\\Gamma', name: 'شدة الدوران (Circulation)', unit: 'm²/s' },
          { sym: 'd\\vec{l}', name: 'عنصر الدوامة (Vortex Filament Element)', unit: 'm' },
          { sym: '\\vec{r}', name: 'نقطة القياس (Evaluation Point)', unit: 'm' },
        ],
        note: 'الحلّال (Solver) يستخدم الصيغة المغلقة (Closed-Form Solution) لقطعة مستقيمة، ويجمع مساهمة الضلع الحدّي (Bound Segment) والذراعين الحرّين (Trailing Legs) لكل لوحة. لا يوجد تكامل عددي داخل الحلقة، بل تعبير تحليلي (Analytical Expression).',
        live: (ctx) => ({
          substitution: String.raw`\Gamma_{\text{root}} \approx ${fmt(ctx.output.cl * ctx.flight.airspeed_ms * ctx.output.wing.c_r * 0.5, 3)}\ \text{m}^{2}/\text{s}`,
          rows: [
            { label: 'معامل الرفع (Lift Coefficient)', sym: 'C_L', value: fmt(ctx.output.cl, 4), unit: '—', accent: 'lift' },
            { label: 'السرعة الحقيقية (True Airspeed)', sym: 'V', value: fmt(ctx.flight.airspeed_ms, 2), unit: 'm/s', accent: 'thrust' },
            { label: 'وتر الجذر (Root Chord)', sym: 'c_r', value: fmt(ctx.output.wing.c_r, 3), unit: 'm' },
            { label: 'تقدير شدة الدوران (Circulation Estimate)', sym: '\\Gamma', value: fmt(ctx.output.cl * ctx.flight.airspeed_ms * ctx.output.wing.c_r * 0.5, 3), unit: 'm²/s', accent: 'accent' },
          ],
        }),
      },
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'لماذا 96 لوحة (Panels)؟',
      html: '<p>العدد ليس مقدساً. 12 شريطاً (Spanwise Strips) × 4 لوحات وترية (Chordwise Panels) × سطحين (Wing & Horizontal Tail) = 96. زيادة دقة الشبكة (Mesh Refinement) تزيد حجم مصفوفة التأثيرات الهوائية (AIC Matrix) تربيعياً: 96 لوحة تعني 9,216 عنصراً، و192 لوحة تعني 36,864 عنصراً. الحلّال الحالي يحلّ مصفوفة 96×96 مرتين (عند α وعند α+δα) باستخدام الحذف الغاوسي (Gaussian Elimination). هذا يفسّر سرعته، ويحدد دقته.</p>',
    },
    { type: 'heading', text: 'شرط عدم النفاذية (No-Penetration Condition)', sub: 'الهواء لا يعبر السطح. هذه العبارة الفيزيائية البسيطة تولّد كل المعادلات.' },
    {
      type: 'equation',
      block: {
        id: 'eq-nopenetration',
        title: 'شرط الحدود عند نقطة التجميع (Boundary Condition at Collocation Point)',
        tex: String.raw`\vec{V}_{\infty}\cdot\hat{n}_i + \sum_{j=1}^{N}\Gamma_j\,\vec{v}_{ij}\cdot\hat{n}_i = 0`,
        vars: [
          { sym: '\\vec{V}_{\\infty}', name: 'سرعة الجريان الحر (Freestream Velocity)', unit: 'm/s' },
          { sym: '\\hat{n}_i', name: 'العمودي على اللوحة (Panel Normal Vector) i', unit: '—' },
          { sym: '\\Gamma_j', name: 'دوران اللوحة (Panel Circulation) j', unit: 'm²/s' },
          { sym: '\\vec{v}_{ij}', name: 'السرعة المستحثة الوحدة من j عند i (Unit Induced Velocity)', unit: '1/m' },
        ],
        note: 'المعادلة تُكتب لكل لوحة، فتنتج N معادلة في N مجهولاً. الحدّ الأيسر الأول هو مساهمة الجريان الحر (Freestream)، والثاني هو مساهمة كل الدوامات عبر مصفوفة التأثيرات الهوائية (AIC).',
        live: () => ({
          substitution: String.raw`N = 96,\quad \text{Matrix Size} = 96 \times 96`,
          rows: [
            { label: 'عدد اللوحات الكلي (Total Panels)', sym: 'N', value: '96', accent: 'accent' },
            { label: 'لوحات الجناح (Wing Panels)', sym: 'N_w', value: '48', accent: 'lift' },
            { label: 'لوحات الذيل الأفقي (H-Tail Panels)', sym: 'N_h', value: '48', accent: 'accent' },
            { label: 'حجم المصفوفة (Matrix Size)', sym: 'N^2', value: '9,216', accent: 'warn' },
          ],
        }),
      },
    },
    { type: 'chart', chart: 'panelMesh', title: 'خريطة اللوحات والدوران (Panels & Circulation Map)', caption: 'كل خلية لوحة (Panel). اللون يعكس شدة الدوران المحسوبة (Circulation)، والنقاط هي نقاط التجميع (Collocation Points). حرّك α وراقب كيف يتغيّر التوزيع.' },
    { type: 'heading', text: 'من الدوران (Circulation) إلى الرفع (Lift)', sub: 'قانون كوتا-جوكوفسكي (Kutta-Joukowski): الرفع لكل متر = ρ V Γ.' },
    {
      type: 'equation',
      block: {
        id: 'eq-kutta',
        title: 'قانون كوتا-جوكوفسكي (Kutta-Joukowski Theorem)',
        tex: String.raw`L' = \rho\,V\,\Gamma \qquad C_L = \frac{2}{V\,S}\sum_{j}\Gamma_j\,\Delta y_j`,
        vars: [
          { sym: "L'", name: 'الرفع لكل وحدة باع (Lift per Unit Span)', unit: 'N/m' },
          { sym: '\\Gamma', name: 'شدة الدوران (Circulation)', unit: 'm²/s' },
          { sym: '\\Delta y_j', name: 'عرض الشريط الباعي (Spanwise Strip Width)', unit: 'm' },
        ],
        note: 'في الحلّال (Solver)، السرعة معيارية (Unit Freestream, V=1) عند بناء مصفوفة AIC، لذلك تُحسب المعاملات مباشرة. التحويل إلى قوى فعلية يتم بضربها في الضغط الديناميكي (Dynamic Pressure) q والمساحة المرجعية (Reference Area) S.',
        live: (ctx) => ({
          substitution: String.raw`C_L = \frac{2}{${fmt(ctx.flight.airspeed_ms, 2)} \times ${fmt(ctx.config.area_m2, 2)}} \sum_j \Gamma_j \Delta y_j = ${fmt(ctx.output.cl, 4)}`,
          rows: [
            { label: 'معامل الرفع (Lift Coefficient)', sym: 'C_L', value: fmt(ctx.output.cl, 4), unit: '—', accent: 'lift' },
            { label: 'معامل الكبح المستحث (Induced Drag Coefficient)', sym: 'C_{Di}', value: fmt(ctx.output.cdi, 5), unit: '—', accent: 'drag' },
            { label: 'معامل عزم الميلان (Pitching Moment Coefficient)', sym: 'C_m', value: fmt(ctx.output.cm, 4), unit: '—', accent: 'warn' },
            { label: 'ميل منحنى الرفع (Lift Curve Slope)', sym: 'C_{L\\alpha}', value: fmt(ctx.output.cl_alpha_per_rad, 3), unit: '1/rad' },
          ],
        }),
      },
    },
    { type: 'chart', chart: 'liftDistribution', title: 'توزيع الرفع على الباع (Spanwise Lift Distribution)', caption: 'التوزيع البيضاوي (Elliptical Lift Distribution) هو التوزيع المثالي لجناح غير ملتوٍ. الانحراف عنه يخبرك أين يعمل الجناح أكثر من اللازم.' },
    {
      type: 'dialogue',
      scene: 'غرفة الحوسبة — تشغيل الحلّال (Solver)',
      lines: [
        { who: 'م/ هاني رمزي', role: 'مهندس مبتدئ (Junior Engineer)', text: 'الحلّال (Solver) أعطى نتيجة في أجزاء من الثانية. هل هذا يعني أنه دقيق؟', tone: 'junior' },
        { who: 'م/ نيللي كريم', role: 'مهندسة الديناميكا الهوائية (Aerodynamics Engineer)', text: 'يعني أنه سريع. الدقة شيء آخر. النموذج خطي (Linear) وغير لزج (Inviscid)، ولا يعرف اللزوجة (Viscosity) ولا انفصال الجريان (Flow Separation) ولا شكل المروحة (Propeller). قارن نتائجه بمرجع خارجي أو نفق رياح (Wind Tunnel) قبل أن تثق به.', tone: 'aero' },
        { who: 'م/ حسن حسني', role: 'رئيس المهندسين (Chief Engineer)', text: 'وقارنه أيضاً بالفيزياء: هل توزيع الرفع (Lift Distribution) يشبه البيضاوي (Elliptical)؟ هل ميل العزم C_mα سالب؟ إن خالف الحدس الهندسي، ابحث عن الخطأ قبل أن تفرح بالرقم.', tone: 'chief' },
      ],
    },
    {
      type: 'lab',
      title: 'شغّل الشبكة (VLM Mesh) وغيّر الهندسة (Geometry)',
      intro: 'شغّل طبقة ألواح VLM (Panels). غيّر زاوية الهجوم (Angle of Attack) α بين 0 و10 درجات. ثم غيّر الباع (Span) ولاحظ بقاء عدد اللوحات نفسه مع تغيّر توزيع الدوران (Circulation).',
      params: [
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: 'α', unit: 'deg', min: -2, max: 14, step: 0.1, decimals: 1 },
        { key: 'span_m', label: 'الباع (Wingspan)', symbol: 'b', unit: 'm', min: 8, max: 14, step: 0.1, decimals: 1 },
        { key: 'taper_ratio', label: 'نسبة التضييق (Taper Ratio)', symbol: 'λ', unit: '—', min: 0.3, max: 1, step: 0.01, decimals: 2 },
      ],
      note: 'عدد اللوحات ثابت 96 لأن تقسيم الشبكة الباعي والوتري (Spanwise & Chordwise Discretization) ثابت. اللوحات تُعاد توزيعها على الهندسة الجديدة، وليس عددها.',
    },
    {
      type: 'results',
      title: 'تشخيص الشبكة (Mesh Diagnostics)',
      metrics: [
        { label: 'عدد اللوحات (Total Panels)', symbol: 'N', digits: 0, accent: 'accent', value: () => 96 },
        { label: 'لوحات الجناح (Wing Panels)', digits: 0, value: () => 48 },
        { label: 'لوحات الذيل (Tail Panels)', digits: 0, value: () => 48 },
        { label: 'حجم مصفوفة AIC (Matrix Size)', digits: 0, accent: 'warn', value: () => 9216 },
        { label: 'معامل الرفع (Lift Coeff.)', symbol: 'C_L', digits: 4, accent: 'lift', value: (c) => c.output.cl },
        { label: 'الكبح المستحث (Induced Drag)', symbol: 'C_Di', digits: 5, accent: 'drag', value: (c) => c.output.cdi },
        { label: 'ميل عزم الميلان (Pitch Stiffness)', symbol: 'C_mα', unit: '1/rad', digits: 4, accent: 'warn', value: (c) => c.output.cm_alpha_per_rad },
        { label: 'نقطة الحياد (Neutral Point)', symbol: 'x_NP', unit: 'm', digits: 3, accent: 'accent', value: (c) => c.output.x_np_m },
      ],
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'حدود النموذج (Model Limitations) التي يجب قولها بصراحة',
      html: '<p>الحلّال (Solver) لا يمثل: اللزوجة (Viscosity) أو انفصال الجريان (Flow Separation)، الانضغاطية (Compressibility)، جسم الطائرة (Fuselage)، المروحة (Propeller)، أو أسطح التحكم (Control Surfaces) بزوايا انحرافها. الذيل الأفقي (Horizontal Tail) يُنمذج كلوحة أفقية عند z = −0.6 m، والذيل الرأسي (Vertical Tail) غير مشمول في حساب الرفع. الانهيار (Stall) يُكتشف بحد تجريبي (Empirical Limit) على C_L، وليس بمحاكاة انفصال الجريان. هذه حدود النموذج الأصلي، وقد حُفظت كما هي.</p>',
    },
    {
      type: 'quiz',
      question: 'لماذا يحتاج حلّال الشبيكة الدوامية (VLM Solver) إلى حل مصفوفة بدلاً من حساب رفع كل لوحة (Panel) على حدة؟',
      options: [
        'لأن كل لوحة تستحث سرعة على كل لوحة أخرى (Mutual Interference)، فلا يمكن حساب دورانها بمعزل عن الباقي.',
        'لأن حل المصفوفة أسرع من الضرب العادي.',
        'لأن الرفع (Lift) يعتمد على الوزن (Weight) فقط.',
        'لأن عدد اللوحات كبير جداً ولا يمكن جمعها.',
      ],
      answer: 0,
      explain: 'كل دوامة حدوة حصان (Horseshoe Vortex) تستحث سرعة (Induced Velocity) عند كل نقطة تجميع (Collocation Point) وفق قانون بيو-سافار (Biot-Savart Law). لذلك ترتبط المعادلات جميعاً، ويجب حل نظام خطي متزامن عبر مصفوفة التأثيرات الهوائية (AIC Matrix).',
    },
    {
      type: 'summary',
      points: [
        'طريقة الشبيكة الدوامية (Vortex Lattice Method, VLM) تقسّم السطح إلى لوحات (Panels)، ولكل لوحة دوامة حدوة حصان (Horseshoe Vortex) ونقطة تجميع (Collocation Point) عند 75% من الوتر.',
        'شرط عدم النفاذية (No-Penetration Condition) يُنتج نظاماً خطياً N×N عبر مصفوفة AIC؛ وهنا 96×96.',
        'حل النظام بالحذف الغاوسي (Gaussian Elimination) يعطي شدة الدوران (Circulation) Γ، ومنه نحسب الرفع بقانون كوتا-جوكوفسكي (Kutta-Joukowski).',
        'توزيع الرفع على الباع (Spanwise Lift Distribution) والكبح المستحث (Induced Drag) وعزم الميلان (Pitching Moment) كلها نواتج لنفس الحل، وليست حسابات منفصلة.',
        'النموذج خطي وغير لزج (Linear Inviscid) ولا يمثل اللزوجة (Viscosity) أو الانفصال (Separation) أو الانضغاطية (Compressibility)؛ استخدمه للاتجاهات والمقارنات، لا لاعتماد الطيران النهائي.',
      ],
    },
  ],
};
