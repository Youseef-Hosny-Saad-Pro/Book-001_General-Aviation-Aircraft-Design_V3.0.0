import type { ChapterDefinition, LiveContext } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';

interface LiveConfigLayout {
  // Unit conversions
  wN: number;
  wLbf: number;
  sM2: number;
  sFt2: number;
  bM: number;
  bFt: number;
  wsNm2: number;
  wsPsf: number;
  arWing: number;
  taperWing: number;
  arHT: number;
  arVT: number;

  // Cabin & fuselage geometry (Section 4.1.4)
  dFusM: number;
  lFusM: number;
  fineness: number;
  aFrontM2: number;
  sWetFusM2: number;
  mEmptyKg: number;
  mTotKg: number;
  mUsefulKg: number;
  usefulFracPct: number;

  // Dihedral & directional weathercock effect (Section 4.2.3)
  dihedralDeg: number;
  dihedralRad: number;
  betaDeg: number;
  betaRad: number;
  vSideMs: number;
  deltaAlphaDihedralDeg: number;
  vTailVol: number;
  sweepDeg: number;

  // Cantilever vs Strut-braced structural comparison (Section 4.2.4)
  nUlt: number;
  tcRatio: number;
  vMaxCantN: number;
  vMaxStrutN: number;
  mRootCantNm: number;
  mRootStrutNm: number;
  strutDragPenaltyCd0: number;

  // Thrustline offset & CG alignment (Section 4.2.7)
  thrustAvailN: number;
  deltaZM: number;
  momentThrustNm: number;
  deltaLhtN: number;
  thetaAlignDeg: number;
  thrustForwardN: number;
  deltaWAlignN: number;

  // Landing gear drag & speed impact (Section 4.2.8)
  retractable: boolean;
  cd0Current: number;
  cd0GearDelta: number;
  cd0AltConfig: number;
  gearDragSharePct: number;
  vCruiseCurrentKt: number;
  vCruiseAltKt: number;
  deltaVKt: number;

  // Weighted Decision Matrix live score (Section 4.2.10)
  ldRatio: number;
  staticMarginPct: number;
  vStallKt: number;
  scoreEfficiency: number;
  scoreStability: number;
  scorePayload: number;
  scoreStallSafety: number;
  totalDecisionScore: number;
}

function computeConfigLayout(ctx: LiveContext): LiveConfigLayout {
  const N_TO_LBF = 0.22480894;
  const M2_TO_FT2 = 10.7639104;
  const M_TO_FT = 3.2808399;
  const PA_TO_PSF = 0.02088543;
  const MS_TO_KT = 1.94384449;
  const DEG_TO_RAD = Math.PI / 180;

  const wN = Math.max(ctx.output.weights.weight_n, 100);
  const wLbf = wN * N_TO_LBF;
  const sM2 = Math.max(ctx.config.area_m2, 1);
  const sFt2 = sM2 * M2_TO_FT2;
  const bM = Math.max(ctx.config.span_m, 1);
  const bFt = bM * M_TO_FT;
  const wsNm2 = wN / sM2;
  const wsPsf = wsNm2 * PA_TO_PSF;

  const arWing = Math.max(ctx.derived.aspectRatio, 1);
  const taperWing = ctx.config.taper_ratio;
  const arHT =
    (ctx.config.h_span_m * ctx.config.h_span_m) / Math.max(ctx.config.h_area_m2, 0.2);
  const arVT =
    (ctx.config.v_span_m * ctx.config.v_span_m) / Math.max(ctx.config.v_area_m2, 0.2);

  // Cabin & fuselage
  const dFusM = Math.max(ctx.config.fuselage_diameter_m, 0.4);
  const lFusM = Math.max(ctx.config.fuselage_length_m, 2.0);
  const fineness = lFusM / dFusM;
  const aFrontM2 = 0.25 * Math.PI * dFusM * dFusM;
  const finTerm = Math.max(0.05, 1.0 - 2.0 / fineness);
  const sWetFusM2 =
    Math.PI * dFusM * lFusM * Math.pow(finTerm, 2 / 3) * (1 + 1 / (fineness * fineness));
  const mEmptyKg = ctx.output.weights.m_empty_kg;
  const mTotKg = Math.max(ctx.output.weights.m_tot_kg, 1);
  const mUsefulKg = mTotKg - mEmptyKg;
  const usefulFracPct = (mUsefulKg / mTotKg) * 100;

  // Dihedral & Sideslip (Section 4.2.3, Fig. 4-9)
  const dihedralDeg = ctx.config.dihedral_deg;
  const dihedralRad = dihedralDeg * DEG_TO_RAD;
  const betaDeg = 8.0; // standard reference sideslip evaluation angle (8 deg)
  const betaRad = betaDeg * DEG_TO_RAD;
  const vSideMs = ctx.flight.airspeed_ms * Math.tan(betaRad);
  const deltaAlphaDihedralDeg = (vSideMs * Math.sin(dihedralRad)) / Math.max(ctx.flight.airspeed_ms, 5) / DEG_TO_RAD;
  const vTailVol =
    (ctx.config.v_area_m2 * ctx.config.h_arm_m) / (sM2 * bM);
  const sweepDeg = ctx.config.sweep_qc_deg;

  // Cantilever vs Strut-braced wing (Section 4.2.4, Fig. 4-12)
  const nUlt = ctx.config.ult_load_factor;
  const tcRatio = ctx.config.thickness_ratio;
  // Total design ultimate half-wing shear & bending moment (trapezoidal spanwise load)
  const halfLiftUltN = 0.5 * nUlt * wN;
  const vMaxCantN = halfLiftUltN;
  const vMaxStrutN = vMaxCantN / 2.3;
  // Equivalent trapezoidal centroid y_cp ~ 0.42*(b/2) for lambda~0.7
  const yCpM = (bM / 6) * ((1 + 2 * taperWing) / (1 + taperWing));
  const mRootCantNm = vMaxCantN * yCpM;
  const mRootStrutNm = mRootCantNm / 4.0;
  // Strut interference & parasite penalty approx ~ 0.0045 for single-prop GA
  const strutDragPenaltyCd0 = 0.0045 * (16.17 / sM2);

  // Thrustline Offset (Section 4.2.7, Figs. 4-15 & 4-16)
  const vMs = Math.max(ctx.flight.airspeed_ms, 10);
  const thrustAvailN = ctx.output.p_avail_w / vMs;
  const deltaZM = 0.25; // representative 0.25 m vertical offset above CG
  const momentThrustNm = -thrustAvailN * deltaZM; // pitch-down negative moment
  const lHT = Math.max(ctx.config.h_arm_m, 1.0);
  const deltaLhtN = momentThrustNm / lHT; // negative = downward tail force (TEU)
  const thetaAlignDeg = 5.0; // typical thrustline cant angle toward CG
  const thetaAlignRad = thetaAlignDeg * DEG_TO_RAD;
  const thrustForwardN = thrustAvailN * Math.cos(thetaAlignRad);
  const deltaWAlignN = thrustAvailN * Math.sin(thetaAlignRad);

  // Landing Gear Drag Delta (Section 4.2.8)
  const retractable = ctx.config.retractable_gear;
  const cd0Current = Math.max(ctx.output.cd0, 0.005);
  // Fixed gear contribution anchored to C172S Raymer buildup (~0.0065)
  const cd0GearDelta = 0.0065 * (16.17 / sM2);
  const cd0AltConfig = retractable
    ? cd0Current + cd0GearDelta
    : Math.max(0.012, cd0Current - cd0GearDelta);
  const gearDragSharePct = retractable
    ? 0
    : (cd0GearDelta / cd0Current) * 100;
  const vCruiseCurrentKt = ctx.flight.airspeed_ms * MS_TO_KT;
  // At constant power, V ~ (C_D)^(-1/3) in high-speed parasite regime
  const ratioCd = cd0Current / cd0AltConfig;
  const vCruiseAltKt = vCruiseCurrentKt * Math.pow(ratioCd, 1 / 3);
  const deltaVKt = vCruiseAltKt - vCruiseCurrentKt;

  // Decision Matrix Live Score (Section 4.2.10, Table 4-3 inspired 0-60 scale)
  const ldRatio = Math.max(ctx.output.ld_ratio, 0);
  const staticMarginPct = ctx.output.static_margin * 100;
  const vStallKt = ctx.output.v_stall_ms * MS_TO_KT;
  const scoreEfficiency = Math.min(18, Math.max(4, (ldRatio / 15) * 16));
  const scoreStability =
    staticMarginPct >= 5 && staticMarginPct <= 20
      ? 15
      : staticMarginPct > 0
        ? 10
        : 3;
  const scorePayload = Math.min(15, Math.max(4, (usefulFracPct / 38) * 14));
  const scoreStallSafety = Math.min(12, Math.max(3, (55 / Math.max(vStallKt, 30)) * 10));
  const totalDecisionScore =
    scoreEfficiency + scoreStability + scorePayload + scoreStallSafety;

  return {
    wN,
    wLbf,
    sM2,
    sFt2,
    bM,
    bFt,
    wsNm2,
    wsPsf,
    arWing,
    taperWing,
    arHT,
    arVT,
    dFusM,
    lFusM,
    fineness,
    aFrontM2,
    sWetFusM2,
    mEmptyKg,
    mTotKg,
    mUsefulKg,
    usefulFracPct,
    dihedralDeg,
    dihedralRad,
    betaDeg,
    betaRad,
    vSideMs,
    deltaAlphaDihedralDeg,
    vTailVol,
    sweepDeg,
    nUlt,
    tcRatio,
    vMaxCantN,
    vMaxStrutN,
    mRootCantNm,
    mRootStrutNm,
    strutDragPenaltyCd0,
    thrustAvailN,
    deltaZM,
    momentThrustNm,
    deltaLhtN,
    thetaAlignDeg,
    thrustForwardN,
    deltaWAlignN,
    retractable,
    cd0Current,
    cd0GearDelta,
    cd0AltConfig,
    gearDragSharePct,
    vCruiseCurrentKt,
    vCruiseAltKt,
    deltaVKt,
    ldRatio,
    staticMarginPct,
    vStallKt,
    scoreEfficiency,
    scoreStability,
    scorePayload,
    scoreStallSafety,
    totalDecisionScore,
  };
}

export const chapter: ChapterDefinition = {
  id: 'chapter-04',
  number: 4,
  part: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  partLabel: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  kicker: 'الفصل الرابع · تخطيط تكوين الطائرة (Aircraft Configuration Layout)',
  title: 'تخطيط تكوين الطائرة (Aircraft Configuration Layout)',
  subtitle:
    'كيف نترجم أرقام التحجيم الأولي إلى شكل ثلاثي الأبعاد حقيقي؟ من موقع الجناح (Wing Location) وثنائي السطح (Dihedral) وهيكل الجناح الكابولي أو المدعوم بدعامة (Cantilever vs. Strut-Braced)، وصولاً إلى وضع المحرك (Engine Placement) ومعدات الهبوط (Landing Gear) والذيل (Empennage) ومصفوفة القرار (Decision Matrix).',
  readingMinutes: 30,
  objectives: [
    'فهم تأثير المهمة (Mission) والمتطلبات (Requirements) واللوائح المطبقة (Applicable Regulations) والوصايا الهندسية الثلاث عشرة على قرارات تخطيط التكوين (Configuration Layout).',
    'تطبيق أهداف التكوين الشائعة (Common Configuration Targets): مقاس الطاقم (5th–95th Percentile)، مجال الرؤية (Field of View)، الكبح المنخفض (Low Drag)، السلامة (Safety)، والتصميم مزدوج المنفعة (Dual Utility Design).',
    'تحليل بدائل التكوين الكبرى: الموقع الرأسي للجناح (Vertical Wing Location)، عدد الأجنحة (Wing Configuration)، ثنائي السطح (Wing Dihedral)، والتركيب الكابولي مقابل المدعوم بدعامة (Cantilever vs. Strut-Braced).',
    'مقارنة خيارات المقصورة (Roofed Cabin vs. Canopy)، المروحة الساحبة والدافعة (Tractor vs. Pusher)، مواضع المحركات العشرة وإزاحة خط الدفع (Thrustline Offset)، معدات الهبوط الستة (Landing Gear)، وتكوينات الذيل الثمانية (Tail Configurations).',
    'بناء وتقييم مصفوفة قرار التكوين الموزونة (Configuration Decision Matrix) بعيداً عن التحيز الشخصي (Biased Weighting).',
  ],
  preset: {
    span_m: 11.0,
    area_m2: 16.17,
    taper_ratio: 0.687,
    sweep_qc_deg: 0.0,
    dihedral_deg: 2.0,
    thickness_ratio: 0.12,
    fuselage_length_m: 8.28,
    fuselage_diameter_m: 1.15,
    h_area_m2: 3.35,
    h_span_m: 3.45,
    h_arm_m: 4.45,
    v_area_m2: 1.73,
    v_span_m: 1.5,
    retractable_gear: false,
    max_power_sl_w: 134226,
    payload_mass_kg: 270,
    fuel_mass_kg: 144.2,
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
      liftRibbon: true,
      cgNp: true,
      vlmPanels: false,
    },
    focus: 'none',
    cameraPreset: 'perspective',
  },
  blocks: [
    // =========================================================================
    // 4.1 INTRODUCTION
    // =========================================================================
    {
      type: 'heading',
      text: '4.1 مقدمة (Introduction)',
      sub: 'تحويل التحجيم الأولي إلى هندسة ملموسة تلبي المهمة واللوائح بأقل وزن وكبح وتكلفة.',
    },
    {
      type: 'prose',
      html: `<p>في هذه المرحلة من التصميم المفاهيمي (Conceptual Design)، يفترض أن يكون المهندس قد انتهى من حساب التحجيم الأولي (Initial Sizing) وحدد تقريبياً قوة الدفع أو القدرة المطلوبة (Thrust/Power)، ومساحة الجناح (Wing Area)، والوزن الكلي الإقلاعي (Gross Weight). غير أن تحديد الشكل الهندسي العام للطائرة (Configuration Layout) لا يتوقف على التحجيم وحده، بل يتأثر بعمق بمجموعة عوامل حاسمة مثل المتطلبات (Requirements)، والمهمة التشغيلية (Mission)، واللوائح المطبقة (Applicable Regulations)، والمنهجية القيادية لعملية التصميم.</p>
<p>يستعرض هذا الفصل كيفية تحديد التشكيل العام للطائرة بطريقة هندسية منضبطة: بدءاً من استيعاب المهمة وتاريخ الصيحات التصميمية، مروراً بدراسة خصائص مكونات الطائرة الرئيسية، وصولاً إلى مفاضلة البدائل في الجناح والمقصورة والمحرك ومعدات الهبوط والذيل باستخدام مصفوفة القرار الموزونة (Weighted Decision Matrix).</p>`,
    },
    {
      type: 'heading',
      text: '4.1.2 المتطلبات والمهمة واللوائح المطبقة (Requirements, Mission, and Applicable Regulations)',
      sub: 'الشكل الهندسي النهائي هو انعكاس مباشر للمهمة والقيود التنظيمية (14 CFR Part 23 / 25 / EASA CS-23).',
    },
    {
      type: 'prose',
      html: `<p>تشكل المتطلبات والمهمة التشغيلية واللوائح التنظيمية الإطار الذي يُملي كل قرار هندسي لاحق. فعلى مستوى <strong>المهمة (Mission)</strong>، قد تكون مهمة الطائرة بسيطة للغاية مثل رحلة عبور عادية (Simple Cruise Mission): إقلاع (Takeoff)، صعود (Climb)، عبور على ارتفاع محدد (Cruise)، نزول (Descent)، وهبوط (Landing)؛ أو قد تكون مهمة معقدة مثل مهمة التصوير الجوي عالية الارتفاع (High-Altitude Aerial Photography Mission) التي تتضمن الصعود إلى ارتفاع العمل الأول $H_1$ والبقاء عليه، ثم الهبوط إلى $H_2$ والعودة للارتفاع $H_1$ ثم $H_3$ مع فترات انتظار (Holding) قبل النزول والهبوط (انظر الشكل 4-1 في المرجع).</p>
<p>أما على مستوى <strong>المتطلبات (Requirements)</strong>، فيجب تحديد إجابات كمية واضحة: ما المدى المطلوب (How far)؟ ما السرعة (How fast)؟ ما سقف الارتفاع (How high)؟ ما الحمولة (How heavy)؟ وما مسافتا الإقلاع والهبوط المتاحتان (Takeoff and Landing Distance)؟ وتفرض <strong>اللوائح التنظيمية (Applicable Regulations)</strong> مثل مدونة الطيران الفيدرالية الأمريكية (14 CFR Part 23 و Part 25) تبعات هندسية مباشرة: فالطيران على ارتفاعات عالية يفرض انضغاط المقصورة (Cabin Pressurization) وما يتبعه من أنابيب وتحكم وزيادة في الهيكل الدائري، بينما تفرض متطلبات الإخلاء عدداً وأبعاداً محددة لمخارج الطوارئ (Emergency Exits)، كما قد تفرض أوزان معينة أنظمة تفريغ الوقود في الجو (Fuel Jettisoning System) وعتاد هبوط متعدد العجلات.</p>`,
    },
    {
      type: 'heading',
      text: '4.1.3 كيف تصمّم طائرة جيدة؟ الوصايا الثلاث عشرة (How to Design a Good Aircraft)',
      sub: 'قواعد كندال بيركنز (Kendall Perkins) الذهبية من كتيب شركة ماكدونيل للطائرات (McDonnell Aircraft Corp., 1954).',
    },
    {
      type: 'prose',
      html: `<p>في عام 1954 صاغ كندال بيركنز (Kendall Perkins)، نائب رئيس الهندسة في شركة ماكدونيل للطائرات (McDonnell Aircraft Corp.)، كتيباً نادراً يجمع جوهر الحكمة التصميمية في 13 قاعدة لا تزال صالحة حتى اليوم:</p>`,
    },
    {
      type: 'steps',
      title: 'الوصايا الثلاث عشرة لتصميم طائرة جيدة (Perkins 13 Design Rules)',
      items: [
        'المتطلبات (Requirements): لا تحد عنها ولا تتجاوزها دون مبرر؛ ولتقليل الكلفة والمخاطر طبّق قاعدة: «عند الشك، احذفه (When in doubt, leave it out)».',
        'الكفاءة (Efficiency): صمم طائرة تقدم أعلى أداء مقابل كل دولار وبأقل استهلاك للقدرة والوقود والوزن.',
        'البساطة (Simplicity): البساطة تحسن كل معيار هندسي تقريباً (الوزن، التكلفة، الصيانة، الموثوقية)، وحذف الأجزاء غير الضرورية دائماً يتطلب جهداً إبداعياً أكبر.',
        'اليقين (Certainty): «حلّل؛ وقبل أن تقرر كن متيقناً (Analyze. Before you decide, be sure)» — قاوم الحدس السطحي لصالح الحساب الفيزيائي والاختبار.',
        'الموثوقية (Reliability): استخدم مكونات مجربة متى أمكن، واختر أقل الترتيبات حساسية للفشل دون الوقوع في التكرار المفرط غير المبرر.',
        'الوزن (Weight): «إن لم تكن خفيفة فهي ليست جيدة (If it isn’t light, it isn’t good)» — كل كيلوغرام زائد يضرب باقي المكونات ككرة ثلج.',
        'الكبح الهوائي (Drag): اجعل الأسطح ملساء ومتصلة الانحناء (Make it smooth) وتجنب النتوءات وفقاعات الانفصال.',
        'التكلفة (Cost): صمم من أجل الأداء مقابل التكلفة الإجمالية (Performance per Dollar)، ولا تدفع سعراً مضاعفاً لميزة هامشية.',
        'الصيانة (Maintenance): يسّر الوصول إلى الأجزاء، وقلل الوقت اللازم للفحص والاستبدال (Turnaround Time).',
        'الجدول الزمني (Scheduling): التأخير الزمني يكافئ تراجعاً في الأداء التنافسي (Time Equals Performance).',
        'الحداثة (Newness): احرص أن يكون التصميم متقدماً لعصره لا مجرد نسخة مكررة من الماضي.',
        'التدرج التقدمي (Progressiveness): «كن تقدمياً ولكن بتحفظ (Be progressive, but do it conservatively)» — قلل المخاطر التقنية غير المختبرة.',
        'التكامل (Integration): قاوم العشوائية بين الأقسام (الإنشاءات، الإيروديناميكا، الأنظمة، الدفع) واجعل التكامل الكلي هو الحكم النهائي.',
      ],
    },
    {
      type: 'heading',
      text: '4.1.4 ملخص أهداف التكوين الشائعة (Summary of Common Configuration Targets)',
      sub: 'الدوافع الخمسة لقرارات التطوير في الصناعة والأهداف الهندسية الثلاثة عشر لتخطيط الطائرة.',
    },
    {
      type: 'prose',
      html: `<p>قبل رسم أي خط، تحدد شركات الطيران أولوياتها تحت ضغط خمس قوى صناعية كبرى: (1) احتياجات السوق وتوقيته (Market Needs and Timing)، (2) الأولويات الحكومية (Government Priorities)، (3) تحركات المنافسين (Competitor Actions)، (4) جاهزية التقنية (Technology Readiness)، و(5) الاعتبارات المالية (Fiscal Considerations). وبمجرد تثبيت الأولويات، يجب أن يستوفي التكوين المقترح قائمة الأهداف الشائعة التالية:</p>`,
    },
    {
      type: 'table',
      caption: 'الجدول التلخيصي لأهداف التكوين الشائعة في الطيران العام (Common Configuration Targets)',
      headers: ['الهدف الهندسي (Target)', 'المعنى والتطبيق التصميمي (Engineering Meaning & Application)'],
      rows: [
        ['سهولة الوصول (Accessibility)', 'تسهيل دخول الركاب وحمولة الأمتعة، وإتاحة نقاط فحص سريعة لخزانات الوقود والزيت والإلكترونيات والمحركات ومعدات الهبوط.'],
        ['الجماليات (Aesthetics)', 'المظهر المتناسق يعزز الثقة التجارية والقبول في السوق؛ كثيراً ما يبدو التصميم الصحيح إيروديناميكياً جذاباً بطبيعته.'],
        ['المقصورة وقمرة القيادة (Cabin & Cockpit)', 'توفير مساحة مريحة من المئين الخامس إلى الخامس والتسعين (5th–95th Percentile)، وتجنب مرور عارضة الجناح داخل الحيز المأهول، مع تقليل مساحة المقطع الأمامي (Frontal Area) لخفض الكبح.'],
        ['القابلية للاعتماد (Certifiability)', 'إمكانية إثبات الامتثال للوائح (مثل 14 CFR Part 23/25) بتكلفة مقبولة دون اختبار تصاميم غير نمطية شديدة التعقيد.'],
        ['مجال الرؤية (Field of View, FOV)', 'تمكين الطيار من رؤية المدرج والمجال الجوي، وتفادي حجب الجناح العالي للرؤية داخل المنعطفات أو الجناح المنخفض للأسفل.'],
        ['العمليات الأرضية (Ground Operations)', 'ثبات التوازن على الأرض عبر اختيار عرض مسار العجلات (Wheel Track) وقاعدة العجلات (Wheelbase) ومنع انقلاب الذيل أو الميول الطرفية.'],
        ['الكبح المنخفض (Low Drag)', 'نعومة الخطوط الخارجية وتجنب الزوايا الحادة التي تولد فقاعات انفصال (Separation Bubbles) أو موجات صدمة محلية أو كبح تداخل (Interference Drag).'],
        ['قابلية الصيانة (Maintainability)', 'تقليل عدد اللوحات والبراغي وتوحيد قطع الغيار لتقليص ساعات الصيانة لكل ساعة طيران (MMH/FH).'],
        ['قابلية التصنيع (Manufacturability)', 'تبسيط الانحناءات المزدوجة غير الضرورية وتقليل عدد الأجزاء (Part Count) لتخفيض كلفة القوالب والتجميع.'],
        ['الموثوقية (Reliability)', 'خفض معدلات الأعطال المتوقعة عبر بساطة التمديدات والمفاصل وحمايتها من الاهتزازات والحرارة.'],
        ['السلامة (Safety)', 'تحمل حوادث الاصطدام (Crashworthiness)، إبعاد الوقود عن المقصورة، وتطبيق القاعدة الذهبية: «زاوج محركاً جديداً بطائرة قديمة، أو محركاً قديماً بطائرة جديدة؛ ولكن لا تزاوج أبداً محركاً جديداً بطائرة جديدة».'],
        ['تعقيد الأنظمة (System Complexity)', 'الحد من «الأنظمة الفرعية» (Child Systems) التي تنشأ فقط لحل مشاكل «أنظمة أم» (Parent Systems) معقدة (مثل أنظمة تدفئة معقدة بسبب اختيار غير مناسب).'],
        ['الوزن والتصميم مزدوج المنفعة (Weight & Dual Utility)', 'إعطاء المكون أكثر من وظيفة واحدة (مثل استخدام أنبوب سحب الهواء كدعامة هيكلية أو الجناح كخزان وقود مدمج Wet Wing).'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-cabin-fuselage-drag',
        title: 'المقطع الأمامي للمقصورة ونحافة الجسم والحمولة المفيدة (Cabin Frontal Area, Fineness & Useful Load)',
        tex: String.raw`A_{\text{front}} = \frac{\pi}{4}D_f^2, \qquad f = \frac{L_f}{D_f}, \qquad \frac{m_{\text{useful}}}{m_{\text{tot}}} = \frac{m_{\text{tot}} - m_{\text{empty}}}{m_{\text{tot}}}`,
        vars: [
          { sym: 'A_{\\text{front}}', name: 'مساحة المقطع الأمامي للجسم (Fuselage Frontal Area)', unit: 'm²' },
          { sym: 'D_f', name: 'القطر المكافئ للجسم/المقصورة (Equivalent Fuselage Diameter)', unit: 'm' },
          { sym: 'L_f', name: 'طول الجسم الكلي (Fuselage Length)', unit: 'm' },
          { sym: 'f', name: 'نسبة النحافة (Fineness Ratio)', unit: '—' },
          { sym: 'm_{\\text{useful}}', name: 'الحمولة المفيدة (Useful Load: ركاب + وقود + احتياط)', unit: 'kg' },
        ],
        note: 'كل توسعة غير مدروسة في عرض المقصورة $D_f$ ترفع مساحة المقطع الأمامي مربعاً ($D_f^2$) وتزيد المساحة المبللة للجسم ($S_{\\text{wet},f}$) والكبح الطفيلي ($C_{D0}$) والوزن الفارغ ($m_{\\text{empty}}$) معاً.',
        live: (ctx) => {
          const s = computeConfigLayout(ctx);
          return {
            substitution: String.raw`A_{\text{front}} = \frac{\pi}{4}(${fmt(s.dFusM, 2)})^2 = ${fmt(s.aFrontM2, 3)}\ \text{m}^2, \qquad f = \frac{${fmt(s.lFusM, 2)}}{${fmt(s.dFusM, 2)}} = ${fmt(s.fineness, 2)}`,
            rows: [
              { label: 'مساحة المقطع الأمامي (Frontal Area)', sym: 'A_{\\text{front}}', value: fmt(s.aFrontM2, 3), unit: 'm²', accent: 'drag' },
              { label: 'نسبة النحافة (Fineness Ratio)', sym: 'L_f/D_f', value: fmt(s.fineness, 2), unit: '—', accent: 'accent' },
              { label: 'المساحة المبللة للجسم (Wetted Area)', sym: 'S_{\\text{wet},f}', value: fmt(s.sWetFusM2, 2), unit: 'm²' },
              { label: 'نسبة الحمولة المفيدة (Useful Load Fraction)', sym: 'm_u/m_0', value: fmt(s.usefulFracPct, 1), unit: '%', accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر 1: هندسة المقصورة والجسم والكبح الطفيلي (Cabin & Fuselage Trade-Off Lab)',
      intro: 'غيّر قطر المقصورة $D_f$ وطول الجسم $L_f$ والحمولة والسرعة وراقب في المشهد الثلاثي الأبعاد والنتائج كيف يتنافس اتساع المقصورة مع الكبح الطفيلي ($C_{D0}$) ومدى الطيران.',
      params: [
        { key: 'fuselage_diameter_m', label: 'قطر الجسم/المقصورة (Fuselage Diameter)', symbol: 'D_f', unit: 'm', min: 0.7, max: 2.5, step: 0.05, decimals: 2, hint: 'القطر القياسي لطائرة بمقعدين جنباً إلى جنب ~1.10–1.20 m.' },
        { key: 'fuselage_length_m', label: 'طول الجسم (Fuselage Length)', symbol: 'L_f', unit: 'm', min: 5.0, max: 15.0, step: 0.1, decimals: 2, hint: 'نسبة النحافة المثلى (Optimum Fineness Ratio) للطيران دون الصوتي تقارب 6 إلى 8.' },
        { key: 'payload_mass_kg', label: 'كتلة الحمولة الصافية (Payload Mass)', symbol: 'm_{\\text{pay}}', unit: 'kg', min: 50, max: 700, step: 10, decimals: 0 },
        { key: 'airspeed_ms', label: 'سرعة الطيران الحقيقية (True Airspeed)', symbol: 'V_\\infty', unit: 'm/s', min: 30, max: 130, step: 1, decimals: 1 },
      ],
      note: 'راقب ارتفاع الكبح الكلي ونقصان نسبة الرفع إلى الكبح (L/D) كلما كبر قطر المقصورة دون تقليل بقية المكونات.',
    },
    {
      type: 'results',
      title: 'مؤشرات المقصورة والجسم والأداء (Cabin & Performance Metrics)',
      metrics: [
        { label: 'الكبح الطفيلي (Parasite Drag)', symbol: 'C_{D0}', digits: 4, accent: 'drag', value: (ctx) => ctx.output.cd0 },
        { label: 'قوة الكبح الكلية (Total Drag)', symbol: 'D', unit: 'N', digits: 0, accent: 'drag', value: (ctx) => ctx.output.drag_n },
        { label: 'نسبة الرفع إلى الكبح (L/D Ratio)', symbol: 'L/D', digits: 2, accent: 'lift', value: (ctx) => ctx.output.ld_ratio },
        { label: 'الوزن الفارغ (Empty Mass)', symbol: 'm_{\\text{empty}}', unit: 'kg', digits: 0, accent: 'weight', value: (ctx) => ctx.output.weights.m_empty_kg },
        { label: 'الحمولة المفيدة (Useful Load)', symbol: 'm_{\\text{useful}}', unit: 'kg', digits: 0, accent: 'accent', value: (ctx) => ctx.output.weights.m_tot_kg - ctx.output.weights.m_empty_kg },
        { label: 'المدى التقديري (Range)', symbol: 'R', unit: 'km', digits: 0, accent: 'thrust', value: (ctx) => ctx.output.range_km },
      ],
    },
    {
      type: 'chart',
      chart: 'dragPolar',
      title: 'قطبية الكبح الحية مع تغيّر حجم الجسم (Live Drag Polar)',
      caption: 'كل زيادة في المقطع الأمامي والمساحة المبللة للمقصورة تدفع منحنى القطبية نحو اليمين (زيادة C_D0).',
    },

    // =========================================================================
    // 4.1.5 PAST & PRESENT DIRECTIONS + 4.1.6 COMPONENT RECOGNITION
    // =========================================================================
    {
      type: 'heading',
      text: '4.1.5 الاتجاهات الماضية والحاضرة في تصميم الطائرات (Past and Present Directions in Aircraft Design)',
      sub: 'تمييز الصيحات الهندسية العابرة (Fads) عن المبادئ الفيزيائية الدائمة عبر قرن من الطيران.',
    },
    {
      type: 'prose',
      html: `<p>يمر تصميم الطائرات بموجات من التفضيلات الشكلية أو «الصيحات الهندسية» (Design Fads) التي قد تكون مبنية على قيود تقنية حقيقية في عصرها أو مجرد اندفاع جماعي نحو مظهر عصري سرعان ما يختفي عند أول اختبار عملي قاسٍ. يوضح الجدول 4-1 أبرز تلك التحولات من العقد الثاني للقرن العشرين حتى العقد الثاني من القرن الحادي والعشرين:</p>`,
    },
    {
      type: 'table',
      caption: 'الجدول 4-1: صيحات تصميمية مختارة عبر العقود (Selected Fads in Aircraft Design by Decade)',
      headers: ['العقد (Decade)', 'أبرز التوجهات والصيحات الهندسية (Selected Fads & Trends)'],
      rows: [
        ['1910s', 'المحركات الدوارة (Rotary Engines)، الأجنحة ثنائية السطح (Biplanes)، والأجنحة ثلاثية السطح (Triplanes).'],
        ['1920s', 'أجنحة القرص المظلي (Parasol Wings)، الهياكل القماشية والخشبية، والنوافذ الأمامية المائلة للأمام (Forward Sloping Windshields).'],
        ['1930s', 'الطائرات أحادية السطح (Monoplanes)، المراوح متغيرة الخطوة (Variable Pitch Propellers)، وتغطية المحركات (Engine Cowlings).'],
        ['1940s', 'بزوغ النفاثات (Jets)، الأجنحة المرتدة للخلف (Swept Wings)، الذيل على شكل V (V-Tails)، وأجنحة السهم المنخفضة السطح.'],
        ['1950s', 'الأجنحة المثلثة (Delta Wings)، الأجنحة المرتدة للأمام (Forward-Swept Wings)، المحركات المدفونة في الجذر (Buried Engines)، والذيل على شكل T (T-Tails).'],
        ['1960s', 'التوجيه الشعاعي للدفع والإقلاع العمودي (Vectored Thrust / VTOL)، الأجنحة متغيرة الارتداد (Swing Wings)، وركائز تحت الجناح (Underwing Pylons).'],
        ['1970s', 'المقاطع الحرجة فوق الصوتية (Supercritical Airfoils)، الجنيحات الطرفية (Winglets)، وبطون الكانارد الأمامية (Canard Configurations).'],
        ['1980s', 'المواد المركبة الكاملة (All-Composite Airframes)، والمراوح العنفية المفتوحة (Prop-Fans).'],
        ['1990s', 'الإخفاء الراداري والتخفي (Stealth Faceting)، والمحركات الدافعة الخلفية في الطيران العام.'],
        ['2000s', 'المظلات الباليستية لكامل هيكل الطائرة (Ballistic Recovery Systems)، والنفاثات الخفيفة جداً (Very Light Jets, VLJs).'],
        ['2010s', 'فوهات العادم المسننة (Chevrons)، أطراف الأجنحة المائلة للخلف (Raked Wingtips)، والطائرات الكهربائية والهجينة (Electric & Hybrid-Electric Aircraft).'],
      ],
    },
    {
      type: 'dialogue',
      scene: 'مكتب التصميم التمهيدي — نقاش حول تجنب الصيحات الشكلية غير المبررة',
      lines: [
        {
          who: 'كبير المصممين',
          role: 'Chief Engineer',
          tone: 'chief',
          text: 'العميل يطلب جناحاً مرتداً للأمام (Forward-Swept Wing) وذيلاً بشكل V المقلوب مع محركين مدفونين لأن ذلك «يبدو مستقبلياً»!',
        },
        {
          who: 'المهندسة الجونير',
          role: 'Configuration Engineer',
          tone: 'junior',
          text: 'انتبه يا سيدي: القاعدة الرابعة لبيركنز تقول «حلّل قبل أن تقرر»! الجناح المرتد للأمام يفرض صلابة التواء عالية لمنع التباعد الهوائي الإنشائي (Aeroelastic Divergence)، والمحركات المدفونة ترفع خسائر الضغط وتصعّب الصيانة.',
        },
        {
          who: 'مهندس الديناميكا الهوائية',
          role: 'Aerodynamicist',
          tone: 'aero',
          text: 'الأخطر أننا لن نقع في فخ «مزاوجة محرك جديد بطائرة جديدة»! لنقارن البدائل في مصفوفة القرار الموزونة (Decision Matrix) بالأرقام والوزن والكبح والسلامة قبل رسم أي نموذج نهائي.',
        },
      ],
    },
    {
      type: 'heading',
      text: '4.1.6 التعرف على مكونات الطائرة (Aircraft Component Recognition)',
      sub: 'تموضع الحساسات والمكونات الدقيقة: بين متطلبات الديناميكا الهوائية وتداخل الأنظمة.',
    },
    {
      type: 'prose',
      html: `<p>لا ينتهي تخطيط التكوين عند الجناح والذيل والجسم فقط، بل يمتد إلى التموضع الدقيق للمكونات الفرعية مثل أنابيب بيتوت (Pitot Tubes) ومنافذ الضغط الساكن (Static Ports) ومداخل الهواء (Inlet Scoops) والهوائيات (Antennas) ومشغلات السطوح المتحركة. يجب وضع منفذ الضغط الساكن في نقطة على جسم الطائرة يبقى عندها معامل الضغط ($C_p$) ثابتاً قدر الإمكان مع تغير زاوية الهجوم (Angle of Attack, AOA) وبعيداً عن الدوامات أو غسيل المروحة.</p>
<p>ويؤكد الفصل على التمييز المصطلحي الدقيق للمكونات الرئيسية الثلاثة الظاهرة في طائرات مرجعية مثل سيسنا 337 سكاي ماستر (Cessna 337 Skymaster — تكوين الدفع والسحب الترادفي Push-Pull)، وسيسنا T-37، وبوينغ 727 وبوينغ 737-800 في وضع الهبوط (Landing Configuration):</p>
<ul>
  <li><strong>جسم الطائرة (Fuselage):</strong> البدن الرئيسي الذي يحوي الطاقم والركاب والبضائع وتُثبّت عليه الأجنحة والذيل.</li>
  <li><strong>مجموعة الذيل (Empennage):</strong> تشتق الكلمة من الفرنسية وتعني «تثبيت الريش على السهم» (Feathering an Arrow)، وتضم الموازن الأفقي (Horizontal Stabilizer) والرافع (Elevator) والموازن العمودي (Vertical Stabilizer) والدفة (Rudder).</li>
  <li><strong>حاوية المحرك (Nacelle):</strong> الغلاف الانسيابي الخارجي الذي يضم المحرك عند تثبيته منفصلاً عن جسم الطائرة (على الجناح أو الذيل).</li>
</ul>`,
    },

    // =========================================================================
    // 4.2 THE FUNDAMENTALS OF THE CONFIGURATION LAYOUT
    // =========================================================================
    {
      type: 'heading',
      text: '4.2 أساسيات تخطيط التكوين (The Fundamentals of the Configuration Layout)',
      sub: 'تقييم البدائل بأوزان نسبية عادلة، ومعايرة التصميم بجدول الفئات الست (Table 4-2).',
    },
    {
      type: 'prose',
      html: `<p>المزالق الشائعة عند تقييم التشكيلات تكمن في التعامل مع قائمة «الإيجابيات والسلبيات» (Pros and Cons) كما لو أن كل نقطة لها الوزن نفسه! فمثلاً عند دراسة أثر غسيل المروحة (Propwash) على الذيل الأفقي: قد يقصر مسافة الإقلاع بمقدار 100 قدم (مكسب تشغيلي ضخم في المدارج القصيرة) مقابل زيادة في الكبح مقدارها 0.5 باوند قوة فقط (أي نحو 0.2% من الكبح الكلي). إن وزن هذا الأثر بالمنهجية الكمية يمنع استبعاد تكوين ممتاز بسبب سلبية هامشية.</p>`,
    },
    {
      type: 'table',
      caption: 'الجدول 4-2: الخصائص النموذجية لمختلف فئات الطائرات (Typical Properties of Various Aircraft Classes)',
      headers: [
        'فئة الطائرة (Class)',
        'الباع b (m / ft)',
        'مساحة الجناح S (m² / ft²)',
        'استطالة الجناح AR / الاستدقاق λ',
        'استطالة الذيل الأفقي AR_H / λ_H',
        'استطالة الذيل العمودي AR_V / λ_V',
        'الوزن الفارغ / الإقلاعي (kg)',
        'تحميل الجناح W/S (N/m² / psf)',
      ],
      rows: [
        [
          'الرياضية الخفيفة (LSA)',
          '8.5–10.7 m (28–35 ft)',
          '9.3–13.9 m² (100–150 ft²)',
          '6.5–8.5 / 0.5–1.0',
          '3.5–5.0 / 0.4–1.0',
          '1.2–1.8 / 0.4–0.8',
          '270–385 / 540–600',
          '430–620 (9–13 psf)',
        ],
        [
          'الطيران العام بمروحة واحدة (Single-Prop GA)',
          '9.1–11.6 m (30–38 ft)',
          '13.0–18.6 m² (140–200 ft²)',
          '6.0–8.5 / 0.5–1.0',
          '3.5–5.0 / 0.4–1.0',
          '1.2–1.9 / 0.4–0.8',
          '540–860 / 900–1,600',
          '575–1,050 (12–22 psf)',
        ],
        [
          'الطائرات الشراعية (Sailplanes)',
          '15.0–24.0 m (49–79 ft)',
          '9.3–14.9 m² (100–160 ft²)',
          '18–30+ / 0.35–0.65',
          '4.5–6.5 / 0.4–0.7',
          '1.4–2.0 / 0.4–0.7',
          '230–360 / 340–680',
          '290–480 (6–10 psf)',
        ],
        [
          'طائرات الركاب المروحية الإقليمية (Commuter Propliners)',
          '18.3–29.0 m (60–95 ft)',
          '32.5–74.3 m² (350–800 ft²)',
          '9.0–12.0 / 0.35–0.65',
          '4.0–5.5 / 0.4–0.6',
          '1.3–1.8 / 0.45–0.75',
          '4,500–13,600 / 7,500–23,000',
          '1,900–3,350 (40–70 psf)',
        ],
        [
          'طائرات رجال الأعمال النفاثة (Bizjets)',
          '13.7–27.4 m (45–90 ft)',
          '23.2–74.3 m² (250–800 ft²)',
          '6.5–9.0 / 0.25–0.45',
          '3.5–5.0 / 0.35–0.55',
          '1.1–1.6 / 0.4–0.7',
          '3,600–18,000 / 6,000–38,000',
          '2,150–4,300 (45–90 psf)',
        ],
        [
          'النفاثات التجارية (Commercial Jetliners)',
          '27.4–65.0 m (90–213 ft)',
          '83.6–510 m² (900–5,500 ft²)',
          '7.5–10.5 / 0.20–0.35',
          '3.5–5.0 / 0.30–0.50',
          '1.2–1.9 / 0.30–0.50',
          '25,000–190,000 / 45,000–400,000',
          '4,300–7,200 (90–150 psf)',
        ],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-class-benchmark',
        title: 'مطابقة التكوين مع معايير الجدول 4-2 (Table 4-2 Class Geometry Benchmark)',
        tex: String.raw`\frac{W}{S}, \qquad AR = \frac{b^2}{S}, \qquad AR_H = \frac{b_H^2}{S_H}, \qquad AR_V = \frac{b_V^2}{S_V}`,
        vars: [
          { sym: 'W/S', name: 'تحميل الجناح (Wing Loading)', unit: 'N/m² (psf)' },
          { sym: 'AR', name: 'نسبة استطالة الجناح (Wing Aspect Ratio)', unit: '—' },
          { sym: 'AR_H', name: 'نسبة استطالة الذيل الأفقي (HT Aspect Ratio)', unit: '—' },
          { sym: 'AR_V', name: 'نسبة استطالة الذيل العمودي (VT Aspect Ratio)', unit: '—' },
        ],
        note: 'لفئة الطيران العام ذات المحرك المروحي الواحد (Single-Prop GA): يستهدف $AR \\in [6.0, 8.5]$ و $W/S \\in [575, 1050]\\ \\text{N/m}^2$ و $AR_H \\in [3.5, 5.0]$ و $AR_V \\in [1.2, 1.9]$.',
        live: (ctx) => {
          const s = computeConfigLayout(ctx);
          return {
            substitution: String.raw`AR = \frac{${fmt(s.bM, 2)}^2}{${fmt(s.sM2, 2)}} = ${fmt(s.arWing, 2)}, \qquad \frac{W}{S} = ${fmt(s.wsNm2, 0)}\ \text{N/m}^2\ (${fmt(s.wsPsf, 1)}\ \text{psf})`,
            rows: [
              { label: 'تحميل الجناح (Wing Loading)', sym: 'W/S', value: `${fmt(s.wsNm2, 0)} (${fmt(s.wsPsf, 1)} psf)`, unit: 'N/m²', accent: 'weight' },
              { label: 'استطالة الجناح (Wing Aspect Ratio)', sym: 'AR', value: fmt(s.arWing, 2), unit: '—', accent: s.arWing >= 6 && s.arWing <= 8.5 ? 'lift' : 'warn' },
              { label: 'استطالة الذيل الأفقي (HT Aspect Ratio)', sym: 'AR_H', value: fmt(s.arHT, 2), unit: '—', accent: s.arHT >= 3.5 && s.arHT <= 5.0 ? 'lift' : 'warn' },
              { label: 'استطالة الذيل العمودي (VT Aspect Ratio)', sym: 'AR_V', value: fmt(s.arVT, 2), unit: '—', accent: s.arVT >= 1.2 && s.arVT <= 1.9 ? 'lift' : 'warn' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // 4.2.1 VERTICAL WING LOCATION + 4.2.2 WING CONFIGURATION
    // =========================================================================
    {
      type: 'heading',
      text: '4.2.1 الموقع الرأسي للجناح (Vertical Wing Location)',
      sub: 'من الجناح المنخفض (Low Wing) إلى الوسطي (Mid) والكتفي (Shoulder) والعالي (High) والمظلي (Parasol).',
    },
    {
      type: 'prose',
      html: `<p>يمثل الشكل 4-6 في المرجع المواضع الرأسية الخمسة للجناح بالنسبة لجسم الطائرة: <strong>المنخفض (Low Wing)</strong>، <strong>الوسطي (Mid Wing)</strong>، <strong>الكتفي (Shoulder Wing)</strong>، <strong>العالي (High Wing)</strong>، و<strong>المظلي (Parasol Wing)</strong>. ومن الأساطير الشائعة أن الجناح المنخفض أسرع أو أكثر كفاءة بالضرورة من العالي؛ ويدحض المؤلف ذلك بمقارنة واقعية على ارتفاع 4,000 قدم بقدرة 75%: تحقق طائرة <em>سيسنا 152 (Cessna 152)</em> ذات الجناح العالي سرعة 103 KTAS بقدرة 110 BHP، بينما تحقق <em>بايبر توماهوك (Piper Tomahawk)</em> ذات الجناح المنخفض 104 KTAS بقدرة 112 BHP، و<em>بيتش سكيبّر (Beech Skipper)</em> 105 KTAS بقدرة 115 BHP! الفارق الجوهري يكمن في الاعتبارات الأربعة التالية:</p>
<ol>
  <li><strong>مجال الرؤية (Field of View, FOV):</strong> في الجناح العالي يعوق الجناح الرؤية داخل المنعطفات (Turning Obstruction) ما لم تُضف نوافذ سقفية (Roof Transparencies) أو يُقدم مقعد الطيار كما في طائرة <em>SAAB MFI-15</em> ذات الجناح الكتفي المائل للأمام؛ بينما يعوق الجناح المنخفض رؤية الأرض أسفل الطائرة وتغطي مقدمة الطائرة رؤية التوجيه كما في <em>Bell XP-77</em>.</li>
  <li><strong>التأثير على هيكل الطائرة (Impact on Airframe):</strong> الجناح العالي يتيح تغذية الوقود بالجاذبية (Gravity-Fed Fuel) دون مضخات إلزامية، في حين يتطلب الجناح المنخفض ممراً مضاداً للانزلاق على الجناح (Wing-Walk) ومضخة وقود. كما تعمل الدعامات (Struts) في الجناح العالي في حالة شد (Tension) أثناء المناورات الموجبة أما في الجناح المنخفض فتعمل في انضغاط (Compression) مما يعرضها لخطر الانبعاج (Buckling) مثل <em>VP-1</em> و<em>DH-53</em>. كذلك قد تضيق العارضة العابرة ارتفاع المقصورة كما في <em>Fokker F-27</em> أو تفرض رفع الأرضية كما في <em>Tu-104B</em> أو استخدام أطر دائرية محيطية (Hoop Frames) كما في <em>F-16</em> و<em>Hansa Jet</em> و<em>Piaggio P-180</em> و<em>Piper Aerostar</em>.</li>
  <li><strong>خصائص الطيران والتشغيل (Flight & Operational Characteristics):</strong> يبرز التأثير الأرضي (Ground Effect) بوضوح في الجناح المنخفض مسبباً «الطفو» (Floating) عند الهبوط إن زادت السرعة؛ بينما تفضل طائرات المناطق الوعرة (Bush Planes) الجناح العالي لابتعاده عن الصخور والأعشاب والمياه. ومن ناحية استقرار التدحرج (Roll Stability, $C_{l\beta}$)، يتمتع الجناح العالي بأثر ثنائي سطح طبيعي (Natural Dihedral Effect)، بينما تُفضل الطائرات الاستعراضية (Aerobatic Aircraft مثل <em>Extra 300</em> و<em>Su-31</em> و<em>Slick 360</em>) الجناح الوسطي (Mid Wing) لتحقيق استقرار تدحرج متعادل (Neutral Roll Stability) في الطيران المقلوب.</li>
  <li><strong>الأجنحة المظلية (Parasol Wings):</strong> يحمل الجناح المظلي فوق الجسم عبر دعامات (مثل <em>PBY-5 Catalina</em> و<em>Dornier Wal / Seastar</em> و<em>S-Ray 007</em>). ورغم تحرير السطح العلوي النظيف للجناح لزيادة الرفع الأقصى، فإنه يعاني من منطقتين لكبح التداخل (Interference Drag Zones)، وانخفاض سرعة الرفرفة (Lower Flutter Speed)، وقابلية أكبر للتدحرج الهولندي (Dutch Roll).</li>
</ol>`,
    },
    {
      type: 'heading',
      text: '4.2.2 تكوين الجناح (Wing Configuration)',
      sub: 'أحادي السطح (Monoplane)، ثنائي السطح (Biplane)، ثلاثي السطح (Triplane)، نصف ثنائي السطح (Sesquiplane)، والكانارد والترادفي.',
    },
    {
      type: 'prose',
      html: `<p>يستعرض الشكل 4-8 الخيارات الهندسية لعدد الأجنحة وترتيبها: <strong>أحادي السطح (Monoplane)</strong> هو المعيار الحديث لتفوقه في انخفاض الكبح وبساطة التثبيت. أما <strong>ثنائي السطح (Biplane)</strong> و<strong>ثلاثي السطح (Triplane)</strong> فيعانيان من تداخل إيروديناميكي سلبي لأن منطقة الضغط المنخفض فوق الجناح السفلي تتواجه مع منطقة الضغط المرتفع تحت الجناح العلوي، وإن كانا يتيحان باعاً أصغر ومناورة تدحرج سريعة. أما تكوين <strong>نصف ثنائي السطح (Sesquiplane)</strong> حيث يكون الجناح السفلي أصغر باعاً وأوتاراً من العلوي، فيُنتج أربع دوامات طرفية (Four Wingtip Vortices) مفيدة جداً في طائرات الرش الزراعي (Agricultural Spraying) لتوزيع الرذاذ على المحاصيل. وأخيراً فإن تكويني <strong>الكانارد (Canard)</strong> و<strong>الجناح الترادفي (Tandem Wing)</strong> يضعان سطح رفع أمام مركز الثقل؛ وكما سيتضح في فصل الاستقرار، فإن وضع سطحين رافعين متتاليين يجعل كلا السطحين يُزعزعان الاستقرار الطولي إذا لم يُضبط تحميل الجناحين ومعاملات العزم بعناية.</p>`,
    },

    // =========================================================================
    // 4.2.3 WING DIHEDRAL
    // =========================================================================
    {
      type: 'heading',
      text: '4.2.3 زاوية ثنائي السطح للجناح (Wing Dihedral)',
      sub: 'كيف يعيد ثنائي السطح الطائرة إلى الاستواء ذاتياً أثناء الانزلاق الجانبي (Sideslip)، وما البدائل الستة؟',
    },
    {
      type: 'prose',
      html: `<p>عندما تميل الطائرة بجناحها الأيمن للأسفل، يولد مركب الجاذبية انزلاقاً جانبياً (Sideslip) بزاوية $\\beta$ نحو الجناح المنخفض (الشكل 4-9). ونتيجة لميلان الجناح بزاوية ثنائي السطح $\\Gamma$، يتعرض الجناح الهابط لمركبة سرعة عمودية للأعلى تزيد زاوية هجومه الفعالة ($+\\Delta\\alpha$) بينما تنخفض زاوية هجوم الجناح الصاعد ($-\\Delta\\alpha$). ينتج عن هذا الفرق عزم تدحرج مستعيد (Restoring Rolling Moment, $C_{l\\beta} &lt; 0$) يعيد الأجنحة إلى الوضع الأفقي! وتشمل الأشكال الستة (الشكل 4-10):</p>
<ul>
  <li><strong>ثنائي السطح الموجب (Dihedral):</strong> ميل الجناح للأعلى نحو الأطراف لتحقيق استقرار التدحرج (Roll Stability).</li>
  <li><strong>المستوي (Flat):</strong> شائع في الأجنحة العالية حيث يوفر تداخل الجسم والجناح استقراراً جانبياً كافياً.</li>
  <li><strong>ثنائي السطح السالب (Anhedral):</strong> ميل الجناح للأسفل لتقليل الإفراط في الاستقرار الجانبي في الطائرات ذات الجناح العالي المرتد للخلف (مثل <em>C-5</em> و<em>BAe 146</em> و<em>Harrier</em>) ومنع التدحرج الهولندي المفرط.</li>
  <li><strong>ثنائي السطح المنكسر (Cranked Dihedral):</strong> قسم داخلي مستوٍ وأطراف مائلة للأعلى (مثل <em>Jodel</em> و<em>Robin</em> و<em>IA-58 Pucará</em> و<em>F-4 Phantom</em>).</li>
  <li><strong>جناح النورس (Gull-Wing):</strong> يرتفع عند الجذر ثم ينخفض أو يستوي، استُخدم في <em>F4U Corsair</em> لرفع الجذر ومنح المروحة الضخمة خلوصاً أرضياً مع تقليل طول معدات الهبوط، وفي <em>Ju-87 Stuka</em> لتحسين رؤية القاذف.</li>
  <li><strong>جناح النورس المقلوب (Inverted Gull-Wing):</strong> ينخفض من الجذر ثم يرتفع للأطراف كما في الطائرات المائية <em>Beriev Be-6 / Be-12</em> والطائرة الشراعية <em>Gö-3 Minimoa</em>، واستُعمل في قسم الوسط لقاذفة <em>B-25 Mitchell</em> لمعالجة التدحرج الهولندي وكذلك في <em>Stinson SR-10</em>.</li>
</ul>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-dihedral-sideslip',
        title: 'آلية ثنائي السطح في الانزلاق الجانبي وحجم الذيل العمودي (Dihedral Sideslip Effect & VT Volume)',
        tex: String.raw`v_{\text{side}} = V_\infty \tan\beta, \qquad \Delta\alpha_{\text{eff}} \approx \frac{v_{\text{side}}\sin\Gamma}{V_\infty}, \qquad V_V = \frac{S_V\,l_V}{S\,b}`,
        vars: [
          { sym: 'v_{\\text{side}}', name: 'مركبة السرعة الجانبية عند انزلاق 8° (Sideslip Velocity)', unit: 'm/s' },
          { sym: '\\Gamma', name: 'زاوية ثنائي السطح (Wing Dihedral Angle)', unit: 'deg' },
          { sym: '\\Delta\\alpha_{\\text{eff}}', name: 'تغير زاوية الهجوم على الجناح الهابط (Effective AOA Shift)', unit: 'deg' },
          { sym: 'V_V', name: 'معامل حجم الذيل العمودي (Vertical Tail Volume Coefficient)', unit: '—' },
        ],
        note: 'كلما زادت زاوية ثنائي السطح $\\Gamma$ أو السهم للخلف $\\Lambda_{c/4}$ ارتفع عزم الاستعادة في التدحرج ($C_{l\\beta}$). وللحفاظ على توازن بين الاستقرار الحلزوني والتدحرج الهولندي (Dutch Roll)، يجب موازنة $\\Gamma$ مع معامل حجم الذيل العمودي $V_V$.',
        live: (ctx) => {
          const s = computeConfigLayout(ctx);
          return {
            substitution: String.raw`v_{\text{side}} = ${fmt(ctx.flight.airspeed_ms, 1)}\tan(8^\circ) = ${fmt(s.vSideMs, 2)}\ \text{m/s}, \qquad \Delta\alpha_{\text{eff}} \approx ${fmt(s.deltaAlphaDihedralDeg, 2)}^\circ`,
            rows: [
              { label: 'زاوية ثنائي السطح (Wing Dihedral)', sym: '\\Gamma', value: fmt(s.dihedralDeg, 2), unit: 'deg', accent: s.dihedralDeg >= 0 ? 'lift' : 'warn' },
              { label: 'تغير زاوية الهجوم عند انزلاق 8° (Sideslip Δα)', sym: '\\Delta\\alpha', value: fmt(s.deltaAlphaDihedralDeg, 3), unit: 'deg', accent: 'accent' },
              { label: 'السهم الربع-وتري (Quarter-Chord Sweep)', sym: '\\Lambda_{c/4}', value: fmt(s.sweepDeg, 1), unit: 'deg' },
              { label: 'معامل حجم الذيل العمودي (VT Volume Ratio)', sym: 'V_V', value: fmt(s.vTailVol, 4), unit: '—', accent: s.vTailVol >= 0.03 ? 'lift' : 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر 2: الجناح وثنائي السطح والسهم والاستطالة (Wing Geometry & Dihedral Lab)',
      intro: 'عدّل زاوية ثنائي السطح ($\\Gamma$) والسهم ($\\Lambda_{c/4}$) والباع ($b$) ونسبة الاستدقاق ($\\lambda$) وراقب تغير شكل الجناح ثلاثي الأبعاد وتوزيع الرفع عبر الباع (Spanwise Lift Distribution).',
      params: [
        { key: 'dihedral_deg', label: 'زاوية ثنائي السطح (Wing Dihedral)', symbol: '\\Gamma', unit: 'deg', min: -6, max: 10, step: 0.25, decimals: 2, hint: 'الأجنحة المنخفضة تحتاج عادة 4°–7° بينما العالية تكتفي بـ 1°–3°.' },
        { key: 'sweep_qc_deg', label: 'زاوية السهم الربع-وتري (Quarter-Chord Sweep)', symbol: '\\Lambda_{c/4}', unit: 'deg', min: -10, max: 35, step: 0.5, decimals: 1, hint: 'السهم الخلفي يضيف أثر ثنائي سطح مكافئ ويزيح مركز الضغط.' },
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 7.0, max: 22.0, step: 0.2, decimals: 2 },
        { key: 'taper_ratio', label: 'نسبة الاستدقاق (Taper Ratio)', symbol: '\\lambda', unit: '—', min: 0.3, max: 1.0, step: 0.02, decimals: 2 },
      ],
      note: 'نسبة استدقاق قريبة من 0.45 تقترب من التوزيع الإهليلجي المثالي (Elliptical Lift) بينما الاستدقاق الحاد دون 0.3 يسرّع انهيار الطرف (Tip Stall).',
    },
    {
      type: 'chart',
      chart: 'liftDistribution',
      title: 'توزيع الرفع عبر باع الجناح مع السهم والاستدقاق (Spanwise Lift Distribution)',
      caption: 'قارن التوزيع المحسوب بحلّال VLM مع التوزيع الإهليلجي المرجعي ومعامل الرفع الأقصى للمقطع.',
    },

    // =========================================================================
    // 4.2.4 WING STRUCTURAL CONFIGURATION
    // =========================================================================
    {
      type: 'heading',
      text: '4.2.4 التكوين الإنشائي للجناح: كابولي أم مدعوم بدعامة؟ (Wing Structural Configuration)',
      sub: 'التكافؤ الميكانيكي للأحمال: لماذا يتعرض الجناح الكابولي لـ 2.3 ضعف القص و4 أضعاف عزم الانحناء؟',
    },
    {
      type: 'prose',
      html: `<p>تندرج أجنحة الطائرات تحت فئتين رئيسيتين: <strong>الجناح الكابولي الحر (Cantilever Wing)</strong> المثبت عند الجذر فقط، و<strong>الجناح المدعوم بدعامة (Strut-Braced Wing)</strong> المدعوم مائلًا نحو منتصف نصف الباع (الشكل 4-11). يكشف تحليل الأحمال الشبه منحرفة في الشكل 4-12 عن مفارقة هندسية بالغة الأهمية:</p>
<ul>
  <li><strong>قوى القص وعزوم الانحناء (Shear & Bending Moment):</strong> يتحمل الجناح الكابولي أقصى قوة قص مقدارها <strong>$2.3\\times V_{\\max}$</strong> وأقصى عزم انحناء عند الجذر مقداره <strong>$4\\times M_{\\max}$</strong> مقارنة بنظيره المدعوم بدعامة! هذا يعني هيكلاً داخلياً أخف بكثير لعارضة الجناح (Wing Spar) في التكوين المدعوم بدعامة.</li>
  <li><strong>ضريبة الكبح والانضغاط (Drag & Compression Trade-off):</strong> في المقابل، تفرض الدعامة المائلة كبحاً إضافياً وتداخلين إيروديناميكيين عند نقطتي اتصالها بالجسم والجناح، كما تنقل قوة انضغاط محورية عبر الجزء الداخلي من الجناح إلى جسم الطائرة (وفي الجناح المنخفض تصبح الدعامة نفسها تحت انضغاط في المناورات الموجبة). لذا يسود الجناح المدعوم بدعامة في الطائرات الخفيفة بطيئة السرعة، بينما يتفوق الكابولي بمجرد تجاوز سرعات العبور نحو 140–150 KTAS فأكثر.</li>
</ul>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-cantilever-strut',
        title: 'مقارنة القص وعزم الانحناء بين الكابولي والمدعوم بدعامة (Cantilever vs. Strut-Braced Structural Ratio)',
        tex: String.raw`V_{\max,\text{cant}} = 2.3\,V_{\max,\text{strut}}, \qquad M_{\max,\text{cant}} = 4.0\,M_{\max,\text{strut}}, \qquad M_{\text{root,cant}} \approx \left(\tfrac{1}{2}n_{\text{ult}}W\right)\,y_{cp}`,
        vars: [
          { sym: 'V_{\\max,\\text{cant}}', name: 'أقصى قوة قص في الكابولي (Cantilever Max Shear)', unit: 'N' },
          { sym: 'V_{\\max,\\text{strut}}', name: 'أقصى قوة قص في المدعوم بدعامة (Strut-Braced Max Shear)', unit: 'N' },
          { sym: 'M_{\\max,\\text{cant}}', name: 'أقصى عزم انحناء في الكابولي (Cantilever Root Moment)', unit: 'N·m' },
          { sym: 'M_{\\max,\\text{strut}}', name: 'أقصى عزم انحناء في المدعوم بدعامة (Strut-Braced Moment)', unit: 'N·m' },
          { sym: 'n_{\\text{ult}}', name: 'معامل الحمل الأقصى (Ultimate Load Factor)', unit: 'g' },
        ],
        note: 'كلما زادت نسبة سماكة الجناح ($t/c$) زاد العمق الإنشائي للعارضة، مما يقلل وزن العارضة في الجناح الكابولي لتعويض غياب الدعامة.',
        live: (ctx) => {
          const s = computeConfigLayout(ctx);
          return {
            substitution: String.raw`M_{\text{root,cant}} = ${fmtInt(s.mRootCantNm)}\ \text{N}\cdot\text{m} \;\longrightarrow\; M_{\text{root,strut}} = \frac{M_{\text{root,cant}}}{4} = ${fmtInt(s.mRootStrutNm)}\ \text{N}\cdot\text{m}`,
            rows: [
              { label: 'أقصى قص في الكابولي (Cantilever Max Shear)', sym: 'V_{\\text{cant}}', value: fmtInt(s.vMaxCantN), unit: 'N', accent: 'weight' },
              { label: 'أقصى قص في المدعوم بدعامة (Strut Max Shear ÷ 2.3)', sym: 'V_{\\text{strut}}', value: fmtInt(s.vMaxStrutN), unit: 'N', accent: 'lift' },
              { label: 'أقصى عزم انحناء كابولي (Cantilever Bending Moment)', sym: 'M_{\\text{cant}}', value: fmtInt(s.mRootCantNm), unit: 'N·m', accent: 'danger' },
              { label: 'أقصى عزم انحناء مدعوم بدعامة (Strut Moment ÷ 4)', sym: 'M_{\\text{strut}}', value: fmtInt(s.mRootStrutNm), unit: 'N·m', accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر 3: مقارنة الجناح الكابولي والمدعوم بدعامة ومعامل الحمل (Structural Layout Lab)',
      intro: 'غيّر معامل الحمل الأقصى ($n_{\\text{ult}}$)، نسبة السماكة ($t/c$)، ومساحة الجناح ($S$) لملاحظة أثرها على عزم الجذر الإنشائي ووزن الجناح الكلي (Wing Mass).',
      params: [
        { key: 'ult_load_factor', label: 'معامل الحمل الأقصى (Ultimate Load Factor)', symbol: 'n_{\\text{ult}}', unit: 'g', min: 3.0, max: 9.0, step: 0.1, decimals: 1, hint: 'فئة الطيران العادي (Normal Category): 3.8 × 1.5 = 5.7 g؛ الاستعراضية: 9.0 g.' },
        { key: 'thickness_ratio', label: 'نسبة السماكة للوتر (Thickness Ratio)', symbol: 't/c', unit: '—', min: 0.08, max: 0.20, step: 0.005, decimals: 3, hint: 'زيادة t/c تخفض وزن الجناح وتؤخر انهيار الحافة الأمامية ولكنها تزيد الكبح.' },
        { key: 'area_m2', label: 'مساحة الجناح (Wing Area)', symbol: 'S', unit: 'm²', min: 8.0, max: 32.0, step: 0.25, decimals: 2 },
      ],
      note: 'استبدال جناح مدعوم بدعامة بجناح كابولي يزيل كبح التداخل (~0.0045 في C_D0) ولكنه يفرض تصميم عارضة تتحمل 4 أضعاف عزم الانحناء!',
    },
    {
      type: 'results',
      title: 'مخرجات البنية الإنشائية والوزن (Structural & Weight Metrics)',
      metrics: [
        { label: 'كتلة الجناح (Wing Mass)', symbol: 'm_{\\text{wing}}', unit: 'kg', digits: 1, accent: 'weight', value: (ctx) => ctx.output.weights.m_wing_kg },
        { label: 'الوزن الكلي (Total Weight)', symbol: 'W', unit: 'N', digits: 0, accent: 'weight', value: (ctx) => ctx.output.weights.weight_n },
        { label: 'عزم الجذر الكابولي (Cantilever Root Moment)', symbol: 'M_{\\text{cant}}', unit: 'N·m', digits: 0, accent: 'danger', value: (ctx) => computeConfigLayout(ctx).mRootCantNm },
        { label: 'عزم الجذر بدعامة (Strut Root Moment)', symbol: 'M_{\\text{strut}}', unit: 'N·m', digits: 0, accent: 'lift', value: (ctx) => computeConfigLayout(ctx).mRootStrutNm },
        { label: 'ضريبة كبح الدعامة التقديرية (Strut ΔCD0)', symbol: '\\Delta C_{D0}', digits: 4, accent: 'drag', value: (ctx) => computeConfigLayout(ctx).strutDragPenaltyCd0 },
      ],
    },

    // =========================================================================
    // 4.2.5 CABIN + 4.2.6 PROPELLER + 4.2.7 ENGINE PLACEMENT
    // =========================================================================
    {
      type: 'heading',
      text: '4.2.5 تكوين المقصورة (Cabin Configuration) و 4.2.6 تكوين المروحة (Propeller Configuration)',
      sub: 'المقصورة المسقوفة (Roofed Cabin) مقابل القبة الشفافة (Canopy)، والمروحة الساحبة (Tractor) مقابل الدافعة (Pusher).',
    },
    {
      type: 'prose',
      html: `<p>في تخطيط المقصورة (الشكل 4-13)، يتم الاختيار بين <strong>المقصورة المسقوفة (Roofed Cabin)</strong> التي توفر حماية مدمجة ضد الانقلاب (Turnover Protection) وتقي من أشعة الشمس وتسمح بأبواب مزدوجة يميناً ويساراً ولكنها تحد من مجال الرؤية العلوي، وبين <strong>قبة المقصورة الشفافة (Canopy)</strong> التي تمنح مجال رؤية شبه بانورامي ممتاز لكنها تتطلب بنية «قفص انقلاب» عند الدعامة الأمامية (A-Pillar Rollover Cage) لتلبية متطلبات الحماية وفق 14 CFR §23.561. كما تعاني القبة الشفافة من أثر البيت الزجاجي (Greenhouse Effect) مما يجبر الطيار على السير على الأرض بقبة مفتوحة جزئياً، ومن إجهاد التشقق في الأكريليك حول ثقوب التثبيت؛ ويُفضل تصميمها لتُفتح للأمام (Forward-Hinged) تجنباً لخطر انفتاحها بالعكس أثناء الطيران مقارنة بالمفصلة الخلفية أو الجانبية.</p>
<p>أما في تكوين المروحة (الشكل 4-14)، فتستقبل <strong>المروحة الساحبة (Tractor Propeller)</strong> هواءً غير مضطرب أمام الأجنحة والجسم، لكنها تمرر تيارها الملتف المتسارع على جسم الطائرة رافعةً الكبح الاحتكاكي (Turbulent Skin Friction Drag). وعلى النقيض، تترك <strong>المروحة الدافعة (Pusher Propeller)</strong> المقدمة نظيفة تماماً لمجال الرؤية وأجهزة الاستشعار والتصوير والمراقبة (Observation and Reconnaissance)، لكنها تعمل داخل أثر جسم الطائرة المضطرب (Wake) مما يفرض عناية خاصة بزاوية إخلاء شفراتها مع الأرض عند الدوران للإقلاع.</p>`,
    },
    {
      type: 'heading',
      text: '4.2.7 وضع المحرك وإزاحة خط الدفع (Engine Placement & Thrustline Alignment)',
      sub: 'فيزياء عزم خط الدفع حول مركز الثقل (Figs 4-15 & 4-16) والمواضع التصميمية العشرة (A–J) في الشكل 4-17.',
    },
    {
      type: 'prose',
      html: `<p>يأتي اختيار موضع المحرك في الأهمية مباشرة بعد وضع الجناح، إذ يحدد استقرار الطائرة عند تغير القدرة، وقوة عزم الانحراف عند تعطل أحد المحركات (OEI)، وسلامة الطاقم من الأجسام المتطايرة (FOD) وضربات المروحة بالحصى. عندما يكون خط الدفع أعلى من مركز الثقل بإزاحة رأسية $\\Delta z$ (كما في الشكل 4-15)، فإن زيادة الدفع تولد عزم خفض للمقدمة (Nose-Down Pitching Moment) يستلزم تحريك الرافع للأعلى (Trailing Edge Up, TEU). أما إذا مر متجه الدفع تحت مركز الثقل، فإن أي زيادة في القدرة ترفع المقدمة وتُضعف الاستقرار الطولي (Longitudinal Stability).</p>
<p>ويتمثل الحل الهندسي الذكي في <strong>توجيه خط الدفع ليمر مباشرة عبر مركز الثقل (Aligning Thrust Vector with CG)</strong> بزاوية ميل $\\theta_T$ (الشكل 4-16)؛ فهذا يلغي تغيّر عزم الخطران عند زيادة أو خفض الخانق مع تضحية ضئيلة جداً في الدفع الأمامي ($T\\cos\\theta_T$) تقابلها زيادة طفيفة في الرفع الفعال أو خفض في الوزن ($T\\sin\\theta_T$). كما يُراعى تأثير غسيل المروحة فوق الذيل الأفقي: ففي طائرة <em>Lake LA-4 Buccaneer</em> ذات المحرك المثبت فوق الظهر، تطلبت عزم الخطران المتغير ربط مقبض الخانق بسطح موازنة (Trim Tab) للرافع للتعويض التلقائي!</p>`,
    },
    {
      type: 'table',
      caption: 'ملخص مواضع المحركات العشرة (A–J) في الشكل 4-17 (Engine Placement Options)',
      headers: ['الرمز', 'موضع المحرك (Placement)', 'أبرز المزايا والتحديات الهندسية (Key Pros & Cons)'],
      rows: [
        ['A', 'نفاثات على مؤخرة الجسم (Aft Fuselage Jets, Caravelle / Bizjets)', 'مقصورة هادئة، جناح نظيف بدون حاويات؛ لكنه يزيح مركز الثقل للخلف ويزيد احتمال دخول جليد الجناح أو التدفق المضطرب للمحرك.'],
        ['B', 'نفاثات معلقة على ركائز تحت الجناح (Underwing Pylons)', 'سهولة الصيانة الأرضية، تخفيف عزم انحناء الجناح (Bending Relief)، وتحسين الرفرفة (Flutter)؛ لكنه عرضة لابتلاع الأجسام الغريبة (FOD) ويحمل عزم انعراج عالٍ عند تعطل محرك (OEI).'],
        ['C', 'نفاثات فوق الجناح (Over-Wing Mounts, Fokker 614 / HondaJet)', 'تحمي المحرك من FOD وتخفض الضوضاء الأرضية وتسمح بعدة هبوط أقصر؛ لكنها أصعب في الصيانة وتتطلب ضبط تداخل السطح العلوي للجناح.'],
        ['D', 'محركان مروحيان على الجناح (Wing-Mounted Twin Turboprops)', 'تكوين قياسي لمروحيات الركاب الإقليمية؛ يجب تحليل الرفرفة الدوامية للمروحة (Whirl-Flutter) وتذبذبات الدورة المحدودة (LCO) وتأثير تعطل المحرك الحرج (OEI).'],
        ['E', 'محرك دافع علوي للبرمائيات (Pusher Pod Above Fuselage)', 'يبعد المروحة عن رذاذ الماء في الطائرات البرمائية، لكن إزاحة خط الدفع العالية ($\Delta z$) تسبب عزم خفض للمقدمة عند زيادة القدرة.'],
        ['F', 'محرك ساحب أحادي في المقدمة (Single-Engine Tractor)', 'الأكثر شيوعاً في الطيران العام: تبريد مثالي، موازنة طبيعية لمركز الثقل للأمام، كفاءة مروحة جيدة، وسهولة وصول عالية للصيانة.'],
        ['G', 'محرك دافع مزدوج العارضة (Twin-Boom Pusher)', 'رؤية أمامية ممتازة ومنطقة هادئة بالمقدمة؛ غير أن التدفق المنفصل خلف الجسم قد يضعف كفاءة المروحة ما لم تُستخدم مولدات دوامات (Vortex Generators).'],
        ['H', 'نفاث مثبت أعلى مؤخرة الجسم (Top-Mounted Turbofan)', 'يتفادى FOD ويحرر الجناح، لكنه يفرض تعقيداً في توصيل العادم وبنية الذيل وتعديل عزم خط الدفع المرتفع.'],
        ['I', 'محرك مدفون داخل الجسم (Buried Engine with Bifurcated Inlet)', 'كبح خارجي منخفض جداً وتقليل التوقيع؛ لكن القنوات المتشعبة تفقد جزءاً من الضغط الكلي وتتعرض لتراكم الجليد وتصعّب الصيانة.'],
        ['J', 'محركان مروحيان مزدوجا الذيل أو فوق الظهر (H-Tail / Twin Pod)', 'يبعد المراوح عن الحصى والمياه ويتحكم في تيار المروحة عبر ذيل H (H-Tail)، مع ضرورة مراقبة تعارض المقصورة مع الضوضاء والاهتزازات.'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-thrustline-cg',
        title: 'عزم خط الدفع حول مركز الثقل وموازنة الذيل الأفقي (Thrustline Offset Moment & Alignment)',
        tex: String.raw`M_T = -T\,\Delta z, \qquad \Delta L_{\text{HT}} = \frac{M_T}{l_{\text{HT}}}, \qquad T_{\text{fwd}} = T\cos\theta_T,\quad \Delta W_{\text{eff}} = -T\sin\theta_T`,
        vars: [
          { sym: 'T', name: 'قوة الدفع المتاحة عند السرعة (Available Thrust)', unit: 'N' },
          { sym: '\\Delta z', name: 'الإزاحة الرأسية لخط الدفع فوق مركز الثقل (Vertical Offset)', unit: 'm' },
          { sym: 'M_T', name: 'عزم الخطران الناتج عن الدفع (Thrust Pitching Moment)', unit: 'N·m' },
          { sym: '\\Delta L_{\\text{HT}}', name: 'تغير قوة موازنة الذيل الأفقي (Required HT Trim Force)', unit: 'N' },
          { sym: '\\theta_T', name: 'زاوية توجيه خط الدفع نحو مركز الثقل (Thrust Cant Angle)', unit: 'deg' },
        ],
        note: 'بقيمة افتراضية $\\Delta z = 0.25\\ \\text{m}$ فوق مركز الثقل، يؤدي زيادة الدفع إلى عزم سالب (خفض المقدمة) يحتاج لقوة سفلية إضافية على الذيل (TEU) بمقدار $M_T/l_{\\text{HT}}$. أمّا إمالة المحرك نحو مركز الثقل ($\\theta_T \\approx 5^\\circ$) فتحتفظ بـ $99.6\\%$ من الدفع وتزيل تغيّر الموازنة!',
        live: (ctx) => {
          const s = computeConfigLayout(ctx);
          return {
            substitution: String.raw`M_T = -${fmtInt(s.thrustAvailN)} \times 0.25 = ${fmtInt(s.momentThrustNm)}\ \text{N}\cdot\text{m}, \qquad \Delta L_{\text{HT}} = ${fmt(s.deltaLhtN, 1)}\ \text{N}`,
            rows: [
              { label: 'الدفع المتاح عند هذه السرعة (Available Thrust)', sym: 'T', value: fmtInt(s.thrustAvailN), unit: 'N', accent: 'thrust' },
              { label: 'عزم خط الدفع عند Δz = 0.25 m (Thrust Moment)', sym: 'M_T', value: fmtInt(s.momentThrustNm), unit: 'N·m', accent: 'warn' },
              { label: 'قوة موازنة الذيل الأفقي (HT Trim Delta)', sym: '\\Delta L_{\\text{HT}}', value: fmt(s.deltaLhtN, 1), unit: 'N', accent: 'accent' },
              { label: 'الدفع الأمامي عند توجيه 5° (Aligned Thrust)', sym: 'T\\cos 5^\\circ', value: fmtInt(s.thrustForwardN), unit: 'N', accent: 'lift' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // 4.2.8 LANDING GEAR + 4.2.9 TAIL CONFIGURATIONS
    // =========================================================================
    {
      type: 'heading',
      text: '4.2.8 تكوين معدات الهبوط (Landing Gear Configuration)',
      sub: 'الأنواع الستة التي تغطي 99.99% من طائرات الطيران العام — وتأثير القابلية للسحب على السرعة والكبح.',
    },
    {
      type: 'prose',
      html: `<p>يمثل الشكل 4-18 ستة تكوينات لمعدات الهبوط تغطي 99.99% من كافة طائرات الطيران العام والطيران التجاري:</p>
<ol>
  <li><strong>معدات الهبوط الثلاثية (Tricycle Gear):</strong> عجلتان رئيسيتان خلف مركز الثقل وعجلة أنف في المقدمة. تتميز بالاستقرار الاتجاهي الذاتي على المدرج (Dynamically Stable on Ground) ومقاومة الالتفاف الأرضي (Ground Loop)، ورؤية أمامية ممتازة عند السير على الأرض، وسهولة الهبوط في الرياح الجانبية.</li>
  <li><strong>معدات الهبوط بعجلة خلفية (Taildragger / Conventional Gear):</strong> أخف وزناً وأقل كبحاً وأكثر تحملاً للمدارج غير الممهدة؛ وقد أثبتت تحويلات طائرة <em>سيسنا 150 (Cessna 150)</em> إلى عجلة خلفية زيادة في سرعة العبور من 4 إلى 8–10 عقد، كما تتساوى <em>C-180</em> و<em>C-182</em> في مسافتي الإقلاع والهبوط. وقد حملت طائرات عملاقة هذا التكوين مثل <em>ANT-20 Maxim Gorky</em> (بوزن 116,600 lbf) و<em>C-46 Commando</em> (بوزن 48,000 lbf). عيبها الأساسي حجب الرؤية الأمامية على الأرض وعدم الاستقرار الاتجاهي (القابلية للـ Ground Loop).</li>
  <li><strong>معدات الهبوط القابلة للسحب (Retractable Landing Gear):</strong> تقضي على الكبح الطفيلي الضخم لمعدات الهبوط في العبور مقابل زيادة الوزن، والتعقيد الهيدروليكي/الكهربائي، والصيانة، ومخاطر الهبوط نسياناً بدون عجلات.</li>
  <li><strong>العوامات (Floats):</strong> الأثقل وزناً والأكثر كبحاً، وتُستخدم خصيصاً للعمليات المائية وطائرات البراري والغابات (Bush Operations).</li>
  <li><strong>العجلة الأحادية مع دعامات طرفية (Monowheel with Outriggers):</strong> كما في <em>Europa XS</em> والطائرة الشراعية الآلية <em>Tandem-Falke</em> وطائرة الاستطلاع <em>Lockheed U-2</em>؛ تقلل الوزن والكبح ولكنها حساسة جداً للرياح الجانبية.</li>
  <li><strong>الترادفي / الرباعي بعجلات طرفية (Tandem with Outriggers / Quadricycle):</strong> كما في <em>B-52 Stratofortress</em> و<em>Harrier</em>؛ يحرر البطن لحمولات طويلة جداً لكنه يحد من هامش التدوير (Rotation) عند الإقلاع.</li>
</ol>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-landing-gear-cruise',
        title: 'ضريبة كبح معدات الهبوط وأثرها على سرعة العبور (Landing Gear Parasite Drag & Cruise Speed Delta)',
        tex: String.raw`\Delta C_{D0,\text{gear}} \approx 0.0065\left(\frac{16.17}{S}\right), \qquad \frac{V_{\text{ret}}}{V_{\text{fixed}}} \approx \left(\frac{C_{D0,\text{fixed}}}{C_{D0,\text{ret}}}\right)^{1/3}`,
        vars: [
          { sym: '\\Delta C_{D0,\\text{gear}}', name: 'الكبح الطفيلي لمعدات الهبوط الثابتة (Fixed Gear Parasite Drag)', unit: '—' },
          { sym: 'C_{D0}', name: 'معامل الكبح الصفري الحالي (Current Zero-Lift Drag)', unit: '—' },
          { sym: 'V_{\\text{current}}', name: 'سرعة الطيران الحالية (Current Airspeed)', unit: 'KTAS' },
          { sym: '\\Delta V', name: 'تغيّر السرعة عند تبديل حالة السحب (Speed Delta on Toggle)', unit: 'KTAS' },
        ],
        note: 'يمكنك تبديل خيار «معدات هبوط قابلة للسحب (Retractable Gear)» من لوحة تكوين الطائرة الجانبية لرؤية انخفاض $C_{D0}$ فوراً في الحلّال وفي هذا التحليل (قارن مكسب +4 إلى +10 عقد المذكور لطائرة C-150).',
        live: (ctx) => {
          const s = computeConfigLayout(ctx);
          return {
            substitution: String.raw`C_{D0} = ${fmt(s.cd0Current, 4)} \;\;(\text{${s.retractable ? 'Retractable' : 'Fixed Gear'}}), \qquad V_{\text{alt}} = ${fmt(s.vCruiseAltKt, 1)}\ \text{KTAS}`,
            rows: [
              { label: 'حالة معدات الهبوط الحالية (Current Gear State)', sym: '\\text{Gear}', value: s.retractable ? 'قابلة للسحب (Retractable)' : 'ثابتة (Fixed)', unit: '—', accent: s.retractable ? 'lift' : 'warn' },
              { label: 'الكبح الطفيلي الحالي (Current CD0)', sym: 'C_{D0}', value: fmt(s.cd0Current, 4), unit: '—', accent: 'drag' },
              { label: 'كبح معدات الهبوط المقدر (Gear ΔCD0)', sym: '\\Delta C_{D0}', value: fmt(s.cd0GearDelta, 4), unit: '—' },
              { label: 'فارق السرعة المتوقع عند التبديل (Cruise Speed ΔV)', sym: '\\Delta V', value: `${s.deltaVKt >= 0 ? '+' : ''}${fmt(s.deltaVKt, 1)}`, unit: 'KTAS', accent: s.deltaVKt > 0 ? 'lift' : 'accent' },
            ],
          };
        },
      },
    },
    {
      type: 'heading',
      text: '4.2.9 تكوين الذيل (Tail Configuration)',
      sub: 'التكوينات الثمانية للذيل (A–H) من التقليدي (Conventional) وT-Tail وV-Tail حتى Inverted V-Tail.',
    },
    {
      type: 'prose',
      html: `<p>يعرض الشكل 4-19 ثمانية تكوينات قياسية لمجموعة الذيل (Empennage)، يفرض كل منها مقايضة بين وزن الذيل، والكفاءة الإيروديناميكية، وحماية السطح من تيارات الهبوط العمودي (Downwash) والأجسام المتطايرة:</p>
<ul>
  <li><strong>A — الذيل التقليدي (Conventional Tail):</strong> الأخف وزناً والأكثر كفاءة والأبسط هيكلياً ويوفر تحذيراً مبكراً للانهيار عبر اهتزاز الذيل بتأثير الغسيل، رغم احتمالية تظليله (Blanketing) في الانهيار العميق إن لم يُرفع قليلاً.</li>
  <li><strong>B — الذيل الصليبي (Cruciform Tail):</strong> يرفع الموازن الأفقي قليلاً عن مسار الدوامات والرشاش المائي مع الحفاظ على بنية أبسط من ذيل T.</li>
  <li><strong>C — ذيل حرف T (T-Tail):</strong> يضع الموازن الأفقي في هواء نظيف خارج دوامات الجناح والغسيل المروحي ويزيد كفاءة الذيل العمودي كصفيحة طرفية (Endplate Effect)؛ غير أن الذيل العمودي يجب أن يتحمل عزوم التواء وانحناء أكبر، ويواجه خطر الانهيار العميق (Deep Stall) عند زوايا هجوم كبيرة.</li>
  <li><strong>D — ذيل حرف V (V-Tail / Butterfly Tail):</strong> يجمع الموازن الأفقي والعمودي في سطحين مائلين (Ruddervators) لتقليل المساحة المبللة وكبح التداخل من 3 تقاطعات إلى تقاطعين، مقابل تعقيد آلية المزج والتحكم وزيادة حساسية التوجيه المعاكس في الدوران.</li>
  <li><strong>E — ذيل حرف H (H-Tail):</strong> يضع زعانف عمودية مزدوجة في نهاية الموازن الأفقي، شائع في الطائرات ذات الدفع المزدوج العارضة أو عندما تتطلب حظائر الطائرات ارتفاعاً منخفضاً.</li>
  <li><strong>F — ذيل حرف Y (Y-Tail):</strong> يضيف زعنفة بطنية سفلية تحت ذيل V لتحسين الاستقرار الاتجاهي أثناء الانهيار أو اللف.</li>
  <li><strong>G — ذيل حرف Y المقلوب (Inverted Y-Tail):</strong> ينقل الذيل الأفقي لأسفل أو يوازن العزم البطني مع زعنفة علوية.</li>
  <li><strong>H — ذيل حرف V المقلوب (Inverted V-Tail):</strong> يعطي تداخلاً إيجابياً في التدحرج والانحراف في بعض التصاميم الخاصة ولكنه يقيّد زاوية تدوير الذيل عند الإقلاع والهبوط خشية ارتطام الأطراف بالأرض (Tailstrike).</li>
</ul>`,
    },
    {
      type: 'lab',
      title: 'مختبر 4: موازنة مركز الثقل وتحجيم الذيل والدفع (CG, Empennage & Power Lab)',
      intro: 'اضبط موضع مركز الثقل ($x_{\\text{CG}}$) ومساحة الذيل الأفقي ($S_H$) وذراع الذيل ($l_H$) ومساحة الذيل العمودي ($S_V$) وقدرة المحرك ($P_{\\max}$) لمراقبة الهامش السكوني (Static Margin) ومنحنى الاستقرار الطولي ومعدل الصعود.',
      params: [
        { key: 'x_cg_m', label: 'موقع مركز الثقل الطولي (CG Location)', symbol: 'x_{\\text{CG}}', unit: 'm', min: 1.5, max: 5.0, step: 0.05, decimals: 2, hint: 'تحريك مركز الثقل للخلف يقلل الهامش السكوني (Static Margin) وقد يجعل الطائرة غير مستقرة!' },
        { key: 'h_area_m2', label: 'مساحة الذيل الأفقي (Horizontal Tail Area)', symbol: 'S_H', unit: 'm²', min: 1.2, max: 6.0, step: 0.1, decimals: 2 },
        { key: 'h_arm_m', label: 'ذراع الذيل الأفقي (Tail Moment Arm)', symbol: 'l_H', unit: 'm', min: 2.5, max: 8.0, step: 0.1, decimals: 2, hint: 'زيادة الذراع تقلل مساحة الذيل المطلوبة وتخفض قوة موازنة خط الدفع ΔL_HT.' },
        { key: 'v_area_m2', label: 'مساحة الذيل العمودي (Vertical Tail Area)', symbol: 'S_V', unit: 'm²', min: 0.6, max: 4.0, step: 0.05, decimals: 2 },
        { key: 'max_power_sl_w', label: 'القدرة القصوى عند مستوى البحر (Max SL Power)', symbol: 'P_{\\max}', unit: 'W', min: 60000, max: 400000, step: 5000, decimals: 0 },
      ],
      note: 'احفظ الهامش السكوني (Static Margin) بين 5% و20% لضمان استقرار طولي مريح مع قدرة كافية على تدوير المقدمة عند الإقلاع.',
    },
    {
      type: 'chart',
      chart: 'stability',
      title: 'منحنى الاستقرار الطولي وموضع النقطة المحايدة (Longitudinal Stability & Neutral Point)',
      caption: 'ميل خط العزم C_m مقابل α يصبح سالباً (مستقراً) كلما كان مركز الثقل أمام النقطة المحايدة (x_NP).',
    },

    // =========================================================================
    // 4.2.10 CONFIGURATION DECISION MATRIX
    // =========================================================================
    {
      type: 'heading',
      text: '4.2.10 مصفوفة قرار التكوين (Configuration Decision Matrix)',
      sub: 'تحويل المناقشات النوعية إلى مقارنة كمية عادلة عبر 25 معياراً — كما في الجدول 4-3.',
    },
    {
      type: 'prose',
      html: `<p>عندما تتبلور عدة مفاهيم متنافسة للطائرة (مثلاً 3 تكوينات مرشحة لطائرة تدريب بمقعدين)، تصبح <strong>مصفوفة القرار (Decision Matrix)</strong> هي الأداة الحاسمة لاختيار التكوين الفائز. يُعطى كل معيار تصميماً وزناً نسبياً (Weighting Factor) من 0.25 إلى 1.00 حسب أهميته للمهمة، وتُقيّم كل طائرة مرشحة على مقياس من 1 إلى 3 (حيث 3 هو الأفضل) ثم يُحسب المجموع الموزون. يشدد المرجع على خطر <strong>التحيز في اختيار الأوزان (Biased Weighting)</strong> لفرض تكوين مفضل شخصياً، لذا يجب اعتماد الأوزان من متطلبات العميل قبل البدء في التقييم:</p>`,
    },
    {
      type: 'table',
      caption: 'الجدول 4-3: مصفوفة قرار اختيار تكوين طائرة تدريب بمقعدين (Configuration Selection Matrix for Two-Seat Trainer)',
      headers: [
        '#',
        'معيار التقييم (Selection Criterion)',
        'الوزن (Weight)',
        'التكوين A (Config A)',
        'التكوين B (Config B)',
        'التكوين C (Config C)',
      ],
      rows: [
        ['1', 'سهولة الدخول والخروج (Ingress / Egress)', '0.50', '3 (1.50)', '2 (1.00)', '1 (0.50)'],
        ['2', 'راحة المقصورة (Cabin Comfort)', '0.75', '3 (2.25)', '3 (2.25)', '2 (1.50)'],
        ['3', 'مساحة الأمتعة (Baggage Space)', '0.25', '2 (0.50)', '3 (0.75)', '1 (0.25)'],
        ['4', 'موضع عارضة الجناح (Spar Location)', '0.50', '3 (1.50)', '2 (1.00)', '2 (1.00)'],
        ['5', 'الكبح المنخفض (Low Drag)', '1.00', '2 (2.00)', '3 (3.00)', '3 (3.00)'],
        ['6', 'معامل الرفع الأقصى في الهبوط (C_Lmax Landing)', '0.75', '2 (1.50)', '2 (1.50)', '3 (2.25)'],
        ['7', 'السحب السلس وإخلاء الجناح (Clean Wing & Ground Clearance)', '0.75', '2 (1.50)', '3 (2.25)', '2 (1.50)'],
        ['8', 'مدى انتقال مركز الثقل (CG Range)', '1.00', '3 (3.00)', '2 (2.00)', '2 (2.00)'],
        ['9', 'الحماية عند الانقلاب (Rollover Protection)', '1.00', '3 (3.00)', '2 (2.00)', '2 (2.00)'],
        ['10', 'الإخلاء في الطوارئ (Emergency Egress)', '1.00', '3 (3.00)', '2 (2.00)', '1 (1.00)'],
        ['11', 'حيز القلابات والجنيحات (Flap & Aileron Span)', '0.75', '2 (1.50)', '3 (2.25)', '3 (2.25)'],
        ['12', 'التحكم الأرضي ومناورة التاكسي (Ground Handling)', '0.75', '2 (1.50)', '3 (2.25)', '2 (1.50)'],
        ['13', 'الخلوص عن الحصى والعوائق (Prop/Wing FOD Clearance)', '0.75', '2 (1.50)', '2 (1.50)', '3 (2.25)'],
        ['14', 'خفة الوزن الهيكلي (Low Structural Weight)', '1.00', '2 (2.00)', '2 (2.00)', '3 (3.00)'],
        ['15', 'سعة وتخزين الوقود (Fuel Capacity & Routing)', '0.75', '3 (2.25)', '2 (1.50)', '2 (1.50)'],
        ['16', 'الحماية من الصدمة عند السقوط (Crashworthiness)', '1.00', '2 (2.00)', '3 (3.00)', '2 (2.00)'],
        ['17', 'الجاذبية التسويقية (Market Appeal & Aesthetics)', '1.00', '1 (1.00)', '3 (3.00)', '3 (3.00)'],
        ['18', 'تكلفة التطوير والتصنيع (Development & Mfg Cost)', '1.00', '3 (3.00)', '2 (2.00)', '2 (2.00)'],
        ['19', 'تعقيد الأنظمة (Low System Complexity)', '1.00', '3 (3.00)', '2 (2.00)', '2 (2.00)'],
        ['20', 'مجال الرؤية في المنعطفات (Field of View in Turns)', '1.00', '1 (1.00)', '3 (3.00)', '3 (3.00)'],
        ['21', 'القدرة على الصيانة (Ease of Maintenance)', '0.75', '2 (1.50)', '2 (1.50)', '3 (2.25)'],
        ['22', 'جودة الطيران والاستقرار (Flying Qualities)', '1.00', '2 (2.00)', '3 (3.00)', '2 (2.00)'],
        ['23', 'سهولة نقل وتخزين الطائرة (Hangarage & Transport)', '0.50', '2 (1.00)', '3 (1.50)', '2 (1.00)'],
        ['24', 'أداء الإقلاع والهبوط (Takeoff & Landing Performance)', '1.00', '2 (2.00)', '2 (2.00)', '2 (2.00)'],
        ['25', 'ملاءمة الشهادات واللوائح (Certifiability)', '1.00', '3 (3.00)', '3 (3.00)', '2 (2.00)'],
        ['المجموع', 'النتيجة الكلية الموزونة (Total Weighted Score)', '20.75', '55.75', '59.50 (الفائز)', '56.25'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-decision-matrix',
        title: 'نموذج مصفوفة القرار الحيّة للتكوين الحالي (Live Weighted Configuration Score)',
        tex: String.raw`J_{\text{config}} = \sum_{i} w_i\,S_i = J_{L/D} + J_{\text{SM}} + J_{\text{useful}} + J_{\text{stall}} \le 60`,
        vars: [
          { sym: 'J_{L/D}', name: 'درجة الكفاءة الإيروديناميكية (Aerodynamic Efficiency Score / 18)', unit: 'pts' },
          { sym: 'J_{\\text{SM}}', name: 'درجة الاستقرار الطولي والهامش السكوني (Static Margin Score / 15)', unit: 'pts' },
          { sym: 'J_{\\text{useful}}', name: 'درجة كفاءة الحمولة المفيدة (Useful Load Score / 15)', unit: 'pts' },
          { sym: 'J_{\\text{stall}}', name: 'درجة سلامة سرعة الانهيار (Stall Safety Score / 12)', unit: 'pts' },
          { sym: 'J_{\\text{config}}', name: 'النتيجة الكلية الموزونة للتكوين (Total Configuration Score)', unit: 'pts' },
        ],
        note: 'مقياس حيّ محاكٍ لـ 60 نقطة في الجدول 4-3: كل تعديل تجريه على الجناح أو جسم الطائرة أو مركز الثقل يحدّث هذه النتيجة التقييمية تلقائياً!',
        live: (ctx) => {
          const s = computeConfigLayout(ctx);
          return {
            substitution: String.raw`J_{\text{config}} = ${fmt(s.scoreEfficiency, 1)} + ${fmt(s.scoreStability, 1)} + ${fmt(s.scorePayload, 1)} + ${fmt(s.scoreStallSafety, 1)} = ${fmt(s.totalDecisionScore, 1)} / 60`,
            rows: [
              { label: 'نسبة الرفع إلى الكبح (L/D Efficiency)', sym: 'J_{L/D}', value: `${fmt(s.scoreEfficiency, 1)} / 18 (L/D=${fmt(s.ldRatio, 1)})`, unit: 'pts', accent: s.ldRatio >= 12 ? 'lift' : 'warn' },
              { label: 'الهامش السكوني (Static Margin)', sym: 'J_{\\text{SM}}', value: `${fmt(s.scoreStability, 1)} / 15 (${fmt(s.staticMarginPct, 1)}%)`, unit: 'pts', accent: s.staticMarginPct >= 5 && s.staticMarginPct <= 20 ? 'lift' : 'danger' },
              { label: 'كفاءة الحمولة المفيدة (Useful Load)', sym: 'J_{\\text{useful}}', value: `${fmt(s.scorePayload, 1)} / 15 (${fmt(s.usefulFracPct, 1)}%)`, unit: 'pts', accent: 'accent' },
              { label: 'سرعة الانهيار وسلامتها (Stall Speed)', sym: 'J_{\\text{stall}}', value: `${fmt(s.scoreStallSafety, 1)} / 12 (${fmt(s.vStallKt, 1)} KTAS)`, unit: 'pts' },
              { label: 'النتيجة الكلية لمصفوفة القرار (Total Matrix Score)', sym: 'J_{\\text{config}}', value: `${fmt(s.totalDecisionScore, 2)} / 60`, unit: 'pts', accent: s.totalDecisionScore >= 50 ? 'lift' : 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'chart',
      chart: 'forces',
      title: 'مخطط القوى المتزنة للتكوين المختار (Balanced Forces Diagram)',
      caption: 'تحقق من توازن الرفع والوزن والدفع والكبح في تكوين الطائرة الحالي.',
    },

    // =========================================================================
    // QUIZZES + SUMMARY + REFERENCES
    // =========================================================================
    {
      type: 'heading',
      text: 'أسئلة التقييم الهندسي ومراجعة الفصل (Engineering Assessment & Chapter Summary)',
      sub: 'اختبر استيعابك لقرارات تخطيط التكوين الإيروديناميكية والهيكلية ومصفوفة القرار.',
    },
    {
      type: 'quiz',
      question:
        'في مقارنة الأحمال الهيكلية بين الجناح الكابولي (Cantilever Wing) والجناح المدعوم بدعامة (Strut-Braced Wing) (الشكل 4-12)، ما هي النسب الصحيحة للقص وعزم الانحناء في الجناح الكابولي؟',
      options: [
        'نفس قوة القص مع ضعف عزم الانحناء فقط.',
        '2.3 ضعف قوة القص القصوى و 4 أضعاف عزم الانحناء الأقصى عند الجذر.',
        'نصف قوة القص و 0.25 من عزم الانحناء بسبب غياب الدعامة.',
        '1.5 ضعف قوة القص و 2.0 ضعف عزم الانحناء.',
      ],
      answer: 1,
      explain:
        'يوضح تحليل الأحمال شبه المنحرفة في القسم 4.2.4 أن الجناح الكابولي يتحمل قوة قص قصوى مقدارها $2.3\\times V_{\\max}$ وعزم انحناء أقصى عند الجذر مقداره $4\\times M_{\\max}$ مقارنة بالجناح المدعوم بدعامة.',
    },
    {
      type: 'quiz',
      question:
        'ما الميزة الإيروديناميكية الرئيسية لتكوين «نصف ثنائي السطح» (Sesquiplane) في طائرات الرش الزراعي (Agricultural Spraying)، ولماذا يثبت المصممون المحركين بنسخة D-18/Twin في بعض الطائرات بدلاً من التداخل العكسي؟',
      options: [
        'ينتج أربع دوامات طرفية (Four Wingtip Vortices) تساعد في نشر الرذاذ وتوزيعه على المحاصيل.',
        'يلغي الكبح المستحث تماماً عند السرعات المنخفضة.',
        'يجعل الطائرة مستقرة طولياً دون حاجة إلى ذيل أفقي.',
        'يقلل مساحة المقطع الأمامي إلى النصف مقارنة بالأحادي السطح.',
      ],
      answer: 0,
      explain:
        'يؤدي اختلاف باع الجناح العلوي عن الجناح السفلي في تكوين Sesquiplane إلى تولد 4 دوامات طرفية قوية تساعد في دفع رذاذ المبيدات والأسمدة ونشرها بفاعلية فوق المحاصيل.',
    },
    {
      type: 'quiz',
      question:
        'وفقاً للوصايا الهندسية وأهداف السلامة في القسم 4.1.4، ما القاعدة الشهيرة الخاصة بتكامل المحرك الجديد مع الهيكل الجديد؟',
      options: [
        'دائماً زاوج محركاً جديداً بطائرة جديدة لتعظيم الحداثة التسويقية.',
        'زاوج محركاً جديداً بطائرة قديمة أو محركاً قديماً بطائرة جديدة، ولا تزاوج أبداً محركاً جديداً بطائرة جديدة.',
        'استخدم محركين صغيرين بدلاً من محرك واحد مهما كان نوع المهمة.',
        'ضع المحرك مدفوناً داخل الجسم دائماً لتقليل مخاطر الشهادة.',
      ],
      answer: 1,
      explain:
        'ينص مبدأ السلامة وتخفيف المخاطر في القسم 4.1.4 حرفياً على: «Mate a new engine to an old aircraft or an old engine to a new aircraft. But never mate a new engine to a new aircraft» لأن تزامن مخاطر التطوير يضاعف احتمالات الفشل.',
    },
    {
      type: 'quiz',
      question:
        'في تحليل موضع خط الدفع (Thrustline Offset، القسم 4.2.7)، إذا مر خط الدفع أفقياً فوق مركز الثقل بمسافة $\\Delta z > 0$، فماذا يحدث عند زيادة الخانق فجأة؟',
      options: [
        'تتولد قوة سحب للأعلى تزيد الاستقرار الطولي تلقائياً.',
        'يتولد عزم خفض للمقدمة (Nose-Down Pitching Moment) يتطلب رفع حافة الذيل الخلفية للأعلى (TEU).',
        'لا يتغير عزم الخطران أبداً طالما الذيل الأفقي من نوع T-Tail.',
        'يحدث انهيار مفاجئ لطرف الجناح الداخلي.',
      ],
      answer: 1,
      explain:
        'الدفع العالي فوق مركز الثقل يولد عزماً سالباً ($M_T = -T\\Delta z$) يضغط المقدمة للأسفل؛ ولموازنته يُرفع الرافع للأعلى (TEU). أما توجيه الدفع نحو مركز الثقل فيلغي هذا الأثر.',
    },
    {
      type: 'summary',
      points: [
        'تحديد تكوين الطائرة (Configuration Layout) يبدأ بفهم المهمة والمتطلبات واللوائح المطبقة، مع الاسترشاد بوصايا كندال بيركنز الـ 13 («عند الشك، احذفه»، «حلل قبل أن تقرر»، و«إن لم تكن خفيفة فهي ليست جيدة»).',
        'أهداف التكوين الـ 13 — مثل مقاس المقصورة (5th–95th Percentile)، مجال الرؤية (FOV)، خفض الكبح (Low Drag)، التصميم مزدوج المنفعة (Dual Utility)، وعدم مزاوجة محرك جديد بطائرة جديدة — تحكم نجاح الطائرة عملياً.',
        'لا توجد أفضلية مطلقة بين الجناح العالي والمنخفض في السرعة كما أثبتت مقارنة C-152 وTomahawk وSkipper؛ بل تحكم الاختيار اعتبارات الرؤية وهيكل العارضة والخلوص الأرضي والاستقرار.',
        'يتحمل الجناح الكابولي 2.3 ضعف قوة القص و4 أضعاف عزم الانحناء عند الجذر مقارنة بالجناح المدعوم بدعامة، بينما يوفر المدعوم بدعامة وفراً كبيراً في وزن العارضة على حساب كبح التداخل.',
        'اختيار المقصورة والمروحة وموضع المحرك (A–J) وتكوين معدات الهبوط (6 أنواع) والذيل (A–H) يجب أن يُحسم بمصفوفة القرار الموزونة (Table 4-3) المبنية على متطلبات العميل بعيداً عن تحيز المصمم.',
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'المراجع العلمية للفصل الرابع (References [1–17])',
      html: `<ol style="margin:0;padding-inline-start:1.25rem;line-height:1.7">
  <li>Perkins, K. (1954). <em>Rules on How to Design a Good Airplane</em>. McDonnell Aircraft Corporation.</li>
  <li>Gudmundsson, S. (2022). <em>General Aviation Aircraft Design: Applied Methods and Procedures</em> (2nd ed.), Chapter 4: Aircraft Configuration Layout, Elsevier.</li>
  <li>14 CFR Part 23 / Part 25 — Airworthiness Standards: Normal, Utility, Acrobatic, Commuter, and Transport Category Airplanes (FAA).</li>
  <li>Raymer, D. P. (2018). <em>Aircraft Design: A Conceptual Approach</em> (6th ed.). AIAA Education Series.</li>
  <li>Roskam, J. (1985–2005). <em>Airplane Design Parts I–VIII</em>. DARcorporation.</li>
  <li>Torenbeek, E. (1982). <em>Synthesis of Subsonic Airplane Design</em>. Delft University Press.</li>
  <li>Jane’s All the World’s Aircraft (Annual Editions) — Historical aircraft dimensions and configuration data (Table 4-2).</li>
  <li>Nicolai, L. M., &amp; Carichner, G. E. (2010). <em>Fundamentals of Aircraft and Airship Design</em>. AIAA.</li>
  <li>Hoerner, S. F. (1965). <em>Fluid-Dynamic Drag</em> — Interference drag of wing-fuselage and strut junctions.</li>
  <li>Loftin, L. K. (1985). <em>Quest for Performance: The Evolution of Modern Aircraft</em>. NASA SP-468.</li>
  <li>Taylor, J. W. R. — Selected aircraft historical data (Cessna 150/152/180/182/337, Beech Skipper, Piper Tomahawk).</li>
  <li>EASA CS-23 / CS-VLA — Certification Specifications for Normal and Very Light Aeroplanes.</li>
  <li>Sadraey, M. H. (2013). <em>Aircraft Design: A Systems Engineering Approach</em>. Wiley.</li>
  <li>Stinton, D. (2001). <em>The Design of the Aeroplane</em>. Blackwell Science.</li>
  <li>Pazmany, L. (1963). <em>Light Airplane Design</em> — Landing gear and structural layout notes.</li>
  <li>Anderson, J. D. (1999). <em>Aircraft Performance and Design</em>. McGraw-Hill.</li>
  <li>FAA Advisory Circular AC 23-8 / AC 23.1309 — Flight Test and Configuration Compliance Guidance.</li>
</ol>`,
    },
  ],
};
