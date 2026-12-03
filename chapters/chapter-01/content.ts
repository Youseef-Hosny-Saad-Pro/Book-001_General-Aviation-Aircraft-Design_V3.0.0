import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt } from '../../src/systems/chapterTypes.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-01',
  number: 1,
  part: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  partLabel: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  kicker: 'الفصل الأول · عملية تصميم الطائرات (The Aircraft Design Process)',
  title: 'عملية تصميم الطائرات (The Aircraft Design Process)',
  subtitle:
    'ترجمة هندسية كاملة وشاملة لمنهجية تصميم طائرات الطيران العام (General Aviation, GA): من المتطلبات (Requirements) واللوائح (Regulations)، إلى خوارزمية التصميم المفاهيمي (Conceptual Design Algorithm) المكونة من 27 خطوة، وأدوات هندسة المشاريع (Project Engineering)، وربطها حياً بالحلّال (Solver).',
  readingMinutes: 28,
  objectives: [
    'التمييز الدقيق بين التصميم المفاهيمي (Conceptual Design) والتصميم الأولي (Preliminary Design) والتصميم التفصيلي (Detail Design) ومخرجات كل مرحلة.',
    'فهم المراحل السبع الأساسية لتطوير الطائرة، ومفاهيم تجميد الشكل الخارجي (Configuration Freeze)، وخط القالب الخارجي (Outside Mold Line, OML)، وطائرة إثبات المفهوم (Proof-of-Concept, POC).',
    'تطبيق المفاهيم العشرة الجوهرية في التصميم: تعريف المهمة (Mission Definition)، حساسية الأداء (Performance Sensitivity)، متطلبات القيادة (Handling Requirements)، سهولة التصنيع (Ease of Manufacturing)، نمو الوزن (Weight Growth)، والهندسة الرشيقة (Lean Engineering).',
    'المقارنة بين اللوائح الإلزامية (Prescriptive Regulations) والقائمة على الأداء (Performance-Based Regulations) في تعديل 14 CFR Part 23 الجديد (New Part 23) ومعايير LSA وشهادات الطيران المختلفة.',
    'تنفيذ خوارزمية التصميم المفاهيمي (Conceptual Design Algorithm) المكونة من 27 خطوة عبر مختبرات تفاعلية ومعادلات حيّة متصلة بالحلّال المشترك (Shared Solver).',
    'استخدام أدوات هندسة المشاريع (Project Engineering): مصفوفة المهام (Task Matrix)، مخططات جانت (Gantt Diagrams) وPERT، مخطط عظمة السمكة (Fishbone Diagram)، وبيت الجودة (House of Quality, HQ).',
  ],
  preset: {
    alpha_deg: 2.2,
    altitude_m: 2438.4,
    airspeed_ms: 63.0,
  },
  scene: {
    overlays: { forceVectors: true, axes: true, liftRibbon: true, cgNp: true, vlmPanels: false },
    focus: 'none',
    cameraPreset: 'perspective',
  },
  blocks: [
    /* ======================================================================
       1.1 INTRODUCTION
       ====================================================================== */
    {
      type: 'heading',
      text: '1.1 مقدمة (Introduction)',
      sub: 'تعريف الطيران العام (General Aviation, GA)، والفرق بين المصمم المفاهيمي (Conceptual Designer) والمصمم التفصيلي (Detail Designer)، ولماذا نحتاج إلى عملية تصميم منظمة.',
    },
    {
      type: 'prose',
      html: `<p>يركز هذا الكتاب على <b>التصميم المفاهيمي (Conceptual Design)</b> و<b>التصميم الأولي (Preliminary Design)</b> لطائرات <b>الطيران العام (General Aviation, GA)</b>. تُعرِّف <b>إدارة الطيران الفيدرالية (Federal Aviation Administration, FAA)</b>، وهي الجهة التنظيمية للطيران في الولايات المتحدة، طائرة الطيران العام (GA Aircraft) بأنها أي طائرة ليست مخصصة للعمليات التجارية المنتظمة (Commercial Operations) ولا للعمليات العسكرية (Military Operations). يشمل هذا التعريف طيفاً واسعاً للغاية من المركبات الجوية: بدءاً من الطائرات الشراعية (Sailplanes) والمركبات الأخف من الهواء (Lighter-than-Air Vehicles)، وصولاً إلى الطائرات النفاثة (Jet Aircraft) وحتى طائرات رجال الأعمال المدنية الأسرع من الصوت (Civilian Supersonic Business Jets).</p>
<p>يمكن أن يكون تصميم الطائرات (Airplane Design) مهمة شاقة حتى للمصممين المخضرمين. فالمشاريع الجادة تتطلب تضافر تخصصات هندسية متعددة في انسجام تام لتشكيل منتج يلائم المهمة المقصودة (Intended Mission). تخضع الطائرة الحديثة لسيل من القيود (Constraints) المفروضة لاعتبارات <b>السلامة (Safety)</b>، و<b>التكلفة (Cost)</b>، و<b>سهولة الصيانة (Maintainability)</b>، و<b>الأداء (Performance)</b>، و<b>القابلية للتسويق (Marketability)</b>؛ مما يستدعي وجود عملية فعالة تضمن التوازن المنهجي بين هذه القيود المتعارضة.</p>
<p>لفهم ما يتطلبه أن تصبح مصمم طائرات (Aircraft Designer)، يجب الفصل بوضوح بين <b>التصميم المفاهيمي (Conceptual Design)</b> و<b>التصميم التفصيلي (Detail Design)</b>:</p>
<ul>
  <li><b>المصمم المفاهيمي الفعّال (Effective Conceptual Designer):</b> يمتلك معرفة واسعة النطاق (Wide-Scope Knowledge) بالطائرة بوصفها منظومة متكاملة من الأنظمة (Collection of Systems). لا يقتصر إلمامه على الديناميكا الهوائية (Aerodynamics) والأنظمة (Systems) والهياكل (Structures) ووحدة الدفع (Powerplant) والكهرباء (Electrics) والاستقرار والتحكم (Stability and Control)، بل يمتد إلى اللوائح (Regulations) والاعتماد (Certification) والإدارة (Management) والتصنيع (Manufacturing) والصيانة (Maintenance) والتسويق (Marketing) والتمويل (Financing). لا يُشترط أن يكون خبيراً في كل مجال، لكنه يجب أن يعرف ما يكفي لاتخاذ قرارات سليمة وفهم تبعات أي توجه تصميمي — كما يوضح جو ساتر (Joe Sutter) في تصميم تكوين الجناح والمحرك لطائرة بوينج 737 (Boeing 737).</li>
  <li><b>المصمم التفصيلي الفعّال (Effective Detail Designer):</b> يمتلك معرفة عميقة ولكن ضيقة النطاق (Deep, Narrow-Scope Knowledge) بالنظام المحدد الذي يصممه، ويُعد خبيراً مرجعياً ضمن ذلك النطاق الدقيق.</li>
</ul>`,
    },
    {
      type: 'prose',
      html: `<h3>1.1.1 محتويات هذا الفصل (The Contents of This Chapter)</h3>
<ul>
  <li><b>القسم 1.2 (Section 1.2):</b> يعرض الوصف العام لعملية تصميم الطائرات وأساسياتها، والجدول الزمني النموذجي لتطوير واعتماد طائرات الطيران العام (GA).</li>
  <li><b>القسم 1.3 (Section 1.3):</b> يتناول اللوائح والاعتماد (Regulations and Certification)، بما في ذلك التعديلات الجوهرية في لائحة <code>14 CFR Part 23</code>.</li>
  <li><b>القسم 1.4 (Section 1.4):</b> يقدّم خوارزمية عملية خطوة بخطوة لقيادة المصمم خلال مرحلة التصميم المفاهيمي (Conceptual Design)، مبنية على الخبرة الصناعية الفعلية.</li>
  <li><b>القسم 1.5 (Section 1.5):</b> يشرح مسؤوليات قائد الفريق (Team Leader) وأدوات إدارة المشاريع الهندسية (Project Management Tools).</li>
  <li><b>القسم 1.6 (Section 1.6):</b> يستعرض أساليب عرض المشروع الهندسي باستخدام الرسومات والنماذج ثلاثية الأبعاد والتقارير الهندسية.</li>
</ul>
<h3>1.1.2 لماذا نحتاج إلى عملية تصميم للطائرات؟ (Why Do We Need an Aircraft Design Process?)</h3>
<p>تُصمَّم الطائرات الجديدة لتلبية دور محدد (Specific Role) أو مهمة معينة (Mission) يمليها العملاء المحتملون أو احتياجات السوق. ونظراً للتكلفة الباهظة لتطوير طائرة جديدة، يجب أن يُدار التصميم بأسلوب منظم. لا تموّل شركات تصنيع الطائرات إلا المشاريع ذات احتمالية النجاح العالية؛ وهنا تساعد <b>عملية التصميم (Design Process)</b> على تقييم الجوانب الحرجة بشكل منهجي لاكتشاف نقاط الضعف وإزالتها مبكراً — عبر الإجراءات الرياضية (Mathematical Procedures) في المرحلة المفاهيمية، ثم عبر الاختبارات المتخصصة للتكوين الديناميكي الهوائي والإنشائي والمواد وإلكترونيات الطيران (Avionics) لاحقاً.</p>
<p>قد يختلف ترتيب المهام حسب الشركة المصنعة وحجمها ونضجها، وعادةً ما يوجد <b>تداخل بين المهام (Overlap of Tasks)</b> (فقد يبدأ تصميم جسم الطائرة (Fuselage) قبل اكتمال تحجيم الجناح أو أسطح الاتزان)، ولكن الخطوات الجوهرية تبقى ثابتة في الجميع: تقدير الوزن (Weight Estimation)، تحجيم أسطح الرفع (Sizing Lifting Surfaces) وجسم الطائرة، وتقييم الأداء (Performance Assessment).</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-wing-loading-tw',
        title: 'نقطة التصميم الأولية: تحميل الجناح ونسبة الدفع إلى الوزن (Wing Loading W/S & Thrust-to-Weight T/W)',
        tex: String.raw`\frac{W}{S} \;=\; \frac{m\,g}{S}, \qquad \frac{T_{\text{avail}}}{W} \;=\; \frac{\eta\,P_{\text{avail}}}{V\,W}, \qquad \frac{P_{\text{avail}}}{W} \;=\; \frac{\eta\,P_{\text{shaft}}}{W}`,
        vars: [
          { sym: 'W/S', name: 'تحميل الجناح (Wing Loading)', unit: 'N/m²' },
          { sym: 'T_{\\text{avail}}/W', name: 'نسبة الدفع المتاح إلى الوزن (Thrust-to-Weight Ratio)', unit: '—' },
          { sym: 'P_{\\text{avail}}/W', name: 'نسبة القدرة المتاحة إلى الوزن (Power-to-Weight Ratio)', unit: 'W/N' },
          { sym: 'S', name: 'مساحة الجناح المرجعية (Reference Wing Area)', unit: 'm²' },
          { sym: '\\eta', name: 'كفاءة المروحة (Propeller Efficiency)', unit: '—' },
        ],
        note: 'في خوارزمية التصميم المفاهيمي (الخطوتان 4 و5)، يُستخرج تحميل الجناح (Wing Loading, W/S) ونسبة الدفع/القدرة إلى الوزن (T/W أو BHP/W) من مخطط القيود (Constraint Diagram) قبل رسم الطائرة أصلاً.',
        live: (ctx) => {
          const w = ctx.output.weights.weight_n;
          const ws = w / Math.max(ctx.config.area_m2, 1e-6);
          const wsPsf = ws * 0.02088543;
          const tAvail = ctx.output.p_avail_w / Math.max(ctx.flight.airspeed_ms, 1);
          const tw = tAvail / Math.max(w, 1);
          const bhp = ctx.output.p_shaft_w / 745.69987;
          const wLbf = w * 0.22480894;
          const wPerBhp = bhp > 0 ? wLbf / bhp : 0;
          return {
            substitution: String.raw`\frac{W}{S} = \frac{${fmt(w, 0)}}{${fmt(ctx.config.area_m2, 2)}} = ${fmt(ws, 1)}\ \text{N/m}^2,\quad \frac{T_{\text{avail}}}{W} = ${fmt(tw, 3)}`,
            rows: [
              { label: 'تحميل الجناح (Wing Loading)', sym: 'W/S', value: `${fmt(ws, 1)} (${fmt(wsPsf, 2)} lbf/ft²)`, unit: 'N/m²', accent: 'weight' },
              { label: 'نسبة الدفع إلى الوزن (Thrust-to-Weight)', sym: 'T/W', value: fmt(tw, 4), unit: '—', accent: 'thrust' },
              { label: 'تحميل القدرة (Power Loading)', sym: 'W/BHP', value: fmt(wPerBhp, 2), unit: 'lbf/hp', accent: 'accent' },
            ],
          };
        },
      },
    },
    {
      type: 'chart',
      chart: 'forces',
      title: 'ميزان القوى الفيزيائي في النموذج المرجعي (Reference Aircraft Force Balance)',
      caption: 'طائرة Cessna 172S في الحظيرة تمثل خط أساس حيّ (Live Baseline) يربط متطلبات المهمة (Mission Requirements) بقوى الرفع والوزن والدفع والكبح المحسوبة من الحلّال (Solver).',
    },

    /* ======================================================================
       1.2 GENERAL PROCESS OF AIRCRAFT DESIGN AND DEVELOPMENT
       ====================================================================== */
    {
      type: 'heading',
      text: '1.2 العملية العامة لتصميم الطائرات وتطويرها (General Process of Aircraft Design and Development)',
      sub: 'من طلب تقديم العروض (RFP) إلى تجميد الشكل الخارجي (Configuration Freeze) والمراحل السبع للتطوير.',
    },
    {
      type: 'prose',
      html: `<p>تبدأ عملية تصميم الطائرات غالباً بنشر وثيقة رسمية تسمى <b>طلب تقديم العروض (Request for Proposal, RFP)</b> أو بإصدار قائمة متطلبات (List of Requirements). وقد تُعد العملية منتهية عند بدء تسليم منتج معتمد (Certified Product)، بينما يرى منظور آخر أنها لا تنتهي إلا بتوقف تطوير الطائرة تماماً.</p>
<h3>1.2.1 الأوصاف الشائعة لعملية التصميم (Common Descriptions of the Design Process)</h3>
<ol>
  <li><b>المخطط الأولي المبسط (Elementary Outline of the Design Process):</b> تعرض معظم الكتب الجامعية سلسلة خطية بسيطة (الشكل 1-1 في المرجع): المتطلبات (Requirements) ← التصميم المفاهيمي (Conceptual Design) ← التصميم الأولي (Preliminary Design) ← التصميم التفصيلي (Detail Design) ← التصنيع (Fabrication). ورغم أنه يصف الترتيب الزمني لبناء طائرة <b>إثبات المفهوم (Proof-of-Concept, POC)</b>، فإنه يُغفل التداخل الواقعي بين المراحل؛ إذ لا يوجد في الصناعة تاريخ قاطع ينتهي عنده المفاهيمي ويبدأ عنده الأولي، بل تداخل جوهري يحقق توظيفاً أكفأ للقوى العاملة.</li>
  <li><b>عملية التصميم وفق تورنبيك (Design Process Per Torenbeek):</b> يقدّم تورنبيك (Torenbeek) تمثيلاً واقعياً يظهر الأنشطة المتداخلة والمعالم الرئيسية (Milestones):
    <ul>
      <li><b>تجميد التكوين (Configuration Freeze):</b> تاريخ محدد يُمنع بعده أي تعديل على الهندسة الخارجية، المسماة <b>خط القالب الخارجي (Outside Mold Line, OML)</b>، حتى لو اكتُشف شكل هندسي أفضل، لأن الشكل المجمَّد كافٍ لتحقيق المتطلبات، وبذلك تتوقف مجموعة الديناميكا الهوائية عن التحسين الهندسي.</li>
      <li><b>موافقة الانطلاق (Go-ahead Approval):</b> التاريخ الذي تمنح فيه الإدارة العليا الضوء الأخضر للفريق للمضي قدماً في التكوين المختار وبناء نموذج أولي فعلي (Prototype) وتمويل المشروع.</li>
      <li>بدء التصميم التفصيلي أثناء مرحلة التصميم الأولي، وتداخل التصنيع (تصميم وبناء قوالب الإنتاج وعلاقات الموردين) مع المراحل السابقة وصولاً إلى <b>شهادة النوع (Type Certificate, TC)</b> والتسليم الأولي.</li>
    </ul>
  </li>
  <li><b>عملية التصميم النموذجية لطائرات الطيران العام (Typical Design Process for GA Aircraft):</b> تشابه وصف تورنبيك لكنها تأخذ في الحسبان <b>دورات التكرار (Iteration Cycles)</b> اللازمة أثناء بناء طائرة <b>إثبات المفهوم (POC)</b>. فغالباً ما تظهر خلال التصميم الأولي مشكلات تجبر الفريق على تعديل OML (مثلاً: وزن المحرك الفعلي أعلى من المتوقع مما يستدعي نقله للأمام للحفاظ على موقع مركز الثقل الفارغ (Empty Weight CG) وإعادة تشكيل غطاء المحرك (Cowling / Nacelle)). تُدار هذه التغييرات بترقيم كل إصدار من OML (1، 2، ... N) وكأنه الإصدار النهائي حتى يُجمَّد الإصدار ذو الرقم الأعلى، مما يسمح لفريق الهياكل والأنظمة الداخلية بمواصلة العمل دون انتظار التجميد النهائي.</li>
</ol>`,
    },
    {
      type: 'heading',
      text: '1.2.2 المراحل الأساسية لعملية تصميم الطائرات (Fundamental Phases of the Aircraft Design Process)',
      sub: 'تفصيل المراحل السبع الكاملة ومهامها ومخرجاتها (Deliverables) من الفكرة إلى خدمات ما بعد التطوير.',
    },
    {
      type: 'table',
      caption: 'الجدول 1-أ: ملخص المراحل السبع لعملية تصميم الطائرات ومخرجاتها الرئيسية (Deliverables).',
      headers: ['المرحلة (Phase)', 'التركيز الهندسي الأساسي (Primary Engineering Focus)', 'المخرجات الرئيسية (Deliverables)'],
      rows: [
        ['1. مرحلة المتطلبات (Requirements Phase)', 'صياغة المهمة (Mission) والقدرات المستهدفة (السرعة، المدى، الارتفاع، الحمولة، الركاب) والقيود التنظيمية والبيئية.', 'وثيقة المتطلبات الأولية أو طلب تقديم العروض (RFP).'],
        ['2. التصميم المفاهيمي (Conceptual Design Phase)', 'التحجيم الأولي (Initial Sizing)، تقدير التكلفة والأداء والاستقرار، تقييم الامتثال التنظيمي، نوع الدفع والتقنيات والمظهر وسهولة الصيانة والتصنيع.', 'السطح الخارجي الأولي (Initial Loft) وتقرير تقييم التصميم المفاهيمي (Conceptual Design Evaluation Report).'],
        ['3. التصميم الأولي (Preliminary Design Phase)', 'العمل الهندسي على طائرة إثبات المفهوم (POC) والنماذج غير المطابقة (Nonconforming Prototypes): مسارات الأحمال (Load Paths)، أوزان المكونات التفصيلية، فحوصات الأداء والاستقرار قبل الرحلة الأولى.', 'حزمة الرسومات (Drawing Package) وتقرير تقييم التصميم الأولي (Preliminary Design Evaluation Report) لاتخاذ قرار التصنيع.'],
        ['4. التصميم التفصيلي (Detail Design Phase)', 'تكامل الهيكل والأنظمة (Airframe & System Integration): تصميم النموذج الأولي بأدوات مؤقتة (One-time Tooling) وتصميم الإنتاج بأدوات متعددة الاستخدام (Sustaining Engineering)، ونماذج Iron-bird وMockup.', 'خط القالب الخارجي النهائي (Final OML) والهيكل الداخلي (Internal Structure) لطائرة POC أو الإنتاج.'],
        ['5. طائرة إثبات المفهوم والاختبار (POC & Testing)', 'البناء والتصنيع والتجميع بالتوازي مع بروتوكولات الجودة، الاختبارات الإنشائية، اختبار الاهتزاز الأرضي (Ground Vibration Testing, GVT)، والميكانيكية والإلكترونية.', 'اكتمال الجاهزية وتتويجها بـ الرحلة الأولى (Maiden Flight) لطائرة POC.'],
        ['6. مرحلة برنامج التطوير (Development Program Phase)', 'تحديد حدود التشغيل (AOL)، دليل تشغيل الطيار (POH)، جدول اختبارات الطيران الرئيسي (MFTS)، مصفوفة توسيع الغلاف (Envelope Expansion Matrix)، تدريب طاقم الدعم، ومراجعة جاهزية الطيران (Flight Readiness Review).', 'طائرة قابلة للاعتماد (Certifiable Aircraft) مع فهم كامل لمخاطر ونطاق برنامج الشهادة.'],
        ['7. برامج ما بعد التطوير (Postdevelopment Programs)', 'برامج اختبارات الطيران التطويرية والاعتمادية، تحديث إلكترونيات الطيران (Avionics)، تصميم عملية الإنتاج وأدواته، وتسليم الطائرات.', 'الحصول على شهادة النوع (Type Certificate, TC) ثم شهادة الإنتاج (Production Certificate, PC).'],
      ],
    },
    {
      type: 'prose',
      html: `<p>تجدر الإشارة إلى اختلاف تعريف <b>التصميم الأولي (Preliminary Design)</b> بين المراجع الكلاسيكية: يرى رايمر (Raymer) أنه «يبدأ عندما تنتهي التغييرات الكبرى»، بينما يرى تورنبيك (Torenbeek) أن «تجميد التكوين يمثل نهايته»، ويشير نيكولاي (Nicolai) إلى أنه يشهد الضبط الدقيق واتخاذ القرارات الكبرى. أما منهجية هذا الكتاب فتعتبر التصميم الأولي كل العمل التصميمي الموجَّه إلى <b>طائرة إثبات المفهوم (POC)</b> وأي نموذج غير مطابق (Nonconforming Prototype) مخصص لاختبارات الطيران الأولى وإثبات الفكرة وكشف المشكلات، حيث تُقبل التغييرات الجوهرية فعلياً حتى بعد «التجميد».</p>`,
    },
    {
      type: 'heading',
      text: '1.2.3 مفاهيم جوهرية في عملية التصميم (Concepts of Importance to the Aircraft Design Process)',
      sub: 'المقايضات الهندسية العشر التي تحدد نجاح الطائرة أو فشلها تجارياً وتشغيلياً.',
    },
    {
      type: 'prose',
      html: `<ul>
  <li><b>(1) تعريف المهمة (Definition of the Mission):</b> كم سرعتها ومداها وارتفاعها؟ هل هي طائرة رحلات (Cruiser) أم شحن (Cargo) أم مقاتلة؟ تُحجَّم الطائرة لتكون في أعلى كفاءة عند مهمتها الأساسية. كما يمنح التعريف الواضح للمهمة المصممَ قوة لرفض اقتراحات الجهات الخارجية إذا كانت تضر بالمهمة الأساسية.</li>
  <li><b>(2) متطلبات الأداء وحساسية الأداء (Performance Requirements and Sensitivity):</b> تحديد مسافة الإقلاع (Take-off Distance)، وزمن الصعود لارتفاع الرحلة (Time to Cruise Altitude)، والمدى (Cruise Range)، والضوضاء البيئية (Environmental Noise). أما <b>حساسية الأداء (Performance Sensitivity)</b> فتقيس أثر الانحراف عن ظروف التصميم (مثل الارتفاع العالي، الحرارة المرتفعة، انحدار المدرج، أو الطيران فوق/دون ارتفاع التصميم).</li>
  <li><b>(3) متطلبات القيادة — الاستقرار والتحكم (Handling Requirements — Stability and Control):</b> هل نظام التحكم يدوي (Manual Control) فتكون قوى العصا (Stick Forces) حاسمة، أم هيدروليكي/كهربائي؟ وهل دُرست استجابات الطائرة لفتح القلابات (Flaps) والمكابح الهوائية (Spoilers) وتغير الدفع؟ مثال <b>Lockheed SA-3 Viking</b>: المحركات المثبتة عالياً سببت عزوم ميلان (Pitch Changes) مع الدفع استدعت إضافة نظام تعزيز الاستقرار (Stability Augmentation System, SAS) كحل لاحق. ومثال <b>Boeing B-52 Stratofortress</b>: استخدام الكوابح (Spoilers) للالتفاف يقلل الرفع على الطرف الخارجي للجناح، فيتقدم مركز الرفع للأمام مسبباً ميلاناً للأنف للأعلى (Pitch-up Tendency) يضطر الطيار لمواجهته بدفع المقود للأمام.</li>
  <li><b>(4) سهولة التصنيع (Ease of Manufacturing):</b> الجناح المستقيم ثابت الوتر (Straight Constant-Chord Wing, λ = 1) أرخص في التصنيع من الجناح المستدق (Tapered Wing, λ &lt; 1)، لكنه أقل كفاءة ديناميكياً هوائياً. كذلك لا تُبرَّر المواد المركبة (Composites) تلقائياً لكل طائرة: فطائرة مثل <b>De Havilland Canada DHC-2 Beaver</b> ذات جسم هرمي مقطوع (Frustum-Style Fuselage) وجناح ثابت الوتر غير صفائحي ستصبح أغلى بكثير إذا صُنعت من المركبات لأنها تتطلب قوالب باهظة الثمن يدوم كل منها لـ 30–50 وحدة فقط. وتشير نماذج التكلفة مثل <b>DAPCA-IV</b> إلى أن ساعات التطوير للمركبات تبلغ ضعف (2×) نظيرتها من الألمنيوم، وساعات القوالب الضعف (2×)، وساعات التصنيع أكبر بنسبة <b>25%</b> رغم انخفاض عدد الأجزاء.</li>
  <li><b>(5) القابلية للاعتماد (Certifiability):</b> هل ستُعتمد الطائرة وفق <code>14 CFR Part 23</code> أو <code>LSA (ASTM F2245)</code>؟ حتى الطائرات غير المعتمدة تحمل التزاماً أخلاقياً بالسلامة عبر الالتزام بالمعايير السائدة. الاعتماد هو «ختم الجودة الحكومي» للسلامة.</li>
  <li><b>(6) الميزات والقابلية للتطوير — نمو الوزن (Features and Upgradability — Weight Growth):</b> وزن معظم الطائرات المدنية والعسكرية يزداد بمرور الوقت (لا مسألة «هل» بل «متى وبكم»). لذلك يحجّم المصمم الحذر الطائرةَ لوزن أكبر بنسبة <b>5% إلى 10%</b> من الوزن الإجمالي المتوقع (Projected Gross Weight).</li>
  <li><b>(7) سهولة الصيانة وإمكانية الوصول (Maintainability and Accessibility):</b> سهولة إبقاء الطائرة صالحة للطيران (Airworthy) وسهولة الوصول للمكونات الحرجة. الألمنيوم أسهل نسبياً في الإصلاح من المركبات، وعلى المهندسين المبتدئين استشارة ميكانيكيي الهياكل والمحركات (Airframe and Powerplant, A&amp;P Mechanics) كي لا يستغرق الوصول إلى قطعة تُستبدل في 5 دقائق عشر ساعات عمل!</li>
  <li><b>(8) الجماليات والمظهر (Aesthetics / Looks):</b> المظهر الجذاب يرفع المبيعات حتى لو تقارب الأداء. في منافسة المقاتلة الضاربة المشتركة (Joint Strike Fighter, JSF) بين <b>Lockheed X-35</b> و<b>Boeing X-32</b> (بتشابه 80% في الأجزاء بين النسخ الثلاث)، ورغم تبرير الفوز بتفوق نظام مروحة الرفع (Lift-fan STOVL) على الدفع الموجَّه (Vectored-Thrust) الذي واجه إعادة ابتلاع العادم، شاع أن مظهر الطائرة لعب دوراً في التفضيل. وبالمقابل، تُعد طائرة الرش الزراعي <b>Transavia PL-12 Airtruk</b> (سيسكويبلان معدنية بسعة 900 kg وذيلين توأميين لرجوع شاحنة السماد وأربع دوامات طرف جناح لتوزيع السماد) مثالاً لطائرة عملية جداً لكنها غريبة المظهر.</li>
  <li><b>(9) الهندسة الرشيقة والتصنيع الرشيق (Lean Engineering and Lean Manufacturing):</b> تقليل الهدر والخطوات غير ذات القيمة المضافة للعميل (كمثال اللوحة الذهبية المخفية أسفل مقعد خشبي)، وتطبيق فلسفة <b>الإنتاج في الوقت المحدد (Just-in-Time, JIT)</b> المستلهمة من تويوتا (Toyotism) وتحديد <b>الهدر السبعة (Seven Wastes)</b> لتاييتشي أونو (Taiichi Ohno): (1) الإفراط في الإنتاج (Overproduction)، (2) الانتظار (Waiting)، (3) النقل (Transporting)، (4) المعالجة غير الضرورية (Unnecessary Processing)، (5) المخزون غير الضروري (Unnecessary Inventory)، (6) الحركة المفرطة (Excessive Motion)، (7) عيوب الإنتاج (Production Defects).</li>
  <li><b>(10) فرق المنتج المتكاملة (Integrated Product Teams, IPT):</b> فريق متعدد التخصصات يتشارك مسؤولية تطوير نظام معين (مثل نظام تكييف وضغط المقصورة (Pressurization System): محلل إنشائي، محلل أداء، خبير دفع، خبير مقصورة داخلية، خبير كهربائي، وخبير أنظمة).</li>
</ul>
<h3>1.2.4 الجدول الزمني النموذجي لتطوير طائرة طيران عام (Development Timeline for Typical GA Aircraft)</h3>
<p>يمتد الجدول الزمني النموذجي من الفكرة الأولى حتى استلام شهادة النوع (TC) نحو <b>7 سنوات</b> (قابلة للضغط مع التمويل الجيد). ويفترض المخطط بناء نموذجين غير مطابقين (Nonconforming Prototypes) لـ LSA (أو 4–6 لطائرات الركاب الإقليمية Commuter)، يحصلان على شهادة صلاحية طيران تجريبية (Experimental Airworthiness Certificate) لاختبارات POC الأولية، ثم تُبنى النماذج المطابقة (Conforming Prototypes) لاختبارات الاعتماد الرسمية بينما تُستخدم النماذج غير المطابقة للتسويق والعروض.</p>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-aero-efficiency',
        title: 'حساسية الأداء والكفاءة الأيروديناميكية (Performance Sensitivity & Aerodynamic Efficiency)',
        tex: String.raw`q = \tfrac{1}{2}\rho(h)V^2, \qquad L = q\,S\,C_L, \qquad D = q\,S\,(C_{D,0} + C_{D,i}), \qquad \frac{L}{D} = \frac{C_L}{C_D}`,
        vars: [
          { sym: 'q', name: 'الضغط الديناميكي (Dynamic Pressure)', unit: 'Pa' },
          { sym: '\\rho(h)', name: 'كثافة الهواء حسب الارتفاع (Air Density)', unit: 'kg/m³' },
          { sym: 'C_{D,0}', name: 'معامل الكبح الطفيلي (Zero-Lift / Parasite Drag)', unit: '—' },
          { sym: 'C_{D,i}', name: 'معامل الكبح المستحث (Lift-Induced Drag)', unit: '—' },
          { sym: 'L/D', name: 'نسبة الرفع إلى الكبح (Lift-to-Drag Ratio)', unit: '—' },
        ],
        note: 'يُبيّن الحلّال أثر ظروف التشغيل خارج التصميم (Off-design Conditions: الارتفاع والسرعة) وأثر شكل الجناح (نسبة الاستدقاق Taper Ratio) على الكبح المستحث C_Di والكفاءة L/D.',
        live: (ctx) => ({
          substitution: String.raw`q = 0.5 \times ${fmt(ctx.output.atmosphere.rho, 4)} \times ${fmt(ctx.flight.airspeed_ms, 1)}^2 = ${fmt(ctx.derived.q, 1)}\ \text{Pa},\quad \frac{L}{D} = \frac{${fmt(ctx.output.cl, 4)}}{${fmt(ctx.output.cd_total, 4)}} = ${fmt(ctx.output.ld_ratio, 2)}`,
          rows: [
            { label: 'كثافة الهواء (Air Density)', sym: '\\rho', value: fmt(ctx.output.atmosphere.rho, 4), unit: 'kg/m³', accent: 'accent' },
            { label: 'الرفع الكلي (Total Lift)', sym: 'L', value: fmt(ctx.output.lift_n, 0), unit: 'N', accent: 'lift' },
            { label: 'الكبح المستحث (Induced Drag Coeff.)', sym: 'C_{D,i}', value: fmt(ctx.output.cdi, 4), unit: '—', accent: 'drag' },
            { label: 'نسبة الرفع إلى الكبح (L/D)', sym: 'L/D', value: fmt(ctx.output.ld_ratio, 2), unit: '—', accent: 'thrust' },
          ],
        }),
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-weight-growth',
        title: 'نمو الوزن التصميمي المتوقع 5%–10% (Features, Upgradability & Weight Growth Margin)',
        tex: String.raw`W_0 = \left(m_{\text{empty}} + m_{\text{payload}} + m_{\text{fuel}}\right) g, \qquad W_{\text{design}} = (1 + f_g)\,W_0 \quad (f_g \in [0.05,\, 0.10])`,
        vars: [
          { sym: 'W_0', name: 'الوزن الإجمالي المتوقع (Projected Gross Weight)', unit: 'N' },
          { sym: 'm_{\\text{empty}}', name: 'الكتلة الفارغة (Empty Mass)', unit: 'kg' },
          { sym: 'm_{\\text{payload}}', name: 'كتلة الحمولة (Payload Mass)', unit: 'kg' },
          { sym: 'f_g', name: 'هامش نمو الوزن (Weight Growth Factor)', unit: '—' },
        ],
        note: 'كما ينصح القسم 1.2.3(6)، يُحجِّم المصمم الحذر الطائرة لوزن أعلى بنسبة 5% إلى 10% لاستيعاب الإضافات المستقبلية وزيادة الوزن أثناء التصنيع الأولي.',
        live: (ctx) => {
          const w = ctx.output.weights.weight_n;
          const w5 = w * 1.05;
          const w10 = w * 1.1;
          const marginLift10 = ctx.output.lift_n - w10;
          return {
            substitution: String.raw`W_0 = ${fmt(ctx.output.weights.m_tot_kg, 1)} \times 9.80665 = ${fmt(w, 0)}\ \text{N},\quad W_{+10\%} = ${fmt(w10, 0)}\ \text{N}`,
            rows: [
              { label: 'الوزن الإجمالي الحالي (Current Gross Weight)', sym: 'W_0', value: fmt(w, 0), unit: 'N', accent: 'weight' },
              { label: 'مع هامش نمو +5% (5% Growth)', sym: '1.05 W_0', value: fmt(w5, 0), unit: 'N', accent: 'warn' },
              { label: 'مع هامش نمو +10% (10% Growth)', sym: '1.10 W_0', value: fmt(w10, 0), unit: 'N', accent: 'warn' },
              { label: 'فائض الرفع بعد +10% وزن (Lift Margin @ +10% W)', sym: 'L - 1.1W_0', value: fmt(marginLift10, 0), unit: 'N', accent: marginLift10 >= 0 ? 'thrust' : 'danger' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر حساسية الأداء، سهولة التصنيع، ونمو الوزن (Performance Sensitivity, Manufacturing & Weight Growth Lab)',
      intro: 'اختبر بنفسك المفاهيم العملية في القسم 1.2.3: غيّر نسبة الاستدقاق (Taper Ratio, λ) بين 1.0 (جناح مستقيم ثابت الوتر سهل التصنيع) و0.45 (جناح مستدق أكفأ أيروديناميكياً)، ثم اختبر حساسية الأداء للارتفاع (Altitude) والسرعة (Airspeed) ونمو الحمولة (Payload Growth).',
      params: [
        { key: 'taper_ratio', label: 'نسبة الاستدقاق (Taper Ratio)', symbol: 'λ', unit: '—', min: 0.3, max: 1.0, step: 0.05, decimals: 2, hint: 'λ = 1.0 تعني جناحاً ثابت الوتر (Constant-Chord Wing) سهل التصنيع مثل DHC-2 Beaver؛ القيم الأقل تقترب من التوزيع الإهليلجي.' },
        { key: 'altitude_m', label: 'ارتفاع الطيران (Flight Altitude)', symbol: 'h', unit: 'm', min: 0, max: 6000, step: 100, decimals: 0, hint: 'اختبار حساسية الأداء (Performance Sensitivity): راقب انخفاض الكثافة ρ والقدرة المتاحة مع الارتفاع.' },
        { key: 'airspeed_ms', label: 'السرعة الحقيقية (True Airspeed)', symbol: 'V', unit: 'm/s', min: 30, max: 95, step: 0.5, decimals: 1 },
        { key: 'payload_mass_kg', label: 'كتلة الحمولة / النمو (Payload & Growth)', symbol: 'm_p', unit: 'kg', min: 100, max: 500, step: 10, decimals: 0, hint: 'راقب كيف يرفع نمو الوزن سرعة الانهيار V_stall ويقلص هامش الرفع.' },
      ],
      note: 'جميع الأرقام في المعادلات ومخطط توزيع الرفع (Lift Distribution) تتحدث فورياً من حلّال VLM.',
    },
    {
      type: 'chart',
      chart: 'liftDistribution',
      title: 'أثر نسبة الاستدقاق (Taper Ratio) على توزيع الرفع عبر الباع c_l(y)',
      caption: 'مقارنة توزيع معامل الرفع المقطعي c_l(y) على طول الجناح بحد الانهيار المقطعي c_l,max — كلما اقتربنا من جناح ثابت الوتر تغير توزيع الحمل والكبح المستحث C_Di.',
    },

    /* ======================================================================
       1.3 INTRODUCTION TO AVIATION REGULATIONS AND CERTIFICATION
       ====================================================================== */
    {
      type: 'heading',
      text: '1.3 مقدمة في لوائح الطيران والاعتماد (Introduction to Aviation Regulations and Certification)',
      sub: 'الإطار التنظيمي (14 CFR Part 23 & EASA CS-23)، الفارق بين اللوائح الإلزامية والقائمة على الأداء، والمفاهيم التنظيمية الاثنا عشر.',
    },
    {
      type: 'prose',
      html: `<p>تمتلك الطائرات أوزاناً معتبرة وقد تسبب أضراراً جسيمة في الأرواح والممتلكات عند الحوادث؛ لذلك تخضع تصميماتها وتصنيعها وصيانتها وتشغيلها للوائح الصلاحية للطيران (Airworthiness Regulations).</p>
<ul>
  <li><b>في الولايات المتحدة:</b> تأسست <b>إدارة الطيران الفيدرالية (FAA)</b> عام 1958 خلفاً لـ CAA، وتُصدر <b>اللوائح الفيدرالية للطيران (FAR)</b> التي حلت محل CAR عام 1965. وبموجب الأمر <code>FAA Order 1320.46C</code> يُستخدم المسمى الرسمي <b>Title 14 of the Code of Federal Regulations (14 CFR)</b> (مثل <code>14 CFR Part 23</code> لطائرات GA الصغيرة و<code>14 CFR Part 25</code> لطائرات رجال الأعمال النفاثة والطائرات التجارية) لتفادي اللبس مع لوائح المشتريات الفيدرالية (Federal Acquisitions Regulations).</li>
  <li><b>في أوروبا:</b> حلت <b>مواصفات الاعتماد (Certification Specifications, CS)</b> محل JAR عام 2003 وتنفذها <b>وكالة سلامة الطيران الأوروبية (EASA)</b> التي خلفت JAA. وتستمر المواءمة الدولية (International Harmonization) بحيث يُقبل إثبات الامتثال المتبادل مثل <code>14 CFR Part 23</code> مع <code>CS-23</code>.</li>
</ul>
<h3>1.3.1 اللوائح المطبقة على طائرات الطيران العام (Aviation Regulations That Apply to GA Aircraft)</h3>
<p>تنقسم اللوائح إلى نوعين جوهريين:</p>
<ol>
  <li><b>اللوائح الإلزامية / الوصفية (Prescriptive Regulations):</b> تحدد بدقة ما يجب فعله لاستيفاء المعيار (مثل: «استخدم معامل أمان 1.5 مهما كان»، أو الفقرة القديمة <code>§23.49(c)</code> التي فرضت ألا تتجاوز سرعة الانهيار في تكوين الهبوط V_SO وV_S1 حاجز <b>61 عقدة (61 KCAS)</b> للطائرات أحادية المحرك، دون مبرر لاشتراط الرقم نفسه لطائرة صغيرة مثل Cessna 152 وأخرى سريعة مثل Pilatus PC-12 تحلق بـ 270+ KTAS، مما يضطر المصممين أحياناً لتركيب أنظمة رفع عالية معقدة بلا داعٍ).</li>
  <li><b>اللوائح القائمة على الأداء (Performance-Based Regulations):</b> تمنح مرونة للحلول غير التقليدية مع اشتراط إثبات تحليلي أعمق للسلامة. في <b>31 أغسطس 2017</b>، اعتمدت FAA التعديل 64 الجوهري والمعروف باسم <b>Part 23 الجديد (New Part 23 / Part 23 NPRM)</b> الذي استبدل المتطلبات الوصفية بمعايير أداء وأجاز استخدام <b>المعايير التوافقية (Consensus Standards)</b> الصادرة عن جمعية <b>ASTM</b> (وأبرزها <code>ASTM F3264-18</code> كوسائل امتثال مقبولة <b>Means-of-Compliance, MOC</b>). ففي الفقرة الجديدة <code>§23.2110 Stall Speed</code>، لا توجد سرعة انهيار قصوى مفروضة رقمياً، بل يحدد مقدم الطلب سرعة انهيار مناسبة لحجم الطائرة ويثبت التشغيل الآمن لها.</li>
</ol>
<p>أما <b>الطائرات الرياضية الخفيفة (Light Sport Aircraft, LSA)</b> فتُحكم بتعريف <code>14 CFR §1.1</code> و<code>§21.190</code>، وتحصل على <b>شهادة صلاحية طيران خاصة (Special Airworthiness Certificate, S-AC)</b> بدلاً من شهادة النوع (TC)، وتعتمد على إقرار الامتثال من المصنِّع (Statement of Compliance, SOC) ومعايير ASTM (مثل <code>ASTM F2245</code>) بنظام شبه ذاتي التنظيم (Self-Regulation) يقلل إشراف FAA.</p>`,
    },
    {
      type: 'table',
      caption: 'الجدول 1-1: أسس الاعتماد لعدة فئات من الطائرات (Certification Basis for Aircraft Classes — Table 1-1).',
      headers: ['فئة الطائرة (Class)', 'اللوائح الأمريكية والأوروبية (Regulations)', 'ملاحظات تنظيمية (Comments)'],
      rows: [
        ['الطيران العام (General Aviation, GA)', '14 CFR Part 23 (USA) · CS-23 (Europe)', 'في 31 أغسطس 2017 اعتمدت FAA النسخة المعدلة المعروفة بـ New Part 23.'],
        ['الطيران التجاري (Commercial Aviation)', '14 CFR Part 25 (USA) · CS-25 (Europe)', 'تشمل الطائرات النفاثة التجارية وطائرات رجال الأعمال الكبيرة.'],
        ['الطائرات الشراعية (Sailplanes)', '14 CFR 21.17(b) (USA) · CS-22 (Europe)', 'تتيح 21.17(b) تفصيل الاعتماد حسب الحاجة وتقبل CS-22 (سابقاً JAR-22).'],
        ['المناطيد (Airships)', '14 CFR 21.17(b) (USA) · CS-30 & CS-31HA', 'تتيح 21.17(b) تكييف متطلبات الاعتماد حسب الحاجة للمناطيد.'],
        ['الطائرات غير التقليدية (Nonconventional Aircraft)', '14 CFR 21.17(b) (USA) · CS-22 (Europe)', 'مخصصة للتكوينات غير القياسية عبر تكييف معايير الصلاحية للطيران.'],
        ['الطائرات الرياضية الخفيفة (Light Sport Aircraft, LSA)', 'Consensus / ASTM (USA) · CS-LSA (Europe)', 'تحصل على S-AC وتخضع لتعريف §1.1 و§21.190 ومعايير ASTM.'],
      ],
    },
    {
      type: 'table',
      caption: 'الجدول 1-2 و1-3: مقارنة تصنيف وقيود الطائرات بين 14 CFR Part 23 «القديم» (Old Part 23) و«الجديد» (New Part 23).',
      headers: ['المعيار / الفئة (Category / Level)', 'Part 23 القديم (Old §23.3 — 4 فئات)', 'Part 23 الجديد (New Part 23 — مستويات 1–4)'],
      rows: [
        ['تقسيم الفئات (Classification)', 'Normal · Utility · Aerobatic · Commuter', 'جميعها تحت فئة Normal مقسمة حسب Certification Level (1–4) وPerformance Level (Low / High).'],
        ['السعة والركاب (Seating / Occupants)', 'Normal/Utility/Aerobatic: حتى 9 ركاب (12,500 lbf) · Commuter: حتى 19 راكباً (19,000 lbf)', 'المستوى 1: (0–1) مقعد · المستوى 2: (2–6) مقاعد (مثل Cessna 172) · المستوى 3: (7–9) مقاعد (مثل Eclipse 550) · المستوى 4: (10–19) مقعداً.'],
        ['مستوى الأداء (Performance Level)', 'تقييد سرعة الانهيار في §23.49(c) عند ≤ 61 KCAS للأحادية', 'Low Performance: V_NO و V_MO ≤ 250 KCAS و M_MO ≤ 0.6 · High Performance: V_NO أو V_MO > 250 KCAS أو M_MO > 0.6.'],
        ['معاملات حمل المناورة (Maneuvering g-loading)', 'Normal: n+ ≤ 3.8 (أو 2.1 + 24000/(W+10000))، Utility: 4.4، Aerobatic: 6.0، وسالب حتى −1.52 / −1.76 / −3.0', 'مرتبطة بالامتثال القائم على الأداء ومعايير MOC (مثل ASTM F3264-18)، مع فصل خيار الاستعراض الجوي (Aerobatics YES/NO) وقيود Subpart G.'],
      ],
    },
    {
      type: 'heading',
      text: '1.3.2 المفاهيم التنظيمية الاثنا عشر الأساسية (Important Regulatory Concepts)',
      sub: 'قاموس الاعتماد والصلاحية للطيران (Airworthiness) الذي يحتاجه كل مصمم ومهندس طيران.',
    },
    {
      type: 'prose',
      html: `<ol>
  <li><b>النشرة الاستشارية (Advisory Circular, AC):</b> وسيلة FAA لمشاركة المعلومات والممارسات التشغيلية الموصى بها (قد تكون بحجم كتاب مثل <code>AC 36-3H</code> أو بضع صفحات مثل <code>AC 11-2A</code>).</li>
  <li><b>الصلاحية للطيران (Airworthiness):</b> منظومة الأنشطة التي تضمن التشغيل الآمن للطائرة، وتشمل قواعد الهندسة والصيانة ووصف الحالة القانونية والمادية وإثبات مطابقة المواصفات.</li>
  <li><b>توجيهات الصلاحية للطيران (Airworthiness Directives, AD):</b> وثائق إلزامية تُصدرها السلطات عند ظهور عيب يهدد السلامة، وتفرض إعادة تصميم أو إجراء صيانة محدد؛ وعدم الامتثال يؤدي إلى إلغاء شهادة الصلاحية.</li>
  <li><b>متطلبات الصيانة (Maintenance Requirements):</b> تشمل الإصلاحات <b>الوقائية (Preventive)</b> (استبدال قطعة قبل انتهاء عمرها) و<b>الترميمية (Restorative)</b> (مثل إضافة لوح تقوية Doubler لمعالجة الكلال Fatigue). التخلف عن الصيانة المجدولة يؤدي لفقدان شهادة الصلاحية فتصبح الطائرة <b>ممنوعة من الطيران (Grounded)</b>.</li>
  <li><b>موافقة مصنِّع الأجزاء (Parts Manufacturer Approval, PMA):</b> تفويض لمصنِّع خارجي بإنتاج وبيع قطع غيار أو تعديل صالحة للطيران حتى لو لم يكن المصنِّع الأصلي.</li>
  <li><b>نشرة الخدمة (Service Bulletin, SB):</b> نشرات يصدرها المصنِّع لنقل خبرات التشغيل وتحسين الطائرة؛ تكون غالباً اختيارية (Discretionary) لكنها قد تنقل تعليمات لازمة للامتثال لـ AD.</li>
  <li><b>شهادة الصلاحية للطيران الخاصة (Special Airworthiness Certificate, S-AC):</b> تُمنح للتشغيل التخصصي (الطيران التجريبي Experimental، الزراعي، التسويقي، LSA) وتمنع النقل التجاري للركاب أو البضائع. تشمل الفئات الفرعية بموجب <code>14 CFR 21.175</code> التصريح المؤقت (Provisional Permit): فطائرة GA المصممة لعمر هيكل 12,000 ساعة قد تحصل على S-AC مؤقت بحد 2,000 ساعة ريثما تكتمل اختبارات الكلال (Fatigue Testing) ثم يُرفع القيد.</li>
  <li><b>شهادة الصلاحية للطيران القياسية (Standard Airworthiness Certificate, AC):</b> تُصدر لكل طائرة منتجة بعد إثبات مطابقتها لشهادة النوع (TC) وتسجيلها ومنحها رقم ذيل (Tail Number) ورقماً تسلسلياً (Serial Number).</li>
  <li><b>شهادة النوع التكميلية (Supplemental Type Certificate, STC):</b> موافقة رسمية على تعديل جوهري لا يخل بالصلاحية (مثل استبدال محرك مكبسي بتوربيني Turboprop أو تحويل طائرة لنقل المرضى)، وتحدد التعديلات والقيود الجديدة والأرقام التسلسلية المشمولة (Effectivity).</li>
  <li><b>الأمر القياسي الفني (Technical Standard Order, TSO):</b> حد أدنى لمعايير الأداء للمواد والأجزاء والأجهزة المدنية (مثل إلكترونيات الطيران والبطاريات)، يؤكد صلاحية الجزء للاستخدام الآمن.</li>
  <li><b>تفويض الأمر القياسي الفني (Technical Standard Order Authorization, TSOA):</b> ترخيص للمصنِّع بإنتاج المكونات وفق متطلبات TSO المحددة.</li>
  <li><b>شهادة النوع (Type Certificate, TC):</b> تُمنح عند إثبات استيفاء التصميم لمعايير الصلاحية، وتُعلن بنشر <b>صحيفة بيانات شهادة النوع (Type Certificate Data Sheet, TCDS)</b>. ورغم كلفتها العالية، تُعد ختم الثقة الأساسي لتسويق الطائرة وإنتاجها تجارياً.</li>
</ol>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-stall-regulation',
        title: 'سرعة الانهيار التنظيمية ومعادلة الامتثال (Regulatory Stall Speed §23.49 vs §23.2110 & LSA)',
        tex: String.raw`V_{\text{stall}} = \sqrt{\frac{2\,W}{\rho\,S\,C_{L,\max,3D}}}, \qquad V_{\text{stall, kt}} = 1.94384\,V_{\text{stall}}\;[\text{m/s}]`,
        vars: [
          { sym: 'V_{\\text{stall}}', name: 'سرعة الانهيار (Stall Speed)', unit: 'm/s' },
          { sym: 'V_{\\text{stall, kt}}', name: 'سرعة الانهيار بالعقدة (Stall Speed in Knots)', unit: 'kt' },
          { sym: 'C_{L,\\max,3D}', name: 'معامل الرفع الأقصى ثلاثي الأبعاد (3D Max Lift Coefficient)', unit: '—' },
        ],
        note: 'حدّ «14 CFR Part 23 القديم» في §23.49(c) هو 61 عقدة (61 KCAS)، وحدّ LSA هو 45 عقدة (45 KCAS)، بينما يلغي §23.2110 الجديد الحد الثابت ويطلب إثبات التشغيل الآمن لسرعة الانهيار المختارة.',
        live: (ctx) => {
          const vMs = ctx.output.v_stall_ms;
          const vKt = vMs * 1.943844;
          const passOld23 = vKt <= 61;
          const passLsa = vKt <= 45;
          return {
            substitution: String.raw`V_{\text{stall}} = \sqrt{\frac{2 \times ${fmt(ctx.output.weights.weight_n, 0)}}{${fmt(ctx.output.atmosphere.rho, 4)} \times ${fmt(ctx.config.area_m2, 2)} \times ${fmt(ctx.derived.clMax3d, 3)}}} = ${fmt(vMs, 2)}\ \text{m/s} = ${fmt(vKt, 1)}\ \text{kt}`,
            rows: [
              { label: 'سرعة الانهيار (Stall Speed)', sym: 'V_{\\text{stall}}', value: `${fmt(vMs, 2)} m/s (${fmt(vKt, 1)} kt)`, unit: 'kt', accent: passOld23 ? 'thrust' : 'warn' },
              { label: 'شرط Part 23 القديم (≤ 61 KCAS)', sym: '\\text{§23.49}', value: passOld23 ? 'مطابق (Compliant ≤ 61 kt)' : 'يتطلب إعفاء/تحسين الرفع (> 61 kt)', accent: passOld23 ? 'thrust' : 'danger' },
              { label: 'شرط الطائرة الرياضية الخفيفة (≤ 45 KCAS)', sym: '\\text{LSA}', value: passLsa ? 'مطابق (Compliant ≤ 45 kt)' : 'غير مطابق لحد LSA (> 45 kt)', accent: passLsa ? 'thrust' : 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-load-factor-23-337',
        title: 'معامل حمل المناورة التنظيمي في 14 CFR §23.337 (Regulatory Maneuvering g-Loading)',
        tex: String.raw`n_+ = \min\!\left(3.8,\; 2.1 + \frac{24000}{W_{\text{lbf}} + 10000}\right), \qquad n_- = -0.4\,n_+, \qquad n_{\text{ult}} = 1.5\,n_{\text{limit}}`,
        vars: [
          { sym: 'n_+', name: 'الحد الموجب لمعامل حمل المناورة (Max Maneuvering g-loading)', unit: 'g' },
          { sym: 'n_-', name: 'الحد السالب لمعامل حمل المناورة (Min Maneuvering g-loading)', unit: 'g' },
          { sym: 'W_{\\text{lbf}}', name: 'وزن الإقلاع بالباوند قوة (Gross Weight in lbf)', unit: 'lbf' },
          { sym: 'n_{\\text{ult}}', name: 'معامل الحمل الأقصى الهيكلي (Ultimate Load Factor, FS = 1.5)', unit: 'g' },
        ],
        note: 'معادلة §23.337 من الجدول 1-2 للفئة العادية (Normal Category)، مع تطبيق معامل الأمان الوصفـي الشهير 1.5 المذكور في القسم 1.3.1 للانتقال من حمل الحد (Limit Load) إلى الحمل الأقصى (Ultimate Load).',
        live: (ctx) => {
          const wLbf = ctx.output.weights.weight_n * 0.22480894;
          const nPlusReg = Math.min(3.8, 2.1 + 24000 / (wLbf + 10000));
          const nMinusReg = -0.4 * nPlusReg;
          const nLimitModel = ctx.config.ult_load_factor / 1.5;
          return {
            substitution: String.raw`n_+ = 2.1 + \frac{24000}{${fmt(wLbf, 0)} + 10000} \rightarrow ${fmt(nPlusReg, 2)}g,\quad n_{\text{limit,model}} = \frac{${fmt(ctx.config.ult_load_factor, 2)}}{1.5} = ${fmt(nLimitModel, 2)}g`,
            rows: [
              { label: 'حد المناورة الموجب §23.337 (Normal n+)', sym: 'n_+', value: fmt(nPlusReg, 2), unit: 'g', accent: 'accent' },
              { label: 'حد المناورة السالب §23.337 (Normal n-)', sym: 'n_-', value: fmt(nMinusReg, 2), unit: 'g', accent: 'warn' },
              { label: 'حد التشغيل من التصميم الحالي (n_ult / 1.5)', sym: 'n_{\\text{limit}}', value: fmt(nLimitModel, 2), unit: 'g', accent: nLimitModel >= nPlusReg ? 'thrust' : 'danger' },
              { label: 'معامل الحمل الفعلي الآن (Current L/W)', sym: 'n', value: fmt(ctx.derived.loadFactor, 2), unit: 'g', accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر الامتثال التنظيمي: مساحة الجناح ومعامل الرفع الأقصى والهيكل (Regulatory Compliance Lab)',
      intro: 'تخيّل أنك تصمم طائرة تحت لوائح Part 23 القديمة أو فئة LSA: عدّل مساحة الجناح (Wing Area) ومعامل رفع المقطع الأقصى (Section C_Lmax — عبر أجهزة الرفع العالي مثل Flaps) وكتلة الوقود ومعامل الحمل الأقصى (Ultimate Load Factor) لترى متى تخترق الطائرة حاجز 61 KCAS أو 45 KCAS ومتى يتأثر هامش المناورة §23.337.',
      params: [
        { key: 'area_m2', label: 'مساحة الجناح المرجعية (Wing Area)', symbol: 'S', unit: 'm²', min: 10, max: 30, step: 0.2, decimals: 1, hint: 'زيادة المساحة تخفض تحميل الجناح W/S وسرعة الانهيار V_stall، لكنها تزيد الكبح الطفيلي C_D0 والوزن الإنشائي.' },
        { key: 'cl_max_section', label: 'معامل الرفع الأقصى للمقطع (Section C_Lmax)', symbol: 'c_{l,max}', unit: '—', min: 1.0, max: 2.4, step: 0.05, decimals: 2, hint: 'يمثل كفاءة المقطع وأجهزة الرفع العالي (High-lift Devices) لتخفيض V_stall.' },
        { key: 'fuel_mass_kg', label: 'كتلة الوقود الإجمالية (Fuel Mass)', symbol: 'm_f', unit: 'kg', min: 40, max: 300, step: 5, decimals: 0 },
        { key: 'ult_load_factor', label: 'معامل الحمل الأقصى (Ultimate Load Factor)', symbol: 'n_{ult}', unit: '—', min: 3.5, max: 9.0, step: 0.1, decimals: 1, hint: '5.7 يوافق حد Normal (3.8 × 1.5)، و6.6 يوافق Utility (4.4 × 1.5)، و9.0 يوافق Aerobatic (6.0 × 1.5).' },
      ],
    },
    {
      type: 'chart',
      chart: 'dragPolar',
      title: 'قطبية الكبح (Drag Polar: C_L مقابل C_D) ونقاط الانهيار التنظيمية',
      caption: 'النقاط الحمراء تشير إلى زوايا الهجوم التي يتجاوز فيها المقطع حد الانهيار، والنقطة البرتقالية تمثل حالة التصميم الحالية.',
    },

    /* ======================================================================
       1.4 HOW TO DESIGN A NEW AIRCRAFT
       ====================================================================== */
    {
      type: 'heading',
      text: '1.4 كيف تصمم طائرة جديدة: خوارزمية التصميم المفاهيمي (How to Design a New Aircraft)',
      sub: 'خوارزمية فرانك بارنويل (Frank Barnwell) المحدّثة ذات الـ 27 خطوة وتنفيذها في جداول البيانات ثلاثية الأبعاد (3D Spreadsheets).',
    },
    {
      type: 'prose',
      html: `<p>هذه المنهجية هي نسخة مطورة من خوارزمية <b>فرانك بارنويل (Frank Barnwell, 1880–1938)</b>، مصمم طائرة Bristol F 2B وغيرها. جوهر التصميم المفاهيمي أنه <b>عملية تكرارية (Iterative Process)</b>: عندما تكتشف مثلاً أن باع الجناح (Wingspan) يجب أن يزداد، فإن ذلك لا يغير هندسة الجناح وحدها، بل يغير الوزن والكبح والأداء والاستقرار، لذا يجب أن تتحدث كل المعاملات المعتمدة عليه تلقائياً.</p>
<p><b>لماذا يتأخر رسم الطائرة الأولي إلى الخطوة 10؟</b> لأننا لا نملك معلومات هندسية كافية قبل الخطوة 10 (فمساحات ومواقع الجناح والذيل تُحسب في الخطوتين 8 و9)، وأي رسم يسبقهما سيكون «تصويباً في الظلام».</p>
<h3>1.4.1 خوارزمية التصميم المفاهيمي الكاملة (Conceptual Design Algorithm — Table 1-4)</h3>`,
    },
    {
      type: 'table',
      caption: 'الجدول 1-4 (الجزء الأول · الخطوات 1–14): التهيئة (Initialization) والتحجيم الأولي وتقدير الأوزان.',
      headers: ['الخطوة (Step)', 'المهمة الهندسية (Task)', 'المخرج / الربط في الكتاب'],
      rows: [
        ['1', 'فهم المتطلبات (Requirements)، وتعريف المهمة (Mission Definition)، وتبعات اللوائح التنظيمية (Regulations) للاعتماد.', 'أساس التصميم'],
        ['2', 'دراسة الطائرات المنافسة في الفئة نفسها (Aircraft Database): تقييم التكوين الأنسب نوعياً وتحديد منهجية الدفع (Propeller, Turbofan, etc.).', 'قاعدة بيانات المنافسين'],
        ['3', 'تقدير تكاليف التطوير والتصنيع لإنتاج 5 سنوات (Manufacturing Cost)، وحساب نقطة التعادل (Break-even)، وسعر البيع وتكاليف التشغيل.', 'تحليل التكلفة (الفصل 2)'],
        ['4', 'إنشاء مخطط القيود (Constraint Diagram) بناءً على متطلبات الأداء المستهدفة في الخطوة 1.', 'مخطط القيود (الفصل 3)'],
        ['5', 'اختيار معاملات الأداء الحرجة (T/W أو BHP/W و W/S) من مخطط القيود.', 'نقطة التصميم (الفصل 3)'],
        ['6', 'تقدير الوزن الفارغ والوزن الإجمالي الأولي باستخدام نسب الوزن التاريخية (W-ratios) وإجراء تحليل شامل للمهمة (Mission Analysis).', 'تحليل الأوزان الأولي (الفصل 6)'],
        ['7', 'باستخدام نتائج الخطوتين 4 و6 وتخمين مبدئي لـ C_Lmax، تقدير مساحة الجناح الأولية S_ref والدفع/القدرة المطلوبة مع مراعاة حد سرعة الانهيار (مثل 45 KCAS لـ LSA أو 61 KCAS).', 'تحجيم الجناح والمحرك'],
        ['8', 'تقدير مساحة وموقع الذيل الأولي باستخدام منهجية معاملات حجم الذيل V_HT و V_VT.', 'تحجيم الذيل (الفصل 11)'],
        ['9', 'اقتراح مخطط الجناح (Wing Layout): نسبة الاستطالة AR، نسبة الاستدقاق TR، المقاطع Airfoils (عبر مصفوفة القرار)، الشكل العلوي Planform، زاوية التحدب Dihedral، والالتواء Washout.', 'هندسة الجناح والمقاطع'],
        ['10', 'رسم عدة تكوينات أولية وتقييم مزاياها وعيوبها منهجياً، ثم اختيار التكوين المرشح (Candidate Configuration).', 'التكوين المرشح'],
        ['11', 'اختيار نوع المحرك وترتيبه (العدد، الخصائص، الموقع) بناءً على منهجية الدفع المختارة في الخطوة 2.', 'توصيف الدفع (الفصل 7)'],
        ['12', 'حساب الوزن الفارغ (Empty) والإجمالي (Gross) ووزن الوقود (Fuel Weight) عبر الطرق الإحصائية والمباشرة والأوزان المعلومة.', 'تقدير الوزن الدقيق'],
        ['13', 'تحديد مركز الثقل الفارغ (Empty Weight CG)، سحابة التحميل (CG Loading Cloud)، حركة CG مع حرق الوقود، وعزوم القصور الذاتي (I_xx, I_yy, I_zz).', 'مركز الثقل والقصور'],
        ['14', 'تحديد غلاف مركز الثقل المرشح (Candidate CG Envelope) بناءً على الخطوة 13.', 'غلاف مركز الثقل'],
      ],
    },
    {
      type: 'table',
      caption: 'الجدول 1-4 (الجزء الثاني · الخطوات 15–27): التحليل المتكرر والاعتماد وتجميد OML.',
      headers: ['الخطوة (Step)', 'المهمة الهندسية (Task)', 'المخرج / الربط في الكتاب'],
      rows: [
        ['15', 'تخطيط جسم الطائرة (Fuselage Layout): تخصيص المساحات (Space Claims)، مواقع الركاب والأمتعة والشحن.', 'تحجيم جسم الطائرة'],
        ['16', 'إجراء تحليل مفصل للاستقرار الساكن والديناميكي (Static & Dynamic Stability Analysis) عبر VLM ونظرية S&C الكلاسيكية.', 'نقطة التعادل NP والهامش'],
        ['17', 'تعديل هندسة أسطح الذيل وفق نتائج الاستقرار في الخطوة 16 لضمان تقارب الأنماط الديناميكية (Converging Dynamic Modes).', 'حلقات تعديل الهندسة'],
        ['18', 'تقييم تعديلات التخطيط: مسارات الأحمال الهيكلية، نظام التحكم (يدوي/هيدروليكي/طيران بالسلك Fly-by-wire)، الموازنة الديناميكية، أجهزة الرفع العالي، ومعدات الهبوط (ثلاثية/ذيلية، ثابتة/قابلة للسحب).', 'تخطيط الأنظمة والهيكل'],
        ['19', 'تعديل التصميم للحصول على خصائص انهيار حميدة (Benign Stall Characteristics) عبر Washout، المقاطع، الشرائح Slats، والقلابات Flaps.', 'هندسة الانهيار'],
        ['20', 'إجراء تحليل كبح مفصل (Detailed Drag Analysis) وصقل الهندسة لإزالة مناطق انفصال الجريان وإضافة أغطية الاتصال (Wing Fairings).', 'نموذج الكبح الدقيق'],
        ['21', 'إجراء تحليل أداء مفصل (الإقلاع، الصعود، الرحلة، المدى، الهبوط) وتحليلات الحساسية (Sensitivity Analyses) ومنحنى الحمولة مقابل المدى (Payload-vs-Range).', 'تحليل الأداء الشامل'],
        ['22', 'التحسين والتنقيح (Optimize and Refine) حيثما أمكن.', 'التحسين التصميمي'],
        ['23', 'إجراء التقييم التنظيمي والإجابة بنعم على 3 أسئلة: (1) هل يستوفي اللوائح؟ (2) هل يحقق متطلبات الخطوة 1؟ (3) هل يلبي المهمة؟ وإلا العودة للخطوة 10.', 'بوابة المراجعة التنظيمية'],
        ['24', 'تجميد خط القالب الخارجي (Freeze OML) بإصدار نموذج مجسم إلكتروني مضبوط الوثائق (Document Controlled Solid Model).', 'تجميد التصميم المفاهيمي'],
        ['25', 'إنشاء مخطط السرعة ومعامل الحمل (V-n Diagram).', 'غلاف الأحمال (الفصل 17)'],
        ['26', 'إجراء تحليل الأحمال التفصيلي (Detailed Load Analysis).', 'أحمال التصميم التفصيلي'],
        ['27', 'الانتقال إلى مرحلة التصميم الأولي (Preliminary Design Phase) لطائرة POC.', 'نهاية الخوارزمية المفاهيمية'],
      ],
    },
    {
      type: 'prose',
      html: `<h3>1.4.2 تنفيذ خوارزمية التصميم المفاهيمي (Implementation in 3D Spreadsheets)</h3>
<p>تُنفَّذ الخوارزمية بكفاءة في جداول بيانات ثلاثية الأبعاد (3D Spreadsheets) تحتوي على أوراق عمل متعددة مرتبطة هرمياً بصفحة رئيسية تسمى <b>«التبويب العام» (General Tab)</b> كمركز معلومات (Information Hub). أي معامل مشترك (مثل باع الجناح) يُدخل مرة واحدة في General Tab فينعكس تلقائياً في تحليل الأوزان والكبح والذيل والأداء والاستقرار. ولضمان الاتساق داخل الفريق، يُوصى بكتابة دوال برمجية موحدة (مثل دالة الكبح <code>CD(Href, Vtas, df, ldg)</code> بلغة VBA) وتمييز خلايا إدخال المستخدم عن خلايا المعادلات بألوان واضحة لتجنب الخطأين الشائعين: <b>(1) كتابة أرقام ثابتة بدل المعادلات (Hardcoding Numbers)</b>، و<b>(2) تأجيل بناء قابلية التكرار (Iteration) لنهاية المشروع</b>.</p>`,
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'تطبيق فلسفة «التبويب العام» (General Tab) داخل هذا الكتاب الحي',
      html: '<p>هذا الكتاب يطبق المبدأ نفسه تماماً بدون أي أرقام ثابتة (No Hardcoding): مخزن المحاكاة الموحّد (Simulation Store) هو «التبويب العام»، والحلّال <code>analyze()</code> هو دالة التحليل المشتركة. عندما تحرك أي مؤشر في المختبر أدناه، تتحدث الطائرة ثلاثية الأبعاد والمعادلات والرسوم كلها في اللحظة نفسها.</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-tail-volume',
        title: 'الخطوة 8: معاملات حجم الذيل الأفقي والرأسي (Tail Volume Coefficients V_HT & V_VT)',
        tex: String.raw`V_{HT} = \frac{S_{HT}\,\ell_{HT}}{S\,\bar{c}}, \qquad V_{VT} = \frac{S_{VT}\,\ell_{VT}}{S\,b}, \qquad AR = \frac{b^2}{S}`,
        vars: [
          { sym: 'V_{HT}', name: 'معامل حجم الذيل الأفقي (Horizontal Tail Volume Coefficient)', unit: '—' },
          { sym: 'V_{VT}', name: 'معامل حجم الذيل الرأسي (Vertical Tail Volume Coefficient)', unit: '—' },
          { sym: 'S_{HT}, S_{VT}', name: 'مساحة الذيل الأفقي والرأسي (H-Tail & V-Tail Area)', unit: 'm²' },
          { sym: '\\ell_{HT}, \\ell_{VT}', name: 'ذراع الذيل (Tail Moment Arm)', unit: 'm' },
          { sym: '\\bar{c}', name: 'الوتر الديناميكي الهوائي المتوسط (Mean Aerodynamic Chord, MAC)', unit: 'm' },
        ],
        note: 'في طائرات الطيران العام النموذجية، تتراوح قيم V_HT غالباً بين 0.50 و0.85، وقيم V_VT بين 0.03 و0.06. لاحظ كيف تتغير V_HT وV_VT تلقائياً كلما غيّرت مساحة الجناح أو باعه في الخطوة 7 أو 9.',
        live: (ctx) => {
          const vht = (ctx.config.h_area_m2 * ctx.config.h_arm_m) / Math.max(ctx.config.area_m2 * ctx.output.wing.mac, 1e-6);
          const vvt = (ctx.config.v_area_m2 * ctx.config.h_arm_m) / Math.max(ctx.config.area_m2 * ctx.config.span_m, 1e-6);
          return {
            substitution: String.raw`V_{HT} = \frac{${fmt(ctx.config.h_area_m2, 2)} \times ${fmt(ctx.config.h_arm_m, 2)}}{${fmt(ctx.config.area_m2, 2)} \times ${fmt(ctx.output.wing.mac, 2)}} = ${fmt(vht, 3)},\quad V_{VT} = ${fmt(vvt, 4)}`,
            rows: [
              { label: 'معامل حجم الذيل الأفقي (H-Tail Volume)', sym: 'V_{HT}', value: fmt(vht, 3), unit: '—', accent: 'accent' },
              { label: 'معامل حجم الذيل الرأسي (V-Tail Volume)', sym: 'V_{VT}', value: fmt(vvt, 4), unit: '—', accent: 'accent' },
              { label: 'نسبة الاستطالة (Aspect Ratio)', sym: 'AR', value: fmt(ctx.output.wing.ar, 2), unit: '—', accent: 'lift' },
              { label: 'الوتر المتوسط (MAC)', sym: '\\bar{c}', value: fmt(ctx.output.wing.mac, 3), unit: 'm', accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-static-margin',
        title: 'الخطوات 13–17: حلقة الاستقرار الطولي الساكن والهامش الساكن (Static Margin & Neutral Point Check)',
        tex: String.raw`SM = \frac{x_{NP} - x_{CG}}{\bar{c}} = -\frac{C_{m,\alpha}}{C_{L,\alpha}}`,
        vars: [
          { sym: 'SM', name: 'الهامش الساكن (Static Margin)', unit: '—' },
          { sym: 'x_{NP}', name: 'موقع نقطة التعادل من VLM (Neutral Point Position)', unit: 'm' },
          { sym: 'x_{CG}', name: 'موقع مركز الثقل (Center of Gravity Position)', unit: 'm' },
          { sym: 'C_{m,\\alpha}', name: 'مشتقة عزم الانحدار (Pitching Moment Slope)', unit: 'rad⁻¹' },
        ],
        note: 'في مخطط التدفق (الشكل 1-11)، إذا كان الاستقرار غير مقبول (NO)، نعود لتعديل هندسة الجناح والذيل (Morph/Modify Tail & Wing Geometry) ثم نعيد حل VLM.',
        live: (ctx) => ({
          substitution: String.raw`SM = \frac{${fmt(ctx.output.x_np_m, 3)} - ${fmt(ctx.config.x_cg_m, 3)}}{${fmt(ctx.output.wing.mac, 3)}} = ${fmt(ctx.output.static_margin, 4)}\;(${fmt(ctx.output.static_margin * 100, 1)}\%\ \text{MAC})`,
          rows: [
            { label: 'نقطة التعادل (Neutral Point)', sym: 'x_{NP}', value: fmt(ctx.output.x_np_m, 3), unit: 'm', accent: 'drag' },
            { label: 'مركز الثقل (Center of Gravity)', sym: 'x_{CG}', value: fmt(ctx.config.x_cg_m, 3), unit: 'm', accent: 'weight' },
            { label: 'الهامش الساكن (Static Margin)', sym: 'SM', value: `${fmt(ctx.output.static_margin * 100, 1)}%`, unit: 'MAC', accent: ctx.output.is_unstable ? 'danger' : 'thrust' },
            { label: 'بوابة الاستقرار (Stability Gate)', sym: 'S\\&C', value: ctx.output.is_unstable ? 'غير مستقر (NO — عدّل الذيل/CG)' : 'مستقر طولياً (YES — OK)', accent: ctx.output.is_unstable ? 'danger' : 'thrust' },
          ],
        }),
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-climb-range',
        title: 'الخطوة 21: تحليل الأداء الشامل — معدل الصعود ومدى بريجيه (Climb Rate & Breguet Range)',
        tex: String.raw`ROC = \frac{P_{\text{avail}} - P_{\text{req}}}{W}, \qquad R = \frac{\eta}{g\,c_p}\left(\frac{L}{D}\right)\ln\!\left(\frac{W_0}{W_1}\right)`,
        vars: [
          { sym: 'ROC', name: 'معدل الصعود (Rate of Climb)', unit: 'm/s' },
          { sym: 'P_{\\text{avail}}', name: 'القدرة المتاحة عند الارتفاع (Power Available)', unit: 'W' },
          { sym: 'P_{\\text{req}}', name: 'القدرة المطلوبة للطيران المستوي (Power Required)', unit: 'W' },
          { sym: 'R', name: 'المدى (Breguet Range)', unit: 'km' },
        ],
        note: 'الخطوة 21 تختبر كامل غلاف الطيران (Flight Envelope). إذا لم يحقق الأداء متطلبات الخطوة 1 في البوابة التنظيمية (الخطوة 23)، تعود الخوارزمية إلى الخطوة 10.',
        live: (ctx) => ({
          substitution: String.raw`ROC = \frac{${fmt(ctx.output.p_avail_w, 0)} - ${fmt(ctx.output.p_req_w, 0)}}{${fmt(ctx.output.weights.weight_n, 0)}} = ${fmt(ctx.output.roc_ms, 2)}\ \text{m/s},\quad R = ${fmt(ctx.output.range_km, 0)}\ \text{km}`,
          rows: [
            { label: 'القدرة المتاحة (Power Available)', sym: 'P_{\\text{avail}}', value: fmt(ctx.output.p_avail_w / 1000, 1), unit: 'kW', accent: 'thrust' },
            { label: 'القدرة المطلوبة (Power Required)', sym: 'P_{\\text{req}}', value: fmt(ctx.output.p_req_w / 1000, 1), unit: 'kW', accent: 'drag' },
            { label: 'معدل الصعود (Rate of Climb)', sym: 'ROC', value: fmt(ctx.output.roc_ms, 2), unit: 'm/s', accent: ctx.output.roc_ms > 0 ? 'thrust' : 'danger' },
            { label: 'المدى التقديري (Breguet Range)', sym: 'R', value: fmt(ctx.output.range_km, 0), unit: 'km', accent: 'accent' },
          ],
        }),
      },
    },
    {
      type: 'lab',
      title: 'مختبر خوارزمية التصميم المفاهيمي: التكرار بين الجناح والذيل والدفع ومركز الثقل (Conceptual Design Iteration Lab)',
      intro: 'جرّب هنا دورات التكرار في الشكل 1-11 والخطوات 7 إلى 21: غيّر باع الجناح (Span) وزاوية الكنف (Sweep) ومساحة وذراع الذيل الأفقي (H-Tail) وموقع مركز الثقل (CG) وقدرة المحرك عند مستوى البحر (Sea-Level Power)، وراقب كيف تتحديث الهندسة ثلاثية الأبعاد وحلقة الاستقرار والأداء معاً.',
      params: [
        { key: 'span_m', label: 'باع الجناح (Wingspan — الخطوة 9)', symbol: 'b', unit: 'm', min: 7.5, max: 16.0, step: 0.2, decimals: 1 },
        { key: 'sweep_qc_deg', label: 'زاوية الكنف عند ربع الوتر (Quarter-Chord Sweep — الخطوة 9)', symbol: 'Λ_{c/4}', unit: 'deg', min: -5, max: 25, step: 0.5, decimals: 1 },
        { key: 'h_area_m2', label: 'مساحة الذيل الأفقي (H-Tail Area — الخطوة 8 و17)', symbol: 'S_{HT}', unit: 'm²', min: 1.5, max: 5.5, step: 0.1, decimals: 1 },
        { key: 'h_arm_m', label: 'ذراع الذيل (Tail Moment Arm — الخطوة 8 و17)', symbol: 'ℓ_{HT}', unit: 'm', min: 3.0, max: 6.5, step: 0.1, decimals: 1 },
        { key: 'x_cg_m', label: 'موقع مركز الثقل (CG Position — الخطوة 13 و14)', symbol: 'x_{CG}', unit: 'm', min: 2.0, max: 3.4, step: 0.02, decimals: 2 },
        { key: 'max_power_sl_w', label: 'قدرة المحرك عند مستوى البحر (Sea-Level Power — الخطوة 11)', symbol: 'P_{SL}', unit: 'W', min: 80000, max: 240000, step: 5000, decimals: 0 },
      ],
      note: 'هذه اللوحة تجسد فكرة «التبويب العام» (General Tab): تعديل متغير واحد يحدّث الوزن والهندسة وVLM ونقطة التعادل NP ومعدل الصعود والمدى دفعة واحدة.',
    },
    {
      type: 'results',
      title: 'لوحة القرار الهندسي الشاملة (Integrated Conceptual Design Dashboard)',
      metrics: [
        { label: 'نسبة الاستطالة (Aspect Ratio)', symbol: 'AR', digits: 2, accent: 'accent', value: (c) => c.output.wing.ar },
        { label: 'تحميل الجناح (Wing Loading)', symbol: 'W/S', unit: 'N/m²', digits: 1, accent: 'weight', value: (c) => c.output.weights.weight_n / Math.max(c.config.area_m2, 1e-6) },
        { label: 'نسبة الرفع إلى الكبح (L/D)', symbol: 'L/D', digits: 2, accent: 'thrust', value: (c) => c.output.ld_ratio },
        { label: 'سرعة الانهيار (Stall Speed)', symbol: 'V_stall', unit: 'm/s', digits: 2, accent: 'warn', value: (c) => c.output.v_stall_ms },
        { label: 'الهامش الساكن (Static Margin)', symbol: 'SM', digits: 3, accent: 'accent', value: (c) => c.output.static_margin },
        { label: 'معدل الصعود (Rate of Climb)', symbol: 'ROC', unit: 'm/s', digits: 2, accent: 'thrust', value: (c) => c.output.roc_ms },
        { label: 'المدى (Breguet Range)', symbol: 'R', unit: 'km', digits: 0, accent: 'lift', value: (c) => c.output.range_km },
        { label: 'التحمل (Endurance)', symbol: 'E', unit: 'h', digits: 2, accent: 'lift', value: (c) => c.output.endurance_hr },
        { label: 'حالة الاعتماد والانهيار (Gate)', symbol: 'Status', value: (c) => (c.output.is_stalled ? 'انهيار (Stalled)' : c.output.is_unstable ? 'غير مستقر (Unstable)' : 'سليم (Nominal)') },
      ],
    },
    {
      type: 'chart',
      chart: 'stability',
      title: 'بوابة التحقق في الخطوة 16: موضع مركز الثقل (CG) مقابل نقطة التعادل (NP)',
      caption: 'إذا تجاوز x_CG موضع x_NP للخلف يصبح الهامش الساكن سالباً، فتعيد الخوارزمية تحجيم الذيل أو تحريك مركز الثقل.',
    },
    {
      type: 'chart',
      chart: 'power',
      title: 'منحنى القدرة المتاحة مقابل القدرة المطلوبة (Power Available vs Required — الخطوة 21)',
      caption: 'الفارق الرأسي بين المنحنيين يحدد معدل الصعود (ROC) والسرعة القصوى الأفقية (V_max).',
    },

    /* ======================================================================
       1.5 ELEMENTS OF PROJECT ENGINEERING
       ====================================================================== */
    {
      type: 'heading',
      text: '1.5 عناصر هندسة المشاريع (Elements of Project Engineering)',
      sub: 'خطة المشروع، قيادة الفريق، مصفوفة المهام، مخططات جانت وPERT، مخطط عظمة السمكة، التوثيق، وبيت الجودة (House of Quality).',
    },
    {
      type: 'prose',
      html: `<p>لا يكتمل المشروع الهندسي بالمعادلات وحدها؛ فإدارة المشروع تدور حول <b>معرفة ما يجب فعله ومتى يجب فعله</b>.</p>
<ul>
  <li><b>1.5.1 خطة المشروع (Project Plan):</b> قائمة زمنية بالمهام وتواريخها. يجب أن تكون متوازنة: الخطة الفقيرة بالتفاصيل عديمة الجدوى، والمعقدة بإفراط تستنزف الجهد في الصيانة. تُبنى بـ (1) تحديد المعالم الرئيسية (Milestones) من البداية («بدء التصميم») إلى النهاية («الرحلة الأولى») ثم المعالم الوسطى («تجميد التصميم»، «اختبارات نفق الرياح»)، (2) تعيين التواريخ، (3) إسناد المهام اللازمة قبل كل معلم.</li>
  <li><b>1.5.2 قيادة الفريق (Team Leadership):</b> يقود العمل <b>مهندس المشروع / مدير المشروع (Project Engineer / Manager)</b> كحلقة وصل بين الإدارة العليا والمهندسين، ويُميَّز بست مهارات أساسية: <b>التواصل (Communication)</b>، <b>التنظيم (Organization)</b>، <b>بناء الفريق (Team Building)</b>، <b>القيادة (Leadership)</b>، <b>المرونة والتكيف (Coping)</b>، و<b>المهارة التقنية (Technological Skill)</b>، إلى جانب النزاهة (Integrity) والصدق بالحقائق (Truthfulness) وتحمل المسؤولية (Responsibility).</li>
  <li><b>1.5.3 إدارة المهام ومصفوفة المهام (Task Management and the Task Matrix):</b> مصفوفة ثنائية الأبعاد تضم أفقياً المشاريع الفرعية (Preliminaries، Cost، Weight، Thrust، Drag/Lift Modeling، Performance، S&amp;C، Structures) وعمودياً المهام المرقمة (مثل <code>W1</code>، <code>W2</code>) مع ربط كل عمود بفصول الكتاب ومهندس مسؤول وتاريخ بدء وانتهاء، لتنتج في أسفلها النماذج الهندسية المستهدفة (Solid Model، Cost Model، Weight Model، Thrust Model، Drag Model، Lift Model).</li>
  <li><b>1.5.4 مخططات جانت (Gantt Diagrams):</b> ابتكرها هنري جانت (Henry Gantt, 1861–1919)، وتعرض التدفق الزمني للمهام والأنشطة الفرعية بأشرطة أفقية مع الموارد والمعالم (Milestones).</li>
  <li><b>1.5.5 مخططات PERT (Program Evaluation and Review Technique):</b> طُوِّرت أواخر الخمسينيات لبرنامج صواريخ بولاريس بالبحرية الأمريكية (وسابقة لطريقة المسار الحرج Critical Path Method, CPM)، وتعرض المشروع كشبكة عُقد وأسهم لتحديد <b>المسار الحرج (Critical Path)</b> باستخدام ثلاثة تقديرات زمنية لكل مهمة: متفائل (Optimistic)، مرجح (Most Likely)، ومتشائم (Pessimistic).</li>
  <li><b>1.5.6 مخطط عظمة السمكة / إيشيكاوا (Fishbone / Ishikawa Diagram):</b> ابتكره الإحصائي الياباني كاورو إيشيكاوا (Kaoru Ishikawa, 1915–1989) لتحليل السبب والنتيجة (Cause-and-Effect)، ويُكيَّف في التصميم التمهيدي بجعل السهم الأفقي خطاً زمنياً والأضلاع مهام فرعية ملونة بحالة الإنجاز لعرض الصورة الكبرى (Big Picture) للإدارة.</li>
  <li><b>1.5.7 معايير التوثيق وتنظيم الرسومات (Documentation Standards and Drawing Organizing):</b> وضع نظام ترقيم قياسي مبكر لمذكرات التصميم (Design Notes) مثل <code>DN-S-053-A</code> (S للهياكل Structures، A للديناميكا الهوائية، P للدفع، M للأنظمة الميكانيكية) وشجرة الرسومات الرئيسية (Master Drawing List) مثل <code>DRW-F-R46-B</code> (رسم للجناح الأيمن RW، تجميعة القلاب F، الضلع Rib عند المحطة 46 بوصة، المراجعة B) لتفادي إهدار عشرات الدقائق يومياً في البحث عن الملفات.</li>
</ul>`,
    },
    {
      type: 'equation',
      block: {
        id: 'eq-pert-duration',
        title: 'تقدير زمن المهمة والتباين في مخطط PERT (PERT Three-Point Estimate — Section 1.5.5)',
        tex: String.raw`t_e = \frac{t_o + 4\,t_m + t_p}{6}, \qquad \sigma = \frac{t_p - t_o}{6}`,
        vars: [
          { sym: 't_e', name: 'الزمن المتوقع للمهمة (Expected Task Duration)', unit: 'days' },
          { sym: 't_o', name: 'التقدير المتفائل (Optimistic Estimate)', unit: 'days' },
          { sym: 't_m', name: 'التقدير الأكثر ترجيحاً (Most Likely Estimate)', unit: 'days' },
          { sym: 't_p', name: 'التقدير المتشائم (Pessimistic Estimate)', unit: 'days' },
          { sym: '\\sigma', name: 'الانحراف المعياري للزمن (Standard Deviation)', unit: 'days' },
        ],
        note: 'باستخدام مثال المرجع (t_o = 10، t_m = 14، t_p = 21 يوماً) ينتج زمن متوقع 14.5 يوماً. ونربطه هنا بحساسية تعقيد التصميم الحالي (مثلاً الكنف والوزن والاستقرار) لتقدير أثر تغييرات التكوين على جدول التحقق في نفق الرياح وVLM.',
        live: (ctx) => {
          const to = 10;
          const tm = 14;
          const tp = 21;
          const te = (to + 4 * tm + tp) / 6;
          const sigma = (tp - to) / 6;
          const penalty = (Math.abs(ctx.config.sweep_qc_deg) > 5 ? 1.15 : 1.0) * (ctx.output.is_unstable ? 1.25 : 1.0);
          return {
            substitution: String.raw`t_e = \frac{10 + 4(14) + 21}{6} = ${fmt(te, 2)}\ \text{days},\quad \sigma = \frac{21 - 10}{6} = ${fmt(sigma, 2)}\ \text{days}`,
            rows: [
              { label: 'الزمن المرجعي المتوقع في PERT (Baseline PERT t_e)', sym: 't_e', value: fmt(te, 2), unit: 'days', accent: 'accent' },
              { label: 'الانحراف المعياري (Std. Deviation)', sym: '\\sigma', value: fmt(sigma, 2), unit: 'days', accent: 'warn' },
              { label: 'معامل مخاطرة الجدول لتكوينك الحالي (Schedule Risk Factor)', sym: 'k_{\\text{risk}}', value: fmt(penalty, 2), unit: '×', accent: penalty > 1 ? 'danger' : 'thrust' },
              { label: 'الزمن المعدّل لاختبار التكوين الحالي (Adjusted Duration)', sym: 't_{e,\\text{adj}}', value: fmt(te * penalty, 2), unit: 'days', accent: penalty > 1 ? 'warn' : 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'prose',
      html: `<h3>1.5.8 نشر وظيفة الجودة وبيت الجودة (Quality Function Deployment, QFD &amp; House of Quality, HQ)</h3>
<p>طوَّر هذه المنهجية المتخصصان اليابانيان <b>د. يوجي أكاو (Dr. Yoji Akao)</b> و<b>شيغيرو ميزونو (Shigeru Mizuno)</b> لتحويل رغبات العملاء الغامضة (مثل «لا أريد دفع الكثير على الصيانة» ← الموثوقية Reliability القابلة للقياس بمعدل الأعطال) إلى أوزان رقمية تحدد أين يجب تركيز الجهد الهندسي، عبر خطوات «بيت الجودة» الست:</p>
<ol>
  <li><b>الخطوة 1 — مصفوفة متطلبات العميل (Customer Requirements Matrix):</b> تقييم المتطلبات من 1 إلى 5 وتحويلها إلى نسب مئوية (سريع Fast = 3.0 / 16.2%، كفء Efficient = 5.0 / 27.0%، موثوق Reliable = 4.5 / 24.3%، فسيح Spacious = 4.0 / 21.6%، غير مكلف Inexpensive = 2.0 / 10.8%؛ المجموع = 18.5).</li>
  <li><b>الخطوة 2 — المتطلبات / التحديات التقنية (Technical Requirements / Engineering Challenges):</b> مثل حجم الطائرة (Size of Aircraft)، الكبح (Drag)، قدرة الرفع (Lift Capability)، الوزن (Weight)، تكلفة الإنتاج (Production Cost)، والقدرة (Power BHP).</li>
  <li><b>الخطوة 3 — السقف والواجهة (Roof &amp; Fascia):</b> تبين الواجهة (Fascia) الاتجاه المرغوب بسهم للأعلى (مثل Power وLift) أو للأسفل (مثل Drag وWeight وProduction Cost)، بينما يوضح السقف (Roof) العلاقات المتبادلة بين التحديات باستخدام الرموز <code>NN</code> (سلبية قوية)، <code>N</code> (سلبية)، <code>P</code> (إيجابية)، <code>PP</code> (إيجابية قوية).</li>
  <li><b>الخطوة 4 — مصفوفة العلاقات البينية (Interrelationship Matrix):</b> وزن أثر كل تحدٍ هندسي على كل متطلب عميل بمقياس <b>9</b> (تأثير كبير)، <b>3</b> (متوسط)، <b>1</b> (ضعيف)، مع ترك الخلية فارغة عند انعدام التأثير.</li>
  <li><b>الخطوة 5 — مصفوفة الأهداف (Targets Matrix):</b> الضرب التبادلي لنسب أهمية العميل في أوزان العلاقات البينية ثم حساب النسبة المئوية لتحديد الأولويات الهندسية القصوى.</li>
  <li><b>الخطوة 6 — مصفوفة المقارنة (Comparison Matrix):</b> تقييم تصميمنا مقابل المنافسين (Competitor AC 1 &amp; AC 2) بالاعتماد على أرقام صلبة (مثل معاملات الكبح وسرعة الرحلة) لا الآراء الشخصية.</li>
</ol>`,
    },
    {
      type: 'table',
      caption: 'الجدول 1-ب: خلاصة مصفوفة بيت الجودة المكتملة (Completed House of Quality — Figure 1-24).',
      headers: ['متطلب العميل (Customer Req.)', 'الأهمية %', 'حجم الطائرة (Size)', 'الكبح (Drag)', 'الرفع (Lift)', 'الوزن (Weight)', 'تكلفة الإنتاج (Cost)', 'القدرة (Power BHP)'],
      rows: [
        ['سريع (FAST · 3.0)', '16.2%', '9', '9', '3', '9', '9', '9'],
        ['كفء (EFFICIENT · 5.0)', '27.0%', '1', '9', '9', '—', '9', '3'],
        ['موثوق (RELIABLE · 4.5)', '24.3%', '1', '—', '—', '—', '1', '3'],
        ['فسيح (SPACIOUS · 4.0)', '21.6%', '9', '3', '—', '—', '3', '1'],
        ['غير مكلف (INEXPENSIVE · 2.0)', '10.8%', '3', '3', '3', '9', '9', '9'],
        ['المجموع الموزون (Target Score T_j)', '24.73', '4.24', '4.86', '3.24', '2.43', '5.76', '4.19'],
        ['النسبة المئوية للأولوية (%)', '100%', '17.2%', '19.7%', '13.1%', '9.8%', '23.3% (الأول)', '16.9%'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-hoq-target',
        title: 'معادلة أولويات بيت الجودة وربطها بمشروع الطائرة (House of Quality Target Score — Figure 1-23)',
        tex: String.raw`T_j = \sum_{i=1}^{5} w_i\,r_{ij}, \qquad T_{\text{SIZE}} = 0.162(9)+0.270(1)+0.243(1)+0.216(9)+0.108(3) = 4.24`,
        vars: [
          { sym: 'T_j', name: 'الدرجة المستهدفة للتحدي الهندسي (Target Score)', unit: '—' },
          { sym: 'w_i', name: 'الوزن النسبي لمتطلب العميل (Customer Importance Weight)', unit: '—' },
          { sym: 'r_{ij}', name: 'شدة العلاقة البينية 9 / 3 / 1 (Interrelationship Rating)', unit: '—' },
        ],
        note: 'تُظهر نتيجة بيت الجودة أن «تكلفة الإنتاج» (23.3%) و«الكبح» (19.7%) هما الأولويتان القصويان للتركيز الهندسي. أدناه قراءة الحلّال الحيّة للكبح الطفيلي والمستحث والقدرة للتصميم الحالي.',
        live: (ctx) => ({
          substitution: String.raw`\text{Share}_{\text{COST}} = \frac{5.76}{24.73} = 23.3\%,\quad \text{Share}_{\text{DRAG}} = \frac{4.86}{24.73} = 19.7\%,\quad C_D = ${fmt(ctx.output.cd_total, 4)}`,
          rows: [
            { label: 'أولوية بيت الجودة #1: تكلفة الإنتاج (Production Cost)', sym: '23.3\\%', value: '5.76 / 24.73', accent: 'warn' },
            { label: 'أولوية بيت الجودة #2: الكبح الكلي (Drag)', sym: '19.7\\%', value: `C_D = ${fmt(ctx.output.cd_total, 4)} (${fmt(ctx.output.drag_n, 0)} N)`, accent: 'drag' },
            { label: 'حصة الكبح الطفيلي من الكبح الكلي (Zero-Lift Drag Share)', sym: 'C_{D,0}/C_D', value: `${fmt((ctx.output.cd0 / Math.max(ctx.output.cd_total, 1e-6)) * 100, 1)}%`, accent: 'drag' },
            { label: 'كفاءة استهلاك الرحلة الحالية (L/D Ratio)', sym: 'L/D', value: fmt(ctx.output.ld_ratio, 2), unit: '—', accent: 'thrust' },
          ],
        }),
      },
    },
    {
      type: 'lab',
      title: 'مختبر خفض الكبح وتحسين الكفاءة بناءً على مخرجات بيت الجودة (HOQ Drag-Reduction & Refinement Lab)',
      intro: 'استجابةً لمخرجات بيت الجودة التي جعلت الكبح (Drag, 19.7%) وتكلفة الإنتاج على قمة الأولويات، اضبط سماكة المقطع (Airfoil Thickness) وقطر جسم الطائرة (Fuselage Diameter) وكفاءة المروحة (Propeller Efficiency) وزاوية الهجوم (Angle of Attack) لخفض الكبح C_D ورفع نسبة L/D.',
      params: [
        { key: 'thickness_ratio', label: 'نسبة سماكة المقطع (Thickness-to-Chord Ratio)', symbol: 't/c', unit: '—', min: 0.06, max: 0.20, step: 0.01, decimals: 2, hint: 'تقليل t/c يخفض الكبح الطفيلي C_D0 لكنه يصعّب التصميم الإنشائي لجناح خفيف الوزن.' },
        { key: 'fuselage_diameter_m', label: 'قطر جسم الطائرة (Fuselage Diameter)', symbol: 'd_f', unit: 'm', min: 0.85, max: 1.80, step: 0.05, decimals: 2, hint: 'زيادة القطر تلبي متطلب العميل «فسيح Spacious» (21.6%) لكنها تزيد المساحة المبللة والكبح.' },
        { key: 'prop_efficiency', label: 'كفاءة المروحة (Propeller Efficiency)', symbol: '\\eta_p', unit: '—', min: 0.60, max: 0.90, step: 0.02, decimals: 2 },
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: 'α', unit: 'deg', min: -2, max: 14, step: 0.2, decimals: 1 },
      ],
    },

    /* ======================================================================
       1.6 PRESENTING THE DESIGN PROJECT
       ====================================================================== */
    {
      type: 'heading',
      text: '1.6 عرض وتقديم مشروع التصميم (Presenting the Design Project)',
      sub: '«الصورة تغني عن ألف كلمة» — من المساقط الثلاثة وCAD وFEA وCFD إلى التقارير الهندسية ورسومات التصنيع.',
    },
    {
      type: 'prose',
      html: `<p>يشارك المهندس في العديد من الاجتماعات ومراجعات التصميم (Design Reviews) حيث يناقش خبراء التخصصات المختلفة نقاط القوة والضعف في التصميم الجديد. ولا توجد أداة أقوى لشرح فكرة هندسية من الشكل والصورة والمخطط التوضيحي. وتشمل أدوات العرض السبعة الأساسية:</p>
<ol>
  <li><b>الرسومات ثلاثية المساقط (Three-View Drawings):</b> تعرض المسقط العلوي (Top)، والجانبي (Side)، والأمامي (Frontal)، وتُعد جزءاً لا غنى عنه في أي ملف تقديم مقترح، وغالباً ما تُرفق برسم منظوري ثلاثي الأبعاد (3D Perspective Rendering).</li>
  <li><b>صور النمذجة الصلبة (Images Using Solid Modelers / CAD):</b> حلّت برامج مثل Solidworks وCATIA محل طاولات الرسم القديمة منذ أواخر الثمانينيات، وتستخدم <b>أسطح NURBS</b> لتعريف خط القالب الخارجي (OML) بدقة رياضية تامة وإنتاج صور واقعية (مثل دمج النموذج على خلفية جوية على ارتفاع 18,000 ft للاجتماعات التسويقية والهندسية).</li>
  <li><b>صور محللات العناصر المحدودة (Images Using Finite Element Modelers, FEA):</b> تكشف مسارات الأحمال ومناطق <b>تركيز الإجهادات (Stress Concentrations)</b> (كما في عارضة القص الأمامية للهيكل Carry-through Spar عند التحميل غير المتماثل)، لكن يجب الحذر من الثقة العمياء بصورها البراقة لأنها لا تطابق الواقع دائماً.</li>
  <li><b>صور ديناميكا الموائع الحسابية (Computational Fluid Dynamics, CFD):</b> تتنبأ بالتدفق ثلاثي الأبعاد عبر خطوط الانسياب (Streamlines) وتخطيط الزيت (Oil Flow) وحل معادلات نافيه-ستوكس (Navier-Stokes)، وتحتاج أيضاً إلى عين هندسية ناقدة ولا تُصدَّق تلقائياً دون تحقق.</li>
  <li><b>الرسومات المقطعية (Cutaway Drawings):</b> تُظهر التعقيد الداخلي للهيكل والأنظمة والمحركات والمقصورة في رسم واحد شامل (مثل طائرة الأعمال الطلابية Atmos 750 المعتمدة وفق Part 25).</li>
  <li><b>التقارير الهندسية (Engineering Reports):</b> عمل المهندس ذهني بالأساس، والتقرير الهندسي هو ما يحوّل التفكير غير الملموس إلى أصل مادي تحتفظ به المؤسسة (اشتقاقات رياضية، إعداد اختبارات، تبرير تصنيع، تحليل تكلفة). يجب أن يكون التقرير <b>موضوعياً (Objective)، موجزاً (Concise)، ومفصلاً (Detailed)</b>؛ والخطأ الشائع للمبتدئين هو إهمال توثيق ما «يبدو بديهياً»، لأن العودة للملف بعد سنوات — أو الدفاع عنه في إفادات قانونية أمام المحاكم — تعتمد كلياً على دقة التوثيق.</li>
  <li><b>الرسومات الهندسية (Engineering Drawings):</b> يعدّها الرسام الهندسي المتخصص (Drafter) متضمنةً <b>تراكمات التفاوتات (Tolerance Stack-ups)</b> و<b>قائمة المواد (Bill of Materials, BOM)</b>، وتنقسم إلى: <b>رسومات الأجزاء (Part Drawings)</b> لأبعاد القطع المفردة، و<b>رسومات التجميع (Assembly Drawings)</b> لكيفية ربطها. تحتاج الطائرة المصنعة من مجموعات (Kit Plane) إلى 100–200 رسم، وطائرة الطيران العام (GA) إلى نحو <b>10,000 رسم</b>، والمقاتلة أو الطائرة التجارية إلى <b>50,000–100,000+ رسم</b> (تطلّبت طائرة Boeing 747 الأصلية 75,000 رسم!).</li>
</ol>`,
    },
    {
      type: 'dialogue',
      scene: 'غرفة مراجعة التصميم في الحظيرة (Hangar Design Review) — الساعة 08:15',
      lines: [
        { who: 'م/ حسن حسني', role: 'رئيس المهندسين (Chief Engineer)', text: 'يا هاني، لاحظت أنك بدأت برسم الشكل الخارجي للطائرة قبل أن تحسب تحميل الجناح (Wing Loading, W/S) أو معاملات حجم الذيل (V_HT, V_VT). في خوارزمية الكتاب، الرسم لا يبدأ قبل الخطوة العاشرة!', tone: 'chief' },
        { who: 'م/ هاني رمزي', role: 'مهندس مبتدئ (Junior Engineer)', text: 'ظننت أن الرسم أولاً يوضح الفكرة للإدارة، كما أنني ثبتُّ قيمة الكبح الطفيلي C_D0 رقماً جاهزاً في الجدول لأسرّع الحساب.', tone: 'junior' },
        { who: 'م/ نيللي كريم', role: 'مهندسة الديناميكا الهوائية (Aerodynamics Engineer)', text: 'كتابة أرقام ثابتة (Hardcoding Numbers) هي الفخ الأكبر! عندما غيرنا نسبة الاستدقاق (Taper Ratio) وموقع مركز الثقل (CG) الآن في المختبر، تغيرت نقطة التعادل (NP) ومعدل الصعود (ROC) ومعامل الانهيار معاً. لهذا نبني «التبويب العام» (General Tab) بحيث يتحدث كل شيء تلقائياً.', tone: 'aero' },
        { who: 'م/ حسن حسني', role: 'رئيس المهندسين (Chief Engineer)', text: 'وتذكّر أيضاً بيت الجودة (House of Quality): تكلفة الإنتاج والكبح هما صاحبا الوزن الأكبر. وثّق كل فرضية في مذكرة تصميم مرقمة DN-A-001-A قبل تجميد خط القالب الخارجي (OML).', tone: 'chief' },
        { who: 'طلعت زكريا', role: 'مسؤول البوفيه', text: 'حسب فلسفة تويوتا للهدر السبعة (Seven Wastes)، تقديم القهوة بعد انتهاء المراجعة هو هدر «انتظار» (Waiting Waste) — لذا القهوة جاهزة الآن بنظام Just-in-Time!', tone: 'cafe' },
      ],
    },
    {
      type: 'steps',
      title: 'خريطة الطريق العملية لمهندس التصميم المبتدئ (Practitioner Checklist)',
      items: [
        'ابدأ دائماً بكتابة <b>متطلبات المهمة (Mission Requirements)</b> والأساس التنظيمي (Certification Basis: 14 CFR Part 23 / CS-23 / LSA) قبل لمس أي رسم.',
        'اتبع <b>خوارزمية التصميم المفاهيمي (27 خطوة)</b> بتسلسلها: مخطط القيود (Constraint Diagram) ← الأوزان الأولية ← تحجيم الجناح والذيل ← الرسم في الخطوة 10.',
        'ابنِ نموذجك على مبدأ <b>التبويب العام (General Tab)</b>: لا تكتب أرقاماً ثابتة بدل المعادلات (Never Hardcode)، واضبط المعادلات للتكرار من اليوم الأول.',
        'تحقّق مبكراً من <b>نمو الوزن (5%–10% Weight Growth)</b> و<b>سهولة التصنيع (Ease of Manufacturing)</b> و<b>إمكانية الوصول للصيانة (A&amp;P Accessibility)</b>.',
        'استخدم <b>مصفوفة المهام (Task Matrix)</b> ومخطط <b>PERT / Gantt</b> و<b>بيت الجودة (HQ)</b> لتوجيه جهد الفريق نحو أعلى الأولويات (مثل خفض الكبح وتكلفة الإنتاج).',
        'وثّق الحسابات التي تبدو «بديهية» في <b>التقارير الهندسية (Engineering Reports)</b> ونظّم الرسومات بشجرة ترقيم واضحة قبل تجميد OML.',
      ],
    },
    {
      type: 'quiz',
      question: '1) وفق منهجية الفصل الأول، لماذا يُنصح بتأجيل رسم التكوين الأولي للطائرة (Sketching Candidate Configurations) إلى الخطوة 10 من خوارزمية التصميم المفاهيمي؟',
      options: [
        'لأن برامج CAD ثلاثية الأبعاد لا تعمل قبل حساب تكلفة الإنتاج.',
        'لأن المعلومات الهندسية الأساسية — وبخاصة تحجيم الجناح والذيل (الخطوتان 8 و9) ومعاملات القيود W/S وT/W — لا تتوفر قبل الخطوة 10.',
        'لأن تجميد خط القالب الخارجي (OML Freeze) يحدث في الخطوة 2.',
        'لأن المصمم التفصيلي هو الوحيد المخوّل بالرسم.',
      ],
      answer: 1,
      explain: 'قبل الخطوة 10 لا نكون قد استخرجنا W/S وT/W (الخطوات 4–7) ولا مساحات وأبعاد الذيل والجناح (الخطوتان 8 و9)، لذا فإن أي رسم يسبق الخطوة 10 سيكون مجرد تخمين غير دقيق (A shot in the dark).',
    },
    {
      type: 'quiz',
      question: '2) ما التغيير الجوهري الذي أدخله التعديل 64 على لائحة 14 CFR Part 23 («New Part 23») في 31 أغسطس 2017 مقارنة بالنسخة القديمة؟',
      options: [
        'إلغاء الحاجة إلى شهادة النوع (Type Certificate) تماماً لجميع الطائرات.',
        'فرض سرعة انهيار موحدة لا تتجاوز 45 KCAS على جميع طائرات رجال الأعمال النفاثة.',
        'الانتقال من المعايير الوصفية/الإلزامية (Prescriptive) إلى المعايير القائمة على الأداء (Performance-Based) وإجازة معايير ASTM التوافقية، مع إلغاء القيد الثابت 61 KCAS في §23.2110.',
        'استبدال إدارة الطيران الفيدرالية (FAA) بوكالة EASA داخل الولايات المتحدة.',
      ],
      answer: 2,
      explain: 'التعديل 64 استبدل القيود الوصفية الجامدة (مثل حد 61 KCAS في §23.49(c)) بمعايير قائمة على الأداء (§23.2110) ومعايير توافقية (Consensus Standards مثل ASTM F3264-18) مع تصنيف الطائرات بمستويات الشهادة 1–4 ومستويات الأداء Low/High.',
    },
    {
      type: 'quiz',
      question: '3) في مثال «بيت الجودة» (House of Quality, HQ) لطائرة الطيران العام الخفيفة في القسم 1.5.8، ما هما التحديان الهندسيان اللذان حصلا على أعلى نسبة أهمية مستهدفة للتركيز التطويري؟',
      options: [
        'الوزن (Weight) وحجم الطائرة (Size of Aircraft).',
        'تكلفة الإنتاج (Production Cost بنسبة 23.3%) والكبح (Drag بنسبة 19.7%).',
        'قدرة الرفع (Lift Capability) فقط.',
        'الجماليات (Aesthetics) وسهولة الوصول للمحرك.',
      ],
      answer: 1,
      explain: 'بعد ضرب أوزان أهمية العميل في مصفوفة العلاقات البينية (9/3/1) وقسمتها على المجموع (24.73)، تصدرت تكلفة الإنتاج (5.76 = 23.3%) ثم الكبح (4.86 = 19.7%) قائمة الأولويات الهندسية.',
    },
    {
      type: 'callout',
      tone: 'success',
      title: 'المراجع المعتمدة في الفصل الأول (Chapter 1 References)',
      html: '<p>يستند محتوى هذا الفصل بالكامل إلى الفصل الأول من مرجع <b>General Aviation Aircraft Design: Applied Methods and Procedures</b> (الطبعة الثانية، Elsevier 2022)، مستشهداً بمصادر رئيسية تشمل: وثائق FAA وEASA (14 CFR Part 23 &amp; CS-23، وأمر FAA 8130.2J، وتقرير التعديل 64)، وجو ساتر (<i>747 – Creating the World’s First Jumbo Jet</i>)، وإغبرت تورنبيك (<i>Synthesis of Subsonic Aircraft Design</i>)، ودانيال رايمر (<i>Aircraft Design: A Conceptual Approach</i>)، وليلاند نيكولاي (<i>Fundamentals of Aircraft and Airship Design</i>)، وجون أندرسون (<i>The Grand Designers</i>)، ومواصفة ASTM F2245-18 وF3264-18، وأبحاث PERT (Malcolm et al., 1959) والهدر السبعة (McBride, 2003).</p>',
    },
    {
      type: 'summary',
      points: [
        'التصميم المفاهيمي (Conceptual Design) يتطلب معرفة شمولية متعددة التخصصات بالطائرة كمنظومة، بينما يركز التصميم التفصيلي (Detail Design) بعمق على نظام محدد.',
        'تتداخل المراحل السبع لتصميم الطائرة واقعياً، ويُعد تجميد خط القالب الخارجي (OML Configuration Freeze) وبناء طائرة إثبات المفهوم (POC) محطتين محوريتين قبل شهادة النوع (TC).',
        'يجب التحجيم لهامش نمو وزن (5%–10%) ومراعاة سهولة التصنيع (مثل جدوى الألمنيوم مقابل المركبات في DAPCA-IV) وسهولة الصيانة (A&P) والهندسة الرشيقة (Lean / 7 Wastes) وفرق IPT.',
        'التحول إلى New 14 CFR Part 23 نقل الاعتماد من القواعد الوصفية (Prescriptive مثل 61 KCAS) إلى معايير الأداء (Performance-Based) ومعايير ASTM التوافقية.',
        'خوارزمية التصميم المفاهيمي (27 خطوة) عملية تكرارية تُدار عبر جداول بيانات مترابطة («التبويب العام» General Tab) خالية من الأرقام الثابتة (Hardcoding).',
        'نجاح المشروع يعتمد على أدوات هندسة المشاريع (Task Matrix، Gantt، PERT، Fishbone، QFD / House of Quality) والتوثيق الهندسي والرسومي الدقيق.',
      ],
    },
  ],
};
