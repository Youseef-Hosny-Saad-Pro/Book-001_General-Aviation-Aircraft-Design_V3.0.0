import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt } from '../../src/systems/chapterTypes.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-05',
  number: 5,
  part: 'الجزء الثالث · تصميم الجناح (Wing Design)',
  partLabel: 'الجزء الثالث · تصميم الجناح (Wing Design)',
  kicker: 'الفصل الخامس · هندسة الجناح (Wing Geometry)',
  title: 'المساحة والباع والاستطالة (Area, Span & Aspect Ratio)',
  subtitle: 'ثلاثة أرقام تحدد شخصية الجناح (Wing): كم مساحة (Area) يقدّم للهواء، وكم يمتد (Span)، وكم نحيفاً يكون (Aspect Ratio).',
  readingMinutes: 14,
  objectives: [
    'حساب مساحة الجناح المخططية (Wing Planform Area) من الباع (Wingspan) والوترين (Root & Tip Chords).',
    'تعريف الاستطالة (Aspect Ratio, AR) وشرح لماذا ليست مجرد نسبة شكلية.',
    'ربط الاستطالة (Aspect Ratio) بالكبح المستحث (Induced Drag) وكفاءة توزيع الرفع (Oswald Efficiency).',
    'حساب الوتر المتوسط الديناميكي الهوائي (Mean Aerodynamic Chord, MAC) ودوره في العزوم (Moments).',
    'موازنة الباع (Span) مقابل الوزن الهيكلي (Structural Weight) والمساحة في قرار تصميمي.',
  ],
  preset: {
    alpha_deg: 3.0,
    altitude_m: 2000.0,
    airspeed_ms: 60.0,
  },
  scene: {
    overlays: { forceVectors: false, axes: true, liftRibbon: true, cgNp: true, vlmPanels: false },
    focus: 'wing',
    cameraPreset: 'top',
  },
  blocks: [
    {
      type: 'prose',
      html: '<p>إذا سألت مهندس ديناميكا هوائية (Aerodynamics Engineer) عن جناح، فسيبدأ بأربعة أرقام قبل أن ينظر إلى الشكل: المساحة المرجعية (Reference Area, S)، الباع (Wingspan, b)، نسبة التضييق (Taper Ratio, λ)، والاستطالة (Aspect Ratio, AR). هذه الأرقام لا تصف الجمال، بل تصف كيف يتعامل الجناح مع الهواء. المساحة تحدد كمية الرفع (Lift) عند ضغط ديناميكي معين، والباع يحدد كيف يتوزع ذلك الرفع، والاستطالة تربط بينهما.</p><p>الاستطالة (Aspect Ratio) تحديداً هي الرقم الذي يفسّر لماذا تبدو طائرات الشراع (Gliders) نحيلة جداً وطائرات التدريب (Trainers) قصيرة الجناحين. الطائرة النحيلة تولّد كبحاً مستحثاً (Induced Drag) أقل عند نفس الرفع، لكنها تدفع ثمناً في الوزن (Weight) والصلابة (Stiffness) والمساحة التخزينية (Hangar Footprint).</p>',
    },
    { type: 'heading', text: 'المساحة المرجعية (Reference Area): ليست مجرد طول × عرض', sub: 'المساحة المرجعية اتفاق اصطلاحي (Convention)، ويجب أن يكون واضحاً أي مساحة نستخدم.' },
    {
      type: 'prose',
      html: '<p>مساحة الجناح في هذا النموذج هي المساحة المخططية الكاملة (Gross Planform Area)، بما في ذلك الجزء الموجود داخل الجسم (Fuselage Carry-through). هذا اختيار شائع في الحسابات الأولية لأنه يجعل S ثابتة وسهلة التعريف. بعض المراجع تستبعد الجزء المغطى بالجسم (Net Wing Area)، وهذا يغيّر S وAR وCL بنفس النسبة تقريباً. حين تقارن أرقامك بمرجع آخر، تحقق أولاً من تعريف المساحة.</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-area',
        title: 'المساحة والوتر المتوسط (Planform Area & Mean Aerodynamic Chord)',
        tex: String.raw`S=\frac{b}{2}(c_r+c_t) \qquad c_{\text{MAC}}=\frac{2}{3}\,c_r\,\frac{1+\lambda+\lambda^2}{1+\lambda}`,
        vars: [
          { sym: 'S', name: 'المساحة المخططية (Planform Area)', unit: 'm²' },
          { sym: 'b', name: 'الباع (Wingspan)', unit: 'm' },
          { sym: 'c_r', name: 'وتر الجذر (Root Chord)', unit: 'm' },
          { sym: 'c_t', name: 'وتر الطرف (Tip Chord)', unit: 'm' },
          { sym: '\\lambda', name: 'نسبة التضييق (Taper Ratio)', unit: '—' },
          { sym: 'c_{\\text{MAC}}', name: 'الوتر المتوسط الديناميكي الهوائي (Mean Aerodynamic Chord, MAC)', unit: 'm' },
        ],
        note: 'الوتر المتوسط (MAC) ليس متوسطاً حسابياً للوترين؛ إنه وتر الجناح المكافئ الذي يعطي نفس عزم الانحناء والعزم الهوائي عند نفس الرفع.',
        live: (ctx) => ({
          substitution: String.raw`c_{\text{MAC}}=\frac{2}{3}\times ${fmt(ctx.output.wing.c_r, 3)}\times\frac{1+${fmt(ctx.config.taper_ratio, 2)}+${fmt(ctx.config.taper_ratio ** 2, 3)}}{1+${fmt(ctx.config.taper_ratio, 2)}}`,
          rows: [
            { label: 'وتر الجذر (Root Chord)', sym: 'c_r', value: fmt(ctx.output.wing.c_r, 3), unit: 'm' },
            { label: 'وتر الطرف (Tip Chord)', sym: 'c_t', value: fmt(ctx.output.wing.c_t, 3), unit: 'm' },
            { label: 'الوتر المتوسط (MAC)', sym: 'c_{\\text{MAC}}', value: fmt(ctx.output.wing.mac, 3), unit: 'm', accent: 'accent' },
            { label: 'المساحة (Area)', sym: 'S', value: fmt(ctx.config.area_m2, 2), unit: 'm²', accent: 'lift' },
          ],
        }),
      },
    },
    { type: 'heading', text: 'الاستطالة (Aspect Ratio): الرقم الذي يفسّر النحافة', sub: 'AR = b²/S. جناحان بنفس المساحة يختلفان جذرياً حسب طول الباع (Wingspan).' },
    {
      type: 'equation',
      block: {
        id: 'eq-ar',
        title: 'الاستطالة والكبح المستحث (Aspect Ratio & Induced Drag)',
        tex: String.raw`AR=\frac{b^{2}}{S} \qquad C_{D_i}=\frac{C_L^{2}}{\pi\,e\,AR}`,
        vars: [
          { sym: 'AR', name: 'الاستطالة (Aspect Ratio)', unit: '—' },
          { sym: 'b', name: 'الباع (Wingspan)', unit: 'm' },
          { sym: 'S', name: 'المساحة (Area)', unit: 'm²' },
          { sym: 'C_{D_i}', name: 'معامل الكبح المستحث (Induced Drag Coefficient)', unit: '—' },
          { sym: 'e', name: 'كفاءة توزيع الرفع (Oswald Span Efficiency)', unit: '—' },
        ],
        note: 'الحلّال لا يفترض e (Oswald Efficiency) مسبقاً؛ يحسب C_Di من الشبيكة الدوامية (VLM)، ثم يمكن اشتقاق e = C_L²/(π AR C_Di). هذا يجعله أكثر من مجرد تطبيق للمعادلة.',
        live: (ctx) => {
          const e = ctx.output.cdi > 0 ? (ctx.output.cl ** 2) / (Math.PI * ctx.derived.aspectRatio * ctx.output.cdi) : 0;
          return {
            substitution: String.raw`AR=\frac{${fmt(ctx.config.span_m, 2)}^{2}}{${fmt(ctx.config.area_m2, 2)}} = ${fmt(ctx.derived.aspectRatio, 3)}`,
            rows: [
              { label: 'الاستطالة (Aspect Ratio)', sym: 'AR', value: fmt(ctx.derived.aspectRatio, 3), unit: '—', accent: 'accent' },
              { label: 'الكبح المستحث (Induced Drag)', sym: 'C_{D_i}', value: fmt(ctx.output.cdi, 5), unit: '—', accent: 'drag' },
              { label: 'كفاءة التوزيع (Oswald e)', sym: 'e', value: fmt(e, 3), unit: '—', accent: 'lift' },
              { label: 'نسبة الرفع للكبح (L/D)', sym: 'L/D', value: fmt(ctx.output.ld_ratio, 2), unit: '—', accent: 'thrust' },
            ],
          };
        },
      },
    },
    { type: 'chart', chart: 'wingPlanform', title: 'شكل الجناح الحالي من الأعلى (Wing Planform)', caption: 'نفس المدخلات التي يستخدمها الحلّال. قارن بين جناح قصير عريض وجناح طويل نحيل عند نفس المساحة.' },
    { type: 'heading', text: 'المقايضة (Trade-off): ماذا يحدث عندما نطيل الباع؟', sub: 'كل مكسب في الكبح المستحث (Induced Drag) له ثمن في الوزن والانحناء (Bending Moment).' },
    {
      type: 'table',
      caption: 'أثر زيادة الباع (Wingspan) مع تثبيت المساحة (Area)',
      headers: ['الكمية (Parameter)', 'الاتجاه (Trend)', 'السبب (Reason)'],
      rows: [
        ['الاستطالة (Aspect Ratio, AR)', 'تزداد', 'AR = b²/S، والباع في البسط مربع'],
        ['الكبح المستحث (Induced Drag)', 'ينخفض', 'يتناسب عكسياً مع AR عند نفس CL'],
        ['الوتر المتوسط (MAC)', 'ينخفض', 'نفس المساحة موزعة على باع أطول'],
        ['وزن الجناح (Wing Weight)', 'يزداد', 'عزم انحناء الجذر (Root Bending Moment) أكبر ويحتاج بنية أقوى'],
        ['الاستجابة للانحراف (Yaw Response)', 'تتغيّر', 'العزم الجانبي يعتمد على توزيع الرفع'],
        ['المساحة التخزينية (Hangar Space)', 'تزداد', 'باع أطول يحتاج حظيرة أوسع'],
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'ملاحظة على الحلّال (Solver)',
      html: '<p>تغيير الباع (Wingspan) مع تثبيت المساحة (Area) يجعل الحلّال يشتق وترين جديدين. هذا ليس تعديلاً تجميلياً: توزيع الرفع على الباع (Spanwise Lift Distribution) يتغيّر فعلياً، لأن الشبيكة الدوامية (VLM) تعيد بناء لوحاتها (Panels) على الهندسة الجديدة.</p>',
    },
    {
      type: 'dialogue',
      scene: 'ورشة التصميم — لوحة بيضاء عليها ثلاثة أجنحة',
      lines: [
        { who: 'م/ نيللي كريم', role: 'مهندسة الديناميكا الهوائية (Aerodynamics Engineer)', text: 'هذا الجناح الطويل يعطينا نسبة رفع لكبح (L/D) أفضل بـ 1.8. لماذا لا نختاره مباشرة؟', tone: 'aero' },
        { who: 'م/ حسن حسني', role: 'رئيس المهندسين (Chief Engineer)', text: 'لأنك لم تحسب وزن العارضة الرئيسية (Wing Spar) بعد. الباع الطويل يضاعف عزم الانحناء (Bending Moment) عند الجذر، والبنية تدفع الثمن بالكيلوغرامات. والسؤال ليس أي جناح يطير أفضل، بل أي جناح يطير أفضل ضمن الوزن المتاح.', tone: 'chief' },
        { who: 'م/ هاني رمزي', role: 'مهندس مبتدئ (Junior Engineer)', text: 'إذن الاستطالة الكبيرة (High Aspect Ratio) ليست دائماً أفضل.', tone: 'junior' },
        { who: 'م/ حسن حسني', role: 'رئيس المهندسين (Chief Engineer)', text: 'لا شيء في التصميم «دائماً أفضل». كل رقم له نقطة يصبح بعدها عبئاً.', tone: 'chief' },
      ],
    },
    {
      type: 'lab',
      title: 'ابنِ جناحين مختلفين بنفس المساحة',
      intro: 'ثبّت المساحة (Area) عند 16 m². اجعل الباع (Wingspan) 9 m أولاً، ثم 14 m. سجّل AR وC_Di وL/D في كل حالة قبل أن تغيّر المساحة.',
      params: [
        { key: 'span_m', label: 'الباع (Wingspan)', symbol: 'b', unit: 'm', min: 7, max: 16, step: 0.1, decimals: 1 },
        { key: 'area_m2', label: 'المساحة (Area)', symbol: 'S', unit: 'm²', min: 10, max: 26, step: 0.1, decimals: 1 },
        { key: 'taper_ratio', label: 'نسبة التضييق (Taper Ratio)', symbol: 'λ', unit: '—', min: 0.25, max: 1, step: 0.01, decimals: 2 },
      ],
      note: 'إذا زدت المساحة والباع معاً بنفس النسبة، تبقى الاستطالة (Aspect Ratio) ثابتة تقريباً، لكن الرفع عند نفس CL يزداد. افصل بين المتغيرين.',
    },
    {
      type: 'results',
      title: 'أرقام الجناح (Wing Metrics)',
      metrics: [
        { label: 'الباع (Wingspan)', symbol: 'b', unit: 'm', digits: 2, accent: 'accent', value: (c) => c.config.span_m },
        { label: 'المساحة (Area)', symbol: 'S', unit: 'm²', digits: 2, accent: 'lift', value: (c) => c.config.area_m2 },
        { label: 'الاستطالة (Aspect Ratio)', symbol: 'AR', digits: 3, accent: 'accent', value: (c) => c.derived.aspectRatio },
        { label: 'الوتر المتوسط (MAC)', symbol: 'MAC', unit: 'm', digits: 3, value: (c) => c.output.wing.mac },
        { label: 'الكبح المستحث (Induced Drag)', symbol: 'C_Di', digits: 5, accent: 'drag', value: (c) => c.output.cdi },
        { label: 'الكبح الطفيلي (Parasite Drag)', symbol: 'C_D0', digits: 5, accent: 'drag', value: (c) => c.output.cd0 },
        { label: 'نسبة الرفع للكبح (L/D)', digits: 2, accent: 'thrust', value: (c) => c.output.ld_ratio },
        { label: 'الرفع (Lift)', symbol: 'L', unit: 'N', digits: 0, accent: 'lift', value: (c) => c.output.lift_n },
      ],
    },
    {
      type: 'quiz',
      question: 'جناحان لهما نفس المساحة (Area): الأول بباع (Span) 8 m والثاني بباع 12 m. عند نفس معامل الرفع (Lift Coefficient)، أي العبارتين صحيحة؟',
      options: [
        'الأول له استطالة (Aspect Ratio) أعلى وكبح مستحث (Induced Drag) أقل.',
        'الثاني له استطالة (Aspect Ratio) أعلى وكبح مستحث (Induced Drag) أقل، لكن وزنه الهيكلي (Structural Weight) قد يكون أكبر.',
        'الثاني له كبح مستحث أكبر لأن الباع أطول.',
        'الكبح المستحث لا يعتمد على الباع إطلاقاً.',
      ],
      answer: 1,
      explain: 'AR = b²/S، فالباع الأطول يعطي استطالة (Aspect Ratio) أعلى. وبما أن C_Di = C_L²/(πeAR)، ينخفض الكبح المستحث (Induced Drag). لكن الباع الأطول يزيد عزم الانحناء ووزن البنية، وهذه مقايضة تصميمية.',
    },
    {
      type: 'summary',
      points: [
        'المساحة المرجعية (Reference Area) اتفاق اصطلاحي، ويجب توحيد تعريفها عند المقارنة بمراجع أخرى.',
        'الاستطالة (Aspect Ratio) AR = b²/S تربط الباع بالمساحة، وهي المتحكم الأساسي في الكبح المستحث (Induced Drag).',
        'الوتر المتوسط (Mean Aerodynamic Chord, MAC) هو وتر الجناح المكافئ، ويُستخدم في حسابات العزوم (Moments).',
        'زيادة الباع (Wingspan) تخفض الكبح المستحث لكنها ترفع الوزن والانحناء (Bending).',
        'الحلّال يحسب C_Di من الشبيكة الدوامية (VLM)، وليس من معادلة تقريبية ثابتة.',
      ],
    },
  ],
};
