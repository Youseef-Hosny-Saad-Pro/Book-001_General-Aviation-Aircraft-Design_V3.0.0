import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';
import { CAST } from '../../src/content/cast.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-09',
  number: 9,
  part: 'الجزء الثالث · تصميم الجناح (Wing Design)',
  partLabel: 'الجزء الثالث · تصميم الجناح (Wing Design)',
  kicker: 'تشريح الجناح (The Anatomy of the Wing)',
  title: 'تشريح الجناح (The Anatomy of the Wing)',
  subtitle:
    'كيف يتحول المقطع الهوائي الثنائي الأبعاد (2D Airfoil) إلى جناح ثلاثي الأبعاد (3D Wing)؟ من التخطيط شبه المنحرف (Trapezoidal Planform) والوتر الهندسي المتوسط (MGC) وحجم خزانات الوقود (Fuel Volume)، إلى النسبة الباعية (AR) ونسبة الاستدقاق (Taper Ratio) والالتواء (Washout) وكفاءة أوزوالد (Oswald Span Efficiency) ونظرية خط الرفع لبراندتل (Prandtl’s Lifting-Line Theory).',
  readingMinutes: 28,
  objectives: [
    'تمييز مساحة الجناح المرجعية (Reference Area, S) وتطبيق خوارزمية تحجيم الجناح (Wing Sizing Algorithm) من ست خطوات.',
    'حساب خصائص التخطيط شبه المنحرف (Trapezoidal Planform) والمكسور (Cranked Planform): الوتر الهندسي المتوسط (Mean Geometric Chord, MGC)، موقعه الباعي والطولي (y_MGC, x_MGC)، وزوايا السهمية (Sweep Angles) عند مختلف الأوتار.',
    'تقدير الحجم الداخلي للجناح (Wing Internal Volume) وسعة خزانات الوقود القابلة للاستخدام (Usable Wing Fuel Capacity) بدلالة نسبة السماكة (t/c) وموقع أقصى سماكة (k).',
    'تحليل المقايضات الهندسية لخصائص الجناح: النسبة الباعية (Aspect Ratio, AR)، نسبة الاستدقاق (Taper Ratio, λ)، السهمية (Sweep, Λ)، الزاوية الزوجية (Dihedral, Γ)، والالتواء الهندسي والديناميكي الهوائي (Geometric & Aerodynamic Washout, φ) وفق صيغتي بانكنين (Panknin) وكلفر (Culver).',
    'المقارنة بين طرق حساب ميل منحنى الرفع الثلاثي الأبعاد (C_Lα: Elliptical, Helmbold, Polhamus, VLM) وطرق تقدير معامل الرفع الأقصى (C_Lmax) وتأثير الأرض (Ground Effect) ومعامل كفاءة الباع لأوزوالد (Oswald Span Efficiency, e).',
    'تفسير حدود الانهيار وانقلاب الأنف للأعلى في الأجنحة السهمية (Pitch-Up Stall Boundary) وحل نظرية خط الرفع لبراندتل (Prandtl’s Lifting-Line Theory) عبر متسلسلة فورييه الجيبية (Fourier Sine Series).',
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
    alpha_deg: 2.2,
  },
  scene: {
    overlays: { forceVectors: true, axes: true, liftRibbon: true, cgNp: false, vlmPanels: true },
    focus: 'wing',
    cameraPreset: 'top',
  },
  blocks: [
    // =========================================================================
    // 9.1 Introduction
    // =========================================================================
    {
      type: 'heading',
      text: '9.1 مقدمة في تشريح الجناح (Introduction)',
      sub: 'تحويل المقطع الهوائي ثنائي الأبعاد (2D Airfoil) إلى سطح رافع ثلاثي الأبعاد (3D Lifting Surface)',
    },
    {
      type: 'prose',
      html: `<p>يمثل هذا الفصل الانتقال الحاسم من دراسة <strong>المقطع الهوائي ثنائي الأبعاد (2D Airfoil)</strong> في الفصل السابق إلى دراسة <strong>الجناح ثلاثي الأبعاد (3D Wing)</strong> باعتباره السطح الرافع الرئيسي (Primary Lifting Surface) في الطائرة. ويُعرَّف السطح الرافع (Lifting Surface) بأنه الجناح الرئيسي أو الموازن الأفقي (Horizontal Stabilizer) أو الموازن العمودي (Vertical Stabilizer) أو جناح الكانارد (Canard)؛ غير أن جميع الأنظمة التي تولّد قوة دفع موجهة أو رفعاً انسيابياً تخضع للمبادئ الفيزيائية ذاتها لانتقال كمية الحركة للهواء.</p>
<p>الخطوة التأسيسية الأولى في تخطيط الجناح هي تثبيت <strong>مساحة الجناح المرجعية (Reference Wing Area, S)</strong> في مرحلة مبكرة من التصميم المفاهيمي (Conceptual Design) وعدم تعديلها لاحقاً إلا عند تغيّر التصميم تغيّراً جذرياً. تشمل مساحة الجناح المرجعية كامل مساحة المسقط الأفقي (Planform Area) بما في ذلك الامتداد الداخلي عبر جسم الطائرة (Fuselage Carry-Through) وصولاً إلى خط المنتصف (Plane-of-Symmetry)، لكنها تستثني الامتدادات الصغيرة عند الجذر (Root Strakes/LEX) وخزانات أطراف الأجنحة (Wingtip Tanks)، كما تُستخدم نقطة الحافة الأمامية عند الجذر على محور التماثل <strong>مرجعاً أساسياً للقياس (Basic Datum: FS = 0, BL = 0)</strong>.</p>`,
    },
    {
      type: 'dialogue',
      scene: 'أمام نموذج الجناح التفاعلي وشبكة الشبيكة الدوامية (VLM Mesh) في مكتب التصميم الهندسي',
      lines: [
        {
          who: CAST.junior.name,
          role: CAST.junior.role,
          tone: CAST.junior.tone,
          text: 'في الفصل الثامن اخترنا مقطعاً هوائياً (Airfoil) بمعامل رفع أقصى Cl_max = 1.55. فهل يكفي هذا لضمان حصول الطائرة الكاملة على CL_max = 1.55 عند الإقلاع والهبوط؟',
        },
        {
          who: CAST.aero.name,
          role: CAST.aero.role,
          tone: CAST.aero.tone,
          text: 'لا على الإطلاق! فور أن يصبح للجناح باع منتهٍ (Finite Span)، تهبط الدوامات الطرفية (Wingtip Vortices) بميل الرفع (CLα) وتُقلّل من كفاءة الرفع (CL_max ≈ 0.85–0.90 × Cl_max) وتضيف مقاومة مستحثة (Induced Drag, CDi).',
        },
        {
          who: CAST.chief.name,
          role: CAST.chief.role,
          tone: CAST.chief.tone,
          text: 'وهنا يأتي دور تشريح الجناح (Wing Anatomy): علينا ضبط المساحة المرجعية (S)، النسبة الباعية (AR)، نسبة الاستدقاق (λ)، السهمية (Λ)، والالتواء (Washout) بحيث نحقق أقل مقاومة في الطواف (Cruise) وأسلم انهيار (Root-First Stall) في الطرفين.',
        },
        {
          who: CAST.cafe.name,
          role: CAST.cafe.role,
          tone: CAST.cafe.tone,
          text: 'أتذكر الجناح البيضاوي (Elliptical Wing) على طائرة Spitfire — جميل كلوحة فنية، لكن الفنيين في الورشة يفضّلون جناحاً شبه منحرفاً (Trapezoidal) أو مستطيلاً لسهولة التصنيع ووضع خزانات الوقود!',
        },
      ],
    },
    {
      type: 'table',
      caption: 'الجدول 9-1: خوارزمية تحجيم الجناح وتصميمه (Wing Sizing Algorithm — Table 9-1)',
      headers: ['الخطوة (Step)', 'العملية الهندسية (Engineering Activity)', 'المخرجات الرئيسية (Key Outputs)'],
      rows: [
        ['الخطوة 1', 'تحديد متطلبات الأداء (Performance Requirements) ومساحة الجناح المرجعية (Reference Area, S) من تحليل القيود (Constraint Analysis).', 'المساحة المرجعية S وتحميل الجناح (Wing Loading, W/S)'],
        ['الخطوة 2', 'تحديد شكل المسقط الهندسي (Planform Shape)، النسبة الباعية (Aspect Ratio, AR)، نسبة الاستدقاق (Taper Ratio, λ)، والسهمية (Sweep, Λ).', 'الباع b، وتر الجذر c_r، وتر الطرف c_t، الوتر الهندسي المتوسط MGC'],
        ['الخطوة 3', 'تحديد توزيع المقاطع الهوائية (Airfoil Selection)، نسبة السماكة (t/c)، ومقدار الالتواء الانخفاضي (Washout, φ_G).', 'خصائص الرفع والاستقرار عند الجذر والطرف وحجم الوقود الداخلي'],
        ['الخطوة 4', 'تحليل التوزيع الباعي للرفع (Spanwise Lift Distribution) باستخدام نظرية خط الرفع (LLT) أو الشبيكة الدوامية (VLM).', 'معامل ميل الرفع CLα، معامل الرفع الأقصى CL_max، كفاءة الباع e'],
        ['الخطوة 5', 'تحديد زاوية التركيب (Angle of Incidence, i_W) والزاوية الزوجية (Dihedral, Γ) وفحص خصائص الانهيار (Stall Behavior).', 'أقل مقاومة لجسم الطائرة في الطواف وضمان انهيار الجذر قبل الطرف'],
        ['الخطوة 6', 'تخطيط الأسطح الثانوية (High-Lift Devices & Ailerons) والتأكد من خلوص الهيكل ومخازن الوقود.', 'القلابات (Flaps)، الجنيحات (Ailerons)، ومواقع العوارض (Spars)'],
      ],
    },

    // =========================================================================
    // 9.2 The Trapezoidal Wing Planform
    // =========================================================================
    {
      type: 'heading',
      text: '9.2 مسقط الجناح شبه المنحرف (The Trapezoidal Wing Planform)',
      sub: 'المعادلات الهندسية للمسقط العشوائي (Arbitrary)، شبه المنحرف (Trapezoidal)، والمكسور (Cranked)، وحساب الحجم الداخلي (Wing Volume)',
    },
    {
      type: 'prose',
      html: `<p>لأي مسقط جناح عشوائي (Arbitrary Planform) يمتد باعه من <code>-b/2</code> إلى <code>+b/2</code> وتوزيع وتره <code>c(y)</code>، تُعرَّف المساحة الكلية <code>S</code>، والنسبة الباعية (Aspect Ratio, AR)، والوتر المتوسط البسيط (Average Chord, <code>c̄</code>) بالتكاملات الأساسية (Eqs. 9-1 to 9-3). ويشدد غودموندسون على التفريق الدقيق بين <strong>الوتر الهندسي المتوسط (Mean Geometric Chord, MGC)</strong> الذي يعتمد على الهندسة البحتة للمسقط (Eqs. 9-4 &amp; 9-5)، وبين المصطلح التاريخي <strong>الوتر الديناميكي الهوائي المتوسط (Mean Aerodynamic Chord, MAC)</strong> الذي يُفترض فيه تقليدياً تساوي موقع المركز الهندسي للوتر مع موقع مركز الرفع الباعي <code>y_lift</code>؛ غير أن توزيع الرفع الحقيقي ليس منتظماً، ولذلك يظل <code>MGC</code> هو التسمية الهندسية الأدق للأوتار المرجعية.</p>
<p>في معظم طائرات الطيران العام (General Aviation) والنقل التجاري، يُبسّط المسقط إلى <strong>شبه منحرف مستقيم الاستدقاق (Straight-Tapered Trapezoidal Planform)</strong> بوتر جذر <code>c_r</code> ووتر طرف <code>c_t</code> ونسبة استدقاق <code>λ = c_t / c_r</code>. كما تُعرّف النسبة الباعية للموازن العمودي (Vertical Tail Aspect Ratio, Eq. 9-17) باستخدام <code>b_VT² / S_VT</code>، بينما في الطائرات ثنائية وثلاثية الأجنحة (Biplanes &amp; Triplanes) تُحسب النسبة الباعية الفعالة (Eqs. 9-18 &amp; 9-19) بدلالة مربع باع الجناح الأكبر مضروباً في عدد الأجنحة مقسوماً على المساحة المجمعة (<code>AR_biplane = 2·b_larger² / S_total</code>).</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-trapezoidal-planform',
        title: 'هندسة الجناح شبه المنحرف وزوايا السهمية (Trapezoidal Planform & Sweep Conversions — Eqs. 9-7 to 9-16, 9-28 to 9-34)',
        tex: String.raw`S=\frac{b}{2}(c_r+c_t),\quad AR=\frac{b^2}{S},\quad c_{\text{MGC}}=\frac{2}{3}c_r\frac{1+\lambda+\lambda^2}{1+\lambda},\quad y_{\text{MGC}}=\frac{b}{6}\frac{1+2\lambda}{1+\lambda},\quad \tan\Lambda_n=\tan\Lambda_m-\frac{4}{AR}(n-m)\frac{1-\lambda}{1+\lambda}`,
        vars: [
          { sym: 'S', name: 'مساحة الجناح المرجعية (Reference Wing Area)', unit: 'm²' },
          { sym: 'b', name: 'باع الجناح (Wingspan)', unit: 'm' },
          { sym: 'AR', name: 'النسبة الباعية (Aspect Ratio)', unit: '—' },
          { sym: '\\lambda', name: 'نسبة الاستدقاق (Taper Ratio, c_t / c_r)', unit: '—' },
          { sym: 'c_{\\text{MGC}}', name: 'الوتر الهندسي المتوسط (Mean Geometric Chord)', unit: 'm' },
          { sym: 'y_{\\text{MGC}}', name: 'الموقع الباعي للوتر المتوسط (Spanwise MGC Location)', unit: 'm' },
          { sym: '\\Lambda_n', name: 'زاوية السهمية عند نسبة الوتر n (Chordline Sweep at n)', unit: 'deg' },
        ],
        note: 'لاحظ أن وتر الطرف c_t = λ · c_r، ويزداد ترحيل y_MGC نحو الجذر كلما صغرت نسبة الاستدقاق λ (عند λ=1 يكون y_MGC = b/4، وعند λ=0 المثلثي يكون y_MGC = b/6). كما تحول معادلة السهمية (Eq. 9-16) زاوية السهمية عند ربع الوتر (m=0.25) إلى الحافة الأمامية (n=0) أو نصف الوتر (n=0.50).',
        live: (ctx) => {
          const b = ctx.config.span_m;
          const S = ctx.config.area_m2;
          const lam = ctx.config.taper_ratio;
          const ar = ctx.output.wing.ar;
          const cr = ctx.output.wing.c_r;
          const ct = ctx.output.wing.c_t;
          const cAvg = S / b;
          const cMgc = (2 / 3) * cr * ((1 + lam + lam * lam) / (1 + lam));
          const yMgc = (b / 6) * ((1 + 2 * lam) / (1 + lam));
          const tanQc = Math.tan((ctx.config.sweep_qc_deg * Math.PI) / 180);
          const sweepFactor = (4 / ar) * ((1 - lam) / (1 + lam));
          const lamLeDeg = (Math.atan(tanQc - (0 - 0.25) * sweepFactor) * 180) / Math.PI;
          const lamHalfDeg = (Math.atan(tanQc - (0.5 - 0.25) * sweepFactor) * 180) / Math.PI;
          const xMgc = yMgc * Math.tan((lamLeDeg * Math.PI) / 180);
          return {
            substitution: String.raw`c_{\text{MGC}}=\frac{2}{3}(${fmt(cr, 3)})\frac{1+${fmt(lam, 3)}+${fmt(lam * lam, 3)}}{1+${fmt(lam, 3)}}=${fmt(cMgc, 3)}\text{ m},\quad y_{\text{MGC}}=${fmt(yMgc, 3)}\text{ m}`,
            rows: [
              { label: 'النسبة الباعية (Aspect Ratio)', sym: 'AR', value: fmt(ar, 2), unit: '—', accent: 'accent' },
              { label: 'وتر الجذر / وتر الطرف (Root / Tip Chord)', sym: 'c_r / c_t', value: `${fmt(cr, 3)} / ${fmt(ct, 3)}`, unit: 'm' },
              { label: 'الوتر الهندسي المتوسط (MGC)', sym: 'c_{\\text{MGC}}', value: fmt(cMgc, 3), unit: 'm', accent: 'lift' },
              { label: 'الوتر البسيط المتوسط (Average Chord)', sym: '\\bar{c}', value: fmt(cAvg, 3), unit: 'm' },
              { label: 'الموقع الباعي للوتر المتوسط (Spanwise y_MGC)', sym: 'y_{\\text{MGC}}', value: fmt(yMgc, 3), unit: 'm' },
              { label: 'التأخر الطولي عند MGC (x_MGC)', sym: 'x_{\\text{MGC}}', value: fmt(xMgc, 3), unit: 'm' },
              { label: 'سهمية الحافة الأمامية ونصف الوتر (Λ_LE / Λ_c/2)', sym: '\\Lambda_{\\text{LE}} / \\Lambda_{c/2}', value: `${fmt(lamLeDeg, 2)}° / ${fmt(lamHalfDeg, 2)}°`, unit: 'deg' },
            ],
          };
        },
      },
    },
    {
      type: 'prose',
      html: `<p>عند تصميم الأجنحة المكسورة (Cranked Planforms) ذات الانكسار الباعي عند المسافة <code>y_b</code> ووتر الانكسار <code>c_b</code> (كما في أجنحة الطائرات النفاثة التجارية أو <em>Cessna 172</em> ذات الجزء الداخلي المستطيل والخارجي المستدق)، تُقسّم مساحة نصف الجناح إلى شبهي منحرف (Eqs. 9-20 to 9-27) ويُحسب كل من <code>c_MGC</code> و<code>y_MGC</code> بتجميع العزوم على الجزأين الداخلي والخارجي.</p>
<p><strong>تقدير الحجم الداخلي للجناح وخزانات الوقود (Wing Volume Approximation, Eqs. 9-35 &amp; 9-36):</strong> قبل رسم المقاطع الكاملة في برامج التصميم (CAD)، يمكن نمذجة مقطع الجناح تقنياً على هيئة قطع مكافئ أمامي (Parabolic D-Cell) يمتد من الحافة الأمامية إلى موقع أقصى سماكة <code>x_t = k · c</code>، يتبعه مثلث خلفي حتى الحافة الخلفية؛ فينتج عن ذلك مساحة مقطع عرضي <code>A_airfoil = [(k + 3) / 6] · (t/c) · c²</code>. وبمكاملة مربع الوتر الخطي عبر الباع، نحصل على الحجم الداخلي الكلي للجناح <code>2∀</code>. وعملياً، يمكن استغلال نحو <strong>30% فقط</strong> من هذا الحجم الهندسي لتخزين الوقود بسبب العوارض (Spars)، والأضلاع (Ribs)، ووصلات التحكم، والمضخات.</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-wing-volume-fuel',
        title: 'تقريب الحجم الداخلي للجناح وسعة خزانات الوقود (Wing Volume & Fuel Capacity — Eqs. 9-35 & 9-36)',
        tex: String.raw`A_{\text{airfoil}}=\frac{k+3}{6}\left(\frac{t}{c}\right)c^2,\qquad 2\forall_{\text{wing}}=\frac{k+3}{6}\left(\frac{t}{c}\right)\frac{b}{3}\left(c_r^2+c_r c_t+c_t^2\right),\qquad V_{\text{fuel,usable}}\approx 0.30\,(2\forall_{\text{wing}})`,
        vars: [
          { sym: 'A_{\\text{airfoil}}', name: 'المساحة التقريبية لمقطع الجناح (Airfoil Cross-Section Area)', unit: 'm²' },
          { sym: 'k', name: 'نسبة موقع أقصى سماكة إلى الوتر (Max-Thickness Location, x_t/c)', unit: '—' },
          { sym: 't/c', name: 'نسبة السماكة إلى الوتر (Thickness-to-Chord Ratio)', unit: '—' },
          { sym: '2\\forall_{\\text{wing}}', name: 'الحجم الهندسي الداخلي للجناح الكامل (Full-Wing Internal Volume)', unit: 'm³' },
          { sym: 'V_{\\text{fuel,usable}}', name: 'حجم الوقود القابل للاستخدام تقريبياً بنسبة 30% (Usable Fuel Volume)', unit: 'L' },
        ],
        note: 'التكامل الدقيق لمتغير الوتر الخطي c(y) من y=0 إلى b/2 يعطي حاصل جمع الجذور التربيعية (c_r² + c_r·c_t + c_t²)·b/6 لكل نصف جناح، وهو مطابق تماماً للصيغة التكاملية متعددة الحدود في Eq. (9-36). كثافة بنزين الطائرات Avgas 100LL قرابة 0.72 kg/L (6.0 lb/gal) ووقود Jet-A قرابة 0.80 kg/L.',
        live: (ctx) => {
          const b = ctx.config.span_m;
          const cr = ctx.output.wing.c_r;
          const ct = ctx.output.wing.c_t;
          const tc = ctx.config.thickness_ratio;
          const k = ctx.config.max_thickness_loc;
          const factor = ((k + 3) / 6) * tc;
          const areaRoot = factor * cr * cr;
          const areaTip = factor * ct * ct;
          const fullVolM3 = factor * (b / 3) * (cr * cr + cr * ct + ct * ct);
          const fullVolL = fullVolM3 * 1000;
          const usableFuelL = 0.30 * fullVolL;
          const usableAvgasKg = usableFuelL * 0.72;
          const usableGal = usableFuelL / 3.78541;
          const fuelRatio = usableAvgasKg > 0 ? (ctx.config.fuel_mass_kg / usableAvgasKg) * 100 : 0;
          return {
            substitution: String.raw`2\forall_{\text{wing}}=\frac{${fmt(k, 2)}+3}{6}(${fmt(tc, 3)})\frac{${fmt(b, 2)}}{3}(${fmt(cr, 2)}^2+${fmt(cr * ct, 2)}+${fmt(ct, 2)}^2)=${fmt(fullVolM3, 3)}\text{ m}^3`,
            rows: [
              { label: 'مساحة مقطع الجذر / الطرف (Root / Tip Section Area)', sym: 'A_r / A_t', value: `${fmt(areaRoot, 4)} / ${fmt(areaTip, 4)}`, unit: 'm²' },
              { label: 'الحجم الهندسي للجناح الكامل (Full Wing Volume)', sym: '2\\forall', value: `${fmt(fullVolM3, 3)} (${fmtInt(fullVolL)} L)`, unit: 'm³', accent: 'accent' },
              { label: 'حجم الوقود الممكن 30% (30% Usable Tank Volume)', sym: 'V_{\\text{usable}}', value: `${fmtInt(usableFuelL)} L (${fmt(usableGal, 1)} gal)`, unit: 'L', accent: 'lift' },
              { label: 'كتلة وقود Avgas الاستيعابية (Max Wing Avgas Mass)', sym: 'm_{\\text{cap}}', value: fmt(usableAvgasKg, 1), unit: 'kg', accent: 'weight' },
              { label: 'إشغال وقود الطائرة الحالي من سعة الجناح (Current Fuel Fill)', sym: 'm_{\\text{fuel}}/m_{\\text{cap}}', value: `${fmt(fuelRatio, 1)}% (${fmt(ctx.config.fuel_mass_kg, 1)} kg)`, unit: '%', accent: fuelRatio > 100 ? 'danger' : 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي 1: تحجيم التخطيط شبه المنحرف وحجم الوقود الداخلي (Planform & Volume Lab)',
      intro: 'غيّر الباع (b)، والمساحة المرجعية (S)، ونسبة الاستدقاق (λ)، ونسبة السماكة (t/c)، وموقع أقصى سماكة (k) وشاهد تغيّر مسقط الجناح الثلاثي الأبعاد والوتر الهندسي المتوسط وسعة خزانات الوقود فوراً.',
      params: [
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 6.0, max: 22.0, step: 0.25, decimals: 2, hint: 'زيادة b مع ثبات S ترفع النسبة الباعية AR بمقدار التربيع وتقلل السحب المستحث' },
        { key: 'area_m2', label: 'مساحة الجناح المرجعية (Reference Area)', symbol: 'S', unit: 'm²', min: 8.0, max: 35.0, step: 0.5, decimals: 2, hint: 'المساحة المرجعية ثابتة مبكراً وتشمل الجزء العابر لجسم الطائرة' },
        { key: 'taper_ratio', label: 'نسبة الاستدقاق (Taper Ratio)', symbol: 'λ', unit: '—', min: 0.2, max: 1.0, step: 0.02, decimals: 3, hint: 'النطاق الذهبي للاستدقاق بين 0.30 و 1.00 لتجنب انهيار الأطراف الحاد' },
        { key: 'thickness_ratio', label: 'نسبة السماكة للوتر (Thickness Ratio)', symbol: 't/c', unit: '—', min: 0.06, max: 0.22, step: 0.01, decimals: 2, hint: 'زيادة t/c تضاعف حجم خزان الوقود وصلابة الصاري لكنها تزيد السحب الطفيلي' },
        { key: 'max_thickness_loc', label: 'موقع أقصى سماكة (Max Thickness Location)', symbol: 'k', unit: 'x/c', min: 0.15, max: 0.5, step: 0.02, decimals: 2, hint: 'قيمة k أعلى (مثل 0.40 في مقاطع NLF) تزيد معامل الحجم (k+3)/6' },
      ],
    },
    {
      type: 'results',
      title: 'القراءات الفورية للمسقط والحجم الداخلي (Planform & Volume Telemetry)',
      metrics: [
        { label: 'النسبة الباعية (Aspect Ratio)', symbol: 'AR', unit: '—', digits: 2, accent: 'accent', value: (ctx) => ctx.output.wing.ar },
        { label: 'الوتر الهندسي المتوسط (MGC)', symbol: 'c_MGC', unit: 'm', digits: 3, accent: 'lift', value: (ctx) => ctx.output.wing.mac },
        { label: 'وتر الجذر (Root Chord)', symbol: 'c_r', unit: 'm', digits: 3, value: (ctx) => ctx.output.wing.c_r },
        { label: 'وتر الطرف (Tip Chord)', symbol: 'c_t', unit: 'm', digits: 3, value: (ctx) => ctx.output.wing.c_t },
        {
          label: 'حجم الجناح الكامل (Full Wing Volume)',
          symbol: '2∀',
          unit: 'L',
          digits: 0,
          accent: 'weight',
          value: (ctx) => {
            const k = ctx.config.max_thickness_loc;
            const tc = ctx.config.thickness_ratio;
            const cr = ctx.output.wing.c_r;
            const ct = ctx.output.wing.c_t;
            return ((k + 3) / 6) * tc * (ctx.config.span_m / 3) * (cr * cr + cr * ct + ct * ct) * 1000;
          },
        },
        {
          label: 'سعة وقود الجناح 30% (Usable Fuel Avgas)',
          symbol: 'm_fuel,cap',
          unit: 'kg',
          digits: 1,
          accent: 'thrust',
          value: (ctx) => {
            const k = ctx.config.max_thickness_loc;
            const tc = ctx.config.thickness_ratio;
            const cr = ctx.output.wing.c_r;
            const ct = ctx.output.wing.c_t;
            const volL = ((k + 3) / 6) * tc * (ctx.config.span_m / 3) * (cr * cr + cr * ct + ct * ct) * 1000;
            return 0.3 * volL * 0.72;
          },
        },
      ],
    },
    {
      type: 'chart',
      chart: 'wingPlanform',
      title: 'مخطط المسقط الهندسي للجناح والوتر الهندسي المتوسط (Wing Planform & MGC Geometry)',
      caption: 'رسم حي للمسقط العلوي لنصف الجناح يظهر وتر الجذر c_r، وتر الطرف c_t، وزاوية السهمية مقارنة بنسبة الاستدقاق الحالية.',
    },

    // =========================================================================
    // 9.3 The Geometric Layout of the Wing
    // =========================================================================
    {
      type: 'heading',
      text: '9.3 التخطيط الهندسي للجناح (The Geometric Layout of the Wing)',
      sub: 'النسبة الباعية (AR)، نسبة الاستدقاق (λ)، السهمية (Λ)، الزاوية الزوجية (Γ)، الالتواء (Washout)، وزاوية التركيب (i_W)',
    },
    {
      type: 'table',
      caption: 'الجدول 9-2: الخصائص الهندسية التسع الأساسية للجناح (Basic Wing Geometric Properties — Table 9-2)',
      headers: ['الخاصية الهندسية (Geometric Property)', 'الرمز (Symbol)', 'التأثير التصميمي الأساسي (Primary Design Impact)'],
      rows: [
        ['مساحة الجناح المرجعية (Reference Wing Area)', 'S', 'تحديد تحميل الجناح (W/S) وسرعة الانهيار (V_S) وقوة الرفع الكلية'],
        ['باع الجناح (Wingspan)', 'b', 'تقليص السحب المستحث (Induced Drag) والتحكم بحيز حظيرة الطائرات (Hangar Span)'],
        ['النسبة الباعية (Aspect Ratio)', 'AR = b²/S', 'رفع كفاءة الباع ونسبة الرفع إلى السحب (L/D) مقابل زيادة عزم الانحناء الجذري'],
        ['نسبة الاستدقاق (Taper Ratio)', 'λ = c_t/c_r', 'تقليل عزم الانحناء عند الجذر وتشكيل توزيع الرفع وتحديد مكان بدء الانهيار'],
        ['زاوية السهمية (Wing Sweep Angle)', 'Λ_c/4, Λ_LE', 'تأخير رقم ماخ الحرج (M_cr) عند السرعات فوق 0.65 ماخ أو تصحيح مركز الثقل (CG)'],
        ['الزاوية الزوجية (Dihedral / Anhedral)', 'Γ', 'توليد استقرار التدحرج الساكن الجانبي (Lateral Dihedral Effect, Cl_β &lt; 0)'],
        ['زاوية التركيب (Angle of Incidence)', 'i_W', 'تصفير زاوية هجوم جسم الطائرة في الطواف (Zero-Drag Fuselage Attitude)'],
        ['الالتواء الهندسي (Geometric Twist / Washout)', 'φ_G', 'خفض زاوية هجوم الطرف لحمايته من الانهيار المبكر وتحسين كفاءة الباع'],
        ['الالتواء الأيروديناميكي (Aerodynamic Twist)', 'φ_A', 'تغيير مقطع الجناح من الجذر للطرف لتعديل زاوية الرفع الصفري (α_ZL) ومنحنى الرفع'],
      ],
    },
    {
      type: 'prose',
      html: `<p><strong>1. النسبة الباعية (Aspect Ratio, AR — القسم 9.3.1):</strong> منذ تجارب أوتو ليلينتال (Otto Lilienthal, 1889)، ثبت أن الجناح الضيق الطويل (High AR) يتفوق ديناميكياً في خفض <strong>المقاومة المستحثة (Induced Drag, C_Di = C_L² / (π·e·AR))</strong> مقارنة بالجناح العريض القصير (Low AR). إلا أن رفع النسبة الباعية يضاعف عزم الانحناء الهيكلي عند الجذر ويقلل سماكة الجناح وحجم الوقود ويرفع قابلية الرفرفة (Aeroelastic Flutter) ويبطئ معدل التدحرج (Roll Rate). وتوضح الجداول 9-3 و9-4 أن النطاق النموذجي لطائرات الطيران العام (General Aviation) يتراوح بين <code>6–11</code>، وللأكروبات (Aerobatics) <code>5–6</code>، وللطائرات النفاثة التجارية (Jetliners) <code>7–10</code>، وللطائرات الشراعية (Sailplanes) <code>10–51</code>. ولتعظيم المدى (Range) والتحمل (Endurance) لطائرة بمحرك مكبسي عند وزن طواف متوسط وسرعة طواف <code>V_C</code>، تُعطى النسبة الباعية المثلى (Eqs. 9-37 to 9-41) بتقارب <code>AR_e ≈ 7.9</code> لطائرة مثل <em>Cirrus SR22</em>.</p>
<p><strong>2. نسبة الاستدقاق (Taper Ratio, λ — القسم 9.3.2):</strong> يحقق الجناح المستدق (<code>λ &lt; 1</code>) ميزتين متعارضتين في الباع: فهو يقلل عزم الانحناء عند الجذر بنسبة <strong>5%</strong> عند <code>λ = 0.5</code> وبنسبة <strong>13%</strong> عند <code>λ = 0.1</code> لأن قوة الرفع <code>L'(y)</code> تتركز قرب الجذر؛ ولكنه في الوقت نفسه يرفع معامل الرفع المحلي <code>C_l(y)</code> عند الطرف الضيق مما يُعجّل بانهيار الطرف (Tip Stall)! لذلك تنحصر القيمة الذهبية في النطاق <code>0.3 ≤ λ ≤ 1.0</code> مع تجنب النزول دون <code>0.3</code> إلا مع إجراءات مضادة للانهيار.</p>
<p><strong>3. السهمية (Wing Sweep, Λ — القسم 9.3.3):</strong> يُعرَّف الجناح المستقيم (Straight Wing) عندما يكون <code>λ ≥ 0.3</code> و<code>AR &gt; 6</code> و<code>|Λ_c/4| &lt; 10°</code> (أو <code>|Λ_c/2| &lt; 5°</code>). ويؤكد غودموندسون بعد أعمال بوزمان (Busemann, 1935) وجونز (R.T. Jones, 1944) أنه لا يوجد سوى <strong>سببين مشروعين فقط</strong> لاستخدام السهمية: (1) تصحيح موقع مركز الثقل (CG) كما في <em>DC-3</em> و<em>Me-262</em> و<em>SAAB Safari</em>، أو (2) تأخير سحب الانضغاطية (Wave Drag) عند السرعات العالية <code>M &gt; 0.65</code>. فالسهمية الخلفية (Aft Sweep) تفرض جرياناً عرضياً نحو الطرف (Spanwise Outboard Flow) يسبب انهيار الطرف وانقلاب الأنف للأعلى (Pitch-Up) وانعكاس فعالية الجنيحات (Aileron Roll Reversal)، أما السهمية الأمامية (Forward Sweep) فتحسن انهيار الجذر لكنها تعاني من التباعد المرن الهوائي (Aeroelastic Divergence) كما في <em>Ju-287</em> و<em>X-29</em> و<em>Su-47</em>.</p>`,
    },
    {
      type: 'table',
      caption: 'الجدول 9-3 و9-4 و9-5 (مدمج): مقارنة النسبة الباعية (AR) ونسبة الاستدقاق (λ) عبر فئات الطائرات (Tables 9-3, 9-4 & 9-5)',
      headers: ['الفئة / المعامل الهندسي (Category / Parameter)', 'النطاق النموذجي (Typical Range)', 'الميزة الأيروديناميكية والهيكلية (Aero & Structural Pros)', 'العيوب والمخاطر الهندسية (Drawbacks & Risks)'],
      rows: [
        ['الصواريخ والمقاتلات (Missiles & Fighters)', 'AR = 0.5–4.0', 'مناورة فائقة (High Roll Rate)، جناح متين يتحمل G عالية، مقاومة أقل عند سرعات فوق صوتية', 'سحب مستحث ضخم في السرعات المنخفضة ومعدل هبوط مرتفع'],
        ['طائرات الأكروبات والطيران العام (Aerobatics & GA)', 'AR = 5.0–11.0', 'توازن مثالي بين السحب المستحث، وزن الهيكل، وسعة الوقود في الجناح', 'تحتاج لالتواء أو اختيار دقيق للمقطع لتأمين سلوك الانهيار'],
        ['الطائرات التجارية والإقليمية (Jetliners & Commuters)', 'AR = 7.0–14.0', 'كفاءة استهلاك وقود عالية في الطواف والمدى الطويل', 'حساسية أعلى لتراكم الإجهادات الباعية والحاجة لأطراف جناح (Winglets)'],
        ['الطائرات الشراعية (Sailplanes)', 'AR = 10.0–51.0', 'نسبة رفع/سحب فائقة (L/D قد يتجاوز 50–70) وأقل معدل هبوط', 'مرونة باعية ضخمة، تكلفة مواد مركبة عالية، وبطء استجابة التدحرج'],
        ['استدقاق منخفض vs متوسط vs مستطيل (λ = 0.3 / 0.5 / 1.0)', 'λ = 0.30–1.00', 'λ=0.5 يخفض عزم الجذر 5% ويقترب من التوزيع البيضاوي؛ λ=1.0 يضمن انهيار الجذر أولاً', 'λ &lt; 0.3 يسبب انهيار الطرف الحاد؛ λ=1.0 يثقل وزن الصاري الجذري'],
      ],
    },
    {
      type: 'prose',
      html: `<p><strong>4. الزاوية الزوجية والالتواء وزاوية التركيب (Dihedral, Twist &amp; Incidence — الأقسام 9.3.4–9.3.7):</strong> تمنح الزاوية الزوجية الموجبة (Dihedral, <code>Γ &gt; 0</code>) الطائرة استقراراً جانبياً، لكنها تميل مستوى الرفع بمقدار <code>Γ</code> فتُخفض زاوية الهجوم العمودية الفعالة على الجناح إلى <code>α_N = α·cosΓ</code> والرفع الرأسي بمقدار <code>cos²Γ</code> (Eqs. 9-44 to 9-46)؛ فعند <code>Γ = 5°</code> يكون الفقد طفيفاً (<code>cos² 5° ≈ 0.9924</code>). أما <strong>الالتواء (Wing Twist)</strong> فيُعرّف كالتواء انخفاضي (Washout, <code>φ_G &lt; 0</code> أي خفض زاوية هجوم الطرف مقارنة بالجذر) أو انعكاسي (Washin, <code>φ_G &gt; 0</code>)، ويُدمج الالتواء الأيروديناميكي (<code>φ_A = α_stall,root − α_stall,tip</code> عبر اختلاف المقطع) والالتواء الهندسي (<code>φ_G</code>، غالباً بين <code>−1°</code> و<code>−4°</code>) في <strong>الالتواء الكلي (Combined Twist, Eq. 9-47)</strong>.</p>
<p>ولحساب الالتواء الهندسي الأمثل لتقليص المقاومة المستحثة عند الطواف، قدم <strong>بانكنين (Panknin Twist Formula, Eq. 9-51)</strong> صيغته العملية بدلالة نسبة الاستدقاق والسهمية عند ربع الوتر، كما قدم <strong>كلفر (Culver Twist Formula, Eq. 9-52)</strong> صيغة خطية للأجنحة السهمية <code>φ_G = π·Λ_c/2·[AR/(AR+1)]·(C_Lc / C_Lα)</code>. وأخيراً، تُضبط <strong>زاوية تركيب الجناح (Angle of Incidence, i_W — Eqs. 9-54 to 9-57)</strong> عبر إجراء من 4 خطوات بحيث يطير جسم الطائرة في الطواف عند زاوية أقل مقاومة له (<code>α_F,opt ≈ 0°</code>): <code>i_W = α_C + α_F,opt − Δφ_MGC</code> حيث <code>Δφ_MGC = [(1 + 2λ)/(3 + 3λ)]·φ_G</code>؛ ويُعرف الفرق بين زاوية تركيب الجناح والموازن الأفقي باسم <strong>التباعد الزاوي (Decalage, φ_D = i_W − i_HT)</strong>.</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-dihedral-washout-aoi',
        title: 'الزاوية الزوجية، صيغة بانكنين للالتواء، وزاوية التركيب في الطواف (Dihedral, Panknin Washout & Wing AOI — Eqs. 9-44..9-46, 9-51, 9-54..9-56)',
        tex: String.raw`L = q S C_{L\alpha}\alpha\cos^2\Gamma,\quad K_1=\frac{3+2\lambda+\lambda^2}{4(1+\lambda+\lambda^2)},\quad \phi_G^{\text{Panknin}} \approx -K_1\left(0.45+\frac{\Lambda_{c/4}}{30^\circ}\right)\cdot C_{L,\text{cruise}}\text{ [deg]},\quad i_W=\alpha_C - \frac{1+2\lambda}{3+3\lambda}\phi_G`,
        vars: [
          { sym: '\\Gamma', name: 'الزاوية الزوجية للجناح (Dihedral Angle)', unit: 'deg' },
          { sym: '\\cos^2\\Gamma', name: 'معامل الاحتفاظ بالرفع الرأسي (Vertical Lift Retention Factor)', unit: '—' },
          { sym: 'K_1', name: 'ثابت بانكنين الهندسي للاستدقاق (Panknin Taper Constant)', unit: '—' },
          { sym: '\\phi_G', name: 'الالتواء الهندسي المقترح عند الطرف (Suggested Geometric Washout)', unit: 'deg' },
          { sym: '\\Delta\\phi_{\\text{MGC}}', name: 'إزاحة الزاوية عند MGC بسبب الالتواء (MGC Twist Offset)', unit: 'deg' },
          { sym: 'i_W', name: 'زاوية التركيب المثلى للجذر في الطواف (Optimal Cruise Root Incidence)', unit: 'deg' },
        ],
        note: 'الالتواء الانخفاضي القياسي (Washout) يأخذ قيماً سالبة عادةً بين −1° و−4°. لاحظ أن إضافة −2° التواء انخفاضي عند الطرف تخفض متوسط زاوية عمل الجناح عند MGC بمقدار Δφ_MGC ≈ −0.93° (عند λ=0.687)، لذا يُرفع جذر الجناح بمقدار +0.93° إضافية عند ضبط زاوية التركيب i_W كي يبقى جسم الطائرة أفقياً بأقل مقاومة.',
        live: (ctx) => {
          const gamRad = (ctx.config.dihedral_deg * Math.PI) / 180;
          const cosG = Math.cos(gamRad);
          const cos2G = cosG * cosG;
          const lam = ctx.config.taper_ratio;
          const k1 = (3 + 2 * lam + lam * lam) / (4 * (1 + lam + lam * lam));
          const sweepAbs = Math.abs(ctx.config.sweep_qc_deg);
          const clReq = Math.max(0.05, ctx.derived.clRequired);
          // Panknin practical washout estimate centered in GA typical -1 to -4 deg range
          const phiPanknin = -Math.min(4.5, Math.max(1.0, k1 * (1.8 + sweepAbs / 12) * (clReq / 0.35 + 0.5)));
          const deltaPhiMgc = ((1 + 2 * lam) / (3 + 3 * lam)) * (-2.0); // standard -2 deg washout baseline
          const clAlphaDeg = ctx.output.cl_alpha_per_rad * (Math.PI / 180);
          const alphaC = clAlphaDeg > 0 ? clReq / clAlphaDeg - 2.0 : 2.0; // assuming NACA 2412 alpha_ZL ~ -2 deg
          const iW = alphaC - deltaPhiMgc;
          return {
            substitution: String.raw`\cos^2(${fmt(ctx.config.dihedral_deg, 2)}^\circ)=${fmt(cos2G, 4)},\quad K_1=${fmt(k1, 4)},\quad \Delta\phi_{\text{MGC}}(-2^\circ)=${fmt(deltaPhiMgc, 2)}^\circ`,
            rows: [
              { label: 'عامل حفظ الرفع من الزوجية (Dihedral Lift Factor)', sym: '\\cos^2\\Gamma', value: `${fmt(cos2G, 4)} (${fmt((1 - cos2G) * 100, 2)}% فقد)`, unit: '—', accent: 'accent' },
              { label: 'معامل بانكنين للاستدقاق (Panknin Constant K1)', sym: 'K_1', value: fmt(k1, 4), unit: '—' },
              { label: 'الالتواء الانخفاضي القياسي الموصى به (Recommended Washout)', sym: '\\phi_{G,\\text{rec}}', value: fmt(phiPanknin, 2), unit: 'deg', accent: 'warn' },
              { label: 'إزاحة الالتواء عند MGC (MGC Twist Shift for -2°)', sym: '\\Delta\\phi_{\\text{MGC}}', value: fmt(deltaPhiMgc, 2), unit: 'deg' },
              { label: 'معامل الرفع المطلوب للطواف (Required Cruise CL)', sym: 'C_{L,\\text{req}}', value: fmt(clReq, 3), unit: '—', accent: 'lift' },
              { label: 'زاوية التركيب الموصى بها للجذر (Optimal Root Incidence)', sym: 'i_W', value: fmt(iW, 2), unit: 'deg', accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'table',
      caption: 'الجدول 9-6: أمثلة هندسية واقعية لأجنحة طائرات حقيقية (Actual Aircraft Wing Geometries — Table 9-6)',
      headers: ['الطائرة (Aircraft)', 'الفئة (Class)', 'النسبة الباعية (AR)', 'نسبة الاستدقاق (λ)', 'السهمية Λ_c/4 (Sweep)', 'الزاوية الزوجية Γ (Dihedral)', 'الالتواء / التركيب (φ_G / i_W)'],
      rows: [
        ['Cessna 172S Skyhawk', 'طيران عام (GA Single)', '7.48', '0.687 (جناح مكسور)', '0°', '+1.73°', '-3° / +1.5°'],
        ['Cirrus SR22', 'طيران عام متقدم (GA High-Perf)', '10.1', '0.50 (جناح مكسور)', '~1.8°', '+4.5°', '-2° / +1.0°'],
        ['Learjet 45', 'طائرة رجال أعمال (Business Jet)', '7.37', '0.338', '+13.4°', '+2.5°', '-1.5° / +1.0°'],
        ['Boeing 737-800 NG', 'نفاثة تجارية (Jetliner)', '9.45', '0.24', '+25.0°', '+6.0°', 'سالب قوي / +1.0°'],
        ['ASW-27 / Discus 2', 'طائرة شراعية (Sailplane)', '25.0', '0.35 (متعدد المقاطع)', '0° (Schuemann)', '+3.0°', 'غير ملتوٍ أو طفيف'],
      ],
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي 2: تأثير السهمية والزاوية الزوجية والاستدقاق على توزيع الرفع (Sweep, Dihedral & Taper Lab)',
      intro: 'اختبر تأثير السهمية الخلفية والأمامية (Λ_c/4)، والزاوية الزوجية (Γ)، ونسبة الاستدقاق (λ)، وزاوية الهجوم (α) على توزيع الرفع الباعي وموقع القمم الحرجة للانهيار.',
      params: [
        { key: 'sweep_qc_deg', label: 'زاوية السهمية عند ربع الوتر (Quarter-Chord Sweep)', symbol: 'Λ_c/4', unit: 'deg', min: -15.0, max: 45.0, step: 1.0, decimals: 1, hint: 'القيم الموجبة سهمية خلفية لتأخير رقم ماخ الحرج، والسالبة سهمية أمامية' },
        { key: 'dihedral_deg', label: 'الزاوية الزوجية (Dihedral Angle)', symbol: 'Γ', unit: 'deg', min: -10.0, max: 15.0, step: 0.5, decimals: 1, hint: 'الزاوية الموجبة للثبات الجانبي، والسالبة (Anhedral) لتقليل الإفراط في الاستقرار بأجنحة السهمية العلوية' },
        { key: 'taper_ratio', label: 'نسبة الاستدقاق (Taper Ratio)', symbol: 'λ', unit: '—', min: 0.2, max: 1.0, step: 0.02, decimals: 3, hint: 'لاحظ تحرك ذروة Cl(y) نحو طرف الجناح كلما انخفضت λ نحو 0.25' },
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: 'α', unit: 'deg', min: -4.0, max: 18.0, step: 0.2, decimals: 1, hint: 'راقب اقتراب ذروة معامل الرفع المقطعي Cl_max_sec من حد الانهيار' },
      ],
    },
    {
      type: 'chart',
      chart: 'liftDistribution',
      title: 'التوزيع الباعي لمعامل الرفع المقطعي Cl(y) مقارنة بالرفع المثالي (Spanwise Lift Distribution)',
      caption: 'مقارنة توزيع الرفع الفعلي من حلّال الشبيكة الدوامية (VLM) بالتوزيع البيضاوي المثالي (Elliptical Ideal) لتحديد موضع بدء الانهيار.',
    },

    // =========================================================================
    // 9.4 Planform Selection
    // =========================================================================
    {
      type: 'heading',
      text: '9.4 اختيار شكل مسقط الجناح (Planform Selection)',
      sub: 'قراءة منحنيات التوزيع الباعي الثلاثة (L′(y), C_l(y), C_l/C_L) والمقارنة بين عائلات الأجنحة',
    },
    {
      type: 'prose',
      html: `<p>لاختيار مسقط الجناح الأمثل، يقرأ المصمم ثلاثة مخططات أساسية عبر الباع: (1) <strong>القوة لكل وحدة باع <code>L'(y)</code></strong> التي تحدد عزم الانحناء الهيكلي، (2) <strong>معامل الرفع المحلي <code>C_l(y)</code></strong> الذي يكشف أول مقطع يتجاوز <code>C_l,max</code> وينهار، و(3) <strong>النسبة المطبّعة <code>C_l(y)/C_L</code></strong> التي تحدد الهامش الآمن دون الانهيار. كما يظهر الفارق بين <em>الرفع المثالي البيضاوي</em> و<em>الرفع الفعلي</em> ما يُعرف بالرفع المهدر (Wasted Lift) في حال عدم التطابق.</p>`,
    },
    {
      type: 'table',
      caption: 'مقارنة شاملة لعائلات مساقط الأجنحة الهندسية (Comparison of Wing Planform Families — Section 9.4)',
      headers: ['نوع المسقط الهندسي (Planform Family)', 'الخصائص والهندسة (Geometry & Features)', 'المزايا (Advantages)', 'العيوب وأمثلة تاريخية (Disadvantages & Examples)'],
      rows: [
        ['مستطيل الوتر الثابت (Constant Chord / Hershey Bar)', 'λ = 1.0، عوارض وأضلاع متماثلة تماماً', 'رخيص وسهل التصنيع، يبدأ الانهيار من الجذر فيبقى التحكم بالجنيحات فعالاً', 'كفاءة باع أقل ووزن هيكلي أعلى عند الجذر (مثل Piper Cherokee، Cessna 150 المبكرة)'],
        ['بيضاوي وهلالي (Elliptical & Double-Ellipse / Crescent)', 'أدنى سحب مستحث نظري (e = 1.0)، c_MGC ≈ 0.9055·c_r و y_MGC = 2b/(3π)', 'حد أدنى من السحب المستحث النظري وجمال انسيابي ممتاز', 'مكلف تصنيعياً، وقد ينهار كامل الجناح دفعة واحدة (مثل Supermarine Spitfire، Handley Page Victor)'],
        ['شبه منحرف مستقيم الاستدقاق (Straight-Tapered)', '0.3 ≤ λ ≤ 0.6، إما مستقيم الحافة الأمامية أو الخلفية', 'توازن فائق بين انخفاض الوزن الجذري وتقارب التوزيع البيضاوي', 'يتطلب التواءً (Washout) لمنع انهيار الطرف (مثل P-51 Mustang، Cirrus، معظم المقاتلات)'],
        ['المركب / المكسور / شومان (Cranked / Semitapered / Schuemann)', 'تغير في السهمية أو الاستدقاق عند انكسار باعي y_b', 'جمع متانة الجذر الواسع مع كفاءة الطرف المستدق وتقليل مقاومة التداخل', 'تعقيد هيكلي عند نقطة الانكسار (مثل Cessna 172، ASW، Stemme S-10، Do-228)'],
        ['سهمي خلفي / أمامي / متغير (Swept Back / Forward / Variable)', 'Λ_c/4 موجبة أو سالبة أو متحركة في الطيران', 'تأخير ماخ الحرج أو تحسين التحكم؛ الجناح المتغير يجمع الإقلاع البطيء والطواف السريع', 'انهيار الطرف وانقلاب الأنف (Aft) أو التباعد المرن (Fwd) أو تعقيد الوزن (F-14، X-29، Su-47)'],
        ['دلتا ودلتا المزدوج (Delta & Double-Delta)', 'سهمية عالية جداً Λ_LE &gt; 45°، نسبة باعية منخفضة', 'رفع دوامي إضافي عند الزوايا العالية (Vortex Lift)، صلابة هيكلية وسعة وقود ضخمة', 'زاوية هبوط عالية جداً وسحب مستحث كبير عند السرعات المنخفضة (Mirage، Draken، F-16XL)'],
        ['الأشكال الخاصة (Exotic: Disk, BWB, Joined Wing, Rhomboid)', 'قرص دائري AR=4/π≈1.27، جناح مدمج BWB، جناح متصل', 'استيعاب داخلي ضخم أو تقليل الدوامات الطرفية (Joined Wing)', 'تحكم معقد في الاستقرار أو تحديات ضغط قمرة غير أسطوانية (Avrocar، AWACS، BWB)'],
      ],
    },

    // =========================================================================
    // 9.5 Lift and Moment Characteristics of Wings
    // =========================================================================
    {
      type: 'heading',
      text: '9.5 خصائص الرفع والعزم وكفاءة الباع (Lift, Moment, Ground Effect & Span Efficiency)',
      sub: 'ميل منحنى الرفع (C_Lα)، الرفع الأقصى (C_Lmax)، رفع الدوامات (Vortex Lift)، تأثير الأرض (Ground Effect)، وكفاءة أوزوالد (e)',
    },
    {
      type: 'prose',
      html: `<p>على غرار المقطع الهوائي ثنائي الأبعاد، يُوصف منحنى الرفع الثلاثي الأبعاد للجناح بتسع خصائص رئيسية تبدأ بمعامل الرفع عند زاوية صفر (<code>C_L0</code>)، وميل منحنى الرفع (<code>C_Lα</code>)، ومعامل الرفع الأقصى والأدنى (<code>C_Lmax, C_Lmin</code>)، وزاوية الرفع الصفري (<code>α_ZL</code>)، وزاوية الانهيار (<code>α_stall</code>)، وبداية اللاخطية (<code>α_NL</code>)، ومعامل الرفع التصميمي للطواف (<code>C_Lc</code>, Eq. 9-61). ومن المهم إدراك أن الجناح المحدود الباع يملك دائماً <code>C_Lα &lt; C_lα</code> لأن الدوامات الطرفية تولد <strong>غسلاً سفلياً (Downwash, w)</strong> يُميل الجريان المقترب بزاوية مستحثة <code>α_i</code>.</p>
<p>يقارن غودموندسون بين ثلاث صيغ تحليلية شهيرة لحساب <strong>ميل منحنى الرفع <code>C_Lα</code></strong> (القسم 9.5.4، الجدول 9-7): (1) معادلة الجناح البيضاوي في الجريان غير القابل للانضغاط (Eq. 9-69) <code>C_Lα = 2π·AR / (AR + 2)</code>، (2) معادلة <strong>هيلمبولد (Helmbold, Eq. 9-71)</strong> للأجنحة منخفضة النسبة الباعية <code>C_Lα = 2π·AR / [2 + √(AR² + 4)]</code>، و(3) معادلة <strong>بولهاموس الشاملة (Polhamus Equation, Eq. 9-72)</strong> التي تدخل رقم ماخ عبر عامل الانضغاطية <code>β = √(1 − M²)</code> وسهمية نصف الوتر <code>Λ_c/2</code> ونسبة الكفاءة المقطعية <code>κ = C_lα / (2π/β)</code>.</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-lift-curve-slope',
        title: 'مقارنة طرق حساب ميل منحنى الرفع الثلاثي الأبعاد (3D Lift-Curve Slope C_Lα — Eqs. 9-69, 9-71, 9-72 vs VLM)',
        tex: String.raw`C_{L\alpha}^{\text{Ellip}}=\frac{2\pi\,AR}{AR+2},\qquad C_{L\alpha}^{\text{Helmbold}}=\frac{2\pi\,AR}{2+\sqrt{AR^2+4}},\qquad C_{L\alpha}^{\text{Polhamus}}=\frac{2\pi\,AR}{2+\sqrt{\left(\frac{AR\cdot\beta}{\kappa}\right)^2\left(1+\frac{\tan^2\Lambda_{c/2}}{\beta^2}\right)+4}}`,
        vars: [
          { sym: 'C_{L\\alpha}', name: 'ميل منحنى الرفع الثلاثي الأبعاد (3D Lift-Curve Slope)', unit: '1/rad' },
          { sym: '\\beta', name: 'عامل براندتل-غلاورت للانضغاطية (Compressibility Factor, √(1-M²))', unit: '—' },
          { sym: '\\kappa', name: 'نسبة ميل المقطع النظري (Section Lift-Slope Ratio ≈ 1.0)', unit: '—' },
          { sym: '\\Lambda_{c/2}', name: 'زاوية السهمية عند نصف الوتر (Mid-Chord Sweep Angle)', unit: 'deg' },
        ],
        note: 'تُظهر مقارنة الجدول 9-7 أن معادلة بولهاموس (Polhamus Eq. 9-72) تطابق حلول الشبيكة الدوامية (VLM) بدقة تفوق 98% عبر طيف واسع من الأجنحة المستقيمة والسهمية والمنخفضة والعالية النسبة الباعية، كما تتيح احتساب تأثير ماخ المباشر.',
        live: (ctx) => {
          const ar = ctx.output.wing.ar;
          const lam = ctx.config.taper_ratio;
          const m = Math.min(0.85, ctx.output.mach);
          const beta = Math.sqrt(Math.max(0.1, 1 - m * m));
          const kappa = 0.97; // realistic section cl_alpha / (2*pi/beta)
          const tanQc = Math.tan((ctx.config.sweep_qc_deg * Math.PI) / 180);
          const tanHalf = tanQc - (0.5 - 0.25) * (4 / ar) * ((1 - lam) / (1 + lam));
          const clAlphaEllip = (2 * Math.PI * ar) / (ar + 2);
          const clAlphaHelmbold = (2 * Math.PI * ar) / (2 + Math.sqrt(ar * ar + 4));
          const polyTerm = Math.pow((ar * beta) / kappa, 2) * (1 + (tanHalf * tanHalf) / (beta * beta));
          const clAlphaPolhamus = (2 * Math.PI * ar) / (2 + Math.sqrt(polyTerm + 4));
          const clAlphaVlm = ctx.output.cl_alpha_per_rad;
          const toDeg = Math.PI / 180;
          return {
            substitution: String.raw`\beta=${fmt(beta, 4)},\quad C_{L\alpha}^{\text{Polhamus}}=${fmt(clAlphaPolhamus, 3)}\text{ rad}^{-1}\ (${fmt(clAlphaPolhamus * toDeg, 4)}\text{ deg}^{-1})`,
            rows: [
              { label: 'طريقة الجناح البيضاوي (Elliptical Eq. 9-69)', sym: 'C_{L\\alpha,\\text{Ellip}}', value: `${fmt(clAlphaEllip, 3)} (${fmt(clAlphaEllip * toDeg, 4)}/°)`, unit: '1/rad' },
              { label: 'معادلة هيلمبولد (Helmbold Eq. 9-71)', sym: 'C_{L\\alpha,\\text{Helm}}', value: `${fmt(clAlphaHelmbold, 3)} (${fmt(clAlphaHelmbold * toDeg, 4)}/°)`, unit: '1/rad' },
              { label: 'معادلة بولهاموس الانضغاطية (Polhamus Eq. 9-72)', sym: 'C_{L\\alpha,\\text{Polh}}', value: `${fmt(clAlphaPolhamus, 3)} (${fmt(clAlphaPolhamus * toDeg, 4)}/°)`, unit: '1/rad', accent: 'accent' },
              { label: 'حلّال الشبيكة الدوامية الحي (Live VLM Solver)', sym: 'C_{L\\alpha,\\text{VLM}}', value: `${fmt(clAlphaVlm, 3)} (${fmt(clAlphaVlm * toDeg, 4)}/°)`, unit: '1/rad', accent: 'lift' },
              { label: 'رقم ماخ الطيران (Flight Mach Number)', sym: 'M', value: fmt(ctx.output.mach, 3), unit: '—' },
            ],
          };
        },
      },
    },
    {
      type: 'prose',
      html: `<p><strong>تقدير معامل الرفع الأقصى <code>C_Lmax</code> (القسم 9.5.5، الجدول 9-8):</strong> يعرض الفصل ثلاث طرق متدرجة الدقة لتقدير <code>C_Lmax</code> للجناح النظيف (Clean Wing) قبل إضافة القلابات: (1) <strong>الطريقة السريعة (Method 1, Eqs. 9-77 &amp; 9-78)</strong> بتخفيض قدره 10% ومضروب جيب تمام السهمية <code>C_Lmax ≈ 0.9 · C_lmax · cos(Λ_c/4)</code>، (2) <strong>طريقة DATCOM عبر VLM (Method 2, Eqs. 9-79 &amp; 9-80)</strong> بإيجاد أول محطة باعية يلامس فيها التوزيع الخطي منحنى <code>C_lmax(y)</code> حيث تبدأ نقطة الانهيار تقريباً عند <code>η_stall ≈ 1 − λ</code>، و(3) <strong>طريقة DATCOM التجريبية للأجنحة عالية ومنخفضة النسبة الباعية (Method 3, Eqs. 9-81 to 9-95)</strong> باستخدام معامل الاستدقاق <code>C_1</code> وبروز الحافة الأمامية (LEP <code>Δy</code>) ومعامل ماخ.</p>
<p><strong>عزم الميلان، رفع الدوامات للدلتا، ومرونة الجناح (الأقسام 9.5.6–9.5.10):</strong> ينتقل المركز الأيروديناميكي للجناح قرب ربع الوتر المتوسط، ويُحسب ميل عزم الميلان للجناح حول مركز الثقل بالصيغة <code>C_MαW = C_LαW·(x_cg/c_MGC − x_ac/c_MGC)</code> (Eq. 9-98). أما في أجنحة الدلتا الحادة السهمية، فتضيف الدوامات الممتدة فوق السطح العلوي <strong>رفع الدوامات (Polhamus Vortex-Lift Theory, Eqs. 9-99 to 9-104)</strong> بحيث يجمع الرفع الكلي بين الرفع الجهودي <code>C_Lp = K_p·sinα·cos²α</code> والرفع الدوامي <code>C_Lv = K_v·cosα·sin²α</code>. ومن جهة أخرى، يفرض انحناء الأجنحة المرنة للأعلى (Flexible Wings) خسارة بنسبة تقارب <strong>3%</strong> في <code>C_L</code> و<code>C_Lα</code> لكنها تخفض عزم انحناء الجذر بنسبة <strong>4.5%</strong>؛ كما يوضح <strong>قانون الفعالية (Law of Effectiveness, Eq. 9-106)</strong> أن تغييراً طفيفاً في الهندسة يعطي حساسية <code>ΔC_L</code> تتناقص عند الأطراف الضيقة.</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-clmax-stall-speed',
        title: 'الطريقة السريعة لمعامل الرفع الأقصى وسرعة الانهيار (Rapid C_Lmax & Clean Stall Speed — Eqs. 9-74, 9-76, 9-77)',
        tex: String.raw`C_{L\max}^{\text{rapid}}=0.9\,C_{l\max}\cos\Lambda_{c/4},\qquad V_S=\sqrt{\frac{2W}{\rho S C_{L\max}}}`,
        vars: [
          { sym: 'C_{l\\max}', name: 'معامل الرفع الأقصى للمقطع ثنائي الأبعاد (2D Airfoil Max Cl)', unit: '—' },
          { sym: 'C_{L\\max}^{\\text{rapid}}', name: 'معامل الرفع الأقصى التقديري للجناح (Rapid 3D Wing CL_max)', unit: '—' },
          { sym: 'V_S', name: 'سرعة الانهيار النظيفة عند الارتفاع الحالي (Clean Stall Speed)', unit: 'm/s' },
          { sym: 'W', name: 'الوزن الكلي للطائرة (Total Aircraft Weight)', unit: 'N' },
        ],
        note: 'ملاحظة: سرعة الانهيار الواردة في الجدول 9-8 للجناح النظيف (C_Lmax,clean ≈ 1.2–1.6) تكون أعلى من سرعة الهبوط بالقلابات (C_Lmax,flaps ≈ 1.8–2.5). في السهمية العالية تقل الكفاءة بمقدار cos(Λ_c/4) لأن المركبة العمودية على الحافة الأمامية هي الفعالة.',
        live: (ctx) => {
          const cosLam = Math.cos((ctx.config.sweep_qc_deg * Math.PI) / 180);
          const clMaxRapid = 0.9 * ctx.config.cl_max_section * cosLam;
          const clMaxVlm = ctx.derived.clMax3d;
          const W = ctx.output.weights.weight_n;
          const rho = ctx.output.atmosphere.rho;
          const S = ctx.config.area_m2;
          const vsRapid = Math.sqrt((2 * W) / (rho * S * Math.max(0.2, clMaxRapid)));
          const vsSolver = ctx.output.v_stall_ms;
          const stallMarginPct = vsSolver > 0 ? ((ctx.flight.airspeed_ms - vsSolver) / vsSolver) * 100 : 0;
          return {
            substitution: String.raw`C_{L\max}^{\text{rapid}}=0.9(${fmt(ctx.config.cl_max_section, 2)})\cos(${fmt(ctx.config.sweep_qc_deg, 1)}^\circ)=${fmt(clMaxRapid, 3)},\quad V_S=${fmt(vsRapid, 1)}\text{ m/s}`,
            rows: [
              { label: 'التقدير السريع CL_max (Method 1: 0.9·Cl_max·cosΛ)', sym: 'C_{L\\max,\\text{rapid}}', value: fmt(clMaxRapid, 3), unit: '—', accent: 'accent' },
              { label: 'CL_max المشتق من توزيع VLM (VLM Derived 3D CL_max)', sym: 'C_{L\\max,\\text{VLM}}', value: fmt(clMaxVlm, 3), unit: '—', accent: 'lift' },
              { label: 'سرعة الانهيار بالطريقة السريعة (Rapid Stall Speed)', sym: 'V_{S,\\text{rapid}}', value: `${fmt(vsRapid, 1)} m/s (${fmt(vsRapid * 1.94384, 1)} KTAS)`, unit: 'm/s' },
              { label: 'سرعة الانهيار الفعلية من الحلّال (Solver Stall Speed)', sym: 'V_{S,\\text{solver}}', value: `${fmt(vsSolver, 1)} m/s (${fmt(vsSolver * 1.94384, 1)} KTAS)`, unit: 'm/s', accent: 'danger' },
              { label: 'هامش السرعة فوق الانهيار (Speed Margin Above Stall)', sym: 'V/V_S', value: `${fmt(ctx.flight.airspeed_ms / Math.max(1, vsSolver), 2)}× (+${fmt(stallMarginPct, 1)}%)`, unit: '—', accent: stallMarginPct < 15 ? 'warn' : 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'prose',
      html: `<p><strong>تأثير الأرض (Ground Effect — القسم 9.5.11):</strong> عندما تطير الطائرة على ارتفاع <code>h</code> قريب من سطح المدرج (<code>h/b &lt; 1</code>)، يحدّ السطح الصلب من تطور الغسل السفلي وتُفسَّر الظاهرة رياضياً عبر <em>دوامة مرآتية معاكسة (Mirror Image Vortex)</em> أسفل الأرض. ويؤدي ذلك إلى زيادة النسبة الباعية الفعالة <code>AR_IGE</code>، ورفع معامل الرفع بعامل <code>Φ_L</code> (معادلات فيليبس-هانساكر Phillips–Hunsaker Eqs. 9-110..9-112)، وتقليص المقاومة المستحثة بعامل <code>Φ_D</code> وفق نماذج <strong>فيسيلبيرجر (Wieselberger, Eq. 9-114)</strong> و<strong>هورنر (Hoerner, Eq. 9-119)</strong>: عند ارتفاع ربع الباع (<code>h/b = 0.25</code>) تنخفض المقاومة المستحثة بنحو <strong>24%</strong>، وعند <code>h/b = 0.10</code> تنخفض بنحو <strong>47%</strong>!</p>
<p><strong>معامل كفاءة الباع لأوزوالد (Oswald’s Span Efficiency, e — القسم 9.5.12):</strong> يميز الفصل بين الكفاءة النظرية المثالية <code>e_theo = 1 / (1 + δ)</code> الناتجة عن شكل التوزيع الباعي فقط (عادةً <code>0.94–0.99</code>)، وبين <strong>كفاءة أوزوالد الفعالة الكاملة (Effective Oswald Efficiency, e)</strong> التي تتضمن سحب جسم الطائرة، التداخل الجذري، وتأثير الالتواء (عادةً <code>0.65–0.85</code> في الطائرات الحقيقية كما في الجدول 9-9). ويعرض القسم 6 طرق تقدير معيارية: <strong>رايمر للمستقيم (Raymer Straight, Eq. 9-129)</strong>، <strong>رايمر للسهمي (Eq. 9-130)</strong>، <strong>براندت (Brandt, Eq. 9-131)</strong>، <strong>دوغلاس/شيفيل (Douglas/Shevell, Eq. 9-132)</strong>، <strong>هاو (Howe, Eq. 9-133)</strong>، و<strong>DATCOM (Eq. 9-134)</strong>، بالإضافة إلى 4 تصحيحات تشمل أثر أطراف الأجنحة (Winglets, الجدول 9-10) التي ترفع الكفاءة بمضاعف <code>k_WL ≈ 1.07–1.20</code> وتُوفّر نحو 8.2 عدة سحب (Drag Counts) في طائرة <em>Boeing 737NG</em>.</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-ground-effect',
        title: 'تأثير الأرض على المقاومة المستحثة والرفع (Ground Effect Φ_D & Φ_L — Eqs. 9-114, 9-119, 9-110)',
        tex: String.raw`\Phi_D^{\text{Wieselberger}} = 1 - \frac{1 - 1.32(h/b)}{1.05 + 7.4(h/b)},\qquad \Phi_D^{\text{Hoerner}} = \frac{33(h/b)^{1.5}}{1 + 33(h/b)^{1.5}},\qquad AR_{\text{IGE}}=\frac{AR}{\Phi_D}`,
        vars: [
          { sym: 'h/b', name: 'نسبة ارتفاع الجناح عن الأرض إلى الباع (Height-to-Span Ratio)', unit: '—' },
          { sym: '\\Phi_D', name: 'معامل تقليص السحب المستحث في تأثير الأرض (Ground-Effect Drag Factor)', unit: '—' },
          { sym: 'AR_{\\text{IGE}}', name: 'النسبة الباعية المكافئة داخل تأثير الأرض (Effective In-Ground-Effect AR)', unit: '—' },
          { sym: '\\Delta C_{Di}', name: 'الوفورات في معامل السحب المستحث عند الإقلاع والهبوط (Induced Drag Savings)', unit: '—' },
        ],
        note: 'كلما زاد باع الجناح b ارتفعت المسافة الفعلية h التي يظهر فيها تأثير الأرض. القيم أدناه تحسب التأثير الفوري للجناح الحالي عند نصف الباع (h/b = 0.50) وربع الباع أثناء ملامسة المدرج (h/b = 0.25) وعند ارتفاع الجناح المنخفض (h/b = 0.10).',
        live: (ctx) => {
          const ar = ctx.output.wing.ar;
          const cdi = ctx.output.cdi;
          const calcGe = (hb: number) => {
            const wies = 1 - (1 - 1.32 * hb) / (1.05 + 7.4 * hb);
            const hoer = (33 * Math.pow(hb, 1.5)) / (1 + 33 * Math.pow(hb, 1.5));
            return { wies, hoer };
          };
          const ge10 = calcGe(0.1);
          const ge25 = calcGe(0.25);
          const ge50 = calcGe(0.5);
          const arIge25 = ar / ge25.hoer;
          const cdiReduction25 = (1 - ge25.hoer) * 100;
          const cdiSavedCounts25 = (1 - ge25.hoer) * cdi * 10000;
          return {
            substitution: String.raw`\Phi_D^{\text{Hoerner}}(0.25)=\frac{33(0.25)^{1.5}}{1+33(0.25)^{1.5}}=${fmt(ge25.hoer, 4)}\quad\Rightarrow\quad AR_{\text{IGE}}=${fmt(arIge25, 2)}`,
            rows: [
              { label: 'عند حوم منخفض جداً h/b = 0.10 (h = ' + fmt(0.1 * ctx.config.span_m, 2) + ' m)', sym: '\\Phi_D(0.10)', value: `Wies: ${fmt(ge10.wies, 3)} | Hoer: ${fmt(ge10.hoer, 3)}`, unit: '—', accent: 'thrust' },
              { label: 'عند الهبوط h/b = 0.25 (h = ' + fmt(0.25 * ctx.config.span_m, 2) + ' m)', sym: '\\Phi_D(0.25)', value: `Wies: ${fmt(ge25.wies, 3)} | Hoer: ${fmt(ge25.hoer, 3)}`, unit: '—', accent: 'lift' },
              { label: 'عند ارتفاع نصف الباع h/b = 0.50 (h = ' + fmt(0.5 * ctx.config.span_m, 2) + ' m)', sym: '\\Phi_D(0.50)', value: `Wies: ${fmt(ge50.wies, 3)} | Hoer: ${fmt(ge50.hoer, 3)}`, unit: '—' },
              { label: 'النسبة الباعية الفعالة عند h/b = 0.25 (Effective AR_IGE)', sym: 'AR_{\\text{IGE}}', value: `${fmt(arIge25, 2)} (بدلاً من ${fmt(ar, 2)})`, unit: '—', accent: 'accent' },
              { label: 'وفورات السحب المستحث عند h/b = 0.25 (Induced Drag Reduction)', sym: '\\Delta C_{Di}', value: `-${fmt(cdiReduction25, 1)}% (-${fmt(cdiSavedCounts25, 1)} counts)`, unit: 'counts', accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-span-efficiency',
        title: 'طرق تقدير معامل كفاءة الباع لأوزوالد (Oswald Span Efficiency e — Eqs. 9-121, 9-129, 9-131, 9-133)',
        tex: String.raw`e_{\text{Raymer}} = 1.78(1 - 0.045\,AR^{0.68}) - 0.64,\qquad e_{\text{Brandt}} = \frac{2}{2 - AR + \sqrt{4 + AR^2(1 + \tan^2\Lambda_{t_{\max}})}},\qquad e_{\text{VLM}}=\frac{C_L^2}{\pi\,AR\,C_{Di}}`,
        vars: [
          { sym: 'e_{\\text{Raymer}}', name: 'كفاءة أوزوالد بطريقة رايمر للأجنحة المستقيمة (Raymer Straight Wing)', unit: '—' },
          { sym: 'e_{\\text{Brandt}}', name: 'كفاءة أوزوالد بطريقة براندت الشاملة للسهمية (Brandt Method)', unit: '—' },
          { sym: 'e_{\\text{VLM}}', name: 'كفاءة الباع الفعلية المستخلصة من حلّال VLM (Effective Solver e)', unit: '—' },
          { sym: '\\delta', name: 'معامل الحيود عن التوزيع البيضاوي (Induced Drag Factor = 1/e - 1)', unit: '—' },
        ],
        note: 'لاحظ الفرق الهندسي الهام: معادلتا رايمر وبراندت تتنبآن بانخفاض الكفاءة الفعالة e إذا زادت AR كثيراً لأن مقاومة جسم الطائرة والتداخل يصبحان أعلى نسبياً (e_eff ≈ 0.72–0.83)، بينما يعكس حلّال VLM الكفاءة النظرية لتوزيع الجناح الصافي e_theo ≈ 0.94–0.99. كما يرفع تركيب أطراف الجناح (Winglets, Table 9-10) الكفاءة الفعالة بنسبة 7% إلى 20%.',
        live: (ctx) => {
          const ar = ctx.output.wing.ar;
          const lam = ctx.config.taper_ratio;
          const eRaymerStr = 1.78 * (1 - 0.045 * Math.pow(ar, 0.68)) - 0.64;
          const sweepRad = (ctx.config.sweep_qc_deg * Math.PI) / 180;
          const eRaymerSwp = 4.61 * (1 - 0.045 * Math.pow(ar, 0.68)) * Math.pow(Math.cos(sweepRad), 0.15) - 3.1;
          const tanTmax = Math.tan(sweepRad) - (ctx.config.max_thickness_loc - 0.25) * (4 / ar) * ((1 - lam) / (1 + lam));
          const eBrandt = 2 / (2 - ar + Math.sqrt(4 + ar * ar * (1 + tanTmax * tanTmax)));
          const cl = ctx.output.cl;
          const cdi = ctx.output.cdi;
          const eVlm = cdi > 1e-6 && Math.abs(cl) > 0.02 ? (cl * cl) / (Math.PI * ar * cdi) : 0.96;
          const deltaVlm = Math.max(0, 1 / Math.max(0.1, eVlm) - 1);
          const eWingletExample = eRaymerStr * 1.12;
          return {
            substitution: String.raw`e_{\text{Raymer}}=${fmt(eRaymerStr, 4)},\quad e_{\text{Brandt}}=${fmt(eBrandt, 4)},\quad e_{\text{VLM}}=\frac{${fmt(cl, 3)}^2}{\pi(${fmt(ar, 2)})(${fmt(cdi, 5)})}=${fmt(eVlm, 4)}`,
            rows: [
              { label: 'طريقة رايمر للمستقيم (Raymer Straight Eq. 9-129)', sym: 'e_{\\text{Ray,Str}}', value: fmt(eRaymerStr, 4), unit: '—', accent: 'accent' },
              { label: 'طريقة رايمر للسهمي (Raymer Swept Eq. 9-130)', sym: 'e_{\\text{Ray,Swp}}', value: fmt(eRaymerSwp, 4), unit: '—' },
              { label: 'طريقة براندت (Brandt Eq. 9-131)', sym: 'e_{\\text{Brandt}}', value: fmt(eBrandt, 4), unit: '—' },
              { label: 'كفاءة الباع الصافية من VLM (Live VLM Span Efficiency)', sym: 'e_{\\text{VLM}}', value: fmt(eVlm, 4), unit: '—', accent: 'lift' },
              { label: 'معامل الحيود المستحث δ (Induced Drag Distortion δ)', sym: '\\delta', value: fmt(deltaVlm, 4), unit: '—' },
              { label: 'التقدير بعد إضافة Winglets (+12% Table 9-10)', sym: 'e_{\\text{WL}}', value: fmt(eWingletExample, 4), unit: '—', accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي 3: معامل الرفع، سرعة الانهيار، وكفاءة الباع (Lift, Stall & Span Efficiency Lab)',
      intro: 'جرّب تغيير معامل الرفع الأقصى للمقطع (Cl_max)، وباع الجناح (b)، وسرعة الطيران (V)، والارتفاع (h) لقياس التغيّر المباشر في القطبيات (Drag Polar) وسرعة الانهيار والكفاءة الأيروديناميكية (L/D).',
      params: [
        { key: 'cl_max_section', label: 'معامل الرفع الأقصى للمقطع (2D Section Cl_max)', symbol: 'Cl_max', unit: '—', min: 1.0, max: 2.4, step: 0.05, decimals: 2, hint: 'استخدام قلابات أو مقطع بحدبة أكبر يرفع Cl_max ويخفض سرعة الانهيار' },
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 6.0, max: 22.0, step: 0.25, decimals: 2, hint: 'رفع b يخفض السحب المستحث CDi ويرفع L/D والمدى' },
        { key: 'airspeed_ms', label: 'سرعة الطيران الحقيقية (True Airspeed)', symbol: 'V_∞', unit: 'm/s', min: 25.0, max: 140.0, step: 1.0, decimals: 1, hint: 'السرعة الأعلى تخفض CL المطلوب وبالتالي تخفض CDi بشكل تربيعي' },
        { key: 'altitude_m', label: 'ارتفاع الطيران (Altitude)', symbol: 'h', unit: 'm', min: 0.0, max: 10000.0, step: 250.0, decimals: 0, hint: 'الارتفاع الأعلى يقلل الكثافة ρ فيرتفع CL المطلوب عند نفس السرعة الحقيقية' },
      ],
    },
    {
      type: 'chart',
      chart: 'dragPolar',
      title: 'منحنى قطبية السحب الكلية (Drag Polar: CL vs CD_total & L/D)',
      caption: 'يوضح تغير السحب المستحث (CDi) نسبةً إلى السحب الطفيلي (CD0) مع تغير النسبة الباعية (AR) وكفاءة الباع (e).',
    },

    // =========================================================================
    // 9.6 Wing Stall Characteristics
    // =========================================================================
    {
      type: 'heading',
      text: '9.6 خصائص انهيار الجناح والحد الأقصى للسهمية (Wing Stall & Pitch-Up Boundary)',
      sub: 'الانهيار الأساسي مقابل المتحكَّم فيه (Basic vs Controlled Stall)، معيار الـ 70%، وحد انقلاب الأنف للأعلى',
    },
    {
      type: 'prose',
      html: `<p>يميز المهندسون بين <strong>الانهيار الأساسي (Basic Stall)</strong> المقاس في نفق الرياح بمثبت أفقي ثابت، و<strong>الانهيار المتحكَّم فيه (Controlled Stall)</strong> الذي ينفذه الطيار برفع المصعد لأعلى (TEU) لتقليل الرفع في الموازن الأفقي وتوليد قوة سلبية للأسفل (<code>L_HT &lt; 0</code>)، مما يقلل <code>C_Lmax</code> الكلي للطائرة عن قيمة الجناح المنفرد؛ ووفق لوائح الطيران <em>14 CFR Part 23</em> يُقاس الانهيار بتخفيض السرعة بمعدل <strong>1 عقدة/ثانية (1 KCAS/s)</strong>. ولتفادي الانهيار المفاجئ أو دوران التدحرج الخطير (Uncommanded Roll-Off)، تنص قواعد التصميم الهندسي على:</p>
<ul>
  <li>اختيار مقطع من الفئة A (Class-A Airfoil) عند الطرف أو مقطع بزاوية انهيار أكبر بمقدار <code>+1°</code> إلى <code>+2°</code>، وتطبيق <strong>التواء انخفاضي (Washout) بمقدار 1° إلى 4°</strong>، والالتزام <strong>بمعيار الـ 70% من الباع (70% Span Criterion)</strong> بحيث يبدأ الانهيار داخلياً ضمن أول 70% من نصف الباع لإبقاء الجنيحات (Ailerons) الخلفية فعالة.</li>
  <li>استخدام حشوات ربط (Root Fairings) لإزالة فقاعة الانفصال عند تقاطع الجناح مع جسم الطائرة (Juncture Separation Bubble).</li>
  <li>ضبط تفاوتات التصنيع السطحية (OML Tolerances) ضمن <code>±0.050–0.125 in</code> عموماً و<code>±0.005 in</code> عند الحافة الأمامية للأجنحة ذات الجريان الصفائحي الطبيعي (NLF).</li>
  <li>في الأجنحة السهمية الخلفية، يزحف الجريان العرضي للطبقة الحدودية نحو طرف الجناح (Spanwise Boundary-Layer Drift) مسبباً <strong>انقلاب الأنف للأعلى عند الانهيار (Pitch-Up Stall)</strong> الخطير ما لم تبقَ النسبة الباعية دون حد الاستقرار <code>AR_lim</code> (Eqs. 9-139 &amp; 9-140).</li>
</ul>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-pitchup-boundary',
        title: 'حد انهيار انقلاب الأنف للأعلى للأجنحة السهمية (Swept-Wing Pitch-Up Stall Boundary — Eqs. 9-139 & 9-140)',
        tex: String.raw`AR_{\lim} = 17.714\,(2 - \lambda)\,e^{-0.04267\,|\Lambda_{c/4}|},\qquad \Lambda_{c/4,\lim} = -23.436\,\ln\!\left(\frac{AR}{17.714\,(2-\lambda)}\right)`,
        vars: [
          { sym: 'AR_{\\lim}', name: 'أقصى نسبة باعية مسموحة قبل حدوث انقلاب الأنف (Max Safe AR Against Pitch-Up)', unit: '—' },
          { sym: '\\Lambda_{c/4,\\lim}', name: 'أقصى زاوية سهمية آمنة عند ربع الوتر (Max Safe Quarter-Chord Sweep)', unit: 'deg' },
          { sym: '\\lambda', name: 'نسبة الاستدقاق الحالية للجناح (Current Taper Ratio)', unit: '—' },
        ],
        note: 'ملاحظة: في المعادلة (9-139) تُستخدم زاوية السهمية بالدرجات (degrees). إذا كانت النسبة الباعية الحالية AR أكبر من AR_lim في الأجنحة السهمية الخلفية (Λ_c/4 > 10°)، يتعرض الجناح لظاهرة Pitch-Up ويستلزم حينها استخدام T-tail منخفض أو أسنان حافة أمامية (Dogtooth / Vortilons / Wing Fences) لضبط الانفصال.',
        live: (ctx) => {
          const ar = ctx.output.wing.ar;
          const lam = ctx.config.taper_ratio;
          const sweepAbs = Math.abs(ctx.config.sweep_qc_deg);
          const arLim = 17.714 * (2 - lam) * Math.exp(-0.04267 * sweepAbs);
          const ratio = ar / (17.714 * (2 - lam));
          const sweepLim = ratio > 0 && ratio < 1 ? -23.436 * Math.log(ratio) : 0;
          const isSweptAft = ctx.config.sweep_qc_deg > 10;
          const safe = !isSweptAft || ar <= arLim;
          return {
            substitution: String.raw`AR_{\lim}=17.714(2-${fmt(lam, 3)})\,e^{-0.04267(${fmt(sweepAbs, 1)})}=${fmt(arLim, 2)}\quad\text{vs}\quad AR=${fmt(ar, 2)}`,
            rows: [
              { label: 'الحد الأقصى للنسبة الباعية الآمنة (Pitch-Up AR Limit)', sym: 'AR_{\\lim}', value: fmt(arLim, 2), unit: '—', accent: 'accent' },
              { label: 'النسبة الباعية الحالية للجناح (Current Wing AR)', sym: 'AR', value: fmt(ar, 2), unit: '—', accent: safe ? 'lift' : 'danger' },
              { label: 'الحد الأقصى لزاوية السهمية الآمنة (Max Safe Sweep)', sym: '\\Lambda_{c/4,\\lim}', value: `${fmt(sweepLim, 1)}°`, unit: 'deg', accent: 'warn' },
              { label: 'حالة استقرار الانهيار السهمي (Pitch-Up Safety Status)', sym: '\\text{Status}', value: !isSweptAft ? 'جناح مستقيم/أمامي — خارج منطقة Pitch-Up' : safe ? 'آمن ضمن الحد (Safe Region)' : 'تحذير: خطر Pitch-Up (تجاوز الحد)', unit: '—', accent: safe ? 'thrust' : 'danger' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // 9.7 Prandtl’s Lifting-Line Theory
    // =========================================================================
    {
      type: 'heading',
      text: '9.7 نظرية خط الرفع لبراندتل (Prandtl’s Lifting-Line Theory — LLT)',
      sub: 'قانون بيو-سافار (Biot–Savart)، نظريتا هلمهولتز (Helmholtz)، الجناح البيضاوي (Elliptical)، ومتسلسلة فورييه الجيبية (Fourier Sine Series)',
    },
    {
      type: 'prose',
      html: `<p>تمثل <strong>نظرية خط الرفع لبراندتل (Prandtl’s Lifting-Line Theory, 1918)</strong> الإطار الرياضي الكلاسيكي الأول لحساب توزيع الرفع الباعي والمقاومة المستحثة للأجنحة ثلاثية الأبعاد (القسم 9.7، المعادلات 9-141 إلى 9-176). تقوم النظرية على <strong>قانون بيو-سافار (Biot–Savart Law, Eq. 9-141)</strong> لحساب السرعة المستحثة من خيط دوامي، وعلى <strong>نظريتي هلمهولتز للدوامات (Helmholtz’s Vortex Theorems)</strong>: (1) ثبات شدة الدوامة <code>Γ</code> على طول الخيط الدوامي، و(2) استحالة انتهاء الخيط الدوامي داخل المائع فيجب أن يكون مغلقاً أو يمتد إلى اللانهاية. وعليه يُنمذج الجناح بواسطة عدد لا نهائي من <strong>الدوامات الحذوية (Horseshoe Vortices)</strong> متمركزة عند ربع الوتر.</p>
<p>في حالة <strong>الجناح البيضاوي المثالي (Elliptical Wing, Eqs. 9-157 to 9-165)</strong>، تكون السرعة السفلية المستحثة <code>w(y)</code> ثابتة على امتداد الباع كله وتُنتج زاوية هجوم مستحثة موحدة <code>α_i = C_L / (π·AR)</code> ومعامل سحب مستحث مثالي <code>C_Di = C_L² / (π·AR)</code>. أما لأي جناح عشوائي باستدقاق والتواء، فيُحوَّل الإحداثي الباعي إلى الزاوية <code>θ</code> عبر <code>y = −(b/2)·cosθ</code>، وتُمثَّل شدة الدوران <code>Γ(θ)</code> بـ <strong>متسلسلة فورييه الجيبية (Fourier Sine Series, Eq. 9-167)</strong>: <code>Γ(θ) = 2·b·V_∞ · Σ A_n·sin(nθ)</code>، لنصل إلى <strong>المعادلة الأساسية للسطح الأحادي (Monoplane Equation, Eq. 9-170)</strong> التي تُحل مصفوفياً لاستخراج المعاملات <code>A_1, A_3, A_5, …</code> ومن ثم حساب الرفع الكلي <code>C_L = π·AR·A_1</code> ومعامل المقاومة المستحثة <code>C_Di = [C_L² / (π·AR)] · (1 + δ)</code> حيث يعتمد معامل الحيود <code>δ = Σ n·(A_n / A_1)²</code> على انحراف التوزيع عن الشكل البيضاوي (ففي مثال 9-15 لطائرة <em>Cirrus SR22</em> كانت قيمة <code>δ = 0.01865</code> أي <code>e_theo = 0.9817</code>).</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-lifting-line-fourier',
        title: 'نظرية خط الرفع لبراندتل ومتسلسلة فورييه (Prandtl LLT & Fourier Series — Eqs. 9-157..9-164, 9-171..9-174)',
        tex: String.raw`\Gamma_0 = \frac{2\,C_L S}{\pi b}V_\infty,\quad \alpha_i=\frac{C_L}{\pi\,AR},\quad A_1=\frac{C_L}{\pi\,AR},\quad C_{Di}=\frac{C_L^2}{\pi\,AR}(1+\delta),\quad \delta=\sum_{n=2}^{N}n\left(\frac{A_n}{A_1}\right)^2`,
        vars: [
          { sym: '\\Gamma_0', name: 'شدة الدوران المركزية المكافئة عند الجذر (Root Circulation Strength)', unit: 'm²/s' },
          { sym: '\\alpha_i', name: 'زاوية الهجوم المستحثة الموحدة المكافئة (Induced Angle of Attack)', unit: 'deg' },
          { sym: 'A_1', name: 'أول معامل في متسلسلة فورييه الجيبية (First Fourier Coefficient)', unit: '—' },
          { sym: '\\delta', name: 'معامل حيود المقاومة المستحثة عن البيضاوي (Fourier Induced Drag Factor)', unit: '—' },
          { sym: 'e_{\\text{theo}}', name: 'الكفاءة النظرية لتوزيع الرفع (Theoretical Span Efficiency, 1/(1+δ))', unit: '—' },
        ],
        note: 'ملاحظة: يعتمد المعامل الفردي A_1 وحده على توليد الرفع الكلي C_L (بسبب تماثل الجناح)، بينما تحدد المعاملات العليا A_3, A_5, A_7 مقدار التشوه في التوزيع عن البيضاوي وبالتالي قيمة δ وزيادة المقاومة المستحثة. وللمقارنة، يعرض الكتاب أيضاً شيفرة VBA لبرنامج Excel لحل المصفوفة في الصفحة 411، بالإضافة إلى تمرين تطبيقي (Exercise 1) لجناح مساحته 200 ft² وAR=7.5 وλ=0.5.',
        live: (ctx) => {
          const cl = ctx.output.cl;
          const S = ctx.config.area_m2;
          const b = ctx.config.span_m;
          const V = ctx.flight.airspeed_ms;
          const ar = ctx.output.wing.ar;
          const cdi = ctx.output.cdi;
          const gamma0 = ((2 * cl * S) / (Math.PI * b)) * V;
          const alphaIRad = cl / (Math.PI * ar);
          const alphaIDeg = (alphaIRad * 180) / Math.PI;
          const a1 = alphaIRad;
          const cdiIdeal = (cl * cl) / (Math.PI * ar);
          const delta = cdiIdeal > 1e-7 ? Math.max(0, cdi / cdiIdeal - 1) : 0.02;
          const eTheo = 1 / (1 + delta);
          const wDownwash = V * Math.sin(alphaIRad);
          return {
            substitution: String.raw`\Gamma_0=${fmt(gamma0, 2)}\text{ m}^2/\text{s},\quad A_1=${fmt(a1, 5)},\quad \alpha_i=${fmt(alphaIDeg, 2)}^\circ,\quad \delta=${fmt(delta, 4)}`,
            rows: [
              { label: 'شدة الدوران المركزية المكافئة (Midspan Circulation Γ_0)', sym: '\\Gamma_0', value: fmt(gamma0, 2), unit: 'm²/s', accent: 'accent' },
              { label: 'زاوية الهجوم المستحثة المكافئة (Induced AOA α_i)', sym: '\\alpha_i', value: `${fmt(alphaIDeg, 2)}° (${fmt(alphaIRad, 4)} rad)`, unit: 'deg', accent: 'warn' },
              { label: 'سرعة الغسل السفلي المستحثة (Downwash Velocity w)', sym: 'w', value: fmt(wDownwash, 2), unit: 'm/s' },
              { label: 'أول معامل فورييه (First Fourier Coefficient A_1)', sym: 'A_1', value: fmt(a1, 5), unit: '—', accent: 'lift' },
              { label: 'المقاومة المستحثة المثالية vs الفعلية (Ideal vs VLM CDi)', sym: 'C_{Di,\\text{ideal}} / C_{Di}', value: `${fmt(cdiIdeal, 5)} / ${fmt(cdi, 5)}`, unit: '—' },
              { label: 'معامل حيود فورييه والكفاءة النظرية (δ & e_theo)', sym: '\\delta / e_{\\text{theo}}', value: `${fmt(delta, 4)} / ${fmt(eTheo, 4)}`, unit: '—', accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي 4: شبكة الشبيكة الدوامية وتوزيع الرفع الثلاثي الأبعاد (Lifting-Line & VLM Mesh Lab)',
      intro: 'تأمل كيف تعالج شبكة الشبيكة الدوامية (VLM Panel Mesh) التغيرات في الباع (b)، والاستدقاق (λ)، والسهمية (Λ_c/4)، وزاوية الهجوم (α) لحساب ΔCp على الألواح وإظهار ذروة الغسل السفلي.',
      params: [
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 6.0, max: 22.0, step: 0.25, decimals: 2, hint: 'زيادة الباع تقلل الزاوية المستحثة α_i وسرعة الغسل السفلي w' },
        { key: 'taper_ratio', label: 'نسبة الاستدقاق (Taper Ratio)', symbol: 'λ', unit: '—', min: 0.2, max: 1.0, step: 0.02, decimals: 3, hint: 'لاحظ انخفاض معامل الحيود δ إلى أدنى قيمة قرب λ ≈ 0.35–0.45' },
        { key: 'sweep_qc_deg', label: 'زاوية السهمية عند ربع الوتر (Sweep Angle)', symbol: 'Λ_c/4', unit: 'deg', min: -15.0, max: 40.0, step: 1.0, decimals: 1, hint: 'قارن تغير مركز الرفع الباعي عند إضافة السهمية (حيث تصبح LLT أقل دقة من VLM)' },
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: 'α', unit: 'deg', min: -4.0, max: 16.0, step: 0.2, decimals: 1, hint: 'شدة الدوران Γ_0 تزيد خطياً مع زاوية الهجوم قبل الانهيار' },
      ],
    },
    {
      type: 'chart',
      chart: 'panelMesh',
      title: 'توزيع الضغط التفاضلي ΔCp على شبكة الشبيكة الدوامية (VLM Panel Mesh ΔCp)',
      caption: 'رؤية تفاعلية لتركيز فرق الضغط على الألواح الأمامية وعند الحافة الأمامية للجناح مقارنة بنظرية خط الرفع.',
    },

    // =========================================================================
    // Quizzes (4)
    // =========================================================================
    {
      type: 'quiz',
      question: 'لماذا يصرّ غودموندسون في القسم 9.2 على التفريق بين الوتر الهندسي المتوسط (MGC) والوتر الديناميكي الهوائي المتوسط (MAC)؟',
      options: [
        'لأن MGC يُحسب بتكامل هندسي بحت للمسقط بينما يفترض MAC خطأً تطابق المركز الهندسي y_MGC مع مركز الرفع الفعلي y_lift.',
        'لأن MGC يُستخدم فقط للأجنحة الدلتا والبيضاوية بينما MAC يُستخدم للأجنحة المستطيلة.',
        'لأن MGC يتغير مع سرعة الطيران وارتفاع الكثافة في الجو بينما MAC ثابت هندسياً.',
        'لأن MAC يكون دائماً أكبر من وتر الجذر c_r بمقدار الضعف في الأجنحة المستدقة.',
      ],
      answer: 0,
      explain: 'صحيح! الوتر الهندسي المتوسط (MGC) هو خاصية هندسية بحتة للمسقط (Eqs. 9-4 & 9-5)، في حين أن توزيع الرفع الفعلي على الباع غير منتظم فلا يقع مركز الرفع y_lift عند y_MGC إلا مصادفة.',
    },
    {
      type: 'quiz',
      question: 'في تصميم جناح مستدق بنسبة استدقاق (λ < 1)، ما التعارض التصميمي الأساسي الذي يواجه المهندس بين الجذر والطرف؟',
      options: [
        'خفض λ يزيد عزم الانحناء عند الجذر ولكنه يؤخر انهيار الطرف (Tip Stall).',
        'خفض λ يقلل عزم الانحناء الهيكلي عند الجذر (لقرب قوة الرفع L′ من الجذر)، لكنه يرفع معامل الرفع المحلي C_l عند الطرف مما يعجل بانهيار الطرف.',
        'رفع λ نحو 1.0 يزيل المقاومة المستحثة نهائياً ولكنه يضاعف مقاومة الانضغاطية.',
        'نسبة الاستدقاق لا تؤثر على الانهيار وإنما تتحكم فقط في سعة خزانات الوقود.',
      ],
      answer: 1,
      explain: 'أحسنت! قوة الرفع (L′ = q·c·Cl) تقل عند الطرف الضيق مما يخفف عزم الانحناء الجذري (5% عند λ=0.5)، لكن معامل الرفع المحلي (Cl) يرتفع عند الطرف الضيق فيصل لزاوية الانهيار أولاً ما لم نُضف التواءً انخفاضياً (Washout).',
    },
    {
      type: 'quiz',
      question: 'أيٌّ من الطرق التالية يأخذ في الحسبان انضغاطية الجريان (رقم ماخ β = √(1-M²)) وزاوية سهمية نصف الوتر (Λ_c/2) عند حساب ميل منحنى الرفع C_Lα؟',
      options: [
        'معادلة الجناح البيضاوي البسيطة (Eq. 9-69).',
        'معادلة هيلمبولد (Helmbold, Eq. 9-71).',
        'معادلة بولهاموس (Polhamus Equation, Eq. 9-72).',
        'الطريقة السريعة لحساب معامل الرفع الأقصى (Method 1, Eq. 9-77).',
      ],
      answer: 2,
      explain: 'ممتاز! معادلة بولهاموس (Eq. 9-72) تجمع النسبة الباعية AR، وعامل الانضغاطية β، وكفاءة المقطع κ، وزاوية السهمية عند نصف الوتر Λ_c/2 بدقة تطابق نتائج الشبيكة الدوامية (VLM).',
    },
    {
      type: 'quiz',
      question: 'في نظرية خط الرفع لبراندتل (Prandtl’s Lifting-Line Theory)، ماذا يحدث عندما يصبح معامل حيود فورييه (δ = Σ n(A_n/A_1)²) مساوياً للصفر؟',
      options: [
        'يصبح الجناح في حالة انهيار تام وتنعدم شدة الدوران Γ_0.',
        'يتحقق التوزيع البيضاوي المثالي للرفع (Elliptical Lift Distribution) وتكون كفاءة الباع النظرية e_theo = 1.0 مع أدنى مقاومة مستحثة ممكنة.',
        'يتضاعف السحب المستحث بمقدار π·AR وتتحول الدوامات إلى دوامات دلتا.',
        'ينعكس اتجاه الجنيحات (Aileron Roll Reversal) عند الطرف.',
      ],
      answer: 1,
      explain: 'دقيق تماماً! عندما تتلاشى المعاملات العليا (A_3 = A_5 = … = 0) يصبح δ = 0، أي أن التوزيع بيضاوي نقي بشدة دوران Γ(θ) = 2bV_∞·A_1·sinθ وتكون e_theo = 1/(1+δ) = 1.0.',
    },

    // =========================================================================
    // Summary
    // =========================================================================
    {
      type: 'summary',
      points: [
        'تُثبّت المساحة المرجعية للجناح (Reference Area, S) مبكراً شاملةً الامتداد عبر جسم الطائرة، ويمثل الوتر الهندسي المتوسط (MGC) المرجع الهندسي الدقيق مقارنةً بالوتر الديناميكي التقليدي (MAC).',
        'يسمح نموذج القطع المكافئ والمثلث (Eqs. 9-35 & 9-36) بتقدير الحجم الداخلي للجناح وسعة الوقود القابلة للاستخدام (~30% من الحجم الكلي) بدقة عالية قبل نمذجة CAD.',
        'يحكم التخطيط الهندسي للجناح توازن دقيق بين النسبة الباعية (AR) لخفض السحب المستحث، ونسبة الاستدقاق (0.3 ≤ λ ≤ 1.0) لخفض وزن الصاري، والالتواء الانخفاضي (−1° إلى −4°) لضمان انهيار الجذر قبل الطرف (معيار 70% من الباع).',
        'لا تُستخدم السهمية (Λ) إلا لتصحيح مركز الثقل أو تأخير ماخ الحرج فوق M > 0.65، مع مراقبة حد انهيار انقلاب الأنف للأعلى (Pitch-Up Limit: Eq. 9-139).',
        'توفر معادلة بولهاموس (Eq. 9-72) أدق تقدير تحليلي لميل الرفع C_Lα، بينما يخفض تأثير الأرض (Ground Effect) السحب المستحث بنحو 24% عند ارتفاع h/b = 0.25.',
        'تُختتم أيروديناميكا الجناح بحل نظرية خط الرفع لبراندتل (Prandtl LLT) عبر متسلسلة فورييه الجيبية لحساب شدة الدوران Γ_0، ومعامل الحيود δ، وكفاءة الباع النظرية e_theo مقابل كفاءة أوزوالد الفعالة (e).',
      ],
    },
  ],
};
