import type { ChapterDefinition, LiveContext } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';
import { CAST } from '../../src/content/cast.ts';

interface LiveCostSnapshot {
  wEmptyLbf: number;
  wAirframeLbf: number;
  wStructSolverLbf: number;
  vhKtas: number;
  nUnits: number;
  qmPerMonth: number;
  nPrototypes: number;
  cpi2012: number;
  cpi2019: number;
  fComp: number;
  fTaper2: number;
  hEngr: number;
  hTool: number;
  hMfg: number;
  nEngrAvg: number;
  tAcHours: number;
  cEngr: number;
  cDev: number;
  cFt: number;
  cTool: number;
  cMfg: number;
  cQc: number;
  cMat: number;
  cFix: number;
  qdf95: number;
  pBhpMax: number;
  nCyl: number;
  dpIn: number;
  vscGear: number;
  cAvionics: number;
  cEngine: number;
  cProp: number;
  vscRaw: number;
  vscQdf: number;
  cVarExclIns: number;
  cTotalExclIns: number;
  pTarget: number;
  cInsLiab: number;
  cVar: number;
  minSellPrice: number;
  nBreakEven: number;
  bizHEngr: number;
  bizHTool: number;
  bizHMfg: number;
  bizCDev: number;
  bizCFt: number;
  bizCQc: number;
  bizCMat: number;
  qFlgt: number;
  fMf: number;
  cAp: number;
  cStor: number;
  pCruiseHp: number;
  sfcLbHpHr: number;
  ffGalHr: number;
  rFuel: number;
  cFuel: number;
  cInsOp: number;
  cInsp: number;
  cOver: number;
  cMonthLoan: number;
  cLoan: number;
  cYear: number;
  cHr: number;
  cPerNm: number;
  cPerKm: number;
  lcc10Yr: number;
  depreciationYr: number;
}

function computeLiveCost(ctx: LiveContext): LiveCostSnapshot {
  const KG_TO_LBF = 2.20462262;
  const MS_TO_KTAS = 1.94384449;
  const W_TO_HP = 1 / 745.69987;

  const wEmptyLbf = ctx.output.weights.m_empty_kg * KG_TO_LBF;
  const wAirframeLbf = Math.max(0.65 * wEmptyLbf, 200);
  const wStructSolverLbf =
    (ctx.output.weights.m_wing_kg + ctx.output.weights.m_fuselage_kg + ctx.output.weights.m_tail_kg) * KG_TO_LBF;
  const vhKtas = Math.max(ctx.flight.airspeed_ms * MS_TO_KTAS, 40);

  const nUnits = 1000;
  const qmPerMonth = Math.round(nUnits / 60);
  const nPrototypes = 4;
  const cpi2012 = 1.1;
  const cpi2019 = 1.0;

  const fComp =
    ctx.config.material === 'cfrp' ? 1.0 : ctx.config.material === 'fiberglass' ? 0.5 : 0.0;
  const fTaper2 = ctx.config.taper_ratio >= 0.98 ? 0.95 : 1.0;

  const fCert1 = 1.0;
  const fCert3 = 1.0;
  const fCert5 = 1.0;
  const fCert6 = 5.0;
  const fCert9 = 1.0;
  const fCert10 = 1.0;
  const fCF1 = 1.0;
  const fCF2 = 1.0;
  const fCF3 = 1.0;
  const fCF5 = 1.0;
  const fCF10 = 1.0;
  const fPress1 = 1.0;
  const fPress2 = 1.0;
  const fPress5 = 1.0;
  const fPress10 = 1.0;

  const fComp1 = 1 + fComp;
  const fComp2 = 1 + fComp;
  const fComp3 = 1 + 0.25 * fComp;
  const fComp5 = 1 + 0.5 * fComp;
  const fComp9 = 1 + 0.5 * fComp;

  const hEngr =
    0.0396 *
    Math.pow(wAirframeLbf, 0.791) *
    Math.pow(vhKtas, 1.526) *
    Math.pow(nUnits, 0.183) *
    fCert1 *
    fCF1 *
    fComp1 *
    fPress1;

  const hTool =
    1.0032 *
    Math.pow(wAirframeLbf, 0.764) *
    Math.pow(vhKtas, 0.899) *
    Math.pow(nUnits, 0.178) *
    Math.pow(qmPerMonth, 0.066) *
    fCF2 *
    fComp2 *
    fPress2 *
    fTaper2;

  const hMfg =
    9.6613 *
    Math.pow(wAirframeLbf, 0.74) *
    Math.pow(vhKtas, 0.543) *
    Math.pow(nUnits, 0.524) *
    fCert3 *
    fCF3 *
    fComp3;

  const nEngrAvg = hEngr / (5 * 48 * 40);
  const tAcHours = hMfg / nUnits;

  const rEngr = 92;
  const rTool = 61;
  const rMfg = 53;

  const cEngr = hEngr * rEngr * cpi2012;
  const cDev =
    0.06458 *
    Math.pow(wAirframeLbf, 0.873) *
    Math.pow(vhKtas, 1.89) *
    Math.pow(nPrototypes, 0.346) *
    cpi2012 *
    fCert5 *
    fCF5 *
    fComp5 *
    fPress5;
  const cFt =
    0.009646 *
    Math.pow(wAirframeLbf, 1.16) *
    Math.pow(vhKtas, 1.3718) *
    Math.pow(nPrototypes, 1.281) *
    cpi2012 *
    fCert6;
  const cTool = hTool * rTool * cpi2012;
  const cMfg = hMfg * rMfg * cpi2012;
  const cQc = 0.13 * cMfg * fCert9 * fComp9;
  const cMat =
    24.896 *
    Math.pow(wAirframeLbf, 0.689) *
    Math.pow(vhKtas, 0.624) *
    Math.pow(nUnits, 0.792) *
    cpi2012 *
    fCert10 *
    fCF10 *
    fPress10;

  const cFix = cEngr + cDev + cFt + cTool;
  const qdf95 = Math.pow(0.95, 1.4427 * Math.log(nUnits));

  const vscGear = ctx.config.retractable_gear ? 0 : -17500;
  const cAvionics = 22000;
  const pBhpMax = ctx.config.max_power_sl_w * W_TO_HP;
  const nCyl = pBhpMax < 210 ? 4 : 6;
  const pFit = Math.min(Math.max(pBhpMax, 80), 340);
  const cEngine =
    pBhpMax <= 340
      ? cpi2019 *
        (1007 * Math.pow(nCyl, 3) -
          22620 * Math.pow(nCyl, 2) +
          155800 * nCyl -
          0.01447 * Math.pow(pFit, 3) +
          8.654 * Math.pow(pFit, 2) -
          1394 * pFit -
          203900)
      : 377.4 * pBhpMax * cpi2012;

  const dpIn = 68 + 0.044 * Math.min(pBhpMax, 340);
  const cProp = (17489 - 371 * dpIn + 2.762 * dpIn * dpIn) * cpi2019;

  const vscRaw = vscGear + cAvionics + cEngine + cProp;
  const vscQdf = vscRaw * qdf95;

  const cVarExclIns = (cMfg + cQc + cMat) / nUnits + vscQdf;
  const cTotalExclIns = cFix / nUnits + cVarExclIns;
  const pTarget = Math.round(cTotalExclIns * 1.45);
  const cInsLiab = 0.15 * pTarget;
  const cVar = cVarExclIns + cInsLiab;
  const minSellPrice = cTotalExclIns + cInsLiab;
  const nBreakEven = pTarget > cVar ? cFix / (pTarget - cVar) : Infinity;

  const bizHEngr =
    4.86 *
    Math.pow(wAirframeLbf, 0.777) *
    Math.pow(vhKtas, 0.894) *
    Math.pow(nUnits, 0.163) *
    1.15 *
    fComp1;
  const bizHTool =
    5.99 *
    Math.pow(wAirframeLbf, 0.777) *
    Math.pow(vhKtas, 0.696) *
    Math.pow(nUnits, 0.263) *
    1.05 *
    fTaper2 *
    fComp2;
  const bizHMfg =
    7.37 *
    Math.pow(wAirframeLbf, 0.82) *
    Math.pow(vhKtas, 0.484) *
    Math.pow(nUnits, 0.641) *
    1.05 *
    fComp3;
  const bizCDev = 95.24 * Math.pow(wAirframeLbf, 0.63) * Math.pow(vhKtas, 1.3) * cpi2012 * 1.1 * fComp5;
  const bizCFt =
    2606.51 *
    Math.pow(wAirframeLbf, 0.325) *
    Math.pow(vhKtas, 0.822) *
    Math.pow(nPrototypes, 1.21) *
    cpi2012 *
    1.5;
  const bizCMfg = bizHMfg * rMfg * cpi2012;
  const bizCQc = 0.133 * bizCMfg * 1.5 * fComp9;
  const bizCMat =
    23.066 *
    Math.pow(wAirframeLbf, 0.921) *
    Math.pow(vhKtas, 0.621) *
    Math.pow(nUnits, 0.799) *
    cpi2012 *
    1.15;

  const qFlgt = 300;
  const fMf = 0.3 + (ctx.config.retractable_gear ? 0.02 : 0) + 0.04 + 0.01;
  const cAp = fMf * 60 * qFlgt;
  const cStor = 12 * 250;
  const pCruiseHp = Math.max(ctx.output.p_shaft_w, 1000) * W_TO_HP;
  const sfcLbHpHr = ctx.config.bsfc_kg_per_ws * 3600 * KG_TO_LBF * 745.69987;
  const ffGalHr = (pCruiseHp * sfcLbHpHr) / 6.5;
  const rFuel = 5.21;
  const cFuel = ffGalHr * qFlgt * rFuel;
  const cInsOp = 500 + 0.015 * pTarget;
  const cInsp = 500;
  const cOver = 5 * 1 * qFlgt;
  const iMonth = 0.09 / 12;
  const nPay = 180;
  const cMonthLoan = (pTarget * iMonth) / (1 - Math.pow(1 + iMonth, -nPay));
  const cLoan = 12 * cMonthLoan;
  const cYear = cAp + cStor + cFuel + cInsOp + cInsp + cOver + cLoan;
  const cHr = cYear / qFlgt;
  const cPerNm = cHr / vhKtas;
  const cPerKm = cHr / Math.max(ctx.flight.airspeed_ms * 3.6, 1);

  const cFixOpYr = cStor + cInsOp + cInsp + cLoan;
  const cVarOpHr = (cAp + cFuel + cOver) / qFlgt;
  const lcc10Yr = pTarget + 10 * cFixOpYr + 10 * qFlgt * cVarOpHr;
  const depreciationYr = (pTarget - 0.5 * pTarget) / 10;

  return {
    wEmptyLbf,
    wAirframeLbf,
    wStructSolverLbf,
    vhKtas,
    nUnits,
    qmPerMonth,
    nPrototypes,
    cpi2012,
    cpi2019,
    fComp,
    fTaper2,
    hEngr,
    hTool,
    hMfg,
    nEngrAvg,
    tAcHours,
    cEngr,
    cDev,
    cFt,
    cTool,
    cMfg,
    cQc,
    cMat,
    cFix,
    qdf95,
    pBhpMax,
    nCyl,
    dpIn,
    vscGear,
    cAvionics,
    cEngine,
    cProp,
    vscRaw,
    vscQdf,
    cVarExclIns,
    cTotalExclIns,
    pTarget,
    cInsLiab,
    cVar,
    minSellPrice,
    nBreakEven,
    bizHEngr,
    bizHTool,
    bizHMfg,
    bizCDev,
    bizCFt,
    bizCQc,
    bizCMat,
    qFlgt,
    fMf,
    cAp,
    cStor,
    pCruiseHp,
    sfcLbHpHr,
    ffGalHr,
    rFuel,
    cFuel,
    cInsOp,
    cInsp,
    cOver,
    cMonthLoan,
    cLoan,
    cYear,
    cHr,
    cPerNm,
    cPerKm,
    lcc10Yr,
    depreciationYr,
  };
}

export const chapter: ChapterDefinition = {
  id: 'chapter-02',
  number: 2,
  part: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  partLabel: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  kicker: 'الفصل الثاني · تحليل تكاليف الطائرات (Aircraft Cost Analysis)',
  title: 'تحليل تكاليف الطائرات (Aircraft Cost Analysis)',
  subtitle:
    'ترجمة هندسية شاملة لنماذج تقدير تكاليف التطوير والتصنيع والتشغيل وفق المرجع (الصفحات 33–56): من نموذج دابكا الرابع (DAPCA-IV) وتعديل إيستليك (Eastlake Model) وعلاقات تقدير التكلفة (CERs)، إلى تحليل نقطة التعادل (Break-Even) وتكلفة التشغيل المباشرة (DOC) وتكلفة دورة الحياة (LCC)، مرتبطة حياً بطائرة المختبر وبمخططات تفاعلية مطابقة لأشكال الكتاب (2-1 إلى 2-7).',
  readingMinutes: 34,
  objectives: [
    'استيعاب حالة صناعة الطيران العام (General Aviation Industry) تاريخياً وفق بيانات GAMA (1946–2018) وأثر قوانين المسؤولية الصارمة (Strict Liability) وقانون إنعاش الطيران العام (GARA).',
    'تحليل أساسيات تكاليف التطوير: التكاليف الثابتة (Fixed Cost) والمتغيرة (Variable Cost)، وتكلفة الوحدة (Cost-per-Unit)، ونقطة التعادل (Break-Even Point) والتسعير المتدرج.',
    'تطبيق مفاهيم اقتصاديات النقل الجوي (Air Transport Economics): التدفق النقدي (Cash Flow)، والإهلاك الخطي (Straight-Line Depreciation)، والعائد على الاستثمار (ROI)، وتكلفة المقعد-ميل (CASM)، وتكلفة دورة الحياة (LCC).',
    'استخدام علاقات تقدير التكلفة الإحصائية (Cost Estimating Relationships, CERs) في نموذج إيستليك (Eastlake Model) لطائرات الطيران العام (GA) ورجال الأعمال (Business Aircraft) مع تحديث مؤشر أسعار المستهلك (CPI) ومعامل الخصم الكمي (QDF).',
    'حساب تكلفة المكونات الموردة (Vendor Supplied Components, VSC) للمحركات المكبسية والتوربينية والمراوح وإلكترونيات الطيران، وتقييم دقة النموذج عبر 30 طائرة حقيقية وأثر المواد المركبة (Composites).',
    'حساب تكلفة التشغيل المباشرة (Direct Operational Cost, DOC) السنوية والساعية لكل من الطائرات الخاصة وطائرات رجال الأعمال.',
  ],
  preset: {
    alpha_deg: 2.2,
    altitude_m: 2438.4,
    airspeed_ms: 63.0,
  },
  scene: {
    overlays: { forceVectors: false, axes: true, liftRibbon: false, cgNp: true, vlmPanels: false },
    focus: 'none',
    cameraPreset: 'perspective',
  },
  blocks: [
    /* ======================================================================
       2.1 INTRODUCTION
       ====================================================================== */
    {
      type: 'heading',
      text: '2.1 مقدمة (Introduction)',
      sub: 'الأسئلة الاقتصادية الخمسة في تصميم الطائرات، ونموذج دابكا الرابع (DAPCA-IV)، وتعديل البروفيسور تشارلز إيستليك (Eastlake Model).',
    },
    {
      type: 'prose',
      html: `<p>يمثل تقدير التكلفة المرتبطة بتطوير طائرة جديدة جزءاً لا يتجزأ من <b>عملية التصميم (Design Process)</b>. قد نبتكر أكثر طائرة إثارة للاهتمام في العالم، لكن السؤال الحاسم يظل: هل تستحق تكلفة وجهد التصنيع؟ وإذا اقتنعنا بذلك، فكم طائرة نخطط لتصنيعها؟ وكم ستكلف كل طائرة عند الشراء (Acquisition) وعند التشغيل (Operation)؟ وكم وحدة يجب تسليمها قبل الوصول إلى <b>نقطة التعادل المالي (Financial Break-Even)</b>؟ وكم عدد المهندسين والفنيين المطلوبين لإنجاز المشروع؟ يقدم هذا الفصل الأدوات الهندسية والاقتصادية التي تجيب عن هذه الأسئلة جميعاً.</p>
<p>رغم تداخل حسابات <b>تكلفة الاقتناء (Acquisition Cost)</b>، فإنها تمنح المصمم رؤية شاملة للعوامل التي تحكم سعر بيع الطائرة الجديدة. ننمذج هذه التكلفة في هذا الكتاب باستخدام معادلات خاصة تُسمى <b>علاقات تقدير التكلفة (Cost Estimating Relationships, CERs)</b>، والتي طورتها أصلاً <b>مؤسسة راند (RAND Corporation)</b> لتقدير تكاليف تطوير الطائرات العسكرية الجديدة ضمن منهجية شهيرة تُعرف باسم <b>DAPCA-IV</b> (تكاليف تطوير واقتناء الطائرات — Development and Procurement Costs of Aircraft، وقد سبقتها النسخة المهجورة <code>DAPCA-III</code> عام 1976 في التقرير R-1854-PR)، والموصوفة في ورقة هيس ورومانوف (Hess and Romanoff [1]). تستند علاقات CER إلى معادلات إحصائية مستخلصة من معظم الطائرات العسكرية الأمريكية التي كانت في الإنتاج والخدمة وقت إنشائها، وتسمح بتقدير تكاليف <b>البحث والتطوير والاختبار والتقييم (RDT&amp;E)</b> وحتى حجم القوى العاملة باستخدام معلومات أساسية جداً مثل <b>الوزن الفارغ (Empty Weight)</b> و<b>أقصى سرعة طيران مستوية (Maximum Level Airspeed)</b> و<b>حجم الإنتاج المتوقع (Production Volume)</b>.</p>
<p>لكن نظراً لأن نموذج <b>DAPCA-IV</b> منحاز بطبيعته نحو الطائرات العسكرية الأمريكية، فإنه يبالغ بشدة في تقدير ساعات التصنيع لطائرات الطيران العام (General Aviation, GA). لذا قام البروفيسور الفخري <b>تشارلز إيستليك (Charles Eastlake)</b> من جامعة إمبري-ريدل للطيران (Embry-Riddle Aeronautical University) بتعديل الصياغة الأصلية لتعكس بدقة أكبر تكاليف تطوير وتشغيل طائرات الطيران العام [3]. ويُشار إلى هذا التعديل في هذا الكتاب باسم <b>نموذج إيستليك (Eastlake Model)</b>، ويُقدَّم في نسختين: الأولى لطائرات المراوح (Propeller Aircraft)، والثانية لطائرات رجال الأعمال (Executive / Business Aircraft).</p>
<div class="callout callout-info"><div class="callout-title">تشبيه متجر البقالة: كيف تتنبأ علاقات تقدير التكلفة (CERs) بكل هذا انطلاقاً من أرقام قليلة؟</div><div class="callout-body"><p>كثيراً ما يتساءل الطلاب الأذكياء عن دقة علاقات CER: كيف يمكن التنبؤ بكل تلك الملايين من بيانات بسيطة كالوزن والسرعة؟ تخيل أنك تخطط لافتتاح متجر بقالة في حيك، ويطلب البنك تقديراً للتكلفة الإجمالية (رواتب الموظفين، نفقات تشغيلية Overhead، مخزون، مرافق). يمكنك إما مسح كل متجر يدوياً بجهد باهظ، أو إقناع ملاك المتاجر بمشاركة تكلفة تأسيسهم ومصروفاتهم الشهرية مع <b>مساحة المتجر (Floor Area)</b>. عندها ستكتشف علاقات إحصائية تربط التكلفة بمساحة الأرضية؛ وبمجرد معرفة مساحة متجرك الجديد، تتنبأ بتكاليفه. هكذا بالضبط تعمل علاقات <b>CERs</b> في الطيران!</p></div></div>`,
    },
    {
      type: 'prose',
      html: `<h3>2.1.1 محتويات هذا الفصل (The Content of This Chapter)</h3>
<ul>
  <li><b>القسم 2.1 (Section 2.1):</b> يستعرض حالة صناعة الطيران العام (State of General Aviation)، ويقدّم أساسيات تحليل التكاليف في تصميم الطائرات واقتصاديات النقل الجوي (Air Transport Economics).</li>
  <li><b>القسم 2.2 (Section 2.2):</b> يعرض طرق تقدير تكلفة الاقتناء (Acquisition Cost) لطائرة طيران عام جديدة وفق تعديل <b>نموذج إيستليك (Eastlake Model)</b> المشتق من DAPCA-IV، بطريقتين: الأولى للطائرات ذات المراوح (Propeller-Powered Aircraft) والثانية لنفاثات رجال الأعمال (Business Jets).</li>
  <li><b>القسم 2.3 (Section 2.3):</b> يقدّم طرق تقدير <b>التكلفة التشغيلية المباشرة (Direct Operational Cost, DOC)</b> لكل ساعة طيران لإثبات جدوى الطائرة مقارنةً بمنافساتها، مع نموذج مبسط للإهلاك (Depreciation Model).</li>
</ul>
<h3>2.1.2 استعراض حالة صناعة الطيران العام (A Review of the State of the General Aviation Industry)</h3>
<p>تحذير أولي مهم للمحللين المتحمسين: جميع طرق تقدير التكلفة لها حدود، ولا تعطي سوى <b>قيم تقريبية مبدئية (Ballpark Values)</b>. تُظهر بيانات <b>رابطة مصنعي الطيران العام (GAMA)</b> عبر العقود منذ عام 1946 دروساً قاسية حول صعوبة انتزاع حصة سوقية من المصنعين الراسخين الذين يمتلكون شبكات عالمية من قطع الغيار والصيانة:</p>
<ul>
  <li><b>الطفرة والانهيار بعد الحرب العالمية الثانية (1946–1951):</b> هبط الإنتاج الأمريكي من ذروة <b>35,000 طائرة عام 1946</b> إلى <b>2,302 طائرة عام 1951</b> لأن توقع تحول الطائرة الخاصة إلى «سيارة ثانية» لم يتحقق، فتراكم فائض احتاج أكثر من 5 سنوات لتصريفه، ثم عاد النمو ليبلغ <b>15,768 طائرة عام 1966</b>.</li>
  <li><b>أزمة المسؤولية الصارمة (Strict Liability, 1963) وتراجع 1978–1994:</b> عام 1963 تبنت المحكمة العليا في كاليفورنيا قاعدة <b>المسؤولية الصارمة (Strict Liability)</b> [7] التي تحمّل الشركة مسؤولية الضرر الناتج عن منتجها حتى دون دليل على الإهمال (Negligence). ارتفعت الدعاوى القضائية، فاضطر المصنعون لشراء <b>تأمين المسؤولية عن المنتج (Product Liability Insurance)</b> وإضافته لسعر الطائرة؛ مما رفع الأسعار وأسقط المبيعات من <b>17,811 طائرة عام 1978</b> إلى قاع تاريخي بلغ <b>928 طائرة فقط عام 1994</b>.</li>
  <li><b>قانون إنعاش الطيران العام (GARA, 1994) والركود الاقتصادي:</b> وقّع الرئيس بيل كلينتون عام 1994 قانون <b>GARA</b> (إصلاح الضرر المدني — Tort Reform) لتحديد سقف زمني للمسؤولية، مما أنعش المبيعات تدريجياً حتى بلغت ذروتها العالمية الحديثة <b>4,277 طائرة عام 2007</b>، قبل أن تهبط بفعل أحداث 11 سبتمبر 2001 ثم ركود 2008 إلى نحو <b>2,443 طائرة عام 2018</b> (منها 954 طائرة مكبسية أحادية المحرك، 185 متعددة المحركات، 601 توربوبروب، و703 نفاثة أعمال). والدرس الأهم: النماذج الإحصائية مثل DAPCA-IV تعطي تنبؤات معقولة، لكن <b>الاقتصاد الكلي هو الذي لا يمكن التنبؤ به</b>.</li>
</ul>`,
    },
    {
      type: 'chart',
      chart: 'ch02-gama-world',
      title: 'الشكل 2-1: مبيعات وتسليمات طائرات الطيران العام عالمياً 1994–2018 حسب الفئة (Worldwide GA Deliveries — GAMA)',
      caption: 'انقر على أي سنة أو قم بتصفية الفئات (أحادية، متعددة، توربوبروب، نفاثات أعمال) لمقارنة أثر 11 سبتمبر 2001 وركود 2008.',
    },
    {
      type: 'chart',
      chart: 'ch02-gama-us',
      title: 'الشكل 2-2: تاريخ إنتاج طائرات الطيران العام في الولايات المتحدة وعدد الشركات المبلّغة 1946–2018 (U.S. GA Shipments)',
      caption: 'انقر على المحطات التاريخية (1946–1951، 1963، 1994، 2001، 2008) لمتابعة التحولات التشريعية والاقتصادية.',
    },
    {
      type: 'table',
      caption: 'ملخص المحطات التاريخية في تسليمات صناعة الطيران العام (GAMA Data 1946–2018 — Figures 2-1 & 2-2)',
      headers: ['الحقبة / السنة (Era / Year)', 'حجم التسليمات (Deliveries)', 'الفئة / الحدث المحوري (Key Driver)', 'الدرس الهندسي الاقتصادي (Economic Lesson)'],
      rows: [
        ['1946 ← 1951', '35,000 ← 2,302', 'فائض ما بعد الحرب العالمية الثانية (Post-WWII Overproduction)', 'تشبّع السوق المفاجئ قد يضرب توقعات الإنتاج بأكثر من عشر مرات'],
        ['1963 ← 1966', 'ذروة 15,768', 'حكم المسؤولية الصارمة في كاليفورنيا (Strict Liability Ruling)', 'بداية تراكم كلفة التأمين القضائي على سعر كل طائرة جديدة'],
        ['1978 ← 1994', '17,811 ← 928', 'انفجار أقساط التأمين ثم توقيع قانون GARA 1994 (Tort Reform)', 'إصلاح التشريعات خفف العبء، لكن الحصة السوقية بقيت حساسة للسعر'],
        ['2007 ← 2018', '4,277 ← 2,443', 'ركود 2008 العالمي وتنوع الفئات (954 أحادية، 703 نفاثة أعمال)', 'النماذج الإحصائية ثابتة لكن الاقتصاد الكلي متقلب لا يمكن التنبؤ به'],
      ],
    },
    {
      type: 'prose',
      html: `<h3>2.1.3 أساسيات تحليل تكاليف التطوير (The Basics of Development Cost Analysis)</h3>
<p>في أبسط صوره، يقدّر تحليل تكاليف التطوير التمويل المطلوب لبناء الطائرة والإيرادات المتوقعة للإجابة عن استفسارات المستثمرين حول <b>العائد على الاستثمار (Return on Investment, ROI)</b>، وذلك من خلال أربع علاقات أساسية (دوال خطية منفصلة لأن <i>N</i> عدد صحيح فهي دالة سُلّمية Step Function):</p>
<ul>
  <li><b>التكلفة الكلية (Total Cost, Eq. 2-1):</b> مجموع <b>التكلفة الثابتة (Fixed Cost, C_fix)</b> التي لا تعتمد على عدد الوحدات المنتجة (مثل المرافق والهندسة والاعتماد)، و<b>التكلفة المتغيرة للوحدة (Unit Variable Cost, C_var)</b> مضروبة في حجم الإنتاج (Production Volume, N)، مثل المواد الخام والمحركات.</li>
  <li><b>التكلفة للوحدة (Cost-per-Unit, Eq. 2-2):</b> قسمة التكلفة الكلية على عدد الوحدات <i>N</i>؛ ومع زيادة الإنتاج تتوزع <i>C_fix</i> على وحدات أكثر فتنخفض تكلفة الطائرة الواحدة بحدة ثم تستقر تقاربياً.</li>
  <li><b>سعر الوحدة ودالة الإيرادات (Price-per-Unit &amp; Revenue Function, Eq. 2-3):</b> يُختار سعر البيع <code>P_unit</code> كحل وسط بين التشجيع على المبيعات وتحقيق الربحية، وتساوي الإيرادات <code>R(N) = P_unit × N</code>.</li>
  <li><b>تحليل نقطة التعادل (Break-Even Analysis, Eq. 2-4):</b> يحدد عدد الطائرات <i>N_BE</i> اللازمة لتساوي الإيرادات الكلية مع التكاليف الكلية (Cost-Volume-Profit Analysis): بمساواة <code>C_fix + C_var·N = P_unit·N</code> وإعادة الترتيب نحصل على <code>N_BE = C_fix / (P_unit − C_var)</code>.</li>
</ul>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-total-unit-cost',
        title: 'دوال التكلفة والإيراد ونقطة التعادل (Total Cost, Unit Cost & Break-Even — Eqs. 2-1 to 2-4)',
        tex: String.raw`C(N) = C_{\text{fix}} + C_{\text{var}}\,N, \quad C_{\text{unit}} = \frac{C_{\text{fix}}}{N} + C_{\text{var}}, \quad R(N) = P_{\text{unit}}\,N, \quad N_{\text{BE}} = \frac{C_{\text{fix}}}{P_{\text{unit}} - C_{\text{var}}}`,
        vars: [
          { sym: 'C_{\\text{fix}}', name: 'التكلفة الثابتة الكلية / تكلفة الاعتماد (Fixed / Certification Cost)', unit: '$' },
          { sym: 'C_{\\text{var}}', name: 'التكلفة المتغيرة للوحدة (Unit Variable Cost)', unit: '$/unit' },
          { sym: 'N', name: 'حجم الإنتاج المخطط خلال 5 سنوات (Production Volume)', unit: 'units' },
          { sym: 'P_{\\text{unit}}', name: 'سعر البيع المستهدف للوحدة (Target Unit Retail Price)', unit: '$/unit' },
          { sym: 'N_{\\text{BE}}', name: 'عدد الوحدات لبلوغ نقطة التعادل (Break-Even Units)', unit: 'units' },
        ],
        note: 'الحسابات الحية أدناه مرتبطة مباشرة بوزن وسرعة طائرة المختبر الحالية (بافتراض إنتاج 1,000 وحدة خلال 5 سنوات، وسعر بيع يستهدف هامشاً صحياً فوق تكلفة الوحدة).',
        live: (ctx) => {
          const s = computeLiveCost(ctx);
          const totalC = s.cFix + s.cVar * s.nUnits;
          const totalR = s.pTarget * s.nUnits;
          return {
            substitution: String.raw`N_{\text{BE}} = \frac{${fmtInt(s.cFix)}}{${fmtInt(s.pTarget)} - ${fmtInt(s.cVar)}} = ${fmtInt(s.nBreakEven)}\ \text{units}`,
            rows: [
              { label: 'التكلفة الثابتة (Fixed Cost)', sym: 'C_{fix}', value: `$${fmtInt(s.cFix)}`, accent: 'weight' },
              { label: 'التكلفة المتغيرة للوحدة (Variable Cost/Unit)', sym: 'C_{var}', value: `$${fmtInt(s.cVar)}`, accent: 'drag' },
              { label: 'سعر البيع الأدنى / تكلفة الوحدة (Min Selling Price)', sym: 'C_{unit}', value: `$${fmtInt(s.minSellPrice)}`, accent: 'accent' },
              { label: 'السعر المستهدف (Target Retail Price)', sym: 'P_{unit}', value: `$${fmtInt(s.pTarget)}`, accent: 'thrust' },
              { label: 'نقطة التعادل (Break-Even Volume)', sym: 'N_{BE}', value: `${fmtInt(s.nBreakEven)} طائرة`, accent: 'lift' },
              { label: 'صافي الربح عند 1,000 وحدة (Net Profit @ N=1000)', sym: 'R - C', value: `$${fmtInt(totalR - totalC)}`, accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'prose',
      html: `<h3>2.1.4 مفاهيم مهمة في اقتصاديات النقل الجوي (Important Concepts in Air Transport Economics)</h3>
<p>إلى جانب تكلفة التطوير، يجب على مصمم الطائرات الإلمام بثمانية مفاهيم مالية وتشغيلية أساسية تحكم قرارات المشترين وشركات الطيران:</p>
<ol>
  <li><b>التدفق النقدي (Cash Flow):</b> صافي الأموال الداخلة إلى الشركة والخارجة منها خلال فترة زمنية (فلو كان الرصيد $1,000 وأصبح بعد 3 أشهر $700، يكون التدفق النقدي −$300 أي −$100/شهر). يوضح منحنى التدفق النقدي التراكمي (الشكل 2-3 عن Jacobson &amp; Tsubaki [8]) هبوط الرصيد بشدة تحت الصفر خلال التطوير قبل بدء مبيعات الحجوزات (Position Sales) ثم بدء التسليمات (Deliveries) حتى بلوغ التعادل، مما يؤكد حاجة الفريق الماسة للاستثمار الرأسمالي في المرحلة المبكرة.</li>
  <li><b>الإهلاك (Depreciation, Eq. 2-5):</b> تراجع قيمة الأصل (Asset) مع الزمن من قيمته الأولية <i>C_ini</i> إلى قيمته المتبقية / الخردة (Salvage Value, <i>C_end</i>) بعد عدد من الفترات <i>N_periods</i>. يُمثل <b>الإهلاك الخطي (Straight-Line Depreciation)</b> أبسط طريقة لتقديره (إلى جانب الرصيد المتناقص المزدوج Double-Declining Balance ووحدات الإنتاج Units-of-Production).</li>
  <li><b>رأس مال العمل وحقوق الملكية (Business Capital and Equity):</b> يمثل رأس المال جميع الأصول القابلة للتحويل إلى نقد (حسابات بنكية، ديون العملاء، مخزون، معدات، منشآت، علامة تجارية، قوى عاملة)، بينما تساوي <b>حقوق الملكية (Equity)</b> قيمة الأصول مطروحاً منها الالتزامات / الديون (مثلاً سيارة بـ $10,000 وعليها قرض $7,000 ← حقوق الملكية = $3,000).</li>
  <li><b>التكلفة التشغيلية المباشرة (Direct Operating Cost, DOC):</b> التكاليف الناشئة مباشرة من تشغيل الطائرة، وتشمل قسماً ثابتاً (سعر الشراء، قطع الغيار، التأمين، فوائد القرض، الإهلاك) وقسماً متغيراً (الصيانة، الوقود، الطاقم، الرسوم).</li>
  <li><b>التكلفة التشغيلية غير المباشرة (Indirect Operating Cost, IOC):</b> كل التكاليف التشغيلية غير المرتبطة مباشرة بالاستخدام المباشر للطائرة (شراء المنشآت، الإدارة، التدريب، التسويق، خدمة العملاء).</li>
  <li><b>العائد على الاستثمار (Return on Investment, ROI):</b> نسبة صافي الربح إلى تكلفة الاستثمار <code>(Net Profit) / (Cost of Investment)</code> (مثلاً شراء بـ $100 وبيع بـ $150 ← ROI = 50%).</li>
  <li><b>تكلفة المقعد-ميل المتاح (CASM) والإيراد لكل مقعد-ميل متاح (RASM):</b> في الطيران التجاري، يُقاس المقعد-ميل (Seat-Mile) بحاصل ضرب عدد المقاعد المتاحة في المسافة المقطوعة (مثلاً 100 مقعد × 300 ميل بحري = 30,000 مقعد-ميل متاح)، وتُحسب CASM وRASM بقسمة المصروفات أو الإيرادات على المقاعد-ميل المتاحة.</li>
  <li><b>تكلفة دورة الحياة (Life-Cycle Cost, LCC, Eq. 2-6):</b> إجمالي التكلفة من تصميم الطائرة وشرائها وحتى خروجها من الخدمة (غالباً 10 سنوات لطائرات رجال الأعمال)، وهو المعيار الذي بدأ البنتاغون تطبيقه في الستينيات [9] لأن طائرة رخيصة الشراء قد تكون باهظة الصيانة والوقود على المدى الطويل.</li>
</ol>`,
    },
    {
      type: 'chart',
      chart: 'ch02-cashflow',
      title: 'الشكل 2-3: منحنى التدفق النقدي التراكمي المثالي لمشروع تطوير الطائرة (Idealized Cash Flow History)',
      caption: 'عدّل ذروة العجز التمويلي والتدفق السنوي بعد التسليم، وانقر على معالم الحجوزات والتسليمات والتعادل لفهم التمويل الرأسمالي.',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-depreciation-lcc',
        title: 'الإهلاك الخطي وتكلفة دورة الحياة لعشر سنوات (Depreciation & Life-Cycle Cost — Eqs. 2-5 & 2-6)',
        tex: String.raw`P_{\text{depreciation}} = \frac{C_{\text{ini}} - C_{\text{end}}}{N_{\text{periods}}}, \qquad LCC = P_{\text{purchase}} + N_{\text{periods}}\,C_{\text{fixop}} + N_{\text{flgt hours}}\,C_{\text{op}}`,
        vars: [
          { sym: 'C_{\\text{ini}}', name: 'القيمة الأولية / سعر الشراء (Initial Value / Purchase Price)', unit: '$' },
          { sym: 'C_{\\text{end}}', name: 'القيمة المتبقية بعد انتهاء العمر التشغيلي (Salvage Value)', unit: '$' },
          { sym: 'N_{\\text{periods}}', name: 'عدد الفترات السنوية (Number of Years = 10)', unit: 'yr' },
          { sym: 'C_{\\text{fixop}}', name: 'التكلفة التشغيلية الثابتة سنوياً (Fixed Operational Cost/yr)', unit: '$/yr' },
          { sym: 'C_{\\text{op}}', name: 'التكلفة التشغيلية المتغيرة لكل ساعة طيران (Variable Cost/hr)', unit: '$/h' },
          { sym: 'LCC', name: 'تكلفة دورة الحياة الكاملة (Life-Cycle Cost)', unit: '$' },
        ],
        note: 'هنا نفترض عمراً تقييمياً 10 سنوات بمعدل 300 ساعة طيران سنوياً (3,000 ساعة إجمالية)، وقيمة متبقية 50% من سعر الشراء، مع ربط C_fixop وC_op حياً باستهلاك الوقود وسعر الطائرة الحالية.',
        live: (ctx) => {
          const s = computeLiveCost(ctx);
          const fixOpYr = s.cStor + s.cInsOp + s.cInsp + s.cLoan;
          const varOpHr = (s.cAp + s.cFuel + s.cOver) / s.qFlgt;
          return {
            substitution: String.raw`LCC = ${fmtInt(s.pTarget)} + 10(${fmtInt(fixOpYr)}) + 3000(${fmt(varOpHr, 1)}) = \$${fmtInt(s.lcc10Yr)}`,
            rows: [
              { label: 'سعر الشراء التقديري (Purchase Price)', sym: 'P_{purchase}', value: `$${fmtInt(s.pTarget)}`, accent: 'weight' },
              { label: 'الإهلاك السنوي (Annual Depreciation, 50% salvage)', sym: 'P_{dep}', value: `$${fmtInt(s.depreciationYr)}/yr`, accent: 'warn' },
              { label: 'التشغيل الثابت سنوياً (Fixed Op Cost/yr)', sym: 'C_{fixop}', value: `$${fmtInt(fixOpYr)}`, accent: 'accent' },
              { label: 'التشغيل المتغير بالساعة (Variable Op Cost/hr)', sym: 'C_{op}', value: `$${fmt(varOpHr, 2)}/h`, accent: 'drag' },
              { label: 'تكلفة دورة الحياة لـ 10 سنوات (10-Year LCC)', sym: 'LCC', value: `$${fmtInt(s.lcc10Yr)}`, accent: 'thrust' },
            ],
          };
        },
      },
    },

    /* ======================================================================
       2.2 THE ESTIMATION OF PROJECT DEVELOPMENT COSTS
       ====================================================================== */
    {
      type: 'heading',
      text: '2.2 تقدير تكاليف تطوير المشروع (The Estimation of Project Development Costs)',
      sub: 'نموذج إيستليك (Eastlake Model) لطائرات الطيران العام (GA): المخطط الانسيابي (Fig. 2-4)، مؤشر التضخم CPI، معامل الخصم الكمي (QDF)، وعلاقات CERs من 1 إلى 12.',
    },
    {
      type: 'prose',
      html: `<p>يقدّم هذا القسم نسختين من <b>نموذج إيستليك (Eastlake Model)</b>: إحداهما لطائرات المراوح في الطيران العام (Section 2.2.1)، والأخرى لطائرات رجال الأعمال (Section 2.2.2). يعتمد كلا النموذجين على مدخلين رئيسيين فقط: <b>الوزن المتوقع للهيكل العاري (Bare Airframe Weight, W_airframe)</b> (دون المحركات والإطارات وأنظمة التحكم والمقاعد والتجهيزات، ويمكن تقريبه بـ <b>65% من الوزن الفارغ W_empty</b> إذا غاب التفصيل)، و<b>أقصى سرعة طيران مستوية (Maximum Level Airspeed, V_H)</b> بالعقدة الحقيقية (KTAS)، مع معاملات تصحيح خاصة للقلابات المعقدة (Complex Flaps — مفصلات انزلاقية Translating Hinges، مع استثناء نظام Paralift في سيسنا)، والتضييق (Wing Taper)، والانضغاط (Pressurization)، والمواد المركبة (Composites).</p>
<p>يتبع المخطط الانسيابي للنموذج (الشكل 2-4) مساراً واضحاً من اليسار إلى اليمين: أولاً حساب <b>ساعات العمل (Workhours)</b> عبر CER 1 إلى CER 3 (تعني ساعة العمل أن مهمة تتطلب 20 ساعة عمل يمكن إنجازها بعاملين خلال 10 ساعات)، ثم تحويلها إلى دولارات في CER 4 إلى CER 10 وتقسيمها إلى <b>تكلفة ثابتة / اعتماد (CER 11: C_fix)</b> و<b>تكلفة متغيرة (CER 12: C_var)</b> مع إضافة <b>المكونات الموردة خارجياً (Vendor Supplied Components, VSC)</b> بعد تطبيق <b>معامل الخصم الكمي (Quantity Discount Factor, QDF)</b>، وأخيراً إضافة <b>تأمين مسؤولية المصنِّع (Manufacturer's Liability Insurance)</b> بنسبة <b>12%–17% من سعر البيع</b> (نسبة أقل لطائرات النقل منخفضة الحوادث، وأعلى لطائرات التدريب والأكروبات) للوصول إلى <b>الحد الأدنى لسعر البيع (Minimum Selling Price)</b> قبل إضافة هامش الربح (Markup).</p>
<div class="callout callout-warn"><div class="callout-title">تحديث التضخم عبر مؤشر أسعار المستهلك (Consumer Price Index, CPI)</div><div class="callout-body"><p>طُوِّر نموذج إيستليك الأصلي عام 1986، وقد حدّث المؤلف ثوابت المعادلات (عدا الأسس) في الطبعة الثانية إلى أساس عام <b>2012</b> بضربها في معامل التضخم <code>CPI_{1986→2012} = 2.0969</code>. وعند تطبيق المعادلات في أي سنة لاحقة (مثل 2019 أو 2022)، يُضرب الناتج في <code>CPI_{2012}</code> النسبي إلى يونيو 2012 (ففي أبريل 2019 بلغ <code>CPI_{2012} = 1.10</code> وفق حاسبة مكتب إحصاءات العمل الأمريكي <code>bls.gov</code>). أما معادلات المحرك المكبسي والمراوح المحدثة فمرجعها أبريل 2019 فتستخدم <code>CPI_{2019}</code>.</p></div></div>`,
    },
    {
      type: 'chart',
      chart: 'ch02-eastlake-flow',
      title: 'الشكل 2-4: المخطط الانسيابي التفاعلي لنموذج إيستليك لتقدير التكاليف (Eastlake Cost Model Flowchart)',
      caption: 'انقر على أي عقدة (CER 1–12 أو VSC أو MSP) لمراجعة معادلتها، وقارن بين مثال الكتاب (2-3) وطائرة المختبر الحية مع تبديل المركبات وQDF.',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-qdf',
        title: 'معامل الخصم الكمي للمكونات الموردة (Quantity Discount Factor, QDF — Eq. 2-7)',
        tex: String.raw`QDF = \left(F_{\text{EXP}}\right)^{1.4427\,\ln N}`,
        vars: [
          { sym: 'F_{\\text{EXP}}', name: 'فعالية الخبرة / منحنى التعلم (Experience Effectiveness: 0.80–0.95)', unit: '—' },
          { sym: 'N', name: 'عدد الوحدات المنتجة (Number of Units Produced)', unit: 'units' },
          { sym: 'QDF', name: 'معامل الخصم الكمي المطبق على أسعار الموردين (Quantity Discount Factor)', unit: '—' },
        ],
        note: 'يوصي المؤلف باعتماد F_EXP = 0.95 لأنها تطابق التطبيقات الصناعية الواقعية؛ وعند N = 1,000 وحدة تعطي خصماً قدره 0.5998 (توفير ~40% عند الشراء بالجملة). تجنّب تطبيق QDF تلقائياً على المحركات إذا رفض الموردون خفض السعر أو في الإنتاج الصغير.',
        live: (ctx) => {
          const s = computeLiveCost(ctx);
          const qdf90 = Math.pow(0.9, 1.4427 * Math.log(s.nUnits));
          const qdf85 = Math.pow(0.85, 1.4427 * Math.log(s.nUnits));
          const savings = s.vscRaw - s.vscQdf;
          return {
            substitution: String.raw`QDF_{95\%}(1000) = (0.95)^{1.4427\ln(1000)} = ${fmt(s.qdf95, 4)}`,
            rows: [
              { label: 'معامل الخصم عند 95% (الموصى به)', sym: 'QDF_{95}', value: fmt(s.qdf95, 4), accent: 'lift' },
              { label: 'معامل الخصم عند 90% (مقارنة)', sym: 'QDF_{90}', value: fmt(qdf90, 4), accent: 'accent' },
              { label: 'معامل الخصم عند 85% (مقارنة)', sym: 'QDF_{85}', value: fmt(qdf85, 4), accent: 'warn' },
              { label: 'مجموع VSC بدون خصم (Raw VSC)', sym: 'VSC_{raw}', value: `$${fmtInt(s.vscRaw)}`, accent: 'drag' },
              { label: 'مجموع VSC بعد QDF 95% (Discounted VSC)', sym: 'VSC_{QDF}', value: `$${fmtInt(s.vscQdf)}`, accent: 'thrust' },
              { label: 'الوفورات لكل طائرة من الشراء بالجملة (Bulk Savings)', sym: '\\Delta VSC', value: `$${fmtInt(savings)}`, accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'chart',
      chart: 'ch02-qdf',
      title: 'الشكل 2-5: معامل الخصم الكمي (QDF) اعتماداً على فعالية الخبرة المفترضة (80%–95%)',
      caption: 'بدّل نسبة فعالية الخبرة وحرك منزلق حجم الإنتاج N (10–2,000 وحدة) لرؤية مقدار الخصم المباشر على المكونات الموردة.',
    },

    /* ---- Lab 1: Weight & Speed Sensitivity ---- */
    {
      type: 'lab',
      title: 'المختبر 1: حساسية ساعات العمل والتكلفة لوزن الهيكل وسرعة الطائرة (Airframe Weight & Speed Lab)',
      intro:
        'في معادلات إيستليك، السرعة القصوى (V_H) مرفوعة للأس 1.526 في الهندسة و1.89 في الدعم التطويري! حرّك أبعاد الجناح والجسم والسرعة وراقب كيف تتغير كتلة الهيكل الفارغ (Empty Weight) وكيف تقفز ساعات الهندسة والتكلفة الثابتة فوراً.',
      params: [
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 7.0, max: 16.0, step: 0.2, decimals: 1 },
        { key: 'area_m2', label: 'مساحة الجناح (Wing Area)', symbol: 'S', unit: 'm²', min: 10.0, max: 25.0, step: 0.5, decimals: 1 },
        { key: 'fuselage_length_m', label: 'طول الجسم (Fuselage Length)', symbol: 'L_f', unit: 'm', min: 6.0, max: 13.0, step: 0.2, decimals: 1 },
        { key: 'fuselage_diameter_m', label: 'قطر الجسم (Fuselage Diameter)', symbol: 'D_f', unit: 'm', min: 0.9, max: 2.2, step: 0.05, decimals: 2 },
        { key: 'airspeed_ms', label: 'السرعة الجوية / التصميمية القصوى (Airspeed)', symbol: 'V_H', unit: 'm/s', min: 40.0, max: 125.0, step: 1.0, decimals: 1 },
      ],
      note: 'زيادة السرعة أو تضخيم أبعاد الجسم والجناح ترفع الوزن الفارغ والقدرة اللازمة فتضاعف تكلفة الاعتماد (Certification Cost). راقب الطائرة ثلاثية الأبعاد وهي تتغير هندسياً بالتوازي مع الأرقام الاقتصادية.',
    },
    {
      type: 'results',
      title: 'مؤشرات الوزن والسرعة الحية في نموذج إيستليك (Live Weight, Speed & Eastlake Cost Summary)',
      metrics: [
        { label: 'الوزن الفارغ من الحلّال (Empty Weight)', symbol: 'W_{empty}', unit: 'lbf', digits: 0, accent: 'weight', value: (c) => computeLiveCost(c).wEmptyLbf },
        { label: 'وزن الهيكل العاري 65% (Airframe Skeleton)', symbol: 'W_{airframe}', unit: 'lbf', digits: 0, accent: 'weight', value: (c) => computeLiveCost(c).wAirframeLbf },
        { label: 'مجموع هيكل الحلّال جناح+جسم+ذيل (Solver Struct)', symbol: 'W_{struct}', unit: 'lbf', digits: 0, accent: 'accent', value: (c) => computeLiveCost(c).wStructSolverLbf },
        { label: 'السرعة الحقيقية بالعقدة (Airspeed KTAS)', symbol: 'V_H', unit: 'KTAS', digits: 1, accent: 'thrust', value: (c) => computeLiveCost(c).vhKtas },
        { label: 'التكلفة الثابتة الكلية (Total Fixed / Cert Cost)', symbol: 'C_{fix}', unit: '$', digits: 0, accent: 'warn', value: (c) => computeLiveCost(c).cFix },
        { label: 'التكلفة المتغيرة للوحدة (Unit Variable Cost)', symbol: 'C_{var}', unit: '$', digits: 0, accent: 'drag', value: (c) => computeLiveCost(c).cVar },
        { label: 'الحد الأدنى لسعر البيع (Minimum Selling Price)', symbol: 'MSP', unit: '$', digits: 0, accent: 'lift', value: (c) => computeLiveCost(c).minSellPrice },
        { label: 'وحدات نقطة التعادل (Break-Even Units)', symbol: 'N_{BE}', unit: 'units', digits: 0, accent: 'lift', value: (c) => computeLiveCost(c).nBreakEven },
      ],
    },

    /* ---- Equations: CER 1..3 ---- */
    {
      type: 'equation',
      block: {
        id: 'eq-eastlake-workhours',
        title: 'علاقات ساعات العمل الثلاث في نموذج إيستليك (Eastlake CER 1–3: Engineering, Tooling & Manufacturing — Eqs. 2-8 to 2-10)',
        tex: String.raw`\begin{aligned}
H_{\text{ENGR}} &= 0.0396\,W_{\text{airframe}}^{0.791}\,V_H^{1.526}\,N^{0.183}\,F_{\text{CERT1}}\,F_{\text{CF1}}\,F_{\text{COMP1}}\,F_{\text{PRESS1}} \\
H_{\text{TOOL}} &= 1.0032\,W_{\text{airframe}}^{0.764}\,V_H^{0.899}\,N^{0.178}\,Q_m^{0.066}\,F_{\text{CF2}}\,F_{\text{COMP2}}\,F_{\text{PRESS2}}\,F_{\text{TAPER2}} \\
H_{\text{MFG}} &= 9.6613\,W_{\text{airframe}}^{0.74}\,V_H^{0.543}\,N^{0.524}\,F_{\text{CERT3}}\,F_{\text{CF3}}\,F_{\text{COMP3}}
\end{aligned}`,
        vars: [
          { sym: 'W_{\\text{airframe}}', name: 'وزن الهيكل العاري ≈ 0.65 W_empty (Bare Airframe Weight)', unit: 'lbf' },
          { sym: 'V_H', name: 'أقصى سرعة مستوية بالعقدة الحقيقية (Max Level Airspeed)', unit: 'KTAS' },
          { sym: 'Q_m', name: 'معدل الإنتاج الشهري N/60 (Monthly Production Rate ≈ 17)', unit: 'units/mo' },
          { sym: 'F_{\\text{CERT}}', name: 'معامل الشهادة: LSA (0.67 هندسة / 0.75 تصنيع) أو Part 23 (1.0)', unit: '—' },
          { sym: 'F_{\\text{COMP}}', name: 'معامل المواد المركبة: 1+f_comp للهندسة/العدد و1+0.25f_comp للتصنيع', unit: '—' },
          { sym: 'F_{\\text{TAPER2}}', name: 'معامل التضييق للعدد: 0.95 لجناح ثابت الوتر و1.0 لجناح مستدق', unit: '—' },
        ],
        note: 'ملاحظة المثال 2-1 التحذيرية: متوسط ساعات تصنيع الوحدة t_AC يفترض خط إنتاج مصقولاً بالكامل؛ أما أولى الطائرات فقد تستغرق 5 إلى 20 ضعف هذا الزمن، وهو ما يسبب تعثر الشركات الناشئة ذات السيولة المحدودة.',
        live: (ctx) => {
          const s = computeLiveCost(ctx);
          return {
            substitution: String.raw`H_{\text{ENGR}} = 0.0396(${fmtInt(s.wAirframeLbf)})^{0.791}(${fmt(s.vhKtas, 1)})^{1.526}(1000)^{0.183} = ${fmtInt(s.hEngr)}\ \text{h}`,
            rows: [
              { label: 'ساعات الهندسة (Engineering Workhours)', sym: 'H_{ENGR}', value: `${fmtInt(s.hEngr)} h`, accent: 'accent' },
              { label: 'ساعات العدد والقوالب (Tooling Workhours)', sym: 'H_{TOOL}', value: `${fmtInt(s.hTool)} h`, accent: 'warn' },
              { label: 'ساعات التصنيع لـ 1,000 طائرة (Manufacturing Workhours)', sym: 'H_{MFG}', value: `${fmtInt(s.hMfg)} h`, accent: 'drag' },
              { label: 'متوسط عدد المهندسين على 5 سنوات (Avg Engineers, 40h×48wk)', sym: 'N_{ENGR}', value: `${fmt(s.nEngrAvg, 1)} مهندساً`, accent: 'lift' },
              { label: 'زمن تصنيع الطائرة الواحدة (Avg Time per Unit)', sym: 't_{AC}', value: `${fmtInt(s.tAcHours)} h/unit`, accent: 'thrust' },
              { label: 'معامل التضييق للعدد (Tooling Taper Factor)', sym: 'F_{TAPER2}', value: fmt(s.fTaper2, 2), accent: 'accent' },
            ],
          };
        },
      },
    },

    /* ---- Lab 2: Wing Geometry & Manufacturing Complexity ---- */
    {
      type: 'lab',
      title: 'المختبر 2: مقايضات هندسة الجناح ومعاملات التصنيع (Wing Planform & Tooling Cost Lab)',
      intro:
        'ثبّت الجناح بتحريك نسبة التضييق (Taper Ratio, λ) إلى 1.0 (جناح ثابت الوتر Rectangular Wing)؛ ستلاحظ هبوط معامل العدد F_TAPER2 من 1.0 إلى 0.95 (توفير 5% من كلفة القوالب والعدد!)، بينما تؤثر السماكة ومعامل الحمل الأقصى ومساحات الذيل على وزن الهيكل المعدني.',
      params: [
        { key: 'taper_ratio', label: 'نسبة التضييق (Taper Ratio)', symbol: 'λ', unit: '—', min: 0.4, max: 1.0, step: 0.02, decimals: 2, hint: 'عند λ ≥ 0.98 يصبح الجناح ثابت الوتر وينخفض F_TAPER2 إلى 0.95.' },
        { key: 'thickness_ratio', label: 'السماكة النسبية (Thickness Ratio)', symbol: 't/c', unit: '—', min: 0.08, max: 0.18, step: 0.005, decimals: 3 },
        { key: 'ult_load_factor', label: 'معامل الحمل الأقصى (Ultimate Load Factor)', symbol: 'n_ult', unit: 'g', min: 3.5, max: 7.5, step: 0.2, decimals: 1 },
        { key: 'h_area_m2', label: 'مساحة الذيل الأفقي (Horizontal Tail Area)', symbol: 'S_H', unit: 'm²', min: 1.8, max: 5.5, step: 0.1, decimals: 1 },
        { key: 'v_area_m2', label: 'مساحة الذيل الرأسي (Vertical Tail Area)', symbol: 'S_V', unit: 'm²', min: 0.8, max: 3.0, step: 0.1, decimals: 1 },
      ],
      note: 'الجناح المستطيل ثابت الوتر (λ = 1) أسهل في التصنيع (نفس الضلع Rib بطول الجناح) وأقل كلفة في العدد (Tooling)، لكنه أقل كفاءة أيروديناميكية مقارنة بالجناح المستدق.',
    },
    {
      type: 'results',
      title: 'أثر الهندسة الإنشائية على الكتلة وساعات التصنيع (Structural Mass & Tooling Impact)',
      metrics: [
        { label: 'كتلة الجناح (Wing Mass)', symbol: 'm_{wing}', unit: 'kg', digits: 1, accent: 'weight', value: (c) => c.output.weights.m_wing_kg },
        { label: 'كتلة الذيل (Empennage Mass)', symbol: 'm_{tail}', unit: 'kg', digits: 1, accent: 'weight', value: (c) => c.output.weights.m_tail_kg },
        { label: 'معامل تضييق العدد (Tooling Taper Factor)', symbol: 'F_{TAPER2}', digits: 2, accent: 'lift', value: (c) => computeLiveCost(c).fTaper2 },
        { label: 'تكلفة الهندسة (Engineering Cost)', symbol: 'C_{ENGR}', unit: '$', digits: 0, accent: 'accent', value: (c) => computeLiveCost(c).cEngr },
        { label: 'تكلفة العدد والقوالب (Tooling Cost)', symbol: 'C_{TOOL}', unit: '$', digits: 0, accent: 'warn', value: (c) => computeLiveCost(c).cTool },
        { label: 'تكلفة التصنيع الكلية (Manufacturing Labor)', symbol: 'C_{MFG}', unit: '$', digits: 0, accent: 'drag', value: (c) => computeLiveCost(c).cMfg },
      ],
    },

    /* ---- Equations: Fixed CERs 4..7 & 11 + Logistic Eq. 2-14 ---- */
    {
      type: 'equation',
      block: {
        id: 'eq-eastlake-fixed-cers',
        title: 'علاقات التكاليف الثابتة / تكلفة الاعتماد (CER 4–7 & CER 11 — Eqs. 2-11 to 2-15 & 2-19)',
        tex: String.raw`\begin{aligned}
C_{\text{ENGR}} &= H_{\text{ENGR}}\,R_{\text{ENGR}}\,CPI_{2012}, \qquad C_{\text{TOOL}} = H_{\text{TOOL}}\,R_{\text{TOOL}}\,CPI_{2012} \\
C_{\text{DEV}} &= 0.06458\,W_{\text{airframe}}^{0.873}\,V_H^{1.89}\,N_P^{0.346}\,CPI_{2012}\,F_{\text{CERT5}}\,F_{\text{CF5}}\,F_{\text{COMP5}}\,F_{\text{PRESS5}} \\
C_{\text{FT}} &= 0.009646\,W_{\text{airframe}}^{1.16}\,V_H^{1.3718}\,N_P^{1.281}\,CPI_{2012}\,F_{\text{CERT6}} \\
C_{\text{fix}} &= C_{\text{ENGR}} + C_{\text{DEV}} + C_{\text{FT}} + C_{\text{TOOL}}
\end{aligned}`,
        vars: [
          { sym: 'R_{\\text{ENGR}}, R_{\\text{TOOL}}', name: 'معدل أجر الساعة شامل النفقات العامة ($92/h هندسة، $61/h عدد في 2012)', unit: '$/h' },
          { sym: 'N_P', name: 'عدد النماذج الأولية للاختبار (Number of Prototypes = 4)', unit: 'units' },
          { sym: 'CPI_{2012}', name: 'مؤشر أسعار المستهلك مقارنة بـ 2012 (1.10 في أبريل 2019)', unit: '—' },
          { sym: 'C_{\\text{DEV}}', name: 'تكلفة الدعم التطويري والإداري واللوجستي (Development Support)', unit: '$' },
          { sym: 'C_{\\text{FT}}', name: 'تكلفة عمليات اختبارات الطيران والاعتماد (Flight Test Operations)', unit: '$' },
        ],
        note: 'احذر تقليل أجور الساعة ($92، $61، $53) لتبدو كرواتب صافية؛ فالمهندس الذي يتقاضى $48/ساعة ($100k/سنة) يكلّف الشركة $44/ساعة إضافية كنفقات عامة ومزايا (Overhead & Benefits). وتبلغ كلفة اختبار طائرة GA متقدمة عادةً $2M–$3M مقابل نحو $250,000 لطائرة LSA.',
        live: (ctx) => {
          const s = computeLiveCost(ctx);
          return {
            substitution: String.raw`C_{\text{fix}} = ${fmtInt(s.cEngr)} + ${fmtInt(s.cDev)} + ${fmtInt(s.cFt)} + ${fmtInt(s.cTool)} = \$${fmtInt(s.cFix)}`,
            rows: [
              { label: 'تكلفة الهندسة (CER 4: Engineering)', sym: 'C_{ENGR}', value: `$${fmtInt(s.cEngr)}`, accent: 'accent' },
              { label: 'تكلفة الدعم التطويري (CER 5: Development Support)', sym: 'C_{DEV}', value: `$${fmtInt(s.cDev)}`, accent: 'accent' },
              { label: 'تكلفة اختبارات الطيران (CER 6: Flight Test)', sym: 'C_{FT}', value: `$${fmtInt(s.cFt)}`, accent: 'warn' },
              { label: 'تكلفة العدد والقوالب (CER 7: Tooling)', sym: 'C_{TOOL}', value: `$${fmtInt(s.cTool)}`, accent: 'warn' },
              { label: 'إجمالي التكلفة الثابتة / الاعتماد (CER 11: Fixed Cost)', sym: 'C_{fix}', value: `$${fmtInt(s.cFix)}`, accent: 'weight' },
              { label: 'حصة الوحدة من التكلفة الثابتة (@ N=1000)', sym: 'C_{fix}/N', value: `$${fmtInt(s.cFix / s.nUnits)}`, accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-flight-test-logistics',
        title: 'النموذج اللوجستي البديل لتكلفة اختبارات الطيران والاعتماد (Logistic Flight Test Cost — Eq. 2-14)',
        tex: String.raw`C_{\text{FT}} = \left(12\,N_P\,C_P + 12\,C_{\text{flight}} + N_{\text{gc}}\,S_{\text{gc}} + N_{\text{pilot}}\,S_{\text{pilot}} + N_{\text{fte}}\,S_{\text{fte}} + C_{\text{misc}}\right)\frac{N_{\text{month}}}{12}`,
        vars: [
          { sym: 'C_P, C_{\\text{flight}}', name: 'التشغيل الشهري لكل نموذج أولي + تكاليف الحظيرة والقياس عن بعد شهرياً', unit: '$/mo' },
          { sym: 'N_{\\text{gc}}, N_{\\text{pilot}}, N_{\\text{fte}}', name: 'أعداد الطاقم الأرضي، طياري الاختبار، ومهندسي اختبارات الطيران', unit: 'persons' },
          { sym: 'S_{\\text{gc}}, S_{\\text{pilot}}, S_{\\text{fte}}', name: 'متوسط الراتب السنوي لكل فئة في برنامج الاختبار', unit: '$/yr' },
          { sym: 'N_{\\text{month}}', name: 'مدة برنامج اختبارات الطيران بالأشهر (مثلاً 24 شهراً)', unit: 'months' },
        ],
        note: 'يُستخدم هذا التعبير اللوجستي (المعادلة 2-14) عندما تتوفر تفاصيل رواتب طاقم الاختبار وطائرة المرافقة (Chase Plane, C_misc) بدلاً من الصيغة الإحصائية العامة (2-13). التقييم الحي أدناه يحاكي برنامجاً نموذجياً لـ 24 شهراً مع عدد النماذج الأولية (4).',
        live: (ctx) => {
          const s = computeLiveCost(ctx);
          const nP = s.nPrototypes;
          const cP = 3500;
          const cFlight = 15000;
          const staffYr = 4 * 65000 + 2 * 135000 + 3 * 110000; // $860k/yr
          const cMiscYr = 12 * 4000;
          const nMonth = 24;
          const cFtLog = (12 * nP * cP + 12 * cFlight + staffYr + cMiscYr) * (nMonth / 12);
          return {
            substitution: String.raw`C_{\text{FT,log}} = \left(12(${nP})(3500)+12(15000)+${fmtInt(staffYr)}+48000\right)\frac{24}{12} = \$${fmtInt(cFtLog)}`,
            rows: [
              { label: 'تشغيل النماذج + المنشآت سنوياً (Prototypes + Hangar/Telemetry)', sym: '12(N_PC_P+C_{flt})', value: `$${fmtInt(12 * nP * cP + 12 * cFlight)}/yr`, accent: 'accent' },
              { label: 'رواتب الطاقم والطيارين والمهندسين (4 GC + 2 Pilots + 3 FTE)', sym: '\\sum N\\,S', value: `$${fmtInt(staffYr)}/yr`, accent: 'warn' },
              { label: 'تكلفة 24 شهراً وفق النموذج اللوجستي (Eq. 2-14)', sym: 'C_{FT,log}', value: `$${fmtInt(cFtLog)}`, accent: 'thrust' },
              { label: 'مقارنة بالتقدير الإحصائي من CER 6 (Eq. 2-13)', sym: 'C_{FT,CER6}', value: `$${fmtInt(s.cFt)}`, accent: 'weight' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-eastlake-var-cers',
        title: 'علاقات التكاليف المتغيرة والحد الأدنى لسعر البيع (CER 8–10 & CER 12 — Eqs. 2-16 to 2-20)',
        tex: String.raw`\begin{aligned}
C_{\text{MFG}} &= H_{\text{MFG}}\,R_{\text{MFG}}\,CPI_{2012}, \qquad C_{\text{QC}} = 0.13\,C_{\text{MFG}}\,F_{\text{CERT9}}\,F_{\text{COMP9}} \\
C_{\text{MAT}} &= 24.896\,W_{\text{airframe}}^{0.689}\,V_H^{0.624}\,N^{0.792}\,CPI_{2012}\,F_{\text{CERT10}}\,F_{\text{CF10}}\,F_{\text{PRESS10}} \\
C_{\text{var}} &= \frac{C_{\text{MFG}} + C_{\text{QC}} + C_{\text{MAT}}}{N} + C_{\text{VSC}} + C_{\text{INS}}
\end{aligned}`,
        vars: [
          { sym: 'R_{\\text{MFG}}', name: 'معدل أجر التصنيع ($53/h في يونيو 2012)', unit: '$/h' },
          { sym: 'C_{\\text{QC}}', name: 'تكلفة ضبط الجودة والفحص (Quality Control Cost)', unit: '$' },
          { sym: 'C_{\\text{MAT}}', name: 'تكلفة المواد الخام والمعدات (Materials/Equipment Cost)', unit: '$' },
          { sym: 'C_{\\text{VSC}}', name: 'تكلفة المكونات الموردة بعد QDF (Vendor Supplied Components)', unit: '$/unit' },
          { sym: 'C_{\\text{INS}}', name: 'تأمين مسؤولية المنتج (12%–17% من سعر البيع؛ هنا 15%)', unit: '$/unit' },
        ],
        note: 'خصم العجلات الثابتة (VSC 1): تفترض معادلات DAPCA-IV وجود عجلات قابلة للسحب، لذا يُطرح $17,500 لكل طائرة إذا كانت العجلات ثابتة (أو يُخفض عند تطبيق QDF؛ وكان هذا الخصم $7,500 في الطبعة الأولى وتم تحديثه بالـ CPI حتى أبريل 2019).',
        live: (ctx) => {
          const s = computeLiveCost(ctx);
          return {
            substitution: String.raw`C_{\text{var}} = \frac{${fmtInt(s.cMfg + s.cQc + s.cMat)}}{1000} + ${fmtInt(s.vscQdf)} + ${fmtInt(s.cInsLiab)} = \$${fmtInt(s.cVar)}`,
            rows: [
              { label: 'تكلفة التصنيع المباشر (CER 8: Manufacturing)', sym: 'C_{MFG}', value: `$${fmtInt(s.cMfg)}`, accent: 'drag' },
              { label: 'تكلفة ضبط الجودة (CER 9: Quality Control)', sym: 'C_{QC}', value: `$${fmtInt(s.cQc)}`, accent: 'warn' },
              { label: 'تكلفة المواد والمعدات (CER 10: Materials)', sym: 'C_{MAT}', value: `$${fmtInt(s.cMat)}`, accent: 'accent' },
              { label: 'تعديل العجلات الثابتة (VSC 1 Gear Discount)', sym: 'VSC_1', value: `$${fmtInt(s.vscGear)}`, accent: 'lift' },
              { label: 'تأمين مسؤولية المصنع 15% (Product Liability)', sym: 'C_{INS}', value: `$${fmtInt(s.cInsLiab)}`, accent: 'weight' },
              { label: 'إجمالي التكلفة المتغيرة للوحدة (CER 12: Variable Cost)', sym: 'C_{var}', value: `$${fmtInt(s.cVar)}`, accent: 'thrust' },
            ],
          };
        },
      },
    },

    /* ---- Tables 2-1, 2-2, 2-3, 2-4 + Figs 2-6 & 2-7 ---- */
    {
      type: 'table',
      caption: 'الجدولان 2-1 و2-4: مقارنة ساعات العمل وتكلفة الوحدة بين طائرة مركبة (Composite) وألومنيوم (Aluminum) — أمثلة 2-1 إلى 2-3 (W_airframe=1100 lbf, V_H=185 KTAS, N=1000, 310 BHP)',
      headers: ['البند الهندسي / المالي (Item)', 'الطائرة المركبة (Composite AC)', 'طائرة الألومنيوم (Aluminum AC)', 'النسبة (Ratio Comp/Al)'],
      rows: [
        ['ساعات الهندسة (Engineering Workhours, H_ENGR)', '205,670 h (21 مهندساً)', '102,835 h (11 مهندساً)', '2.00'],
        ['ساعات العدد والقوالب (Tooling Workhours, H_TOOL)', '190,300 h (20 فنياً)', '95,150 h (10 فنيين)', '2.00'],
        ['ساعات التصنيع (Manufacturing Labor, H_MFG)', '1,366,628 h (1,367 h/unit)', '1,093,303 h (1,093 h/unit)', '1.25'],
        ['إجمالي تكلفة الاعتماد للوحدة (Certification Cost / Unit)', '$36,444 ($36.44M إجمالي)', '$19,153 ($19.15M إجمالي)', '1.90'],
        ['عمالة التصنيع للوحدة (Manufacturing Labor / Unit)', '$79,674', '$63,740', '1.25'],
        ['ضبط الجودة للوحدة (Quality Control / Unit)', '$15,537', '$8,286', '1.87'],
        ['المواد والمكونات الموردة + التأمين (Materials + VSC + 15% Ins)', '$197,600 (بدون QDF)', '$197,600 (بدون QDF)', '1.00'],
        ['الحد الأدنى لسعر البيع (Minimum Selling Price, no QDF)', '$339,255', '$298,779', '1.14 (أغلى بـ 25–30% تصنيعياً)'],
      ],
    },
    {
      type: 'table',
      caption: 'الجدول 2-2: النطاقات السعرية التقريبية لحزم إلكترونيات الطيران (Avionics Packages, 2019) وبيانات محركات ومراوح VSC 3 & 4',
      headers: ['فئة الطائرة (Aircraft Class)', 'حزمة إلكترونيات الطيران (Avionics, 2019)', 'نظام الدفع والمروحة (Propulsion & Propeller VSC)'],
      rows: [
        ['فائقة الخفة (Ultralight)', '≈ $2,000', 'مروحة مركبة ثنائية $1,500–$2,000 (Eq. 2-25) / ثلاثية $1,800–$2,400 (Eq. 2-26)'],
        ['طائرة رياضية خفيفة (Light-Sport Aircraft, LSA)', '$4,000 – $8,000', 'محرك مكبسي خفيف + مروحة مركبة ثابتة/قابلة للضبط'],
        ['مكبسية أحادية المحرك (Single-Engine Piston)', '$6,000 – $35,000', 'محرك مكبسي (Eq. 2-21) + مروحة ثابتة الخطوة (Eq. 2-27) أو ثابتة السرعة ($9.5k–$19k)'],
        ['توربوبروب أحادي ومكبسية ثنائية (Turboprop / Twin Piston)', '$35,000 – $60,000', 'توربوبروب (Eq. 2-22: 377.4·N_ENG·P_SHP·CPI) + مروحة 3/4 شفرات'],
        ['توربوبروب متعدد المحركات (Multiengine Turboprop)', '$40,000 – $100,000', 'مروحة ثابتة السرعة 4 شفرات: C_CSP = 1593·D_p − 104323 (Eq. 2-30)'],
        ['نفاثات رجال الأعمال (Business Jets: Small / High-End)', '$200k–$300k / $1.2M–$2.5M', 'نفاث توربيني (Eq. 2-23) أو مروحي توربيني (Eq. 2-24: 1035.9·N_ENG·T_o^0.8356·CPI)'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-vsc-engines-props',
        title: 'تسعير المحركات والمراوح ضمن المكونات الموردة (VSC 3 & VSC 4 — Eqs. 2-21 to 2-30)',
        tex: String.raw`\begin{aligned}
C_{\text{PP,piston}} &= N_{\text{ENG}}\,CPI_{2019}\left(1007N_{\text{cyl}}^3 - 22620N_{\text{cyl}}^2 + 155800N_{\text{cyl}} - 0.01447P_{\text{BHP}}^3 + 8.654P_{\text{BHP}}^2 - 1394P_{\text{BHP}} - 203900\right) \\
C_{\text{PP,turboprop}} &= 377.4\,N_{\text{ENG}}\,P_{\text{SHP}}\,CPI_{2012}, \quad C_{\text{PP,turbojet}} = 868.1\,N_{\text{ENG}}\,T_o^{0.8356}\,CPI_{2012}, \quad C_{\text{PP,turbofan}} = 1035.9\,N_{\text{ENG}}\,T_o^{0.8356}\,CPI_{2012} \\
C_{\text{FXP,Al-2bl}} &= \left(17489 - 371D_p + 2.762D_p^2\right)CPI_{2019}, \qquad C_{\text{CSP,Al-4bl}} = \left(1593D_p - 104323\right)CPI_{2019}\;\;(90''<D_p<106'')
\end{aligned}`,
        vars: [
          { sym: 'N_{\\text{ENG}}, N_{\\text{cyl}}', name: 'عدد المحركات وعدد الأسطوانات (4 أو 6 في المكبسي)', unit: '—' },
          { sym: 'P_{\\text{BHP}}, P_{\\text{SHP}}', name: 'القدرة الفرملية للمكبسي وقدرة العمود للتوربوبروب', unit: 'hp' },
          { sym: 'T_o', name: 'الدفع الاسمي للمحرك النفاث أو المروحي التوربيني (Rated Thrust)', unit: 'lbf' },
          { sym: 'D_p', name: 'قطر المروحة بالبوصة (Propeller Diameter)', unit: 'in' },
          { sym: 'C_{\\text{FXP}}, C_{\\text{CSP}}', name: 'سعر المروحة ثابتة الخطوة (Eq. 2-27) أو ثابتة السرعة 4 شفرات (Eq. 2-30)', unit: '$' },
        ],
        note: 'تُحدَّث معادلات المحرك المكبسي والمراوح بمرجع أبريل 2019 (CPI_2019)، مع إضافة ~$50,000 للنسخ المزودة بشاحن توربيني (Turbocharged). تتراوح المراوح ثابتة السرعة ثنائية الشفرات بين $9,500–$12,500 (Eq. 2-28) وثلاثية الشفرات بين $11,500–$19,000 (Eq. 2-29).',
        live: (ctx) => {
          const s = computeLiveCost(ctx);
          const tpCost = 377.4 * s.pBhpMax * s.cpi2012;
          const eqThrustLbf = Math.max(s.pBhpMax * 2.5, 400);
          const tfCost = 1035.9 * Math.pow(eqThrustLbf, 0.8356) * s.cpi2012;
          return {
            substitution: String.raw`P_{\text{BHP}} = ${fmt(s.pBhpMax, 1)}\ \text{hp}\ (N_{\text{cyl}}=${s.nCyl}),\quad C_{\text{PP}} = \$${fmtInt(s.cEngine)},\quad C_{\text{FXP}}(${fmt(s.dpIn, 1)}'') = \$${fmtInt(s.cProp)}`,
            rows: [
              { label: 'القدرة القصوى بالحصان (Max Rated Power)', sym: 'P_{BHP}', value: `${fmt(s.pBhpMax, 1)} hp`, accent: 'thrust' },
              { label: 'سعر المحرك المكبسي/النشط (VSC 3 Engine Cost)', sym: 'C_{PP}', value: `$${fmtInt(s.cEngine)}`, accent: 'warn' },
              { label: 'مقارنة بسعر التوربوبروب المكافئ (Turboprop Eq. 2-22)', sym: 'C_{TP}', value: `$${fmtInt(tpCost)}`, accent: 'accent' },
              { label: 'تقدير محرك مروحي توربيني مكافئ الدفع (Turbofan Eq. 2-24)', sym: 'C_{TF}', value: `$${fmtInt(tfCost)}`, accent: 'weight' },
              { label: 'قطر المروحة المقدّر (Propeller Diameter)', sym: 'D_p', value: `${fmt(s.dpIn, 1)} in`, accent: 'lift' },
              { label: 'سعر المروحة ثابتة الخطوة (VSC 4 Prop Cost)', sym: 'C_{FXP}', value: `$${fmtInt(s.cProp)}`, accent: 'drag' },
            ],
          };
        },
      },
    },
    {
      type: 'chart',
      chart: 'ch02-unit-price',
      title: 'الشكل 2-6: الحد الأدنى لسعر البيع مقابل عدد الوحدات المنتجة (Minimum Selling Price vs. Units Produced — Example 2-3b)',
      caption: 'اسحب منزلق الإنتاج N وقارن منحنى المركبات بالألومنيوم ومعامل QDF لتلاحظ الانخفاض السريع ثم الاستقرار التقاربي.',
    },
    {
      type: 'chart',
      chart: 'ch02-breakeven',
      title: 'الشكل 2-7: تحليل نقطة التعادل للمثال 2-4 والتسعير المتدرج في التمرين 4 (Break-Even Analysis)',
      caption: 'بدّل بين أسعار المثال 2-4 ($233,117 و$300k و$350k ← 1000 / 353 / 238 وحدة) أو اختبر التسعير المتدرج P1→P2 في التمرين 4 (485 وحدة).',
    },

    /* ---- Lab 3: Propulsion, Fuel Burn & Operational DOC Lab ---- */
    {
      type: 'lab',
      title: 'المختبر 3: مختبر الدفع واستهلاك الوقود وتكلفة التشغيل الساعية (Propulsion & Operational DOC Lab)',
      intro:
        'عدّل قدرة المحرك وكفاءة المروحة والاستهلاك النوعي للوقود (BSFC) وارتفاع الطيران. سيعيد الحلّال حساب القدرة المطلوبة للرحلة وتدفق الوقود (gal/h)، ثم يضخ الأرقام مباشرة في نموذج تكلفة التشغيل المباشرة (DOC) لحساب الكلفة السنوية والساعية.',
      params: [
        { key: 'max_power_sl_w', label: 'القدرة القصوى عند سطح البحر (Max SL Power)', symbol: 'P_{SL}', unit: 'W', min: 60000, max: 350000, step: 5000, decimals: 0 },
        { key: 'prop_efficiency', label: 'كفاءة المروحة (Propeller Efficiency)', symbol: 'η_p', unit: '—', min: 0.6, max: 0.9, step: 0.01, decimals: 2 },
        { key: 'bsfc_kg_per_ws', label: 'الاستهلاك النوعي للوقود (BSFC)', symbol: 'BSFC', unit: 'kg/(W·s)', min: 4.5e-8, max: 1.3e-7, step: 2e-9, decimals: 9 },
        { key: 'altitude_m', label: 'ارتفاع الرحلة (Cruise Altitude)', symbol: 'h', unit: 'm', min: 0, max: 6000, step: 250, decimals: 0 },
        { key: 'fuel_mass_kg', label: 'كتلة الوقود القابل للاستخدام (Usable Fuel Mass)', symbol: 'm_f', unit: 'kg', min: 50, max: 300, step: 5, decimals: 1 },
      ],
      note: 'رفع كفاءة المروحة أو خفض BSFC يقلّصان استهلاك الوقود بالساعة (FF_C) فوراً، مما يخفض الفاتورة السنوية للوقود وتكلفة دورة الحياة (LCC) لـ 10 سنوات حتى لو ارتفع سعر الشراء.',
    },
    {
      type: 'results',
      title: 'أداء الوقود وتكلفة التشغيل المباشرة الحية (Live Propulsion & GA DOC Dashboard @ 300 h/yr)',
      metrics: [
        { label: 'تدفق الوقود بالساعة (Fuel Flow)', symbol: 'FF_C', unit: 'gal/h', digits: 2, accent: 'drag', value: (c) => computeLiveCost(c).ffGalHr },
        { label: 'الاستهلاك النوعي بالوحدات التقليدية (SFC)', symbol: 'SFC_C', unit: 'lb/hp·h', digits: 3, accent: 'accent', value: (c) => computeLiveCost(c).sfcLbHpHr },
        { label: 'فاتورة الوقود السنوية (Annual Fuel Cost)', symbol: 'C_{FUEL}', unit: '$', digits: 0, accent: 'warn', value: (c) => computeLiveCost(c).cFuel },
        { label: 'تكلفة الصيانة السنوية (Annual Maintenance)', symbol: 'C_{AP}', unit: '$', digits: 0, accent: 'accent', value: (c) => computeLiveCost(c).cAp },
        { label: 'إجمالي التكلفة السنوية (Total Annual DOC)', symbol: 'C_{YEAR}', unit: '$', digits: 0, accent: 'weight', value: (c) => computeLiveCost(c).cYear },
        { label: 'التكلفة لكل ساعة طيران (Cost per Flight Hour)', symbol: 'C_{HR}', unit: '$/h', digits: 1, accent: 'thrust', value: (c) => computeLiveCost(c).cHr },
        { label: 'التكلفة لكل ميل بحري (Cost per NM)', symbol: 'C_{NM}', unit: '$/NM', digits: 2, accent: 'lift', value: (c) => computeLiveCost(c).cPerNm },
        { label: 'المدى الأقصى في الحلّال (Solver Range)', symbol: 'R', unit: 'km', digits: 0, accent: 'lift', value: (c) => c.output.range_km },
      ],
    },

    /* ---- Dialogue ---- */
    {
      type: 'dialogue',
      scene: 'اجتماع مراجعة التصميم والاقتصاد الهندسي — قاعة التمويل (Design Review)',
      lines: [
        {
          who: CAST.junior.name,
          role: CAST.junior.role,
          text: 'إذا بنينا الهيكل بالكامل من ألياف الكربون (Composites) وزدنا السرعة القصوى (V_H) بمقدار 30 عقدة، سنحصل على أجمل طائرة في المعرض! لماذا يعترض فريق التمويل؟',
          tone: 'junior',
        },
        {
          who: CAST.aero.name,
          role: CAST.aero.role,
          text: 'انظر إلى الأسس في معادلات إيستليك (Eastlake Model): السرعة القصوى مرفوعة للأس 1.526 في ساعات الهندسة و1.89 في الدعم التطويري، والمواد المركبة تضاعف معامل الهندسة والعدد إلى (2.0). هذا يعني قفزة تقارب 90% في تكلفة الاعتماد!',
          tone: 'aero',
        },
        {
          who: CAST.chief.name,
          role: CAST.chief.role,
          text: 'والسوق يضع سقفاً للسعر! إذا أضفنا 15% تأمين مسؤولية المنتج (Product Liability) ولم بعن المصنع سوى 100 أو 200 طائرة بدلاً من 1,000، فقد يتجاوز الحد الأدنى لسعر البيع (Minimum Selling Price) قدرة الزبائن قبل أن نصل لنقطة التعادل (Break-Even).',
          tone: 'chief',
        },
        {
          who: CAST.cafe.name,
          role: CAST.cafe.role,
          text: 'ولا تنسوا المالك بعد الشراء! طائرة توفر 3 جالونات وقود في الساعة أو صيانتها سهلة (Easy Engine Access & Fixed Gear) تمنح المالك تكلفة ساعة طيران (C_HR) أقل بوضوح على مدى 10 سنوات.',
          tone: 'cafe',
        },
      ],
    },

    /* ---- 2.2.2 Business Aircraft + 2.2.3 Accuracy ---- */
    {
      type: 'heading',
      text: '2.2.2 تكلفة تطوير طائرة رجال أعمال ودقة نموذج إيستليك (Business Aircraft & Model Accuracy)',
      sub: 'نموذج إيستليك المكيَّف لطائرات رجال الأعمال (14 CFR Part 23 مقابل Part 25)، وتحليل دقة التنبؤ على 30 طائرة حقيقية (Table 2-5).',
    },
    {
      type: 'prose',
      html: `<p>في القسم <b>2.2.2</b>، يكيّف إيستليك المعادلات الإحصائية لطائرات رجال الأعمال (Business / Executive Aircraft)، فتقترب الصياغة كثيراً من نموذج <b>DAPCA-IV</b> الأصلي، مع إدخال معامل الشهادة <code>F_CERT</code> للتمييز بين متطلبات <code>14 CFR Part 23</code> و<code>14 CFR Part 25</code> الأكثر صرامة وكلفة (بمعاملات 1.05 إلى 1.50 في اختبارات الطيران وضبط الجودة).</p>
<p>وفي القسم <b>2.2.3 (كلمة حول دقة نموذج إيستليك — A Word About the Accuracy of the Eastlake Model)</b>، يختبر المؤلف النموذج بمقارنة <b>الحد الأدنى لسعر البيع المتنبأ به (① Minimum Selling Price)</b> مع <b>سعر التجزئة الفعلي عام 2018 (② 2018 Retail Price [10])</b> لـ 30 طائرة طيران عام (الجدول 2-5: 24 أحادية المحرك + 6 ثنائية المحرك) باستخدام إنتاج السنوات الخمس 2014–2018 [5] وتأمين مسؤولية 15%. القاعدة الذهبية: تتراوح النسبة عادة بين <b>0.8 و1.2</b>، ولكن كلما قل عدد الوحدات المنتجة زاد انحراف النموذج صعوداً فوق سعر السوق الفعلي، لأن التكلفة الثابتة (C_fix) تُقسم على عدد ضئيل من الطائرات (كما في الشكل 2-6 و2-7).</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-bizjet-eastlake',
        title: 'نموذج إيستليك لطائرات رجال الأعمال — شهادة Part 25 مقارنة بـ Part 23 (Business Aircraft CERs — Eqs. 2-31 to 2-37)',
        tex: String.raw`\begin{aligned}
H_{\text{ENGR,biz}} &= 4.86\,W_{\text{airframe}}^{0.777}\,V_H^{0.894}\,N^{0.163}\,F_{\text{CERT1}}\,F_{\text{CF1}}\,F_{\text{COMP1}}\,F_{\text{PRESS1}} \\
H_{\text{TOOL,biz}} &= 5.99\,W_{\text{airframe}}^{0.777}\,V_H^{0.696}\,N^{0.263}\,F_{\text{CERT2}}\,F_{\text{TAPER2}}\,F_{\text{CF2}}\,F_{\text{COMP2}}\,F_{\text{PRESS2}} \\
H_{\text{MFG,biz}} &= 7.37\,W_{\text{airframe}}^{0.82}\,V_H^{0.484}\,N^{0.641}\,F_{\text{CERT3}}\,F_{\text{CF3}}\,F_{\text{COMP3}} \\
C_{\text{DEV,biz}} &= 95.24\,W_{\text{airframe}}^{0.63}\,V_H^{1.3}\,CPI_{2012}\,F_{\text{CERT5}}\dots, \quad C_{\text{FT,biz}} = 2606.51\,W_{\text{airframe}}^{0.325}\,V_H^{0.822}\,N_P^{1.21}\,CPI_{2012}\,F_{\text{CERT6}}
\end{aligned}`,
        vars: [
          { sym: 'F_{\\text{CERT1,biz}}', name: '1.0 لـ Part 23، و1.15 لـ Part 25 (تطبيقات نقل الركاب الأكبر)', unit: '—' },
          { sym: 'F_{\\text{CERT6,biz}}', name: '1.0 لـ Part 23، و1.50 لـ Part 25 في اختبارات الطيران وضبط الجودة (Eq. 2-36: 0.133)', unit: '—' },
          { sym: 'C_{\\text{MAT,biz}}', name: 'معادلة المواد 23.066 · W^0.921 · V_H^0.621 · N^0.799 · CPI_2012 (Eq. 2-37)', unit: '$' },
        ],
        note: 'ملاحظة: يطبّق الحساب الحي أدناه معاملات Part 25 لطائرات رجال الأعمال على أبعاد وسرعة الطائرة الحالية لتوضيح الفارق الضخم في كلفة التطوير والاعتماد مقارنة بنموذج GA الخفيف.',
        live: (ctx) => {
          const s = computeLiveCost(ctx);
          const bizFix = s.bizHEngr * 92 * s.cpi2012 + s.bizCDev + s.bizCFt + s.bizHTool * 61 * s.cpi2012;
          return {
            substitution: String.raw`H_{\text{ENGR,biz}} = ${fmtInt(s.bizHEngr)}\ \text{h},\quad C_{\text{fix,biz(Part 25)}} = \$${fmtInt(bizFix)}`,
            rows: [
              { label: 'ساعات الهندسة لرجال الأعمال (Part 25)', sym: 'H_{ENGR,biz}', value: `${fmtInt(s.bizHEngr)} h`, accent: 'accent' },
              { label: 'ساعات العدد لرجال الأعمال (Part 25)', sym: 'H_{TOOL,biz}', value: `${fmtInt(s.bizHTool)} h`, accent: 'warn' },
              { label: 'ساعات التصنيع لرجال الأعمال (Part 25)', sym: 'H_{MFG,biz}', value: `${fmtInt(s.bizHMfg)} h`, accent: 'drag' },
              { label: 'الدعم التطويري لرجال الأعمال (Eq. 2-34)', sym: 'C_{DEV,biz}', value: `$${fmtInt(s.bizCDev)}`, accent: 'accent' },
              { label: 'اختبارات الطيران لرجال الأعمال (Eq. 2-35)', sym: 'C_{FT,biz}', value: `$${fmtInt(s.bizCFt)}`, accent: 'warn' },
              { label: 'إجمالي التكلفة الثابتة لـ Part 25 (Biz Fixed Cost)', sym: 'C_{fix,biz}', value: `$${fmtInt(bizFix)}`, accent: 'weight' },
            ],
          };
        },
      },
    },
    {
      type: 'chart',
      chart: 'ch02-accuracy',
      title: 'القسم 2.2.3 (الجدول 2-5): التحقق التفاعلي من دقة نموذج إيستليك على 30 طائرة حقيقية (Predicted / Retail Ratio)',
      caption: 'انقر على أي نقطة لتفقد السعر المتنبأ به مقارنة بسعر التجزئة الفعلي 2018، ولاحظ تركز الانحرافات الحادة عند أحجام الإنتاج المنخفضة جداً (< 50 طائرة).',
    },
    {
      type: 'table',
      caption: 'الجدول 2-5 الكامل: مقارنة الحد الأدنى لسعر البيع المتنبأ به وفق إيستليك مع سعر السوق الفعلي لعام 2018 (30 طائرة: 24 أحادية + 6 ثنائية المحرك)',
      headers: ['الطائرة والطراز (Aircraft Model)', 'الإنتاج في 5 سنوات (Units)', '① الحد الأدنى المتنبأ به (Predicted)', '② سعر التجزئة 2018 (Retail)', 'النسبة ①/② (Ratio)'],
      rows: [
        ['سيسنا C-172 (Cessna C-172 — أحادية)', '633', '$320,819', '$425,000', '0.755'],
        ['سيسنا C-182 (Cessna C-182)', '160', '$538,610', '$480,000', '1.122'],
        ['سيسنا T206H (Cessna T206H)', '202', '$603,393', '$665,000', '0.907'],
        ['سيسنا TTx (Cessna TTx)', '121', '$1,018,588', '$715,000', '1.425'],
        ['أفيات هسكي A1C-180 (Aviat Husky A1C-180)', '181', '$313,069', '$257,278', '1.217'],
        ['أفيات هسكي A1C-200 (Aviat Husky A1C-200)', '181', '$332,075', '$314,064', '1.057'],
        ['بيتشكرافت بونانزا G36 (Beechcraft Bonanza G36)', '108', '$903,681', '$815,000', '1.109'],
        ['سيروس SR20 (Cirrus SR20)', '208', '$669,860', '$439,000', '1.526'],
        ['سيروس SR22 (Cirrus SR22)', '648', '$528,012', '$609,900', '0.866'],
        ['سيروس SR22T (Cirrus SR22T)', '805', '$551,810', '$709,900', '0.777'],
        ['دايموند DA20-C1 (Diamond DA20-C1)', '69', '$657,541', '$234,800', '2.800'],
        ['دايموند DA40 XLT (Diamond DA40 XLT)', '364', '$433,516', '$389,800', '1.112'],
        ['دايموند DA40 Tundra (Diamond DA40 Tundra)', '364', '$468,554', '$455,000', '1.030'],
        ['دايموند DA40 NG (Diamond DA40 NG)', '364', '$481,681', '$429,890', '1.120'],
        ['ماهيندرا إيرفان 8 (Mahindra Airvan 8)', '56', '$968,573', '$798,256', '1.213'],
        ['ماهيندرا إيرفان 8 توربو (Mahindra Airvan 8 Turbo)', '56', '$998,224', '$827,133', '1.207'],
        ['بايبر واريور (Piper Warrior)', '50', '$641,177', '$340,000', '1.886'],
        ['بايبر آرتشر LX (Piper Archer LX)', '291', '$338,101', '$372,400', '0.908'],
        ['بايبر آرتشر DX (Piper Archer DX)', '291', '$340,952', '$412,000', '0.828'],
        ['بايبر أرو (Piper Arrow)', '36', '$1,009,712', '$467,000', '2.162'],
        ['بايبر ماتريكس (Piper Matrix — N=13!)', '13', '$4,194,726', '$916,680', '4.576'],
        ['بايبر M350 (Piper M350)', '126', '$1,114,711', '$1,178,000', '0.946'],
        ['تيكنام P2010 (Tecnam P2010)', '80', '$572,458', '$344,160', '1.663'],
        ['تيكنام P2010 IO-390 (Tecnam P2010 IO-390)', '100', '$566,270', '$399,360', '1.418'],
        ['بيتشكرافت بارون G58 (Twin-Engine Piston)', '120', '$1,671,978', '$1,400,000', '1.194'],
        ['دايموند DA42-VI (Twin-Engine Piston)', '214', '$969,797', '$739,800', '1.311'],
        ['دايموند DA62 (Twin-Engine Piston)', '101', '$1,459,803', '$1,100,000', '1.327'],
        ['بايبر PA-44-180 سيمينول (Twin-Engine Piston)', '103', '$1,093,653', '$699,990', '1.562'],
        ['بايبر PA-34-220T سينيكا (Twin-Engine Piston)', '24', '$3,156,045', '$999,900', '3.156'],
        ['تيكنام P2006T (Twin-Engine Piston)', '154', '$698,467', '$443,900', '1.573'],
      ],
    },

    /* ======================================================================
       2.3 ESTIMATING AIRCRAFT OPERATIONAL COSTS
       ====================================================================== */
    {
      type: 'heading',
      text: '2.3 تقدير التكاليف التشغيلية للطائرات (Estimating Aircraft Operational Costs)',
      sub: 'تكلفة الملكية والتشغيل لكل ساعة طيران (Cost-of-Ownership): نموذج الطيران العام الخاص (Section 2.3.1) ونموذج طائرات رجال الأعمال (Section 2.3.2).',
    },
    {
      type: 'prose',
      html: `<p>لا تقتصر مهمة المصمم وقسم المبيعات على تسعير الطائرة عند الشراء، بل تشمل إقناع العميل بأن <b>تكلفة الملكية والتشغيل لكل ساعة طيران (Cost-of-Ownership per Flight Hour)</b> منافسة لمثيلاتها. تتراوح ساعات الطيران السنوية <code>Q_FLGT</code> في الطيران العام بين نحو <b>100 ساعة/سنة</b> للطائرة قليلة الاستخدام، و<b>300 ساعة/سنة</b> كمتوسط واقعي للطيران الشخصي (≈ 5.75 ساعة أسبوعياً؛ نطاق شخصي 100–500 ساعة)، وتصل إلى <b>1,000 ساعة/سنة فأكثر</b> لطائرات التدريب (مثلاً 4 ساعات × 5 أيام × 52 أسبوعاً = 1,040 ساعة من أصل 8,760 ساعة في السنة).</p>
<p>في القسم <b>2.3.1 (الطيران العام الخاص — Privately Owned GA)</b>، يفترض النموذج الأساسي طائرة بمروحة ثابتة الخطوة وعجلات ثابتة معتمدة وفق 14 CFR Part 23 لا يدفع مالكها أجر طيار (المالك هو الطيار)، وتتطلب <b>0.3 ساعة عمل صيانة لكل ساعة طيران</b> (<code>F_MF</code>) قابلة للتعديل بثمانية معاملات <code>F_1 ... F_8</code> (تخصم −0.15 إذا قام المالك بالصيانة المسموحة قانوناً، وتخصم −0.10 لشهادة LSA، وتضيف +0.02 لصعوبة الوصول للمحرك أو العجلات القابلة للسحب أو راديو VFR أو القلابات المعقدة، و+0.04 لأجهزة IFR، و+0.01 لخزانات الوقود المدمجة Integral / Wet Wings).</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-ga-maintenance',
        title: 'نسبة وتكلفة الصيانة السنوية في الطيران العام (GA Maintenance Ratio & Cost — Eqs. 2-38 & 2-39)',
        tex: String.raw`C_{\text{AP}} = F_{\text{MF}}\,R_{\text{AP}}\,Q_{\text{FLGT}}, \qquad F_{\text{MF}} = 0.30 + F_1 + F_2 + F_3 + F_4 + F_5 + F_6 + F_7 + F_8`,
        vars: [
          { sym: 'F_{\\text{MF}}', name: 'نسبة ساعات عمل الصيانة إلى ساعات الطيران (Maintenance-to-Flight-Hour Ratio)', unit: '—' },
          { sym: 'R_{\\text{AP}}', name: 'أجرة ميكانيكي هيكل ومحركات معتمد (A&P Mechanic Rate: $53–$67/h)', unit: '$/h' },
          { sym: 'Q_{\\text{FLGT}}', name: 'عدد ساعات الطيران السنوية (Annual Flight Hours = 300 h)', unit: 'h/yr' },
          { sym: 'F_1 \\dots F_8', name: 'معاملات التعديل: المالك (-0.15)، الوصول (+0.02)، سحب العجلات (+0.02)، IFR (+0.04)، الخزان (+0.01)، قلاب (+0.02)، LSA (-0.10)', unit: '—' },
        ],
        note: 'يتطابق هذا الحساب الحي مع سيناريو المثال 2-5 (شهادة Part 23، ميكانيكي A&P بـ $60/ساعة، أجهزة IFR، خزانات وقود مدمجة) ويعكس حالة العجلات القابلة للسحب (F_3) تلقائياً.',
        live: (ctx) => {
          const s = computeLiveCost(ctx);
          const f3 = ctx.config.retractable_gear ? 0.02 : 0.0;
          return {
            substitution: String.raw`F_{\text{MF}} = 0.30 + ${fmt(f3, 2)} + 0.04 + 0.01 = ${fmt(s.fMf, 2)},\quad C_{\text{AP}} = ${fmt(s.fMf, 2)}(60)(300) = \$${fmtInt(s.cAp)}`,
            rows: [
              { label: 'نسبة ساعات الصيانة إلى الطيران (Maintenance Ratio)', sym: 'F_{MF}', value: fmt(s.fMf, 2), accent: 'accent' },
              { label: 'معامل العجلات (Landing Gear Factor)', sym: 'F_3', value: fmt(f3, 2), accent: 'warn' },
              { label: 'ساعات الصيانة السنوية (Annual Maint Workhours)', sym: 'F_{MF} Q_{FLGT}', value: `${fmt(s.fMf * s.qFlgt, 1)} h/yr`, accent: 'drag' },
              { label: 'تكلفة الصيانة السنوية (Annual Maintenance Cost)', sym: 'C_{AP}', value: `$${fmtInt(s.cAp)}/yr`, accent: 'weight' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-ga-fuel-storage-ins',
        title: 'تكلفة الوقود والتخزين والتأمين والفحص السنوي والعمرة (Fuel, Storage, Insurance & Overhaul — Eqs. 2-40 to 2-44)',
        tex: String.raw`\begin{aligned}
C_{\text{STOR}} &= 12\,R_{\text{STOR}}, \qquad C_{\text{FUEL}} = \frac{P_{\text{HPC}}\,SFC_C\,Q_{\text{FLGT}}\,R_{\text{FUEL}}}{6.5} = FF_C\,Q_{\text{FLGT}}\,R_{\text{FUEL}} \\
C_{\text{INS}} &= 500 + 0.015\,C_{\text{AC}}, \qquad C_{\text{INSP}} = \$500, \qquad C_{\text{OVER}} = 5\,N_{\text{ENG}}\,Q_{\text{FLGT}}
\end{aligned}`,
        vars: [
          { sym: 'R_{\\text{STOR}}', name: 'إيجار الحظيرة الشهري ($250–$300/شهر في GA)', unit: '$/mo' },
          { sym: 'FF_C', name: 'معدل استهلاك الوقود أثناء الرحلة (كثافة وقود الطيران ≈ 6.5 lb/gal)', unit: 'gal/h' },
          { sym: 'R_{\\text{FUEL}}', name: 'سعر الجالون من الوقود ($5.21/gal في Eq. 2-41)', unit: '$/gal' },
          { sym: 'C_{\\text{AC}}', name: 'القيمة المؤمَّن عليها للطائرة (Insured Value = Purchase Price)', unit: '$' },
          { sym: 'C_{\\text{OVER}}', name: 'صندوق العمرة الدورية للمحرك (TBO ≈ 2,000 h، عمرة $10,000 ← $5/h)', unit: '$/yr' },
        ],
        note: 'ترتبط معادلة الوقود هنا بالقدرة الفعلية للعمود (p_shaft_w) ومعدل BSFC المحسوبين حياً من الحلّال الأيروديناميكي عند الارتفاع والسرعة المختارين.',
        live: (ctx) => {
          const s = computeLiveCost(ctx);
          return {
            substitution: String.raw`C_{\text{FUEL}} = ${fmt(s.ffGalHr, 2)} \times 300 \times 5.21 = \$${fmtInt(s.cFuel)},\quad C_{\text{INS}} = 500 + 0.015(${fmtInt(s.pTarget)}) = \$${fmtInt(s.cInsOp)}`,
            rows: [
              { label: 'تكلفة الحظيرة والتخزين السنوية (Annual Storage)', sym: 'C_{STOR}', value: `$${fmtInt(s.cStor)}/yr`, accent: 'accent' },
              { label: 'معدل تدفق الوقود الحي (Live Cruise Fuel Flow)', sym: 'FF_C', value: `${fmt(s.ffGalHr, 2)} gal/h`, accent: 'drag' },
              { label: 'تكلفة الوقود السنوية (Annual Fuel Cost)', sym: 'C_{FUEL}', value: `$${fmtInt(s.cFuel)}/yr`, accent: 'warn' },
              { label: 'التأمين السنوي (Annual Insurance)', sym: 'C_{INS}', value: `$${fmtInt(s.cInsOp)}/yr`, accent: 'weight' },
              { label: 'الفحص السنوي + صندوق العمرة (Inspection + Overhaul)', sym: 'C_{INSP}+C_{OVER}', value: `$${fmtInt(s.cInsp + s.cOver)}/yr`, accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-ga-loan-total-doc',
        title: 'أقساط القرض وإجمالي التكلفة السنوية والساعية (Loan Payment & Total GA DOC — Eqs. 2-45 to 2-48)',
        tex: String.raw`\begin{aligned}
C_{\text{month}} &= \frac{P\,i}{1 - 1/(1+i)^n}, \qquad C_{\text{LOAN}} = 12\,C_{\text{month}} \\
C_{\text{YEAR}} &= C_{\text{AP}} + C_{\text{STOR}} + C_{\text{FUEL}} + C_{\text{INS}} + C_{\text{INSP}} + C_{\text{OVER}} + C_{\text{LOAN}}, \qquad C_{\text{HR}} = \frac{C_{\text{YEAR}}}{Q_{\text{FLGT}}}
\end{aligned}`,
        vars: [
          { sym: 'P', name: 'أصل القرض الممول (Principal Borrowed)', unit: '$' },
          { sym: 'i', name: 'سعر الفائدة الشهري (APR / 12؛ مثلاً 9%/12 = 0.0075)', unit: '—' },
          { sym: 'n', name: 'عدد الدفعات الشهرية (15 سنة × 12 = 180 شهراً)', unit: 'months' },
          { sym: 'C_{\\text{YEAR}}', name: 'إجمالي تكلفة الملكية والتشغيل السنوية (Total Yearly Cost)', unit: '$/yr' },
          { sym: 'C_{\\text{HR}}', name: 'التكلفة المباشرة لكل ساعة طيران (Cost per Flight Hour)', unit: '$/h' },
        ],
        note: 'في المثال 2-5 لطائرة بـ $350,000 وبقرض 15 عاماً بفائدة 9% و300 ساعة/سنة، بلغت التكلفة السنوية $83,649 أي نحو $279/ساعة (نصفها تقريباً قسط القرض $42,599/سنة).',
        live: (ctx) => {
          const s = computeLiveCost(ctx);
          return {
            substitution: String.raw`C_{\text{YEAR}} = \$${fmtInt(s.cYear)},\qquad C_{\text{HR}} = \frac{${fmtInt(s.cYear)}}{300} = \$${fmt(s.cHr, 1)}/\text{h}`,
            rows: [
              { label: 'القسط الشهري للقرض (Monthly Loan Payment)', sym: 'C_{month}', value: `$${fmtInt(s.cMonthLoan)}/mo`, accent: 'weight' },
              { label: 'القسط السنوي للقرض (Annual Loan Payment)', sym: 'C_{LOAN}', value: `$${fmtInt(s.cLoan)}/yr`, accent: 'warn' },
              { label: 'إجمالي التكلفة السنوية (Total Annual Cost)', sym: 'C_{YEAR}', value: `$${fmtInt(s.cYear)}/yr`, accent: 'drag' },
              { label: 'التكلفة لكل ساعة طيران (Hourly Operating Cost)', sym: 'C_{HR}', value: `$${fmt(s.cHr, 2)}/h`, accent: 'thrust' },
              { label: 'التكلفة لكل ميل بحري (Cost per Nautical Mile)', sym: 'C_{NM}', value: `$${fmt(s.cPerNm, 2)}/NM`, accent: 'lift' },
              { label: 'التكلفة لكل كيلومتر (Cost per Kilometer)', sym: 'C_{km}', value: `$${fmt(s.cPerKm, 2)}/km`, accent: 'accent' },
            ],
          };
        },
      },
    },
    {
      type: 'chart',
      chart: 'ch02-doc-breakdown',
      title: 'القسم 2.3: تحليل مكونات التكلفة التشغيلية المباشرة السنوية والساعية (GA vs. Business Jet DOC Breakdown)',
      caption: 'بدّل بين الطائرة الخاصة (مثال 2-5: $83,649/yr = $279/hr) ونفاثة الأعمال الصغيرة (جدول 2-6)، وحرّك ساعات الطيران وسعر الوقود.',
    },

    /* ---- 2.3.2 Business Aircraft DOC & 2.3.3 Summary ---- */
    {
      type: 'prose',
      html: `<h3>2.3.2 التكلفة التشغيلية المباشرة لطائرة رجال الأعمال (Direct Operational Cost of a Business Aircraft)</h3>
<p>تفترض هذه الصياغة تشغيل الطائرة بطاقم محترف وصيانة عالية الجودة (100 إلى 600 ساعة/سنة). هنا ترتفع نسبة الصيانة الأساسية إلى <code>F_MF = 2.00 + F_1 + ... + F_6</code> (حيث يضيف تعقيد Part 25 وحده +0.50، والوصول الصعب أو العجلات القابلة للسحب أو الإلكترونيات المعقدة أو القلابات المعقدة +0.20 لكل منها، والخزانات المدمجة +0.10)، وتستخدم كثافة وقود النفاثات <b>6.7 lb/gal</b> (Eq. 2-51)، وتتراوح رسوم الفحص السنوي بين <b>$1,000 و$15,000</b> (Eq. 2-52)، ويرتفع صندوق عمرة المحركات التوربينية (TBO من 4,000 إلى 6,000 ساعة بتكلفة $30k–$40k) إلى <code>7.5 · N_ENG · Q_FLGT</code> (Eq. 2-53)، كما تضاف <b>تكلفة الطاقم (Crew Cost)</b> بنظام الساعات <code>C_CREW = N_CREW · R_CREW · Q_FLGT</code> ($50–$150/ساعة لكل فرد) أو برواتب سنوية ثابتة (كما في جدول 2-6 المعتمد على بيانات Conklin &amp; de Decker [9]).</p>
<h3>2.3.3 خلاصة حول التكلفة التشغيلية للطائرات (A Word About Aircraft Operational Cost)</h3>
<p>لمقارنة أي طائرة جديدة بمنافساتها، يجب على المصمم تقديم ثلاثة أرقام رئيسية للعميل: <b>(أ) إجمالي التكلفة الثابتة السنوية (Total Annual Fixed Cost)</b>، و<b>(ب) إجمالي التكلفة المتغيرة لكل ساعة طيران (Total Variable Cost per Flight Hour)</b>، و<b>(ج) التكلفة لكل ميل بحري أو كيلومتر مقطوع (Cost per Nautical Mile / km)</b> (كما في الجدول 2-7 المحدَّث بالـ CPI).</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-biz-doc',
        title: 'التكلفة التشغيلية المباشرة لطائرات رجال الأعمال (Business Aircraft DOC — Eqs. 2-49 to 2-55)',
        tex: String.raw`\begin{aligned}
F_{\text{MF,biz}} &= 2.00 + \sum_{k=1}^{6} F_k, \qquad C_{\text{FUEL,biz}} = \frac{FF_{\text{CRZ}}\,Q_{\text{FLGT}}\,R_{\text{FUEL}}}{6.7} \\
C_{\text{OVER,biz}} &= 7.5\,N_{\text{ENG}}\,Q_{\text{FLGT}}, \qquad C_{\text{CREW}} = N_{\text{CREW}}\,R_{\text{CREW}}\,Q_{\text{FLGT}} \\
C_{\text{YEAR,biz}} &= C_{\text{AP}} + C_{\text{STOR}} + C_{\text{FUEL}} + C_{\text{INS}} + C_{\text{INSP}} + C_{\text{OVER}} + C_{\text{LOAN}} + C_{\text{CREW}}
\end{aligned}`,
        vars: [
          { sym: 'F_{\\text{MF,biz}}', name: 'نسبة الصيانة الأساسية لرجال الأعمال (تبدأ من 2.00 وتصل إلى 3.40 في Part 25)', unit: '—' },
          { sym: '6.7', name: 'كثافة وقود النفاثات Jet-A بالجالون (Jet Fuel Density)', unit: 'lb/gal' },
          { sym: 'C_{\\text{CREW}}', name: 'تكلفة الطاقم بالساعة (مثلاً طياران × $100/h × Q_FLGT)', unit: '$/yr' },
          { sym: 'C_{\\text{OVER,biz}}', name: 'مخصص عمرة المحرك النفاث ($7.5 لكل محرك لكل ساعة طيران)', unit: '$/yr' },
        ],
        note: 'يعرض التقييم الحي أدناه كيف تقفز فاتورة الصيانة والطاقم والعمرة إذا طُبقت قواعد التشغيل الاحترافي (طياران، $100/h لكل طيار، حظيرة $1,500/شهر، وشهادة Part 25) على طائرة بحجم المختبر.',
        live: (ctx) => {
          const s = computeLiveCost(ctx);
          const fMfBiz = 2.0 + (ctx.config.retractable_gear ? 0.2 : 0) + 0.2 + 0.1 + 0.5;
          const cApBiz = fMfBiz * 65 * s.qFlgt;
          const cStorBiz = 12 * 1500;
          const cFuelJet = ((s.pCruiseHp * s.sfcLbHpHr) / 6.7) * s.qFlgt * 6.32;
          const cOverBiz = 7.5 * 2 * s.qFlgt;
          const cCrewBiz = 2 * 100 * s.qFlgt;
          const cYearBiz = cApBiz + cStorBiz + cFuelJet + s.cInsOp + 8000 + cOverBiz + s.cLoan + cCrewBiz;
          return {
            substitution: String.raw`F_{\text{MF,biz}} = ${fmt(fMfBiz, 2)},\quad C_{\text{CREW}} = \$${fmtInt(cCrewBiz)}/\text{yr},\quad C_{\text{YEAR,biz}} = \$${fmtInt(cYearBiz)}`,
            rows: [
              { label: 'نسبة الصيانة لرجال الأعمال (Business F_MF)', sym: 'F_{MF,biz}', value: fmt(fMfBiz, 2), accent: 'accent' },
              { label: 'صيانة رجال الأعمال سنوياً (Business Maint)', sym: 'C_{AP,biz}', value: `$${fmtInt(cApBiz)}/yr`, accent: 'drag' },
              { label: 'تكلفة الطاقم المحترف (2 Pilots @ $100/h)', sym: 'C_{CREW}', value: `$${fmtInt(cCrewBiz)}/yr`, accent: 'warn' },
              { label: 'صندوق العمرة لمحركين نفاثين (2-Eng Overhaul)', sym: 'C_{OVER,biz}', value: `$${fmtInt(cOverBiz)}/yr`, accent: 'weight' },
              { label: 'الإجمالي السنوي الاحترافي (Total Business DOC)', sym: 'C_{YEAR,biz}', value: `$${fmtInt(cYearBiz)}/yr`, accent: 'thrust' },
              { label: 'التكلفة الساعية الاحترافية (Business $/h)', sym: 'C_{HR,biz}', value: `$${fmt(cYearBiz / s.qFlgt, 1)}/h`, accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'table',
      caption: 'الجدولان 2-6 و2-7: تكاليف التشغيل المتغيرة والثابتة لنفاثات رجال الأعمال (Conklin & de Decker 2019 & Reference Aircraft Data [11–13])',
      headers: ['فئة / طراز الطائرة (Aircraft / Jet Class)', 'التكلفة الثابتة السنوية (Annual Fixed)', 'التكلفة المتغيرة للساعة (Variable / hr)', 'التكلفة لكل ميل بحري (Cost / NM)'],
      rows: [
        ['نفاثة صغيرة — جدول 2-6 (Small Jet, 2019)', '$350,185 (طاقم $202k + حظيرة $25.7k + تأمين + تدريب)', '$2,343 / hr ($1,200 وقود + $640 صيانة/قطع + $378 عمرة)', '—'],
        ['نفاثة متوسطة — جدول 2-6 (Medium Jet, 2019)', '$713,333 (تشمل مضيفة طيران + $93k مزايا)', '$3,001 / hr ($1,400 وقود + $640 صيانة + $486 عمرة)', '—'],
        ['نفاثة كبيرة — جدول 2-6 (Large Jet, 2019)', '$856,393', '$3,650 / hr ($1,800 وقود + $640 صيانة + $705 عمرة)', '—'],
        ['بيلاتوس PC-12 حصة ثُمن / خاص (Pilatus PC-12, 2010)', '$174,354 (1/8) / $275,774 (خاص)', '$1,743.54 / $2,757.74', '$8.07 / $12.74'],
        ['سيسنا سايتيشن X حصة ثُمن / خاص (Citation X, 2010)', '$537,540 (1/8) / $876,608 (خاص)', '$5,375.40 / $8,766.08', '$11.41 / $18.61'],
        ['سيسنا سايتيشن CJ3 (Cessna Citation CJ3, 2012)', '$336,951', '$1,607.52', '$4.02'],
        ['هوكر 850XP / تشالنجر 300 (2012)', '$430,570 / $703,552', '$2,695.24 / $2,894.25', '$6.61 / $6.91'],
        ['فالكون 2000EX / جلف ستريم G550 (2012)', '$715,545 / $958,478', '$3,137.12 / $4,272.14', '$7.04 / $10.08'],
        ['جلف ستريم G450 (Gulfstream G450, 2016)', '$878,884', '$9,980.00', '—'],
      ],
    },

    /* ---- Lab 4: Payload, Angle of Attack & Life-Cycle Cost ---- */
    {
      type: 'lab',
      title: 'المختبر 4: الحمولة المفيدة وزاوية الهجوم واقتصاديات دورة الحياة (Payload & Life-Cycle Economics Lab)',
      intro:
        'استكشف كيف تؤثر الحمولة المفيدة (Payload) ووقود الاحتياط (Reserve Fuel) وزاوية الهجوم (Angle of Attack) على الوزن الكلي للطائرة وكفاءتها الأيروديناميكية (L/D)، وبالتالي على استهلاك الوقود وتكلفة دورة الحياة لعشر سنوات (10-Year LCC).',
      params: [
        { key: 'payload_mass_kg', label: 'كتلة الحمولة والركاب (Payload Mass)', symbol: 'm_{pay}', unit: 'kg', min: 0, max: 550, step: 10, decimals: 0 },
        { key: 'reserve_fuel_kg', label: 'كتلة وقود الاحتياط (Reserve Fuel)', symbol: 'm_{res}', unit: 'kg', min: 10, max: 60, step: 2, decimals: 0 },
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: 'α', unit: 'deg', min: -2.0, max: 12.0, step: 0.2, decimals: 1 },
      ],
      note: 'نسبة الرفع إلى الكبح (L/D) تحدد القدرة المطلوبة للطيران مباشرة: كل تحسن في L/D يخفض الدفع المطلوب وتدفق الوقود (FF_C)، مما يحسّن اقتصاديات التشغيل لـ 10 سنوات.',
    },
    {
      type: 'results',
      title: 'ملخص اقتصاديات التشغيل ودورة الحياة (Mission Efficiency & 10-Year LCC Summary)',
      metrics: [
        { label: 'الوزن الإجمالي للإقلاع (Total Weight)', symbol: 'M_{tot}', unit: 'kg', digits: 1, accent: 'weight', value: (c) => c.output.weights.m_tot_kg },
        { label: 'كفاءة الرفع للكبح (Lift-to-Drag Ratio)', symbol: 'L/D', digits: 2, accent: 'lift', value: (c) => c.output.ld_ratio },
        { label: 'القدرة المطلوبة في الحلّال (Power Required)', symbol: 'P_{req}', unit: 'kW', digits: 1, accent: 'drag', value: (c) => c.output.p_req_w / 1000 },
        { label: 'كلفة الوقود لكل ساعة (Hourly Fuel Cost)', symbol: 'FF_C\\cdot R', unit: '$/h', digits: 2, accent: 'warn', value: (c) => computeLiveCost(c).ffGalHr * computeLiveCost(c).rFuel },
        { label: 'مدة البقاء في الجو (Max Endurance)', symbol: 'E', unit: 'hr', digits: 2, accent: 'accent', value: (c) => c.output.endurance_hr },
        { label: 'تكلفة دورة الحياة 10 سنوات (10-Year LCC)', symbol: 'LCC_{10}', unit: '$', digits: 0, accent: 'thrust', value: (c) => computeLiveCost(c).lcc10Yr },
      ],
    },

    /* ---- Design Methodology Steps & Exercises ---- */
    {
      type: 'steps',
      title: 'خطوات تنفيذ تحليل التكلفة الكامل وفق مخطط إيستليك (Eastlake Cost Model Workflow — Figure 2-4)',
      items: [
        '<b>تقدير المدخلات الأساسية:</b> حدد وزن الهيكل العاري <code>W_airframe ≈ 0.65·W_empty</code>، وأقصى سرعة مستوية <code>V_H</code> (KTAS)، وحجم الإنتاج المتوقع خلال 5 سنوات <code>N</code>، وعدد النماذج الأولية <code>N_P</code>، ومعاملات التضخم <code>CPI_2012</code> و<code>CPI_2019</code>.',
        '<b>حساب ساعات العمل (CER 1–3):</b> طبّق المعادلات (2-8) إلى (2-10) لحساب <code>H_ENGR</code> و<code>H_TOOL</code> و<code>H_MFG</code> مع تعديل معاملات الشهادة (<code>F_CERT</code>)، والقلابات (<code>F_CF</code>)، والمواد المركبة (<code>F_COMP</code>)، والضغط (<code>F_PRESS</code>)، والتضييق (<code>F_TAPER2</code>).',
        '<b>حساب التكاليف الثابتة (CER 4–7 &amp; 11):</b> حوّل ساعات الهندسة والعدد إلى دولارات وأضف الدعم التطويري <code>C_DEV</code> واختبارات الطيران <code>C_FT</code> لتحصل على إجمالي تكلفة الاعتماد <code>C_fix</code>.',
        '<b>حساب التكاليف المتغيرة والمكونات الموردة (CER 8–10, VSC &amp; QDF):</b> احسب تكلفة التصنيع وضبط الجودة والمواد الخام، ثم اجمع VSC (خصم العجلات الثابتة −$17,500، إلكترونيات الطيران، المحركات، والمراوح) واضربها في <code>QDF</code> (المعادلة 2-7).',
        '<b>إضافة تأمين المسؤولية وحساب نقطة التعادل (Minimum Selling Price &amp; N_BE):</b> أضف 12%–17% تأمين مسؤولية المنتج على سعر البيع لتحديد الحد الأدنى لسعر البيع، ثم احسب <code>N_BE = C_fix / (P_unit − C_var)</code>، واتبعه بتحليل تكلفة التشغيل السنوية <code>C_YEAR</code> والساعية <code>C_HR</code>.',
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-variable-price-breakeven',
        title: 'اشتقاق نقطة التعادل لهيكل التسعير المتدرج (Two-Tier Variable Price Break-Even — Exercise 4)',
        tex: String.raw`FC + U\,N = N_1\,P_1 + (N - N_1)\,P_2 \implies N_{\text{BE}} = \frac{FC + N_1\,(P_2 - P_1)}{P_2 - U}`,
        vars: [
          { sym: 'FC, U', name: 'التكلفة الثابتة ($50M) والتكلفة المتغيرة للوحدة ($0.285M/unit)', unit: '$ / $/unit' },
          { sym: 'P_1, N_1', name: 'السعر التمهيدي المنخفض ($0.350M) لعدد الوحدات الأولى (300 وحدة)', unit: '$ / units' },
          { sym: 'P_2', name: 'السعر القياسي اللاحق بعد الوحدة N_1 ($0.450M)', unit: '$/unit' },
          { sym: 'N_{\\text{BE}}', name: 'العدد الكلي للوحدات لبلوغ نقطة التعادل (485 وحدة مقابل 770 بسعر ثابت P_1)', unit: 'units' },
        ],
        note: 'يحل هذا التقييم الحي التمرين (4) مباشرة: التسعير الترويجي لأول 300 طائرة يخفض حاجز الدخول للسوق بينما يقلص نقطة التعادل من 770 إلى 485 طائرة بفضل رفع السعر إلى P_2 لاحقاً.',
        live: () => {
          const fc = 50;
          const u = 0.285;
          const p1 = 0.35;
          const p2 = 0.45;
          const n1 = 300;
          const nTiered = (fc + n1 * (p2 - p1)) / (p2 - u);
          const nFlat = fc / (p1 - u);
          return {
            substitution: String.raw`N_{\text{BE}} = \frac{50 + 300(0.450 - 0.350)}{0.450 - 0.285} = ${fmt(nTiered, 1)} \approx 485\ \text{units}`,
            rows: [
              { label: 'مساهمة أول 300 طائرة (Initial 300-unit Margin)', sym: 'N_1(P_1-U)', value: `$${fmt(n1 * (p1 - u), 2)}M`, accent: 'accent' },
              { label: 'التعادل بالتسعير المتدرج (Tiered Break-Even)', sym: 'N_{BE,tiered}', value: `${Math.ceil(nTiered)} طائرة`, accent: 'thrust' },
              { label: 'التعادل لو بقي السعر عند P_1 (Flat P_1 Break-Even)', sym: 'N_{BE,flat}', value: `${Math.ceil(nFlat)} طائرة`, accent: 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'تمارين نهاية الفصل التطبيقية (End-of-Chapter Exercises 1–4 — p. 55)',
      html: `<ul>
  <li><b>التمرين (1) و(2) — دراسة جدوى طائرة LSA هجينة:</b> طائرة خفيفة بوزن هيكل <code>530 lbf</code> (50% مركبة و50% ألومنيوم، أي <code>f_comp = 0.5</code>)، وسرعة <code>120 KTAS</code>، وإنتاج <code>250 وحدة</code> خلال 5 سنوات، ومروحة 69 بوصة، بنموذجين أوليين <code>N_P = 2</code>، وأجور $95/$65/$55/ساعة و<code>CPI_2012 = 1</code> وخصم <code>F_EXP = 95%</code>، مع عمولة مبيعات $7,000 لكل طائرة عند ثلاثة هوامش ربح (+$15k، +$30k، +$45k فوق التكلفة الكلية للوحدة).</li>
  <li><b>التمرين (3) — تكلفة التشغيل للطائرة نفسها:</b> تشغيل <code>150 h/yr</code> بمحرك <code>100 BHP</code> يستهلك <code>6 gal/h</code> بسعر <code>$5/gal</code>، وإيجار $50/شهر، و<code>TBO = 1500 h</code> بتكلفة $4,500، وتمويل 80% (دفعة أولى 20%) بقرض 9% لمدة 15 سنة على سعر البيع النهائي (Fly-Away Price).</li>
  <li><b>التمرين (4) — نقطة التعادل لتسعير متدرج (Variable Retail Price):</b> اشتقاق معادلة نقطة التعادل عندما يرتفع سعر البيع من <code>P_1 = $0.350M</code> إلى <code>P_2 = $0.450M</code> بعد تسليم <code>N_1 = 300</code> طائرة (النتيجة: 485 وحدة مقابل 770 وحدة).</li>
</ul>`,
    },

    /* ---- Quizzes (5 quizzes covering all sections) ---- */
    {
      type: 'quiz',
      question: '1) وفقاً لنموذج إيستليك (Eastlake Model) والنتائج المقارنة في الجدولين 2-1 و2-4، ما الأثر الحقيقي لاستخدام الهيكل المركب الكامل (f_comp = 1) مقارنة بهيكل الألومنيوم (f_comp = 0) عند نفس الوزن والسرعة؟',
      options: [
        'ينخفض سعر البيع الأدنى بنسبة 30% لأن المواد المركبة لا تحتاج إلى قوالب.',
        'تتضاعف ساعات الهندسة والعدد والقوالب (2.00×)، وترتفع تكلفة التصنيع بنحو 25%–30%، فيزيد الحد الأدنى لسعر البيع بنحو 14%.',
        'تتساوى تكلفة الاعتماد تماماً، ويقتصر الفارق على سعر الوقود فقط.',
        'يختفي تأمين مسؤولية المصنِّع لأن الطائرة المركبة أخف وزناً.',
      ],
      answer: 1,
      explain: 'بما أن F_COMP1 = F_COMP2 = 1 + f_comp = 2.0 وF_COMP3 = 1 + 0.25·f_comp = 1.25، تتضاعف ساعات الهندسة والعدد وتزيد تكلفة التصنيع بنحو 25%–30% ليرتفع الحد الأدنى لسعر البيع من $298,779 إلى $339,255 (+14%).',
    },
    {
      type: 'quiz',
      question: '2) لماذا أعطى نموذج إيستليك في الجدول 2-5 نسبة خطأ كبيرة جداً (4.576) لطائرة Piper Matrix مقارنة بـ 0.755 لطائرة Cessna C-172؟',
      options: [
        'لأن طائرة Piper Matrix طائرة أسرع من الصوت.',
        'لأن عدد الوحدات المنتجة من Piper Matrix خلال 5 سنوات كان 13 طائرة فقط (مقابل 633 لـ C-172)، فتوزيع التكلفة الثابتة الضخمة على 13 وحدة يرفع التكلفة للوحدة بشكل حاد.',
        'لأن نموذج إيستليك لا يدخل فيه الوزن الفارغ.',
        'لأن أسعار الوقود لم تُضف إلى معادلة تكلفة التطوير.',
      ],
      answer: 1,
      explain: 'القاعدة الأساسية في القسم 2.2.3: كلما قل حجم الإنتاج N، تركزت التكلفة الثابتة C_fix/N وارتفع الانحراف الحاد فوق سعر البيع الفعلي بالسوق، خصوصاً لطراز مشتق (Derivative) أُنتجت منه وحدات قليلة.',
    },
    {
      type: 'quiz',
      question: '3) لماذا هبطت تسليمات طائرات الطيران العام الأمريكية من 17,811 طائرة عام 1978 إلى 928 طائرة فقط عام 1994 في الشكل 2-2؟',
      options: [
        'بسبب تطبيق قاعدة المسؤولية الصارمة (Strict Liability) عام 1963 وتضخم أقساط تأمين المسؤولية المضافة على أسعار الطائرات قبل صدور قانون GARA عام 1994.',
        'بسبب حظر استخدام الألمنيوم في صناعة الطائرات الخفيفة عام 1978.',
        'بسبب انتقال جميع شركات الطيران العام إلى إنتاج الطائرات الأسرع من الصوت.',
        'لأن المالكين توقفوا عن استخدام الطائرات ذات المراوح.',
      ],
      answer: 0,
      explain: 'تراكم دعاوى المسؤولية الصارمة رفع تكلفة تأمين المسؤولية المضمنة في سعر الطائرة، فأدى لانكماش الطلب حتى تدخل الكونغرس بإقرار قانون إنعاش الطيران العام (GARA) عام 1994.',
    },
    {
      type: 'quiz',
      question: '4) في التمرين (4)، إذا كانت التكلفة الثابتة FC = $50M، والتكلفة المتغيرة U = $0.285M، وسعر البيع التمهيدي لأول 300 طائرة هو P_1 = $0.350M ثم يرتفع إلى P_2 = $0.450M، ما عدد الوحدات الكلي لبلوغ نقطة التعادل؟',
      options: [
        '300 طائرة فقط.',
        '770 طائرة.',
        '485 طائرة.',
        '1,000 طائرة.',
      ],
      answer: 2,
      explain: 'نربح من أول 300 طائرة 300×(0.350−0.285) = $19.5M، فيتبقى $30.5M من التكلفة الثابتة نغطيها بهامش (0.450−0.285) = $0.165M/طائرة، أي 184.8 ≈ 185 طائرة إضافية ← المجموع 300 + 185 = 485 طائرة (مقارنة بـ 770 عند تثبيت P_1).',
    },
    {
      type: 'quiz',
      question: '5) عند تقدير تكلفة التشغيل المباشرة (DOC) لطائرة طيران عام في القسم 2.3.1، أي بند يُعد عادةً أكبر مكون وحيد للتكلفة الثابتة السنوية عند تمويل شراء الطائرة بالكامل؟',
      options: [
        'رسوم الفحص السنوي (C_INSP = $500).',
        'صندوق عمرة المحرك (C_OVER).',
        'أقساط القرض السنوية (C_LOAN) متبوعة بالوقود (C_FUEL) عند 300 ساعة/سنة.',
        'إيجار الحظيرة فقط.',
      ],
      answer: 2,
      explain: 'في المثال 2-5 بلغ قسط القرض السنوي $42,599 (أكثر من 50% من الإجمالي $83,649)، يليه الوقود بـ $24,000؛ مما يوضح أهمية سعر الشراء وشروط التمويل في تكلفة الساعة الفعلية.',
    },

    /* ---- References Callout ---- */
    {
      type: 'callout',
      tone: 'success',
      title: 'المراجع المعتمدة في الفصل الثاني (Chapter 2 References [1–13])',
      html: `<p>يستند محتوى هذا الفصل بالكامل إلى الفصل الثاني من مرجع <b>General Aviation Aircraft Design: Applied Methods and Procedures</b> (الطبعة الثانية، Elsevier 2022، الصفحات 33–56)، ويشمل جميع المراجع الثلاثة عشر [1–13]: تقرير مؤسسة راند <b>Hess &amp; Romanoff</b> حول علاقات CER للطائرات (R-3255-AF, 1987) [1–2]؛ ورقة <b>C.N. Eastlake &amp; H.W. Blackwell</b> حول برمجيات تقدير التكلفة لتصميم طائرات الطيران العام (ASEE, 2000) [3]؛ الكتب والتقارير الإحصائية السنوية لـ <b>GAMA</b> (2016 و2018) [4–6]؛ تقرير مكتب المحاسبة الحكومي الأمريكي <b>GAO</b> حول صناعة الطيران العام والمسؤولية (GAO-01-916, 2001) [7]؛ ورقة <b>Jacobson &amp; Tsubaki</b> حول اقتصاديات التصميم التجاري والتدفق النقدي (AIAA, 1986) [8]؛ مقالات وتقارير <b>Conklin &amp; de Decker</b> حول تكلفة دورة الحياة [9]؛ دليل المشتري لمجلة <b>Flying Magazine 2018</b> [10]؛ وتقارير تكاليف تشغيل نفاثات رجال الأعمال (Forbes / Corporate Jet Investor / Sherpa Report) [11–13].</p>`,
    },

    /* ---- Summary ---- */
    {
      type: 'summary',
      points: [
        'تنبّئ علاقات تقدير التكلفة (CERs) في نموذج إيستليك (Eastlake Model) بتكاليف تطوير وتصنيع الطائرة انطلاقاً من وزن الهيكل العاري (W_airframe ≈ 0.65 W_empty) وأقصى سرعة مستوية (V_H) وحجم الإنتاج (N).',
        'تنقسم التكاليف إلى ثابتة للبحث والهندسة والاختبار والعدد (C_fix = C_ENGR + C_DEV + C_FT + C_TOOL) ومتغيرة تشمل التصنيع والجودة والمواد والمكونات الموردة (VSC) وتأمين المسؤولية (12%–17%).',
        'معامل الخصم الكمي (QDF) يخفض كلفة المكونات الموردة عند الإنتاج الكمي، بينما ترفع المواد المركبة (Composites) ساعات الهندسة والعدد للضعف وساعات التصنيع بـ 25%.',
        'تعتمد نقطة التعادل (N_BE) ودقة نموذج إيستليك بشدة على حجم الإنتاج N؛ وتنخفض دقة التنبؤ للنماذج المشتقة أو محدودة الإنتاج جداً كما يثبت الجدول 2-5.',
        'تقيس تكلفة التشغيل المباشرة (DOC) وتكلفة دورة الحياة (LCC) العبء المالي الحقيقي على المالك لكل ساعة طيران ولكل ميل بحري شاملاً الصيانة، والوقود، والتأمين، والحظيرة، والعمرة، وأقساط التمويل.',
      ],
    },
  ],
};
