import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';
import { CAST } from '../../src/content/cast.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-12',
  number: 12,
  part: 'الجزء الثالث · تصميم الجناح (Wing Design)',
  partLabel: 'الجزء الثالث · تصميم الجناح (Wing Design)',
  kicker: 'الفصل الثاني عشر · تشريح جسم الطائرة (The Anatomy of the Fuselage)',
  title: 'تشريح جسم الطائرة (The Anatomy of the Fuselage)',
  subtitle: 'البدن هو الحاضن للطاقم والركاب والبضائع، وجسر الأحمال بين الجناح والذيل وعجلات الهبوط: كيف نختار شكله بين المخروطي وأنبوب الضغط والشرغوف، وكيف نُخططه ونحسب مساحته السطحية وحجمه.',
  readingMinutes: 36,
  objectives: [
    'استيعاب الوظائف الخمس عشرة لجسم الطائرة (Functions of the Fuselage) ومتطلبات الأحمال والمرافق ومخارج الطوارئ والربط الهيكلي مع الجناح والمحرك.',
    'المقارنة الفيزيائية والاقتصادية بين أشكال البدن الثلاثة الأساسية: البدن المخروطي الناقص (Frustum Fuselage)، بدن أنبوب الضغط (Pressure Tube)، وبدن الشرغوف (Tadpole Fuselage).',
    'تطبيق منهجية الخطوات الست لتحجيم البدن الخارجي (6-Step External Fuselage Sizing) مع ضبط نطاق مركز الثقل (CG Envelope) وسحابة التحميل (Loading Cloud) قبل رسم الخط الخارجي (OML).',
    'تطبيق خطوات التهذيب التسع، ومعايير قمرة القيادة ومجال الرؤية (FOV) والشفافيات (Acrylics vs. Polycarbonate) وأحمال المطبخ ودورات المياه (14 CFR Part 23).',
    'حساب المساحة المبتلّة (S_fuse) والحجم الداخلي (∀_fuse) بدقة باستخدام طريقة الظلّين (Eq. 12-1) والمجسمات الأولية (Eqs. 12-2–12-17) وبيانات المقاييس البشرية (HFDG Mannequin Tables 12-2 & 12-3).',
  ],
  preset: {
    fuselage_length_m: 8.28,
    fuselage_diameter_m: 1.15,
    x_le_root_m: 2.15,
    x_cg_m: 2.65,
    payload_mass_kg: 270.0,
    fuel_mass_kg: 144.2,
    altitude_m: 2438.4,
    airspeed_ms: 63.0,
    alpha_deg: 2.2,
  },
  scene: {
    overlays: { forceVectors: true, axes: true, liftRibbon: false, cgNp: true, vlmPanels: false },
    focus: 'fuselage',
    cameraPreset: 'side',
  },
  blocks: [
    {
      type: 'dialogue',
      scene: 'أمام مخطط مقطعي لمقصورة الركاب ومركز الثقل في المكتب — بداية الفصل الثاني عشر',
      lines: [
        {
          who: CAST.junior.name,
          role: CAST.junior.role,
          tone: 'junior',
          text: 'بصراحة يا بشمهندس، بعد أن صممنا الجناح والذيل، أليس البدن مجرد أنبوب نُغلف به المقاعد والمحرك وانتهينا؟',
        },
        {
          who: CAST.chief.name,
          role: CAST.chief.role,
          tone: 'chief',
          text: 'إياك أن ترسم القشرة الخارجية (OML) أولاً ثم تحشر المقاعد بداخلها! إن فعلت ذلك، فستكتشف فجأة أن رأس الطيار يخرج من السقف أو أن مركز الثقل (CG) خرج تماماً خارج حدود الطيران الآمن!',
        },
        {
          who: CAST.aero.name,
          role: CAST.aero.role,
          tone: 'aero',
          text: 'كما أن شكل البدن يحدد ثلث كبح الاحتكاك تقريباً: بدن الشرغوف (Tadpole Fuselage) يقلّص المساحة المبتلّة 30–40% ويحافظ على الطبقة الحدية الصفحية (Laminar Boundary Layer)، فيخفض الكبح بنحو الثلث مقارنة بالبدن المخروطي التقليدي!',
        },
        {
          who: CAST.cafe.name,
          role: CAST.cafe.role,
          tone: 'cafe',
          text: 'وعن المقصورة: لا تنسَ مقياس الذكر من المئين الـ 95 (186.7 cm) ولا تضغط ركاب اليوم بأوزان لائحة قديمة من السبعينات!',
        },
      ],
    },

    // =========================================================================
    // SECTION 12.1
    // =========================================================================
    {
      type: 'heading',
      text: '12.1 مقدمة ووظائف جسم الطائرة (Introduction & Functions of the Fuselage)',
      sub: 'العوامل الخمسة عشر الحاكمة لتصميم البدن من مسارات الأحمال إلى الحماية من الحريق وانفجار الدوّار',
    },
    {
      type: 'prose',
      html: '<p>يؤدي <b>جسم الطائرة (Fuselage)</b> وظيفة ثلاثية الأركان: توفير الحجم الداخلي للركاب والبضائع، وتأمين حماية منخفضة الكبح من التيار الهوائي الخارجي، وربط الجناح وأسطح الاتزان في بنية واحدة. ويحكم تصميمه <b>خمسة عشر عاملاً هندسياً وتنظيمياً (15 Design Factors)</b>:</p><ul><li><b>1. مسارات الأحمال (Load Paths):</b> نقل ومقاومة أحمال الجناح والذيل والمحركات وعجلات الهبوط بأمان.</li><li><b>2–3. المرافق والمساحة الشخصية (Amenities &amp; Space):</b> في الطائرات الكبيرة، خصّص <b>دورة مياه واحدة لكل 50 راكباً</b> و<b>مطبخاً واحداً لكل 100 راكب</b> مع ممر مريح.</li><li><b>4–5. أرجونومية القمرة والزجاج الأمامي (Ergonomics &amp; Windscreen):</b> وصول سهل لكل المفاتيح دون انحناء أو تمدّد، وشكل زجاج يتحمل الانضغاط وصدمات الطيور.</li><li><b>6. مخارج الطوارئ (14 CFR §121.291):</b> أي طائرة ركاب تتسع لأكثر من 44 مقعداً يجب أن تُثبت إخلاءها بالكامل في <b>أقل من 90 ثانية</b>.</li><li><b>7–9. الأنظمة والأمتعة وتعزيز الفتحات:</b> تمرير كابلات التحكم والأسلاك دون ثقب العناصر الحاملة، تثبيت الأمتعة لتحمّل أحمال الهبوط الاضطراري دون انزياح مركز الثقل، وتعزيز إطارات الأبواب والنوافذ لمنع تركّز الإجهادات (Stress Concentrations).</li><li><b>10. تجاويف عجلات الهبوط (Landing Gear Integration):</b> إطارات حلقية متينة (Stout Hoop Frames) وحيز كافٍ لعجلة المقدمة.</li><li><b>11–13. ربط الجناح وتغطيس الجذر (Wing Attachment &amp; Fairing):</b> الجناح العالي (Fokker F-27/F50, Shorts SD3-30) يعلّق البدن أسفل الساريتين؛ والمنخفض يثبّت البدن فوق صندوق سارية مقوى تحت أرضية المقصورة؛ أما الجناح الوسطي (مثل HFB-340 Hansajet) فاختفى في طائرات الركاب. ويجب إضافة غلاف انسيابي عند جذر الجناح (Wing Root Fairing) لمنع انفصال الجريان.</li><li><b>14–15. دمج المحركات والحماية من الحريق (Firewalls &amp; Failsafe):</b> جدار حماية إلزامي بين المحرك والمقصورة (<b>14 CFR §23.1191</b>)، وأنظمة إطفاء وبنية مقاومة لتمزق شفرات الدوّار (Rotor-Burst Failsafe, <b>§23.1195</b>) مع تكرار أنظمة التحكم الأولية.</li></ul>',
    },

    // =========================================================================
    // SECTION 12.2
    // =========================================================================
    {
      type: 'heading',
      text: '12.2 أساسيات أشكال جسم الطائرة (Fundamentals of Fuselage Shapes)',
      sub: 'المخروطي الناقص (Frustum)، أنبوب الضغط (Pressure Tube)، وبدن الشرغوف (Tadpole) ودراسة Althaus (NASA CR-2315)',
    },
    {
      type: 'table',
      caption: 'مقارنة الأشكال الهندسية الثلاثة الأساسية لجسم الطائرة (Three Elementary Fuselage Shapes — Section 12.2)',
      headers: [
        'الشكل الهندسي (Fuselage Shape)',
        'النسب الهندسية المميزة (Proportions)',
        'أمثلة وتصنيع (Examples & Manufacturing)',
        'الكبح والأداء والمفاضلة (Drag & Trade-Offs)',
      ],
      rows: [
        ['1. البدن المخروطي الناقص (Frustum Fuselage)', 'منشور شبه منحرف أو هياكل أنبوبية ملحومة ذات حوائط ثني بسيط (Simple Flex)', 'Piper PA-28, Cessna 152/172, Beechcraft، طائرات الشحن الخدمية', 'رخيص وسهل التصنيع بصفائح الألمنيوم المثنية؛ واسع وصلب وخفيف، لكنه أعلى كبحاً بنحو +48.5% مقارنة بالشرغوف.'],
        ['2. بدن أنبوب الضغط (Pressure Tube Fuselage)', 'مقطع دائري ثابت القطر d_fus؛ المقدمة 1.45–1.75 d_fus؛ الذيل 3.0–3.35 d_fus', 'طائرات الركاب ونفاثات الأعمال المضغوطة وغير المضغوطة', 'المقطع الدائري هو الأكفأ هيكلياً لتحمل أحمال الانضغاط الداخلي؛ ونسبة نحافة الذيل 3–3.35 تعطي أدنى كبح للأنبوب.'],
        ['3. بدن الشرغوف (Tadpole Fuselage)', 'مقدمة NLF صفحية + تقلص واضح خلف أقصى سماكة (Waisting) يخفض S_wet بنسبة 30–40%', 'الشراعيات (LS4, ASK-21)، Cirrus SR20/22، Diamond DA20/40/42', 'أدنى كبح على الإطلاق (C_D = 0.034 مقابل 0.0505 للمخروطي عند Re=7.1×10⁶)؛ مكلف بالألمنيوم لذا يُصنع بالمواد المركّبة.'],
      ],
    },
    {
      type: 'prose',
      html: '<p>أثبتت تجارب <b>ألتهاوس (Althaus, NASA CR-2315)</b> مقارنةً مباشرة عند نسبة نحافة موحدة (l<sub>fus</sub>/d<sub>fus</sub> = 10) وعدد رينولدز Re = 7.1×10⁶ بين ثلاثة أبدان شرغوفية وبدن مخروطي مساوٍ في الطول والقطر: حقق بدن الشرغوف معامل كبح أدنى <b>C<sub>D</sub> = 0.034</b> (منسوباً للمساحة الجبهية) مقابل <b>0.0505 للمخروطي</b> — أي أن كبح الشرغوف يساوي <b>67% فقط</b> من كبح المخروطي (أو أن المخروطي يزيد كبحاً بنسبة <b>+48.5%</b>)! ويعود ذلك إلى قاعدتين صاغهما Althaus:</p><ul><li><b>1. الحفاظ على تدرج ضغط مواتٍ في المقدمة:</b> في كل المحاور الطولية حتى زاوية ±10° مع سطح أملس خالٍ من التسرب لإطالة الجريان الصفحي (Laminar Flow).</li><li><b>2. التقلص الذكي بعد جبهة التحوّل (Waisting behind Transition):</b> يخفض المساحة المبتلّة وينقل منطقة ارتفاع الضغط الحتمية إلى الجزء الأرفع من الطبقة الحدية المضطربة لمنع الانفصال المبكر.</li></ul><p>كما يوضّح <b>الشكل 12-5</b> تقنية إضافية في أبدان الشرغوف وهي <b>إمالة مقدمة البدن قليلاً لأسفل (Nose-Down Tilt)</b> لتتماشى مع التيار الصاعد (Upwash) أمام الجناح فتقلّل زاوية الهجوم الفعلية للبدن وكبحه في الرحلة (بشرط التحقق عبر CFD أو النفق الهوائي).</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-fuselage-drag-tadpole',
        title: 'مقارنة كبح البدن: الشرغوف مقابل المخروطي (Althaus Fuselage Drag Comparison — NASA CR-2315)',
        tex: String.raw`A_{\text{front}} = \frac{\pi D^2}{4} \quad,\quad D_{\text{tadpole}} = q\,A_{\text{front}}\,C_{D,\text{tadpole}} \quad,\quad \frac{D_{\text{frustum}}}{D_{\text{tadpole}}} = \frac{0.0505}{0.0340} = 1.485`,
        vars: [
          { sym: 'A_{\\text{front}}', name: 'المساحة الجبهية القصوى للبدن (Maximum Frontal Cross-Section)', unit: 'm²' },
          { sym: 'D_{\\text{tadpole}}', name: 'قوة كبح البدن لشرغوف Althaus (C_D,front = 0.034)', unit: 'N' },
          { sym: 'D_{\\text{frustum}}', name: 'قوة كبح البدن المخروطي المرجعي (C_D,front = 0.0505)', unit: 'N' },
          { sym: '\\Delta P_{\\text{saved}}', name: 'القدرة المحرَّرة باختيار بدن الشرغوف (Drag Power Saved)', unit: 'W' },
        ],
        note: 'لاحظ أن هذه النسبة (+48.5% كبحاً إضافياً للمخروطي، أو وفر -32.7% للشرغوف) مقاسة عند زاوية هجوم 0° لنفس الطول والقطر تماماً. حرك قطر البدن والسرعة في المختبر 1 لمشاهدة الوفر بالنيوتن والواط!',
        live: (ctx) => {
          const D = ctx.config.fuselage_diameter_m;
          const aFront = (Math.PI * D * D) / 4;
          const q = ctx.derived.q;
          const V = ctx.flight.airspeed_ms;
          const dTad = q * aFront * 0.034;
          const dFrust = q * aFront * 0.0505;
          const savedN = dFrust - dTad;
          const savedPowerW = savedN * V;
          const pctOfTotalDrag = (savedN / Math.max(1, ctx.output.drag_n)) * 100;
          return {
            substitution: String.raw`A_{\text{front}}=${fmt(aFront, 3)}\ \text{m}^2,\ q=${fmtInt(q)}\ \text{Pa}\ \Rightarrow\ D_{\text{tad}}=${fmt(dTad, 1)}\ \text{N}\ vs\ D_{\text{frust}}=${fmt(dFrust, 1)}\ \text{N}`,
            rows: [
              { label: 'المساحة الجبهية للبدن (Frontal Area)', sym: 'A_{\\text{front}}', value: fmt(aFront, 3), unit: 'm²', accent: 'accent' },
              { label: 'كبح بدن الشرغوف (Tadpole C_D=0.034)', sym: 'D_{\\text{tad}}', value: fmt(dTad, 1), unit: 'N', accent: 'thrust' },
              { label: 'كبح البدن المخروطي (Frustum C_D=0.0505)', sym: 'D_{\\text{frust}}', value: fmt(dFrust, 1), unit: 'N', accent: 'drag' },
              { label: 'الوفر الصافي في الكبح (Drag Reduction −32.7%)', sym: '\\Delta D_{\\text{save}}', value: `${fmt(savedN, 1)} (${fmt(pctOfTotalDrag, 1)}% من الكبح الكلي)`, unit: 'N', accent: 'lift' },
              { label: 'قدرة الدفع المحرَّرة عند هذه السرعة (Power Saved)', sym: '\\Delta P', value: fmtInt(savedPowerW), unit: 'W', accent: 'thrust' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-pressure-tube-proportions',
        title: 'أبعاد بدن أنبوب الضغط ونسبة النحافة المثلى (Pressure Tube Proportions — Fig. 12-2)',
        tex: String.raw`1.45 \le \frac{l_{\text{fwd}}}{d_{\text{fus}}} \le 1.75 \quad,\quad 3.0 \le \frac{l_{\text{emp}}}{d_{\text{fus}}} \le 3.35 \quad,\quad l_{\text{cabin}} = l_{\text{fus}} - l_{\text{fwd}} - l_{\text{emp}}`,
        vars: [
          { sym: 'l_{\\text{fwd}}', name: 'طول قسم المقدمة الموصى به (Recommended Nose Length ~1.60 d_fus)', unit: 'm' },
          { sym: 'l_{\\text{emp}}', name: 'طول الذيل الخلفي لأدنى كبح (Recommended Empennage ~3.18 d_fus)', unit: 'm' },
          { sym: 'l_{\\text{cabin}}', name: 'طول الأسطوانة الوسطى المتاحة للمقصورة (Cylinder Cabin Length)', unit: 'm' },
          { sym: 'FR', name: 'نسبة النحافة الكلية للبدن (Overall Fineness Ratio l_fus/d_fus)', unit: '—' },
        ],
        note: 'إذا كان البدن أقصر من مجموع l_fwd + l_emp، فلا تتبقّى أسطوانة وسطى حقيقية ويتحوّل البدن إلى جسم بيضاوي/جُرابي قصير كما في P-38 Lightning!',
        live: (ctx) => {
          const L = ctx.config.fuselage_length_m;
          const D = ctx.config.fuselage_diameter_m;
          const fr = L / Math.max(0.1, D);
          const lFwd = 1.6 * D;
          const lEmp = 3.18 * D;
          const lCabin = L - lFwd - lEmp;
          const frStatus = fr >= 6 && fr <= 11 ? 'نطاق نحافة ممتاز (Optimal)' : fr < 6 ? 'بدن قصير سمين (Blunt)' : 'بدن نحيف جداً';
          return {
            substitution: String.raw`l_{\text{fwd}}=${fmt(lFwd, 2)}\ \text{m},\ l_{\text{emp}}=${fmt(lEmp, 2)}\ \text{m}\ \Rightarrow\ l_{\text{cabin}}=${fmt(lCabin, 2)}\ \text{m}\ (FR=${fmt(fr, 2)})`,
            rows: [
              { label: 'نسبة النحافة الكلية (Fineness Ratio l_fus/d_fus)', sym: 'FR', value: `${fmt(fr, 2)} (${frStatus})`, unit: '—', accent: fr >= 6 && fr <= 11 ? 'thrust' : 'warn' },
              { label: 'طول المقدمة القياسي (Nose: 1.60 d_fus)', sym: 'l_{\\text{fwd}}', value: fmt(lFwd, 2), unit: 'm', accent: 'lift' },
              { label: 'طول الذيل القياسي (Empennage: 3.18 d_fus)', sym: 'l_{\\text{emp}}', value: fmt(lEmp, 2), unit: 'm', accent: 'accent' },
              { label: 'طول المقصورة الأسطواني المتبقي (Cabin Cylinder)', sym: 'l_{\\text{cabin}}', value: fmt(Math.max(0, lCabin), 2), unit: 'm', accent: lCabin > 1.5 ? 'thrust' : 'danger' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // SECTION 12.3
    // =========================================================================
    {
      type: 'heading',
      text: '12.3 تحجيم البدن وتخطيط القمرة والمقصورة (Sizing the Fuselage & Cockpit Layout)',
      sub: 'منهجية الخطوات الست (6-Step Method)، خطوات التهذيب التسع، ومعايير 14 CFR Part 23 للرؤية والشفافيات والمرافق',
    },
    {
      type: 'prose',
      html: '<p>يرفض المؤلف الاعتماد على المعادلات الإحصائية العمياء لتقدير أبعاد البدن لأنها تغفل <b>تعارضات الحيز الفضائي (Space Claim Conflicts)</b> مثل اصطدام رأس الراكب بالهيكل أو تداخل المحرك مع المقصورة. بدلاً من ذلك، تبدأ المنهجية السليمة بـ <b>بديهية مركز الثقل</b>: يجب أن يبقى <b>X<sub>CG</sub></b> طوال الرحلة — من الوزن الإجمالي وحتى استهلاك الوقود — داخل مغلف مركز الثقل المسموح (<b>CG-Envelope</b>)، وأن يدخل <b>X<sub>CGe</sub></b> (مركز ثقل الوزن الفارغ) داخل المغلف بمجرد بلوغ الوزن الأدنى للطيران (<b>W<sub>min</sub> = W<sub>e</sub> + W<sub>cmin</sub></b>، حيث W<sub>cmin</sub> ≈ 100 رطل).</p>',
    },
    {
      type: 'steps',
      title: 'منهجية الخطوات الست للتحجيم الأولي للشكل الخارجي للبدن (6-Step External Fuselage Sizing)',
      items: [
        'الخطوة 1 — رسم الجناح والذيل الأفقي بمقياس رسم صحيح ومفصولين بذراع الذيل l_HT المرجعي من ربع وتر MGC (مع تثبيت موقع الجناح كمرجع).',
        'الخطوة 2 — تحديد مغلف مركز الثقل المرغوب على متوسط الوتر الهندسي (عادةً بين 15% و35% MGC للطائرات التقليدية).',
        'الخطوة 3 — حساب الوزن الفارغ W_e وموقع مركز ثقله X_CGe والوزن الإجمالي W وموقعه X_CG عبر جدول العزوم (∑x_i·W_i / ∑W_i).',
        'الخطوة 4 — توقيع رموز المكونات الثقيلة (المحرك، العجلات، خزانات الوقود، إلكترونيات الطيران) وموقع X_CGe على الرسم نفسه.',
        'الخطوة 5 — إجراء تجربة سحابة التحميل (Loading Cloud) بتحريك الركاب والأمتعة والمكونات الثقيلة حتى تقع حدود CG الأمامي والخلفي داخل النطاق الآمن دون تحريك الجناح أو تغيير V_HT وV_VT إلا للضرورة.',
        'الخطوة 6 — تحديد أبعاد الركاب والمعدات النهائية ثم رسم الخط الخارجي (Outside Mold Line, OML) للبدن حولها بانسيابية (شرغوف أو أنبوب أو مخروطي).',
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-cg-loading-envelope',
        title: 'معادلة الوزن الأدنى وموقع مركز الثقل ضمن مغلف MGC (Minimum Weight & CG Envelope Check — Sec. 12.3.1)',
        tex: String.raw`W_{\min} = W_e + W_{c\min} \quad,\quad \bar{x}_{CG} = \frac{x_{CG} - x_{LE,\text{MAC}}}{c_{\text{MAC}}} \in [0.15,\; 0.35]\;(\text{typ.}) \quad,\quad SM = \frac{x_{NP} - x_{CG}}{c_{\text{MAC}}}`,
        vars: [
          { sym: 'W_{\\min}', name: 'الحد الأدنى لوزن الطيران (Empty + Min Crew 45.4 kg / 100 lb)', unit: 'kg' },
          { sym: '\\bar{x}_{CG}', name: 'موقع مركز الثقل كنسبة من متوسط الوتر MAC (CG %MAC)', unit: 'MAC' },
          { sym: 'SM', name: 'الهامش الساكن الطولي الفعلي (Static Margin)', unit: 'MAC' },
        ],
        note: 'مغلف مركز الثقل التقليدي يمتد بين 15% و35% MAC. إذا تحرك مركز ثقل طائرتك خارج هذا النطاق أو انخفض الهامش الساكن SM عن +0.05، فارجع للخطوة 5 لتحريك المكونات الثقيلة (المحرك، البطارية، الخزانات) بدلاً من تحريك الجناح!',
        live: (ctx) => {
          const mEmpty = ctx.output.weights.m_empty_kg;
          const mMinFly = mEmpty + 45.4; // 100 lb min pilot
          const mTotal = ctx.output.weights.m_tot_kg;
          const mac = ctx.output.wing.mac;
          // Approximate x_LE_MAC for swept wing from x_le_root and quarter-chord sweep
          const cgFrac = (ctx.config.x_cg_m - ctx.config.x_le_root_m) / Math.max(1e-5, mac);
          const inEnvelope = cgFrac >= 0.15 && cgFrac <= 0.35;
          const sm = ctx.output.static_margin;
          return {
            substitution: String.raw`W_{\min} = ${fmt(mEmpty, 0)} + 45.4 = ${fmt(mMinFly, 0)}\ \text{kg}\quad,\quad \bar{x}_{CG} = ${fmt(cgFrac * 100, 1)}\%\ \text{MAC}`,
            rows: [
              { label: 'الوزن الفارغ / وزن الطيران الأدنى (W_e / W_min)', sym: 'm_{e}/m_{\\min}', value: `${fmtInt(mEmpty)} / ${fmtInt(mMinFly)}`, unit: 'kg', accent: 'weight' },
              { label: 'الوزن الإجمالي الحالي (Current Gross Mass)', sym: 'm_{\\text{tot}}', value: fmtInt(mTotal), unit: 'kg', accent: 'accent' },
              { label: 'موقع مركز الثقل على الوتر (%MAC: مطلوب 15–35%)', sym: '\\bar{x}_{CG}', value: `${fmt(cgFrac * 100, 1)}% (${inEnvelope ? 'داخل المغلف ✓' : 'خارج المغلف!'})`, unit: '', accent: inEnvelope ? 'thrust' : 'danger' },
              { label: 'الهامش الساكن الحالي (Static Margin)', sym: 'SM', value: fmt(sm, 4), unit: 'MAC', accent: sm >= 0.08 ? 'thrust' : 'danger' },
            ],
          };
        },
      },
    },
    {
      type: 'prose',
      html: '<p>بعد رسم الشكل الابتدائي، نُطبّق <b>التهذيب الخارجي والداخلي (External Refinement &amp; Accommodation)</b>:</p><ul><li><b>زاوية رفع الذيل الخلفية (Tail Upsweep Angle, Fig. 12-11 &amp; 12-12):</b> يجب أن تسمح بدوران الطائرة عند الإقلاع والهبوط إلى زاوية قريبة من انهيار C<sub>Lmax</sub> دون احتكاك الذيل بالأرض — مع ترك هامش لتمديد مستقبلي (Fuselage Plug Δl).</li><li><b>العمود الأمامي A-Pillar ومسارات القوة:</b> يُفضّل وضع إطار الزجاج الأمامي قرب السارية الرئيسية للجناح لنقل الأحمال، بشرط عدم حجب <b>مجال رؤية الطيار (Field-of-View, FOV — 14 CFR §23.773)</b>: 5° كحد أدنى (و12–15° مثالي) للأعلى، 135° يميناً ويساراً، و30°–45° للأسفل (الشكل 12-17).</li><li><b>الشفافيات (Transparencies):</b> <b>الأكريليك (Acrylics)</b> أخف ويُمرّر أكثر من 90% من الضوء لكنه ينشق بالصدوع؛ <b>الأكريليك المشدود (Stretched Acrylics)</b> يتحمل شدّاً ~10,000 psi ومقاوماً لاصطدام الطيور والضغط؛ أما <b>البولي كربونات (Polycarbonate)</b> فأقوى للضربات العالية لكنه يعاني شبكة شروخ سطحية (Crazing) ولا يُستخدم عادة في الطيران العام.</li><li><b>الأبعاد الدنيا والمرافق:</b> حيز الراكب القياسي <b>22×43×65 in (56×109×165 cm)</b>، ممر الوقوف <b>20×76 in (51×193 cm، §23.815)</b>، وعرض قمرة مقعدين متجاورين بحد أدنى <b>40 in (101 cm)</b> وارتفاع <b>44 in (112 cm)</b> (أي ≥ 20 in/50 cm لكل شخص). كما يتحمل تثبيت المطبخ (Galley) أحمال تصادم <b>14 CFR §23.561(b)(3)</b>: <b>3.0g لأعلى، 18.0g للأمام، و4.5g جانبياً</b>، وتعمل دورات المياه الحديثة بنظام التفريغ (Vacuum Flush).</li></ul>',
    },
    {
      type: 'heading',
      text: 'مختبر 1 و2: كبح البدن ومغلف مركز الثقل والكتلة (Fuselage Drag & CG Envelope Labs)',
      sub: 'اختبر أثر أبعاد البدن والحمولة والوقود على الكبح وعلى بقاء مركز الثقل داخل المغلف المسموح',
    },
    {
      type: 'lab',
      title: 'مختبر 1: أبعاد البدن ونسبة النحافة وكبح الشرغوف مقابل المخروطي (Fuselage Proportions Lab)',
      intro: 'زيادة قطر البدن تضاعف المساحة الجبهية (D²) والمساحة المبتلّة (D·L) فترفع الكبح الطفيلي C_D0 وتُقصر نسبة النحافة.',
      params: [
        { key: 'fuselage_length_m', label: 'طول البدن (Fuselage Length)', symbol: 'L_f', unit: 'm', min: 5.0, max: 16.0, step: 0.1, decimals: 1 },
        { key: 'fuselage_diameter_m', label: 'قطر البدن (Fuselage Diameter)', symbol: 'D_f', unit: 'm', min: 0.6, max: 2.6, step: 0.05, decimals: 2 },
        { key: 'airspeed_ms', label: 'سرعة الرحلة (Cruise Airspeed)', symbol: 'V', unit: 'm/s', min: 30, max: 120, step: 1, decimals: 0 },
        { key: 'altitude_m', label: 'الارتفاع (Altitude)', symbol: 'h', unit: 'm', min: 0, max: 9000, step: 150, decimals: 0 },
      ],
    },
    {
      type: 'results',
      title: 'القراءة الحية لكبح البدن والتوازن (Live Fuselage Aerodynamic & CG Readout)',
      metrics: [
        { label: 'الكبح الطفيلي الكلي (Zero-Lift Drag C_D0)', symbol: 'C_{D0}', digits: 4, accent: 'drag', value: (ctx) => ctx.output.cd0 },
        { label: 'نسبة الرفع إلى الكبح (L/D Ratio)', symbol: 'L/D', digits: 2, accent: 'thrust', value: (ctx) => ctx.output.ld_ratio },
        { label: 'الهامش الساكن (Static Margin)', symbol: 'SM', digits: 4, accent: 'accent', value: (ctx) => ctx.output.static_margin },
        { label: 'المدى التقديري (Breguet Range)', symbol: 'R', unit: 'km', digits: 0, accent: 'lift', value: (ctx) => ctx.output.range_km },
      ],
    },
    {
      type: 'chart',
      chart: 'dragPolar',
      title: 'أثر تضخيم البدن على القطب الأيروديناميكي (Drag Polar Shift with Fuselage Size)',
      caption: 'لاحظ انزياح المنحنى يميناً بزيادة C_D0 عند تكبير قطر البدن وطوله.',
    },
    {
      type: 'lab',
      title: 'مختبر 2: محاكاة الخطوة 5 — الحمولة والوقود وموقع مركز الثقل أمام الجناح (Step-5 CG Loading Lab)',
      intro: 'حرّك x_CG أو موقع حافة الجناح x_LE_root أو كتلة الركاب والوقود للتأكد من بقاء الطائرة ضمن مغلف [15%–35% MAC].',
      params: [
        { key: 'payload_mass_kg', label: 'كتلة الركاب والحمولة (Payload Mass)', symbol: 'm_p', unit: 'kg', min: 50, max: 600, step: 10, decimals: 0 },
        { key: 'fuel_mass_kg', label: 'كتلة الوقود (Fuel Mass)', symbol: 'm_f', unit: 'kg', min: 20, max: 350, step: 5, decimals: 0 },
        { key: 'x_cg_m', label: 'موقع مركز الثقل (CG Position)', symbol: 'x_{CG}', unit: 'm', min: 1.5, max: 4.5, step: 0.02, decimals: 2 },
        { key: 'x_le_root_m', label: 'موقع الحافة الأمامية للجناح (Wing LE Root)', symbol: 'x_{LE}', unit: 'm', min: 1.0, max: 4.0, step: 0.05, decimals: 2 },
      ],
    },
    {
      type: 'chart',
      chart: 'stability',
      title: 'منحنى الاستقرار الطولي وموقع النقطة المحايدة (Stability & Neutral Point Margin)',
      caption: 'يعكس انحدار الخط كفاية ذراع التوازن أمام مركز الثقل المعدّل.',
    },

    // =========================================================================
    // SECTION 12.4
    // =========================================================================
    {
      type: 'heading',
      text: '12.4 تقدير الخصائص الهندسية للبدن: المساحة السطحية والحجم (Estimating Surface Area & Volume)',
      sub: 'طريقة الظلّين (Eq. 12-1)، المجسمات الأولية الخمسة (Table 12-1)، والنماذج المجمّعة للأنبوبي والشرغوف والجُرابي (Eqs. 12-2–12-17)',
    },
    {
      type: 'prose',
      html: '<p>في المراحل المبكرة من التصميم قبل بناء نموذج CAD ثلاثي الأبعاد، نحتاج معادلات تحليلية سريعة لحساب <b>المساحة السطحية المبتلّة (Surface / Wetted Area, S<sub>fuse</sub>)</b> لتقدير الكبح، و<b>الحجم الداخلي (Volume, ∀<sub>fuse</sub>)</b> لتقدير الطفو أو السعة. نعرض هنا الطريقتين المعتمدتين: طريقة الظلّين لجسم الدوران (12.4.1)، وطريقة تقسيم البدن إلى مجسمات هندسية أولية (12.4.2–12.4.5): الأسطوانة الإهليلجية (Elliptic Cylinder)، الأسطوانة المنتظمة (Uniform Cylinder)، المكافئ الدوار (Paraboloid)، المخروط (Cone)، والمخروط الناقص (Frustum).</p>',
    },
    {
      type: 'table',
      caption: 'الجدول 12-1: عيّنة التحقق البرمجي للمجسمات الأولية الخمسة (Validation Sample: D=2, D₁=2, D₂=1, L=3)',
      headers: [
        'المجسم الأولي (Elementary Solid)',
        'المعلم المساعد / القواعد (Notes)',
        'المساحة السطحية المرجعية S (Validation)',
        'الحجم المرجعي ∀ (Validation)',
      ],
      rows: [
        ['1. أسطوانة إهليلجية (Elliptic Cylinder, Eqs. 12-2/3)', 'h = ((D₁−D₂)/(D₁+D₂))² = 0.1111 (دون القاعدتين)', '14.533', '4.712'],
        ['2. أسطوانة منتظمة (Uniform Cylinder, Eqs. 12-4/5)', 'D = D₁ = D₂ = 2 (دون القاعدتين)', '18.850', '9.425'],
        ['3. جسم مكافئ دوار (Paraboloid, Eqs. 12-6/7)', 'قطر القاعدة D = 2 (دون القاعدة)', '13.035', '4.712'],
        ['4. مخروط (Cone, Eqs. 12-8/9)', 'قطر القاعدة D = 2 (دون القاعدة)', '9.935', '3.142'],
        ['5. مخروط ناقص (Frustum, Eqs. 12-10/11)', 'D₁ = 2, D₂ = 1 (دون القاعدتين)', '14.902', '5.498'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-silhouette-wet-area',
        title: 'المعادلة 12-1: التقدير السريع بالمسقطين الجانبي والعلوي (Two-Silhouette Body of Revolution — Eq. 12-1)',
        tex: String.raw`S_{\text{FUS}} = \pi\left(\frac{A_{\text{side}} + A_{\text{top}}}{2}\right)`,
        vars: [
          { sym: 'A_{\\text{side}}', name: 'مساحة الظل الجانبي للبدن (Side Silhouette Area)', unit: 'm²' },
          { sym: 'A_{\\text{top}}', name: 'مساحة الظل العلوي للبدن (Top Silhouette Area)', unit: 'm²' },
          { sym: 'S_{\\text{FUS}}', name: 'المساحة المبتلّة التقديرية للبدن (Estimated Fuselage Wetted Area)', unit: 'm²' },
        ],
        note: 'مبنية على حقيقة هندسية أن المساحة الجانبية لأسطوانة إهليلجية تساوي π × متوسط العرضين × الطول. بضرب عامل امتلاء نموذج الظل (~0.74 من D·L) في هذا القانون تحصل على تقدير سريع بدقة عالية في ثوانٍ!',
        live: (ctx) => {
          const L = ctx.config.fuselage_length_m;
          const D = ctx.config.fuselage_diameter_m;
          // Representative streamlined side & top silhouette fill factors (elliptic paraboloid+cyl+taper ≈ 0.74)
          const aSide = 0.76 * D * L;
          const aTop = 0.72 * D * L;
          const sFusSil = Math.PI * ((aSide + aTop) / 2);
          const sMaxBox = Math.PI * D * L;
          return {
            substitution: String.raw`A_{\text{side}}\approx ${fmt(aSide, 2)}\ \text{m}^2,\ A_{\text{top}}\approx ${fmt(aTop, 2)}\ \text{m}^2 \implies S_{\text{FUS}} = \pi\left(\frac{${fmt(aSide + aTop, 2)}}{2}\right) = ${fmt(sFusSil, 2)}\ \text{m}^2`,
            rows: [
              { label: 'مساحة الظل الجانبي والعلوي التقديرية (A_side / A_top)', sym: 'A_{\\text{s,t}}', value: `${fmt(aSide, 2)} / ${fmt(aTop, 2)}`, unit: 'm²', accent: 'accent' },
              { label: 'المساحة المبتلّة بطريقة الظلّين (Eq. 12-1)', sym: 'S_{\\text{FUS}}', value: fmt(sFusSil, 2), unit: 'm²', accent: 'thrust' },
              { label: 'مقارنة بأسطوانة كاملة π·D·L (Upper Bound)', sym: '\\pi D L', value: fmt(sMaxBox, 2), unit: 'm²', accent: 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-tubular-fuselage-sv',
        title: 'المعادلات 12-12 إلى 12-14: مساحة وحجم البدن الأنبوبي للنقل والجُرابي (Tubular & Pod-Style Fuselage)',
        tex: String.raw`S_{\text{fuse}} = \pi D\left[\frac{(D^2+16L_1^2)^{3/2}-D^3}{96L_1^2} + L_2 + \frac{\sqrt{D^2+4L_3^2}}{4}\right] \quad,\quad \forall_{\text{fuse}} = \frac{\pi D^2}{4}\left(\frac{L_1}{2} + L_2 + \frac{L_3}{3}\right)`,
        vars: [
          { sym: 'L_1, L_2, L_3', name: 'طول المقدمة المكافئة (22%L)، المقصورة الأسطوانية (40%L)، والذيل المخروطي (38%L)', unit: 'm' },
          { sym: 'S_{\\text{fuse}}', name: 'المساحة السطحية المبتلّة الكلية (Tubular Wetted Area)', unit: 'm²' },
          { sym: '\\forall_{\\text{fuse}}', name: 'الحجم الهندسي الداخلي للبدن (Internal Fuselage Volume)', unit: 'm³' },
        ],
        note: 'البدن الأنبوبي يدمج: مكافئاً دواراً (1) + أسطوانة منتظمة (2) + مخروطاً (3). وتنطبق المعادلات نفسها تماماً على البدن الجُرابي (Pod-Style مثل P-38) بتقصير الجزء الأسطواني L_2 فقط (القسم 12.4.5).',
        live: (ctx) => {
          const L = ctx.config.fuselage_length_m;
          const D = ctx.config.fuselage_diameter_m;
          const L1 = 0.22 * L;
          const L2 = 0.4 * L;
          const L3 = 0.38 * L;
          const sPara = ((Math.PI * D) / (96 * L1 * L1)) * (Math.pow(D * D + 16 * L1 * L1, 1.5) - D * D * D);
          const sCyl = Math.PI * D * L2;
          const sCone = (Math.PI / 4) * D * Math.sqrt(D * D + 4 * L3 * L3);
          const sTot = sPara + sCyl + sCone;
          const volTot = ((Math.PI * D * D) / 4) * (L1 / 2 + L2 + L3 / 3);
          return {
            substitution: String.raw`L_1=${fmt(L1, 2)},\ L_2=${fmt(L2, 2)},\ L_3=${fmt(L3, 2)}\ \text{m} \implies S_{\text{fuse}}=${fmt(sTot, 2)}\ \text{m}^2,\ \forall_{\text{fuse}}=${fmt(volTot, 2)}\ \text{m}^3`,
            rows: [
              { label: 'مساحة المقدمة المكافئة L₁ (Paraboloid)', sym: 'S_{P}', value: fmt(sPara, 2), unit: 'm²', accent: 'lift' },
              { label: 'مساحة المقصورة الأسطوانية L₂ (Cylinder)', sym: 'S_{UC}', value: fmt(sCyl, 2), unit: 'm²', accent: 'accent' },
              { label: 'مساحة الذيل المخروطي L₃ (Cone)', sym: 'S_{C}', value: fmt(sCone, 2), unit: 'm²', accent: 'warn' },
              { label: 'إجمالي المساحة المبتلّة الأنبوبية (Eq. 12-13)', sym: 'S_{\\text{fuse}}', value: fmt(sTot, 2), unit: 'm²', accent: 'thrust' },
              { label: 'إجمالي الحجم الداخلي للبدن (Eq. 12-14)', sym: '\\forall_{\\text{fuse}}', value: fmt(volTot, 2), unit: 'm³', accent: 'weight' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-tadpole-fuselage-sv',
        title: 'المعادلات 12-15 إلى 12-17: مساحة وحجم بدن الشرغوف (Tadpole Fuselage Eqs. 12-16 & 12-17)',
        tex: String.raw`S_{\text{tad}} = S_{P}(D,L_1) + \pi D L_2 + \frac{\pi(D+d_1)}{4}\sqrt{(D-d_1)^2+L_3^2} + \frac{\pi(d_1+d_2)}{4}\sqrt{(d_1-d_2)^2+L_4^2}`,
        vars: [
          { sym: 'd_1', name: 'قطر عنق التقلص بعد المقصورة (Waisting Neck Diameter ≈ 0.35 D)', unit: 'm' },
          { sym: 'd_2', name: 'قطر نهاية ذيل البوم (Tailboom Tip Diameter ≈ 0.14 D)', unit: 'm' },
          { sym: 'L_3, L_4', name: 'طول مخروط التقلص السريع (L₃=15%L) وطول ذيل البوم النحيف (L₄=40%L)', unit: 'm' },
        ],
        note: 'يقارن هنا مباشرةً نفس الطول والقطر كبدن أنبوبي مقابل بدن شرغوف (d₁=0.35D, d₂=0.14D) لإثبات كيف يقتطع التقلص الخلفي ما بين 25% و35% من المساحة المبتلّة والحجم غير المستغل خلف المقاعد!',
        live: (ctx) => {
          const L = ctx.config.fuselage_length_m;
          const D = ctx.config.fuselage_diameter_m;
          const d1 = 0.35 * D;
          const d2 = 0.14 * D;
          const L1 = 0.22 * L;
          const L2 = 0.23 * L;
          const L3 = 0.15 * L;
          const L4 = 0.4 * L;
          const sPara = ((Math.PI * D) / (96 * L1 * L1)) * (Math.pow(D * D + 16 * L1 * L1, 1.5) - D * D * D);
          const sCyl = Math.PI * D * L2;
          const sFrust1 = (Math.PI / 2) * ((D + d1) / 2) * Math.sqrt((D - d1) ** 2 + L3 * L3);
          const sFrust2 = (Math.PI / 2) * ((d1 + d2) / 2) * Math.sqrt((d1 - d2) ** 2 + L4 * L4);
          const sTad = sPara + sCyl + sFrust1 + sFrust2;
          const volTad =
            (Math.PI / 4) *
            (0.5 * D * D * L1 +
              D * D * L2 +
              ((D * D + D * d1 + d1 * d1) * L3) / 3 +
              ((d1 * d1 + d1 * d2 + d2 * d2) * L4) / 3);
          // Compare to tubular baseline from same L, D
          const sTubRef =
            sPara +
            Math.PI * D * (0.4 * L) +
            (Math.PI / 4) * D * Math.sqrt(D * D + 4 * (0.38 * L) ** 2);
          const wetDropPct = ((sTubRef - sTad) / Math.max(1e-5, sTubRef)) * 100;
          return {
            substitution: String.raw`S_{\text{tad}}=${fmt(sTad, 2)}\ \text{m}^2 \quad vs \quad S_{\text{tub}}=${fmt(sTubRef, 2)}\ \text{m}^2\ (-${fmt(wetDropPct, 1)}\%)`,
            rows: [
              { label: 'المساحة المبتلّة لبدن الشرغوف (Eq. 12-16)', sym: 'S_{\\text{tad}}', value: fmt(sTad, 2), unit: 'm²', accent: 'thrust' },
              { label: 'المساحة المبتلّة للأنبوبي المكافئ (Tubular Ref)', sym: 'S_{\\text{tub}}', value: fmt(sTubRef, 2), unit: 'm²', accent: 'warn' },
              { label: 'نسبة خفض المساحة المبتلّة بالشرغوف (S_wet Reduction)', value: `−${fmt(wetDropPct, 1)}`, unit: '%', accent: 'lift' },
              { label: 'الحجم الداخلي لبدن الشرغوف (Eq. 12-17)', sym: '\\forall_{\\text{tad}}', value: fmt(volTad, 2), unit: 'm³', accent: 'accent' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // SECTION 12.5
    // =========================================================================
    {
      type: 'heading',
      text: '12.5 معلومات إضافية: أبعاد الإنسان المرجعية (HFDG) وأوزان الركاب وأبعاد المقصورات',
      sub: 'بيانات المانيكان الوقوف والجلوس للمئينات 1–99 (Tables 12-2 & 12-3)، أوزان الركاب (Table 12-4)، وأمثلة المقصورات (Table 12-5)',
    },
    {
      type: 'table',
      caption: 'الجدول 12-2 و12-3: أبعاد المانيكان البشري المرجعية لتخطيط الحيز الداخلي (HFDG DOT/FAA/CT-96/1 — 5th / 50th / 95th Percentile)',
      headers: [
        'البُعد البشري (Human Dimension)',
        'الرمز (Fig. 12-28)',
        'الذكور (cm): 5th / 50th / 95th',
        'الإناث (cm): 5th / 50th / 95th',
      ],
      rows: [
        ['القامة وقوفاً (Stature)', 'A', '164.6 / 175.5 / 186.7 cm', '152.9 / 162.8 / 173.7 cm'],
        ['ارتفاع الجلوس (Sitting Stature)', 'N', '125.5 / 133.1 / 141.0 cm', '115.6 / 122.4 / 130.3 cm'],
        ['ارتفاع الورك / الركبة (Hip / Knee Height)', 'D / E', 'D: 42.4 (50th) | E: 50.3 (50th) / 55.1 (95th)', 'D: 40.4 (50th) | E: 45.7 (50th) / 50.3 (95th)'],
        ['مدى الوصول الوظيفي (Functional Reach)', 'I', '73.9 / 80.0 / 86.6 cm', '67.8 / 73.4 / 79.8 cm'],
        ['عرض الكتفين (Shoulder Breadth)', 'L', '45.0 / 49.0 / 53.6 cm', '39.6 / 43.2 / 47.2 cm'],
        ['طول الرأس وعرضه (Head Length H / Width K)', 'H / K', 'H: 19.8–20.8 | K: 15.2–16.0 cm', 'H: 18.8–19.8 | K: 14.5–15.2 cm'],
        ['بروز الساق بزاوية 0° / 45° / 80° (Leg Clearance)', 'L₀ / L₄₅ / L₈₀', '55.1 / 39.0 / 9.6 cm (95th)', '50.3 / 35.6 / 8.7 cm (95th)'],
      ],
    },
    {
      type: 'table',
      caption: 'الجدول 12-4 و12-5: أوزان الركاب المرجعية وأبعاد مقصورات طائرات حقيقية (Cabin Dimensions & Occupant Weights)',
      headers: [
        'الطائرة / المعيار (Aircraft / Standard)',
        'الركاب / الوزن المرجعي',
        'العرض الداخلي (Width)',
        'الارتفاع / الطول / الأمتعة (Height / Length / Bag)',
      ],
      rows: [
        ['الوزن القانوني vs الموصى به (Table 12-4)', '14 CFR §23.25: 170 lb (77 kg) | الموصى لـ GA: 200 lb (91 kg)', 'مقعد قاذف Zero/Zero: 250–300 lb', 'تُصمم القمرة الحديثة لاستيعاب الذكر من المئين 95 (186.7 cm / 91 kg)'],
        ['Cessna 172 Skyhawk / Cessna 206', '4 ركاب / 6 ركاب', '39.5 in (100 cm) / 44 in (112 cm)', 'ارتفاع: 48 / 49.5 in | طول: 142 / 145 in'],
        ['Cirrus SR20/SR22 / Beech V35 Bonanza', '4 ركاب', '49 in (124 cm) / 42 in (107 cm)', 'ارتفاع: 50 in (127 cm) لكلتيهما'],
        ['Piaggio Avanti P180 / Beech King Air 200', '8 ركاب / 10 ركاب', '74 in (188 cm) / 54 in (137 cm)', 'ارتفاع: 69 / 57 in | أمتعة: 51 / 54 ft³'],
        ['Dassault Falcon 7X / Citation CJ4', '12–16 / 8–10 ركاب', '92 in (234 cm؛ ممر 61 cm) / 58 in', 'ارتفاع: 74 in (188 cm) / 57 in | طول CJ4: 268 in'],
        ['Vans RV-6 / Rutan Long-EZ', '2 متجاور / 1 (مقعدان ترادفيان)', '38–40.5 in / 22 in (56 cm)', 'ارتفاع: 36–39 in / 38 in'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-cabin-sizing-pax',
        title: 'حساب استيعاب القمرة وأوزان الركاب الفعلية vs القانونية (Cabin Sizing & Realistic Pax Mass — Tables 12-4/5)',
        tex: String.raw`m_{\text{pax,legal}} = N_{\text{pax}}\times 77\ \text{kg}\quad,\quad m_{\text{pax,GA}} = N_{\text{pax}}\times 91\ \text{kg}\quad,\quad W_{\text{min,2-seat}} = 1.01\ \text{m}\;(40\ \text{in})`,
        vars: [
          { sym: 'D_{\\text{fus}}', name: 'القطر الخارجي الحالي للبدن ومقارنته بحد الـ 40 in الداخلي', unit: 'cm' },
          { sym: 'N_{\\text{legal}}', name: 'عدد الركاب المكافئ قانونياً حسب §23.25 (77 kg/pax)', unit: 'pax' },
          { sym: 'N_{\\text{GA,91}}', name: 'عدد الركاب الواقعي الحديث (91 kg/pax — Table 12-4)', unit: 'pax' },
        ],
        note: 'ملاحظة مهمة في القسم 12.3.3: رغم أن اللوائح القديمة تفترض 170 lb (77 kg) للراكب، فإن الراكب المعاصر يقارب 200 lb (91 kg)! مع احتساب ~8 cm سماكة جدران الهيكل، يحتاج المقعدان المتجاوران (حد أدنى 101 cm داخلياً) قطراً خارجياً لا يقل عن ~109 cm.',
        live: (ctx) => {
          const Dcm = ctx.config.fuselage_diameter_m * 100;
          const internalEstCm = Math.max(0, Dcm - 8); // ~4 cm wall thickness per side
          const widthOk = internalEstCm >= 101;
          const paxMass = ctx.config.payload_mass_kg;
          const paxLegal = paxMass / 77.11;
          const paxReal = paxMass / 90.72;
          const gapMassKg = paxLegal * (90.72 - 77.11);
          return {
            substitution: String.raw`D_{\text{in}}\approx ${fmt(Dcm, 0)} - 8 = ${fmt(internalEstCm, 0)}\ \text{cm}\quad |\quad m_{\text{payload}}=${fmt(paxMass, 0)}\ \text{kg}\ \Rightarrow\ ${fmt(paxReal, 1)}\ \text{modern GA pax}`,
            rows: [
              { label: 'العرض الداخلي التقديري مقابل حد 101 cm', sym: 'W_{\\text{in}}', value: `${fmt(internalEstCm, 0)} cm (${widthOk ? 'يكفي لمقعدين متجاورين ✓' : 'أضيق من حد الراحة!'})`, unit: '', accent: widthOk ? 'thrust' : 'danger' },
              { label: 'الاستيعاب القانوني للحمولة (77 kg/pax)', sym: 'N_{\\text{77}}', value: fmt(paxLegal, 2), unit: 'pax', accent: 'lift' },
              { label: 'الاستيعاب الواقعي الحديث (91 kg/pax)', sym: 'N_{\\text{91}}', value: fmt(paxReal, 2), unit: 'pax', accent: 'warn' },
              { label: 'فرق الوزن الخفي عن التقدير القانوني', sym: '\\Delta m_{\\text{pax}}', value: `+${fmt(gapMassKg, 1)}`, unit: 'kg', accent: 'weight' },
            ],
          };
        },
      },
    },

    // Labs 3 & 4
    {
      type: 'heading',
      text: 'مختبر 3 و4: كبح البدن على منحنى القدرة وتوازن القوى (Fuselage Power & Force Labs)',
      sub: 'تحقق من أثر المساحة المبتلّة للبدن وكفاءة المروحة على القدرة المطلوبة ومعدل الصعود',
    },
    {
      type: 'lab',
      title: 'مختبر 3: أثر تضخيم البدن وكفاءة الدفع على منحنى القدرة (Fuselage Wetted-Area Power Lab)',
      intro: 'قارن بين بدن رفيع منخفض الكبح وبدن سمين واسع المقصورة على القدرة المطلوبة للرحلة P_req وفائض القدرة للصعود.',
      params: [
        { key: 'fuselage_length_m', label: 'طول البدن (Fuselage Length)', symbol: 'L_f', unit: 'm', min: 5.0, max: 16.0, step: 0.1, decimals: 1 },
        { key: 'fuselage_diameter_m', label: 'قطر البدن (Fuselage Diameter)', symbol: 'D_f', unit: 'm', min: 0.6, max: 2.6, step: 0.05, decimals: 2 },
        { key: 'prop_efficiency', label: 'كفاءة المروحة (Propeller Efficiency)', symbol: '\\eta_p', unit: '—', min: 0.55, max: 0.9, step: 0.01, decimals: 2 },
        { key: 'airspeed_ms', label: 'سرعة الطيران (Airspeed)', symbol: 'V', unit: 'm/s', min: 30, max: 120, step: 1, decimals: 0 },
      ],
    },
    {
      type: 'chart',
      chart: 'power',
      title: 'منحنى القدرة المطلوبة والقدرة المتاحة (Power Required vs Power Available)',
      caption: 'ارتفاع منحنى P_req مع زيادة S_wet للبدن يخفض السرعة القصوى ومعدل الصعود.',
    },
    {
      type: 'lab',
      title: 'مختبر 4: مواءمة البدن مع الجناح وزاوية الهجوم (Fuselage-Wing Integration & Forces Lab)',
      intro: 'ادرس توازن القوى الأيروديناميكية والوزن عند تغيير مساحة الجناح وباع الجناح وزاوية الهجوم مع بدنك المختار.',
      params: [
        { key: 'area_m2', label: 'مساحة الجناح (Wing Area)', symbol: 'S', unit: 'm²', min: 8.0, max: 35.0, step: 0.2, decimals: 1 },
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 7.0, max: 20.0, step: 0.2, decimals: 1 },
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: '\\alpha', unit: 'deg', min: -4, max: 16, step: 0.5, decimals: 1 },
        { key: 'fuselage_diameter_m', label: 'قطر البدن (Fuselage Diameter)', symbol: 'D_f', unit: 'm', min: 0.6, max: 2.6, step: 0.05, decimals: 2 },
      ],
    },
    {
      type: 'chart',
      chart: 'forces',
      title: 'مخطط القوى الأربع للطائرة (Lift, Weight, Thrust & Drag Balance)',
      caption: 'تظهر هنا مساهمة البدن في الوزن الإجمالي والكبح الكلي مقارنة بقوة الرفع والدفع.',
    },

    // =========================================================================
    // QUIZZES
    // =========================================================================
    {
      type: 'heading',
      text: 'اختبارات الفهم الهندسي (Engineering Comprehension Checks)',
      sub: 'أربعة أسئلة أساسية تلخّص أشكال البدن، منهجية CG، الشفافيات، ومعادلات السطح والحجم',
    },
    {
      type: 'quiz',
      question: 'وفق تجارب Althaus (NASA CR-2315) عند Re = 7.1×10⁶ ونسبة نحافة 10، لماذا حقق بدن الشرغوف (Tadpole) كبحاً أقل بنحو 32.7% (C_D = 0.034 مقابل 0.0505) من البدن المخروطي؟',
      options: [
        'لأن بدن الشرغوف يُصنع دائماً من الألمنيوم المسطّح دون أي انحناءات',
        'لأن مقدمته تحافظ على تدرج ضغط مواتٍ لإطالة الجريان الصفحي، بينما يقلّص التقلص الخلفي (Waisting) المساحة المبتلّة 30–40% دون فصل مبكر للطبقة الحدية',
        'لأن بدن الشرغوف يلغي الحاجة إلى أي ذيل عمودي أو أفقي',
        'لأن مساحة مقطعه الجبهي ضُربت في صفر في حساب معامل الكبح',
      ],
      answer: 1,
      explain: 'بدن الشرغوف يجمع بين مقدمة انسيابية صفحية وتقلص هندسي محسوب بعد جبهة التحوّل، مما يقلص السطح المبتل بنسبة 30–40% ويؤخّر انفصال الجريان.',
    },
    {
      type: 'quiz',
      question: 'في منهجية الخطوات الست لتحجيم البدن الخارجي (Section 12.3.1)، ما المبدأ الذي يصرّ عليه المؤلف أثناء تعديل سحابة التحميل (Loading Cloud) في الخطوة 5؟',
      options: [
        'تغيير مساحة الجناح وموقعه في كل محاولة لتحريك مركز الضغط نحو الأمتعة',
        'البدء برسم الخط الخارجي للبدن OML أولاً ثم قصّ المقاعد لتناسبه',
        'إبقاء موقع الجناح ثابتاً (Fixed Wing) وتحريك المكونات الثقيلة والركاب والأمتعة حتى تدخل حدود CG داخل مغلف 15–35% MGC',
        'إلغاء ذراع الذيل الأفقي لكي لا يتغير V_HT',
      ],
      answer: 2,
      explain: 'يظل الجناح مرجعاً ثابتاً في الخطوة 5 (والذيل ثابتاً قدر الإمكان للحفاظ على V_HT وV_VT)، بينما تُحرّك المكونات الثقيلة (المحرك، الخزانات، الأمتعة) حتى يقع مغلف التحميل داخل 15–35% MGC.',
    },
    {
      type: 'quiz',
      question: 'أيّ مادة شفافة للزجاج الأمامي تتحمل إجهاد شد يقارب 10,000 psi ومقاومة اصطدام الطيور في الطائرات المضغوطة دون تكوّن شبكة الشروخ السطحية (Crazing) الشائعة في البولي كربونات؟',
      options: [
        'الأكريليك العادي المصبوب (Standard Cast Acrylics)',
        'الأكريليك المشدود (Stretched Acrylics)',
        'البولي كربونات غير المطلي (Uncoated Polycarbonate)',
        'الصفائح المعدنية المثنية (Simple Flex Sheet)',
      ],
      answer: 1,
      explain: 'شدّ الأكريليك (Stretched Acrylics) يعيد اصطفاف السلاسل البوليمرية ليرفع إجهاد الشد إلى ~10,000 psi ويحد من انتشار الشقوق، مما يجعله الخيار القياسي للطائرات المضغوطة المقاومة للطيور.',
    },
    {
      type: 'quiz',
      question: 'ما ميزة معادلة الظلّين (Eq. 12-1: S_FUS = π(A_side + A_top)/2) والمجسمات الأولية (Eqs. 12-13 إلى 12-17) في التصميم المفاهيمي المبكر؟',
      options: [
        'تقدّر المساحة المبتلّة والحجم الداخلي للبدن الأنبوبي والشرغوف والجُرابي بدقة هندسية عالية قبل توفر نماذج CAD التفصيلية',
        'تحسب إجهاد الرفرفة الأيرومرنة للذيل العمودي مباشرة',
        'تُغني عن لائحة الإخلاء 14 CFR §121.291 تماماً',
        'تُستخدم حصرياً للأجنحة المرتدة فوق الصوتية',
      ],
      answer: 0,
      explain: 'تتيح معادلة الظلّين والمجسمات الأولية المجمّعة (المكافئ والأسطوانة والمخروط والمخروط الناقص) تقدير S_fuse و∀_fuse بسرعة ودقة للتحقق من الكبح والحجم في المرحلة المفاهيمية.',
    },

    // =========================================================================
    // SUMMARY
    // =========================================================================
    {
      type: 'summary',
      points: [
        'يحكم تصميم جسم الطائرة 15 عاملاً أساسياً، من نقل أحمال الجناح والذيل وعجلات الهبوط إلى مخارج الطوارئ (< 90 s لـ > 44 راكباً، §121.291) وجدران الحريق (§23.1191).',
        'تتوزع أشكال البدن على ثلاثة أنماط: المخروطي الناقص (رخيص وصلب لكنه +48.5% كبحاً)، أنبوب الضغط الدائري (الأكفأ للانضغاط بنسب 1.45–1.75 d_fus أماماً و3–3.35 d_fus خلفاً)، والشرغوف (الأقل كبحاً بالانسياب الصفحي وتقليص المساحة المبتلّة 30–40%).',
        'منهجية الخطوات الست تبدأ بتثبيت الجناح والذيل ومغلف CG (15–35% MGC) وضبط سحابة التحميل قبل رسم الخط الخارجي (OML) لتفادي مشاكل الاتزان وحيز الركاب.',
        'يُصمَّم الحيز الداخلي للذكور من المئين الـ 95 (186.7 cm ووزن 91 kg / 200 lb عملياً)، بحد أدنى 40×44 in لمقعدين، وحيز راكب 22×43×65 in، وأحمال مطبخ 18g للأمام (§23.561).',
        'تمنح معادلة الظلّين (Eq. 12-1) ونماذج المجسمات الأولية (Eqs. 12-2–12-17) تقديراً فورياً دقيقاً للمساحة المبتلّة والحجم للبدن الأنبوبي والشرغوف والجُرابي.',
      ],
    },
  ],
};
