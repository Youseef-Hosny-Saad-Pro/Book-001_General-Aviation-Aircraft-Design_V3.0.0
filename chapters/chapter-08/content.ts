import type { ChapterDefinition, LiveContext } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';

function normalChordMetrics(ctx: LiveContext) {
  const alphaRad = (ctx.flight.alpha_deg * Math.PI) / 180;
  const cl = ctx.output.cl;
  const cd = ctx.output.cd_total;
  const q = ctx.output.q_pa;
  const s = ctx.config.area_m2;
  const cn = cl * Math.cos(alphaRad) + cd * Math.sin(alphaRad);
  const cc = cd * Math.cos(alphaRad) - cl * Math.sin(alphaRad);
  const fn = q * s * cn;
  const fc = q * s * cc;
  return { cn, cc, fn, fc, alphaRad };
}

function boundaryLayerMetrics(ctx: LiveContext) {
  const { rho, mu } = ctx.output.atmosphere;
  const v = ctx.flight.airspeed_ms;
  const mac = ctx.output.wing.mac;
  const re = (rho * v * mac) / Math.max(mu, 1e-9);
  const xTrFrac = Math.min(1, 5e5 / Math.max(re, 1));
  const tc = ctx.config.thickness_ratio;
  const cdMinJacobs = 0.0056 + 0.01 * tc + 0.1 * tc * tc;
  const camoPenalty = re < 2e7 ? 0.000453 : 0.00308;
  const downwashW =
    ((2 * ctx.output.cl) / (Math.PI * Math.max(ctx.output.wing.ar, 0.5))) * v;
  const dEpsDAlpha =
    (2 * ctx.output.cl_alpha_per_rad) /
    (Math.PI * Math.max(ctx.output.wing.ar, 0.5));
  const gammaMean =
    ctx.output.lift_n / Math.max(rho * v * ctx.config.span_m, 1e-6);
  return {
    re,
    xTrFrac,
    cdMinJacobs,
    camoPenalty,
    downwashW,
    dEpsDAlpha,
    gammaMean,
  };
}

function compressibilityMetrics(ctx: LiveContext) {
  const m = Math.min(Math.max(ctx.output.mach, 0.01), 0.94);
  const beta = Math.sqrt(Math.max(1 - m * m, 0.02));
  const cpIncPeak = -0.8;
  const cpPg = cpIncPeak / beta;
  const cpKt =
    cpIncPeak / (beta + ((m * m) / (1 + beta)) * (cpIncPeak / 2));
  const cpLaitone =
    cpIncPeak /
    (beta +
      ((m * m * (1 + 0.2 * m * m)) / (2 * beta)) * cpIncPeak);
  const clLiftAmp = 1 / beta;

  const gamma = 1.4;
  const mCritRef = Math.max(m, 0.25);
  const term =
    (2 / (gamma + 1)) * (1 + ((gamma - 1) / 2) * mCritRef * mCritRef);
  const cpCrit =
    (2 / (gamma * mCritRef * mCritRef)) *
    (Math.pow(term, gamma / (gamma - 1)) - 1);

  const tc = ctx.config.thickness_ratio;
  const cl = ctx.output.cl;
  const mCritShevell =
    0.92748 - 0.24642 * cl + (0.532 * cl - 1.198) * tc;

  const clDesign = 0.4;
  const sweepRad = (ctx.config.sweep_qc_deg * Math.PI) / 180;
  const cosSweep = Math.max(Math.cos(sweepRad), 0.5);
  const mddConv = 0.87 / cosSweep - tc / (cosSweep * cosSweep) - 0.1 * clDesign;
  const mddSc = 0.95 / cosSweep - tc / (cosSweep * cosSweep) - 0.1 * clDesign;

  return {
    m,
    beta,
    cpPg,
    cpKt,
    cpLaitone,
    clLiftAmp,
    cpCrit,
    mCritShevell,
    mddConv,
    mddSc,
  };
}

export const chapter: ChapterDefinition = {
  id: 'chapter-08',
  number: 8,
  part: 'الجزء الثاني · أسس الديناميكا الهوائية (Aerodynamics Foundations)',
  partLabel:
    'الجزء الثاني · أسس الديناميكا الهوائية (Aerodynamics Foundations)',
  kicker: 'الفصل الثامن · تشريح مقطع الجناح (The Anatomy of the Airfoil)',
  title: 'تشريح مقطع الجناح (The Anatomy of the Airfoil)',
  subtitle:
    'من التحليل البُعدي (Dimensional Analysis) وقوانين توليد الرفع (Lift Generation) والطبقة الجدارية (Boundary Layer)، إلى هندسة مقاطع NACA ومعادلاتها وتأثيرات الانضغاطية (Compressibility) ومصفوفة اختيار المقطع (Decision Matrix).',
  readingMinutes: 55,
  objectives: [
    'اشتقاق القوى والعزوم الأيروديناميكية (Aerodynamic Forces & Moments) عبر نظرية باكنغهام (Buckingham’s Π-Theorem)، والتمييز بين المعاملات ثنائية الأبعاد (2D Section Coefficients) وثلاثية الأبعاد (3D Wing Coefficients) وتحويلها بين محور الريح ومحاور الجناح (Normal & Chordwise Forces).',
    'تفسير آليات توليد الرفع (Lift Generation) عبر النظريات الثلاث: كمية الحركة (Momentum Theorem) وبرنولي (Bernoulli) وكوتا-جوكوفسكي (Kutta–Joukowski Circulation)، وفهم دور الطبقة الجدارية (Boundary Layer) وفقاعات الانفصال (Separation Bubbles) ومعيار أوين للانهيار (Owen’s Stall Criterion).',
    'تحليل الخصائص الـ 14 لمقاطع الجناح (Airfoil Properties) وتوزيع معامل الضغط (Pressure Coefficient) وتقنيات الرفع الصفائحي الطبيعي (Natural Laminar Flow, NLF) والمقاطع فوق الحرجة (Supercritical Airfoils) وتراكم الجليد (Ice Accretion).',
    'إتقان تسميات عائلات مقاطع NACA (4-Digit, 5-Digit, 1-Series, 6-Series, 7-Series, 8-Series) وتنفيذ خوارزمية الخطوات السبع لرسم إحداثياتها (Airfoil Plotting Algorithm)، ومقارنة أشهر المقاطع التاريخية والحديثة.',
    'حساب تأثيرات عدد رينولدز (Reynolds Number) والرفارف (Flaps) وخشونة السطح (Surface Roughness) وتصحيحات الانضغاطية (Prandtl–Glauert, Kármán–Tsien, Laitone) وماخ الحرج (Critical Mach Number) وماخ تباعد الكبح (Drag Divergence Mach Number)، ثم بناء مصفوفة قرار هندسية (Decision Matrix) لاختيار المقطع الأمثل.',
  ],
  preset: {
    span_m: 11.0,
    area_m2: 16.17,
    taper_ratio: 0.687,
    sweep_qc_deg: 0.0,
    dihedral_deg: 1.73,
    thickness_ratio: 0.12,
    max_thickness_loc: 0.3,
    cl_max_section: 1.55,
    altitude_m: 2438.4,
    airspeed_ms: 63.0,
    alpha_deg: 3.5,
  },
  scene: {
    overlays: {
      forceVectors: true,
      axes: true,
      liftRibbon: true,
      cgNp: true,
      vlmPanels: true,
    },
    focus: 'wing',
    cameraPreset: 'wing',
  },
  blocks: [
    {
      type: 'dialogue',
      scene: 'أرشيف المكتب الفني — نماذج مقاطع خشبية ومخططات نفق رياح NACA قديمة على الطاولة',
      lines: [
        {
          who: 'م/ هاني رمزي',
          role: 'مهندس مشروع · سنة أولى في المكتب',
          tone: 'junior',
          text: 'مهندسة نيللي، بعد أن حددنا الوزن والمحرك في الفصلين السابقين، حان وقت رسم الجناح (Wing). هل نستخدم NACA 2412 كالعادة أم ننتقل لمقطع صفائحي طبيعي (Natural Laminar Flow, NLF)؟ ولماذا يقول الكتاب إن المقطع ثنائي الأبعاد (2D Airfoil) يولّد رفعاً أعلى بكثير من الجناح الكامل؟',
        },
        {
          who: 'م/ نيللي كريم',
          role: 'مهندسة ديناميكا هوائية',
          tone: 'aero',
          text: 'المقطع ثنائي الأبعاد (2D Airfoil) يمثّل جناحاً لانهائي الباع (Infinite Aspect Ratio) بلا دوامات أطراف (Wingtip Vortices) ولا جريان سفلي مستحث (Downwash). لكن الأهم يا هاني ألا تختار مقطعاً برقم واحد كأقصى معامل رفع (Clmax) فقط؛ انظر لشكل الانهيار (Stall Type)، وحساسية التلوث بالحشرات (Contamination)، ومعامل العزم (Pitching Moment) وعدد ماخ الحرج (Critical Mach Number).',
        },
        {
          who: 'م/ حسن حسني',
          role: 'كبير مهندسي التصميم',
          tone: 'chief',
          text: 'واختيار المقطع لا ينتهي عند نفق الرياح النظيف؛ سنختبر هنا كل معادلات الفصل الثامن حية مع الحلّال: من القوة العمودية والوترية (Normal & Chordwise Forces) والطبقة الجدارية (Boundary Layer)، إلى معادلات إحداثيات NACA ومعادلة كورن لتباعد الكبح (Korn’s Relation)، قبل أن نغلق الاختيار بمصفوفة القرار (Decision Matrix).',
        },
        {
          who: 'طلعت زكريا',
          role: 'مسؤول البوفيه · شاهد عيان على كل تجربة',
          tone: 'cafe',
          text: 'الشاي جاهز — وكما يقولون في عنبر الصيانة: ذبابة صغيرة على الحافة الأمامية (Leading Edge) قد تُفسد سحر الجريان الصفائحي قبل أن يبدأ!',
        },
      ],
    },

    {
      type: 'heading',
      text: '8.1 مقدمة وتشريح القوى الأيروديناميكية (Introduction & Aerodynamic Anatomy)',
      sub: 'كيف يتفاعل الهواء مع المقطع، ولماذا نحول كل القوى إلى معاملات لابعدية (Dimensionless Coefficients)؟',
    },
    {
      type: 'prose',
      html: '<p>عندما يتدفق تيار هوائي بسرعة حرة (Freestream Velocity) <b>V<sub>&infin;</sub></b> حول مقطع جناح (Airfoil)، لا يملك الهواء «ذراعاً ميكانيكية» ليمسك بالجناح إلا عبر وسيلتين فيزيائيتين فقط: <b>قوة الضغط (Pressure Force)</b> التي تؤثر عمودياً (Normal) على كل عنصر سطح، و<b>إجهاد القص اللزج (Viscous Shear Stress, &tau;)</b> الذي يؤثر مماسياً (Tangential) نتيجة الاحتكاك داخل الطبقة الملامسة للسطح. مجموع تكامل هاتين الآليتين على كامل السطح يُنتج <b>المحصلة الأيروديناميكية (Aerodynamic Resultant Force, R)</b> وعزماً دورانياً.</p><p>يتحلل متجه المحصلة <b>R</b> بالنسبة لاتجاه الرياح النسبية (Relative Wind) إلى مركبتين: <b>الرفع (Lift, L)</b> العمودي على اتجاه الجريان، و<b>الكبح أو المقاومة (Drag, D)</b> الموازي لاتجاه الجريان. وللتمييز الصارم في أدبيات الطيران: تُكتب خصائص <b>المقطع ثنائي الأبعاد (2D Airfoil Section)</b> — وهو جناح تخيلي ذو باع لانهائي (Infinite Aspect Ratio) بلا أطراف — بأحرف صغيرة مثل <code>l, d, m</code> ومعاملاتها <code>C<sub>l</sub>, C<sub>d</sub>, C<sub>m</sub></code>، بينما تُكتب خصائص <b>الجناح ثلاثي الأبعاد الكامل (3D Finite Wing)</b> بأحرف كبيرة مثل <code>L, D, M</code> ومعاملاتها <code>C<sub>L</sub>, C<sub>D</sub>, C<sub>M</sub></code>. تبلغ نسبة الرفع إلى الكبح <code>l/d</code> في المقاطع الحديثة أحياناً أكثر من <b>200</b>، وهي أعلى بكثير من أقصى نسبة انزلاق للطائرة الكاملة بسبب كبح الأطراف والهيكل.</p>',
    },

    {
      type: 'heading',
      text: '8.1.2 التحليل البُعدي ونظرية باكنغهام (Dimensional Analysis & Buckingham’s Π-Theorem)',
      sub: 'لماذا يتناسب كل من الرفع والكبح مع كثافة الهواء ومربع السرعة والمساحة المرجعية؟',
    },
    {
      type: 'prose',
      html: '<p>لفهم لماذا تظهر الصيغة الشهيرة للضغط الديناميكي <code>&frac12;&rho;V<sup>2</sup></code> في كل معادلات الطيران، نلجأ إلى <b>نظرية باكنغهام (Buckingham’s &Pi;-Theorem)</b> التي ترسي أن أي معادلة فيزيائية صحيحة يجب أن تكون متجانسة بُعدياً (Dimensionally Homogeneous). الجدول التالي يوضح الكميات الأساسية الخمس (Base Quantities) في الفيزياء التي تتكون منها كل الكميات الأيروديناميكية:</p>',
    },
    {
      type: 'table',
      caption: 'جدول (8-1): الكميات الأساسية الخمس في التحليل البُعدي (Fundamental Quantities in Dimensional Analysis)',
      headers: [
        'الكمية الأساسية (Base Quantity)',
        'الرمز البُعدي (Symbol)',
        'وحدة النظام الدولي (SI Unit)',
        'الوحدة الإمبراطورية (UK/US Unit)',
      ],
      rows: [
        ['الكتلة (Mass)', 'M', 'كيلوغرام (kg)', 'سلج (slug)'],
        ['الطول (Length)', 'L', 'متر (m)', 'قدم (ft)'],
        ['الزمن (Time)', 'T', 'ثانية (s)', 'ثانية (s)'],
        ['درجة الحرارة (Temperature)', 'θ', 'كلفن (K)', 'رانكن (°R)'],
        ['التيار الكهربائي (Electric Current)', 'I', 'أمبير (A)', 'أمبير (A)'],
      ],
    },
    {
      type: 'prose',
      html: '<p>إذا اعتمدت القوة الأيروديناميكية <b>F</b> أساساً على كثافة المائع <b>&rho;</b> (بأبعاد <code>ML<sup>&minus;3</sup></code>)، وسرعة الجريان <b>V</b> (بأبعاد <code>LT<sup>&minus;1</sup></code>)، وطول مميز <b>l</b> (مثل الوتر <code>c</code> بأبعاد <code>L</code>)، فإن كتابة <code>F = k &rho;<sup>a</sup> V<sup>b</sup> l<sup>c</sup></code> ومساواة الأسس بأبعاد القوة <code>MLT<sup>&minus;2</sup></code> تفرض مباشرة <code>a = 1, b = 2, c = 2</code>. أي أن القوة تتناسب حتمياً مع <b>&rho; V<sup>2</sup> l<sup>2</sup></b> (حيث <code>l<sup>2</sup></code> تمثل المساحة المرجعية <code>S</code>). وبإضافة اللزوجة <b>&mu;</b> وسرعة الصوت <b>a<sub>&infin;</sub></b> تنتج مجموعتان لابعديتان حاكمتان هما <b>عدد رينولدز (Reynolds Number, Re)</b> و<b>عدد ماخ (Mach Number, M)</b>.</p>',
    },

    {
      type: 'heading',
      text: '8.1.3 تمثيل القوى والعزوم ومعادلة سميتون التاريخية (Forces, Moments & Smeaton’s Equation)',
      sub: 'من الصيغة الحديثة للمعاملات (2D vs 3D) إلى خطأ معامل سميتون الذي صحّحه الأخوان رايت.',
    },
    {
      type: 'prose',
      html: '<p>نعرّف <b>الضغط الديناميكي (Dynamic Pressure)</b> بالعلاقة <code>q<sub>&infin;</sub> = &frac12;&rho;V<sub>&infin;</sub><sup>2</sup></code>. عندئذٍ تُكتب القوى والعزوم ثنائية الأبعاد لكل وحدة باع (Per Unit Span) باستخدام الوتر المرجعي <code>c</code>، بينما تُكتب نظيراتها ثلاثية الأبعاد للجناح باستخدام المساحة المرجعية <code>S</code> والوتر الهوائي المتوسط <code>c<sub>MGC</sub></code> أو <code>MAC</code>. تاريخياً، قبل الأخوين رايت (Wright Brothers)، اعتمد الرواد على <b>معادلة سميتون للرفع (Smeaton Lift Equation)</b> عام 1759: <code>L = k V<sub>&infin;</sub><sup>2</sup> S C<sub>l</sub></code> حيث كانت السرعة بالأميال في الساعة (mph)، وظن المهندسون طويلاً أن معامل سميتون <code>k<sub>Smeaton</sub> = 0.005</code>، قبل أن يكتشف الأخوان رايت في نفق رياحهما عام 1901 أن القيمة الحقيقية هي <code>0.0033</code> (والقيمة الدقيقة اليوم عند مستوى سطح البحر هي <code>0.00326</code>)، وهو الاكتشاف الذي سمح لهما ببناء جناح يولّد الرفع المطلوب فعلاً للطيران عام 1903!</p>',
    },

    {
      type: 'heading',
      text: '8.1.4 الخصائص الـ 14 لمقطع الجناح وتصنيفاته (Properties of Typical Airfoils)',
      sub: 'تحليل شامل للمنحنيات التجريبية، والرفع الأقصى النظري لـ A.M.O. Smith، وزاوية انعدام الرفع (Zero-Lift AOA).',
    },
    {
      type: 'table',
      caption: 'جدول (8-2): التصنيفات السبعة الرئيسية لمقاطع الجناح وتطبيقاتها (Typical Airfoil Classes)',
      headers: [
        'فئة المقطع (Airfoil Class)',
        'مثال نموذجي (Example)',
        'الخصائص والتطبيق الرئيسي (Characteristics & Primary Use)',
      ],
      rows: [
        ['تقليدي (Conventional)', 'NACA 4415', 'سلوك انهيار متدرج ومفهوم، مناسب لطائرات الطيران العام منخفضة السرعة'],
        ['جريان صفائحي طبيعي (Natural Laminar Flow, NLF)', 'NLF(1)-0414F', 'يحافظ على طبقة جدارية صفائحية حتى 60–70% من الوتر لخفض الكبح الأدنى Cdmin'],
        ['فوق حرج (Supercritical)', 'NASA SC(2)-0714', 'سطح علوي مسطح وتقعر خلفي (Aft Cusp) لتأخير موجات الصدمة عند الطيران عبر الصوتي'],
        ['فوق صوتي (Supersonic)', 'NACA 64A006', 'رفيع جداً وحافة أمامية حادة لتقليل كبح الموجة (Wave Drag) في المقاتلات'],
        ['مقوّس منعكس (Reflexed)', 'TsAGI 12% / Fauvel', 'انحناء علوي قرب الحافة الخلفية يُنتج عزماً موجباً (Cm > 0) للأجنحة الطائرة (Flying Wings)'],
        ['عدد رينولدز منخفض (Low-Re)', 'Verbitsky BE50', 'مصمم للطائرات المسيرة الصغيرة ونماذج RC حيث Re بين 50 ألف و500 ألف'],
        ['مقاطع متدرجة (Kline–Fogleman)', 'KFm-3', 'مقطع بعتبة خلفية لتحسين الرفع عند زوايا كبيرة جداً في النماذج البسيطة رغم ارتفاع الكبح'],
      ],
    },
    {
      type: 'prose',
      html: '<p>يُعرَّف المقطع الهندسي أيضاً بموضع تحميل الانحناء (Camber Loading): فـ<b>التقوّس الأمامي (Front-Loaded Camber)</b> شائع في المقاطع التقليدية منخفضة السرعة، و<b>التقوّس الأوسط (Mid-Loaded Camber)</b> يميّز مقاطع <code>NLF</code>، بينما <b>التقوّس الخلفي (Aft-Loaded Camber)</b> يميّز المقاطع فوق الحرجة. وتتلخص <b>الخصائص الـ 14 القياسية</b> لأي مقطع جناح في: زاوية المواجهة <code>&alpha;</code>، معامل الرفع <code>C<sub>l</sub></code>، أقصى وأدنى معامل رفع (<code>C<sub>lmax</sub></code> و<code>C<sub>lmin</sub></code>)، أقصى رفع نظري — حيث أثبت <b>أ.م.و. سميث (A.M.O. Smith)</b> أن أسطوانة دوارة بتأثير ماغنوس/فليتنر (Flettner Rotor) لها دوران <code>&Gamma; = 2&pi;V<sub>&infin;</sub>d</code> تحقق حداً نظرياً قدره <code>C<sub>lmax</sub> = 4&pi; &approx; 12.57</code> بينما لا يتجاوز المقطع السلبي غير المزوّد بنفخ حدود الـ <code>3</code> — ثم ميل منحنى الرفع <code>C<sub>l&alpha;</sub> &le; 2&pi; &approx; 6.283 rad<sup>&minus;1</sup></code>، وزاوية انعدام الرفع <code>&alpha;<sub>ZL</sub></code>، ومعامل الرفع عند زاوية صفر <code>C<sub>l0</sub></code>، ومعامل الكبح الكلي <code>C<sub>d</sub></code>، وأدنى كبح <code>C<sub>dmin</sub></code> ومعامل الرفع المناظر له <code>C<sub>lmind</sub></code> (أو <code>C<sub>l,opt</sub></code>)، ومعامل عزم الميلان <code>C<sub>m</sub></code>، ونسبة الرفع للكبح <code>C<sub>l</sub>/C<sub>d</sub></code> وأقصاها <code>ld<sub>max</sub></code>، وأخيراً <b>نسبة كفاءة المقطع (Airfoil Efficiency Ratio)</b> <code>C<sub>lmax</sub>/C<sub>dmin</sub></code> التي تحكم مدى السرعات بين الانهيار والانطلاق.</p>',
    },

    {
      type: 'equation',
      block: {
        id: 'eq-linear-lift-zero-aoa',
        title: 'نموذج الرفع الخطي وزاوية انعدام الرفع التقديرية (Linear Lift & Zero-Lift AOA — Eqs. 8-11 to 8-13)',
        tex: String.raw`C_l = C_{l0} + C_{l\alpha}\,\alpha = C_{l\alpha}(\alpha - \alpha_{ZL}), \qquad \alpha_{ZL} \approx K\!\left(\alpha_{dg} - \frac{90}{\pi^2} C_{ldg}\right)\ (\text{deg})`,
        vars: [
          { sym: 'C_{l0}', name: 'معامل الرفع عند زاوية مواجهة صفرية (Zero-AOA Lift Coefficient)', unit: '—' },
          { sym: 'C_{l\\alpha}', name: 'ميل منحنى الرفع للمقطع (Airfoil Lift-Curve Slope, ≤ 2π)', unit: 'rad⁻¹' },
          { sym: '\\alpha_{ZL}', name: 'زاوية انعدام الرفع (Zero-Lift Angle of Attack)', unit: 'deg' },
          { sym: 'K', name: 'ثابت العائلة: 0.93 (4-digit)، 1.08 (5-digit)، 0.74 (6-series)', unit: '—' },
          { sym: 'C_{ldg}', name: 'معامل الرفع التصميمي للمقطع (Design Lift Coefficient)', unit: '—' },
        ],
        note: 'بالنسبة لجناح الطائرة ثلاثي الأبعاد ينخفض الميل من 2π إلى قيمة تعتمد على نسبة الباعية AR. المعادلة التجريبية (8-13) تتيح تقدير زاوية انعدام الرفع بمجرد معرفة رمز NACA وزاوية التصميم المثالية (Ideal AOA).',
        live: (ctx) => {
          const ar = ctx.output.wing.ar;
          const clAlpha2D = 2 * Math.PI;
          const clAlpha3D = ctx.output.cl_alpha_per_rad;
          const cl0Est = 0.22;
          const alphaZlDeg = -(cl0Est / (clAlpha2D * (Math.PI / 180)));
          const alphaZl6Series = 0.74 * (3.0 - (90 / (Math.PI * Math.PI)) * 0.7);
          return {
            substitution: String.raw`C_{L\alpha,\text{3D}} = ${fmt(clAlpha3D, 3)}\ \text{rad}^{-1} \;\;(\text{مقابل } 2\pi = ${fmt(clAlpha2D, 3)}\ \text{rad}^{-1}\text{ للمقطع 2D})`,
            rows: [
              { label: 'الحد النظري الأقصى لميل المقطع (2D Thin Airfoil Slope)', sym: '2\\pi', value: fmt(clAlpha2D, 3), unit: 'rad⁻¹', accent: 'accent' },
              { label: 'ميل منحنى الرفع للجناح 3D الحالي (Solver Lift Slope)', sym: 'C_{L\\alpha}', value: fmt(clAlpha3D, 3), unit: 'rad⁻¹', accent: 'lift' },
              { label: 'نسبة الباعية المؤثرة (Wing Aspect Ratio)', sym: 'AR', value: fmt(ar, 2), unit: '—' },
              { label: 'تقدير زاوية انعدام الرفع لمقطع NACA 2412 (Zero-Lift AOA)', sym: '\\alpha_{ZL}', value: fmt(alphaZlDeg, 2), unit: 'deg' },
              { label: 'تقدير Eq.(8-13) لسلسلة 6 (αdg=3°, Cldg=0.7)', sym: '\\alpha_{ZL,6}', value: fmt(alphaZl6Series, 2), unit: 'deg' },
            ],
          };
        },
      },
    },

    {
      type: 'heading',
      text: '8.1.5 – 8.1.7 معامل الضغط وتوزيعه والقوى العمودية والوترية (Cp Distribution, Normal & Chordwise Forces)',
      sub: 'كيف نقارن الضغط على سطح المقطع عبر معامل الضغط Cp، ولماذا تدفع القوة الوترية الجناح للأمام عند زوايا المواجهة العالية؟',
    },
    {
      type: 'prose',
      html: '<p>يُعرّف <b>معامل الضغط (Pressure Coefficient, C<sub>p</sub>)</b> بأنه فرق الضغط الموضعي عن الضغط الحر مقسوماً على الضغط الديناميكي: <code>C<sub>p</sub> = (p &minus; p<sub>&infin;</sub>)/q<sub>&infin;</sub></code>. في الجريان غير القابل للانضغاط يختصره قانون برنولي إلى <code>C<sub>p</sub> = 1 &minus; (V/V<sub>&infin;</sub>)<sup>2</sup></code>: عند <b>نقطة الركود (Stagnation Point)</b> حيث <code>V = 0</code> تكون القيمة <code>C<sub>p</sub> = +1</code> دائماً، أما على السطح العلوي حيث تتسارع الجسيمات فينخفض الضغط إلى قيم سالبة حادة قد تصل إلى <code>&minus;4</code> أو أكثر (قمّة الضغط أو <b>Suction Peak</b>). في المقاطع التقليدية يحدث <b>أدنى ضغط (Minimum Pressure)</b> قرب 20–30% من الوتر ثم يرتفع الضغط سريعاً (تدرج ضغط عكسي <b>Adverse Pressure Gradient</b>)، بينما تحافظ مقاطع الجريان الصفائحي الطبيعي <b>NLF</b> على شكل «سقف مستوٍ» (Stratford Rooftop) يمدد التدرج الملائم حتى 60–70% من الوتر، مما يخفض احتكاك الجلد بمقدار أربعة أضعاف مقارنة بالطبقة المضطربة!</p><p>وعند تثبيت المقطع داخل هيكل الطائرة، يحتاج مهندس الإنشاءات (Structural Engineer) إلى القوى في محاور الجناح لا في محاور الريح: أي <b>القوة العمودية على الوتر (Normal Force, F<sub>N</sub>)</b> و<b>القوة الموازية للوتر (Chordwise Force, F<sub>C</sub>)</b>. المفاجأة الجميلة في المعادلة (8-18) أن <code>C<sub>c</sub> = C<sub>d</sub> cos&alpha; &minus; C<sub>l</sub> sin&alpha;</code> تصبح سالبة عندما تزيد زاوية المواجهة، أي أن مركبة الرفع تسحب الجناح <b>إلى الأمام (Forward Thrustwise)</b> على طول وتره!</p>',
    },

    {
      type: 'equation',
      block: {
        id: 'eq-forces-normal-chord',
        title: 'القوى ثنائية وثلاثية الأبعاد والقوة العمودية والوترية (Forces, Cp & Normal/Chordwise Transform — Eqs. 8-6, 8-15, 8-18)',
        tex: String.raw`C_p = 1 - \left(\frac{V}{V_\infty}\right)^2, \qquad F_N = q_\infty S\,(C_L\cos\alpha + C_D\sin\alpha), \qquad F_C = q_\infty S\,(C_D\cos\alpha - C_L\sin\alpha)`,
        vars: [
          { sym: 'C_p', name: 'معامل الضغط الموضعي (Local Pressure Coefficient)', unit: '—' },
          { sym: 'q_\\infty', name: 'الضغط الديناميكي الحر (Freestream Dynamic Pressure)', unit: 'Pa' },
          { sym: 'F_N', name: 'القوة العمودية على الوتر (Normal Force to Chord)', unit: 'N' },
          { sym: 'F_C', name: 'القوة الموازية للوتر (+ للخلف، − للأمام) (Chordwise Force)', unit: 'N' },
          { sym: '\\alpha', name: 'زاوية المواجهة (Angle of Attack)', unit: 'deg' },
        ],
        note: 'جرّب تغيير زاوية المواجهة α في المختبر التالي ولاحظ لحظة تحوّل إشارة Fc إلى السالب؛ عندها يتفوّق مركّب الرفع للأمام على مركّب الكبح للخلف في محور الوتر!',
        live: (ctx) => {
          const { cn, cc, fn, fc } = normalChordMetrics(ctx);
          const cpMaxPeakEst = -Math.max(0.4, 1.8 * ctx.output.cl);
          const vMaxRatio = Math.sqrt(1 - cpMaxPeakEst);
          return {
            substitution: String.raw`F_N = ${fmtInt(fn)}\ \text{N}, \quad F_C = ${fmtInt(fc)}\ \text{N} \;\;(\alpha = ${fmt(ctx.flight.alpha_deg, 1)}^\circ)`,
            rows: [
              { label: 'الضغط الديناميكي (Dynamic Pressure)', sym: 'q_\\infty', value: fmtInt(ctx.output.q_pa), unit: 'Pa', accent: 'thrust' },
              { label: 'معامل القوة العمودية (Normal Force Coeff.)', sym: 'C_N', value: fmt(cn, 4), unit: '—', accent: 'lift' },
              { label: 'معامل القوة الوترية (Chordwise Force Coeff.)', sym: 'C_C', value: fmt(cc, 4), unit: '—', accent: cc < 0 ? 'lift' : 'drag' },
              { label: 'القوة العمودية على الوتر (Normal Force)', sym: 'F_N', value: fmtInt(fn), unit: 'N', accent: 'lift' },
              { label: 'القوة الوترية (سالب = سحب للأمام) (Chordwise Force)', sym: 'F_C', value: fmtInt(fc), unit: 'N', accent: fc < 0 ? 'accent' : 'drag' },
              { label: 'سرعة الذروة التقديرية على السطح العلوي (Peak Surface Velocity)', sym: 'V_{\\max}/V_\\infty', value: fmt(vMaxRatio, 2), unit: '—' },
            ],
          };
        },
      },
    },

    {
      type: 'heading',
      text: '8.1.8 مركز الضغط والمركز الأيروديناميكي (Center of Pressure & Aerodynamic Center)',
      sub: 'لماذا يتحرك مركز الضغط مع كل تغيّر في زاوية المواجهة، بينما يثبت العزم حول المركز الأيروديناميكي؟',
    },
    {
      type: 'prose',
      html: '<p>إن القوة العمودية <code>F<sub>N</sub></code> الموزعة على السطح تكافئ رياضياً قوة مركّزة واحدة تقع عند <b>مركز الضغط (Center of Pressure, x<sub>cp</sub>)</b> بحيث ينعدم العزم حولها: <code>x<sub>cp</sub> = m<sub>LE</sub> / f<sub>n</sub></code>. المشكلة أن مع كل تغير في زاوية المواجهة يتبدل توزيع الضغط فيتحرك <code>x<sub>cp</sub></code> بعنف نحو الحافة الأمامية أو نحو ما لا نهاية عندما يقترب الرفع من الصفر! لذلك يفضّل المهندسون <b>المركز الأيروديناميكي (Aerodynamic Center, AC)</b>: النقطة التي يبقى حولها معامل عزم الميلان <code>C<sub>m,ac</sub></code> ثابتاً تقريباً لا يتغير بتغير زاوية المواجهة في المدى الخطي. تقع هذه النقطة في المقاطع دون الصوتية قريباً من <b>ربع الوتر (Quarter-Chord, 0.25c)</b>، وتنتقل في الجريان فوق الصوتي إلى <b>نصف الوتر (0.50c)</b>.</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-aerodynamic-center-moment',
        title: 'نقل عزم الميلان وموقع المركز الأيروديناميكي (Aerodynamic Center & Moment Transfer — Eqs. 8-22, 8-23)',
        tex: String.raw`x_{ac} = \left(0.25 - \frac{C_{m\alpha\,c/4}}{C_{l\alpha}}\right) c, \qquad C_{m\,c/4} = C_{m\,ac} + C_l\left(0.25 - \frac{x_{ac}}{c}\right)`,
        vars: [
          { sym: 'x_{ac}', name: 'المسافة من الحافة الأمامية إلى المركز الأيروديناميكي (AC Location)', unit: 'm' },
          { sym: 'c', name: 'الوتر الهوائي المتوسط للجناح (Mean Aerodynamic Chord, MAC)', unit: 'm' },
          { sym: 'C_{m,ac}', name: 'معامل عزم الميلان حول المركز الأيروديناميكي (Pitching Moment at AC)', unit: '—' },
          { sym: 'C_{m\\alpha}', name: 'مشتقة استقرار العزم بالنسبة لزاوية المواجهة (Moment Slope)', unit: 'rad⁻¹' },
        ],
        note: 'إذا كان المقطع متماثلاً (Symmetric Airfoil) فإن Cm,ac = 0، أما المقاطع المقوسة للأعلى فيكون لها عزم سالب (يميل للغطس بالأنف لأسفل Nose-Down) تتوازن معه مجموعة الذيل الأفقية.',
        live: (ctx) => {
          const mac = ctx.output.wing.mac;
          const xAcWing = ctx.output.wing.x_ac_w;
          const xAcFrac = (xAcWing - ctx.config.x_le_root_m) / Math.max(mac, 0.1);
          const cmTotal = ctx.output.cm;
          const mPitch = ctx.output.q_pa * ctx.config.area_m2 * mac * cmTotal;
          return {
            substitution: String.raw`x_{ac,w} = ${fmt(xAcWing, 3)}\ \text{m}, \quad C_m = ${fmt(cmTotal, 4)}`,
            rows: [
              { label: 'الوتر الهوائي المتوسط (Mean Aerodynamic Chord)', sym: 'MAC', value: fmt(mac, 3), unit: 'm' },
              { label: 'موقع المركز الأيروديناميكي للجناح (Wing AC Position)', sym: 'x_{ac,w}', value: fmt(xAcWing, 3), unit: 'm', accent: 'accent' },
              { label: 'نسبة الموقع إلى الوتر المرجعي (AC / MAC)', sym: 'x_{ac}/c', value: fmt(xAcFrac, 3), unit: '—' },
              { label: 'معامل عزم الميلان الكلي (Total Pitching Moment Coeff.)', sym: 'C_m', value: fmt(cmTotal, 4), unit: '—', accent: cmTotal < 0 ? 'warn' : 'lift' },
              { label: 'عزم الميلان حول مركز الثقل (Pitching Moment)', sym: 'M_{cg}', value: fmtInt(mPitch), unit: 'N·m' },
            ],
          };
        },
      },
    },

    {
      type: 'heading',
      text: '8.1.9 النظريات الثلاث لتوليد الرفع والجريان السفلي المستحث (The Three Theorems of Lift & Downwash)',
      sub: 'لا تناقض بين نيوتن وبرنولي وكوتا-جوكوفسكي؛ إنها ثلاث زوايا للظاهرة الفيزيائية نفسها.',
    },
    {
      type: 'prose',
      html: '<p>لتفسير كيف يولّد الجناح قوة الرفع <b>L</b> دون سحر، يقدّم الفصل الثامن ثلاث صياغات متكاملة وتفسيراً حركياً جزيئياً:</p><ul><li><b>1) نظرية كمية الحركة (Momentum Theorem — نيوتن، Eqs. 8-24 إلى 8-29):</b> يدفع الجناح كتلة هوائية بمعدل تدفق <code>m&#775; = &rho;V<sub>&infin;</sub>S<sub>act</sub></code> إلى الأسفل بسرعة <b>جريان سفلي مستحث (Downwash Velocity, w)</b> فتنشأ قوة رد فعل للأعلى <code>L = m&#775; w</code>. لجناح ذي توزيع رفع إهليلجي على قرص قطره الباع <code>b</code>، يبلغ <code>w = (2 C<sub>L</sub> / &pi; AR) V<sub>&infin;</sub></code>، وتصبح زاوية الانحراف للأسفل <code>&epsilon; = &epsilon;<sub>0</sub> + (&part;&epsilon;/&part;&alpha;)&alpha;</code> حيث <code>&part;&epsilon;/&part;&alpha; = 2C<sub>L&alpha;</sub>/(&pi;AR)</code>.</li><li><b>2) نظرية برنولي (Bernoulli’s Theorem — Eqs. 8-30 إلى 8-31):</b> بما أن الطاقة الكلية ثابتة في خطوط الانسياب غير اللزجة <code>p + &frac12;&rho;V<sup>2</sup> = const</code>، فإن تسارع الهواء فوق السطح العلوي (بفعل انحناء خطوط الانسياب وتأثير الممر الضيق) يولّد انخفاضاً في الضغط يرفع الجناح.</li><li><b>3) نظرية الدوران لكوتا–جوكوفسكي (Kutta–Joukowski Circulation Theorem — Eqs. 8-32 إلى 8-33):</b> يُنمذج الجريان الحقيقي كتراكب بين جريان منتظم ودوران صافي <b>&Gamma; (Circulation)</b> يفرضه <b>شرط كوتا (Kutta Condition)</b> الذي يمنع التفاف الهواء حول الحافة الخلفية الحادة، فتُعطى القوة مباشرة بالمعادلة <code>L = &rho; V<sub>&infin;</sub> &Gamma; b</code>.</li><li><b>4) التناظر الحركي لتساوي الضغط (Kinetic Analogy of Pressure Equalization):</b> على المستوى الجزيئي، تشتعل الجسيمات المصطدمة بالسطح السفلي بضغط وتصادمات أعلى بينما تتمدد فوق السطح العلوي، وتنشأ قوة الرفع مباشرة من فرق زخم تصادم الجزيئات بين السطحين.</li></ul>',
    },

    {
      type: 'equation',
      block: {
        id: 'eq-downwash-circulation',
        title: 'نظرية كمية الحركة والدوران لكوتا–جوكوفسكي (Downwash & Kutta–Joukowski Circulation — Eqs. 8-27 to 8-32)',
        tex: String.raw`w = \frac{2C_L}{\pi\,AR}\,V_\infty, \qquad \frac{\partial \varepsilon}{\partial \alpha} = \frac{2C_{L\alpha}}{\pi\,AR}, \qquad L = \rho_\infty V_\infty \Gamma b`,
        vars: [
          { sym: 'w', name: 'سرعة الجريان السفلي المستحث خلف الجناح (Downwash Speed)', unit: 'm/s' },
          { sym: '\\partial\\varepsilon/\\partial\\alpha', name: 'مشتقة تغيّر زاوية الانحراف عند الذيل (Downwash Gradient)', unit: '—' },
          { sym: '\\Gamma', name: 'شدة الدوران المتوسطة على طول الباع (Mean Wing Circulation)', unit: 'm²/s' },
          { sym: 'b', name: 'باع الجناح الكلي (Wingspan)', unit: 'm' },
        ],
        note: 'زيادة نسبة الباعية AR تخفض سرعة w وزاوية الانحراف ε، وهذا بالضبط سبب انخفاض الكبح المستحث وزيادة كفاءة الجناح كلما طال باعه!',
        live: (ctx) => {
          const { downwashW, dEpsDAlpha, gammaMean } = boundaryLayerMetrics(ctx);
          const epsDeg = (downwashW / Math.max(ctx.flight.airspeed_ms, 1)) * (180 / Math.PI);
          return {
            substitution: String.raw`w = ${fmt(downwashW, 2)}\ \text{m/s}, \quad \Gamma = ${fmt(gammaMean, 2)}\ \text{m}^2/\text{s}`,
            rows: [
              { label: 'سرعة الجريان السفلي المستحث (Downwash Velocity)', sym: 'w', value: fmt(downwashW, 2), unit: 'm/s', accent: 'accent' },
              { label: 'زاوية الانحراف المتوسطة خلف الجناح (Downwash Angle)', sym: '\\varepsilon', value: fmt(epsDeg, 2), unit: 'deg' },
              { label: 'مشتقة الانحراف عند الذيل الأفقي (Downwash Gradient)', sym: '\\partial\\varepsilon/\\partial\\alpha', value: fmt(dEpsDAlpha, 3), unit: '—', accent: 'warn' },
              { label: 'شدة الدوران الكلية لكوتا–جوكوفسكي (Circulation)', sym: '\\Gamma', value: fmt(gammaMean, 2), unit: 'm²/s', accent: 'lift' },
              { label: 'أقصى معامل رفع نظري لـ A.M.O. Smith (الأسطوانة الدوارة)', sym: '4\\pi', value: fmt(4 * Math.PI, 2), unit: '—' },
            ],
          };
        },
      },
    },

    {
      type: 'lab',
      title: 'مختبر (1): القوى العمودية والوترية، والجريان السفلي، والدوران (AOA, Normal/Chordwise & Circulation Lab)',
      intro:
        'غيّر زاوية المواجهة α والسرعة وباع الجناح لتشاهد لحظياً تحوّل القوة الوترية Fc نحو الأمام وانخفاض الجريان السفلي w مع زيادة الباع.',
      params: [
        { key: 'alpha_deg', label: 'زاوية المواجهة (AOA)', symbol: 'α', unit: 'deg', min: -8, max: 18, step: 0.2, decimals: 1 },
        { key: 'airspeed_ms', label: 'السرعة الحقيقية (TAS)', symbol: 'V∞', unit: 'm/s', min: 25, max: 145, step: 1, decimals: 0 },
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 6, max: 22, step: 0.5, decimals: 1 },
        { key: 'area_m2', label: 'مساحة الجناح (Wing Area)', symbol: 'S', unit: 'm²', min: 8, max: 36, step: 0.5, decimals: 1 },
      ],
      note: 'راقب متى ينعكس اتجاه Fc ليشير إلى الأمام، وقارن توزيع الرفع العرضي على الشريط التفاعلي في المشهد.',
    },
    {
      type: 'results',
      title: 'ملخص المختبر (1): القوى المحورية وتأثير الباع',
      metrics: [
        { label: 'الرفع الكلي (Total Lift)', symbol: 'L', unit: 'N', digits: 0, accent: 'lift', value: (ctx) => ctx.output.lift_n },
        { label: 'القوة العمودية (Normal Force)', symbol: 'FN', unit: 'N', digits: 0, accent: 'lift', value: (ctx) => normalChordMetrics(ctx).fn },
        { label: 'القوة الوترية (Chordwise Force)', symbol: 'FC', unit: 'N', digits: 0, accent: 'accent', value: (ctx) => normalChordMetrics(ctx).fc },
        { label: 'شدة الدوران (Mean Circulation)', symbol: 'Γ', unit: 'm²/s', digits: 2, accent: 'thrust', value: (ctx) => boundaryLayerMetrics(ctx).gammaMean },
        { label: 'نسبة الرفع إلى الكبح (Wing L/D)', symbol: 'L/D', unit: '—', digits: 2, accent: 'accent', value: (ctx) => ctx.output.ld_ratio },
      ],
    },
    {
      type: 'chart',
      chart: 'liftDistribution',
      title: 'توزيع معامل الرفع على طول الباع (Spanwise Cl Distribution)',
      caption: 'مقارنة معامل الرفع الموضعي Cl(y) في الجناح ثلاثي الأبعاد بحد الانهيار المقطعي Cl,max.',
    },

    {
      type: 'heading',
      text: '8.1.10 – 8.1.11 الطبقة الجدارية، فقاعات الانفصال، وآليات الانهيار (Boundary Layer, Separation Bubbles & Stall)',
      sub: 'لماذا ينفصل الجريان، وما الفرق بين الانهيار المتدرج من الحافة الخلفية والانهيار العنيف من الحافة الأمامية؟',
    },
    {
      type: 'prose',
      html: '<p>يفرض شرط عدم الانزلاق (No-Slip Condition) توقف جزيئات الهواء الملامسة مباشرة لسطح المقطع (<code>V = 0</code>)، فتتشكل <b>الطبقة الجدارية (Boundary Layer)</b> بسماكة <code>&delta;</code> حيث تصل السرعة إلى 99% من السرعة الخارجية المحلية، ويكون تغير الضغط عمودياً عبرها معدوماً تقريباً (<code>&part;p/&part;y &approx; 0</code>). تتحكم <b>اللزوجة (Viscosity)</b> في احتكاك هذه الطبقة: في السوائل تقل اللزوجة مع الحرارة، أما في الغازات فتزداد اللزوجة مع ارتفاع درجة الحرارة بسبب زيادة تردد التصادمات الجزيئية. تبدأ الطبقة عند الحافة الأمامية <b>صفائحية (Laminar Boundary Layer)</b>، ثم تتحول قرب <code>Re<sub>x</sub> &approx; 5 &times; 10<sup>5</sup></code> إلى <b>طبقة مضطربة (Turbulent Boundary Layer)</b> أسمك وأعلى احتكاكاً، لكنها أغنى بزخم الحركة وبالتالي <b>أكثر مقاومة للانفصال (Flow Separation)</b> أمام تدرج الضغط العكسي.</p><p>يتأثر موقع التحوّل (Transition Point) بتسعة عوامل: (A) تدرج الضغط الملائم مقابل العكسي، (B) خشونة السطح (Surface Roughness)، (C) درجة الاضطراب الحر (Freestream Turbulence)، (D) التسخين أو التبريد الجداري، (E) انضغاطية الجريان، (F) انحناء السطح، (G) زحف الجريان الجانبي (Spanwise Crossflow) في الأجنحة المائلة، (H) التدرج الحاد بالانحناء، (I) الاهتزازات والصوت. وعند أعداد رينولدز المنخفضة (<code>50,000 – 500,000</code> مثل طائرات RC)، ينفصل الجريان الصفائحي مبكراً، ثم يتحول في الهواء إلى مضطرب ويعود ليلتصق بالسطح مكوناً <b>فقاعة انفصال صفائحية (Laminar Separation Bubble)</b> تُسبب كبحاً إضافياً («Bubble Drag») يُعالج بتدرج انتقال (Transition Ramp) أو شريط اضطراب (Trip-Strip).</p><p>أما <b>انهيار المقطع (Airfoil Stall)</b> فيحدث بطريقتين رئيسيتين: <b>(1) انهيار الحافة الخلفية (Trailing-Edge Stall)</b> في المقاطع السميكة (<code>t/c &ge; 0.12</code>) حيث يزحف الانفصال تدريجياً من الخلف للأمام مُنتجاً ذروة منحنى ناعمة ومأمونة (وتوصي قواعد روبرت ريبلت Riblett بجعل ميل الخط الأوسط عند الحافة الأمامية بين 12° و15° لتأمين انهيار مأمون)، و<b>(2) انهيار الحافة الأمامية (Leading-Edge Stall)</b> في المقاطع المتوسطة والرفيعة؛ ويحكمه <b>معيار أوين (Owen’s Criterion, Eq. 8-34)</b> لعدد رينولدز سماكة الإزاحة <code>R<sub>&delta;1</sub> = V&delta;<sub>1</sub>/&nu;</code>: إذا كان <code>R<sub>&delta;1</sub> &ge; 500</code> تتكوّن فقاعة قصيرة (في نطاق <code>0.09 &le; t/c &le; 0.12</code>) تنفجر فجأة وتُسقط الرفع بعنف، أما إذا كان <code>&lt; 500</code> فتتكون فقاعة طويلة (<code>t/c &le; 0.09</code>) تُعطي انهياراً أكثر تدرجاً لكنها تحدّ من أقصى معامل رفع.</p>',
    },

    {
      type: 'equation',
      block: {
        id: 'eq-reynolds-bl-jacobs',
        title: 'عدد رينولدز، طول الطبقة الصفائحية، وكبح جاكوبس الأدنى (Reynolds, Transition & Jacobs VDT — Eq. 8-34 & Table 8-4)',
        tex: String.raw`Re = \frac{\rho_\infty V_\infty c}{\mu_\infty}, \qquad \frac{x_{\text{tr}}}{c} \approx \min\!\left(1,\,\frac{5\times 10^5}{Re}\right), \qquad C_{d\min} \approx k + 0.0056 + 0.01\left(\frac{t}{c}\right) + 0.1\left(\frac{t}{c}\right)^2`,
        vars: [
          { sym: 'Re', name: 'عدد رينولدز للجناح على الوتر المتوسط (Wing Chord Reynolds Number)', unit: '—' },
          { sym: 'x_{\\text{tr}}/c', name: 'نسبة الوتر الصفائحي النظري قبل التحول التلقائي (Natural Transition Fraction)', unit: '—' },
          { sym: 't/c', name: 'نسبة السماكة إلى الوتر (Thickness-to-Chord Ratio)', unit: '—' },
          { sym: 'C_{d\\min}', name: 'أدنى معامل كبح مقطعي لجاكوبس (Jacobs VDT Minimum Drag Coeff.)', unit: '—' },
          { sym: '\\mu_\\infty', name: 'اللزوجة الديناميكية للهواء عند الارتفاع (Dynamic Viscosity)', unit: 'Pa·s' },
        ],
        note: 'ملاحظة جاكوبس في نفق الكثافة المتغيرة (VDT): القيمة k هي مساهمة التقوّس (صفر للمقاطع المتماثلة). كما يضيف طلاء التمويه الخشن (Camouflage Paint) ΔCd = 0.000453 عند Re < 20×10⁶ أو 0.00308 عند Re ≥ 20×10⁶.',
        live: (ctx) => {
          const { re, xTrFrac, cdMinJacobs, camoPenalty } = boundaryLayerMetrics(ctx);
          const reMillions = re / 1e6;
          return {
            substitution: String.raw`Re = ${fmt(reMillions, 2)} \times 10^6, \quad C_{d\min,\text{Jacobs}} = ${fmt(cdMinJacobs, 5)}`,
            rows: [
              { label: 'عدد رينولدز المرجعي (Wing Chord Reynolds Number)', sym: 'Re', value: fmtInt(re), unit: '—', accent: 'thrust' },
              { label: 'طول التحول الصفائحي للوحة مستوية (Flat-Plate Transition)', sym: 'x_{\\text{tr}}/c', value: fmt(xTrFrac * 100, 1), unit: '%', accent: 'accent' },
              { label: 'أدنى كبح مقطعي بتقريب جاكوبس VDT (Jacobs Clean Cdmin)', sym: 'C_{d\\min}', value: fmt(cdMinJacobs, 5), unit: '—', accent: 'drag' },
              { label: 'غرامة خشونة طلاء التمويه (Camouflage Roughness ΔCd)', sym: '\\Delta C_d', value: fmt(camoPenalty, 5), unit: '—', accent: 'warn' },
              { label: 'كفاءة المقطع المرجعية الحالية (Clmax / Cdmin)', sym: 'C_{l\\max}/C_{d\\min}', value: fmt(ctx.config.cl_max_section / cdMinJacobs, 1), unit: '—', accent: 'lift' },
            ],
          };
        },
      },
    },

    {
      type: 'heading',
      text: '8.1.12 – 8.1.14 التلوث الجليدي (Icing)، فهرس رموز المقاطع، وبرامج التحليل والتصميم',
      sub: 'حدود اصطدام القطيرات (Impingement Limits) وتصميم المقاطع المباشر والعكسي عبر Xfoil و AeroFoil.',
    },
    {
      type: 'prose',
      html: '<p>عند الطيران داخل سحب متجمدة فائقة التبريد، تصطدم القطيرات بين <b>حدّي الاصطدام العلوي والسفلي (Upper & Lower Impingement Limits)</b> قرب الحافة الأمامية، مكونةً جليداً صافياً ثنائي القرن (Glaze Horn Ice) أو جليداً خشناً (Rime Ice). في مثال محاكاة ناسا <code>LEWICE</code> لمقطع <code>NACA 64-215</code> عند درجة حرارة <code>&minus;4.75&deg;C</code> وسرعة <code>90 m/s</code> لمدة 45 دقيقة، يتشوه شكل الحافة الأمامية وتنخفض <code>C<sub>lmax</sub></code> بنسبة قد تتجاوز 40% مع قفزة هائلة في الكبح! ولذلك تُصمم أنظمة إزالة الجليد لتغطية حدود الاصطدام المحددة هندسياً.</p><p>لتحليل وتصميم المقاطع اليوم، يستخدم المهندسون إما <b>التصميم المباشر (Direct Design)</b> — إدخال إحداثيات مقطع وحساب <code>C<sub>l</sub>, C<sub>d</sub>, C<sub>m</sub>, C<sub>p</sub></code> وتعديل الشكل يدوياً — أو <b>التصميم العكسي (Inverse Design)</b> الذي يحدد توزيع سرعة/ضغط مستهدفاً ليولّد الحاسوب الإحداثيات تلقائياً. ومن أشهر البرمجيات في هذا المجال <b>Xfoil / XFLR5</b> (لمارك دريلا، يجمع طريقة اللوحات مع الطبقة الجدارية المتكاملة)، و<b>PROFILE / Eppler Code</b>، و<b>AeroFoil</b>، و<b>JavaFoil</b>.</p>',
    },
    {
      type: 'table',
      caption: 'جدول (8-3): أبرز رموز وعائلات المقاطع الهوائية العالمية (Selected Airfoil Designations)',
      headers: [
        'العائلة أو المصمم (Designation / Designer)',
        'مثال مرجعي (Example)',
        'المجال والتطبيق الأساسي (Typical Application)',
      ],
      rows: [
        ['Clark / Gö / RAF', 'Clark Y, Gö 387, RAF-34', 'مقاطع كلاسيكية متينة تاريخياً (سطح سفلي مستوٍ في Clark Y لسهولة التصنيع)'],
        ['Eppler (E) & Wortmann (FX)', 'E387, FX 63-137, FX 66-S-196', 'الطائرات الشراعية (Sailplanes) وأعداد رينولدز المنخفضة والمتوسطة'],
        ['Drela & Selig (SD / S / AG / HT)', 'SD7037, S1223, AG24, HT14', 'الطائرات المسيرة الصغيرة، النماذج التنافسية، والمقاطع عالية الرفع في Low-Re'],
        ['Liebeck (LNV / LA)', 'LNV109A, LA2573A', 'مقاطع محسّنة بنظرية ستراتفورد لتحقيق أعلى رفع ممكن عند انطلاق سلس'],
        ['NASA / NACA', 'NACA 2412, 65₂-415, LS(1)-0417, SC(2)-0714', 'من الطيران العام الخفيف إلى نفاثات النقل عبر الصوتية (Transonic Transport)'],
        ['Riblett (GA)', 'GA 30U-615', 'تصاميم حديثة لتقوّس محسن يزيل الانهيار المفاجئ لمقاطع NACA 230xx'],
        ['TsAGI & Wortmann Reflex', 'TsAGI 12%, Fauvel 14%, MH 45', 'المروحيات والأجنحة الطائرة عديمة الذيل (Tailless / Flying Wings)'],
      ],
    },

    {
      type: 'heading',
      text: '8.2 هندسة المقطع وعائلات NACA (The Geometry of the Airfoil & NACA Families)',
      sub: 'المصطلحات الهندسية الدقيقة، تأثير S-Shaped Cusp، والحافة الخلفية المربعة (Flatback Airfoils)، وفك شيفرات NACA الست.',
    },
    {
      type: 'prose',
      html: '<p>يتحدد أي مقطع جناح تقليدي بخمس لبنات هندسية: <b>الحافة الأمامية (Leading Edge, LE)</b>، و<b>الحافة الخلفية (Trailing Edge, TE)</b>، و<b>خط الوتر (Chordline)</b> المستقيم الواصل بينهما، و<b>الخط الأوسط للتقوّس (Mean Camber Line)</b> الذي ينصف المسافة بين السطح العلوي والسفلي، و<b>توزيع السماكة (Thickness Distribution, t/c)</b> المرسوم عمودياً على خط التقوّس مع نصف قطر الحافة الأمامية (LE Radius). ولا بد من الحذر عند قراءة جداول الإحداثيات: فبعضها يستخدم <b>النقاط المرتبة (Ordered Coordinate Lists)</b> تبدأ من TE علوياً إلى LE ثم تعود إلى TE سفلياً، وبعضها يسرد السطحين بالتوازي، وبعضها يحفظ السماكة والانحناء منفصلين.</p><p>أثبتت تجارب جاكوبس في نفق الكثافة المتغيرة (NACA VDT) قواعد هندسية ذهبية تلخصها النقاط التالية في الجدول (8-4)، كما أضاف التصميم الحديث ظاهرة <b>التقوّر الخلفي (Cusp)</b> — تقعّر السطح السفلي قبل الحافة الخلفية في مقاطع NLF وSupercritical لزيادة الرفع دون رفع الكبح الموجي — وكذلك <b>الحواف الخلفية المربعة (Square / Flatback Trailing Edges)</b> بنوعيها: <b>النوع A (Built-up)</b> الذي يفتح الحافة الخلفية مع بقاء الوتر كاملاً فيرفع <code>C<sub>lmax</sub></code> و<code>ld<sub>max</sub></code> و<code>C<sub>lmax</sub>/C<sub>dmin</sub></code> بتكلفة ضئيلة، و<b>النوع B (Cut-off)</b> الذي يقطع نهاية المقطع فيزيد الكبح الأدنى بوضوح.</p>',
    },
    {
      type: 'table',
      caption: 'جدول (8-4): تأثير المتغيرات الهندسية على خصائص المقطع (Effects of Geometry on Airfoil Characteristics)',
      headers: [
        'الخاصية الأيروديناميكية (Property)',
        'زيادة السماكة (Increasing t/c)',
        'تحريك أقصى تقوّس للأمام (Forward xcamber)',
        'زيادة التقوّس (Increasing ycamber)',
      ],
      rows: [
        ['أقصى معامل رفع (Clmax)', 'يزيد حتى t/c ≈ 0.12–0.14 ثم ينخفض', 'يرفعه (أعلى قيمة قرب 0.15c)', 'يزداد طردياً بوضوح'],
        ['ميل منحنى الرفع (Clα)', 'ينخفض قليلاً عند السماكات الكبيرة', 'تأثير طفيف جداً', 'شبه ثابت في المدى الخطي'],
        ['زاوية انعدام الرفع (αZL)', 'لا تتأثر بالسماكة المتماثلة', 'تصبح أقل سالبية قليلاً', 'تزداد سالبية (رفع أكبر عند α=0°)'],
        ['أدنى كبح مقطعي (Cdmin)', 'يزداد وفق معادلة جاكوبس 0.0056+0.01(t/c)+0.1(t/c)²', 'تأثير صغير', 'يزداد قليلاً لزيادة السرعة القصوى'],
        ['عزم الميلان (Cm,c/4)', 'تأثير ضئيل', 'يصبح أقل سالبية (أنف أقل غطساً)', 'يزداد سالبية (Nose-Down أكبر)'],
        ['عدد ماخ الحرج (Mcrit)', 'ينخفض بشدة (المقاطع الأرفع تصطدم بالصدمة أبكر)', 'يزيد التسرّع الأمامي', 'ينخفض بسبب ذروة السرعة العلوية'],
      ],
    },
    {
      type: 'table',
      caption: 'جدول (8-5): فك شيفرة عائلات مقاطع NACA الست (Decoding the NACA Airfoil Families)',
      headers: [
        'العائلة (NACA Family)',
        'صيغة الرمز (Designation Syntax)',
        'مثال وتفكيك أرقامه (Example Breakdown)',
      ],
      rows: [
        ['السلسلة الرباعية (4-Digit)', 'NACA abcc', 'NACA 4415: أقصى تقوّس 4% من الوتر (a=4)، موقعه عند 40% (b=4)، السماكة 15% (cc=15)'],
        ['السلسلة الخماسية (5-Digit)', 'NACA abcdd', 'NACA 23012: التقوّس 2% وCldg=0.3 (a=2)، أقصى تقوّس عند 3/2×10%=15% (b=3)، 0=عادي / 1=منعكس (c=0)، السماكة 12%'],
        ['سلسلة 1 (1-Series)', 'NACA 1a-bcc', 'NACA 16-212: أدنى ضغط عند 60% للسطح المتماثل (a=6)، معامل الرفع التصميمي Cldg=0.2 (b=2)، السماكة 12% — ممتاز للمراوح'],
        ['سلسلة 6 (6-Series)', 'NACA 6ab-cdd, a=x', 'NACA 65₃-415: أدنى ضغط عند 50% (a=5)، نصف عرض جيب الكبح ±0.3 (b=3)، Cldg=0.4 (c=4)، السماكة 15% (dd=15)؛ اللاحقة A تلغي الـ Cusp'],
        ['سلسلة 7 (7-Series)', 'NACA 7abAcdd', 'NACA 747A315: تدرج ملائم 40% علوي (a=4) و70% سفلي (b=7)، Cldg=0.3، السماكة 15%'],
        ['سلسلة 8 (8-Series)', 'NACA 8abAcdd', 'NACA 835A216: لتطبيقات عبر الصوتية وتجنب انهيار الصدمة (حلت محلها المقاطع فوق الحرجة لاحقاً)'],
      ],
    },

    {
      type: 'heading',
      text: '8.2.8 خوارزمية الخطوات السبع لرسم إحداثيات مقاطع NACA 4-Digit و 5-Digit (Eqs. 8-35 to 8-52)',
      sub: 'الدليل الرياضي الكامل لتوليد الإحداثيات الدقيقة بتوزيع الجيب تمامي (Cosine Spacing) وإغلاق الحافة الخلفية.',
    },
    {
      type: 'steps',
      title: 'خطوات توليد إحداثيات NACA بدقة هندسية (7-Step Plotting Algorithm)',
      items: [
        '<b>1) التوزيع الجيب تمامي (Cosine Spacing — Eqs. 8-35, 8-36):</b> لتكثيف النقاط عند انحناء الحافة الأمامية والحافة الخلفية، تُحسب الزاوية <code>&beta;<sub>i</sub> = (i&pi;)/(N&minus;1)</code> ثم الإحداثي <code>x<sub>i</sub> = &frac12;[1 &minus; cos(&beta;<sub>i</sub>)]</code> أو التوزيع نصف الجيبي عند الحافة الأمامية فقط.',
        '<b>2) توزيع السماكة (Thickness Distribution — Eq. 8-37):</b> تُحسب نصف السماكة <code>y<sub>t</sub>(x) = 5(t/c)[0.2969&radic;x &minus; 0.1260x &minus; 0.3516x<sup>2</sup> + 0.2843x<sup>3</sup> &minus; 0.1015x<sup>4</sup>]</code> (أو المعامل <code>&minus;0.1036</code> بدلاً من <code>&minus;0.1015</code> لإغلاق الحافة الخلفية تماماً عند <code>x=1</code>).',
        '<b>3) إحداثيات الخط الأوسط للتقوّس (Mean Camber Line y<sub>c</sub> — Eqs. 8-38 to 8-44):</b> في السلسلة الرباعية يُقسم المقطع عند <code>p</code> (موقع أقصى تقوّس) إلى قطعيتي مكافئ بدلالة <code>m</code> (أقصى تقوّس). وفي السلسلة الخماسية يُستعان بثوابت الجدول (8-6): <code>(m, k<sub>1</sub>, k<sub>2</sub>/k<sub>1</sub>)</code> سواء للمقطع العادي أو المنعكس (Reflexed).',
        '<b>4) ميل الخط الأوسط dy<sub>c</sub>/dx (Camber Slope — Eqs. 8-45 to 8-50):</b> يُشتق ميل الخط الأوسط تحليلياً لإيجاد زاوية الدوران المحلية للسطح في كل نقطة <code>x<sub>i</sub></code>.',
        '<b>5) زاوية الميل الموضعية &theta; (Eq. 8-51):</b> تُحسب الزاوية العمودية عبر <code>&theta; = tan<sup>&minus;1</sup>(dy<sub>c</sub>/dx)</code>.',
        '<b>6) إحداثيات السطح العلوي (Upper Surface — Eq. 8-52):</b> <code>x<sub>U</sub> = x &minus; y<sub>t</sub> sin&theta;</code> و<code>y<sub>U</sub> = y<sub>c</sub> + y<sub>t</sub> cos&theta;</code>.',
        '<b>7) إحداثيات السطح السفلي (Lower Surface — Eq. 8-52):</b> <code>x<sub>L</sub> = x + y<sub>t</sub> sin&theta;</code> و<code>y<sub>L</sub> = y<sub>c</sub> &minus; y<sub>t</sub> cos&theta;</code>.',
      ],
    },
    {
      type: 'table',
      caption: 'جدول (8-6): ثوابت الخط الأوسط لمقاطع NACA الخماسية القياسية والمنعكسة (5-Digit Mean-Line Constants)',
      headers: [
        'الرمز الوسيط (Mean-Line)',
        'موضع أقصى تقوّس p',
        'ثابت الانعطاف m',
        'ثابت k₁ (عند Cldg = 0.3)',
        'نسبة k₂/k₁ (للمنعكس فقط)',
      ],
      rows: [
        ['210 (غير منعكس — Normal)', '0.05', '0.0580', '361.40', '—'],
        ['220 (غير منعكس — Normal)', '0.10', '0.1260', '51.640', '—'],
        ['230 (الأشهر: 23012 / 23015)', '0.15', '0.2025', '15.957', '—'],
        ['240 (غير منعكس — Normal)', '0.20', '0.2900', '6.643', '—'],
        ['250 (غير منعكس — Normal)', '0.25', '0.3910', '3.230', '—'],
        ['221 (منعكس — Reflexed)', '0.10', '0.1300', '51.990', '0.000764'],
        ['231 (منعكس — Reflexed)', '0.15', '0.2170', '15.793', '0.00677'],
        ['241 (منعكس — Reflexed)', '0.20', '0.3180', '6.520', '0.0303'],
        ['251 (منعكس — Reflexed)', '0.25', '0.4410', '3.191', '0.1355'],
      ],
    },

    {
      type: 'equation',
      block: {
        id: 'eq-naca-geometry-4digit',
        title: 'معادلة سماكة NACA ونصف قطر الحافة الأمامية (NACA Thickness, LE Radius & Rotation — Eqs. 8-37, 8-51, 8-52)',
        tex: String.raw`\frac{y_t}{c} = 5\left(\frac{t}{c}\right)\!\left[0.2969\sqrt{\bar{x}} - 0.1260\bar{x} - 0.3516\bar{x}^2 + 0.2843\bar{x}^3 - 0.1036\bar{x}^4\right], \qquad \frac{r_{LE}}{c} \approx 1.1019\left(\frac{t}{c}\right)^2`,
        vars: [
          { sym: '\\bar{x}', name: 'الموقع اللابعدي على الوتر x/c (0 إلى 1) (Normalized Chordwise Station)', unit: '—' },
          { sym: 'y_t', name: 'نصف سماكة المقطع عند المحطة x̄ (Half-Thickness at Station)', unit: 'm' },
          { sym: 'r_{LE}', name: 'نصف قطر تقوس الحافة الأمامية (Leading-Edge Radius)', unit: 'm' },
          { sym: 't/c', name: 'نسبة السماكة القصوى إلى الوتر (Max Thickness Ratio)', unit: '—' },
        ],
        note: 'الحافة الأمامية المدورة بنصف قطر أكبر (مقاطع أسمك) تسمح باستدارة أسلس للجريان عند زوايا المواجهة العالية فتؤخر انهيار الحافة الأمامية، وتزيد المساحة الداخلية للعارضة وخزان الوقود.',
        live: (ctx) => {
          const mac = ctx.output.wing.mac;
          const tc = ctx.config.thickness_ratio;
          const xAtMax = ctx.config.max_thickness_loc;
          const halfThickAtStation =
            5 *
            tc *
            (0.2969 * Math.sqrt(xAtMax) -
              0.126 * xAtMax -
              0.3516 * Math.pow(xAtMax, 2) +
              0.2843 * Math.pow(xAtMax, 3) -
              0.1036 * Math.pow(xAtMax, 4));
          const maxThicknessMm = tc * mac * 1000;
          const rLeMm = 1.1019 * tc * tc * mac * 1000;
          const sparDepthEstMm = maxThicknessMm * 0.85;
          return {
            substitution: String.raw`t_{\max} = ${fmt(maxThicknessMm, 1)}\ \text{mm}, \quad r_{LE} = ${fmt(rLeMm, 1)}\ \text{mm}\;\;(\text{عند } MAC = ${fmt(mac, 2)}\ \text{m})`,
            rows: [
              { label: 'السماكة المطلقة القصوى للمقطع (Max Section Thickness)', sym: 't_{\\max}', value: fmt(maxThicknessMm, 1), unit: 'mm', accent: 'accent' },
              { label: 'نصف السماكة المحسوب عند موضع الذروة (yt/c at x_max)', sym: '2y_t/c', value: fmt(2 * halfThickAtStation, 4), unit: '—' },
              { label: 'نصف قطر الحافة الأمامية (Leading-Edge Radius)', sym: 'r_{LE}', value: fmt(rLeMm, 1), unit: 'mm', accent: 'lift' },
              { label: 'عمق العارضة الهيكلية التقديري (~85% من السماكة) (Spar Depth)', sym: 'h_{\\text{spar}}', value: fmt(sparDepthEstMm, 1), unit: 'mm', accent: 'warn' },
            ],
          };
        },
      },
    },

    {
      type: 'heading',
      text: '8.2.9 – 8.2.10 مقارنة عائلات NACA والمقاطع العشرة الأشهر في تاريخ الطيران',
      sub: 'جداول (8-7) و (8-8) و (8-9) مع استعراض أبرز 10 مقاطع من Clark Y وجناح Davis إلى Supercritical و Joukowski.',
    },
    {
      type: 'table',
      caption: 'جدول (8-7): مزايا وعيوب عائلات NACA الرئيسية (Pros and Cons of NACA Airfoil Families)',
      headers: [
        'العائلة (Family)',
        'المزايا الرئيسية (Advantages)',
        'العيوب والقيود (Disadvantages)',
      ],
      rows: [
        ['4-Digit (مثل 2412, 4415)', 'انهيار لطيف، حساسية منخفضة لخشونة السطح، بيانات تجريبية غزيرة', 'كبح أدنى أعلى من سلسلة 6، وعدد ماخ حرج منخفض نسبياً'],
        ['5-Digit (مثل 23012, 23015)', 'أعلى Clmax في الفئات التقليدية، وعزم Cm,c/4 صغير جداً يقلل كبح الموازنة', 'انهيار عنيف مفاجئ عند الـ LE ما لم يُعدّل؛ حساسية للخشونة في الفئة الحادة'],
        ['6-Series (مثل 65₂-415)', 'أدنى Cdmin في «جيب الكبح» (Drag Bucket)، نسبة Clmax/Cdmin تصل 430+، وماخ حرج أعلى', 'تدهور الكبح إذا تلوثت الحافة الأمامية؛ تصنيع الجناح بدقة عالية مطلوب للحفاظ على الصفائحية'],
        ['7-Series & 8-Series', 'نطاق صفائحي غير متناظر طويل؛ 8-Series مقاومة مبكرة لعدم استقرار الصدمة', 'تكاليف تصنيع أعلى وتناقص الاستفادة بعد ظهور المقاطع فوق الحرجة الحديثة'],
      ],
    },
    {
      type: 'table',
      caption: 'جدول (8-8) و (8-9) المدمج: مقاطع NACA متميزة ومعيارية (Benchmark NACA Airfoils at Re ≈ 6×10⁶–9×10⁶)',
      headers: [
        'المقطع (Airfoil)',
        'أقصى رفع Clmax',
        'أدنى كبح Cdmin',
        'كفاءة Clmax/Cdmin',
        'زاوية انعدام الرفع αZL (°)',
        'عزم الربع وتر Cm,c/4',
      ],
      rows: [
        ['NACA 0009 (متماثل رفيع)', '1.34', '0.0052', '257.7', '0.0', '0.000'],
        ['NACA 2412 (سيسنا 172/182)', '1.68', '0.0060', '280.0', '-2.1', '-0.050'],
        ['NACA 4412 / 4415 (كلاسيكي شائع)', '1.65', '0.0063', '261.9', '-4.1', '-0.092'],
        ['NACA 23012 (أعلى Clmax تقليدي)', '1.78', '0.0060', '296.7', '-1.2', '-0.014'],
        ['NACA 23015 (سميك وعزم منخفض)', '1.69', '0.0064', '264.1', '-1.1', '-0.008'],
        ['NACA 65₁-006 (أقل Cdmin قياسي)', '0.92', '0.0035', '262.9', '0.0', '0.000'],
        ['NACA 65₂-412 (أعلى كفاءة قياسية)', '1.64', '0.0038', '431.6', '-2.5', '-0.072'],
        ['NACA 65₂-415 (محبوب الطيران العام السريع)', '1.58', '0.0040', '395.0', '-2.7', '-0.070'],
        ['NACA 747A415 (سلسلة 7 متقدمة)', '1.60', '0.0042', '381.0', '-2.6', '-0.068'],
      ],
    },
    {
      type: 'prose',
      html: '<p>إلى جانب جداول NACA، يستعرض القسم (8.2.10) <b>أشهر 10 مقاطع في تاريخ الطيران</b>: (1) <b>Clark Y</b> بسفله المسطح الشهير الذي سمح لبنّائي الثلاثينيات بوضع ميزان الماء عليه مباشرة، (2) <b>USA-35B</b> لموثوقيته في طائرات بايبر كب، (3) <b>NACA 23012</b> الذي يمزج فقاعة LE مع انفصال TE مما يسبب انهياراً حاداً مفاجئاً عند عدم الانتباه، (4) <b>NASA GA(W)-1 / LS(1)-0417</b> بسماكة 17% وحافة أمامية عريضة وتقعر خلفي لتحقيق <code>C<sub>lmax</sub> = 1.64–2.12</code>، (5) <b>جناح ديفيس (Davis Wing)</b> على قاذفة B-24 الذي فاجأ المهندسين بتحقيق <code>ld<sub>max</sub> &gt; 160</code> بفضل انتقال صفائحي مبكر غير متوقع، (6) <b>مقاطع Peaky</b> لبيرسي (Pearcey) لرفع سرعة الصدمة في طائرات مثل C-5A، (7) <b>المقاطع فوق الحرجة (Supercritical Airfoils)</b> لريتشارد ويتكومب (Whitcomb) بحافتها الأمامية الكليلة وسطحها العلوي المسطح وتقوّرها الخلفي، والتي ترفع <code>M<sub>crit</sub></code> من <code>0.67</code> في NACA 64A إلى <code>0.79</code> في SC-13% مع عمق إنشائي مريح، (8) <b>مقاطع جوكوفسكي (Joukowski Airfoils)</b> المشتقة عبر التحويل العقدي المطابق (Conformal Mapping) <code>z = &zeta; + 1/&zeta;</code>، (9) <b>Liebeck LNV109A</b> لأقصى رفع ممكن دون انفصال، و(10) <b>Horten 13% و Fauvel 14%</b> للأجنحة الطائرة المستقرة ذاتياً (<code>C<sub>m</sub> &gt; 0</code>).</p>',
    },

    {
      type: 'lab',
      title: 'مختبر (2): الطبقة الجدارية، السماكة الهندسية، ومعامل الرفع الأقصى للمقطع (Boundary Layer, Thickness & Clmax Lab)',
      intro:
        'استكشف أثر السماكة t/c وموقعها والارتفاع وCl,max المقطعي على عدد رينولدز Re وكبح جاكوبس الأدنى وعمق العارضة وسرعة الانهيار V_stall.',
      params: [
        { key: 'thickness_ratio', label: 'نسبة السماكة للوتر (Thickness Ratio)', symbol: 't/c', unit: '—', min: 0.06, max: 0.24, step: 0.01, decimals: 2 },
        { key: 'max_thickness_loc', label: 'موضع أقصى سماكة (Max Thickness Loc)', symbol: 'x/c', unit: '—', min: 0.15, max: 0.50, step: 0.01, decimals: 2 },
        { key: 'cl_max_section', label: 'أقصى رفع للمقطع (Section Cl,max)', symbol: 'Clmax', unit: '—', min: 0.90, max: 2.40, step: 0.05, decimals: 2 },
        { key: 'altitude_m', label: 'الارتفاع الجوي (Altitude)', symbol: 'h', unit: 'm', min: 0, max: 11000, step: 250, decimals: 0 },
      ],
      note: 'راقب تناقض التصميم الأساسي: زيادة t/c ترفع عمق العارضة الهيكلي ونصف قطر الحافة الأمامية وتُخفض وزن الجناح، لكنها ترفع كبح جاكوبس Cdmin وتخفض عدد ماخ الحرج!',
    },
    {
      type: 'results',
      title: 'ملخص المختبر (2): البنية الجدارية وأداء المقطع',
      metrics: [
        { label: 'عدد رينولدز (Chord Reynolds Number)', symbol: 'Re', unit: '—', digits: 0, accent: 'thrust', value: (ctx) => boundaryLayerMetrics(ctx).re },
        { label: 'كبح جاكوبس الأدنى (Jacobs Cdmin)', symbol: 'Cdmin', unit: '—', digits: 5, accent: 'drag', value: (ctx) => boundaryLayerMetrics(ctx).cdMinJacobs },
        { label: 'سرعة الانهيار ثلاثية الأبعاد (3D Stall Speed)', symbol: 'Vs', unit: 'm/s', digits: 2, accent: 'warn', value: (ctx) => ctx.output.v_stall_ms },
        { label: 'أقصى معامل رفع للجناح (3D Wing CLmax)', symbol: 'CLmax', unit: '—', digits: 2, accent: 'lift', value: (ctx) => ctx.derived.clMax3d },
        { label: 'كتلة الجناح المقدّرة (Estimated Wing Mass)', symbol: 'm_w', unit: 'kg', digits: 1, accent: 'weight', value: (ctx) => ctx.output.weights.m_wing_kg },
      ],
    },
    {
      type: 'chart',
      chart: 'dragPolar',
      title: 'القطبي الكلي للكبح مقابل الرفع (Aircraft Drag Polar CL vs CD)',
      caption: 'يُظهر أثر تغير t/c و Clmax على الكبح الطفيلي والحد الأقصى للرفع والمدى الآمن قبل الانهيار.',
    },

    {
      type: 'heading',
      text: '8.3 خصائص القوى والعزوم، الرفارف، والخشونة، وتأثيرات الانضغاطية (Forces, Devices & Compressibility)',
      sub: 'كيف تتأثر بيانات نفق الرياح بالتقوّس، وRe، والرفارف (Flaps)، والملوثات، وقوانين الانضغاطية وموجات الصدمة؟',
    },
    {
      type: 'prose',
      html: '<p>ترتبط معاملات المقطع في نفق الرياح بالواقع عبر سبعة مؤثرات عملية يفصلها القسم (8.3):</p><ul><li><b>تأثير التقوّس وعدد رينولدز (Camber & Reynolds Number):</b> زيادة التقوّس ترفع <code>C<sub>lmax</sub></code> وتُحرك <code>&alpha;<sub>ZL</sub></code> إلى اليسار لكنها تزيد العزم السالب. أما رفع عدد رينولدز فيقوّي الطبقة الجدارية المضطربة، فيرفع <code>C<sub>lmax</sub></code> ويخفض <code>C<sub>dmin</sub></code> حتى حد التشبع عند <code>Re &approx; 20 &times; 10<sup>6</sup></code>.</li><li><b>الرفارف الخلفية (Trailing-Edge Flaps):</b> انحراف الرفرف للأسفل (<b>TED</b>) يزيد التقوّس الفعال فيرفع <code>C<sub>lmax</sub></code>، بينما تتيح <b>رفارف الكروز (Cruise Flaps)</b> المنحرفة للأعلى بمقدار 1°–10° (<b>TEU</b>) في طائرات مثل الجت السريع والطيران العام تحويل موضع «جيب الكبح» نحو <code>C<sub>l</sub></code> أقل أثناء الانطلاق، بينما يُستخدم انحراف بسيط للأسفل (<b>Climb Flaps</b>) لرفع الكفاءة أثناء الصعود.</li><li><b>الفتحات والشرائح الأمامية (Slots & Slats):</b> تحقن هواءً عالي الضغط من السطح السفلي لإعادة تنشيط الطبقة الجدارية العلوية، فترفع <code>C<sub>lmax</sub></code> وتؤخر زاوية الانهيار <code>&alpha;<sub>stall</sub></code> لتصل إلى 25°–30° دون زيادة العزم كالرفارف.</li><li><b>المُفسدات ومكابح السرعة (Spoilers vs Speed-Brakes):</b> تقطع المُفسدات الرفع وتزيد الكبح لتمكين هبوط حاد أو تحكم في الدوران (Roll)، بينما تضاعف مكابح السرعة الكبح فقط.</li><li><b>خشونة السطح والتلوث (Roughness & Contamination):</b> يكفي ورق صنفرة رقم 320 لتلويث الحافة الأمامية وتدمير الجريان الصفائحي! وتشير اختبارات NACA إلى أن حبيبات بسمك <code>0.004 in</code> (حوالي 0.1 مم) قرب الحافة الأمامية تُحدث معظم الضرر في فقدان الرفع وزيادة الكبح.</li></ul>',
    },
    {
      type: 'prose',
      html: '<p>وعندما ترتفع سرعة الطيران بحيث يتجاوز عدد ماخ <code>M<sub>&infin;</sub> &approx; 0.3</code>، لا يعود الهواء غير قابل للانضغاط (Incompressible)؛ فتتسارع القيم المطلقة لمعامل الضغط السالب وميل منحنى الرفع والعزم وفق ثلاثة تصحيحات شهيرة (المعادلات 8-56 إلى 8-61): <b>براندتل–غلاورت (Prandtl–Glauert)</b> الخطي الأبسط، و<b>كارمان–تسين (Kármán–Tsien)</b> الأدق عند ذروة السرعة العالية، و<b>ليتون (Laitone)</b> الذي يُدخل نسبة الحرارتين النوعيتين <code>&gamma; = 1.4</code>. وعند سرعة حرة تسمى <b>عدد ماخ الحرج (Critical Mach Number, M<sub>crit</sub>)</b> يصل الجريان في أسرع نقطة على السطح العلوي للمقطع إلى سرعة الصوت <code>M<sub>local</sub> = 1.0</code>. وبعدها بـ 0.05 إلى 0.10 ماخ تقريباً تظهر موجة صدمة قوية تسبب انفصال الطبقة الجدارية وقفزة حادة في كبح الموجة (Wave Drag) عند <b>عدد ماخ تباعد الكبح (Drag Divergence Mach Number, M<sub>dd</sub>)</b>؛ وتعرّفه <b>بوينغ (Boeing)</b> عند <code>C<sub>dw</sub> = 0.002</code> (Eq. 8-65)، وتعرّفه <b>دوغلاس (Douglas)</b> عند <code>dC<sub>dw</sub>/dM = 0.10</code> (Eq. 8-66)، بينما تربطه <b>معادلة كورن (Korn’s Relation, Eq. 8-67)</b> مباشرة بسماكة المقطع ومعامل الرفع التصميمي.</p>',
    },

    {
      type: 'equation',
      block: {
        id: 'eq-compressibility-cp',
        title: 'تصحيحات الانضغاطية لمعامل الضغط والرفع (Prandtl–Glauert, Kármán–Tsien & Laitone — Eqs. 8-56 to 8-61)',
        tex: String.raw`C_{p,\text{PG}} = \frac{C_{p,\text{inc}}}{\beta}, \qquad C_{p,\text{KT}} = \frac{C_{p,\text{inc}}}{\beta + \frac{M_\infty^2}{1+\beta}\frac{C_{p,\text{inc}}}{2}}, \qquad C_l = \frac{C_{l,\text{inc}}}{\beta}, \quad \beta = \sqrt{1 - M_\infty^2}`,
        vars: [
          { sym: 'M_\\infty', name: 'عدد ماخ للطيران الحر (Freestream Mach Number)', unit: '—' },
          { sym: '\\beta', name: 'عامل براندتل–غلاورت (Prandtl–Glauert Factor)', unit: '—' },
          { sym: 'C_{p,\\text{PG}}', name: 'معامل الضغط بتصحيح براندتل–غلاورت (عند قيمة مرجعية Cp,inc = −0.80)', unit: '—' },
          { sym: 'C_{p,\\text{KT}}', name: 'معامل الضغط بتصحيح كارمان–تسين (Kármán–Tsien Corrected Cp)', unit: '—' },
          { sym: 'C_l / C_{l,\\text{inc}}', name: 'معامل تضخيم الرفع بالانضغاطية (Compressible Lift Amplification)', unit: '—' },
        ],
        note: 'كلما اقترب M∞ من النطاق عبر الصوتي (Transonic)، ازداد الفرق بين تصحيح PG البسيط وتصحيح KT و Laitone الأكثر تحفظاً في توقع شدة الضغط السالب.',
        live: (ctx) => {
          const { m, beta, cpPg, cpKt, cpLaitone, clLiftAmp } = compressibilityMetrics(ctx);
          return {
            substitution: String.raw`M_\infty = ${fmt(m, 3)}, \quad \beta = ${fmt(beta, 4)}, \quad \frac{1}{\beta} = ${fmt(clLiftAmp, 3)}`,
            rows: [
              { label: 'عدد ماخ الحالي للطائرة (Current Mach Number)', sym: 'M_\\infty', value: fmt(m, 3), unit: '—', accent: 'thrust' },
              { label: 'معامل التضخيم براندتل–غلاورت (Prandtl–Glauert Factor 1/β)', sym: '1/\\beta', value: fmt(clLiftAmp, 4), unit: '—', accent: 'lift' },
              { label: 'ذروة Cp بتصحيح براندتل–غلاورت (عند Cp,inc = −0.80)', sym: 'C_{p,\\text{PG}}', value: fmt(cpPg, 4), unit: '—' },
              { label: 'ذروة Cp بتصحيح كارمان–تسين (Kármán–Tsien)', sym: 'C_{p,\\text{KT}}', value: fmt(cpKt, 4), unit: '—', accent: 'warn' },
              { label: 'ذروة Cp بتصحيح ليتون (Laitone γ = 1.4)', sym: 'C_{p,\\text{L}}', value: fmt(cpLaitone, 4), unit: '—', accent: 'danger' },
            ],
          };
        },
      },
    },

    {
      type: 'equation',
      block: {
        id: 'eq-mcrit-mdd-korn',
        title: 'عدد ماخ الحرج ومعادلة كورن لتباعد الكبح (Critical Mach, Cp,crit & Korn’s Mdd — Eqs. 8-62, 8-64, 8-67)',
        tex: String.raw`C_{p,\text{crit}} = \frac{2}{\gamma M^2}\!\left\{\left[\frac{2}{1+\gamma}\left(1+\frac{\gamma-1}{2}M^2\right)\right]^{\frac{\gamma}{\gamma-1}} - 1\right\}, \qquad M_{dd} = \frac{\kappa}{\cos\Lambda} - \frac{t/c}{\cos^2\Lambda} - 0.1 C_{ldg}`,
        vars: [
          { sym: 'C_{p,\\text{crit}}', name: 'معامل الضغط الحرج الذي تبلغ عنده السرعة الموضعية M=1', unit: '—' },
          { sym: 'M_{\\text{crit}}', name: 'عدد ماخ الحرج بتقدير شيفل للمقاطع الحديثة (Shevell Eq. 8-64)', unit: '—' },
          { sym: 'M_{dd}', name: 'عدد ماخ تباعد الكبح حسب كورن (Korn’s Drag Divergence Mach)', unit: '—' },
          { sym: '\\kappa', name: 'ثابت تكنولوجيا المقطع (0.87 للتقليدي NACA 6-series، 0.95 لفوق الحرج)', unit: '—' },
          { sym: '\\Lambda', name: 'زاوية ارتداد خط الربع وتر (Quarter-Chord Sweep Angle)', unit: 'deg' },
        ],
        note: 'تعرض معادلة كورن المعممة بالارتداد Λ كيف يرفع استخدام جناح مائل للخلف ومقطع فوق حرج رفيع عدد ماخ تباعد الكبح نحو 0.85+ لطائرات الركاب النفاثة!',
        live: (ctx) => {
          const { m, cpCrit, mCritShevell, mddConv, mddSc } = compressibilityMetrics(ctx);
          const marginMdd = mddSc - m;
          return {
            substitution: String.raw`M_{dd,\text{conv}} = ${fmt(mddConv, 3)}, \quad M_{dd,\text{SC}} = ${fmt(mddSc, 3)} \;\;(\Lambda = ${fmt(ctx.config.sweep_qc_deg, 1)}^\circ,\; t/c = ${fmt(ctx.config.thickness_ratio, 2)})`,
            rows: [
              { label: 'معامل الضغط الحرج عند سرعة الطيران الحالية (Cp,crit at M∞)', sym: 'C_{p,\\text{crit}}', value: fmt(cpCrit, 3), unit: '—', accent: 'warn' },
              { label: 'عدد ماخ الحرج بتقريب شيفل (Shevell Eq. 8-64)', sym: 'M_{\\text{crit}}', value: fmt(mCritShevell, 3), unit: '—', accent: 'accent' },
              { label: 'ماخ تباعد الكبح — مقطع تقليدي (Korn κ = 0.87)', sym: 'M_{dd,\\text{conv}}', value: fmt(mddConv, 3), unit: '—', accent: 'drag' },
              { label: 'ماخ تباعد الكبح — مقطع فوق حرج (Korn κ = 0.95)', sym: 'M_{dd,\\text{SC}}', value: fmt(mddSc, 3), unit: '—', accent: 'lift' },
              { label: 'هامش الأمان دون تباعد الكبح فوق الحرج (Margin to Mdd,SC)', sym: '\\Delta M_{dd}', value: fmt(marginMdd, 3), unit: '—', accent: marginMdd > 0.15 ? 'lift' : 'danger' },
            ],
          };
        },
      },
    },

    {
      type: 'table',
      caption: 'جدول (8-11): معامل k في تقريب سفورزا (Sforza Eq. 8-63: Mcrit ≈ 0.86 − k·(t/c)/0.06 للمقاطع المتماثلة)',
      headers: [
        'فئة المقطع المتماثل (Airfoil Family)',
        'قيمة الثابت k',
        'ماخ الحرج لمقطع بسماكة 6% (Mcrit @ t/c=0.06)',
        'ماخ الحرج لمقطع بسماكة 12% (Mcrit @ t/c=0.12)',
      ],
      rows: [
        ['NACA 63-0xx', '0.050', '0.810', '0.760'],
        ['NACA 64-0xx', '0.060', '0.800', '0.740'],
        ['NACA 65-0xx', '0.065', '0.795', '0.730'],
        ['NACA 66-0xx (الأمثل)', '0.045 – 0.050', '0.810 – 0.815', '0.760 – 0.770'],
        ['NACA 00xx (4-Digit)', '0.095', '0.765', '0.670'],
      ],
    },

    {
      type: 'lab',
      title: 'مختبر (3): الانضغاطية العالية، ماخ الحرج، ومعادلة كورن (Compressibility, Mcrit & Korn Mdd Lab)',
      intro:
        'ارفع السرعة الجوية والارتفاع (حيث تنخفض سرعة الصوت فيزداد عدد ماخ M∞) وعدّل زاوية الارتداد Λ والسماكة t/c لدراسة اقتراب الطائرة من تباعد الكبح.',
      params: [
        { key: 'airspeed_ms', label: 'السرعة الحقيقية (TAS)', symbol: 'V∞', unit: 'm/s', min: 40, max: 150, step: 2, decimals: 0 },
        { key: 'altitude_m', label: 'الارتفاع الجوي (Altitude)', symbol: 'h', unit: 'm', min: 0, max: 12000, step: 500, decimals: 0 },
        { key: 'thickness_ratio', label: 'نسبة السماكة (Thickness Ratio)', symbol: 't/c', unit: '—', min: 0.06, max: 0.22, step: 0.01, decimals: 2 },
        { key: 'sweep_qc_deg', label: 'ارتداد الربع وتر (Quarter-Chord Sweep)', symbol: 'Λc/4', unit: 'deg', min: -10, max: 40, step: 1, decimals: 0 },
      ],
      note: 'مع أن طائرات الطيران العام المكبسية تطير عند M ≈ 0.2–0.35، إلا أن الجريان الموضعي حول أطراف المروحة (Propeller Tips) وأجنحة طائرات الأعمال النفاثة يصل سريعاً إلى M_crit و M_dd!',
    },
    {
      type: 'results',
      title: 'ملخص المختبر (3): الانضغاطية والارتداد',
      metrics: [
        { label: 'سرعة الصوت عند الارتفاع (Speed of Sound)', symbol: 'a∞', unit: 'm/s', digits: 1, accent: 'thrust', value: (ctx) => ctx.output.atmosphere.a_ms },
        { label: 'عدد ماخ للطيران (Flight Mach Number)', symbol: 'M∞', unit: '—', digits: 3, accent: 'accent', value: (ctx) => ctx.output.mach },
        { label: 'معامل التضخيم براندتل–غلاورت (PG Factor)', symbol: '1/β', unit: '—', digits: 4, accent: 'warn', value: (ctx) => compressibilityMetrics(ctx).clLiftAmp },
        { label: 'كورن — تقليدي (Korn Conventional Mdd)', symbol: 'Mdd,c', unit: '—', digits: 3, accent: 'drag', value: (ctx) => compressibilityMetrics(ctx).mddConv },
        { label: 'كورن — فوق حرج (Korn Supercritical Mdd)', symbol: 'Mdd,sc', unit: '—', digits: 3, accent: 'lift', value: (ctx) => compressibilityMetrics(ctx).mddSc },
      ],
    },
    {
      type: 'chart',
      chart: 'wingPlanform',
      title: 'المسقط الهندسي للجناح وتأثير الارتداد والسماكة (Wing Planform & Sweep)',
      caption: 'يوضح تغير هندسة الجناح المائل عند رفع زاوية الارتداد Λc/4 لتأخير عدد ماخ الحرج.',
    },

    {
      type: 'heading',
      text: '8.3.9 مصفوفة القرار لاختيار المقطع الهندسي الأمثل (Decision Matrix for Airfoil Selection)',
      sub: 'كيف توفق بين 11 معياراً متضارباً وتُقيّم المقاطع رقمياً بدلاً من التخمين؟',
    },
    {
      type: 'prose',
      html: '<p>لا يوجد «أفضل مقطع في العالم» لكل الطائرات؛ بل يوجد المقطع الأنسب لمظروف طيران محدد. يوصي الكتاب بخطوات منهجية تشمل مطابقة معامل الرفع التصميمي على طول الباع مع متطلبات الكروز (<code>C<sub>l,cruise</sub></code>)، وضمان فئة انهيار لطيفة (Class A/B)، وتقليل حساسية التلوث (لئلا يقفز كبح الصعود 20–30% عند التصاق الحشرات)، وتجنب عزم غطس مفرط (<code>C<sub>mc/4</sub></code>) يرفع كبح الموازنة (Trim Drag)، وتوفير عمق إنشائي كافٍ في الجذر (12–18% غالباً) وتناقصه نحو الطرف، وفحص اتصال الجناح بالهيكل (Wing–Fuselage Juncture) وتلاقي <code>ld<sub>max</sub></code> مع سرعة الانطلاق الفعلية.</p>',
    },
    {
      type: 'table',
      caption: 'جدول (8-12): دليل التطابق السريع بين فئة الطائرة وعائلات المقاطع الموصى بها',
      headers: [
        'فئة الطائرة (Aircraft Class)',
        'عائلات المقاطع الموصى بها (Recommended Airfoils)',
        'الأولوية التصميمية (Primary Driver)',
      ],
      rows: [
        ['تدريب ومرافق خفيفة بطيئة (Low-Speed GA / Trainer)', 'NACA 2412, 4412, 4415, Clark Y, USA-35B', 'سلوك انهيار حنون ومفهوم ومقاومة التلوث وتكلفة تصنيع منخفضة'],
        ['طيران عام عالي الأداء (High-Performance Piston GA)', 'NACA 65₂-415, 64₂-415, NLF(1)-0414F, GA(W)-1', 'أدنى Cdmin في الكروز ونسبة كفاءة Clmax/Cdmin عالية جداً'],
        ['نفاثات أعمال ونقل دون صوتي سريع (High-Subsonic Jet)', 'NASA SC(2)-0714, SC(2)-0412, Peaky, NACA 64A-series', 'تأخير عدد ماخ الحرج Mcrit وموجات الصدمة Mdd مع حجم وقود كبير'],
        ['طائرات بهلوانية (Aerobatic Aircraft)', 'NACA 0012, 0015, NACA 63A012 (متماثلة)', 'تساوي أداء الطيران المستقيم والمقلوب وانعدام العزم Cm,ac = 0'],
        ['شراعية ومسيرة متوسطة الارتفاع (Sailplanes & MALE UAV)', 'Wortmann FX 66-S-196, Eppler, Selig/Drela', 'أقصى L/D وحفاظ طويل على الجريان الصفائحي الطبيعي'],
        ['أجنحة طائرة عديمة الذيل (Flying Wings)', 'Horten 13%, Fauvel 14%, NACA 23112, MH 45', 'انحناء منعكس (Reflex Camber) يضمن Cm,ac ≥ 0 للاستقرار الطولي الذاتي'],
      ],
    },
    {
      type: 'table',
      caption: 'جدول (8-13): مثال تطبيقي لمصفوفة القرار لاختيار مقطع طائرة طيران عام سريعة (Decision Matrix Example)',
      headers: [
        'معيار التقييم (Criterion)',
        'الوزن النسبي (Weight)',
        'NACA 65₂-415',
        'NACA 23015',
        'NACA 747A415',
      ],
      rows: [
        ['تطابق معامل الرفع التصميمي (Design Cl Match)', '18%', '9.5', '5.0', '9.5'],
        ['خصائص الانهيار وملاءمته للطيار (Stall Quality)', '16%', '8.5', '2.0 (انهيار حاد)', '8.5'],
        ['حساسية خشونة السطح والملوثات (Roughness)', '14%', '7.5', '6.0', '7.0'],
        ['عزم الميلان وكبح الموازنة (Cm,c/4 & Trim)', '10%', '7.0', '9.5', '7.5'],
        ['عدد ماخ الحرج (Critical Mach Number)', '8%', '9.0', '7.0', '9.0'],
        ['العمق الهيكلي وسعة الوقود (Thickness t/c)', '12%', '9.5', '9.5', '9.5'],
        ['كفاءة المقطع وأقصى رفع/كبح (Clmax/Cdmin & ldmax)', '22%', '9.8', '4.0', '9.5'],
        ['المجموع الموزون النهائي (Weighted Score / 10)', '100%', '9.15 (الفائز)', '4.39', '8.99'],
      ],
    },

    {
      type: 'callout',
      tone: 'success',
      title: 'تمارين ومراجع الفصل الثامن (Exercises & References [1–94])',
      html: '<p>يتضمّن ختام الفصل (ص 315–319) ثلاثة تمارين تطبيقية شاملة ومجموعة من 94 مرجعاً أساسياً (من NACA R-460 و R-824 لجاكوبس وأبوت، إلى أعمال A.M.O. Smith وويتكومب وريبلت وتومكنز ومارك دريلا):</p><ul><li><b>تمرين (1):</b> اشتقاق علاقة التحويل البُعدي وتحديد القوى العمودية والوترية عند زوايا مواجهة مختلفة.</li><li><b>تمرين (2):</b> تطبيق خوارزمية الخطوات السبع لحساب إحداثيات مقطع NACA رباعي وخماسي ومقارنة خصائص السطحين.</li><li><b>تمرين (3):</b> بناء مصفوفة قرار موزونة لاختيار مقطع لطائرة طيران عام بمحرك واحد بالاعتماد على قواعد <code>NACA R-824</code>، وحساب هامش ماخ الحرج وماخ تباعد الكبح.</li></ul>',
    },

    {
      type: 'heading',
      text: 'اختبار الفهم السريع (Knowledge Check)',
      sub: 'أربعة أسئلة تلخص أهم قواعد الفيزياء والهندسة في تشريح مقطع الجناح.',
    },
    {
      type: 'quiz',
      question: 'وفق معادلة القوة الوترية Fc = q S (Cd cos α − Cl sin α)، ماذا يحدث فيزع القوة الوترية (Chordwise Force) عندما ترتفع زاوية المواجهة α في المدى الفعال؟',
      options: [
        'تصبح Fc سالبة، أي أن محصلة الضغط على المقطع تسحب الجناح إلى الأمام على طول الوتر',
        'تبقى موجبة دائماً لأن الكبح أكبر من الرفع عند أي زاوية مواجهة',
        'تختفي تماماً لأنها عمودية على الرفع ولا تعتمد على Cl',
        'تتضاعف نحو الخلف بمقدار مربع جيب الزاوية sin²α',
      ],
      answer: 0,
      explain:
        'عندما يتفوق الحد Cl sin α على الحد Cd cos α تصبح قيمة Cc و Fc سالبة؛ أي إن الضغط المنخفض المائل على السطح العلوي للحافة الأمامية يولّد مركبة سحب أمامية في محور الوتر (مع بقاء الكبح الكلي D في محور الريح موجباً بالطبع).',
    },
    {
      type: 'quiz',
      question: 'ما الفارق الحاسم في سلوك الانهيار (Stall) بين مقطع بسمك 17% (مثل GA(W)-1) ومقطع بسمك 10% وفق معيار أوين (Owen’s Criterion)؟',
      options: [
        'المقطع السميك (≥12%) ينهار تدريجياً من الحافة الخلفية، بينما نطاق 9%–12% عرضة لانفجار فقاعة الحافة الأمامية وانهيار حاد مفاجئ',
        'المقطع الرفيع يمتلك دائماً أكبر Clmax وألطف انهيار ممكن',
        'المقاطع السميكة لا تتأثر بتكوّن الطبقة الجدارية إطلاقاً',
        'معيار أوين يخص فقط الجريان فوق الصوتي عند ماخ > 1.2',
      ],
      answer: 0,
      explain:
        'في المقاطع السميكة يزحف الانفصال من الحافة الخلفية بسلاسة؛ أما في النطاق 0.09 ≤ t/c ≤ 0.12 وعدد رينولدز سماكة الإزاحة Rδ1 ≥ 500، فتنفجر فقاعة الانفصال القصيرة عند الحافة الأمامية مسببةً هبوطاً حاداً في الرفع.',
    },
    {
      type: 'quiz',
      question: 'عند تحليل رمز المقطع NACA 65₂-415 (a = 0.5)، ماذا يمثل الرقم «5» ثم الرقم «2» في الفهرس السفلي؟',
      options: [
        'أدنى ضغط للمقطع المتماثل يقع عند 50% من الوتر، وعرض جيب الكبح (Drag Bucket) يمتد بمقدار ±0.2 حول معامل الرفع التصميمي Cl = 0.4',
        'نسبة السماكة 5% وأقصى تقوّس عند 20% من الوتر',
        'زاوية انعدام الرفع −5° وميل الرفع 2 rad⁻¹',
        'عدد اللوحات الخلفية 5 وسماكة الحافة الأمامية 2%',
      ],
      answer: 0,
      explain:
        'في سلسلة NACA 6-Series يشير الرقم الثاني (5) إلى موضع أدنى ضغط بعشرات النسبة المئوية (0.50c)، والفهرس السفلي (2) يحدد نصف عرض جيب الكبح بعُشر Cl أي 0.4 ± 0.2، وآخر رقمين (15) هما نسبة السماكة 15%.',
    },
    {
      type: 'quiz',
      question: 'حسب معادلة كورن Mdd = κ/cos(Λ) − (t/c)/cos²(Λ) − 0.1 Cldg، ما الذي يُحدث أكبر قفزة في عدد ماخ تباعد الكبح لطائرة نقل نفاثة؟',
      options: [
        'اعتماد مقطع فوق حرج (κ = 0.95 بدلاً من 0.87) مع تقليل t/c واستخدام ارتداد خلفي للجناح (Λ > 0)',
        'زيادة نسبة السماكة إلى 22% مع إبقاء الجناح مستقيماً تماماً (Λ = 0)',
        'زيادة معامل الرفع التصميمي Cldg إلى 1.8',
        'استبدال سطح الألومنيوم بطلاء تمويه خشن عند Re > 20×10⁶',
      ],
      answer: 0,
      explain:
        'رفع عامل التكنولوجيا κ من 0.87 إلى 0.95 (عبر السطح العلوي المسطح والتقوّر الخلفي في المقاطع فوق الحرجة) مع ترشيق t/c وإمالة الجناح للخلف Λ يرفع Mdd مباشرة ليسمح بالطيران الاقتصادي قرب M = 0.80–0.85.',
    },

    {
      type: 'summary',
      points: [
        'تنتقل القوى بين الهواء والجناح عبر الضغط العمودي وإجهاد القص اللزج فقط، وتُصاغ كل المعاملات لابعدياً وفق نظرية باكنغهام مع فصل صارم بين 2D (Cl, Cd, Cm) و3D (CL, CD, CM).',
        'لا تناقض بين نظريات كمية الحركة (Downwash w = 2CL·V∞/(πAR)) وبرنولي وكوتا–جوكوفسكي (L = ρV∞Γb) والتناظر الحركي لتساوي الضغط؛ وكلها تقود لفهم موحد للرفع والمركز الأيروديناميكي.',
        'الطبقة الجدارية تتحول من صفائحية (أقل احتكاكاً بـ 4 أضعاف في مقاطع NLF) إلى مضطربة (أقوى مقاومة للانفصال)، ويحكم معيار أوين ودرجة السماكة t/c طبيعة الانهيار وسلامة الطيران.',
        'تتيح خوارزمية الخطوات السبع توليد إحداثيات NACA بدقة تامة عبر التوزيع الجيب تمامي، بينما تتيح تصحيحات الانضغاطية ومعادلة كورن ضبط السرعة الحرجة وماخ تباعد الكبح.',
        'الاختيار الهندسي السليم للمقطع لا يعتمد على رقم مفرد، بل على مصفوفة قرار موزونة توازن بين جيب الكبح والانهيار والتلوث وعزم الموازنة والعمق الهيكلي وعدد ماخ الحرج.',
      ],
    },
  ],
};
