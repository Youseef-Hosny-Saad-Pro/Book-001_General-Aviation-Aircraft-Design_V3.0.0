import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt } from '../../src/systems/chapterTypes.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-10',
  number: 10,
  part: 'الجزء الخامس · تطبيقات التصميم (Design Applications)',
  partLabel: 'الجزء الخامس · تطبيقات التصميم (Design Applications)',
  kicker: 'الفصل العاشر · المشروع الختامي (Capstone Project)',
  title: 'مشروع التصميم المتكامل (Integrated Design Project)',
  subtitle: 'كل ما تعلّمته في تسعة فصول يواجه الآن قيداً واحداً: يجب أن تطير الطائرة، وأن تفعل ذلك ضمن حدودك التصميمية (Design Constraints).',
  readingMinutes: 20,
  objectives: [
    'ترجمة متطلبات الرحلة (Mission Requirements) إلى قيود رقمية (Numerical Constraints) قابلة للفحص.',
    'استخدام الحلّال (Solver) لتقييم أثر الحمولة (Payload) والوقود (Fuel) والهندسة (Geometry) على الأداء الكلي (Overall Performance).',
    'موازنة نسبة الاستطالة (Aspect Ratio) والمساحة المرجعية (Reference Area) والقدرة (Power) ضمن وزن ثابت.',
    'قراءة لوحة قرار متعددة المقاييس (Multi-Metric Decision Matrix) واتخاذ قرار هندسي مبرر.',
    'توثيق حدود النموذج (Model Limitations) قبل تقديم أي توصية تصميمية.',
  ],
  preset: {
    alpha_deg: 2.8,
    altitude_m: 2438.4,
    airspeed_ms: 63.0,
  },
  scene: {
    overlays: { forceVectors: true, axes: true, liftRibbon: true, cgNp: true, vlmPanels: false },
    focus: 'none',
    cameraPreset: 'perspective',
  },
  blocks: [
    {
      type: 'prose',
      html: '<p>وصلنا إلى نهاية الكتاب، لكن البداية الحقيقية هنا. في الفصول السابقة كان السؤال «ماذا يحدث إذا...؟». في هذا الفصل السؤال مختلف: <b>ماذا يجب أن نفعل لنحقق متطلباً تصميمياً (Design Requirement)؟</b> هذا هو جوهر التصميم الهندسي (Engineering Design). المتطلب ليس رقماً واحداً، بل مجموعة قيود متعارضة، ومهمتك أن تجد نقطة توازن (Design Point) مبررة.</p><p>مهمتنا (Mission): طائرة تدريب خفيفة (Light Trainer) بأربعة مقاعد، تعمل من مطار على ارتفاع 2,438 m (8,000 ft) في يوم حار، ويجب أن تقلع وتهبط بأمان، وتطير 1,000 km على الأقل، وتبقى مستقرة طولياً (Longitudinally Stable). لديك الحلّال (Solver)، وليس لديك مرجع خارجي. القرار لك، لكن التبرير الهندسي إلزامي.</p>',
    },
    { type: 'heading', text: 'المتطلبات (Requirements): أرقام يمكن فحصها', sub: 'كل متطلب يجب أن يتحول إلى مقياس (Metric) في اللوحة، وإلا فهو أمنية.' },
    {
      type: 'table',
      caption: 'متطلبات المشروع والقيم المرجعية (Mission Requirements & Thresholds)',
      headers: ['المتطلب (Requirement)', 'المقياس (Metric)', 'الحد المطلوب', 'أين تقرأه'],
      rows: [
        ['أمان الانهيار (Stall Safety)', 'سرعة الانهيار (Stall Speed) V_stall', '≤ 30 m/s', 'لوحة النتائج'],
        ['هامش الاستقرار (Stability Margin)', 'الهامش الساكن (Static Margin) SM', 'بين 0.08 و0.20', 'لوحة النتائج'],
        ['الكفاءة الأيروديناميكية (Aerodynamic Efficiency)', 'نسبة الرفع إلى الكبح (Lift-to-Drag Ratio) L/D', '≥ 10.0', 'لوحة النتائج'],
        ['القدرة على الصعود (Climb Performance)', 'معدل الصعود (Rate of Climb, ROC)', '≥ 3.0 m/s', 'لوحة النتائج'],
        ['المدى (Range)', 'مدى بريجيه (Breguet Range) R', '≥ 1,000 km', 'لوحة النتائج'],
        ['هامش القدرة (Power Margin)', 'فائض القدرة (Excess Power) P_avail − P_req', 'موجب (> 0)', 'لوحة النتائج'],
        ['هامش الرفع (Lift Margin)', 'هامش الانهيار (Stall Margin) C_Lmax − C_L', '≥ 0.25', 'لوحة النتائج'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-constraints',
        title: 'القيود الأساسية في صيغة واحدة (Core Design Constraints)',
        tex: String.raw`V_{\text{stall}}=\sqrt{\frac{2W}{\rho S C_{L,\max}}}\le 30 \quad\text{and}\quad 0.08\le SM=\frac{x_{NP}-x_{CG}}{c_{\text{MAC}}}\le 0.20`,
        vars: [
          { sym: 'V_{\\text{stall}}', name: 'سرعة الانهيار (Stall Speed)', unit: 'm/s' },
          { sym: 'SM', name: 'الهامش الساكن (Static Margin)', unit: '—' },
          { sym: 'W', name: 'الوزن الكلي (Total Weight)', unit: 'N' },
        ],
        note: 'القيود (Constraints) ليست أهدافاً تُحسّن، بل حدود أمان (Safety Gates) يجب عدم تجاوزها. إن خرج التصميم عن أحدها، فهو غير مقبول حتى لو تحسّنت بقية الأرقام.',
        live: (ctx) => ({
          substitution: String.raw`V_{\text{stall}}=${fmt(ctx.output.v_stall_ms, 2)}\ \text{m/s},\quad SM=${fmt(ctx.output.static_margin, 4)}`,
          rows: [
            { label: 'سرعة الانهيار (Stall Speed)', sym: 'V_{\\text{stall}}', value: fmt(ctx.output.v_stall_ms, 2), unit: 'm/s', accent: ctx.output.v_stall_ms <= 30 ? 'thrust' : 'danger' },
            { label: 'الهامش الساكن (Static Margin)', sym: 'SM', value: fmt(ctx.output.static_margin, 4), unit: '—', accent: ctx.output.static_margin >= 0.08 && ctx.output.static_margin <= 0.2 ? 'thrust' : 'danger' },
            { label: 'الوزن الكلي (Total Weight)', sym: 'W', value: fmt(ctx.output.weights.weight_n, 0), unit: 'N', accent: 'weight' },
          ],
        }),
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-breguet',
        title: 'معادلة مدى بريجيه (Breguet Range Equation)',
        tex: String.raw`R=\frac{\eta}{g\,c_p}\left(\frac{L}{D}\right)\ln\!\left(\frac{W_0}{W_1}\right)`,
        vars: [
          { sym: 'R', name: 'المدى (Range)', unit: 'm' },
          { sym: '\\eta', name: 'كفاءة المروحة (Propeller Efficiency)', unit: '—' },
          { sym: 'c_p', name: 'استهلاك الوقود النوعي (Brake Specific Fuel Consumption, BSFC)', unit: 'kg/(W·s)' },
          { sym: 'W_0', name: 'الوزن الابتدائي (Initial Gross Weight)', unit: 'N' },
          { sym: 'W_1', name: 'الوزن النهائي بعد حرق الوقود المتاح (Final Weight)', unit: 'N' },
        ],
        note: 'هذه هي الصيغة المستخدمة فعلياً في الحلّال (Solver)، مع استبعاد وقود الاحتياط (Reserve Fuel) من الكتلة القابلة للحرق. المدى (Range) يتناسب طردياً مع نسبة الرفع إلى الكبح (L/D)، وليس مع القدرة (Power).',
        live: (ctx) => {
          const usable = Math.max(0, ctx.config.fuel_mass_kg - ctx.config.reserve_fuel_kg);
          const w1 = Math.max(1, ctx.output.weights.weight_n - usable * 9.80665);
          const ratio = ctx.output.weights.weight_n / w1;
          return {
            substitution: String.raw`R=\frac{${fmt(ctx.config.prop_efficiency, 2)}}{9.80665\times ${ctx.config.bsfc_kg_per_ws.toExponential(2)}}\times ${fmt(ctx.output.ld_ratio, 2)}\times\ln(${fmt(ratio, 4)})`,
            rows: [
              { label: 'نسبة الرفع إلى الكبح (L/D)', value: fmt(ctx.output.ld_ratio, 2), unit: '—', accent: 'thrust' },
              { label: 'نسبة الوزن (Weight Ratio)', sym: 'W_0/W_1', value: fmt(ratio, 4), unit: '—', accent: 'weight' },
              { label: 'المدى (Range)', sym: 'R', value: fmt(ctx.output.range_km, 0), unit: 'km', accent: 'accent' },
              { label: 'التحمل (Endurance)', sym: 'E', value: fmt(ctx.output.endurance_hr, 2), unit: 'h', accent: 'accent' },
            ],
          };
        },
      },
    },
    { type: 'heading', text: 'ابدأ من الحالة المرجعية (Baseline Configuration)', sub: 'لا تصمم من الصفر. قِس أولاً، ثم غيّر بوعي.' },
    {
      type: 'prose',
      html: '<p>الحالة الحالية هي طائرة Cessna 172S افتراضية (Baseline) عند ارتفاع 2,438 m وسرعة طيران (Cruise Speed) 63 m/s. قبل أن تلمس أي مؤشر، سجّل قيم المتطلبات السبعة. ستجد أن بعضها محقق وبعضها لا. هذه هي نقطة البداية الطبيعية: التصميم الهندسي ليس بناء شيء من عدم، بل تعديل ما لا يحقق المتطلب بأقل ثمن ممكن.</p>',
    },
    {
      type: 'lab',
      title: 'لوحة التصميم المتكامل (Integrated Design Lab)',
      intro: 'غيّر متغيراً واحداً في كل مرة. سجّل أثر كل تغيير على المتطلبات السبعة. لا تصلح كل شيء دفعة واحدة.',
      params: [
        { key: 'payload_mass_kg', label: 'كتلة الحمولة (Payload Mass)', symbol: 'm_p', unit: 'kg', min: 150, max: 450, step: 5, decimals: 0 },
        { key: 'fuel_mass_kg', label: 'كتلة الوقود (Fuel Mass)', symbol: 'm_f', unit: 'kg', min: 80, max: 250, step: 5, decimals: 0 },
        { key: 'span_m', label: 'الباع (Wingspan)', symbol: 'b', unit: 'm', min: 8, max: 15, step: 0.1, decimals: 1 },
        { key: 'area_m2', label: 'مساحة الجناح (Wing Area)', symbol: 'S', unit: 'm²', min: 12, max: 26, step: 0.1, decimals: 1 },
        { key: 'airspeed_ms', label: 'سرعة الرحلة (Cruise Airspeed)', symbol: 'V', unit: 'm/s', min: 40, max: 80, step: 0.5, decimals: 1 },
        { key: 'x_cg_m', label: 'موقع مركز الثقل (CG Position)', symbol: 'x_CG', unit: 'm', min: 2.2, max: 3.2, step: 0.01, decimals: 2 },
      ],
      note: 'القدرة عند مستوى البحر (Sea-Level Power) تُعدّل من إعدادات الطائرة خارج هذه اللوحة، وقيمتها المرجعية 134,226 W. جميع المؤشرات هنا تُعيد حساب الحلّال (Solver) بالكامل في كل خطوة.',
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'حدود النموذج (Model Limitations) في هذه المرحلة',
      html: '<p>الحلّال (Solver) لا يحسب مسافة الإقلاع (Takeoff Distance) أو الهبوط (Landing Distance)، ولا أداء المروحة (Propeller Performance) الحقيقي، ولا الانضغاطية (Compressibility). لذلك لا تستخدم «نجاح» المتطلبات هنا كدليل صلاحية طيران (Airworthiness Certification). المتطلبات في هذا المشروع تعليمية، ومهمتها تدريبك على منهجية القرار الهندسي لا إصدار شهادة طراز (Type Certificate).</p>',
    },
    { type: 'chart', chart: 'power', title: 'القدرة المتاحة مقابل القدرة المطلوبة (Power Available vs. Power Required)', caption: 'المنحنى يوضح أين تصبح الطائرة غير قادرة على الحفاظ على الارتفاع (Level Flight). الهدف هو إبقاء نقطة الرحلة (Cruise Point) يسار التقاطع حيث يوجد فائض قدرة (Excess Power).' },
    { type: 'heading', text: 'المقايضات الكبرى (Design Trade-offs)', sub: 'لا يوجد قرار مجاني. كل مكسب له ثمن في مكان آخر.' },
    {
      type: 'table',
      caption: 'مصفوفة المقايضات (Trade-off Matrix) في هذا المشروع',
      headers: ['القرار (Decision)', 'المكسب (Benefit)', 'الثمن (Penalty)', 'المتطلب المتأثر (Affected Metrics)'],
      rows: [
        ['زيادة الباع (Wingspan, b)', 'نسبة L/D أعلى ومدى (Range) أفضل', 'وزن هيكلي وانحناء أكبر', 'الوزن، الاستقرار، سعة الحظيرة (Hangar)'],
        ['زيادة المساحة (Wing Area, S)', 'سرعة انهيار V_stall أقل ورفع أكبر', 'كبح طفيلي (Parasitic Drag) ووزن أكبر', 'L/D، المدى، القدرة المطلوبة'],
        ['زيادة الوقود (Fuel Mass)', 'مدى (Range) أطول', 'وزن إقلاع (Takeoff Weight) وV_stall أعلى', 'الانهيار (Stall)، الصعود (Climb)'],
        ['زيادة القدرة (Power)', 'معدل صعود (Rate of Climb) أفضل', 'وزن محرك واستهلاك وقود أكبر', 'المدى، الوزن الكلي'],
        ['نقل مركز الثقل (CG) للأمام', 'استقرار طولي (Static Margin) أعلى', 'عزم موازنة أكبر وكبح توازن (Trim Drag) أعلى', 'L/D، القابلية للمناورة'],
      ],
    },
    { type: 'heading', text: 'لوحة القرار (Decision Dashboard)', sub: 'سبعة مقاييس (Metrics)، قرار واحد. لا تنظر إلى رقم واحد.' },
    {
      type: 'results',
      title: 'تقييم التصميم الحالي (Current Design Evaluation)',
      metrics: [
        { label: 'سرعة الانهيار (Stall Speed)', symbol: 'V_stall', unit: 'm/s', digits: 2, accent: 'danger', value: (c) => c.output.v_stall_ms },
        { label: 'الهامش الساكن (Static Margin)', symbol: 'SM', digits: 4, accent: 'accent', value: (c) => c.output.static_margin },
        { label: 'نسبة الرفع/الكبح (L/D)', digits: 2, accent: 'thrust', value: (c) => c.output.ld_ratio },
        { label: 'معدل الصعود (Rate of Climb)', symbol: 'ROC', unit: 'm/s', digits: 2, accent: 'thrust', value: (c) => c.output.roc_ms },
        { label: 'المدى (Range)', unit: 'km', digits: 0, accent: 'accent', value: (c) => c.output.range_km },
        { label: 'هامش القدرة (Excess Power)', unit: 'kW', digits: 2, accent: 'thrust', value: (c) => (c.output.p_avail_w - c.output.p_req_w) / 1000 },
        { label: 'هامش الرفع (Lift Margin)', symbol: 'ΔC_L', digits: 3, accent: 'lift', value: (c) => c.derived.clMax3d - c.output.cl },
        { label: 'الوزن الكلي (Gross Mass)', unit: 'kg', digits: 1, accent: 'weight', value: (c) => c.output.weights.m_tot_kg },
      ],
    },
    {
      type: 'steps',
      title: 'منهجية القرار التصميمي (Design Decision Methodology)',
      items: [
        '<b>قِس الحالة المرجعية (Baseline):</b> سجّل المتطلبات السبعة قبل أي تغيير.',
        '<b>رتّب المخالفات (Prioritize Violations):</b> ابدأ بالمتطلب الذي يهدد سلامة الطيران (Flight Safety) مثل V_stall ثم الهامش الساكن (Static Margin) SM، لا بالذي يحسّن الرقم الأجمل.',
        '<b>غيّر متغيراً واحداً (One-at-a-Time):</b> سجّل الأثر على المقاييس السبعة. إذا حسّن واحداً وأفسد ثلاثة، ارفضه أو ابحث عن بديل.',
        '<b>انتبه لحلقة الوزن (Weight Spiral / Sizing Loop):</b> زيادة الوقود (Fuel) تحسّن المدى (Range) لكنها ترفع الوزن الكلي وV_stall. أعد الحساب بعد كل إضافة.',
        '<b>وثّق القيود (Document Limitations):</b> اذكر أن النموذج خطي (Linear)، ولا يشمل الانضغاطية (Compressibility) أو اللزوجة (Viscosity) أو أداء المروحة الحقيقي.',
        '<b>قدّم توصية (Recommendation):</b> ثلاث قيم نهائية، مع تبرير كل قيمة ومخاطرها (Risk Assessment).',
      ],
    },
    {
      type: 'dialogue',
      scene: 'غرفة الاجتماعات — تقديم التصميم النهائي (Design Review)',
      lines: [
        { who: 'م/ هاني رمزي', role: 'مهندس مبتدئ (Junior Engineer)', text: 'وصلت إلى سرعة انهيار (Stall Speed) V_stall = 29.4 m/s ومدى (Range) 1,050 km. أعتبر المشروع ناجحاً.', tone: 'junior' },
        { who: 'م/ نيللي كريم', role: 'مهندسة الديناميكا الهوائية (Aerodynamics Engineer)', text: 'لكن الهامش الساكن (Static Margin) SM انخفض إلى 0.04، وهذا أقل من الحد المطلوب. طائرة تطير بعيداً لكنها ضعيفة الاستقرار ليست نجاحاً؛ إنها خطر مؤجل.', tone: 'aero' },
        { who: 'م/ حسن حسني', role: 'رئيس المهندسين (Chief Engineer)', text: 'التصميم ليس رقمك المفضل. التصميم هو أسوأ رقم في مجموعتك (Binding Constraint). إن كان أسوأ رقم مقبولاً ضمن المغلف، فأنت مهندس.', tone: 'chief' },
        { who: 'طلعت زكريا', role: 'مسؤول البوفيه', text: 'وهذا ينطبق على القهوة أيضاً. أسوأ فنجان هو الذي يحدد سمعة المكان.', tone: 'cafe' },
      ],
    },
    {
      type: 'quiz',
      question: 'أضفت وقوداً (Fuel) لزيادة المدى (Range)، لكن سرعة الانهيار (Stall Speed) V_stall تجاوزت الحد المسموح. ما التصرف الهندسي الأنسب؟',
      options: [
        'تقبل تجاوز V_stall لأن المدى (Range) أهم.',
        'تزيد القدرة (Power) فقط، فالمشكلة في المحرك.',
        'تعيد الموازنة: تقلل الحمولة (Payload) أو تزيد مساحة الجناح (Wing Area) / معامل الرفع الأقصى (Maximum Lift Coefficient)، ثم تعيد حساب المدى بالوزن الجديد.',
        'تحذف متطلب المدى من جدول المتطلبات.',
      ],
      answer: 2,
      explain: 'زيادة الوقود ترفع الوزن الكلي W، وسرعة الانهيار V_stall تتناسب طردياً مع √W. الحل ليس تجاهل حد السلامة، بل إعادة توزيع الكتلة أو زيادة قدرة الرفع (S أو C_Lmax)، ثم إعادة حساب المدى بالوزن الجديد لأن معادلة بريجيه (Breguet Range Equation) نفسها تعتمد على نسبة الوزن W_0/W_1.',
    },
    {
      type: 'summary',
      points: [
        'التصميم الهندسي (Engineering Design) يبدأ بمتطلبات قابلة للقياس (Quantifiable Requirements)، وينتهي بتوصية مبررة لا برقم واحد.',
        'سرعة الانهيار V_stall والهامش الساكن (Static Margin) SM قيود سلامة (Safety Constraints)؛ لا تُقايض بهما مقابل المدى أو السرعة.',
        'كل زيادة في الوقود (Fuel) أو الحمولة (Payload) تعيد فتح حلقة الوزن (Weight Sizing Loop) والرفع والانهيار.',
        'الحلّال (Solver) أداة اتجاهات ومقارنات (Trade Studies)، وليس شهادة صلاحية طيران (Airworthiness Certificate).',
        'أفضل تصميم هو الذي يكون أسوأ مقياس فيه مقبولاً، لا الذي يكون أفضل مقياس فيه ممتازاً.',
      ],
    },
  ],
};
