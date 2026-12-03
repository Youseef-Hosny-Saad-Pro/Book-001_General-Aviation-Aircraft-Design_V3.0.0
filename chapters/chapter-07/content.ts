import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-07',
  number: 7,
  part: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  partLabel: 'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  kicker: 'الفصل السابع · اختيار وحدة القدرة والمحرك (Selecting the Powerplant)',
  title: 'اختيار وحدة القدرة والمحرك (Selecting the Powerplant)',
  subtitle:
    'وحدة القدرة (Powerplant) هي ما يجعل الطيران الأثقل من الهواء ممكناً؛ من المحركات المكبسية (Piston Engines) ونموذج Gagg–Ferrar ومعادلة Petty، إلى التوربينية الغازية (Gas Turbines) وتصميم مآخذ الهواء دون الصوتية (Subsonic Inlets)، ثم الدفع الكهربائي والبطاريات والخلايا الشمسية وخلايا الوقود (Electric Motors, Batteries, Solar PV & Fuel Cells).',
  readingMinutes: 50,
  objectives: [
    'اختيار فئة وحدة القدرة المناسبة (Powerplant Class) عبر خرائط التشغيل والكفاءة (Operational & Efficiency Maps) وفهم التبعات التصميمية كالانضغاط الجوي للمقصورة (Cabin Pressurization).',
    'تطبيق تعريفات القدرة والطاقة والوقود (Energy, Work, Power & Fuels) والدورات الحرارية: دورة أوتو (Otto Cycle) ودورة برايتون (Brayton Cycle).',
    'تقدير قدرة المحرك المكبسي (Piston Engine Power) مع الارتفاع ودرجة الحرارة عبر نموذج جاج-فيرار (Gagg–Ferrar Model) والشحن التوربيني (Turbo-Normalization) ومعادلة بيتي (Petty Equation)، وتصميم مآخذ التبريد ومخارجه (Cooling Inlet & Exit Sizing).',
    'تمييز محركات التوربين الغازي (Gas Turbine Engines): التوربوبروب (Turboprop) والتربوجت (Turbojet) والتربوفان (Turbofan) وحساب القدرة الدفعية المكافئة (THP) ونسبة الالتفاف (BPR) وهندسة ناشر المدخل دون الصوتي (Subsonic Diffuser Inlet).',
    'تحليل منظومات الدفع الكهربائي (Electric Propulsion) باستخدام قانون بيوكيرت (Peukert’s Law) ومنحنيات تفريغ تريمبلاي (Tremblay’s Method) ومردود السلسلة الكهربائية والقدرة الشمسية (Solar PV) وخلايا الوقود (PEM Fuel Cells).',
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
    h_arm_m: 4.45,
    v_area_m2: 1.73,
    max_power_sl_w: 134226.0,
    prop_efficiency: 0.8,
    bsfc_kg_per_ws: 7.604e-8,
    payload_mass_kg: 270.0,
    fuel_mass_kg: 144.2,
    reserve_fuel_kg: 22.0,
    ult_load_factor: 5.7,
    x_cg_m: 2.65,
    altitude_m: 2438.4,
    airspeed_ms: 63.0,
    alpha_deg: 2.8,
  },
  scene: {
    overlays: {
      forceVectors: true,
      axes: false,
      liftRibbon: true,
      cgNp: true,
      vlmPanels: false,
    },
    focus: 'prop',
    cameraPreset: 'perspective',
  },
  blocks: [
    {
      type: 'dialogue',
      scene: 'مكتب منظومات الدفع والتركيب الميكانيكي — أمام لوحة مقارنة المحركات',
      lines: [
        {
          who: 'م/ هاني رمزي',
          role: 'مهندس مشروع · سنة أولى في المكتب',
          tone: 'junior',
          text: 'يا هندسة، لدينا محرك مكبسي بقدرة 180 حصاناً عند مستوى البحر، لكن على ارتفاع 10,000 قدم لاحظت أن القدرة المتاحة هبطت بشكل واضح، بينما زميلنا يقترح استبداله بمحرك توربوبروب أخف وزناً أو منظومة كهربائية بالكامل!',
        },
        {
          who: 'م/ حسن حسني',
          role: 'كبير مهندسي التصميم',
          tone: 'chief',
          text: 'اختيار وحدة القدرة (Powerplant) ليس مجرد اختيار رقم قدرة من كتالوج؛ استبدال محرك مكبسي ثقيل بتوربوبروب أخف يضطرك لتمديد الأنف للأمام حفاظاً على مركز الثقل (CG Limits)، واختيار محرك نفاث يأخذك فوق 25,000 قدم فيفرض عليك ضغط المقصورة (Pressurization)!',
        },
        {
          who: 'م/ نيللي كريم',
          role: 'مهندسة ديناميكا هوائية',
          tone: 'aero',
          text: 'ولا تنسَ ضريبة التركيب (Installation Drag): في المحرك المكبسي قد تستهلك فتحة التبريد (Cooling Airflow) ما يقارب نصف قدرة المحرك كحرارة، وإذا أخطأت زاوية ناشر مدخل النفاث (Diffuser Included Angle) انفصل الجريان قبل الضاغط!',
        },
        {
          who: 'طلعت زكريا',
          role: 'مسؤول البوفيه · شاهد عيان على كل تجربة',
          tone: 'cafe',
          text: 'يعني إما أن تدفع ثمن الأكسجين في الارتفاعات العالية، أو ثمن وزن البطاريات على الأرض... الحل السحري دائماً له فاتورة في الهندسة!',
        },
      ],
    },
    {
      type: 'heading',
      text: '7.1 مقدمة في اختيار وحدة القدرة والطاقة والوقود (Introduction to Selecting the Powerplant)',
      sub: 'عملية الاختيار ذات الخطوتين، فئات المحركات الثماني، أساسيات الطاقة والعمل والقدرة، ومواصفات الوقود والديناميكا الحرارية.',
    },
    {
      type: 'prose',
      html: '<p>تُعد وحدة القدرة (Powerplant) هي المحرك الأساسي الذي يجعل الطيران الأثقل من الهواء (Heavier-than-Air Flight) ممكناً؛ إذ تولّد الدفع (Thrust) اللازم لتحقيق السرعة الجوية التي تصنع الرفع (Lift). وتُنفّذ عملية اختيار المحرك — بعد تحديد متطلبات الأداء — في خطوتين متكاملتين:<br/><b>(1) تحديد فئة المحرك (Engine Class Identification):</b> باستخدام السرعة الجوية المستهدفة (Target Airspeed) وارتفاع التشغيل (Operational Altitude) عبر خرائط التشغيل (Operational Map — الشكل 7-1) وخرائط الكفاءة الدفعية (Propulsive Efficiency Map — الشكل 7-2).<br/><b>(2) اختيار الطراز المرشح (Candidate Engine Selection):</b> بمقارنة استهلاك الوقود النوعي (SFC) والقدرة أو الدفع ووزن المحرك والسعر وتوافر الوقود والتعقيد الميكانيكي والتبريد (Cooling) والمداخل والعوادم (Inlet & Exhaust). وتوضح الأمثلة العملية الترابط التصميمي العميق: فالمحركات المكبسية ذات السحب الطبيعي (Normally Aspirated Pistonprops) يتلاشى أداؤها نحو 15,000 قدم (4572 m)، بينما تحقق النفاثات كفاءتها في الارتفاعات الشاهقة مما يفرض تكييف وضغط المقصورة (Cabin Pressurization) فوق 25,000 قدم (7620 m) وفق أنظمة 14 CFR §23.841 / §25.841.</p>',
    },
    {
      type: 'table',
      caption: 'الجدول التمهيدي والجدول (7-1): فئات وحدات القدرة الثماني وأساسيات الطاقة والشغل والقدرة (Energy, Work & Power)',
      headers: ['الفئة / المفهوم (Class / Concept)', 'الصياغة الفيزيائية / مجال العمل', 'الوحدات الدولية (SI) والأمريكية (UK)'],
      rows: [
        ['(1) مروحي مكبسي (Pistonprop) و(2) كهربائي (Electroprop)', 'سرعات تحت صوتية منخفضة–متوسطة؛ المكبسي بارتفاعات منخفضة والكهربائي غير حساس للارتفاع.', 'تُقاس بالقدرة العمودية (W / kW أو BHP)'],
        ['(3) توربوبروب (Turboprop) و(4) توربوفان عالي الالتفاف (HBR)', 'تحت صوتية متوسطة إلى عالية (M ≈ 0.45–0.85) وعلى ارتفاعات متوسطة وعالية.', 'توربوبروب بالقدرة (SHP/EHP)، وتوربوفان بالدفع (N / lb_f)'],
        ['(5–8) توربوفان منخفض الالتفاف، توربوجت، نبضي (Pulsejet)، صاروخي', 'سرعات تحت صوتية عالية إلى فوق صوتية (M > 1–2.5) وارتفاعات شاهقة.', 'دفع صافي مباشر (N أو kN أو lb_f)'],
        ['الطاقة (Energy — Table 7-1)', 'KE = ½mV², PE = mgh, E_press = p∀, E_el = U·I·Δt', 'J = N·m = kg·m²/s² ؛ 1 Wh = 3600 J ؛ 1 BTU = 1055.06 J'],
        ['الشغل والعزم (Work & Torque)', 'W ≡ Force × Distance (ويماثل العزم Torque طردياً)', 'J أو N·m ؛ وبالإنجليزية ft·lb_f'],
        ['القدرة (Power — Table 7-1)', 'P ≡ Work/Time ≡ F·V ≡ Torque/Time ≡ dW/dt', '1 hp = 746 W = 0.746 kW = 550 ft·lb_f/s = 33,000 ft·lb_f/min'],
      ],
    },
    {
      type: 'prose',
      html: '<p><b>7.1.4 التعريفات الأساسية لتصنيفات القدرة والدفع (Power & Thrust Ratings):</b><br/>• <b>الإقلاع الرطب (Take-Off, Wet):</b> دفع المحرك النفاث مع الحارق اللاحق (Afterburner)، أو أقصى قدرة إقلاع بحقن الماء (Water Injection) لتبريد مدخل غرفة الاحتراق (CET) ودرجة دخول التوربين (TET) لمدد قصيرة (≈ 5 دقائق)، وقد تراجعت أهميته في المحركات الحديثة ذات نسبة الخنق العالية (Throttle Ratio TR &gt; 1).<br/>• <b>الإقلاع الجاف (Take-Off, Dry):</b> أقصى دفع أو قدرة إقلاع دون حارق لاحق أو حقن ماء.<br/>• <b>أقصى قدرة/دفع مستمر (Maximum Continuous Power/Thrust — MCP / MCT):</b> أقصى وضع تشغيل مستمر (يُستخدم غالباً عند تعطل أحد المحركات OEI وتُحقق عنده السرعة القصوى المستوية V<sub>H</sub>).<br/>• <b>أقصى قدرة تسلق (Max Climb Power — MCL) وأقصى قدرة عبور (Max Cruise Power — MCR).</b><br/>• <b>التصنيف المسطح وخفض الدفع (Flat Rating & De-Rating):</b> المحرك ذو التصنيف المسطح (Flat Rated) يمتلك قدرة كامنة أعلى (مثلاً 300 BHP) لكن نظام الوقود يقيّده عند حد منشور (مثلاً 285 BHP) ليحافظ على القدرة ثابتة في الأيام الحارة حتى +45°C. أما خفض الدفع (De-Rating) فيسمح لطائرات الركاب النفاثة بالإقلاع بدفع مخفض عند توفر مدرج طويل أو وزن منخفض، مما يطيل عمر الأجزاء الساخنة بتقليل TET.</p>',
    },
    {
      type: 'table',
      caption: 'الجدولان (7-2) و(7-3): درجات وقود الطيران المكبسي (Avgas) ووقود التوربينات المدني (Jet Fuel)',
      headers: ['الوقود / الدرجة (Fuel Grade)', 'اللون / درجة التجمد', 'الكثافة والخواص التشغيلية (Properties & Use)'],
      rows: [
        ['Avgas 80/87 و 82UL', 'أحمر / بنفسجي', 'لم تعد منتجة؛ للأجسام ذات نسب الانضغاط المنخفضة أو بدائل وقود السيارات Mogas المعتمدة بـ STC.'],
        ['Avgas 91/96UL (خالي من الرصاص)', 'بني أو شفاف', 'وقود خالٍ من رباعي إيثيل الرصاص (TEL)، مناسب للطائرات المسيرة (UAVs) وبعض محركات الطيران العام.'],
        ['Avgas 100LL (منخفض الرصاص — الأشهر)', 'أزرق (Blue)', 'الكثافة 0.71 kg/L (6.0 lb_f/gal تحليلياً)؛ الطاقة النوعية 20.07 MJ/lb_f؛ علاقة القدرة بتدفق الهواء: 1 kW ≈ 1019 ṁ_air (kg/s).'],
        ['Avgas 100/130 و 115/145', 'أخضر / بنفسجي', 'الأخضر للأفجاس 100، والبنفسجي لطائرات السباق والحرب العالمية ذات الشواحن التوربينية العالية.'],
        ['Jet A / Jet A-1 (وقود النفاثات الرئيسي)', 'نقطة وميض 38°C؛ تجمد −40°C / −47°C', 'كثافة عند 15°C: 0.775–0.840 kg/L (تحليلياً 6.7 lb_f/gal)؛ Jet A بأمريكا وJet A-1 عالمياً.'],
        ['Jet B و TS-1 (المناخات الباردة)', 'تجمد −51°C / < −60°C', 'Jet B شديد التطاير للمناطق القطبية، وTS-1 قياسي في روسيا ورابطة الدول المستقلة (0.775 kg/L).'],
      ],
    },
    {
      type: 'prose',
      html: '<p><b>7.1.5 الاستهلاك النوعي للوقود (SFC) و7.1.6 الديناميكا الحرارية (Thermodynamics):</b> يقيس <b>SFC</b> كمية الوقود المحترقة في وحدة الزمن لإنتاج وحدة دفع (1/h للنفاثات) أو قدرة (lb<sub>f</sub>/(BHP·h) أو g/(kW·h) للمكبسية والمروحية)، ومنه نحصل على معدل تدفق الوقود (Fuel Flow — FF) بضرب SFC في الدفع أو القدرة. وتعمل المحركات المكبسية وفق <b>دورة أوتو رباعية الأشواط (Four-Stroke Otto Cycle)</b> ذات الاحتراق بثبات الحجم (الشكل 7-3 يساراً)، بينما تعمل التوربينات الغازية وفق <b>دورة برايتون المستمرة (Brayton Cycle)</b> ذات الانضغاط والاحتراق بثبات الضغط والتمدد التوربيني (الشكل 7-3 يميناً).</p>',
    },
    {
      type: 'heading',
      text: '7.2 المحركات المكبسية (Piston Engines): النظرية، الارتفاع، الشحن التوربيني ومعادلة بيتي',
      sub: 'المزايا والعيوب، الإزاحة ونسبة الانضغاط، نماذج هبوط القدرة مع الارتفاع والحرارة، علب التروس، وتحجيم مآخذ التبريد.',
    },
    {
      type: 'prose',
      html: '<p><b>المزايا والعيوب (7.2.1):</b> تتميز المحركات المكبسية بانخفاض السعر والتكلفة التشغيلية، والبساطة في التركيب والصيانة، والكفاءة العالية عند السرعات والارتفاعات المنخفضة، وتوليد أقصى قدرة عند سرعة دوران منخفضة (2700–2800 RPM) تغني عن علبة تروس (Gearbox) في المحركات المعتمدة المباشرة. لكنها تعاني من انخفاض نسبة القدرة إلى الوزن (0.45–0.7 BHP/lb<sub>f</sub>)، وانخفاض فترة ما بين العمرات (TBO ≈ 1000–2000 h)، والاهتزازات والضوضاء.<br/><b>التكوينات والأشواط (Tables 7-4 to 7-7):</b> تشمل الترتيبات الخطي (In-line)، والمتقابل أفقياً (Horizontally Opposed — الأكثر شيوعاً وتبريداً بالهواء)، وV، والقطري (Radial). وتعمل المحركات ثنائية الأشواط (Two-Stroke) بإشعال كل دورة (SFC ≈ 0.83–1.80 lb<sub>f</sub>/BHP·h = 505–1095 g/kW·h) لكنها تخلط الزيت بالوقود وتهدر جزءاً منه، بينما تحرق الرباعية (Four-Stroke) بنظافة وكفاءة أعلى (SFC ≈ 0.42–0.60 lb<sub>f</sub>/BHP·h = 255–365 g/kW·h). ووفق الجدول (7-7)، يضيع نحو 52% من طاقة الوقود في العادم و11% في هواء التبريد و5% بالإشعاع و5% ميكانيكياً و2% بالزيت، لتتبقى ~<b>25%–29%</b> فقط كقدرة عمودية مفيدة! أما <b>محركات الديزل الجوي (Aero-Diesels)</b> فتستخدم الإشعال بالانضغاط (Compression Ignition — CI) بنسب انضغاط 14:1–18:1 وتعمل بوقود Jet A/A-1 لتخفض SFC بنحو 40% (مثل Diamond DA-42).</p>',
    },
    {
      type: 'table',
      caption: 'الجدول (7-4) مختصراً: مواصفات مختارة لمحركات الطيران العام المكبسية (Selected Piston Engines)',
      headers: ['الشركة والطراز (Engine Model)', 'الأسطوانات / الإزاحة (in³)', 'الوزن الجاف (lb_f)', 'سرعة الدوران (RPM)', 'القدرة (BHP)', 'TBO (h) / SFC'],
      rows: [
        ['Lycoming O-235', '4 / 235', '243–255', '2800', '115–125', '2400 h / 0.60'],
        ['Lycoming O-320 / O-360', '4 / 320 – 360', '268–301', '2700', '150–180', '2000 h / 0.60'],
        ['Lycoming IO-580 / IO-720', '6 / 580 – 8 / 720', '444 / 593–607', '2700 / 2650', '315 / 400', '— / 0.60'],
        ['Continental IO-360 / IO-550', '6 / 360 – 550', '327–331 / 467–470', '2800 / 2700', '200 / 300–310', '— / 0.60'],
        ['Hirth 3003 / 3501 (ثنائي الشوط)', '4 / 63.6 – 2 / 38.1', '93 / 78', '6500 / 5500', '102 / 60', '1000 h / 0.83–1.80'],
        ['Rotax 912 UL / 912 ULS / 914 UL', '4 / 73.9', '122 / 125 / 154', '5800 (بعلبة تروس)', '81 / 100 / 115', '1500–1200 h / 0.47'],
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'نموذج العمل الداخلي، خليط الهواء للوقود، والتشغيل المربع وفوق المربع (Eqs. 7-1 to 7-6 & Ex. 7-1)',
      html: '<p>• <b>الإزاحة والضغط الفعال ونسبة الانضغاط:</b> تُعطى الإزاحة بالمعادلة (7-1) <code>∀_d = (π/4) N·bore²·stroke</code>، والضغط الفعال المتوسط (MEP) بالمعادلة (7-2) <code>p̄ = W / ∀_d</code>، وعلاقة الضغط الأدياباتية (7-3) <code>p_top/p_bot = (∀_bot/∀_top)^γ</code> (بمعدل انضغاط 6:1 إلى 10:1)، والقدرة البيانية (IHP — Eq. 7-6) <code>P_IHP = p̄·A·L·n·N_cyl / 6600</code> ثم تُطرح قدرة الاحتكاك (FHP ≈ 10%–15%) لإيجاد <code>P_BHP = P_IHP − P_FHP</code>. في <b>مثال (7-1)</b> لمحرك Rotax 912 UL عند 5800 RPM و 218 psi ينتج <code>117.8 IHP → 100.2 BHP</code>.<br/>• <b>نسبة الهواء للوقود (AF):</b> النسبة الستوكيومترية المثالية <code>14.7:1</code>؛ أقل منها غني (Rich، يبرّد الصمامات)، وأعلى منها فقير (Lean، يخفض استهلاك الوقود).<br/>• <b>التشغيل المربع (Square) وفوق المربع (Over-Square):</b> يُعد تشغيل المحرك بضغط مجمّع MAP (بوحدة inHg) أعلى من <code>RPM/100</code> أثناء العبور مفيداً لتقليل استهلاك الوقود والتآكل والضوضاء.</p>',
    },
    {
      type: 'heading',
      text: '7.2.2 تأثير السرعة والارتفاع ودرجة الحرارة والشحن التوربيني (Altitude, Temperature & Turbocharging)',
      sub: 'نموذج Gagg–Ferrar المعتمد (Eq. 7-8)، الارتفاع الحرج (Eqs. 7-9 to 7-11)، وتصحيح الحرارة غير القياسية (Eqs. 7-12 & 7-13).',
    },
    {
      type: 'prose',
      html: '<p>على عكس المحركات النفاثة، يُعد المحرك المكبسي مستقلاً عن السرعة الجوية (Airspeed-Independent Powerplant) في التحليل الأولي؛ أي أن قدرته عند وضع خانق محدد متساوية تقريباً بين سرعة الانهيار والسرعة القصوى عند نفس الارتفاع. لكنه شديد الحساسية <b>للارتفاع (Altitude)</b> لأن كمية الأكسجين داخل الأسطوانة تتبع كثافة الهواء. ولتعويض هذا الهبوط تُستخدم ثلاث تقنيات: <b>(1) الشاحن الميكانيكي (Supercharger)</b> المرتبط بعمود المرفق، <b>(2) الشاحن التوربيني (Turbocharger)</b> المدار بغازات العادم لرفع MAP فوق ضغط سطح البحر (يستلزم مبرداً بينياً Intercooler وفق Eq. 7-11)، و<b>(3) التطبيع التوربيني (Turbo-Normalization)</b> الذي يحافظ على ضغط سطح البحر (29.92 inHg) ثابتاً حتى <b>الارتفاع الحرج h<sub>crit</sub></b> (مثلاً 18,000–25,000 ft في Cirrus SR22T) ثم ينخفض وفق نموذج Gagg–Ferrar (Eqs. 7-9 & 7-10). وفي <b>مثال (7-2)</b> على ارتفاع 10,000 قدم في يوم أحر بـ30°F من ISA، يعطي تصحيح الحرارة بالمعادلة (7-12) 68.3 BHP، وبالمعادلة (7-13) 66.3 BHP، وبإدخال كثافة الغاز المثالي في Gagg–Ferrar <b>65.5 BHP</b>.</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-gagg-ferrar-lapse',
        title: 'نموذج جاج-فيرار لهبوط قدرة المحرك المكبسي مع الارتفاع والحرارة (Gagg–Ferrar: Eqs. 7-7, 7-8, 7-12)',
        tex: String.raw`P_{\text{simple}} = P_{SL}\,\sigma \quad;\quad P_{\text{GF}} = P_{SL}\left(\sigma - \frac{1 - \sigma}{7.55}\right) = P_{SL}\left(\frac{\sigma - 0.117}{0.883}\right) \quad;\quad P_{\text{avail}} = \eta_p\,P_{\text{GF}}`,
        vars: [
          { sym: 'P_{SL}', name: 'القدرة المقننة عند مستوى البحر (Sea-Level Rated Power)', unit: 'kW' },
          { sym: '\\sigma', name: 'نسبة الكثافة الجوية (Air Density Ratio ρ / ρ₀)', unit: '—' },
          { sym: 'P_{\\text{GF}}', name: 'القدرة العمودية وفق Gagg–Ferrar (Shaft Power at Altitude)', unit: 'kW' },
          { sym: 'P_{\\text{avail}}', name: 'القدرة الدفعية المتاحة من المروحة (Propulsive Power Available)', unit: 'kW' },
          { sym: 'FF', name: 'معدل تدفق الوقود الكتلي (Fuel Mass Flow)', unit: 'kg/h' },
        ],
        note: 'عند ارتفاع 8,283 ft يبلغ المحرك المكبسي غير المشحون 75% من قدرته، وعند 12,106 ft يبلغ 65%، وعند 16,324 ft يبلغ 55%. القراءة الحية متصلة مباشرةً بارتفاع الطائرة الحالية وقدرة المحرك في الحلّال.',
        live: (ctx) => {
          const RHO_SL = 1.225;
          const sigma = ctx.output.atmosphere.rho / RHO_SL;
          const pSlKw = ctx.config.max_power_sl_w / 1000;
          const pSimpleKw = pSlKw * sigma;
          const pGfKw = Math.max(0, pSlKw * (1.132 * sigma - 0.132));
          const pAvailKw = ctx.output.p_avail_w / 1000;
          const pSolverShaftKw = ctx.output.p_shaft_w / 1000;
          const ffKgPerHr = ctx.config.bsfc_kg_per_ws * ctx.output.p_shaft_w * 3600;
          const pctGf = pSlKw > 0 ? (pGfKw / pSlKw) * 100 : 0;

          return {
            substitution: String.raw`\sigma = \frac{${fmt(ctx.output.atmosphere.rho, 4)}}{1.225} = ${fmt(sigma, 4)} \;\Longrightarrow\; P_{\text{GF}} = ${fmt(pSlKw, 1)}\left(1.132\times ${fmt(sigma, 4)} - 0.132\right) = ${fmt(pGfKw, 1)}\text{ kW}\;(${fmt(pctGf, 1)}\%)`,
            rows: [
              { label: 'نسبة الكثافة الحالية (Density Ratio)', sym: '\\sigma', value: fmt(sigma, 4), unit: '—', accent: 'accent' },
              { label: 'النموذج المبسط (Simple P_SL·σ)', sym: 'P_{\\text{simple}}', value: fmt(pSimpleKw, 1), unit: 'kW' },
              { label: 'القدرة العمودية بالحلّال (Gagg–Ferrar)', sym: 'P_{\\text{shaft}}', value: fmt(pSolverShaftKw, 1), unit: 'kW', accent: 'thrust' },
              { label: 'القدرة الدفعية المتاحة (P_avail = η_p P_shaft)', sym: 'P_{\\text{avail}}', value: fmt(pAvailKw, 1), unit: 'kW', accent: 'lift' },
              { label: 'نسبة القدرة المتبقية (Remaining % Power)', sym: 'P/P_{SL}', value: fmt(pctGf, 1), unit: '%', accent: pctGf < 55 ? 'warn' : 'thrust' },
              { label: 'تدفق الوقود عند القدرة الحالية (Fuel Flow)', sym: 'FF', value: fmt(ffKgPerHr, 1), unit: 'kg/h', accent: 'drag' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر هبوط قدرة المحرك المكبسي مع الارتفاع وكفاءة المروحة (Piston Altitude & Power Lab)',
      intro:
        'غيّر ارتفاع الطيران وقدرة المحرك عند مستوى البحر وكفاءة المروحة وسرعة الطيران لتشاهد تغير نسبة الكثافة σ وهبوط قدرة Gagg–Ferrar وفائض القدرة (Excess Power) ومعدل التسلق.',
      params: [
        {
          key: 'altitude_m',
          label: 'ارتفاع الضغط الجوي (Pressure Altitude)',
          symbol: 'h',
          unit: 'm',
          min: 0,
          max: 10000,
          step: 250,
          decimals: 0,
          hint: 'جرّب 2525 m (75% قدرة)، ثم 3690 m (65%)، ثم 4975 m (55% قدرة).',
        },
        {
          key: 'max_power_sl_w',
          label: 'القدرة القصوى عند سطح البحر (Sea-Level Power)',
          symbol: 'P_{SL}',
          unit: 'W',
          min: 40000,
          max: 450000,
          step: 5000,
          decimals: 0,
          hint: '134,226 W = 180 hp لمحرك O-360؛ و223,800 W = 300 hp لمحرك IO-550.',
        },
        {
          key: 'prop_efficiency',
          label: 'كفاءة المروحة (Propeller Efficiency)',
          symbol: '\\eta_p',
          unit: '—',
          min: 0.5,
          max: 0.92,
          step: 0.01,
          decimals: 2,
          hint: 'ثابتة الخطوة عادةً 0.72–0.80 ومتغيرة الخطوة 0.82–0.88.',
        },
        {
          key: 'airspeed_ms',
          label: 'السرعة الجوية الحقيقية (True Airspeed)',
          symbol: 'V_\\infty',
          unit: 'm/s',
          min: 25,
          max: 130,
          step: 1,
          decimals: 0,
          hint: 'لا تؤثر في قدرة عمود المحرك المكبسي، لكنها تحكم القدرة المطلوبة للكبح P_req.',
        },
      ],
    },
    {
      type: 'results',
      title: 'مؤشرات وحدة القدرة والأداء الحالية من الحلّال (Live Powerplant Telemetry)',
      metrics: [
        { label: 'القدرة العمودية (Shaft Power)', symbol: 'P_shaft', unit: 'kW', digits: 1, accent: 'thrust', value: (c) => c.output.p_shaft_w / 1000 },
        { label: 'القدرة المتاحة (Power Available)', symbol: 'P_avail', unit: 'kW', digits: 1, accent: 'lift', value: (c) => c.output.p_avail_w / 1000 },
        { label: 'القدرة المطلوبة (Power Required)', symbol: 'P_req', unit: 'kW', digits: 1, accent: 'drag', value: (c) => c.output.p_req_w / 1000 },
        { label: 'معدل التسلق (Rate of Climb)', symbol: 'RoC', unit: 'm/s', digits: 2, accent: 'accent', value: (c) => c.output.roc_ms },
        { label: 'المدى المقدر (Estimated Range)', symbol: 'R', unit: 'km', digits: 0, value: (c) => c.output.range_km },
        { label: 'زمن التحمل (Endurance)', symbol: 'E', unit: 'hr', digits: 2, value: (c) => c.output.endurance_hr },
      ],
    },
    {
      type: 'chart',
      chart: 'atmosphere',
      title: 'تغيّر كثافة الهواء والضغط الجوي القياسي مع الارتفاع (ISA Density Ratio σ vs Altitude)',
      caption: 'كلما انخفضت نسبة الكثافة σ في الغلاف الجوي القياسي، نقصت كمية الأكسجين الداخلة لأسطوانات المحرك المكبسي.',
    },
    {
      type: 'heading',
      text: '7.2.3 – 7.2.5 علب التروس وخرائط الأداء ومعادلة بيتي (Gearboxes, Engine Charts & The Petty Equation)',
      sub: 'نقل العزم دون تغيير القدرة (Eqs. 7-14 to 7-17) وتحويل خريطة المحرك إلى معادلة تحليلية للحاسوب (Eq. 7-18).',
    },
    {
      type: 'prose',
      html: '<p>تبلغ محركات السيارات والتوربينات سرعات دوران عالية (5000–6000 RPM للسيارات و20,000–40,000 RPM للتوربوبروب) مما يجعل أطراف المروحة تتجاوز سرعة الصوت وتفقد كفاءتها وتولّد ضوضاء مفرطة إذا رُبطت مباشرة. الحل هو استخدام <b>علبة التروس المخفضة للسرعة (Reduction Gearbox)</b> بنسبة تروس R<sub>2</sub>/R<sub>1</sub>؛ فبينما تنخفض سرعة الدوران بنسبة R<sub>1</sub>/R<sub>2</sub> يتضاعف العزم بالمعكوس R<sub>2</sub>/R<sub>1</sub> مع بقاء القدرة ثابتة نظرياً (Eqs. 7-14 to 7-17؛ في <b>مثال 7-3</b> لمحرك Rotax 912ULS بنسبة 2.43:1 تنخفض 5800 RPM إلى 2387 RPM مع ثبات 100 BHP).<br/>ولأن قراءة خرائط أداء المحرك يدوياً (الشكل 7-10: خطوات MAP وRPM والارتفاع وOAT) متعبة وغير صالحة للجداول الإلكترونية والبرمجة التكرارية، طوّر الدكتور جيمس بيتي (Dr. James S. Petty, AFWAL, 1937) <b>معادلة بيتي التحليلية (Petty Equation — Eq. 7-18)</b> بتمثيل منحنيات أقصى قدرة P<sub>BHP,max</sub> وقدرة الاحتكاك السالبة P<sub>FHP</sub> عند MAP=0 ككثيرات حدود بدلالة RPM (الجدول 7-8).</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-petty-gearbox',
        title: 'معادلة بيتي للقدرة عند MAP وRPM والارتفاع (Petty Eq. 7-18) وتحويل الترس (Eqs. 7-14 to 7-17)',
        tex: String.raw`P_{\text{BHP}} = P_{\text{BHPmax}}\sqrt{\frac{T_{\text{std}}}{T_{\text{OAT}}}}\,\frac{\left[R_m - R_f(1-R_m)\right]\left(\sigma_{\text{std}} - R_m^{0.8097}\right) + \left(\dfrac{R_m^{0.8097} - 0.117}{0.883}\right)(1 - \sigma_{\text{std}})}{1 - R_m^{0.8097}}`,
        vars: [
          { sym: 'P_{\\text{BHPmax}}', name: 'أقصى قدرة عند مستوى البحر لـ RPM المحددة', unit: 'hp' },
          { sym: 'R_m', name: 'نسبة ضغط المجمّع (Manifold Pressure Ratio MAP/MAP_max)', unit: '—' },
          { sym: 'R_f', name: 'نسبة قدرة الاحتكاك (|P_FHP| / P_BHPmax ≈ 0.15–0.30)', unit: '—' },
          { sym: '\\sigma_{\\text{std}}', name: 'نسبة الكثافة القياسية عند ارتفاع الضغط', unit: '—' },
          { sym: '\\tau_2', name: 'عزم المروحة بعد علبة التروس (Gearbox Output Torque)', unit: 'N·m' },
        ],
        note: 'تقيّم القراءة الحية معادلة بيتي (عند خنق نموذجي MAP = 23 inHg / 29 inHg، أي R_m = 0.793، وR_f = 0.22، وOAT = ISA) بالاستناد إلى قدرة المحرك وكثافة الجو الحالية، وتحسب عزم المروحة عند 2400 RPM.',
        live: (ctx) => {
          const sigma = Math.min(1.0, Math.max(0.15, ctx.output.atmosphere.rho / 1.225));
          const Rm = 0.793; // 23/29 inHg cruise manifold pressure ratio
          const Rf = 0.22; // typical friction ratio from Table 7-8 (~36/156)
          const RmPow = Math.pow(Rm, 0.8097);
          const pMaxBhp = ctx.config.max_power_sl_w / 745.7;
          const term1 = (Rm - Rf * (1 - Rm)) * (sigma - RmPow);
          const term2 = ((RmPow - 0.117) / 0.883) * (1 - sigma);
          const pPettyBhp = Math.max(0, pMaxBhp * ((term1 + term2) / (1 - RmPow)));
          const pPettyKw = pPettyBhp * 0.7457;
          const omegaProp = (2 * Math.PI * 2400) / 60;
          const torqueProp = (pPettyKw * 1000) / omegaProp;

          return {
            substitution: String.raw`P_{\text{Petty}}(R_m=0.793,\;\sigma=${fmt(sigma, 3)}) = ${fmt(pPettyBhp, 1)}\text{ BHP}\;(${fmt(pPettyKw, 1)}\text{ kW})`,
            rows: [
              { label: 'أقصى قدرة عند سطح البحر (P_SL)', sym: 'P_{\\text{BHPmax}}', value: fmt(pMaxBhp, 1), unit: 'BHP', accent: 'accent' },
              { label: 'قدرة الخنق الجزئي بمعادلة بيتي (Petty BHP)', sym: 'P_{\\text{BHP}}', value: fmt(pPettyBhp, 1), unit: 'BHP', accent: 'thrust' },
              { label: 'قدرة معادلة بيتي بالواط (Petty Power)', sym: 'P_{\\text{Petty}}', value: fmt(pPettyKw, 1), unit: 'kW', accent: 'lift' },
              { label: 'عزم المروحة عند 2400 RPM (Output Torque)', sym: '\\tau_{\\text{prop}}', value: fmt(torqueProp, 1), unit: 'N·m', accent: 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'heading',
      text: '7.2.6 و 7.2.7 تركيب المحرك المكبسي وتصميم مآخذ التبريد ومخارجه (Installation & Cooling Sizing)',
      sub: 'جدار الحريق، حوامل المحرك، منظومة الوقود، التبريد العلوي والسفلي، وطريقتا تحجيم المدخل والمخرج (Eqs. 7-19 to 7-26).',
    },
    {
      type: 'prose',
      html: '<p><b>التركيب والحماية من الحريق (7.2.6):</b> يُركب المحرك المكبسي على جملون فولاذي من الكروم-الموليبدينوم (SAE 4130) متصل بـ<b>جدار الحريق (Firewall)</b> المعفى من الاختبار وفق 14 CFR §23.1191 إذا كان من الفولاذ المقاوم للصدأ بسمك 0.015 in أو التيتانيوم 0.016 in، وإلا وجب تحمّله لهباً بدرجة 2000±150°F لمدة 15 دقيقة. وتشمل الحوامل ثلاثة أنماط: <b>المحوري المائل (Dynafocal Mount)</b> الذي يوجه المسامير نحو CG لتخفيف الاهتزازات، و<b>المخروطي (Conical)</b>، و<b>السريري (Bed Mount)</b>. وتُصمم منظومة الوقود بخزانات أجنحة تغذي خزانات تجميع (Collector Tanks) بمضختين (ميكانيكية وكهربائية مساعدة Booster Pump) مع تهوية لفتحة ضغط الركود (Stagnation Vent) منعاً لنضوب الوقود أو انبعاج الخزان.<br/><b>مناطق الخطر (Danger Zones — Fig. 7-13):</b> تيار المروحة (Propwash)، وعادم التوربين، ومنطقة ارتطام المروحة، ومنطقة انفصال الشفرات (15° حول القرص).<br/><b>تبريد الصعود والهبوط وتحجيم المدخل والمخرج (7.2.7):</b> تقسم الحواجز (Baffles) غطاء المحرك إلى حجرة علوية (Upper Plenum) وسفلية. يعتمد <b>التبريد الهابط (Downdraft Cooling)</b> على إدخال الهواء للأعلى وتصريفه لأسفل (مفضل حديثاً ويتسق مع أنابيب العادم)، بينما يُخاطر <b>التبريد الصاعد (Updraft)</b> بتغطية الزجاج الأمامي بالزيت عند العطل. ويبلغ استرداد الضغط (Pressure Recovery k) في المآخذ عادة 60%–80%، وتتراوح نسبة مساحة المخرج للمدخل A<sub>e</sub>/A<sub>i</sub> بين 1.2 و2.0 (ويمكن استخدام غطاء مخرج متحرك Cowl-Flap للتحكم أثناء التسلق الساخن والعبور السريع).</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-cooling-inlet-exit',
        title: 'تحجيم فتحة التبريد وطريقة النقل الحراري والرادييتر المضغوط (Cooling Eqs. 7-19 to 7-26)',
        tex: String.raw`\dot{Q} = \dot{m}\,C_p\,\Delta T = \rho_e V_e A_e C_p \Delta T \quad\Longrightarrow\quad A_e = \frac{\dot{Q}}{\rho_e V_e C_p \Delta T} \quad,\quad p_{B1} = p_0 + k\,q \quad,\quad V_{B1} = \sqrt{V_0^2 + \frac{2\gamma}{\gamma-1}\left(\frac{p_0}{\rho_0} - \frac{p_{B1}}{\rho_{B1}}\right)}`,
        vars: [
          { sym: '\\dot{Q}', name: 'كمية الحرارة المرفوضة للتبريد (Cooling Heat Rejected ≈ 45% P_shaft)', unit: 'kW' },
          { sym: '\\Delta T', name: 'ارتفاع حرارة هواء التبريد عبر الأسطوانات (Air ΔT ≈ 50–83 K)', unit: 'K' },
          { sym: 'A_e', name: 'مساحة مخرج هواء التبريد (Cooling Exit Area)', unit: 'cm²' },
          { sym: 'A_i', name: 'مساحة مدخل هواء التبريد (Cooling Inlet Area ≈ A_e / 1.5)', unit: 'cm²' },
          { sym: 'V_{B1}', name: 'السرعة أمام الحاجز عند استرداد ضغط k=0.75 (Baffle Face Speed)', unit: 'm/s' },
        ],
        note: 'مثال (7-4): لمبرد Rotax 912 يبدد 28 kW مع ΔT=50 K عند سطح البحر (ρ_e=1.044 kg/m³)، يلزم A_e = 107.3 cm² عند 50 m/s و 178.8 cm² عند التسلق 30 m/s. وفي مثال (7-5) لطائرة 230 BHP: تستهلك الحرارة 137.3 BHP (~57%) وبأربع محطات متصلة تحسب A_IN = 0.163 ft² و A_e = 0.331 ft².',
        live: (ctx) => {
          const Q_w = 0.45 * ctx.output.p_shaft_w; // typical ~45% cooling heat rejection (cf. Ex 7-5)
          const Cp = 1005.0; // J/(kg·K)
          const dT = 65.0; // K temperature rise across cooling fins
          const R_air = 287.058;
          const p0 = ctx.output.atmosphere.P_Pa;
          const T0 = ctx.output.atmosphere.T_K;
          const rho0 = ctx.output.atmosphere.rho;
          const rhoExit = p0 / (R_air * (T0 + dT));
          const Ve = Math.max(ctx.flight.airspeed_ms * 0.72, 15);
          const Ae_m2 = Q_w / (rhoExit * Ve * Cp * dT);
          const Ai_m2 = Ae_m2 / 1.5;
          const kRec = 0.75;
          const pB1 = p0 + kRec * ctx.output.q_pa;
          const gamma = 1.4;
          const TB1 = T0 * Math.pow(pB1 / p0, (gamma - 1) / gamma);
          const rhoB1 = pB1 / (R_air * TB1);
          const vSq = Math.max(0, ctx.flight.airspeed_ms ** 2 + ((2 * gamma) / (gamma - 1)) * (p0 / rho0 - pB1 / rhoB1));
          const VB1 = Math.sqrt(vSq);

          return {
            substitution: String.raw`\dot{Q} = ${fmt(Q_w / 1000, 1)}\text{ kW},\quad \rho_e = ${fmt(rhoExit, 3)}\text{ kg/m}^3 \;\Longrightarrow\; A_e = ${fmt(Ae_m2 * 1e4, 1)}\text{ cm}^2,\; A_i \approx ${fmt(Ai_m2 * 1e4, 1)}\text{ cm}^2`,
            rows: [
              { label: 'الحرارة المطلوب تبديدها (Cooling Heat Load)', sym: '\\dot{Q}', value: fmt(Q_w / 1000, 1), unit: 'kW', accent: 'drag' },
              { label: 'كثافة الهواء الساخن بالمخرج (Exit Air Density)', sym: '\\rho_e', value: fmt(rhoExit, 3), unit: 'kg/m³' },
              { label: 'مساحة المخرج المطلوبة (Exit Area A_e)', sym: 'A_e', value: fmt(Ae_m2 * 1e4, 1), unit: 'cm²', accent: 'warn' },
              { label: 'مساحة المدخل المقترحة (Inlet Area A_i)', sym: 'A_i', value: fmt(Ai_m2 * 1e4, 1), unit: 'cm²', accent: 'accent' },
              { label: 'السرعة أمام الحاجز (Baffle Speed V_B1)', sym: 'V_{B1}', value: fmt(VB1, 1), unit: 'm/s', accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر التبريد وتوازن الدفع والسرعة (Cooling Airflow & Speed Lab)',
      intro:
        'اخفض السرعة الجوية لمحاكاة التسلق أو ارفعها لمحاكاة العبور، وراقب تضخم مساحة مخرج التبريد المطلوبة عند السرعات المنخفضة — وهو السبب الهندسي وراء وجود أغطية المخرج المتحركة (Cowl-Flaps).',
      params: [
        {
          key: 'airspeed_ms',
          label: 'السرعة الجوية (Airspeed)',
          symbol: 'V_\\infty',
          unit: 'm/s',
          min: 25,
          max: 140,
          step: 1,
          decimals: 0,
          hint: 'عند التسلق البطيء (30–38 m/s) مع أقصى قدرة تتسع مساحة المخرج للضعف تقريباً.',
        },
        {
          key: 'altitude_m',
          label: 'الارتفاع الجوي (Altitude)',
          symbol: 'h',
          unit: 'm',
          min: 0,
          max: 11000,
          step: 250,
          decimals: 0,
        },
        {
          key: 'alpha_deg',
          label: 'زاوية الهجوم (Angle of Attack)',
          symbol: '\\alpha',
          unit: 'deg',
          min: -2,
          max: 14,
          step: 0.5,
          decimals: 1,
        },
        {
          key: 'fuselage_diameter_m',
          label: 'القطر المكافئ للجسم/غطاء المحرك (Cowling Diameter)',
          symbol: 'd_{FS}',
          unit: 'm',
          min: 0.6,
          max: 2.6,
          step: 0.05,
          decimals: 2,
        },
      ],
    },
    {
      type: 'chart',
      chart: 'power',
      title: 'منحنى القدرة المتاحة والمطلوبة عبر نطاق السرعات (Power Available vs Power Required)',
      caption: 'توضح المسافة الرأسية بين المنحنيين فائض القدرة (Excess Power) المتاح للتسلق والتسارع في ظل التبريد وخصائص المحرك الحالية.',
    },
    {
      type: 'heading',
      text: '7.3 محركات التوربين الغازي وتصميم مآخذ الهواء دون الصوتية (Gas Turbine Engines & Subsonic Inlets)',
      sub: 'التوربوبروب (Turboprop)، التربوجت (Turbojet)، التربوفان (Turbofan)، نسبة الالتفاف (BPR)، ومداخل الناشر (Diffusers).',
    },
    {
      type: 'prose',
      html: '<p><b>أربع فئات للتوربين الغازي (Section 7.3):</b> تضغط جميعها الهواء في ضاغط متعدد المراحل وتخلطه بالوقود لتحرك التوربين: <b>التوربوشافت (Turboshaft)</b> للمروحيات، و<b>التوربوبروب (Turboprop — 7.3.1)</b> الذي يولّد نسبة قدرة إلى وزن هائلة (2.3–2.7 SHP/lb<sub>f</sub> بفترات TBO بين 3000–6000 ساعة) عبر علبة تخفيض (PSRU)، حيث تساوي القدرة المكافئة <b>EHP ≈ 1.05 SHP</b> بإضافة دفع العادم المتبقي، وتعطى علاقة العزم والسرعة بالمعادلة (7-30) <code>SHP = τ·RPM / 5252</code>، وتُحمى المآخذ من الغبار عبر فواصل قصورية (Inertial Separators). أما <b>التربوجت (Turbojet — 7.3.2)</b> فيسرّع الغازات عبر فوهة متقاربة–متباعدة (ConDi Nozzle) فوق الصوتية مع نسب ضغط محرك <b>EPR = p₀₇/p₀₂</b> (10–35) ونسبة ضغط كلية <b>OPR = p₀₃/p₀₂</b> (تصل إلى 40–55 حديثاً) وهواء نزف (Bleed Air) للتكييف وإزالة الجليد.<br/>أما <b>التربوفان (Turbofan — 7.3.3)</b> فيُمرّر جزءاً من الهواء حول القلب الساخن عبر <b>نسبة الالتفاف (Bypass Ratio — BPR)</b> (Eqs. 7-33 & 7-34): منخفض الالتفاف (0.2–1.0)، متوسط (1.0–5.0)، وعالي الالتفاف (&gt;5.0؛ وتصل المراوح غير المغلفة Propfans إلى 35–56، والتوربوبروب يعادل 100:1). ومن أحدث التطورات محركات النفاث الشخصي (Personal Jets) مثل Cirrus SF50 بمحرك Williams FJ33 أو DGEN 380.</p>',
    },
    {
      type: 'table',
      caption: 'تجميع الجداول (7-9) و(7-10) و(7-11): نماذج حقيقية من محركات التوربوبروب والتربوجت والتربوفان',
      headers: ['الفئة والطراز (Gas Turbine Model)', 'القدرة أو الدفع عند الإقلاع (T-O Rating)', 'SFC (الإقلاع) / BPR', 'الوزن الجاف / الملاحظات'],
      rows: [
        ['Turboprop — Garrett TPE331-10', '1000 SHP (746 kW)', '0.560 lb_f/(SHP·h) [0.254 kg]', '380 lb_f (172 kg)'],
        ['Turboprop — P&WC PT6A-21 / PT6A-41', '580 EHP (410 kW) / 903 EHP (634 kW)', '0.630 / 0.591 lb_f/(EHP·h)', '316 / 391 lb_f (2200–2000 RPM)'],
        ['Turboprop — P&WC PW127', '2880 EHP (2051 kW)', '0.459 lb_f/(EHP·h) [0.208 kg]', '1060 lb_f (480 kg) · 1200 RPM'],
        ['Turbojet — Microturbo TRS 18-056 / TRI 60', '221 lb_f (0.982 kN) / 772 lb_f (3.43 kN)', '1.27 / 1.25 1/h', 'للمسيّرات والطائرات التجريبية'],
        ['Turbofan — Williams FJ44-2A', '2300 lb_f (10.23 kN)', '0.460 1/h · BPR = 4.1', 'شائع في نفاثات الأعمال الخفيفة'],
        ['Turbofan — CFM56-3B2 / CFM56-5C2', '22,000 lb_f (97.9 kN) / 31,200 lb_f (138.8 kN)', '0.655 / 0.567 1/h · BPR 5.0–6.6', 'طائرات النقل التجاري (737 / A340)'],
        ['Turbofan — Price Induction DGEN 380', '574 lb_f (2.55 kN)', '0.439 1/h · BPR = 7.6', 'نفاثات شخصية منخفضة السرعة'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-turbine-thp-bpr',
        title: 'القدرة الدفعية المكافئة (THP: Eqs. 7-27/28) وتوزيع التدفق بنسبة الالتفاف (BPR: Eqs. 7-33/34)',
        tex: String.raw`P_{\text{THP}} = \frac{T\,V_\infty}{746} \quad;\quad \frac{P}{P_{SL}} = A\,M_\infty^n \quad;\quad \dot{m}_{\text{core}} = \frac{\dot{m}_i}{BPR + 1} \quad,\quad \dot{m}_{\text{bypass}} = \frac{\dot{m}_i\,BPR}{BPR + 1}`,
        vars: [
          { sym: 'P_{\\text{THP}}', name: 'القدرة الدفعية الحصانية المكافئة (Thrust Horsepower)', unit: 'THP' },
          { sym: 'T', name: 'الدفع المطلوب أو المتزن (= الكبح D في الطيران المستقر)', unit: 'N' },
          { sym: 'BPR', name: 'نسبة الالتفاف حول القلب الساخن (Bypass Ratio)', unit: '—' },
          { sym: '\\dot{m}_{\\text{core}} / \\dot{m}_i', name: 'نسبة التدفق الداخل لغرفة الاحتراق (Core Flow Fraction)', unit: '%' },
        ],
        note: 'تُحسب القدرة الدفعية المكافئة P_THP مباشرةً من مقاومة الطائرة والسرعة الحالية، وتقارن بتوربوفان قياسي عالي الالتفاف (BPR = 6.0) لبيان أن 85.7% من الهواء يلتف حول القلب الساخن لإنتاج دفع هادئ واقتصادي.',
        live: (ctx) => {
          const thrustSteadyN = ctx.output.drag_n;
          const thpW = thrustSteadyN * ctx.flight.airspeed_ms;
          const thpHp = thpW / 745.7;
          const bpr = 6.0;
          const corePct = (1 / (bpr + 1)) * 100;
          const bypassPct = (bpr / (bpr + 1)) * 100;
          const tAvailN = ctx.output.p_avail_w / Math.max(ctx.flight.airspeed_ms, 1);
          // Turboprop Mair & Birdsall power lapse estimate (A=1.05 * sigma^0.75, n=0.45)
          const sigma = ctx.output.atmosphere.rho / 1.225;
          const tpRatio = Math.min(1.15, Math.pow(sigma, 0.75) * Math.pow(Math.max(ctx.output.mach, 0.08), 0.12));

          return {
            substitution: String.raw`P_{\text{THP,req}} = \frac{${fmt(thrustSteadyN, 0)}\times ${fmt(ctx.flight.airspeed_ms, 1)}}{746} = ${fmt(thpHp, 1)}\text{ THP}\;(${fmt(thpW / 1000, 1)}\text{ kW})`,
            rows: [
              { label: 'الدفع اللازم للعبور المستقر (Steady Thrust = Drag)', sym: 'T_{\\text{req}}', value: fmt(thrustSteadyN, 0), unit: 'N', accent: 'drag' },
              { label: 'الدفع المتاح من وحدة القدرة (Available Thrust)', sym: 'T_{\\text{avail}}', value: fmt(tAvailN, 0), unit: 'N', accent: 'thrust' },
              { label: 'القدرة الدفعية المطلوبة (Required THP)', sym: 'P_{\\text{THP}}', value: fmt(thpHp, 1), unit: 'hp', accent: 'lift' },
              { label: 'حصة التوربوبروب على نفس الارتفاع (Mair-Birdsall)', sym: 'P_{\\text{TP}}/P_{SL}', value: fmt(tpRatio * 100, 1), unit: '%', accent: 'accent' },
              { label: 'نسبة الالتفاف / القلب الساخن (عند BPR=6)', sym: '\\dot{m}_{\\text{byp}}/\\dot{m}_{\\text{core}}', value: `${fmt(bypassPct, 1)}% / ${fmt(corePct, 1)}%`, unit: '' },
            ],
          };
        },
      },
    },
    {
      type: 'prose',
      html: '<p><b>7.3.4 تركيب التوربينات واحتواء الشفرات (Installation & Rotor-Burst):</b> يمكن تعليق المحركات النفاثة خارجياً على حمالات (Podded on Pylons) أو دفنها داخل الجسم/الجناح (Buried) مما يتطلب عزل حريق ثقيلاً (&gt;100 lb<sub>f</sub>)، بينما يتطلب التصدي للانفجار الدوار (Rotor-Burst — 14 CFR §33.94) غلافاً قادراً على احتواء الشظايا ومنع اهتزازات التحطم.<br/><b>7.3.5 تصميم مآخذ الهواء دون الصوتية (Subsonic Inlet Design):</b> تهدف المآخذ إلى جلب هواء هادئ خالٍ من التشوه وتبطئته (مثلاً من M0.8 إلى M0.5) بأعلى استرداد ضغط π<sub>2</sub> ≈ 1 لأن كل 1 psia ضائعة في المدخل قد تخسر 25 psia في غرفة الاحتراق! وتشمل المآخذ الخارجية مدخل بيتو (Pitot Inlet)، بينما تشمل الداخلية <b>مدخل NACA الغاطس</b> (يُعرَّف عرض حافته بمتعددة حدود رباعية <code>w(x) = A + Bx + Cx² + Dx³ + Ex⁴</code> بالمصفوفة 7-36)، ومجاري S-duct، والمداخل المتشعبة (Bifurcated Inlets) المهددة بابتلاع الطبقة الجدارية دون فاصل (Boundary Layer Diverter). ولتحجيم ناشر المدخل (Diffuser Sizing — الخطوات 1 إلى 5، المعادلات 7-37 إلى 7-46)، نقيّد ماخ الشفة عند الإقلاع الساكن إلى <b>M₁ ≤ 0.8</b>، وماخ وجه الضاغط إلى <b>M₂ = 0.4–0.5</b>، ونضبط نصف قطر الشفة (6%–10% من قطر المدخل) مع إزاحة علوية (Stagger 0°–5°) وزاوية تباعد ناشر θ أصغر من <b>θ<sub>min</sub></b> في منحنى فلاك (Flack Eq. 7-45) ومعامل ضغط مثالي <b>C<sub>p,1→2</sub> &lt; 0.6</b> لمنع انفصال الجريان.</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-subsonic-inlet',
        title: 'تحجيم المدخل دون الصوتي وحدود انفصال الناشر لفلاك (Inlet Sizing & Flack Diffuser: Eqs. 7-37 to 7-46)',
        tex: String.raw`A_1 = \frac{\dot{m}_{\text{req}}}{M_1}\sqrt{\frac{1}{\gamma p_0}\left(\frac{\rho_0}{\rho_1}\right)} \quad;\quad \ln\theta_{\min} = 3.28 - 0.46\ln\!\left(\frac{L}{D_1}\right) - 0.031\left[\ln\!\left(\frac{L}{D_1}\right)\right]^2`,
        vars: [
          { sym: 'A_1', name: 'مساحة الالتقاط عند شفة المدخل عند M₁=0.8 (Capture Area)', unit: 'cm²' },
          { sym: 'p_{T1}/p_0', name: 'نسبة الضغط عند M₁=0.8 بثبات الإنتروبيا (= 0.65602)', unit: '—' },
          { sym: '\\theta_{\\min}', name: 'أقصى زاوية للناشر بلا انفصال عند L/D₁ = 3 (Flack No-Separation Limit)', unit: 'deg' },
          { sym: '\\theta_{\\max}', name: 'حد الانفصال الحتمي للناشر (Guaranteed Separation Limit)', unit: 'deg' },
        ],
        note: 'باستخدام كثافة وضغط الارتفاع الحاليين وتدفق كتلة هواء مكافئ لمحرك التوربين المقابل لقدرة الطائرة الحالية، تحسب المعادلة الحية مساحة شفة المدخل وحدود زاوية فلاك لنسبة باعية L/D₁ = 3.0.',
        live: (ctx) => {
          const gamma = 1.4;
          const M1 = 0.8;
          const p0 = ctx.output.atmosphere.P_Pa;
          const rho0 = ctx.output.atmosphere.rho;
          const T0 = ctx.output.atmosphere.T_K;
          const pT1Ratio = Math.pow(1 + ((gamma - 1) / 2) * M1 * M1, -gamma / (gamma - 1)); // 0.65602
          const t1Ratio = 1 / (1 + ((gamma - 1) / 2) * M1 * M1); // 0.88652
          const rho1 = (pT1Ratio * p0) / (287.058 * t1Ratio * T0);
          // Estimate required airflow (~0.0055 kg/s per kW for small gas turbine)
          const mDotReq = Math.max(0.2, 0.0055 * (ctx.config.max_power_sl_w / 1000) * (rho0 / 1.225));
          const A1_m2 = (mDotReq / M1) * Math.sqrt((1 / (gamma * p0)) * (rho0 / rho1));
          const D1_cm = 2 * Math.sqrt(A1_m2 / Math.PI) * 100;

          const ldRatio = 3.0;
          const lnLD = Math.log(ldRatio);
          const thetaMin = Math.exp(3.28 - 0.46 * lnLD - 0.031 * lnLD * lnLD);
          const thetaMax = Math.exp(3.39 - 0.38 * lnLD - 0.02 * lnLD * lnLD);

          return {
            substitution: String.raw`\dot{m}_{\text{req}} \approx ${fmt(mDotReq, 2)}\text{ kg/s} \;\Longrightarrow\; A_1 = ${fmt(A1_m2 * 1e4, 1)}\text{ cm}^2\;(D_1 = ${fmt(D1_cm, 1)}\text{ cm}),\quad \theta_{\min} = ${fmt(thetaMin, 1)}^\circ`,
            rows: [
              { label: 'تدفق الهواء المكافئ المطلوب (Air Mass Flow)', sym: '\\dot{m}_{\\text{req}}', value: fmt(mDotReq, 2), unit: 'kg/s', accent: 'accent' },
              { label: 'مساحة شفة المدخل (Capture Area A_1)', sym: 'A_1', value: fmt(A1_m2 * 1e4, 1), unit: 'cm²', accent: 'thrust' },
              { label: 'قطر الشفة المكافئ (Inlet Lip Diameter)', sym: 'D_1', value: fmt(D1_cm, 1), unit: 'cm' },
              { label: 'حد اللاانفصال (Flack θ_min at L/D₁=3)', sym: '\\theta_{\\min}', value: fmt(thetaMin, 1), unit: 'deg', accent: 'lift' },
              { label: 'حد الانفصال الحتمي (Flack θ_max at L/D₁=3)', sym: '\\theta_{\\max}', value: fmt(thetaMax, 1), unit: 'deg', accent: 'danger' },
            ],
          };
        },
      },
    },
    {
      type: 'heading',
      text: '7.4 المحركات الكهربائية وتقنيات البطاريات ومصادر الطاقة البديلة (Electric Motors, Batteries, Solar & Fuel Cells)',
      sub: 'الكهرباء المستمرة والمترددة، كثافة الطاقة، منحنيات تريمبلاي، قانون بيوكيرت، الألواح الشمسية، خلايا الوقود، ومردود السلسلة الدفعية.',
    },
    {
      type: 'prose',
      html: '<p><b>7.4.1 أساسيات الكهرباء (DC vs AC):</b> يخرج من البطاريات تيار مستمر (Direct Current — DC) ثابت الجهد نسبياً، يحوله متحكم السرعة الإلكتروني (ESC) إلى تيار متردد (AC) بتعديل عرض النبضة (PWM). ونظراً لأن فاقد الأسلاك هو <code>ΔP = I²R</code>، فإن رفع الجهد 10 أضعاف يخفض التيار 10 أضعاف ويقلص الفاقد الحراري <b>100 ضعف</b>! وفي التيار المتردد الأحادي أو ثلاثي الطور تدخل زاوية الطور في معامل القدرة <code>PF = cos(θ)</code> بحيث <code>P̄ = U·I·cos(θ)</code> (يُرمز للجهد الكهربائي بالحرف U تمييزاً له عن السرعة V).<br/><b>7.4.2 البطاريات (Batteries):</b> تتجمع الخلايا (Cells) في وحدات (Modules) لتشكيل حزمة البطارية؛ وعند التوصيل <b>على التوالي (Series)</b> يزداد الجهد، وعند التوصيل <b>على التوازي (Parallel)</b> تزداد السعة (Ah). ورغم تفوق بطاريات Li-Ion (150–250 Wh/kg) وبطاريات Li-S الواعدة (~500 Wh/kg)، فإن كثافتها الكتلية لا تزال أقل بنحو <b>60 مرة</b> من الوقود الأحفوري! ويصف نموذج <b>تريمبلاي (Tremblay’s Method — Eqs. 7-52 to 7-54)</b> انخفاض جهد الدائرة المفتوحة عبر السعة المفرّغة، محذراً من التفريغ دون 2.5 V للخلية أو تجاوز عمق التفريغ (DOD) المثالي الذي يحافظ على عمر الدورات (Cycle Life) وتفادي الانفلات الحراري (Thermal Runaway)، في درجة تشغيل مثالية 10–35°C وفق قاعدة أرينيوس (Arrhenius Rule).</p>',
    },
    {
      type: 'table',
      caption: 'الجدول (7-12): مقارنة خصائص أهم كيميائيات البطاريات المستخدمة في الطيران والمنظومات المساعدة',
      headers: ['نوع البطارية (Chemistry)', 'الطاقة الكتلية E* (Wh/kg)', 'الجهد الاسمي للخلية U_nom (V)', 'عمر الدورات (80% DOD)', 'أقصى تيار تفريغ (Peak C-rate)'],
      rows: [
        ['الرصاص-الحمضية (Lead-acid)', '30–50', '2.0', '200–300', '5 C (مثالي 0.2 C)'],
        ['النيكل-كادميوم (Ni-Cad)', '45–80', '1.2', '1000 (تعاني أثر الذاكرة)', '20 C (مثالي 1 C)'],
        ['هيدريد النيكل-المعدني (Ni-MH)', '60–120', '1.2', '300–500', '5 C (مثالي 0.5 C)'],
        ['ليثيوم-أيون كوبالت (Li-Ion Cobalt / LiCoO₂)', '150–250', '3.6 (LiPo ≈ 3.7 V)', '500–1000', '2 C (وفي LiPo الطيران >25 C)'],
        ['ليثيوم-أيون منغنيز / فوسفات (LiMn₂O₄ / LiFePO₄)', '100–150 / 90–120', '3.7 / 3.2–3.3', '500–1000 / 1000–2000', '> 30 C (مثالي < 10 C)'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-battery-peukert',
        title: 'طاقة البطارية ومعامل التفريغ C وقانون بيوكيرت للتحمل الكهربائي (Battery Eqs. 7-47 to 7-55)',
        tex: String.raw`E_{\text{batt}} = C_{\text{batt}}\,U_{\text{nom}} = E^*\,m_{\text{batt}} \quad;\quad C_{\text{rating}} = \frac{I_{\max}}{C_{\text{batt}}} \quad;\quad C = I^k\,\Delta t \;\Longrightarrow\; \Delta t = \frac{C}{I^k}`,
        vars: [
          { sym: 'E_{\\text{batt}}', name: 'السعة الطاقية للبطارية (Energy Capacity)', unit: 'kWh' },
          { sym: 'C_{\\text{batt}}', name: 'سعة الشحنة الكهربائية على ناقل 400V (Charge Capacity)', unit: 'Ah' },
          { sym: 'I_{\\text{draw}}', name: 'التيار المسحوب عند القدرة الحالية (Motor + Systems Current)', unit: 'A' },
          { sym: 'k', name: 'ثابت بيوكيرت (Peukert Constant = 1.08 for Li-Ion/LiPo)', unit: '—' },
          { sym: '\\Delta t', name: 'زمن التحمل الفعلي بقانون بيوكيرت (Peukert Endurance)', unit: 'min' },
        ],
        note: 'مثال (7-6): منظومة طيران مظلي بقدرة 15 kW وجهد 81.4 V تسحب 184 A (حمل مكافئ 0.442 Ω)، فتفرغ بطارية 12 Ah عند k=1.2 خلال 1.38 min بالقدرة القصوى أو 7.81 min بنصف القدرة. تحسب القراءة الحية بطارية مكافئة لكتلة الوقود m_f في الحلّال بكثافة E*=220 Wh/kg.',
        live: (ctx) => {
          const mBatt = Math.max(ctx.config.fuel_mass_kg, 10);
          const E_star = 220; // Wh/kg modern aerospace Li-Ion pack
          const U_bus = 400; // Volts
          const etaSys = 0.85;
          const E_wh = E_star * mBatt;
          const C_ah = E_wh / U_bus;
          const P_batt_w = ctx.output.p_req_w / (etaSys * Math.max(ctx.config.prop_efficiency, 0.4));
          const I_draw = P_batt_w / U_bus;
          const cRateActual = I_draw / Math.max(C_ah, 0.1);
          const kPeukert = 1.08;
          // Standard Peukert formula scaled for 1h reference capacity (C = I^k * t when C is in Ah at 1h rate -> actually I_ref = C/1h, t = (C/I)^k * 1h; Note Eq 7-55 in text writes Δt = C / I^k directly or normalized; let's note normalized 1h rate vs raw!):
          // Wait: in Eq 7-55 / Ex 7-6, book writes Δt = C / I^k directly in hours! Let's show C/I (linear) and Peukert-penalized t = (C/I)*(I_1C/I)^(k-1) AND clarify both clearly, OR let's check Ex 7-6: 12 / 184^1.2 = 0.023 hr = 1.38 min (whereas 12/184 = 0.0652 hr = 3.91 min!).
          const dtLinearHr = C_ah / Math.max(I_draw, 0.1);
          const dtPeukertBookHr = C_ah / Math.pow(Math.max(I_draw, 1.0), kPeukert);

          return {
            substitution: String.raw`E_{\text{batt}} = 220 \times ${fmt(mBatt, 0)} = ${fmt(E_wh / 1000, 1)}\text{ kWh}\;(${fmt(C_ah, 1)}\text{ Ah}),\quad I = \frac{${fmtInt(P_batt_w)}}{400} = ${fmt(I_draw, 1)}\text{ A}`,
            rows: [
              { label: 'الطاقة المخزنة بكتلة m_f كبطارية (E*=220 Wh/kg)', sym: 'E_{\\text{batt}}', value: fmt(E_wh / 1000, 1), unit: 'kWh', accent: 'accent' },
              { label: 'السعة الكهربائية على 400V (Capacity)', sym: 'C_{\\text{batt}}', value: fmt(C_ah, 1), unit: 'Ah' },
              { label: 'تيار السحب اللازم للعبور (Cruise Bus Current)', sym: 'I', value: fmt(I_draw, 1), unit: 'A', accent: 'warn' },
              { label: 'معدل التفريغ التشغيلي (Operating C-Rate)', sym: 'C_{\\text{rate}}', value: fmt(cRateActual, 2), unit: 'C', accent: cRateActual > 2 ? 'danger' : 'thrust' },
              { label: 'الزمن النظري الخطي (Ideal Linear Time C/I)', sym: '\\Delta t_{\\text{ideal}}', value: fmt(dtLinearHr * 60, 1), unit: 'min', accent: 'lift' },
              { label: 'الزمن وفق صيغة بيوكيرت Eq. 7-55 (k=1.08)', sym: 'C / I^{1.08}', value: fmt(dtPeukertBookHr * 60, 1), unit: 'min', accent: 'drag' },
            ],
          };
        },
      },
    },
    {
      type: 'prose',
      html: '<p><b>7.4.3 المصادر الإضافية للطاقة الكهربائية:</b><br/>• <b>الطاقة الشمسية (Solar PV — Eqs. 7-56 & 7-57):</b> بدأت بمحاولات Radio Queen (1957) وSunrise I (1974) ووصلت لإنجاز Solar Impulse 2 حول العالم (2016). يبلغ الثابت الشمسي 1368 W/m² (ويُعتمد صناعياً <b>E<sub>i</sub> = 1000 W/m²</b>)، وتبلغ كفاءة الخلايا التجارية نحو 21.5% (مع وصول النماذج البحثية إلى 47%). وتُعطى نقطة القدرة القصوى بين جهد الدائرة المفتوحة U<sub>OC</sub> وتيار القصر I<sub>SC</sub>.<br/>• <b>خلايا الوقود الهيدروجينية (PEM Fuel Cells):</b> تولّد الكهرباء بتفاعل الهيدروجين (H<sub>2</sub> عند الأنود: <code>H₂ → 2H⁺ + 2e⁻</code>) والأكسجين (O<sub>2</sub> عند الكاثود: <code>½O₂ + 2H⁺ + 2e⁻ → H₂O</code>) عبر غشاء تبادل البروتونات، وتتميز بثبات جهدها بغض النظر عن حالة التفريغ (كما في الطائرة الركابية الهيدروجينية DLR HY4 عام 2016)، وإن كانت قدرتها النوعية (W/kg) لا تزال محدودة.<br/><b>7.4.4 المحركات الكهربائية وسلسلة نقل الحركة (Electric Motors & Drivetrain — Eqs. 7-58 to 7-73):</b> تنتج المحركات الكهربائية <b>عزماً</b> فورياً حتى عند التوقف (Zero RPM)، وتنقسم إلى ذات فرش (Brushed: 75%–80%) وعديمة فرش (BLDC: 85%–98% دون شرر كهربائي)، كما تنقسم إلى دوّار داخلي (Inrunner للسرعات العالية والمراوح النفقية) ودوّار خارجي (Outrunner بعزم أكبر يغني غالباً عن علبة التروس). وتُحكم الكفاءة الكلية عبر <code>η_system = η_batt · η_esc · η_em · η_gb</code> (تتراوح بين 0.513 و0.867)، وتُسجّل القدرة المتاحة بالمعادلة (7-67) <code>P_AVmot = η_system U I</code>، بينما تراقب المعادلات (7-68) إلى (7-73) استهلاك سعة البطارية المتراكم بتكامل تيار المحرك وتيار الأنظمة معاً <code>C_used = I_sys Δt + ∫ I(t) dt</code>.</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-solar-pv-wing',
        title: 'قدرة الخلايا الشمسية على الجناح (Solar PV Eq. 7-56) وسلسلة المحرك الكهربائي (Eqs. 7-61–67)',
        tex: String.raw`P_{\max,\text{PV}} = \eta_{\text{PV}}\,E_i\,A_c \quad;\quad \omega = \frac{2\pi\,\text{RPM}}{60} \quad,\quad \tau_{[\text{Nm}]} \approx \frac{9.549\,P_W}{\text{RPM}} \quad,\quad P_{\text{AVmot}} = \eta_{\text{system}}\,U\,I`,
        vars: [
          { sym: 'P_{\\max,\\text{PV}}', name: 'القدرة الشمسية المولدة من سطح الجناح (Solar Wing Power)', unit: 'kW' },
          { sym: 'A_c', name: 'مساحة التجميع الشمسية الفعالة (= 75% من مساحة الجناح S)', unit: 'm²' },
          { sym: 'P_{\\text{req,shaft}}', name: 'قدرة عمود المحرك المطلوبة للعبور (Required Motor Shaft Power)', unit: 'kW' },
          { sym: '\\tau_{\\text{mot}}', name: 'عزم المحرك الكهربائي عند 2500 RPM (Motor Shaft Torque)', unit: 'N·m' },
          { sym: '\\text{Solar Share}', name: 'نسبة تغطية الطاقة الشمسية لحاجة الطيران المستوي', unit: '%' },
        ],
        note: 'مثال (7-7): محرك بسرعة 3000 RPM يستهلك 5000 W يدور بتردد زاوي 314.2 rad/s وعزم 15.92 N·m (11.76 ft·lb_f). ومثال (7-8): استبدال محرك 100 BHP (74.6 kW) بكفاءة منظومة 80% يتطلب 93.25 kW من البطارية. القراءة الحية تقارن قدرة الجناح الشمسي بمطلب طيران الطائرة الحالية!',
        live: (ctx) => {
          const etaPv = 0.215;
          const Ei = 1000; // W/m^2
          const Ac = 0.75 * ctx.config.area_m2;
          const pSolarW = etaPv * Ei * Ac;
          const pShaftReqW = ctx.output.p_req_w / Math.max(ctx.config.prop_efficiency, 0.4);
          const etaSys = 0.85;
          const pBattReqW = pShaftReqW / etaSys;
          const rpm = 2500;
          const omega = (2 * Math.PI * rpm) / 60;
          const torqueNm = (9.549 * pShaftReqW) / rpm;
          const solarCoveragePct = pBattReqW > 0 ? (pSolarW / pBattReqW) * 100 : 0;

          return {
            substitution: String.raw`P_{\text{PV}} = 0.215 \times 1000 \times ${fmt(Ac, 2)} = ${fmt(pSolarW / 1000, 2)}\text{ kW},\quad \tau_{2500} = \frac{9.549\times ${fmtInt(pShaftReqW)}}{2500} = ${fmt(torqueNm, 1)}\text{ N}\cdot\text{m}`,
            rows: [
              { label: 'القدرة الشمسية للجناح (Solar Wing Output)', sym: 'P_{\\max,\\text{PV}}', value: fmt(pSolarW / 1000, 2), unit: 'kW', accent: 'lift' },
              { label: 'قدرة البطارية المطلوبة للطيران (Battery Power Req)', sym: 'P_{\\text{batt}}', value: fmt(pBattReqW / 1000, 1), unit: 'kW', accent: 'drag' },
              { label: 'نسبة تغطية الشمس لاحتياج الطائرة (Solar Coverage)', sym: 'P_{\\text{PV}}/P_{\\text{batt}}', value: fmt(solarCoveragePct, 1), unit: '%', accent: solarCoveragePct >= 100 ? 'thrust' : 'warn' },
              { label: 'السرعة الزاوية للمحرك (Angular Speed at 2500 RPM)', sym: '\\omega', value: fmt(omega, 1), unit: 'rad/s' },
              { label: 'عزم العمود المطلوب (Motor Shaft Torque)', sym: '\\tau_{\\text{mot}}', value: fmt(torqueNm, 1), unit: 'N·m', accent: 'accent' },
            ],
          };
        },
      },
    },
    {
      type: 'lab',
      title: 'مختبر التحويل الكهربائي والطاقة الشمسية للجناح (Electric & Solar Powertrain Lab)',
      intro:
        'وسّع مساحة الجناح وباعه وخفّض الوزن لتحسين نسبة الرفع للكبح وتقليص القدرة المطلوبة؛ راقب كيف ترتفع نسبة التغطية الشمسية ويطول زمن تحمل البطارية!',
      params: [
        {
          key: 'area_m2',
          label: 'مساحة الجناح (Wing Area — Solar Collector Surface)',
          symbol: 'S',
          unit: 'm²',
          min: 6,
          max: 36,
          step: 0.5,
          decimals: 1,
          hint: 'المساحة الأكبر تستوعب خلايا شمسية أكثر (75% فعالة).',
        },
        {
          key: 'span_m',
          label: 'باع الجناح (Wingspan)',
          symbol: 'b',
          unit: 'm',
          min: 6,
          max: 22,
          step: 0.25,
          decimals: 2,
          hint: 'الطائرات الشمسية كـ Solar Impulse تعتمد باعاً كبيراً جداً لخفض الكبح المستحث P_req.',
        },
        {
          key: 'fuel_mass_kg',
          label: 'كتلة منظومة الطاقة / البطاريات (Energy Storage Mass)',
          symbol: 'm_{\\text{batt}}',
          unit: 'kg',
          min: 20,
          max: 500,
          step: 5,
          decimals: 0,
        },
        {
          key: 'prop_efficiency',
          label: 'كفاءة المروحة الكهربائية (Propeller Efficiency)',
          symbol: '\\eta_p',
          unit: '—',
          min: 0.5,
          max: 0.95,
          step: 0.01,
          decimals: 2,
        },
      ],
    },
    {
      type: 'chart',
      chart: 'forces',
      title: 'توازن القوى الأربع: الدفع مقابل الكبح والرفع مقابل الوزن (Forces Balance)',
      caption: 'تحقيق التوازن المستوي يتطلب أن يغطي دفع وحدة القدرة المختارة مقاومة الهواء عند الارتفاع والسرعة المطلوبين.',
    },
    {
      type: 'prose',
      html: '<p><b>تمارين الفصل السابع (Exercises 1–8) والمراجع (References [1–80]):</b> تتناول التمارين الثمانية في ختام الفصل: (1) تحويل SFC بين النظامين الإنجليزي والدولي لمحرك نفاث وآخر مكبسي، (2) جدولة ارتفاعات قدرة نموذج Gagg–Ferrar في أيام ISA وISA±30°C، (3–5) نمذجة قدرة ودفع Garrett TPE331-10 وMicroturbo TRS 18-056 وCFM56 باستخدام طريقة Mattingly، (6) حساب زمن التحمل لطائرة كهربائية بقدرة 40 kW وسعة 20 Ah بقانون بيوكيرت k=1.08، (7) تحجيم قطر وطول ناشر مدخل توربوفان دون صوتي لتفادي الانفصال، و(8) حساب قدرة محرك معادلة بيتي عند ارتفاعات 5000 و10000 و15000 ft. وتستند المادة إلى مراجع Roskam وMattingly وFlack وKundu وOates وHepperle وTremblay وOmar وإدارة الطيران الفيدرالية (14 CFR Parts 23/25/33).</p>',
    },
    {
      type: 'quiz',
      question: 'لماذا يُعدّ اختيار محرك نفاث لطائرة مصممة سابقاً كطائرة منخفضة الارتفاع قراراً ذا تبعات هيكلية كبرى؟',
      options: [
        'لأن كفاءة المحرك النفاث تتحقق في الارتفاعات الشاهقة مما يفرض نظام ضغط للمقصورة فوق 25,000 ft وتغييرات في الهيكل والأنظمة.',
        'لأن المحرك النفاث يتطلب دائماً علبة تروس ثقيلة لخفض سرعة المروحة.',
        'لأن وقود Jet A لا يعمل على ارتفاعات تتجاوز 15,000 قدم.',
        'لأن المحركات النفاثة تعتمد كلياً على دورة أوتو متقطعة الاحتراق.',
      ],
      answer: 0,
      explain: 'صحيح! تعمل المحركات التوربينية النفاثة بأفضل كفاءة فوق 25,000 ft، وهو ما يفرض ضغط المقصورة (Pressurization) ويزيد وزن الهيكل وتعقيد الأنظمة كما ورد في القسم (7.1.2).',
    },
    {
      type: 'quiz',
      question: 'ما هي الميزة الحاسمة لمعادلة بيتي (Petty Equation — Eq. 7-18) مقارنة بخرائط أداء المحرك المكبسي الورقية؟',
      options: [
        'أنها تحوّل العلاقة المعقدة بين MAP وRPM والارتفاع وOAT إلى صيغة تحليلية واحدة مناسبة للبرمجة والجداول التكرارية.',
        'أنها تلغي الحاجة إلى حساب نسبة الكثافة الجوية تماماً.',
        'أنها مخصصة فقط للمحركات الكهربائية عديمة الفرش.',
        'أنها تفترض أن قدرة الاحتكاك FHP تساوي صفراً دائماً.',
      ],
      answer: 0,
      explain: 'دقيق! تمكّن معادلة بيتي المصمم من أتمتة حساب BHP في أي برنامج أو جدول إلكتروني بمجرد استخراج كثيرتي حدود P_BHPmax و P_FHP من خريطة المصنّع.',
    },
    {
      type: 'quiz',
      question: 'في تصميم ناشر مدخل الهواء للمحرك النفاث دون الصوتي (Subsonic Diffuser Inlet)، ما السبب في تقييد زاوية التباعد θ بألا تتجاوز حد فلاك الأدنى θ_min؟',
      options: [
        'لمنع انفصال الجريان (Flow Separation) على الجدران الداخلية للناشر الذي يسبب تشوه الضغط ورفرفة ريش الضاغط أو خمود المحرك.',
        'لتسريع الهواء داخل المدخل ليصبح فوق صوتي أمام الضاغط.',
        'لتقليل نسبة الالتفاف (Bypass Ratio) إلى الصفر.',
        'لتسخين الهواء الداخل لرفع درجة دخول التوربين TET.',
      ],
      answer: 0,
      explain: 'ممتاز! التوسع السريع (زاوية أكبر من θ_min في Eq. 7-45) يخلق تدرج ضغط معاكس حاد يؤدي لانفصال الجريان وتشوه الضغط عند وجه الضاغط (Compressor Face Pressure Distortion).',
    },
    {
      type: 'quiz',
      question: 'لماذا يفضل المصممون استخدام محرك كهربائي ذي دوّار خارجي (Outrunner BLDC) وناقل جهد عالٍ في الطائرات الكهربائية الخفيفة؟',
      options: [
        'لأن الدوار الخارجي يولّد عزماً أكبر بذراع أطول دون حاجة لعلبة تروس، والجهد العالي يخفض التيار فيقلّص فاقد الأسلاك الحراري I²R تربيعياً.',
        'لأن الجهد العالي يرفع كثافة طاقة البطارية E* فوق وقود الطائرات بمقدار 60 ضعفاً.',
        'لأن الدوار الخارجي يعمل بالبنزين عالي الأوكتان 100LL.',
        'لأن قانون بيوكيرت يزيد السعة المتاحة كلما ارتفع تيار السحب.',
      ],
      answer: 0,
      explain: 'صحيح تماماً! عزم الدوار الخارجي العالي عند RPM منخفضة يدير المروحة بهدوء دون تروس، وتخفيض التيار عبر رفع الجهد يقلص الضياعات المقاومة ΔP = I²R بنسبة مربعة.',
    },
    {
      type: 'summary',
      points: [
        'يُختار المحرك في خطوتين عبر خرائط التشغيل والكفاءة (Piston, Turboprop, Turbofan, Turbojet, Electroprop) مع مراعاة التبعات الثانوية كالانضغاط وموقع مركز الثقل.',
        'تنخفض قدرة المحرك المكبسي غير المشحون مع الارتفاع وفق نموذج Gagg–Ferrar، ويمكن حفظها بالتطبيع التوربيني حتى الارتفاع الحرج h_crit، ونمذجتها تحليلياً بمعادلة بيتي.',
        'يُعد تصميم مآخذ التبريد ومخارجه (Method 1 & 2) أساسياً لمنع فرط حرارة المحرك المكبسي وتقليل مقاومة التبريد، بينما يتطلب المدخل النفاث استرداد ضغط عالٍ وزاوية ناشر أقل من حد فلاك.',
        'تُصنّف التوربوفانات حسب نسبة الالتفاف BPR وتُقاس كفاءة دفعها وقدرتها بـ EHP وTHP، مع حماية ضد انفجار الدوار (Rotor-Burst) ومشكلات مدخل S-duct.',
        'رغم تفوق المحركات الكهربائية والبطاريات في الكفاءة الميكانيكية وعدم تأثرها بالارتفاع، يبقى قيد كثافة الطاقة E* (أقل بـ~60× من الوقود) وقانون بيوكيرت هما التحدي الأكبر مقارنة بالبدائل الهجينة والهجينة الشمسية وخلايا الوقود.',
      ],
    },
  ],
};
