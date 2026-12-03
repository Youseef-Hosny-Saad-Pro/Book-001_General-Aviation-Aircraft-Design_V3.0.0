import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';
import { CAST } from '../../src/content/cast.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-16',
  number: 16,
  part: 'الجزء الخامس · تطبيقات التصميم (Design Applications)',
  partLabel: 'الجزء الخامس · تطبيقات التصميم (Design Applications)',
  kicker: 'الفصل السادس عشر · تحليل مقاومة الطائرة (Aircraft Drag Analysis)',
  title: 'تحليل مقاومة الطائرة (Aircraft Drag Analysis)',
  subtitle: 'من التعريفات الأساسية ونماذج القطبية التربيعية والعدلة (Simplified & Adjusted Drag Models)، إلى حساب احتكاك الطبقة الحدية (Skin Friction) والخشونة السطحية (Cutoff Reynolds Number) والمقاومة المستحثة بالرفع (Lift-Induced Drag) ومقاومة الموجة (Wave Drag)، وصولاً إلى طريقة بناء مقاومة المكونات (Component Drag Buildup Method, CDBM) والمقاومة الإضافية (Miscellaneous Drag) واستخراج المقاومة من اختبارات الطيران (Postdiction).',
  readingMinutes: 55,
  objectives: [
    'التمييز بين التنبؤ المسبق بالمقاومة (Drag Prediction) واستخراجها بعد الاختبار (Postdiction)، وفهم فئات دقة النمذجة الثلاث (Class 3, Class 2, Class 1)، ومصادر المقاومة الخمسة ووحدة عدّات المقاومة (Dragcounts) والمساحة المكافئة للصفيحة المسطحة (Equivalent Flat Plate Area, EFPA).',
    'تطبيق نماذج القطبية التربيعية البسيطة والعدلة (Simplified & Adjusted Quadratic Drag Modeling) وتحديد معامل الرفع الأمثل (C_Lopt) وأقصى نسبة رفع إلى مقاومة (LD_max) وتصحيح الزوايا العالية بالسبلين التربيعي (High-AOA Spline Correction) ومعيار تموج السطح لكارمايكل (Carmichael Waviness Criterion).',
    'حساب مقاومة الاحتكاك السطحي (Skin Friction Drag C_Df) عبر لزوجة ساذرلاند (Sutherland Viscosity) ورقم رينولدز الحدي للخشونة (Cutoff Reynolds Number) وطرق الطبقة الحدية المختلطة (Mixed Boundary Layer) مثل طريقة يونغ ذات الخطوتين (Young’s Two-Step Method).',
    'تحليل المقاومة المستحثة بالرفع (Lift-Induced Drag C_Di) عبر توزيع الحمل والهبوط السفلي (Downwash)، ومعامل أوزوالد (Oswald Span Efficiency e)، ومقاومة الموجة (Wave Drag C_Dw) عبر علاقة كورن (Korn Relation) وسبلين التانجنت الزائدي (Tanh Drag-Divergence Spline) وجسم سيرز-هاك (Sears-Haack Body).',
    'تنفيذ طريقة بناء مقاومة المكونات (Component Drag Buildup Method, CDBM) بحساب معاملات الشكل (Form Factors FF) للجناح والجسم والباسطات، ومعاملات التداخل (Interference Factors IF)، ومعامل التلوث والخشونة التصنيعية (CRUD Factor k_crud)، وتقدير المقاومة الإضافية (Trim, Cooling, Landing Gear, Flaps, Windmilling Propeller) واستخراج القطبية من الطيران الفعلي (Flight Test Postdiction).',
  ],
  preset: {
    altitude_m: 2438.4,
    airspeed_ms: 68.0,
    alpha_deg: 2.0,
    span_m: 11.68,
    area_m2: 13.47,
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
    overlays: { forceVectors: true, axes: true, liftRibbon: true, cgNp: true, vlmPanels: false },
    focus: 'wing',
    cameraPreset: 'perspective',
  },
  blocks: [
    {
      type: 'dialogue',
      scene: 'في نفق الرياح منخفض السرعة وبجوار نموذج طائرة انسيابية مزودة بأحذية عجلات (Wheel Fairings) ومسابر قياس الأثر الدوامي (Wake Rake) — بداية الفصل السادس عشر',
      lines: [
        {
          who: CAST.junior.name,
          role: CAST.junior.role,
          tone: 'junior',
          text: 'في الفصلين السابقين حسبنا الدفع المتاح من التوربينات والمراوح بدقة، لكن ماذا عن الطرف الآخر من معادلة الأداء؟ لقد سمعت أن حتى أقوى برامج ديناميكا الموائع الحسابية (CFD) في ورشة AIAA الأولى قدّرت المقاومة (Drag) بأخطاء وصلت إلى 50% بل و200%! فكيف نثق بحسابات المقاومة في مرحلة التصميم الأولي؟',
        },
        {
          who: CAST.chief.name,
          role: CAST.chief.role,
          tone: 'chief',
          text: 'تلك الحقيقة من ورشة AIAA لعام 2001 درسٌ ذهبي لكل مهندس طيران: التنبؤ بالمقاومة (Drag Prediction) من أصعب فروع الديناميكا الهوائية لأن المقاومة محصلة قوى صغيرة متنافسة من الاحتكاك (Skin Friction) وانفصال الضغط (Pressure Separation) والدوامات الطرفية (Induced Vortices) والفجوات والتداخلات (Interference & CRUD).',
        },
        {
          who: CAST.aero.name,
          role: CAST.aero.role,
          tone: 'aero',
          text: 'ولهذا سنبني المقاومة خطوةً بخطوة بطريقة بناء مقاومة المكونات (Component Drag Buildup Method, CDBM) التي تستخدمها الصناعة: نحسب أولاً الاحتكاك السطحي لكل مكون بمساحته المبللة (Wetted Area)، ثم نضربه في معامل الشكل (Form Factor) ومعامل التداخل (Interference Factor)، ثم نضيف المقاومة الإضافية (Miscellaneous Drag) كعدة الهبوط والتبريد والاتزان، وعامل التلوث التصنيعي (CRUD Factor)، ونقارن كل ذلك باستخراج المقاومة من اختبارات الطيران (Postdiction).',
        },
        {
          who: CAST.cafe.name,
          role: CAST.cafe.role,
          tone: 'cafe',
          text: 'والمفاجأة أن المقاومة ليست عدوّنا دائماً! في الطائرات الشراعية (Sailplanes) التي تبلغ نسبة رفعها إلى مقاومتها أكثر من 50، لولا مكابح الهواء (Spoilers/Airbrakes) التي ترفع المقاومة عمداً عند الاقتراب، لاستحالت السيطرة على منحدر الهبوط في المدرج القصير.',
        },
      ],
    },

    {
      type: 'heading',
      text: '16.1 مقدمة في تحليل المقاومة: التنبؤ (Prediction) والاستقراء اللاحق (Postdiction)',
      sub: 'لماذا يُعد تقدير المقاومة (Drag Estimation) العمود الفقري لتصميم الأداء وما الفارق بين التقليل في الطواف والزيادة المحكومة في الاقتراب',
    },
    {
      type: 'prose',
      html: `<p>يمثل <strong>تحليل مقاومة الطائرة (Aircraft Drag Analysis)</strong> — أي تحديد القوة الموازية لاتجاه الجريان الحر (Freestream) والمضادة لحركة الطائرة — المهمة الأكثر حساسية في التنبؤ بالأداء (Performance Prediction). وكما أظهر <em>مؤتمر ورشة عمل AIAA الأول للتنبؤ بالمقاومة (1st AIAA CFD Drag Prediction Workshop, 2001)</em> الذي شارك فيه 18 باحثاً باستخدام 14 حلالاً لمعادلات نافييه-ستوكس (Navier–Stokes CFD Solvers) على جناح وجسم DLR-F6 عند رقم رينولدز $Re = 3 \\times 10^6$ ورقم ماخ $M = 0.75$، تراوحت الانحرافات في التنبؤ بالمقاومة بين 50% و200% بالرغم من توفر الحواسيب الفائقة! ويعود ذلك إلى حساسية المقاومة الشديدة لموقع انتقال الطبقة الحدية (Boundary Layer Transition)، والخشونة السطحية (Surface Roughness)، وانفصال التدفق ثلاثي الأبعاد (3D Flow Separation)، وتداخل الأجزاء.</p>
      <p>ينقسم هذا التخصص إلى مسارين متكاملين: <strong>التنبؤ المسبق (Prediction)</strong> أي تقدير المقاومة قبل تحليق الطائرة انطلاقاً من الهندسة والأبعاد خلال التصميم المفاهيمي والتمهيدي (Conceptual &amp; Preliminary Design)؛ و<strong>الاستقراء اللاحق (Postdiction)</strong> أي استخلاص معاملات المقاومة الفعلية للطائرة انطلاقاً من قياسات نفق الرياح (Wind Tunnel) أو اختبارات الطيران (Flight Test) مثل مقارنة السرعة ومعدل التسلق والقدرة.</p>
      <p>وليس الهدف دائماً تقليل المقاومة فحسب؛ بل يجب أحياناً <em>توليد مقاومة محكومة (Controlled Drag)</em>. فطائرة شراعية حديثة مثل <strong>Rolladen-Schneider LS4</strong> تحقق نسبة رفع إلى مقاومة تتجاوز 40 بفضل مقاطع التدفق الصفائحي الطبيعي (Natural Laminar Flow, NLF) وجسمها المغزلي الضيق (Tadpole Fuselage) وإحكام فواصل أسطح التحكم (Sealed Control Gaps)، لكنها تحتاج عند الهبوط إلى <strong>كوابح هوائية (Airbrakes / Spoilers)</strong> أو قلابات طواف سلبية (Cruise Flaps) لتدمير هذا الانزلاق الطويل والهبوط بدقة على المدرج. أما في الطائرات المدفوعة بمحرك، فإن المبالغة في تقدير المقاومة (Overestimation) تُنتج تصميماً زائداً في الوزن والمحرك، بينما يُعرّض التقليل المتفائل للمقاومة (Underestimation) الطائرة لعجز خطير عن تحقيق سرعة الطواف (Cruise Speed) والمدى (Range) ومعدل التسلق (Rate of Climb).</p>`,
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'درس ورشة AIAA للتنبؤ بالمقاومة والحذر الهندسي (Design Conservatism)',
      html: `<p>لا تعتمد أبداً على رقم وحيد للمقاومة دون التحقق منه بمصادر مستقلة (مثل مقارنة طريقة بناء المكونات <strong>CDBM</strong> مع بيانات طائرات مرجعية في <strong>RDEM</strong> ثم مع نفق الرياح واختبارات الطيران). ولهذا يفرض مصممو الطيران العام عادةً <strong>عامل التلوث والخشونة التصنيعية (CRUD Factor, $k_{\\text{crud}} \\approx 1.15 - 1.25$)</strong> لتغطية البراشيم (Rivets)، وفجوات الألواح (Panel Gaps)، والهوائيات الصغيرة، وعدم انتظام الطلاء التي تعجز المعادلات النظرية الملساء عن التقاطها.</p>`,
    },

    {
      type: 'heading',
      text: '16.2 أساسيات نمذجة المقاومة (Basics of Drag Modeling)',
      sub: 'مصادر المقاومة الخمسة، فئات الدقة الثلاث، عدّات المقاومة (Dragcounts)، المساحة المكافئة (EFPA)، والقطبية التربيعية البسيطة والعدلة',
    },
    {
      type: 'prose',
      html: `<p>تنشأ المقاومة الكلية للطائرة (Total Aircraft Drag, $D$) من خمسة مصادر فيزيائية رئيسية في الطيران:
      <strong>(1) مقاومة الضغط أو الشكل (Pressure / Form Drag)</strong> الناتجة عن عدم تماثل توزيع الضغط الأمامي والخلفي بسبب اللزوجة والانفصال؛
      <strong>(2) مقاومة الاحتكاك السطحي (Skin Friction Drag)</strong> الناتجة عن إجهاد القص اللزج (Viscous Shear Stress) في الطبقة الحدية (Boundary Layer)؛
      <strong>(3) المقاومة المستحثة بالرفع (Lift-Induced Drag)</strong> المصاحبة لتوليد الرفع على جناح محدود الباع بسبب الدوامات الطرفية (Wingtip Vortices) والهبوط السفلي (Downwash)؛
      <strong>(4) مقاومة الموجة (Wave Drag)</strong> الناتجة عن تشكل موجات الصدمة (Shock Waves) في الطيران العابر للصوت وفوق الصوتي؛
      <strong>(5) المقاومة الإضافية المتنوعة (Miscellaneous / Additive Drag)</strong> وتشمل مقاومة التداخل (Interference)، والتبريد (Cooling)، والاتزان (Trim)، وعدة الهبوط (Landing Gear)، والبروزات (Protuberances).</p>
      <p>يُعبَّر عن معامل المقاومة الكلي غالباً بوحدة <strong>عدّة المقاومة (Dragcount)</strong> حيث يساوي $1\\text{ dragcount} = 0.0001 = 10^{-4}$، فمعامل مقاومة $C_D = 0.0250$ يُقرأ <strong>250 عدّة مقاومة (250 dragcounts)</strong>، وهو رقم حرج لأن تقليص عدّة واحدة فقط في طائرة نقل تجارية كبيرة قد يوفر آلاف الغالونات من الوقود سنوياً. وتجدر الإشارة أيضاً إلى المفهوم الكلاسيكي القديم <strong>المساحة المكافئة للصفيحة المسطحة (Equivalent Flat Plate Area, EFPA, $f$)</strong> المُعرف بالعلاقة $f = S C_{D_{\\min}} = D_{\\min}/q_\\infty$، والذي رغم شهرته في أدبيات الطيران العام القديمة إلا أن الاعتماد عليه دون تفصيل يعاني من أخطاء منهجية لأنه يفترض أن كل مقاومة الصفيحة المسطحة تقابل معامل مقاومة يساوي $1.0$ بينما يختلف معامل مقاومة الصفيحة الموازية والعمودية على الجريان جوهرياً.</p>`,
    },
    {
      type: 'table',
      caption: 'الجدول 16-1: فئات نماذج المقاومة الثلاث (Three Fidelity Classes of Drag Models) ومكونات المقاومة الأساسية',
      headers: [
        'فئة النموذج (Model Class)',
        'المعادلة الرياضية (Mathematical Form)',
        'المميزات والقيود الهندسية (Strengths & Limitations)',
        'الاستخدام التصميمي الأمثل',
      ],
      rows: [
        [
          'الفئة 3: النموذج التربيعي المبسط (Class 3 Simplified)',
          '$C_D = C_{D_{\\min}} + k C_L^2$',
          'سريع للغاية؛ يفترض أن أدنى مقاومة تقع عند $C_L = 0$ (دقيق للمقاطع المتماثلة، ويُبالغ في تقدير المقاومة عند الطواف للأجنحة المحدبة).',
          'التحجيم الأولي السريع وتحليل القيود (Constraint Analysis).',
        ],
        [
          'الفئة 2: النموذج التربيعي المعدل (Class 2 Adjusted)',
          '$C_D = C_{D_{\\min}} + k (C_L - C_{L_{\\min D}})^2$',
          'يعكس انزياح دلو المقاومة (Drag Bucket) للأجنحة المحدبة حيث يقع أدنى احتكاك عند $C_{L_{\\min D}} &gt; 0$ (مثلاً $0.15 - 0.35$).',
          'تصميم الأداء التفصيلي للطواف والتسلق والمدى لطائرات الطيران العام.',
        ],
        [
          'الفئة 1: النموذج المتقدم الجدولي (Class 1 Advanced)',
          '$C_D(M, C_L, \\text{Config}) = C_{D_{\\min}} + C_{D_w}(M) + \\text{Lookup}(C_L)$',
          'يلتقط عدم الخطية عند زوايا الهجوم العالية، وبداية الانهيار، والارتفاع السريع لمقاومة الموجة في العبور الصوتي، وأوضاع القلابات.',
          'محاكاة الطيران الهندسية عالية الدقة والتحليل غير الخطي للأداء.',
        ],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-drag-fundamentals-efpa',
        title: 'المعادلات الأساسية للمقاومة والقطبية التربيعية البسيطة والعدلة والسرعة المثلى (Eqs. 16-2, 16-3, 16-5, 16-8, 16-9, 16-10, 16-12)',
        tex: 'D = \\frac{1}{2}\\rho V_\\infty^2 S C_D = q_\\infty S \\left[ C_{D_{\\min}} + k\\left(C_L - C_{L_{\\min D}}\\right)^2 \\right], \\qquad f = S C_{D_{\\min}}, \\qquad C_{L_{\\text{opt,simp}}} = \\sqrt{\\frac{C_{D_{\\min}}}{k}}, \\qquad LD_{\\max,\\text{simp}} = \\frac{1}{\\sqrt{4kC_{D_{\\min}}}}',
        vars: [
          { sym: 'D', name: 'قوة المقاومة الكلية (Total Drag Force)', unit: 'N' },
          { sym: 'q_\\infty', name: 'الضغط الديناميكي (Dynamic Pressure)', unit: 'Pa' },
          { sym: 'C_{D_{\\min}}', name: 'معامل المقاومة الأدنى (Minimum Drag Coefficient)', unit: '—' },
          { sym: 'k', name: 'ثابت المقاومة المستحثة (Induced Drag Constant $1/(\\pi AR e)$)', unit: '—' },
          { sym: 'C_{L_{\\min D}}', name: 'معامل الرفع عند أدنى مقاومة (Lift Coeff. at Min Drag)', unit: '—' },
          { sym: 'f', name: 'المساحة المكافئة للصفيحة المسطحة (EFPA)', unit: 'm²' },
        ],
        note: 'عند تفعيل النموذج المعدل (Adjusted Model) بانزياح الجناح المحدب ($C_{L_{\\min D}} \\approx 0.22$)، يرتفع $C_{L_{\\text{opt}}} = \\sqrt{C_{D_{\\min}}/k + C_{L_{\\min D}}^2}$ وتتحسن نسبة $LD_{\\max}$ مقارنة بالنموذج المتماثل المبسط عند نفس $C_{D_{\\min}}$.',
        live: (ctx) => {
          const S = Math.max(ctx.config.area_m2, 0.1);
          const AR = Math.max(ctx.output.wing.ar, 0.5);
          const e = Math.max(0.55, Math.min(0.92, 1.78 * (1 - 0.045 * Math.pow(AR, 0.68)) - 0.64));
          const k = 1 / (Math.PI * AR * e);
          const cdMin = ctx.output.cd0;
          const clMinD = 0.20;
          const clOptSimp = Math.sqrt(cdMin / k);
          const ldMaxSimp = 1 / Math.sqrt(4 * k * cdMin);
          const clOptAdj = Math.sqrt(cdMin / k + clMinD * clMinD);
          const ldMaxAdj =
            1 / (Math.sqrt(4 * k * cdMin + Math.pow(2 * k * clMinD, 2)) - 2 * k * clMinD);
          const vOptMs = Math.sqrt(
            (2 * ctx.output.weights.weight_n) / (Math.max(ctx.output.atmosphere.rho, 0.05) * S * clOptSimp),
          );
          const efpaM2 = S * cdMin;
          const counts = ctx.output.cd_total * 1e4;
          return {
            substitution: `D = ${fmt(ctx.output.q_pa, 1)} × ${fmt(S, 2)} × ${fmt(ctx.output.cd_total, 4)} = ${fmtInt(ctx.output.drag_n)} N | ${fmtInt(counts)} dragcounts`,
            rows: [
              { label: 'قوة المقاومة اللحظية (Total Drag)', sym: 'D', value: fmt(ctx.output.drag_n, 1), unit: 'N', accent: 'drag' },
              { label: 'عدّات المقاومة الكلية (Total Dragcounts)', sym: '10⁴ C_D', value: fmt(counts, 1), unit: 'counts', accent: 'drag' },
              { label: 'المساحة المكافئة للصفيحة المسطحة (EFPA)', sym: 'f', value: fmt(efpaM2, 3), unit: 'm²', accent: 'accent' },
              { label: 'C_L الأمثل البسيط / المعدل (Optimum C_L)', sym: 'C_Lopt', value: `${fmt(clOptSimp, 3)} / ${fmt(clOptAdj, 3)}`, unit: '—', accent: 'lift' },
              { label: 'أقصى نسبة رفع/مقاومة بسيط/معدل (LD_max)', sym: 'LD_max', value: `${fmt(ldMaxSimp, 2)} / ${fmt(ldMaxAdj, 2)}`, unit: '—', accent: 'thrust' },
              { label: 'سرعة الطيران ذات أقل مقاومة (V_opt at L/D max)', sym: 'V_opt', value: fmt(vOptMs, 1), unit: 'm/s', accent: 'accent' },
            ],
          };
        },
      },
    },
    {
      type: 'prose',
      html: `<p>عند استقراء منحنى المقاومة لنفق الرياح أو للقطبية التربيعية ثلاثية الحدود $C_D = A C_L^2 + B C_L + C$، يرتبط معامل المقاومة المعدل مباشرة بتلك المعاملات عبر العلاقات التحويلية (Eq. 16-13): $k = A$، و$C_{L_{\\min D}} = -B / (2A)$، و$C_{D_{\\min}} = C - B^2 / (4A)$. كما يمكن حساب معامل مقاومة البروفيل الفعالة للجناح الكامل (Wing Effective $C_{D_p}$) بتكامل توزيع معامل المقاومة المقطعي على طول الباع (Spanwise Integration, Eq. 16-15):
      $$C_{D_p} = \\frac{2}{S} \\int_0^{b/2} C_d(y) c(y)\\, dy$$
      ويعالج <strong>تصحيح السبلين للزوايا العالية (High-AOA Spline Correction, Eqs. 16-18–16-19)</strong> انحراف القطبية التربيعية قرب الانهيار؛ فعند تجاوز حد الملاءمة الخطية $C_{Lm}$، نركّب دالة تربيعية بديلة $C_{D_{\\text{mod}}} = A C_L^2 + B C_L + C$ تمر بنقطة التماس $(C_{Lm}, C_{Dm})$ بنفس الميل $\\frac{dC_D}{dC_L}|_{C_{Lm}}$ وتصل عند $C_{L_{\\max}}$ إلى $C_{D_{\\text{stall}}}$ عبر نظام المصفوفة $3 \\times 3$. أما للزوايا المحيطة بدلو التدفق الصفائحي (Drag Bucket)، فيمكن استخدام كثيرات الحدود من الدرجة الرابعة (Quartic Polar) التي تتنبأ بدقة بهبوط المقاومة داخل الدلو رغم حاجتها لمزيد من النقاط التجريبية.</p>
      <p>وفي اختبارات نفق الرياح ثنائية الأبعاد، تُقاس مقاومة المقطع عبر <strong>تكامل كمية الحركة في الأثر الخلفي (Wake Momentum Integral, Eq. 16-21)</strong> باستخدام مشط أنابيب بيتوت (Wake Rake) خلف الحافة الخلفية:
      $$D' = \\int_{-h/2}^{h/2} \\rho u_e (u_i - u_e)\\, dy$$
      كما يظل الحفاظ على التدفق الصفائحي الطبيعي (NLF) مرهوناً بنعومة السطح من التموجات؛ حيث يحدد <strong>معيار كارمايكل للتموج (Carmichael’s Waviness Criterion, Eq. 16-22)</strong> نسبة الارتفاع إلى طول الموجة القصوى المسموح بها للتموج دون تسريع الانتقال الاضطرابي:
      $$\\frac{h}{\\lambda} \\le \\sqrt{\\frac{59000\\, c \\cos^2\\Lambda_{LE}}{\\lambda R_e^{1.5}}}$$
      وقد أثبتت <strong>دراسة NACA الشهيرة رقم WR-L-489</strong> على مقاتلة <strong>Seversky XP-41 / P-35</strong> عبر 18 تعديلاً متدرجاً كيف أن إزالة الأسطح البارزة وتركيب أغطية عجلات كاملة وإحكام الفجوات وإزالة هوائي الراديو وسلالم الصعود خفّض معامل المقاومة من $0.0275$ (275 عدّة) إلى $0.0166$ (166 عدّة) أي بنسبة تفوق 39%، مما رفع السرعة القصوى بمقدار $44\\text{ KTAS}$ كاملة من 252 إلى 296 عقدة!</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-wind-tunnel-quad-transform',
        title: 'تحويل قطبية نفق الرياح (A, B, C) وتصحيح السبلين للزوايا العالية ومعيار تموج كارمايكل (Eqs. 16-13, 16-19, 16-22)',
        tex: 'C_D = A C_L^2 + B C_L + C \\iff k = A,\\; C_{L_{\\min D}} = -\\frac{B}{2A},\\; C_{D_{\\min}} = C - \\frac{B^2}{4A}, \\qquad \\left(\\frac{h}{\\lambda}\\right)_{\\max} = \\sqrt{\\frac{59000\\, c\\cos^2\\Lambda_{LE}}{\\lambda R_e^{1.5}}}',
        vars: [
          { sym: 'A, B, C', name: 'معاملات القطبية ثلاثية الحدود (Polynomial Fit Coefficients)', unit: '—' },
          { sym: 'C_{L_{\\text{stall}}}', name: 'نطاق تفعيل تصحيح السبلين قرب الانهيار (High-AOA Regime)', unit: '—' },
          { sym: 'h/\\lambda', name: 'أقصى نسبة تموج سطحي مسموح به للتدفق الصفائحي (Carmichael Limit)', unit: '—' },
          { sym: 'c', name: 'وتر الجناح المتوسط (Mean Aerodynamic Chord)', unit: 'm' },
          { sym: '\\Lambda_{LE}', name: 'زاوية ارتداد الحافة الأمامية (Leading-Edge Sweep)', unit: 'deg' },
        ],
        note: 'مثال تطبيقي: لطول موجة تموج $\\lambda = 0.05\\text{ m}$ على الجناح الحالي، يحسب المؤشر الحد الأقصى المسموح لعمق التموج $h_{\\max}$ بالمليمتر للحفاظ على NLF، كما يختبر مدى قرب زاوية الهجوم الحالية من منطقة السبلين العالي.',
        live: (ctx) => {
          const mac = Math.max(ctx.output.wing.mac, 0.2);
          const rho = Math.max(ctx.output.atmosphere.rho, 0.05);
          const mu = Math.max(ctx.output.atmosphere.mu, 1e-7);
          const V = Math.max(ctx.flight.airspeed_ms, 1);
          const Re = (rho * V * mac) / mu;
          const sweepRad = (ctx.config.sweep_qc_deg * Math.PI) / 180;
          const lambdaM = 0.05;
          const hOverLambda = Math.sqrt(
            (59000 * mac * Math.pow(Math.cos(sweepRad), 2)) / (lambdaM * Math.pow(Re, 1.5)),
          );
          const hMaxMm = hOverLambda * lambdaM * 1000;
          const AR = Math.max(ctx.output.wing.ar, 0.5);
          const e = Math.max(0.55, Math.min(0.92, 1.78 * (1 - 0.045 * Math.pow(AR, 0.68)) - 0.64));
          const A = 1 / (Math.PI * AR * e);
          const clMinD = 0.20;
          const B = -2 * A * clMinD;
          const C = ctx.output.cd0 + A * clMinD * clMinD;
          const clRatio = ctx.output.cl / Math.max(ctx.derived.clMax3d, 0.5);
          const highAoaActive = clRatio > 0.72 ? 'نعم — مفعّل (Spline Zone > 0.72 C_Lmax)' : 'لا — ضمن القطبية التربيعية';
          return {
            substitution: `C_D ≈ ${fmt(A, 4)} C_L² + (${fmt(B, 4)}) C_L + ${fmt(C, 4)}`,
            rows: [
              { label: 'معامل التربيع المكافئ (Quadratic A = k)', sym: 'A', value: fmt(A, 4), unit: '—', accent: 'drag' },
              { label: 'المعامل الخطي للانزياح (Linear Shift B)', sym: 'B', value: fmt(B, 4), unit: '—', accent: 'accent' },
              { label: 'الحد الثابت عند C_L=0 (Intercept C)', sym: 'C', value: fmt(C, 4), unit: '—', accent: 'drag' },
              { label: 'نسبة التحميل إلى الانهيار (C_L / C_Lmax)', sym: 'C_L/C_Lmax', value: fmt(clRatio * 100, 1), unit: '%', accent: clRatio > 0.72 ? 'warn' : 'lift' },
              { label: 'نظام تصحيح الزوايا العالية (High-AOA Spline)', sym: 'Regime', value: highAoaActive, unit: '', accent: clRatio > 0.72 ? 'warn' : 'thrust' },
              { label: 'أقصى تموج لسطح NLF لموجة 50 مم (Carmichael h_max)', sym: 'h_max', value: fmt(hMaxMm, 3), unit: 'mm', accent: 'accent' },
            ],
          };
        },
      },
    },

    {
      type: 'heading',
      text: '16.3 تقدير مقاومة الطائرة الكاملة: الاحتكاك السطحي، الرفع، الموجة، وبناء المكونات (CDBM)',
      sub: 'من لزوجة ساذرلاند ورقم رينولدز الحدي والطبقة الحدية المختلطة، إلى معامل أوزوالد، وعلاقة كورن، وطريقة بناء مقاومة المكونات',
    },
    {
      type: 'prose',
      html: `<p>يبدأ تقدير <strong>مقاومة الاحتكاك السطحي (Skin Friction Drag, $C_{D_f}$)</strong> بحساب معامل الاحتكاك السطحي المتوسط $\\bar{C}_f$ لكل مكون من مكونات الطائرة ثم ضربه في نسبة مساحته المبللة إلى المساحة المرجعية للجناح: $C_{D_f} = \\bar{C}_f (S_{\\text{wet}}/S)$. وتُحسب اللزوجة الديناميكية للهواء عبر <strong>صيغة ساذرلاند (Sutherland’s Formula, Eq. 16-24)</strong> كدالة في درجة الحرارة المطلقة $T$ بالكلفن:</p>
      <p>$$\\mu = \\frac{1.458 \\times 10^{-6}\\, T^{1.5}}{110.4 + T}\\; [\\text{N}\\cdot\\text{s/m}^2], \\qquad \\nu = \\frac{\\mu}{\\rho}, \\qquad R_e = \\frac{\\rho V_\\infty c}{\\mu}$$</p>
      <p>وعند الطيران برقم رينولدز مرتفع، لا يستطيع الهواء تجاهل الخشونة السطحية الدقيقة؛ لذلك يُعرَّف <strong>رقم رينولدز الحدي للخشونة (Cutoff Reynolds Number, Eqs. 16-31–16-32)</strong> المعتمد على طول المكون $c$ وارتفاع الخشونة المكافئة $\\kappa$ (مثل $0.052 \\times 10^{-5}\\text{ m}$ لسطح مركب مصقول بعناية أو $0.634 \\times 10^{-5}\\text{ m}$ للطلاء المموه). فإذا تجاوز $R_e$ الفعلي قيمة $R_{e,\\text{cutoff}}$، وجب استخدام $R_{e,\\text{cutoff}}$ داخل معادلات الاحتكاك الاضطرابي:</p>
      <p>$$R_{e,\\text{cutoff,sub}} = 38.21\\left(\\frac{c}{\\kappa}\\right)^{1.053}, \\qquad R_{e,\\text{cutoff,trans/sup}} = 44.62\\left(\\frac{c}{\\kappa}\\right)^{1.053} M^{1.16}$$</p>
      <p>تتراوح حالات الجريان على الصفيحة المسطحة بين <strong>الحالة الصفائحية (Laminar)</strong> عبر حل بلازيوس $C_{f,\\text{lam}} = 1.328/\\sqrt{R_e}$ (Eq. 16-40)، و<strong>الحالة الاضطرابية (Turbulent)</strong> عبر صيغة براندتل–شليختينغ $C_{f,\\text{turb}} = 0.455/(\\log_{10} R_e)^{2.58}$ مع تصحيح الانضغاطية $(1 + 0.144 M_\\infty^2)^{-0.65}$ (Eqs. 16-43–16-44). أما عندما تكون الطبقة الحدية <strong>مختلطة (Mixed Boundary Layer)</strong> — أي صفائحية حتى نقطة الانتقال $x_{\\text{tr}}/c$ ثم اضطرابية حتى الحافة الخلفية كما في أجنحة الطيران العام النظيفة (مثل $x_{\\text{tr}}/c \\approx 0.45 - 0.50$) — فنعتمد <strong>طريقة يونغ ذات الخطوتين (Young’s Two-Step Method, Eqs. 16-69–16-70)</strong> التي تقلل معامل الاحتكاك بنحو 37% مقارنة بفرضية الطبقة الاضطرابية الكاملة!</p>`,
    },
    {
      type: 'table',
      caption: 'الجدول 16-2: قيم الخشونة السطحية المكافئة (Equivalent Surface Roughness κ) ومعادلات الاحتكاك السطحي القياسية',
      headers: [
        'نوع السطح / الحالة الفيزيائية (Surface / Regime)',
        'ارتفاع الخشونة κ أو الصيغة القياسية',
        'ملاحظات تطبيقية في تصميم الطائرات',
      ],
      rows: [
        [
          'قالب مركب مصقول (Smooth Molded Composite)',
          '$\\kappa = 0.052 \\times 10^{-5}\\text{ m}$ ($0.17 \\times 10^{-5}\\text{ ft}$)',
          'أعلى نعومة ممكنة في الطائرات الشراعية والمركبات الحديثة (مثل LS-8 وSR22).',
        ],
        [
          'صفائح معدنية مطلية أملس (Smooth Paint / Sheet Metal)',
          '$\\kappa = 0.634 \\times 10^{-5}\\text{ m}$ ($2.08 \\times 10^{-5}\\text{ ft}$)',
          'القياسي للطائرات المعدنية المطلية بإتقان ذات براشيم غاطسة (Flush Rivets).',
        ],
        [
          'طلاء مموه / ألواح معدن إنتاجية (Camouflage / Production)',
          '$\\kappa = 1.015 \\times 10^{-5}\\text{ m}$ إلى $1.52 \\times 10^{-5}\\text{ m}$',
          'يُخفض $R_{e,\\text{cutoff}}$ ويمنع استمرار التناقص الظاهري للاحتكاك عند السرعات العالية.',
        ],
        [
          'بلازيوس الصفائحي (Blasius Laminar, Eq. 16-40)',
          '$C_{f,\\text{lam}} = 1.328 / \\sqrt{R_e}$',
          'دقيق تماماً لجزء الجريان الصفائحي قبل نقطة الانتقال $x_{\\text{tr}}$.',
        ],
        [
          'براندتل–شليختينغ الاضطرابي + انضغاطية (Eqs. 16-43, 16-44)',
          '$C_{fc} = \\frac{0.455}{(\\log_{10} R_e)^{2.58}} (1 + 0.144 M_\\infty^2)^{-0.65}$',
          'المعيار الأشهر في CDBM؛ يغطي من $R_e = 10^5$ حتى $10^9$.',
        ],
        [
          'طريقة يونغ للطبقة المختلطة (Young’s Mixed BL, Eqs. 16-69–16-70)',
          '$\\frac{x_0}{c} = 36.9\\left(\\frac{x_{\\text{tr}}}{c}\\right)^{0.625} R_e^{-0.375},\\; C_f = \\frac{0.074}{R_e^{0.2}}\\left(1 - \\frac{x_{\\text{tr}}-x_0}{c}\\right)^{0.8}$',
          'تكفي للانتقال المباشر من $\\text{lam}$ إلى $\\text{turb}$ دون تكامل عددي معقد.',
        ],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-skin-friction-sutherland-re',
        title: 'لزوجة ساذرلاند، رقم رينولدز الحدي للخشونة، ومعاملات الاحتكاك الصفائحي والاضطرابي والمختلط (Eqs. 16-24, 16-27, 16-31, 16-40, 16-43, 16-69, 16-70)',
        tex: '\\mu = \\frac{1.458\\times 10^{-6} T^{1.5}}{110.4 + T}, \\qquad R_e = \\frac{\\rho V_\\infty c}{\\mu}, \\qquad R_{e,\\text{cutoff}} = 38.21\\left(\\frac{c}{\\kappa}\\right)^{1.053}, \\qquad C_{f,\\text{turb}} = \\frac{0.455}{(\\log_{10} R_{e,\\text{eff}})^{2.58}} (1+0.144M^2)^{-0.65}',
        vars: [
          { sym: '\\mu', name: 'اللزوجة الديناميكية للهواء (Dynamic Viscosity)', unit: 'N·s/m²' },
          { sym: 'R_e', name: 'رقم رينولدز لمتوسط الوتر الديناميكي (Wing MAC Reynolds Number)', unit: '—' },
          { sym: 'R_{e,\\text{cutoff}}', name: 'رقم رينولدز الحدي لسطح مركب مصقول ($\\kappa=0.52\\times 10^{-6}\\text{ m}$)', unit: '—' },
          { sym: 'C_{f,\\text{lam}}', name: 'معامل الاحتكاك الصفائحي لبلازيوس (Blasius Laminar)', unit: '—' },
          { sym: 'C_{f,\\text{turb}}', name: 'معامل الاحتكاك الاضطرابي القابل للانضغاط (Compressible Turbulent)', unit: '—' },
          { sym: 'C_{f,\\text{mix}}', name: 'معامل الاحتكاك المختلط ليونغ عند $x_{\\text{tr}}/c = 0.45$', unit: '—' },
        ],
        note: 'لاحظ كيف يقفز معامل الاحتكاك $C_f$ بنسبة تتجاوز 55% إذا تحولت الطبقة الحدية على الجناح من المختلطة ($x_{\\text{tr}}/c=0.45$) إلى اضطرابية بالكامل بسبب حشرات أو جليد أو خشونة طلاء.',
        live: (ctx) => {
          const T = Math.max(ctx.output.atmosphere.T_K, 150);
          const rho = Math.max(ctx.output.atmosphere.rho, 0.05);
          const V = Math.max(ctx.flight.airspeed_ms, 1);
          const mac = Math.max(ctx.output.wing.mac, 0.2);
          const M = ctx.output.mach;
          const mu = (1.458e-6 * Math.pow(T, 1.5)) / (110.4 + T);
          const Re = (rho * V * mac) / mu;
          const kappaSmooth = 0.52e-6;
          const kappaPaint = 6.34e-6;
          const reCutSmooth = 38.21 * Math.pow(mac / kappaSmooth, 1.053);
          const reCutPaint = 38.21 * Math.pow(mac / kappaPaint, 1.053);
          const reEff = Math.max(Math.min(Re, reCutSmooth), 1e4);
          const cfLam = 1.328 / Math.sqrt(Re);
          const comp = Math.pow(1 + 0.144 * M * M, -0.65);
          const cfTurb = (0.455 / Math.pow(Math.log10(reEff), 2.58)) * comp;
          const xtr = 0.45;
          const x0 = 36.9 * Math.pow(xtr, 0.625) * Math.pow(Re, -0.375);
          const cfMixed = (0.074 / Math.pow(Re, 0.2)) * Math.pow(Math.max(1 - (xtr - x0), 0.05), 0.8) * comp;
          const cdfWingCounts = cfMixed * 2.04 * 1e4;
          return {
            substitution: `Re = ${fmt(Re / 1e6, 2)}×10⁶ | Cutoff (Paint) = ${fmt(reCutPaint / 1e6, 2)}×10⁶ | C_f(mix 45%) = ${fmt(cfMixed, 5)}`,
            rows: [
              { label: 'لزوجة ساذرلاند الديناميكية (Viscosity μ)', sym: 'μ', value: (mu * 1e5).toFixed(3), unit: '×10⁻⁵ N·s/m²', accent: 'accent' },
              { label: 'رقم رينولدز لمتوسط الوتر (Wing MAC Re)', sym: 'Re', value: fmt(Re / 1e6, 2), unit: '×10⁶', accent: 'accent' },
              { label: 'حد الخشونة للطلاء القياسي (Paint Cutoff Re)', sym: 'Re_cut', value: fmt(reCutPaint / 1e6, 2), unit: '×10⁶', accent: Re > reCutPaint ? 'warn' : 'thrust' },
              { label: 'الاحتكاك الصفائحي الصافي (Blasius C_f,lam)', sym: 'C_f,lam', value: fmt(cfLam, 5), unit: '—', accent: 'thrust' },
              { label: 'الاحتكاك المختلط 45% NLF (Young C_f,mix)', sym: 'C_f,mix', value: fmt(cfMixed, 5), unit: '—', accent: 'lift' },
              { label: 'الاحتكاك الاضطرابي الكامل (Prandtl-Schlichting)', sym: 'C_f,turb', value: fmt(cfTurb, 5), unit: '—', accent: 'drag' },
              { label: 'احتكاك الجناح بعدّات المقاومة (Wing C_Df ≈ 2.04 C_f)', sym: 'C_Df,w', value: fmt(cdfWingCounts, 1), unit: 'counts', accent: 'drag' },
            ],
          };
        },
      },
    },

    {
      type: 'lab',
      title: 'المختبر التفاعلي 16-1: تشريح الشكل والاحتكاك السطحي ومعامل النحافة (Form Factor & Wetted Area Lab)',
      intro: 'حرّك أبعاد جسم الطائرة ($l, d$) وسمك الجناح ($t/c$) ومساحة الجناح ($S$) لتراقب كيف يتنافس الاحتكاك السطحي في المساحة المبللة الكبيرة مع مقاومة الضغط الناتجة عن الامتلاء (Fineness Ratio $f=l/d$) على معامل $C_{D_0}$ وعدد عدّات المقاومة.',
      params: [
        { key: 'fuselage_length_m', label: 'طول جسم الطائرة (Fuselage Length)', symbol: 'l', unit: 'm', min: 5.0, max: 14.0, step: 0.2, decimals: 1 },
        { key: 'fuselage_diameter_m', label: 'قطر جسم الطائرة (Fuselage Diameter)', symbol: 'd', unit: 'm', min: 0.8, max: 2.2, step: 0.05, decimals: 2 },
        { key: 'thickness_ratio', label: 'نسبة سمك الجناح للوتر (Thickness Ratio)', symbol: 't/c', unit: '—', min: 0.08, max: 0.21, step: 0.01, decimals: 2 },
        { key: 'area_m2', label: 'مساحة الجناح المرجعية (Wing Reference Area)', symbol: 'S', unit: 'm²', min: 8.0, max: 28.0, step: 0.5, decimals: 1 },
      ],
      note: 'لاحظ أن معامل نحافة الجسم الأمثل $f = l/d$ رياضياً في معادلة Raymer/Nicolai يقارب $2.58$، لكن عملياً في الطيران العام يقع بين $5.5$ و$8.5$ بسبب متطلبات المقصورة والذراع الذيلية.',
    },
    {
      type: 'results',
      title: 'مخرجات التشريح الفيزيائي للمقاومة الطفيلية والقطبية',
      metrics: [
        {
          label: 'معامل نحافة الجسم (Fineness Ratio l/d)',
          symbol: 'l/d',
          unit: '—',
          digits: 2,
          accent: 'accent',
          value: (ctx) => ctx.config.fuselage_length_m / Math.max(ctx.config.fuselage_diameter_m, 0.2),
        },
        {
          label: 'معامل المقاومة الصفري الكلي (Zero-Lift C_D0)',
          symbol: 'C_D0',
          unit: '—',
          digits: 4,
          accent: 'drag',
          value: (ctx) => ctx.output.cd0,
        },
        {
          label: 'عدّات المقاومة الصفرية (Zero-Lift Dragcounts)',
          symbol: '10⁴ C_D0',
          unit: 'counts',
          digits: 1,
          accent: 'drag',
          value: (ctx) => ctx.output.cd0 * 1e4,
        },
        {
          label: 'نسبة الرفع إلى المقاومة الحالية (L/D)',
          symbol: 'L/D',
          unit: '—',
          digits: 2,
          accent: 'thrust',
          value: (ctx) => ctx.output.ld_ratio,
        },
      ],
    },
    {
      type: 'chart',
      chart: 'dragPolar',
      title: 'الرسم البياني 16-1: منحنى قطبية المقاومة الحي (Live Drag Polar: C_L vs C_D)',
      caption: 'راقب كيف يرتفع القوس الكلي نحو اليمين عند زيادة $t/c$ أو قطر الجسم، وكيف ينخفض $C_{D_0}$ عند تنحيف الجناح وزيادة الانسيابية.',
    },

    {
      type: 'prose',
      html: `<p>ننتقل الآن إلى المكون الثاني الأكبر للمقاومة أثناء الطيران البطيء والتسلق: <strong>المقاومة المستحثة بالرفع (Lift-Induced Drag, $C_{D_i}$)</strong>. فعندما يولّد جناح ذو باع محدود $b$ قوة رفع $L$، ينساب الهواء عالي الضغط من أسفل الطرف نحو الأعلى مشكّلاً دوامات طرفية تُحرّض هبوطاً سفلياً (Downwash, $w$) بزاوية مستحثة $\\alpha_i = C_L / (\\pi AR)$. ويُثبت التكامل الأساسي لقوة المقاومة المستحثة حقيقة تصميمية جوهرية (Eq. 16-80):</p>
      <p>$$D_i = q_\\infty S C_{D_i} = \\frac{L^2}{\\pi b^2 e\\, q_\\infty} \\approx \\frac{W^2}{\\pi b^2 e\\, q_\\infty}$$</p>
      <p><strong>إن الباع $b$ وليس الوتر ولا مساحة الجناح هو الذي يحكم المقاومة المستحثة عند وزن وسرعة معينين!</strong> ولهذا تشتهر الطائرات الشراعية وطائرات الاستطلاع على ارتفاعات عالية بأجنحتها الطويلة النحيلة. وفي التقدير الهندسي، توجد ست طرق متكاملة لحساب $C_{D_i}$:
      (1) تكامل جلاورت–هيوبر (Glauert–Hueber Integral) لتوزيع السيركوليشن؛
      (2) المعادلة التربيعية $k C_L^2$ حيث $k = 1/(\\pi AR e)$؛
      (3) النموذج المعدل $k (C_L - C_{L_{\\min D}})^2$؛
      (4) نظرية خط الرفع لبـراندتل (Lifting-Line Theory, Eq. 16-90) باستخدام عامل التصحيح غير الإهليلجي $\\delta$: $C_{D_i} = \\frac{C_L^2}{\\pi AR}(1 + \\delta)$ بحيث $e = 1/(1 + \\delta)$؛
      (5) تكامل مستوى تريفتز (Trefftz Plane, Eq. 16-91)؛
      (6) معامل الكفاءة $e$ التجريبي. كما يجب إدخال تصحيحات شكل الطرف لهورنر (Hoerner Wingtip $\\Delta AR$، حيث يخفض الطرف الدائري الباع الفعال بمقدار $\\Delta AR = -0.20$ بينما يضيف الطرف المربع المقطوع $+0.04$ وتضيف الزعانف الطرفية Winglets زيادة افتراضية معتبرة)، وكذلك <strong>تصحيح الالتواء المغسول (Washout Increment, Eq. 16-92)</strong>: $\\Delta C_{D_{i\\phi}} = 0.00004 (\\phi_{\\text{tip}} - \\phi_{\\text{MGC}})$، و<strong>تأثير الأرض (Ground Effect)</strong> عند الإقلاع والهبوط.</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-induced-drag-span-loading',
        title: 'الهبوط السفلي (Downwash)، زاوية الرفع المستحثة، ومعادلة باع الجناح وتصحيح هورنر للطرف (Eqs. 16-6, 16-75–16-80, 16-86–16-90)',
        tex: 'w = \\frac{2 C_L V_\\infty}{\\pi AR}, \\qquad \\alpha_i = \\frac{C_L}{\\pi AR}, \\qquad D_i = \\frac{W^2}{\\pi b^2 e\\, q_\\infty}, \\qquad C_{D_i} = \\frac{C_L^2}{\\pi AR_e}, \\qquad AR_e = (AR + \\Delta AR_{\\text{tip}}) e',
        vars: [
          { sym: 'w', name: 'سرعة الهبوط السفلي خلف الجناح (Downwash Velocity)', unit: 'm/s' },
          { sym: '\\alpha_i', name: 'زاوية الهجوم المستحثة (Induced Angle of Attack)', unit: 'deg' },
          { sym: 'b', name: 'باع الجناح الهندسي (Geometric Wingspan)', unit: 'm' },
          { sym: 'e', name: 'معامل كفاءة الباع لأوزوالد (Oswald Span Efficiency)', unit: '—' },
          { sym: 'AR_e', name: 'نسبة الباع الفعالة مع تصحيح الطرف (Effective Aspect Ratio)', unit: '—' },
          { sym: 'D_i', name: 'قوة المقاومة المستحثة (Lift-Induced Drag Force)', unit: 'N' },
        ],
        note: 'تجربة ذهنية مهمة: قارن بين قيمة $D_i$ الناتجة عن $C_L$ الحالي وقيمتها عند فرضية الجناح المستقيم ذي الطرف المربع ($\\Delta AR=+0.04$) مقابل الطرف الدائري ($\\Delta AR=-0.20$).',
        live: (ctx) => {
          const AR = Math.max(ctx.output.wing.ar, 0.5);
          const V = Math.max(ctx.flight.airspeed_ms, 1);
          const cl = ctx.output.cl;
          const e = Math.max(0.55, Math.min(0.92, 1.78 * (1 - 0.045 * Math.pow(AR, 0.68)) - 0.64));
          const wMs = (2 * cl * V) / (Math.PI * AR);
          const alphaIDeg = ((cl / (Math.PI * AR)) * 180) / Math.PI;
          const b = Math.max(ctx.config.span_m, 1);
          const q = Math.max(ctx.output.q_pa, 1);
          const diWeightN = (ctx.output.weights.weight_n * ctx.output.weights.weight_n) / (Math.PI * b * b * e * q);
          const diCurrentN = q * ctx.config.area_m2 * ctx.output.cdi;
          const arEffSquare = (AR + 0.04) * e;
          const arEffRound = Math.max(AR - 0.2, 0.5) * e;
          const cdiSharePct = (ctx.output.cdi / Math.max(ctx.output.cd_total, 1e-5)) * 100;
          return {
            substitution: `D_i(steady W) = ${fmtInt(ctx.output.weights.weight_n)}² / (π · ${fmt(b, 2)}² · ${fmt(e, 3)} · ${fmtInt(q)}) = ${fmtInt(diWeightN)} N`,
            rows: [
              { label: 'سرعة الهبوط السفلي (Downwash w)', sym: 'w', value: fmt(wMs, 2), unit: 'm/s', accent: 'lift' },
              { label: 'زاوية الانحراف المستحثة (Induced AOA)', sym: 'α_i', value: fmt(alphaIDeg, 2), unit: 'deg', accent: 'accent' },
              { label: 'كفاءة الباع لأوزوالد / نسبة الباع الفعالة', sym: 'e / AR_e', value: `${fmt(e, 3)} / ${fmt(AR * e, 2)}`, unit: '—', accent: 'thrust' },
              { label: 'حصة المقاومة المستحثة من الكلي (C_Di Share)', sym: 'C_Di/C_D', value: fmt(cdiSharePct, 1), unit: '%', accent: 'drag' },
              { label: 'المقاومة المستحثة في الطيران اللحظي (D_i)', sym: 'D_i', value: fmt(diCurrentN, 1), unit: 'N', accent: 'drag' },
              { label: 'تأثير طرف هويرنر مربع / دائري على AR_e', sym: 'AR_tip', value: `${fmt(arEffSquare, 2)} / ${fmt(arEffRound, 2)}`, unit: '—', accent: 'accent' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي 16-2: مختبر تحميل الباع والمقاومة المستحثة وتوزيع الرفع (Span Loading & Induced Drag Lab)',
      intro: 'غيّر باع الجناح ($b$) ونسبة الاستدقاق ($\\lambda$) والحمولة ($m_{\\text{pay}}$) وزاوية الهجوم ($\\alpha$) لترى كيف يتحكم الباع في كبح المقاومة المستحثة مقارنة بتأثير الوزن الإضافي وتقارب توزيع الرفع نحو القطع الناقص المثالي.',
      params: [
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 7.0, max: 20.0, step: 0.25, decimals: 2 },
        { key: 'taper_ratio', label: 'نسبة الاستدقاق (Taper Ratio)', symbol: 'λ', unit: '—', min: 0.25, max: 1.0, step: 0.05, decimals: 2 },
        { key: 'payload_mass_kg', label: 'كتلة الحمولة (Payload Mass)', symbol: 'm_pay', unit: 'kg', min: 50, max: 600, step: 25, decimals: 0 },
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: 'α', unit: 'deg', min: -2.0, max: 12.0, step: 0.5, decimals: 1 },
      ],
      note: 'زيادة الباع ترفع $AR$ وتخفض $C_{D_i}$ تربيعياً، لكن ضريبة الوزن الهيكلي للجناح في حلال الوزن قد توازن المكسب عند بواع مفرطة الطول.',
    },
    {
      type: 'results',
      title: 'مخرجات المقاومة المستحثة وتوازن الرفع والمقاومة',
      metrics: [
        {
          label: 'نسبة الباع الهندسية (Aspect Ratio)',
          symbol: 'AR',
          unit: '—',
          digits: 2,
          accent: 'accent',
          value: (ctx) => ctx.output.wing.ar,
        },
        {
          label: 'معامل المقاومة المستحثة (Induced C_Di)',
          symbol: 'C_Di',
          unit: '—',
          digits: 4,
          accent: 'drag',
          value: (ctx) => ctx.output.cdi,
        },
        {
          label: 'الوزن الكلي للطائرة (Total Weight)',
          symbol: 'W',
          unit: 'N',
          digits: 0,
          accent: 'weight',
          value: (ctx) => ctx.output.weights.weight_n,
        },
        {
          label: 'الرفع الكلي المحقق (Total Lift)',
          symbol: 'L',
          unit: 'N',
          digits: 0,
          accent: 'lift',
          value: (ctx) => ctx.output.lift_n,
        },
      ],
    },
    {
      type: 'chart',
      chart: 'liftDistribution',
      title: 'الرسم البياني 16-2: توزيع معامل الرفع المقطعي على طول الباع (Spanwise Lift Distribution)',
      caption: 'كلما اقترب هذا التوزيع من الشكل الإهليلجي بتعديل الاستدقاق $λ \\approx 0.45$، انخفض معامل التصحيح $δ$ ووصلت كفاءة الباع $e$ إلى ذروتها.',
    },

    {
      type: 'prose',
      html: `<p>عندما تقترب سرعة الطائرة من سرعة الصوت، يبرز المكون الثالث: <strong>مقاومة الموجة (Wave Drag, $C_{D_w}$)</strong> نتيجة تسارع التدفق فوق السطح العلوي للجناح ليصل موضعياً إلى ماخ $1.0$ عند <strong>رقم ماخ الحرج (Critical Mach Number, $M_{\\text{crit}}$)</strong> ثم تتكون صدمة عمودية عند <strong>رقم ماخ تباعد المقاومة (Drag-Divergence Mach Number, $M_{DD}$)</strong>. وتُعرِّف شركة بوينغ $M_{DD}$ بأنه الرقم الذي يبلغ عنده $C_{D_w} = 0.0020$ (20 عدّة)، بينما تعرفه دوغلاس بأنه الموضع الذي يبلغ عنده الميل $dC_{D_w}/dM = 0.10$. وتوفر <strong>نظرية الارتداد البسيطة (Simple Sweep Theory)</strong> أداة التغلب الأولى عبر خفض رقم ماخ العمودي على ربع الوتر، بينما تقدم <strong>علاقة كورن (Korn Relation, Eqs. 16-105–16-106)</strong> تنبؤاً هندسياً مباشراً لـ $M_{DD}$ و$M_{\\text{crit}}$:</p>
      <p>$$M_{DD} = \\frac{\\kappa}{\\cos\\Lambda_{\\text{eff}}} - \\frac{t/c}{\\cos^2\\Lambda_{\\text{eff}}} - \\frac{C_{LC}}{10 \\cos^3\\Lambda_{\\text{eff}}}, \\qquad M_{\\text{crit}} = M_{DD} - 0.1077$$</p>
      <p>حيث $\\kappa = 0.87$ للمقاطع التقليدية (Conventional Airfoils) و$\\kappa = 0.95$ للمقاطع فوق الحرجة (Supercritical Airfoils) مثل NASA SC(2)-0412. كما قدم <strong>ماسون (Mason, Eq. 16-107)</strong> زاوية الارتداد المثلى $\\Lambda_{\\text{opt}}$ لتحقيق $M_{DD}$ مستهدف عند سمك ومعامل رفع محددين. ولنمذجة القفزة السريعة في $C_{D_w}$ عبر مجال العبور الصوتي دون فجوات عددية، نستخدم <strong>دالة سبلين التانجنت الزائدي (Tanh Drag-Divergence Spline, Eqs. 16-108–16-110)</strong>:
      $$C_{D_w} = \\frac{\\Delta C_{D_{\\max D}}}{2} \\left[ 1 + \\tanh(A M_\\infty + B) \\right]$$
      وعند التصميم لسرعات عبر الصوت وفوق صوتية، تحكم <strong>قاعدة المساحات العابرة للصوت (Transonic Area Rule)</strong> شكل الجسم (مثل خصر الدبور "Coke-Bottle") بحيث يتبع توزيع مساحة المقطع العرضي الكلي مساراً ناعماً يضاهي <strong>جسم سيرز–هاك (Sears–Haack Body, Eq. 16-111)</strong> صاحب أقل مقاومة موجة نظرية لحجم وطول محددين.</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-wave-drag-korn-spline',
        title: 'علاقة كورن لماخ تباعد المقاومة، زاوية ماسون المثلى، وسبلين مقاومة الموجة (Eqs. 16-105–16-111)',
        tex: 'M_{DD} = \\frac{\\kappa}{\\cos\\Lambda_{\\text{eff}}} - \\frac{t/c}{\\cos^2\\Lambda_{\\text{eff}}} - \\frac{C_L}{10\\cos^3\\Lambda_{\\text{eff}}}, \\qquad M_{\\text{crit}} = M_{DD} - 0.1077, \\qquad C_{D_w} = \\frac{\\Delta C_{D_{\\max D}}}{2}\\left[1 + \\tanh(A M_\\infty + B)\\right]',
        vars: [
          { sym: 'M_{\\text{crit}}', name: 'رقم ماخ الحرج لبداية التدفق الصوتي الموضعي (Critical Mach)', unit: '—' },
          { sym: 'M_{DD}', name: 'ماخ تباعد المقاومة التقليدي / فوق الحرج (Korn M_DD)', unit: '—' },
          { sym: '\\Lambda_{\\text{eff}}', name: 'زاوية الارتداد الفعالة عند ربع الوتر (Effective Sweep)', unit: 'deg' },
          { sym: 'C_{D_w}', name: 'مقاومة الموجة عبر سبلين التانجنت الزائدي (Tanh Wave Drag)', unit: '—' },
          { sym: 'D_{w,\\text{SH}}', name: 'مقاومة الموجة النظرية لجسم سيرز–هاك عند الأبعاد الحالية (Sears-Haack)', unit: 'N' },
        ],
        note: 'في طائرات المكبس عند ماخ $0.20 - 0.35$ تكون $C_{D_w} \\approx 0$، لكن عند رفع السرعة أو تقليص $M_{DD}$ في المختبر التالي يرتفع منحنى الموجة بشكل أسي فور تجاوز $M_{\\text{crit}}$.',
        live: (ctx) => {
          const M = ctx.output.mach;
          const sweepRad = (ctx.config.sweep_qc_deg * Math.PI) / 180;
          const cosL = Math.max(Math.cos(sweepRad), 0.5);
          const tc = ctx.config.thickness_ratio;
          const cl = Math.max(ctx.output.cl, 0);
          const mddConv = 0.87 / cosL - tc / (cosL * cosL) - cl / (10 * Math.pow(cosL, 3));
          const mddSuper = 0.95 / cosL - tc / (cosL * cosL) - cl / (10 * Math.pow(cosL, 3));
          const mCrit = mddConv - 0.1077;
          const deltaMaxD = 0.085;
          const A = 22.8;
          const B = -A * (mddConv + 0.075);
          const cdw = 0.5 * deltaMaxD * (1 + Math.tanh(A * M + B));
          const Rmax = ctx.config.fuselage_diameter_m / 2;
          const Lfus = Math.max(ctx.config.fuselage_length_m, 1);
          const dwSearsHaackN = ctx.output.q_pa * ((9 * Math.pow(Math.PI, 3) * Math.pow(Rmax, 4)) / (2 * Lfus * Lfus));
          return {
            substitution: `M_∞ = ${fmt(M, 3)} vs M_crit = ${fmt(mCrit, 3)} & M_DD = ${fmt(mddConv, 3)}`,
            rows: [
              { label: 'رقم ماخ الطيران الحالي (Current Flight Mach)', sym: 'M_∞', value: fmt(M, 3), unit: '—', accent: M > mCrit ? 'warn' : 'accent' },
              { label: 'ماخ الحرج لبدء الصدمة الموضعية (Critical Mach)', sym: 'M_crit', value: fmt(mCrit, 3), unit: '—', accent: 'accent' },
              { label: 'ماخ التباعد: تقليدي / فوق حرج (Korn M_DD)', sym: 'M_DD', value: `${fmt(mddConv, 3)} / ${fmt(mddSuper, 3)}`, unit: '—', accent: 'thrust' },
              { label: 'مقاومة الموجة بسبلين Tanh (Wave Drag C_Dw)', sym: 'C_Dw', value: fmt(cdw * 1e4, 2), unit: 'counts', accent: cdw > 0.0005 ? 'danger' : 'drag' },
              { label: 'مرجع سيرز–هاك الموضعي لو كان فوق صوتي (Sears-Haack)', sym: 'D_SH', value: fmt(dwSearsHaackN, 1), unit: 'N', accent: 'accent' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي 16-3: مختبر الانضغاطية والارتداد والارتفاع ورينولدز (Compressibility, Sweep & Altitude Lab)',
      intro: 'ارفع سرعة الطيران ($V$) والارتفاع ($h$) وزاوية الارتداد ($\\Lambda_{c/4}$) لمراقبة انخفاض كثافة الهواء $\\rho$ ورقم رينولدز $Re$ مقابل اقتراب الطائرة من رقم ماخ الحرج $M_{\\text{crit}}$.',
      params: [
        { key: 'airspeed_ms', label: 'السرعة الجوية الحقيقية (True Airspeed)', symbol: 'V_∞', unit: 'm/s', min: 30, max: 150, step: 2, decimals: 0 },
        { key: 'altitude_m', label: 'ارتفاع الطيران (Altitude)', symbol: 'h', unit: 'm', min: 0, max: 12000, step: 250, decimals: 0 },
        { key: 'sweep_qc_deg', label: 'زاوية ارتداد ربع الوتر (Quarter-Chord Sweep)', symbol: 'Λ_c/4', unit: 'deg', min: 0, max: 40, step: 1, decimals: 0 },
        { key: 'max_thickness_loc', label: 'موقع أقصى سمك للوتر (Max Thickness Loc)', symbol: '(x/c)_m', unit: '—', min: 0.2, max: 0.48, step: 0.02, decimals: 2 },
      ],
      note: 'ترتفع الكفاءة الانضغاطية بتأخير موقع أقصى سمك $(x/c)_m$ نحو الخلف ($0.38 - 0.45$) مع تراجع طفيف في الكثافة عند الارتفاعات العالية يقلل مقاومة الطواف.',
    },
    {
      type: 'chart',
      chart: 'atmosphere',
      title: 'الرسم البياني 16-3: التغير الجوي في الكثافة وسرعة الصوت واللزوجة عبر الارتفاعات (ISA Atmosphere Profile)',
      caption: 'انخفاض الضغط والكثافة مع الارتفاع يسمح بالطيران بسرعة حقيقية $V_\\infty$ أكبر عند نفس الضغط الديناميكي $q_\\infty$ ونفس المقاومة.',
    },

    {
      type: 'prose',
      html: `<p>نصل الآن إلى القلب الهندسي التطبيقي للفصل: كيف نجمع مقاومة الطائرة الكاملة؟ يقدم المؤلف طريقتين رئيسيتين:
      أولاً: <strong>طريقة التقدير السريع للمقاومة (Rapid Drag Estimation Method, RDEM, Eq. 16-114)</strong> المعتمدة على مقارنة المساحات المبللة المكافئة لطائرات مماثلة من قواعد البيانات التاريخية، حيث $C_{D_{\\min}} = (f/S + \\Delta C_{D_{\\min}})\\, k_{\\text{crud}}$.
      ثانياً: <strong>طريقة بناء مقاومة المكونات (Component Drag Buildup Method, CDBM, Eq. 16-122)</strong> وهي المعيار الذهبي في الصناعة التي تفكك الطائرة إلى أجزائها (جناح، جسم، ذيل أفقي، ذيل عمودي، حواضن محركات Nacelles، إلخ) وتحسب لكل جزء مساحة سطحه المبللة $S_{\\text{wet}_j}$ (المقدرة هندسياً عبر صيغ تقريبية مثل $S_{\\text{wet,wing}} \\approx 2 S_{\\text{exp}}[1 + 0.25(t/c)]$ وصيغ الجسم من محيط المقاطع)، ثم تضرب احتكاكه الصفائحي/المختلط/الاضطرابي في <strong>معامل الشكل (Form Factor, $FF_j$)</strong> لتغطية مقاومة الضغط والانفصال السطحي للسمك، وفي <strong>معامل التداخل (Interference Factor, $IF_j$)</strong> لتغطية تفاعل الطبقات الحدية عند تقاطع الأسطح (مثل وصلة الجناح بالجسم):</p>
      <p>$$C_{D_{\\min}} = \\left( C_{D_{\\text{misc}}} + \\frac{1}{S} \\sum_{j=1}^{N} \\bar{C}_{f_j} \\, FF_j \\, S_{\\text{wet}_j} \\, IF_j \\right) k_{\\text{crud}}$$</p>
      <p>يُستخدم في <strong>CDBM</strong> مجموعة من صيغ معامل الشكل المعتمدة؛ فالجناح والذيل يأخذان معادلة <strong>نيكولاي/رايمر (Nicolai/Raymer Wing FF, Eq. 16-127)</strong> أو <strong>تورنبيك (Torenbeek, Eq. 16-125)</strong>:
      $$FF_{\\text{wing,Raymer}} = \\left[ 1 + \\frac{0.6}{(x/c)_m}\\left(\\frac{t}{c}\\right) + 100\\left(\\frac{t}{c}\\right)^4 \\right] \\left[ 1.34 M^{0.18} (\\cos\\Lambda_m)^{0.28} \\right]$$
      بينما يعتمد الجسم ذو نسبة النحافة $f = l/d$ على معادلة <strong>رايمر/نيكولاي/روسكام (Fuselage FF, Eq. 16-135)</strong>:
      $$FF_{\\text{fuse}} = 1 + \\frac{60}{f^3} + \\frac{f}{400}$$
      وفي <strong>المثال التطبيقي 16-11 و16-22 لطائرة Cirrus SR22</strong>، حققت طريقة CDBM من المكونات النظيفة $0.01217$ وبعد إضافة المقاومة المتنوعة $0.00744$ وعامل التلوث التصنيعي $k_{\\text{crud}} = 1.25$ أعطت تنبؤاً نهائياً يبلغ $C_{D_{\\min}} = 0.02495$ أي ما يعادل **98.2%** من القيمة الحقيقية المقاسة باختبار الطيران ($0.02541$)!</p>`,
    },
    {
      type: 'table',
      caption: 'الجدول 16-3: ملخص معاملات الشكل (Form Factors FF) ومعاملات التداخل (Interference Factors IF, Table 16-12)',
      headers: [
        'المكون / التكوين الهندسي (Component / Configuration)',
        'معادلة معامل الشكل أو قيمة معامل التداخل (FF / IF Formula)',
        'الأساس الفيزيائي والملاحظات التصميمية',
      ],
      rows: [
        [
          'الجناح والذيل — تورنبيك (Wing/Tail Torenbeek, Eq. 16-125)',
          '$FF = 1 + 2.7(t/c) + 100(t/c)^4$',
          'بسيط ودقيق لأجنحة الطيران العام منخفضة السرعة غير المرتدة.',
        ],
        [
          'الجناح والذيل — رايمر/نيكولاي (Wing/Tail Raymer, Eq. 16-127)',
          '$FF = \\left[1 + \\frac{0.6}{(x/c)_m}(t/c) + 100(t/c)^4\\right]\\cdot 1.34 M^{0.18}(\\cos\\Lambda_m)^{0.28}$',
          'يُدخل موقع أقصى سمك $(x/c)_m$ وتأثير الماخ والارتداد (تجنبه عند $M &lt; 0.25$ إذا انخفض عامل الماخ دون $1.0$).',
        ],
        [
          'جسم الطائرة — رايمر/روسكام (Fuselage FF, Eq. 16-135)',
          '$FF = 1 + \\frac{60}{f^3} + \\frac{f}{400}, \\quad f = \\frac{l}{d}$',
          'قيمته المثلى عند $f \\approx 2.58$، ويرتفع سريعاً للأجسام القصيرة السمينة بسبب الانفصال الخلفي.',
        ],
        [
          'حاضنة المحرك (Nacelle FF, Eq. 16-140)',
          '$FF = 1 + \\frac{0.35}{f}$',
          'تُحسب بنفس مبدأ نحافة الأجسام الانسيابية.',
        ],
        [
          'تداخل جناح–جسم مصمم بفيلت ممتاز (Well-Filleted Wing-Body)',
          '$IF = 1.00$',
          'الاستخدام المثالي لـ Root Fairings يزيل دوامة المفصل (Corner Vortex).',
        ],
        [
          'جناح منخفض غير مصقول الوصلة (Unfilleted Low Wing)',
          '$IF = 1.10 - 1.40$',
          'الزاوية الحادة أسفل السطح العلوي الملتوي تُضخم انفصال الجذر.',
        ],
        [
          'ذيل تقليدي / ذيل حرف T (Conventional vs T-Tail)',
          '$IF = 1.05\\text{ (Conv)} \\; / \\; 1.04\\text{ (T-Tail)}$',
          'ذيل T يبتعد عن التداخل مع الجسم لكنه يتطلب تقاطعاً عمودياً نظيفاً.',
        ],
        [
          'حاضنة مثبتة مباشرة على الجناح أو تحته (Mounted Nacelle)',
          '$IF = 1.30 - 1.50$',
          'يشتد التداخل بشدة عند لصق الحاضنة بسطح الجناح دون دعامة (Pylon).',
        ],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-cdbm-form-interference-crud',
        title: 'نموذج بناء مقاومة المكونات الحي: معاملات الشكل والتداخل والمساحة المبللة و25% CRUD (Eqs. 16-116, 16-122, 16-125, 16-135)',
        tex: 'C_{D_{\\min}} = \\left( C_{D_{\\text{misc}}} + \\frac{1}{S} \\sum_{j} \\bar{C}_{f_j}\\, FF_j\\, S_{\\text{wet}_j}\\, IF_j \\right) k_{\\text{crud}}, \\qquad FF_w = 1 + 2.7\\left(\\frac{t}{c}\\right) + 100\\left(\\frac{t}{c}\\right)^4, \\qquad FF_f = 1 + \\frac{60}{f^3} + \\frac{f}{400}',
        vars: [
          { sym: 'FF_w', name: 'معامل شكل الجناح (Wing Form Factor — Torenbeek)', unit: '—' },
          { sym: 'FF_f', name: 'معامل شكل جسم الطائرة (Fuselage Form Factor)', unit: '—' },
          { sym: 'S_{\\text{wet}}', name: 'المساحة المبللة الكلية التقريبية (Total Wetted Area)', unit: 'm²' },
          { sym: 'IF', name: 'معامل التداخل المركب (Average Interference Factor)', unit: '—' },
          { sym: 'k_{\\text{crud}}', name: 'معامل التلوث والخشونة التصنيعية (CRUD Factor)', unit: '—' },
          { sym: 'C_{D_{\\min,\\text{CDBM}}}', name: 'مقاومة CDBM النظيفة + 25% CRUD', unit: '—' },
        ],
        note: 'تقارن المعادلة الحية تقدير طريقة بناء المكونات CDBM المباشر (بحساب الجناح والجسم والذيلين + 25% CRUD) مع قيمة $C_{D_0}$ التي يخرجها حلال الطائرة الحالي.',
        live: (ctx) => {
          const S = Math.max(ctx.config.area_m2, 1);
          const tc = ctx.config.thickness_ratio;
          const ffWing = 1 + 2.7 * tc + 100 * Math.pow(tc, 4);
          const Lf = Math.max(ctx.config.fuselage_length_m, 1);
          const Df = Math.max(ctx.config.fuselage_diameter_m, 0.3);
          const f = Lf / Df;
          const ffFuse = 1 + 60 / Math.pow(f, 3) + f / 400;
          const ffTail = 1 + 2.7 * ctx.config.h_tc_ratio + 100 * Math.pow(ctx.config.h_tc_ratio, 4);

          const swetWing = 2 * Math.max(S - Df * ctx.output.wing.c_r * 0.7, S * 0.85) * (1 + 0.25 * tc);
          const swetFuse = Math.PI * Df * Lf * (1 - 2 / Math.max(f, 2.5)) * 0.92;
          const swetTail = 2 * (ctx.config.h_area_m2 + ctx.config.v_area_m2) * 1.03;
          const swetTotal = swetWing + swetFuse + swetTail;

          const rho = Math.max(ctx.output.atmosphere.rho, 0.05);
          const mu = Math.max(ctx.output.atmosphere.mu, 1e-7);
          const V = Math.max(ctx.flight.airspeed_ms, 1);
          const M = ctx.output.mach;
          const comp = Math.pow(1 + 0.144 * M * M, -0.65);

          const ReW = Math.max((rho * V * ctx.output.wing.mac) / mu, 5e4);
          const x0 = 36.9 * Math.pow(0.45, 0.625) * Math.pow(ReW, -0.375);
          const cfW = (0.074 / Math.pow(ReW, 0.2)) * Math.pow(Math.max(1 - (0.45 - x0), 0.1), 0.8) * comp;

          const ReF = Math.max((rho * V * Lf) / mu, 1e5);
          const cfF = (0.455 / Math.pow(Math.log10(ReF), 2.58)) * comp;

          const ReT = Math.max((rho * V * Math.sqrt(ctx.config.h_area_m2 / 4)) / mu, 5e4);
          const cfT = (0.455 / Math.pow(Math.log10(ReT), 2.58)) * comp;

          const cdClean = (cfW * ffWing * swetWing * 1.04 + cfF * ffFuse * swetFuse * 1.0 + cfT * ffTail * swetTail * 1.05) / S;
          const cdGearMisc = ctx.config.retractable_gear ? 0.0018 : 0.0048;
          const cdCdbmCrud = (cdClean + cdGearMisc) * 1.25;
          return {
            substitution: `S_wet = ${fmt(swetTotal, 1)} m² (${fmt(swetTotal / S, 2)}×S) | Clean = ${fmtInt(cdClean * 1e4)} cts + Misc → ${fmtInt(cdCdbmCrud * 1e4)} cts`,
            rows: [
              { label: 'معامل شكل الجناح (Wing Form Factor)', sym: 'FF_w', value: fmt(ffWing, 3), unit: '—', accent: 'accent' },
              { label: 'نحافة الجسم / معامل شكله (f / FF_f)', sym: 'f / FF_f', value: `${fmt(f, 2)} / ${fmt(ffFuse, 3)}`, unit: '—', accent: 'accent' },
              { label: 'المساحة المبللة الكلية ونسبتها لـ S', sym: 'S_wet / S', value: `${fmt(swetTotal, 1)} m² (${fmt(swetTotal / S, 2)}×)`, unit: '', accent: 'lift' },
              { label: 'مقاومة المكونات النظيفة بدون إضافات', sym: 'C_D,clean', value: fmt(cdClean * 1e4, 1), unit: 'counts', accent: 'thrust' },
              { label: 'تقدير CDBM النهائي مع +25% CRUD', sym: 'C_D,CDBM', value: fmt(cdCdbmCrud, 4), unit: `(${fmtInt(cdCdbmCrud * 1e4)} cts)`, accent: 'drag' },
              { label: 'مقاومة الصفر في حلال الطائرة (Solver C_D0)', sym: 'C_D0', value: fmt(ctx.output.cd0, 4), unit: `(${fmtInt(ctx.output.cd0 * 1e4)} cts)`, accent: 'drag' },
            ],
          };
        },
      },
    },

    {
      type: 'heading',
      text: '16.4 المقاومة الإضافية والمتنوعة (Miscellaneous & Additive Drag) واستقراء اختبارات الطيران (Postdiction)',
      sub: 'مقاومة الاتزان والتبريد والعجلات والقلابات والمظلات ودوران المروحة التلقائي، ومقارنة الطائرات المرجعية',
    },
    {
      type: 'prose',
      html: `<p>تكشف الخبرة العملية أن المقاومة النظيفة للجناح والجسم والذيل لا تمثل إلا نصف المقاومة الطفيلية في العديد من طائرات الطيران العام؛ أما النصف الآخر فيُعزى إلى <strong>المقاومة الإضافية والمتنوعة ($C_{D_{\\text{misc}}}$)</strong>. ولتحويل أي معامل مقاومة مساحته المرجعية خاصة $S_S$ إلى مساحة الجناح $S$ نضرب دائماً في $S_S / S$ (Eq. 16-144). وأهم هذه البنود في التصميم:</p>
      <ul>
        <li><strong>مقاومة الاتزان (Trim Drag, Eqs. 16-145–16-146):</strong> تنتج عن القوة الهبوطية على الذيل الأفقي لمعادلة عزم الجناح وهامش الاستقرار، وتمثل غالباً $1\\% - 2\\%$ من المقاومة الكلية في الطواف (نحو 8 أرطال أي 35 نيوتن في SR22) وترتفع مع تقدم مركز الثقل للأمام.</li>
        <li><strong>مقاومة التبريد (Cooling Drag, Eq. 16-147):</strong> في المحركات المكبسية المبردة بالهواء تُقدر عبر فقدان كمية الحركة: $\\Delta C_{D_{\\text{cool}}} = \\frac{\\dot{m}(V_\\infty - V_e)}{q_\\infty S}$ وتكلف عادة 5 إلى 12 عدّة مقاومة (نحو 8.1 عدّة في SR22، ويمكن استعادة جزء منها بتصميم مخارج عادم جاذبة Cowl Flaps فعالة).</li>
        <li><strong>عدة الهبوط (Landing Gear, Eqs. 16-153–16-162):</strong> تمثل عدة الهبوط الثابتة عبئاً كبيراً؛ إذ تضيف إطارات الساق الرئيسية والذراع نحو $20 - 30\\text{ counts}$ حتى مع أغطية عجلات مصقولة (Wheel Fairings مثل Type A1 أو C)، وتضيع ضعف ذلك بدونها! أما عدة الهبوط القابلة للطي فتضيف مقاومة مؤقتة أثناء الفتح تُحسب بطريقة ماير وبيردسال (Mair &amp; Birdsall) أو روزكام ($+150\\text{ to }250\\text{ counts}$) مع فجوات الأبواب المفتوحة.</li>
        <li><strong>القلابات وكوابح الهواء (Flaps &amp; Spoilers, Eq. 16-167):</strong> تزيد مقاومة الجناح عند الإقلاع والهبوط وفق نوع القلاب وزاوية انحرافه ($\\Delta C_{D_{\\text{flap}}} = \\Delta_1 \\Delta_2 (S_{\\text{flap}}/S)$)، بينما تضيف صفيحة الكابح الهوائي في الطائرات الشراعية نحو 156 عدّة مقاومة فوراً.</li>
        <li><strong>دوران المروحة التلقائي أو توقفها (Windmilling vs. Stopped Propeller, Eqs. 16-171–16-175):</strong> عند تعطل المحرك وتدوير الهواء للمروحة (Windmilling) قبل ترييشها (Feathering)، قد تقفز المقاومة بمقدار $\\Delta C_{D_{\\text{windmill}}} \\approx 0.0150$ (**150 عدّة مقاومة كاملة!**) مما يدمّر نسبة $LD_{\\max}$ بمقدار الثلث في حالات الطوارئ! بينما يقلل ترييش الشفرات ($\beta \\to 90^\\circ$) أو إيقافها هذه المقاومة بأكثر من 75%.</li>
        <li><strong>الجليد ومظلة الطوارئ والبروزات (Icing, Parachutes &amp; Protuberances):</strong> تراكم الجليد يضاعف مقاومة المقطع ويهبط بـ $C_{l_{\\max}}$ من $1.32$ إلى $0.80$؛ بينما المظلة الكبحية أو مظلة CAPS الكاملة لـ SR22 تعمل بمعامل مقاومة مقارب لـ $C_D \\approx 1.50$.</li>
      </ul>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-additive-trim-cooling-gear',
        title: 'تفكيك المقاومة الإضافية: الاتزان، عدة الهبوط الثابتة/المفتوحة، ودوران المروحة العاطلة vs المريّشة (Eqs. 16-145, 16-156, 16-173–16-175)',
        tex: '\\Delta C_{D_{\\text{trim}}} \\approx \\frac{L_h^2}{\\pi AR_h S q_\\infty^2} \\propto SM^2, \\qquad \\Delta C_{D_{\\text{windmill}}} \\approx \\frac{0.10\\, N_B S_B}{S}, \\qquad \\Delta C_{D_{\\text{stopped}}} = \\frac{S_B}{S} N_B (0.1 + \\cos^2\\beta)',
        vars: [
          { sym: '\\Delta C_{D_{\\text{trim}}}', name: 'تقدير مقاومة الاتزان بدلالة هامش الاستقرار (Trim Drag)', unit: 'counts' },
          { sym: '\\Delta C_{D_{\\text{gear}}}', name: 'مقاومة عدة الهبوط في التكوين الحالي (Gear Drag)', unit: 'counts' },
          { sym: '\\Delta C_{D_{\\text{cool}}}', name: 'مقاومة التبريد النموذجية للمحرك المكبسي (Cooling Drag)', unit: 'counts' },
          { sym: '\\Delta C_{D_{\\text{wind}}}', name: 'عقوبة دوران المروحة التلقائي عند العطل (Windmilling Prop)', unit: 'counts' },
          { sym: '\\Delta C_{D_{\\text{feath}}}', name: 'مقاومة المروحة المريّشة المتوقفة عند β=85° (Feathered Prop)', unit: 'counts' },
        ],
        note: 'انتبه للأثر الدرامي لتعطل المحرك بدون ترييش (Windmilling): إضافة 150 عدّة مقاومة قد تستهلك كامل هامش التسلق الآمن في الطائرات ثنائية المحركات!',
        live: (ctx) => {
          const S = Math.max(ctx.config.area_m2, 1);
          const sm = Math.max(ctx.output.static_margin, 0.02);
          const cl = ctx.output.cl;
          const hRatio = ctx.config.h_area_m2 / S;
          const trimCounts = Math.max(0.5, 28 * sm * sm * cl * cl / Math.max(hRatio, 0.08));
          const gearCounts = ctx.config.retractable_gear ? 0 : (18 + 9.5) * (13.47 / S);
          const coolCounts = (0.00081 * (ctx.config.max_power_sl_w / 231167)) * 1e4 * (13.47 / S);
          const bladeAreaM2 = 0.095 * Math.sqrt(ctx.config.max_power_sl_w / 149140);
          const nBlades = 3;
          const windmillCounts = ((0.10 * nBlades * bladeAreaM2 * 4.5) / S) * 1e4;
          const betaFeathRad = (85 * Math.PI) / 180;
          const featheredCounts = ((bladeAreaM2 / S) * nBlades * (0.1 + Math.pow(Math.cos(betaFeathRad), 2))) * 1e4;
          const ldWindmill = ctx.output.cl / (ctx.output.cd_total + windmillCounts * 1e-4);
          return {
            substitution: `SM = ${fmt(ctx.output.static_margin * 100, 1)}% | Trim ≈ ${fmt(trimCounts, 1)} cts | Windmill ≈ ${fmt(windmillCounts, 0)} cts`,
            rows: [
              { label: 'تقدير مقاومة الاتزان بالذيل (Trim Drag)', sym: 'ΔC_D,trim', value: fmt(trimCounts, 1), unit: 'counts', accent: 'accent' },
              { label: 'مقاومة التبريد المقدّرة (Cooling Drag)', sym: 'ΔC_D,cool', value: fmt(coolCounts, 1), unit: 'counts', accent: 'drag' },
              { label: 'مقاومة عدة الهبوط الحالية (Gear Drag)', sym: 'ΔC_D,gear', value: fmt(gearCounts, 1), unit: 'counts', accent: ctx.config.retractable_gear ? 'thrust' : 'drag' },
              { label: 'عقوبة دوران المروحة العاطلة (Windmilling)', sym: 'ΔC_D,wind', value: fmt(windmillCounts, 1), unit: 'counts', accent: 'danger' },
              { label: 'مقاومة المروحة المريّشة المتوقفة (Feathered β=85°)', sym: 'ΔC_D,feath', value: fmt(featheredCounts, 1), unit: 'counts', accent: 'thrust' },
              { label: 'هبوط L/D عند دوران المروحة العاطلة', sym: '(L/D)_wind', value: `${fmt(ctx.output.ld_ratio, 1)} → ${fmt(ldWindmill, 1)}`, unit: '', accent: 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'المختبر التفاعلي 16-4: مختبر الاتزان والذيل وكفاءة الدفع مقابل المقاومة الكلية (Trim, Tail & Propulsion Margin Lab)',
      intro: 'حرّك موقع مركز الثقل ($x_{\\text{cg}}$) ومساحتي الذيل الأفقي والعمودي ($S_h, S_v$) وكفاءة المروحة ($\\eta_p$) لاستكشاف التوازن بين الاستقرار الطولي ومقاومة الاتزان واحتياطي الدفع والقدرة.',
      params: [
        { key: 'x_cg_m', label: 'موقع مركز الثقل طولياً (CG Location)', symbol: 'x_cg', unit: 'm', min: 1.8, max: 3.4, step: 0.05, decimals: 2 },
        { key: 'h_area_m2', label: 'مساحة الذيل الأفقي (Horizontal Tail Area)', symbol: 'S_h', unit: 'm²', min: 1.2, max: 4.5, step: 0.1, decimals: 1 },
        { key: 'v_area_m2', label: 'مساحة الذيل العمودي (Vertical Tail Area)', symbol: 'S_v', unit: 'm²', min: 0.8, max: 3.0, step: 0.1, decimals: 1 },
        { key: 'prop_efficiency', label: 'كفاءة المروحة (Propeller Efficiency)', symbol: 'η_p', unit: '—', min: 0.65, max: 0.90, step: 0.01, decimals: 2 },
      ],
      note: 'تقليل مساحة الذيل يخفض المساحة المبللة و$C_{D_0}$، لكنه يُزحزح النقطة المحايدة (Neutral Point) للأمام وقد يقلص هامش الاستقرار الساكن!',
    },
    {
      type: 'results',
      title: 'مخرجات التوازن بين المقاومة والاستقرار والقدرة المتاحة',
      metrics: [
        {
          label: 'هامش الاستقرار الساكن (Static Margin)',
          symbol: 'SM',
          unit: 'MAC',
          digits: 3,
          accent: 'accent',
          value: (ctx) => ctx.output.static_margin,
        },
        {
          label: 'المقاومة الكلية عند الظرف الحالي (Total Drag)',
          symbol: 'D',
          unit: 'N',
          digits: 1,
          accent: 'drag',
          value: (ctx) => ctx.output.drag_n,
        },
        {
          label: 'القدرة المطلوبة للطيران المستوي (Power Required)',
          symbol: 'P_req',
          unit: 'kW',
          digits: 1,
          accent: 'warn',
          value: (ctx) => ctx.output.p_req_w / 1000,
        },
        {
          label: 'معدل التسلق الفائض (Rate of Climb)',
          symbol: 'ROC',
          unit: 'm/s',
          digits: 2,
          accent: 'thrust',
          value: (ctx) => ctx.output.roc_ms,
        },
      ],
    },
    {
      type: 'chart',
      chart: 'forces',
      title: 'الرسم البياني 16-4: توازن القوى الأربع (Lift, Weight, Thrust, Drag) عند الظرف اللحظي',
      caption: 'مقارنة بصرية مباشرة بين قوة الدفع المتاحة عند السرعة والارتفاع الحاليين وقوة المقاومة الكلية الناتجة عن المكونات والتشغيل.',
    },

    {
      type: 'prose',
      html: `<p>بعد تحليق النموذج الأولي، ننتقل إلى <strong>الاستقراء اللاحق للمقاومة من اختبارات الطيران (Flight Test Postdiction, Section 16.5)</strong> لاستخراج القيم الفعلية لـ $C_{D_{\\min}}$ وكفاءة أوزوالد $e$:
      <ul>
        <li><strong>من أقصى نسبة انزلاق $LD_{\\max}$ (Eqs. 16-186–16-187):</strong> في الطائرات الشراعية، إذا قيس $LD_{\\max}$ عند $V_{\\text{opt}}$ يمكن عزل $C_{D_{\\min}}$ و$e$ مباشرة؛</li>
        <li><strong>من قطبية الغوص في الطائرات الشراعية (Sailplane Sink Polar $V_V$ vs. $V$, Eqs. 16-188–16-191):</strong> بقياس سرعة الغوص $V_V$ عند ثلاث سرعات طيران وتركيب سبلين تربيعي، استُخرج في المثال 16-23 لطائرة Stemme S10 معامل $C_{D_{\\min}} = 0.008283$ وكفاءة $e = 0.721$؛</li>
        <li><strong>من قدرة المحرك المكبسي في الطواف أو التسلق (Eq. 16-192):</strong> بما أن $P_{\\text{avail}} = T_{\\text{avail}} V_\\infty = \\eta_p P_{\\text{shaft}}$ في الطواف المستوي ($T_{\\text{avail}} = D$) أو بتطريح طاقة التسلق $W \\cdot \\text{ROC}$، يُستخرج معامل المقاومة الكلي و$C_{D_{\\min}}$ مباشرة:
        $$C_D = \\frac{\\eta_p P_{\\text{shaft}} - W \\cdot \\text{ROC}}{q_\\infty S V_\\infty}, \\qquad C_{D_{\\min}} = C_D - k C_L^2$$
        وبهذه المعادلة نفسها (المثالان 16-24 و16-25) استُخرجت مقاومة SR22 في الطواف $C_{D_{\\min}} = 0.02541$ وفي التسلق $0.02761$ بسبب اختلاف التبريد وانحراف جريان المروحة (Slipstream) وزاوية الهجوم.</li>
      </ul></p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-postdiction-cruise-extraction',
        title: 'استخراج المقاومة الكلية وC_Dmin والانزلاق النظري من معطيات القدرة والطيران الفعلي (Flight Test Postdiction, Eqs. 16-186, 16-192)',
        tex: 'C_{D,\\text{ext}} = \\frac{\\eta_p P_{\\text{shaft}} - W \\cdot V_V}{q_\\infty S V_\\infty}, \\qquad C_{D_{\\min,\\text{ext}}} = C_{D,\\text{ext}} - k\\left(\\frac{W}{q_\\infty S}\\right)^2',
        vars: [
          { sym: 'P_{\\text{avail}}', name: 'القدرة المتاحة الفعلية بالمحرك والمروحة ($\\eta_p P_{\\text{shaft}}$)', unit: 'kW' },
          { sym: 'W \\cdot V_V', name: 'معدل القدرة الصاعد في التسلق الحالي ($W \\cdot \\text{ROC}$)', unit: 'kW' },
          { sym: 'C_{D,\\text{ext}}', name: 'معامل المقاومة المستخرج من توازن الطاقة', unit: '—' },
          { sym: 'C_{D_{\\min,\\text{ext}}}', name: 'المقاومة الطفيلية المستخرجة بالطرح من المستحث', unit: '—' },
        ],
        note: 'في التوازن المستوي النظري تتساوى $P_{\\text{avail}} - W\\cdot\\text{ROC}$ مع $P_{\\text{req}} = D V_\\infty$، مما يؤكد اتساق معادلة الاستخراج في اختبارات الطيران!',
        live: (ctx) => {
          const S = Math.max(ctx.config.area_m2, 1);
          const q = Math.max(ctx.output.q_pa, 1);
          const V = Math.max(ctx.flight.airspeed_ms, 1);
          const W = ctx.output.weights.weight_n;
          const pAvail = ctx.output.p_avail_w;
          const pClimb = W * ctx.output.roc_ms;
          const pDragW = Math.max(pAvail - pClimb, 0);
          const cdExt = pDragW / (q * S * V);
          const clLevel = W / (q * S);
          const AR = Math.max(ctx.output.wing.ar, 0.5);
          const e = Math.max(0.55, Math.min(0.92, 1.78 * (1 - 0.045 * Math.pow(AR, 0.68)) - 0.64));
          const k = 1 / (Math.PI * AR * e);
          const cdMinExt = Math.max(cdExt - k * clLevel * clLevel, 0);
          return {
            substitution: `P_drag = (${fmt(pAvail / 1000, 1)} − ${fmt(pClimb / 1000, 1)}) kW = ${fmt(pDragW / 1000, 1)} kW`,
            rows: [
              { label: 'القدرة المتاحة من العمود والمروحة (P_avail)', sym: 'P_avail', value: fmt(pAvail / 1000, 1), unit: 'kW', accent: 'thrust' },
              { label: 'قدرة التسلق الكامنة (Climb Power W·ROC)', sym: 'W·ROC', value: fmt(pClimb / 1000, 1), unit: 'kW', accent: 'lift' },
              { label: 'القدرة المستهلكة في المقاومة (P_req)', sym: 'P_req', value: fmt(ctx.output.p_req_w / 1000, 1), unit: 'kW', accent: 'drag' },
              { label: 'معامل المقاومة المستخرج (Extracted C_D)', sym: 'C_D,ext', value: fmt(cdExt, 4), unit: `(${fmtInt(cdExt * 1e4)} cts)`, accent: 'drag' },
              { label: 'معامل C_Dmin المستخرج عند الطيران المستوي', sym: 'C_Dmin,ext', value: fmt(cdMinExt, 4), unit: `(${fmtInt(cdMinExt * 1e4)} cts)`, accent: 'accent' },
            ],
          };
        },
      },
    },
    {
      type: 'table',
      caption: 'الجدول 16-4: قيم مرجعية لمعامل المقاومة الأدنى (C_Dmin) ونسبة LD_max لطائرات شهيرة (Tables 16-21 & 16-22)',
      headers: [
        'الطائرة / الفئة (Aircraft / Category)',
        'معامل المقاومة الأدنى C_Dmin',
        'عدّات المقاومة (Dragcounts)',
        'أقصى نسبة رفع/مقاومة LD_max',
        'ملامح التصميم المؤثرة',
      ],
      rows: [
        [
          'طائرة شراعية حديثة (Rolladen-Schneider LS-8s / Stemme S-10)',
          '0.00865 – 0.00892',
          '87 – 89 counts',
          '43.0 – 51.0',
          'بواع طويلة جداً، مقاطع NLF فائقة النعومة، إغلاق تام للشقوق.',
        ],
        [
          'مقاتلة عالية النظافة (North American P-51D Mustang)',
          '0.0163',
          '163 counts',
          '14.6',
          'تأثير ميريديث لمشع التبريد (Meredith Radiator Effect) وبروفيل انسيابي.',
        ],
        [
          'نفاثة نقل تجاري (Boeing 747-100 @ M=0.80)',
          '0.0176',
          '176 counts',
          '~17.0',
          'مساحة مبللة ضخمة ترفع $Re$ وتخفض $C_f$ النوعي رغم التداخل.',
        ],
        [
          'نفاثة أعمال خفيفة (Cessna CitationJet CJ1)',
          '0.0185',
          '185 counts',
          '~16.0',
          'جسم مركب ضيق ومحركان خلفيان وعجلات قابلة للطي.',
        ],
        [
          'طيران عام بعجلات ثابتة مصقولة (Cirrus SR22)',
          '0.0254',
          '254 counts',
          '15.3',
          'هيكل مركب مصقول وأحذية عجلات متكاملة ومقطع NLF.',
        ],
        [
          'طيران عام تقليدية عالية الجناح (Cessna 172S)',
          '0.0291',
          '291 counts',
          '12.9',
          'دعامة جناح خارجية (Wing Strut)، براشيم، وهوائيات وعجلات ثابتة.',
        ],
      ],
    },

    {
      type: 'heading',
      text: 'أسئلة الفهم الهندسي والتحقق السريع (Engineering Comprehension Check)',
      sub: 'اختبر استيعابك لفيزياء المقاومة وطريقة بناء مقاومة المكونات CDBM',
    },
    {
      type: 'quiz',
      question: 'إذا تضاعف وزن الطائرة $W$ في طيران مستوٍ عند نفس السرعة والارتفاع (أي عند نفس $q_\\infty$)، فكيف تتغير قوة المقاومة المستحثة بالرفع ($D_i$) بافتراض ثبات كفاءة أوزوالد $e$ وباع الجناح $b$؟',
      options: [
        'تزداد بمقدار الضعف (2×) فقط لأن $D_i$ يتناسب خطياً مع $W$',
        'تزداد أربعة أضعاف (4×) لأن $D_i = W^2 / (\\pi b^2 e q_\\infty)$',
        'تظل ثابتة لأن الباع $b$ لم يتغير',
        'تقل إلى النصف لأن الضغط الديناميكي $q_\\infty$ يتحمل الوزن',
      ],
      answer: 1,
      explain: 'صحيح تماماً: تنص المعادلة (16-80) على أن $D_i = W^2 / (\\pi b^2 e q_\\infty)$، لذا فإن مضاعفة الوزن ترفع المقاومة المستحثة أربعة أضعاف، مما يبرز أهمية التحكم في الوزن وزيادة باع الجناح $b$.',
    },
    {
      type: 'quiz',
      question: 'ما هي القاعدة الهندسية التي تحكم علاقة رقم رينولدز الحدي للخشونة ($R_{e,\\text{cutoff}}$) بحساب الاحتكاك السطحي الاضطرابي في طريقة CDBM؟',
      options: [
        'نضرب $R_e$ الفعلي في $R_{e,\\text{cutoff}}$ لتضخيم أثر السرعة',
        'إذا تجاوز $R_e$ الفعلي قيمة $R_{e,\\text{cutoff}}$، نستخدم $R_{e,\\text{cutoff}}$ في معادلة $C_{f,\\text{turb}}$ لأن الخشونة السطحية تمنع تناقص الاحتكاك',
        'نستخدم $R_{e,\\text{cutoff}}$ فقط في الجريان الصفائحي لبلازيوس',
        'يُهمل $R_{e,\\text{cutoff}}$ دائماً في الطائرات المعدنية المطلية',
      ],
      answer: 1,
      explain: 'صحيح: عندما يصبح سمك الطبقة الفرعية اللزجة أرق من نتوءات الطلاء والخشونة $\\kappa$ ($R_e > R_{e,\\text{cutoff}}$)، يثبت معامل الاحتكاك عند القيمة المناظرة لـ $R_{e,\\text{cutoff}}$ بدلاً من التناقص المستمر نظرياً.',
    },
    {
      type: 'quiz',
      question: 'في تصميم جناح عابر للصوت وفق علاقة كورن (Korn Relation)، كيف يؤثر استبدال مقطع تقليدي ($\\kappa=0.87$) بمقطع فوق حرج ($\\kappa=0.95$) مع الحفاظ على نفس السمك والارتداد؟',
      options: [
        'يرفع رقم ماخ تباعد المقاومة $M_{DD}$ بمقدار $0.08 / \\cos\\Lambda_{\\text{eff}}$ مما يسمح بسرعة طواف أعلى دون موجة صدمة قوية',
        'يخفض $M_{DD}$ ويجبر الطائرة على تقليل زاوية الارتداد إلى الصفر',
        'يلغي المقاومة المستحثة بالكامل عند جميع السرعات',
        'يزيد الاحتكاك السطحي لبلازيوس بمقدار الضعف',
      ],
      answer: 0,
      explain: 'أحسنت: السطح العلوي المسطح نسبياً للمقاطع فوق الحرجة يرفع المعامل التكنولوجي $\\kappa$ من $0.87$ إلى $0.95$، ما يؤخر تشكل الصدمة القوية وتباعد المقاومة $M_{DD}$ بشكل ملحوظ.',
    },
    {
      type: 'quiz',
      question: 'في حساب $C_{D_{\\min}}$ لطائرة Cirrus SR22 بطريقة بناء مقاومة المكونات (CDBM)، لماذا يُضرب مجموع مقاومة المكونات النظيفة والإضافية في عامل $k_{\\text{crud}} = 1.25$؟',
      options: [
        'لتعويض أخطاء الجاذبية الأرضية أثناء التسلق',
        'لتغطية الخشونة الواقعية غير المنمذجة مثل الفجوات والبراشيم والبروزات الدقيقة وعدم انتظام التصنيع',
        'لتحويل الوحدات من النيوتن إلى الأرطال في الطيران العام',
        'لتمثيل مقاومة القلابات المفتوحة بالكامل أثناء الهبوط',
      ],
      answer: 1,
      explain: 'دقيق: عامل CRUD ($k_{\\text{crud}} \\approx 1.15 - 1.25$) يغطي التفاوتات الواقعية التي تتجاوز الأسطح الملساء المثالية، وقد أثبت مثال 16-22 تطابقاً بنسبة 98.2% مع اختبار الطيران الفعلي باستخدام $1.25$.',
    },
    {
      type: 'quiz',
      question: 'أيٌّ مما يلي يحدث لنسبة الانزلاق القصوى ($LD_{\\max}$) لطائرة ذات مروحة عند تعطل المحرك واستمرار المروحة في الدوران التلقائي (Windmilling) مقارنة بوضع الترييش (Feathering)؟',
      options: [
        'يرتفع $LD_{\\max}$ لأن المروحة الدائرة تولد رفعاً إضافياً للجناح',
        'يهبط $LD_{\\max}$ بنحو الثلث تقريباً بسبب إضافة نحو $150\\text{ counts}$ من مقاومة القرص الدوار العاطل',
        'لا يتغير $LD_{\\max}$ مطلقاً لأن المروحة تقع أمام الجسم',
        'ينخفض $C_{D_{\\min}}$ إلى الصفر عند توقف احتراق الوقود',
      ],
      answer: 1,
      explain: 'صحيح: تدور المروحة غير المريّشة كقرص مكابح هوائية يستهلك طاقة الجريان، مضيفاً نحو $0.0150$ إلى معامل المقاومة وهو ما يلتهم ثلث مدى الانزلاق الآمن!',
    },

    {
      type: 'summary',
      points: [
        '<strong>منهجية التقدير المزدوج (Prediction &amp; Postdiction):</strong> تُعد المقاومة الحقل الأشد حساسية في الديناميكا الهوائية؛ وتُقاس بوحدة عدّة المقاومة ($1\\text{ count} = 10^{-4}$)، بينما يفصل النموذج التربيعي المعدل ($C_{D_{\\min}} + k(C_L - C_{L_{\\min D}})^2$) الأجنحة المحدبة عن النموذج المتماثل المبسط.',
        '<strong>فيزياء الاحتكاك والانسيابية:</strong> يتطلب حساب $C_{D_f}$ لزوجة ساذرلاند وتحديد حد الخشونة $R_{e,\\text{cutoff}}$ واستخدام طريقة يونغ للطبقة المختلطة للحفاظ على ميزة التدفق الصفائحي الطبيعي (NLF) ضمن حد تموج كارمايكل.',
        '<strong>المستحث بالرفع والموجة:</strong> يظل باع الجناح $b$ هو السلاح الحقيقي لتقليص $D_i = W^2/(\\pi b^2 e q_\\infty)$، بينما تحكم علاقة كورن وسبلين $tanh$ وجسم سيرز–هاك قفزة مقاومة الموجة $C_{D_w}$ عند العبور الصوتي.',
        '<strong>طريقة بناء مقاومة المكونات (CDBM):</strong> تدمج $\\sum \\bar{C}_{f_j} FF_j S_{\\text{wet}_j} IF_j / S$ مع المقاومة الإضافية $C_{D_{\\text{misc}}}$ (الاتزان، التبريد، عدة الهبوط، القلابات، والمروحة) وتُضرب في $k_{\\text{crud}}$ للوصول إلى دقة تتجاوز 98% مقابل اختبارات الطيران.',
      ],
    },
  ],
};
