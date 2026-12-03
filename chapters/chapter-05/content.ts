import type { ChapterDefinition, LiveContext } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';

interface LiveStructuralSnapshot {
  // Loads & safety factors (5.1.2)
  wN: number;
  wLbf: number;
  nLimit: number;
  nUlt: number;
  lLimitN: number;
  lUltN: number;
  lLimitLbf: number;
  lUltLbf: number;
  nCurrent: number;

  // Materials & weights (5.2)
  mEmptyKg: number;
  mTotKg: number;
  mWingKg: number;
  mFusKg: number;
  mTailKg: number;
  structuralSharePct: number;
  estAl2024MassKg: number;
  estCfrpMassKg: number;
  estFiberglassMassKg: number;
  estWoodMassKg: number;

  // Idealized spar cap Eq. (5-1) & wing thickness (5.3.2)
  bM: number;
  cRootM: number;
  tcRatio: number;
  tRootM: number;
  hSparHalfM: number;
  yCpM: number;
  mRootUltNm: number;
  dSparCapAlMm: number;
  dSparCapDoubleThickMm: number;
  aSparCapMm2: number;

  // Main spar vs aft shear-web split & chordwise force (5.3.2)
  vMainSparUltN: number;
  vAftWebUltN: number;
  fChordN: number;
  chordModeLabel: string;

  // Symmetric vs Asymmetric §23.349(a)(2) (Fig. 5-23)
  rSymLimitN: number;
  rAsymLimitN: number;
  rSymUltN: number;
  rAsymUltN: number;

  // Pressurized fuselage hoop & tangential stresses (5.3.4, Fig. 5-30)
  altFt: number;
  pAmbPsi: number;
  pCabinPsi: number;
  deltaPPsi: number;
  deltaPPa: number;
  rFusM: number;
  tSkinM: number;
  sigmaHoopMPa: number;
  sigmaTanMPa: number;
  fDoorN: number;
  fDoorLbf: number;
}

function computeStructuralSnapshot(ctx: LiveContext): LiveStructuralSnapshot {
  const N_TO_LBF = 0.22480894;
  const M_TO_FT = 3.2808399;
  const PA_TO_PSI = 0.00014503774;
  const DEG_TO_RAD = Math.PI / 180;

  const wN = Math.max(ctx.output.weights.weight_n, 100);
  const wLbf = wN * N_TO_LBF;
  const nUlt = ctx.config.ult_load_factor;
  const nLimit = nUlt / 1.5;
  const lLimitN = nLimit * wN;
  const lUltN = nUlt * wN;
  const lLimitLbf = lLimitN * N_TO_LBF;
  const lUltLbf = lUltN * N_TO_LBF;
  const nCurrent = ctx.derived.loadFactor;

  const mEmptyKg = ctx.output.weights.m_empty_kg;
  const mTotKg = Math.max(ctx.output.weights.m_tot_kg, 1);
  const mWingKg = ctx.output.weights.m_wing_kg;
  const mFusKg = ctx.output.weights.m_fuselage_kg;
  const mTailKg = ctx.output.weights.m_tail_kg;
  const structuralMass = mWingKg + mFusKg + mTailKg;
  const structuralSharePct = (structuralMass / mTotKg) * 100;

  // Normalize structural airframe weight against MATERIAL_FACTORS (Al=1.0, CFRP=0.85, FG=0.93, Wood=1.10)
  const matFactorMap: Record<string, number> = {
    aluminum: 1.0,
    cfrp: 0.85,
    fiberglass: 0.93,
    wood_fabric: 1.1,
  };
  const currentMatFactor = matFactorMap[ctx.config.material] ?? 1.0;
  const baseAlStructKg = structuralMass / currentMatFactor;
  const estAl2024MassKg = baseAlStructKg * 1.0;
  const estCfrpMassKg = baseAlStructKg * 0.85;
  const estFiberglassMassKg = baseAlStructKg * 0.93;
  const estWoodMassKg = baseAlStructKg * 1.1;

  // Idealized Spar Cap Eq. (5-1)
  const bM = Math.max(ctx.config.span_m, 1);
  const cRootM = Math.max(ctx.output.wing.c_r, 0.3);
  const tcRatio = Math.max(ctx.config.thickness_ratio, 0.04);
  const tRootM = cRootM * tcRatio;
  // Effective structural spar depth 2h ~ 0.80 * t_root => h ~ 0.40 * t_root
  const hSparHalfM = 0.4 * tRootM;
  const lam = ctx.config.taper_ratio;
  const yCpM = (bM / 6) * ((1 + 2 * lam) / (1 + lam));
  const mRootUltNm = 0.5 * lUltN * yCpM;
  // 2024-T3 yield tensile strength F_ty = 47 ksi = 324.05 MPa (Table 5-4)
  const sigmaY2024Pa = 47000 / PA_TO_PSI;
  const dSparCapM = Math.sqrt((2 * mRootUltNm) / (Math.PI * hSparHalfM * sigmaY2024Pa));
  const dSparCapAlMm = dSparCapM * 1000;
  const dSparCapDoubleThickMm = dSparCapAlMm * Math.SQRT1_2; // 0.707 * D1
  const aSparCapMm2 = 0.25 * Math.PI * dSparCapAlMm * dSparCapAlMm;

  // Main Spar (65%) vs Aft Shear-Web (35%) & Chordwise force projection (Section 5.3.2)
  const halfWingUltShearN = 0.5 * lUltN;
  const vMainSparUltN = 0.65 * halfWingUltShearN;
  const vAftWebUltN = 0.35 * halfWingUltShearN;
  const alphaRad = ctx.flight.alpha_deg * DEG_TO_RAD;
  const fChordN =
    ctx.output.drag_n * Math.cos(alphaRad) - ctx.output.lift_n * Math.sin(alphaRad);
  const chordModeLabel =
    fChordN >= 0
      ? 'انضغاط على التثبيت الخلفي (Aft Attachment in Compression)'
      : 'سحب للأمام (Forward Tip Pull / High-AOA Lift Projection)';

  // Symmetric vs Asymmetric 14 CFR §23.349(a)(2) (Fig. 5-23 ratio 5520 / 3807 = 1.45)
  const rSymLimitN = 0.5 * lLimitN;
  const rAsymLimitN = 1.45 * rSymLimitN;
  const rSymUltN = 0.5 * lUltN;
  const rAsymUltN = 1.45 * rSymUltN;

  // Cabin Pressurization (Section 5.3.4(3), Fig. 5-29 & Fig. 5-30)
  const altFt = ctx.flight.altitude_m * M_TO_FT;
  const pAmbPsi = ctx.output.atmosphere.P_Pa * PA_TO_PSI;
  // Standard cabin schedule: sea level = 14.7 psi; max cabin altitude equivalent 8,000 ft (~10.91 psi); capped at 8.0 psi diff
  const pCabinMinPsi = 10.91; // 8,000 ft ISA
  const targetCabinPsi =
    altFt <= 8000
      ? pAmbPsi
      : Math.max(pCabinMinPsi, Math.min(14.7, pAmbPsi + 8.0));
  const deltaPPsi = Math.min(8.0, Math.max(0, targetCabinPsi - pAmbPsi));
  const deltaPPa = deltaPPsi / PA_TO_PSI;
  const rFusM = Math.max(ctx.config.fuselage_diameter_m * 0.5, 0.25);
  const tSkinM = 0.00102; // 0.040 in aluminum sheet (Table 5-5)
  const sigmaHoopMPa = (deltaPPa * rFusM) / tSkinM / 1e6;
  const sigmaTanMPa = 0.5 * sigmaHoopMPa;
  // Typical Type A Door 42 in x 72 in = 3024 in^2 = 1.95096 m^2
  const aDoorIn2 = 42 * 72;
  const fDoorLbf = deltaPPsi * aDoorIn2;
  const fDoorN = fDoorLbf / N_TO_LBF;

  return {
    wN,
    wLbf,
    nLimit,
    nUlt,
    lLimitN,
    lUltN,
    lLimitLbf,
    lUltLbf,
    nCurrent,
    mEmptyKg,
    mTotKg,
    mWingKg,
    mFusKg,
    mTailKg,
    structuralSharePct,
    estAl2024MassKg,
    estCfrpMassKg,
    estFiberglassMassKg,
    estWoodMassKg,
    bM,
    cRootM,
    tcRatio,
    tRootM,
    hSparHalfM,
    yCpM,
    mRootUltNm,
    dSparCapAlMm,
    dSparCapDoubleThickMm,
    aSparCapMm2,
    vMainSparUltN,
    vAftWebUltN,
    fChordN,
    chordModeLabel,
    rSymLimitN,
    rAsymLimitN,
    rSymUltN,
    rAsymUltN,
    altFt,
    pAmbPsi,
    pCabinPsi: targetCabinPsi,
    deltaPPsi,
    deltaPPa,
    rFusM,
    tSkinM,
    sigmaHoopMPa,
    sigmaTanMPa,
    fDoorN,
    fDoorLbf,
  };
}

export const chapter: ChapterDefinition = {
  id: 'chapter-05',
  number: 5,
  part: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  partLabel: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  kicker: 'الفصل الخامس · التخطيط الهيكلي للطائرة (Aircraft Structural Layout)',
  title: 'التخطيط الهيكلي للطائرة (Aircraft Structural Layout)',
  subtitle:
    'كيف ينقل هيكل الطائرة أحمال الهواء والقصور الذاتي والتشغيل بأمان وأقل وزن؟ من خصائص سبائك الألومنيوم والصلب والتيتانيوم والمركبات وطرق تصنيعها، إلى تصميم عوارض الجناح والأضلاع، وتكوين الذيل والجسم المضغوط.',
  readingMinutes: 35,
  objectives: [
    'التمييز بين أنواع الأحمال الثلاثة (الهوائية والقصور الذاتي والتشغيلية) وبين الحمل الحدي (Limit Load) والحمل الأقصى (Ultimate Load = 1.5 × Limit Load).',
    'تفسير الأسس الإحصائية لخصائص المواد (Typical, S-Basis, B-Basis, A-Basis) من دليل MMPDS ومقارنة سبائك الألومنيوم (2024, 6061, 7075) والصلب (4130 Chromoly, 4340) والتيتانيوم (Ti-6Al-4V) والمواد المركبة (FRPs/CRPs).',
    'التعرف على طرق التصنيع والربط (السباكة، التشكيل بالثني البسيط والمركب، البثق، الحدادة، اللحام، البرشمة العادية والعمياء، والمسامير الملولبة) ومبادئ البناء الأحادي وشبه الأحادي (Monocoque vs. Semimonocoque).',
    'تطبيق معادلة قطر غطاء العارضة (Spar Cap Diameter Eq. 5-1) وفهم دور العارضة الرئيسية وجدار القص الخلفي والأضلاع ونقاط تثبيت الجناح والأحمال غير المتماثلة (14 CFR §23.349).',
    'تحليل الهياكل غير التقليدية للذيل (T-Tail, V-Tail, H-Tail) ومبادئ بناء الجسم التقليدي والمركب وإجهادات انضغاط المقصورة (Hoop & Tangential Stresses).',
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
    h_span_m: 3.45,
    h_arm_m: 4.45,
    v_area_m2: 1.73,
    v_span_m: 1.5,
    ult_load_factor: 5.7,
    payload_mass_kg: 270,
    fuel_mass_kg: 144.2,
    altitude_m: 3000,
    airspeed_ms: 63.0,
    alpha_deg: 2.5,
  },
  scene: {
    overlays: {
      forceVectors: true,
      axes: true,
      liftRibbon: true,
      cgNp: true,
      vlmPanels: false,
    },
    focus: 'wing',
    cameraPreset: 'perspective',
  },
  blocks: [
    // =========================================================================
    // 5.1 INTRODUCTION & 5.1.2 LOADS
    // =========================================================================
    {
      type: 'heading',
      text: '5.1 مقدمة (Introduction)',
      sub: 'التخطيط الهيكلي هو الأساس الذي تستند إليه جميع متطلبات التصميم؛ قد لا يصنع وحده طائرة ناجحة، لكنه قادر على إفشال البرنامج بالكامل.',
    },
    {
      type: 'prose',
      html: `<p>يمثل <strong>التخطيط الهيكلي لهيكل الطائرة (Airframe Structural Layout)</strong> الأساس المادي الذي تقوم عليه بقية متطلبات التصميم. إن سوء تخطيط مسارات الأحمال (Load Paths) — مثلاً في جسم مضغوط (Pressurized Fuselage) — قد يسبب تشوهات هيكلية خطيرة تجعل الحفاظ على فرق الضغط المعلن مستحيلاً، مما قد يفرض إعادة تصميم جذرية تهدد الاستقرار المالي للبرنامج. وعلى العكس، حتى الهيكل المثالي لن يضمن النجاح إن كان يخفي قصوراً إيروديناميكياً أو ضعفاً في الدفع: فالهيكل وحده لا يصنع نجاح الطائرة، لكنه بالتأكيد قد يدمر جدوى المشروع.</p>
<p><strong>ملاحظة التحويل إلى النظام الدولي (SI Unit Conversions):</strong> ترد خصائص المواد في الجداول المرجعية للكتاب بالنظام الإمبراطوري (UK System) وتُحول إلى النظام الدولي (SI) وفق المعاملات الدقيقة:</p>
<ul>
  <li>لتحويل $\\text{psi}$ إلى غيغاباسكال ($\\text{GPa}$): اقسم على $145,037.73773$ (أو اضرب $\\text{GPa}$ في $145,037.73773$ للعودة إلى $\\text{psi}$، علماً أن $1\\ \\text{ksi} = 1,000\\ \\text{psi}$).</li>
  <li>لتحويل $\\text{psi}$ إلى ميغاباسكال ($\\text{MPa}$): اقسم على $145.03773773$ (حيث $1\\ \\text{ksi} \\approx 6.8948\\ \\text{MPa}$).</li>
  <li>لتحويل الكثافة الوزنية $\\text{lb}_f/\\text{in}^3$ إلى الكثافة النوعية أو $\\text{g/cm}^3$: اضرب في $27.7334934$ (القيمة المعيارية المذكورة في النص؛ ودقيقاً $27.6799\\ \\text{g/cm}^3$، مثال: $0.100\\ \\text{lb}_f/\\text{in}^3 \\approx 2.77\\ \\text{g/cm}^3$ للألومنيوم).</li>
</ul>`,
    },
    {
      type: 'heading',
      text: '5.1.2 ملاحظات حول أحمال الطائرة (Notes on Aircraft Loads)',
      sub: 'الأحمال الهوائية، أحمال القصور الذاتي، والأحمال التشغيلية — والفرق الحاسم بين الحمل الحدي (Limit) والحمل الأقصى (Ultimate).',
    },
    {
      type: 'prose',
      html: `<p>تُصمم الطائرات لمقاومة ثلاثة أنواع رئيسية من الأحمال:</p>
<ol>
  <li><strong>الأحمال الهوائية (Aerodynamic Loads / Airloads):</strong> هي القوى والعزوم الناشئة عن عدم تماثل توزيع الضغط على سطح الطائرة (الرفع Lift، الكبح Drag، عزم الالتواء Torsion، وعزم الانحناء Bending). يحدد مقدارها الإجمالي لوائح سلطات الطيران (مثل 14 CFR Part 23 و Part 25)، بينما تعتمد القيم المحلية على الهندسة: فطائرة ذات نسبة استطالة أعلى (Higher $AR$) ونسبة استدقاق أقل (Lower $TR / \\lambda$) تولد عزم انحناء أكبر من نظيرتها بنفس الوزن والمساحة.</li>
  <li><strong>أحمال القصور الذاتي (Inertia Loads):</strong> القوى والعزوم الناتجة عن تعريض مكونات الطائرة للتسارع (Acceleration). فالبطارية مثلاً لا تتعرض لأي أحمال هوائية، ولكن هيكل تثبيتها يجب أن يتحمل قوى التسارع الناتجة عن معاملات الحمل؛ أما المحركات فتتعرض للأحمال الهوائية والقصور الذاتي معاً.</li>
  <li><strong>الأحمال التشغيلية (Operational Loads):</strong> أحمال ناتجة عن استخدام الطائرة اليومي مثل أحمال مفاصل الأبواب والأقفال، وأحمال أرضية المقصورة، وأحمال السير بالقدم على الجناح (Wing Step-On Loads)، وهي غالباً ما تسبب التآكل والبلى الميكانيكي (Wear and Tear).</li>
</ol>
<p>ويجب التمييز بدقة بين مفهومين أساسيين: <strong>الحمل الحدي (Limit Load)</strong> وهو الحد الذي تتشوه الطائرة دونه تشوهاً مرناً فقط (Elastic Deformation) فتعود لشكلها الأصلي عند زوال الحمل؛ و<strong>الحمل الأقصى (Ultimate Load)</strong> ويساوي <strong>$1.5 \\times$ الحمل الحدي ($1.5\\times\\text{Limit Load}$)</strong> وهو الحد الذي قد ينهار فوقه الهيكل، بينما يُسمح بين الحدين بتشوه لدن دائم (Plastic Deformation) دون انهيار. إن التصميم بقوة تفوق المطلوب يجعل الطائرة «مفرطة التصميم هيكلياً» (Structurally Overdesigned) وتحمل وزناً ميتاً على حساب الحمولة المفيدة، في حين أن التطرف في خفض الوزن دون فحص دوري يؤدي لمشاكل شيخوخة خطيرة لاحقاً.</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-loads-limit-ult',
        title: 'الحمل الحدي والحمل الأقصى ومعامل الحمل التصميمي (Limit vs. Ultimate Load)',
        tex: String.raw`n_{\text{ult}} = 1.5\,n_{\text{limit}}, \qquad L_{\text{limit}} = n_{\text{limit}}\,W, \qquad L_{\text{ult}} = 1.5\,L_{\text{limit}} = n_{\text{ult}}\,W`,
        vars: [
          { sym: 'n_{\\text{limit}}', name: 'معامل الحمل الحدي المسموح مرنياً (Limit Load Factor)', unit: 'g' },
          { sym: 'n_{\\text{ult}}', name: 'معامل الحمل الأقصى قبل الانهيار (Ultimate Load Factor)', unit: 'g' },
          { sym: 'W', name: 'الوزن الكلي للطائرة (Aircraft Total Weight)', unit: 'N (lbf)' },
          { sym: 'L_{\\text{limit}}', name: 'قوة الرفع عند الحمل الحدي (Limit Lift Load)', unit: 'N (lbf)' },
          { sym: 'L_{\\text{ult}}', name: 'قوة الرفع عند الحمل الأقصى (Ultimate Design Load)', unit: 'N (lbf)' },
        ],
        note: 'لفئة الطيران العادي (Normal Category, 14 CFR §23): يكون الحمل الحدي $+3.8\\ g$ فيصبح الحمل الأقصى $1.5 \\times 3.8 = 5.7\\ g$. راقب في المختبر التالي تأثير تغير $n_{\\text{ult}}$ على وزن الجناح وعزم الانحناء.',
        live: (ctx) => {
          const s = computeStructuralSnapshot(ctx);
          return {
            substitution: String.raw`n_{\text{limit}} = \frac{${fmt(s.nUlt, 2)}}{1.5} = ${fmt(s.nLimit, 2)}\ g, \qquad L_{\text{ult}} = ${fmt(s.nUlt, 2)} \times ${fmtInt(s.wN)} = ${fmtInt(s.lUltN)}\ \text{N}`,
            rows: [
              { label: 'معامل الحمل الحدي (Limit Load Factor)', sym: 'n_{\\text{limit}}', value: fmt(s.nLimit, 2), unit: 'g', accent: 'accent' },
              { label: 'معامل الحمل الأقصى (Ultimate Load Factor)', sym: 'n_{\\text{ult}}', value: fmt(s.nUlt, 2), unit: 'g', accent: 'danger' },
              { label: 'الرفع عند الحمل الحدي (Limit Lift Force)', sym: 'L_{\\text{limit}}', value: `${fmtInt(s.lLimitN)} (${fmtInt(s.lLimitLbf)} lbf)`, unit: 'N', accent: 'lift' },
              { label: 'الرفع عند الحمل الأقصى (Ultimate Lift Force)', sym: 'L_{\\text{ult}}', value: `${fmtInt(s.lUltN)} (${fmtInt(s.lUltLbf)} lbf)`, unit: 'N', accent: 'weight' },
              { label: 'نسبة الوزن الهيكلي من الكلي (Structural Mass Share)', sym: 'm_{\\text{struct}}/m_0', value: fmt(s.structuralSharePct, 1), unit: '%' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر 1: أحمال الطيران ومعامل الحمل والوزن الهيكلي (Aircraft Loads & Structural Weight Lab)',
      intro: 'جرّب تغيير معامل الحمل الأقصى ($n_{\\text{ult}}$) وكتلة الحمولة والوقود والسرعة لملاحظة كيف يتصاعد الحمل التصميمي للهيكل والكتلة الفارغة ككرة ثلج (Weight Snowball Effect).',
      params: [
        { key: 'ult_load_factor', label: 'معامل الحمل الأقصى (Ultimate Load Factor)', symbol: 'n_{\\text{ult}}', unit: 'g', min: 2.5, max: 9.0, step: 0.1, decimals: 1, hint: '3.8×1.5=5.7 للطيران العادي (Normal)، 4.4×1.5=6.6 للخدمي (Utility)، 6.0×1.5=9.0 للاستعراضي.' },
        { key: 'payload_mass_kg', label: 'كتلة الحمولة الصافية (Payload Mass)', symbol: 'm_{\\text{pay}}', unit: 'kg', min: 0, max: 800, step: 10, decimals: 0 },
        { key: 'fuel_mass_kg', label: 'كتلة الوقود (Fuel Mass)', symbol: 'm_{\\text{fuel}}', unit: 'kg', min: 0, max: 400, step: 5, decimals: 0 },
        { key: 'airspeed_ms', label: 'سرعة الطيران (True Airspeed)', symbol: 'V_\\infty', unit: 'm/s', min: 20, max: 140, step: 1, decimals: 1 },
      ],
      note: 'انتبه لارتباط كتلة الجناح $m_{\\text{wing}}$ طردياً بمعامل الحمل $(n_{\\text{ult}} W)^{0.49}$ في حلّال الأوزان المقترن.',
    },
    {
      type: 'results',
      title: 'ملخص الأوزان الهيكلية والأحمال الحية (Live Structural Mass & Load Summary)',
      metrics: [
        { label: 'كتلة الجناح (Wing Mass)', symbol: 'm_{\\text{wing}}', unit: 'kg', digits: 1, accent: 'weight', value: (ctx) => ctx.output.weights.m_wing_kg },
        { label: 'كتلة الجسم (Fuselage Mass)', symbol: 'm_{\\text{fus}}', unit: 'kg', digits: 1, accent: 'weight', value: (ctx) => ctx.output.weights.m_fuselage_kg },
        { label: 'كتلة الذيل (Tail Mass)', symbol: 'm_{\\text{tail}}', unit: 'kg', digits: 1, accent: 'weight', value: (ctx) => ctx.output.weights.m_tail_kg },
        { label: 'الكتلة الفارغة (Empty Mass)', symbol: 'm_{\\text{empty}}', unit: 'kg', digits: 1, accent: 'accent', value: (ctx) => ctx.output.weights.m_empty_kg },
        { label: 'الوزن الإقلاعي الكلي (Gross Mass)', symbol: 'm_{\\text{tot}}', unit: 'kg', digits: 1, accent: 'lift', value: (ctx) => ctx.output.weights.m_tot_kg },
        { label: 'معامل الحمل الآني (Current Load Factor)', symbol: 'n', unit: 'g', digits: 2, accent: 'thrust', value: (ctx) => ctx.derived.loadFactor },
      ],
    },

    // =========================================================================
    // 5.2 AIRCRAFT FABRICATION AND MATERIALS
    // =========================================================================
    {
      type: 'heading',
      text: '5.2 تصنيع الطائرات والمواد (Aircraft Fabrication and Materials)',
      sub: 'المعايير الستة عشر لاختيار المواد، مرجع MMPDS، والأسس الإحصائية الأربعة (A, B, S, Typical Basis).',
    },
    {
      type: 'prose',
      html: `<p>يُعد اختيار المادة الإنشائية قراراً استراتيجياً يؤثر في التصنيع والصيانة لعقود؛ لذا تميل المصانع إلى المواد التي أتقنتها (مثل هيمنة الألومنيوم على 65%–70% من طائرات الطيران العام و75%–80% من الطائرات التجارية والعسكرية، مع نمو مطرد للمواد المركبة مثل <em>Cirrus SR20/SR22/SF50</em> و<em>Cessna Corvalis</em> و<em>Diamond DA-40/DA-42</em>). وقبل اعتماد أي مادة جديدة، يدرس المصمم 16 محوراً رئيسياً: التوفر التجاري (Commercial Availability)، التوافق مع المواد الأخرى (Compatibility)، التآكل والتقصف (Corrosion & Embrittlement)، كلفة الاعتماد (Cost of Certification)، الخصائص الكهربائية (Electrical Characteristics)، الاستقرار البيئي (Environmental Stability)، البلى والتآكل الحبيبي (Erosion & Abrasion)، خصائص التصنيع (Fabrication)، الكلال (Fatigue)، متانة الكسر ونمو الشقوق (Fracture Toughness & Crack Growth)، قابلية الصيانة (Maintainability)، كلفة المادة (Material Costs)، قابلية الإنتاج (Producibility)، القوة السكونية مقابل الوزن (Static Strength/Weight)، الخصائص الحرارية (Thermal Characteristics)، وخصائص الاهتراء (Wear).</p>
<p><strong>5.2.1 أساسيات خصائص المواد (The Basics of Material Properties):</strong> المرجع العالمي الأوثق لخصائص السبائك في الطيران هو دليل <strong>MMPDS</strong> (بديل MIL-HDBK-5)، الذي يصنف الثقة الإحصائية للبيانات في درجة حرارة الغرفة وفق أربعة أسس (Data Basis):</p>
<ul>
  <li><strong>الأساس النموذجي (Typical Basis):</strong> متوسط حسابي لخاصية المادة دون أي ضمان إحصائي.</li>
  <li><strong>أساس المواصفة (S-Basis):</strong> قيمة معتمدة على مواصفات قياسية صناعية أو فيدرالية أو عسكرية (مثل SAE أو ASTM).</li>
  <li><strong>الأساس ب (B-Basis):</strong> يتوقع أن يساوي أو يتجاوز <strong>90%</strong> على الأقل من العينات هذه القيمة بثقة إحصائية <strong>95%</strong> (يُستخدم للأعضاء الهيكلية الفائضة Redundant Members التي تتوزع أحمالها عند العطل دون خطر كارثي).</li>
  <li><strong>الأساس أ (A-Basis):</strong> يتوقع أن يساوي أو يتجاوز <strong>99%</strong> على الأقل من العينات هذه القيمة بثقة إحصائية <strong>95%</strong> (إلزامي للأعضاء الهيكلية الحرجة التي يؤدي فشلها إلى كارثة).</li>
</ul>`,
    },
    {
      type: 'heading',
      text: '5.2.2 طرق التصنيع والربط المختلفة (Various Fabrication Methods)',
      sub: 'من السباكة والقولبة وتشكيل الصفائح والبثق والحدادة، إلى اللحام والبرشمة العادية والعمياء والمسامير الملولبة.',
    },
    {
      type: 'prose',
      html: `<p>يستعرض الفصل تسع منهجيات رئيسية للتشكيل والربط في صناعة الطائرات:</p>
<ol>
  <li><strong>السباكة (Casting):</strong> صب المعدن المنصهر في قالب يُكسر لاحقاً («قالب واحد لقطعة واحدة» One Part, One Mold). تترك المعادن المسبوكة ملدنة بالكامل (Fully Annealed) وضعيفة نسبياً، لذا <strong>يُحظر استخدامها في الهياكل الحرجة للطائرة</strong>.</li>
  <li><strong>القولبة (Molding):</strong> تستخدم قالباً مقاوماً للحرارة لإنتاج نسخ متكررة (مثل القولبة بالحقن Injection Molding لإزالة فقاعات الهواء المسببة لتركيز الإجهادات).</li>
  <li><strong>تشكيل الصفائح المعدنية (Sheet Metal Forming):</strong> تُثنى الصفائح (بسماكات 0.020–0.100 in في الطيران العام) عبر آلة الثني (Sheet Metal Brake) مع تعويض الارتداد المرن (Spring-Back). وهنا يظهر فرق جوهري (الشكل 5-1): <strong>الانثناء البسيط (Simple Surface Flex)</strong> حول محور واحد يناسب سبائك الألومنيوم (أجسام مخروطية وأجنحة مستدقة بسيطة)، أما <strong>الانثناء المركب (Compound Surface Flex)</strong> حول محورين فيُقاومه المعدن ولا يتحقق إلا بضغط هيدروليكي باهظ، وهنا تتفوق المواد المركبة.</li>
  <li><strong>البثق (Extrusions):</strong> دفع سبيكة شبه منصهرة عبر قالب هندسي لإنتاج أعمدة طويلة بمقاطع ثابتة مثل الحروف H وL (Angle Extrusion للعارضة والسترنغر) وT وU/C (C-Channel للحوامل والمفاصل) وZ، ومسارات المقاعد (Seat-Tracks، الشكل 5-2). البثق أقوى من الصفائح لانضغاط بنيته الحبيبية.</li>
  <li><strong>الحدادة (Forging):</strong> طرق المعدن (بارداً أو ساخناً) بقوى انضغاط عالية لتحسين القوة والمتانة عبر التصليد الانفعالي (Work Hardening)، وتُصنع منها دعامات معدات الهبوط (Landing Gear Struts).</li>
  <li><strong>التشغيل الآلي (Machining):</strong> إزالة المعدن بالقطع والخرط والتفريز؛ سهل في الألومنيوم والصلب منخفض الكربون (AISI 1025)، وصعب في الصلب المقسى ما لم يُشغل وهو ملدن ثم يُعالج حرارياً.</li>
  <li><strong>اللحام (Welding):</strong> صهر معدنين متطابقين لالتحام جزيئاتهما (عكس Soldering وBrazing غير الصاهرين) بالغاز أو القوس الكهربائي أو الليزر أو الشعاع الإلكتروني. شائع في هياكل المحركات ومعدات الهبوط والصلب الكرومولي 4130، لكنه قد يسبب التواءً حرارياً؛ و<strong>يُمنع لحام الألومنيوم في الأجزاء الهيكلية الحرجة</strong> لتدهور عمر الكلال (Fatigue Life).</li>
  <li><strong>الربط بالبرشمة (Joining by Riveting):</strong> البرشام ينقل قوى القص (Shear) أساساً عبر طريقتين: <strong>البرشمة بالطرق (Bucking، الشكل 5-3)</strong> في 4 خطوات (المحاذاة، الثقب وإزالة الحواف الحادة Deburring، تثبيت مشابك Cleco وإدخال البرشام، ثم الطرق بمطرقة هوائية وكتلة ارتداد Bucking-Bar لعمل التشغيل البارد للبرشام)؛ و<strong>البرشمة العمياء (Blind-Riveting، الشكل 5-4 مثل Cherrymax)</strong> عند تعذر الوصول للخلف بسحب الساق حتى تنكسر. ويوجد رأسان شائعان (الشكل 5-5): <strong>الرأس الشامل (Universal Head)</strong> الأرخص والأكثر كبحاً، و<strong>الرأس الغاطس (Counter-Sunk Head)</strong> المسطح السطح (عبر التجويف أو الـ Dimple) لخفض الكبح في الطائرات السريعة.</li>
  <li><strong>الربط بالمسامير الملولبة (Threaded Fasteners / Bolts، الشكل 5-6):</strong> مثل مسامير AN-3..AN-20 وMS-20004 وAN-173/NAS-80 ذات القوة الفائقة في الشد والقص. يجب أن يساوي طول الجزء الأملس (Grip) سماكة الألواح المربوطة أو يتجاوزها قليلاً، وأن تُشد بعزم محدد لتحميلها مسبقاً (Preload)، مع استخدام <strong>صواميل تاجية (Castellated Nuts)</strong> مؤمنة بدبابيس مشقوقة (Cotter-Pins) وحلقات مسطحة (AN960 Washers) في كافة المفاصل الحرجة كمحرك الطائرة وتثبيت الجناح ومعدات الهبوط.</li>
</ol>`,
    },
    {
      type: 'heading',
      text: '5.2.3 سبائك الألومنيوم (Aluminum Alloys) و 5.2.4 الصلب (Steel) و 5.2.5 التيتانيوم (Titanium)',
      sub: 'نظام ترقيم السبائك (Tables 5-1 & 5-2)، الكلال والتآكل الإجهادي والجلفاني، ومقارنة الخصائص الميكانيكية (Tables 5-3 إلى 5-7).',
    },
    {
      type: 'prose',
      html: `<p>تُصنف سبائك الألومنيوم (الأكثر شيوعاً في الطيران بفضل خفتها، ونسبة قوتها للوزن، وتوحيد خصائصها Isotropy ومقاومتها للتآكل عند تكسيتها بـ Alclad) وفق رقم رباعي للسبائك المطروقة (Wrought) والمسبوكة (Cast) في الجدول 5-1، متبوعاً برمز المعالجة (Temper) في الجدول 5-2. ومن أبرز عيوب الألومنيوم: <strong>عدم وجود حد كلال واضح (No Clear Endurance Limit، الشكل 5-7)</strong> حتى عند إجهادات 10,000–12,000 psi مما يفرض طيف أحمال (Load Spectrum) وفحصاً دورياً لنمو الشقوق (Safe Life)، إضافةً إلى <strong>التآكل الإجهادي (Stress Corrosion Cracking)</strong> في سبائك 7079-T6 و7075-T6 و2024-T3 (يمثل أكثر من 90% من أعطال السبائك عالية القوة)، و<strong>التآكل الجلفاني (Galvanic Corrosion)</strong> عند ملامسة الألومنيوم للصلب دون عزل وطلاء واقٍ، وانخفاض نقطة الانصهار وضعف مقاومة التحميل الساحق (Bearing Strength).</p>`,
    },
    {
      type: 'table',
      caption: 'الجدولان 5-1 و5-2: نظام تعيين سبائك الألومنيوم المطروقة والمسبوكة ورموز المعالجة الحرارية (MMPDS)',
      headers: ['مجموعة السبيكة (Wrought / Cast)', 'العنصر السبائكي الرئيسي (Major Alloying Element)', 'رمز المعالجة (Temper)', 'الوصف الهندسي للمعالجة (Temper Description)'],
      rows: [
        ['1XXX / 1XX.0', 'ألومنيوم نقي بحد أدنى 99.00%', 'F', 'حسب التصنيع (Fabricated) دون تحكم حراري أو تصليد خاص.'],
        ['2XXX / 2XX.0', 'النحاس (Copper) — مثل 2024-T3/T4', 'O', 'ملدن (Annealed) لأدنى قوة وأعلى ليونة وثبات أبعاد.'],
        ['3XXX / 4XXX', 'المنغنيز (Mn) / السيليكون (Si)', 'H', 'مصلّد بالانفعال (Strain-Hardened) للمنتجات المطروقة فقط.'],
        ['5XXX / 6XXX', 'المغنيسيوم (Mg) / المغنيسيوم+السيليكون (6061)', 'W', 'معالج بالمحلول غير مستقر (Solution Heat-Treated, يعتّق تلقائياً).'],
        ['7XXX / 8XXX', 'الزنك (Zinc) — مثل 7075-T6 / عناصر أخرى', 'T (مثل T3, T4, T6)', 'معالج حرارياً لإنتاج حالات مستقرة (T3: محلول + تشغيل بارد + تعتيق طبيعي).'],
      ],
    },
    {
      type: 'table',
      caption: 'الجدولان 5-3 و5-4 و5-6 و5-7: مقارنة شاملة لسبائك الألومنيوم والصلب والتيتانيوم (A-Basis / B-Basis, MMPDS)',
      headers: [
        'السبيكة (Alloy & Condition)',
        'الكثافة ρ (lb_f/in³ | g/cm³)',
        'معامل المرونة E (×10³ ksi | GPa)',
        'إجهاد الخضوع F_ty (ksi | MPa)',
        'الإجهاد الأقصى للشد F_tu (ksi | MPa)',
        'الإجهاد الأقصى للقص F_su (ksi | MPa)',
        'الاستخدام النموذجي في الطائرات (Typical Application)',
      ],
      rows: [
        ['Al 2024-T3 (Sheet)', '0.100 | 2.77', '10.5 | 72.4', '47 | 324', '64 | 441', '39 | 269', 'تطبيقات الشد العالي في الجناح والجسم والذيل؛ متانة كسر وعمر كلال ممتازان.'],
        ['Al 2024-T4 (Sheet)', '0.100 | 2.77', '10.5 | 72.4', '40 | 276', '62 | 427', '37 | 255', 'هياكل الجناح والجسم بليونة تشكيل أفضل قبل التعتيق.'],
        ['Al 6061-T6 (Sheet)', '0.098 | 2.71', '9.9 | 68.3', '36 | 248', '42 | 290', '36 | 248', 'الهياكل الثانوية المرنة: أغطية الفحص، حواجز المحرك، لوحة العدادات.'],
        ['Al 7075-T6 (Sheet)', '0.101 | 2.80', '10.3 | 71.0', '70 | 483', '78 | 538', '47 | 324', 'تطبيقات الإجهاد المرتفع (أقوى من 2024 لكن أقل متانة كسر ومقاومة كلال).'],
        ['Steel AISI 1025 (Plate)', '0.284 | 7.86', '29.0 | 200', '36 | 248', '55 | 379', '35 | 241', 'أعمال الورشة وقوالب التثبيت (Jigs & Fixtures) لا للطيران الحرج.'],
        ['Steel AISI 4130 Chromoly (Tubing Q&T)', '0.283 | 7.83', '29.0 | 200', '100 | 689', '125 | 862', '75 | 517', 'كروم-موليبدنوم: حوامل المحرك، معدات الهبوط، وجملون الجسم الفضائي.'],
        ['Steel AISI 4340 / 300M (Forging/Bar)', '0.283 | 7.83', '29.0 | 200', '217–220 | 1,496–1,517', '260–270 | 1,793–1,862', '156–162 | 1,076–1,117', 'دعامات معدات الهبوط والمسامير فائقة التحمل (أعلى حد كلال ومتانة).'],
        ['Pure Ti CP-1 (AMS 4901)', '0.165 | 4.57', '15.5 | 107', '70 | 483', '80 | 552', '42 | 290', 'أغطية ومكونات مقاومة للحرارة والأكسدة (ينصهر عند 1660°C).'],
        ['Titanium Ti-6Al-4V (t ≤ 0.1875 in)', '0.160 | 4.43', '16.0 | 110', '131 | 903', '139 | 958', '90 | 621', 'أهم سبيكة تيتانيوم في الطيران (6% Al, 4% V) — كلفة 5–10× الألومنيوم (SR-71).'],
      ],
    },
    {
      type: 'table',
      caption: 'الجدول 5-5: السماكات التجارية القياسية لصفائح سبائك الألومنيوم (Common Aluminum Sheet Thicknesses)',
      headers: ['بالبوصة — خفيفة (Inches I)', 'بالمليمتر — خفيفة (mm I)', 'بالبوصة — سميكة (Inches II)', 'بالمليمتر — سميكة (mm II)'],
      rows: [
        ['0.012"', '0.30 mm', '0.072"', '1.83 mm'],
        ['0.016"', '0.41 mm', '0.081"', '2.06 mm'],
        ['0.020"', '0.51 mm', '0.091"', '2.31 mm'],
        ['0.025"', '0.64 mm', '0.102"', '2.59 mm'],
        ['0.032"', '0.81 mm', '0.125"', '3.18 mm'],
        ['0.040"', '1.02 mm', '0.156"', '3.96 mm'],
        ['0.051"', '1.30 mm', '0.188"', '4.78 mm'],
        ['0.064"', '1.63 mm', '0.250"', '6.35 mm'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-unit-conversions-materials',
        title: 'تحويل وحدات المواد ومقارنة كتلة الهيكل حسب المادة (Material Density & Mass Factor)',
        tex: String.raw`\sigma_{\text{MPa}} = \frac{\sigma_{\text{psi}}}{145.0377}, \qquad \rho_{\text{g/cm}^3} = 27.6799\,\rho_{\text{lb}_f/\text{in}^3}, \qquad m_{\text{struct}} = k_{\text{mat}}\,m_{\text{struct,Al}}`,
        vars: [
          { sym: '\\sigma_{\\text{MPa}}', name: 'الإجهاد بالميغاباسكال (Stress in MPa)', unit: 'MPa' },
          { sym: '\\rho_{\\text{g/cm}^3}', name: 'الكثافة النوعية (Specific Density)', unit: 'g/cm³' },
          { sym: 'k_{\\text{mat}}', name: 'معامل كتلة المادة (Aluminum 1.00, CFRP 0.85, FG 0.93, Wood 1.10)', unit: '—' },
          { sym: 'm_{\\text{struct}}', name: 'كتلة الهيكل الأساسي: جناح + جسم + ذيل (Airframe Structural Mass)', unit: 'kg' },
        ],
        note: 'يمكنك تبديل مادة الطائرة من لوحة التكوين الجانبية (Aluminum / CFRP / Fiberglass / Wood & Fabric) لمشاهدة تحديث الأوزان والمدى الفوري.',
        live: (ctx) => {
          const s = computeStructuralSnapshot(ctx);
          return {
            substitution: String.raw`m_{\text{struct,Al}} = ${fmt(s.estAl2024MassKg, 1)}\ \text{kg} \;\longrightarrow\; m_{\text{struct,CFRP}} = 0.85\times m_{\text{Al}} = ${fmt(s.estCfrpMassKg, 1)}\ \text{kg}`,
            rows: [
              { label: 'كتلة الهيكل بالألومنيوم (Aluminum k=1.00)', sym: 'm_{\\text{Al}}', value: fmt(s.estAl2024MassKg, 1), unit: 'kg', accent: 'weight' },
              { label: 'كتلة الهيكل بألياف الكربون (CFRP k=0.85)', sym: 'm_{\\text{CFRP}}', value: fmt(s.estCfrpMassKg, 1), unit: 'kg', accent: 'lift' },
              { label: 'كتلة الهيكل بالألياف الزجاجية (Fiberglass k=0.93)', sym: 'm_{\\text{FG}}', value: fmt(s.estFiberglassMassKg, 1), unit: 'kg', accent: 'accent' },
              { label: 'كتلة الهيكل بالخشب والقماش (Wood & Fabric k=1.10)', sym: 'm_{\\text{Wood}}', value: fmt(s.estWoodMassKg, 1), unit: 'kg', accent: 'warn' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // 5.2.6 COMPOSITE MATERIALS
    // =========================================================================
    {
      type: 'heading',
      text: '5.2.6 المواد المركبة (Composite Materials)',
      sub: 'الألياف والراتنجات وقلب الساندويتش، نظرية الطبقات الكلاسيكية (CLT)، ومضاعفة الصلابة 409×.',
    },
    {
      type: 'prose',
      html: `<p>تتكون <strong>المواد المركبة (Composites)</strong> في الطيران من أنسجة ألياف عالية الصلابة مغمورة في قالب بلاستيكي أو <strong>راتنج (Matrix / Resin)</strong>. تأتي الأنسجة في ثلاثة أشكال: <strong>أحادية الاتجاه (Unidirectional)</strong>، و<strong>ثنائية الاتجاه (Bidirectional، الشكل 5-8)</strong>، و<strong>حصائر الألياف المقطعة (Fiber Mats / Boat Glass)</strong> التي يُمنع استخدامها في الهياكل الأولية والثانوية. تُسمى كل طبقة <strong>(Ply)</strong>، ومجموعتها <strong>رقائقي (Laminate)</strong>، وعملية الرص <strong>(Lay-up)</strong>؛ وعند فصل الرقائق بـ <strong>قلب خفيف (Core)</strong> نحصل على <strong>ساندويتش مركب (Composite Sandwich)</strong> يغني عن الكثير من الأضلاع والأطر.</p>
<p>تمتاز مركبات الألياف (FRPs وCRPs) بنسبة قوة للوزن فائقة وسهولة تشكيل الأسطح المركبة وتقليص عدد الأجزاء ومقاومة التآكل والعزل الحراري؛ لكنها تعاني من عيوب خطيرة أهمها: سمية الراتنج، وحساسيتها للرطوبة والغبار، وتفكك الطبقات بالصدمات (<strong>Delamination</strong>)، والانهيار المفاجئ دون استطالة لدنة تحذيرية، وعيوب التصنيع (التجعد Wrinkling، التجسير Bridging، والألياف الجافة Dry Fibers)، وضعف مقاومة التحميل بالمسمار (Bearing)، وهبوط القوة عند <strong>درجة التحول الزجاجي ($T_G &gt; 180^\\circ\\text{F}$)</strong> مما يفرض طلاءً أبيض عاكساً للشمس، وضرورة دمج موصلات معدنية للحماية من الصواعق (Lightning Strike Protection).</p>
<p><strong>التحليل الهيكلي للمركبات (CLT & Residual Strength):</strong> تُحسب الأحمال الكلية بالميكانيكا الكبرى (Macro-mechanics)، ثم تُحلل إجهادات كل طبقة بالميكانيكا الدقيقة (Micro-mechanics) وفق <strong>نظرية الطبقات الكلاسيكية (Classical Laminate Theory, CLT)</strong> لتسلاي وجونز. وفي تحليل الساندويتش (الشكل 5-10) لتراص غير متناظر $[+45^\\circ/+45^\\circ/0^\\circ/+45^\\circ/0^\\circ/45^\\circ]_S$ تحت انحناء خالص، تتحمل طبقات $0^\\circ$ عالية المعامل الإجهاد الأكبر وتفشل أولاً، ومن ثم يدرس المهندس <strong>القوة المتبقية (Residual Strength Analysis)</strong> للتأكد من قدرة الطبقات المتبقية على حمل العزم.</p>`,
    },
    {
      type: 'table',
      caption: 'الجدول 5-8 وخصائص الألياف والراتنجات وقلوب الساندويتش وطرق البناء المركب (Composites Reference)',
      headers: ['الفئة (Category)', 'النوع أو المادة (Type / Material)', 'أبرز الخصائص والقيم المرجعية (Key Properties & Aerospace Use)'],
      rows: [
        ['ألياف (Fibers)', 'E-glass / S-2 Glass / R-glass', 'E-glass: الأكثر شيوعاً (>90%)، شفاف للموجات الراديوية (Radomes)، F_tu ≈ 27 ksi؛ S-2 Glass أقوى بـ 40–70% لشفرات المروحيات.'],
        ['ألياف (Fibers)', 'الكربون (Carbon / Graphite) والبورون (Boron)', 'High-Strength Carbon: F_tu ≈ 320 ksi, E ≈ 35×10³ ksi (B787, MAVs)؛ حساس للصدمات ومعتم يصعب فحص تلفه؛ البورون E ≈ 170×10³ ksi.'],
        ['ألياف (Fibers)', 'الأراميد والكيفلار (Aramid / Kevlar & Nomex)', 'كثافة 0.052 lb/in³، متانة عالية لمقاومة انفجار المحركات وحبال مظلة Cirrus CAPS وقرص العسل Nomex.'],
        ['راتنجات (Resins)', 'الإيبوكسي والفينول (Epoxies & Phenolics — Thermosets)', 'الإيبوكسي (E-Z Poxy, MGS, Aeropoxy) للأولية/الثانوية بتصلب غير عكوس (Exothermic)؛ الفينولي لـ Nomex بمقاومة حريق عالية.'],
        ['قلوب (Sandwich Cores)', 'Klegecell / Divinycell (PVC) وقرص العسل (Honeycomb)', 'Klegecell & Divinycell معتمدان من FAA ضد الحريق؛ Honeycomb (ألومنيوم، Nomex، حراري) أعلى صلابة للوزن. (تُمنع رغوات Styrofoam وPolystyrene في الطائرات المعتمدة).'],
        ['طرق البناء والتصنيع', 'Molded (OML + Vacuum Bag + Pre-preg + Autoclave) مقابل Moldless', 'الطائرات المعتمدة تستخدم قوالب أنثوية OML مع التفريغ الهوائي وPre-preg وفرن تسخين أو Autoclave (5–10 atm)؛ وعمليات RTM واللف الفتيلي (Filament Winding) والسحب (Pultrusion).'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-sandwich-stiffness',
        title: 'مضاعفة صلابة الانحناء في ألواح الساندويتش المركبة (Composite Sandwich Bending Stiffness, Fig. 5-9)',
        tex: String.raw`D_{\text{sandwich}} = E_f I_{\text{sandwich}} \propto t_f\,(t_{\text{core}} + t_f)^2, \qquad \delta = \frac{P L^3}{3\,E I} \;\Rightarrow\; k_{\text{stiff}} = 110\times \text{ (0.375" core)},\;\; 409\times \text{ (0.750" core)}`,
        vars: [
          { sym: 't_f', name: 'سماكة كل وجه من الألياف الزجاجية (Face-Sheet Thickness, 4-ply = 0.040 in)', unit: 'in' },
          { sym: 't_{\\text{core}}', name: 'سماكة القلب الفاصل (Core Thickness)', unit: 'in' },
          { sym: 'k_{\\text{stiff}}', name: 'مضاعف صلابة الانحناء مقابل الرقائقي الصلب (Bending Stiffness Multiplier)', unit: '—' },
          { sym: 'W/W_0', name: 'نسبة الوزن المرجعي (Normalized Beam Weight: 1.00 → 1.34 → 1.69)', unit: '—' },
        ],
        note: 'في مثال الشكل 5-9 (عارضة بطول $10\\ \\text{in}$ من $[+45^\\circ/-45^\\circ]_S$): إضافة قلب بسمك $0.750\\ \\text{in}$ ترفع الوزن $1.69\\times$ فقط لكنها تقلل الترخيم من $1.00\\ \\text{in}$ إلى $1/409\\ \\text{in}$ (زيادة صلابة $409\\times$)! كما ترتفع الصلابة المماثلة في جناح الطائرة بزيادة نسبة السماكة $t/c$.',
        live: (ctx) => {
          const s = computeStructuralSnapshot(ctx);
          return {
            substitution: String.raw`t_{\text{root}} = c_r \times (t/c) = ${fmt(s.cRootM, 3)} \times ${fmt(s.tcRatio, 3)} = ${fmt(s.tRootM * 1000, 1)}\ \text{mm}`,
            rows: [
              { label: 'صلابة ساندويتش قلب 0.375 in (vs 4-ply)', sym: 'k_{0.375}', value: '110× (وزن 1.34×)', unit: '—', accent: 'accent' },
              { label: 'صلابة ساندويتش قلب 0.750 in (vs 4-ply)', sym: 'k_{0.750}', value: '409× (وزن 1.69×)', unit: '—', accent: 'lift' },
              { label: 'سماكة جذر الجناح الحالية (Wing Root Thickness)', sym: 't_{\\text{root}}', value: fmt(s.tRootM * 1000, 1), unit: 'mm', accent: 'accent' },
              { label: 'الارتفاع الإنشائي للعارضة 2h (Spar Height)', sym: '2h', value: fmt(s.hSparHalfM * 2000, 1), unit: 'mm' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // 5.3 AIRFRAME STRUCTURAL LAYOUT
    // =========================================================================
    {
      type: 'heading',
      text: '5.3 التخطيط الهيكلي لهيكل الطائرة (Airframe Structural Layout)',
      sub: 'المصطلحات الهيكلية، البناء القشري شبه الأحادي (Semimonocoque)، وتقنيات البناء الأربع.',
    },
    {
      type: 'prose',
      html: `<p><strong>5.3.1 مفاهيم هيكلية مهمة (Important Structural Concepts):</strong> تحكم البنية الحديثة مصطلحات دقيقة: <strong>الكسوة الخارجية (Skin)</strong>؛ و<strong>الشفة (Flange)</strong> لتقوية حواف الألواح والربط؛ و<strong>الأضلاع الطولية أو السترينجرز (Stringers / Longerons)</strong> التي تتحمل الأحمال المحورية من الانحناء (يميز بروهن بينهما بالعدد: من 3 إلى 8 تسمى Longerons والأكثر عدداً وأرق تسمى Stringers)؛ و<strong>الإطار العرضي (Frame)</strong> للحفاظ على شكل المقطع؛ و<strong>الحاجز القوي (Bulkhead)</strong> لربط الجناح والذيل والمحرك وتحمل فروق الضغط؛ و<strong>المقوي (Stiffener)</strong>؛ و<strong>العارضة المغلقة (Boom)</strong>؛ و<strong>الضلع الجناحي (Rib)</strong>؛ ثم تصنيف الهياكل إلى <strong>أولية (Primary)</strong> تتحمل أحمال الطيران والأرض والضغط، و<strong>ثانوية (Secondary)</strong>، و<strong>ثالثية (Tertiary)</strong> كالزعانف التجميلية غير الحاملة لقوة. أما <strong>القيمة المسموحة المثقوبة (Notched Allowable)</strong> فتفترض وجود عيب مما يخفض المتانة حتى 50%، بينما يعني <strong>الأمان عند العطل (Fail-Safe)</strong> وجود مسار بديل يمنع الانهيار الكارثي عند تعطل المسار الرئيسي.</p>
<p><strong>الهيكل الأحادي وشبه الأحادي وتقنيات البناء الأربع:</strong> يقاوم <strong>الهيكل الأحادي النقي (Monocoque، الشكل 5-12)</strong> الإجهادات بقشرة رقيقة، لكنه ينهار بالانبعاج الموضعي (Buckling / Crippling) كعلبة مشروبات فارغة تنثني عند نقرها بقلم؛ لذا يعتمد الطيران على <strong>الهيكل شبه الأحادي (Semimonocoque / Stressed-Skin)</strong> المدعم بأطر وسترنغرز. وتشمل تقنيات البناء الأربع: (1) <strong>الخشب (Wood، الأشكال 5-13 و5-14)</strong> كما في <em>DH-98 Mosquito</em> و<em>Hughes H-4 Spruce-Goose</em> و<em>Bellanca Viking</em> و<em>Jodel/Robin DR400</em> بخشب رقائقي مطابق لـ MIL-DTL-6070C وغراء Aerodux-500، (2) <strong>جملون الصلب المغطى بالقماش (Steel Truss + Fabric & Dope، الشكل 5-15)</strong> من أنابيب 4130 Chromoly المثالي للطائرات الاستعراضية والزراعية، (3) <strong>الألومنيوم الإجهادي القشرة (Stressed-Skin Aluminum، الشكل 5-16)</strong> كما في <em>Supermarine Spitfire</em> وهو الأكثر انتشاراً، و(4) <strong>ساندويتش المركبات (Composite Sandwich)</strong> بأجزاء أقل وعارضة واحدة من الطرف للطرف ولكن بكلفة تصنيع أعلى.</p>`,
    },
    {
      type: 'heading',
      text: '5.3.2 التخطيط الأساسي لهيكل الجناح (Fundamental Layout of the Wing Structure)',
      sub: 'اشتقاق قطر غطاء العارضة Eq. (5-1)، مكونات الجناح (A–N)، وطرق تثبيت الجناح الثمانية والأحمال غير المتماثلة.',
    },
    {
      type: 'prose',
      html: `<p>الجناح هو البنية الأهم في الطائرة، وقاعدته التصميمية: <strong>«اختر الجناح الأسمك الذي لا يضر بأهداف الأداء»</strong>؛ لأن الجناح الأسمك يعني هيكلاً أخف وحجماً أكبر للوقود والأنظمة. ففي العارضة المثالية (الشكل 5-17) المكونة من جدار قص رقيق (Shear-Web) وغطاءين دائريين بقطر $D$ يفصلهما ارتفاع $2h$، تُشتق المعادلة (5-1) لقطر غطاء العارضة $D = \\sqrt{2M / (\\pi h \\sigma_y)}$. إذا ضاعفنا ارتفاع العارضة من $2h_1$ إلى $4h_1$ عند نفس العزم $M$ وإجهاد الخضوع $\\sigma_y$، ينخفض قطر الغطاء المطلوب إلى $D_2 \\approx 0.707\\,D_1$ وتنخفض كتلة الغطاءين بمقدار <strong>النصف (50%)</strong>!</p>
<p>ويبين الشكل 5-18 أجزاء الجناح القياسي من <strong>A</strong> إلى <strong>N</strong>: <strong>العارضة الرئيسية (A)</strong> وجدار قصها (<strong>B</strong>) وأغطيتها (<strong>C</strong> — ويكون الغطاء العلوي أسمك لتحمل الانضغاط الأعلى في المناورات الموجبة، الشكل 5-19)، و<strong>جدار القص الخلفي (D - Aft Shear-Web)</strong> الذي يحمل 30%–40% من القص (مقابل 60%–70% للعارضة الرئيسية) وينقل الالتواء والقوة الوترية؛ ويصبح «عارضة خلفية» (Aft Spar) إذا ثُبت بمسمارين ليحمل الانحناء بنظام Fail-Safe وفق §25.571 (كما في Rockwell 114/115). ثم <strong>الأضلاع الرئيسية (E)</strong> وشفاتها (<strong>F</strong>) لنقل الالتواء ومنع انبعاج الكسوة (وفي الأجنحة المرتدة للخلف في الشكل 5-20: تثبيت الأضلاع عمودياً على العارضة أخف وأسهل تصنيعاً من موازاتها لاتجاه الطيران، وتوضح دراسة Niu في الشكل 5-21 وجود تباعد أمثل بين وزن الأضلاع ووزن الكسوة). كما تشمل المكونات ضلع الحافة الأمامية (<strong>G</strong>)، والأضلاع القصيرة الخلفية Stub Ribs (<strong>H</strong>)، وثقوب وشقوق التخفيف (<strong>I, J</strong>)، ومفصل القلاب المتدلي (<strong>K</strong>)، والسترينجرز (<strong>L</strong>)، ونقطة التثبيت الرئيسية (<strong>M</strong>) والخلفية (<strong>N</strong>).</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-spar-cap-diameter',
        title: 'المعادلة (5-1): قطر غطاء العارضة الرئيسية المثالية (Idealized Wing Spar Cap Diameter)',
        tex: String.raw`\sigma_y = \frac{M\,h}{I} \approx \frac{M\,h}{2\left(\tfrac{1}{4}\pi D^2\right)h^2} = \frac{2M}{\pi D^2 h} \;\Longrightarrow\; D = \sqrt{\frac{2M}{\pi\,h\,\sigma_y}}`,
        vars: [
          { sym: 'M', name: 'عزم الانحناء الأقصى عند جذر الجناح (Root Ultimate Bending Moment)', unit: 'N·m' },
          { sym: 'h', name: 'نصف ارتفاع العارضة الإنشائي (~0.40 t_root) (Half Spar Height)', unit: 'm' },
          { sym: '\\sigma_y', name: 'إجهاد الخضوع للسبيكة (2024-T3 = 324 MPa) (Yield Tensile Strength)', unit: 'MPa' },
          { sym: 'D', name: 'القطر المطلوب لغطاء العارضة الدائري (Required Spar Cap Diameter)', unit: 'mm' },
        ],
        note: 'مضاعفة سماكة الجناح $t/c$ تضاعف $h$، مما يخفض $D$ بنسبة $1/\\sqrt{2} \\approx 0.707$ ويخفض مساحة المقطع وكتلة الأغطية بمقدار 50% عند نفس العزم!',
        live: (ctx) => {
          const s = computeStructuralSnapshot(ctx);
          return {
            substitution: String.raw`D = \sqrt{\frac{2 \times ${fmtInt(s.mRootUltNm)}}{\pi \times ${fmt(s.hSparHalfM, 3)} \times 324.05\times 10^6}} = ${fmt(s.dSparCapAlMm, 1)}\ \text{mm}`,
            rows: [
              { label: 'عزم الانحناء الأقصى عند الجذر (Ultimate Root Moment)', sym: 'M_{\\text{root}}', value: fmtInt(s.mRootUltNm), unit: 'N·m', accent: 'weight' },
              { label: 'نصف ارتفاع العارضة (Half Spar Height)', sym: 'h', value: fmt(s.hSparHalfM * 1000, 1), unit: 'mm', accent: 'accent' },
              { label: 'قطر غطاء العارضة المطلوب (2024-T3 Cap Diameter)', sym: 'D', value: fmt(s.dSparCapAlMm, 1), unit: 'mm', accent: 'danger' },
              { label: 'القطر عند مضاعفة السماكة (D at 2×h = 0.707 D)', sym: 'D_{2h}', value: fmt(s.dSparCapDoubleThickMm, 1), unit: 'mm', accent: 'lift' },
              { label: 'مساحة الغطاء الواحد (Single Cap Area)', sym: 'A_{\\text{cap}}', value: fmtInt(s.aSparCapMm2), unit: 'mm²' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر 2: تصميم العارضة الرئيسية وسماكة الجناح (Wing Spar & Thickness Trade-Off Lab)',
      intro: 'عدّل نسبة السماكة ($t/c$) والباع ($b$) والمساحة ($S$) والاستدقاق ($\\lambda$) وراقب انخفاض قطر ووزن أغطية العارضة (Eq. 5-1) عند زيادة سماكة الجناح مقابل تغيّر الكبح الطفيلي والوزن الكلي.',
      params: [
        { key: 'thickness_ratio', label: 'نسبة السماكة للوتر (Airfoil Thickness Ratio)', symbol: 't/c', unit: '—', min: 0.06, max: 0.22, step: 0.005, decimals: 3, hint: 'الزيادة من 0.09 إلى 0.18 تضاعف h وتقلص كتلة أغطية العارضة بمقدار النصف.' },
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 6.0, max: 22.0, step: 0.2, decimals: 2 },
        { key: 'area_m2', label: 'مساحة الجناح (Wing Area)', symbol: 'S', unit: 'm²', min: 8.0, max: 34.0, step: 0.25, decimals: 2 },
        { key: 'taper_ratio', label: 'نسبة الاستدقاق (Taper Ratio)', symbol: '\\lambda', unit: '—', min: 0.25, max: 1.0, step: 0.02, decimals: 2 },
      ],
      note: 'استبدال جناح مستطيل ($\\lambda=1$) بجناح مستدق ($\\lambda=0.45$) يقرب مركز الضغط $y_{cp}$ من الجذر فيخفض عزم الانحناء وقطر غطاء العارضة.',
    },
    {
      type: 'chart',
      chart: 'wingPlanform',
      title: 'مخطط المسقط الأفقي للجناح وموضع الجذر والطرف (Wing Planform Geometry)',
      caption: 'شاهد أثر الباع ونسبة الاستدقاق على وتر الجذر $c_r$ وذراع عزم الانحناء $y_{cp}$.',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-main-aft-spar-split',
        title: 'توزيع القص على العارضتين وانعكاس القوة الوترية (Main/Aft Shear Split & Chordwise Force)',
        tex: String.raw`V_{\text{main}} \approx 0.65\,V_{\text{wing}}, \quad V_{\text{aft}} \approx 0.35\,V_{\text{wing}}, \quad F_{\text{chord}} = D\cos\alpha - L\sin\alpha`,
        vars: [
          { sym: 'V_{\\text{main}}', name: 'قوة القص على العارضة الرئيسية (60%–70%) (Main Spar Shear)', unit: 'N' },
          { sym: 'V_{\\text{aft}}', name: 'قوة القص على جدار القص الخلفي (30%–40%) (Aft Shear-Web)', unit: 'N' },
          { sym: 'F_{\\text{chord}}', name: 'القوة الوترية المحصلة (الخلفي الموجب = انضغاط، السالب = شد للأمام)', unit: 'N' },
        ],
        note: 'عند السرعات العالية ($\\alpha$ صغيرة) يغلب الكبح $D\\cos\\alpha$ فتُدفع أطراف الجناح للخلف (انضغاط على التثبيت الخلفي)؛ وعند زوايا الهجوم العالية ($\\alpha$ كبيرة) يتغلب إسقاط الرفع $L\\sin\\alpha$ فيسحب أطراف الجناح للأمام!',
        live: (ctx) => {
          const s = computeStructuralSnapshot(ctx);
          return {
            substitution: String.raw`F_{\text{chord}} = ${fmtInt(ctx.output.drag_n)}\cos(${fmt(ctx.flight.alpha_deg, 1)}^\circ) - ${fmtInt(ctx.output.lift_n)}\sin(${fmt(ctx.flight.alpha_deg, 1)}^\circ) = ${fmtInt(s.fChordN)}\ \text{N}`,
            rows: [
              { label: 'قص العارضة الرئيسية 65% (Main Spar Shear)', sym: 'V_{\\text{main}}', value: fmtInt(s.vMainSparUltN), unit: 'N', accent: 'weight' },
              { label: 'قص جدار القص الخلفي 35% (Aft Web Shear)', sym: 'V_{\\text{aft}}', value: fmtInt(s.vAftWebUltN), unit: 'N', accent: 'accent' },
              { label: 'القوة الوترية على التثبيت الخلفي (Chordwise Force)', sym: 'F_{\\text{chord}}', value: fmtInt(s.fChordN), unit: 'N', accent: s.fChordN >= 0 ? 'drag' : 'lift' },
              { label: 'حالة إجهاد التثبيت الخلفي (Aft Attachment Load Mode)', sym: '\\text{Mode}', value: s.chordModeLabel, unit: '—' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-asymmetric-wing-load',
        title: 'الأحمال المتماثلة مقابل غير المتماثلة 14 CFR §23.349(a)(2) (Fig. 5-23 Asymmetric Reaction)',
        tex: String.raw`R_{\text{sym}} = \tfrac{1}{2}\,n\,W_0, \qquad R_{\text{asym,full}} \approx 1.45\,R_{\text{sym}} \;\;(\text{100\% / 75\% Half-Span Load})`,
        vars: [
          { sym: 'R_{\\text{sym}}', name: 'رد الفعل عند نقطة التثبيت في التحميل المتماثل (Symmetric Reaction)', unit: 'N (lbf)' },
          { sym: 'R_{\\text{asym,full}}', name: 'رد الفعل في التحميل غير المتماثل 100%/75% (Asymmetric Reaction)', unit: 'N (lbf)' },
        ],
        note: 'النتيجة غير البديهية في الشكل 5-23 ($W_0=2000\\ \\text{lbf}, n=3.8\\ g$): يقفز الحمل على نقطة تثبيت الجناح المحمل 100% من $3,807\\ \\text{lbf}$ في الحالة المتماثلة إلى $5,520\\ \\text{lbf}$ ($2.76\\,W_0$، بزيادة $+45\\%$) عندما يحمل الجناح المقابل 75% فقط بسبب العزم الدوار الناتج عن عدم التماثل!',
        live: (ctx) => {
          const s = computeStructuralSnapshot(ctx);
          return {
            substitution: String.raw`R_{\text{sym,limit}} = ${fmtInt(s.rSymLimitN)}\ \text{N} \;\longrightarrow\; R_{\text{asym,limit}} = 1.45 \times ${fmtInt(s.rSymLimitN)} = ${fmtInt(s.rAsymLimitN)}\ \text{N}`,
            rows: [
              { label: 'تفاعل التثبيت المتماثل (Limit Symmetric)', sym: 'R_{\\text{sym}}', value: fmtInt(s.rSymLimitN), unit: 'N', accent: 'accent' },
              { label: 'تفاعل التثبيت غير المتماثل +45% (Limit Asymmetric)', sym: 'R_{\\text{asym}}', value: fmtInt(s.rAsymLimitN), unit: 'N', accent: 'danger' },
              { label: 'التفاعل غير المتماثل عند الحمل الأقصى (Ultimate Asymmetric)', sym: 'R_{\\text{asym,ult}}', value: fmtInt(s.rAsymUltN), unit: 'N', accent: 'weight' },
            ],
          };
        },
      },
    },
    {
      type: 'table',
      caption: 'طرق تثبيت الجناح الثمانية الثابتة A–H في الشكل 5-22 (Fixed Wing Attachment Configurations)',
      headers: ['الرمز', 'نوع التثبيت (Attachment Type)', 'الخصائص ونقل الأحمال (Structural Behavior & Aircraft Examples)'],
      rows: [
        ['A / B', 'أذنا تثبيت على جسم الجناح العالي (High-Wing Fuselage Lugs)', 'يتحمل الجناح عزوم الانحناء كاملة ويتدلى الجسم تحته بمفاصل مفصلية (Pinned)، مثل Fokker F-27.'],
        ['C', 'تثبيت جناح عالٍ بثلاث نقاط مع دعامة (High-Wing Struts, 3-Point)', 'يشكل مثلثاً صلباً هندسياً لكنه غير آمن عند العطل (Not Fail-Safe) وتنشأ قوة انضغاط كبيرة بين النقطتين، مثل Cessna.'],
        ['D', 'عارضة مستمرة رباعية النقاط للجناح المنخفض (Low-Wing 4-Point Spar Carry-Through)', 'تُعد العارضة المستمرة أصلب عنصر وحيد في الطائرة وتنقل عزم الانحناء متجاوزة الجسم، مثل Beech Bonanza وEclipse 500.'],
        ['E', 'إطار جسم مشكّل بـ 4 نقاط للجناح الوسطي (Mid-Wing Machined Frame)', 'تُصنع من كتلة سبيكة مصمتة للمقاتلات متعددة العوارض لمرور المحرك بين الجناحين (F-104, F-16).'],
        ['F', 'نفق عارضة بنقطتي تثبيت سريعة (Low-Wing 2-Point Fuselage Spar Tunnel)', 'تجمع عارضتي الجناحين داخل نفق مشترك بالجسم، كما في Cirrus SR20 وSR22.'],
        ['G', 'تثبيت سريع الفك والتركيب بنقطتين (Quick Attach/Detach Sailplane Style)', 'مثالي للطائرات الشراعية والمنزلية لتسهيل التفكيك والنقل البرّي.'],
        ['H', 'ربط متعدد المسامير للجسم فوق الجناح (Business Jet Statically Indeterminate)', 'في طائرات رجال الأعمال النفاثة؛ معقد هيكلياً لكنه غير محدد سكونياً (Fail-Safe).'],
      ],
    },
    {
      type: 'lab',
      title: 'مختبر 3: انعكاس القوة الوترية، الارتداد للخلف، وثنائي السطح (Chordwise Load & Sweep Lab)',
      intro: 'ارفع زاوية الهجوم $\\alpha$ تدريجياً وشاهد في المعادلة أعلاه متى ينعكس اتجاه $F_{\\text{chord}}$ من انضغاط نحو الخلف إلى سحب أطراف الجناح للأمام!',
      params: [
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: '\\alpha', unit: 'deg', min: -5, max: 18, step: 0.5, decimals: 1, hint: 'عند زاوية هجوم كبيرة يصبح L·sin(α) أكبر من D·cos(α).' },
        { key: 'sweep_qc_deg', label: 'زاوية السهم الربع-وتري (Quarter-Chord Sweep)', symbol: '\\Lambda_{c/4}', unit: 'deg', min: -10, max: 40, step: 0.5, decimals: 1, hint: 'الارتداد للخلف يزيد عزم الالتواء في الجناح ويفرض قرار اتجاه الأضلاع (Fig. 5-20).' },
        { key: 'dihedral_deg', label: 'زاوية ثنائي السطح (Dihedral Angle)', symbol: '\\Gamma', unit: 'deg', min: -5, max: 12, step: 0.5, decimals: 2, hint: 'ثنائي السطح يولد قوة انضغاط متقابلة نحو الداخل في الجذر.' },
      ],
    },
    {
      type: 'chart',
      chart: 'liftDistribution',
      title: 'توزيع الرفع عبر الباع والحمل الموضعي على الأضلاع (Spanwise Lift Distribution)',
      caption: 'يمثل هذا التوزيع المدخل الفعلي لحساب عزوم الانحناء والقص على طول العارضة الرئيسية والأضلاع.',
    },

    // =========================================================================
    // 5.3.3 TAIL STRUCTURES & 5.3.4 FUSELAGE + PRESSURIZATION
    // =========================================================================
    {
      type: 'heading',
      text: '5.3.3 التخطيط الأساسي لهياكل الذيل (Horizontal & Vertical Tail Structures) و 5.3.4 هيكل الجسم وانضغاط المقصورة',
      sub: 'العارضة الخلفية للذيل عند 60–70%، حواف NLF المدببة، الذيل غير التقليدي (T/V/H)، وإجهادات الأسطوانة المضغوطة (Fig. 5-30).',
    },
    {
      type: 'prose',
      html: `<p><strong>هياكل الذيل (Section 5.3.3):</strong> يُصمم الذيل الأفقي (HT) والعمودي (VT) كنسخة مبسطة من الجناح، وتوضع عارضته الرئيسية عادة عند <strong>60%–70% من الوتر</strong> لتثبيت مفاصل الرافع والدفة مباشرة عليها (بينما تعتمد بعض طائرات بايبر موازناً كلي الحركة Stabilator بكسوة مموجة Corrugated Skin وعارضة مساعدة لسطح Antiservo Tab، وفي الطائرات الثقيلة كـ Boeing 727 الشكل 5-24 يُضبط ميلان الموازن ببريمة رفع قوية Jackscrew Drive مع دفتين مزدوجتين). ويفضل المصمم مقاطع متماثلة مثل NACA 0008–0012 أو مقاطع NLF 63-008–012، لكن المقاطع المقوسة الرقيقة عند الحافة الخلفية (Cusped Trailing Edge) تخلق مشكلتين: صعوبة التصنيع التي تجبر الورش أحياناً على تسطيح الحافة الخلفية (الشكل 5-25) مما يفسد الحسابات، وتوليد عزوم مفصل ترفع الحافة الخلفية للأعلى (TEU، الشكل 5-26) عند زوايا الهجوم الكبيرة! أما الذيل غير التقليدي فيزيد الأحمال والوزن: <strong>ذيل T</strong> يولد التواءً غير متماثل على الذيل العمودي عند الانعراج ويخفض سرعة الرفرفة؛ و<strong>ذيل V</strong> يولد التواءً حاداً في مؤخرة الجسم عند عمل السطحين كدفة متعاكسة؛ و<strong>ذيل H</strong> يضع كتلتين طرفيتين تخفضان التردد الطبيعي للذيل الأفقي.</p>
<p><strong>هيكل الجسم والانضغاط (Section 5.3.4):</strong> في الجسم المعدني شبه الأحادي (الأشكال 5-27 و5-28)، يجب أن تكون كل الفتحات (النوافذ والأبواب) دائرية أو بيضاوية أو بزوايا مستديرة بسخاء لخفض تركيز الإجهادات، وفي الجسم المركب تُفحص سماكة خط اللصق (Bondline $0.040\\text{–}0.125\\ \\text{in}$) بدقة. وعند الطيران على ارتفاعات عالية (25,000–51,000 ft) تفرض لوائح 14 CFR §121.327–333 و§23.841/§25.841 تزويد الركاب بالأكسجين عبر <strong>انضغاط المقصورة (Pressurization)</strong> (انظر الشكل 5-29: فرق ضغط $\\Delta p = 8\\ \\text{psi}$ عند 39,000 ft للحفاظ على ضغط مقصورة يعادل 8,000 ft، وهو ما طبق في Boeing 307/707 وDC-8 بالهواء المستنزف وبمضخات كهربائية في Boeing 787). وأمثل شكل لتحمل الضغط هو الكرة ثم الأسطوانة المنتهية بقبتين (<strong>حاجز الضغط Pressure Bulkhead</strong>، الشكل 5-30)، وتُستخدم أبواب سدادة الشكل (<strong>Plug-Type Doors</strong>) لتوزيع قوة ضغط هائلة تبلغ $42 \\times 72 \\times 8 = 24,192\\ \\text{lb}_f$ ($\approx 12$ طناً) حول إطار الباب!</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-pressure-vessel-stress',
        title: 'إجهادات الوعاء الأسطواني المضغوط وقوة الباب السدادي (Hoop & Tangential Pressurization Stress, Fig. 5-30)',
        tex: String.raw`\sigma_{\text{hoop}} = \frac{\Delta p\,R}{t}, \qquad \sigma_{\text{tan}} = \frac{\Delta p\,R}{2\,t} = \frac{1}{2}\sigma_{\text{hoop}}, \qquad F_{\text{door}} = \Delta p \cdot A_{\text{door}}`,
        vars: [
          { sym: '\\Delta p', name: 'فرق الضغط بين المقصورة والجو الخارجي (Max 8 psi) (Pressure Differential)', unit: 'psi (kPa)' },
          { sym: 'R', name: 'نصف قطر مقطع الجسم (Fuselage Radius = D_f / 2)', unit: 'm' },
          { sym: 't', name: 'سماكة كسوة الألومنيوم المرجعية (0.040 in = 1.02 mm) (Skin Thickness)', unit: 'mm' },
          { sym: '\\sigma_{\\text{hoop}}', name: 'الإجهاد الحلقي المحيطي (Hoop Stress)', unit: 'MPa' },
          { sym: '\\sigma_{\\text{tan}}', name: 'الإجهاد الطولي/المماسي (Tangential / Longitudinal Stress)', unit: 'MPa' },
        ],
        note: 'الإجهاد الحلقي $\\sigma_{\\text{hoop}}$ يساوي ضعف الإجهاد الطولي دائماً في الأسطوانة. ارفع الارتفاع فوق 8,000 ft (~2,438 m) في المختبر التالي لرؤية تصاعد فرق الضغط $\\Delta p$ والقوة المؤثرة على الباب النوعي A (42×72 in)!',
        live: (ctx) => {
          const s = computeStructuralSnapshot(ctx);
          return {
            substitution: String.raw`\sigma_{\text{hoop}} = \frac{${fmt(s.deltaPPa / 1000, 2)}\ \text{kPa} \times ${fmt(s.rFusM, 3)}}{0.00102} = ${fmt(s.sigmaHoopMPa, 2)}\ \text{MPa}`,
            rows: [
              { label: 'الارتفاع الحالي (Flight Altitude)', sym: 'h', value: `${fmtInt(ctx.flight.altitude_m)} m (${fmtInt(s.altFt)} ft)`, unit: 'm', accent: 'accent' },
              { label: 'فرق الضغط داخل المقصورة (Cabin Δp)', sym: '\\Delta p', value: `${fmt(s.deltaPPsi, 2)} psi (${fmt(s.deltaPPa / 1000, 1)} kPa)`, unit: 'psi', accent: s.deltaPPsi > 0 ? 'warn' : 'lift' },
              { label: 'الإجهاد الحلقي للكسوة (Hoop Stress, t=1.02 mm)', sym: '\\sigma_{\\text{hoop}}', value: fmt(s.sigmaHoopMPa, 2), unit: 'MPa', accent: 'danger' },
              { label: 'الإجهاد الطولي للكسوة (Tangential Stress)', sym: '\\sigma_{\\text{tan}}', value: fmt(s.sigmaTanMPa, 2), unit: 'MPa', accent: 'weight' },
              { label: 'القوة على باب قياسي Type A (Plug Door Force)', sym: 'F_{\\text{door}}', value: `${fmtInt(s.fDoorN)} N (${fmtInt(s.fDoorLbf)} lbf)`, unit: 'N', accent: 'drag' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر 4: هيكل الجسم والانضغاط على الارتفاعات (Fuselage Shell & Cabin Pressurization Lab)',
      intro: 'ارفع ارتفاع الطيران $h$ حتى 12,000 m (~39,370 ft) وغيّر قطر الجسم $D_f$ لملاحظة كيف يبدأ فرق الضغط $\\Delta p$ بعد تجاوز 8,000 ft وكيف يزداد الإجهاد الحلقي $\\sigma_{\\text{hoop}}$ طردياً مع نصف القطر $R$.',
      params: [
        { key: 'altitude_m', label: 'الارتفاع الهندسي (Flight Altitude)', symbol: 'h', unit: 'm', min: 0, max: 12000, step: 100, decimals: 0, hint: '39,000 ft ≈ 11,887 m (ارتفاع عبور النفاثات بفرق ضغط 8 psi).' },
        { key: 'fuselage_diameter_m', label: 'قطر جسم الطائرة (Fuselage Diameter)', symbol: 'D_f', unit: 'm', min: 0.8, max: 3.0, step: 0.05, decimals: 2, hint: 'تضاعف قطر الجسم يضاعف الإجهاد الحلقي $\\sigma_{\\text{hoop}}$ ما لم نزد سماكة الكسوة $t$.' },
        { key: 'fuselage_length_m', label: 'طول جسم الطائرة (Fuselage Length)', symbol: 'L_f', unit: 'm', min: 5.0, max: 16.0, step: 0.1, decimals: 2 },
      ],
      note: 'نلاحظ أن 24,192 lbf عند $\\Delta p = 8\\ \\text{psi}$ تساوي نحو 12 طناً أمريكياً تدفع الباب للخارج — لذا تُصمم الأبواب كـ Plug-Type Door!',
    },
    {
      type: 'chart',
      chart: 'atmosphere',
      title: 'منحنى الضغط والكثافة في الغلاف الجوي القياسي (ISA Pressure & Density Profile)',
      caption: 'هبوط الضغط الخارجي السريع مع الارتفاع هو السبب الفيزيائي المباشر لضرورة انضغاط المقصورة وحاجز الضغط.',
    },

    // =========================================================================
    // QUIZZES + SUMMARY + REFERENCES
    // =========================================================================
    {
      type: 'heading',
      text: 'أسئلة التقييم الهندسي ومراجعة الفصل (Engineering Assessment & Chapter Summary)',
      sub: 'تحقق من استيعابك لمفاهيم المواد والعارضة والأحمال غير المتماثلة وانضغاط المقصورة.',
    },
    {
      type: 'quiz',
      question:
        'ما الفرق الدقيق بين الأساس الإحصائي A-Basis والأساس B-Basis في دليل خصائص المواد الفضائية MMPDS (القسم 5.2.1)، وأين يُستخدم كل منهما؟',
      options: [
        'A-Basis يضمن 99% من العينات بثقة 95% ويُستخدم للأعضاء الكارثية؛ بينما B-Basis يضمن 90% من العينات بثقة 95% ويُستخدم للأعضاء الفائضة (Redundant).',
        'A-Basis يخص سبائك الألومنيوم فقط بينما B-Basis يخص المواد المركبة فقط.',
        'B-Basis أقوى إحصائياً من A-Basis بنسبة 99% ويُستخدم للأعضاء الفائضة.',
        'كلاهما مجرد متوسط حسابي (Typical Value) دون أي ضمان إحصائي.',
      ],
      answer: 0,
      explain:
        'في دليل MMPDS: يضمن A-Basis أن 99% على الأقل من العينات تساوي أو تفوق القيمة المعلنة بثقة 95% (للأعضاء التي يؤدي عطلها لكارثة)، بينما يضمن B-Basis نسبة 90% بثقة 95% (للهياكل ذات المسارات المتعددة/الفائضة).',
    },
    {
      type: 'quiz',
      question:
        'وفقاً للمعادلة (5-1) للعارضة المثالية ($D = \\sqrt{2M/(\\pi h \\sigma_y)}$)، إذا صممنا جناحاً ثانياً بارتفاع عارضة يساوي ضعف ارتفاع العارضة في الجناح الأول ($2h_2 = 4h_1$) تحت نفس العزم $M$ والمادة، فماذا يحدث لقطر غطاء العارضة $D$ وكتلته؟',
      options: [
        'ينخفض القطر إلى $0.5\\,D_1$ وتنخفض الكتلة إلى الربع.',
        'ينخفض القطر إلى $0.707\\,D_1$ وتنخفض كتلة الأغطية بمقدار النصف (50%).',
        'يتضاعف القطر إلى $1.414\\,D_1$ وتزداد الكتلة للضعف.',
        'لا يتغير القطر ما لم تتغير مساحة الجناح.',
      ],
      answer: 1,
      explain:
        'لأن $D \\propto 1/\\sqrt{h}$، فإن مضاعفة $h$ تخفض $D$ بمعامل $1/\\sqrt{2} \\approx 0.707$. ولأن حجم وكتلة غطاء العارضة يتناسبان مع $D^2$، فإن الكتلة تنخفض بمقدار $0.707^2 = 0.50$ أي النصف!',
    },
    {
      type: 'quiz',
      question:
        'في اختبار التحميل غير المتماثل وفق 14 CFR §23.349(a)(2) (الشكل 5-23: جناح يحمل 100% والمقابل 75%)، كيف يتغير رد فعل نقطة التثبيت الرئيسية على الجانب المحمل 100% مقارنة بالتحميل المتماثل؟',
      options: [
        'ينخفض بمقدار 12.5% لأن مجموع الرفع الكلي أصبح أقل.',
        'يبقى ثابتاً تماماً لأنه يعتمد على نصف الباع فقط.',
        'يرتفع بشكل غير بديهي بنحو +45% (من 3,807 lbf إلى 5,520 lbf في مثال 2,000 lbf عند 3.8 g).',
        'يتضاعف تماماً بمقدار 200%.',
      ],
      answer: 2,
      explain:
        'يُولّد اختلال توزيع الرفع بين الجناحين عزماً دورانياً كبيراً حول الجسم يعزّز الحمل على نقطة تثبيت الجناح المحمل بنسبة 100%، ليرتفع رد الفعل من $3,807\\ \\text{lbf}$ إلى $5,520\\ \\text{lbf}$ ($2.76\\,W_0$).',
    },
    {
      type: 'quiz',
      question:
        'لماذا تفشل الهياكل الأسطوانية المضغوطة (الشكل 5-30) عادةً بتشقق طولي على طول المحور قبل تشققها دائرياً، وما القوة التقريبية المؤثرة على باب ركاب قياسي (42 × 72 in) عند فرق ضغط 8 psi؟',
      options: [
        'لأن الإجهاد الحلقي $\\sigma_{\\text{hoop}} = pR/t$ يساوي ضعف الإجهاد الطولي $\\sigma_{\\text{tan}} = pR/(2t)$؛ وقوة الباب تبلغ $24,192\\ \\text{lbf}$ (~12 طناً).',
        'لأن الإجهاد الطولي يساوي ضعف الإجهاد الحلقي؛ وقوة الباب 2,400 lbf فقط.',
        'لأن الكرة والأسطوانة لهما نفس الإجهاد تماماً؛ وقوة الباب 8,000 lbf.',
        'لأن الأبواب السدادية تمنع تولد أي إجهاد حلقي في الألومنيوم.',
      ],
      answer: 0,
      explain:
        'في الأسطوانة المضغوطة يكون الإجهاد الحلقي (Hoop Stress) الذي يشد حواف القطع الطولي ضعف الإجهاد الطولي؛ وتبلغ القوة الخارجة على باب $42 \\times 72\\ \\text{in}$ عند $8\\ \\text{psi}$ ما مقداره $24,192\\ \\text{lbf}$ (~12 طناً أمريكياً).',
    },
    {
      type: 'summary',
      points: [
        'تتحمل الطائرة أحمالاً هوائية وقصوراً ذاتياً وأحمالاً تشغيلية؛ ويُشترط بقاء الهيكل مرناً حتى الحمل الحدي (Limit Load) وألا ينهار قبل الحمل الأقصى ($1.5 \\times$ Limit Load).',
        'تُحدد خصائص السبائك في MMPDS بأسس A-Basis (99%/95% للأعضاء الكارثية) وB-Basis (90%/95% للأعضاء الفائضة)، وتهيمن سبائك الألومنيوم (2024, 6061, 7075) والكرومولي 4130 والتيتانيوم Ti-6Al-4V والمركبات (E-glass/Carbon/Epoxy).',
        'إضافة قلب خفيف (Core) في ألواح الساندويتش المركبة تضاعف صلابة الانحناء 110× إلى 409× بزيادة وزن متواضعة جداً، مع ضرورة حماية المركبات من التفكك الصدمي والحرارة ($T_G$) والصواعق.',
        'تُظهر المعادلة (5-1) أن زيادة سماكة الجناح تخفض قطر أغطية العارضة ووزنها بشكل حاد، بينما يوزع الجناح القص 60–70% للعارضة الرئيسية و30–40% لجدار القص الخلفي الذي يصبح Fail-Safe عند تثبيته بمسمارين.',
        'الهيكل شبه الأحادي (Semimonocoque) يحول دون انبعاج القشرة عبر الأطر والسترينجرز، والانضغاط الأسطواني على ارتفاعات 39,000 ft يفرض حاجز ضغط وأبواباً سدادية (Plug Doors) وإجهاداً حلقياً $\\sigma_{\\text{hoop}} = pR/t$.',
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'المراجع العلمية الكاملة للفصل الخامس (References [1–38])',
      html: `<ol style="margin:0;padding-inline-start:1.25rem;line-height:1.65;font-size:0.92em">
  <li>Anonymous, <em>Metallic Materials Properties Development and Standardization (MMPDS)</em>, DOT/FAA/AR-MMPDS-01, FAA, 2003.</li>
  <li>Anonymous, <em>Metallic Materials and Elements for Aerospace Vehicle Structures</em>, MIL-HDBK-5J, Department of Defense, 2003.</li>
  <li>S. Kalpakjian, <em>Manufacturing Engineering and Technology</em>, Addison-Wesley Publishing, 1989.</li>
  <li>Anonymous, <em>NAVAIR 01-1A-1 Technical Manual—General Manual for Structural Repair</em>, US Air Force, 2006.</li>
  <li>Anonymous, <em>AC-43.13-1B Acceptable Methods, Techniques, and Practices—Aircraft Inspection and Repair</em>, FAA, 1998.</li>
  <li>Anonymous, <em>AFS-120-73-2, Fatigue Evaluation of Wing and Associated Structure on Small Airplanes</em>, FAA, 1973.</li>
  <li>Anonymous, <em>Article 17, Stress Corrosion Cracking of Aluminum Alloys</em>, Total Materia (2019).</li>
  <li>M.C.-Y. Niu, <em>Airframe Structural Design</em>, Conmilit Press, 1988.</li>
  <li>R.A. Flinn &amp; P.K. Trojen, <em>Engineering Materials and Their Applications</em> (3rd ed.), Houghton Mifflin, 1986.</li>
  <li>Anonymous, ASM Aerospace Specification Metals Inc. — Ti-6Al-4V Material Datasheet.</li>
  <li>S.W. Tsai, <em>Composites Design</em> (4th ed.), Think Composites, 1987.</li>
  <li>R.M. Jones, <em>Mechanics of Composite Materials</em>, Hemisphere Publishing, 1975.</li>
  <li>J. Lambie, <em>Composite Construction for Homebuilt Aircraft</em>, Aviation Publishers, 1984.</li>
  <li>B. Rutan, <em>Moldless Composite Sandwich Aircraft Construction</em>, Aircraft Technical Book Company, 2005.</li>
  <li>B. Clarke, <em>Building, Owning, and Flying a Composite Homebuilt</em>, TAB Books, 1985.</li>
  <li>Anonymous, <em>Rutan Long-EZ Plans</em>, Rutan Aircraft Factory, 1980.</li>
  <li>Anonymous, <em>Quickie Construction Plans</em>, Quickie Aircraft Corporation, 1978.</li>
  <li>GMT Composites, <em>Article on Autoclaves</em> (2019).</li>
  <li>N. Barala et al., Delamination behaviour of very high modulus carbon/epoxy marine composites, <em>Compos. Sci. Technol.</em> 68(3–4), 2008.</li>
  <li>Anonymous, <em>MIL-HDBK-17F, Composite Materials Handbook</em>, Department of Defense, 2002.</li>
  <li>Anonymous, <em>AC-20-107B, Composite Aircraft Structures</em>, FAA, 2009.</li>
  <li>Anonymous, <em>AC-21-26, Quality Control for the Manufacture of Composite Structures</em>, FAA, 1989.</li>
  <li>P. Kuhn, <em>Stresses in Aircraft and Shell Structures</em>, McGraw-Hill, 1956.</li>
  <li>E.F. Bruhn, <em>An Analysis and Design of Flight Vehicle Structures</em>, Jacobs Publishing, 1973.</li>
  <li>Anonymous, <em>Aviation Maintenance Technician Handbook—Airframe</em>, Vol. 1, FAA-H-8083-31, 2012.</li>
  <li>Anonymous, <em>AC 25.1529-1A, Instructions for Continued Airworthiness of Structural Repairs on Transport Airplanes</em>, FAA, 2007.</li>
  <li>Anonymous, <em>GEN/B0500/04454, Airbus Stress Methods Manual</em>, Airbus, 1997.</li>
  <li>Anonymous, <em>MIL-DTL-6070C, Detail Specification—Plywood and Veneer</em>, Department of Defense, 1997.</li>
  <li>Anonymous, <em>ANC-18, Design of Wood Aircraft Structures</em>, Army-Navy-Commerce Committee, 1944.</li>
  <li>L.J. Markwardt, <em>NACA R-354, Aircraft Woods: Their Properties, Selection and Characteristics</em>, 1930.</li>
  <li>Anonymous, <em>Mooney M20R Ovation Pilot’s Operating Handbook</em>, Mooney Aviation, 1994.</li>
  <li>Anonymous, <em>AC-23-13A, Fatigue, Fail-Safe, and Damage Tolerance Evaluation of Metallic Structure</em>, FAA, 2005.</li>
  <li>Anonymous, <em>Advisory Circular AC 43.13-1B</em>, FAA, 1998.</li>
  <li>D. Anderton, 727 Designed for Low Approach Speeds, <em>Aviation Week &amp; Space Technology</em>, Dec 10, 1962.</li>
  <li>E. Torenbeek, <em>Synthesis of Subsonic Airplane Design</em>, Delft University Press, 1976.</li>
  <li>L.R. Huber, Super Highways, <em>Boeing Magazine</em> (Jan 1945).</li>
  <li>J. Hale, Boeing 787 from the Ground Up, <em>Boeing Commercial Aero Magazine</em> (2006).</li>
  <li>SAE Committee AC-9, <em>SAE ARP1270B, Aircraft Cabin Pressurization Control Criteria</em>, 2010.</li>
</ol>`,
    },
  ],
};
