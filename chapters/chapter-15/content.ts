import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';
import { CAST } from '../../src/content/cast.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-15',
  number: 15,
  part: 'الجزء الخامس · تطبيقات التصميم (Design Applications)',
  partLabel: 'الجزء الخامس · تطبيقات التصميم (Design Applications)',
  kicker: 'الفصل الخامس عشر · نمذجة الدفع للمراوح (Thrust Modeling for Propellers)',
  title: 'نمذجة الدفع للمراوح (Thrust Modeling for Propellers)',
  subtitle: 'من هندسة الشفرة وزاوية الحلزون والمراوح ثابتة الخطوة وثابتة السرعة، إلى التأثيرات الدافعية والضوضاء وتحجيم القطر، وصولاً إلى حساب الدفع عبر الدوال التربيعية والرباعية، ونظرية كمية الحركة لرانكين-فرود (Rankine-Froude)، والمراوح المغلفة (Ducted Fans)، ونظرية عنصر الشفرة (Blade Element Theory).',
  readingMinutes: 48,
  objectives: [
    'فهم بنية المراوح (Propeller Configurations) ومسمياتها: مروحة الجر (Tractor) ومروحة الدفع (Pusher)، والمراوح ثابتة الخطوة (Fixed-Pitch) وثابتة السرعة (Constant-Speed) والترييش (Feathering) ونظام بيتا العكسي (Beta Control)، وقوانين السلامة FAA 14 CFR §23.905 و§23.925.',
    'تحليل هندسة المروحة (Propeller Geometry): الخطوة الهندسية (Geometric Pitch P_G)، وزاوية الشفرة (Pitch Angle β)، وزاوية الحلزون (Helix Angle φ)، وزاوية الهجوم الفعالة (Angle of Attack α)، والسرعة الحلزونية للطرف (Helical Tip Speed V_tip) ورقم ماخ الطرفي (M_tip).',
    'تفسير التأثيرات الفيزيائية للمراوح (Propeller Effects): المبادرة الجيروسكوبية (Gyroscopic Precession)، وتأثير التيار الحلزوني (Slipstream)، والانحراف غير المتماثل (Asymmetric Yaw / P-Factor)، والمحرك الحرج (Critical Engine)، وحدود A·q، وتقدير الضوضاء وفق SAE-AIR-1407 و14 CFR Part 36.',
    'تنفيذ التحجيم السريع للقطر والخطوة (Rapid Diameter & Pitch Sizing) وحساب نسبة التقدم (Advance Ratio J) ومعامل النشاط (Activity Factor AF) ومعاملات الدفع والعزم والقدرة (C_T, C_Q, C_P) وعزم القصور الذاتي للمروحة (I_prop).',
    'تطبيق طرق حساب دفع المروحة: طريقة ديهل/NACA للدفع الساكن، ومنحنى السبلين التربيعي للمروحة الثابتة والرباعي للمروحة ثابتة السرعة، ونظرية قرص الفعل لرانكين-فرود للمراوح الحرة والمغلفة (Ducted Fans)، ونظرية عنصر الشفرة المقترنة بكمية الحركة (Blade Element Momentum Theory, BEM).',
  ],
  preset: {
    altitude_m: 1524.0,
    airspeed_ms: 62.0,
    alpha_deg: 2.0,
    max_power_sl_w: 149140,
    prop_efficiency: 0.82,
    payload_mass_kg: 220.0,
    fuel_mass_kg: 120.0,
    fuselage_diameter_m: 1.25,
    fuselage_length_m: 7.8,
  },
  scene: {
    overlays: { forceVectors: true, axes: true, liftRibbon: false, cgNp: false, vlmPanels: false },
    focus: 'prop',
    cameraPreset: 'front',
  },
  blocks: [
    {
      type: 'dialogue',
      scene: 'بجوار مقدمة الطائرة في حظيرة الاختبار وأمام مروحة ثلاثية الشفرات متصلة بمنظومة القياس — بداية الفصل الخامس عشر',
      lines: [
        {
          who: CAST.junior.name,
          role: CAST.junior.role,
          tone: 'junior',
          text: 'في الفصول السابقة اخترنا المحرك بالقدرة الحصانية (BHP)، وفي الفصل الرابع عشر نمذجنا دفع التوربينات النفاثة. لكن عند سرعتي الإقلاع والطواف في طائرات الطيران العام، كيف يتحول عزم العمود (Shaft Torque) في المروحة إلى دفع فعلي بالأرطال أو النيوتن؟',
        },
        {
          who: CAST.chief.name,
          role: CAST.chief.role,
          tone: 'chief',
          text: 'المروحة في جوهرها جناح دوّار! كل شريحة من شفرتها تُنتج رفعاً للأمام يُسهم في الدفع (Thrust) ومقاومةً دورانية تستهلك عزم المحرك (Torque). والتحدي الأكبر للمصمم هو تكييف زاوية الشفرة مع سرعة الطائرة وارتفاعها دون أن يصل طرف الشفرة إلى حاجز الصوت (Tip Mach Stall).',
        },
        {
          who: CAST.aero.name,
          role: CAST.aero.role,
          tone: 'aero',
          text: 'وسنغطي هنا ثلاثة مستويات من الدقة في نمذجة الدفع: المعادلات التجريبية ومنحنيات السبلين (Quadratic/Quartic Splines)، ونظرية قرص الفعل لرانكين-فرود (Rankine-Froude Momentum Theory) للمراوح الحرة والمغلفة (Ducted Fans)، ثم نظرية عنصر الشفرة (Blade Element Theory, BET) التي تحلل كل محطة قطرية بدقة!',
        },
        {
          who: CAST.cafe.name,
          role: CAST.cafe.role,
          tone: 'cafe',
          text: 'ولا ننسَ الواقع التشغيلي: المروحة الدوّارة تُولّد تأثيرات جيروسكوبية وانحرافاً غير متماثل (P-Factor) يحدد سرعة التحكم الدنيا (V_MC) عند تعطل محرك في الطائرات الثنائية، وتُصدر ضوضاء مقيدة بصرامة في لوائح FAA 14 CFR Part 36!',
        },
      ],
    },

    // =========================================================================
    // SECTION 15.1
    // =========================================================================
    {
      type: 'heading',
      text: '15.1 مقدمة وتصنيفات المراوح وهندستها (Introduction, Nomenclature & Geometry)',
      sub: 'مقارنة منظومات المراوح (Pistonprops, Electroprops, Turboprops)، مراوح الجر والدفع، المروحة الثابتة مقابل ثابتة السرعة، والهندسة الأساسية (Eqs. 15-1 to 15-13)',
    },
    {
      type: 'prose',
      html: '<p>على عكس المحركات النفاثة الصافية، تعتمد طائرات المراوح على <b>محرك مكبسي (Pistonprop)</b> أو <b>محرك كهربائي (Electroprop)</b> أو <b>توربين غازي عمودي (Turboprop)</b> لتحويل الطاقة إلى دفع عبر مروحة دوّارة. وبفضل كفاءتها الدافعية العالية عند السرعات دون الصوتية، تهيمن المراوح على أسطول الطيران العام والرحلات الإقليمية قصيرة المدى. تاريخياً، لامست مراوح تجريبية مثل <b>McDonnell XF-88B</b> حاجز الصوت (M ≈ 1.0 بدعم نفاثين من نوع J34)، وبلغت المروحية التجريبية <b>Republic XF-84H Thunderscreech</b> سرعة تقارب <b>Mach 0.70–0.83</b> لكنها أصدرت دويّاً صادماً من أطراف شفراتها الفوق صوتية سُمع على مسافة <b>25 ميلاً (40 km)</b>! أما أسرع طائرة مراوح إنتاجية في التاريخ فهي الروسية <b>Tupolev Tu-114</b> بسرعة قصوى <b>470 KTAS (Mach 0.82)</b> وسرعة طواف <b>415 KTAS</b> بفضل أربعة محركات <b>Kuznetsov NK-12</b> بقدرة <b>14,800 SHP</b> لكل محرك ومراوح متضادة الدوران (Contra-rotating).</p><p>ومع ذلك، يعتمد الأداء النهائي على جودة الدمج الإيروديناميكي (Aerodynamic Integration)؛ فعلى سبيل المثال يستخدم كلٌّ من الطائرة البرمائية <b>Seawind 300C</b> وطائرة <b>Cirrus SR22</b> محرك <b>Continental IO-550</b> بقدرة <b>300–310 BHP</b>، غير أن الطائرة الأولى تطوف عند <b>145 KTAS</b> بسبب كبر مساحة المقطع ومقاومة الهيكل المائي، بينما تصل الثانية إلى <b>185 KTAS</b>. من ناحية التموضع، تنقسم المراوح إلى: <b>مروحة الجر (Tractor Propeller)</b> في مقدمة الجذع أو الجناح (تغمر الجناح والذيل بتيار متسارع يرفع الرفع الساكن ويُقلل سرعة الانهيار، لكنه يزيد مقاومة التداخل والضوضاء المقصورية)، و<b>مروحة الدفع (Pusher Propeller)</b> في الخلف (تُبقي الجناح والهيكل في تيار هادئ نقي وتخفض مقاومة الاحتكاك، لكنها تتعرض لاضطراب موجة الجناح، وتُحفّز التآكل الحمضي من عادم المكابس عند مرورها داخله، كما تفرض قيوداً صارمة على الخلوص الأرضي أثناء رفع الأنف عند الإقلاع والهبوط وفق <b>14 CFR §23.925(b)</b>).</p>',
    },
    {
      type: 'table',
      caption: 'الجدول 15-1: مقارنة تكوينات المراوح (Tractor vs. Pusher vs. Nacelle) والأنواع التشغيلية ولوائح الخلوص (§23.905 & §23.925)',
      headers: [
        'التكوين أو النوع (Configuration / Type)',
        'المزايا التصميمية والهندسية (Advantages)',
        'العيوب والمخاطر والتنظيمات (Disadvantages & FAA Regulations)',
        'أمثلة وتطبيقات عملية (Applications)',
      ],
      rows: [
        ['مروحة الجر (Tractor, Type A)', 'زيادة السرعة المحلية فوق الجناح (تحسين الرفع عند الإقلاع والهبوط)؛ تبريد مباشر للمحرك؛ خلوص أرضي جيد في التدوير (Rotation).', 'تدفق مضطرب عالي الطاقة يضرب قمة الهيكل والجناح فيرفع مقاومة السطح؛ اهتزاز وضوضاء أعلى في المقصورة؛ تأثير حلزوني قوي على الذيل الرأسي.', 'Cessna 172, Cirrus SR22, Beech Baron.'],
        ['مروحة الدفع (Pusher, Type B)', 'جناح وهيكل في تيار غير مضطرب (تدفق رقائقي أنظف)؛ رؤية أمامية ممتازة؛ المروحة خلف مركز الثقل تُعزز الاستقرار الاتجاهي (Weathercock Stability).', 'تتأثر بشفرة الجناح المتقطعة (Wake Pulsing → ضوضاء عريضة النطاق Broadband Noise)؛ قذف الحصى نحو المروحة؛ خطورة خلوص الدوران §23.925(b)؛ تآكل حمضي بالعادم.', 'Beech Starship, Piaggio Avanti, Seawind 300C, Icon A5.'],
        ['خلوص الأرض §23.925(a)', 'ضمان سلامة أطراف المروحة عند انضغاط ممتصات الصدمات والإطار المفرغ من الهواء تحت 1.5× وزن الإقلاع.', 'حد أدنى للخلوص: 7 بوصات (17.8 cm) لعدة الهبوط الثلاثية (Tricycle)، و9 بوصات (22.9 cm) لعدة الهبوط الخلفية (Taildragger) في وضع الطيران الأفقي.', 'جميع طائرات 14 CFR Part 23 المعتمدة.'],
        ['ثابتة الخطوة (Fixed-Pitch)', 'خفيفة الوزن (أقل بنحو 30–50 lb_m من المتغيرة)، رخيصة، معدومة الصيانة المعقدة، مناسبة لـ &lt;180–200 BHP و&lt;130–140 KTAS.', 'تُصمم إما كمروحة صعود (Climb Prop، خطوة صغيرة لبلوغ RPM عالية عند الإقلاع) أو مروحة طواف (Cruise Prop، خطوة كبيرة لسرعة طواف أعلى)، دون مثالية للنظامين معاً.', 'Cessna 152/172, Vans RV-12, الطائرات الخفيفة (LSA).'],
        ['ثابتة السرعة (Constant-Speed) ونظام بيتا (Beta Control)', 'يضبط المنظم الهيدروليكي (Governor with Flyweights) زاوية الشفرة β تلقائياً لإبقاء RPM ثابتة؛ يُعظم الكفاءة من الإقلاع حتى الطواف الأقصى، ويوفر الترييش (Feathering) والعكس (Reversing).', 'وزن وتكلفة وتعقيد أعلى (محور مجوّف وزيت تحت ضغط عالٍ)؛ في التوربوبروب يشمل وضع بيتا (Beta Range) خيارات: Ground Fine، وFlight Idle (F/I)، وTaxi، والدفع العكسي (Reverse).', 'Cirrus SR22, Cessna 210, Beech King Air, PC-12.'],
      ],
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'هندسة الشفرة (Propeller Geometry): الخطوة الهندسية (Geometric Pitch) وزاوية الحلزون (Helix Angle) والمروحة التوربينية الدوّارة بالريح (Windmilling)',
      html: '<p>تُقاس زاوية ميل مقطع الشفرة بالنسبة لمستوى الدوران بـ<b>زاوية الخطوة (Pitch Angle, β)</b>، وتُعرّف <b>الخطوة الهندسية (Geometric Pitch, P_G)</b> بأنها المسافة المحورية التي يتقدمها عنصر الشفرة في دورة واحدة لو كان يثقب وسطاً صلباً: <b>P_G = 2πr tan β</b> (المعادلة 15-1)، وعند المحطة المرجعية القياسية <b>75% من نصف القطر (r = 0.75 R_P = 0.375 D_P)</b> تكون: <b>β_G = tan⁻¹(4P_G / 3πD_P)</b> (المعادلة 15-2)، بينما تتراوح <b>نسبة الخطوة إلى القطر (Pitch-Diameter Ratio, P_G/D_P)</b> عملياً بين <b>0.3 و1.6</b> (مثلاً مروحة Sensenich 69CK بقطر 69 بوصة تتراوح زاويتها بين 14.4° و19.6°). ومع وجود حركة أمامية <b>V_∞</b> وسرعة مستحثة <b>w</b>، يتشكل مثلث السرعات عند الشعاع r بـ<b>زاوية الحلزون (Helix Angle): tan φ = V_∞ / (Ωr)</b> (المعادلة 15-5)، فتكون <b>زاوية الهجوم الفعالة (Effective AOA): α = β − tan⁻¹((V_∞ + w)/(Ωr))</b> (المعادلة 15-6)، أما <b>السرعة المحيطية للطرف (Helical Tip Speed)</b> فهي المحصلة المتعامدة: <b>V_tip = √(V_∞² + (πnD_P)²)</b> و<b>رقم ماخ الطرفي M_tip = V_tip / a</b> (المعادلتان 15-12 و15-13). وعندما تهبط زاوية الخطوة تحت شرط الرفع الصفري (<b>β &lt; φ + α_ZL</b>)، تدخل المروحة في حالة <b>الدوران بالريح (Windmilling)</b> حيث تُولّد مقاومة سالبة هائلة وتُسحب طاقة من الهواء لتدوير المحرك المتوقف — وهو ما يُوجب <b>الترييش (Feathering, β ≈ 85°–90°)</b> عند تعطل محرك في الطائرات متعددة المحركات.</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-prop-diameter-pitch-tip',
        title: 'تحجيم القطر والخطوة وهندسة المروحة وماخ الطرفي الحيّة (Eqs. 15-2, 15-5, 15-12, 15-26 to 15-30)',
        tex: 'D_P = K_p \\sqrt[4]{P_{kW}}, \\quad P_G \\approx 1251\\frac{V_{KTAS}}{\\text{RPM}}, \\quad \\phi_{0.75} = \\tan^{-1}\\!\\left(\\frac{V_\\infty}{0.75\\pi n D_P}\\right), \\quad M_{\\text{tip}} = \\frac{\\sqrt{V_\\infty^2 + (\\pi n D_P)^2}}{a}',
        vars: [
          { sym: 'D_P', name: 'القطر المقترح للمروحة بطريقة Raymer (K_p = 0.56 للشفرتين، 0.52 للثلاث، 0.49 للأربع)', unit: 'm' },
          { sym: 'P_G', name: 'الخطوة الهندسية السريعة عند محطة 75% (Eq. 15-30)', unit: 'm / in' },
          { sym: 'β_G, φ_{0.75}', name: 'زاوية الخطوة الهندسية وزاوية الحلزون عند 0.75R_P (عند 2500 RPM)', unit: 'deg' },
          { sym: 'M_tip', name: 'رقم ماخ الطرفي الحلزوني (حد الأمان 0.6 للخشب، 0.75–0.80 للمعدن/المركبات)', unit: '—' },
        ],
        note: 'يتحدث القطر والخطوة وماخ الطرفي حياً عند تغيير القدرة أو السرعة أو الارتفاع من المختبرات.',
        live: (ctx) => {
          const P_sl_kW = ctx.config.max_power_sl_w / 1000;
          const P_alt_kW = ctx.output.p_shaft_w / 1000;
          const P_bhp = P_sl_kW / 0.7457;
          const rpm = 2500;
          const n = rpm / 60;
          const V = ctx.flight.airspeed_ms;
          const V_ktas = V * 1.94384;
          const a = ctx.output.atmosphere.a_ms;
          const D2 = 0.56 * Math.pow(P_sl_kW, 0.25);
          const D3 = 0.52 * Math.pow(P_sl_kW, 0.25);
          const D4 = 0.49 * Math.pow(P_sl_kW, 0.25);
          const PG_in = 1251 * (V_ktas / rpm);
          const PG_m = PG_in * 0.0254;
          const beta_G_deg = (Math.atan((4 * PG_m) / (3 * Math.PI * D2)) * 180) / Math.PI;
          const phi_75_deg = (Math.atan(V / (0.75 * Math.PI * n * D2)) * 180) / Math.PI;
          const V_tip_2 = Math.sqrt(V * V + Math.pow(Math.PI * n * D2, 2));
          const M_tip_2 = V_tip_2 / a;
          const V_tip_3 = Math.sqrt(V * V + Math.pow(Math.PI * n * D3, 2));
          const M_tip_3 = V_tip_3 / a;
          return {
            substitution: `P_SL = ${fmt(P_sl_kW, 1)} kW (${fmtInt(P_bhp)} BHP), V_∞ = ${fmt(V, 1)} m/s (${fmtInt(V_ktas)} KTAS), a = ${fmt(a, 1)} m/s @ 2500 RPM`,
            rows: [
              { label: 'قدرة العمود عند سطح البحر / الارتفاع (P_SL / P_shaft)', sym: 'P_shaft', value: `${fmt(P_sl_kW, 1)} / ${fmt(P_alt_kW, 1)}`, unit: 'kW', accent: 'accent' },
              { label: 'القطر المقترح لشفرتين (Raymer 2-Blade · Eq. 15-28)', sym: 'D_2', value: `${fmt(D2, 3)} m (${fmt(D2 * 39.3701, 1)} in)`, accent: 'lift' },
              { label: 'القطر لثلاث وأربع شفرات (3-Blade / 4-Blade)', sym: 'D_3, D_4', value: `${fmt(D3, 3)} m / ${fmt(D4, 3)} m`, accent: 'lift' },
              { label: 'الخطوة السريعة وزاوية الشفرة عند 0.75R (P_G & β_G)', sym: 'P_G / β_G', value: `${fmt(PG_in, 1)} in (${fmt(PG_m, 3)} m) · β_G = ${fmt(beta_G_deg, 1)}°` },
              { label: 'زاوية الحلزون عند 0.75R (φ_0.75)', sym: 'φ_0.75', value: `${fmt(phi_75_deg, 2)}° (انحراف θ_inc = ${fmt(beta_G_deg - phi_75_deg, 2)}°)` },
              {
                label: 'السرعة الحلزونية للطرف وماخ الطرفي (2-Blade / 3-Blade)',
                sym: 'M_tip',
                value: `${fmt(V_tip_2, 1)} m/s (M=${fmt(M_tip_2, 3)}) · ${fmt(V_tip_3, 1)} m/s (M=${fmt(M_tip_3, 3)})`,
                accent: M_tip_2 > 0.8 ? 'danger' : 'thrust',
              },
            ],
          };
        },
      },
    },

    // =========================================================================
    // SECTION 15.2
    // =========================================================================
    {
      type: 'heading',
      text: '15.2 التأثيرات الإيروديناميكية والميكانيكية والضوضائية للمراوح (Propeller Effects & Noise)',
      sub: 'المبادرة الجيروسكوبية (Eqs. 15-14 to 15-16)، التيار الحلزوني، عامل P، المحرك الحرج (Critical Engine)، أحمال A·q، وضوضاء SAE-AIR-1407 (Eqs. 15-17 to 15-23)',
    },
    {
      type: 'prose',
      html: '<p>لا تكتفي المروحة بتوليد دفع محوري نقي، بل تُحدث حزمة من الظواهر المؤثرة في استقرار الطائرة والتحكم فيها — وهو ما يُطلق عليه الطيارون إجمالاً <b>عامل P (P-Factor)</b> بمعناه الواسع حسب تصنيف Stinton، ويتألف من أربعة تأثيرات مستقلة: (1) <b>الزخم الزاوي والمبادرة الجيروسكوبية (Angular Momentum & Gyroscopic Precession)</b> وفق <b>M_P = ω_P × h_SR</b> (المعادلة 15-16)، حيث يُنتج دوران المروحة في الاتجاه الموجب لمحور X (مع عقارب الساعة من قمرة القيادة) عزم انعراج لليمين عند خفض الأنف (رفع الذيل في الـ Taildragger) وعزم انعراج لليسار عند سحب الأنف للأعلى؛ (2) <b>التيار الحلزوني (Corkscrew Slipstream)</b> الذي يلتف حلزونياً ليضرب الجانب الأيسر للذيل الرأسي دافعاً أنف الطائرة لليسار؛ (3) <b>القوة العمودية والجانبية على قرص المروحة (Normal & Side Force)</b> وتعمل مثل زعانف أمامية مزعزعة للاستقرار في مروحة الجر (Tractor) أو مثبتة له في مروحة الدفع (Pusher)؛ (4) <b>الانحراف غير المتماثل (Asymmetric Yaw / P-Factor الضيق)</b>، إذ عند زاوية هجوم موجبة <b>α &gt; 0</b> يكون للشفرة الهابطة (اليمنى في الدوران مع عقارب الساعة) زاوية هجوم وسرعة أمامية فعلية أكبر من الشفرة الصاعدة، فينزاح مركز الدفع لليمين ويُولّد عزم انعراج لليسار.</p><p>في الطائرات متعددة المحركات ذات الاتجاه الموحد للدوران (Conventional Twins)، يجعل انزياح مركز الدفع نحو اليمين ذراع العزم للمحرك الأيمن أكبر من ذراع المحرك الأيسر (<b>d_R &gt; d_L</b>)، مما يجعل <b>المحرك الأيسر هو المحرك الحرج (Critical Engine)</b> لأن تعطله يترك المحرك الأيمن يولّد أكبر عزم انحراف معاكس! وللتغلب على تعطل محرك واحد (<b>OEI</b>)، يتبع الطيارون قاعدة <b>"القدم الميتة = المحرك الميت" (Dead Foot, Dead Engine)</b>، ويميلون بالجناح نحو المحرك العامل بمقدار <b>2°–3°</b> (وأكثر من 5° يتسبب بفقدان شديد للارتفاع)، ويجب ألا تتجاوز سرعة التحكم الدنيا <b>V_MC ≤ 1.2 V_S1</b> وفق <b>14 CFR §23.149</b>. ويمكن إلغاء المحرك الحرج تماماً باستخدام <b>محركين متعاكسي الدوران (Counter-Rotating Twins)</b> مثل Piper PA-34 Seneca وBeechcraft Duchess وDiamond DA-42 (حيث يدور كل محرك في اتجاه معاكس للآخر؛ مع التمييز بينها وبين المراوح متضادة الدوران <b>Contra-Rotating</b> المركبة على محور واحد).</p>',
    },
    {
      type: 'prose',
      html: '<p>إلى جانب التأثيرات الاتجاهية، تحدّ ظواهر خمسة من أداء المراوح: (أ) <b>تظليل الجسم والغطاء (Blockage)</b> وخلوص جدار الهيكل (~9 بوصات)؛ (ب) <b>فقدان الجذر والطرف (Hub & Tip Losses)</b> وتلاشي الدوران في قلب القرص المغطى بالمخروط الدوّار (Spinner)؛ (ج) <b>انهيار الطرف الانضغاطي (High Tip Speed)</b> حيث يُفضّل إبقاء <b>M_tip &lt; 0.6</b> للشفرات الخشبية و<b>&lt; 0.75–0.80</b> للمعدنية والمركّبة؛ (د) <b>التيار المائل وأحمال الاهتزاز الدورية 1P (Skewed Wake & A·q Loads)</b> التي تفرض وفق <b>14 CFR §23.907</b> موازنة زاوية تركيب الشفرات عند الأوزان والسرعات الحرجة؛ (هـ) <b>ضوضاء المروحة (Propeller Noise)</b> المنظمة بموجب <b>14 CFR Part 36 Appendix G</b> (قياس عند التحليق فوق ميكروفون بارتفاع <b>1000 ft / 305 m</b> أو بعد مسافة <b>8200 ft / 2500 m</b> من نقطة تحرير المكابح، بحدٍّ أقصى <b>81–88 dBA</b> حسب الوزن). ويمكن التنبؤ بمستوى الضغط الصوتي الأقصى في المجال البعيد بطريقة <b>SAE-AIR-1407</b> عبر العوامل <b>FL₁, FL₂, FL₃</b> ومعامل الاتجاهية <b>DI</b> وتصحيح عدد الشفرات <b>NC</b>: <b>PNL_A = PNL − 14 dBA</b> (المعادلات 15-17 إلى 15-23، وفي المثال 15-1 لطائرة Cessna 172 بقدرة 160 BHP على ارتفاع 1000 ft نحصل على <b>SPL = 85.5 dB</b> و<b>PNL_A = 74.8 dBA &lt; 81 dBA</b>).</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-prop-noise-part36',
        title: 'حاسبة الضوضاء الصوتية للمروحة وفق SAE-AIR-1407 و14 CFR Part 36 (Eqs. 15-17 to 15-23)',
        tex: '\\text{SPL} = FL_1(P_{\\text{BHP}}, M_{\\text{tip}}) + FL_2(D_P, N_B) + FL_3(R) + DI + NC, \\quad \\text{PNL}_A = \\text{PNL} - 14\\text{ dBA}',
        vars: [
          { sym: 'FL_1, FL_2, FL_3', name: 'عوامل مستوى الصوت حسب القدرة وماخ الطرفي (FL₁) والقطر والشفرات (FL₂) والمسافة المائلة (FL₃)', unit: 'dB' },
          { sym: 'SPL, PNL', name: 'مستوى الضغط الصوتي العام (SPL) ومستوى الضوضاء المدرك (PNL)', unit: 'dB / PNdB' },
          { sym: 'PNL_A', name: 'مستوى الضوضاء المرجّح A مقارنةً بالحد القانوني لـ Part 36 Appendix G عند 1000 ft', unit: 'dBA' },
        ],
        note: 'الانتقال من مروحتين (2-Blade) إلى ثلاث شفرات (3-Blade) يقلل القطر بنحو 7% ويخفض ماخ الطرفي ومعامل NC ليمنح هبوطاً ملحوظاً في الضوضاء.',
        live: (ctx) => {
          const P_kW = ctx.output.p_shaft_w / 1000;
          const P_bhp = Math.max(P_kW / 0.7457, 25);
          const V = ctx.flight.airspeed_ms;
          const a = ctx.output.atmosphere.a_ms;
          const rpm = 2500;
          const n = rpm / 60;
          const D2_m = 0.56 * Math.pow(ctx.config.max_power_sl_w / 1000, 0.25);
          const D3_m = 0.52 * Math.pow(ctx.config.max_power_sl_w / 1000, 0.25);
          const D2_ft = D2_m * 3.28084;
          const D3_ft = D3_m * 3.28084;
          const M_tip2 = Math.sqrt(V * V + Math.pow(Math.PI * n * D2_m, 2)) / a;
          const M_tip3 = Math.sqrt(V * V + Math.pow(Math.PI * n * D3_m, 2)) / a;
          const calcNoise = (NB: number, D_ft: number, M_tip: number) => {
            const FL1 = 76.0 + 10.0 * Math.log10(P_bhp / 160) + 42.0 * (M_tip - 0.7964) - 4.0 * Math.max(NB - 2, 0);
            const FL2 = 24.5 - 20.0 * Math.log10(D_ft) - 2.2 * (NB - 2);
            const DI = 2.0;
            const NC = NB === 2 ? 0.0 : NB === 3 ? -3.0 : -5.5;
            const SPL = FL1 + FL2 + DI + NC;
            const PNL = SPL + 3.3;
            const PNLA = PNL - 14.0;
            return { FL1, FL2, NC, SPL, PNL, PNLA };
          };
          const n2 = calcNoise(2, D2_ft, M_tip2);
          const n3 = calcNoise(3, D3_ft, M_tip3);
          const w_lbm = ctx.output.weights.m_tot_kg * 2.20462;
          const limit_dBA = w_lbm <= 1257 ? 76.0 : w_lbm >= 3307 ? 88.0 : 76.0 + ((w_lbm - 1257) / (3307 - 1257)) * 12.0;
          return {
            substitution: `P = ${fmt(P_bhp, 1)} BHP, M_tip(2B) = ${fmt(M_tip2, 3)}, D_2 = ${fmt(D2_ft * 12, 1)} in, R = 1000 ft`,
            rows: [
              { label: 'مروحة شفرتين: العوامل الصوتية (FL₁ / FL₂ / SPL)', sym: 'SPL_2B', value: `${fmt(n2.FL1, 1)} / ${fmt(n2.FL2, 1)} → ${fmt(n2.SPL, 1)}`, unit: 'dB' },
              { label: 'الضوضاء المرجّحة 2-Blade (PNL / PNL_A)', sym: 'PNL_A,2B', value: `${fmt(n2.PNL, 1)} PNdB · ${fmt(n2.PNLA, 1)} dBA`, accent: n2.PNLA > limit_dBA ? 'danger' : 'thrust' },
              { label: 'مروحة 3 شفرات: الضوضاء والتحسّن (SPL / PNL_A)', sym: 'PNL_A,3B', value: `${fmt(n3.SPL, 1)} dB · ${fmt(n3.PNLA, 1)} dBA (−${fmt(n2.PNLA - n3.PNLA, 1)} dBA)`, accent: 'lift' },
              { label: 'الحد القانوني لـ 14 CFR Part 36 عند وزن الطائرة', sym: 'Limit', value: `${fmt(limit_dBA, 1)} dBA (W = ${fmtInt(w_lbm)} lb_m)`, accent: 'warn' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // SECTION 15.3
    // =========================================================================
    {
      type: 'heading',
      text: '15.3 خصائص المروحة وتحجيمها السريع والمعاملات اللابُعدية (Selection, Advance Ratio, Activity Factor & Inertia)',
      sub: 'تحجيم القطر والخطوة (Tables 15-2 to 15-4)، الكفاءة المطلوبة (Eq. 15-31)، نسبة التقدم J، معامل النشاط AF، المعاملات C_T, C_Q, C_P، وعزم القصور الذاتي (Eqs. 15-24 to 15-49)',
    },
    {
      type: 'prose',
      html: '<p>متى يختار المصمم مروحة ثابتة السرعة (Constant-Speed) بدلاً من ثابتة الخطوة (Fixed-Pitch)؟ يُنصح بالتحول إلى ثابتة السرعة عادةً عندما تتجاوز قدرة المحرك <b>180–200 BHP</b> أو سرعة الطواف <b>130–140 KTAS</b> (بشرط قبول زيادة الوزن بنحو 30–50 رطلاً). وللتحجيم الأولي للقطر، قدم <b>Stinton</b> معادلات للمراوح الخشبية <b>D_P = 10000 · [P_BHP / (C · RPM² · V_TAS)]⁰·²⁵</b> (بثوابت <b>C = 53.5</b> للشفرتين، <b>75.8</b> للثلاث، <b>111</b> للأربع، المعادلات 15-24 إلى 15-26) و<b>22 P_BHP⁰·²⁵</b> للمعدنية ذات الشفرتين؛ كما قدّم <b>Raymer</b> صيغة عامة موحدة: <b>D_P = K_p · P⁰·²⁵</b> (المعادلة 15-28، الجدول 15-2). وللحصول على الكفاءة المرجوة في الطواف، يجب أن تحقق المروحة شرط الاتزان: <b>η_p = (W · V_∞) / ((L/D) · P_ENG)</b> (المعادلة 15-32) — فمثلاً طائرة خفيفة LSA بوزن 1320 lb_f وسرعة 110 KTAS وقدرة 65 BHP ونسبة L/D = 10 تتطلب <b>η_p ≥ 68.6%</b>، بينما تصل كفاءة مروحة Cirrus SR22 إلى <b>0.64</b> عند سرعة التسلق V_Y و<b>0.85</b> عند السرعة القصوى V_H = 186 KTAS.</p><p>ولمقارنة المراوح بغض النظر عن أبعادها وسرعاتها، نستخدم خمس مجموعات لابعدية جوهرية: (1) <b>نسبة التقدم (Advance Ratio): J = V_∞ / (n · D_P) = 60 V_∞ / (RPM · D_P)</b> (المعادلة 15-33)، وهي تقيس المسافة المتقدمة في كل دورة منسوبة للقطر؛ (2) <b>معامل النشاط (Activity Factor, AF)</b>: مقياس سعة امتصاص القدرة المتكاملة لشفرة واحدة من المحور 0.15R حتى الطرف (المعادلة 15-34)، ويتراوح في الطيران العام بين <b>80 و115</b> وفي الطائرات الكبيرة بين <b>100 و170</b> (وفي المثال 15-4 يعطي تكامل سمبسون لمروحة بمعدل وتر 0.08 قيمة <b>AF = 102.7</b>)؛ (3) <b>معامل الدفع (Thrust Coefficient): C_T = T / (ρ n² D_P⁴)</b>؛ (4) <b>معامل العزم (Torque Coefficient): C_Q = Q / (ρ n² D_P⁵)</b>؛ (5) <b>معامل القدرة (Power Coefficient): C_P = P / (ρ n³ D_P⁵) = 2π C_Q</b> (المعادلات 15-36 إلى 15-39). وترتبط الكفاءة بهذه المعاملات بالمعادلة الذهبية: <b>η_p = (T · V_∞) / P_ENG = J · (C_T / C_P) = η_i · η_v</b> (المعادلة 15-42)، وتبلغ حدودها القصوى ~<b>0.80</b> للمراوح الثابتة و~<b>0.88</b> لثابتة السرعة. كما تنخفض الكفاءة بنحو <b>2%</b> لكل شفرة مضافة (المروحة ذات 5 شفرات تحقق ~93% من كفاءة ذات الشفرتين) لكنها تضاعف القدرة المستوعبة وتقلّص القطر والضوضاء! أما لحساب ديناميكا التواء العمود والمبادرة الجيروسكوبية فنُقرّب عزم القصور الذاتي للشفرات كقضبان نحيفة: <b>I_prop = W_prop · R_P² / (3g)</b> (المعادلة 15-49، والمثالان 15-8 و15-9).</p>',
    },
    {
      type: 'table',
      caption: 'الجدول 15-2 و15-3: ثوابت التحجيم الأولي لقطر المروحة (Raymer Kp) والخطوة الشائعة لمراوح الطيران العام (Tables 15-2 & 15-3)',
      headers: [
        'عدد الشفرات / الفئة (Blades / Aircraft Class)',
        'معامل Raymer K_p (SI: m/kW⁰·²⁵ · UK: in/BHP⁰·²⁵)',
        'نطاق معامل النشاط (Activity Factor, AF)',
        'الخطوة القياسية P_G وأمثلة تطبيقية (Table 15-3 & 15-4)',
      ],
      rows: [
        ['مروحة شفرتين (2-Blade Propeller)', 'K_p = 0.56 m/kW⁰·²⁵ (20.4 in/BHP⁰·²⁵)', 'AF = 80 – 105 (شفرة عريضة للجر العالي)', 'مثال LSA / Cessna 150–172: قطر 69–76 in، خطوة 48–62 in (للتسلق 52–54 in، للطواف 58–62 in).'],
        ['مروحة ثلاث شفرات (3-Blade Propeller)', 'K_p = 0.52 m/kW⁰·²⁵ (19.2 in/BHP⁰·²⁵)', 'AF = 85 – 115 (توازن ممتاز بين الجر والضوضاء)', 'مثال Cirrus SR22 / Cessna 210: قطر 74–82 in، يخفض القطر ~7% عن الشفرتين مع نفس القدرة.'],
        ['مروحة أربع شفرات (4-Blade Propeller)', 'K_p = 0.49 m/kW⁰·²⁵ (18.0 in/BHP⁰·²⁵)', 'AF = 100 – 150 (للطاقة العالية والتوربوبروب)', 'مثال Pilatus PC-12 / TBM: قطر 98–105 in، قدرة &gt;850 SHP مع منع ماخ الطرفي.'],
        ['خمس إلى ثماني شفرات (5–8 Blades)', 'قطر مقلص مع حد أقصى لمنع ضوضاء الطرف', 'AF = 120 – 170+ (شفرات سيفية Scimitar)', 'مثال C-130J / A400M / Tu-114؛ كفاءة ~93% من الشفرتين ولكن بثلاثة أضعاف امتصاص القدرة.'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-advance-coefficients-inertia',
        title: 'المعاملات اللابُعدية للمروحة (J, C_T, C_P, C_Q, T_C) وعزم القصور الذاتي والمبادرة الجيروسكوبية (Eqs. 15-16, 15-33 to 15-49)',
        tex: 'J = \\frac{V_\\infty}{n D_P}, \\quad C_T = \\frac{T}{\\rho n^2 D_P^4}, \\quad C_P = \\frac{P}{\\rho n^3 D_P^5}, \\quad C_Q = \\frac{C_P}{2\\pi}, \\quad I_{\\text{prop}} = \\frac{W_{\\text{prop}} R_P^2}{3g}',
        vars: [
          { sym: 'J', name: 'نسبة التقدم اللابُعدية (0.4–0.7 للإقلاع والتسلق، 0.8–1.8 للطواف السريع)', unit: '—' },
          { sym: 'C_T, C_P, C_Q', name: 'معاملات الدفع والقدرة والعزم عند 2500 RPM', unit: '—' },
          { sym: 'T_C', name: 'معامل تحميل القرص لفرود T_C = T / (q·A_P) (Eq. 15-41)', unit: '—' },
          { sym: 'I_prop, M_gyro', name: 'عزم القصور الذاتي التقريبي للشفرات وعزم المبادرة عند التفاف 10°/s (Eqs. 15-16 & 15-49)', unit: 'kg·m² / N·m' },
        ],
        note: 'الجداء J·(C_T/C_P) يساوي تماماً كفاءة المروحة η_p (المعادلة 15-42).',
        live: (ctx) => {
          const rho = ctx.output.atmosphere.rho;
          const V = ctx.flight.airspeed_ms;
          const q = ctx.derived.q;
          const P_shaft = ctx.output.p_shaft_w;
          const T = ctx.output.p_avail_w / Math.max(V, 1);
          const D = 0.52 * Math.pow(ctx.config.max_power_sl_w / 1000, 0.25);
          const R = D / 2;
          const A_P = Math.PI * R * R;
          const rpm = 2500;
          const n = rpm / 60;
          const Omega = 2 * Math.PI * n;
          const J = V / (n * D);
          const C_T = T / (rho * Math.pow(n, 2) * Math.pow(D, 4));
          const C_P = P_shaft / (rho * Math.pow(n, 3) * Math.pow(D, 5));
          const C_Q = C_P / (2 * Math.PI);
          const Q = P_shaft / Omega;
          const T_C = T / (Math.max(q, 1) * A_P);
          const m_prop = 16.0 * Math.pow(D / 1.8, 2.2);
          const I_prop = (m_prop * R * R) / 3.0;
          const yaw_rate = (10 * Math.PI) / 180;
          const M_gyro = I_prop * Omega * yaw_rate;
          return {
            substitution: `ρ = ${fmt(rho, 3)} kg/m³, n = ${fmt(n, 2)} rev/s, D_P = ${fmt(D, 3)} m, T = ${fmtInt(T)} N`,
            rows: [
              { label: 'نسبة التقدم (Advance Ratio, J)', sym: 'J', value: fmt(J, 4), accent: 'accent' },
              { label: 'معامل الدفع (C_T · Eq. 15-36)', sym: 'C_T', value: `${fmt(C_T, 5)} (T = ${fmtInt(T)} N)`, accent: 'thrust' },
              { label: 'معامل القدرة ومعامل العزم (C_P & C_Q)', sym: 'C_P / C_Q', value: `${fmt(C_P, 5)} / ${fmt(C_Q, 5)} (Q = ${fmt(Q, 1)} N·m)` },
              { label: 'معامل تحميل القرص لفرود (T_C · Eq. 15-41)', sym: 'T_C', value: `${fmt(T_C, 4)} (A_P = ${fmt(A_P, 3)} m²)` },
              { label: 'تحقق الكفاءة اللابُعدية (η_p = J·C_T/C_P)', sym: 'η_p', value: fmt(J * (C_T / Math.max(C_P, 1e-6)), 3), accent: 'lift' },
              { label: 'عزم القصور الذاتي والمبادرة الجيروسكوبية عند 10°/s', sym: 'I_prop / M_y', value: `${fmt(I_prop, 2)} kg·m² · ${fmt(M_gyro, 1)} N·m` },
            ],
          };
        },
      },
    },

    // =========================================================================
    // LAB 1: POWER, EFFICIENCY & SPEED
    // =========================================================================
    {
      type: 'lab',
      title: 'مختبر 15.1: توازن القدرة والكفاءة ونسبة التقدم وسرعة الطواف (Propeller Power & Advance Ratio Lab)',
      intro: 'عدّل قدرة المحرك عند سطح البحر وكفاءة المروحة وسرعة الطيران والارتفاع، ثم راقب كيف تتغير نسبة التقدم J ومعاملات C_T وC_P وماخ الطرفي M_tip والضوضاء الصوتية PNL_A ومنحنى القدرة المتاحة مقابل المطلوبة.',
      params: [
        { key: 'max_power_sl_w', label: 'قدرة المحرك عند سطح البحر', symbol: 'P_SL', unit: 'W', min: 45000, max: 450000, step: 5000 },
        { key: 'prop_efficiency', label: 'كفاءة المروحة التصميمية', symbol: 'η_p', unit: '', min: 0.55, max: 0.90, step: 0.01, decimals: 2 },
        { key: 'airspeed_ms', label: 'السرعة الجوية الحقيقية', symbol: 'V_∞', unit: 'm/s', min: 25, max: 130, step: 1 },
        { key: 'altitude_m', label: 'الارتفاع القياسي', symbol: 'h', unit: 'm', min: 0, max: 7500, step: 150 },
      ],
    },
    {
      type: 'results',
      title: 'مخرجات المختبر الفورية للمروحة والطائرة (Live Propeller Performance Metrics)',
      metrics: [
        {
          label: 'دفع المروحة المتاح (T = η_p·P_shaft/V_∞)',
          symbol: 'T',
          unit: 'N',
          digits: 0,
          accent: 'thrust',
          value: (ctx) => ctx.output.p_avail_w / Math.max(ctx.flight.airspeed_ms, 1),
        },
        {
          label: 'القدرة الدافعية المتاحة (P_avail)',
          symbol: 'P_avail',
          unit: 'kW',
          digits: 1,
          accent: 'lift',
          value: (ctx) => ctx.output.p_avail_w / 1000,
        },
        {
          label: 'معدل الصعود العمودي المتاح (Rate of Climb)',
          symbol: 'ROC',
          unit: 'm/s',
          digits: 2,
          accent: 'accent',
          value: (ctx) => ctx.output.roc_ms,
        },
        {
          label: 'سرعة الانهيار بالوزن الحالي (V_stall)',
          symbol: 'V_stall',
          unit: 'm/s',
          digits: 1,
          accent: 'warn',
          value: (ctx) => ctx.output.v_stall_ms,
        },
      ],
    },
    {
      type: 'chart',
      chart: 'power',
      title: 'منحنيات القدرة المتاحة للمروحة مقابل القدرة المطلوبة للهيكل (Power Available vs. Power Required)',
      caption: 'ترتفع القدرة المطلوبة P_req بسرعة مع مكعب السرعة عند السرعات العالية، بينما تنخفض قدرة المروحة P_avail بالارتفاع تبعاً لتناقص كثافة الهواء ρ.',
    },

    // =========================================================================
    // SECTION 15.4
    // =========================================================================
    {
      type: 'heading',
      text: '15.4 طرق حساب دفع المروحة عبر غلاف الطيران (Determination of Propeller Thrust)',
      sub: 'الدفع الساكن بطريقة ديهل وNACA (Eqs. 15-54 to 15-59)، السبلين التربيعي للمروحة الثابتة (Eqs. 15-60 to 15-63)، والرباعي لثابتة السرعة (Eqs. 15-64 to 15-70)',
    },
    {
      type: 'prose',
      html: '<p>أول قاعدة يتعلمها مهندس الأداء هي أن العلاقة الأساسية <b>T = η_p P_ENG / V_∞</b> (المعادلة 15-51) <b>تنهار رياضياً عند السكون (V_∞ → 0)</b> لأن المقام يؤول إلى الصفر بينما تكون η_p = 0! لحساب <b>الدفع الساكن (Static Thrust, T_STATIC)</b> بدقة، نستعين إما بـ<b>طريقة ديهل (Diehl Method)</b> لمراوح الطيران العام: <b>T_STATIC = 10000 · (11.22 − 5.7 P_G/D_P) · P_BHP / (RPM · D_P)</b> (المعادلة 15-54؛ ففي المثال 15-10 لمروحة قطرها 69 in وخطوة 62 in ومحرك 118 BHP عند 2100 RPM تعطي <b>496 lb_f ≈ 2206 N</b>)، أو بـ<b>طريقة NACA</b> التي تفصل بين الشفرات المعدنية والخشبية عبر المعامل <b>K_T0</b> المرتبط بميل الخطوة <b>P_G/D_P</b> (المعادلات 15-55 إلى 15-59).</p><p>وبمجرد امتلاك <b>T_STATIC</b> وقيمة الدفع عند سرعة التصميم المثلى <b>(V_opt, T_opt)</b> حيث تكون زاوية الحلزون <b>φ_opt = tan⁻¹(V_opt / (Ω_opt · 0.75R_P))</b>، يمكن نمذجة منحنى دفع <b>المروحة ثابتة الخطوة (Fixed-Pitch)</b> بالكامل باستخدام <b>معادلة تربيعية (Quadratic Spline)</b> ذات حد أقصى واضح وميل أفقي عند الصفر تقريباً: <b>T(V_∞) = A V_∞² + B V_∞ + T_STATIC</b> (المعادلة 15-60)، حيث يُحدَّد المعاملان جبرياً من شرط القيمة والميل عند الذروة (<b>A = (T_STATIC − 2T_opt)/V_opt²</b> و<b>B = (3T_opt − 2T_STATIC)/V_opt</b>، المعادلتان 15-61 و15-62). أما لـ<b>المروحة ثابتة السرعة (Constant-Speed)</b> فيُنمذج منحنى الكفاءة بـ<b>متعددة حدود رباعية (4th-Order Polynomial)</b>: <b>η_p(V_∞) = A₁ V_∞ + A₂ V_∞² + A₃ V_∞³ + A₄ V_∞⁴</b> (المعادلة 15-64)، ويُحل نظام 4×4 عبر أربع نقاط معرفة: سرعة الصعود <b>V_Y</b>، والسرعة المثلى <b>V_opt</b> حيث المشتقة <b>dη_p/dV = 0</b>، والسرعة العالية <b>V_hs</b>. وعندئذٍ ينتج الدفع الساكن مباشرة دون انقسام على الصفر لأن <b>T_STATIC = lim(η_p P / V_∞) = A₁ · P_ENG</b> (أي <b>325.9 · A₁ · P_HP</b> بوحدات عقدة وأرطال في المثال 15-12 لـ Cessna 210 Centurion: يعطي <b>T_STATIC = 1494 lb_f</b> و<b>T(160 KTAS) = 309.5 lb_f</b>)!</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-power-to-thrust-quad',
        title: 'نموذج الدفع التربيعي للمروحة ثابتة الخطوة والدفع الساكن لديهل/NACA (Eqs. 15-54 & 15-60 to 15-63)',
        tex: 'T_{\\text{STATIC,Diehl}} = \\frac{10000(11.22 - 5.7\\frac{P_G}{D_P}) P_{\\text{BHP}}}{\\text{RPM}\\cdot D_P}, \\quad T(V_\\infty) = A V_\\infty^2 + B V_\\infty + T_{\\text{STATIC}}',
        vars: [
          { sym: 'T_STATIC', name: 'الدفع الساكن للمروحة الثابتة بطريقة Diehl (Eq. 15-54)', unit: 'N / lb_f' },
          { sym: 'A, B', name: 'معاملا السبلين التربيعي للمروحة ثابتة الخطوة (Eqs. 15-61 & 15-62)', unit: 'N·s²/m², N·s/m' },
          { sym: 'T_fixed(V)', name: 'دفع المروحة ثابتة الخطوة مقارنةً بدفع المروحة ثابتة السرعة T_CSP', unit: 'N' },
        ],
        note: 'عند السرعات المنخفضة تتراجع دورة المحرك في المروحة ثابتة الخطوة إلى ~2150 RPM؛ بينما تحافظ المروحة ثابتة السرعة على 2500 RPM كاملة.',
        live: (ctx) => {
          const P_sl_W = ctx.config.max_power_sl_w;
          const P_shaft_W = ctx.output.p_shaft_w;
          const P_bhp = P_shaft_W / 745.7;
          const V = ctx.flight.airspeed_ms;
          const rpm = 2500;
          const D_m = 0.56 * Math.pow(P_sl_W / 1000, 0.25);
          const D_in = D_m * 39.3701;
          const V_opt = Math.max(V, 48.0);
          const PG_D_ratio = Math.min(Math.max((1251 * ((V_opt * 1.94384) / rpm)) / D_in, 0.45), 1.35);
          const rpm_static = 2150;
          const P_static_bhp = P_bhp * 0.86;
          const T_stat_lbf = (10000 * (11.22 - 5.7 * PG_D_ratio) * P_static_bhp) / (rpm_static * D_in);
          const T_stat_N = T_stat_lbf * 4.44822;
          const T_opt_N = (ctx.config.prop_efficiency * P_shaft_W) / V_opt;
          const A_quad = (T_stat_N - 2 * T_opt_N) / (V_opt * V_opt);
          const B_quad = (3 * T_opt_N - 2 * T_stat_N) / V_opt;
          const T_quad_N = A_quad * V * V + B_quad * V + T_stat_N;
          const T_csp_N = ctx.output.p_avail_w / Math.max(V, 1);
          return {
            substitution: `P_G/D_P = ${fmt(PG_D_ratio, 3)}, D_in = ${fmt(D_in, 1)} in, V_opt = ${fmt(V_opt, 1)} m/s`,
            rows: [
              { label: 'الدفع الساكن لديهل (T_STATIC @ 2150 RPM)', sym: 'T_static', value: `${fmtInt(T_stat_N)} N (${fmtInt(T_stat_lbf)} lb_f)`, accent: 'thrust' },
              { label: 'معاملات السبلين التربيعي (A & B · Eqs. 15-61, 62)', sym: 'A / B', value: `${fmt(A_quad, 4)} / ${fmt(B_quad, 2)}` },
              { label: 'دفع المروحة ثابتة الخطوة (T_fixed(V))', sym: 'T_fixed', value: `${fmtInt(T_quad_N)} N (${fmtInt(T_quad_N * 0.224809)} lb_f)`, accent: 'accent' },
              { label: 'مقارنة بدفع المروحة ثابتة السرعة (T_CSP(V))', sym: 'T_CSP', value: `${fmtInt(T_csp_N)} N (${fmtInt(T_csp_N * 0.224809)} lb_f)`, accent: 'lift' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // LAB 2: WING & WEIGHT REQUIREMENTS
    // =========================================================================
    {
      type: 'lab',
      title: 'مختبر 15.2: متطلبات الجناح والحمولة على دفع المروحة (Airframe Thrust & Pitch Demand Lab)',
      intro: 'غيّر مساحة الجناح وباعه ووزن الحمولة وزاوية الهجوم α، وشاهد كيف يفرض الجناح دفعاً مطلوباً أكبر على المروحة عند السرعات المنخفضة (المقاومة المستحثة) مقابل السرعات العالية (مقاومة الاحتكاك).',
      params: [
        { key: 'area_m2', label: 'مساحة الجناح', symbol: 'S', unit: 'm²', min: 8, max: 35, step: 0.5 },
        { key: 'span_m', label: 'باع الجناح', symbol: 'b', unit: 'm', min: 7, max: 20, step: 0.2 },
        { key: 'payload_mass_kg', label: 'كتلة الحمولة', symbol: 'm_pay', unit: 'kg', min: 50, max: 700, step: 10 },
        { key: 'alpha_deg', label: 'زاوية الهجوم', symbol: 'α', unit: '°', min: -2, max: 14, step: 0.5 },
      ],
    },
    {
      type: 'chart',
      chart: 'forces',
      title: 'توازن القوى الأربع: دفع المروحة (Thrust) والمقاومة (Drag) والرفع (Lift) والوزن (Weight)',
      caption: 'عند تقاطع منحنى الدفع المطلوب (Drag) مع منحنى الدفع المتاح من المروحة تتحقق السرعة الأفقية القصوى، بينما يعطي الفارق العمودي فائض الدفع للتسلق والمناورة.',
    },

    // =========================================================================
    // SECTION 15.5
    // =========================================================================
    {
      type: 'heading',
      text: '15.5 نظرية كمية الحركة لرانكين-فرود للمراوح الحرة والمغلفة (Rankine-Froude Momentum Theory & Ducted Fans)',
      sub: 'قرص الفعل (Actuator Disc)، مبرهنة فرود (V_2 = V_∞ + w)، الكفاءة المثالية η_i واللزجة η_v، والفرق الهائل للمراوح المغلفة (Eqs. 15-72 to 15-97)',
    },
    {
      type: 'prose',
      html: '<p>لفهم الحد الأعلى الفيزيائي للدفع دون الخوض في تفاصيل الشفرات، وضع المهندسان <b>William Rankine (1865)</b> و<b>Robert Froude (1889)</b> نموذج <b>قرص الفعل (Actuator Disc Theory)</b>، الذي يفترض سرياناً مستقراً أحادي البعد غير لزج وغير انضغاطي يقفز فيه الضغط بمقدار <b>Δp</b> عبر قرص بمساحة <b>A_P = πR_P²</b>. يبرهن تطبيق قوانين حفظ الكتلة وكمية الحركة والطاقة على أن <b>نصف تسارع التيار يحدث قبل القرص والنصف الآخر خلفه (مبرهنة فرود)</b>: سرعة الهواء عبر القرص هي <b>V₂ = V_∞ + w</b>، وسرعته في التيار البعيد الخلفي هي <b>V₃ = V_∞ + 2w</b> (المعادلتان 15-75 و15-76). ومن ثم ينتج الدفع: <b>T = 2ρ A_P (V_∞ + w) w</b> (المعادلة 15-77)، وتبلغ القدرة المطلوبة لتسريع التيار: <b>P_req = T(V_∞ + w)</b> (المعادلة 15-78)، بينما يُحسب <b>تيار الاستحثاث المحوري (Induced Airspeed, w)</b> بـ: <b>w = ½[−V_∞ + √(V_∞² + 2T/(ρA_P))]</b> (المعادلة 15-79). ومنها تنبثق <b>الكفاءة الدافعية المثالية لفرود (Froude Ideal Efficiency)</b>: <b>η_i = 1 / (1 + w/V_∞) = 2 / (1 + √(1 + T_C))</b> (المعادلة 15-46)، ونتيجة حاسمة في تصميم المراوح: كلما كبر قطر المروحة <b>D_P</b> تقلّصت السرعة المستحثة <b>w</b> وهبطت القدرة المستحثة المهدورة <b>P_i = T·w</b>!</p><p>وعند السكون (<b>V_∞ = 0</b>)، تعطي نظرية الزخم السقف المثالي للدفع الساكن: <b>T_STATIC,ideal = P_i²/³ · (2ρA_P)¹/³</b> (المعادلة 15-82)، وبإدخال معامل خسائر التدويم والمحور المغطى بالمخروط <b>A_spinner</b> نحصل على الصيغة العملية الدقيقة (المعادلة 15-85): <b>T_STATIC = K_P · P_req²/³ · (2ρA_P)¹/³ · (1 − A_spinner/A_P)</b> حيث يتراوح <b>K_P</b> (الجدول 15-6) بين <b>0.20–0.45</b> لنماذج الهواة و<b>0.50–0.65</b> لطائرات الطيران العام الصغيرة و<b>0.70–0.75</b> للمراوح عالية الجودة و<b>0.75–1.0</b> للتوربوبروب الكبيرة. أما عند إحاطة المروحة بـ<b>غلاف دافع أو ناشر (Shrouded Propeller / Ducted Fan)</b> بنسبة تمدد مخرج <b>ε_d = A₄/A_R ≥ 1</b> (المعادلات 15-87 إلى 15-97)، فيمنع الغلاف تقلص التيار خلف الدوار (Vena Contracta) فتصل القدرة المطلوبة إلى <b>P_req = ¾ T V_∞ + √((TV_∞)²/16 + T³/(4ρA_R ε_d))</b> (المعادلة 15-93). والنتيجة مذهلة عند السكون (المعادلة 15-97): عند تساوي المساحة (<b>A_R = A_P</b> و<b>ε_d = 1</b>)، يحتاج الغلاف إلى <b>71% فقط من قدرة المروحة الحرة</b> لتوليد نفس الدفع الساكن، أو يُنتج <b>+26% دفعاً ساكناً أكبر</b> عند نفس القدرة!</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-rankine-froude-free',
        title: 'حاسبة نظرية كمية الحركة لرانكين-فرود للمروحة الحرة (Eqs. 15-46 & 15-75 to 15-85)',
        tex: 'w = \\frac{1}{2}\\!\\left[-V_\\infty + \\sqrt{V_\\infty^2 + \\frac{2T}{\\rho A_P}}\\right], \\quad \\eta_i = \\frac{1}{1 + w/V_\\infty}, \\quad T_{\\text{STATIC}} = K_P P_{\\text{req}}^{2/3}(2\\rho A_P)^{1/3}\\left(1 - \\frac{A_s}{A_P}\\right)',
        vars: [
          { sym: 'w, V_3', name: 'السرعة المستحثة عند القرص وسرعة التيار الخلفي V₃ = V_∞ + 2w', unit: 'm/s' },
          { sym: 'Δp', name: 'قفزة الضغط الاستاتيكي عبر قرص المروحة Δp = T / A_P', unit: 'Pa' },
          { sym: 'η_i, η_v', name: 'الكفاءة المثالية لفرود η_i والكفاءة اللزجة η_v = η_p / η_i', unit: '—' },
          { sym: 'T_stat,RF', name: 'الدفع الساكن المثالي مقابل العملي (K_P = 0.72, A_spinner/A_P = 0.03)', unit: 'N' },
        ],
        note: 'كلما كبر قطر المروحة D_P هبطت السرعة المستحثة w وتحسّنت الكفاءة المثالية η_i وتراجعت القدرة الحثية المهدورة P_i = T·w.',
        live: (ctx) => {
          const rho = ctx.output.atmosphere.rho;
          const V = ctx.flight.airspeed_ms;
          const T = ctx.output.p_avail_w / Math.max(V, 1);
          const P_shaft = ctx.output.p_shaft_w;
          const D = 0.52 * Math.pow(ctx.config.max_power_sl_w / 1000, 0.25);
          const A_P = Math.PI * Math.pow(D / 2, 2);
          const w = 0.5 * (-V + Math.sqrt(V * V + (2 * T) / (rho * A_P)));
          const V2 = V + w;
          const V3 = V + 2 * w;
          const dp = T / A_P;
          const P_ideal = T * (V + w);
          const eta_i = 1 / (1 + w / V);
          const eta_v = Math.min(ctx.config.prop_efficiency / eta_i, 0.99);
          const T_stat_ideal = Math.pow(P_shaft, 2 / 3) * Math.pow(2 * rho * A_P, 1 / 3);
          const T_stat_emp = 0.72 * T_stat_ideal * 0.97;
          return {
            substitution: `A_P = ${fmt(A_P, 3)} m², T = ${fmtInt(T)} N, V_∞ = ${fmt(V, 1)} m/s`,
            rows: [
              { label: 'السرعة المستحثة والقرص والمخرَج (w / V₂ / V₃)', sym: 'w / V₃', value: `${fmt(w, 2)} / ${fmt(V2, 1)} / ${fmt(V3, 1)}`, unit: 'm/s', accent: 'accent' },
              { label: 'قفزة الضغط عبر القرص (Δp = T / A_P)', sym: 'Δp', value: `${fmt(dp, 1)} Pa (${fmt(dp / 101325, 4)} atm)` },
              { label: 'القدرة المستحثة والمثالية (P_i = T·w · P_ideal)', sym: 'P_i / P_id', value: `${fmt((T * w) / 1000, 2)} / ${fmt(P_ideal / 1000, 1)}`, unit: 'kW', accent: 'warn' },
              { label: 'الكفاءة المثالية لفرود واللزجة (η_i & η_v)', sym: 'η_i / η_v', value: `${fmt(eta_i, 3)} (${fmt(eta_i * 100, 1)}%) · ${fmt(eta_v, 3)}`, accent: 'lift' },
              { label: 'الدفع الساكن المثالي والعملي (Eqs. 15-82 & 15-85)', sym: 'T_stat', value: `${fmtInt(T_stat_ideal)} N · ${fmtInt(T_stat_emp)} N (${fmtInt(T_stat_emp * 0.224809)} lb_f)`, accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-ducted-fan-momentum',
        title: 'مقارنة المروحة المغلفة (Ducted Fan) مع المروحة الحرة (Eqs. 15-87 to 15-97)',
        tex: 'P_{\\text{req,duct}} = \\frac{3}{4} T V_\\infty + \\sqrt{\\frac{T^2 V_\\infty^2}{16} + \\frac{T^3}{4\\rho A_R \\varepsilon_d}}, \\quad \\frac{T_{\\text{STAT,duct}}}{T_{\\text{STAT,free}}} = (2\\varepsilon_d)^{1/3}',
        vars: [
          { sym: 'ε_d = A_4 / A_R', name: 'نسبة تمدد الناشر الخلفي للغلاف (مفترضة ε_d = 1.05 بنفس المساحة)', unit: '—' },
          { sym: 'P_req,duct', name: 'القدرة المثالية المطلوبة للغلاف لنفس الدفع T مقارنةً بالمروحة الحرة', unit: 'kW' },
          { sym: 'T_STAT,duct', name: 'الدفع الساكن المثالي للغلاف مقارنةً بالمروحة الحرة عند نفس القدرة', unit: 'N' },
        ],
        note: 'الميزة الكبرى للغلاف تتركز في السكون والسرعات المنخفضة؛ أما عند الطواف السريع فتنافسها مقاومة الاحتكاك على جدار الغلاف.',
        live: (ctx) => {
          const rho = ctx.output.atmosphere.rho;
          const V = ctx.flight.airspeed_ms;
          const T = ctx.output.p_avail_w / Math.max(V, 1);
          const P_shaft = ctx.output.p_shaft_w;
          const D = 0.52 * Math.pow(ctx.config.max_power_sl_w / 1000, 0.25);
          const A_R = Math.PI * Math.pow(D / 2, 2);
          const eps_d = 1.05;
          const w_free = 0.5 * (-V + Math.sqrt(V * V + (2 * T) / (rho * A_R)));
          const P_req_free = T * (V + w_free);
          const P_req_duct = 0.75 * T * V + Math.sqrt((T * T * V * V) / 16 + Math.pow(T, 3) / (4 * rho * A_R * eps_d));
          const static_gain = Math.pow(2 * eps_d, 1 / 3);
          const T_stat_free_ideal = Math.pow(P_shaft, 2 / 3) * Math.pow(2 * rho * A_R, 1 / 3);
          const T_stat_duct_ideal = T_stat_free_ideal * static_gain;
          const power_ratio_static = Math.pow(0.5 / eps_d, 0.5);
          return {
            substitution: `ε_d = ${fmt(eps_d, 2)}, A_R = ${fmt(A_R, 3)} m², T = ${fmtInt(T)} N`,
            rows: [
              { label: 'القدرة المثالية المطلوبة بالطيران (حرة / مغلفة)', sym: 'P_free / P_duct', value: `${fmt(P_req_free / 1000, 2)} / ${fmt(P_req_duct / 1000, 2)}`, unit: 'kW', accent: 'accent' },
              { label: 'نسبة القدرة الساكنة لنفس الدفع (Eq. 15-96)', sym: 'P_duct/P_free', value: `${fmt(power_ratio_static * 100, 1)}% (توفير ${fmt((1 - power_ratio_static) * 100, 1)}%)`, accent: 'lift' },
              { label: 'تضخيم الدفع الساكن لنفس القدرة (Eq. 15-97)', sym: 'Gain', value: `×${fmt(static_gain, 3)} (+${fmt((static_gain - 1) * 100, 1)}%)`, accent: 'thrust' },
              { label: 'الدفع الساكن المثالي (مغلف مقابل حر)', sym: 'T_duct / T_free', value: `${fmtInt(T_stat_duct_ideal)} N / ${fmtInt(T_stat_free_ideal)} N`, accent: 'thrust' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // LAB 3 & LAB 4
    // =========================================================================
    {
      type: 'lab',
      title: 'مختبر 15.3: تداخل الهيكل والمحرك الحرج ومعدل التسلق (Fuselage Blockage & Climb Drag Lab)',
      intro: 'اختبر أثر تضخم قطر الهيكل وطوله ومساحة الذيل وكتلة الوقود على المقاومة الكلية للهيكل وحاجتها لدفع المروحة، خصوصاً في حالة التسلق المستمر ومراعاة مقاومة OEI.',
      params: [
        { key: 'fuselage_diameter_m', label: 'قطر جسم الطائرة', symbol: 'd_f', unit: 'm', min: 0.7, max: 2.4, step: 0.05 },
        { key: 'fuselage_length_m', label: 'طول جسم الطائرة', symbol: 'l_f', unit: 'm', min: 5.0, max: 14.0, step: 0.2 },
        { key: 'h_area_m2', label: 'مساحة الذيل الأفقي', symbol: 'S_H', unit: 'm²', min: 1.0, max: 6.0, step: 0.1 },
        { key: 'fuel_mass_kg', label: 'كتلة الوقود', symbol: 'm_f', unit: 'kg', min: 20, max: 450, step: 10 },
      ],
    },
    {
      type: 'chart',
      chart: 'dragPolar',
      title: 'قطبية المقاومة الكلية مقابل الرفع (Aircraft Drag Polar, C_L vs. C_D)',
      caption: 'ارتفاع قطر الهيكل أو احتكاك الجناح يزيح القطبية يميناً (زيادة C_D0)، ما يفرض زيادة عزم المروحة وكفاءة الشفرات للحفاظ على سرعة الطواف.',
    },
    {
      type: 'lab',
      title: 'مختبر 15.4: حساسية الارتفاع والانضغاطية وضوضاء الطيران (Altitude, Tip Mach & Noise Lab)',
      intro: 'ارفع الارتفاع التشغيلي وزد السرعة والقدرة، وراقب تغير كثافة الهواء وسرعة الصوت ورقم ماخ الطرفي M_tip، والضوضاء المتوقعة ومؤشر معامل الحمل الأقصى.',
      params: [
        { key: 'altitude_m', label: 'ارتفاع الطيران', symbol: 'h', unit: 'm', min: 0, max: 9000, step: 250 },
        { key: 'airspeed_ms', label: 'السرعة الجوية', symbol: 'V_∞', unit: 'm/s', min: 30, max: 135, step: 1 },
        { key: 'max_power_sl_w', label: 'قدرة الإقلاع عند سطح البحر', symbol: 'P_SL', unit: 'W', min: 60000, max: 500000, step: 5000 },
        { key: 'ult_load_factor', label: 'معامل الحمل الأقصى', symbol: 'n_ult', unit: 'g', min: 3.8, max: 8.5, step: 0.1 },
      ],
    },
    {
      type: 'chart',
      chart: 'atmosphere',
      title: 'تغيّر خصائص الغلاف الجوي القياسي ISA مع الارتفاع (ρ, T, a)',
      caption: 'مع تناقص درجة الحرارة والضغط بالارتفاع، تنخفض كثافة الهواء ρ (فيتراجع دفع المروحة) وتنخفض سرعة الصوت a (فيرتفع رقم ماخ الطرفي M_tip حتى عند ثبات RPM)!',
    },

    // =========================================================================
    // SECTION 15.6
    // =========================================================================
    {
      type: 'heading',
      text: '15.6 نظرية عنصر الشفرة المقترنة بكمية الحركة (Blade Element Momentum Theory, BEM)',
      sub: 'تحليل الشريحة القطرية dr (Eqs. 15-98 to 15-109)، ربط نيوتن-رافسون لسرعة الاستحثاث w (Eqs. 15-110 to 15-112)، تصحيح براندتل-غلاورت وفقدان الجذر والطرف (Eqs. 15-113 to 15-121)، والمثال 15-18',
    },
    {
      type: 'prose',
      html: '<p>أينما فشلت التقديرات الكلية أو احتاج المصمم إلى حساب توزيع الأحمال على طول الشفرة بدقة، تأتي <b>نظرية عنصر الشفرة (Blade Element Theory, BET)</b> التي طورها <b>Stefan Drzewiecki (1892)</b> وتُعد حجر الأساس لتصميم المراوح في الصناعة حتى اليوم. الفكرة الهندسية بسيطة وعظيمة: نقسم الشفرة ذات الطول (R_P − R_hub) إلى شرائح قطرية متناهية الصغر عرضها <b>dr</b> ووترها المحلي <b>c(r)</b>. تتعرض كل شريحة لسرعة فعالة <b>V_E = √((V_∞ + w)² + (Ωr)²)</b> (المعادلة 15-106) بزاوية هجوم <b>α = β(r) − φ − α_i</b> حيث <b>φ = tan⁻¹(V_∞ / Ωr)</b> و<b>α_i = sin⁻¹(w / V_R)</b>، فتُولّد رفعاً عنصرياً <b>dL = ½ρV_E² c(r) C_l dr</b> ومقاومةً عنصرية <b>dD = ½ρV_E² c(r) C_d dr</b> (المعادلتان 15-98 و15-99). وبإسقاط هاتين القوتين على محور الدفع ومحور المماس نحصل على: <b>dT = dL cos(φ + α_i) − dD sin(φ + α_i)</b> و<b>dQ = r [dL sin(φ + α_i) + dD cos(φ + α_i)]</b>، ثم بضربهما في عدد الشفرات <b>N_B</b> والتكامل من الجذر للطرف نحصل على الدفع الكلي T والعزم الكلي Q والقدرة <b>P = Ω Q</b> (المعادلات 15-107 إلى 15-109).</p><p>ولربط BET بنظرية الزخم لتحديد السرعة المستحثة المحلية المجهولة <b>w(r)</b> عند كل شريحة، نُساوي الدفع العنصري لـ N_B شفرة بدفع حلقة رانكين-فرود الدائرية <b>dT = 4πr ρ (V_∞ + w) w dr</b> لنحصل على المعادلة اللاخطية (<b>المعادلة 15-110</b>): <b>f(w) = [8πr / (N_B c(r))] w − √(1 + Ω²r² / (V_∞ + w)²) · [C_l Ωr − C_d(V_∞ + w)] = 0</b>، والتي تُحل عددياً في بضع تكرارات بطريقة <b>نيوتن-رافسون (Newton-Raphson)</b> أو البحث الثنائي (مثل دالتي <code>F_of_w</code> و<code>Vinduced</code> في كود Excel/VBA بالكتاب). وللارتقاء بالدقة عند السرعات العالية، نضيف تصحيحين أساسيين: (1) <b>معامل براندتل-غلاورت للانضغاطية (Prandtl-Glauert Compressibility Correction)</b>: <b>C_lα = C_lα0 / √(1 − M²)</b> (المعادلة 15-113)؛ (2) <b>معامل براندتل لفقدان الطرف والجذر (Prandtl Tip & Hub Loss Factor)</b>: <b>F_P = F_hub · F_tip</b> (المعادلات 15-116 إلى 15-121) حيث يُخفّض تسرب الهواء حول الطرف والمحور من الدفع المستنتج. في <b>المثال 15-18</b> لتحليل مروحة Clark Y بـ20 عنصراً (قطر 69 in، شفرتان، 2500 RPM، 116 KTAS)، تعطي BEM بدون تكاليف CFD الباهظة: <b>T = 261.6 lb_f</b>، <b>Q = 241.8 ft·lb_f</b>، <b>P = 115.1 BHP</b>، <b>C_T = 0.05797</b>، <b>C_P = 0.05853</b>، <b>J = 0.8173</b>، وكفاءة دقيقة <b>η_p = 80.94%</b>!</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-blade-element-station',
        title: 'محلل عنصر الشفرة BEM عند المحطة المرجعية 0.75R (Eqs. 15-98 to 15-121)',
        tex: 'V_E = \\sqrt{(V_\\infty + w)^2 + (\\Omega r)^2}, \\quad F_{\\text{tip}} = \\frac{2}{\\pi}\\cos^{-1}\\!\\left(e^{-\\frac{N_B}{2}\\frac{R_P - r}{r\\sin\\phi}}\\right), \\quad C_{l\\alpha} = \\frac{C_{l\\alpha 0}}{\\sqrt{1 - M_{0.75}^2}}',
        vars: [
          { sym: 'V_E, M_{0.75}', name: 'السرعة الفعالة وماخ المقطعي المحلي ومعامل تضخيم براندتل-غلاورت', unit: 'm/s' },
          { sym: 'φ, α_i', name: 'زاوية الحلزون الهندسية وزاوية الهجوم المستحثة عند r = 0.75R_P', unit: 'deg' },
          { sym: 'F_tip, F_hub, F_P', name: 'معاملات براندتل لفقدان الطرف والجذر للمروحة الثلاثية', unit: '—' },
          { sym: 'dT/dr, η_loc', name: 'شدة الدفع العنصري وكفاءة الشريحة المحلية عند 0.75R_P بمقطع Clark Y', unit: 'N/m' },
        ],
        note: 'تُساهم المنطقة الممتدة من 0.65R إلى 0.85R بأكبر حصة من دفع المروحة، بينما يتلاشى الدفع نحو الطرف بسبب معامل F_tip.',
        live: (ctx) => {
          const rho = ctx.output.atmosphere.rho;
          const a = ctx.output.atmosphere.a_ms;
          const V = ctx.flight.airspeed_ms;
          const T_tot = ctx.output.p_avail_w / Math.max(V, 1);
          const D = 0.52 * Math.pow(ctx.config.max_power_sl_w / 1000, 0.25);
          const R_P = D / 2;
          const R_hub = 0.15 * R_P;
          const r = 0.75 * R_P;
          const A_P = Math.PI * R_P * R_P;
          const NB = 3;
          const rpm = 2500;
          const Omega = (2 * Math.PI * rpm) / 60;
          const w = 0.5 * (-V + Math.sqrt(V * V + (2 * T_tot) / (rho * A_P)));
          const V_R = Math.sqrt(V * V + Math.pow(Omega * r, 2));
          const V_E = Math.sqrt(Math.pow(V + w, 2) + Math.pow(Omega * r, 2));
          const phi_rad = Math.atan(V / (Omega * r));
          const alpha_i_rad = Math.asin(Math.min(w / V_R, 0.99));
          const phi_eff = phi_rad + alpha_i_rad;
          const M_75 = Math.min(V_E / a, 0.94);
          const PG_factor = 1 / Math.sqrt(1 - M_75 * M_75);
          const P_tip = (NB / 2) * ((R_P - r) / (r * Math.sin(phi_eff)));
          const F_tip = (2 / Math.PI) * Math.acos(Math.min(Math.exp(-P_tip), 1));
          const P_hub = (NB / 2) * ((r - R_hub) / (r * Math.sin(phi_eff)));
          const F_hub = (2 / Math.PI) * Math.acos(Math.min(Math.exp(-P_hub), 1));
          const F_P = F_tip * F_hub;
          const c_75 = 0.08 * D;
          const Cl_75 = 0.52 * PG_factor;
          const Cd_75 = 0.016;
          const q_E = 0.5 * rho * V_E * V_E;
          const dL_dr = q_E * c_75 * Cl_75;
          const dD_dr = q_E * c_75 * Cd_75;
          const dT_dr = NB * F_P * (dL_dr * Math.cos(phi_eff) - dD_dr * Math.sin(phi_eff));
          const dQ_dr = NB * F_P * r * (dL_dr * Math.sin(phi_eff) + dD_dr * Math.cos(phi_eff));
          const eta_local = (V * dT_dr) / Math.max(Omega * dQ_dr, 1e-6);
          return {
            substitution: `r = 0.75R = ${fmt(r, 3)} m, c = ${fmt(c_75 * 100, 1)} cm, N_B = 3 @ 2500 RPM`,
            rows: [
              { label: 'السرعة الفعالة وماخ المقطعي عند 0.75R', sym: 'V_E / M_75', value: `${fmt(V_E, 1)} m/s · M = ${fmt(M_75, 3)} (PG = ×${fmt(PG_factor, 3)})`, accent: 'accent' },
              { label: 'زاوية الحلزون والمستحثة (φ & α_i · Eqs. 15-104, 105)', sym: 'φ / α_i', value: `${fmt((phi_rad * 180) / Math.PI, 2)}° / ${fmt((alpha_i_rad * 180) / Math.PI, 2)}°` },
              { label: 'معامل براندتل لفقدان الطرف والجذر (F_tip · F_hub · F_P)', sym: 'F_P', value: `${fmt(F_tip, 4)} × ${fmt(F_hub, 4)} = ${fmt(F_P, 4)}`, accent: 'warn' },
              { label: 'شدة الدفع والعزم لثلاث شفرات (dT/dr & dQ/dr)', sym: 'dT/dr', value: `${fmtInt(dT_dr)} N/m · dQ/dr = ${fmtInt(dQ_dr)} N`, accent: 'thrust' },
              { label: 'كفاءة الشريحة المحلية عند 0.75R', sym: 'η_local', value: `${fmt(eta_local, 3)} (${fmt(eta_local * 100, 1)}%)`, accent: 'lift' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // QUIZZES
    // =========================================================================
    {
      type: 'quiz',
      question: 'في طائرة ثنائية المحرك تقليدية تدور فيها المروحتان في اتجاه عقارب الساعة (كما يراهما الطيار)، أي المحركين هو "المحرك الحرج (Critical Engine)" ولماذا؟',
      options: [
        'المحرك الأيمن، لأن تيار الهواء الحلزوني يلتف دائماً نحو الجناح الأيمن ويُقلل رفعه',
        'المحرك الأيسر، لأن الانحراف غير المتماثل (P-Factor) يزيح مركز الدفع في كلا المحركين نحو اليمين فيكون ذراع العزم للمحرك الأيمن أكبر (d_R > d_L)',
        'لا يوجد محرك حرج إذا كان المحركان بنفس القدرة الحصانية تماماً',
        'المحركان متكافئان في الدفع عند الإقلاع ولا يظهر المحرك الحرج إلا عند التحليق المعكوس',
      ],
      answer: 1,
      explain: 'بسبب الانحراف غير المتماثل (Asymmetric Yaw) عند زوايا الهجوم الموجبة، ينتج النصف الأيمن (الشفرة الهابطة) من قرص كل مروحة دفعاً أكبر، فينزاح مركز الدفع لليمين (d_R > d_L). لذا فإن تعطل المحرك الأيسر يترك المحرك الأيمن بذراعه الأطول ليولّد أكبر عزم انحراف معاكس، مما يجعله المحرك الحرج!',
    },
    {
      type: 'quiz',
      question: 'ما هي حدود الخلوص الأرضي الدنيا الإلزامية لأطراف المروحة وفق لائحة FAA 14 CFR §23.925(a) عند انضغاط ممتص الصدمات تحت 1.5× وزن الإقلاع؟',
      options: [
        '5 بوصات للعجلة الأمامية (Tricycle) و5 بوصات للعجلة الخلفية (Taildragger)',
        '7 بوصات لعدة الهبوط الثلاثية (Tricycle) و9 بوصات لعدة الهبوط الخلفية (Taildragger)',
        '12 بوصة لكلا التكوينين بدون استثناء',
        '9 بوصات لمراوح الدفع فقط ولا يوجد حد لمراوح الجر',
      ],
      answer: 1,
      explain: 'تنص الفقرة §23.925(a) على وجوب ألا يقل خلوص المروحة عن 7 بوصات (17.8 cm) لعدة الهبوط الثلاثية ذات العجلة الأنفية و9 بوصات (22.9 cm) لعدة الهبوط الخلفية في وضع الطيران الأفقي عند 1.5 ضعف وزن الإقلاع الأقصى.',
    },
    {
      type: 'quiz',
      question: 'كيف تتصرف المروحة عندما تنخفض زاوية الخطوة عن زاوية الحلزون وزاوية الرفع الصفري (β < φ + α_ZL)، وما الإجراء الضروري في حالة تعطل المحرك بطائرة متعددة المحركات؟',
      options: [
        'تنتقل إلى نظام الزيادة الفائقة للكفاءة (Hyper-Efficiency) ويُفضّل إبقاء الخطوة مسطحة',
        'تدخل حالة الدوران بالريح (Windmilling) مولِّدةً مقاومة سالبة هائلة؛ ويلزم ترييش الشفرات (Feathering, β ≈ 85°–90°) لمحاذاة التيار وتقليل المقاومة',
        'يتوقف العمود عن الدوران تلقائياً عند β < φ ولا يتطلب أي إجراء',
        'تزداد كفاءة الدفع الساكن بنسبة 26% مثل المروحة المغلفة',
      ],
      answer: 1,
      explain: 'في وضع الدوران بالريح (Windmilling) تعمل الشفرات كتوربين يسحب الطاقة من الهواء لإدارة المحرك المتعطل مولّداً مقاومة طيران ضخمة وعزم انحراف خطيراً؛ لذا تُدوّر الشفرات بمقدار ~85°–90° (Feathering) لتصطف مع تيار الهواء ويتوقف دورانها وتنهار مقاومتها.',
    },
    {
      type: 'quiz',
      question: 'وفق نظرية كمية الحركة لرانكين-فرود (Eqs. 15-96 & 15-97)، ما مقدار الميزة الساكنة التي تحققها مروحة مغلفة (Ducted Fan) بنسبة تمدد ε_d = 1.0 مقارنةً بمروحة حرة لها نفس مساحة القرص (A_R = A_P)؟',
      options: [
        'تحتاج إلى 71% فقط من قدرة المروحة الحرة لنفس الدفع الساكن، أو تعطي +26% دفعاً ساكناً أكبر لنفس القدرة',
        'تضاعف الدفع الساكن بنسبة 100% عند ثبات القدرة في جميع السرعات',
        'تزيد السرعة المستحثة w بنسبة 50% فتتحسن الكفاءة في الطواف الأسرع من الصوت',
        'تلغي تماماً الحاجة إلى معامل فقدان الطرف لكنها تخفض الدفع الساكن بنسبة 29%',
      ],
      answer: 0,
      explain: 'من المعادلتين (15-96) و(15-97)، لأن الغلاف يمنع تقلص التيار الخلفي للقرص، تهبط القدرة المطلوبة إلى √(1/2) = 0.707 (71%) عند ثبات الدفع الساكن، ويرتفع الدفع الساكن بنسبة 2^(1/3) = 1.26 (+26%) عند ثبات القدرة.',
    },
    {
      type: 'quiz',
      question: 'في نظرية عنصر الشفرة المقترنة بكمية الحركة (BEM)، ما الدور الذي تؤديه معادلة نيوتن-رافسون f(w) = 0 (Eq. 15-110) ومعامل براندتل F_P (Eq. 15-121)؟',
      options: [
        'حساب كتلة المروحة الإجمالية وحجم خزان الزيت للمنظم الهيدروليكي',
        'إيجاد السرعة المستحثة المحلية w عند كل شريحة قطرية بموازنة دالة BET مع حلقة الزخم، وتصحيح فقدان الدفع عند الطرف والمحور',
        'تحويل وحدات الدفع من الباوند قوة إلى النيوتن فقط',
        'تقدير مستوى الضوضاء PNL_A مباشرة دون الحاجة لمعامل الرفع C_l والمقاومة C_d',
      ],
      answer: 1,
      explain: 'تجمع معادلة (15-110) دفع الشفرات من نظرية عنصر الشفرة مع دفع حلقة الزخم لإيجاد السرعة المستحثة المجهولة w(r) في كل محطة، بينما يصحح معامل براندتل F_P = F_hub · F_tip التلاشي الثلاثي الأبعاد للدوران عند الجذر وطرف الشفرة.',
    },

    {
      type: 'summary',
      points: [
        'المراوح تحول قدرة العمود (BHP / SHP) إلى دفع عبر أجنحة دوّارة، ويختار المصمم بين مروحة الجر (Tractor) ومروحة الدفع (Pusher)، وبين ثابتة الخطوة (Fixed-Pitch) وثابتة السرعة (Constant-Speed) المزودة بمنظم Governor والترييش ونظام Beta.',
        'تحكم هندسة الشفرة الخطوة الهندسية P_G = 2πr tan β، وزاوية الحلزون tan φ = V_∞/(Ωr)، وماخ الطرفي M_tip = √(V_∞² + (πnD_P)²)/a الذي يجب إبقاؤه دون 0.75–0.80 لتجنب انهيار الطرف والضوضاء المفرطة.',
        'تؤثر المروحة في استقرار الطائرة عبر المبادرة الجيروسكوبية (M_P = ω_P × h_SR)، والتيار الحلزوني، والانحراف غير المتماثل الذي يحدد المحرك الحرج (الأيسر في التوائم التقليدية)، ويُقدّر ضجيجها عبر نموذج SAE-AIR-1407 (PNL_A = PNL − 14 dBA).',
        'تتحدّد خصائص المروحة بالتحجيم السريع D_P = K_p P⁰·²⁵ والمعاملات اللابُعدية: نسبة التقدم J = V_∞/(nD_P)، ومعامل النشاط AF، ومعاملات C_T, C_P, C_Q، بحيث تتحقق العلاقة الذهبية η_p = J(C_T/C_P).',
        'تتدرج نمذجة الدفع في ثلاث درجات من الدقة: طريقة ديهل/NACA والسبلين التربيعي والرباعي، ثم نظرية كمية الحركة لرانكين-فرود للمراوح الحرة والمغلفة (+26% دفع ساكن في الغلاف)، وأخيراً نظرية عنصر الشفرة BEM مع تصحيحي براندتل-غلاورت وفقدان الطرف والجذر.',
      ],
    },
  ],
};
