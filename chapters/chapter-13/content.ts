import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';
import { CAST } from '../../src/content/cast.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-13',
  number: 13,
  part: 'الجزء الثالث · تصميم الجناح (Wing Design)',
  partLabel: 'الجزء الثالث · تصميم الجناح (Wing Design)',
  kicker: 'الفصل الثالث عشر · تشريح عدة الهبوط (The Anatomy of the Landing Gear)',
  title: 'تشريح عدة الهبوط (The Anatomy of the Landing Gear)',
  subtitle: 'تتجاوز عدة الهبوط مجرد عجلاتٍ تحمل الطائرة على الأرض؛ فهي منظومة امتصاص صدماتٍ ومناورةٍ وكبحٍ وأمانٍ هيكلي تحدد استقرار الإقلاع والهبوط ونصف قطر الدوران وسلامة المروحة والذيل.',
  readingMinutes: 38,
  objectives: [
    'فهم الوظيفة الأساسية والوظائف الثانوية الأربع لعدة الهبوط (Landing Gear Functions) وقائمة التحقق الأولية للتصميم واللوائح الفيدرالية (14 CFR §23.471–§23.562).',
    'المقارنة الهندسية والتشغيلية بين ترتيبات عدة الهبوط الرئيسية (Tricycle, Taildragger, Monowheel, Tandem) ومزايا وعيوب كل منها من حيث استقرار الانعراج والانقلاب الأرضي (Ground Loop).',
    'حساب الأبعاد الجوهرية للعدة: نصف قطر الدوران (Turning Radius) ورقعة تلامس الإطار (Tire Footprint) وهندسة العجلات الحرة (Castering Wheels) ومخمد الاهتزاز (Shimmy Damper) وطاقة الكبح الحركية (Brake Kinetic Energy).',
    'تحليل آليات امتصاص الصدمات (Shock Absorption) وكفاءة الامتصاص (K_S) ونمذجة التصادم الأرضي بنظام الكتلة–النابض–المخمد (Mass-Spring-Damper ODE) وحساب معدل الهبوط (Sink Rate) وفق §23.725.',
    'تنفيذ التخطيط الهندسي الكامل ذات الـ 14 خطوة للعدة الثلاثية (Tricycle Layout) وذات الـ 10 خطوات للعدة الخلفية (Taildragger Layout) وحساب أحمال التفاعل الديناميكية وسرعة الدوران (Rotation Speed).',
  ],
  preset: {
    fuselage_length_m: 8.28,
    fuselage_diameter_m: 1.15,
    span_m: 11.0,
    area_m2: 16.17,
    x_le_root_m: 2.15,
    x_cg_m: 2.65,
    h_arm_m: 4.45,
    payload_mass_kg: 270.0,
    fuel_mass_kg: 144.2,
    altitude_m: 0.0,
    airspeed_ms: 28.0,
    alpha_deg: 2.0,
  },
  scene: {
    overlays: { forceVectors: true, axes: true, liftRibbon: false, cgNp: true, vlmPanels: false },
    focus: 'gear',
    cameraPreset: 'side',
  },
  blocks: [
    {
      type: 'dialogue',
      scene: 'في المكتب الهندسي أمام مجسّم عدة الهبوط ومخطط مركز الثقل — بداية الفصل الثالث عشر',
      lines: [
        {
          who: CAST.junior.name,
          role: CAST.junior.role,
          tone: 'junior',
          text: 'بصراحة يا بشمهندس، بعد تصميم الجناح والذيل والبدن، أليست عدة الهبوط مجرد قوائم معدنية وعجلات نثبتها أسفل البدن؟',
        },
        {
          who: CAST.chief.name,
          role: CAST.chief.role,
          tone: 'chief',
          text: 'احذر يا بني! عدة الهبوط تمتص طاقة صدمة هبوط قاسٍ تصل إلى 3g أو 4g وتنقلها بأمان إلى الهيكل، وإذا وضعت العجلات الرئيسية في غير موضعها بضعة سنتيمترات فإما ستنكفئ الطائرة على ذيلها في الساحة أو لن تستطيع تدوير الأنف عند الإقلاع!',
        },
        {
          who: CAST.aero.name,
          role: CAST.aero.role,
          tone: 'aero',
          text: 'ولا تنسَ أثرها الديناميكي الهوائي: العدة الثابتة (Fixed Gear) قد تضيف وحدها 15% إلى 25% من كبح الاحتكاك الصافي (Parasitic Drag) للطائرة في الطواف، أما العدة القابلة للسحب (Retractable Gear) فتستوجب تزامناً دقيقاً مع أبوابها وتحمّل أحمال الهواء أثناء الانسحاب!',
        },
        {
          who: CAST.cafe.name,
          role: CAST.cafe.role,
          tone: 'cafe',
          text: 'وزد على ذلك أن 99.5% من الطائرات تختار بين العدة الثلاثية (Tricycle) والعدة الخلفية (Taildragger) — وأن معدل حوادث الدوران الأرضي (Ground Loop) في العدة الخلفية يبلغ ستة أضعاف العدة الثلاثية!',
        },
      ],
    },

    // =========================================================================
    // SECTION 13.1
    // =========================================================================
    {
      type: 'heading',
      text: '13.1 مقدمة وترتيبات عدة الهبوط (Introduction & Landing Gear Arrangements)',
      sub: 'الوظيفة الأساسية، الوظائف الثانوية الأربع، قائمة التحقق التصميمية، واللوائح الفيدرالية 14 CFR Part 23',
    },
    {
      type: 'prose',
      html: '<p>تُعدّ <b>عدة الهبوط (Landing Gear)</b> المنظومة الميكانيكية التي تصل الطائرة بالأرض عند الإقلاع والهبوط والسير الأرضي (Taxiing). وتتمثل <b>الوظيفة الأساسية (Primary Function)</b> لها في <b>امتصاص أحمال التصادم المتكررة أثناء الهبوط (Absorb Repeated Impact Loads)</b> ونقلها بأمان إلى هيكل الطائرة دون إحداث تشوهات دائمة في الإطارات الحلقية أو الأجنحة.</p><p>وإلى جانب تلك الوظيفة الرئيسية، تؤدي عدة الهبوط <b>أربع وظائف ثانوية حيوية (Four Secondary Functions)</b>:</p><ul><li><b>1. التوجيه والمناورة الأرضية (Ground Steering):</b> تمكين الطيار من توجيه الطائرة عبر الممرات الأرضية والانعطاف بسهولة.</li><li><b>2. الكبح والتوقف (Braking):</b> تبديد الطاقة الحركية للطائرة بأمان عند الهبوط أو إلغاء الإقلاع (Rejected Takeoff).</li><li><b>3. القطر والدفع (Towing &amp; Pushing):</b> تحمّل أحمال السحب والدفع الأرضي عبر نقطتي ربط محددتين على الساق الأمامية أو الرئيسية.</li><li><b>4. الطفو وتوزيع الوزن (Floatation / Weight Distribution):</b> توزيع وزن الطائرة على سطح المدرج (أسفلت، خرسانة، عشب، حصى، أو جليد) دون انغراس الإطارات.</li></ul><p>وتخضع اختبارات السقوط وأحمال الهبوط لطائرات الفئة العامة إلى لوائح <b>14 CFR §23.471–§23.511</b> للطائرات البرية، و<b>§23.521–§23.562</b> للطائرات المائية (Seaplanes)، بينما تغطي <b>§23.721–§23.735</b> متطلبات امتصاص الصدمات والطي والسحب والإطارات والعجلات والمكابح.</p>',
    },
    {
      type: 'table',
      caption: 'الجدول 13-1: مقارنة ترتيبات عدة الهبوط الرئيسية (Comparison of Landing Gear Arrangements — Section 13.1.2)',
      headers: [
        'ترتيب العدة (Gear Arrangement)',
        'نسبة الاستخدام والأمثلة (Usage & Examples)',
        'المزايا الرئيسية (Pros)',
        'العيوب والمخاطر (Cons)',
      ],
      rows: [
        [
          'العدة الثلاثية (Tricycle Gear)',
          'الأكثر شيوعاً (~85% من الطائرات الحديثة: Cessna 172, SR22, طائرات الركاب)',
          'استقرار ديناميكي ممتاز في الانعراج (Directional Stability)؛ رؤية أرضية ممتازة؛ كبح قوي دون انقلاب أمامي (Nose-over)؛ أرضية مقصورة أفقية ومريحة للركاب؛ سهولة دخول الطيارين المبتدئين.',
          'أثقل وزناً من الخلفية؛ أعلى كبحاً للعدة الثابتة بسبب الساق الأمامية؛ تعرض عجلة الأنف لأحمال صدمية متكررة إذا هبط الطيار بأنف منخفض؛ أصغر خلوص للمروحة في المدارج الوعرة.',
        ],
        [
          'العدة الخلفية (Taildragger / Conventional)',
          'مع العدة الثلاثية يمثلان 99.5% من الطائرات (Piper Cub, Maule, Super Decathlon, P-51)',
          'أخف وزناً وأقل كبحاً للعدة الثابتة؛ خلوص ممتاز للمروحة (Propeller Clearance) في المدارج الوعرة غير الممهدة؛ تتحمل هبوطاً في العشب والحصى والطين بكفاءة.',
          'غير مستقرة ديناميكياً في الانعراج (عرضة للالتفاف الأرضي Ground Loop بنسبة ~6 أضعاف الثلاثية)؛ ضعف الرؤية الأمامية أثناء السير الأرضي؛ سهولة الانقلاب للأمام عند الكبح الشديد.',
        ],
        [
          'أحادية العجلة مع دعائم طرفية (Monowheel / Single with Outriggers)',
          'الشراعيات الميكانيكية والهوائية (Scheibe SF-25, Fournier RF-4/5, Europa XS)',
          'أدنى وزن وكبح ممكن للعدة القابلة للسحب في الأجسام النحيفة؛ بساطة آلية طي عجلة رئيسية واحدة في منتصف البدن.',
          'لا تصلح للطائرات التقليدية ذات المحرك الأمامي والمروحة الكبيرة؛ حساسة للرياح الجانبية؛ تتطلب دعائم توازن (Outriggers) عند أطراف الجناح.',
        ],
        [
          'المترادفة مع دعائم طرفية (Tandem with Outriggers)',
          'طائرات الاستطلاع والقاذفات ذات الجناح النحيف العالي (Lockheed U-2, Boeing B-47, Harrier)',
          'تبقي المساحة الوسطى للجناح حرة من تجاويف العجلات؛ تناسب الأجسام الضيقة جداً وطائرات الإقلاع العمودي.',
          'تتطلب زوايا هبوط وميل دقيقة جداً؛ ضعف التحكم في التدوير (Rotation) عند الإقلاع؛ حاجة دائمة لعجلات توازن طرفية.',
        ],
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'قائمة التحقق الهندسية ذات النقاط الخمس قبل تثبيت العدة (Design Checklist — Section 13.1.3)',
      html: '<ul><li><b>1. التموضع (Positioning):</b> منع الالتفاف الأرضي (Ground Looping) والانقلاب الجانبي (Overturning) وضمان عدم احتكاك أطراف الجناح في الرياح الجانبية (Crosswind Canting) وتثبيت نقاط الربط (Hardpoints) عند عناصر هيكلية متينة.</li><li><b>2. الخلوص الأرضي (Ground Clearance):</b> التحقق من خلوص المروحة والبدن والقلابات حتى في أسوأ حالة: <b>إطار مفرغ تماماً (Flat Tire) + ممتص صدمات مفرغ من الضغط (Deflated Oleo Strut)</b>، مع إضافة مصدّ ذيل (Tail Bumper/Skid) عند الحاجة.</li><li><b>3. الإطارات وضغط النفخ (Tires &amp; Inflation):</b> يجب أن يتحمل إطار عجلة الأنف حمل التحميل الديناميكي البالغ <b>1.4×</b> من الحمل الساكن الأقصى للنوع الثالث (Type III) و<b>1.35×</b> للنوع السابع (Type VII)؛ ويجب تحجيم الإطار الرئيسي مع <b>هامش نمو +25% في الوزن الإجمالي (Gross Weight Growth Allowance)</b>.</li><li><b>4. المكابح والانتظار (Brakes &amp; Parking):</b> يجب أن تمسك مكابح الانتظار الطائرة على منحدر <b>1:10</b> (10%) أو عند أقصى قدرة إقلاع لمحرك واحد دون انزلاق (14 CFR §23.735).</li><li><b>5. الموردون القياسيون (Table 13-2 Vendors):</b> Goodrich، Goodyear، Michelin، Bridgestone، Dunlop، Specialty Tires، Desser، Grove، Parker، Messier-Bugatti-Dowty، Triumph، Azusa، Aircraft Spruce، Wicks.</li></ul>',
    },

    // =========================================================================
    // SECTION 13.2
    // =========================================================================
    {
      type: 'heading',
      text: '13.2 الإطارات والعجلات والمكابح وممتصات الصدمات (Tires, Wheels, Brakes & Shock Absorption)',
      sub: 'نصف قطر الدوران، رقعة التلامس، العجلات الحرة ومخمد الاهتزاز (Shimmy)، طاقة الكبح، وتصادم الهبوط',
    },
    {
      type: 'prose',
      html: '<p>يعتمد التوصيف الهندسي لعدة الهبوط على ستة أبعاد رئيسية: <b>قاعدة العجلات (Wheelbase)</b> وهي المسافة الطولية بين عجلة الأنف (أو الذيل) والعجلات الرئيسية؛ <b>عرض المسار (Wheel Track)</b> وهو المسافة العرضية بين العجلتين الرئيسيتين؛ <b>زاوية التوجيه (Caster Angle θ)</b>؛ <b>زاوية الميل الأمامي (Rake Angle φ)</b> التي تُضبط بنحو <b>5° للأمام</b> في عجلات الذيل؛ <b>الإزاحة (Offset)</b>؛ و<b>الأثر الميكانيكي (Trail, t)</b> الذي يبلغ قرابة <b>0.1 D</b> لعجلة الذيل لمنحها استقراراً ذاتياً، بالإضافة إلى <b>نصف قطر التدحرج (Rolling Radius, R_L)</b> المقاس تحت الحمل الساكن.</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-turning-radius',
        title: 'نصف قطر الدوران وزاوية الانعطاف المثلى (Turning Radius & "Turn on a Dime" — Eqs. 13-1 to 13-3)',
        tex: String.raw`h = \frac{\text{Wheelbase}}{\tan\theta} \quad,\quad R_{\text{turn}} = \sqrt{\text{Wheelbase}^2 + h^2} = \text{Wheelbase}\sqrt{1 + \frac{1}{\tan^2\theta}} \quad,\quad \tan\theta_{\text{dime}} = \frac{2\times \text{Wheelbase}}{\text{Wheel track}}`,
        vars: [
          { sym: 'h', name: 'المسافة من محور العجلات الرئيسية إلى مركز الدوران (Pivot Offset)', unit: 'm' },
          { sym: '\\text{Wheelbase}', name: 'قاعدة العجلات الطولية بين الأنف والرئيسية (Wheelbase)', unit: 'm' },
          { sym: '\\text{Wheel track}', name: 'عرض المسار العرضي بين العجلتين الرئيسيتين (Wheel Track)', unit: 'm' },
          { sym: '\\theta', name: 'زاوية انحراف عجلة الأنف الموجهة (Nosewheel Steering Angle)', unit: 'deg' },
          { sym: 'R_{\\text{turn}}', name: 'نصف قطر مسار العجلة الأمامية الخارجي (Nosewheel Turning Radius)', unit: 'm' },
          { sym: '\\theta_{\\text{dime}}', name: 'زاوية الدوران حول عجلة رئيسية ثابتة (Turn-on-a-Dime Angle)', unit: 'deg' },
        ],
        note: 'تُشتق قاعدة العجلات التقديرية من طول البدن (~0.34 L_fus) وعرض المسار من باع الجناح (~0.24 b) للمقارنة المعمارية الحية.',
        live: (ctx) => {
          const wheelbase = 0.34 * ctx.config.fuselage_length_m;
          const track = 0.24 * ctx.config.span_m;
          const th25 = (25 * Math.PI) / 180;
          const th35 = (35 * Math.PI) / 180;
          const h25 = wheelbase / Math.tan(th25);
          const r25 = Math.sqrt(wheelbase * wheelbase + h25 * h25);
          const h35 = wheelbase / Math.tan(th35);
          const r35 = Math.sqrt(wheelbase * wheelbase + h35 * h35);
          const thDimeDeg = (Math.atan((2 * wheelbase) / Math.max(track, 0.2)) * 180) / Math.PI;
          return {
            substitution: `Wheelbase ≈ ${fmt(wheelbase, 2)} m, Track ≈ ${fmt(track, 2)} m → θ_dime = ${fmt(thDimeDeg, 1)}°`,
            rows: [
              { label: 'قاعدة العجلات التقديرية (Wheelbase)', sym: 'WB', value: fmt(wheelbase, 2), unit: 'm', accent: 'accent' },
              { label: 'عرض المسار التقديري (Wheel Track)', sym: 'WT', value: fmt(track, 2), unit: 'm', accent: 'accent' },
              { label: 'نصف قطر الدوران عند θ = 25° (Turning Radius)', sym: 'R_25', value: fmt(r25, 2), unit: 'm', accent: 'lift' },
              { label: 'نصف قطر الدوران عند θ = 35° (Turning Radius)', sym: 'R_35', value: fmt(r35, 2), unit: 'm', accent: 'lift' },
              { label: 'زاوية الدوران المحوري "على عملة" (Turn-on-a-Dime)', sym: 'θ_dime', value: fmt(thDimeDeg, 1), unit: 'deg', accent: 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-tire-footprint-pressure',
        title: 'رقعة التلامس الإهليلجية وضغط الإطار وتحجيم الحمولة (Tire Footprint & Growth Sizing — Eqs. 13-4 & 13-5)',
        tex: String.raw`c = \sqrt{D_0^2 - 4 R_L^2} \quad,\quad a = 0.85\,c \quad,\quad S_e = \frac{\pi a b}{4} \quad,\quad p_{\text{loaded}} = \frac{4F}{\pi a b} \approx 1.04\,p_{\text{cold}}`,
        vars: [
          { sym: 'D_0', name: 'القطر الكلي غير المحمّل للإطار (Unloaded Tire Diameter)', unit: 'm' },
          { sym: 'R_L', name: 'نصف قطر التدحرج تحت الحمل الساكن (Loaded Rolling Radius)', unit: 'm' },
          { sym: 'a', name: 'الطول الفعال لرقعة التلامس 0.85c (Footprint Major Axis)', unit: 'm' },
          { sym: 'b', name: 'العرض الفعال لرقعة التلامس (~0.82 W_tire) (Footprint Width)', unit: 'm' },
          { sym: 'F', name: 'الحمل العمودي على العجلة الواحدة (Single-Wheel Load)', unit: 'N' },
          { sym: 'p_{\\text{loaded}}', name: 'ضغط التلامس والنفخ المحمل (+4% عن الضغط البارد)', unit: 'kPa / psi' },
        ],
        note: 'تشترط قواعد §13.1.3 تحجيم الإطار الرئيسي لـ +25% نمو وزن إجمالي (1.25×0.45 W لكل عجلة رئيسية) وعجلة الأنف لـ 1.4× حملها الساكن الأقصى.',
        live: (ctx) => {
          const W = ctx.output.weights.weight_n;
          const fMainDesign = 1.25 * 0.45 * W; // +25% growth allowance per main wheel (90% total on mains / 2)
          const fNoseDynamic = 1.4 * 0.15 * W; // 1.4x dynamic factor on 15% static nose load
          // Reference 6.00-6 Type III tire: D0 = 17.5 in (0.4445 m), RL = 6.9 in (0.1753 m), width = 6.3 in (0.160 m)
          const D0 = 0.4445;
          const RL = 0.1753;
          const c = Math.sqrt(D0 * D0 - 4 * RL * RL);
          const a = 0.85 * c;
          const b = 0.82 * 0.16;
          const Se = (Math.PI * a * b) / 4;
          const pPa = (0.45 * W) / Se;
          const pPsi = pPa / 6894.76;
          const pColdPsi = pPsi / 1.04;
          return {
            substitution: `W = ${fmtInt(W)} N → F_main(+25%) = ${fmtInt(fMainDesign)} N, S_e(6.00-6) = ${fmt(Se * 1e4, 1)} cm²`,
            rows: [
              { label: 'حمل تصميم الإطار الرئيسي (+25% نمو) (Main Tire Design Load)', sym: 'F_M,des', value: fmtInt(fMainDesign), unit: 'N', accent: 'weight' },
              { label: 'حمل عجلة الأنف الديناميكي (1.4× Type III) (Nose Dynamic Load)', sym: 'F_N,dyn', value: fmtInt(fNoseDynamic), unit: 'N', accent: 'warn' },
              { label: 'طول رقعة التلامس الفعال لإطار 6.00-6 (Footprint Length a)', sym: 'a', value: fmt(a * 100, 2), unit: 'cm', accent: 'accent' },
              { label: 'ضغط التلامس المحمّل (Loaded Contact Pressure)', sym: 'p_load', value: `${fmt(pPsi, 1)} psi (${fmt(pPa / 1000, 0)} kPa)`, accent: pPsi > 75 ? 'danger' : 'lift' },
              { label: 'الضغط البارد المقابل (Equivalent Cold Inflation)', sym: 'p_cold', value: `${fmt(pColdPsi, 1)} psi`, accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'table',
      caption: 'الجدول 13-3: أنماط العجلات الحرة واستقرارها واهتزاز الارتجاج (Castering Wheels & Shimmy — Section 13.2.1 & Table 13-3)',
      headers: [
        'النمط الهندسي (Caster Style)',
        'زاوية التوجيه (Caster Angle θ)',
        'الأثر الميكانيكي (Mechanical Trail t_M)',
        'الاستقرار والحاجة لمخمد الارتجاج (Stability & Shimmy Damper)',
      ],
      rows: [
        ['النمط A (Style A)', 'موجبة (+θ، محور مائل للخلف)', 'موجب (+t_M، تلامس خلف المحور)', 'مستقرة استاتيكياً وديناميكياً دون مخمد ارتجاج — التوجيه يصبح ثقيلاً أثناء السير.'],
        ['النمط B (Style B)', 'صفر (θ = 0°، محور رأسي)', 'موجب (+t_M)', 'مستقرة استاتيكياً؛ غير مستقرة ديناميكياً فوق سرعة حرجة — تحتاج مخمد ارتجاج (Shimmy Damper).'],
        ['النمط C (Style C)', 'صفر (θ = 0°، محور رأسي)', 'سالب (-t_M، تلامس أمام المحور)', 'غير مستقرة استاتيكياً وديناميكياً — تدور العجلة 180° بعنف ما لم تُثبت بمخمد قوي.'],
        ['النمط D (Style D)', 'سالبة (-θ، محور مائل للأمام)', 'موجب (+t_M)', 'مستقرة استاتيكياً؛ قابلة للاهتزاز الشديد (Shimmy) عند التآكل أو رخاوة المفاصل.'],
        ['النمط E (Style E)', 'سالبة (-θ، محور مائل للأمام)', 'سالب (-t_M)', 'أسوأ حالة: غير مستقرة استاتيكياً وديناميكياً ولا تُستخدم في التصميم الجيد.'],
      ],
    },
    {
      type: 'prose',
      html: '<p><b>عدة الهبوط القابلة للسحب (Retractable Landing Gear — Section 13.2.2):</b> تُصمم آلية السحب (هيدروليكية أو كهربائية هيدروليكية أو كهربائية بالكامل) لتعمل عند الوزن الإجمالي الأقصى وسرعة لا تقل عن <b>1.6 V_S1</b>، ويجب أن تتحمل أحمال الهواء عند السحب بسرعة لا تقل عن <b>0.67 V_C</b>. ويتراوح زمن السحب النموذجي حول <b>&lt; 10 s</b> وزمن الإنزال <b>&lt; 15 s</b>، مع منظومة إنزال طوارئ مستقلة لا تعتمد على الأقفال الهيدروليكية للأبواب. وخلال السحب الجزئي (Partial Extension)، قد ينشأ كبح إضافي كبير كما ثبت في طائرة Learjet. وعند أول رحلة تجريبية (Maiden Flight)، يوصى بقفل العدة في وضع الإنزال لتبسيط المخاطر.</p><p><b>تصنيف الإطارات والمكابح (Tires, Wheels &amp; Brakes — Tables 13-4 to 13-9):</b> تحدد جمعية TRA نسبة العرض إلى الارتفاع <b>AR = H / W</b> ونسبة الرفع <b>LR = D / d</b> (المستحسنة بين <b>2.0 و2.5</b>). وتنفذ الإطارات <b>انحرافاً ساكناً 32%–35%</b> وتصل إلى الانضغاط الكامل (Bottoms Out) عند <b>3× الحمل الساكن</b>. أما العجلات فتُصنع من سبائك الألمنيوم المطروق (Forged Aluminum، الأعلى مقاومة للتآكل) أو المغنيسيوم بأقطار قياسية <b>5 و6 و7 بوصات</b> لطائرات الطيران العام. وتتفوق <b>المكابح القرصية (Disc Brakes)</b> ذات الكماشات المكشوفة حرارياً على <b>المكابح الأسطوانية (Drum Brakes)</b> المختبئة التي تعاني من خبو الكبح (Brake Fade) عند التسخين؛ علماً بأن الحد الحراري الآمن لسطح الإطار هو <b>225°F (107°C)</b> وللمكابح <b>300°F (149°C)</b>.</p>',
    },
    {
      type: 'table',
      caption: 'الجدول 13-4 و13-5: تصنيفات إطارات الطائرات وضغوط النفخ الموصى بها (TRA Designations & Inflation Pressure)',
      headers: [
        'الفئة / نوع الإطار أو السطح (Category / Surface)',
        'نسبة الارتفاع إلى العرض (AR = H/W)',
        'مدى السرعة والضغط (Speed & Pressure)',
        'التطبيق التصميمي (Design Application)',
      ],
      rows: [
        ['النوع الثالث (Type III)', '0.85 – 1.00', '&lt; 140 KGS · ضغط منخفض إلى متوسط', 'المعيار السائد في الطيران العام (مثل 6.00-6 و5.00-5) لمرونته في المدارج العادية.'],
        ['النوع السابع (Type VII)', '0.77 – 0.90', '140 – 195 KGS · 100–250 psi', 'نفاثات الأعمال والطائرات عالية السرعة ذات تجاويف العجلات الضيقة.'],
        ['النوع الثامن والثلاثي الأجزاء (Type VIII & Radial)', '0.65 – 0.92', '183 – 204+ KGS · إجهادات قصوى', 'الطائرات التوربينية والنفاثة التجارية الثقيلة لتقليل الحيز والوزن.'],
        ['مدارج غير ممهدة / تندرا (Unimproved / Turf / Tundra)', 'عريضة منخفضة الضغط', '&lt; 40 psi', 'مدارج عشبية أو طينية أو جليدية أو شواطئ حصوية (Bush Planes).'],
        ['مدارج ممهدة خفيفة / إسفلت قياسي (Improved / Asphalt)', 'قياسية Type III', '40 – 75 psi (عامة) · 75 – 125 psi (صلبة)', 'غالبية طائرات الفئة العامة وممرات الإسفلت والخرسانة؛ فوق 125 psi نادر في GA.'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-brake-kinetic-energy',
        title: 'الطاقة الحركية لامتصاص المكابح وفق 14 CFR §23.735 (Brake Kinetic Energy — Eq. 13-6)',
        tex: String.raw`KE_{\text{brake,SI}} = \frac{1}{2 N} m V_{S0}^2 \quad,\quad KE_{\text{brake,US}} = \frac{0.0433\,W\,V_{S0,\text{KTAS}}^2}{N} \quad [\text{ft}\cdot\text{lbf}]`,
        vars: [
          { sym: 'KE_{\\text{brake}}', name: 'الطاقة الحركية التي يمتصها كل مكبح رئيسي (Brake Kinetic Energy per Wheel)', unit: 'kJ / ft·lbf' },
          { sym: 'm', name: 'الكتلة الكلية للطائرة عند الهبوط (Aircraft Mass)', unit: 'kg' },
          { sym: 'V_{S0}', name: 'سرعة الانهيار في تشكيل الهبوط (Landing Stall Speed)', unit: 'm/s / KTAS' },
          { sym: 'N', name: 'عدد العجلات الرئيسية المزودة بمكابح (Number of Braked Wheels, عادةً 2)', unit: '—' },
        ],
        note: 'تُحسب مباشرةً من الكتلة الكلية وسرعة الانهيار للهيئة النشطة (بافتراض N = 2 عجلتين رئيسيتين مكبوحتين) مع تحويل الطاقة إلى وحدات SI وUS.',
        live: (ctx) => {
          const m = ctx.output.weights.m_tot_kg;
          const W_lbf = ctx.output.weights.weight_n * 0.224809;
          const Vs_ms = ctx.output.v_stall_ms;
          const Vs_ktas = Vs_ms * 1.943844;
          const N = 2;
          const kePerWheelJ = (0.5 * m * Vs_ms * Vs_ms) / N;
          const kePerWheelKJ = kePerWheelJ / 1000;
          const keTotalKJ = kePerWheelKJ * N;
          const keUsFtLbf = (0.0433 * W_lbf * Vs_ktas * Vs_ktas) / N;
          // Average braking distance at 0.35g deceleration
          const stopDistM = (Vs_ms * Vs_ms) / (2 * 0.35 * 9.80665);
          return {
            substitution: `m = ${fmt(m, 1)} kg, V_S0 = ${fmt(Vs_ms, 2)} m/s (${fmt(Vs_ktas, 1)} KTAS), N = 2 → KE = ${fmt(kePerWheelKJ, 1)} kJ/wheel`,
            rows: [
              { label: 'طاقة المكبح لكل عجلة (SI) (KE per Braked Wheel)', sym: 'KE_SI', value: fmt(kePerWheelKJ, 1), unit: 'kJ', accent: 'drag' },
              { label: 'طاقة المكبح لكل عجلة (US) (KE per Wheel, Eq. 13-6)', sym: 'KE_US', value: fmtInt(keUsFtLbf), unit: 'ft·lbf', accent: 'drag' },
              { label: 'إجمالي الطاقة المبدَّدة بالكبح (Total Braking Energy)', sym: 'KE_tot', value: fmt(keTotalKJ, 1), unit: 'kJ', accent: 'warn' },
              { label: 'مسافة التوقف المرجعية عند تباطؤ 0.35g (Braking Roll)', sym: 'S_brk', value: fmt(stopDistM, 1), unit: 'm', accent: 'accent' },
            ],
          };
        },
      },
    },
    {
      type: 'table',
      caption: 'مقارنة كفاءة امتصاص الصدمات وأنواع قوائم الهبوط (Shock Absorption Efficiency K_S & Gear Legs — Section 13.2.4)',
      headers: [
        'نوع نظام امتصاص الصدمات / القائمة (Shock System / Leg Type)',
        'كفاءة الامتصاص (K_S)',
        'آلية العمل والسمات الهندسية (Mechanism & Features)',
        'حدود التصميم والمشاكل الشائعة (Limits & Issues)',
      ],
      rows: [
        ['ممتص مثالي نظري (Ideal Absorber)', '1.00', 'حمل ثابت طوال شوط الانضغاط د (Constant Reaction)', 'مرجع نظري لحساب الحد الأدنى النظري للشوط d.'],
        ['قائمة زيتية هوائية (Oleo-Pneumatic Strut)', '0.90', 'ضغط زيت هيدروليكي عبر فتحات معايرة (Orifices) + وسادة نيتروجين/هواء جاف', 'الأعلى كفاءة؛ يُستخدم كساق عمودية أو ذراع خلفي (Trailing Link) ناعم جداً.'],
        ['نابض مطاطي مضغوط (Rubber Compression Spring)', '0.60', 'أقراص مطاطية أو حبال مرنة (Bungee Cords)', 'بسيط وخفيف للخفيفة جداً (مثل Mooney & Piper Cub)؛ يتدهور بالتقادم والحرارة.'],
        ['نابض ورقي معدني أو مركب (Leaf Spring)', '0.50', 'صفائح فولاذية أو ألمنيوم أو مركّبة (أكبرها DHC-6 Twin Otter بوزن 12,500 lbf)', 'صفر صيانة تقريباً؛ أعلى ارتداد وأقل كفاءة في تبديد الطاقة من الزيت الهوائي.'],
        ['إطار هوائي فقط (Pneumatic Tire Alone)', '0.39 – 0.47', 'تشوّه جدران الإطار المطاطية مع الإغفال عن أي مخمد إضافي', 'كافٍ فقط لبعض الطائرات الخفيفة جداً؛ ارتداد عنيف إذا غاب التخميد.'],
      ],
    },
    {
      type: 'prose',
      html: '<p>من الأعطال الحرجة في قوائم الهبوط: <b>الاهتزاز المتسارع للعجلة (Shimmy)</b> في عجلة الأنف أو الذيل نتيجة ارتخاء الوصلات أو نقص التخميد؛ و<b>صفير القوائم (Whistling)</b> بفعل تجاويف هوائية كما حدث في PA-28 Arrow؛ وظاهرة <b>انحشار الساق عند سحبها (Nonlinear Aerodynamic Stall Binding)</b> عندما تعترض أحمال الهواء غير الخطية آلية الطي عند زاوية سحب <b>φ = 30°–60°</b> فتمنع غلقها أو إنزالها.</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-drop-test-impact',
        title: 'اختبار السقوط ومعدل الهبوط ونموذج الكتلة–النابض–المخمد (Drop Test & Impact ODE — Eqs. 13-7 to 13-16)',
        tex: String.raw`h_{\text{in}} = 3.6\sqrt{\frac{W}{S}} \in [9.2, 18.7]\,\text{in} \quad,\quad w = 4.4\left(\frac{W}{S}\right)^{1/4}\ \text{ft/s} \quad,\quad m\ddot{z} + c\dot{z} + kz = 0 \quad,\quad \omega = \frac{1}{2}\sqrt{4\frac{k}{m} - \left(\frac{c}{m}\right)^2}`,
        vars: [
          { sym: 'h_{\\text{in}}', name: 'ارتفاع السقوط المكافئ وفق 14 CFR §23.725 (Drop Height)', unit: 'in / m' },
          { sym: 'w', name: 'معدل الهبوط العمودي التصميمي (Design Sink Rate)', unit: 'ft/s / m/s' },
          { sym: 'd', name: 'شوط انضغاط ممتص الصدمات المطلوب لتباطؤ n = 3g (Required Stroke)', unit: 'm / in' },
          { sym: '\\omega', name: 'التردد الدائري المخمّد للاهتزاز الصدمي (Damped Natural Frequency)', unit: 'rad/s' },
          { sym: 'K_S', name: 'كفاءة الممتص: 0.90 للزيتي الهوائي مقابل 0.50 للنابض الورقي', unit: '—' },
        ],
        note: 'يعرض القيم الحية لمعدل الهبوط §23.725 وارتفاع السقوط وشوط الامتصاص المطلوب لتحمّل هبوط 3g وفق نوع الساق، مع تحقق المثال 13-1 (W=2500 lbf، ن=4g، د=17.41 in، ω=9.366 rad/s).',
        live: (ctx) => {
          const W_lbf = ctx.output.weights.weight_n * 0.224809;
          const S_ft2 = ctx.config.area_m2 * 10.76391;
          const wsPsf = W_lbf / Math.max(S_ft2, 1.0);
          const hIn = Math.min(18.7, Math.max(9.2, 3.6 * Math.sqrt(wsPsf)));
          const hM = hIn * 0.0254;
          const wFps = 4.4 * Math.pow(wsPsf, 0.25);
          const wMs = wFps * 0.3048;
          // Required stroke d = w^2 / (2 * g * n_avg * K_S) for n = 3g peak / ideal energy balance:
          // Energy: m*g*(h + d) = K_S * n_max * m * g * d  => d = h / (K_S*n_max - 1)
          const nMax = 3.0;
          const dOleoM = hM / Math.max(0.9 * nMax - 1, 0.3);
          const dLeafM = hM / Math.max(0.5 * nMax - 1, 0.2);
          // Example 13-1 check: W=2500 lbf -> m = 77.69 slug, k = 6894 lbf/ft, c ~ 0 -> omega = sqrt(k/m) = 9.42 (with c=25 -> 9.366)
          const kReq = (ctx.output.weights.weight_n * nMax) / Math.max(dLeafM, 0.05);
          const omegaLive = Math.sqrt(kReq / Math.max(ctx.output.weights.m_tot_kg, 100));
          return {
            substitution: `W/S = ${fmt(wsPsf, 1)} lb/ft² → h = ${fmt(hIn, 2)} in, w = ${fmt(wFps, 2)} ft/s (${fmt(wMs, 2)} m/s)`,
            rows: [
              { label: 'معدل الهبوط التصميمي §23.725 (Sink Rate)', sym: 'w', value: `${fmt(wMs, 2)} m/s (${fmt(wFps, 2)} ft/s)`, accent: 'weight' },
              { label: 'ارتفاع اختبار السقوط (Drop Height)', sym: 'h', value: `${fmt(hM * 100, 1)} cm (${fmt(hIn, 2)} in)`, accent: 'accent' },
              { label: 'الشوط المطلوب للعدة الزيتية الهوائية (Oleo Stroke, K_S=0.9)', sym: 'd_oleo', value: `${fmt(dOleoM * 100, 1)} cm (${fmt(dOleoM / 0.0254, 1)} in)`, accent: 'lift' },
              { label: 'الشوط المطلوب للنابض الورقي (Leaf-Spring Stroke, K_S=0.5)', sym: 'd_leaf', value: `${fmt(dLeafM * 100, 1)} cm (${fmt(dLeafM / 0.0254, 1)} in)`, accent: 'warn' },
              { label: 'التردد الطبيعي لحل المثال 13-1 المكافئ (Impact Frequency)', sym: 'ω', value: `${fmt(omegaLive, 2)} rad/s`, accent: 'accent' },
            ],
          };
        },
      },
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'ملخص المثال 13-1 والانضغاط بالكتلة–النابض–المخمد (Example 13-1 & Ground Loop Physics)',
      html: '<p>في <b>المثال 13-1 (Example 13-1)</b> لطائرة بوزن <b>2500 lb_f</b> تهبط بصدمة قاسية تعادل <b>4g</b> على ساقي نابض ورقي فولاذي (8×0.75 in، طول 44 in لكل ساق): يبلغ الانضغاط الحر <b>d = 17.41 in</b> وصلابة العدة <b>k = 6894 lb_f/ft</b> وتردد الاهتزاز <b>ω = 9.366 rad/s</b> مما يولّد تسارع ارتداد يتجاوز الحد إذا انعدم التخميد الهيكلي. وفي الفقرة <b>13.2.6 (Ground Handling Stability)</b>، ينتج الانعراج اللااستقراري في العدة الخلفية عن وجود <b>مركز الثقل (CG) خلف محور العجلات الرئيسية</b>؛ فكل انحراف جانبي يولد قوة طرد مركزي تزيد عزم الدوران الانعراجي نحو <b>الالتفاف الأرضي (Ground Loop)</b>، بينما في العدة الثلاثية يقع مركز الثقل أمام المحور الرئيسي فتعمل قوة الاحتكاك الجانبية على إعادة الأنف لمساره تلقائياً.</p>',
    },

    // =========================================================================
    // LAB 1: MASS, SINK RATE & BRAKE ENERGY
    // =========================================================================
    {
      type: 'lab',
      title: 'مختبر (1): الكتلة وتحميل الجناح وطاقة الكبح واختبار السقوط (§23.725 & §23.735)',
      intro: 'غيّر مساحة الجناح ومعامل الرفع الأقصى والحمولة والوقود لملاحظة تغير سرعة الانهيار وطاقة المكابح ومعدل الهبوط وشوط الصدمة المطلوب.',
      params: [
        { key: 'area_m2', label: 'مساحة الجناح (Wing Area)', symbol: 'S', unit: 'm²', min: 10, max: 30, step: 0.2, decimals: 2 },
        { key: 'cl_max_section', label: 'أقصى معامل رفع للمقطع (Max Section C_l)', symbol: 'C_lmax', unit: '—', min: 1.1, max: 2.3, step: 0.05, decimals: 2 },
        { key: 'payload_mass_kg', label: 'كتلة الحمولة والركاب (Payload Mass)', symbol: 'm_pay', unit: 'kg', min: 80, max: 600, step: 10, decimals: 0 },
        { key: 'fuel_mass_kg', label: 'كتلة الوقود (Fuel Mass)', symbol: 'm_fuel', unit: 'kg', min: 30, max: 350, step: 10, decimals: 0 },
      ],
      note: 'ارتفاع الوزن الإجمالي يضاعف طاقة الكبح KE الحرجة أسرع من ارتفاع المساحة، بينما رفع المساحة يخفض سرعة الانهيار V_S0 فينخفض الحمل على المكابح بالتربيع.',
    },
    {
      type: 'results',
      title: 'المخرجات الحيّة لأحمال الهبوط والإطارات والمكابح',
      metrics: [
        { label: 'الوزن الإجمالي الحالي (Total Weight)', symbol: 'W', unit: 'N', digits: 0, accent: 'weight', value: (ctx) => ctx.output.weights.weight_n },
        { label: 'سرعة الانهيار بالهبوط (Stall Speed)', symbol: 'V_S0', unit: 'm/s', digits: 2, accent: 'lift', value: (ctx) => ctx.output.v_stall_ms },
        { label: 'طاقة الكبح للعجلة الواحدة (Brake KE / Wheel)', symbol: 'KE', unit: 'kJ', digits: 1, accent: 'drag', value: (ctx) => (0.5 * ctx.output.weights.m_tot_kg * ctx.output.v_stall_ms * ctx.output.v_stall_ms) / 2000 },
        { label: 'معدل الهبوط §23.725 (Design Sink Rate)', symbol: 'w', unit: 'm/s', digits: 2, accent: 'warn', value: (ctx) => {
          const wsPsf = (ctx.output.weights.weight_n * 0.224809) / Math.max(ctx.config.area_m2 * 10.76391, 1);
          return 4.4 * Math.pow(wsPsf, 0.25) * 0.3048;
        } },
      ],
    },
    {
      type: 'chart',
      chart: 'forces',
      title: 'مخطط توازن القوى عند الاقتراب والدوران الأرضي (Force Balance)',
      caption: 'قارن تغيّر قوة الرفع والوزن والكبح والدفع مع تغيير الكتلة والمساحة وزاوية الهجوم.',
    },

    // =========================================================================
    // SECTION 13.3
    // =========================================================================
    {
      type: 'heading',
      text: '13.3 التخطيط الهندسي وحساب أحمال التفاعل وسرعة الدوران (Geometric Layout & Reaction Loads)',
      sub: 'الخطوات الـ 14 للعدة الثلاثية، الخطوات الـ 10 للعدة الخلفية، قاعدة الـ 10%–20% وزاوية الانقلاب < 63°، والمثالان 13-2 و13-3',
    },
    {
      type: 'steps',
      title: 'منهجية الخطوات الـ 14 لتخطيط العدة الثلاثية (Tricycle Gear 14-Step Layout — Section 13.3.1)',
      items: [
        '1–2. حدد حدود مركز الثقل الأمامية والخلفية (Fwd & Aft CG) وعين نقطة أقصى ارتفاع لـ CG الخلفي عند أقصى وزن.',
        '3. حدد خلوص المروحة القياسي من الأرض وفق 14 CFR §23.925(a): بحد أدنى 7 بوصات (7 in / 17.8 cm) للعدة الثلاثية (و9 بوصات للعدة الخلفية) في وضع الهبوط المستوي.',
        '4. ارسم خط تلامس الأرض المائل للذيل (Tail-Strike Line) المار بأسفل نقطة بالذيل بزاوية لا تقل عن زاوية انهيار الجناح (α_stall) أو 15° كحد أدنى لمنع احتكاك الذيل عند الدوران.',
        '5–7. من أقصى نقطة CG خلفية، اسحب خطاً رأسياً لأسفل وخطاً مائلاً للخلف بزاوية ~15° (تضمن عدم جلوس الطائرة على ذيلها Tip-Back)؛ ثم حدد موضع العجلات الرئيسية (MLG) عند تقاطع خط الذيل مع خط زاوية الهبوط (أو 1g Normal Line).',
        '8–10. تحقق من نسبة توزيع الوزن الساكن: يجب أن تحمل عجلة الأنف (NLG) ما بين 10% (عند أقصى CG خلفي لضمان التوجيه ومنع التأرجح Porpoising) و20% (عند أقصى CG أمامي لتسهيل التدوير بالإقلاع) من الوزن الإجمالي.',
        '11–14. من المنظور العلوي والأمامي، اضبط عرض المسار (Wheel Track) بحيث تبقى زاوية الانقلاب الجانبي (Overturn Angle θ_overturn) أقل من 63° للطائرات البرية (وأقل من 54° لطائرات حاملات الطائرات) وتحقق من خلوص أطراف الجناح في الرياح الجانبية (Roll Clearance).',
      ],
    },
    {
      type: 'steps',
      title: 'منهجية الخطوات الـ 10 للعدة الخلفية وقاعدة الأحادية (Taildragger 10-Step & Monowheel Layout — Sec. 13.3.2–13.3.3)',
      items: [
        '1–3. ارسم خطوط التوازن من مركزي الثقل: خطاً بزاوية 15°–16° أمامياً من أقصى CG أمامي لتحديد أقصى تقدم لمحور العجلات الرئيسية دون سهولة الانقلاب للأمام (Nose-Over)، وخطاً بزاوية 25° من أقصى CG خلفي لمنع السقوط على الذيل.',
        '4–6. اضبط خط الأرض الساكن للعدة الخلفية بميل طبيعي قدره 12°–15° عند تلامس العجلات الثلاث لضمان زاوية هجوم مناسبة على الأرض مع خلوص مروحة ≥ 9 بوصات (§23.925).',
        '7–10. تأكد من أن عجلة الذيل (Tailwheel) تحمل ما بين 5% (عند CG أمامي) و10% (عند CG خلفي) من الوزن الكلي، وأن زاوية الانقلاب الأمامية في المنظر الجانبي > 25° والجانبية < 63° عبر مسار عريض كافٍ.',
        'العدة الأحادية (Monowheel + Outriggers, Sec. 13.3.3): اضبط موضع الدعائم الطرفية حسب نصف قطر الدوران القصوري Stinton (r_x = √(I_xx / m)) أو نطاق Pazmany: 0.33(b/2) &lt; a &lt; b/2 (كما في Europa XS وScheibe SF-25 وRutan Solitaire).',
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-tricycle-reaction-loads',
        title: 'أحمال التفاعل الديناميكية والساكنة للعدة الثلاثية وسرعة الدوران (Tricycle Loads — Eqs. 13-17 to 13-19)',
        tex: String.raw`R_N = \frac{T z_T + (W + L_{HT} - L_W)(x_M + \mu z_{CG}) + L_W x_W - L_{HT} l_{HT} - M_W}{x_N + x_M} \quad,\quad R_M = W + L_{HT} - L_W - R_N \quad,\quad R_{N,\text{static}} = \frac{W x_M}{x_N + x_M}`,
        vars: [
          { sym: 'R_N', name: 'حمل التفاعل على عجلة الأنف (Nose Gear Reaction Load)', unit: 'N' },
          { sym: 'R_M', name: 'إجمالي حمل التفاعل على العجلتين الرئيسيتين (Main Gear Load)', unit: 'N' },
          { sym: 'x_N, x_M', name: 'الذراعان الأفقيان لعجلة الأنف والرئيسية عن CG', unit: 'm' },
          { sym: 'L_W, L_{HT}', name: 'رفع الجناح والرفع السفلي للذيل الأفقي (Wing & H-Tail Lift)', unit: 'N' },
          { sym: '\\mu', name: 'معامل احتكاك التدحرج الأرضي (~0.04 على الإسفلت الجاف)', unit: '—' },
        ],
        note: 'مقياس مرجعي لقاعدة ثلاثية مشتقة من موقع CG: تحكم نسبة R_N,static / W مدى مطابقة قاعدة 10%–20%، وحين ينخفض R_N إلى الصفر تصبح الطائرة جاهزة للتدوير (Rotation).',
        live: (ctx) => {
          const W = ctx.output.weights.weight_n;
          const V = Math.max(ctx.flight.airspeed_ms, 15);
          const T = ctx.output.p_avail_w / V;
          const xCg = ctx.config.x_cg_m;
          // Tricycle geometry relative to fuselage & wing aerodynamic center:
          const xNoseGear = 0.14 * ctx.config.fuselage_length_m;
          const xMainGear = ctx.config.x_le_root_m + 0.56 * ctx.output.wing.mac;
          const xN = Math.max(xCg - xNoseGear, 0.35);
          const xM = Math.max(xMainGear - xCg, 0.08);
          const zCG = 1.05; // nominal CG height above ground (m)
          const zT = 0.05;  // thrust line offset above CG (m)
          const mu = 0.04;
          const L_W = ctx.output.lift_n;
          const L_HT = 0.06 * L_W; // downward tail balancing force during rotation run
          const xW = xCg - ctx.output.wing.x_ac_w;
          const lHT = ctx.config.h_arm_m;
          const M_W = ctx.output.cm * ctx.output.q_pa * ctx.config.area_m2 * ctx.output.wing.mac;

          const RnStatic = (W * xM) / (xN + xM);
          const RmStatic = W - RnStatic;
          const rnPctStatic = (100 * RnStatic) / W;

          const RnDyn =
            (T * zT + (W + L_HT - L_W) * (xM + mu * zCG) + L_W * xW - L_HT * lHT - M_W) /
            (xN + xM);
          const RmDyn = W + L_HT - L_W - RnDyn;
          const status =
            RnDyn <= 0
              ? 'جاهزة للتدوير (R_N ≤ 0)'
              : rnPctStatic < 10
              ? 'خفيف جداً على الأنف (<10%)'
              : rnPctStatic > 20
              ? 'ثقيل على الأنف (>20%)'
              : 'ضمن النطاق المثالي (10%–20%)';
          return {
            substitution: `x_N = ${fmt(xN, 2)} m, x_M = ${fmt(xM, 2)} m, V = ${fmt(V, 1)} m/s (${fmt(V * 1.9438, 1)} KTAS)`,
            rows: [
              { label: 'حمل الأنف الساكن (Static Nose Load)', sym: 'R_N,st', value: `${fmtInt(RnStatic)} N (${fmt(rnPctStatic, 1)}%)`, accent: rnPctStatic >= 10 && rnPctStatic <= 20 ? 'lift' : 'warn' },
              { label: 'حمل الرئيسية الساكن (Static Main Load)', sym: 'R_M,st', value: fmtInt(RmStatic), unit: 'N', accent: 'weight' },
              { label: 'حمل الأنف الديناميكي بالسرعة الحالية (Dynamic Nose Load)', sym: 'R_N', value: fmtInt(Math.max(RnDyn, 0)), unit: 'N', accent: RnDyn <= 0 ? 'thrust' : 'accent' },
              { label: 'حمل الرئيسية الديناميكي (Dynamic Main Load)', sym: 'R_M', value: fmtInt(Math.max(RmDyn, 0)), unit: 'N', accent: 'weight' },
              { label: 'حالة العدة الثلاثية (Tricycle Trim Status)', sym: 'Status', value: status, accent: RnDyn <= 0 ? 'thrust' : rnPctStatic >= 10 && rnPctStatic <= 20 ? 'lift' : 'danger' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-taildragger-reaction-loads',
        title: 'أحمال التفاعل للعدة الخلفية ورفع الذيل (Taildragger Reaction Loads — Eqs. 13-20 to 13-22)',
        tex: String.raw`R_T = \frac{-T z_T + (W - L_{HT} - L_W)(x_M - \mu z_{CG}) - L_W x_W - L_{HT} l_{HT} + M_W}{x_M + x_T} \quad,\quad R_M = W - L_{HT} - L_W - R_T \quad,\quad R_{T,\text{static}} = \frac{W x_M}{x_M + x_T}`,
        vars: [
          { sym: 'R_T', name: 'حمل التفاعل على عجلة الذيل (Tailwheel Reaction Load)', unit: 'N' },
          { sym: 'x_M, x_T', name: 'المسافة الأفقية لمحور الرئيسية أمام CG وعجلة الذيل خلف CG', unit: 'm' },
          { sym: 'R_{T,\text{static}}', name: 'حمل الذيل الساكن (المستهدف بين 5% و10% من W)', unit: 'N' },
        ],
        note: 'في العدة الخلفية يقع محور العجلات الرئيسية أمام مركز الثقل بمسافة x_M؛ ويكون الرفع على الذيل هنا موجباً لأعلى عند دفع العصا للأمام لرفع الذيل.',
        live: (ctx) => {
          const W = ctx.output.weights.weight_n;
          const V = Math.max(ctx.flight.airspeed_ms, 15);
          const T = ctx.output.p_avail_w / V;
          const xCg = ctx.config.x_cg_m;
          const xMainTD = ctx.config.x_le_root_m + 0.04 * ctx.output.wing.mac; // MLG ahead of CG
          const xTailWheel = 0.92 * ctx.config.fuselage_length_m;
          const xM = Math.max(xCg - xMainTD, 0.25);
          const xT = Math.max(xTailWheel - xCg, 2.0);
          const zCG = 1.1;
          const zT = 0.05;
          const mu = 0.04;
          const L_W = ctx.output.lift_n;
          const L_HT = 0.05 * L_W; // upward tail lift at stick-forward tail-up run
          const xW = ctx.output.wing.x_ac_w - xCg;
          const lHT = ctx.config.h_arm_m;
          const M_W = ctx.output.cm * ctx.output.q_pa * ctx.config.area_m2 * ctx.output.wing.mac;

          const RtStatic = (W * xM) / (xM + xT);
          const RmStatic = W - RtStatic;
          const rtPct = (100 * RtStatic) / W;

          const RtDyn =
            (-T * zT + (W - L_HT - L_W) * (xM - mu * zCG) - L_W * xW - L_HT * lHT + M_W) /
            (xM + xT);
          const RmDyn = W - L_HT - L_W - RtDyn;
          return {
            substitution: `x_M(fwd) = ${fmt(xM, 2)} m, x_T(aft) = ${fmt(xT, 2)} m → R_T,static = ${fmt(rtPct, 1)}% W`,
            rows: [
              { label: 'حمل عجلة الذيل الساكن (Static Tailwheel Load)', sym: 'R_T,st', value: `${fmtInt(RtStatic)} N (${fmt(rtPct, 1)}%)`, accent: rtPct >= 5 && rtPct <= 10 ? 'lift' : 'warn' },
              { label: 'حمل الرئيسية الساكن بالعدة الخلفية (TD Main Static)', sym: 'R_M,td', value: fmtInt(RmStatic), unit: 'N', accent: 'weight' },
              { label: 'حمل عجلة الذيل الديناميكي (Dynamic Tailwheel Load)', sym: 'R_T', value: fmtInt(Math.max(RtDyn, 0)), unit: 'N', accent: RtDyn <= 0 ? 'thrust' : 'accent' },
              { label: 'حالة ارتفاع الذيل (Tail Liftoff Check)', sym: 'Liftoff', value: RtDyn <= 0 ? 'ارتفعت عجلة الذيل (Tail Up!)' : 'ما زال الذيل ملامساً للأرض', accent: RtDyn <= 0 ? 'thrust' : 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-overturn-rotation-check',
        title: 'زاوية الانقلاب الجانبي وتحقق المثالين 13-2 و13-3 (Overturn Angle & Rotation Verification)',
        tex: String.raw`\tan\theta_{\text{overturn}} = \frac{z_{\text{CG}}}{d_{\perp}} \quad,\quad d_{\perp} = \frac{(x_N + x_M)(WT/2)}{\sqrt{(x_N + x_M)^2 + (WT/2)^2}} \quad,\quad \theta_{\text{overturn}} < 63^\circ\ (\text{Land})`,
        vars: [
          { sym: '\\theta_{\\text{overturn}}', name: 'زاوية الانقلاب الجانبي المقاسة من خط CG إلى محور الأنف–الرئيسية', unit: 'deg' },
          { sym: 'd_{\\perp}', name: 'المسافة العمودية الأفقية من CG إلى خط التلامس الجانبي (Overturn Arm)', unit: 'm' },
          { sym: 'z_{\\text{CG}}', name: 'ارتفاع مركز الثقل فوق سطح الأرض (CG Height above Ground)', unit: 'm' },
        ],
        note: 'مقارنة بالمثالين 13-2 و13-3 في الكتاب (W = 1320 lbf): في العدة الثلاثية R_N,static = 357.5 lbf وبسرعة 40 KTAS يكون R_N = 214.3 lbf وتدور عند 55.5 KTAS؛ وفي العدة الخلفية R_T,static = 151.9 lbf (11.5% W) وترتفع عجلة الذيل عند 19 / 23 / 28 KTAS لزاوية رافع +10° / 0° / -10°.',
        live: (ctx) => {
          const wb = 0.34 * ctx.config.fuselage_length_m;
          const wt = 0.24 * ctx.config.span_m;
          const xCg = ctx.config.x_cg_m;
          const xNose = 0.14 * ctx.config.fuselage_length_m;
          const xMain = ctx.config.x_le_root_m + 0.56 * ctx.output.wing.mac;
          const xN = Math.max(xCg - xNose, 0.35);
          const xM = Math.max(xMain - xCg, 0.15);
          const base = xN + xM;
          const halfTrack = wt / 2;
          // Perpendicular distance from CG (at xN behind nose on centerline) to line connecting nose (0,0) and main (base, halfTrack):
          const dPerp = (xN * halfTrack) / Math.sqrt(base * base + halfTrack * halfTrack);
          const zCG = 1.05;
          const thetaDeg = (Math.atan(zCG / Math.max(dPerp, 0.1)) * 180) / Math.PI;
          const tipBackDeg = (Math.atan(xM / zCG) * 180) / Math.PI;
          return {
            substitution: `WT = ${fmt(wt, 2)} m, WB_eff = ${fmt(base, 2)} m, d_⊥ = ${fmt(dPerp, 3)} m → θ_overturn = ${fmt(thetaDeg, 1)}°`,
            rows: [
              { label: 'ذراع الاستقرار الجانبي (Perpendicular Overturn Arm)', sym: 'd_⊥', value: fmt(dPerp, 3), unit: 'm', accent: 'accent' },
              { label: 'زاوية الانقلاب الجانبي (Overturn Angle)', sym: 'θ_OT', value: `${fmt(thetaDeg, 1)}°`, accent: thetaDeg < 54 ? 'lift' : thetaDeg < 63 ? 'warn' : 'danger' },
              { label: 'تقييم المعيار (<63° بري / <54° حاملة)', sym: 'Rule', value: thetaDeg < 54 ? 'آمنة كلياً (بري + حاملة)' : thetaDeg < 63 ? 'آمنة للبر (<63°)' : 'تجاوزت 63° — وسّع المسار!', accent: thetaDeg < 63 ? 'lift' : 'danger' },
              { label: 'زاوية الجلوس للخلف عند CG (Tip-Back Angle)', sym: 'α_tip', value: `${fmt(tipBackDeg, 1)}°`, accent: tipBackDeg >= 13 ? 'lift' : 'warn' },
              { label: 'نسبة قاعدة العجلات التقديرية إلى البدن (WB/L_fus)', sym: 'WB/L', value: fmt(wb / ctx.config.fuselage_length_m, 2), accent: 'accent' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // LAB 2: CG ENVELOPE & TRICYCLE VS TAILDRAGGER BALANCE
    // =========================================================================
    {
      type: 'lab',
      title: 'مختبر (2): تأثير موقع مركز الثقل والذيل على توازن العدة الثلاثية والخلفية',
      intro: 'حرّك مركز الثقل (x_CG) وموقع الجناح والذراع الأفقية للذيل والسرعة لاختبار قاعدة الـ 10%–20% لعجلة الأنف ولحظة تدوير الطائرة (R_N → 0).',
      params: [
        { key: 'x_cg_m', label: 'موقع مركز الثقل (CG Position)', symbol: 'x_CG', unit: 'm', min: 1.5, max: 4.5, step: 0.05, decimals: 2 },
        { key: 'x_le_root_m', label: 'موضع حافة الجناح الأمامية (Wing Root LE)', symbol: 'x_LE', unit: 'm', min: 1.2, max: 3.5, step: 0.05, decimals: 2 },
        { key: 'h_arm_m', label: 'ذراع الذيل الأفقي (H-Tail Moment Arm)', symbol: 'l_HT', unit: 'm', min: 2.5, max: 7.0, step: 0.1, decimals: 2 },
        { key: 'airspeed_ms', label: 'سرعة السير الأرضي والإقلاع (Ground Run Speed)', symbol: 'V', unit: 'm/s', min: 15, max: 60, step: 1.0, decimals: 1 },
      ],
      note: 'راقب عند تحريك x_CG للأمام كيف ترتفع نسبة الوزن على عجلة الأنف فوق 20% فتصعُب عملية التدوير، وكيف تهبط تحت 10% إذا تأخر x_CG فتزداد خطورة الجلوس على الذيل.',
    },
    {
      type: 'results',
      title: 'أحمال التفاعل والهامش الاستاتيكي وزاوية الانقلاب الحيّة',
      metrics: [
        { label: 'الهامش الاستاتيكي (Static Margin)', symbol: 'SM', unit: '% MAC', digits: 1, accent: 'lift', value: (ctx) => ctx.output.static_margin * 100 },
        { label: 'حصة عجلة الأنف الساكنة (Static Nose Share)', symbol: 'R_N/W', unit: '%', digits: 1, accent: 'accent', value: (ctx) => {
          const xN = Math.max(ctx.config.x_cg_m - 0.14 * ctx.config.fuselage_length_m, 0.35);
          const xM = Math.max(ctx.config.x_le_root_m + 0.56 * ctx.output.wing.mac - ctx.config.x_cg_m, 0.08);
          return (100 * xM) / (xN + xM);
        } },
        { label: 'الرفع الكلي المتولد بالسرعة الحالية (Wing Lift)', symbol: 'L', unit: 'N', digits: 0, accent: 'lift', value: (ctx) => ctx.output.lift_n },
        { label: 'نسبة الرفع إلى الوزن (Lift-to-Weight)', symbol: 'L/W', unit: '—', digits: 2, accent: 'warn', value: (ctx) => ctx.derived.liftToWeight },
      ],
    },
    {
      type: 'chart',
      chart: 'stability',
      title: 'منحنى الاستقرار الطولي وموضع مركز الثقل بالنسبة لنقطة التعادل (Stability & CG)',
      caption: 'تأكّد من بقاء مركز الثقل أمام نقطة التعادل وبمواضع تحقق توزيع الأحمال الصحيح على العجلات.',
    },

    // =========================================================================
    // LAB 3 & 4: TAKEOFF RUN, DRAG & AIRFRAME PROPORTIONS
    // =========================================================================
    {
      type: 'lab',
      title: 'مختبر (3): سرعة الإقلاع وكفاءة الدفع وأثر الارتفاع وزاوية الهجوم',
      intro: 'اختبر سرعة الجري الأرضي وكفاءة المروحة وزاوية الهجوم وارتفاع المطار لترى أثرها في تقليص مسافة الإقلاع وتسريع التدوير.',
      params: [
        { key: 'prop_efficiency', label: 'كفاءة المروحة (Propeller Efficiency)', symbol: 'η_p', unit: '—', min: 0.5, max: 0.9, step: 0.02, decimals: 2 },
        { key: 'alpha_deg', label: 'زاوية الهجوم على الأرض / الدوران (Ground Alpha)', symbol: 'α', unit: 'deg', min: -2, max: 14, step: 0.5, decimals: 1 },
        { key: 'altitude_m', label: 'ارتفاع المطار (Airport Elevation)', symbol: 'h_alt', unit: 'm', min: 0, max: 3500, step: 100, decimals: 0 },
        { key: 'max_power_sl_w', label: 'القدرة القصوى عند سطح البحر (SL Max Power)', symbol: 'P_SL', unit: 'W', min: 60000, max: 300000, step: 5000, decimals: 0 },
      ],
      note: 'في المطارات المرتفعة (High &amp; Hot) تنخفض كثافة الهواء ρ فتزداد سرعة التدوير الأرضية وتطول مسافة التوقف وطاقة المكابح KE.',
    },
    {
      type: 'chart',
      chart: 'power',
      title: 'منحنى القدرة المتاحة مقابل القدرة المطلوبة (Power Available vs. Required)',
      caption: 'يوضح الفائض المتاح للتسارع على المدرج وللصعود بعد تدوير عجلة الأنف.',
    },
    {
      type: 'lab',
      title: 'مختبر (4): أبعاد البدن وباع الجناح وزاوية الانقلاب ونصف قطر الدوران',
      intro: 'عدّل طول البدن وباع الجناح ومعامل الحمل الأقصى لترى التغير المباشر في المسار والقاعدة ونصف قطر الدوران والكبح.',
      params: [
        { key: 'fuselage_length_m', label: 'طول جسم الطائرة (Fuselage Length)', symbol: 'L_fus', unit: 'm', min: 5.5, max: 14.0, step: 0.2, decimals: 2 },
        { key: 'fuselage_diameter_m', label: 'عرض البدن (Fuselage Diameter)', symbol: 'D_fus', unit: 'm', min: 0.8, max: 2.2, step: 0.05, decimals: 2 },
        { key: 'span_m', label: 'باع الجناح (Wing Span)', symbol: 'b', unit: 'm', min: 7.0, max: 18.0, step: 0.2, decimals: 2 },
        { key: 'ult_load_factor', label: 'معامل الحمل الأقصى (Ultimate Load Factor)', symbol: 'n_ult', unit: 'g', min: 3.8, max: 7.5, step: 0.1, decimals: 1 },
      ],
      note: 'زيادة باع الجناح تفرض توسيع مسار العجلات الرئيسية أو زيادة الارتفاع لتجنب ملامسة طرف الجناح عند الهبوط برياح جانبية (5°–8° مَيَلان).',
    },
    {
      type: 'chart',
      chart: 'dragPolar',
      title: 'قطبية الكبح وتأثير الكبح الطفيلي (Drag Polar & Parasitic Drag)',
      caption: 'يُظهر كيف يغيّر سحب العدة وتشكيل البدن كفاءة الرفع إلى الكبح (L/D).',
    },

    // =========================================================================
    // QUIZZES
    // =========================================================================
    {
      type: 'quiz',
      question: 'وفقاً لمعايير التخطيط الهندسي للعدة الثلاثية (Section 13.3.1)، ما هي النسبة المثالية التي يجب أن تحملها عجلة الأنف (NLG) من الوزن الإجمالي الساكن للطائرة؟',
      options: [
        'أقل من 5% لتخفيف الوزن على المقدمة دائماً',
        'بين 10% (عند أقصى CG خلفي) و20% (عند أقصى CG أمامي)',
        'بين 35% و45% لضمان أقصى كبح أمامي',
        '50% تماماً بالتساوي مع العجلتين الرئيسيتين',
      ],
      answer: 1,
      explain: 'النسبة المثلى لعجلة الأنف في العدة الثلاثية هي 10%–20% (Section 13.3.1): إذا قلت عن 10% يفقد الطيار فعالية التوجيه وتتعرض الطائرة للجلوس على الذيل، وإذا زادت عن 20% يصعب تدوير الأنف عند الإقلاع وترتفع أحمال عجلة الأنف.',
    },
    {
      type: 'quiz',
      question: 'ما هي زاوية الانقلاب الجانبي القصوى المسموح بها في المنظور الأمامي لعدة الهبوط البرية (Land-Based Overturn Angle) وفق المعايير الهندسية؟',
      options: [
        'أقل من 63° (وأقل من 54° لطائرات حاملات الطائرات)',
        'أكبر من 75° لرفع البدن عن الأرض',
        '15° فقط كحد أقصى',
        '90° بالضبط عندما تتساوى قاعدة العجلات مع المسار',
      ],
      answer: 0,
      explain: 'تُشترط زاوية انقلاب جانبي (Overturn Angle) أقل من 63° للطائرات البرية وأقل من 54° لطائرات حاملات الطائرات (Section 13.3.1) لمنع انقلاب الطائرة جانبياً عند المنعطفات السريعة والرياح الجانبية.',
    },
    {
      type: 'quiz',
      question: 'أي نوع من أنظمة امتصاص الصدمات (Shock Absorber) يمتلك أعلى كفاءة امتصاص طاقة (K_S ≈ 0.90) وأيها يمتلك كفاءة نحو 0.50 فقط؟',
      options: [
        'النابض الورقي (Leaf Spring) = 0.90، والممتص الزيتي الهوائي (Oleo-Pneumatic) = 0.50',
        'الإطار المطاطي وحده = 0.95، والزيتي الهوائي = 0.40',
        'الممتص الزيتي الهوائي (Oleo-Pneumatic Strut) = 0.90، والنابض الورقي المعدني (Leaf Spring) = 0.50',
        'النابض المطاطي = 1.00 دائماً',
      ],
      answer: 2,
      explain: 'يبلغ عامل الكفاءة K_S للممتص الزيتي الهوائي نحو 0.90 لتبديد الطاقة عبر فتحات الزيت وضغط الغاز، مقابل 0.50 فقط للنابض الورقي الفولاذي/المركب (Section 13.2.4).',
    },
    {
      type: 'quiz',
      question: 'ما هو الشرط الهندسي لتموضع العجلة الرئيسية بالنسبة لمركز الثقل في العدة الخلفية (Taildragger) ولماذا تزداد فيها احتمالية الالتفاف الأرضي (Ground Loop) 6 أضعاف؟',
      options: [
        'تقع العجلة الرئيسية خلف مركز الثقل فتتجه الطائرة للمسار المستقيم',
        'تقع العجلة الرئيسية أمام مركز الثقل، مما يجعل الطائرة غير مستقرة ديناميكياً في الانعراج (Yaw) عند الانحراف الأرضي',
        'تقع العجلتان الرئيسيتان عند طرفي الجناح دائماً',
        'تحمل عجلة الذيل 40% من الوزن فتدفع الأنف للانحراف',
      ],
      answer: 1,
      explain: 'في العدة الخلفية يكون CG خلف المحور الرئيسي وتحمل عجلة الذيل 5%–10% فقط من الوزن؛ لذا فإن أي انحراف جانبي يولد قوة طرد مركزي خلف العجلات تزيد عزم الانعراج وتسبب الالتفاف الأرضي (Ground Loop) بنسبة ~6 أضعاف العدة الثلاثية (Section 13.2.6).',
    },

    // =========================================================================
    // SUMMARY
    // =========================================================================
    {
      type: 'summary',
      points: [
        'تؤدي عدة الهبوط وظيفة رئيسية هي امتصاص صدمات الهبوط المتكررة، وأربع وظائف ثانوية هي التوجيه والكبح والقطر وتوزيع الوزن على السطح.',
        'تهيمن العدة الثلاثية (Tricycle) والعدة الخلفية (Taildragger) على 99.5% من الطائرات؛ والثلاثية متفوقة في استقرار الانعراج بينما الخلفية أخف وأصلح للمدارج الوعرة ولكنها أكثر عرضة للالتفاف الأرضي (Ground Loop) بمقدار 6 أضعاف.',
        'يُضبط نصف قطر الدوران بزاوية التوجيه θ وقاعدة العجلات، وتتحمل عجلة الأنف حملها الساكن مضروباً في 1.4× (Type III) وتُحجَّم الإطارات الرئيسية لـ +25% نمو وزن إجمالي، وتُحسب طاقة المكابح عبر KE = m V_S0² / (2N).',
        'تتصدر القوائم الزيتية الهوائية كفاءة امتصاص الصدمات (K_S = 0.90) مقابل 0.50 للنابض الورقي، ويُنمذج التصادم عبر معادلة الكتلة–النابض–المخمد بمعدل هبوط §23.725 (w = 4.4 (W/S)^(1/4)).',
        'تلتزم العدة الثلاثية بنسبة 10%–20% على الأنف وخلوص مروحة ≥ 7 in وزاوية انقلاب &lt; 63°، والعدة الخلفية بنسبة 5%–10% على الذيل وخلوص ≥ 9 in وميل ساكن 12°–15°؛ وتحدد معادلات الاتزان (13-17 إلى 13-22) أحمال التفاعل وسرعة الدوران (Rotation Speed).',
      ],
    },
  ],
};
