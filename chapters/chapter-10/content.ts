import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';
import { CAST } from '../../src/content/cast.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-10',
  number: 10,
  part: 'الجزء الثالث · تصميم الجناح (Wing Design)',
  partLabel: 'الجزء الثالث · تصميم الجناح (Wing Design)',
  kicker: 'الفصل العاشر · تشريح تعزيز الرفع (The Anatomy of Lift Enhancement)',
  title: 'تشريح تعزيز الرفع (The Anatomy of Lift Enhancement)',
  subtitle: 'كيف نُصمّم جناحاً صغيراً سريعاً في الرحلة (Cruise)، ثم نحوّله مؤقتاً عند الإقلاع والهبوط إلى ماكينة رفع عالية (High-Lift Machine)، وكيف نختار أطراف الأجنحة (Wingtips) والجنيحات الطرفية (Winglets) بأعلى كفاءة.',
  readingMinutes: 40,
  objectives: [
    'فهم الأهداف الخمسة لتعزيز الرفع (Lift Enhancement) ومصفوفة اختيار أنظمة الرفع العالي (High-Lift Systems, HLS) وفق مبدأ البساطة التصميمية.',
    'التمييز بين أجهزة الحافة الأمامية (Leading-Edge High-Lift Devices): الأنف المتدلي (Droop Nose)، الشق الثابت (Fixed Slot)، قلاب كروغر (Krüger Flap)، وشرائح الحافة الأمامية (Leading-Edge Slats)، وحساب أثرها النسبي (Proration Formula).',
    'تحليل أجهزة الحافة الخلفية (Trailing-Edge High-Lift Devices): القلاب البسيط (Plain Flap)، المشقوق (Split/Zap/Schrenk)، الخارجي (Junkers)، أحادي وثنائي الشق (Single/Double-Slotted)، قلاب فاولر (Fowler Flap)، وقلاب غيرني (Gurney Flap).',
    'تطبيق طريقة تقسيم الجناح (Wing Partition Method) لحساب معامل الرفع الأقصى الكلي للجناح (C_Lmax) وعزم الخطران (Pitching Moment, C_m) بدقة هندسية.',
    'تقييم الأنماط العشرة لأطراف الأجنحة (Wingtip Styles) والجنيحات الطرفية (Winglets) حسابياً عبر نسبة الاستطالة الفعّالة (AR_corr) ونقطة التعادل الأيروديناميكية (Break-Even C_L).',
  ],
  preset: {
    alpha_deg: 6.5,
    altitude_m: 304.8,
    airspeed_ms: 42.0,
    sweep_qc_deg: 0.0,
    cl_max_section: 1.55,
  },
  scene: {
    overlays: { forceVectors: true, axes: true, liftRibbon: true, cgNp: false, vlmPanels: true },
    focus: 'wing',
    cameraPreset: 'perspective',
  },
  blocks: [
    {
      type: 'dialogue',
      scene: 'أمام نموذج جناح مقطّع في غرفة النفق الهوائي — بداية الفصل العاشر',
      lines: [
        {
          who: CAST.junior.name,
          role: CAST.junior.role,
          tone: 'junior',
          text: 'يا بشمهندس، لو أردنا تقليل سرعة الهبوط إلى النصف، لماذا لا نضاعف مساحة الجناح (Wing Area) وانتهينا؟',
        },
        {
          who: CAST.chief.name,
          role: CAST.chief.role,
          tone: 'chief',
          text: 'لأن معادلة الكبح D = ½ρV²SC_D ستعاقبك في الرحلة! إذا ضاعفت المساحة S فستضاعف كبح الاحتكاك السطحي (Skin-Friction Drag) طول الرحلة، وتحتاج وقوداً ومحركاً أكبر.',
        },
        {
          who: CAST.aero.name,
          role: CAST.aero.role,
          tone: 'aero',
          text: 'الحل العبقري هو جناح متغيّر الشكل (Transformable Wing): صغير ومنخفض الكبح في الرحلة، ثم ينفتح عند الإقلاع والهبوط بأجهزة رفع عالي (High-Lift Devices) تضاعف معامل الرفع الأقصى (C_Lmax).',
        },
        {
          who: CAST.cafe.name,
          role: CAST.cafe.role,
          tone: 'cafe',
          text: 'تماماً مثل المظلّة القابلة للطي: صغيرة في جيبك طول اليوم، لكنها تفتح في اللحظة الحرجة لتكسر سرعتك!',
        },
      ],
    },
    {
      type: 'heading',
      text: '10.1 مقدمة في تعزيز الرفع (Introduction to Lift Enhancement)',
      sub: 'التوفيق بين متطلبات السرعة العالية في الرحلة (Cruise) والسرعة المنخفضة في الإقلاع والهبوط (Takeoff & Landing)',
    },
    {
      type: 'prose',
      html: '<p>تواجه كل طائرة صراعاً تصميمياً جوهرياً: <b>الطيران السريع (High-Speed Flight)</b> يتطلب أصغر مساحة مرجعية ممكنة للجناح (Reference Wing Area, S) لأن الكبح يتناسب طردياً مع المساحة (D = ½ρV²SC<sub>D</sub>)؛ تقليص المساحة إلى النصف يخفض الكبح إلى النصف تقريباً! في المقابل، <b>الإقلاع والهبوط الآمنان (Low-Speed Flight)</b> يتطلبان مساحة جناح كبيرة أو معامل رفع أقصى مرتفعاً (Maximum Lift Coefficient, C<sub>Lmax</sub>) لخفض سرعة الانهيار (Stall Speed, V<sub>S</sub>).</p><p>لذلك، تُصمَّم أجهزة تعزيز الرفع (Lift-Enhancement Devices) لتحويل جناح صغير عالي السرعة إلى جناح عالي الرفع مؤقتاً لتحقيق <b>خمسة أهداف رئيسية (Five Primary Purposes)</b>:</p><ul><li><b>1. خفض السرعات الدنيا وتقصير المدرج (Lower Airspeeds &amp; Shorter Runways):</b> تقليل سرعات الإقلاع والهبوط (V<sub>LOF</sub> وV<sub>TD</sub>) وبالتالي تقصير مسافة التدحرج (Runway Length).</li><li><b>2. تحسين نسبة الرفع إلى الكبح في الصعود الأولي (Improve L/D during Takeoff Climb):</b> الإقلاع بتحكّم متدرّج للقلابات (Flaps) يرفع كفاءة الصعود وتدرّج المسار للامتثال للوائح الضوضاء (Noise Abatement Regulations).</li><li><b>3. زيادة الكبح عند الهبوط (Increase Drag for Landing):</b> لتكوين زاوية انحدار أكثر حدة (Steeper Approach Path) وتفادي العوائق قبل عتبة المدرج.</li><li><b>4. تقليل الطفو في التأثير الأرضي (Reduce Ground-Effect Floating):</b> بتبديد الطاقة الزائدة قرب الأرض لضمان ملامسة دقيقة.</li><li><b>5. خفض زاوية ميل المقدمة عند الرفع الأقصى (Reduce Deck Angle near C<sub>Lmax</sub>):</b> بحيث يتمكن الطيار من رؤية المدرج بوضوح ولا يصطدم الذيل بالأرض (Tailstrike Avoidance).</li></ul><p>تنقسم هذه الأجهزة إلى <b>أنظمة سلبية (Passive High-Lift Systems)</b> مثل القلابات (Flaps) والشرائح (Slats) والدوّامات المولّدة (Vortex Generators)، و<b>أنظمة نشطة (Active High-Lift Systems)</b> مثل القلابات المنفوخة بالنفاث (Jet-Blown Flaps) وتوجيه الدفع (Vectored Thrust). وتُعد طائرة <b>Boeing B-727</b> مثالاً تاريخياً مبهراً يجمع قلابات كروغر ذات الأنف المطوي (Folding Bullnose Krüger Flaps) داخلياً، وشرائح ثلاثية الأوضاع (Three-Position Slats) خارجياً، مع قلابات فاولر ثلاثية الشق (Triple-Slotted Fowler Flaps) في الحافة الخلفية.</p>',
    },
    {
      type: 'heading',
      text: '10.1.2 كيف أختار نظام الرفع العالي؟ (How Do I Select a High-Lift System?)',
      sub: 'القاعدة الذهبية: اختر أبسط حل يؤدي المهمة بأقل وزن وتعقيد وتكلفة (Table 10-1)',
    },
    {
      type: 'prose',
      html: '<p>إن أبسط جهاز لتعزيز الرفع هو <b>عدم وجود أي جهاز على الإطلاق (No Device at All)</b>! فإذا كانت الطائرة تحقق سرعة الانهيار المطلوبة (V<sub>S</sub> ≤ 61 KCAS في فئة FAR Part 23 أحادية المحرك مثلاً) بجناح نظيف (Clean Wing)، فإضافة قلابات لن تضيف سوى وزن زائد وتعقيد وتكلفة. أما إذا تطلّب التصميم تقليص سرعة الانهيار، فيجب الانتقال تدريجياً من أبسط نظام يحقق الشرط في مصفوفة القرار (Decision Matrix) دون الإفراط في التعقيد الميكانيكي (Over-Engineering).</p>',
    },
    {
      type: 'table',
      caption: 'الجدول 10-1: مصفوفة اختيار نظام الرفع العالي (High-Lift System Decision Matrix)',
      headers: [
        'النظام (System)',
        'الزيادة النموذجية ΔC_lmax',
        'الفائدة على سرعة الانهيار (V_S Benefit)',
        'الوزن والتعقيد والتكلفة (Weight/Cost Penalty)',
      ],
      rows: [
        ['جناح نظيف (Clean Airfoil)', '0.00 (أساسي ≈ 1.40)', 'لا يوجد — يجب تكبير مساحة الجناح S', 'أدنى وزن وتعقيد وموثوقية قصوى'],
        ['HLS 1: قلاب أحادي الشق (Single-Slotted Flap)', '+0.90 إلى +1.32', 'خفض سرعة الانهيار ~28–32%', 'منخفض التعقيد — الأكثر شيوعاً في الطيران العام (GA)'],
        ['HLS 2: شق أمامي ثابت + قلاب بسيط (Fixed Slot + Plain Flap)', '+1.00 إلى +1.25', 'زيادة كبيرة في زاوية الانهيار α_stall', 'كبح رحلة أعلى بسبب الشق الثابت، مناسب لطائرات STOL البطيئة'],
        ['HLS 3: شق أمامي ثابت + قلاب أحادي الشق (Fixed Slot + Single-Slotted)', '+1.50 إلى +1.90', 'هبوط وإقلاع قصير جداً (Ultra-STOL)', 'كبح إضافي في الرحلة مع أقصى بساطة ميكانيكية لـ STOL'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-high-lift-speed-advantage',
        title: 'أثر تعزيز الرفع على سرعة الانهيار ومسافة الهبوط (High-Lift Stall & Kinetic Energy Impact)',
        tex: String.raw`V_{S,\text{flap}} = \sqrt{\frac{2W}{\rho\,S\,(C_{L\max,\text{clean}} + \Delta C_{L\max})}} \quad,\quad \frac{d_{\text{land,flap}}}{d_{\text{land,clean}}} \propto \left(\frac{V_{S,\text{flap}}}{V_{S,\text{clean}}}\right)^2 = \frac{C_{L\max,\text{clean}}}{C_{L\max,\text{flap}}}` ,
        vars: [
          { sym: 'V_{S,\\text{flap}}', name: 'سرعة الانهيار مع القلابات (Flapped Stall Speed)', unit: 'm/s' },
          { sym: 'C_{L\\max,\\text{clean}}', name: 'معامل الرفع الأقصى للجناح النظيف (Clean Wing C_Lmax)', unit: '—' },
          { sym: '\\Delta C_{L\\max}', name: 'الزيادة الفعّالة من نظام الرفع العالي (Effective High-Lift Increment)', unit: '—' },
          { sym: 'd_{\\text{land}}', name: 'مؤشر مسافة التدحرج والطاقة الحركية (Landing Distance / KE Ratio)', unit: '%' },
        ],
        note: 'ملاحظة هندسية: الطاقة الحركية تتناسب مع مربع السرعة V²! زيادة معامل الرفع الأقصى من 1.40 إلى 2.40 تخفض سرعة الهبوط بمقدار 23.6% فقط، لكنها تختصر طاقة الكبح ومسافة التوقف الأرضي بنحو 41.7%!',
        live: (ctx) => {
          const clClean = ctx.derived.clMax3d;
          const qDenom = Math.max(1e-6, ctx.output.atmosphere.rho * ctx.config.area_m2);
          const w = ctx.output.weights.weight_n;
          const vsClean = Math.sqrt((2 * w) / (qDenom * Math.max(0.4, clClean)));
          const clHls1 = clClean + 0.72; // Single-slotted partial-span effective wing increment
          const clHls3 = clClean + 1.18; // Fixed slot + single-slotted wing increment
          const vsHls1 = Math.sqrt((2 * w) / (qDenom * clHls1));
          const vsHls3 = Math.sqrt((2 * w) / (qDenom * clHls3));
          const energyDrop1 = (1 - (vsHls1 / vsClean) ** 2) * 100;
          const energyDrop3 = (1 - (vsHls3 / vsClean) ** 2) * 100;
          return {
            substitution: String.raw`V_{S,\text{clean}} = ${fmt(vsClean, 2)}\ \text{m/s}\ \xrightarrow{\text{HLS 1}}\ V_{S} = ${fmt(vsHls1, 2)}\ \text{m/s}\ (-${fmt(energyDrop1, 1)}\%\ \text{KE})`,
            rows: [
              { label: 'سرعة الانهيار النظيفة (Clean Stall Speed)', sym: 'V_{S,\\text{clean}}', value: fmt(vsClean, 2), unit: 'm/s', accent: 'warn' },
              { label: 'مع HLS 1 (قلاب أحادي الشق Single-Slotted)', sym: 'V_{S,1}', value: `${fmt(vsHls1, 2)} (1.3V_S=${fmt(1.3 * vsHls1, 1)})`, unit: 'm/s', accent: 'lift' },
              { label: 'وفر مسافة/طاقة الهبوط لـ HLS 1 (KE Drop)', value: `−${fmt(energyDrop1, 1)}`, unit: '%', accent: 'thrust' },
              { label: 'مع HLS 3 (شق ثابت + أحادي الشق STOL)', sym: 'V_{S,3}', value: fmt(vsHls3, 2), unit: 'm/s', accent: 'accent' },
              { label: 'وفر مسافة/طاقة الهبوط لـ HLS 3 (STOL Drop)', value: `−${fmt(energyDrop3, 1)}`, unit: '%', accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'heading',
      text: 'مختبر 1: تشخيص الحاجة إلى تعزيز الرفع (High-Lift Requirement Lab)',
      sub: 'جرّب تغيير مساحة الجناح S والكتلة وC_lmax وشاهد متى ينجح الجناح النظيف ومتى يصبح القلاب إلزامياً',
    },
    {
      type: 'lab',
      title: 'ضبط متطلبات سرعة الانهيار والرفع عند الاقتراب (Approach & Stall Envelope Lab)',
      intro: 'خفض مساحة الجناح S يحسّن سرعة الرحلة لكنه يرفع سرعة الانهيار V_stall. راقب كيف تعوّض زيادة C_lmax هذا القيد.',
      params: [
        { key: 'area_m2', label: 'مساحة الجناح (Wing Area)', symbol: 'S', unit: 'm²', min: 10, max: 30, step: 0.2, decimals: 1 },
        { key: 'cl_max_section', label: 'معامل الرفع الأقصى للمقطع (Section C_lmax)', symbol: 'C_{l\\max}', unit: '—', min: 1.1, max: 2.5, step: 0.05, decimals: 2 },
        { key: 'payload_mass_kg', label: 'كتلة الحمولة (Payload Mass)', symbol: 'm_p', unit: 'kg', min: 100, max: 600, step: 10, decimals: 0 },
        { key: 'airspeed_ms', label: 'سرعة الاقتراب (Approach Airspeed)', symbol: 'V', unit: 'm/s', min: 25, max: 90, step: 0.5, decimals: 1 },
      ],
      note: 'معامل الرفع الأقصى للمقطع C_lmax في الحلّال يحاكي أثر اختيار المقطع أو تفعيل أنظمة تعزيز الرفع على سرعة الانهيار ثلاثية الأبعاد.',
    },
    {
      type: 'results',
      title: 'مؤشرات الرفع والانهيار الحية (Live Lift & Stall Metrics)',
      metrics: [
        { label: 'معامل الرفع الأقصى للجناح (Wing C_Lmax)', symbol: 'C_{L\\max}', digits: 3, accent: 'lift', value: (ctx) => ctx.derived.clMax3d },
        { label: 'سرعة الانهيار الحالية (Stall Speed)', symbol: 'V_S', unit: 'm/s', digits: 2, accent: 'warn', value: (ctx) => ctx.output.v_stall_ms },
        { label: 'معامل الرفع المطلوب الآن (Required C_L)', symbol: 'C_{L,\\text{req}}', digits: 3, accent: 'accent', value: (ctx) => ctx.derived.clRequired },
        { label: 'نسبة الرفع إلى الكبح (L/D Ratio)', symbol: 'L/D', digits: 2, accent: 'thrust', value: (ctx) => ctx.output.ld_ratio },
      ],
    },
    {
      type: 'chart',
      chart: 'forces',
      title: 'مخطط القوى الأيروديناميكية عند السرعة المختارة (Aerodynamic Forces Balance)',
      caption: 'قارن الرفع المتولد بالوزن الكلي عند سرعات الاقتراب المنخفضة.',
    },

    // =========================================================================
    // SECTION 10.2
    // =========================================================================
    {
      type: 'heading',
      text: '10.2 أجهزة الرفع العالي للحافة الأمامية (Leading-Edge High-Lift Devices)',
      sub: 'تأخير الانهيار وزيادة زاوية الهجوم القصوى α_stall دون إزاحة منحنى الرفع أفقياً',
    },
    {
      type: 'prose',
      html: '<p>تختلف أجهزة الحافة الأمامية (Leading-Edge Devices, LEDs) جذرياً عن قلابات الحافة الخلفية؛ فهي <b>تمدّد منحنى الرفع خطياً إلى زوايا هجوم أعلى</b> (تزيد α<sub>stall</sub> وC<sub>lmax</sub> معاً)، لكنها لا تزيح المنحنى يساراً (إلا قليلاً). ونتيجةً لذلك، يبقى زاوية انحراف الأنف عن الأفق (Deck Angle) مرتفعة جداً (+9° تقريباً فوق الجناح النظيف)، مما يحجب الرؤية عن الطيار ما لم يُدمج مع قلاب حافة خلفية يخفض الأنف (~ −3° إلى −7°)!</p><p>كما أن أجهزة الحافة الأمامية تنتج <b>تأثيراً طفيفاً جداً على عزم الخطران (Pitching Moment, ΔC<sub>m</sub>)</b> مقارنة بقلابات الحافة الخلفية، مما يبسّط اتزان الذيل الأفقي (Horizontal Tail Trim).</p>',
    },
    {
      type: 'table',
      caption: 'الجدول 10-2 و10-3: مقارنة خصائص أجهزة الحافة الأمامية من اختبارات النفق الهوائي (Wind-Tunnel Data)',
      headers: [
        'الجهاز (LE Device)',
        'الهندسة النموذجية (Geometry)',
        'ΔC_lmax',
        'Δα_stall (°)',
        'ΔC_m',
        'ΔC_dmin / ملاحظات',
      ],
      rows: [
        ['الأنف المتدلي المفصلي (Hinged LE / Droop Nose)', 'c_s ≈ 0.15c، δ_s = 30° (عالي Re) أو 40° (منخفض Re)', '+0.56', '+7.8°', '−0.048', 'فقاعة انفصال خلف المفصلة والأنف (مثال: F-104 Starfighter)'],
        ['الحافة الأمامية متغيرة الانحناء (Variable Camber LE)', 'سطح مرن مستمر بدون فجوات (F-111 AFTI MAW)', '≈ +0.55', '≈ +7.5°', '−0.045', 'خلوص من تسرب الشقوق؛ يحتاج بنية مقاومة للرفرفة (Flutter)'],
        ['الشق الثابت (Fixed Slot)', 'فجوة 0.02c، عرض 0.04c، عمق 0.06c (Clark Y)', '+0.45', '+9.0°', '−0.020', '+0.0079 (79 عدّة كبح في الرحلة!)؛ Fi-156 Storch وZenith CH701'],
        ['قلاب كروغر البسيط (Simple Krüger Flap)', 'c_s = 0.07–0.10c، دَوَران δ_s ≈ 130° (B-707)', '+0.30', '+5.0°', '−0.027', 'يجب إحكامه هوائياً وإلا يفقد 50–70% من فاعليته'],
        ['كروغر متغير الانحناء (Variable Camber Krüger, VCK)', 'ألياف زجاجية مرنة + ذراع رباعي (B-747-400 / YC-14)', '+0.68', '+6.8°', '−0.060', 'أنف مطوي مستدير يلتقط نقطة الركود عبر زوايا هجوم واسعة'],
        ['شريحة الحافة الأمامية (Two-Position LE Slat)', 'c_s ≈ 0.15–0.175c، فجوة 0.001–0.002c، δ_S ≈ 25°', '+0.84', '+11.0°', '−0.115', 'تفسير A.M.O. Smith: الشريحة تخفّض السرعة داخل الشق وتقلّل ذروة الضغط'],
        ['شق ماكسويل (Maxwell LE Slot)', 'دوران خالص مع إغلاق تام في الرحلة، فجوة 0.0175c', '+0.55 إلى +0.81', '+8° إلى +10°', '−0.070', 'أقل كبحاً في الرحلة (+0.0156 إلى +0.0276 أثناء النشر)'],
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'حقيقة فيزيائية مهمة: كيف يعمل الشق (Slot) والشريحة (Slat) حقاً؟ — نظرية A.M.O. Smith و Liebeck',
      html: '<p>يسود اعتقاد خاطئ شائع بأن الشق الأمامي "ينفخ هواءً عالي السرعة كالفوهة (Venturi)" لإعادة تنشيط الطبقة الحدية. أثبت <b>A.M.O. Smith (1975)</b> و<b>Liebeck (1973)</b> أن هذا غير صحيح فيزيائياً! فالهواء القادم من أسفل الجناح يحمل نفس الطاقة الكلية. ما تفعله الشريحة فعلياً هو <b>دوران ديناميكي هوائي (Slat Circulation)</b> يوجّه سرعة تدفق معاكسة عند الحافة الأمامية للجناح الرئيسي، مما <b>يُبطئ</b> سرعة الهواء المار فوق أنف الجناح الرئيسي، فيُخفّض ذروة الضغط السالب (Suction Peak) الحادة هناك، ويمنع الانفصال المبكر دون حاجة إلى أي نفخ نشط!</p>',
    },
    {
      type: 'prose',
      html: '<h3>تفصيل أجهزة الحافة الأمامية (Leading-Edge Devices Breakdown)</h3><ul><li><b>10.2.2 الحافة الأمامية المفصلية / المتدلية (Hinged LE / Droop Nose):</b> طولها عادة 15% من الوتر (0.15c) وتتدلى بين 15° و40° (المثلى 30° عند رينولدز المرتفع و40° عند المنخفض، كما في Lockheed F-104 Starfighter). تعاني من فقاعة انفصال (Separation Bubble) عند مفصلة الانحناء.</li><li><b>10.2.3 الحافة متغيرة الانحناء (Variable Camber LE):</b> تمنح انحناءً ناعماً مستمراً بلا شقوق أو تسرب هواء، كما في جناح <b>F-111 AFTI Mission Adaptive Wing</b>، لكن البنية المرنة قد تخفض التردد الطبيعي للرفرفة (Flutter Stiffness).</li><li><b>10.2.4 الشق الثابت (Fixed Slot):</b> اخترعه لاخمان وهاندلي بيج (Lachmann &amp; Handley Page). حقق لطائرة <b>Fieseler Fi-156 Storch</b> معامل رفع أعظمياً تجاوز 4.2 وسرعة انهيار 27 KCAS فقط! استُخدم أيضاً في Zenith CH701/750/801، وشقوق دعامات محركات DC-8، وبصورة مقلوبة (Inverted Slot) على الموازن الأفقي لطائرة Cessna 177 Cardinal.</li><li><b>10.2.5 قلاب كروغر (Krüger Flap):</b> ابتكره فرنر كروغر (Werner Krüger) عام 1943. يتأرجح من السطح السفلي ليفتح نحو الأمام بزاوية 110°–140° (المثلى 130°). تشمل أنواعه: <b>البسيط (Simple Krüger)</b> في B-707 (يخسر 50–70% من أثره إذا تسرب الهواء عند المفصلة)، و<b>ذا الأنف المطوي (Folding Bullnose)</b> في B-727/737/747، و<b>متغير الانحناء (VCK)</b> في B-747-400 وYC-14.</li><li><b>10.2.6 شريحة الحافة الأمامية (Leading-Edge Slat):</b> تشمل <b>الشريحة ثنائية الوضع (Two-Position Slat)</b>، و<b>الشريحة ذاتية التشغيل بالهواء (Airload-Actuated / Automated Handley-Page Slat)</b> في Me-262 وSocata Rallye وA-4 Skyhawk (مع خطر فتح غير متماثل عند الدوران السريع)، و<b>شق ماكسويل (Maxwell LE Slot)</b> بالدوران الخالص، و<b>الشريحة ثلاثية الأوضاع (Three-Position Slat)</b> في MD-80 وB-777 ومعظم طائرات الركاب الحديثة (مغلقة للرحلة، محكمة الإغلاق للإقلاع بتقليل الكبح، ومفتوحة الشق للهبوط).</li></ul>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-le-proration',
        title: '10.2.7 معادلة التناسب التقديرية لأجهزة الحافة الأمامية (LE Device Proration Formula — Example 10-1)',
        tex: String.raw`C_{l\max} = C_{l\max,b} + \Delta C_{l\max}\left(\frac{\delta_{S,\text{true}}}{\delta_S}\right)\left(\frac{c_{S,\text{true}}}{c_S}\right) \quad,\quad C_{L\max,\text{est}} \approx 0.9\,C_{l\max}\cos\Lambda_{c/4}`,
        vars: [
          { sym: 'C_{l\\max,b}', name: 'معامل الرفع الأقصى للمقطع الأساسي (Baseline Section C_lmax)', unit: '—' },
          { sym: '\\Delta C_{l\\max}', name: 'الزيادة المرجعية من الجدول 10-3 (Tabulated Increment)', unit: '—' },
          { sym: '\\delta_{S,\\text{true}}/\\delta_S', name: 'نسبة زاوية التدلي الفعلية إلى المرجعية (Deflection Ratio)', unit: '—' },
          { sym: 'c_{S,\\text{true}}/c_S', name: 'نسبة وتر الشريحة الفعلي إلى المرجعي (Chord Ratio)', unit: '—' },
        ],
        note: 'مثال 10-1 في الكتاب: شريحة حافة أمامية بطول وتر c_S,true = 0.15c وزاوية تدلٍّ δ_S,true = 22° مقارنةً بمرجع NACA TN-3007 (0.17c عند 25.6° و ΔC_lmax = 0.84) تعطي زيادة قدرها 0.637 تُضاف مباشرة إلى مقطعك الأساسي.',
        live: (ctx) => {
          const baseCl = ctx.config.cl_max_section;
          const deltaRef = 0.84;
          const proratedDelta = deltaRef * (22 / 25.6) * (0.15 / 0.17);
          const newSectionCl = baseCl + proratedDelta;
          const sweepRad = (ctx.config.sweep_qc_deg * Math.PI) / 180;
          const wingClMaxSlat = 0.9 * newSectionCl * Math.cos(sweepRad);
          const speedRatio = Math.sqrt(Math.max(0.4, ctx.derived.clMax3d) / Math.max(0.4, wingClMaxSlat));
          return {
            substitution: String.raw`C_{l\max} = ${fmt(baseCl, 2)} + 0.84\left(\frac{22^\circ}{25.6^\circ}\right)\left(\frac{0.15c}{0.17c}\right) = ${fmt(newSectionCl, 3)}`,
            rows: [
              { label: 'المقطع الأساسي الحالي (Current Section C_lmax)', sym: 'C_{l\\max,b}', value: fmt(baseCl, 2), unit: '—', accent: 'warn' },
              { label: 'الزيادة النسبية للشريحة (Prorated Slat ΔC_lmax)', sym: '\\Delta C_{l\\max,\\text{net}}', value: `+${fmt(proratedDelta, 3)}`, unit: '—', accent: 'lift' },
              { label: 'معامل رفع المقطع مع الشريحة (Slatted Section C_lmax)', sym: 'C_{l\\max}', value: fmt(newSectionCl, 3), unit: '—', accent: 'lift' },
              { label: 'تقدير C_Lmax للجناح ثلاثي الأبعاد مع الشريحة', sym: 'C_{L\\max,\\text{est}}', value: fmt(wingClMaxSlat, 3), unit: '—', accent: 'accent' },
              { label: 'معامل خفض سرعة الانهيار (V_S Multiplier)', sym: 'V_{S,\\text{slat}}/V_S', value: fmt(speedRatio, 3), unit: '×', accent: 'thrust' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // SECTION 10.3
    // =========================================================================
    {
      type: 'heading',
      text: '10.3 أجهزة الرفع العالي للحافة الخلفية (Trailing-Edge High-Lift Devices)',
      sub: 'زيادة الانحناء الفعّال، خفض α_ZL وα_stall، وتوليد عزم خفض للأنف (Nose-Down ΔC_m)',
    },
    {
      type: 'prose',
      html: '<p>عند خفض قلاب الحافة الخلفية (Trailing-Edge Flap) للأسفل، يزداد الانحناء الفعّال (Effective Camber) للمقطع، فينزاح منحنى الرفع للأعلى واليسار: ينخفض كل من <b>زاوية الرفع الصفري (Zero-Lift Angle, α<sub>ZL</sub>)</b> و<b>زاوية الانهيار (α<sub>stall</sub>)</b>. وكما رأينا في الفصل الثامن، فإن أي زيادة للرفع في النصف الخلفي للمقطع تولّد <b>عزم خطران سالباً قوياً (Strong Nose-Down Pitching Moment, ΔC<sub>m</sub>)</b> يزيد الالتواء الهيكلي (Torsion) على سارية الجناح الخلفية ويتطلب قوة موازنة لأسفل أكبر من الذيل الأفقي (Horizontal Tailplane).</p>',
    },
    {
      type: 'table',
      caption: 'الجدول 10-4 و10-5: ملخص أداء قلابات الحافة الخلفية (NACA/NASA Wind-Tunnel Tabulated Summary)',
      headers: [
        'نوع القلاب (TE Flap Type)',
        'نسبة الوتر والانحراف (c_f/c, δ_f)',
        'ΔC_lmax',
        'Δα_stall (°)',
        'ΔC_m (عند c/4)',
        'الخصائص والمزايا والعيوب',
      ],
      rows: [
        ['القلاب البسيط (Plain Flap)', '0.20–0.25c، δ_f = 30–60°', '+0.60 إلى +0.90', '−2° إلى −6°', '−0.15 إلى −0.25', 'أبسط تصميم؛ ينفصل الجريان فوق 15°؛ الفجوة عند المفصلة تخفض C_Lmax من 2.02 إلى 1.65!'],
        ['القلاب المشقوق السفلي (Split Flap)', '0.20–0.30c، δ_f = 45–70°', '+0.66 إلى +1.05', '−3° إلى −5°', '−0.16 إلى −0.19', 'سطح علوي متصل؛ كبح شديد ممتاز كمكبح غوص (SBD/DC-3/C-310) لكنه يرفع الكبح في الإقلاع'],
        ['قلاب زاب (Zap Flap)', 'انزلاق + دوران (فجوة 0.010c)', '+1.08', '−4°', '−0.24', 'أداء قريب من فاولر في الرفع لكنه يعاني من الكبح المرتفع للقلاب المشقوق'],
        ['قلاب شرينك (Schrenk Flap)', '0.05–0.20c، δ_f = 90°', '+0.98', '−4°', '−0.18', 'انحراف عمودي كامل كصفيحة كبح في الهبوط (Drag Brake Flap)'],
        ['قلاب يونكرز الخارجي (Junkers Flap)', 'مفصلة خارجية x_f=0.0125c, y_f=0.025c', '+0.56 إلى +1.00', '−1° إلى +2°', '−0.20', 'Ju-52/Ju-87/MC-15/Zenith؛ وضع −5° يخفض كبح الرحلة و+5° يحسّن الصعود'],
        ['القلاب أحادي الشق (Single-Slotted Flap)', '0.25–0.30c، إزاحة 5–10%، δ_f ≤ 50°', '+0.90 إلى +1.37', '−3° إلى −5°', '−0.25 إلى −0.35', 'معيار الطيران العام (GA)؛ ثنائية دوران A.M.O. Smith؛ يحتاج مطابقة ثقوب المفصلات'],
        ['القلاب ثنائي الشق (Double-Slotted)', 'ريشة أمامية Vane + قلاب، δ_f ≤ 55°', '+1.40 إلى +1.85', '−4° إلى −7°', '−0.40 إلى −0.55', 'ثابت الريشة (DC-9/HondaJet/SF50) يقتطع من خزان الوقود؛ مفصلي الريشة يغلق الشق'],
        ['فاولر أحادي الشق (Single-Slotted Fowler)', 'تمديد وتر كبير +0.30c (GA(W)-1: 3.80)', '+1.40 إلى +2.10', '−5° إلى −8°', '−0.45 إلى −0.75', 'B-52 / C-152/172 Para-Lift؛ انتبه لانهيار القلاب (Flap Stall) مقابل انهيار الجناح'],
        ['فاولر ثلاثي الشق (Triple-Slotted Fowler)', 'δ_f1=30° / δ_f2=45° / δ_f3=80° (B-727/747)', '+2.30 إلى +2.72 (+3.82 مع شريحة)', '−6° إلى −10°', '−0.65 إلى −0.90', 'أقصى رفع ممكن؛ 60% من الإزاحة الخلفية تحدث في أول 5°؛ مسارات بكرات مزدوجة'],
        ['قلاب غيرني (Gurney Flap)', 'شريط عمودي h = 1%–5%c على السطح السفلي', '+0.15 إلى +0.62', '−1° إلى −2°', '−0.04 إلى −0.10', 'Dan Gurney / Cessna 208؛ رخيص وخفيف جداً لكنه يضيف كبحاً (+5 إلى +45 عدّة)'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-plain-flap-quadratic',
        title: 'المعادلة 10-1: متعددات الحدود التربيعية للقلاب البسيط (Plain Flap Quadratic Curve Fits — Eq. 10-1)',
        tex: String.raw`\begin{aligned} C_{l\max,\,0.1c} &= 1.262 + 0.01492\,\delta_f - 8.315\times 10^{-5}\,\delta_f^2 \\ C_{l\max,\,0.2c} &= 1.234 + 0.02216\,\delta_f - 1.611\times 10^{-4}\,\delta_f^2 \\ C_{l\max,\,0.3c} &= 1.250 + 0.02418\,\delta_f - 2.093\times 10^{-4}\,\delta_f^2 \end{aligned}`,
        vars: [
          { sym: '\\delta_f', name: 'زاوية انحراف القلاب بالدرجات (Flap Deflection Angle)', unit: 'deg' },
          { sym: 'c_f/c', name: 'نسبة وتر القلاب إلى وتر الجناح (Flap-to-Chord Ratio)', unit: '—' },
          { sym: 'C_{l\\max}', name: 'معامل الرفع الأقصى للمقطع عند هذه الزاوية (Clark Y Baseline)', unit: '—' },
        ],
        note: 'مشتقة تجريبياً من منحنيات NACA لمقطع Clark Y (المعادلة 10-1). لاحظ أن القلاب بنسبة 0.25c يتفوق عند الزوايا الكبيرة (~60°)، بينما يتساوى 0.20c و0.30c تقريباً عند 30° بسبب انفصال الجريان فوق القلاب الأعرض.',
        live: (ctx) => {
          const calcPlain = (a: number, b: number, c: number, d: number) => a + b * d - c * d * d;
          const cl01_30 = calcPlain(1.262, 0.01492, 8.315e-5, 30);
          const cl02_15 = calcPlain(1.234, 0.02216, 1.611e-4, 15);
          const cl02_30 = calcPlain(1.234, 0.02216, 1.611e-4, 30);
          const cl02_60 = calcPlain(1.234, 0.02216, 1.611e-4, 60);
          const cl03_30 = calcPlain(1.25, 0.02418, 2.093e-4, 30);
          const scale = ctx.config.cl_max_section / 1.25;
          return {
            substitution: String.raw`\text{At }\delta_f=30^\circ:\ C_{l\max,0.2c} = ${fmt(cl02_30, 3)}\quad (\text{Scaled to section } C_{l\max}=${fmt(ctx.config.cl_max_section, 2)} \Rightarrow ${fmt(cl02_30 * scale, 3)})`,
            rows: [
              { label: 'قلاب 20% عند الإقلاع (c_f=0.2c, δ_f=15°)', sym: 'C_{l\\max,15}', value: fmt(cl02_15, 3), unit: '—', accent: 'lift' },
              { label: 'قلاب 10% عند 30° (c_f=0.1c, δ_f=30°)', sym: 'C_{l\\max,0.1}', value: fmt(cl01_30, 3), unit: '—', accent: 'accent' },
              { label: 'قلاب 20% عند 30° (c_f=0.2c, δ_f=30°)', sym: 'C_{l\\max,0.2}', value: fmt(cl02_30, 3), unit: '—', accent: 'thrust' },
              { label: 'قلاب 30% عند 30° (c_f=0.3c, δ_f=30°)', sym: 'C_{l\\max,0.3}', value: fmt(cl03_30, 3), unit: '—', accent: 'accent' },
              { label: 'ذروة قلاب 20% عند 60° (c_f=0.2c, δ_f=60°)', sym: 'C_{l\\max,60}', value: fmt(cl02_60, 3), unit: '—', accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-gurney-flap-fits',
        title: 'منحنيات قلاب غيرني التجريبية (Gurney Flap Quadratic Curve Fits — AIAA 2007-4175)',
        tex: String.raw`\begin{aligned} \Delta C_{D\min} &= 0.0005 + 0.4815\,h + 4.422\,h^2 \\ \Delta C_{l0} &= 0.0178 + 15.307\,h - 113.17\,h^2 \\ \Delta C_{L\max} &= 0.0437 + 26.684\,h - 314.9\,h^2 \end{aligned}`,
        vars: [
          { sym: 'h', name: 'نسبة ارتفاع شريط غيرني إلى الوتر (h = h_flap / c)', unit: '—' },
          { sym: '\\Delta C_{D\\min}', name: 'الزيادة في الكبح الأدنى (Minimum Drag Penalty)', unit: 'counts' },
          { sym: '\\Delta C_{L\\max}', name: 'الزيادة في معامل الرفع الأقصى (NACA 23012, AR=6)', unit: '—' },
        ],
        note: 'لاحظ الذروة الهندسية لقلاب غيرني عند h ≈ 0.04 (4% من الوتر): بعدها تتصاعد خسائر الكبح التربيعية (+4.422 h²) بينما يتراجع العائد على الرفع (−314.9 h²). تُستخدم في Cessna 208 Caravan والمروحيات.',
        live: (ctx) => {
          const dCd = (h: number) => 0.0005 + 0.4815 * h + 4.422 * h * h;
          const dCl0 = (h: number) => 0.0178 + 15.307 * h - 113.17 * h * h;
          const dClMax = (h: number) => 0.0437 + 26.684 * h - 314.9 * h * h;
          const wingArea = ctx.config.area_m2;
          const q = ctx.derived.q;
          const penalty2pctN = dCd(0.02) * q * wingArea;
          return {
            substitution: String.raw`\text{For } h = 0.02c:\ \Delta C_{L\max} = +${fmt(dClMax(0.02), 3)},\ \Delta C_{D\min} = +${fmtInt(dCd(0.02) * 10000)}\ \text{counts}`,
            rows: [
              { label: 'غيرني 1% (h=0.01c): ΔC_Lmax / الكبح', value: `+${fmt(dClMax(0.01), 3)} / +${fmtInt(dCd(0.01) * 10000)} counts`, unit: '—', accent: 'lift' },
              { label: 'غيرني 2% (h=0.02c): ΔC_Lmax / ΔC_l0', value: `+${fmt(dClMax(0.02), 3)} / +${fmt(dCl0(0.02), 3)}`, unit: '—', accent: 'thrust' },
              { label: 'غيرني 2% كبح إضافي عند السرعة الحالية', sym: '\\Delta D_{2\\%}', value: fmt(penalty2pctN, 1), unit: 'N', accent: 'drag' },
              { label: 'غيرني 3% (h=0.03c): ΔC_Lmax / الكبح', value: `+${fmt(dClMax(0.03), 3)} / +${fmtInt(dCd(0.03) * 10000)} counts`, unit: '—', accent: 'accent' },
              { label: 'غيرني 4% (الذروة المثلى h=0.04c): ΔC_Lmax / الكبح', value: `+${fmt(dClMax(0.04), 3)} / +${fmtInt(dCd(0.04) * 10000)} counts`, unit: '—', accent: 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'prose',
      html: '<h3>ملاحظات تصنيعية وتركيبية دقيقة للقلابات (Practical Flap Design Lessons)</h3><ul><li><b>دقة الثقوب في القلاب أحادي الشق (Match-Drilling Flap Hinges):</b> إذا لم تتحاذَ محاور مفصلات القلاب الثلاث أو الأربع تماماً، فلن تتحرك بسلاسة على الأرض، أو قد <b>تنحشر في الجو (Jamming in Flight)</b> عند تقوّس الجناح (Wing Bending) تحت أحمال المناورة! كما يتعرض سطح تجويف الجناح (Flap Cove) للاحتكاك فيُغطى بشريط <b>UHMW-PE</b> المقاوم للتآكل، ويضيف الشق عند طيّه نحو <b>10 عدّات كبح (+0.0010)</b>.</li><li><b>انهيار القلاب مقابل انهيار الجناح (Flap Stall vs. Airfoil Stall) في فاولر:</b> قد ينفصل الجريان أولاً عن الجناح الرئيسي، أو عن قلاب فاولر، أو كلاهما معاً؛ ويحتاج قلاب فاولر الثلاثي الشق لمشغّل مركزي واحد في مركز الرفع (Center of Lift) مع مسارين مزدوَجَي البكرات (Double Roller Tracks) يحققان 60% من الإزاحة الخلفية خلال أول 5° من الدوران!</li></ul>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-te-proration',
        title: '10.3.9 التقدير النسبي لأجهزة الحافة الخلفية (TE Flap Proration Formula — Example 10-2)',
        tex: String.raw`C_{l\max} = C_{l\max,b} + k_{Re}\,\Delta C_{l\max}\left(\frac{\delta_{f,\text{true}}}{\delta_f}\right)\left(\frac{c_{f,\text{true}}}{c_f}\right)`,
        vars: [
          { sym: 'C_{l\\max,b}', name: 'معامل الرفع الأقصى الأساسي للمقطع (Clean Airfoil C_lmax)', unit: '—' },
          { sym: 'k_{Re}', name: 'معامل تصحيح عدد رينولدز (Reynolds Number Factor ≈ 1.0)', unit: '—' },
          { sym: '\\delta_{f,\\text{true}}/\\delta_f', name: 'نسبة زاوية القلاب الفعلية إلى المرجعية (Deflection Ratio)', unit: '—' },
          { sym: 'c_{f,\\text{true}}/c_f', name: 'نسبة وتر القلاب الفعلي إلى المرجعي (Chord Ratio)', unit: '—' },
        ],
        note: 'مثال 10-2 في الكتاب: مقطع NACA 65_2-415 (أساسي 1.63) مع قلاب أحادي الشق 30% عند δ_f = 32° مقارنة بالمرجع (0.256c عند 40° و ΔC_lmax = 1.48) يعطي C_lmax = 3.01. هنا نُجري نفس الحساب حياً على مقطع طائرتك!',
        live: (ctx) => {
          const baseCl = ctx.config.cl_max_section;
          const deltaFowlerRef = 1.48; // Single-slotted NACA 65_2-415 ref @ 40 deg, 0.256c
          const proratedSingleSlotted = deltaFowlerRef * (32 / 40) * (0.3 / 0.256);
          const totalClSingle = baseCl + proratedSingleSlotted;
          const totalClPlain = baseCl + 0.9 * (32 / 60) * (0.3 / 0.2);
          return {
            substitution: String.raw`C_{l\max,\text{slotted}} = ${fmt(baseCl, 2)} + 1.48\left(\frac{32^\circ}{40^\circ}\right)\left(\frac{0.30c}{0.256c}\right) = ${fmt(totalClSingle, 3)}`,
            rows: [
              { label: 'الزيادة المنسوبة للقلاب أحادي الشق (30%c @ 32°)', sym: '\\Delta C_{l\\max,\\text{SS}}', value: `+${fmt(proratedSingleSlotted, 3)}`, unit: '—', accent: 'lift' },
              { label: 'إجمالي رفع المقطع مع أحادي الشق (Single-Slotted C_lmax)', sym: 'C_{l\\max,\\text{SS}}', value: fmt(totalClSingle, 3), unit: '—', accent: 'thrust' },
              { label: 'للمقارنة: مع قلاب بسيط (Plain Flap 30%c @ 32°)', sym: 'C_{l\\max,\\text{plain}}', value: fmt(totalClPlain, 3), unit: '—', accent: 'warn' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // SECTION 10.4
    // =========================================================================
    {
      type: 'heading',
      text: '10.4 أثر نشر أجهزة الرفع العالي على الأجنحة (Effect on 3D Wings)',
      sub: 'القلابات جزئية الباع مقابل كاملة الباع (Flaperons) وطريقة تقسيم الجناح (Wing Partition Method)',
    },
    {
      type: 'prose',
      html: '<p>إن تركيب القلاب على جزء فقط من باع الجناح (Partial-Span Flap) — وهو الأكثر شيوعاً بسبب تخصيص الأطراف للجانحات (Ailerons) — يولّد تياراً صاعداً حاداً (Upwash) عند نهايتي القلاب يزيد زاوية الهجوم المحلية للجانحات المجاورة، ما قد يدفع الانهيار نحو الأطراف الخارجية إن لم يُتحقق من توزيع الرفع (Spanwise Lift Distribution). في المقابل، تسمح <b>الفلابيرونات كاملة الباع (Full-Span Flaperons)</b> — كما في <b>DHC-6 Twin Otter</b> (انظر الجدول 10-6) — بزيادة هائلة في الرفع مع الحاجة إلى تقليل حركة التدحرج للأسفل ومراعاة الانحراف المعاكس (Adverse Yaw).</p>',
    },
    {
      type: 'table',
      caption: 'الجدول 10-6 و10-7: بيانات الفلابيرون (DHC-6 Twin Otter) وتقسيم الجناح المرجعي (Cirrus SR22 Wing Partitions)',
      headers: [
        'القطاع / الجزء (Wing Partition)',
        'المساحة المرجعية SR22 (S_i)',
        'المعاملة الأيروديناميكية عند الانهيار',
        'ملاحظات التصميم والهندسة',
      ],
      rows: [
        ['1. مقطع جسم الطائرة (Fuselage Segment)', '23.0 ft²', 'C_l ≈ 1.444', 'يُحسب ضمن الجناح إذا واصلت الكنتورات توليد رفع؛ خط المفصلة غير منطبق'],
        ['2. القلاب الداخلي (Inboard Flap: +20°/+40° في Twin Otter)', '51.4 ft²', 'C_lmax ≈ 2.660 (أحادي الشق)', 'يُضرب في cos(Λ_hingeline) لتصحيح ارتداد خط مفصلة القلاب'],
        ['3. قطاع الجنيح (Aileron Segment: +10°/+18° للفلابيرون)', '54.4 ft²', 'C_l ≈ 1.855', 'يبقى خالياً من القلاب في معظم الطائرات لضمان تحكم التدحرج (Roll Control) عند الانهيار'],
        ['4. الطرف الخارجي (Wingtip Segment)', '16.1 ft²', 'C_l ≈ 1.150', 'انخفاض حاد في الرفع المحلي بسبب دوامة الطرف وتسرب الضغط'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-wing-partition-method',
        title: 'المعادلات 10-2 و10-3: طريقة تقسيم الجناح (Wing Partition Method — Eqs. 10-2 & 10-3)',
        tex: String.raw`C_{L\max} \approx \frac{0.9}{S}\left[\sum_{i=1}^{N_f} C_{l\max,i}\,S_i\,\cos(\Lambda_{\text{hingeline},i}) + \sum_{i=1}^{N_{uf}} C_{l,i}\,S_i\right] \quad,\quad C_m = \frac{0.9}{S_{\text{ref}}}\sum_{i=1}^{N} C_{m,i}\,S_i`,
        vars: [
          { sym: 'S', name: 'المساحة المرجعية الكلية للجناح (Total Reference Area)', unit: 'm²' },
          { sym: 'S_i', name: 'مساحة الشريحة i من الباع (Partition Area)', unit: 'm²' },
          { sym: '\\Lambda_{\\text{hingeline},i}', name: 'زاوية ارتداد خط مفصلة القلاب (Flap Hingeline Sweep)', unit: 'deg' },
          { sym: '0.9', name: 'معامل التجربة للفقد ثلاثي الأبعاد والأطراف (Empirical 3D Factor)', unit: '—' },
        ],
        note: 'مثال 10-3 في الكتاب (Cirrus SR22): حققت المعادلة 10-2 قيمة C_Lmax = 1.936 مقابل 1.99 في كتيب الطيار (POH) أي بنسبة دقة 97.3%! هنا نحسب تقسيم جناح طائرتك الحي (15% جسم، 47% قلاب أحادي الشق، 26% جنيح، 12% طرف) مباشرة!',
        live: (ctx) => {
          const S = ctx.config.area_m2;
          const lam = ctx.config.taper_ratio;
          const sweepHingeDeg = ctx.config.sweep_qc_deg * 0.9; // approx TE/hingeline sweep tracking wing sweep
          const cosHinge = Math.cos((sweepHingeDeg * Math.PI) / 180);
          // Partition areas approximating trapezoid chord distribution
          const fFus = 0.16;
          const fFlap = 0.46;
          const fAil = 0.27;
          const fTip = 0.11;
          // Weight slightly by taper ratio (higher taper shifts area inboard)
          const wFus = fFus * (1 + 0.15 * (1 - lam));
          const wFlap = fFlap * (1 + 0.05 * (1 - lam));
          const wAil = fAil * (1 - 0.1 * (1 - lam));
          const wTip = fTip * (1 - 0.18 * (1 - lam));
          const wSum = wFus + wFlap + wAil + wTip;
          const sFus = (S * wFus) / wSum;
          const sFlap = (S * wFlap) / wSum;
          const sAil = (S * wAil) / wSum;
          const sTip = (S * wTip) / wSum;

          const clSec = ctx.config.cl_max_section;
          const clFus = 0.92 * clSec;
          const clFlap = clSec + 1.1; // single-slotted flap increment
          const clAil = 1.05 * clSec;
          const clTip = 0.72 * clSec;

          const wingClMaxFlapped =
            (0.9 / S) * (clFlap * sFlap * cosHinge + clFus * sFus + clAil * sAil + clTip * sTip);
          const wingClMaxClean =
            (0.9 / S) * (clSec * sFlap * cosHinge + clFus * sFus + clAil * sAil + clTip * sTip);
          const deltaWing = wingClMaxFlapped - wingClMaxClean;
          return {
            substitution: String.raw`C_{L\max,\text{flapped}} = \frac{0.9}{${fmt(S, 2)}}\left[${fmt(clFlap, 2)}(${fmt(sFlap, 2)})\cos(${fmt(sweepHingeDeg, 1)}^\circ) + \text{unflapped}\right] = ${fmt(wingClMaxFlapped, 3)}`,
            rows: [
              { label: 'مساحة قطاع القلاب (Flap Segment Area S_flap)', sym: 'S_{\\text{flap}}', value: fmt(sFlap, 2), unit: 'm²', accent: 'accent' },
              { label: 'معامل cos(Λ_hingeline) لارتداد المفصلة', sym: '\\cos\\Lambda_h', value: fmt(cosHinge, 4), unit: '—', accent: 'warn' },
              { label: 'معامل الرفع الأقصى النظيف بالتقسيم (Clean Partition)', sym: 'C_{L\\max,\\text{clean}}', value: fmt(wingClMaxClean, 3), unit: '—', accent: 'lift' },
              { label: 'معامل الرفع الأقصى مع القلاب (Flapped Wing C_Lmax)', sym: 'C_{L\\max,\\text{flapped}}', value: fmt(wingClMaxFlapped, 3), unit: '—', accent: 'thrust' },
              { label: 'صافي مساهمة القلاب ثلاثية الأبعاد (Net 3D Flap ΔC_Lmax)', sym: '\\Delta C_{L\\max,3D}', value: `+${fmt(deltaWing, 3)}`, unit: '—', accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'heading',
      text: 'مختبر 2: حساسية تقسيم الجناح وزاوية الارتداد (Wing Partition & Sweep Sensitivity Lab)',
      sub: 'لاحظ كيف تخفّض زاوية الارتداد (Sweep Angle) ونسبة الاستدقاق (Taper Ratio) فاعلية القلاب',
    },
    {
      type: 'lab',
      title: 'تفاعل الارتداد والاستدقاق مع كفاءة القلاب (Hingeline Sweep & Taper Lab)',
      intro: 'زيادة ارتداد الجناح Λ_c/4 تضرب مساهمة القلاب في cos(Λ_hingeline)، بينما ترفع نسبة الاستدقاق المنخفضة مساحة الجزء الداخلي المغطى بالقلاب.',
      params: [
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 7, max: 18, step: 0.2, decimals: 1 },
        { key: 'taper_ratio', label: 'نسبة الاستدقاق (Taper Ratio)', symbol: '\\lambda', unit: '—', min: 0.25, max: 1.0, step: 0.05, decimals: 2 },
        { key: 'sweep_qc_deg', label: 'زاوية الارتداد (Quarter-Chord Sweep)', symbol: '\\Lambda_{c/4}', unit: 'deg', min: -10, max: 40, step: 1, decimals: 0 },
        { key: 'cl_max_section', label: 'معامل رفع المقطع (Section C_lmax)', symbol: 'C_{l\\max}', unit: '—', min: 1.1, max: 2.5, step: 0.05, decimals: 2 },
      ],
      note: 'راقب منحنى توزيع الرفع على الباع (Spanwise Lift Distribution) وتأكد من عدم تجاوز قمة C_l عند الأطراف الخارجية.',
    },
    {
      type: 'chart',
      chart: 'liftDistribution',
      title: 'توزيع الرفع على طول الباع (Spanwise Lift Distribution — VLM)',
      caption: 'القطاعات الداخلية والخارجية للجناح واستجابتها لتغيير الاستدقاق والارتداد.',
    },

    // =========================================================================
    // SECTION 10.5
    // =========================================================================
    {
      type: 'heading',
      text: '10.5 تصميم أطراف الأجنحة والجنيحات الطرفية (Wingtip Design & Winglets)',
      sub: 'كيف تتحكم هندسة الطرف في السطح المبتل (Wetted Area)، الدوامة الطرفية (Wingtip Vortex)، ونسبة الاستطالة الظاهرية (Apparent AR)',
    },
    {
      type: 'prose',
      html: '<p>على صغر مساحة طرف الجناح (Wingtip) مقارنة ببقية الجناح، إلا أن أثره الأيروديناميكي كبير؛ فهو يتحكم بثلاث ظواهر حاسمة: <b>(1) الكبح اللزج (Viscous Wetted Drag)</b> عبر المساحة المبتلة وتغير التعرّض للانفصال، <b>(2) دوامة طرف الجناح (Wingtip Vortex)</b> التي تُغيّر المسافة الفعلية بين قلبي الدوامتين وتصنع ما نسميه <b>نسبة الاستطالة المصحّحة (Corrected / Apparent Aspect Ratio, AR<sub>corr</sub>)</b>، و<b>(3) كبح الموجة الصدمية (Transonic Wave Drag)</b> عند السرعات القريبة من الصوت.</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-wingtip-ar-delta',
        title: 'المعادلات 10-4 إلى 10-10 و9-135: الكفاءة الأيروديناميكية لأطراف الأجنحة والجنيحات (Wingtip ΔAR & Endplate/Winglet)',
        tex: String.raw`AR_{\text{corr}} = AR + \Delta AR \quad,\quad \Delta AR = \left(\frac{C_L^2}{\pi\,AR\,e\,\Delta C_{Di} + C_L^2} - 1\right)AR \quad,\quad b_{\text{eff}} = \sqrt{AR_{\text{corr}}\,S}`,
        vars: [
          { sym: 'AR_{\\text{corr}}', name: 'نسبة الاستطالة المصحّحة الظاهرية (Apparent Aspect Ratio)', unit: '—' },
          { sym: '\\Delta AR', name: 'التغير المكافئ من تصميم الطرف (Wingtip AR Increment)', unit: '—' },
          { sym: 'b_{\\text{eff}}', name: 'الباع الفعّال المكافئ أيروديناميكياً (Effective Wingspan)', unit: 'm' },
          { sym: '\\Delta C_{Di}', name: 'التغير في الكبح المستحث نتيجة شكل الطرف (Induced Drag Shift)', unit: 'counts' },
        ],
        note: 'تشمل العلاقات الهندسية المرافقة: الصفيحة الطرفية (Eq. 10-10): ΔAR = 1.9·b·h/S، والجنيح الطرفي (Eq. 9-135): AR_corr = AR·(1 + (2/k_WL)·(h/b))² مع كسب عملي ≤ +1.5، وطرف ريكد (Raked): ΔAR ≈ +0.5 إلى +1.5، مقابل الطرف المستدير (−0.19) والمربع (+0.04).',
        live: (ctx) => {
          const AR = ctx.output.wing.ar;
          const b = ctx.config.span_m;
          const S = ctx.config.area_m2;
          const cl = Math.max(0.15, ctx.output.cl);
          const e = 0.82;
          const dCdi = (dAR: number) =>
            (cl * cl) / (Math.PI * (AR + dAR) * e) - (cl * cl) / (Math.PI * AR * e);

          const hTip = 0.06 * b; // 6% span winglet / endplate height
          const dArRound = -0.19;
          const dArSquare = 0.04;
          const dArEndplate = (1.9 * b * hTip) / S; // Eq. 10-10
          const dArRaked = 0.88; // Trilander Tip A
          const arWinglet = AR * Math.pow(1 + (2 / 1.2) * (hTip / b), 2); // Eq. 9-135
          const dArWinglet = Math.min(1.5, arWinglet - AR);

          return {
            substitution: String.raw`AR_{\text{base}} = ${fmt(AR, 2)},\ C_L = ${fmt(cl, 3)}\ \Rightarrow\ \Delta C_{Di,\text{Raked}} = ${fmt(dCdi(dArRaked) * 10000, 1)}\ \text{counts}`,
            rows: [
              { label: 'طرف مستدير (Round Tip: ΔAR = −0.19)', sym: 'b_{\\text{eff}}', value: `${fmt(Math.sqrt(Math.max(1, AR + dArRound) * S), 2)} m (${fmt(dCdi(dArRound) * 10000, 1)} counts)`, unit: '', accent: 'danger' },
              { label: 'طرف مربع (Square Tip: ΔAR = +0.04)', sym: 'b_{\\text{eff}}', value: `${fmt(Math.sqrt((AR + dArSquare) * S), 2)} m (${fmt(dCdi(dArSquare) * 10000, 1)} counts)`, unit: '', accent: 'warn' },
              { label: 'صفيحة طرفية h=6%b (Endplate Eq. 10-10)', sym: '\\Delta AR', value: `+${fmt(dArEndplate, 2)} (${fmt(dCdi(dArEndplate) * 10000, 1)} counts)`, unit: '', accent: 'accent' },
              { label: 'طرف مائل للخلف (Raked Tip: ΔAR = +0.88)', sym: '\\Delta AR', value: `+${fmt(dArRaked, 2)} (${fmt(dCdi(dArRaked) * 10000, 1)} counts)`, unit: '', accent: 'lift' },
              { label: 'جنيح طرفي h=6%b (Winglet Eq. 9-135)', sym: '\\Delta AR_{WL}', value: `+${fmt(dArWinglet, 2)} (${fmt(dCdi(dArWinglet) * 10000, 1)} counts)`, unit: '', accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'table',
      caption: 'مقارنة الأنماط العشرة لأطراف الأجنحة (Ten Wingtip Styles & Potential-Flow Table 10-11)',
      headers: [
        'النمط (Wingtip Style)',
        'ΔAR / L/D_max (الجدول 10-11)',
        'أمثلة طائرات حقيقية (Aircraft Examples)',
        'السلوك الأيروديناميكي والعيوب (Aerodynamics & Trade-offs)',
      ],
      rows: [
        ['1. الطرف المستدير (Round Tip)', 'ΔAR = −0.19 | L/D_max = 23.2', 'Beechcraft C-45, Piper PA-28 Cherokee', 'دوامة الطرف تتدحرج مبكراً فوق السطح العلوي مسببة خسارة في الباع الفعّال'],
        ['2. الطرف الكروي (Spherical Tip)', 'ΔAR = −0.18 | L/D_max = 22.6', 'طائرات مركّبة مبسطة القوالب', 'سهل التصنيع بالفيبرجلاس؛ يدفع الدوامة للداخل وقد يولّد عزماً مشجعاً للدوران الحلزوني (Pro-Spin)'],
        ['3. الطرف المربع (Square Tip)', 'ΔAR = +0.04 | L/D_max = 23.4', 'Extra 300, Cessna Citation CJ4', 'الحافة الحادة تطرد الدوامة خارجياً وتثبّتها عند أقصى الباع'],
        ['4. الطرف المعزز الصاعد/الهابط (Booster Up/Down)', 'ΔAR = 0.00 | L/D_max = 22.7', 'Cirrus SR22 (صاعد), Cessna 172F (هابط)', 'الهابط يقلل أثر الانحراف الثنائي (Dihedral Effect) وقد يؤثر سلباً في الدوران الحلزوني (Spin)'],
        ['5. طرف هورنر (Hoerner Wingtip)', 'ΔAR = 0.00 (مقارنة بـ −0.19)', 'Grumman AA-1 / AA-5', 'حافة خلفية حادة تطرد الدوامة + حافة أمامية مدورة ناعمة؛ فوز ساحق على المستدير'],
        ['6. طرف كوشيمان (Küchemann Tip)', 'ΔAR = 0.00 (كبح موجة أقل)', 'Vickers VC10, DC-9, A320, A380', 'ينعّم تساوي خطوط الضغط (Isobars) عند الطرف ويؤخر الصدمات فوق الصوتية'],
        ['7. المائل للخلف والريكلت (Raked Wingtip & Rakelet)', 'ΔAR = +0.50 إلى +1.50 | L/D_max = 24.4', 'B-767/777/787, Citation Latitude, KC-135 (+7.5% مدى)', 'الزاوية المثلى Γ ≈ 4°–8° (Trilander Tip A: +0.88 مقابل ±26.57° الأسوأ)؛ أقل وزناً وانحناءً من الجنيح'],
        ['8. الصفيحة الطرفية وحاجز الطرف (Endplate / Fence)', 'ΔAR = 1.9·b·h/S', 'An-225 Mriya, Airbus A320 Fence', 'ترفع ΔAR لكنها تضيف كبحاً احتكاكياً وتداخلياً واضحاً وتخفض تردد الرفرفة (Flutter)'],
        ['9. الجنيح الطرفي (Winglet: Whitcomb / Blended / Scimitar)', 'ΔAR ≤ +1.50 (مع كبح إضافي)', 'KC-135 (+7%), Learjet 28, B-737/747-400/MAX', 'يسترد طاقة الدوامة بدفع أمامي مائل، لكنه يفرض عزم انحناء جذري إضافي وله نقطة تعادل C_L'],
        ['10. الطرف متعدد الأوجه (Polyhedral / Cambered-Span)', 'تحسن كبير للانسيابية (Cone 1962)', 'طائرات الشراع Discus-2, DG-1000', 'يجب أن يحقق الباع الكامل b (Wing C في الشكل 10-83) وإلا فالثني يفقد الباع ويرفع C_Di (Wing B)!'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-winglet-breakeven',
        title: 'نقطة التعادل الأيروديناميكية للجنيح الطرفي (Winglet Break-Even C_L — Section 10.5.9 & Fig. 10-74)',
        tex: String.raw`C_{D,\text{WL}} - C_{D,\text{orig}} = \Delta C_{D\min,\text{WL}} + \frac{C_L^2}{\pi\,e}\left(\frac{1}{AR + \Delta AR_{\text{WL}}} - \frac{1}{AR}\right) \implies C_{L,\text{BE}} = \sqrt{\frac{\Delta C_{D\min,\text{WL}}}{\frac{1}{\pi e}\left(\frac{1}{AR} - \frac{1}{AR + \Delta AR_{\text{WL}}}\right)}}`,
        vars: [
          { sym: '\\Delta C_{D\\min,\\text{WL}}', name: 'ضريبة الكبح الطفيلي والتداخلي للجنيح الطرفي (Added Wetted/Interference Drag)', unit: 'counts' },
          { sym: 'C_{L,\\text{BE}}', name: 'معامل الرفع عند نقطة التعادل (Break-Even Lift Coefficient)', unit: '—' },
          { sym: '\\Delta C_{D,\\text{net}}', name: 'الفرق الصافي للكبح عند الطيران الحالي (Net Drag Change)', unit: 'counts' },
        ],
        note: 'مثال الشكل 10-74 (تقييم افتراضي لـ SR22): يوفّر الجنيح الطرفي 12 عدّة عند الصعود (C_L = 0.8)، لكنه يضيف +8 عدّات كبح عند الرحلة السريعة المنخفضة الارتفاع (C_L = 0.3)! لذلك تنجح الجنيحات الطرفية في طائرات الرحلات الطويلة وعالية الارتفاع (High C_L) وليس في الطائرات الخفيفة السريعة على ارتفاع منخفض.',
        live: (ctx) => {
          const AR = ctx.output.wing.ar;
          const e = 0.82;
          const dCd0Wl = 0.0012; // +12 counts typical wetted + interference penalty
          const dArWl = Math.min(1.4, 0.16 * AR); // representative blended winglet effective AR gain
          const kOrig = 1 / (Math.PI * AR * e);
          const kWl = 1 / (Math.PI * (AR + dArWl) * e);
          const clBreakEven = Math.sqrt(dCd0Wl / Math.max(1e-6, kOrig - kWl));
          const cl = ctx.output.cl;
          const netDeltaCd = dCd0Wl + cl * cl * (kWl - kOrig);
          const netCounts = netDeltaCd * 10000;
          const netDragN = netDeltaCd * ctx.derived.q * ctx.config.area_m2;
          return {
            substitution: String.raw`C_{L,\text{BE}} = ${fmt(clBreakEven, 3)}\quad |\quad \text{At current } C_L=${fmt(cl, 3)}:\ \Delta C_D = ${netCounts >= 0 ? '+' : ''}${fmt(netCounts, 1)}\ \text{counts}`,
            rows: [
              { label: 'نقطة التعادل (Break-Even C_L)', sym: 'C_{L,\\text{BE}}', value: fmt(clBreakEven, 3), unit: '—', accent: 'warn' },
              { label: 'معامل الرفع الحالي للطائرة (Current C_L)', sym: 'C_L', value: fmt(cl, 3), unit: '—', accent: 'lift' },
              { label: 'صافي تغيّر الكبح مع الجنيح (Net Drag ΔC_D)', sym: '\\Delta C_D', value: `${netCounts >= 0 ? '+' : ''}${fmt(netCounts, 1)}`, unit: 'counts', accent: netCounts < 0 ? 'thrust' : 'danger' },
              { label: 'الأثر على قوة الكبح بالنيوتن (Net ΔD)', sym: '\\Delta D', value: `${netDragN >= 0 ? '+' : ''}${fmt(netDragN, 1)}`, unit: 'N', accent: netDragN < 0 ? 'thrust' : 'danger' },
              { label: 'الحكم الهندسي الفوري (Verdict)', value: cl > clBreakEven ? 'مفيد (Net Drag Saved)' : 'خاسر حالياً (Penalty Dominates)', unit: '', accent: cl > clBreakEven ? 'thrust' : 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-span-extension-ar',
        title: 'المعادلة 10-9: تمديد نصف الباع مقابل الجنيح الطرفي (Planform Span Extension — Eq. 10-9)',
        tex: String.raw`\Delta AR = \frac{b\,(b + 2\Delta b_t)^2}{S\,b + 2\,c_r\left[\lambda\,\Delta b_t\,b - (1+\lambda)\Delta b_t^2\right]} - \frac{b^2}{S}`,
        vars: [
          { sym: '\\Delta b_t', name: 'تمديد كل طرف جناح أفقياً (Halfspan Tip Extension)', unit: 'm' },
          { sym: 'c_r', name: 'وتر الجذر الحالي (Root Chord)', unit: 'm' },
          { sym: '\\lambda', name: 'نسبة الاستدقاق الحالية (Taper Ratio)', unit: '—' },
        ],
        note: 'السؤال الأهم في التصميم (الجدول 10-10): غالباً ما يمنح تمديد الباع أفقياً (Span Extension) أو الطرف المائل للخلف (Raked Tip) انخفاضاً أكبر في الكبح وبوزن هيكلي أقل من الجنيح الطرفي العمودي، ما لم يكن عرض حظيرة الطائرات أو بوابة المطار (Airport Gate Limit) مقيّداً لباع الجناح!',
        live: (ctx) => {
          const b = ctx.config.span_m;
          const S = ctx.config.area_m2;
          const lam = ctx.config.taper_ratio;
          const cr = ctx.output.wing.c_r;
          const arBase = (b * b) / S;
          const calcDeltaAr = (db: number) => {
            const denom = S * b + 2 * cr * (lam * db * b - (1 + lam) * db * db);
            return denom > 0 ? (b * (b + 2 * db) ** 2) / denom - arBase : 0;
          };
          const d03 = calcDeltaAr(0.3);
          const d06 = calcDeltaAr(0.6);
          return {
            substitution: String.raw`\Delta b_t = 0.30\ \text{m} \Rightarrow \Delta AR = +${fmt(d03, 3)}\quad |\quad \Delta b_t = 0.60\ \text{m} \Rightarrow \Delta AR = +${fmt(d06, 3)}`,
            rows: [
              { label: 'نسبة الاستطالة الأساسية (Baseline AR)', sym: 'AR', value: fmt(arBase, 2), unit: '—', accent: 'warn' },
              { label: 'تمديد +0.30 m لكل طرف (ΔAR for 0.3m)', sym: '\\Delta AR_{0.3}', value: `+${fmt(d03, 3)}`, unit: '—', accent: 'lift' },
              { label: 'تمديد +0.60 m لكل طرف (ΔAR for 0.6m)', sym: '\\Delta AR_{0.6}', value: `+${fmt(d06, 3)}`, unit: '—', accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'table',
      caption: 'الجدول 10-10: مزايا وعيوب الجنيحات الطرفية (Pros & Cons of Winglets)',
      headers: [
        'الجانب التصميمي (Aspect)',
        'المزايا (Pros)',
        'العيوب والتحديات (Cons & Penalties)',
      ],
      rows: [
        ['الأداء والوقود (Performance)', 'توفير ~3% إلى 7% في المدى/الوقود عند معاملات الرفع المتوسطة والعالية (High-Altitude Cruise & Climb)', 'قد تضيف كبحاً صافياً عند السرعات العالية والارتفاعات المنخفضة (أسفل Break-Even C_L)'],
        ['الهيكل والرفرفة (Structure & Flutter)', 'لا تتطلب توسعة مواقف المطارات أو الحظائر (Gate-Limited Wingspan)', 'ترفع عزم الانحناء الجذري (Root Bending Moment) وتقلّل تردد الرفرفة (Flutter Speed)'],
        ['الاستقرار والتحكم (Stability & Handling)', 'تحسّن استجابة التدحرج أحياناً وتعمل كأثر ثنائي جانبي (Dihedral Effect)', 'قد تزيد الاستقرار الحلزوني أو تدفع للانزلاق/الانبعاج في الريح الجانبية؛ الوزن وتكلفة القوالب'],
      ],
    },
    {
      type: 'heading',
      text: 'مختبر 3 و4: نقطة تعادل الجنيح الطرفي وهندسة الطرف (Winglet Break-Even & Planform Labs)',
      sub: 'اختبر بنفسك متى ينقلب الجنيح الطرفي من خسارة إلى ربح، وقارن بين تمديد الباع وتغيير السرعة والارتفاع',
    },
    {
      type: 'lab',
      title: 'مختبر نقطة التعادل بين الرحلة السريعة والارتفاع العالي (Winglet Cruise/Climb Break-Even Lab)',
      intro: 'ارفع الارتفاع أو خفّض السرعة ليرتفع معامل الرفع C_L فوق نقطة التعادل، وشاهد تغير الكبح الصافي في المعادلة الحيّة أعلاه.',
      params: [
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 8, max: 20, step: 0.2, decimals: 1 },
        { key: 'area_m2', label: 'مساحة الجناح (Wing Area)', symbol: 'S', unit: 'm²', min: 10, max: 32, step: 0.2, decimals: 1 },
        { key: 'altitude_m', label: 'الارتفاع (Altitude)', symbol: 'h', unit: 'm', min: 0, max: 9000, step: 150, decimals: 0 },
        { key: 'airspeed_ms', label: 'سرعة الطيران (Airspeed)', symbol: 'V', unit: 'm/s', min: 25, max: 110, step: 1, decimals: 0 },
      ],
      note: 'على ارتفاعات أعلى وبسرعات أهدأ يرتفع C_L فيتضخم الكبح المستحث C_Di مما يجعل كسب AR من الجنيح الطرفي متفوقاً على كبحه الطفيلي.',
    },
    {
      type: 'chart',
      chart: 'dragPolar',
      title: 'القطب الأيروديناميكي لجناح الطائرة (Drag Polar: C_L vs C_D)',
      caption: 'يوضح تغيّر الكبح المستحث والطفلي وتفوّق نسبة الاستطالة العالية عند معاملات الرفع المرتفعة.',
    },
    {
      type: 'lab',
      title: 'مختبر هندسة المسقط الأفقي وتمديد الطرف (Wing Planform & Dihedral Geometry Lab)',
      intro: 'تأمل شكل المسقط الأفقي عند تعديل الاستدقاق والزاوية الثنائية وتمديد الباع في المشهد ثلاثي الأبعاد.',
      params: [
        { key: 'taper_ratio', label: 'نسبة الاستدقاق (Taper Ratio)', symbol: '\\lambda', unit: '—', min: 0.25, max: 1.0, step: 0.05, decimals: 2 },
        { key: 'dihedral_deg', label: 'الزاوية الثنائية (Dihedral Angle)', symbol: '\\Gamma', unit: 'deg', min: -6, max: 12, step: 0.5, decimals: 1 },
      ],
      note: 'قارن الجناح ذو الزاوية الثنائية الإيجابية المعتدلة (4°–8° في Raked Tips) مع الأجنحة المنحنية بالانحناء الهوائي المرن (Aeroelastic Flex).',
    },
    {
      type: 'chart',
      chart: 'wingPlanform',
      title: 'المسقط الأفقي الهندسي للجناح (Wing Planform Geometry)',
      caption: 'يُحدث هذا الرسم حيّاً مع كل تغيير في الباع والاستدقاق والارتداد.',
    },

    // =========================================================================
    // QUIZZES
    // =========================================================================
    {
      type: 'heading',
      text: 'اختبارات الفهم الهندسي (Engineering Comprehension Checks)',
      sub: 'أربعة أسئلة سريعة تثبت المفاهيم الفيزيائية والحسابية في الفصل العاشر',
    },
    {
      type: 'quiz',
      question: 'وفقاً لتحليل A.M.O. Smith و Liebeck (1973/1975)، ما الآلية الفيزيائية الصحيحة التي تمنع بها شريحة الحافة الأمامية (Leading-Edge Slat) انهيار الجناح مبكراً؟',
      options: [
        'تقوم بتسريع الهواء عبر فوهة فنتوري وتضاعف ضغط السكون الكلي للطبقة الحدية',
        'دورانها يوجّه تدفقاً مضاداً يُبطئ السرعة داخل الشق وفوق أنف الجناح الرئيسي، فيُخفّض ذروة الضغط السالب الحادة',
        'تلغي الكبح المستحث نهائياً عن طريق شق الهواء إلى طبقتين متوازيتين',
        'تزيد سماكة المقطع عند 70% من الوتر لرفع عزم الخطران الموجب',
      ],
      answer: 1,
      explain: 'الشريحة لا تزيد الطاقة الكلية ولا تعمل كفوهة نفخ! بل يخلق دوران الشريحة سرعة معاكسة تخفّض السرعة عند الحافة الأمامية للجناح الرئيسي فتُهدّئ ذروة الضغط السالب القاسية.',
    },
    {
      type: 'quiz',
      question: 'لماذا نادراً ما تُستخدم أجهزة الحافة الأمامية (Leading-Edge Devices) وحدها دون قلابات الحافة الخلفية (Trailing-Edge Flaps)؟',
      options: [
        'لأن أجهزة الحافة الأمامية تولّد عزم خفض أنف هائلاً يعجز الذيل عن موازنته',
        'لأنها تمدّد منحنى الرفع إلى زوايا هجوم عالية جداً (Deck Angle مرتفع يحجب رؤية المدرج ويعرض الذيل للاحتكاك بالأرض)',
        'لأنها تخفض زاوية الانهيار α_stall بمقدار 10 درجات',
        'لأنها لا تزيد معامل الرفع الأقصى C_lmax أبداً',
      ],
      answer: 1,
      explain: 'جهاز الحافة الأمامية يرفع α_stall بنحو +8° إلى +11° فيرتفع أنف الطائرة بشدة (+9° مثلاً) ما لم يتعادل مع قلاب الحافة الخلفية الذي يزيح المنحنى يساراً ويخفض الأنف (~ −3° إلى −7°).',
    },
    {
      type: 'quiz',
      question: 'في طريقة تقسيم الجناح (Wing Partition Method — المعادلة 10-2)، لماذا نضرب مساهمة شريحة القلاب في cos(Λ_hingeline)؟',
      options: [
        'لأن ارتداد خط مفصلة القلاب يخفض المركّبة العمودية للسرعة المؤثرة على القلاب',
        'لتصحيح أثر الطول الموجي للصدمة عند ماخ أقل من 0.2',
        'لإضافة مساحة جسم الطائرة مرتين إلى حساب الرفع',
        'لأن الجنيحات الخارجية تضاعف كفاءة القلاب الداخلي',
      ],
      answer: 0,
      explain: 'عندما يرتد خط مفصلة القلاب بزاوية Λ_hingeline تنخفض المركّبة الفعّالة العمودية على القلاب بمقدار cos(Λ_hingeline)، وهو ما تلتقطه المعادلة 10-2 بدقة تجاوزت 97% في مثال SR22.',
    },
    {
      type: 'quiz',
      question: 'متى يكون تركيب الجنيح الطرفي (Winglet) خاسراً أيروديناميكياً (يزيد الكبح الإجمالي)؟',
      options: [
        'عند الصعود بزاوية هجوم مرتفعة ومعامل رفع C_L = 0.9',
        'عند الطيران السريع على ارتفاع منخفض حيث معامل الرفع C_L أصغر من نقطة التعادل (Break-Even C_L)',
        'عندما تتجاوز نسبة الاستطالة AR القيمة 12 مع وزن إضافي في الجناح',
        'عند الهبوط بقلابات فاولر كاملة منشورة',
      ],
      answer: 1,
      explain: 'يفرض الجنيح الطرفي ضريبة كبح طفيلي وتداخلي ثابتة (+ΔC_Dmin). وعند الطيران السريع منخفض الارتفاع (C_L منخفض)، يكون الوفر في الكبح المستحث C_Di أصغر من تلك الضريبة فتخسر الطائرة عدّات كبح صافية!',
    },

    // =========================================================================
    // SUMMARY
    // =========================================================================
    {
      type: 'summary',
      points: [
        'الهدف الأساسي لتعزيز الرفع هو الجمع بين جناح صغير عالي السرعة في الرحلة ومعامل رفع أقصى C_Lmax مرتفع للإقلاع والهبوط وتقصير المدرج وتحسين تدرّج الصعود وكبح الاقتراب وخفض زاوية الأنف.',
        'القاعدة الهندسية (الجدول 10-1): اختر أبسط نظام يلبي الشرط — الجناح النظيف أولاً، ثم القلاب أحادي الشق (HLS 1)، ثم الشقوق الثابتة أو القلابات متعددة الشقوق فقط عند الحاجة الفعلية لـ STOL.',
        'أجهزة الحافة الأمامية (Droop Nose, Fixed Slot, Krüger, LE Slat) ترفع α_stall وC_lmax بأقل عزم خطران ΔC_m، وتعمل عبر خفض ذروة الضغط السالب بالسطح العلوي (تفسير A.M.O. Smith وLiebeck).',
        'قلابات الحافة الخلفية (Plain, Split, Zap, Schrenk, Junkers, Single/Double-Slotted, Fowler, Gurney) تزيد الانحناء والوتر وتخفض α_ZL وتولد ΔC_m سالباً قوياً يفرض أحمالاً إضافية على التواء الجناح وموازنة الذيل.',
        'طريقة تقسيم الجناح (المعادلة 10-2) تدمج القطاعات ذات القلاب (مضروبة في cos Λ_hingeline) مع القطاعات الخالية (الجنيحات والأطراف) مضروبة في 0.9/S لتقدير C_Lmax بدقة ~97%.',
        'تصميم الطرف (Wingtip) يغير نسبة الاستطالة الفعّالة (ΔAR): الطرف المربع (+0.04) وهورنر يتفوقان على المستدير (−0.19) والكروي (−0.18)، بينما يمنح الطرف المائل للخلف (Raked) والجنيح الطرفي (Winglet) حتى +1.5 شريطة التحليق فوق نقطة التعادل C_L,BE.',
      ],
    },
  ],
};
