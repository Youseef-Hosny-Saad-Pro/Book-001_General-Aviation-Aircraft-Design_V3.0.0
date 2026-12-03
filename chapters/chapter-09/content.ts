import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt } from '../../src/systems/chapterTypes.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-09',
  number: 9,
  part: 'الجزء الرابع · طريقة الشبيكة الدوامية (Vortex Lattice Method)',
  partLabel: 'الجزء الرابع · طريقة الشبيكة الدوامية (Vortex Lattice Method)',
  kicker: 'الفصل التاسع · التوازن الطولي (Longitudinal Equilibrium)',
  title: 'مركز الثقل والاستقرار (Center of Gravity & Stability)',
  subtitle: 'الطائرة المستقرة تعود إلى وضعها بعد اضطراب (Perturbation) صغير. السؤال: أين يجب أن يكون مركز الثقل (Center of Gravity, CG) بالنسبة لنقطة الحياد (Neutral Point, NP)؟',
  readingMinutes: 16,
  objectives: [
    'تعريف مركز الثقل (Center of Gravity, CG) ونقطة الحياد / مركز الضغط (Neutral Point, NP) والمركز الأيروديناميكي (Aerodynamic Center, AC) والفرق بينها.',
    'حساب الهامش الساكن (Static Margin, SM) وربطه بإشارة ميل عزم الميلان (Pitch Stiffness) C_mα.',
    'شرح أثر تحميل الحمولة (Payload) والوقود (Fuel) على موقع مركز الثقل (Center of Gravity).',
    'قراءة منحنى عزم الميلان (Pitching Moment Curve) وتحديد حد الاستقرار الطولي (Longitudinal Stability Limit).',
    'التمييز بين الاستقرار (Stability) وقابلية التحكم (Controllability): طائرة مستقرة جداً قد تكون ثقيلة المناورة (Maneuverability).',
  ],
  preset: {
    alpha_deg: 4.0,
    altitude_m: 2000.0,
    airspeed_ms: 60.0,
  },
  scene: {
    overlays: { forceVectors: true, axes: true, liftRibbon: true, cgNp: true, vlmPanels: false },
    focus: 'fuselage',
    cameraPreset: 'side',
  },
  blocks: [
    {
      type: 'prose',
      html: '<p>الطائرة ليست نقطة مادية (Point Mass). كل قوة تعمل عند نقطة مختلفة، وكل نقطة بعيدة عن مركز الثقل (Center of Gravity, CG) تولّد عزماً (Moment). الجناح (Wing) يرفع عند مركز ضغطه، والذيل الأفقي (Horizontal Tail) يرفع أو يدفع للأسفل عند ذراعه (Tail Arm)، والوزن (Weight) يعمل عند مركز الثقل (CG). إذا لم تتوازن هذه العزوم، تدور الطائرة حول محورها العرضي (Pitch Axis).</p><p>الاستقرار الطولي الساكن (Static Longitudinal Stability) هو ميل الطائرة المبدئي للعودة إلى زاوية هجومها (Angle of Attack) الأصلية بعد اضطراب (Disturbance). الشرط الأساسي: عندما تزيد زاوية الهجوم (α)، يجب أن ينشأ عزم ميلان (Pitching Moment) يخفض الأنف (Nose-Down Moment). أي يجب أن يكون ميل العزم C_mα سالباً. وهذا يحدث عندما يقع مركز الثقل (Center of Gravity, CG) أمام نقطة الحياد (Neutral Point, NP) بمسافة كافية.</p>',
    },
    { type: 'heading', text: 'مراكز لا يجوز الخلط بينها', sub: 'مركز الثقل (CG) يحدده التحميل (Loading)، ونقطة الحياد (NP) يحددها شكل الطائرة (Geometry).' },
    {
      type: 'table',
      caption: 'الفرق بين المراكز الثلاثة (CG vs. AC vs. NP)',
      headers: ['النقطة', 'ما يحددها', 'هل تتغيّر مع التحميل؟', 'الدور الأيروديناميكي'],
      rows: [
        ['مركز الثقل (Center of Gravity, CG)', 'توزيع الكتل (Mass Distribution)', 'نعم، مع الحمولة (Payload) والوقود (Fuel)', 'نقطة تأثير الوزن (Weight)'],
        ['المركز الأيروديناميكي للجناح (Aerodynamic Center, AC)', 'هندسة الجناح والمقطع (Wing & Airfoil Geometry)', 'لا، تقريباً عند 25% من MAC', 'النقطة التي يثبت عندها عزم الجناح مع تغيّر α'],
        ['نقطة الحياد / مركز الضغط الكلي (Neutral Point, NP)', 'الجناح + الذيل الأفقي (Wing + Horizontal Tail)', 'يتغيّر قليلاً مع الجريان وتأثير الغسل السفلي (Downwash)', 'نقطة العمل المرجعية التي يثبت عندها عزم الطائرة الكلي'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-sm',
        title: 'الهامش الساكن (Static Margin, SM)',
        tex: String.raw`SM=\frac{x_{NP}-x_{CG}}{c_{\text{MAC}}}`,
        vars: [
          { sym: 'SM', name: 'الهامش الساكن (Static Margin)', unit: '—' },
          { sym: 'x_{NP}', name: 'موقع نقطة الحياد (Neutral Point Position)', unit: 'm' },
          { sym: 'x_{CG}', name: 'موقع مركز الثقل (Center of Gravity Position)', unit: 'm' },
          { sym: 'c_{\\text{MAC}}', name: 'الوتر الديناميكي المتوسط (Mean Aerodynamic Chord, MAC)', unit: 'm' },
        ],
        note: 'SM موجب يعني أن مركز الثقل (CG) يقع أمام نقطة الحياد (NP)، أي استقرار طولي ساكن (Positive Static Stability). القيم النموذجية لطائرات الطيران العام (General Aviation) بين 5% و20% من الوتر المتوسط (MAC). القيمة هنا أكبر قليلاً، وهذا مقبول لطائرة تدريب (Trainer Aircraft).',
        live: (ctx) => ({
          substitution: String.raw`SM=\frac{${fmt(ctx.output.x_np_m, 3)} - ${fmt(ctx.config.x_cg_m, 3)}}{${fmt(ctx.output.wing.mac, 3)}} = ${fmt(ctx.output.static_margin, 4)}`,
          rows: [
            { label: 'مركز الثقل (Center of Gravity)', sym: 'x_{CG}', value: fmt(ctx.config.x_cg_m, 3), unit: 'm', accent: 'weight' },
            { label: 'نقطة الحياد (Neutral Point)', sym: 'x_{NP}', value: fmt(ctx.output.x_np_m, 3), unit: 'm', accent: 'lift' },
            { label: 'الوتر المتوسط (MAC)', sym: 'c_{\\text{MAC}}', value: fmt(ctx.output.wing.mac, 3), unit: 'm' },
            { label: 'الهامش الساكن (Static Margin)', sym: 'SM', value: fmt(ctx.output.static_margin, 4), unit: '—', accent: ctx.output.static_margin > 0 ? 'thrust' : 'danger' },
          ],
        }),
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-cm',
        title: 'معامل عزم الميلان وميله (Pitching Moment Coefficient & Pitch Stiffness)',
        tex: String.raw`C_m = C_{m0} + C_L\,\frac{x_{CG}-x_{NP}}{c_{\text{MAC}}} \qquad C_{m\alpha}<0\ \Rightarrow\ \text{stable}`,
        vars: [
          { sym: 'C_m', name: 'معامل عزم الميلان (Pitching Moment Coefficient)', unit: '—' },
          { sym: 'C_{m0}', name: 'معامل العزم عند الرفع الصفري (Zero-Lift Pitching Moment)', unit: '—' },
          { sym: 'C_{m\\alpha}', name: 'ميل عزم الميلان (Pitch Stiffness)', unit: '1/rad' },
        ],
        note: 'الحلّال (Solver) يحسب C_mα بطريقة الفروق المحدودة (Finite Differences): يحل الشبكة عند α وعند α+10⁻⁴ rad، ثم يشتق الفرق. هذه طريقة رقمية مشروعة، لكنها تعتمد على خطية النموذج (Model Linearity).',
        live: (ctx) => ({
          substitution: String.raw`C_m=${fmt(ctx.output.cm, 4)},\quad C_{m\alpha}=${fmt(ctx.output.cm_alpha_per_rad, 4)}\ \text{1/rad}`,
          rows: [
            { label: 'معامل عزم الميلان (Pitching Moment)', sym: 'C_m', value: fmt(ctx.output.cm, 4), unit: '—', accent: 'warn' },
            { label: 'ميل العزم (Pitch Stiffness)', sym: 'C_{m\\alpha}', value: fmt(ctx.output.cm_alpha_per_rad, 4), unit: '1/rad', accent: ctx.output.cm_alpha_per_rad < 0 ? 'thrust' : 'danger' },
            { label: 'الهامش الساكن (Static Margin)', sym: 'SM', value: fmt(ctx.output.static_margin, 4), unit: '—', accent: 'accent' },
            { label: 'حالة الاستقرار (Stability Status)', value: ctx.output.is_unstable ? 'غير مستقرة (Unstable)' : 'مستقرة (Stable)', accent: ctx.output.is_unstable ? 'danger' : 'thrust' },
          ],
        }),
      },
    },
    { type: 'chart', chart: 'stability', title: 'عزم الميلان مع زاوية الهجوم (Pitching Moment vs. Angle of Attack)', caption: 'الميل السالب يعني استقراراً طولياً (Longitudinal Stability): زيادة α تولّد عزماً يخفض الأنف (Nose-Down Moment). إذا انقلب الميل إلى موجب، فمركز الثقل (CG) قد انتقل خلف نقطة الحياد (NP).' },
    { type: 'heading', text: 'التحميل (Weight & Balance) يغيّر كل شيء', sub: 'طائرة فارغة (Empty) وطائرة محمّلة (Loaded) ليستا نفس الطائرة من حيث الاستقرار.' },
    {
      type: 'prose',
      html: '<p>مركز الثقل (Center of Gravity, CG) ليس رقماً ثابتاً في لوحة البيانات. إنه محصلة مواقع كل الكتل: هيكل الطائرة (Airframe)، المحرك (Engine)، الحمولة (Payload)، والوقود (Fuel). عندما تضع حقيبة في المقعد الخلفي، يتحرك CG إلى الخلف (Aft Shift). وعندما يستهلك المحرك الوقود (Fuel Burn)، قد ينزاح CG. وإذا تجاوز CG نقطة الحياد (Neutral Point, NP)، يصبح الهامش الساكن (Static Margin, SM) سالباً، وتصبح الطائرة غير مستقرة طولياً (Longitudinally Unstable): أي اضطراب يتضخم بدلاً من أن يخمد.</p>',
    },
    {
      type: 'callout',
      tone: 'danger',
      title: 'حد التحميل الخلفي (Aft CG Limit)',
      html: '<p>في الطائرات الحقيقية، الحد الأمامي والخلفي لمركز الثقل (Forward & Aft CG Limits) مذكوران في دليل الطيران (Pilot Operating Handbook, POH)، ويجب احترامهما ضمن مغلف الوزن والتوازن (Weight & Balance Envelope) قبل كل رحلة. الحلّال (Solver) يعرض SM وC_mα، لكنه لا يعرف حدود التحميل الفعلية للطائرة الأصلية. لا تستخدم هذا الفصل لحساب تحميل رحلة حقيقية.</p>',
    },
    {
      type: 'dialogue',
      scene: 'في الحظيرة (Hangar) — بعد تحميل الأمتعة',
      lines: [
        { who: 'م/ هاني رمزي', role: 'مهندس مبتدئ (Junior Engineer)', text: 'أضفنا 40 kg في المقعد الخلفي، والوزن (Weight) زاد قليلاً فقط. لماذا انخفض الهامش الساكن (Static Margin) بهذا المقدار؟', tone: 'junior' },
        { who: 'م/ نيللي كريم', role: 'مهندسة الديناميكا الهوائية (Aerodynamics Engineer)', text: 'لأن العزم (Moment) يعتمد على المسافة، لا على الكتلة وحدها. 40 kg عند ذراع طويل تحرّك مركز الثقل (CG) أكثر من 100 kg قرب المركز. هذا هو معنى «ذراع العزم» (Moment Arm).', tone: 'aero' },
        { who: 'م/ حسن حسني', role: 'رئيس المهندسين (Chief Engineer)', text: 'ولهذا نُجري حسابات الوزن والتوازن (Weight & Balance) قبل الرحلة، لا بعد الإقلاع (Takeoff). الطائرة لا تسامح في مركز الثقل (CG).', tone: 'chief' },
        { who: 'طلعت زكريا', role: 'مسؤول البوفيه', text: 'أنا أقترح توزيع القهوة بالتساوي على المقاعد. هذا يحل مشكلة الوزن والتوازن معاً.', tone: 'cafe' },
      ],
    },
    {
      type: 'lab',
      title: 'حرّك مركز الثقل (CG) حتى حد الاستقرار',
      intro: 'غيّر x_CG بخطوات 0.05 m. سجّل الهامش الساكن (SM) وميل العزم (C_mα). عند أي قيمة يتحول الميل إلى موجب (غير مستقر)؟',
      params: [
        { key: 'x_cg_m', label: 'موقع مركز الثقل (CG Position)', symbol: 'x_CG', unit: 'm', min: 2.1, max: 3.3, step: 0.01, decimals: 2 },
        { key: 'payload_mass_kg', label: 'كتلة الحمولة (Payload Mass)', symbol: 'm_p', unit: 'kg', min: 0, max: 450, step: 5, decimals: 0 },
        { key: 'h_area_m2', label: 'مساحة الذيل الأفقي (H-Tail Area)', symbol: 'S_h', unit: 'm²', min: 2, max: 5, step: 0.05, decimals: 2 },
        { key: 'h_arm_m', label: 'ذراع الذيل (Tail Moment Arm)', symbol: 'l_h', unit: 'm', min: 3, max: 6, step: 0.05, decimals: 2 },
      ],
      note: 'تغيير مساحة الذيل الأفقي (S_h) أو ذراع الذيل (l_h) يحرّك نقطة الحياد (Neutral Point, NP)، بينما تغيير x_CG يحرّك مركز الثقل (CG). افصل بينهما في التجربة.',
    },
    {
      type: 'results',
      title: 'حالة الاستقرار (Stability Status) الآن',
      metrics: [
        { label: 'مركز الثقل (CG)', symbol: 'x_CG', unit: 'm', digits: 3, accent: 'weight', value: (c) => c.config.x_cg_m },
        { label: 'نقطة الحياد (Neutral Point)', symbol: 'x_NP', unit: 'm', digits: 3, accent: 'lift', value: (c) => c.output.x_np_m },
        { label: 'الوتر المتوسط (MAC)', symbol: 'MAC', unit: 'm', digits: 3, value: (c) => c.output.wing.mac },
        { label: 'الهامش الساكن (Static Margin)', symbol: 'SM', digits: 4, accent: 'accent', value: (c) => c.output.static_margin },
        { label: 'معامل العزم (Pitching Moment)', symbol: 'C_m', digits: 4, accent: 'warn', value: (c) => c.output.cm },
        { label: 'ميل العزم (Pitch Stiffness)', symbol: 'C_mα', unit: '1/rad', digits: 4, accent: 'warn', value: (c) => c.output.cm_alpha_per_rad },
        { label: 'الكتلة الكلية (Total Mass)', unit: 'kg', digits: 1, accent: 'weight', value: (c) => c.output.weights.m_tot_kg },
        { label: 'حالة الاستقرار (Stability)', value: (c) => (c.output.is_unstable ? 'غير مستقرة (Unstable)' : 'مستقرة (Stable)'), accent: 'thrust' },
      ],
    },
    {
      type: 'quiz',
      question: 'طائرة لها هامش ساكن (Static Margin) SM = +0.12. أين يقع مركز ثقلها (Center of Gravity, CG) بالنسبة لنقطة الحياد (Neutral Point, NP)؟',
      options: [
        'خلف نقطة الحياد (Aft of NP) بمسافة 12% من الوتر المتوسط (MAC).',
        'أمام نقطة الحياد (Forward of NP) بمسافة 12% من الوتر المتوسط (MAC).',
        'عند نقطة الحياد (At NP) تماماً.',
        'لا يمكن تحديد العلاقة من الهامش الساكن (Static Margin).',
      ],
      answer: 1,
      explain: 'SM = (x_NP − x_CG)/MAC. القيمة الموجبة تعني x_NP > x_CG، أي أن مركز الثقل (CG) يقع أمام نقطة الحياد (NP). هذه هي الحالة المستقرة طولياً (Longitudinally Stable).',
    },
    {
      type: 'summary',
      points: [
        'الاستقرار الطولي الساكن (Static Longitudinal Stability) يحتاج C_mα سالباً، أي مركز الثقل (CG) أمام نقطة الحياد (NP).',
        'الهامش الساكن SM = (x_NP − x_CG)/MAC، والقيم الموجبة تعني استقراراً.',
        'التحميل (Loading) يحرّك CG؛ الذيل الأفقي (Horizontal Tail) والجناح (Wing) يحركان NP. لا تخلط بين المدخلين.',
        'الحلّال (Solver) يحسب C_mα بالفروق المحدودة (Finite Differences) عند α وα+10⁻⁴ rad.',
        'الاستقرار الزائد يقلل المناورة (Maneuverability)؛ التصميم مقايضة (Trade-off) بين الثبات والتحكم (Controllability).',
      ],
    },
  ],
};
