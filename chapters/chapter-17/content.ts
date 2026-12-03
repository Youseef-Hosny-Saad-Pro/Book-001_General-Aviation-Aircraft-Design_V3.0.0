import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';
import { CAST } from '../../src/content/cast.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-17',
  number: 17,
  part: 'الجزء الخامس · تطبيقات التصميم (Design Applications)',
  partLabel: 'الجزء الخامس · تطبيقات التصميم (Design Applications)',
  kicker: 'الفصل السابع عشر · مقدمة في أداء الطائرات (Performance—Introduction)',
  title: 'مقدمة في أداء الطائرات (Performance—Introduction)',
  subtitle: 'الأساس المنهجي لنظرية الأداء: معادلات الحركة في المستويين الرأسي والأفقي (Equations of Motion)، سياسة التحفظ الهندسي (Performance Padding Policy)، نمذجة الغلاف الجوي القياسي وغير القياسي (Atmospheric Modeling)، نظرية السرعات الجوية (IAS, CAS, EAS, TAS, GS) وV-Speeds، وبناء الغلاف الإنشائي V-n خطوة بخطوة والطائرتين المرجعيتين Cirrus SR22 وLearjet 45.',
  readingMinutes: 50,
  objectives: [
    'فهم تقسيم الرحلة إلى مراحل ومناورات مستقرة وشبه مستقرة ومتسارعة (Steady-State, Quasi-Steady, Accelerated Maneuvers)، وصياغة ميلي لمعادلات الحركة (Miele’s Equations of Motion) في المستويين الرأسي والأفقي، وتطبيق سياسة التحفظ الهندسي (Performance Padding Policy).',
    'تطبيق نموذج الغلاف الجوي القياسي الأمريكي 1976 (U.S. Standard Atmosphere 1976) في طبقة التروبوسفير (Troposphere) لحساب نسب الحرارة والضغط والكثافة (θ, δ, σ)، واستنتاج ارتفاع الضغط (Pressure Altitude h_p) وارتفاع الكثافة (Density Altitude h_ρ)، وإجراء تصحيحات انحراف الحرارة (ΔT_ISA) والرطوبة النسبية (Humidity Correction).',
    'التمييز الدقيق بين منظومات قياس السرعة الجوية (Pitot-Static ASI & PFD) وحساب السرعة المعايرة (CAS) والسرعة المكافئة (EAS) والسرعة الحقيقية (TAS) والسرعة الأرضية (GS) ورقم ماخ (Mach Number) باستخدام العلاقات الانضغاطية الإيزنتروبية (Isentropic Compressible Relations).',
    'إتقان مصطلحات السرعات الحرجة في التصميم والتشغيل (V-Speeds) وفق تشريعات FAA 14 CFR Part 23 مثل V_S, V_A, V_B, V_C, V_D, V_O, V_NO, V_NE, V_BG, V_X, V_Y, V_REF وتحديد مواقعها على منحنيات القدرة والدفع للطائرات المروحية والنفاثة.',
    'إنشاء مخطط الغلاف الإنشائي (V-n Structural Envelope) خطوة بخطوة وفق قواعد 14 CFR §23.321–§23.341: معاملات تحميل المناورة (n_+, n_-) وخطوط الانهيار، بالإضافة إلى غلاف أحمال العواصف الرأسية (Gust Loads) عبر نسبة الكتلة μ_g ومعامل التخفيف K_g.',
  ],
  preset: {
    altitude_m: 2438.4,
    airspeed_ms: 95.0,
    alpha_deg: 1.5,
    span_m: 11.67,
    area_m2: 13.46,
    taper_ratio: 0.72,
    sweep_qc_deg: 2.0,
    thickness_ratio: 0.13,
    max_thickness_loc: 0.38,
    fuselage_length_m: 7.92,
    fuselage_diameter_m: 1.24,
    h_area_m2: 2.32,
    v_area_m2: 1.45,
    max_power_sl_w: 231167,
    prop_efficiency: 0.84,
    payload_mass_kg: 260.0,
    fuel_mass_kg: 165.0,
    retractable_gear: false,
  },
  scene: {
    overlays: { forceVectors: true, axes: true, liftRibbon: true, cgNp: false, vlmPanels: false },
    focus: 'wing',
    cameraPreset: 'perspective',
  },
  blocks: [
    {
      type: 'dialogue',
      scene: 'في مركز عمليات الاختبار الجوي أمام شاشة العرض الأولية للطيران (Primary Flight Display, PFD) وبجوار أنبوب بيتوت ومجسم Cirrus SR22 — بداية الفصل السابع عشر',
      lines: [
        {
          who: CAST.junior.name,
          role: CAST.junior.role,
          tone: 'junior',
          text: 'الآن بعدما نمذجنا دفع المحركات والمراوح في الفصلين 14 و15، وحسبنا مقاومة الطائرة في الفصل 16، هل أصبحنا جاهزين لحساب مسافة الإقلاع ومعدل التسلق والمدى مباشرة؟',
        },
        {
          who: CAST.chief.name,
          role: CAST.chief.role,
          tone: 'chief',
          text: 'قبل أن نغوص في حسابات الإقلاع والتسلق والطواف والهبوط في الفصول الستة القادمة (من 18 إلى 23)، نحتاج إلى ثلاث ركائز أساسية: معادلات الحركة (Equations of Motion) التي تصف الطائرة ككتلة نقطية، ونموذج دقيق للغلاف الجوي (Atmospheric Modeling) مع انحرافات الحرارة والرطوبة، ونظرية السرعات الجوية (Airspeed Theory) لأن السرعة التي يقرؤها الطيار في قمرة القيادة ليست السرعة التي تقطع بها الطائرة الهواء!',
        },
        {
          who: CAST.aero.name,
          role: CAST.aero.role,
          tone: 'aero',
          text: 'وسنبني كذلك الغلاف الإنشائي للطائرة أو مخطط V-n (Structural Envelope) خطوة بخطوة وفق لوائح الطيران 14 CFR Part 23، لنجمع بين حدود المناورة وحدود العواصف الهوائية الرأسية (Vertical Gust Loads) ونحدد السرعات الحرجة مثل V_A وV_C وV_D.',
        },
        {
          who: CAST.cafe.name,
          role: CAST.cafe.role,
          tone: 'cafe',
          text: 'ولا تنسَ قاعدة التسويق والهندسة الذهبية في هذا الفصل: سياسة التحفظ الهندسي (Performance Padding Policy)! لا تعلن أبداً عن أعلى سرعة طواف متفائلة قبل أن يثبتها اختبار الطيران؛ بل أضف هوامش أمان سرية تحمي الشركة والعملاء.',
        },
      ],
    },

    {
      type: 'heading',
      text: '17.1 مقدمة ومعادلات الحركة وسياسة التحفظ الهندسي (Introduction, Equations of Motion & Padding Policy)',
      sub: 'تصنيف المناورات، صياغة ميلي لمعادلات الحركة في المستويين الرأسي والأفقي، وحماية التنبؤات الأولية بهوامش الأمان',
    },
    {
      type: 'prose',
      html: `<p>يمكن تقسيم أي رحلة جوية إلى خمس مراحل واضحة الطبيعة: <strong>الإقلاع (Take-off)</strong>، و<strong>التسلق (Climb)</strong>، و<strong>الطواف (Cruise)</strong>، و<strong>النزول (Descent)</strong>، و<strong>الهبوط (Landing)</strong>. وتتكون كل مرحلة من مراحل فرعية تسمى <strong>مناورات (Maneuvers)</strong> تنقسم إلى ثلاث فئات: <strong>مناورات الحالة المستقرة (Steady-State Maneuvers)</strong> الخالية من التسارع والثابتة زمنياً مثل الطواف والانزلاق المستقر؛ و<strong>المناورات المتسارعة (Accelerated Maneuvers)</strong> مثل الدوران والانقلاب؛ و<strong>المناورات شبه المستقرة (Quasi-Steady Maneuvers)</strong> التي يكون تسارعها ضئيلاً جداً بحيث يمكن معاملتها كحالة مستقرة.</p>
      <p>تعتمد نظرية أداء الطائرات في جوهرها على صياغة <strong>أنجيلو ميلي (Angelo Miele’s Formulation, Eqs. 17-1 &amp; 17-2)</strong> التي تتعامل مع الطائرة ككتلة نقطية (Point Mass) عند مركز الثقل (CG) باستخدام نظام إحداثيات متعامد يتبع مسار الطيران: المحور المماسي (Tangential Axis, $\\mathbf{t}$) باتجاه السرعة $V_\\infty$، والمحور العمودي (Normal Axis, $\\mathbf{n}$)، والمحور الثنائي العمودي (Binormal Axis, $\\mathbf{b} = \\mathbf{t} \\times \\mathbf{n}$). وتُعرَّف الزوايا في المستوى الرأسي بثلاثية: <strong>زاوية الهجوم (Angle of Attack, $\\alpha$)</strong> بين مرجع الجناح ومسار الطيران، و<strong>زاوية مسار الطيران أو التسلق (Flight Path / Climb Angle, $\\gamma$)</strong> بين الأفق ومسار الطيران، و<strong>زاوية الميلان الطولي (Pitch Angle, $\\theta = \\gamma + \\alpha$)</strong>، بالإضافة إلى زاوية انحراف الدفع (Thrust Angle, $\\varepsilon$) ومعدل استهلاك الوقود النوعي للدفع ($c_t$).</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-eom-vertical-horizontal',
        title: 'معادلات الحركة لميلي في المستويين الرأسي والأفقي (Miele’s Equations of Motion, Eqs. 17-1 & 17-2)',
        tex: '\\dot{x} = V_\\infty\\cos\\gamma, \\quad \\dot{h} = V_\\infty\\sin\\gamma, \\quad T\\cos\\varepsilon - D - m(g\\sin\\gamma + \\dot{V}_\\infty) = 0, \\quad T\\sin\\varepsilon + L - m(g\\cos\\gamma + V_\\infty\\dot{\\gamma}) = 0, \\quad (T\\sin\\varepsilon + L)\\sin\\phi = m V_\\infty\\dot{\\psi}',
        vars: [
          { sym: '\\dot{x}, \\dot{h}', name: 'معدل المسافة الأفقية ومعدل التسلق العمودي (Ground Rate & ROC)', unit: 'm/s' },
          { sym: '\\gamma', name: 'زاوية مسار الطيران / التسلق (Flight Path Angle)', unit: 'deg' },
          { sym: '\\theta', name: 'زاوية خطوة الهيكل بالنسبة للأفق (Pitch Attitude θ = γ + α)', unit: 'deg' },
          { sym: '\\phi', name: 'زاوية الانحراف الجانبي في المنعطف المستوي عند 1.3g (Level Bank Angle)', unit: 'deg' },
          { sym: 'R_{\\text{turn}}', name: 'نصف قطر الدوران المستوي عند 1.3g (Turn Radius)', unit: 'm' },
          { sym: '\\dot{m}', name: 'معدل تناقص الكتلة بالاحتراق (Fuel Mass Flow Rate)', unit: 'kg/h' },
        ],
        note: 'لاحظ في الحالة المستقرة غير المتسارعة ($\\dot{V}_\\infty = 0, \\dot{\\gamma} = 0$) ومع زاوية دفع صغيرة ($\\varepsilon \\approx 0$): يساوي التسلق $\\sin\\gamma = (T - D)/W$ ويساوي معدل التسلق $\\text{ROC} = V_\\infty\\sin\\gamma$.',
        live: (ctx) => {
          const V = Math.max(ctx.flight.airspeed_ms, 1);
          const roc = ctx.output.roc_ms;
          const sinGamma = Math.max(-0.95, Math.min(0.95, roc / V));
          const gammaRad = Math.asin(sinGamma);
          const gammaDeg = (gammaRad * 180) / Math.PI;
          const thetaDeg = gammaDeg + ctx.flight.alpha_deg;
          const xDot = V * Math.cos(gammaRad);
          const loadFactor = ctx.derived.loadFactor;
          const bankRefDeg = 40.0; // PFD 1.3g level bank angle reference (~40 deg)
          const bankRad = (bankRefDeg * Math.PI) / 180;
          const g = 9.80665;
          const turnRadiusM = (V * V) / (g * Math.tan(bankRad));
          const fuelFlowKgh = ctx.config.bsfc_kg_per_ws * ctx.output.p_shaft_w * 3600;
          return {
            substitution: `γ = arcsin(${fmt(roc, 2)} / ${fmt(V, 1)}) = ${fmt(gammaDeg, 2)}° | ẋ = ${fmt(xDot, 1)} m/s`,
            rows: [
              { label: 'زاوية مسار الطيران اللحظية (Climb Angle γ)', sym: 'γ', value: fmt(gammaDeg, 2), unit: 'deg', accent: roc >= 0 ? 'thrust' : 'warn' },
              { label: 'زاوية الميلان الكلية (Pitch Attitude θ = γ + α)', sym: 'θ', value: fmt(thetaDeg, 2), unit: 'deg', accent: 'accent' },
              { label: 'معدل المسافة الأفقية / التسلق (ẋ / ḣ)', sym: 'ẋ / ḣ', value: `${fmt(xDot, 1)} / ${fmt(roc, 2)}`, unit: 'm/s', accent: 'lift' },
              { label: 'معامل التحميل الديناميكي (Load Factor n = L/W)', sym: 'n', value: fmt(loadFactor, 2), unit: 'g', accent: loadFactor > 1.3 ? 'warn' : 'lift' },
              { label: 'نصف قطر المنعطف المستوي عند φ=40° (Turn Radius)', sym: 'R_turn', value: fmtInt(turnRadiusM), unit: 'm', accent: 'accent' },
              { label: 'معدل تناقص الكتلة باستهلاك الوقود (Fuel Burn ṁ)', sym: 'ṁ', value: fmt(fuelFlowKgh, 1), unit: 'kg/h', accent: 'weight' },
            ],
          };
        },
      },
    },
    {
      type: 'prose',
      html: `<p>ومن الجانب الإداري والهندسي الحرج، يؤكد الفصل <strong>سياسة التحفظ في إعلان الأداء (Performance Padding Policy, Section 17.1.3)</strong>: البيانات التمهيدية حساسة لأنها غير مضمونة عملياً بعد. فإذا توقع فريق الديناميكا الهوائية سرعة طواف بين $250$ و$275\\text{ KTAS}$، فسيسارع قسم التسويق لبيع الطائرة على أساس $275\\text{ KTAS}$! وإذا لم تحقق الطائرة لاحقاً سوى $260\\text{ KTAS}$، فستتكبد الشركة خسائر مالية وتعويضات باهظة للعملاء. لذلك تفرض القيادة الهندسية عوامل تحفظ سرية (Need-to-know Padding Factors) كما في الجدول 17-1، فضلاً عن توعية العاملين بعدم تسريب انطباعات اختبارات الطيران خارج سياقها (مثل اختبار التسلق عند أقصى وزن وارتفاع كثافة مرتفع وعجلات مفتوحة).</p>`,
    },
    {
      type: 'table',
      caption: 'الجدول 17-1: عوامل التحفظ الهندسي الموصى بها عند إعلان الأداء التمهيدي (Recommended Padding Factors, Table 17-1)',
      headers: [
        'مرحلة الطيران (Performance Phase)',
        'المعامل الهندسي (Parameter)',
        'طائرات الأداء العادي (Normal)',
        'طائرات الأداء العالي (High Performance)',
      ],
      rows: [
        ['السير والإقلاع (Taxi & Take-off)', 'كمية الوقود المستهلكة (Fuel Quantity, lbf)', 'ضرب × 1.25', 'ضرب × 1.50 إلى 1.75'],
        ['الإقلاع (Takeoff)', 'طول مدرج الإقلاع (T-O Field Length)', 'ضرب × 1.10', 'ضرب × 1.10'],
        ['التسلق (Climb)', 'معدل التسلق (Rate-of-Climb, fpm)', 'ضرب × 0.95', 'ضرب × 0.97'],
        ['الطواف (Cruise)', 'سرعة الطواف (Cruising Speed, KTAS)', 'طرح 4 عقد (V_TAS − 4)', 'طرح 6 عقد (V_TAS − 6)'],
        ['النزول (Descent)', 'أقصى نسبة انزلاق (LD_max)', 'ضرب × 0.90', 'ضرب × 0.95'],
        ['الهبوط (Landing)', 'طول مدرج الهبوط (Landing Field Length)', 'ضرب × 1.10', 'ضرب × 1.10'],
        ['المدى (Range)', 'المدى الإجمالي (Total Range, nm)', 'ضرب × 0.96', 'ضرب × 0.98'],
      ],
    },

    {
      type: 'heading',
      text: '17.2 نمذجة الغلاف الجوي القياسي وغير القياسي (Atmospheric Modeling)',
      sub: 'طبقات الغلاف الجوي، النموذج القياسي 1976 في التروبوسفير، ارتفاع الضغط والكثافة، وتصحيحات الحرارة ΔT_ISA والرطوبة',
    },
    {
      type: 'prose',
      html: `<p>تُحدد <strong>نمذجة الغلاف الجوي (Atmospheric Modeling)</strong> أربع خصائص فيزيائية حاكمة لأداء الطائرة: <strong>درجة الحرارة (Temperature, $T$ أو OAT)</strong>، و<strong>الضغط (Pressure, $p$)</strong>، و<strong>الكثافة (Density, $\\rho$)</strong>، و<strong>اللزوجة (Viscosity, $\\mu$)</strong>. وينقسم الغلاف الجوي إلى طبقات متعاقبة أبرزها <strong>التروبوسفير (Troposphere)</strong> من سطح البحر حتى $11\\text{ km}$ ($36,089\\text{ ft}$؛ وقد يمتد إلى $15\\text{ km}$ عند الاستواء) حيث تنشط السحب والرياح وتتناقص الحرارة خطياً بمعدل تناقص قياسي $a = -0.0065\\text{ K/m}$ ($-0.00356616\\ ^\\circ\\text{R/ft}$). وتعمل الطائرات النفاثة التجارية غالباً في <strong>الستراتوسفير السفلي (Lower Stratosphere)</strong> فوق التروبوبوز ($11.5 - 46\\text{ km}$) حيث تثبت درجة الحرارة عند $216.65\\text{ K}$؛ بينما سجلت مقاتلة MiG-25 ارتفاع $37.65\\text{ km}$ وطائرة Helios الشمسية $31.78\\text{ km}$.</p>
      <p>في <strong>النموذج القياسي الأمريكي 1976 (U.S. Standard Atmosphere 1976)</strong> داخل التروبوسفير ($0 \\le h \\le 11,000\\text{ m}$)، تُحسب نسب درجة الحرارة $\\theta$ والضغط $\\delta$ والكثافة $\\sigma$ عبر المعادلات (Eqs. 17-4–17-11):</p>
      <p>$$\\theta \\equiv \\frac{T}{T_0} = 1 - 2.2558\\times 10^{-5}\\, h\\ [\\text{m}], \\qquad \\delta \\equiv \\frac{p}{p_0} = \\theta^{5.2561}, \\qquad \\sigma \\equiv \\frac{\\rho}{\\rho_0} = \\theta^{4.2561} = \\delta^{0.8097}$$</p>
      <p>وعندما تكون نسبة الضغط $\\delta$ أو نسبة الكثافة $\\sigma$ معلومة، نحسب <strong>ارتفاع الضغط (Pressure Altitude, $h_p$)</strong> و<strong>ارتفاع الكثافة (Density Altitude, $h_\\rho$)</strong> بالقدم (Eqs. 17-12–17-13). وفي الأيام غير القياسية، نفرض تساوي ارتفاع الضغط مع الارتفاع الحقيقي ثم نحسب انحراف الحرارة $\\Delta T_{\\text{ISA}} = T_{\\text{amb}} - T_0\\theta$ (Eq. 17-14). في <strong>اليوم الحار (Hot Day, $\\Delta T_{\\text{ISA}} &gt; 0$)</strong> تنخفض الكثافة فترتفع <em>قيمة ارتفاع الكثافة</em> وتتصرف الطائرة وكأنها تحلق في ارتفاع أعلى بكثير مما يضعف التسلق والدفع! والعكس صحيح في اليوم البارد. كما تخفض <strong>الرطوبة النسبية (Relative Humidity, RH)</strong> كثافة الهواء لأن جزيئات بخار الماء ($R_{H_2O} = 461.5\\text{ m}^2/\\text{K}\\cdot\\text{s}^2$) أخف من الأكسجين والنيتروجين وتزيحهما وفق المعادلتين (Eqs. 17-17–17-18).</p>`,
    },
    {
      type: 'table',
      caption: 'الجدول 17-2: تصنيف طبقات الغلاف الجوي وثوابت سطح البحر القياسية (Tables 17-2, 17-3 & 17-4)',
      headers: [
        'الطبقة / الخاصية (Layer / Sea-Level Property)',
        'الارتفاع / القيمة بالنظام الدولي (SI)',
        'الارتفاع / القيمة بالنظام الإمبراطوري (UK)',
        'الخصائص الفيزيائية الحاكمة',
      ],
      rows: [
        ['التروبوسفير (Troposphere)', '0 – 11 km', '0 – 6.8 sm (36,089 ft)', 'تناقص خطي للحرارة: $a = -0.0065\\text{ K/m}$، تركز السحب والطقس.'],
        ['التروبوبوز والستراتوسفير (Tropopause & Stratosphere)', '11 – 46 km', '6.8 – 29 sm', 'حرارة ثابتة في أسفل الستراتوسفير؛ طيران النفاثات التجارية والعليا.'],
        ['الميزوسفير والأيونوسفير والإكسوسفير', '51 – 9600 km', '32 – 6000 sm', 'لا تُستخدم عملياً للطيران الأيروديناميكي التقليدي.'],
        ['الضغط القياسي عند سطح البحر ($p_0$)', '$101,325\\text{ Pa}$ ($1.0132\\times 10^5\\text{ N/m}^2$)', '$2116.2\\text{ lbf/ft}^2$ ($29.92\\text{ in Hg}$)', 'مرجع معايرة عدادات السرعة والارتفاع (ISA S-L).'],
        ['الكثافة ودرجة الحرارة القياسية ($\\rho_0, T_0$)', '$1.225\\text{ kg/m}^3$ و $288.15\\text{ K}$ ($15^\\circ\\text{C}$)', '$0.002378\\text{ slugs/ft}^3$ و $518.67^\\circ\\text{R}$ ($59^\\circ\\text{F}$)', 'مرجع الكثافة النسبية $\\sigma$ وحساب ارتفاع الكثافة.'],
        ['ثابت الغاز للهواء وبخار الماء ($R, R_{H_2O}$)', '$286.9$ و $461.5\\text{ m}^2/(\\text{K}\\cdot\\text{s}^2)$', '$1716$ و $2760\\text{ ft}\\cdot\\text{lbf}/(\\text{slug}\\cdot^\\circ\\text{R})$', 'نسبتهما $1.609$ تفسر نقصان كثافة الهواء الرطب.'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-isa-troposphere-altitudes',
        title: 'نموذج التروبوسفير القياسي 1976: النسب الثلاث وارتفاع الضغط والكثافة (ISA Model, Eqs. 17-4–17-13)',
        tex: '\\theta = 1 - 2.2558\\times 10^{-5} h, \\qquad \\delta = \\theta^{5.2561}, \\qquad \\sigma = \\theta^{4.2561}, \\qquad h_p = 145442\\left(1 - \\delta^{0.19026}\\right)\\text{ ft}, \\qquad h_\\rho = 145442\\left(1 - \\sigma^{0.234957}\\right)\\text{ ft}',
        vars: [
          { sym: '\\theta', name: 'نسبة درجة الحرارة (Temperature Ratio T/T₀)', unit: '—' },
          { sym: '\\delta', name: 'نسبة الضغط الجوي (Pressure Ratio p/p₀)', unit: '—' },
          { sym: '\\sigma', name: 'نسبة كثافة الهواء (Density Ratio ρ/ρ₀)', unit: '—' },
          { sym: 'T, p, \\rho', name: 'درجة الحرارة، الضغط الاستاتيكي، والكثافة', unit: 'K / Pa / kg/m³' },
          { sym: 'h_p, h_\\rho', name: 'ارتفاع الضغط وارتفاع الكثافة القياسي', unit: 'ft (m)' },
        ],
        note: 'فوق $11,000\\text{ m}$ (التروبوبوز)، تثبت درجة الحرارة عند $216.65\\text{ K}$ ويتناقص الضغط والكثافة أسياً حسب نموذج التروبوسفير/الستراتوسفير المدمج في الحلال.',
        live: (ctx) => {
          const atm = ctx.output.atmosphere;
          const theta = atm.T_K / 288.15;
          const delta = atm.P_Pa / 101325;
          const sigma = atm.rho / 1.225;
          const hpFt = 145442 * (1 - Math.pow(delta, 0.19026));
          const hrhoFt = 145442 * (1 - Math.pow(sigma, 0.234957));
          const tCelsius = atm.T_K - 273.15;
          return {
            substitution: `h = ${fmtInt(ctx.flight.altitude_m)} m (${fmtInt(ctx.flight.altitude_m * 3.28084)} ft) → θ = ${fmt(theta, 4)} | δ = ${fmt(delta, 4)} | σ = ${fmt(sigma, 4)}`,
            rows: [
              { label: 'نسبة الحرارة / الضغط / الكثافة (θ / δ / σ)', sym: 'θ / δ / σ', value: `${fmt(theta, 4)} / ${fmt(delta, 4)} / ${fmt(sigma, 4)}`, unit: '—', accent: 'accent' },
              { label: 'درجة الحرارة الخارجية (OAT)', sym: 'T', value: `${fmt(atm.T_K, 2)} K`, unit: `(${fmt(tCelsius, 1)} °C)`, accent: 'accent' },
              { label: 'الضغط الاستاتيكي للجو (Static Pressure)', sym: 'p', value: fmtInt(atm.P_Pa), unit: 'Pa', accent: 'lift' },
              { label: 'كثافة الهواء (Air Density)', sym: 'ρ', value: fmt(atm.rho, 4), unit: 'kg/m³', accent: 'thrust' },
              { label: 'ارتفاع الضغط المكافئ (Pressure Altitude h_p)', sym: 'h_p', value: `${fmtInt(hpFt)} ft`, unit: `(${fmtInt(hpFt * 0.3048)} m)`, accent: 'accent' },
              { label: 'ارتفاع الكثافة المكافئ (Density Altitude h_ρ)', sym: 'h_ρ', value: `${fmtInt(hrhoFt)} ft`, unit: `(${fmtInt(hrhoFt * 0.3048)} m)`, accent: 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-nonstandard-temp-humidity',
        title: 'تصحيح الكثافة لانحراف درجة الحرارة ΔT_ISA والرطوبة النسبية RH (Nonstandard Atmosphere, Eqs. 17-14–17-18)',
        tex: '\\Delta T_{\\text{ISA}} = T_{\\text{amb}} - T_0\\theta, \\qquad \\rho = \\frac{352.6\\,\\theta_{\\text{SI}}^{5.2561}}{T_0\\theta_{\\text{SI}} + \\Delta T_{\\text{ISA}}}, \\qquad x = \\left(\\frac{\\text{RH}}{100}\\right)0.003878\\, e^{0.0656\\,T_{\\text{°C}}}, \\qquad \\rho_{\\text{moist}} = \\rho_{\\text{std}}\\left(\\frac{1 + x}{1 + 1.609x}\\right)',
        vars: [
          { sym: '\\Delta T_{\\text{ISA}}', name: 'انحراف الحرارة عن اليوم القياسي (±16.7°C ≡ ±30°F)', unit: 'K' },
          { sym: '\\rho_{\\text{cold}}', name: 'الكثافة في يوم بارد (ISA − 16.7°C)', unit: 'kg/m³' },
          { sym: '\\rho_{\\text{hot}}', name: 'الكثافة في يوم حار (ISA + 16.7°C)', unit: 'kg/m³' },
          { sym: 'h_{\\rho,\\text{hot}}', name: 'ارتفاع الكثافة الفعلي في اليوم الحار (Hot Day Density Altitude)', unit: 'm' },
          { sym: 'x', name: 'نسبة الرطوبة النوعية عند RH = 80% (Humidity Ratio)', unit: 'kg/kg' },
        ],
        note: 'مثال 17-2 و17-3 من الكتاب: يوم أكثر حرارة بمقدار $+30^\\circ\\text{F}$ ($+16.7\\text{ K}$) يخفض كثافة الهواء بنحو $5.8\\%$ ويرفع ارتفاع الكثافة مئات الأمتار فوق الارتفاع الحقيقي.',
        live: (ctx) => {
          const atm = ctx.output.atmosphere;
          const hM = Math.min(ctx.flight.altitude_m, 11000);
          const thetaSI = 1 - 0.000022558 * hM;
          const tStd = atm.T_K;
          const dT = 16.67; // 30 deg F
          const rhoCold = (atm.P_Pa / (286.9 * Math.max(tStd - dT, 150)));
          const rhoHot = (atm.P_Pa / (286.9 * (tStd + dT)));
          const coldPct = ((rhoCold - atm.rho) / atm.rho) * 100;
          const hotPct = ((rhoHot - atm.rho) / atm.rho) * 100;
          const sigmaHot = rhoHot / 1.225;
          const hRhoHotM = 145442 * 0.3048 * (1 - Math.pow(sigmaHot, 0.234957));
          const tCelsius = tStd - 273.15;
          const x80 = 0.80 * 0.003878 * Math.exp(0.0656 * tCelsius);
          const rhoHumid80 = atm.rho * ((1 + x80) / (1 + 1.609 * x80));
          return {
            substitution: `T_ISA = ${fmt(tCelsius, 1)}°C | ISA−16.7°C → +${fmt(coldPct, 1)}% ρ | ISA+16.7°C → ${fmt(hotPct, 1)}% ρ (h_ρ = ${fmtInt(hRhoHotM)} m)`,
            rows: [
              { label: 'الكثافة في يوم بارد (ISA − 16.7°C / −30°F)', sym: 'ρ_cold', value: `${fmt(rhoCold, 4)} (+${fmt(coldPct, 1)}%)`, unit: 'kg/m³', accent: 'thrust' },
              { label: 'الكثافة في يوم قياسي (ISA Standard)', sym: 'ρ_ISA', value: fmt(atm.rho, 4), unit: 'kg/m³', accent: 'accent' },
              { label: 'الكثافة في يوم حار (ISA + 16.7°C / +30°F)', sym: 'ρ_hot', value: `${fmt(rhoHot, 4)} (${fmt(hotPct, 1)}%)`, unit: 'kg/m³', accent: 'warn' },
              { label: 'ارتفاع الكثافة في اليوم الحار (Hot Density Alt)', sym: 'h_ρ,hot', value: fmtInt(hRhoHotM), unit: 'm', accent: 'danger' },
              { label: 'نسبة الرطوبة عند RH=80% والكثافة الرطبة', sym: 'x / ρ_moist', value: `${fmt(x80, 5)} / ${fmt(rhoHumid80, 4)}`, unit: 'kg/m³', accent: 'accent' },
              { label: 'تحقق من صيغة التروبوسفير (352.6 θ^5.2561 / T)', sym: 'θ_SI', value: fmt(thetaSI, 4), unit: '—', accent: 'accent' },
            ],
          };
        },
      },
    },

    {
      type: 'heading',
      text: '17.3 نظرية السرعات الجوية (Airspeed Theory) والسرعات الحرجة (V-Speeds)',
      sub: 'من أنبوب بيتوت والمنفذ الاستاتيكي إلى التمييز بين IAS وCAS وEAS وTAS وGS وتحليل منحنيات القدرة والدفع',
    },
    {
      type: 'prose',
      html: `<p>يُعد <strong>مؤشر السرعة الجوية (Airspeed Indicator, ASI)</strong> أهم عداد في قمرة القيادة؛ فعلى أساسه يرفع الطيار المقدمة عند الإقلاع، ويحافظ على هامش الأمان فوق الانهيار، ويحقق أقصى معدل أو زاوية تسلق، ويضبط المدى والبقاء. يعتمد العداد على مصدرين للضغط: <strong>أنبوب بيتوت (Pitot Tube)</strong> المواجه للجريان لقياس ضغط الركود (Stagnation Pressure, $p_{\\text{tot}} = p + q_c$)، و<strong>المنفذ الاستاتيكي (Static Port)</strong> المتعامد مع الجريان لقياس الضغط الجوي المحيط $p$. ويُعد اختيار موقع المنفذ الاستاتيكي على جسم الطائرة أصعب بكثير بسبب تشوه الضغط الموضعي بتغير زاوية الهجوم $\\alpha$ والسرعة (Figure 17-8).</p>
      <p>تتدرج سلسلة السرعات الجوية من القمرة حتى الأرض عبر خمس درجات واضحة (Figures 17-9 &amp; 17-11):
      <ol>
        <li><strong>السرعة الجوية المبينة (Indicated Airspeed, $V_{\\text{IAS}}$):</strong> القراءة الخام على العداد، وتتعرض لثلاثة أخطاء: خطأ العداد (Indication Error)، وخطأ الموقع (Position Error)، وخطأ تأخر الضغط العابر (Pressure Lag Error)؛ وتُلزم لوائح 14 CFR §23.1323 ألا يتجاوز الخطأ $3\\%$ أو $5\\text{ knots}$ أيهما أكبر.</li>
        <li><strong>السرعة الجوية المعايرة (Calibrated Airspeed, $V_{\\text{CAS}}$):</strong> هي $V_{\\text{IAS}}$ بعد تصحيح خطأي العداد والموقع: $V_{\\text{CAS}} = V_{\\text{IAS}} + \\Delta V_{\\text{IAS}} = V_{\\text{IAS}}(1 + r)$.</li>
        <li><strong>السرعة الجوية المكافئة (Equivalent Airspeed, $V_{\\text{EAS}}$):</strong> السرعة التي يجب أن تطير بها الطائرة عند سطح البحر القياسي لتوليد نفس الضغط الديناميكي؛ وترتبط بالسرعة المعايرة عبر التصحيح الانضغاطي الإيزنتروبي لضغط الركود $q_c = p[(1 + 0.2 M^2)^{3.5} - 1]$ (Eqs. 17-23–17-25). وتحت ماخ $0.3$ تتقارب $V_{\\text{EAS}} \\approx V_{\\text{CAS}}$، أما عند الارتفاعات والسرعات العالية فتقرأ العدادات $V_{\\text{CAS}}$ أعلى من $V_{\\text{EAS}}$.</li>
        <li><strong>السرعة الجوية الحقيقية (True Airspeed, $V_{\\text{TAS}}$):</strong> السرعة الفعلية لحركة الطائرة بالنسبة لكتلة الهواء، وتحسب بدقة عبر $V_{\\text{TAS}} = V_{\\text{EAS}} / \\sqrt{\\sigma}$ (Eq. 17-30). ففي مثال الكتاب عند 35,000 قدم وبمؤشر $260\\text{ KIAS}$ ($265\\text{ KCAS}$)، تهبط المكافئة إلى $251\\text{ KEAS}$ بينما تقفز الحقيقية إلى $450\\text{ KTAS}$ ($M = 0.782$)!</li>
        <li><strong>السرعة الأرضية (Ground Speed, $V_{\\text{GS}}$):</strong> المحصلة المتجهة للسرعة الحقيقية مع سرعة الرياح: $\\mathbf{V}_{\\text{GS}} = \\mathbf{V}_{\\text{TAS}} + \\mathbf{V}_w$.</li>
      </ol></p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-airspeed-sound-mach-qc',
        title: 'سرعة الصوت، رقم ماخ، ضغط الانضغاط الديناميكي وتحويلات V_TAS ↔ V_EAS ↔ V_CAS (Eqs. 17-19–17-32)',
        tex: 'a = \\sqrt{\\gamma R T}, \\quad q_c = p\\left[(1+0.2M^2)^{3.5}-1\\right], \\quad V_{\\text{EAS}} = V_{\\text{TAS}}\\sqrt{\\sigma}, \\quad V_{\\text{CAS}} = V_{\\text{EAS}}\\sqrt{\\frac{p_0}{p}}\\sqrt{\\frac{\\left(\\frac{q_c}{p_0}+1\\right)^{0.2857}-1}{\\left(\\frac{q_c}{p}+1\\right)^{0.2857}-1}}',
        vars: [
          { sym: 'a', name: 'سرعة الصوت المحلية (Speed of Sound)', unit: 'm/s' },
          { sym: 'M', name: 'رقم ماخ الطيران الحقيقي (Mach Number V_TAS / a)', unit: '—' },
          { sym: 'q_c', name: 'الضغط الديناميكي الانضغاطي الإيزنتروبي (Compressible Impact Pressure)', unit: 'Pa' },
          { sym: 'V_{\\text{TAS}}', name: 'السرعة الجوية الحقيقية (True Airspeed)', unit: 'm/s (KTAS)' },
          { sym: 'V_{\\text{EAS}}', name: 'السرعة الجوية المكافئة عند سطح البحر (Equivalent Airspeed)', unit: 'm/s (KEAS)' },
          { sym: 'V_{\\text{CAS}}', name: 'السرعة المعايرة الانضغاطية على العداد (Calibrated Airspeed)', unit: 'm/s (KCAS)' },
        ],
        note: 'تُحسب $V_{\\text{TAS}}$ هنا من سرعة الطيران المضبوطة في المحاكي ثم تُستنتج $V_{\\text{EAS}}$ و$V_{\\text{CAS}}$ بالعلاقة الإيزنتروبية (Eq. 17-24) مع بيان أثر رياح معاكسة مقدارها 20 عقدة على $V_{\\text{GS}}$.',
        live: (ctx) => {
          const atm = ctx.output.atmosphere;
          const vTas = ctx.flight.airspeed_ms;
          const a = Math.sqrt(1.4 * 286.9 * atm.T_K);
          const M = vTas / a;
          const sigma = atm.rho / 1.225;
          const p0 = 101325;
          const p = atm.P_Pa;
          const qc = p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1);
          const vEas = vTas * Math.sqrt(sigma);
          const termNum = Math.pow(qc / p0 + 1, 1 / 3.5) - 1;
          const termDen = Math.max(Math.pow(qc / p + 1, 1 / 3.5) - 1, 1e-12);
          const vCas = vEas * Math.sqrt(p0 / p) * Math.sqrt(Math.max(termNum, 0) / termDen);
          const msToKt = 1.943844;
          const vGsHead20Kt = Math.max(vTas * msToKt - 20, 0);
          return {
            substitution: `M = ${fmt(vTas, 1)} / ${fmt(a, 1)} = ${fmt(M, 3)} | q_c = ${fmtInt(qc)} Pa (vs q_inc = ${fmtInt(ctx.output.q_pa)} Pa)`,
            rows: [
              { label: 'سرعة الصوت ورقم ماخ (a / M)', sym: 'a / M', value: `${fmt(a, 1)} m/s`, unit: `(M = ${fmt(M, 3)})`, accent: M > 0.3 ? 'warn' : 'accent' },
              { label: 'ضغط الانضغاط الإيزنتروبي (Impact Pressure q_c)', sym: 'q_c', value: fmtInt(qc), unit: 'Pa', accent: 'accent' },
              { label: 'السرعة الحقيقية (True Airspeed)', sym: 'V_TAS', value: `${fmt(vTas, 1)} m/s`, unit: `(${fmt(vTas * msToKt, 1)} KTAS)`, accent: 'lift' },
              { label: 'السرعة المكافئة (Equivalent Airspeed)', sym: 'V_EAS', value: `${fmt(vEas, 1)} m/s`, unit: `(${fmt(vEas * msToKt, 1)} KEAS)`, accent: 'thrust' },
              { label: 'السرعة المعايرة الانضغاطية (Calibrated Airspeed)', sym: 'V_CAS', value: `${fmt(vCas, 1)} m/s`, unit: `(${fmt(vCas * msToKt, 1)} KCAS)`, accent: 'accent' },
              { label: 'السرعة الأرضية مع رياح معاكسة 20 عقدة (GS)', sym: 'V_GS', value: `${fmt(vGsHead20Kt, 1)} KGS`, unit: `(${fmt(vGsHead20Kt / msToKt, 1)} m/s)`, accent: 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي 17-1: مختبر الغلاف الجوي والانضغاطية وتحويل السرعات الجوية (ISA & Airspeed Converter Lab)',
      intro: 'ارفع الارتفاع ($h$) إلى الطبقات العليا (مثلاً $9,000 - 11,500\\text{ m}$) وزد السرعة الحقيقية ($V_{\\text{TAS}}$) لترى كيف تتباعد $V_{\\text{TAS}}$ و$V_{\\text{CAS}}$ و$V_{\\text{EAS}}$ مع انخفاض الكثافة وارتفاع رقم ماخ $M$.',
      params: [
        { key: 'altitude_m', label: 'الارتفاع الجوي (Flight Altitude)', symbol: 'h', unit: 'm', min: 0, max: 11500, step: 250, decimals: 0 },
        { key: 'airspeed_ms', label: 'السرعة الجوية الحقيقية (True Airspeed)', symbol: 'V_TAS', unit: 'm/s', min: 30, max: 150, step: 2, decimals: 0 },
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: 'α', unit: 'deg', min: -4, max: 14, step: 0.5, decimals: 1 },
        { key: 'prop_efficiency', label: 'كفاءة الدفع / المروحة (Prop Efficiency)', symbol: 'η_p', unit: '—', min: 0.55, max: 0.92, step: 0.01, decimals: 2 },
      ],
      note: 'لاحظ من مخطط الغلاف الجوي أنه مع الصعود في التروبوسفير تهبط سرعة الصوت $a$ مع درجة الحرارة مما يرفع رقم ماخ $M$ عند نفس السرعة الحقيقية!',
    },
    {
      type: 'results',
      title: 'مؤشرات الجو والسرعة الآنية',
      metrics: [
        { label: 'سرعة الصوت المحلية (Speed of Sound)', symbol: 'a', unit: 'm/s', digits: 1, accent: 'accent', value: (ctx) => ctx.output.atmosphere.a_ms },
        { label: 'رقم ماخ (Mach Number)', symbol: 'M', unit: '—', digits: 3, accent: 'warn', value: (ctx) => ctx.output.mach },
        { label: 'الضغط الديناميكي (Dynamic Pressure)', symbol: 'q_∞', unit: 'kPa', digits: 2, accent: 'lift', value: (ctx) => ctx.derived.dynamicPressureKpa },
        { label: 'المدى التقديري (Estimated Range)', symbol: 'R', unit: 'km', digits: 0, accent: 'thrust', value: (ctx) => ctx.output.range_km },
      ],
    },
    {
      type: 'chart',
      chart: 'atmosphere',
      title: 'الرسم البياني 17-1: تغير درجة الحرارة والكثافة والضغط وسرعة الصوت في الغلاف الجوي القياسي (ISA Profile)',
      caption: 'يُظهر التغير المتزامن للكثافة والضغط وسرعة الصوت من سطح البحر عبر التروبوبوز ($11\\text{ km}$).',
    },

    {
      type: 'prose',
      html: `<p>ترتبط هندسة الطيران بـ<strong>سرعات تشغيل وتصميم مرجعية (V-Speeds, Section 17.3.3)</strong> تُطبع على أقواس مؤشر السرعة التناظري (أبيض للقلابات، أخضر للتشغيل العادي، أصفر للتحذير الإنشائي، وخط أحمر لعدم التجاوز $V_{NE}$) أو على شريط السرعة الرقمي في شاشة PFD. ويلخص الجدول 17-3 أهم هذه السرعات التنظيمية والتصميمية حسب 14 CFR Part 23 ومواضعها على منحنيات القدرة والدفع في الشكلين (17-12) و(17-13) لطائرات المراوح والنفاثات:</p>`,
    },
    {
      type: 'table',
      caption: 'الجدول 17-3: أهم السرعات الحرجة في تصميم وتشغيل الطائرات (Important V-Speeds, Table 17-5)',
      headers: [
        'الرمز (V-Speed)',
        'الاسم والمفهوم الهندسي (Definition)',
        'المرجع التنظيمي / التصميمي',
      ],
      rows: [
        ['$V_S / V_{S0} / V_{S1}$', 'سرعة الانهيار (Stall Speed): نظيفة ($V_{S1}$)، وبوضع الهبوط ($V_{S0}$)، وعند وزن مرجعي ($V_{SR}$).', '14 CFR §23.49 / §23.335'],
        ['$V_{MC} / V_{MCA} / V_{MCG}$', 'أدنى سرعة تحكم عند تعطل المحرك الحرج (Minimum Control Speed) في الجو أو على الأرض.', '14 CFR §23.149'],
        ['$V_1 / V_R / V_{LOF} / V_2$', 'سرعة قرار الإقلاع ($V_1$)، الدوران ($V_R$)، مغادرة الأرض ($V_{LOF}$)، وأمان الإقلاع عند 35–50 قدم ($V_2$).', '14 CFR §23.51 / §23.57'],
        ['$V_X / V_Y / V_{YSE}$', 'سرعة أفضل زاوية تسلق ($V_X$)، أفضل معدل تسلق ($V_Y$)، وأفضل تسلق بمحرك واحد معطل ($V_{YSE}$).', 'الفصل 19'],
        ['$V_{BG} / V_{ROD\\min} / V_{\\text{car}}$', 'سرعة أفضل انزلاق ($V_{BG}$ عند $LD_{\\max}$)، أقل معدل نزول ($V_{ROD\\min}$)، وسرعة كارسون ($V_{\\text{car}}$).', 'الأشكال 17-12 و17-13'],
        ['$V_A / V_O$', 'سرعة المناورة التصميمية والتشغيلية ($V_A \\le V_S\\sqrt{n_+}$) التي تتحمل انحراف أسطح التحكم بالكامل.', '14 CFR §23.335 / §23.1507'],
        ['$V_B / V_C / V_D$', 'سرعة اختراق العواصف العظمى ($V_B$)، سرعة الطواف التصميمية ($V_C$)، وسرعة الغوص التصميمية ($V_D$).', '14 CFR §23.335'],
        ['$V_{NO} / V_{NE} / V_{MO} / M_{MO}$', 'أقصى سرعة طواف هيكلية ($V_{NO}$)، سرعة عدم التجاوز ($V_{NE}$)، وأقصى سرعة/ماخ تشغيل ($V_{MO}/M_{MO}$).', '14 CFR §23.1505'],
        ['$V_{REF} / V_{FE} / V_H$', 'سرعة عبور عتبة الهبوط ($1.3 V_{S0}$ مدنياً)، أقصى سرعة بقلابات مفتوحة ($V_{FE}$)، وأقصى سرعة أفقية ($V_H$).', '14 CFR §23.73 / الفصول 20 و23'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-vspeeds-performance-envelope',
        title: 'حساب السرعات المرجعية الحية من منحنى القدرة والمقاومة ($V_S, V_{\\text{REF}}, V_{ROD\\min}, V_{BG}, V_{\\text{car}}, V_{\\text{pad}}$)',
        tex: 'V_S = \\sqrt{\\frac{2W}{\\rho S C_{L_{\\max}}}}, \\qquad V_{BG} = \\sqrt{\\frac{2W}{\\rho S}\\sqrt{\\frac{k}{C_{D_0}}}}, \\qquad V_{ROD\\min} = \\frac{V_{BG}}{3^{1/4}} \\approx 0.760\\,V_{BG}, \\qquad V_{\\text{car}} = 3^{1/4}\\, V_{BG} \\approx 1.316\\, V_{BG}',
        vars: [
          { sym: 'V_S', name: 'سرعة الانهيار النظيفة عند الكثافة الحالية (Stalling Speed)', unit: 'm/s (KTAS)' },
          { sym: 'V_{\\text{REF}}', name: 'سرعة الاقتراب المرجعية المدنية (1.3 V_S, Approach Ref)', unit: 'm/s (KTAS)' },
          { sym: 'V_{ROD\\min}', name: 'سرعة أقل قدرة مطلوبة / أقل معدل غوص (Min Power Speed)', unit: 'm/s (KTAS)' },
          { sym: 'V_{BG}', name: 'سرعة أفضل انزلاق وأقصى L/D (Best Glide Speed)', unit: 'm/s (KTAS)' },
          { sym: 'V_{\\text{car}}', name: 'سرعة كارسون المثلى لأقل وقود/زمن (Carson Speed)', unit: 'm/s (KTAS)' },
        ],
        note: 'لاحظ الترتيب الفيزيائي الدقيق الظاهر في الشكل (17-12) لطائرات المراوح: $V_S &lt; V_{ROD\\min} &lt; V_{BG} &lt; V_{\\text{car}}$!',
        live: (ctx) => {
          const rho = Math.max(ctx.output.atmosphere.rho, 0.05);
          const S = Math.max(ctx.config.area_m2, 1);
          const W = ctx.output.weights.weight_n;
          const vs = ctx.output.v_stall_ms;
          const vRef = 1.3 * vs;
          const AR = Math.max(ctx.output.wing.ar, 0.5);
          const e = Math.max(0.55, Math.min(0.92, 1.78 * (1 - 0.045 * Math.pow(AR, 0.68)) - 0.64));
          const k = 1 / (Math.PI * AR * e);
          const cd0 = Math.max(ctx.output.cd0, 0.005);
          const clOpt = Math.sqrt(cd0 / k);
          const vBg = Math.sqrt((2 * W) / (rho * S * clOpt));
          const vRodMin = vBg / Math.pow(3, 0.25);
          const vCarson = vBg * Math.pow(3, 0.25);
          const kt = 1.943844;
          return {
            substitution: `V_S = ${fmt(vs, 1)} m/s | V_RODmin = ${fmt(vRodMin, 1)} | V_BG = ${fmt(vBg, 1)} | V_car = ${fmt(vCarson, 1)} m/s`,
            rows: [
              { label: 'سرعة الانهيار النظيفة (Stall Speed V_S)', sym: 'V_S', value: `${fmt(vs, 1)} m/s`, unit: `(${fmt(vs * kt, 1)} KTAS)`, accent: 'danger' },
              { label: 'سرعة الاقتراب المرجعية (1.3 V_S Reference)', sym: 'V_REF', value: `${fmt(vRef, 1)} m/s`, unit: `(${fmt(vRef * kt, 1)} KTAS)`, accent: 'warn' },
              { label: 'سرعة أقل قدرة مطلوبة / أقل غوص (V_RODmin)', sym: 'V_RODmin', value: `${fmt(vRodMin, 1)} m/s`, unit: `(${fmt(vRodMin * kt, 1)} KTAS)`, accent: 'accent' },
              { label: 'سرعة أفضل انزلاق وأقصى L/D (Best Glide V_BG)', sym: 'V_BG', value: `${fmt(vBg, 1)} m/s`, unit: `(${fmt(vBg * kt, 1)} KTAS)`, accent: 'thrust' },
              { label: 'سرعة كارسون للطواف الاقتصادي (Carson Speed)', sym: 'V_car', value: `${fmt(vCarson, 1)} m/s`, unit: `(${fmt(vCarson * kt, 1)} KTAS)`, accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي 17-2: مختبر منحنيات القدرة وتوزيع السرعات الحرجة (Power Curve & V-Speeds Lab)',
      intro: 'عدّل باع الجناح ($b$) ومساحته ($S$) وسمكه ($t/c$) وقدرة المحرك ($P_{\\text{SL}}$) لتلاحظ كيف تنزاح سرعة الانهيار $V_S$ وسرعة أفضل انزلاق $V_{BG}$ وسرعة التسلق $V_Y$ وأقصى سرعة أفقية $V_H$ على منحنيي القدرة المتاحة والمطلوبة.',
      params: [
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 7.0, max: 18.0, step: 0.25, decimals: 2 },
        { key: 'area_m2', label: 'مساحة الجناح (Wing Area)', symbol: 'S', unit: 'm²', min: 8.0, max: 26.0, step: 0.5, decimals: 1 },
        { key: 'thickness_ratio', label: 'نسبة السمك (Thickness Ratio)', symbol: 't/c', unit: '—', min: 0.08, max: 0.20, step: 0.01, decimals: 2 },
        { key: 'max_power_sl_w', label: 'قدرة المحرك عند سطح البحر (Sea-Level Power)', symbol: 'P_SL', unit: 'W', min: 80000, max: 450000, step: 10000, decimals: 0 },
      ],
      note: 'يمثل تقاطع منحنى القدرة المتاحة (Power Available) مع القدرة المطلوبة (Power Required) عند اليمين أقصى سرعة أفقية مستوية $V_{\\max} = V_H$.',
    },
    {
      type: 'chart',
      chart: 'power',
      title: 'الرسم البياني 17-2: منحنى القدرة المتاحة مقابل القدرة المطلوبة عبر نطاق السرعات (Power Available vs. Power Required)',
      caption: 'مقارنة حيّة على غرار الشكل (17-12) توضح هامش التسلق الفائض (Excess Power) وموضعي $V_{ROD\\min}$ و$V_H$.',
    },

    {
      type: 'heading',
      text: '17.4 الغلاف الإنشائي للطائرة ومخطط V-n (The Structural Envelope & V-n Diagram)',
      sub: 'بناء مخطط المناورة والعواصف الرأسية خطوة بخطوة وفق لوائح 14 CFR Part 23 (§23.321–§23.341)',
    },
    {
      type: 'prose',
      html: `<p>يمثل <strong>مخطط V-n أو الغلاف الإنشائي (V-n Diagram / Structural Envelope, Section 17.4)</strong> خريطة الحدود الآمنة التي تلتزم بها الطائرة في التشغيل والترخيص، حيث يرسم <strong>معامل التحميل (Load Factor, $n = L/W$)</strong> على المحور الرأسي مقابل <strong>السرعة المكافئة ($V_{\\text{EAS}}$ أو KEAS)</strong> على المحور الأفقي. وكل القيم داخل المخطط تمثل <strong>أحمال الحد (Limit Loads)</strong> التي يجب أن يتحملها الهيكل دون تشوه دائم، بينما تُضرب في معامل أمان $1.5$ للحصول على <strong>الأحمال القصوى (Ultimate Loads)</strong>. ويتكون المخطط من غلافين متراكبين وفق لوائح 14 CFR Part 23 (§23.321–§23.341):</p>
      <ol>
        <li><strong>غلاف المناورة (Maneuvering Envelope, Eqs. 17-33–17-40):</strong> يبدأ بتحديد فئة الطائرة (عادي Normal، خدمي Utility، استعراضي Aerobatic، أو نقل إقليمي Commuter) وحساب أقصى معامل تحميل موجب §23.337(a)(1):
        $$n_+ = 2.1 + \\frac{24000}{W_0\\,[\\text{lbf}] + 10000} \\le 3.80\\; (\\text{Normal Category}), \\qquad n_- = -0.4\\,n_+$$
        ثم تُحسب حدود سرعة الطواف التصميمية $V_{C\\min} = 33\\sqrt{W/S\\,[\\text{psf}]}$ (و$V_{C\\max} = 0.9 V_H$)، وسرعة الغوص التصميمية $V_D \\ge 1.40\\, V_{C\\min}$ (مع وجوب خلوها من الرفرفة Flutter حتى $1.2 V_D$ وفق §23.629)، وسرعتا المناورة الموجبة والسالبة $V_A = V_S\\sqrt{n_+}$ و$V_G = \\sqrt{2|n_-|W/(\\rho_0 S |C_{L_{\\min}}|)}$، وترسم منحنيات الانهيار التربيعية $n_+(V)$ و$n_-(V)$.</li>
        <li><strong>غلاف أحمال العواصف الهوائية الرأسية (Gust Load Envelope, Eqs. 17-41–17-48):</strong> عند اختراق تيار صاعد أو هابط بشدة عمودية $U_{de}$ ($\pm 50\\text{ ft/s}$ عند $V_C$ و$\pm 25\\text{ ft/s}$ عند $V_D$ حتى ارتفاع $20,000\\text{ ft}$، وتتناقص خطياً حتى $50,000\\text{ ft}$)، لا يحدث ارتفاع زاوية الهجوم لحظياً بل خلال موجة جيبية مخففة عبر <strong>نسبة كتلة الطائرة $\\mu_g$</strong> و<strong>معامل تخفيف العاصفة $K_g$</strong>:
        $$\\mu_g = \\frac{2(W/S)}{\\rho\\, c_{\\text{MGC}}\\, C_{L_\\alpha}\\, g}, \\qquad K_g = \\frac{0.88\\,\\mu_g}{5.3 + \\mu_g}, \\qquad n_g = 1 + \\frac{K_g\\, U_{de}\\, V_{\\text{KEAS}}\\, C_{L_\\alpha}}{498\\,(W/S)_{\\text{psf}}}$$
        وفي الطائرات ذات تحميل الجناح المنخفض (Low Wing Loading)، قد يرتفع خط عاصفة $+50\\text{ ft/s}$ فوق $n_+$ وعندها تتقاطع معادلة العاصفة مع منحنى الانهيار الموجب لتعطي سرعة مناورة معدلة $V_A$ أو سرعة اختراق العواصف القصوى $V_B$ (عند $U_{de} = 66\\text{ ft/s}$) عبر حل المعادلة التربيعية (Eqs. 17-47 &amp; 17-48)!</li>
      </ol>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-vn-maneuver-limits',
        title: 'معاملات التحميل الإنشائية وسرعات المناورة والطواف والغوص التصميمية (V-n Maneuvering Envelope, Eqs. 17-33–17-40)',
        tex: 'n_+ = \\min\\left(3.8,\\; 2.1 + \\frac{24000}{W_{\\text{lbf}} + 10000}\\right), \\quad n_- = -0.4\\,n_+, \\quad V_{C\\min} = 33\\sqrt{\\left(\\frac{W}{S}\\right)_{\\text{psf}}}, \\quad V_D \\ge 1.40\\,V_{C\\min}, \\quad V_A = V_S\\sqrt{n_+}',
        vars: [
          { sym: 'n_+ / n_-', name: 'معامل التحميل الحدّي الموجب والسالب (Limit Load Factors)', unit: 'g' },
          { sym: 'n_{\\text{ult}}', name: 'معامل التحميل الأقصى بضرب عامل أمان 1.5 (Ultimate Load)', unit: 'g' },
          { sym: 'W/S', name: 'تحميل الجناح (Wing Loading)', unit: 'N/m² (lbf/ft²)' },
          { sym: 'V_A', name: 'سرعة المناورة الموجبة (Positive Maneuvering Speed)', unit: 'KEAS (m/s)' },
          { sym: 'V_{C\\min}', name: 'الحد الأدنى لسرعة الطواف التصميمية (§23.335)', unit: 'KEAS (m/s)' },
          { sym: 'V_{D\\min}', name: 'الحد الأدنى لسرعة الغوص التصميمية وعتبة الرفرفة 1.2V_D', unit: 'KEAS' },
        ],
        note: 'كلما انخفض وزن الطائرة (مثل رحلة بوزن فارغ + طيار)، ارتفعت قيمة المعادلة 17-33 لكنها تُسقّف عند $3.80\\,g$ للفئة العادية، بينما يهبط $V_{C\\min}$ و$V_A$ مع انخفاض الجذر التربيعي لتحميل الجناح.',
        live: (ctx) => {
          const W_n = ctx.output.weights.weight_n;
          const W_lbf = W_n / 4.4482216;
          const S_ft2 = ctx.config.area_m2 * 10.76391;
          const wsPsf = W_lbf / Math.max(S_ft2, 1);
          const wsPa = W_n / Math.max(ctx.config.area_m2, 1);
          const nPlus = Math.min(3.8, 2.1 + 24000 / (W_lbf + 10000));
          const nMinus = -0.4 * nPlus;
          const nUlt = 1.5 * nPlus;
          const vcMinKeas = 33 * Math.sqrt(wsPsf);
          const vdMinKeas = 1.4 * vcMinKeas;
          const vFlutterKeas = 1.2 * vdMinKeas;
          const vsSlMs = Math.sqrt((2 * W_n) / (1.225 * Math.max(ctx.config.area_m2, 1) * Math.max(ctx.derived.clMax3d, 0.5)));
          const vsKeas = vsSlMs * 1.943844;
          const vaKeas = vsKeas * Math.sqrt(nPlus);
          const msPerKt = 0.514444;
          return {
            substitution: `W = ${fmtInt(W_lbf)} lbf | W/S = ${fmt(wsPsf, 1)} psf (${fmtInt(wsPa)} Pa) → n_+ = ${fmt(nPlus, 2)}g`,
            rows: [
              { label: 'معامل التحميل الحدي + / − (Limit n_+ / n_-)', sym: 'n_+ / n_-', value: `+${fmt(nPlus, 2)}g / ${fmt(nMinus, 2)}g`, unit: '', accent: 'accent' },
              { label: 'معامل التحميل الأقصى ×1.5 (Ultimate Load)', sym: 'n_ult', value: `+${fmt(nUlt, 2)}g`, unit: '', accent: 'danger' },
              { label: 'تحميل الجناح (Wing Loading W/S)', sym: 'W/S', value: `${fmtInt(wsPa)} N/m²`, unit: `(${fmt(wsPsf, 1)} psf)`, accent: 'weight' },
              { label: 'سرعة المناورة التصميمية (Maneuvering V_A)', sym: 'V_A', value: `${fmt(vaKeas, 1)} KEAS`, unit: `(${fmt(vaKeas * msPerKt, 1)} m/s)`, accent: 'lift' },
              { label: 'الحد الأدنى لسرعة الطواف (Min Design V_Cmin)', sym: 'V_Cmin', value: `${fmt(vcMinKeas, 1)} KEAS`, unit: `(${fmt(vcMinKeas * msPerKt, 1)} m/s)`, accent: 'thrust' },
              { label: 'سرعة الغوص وحد الرفرفة 1.2V_D (§23.629)', sym: 'V_D / 1.2V_D', value: `${fmt(vdMinKeas, 1)} / ${fmt(vFlutterKeas, 1)}`, unit: 'KEAS', accent: 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-vn-gust-envelope',
        title: 'أحمال العواصف الهوائية الرأسية: نسبة الكتلة μ_g، معامل التخفيف K_g، وخطوط العاصفة ±50 / ±25 ft/s (Eqs. 17-42–17-48)',
        tex: '\\mu_g = \\frac{2(W/S)}{\\rho\\, c_{\\text{MGC}}\\, C_{L_\\alpha}\\, g}, \\qquad K_g = \\frac{0.88\\,\\mu_g}{5.3 + \\mu_g}, \\qquad n_g = 1 + \\frac{K_g\\, U_{de}\\, V_{\\text{KEAS}}\\, C_{L_\\alpha}}{498\\,(W/S)_{\\text{psf}}}',
        vars: [
          { sym: '\\mu_g', name: 'نسبة كتلة الطائرة في الجو (Aircraft Mass Ratio)', unit: '—' },
          { sym: 'K_g', name: 'معامل تخفيف حمل العاصفة (Gust Alleviation Factor)', unit: '—' },
          { sym: 'n_{g,+50}', name: 'معامل تحميل عاصفة صاعدة +50 ft/s عند V_Cmin', unit: 'g' },
          { sym: 'n_{g,-50}', name: 'معامل تحميل عاصفة هابطة −50 ft/s عند V_Cmin', unit: 'g' },
          { sym: 'n_{g,\\text{now}}', name: 'معامل العاصفة +50 ft/s عند سرعة V_EAS الحالية', unit: 'g' },
          { sym: 'V_B', name: 'سرعة اختراق العواصف الشديدة (U_de = 66 ft/s, Eq. 17-48)', unit: 'KEAS' },
        ],
        note: 'إذا تجاوز $n_{g,+50}$ عند $V_C$ قيمة الحد الإنشائي $n_+ = 3.8\\,g$ (كما في الطائرات خفيفة تحميل الجناح)، تصبح أحمال العواصف — وليس المناورة — هي التي تحدد البنية الإنشائية للجناح!',
        live: (ctx) => {
          const rho = Math.max(ctx.output.atmosphere.rho, 0.05);
          const W_n = ctx.output.weights.weight_n;
          const W_lbf = W_n / 4.4482216;
          const S_m2 = Math.max(ctx.config.area_m2, 1);
          const S_ft2 = S_m2 * 10.76391;
          const wsPa = W_n / S_m2;
          const wsPsf = W_lbf / S_ft2;
          const mac = Math.max(ctx.output.wing.mac, 0.2);
          const clAlpha = Math.max(ctx.output.cl_alpha_per_rad, 2.0);
          const g = 9.80665;
          const muG = (2 * wsPa) / (rho * mac * clAlpha * g);
          const kg = (0.88 * muG) / (5.3 + muG);
          const vcMinKeas = 33 * Math.sqrt(wsPsf);
          const vdMinKeas = 1.4 * vcMinKeas;
          const altFt = ctx.flight.altitude_m * 3.28084;
          const u50 = altFt <= 20000 ? 50 : Math.max(25, 50 - ((altFt - 20000) / 30000) * 25);
          const u25 = altFt <= 20000 ? 25 : Math.max(12.5, 25 - ((altFt - 20000) / 30000) * 12.5);
          const ngPlusVc = 1 + (kg * u50 * vcMinKeas * clAlpha) / (498 * wsPsf);
          const ngMinusVc = 1 - (kg * u50 * vcMinKeas * clAlpha) / (498 * wsPsf);
          const ngPlusVd = 1 + (kg * u25 * vdMinKeas * clAlpha) / (498 * wsPsf);
          const vEasKeas = ctx.flight.airspeed_ms * Math.sqrt(rho / 1.225) * 1.943844;
          const ngNow = 1 + (kg * u50 * vEasKeas * clAlpha) / (498 * wsPsf);
          const rhoSlug = rho * 0.00194032;
          const aQuad = 709.5 * rhoSlug * Math.max(ctx.derived.clMax3d, 0.5);
          const bCoef = kg * clAlpha;
          const vbKeas =
            (33 * bCoef + Math.sqrt(1089 * bCoef * bCoef + 498 * aQuad * wsPsf)) / Math.max(aQuad, 1e-6);
          return {
            substitution: `μ_g = ${fmt(muG, 2)} → K_g = ${fmt(kg, 4)} | U_de(V_C) = ±${fmt(u50, 1)} ft/s`,
            rows: [
              { label: 'نسبة الكتلة ومعامل تخفيف العاصفة (μ_g / K_g)', sym: 'μ_g / K_g', value: `${fmt(muG, 2)} / ${fmt(kg, 4)}`, unit: '—', accent: 'accent' },
              { label: 'تحمّل العاصفة الصاعدة عند V_Cmin (+U_de)', sym: 'n_g,+', value: `+${fmt(ngPlusVc, 2)}g`, unit: '', accent: ngPlusVc > 3.8 ? 'danger' : 'warn' },
              { label: 'تحمّل العاصفة الهابطة عند V_Cmin (−U_de)', sym: 'n_g,−', value: `${fmt(ngMinusVc, 2)}g`, unit: '', accent: 'warn' },
              { label: 'تحمّل العاصفة عند سرعة الغوص V_Dmin', sym: 'n_g,VD', value: `+${fmt(ngPlusVd, 2)}g`, unit: '', accent: 'accent' },
              { label: 'تحمّل العاصفة +50 ft/s عند V_EAS الحالية', sym: 'n_g,now', value: `+${fmt(ngNow, 2)}g`, unit: '', accent: ngNow > 3.8 ? 'danger' : 'lift' },
              { label: 'سرعة اختراق العواصف الشديدة (U_de=66 ft/s)', sym: 'V_B', value: `${fmt(vbKeas, 1)} KEAS`, unit: `(${fmt(vbKeas * 0.514444, 1)} m/s)`, accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي 17-3: مختبر الغلاف الإنشائي V-n وحساسية العواصف لتحميل الجناح (Structural Envelope & Gust Lab)',
      intro: 'زد أو خفّض الحمولة ($m_{\\text{pay}}$) والوقود ($m_{\\text{fuel}}$) ومعامل الرفع الأقصى ($C_{l_{\\max}}$) والارتداد ($\\Lambda_{c/4}$) لترى لماذا تتعرض الطائرة الخفيفة أو ذات تحميل الجناح الصغير لعواصف أعلى من الطائرة الثقيلة!',
      params: [
        { key: 'payload_mass_kg', label: 'كتلة الحمولة (Payload Mass)', symbol: 'm_pay', unit: 'kg', min: 0, max: 650, step: 25, decimals: 0 },
        { key: 'fuel_mass_kg', label: 'كتلة الوقود (Fuel Mass)', symbol: 'm_fuel', unit: 'kg', min: 10, max: 400, step: 15, decimals: 0 },
        { key: 'cl_max_section', label: 'معامل الرفع الأقصى للمقطع (Section C_lmax)', symbol: 'C_lmax', unit: '—', min: 1.0, max: 2.2, step: 0.05, decimals: 2 },
        { key: 'sweep_qc_deg', label: 'زاوية الارتداد لخفض ميل الرفع (Sweep Angle)', symbol: 'Λ_c/4', unit: 'deg', min: 0, max: 35, step: 1, decimals: 0 },
      ],
      note: 'في العواصف الرأسية، كلما ارتفع ميل منحنى الرفع $C_{L_\\alpha}$ أو انخفض تحميل الجناح $(W/S)$ ارتفع $n_g$ بحدة؛ ولهذا يُعد غلاف الوزن الأدنى ($W_{\\min}$) أحياناً أشد قسوة على أحمال القصور الذاتي والعواصف!',
    },
    {
      type: 'results',
      title: 'مؤشرات التحميل الإنشائي والقطبية الحية',
      metrics: [
        { label: 'الوزن الإجمالي (Gross Weight)', symbol: 'W', unit: 'N', digits: 0, accent: 'weight', value: (ctx) => ctx.output.weights.weight_n },
        { label: 'تحميل الجناح (Wing Loading)', symbol: 'W/S', unit: 'N/m²', digits: 0, accent: 'accent', value: (ctx) => ctx.output.weights.weight_n / Math.max(ctx.config.area_m2, 1) },
        { label: 'معامل الرفع الأقصى ثلاثي الأبعاد', symbol: 'C_Lmax', unit: '—', digits: 2, accent: 'lift', value: (ctx) => ctx.derived.clMax3d },
        { label: 'معامل التحميل الحالي (L / W)', symbol: 'n', unit: 'g', digits: 2, accent: 'warn', value: (ctx) => ctx.derived.loadFactor },
      ],
    },
    {
      type: 'chart',
      chart: 'dragPolar',
      title: 'الرسم البياني 17-3: القطبية الهوائية وسقف الرفع المحدد لحدود الانهيار في مخطط V-n',
      caption: 'يرتبط منحنى القطبية والانهيار في هذا الرسم مباشرة بمعاملات $C_{L_{\\max}}$ وحد الانهيار الموجب والسالب على مخطط V-n.',
    },

    {
      type: 'heading',
      text: '17.5 الطائرتان المرجعيتان للتحقق (Sample Aircraft: Cirrus SR22 & Learjet 45)',
      sub: 'مقارنة الخصائص الهندسية والوزنية والدافعية لطائرة مكبسية مروحية وطائرة أعمال نفاثة مزدوجة',
    },
    {
      type: 'prose',
      html: `<p>لإثبات دقة طرق حساب الأداء في الفصول من 18 حتى 23، يستعرض الفصل طائرتين مرجعيتين مستخلصتين من بيانات الشركة المصنعة وكتالوجات الاعتماد (TCDS &amp; POH):
      <ul>
        <li><strong>طائرة Cirrus SR22 (Section 17.5.1):</strong> طائرة سياحية عالية الأداء بأربعة مقاعد، مصنوعة بالكامل من المواد المركبة، مزودة بمحرك مكبسي سداسي الأسطوانات Continental IO-550 بقدرة $310\\text{ BHP}$ تطير بسرعة طواف $185\\text{ KTAS}$ عند $75\\%$ قدرة وارتفاع $8,000\\text{ ft}$. وهي أول طائرة معتمدة بمظلة طوارئ شاملة للهيكل (CAPS) أنقذت حياة أكثر من 207 أشخاص حتى عام 2020.</li>
        <li><strong>طائرة Learjet 45 (Section 17.5.2):</strong> طائرة أعمال نفاثة مزدوجة المحركات طوّرتها شركة بومباردييه (Bombardier) وحلّقت عام 1995، مزودة بمحركين توربينيين مروحيين منخفضي التمرير Honeywell TFE731-20 بتحكم رقمي FADEC (بدفع $3,500\\text{ lbf}$ لكل محرك عند سطح البحر وبنسبة تمرير $BPR = 2.8$).</li>
      </ul></p>`,
    },
    {
      type: 'table',
      caption: 'الجدول 17-4: الخصائص الهندسية والأيروديناميكية للطائرتين المرجعيتين Cirrus SR22 وLearjet 45 (Tables 17-7 & 17-8)',
      headers: [
        'المعلمة التصميمية (Design Parameter)',
        'Cirrus SR22 (مكبسية مروحية)',
        'Learjet 45 (نفاثة أعمال)',
      ],
      rows: [
        ['باع الجناح / المساحة ($b / S$)', '$38.3\\text{ ft}$ ($11.67\\text{ m}$) / $144.9\\text{ ft}^2$ ($13.46\\text{ m}^2$)', '$47.78\\text{ ft}$ ($14.56\\text{ m}$) / $311.6\\text{ ft}^2$ ($28.95\\text{ m}^2$)'],
        ['نسبة الباع / الاستدقاق ($AR / \\lambda$)', '$AR = 10.12$ ($c_{\\text{MGC}} = 4.03\\text{ ft}$)', '$AR = 7.33$ / $\\lambda = 0.391$'],
        ['الوزن الإجمالي الأقصى (Gross Weight $W$)', '$3,400\\text{ lbf}$ ($15,124\\text{ N}$)', '$21,500\\text{ lbf}$ ($95,637\\text{ N}$)'],
        ['منظومة الدفع (Powerplant)', '$1\\times$ Continental IO-550 ($310\\text{ BHP}$)', '$2\\times$ Honeywell TFE731-20 ($2\\times 3,500\\text{ lbf}$, $BPR=2.8$)'],
        ['ثابت المقاومة المستحثة ($k$)', '$0.04207^*$', '$0.05236^*$'],
        ['معامل المقاومة الأدنى نظيف / إقلاع ($C_{D_{\\min}}$)', '$0.02541^*$ (نظيف)', '$0.0200^*$ (نظيف) / $0.045^*$ (إقلاع)'],
        ['معامل الرفع عند أدنى مقاومة ($C_{L_{\\min D}}$)', '$0.20^*$', '$0.20^*$'],
        ['أقصى معامل رفع: نظيف / قلابات ($C_{L_{\\max}}$)', '$1.41$ (نظيف) / $1.99$ (إقلاع)', '$1.527$ (نظيف) / $1.600$ ($8^\\circ$) / $1.718$ ($20^\\circ$) / $1.857$ ($40^\\circ$)'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-padding-and-benchmark',
        title: 'تطبيق سياسة التحفظ الهندسي (Table 17-1) ومقارنة الأداء اللحظي مع معايير الأسطول المرجعي',
        tex: 'V_{\\text{pub}} = V_{\\text{TAS,KTAS}} - 4\\text{ to }6, \\qquad \\text{ROC}_{\\text{pub}} = 0.95\\,\\text{ROC}, \\qquad R_{\\text{pub}} = 0.96\\,R, \\qquad LD_{\\text{pub}} = 0.90\\,LD_{\\max}',
        vars: [
          { sym: 'V_{\\text{pub}}', name: 'سرعة الطواف المعلنة بعد التحفظ (Padded Cruise Speed)', unit: 'KTAS' },
          { sym: '\\text{ROC}_{\\text{pub}}', name: 'معدل التسلق المعلن بعد خصم 5% (Padded ROC)', unit: 'm/s (fpm)' },
          { sym: 'R_{\\text{pub}}', name: 'المدى المعلن بعد خصم 4% (Padded Range)', unit: 'km (nm)' },
          { sym: 'T_{\\text{avail}} / D', name: 'فائض الدفع إلى المقاومة في التوازن الحالي', unit: 'N' },
        ],
        note: 'تشترك طائرة المشهد الافتراضية في أبعاد SR22 التقريبية ($11.67\\text{ m}$، $13.46\\text{ m}^2$، $310\\text{ BHP}$): راقب الفرق بين التنبؤ الهندسي الصافي والبيانات المُعلن عنها تسويقياً.',
        live: (ctx) => {
          const vKt = ctx.flight.airspeed_ms * 1.943844;
          const vPadNormal = Math.max(vKt - 4, 0);
          const vPadHigh = Math.max(vKt - 6, 0);
          const rocPadMps = ctx.output.roc_ms * 0.95;
          const rocPadFpm = rocPadMps * 196.8504;
          const rangeKm = ctx.output.range_km;
          const rangePadKm = rangeKm * 0.96;
          const rangePadNm = rangePadKm * 0.539957;
          const ldPad = ctx.output.ld_ratio * 0.90;
          return {
            substitution: `Raw ${fmt(vKt, 1)} KTAS → Normal Pub ${fmt(vPadNormal, 1)} KTAS / High-Perf Pub ${fmt(vPadHigh, 1)} KTAS`,
            rows: [
              { label: 'سرعة الطواف المعلنة (Normal −4 / High −6 KTAS)', sym: 'V_pub', value: `${fmt(vPadNormal, 1)} / ${fmt(vPadHigh, 1)}`, unit: 'KTAS', accent: 'accent' },
              { label: 'معدل التسلق المعلن ×0.95 (Padded ROC)', sym: 'ROC_pub', value: `${fmt(rocPadMps, 2)} m/s`, unit: `(${fmtInt(rocPadFpm)} fpm)`, accent: rocPadMps >= 0 ? 'thrust' : 'warn' },
              { label: 'المدى المعلن ×0.96 (Padded Range)', sym: 'R_pub', value: `${fmtInt(rangePadKm)} km`, unit: `(${fmtInt(rangePadNm)} nm)`, accent: 'lift' },
              { label: 'الكفاءة الانسيابية المحفظة ×0.90 (Padded L/D)', sym: '(L/D)_pub', value: fmt(ldPad, 2), unit: '—', accent: 'accent' },
              { label: 'هامش الدفع المتاح فوق المقاومة (Excess Thrust)', sym: 'T − D', value: fmtInt(ctx.derived.excessThrustN), unit: 'N', accent: ctx.derived.excessThrustN >= 0 ? 'thrust' : 'danger' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي 17-4: مختبر توازن القوى الأربع وهندسة الجسم والاستقرار الطولي (EOM & Sample Aircraft Lab)',
      intro: 'عدّل أبعاد الجسم ($l_{\\text{fus}}, d_{\\text{fus}}$) وموقع مركز الثقل ($x_{\\text{cg}}$) ومساحة الذيل الأفقي ($S_h$) لمراقبة تأثيرها المباشر على توازن القوى الأربع في معادلات ميلي ومقاربتها مع الطائرات المرجعية.',
      params: [
        { key: 'fuselage_length_m', label: 'طول جسم الطائرة (Fuselage Length)', symbol: 'l_fus', unit: 'm', min: 5.5, max: 14.0, step: 0.2, decimals: 1 },
        { key: 'fuselage_diameter_m', label: 'قطر جسم الطائرة (Fuselage Diameter)', symbol: 'd_fus', unit: 'm', min: 0.9, max: 2.2, step: 0.05, decimals: 2 },
        { key: 'x_cg_m', label: 'موقع مركز الثقل (CG Position)', symbol: 'x_cg', unit: 'm', min: 1.8, max: 3.4, step: 0.05, decimals: 2 },
        { key: 'h_area_m2', label: 'مساحة الذيل الأفقي (Horizontal Tail Area)', symbol: 'S_h', unit: 'm²', min: 1.2, max: 4.5, step: 0.1, decimals: 1 },
      ],
      note: 'تحقق من اتساق هامش الاستقرار الساكن (Static Margin) مع فائض الدفع $T - D$ لضمان سلامة المرحلة الانتقالية إلى الفصول 18–23.',
    },
    {
      type: 'results',
      title: 'توازن القوى الأربع والاستقرار في معادلات الحركة',
      metrics: [
        { label: 'قوة الرفع (Lift Force)', symbol: 'L', unit: 'N', digits: 0, accent: 'lift', value: (ctx) => ctx.output.lift_n },
        { label: 'قوة المقاومة (Drag Force)', symbol: 'D', unit: 'N', digits: 0, accent: 'drag', value: (ctx) => ctx.output.drag_n },
        { label: 'فائض الدفع (Excess Thrust)', symbol: 'T − D', unit: 'N', digits: 0, accent: 'thrust', value: (ctx) => ctx.derived.excessThrustN },
        { label: 'هامش الاستقرار الساكن (Static Margin)', symbol: 'SM', unit: 'MAC', digits: 3, accent: 'accent', value: (ctx) => ctx.output.static_margin },
      ],
    },
    {
      type: 'chart',
      chart: 'forces',
      title: 'الرسم البياني 17-4: متجهات القوى الأربع في المستوى الرأسي (Lift, Weight, Thrust, Drag)',
      caption: 'تمثيل حي لحل معادلات الحركة لميلي (Eq. 17-1) في حالة الطيران الراهنة.',
    },

    {
      type: 'heading',
      text: 'أسئلة الفهم الهندسي والتحقق السريع (Engineering Comprehension Check)',
      sub: 'اختبر استيعابك لمعادلات الحركة والغلاف الجوي ونظرية السرعات ومخطط V-n',
    },
    {
      type: 'quiz',
      question: 'في يوم صيفي حار عند ارتفاع ضغط ثابت ($\\Delta T_{\\text{ISA}} = +20^\\circ\\text{C}$) وبوجود رطوبة نسبية عالية (RH = 90%)، ماذا يحدث لكثافة الهواء $\\rho$ ولارتفاع الكثافة $h_\\rho$؟',
      options: [
        'تزداد الكثافة وينخفض ارتفاع الكثافة مما يحسّن التسلق',
        'تقل الكثافة ويرتفع ارتفاع الكثافة $h_\\rho$ فوق الارتفاع الحقيقي مما يُضعف الأداء وكأن الطائرة على ارتفاع أعلى',
        'تبقى الكثافة ثابتة تماماً لأن الرطوبة لا تؤثر على وزن الهواء',
        'تنخفض الكثافة بالرطوبة فقط بينما ترفع الحرارة الكثافة',
      ],
      answer: 1,
      explain: 'صحيح تماماً: الحرارة المرتفعة تمدد الغاز فتقلل $\\rho$، وبخار الماء يزيح الأكسجين والنيتروجين الأثقل وزنياً، فيرتفع ارتفاع الكثافة $h_\\rho$ وتتدهور قدرة المحرك والرفع.',
    },
    {
      type: 'quiz',
      question: 'طائرة تحلق على ارتفاع $35,000\\text{ ft}$ ومؤشر السرعة المعايرة يقرأ $265\\text{ KCAS}$؛ ما الترتيب الصحيح لقيم السرعات الجوية في هذه الحالة العالية تحت الصوتية؟',
      options: [
        '$V_{\\text{TAS}} &lt; V_{\\text{EAS}} &lt; V_{\\text{CAS}}$',
        '$V_{\\text{EAS}} &lt; V_{\\text{CAS}} &lt; V_{\\text{TAS}}$ (بسبب خطأ الانضغاطية وتناقص الكثافة $\\sigma$)',
        '$V_{\\text{CAS}} = V_{\\text{EAS}} = V_{\\text{TAS}}$ في كل الارتفاعات',
        '$V_{\\text{TAS}}$ يساوي دائماً نصف $V_{\\text{EAS}}$',
      ],
      answer: 1,
      explain: 'أحسنت: كما يظهر في الشكلين (17-10) و(17-11)، تضيف الانضغاطية زيادة طفيفة على $V_{\\text{CAS}}$ مقارنة بـ $V_{\\text{EAS}}$ (مثل 265 مقابل 251 عقدة)، بينما تقفز $V_{\\text{TAS}} = V_{\\text{EAS}}/\\sqrt{\\sigma}$ بشدة مع تناقص الكثافة إلى $450\\text{ KTAS}$.',
    },
    {
      type: 'quiz',
      question: 'في مخطط الغلاف الإنشائي $V-n$ وفق لوائح 14 CFR §23.337، إذا حسبت $n_+ = 2.1 + 24000/(W+10000)$ لطائرة فئة عادية (Normal Category) فنتج $4.22\\,g$، فما هي القيم القياسية المعتمدة للمناورة الموجبة والسالبة؟',
      options: [
        'يُعتمد $n_+ = 4.22\\,g$ و$n_- = -4.22\\,g$ إلزامياً',
        'يُسمح بتثبيت $n_+ = 3.80\\,g$ كحد أقصى للفئة العادية، ويُضبط $n_- = -0.4\\,n_+ = -1.52\\,g$',
        'يُخفض $n_+$ إلى $2.10\\,g$ ويُهمل الحمل السالب',
        'يُضرب $4.22\\,g$ في $1.5$ مباشرة كحمل حدّي (Limit Load)',
      ],
      answer: 1,
      explain: 'صحيح: تنص §23.337(a)(1) على أن $n_+$ في الفئة العادية لا يلزم أن يتجاوز $3.80\\,g$، وتحدد §23.337(b)(1) الحمل السالب بـ $-0.4\\,n_+ = -1.52\\,g$؛ أما عامل $1.5$ فيُطبق للتحويل إلى الحمل الأقصى (Ultimate Load).',
    },
    {
      type: 'quiz',
      question: 'لماذا تشكل أحمال العواصف الهوائية الرأسية ($U_{de} = \\pm 50\\text{ ft/s}$) خطراً أكبر وقد تتجاوز خط المناورة $n_+$ في الطائرات ذات تحميل الجناح المنخفض (Low Wing Loading)؟',
      options: [
        'لأن $n_g = 1 + \\frac{K_g U_{de} V C_{L_\\alpha}}{498 (W/S)}$ يتناسب عكسياً مع $(W/S)$، فكلما خف تحميل الجناح زاد ميل خط العاصفة',
        'لأن الجناح الكبير يتجاهل معامل التخفيف $K_g$ ويصبح $K_g = 0$',
        'لأن سرعة الانهيار $V_S$ تصبح أعلى من سرعة الغوص $V_D$',
        'لأن الرطوبة النسبية تمنع تشكل العواصف في التروبوسفير',
      ],
      answer: 0,
      explain: 'دقيق: الطائرة الخفيفة ذات الجناح الكبير ($(W/S)$ صغير) تتسارع عمودياً بحدة أكبر عند دخول تيار صاعد، مما يرفع $n_g$ وقد يتقاطع خط العاصفة مع منحنى الانهيار الموجب ممدداً $V_A$.',
    },
    {
      type: 'quiz',
      question: 'وفق سياسة التحفظ الهندسي (Performance Padding Policy, Table 17-1)، إذا تنبأ التحليل الأولي لمهندسي الأداء بأن طول مدرج الإقلاع لطائرة جديدة هو $1,200\\text{ ft}$، فما الرقم الذي يُرفع للإدارة والتسويق؟',
      options: [
        '$1,080\\text{ ft}$ بخصم 10% لتشجيع المبيعات',
        '$1,320\\text{ ft}$ بضرب المسافة في عامل تحفظ $1.10$',
        '$1,200\\text{ ft}$ كما هي دون أي هامش أمان',
        '$2,400\\text{ ft}$ بمضاعفة المسافة تلقائياً',
      ],
      answer: 1,
      explain: 'صحيح: يحدد الجدول 17-1 معامل تحفظ $1.10$ لطولي مدرج الإقلاع والهبوط لحماية المصنع من تفاوتات البناء واختبارات الطيران ($1200 \\times 1.10 = 1320\\text{ ft}$).',
    },

    {
      type: 'summary',
      points: [
        '<strong>معادلات الحركة وسياسة التحفظ:</strong> تحكم معادلات ميلي (Eqs. 17-1–17-2) حركة الكتلة النقطية في المستويين الرأسي والأفقي، وتؤمّن عوامل التحفظ (Padding Factors) التنبؤات الأولية قبل اختبارات الطيران.',
        '<strong>الغلاف الجوي القياسي والانحرافات:</strong> يقدم نموذج ISA 1976 نسب $\\theta, \\delta, \\sigma$ في التروبوسفير، بينما تكشف تصحيحات $\\Delta T_{\\text{ISA}}$ والرطوبة انخفاض الكثافة وارتفاع $h_\\rho$ في الأيام الحارة والرطبة.',
        '<strong>منظومة السرعات الجوية:</strong> تفرّق النظرية بين $V_{\\text{IAS}} \\to V_{\\text{CAS}} \\to V_{\\text{EAS}} \\to V_{\\text{TAS}} \\to V_{\\text{GS}}$ مع إدخال ضغط الانضغاط الإيزنتروبي $q_c$، وتربط $V$-Speeds بمنحنيات القدرة والدفع.',
        '<strong>الغلاف الإنشائي V-n:</strong> يجمع بين غلاف المناورة ($n_+, n_-, V_A, V_C, V_D$) وغلاف العواصف الرأسية ($\\mu_g, K_g, n_g, V_B$) وفق 14 CFR Part 23، وتُختبر جميع الفصول اللاحقة على المرجعين Cirrus SR22 وLearjet 45.',
      ],
    },
  ],
};
