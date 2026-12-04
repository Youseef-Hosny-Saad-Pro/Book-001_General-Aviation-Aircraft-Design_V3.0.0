import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';
import { CAST } from '../../src/content/cast.ts';

/** Standard sea-level density (kg/m^3) & gravitational acceleration (m/s^2) */
const RHO_SL = 1.225;
const G0 = 9.80665;
const MS_TO_KT = 1.943844;
const M_TO_FT = 3.28084;

/** Ground-effect induced drag factor Phi_D (Gudmundsson Ch. 9 Eq. 9-67 / Ch. 18 Sec. 18.2.4) */
function groundEffectPhiD(hwOverB: number): number {
  const x = 16 * hwOverB;
  return (x * x) / (1 + x * x);
}

/** Take-off reference speeds & ground-run physics derived from live SolverOutput */
function computeTakeOffSnapshot(
  ctx: Parameters<NonNullable<Extract<ChapterDefinition['blocks'][number], { type: 'equation' }>['block']['live']>>[0],
  mu = 0.04,
  gammaSlopeDeg = 0,
  hwOverB = 0.12,
) {
  const { config, output, derived } = ctx;
  const rho = Math.max(output.atmosphere.rho, 0.15);
  const sigma = rho / RHO_SL;
  const W = Math.max(output.weights.weight_n, 100);
  const S = Math.max(config.area_m2, 1);
  const b = Math.max(config.span_m, 1);
  const ar = Math.max(output.wing.ar, 1);

  // Clean/T-O stall speed V_S1 using 3D C_Lmax estimate
  const clMax3d = Math.max(derived.clMax3d, 0.8);
  const vS1 = Math.sqrt((2 * W) / (rho * S * clMax3d));
  const vR = 1.1 * vS1; // Conservative rotation speed (~1.1 V_S1 for FAR 23)
  const vLOF = 1.1 * vS1; // Lift-off speed (Eq. 18-18)
  const vAvg = vR / Math.SQRT2; // Effective average ground-run speed (Eq. 18-20)
  const vTR = 1.15 * vS1; // Transition speed (Sec. 18.3.3)
  const v2 = 1.2 * vS1; // Climb safety speed (Table 18-3)

  // Ground-effect aerodynamics at typical ground-roll attitude (alpha_TO ~ 2 deg, +flaps delta CL ~ 0.35)
  const phiD = groundEffectPhiD(hwOverB);
  const phiL = 1 + 0.08 * (1 - phiD); // Slight lift boost near ground
  const clTO = Math.min(clMax3d * 0.68 * phiL, clMax3d * 0.9);
  const eOswald = 0.78;
  const kInd = 1 / (Math.PI * ar * eOswald);
  const cdMin = Math.max(output.cd0, 0.018);
  const cdIndGE = kInd * clTO * clTO * phiD;
  const cdTO = cdMin + cdIndGE;

  // Forces at V_avg = V_R / sqrt(2)
  const qAvg = 0.5 * rho * vAvg * vAvg;
  const lAvg = qAvg * S * clTO;
  const dAvg = qAvg * S * cdTO;

  // Dynamic prop efficiency during ground roll (lower than cruise, typically ~0.50-0.60, scaled from config.prop_efficiency)
  const etaGround = Math.min(Math.max(config.prop_efficiency * 0.72, 0.35), 0.65);
  const pAvailGround = output.p_shaft_w * etaGround;
  // Blend static thrust cap for low speed (F_static ~ 1.45 * P_shaft^(2/3) * ... or cap T_avg cleanly)
  const tStaticMax = (output.p_shaft_w / 1000) * 18.5; // ~18.5 N/kW static prop thrust heuristic
  const tAvgRaw = vAvg > 1 ? pAvailGround / vAvg : tStaticMax;
  const tAvg = Math.min(tAvgRaw, tStaticMax);

  const gammaRad = (gammaSlopeDeg * Math.PI) / 180;
  const netForce =
    tAvg - dAvg - mu * Math.max(W * Math.cos(gammaRad) - lAvg, 0) - W * Math.sin(gammaRad);
  const aAvg = (G0 / W) * netForce;

  // Ground run distance S_G (Eq. 18-22)
  const sG = aAvg > 0.15 ? (vR * vR) / (2 * aAvg) : 9999;
  // Rotation distance S_ROT: 1s small GA vs 3s large aircraft (Eqs. 18-25 & 18-26)
  const isLarge = W > 55000;
  const sROT = (isLarge ? 3.0 : 1.0) * vLOF;
  const tRoll = aAvg > 0.15 ? Math.sqrt((2 * (sG + sROT)) / aAvg) : 999;

  // Climb & Transition over obstacle (Eqs. 18-27 to 18-32)
  const qTR = 0.5 * rho * vTR * vTR;
  const clTR = W / Math.max(qTR * S, 1);
  const cdTR = cdMin + kInd * clTR * clTR;
  const ldTR = clTR / Math.max(cdTR, 0.01);
  const tClimb = Math.min(output.p_avail_w / Math.max(vTR, 5), tStaticMax);
  const sinGammaClimb = Math.min(Math.max(tClimb / W - 1 / Math.max(ldTR, 1), 0.015), 0.6);
  const gammaClimbRad = Math.asin(sinGammaClimb);
  // n_TR = 1.1903 -> R = V_TR^2 / (g * (n - 1)) = 1.15^2 * V_S1^2 / (g * 0.1903)
  const R = (vTR * vTR) / (G0 * 0.1903);
  const sTR = R * sinGammaClimb;
  const hTR = R * (1 - Math.cos(gammaClimbRad));
  const hObst = 15.24; // 50 ft FAR 23 / military
  const sC =
    hTR < hObst
      ? (hObst - hTR) / Math.max(Math.tan(gammaClimbRad), 0.015)
      : 0;
  const sObst =
    hTR < hObst
      ? sTR + sC
      : Math.sqrt(Math.max(R * R - (R - hObst) * (R - hObst), 0));
  const sTOT = sG + sROT + sObst;

  return {
    rho,
    sigma,
    W,
    S,
    b,
    ar,
    clMax3d,
    vS1,
    vR,
    vLOF,
    vAvg,
    vTR,
    v2,
    phiD,
    phiL,
    clTO,
    cdMin,
    cdIndGE,
    cdTO,
    lAvg,
    dAvg,
    tAvg,
    etaGround,
    netForce,
    aAvg,
    sG,
    sROT,
    tRoll,
    ldTR,
    gammaClimbRad,
    R,
    sTR,
    hTR,
    sC,
    sObst,
    sTOT,
  };
}

export const chapter: ChapterDefinition = {
  id: 'chapter-18',
  number: 18,
  part: 'الجزء الخامس · تطبيقات التصميم (Design Applications)',
  partLabel: 'الجزء الخامس · تطبيقات التصميم (Design Applications)',
  kicker: 'الفصل الثامن عشر · أداء الإقلاع (Performance—Take-Off)',
  title: 'أداء الإقلاع (Performance—Take-Off)',
  subtitle:
    'التحليل الهندسي الشامل لأداء الإقلاع (Take-Off Performance): تقسيم مراحل الإقلاع الأربع (Ground Run, Rotation, Transition, Climb)، السرعات التنظيمية الحرجة (V_1, V_R, V_LOF, V_2)، معادلات الحركة على مدرج أفقي ومائل، تأثير الأرض (Ground Effect)، التكامل العددي المتدرج، طول المدرج المتوازن (Balanced Field Length, BFL)، ودراسات الحساسية للأيام الحارة والمطارات المرتفعة.',
  readingMinutes: 55,
  objectives: [
    'استيعاب مراحل الإقلاع الأربع (Four Take-Off Segments): الدحرجة الأرضية (Ground Run)، التدوير (Rotation)، الانتقال (Transition)، والتسلق الأولي فوق العائق (Climb Over Obstacle)، وفهم متطلبات اللوائح الفيدرالية (14 CFR Part 23 & Part 25).',
    'التمييز بين ديناميكا الإقلاع لعدة الهبوط ثلاثية العجلات (Tricycle Gear) والطائرة ذات العجلة الذيلية (Taildragger)، وضبط سرعات الإقلاع التنظيمية الحرجة مثل V_MC وV_1 وV_R وV_MU وV_LOF وV_2.',
    'تطبيق معادلات حركة الدحرجة الأرضية (Ground Run Equations of Motion) بما يشمل مقاومة الاحتكاك الأرضي (Ground Roll Friction μ)، وميل المدرج (Runway Slope γ)، وانخفاض المقاومة المستحثة بفعل تأثير الأرض (Ground Effect Φ_D, Φ_L).',
    'حساب مسافة الدحرجة الأرضية S_G بثلاث طرائق عملية: متوسط التسارع العام عند V_R/√2، والصيغة المغلقة للمراوح، والتكامل العددي المتدرج زمنياً (Time-Marching Numerical Integration) بدقة تقل عن 3% مقارنة بدليل الطائرة (POH).',
    'تقدير مسافة التدوير S_ROT ونصف قطر الانتقال R ومسافة التسلق فوق العائق (50 ft أو 35 ft)، وحساب طول المدرج المتوازن (Balanced Field Length, S_BFL) للطائرات متعددة المحركات بطريقة تورينبيك، وتحليل حساسية الإقلاع للارتفاع والحرارة (+30°C) والوزن وميل المدرج.',
  ],
  preset: {
    altitude_m: 0.0,
    airspeed_ms: 37.5, // ~73 KTAS (~SR22 lift-off speed)
    alpha_deg: 2.0,
    span_m: 11.67,
    area_m2: 13.46,
    taper_ratio: 0.72,
    sweep_qc_deg: 2.0,
    thickness_ratio: 0.13,
    max_thickness_loc: 0.38,
    cl_max_section: 1.85,
    fuselage_length_m: 7.92,
    fuselage_diameter_m: 1.24,
    h_area_m2: 2.32,
    v_area_m2: 1.45,
    max_power_sl_w: 231167,
    prop_efficiency: 0.65,
    payload_mass_kg: 260.0,
    fuel_mass_kg: 165.0,
    retractable_gear: false,
  },
  scene: {
    overlays: { forceVectors: true, axes: true, liftRibbon: true, cgNp: false, vlmPanels: false },
    focus: 'gear',
    cameraPreset: 'side',
  },
  blocks: [
    {
      type: 'dialogue',
      scene: 'على حافة مدرج مطار مرتفع في محاكاة يوم حار (+30°C)، أمام خرائط المدرج ومجسم Cirrus SR22 عند وضعية الإقلاع — بداية الفصل الثامن عشر',
      lines: [
        {
          who: CAST.junior.name,
          role: CAST.junior.role,
          tone: 'junior',
          text: 'في كراسة المواصفات (Request for Proposals, RFP) غالباً ما يفرض العميل أقصى مسافة إقلاع مسموح بها؛ فهل يكفي أن نُشغل محركاً أكبر لنضمن الإقلاع من أي مدرج؟',
        },
        {
          who: CAST.chief.name,
          role: CAST.chief.role,
          tone: 'chief',
          text: 'انتبه يا هاني! ليس المدرج القصير وحده هو التحدي؛ فالإقلاع في يوم صيفي حار (Hot Day) من مطار مرتفع مثل مطار كيتو في الإكوادور (Quito, 9,228 ft) أو على مدرج صاعد (Uphill Runway Slope) يلتهم كثافة الهواء وقدرة المحرك معاً. هناك تتضاعف مسافة الإقلاع أو تصل إلى 2.7 ضعف قيمتها عند مستوى سطح البحر!',
        },
        {
          who: CAST.aero.name,
          role: CAST.aero.role,
          tone: 'aero',
          text: 'ولهذا نقسم الإقلاع إلى أربع مراحل فيزيائية متتابعة: الدحرجة الأرضية (Ground Run)، والتدوير (Rotation)، والانتقال (Transition)، والتسلق فوق العائق (Climb Over Obstacle). وخلال الدحرجة، تحمينا ظاهرة تأثير الأرض (Ground Effect) بتقليل المقاومة المستحثة (Induced Drag) قبل أن يرتفع الأنف عند سرعة التدوير V_R.',
        },
        {
          who: CAST.cafe.name,
          role: CAST.cafe.role,
          tone: 'cafe',
          text: 'وطلبي الوحيد كشاهد عيان على المدرج: إذا تعطّل أحد المحركين في طائرة ركاب قبل نقطة اللاعودة، يجب أن تضمن لي حسابات طول المدرج المتوازن (Balanced Field Length, BFL) إما الإقلاع الآمن بمحرك واحد أو التوقف التام قبل نهاية الأسفلت!',
        },
      ],
    },

    // =========================================================================
    // 18.1 INTRODUCTION
    // =========================================================================
    {
      type: 'heading',
      text: '18.1 مقدمة في أداء الإقلاع ومراحله (Introduction & Take-Off Segments)',
      sub: 'متطلبات كراسة الشروط (RFP)، اللوائح الفيدرالية، تقسيم الإقلاع إلى أربع مراحل، وتأثير نوع عدة الهبوط (Landing Gear)',
    },
    {
      type: 'prose',
      html: `
        <p>يُعَدّ <strong>الإقلاع (Take-Off, T-O)</strong> أحد أكثر مراحل الطيران حساسية في تصميم الطائرات (Aircraft Design)، إذ غالباً ما تُحدد كراسة طلب العروض (<strong>Request for Proposals, RFP</strong>) مسافة إقلاع قصوى لا يجوز تجاوزها عند أقصى وزن إقلاع (Maximum Take-Off Weight, MTOW). يزداد هذا التحدي حدة عند التشغيل في <strong>الأيام الحارة والمطارات المرتفعة (Hot-Day &amp; High-Elevation Operations)</strong> أو على مدارج ذات <strong>ميل صاعد (Uphill Runway Slope)</strong> أو أسطح رطبة ومغطاة بالجليد أو العشب.</p>
        <p>وعلى سبيل المثال، يقع مطار ماريسكال سوكري الدولي في كيتو بالإكوادور (Quito, Ecuador) على ارتفاع <strong>9,228 ft (2,813 m)</strong>، وهو بيئة تشغيل قاسية تقل فيها كثافة الهواء (Air Density) بنحو ربع قيمتها عند سطح البحر، وتُعَدّ طائرة <strong>Airbus A-340</strong> رباعية المحركات أكبر طائرة نفاثة تجارية منتظمة اعتادت الإقلاع من هذا الارتفاع، كما أن بعض القواعد الجوية المرتفعة في جبال الهيمالايا تتطلب قدرات إقلاع استثنائية.</p>
      `,
    },
    {
      type: 'table',
      caption: 'الجدول 18-1: قائمة المتطلبات التنظيمية الفيدرالية لأداء الإقلاع (14 CFR Part 23 Regulatory Task List)',
      headers: ['البند التنظيمي (14 CFR)', 'الموضوع الهندسي (Subject)', 'الشرط الأساسي المختصر (Core Requirement)'],
      rows: [
        ['§23.2115 (أو §23.51 سابقاً)', 'سرعات الإقلاع (Take-Off Speeds)', 'تحديد سرعة التدوير V_R وسرعة الأمان في التسلق V_2 وسرعة الانفصال V_LOF وفق هوامش الانهيار والتحكم.'],
        ['§23.53', 'مسافة الإقلاع (Take-Off Distance)', 'حساب المسافة الأفقية الكلية من بدء الدحرجة حتى بلوغ ارتفاع عائق 50 ft (طيران عام) أو 35 ft (نقل تجاري Part 25).'],
        ['§23.55', 'مسافة تسارع-توقف (Accelerate-Stop Distance)', 'مجموع مسافة التسارع حتى فشل المحرك الحرج V_EF ومسافة التباطؤ والتوقف التام على المدرج.'],
        ['§23.57', 'مسار الإقلاع (Take-Off Path)', 'تمثيل المسار ثلاثي الأبعاد من ارتفاع 35 ft إلى 1,500 ft مع مراعاة سحب العجلات وانحسار القلابات.'],
        ['§23.59', 'الأوزان والمعدلات والمسافات (Weights & Rates)', 'ربط مسافة الإقلاع بوزن الطائرة والارتفاع الحراري وسرعة الرياح وميل المدرج.'],
        ['§23.61', 'تصحيحات مسار التسلق الصافي (Net Take-Off Flight Path)', 'طرح هامش أمان انحداري تنظيمي (0.8% لمحركين، 0.9% لثلاثة، 1.0% لأربعة محركات) من المسار الفعلي.'],
      ],
    },
    {
      type: 'table',
      caption: 'الجدول 18-2: قائمة مهام تحليل الإقلاع الهندسي (Take-Off Analysis Task List)',
      headers: ['المرحلة / المهمة (Task)', 'الرمز (Symbol)', 'الهدف الحسابي (Engineering Output)'],
      rows: [
        ['الدحرجة الأرضية (Ground Run / Ground Roll)', 'S_G', 'المسافة الأفقية من السكون (V = 0) عند تحرير المكابح حتى بلوغ سرعة التدوير V_R.'],
        ['مسافة التدوير (Rotation Distance)', 'S_ROT', 'المسافة المقطوعة أثناء رفع الأنف لزاوية الهجوم المطلوبة خلال 1 إلى 3 ثوانٍ حتى الانفصال عند V_LOF.'],
        ['مسافة الانتقال (Transition Distance)', 'S_TR', 'المسافة الأفقية أثناء الدوران في قوس دائري بنصف قطر R من مسار أفقي إلى زاوية التسلق الثابت γ_climb.'],
        ['مسافة التسلق فوق العائق (Climb Distance)', 'S_C', 'المسافة الأفقية الإضافية لبلوغ ارتفاع العائق التنظيمي h_obst (50 ft أو 35 ft) إذا لم يتحقق ضمن الانتقال.'],
        ['إجمالي مسافة الإقلاع (Total Take-Off Distance)', 'S_TOT', 'المجموع الكلي: S_TOT = S_G + S_ROT + S_TR + S_C (أو S_G + S_ROT + S_obst).'],
        ['طول المدرج المتوازن (Balanced Field Length)', 'S_BFL', 'أقصر مدرج تتساوى عنده مسافة الإقلاع بمحرك معطّل (OEI) مع مسافة التسارع-التوقف عند سرعة القرار V_1.'],
        ['دراسات الحساسية (Sensitivity Studies)', 'ΔS_TOT', 'تقييم أثر الارتفاع ودرجة الحرارة (+30°C) والوزن وميل المدرج ومعامل الاحتكاك μ على مسافة الإقلاع.'],
      ],
    },
    {
      type: 'heading',
      text: '18.1.3 المراحل الأربع للإقلاع وتأثير عدة الهبوط (Four Segments & Gear Architecture)',
      sub: 'مقارنة عدة الهبوط ثلاثية العجلات (Tricycle) بالعجلة الذيلية (Taildragger)، وسرعات الإقلاع المرجعية V-Speeds',
    },
    {
      type: 'prose',
      html: `
        <p>ينقسم مسار الإقلاع الكلي إلى أربع مراحل فيزيائية متصلة: تبدأ بـ <strong>الدحرجة الأرضية (Ground Run)</strong> حيث تتسارع الطائرة من السكون (Brake Release) عبر قوة دفع المحرك (Thrust) ضد المقاومة الهوائية (Drag) واحتكاك الإطارات بالمدرج (Rolling Friction). وعند بلوغ <strong>سرعة التدوير (Rotation Speed, V<sub>R</sub>)</strong> يشد الطيار ذراع التحكم (Elevator Back-Pressure) فترتفع العجلة الأمامية خلال فترة زمنية نموذجية قدرها <strong>1 ثانية للطائرات الخفيفة</strong> (Small GA) و<strong>3 ثوانٍ للطائرات الكبيرة والنفاثة</strong> (Large/Transport Aircraft) حتى تنفصل الطائرة عن المدرج عند <strong>سرعة الانفصال (Lift-Off Speed, V<sub>LOF</sub>)</strong>.</p>
        <p>يلي ذلك <strong>مرحلة الانتقال (Transition Segment)</strong> التي تتحول فيها الطائرة من الطيران الأفقي المحاذي للمدرج إلى مسار تسلق مستقر بزاوية <strong>γ<sub>climb</sub></strong>، ثم <strong>مرحلة التسلق الأولي (Initial Climb)</strong> حتى تخطي ارتفاع العائق التنظيمي (<strong>Obstacle Height, h<sub>obst</sub></strong>) البالغ <strong>50 ft (15.24 m)</strong> لطائرات الطيران العام والعسكرية (14 CFR Part 23)، أو <strong>35 ft (10.67 m)</strong> لطائرات النقل التجاري (14 CFR Part 25).</p>
        <p>يلعب تصميم عدة الهبوط دوراً محورياً أثناء الدحرجة الأرضية:</p>
        <ul>
          <li><strong>عدة الهبوط ثلاثية العجلات (Tricycle Landing Gear):</strong> تستقر الطائرة على ثلاث عجلات بزاوية هجوم منخفضة (Low-AOA Three-Point Attitude) طوال الدحرجة، فتكون المقاومة المستحثة (Induced Drag) صغيرة جداً حتى لحظة التدوير عند V<sub>R</sub>.</li>
          <li><strong>الطائرة ذات العجلة الذيلية (Taildragger):</strong> تبدأ الدحرجة بزاوية هجوم مرتفعة (High-AOA Three-Point Attitude)، مما يرفع معامل الرفع C<sub>L</sub> والمقاومة المستحثة C<sub>Di</sub> معاً؛ ثم يدفع الطيار العصا للأمام عند سرعة مبكرة نسبياً (<strong>V/V<sub>S</sub> ≈ 0.25–0.50</strong>) لرفع العجلة الذيلية والانتقال إلى <strong>وضعية نقطتين منخفضة زاوية الهجوم (Two-Point Low-AOA Attitude)</strong> لتقليل المقاومة ومواصلة التسارع حتى التدوير والانفصال.</li>
        </ul>
      `,
    },
    {
      type: 'table',
      caption: 'الجدول 18-3: السرعات الجوية المرجعية لعملية الإقلاع وفق اللوائح الفيدرالية (Take-Off Airspeeds — 14 CFR §23.51 & §25.107)',
      headers: ['الرمز', 'المصطلح العربي (English Term)', 'العلاقة التنظيمية والوصف الهندسي (Definition & Rule)'],
      rows: [
        ['V_S1', 'سرعة الانهيار في إعداد الإقلاع (Take-Off Configuration Stall Speed)', 'أدنى سرعة طيران مستقرة في إعداد القلابات للإقلاع: V_S1 = √(2W / (ρ S C_Lmax,TO)).'],
        ['V_MC', 'السرعة الدنيا للتحكم في الطائرة متعددة المحركات (Minimum Control Speed)', 'أدنى سرعة تحكم بالدفّة عند تعطل المحرك الحرج فجأة في أقصى دفع متاح (Critical Engine Inoperative).'],
        ['V_EF', 'سرعة تعطل المحرك (Engine Failure Speed)', 'السرعة المعايرة التي يُفترض عندها تعطل المحرك الحرج أثناء حساب طول المدرج المتوازن (تسبق V_1).'],
        ['V_1', 'سرعة قرار الإقلاع (Take-Off Decision Speed)', 'السرعة القصوى التي يستطيع الطيار عندها إجهاض الإقلاع والتوقف ضمن المدرج، أو مواصلة الإقلاع بأمان بمحرك معطّل.'],
        ['V_R', 'سرعة التدوير (Rotation Speed)', 'متعددة المحركات: V_R ≥ max(1.05 V_MC, 1.10 V_S1)؛ أحادية المحرك Part 23: لا تقل عن V_S1 (عادة 1.05–1.10 V_S1).'],
        ['V_MU', 'السرعة الدنيا للانفصال عن الأرض (Minimum Unstick Speed)', 'أدنى سرعة تسمح برفع الطائرة عن المدرج بأقصى زاوية تدوير ممكنة دون احتكاك الذيل بالمدرج (Tail Strike).'],
        ['V_LOF', 'سرعة الانفصال الفعلية (Lift-Off Speed)', 'السرعة التي تغادر عندها العجلات الرئيسية سطح المدرج: نموذجياً V_LOF ≈ 1.10 V_S1 (على الأقل 1.10 V_MU بالمحركات كلها).'],
        ['V_TR', 'سرعة الانتقال (Transition Speed)', 'متوسط السرعة في قوس الانتقال إلى مسار التسلق: نموذجياً V_TR ≈ 1.15 V_S1.'],
        ['V_2', 'سرعة أمان الإقلاع (Take-Off Safety Speed)', 'متعددة المحركات: V_2 ≥ max(1.20 V_S1, 1.10 V_MC) عند بلوغ ارتفاع العائق 35 ft أو 50 ft.'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-to-speeds-far23',
        title: 'سرعات الإقلاع المرجعية وسرعة الانفصال (Take-Off V-Speeds & Lift-Off Speed — Eq. 18-18)',
        tex: 'V_{S1} = \\sqrt{\\frac{2W}{\\rho S C_{L_{\\max}}}}, \\quad V_R = 1.1\\,V_{S1}, \\quad V_{\\text{avg}} = \\frac{V_R}{\\sqrt{2}}, \\quad V_{LOF} = 1.1\\,V_{S1}, \\quad V_{TR} = 1.15\\,V_{S1}, \\quad V_2 = 1.2\\,V_{S1}',
        vars: [
          { sym: 'V_{S1}', name: 'سرعة الانهيار في إعداد الإقلاع (Take-Off Stall Speed)', unit: 'm/s · KCAS' },
          { sym: 'V_R', name: 'سرعة التدوير (Rotation Speed)', unit: 'm/s · KCAS' },
          { sym: 'V_{\\text{avg}}', name: 'السرعة الفعالة لمتوسط التسارع (Effective Average Speed V_R/√2)', unit: 'm/s · KCAS' },
          { sym: 'V_{LOF}', name: 'سرعة الانفصال عن الأرض (Lift-Off Speed)', unit: 'm/s · KCAS' },
          { sym: 'V_{TR}', name: 'سرعة مرحلة الانتقال (Transition Speed)', unit: 'm/s · KCAS' },
          { sym: 'V_2', name: 'سرعة أمان التسلق الأولي (Take-Off Safety Speed)', unit: 'm/s · KCAS' },
        ],
        note: 'الشرط V_LOF = 1.1 V_S1 يضمن هامش رفع بنحو 21% فوق سرعة الانهيار (1.1² = 1.21)، بينما تمثل V_R/√2 ≈ 0.707 V_R السرعة التي يتساوى عندها التسارع اللحظي مع متوسط التسارع عبر شوط الدحرجة.',
        live: (ctx) => {
          const s = computeTakeOffSnapshot(ctx);
          return {
            substitution: `V_S1 = √(2 × ${fmtInt(s.W)} / (${fmt(s.rho, 3)} × ${fmt(s.S, 2)} × ${fmt(s.clMax3d, 2)})) = ${fmt(s.vS1, 2)} m/s`,
            rows: [
              { label: 'سرعة الانهيار بالإقلاع (V_S1)', sym: 'V_S1', value: `${fmt(s.vS1, 1)} m/s (${fmt(s.vS1 * MS_TO_KT, 1)} kt)`, accent: 'warn' },
              { label: 'سرعة التدوير والانفصال (V_R ≈ V_LOF)', sym: 'V_LOF', value: `${fmt(s.vLOF, 1)} m/s (${fmt(s.vLOF * MS_TO_KT, 1)} kt)`, accent: 'lift' },
              { label: 'السرعة الوسطية للدحرجة (V_R / √2)', sym: 'V_avg', value: `${fmt(s.vAvg, 1)} m/s (${fmt(s.vAvg * MS_TO_KT, 1)} kt)`, accent: 'accent' },
              { label: 'سرعة الانتقال (V_TR = 1.15 V_S1)', sym: 'V_TR', value: `${fmt(s.vTR, 1)} m/s (${fmt(s.vTR * MS_TO_KT, 1)} kt)` },
              { label: 'سرعة أمان التسلق (V_2 = 1.20 V_S1)', sym: 'V_2', value: `${fmt(s.v2, 1)} m/s (${fmt(s.v2 * MS_TO_KT, 1)} kt)`, accent: 'thrust' },
              { label: 'سرعة رفع العجلة الذيلية (Taildragger ~0.35 V_S1)', sym: 'V_tail', value: `${fmt(0.35 * s.vS1, 1)} m/s (${fmt(0.35 * s.vS1 * MS_TO_KT, 1)} kt)` },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي الأول: قدرة الدفع، التحميل الجناحي، وسرعة الانفصال (Power, Wing Loading & V_LOF Lab)',
      intro: 'اختبر تأثير زيادة قدرة المحرك وكفاءة المروحة عند السرعات المنخفضة ومساحة الجناح ومعامل الرفع الأقصى (Flaps) على سرعات الإقلاع ومسافة الدحرجة الأرضية.',
      params: [
        { key: 'max_power_sl_w', label: 'قدرة المحرك عند سطح البحر (Sea-Level Power)', symbol: 'P_SL', unit: 'W', min: 80000, max: 500000, step: 5000, decimals: 0 },
        { key: 'prop_efficiency', label: 'كفاءة المروحة التصميمية (Propeller Efficiency)', symbol: 'η_p', unit: '—', min: 0.45, max: 0.90, step: 0.01, decimals: 2 },
        { key: 'area_m2', label: 'مساحة الجناح (Wing Area)', symbol: 'S', unit: 'm²', min: 8.0, max: 30.0, step: 0.25, decimals: 2 },
        { key: 'cl_max_section', label: 'أقصى معامل رفع للمقطع بالقلابات (Max Section C_lmax)', symbol: 'C_lmax', unit: '—', min: 1.2, max: 2.5, step: 0.05, decimals: 2 },
      ],
    },
    {
      type: 'results',
      title: 'مؤشرات الإقلاع الفورية (Live Take-Off Speeds & Ground Run Summary)',
      metrics: [
        { label: 'وزن الإقلاع الكلي (MTOW)', symbol: 'W', unit: 'N', digits: 0, accent: 'weight', value: (ctx) => ctx.output.weights.weight_n },
        { label: 'التحميل الجناحي (Wing Loading W/S)', symbol: 'W/S', unit: 'N/m²', digits: 1, value: (ctx) => ctx.output.weights.weight_n / ctx.config.area_m2 },
        { label: 'سرعة الانفصال (V_LOF)', symbol: 'V_LOF', unit: 'kt', digits: 1, accent: 'lift', value: (ctx) => computeTakeOffSnapshot(ctx).vLOF * MS_TO_KT },
        { label: 'مسافة الدحرجة الأرضية (S_G)', symbol: 'S_G', unit: 'm', digits: 0, accent: 'thrust', value: (ctx) => computeTakeOffSnapshot(ctx).sG },
        { label: 'إجمالي مسافة الإقلاع فوق 50 ft', symbol: 'S_TOT', unit: 'm', digits: 0, accent: 'accent', value: (ctx) => computeTakeOffSnapshot(ctx).sTOT },
      ],
    },
    {
      type: 'chart',
      chart: 'forces',
      title: 'مخطط توازن القوى الديناميكية (Forces Balance Chart)',
      caption: 'قارن بين الدفع المتاح والوزن والرفع والمقاومة أثناء شوط الدحرجة والانتقال عند تغير القدرة أو مساحة الجناح.',
    },

    // =========================================================================
    // 18.2 FUNDAMENTAL RELATIONS FOR THE TAKE-OFF RUN
    // =========================================================================
    {
      type: 'heading',
      text: '18.2 العلاقات الأساسية لشوط الإقلاع (Fundamental Relations for the Take-Off Run)',
      sub: 'الحركة المتسارعة، مخطط الجسم الحر على مدرج أفقي ومائل، تأثير الأرض، ومعاملات الاحتكاك الأرضي',
    },
    {
      type: 'prose',
      html: `
        <p>لتحديد زمن الدحرجة وتسارعها عند ثبات التسارع المتوسط <strong>a</strong>، نستخدم العلاقات الكينماتيكية الكلاسيكية (<strong>Eqs. 18-1 to 18-3</strong>):</p>
        <p style="text-align:center;font-family:'IBM Plex Mono',monospace;direction:ltr">V = V<sub>0</sub> + a t , &nbsp;&nbsp; S = S<sub>0</sub> + V<sub>0</sub> t + ½ a t² , &nbsp;&nbsp; S − S<sub>0</sub> = (V² − V<sub>0</sub>²) / (2a)</p>
        <p><strong>مثال 18-1 (تطبيق سريع على Cirrus SR22):</strong> يذكر دليل الطائرة (POH) أن مسافة الدحرجة الأرضية حتى الانفصال تبلغ <strong>S<sub>G</sub> + S<sub>ROT</sub> = 1,020 ft</strong> عند سرعة انفصال <strong>V<sub>LOF</sub> = 73 KCAS = 123.2 ft/s</strong>. من المعادلة (18-3) ينتج متوسط التسارع: <strong>a = 123.2² / (2 × 1,020) = 7.44 ft/s² (0.231 g)</strong>، ويكون زمن الدحرجة الكلي <strong>t = √(2 × 1,020 / 7.44) = 16.6 s</strong>.</p>
        <p>أما عند تطبيق قانون نيوتن الثاني على مخطط الجسم الحر للطائرة (Free-Body Diagram) على مدرج يميل بزاوية <strong>γ</strong> (موجبة صعوداً Uphill، سالبة هبوطاً Downhill)، فإن قوة رد الفعل العمودي للأرض هي <strong>N = W cos γ − L</strong>، وقوة الاحتكاك الأرضي المعاقة للحركة هي <strong>F<sub>f</sub> = μ N = μ(W cos γ − L)</strong>، بينما تسحب مركبة الوزن <strong>W sin γ</strong> الطائرة للخلف عند الصعود.</p>
      `,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-to-eom-ground-run',
        title: 'معادلة حركة الدحرجة الأرضية وميل المدرج والاحتكاك (Ground-Run EOM — Eqs. 18-4 to 18-6)',
        tex: '\\frac{dV}{dt} = a = \\frac{g}{W} \\left[ T - D - \\mu\\,(W\\cos\\gamma - L) - W\\sin\\gamma \\right]',
        vars: [
          { sym: 'a', name: 'التسارع الأرضي اللحظي (Ground Acceleration)', unit: 'm/s²' },
          { sym: 'T', name: 'قوة الدفع المتاحة (Available Thrust)', unit: 'N' },
          { sym: 'D', name: 'المقاومة الهوائية الكلية في تأثير الأرض (Total Aerodynamic Drag)', unit: 'N' },
          { sym: 'L', name: 'الرفع الهوائي في تأثير الأرض (Aerodynamic Lift)', unit: 'N' },
          { sym: '\\mu', name: 'معامل الاحتكاك التدحرجي (Rolling Friction Coefficient)', unit: '—' },
          { sym: '\\gamma', name: 'زاوية ميل المدرج (Runway Slope Angle, + صاعد)', unit: 'deg' },
        ],
        note: 'لاحظ أن الدفع T والمقاومة D والرفع L تتغير جميعها مع السرعة V. يظهر الحساب الحي أدناه تأثير نوع سطح المدرج وميله (+3° صاعد) على التسارع عند V_R/√2.',
        live: (ctx) => {
          const dry = computeTakeOffSnapshot(ctx, 0.04, 0);
          const wetGrass = computeTakeOffSnapshot(ctx, 0.08, 0);
          const uphill3 = computeTakeOffSnapshot(ctx, 0.04, 3);
          return {
            substitution: `a_flat = (9.81 / ${fmtInt(dry.W)}) × [${fmtInt(dry.tAvg)} − ${fmtInt(dry.dAvg)} − 0.04×(${fmtInt(dry.W)} − ${fmtInt(dry.lAvg)})]`,
            rows: [
              { label: 'الدفع الفعال عند V_avg (Effective Thrust)', sym: 'T', value: fmtInt(dry.tAvg), unit: 'N', accent: 'thrust' },
              { label: 'الرفع والمقاومة عند V_avg', sym: 'L / D', value: `${fmtInt(dry.lAvg)} / ${fmtInt(dry.dAvg)}`, unit: 'N', accent: 'lift' },
              { label: 'قوة الاحتكاك على أسفلت جاف (μ = 0.04)', sym: 'μ(W−L)', value: fmtInt(0.04 * Math.max(dry.W - dry.lAvg, 0)), unit: 'N', accent: 'drag' },
              { label: 'التسارع المتوسط (أسفلت جاف أفقي γ = 0°)', sym: 'a_dry', value: `${fmt(dry.aAvg, 2)} m/s² (${fmt(dry.aAvg / G0, 3)} g)`, accent: 'accent' },
              { label: 'التسارع على عشب رطب (μ = 0.08)', sym: 'a_grass', value: `${fmt(wetGrass.aAvg, 2)} m/s² → S_G = ${fmtInt(wetGrass.sG)} m`, accent: 'warn' },
              { label: 'التسارع على مدرج صاعد (+3° Uphill)', sym: 'a_uphill', value: `${fmt(uphill3.aAvg, 2)} m/s² → S_G = ${fmtInt(uphill3.sG)} m`, accent: 'danger' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-to-ground-effect-aero',
        title: 'الديناميكا الهوائية في تأثير الأرض أثناء الدحرجة (Aerodynamics in Ground Effect — Eqs. 18-7 to 18-11)',
        tex: '\\Phi_D = \\frac{(16\\,h_w/b)^2}{1 + (16\\,h_w/b)^2}, \\quad C_{L,TO} = (C_{L0} + C_{L\\alpha}\\alpha_{TO})\\Phi_L, \\quad C_{D,TO} = C_{D_{\\min}} + k(C_L - C_{L_{\\min D}})^2 \\Phi_D',
        vars: [
          { sym: 'h_w / b', name: 'نسبة ارتفاع الجناح عن المدرج إلى الباع (Wing-Height to Span Ratio)', unit: '—' },
          { sym: '\\Phi_D', name: 'معامل تخفيض المقاومة المستحثة بتأثير الأرض (Ground Effect Drag Factor)', unit: '—' },
          { sym: '\\Phi_L', name: 'معامل تعزيز الرفع بتأثير الأرض (Ground Effect Lift Factor)', unit: '—' },
          { sym: 'C_{L,TO}, C_{D,TO}', name: 'معاملا الرفع والمقاومة في إعداد الإقلاع (T-O Lift & Drag Coefficients)', unit: '—' },
        ],
        note: 'عندما يكون الجناح منخفضاً (h_w/b ≈ 0.12 كما في الطائرات ذات الجناح المنخفض)، ينحصر الدوام الطرفي بين الجناح والأرض فينخفض Φ_D إلى نحو 0.78، مما يقلص المقاومة المستحثة بنسبة تقارب 22% طوال شوط الدحرجة.',
        live: (ctx) => {
          const lowWing = computeTakeOffSnapshot(ctx, 0.04, 0, 0.10);
          const midWing = computeTakeOffSnapshot(ctx, 0.04, 0, 0.15);
          const freeAir = computeTakeOffSnapshot(ctx, 0.04, 0, 1.0);
          return {
            substitution: `Φ_D(h_w/b=0.10) = (1.6)² / (1 + 1.6²) = ${fmt(lowWing.phiD, 3)}`,
            rows: [
              { label: 'معامل تقليص المقاومة المستحثة (جناح منخفض h_w/b=0.10)', sym: 'Φ_D,low', value: fmt(lowWing.phiD, 3), accent: 'lift' },
              { label: 'معامل تقليص المقاومة المستحثة (جناح علوي h_w/b=0.15)', sym: 'Φ_D,high', value: fmt(midWing.phiD, 3) },
              { label: 'المقاومة المستحثة في تأثير الأرض مقابل الجو الحر', sym: 'C_Di,GE / C_Di', value: `${fmt(lowWing.cdIndGE, 4)} vs ${fmt(freeAir.cdIndGE, 4)}`, accent: 'drag' },
              { label: 'معامل المقاومة الكلي في الإقلاع (C_D,TO)', sym: 'C_D,TO', value: fmt(lowWing.cdTO, 4) },
              { label: 'تخفيف الحمل على الإطارات عند V_avg (L / W)', sym: 'L / W', value: `${fmt((lowWing.lAvg / lowWing.W) * 100, 1)}%`, accent: 'accent' },
            ],
          };
        },
      },
    },
    {
      type: 'table',
      caption: 'الجدول 18-4: معاملات الاحتكاك للأسطح المختلفة أثناء الدحرجة والكبح (Ground Roll & Braking Friction Coefficients μ)',
      headers: ['نوع سطح المدرج (Runway Surface)', 'معامل الدحرجة بدون فرامل (Brakes Off μ)', 'معامل الكبح الأقصى (Max Braking μ)'],
      rows: [
        ['أسفلت أو خرسانة جافة (Dry Asphalt / Concrete)', '0.03 – 0.05 (نموذجياً 0.04)', '0.30 – 0.50 (أو 0.60 بإطارات حديثة)'],
        ['أسفلت أو خرسانة مبللة (Wet Asphalt / Concrete)', '0.05', '0.15 – 0.30'],
        ['سطح متجمد (Icy Surface)', '0.02', '0.06 – 0.10'],
        ['عشب صلب مضغوط (Hard Turf)', '0.05', '0.40'],
        ['تراب مرصوص صلب (Firm Dirt)', '0.04', '0.30'],
        ['عشب رخو (Soft Turf)', '0.07', '0.20'],
        ['عشب رطب طويل (Wet Grass)', '0.08', '0.20'],
      ],
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي الثالث: تأثير الأرض والمنحنى القطبي للمقاومة وزاوية الدحرجة (Ground Effect & Drag Polar Lab)',
      intro: 'غيّر نسبة الاستدقاق (Taper Ratio) وسمك المقطع وزاوية الهجوم والسرعة لمعاينة تغير المقاومة الصفرية والمستحثة في تأثير الأرض ونسبة الرفع إلى المقاومة أثناء الإقلاع والتسلق.',
      params: [
        { key: 'taper_ratio', label: 'نسبة الاستدقاق للجناح (Taper Ratio)', symbol: 'λ', unit: '—', min: 0.30, max: 1.00, step: 0.02, decimals: 2 },
        { key: 'thickness_ratio', label: 'نسبة السماكة للوتر (Thickness Ratio)', symbol: 't/c', unit: '—', min: 0.06, max: 0.22, step: 0.01, decimals: 2 },
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: 'α', unit: 'deg', min: -2.0, max: 16.0, step: 0.5, decimals: 1 },
        { key: 'airspeed_ms', label: 'السرعة الجوية المختبرة (Airspeed)', symbol: 'V', unit: 'm/s', min: 15.0, max: 90.0, step: 1.0, decimals: 1 },
      ],
    },
    {
      type: 'results',
      title: 'قراءات الديناميكا الهوائية وتأثير الأرض (Ground-Effect Aero Metrics)',
      metrics: [
        { label: 'المقاومة الصفرية (Zero-Lift Drag C_D0)', symbol: 'C_D0', digits: 4, accent: 'drag', value: (ctx) => ctx.output.cd0 },
        { label: 'معامل تأثير الأرض (Φ_D)', symbol: 'Φ_D', digits: 3, accent: 'lift', value: (ctx) => computeTakeOffSnapshot(ctx).phiD },
        { label: 'معامل المقاومة في الإقلاع (C_D,TO)', symbol: 'C_D,TO', digits: 4, value: (ctx) => computeTakeOffSnapshot(ctx).cdTO },
        { label: 'نسبة L/D عند الانتقال (V_TR)', symbol: 'L/D', digits: 2, accent: 'accent', value: (ctx) => computeTakeOffSnapshot(ctx).ldTR },
      ],
    },
    {
      type: 'chart',
      chart: 'dragPolar',
      title: 'المنحنى القطبي للمقاومة (Drag Polar C_L vs C_D)',
      caption: 'مراقبة العلاقة بين معامل الرفع والمقاومة الكلية لتحديد كفاءة الإقلاع والتسلق الأولي.',
    },

    // =========================================================================
    // 18.3 CONDUCTING THE TAKE-OFF ANALYSIS
    // =========================================================================
    {
      type: 'heading',
      text: '18.3 تنفيذ تحليل الإقلاع التفصيلي (Conducting the Take-Off Analysis)',
      sub: 'أربع طرائق لحساب الدحرجة الأرضية S_G، مسافة التدوير S_ROT، قوس الانتقال والتسلق فوق العائق، وطول المدرج المتوازن BFL',
    },
    {
      type: 'prose',
      html: `
        <p>يعرض هذا القسم الطرائق العملية الكاملة لحساب كل جزء من مسافة الإقلاع بدقة هندسية متدرجة من التقدير التحليلي السريع حتى التكامل العددي الزمني:</p>
        <ol>
          <li><strong>الطريقة الأولى — متوسط التسارع العام عند V<sub>R</sub>/√2 (General Average Acceleration Method, Eqs. 18-20 to 18-22):</strong> لأن قوى الرفع والمقاومة والدفع تتناسب طردياً تقريباً مع مربع السرعة V²، فإن القيمة المتوسطة للتسارع عبر شوط الدحرجة تتحقق عند <strong>V<sub>avg</sub> = V<sub>R</sub>/√2 ≈ 0.707 V<sub>R</sub></strong>. تحقق هذه الطريقة دقة ممتازة؛ ففي <strong>المثال 18-3 (Learjet 45)</strong> أعطت <strong>S<sub>G</sub> = 2,246 ft</strong>، وفي <strong>الأمثلة 18-4 إلى 18-6 (Cirrus SR22)</strong> أعطت <strong>S<sub>G</sub> = 877 ft</strong> ومع مسافة التدوير <strong>S<sub>ROT</sub> = 119 ft</strong> بلغ المجموع <strong>996 ft</strong> بفارق 2.4% فقط عن قيمة الدليل (1,020 ft)!</li>
          <li><strong>الطريقة الثانية — الصيغة المغلقة لطائرة بمروحة وثلاثية العجلات (Closed-Form Propeller Formula, Eq. 18-23):</strong> تُدمج قدرة المحرك بالحصان P<sub>HP</sub> وكفاءة المروحة η<sub>p</sub> عند V<sub>R</sub>/√2 في معادلة واحدة مباشرة بالوحدات البريطانية:
          <br/><span style="font-family:'IBM Plex Mono',monospace;direction:ltr;display:inline-block;margin:6px 0">S<sub>G</sub> = (V<sub>R</sub>³ W) / [ 50,051 η<sub>p</sub> P<sub>HP</sub> + 16.09 ρ S (μ C<sub>L,TO</sub> − C<sub>D,TO</sub>) V<sub>R</sub>³ − 64.35 μ W V<sub>R</sub> ]</span>
          وتتراوح كفاءة المروحة المتوقعة أثناء الدحرجة الأرضية بين <strong>0.45–0.50</strong> لمروحة تسلق ثابتة الخطوة، و<strong>0.35–0.45</strong> لمروحة طواف ثابتة الخطوة، و<strong>0.45–0.60</strong> لمروحة ثابتة السرعة (Constant-Speed).</li>
          <li><strong>الطريقة الثالثة — التكامل العددي المتدرج زمنياً (Numerical Integration Method, Eqs. 18-12 to 18-17):</strong> تُجزَّأ الدحرجة إلى خطوات زمنية صغيرة <strong>Δt ≤ 0.25 s</strong>؛ عند كل خطوة i يُحسب الضغط الديناميكي q<sub>i</sub> والدفع T<sub>i</sub> والرفع L<sub>i</sub> والمقاومة D<sub>i</sub> والتسارع اللحظي a<sub>i</sub>، ثم تُحدّث السرعة والمسافة: <strong>V<sub>i</sub> = V<sub>i−1</sub> + a<sub>i</sub> Δt</strong> و<strong>S<sub>i</sub> = S<sub>i−1</sub> + V<sub>i−1</sub> Δt + ½ a<sub>i</sub> Δt²</strong>. عند تطبيقها على SR22 باستخدام منحنى دفع المروحة الرباعي (الفصل 15) في المثال 18-7، أنتجت <strong>1,050 ft</strong> عند V<sub>LOF</sub> = 73 KCAS بفارق <strong>2.9%</strong> عن الدليل الرسمي!</li>
          <li><strong>الطريقة الرابعة — طائرة العجلة الذيلية (Taildragger Method, Eq. 18-24):</strong> تُضرب معاملات ثلاثية النقاط (3-point) ومعاملات نقطتين (2-point) في معامل مزج خطي <strong>p = (t − t<sub>ini</sub>)/Δt<sub>tot</sub></strong> أثناء فترة خفض الأنف من وضعية العجلة الذيلية إلى وضعية الدحرجة المنخفضة.</li>
        </ol>
      `,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-to-ground-run-kinematics',
        title: 'حساب مسافة الدحرجة الأرضية والتدوير وزمن الانفصال (Ground Run, Rotation & Time — Eqs. 18-19, 18-22, 18-25, 18-26)',
        tex: 'S_G = \\frac{V_R^2\\,W}{2g\\left[T - D - \\mu(W - L)\\right]_{V_R/\\sqrt{2}}}, \\qquad S_{ROT} = t_{rot} V_{LOF} \\;\\;(t_{rot}=1\\text{ s صغير} \\;/\\; 3\\text{ s كبير}), \\qquad t_{TO} = \\sqrt{\\frac{2(S_G + S_{ROT})}{a_{\\text{avg}}}}',
        vars: [
          { sym: 'S_G', name: 'مسافة الدحرجة الأرضية حتى التدوير (Ground Run Distance)', unit: 'm · ft' },
          { sym: 'S_{ROT}', name: 'مسافة التدوير (Rotation Distance)', unit: 'm · ft' },
          { sym: 't_{rot}', name: 'زمن التدوير (1s لطائرات GA الصغيرة، 3s للطائرات الكبيرة)', unit: 's' },
          { sym: 't_{TO}', name: 'الزمن الكلي حتى الانفصال عن الأرض (Time to Lift-Off)', unit: 's' },
        ],
        note: 'بالرغم من بساطة صيغة متوسط التسارع عند V_R/√2، فإنها تطابق نتائج التكامل العددي التفصيلي ضمن هامش خطأ لا يتجاوز ±3% في معظم الطائرات التقليدية.',
        live: (ctx) => {
          const s = computeTakeOffSnapshot(ctx);
          const sRot1 = 1.0 * s.vLOF;
          const sRot3 = 3.0 * s.vLOF;
          return {
            substitution: `S_G = (${fmt(s.vR, 1)})² / (2 × ${fmt(s.aAvg, 2)}) = ${fmtInt(s.sG)} m`,
            rows: [
              { label: 'مسافة الدحرجة الأرضية (S_G)', sym: 'S_G', value: `${fmtInt(s.sG)} m (${fmtInt(s.sG * M_TO_FT)} ft)`, accent: 'thrust' },
              { label: 'مسافة التدوير (طائرة صغيرة t_rot = 1 s)', sym: 'S_ROT(1s)', value: `${fmt(sRot1, 1)} m (${fmtInt(sRot1 * M_TO_FT)} ft)`, accent: 'lift' },
              { label: 'مسافة التدوير (طائرة نقل كبيرة t_rot = 3 s)', sym: 'S_ROT(3s)', value: `${fmt(sRot3, 1)} m (${fmtInt(sRot3 * M_TO_FT)} ft)` },
              { label: 'إجمالي مسافة السطح حتى الانفصال (S_G + S_ROT)', sym: 'S_ground', value: `${fmtInt(s.sG + s.sROT)} m (${fmtInt((s.sG + s.sROT) * M_TO_FT)} ft)`, accent: 'accent' },
              { label: 'زمن الوصول إلى الانفصال (Time to Lift-Off)', sym: 't_TO', value: `${fmt(s.tRoll, 1)} s`, accent: 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-to-numerical-marching',
        title: 'محاكي التكامل العددي المتدرج للدحرجة الأرضية (Time-Marching Numerical Integration — Eqs. 18-12 to 18-17)',
        tex: 'a_i = \\frac{g}{W}\\left[T_i - D_i - \\mu(W - L_i)\\right], \\qquad V_i = V_{i-1} + a_i \\Delta t_i, \\qquad S_i = S_{i-1} + V_{i-1}\\Delta t_i + \\tfrac{1}{2}a_i \\Delta t_i^2',
        vars: [
          { sym: '\\Delta t_i', name: 'الخطوة الزمنية للتكامل (Time Step, نموذجياً ≤ 0.25 s)', unit: 's' },
          { sym: 'a_0', name: 'التسارع اللحظي عند تحرير المكابح (Brake Release V = 0)', unit: 'm/s²' },
          { sym: 'a_{LOF}', name: 'التسارع اللحظي قبيل الانفصال (At V = V_LOF)', unit: 'm/s²' },
          { sym: 'S_{num}', name: 'المسافة المتكاملة عددياً عبر خطوات Δt = 0.25 s', unit: 'm · ft' },
        ],
        note: 'في هذا الحل العددي الحي (بتمرير Δt = 0.25 s عبر ملف الدفع والمقاومة)، نلاحظ كيف يتناقص التسارع تدريجياً من لحظة السكون (أقصى دفع وأقل مقاومة) إلى لحظة الانفصال بسبب ازدياد المقاومة الهوائية وتناقص دفع المروحة.',
        live: (ctx) => {
          const s = computeTakeOffSnapshot(ctx);
          const dt = 0.25;
          let v = 0;
          let dist = 0;
          let t = 0;
          let a0 = 0;
          let aEnd = 0;
          const kInd = 1 / (Math.PI * s.ar * 0.78);
          const tStaticMax = (ctx.output.p_shaft_w / 1000) * 18.5;
          const pAvailGround = ctx.output.p_shaft_w * s.etaGround;
          let steps = 0;
          while (v < s.vR && steps < 400) {
            const q = 0.5 * s.rho * v * v;
            const l = q * s.S * s.clTO;
            const d = q * s.S * (s.cdMin + kInd * s.clTO * s.clTO * s.phiD);
            const tCur = v > 1.0 ? Math.min(pAvailGround / v, tStaticMax) : tStaticMax;
            const a = (G0 / s.W) * (tCur - d - 0.04 * Math.max(s.W - l, 0));
            if (steps === 0) a0 = a;
            aEnd = a;
            if (a <= 0.05) {
              dist = 9999;
              break;
            }
            dist += v * dt + 0.5 * a * dt * dt;
            v += a * dt;
            t += dt;
            steps++;
          }
          const diffPct = s.sG > 0 && dist < 9000 ? ((dist - s.sG) / s.sG) * 100 : 0;
          return {
            substitution: `Δt = 0.25 s · Steps = ${steps} · V_0 = 0 → V_R = ${fmt(s.vR, 1)} m/s`,
            rows: [
              { label: 'التسارع عند تحرير المكابح (a_0 عند V = 0)', sym: 'a_0', value: `${fmt(a0, 2)} m/s²`, accent: 'thrust' },
              { label: 'التسارع قبيل التدوير (a_LOF عند V = V_R)', sym: 'a_LOF', value: `${fmt(aEnd, 2)} m/s²`, accent: 'warn' },
              { label: 'مسافة الدحرجة بالتكامل العددي (Δt = 0.25 s)', sym: 'S_num', value: `${fmtInt(dist)} m (${fmtInt(dist * M_TO_FT)} ft)`, accent: 'accent' },
              { label: 'زمن الدحرجة المتكامل عددياً', sym: 't_num', value: `${fmt(t, 2)} s` },
              { label: 'الفارق مع طريقة متوسط التسارع (V_R/√2)', sym: 'Δ%', value: `${diffPct >= 0 ? '+' : ''}${fmt(diffPct, 1)}%`, accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'table',
      caption: 'الجدول 18-5 / 18-6: مقارنة نتائج التكامل العددي (المثال 18-7) مع دليل الطائرة Cirrus SR22 عند سطح البحر',
      headers: ['طريقة الحساب (Method)', 'سرعة الانفصال (V_LOF)', 'مسافة الدحرجة + التدوير (S_G + S_ROT)', 'نسبة الفارق عن الدليل (Error vs POH)'],
      rows: [
        ['دليل الطائرة الرسمي (Cirrus SR22 POH)', '73 KCAS (123.2 ft/s)', '1,020 – 1,028 ft', 'مرجع قياسي (0.0%)'],
        ['الطريقة 1: متوسط التسارع عند V_R/√2 (Ex. 18-6)', '70.4 / 73 KCAS', '996 ft (877 + 119)', '-2.4%'],
        ['الطريقة 3: التكامل العددي بمنحنى الدفع الرباعي (Ex. 18-7)', '74.3 KCAS (محسوبة)', '1,082 ft', '+6.1%'],
        ['الطريقة 3: التكامل العددي عند سرعة الدليل 73 KCAS', '73.0 KCAS (POH)', '1,050 ft', '+2.9%'],
      ],
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي الرابع: أثر مركز الثقل والذيل الأفقي على التدوير (CG, H-Tail & Rotation Trim Lab)',
      intro: 'ادرس كيف يؤثر موضع مركز الثقل (x_CG) ومساحة الذيل الأفقي وأبعاد جسم الطائرة على الهامش السكوني (Static Margin) وسهولة رفع الأنف عند سرعة التدوير V_R.',
      params: [
        { key: 'x_cg_m', label: 'موضع مركز الثقل طولياً (CG Position)', symbol: 'x_cg', unit: 'm', min: 1.5, max: 4.5, step: 0.05, decimals: 2 },
        { key: 'h_area_m2', label: 'مساحة الذيل الأفقي (Horizontal Tail Area)', symbol: 'S_h', unit: 'm²', min: 1.0, max: 5.0, step: 0.1, decimals: 2 },
        { key: 'fuselage_length_m', label: 'طول جسم الطائرة (Fuselage Length)', symbol: 'L_fus', unit: 'm', min: 5.5, max: 14.0, step: 0.2, decimals: 2 },
        { key: 'fuselage_diameter_m', label: 'قطر جسم الطائرة المكافئ (Fuselage Diameter)', symbol: 'D_fus', unit: 'm', min: 0.8, max: 2.2, step: 0.05, decimals: 2 },
      ],
    },
    {
      type: 'results',
      title: 'مؤشرات الاستقرار والتدوير (Trim & Rotation Metrics)',
      metrics: [
        { label: 'النقطة المحايدة (Neutral Point)', symbol: 'x_np', unit: 'm', digits: 2, value: (ctx) => ctx.output.x_np_m },
        { label: 'الهامش السكوني (Static Margin)', symbol: 'SM', unit: '% MAC', digits: 1, accent: 'accent', value: (ctx) => ctx.output.static_margin * 100 },
        { label: 'معامل العزم الطولي (Pitching Moment C_m)', symbol: 'C_m', digits: 3, value: (ctx) => ctx.output.cm },
        { label: 'مسافة التدوير المقدّرة (S_ROT)', symbol: 'S_ROT', unit: 'm', digits: 1, accent: 'lift', value: (ctx) => computeTakeOffSnapshot(ctx).sROT },
      ],
    },
    {
      type: 'chart',
      chart: 'liftDistribution',
      title: 'توزيع الرفع على امتداد باع الجناح (Spanwise Lift Distribution)',
      caption: 'ملاحظة توزيع الحمل الجناحي (Spanwise C_l) للتأكد من عدم حدوث انهيار طرفي مبكر أثناء رفع الأنف في مرحلة التدوير.',
    },

    // =========================================================================
    // 18.3.3 - 18.3.4 TRANSITION & CLIMB OVER OBSTACLE
    // =========================================================================
    {
      type: 'heading',
      text: '18.3.3–18.3.4 الانتقال والتسلق فوق العائق (Transition & Climb Distance Over Obstacle)',
      sub: 'نصف قطر الانتقال الدائري R، زاوية التسلق γ_climb، وحساب إجمالي مسافة الإقلاع S_TOT (المثال 18-8)',
    },
    {
      type: 'prose',
      html: `
        <p>بعد الانفصال عن المدرج عند سرعة <strong>V<sub>LOF</sub> ≈ 1.1 V<sub>S1</sub></strong>، يتسارع الطيار بلطف نحو <strong>سرعة الانتقال V<sub>TR</sub> = 1.15 V<sub>S1</sub></strong>، وهو ما يولّد معامل تحميل شعاعي قدره <strong>n = (1.15 / 1.05)² = 1.1903</strong>، فيسلك مساراً دائرياً بنصف قطر ثابت <strong>R</strong> (المعادلة 18-27):</p>
        <p style="text-align:center;font-family:'IBM Plex Mono',monospace;direction:ltr">R = V<sub>TR</sub>² / [g (n − 1)] = 6.9496 V<sub>S1</sub>² / g ≈ 0.2156 V<sub>S1</sub>² (ft, مع V<sub>S1</sub> بوحدة ft/s)</p>
        <p>وبحساب زاوية التسلق المستقرة من توازن القوى <strong>sin γ<sub>climb</sub> = T/W − 1/(L/D)</strong> عند <strong>V<sub>TR</sub></strong>، نجد المسافة الأفقية للانتقال <strong>S<sub>TR</sub> = R sin γ<sub>climb</sub></strong> والارتفاع المكتسب في نهايته <strong>h<sub>TR</sub> = R(1 − cos γ<sub>climb</sub>)</strong>. وإذا كان <strong>h<sub>TR</sub> &lt; h<sub>obst</sub></strong> نضيف مسافة التسلق الخطي <strong>S<sub>C</sub> = (h<sub>obst</sub> − h<sub>TR</sub>) / tan γ<sub>climb</sub></strong>؛ أما إذا ارتفعت الطائرة فوق العائق قبل إتمام الانتقال (<strong>h<sub>TR</sub> ≥ h<sub>obst</sub></strong>) فتُحسب مسافة التخطي مباشرة من قوس الدائرة: <strong>S<sub>obst</sub> = √[R² − (R − h<sub>obst</sub>)²]</strong>.</p>
        <p><strong>تطبيق المثال 18-8 (Cirrus SR22):</strong> بزاوية تسلق <strong>γ<sub>climb</sub> = 9.2°</strong> ونصف قطر <strong>R = 2,540 ft</strong>، ينتج <strong>S<sub>TR</sub> = 406 ft</strong> و<strong>h<sub>TR</sub> = 32.9 ft</strong> (أقل من 50 ft)، فتكون مسافة التسلق المتبقية <strong>S<sub>C</sub> = (50 − 32.9)/tan(9.2°) = 104 ft</strong>، ليبلغ إجمالي مسافة الإقلاع <strong>S<sub>TOT</sub> = 1,082 + 406 + 104 = 1,592 ft</strong> — أي بفارق <strong>2 ft فقط</strong> عن رقم الدليل الرسمي <strong>1,594 ft</strong>!</p>
      `,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-to-transition-obstacle',
        title: 'مسافة الانتقال والتسلق فوق العائق 50 ft / 35 ft وإجمالي مسافة الإقلاع (Eqs. 18-27 to 18-32)',
        tex: 'R = \\frac{V_{TR}^2}{g(n-1)}, \\quad S_{TR} = R\\sin\\gamma_{\\text{climb}}, \\quad h_{TR} = R(1 - \\cos\\gamma_{\\text{climb}}), \\quad S_C = \\frac{h_{\\text{obst}} - h_{TR}}{\\tan\\gamma_{\\text{climb}}}, \\quad S_{TOT} = S_G + S_{ROT} + S_{TR} + S_C',
        vars: [
          { sym: 'R', name: 'نصف قطر قوس الانتقال (Transition Radius, n = 1.1903)', unit: 'm · ft' },
          { sym: '\\gamma_{\\text{climb}}', name: 'زاوية التسلق الأولي (Initial Climb Angle = arcsin(T/W − D/L))', unit: 'deg' },
          { sym: 'S_{TR}, h_{TR}', name: 'المسافة الأفقية والارتفاع عند نهاية الانتقال (Transition Distance & Height)', unit: 'm · ft' },
          { sym: 'S_C', name: 'مسافة التسلق فوق العائق 50 ft (15.24 m) أو 35 ft (10.67 m)', unit: 'm · ft' },
          { sym: 'S_{TOT}', name: 'المسافة الكلية للإقلاع (Total Take-Off Distance Over Obstacle)', unit: 'm · ft' },
        ],
        note: 'يمكن مقارنة الناتج الحي هنا مع قيمة الدليل المرجعي لطائرة Cirrus SR22 (1,594 ft عند سطح البحر عبر عائق 50 ft). لاحظ أيضاً أن عائق Part 25 التجاري (35 ft) يقلص S_C مقارنة بعائق Part 23 (50 ft).',
        live: (ctx) => {
          const s = computeTakeOffSnapshot(ctx);
          const gammaDeg = (s.gammaClimbRad * 180) / Math.PI;
          const h35 = 10.668; // 35 ft FAR 25
          const sC35 =
            s.hTR < h35
              ? s.sTR + (h35 - s.hTR) / Math.max(Math.tan(s.gammaClimbRad), 0.015)
              : Math.sqrt(Math.max(s.R * s.R - (s.R - h35) * (s.R - h35), 0));
          return {
            substitution: `R = ${fmtInt(s.R)} m · γ_climb = ${fmt(gammaDeg, 2)}° · h_TR = ${fmt(s.hTR, 1)} m`,
            rows: [
              { label: 'زاوية التسلق الأولي (γ_climb)', sym: 'γ_climb', value: `${fmt(gammaDeg, 2)}° (${fmt(Math.sin(s.gammaClimbRad) * 100, 1)}% gradient)`, accent: 'thrust' },
              { label: 'نصف قطر الانتقال (Transition Radius)', sym: 'R', value: `${fmtInt(s.R)} m (${fmtInt(s.R * M_TO_FT)} ft)` },
              { label: 'مسافة الانتقال وارتفاعه (S_TR / h_TR)', sym: 'S_TR / h_TR', value: `${fmtInt(s.sTR)} m / ${fmt(s.hTR, 1)} m (${fmt(s.hTR * M_TO_FT, 1)} ft)`, accent: 'lift' },
              { label: 'مسافة التسلق المتبقية فوق عائق 50 ft', sym: 'S_C (50ft)', value: `${fmtInt(s.sC)} m (${fmtInt(s.sC * M_TO_FT)} ft)` },
              { label: 'إجمالي الإقلاع Part 23 (فوق عائق 50 ft)', sym: 'S_TOT (50ft)', value: `${fmtInt(s.sTOT)} m (${fmtInt(s.sTOT * M_TO_FT)} ft)`, accent: 'accent' },
              { label: 'إجمالي الإقلاع Part 25 (فوق عائق 35 ft)', sym: 'S_TOT (35ft)', value: `${fmtInt(s.sG + s.sROT + sC35)} m (${fmtInt((s.sG + s.sROT + sC35) * M_TO_FT)} ft)` },
            ],
          };
        },
      },
    },

    // =========================================================================
    // 18.3.5 BALANCED FIELD LENGTH (BFL)
    // =========================================================================
    {
      type: 'heading',
      text: '18.3.5 طول المدرج المتوازن للطائرات متعددة المحركات (Balanced Field Length, BFL)',
      sub: 'سرعة القرار V_1، سيناريو فشل المحرك الحرج عند V_EF، ومعادلة تورينبيك التقديرية (المثال 18-9)',
    },
    {
      type: 'prose',
      html: `
        <p>تُلزم لوائح الاعتماد الفيدرالية للطائرات متعددة المحركات (Multiengine Aircraft) بألا يتجاوز المدرج المتاح ما يُسمى <strong>طول المدرج المتوازن (Balanced Field Length, S<sub>BFL</sub>)</strong>. الفكرة الجوهرية هي تحديد <strong>سرعة القرار (Decision Speed, V<sub>1</sub>)</strong> بحيث تتساوى تماماً مسافة السيناريوهين المعاكسين إذا تعطل المحرك الحرج فجأة عند سرعة الفشل <strong>V<sub>EF</sub></strong> قبيل V<sub>1</sub>:</p>
        <ul>
          <li><strong>الإقلاع المستمر بمحرك معطّل (Continued Take-Off — OEI):</strong> إذا اختار الطيار المواصلة عند V<sub>1</sub>، فيجب أن تكمل الطائرة التسارع بمحرك واحد معطل وتنفصل وتتخطى عائق 35 ft (أو 50 ft) قبل نهاية المدرج.</li>
          <li><strong>إجهاض الإقلاع والتوقف (Accelerate-Stop Distance):</strong> إذا قرر الطيار الإلغاء عند V<sub>1</sub>، فيجب أن تكبح الفرامل والعجلات حتى التوقف التام قبل نهاية المدرج.</li>
        </ul>
        <p>يُعرّف تقاطع المنحنيين (الشكل 18-17) النقطة المثلى: إذا تدهورت V<sub>1</sub> للأقل تطول مسافة التسارع-إقلاع (OEI) وتقصر مسافة التوقف، والعكس صحيح. وللتقدير التصميمي السريع نستخدم <strong>صيغة تورينبيك (Torenbeek Empirical BFL Formula — Eqs. 18-33 to 18-35)</strong> المعتمدة على متوسط الدفع الفعال للطائرات النفاثة (بمعلومية نسبة الالتفاف BPR) أو المروحية (بمعلومية عامل المروحة K<sub>p</sub>):</p>
        <p><strong>تطبيق المثال 18-9 (Learjet 45):</strong> لطائرة نفاثة بوزن 20,500 lbf ومحركين بقوة 3,500 lbf لكل منهما وBPR = 2.6، أعطت معادلة تورينبيك <strong>S<sub>BFL</sub> = 5,587 ft</strong> مقارنةً بالقيمة المنشورة <strong>5,500 ft</strong> (فارق +1.6% فقط!).</p>
      `,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-to-balanced-field-bfl',
        title: 'طول المدرج المتوازن بطريقة تورينبيك (Torenbeek Balanced Field Length — Eqs. 18-33 to 18-35)',
        tex: 'S_{BFL} = \\frac{0.863}{1 + 2.3\\,\\Delta\\gamma_2}\\left(\\frac{W/S}{\\rho\\,g\\,C_{L2}} + h_{\\text{obst}}\\right)\\left(\\frac{1}{\\bar{T}/W - \\mu\'} + 2.7\\right) + \\frac{\\Delta S_{to}}{\\sqrt{\\sigma}}, \\quad \\bar{T}_{\\text{jet}} = 0.75\\,T_{\\max}\\frac{5+\\text{BPR}}{4+\\text{BPR}}',
        vars: [
          { sym: 'C_{L2}', name: 'معامل الرفع عند V_2 (C_L2 = 0.694 C_Lmax)', unit: '—' },
          { sym: '\\Delta\\gamma_2', name: 'هامش تدرج التسلق بمحرك معطّل (γ_2 − γ_2,min حيث γ_2,min = 0.024 لمحركين)', unit: 'rad' },
          { sym: '\\mu\'', name: 'معامل المقاومة الأرضية المكافئ (0.01 C_Lmax + 0.02)', unit: '—' },
          { sym: '\\bar{T}', name: 'الدفع المتوسط المكافئ خلال الإقلاع (Mean Take-Off Thrust)', unit: 'N' },
          { sym: '\\Delta S_{to}', name: 'ثابت زمن رد الفعل والتبديل (200 m = 655 ft)', unit: 'm' },
        ],
        note: 'يعمل هذا النموذج الحي بافتراض تحويل قدرة الطائرة الحالية إلى تكوين ثنائي المحرك (Twin-Engine, N_e = 2، أي فقدان 50% من الدفع عند فشل أحد المحركين OEI) لمقارنة S_BFL بمسافة الإقلاع العادية بمحركات كاملة.',
        live: (ctx) => {
          const s = computeTakeOffSnapshot(ctx);
          const cl2 = 0.694 * s.clMax3d;
          const muPrime = 0.01 * s.clMax3d + 0.02;
          const tMeanAll = s.tAvg; // Mean thrust all engines
          // Twin-engine OEI thrust = 50% of all-engine thrust
          const tOEI = 0.5 * tMeanAll;
          const kInd = 1 / (Math.PI * s.ar * 0.78);
          const cd2 = s.cdMin + kInd * cl2 * cl2;
          const gamma2 = Math.max(tOEI / s.W - cd2 / cl2, 0.025);
          const gamma2Min = 0.024; // 2-engine FAR 25
          const dGamma2 = Math.max(gamma2 - gamma2Min, 0.0);
          const hObst = 10.668; // 35 ft
          const tOverW = Math.max(tMeanAll / s.W, muPrime + 0.06);
          const term1 = 0.863 / (1 + 2.3 * dGamma2);
          const term2 = (s.W / s.S) / (s.rho * G0 * cl2) + hObst;
          const term3 = 1 / (tOverW - muPrime) + 2.7;
          const sBFL = term1 * term2 * term3 + 200 / Math.sqrt(Math.max(s.sigma, 0.2));
          return {
            substitution: `C_L2 = ${fmt(cl2, 2)} · μ' = ${fmt(muPrime, 4)} · γ_2(OEI) = ${fmt(gamma2 * 100, 2)}% · Δγ_2 = ${fmt(dGamma2 * 100, 2)}%`,
            rows: [
              { label: 'معامل الرفع عند V_2 (0.694 C_Lmax)', sym: 'C_L2', value: fmt(cl2, 3), accent: 'lift' },
              { label: 'تدرج التسلق بمحرك معطّل (OEI Climb Gradient)', sym: 'γ_2', value: `${fmt(gamma2 * 100, 2)}% (min 2.4%)`, accent: dGamma2 > 0.002 ? 'thrust' : 'danger' },
              { label: 'هامش التدرج فوق المتطلب التنظيمي (Δγ_2)', sym: 'Δγ_2', value: `${fmt(dGamma2 * 100, 2)}%`, accent: 'warn' },
              { label: 'طول المدرج المتوازن المقدّر (Torenbeek BFL)', sym: 'S_BFL', value: `${fmtInt(sBFL)} m (${fmtInt(sBFL * M_TO_FT)} ft)`, accent: 'accent' },
              { label: 'نسبة S_BFL إلى مسافة الإقلاع العادية (S_TOT)', sym: 'S_BFL / S_TOT', value: `${fmt(sBFL / Math.max(s.sTOT, 1), 2)}×` },
            ],
          };
        },
      },
    },

    // =========================================================================
    // 18.3.6 SENSITIVITY STUDIES
    // =========================================================================
    {
      type: 'heading',
      text: '18.3.6 دراسات الحساسية: الارتفاع، الحرارة، الوزن، وميل المدرج (Sensitivity Studies)',
      sub: 'تأثير الأيام الحارة (+30°C) والمطارات المرتفعة (10,000 ft) على تضاعف مسافة الإقلاع ومقارنة المعايير الحقيقية',
    },
    {
      type: 'prose',
      html: `
        <p>توضح التحليلات الحساسة على طائرات المروحة والطائرات النفاثة (الأشكال 18-18 إلى 18-20) حقائق تصميمية حاسمة يجب أخذها في الاعتبار قبل التوقيع على مسافة المدرج في المواصفات:</p>
        <ul>
          <li><strong>تأثير الارتفاع ودرجة الحرارة (Altitude &amp; Hot Day):</strong> يسبب ارتفاع المطار إلى <strong>10,000 ft</strong> في يوم قياسي تضاعف مسافة الإقلاع فوق 50 ft بمقدار <strong>ضعفين (2×)</strong> تقريباً مقارنةً بمستوى سطح البحر؛ أما في <strong>يوم حار (+30°C فوق القياسي)</strong> عند نفس الارتفاع فتزداد المسافة بنحو <strong>2.7×</strong> (في محركات التنفس الطبيعي تتدهور القدرة مع الكثافة بينما تزداد السرعة الحقيقية V<sub>LOF</sub> بمقدار 1/√σ).</li>
          <li><strong>تأثير الوزن (Weight Effect):</strong> في Cirrus SR22، يؤدي إضافة <strong>200 lbf (نحو 91 kg)</strong> فقط من الحمولة إلى إطالة الدحرجة الأرضية بما يتراوح بين <strong>150 و675 ft</strong> وزيادة المسافة الكلية فوق 50 ft بنحو <strong>155 إلى 750 ft</strong> حسب الارتفاع.</li>
          <li><strong>تأثير ميل المدرج (Runway Slope):</strong> في نفس الطائرة، يرفع ميل صاعد قدره <strong>+3° (Uphill)</strong> مسافة الدحرجة الأرضية من <strong>840 ft</strong> على مدرج مستوٍ إلى <strong>1,035 ft</strong> (زيادة قدرها <strong>+23%</strong>)، في حين يختصر الميل الهابط بنفس القدر المسافة بشكل ملحوظ.</li>
        </ul>
      `,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-to-hot-high-sensitivity',
        title: 'تحليل الحساسية الحي للمطارات المرتفعة والأيام الحارة (+30°C Hot-Day & High-Altitude Penalty)',
        tex: '\\rho_{\\text{hot}} = \\rho_{\\text{ISA}}\\frac{T_{\\text{ISA}}}{T_{\\text{ISA}} + \\Delta T}, \\qquad P_{\\text{avail,hot}} \\approx P_{\\text{SL}}\\left(\\frac{\\rho_{\\text{hot}}}{\\rho_0}\\right)^{1.1}, \\qquad S_{G,\\text{hot}} \\propto \\frac{1}{\\sigma_{\\text{hot}}^2}',
        vars: [
          { sym: '\\rho_{\\text{ISA}}', name: 'كثافة الهواء القياسية عند ارتفاع المطار (ISA Density)', unit: 'kg/m³' },
          { sym: '\\Delta T', name: 'انحراف درجة الحرارة عن القياسي (+30°C في اليوم الحار)', unit: 'K · °C' },
          { sym: '\\sigma_{\\text{hot}}', name: 'نسبة الكثافة في اليوم الحار (ρ_hot / ρ_SL)', unit: '—' },
          { sym: 'S_{TOT,\\text{hot}}', name: 'مسافة الإقلاع الكلية المصححة لليوم الحار (+30°C)', unit: 'm · ft' },
        ],
        note: 'يتسبب اليوم الحار (+30°C) في ضربة مزدوجة لطائرة المروحة ذات التنفس الطبيعي: تنخفض الكثافة بنحو 10% إضافية، فتزداد السرعة الحقيقية اللازمة للانفصال وينخفض دفع المحرك وتنخفض زاوية التسلق γ_climb معاً.',
        live: (ctx) => {
          const s = computeTakeOffSnapshot(ctx);
          const Tisa = ctx.output.atmosphere.T_K;
          const sigmaHot = s.sigma * (Tisa / (Tisa + 30));
          // Approximate hot-day multiplier: ground roll scales strongly (~1/sigma^1.85 for naturally aspirated prop), climb degrades too
          const ratioAltVsSL = s.sigma < 0.99 ? Math.pow(1 / s.sigma, 1.85) : 1.0;
          const hotMultiplier = Math.pow(s.sigma / sigmaHot, 1.9);
          const sG_hot = s.sG * hotMultiplier;
          const sTOT_hot = s.sTOT * (1 + (hotMultiplier - 1) * 1.12);
          return {
            substitution: `σ(alt) = ${fmt(s.sigma, 3)} · T_ISA = ${fmt(Tisa - 273.15, 1)}°C → σ(+30°C) = ${fmt(sigmaHot, 3)}`,
            rows: [
              { label: 'ارتفاع المطار الحالي والكثافة النسبية (σ)', sym: 'h / σ', value: `${fmtInt(ctx.flight.altitude_m)} m (${fmtInt(ctx.flight.altitude_m * M_TO_FT)} ft) · σ = ${fmt(s.sigma, 3)}`, accent: 'lift' },
              { label: 'نسبة الكثافة في يوم حار (+30°C ISA+30)', sym: 'σ_hot', value: fmt(sigmaHot, 3), accent: 'warn' },
              { label: 'تضخم الدحرجة الأرضية بالارتفاع وحده مقارنة بسطح البحر', sym: '× Alt', value: `${fmt(ratioAltVsSL, 2)}×` },
              { label: 'مسافة الدحرجة في يوم قياسي عند هذا الارتفاع (S_G)', sym: 'S_G (ISA)', value: `${fmtInt(s.sG)} m (${fmtInt(s.sG * M_TO_FT)} ft)`, accent: 'thrust' },
              { label: 'مسافة الدحرجة في يوم حار (+30°C)', sym: 'S_G (+30°C)', value: `${fmtInt(sG_hot)} m (${fmtInt(sG_hot * M_TO_FT)} ft)`, accent: 'danger' },
              { label: 'المسافة الكلية فوق 50 ft في يوم حار (+30°C)', sym: 'S_TOT (+30°C)', value: `${fmtInt(sTOT_hot)} m (${fmtInt(sTOT_hot * M_TO_FT)} ft)`, accent: 'danger' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي الثاني: حساسية ارتفاع المطار والحمولة والوقود على الإقلاع (Hot-High & Weight Sensitivity Lab)',
      intro: 'ارفع ارتفاع المطار حتى مطار كيتو (2,813 m) أو 3,048 m (10,000 ft)، وزِد كتلة الحمولة والوقود أو عدّل باع الجناح لمشاهدة التضاعف الفوري في مسافة الإقلاع والحاجة إلى طول مدرج أطول.',
      params: [
        { key: 'altitude_m', label: 'ارتفاع المطار عن سطح البحر (Airport Elevation)', symbol: 'h_field', unit: 'm', min: 0, max: 4000, step: 100, decimals: 0 },
        { key: 'payload_mass_kg', label: 'كتلة الحمولة والركاب (Payload Mass)', symbol: 'm_pay', unit: 'kg', min: 50, max: 600, step: 10, decimals: 0 },
        { key: 'fuel_mass_kg', label: 'كتلة الوقود المحمّل (Fuel Mass)', symbol: 'm_fuel', unit: 'kg', min: 20, max: 350, step: 10, decimals: 0 },
        { key: 'span_m', label: 'باع الجناح (Wing Span)', symbol: 'b', unit: 'm', min: 8.0, max: 18.0, step: 0.2, decimals: 2 },
      ],
    },
    {
      type: 'results',
      title: 'ملخص حساسية المطار المرتفع والوزن (Field Elevation & Weight Impact)',
      metrics: [
        { label: 'كثافة الهواء بالمطار (ρ)', symbol: 'ρ', unit: 'kg/m³', digits: 3, value: (ctx) => ctx.output.atmosphere.rho },
        { label: 'القدرة الفعالة بالارتفاع (P_avail)', symbol: 'P_avail', unit: 'kW', digits: 1, accent: 'thrust', value: (ctx) => ctx.output.p_avail_w / 1000 },
        { label: 'نسبة الدفع إلى الوزن بالتسلق (T/W)', symbol: 'T/W', digits: 3, value: (ctx) => computeTakeOffSnapshot(ctx).tAvg / computeTakeOffSnapshot(ctx).W },
        { label: 'المسافة الكلية للإقلاع (S_TOT)', symbol: 'S_TOT', unit: 'ft', digits: 0, accent: 'danger', value: (ctx) => computeTakeOffSnapshot(ctx).sTOT * M_TO_FT },
      ],
    },
    {
      type: 'chart',
      chart: 'atmosphere',
      title: 'تغير كثافة الهواء والقدرة المتاحة مع الارتفاع (Atmosphere & Density Profile)',
      caption: 'مقارنة تراجع نسبة الكثافة σ مع الارتفاع، وهو السبب المباشر لتضاعف مسافة الإقلاع في المطارات المرتفعة.',
    },

    // =========================================================================
    // 18.4 DATABASE
    // =========================================================================
    {
      type: 'heading',
      text: '18.4 قاعدة بيانات أداء الإقلاع لطائرات مرجعية (Take-Off Performance Database)',
      sub: 'مقارنة شاملة لأوزان الإقلاع، الدفع/القدرة، الدحرجة الأرضية، والمسافة الكلية فوق عائق 50 ft أو طول المدرج المتوازن BFL',
    },
    {
      type: 'table',
      caption: 'الجدول 18-7: بيانات الإقلاع المرجعية لطائرات الطيران العام والنقل الخفيف (عند مستوى سطح البحر والوزن الأقصى MTOW)',
      headers: ['الطائرة (Aircraft)', 'الفئة (Category)', 'وزن الإقلاع MTOW', 'القدرة / الدفع (Power / Thrust)', 'الدحرجة الأرضية (S_G)', 'المسافة فوق 50 ft أو S_BFL'],
      rows: [
        ['Cessna 152', 'أحادية المحرك (Single-Engine GA)', '1,670 lbf (757 kg)', '110 BHP', '725 ft (221 m)', '1,340 ft (408 m) فوق 50 ft'],
        ['Cessna 172 Skyhawk', 'أحادية المحرك (Single-Engine GA)', '2,300 lbf (1,043 kg)', '150 BHP', '805 ft (245 m)', '1,440 ft (439 m) فوق 50 ft'],
        ['Cirrus SR22', 'أحادية المحرك (Single-Engine GA)', '3,400 lbf (1,542 kg)', '310 BHP', '1,028 ft (313 m)', '1,594 ft (486 m) فوق 50 ft'],
        ['Beechcraft Baron 55', 'متعددة المحركات (Twin-Engine GA)', '5,100 lbf (2,313 kg)', '2 × 260 BHP', '1,017 ft (310 m)', '2,119 ft (646 m) فوق 50 ft'],
        ['Beechcraft King Air C90', 'محركان توربومروحي (Twin Turboprop)', '10,100 lbf (4,581 kg)', '2 × 550 SHP', '—', '3,498 ft (1,066 m) S_BFL'],
        ['Piper Seneca II', 'متعددة المحركات (Twin-Engine GA)', '4,570 lbf (2,073 kg)', '2 × 200 BHP', '—', '2,520 ft (768 m) S_BFL'],
        ['Embraer EMB-110 Bandeirante', 'طائرة نقل إقليمية (Commuter Turboprop)', '12,500 lbf (5,670 kg)', '2 × 750 SHP', '1,245 ft (379 m)', '1,770 ft (539 m) فوق 50 ft'],
      ],
    },
    {
      type: 'callout',
      tone: 'success',
      title: 'القاعدة الهندسية لاختيار المنهجية (Method Selection Rule)',
      html: 'استخدم <strong>طريقة متوسط التسارع عند V<sub>R</sub>/√2</strong> للتحقق السريع والتحجيم الأولي؛ وانتقل إلى <strong>التكامل العددي المتدرج (Δt ≤ 0.25 s)</strong> بمجرد توفر منحنيات دفع المروحة أو التوربين الكاملة (الفصلان 14 و15). أما للطائرات متعددة المحركات الخاضعة للاعتماد التجاري، فاحسب <strong>طول المدرج المتوازن S<sub>BFL</sub></strong> وتحقق منه عند أقصى وزن وفي أسوأ ظروف الارتفاع والحرارة (+30°C).',
    },

    // =========================================================================
    // QUIZZES (5)
    // =========================================================================
    {
      type: 'quiz',
      question: '1. عند استخدام طريقة متوسط التسارع العام (General Average Acceleration Method) لحساب مسافة الدحرجة الأرضية S_G، ما السرعة المرجعية التي تُقاس عندها قوى الدفع والرفع والمقاومة؟',
      options: [
        'السرعة الوسطية الحسابية 0.5 V_R',
        'السرعة الفعالة V_R / √2 ≈ 0.707 V_R',
        'سرعة الانفصال الكاملة V_LOF = 1.1 V_S1',
        'سرعة التسلق الأولي V_2 = 1.2 V_S1',
      ],
      answer: 1,
      explain: 'لأن القوى الديناميكية الهوائية (الرفع والمقاومة) تتناسب طردياً مع V²، فإن القيمة المتوسطة للتسارع عبر مسافة الدحرجة تتحقق رياضياً عند V_R / √2 ≈ 0.707 V_R (المعادلة 18-20).',
    },
    {
      type: 'quiz',
      question: '2. ما الفرق الرئيسي بين عدة الهبوط ثلاثية العجلات (Tricycle Gear) والطائرة ذات العجلة الذيلية (Taildragger) أثناء الدحرجة الأرضية؟',
      options: [
        'الطائرة ثلاثية العجلات تبدأ بزاوية هجوم مرتفعة ثم تخفض أنفها عند 0.35 V_S1',
        'طائرة العجلة الذيلية تبدأ بزاوية هجوم مرتفعة (3-Point) ثم ترفع عجلة الذيل إلى وضعية نقطتين منخفضة المقاومة (2-Point Low-AOA)',
        'كلاهما يحافظ على نفس زاوية الهجوم المرتفعة طوال الدحرجة حتى V_LOF',
        'العجلة الذيلية تلغي تأثير الأرض بالكامل طوال الإقلاع',
      ],
      answer: 1,
      explain: 'تبدأ طائرة العجلة الذيلية بوضعية 3 نقاط عالية زاوية الهجوم (مقاومة مستحثة أعلى)، وعند V/V_S ≈ 0.25–0.50 يرفع الطيار الذيل لتنتقل إلى وضعية نقطتين منخفضة المقاومة لتسريع الدحرجة.',
    },
    {
      type: 'quiz',
      question: '3. كيف يؤثر ارتفاع العائق التنظيمي (Obstacle Height) بين لوائح الطيران العام 14 CFR Part 23 ولوائح النقل التجاري 14 CFR Part 25؟',
      options: [
        'Part 23 يشترط 35 ft وPart 25 يشترط 50 ft',
        'كلاهما يشترط 100 ft فوق المدرج',
        'Part 23 والطائرات العسكرية تشترط 50 ft (15.24 m)، بينما Part 25 التجاري يشترط 35 ft (10.67 m)',
        'لا يدخل ارتفاع العائق في حساب مسافة الإقلاع الكلية S_TOT',
      ],
      answer: 2,
      explain: 'تُقاس مسافة الإقلاع الكلية S_TOT في Part 23 والطيران العسكري فوق عائق ارتفاعه 50 ft (15.24 m)، وفي Part 25 لطائرات النقل التجاري فوق عائق ارتفاعه 35 ft (10.67 m).',
    },
    {
      type: 'quiz',
      question: '4. ما المقصود بطول المدرج المتوازن (Balanced Field Length, BFL) عند سرعة القرار V_1 في الطائرات متعددة المحركات؟',
      options: [
        'تساوي مسافة الإقلاع بمحرك معطّل (OEI) مع مسافة التسارع-التوقف (Accelerate-Stop Distance) عند فشل المحرك قبيل V_1',
        'تساوي مسافة الإقلاع مع مسافة الهبوط الكلية عند سطح البحر',
        'أن تكون مسافة الدحرجة مساوية لمسافة التسلق فوق 50 ft',
        'أقصى مدرج مسموح به دون الحاجة لمكابح العجلات',
      ],
      answer: 0,
      explain: 'سرعة القرار V_1 هي السرعة الفريدة التي يتساوى عندها طول المدرج اللازم لمواصلة الإقلاع بمحرك معطّل (OEI) مع طول المدرج اللازم لإجهاض الإقلاع والتوقف التام.',
    },
    {
      type: 'quiz',
      question: '5. وفق دراسات الحساسية في القسم 18.3.6 على Cirrus SR22، ما تأثير تشغيل الطائرة عند ارتفاع 10,000 ft في يوم حار (+30°C) مقارنة بيوم قياسي عند سطح البحر؟',
      options: [
        'تزداد مسافة الإقلاع بنحو 15% فقط',
        'تتضاعف المسافة في اليوم القياسي (2×)، وتصل إلى نحو 2.7× في اليوم الحار (+30°C)',
        'تنخفض مسافة الإقلاع بسبب انخفاض مقاومة الهواء',
        'تتأثر مسافة التدوير S_ROT فقط دون الدحرجة الأرضية',
      ],
      answer: 1,
      explain: 'يؤدي انخفاض الكثافة عند 10,000 ft مع +30°C إلى هبوط حاد في قدرة المحرك وارتفاع السرعة الحقيقية اللازمة للانفصال، فتتضاعف S_TOT بنحو 2× عند 10,000 ft قياسي وتقفز إلى 2.7× في اليوم الحار.',
    },

    // =========================================================================
    // SUMMARY
    // =========================================================================
    {
      type: 'summary',
      points: [
        'ينقسم الإقلاع (Take-Off) إلى أربع مراحل: الدحرجة الأرضية (S_G)، التدوير (S_ROT خلال 1–3 ثوانٍ)، الانتقال الدائري (S_TR بنصف قطر R)، والتسلق فوق العائق (S_C لبلوغ 50 ft في Part 23 أو 35 ft في Part 25).',
        'تُضبط السرعات التنظيمية الحرجة V_S1 وV_MC وV_1 وV_R وV_MU وV_LOF ≈ 1.1 V_S1 وV_TR ≈ 1.15 V_S1 وV_2 ≥ max(1.2 V_S1, 1.1 V_MC) لضمان هوامش الأمان ضد الانهيار وفقدان التحكم.',
        'يحكم معادلة الدحرجة الأرضية توازن الدفع والمقاومة الهوائية في تأثير الأرض (Φ_D, Φ_L) واحتكاك الإطارات μ(W cos γ − L) ومركبة ميل المدرج W sin γ.',
        'تطابق طريقة متوسط التسارع عند V_R/√2 نتائج التكامل العددي المتدرج (Δt ≤ 0.25 s) في حدود 2–3%، كما تتحقق معادلة تورينبيك من طول المدرج المتوازن S_BFL لطائرات المحركات المتعددة بدقة هندسية عالية.',
        'تُمثل الأيام الحارة (+30°C) والمطارات المرتفعة (مثل 9,228 ft في كيتو أو 10,000 ft) والمدارج الصاعدة (+3°) والوزن الإضافي أكبر مهددات مسافة الإقلاع، إذ قد تضاعف S_TOT إلى 2.7× قيمة سطح البحر.',
      ],
    },
  ],
};
