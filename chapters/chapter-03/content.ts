import type { ChapterDefinition, LiveContext } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';

interface LiveSizingSnapshot {
  wN: number;
  wLbf: number;
  sM2: number;
  sFt2: number;
  wsNm2: number;
  wsPsf: number;
  rho: number;
  rho0: number;
  sigma: number;
  vMs: number;
  vKtas: number;
  vKcas: number;
  qPa: number;
  qPsf: number;
  ar: number;
  cd0: number;
  cl: number;
  cdi: number;
  ld: number;
  eSpan: number;
  kInduced: number;
  ldMax: number;
  vyKcas: number;
  vyMs: number;
  qClimbPa: number;
  twTO: number;
  twClimb: number;
  nTurn35: number;
  twTurn35: number;
  twClimbTurn: number;
  twCruise: number;
  twGamma8: number;
  twCeil: number;
  twLD: number;
  twControlling: number;
  twInstalledSL: number;
  wsOptTurnNm2: number;
  wsOptCruiseNm2: number;
  sLdgFt: number;
  sLdgM: number;
  // Piston engine normalization (Section 3.2.2)
  tReqN: number;
  pKwAlt: number;
  pHpAlt: number;
  pKwSL: number;
  pHpSL: number;
  pKwInstalledSL: number;
  // Stall & Breguet initial estimates (Section 3.2.3)
  clMaxFor45: number;
  clMaxFor61: number;
  vStallKcas: number;
  sfcHp: number;
  wfBreguetPropKg: number;
  pKwBreguetCruise: number;
  cdMinLimitLD14: number;
  // DOE Vertical Tail Directional Stability (Section 3.3.3)
  lVTm: number;
  cnBetaApprox: number;
  // Wing Sizing Optimization (Section 3.4.5)
  cibM: number;
  cobM: number;
  vTankAvailM3: number;
  fuelCapKg: number;
  fuelMaxWeightKg: number;
  reWing: number;
  cfTurb: number;
  ffWing: number;
  cdWing: number;
  phiStallPenalty: number;
  penalizedRangeKm: number;
}

function computeInitialSizing(ctx: LiveContext): LiveSizingSnapshot {
  const G = 9.80665;
  const RHO0 = 1.225;
  const N_TO_LBF = 0.22480894;
  const M2_TO_FT2 = 10.7639104;
  const PA_TO_PSF = 0.02088543;
  const MS_TO_KT = 1.94384449;
  const KG_TO_LBF = 2.20462262;

  const wN = Math.max(ctx.output.weights.weight_n, 100);
  const wLbf = wN * N_TO_LBF;
  const sM2 = Math.max(ctx.config.area_m2, 1);
  const sFt2 = sM2 * M2_TO_FT2;
  const wsNm2 = wN / sM2;
  const wsPsf = wsNm2 * PA_TO_PSF;

  const rho = Math.max(ctx.output.atmosphere.rho, 0.1);
  const sigma = rho / RHO0;
  const vMs = Math.max(ctx.flight.airspeed_ms, 10);
  const vKtas = vMs * MS_TO_KT;
  const vKcas = vKtas * Math.sqrt(sigma);
  const qPa = Math.max(ctx.output.q_pa, 1);
  const qPsf = qPa * PA_TO_PSF;

  const ar = Math.max(ctx.derived.aspectRatio, 1);
  const cd0 = Math.max(ctx.output.cd0, 0.005);
  const cl = ctx.output.cl;
  const cdi = ctx.output.cdi;
  const ld = Math.max(ctx.output.ld_ratio, 0.5);

  // Span efficiency per Section 9.5.12(4) / Example 3-1
  const eSpan = Math.max(Math.min(1.78 * (1 - 0.045 * Math.pow(ar, 0.68)) - 0.64, 0.98), 0.5);
  const kInduced = 1 / (Math.PI * ar * eSpan);
  const ldMax = 1 / Math.sqrt(4 * kInduced * cd0);

  // Best rate-of-climb airspeed Eq. (3-3)
  const vyKcas = 43.591 + 2.2452 * wsPsf;
  const vyMs = vyKcas / MS_TO_KT;
  const qClimbPa = 0.5 * RHO0 * vyMs * vyMs;

  // (1) Take-off ground run SG = 300 m (984 ft), Eq. (3-1)
  const clMaxTO = Math.max(ctx.config.cl_max_section, 1.2);
  const clTO = 0.5;
  const cdTO = cd0 + 0.01;
  const muTO = 0.04;
  const sgM = 300;
  const twTO = (1.21 / (G * RHO0 * clMaxTO * sgM)) * wsNm2 + (0.605 / clMaxTO) * (cdTO - muTO * clTO) + muTO;

  // (2) Desired ROC = 4.5 m/s (~886 fpm) at S-L, Eq. (3-2)
  const vvMs = 4.5;
  const twClimb = vvMs / vyMs + (qClimbPa / wsNm2) * cd0 + (kInduced / qClimbPa) * wsNm2;

  // (3) Desired Climb Angle gamma = 8 deg, Eq. (3-6)
  const twGamma8 = Math.sin((8 * Math.PI) / 180) + Math.sqrt(4 * kInduced * cd0);

  // (4) Level Constant Velocity Turn at 35 deg bank (n = 1.2208 g), Eq. (3-7)
  const nTurn35 = 1 / Math.cos((35 * Math.PI) / 180);
  const twTurn35 = qPa * (cd0 / wsNm2 + kInduced * Math.pow(nTurn35 / qPa, 2) * wsNm2);
  const wsOptTurnNm2 = (qPa / nTurn35) * Math.sqrt(cd0 / kInduced);
  const wsOptCruiseNm2 = qPa * Math.sqrt(cd0 / kInduced);

  // (5) Climbing Turn (PS = 2.54 m/s = 500 fpm), Eq. (3-9)
  const twClimbTurn = twTurn35 + 2.54 / vMs;

  // (6) Cruise Airspeed Constraint (n = 1), Eq. (3-10)
  const twCruise = qPa * cd0 * (1 / wsNm2) + (kInduced / qPa) * wsNm2;

  // (7) Service Ceiling at 15,000 ft (sigma_ceil = 0.6292, VV = 0.508 m/s), Eq. (3-11)
  const vyCeilTas = vyMs / Math.sqrt(0.6292);
  const twCeil = 0.508 / vyCeilTas + (qClimbPa / wsNm2) * cd0 + (kInduced / qClimbPa) * wsNm2;

  // (8) Desired Cruise L/D, Eq. (3-12)
  const twLD = 1 / ld;

  const twControlling = Math.max(twTO, twClimb, twTurn35, twCruise, twCeil);
  const twInstalledSL = ctx.output.p_avail_w / (vMs * wN);

  // (9) Total Landing Distance Eq. (3-13) evaluated in UK units per textbook constants
  const hObstFt = 50;
  const rho0Slug = 0.002378;
  const clMaxLdg = Math.max(ctx.config.cl_max_section * 1.15, 1.5);
  const aLdg = rho0Slug * clMaxLdg;
  const cdLdg = cd0 + 0.035;
  const clLdg = 0.5;
  const muBrk = 0.3;
  const tauBrk = 1.0;
  const brakTerm = (0.605 / clMaxLdg) * (cdLdg - muBrk * clLdg) + muBrk;
  const sLdgFt =
    19.08 * hObstFt +
    (0.007923 + 1.556 * tauBrk * Math.sqrt(aLdg / wsPsf) + 1.21 / (32.174 * brakTerm)) * (wsPsf / aLdg);
  const sLdgM = sLdgFt * 0.3048;

  // Section 3.2.2 Piston Engine Normalization (Eqs. 3-15 to 3-17)
  const tReqN = wN * twControlling;
  const pKwAlt = (tReqN * vMs) / (Math.max(ctx.config.prop_efficiency, 0.1) * 1000);
  const pHpAlt = pKwAlt * 1.34102209;
  const gaggFactor = Math.max(1.132 * sigma - 0.132, 0.2);
  const pKwSL = pKwAlt / gaggFactor;
  const pHpSL = pKwSL * 1.34102209;
  const pKwInstalledSL = ctx.config.max_power_sl_w / 1000;

  // Section 3.2.3 Stall & Initial Fuel/Power/CDmin (Eqs. 3-18 to 3-29)
  const v45Ms = 45 / MS_TO_KT;
  const v61Ms = 61 / MS_TO_KT;
  const clMaxFor45 = wsNm2 / (0.5 * RHO0 * v45Ms * v45Ms);
  const clMaxFor61 = wsNm2 / (0.5 * RHO0 * v61Ms * v61Ms);
  const vStallKcas = ctx.output.v_stall_ms * MS_TO_KT;

  const sfcHp = ctx.config.bsfc_kg_per_ws * 3600 * KG_TO_LBF * 745.69987;
  const rNmTarget = 535;
  const wfBreguetPropLbf =
    wLbf * (1 - Math.exp(-(rNmTarget * sfcHp) / (325.9 * ctx.config.prop_efficiency * ld)));
  const wfBreguetPropKg = wfBreguetPropLbf / KG_TO_LBF;
  const pKwBreguetCruise = (1 / 0.65) * (vMs / (1000 * ctx.config.prop_efficiency)) * (wN / ld);
  const cdMinLimitLD14 = Math.max(cl, 0.1) / 14 - kInduced * cl * cl;

  // Section 3.3.3 DOE Vertical Tail Directional Stability (Eqs. 3-31 & 3-32)
  const cVT = ctx.config.v_area_m2 / Math.max(ctx.config.v_span_m, 0.2);
  const lVTm =
    ctx.config.h_arm_m +
    cVT / 4 +
    (ctx.config.v_span_m / 2) * Math.tan((Math.max(ctx.config.sweep_qc_deg, 0) * Math.PI) / 180);
  const arVT = (ctx.config.v_span_m * ctx.config.v_span_m) / Math.max(ctx.config.v_area_m2, 0.1);
  const clAlphaVT = (2 * Math.PI * arVT) / (2 + Math.sqrt(arVT * arVT + 4));
  const cnBetaApprox = (lVTm / Math.max(ctx.config.span_m, 1)) * (ctx.config.v_area_m2 / sM2) * clAlphaVT;

  // Section 3.4.5 Wing Sizing Optimization (Eqs. 3-40 to 3-47)
  const cR = ctx.output.wing.c_r;
  const cT = ctx.output.wing.c_t;
  const cibM = cR + (cT - cR) * 0.15;
  const cobM = cR + (cT - cR) * 0.55;
  const vTankAvailM3 = 0.17 * ctx.config.thickness_ratio * (cibM * cibM + cobM * cobM) * (0.55 - 0.15) * ctx.config.span_m;
  const fuelCapKg = vTankAvailM3 * 715; // Avgas 715 kg/m^3 per Eq. (3-43)
  const wMaxTopOfClimbKg = 0.95 * ctx.output.weights.m_tot_kg;
  const fuelMaxWeightKg = Math.max(
    wMaxTopOfClimbKg - (ctx.output.weights.m_empty_kg + ctx.config.payload_mass_kg),
    0,
  );

  const reWing = Math.max(
    (rho * vMs * ctx.output.wing.mac) / Math.max(ctx.output.atmosphere.mu, 1e-6),
    1e4,
  );
  const cfTurb = 0.455 / Math.pow(Math.log10(reWing), 2.58);
  const tc = ctx.config.thickness_ratio;
  const ffWing = 1 + 1.2 * tc + 70 * Math.pow(tc, 4);
  const cdWing = 2.0 * cfTurb * ffWing;

  const phiStallPenalty = Math.pow(
    Math.max(Math.sin((Math.PI / 2) * ctx.config.taper_ratio), 1e-4),
    1 / 3,
  );
  const penalizedRangeKm = ctx.output.range_km * phiStallPenalty;

  return {
    wN,
    wLbf,
    sM2,
    sFt2,
    wsNm2,
    wsPsf,
    rho,
    rho0: RHO0,
    sigma,
    vMs,
    vKtas,
    vKcas,
    qPa,
    qPsf,
    ar,
    cd0,
    cl,
    cdi,
    ld,
    eSpan,
    kInduced,
    ldMax,
    vyKcas,
    vyMs,
    qClimbPa,
    twTO,
    twClimb,
    nTurn35,
    twTurn35,
    twClimbTurn,
    twCruise,
    twGamma8,
    twCeil,
    twLD,
    twControlling,
    twInstalledSL,
    wsOptTurnNm2,
    wsOptCruiseNm2,
    sLdgFt,
    sLdgM,
    tReqN,
    pKwAlt,
    pHpAlt,
    pKwSL,
    pHpSL,
    pKwInstalledSL,
    clMaxFor45,
    clMaxFor61,
    vStallKcas,
    sfcHp,
    wfBreguetPropKg,
    pKwBreguetCruise,
    cdMinLimitLD14,
    lVTm,
    cnBetaApprox,
    cibM,
    cobM,
    vTankAvailM3,
    fuelCapKg,
    fuelMaxWeightKg,
    reWing,
    cfTurb,
    ffWing,
    cdWing,
    phiStallPenalty,
    penalizedRangeKm,
  };
}

export const chapter: ChapterDefinition = {
  id: 'chapter-03',
  number: 3,
  part: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  partLabel: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  kicker: 'الفصل الثالث · التحجيم الأولي وتحليل القيود (Initial Sizing & Constraint Analysis)',
  title: 'التحجيم الأولي للطائرات (Initial Sizing)',
  subtitle:
    'ترجمة هندسية كاملة وشاملة لمنهجية التحجيم الأولي (Initial Sizing): من إنشاء مخطط القيود (Constraint Diagram) وتطبيع قدرة المحرك المكبسي (Gagg-Ferrar Normalization)، إلى دراسات المفاضلة (Trade Studies) وتصميم التجارب (DOE) وأسس التحسين الرياضي (Design Optimization) ومضاعفات لاغرانج (Lagrange Multipliers) وتحجيم الجناح.',
  readingMinutes: 35,
  objectives: [
    'استيعاب المفاهيم التسعة الأساسية في التحجيم الأولي، والتمييز بين الفعالية (Effectiveness)، والكفاءة التشغيلية (Operational Efficiency)، وكفاءة الأداء (Performance Efficiency).',
    'بناء وتفسير مخطط القيود (Constraint Diagram) في فضاء التصميم (Design Space: T/W مقابل W/S) لمسافة الإقلاع، ومعدل وزاوية الصعود، والانعطاف المستوي والصاعد، والسرعة القصوى، وسقف الخدمة، ومسافة الهبوط.',
    'تحويل منحنيات نسبة الدفع إلى الوزن (T/W) إلى منحنيات قدرة فرملية عند مستوى سطح البحر (P_BHP-versus-W/S) للمحركات المكبسية بالتنفس الطبيعي عبر نموذج جاج-فيرار (Gagg-Ferrar Model)، وإدخال قيود سرعة الانهيار (Stall Speed Limits) وحسابات الوقود والكبح الأولية.',
    'تنفيذ دراسات المفاضلة (Trade Studies): التحليل البارامتري ذو التسع نقاط (Nine-Point Parametric Analysis)، ومخططات السجاد (Carpet Plots)، وتصميم التجارب (Design of Experiments, DOE) للثبات الاتجاهي (C_Nβ).',
    'تطبيق مبادئ التحسين الهندسي (Design Optimization): البرمجة الخطية (Linear Programming)، والسطوح اللاخطية ومضاعفات لاغرانج (Lagrange Multipliers) وشروط كوهن-تاكر (KKT)، وخوارزمية تحجيم الجناح لتعظيم المدى مع قيود حجم الخزانات ووزن الجناح وجودة الانهيار.',
  ],
  preset: {
    alpha_deg: 2.2,
    altitude_m: 2438.4,
    airspeed_ms: 63.0,
  },
  scene: {
    overlays: { forceVectors: true, axes: false, liftRibbon: true, cgNp: true, vlmPanels: false },
    focus: 'wing',
    cameraPreset: 'perspective',
  },
  blocks: [
    /* ======================================================================
       3.1 INTRODUCTION
       ====================================================================== */
    {
      type: 'heading',
      text: '3.1 مقدمة والمفاهيم الأساسية (Introduction & Fundamental Concepts)',
      sub: 'لماذا يُعد التحجيم الأولي فناً للمقايضة (Compromise and Balance)؟ وتعريف المصطلحات التسعة الجوهرية في التحجيم.',
    },
    {
      type: 'prose',
      html: `<p>يتطلب برنامج تطوير الطائرة الناجح حلاً مرضياً للعديد من المسائل المتباينة: نريد طائرة ذات وزن فارغ منخفض (Low Empty Weight)، وأداء ممتاز (Good Performance)، وقيادة سلسة (Easy Handling)، وهيكل قوي وخفيف (Strong and Light Structure)، وتكلفة منخفضة في التصنيع والصيانة والتشغيل. غير أن الحل الأمثل لكل مشكلة منفردة لا يمثل عادةً الحل الأمثل من المنظور التآزري الكلي (Synergistic Standpoint)؛ فالطائرة المصممة لتلبية متطلب واحد فقط تميل لتلبية ذلك المتطلب وحده على حساب البقية. الهدف النهائي هو تقديم منتج متوازن يخفض تكلفة الاقتناء والتشغيل ويرفع الأداء، مما يفرض <b>المقايضة والموازنة (Compromise and Balance)</b> بين القدرات المتعارضة.</p>
<p>يعتمد التحجيم الصحيح (Correct Sizing) على مهمة واضحة المعالم (Clearly Stated Mission) تسمح بتحديد الأبعاد الخارجية الأولية رياضياً. ينقسم هذا الفصل إلى ثلاثة محاور رئيسية: <b>القسم 3.2</b> يقدّم أداة <b>تحليل القيود (Constraint Analysis)</b> لاختيار تحميل الجناح (W/S) ونسبة الدفع/القدرة إلى الوزن (T/W أو P/W)؛ و<b>القسم 3.3</b> يعرض منهجيات <b>دراسات المفاضلة (Trade Studies)</b>؛ و<b>القسم 3.4</b> يقدّم أسس <b>التحسين التصميمي (Design Optimization)</b> مع أمثلة عملية متكاملة.</p>`,
    },
    {
      type: 'table',
      caption: '3.1.2 المفاهيم التسعة الأساسية في تحجيم الطائرات (Fundamental Concepts — Alphabetical Order)',
      headers: ['المفهوم (Concept)', 'التعريف الهندسي الدقيق (Engineering Definition)', 'الدور في عملية التحجيم (Role in Sizing)'],
      rows: [
        ['1. عند الشرط ("At Condition")', 'حالة الطيران اللحظية التي تحدد الوزن الحالي، والموقع، والارتفاع، والسرعة الجوية، ودرجة الحرارة الخارجية.', 'تثبيت نقطة مرجعية موحدة لتقييم كل قيد أيروديناميكي أو أدائي'],
        ['2. تحليل القيود (Constraint Analysis)', 'تقييم الأهمية النسبية لمتطلبات الأداء لتحديد توليفات (W/S, T/W) التي تحققها جميعاً في آنٍ واحد.', 'استخراج مساحة الجناح (S) والقدرة/الدفع المطلوب قبل رسم الهيكل'],
        ['3. تصميم التجارب (Design of Experiments, DOE)', 'منهجية إحصائية لتحديد أي المتغيرات أكثر تأثيراً في مخرج أو عملية محددة.', 'تقليص عدد متغيرات البحث واختبارات نفق الرياح بتكلفة أقل'],
        ['4. الفعالية (Effectiveness)', 'مقياس كمي لمدى نجاح الطائرة في إنجاز مهمتها (مثل المسافة المقطوعة لكل وحدة كتلة وقود).', 'تقييم قدرة التصميم على أداء المهمة المحددة في RFP'],
        ['5. التحسين الرياضي (Mathematical Optimization)', 'طرق لإيجاد القيمة العظمى أو الصغرى لدالة هدف متعددة المتغيرات داخل فضاء التصميم.', 'موازنة الأهداف المتعارضة مثل سرعة انهيار منخفضة وسرعة رحلة عالية'],
        ['6. الكفاءة التشغيلية (Operational Efficiency)', 'العلاقة بين تكاليف الشراء والصيانة والتشغيل ومعالجة التفاوت بينها.', 'تجنب طائرة رخيصة الشراء لكنها باهظة الصيانة والوقود'],
        ['7. التحليل البارامتري (Parametric Analysis)', 'تغيير متغير مستقل أو أكثر ضمن نطاق محدد ومراقبة استجابة دالة الهدف.', 'فهم حساسية التصميم ("ماذا لو؟") حول خط الأساس (Baseline)'],
        ['8. كفاءة الأداء (Performance Efficiency)', 'أقصى نسبة رفع إلى كبح (L/D_max) ومدى ترجمتها إلى توفير الوقود وحمل الحمولة.', 'محرك أساسي للمدى (Range) وزمن البقاء (Endurance)'],
        ['9. دراسة المفاضلة (Trade Study / Trade-Off)', 'تقييم الحلول المتنافسة من حيث التكلفة والأداء والسلامة والجدول الزمني لاختيار الأفضل.', 'اتخاذ قرارات هندسية موضوعية وموثقة بين البدائل'],
      ],
    },

    /* ======================================================================
       3.2 CONSTRAINT ANALYSIS
       ====================================================================== */
    {
      type: 'heading',
      text: '3.2 تحليل القيود والمنهجية العامة (Constraint Analysis & General Methodology)',
      sub: 'تحويل متطلبات الأداء إلى منحنيات متساوية القيمة (Isopleths) بصيغة T/W = f(W/S) في فضاء التصميم (Design Space) لتحديد المنطقة الممكنة (Feasible Region).',
    },
    {
      type: 'prose',
      html: `<p>من أولى المهام في أي تصميم جديد إنشاء <b>مخطط القيود (Constraint Diagram)</b>. يُرسم هذا المخطط على مستوى ثنائي الأبعاد يُسمى <b>فضاء التصميم (Design Space)</b> (الشكل 3-1 في المرجع): المحور الأفقي يمثل <b>تحميل الجناح (Wing Loading, W/S)</b> والمحور الرأسي يمثل <b>نسبة الدفع إلى الوزن (Thrust-to-Weight Ratio, T/W)</b>. كل متطلب أدائي يُرسم كـ <b>منحنى متساوي القيمة (Isopleth)</b> بالصيغة <code>T/W = f(W/S)</code> (تماماً مثل منحنى تساوي الضغط Isobar).</p>
<p>أي نقطة <code>(W/S, T/W)</code> تقع <b>فوق</b> جميع منحنيات القيود وداخل الحدود الجانبية (مثل مسافة الهبوط القصوى) تنتمي إلى <b>المنطقة الممكنة (Feasible Region)</b>؛ أما المنطقة المظللة أسفل المنحنيات فتمثل <b>المنطقة غير الممكنة (Infeasible Region)</b>. بين النقاط المثلى الحدية (مثل B وD وF في الشكل 3-1)، نسعى غالباً إلى النقطة التي تحقق أدنى <code>T/W</code> (محرك أصغر) مع مراعاة قيد سرعة الانهيار (مثل 45 KCAS لطائرات LSA وفق 14 CFR Part 1.1، أو القاعدة المرجعية 61 KCAS تحت Part 23). وتعتمد الصياغة التالية على <b>نموذج الكبح المبسط (Simplified Drag Model: C_D = C_Dmin + k·C_L²)</b>، وقد توسّعت حديثاً لتشمل الطائرات الهجينة والكهربائية وطائرات الإقلاع العمودي الحضرية eVTOL [1–3].</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-ca-to-climb-turn',
        title: 'قيود الإقلاع والصعود والانعطاف المستوي والصاعد (T-O Ground Run, Climb & Turn Constraints — Eqs. 3-1, 3-2, 3-6, 3-7, 3-9)',
        tex: String.raw`\begin{aligned}
\left(\frac{T}{W}\right)_{\text{T-O}} &= \frac{1.21}{g\,\rho\,C_{L_{\max}}\,S_G}\left(\frac{W}{S}\right) + \frac{0.605}{C_{L_{\max}}}\left(C_{D_{\text{TO}}} - \mu\,C_{L_{\text{TO}}}\right) + \mu \\
\left(\frac{T}{W}\right)_{\text{Climb}} &= \frac{V_V}{V_\infty} + \frac{q}{(W/S)}C_{D_{\min}} + \frac{k}{q}\left(\frac{W}{S}\right), \qquad \left(\frac{T}{W}\right)_{\gamma} = \sin\gamma + \sqrt{4\,k\,C_{D_{\min}}} \\
\left(\frac{T}{W}\right)_{\text{Turn}} &= q\left[\frac{C_{D_{\min}}}{(W/S)} + k\left(\frac{n}{q}\right)^2\left(\frac{W}{S}\right)\right] + \frac{P_S}{V_\infty}, \qquad \left(\frac{W}{S}\right)_{\text{opt}} = \frac{q}{n}\sqrt{\frac{C_{D_{\min}}}{k}}
\end{aligned}`,
        vars: [
          { sym: 'S_G, \\mu', name: 'مسافة التدحرج للإقلاع (هنا 300 m) ومعامل الاحتكاك الأرضي (0.04)', unit: 'm, —' },
          { sym: 'V_V, V_\\infty', name: 'معدل الصعود العمودي (4.5 m/s) وسرعة أفضل معدل صعود V_Y', unit: 'm/s' },
          { sym: '\\gamma', name: 'زاوية الصعود المستهدفة (Climb Angle = 8° في القيد الأفقي 3-6)', unit: 'deg' },
          { sym: 'n = 1/\\cos\\phi', name: 'معامل الحمل في الانعطاف (Load Factor؛ هنا عند ميلان 35° يساوي 1.221g)', unit: 'g' },
          { sym: 'P_S', name: 'القدرة النوعية الفائضة (Specific Excess Power؛ 0 للمستوي، و2.54 m/s للانعطاف الصاعد)', unit: 'm/s' },
          { sym: '(W/S)_{\\text{opt}}', name: 'تحميل الجناح الأمثل من كثير حدود لوران (Laurent Optimum — Eq. 3-8)', unit: 'N/m²' },
        ],
        note: 'يُحسب الضغط الديناميكي q في Eq. (3-1) عند V_LOF/√2 (لأن التسارع المتوسط يقاس عندها، ومنها تخرج القدرة P_BHP = T(V_LOF/√2)/(η_p·550)). وفي Eq. (3-7) و(3-8) يساوي المقدار تحت الجذر معامل الرفع لأفضل نسبة انزلاق L/D_max.',
        live: (ctx) => {
          const s = computeInitialSizing(ctx);
          return {
            substitution: String.raw`\frac{W}{S} = ${fmt(s.wsNm2, 1)}\ \text{N/m}^2\ (${fmt(s.wsPsf, 2)}\ \text{psf}),\quad \left(\frac{W}{S}\right)_{\text{opt,turn}} = ${fmt(s.wsOptTurnNm2, 1)}\ \text{N/m}^2`,
            rows: [
              { label: 'قيد تدحرج الإقلاع 300 م (T-O Run Eq. 3-1)', sym: '(T/W)_{TO}', value: fmt(s.twTO, 4), accent: 'thrust' },
              { label: 'قيد معدل الصعود 4.5 م/ث (ROC Eq. 3-2)', sym: '(T/W)_{Climb}', value: fmt(s.twClimb, 4), accent: 'lift' },
              { label: 'قيد زاوية الصعود 8° (Climb Angle Eq. 3-6)', sym: '(T/W)_{\\gamma}', value: fmt(s.twGamma8, 4), accent: 'accent' },
              { label: 'قيد الانعطاف المستوي 35° (Level Turn Eq. 3-7)', sym: '(T/W)_{Turn}', value: fmt(s.twTurn35, 4), accent: 'warn' },
              { label: 'قيد الانعطاف الصاعد (Climbing Turn Eq. 3-9)', sym: '(T/W)_{CT}', value: fmt(s.twClimbTurn, 4), accent: 'drag' },
              { label: 'الدفع المتاح الفعلي في الطائرة (Installed T/W)', sym: '(T/W)_{avail}', value: fmt(s.twInstalledSL, 4), accent: 'weight' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-ca-cruise-ceil-ldg',
        title: 'قيود سرعة الرحلة وسقف الخدمة ونسبة الرفع للكبح ومسافة الهبوط (Cruise, Service Ceiling, L/D & Landing — Eqs. 3-10 to 3-14)',
        tex: String.raw`\begin{aligned}
\left(\frac{T}{W}\right)_{\text{Cruise}} &= q\,C_{D_{\min}}\left(\frac{1}{W/S}\right) + \frac{k}{q}\left(\frac{W}{S}\right), \qquad \left(\frac{T}{W}\right)_{\text{Ceil}} = \frac{0.508}{V_Y} + \frac{q}{(W/S)}C_{D_{\min}} + \frac{k}{q}\left(\frac{W}{S}\right) \\
\left(\frac{T}{W}\right)_{L/D} &= \frac{1}{L/D}, \qquad S_{\text{LDG}} = 19.08\,h_{\text{obst}} + \left[0.007923 + 1.556\,\tau\sqrt{\frac{A}{W/S}} + \frac{1.21}{g\left[\frac{0.605}{C_{L_{\max}}}(C_{D\,\text{LDG}}-\mu C_{L\,\text{LDG}})+\mu-\frac{T_{gr}}{W}\right]}\right]\frac{W/S}{A}
\end{aligned}`,
        vars: [
          { sym: '0.508\\ \\text{m/s}', name: 'حد سقف الخدمة (Service Ceiling): هبوط أفضل معدل صعود إلى 100 fpm', unit: 'm/s' },
          { sym: 'V_Y', name: 'سرعة أفضل معدل صعود محولة إلى TAS عند الارتفاع (Table 3-1)', unit: 'm/s' },
          { sym: 'S_{\\text{LDG}}', name: 'مسافة الهبوط الكلية فوق عائق 50 ft بزاوية انحدار 3° (Eq. 3-13)', unit: 'ft / m' },
          { sym: 'A = \\rho\\,C_{L_{\\max}}', name: 'كثافة الهواء × معامل الرفع الأقصى في وضع الهبوط', unit: 'slugs/ft³' },
          { sym: '\\mu_{\\text{brk}}, \\tau', name: 'احتكاك الفرامل عند الهبوط (0.3، يختلف عن الإقلاع) وزمن التأخير الحر (1 s)', unit: '—, s' },
        ],
        note: 'قيد الهبوط (Eq. 3-13 أو التدحرج الأرضي S_LGR في Eq. 3-14) لا يعتمد على الدفع إذا كان في وضع الخمول، لذا يُرسم كخط رأسي (Side Constraint) يحد أقصى قيمة مسموحة لـ W/S.',
        live: (ctx) => {
          const s = computeInitialSizing(ctx);
          return {
            substitution: String.raw`(T/W)_{\text{Cruise}} = ${fmt(s.twCruise, 4)},\quad (T/W)_{\text{Ceil}} = ${fmt(s.twCeil, 4)},\quad S_{\text{LDG}} = ${fmtInt(s.sLdgFt)}\ \text{ft}\ (${fmt(s.sLdgM, 1)}\ \text{m})`,
            rows: [
              { label: 'قيد سرعة الرحلة الحالية (Cruise Eq. 3-10)', sym: '(T/W)_{Cruise}', value: fmt(s.twCruise, 4), accent: 'thrust' },
              { label: 'قيد سقف الخدمة 15,000 قدم (Ceiling Eq. 3-11)', sym: '(T/W)_{Ceil}', value: fmt(s.twCeil, 4), accent: 'accent' },
              { label: 'خط نسبة الرفع للكبح (Cleanliness Eq. 3-12)', sym: '1/(L/D)', value: fmt(s.twLD, 4), accent: 'lift' },
              { label: 'سرعة أفضل صعود من جدول 3-1 (Trend V_Y)', sym: 'V_Y', value: `${fmt(s.vyKcas, 1)} KCAS`, accent: 'warn' },
              { label: 'مسافة الهبوط الكلية فوق 50 ft (Total Landing S_LDG)', sym: 'S_{LDG}', value: `${fmtInt(s.sLdgFt)} ft (${fmt(s.sLdgM, 0)} m)`, accent: 'drag' },
            ],
          };
        },
      },
    },

    /* ---- Tables 3-1 & 3-2 ---- */
    {
      type: 'table',
      caption: 'جدول 3-1 وجدول 3-2: معادلات سرعة الصعود المثلى V_Y (Eqs. 3-3 to 3-5) والخصائص الأيروديناميكية المبدئية لفئات الطائرات',
      headers: ['فئة الطائرة (Aircraft Class)', 'اتجاه سرعة الصعود المثلى V_Y (KCAS)', 'معامل الكبح الأدنى C_Dmin', 'كبح ورفع الإقلاع (C_DTO / C_LTO)'],
      rows: [
        ['مكبسية / توربوبروب أحادية المحرك (Single-Engine)', '43.591 + 2.2452(W/S) [10<W/S<40]', '0.025–0.035 (تدريب/قياسي/عالي الأداء)', '0.035–0.045 / ≈ 0.7'],
        ['مكبسية / توربوبروب ثنائية المحرك (Twin-Engine)', '69.952 + 1.3402(W/S) [10<W/S<70]', '0.025–0.035 (توربوبروب ركاب)', '0.035–0.045 / ≈ 0.8'],
        ['نفاثات رجال الأعمال (Business Jets)', '79.016 + 1.2722(W/S) [30<W/S<100]', '0.020–0.025 (Turbofan)', '0.030–0.035 / ≈ 0.8'],
        ['طائرات برمائية / زراعية (Amphibious / Agricultural)', 'تُقدّر من مسح الطائرات المماثلة', '0.040–0.055 / 0.035–0.045', '0.045–0.065 / ≈ 0.7'],
        ['طائرة شراعية بمحرك / ثنائية السطح (Motor Glider / Biplane)', 'تُقدّر من الطائرات المماثلة (بدون قلابات)', '0.010–0.015 / 0.045–0.050', '0.010–0.050 / ≈ 0.4'],
      ],
    },

    /* ---- Lab 1: Constraint Space & Sizing ---- */
    {
      type: 'lab',
      title: 'المختبر 1: استكشاف فضاء التصميم (Design Space: W/S مقابل T/W) ومساحة الجناح وقدرة المحرك',
      intro:
        'غيّر مساحة الجناح (S) والباع (b) والوزن عبر الحمولة والقدرة القصوى للمحرك. راقب كيف يتحرك تحميل الجناح (W/S) أفقياً على مخطط القيود، وكيف تتغير جميع منحنيات T/W المطلوبة (الإقلاع، الصعود، الانعطاف، والرحلة) لحظياً في المعادلات ولوحة النتائج.',
      params: [
        { key: 'area_m2', label: 'مساحة الجناح المرجعية (Wing Area)', symbol: 'S', unit: 'm²', min: 8.0, max: 30.0, step: 0.5, decimals: 1 },
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 7.0, max: 18.0, step: 0.2, decimals: 1 },
        { key: 'max_power_sl_w', label: 'القدرة القصوى عند سطح البحر (S-L Rated Power)', symbol: 'P_{SL}', unit: 'W', min: 60000, max: 350000, step: 5000, decimals: 0 },
        { key: 'cl_max_section', label: 'معامل الرفع الأقصى للمقطع (Max Section C_L)', symbol: 'C_{l,max}', unit: '—', min: 1.1, max: 2.3, step: 0.05, decimals: 2 },
        { key: 'payload_mass_kg', label: 'كتلة الحمولة المفيدة (Payload Mass)', symbol: 'm_{pay}', unit: 'kg', min: 50, max: 600, step: 10, decimals: 0 },
      ],
      note: 'تقليص مساحة الجناح (S) يرفع تحميل الجناح (W/S)، مما يطيل مسافة الإقلاع والهبوط ويفرض معامل رفع أقصى أكبر (C_Lmax) لتجنب تجاوز حد سرعة الانهيار.',
    },
    {
      type: 'results',
      title: 'لوحة تحجيم القيود الحية (Live Constraint Analysis Dashboard)',
      metrics: [
        { label: 'تحميل الجناح (Wing Loading)', symbol: 'W/S', unit: 'N/m²', digits: 1, accent: 'weight', value: (c) => computeInitialSizing(c).wsNm2 },
        { label: 'تحميل الجناح التقليدي (Wing Loading UK)', symbol: 'W/S', unit: 'lbf/ft²', digits: 2, accent: 'accent', value: (c) => computeInitialSizing(c).wsPsf },
        { label: 'نسبة الاستطالة (Aspect Ratio)', symbol: 'AR', digits: 2, accent: 'lift', value: (c) => computeInitialSizing(c).ar },
        { label: 'القيد الحاكم الأعلى (Controlling T/W)', symbol: '(T/W)_{req}', digits: 4, accent: 'thrust', value: (c) => computeInitialSizing(c).twControlling },
        { label: 'الدفع المتاح الفعلي (Installed T/W)', symbol: '(T/W)_{avail}', digits: 4, accent: 'lift', value: (c) => computeInitialSizing(c).twInstalledSL },
        { label: 'قدرة سطح البحر المطلوبة (Gagg-Ferrar S-L)', symbol: 'P_{SL,req}', unit: 'hp', digits: 1, accent: 'warn', value: (c) => computeInitialSizing(c).pHpSL },
        { label: 'مسافة الهبوط فوق 50 قدم (Landing Distance)', symbol: 'S_{LDG}', unit: 'm', digits: 0, accent: 'drag', value: (c) => computeInitialSizing(c).sLdgM },
        { label: 'أقصى L/D نظري (Theoretical LD_max)', symbol: 'LD_{max}', digits: 2, accent: 'accent', value: (c) => computeInitialSizing(c).ldMax },
      ],
    },
    {
      type: 'chart',
      chart: 'forces',
      title: 'توازن القوى الفعلي مقابل متطلبات القيود (Actual Aircraft Forces Balance)',
      caption: 'مقارنة الدفع والرفع والكبح والوزن الناتجة عن الحلّال مع قيم القيد الحاكم (Controlling Constraint).',
    },

    /* ======================================================================
       3.2.2 NORMALLY ASPIRATED PISTON ENGINES & 3.2.3 ADDITIONAL TOOLS
       ====================================================================== */
    {
      type: 'heading',
      text: '3.2.2 تطبيع المحرك المكبسي وأدوات التحجيم الإضافية (Piston Engine Normalization & Sizing Tools)',
      sub: 'نموذج جاج-فيرار (Gagg-Ferrar Model)، إدخال حدود سرعة الانهيار (V_S = 45/61 KCAS) على المحور الثانوي، ومعادلات بريجيه (Breguet) وتقدير C_Dmin.',
    },
    {
      type: 'prose',
      html: `<p>تفقد المحركات المكبسية ذات التنفس الطبيعي (Normally Aspirated Piston Engines) قدرتها مع الارتفاع: فمحرك يولّد 100 BHP عند سطح البحر لا يعطي سوى ~75 BHP عند 8,300 قدم. وبما أن المحركات تُشترى وتُصنّف وفق قدرتها عند سطح البحر (Sea-Level Rating)، يجب تحويل منحنى <code>T/W</code> إلى قدرة فرملية عند الارتفاع ثم تطبيعها إلى سطح البحر عبر ثلاث خطوات (Eqs. 3-15 to 3-17) باستخدام <b>نموذج جاج-فيرار (Gagg-Ferrar Model)</b> وكفاءات المروحة الموثوقة (Table 3-3). لاحظ كما يبرهن <b>المثال 3-1</b> على طائرة <i>Cessna 162 Skycatcher</i> (حيث انتقل تحميل الجناح الأمثل من <code>11.37</code> إلى <code>11.2 lbf/ft²</code> وتطلب <code>89.4 BHP</code> و<code>C_Lmax = 1.62</code> لسرعة انهيار <code>45 KCAS</code>) أن التحويل من الدفع إلى القدرة يزيح موقع النقطة المثلى (Optimum Shift) بفعل تغير كفاءة المروحة وتأثير الارتفاع. هذا التطبيع لا يلزم للمحركات الكهربائية (Electroprops) أو التوربوبروب دون ارتفاع التصنيف المسطح (Flat-Rating Altitude).</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-gagg-ferrar',
        title: 'تحويل T/W إلى قدرة سطح البحر للمحرك المكبسي — نموذج جاج-فيرار (Gagg-Ferrar Normalization — Eqs. 3-15 to 3-17)',
        tex: String.raw`T = W\left(\frac{T}{W}\right), \qquad P_{\text{kW}} = \frac{T\,V_\infty}{\eta_p \cdot 1000}\ \left(P_{\text{HP}} = \frac{T\,V_\infty}{\eta_p \cdot 550}\right), \qquad P_{\text{kW,SL}} = \frac{P_{\text{kW}}}{1.132\,\sigma - 0.132}`,
        vars: [
          { sym: 'T', name: 'الدفع المطلوب عند الارتفاع والوزن (Required Thrust)', unit: 'N / lbf' },
          { sym: '\\eta_p', name: 'كفاءة المروحة عند حالة الطيران (Propeller Efficiency — Table 3-3)', unit: '—' },
          { sym: '\\sigma = \\rho/\\rho_0', name: 'نسبة كثافة الهواء عند الارتفاع إلى سطح البحر (Density Ratio)', unit: '—' },
          { sym: 'P_{\\text{kW,SL}}', name: 'القدرة المطلوبة المطبّعة عند سطح البحر (S-L Normalized Power)', unit: 'kW / BHP' },
        ],
        note: 'استخدم كفاءة المروحة المناسبة لكل مرحلة طيران من الجدول 3-3 (0.40–0.50 عند V_LOF/√2، و0.60–0.80 عند الصعود V_Y، و0.65–0.85 عند الرحلة V_C).',
        live: (ctx) => {
          const s = computeInitialSizing(ctx);
          const marginKw = s.pKwInstalledSL - s.pKwSL;
          return {
            substitution: String.raw`P_{\text{kW,alt}} = \frac{${fmtInt(s.tReqN)}(${fmt(s.vMs, 1)})}{${fmt(ctx.config.prop_efficiency, 2)}\times 1000} = ${fmt(s.pKwAlt, 1)}\ \text{kW} \;\Rightarrow\; P_{\text{kW,SL}} = \frac{${fmt(s.pKwAlt, 1)}}{1.132(${fmt(s.sigma, 3)}) - 0.132} = ${fmt(s.pKwSL, 1)}\ \text{kW}`,
            rows: [
              { label: 'الدفع المطلوب للقيد الحاكم (Required Thrust)', sym: 'T_{req}', value: `${fmtInt(s.tReqN)} N`, accent: 'thrust' },
              { label: 'القدرة المطلوبة عند الارتفاع (Power @ Alt)', sym: 'P_{kW,alt}', value: `${fmt(s.pKwAlt, 1)} kW (${fmt(s.pHpAlt, 1)} hp)`, accent: 'warn' },
              { label: 'القدرة المطبّعة عند سطح البحر (S-L Gagg-Ferrar)', sym: 'P_{kW,SL}', value: `${fmt(s.pKwSL, 1)} kW (${fmt(s.pHpSL, 1)} hp)`, accent: 'drag' },
              { label: 'قدرة المحرك المركّب عند سطح البحر (Installed S-L)', sym: 'P_{inst,SL}', value: `${fmt(s.pKwInstalledSL, 1)} kW`, accent: 'lift' },
              { label: 'فائض / عجز القدرة عند سطح البحر (S-L Power Margin)', sym: '\\Delta P_{SL}', value: `${fmt(marginKw, 1)} kW`, accent: marginKw >= 0 ? 'lift' : 'danger' },
            ],
          };
        },
      },
    },
    {
      type: 'table',
      caption: 'جدول 3-3: القيم النموذجية لكفاءة المروحة η_p في مراحل الطيران المختلفة (Typical Propeller Efficiency Values)',
      headers: ['مرحلة الطيران (Flight Activity)', 'مروحة ثابتة الخطوة — تسلق (Fixed Pitch Climb)', 'مروحة ثابتة الخطوة — رحلة (Fixed Pitch Cruise)', 'مروحة ثابتة السرعة (Constant Speed Prop)'],
      rows: [
        ['عند السكون (At rest, V=0)', '0', '0', '0'],
        ['متوسط تسارع الإقلاع (V_LOF / √2)', '0.45 – 0.50', '0.40 – 0.45', '0.50'],
        ['سرعة الانفصال عن الأرض (Liftoff Speed, V_LOF)', '0.60 – 0.65', '0.55 – 0.60', '0.65'],
        ['سرعة أفضل معدل صعود (Climb Speed, V_Y)', '0.75', '0.60 – 0.65', '0.75 – 0.80'],
        ['سرعة الطيران المستمر (Cruising Speed, V_C)', '0.65 – 0.70', '0.75', '0.85'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-stall-breguet-cdmin',
        title: 'أدوات التحجيم الإضافية: قيد سرعة الانهيار ومعادلات بريجيه وحد C_Dmin (Stall C_Lmax, Breguet Fuel & Max C_Dmin — Eqs. 3-18 to 3-29)',
        tex: String.raw`\begin{aligned}
C_{L_{\max}} &= \frac{1}{q_{\text{stall}}}\left(\frac{W}{S}\right) = \frac{2}{\rho\,V_S^2}\left(\frac{W}{S}\right), \qquad C_{D_{\min}} = \frac{C_{L_C}}{LD_C} - k\,C_{L_C}^2 \\
W_{f,\text{prop}} &= W_{\text{ini}}\left(1 - e^{-\frac{R\cdot SFC_{\text{hp}}}{325.9\,\eta_p\,(L/D)}}\right), \qquad P_{\text{kW,prop}} = \left(\frac{1}{r}\right)\left(\frac{V_C}{1000\,\eta_p}\right)\left(\frac{W}{LD_C}\right)
\end{aligned}`,
        vars: [
          { sym: 'q_{\\text{stall}}', name: 'الضغط الديناميكي المستهدف للانهيار (عند 45 KCAS لـ LSA أو 61 KCAS لـ Part 23)', unit: 'Pa' },
          { sym: 'W_{f,\\text{prop}}', name: 'وزن الوقود المطلوب للمدى المحدد (هنا 535 nm؛ وبالمثل للزمن E في Eq. 3-24)', unit: 'kg / lbf' },
          { sym: 'r', name: 'نسبة القدرة المستخدمة في الرحلة (Cruise Throttle Fraction = 0.65)', unit: '—' },
          { sym: 'C_{D_{\\min}}', name: 'الحد الأقصى المسموح به لمعامل الكبح الأدنى لتحقيق L/D_C = 14 (Eq. 3-29)', unit: '—' },
        ],
        note: 'تُظهر المعادلة (3-29) سقف الكبح الأدنى الذي «يجب ألا تتجاوزه الطائرة» (182 drag counts = 0.0182 لمثال الكتاب ذي AR=10 وL/D=15)، لكنها لا تضمن تحقيقه بدون تصميم أيروديناميكي نظيف.',
        live: (ctx) => {
          const s = computeInitialSizing(ctx);
          return {
            substitution: String.raw`C_{L_{\max}}(45\ \text{KCAS}) = ${fmt(s.clMaxFor45, 2)},\quad C_{L_{\max}}(61\ \text{KCAS}) = ${fmt(s.clMaxFor61, 2)},\quad W_{f,\text{535nm}} = ${fmt(s.wfBreguetPropKg, 1)}\ \text{kg}`,
            rows: [
              { label: 'C_Lmax المطلوب لانهيار 45 KCAS (LSA Limit)', sym: 'C_{Lmax,45}', value: fmt(s.clMaxFor45, 3), accent: 'warn' },
              { label: 'C_Lmax المطلوب لانهيار 61 KCAS (Part 23)', sym: 'C_{Lmax,61}', value: fmt(s.clMaxFor61, 3), accent: 'lift' },
              { label: 'سرعة الانهيار الحالية في الحلّال (Solver Stall)', sym: 'V_{S}', value: `${fmt(s.vStallKcas, 1)} KCAS`, accent: 'accent' },
              { label: 'وقود بريجيه لمدى 535 ميل بحري (Breguet Fuel)', sym: 'm_{f,535}', value: `${fmt(s.wfBreguetPropKg, 1)} kg`, accent: 'weight' },
              { label: 'قدرة المحرك المطلوبة عند 65% قدرة (Eq. 3-27)', sym: 'P_{kW,65\\%}', value: `${fmt(s.pKwBreguetCruise, 1)} kW`, accent: 'thrust' },
              { label: 'أقصى C_Dmin مسموح لـ L/D=14 مقابل الفعلي', sym: 'C_{Dmin,lim}', value: `${fmt(s.cdMinLimitLD14, 4)} (فعلي: ${fmt(s.cd0, 4)})`, accent: 'drag' },
            ],
          };
        },
      },
    },

    /* ---- Lab 2: Altitude, Speed & Gagg-Ferrar ---- */
    {
      type: 'lab',
      title: 'المختبر 2: تأثير الارتفاع والسرعة وكفاءة المروحة على تطبيع القدرة واستهلاك الوقود (Altitude & Engine Normalization Lab)',
      intro:
        'ارفع الطائرة إلى 5,000 متر وشاهد كيف تهبط نسبة الكثافة σ وكيف تتضاعف قدرة سطح البحر المطلوبة في نموذج جاج-فيرار (Gagg-Ferrar) للمحرك المكبسي، بينما يقلل تحسين كفاءة المروحة η_p أو BSFC من كتلة الوقود المطلوبة في معادلة بريجيه.',
      params: [
        { key: 'altitude_m', label: 'ارتفاع الطيران (Flight Altitude)', symbol: 'h', unit: 'm', min: 0, max: 8000, step: 250, decimals: 0 },
        { key: 'airspeed_ms', label: 'سرعة الطيران الحقيقية (True Airspeed)', symbol: 'V_\\infty', unit: 'm/s', min: 35, max: 120, step: 1, decimals: 1 },
        { key: 'prop_efficiency', label: 'كفاءة المروحة (Propeller Efficiency)', symbol: 'η_p', unit: '—', min: 0.55, max: 0.9, step: 0.01, decimals: 2 },
        { key: 'bsfc_kg_per_ws', label: 'الاستهلاك النوعي للوقود (BSFC)', symbol: 'BSFC', unit: 'kg/(W·s)', min: 4.5e-8, max: 1.2e-7, step: 2e-9, decimals: 9 },
      ],
      note: 'مع زيادة الارتفاع تهبط σ فينخفض العائد المتاح من المحرك المكبسي؛ هذا يفسر سبب حاجة الطائرات العالية إلى شواحن توربينية (Turbocharging) أو محركات توربوبروب.',
    },
    {
      type: 'chart',
      chart: 'power',
      title: 'منحنى القدرة المتاحة والمطلوبة عند الارتفاع الحالي (Power Curve at Altitude)',
      caption: 'قارن القدرة المتاحة عند الارتفاع الحالي مع القدرة المطلوبة للرحلة في الحلّال.',
    },

    /* ======================================================================
       3.3 INTRODUCTION TO TRADE STUDIES
       ====================================================================== */
    {
      type: 'heading',
      text: '3.3 مدخل إلى دراسات المفاضلة وتصميم التجارب (Introduction to Trade Studies & DOE)',
      sub: 'تحليلات «ماذا لو؟» (What-If Analyses): التحليل البارامتري ذو التسع نقاط (9-Point Parametric Study)، ومخطط السجاد (Carpet Plot)، وتصميم التجارب (DOE).',
    },
    {
      type: 'prose',
      html: `<p>تُعنى <b>دراسات المفاضلة (Trade Studies / Trade-Offs)</b> بالوصول إلى حلول متوازنة عبر تحليل استجابة النموذج لتغيير المدخلات:</p>
<ul>
  <li><b>3.3.1 التحليل البارامتري ومصفوفة التسع نقاط (Parametric Analysis &amp; Nine-Point Study):</b> نختار دالة هدف (مثل مسافة الإقلاع S_G أو المدى أو DOC) ونثبت متغيرين مؤثرين حول نقطة الأساس (Baseline = النقطة 5)، ثم نغير كلاً منهما بمقدار <code>±10%</code> للحصول على <code>3 × 3 = 9</code> نقاط (الشكل 3-5 إلى 3-7). في <b>المثال 3-2</b> على C-162 (<code>W/S = 10 ± 1 lbf/ft²</code> و<code>T/W = 0.1869 ± 10%</code>)، اختزلت Eq. (3-1) إلى <code>S_G ≈ 9.006·(W/S) / (T/W − 0.04620)</code> فانتقلت مسافة الإقلاع من 640 قدم (النقطة 5) بين 508 قدم و812 قدم.</li>
  <li><b>3.3.2 مخطط سجاد سرعة الانهيار – سرعة الرحلة (Stall Speed–Cruise Speed Carpet Plot):</b> أداة بصرية تجمع جدولين (الجدول 3-4 والشكل 3-8): سرعة الانهيار مقابل <i>S</i> و<i>C_Lmax</i>، وأقصى سرعة رحلة مقابل <i>S</i> عند قدرة محددة (مثل 235 BHP عند 8,000 قدم). تُستخدم <i>بعد</i> مخطط القيود أو عند تطوير طائرة قائمة (Aircraft Growth)؛ وبالتقاطع الأفقي والرأسي عند <code>V_S = 59 KCAS</code> و<code>V_C = 180 KTAS</code> في الشكل 3-8 نحصل فوراً على <code>S ≈ 150 ft²</code> و<code>C_Lmax ≈ 1.9–2.0</code>.</li>
  <li><b>3.3.3 تصميم التجارب (Design of Experiments, DOE):</b> يُحدد أي المتغيرات المستقلة يمتلك الأثر الأكبر عند تغيير كل منها بمقدار <code>±10%</code> منفرداً. في مثال <b>الذيل الرأسي (Vertical Tail, VT)</b> (الشكل 3-9 و3-10)، أُخضعت أربعة متغيرات: ذراع الذيل الأساسي <code>l_0</code>، وباع الذيل <code>b_VT</code>، ومساحة الذيل <code>S_VT</code>، وزاوية ارتداد الحافة الأمامية <code>Λ_VT</code>، لاختبار حساسيتها على مشتقة الثبات الاتجاهي <code>C_Nβ</code>. أظهرت النتائج أن <code>l_0</code> و<code>b_VT</code> و<code>S_VT</code> تملك تأثيراً قوياً ومتقارباً على <code>C_Nβ</code> بينما أثر <code>Λ_VT</code> مهمل؛ مما يخفض متغيرات تجارب نفق الرياح من 4 إلى 3 ويوفر وقت الاختبار وتكلفته.</li>
</ul>`,
    },
    {
      type: 'table',
      caption: 'جدول 3-4 (ملخص تفاعلي): تأثير مساحة الجناح S ومعامل الرفع الأقصى C_Lmax على سرعة الانهيار وسرعة الرحلة القصوى (W_0 = 3400 lbf, C_Dmin = 0.025, AR = 10, 235 BHP @ 8000 ft)',
      headers: ['مساحة الجناح (Wing Area S)', 'V_S عند C_Lmax = 1.7', 'V_S عند C_Lmax = 2.0', 'V_S عند C_Lmax = 2.3', 'السرعة القصوى V_max (KTAS)'],
      rows: [
        ['120 ft²', '70 KCAS', '65 KCAS', '60 KCAS', '191 KTAS'],
        ['140 ft²', '65 KCAS', '60 KCAS', '56 KCAS', '182 KTAS'],
        ['150 ft² (التقاطع المستهدف)', '63 KCAS', '58 KCAS', '54 KCAS', '178 KTAS'],
        ['160 ft²', '61 KCAS', '56 KCAS', '52 KCAS', '174 KTAS'],
        ['180 ft²', '57 KCAS', '53 KCAS', '49 KCAS', '168 KTAS'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-doe-cn-beta',
        title: 'تصميم التجارب للذيل الرأسي — معامل الانحراف والثبات الاتجاهي (DOE Directional Stability C_Nβ — Eqs. 3-30 to 3-32)',
        tex: String.raw`C_N = \frac{N_{VT}}{q\,S\,b} = \left(\frac{l_{VT}}{b}\right) C_{L_\beta,VT}\,\beta, \qquad C_{N_\beta} = \frac{\partial C_N}{\partial \beta} \approx \left(\frac{l_{VT}}{b}\right) C_{L_\beta,VT}, \qquad l_{VT} = l_0 + \frac{c_{VT}}{4} + \frac{b_{VT}}{2}\tan\Lambda_{VT}`,
        vars: [
          { sym: 'N_{VT}, L_{VT}', name: 'عزم الانحراف وقوة الرفع الجانبية على الذيل الرأسي', unit: 'N·m, N' },
          { sym: 'l_{VT}', name: 'ذراع الذيل الرأسي الفعلي من مركز الثقل (Effective Tail Arm)', unit: 'm' },
          { sym: 'b_{VT}, S_{VT}', name: 'باع ومساحة الذيل الرأسي (Vertical Tail Span & Area)', unit: 'm, m²' },
          { sym: '\\Lambda_{VT}', name: 'زاوية ارتداد الحافة الأمامية للذيل (Leading-Edge Sweep)', unit: 'deg' },
          { sym: 'C_{N_\\beta}', name: 'مشتقة الثبات الاتجاهي (Directional Stability Derivative)', unit: '1/rad' },
        ],
        note: 'اختبر ذلك في المختبر 3 أدناه: تغيير مساحة الذيل (v_area_m2) أو باعه (v_span_m) أو ذراعه (h_arm_m) بـ ±10% يغيّر C_Nβ بقوة، بينما أثر الارتداد طفيف جداً كما يظهر في الشكل 3-10.',
        live: (ctx) => {
          const s = computeInitialSizing(ctx);
          return {
            substitution: String.raw`l_{VT} = ${fmt(s.lVTm, 2)}\ \text{m},\qquad C_{N_\beta} \approx ${fmt(s.cnBetaApprox, 4)}\ \text{rad}^{-1}`,
            rows: [
              { label: 'ذراع الذيل الفعلي (Effective Tail Arm)', sym: 'l_{VT}', value: `${fmt(s.lVTm, 2)} m`, accent: 'accent' },
              { label: 'الحجم اللابعدي للذيل (Tail Volume Ratio V_VT)', sym: 'V_{VT}', value: fmt((s.lVTm * ctx.config.v_area_m2) / (ctx.config.span_m * ctx.config.area_m2), 4), accent: 'warn' },
              { label: 'مشتقة الثبات الاتجاهي (Directional Stability)', sym: 'C_{N\\beta}', value: `${fmt(s.cnBetaApprox, 4)} /rad`, accent: 'lift' },
              { label: 'حساسية ±10% في مساحة الذيل (ΔC_Nβ for ±10% S_VT)', sym: '\\Delta C_{N\\beta}', value: `±${fmt(s.cnBetaApprox * 0.1, 4)} /rad`, accent: 'thrust' },
            ],
          };
        },
      },
    },

    /* ---- Lab 3: DOE Directional Stability ---- */
    {
      type: 'lab',
      title: 'المختبر 3: مختبر تصميم التجارب (DOE) لحساسية الثبات الاتجاهي للذيل الرأسي (Directional Stability Lab)',
      intro:
        'أجرِ تجربة تصميم التجارب (DOE) بنفسك: حرّك مساحة الذيل الرأسي (v_area_m2)، وباعه (v_span_m)، وذراع الذيل (h_arm_m)، وزاوية الارتداد (sweep_qc_deg) بنحو ±10%، وراقب التغير في مشتقة الثبات الاتجاهي C_Nβ ووزن الذيل في لوحة النتائج.',
      params: [
        { key: 'v_area_m2', label: 'مساحة الذيل الرأسي (Vertical Tail Area)', symbol: 'S_{VT}', unit: 'm²', min: 0.6, max: 4.0, step: 0.1, decimals: 2 },
        { key: 'v_span_m', label: 'باع / ارتفاع الذيل الرأسي (Vertical Tail Span)', symbol: 'b_{VT}', unit: 'm', min: 0.8, max: 3.2, step: 0.05, decimals: 2 },
        { key: 'h_arm_m', label: 'ذراع الذيل (Tail Arm)', symbol: 'l_0', unit: 'm', min: 2.0, max: 8.0, step: 0.1, decimals: 2 },
        { key: 'sweep_qc_deg', label: 'زاوية الارتداد (Sweep Angle)', symbol: 'Λ', unit: 'deg', min: -5, max: 35, step: 1, decimals: 1 },
      ],
      note: 'كما استنتج القسم 3.3.3، تعديل مساحة الذيل وباعه وذراعه هي الرافعات الثلاث الفعالة للثبات الاتجاهي، بينما تأثير الارتداد ثانوي عند ثبات البقية.',
    },

    /* ======================================================================
       3.4 INTRODUCTION TO DESIGN OPTIMIZATION
       ====================================================================== */
    {
      type: 'heading',
      text: '3.4 مدخل إلى التحسين التصميمي وتحجيم الجناح (Introduction to Design Optimization & Wing Sizing)',
      sub: 'تصنيف طرق التحسين (Zero/First/Second-Order & MDO)، دوال الهدف الموزونة (Eq. 3-33)، البرمجة الخطية (LP)، مضاعفات لاغرانج (Lagrange Multipliers)، ومثال تحجيم الجناح المتكامل.',
    },
    {
      type: 'prose',
      html: `<p>في الرياضيات، يعني <b>التحسين (Optimization)</b> إيجاد القيمة الصغرى أو العظمى لدالة هدف (Objective Function) <code>F(X)</code> داخل فضاء التصميم الخاضع لـ <b>قيود تساوٍ (Equality Constraints, h_j = 0)</b>، و<b>قيود عدم مساواة (Inequality Constraints, g_i ≤ 0)</b>، و<b>قيود جانبية (Side Constraints, X_k^lower ≤ X_k ≤ X_k^upper)</b>. تُصنف مسائل التحسين حسب خصائصها (مستمرة/متقطعة، خطية/لاخطية، محدبة Convex/غير محدبة Nonconvex، حتمية/عشوائية) وحسب رتبة المعلومات المستخدمة (Fidelity):</p>
<ul>
  <li><b>طرق الرتبة الصفرية (Zero-Order: Grid / Pattern / Random Monte Carlo Search):</b> تعتمد فقط على حساب قيمة دالة الهدف دون مشتقات؛ بسيطة وتتعامل مع الدوال غير المتصلة، لكنها مكلفة حسابياً في الأبعاد العالية (مثل البحث الشبكي ومخطط القيود).</li>
  <li><b>طرق الرتبة الأولى والثانية (Gradient &amp; Hessian Methods):</b> تستخدم المشتقة الأولى (مصفوفة جاكوبي Jacobian / المؤثر <code>∇F</code>، والتحديث التكراري <code>X^i = X^{i-1} + α S^i</code> — Eq. 3-34) أو المشتقة الثانية (مصفوفة هيسيان Hessian <code>H</code> لتأكيد الحد الأدنى/الأقصى المحلي عندما تكون القيم الذاتية موجبة/سالبة). تكمن قوتها في المسائل متعددة الأبعاد (Hyperdimensions) الملساء.</li>
  <li><b>التحسين متعدد التخصصات (Multidisciplinary Optimization, MDO):</b> يوازن بين دوال هدف متنافسة عبر تخصصات الديناميكا الهوائية والهياكل والتمويل، لينتج مجموعة حلول مثلى تُعرف بـ <b>جبهة باريتو (Pareto Front)</b> باستخدام الخوارزميات الجينية (Genetic Algorithms, GA) وغيرها.</li>
  <li><b>المثال الإنشائي 3-3 (Optimization of Cantilevered Beam):</b> أنبوب ألومنيوم 6061-T6 بطول 4.34 m وقطر ثابت 60 mm وسماكة 7 mm يزن <code>13.72 kg</code>؛ وعند تحسين توزيع القطر لإبقاء إجهاد الانحناء ثابتاً (<code>σ ≤ 2.344×10⁸ Pa</code>) ينخفض الوزن إلى <code>9.360 kg</code> (<b>68%</b> فقط من الوزن الأصلي)، لكن مقابل صعوبة تصنيع أعلى!</li>
</ul>`,
    },
    {
      type: 'prose',
      html: `<h3>3.4.2–3.4.4 دوال الهدف المركبة، البرمجة الخطية، ومضاعفات لاغرانج (Objective Functions, LP &amp; Lagrange Multipliers)</h3>
<p>عند وجود خصائص متباينة نريد تعظيم الجيد منها <code>P_i</code> وتصغير السيئ <code>Q_j</code>، نكوّن دالة هدف من مجموع جداءات نسبية موزونة <code>w_i, v_j</code> (Eq. 3-33)، كما في <b>المثال 3-4</b> لاختيار محرك من 5 نماذج وفق القدرة والوزن والسعر وSFC (حيث تفوّق المحرك 5 في النسبة المجمعة والمحرك 2 في المجموع الموزون). أما <b>البرمجة الخطية (Linear Programming, LP)</b> فتقتصر على دالة هدف وقيود خطية تشكّل متعدد سطوح محدب (Convex Polyhedron) يقع حله الأمثل دوماً عند أحد الرؤوس (Vertices) كما في <b>المثال 3-5</b> (تعظيم إيراد تصنيع طائرتي Model A وModel B عند الرأس <code>(28.5, 53.4)</code> بإيراد <code>$50,364,407</code>، أي أعلى بنحو $5M من أقرب رأس).</p>
<p>وللأسطح اللاخطية المقيدة الملساء، نستخدم <b>مضاعفات لاغرانج (Lagrange Multipliers, Eqs. 3-35 to 3-39)</b>: فالحل الأمثل المقيد يتحقق عند النقطة التي يتوازى فيها تدرّج دالة الهدف مع تدرّج القيد <code>∇F(x,y) = λ∇B(x,y)</code>، أي بجعل تدرّج دالة لاغرانج <code>∇L(x,y,λ) = 0</code> (كما في <b>المثال 3-7</b> حيث <code>z_max = 3.95</code> عند <code>x = y = 0.5, λ = −0.1</code>). وعند تعدد قيود عدم المساواة <code>g_j ≤ 0</code> والمساواة <code>h_k = 0</code>، تحكم الحل شروط <b>كاروش-كوهن-تاكر (Karush-Kuhn-Tucker, KKT Conditions)</b> الثلاثة: تحقق الجدوى، وشرط الإشارة والتكامل <code>λ_j g_j(X*) = 0 (λ_j ≥ 0)</code>، وتلاشي تدرّج لاغرانجيان الموسّع (Eq. 3-39).</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-obj-lagrange',
        title: 'دالة الهدف الموزونة ومضاعفات لاغرانج وشروط KKT (Weighted Objective & Extended Lagrangian — Eqs. 3-33, 3-36, 3-39)',
        tex: String.raw`F(\mathbf{X}) = \sum_{k=1}^{K}\left(\frac{\prod_{i=1}^{N_k} P_i^{w_i}(\mathbf{X})}{\prod_{j=1}^{N_k} Q_j^{v_j}(\mathbf{X})}\right)_k, \qquad \mathbf{L}(\mathbf{X}, \boldsymbol{\lambda}) = F(\mathbf{X}) + \sum_{j=1}^{m}\lambda_j g_j(\mathbf{X}) + \sum_{k=1}^{n}\lambda_{m+k} h_k(\mathbf{X})`,
        vars: [
          { sym: 'P_i^{w_i}, Q_j^{v_j}', name: 'الخصائص المرغوب تعظيمها (مثل L/D أو المدى) وتصغيرها (مثل الوزن أو الكبح)', unit: '—' },
          { sym: '\\lambda_j \\ge 0', name: 'مضاعفات لاغرانج لقيود عدم المساواة g_j(X) ≤ 0 (Lagrange Multipliers)', unit: '—' },
          { sym: 'h_k(\\mathbf{X}) = 0', name: 'قيود المساواة (Equality Constraints مثل W_0 وW_p)', unit: '—' },
        ],
        note: 'هنا نربط دالة هدف مركبة حية بالطائرة: تعظيم (L/D × المدى) / (الكتلة الكلية × الاستهلاك النوعي للوقود) لمراقبة كيف يكشف هذا المؤشر أثر أي تعديل هندسي في المختبر.',
        live: (ctx) => {
          const s = computeInitialSizing(ctx);
          const merit = (s.ld * ctx.output.range_km) / (ctx.output.weights.m_tot_kg * Math.max(s.sfcHp, 0.1));
          return {
            substitution: String.raw`F(\mathbf{X}) = \frac{(${fmt(s.ld, 2)})(${fmt(ctx.output.range_km, 0)})}{(${fmt(ctx.output.weights.m_tot_kg, 0)})(${fmt(s.sfcHp, 3)})} = ${fmt(merit, 2)}`,
            rows: [
              { label: 'الخاصية المرغوبة P_1: نسبة L/D', sym: 'L/D', value: fmt(s.ld, 2), accent: 'lift' },
              { label: 'الخاصية المرغوبة P_2: المدى (Range)', sym: 'R', value: `${fmt(ctx.output.range_km, 0)} km`, accent: 'thrust' },
              { label: 'الخاصية المُخفَّضة Q_1: الوزن الكلي (Gross Mass)', sym: 'M_{tot}', value: `${fmt(ctx.output.weights.m_tot_kg, 0)} kg`, accent: 'weight' },
              { label: 'دالة الهدف المجمّعة (Composite Objective F)', sym: 'F(\\mathbf{X})', value: fmt(merit, 2), accent: 'accent' },
            ],
          };
        },
      },
    },

    /* ---- 3.4.5 Wing Sizing Optimization ---- */
    {
      type: 'prose',
      html: `<h3>3.4.5 مثال تحجيم وتحسين الجناح المتكامل (Wing Sizing Optimization by Example)</h3>
<p>يجمع القسم 3.4.5 مفاهيم الفصل في خوارزمية برمجية حقيقية من الرتبة الصفرية (3 حلقات متداخلة لمتغيرات القرار <code>X = {S, AR, λ}^T</code>) لتعظيم المدى لطائرة ذات وزن إجمالي مستهدف <code>W_0 = 2500 lbf</code>، وحمولة <code>W_p = 650 lbf</code>، ومحرك <code>180 BHP</code> (منافسة لـ <i>Cessna 177 Cardinal</i>)، عبر <b>8 خطوات</b>: حساب الهندسة (Eqs. 9-28, 9-32, 9-10)، ثم حجم خزانات الوقود داخل الجناح بين 25%–65% من الوتر و15%–55% من نصف الباع (Eqs. 3-40 to 3-41)، ووزن الجناح (<code>W_W ≤ 0.1 W_0</code>)، وأقصى وقود مسموح وزناً (Eq. 3-42) وحجماً بكثافة <code>715 kg/m³</code> لوقود Avgas (Eqs. 3-43, 3-44)، والتحليل الأيروديناميكي لكبح الجناح (Eqs. 3-45, 3-46, 16-41, 16-122) والكبح المستحث عبر نظرية خط الرفع، وحساب مدى بريجيه (Eq. 21-38)، وأخيراً ضرب المدى في <b>دالة عقوبة الانهيار (Stall Penalty Function, φ = (sin(πλ/2))^(1/n)</b> في Eq. 3-47 لمعاقبة التضييق المنخفض الخطير عند الانهيار).</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-wing-opt-tank-drag',
        title: 'خزانات وقود الجناح وكبح الجناح وعقوبة التضييق في التحسين (Wing Fuel Tank, Drag & Stall Penalty — Eqs. 3-41 to 3-47)',
        tex: String.raw`\begin{aligned}
\forall_{t,\text{avail}} &= 0.17\left(\frac{t}{c}\right)\left(c_{ib}^2 + c_{ob}^2\right)(f_2 - f_1)\,b, \qquad W_f = 0.95\,W_0 - W_{emw} - W_W - W_p \\
C_{D,\text{wng}} &= \frac{S_{\text{wet,WNG}}}{S}\,C_f\,FF\cdot IF, \qquad R_{\text{pen}} = R_{\text{Breguet}} \times \phi, \quad \phi = \sqrt[n]{\sin\!\left(\frac{\pi}{2}\lambda\right)}
\end{aligned}`,
        vars: [
          { sym: 'c_{ib}, c_{ob}', name: 'وترا الجناح عند محطتي الخزان 15% و55% من نصف الباع (Eq. 3-40)', unit: 'm' },
          { sym: '\\forall_{t,\\text{avail}}', name: 'حجم خزانات الوقود المتاح بين 25% و65% من الوتر (كفاءة سماكة 85%)', unit: 'm³' },
          { sym: 'C_f, FF', name: 'معامل الاحتكاك الجلدي المضطرب (Eq. 16-41) ومعامل الشكل للجنيح (Eq. 16-122)', unit: '—' },
          { sym: '\\phi (n=3)', name: 'دالة عقوبة الانهيار: 1.0 عند λ=1 وتهبط مع تصغير التضييق (Eq. 3-47)', unit: '—' },
        ],
        note: 'يتحقق الحلّال الحقيقي هنا في اللحظة نفسها من قيدي الحجم والوزن لوقود طائرة المختبر، ومن كبح الاحتكاك الجلدي للجناح وعقوبة جودة الانهيار.',
        live: (ctx) => {
          const s = computeInitialSizing(ctx);
          const volumeOK = s.fuelCapKg >= ctx.config.fuel_mass_kg;
          return {
            substitution: String.raw`\forall_{t,\text{avail}} = ${fmt(s.vTankAvailM3 * 1000, 1)}\ \text{L}\ (${fmt(s.fuelCapKg, 0)}\ \text{kg Avgas}),\quad \phi(\lambda=${fmt(ctx.config.taper_ratio, 2)}) = ${fmt(s.phiStallPenalty, 4)}`,
            rows: [
              { label: 'سعة خزانات الجناح للوقود (Wing Tank Capacity)', sym: 'm_{tank}', value: `${fmt(s.fuelCapKg, 1)} kg (${volumeOK ? 'يكفي ✓' : 'أضيق من الوقود!'})`, accent: volumeOK ? 'lift' : 'danger' },
              { label: 'رقم رينولدز على الجناح (Wing Reynolds No.)', sym: 'Re', value: fmtInt(s.reWing), accent: 'accent' },
              { label: 'كبح الاحتكاك والشكل للجناح (Wing Drag Eq. 3-46)', sym: 'C_{D,wng}', value: fmt(s.cdWing, 5), accent: 'drag' },
              { label: 'معامل شكل الجناح (Form Factor Eq. 16-122)', sym: 'FF', value: fmt(s.ffWing, 3), accent: 'warn' },
              { label: 'دالة عقوبة الانهيار للتضييق (Stall Penalty n=3)', sym: '\\phi', value: fmt(s.phiStallPenalty, 4), accent: 'weight' },
              { label: 'المدى المُعاقَب في التحسين (Penalized Objective R·φ)', sym: 'F(X)', value: `${fmt(s.penalizedRangeKm, 0)} km`, accent: 'thrust' },
            ],
          };
        },
      },
    },

    /* ---- Lab 4: Wing Sizing Optimization ---- */
    {
      type: 'lab',
      title: 'المختبر 4: مختبر تحسين تحجيم الجناح (Wing Sizing Optimization: S, λ, t/c, Fuel & φ)',
      intro:
        'حرّك نسبة التضييق (λ) والسماكة النسبية (t/c) وكتلة الوقود وزاوية الهجوم (α). راقب المقايضة الكلاسيكية بين سعة خزانات الجناح (تزيد بـ t/c)، وكبح الشكل (يزداد بـ t/c⁴)، وتوزيع الرفع، ودالة عقوبة جودة الانهيار φ.',
      params: [
        { key: 'taper_ratio', label: 'نسبة التضييق (Taper Ratio)', symbol: 'λ', unit: '—', min: 0.25, max: 1.0, step: 0.02, decimals: 2 },
        { key: 'thickness_ratio', label: 'السماكة النسبية (Thickness Ratio)', symbol: 't/c', unit: '—', min: 0.08, max: 0.2, step: 0.005, decimals: 3 },
        { key: 'fuel_mass_kg', label: 'كتلة الوقود المحمولة (Mission Fuel Mass)', symbol: 'm_f', unit: 'kg', min: 40, max: 350, step: 5, decimals: 1 },
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: 'α', unit: 'deg', min: 0, max: 10, step: 0.2, decimals: 1 },
      ],
      note: 'خفض λ عن 0.4 يرفع تركيز الرفع قرب الطرف ويعاقبه النموذج عبر φ، بينما زيادة t/c توسع خزانات الوقود ولكنها ترفع معامل الشكل FF والكبح الطفيلي.',
    },
    {
      type: 'results',
      title: 'نتائج التحجيم الأمثل للجناح وتوزيع الرفع (Wing Sizing Optimization Results)',
      metrics: [
        { label: 'حجم خزانات الجناح (Wing Tank Volume)', symbol: 'V_{tank}', unit: 'L', digits: 1, accent: 'accent', value: (c) => computeInitialSizing(c).vTankAvailM3 * 1000 },
        { label: 'سعة الوقود في الجناح (Tank Avgas Mass)', symbol: 'm_{tank}', unit: 'kg', digits: 1, accent: 'lift', value: (c) => computeInitialSizing(c).fuelCapKg },
        { label: 'نسبة وزن الجناح للإجمالي (Wing Weight Ratio)', symbol: 'W_W/W_0', unit: '%', digits: 1, accent: 'weight', value: (c) => (c.output.weights.m_wing_kg / Math.max(c.output.weights.m_tot_kg, 1)) * 100 },
        { label: 'كبح الجناح التقديري (Wing C_Dwng)', symbol: 'C_{Dwng}', digits: 5, accent: 'drag', value: (c) => computeInitialSizing(c).cdWing },
        { label: 'دالة عقوبة الانهيار (Stall Penalty)', symbol: '\\phi', digits: 4, accent: 'warn', value: (c) => computeInitialSizing(c).phiStallPenalty },
        { label: 'دالة الهدف: المدى المُعاقَب (Objective R·φ)', symbol: 'R\\cdot\\phi', unit: 'km', digits: 0, accent: 'thrust', value: (c) => computeInitialSizing(c).penalizedRangeKm },
      ],
    },
    {
      type: 'chart',
      chart: 'wingPlanform',
      title: 'المسقط العلوي للجناح ومخطط توزيع الوتر للخزانات (Wing Planform & Tank Stations)',
      caption: 'شاهد تغيّر c_r وc_t ونسبة التضييق λ التي تتحكم في حجم خزان الوقود (15%–55% من نصف الباع) وجودة الانهيار.',
    },
    {
      type: 'chart',
      chart: 'liftDistribution',
      title: 'توزيع الرفع على طول الباع من حلّال الشبيكة الدوامية (VLM Spanwise Lift Distribution)',
      caption: 'كما حذر القسم 3.4.5، معامل التضييق الصغير جداً (λ) يغير توزيع C_l المحلي قرب الأطراف، وهو ما لا يرصده تقريب k·C_L² البسيط.',
    },

    /* ---- Table 3-5 & Dialogue ---- */
    {
      type: 'table',
      caption: 'جدول 3-5: مقارنة مخرجات مثال تحسين الجناح (Section 3.4.5) بالطائرة المرجعية Cessna 177 Cardinal',
      headers: ['المعامل الهندسي / الأدائي (Parameter)', 'الرمز (Symbol)', 'الطائرة المحسّنة (Optimized Example)', 'سيسنا 177 كاردينال (Cessna 177 Cardinal)'],
      rows: [
        ['مساحة الجناح (Wing Area)', 'S', '175 ft² (16.26 m²)', '174 ft² (16.17 m²)'],
        ['نسبة الاستطالة (Wing Aspect Ratio)', 'AR', '6.00', '7.24'],
        ['نسبة التضييق (Taper Ratio)', 'λ', '0.60', '0.70'],
        ['سرعة وارتفاع الرحلة (Cruise Speed & Alt)', 'V_C, H_C', '130 KTAS @ 10,000 ft', '130 KTAS @ 10,000 ft'],
        ['المدى وزمن البقاء (Range & Endurance)', 'R, E', '674 nm / 5.19 h', '535 nm / 4.20 h'],
        ['قدرة ووقود الرحلة (Cruise Power & Fuel)', 'P_C, Q_f', '114 BHP (64%) / 46.3 US gal', '135 BHP (75%) / 42 US gal'],
        ['اقتصاد الوقود (Miles per Gallon)', 'mpg', '14.56 mpg', '12.74 mpg'],
      ],
    },
    {
      type: 'dialogue',
      scene: 'مكتب التحجيم والتحسين — مقارنة مخرجات مخطط القيود بخوارزمية الجناح',
      lines: [
        {
          who: 'م/ هاني رمزي',
          role: 'مهندس مبتدئ (Junior Engineer)',
          text: 'في التحسين غير المقيد لخفض الكبح المستحث، يريد الحل دفع الاستطالة AR إلى ما لا نهاية (AR → ∞)! لماذا نوقفه عند حدود مثل AR = 6 أو 7؟',
          tone: 'junior',
        },
        {
          who: 'م/ نيللي كريم',
          role: 'مهندسة الديناميكا الهوائية (Aerodynamics Engineer)',
          text: 'لأن الجناح ذو الاستطالة اللانهائية يزن نظرياً ما لا نهاية (قيد W_W ≤ 0.1 W_0)، وتتقلص سماكة أوتاره حتى يعجز عن استيعاب الوقود اللازم للمدى (قيد g_2)! التحسين الحقيقي مقيد دائماً بالواقع الإنشائي والحجمي.',
          tone: 'aero',
        },
        {
          who: 'م/ حسن حسني',
          role: 'رئيس المهندسين (Chief Engineer)',
          text: 'تماماً. ومخطط القيود (Constraint Diagram) يضع لنا نقطة البداية داخل المنطقة الممكنة (Feasible Region)، ثم يأتي دور تطبيع جاج-فيرار (Gagg-Ferrar) ودراسات DOE وتحسين الجناح لصقل التوليفة النهائية دون التضحية بسلوك الانهيار.',
          tone: 'chief',
        },
      ],
    },

    /* ---- Steps, Exercises & Quizzes ---- */
    {
      type: 'steps',
      title: 'خريطة الطريق العملية للتحجيم الأولي للطائرة (Initial Sizing Execution Roadmap)',
      items: [
        '<b>صياغة المتطلبات كقيود رياضية:</b> حوّل كل متطلب مهمة (مسافة إقلاع <code>S_G</code>، معدل صعود <code>V_V</code>، انعطاف مستوي <code>n</code>، سرعة رحلة <code>V_C</code>، سقف خدمة، مسافة هبوط <code>S_LDG</code>) إلى معادلات <code>T/W = f(W/S)</code> مع ضبط الضغط الديناميكي الصحيح لكل شرط.',
        '<b>رسم مخطط القيود وتحديد المنطقة الممكنة:</b> استبعد المنطقة غير الممكنة، وأضف قيد الهبوط الرأسي وخطوط سرعة الانهيار <code>C_Lmax = (W/S)/q_stall</code> على المحور الثانوي لاختيار النقطة المثلى المقيدة.',
        '<b>تطبيع القدرة للمحرك المكبسي (Gagg-Ferrar):</b> حوّل <code>T/W</code> إلى دفع ثم إلى قدرة عند الارتفاع باستخدام كفاءة المروحة <code>η_p</code> المناسبة (Table 3-3)، ثم طبّعها إلى مستوى سطح البحر بالمعادلة (3-17).',
        '<b>إجراء دراسات المفاضلة وDOE:</b> استخدم التحليل البارامتري بتسع نقاط (±10%) ومخطط السجاد واختبار DOE (مثل حساسية <code>C_Nβ</code>) لعزل المتغيرات الحرجة وتقليص تكاليف الاختبار.',
        '<b>تنفيذ التحسين الرياضي المقيد (Constrained Optimization):</b> صغ دالة الهدف والقيود (<code>g_i ≤ 0, h_k = 0</code>)، وطبق حلول البرمجة الخطية للإنتاج أو مضاعفات لاغرانج/البحث الشبكي لتحجيم <code>(S, AR, λ)</code> مع فحص خزان الوقود وعقوبة الانهيار.',
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'تمارين نهاية الفصل والمراجع العلمية (End-of-Chapter Exercises 1–4 & References [1–17])',
      html: `<p>يختتم الفصل بأربعة تمارين شاملة لتطبيق جميع الأدوات:</p>
<ul>
  <li><b>التمرين (1) — تصميم طائرة LSA وفق ASTM F2245:</b> وزن إجمالي <code>1320 lbf</code>، انعطاف <code>1.5g</code> عند <code>100 KCAS</code>، صعود <code>1000 fpm</code> عند <code>70 KCAS</code>، تدحرج إقلاع <code>≤ 500 ft</code> (انفصال <code>55 KCAS</code>)، سرعة رحلة <code>110 KTAS @ 8000 ft</code>، وسقف خدمة <code>14,000 ft</code>، مع <code>C_Dmin = 0.035</code> و<code>AR = 7</code> (مجال <code>10 ≤ W/S ≤ 40 psf</code>).</li>
  <li><b>التمرين (2) — طائرة مكبسية ثنائية المحرك (5000 lbf):</b> انعطاف <code>1.5g</code> وسرعة رحلة <code>180 KTAS @ 12,000 ft</code>، صعود <code>1800 fpm @ 100 KCAS</code>، إقلاع <code>≤ 1200 ft</code> (<code>75 KCAS</code>)، وسقف خدمة <code>25,000 ft</code>.</li>
  <li><b>التمرين (3) — مخطط سجاد لنفاثة رجال أعمال صغيرة ثنائية المحرك:</b> <code>V_S = 90 KCAS</code>، <code>V_C = 475 KTAS @ 41,000 ft</code>، <code>W = 8000 lbf</code>، <code>C_Dmin = 0.020</code>، <code>Λ_LE = 20°</code>، <code>AR = 8</code>، <code>λ = 0.5</code>، ودفع سطح البحر <code>T_0 = 2000 lbf</code>.</li>
  <li><b>التمرين (4) — صياغة دالة هدف لاختيار أفضل حزمة إلكترونيات طيران (Avionics Suite):</b> المفاضلة بين 4 حزم اعتماداً على الوزن <code>W</code> والسعر <code>C</code> والجهد <code>U</code> (تصغير) مقابل تصنيف <code>IFR</code> وعدد المزايا البرمجية <code>F</code> وعرض الشاشة <code>S</code> ودقتها <code>w·h</code> (تعظيم) وفق الصيغة الموزونة (Eq. 3-33).</li>
</ul>
<p><b>المراجع الرئيسية [1–17]:</b> أبحاث التحجيم الهجين والكهربائي وeVTOL (Finger [1], Riboldi [2], Tyan [3])؛ دليل C-162 وC-177B [4, 17]؛ دراسات مخططات السجاد (Oberhauser [5], Powers [6], O'Hara [7])؛ البحث العشوائي وتحسين الهندسة (Bergstra &amp; Bengio [8], Sóbester &amp; Forrester [9])؛ ومراجع التحسين العددي الكلاسيكية (Vanderplaats [11], Reklaitis [12], Rardin [13], Kochenderfer &amp; Wheeler [14]).</p>`,
    },

    /* ---- 4 Quizzes ---- */
    {
      type: 'quiz',
      question: 'لماذا ينتقل موضع تحميل الجناح الأمثل (Optimum W/S) في مخطط القيود عند تحويل محور الرأس من نسبة الدفع إلى الوزن (T/W) إلى القدرة الفرملية المطبعة عند سطح البحر (P_BHP) للمحرك المكبسي؟',
      options: [
        'لأن وزن الطائرة يتغير عند رسم المحور الرأسي بالحصان.',
        'لأن التحويل يدخل فيه كل من السرعة الحقيقية V_∞ (التي تتغير مع W/S في قيود مثل V_Y)، وكفاءة المروحة η_p، ومعامل تدهور القدرة مع الارتفاع في نموذج جاج-فيرار (1.132σ − 0.132).',
        'لأن قانون نيوتن الثاني لا ينطبق على الطائرات ذات المراوح.',
        'لأن قيد الهبوط يتحرك أفقياً مع تغيير المحرك.',
      ],
      answer: 1,
      explain: 'ضرب T/W في V_∞/η_p وتطبيق تطبيع جاج-فيرار (Eqs. 3-16 & 3-17) يغيران ميل منحنيات الصعود والرحلة والإقلاع بالنسبة لـ W/S بشكل غير منتظم، فيزاح موضع التقاطع الأمثل.',
    },
    {
      type: 'quiz',
      question: 'في انعطاف مستوٍ ثابت السرعة عند ضغط ديناميكي q ومعامل حمل n، ما تحميل الجناح الأمثل (W/S)_opt الذي يقلل نسبة الدفع المطلوب إلى الوزن (T/W) وفق المعادلة (3-8)؟',
      options: [
        '(q / n) · √(C_Dmin / k)',
        '(n / q) · √(k / C_Dmin)',
        'q · n · C_Dmin',
        '√(4 · k · C_Dmin)',
      ],
      answer: 0,
      explain: 'معادلة الانعطاف المستوي (3-7) هي كثير حدود لوران y = A/x + Bx، ومشتقتها تنعدم عند x_opt = √(A/B) = (q/n)·√(C_Dmin / k)، حيث يساوي الجذر معامل الرفع لأقصى نسبة انزلاق.',
    },
    {
      type: 'quiz',
      question: 'في دراسة تصميم التجارب (DOE) للذيل الرأسي في القسم 3.3.3، أي المتغيرات الأربعة تبين أن تأثيره على الثبات الاتجاهي C_Nβ مهمل عند تغييره بنسبة ±10%؟',
      options: [
        'طول ذراع الذيل الأساسي l_0.',
        'باع الذيل الرأسي b_VT.',
        'مساحة الذيل الرأسي S_VT.',
        'زاوية ارتداد الحافة الأمامية للذيل Λ_VT.',
      ],
      answer: 3,
      explain: 'أظهرت رسوم الشكل 3-10 أن l_0 وb_VT وS_VT تملك تأثيراً قوياً ومتساوياً تقريباً على C_Nβ، بينما تغير Λ_VT بمقدار ±10% ذو أثر مهمل، مما يسمح بحذفها من اختبارات نفق الرياح.',
    },
    {
      type: 'quiz',
      question: 'لماذا تضاف دالة عقوبة التضييق φ = (sin(πλ/2))^(1/n) في المعادلة (3-47) عند تحسين تحجيم الجناح لتعظيم المدى؟',
      options: [
        'لزيادة سعة خزانات الوقود تلقائياً في الأطراف.',
        'لتغريم التضييق المنخفض (Low Taper Ratio λ) الذي قد يعطي مدى حسابياً أكبر أو وزناً أخف ولكنه يسبب سلوك انهيار طرفي خطيراً (Poor Stall Characteristics).',
        'لإلغاء الحاجة إلى حساب معامل الاحتكاك الجلدي C_f.',
        'لجعل الجناح دائماً بزاوية ارتداد سالبة.',
      ],
      answer: 1,
      explain: 'التضييق الصغير جداً (λ ≪ 1) يزيد معامل الرفع المحلي عند طرف الجناح ويفاقم خطر انهيار الطرف (Tip Stall) قبل الجذر؛ لذا تغرم الدالة φ قيم λ الصغيرة وتبلغ قيمتها المثلى 1.0 عند λ = 1.',
    },

    /* ---- Summary ---- */
    {
      type: 'summary',
      points: [
        'يبدأ التحجيم الأولي بمخطط القيود (Constraint Diagram: T/W مقابل W/S) لدمج متطلبات الإقلاع والصعود والانعطاف والرحلة وسقف الخدمة ومسافة الهبوط وحد سرعة الانهيار في منطقة تصميم ممكنة واحدة.',
        'تتطلب المحركات المكبسية تحويل T/W إلى قدرة عبر كفاءة المروحة η_p ثم تطبيعها لمستوى سطح البحر بنموذج جاج-فيرار (Eq. 3-17)، مما قد يزيح نقطة التحميل المثلى للجناح.',
        'تمنحنا دراسات المفاضلة — مثل التحليل البارامتري بتسع نقاط (±10%)، ومخططات السجاد (Carpet Plots)، وتصميم التجارب (DOE) — فهماً كمياً سريعاً لأكثر المتغيرات حساسية وتقليصاً لتكلفة الاختبارات.',
        'يوفر التحسين الرياضي أدوات دقيقة من البرمجة الخطية (الحل عند رؤوس متعدد السطوح) إلى مضاعفات لاغرانج وشروط KKT (توازي تدرّج الهدف مع تدرجات القيود النشطة).',
        'تجمع خوارزمية تحجيم الجناح (Section 3.4.5) بين الأيروديناميك (كبح الجناح وخط الرفع)، والوزن الإنشائي، وحجم خزانات الوقود، وعقوبة الانهيار لاشتقاق توليفة (S, AR, λ) متوازنة وقابلة للتحقيق.',
      ],
    },
  ],
};
