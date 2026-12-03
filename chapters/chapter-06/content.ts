import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-06',
  number: 6,
  part: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  partLabel: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  kicker: 'الفصل السادس · تحليل أوزان الطائرة (Aircraft Weight Analysis)',
  title: 'تحليل أوزان الطائرة (Aircraft Weight Analysis)',
  subtitle:
    'الوزن (Weight) هو العدو الدائم لأداء الطائرة؛ فمن العلاقات التاريخية الأولية (Initial Weight Relations) وتحليل المهمة (Mission Analysis) والطائرات الكهربائية، إلى المعادلات الإحصائية (Statistical Methods) والمباشرة (Direct Weight Methods) مع نسبة الاستطالة (Aspect Ratio)، ثم خصائص القصور الذاتي (Inertia Properties) ومغلف مركز الثقل (Center-of-Gravity Envelope).',
  readingMinutes: 45,
  objectives: [
    'التمييز بين تعريفات الأوزان القياسية: الوزن الفارغ (Empty Weight) والوزن الإجمالي التصميمي (Design Gross Weight) والحمولة المفيدة (Useful Load) والحمولة النافعة (Payload) ووزن الوقود الاحتياطي (Reserve Fuel Weight).',
    'تطبيق طرق تحليل الوزن الأولي (Initial Weight Analysis) الثلاث: النسب التاريخية (Historical Relations) ومنحنيات الوزن الفارغ (Empty Weight Fractions) وتحليل المهمة (Mission Analysis)، إضافةً إلى صياغة الطائرات الكهربائية (Electric Aircraft).',
    'استخدام المعادلات الإحصائية (Statistical Weight Estimation) لطائرات الطيران العام (General Aviation) ومقارنة معادلات Cessna وRaymer وTorenbeek وUSAF للمكونات الستة عشر والمحركات.',
    'تنفيذ التقدير المباشر لوزن الجناح (Direct Wing Weight Estimation) وتحليل تغيّر الوزن مع نسبة الاستطالة (Aspect Ratio Variation) عبر طريقة الكسور (Method of Fractions).',
    'حساب مركز الثقل (Center of Gravity) كنسبة من الوتر الهندسي المتوسط (%MGC)، ووزن الطائرة على الموازين (Aircraft Weighing)، ومصفوفة عزوم القصور الذاتي (Inertia Matrix) والمحاور الرئيسية (Principal Axes).',
    'بناء مغلف مركز الثقل (CG Envelope) وتحليل سحابة التحميل (Loading Cloud) وانتقال مركز الثقل أثناء الطيران (In-Flight CG Movement) وموازنة الأوزان (Weight Budgeting) والتسامحات (Weight Tolerancing).',
  ],
  preset: {
    span_m: 11.0,
    area_m2: 16.17,
    taper_ratio: 0.687,
    sweep_qc_deg: 0.0,
    dihedral_deg: 1.73,
    thickness_ratio: 0.12,
    fuselage_length_m: 8.28,
    fuselage_diameter_m: 1.15,
    h_area_m2: 3.35,
    h_arm_m: 4.45,
    v_area_m2: 1.73,
    max_power_sl_w: 134226.0,
    prop_efficiency: 0.8,
    bsfc_kg_per_ws: 7.604e-8,
    payload_mass_kg: 270.0,
    fuel_mass_kg: 144.2,
    reserve_fuel_kg: 22.0,
    ult_load_factor: 5.7,
    x_cg_m: 2.65,
    altitude_m: 2438.4,
    airspeed_ms: 63.0,
    alpha_deg: 2.2,
  },
  scene: {
    overlays: {
      forceVectors: true,
      axes: true,
      liftRibbon: false,
      cgNp: true,
      vlmPanels: false,
    },
    focus: 'none',
    cameraPreset: 'side',
  },
  blocks: [
    {
      type: 'dialogue',
      scene: 'غرفة الأوزان والتوازن في مكتب التصميم — لوحة الأوزان مليئة بالعلامات الحمراء',
      lines: [
        {
          who: 'م/ هاني رمزي',
          role: 'مهندس مشروع · سنة أولى في المكتب',
          tone: 'junior',
          text: 'يا هندسة، أخذت نسبة الوزن الفارغ والوقود من طائرة تدريب بمقعدين لكي نحسب وزن طائرتنا الجديدة ذات الأربعة مقاعد. الرقم طلع أكبر من المتوقع بكثير... فوق 6,000 رطل!',
        },
        {
          who: 'م/ حسن حسني',
          role: 'كبير مهندسي التصميم',
          tone: 'chief',
          text: 'هذا فخ معامل النمو (Growth Factor)! عندما تضاعف الحمولة مع تثبيت كسور الوزن الفارغ والوقود من فئة أصغر، تتضخم الطائرة كلها مثل كرة الثلج. في هذا الفصل ستتعلم لماذا يُعد تحليل الأوزان (Weight Analysis) شريان الحياة لأي مشروع طيران.',
        },
        {
          who: 'م/ نيللي كريم',
          role: 'مهندسة ديناميكا هوائية',
          tone: 'aero',
          text: 'وليس الوزن الكلي فقط؛ كل كيلوجرام نضعه في الجناح أو الذيل يحرك مركز الثقل (Center of Gravity) ويغيّر الهامش الاستاتيكي (Static Margin) وعزوم القصور الذاتي (Moments of Inertia).',
        },
        {
          who: 'طلعت زكريا',
          role: 'مسؤول البوفيه · شاهد عيان على كل تجربة',
          tone: 'cafe',
          text: 'يعني القاعدة الذهبية: تقليل 1% من ألف رطل أفضل من تقليل 50% من رطل واحد، بس الشاي عندي وزنه ثابت على أي حال!',
        },
      ],
    },
    {
      type: 'heading',
      text: '6.1 مقدمة في تحليل أوزان الطائرة (Introduction to Aircraft Weight Analysis)',
      sub: 'لماذا تفشل البرامج الهندسية بسبب الوزن الزائد؟ وكيف نصمم خريطة التقدير من البداية حتى الفحص التفصيلي.',
    },
    {
      type: 'prose',
      html: '<p>إن تحديد وزن الطائرة وخصائص قصورها الذاتي (Inertia Properties) — أي مركز الثقل (Center of Gravity — CG) وعزوم القصور الذاتي الكتلية (Mass Moments of Inertia) ونواتج القصور الذاتي (Products of Inertia) — يُعد من أكثر المهام حساسية في تصميم الطائرات (Aircraft Design). قد تبدو المسألة للوهلة الأولى مجرد جمع أوزان أجزاء الطائرة وحساب موقع اتزانها، لكنها في الواقع تتطلب انضباطاً صارماً لأن الوزن الزائد (Overweight) يلتهم الأداء (Performance) والمدى (Range) والحمولة النافعة (Payload) ومعاملات الأمان. أمثلة تاريخية حديثة تؤكد ذلك: فقد واجهت مقاتلة F-35 Lightning II زيادة وزن استدعت برنامج إعادة تصميم شامل، كما شهدت طائرات Airbus A380 وBoeing 787 مشكلات زيادة وزن خلال التطوير، وأُلغي مشروع Boeing Sonic Cruiser جزئياً لنفس السبب.</p><p>تنقسم مرحلة تحليل الأوزان في مسار التصميم إلى مستويين متتابعين: <b>التحليل الأولي للأوزان (Initial Weight Analysis)</b> في مرحلة التصميم التصوري (Conceptual Design)، و<b>التحليل الثانوي أو التفصيلي للأوزان (Secondary / Detailed Weight Analysis)</b> في مرحلتي التصميم الأولي والتفصيلي (Preliminary & Detail Design). وتنصح الجمعية الدولية لمهندسي الوزن المتحالفين (Society of Allied Weight Engineers — SAWE) بتوخي الحذر الشديد عند جمع البيانات التاريخية؛ إذ يقع غير المختصين غالباً في أخطاء مثل خلط وزن الطائرة الفارغ المجهّز (Equipped Empty Weight) مع الوزن الفارغ التشغيلي (Operating Empty Weight) أو الخلط بين وحدات الكتلة والقوة.</p>',
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'تنبيه الوحدات القياسية (Units Convention: N, kg, lbf)',
      html: '<p>تاريخياً، كُتبت معظم معادلات الأوزان الإحصائية في الولايات المتحدة بوحدة الرطل-قوة (Pound-force — lb<sub>f</sub>) بوصفها وحدة وزن، مع استخدام (slug) للكتلة. أما في النظام الدولي (SI) المستخدم في حلّالنا التفاعلي هنا، فالكيلوجرام (kg) هو وحدة كتلة بينما النيوتن (N = kg·m/s²) هو وحدة الوزن/القوة. عند استخدام المعادلات الإحصائية الأمريكية المذكورة في هذا الفصل، تطبَّق مدخلاتها بالوحدات الإمبراطورية (ft, lb<sub>f</sub>, knots, bhp) ثم تُحوَّل النتائج بدقة إلى وحدات النظام الدولي (1 lb<sub>f</sub> ≈ 0.45359 kg × g<sub>0</sub>).</p>',
    },
    {
      type: 'heading',
      text: '6.1.2 التعريفات القياسية للأوزان (Standard Weight Definitions)',
      sub: 'أحد عشر مصطلحاً قياسياً تضبط لغة مهندسي الأوزان والتوازن (Weight & Balance Engineers).',
    },
    {
      type: 'table',
      caption: 'الجدول التمهيدي: التعريفات القياسية الأحد عشر للأوزان في هندسة الطيران (القسم 6.1.2)',
      headers: ['المصطلح الهندسي (Arabic / English)', 'الرمز', 'التعريف الهندسي الدقيق والمحتويات'],
      rows: [
        [
          'الوزن الفارغ (Empty Weight)',
          'W_e',
          'وزن هيكل الطائرة والمحركات والأنظمة الدائمة دون وقود قابل للاستهلاك أو حمولة نافعة. يتفرع إلى: وزن المصنع الفارغ (Manufacturer’s Empty Weight — MEW)، ووزن التسليم الفارغ (Delivery Empty Weight — DEW)، والوزن الفارغ التشغيلي (Operating Empty Weight — OEW) الذي يشمل الطاقم وأدلة التشغيل والسوائل غير القابلة للتصريف.',
        ],
        [
          'الوزن الإجمالي التصميمي (Design Gross Weight)',
          'W_0',
          'الوزن الكلي التصميمي للطائرة متضمناً الهيكل والمحرك والوقود والطاقم والحمولة النافعة. يُشار إليه أحياناً بوزن الإقلاع الأقصى (Maximum Takeoff Weight — MTOW) أو الوزن الإجمالي الأقصى (MGW).',
        ],
        [
          'الحمولة المفيدة (Useful Load)',
          'W_u',
          'الفرق بين الوزن الإجمالي التصميمي والوزن الفارغ (W_u = W_0 − W_e)، ويشمل الطاقم والركاب والأمتعة والوقود غير المحتجز.',
        ],
        [
          'الحمولة النافعة (Payload)',
          'W_p',
          'الكتلة أو الوزن المولد للدخل أو الغرض من المهمة (ركاب، أمتعة، بضائع، أو معدات مهمة/أسلحة) دون احتساب الطاقم التشغيلي والوقود.',
        ],
        [
          'وزن الطاقم (Crew Weight)',
          'W_c',
          'وزن الطيارين ومضيفي الطيران وأمتعتهم الضرورية؛ في الطيران العام يُعتمد غالباً 170–200 رطل (77–91 كجم) لكل فرد.',
        ],
        [
          'وزن الوقود (Fuel Weight)',
          'W_f',
          'وزن الوقود القابل للاستهلاك في المهمة مضافاً إليه الوقود الاحتياطي (Reserve Fuel)، ولا يشمل الوقود المحتجز في الخطوط (Trapped/Unusable Fuel).',
        ],
        [
          'الوقود الاحتياطي (Reserve Fuel Weight)',
          'W_f,res',
          'وقود أمان إلزامي تشريعياً: وفق 14 CFR §91.151 للرحلات المرئية (VFR) 30 دقيقة نهاراً و45 دقيقة ليلاً؛ ووفق 14 CFR §91.167 للرحلات الآلية (IFR) الوصول للمطار البديل ثم 45 دقيقة؛ بالإضافة لقواعد NBAA لرحلات الأعمال.',
        ],
        [
          'وزن الساحة (Ramp Weight)',
          'W_R',
          'الوزن الإجمالي الفعلي عند بدء تشغيل المحركات على ساحة المطار (أعلى قليلاً من W_0 بمقدار وقود الدرج والسير Taxi Fuel).',
        ],
        [
          'وزن الهبوط الأقصى (Max Landing Weight)',
          'W_LDG',
          'أقصى وزن مسموح به هيكلياً عند ملامسة المدرج؛ غالباً أقل من W_0 في الطائرات الكبيرة نظراً لاستهلاك الوقود أثناء الرحلة.',
        ],
        [
          'أقصى وزن دون وقود (Max Zero Fuel Weight)',
          'W_MZF',
          'أقصى وزن مسموح به للطائرة بدون وقود قابل للاستهلاك في الأجنحة (يحدّ من إجهادات الانحناء عند جذر الجناح).',
        ],
        [
          'الاستهلاك النوعي للوقود (Specific Fuel Consumption)',
          'SFC / TSFC',
          'معدل استهلاك كتلة أو وزن الوقود لكل وحدة دفع (TSFC للنفاث بوحدة 1/hr) أو لكل وحدة قدرة عمود (BSFC للمروحية بوحدة lb_f/(hp·hr) أو kg/(W·s)).',
        ],
      ],
    },
    {
      type: 'heading',
      text: '6.1.3 العلاقات الأساسية للأوزان (Fundamental Weight Relations)',
      sub: 'المعادلات (6-1) إلى (6-5) ومعامل النمو (Growth Factor) التي تربط هيكل الطائرة بحمولتها ومداها.',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-weight-relations',
        title: 'العلاقات الأساسية للأوزان ومعامل النمو (Eqs. 6-1 to 6-5 & 6-9)',
        tex: String.raw`W_0 = W_e + W_u = W_e + W_c + W_f + W_p \qquad\Longrightarrow\qquad W_0 = \frac{W_c + W_p}{1 - (W_e/W_0) - (W_f/W_0)} = k\,(W_c + W_p)`,
        vars: [
          { sym: 'W_0', name: 'الوزن الإجمالي التصميمي (Design Gross Weight)', unit: 'kg / N' },
          { sym: 'W_e', name: 'الوزن الفارغ (Empty Weight)', unit: 'kg / N' },
          { sym: 'W_u', name: 'الحمولة المفيدة (Useful Load)', unit: 'kg / N' },
          { sym: 'W_c + W_p', name: 'وزن الطاقم والحمولة النافعة (Crew + Payload)', unit: 'kg / N' },
          { sym: 'W_f', name: 'وزن الوقود الكلي (Fuel Weight)', unit: 'kg / N' },
          { sym: 'k', name: 'معامل النمو (Weight Growth Factor)', unit: '—' },
        ],
        note: 'مثال (6-1): طائرة Cessna 150 وزنها الإجمالي 1600 رطل، والفارغ 1100 رطل، والوقود 210 رطل؛ فتكون الحمولة المفيدة W_u = 500 رطل، وكسر الوزن الفارغ W_e/W_0 = 0.6875، وكسر الوقود W_f/W_0 = 0.13125، ومعامل النمو k = 5.517. لاحظ القراءة الحية أدناه من حلّال الطائرة الحالية.',
        live: (ctx) => {
          const mTot = Math.max(ctx.output.weights.m_tot_kg, 1e-6);
          const mEmpty = ctx.output.weights.m_empty_kg;
          const mFuel = ctx.config.fuel_mass_kg;
          const mPayload = ctx.config.payload_mass_kg;
          const mUseful = mFuel + mPayload;
          const weFrac = mEmpty / mTot;
          const wfFrac = mFuel / mTot;
          const denom = Math.max(1 - weFrac - wfFrac, 1e-4);
          const growthK = 1 / denom;
          return {
            substitution: String.raw`m_0 = ${fmt(mEmpty, 1)} + ${fmt(mFuel, 1)} + ${fmt(mPayload, 1)} = ${fmt(mTot, 1)}\text{ kg},\quad k = \frac{1}{1 - ${fmt(weFrac, 3)} - ${fmt(wfFrac, 3)}} = ${fmt(growthK, 2)}`,
            rows: [
              { label: 'الكتلة الإجمالية (Total Mass)', sym: 'm_0', value: fmt(mTot, 1), unit: 'kg', accent: 'weight' },
              { label: 'الكتلة الفارغة (Empty Mass)', sym: 'm_e', value: fmt(mEmpty, 1), unit: 'kg', accent: 'accent' },
              { label: 'الحمولة المفيدة (Useful Load)', sym: 'm_u', value: fmt(mUseful, 1), unit: 'kg', accent: 'thrust' },
              { label: 'كسر الوزن الفارغ (Empty Fraction)', sym: 'W_e/W_0', value: fmt(weFrac, 4), unit: '—' },
              { label: 'كسر الوقود (Fuel Fraction)', sym: 'W_f/W_0', value: fmt(wfFrac, 4), unit: '—' },
              { label: 'معامل النمو (Growth Factor)', sym: 'k', value: fmt(growthK, 2), unit: '—', accent: growthK > 6 ? 'danger' : 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر العلاقات الأساسية للأوزان وتأثير كرة الثلج (Weight Snowball Lab)',
      intro:
        'عدّل الحمولة النافعة والوقود ومعامل الحمل الأقصى (Ultimate Load Factor) لتشاهد كيف يعيد الحلّال بناء الكتلة الفارغة عبر حلقة الثلج الهيكلي (Snowball Loop) ويحسب معامل النمو (k) والمدى وسرعة الانهيار.',
      params: [
        {
          key: 'payload_mass_kg',
          label: 'الحمولة النافعة والطاقم (Payload & Crew Mass)',
          symbol: 'm_p+m_c',
          unit: 'kg',
          min: 0,
          max: 800,
          step: 10,
          decimals: 0,
          hint: 'تزيد كتلة m_0 مباشرة وتستدعي تقوية هيكل الجناح تبعياً.',
        },
        {
          key: 'fuel_mass_kg',
          label: 'كتلة الوقود القابل للاستهلاك (Fuel Mass)',
          symbol: 'm_f',
          unit: 'kg',
          min: 20,
          max: 500,
          step: 5,
          decimals: 1,
          hint: 'زيادة الوقود تطيل المدى ولكنها ترفع k وتزيد سرعة الانهيار.',
        },
        {
          key: 'reserve_fuel_kg',
          label: 'كتلة الوقود الاحتياطي (Reserve Fuel)',
          symbol: 'm_{f,res}',
          unit: 'kg',
          min: 0,
          max: 120,
          step: 2,
          decimals: 1,
          hint: 'الوقود الاحتياطي المخصص وفق 14 CFR §91.151 أو §91.167.',
        },
        {
          key: 'ult_load_factor',
          label: 'معامل الحمل الأقصى (Ultimate Load Factor)',
          symbol: 'n_{ult}',
          unit: 'g',
          min: 2.5,
          max: 9.0,
          step: 0.1,
          decimals: 1,
          hint: 'الفئة العادية 3.8×1.5=5.7g، والفئة البهلوانية 6.0×1.5=9.0g.',
        },
      ],
      note: 'ترتفع كتلة الجناح في الحلّال مع n_ult و m_0 أس 0.49، مما يجسد التزاوج الهيكلي بين الوزن والحمولة.',
    },
    {
      type: 'results',
      title: 'تفصيل أوزان الطائرة الحالية من الحلّال (Live Weight Breakdown)',
      metrics: [
        { label: 'الوزن الإجمالي (Total Weight)', symbol: 'W_0', unit: 'N', digits: 0, accent: 'weight', value: (c) => c.output.weights.weight_n },
        { label: 'كتلة الجناح (Wing Mass)', symbol: 'm_wing', unit: 'kg', digits: 1, accent: 'accent', value: (c) => c.output.weights.m_wing_kg },
        { label: 'كتلة الجسم (Fuselage Mass)', symbol: 'm_fus', unit: 'kg', digits: 1, value: (c) => c.output.weights.m_fuselage_kg },
        { label: 'كتلة الذيل (Tail Mass)', symbol: 'm_tail', unit: 'kg', digits: 1, value: (c) => c.output.weights.m_tail_kg },
        { label: 'كتلة الدفع (Propulsion Mass)', symbol: 'm_prop', unit: 'kg', digits: 1, accent: 'thrust', value: (c) => c.output.weights.m_prop_kg },
        { label: 'سرعة الانهيار (Stall Speed)', symbol: 'V_stall', unit: 'm/s', digits: 2, accent: 'danger', value: (c) => c.output.v_stall_ms },
      ],
    },
    {
      type: 'heading',
      text: '6.2 طرق تحليل الوزن الأولي (Initial Weight Analysis Methods)',
      sub: 'ثلاث طرق منهجية لحساب W_0 و W_e، بالإضافة إلى التحجيم الأولي للطائرات الكهربائية (Electric Aircraft).',
    },
    {
      type: 'prose',
      html: '<p>في بداية التصميم التصوري لا يملك المهندس رسومات تفصيلية للهيكل، لذا يستخدم إحدى ثلاث طرق أساسية حسب المعطيات المتاحة: <b>الطريقة الأولى (Method 1)</b> عندما يكون الوزن الإجمالي مجهولاً وتُستخدم فيها الكسور التاريخية من طائرات مثيلة؛ <b>الطريقة الثانية (Method 2)</b> عندما يكون الوزن الإجمالي W_0 معلوماً مسبقاً (أو مفروضاً تشريعياً مثل حد 1320 رطل لفئة الطائرات الرياضية الخفيفة LSA) فنستنتج الوزن الفارغ W_e؛ و<b>الطريقة الثالثة (Method 3)</b> وهي الأكثر دقة في الطائرات بعيدة المدى، حيث نربط استهلاك الوقود بكل مرحلة من مراحل المهمة (Mission Segments) ونحل معادلة تكرارية لإيجاد W_0.</p>',
    },
    {
      type: 'table',
      caption: 'الجدول (6-1): ملخص إحصائي لعينة 17 طائرة رياضية خفيفة (Light Sport Aircraft — LSA) كقاعدة بيانات للطريقة الأولى',
      headers: ['المقياس الإحصائي (Statistic)', 'الوزن الفارغ W_e (lb_f)', 'الوزن الإجمالي W_0 (lb_f)', 'الحمولة المفيدة W_u (lb_f)', 'الوقود W_f (lb_f)', 'كسر الفارغ W_e/W_0', 'كسر الوقود W_f/W_0'],
      rows: [
        ['المتوسط الحسابي (Average)', '707', '1320', '613', '123', '0.535', '0.093'],
        ['الوسيط (Median)', '694', '1320', '626', '120', '0.526', '0.091'],
        ['الانحراف المعياري (Std Dev)', '79', '1', '79', '37', '0.060', '0.028'],
        ['الأدنى / الأعلى (Min / Max)', '572 / 880', '1318 / 1320', '440 / 748', '78 / 204', '0.433 / 0.667', '0.059 / 0.155'],
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'مثال (6-2) وفخ معامل النمو + ملاحظات قاعدة البيانات (Notes 1 & 2)',
      html: '<p><b>تحذير قاعدة البيانات (Database Purity):</b> لا تخلط أبداً فئات غير متجانسة (مثلاً طائرة مكبسية ثنائية المحرك مع King Air توربينية أو طائرة رياضية خفيفة مع طائرة زراعية). كما تنص <b>الملاحظة 1</b> على أن إضافة 1 رطل لتركيب معدات في مرحلة التصور ترفع W_0 بحوالي <b>k ≈ 5 أرطال</b>، بينما تنص <b>الملاحظة 2</b> على أن معظم الطائرات ذات الـ4 إلى 6 مقاعد لا تستطيع الطيران بالمدى الكامل للوقود عند امتلاء جميع المقاعد (Full-Fuel vs Full-Seats Tradeoff).<br/><b>فخ مثال (6-2):</b> إذا حاولنا تصميم طائرة تدريب ذات 4 مقاعد (W_c+W_p = 4×200 + 100 = 900 lb_f) باستخدام نسب طائرة بمقعدين (Cessna 150: W_e/W_0=0.6875, W_f/W_0=0.13125, k=5.517)، نحصل على W_0 = 4966 lb_f؛ وبحمل حقيبة 100 رطل لكل راكب (W_c+W_p = 1100 lb_f) يقفز إلى <b>6069 lb_f</b> — وهو رقم مبالغ فيه جداً لضعف ملاءمة النسب لفئة الـ4 مقاعد!</p>',
    },
    {
      type: 'heading',
      text: 'الوزن الإجمالي الأولي للطائرات الكهربائية (Initial Gross Weight for Electric Aircraft)',
      sub: 'تحليل Hepperle (المعادلات 6-10 إلى 6-15): لا يتغير وزن البطارية أثناء الطيران مثل الوقود الأحفوري!',
    },
    {
      type: 'prose',
      html: '<p>على عكس الطائرات التقليدية التي ينخفض وزنها أثناء الطيران باستهلاك الوقود، تحتفظ الطائرة الكهربائية بكتلة بطاريتها ثابتة من الإقلاع حتى الهبوط (m<sub>batt</sub> = const). لذلك يُشتق مدى الطائرة الكهربائية بالاستناد إلى كثافة الطاقة النوعية للبطارية E<sup>*</sup> (بوحدة Wh/kg) والكفاءة الكلية لمنظومة الدفع (Total Propulsion Efficiency &eta;<sub>tot</sub> = &eta;<sub>batt</sub>&eta;<sub>cont</sub>&eta;<sub>motor</sub>&eta;<sub>prop</sub>) ونسبة الرفع إلى الكبح أثناء الطيران المستوي (Cruise L/D = LD<sub>C</sub>). وتُظهر المعادلة (6-15) وجود حد أدنى حرج لنسبة الرفع إلى الكبح LD<sub>C,min</sub> يفرضه المدى المطلوب وكثافة طاقة البطاريات الحالية.</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-electric-weight',
        title: 'تحجيم الطائرة الكهربائية ومدى الطيران (Hepperle Electric Equations 6-10 to 6-15)',
        tex: String.raw`m_0 = \frac{m_c + m_p}{1 - \left(\dfrac{m_e}{m_0}\right) - \dfrac{g\,R}{3.6\,E^*\,\eta_{\text{tot}}\,LD_C}} \qquad\text{حيث}\qquad LD_{C,\min} > \frac{g\,R}{3.6\,E^*\,\eta_{\text{tot}}\,[1 - (m_e/m_0)]}`,
        vars: [
          { sym: 'm_0', name: 'الكتلة الإجمالية للطائرة الكهربائية (Electric Gross Mass)', unit: 'kg' },
          { sym: 'E^*', name: 'كثافة طاقة البطارية (Battery Specific Energy)', unit: 'Wh/kg' },
          { sym: '\\eta_{\\text{tot}}', name: 'الكفاءة الكلية للدفع (Total Efficiency)', unit: '—' },
          { sym: 'LD_C', name: 'نسبة الرفع إلى الكبح بالطيران (Cruise L/D)', unit: '—' },
          { sym: 'R', name: 'المدى المطلوب (Required Range)', unit: 'm' },
        ],
        note: 'مثال (6-3): لطائرة ركاب كهربائية من 10 مقاعد (m_c+m_p = 1000 kg) لمدى 500 km مع E* = 220 Wh/kg و η_tot = 0.72 و m_e/m_0 = 0.45، يلزم LD_C > 21.62. عند اختيار LD_C = 30 تكون الكتلة الإجمالية m_0 = 6444 kg. القراءة الحية تختبر الطائرة الحالية عند مدى 500 km بنفس تكنولوجيا البطاريات.',
        live: (ctx) => {
          const g = 9.80665;
          const R_m = 500000;
          const E_star = 220;
          const eta_tot = Math.max(0.5, 0.9 * ctx.config.prop_efficiency);
          const me_m0 = Math.min(0.75, Math.max(0.35, ctx.output.weights.m_empty_kg / Math.max(ctx.output.weights.m_tot_kg, 1)));
          const ldActual = Math.max(ctx.output.ld_ratio, 0.5);
          const ldMin = (g * R_m) / (3.6 * E_star * eta_tot * Math.max(1 - me_m0, 0.05));
          const battFrac = (g * R_m) / (3.6 * E_star * eta_tot * ldActual);
          const denom = 1 - me_m0 - battFrac;
          const feasible = denom > 0.02;
          const m0Elec = feasible ? ctx.config.payload_mass_kg / denom : Infinity;
          return {
            substitution: feasible
              ? String.raw`LD_{C,\min} = ${fmt(ldMin, 2)},\quad \frac{m_{\text{batt}}}{m_0} = ${fmt(battFrac, 3)},\quad m_{0,\text{elec}} = \frac{${fmt(ctx.config.payload_mass_kg, 0)}}{1 - ${fmt(me_m0, 3)} - ${fmt(battFrac, 3)}} = ${fmtInt(m0Elec)}\text{ kg}`
              : String.raw`LD_{C,\min} = ${fmt(ldMin, 2)} \quad\text{ولكن}\quad (L/D)_{\text{actual}} = ${fmt(ldActual, 2)} \;\Longrightarrow\; \text{المدى 500 km غير ممكن كهربائياً بهذه الديناميكا}`,
            rows: [
              { label: 'نسبة الرفع/الكبح الحالية (Current L/D)', sym: 'L/D', value: fmt(ldActual, 2), unit: '—', accent: ldActual > ldMin ? 'lift' : 'danger' },
              { label: 'الحد الأدنى لـ L/D لمدى 500 km', sym: 'LD_{C,\\min}', value: fmt(ldMin, 2), unit: '—', accent: 'warn' },
              { label: 'كسر كتلة البطارية المطلوب (Battery Fraction)', sym: 'm_{\\text{batt}}/m_0', value: fmt(battFrac, 3), unit: '—' },
              { label: 'الكتلة الإجمالية الكهربائية المقدرة', sym: 'm_{0,\\text{elec}}', value: feasible ? fmtInt(m0Elec) : 'غير ممكن (Infeasible)', unit: feasible ? 'kg' : '', accent: feasible ? 'thrust' : 'danger' },
            ],
          };
        },
      },
    },
    {
      type: 'heading',
      text: 'الطريقة الثانية: كسور الوزن الفارغ التاريخية (Method 2: Historical Empty Weight Fractions)',
      sub: 'المعادلات (6-16) إلى (6-24) لتسع فئات طيران عندما يكون الوزن الإجمالي W_0 معلوماً، مضافاً إليها الطريقة الثالثة لتحليل المهمة.',
    },
    {
      type: 'table',
      caption: 'ملخص المعادلات (6-16) إلى (6-24): كسور الوزن الفارغ التاريخية W_e/W_0 لتسع فئات من الطائرات',
      headers: ['فئة الطائرة (Aircraft Class)', 'المعادلة بوحدة الرطل (W_0 in lb_f)', 'المعادلة بالكيلوجرام (m_0 in kg)', 'المعادلة'],
      rows: [
        ['طائرات شراعية (Sailplanes)', 'W_e/W_0 = 0.728 − 1.63×10⁻⁴ W_0', 'm_e/m_0 = 0.728 − 3.59×10⁻⁴ m_0', '(6-16)'],
        ['شراعية بمحرك (Powered Sailplanes)', 'W_e/W_0 = 0.875 − 1.71×10⁻⁴ W_0', 'm_e/m_0 = 0.875 − 3.77×10⁻⁴ m_0', '(6-17)'],
        ['رياضية خفيفة برية (LSA Landplane)', 'W_e/W_0 = 0.5666 + 40/W_0', 'm_e/m_0 = 0.5666 + 18/m_0', '(6-18)'],
        ['رياضية خفيفة برمائية (LSA Amphib)', 'W_e/W_0 = 0.6594 + 34/W_0', 'm_e/m_0 = 0.6594 + 15.4/m_0', '(6-19)'],
        ['طيران عام أحادية المحرك (GA Single Engine)', 'W_e/W_0 = 0.8841 − 0.0333 ln(W_0)', 'm_e/m_0 = 0.8578 − 0.0333 ln(m_0)', '(6-20)'],
        ['طيران عام ثنائية مكبسية (GA Twin Piston)', 'W_e/W_0 = 1.0774 − 0.0493 ln(W_0)', 'm_e/m_0 = 1.0384 − 0.0493 ln(m_0)', '(6-21)'],
        ['ثنائية توربوبروب (GA Twin Turboprop)', 'W_e/W_0 = 1.1586 − 0.0604 ln(W_0)', 'm_e/m_0 = 1.1109 − 0.0604 ln(m_0)', '(6-22)'],
        ['طائرات زراعية (Agricultural Aircraft)', 'W_e/W_0 = 0.9036 − 0.0510 ln(W_0)', 'm_e/m_0 = 0.8633 − 0.0510 ln(m_0)', '(6-23)'],
        ['طائرات رجال أعمال نفاثة (Business Jets)', 'W_e/W_0 = 1.0285 − 0.0442 ln(W_0)', 'm_e/m_0 = 0.9936 − 0.0442 ln(m_0)', '(6-24)'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-hist-empty-fraction',
        title: 'كسر الوزن الفارغ التاريخي (Eq. 6-20) وكسر وقود العبور لبريغيه (Breguet Eq. 6-37)',
        tex: String.raw`\left(\frac{W_e}{W_0}\right)_{\text{GA,hist}} = 0.8578 - 0.0333\ln(m_0) \qquad;\qquad \left(\frac{W_i}{W_{i-1}}\right)_{\text{cruise,prop}} = \exp\!\left(-\frac{R\cdot SFC_{hp}}{325.9\,\eta_p\,(L/D)}\right)`,
        vars: [
          { sym: 'm_0', name: 'الكتلة الإجمالية بالكيلوجرام (Gross Mass)', unit: 'kg' },
          { sym: 'R', name: 'مدى العبور بالميل البحري (Cruise Range)', unit: 'nm' },
          { sym: 'SFC_{hp}', name: 'الاستهلاك النوعي للقدرة (Brake SFC)', unit: 'lb_f/(hp·hr)' },
          { sym: '\\eta_p', name: 'كفاءة المروحة (Propeller Efficiency)', unit: '—' },
          { sym: 'L/D', name: 'نسبة الرفع إلى الكبح (Lift-to-Drag Ratio)', unit: '—' },
        ],
        note: 'تقارن المعادلة الحية كسر الوزن الفارغ التاريخي لفئة الطيران العام أحادية المحرك مع الناتج الهيكلي للحلّال، وتحسب كسر وزن العبور لمرحلة الطيران (W_i/W_{i-1}) عبر مدى الحلّال الراهن.',
        live: (ctx) => {
          const m0 = Math.max(ctx.output.weights.m_tot_kg, 10);
          const weHist = 0.8578 - 0.0333 * Math.log(m0);
          const weSolver = ctx.output.weights.m_empty_kg / m0;
          const R_nm = ctx.output.range_km / 1.852;
          // Convert bsfc [kg/(W·s)] to [lb_f/(hp·hr)]: 1 hp = 745.7 W, 1 hr = 3600 s, 1 kg = 2.20462 lb_f
          const sfc_hp = ctx.config.bsfc_kg_per_ws * 745.7 * 3600 * 2.20462;
          const ld = Math.max(ctx.output.ld_ratio, 1.0);
          const eta = Math.max(ctx.config.prop_efficiency, 0.3);
          const cruiseRatio = Math.exp(-(R_nm * sfc_hp) / (325.9 * eta * ld));
          return {
            substitution: String.raw`\left(\frac{W_e}{W_0}\right)_{\text{hist}} = 0.8578 - 0.0333\ln(${fmt(m0, 1)}) = ${fmt(weHist, 4)},\quad \frac{W_i}{W_{i-1}} = e^{-\frac{${fmt(R_nm, 0)}\times ${fmt(sfc_hp, 3)}}{325.9\times ${fmt(eta, 2)}\times ${fmt(ld, 2)}}} = ${fmt(cruiseRatio, 4)}`,
            rows: [
              { label: 'كسر الفارغ التاريخي (Historical W_e/W_0)', sym: '(W_e/W_0)_{\\text{hist}}', value: fmt(weHist, 4), unit: '—', accent: 'accent' },
              { label: 'كسر الفارغ بالحلّال (Solver W_e/W_0)', sym: '(W_e/W_0)_{\\text{sim}}', value: fmt(weSolver, 4), unit: '—', accent: 'weight' },
              { label: 'الاستهلاك النوعي المكافئ (SFC)', sym: 'SFC_{hp}', value: fmt(sfc_hp, 3), unit: 'lb/(hp·h)' },
              { label: 'كسر وزن مرحلة العبور (Cruise Ratio)', sym: 'W_i/W_{i-1}', value: fmt(cruiseRatio, 4), unit: '—', accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'heading',
      text: '6.2.3 الطريقة الثالثة: تحليل المهمة (Method 3: Mission Analysis)',
      sub: 'حل المعادلة التكرارية (6-28) عبر كسور الأوزان لكل مرحلة طيران من الإقلاع حتى الهبوط الاحتياطي.',
    },
    {
      type: 'prose',
      html: '<p>تُعد طريقة تحليل المهمة الأفضل عندما يغيب التشابه المباشر مع طائرات قائمة أو عندما تكون المهمة طويلة ومعقدة. نقسّم خط الرحلة إلى N مرحلة متسلسلة (Taxi, Take-off, Climb, Cruise, Loiter, Descent, Reserve, Landing) ونعبّر عن نسبة الوزن في كل مرحلة W<sub>i</sub>/W<sub>i-1</sub>. بضرب هذه الكسور نحصل على نسبة الوزن النهائي W<sub>N</sub>/W<sub>0</sub>، فيكون كسر الوقود الكلي W<sub>f</sub>/W<sub>0</sub> = 1.06(1 − W<sub>N</sub>/W<sub>0</sub>) بإضافة هامش 6% للوقود المحتجز غير القابل للاستخدام (Trapped Fuel). وعند دمج ذلك مع العلاقة اللوغاريتمية للوزن الفارغ W<sub>e</sub>/W<sub>0</sub> = A + B ln(W<sub>0</sub>) (المعادلة 6-27)، نحصل على المعادلة اللاخطية (6-28) التي تُحل بالتكرار (Newton-Raphson أو Fixed-Point) أو بالتعويض المباشر.<br/>كما تنبّه المعادلتان (6-30) و(6-31) إلى حقيقة مهمة: إذا أُعطيت نسبة الدفع للوزن r<sub>0</sub> = T<sub>0</sub>/W<sub>0</sub> أو تحميل القدرة p<sub>0</sub> = W<sub>0</sub>/P<sub>0</sub> عند الإقلاع، فإن النسبة الفعلية عند دخول المرحلة (i) تتضخم بنسبة r<sub>i</sub> = r<sub>0</sub>(W<sub>0</sub>/W<sub>i</sub>) و p<sub>i</sub> = p<sub>0</sub>(W<sub>i</sub>/W<sub>0</sub>) لأن الطائرة أصبحت أخف وزناً بعد حرق جزء من الوقود!</p>',
    },
    {
      type: 'table',
      caption: 'ملخص معادلات مراحل المهمة الثماني (Mission Segment Weight Fractions: Eqs. 6-32 to 6-42)',
      headers: ['مرحلة المهمة (Mission Segment)', 'طائرات نفاثة (Jets — Eq.)', 'طائرات بمراوح (Propellers — Eq.)'],
      rows: [
        ['الدرج والإقلاع (Warm-up, Taxi & T-O)', 'W_i/W_{i-1} = 0.970–0.985 (أو حساب TSFC لـ 15 د، 6-32/33)', 'W_i/W_{i-1} = 0.980–0.995 (أو حساب BSFC، 6-34)'],
        ['التسلق (Climb)', 'W_i/W_{i-1} = 1.0065 − 0.0325 M (تحت الصوتي)، 6-35', 'W_i/W_{i-1} ≈ 0.985 (أو تكامل معدل استهلاك التسلق)'],
        ['العبور / المدى (Cruise — Breguet Range)', 'exp(−R · TSFC / (V · L/D)) (V بالـ KTAS)، 6-36', 'exp(−R · SFC_hp / (325.9 · η_p · L/D))، 6-37'],
        ['الانتظار / المكوث (Loiter — Endurance)', 'exp(−E · TSFC / (L/D)) (E بالساعة)، 6-38', 'exp(−E · V · SFC_hp / (325.9 · η_p · L/D))، 6-39'],
        ['الهبوط التدريجي (Descent)', 'W_i/W_{i-1} ≈ 0.990–0.995 (أو 10 د دفع خامل)', 'W_i/W_{i-1} ≈ 0.990–0.995'],
        ['العبور الاحتياطي (Reserve Cruise 30–45 min)', 'نفس معادلة المدى (6-36) لمسافة/زمن المطار البديل، 6-40', 'نفس معادلة المدى (6-37) لاحتياطي VFR/IFR، 6-41'],
        ['الهبوط وإيقاف المحركات (Landing & Shutdown)', 'W_i/W_{i-1} = 0.992–0.995، 6-42', 'W_i/W_{i-1} = 0.995، 6-42'],
      ],
    },
    {
      type: 'callout',
      tone: 'success',
      title: 'مثال (6-4): تحليل مهمة طائرة رجال أعمال نفاثة لمدى 4000 nm (على غرار Dassault Falcon 900)',
      html: '<p>لطائرة رجال أعمال بـ8 ركاب (2000 lb<sub>f</sub>)، وطاقم من 3 (600 lb<sub>f</sub>)، ومسار مهمة من 10 مراحل (بما فيها بديل 200 nm واحتياطي 45 دقيقة وانتظار 30 دقيقة، بتدفق وقود M=0.80 عند 41,000 ft)، تعطي معادلات المهمة نسبة الوزن النهائي <b>W<sub>10</sub>/W<sub>0</sub> = 0.6066</b> (أي <b>W<sub>f</sub>/W<sub>0</sub> = 1.06(1−0.6066) = 0.4170</b>). بالتكرار مع معادلة الوزن الفارغ لفئة Business Jets (6-24) عند تخمين أولي W<sub>0</sub> = 45,000 lb<sub>f</sub> نجد W<sub>e</sub>/W<sub>0</sub> = 0.5549، وبحل المعادلة (6-28) ينتج <b>W<sub>0</sub> = 44,556 lb<sub>f</sub></b> في المحاولة الأولى ثم يستقر عند <b>43,619 lb<sub>f</sub></b> (قريب جداً من Falcon 900B البالغة 45,500 lb<sub>f</sub>).</p>',
    },
    {
      type: 'chart',
      chart: 'power',
      title: 'منحنى القدرة المتاحة والمطلوبة (Power Available vs Required) المرتبط بالوزن الكلي',
      caption: 'كل زيادة في W_0 ترفع زاوية الهجوم المطلوبة ومقاومة الاستحثاث (Induced Drag)، فتدفع منحنى القدرة المطلوبة نحو الأعلى وتقلل معدل التسلق (Rate of Climb) والمدى.',
    },
    {
      type: 'heading',
      text: '6.3 و 6.4 الطرق الثانوية والإحصائية لتقدير الأوزان (Secondary & Statistical Weight Estimation)',
      sub: 'تفكيك الطائرة إلى 16 مجموعة مكونات رئيسية ومقارنة معادلات Cessna وRaymer وTorenbeek وUSAF (المعادلات 6-43 إلى 6-108).',
    },
    {
      type: 'prose',
      html: '<p>في مرحلة التحليل الثانوي (Secondary Weight Analysis)، تُستبدل الكسور الإجمالية بثلاثة مصادر أدق: <b>أولاً: الأوزان المعلومة (Known Weights)</b> من كتالوجات الشركات المصنعة مثل المحرك، والمروحة، والعجلات والمكابح، والبطاريات، وأجهزة الملاحة (Avionics)، والمقاعد؛ <b>ثانياً: المعادلات الإحصائية (Statistical Methods — Section 6.4)</b> المعايَرة على أساطيل طائرات الطيران العام؛ و<b>ثالثاً: التقدير المباشر (Direct Methods — Section 6.5)</b> المبني على ميكانيكا المواد وتحليل الإجهادات.<br/>تغطي المعادلات (6-43) إلى (6-105) ست عشرة مجموعة مكونات في طائرات الطيران العام: (1) الجناح، (2) الذيل الأفقي، (3) الذيل العمودي، (4) جسم الطائرة، (5) عدة الهبوط الرئيسية (MLG)، (6) عدة الهبوط الأمامية (NLG)، (7) الحواضن والأغطية (Nacelle/Cowling)، (8) المحرك الجاف، (9) المحرك المركب (Installed)، (10) منظومة الوقود، (11) أدوات التحكم، (12) الهيدروليك، (13) الإلكترونيات، (14) الكهرباء، (15) التكييف والضغط وإزالة الجليد، و(16) الفرش والتجهيزات الداخلية.</p>',
    },
    {
      type: 'table',
      caption: 'الجدول التجميعي لأهم المعادلات الإحصائية لمكونات الطيران العام (Eqs. 6-43 to 6-105) بالوحدات الإمبراطورية (lb_f, ft, kt)',
      headers: ['المجموعة / المكون (Component Group)', 'مرجع المعادلة', 'الصيغة الإحصائية أو ملخصها (Statistical Formula Summary)'],
      rows: [
        ['(1) الجناح — Cessna الكابولي (6-43)', 'Cessna Cantilever', 'W_W = 0.04674 · W_0^0.397 · S^0.360 · n_ult^0.397 · AR^1.712'],
        ['(1) الجناح — Cessna بدعامة (6-44)', 'Cessna Strut-Braced', 'W_W = 0.002933 · S^1.018 · AR^2.473 · n_ult^0.611'],
        ['(1) الجناح — Raymer (6-45)', 'Raymer GA', 'W_W = 0.036 · S^0.758 · W_fw^0.0035 · (AR/cos²Λ)^0.6 · q^0.006 · λ^0.04 · (100 t/c / cosΛ)^−0.3 · (n_ult W_0)^0.49'],
        ['(1) الجناح — USAF (6-47)', 'USAF Light', 'W_W = 96.948 · [(W_0 n_ult / 10⁵)^0.65 · (AR/cosΛ)^0.57 · (S/100)^0.61 · ((1+λ)/(2 t/c))^0.36 · (1+V_H/500)^0.5]^0.993'],
        ['(2) الذيل الأفقي — Raymer (6-49)', 'Raymer HT', 'W_HT = 0.016 · (n_ult W_0)^0.414 · q^0.168 · S_HT^0.896 · (100 t/c / cosΛ)^−0.12 · (AR_HT / cos²Λ_HT)^0.043 · λ_HT^−0.02'],
        ['(3) الذيل العمودي — Cessna / Raymer (6-52/53)', 'Cessna / Raymer VT', 'W_VT = 1.68 (W_0/1000)^0.567 (S_VT)^1.249 / ... (Cessna) أو دالة q و l_VT و (H_T/H_V) عند Raymer'],
        ['(4) جسم الطائرة — Raymer (6-57)', 'Raymer Fuselage', 'W_FUS = 0.052 · S_f^1.086 · (n_ult W_0)^0.177 · l_HT^−0.051 · (l_FS/d_FS)^−0.072 · q^0.241 + W_press'],
        ['(5 و 6) عدة الهبوط (6-59 إلى 6-67)', 'Torenbeek & Raymer', 'W_LG = k_uc · (A + B·W_0^0.75 + C·W_0 + D·W_0^1.5) مع معامل k_uc = 1.08 للأجنحة العلوية (High Wing)'],
        ['(7 و 9) الحاضنة والمحرك المركّب (6-68 إلى 6-80)', 'Cessna / Torenbeek / USAF', 'تشمل حوامل المحرك والمراوح وأنظمة التبريد والعادم: W_ENG,inst ≈ 2.575 · W_ENG^0.922 · N_ENG (Raymer 6-79)'],
        ['(10) منظومة الوقود (6-81 إلى 6-89)', 'Cessna / Raymer / USAF', 'تعتمد على عدد الخزانات (N_t) وسعة الوقود بالجالون (V_f) ونوع الخزان (متكامل Integral أم مرن Bladder)'],
        ['(11–16) التحكم، الكهرباء، الإلكترونيات، الفرش', 'Eqs. (6-90) to (6-105)', 'W_CTRL ≈ 0.053 · l_FS^1.536 · b^0.371 · (n_ult W_0 × 10⁻⁴)^0.80؛ والفرش والكهرباء والإلكترونيات كدوال في W_0 و N_pax'],
      ],
    },
    {
      type: 'table',
      caption: 'الجدول (6-2): ثوابت معادلات Torenbeek لتقدير وزن عدة الهبوط (Eqs. 6-62 & 6-66)',
      headers: ['فئة الطائرة / نوع العدة (Aircraft & Gear Type)', 'مجموعة العدة', 'A', 'B', 'C', 'D'],
      rows: [
        ['طائرات عامة ذات عدة ثابتة (GA Fixed Gear)', 'رئيسية (MLG)', '20', '0.10', '0.019', '0'],
        ['طائرات عامة ذات عدة ثابتة (GA Fixed Gear)', 'أمامية (NLG)', '25', '0', '0.0024', '0'],
        ['طائرات نفاثة ورجال أعمال قابلة للطي (Retractable MLG)', 'رئيسية (MLG)', '40', '0.16', '0.019', '1.5×10⁻⁵'],
        ['طائرات نفاثة ورجال أعمال قابلة للطي (Retractable NLG)', 'أمامية (NLG)', '20', '0.10', '0.0', '2.0×10⁻⁶'],
        ['عدة خلفية تقليدية (Tailwheel — Fixed / Retractable)', 'ذيلية (TWG)', '5 / 5', '0 / 0', '0.0031 / 0.007', '0'],
      ],
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'مثال (6-5) ودروس مقارنة المعادلات الإحصائية + تقدير وزن المحرك (Section 6.4.2)',
      html: '<p>عند تطبيق معادلات وزن الجناح الخمس على طائرة خفيفة بوزن W<sub>0</sub> = 1320 lb<sub>f</sub> و S = 120 ft² و AR = 7.5 و n<sub>ult</sub> = 6، أعطت معادلتا Cessna نتائج شاذة مرتفعة (<b>335 lb<sub>f</sub></b> للكابولي و<b>213 lb<sub>f</sub></b> للمدعم بدعامة) بينما توافقت <b>Raymer (180 lb<sub>f</sub>)</b> و<b>Torenbeek (128 lb<sub>f</sub>)</b> و<b>USAF (139 lb<sub>f</sub>)</b> بمتوسط <b>149 lb<sub>f</sub></b> بعد استبعاد القيمتين الشاذتين. لا بد دائماً من تطبيق أكثر من معادلة واستبعاد القيم المتطرفة!<br/><b>معادلات وزن المحرك الجاف (6.4.2 — Eqs. 6-106 to 6-108):</b><br/>• محرك مكبسي (Piston): <code>W_ENG = 50.56 + 1.352 · P_max (bhp)</code><br/>• محرك توربوبروب (Turboprop): <code>W_ENG = 71.65 + 0.3658 · P_max (SHP)</code><br/>• محرك توربوفان (Turbofan): <code>W_ENG = 295.5 + 0.1683 · T_max (lb_f)</code></p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-stat-ga-components',
        title: 'المقارنة الحية لمعادلات الجناح الإحصائية (Cessna, Raymer, USAF) والمحرك المكبسي (Eq. 6-106)',
        tex: String.raw`W_{W,\text{Raymer}} = 0.036\,S^{0.758}\,W_{fw}^{0.0035}\!\left(\frac{AR}{\cos^2\Lambda}\right)^{0.6}\!q^{0.006}\lambda^{0.04}\!\left(\frac{100\,t/c}{\cos\Lambda}\right)^{-0.3}\!(n_{\text{ult}}W_0)^{0.49} \quad;\quad W_{\text{ENG}} = 50.56 + 1.352\,P_{\max}`,
        vars: [
          { sym: 'S', name: 'مساحة الجناح بالقدم المربع (Wing Area in ft²)', unit: 'ft²' },
          { sym: 'W_{fw}', name: 'وزن الوقود في الجناح (Fuel Weight in Wing)', unit: 'lb_f' },
          { sym: 'q', name: 'الضغط الديناميكي بالقدم المربع (Dynamic Pressure)', unit: 'lb_f/ft²' },
          { sym: 'P_{\\max}', name: 'أقصى قدرة عند مستوى البحر (Max SL Power)', unit: 'bhp' },
          { sym: 'W_{\\text{ENG}}', name: 'الوزن الجاف للمحرك المكبسي (Dry Engine Weight)', unit: 'lb_f' },
        ],
        note: 'يحوّل الحلّال مدخلات الطائرة الحالية من SI إلى وحدات المعادلات الإحصائية ثم يعيد مقارنة الأوزان بالكيلوجرام أمام كتلة الحلّال.',
        live: (ctx) => {
          const LB_TO_KG = 0.45359237;
          const M2_TO_FT2 = 10.76391;
          const PA_TO_PSF = 0.02088543;
          const MS_TO_KT = 1.943844;
          const W_TO_BHP = 1 / 745.7;

          const W0_lb = Math.max(ctx.output.weights.m_tot_kg / LB_TO_KG, 100);
          const S_ft2 = Math.max(ctx.config.area_m2 * M2_TO_FT2, 10);
          const AR = Math.max(ctx.derived.aspectRatio, 1);
          const nUlt = Math.max(ctx.config.ult_load_factor, 1);
          const lam = Math.max(ctx.config.taper_ratio, 0.2);
          const tc = Math.max(ctx.config.thickness_ratio, 0.05);
          const cosL = Math.max(Math.cos(ctx.output.wing.sweep_rad), 0.3);
          const q_psf = Math.max(ctx.output.q_pa * PA_TO_PSF, 1);
          const wfw_lb = Math.max(ctx.config.fuel_mass_kg / LB_TO_KG, 1);
          const vh_kt = Math.max(ctx.flight.airspeed_ms * MS_TO_KT * 1.15, 50);

          const wCessnaCant_kg =
            0.04674 * Math.pow(W0_lb, 0.397) * Math.pow(S_ft2, 0.36) * Math.pow(nUlt, 0.397) * Math.pow(AR, 1.712) * LB_TO_KG;
          const wRaymer_kg =
            0.036 *
            Math.pow(S_ft2, 0.758) *
            Math.pow(wfw_lb, 0.0035) *
            Math.pow(AR / (cosL * cosL), 0.6) *
            Math.pow(q_psf, 0.006) *
            Math.pow(lam, 0.04) *
            Math.pow((100 * tc) / cosL, -0.3) *
            Math.pow(nUlt * W0_lb, 0.49) *
            LB_TO_KG;
          const usafTerm =
            Math.pow((W0_lb * nUlt) / 1e5, 0.65) *
            Math.pow(AR / cosL, 0.57) *
            Math.pow(S_ft2 / 100, 0.61) *
            Math.pow((1 + lam) / (2 * tc), 0.36) *
            Math.pow(1 + vh_kt / 500, 0.5);
          const wUsaf_kg = 96.948 * Math.pow(usafTerm, 0.993) * LB_TO_KG;

          const pBhp = ctx.config.max_power_sl_w * W_TO_BHP;
          const wEngDry_kg = (50.56 + 1.352 * pBhp) * LB_TO_KG;

          return {
            substitution: String.raw`m_{W,\text{Raymer}} = ${fmt(wRaymer_kg, 1)}\text{ kg},\quad m_{W,\text{USAF}} = ${fmt(wUsaf_kg, 1)}\text{ kg},\quad m_{\text{ENG,dry}} = ${fmt(wEngDry_kg, 1)}\text{ kg}\;(${fmt(pBhp, 0)}\text{ bhp})`,
            rows: [
              { label: 'جناح الحلّال (Solver Wing Mass)', sym: 'm_{W,\\text{sim}}', value: fmt(ctx.output.weights.m_wing_kg, 1), unit: 'kg', accent: 'weight' },
              { label: 'جناح Raymer الإحصائي (Eq. 6-45)', sym: 'm_{W,\\text{Raymer}}', value: fmt(wRaymer_kg, 1), unit: 'kg', accent: 'accent' },
              { label: 'جناح USAF الإحصائي (Eq. 6-47)', sym: 'm_{W,\\text{USAF}}', value: fmt(wUsaf_kg, 1), unit: 'kg' },
              { label: 'جناح Cessna كابولي (Eq. 6-43)', sym: 'm_{W,\\text{Cessna}}', value: fmt(wCessnaCant_kg, 1), unit: 'kg', accent: 'warn' },
              { label: 'المحرك الجاف Eq. 6-106 (Dry Engine)', sym: 'm_{\\text{ENG,dry}}', value: fmt(wEngDry_kg, 1), unit: 'kg', accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر الأوزان الإحصائية للهيكل والمحرك (Statistical Component Lab)',
      intro:
        'غيّر أبعاد الجسم ومساحة الذيلين والقدرة القصوى عند مستوى البحر لتراقب استجابة المعادلات الإحصائية لوزن المحرك والهيكل.',
      params: [
        {
          key: 'fuselage_length_m',
          label: 'طول جسم الطائرة (Fuselage Length)',
          symbol: 'l_{FS}',
          unit: 'm',
          min: 4.5,
          max: 16.0,
          step: 0.2,
          decimals: 2,
          hint: 'يزيد المساحة المبللة للجسم وبالتالي يرفع وزنه.',
        },
        {
          key: 'fuselage_diameter_m',
          label: 'قطر/عرض الجسم المكافئ (Fuselage Diameter)',
          symbol: 'd_{FS}',
          unit: 'm',
          min: 0.7,
          max: 2.6,
          step: 0.05,
          decimals: 2,
          hint: 'يتحكم في نسبة النحافة l/d وفي مقاومة الضغط.',
        },
        {
          key: 'h_area_m2',
          label: 'مساحة الذيل الأفقي (Horizontal Tail Area)',
          symbol: 'S_{HT}',
          unit: 'm²',
          min: 0.8,
          max: 7.5,
          step: 0.1,
          decimals: 2,
        },
        {
          key: 'v_area_m2',
          label: 'مساحة الذيل العمودي (Vertical Tail Area)',
          symbol: 'S_{VT}',
          unit: 'm²',
          min: 0.5,
          max: 4.5,
          step: 0.1,
          decimals: 2,
        },
        {
          key: 'max_power_sl_w',
          label: 'القدرة القصوى للمحرك (Max Sea-Level Power)',
          symbol: 'P_{\\max}',
          unit: 'W',
          min: 40000,
          max: 450000,
          step: 5000,
          decimals: 0,
          hint: '134,226 W ≈ 180 bhp لمحرك Lycoming IO-360 في سيسنا 172S.',
        },
      ],
    },
    {
      type: 'heading',
      text: '6.5 التقدير المباشر للأوزان وتغيّر الوزن مع نسبة الاستطالة (Direct Weight Estimation & AR Variation)',
      sub: 'تحويل إجهادات القص والانحناء والليّ مباشرةً إلى أوزان كتل حقيقية، وإثبات قانون الأس (3/2) مع AR.',
    },
    {
      type: 'steps',
      title: 'إجراء التقدير المباشر لوزن الجناح من 4 خطوات (Section 6.5.1 — Eqs. 6-109 to 6-111)',
      items: [
        '<b>حساب القوى الداخلية التصميمية:</b> قوة القص عند جذر الجناح <code>V = n_ult · W_0 / 2</code>، وعزم الانحناء <code>M = V · y_MGC</code>، وعزم الليّ الأيروديناميكي <code>T = 0.25 · ρ · V² · S · c_MGC · C_m</code>.',
        '<b>تحجيم القشرة المقاومة لليّ (Skin Thickness & Weight):</b> باستخدام صيغة صندوق الليّ مكافئ القطع المكافئ (D-Cell Parabolic Section، الشكل 6-10)، نوجد سمك القشرة المطلوب <code>t_skin</code> لمقاومة إجهاد القص المسموح، ومن ثم وزنها <code>W_skin = ρ_mat · g · t_skin · A_skin</code>.',
        '<b>تحجيم عصب القص (Shear Web) وأغطية العارضة (Spar Caps):</b> يقاوم عصب الصاري (Spar Web) قوى القص عند الجذر والالتواء عبر <code>t_web</code>، بينما تقاوم أغطية الصاري العلوية والسفلية (Spar Caps) عزم الانحناء الموزع وفق عزم القصور الذاتي المقطعي <code>I_xx</code> والإجهاد المحوري الأقصى <code>σ_max</code>.',
        '<b>الأضلاع واللوازم (Ribs & Fittings):</b> تقدير عدد الأضلاع <code>N_rib</code> ووزنها وجمع الأوزان الأربعة مع معامل أمان تصنيعي (≈ 10% للوصلات والبرشام) للحصول على الوزن البنيوي الدقيق للجناح.',
      ],
    },
    {
      type: 'prose',
      html: '<p>كيف يتغير وزن الجناح إذا غيّرنا نسبة الاستطالة (Aspect Ratio — AR) مع تثبيت المساحة S والوزن الإجمالي وسمك المقطع النسبي t/c؟ باستعراض خط الأساس في القسم (6.5.2 — المعادلات 6-112 إلى 6-118) وتطبيق <b>طريقة الكسور (Method of Fractions — Eqs. 6-119 to 6-127)</b>: عندما يزداد AR بمقدار (AR<sub>2</sub>/AR<sub>1</sub>)، يزداد الباع b بنسبة الجذر التربيعي، وتنخفض سماكة الصاري المطلقة h بنفس النسبة (لثبات t/c وانكماش الوتر c<sub>MGC</sub>)، بينما يزداد ذراع عزم الانحناء y<sub>MGC</sub>. وبفرض ثبات الإجهاد التصميمي في أغطية الصاري وإبقاء عزم القصور الذاتي I<sub>xx</sub> متناسباً، نحصل على النتيجة الصارمة في المعادلة (6-123): <b>تتضاعف كتلة أغطية الصاري بنسبة (AR<sub>2</sub>/AR<sub>1</sub>)<sup>3/2</sup></b>!</p>',
    },
    {
      type: 'table',
      caption: 'الجدول (6-3) ومثالا (6-6 و 6-7): التحقق من الطريقة المباشرة على جناح Beech Bonanza A36 وأثر رفع AR من 6.2 إلى 10',
      headers: ['المعامل الهندسي أو الوزن (Parameter)', 'قيمة التحقق في Bonanza A36 (AR₁=6.2)', 'تعديل الاستطالة في مثال 6-7 (AR₂=10.0)'],
      rows: [
        ['عزم الانحناء الأقصى عند الجذر (M_max)', '89,530 ft·lb_f (1,074,360 in·lb_f)', 'يرتفع طردياً مع √(AR₂/AR₁) = 1.270'],
        ['ارتفاع الصاري عند MGC (Spar Depth h)', '7.47 in (≈ 0.190 m)', 'ينخفض عكسياً مع √(AR₁/AR₂) = 0.787'],
        ['مساحة غطاء الصاري (Spar Cap Area A_cap)', '1.500 in² (مقارنة بـ 1.490 in² فعلياً!)', 'تزداد بنسبة AR₂/AR₁ = 1.613'],
        ['وزن أغطية الصاري الكلي (W_cap)', '66.3 lb_f (أحد جناحين: 33.15 lb_f)', '66.3 × (10/6.2)^1.5 = 135.8 lb_f (+69.5 lb_f!)'],
        ['الوزن الفارغ الإجمالي للطائرة (W_e)', '2,247 lb_f (الأساس)', '2,317 lb_f (+70 lb_f نتيجة زيادة AR)'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-direct-wing-ar',
        title: 'التحجيم المباشر لغطاء الصاري وتدرج الوزن مع AR (Eqs. 6-112 to 6-127)',
        tex: String.raw`M_{\max} = \frac{n_{\text{ult}}\,W_0}{2}\,y_{\text{MGC}} \quad,\quad A_{\text{cap}} \approx \frac{M_{\max}}{\sigma_{\text{allow}}\,h} \quad,\quad W_{\text{cap},2} = W_{\text{cap},1}\left(\frac{AR_2}{AR_1}\right)^{3/2}`,
        vars: [
          { sym: 'M_{\\max}', name: 'عزم الانحناء التصميمي عند الجذر (Root Bending Moment)', unit: 'N·m' },
          { sym: 'y_{\\text{MGC}}', name: 'الذراع الباعي للوتر الهندسي المتوسط (Spanwise MGC Location)', unit: 'm' },
          { sym: 'h', name: 'الارتفاع الإنشائي للصاري (Spar Structural Depth ≈ 0.85 t/c c_MGC)', unit: 'm' },
          { sym: 'A_{\\text{cap}}', name: 'مساحة مقطع غطاء الصاري الواحد (Single Spar Cap Area)', unit: 'cm²' },
          { sym: 'W_{\\text{cap},2}', name: 'وزن أغطية الصاري قياساً على سيسنا الأساس (AR_1 = 7.48)', unit: 'kg' },
        ],
        note: 'تُحسب هذه القيم مباشرةً من باع ومساحة وسُمك ومعامل حمل الجناح الحالي في المشهد ثلاثي الأبعاد (بفرض سبيكة ألمنيوم 2024-T3 بإجهاد مسموح 290 MPa وكثافة 2780 kg/m³).',
        live: (ctx) => {
          const b = ctx.config.span_m;
          const lam = ctx.config.taper_ratio;
          const cMgc = Math.max(ctx.output.wing.mac, 0.2);
          const yMgc = ((b / 6) * (1 + 2 * lam)) / (1 + lam);
          const hSpar = Math.max(0.85 * ctx.config.thickness_ratio * cMgc, 0.05);
          const Mmax = (ctx.config.ult_load_factor * ctx.output.weights.weight_n * 0.5) * yMgc;
          const sigmaAllow = 290e6; // Pa (2024-T3 yield/allowable order)
          const Acap_m2 = Mmax / (sigmaAllow * hSpar);
          const Acap_cm2 = Acap_m2 * 1e4;
          // Total 4 caps (top+bottom, left+right) approximated with 0.55 taper average + 1.1 fittings factor:
          const rhoAl = 2780;
          const wCap_kg = 1.1 * rhoAl * Acap_m2 * 2 * (b * 0.55);
          const AR_base = 7.483; // C172S baseline (11^2 / 16.17)
          const arRatio32 = Math.pow(ctx.derived.aspectRatio / AR_base, 1.5);
          return {
            substitution: String.raw`M_{\max} = ${fmtInt(Mmax)}\text{ N}\cdot\text{m},\quad A_{\text{cap}} = ${fmt(Acap_cm2, 2)}\text{ cm}^2,\quad \left(\frac{AR}{7.48}\right)^{3/2} = ${fmt(arRatio32, 3)}`,
            rows: [
              { label: 'نسبة الاستطالة الحالية (Aspect Ratio)', sym: 'AR', value: fmt(ctx.derived.aspectRatio, 2), unit: '—', accent: 'accent' },
              { label: 'عزم الانحناء عند الجذر (Root Bending Moment)', sym: 'M_{\\max}', value: fmtInt(Mmax), unit: 'N·m', accent: 'danger' },
              { label: 'ارتفاع الصاري عند MGC (Spar Depth)', sym: 'h', value: fmt(hSpar * 100, 1), unit: 'cm' },
              { label: 'مساحة غطاء الصاري (Spar Cap Area)', sym: 'A_{\\text{cap}}', value: fmt(Acap_cm2, 2), unit: 'cm²', accent: 'warn' },
              { label: 'تقدير وزن أغطية الصاري (Total Spar Caps Mass)', sym: 'm_{\\text{caps}}', value: fmt(wCap_kg, 1), unit: 'kg', accent: 'weight' },
              { label: 'معامل تضخم الصاري مقارنة بـ C172S', sym: '(AR/AR_1)^{3/2}', value: fmt(arRatio32, 3), unit: '×', accent: arRatio32 > 1.3 ? 'warn' : 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر هندسة الجناح والتدرج مع نسبة الاستطالة (Wing AR & Direct Sizing Lab)',
      intro:
        'ارفع باع الجناح أو خفّض نسبة السمك (t/c) وشاهد فوراً قفزة معامل (AR/AR₁)^1.5 وعزم الانحناء M_max وتغير شكل الجناح ثلاثي الأبعاد.',
      params: [
        {
          key: 'span_m',
          label: 'باع الجناح (Wingspan)',
          symbol: 'b',
          unit: 'm',
          min: 6.0,
          max: 22.0,
          step: 0.2,
          decimals: 2,
          hint: 'زيادة الباع ترفع AR بسرعة (AR = b²/S) وتضاعف وزن الصاري وفق أس 1.5.',
        },
        {
          key: 'area_m2',
          label: 'مساحة الجناح المرجعية (Wing Area)',
          symbol: 'S',
          unit: 'm²',
          min: 8.0,
          max: 35.0,
          step: 0.25,
          decimals: 2,
        },
        {
          key: 'taper_ratio',
          label: 'نسبة التضييق (Taper Ratio)',
          symbol: '\\lambda',
          unit: '—',
          min: 0.3,
          max: 1.0,
          step: 0.02,
          decimals: 2,
          hint: 'تقليص التضييق يقرّب y_MGC من الجذر فيخفض عزم الانحناء.',
        },
        {
          key: 'thickness_ratio',
          label: 'نسبة السماكة إلى الوتر (Thickness Ratio)',
          symbol: 't/c',
          unit: '—',
          min: 0.07,
          max: 0.2,
          step: 0.005,
          decimals: 3,
          hint: 'الأجنحة الأسمك تعطي ذراعاً داخلياً أكبر h فتقلص وزن أغطية الصاري.',
        },
      ],
    },
    {
      type: 'chart',
      chart: 'wingPlanform',
      title: 'المسقط الهندسي للجناح وموقع الوتر الهندسي المتوسط (Wing Planform & MGC)',
      caption: 'لاحظ تحرك الوتر الهندسي المتوسط (MGC) نحو الجذر كلما قلت نسبة التضييق λ، وهو ما يقلل ذراع عزم الانحناء y_MGC.',
    },
    {
      type: 'heading',
      text: '6.6 خصائص القصور الذاتي ومركز الثقل (Inertia Properties & Center of Gravity)',
      sub: 'محاور المرجع (FS, BL, WL)، حساب %MGC، وزن الطائرة على الموازين، ومصفوفة عزوم ونواتج القصور الذاتي.',
    },
    {
      type: 'prose',
      html: '<p>لتحليل استقرار الطائرة واستجابتها الديناميكية نحتاج ليس فقط إلى معرفة وزنها الكلي، بل أيضاً أين يتركز هذا الوزن وكيف يتوزع حول المحاور الثلاثة. يبدأ المهندسون بتعريف نظام إحداثيات مرجعي (Reference System): <b>المحطة الطولية للجسم (Fuselage Station — FS)</b> وتُقاس خلفياً من نقطة مرجعية أمام المروحة (Datum FS0)، و<b>خط الردف العرضي (Buttock Line — BL)</b> ويكون صفراً على مستوى التناظر، و<b>خط الماء الرأسي (Waterline — WL)</b> ويُقاس عمودياً من مرجع أسفل البطن أو من محور الدفع. وتُمثَّل خواص الكتلة المتكاملة في الجداول (6-4 و6-5) عبر حساب الأوزان وعزومها الأولى (اللازمة لإيجاد مركز الثقل CG) وعزومها الثانية ونواتجها (اللازمة لإيجاد عزوم القصور الذاتي I<sub>xx</sub>, I<sub>yy</sub>, I<sub>zz</sub> ونواتج القصور I<sub>xy</sub>, I<sub>xz</sub>, I<sub>yz</sub>).</p>',
    },
    {
      type: 'table',
      caption: 'الجدول (6-4) والجدول (6-5): ملخص معادلات خواص الكتلة (Eqs. 6-128 to 6-151) وتطبيقها الجدولي في مثال (6-9)',
      headers: ['الكمية الفيزيائية (Inertia Quantity)', 'المعادلة للتوزيع المنفصل (Discrete Bodies)', 'تطبيق مثال (6-9) — 7 أحمال نقطية (ΣW = 2850 lb_f)'],
      rows: [
        ['الوزن الكلي (Total Weight — 6-128)', 'W_0 = Σ W_i = g Σ m_i', 'W_0 = 2,850 lb_f (m = 88.58 slugs)'],
        ['مركز الثقل الطولي (CG — 6-132/135)', 'X_CG = (Σ W_i · X_i) / Σ W_i', 'X_CG = 295,620 / 2,850 = 103.73 in (FS)'],
        ['مركز الثقل الرأسي والجانبي (Y_CG, Z_CG)', 'Y_CG = Σ W_i Y_i / W_0 , Z_CG = Σ W_i Z_i / W_0', 'Y_CG = 0.0 in (متناظر) , Z_CG = 50.84 in (WL)'],
        ['عزوم القصور الذاتي بالمحاور المتوازية (6-144–146)', 'I_xx = Σ(I_xx,i + m_i (y_i² + z_i²)) ...', 'I_xx = 1,039 , I_yy = 1,680 , I_zz = 2,520 slug·ft²'],
        ['نواتج القصور الذاتي (Products — 6-147–149)', 'I_xy = Σ m_i x_i y_i , I_xz = Σ m_i x_i z_i', 'I_xz = −174.1 slug·ft² (I_xy = I_yz = 0 للتناظر)'],
        ['زاوية المحور الرئيسي (Principal Axis — 6-150)', 'θ_P = ½ tan⁻¹(−2 I_xz / (I_xx − I_zz))', 'θ_P ≈ +6.67° دوران حول محور Y'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-cg-mgc-weighing',
        title: 'موقع مركز الثقل كنسبة من الوتر (%MGC) ومعادلات الوزن على الموازين (Eqs. 6-137 to 6-139)',
        tex: String.raw`P_{\text{CG}} = 100\left(\frac{X_{\text{CG}} - X_{\text{MGC}}}{c_{\text{MGC}}}\right) \quad;\quad x_N = \left(\frac{R_M}{W}\right)x_{NM} \quad;\quad x_M = \left(1 - \frac{R_M}{W}\right)x_{NM}`,
        vars: [
          { sym: 'P_{\\text{CG}}', name: 'موقع مركز الثقل كنسبة مئوية من MGC', unit: '%MGC' },
          { sym: 'X_{\\text{CG}}', name: 'موقع مركز الثقل من مقدمة الطائرة (CG Location)', unit: 'm' },
          { sym: 'X_{\\text{MGC}}', name: 'الحافة الأمامية للوتر الهندسي المتوسط (LE of MGC)', unit: 'm' },
          { sym: 'c_{\\text{MGC}}', name: 'طول الوتر الهندسي المتوسط (Mean Geometric Chord)', unit: 'm' },
          { sym: 'R_N / W', name: 'نسبة الحمل على العجلة الأمامية (Nose Gear Load Share)', unit: '%' },
          { sym: 'R_M / W', name: 'نسبة الحمل على العجلتين الرئيسيتين (Main Gear Load Share)', unit: '%' },
        ],
        note: 'مثال (6-8): إذا كانت X_MGC = 67.3 in و c_MGC = 65.0 in و X_CG = 72.7 in فإن P_CG = 8.31% MGC. أما في معادلات الموازين (6-138 و6-139)، فيجب أن تحمل العجلة الأمامية (NLG) 10%–20% من الوزن والعجلات الرئيسية (MLG) 80%–90% على قاعدة عجلات قياسية x_NM ≈ 1.75 m.',
        live: (ctx) => {
          const b = ctx.config.span_m;
          const lam = ctx.config.taper_ratio;
          const mac = Math.max(ctx.output.wing.mac, 0.2);
          const yTip = Math.max(b * 0.5, 0.5);
          const yMac = ((b / 6) * (1 + 2 * lam)) / (1 + lam);
          const tanLe = (ctx.output.wing.x_le_tip - ctx.config.x_le_root_m) / yTip;
          const xMgc = ctx.config.x_le_root_m + yMac * tanLe;
          const pCg = 100 * ((ctx.config.x_cg_m - xMgc) / mac);

          // Representative C172-scaled gear stations: nose at 0.30 * L_fus, main at CG + 0.35m nominal (or scaled)
          const xNose = Math.max(0.18 * ctx.config.fuselage_length_m, 0.4);
          const xMain = Math.max(xMgc + 0.52 * mac, xNose + 1.2);
          const xNM = Math.max(xMain - xNose, 0.5);
          const xN = ctx.config.x_cg_m - xNose;
          const rMainPct = Math.min(100, Math.max(0, (xN / xNM) * 100));
          const rNosePct = 100 - rMainPct;
          const gearOk = rNosePct >= 10 && rNosePct <= 22;

          return {
            substitution: String.raw`P_{\text{CG}} = 100\left(\frac{${fmt(ctx.config.x_cg_m, 3)} - ${fmt(xMgc, 3)}}{${fmt(mac, 3)}}\right) = ${fmt(pCg, 1)}\%\text{MGC},\quad \frac{R_N}{W} = ${fmt(rNosePct, 1)}\%`,
            rows: [
              { label: 'الحافة الأمامية للوتر المتوسط (X_MGC)', sym: 'X_{\\text{MGC}}', value: fmt(xMgc, 3), unit: 'm' },
              { label: 'موقع مركز الثقل (%MGC)', sym: 'P_{\\text{CG}}', value: fmt(pCg, 1), unit: '%MGC', accent: pCg >= 10 && pCg <= 38 ? 'lift' : 'danger' },
              { label: 'حمل العجلة الأمامية (Nose Gear Load)', sym: 'R_N/W', value: fmt(rNosePct, 1), unit: '%', accent: gearOk ? 'thrust' : 'danger' },
              { label: 'حمل العجلات الرئيسية (Main Gear Load)', sym: 'R_M/W', value: fmt(rMainPct, 1), unit: '%', accent: gearOk ? 'weight' : 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-inertia-matrix',
        title: 'مصفوفة عزوم القصور الذاتي ونظرية المحاور المتوازية (Inertia Tensor: Eqs. 6-140 to 6-151)',
        tex: String.raw`I_O = I_{\text{CG}} + m\,r_{\text{CG}}^2 \qquad;\qquad [I] = \begin{bmatrix} I_{xx} & -I_{xy} & -I_{xz} \\ -I_{xy} & I_{yy} & -I_{yz} \\ -I_{xz} & -I_{yz} & I_{zz} \end{bmatrix}`,
        vars: [
          { sym: 'I_{xx}', name: 'عزم القصور الذاتي حول محور الدحرجة (Roll Inertia)', unit: 'kg·m²' },
          { sym: 'I_{yy}', name: 'عزم القصور الذاتي حول محور الخطران (Pitch Inertia)', unit: 'kg·m²' },
          { sym: 'I_{zz}', name: 'عزم القصور الذاتي حول محور الانعراج (Yaw Inertia)', unit: 'kg·m²' },
          { sym: 'I_{xz}', name: 'ناتج القصور الذاتي الطولي الرأسي (Cross-Product of Inertia)', unit: 'kg·m²' },
        ],
        note: 'تُقدَّر عزوم القصور الذاتي الحية أدناه بتجميع مساهمات الأجنحة والجسم والذيل والمحرك والوقود والحمولة باستخدام نظرية المحاور المتوازية وأبعاد الطائرة الحالية.',
        live: (ctx) => {
          const w = ctx.output.weights;
          const b = ctx.config.span_m;
          const lf = ctx.config.fuselage_length_m;
          const df = ctx.config.fuselage_diameter_m;
          const lt = ctx.config.h_arm_m;
          const xNoseProp = 0.1 * lf;
          const dxProp = xNoseProp - ctx.config.x_cg_m;
          const dxFus = 0.42 * lf - ctx.config.x_cg_m;
          const dxWing = ctx.output.wing.x_ac_w - ctx.config.x_cg_m;

          const ixx =
            (w.m_wing_kg + 0.7 * ctx.config.fuel_mass_kg) * Math.pow(0.26 * b, 2) +
            w.m_fuselage_kg * Math.pow(0.35 * df, 2) +
            w.m_tail_kg * Math.pow(0.25 * ctx.config.h_span_m, 2);
          const iyy =
            w.m_fuselage_kg * (Math.pow(0.26 * lf, 2) + dxFus * dxFus) +
            w.m_prop_kg * (dxProp * dxProp) +
            w.m_tail_kg * (lt * lt) +
            (w.m_wing_kg + ctx.config.fuel_mass_kg) * (dxWing * dxWing) +
            ctx.config.payload_mass_kg * Math.pow(0.15 * lf, 2);
          const izz = ixx + 0.92 * iyy;
          const rx = Math.sqrt(ixx / Math.max(w.m_tot_kg, 1));
          const ry = Math.sqrt(iyy / Math.max(w.m_tot_kg, 1));

          return {
            substitution: String.raw`I_{xx} \approx ${fmtInt(ixx)}\text{ kg}\cdot\text{m}^2,\quad I_{yy} \approx ${fmtInt(iyy)}\text{ kg}\cdot\text{m}^2,\quad I_{zz} \approx ${fmtInt(izz)}\text{ kg}\cdot\text{m}^2`,
            rows: [
              { label: 'قصور الدحرجة (Roll Inertia)', sym: 'I_{xx}', value: fmtInt(ixx), unit: 'kg·m²', accent: 'accent' },
              { label: 'قصور الخطران (Pitch Inertia)', sym: 'I_{yy}', value: fmtInt(iyy), unit: 'kg·m²', accent: 'weight' },
              { label: 'قصور الانعراج (Yaw Inertia)', sym: 'I_{zz}', value: fmtInt(izz), unit: 'kg·m²', accent: 'thrust' },
              { label: 'نصف قطر القصور الدوراني (R_x / R_y)', sym: 'R_x, R_y', value: `${fmt(rx, 2)} / ${fmt(ry, 2)}`, unit: 'm' },
            ],
          };
        },
      },
    },
    {
      type: 'heading',
      text: '6.7 مغلف مركز الثقل، سحابة التحميل، موازنة الأوزان والتسامحات (CG Envelope, Budgeting & Tolerancing)',
      sub: 'ضمان الاستقرار وسلامة الدوران والأرض على كامل نطاق الأوزان وحالات الوقود (14 CFR §23.27 / §23.2100).',
    },
    {
      type: 'prose',
      html: '<p>مغلف مركز الثقل (Center-of-Gravity Envelope) هو الخريطة البيانية التي تحدد المجال المسموح لموقع مركز الثقل مقابل الوزن الإجمالي من الوزن الفارغ حتى MTOW. يُحكم <b>الحد الأمامي لمركز الثقل (Forward CG Limit)</b> بعدة عوامل: (1) استقرار وانفصال الذيل الأفقي عند الهبوط المجهض (Balked Landing) أو عند C<sub>L,max</sub> بأقصى قلابات (Flaps)؛ (2) القدرة على تدوير المقدمة عند الإقلاع (Takeoff Rotation)؛ (3) تفادي الانهيار غير المعلن للذيل الأفقي بسبب تراكم الجليد (ICTS)؛ (4) ألا تتعدى قوة ذراع القيادة لكل وحدة تسارع dF<sub>s</sub>/dn الحدود التنظيمية (3 إلى 35 lb<sub>f</sub>/g)؛ و(5) ألا يتجاوز حمل العجلة الأمامية 20% من الوزن (أو 5–10% للعجلة الخلفية في الطائرات الكلاسيكية لتجنب الانقلاب للأمام Nose-over).<br/>أما <b>الحد الخلفي لمركز الثقل (Aft CG Limit)</b> فيحكمه: (1) نقطة التعادل (Neutral Point — h<sub>n</sub>، بتشغيل المحرك h<sub>np</sub> وبتحرير ذراع التحكم h<sub>nf</sub>) ونقطة المناورة (Maneuvering Point — h<sub>m</sub>)؛ (2) ضمان هامش استقرار طولي لا يقل غالباً عن 5%–10% MGC؛ (3) حدود تذبذب الطيار الناتج عن القيادة (PIO) وتدني dF<sub>s</sub>/dn؛ و(4) توازن العدة الرئيسية (MLG 80%–90% على ألا ينخفض حمل الأمامية عن 10% لتجنب السقوط الخلفي Tip-back وفق ملحق 14 CFR Part 23 Appendix C).</p>',
    },
    {
      type: 'table',
      caption: 'الجدول (6-6): حدود مركز الثقل النموذجية كنسبة من الوتر الهندسي المتوسط (%MGC) لمختارات من الطائرات',
      headers: ['الطائرة (Aircraft)', 'الحد الأمامي (%MGC Forward)', 'الحد الخلفي (%MGC Aft)', 'مدى الترحال المسموح (Travel %MGC)'],
      rows: [
        ['Cessna 172 Skyhawk', '15.6%', '36.5%', '20.9%'],
        ['Cirrus SR22', '10.2%', '31.5%', '21.3%'],
        ['Beechcraft F33C Bonanza', '13.4% (عند 2350 lb) / 21.1% (عند MTOW)', '30.8%', '17.4% (أقصى مدى)'],
        ['Learjet 45', '9.0%', '30.0%', '21.0%'],
        ['Boeing 737-400', '7.0%', '29.0%', '22.0%'],
        ['Boeing 747-400 / Airbus A330-200', '11.0% / 14.0%', '33.0% / 40.0%', '22.0% / 26.0%'],
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'سحابة التحميل وحركة CG أثناء الطيران وموازنة الأوزان (Sections 6.7.3 – 6.7.5)',
      html: '<p><b>سحابة التحميل (Loading Cloud — جدول 6-7):</b> لإنشاء سحابة التحميل في طائرة مثل Beech F33C (14 توليفة: الطيار وحده، طيار + راكب أمامي، مع حقائب، خزانات ممتلئة أو فارغة)، نرسم الوزن مقابل موقع CG لجميع التوليفات الممكنة ونتأكد من وقوع كل النقاط داخل المغلف المعتمد.<br/><b>حركة CG أثناء الطيران (In-Flight CG Movement):</b> مع استهلاك الوقود ينخفض الوزن الإجمالي وينزاح CG ما لم يكن مركز ثقل الوقود منطبقاً تماماً على CG الطائرة.<br/><b>موازنة الأوزان (Weight Budgeting — جدول 6-8):</b> يتم تخصيص وزن مستهدف لكل فريق مكونات (Target Weight) ومراقبة الفروقات أولاً بأول؛ لأن تقليل 1% من ألف رطل (10 أرطال) أجدى هندسياً واقتصادياً من تقليل 50% من مكون وزنه رطل واحد!</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-cg-envelope-fuel-burn',
        title: 'حركة CG مع حرق الوقود والهامش الاستاتيكي والتسامحات (Eqs. 6-152 to 6-157)',
        tex: String.raw`SM = \frac{X_{NP} - X_{\text{CG}}}{c_{\text{MGC}}} \quad;\quad X_{\text{CG,empty fuel}} = \frac{m_0 X_{\text{CG}} - m_f X_{\text{fuel}}}{m_0 - m_f} \quad;\quad \Delta X_{\text{CG}}^{+} = \frac{X_{\text{CG}} W_0 + \sum \Delta X_i^{+} W_i + \sum X_i \Delta W_i^{+}}{W_0 + \sum \Delta W_i^{+}} - X_{\text{CG}}`,
        vars: [
          { sym: 'SM', name: 'الهامش الاستاتيكي (Static Margin)', unit: '—' },
          { sym: 'X_{NP}', name: 'نقطة التعادل الطولي (Neutral Point)', unit: 'm' },
          { sym: 'X_{\\text{CG,empty fuel}}', name: 'مركز الثقل بعد استهلاك الوقود (Burned-Fuel CG)', unit: 'm' },
          { sym: '\\Delta X_{\\text{CG}}^{\\pm}', name: 'حيز التسامح في مركز الثقل (CG Tolerance Band)', unit: 'm' },
        ],
        note: 'مثال (6-10) وجدول (6-10): لتطبيق معادلات التسامحات (6-152 إلى 6-157) على 4 مكونات بتسامح ±0.5 ft و ±10% وزن ينتج X_CG = 6.250 (+0.486 / −0.483) ft. تحسب القراءة الحية انتقال CG إذا وُضع مركز ثقل خزان الوقود على بعد +0.18 m خلف المرجع الهوائي للجناح، وتفحص بقاء الهامش الاستاتيكي موجباً.',
        live: (ctx) => {
          const mac = Math.max(ctx.output.wing.mac, 0.2);
          const m0 = Math.max(ctx.output.weights.m_tot_kg, 10);
          const mf = Math.min(ctx.config.fuel_mass_kg, m0 * 0.6);
          const xFuel = ctx.output.wing.x_ac_w + 0.18;
          const mDry = Math.max(m0 - mf, 10);
          const xCgAfterBurn = (m0 * ctx.config.x_cg_m - mf * xFuel) / mDry;
          const cgShiftCm = (xCgAfterBurn - ctx.config.x_cg_m) * 100;
          const smAfterBurn = (ctx.output.x_np_m - xCgAfterBurn) / mac;
          // Tolerance estimate assuming +/- 2% empty-weight build tolerance & +/- 0.03m component tolerance
          const dW_plus = 0.02 * ctx.output.weights.m_empty_kg;
          const dX_tol = 0.03;
          const tolPlusCm =
            (((ctx.config.x_cg_m * m0 + dX_tol * m0 + (ctx.config.x_cg_m + 0.1) * dW_plus) / (m0 + dW_plus)) -
              ctx.config.x_cg_m) *
            100;

          return {
            substitution: String.raw`X_{\text{CG,dry}} = ${fmt(xCgAfterBurn, 3)}\text{ m}\;(\Delta = ${fmt(cgShiftCm, 1)}\text{ cm}),\quad SM_{\text{full}} = ${fmt(ctx.output.static_margin * 100, 1)}\% \rightarrow SM_{\text{dry}} = ${fmt(smAfterBurn * 100, 1)}\%`,
            rows: [
              { label: 'مركز الثقل بالوقود الكامل (Full-Fuel CG)', sym: 'X_{\\text{CG}}', value: fmt(ctx.config.x_cg_m, 3), unit: 'm', accent: 'weight' },
              { label: 'نقطة التعادل من الحلّال (Neutral Point)', sym: 'X_{NP}', value: fmt(ctx.output.x_np_m, 3), unit: 'm', accent: 'accent' },
              { label: 'الهامش الاستاتيكي الحالي (Static Margin)', sym: 'SM', value: fmt(ctx.output.static_margin * 100, 1), unit: '%MAC', accent: ctx.output.is_unstable ? 'danger' : 'lift' },
              { label: 'انزياح CG بعد حرق الوقود (Fuel-Burn Shift)', sym: '\\Delta X_{\\text{burn}}', value: fmt(cgShiftCm, 1), unit: 'cm', accent: 'warn' },
              { label: 'الهامش الاستاتيكي بعد حرق الوقود', sym: 'SM_{\\text{dry}}', value: fmt(smAfterBurn * 100, 1), unit: '%MAC', accent: smAfterBurn > 0.05 ? 'thrust' : 'danger' },
              { label: 'نطاق تسامح التصنيع (±ΔX_CG)', sym: '\\Delta X_{\\text{tol}}^{+}', value: `±${fmt(Math.abs(tolPlusCm), 1)}`, unit: 'cm' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر مغلف مركز الثقل والاستقرار والذيل (CG Envelope & Stability Lab)',
      intro:
        'حرّك موقع مركز الثقل x_cg أو غيّر ذراع ومساحة الذيل الأفقي لترى في المشهد ثلاثي الأبعاد واللوحة أثر الاقتراب من نقطة التعادل X_NP أو تجاوز حدود العجلة الأمامية.',
      params: [
        {
          key: 'x_cg_m',
          label: 'موقع مركز الثقل الطولي (CG Position)',
          symbol: 'x_{CG}',
          unit: 'm',
          min: 1.5,
          max: 5.5,
          step: 0.02,
          decimals: 2,
          hint: 'تقديم CG للأمام يزيد الاستقرار لكنه يثقّل العجلة الأمامية؛ وتأخيره للخلف يقلّص الهامش الاستاتيكي.',
        },
        {
          key: 'h_arm_m',
          label: 'ذراع الذيل الأفقي (Horizontal Tail Moment Arm)',
          symbol: 'l_{HT}',
          unit: 'm',
          min: 2.0,
          max: 8.5,
          step: 0.1,
          decimals: 2,
          hint: 'إطالة الذراع تدفع نقطة التعادل X_NP للخلف وتوسّع مغلف مركز الثقل.',
        },
        {
          key: 'h_area_m2',
          label: 'مساحة الذيل الأفقي (Horizontal Tail Area)',
          symbol: 'S_{HT}',
          unit: 'm²',
          min: 1.0,
          max: 7.0,
          step: 0.1,
          decimals: 2,
        },
      ],
      note: 'راقب مؤشر الاستقرار في المشهد ثلاثي الأبعاد ومنحنى العزم أدناه؛ عند تخطي CG لنقطة التعادل يتحول العزم إلى غير مستقر (Unstable).',
    },
    {
      type: 'chart',
      chart: 'stability',
      title: 'استقرار الخطران والهامش الاستاتيكي (Pitch Stability & Neutral Point)',
      caption: 'يمثل ميل المنحنى C_mα قوة الإرجاع الاستاتيكي؛ كلما زاد الفارق بين X_NP و X_CG أصبح الميل أكثر سالبية وأشد استقراراً.',
    },
    {
      type: 'prose',
      html: '<p><b>تمارين الفصل السادس (Exercises 1–5) والمراجع (References [1–23]):</b> تشمل تطبيقات الكتاب في ختام الفصل: (1) حساب كسور الأوزان والـ%MGC لطائرة Cessna 177RG Cardinal انطلاقاً من جدول الأوزان والمحطات (الجدول 6-11 والشكل 6-32)، (2) تقدير الوزن الإحصائي لمكونات طائرة نقل خفيفة ذات 6 مقاعد (الجدول 6-12) بمقارنة Raymer وCessna وUSAF، (3) تحليل مهمة طائرة نفاثة خفيفة، (4) حساب مصفوفة القصور الذاتي والزاوية الرئيسية لثلاث كتل منفصلة، و(5) رسم سحابة التحميل ومغلف مركز الثقل. وتستند هذه المناهج إلى أعمال Roskam وRaymer وTorenbeek وNicolai وGudmundsson ومعايير SAWE وإدارة الطيران الفيدرالية (14 CFR Parts 23/25/91).</p>',
    },
    {
      type: 'quiz',
      question: 'لماذا أعطى استخدام كسور Cessna 150 في مثال (6-2) وزناً إجمالياً مبالغاً فيه (6,069 lb_f) لطائرة بأربعة مقاعد؟',
      options: [
        'لأن كسر الوقود W_f/W_0 في Cessna 150 يساوي صفراً تقريباً.',
        'بسبب تضخم معامل النمو (Growth Factor k ≈ 5.5) عند تطبيق نسب فئة مقعدين على حمولة أكبر دون تحديث قاعدة البيانات.',
        'لأن كثافة الألمنيوم تتغير عندما يزيد عدد المقاعد عن اثنين.',
        'لأن المعادلة (6-6) لا تصلح للطائرات ذات المحرك المكبسي.',
      ],
      answer: 1,
      explain: 'صحيح! عند ثبات (W_e/W_0 + W_f/W_0) على قيمة مرتفعة من فئة صغيرة، يضرب معامل النمو k كل رطل إضافي في الحمولة بأكثر من 5.5 أضعاف، لذا يجب استخراج النسب من طائرات الفئة المستهدفة نفسها.',
    },
    {
      type: 'quiz',
      question: 'في تحليل Hepperle للطائرات الكهربائية (المعادلات 6-10 إلى 6-15)، ما السمة الفيزيائية الأساسية التي تميّزها عن طائرات الوقود الأحفوري؟',
      options: [
        'كتلة البطارية m_batt تبقى ثابتة طوال الرحلة من الإقلاع حتى الهبوط، مع وجود حد أدنى حرج لنسبة الرفع إلى الكبح LD_C,min.',
        'يزداد وزن البطارية أثناء التفريغ الكهربائي.',
        'لا تعتمد مسافة الطيران على الكفاءة الكلية η_tot بل على معامل الرفع فقط.',
        'يمكن تحقيق أي مدى كهربائي بمجرد زيادة سعة الخزانات بنفس معادلة بريغيه.',
      ],
      answer: 0,
      explain: 'دقيق جداً! ثبات كتلة البطارية يجعل مدى الطائرة الكهربائية خطياً مع كثافة الطاقة E* والكفاءة η_tot وL/D بدلاً من الصيغة اللوغاريتمية لبريغيه.',
    },
    {
      type: 'quiz',
      question: 'وفق التقدير المباشر لوزن الجناح وطريقة الكسور (Method of Fractions — Eq. 6-123)، كيف يتغير وزن أغطية الصاري W_cap عند رفع نسبة الاستطالة AR مع ثبات S و t/c؟',
      options: [
        'يتناسب طردياً مع AR_2 / AR_1 فقط.',
        'يبقى ثابتاً تماماً لأن مساحة الجناح لم تتغير.',
        'يتناسب مع (AR_2 / AR_1)^(3/2) لأن الباع يطول بينما يقل عمق الصاري h ويزداد عزم الانحناء معاً.',
        'يتناسب عكسياً مع √(AR_2 / AR_1).',
      ],
      answer: 2,
      explain: 'ممتاز! زيادة AR تطيل ذراع الانحناء بنسبة √AR وتقلص سمك الجناح h بنسبة 1/√AR فيضطر الجناح لمساحة غطاء أكبر بنسبة AR، ومع طول الباع √AR تصبح المحصلة (AR_2/AR_1)^(3/2).',
    },
    {
      type: 'quiz',
      question: 'أي من الحالات التالية يمثل مخالفة للحد الأمامي (Forward CG Limit) في طائرة ذات عجلة أمامية (Tricycle Gear)؟',
      options: [
        'تجاوز حمل العجلة الأمامية 20% من الوزن الكلي وعجز الموازن الأفقي عن تدوير المقدمة عند الإقلاع.',
        'انخفاض الهامش الاستاتيكي إلى قيمة سالبة ودخول الطائرة في حالة عدم استقرار طولي.',
        'ارتفاع حمل العجلات الرئيسية فوق 92% وسقوط الطائرة للخلف (Tip-back).',
        'زيادة نسبة الرفع إلى الكبح L/D في العبور.',
      ],
      answer: 0,
      explain: 'إجابة صائبة! تقدّم CG للأمام يثقّل العجلة الأمامية (>20%) ويزيد العزم المعاكس لتدوير الأنف عند الإقلاع والهبوط المجهض، بينما النقاط ب وج تخصان الحد الخلفي (Aft CG Limit).',
    },
    {
      type: 'summary',
      points: [
        'يضبط تحليل الأوزان نجاح الطائرة منذ الخطوة الأولى عبر التعريفات الأحد عشر القياسية ومعادلات النمو W_0 = k(W_c + W_p).',
        'الطرق الأولية الثلاث — النسب التاريخية، كسور الوزن الفارغ لتسع فئات، وتحليل المهمة التكراري — تكملها صيغة Hepperle الحدية للطائرات الكهربائية.',
        'تتيح المعادلات الإحصائية (Cessna, Raymer, Torenbeek, USAF) تفصيل المكونات الـ16 والمحركات مع ضرورة استبعاد القيم الشاذة.',
        'يثبت التحليل المباشر عبر طريقة الكسور أن وزن أغطية صاري الجناح ينمو كدالة أسية (AR_2/AR_1)^(3/2).',
        'تحدّد محاور المرجع (FS, BL, WL) ومعادلات الموازين (10–20% NLG) ومصفوفة القصور الذاتي وسحابة التحميل داخل مغلف مركز الثقل صلاحية الطائرة واستقرارها في كل لحظة من الرحلة.',
      ],
    },
  ],
};
