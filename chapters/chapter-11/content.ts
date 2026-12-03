import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';
import { CAST } from '../../src/content/cast.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-11',
  number: 11,
  part: 'الجزء الثالث · تصميم الجناح (Wing Design)',
  partLabel: 'الجزء الثالث · تصميم الجناح (Wing Design)',
  kicker: 'الفصل الحادي عشر · تشريح الذيل (The Anatomy of the Tail)',
  title: 'تشريح الذيل (The Anatomy of the Tail)',
  subtitle: 'بعد الجناح، يُعد الذيل أهم مكون في أي طائرة ثابتة الجناح: كيف نختار تكوينه، نمنع انغلاق الدفة والانهيار العميق والدوران المغزلي، ونُحجّمه رياضياً بأدنى مساحة مبتلّة (Wetted Area).',
  readingMinutes: 42,
  objectives: [
    'فهم عملية تحجيم الذيل (Tail Sizing Process) والمتطلبات التصميمية والتنظيمية الأربعة عشر للذيل الأفقي (HT) والعمودي (VT).',
    'حساب الهندسة المرجعية وحجوم الذيل اللابُعدية (Horizontal & Vertical Tail Volumes: V_HT, V_VT) واستخدام الزعنفة الظهرية (Dorsal Fin) والبطنية (Ventral Fin) لمنع انغلاق الدفة (Rudder Lock) والانهيار العميق (Deep Stall).',
    'استيعاب فيزياء الدوران المغزلي (Spin Physics) ومعادلات الحركة ذات الست درجات حرية (6-DOF) ومعاملات كير (Kerr) وTDPF وتأثير توزيع الكتلة (Inertia Parameter).',
    'الموازنة الدقيقة بين مزايا وعيوب جميع تكوينات الذيل: التقليدي (Conventional)، الصليبي (Cruciform)، T-Tail، V-Tail وInverted V-Tail، Y/Inverted Y، H-Tail، U-Tail، ثلاثي الأسطح (Three-Surface)، والكانارد (Canard).',
    'تطبيق طرق التحجيم الأولي الأربعة (Methods 1–4) لإيجاد ذراع الذيل المثالي l_T الذي يُدنّي المساحة المبتلّة الكلية S_wet لبدن مخروطي أو منحني (Tadpole Fuselage) وحساب نقطة التعادل الساكنة (Stick-Fixed Neutral Point h_n).',
  ],
  preset: {
    alpha_deg: 2.5,
    altitude_m: 1524.0,
    airspeed_ms: 58.0,
    h_area_m2: 3.35,
    h_span_m: 3.45,
    h_arm_m: 4.45,
    v_area_m2: 1.73,
    v_span_m: 1.5,
  },
  scene: {
    overlays: { forceVectors: true, axes: true, liftRibbon: true, cgNp: true, vlmPanels: false },
    focus: 'hTail',
    cameraPreset: 'tail',
  },
  blocks: [
    {
      type: 'dialogue',
      scene: 'في مكتب التصميم أمام المقطع الخلفي للطائرة وتثبيت الذيل — بداية الفصل الحادي عشر',
      lines: [
        {
          who: CAST.junior.name,
          role: CAST.junior.role,
          tone: 'junior',
          text: 'بصراحة يا بشمهندس، لو صممنا الذيل كبيراً جداً فسنضمن الاستقرار تماماً، ولو قصرنا الذراع سنوفر طول البدن. لماذا كل هذه الحسابات المعقّدة؟',
        },
        {
          who: CAST.chief.name,
          role: CAST.chief.role,
          tone: 'chief',
          text: 'لو جعلت الذيل أكبر مما يلزم، زدت المساحة المبتلّة (Wetted Area) وكبح الاحتكاك والوزن في الخلف، وقد ينقلب هامش الاستقرار إلى ثقل هائل على عصا القيادة! ولو قصّرت الذراع بلا حساب، احتجت مساحة ذيل ضخمة أو فقدت القدرة على استعادة الطائرة من الدوران المغزلي (Spin Recovery).',
        },
        {
          who: CAST.aero.name,
          role: CAST.aero.role,
          tone: 'aero',
          text: 'السر هنا في معادلة التفاضل التي يبدأ بها الفصل 11.4: هناك ذراع ذيل أمثل l_T يوازن بين زيادة المساحة المبتلّة للبدن الخلفي وتقليص مساحة سطحي الذيل الأفقي والعمودي!',
        },
        {
          who: CAST.cafe.name,
          role: CAST.cafe.role,
          tone: 'cafe',
          text: 'مثل ريش السهم (Empennage) تماماً: ريشة قصيرة تخونك في الهواء، وريشة عملاقة تسرق سرعة الرمية!',
        },
      ],
    },

    // =========================================================================
    // SECTION 11.1
    // =========================================================================
    {
      type: 'heading',
      text: '11.1 مقدمة وعملية تحجيم الذيل (Introduction & The Process of Tail Sizing)',
      sub: 'خوارزمية الخطوات الثلاث (Table 11-1) والمتطلبات التصميمية الأربعة عشر للذيل الأفقي (HT) والعمودي (VT)',
    },
    {
      type: 'prose',
      html: '<p>يُعد الذيل (Tail / Empennage) — بعد الجناح الرئيسي — أهم مكون في أي طائرة ثابتة الجناح، إذ يوفر وسائل <b>الاستقرار (Stability)</b> و<b>التحكم (Control)</b>. يُطلق مصطلح <b>الذيل (Tail)</b> على أي مجموعة أسطح رافعة مثبّتة في المؤخرة لموازنة الطائرة: يتحكم <b>الذيل الأفقي (Horizontal Tail, HT)</b> في الخطران (Pitch)، بينما يتحكم <b>الذيل العمودي (Vertical Tail, VT)</b> في الانعراج (Yaw) وأحياناً التدحرج (Roll). أما تكوين <b>الكانارد (Canard)</b> فيضع السطح الأفقي أمام الجناح، ولكنه يظل بحاجة إلى ذيل عمودي خلفي للاستقرار الاتجاهي.</p><p>تلخّص <b>الخطوات الثلاث في الجدول 11-1</b> منهجية التصميم: (1) تقييم المزايا والعيوب عبر مصفوفة قرار من القسم 11.3، (2) التحجيم الأولي من القيم التاريخية وحجوم الذيل في القسم 11.4، و(3) التحقق التكراري أمام <b>المتطلبات الأربعة عشر الصارمة (14 Design Requirements)</b>:</p><ul><li><b>1. الانهيار عند مركز الثقل الأمامي (Stall at Forward CG):</b> يجب أن تبلغ رافعة الارتفاع (Elevator) زاوية الانهيار كي تكون V<sub>S</sub> هي السرعة الدنيا الحقيقية للطائرة.</li><li><b>2. الموازنة البطيئة بكامل الدفع (Trim at ≤ 1.2 V<sub>S0</sub>, Balked Landing):</b> عند أقصى ثقل أمامي وقلابات الهبوط.</li><li><b>3. رفع العجلة الأمامية (Nose-Gear Liftoff ≤ 0.9 V<sub>S1</sub>):</b> في تكوين العجلات الثلاثي (Tricycle Gear).</li><li><b>4. الموازنة عند السرعة العالية وCG الخلفي (High-Speed Trim, V<sub>cruise</sub> + 5 to 20 KTAS):</b> أثناء النزول السريع (Cruise Let-Down).</li><li><b>5–7. حماية السطوح من الانهيار والانغلاق:</b> منع انهيار الذيل الأفقي من معدل الخطران q̂، وحفاظ الذيل العمودي على انعراج ≥ 15° في الريح الجانبية (Crosswind)، ومنع <b>انغلاق الدفة (Rudder Lock)</b> غالباً عبر زعنفة ظهرية (Dorsal Fin).</li><li><b>8. حدود نسبة الاستطالة (Aspect Ratio Bounds):</b> منخفضة لتأخير انهيار الذيل وكافية لاستجابة سريعة: <b>3 &lt; AR<sub>HT</sub> &lt; 5</b> و<b>0.9 &lt; AR<sub>VT</sub> &lt; 2.0</b>.</li><li><b>9–10. الاستقرار الساكن والديناميكي (14 CFR Part 23):</b> مشتقات استقرار طبيعية (C<sub>yβ</sub>, C<sub>Mα</sub>, C<sub>Mδe</sub>, C<sub>Mq</sub>, C<sub>Nβ</sub>, C<sub>Nδr</sub>, C<sub>Nr</sub>) مع خمود نمط الفترة القصيرة (Short Period) والتدحرج الهولندي (Dutch Roll)، وتجنب الانهيار العميق أو الدوران المغزلي غير القابل للتعافي.</li><li><b>11–14. الوزن والبنية وقوى العصا:</b> تقليل المساحة المبتلّة (S<sub>wet</sub>)، تجنّب الرفرفة (Flutter)، الامتثال لحدود القوى اليدوية 14 CFR §23.155 و§23.397، وضبط طول الذراع بين خطر ملامسة الذيل عند الإقلاع وبين ضعف إخماد الخطران (Pitch Damping).</li></ul>',
    },
    {
      type: 'table',
      caption: 'الجدول 11-1: خوارزمية التحجيم والتخطيط الأولي للذيل (Initial Tail Sizing & Layout Algorithm)',
      headers: ['الخطوة (Step)', 'المهمة الهندسية (Engineering Task)', 'المرجع في الفصل'],
      rows: [
        ['1', 'إعداد مصفوفة قرار (Decision Matrix) تقارن مزايا وعيوب التكوينات الممكنة من حيث الكلفة والوزن والتعقيد والفاعلية.', 'القسم 11.3'],
        ['2', 'إجراء تحجيم أولي بالاعتماد على حجوم الذيل التاريخية (V_HT, V_VT) وتقليل المساحة المبتلّة S_wet.', 'القسم 11.4'],
        ['3', 'اختبار الهندسة الناتجة أمام المتطلبات الـ 14؛ زيادة المساحة أو الذراع عند القصور، أو تقليص المساحة عند الوفرة الزائدة.', 'القسم 11.1.2'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-tail-design-reqs',
        title: 'المعايير التشغيلية للذيل الأفقي والعمودي (Operational Speed & Aspect Ratio Limits — Sec. 11.1.2)',
        tex: String.raw`V_{\text{rotate}} \le 0.9\,V_{S1} \quad,\quad V_{\text{balked}} \le 1.2\,V_{S0} \quad,\quad 3 &lt; AR_{HT} &lt; 5 \quad,\quad 0.9 &lt; AR_{VT} &lt; 2`,
        vars: [
          { sym: 'V_{\\text{rotate}}', name: 'الحد الأقصى لسرعة رفع مقدمة الطائرة (Max Nose-Gear Rotation Speed)', unit: 'm/s' },
          { sym: 'V_{\\text{balked}}', name: 'سرعة الموازنة عند إلغاء الهبوط بكامل الدفع (Balked Landing Trim)', unit: 'm/s' },
          { sym: 'AR_{HT}', name: 'نسبة استطالة الذيل الأفقي (Horizontal Tail Aspect Ratio)', unit: '—' },
          { sym: 'AR_{VT}', name: 'نسبة استطالة الذيل العمودي (Vertical Tail Aspect Ratio)', unit: '—' },
        ],
        note: 'إذا خرجت نسبة استطالة الذيل عن النطاق [3..5] للأفقي أو [0.9..2.0] للعمودي، يصبح الذيل إما بطيء الاستجابة (عند انخفاضها) أو عرضة لانهيار مبكر مفاجئ في الريح الجانبية أو الدوران (عند ارتفاعها).',
        live: (ctx) => {
          const vs = ctx.output.v_stall_ms;
          const vRot = 0.9 * vs;
          const vBalked = 1.2 * vs;
          const vLetDown = ctx.flight.airspeed_ms + 10.3; // +20 KTAS ≈ 10.3 m/s
          const arHt = (ctx.config.h_span_m ** 2) / Math.max(0.1, ctx.config.h_area_m2);
          const arVt = (ctx.config.v_span_m ** 2) / Math.max(0.1, ctx.config.v_area_m2);
          const htOk = arHt > 3 && arHt < 5;
          const vtOk = arVt > 0.9 && arVt < 2;
          return {
            substitution: String.raw`AR_{HT}=\frac{${fmt(ctx.config.h_span_m, 2)}^2}{${fmt(ctx.config.h_area_m2, 2)}}=${fmt(arHt, 2)}\ ,\quad AR_{VT}=\frac{${fmt(ctx.config.v_span_m, 2)}^2}{${fmt(ctx.config.v_area_m2, 2)}}=${fmt(arVt, 2)}`,
            rows: [
              { label: 'حد رفع العجلة الأمامية (≤ 0.9 V_S1)', sym: 'V_{\\text{rot,max}}', value: fmt(vRot, 2), unit: 'm/s', accent: 'lift' },
              { label: 'حد الموازنة في الهبوط المُلغى (≤ 1.2 V_S0)', sym: 'V_{\\text{balked}}', value: fmt(vBalked, 2), unit: 'm/s', accent: 'warn' },
              { label: 'سرعة موازنة النزول (V_cruise + 20 KTAS)', sym: 'V_{\\text{letdown}}', value: fmt(vLetDown, 1), unit: 'm/s', accent: 'accent' },
              { label: 'نسبة استطالة الذيل الأفقي (المطلوب 3..5)', sym: 'AR_{HT}', value: `${fmt(arHt, 2)} (${htOk ? 'ضمن النطاق ✓' : 'خارج النطاق!'})`, unit: '—', accent: htOk ? 'thrust' : 'danger' },
              { label: 'نسبة استطالة الذيل العمودي (المطلوب 0.9..2)', sym: 'AR_{VT}', value: `${fmt(arVt, 2)} (${vtOk ? 'ضمن النطاق ✓' : 'خارج النطاق!'})`, unit: '—', accent: vtOk ? 'thrust' : 'danger' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // SECTION 11.2
    // =========================================================================
    {
      type: 'heading',
      text: '11.2 هندسة الذيل وحجوم الذيل والدوران المغزلي (Tail Geometry, Volumes & Spin Basics)',
      sub: 'الأذرع الهندسية (Eqs. 11-1–11-4)، معاملات الحجم (Eqs. 11-5–11-6)، انغلاق الدفة، والزعنفة الظهرية والبطنية',
    },
    {
      type: 'prose',
      html: '<p>يُعرّف <b>ذراع الذيل الأفقي (Horizontal Tail Arm, l<sub>HT</sub>)</b> بأنه المسافة من ربع وتر متوسط الوتر الهندسي للجناح (Wing MGC Quarter-Chord) إلى ربع وتر متوسط الوتر الهندسي للذيل الأفقي (HT MGC Quarter-Chord)، وبالمثل يُعرّف <b>ذراع الذيل العمودي (l<sub>VT</sub>)</b> (المعادلات 11-1 إلى 11-4). ومن اشتقاق معادلات الاستقرار الساكن الطولي والاتجاهي تنبثق نسبتان لا بُعديتان أساسيتان هما <b>حجم الذيل الأفقي (Horizontal Tail Volume, V<sub>HT</sub>)</b> و<b>حجم الذيل العمودي (Vertical Tail Volume, V<sub>VT</sub>)</b>.</p><p>وعندما يعاني التصميم في اختبارات الزوايا الحرجة، يلجأ المصمم إلى حلول هندسية محددة (Tail Fixes):</p><ul><li><b>الزعنفة الظهرية (Dorsal Fin):</b> امتداد صغير أمام جذر الذيل العمودي. تقسّم السطح العمودي إلى جزأين منخفضي نسبة الاستطالة مما يرفع زاوية الانهيار في الانعراج (β) ويمنع <b>انغلاق الدفة (Rudder Lock)</b> الناتج عن تغلب عزم الطفو الجانبي (Rudder Floating) على قوة دواسة الطيار (كما حدث في حادثة Boeing 307 Stratoliner بتاريخ 18 مارس 1939). الانقطاع الحاد عند التقاء الزعنفة بالذيل العمودي يزيد الفاعلية!</li><li><b>الزعنفة البطنية (Ventral Fin):</b> تُركَّب أسفل الذيل لغرضين مميزين: (1) توليد عزم خفض أنف عند الانهيار لحذف نقطة الاتزان الخادعة عند α ≈ 32° ومنع <b>الانهيار العميق (Deep Stall)</b> (تكون أكثر أفقية)، أو (2) تعزيز إخماد التدحرج الهولندي (Dutch Roll Damping، وتكون أكثر عمودية). على عكسها، فإن الشرائح الخلفية (Strakes) على MB-326 وFiat G-91 هي لعلاج الدوران المغزلي أو حماية الذيل.</li></ul>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-tail-volumes',
        title: 'المعادلات 11-5 و11-6 والمرجع الهندسي: حجوم الذيل الأفقي والعمودي (Tail Volume Coefficients)',
        tex: String.raw`V_{HT} = \frac{l_{HT}\,S_{HT}}{c_{MGC}\,S} \quad,\quad V_{VT} = \frac{l_{VT}\,S_{VT}}{b\,S} \quad,\quad l_b = l_a + y_{MGC,HT}\tan\Lambda_{LE,HT}`,
        vars: [
          { sym: 'V_{HT}', name: 'معامل حجم الذيل الأفقي (Horizontal Tail Volume Coefficient)', unit: '—' },
          { sym: 'V_{VT}', name: 'معامل حجم الذيل العمودي (Vertical Tail Volume Coefficient)', unit: '—' },
          { sym: 'l_{HT}', name: 'ذراع الذيل الأفقي بين ربعَي الوتر المتوسط (HT Tail Arm)', unit: 'm' },
          { sym: 'S_{HT}, S_{VT}', name: 'مساحة الذيل الأفقي والعمودي (Tail Planform Areas)', unit: 'm²' },
        ],
        note: 'يتعامل الحلّال الحي مع نفس l_HT وS_HT وS_VT لحساب الموازن الساكن واستقرار الاتجاه. لاحظ كيف تقارن القيم الحالية لـ Cessna 172S (V_HT ≈ 0.76، V_VT ≈ 0.042) أثناء تحريكك لأشرطة المختبر الأول!',
        live: (ctx) => {
          const S = ctx.config.area_m2;
          const b = ctx.config.span_m;
          const mac = ctx.output.wing.mac;
          const lht = ctx.config.h_arm_m;
          const lvt = ctx.config.h_arm_m + 0.15; // VT quarter-chord typically slightly aft or aligned
          const vht = (lht * ctx.config.h_area_m2) / Math.max(1e-5, mac * S);
          const vvt = (lvt * ctx.config.v_area_m2) / Math.max(1e-5, b * S);
          const tailToWingArea = ((ctx.config.h_area_m2 + ctx.config.v_area_m2) / S) * 100;
          return {
            substitution: String.raw`V_{HT} = \frac{${fmt(lht, 2)}\times ${fmt(ctx.config.h_area_m2, 2)}}{${fmt(mac, 2)}\times ${fmt(S, 2)}} = ${fmt(vht, 3)} \quad,\quad V_{VT} = \frac{${fmt(lvt, 2)}\times ${fmt(ctx.config.v_area_m2, 2)}}{${fmt(b, 2)}\times ${fmt(S, 2)}} = ${fmt(vvt, 4)}`,
            rows: [
              { label: 'حجم الذيل الأفقي الحالي (Current V_HT)', sym: 'V_{HT}', value: fmt(vht, 3), unit: '—', accent: vht >= 0.5 && vht <= 1.0 ? 'thrust' : 'warn' },
              { label: 'حجم الذيل العمودي الحالي (Current V_VT)', sym: 'V_{VT}', value: fmt(vvt, 4), unit: '—', accent: vvt >= 0.035 && vvt <= 0.09 ? 'thrust' : 'warn' },
              { label: 'متوسط الوتر الأيروديناميكي للجناح (Wing MAC)', sym: 'c_{MGC}', value: fmt(mac, 3), unit: 'm', accent: 'accent' },
              { label: 'نسبة مساحة الذيل الكلية إلى الجناح', sym: '(S_{HT}+S_{VT})/S', value: fmt(tailToWingArea, 1), unit: '%', accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'heading',
      text: 'مختبر 1: هندسة الذيل وحجوم الذيل والاستقرار الساكن (Tail Geometry & Stability Lab)',
      sub: 'عدّل مساحتي الذيل وأبعادهما والذراع، وراقب أثر ذلك مباشرة على النقطة المحايدة (x_NP) والهامش الساكن (Static Margin)',
    },
    {
      type: 'lab',
      title: 'تحجيم الذيل الأفقي والعمودي في الفضاء ثلاثي الأبعاد (3D Empennage Sizing Lab)',
      intro: 'زيادة مساحة الذيل الأفقي S_HT أو ذراعه l_HT ترحّل النقطة المحايدة x_NP للخلف وتزيد الهامش الساكن، بينما يؤدي تقليصه إلى فقدان الاستقرار الطولي.',
      params: [
        { key: 'h_area_m2', label: 'مساحة الذيل الأفقي (HT Area)', symbol: 'S_{HT}', unit: 'm²', min: 1.0, max: 7.5, step: 0.05, decimals: 2 },
        { key: 'h_span_m', label: 'باع الذيل الأفقي (HT Span)', symbol: 'b_{HT}', unit: 'm', min: 1.8, max: 7.5, step: 0.05, decimals: 2 },
        { key: 'h_arm_m', label: 'ذراع الذيل (Tail Arm)', symbol: 'l_{HT}', unit: 'm', min: 2.0, max: 9.5, step: 0.05, decimals: 2 },
        { key: 'v_area_m2', label: 'مساحة الذيل العمودي (VT Area)', symbol: 'S_{VT}', unit: 'm²', min: 0.5, max: 4.5, step: 0.05, decimals: 2 },
        { key: 'v_span_m', label: 'ارتفاع الذيل العمودي (VT Span)', symbol: 'b_{VT}', unit: 'm', min: 0.8, max: 3.8, step: 0.05, decimals: 2 },
      ],
      note: 'تشترك جميع المعادلات الحيّة وأداة عرض الطائرة ثلاثية الأبعاد (3D Tail Focus) في هذه القيم فورياً.',
    },
    {
      type: 'results',
      title: 'نتائج التوازن والاستقرار الحالية (Live Tail Stability Readout)',
      metrics: [
        { label: 'النقطة المحايدة الكلية (Neutral Point)', symbol: 'x_{NP}', unit: 'm', digits: 3, accent: 'accent', value: (ctx) => ctx.output.x_np_m },
        { label: 'الهامش الساكن (Static Margin)', symbol: 'SM', unit: 'MAC', digits: 4, accent: 'thrust', value: (ctx) => ctx.output.static_margin },
        { label: 'انحدار عزم الخطران (Pitch Stiffness)', symbol: 'C_{M\\alpha}', unit: '/rad', digits: 3, accent: 'lift', value: (ctx) => ctx.output.cm_alpha_per_rad },
        { label: 'وزن مجموعة الذيل (Empennage Mass)', symbol: 'm_{\\text{tail}}', unit: 'kg', digits: 1, accent: 'weight', value: (ctx) => ctx.output.weights.m_tail_kg },
      ],
    },
    {
      type: 'chart',
      chart: 'stability',
      title: 'منحنى الاستقرار الطولي وموقع النقطة المحايدة (Longitudinal Stability & CG/NP Margin)',
      caption: 'شاهد كيف يتحرك ميل الاستقرار C_Mα والهامش الساكن SM عند تغيير هندسة الذيل.',
    },

    // Spin & Recovery section
    {
      type: 'heading',
      text: '11.2.4 أساسيات الدوران المغزلي والتعافي منه (Basics of Spin & Spin Recovery)',
      sub: 'الدوران الذاتي (Autorotation)، معادلات 6-DOF (Eqs. 11-7–11-12)، معايير Kerr وTDPF، وتأثير توزيع الكتلة (Table 11-2)',
    },
    {
      type: 'prose',
      html: '<p><b>الدوران المغزلي (Spin)</b> هو دوران ذاتي متسارع (Autorotation) يعقب انهياراً غير متماثل للجناح: يكون للجناح الهابط/الداخلي زاوية هجوم أكبر (وبالتالي رفع أقل وكبح أكبر لأن كلا الجناحين منهاران)، بينما يحتفظ الجناح الخارجي برفع أعلى يغذّي استمرار الدوران في مسار حلزوني عمودي سريع. يبدأ بمرحلة <b>الدوران الناشئ (Incipient Spin: 4–6 ثوانٍ، نحو دورتين)</b> ثم يستقر في <b>الدوران المكتمل (Fully Developed Spin)</b> بمعدل هبوط يقارب 500 fpm كل 3 ثوانٍ في طائرات التدريب، ويتبعه إجراء التعافي القياسي (PARE: إغلاق الخانق، تحييد الجنيحات، دفة كاملة عكس الدوران، دفع العصا للأمام، تحييد الدفة عند توقف الدوران، ثم السحب تدريجياً).</p><p>للتنبؤ بقدرة التعافي، يعتمد المهندسون على معيارين رئيسيين: <b>معيار كير (Kerr’s Criterion)</b> المبني على عزم التدحرج غير المتزن حول محور الريح (C<sub>L</sub>) ونسبة I<sub>yy</sub>/I<sub>xx</sub> عبر 34 طائرة، و<b>معيار نيهاوس–ليشتنشتاين–بيبون (NLP Criterion)</b> عبر <b>عامل قدرة إخماد الذيل (Tail-Damping Power Factor, TDPF)</b> — مع التحذير من أن تجارب NASA TP-2644 على AA-1 Yankee أثبتت أن TDPF وحده لا يكفي دون اختبارات النفق الدوار ثلاثي المحاور (Rotary Balance Tunnel).</p><p>أهم العوامل المؤثرة في الدوران المغزلي: (1) <b>معامل الكثافة النسبية μ = m/(ρSb)</b>، (2) <b>معامل القصور الذاتي (I<sub>xx</sub> − I<sub>yy</sub>)/(mb²)</b>، (3) <b>حجب الذيل الأفقي للدفة (HT Wake Blanketing)</b> (الشكل 11-10)، (4) إضافات الزعنفة البطنية والشرائح المضادة للدوران بزاوية 12° (أثرها طفيف، والزعنفة الظهرية غير فعالة في الدوران)، (5) تجنب خزانات الوقود عند أطراف الأجنحة والأطراف الكروية، (6) <b>رفع القلابات فوراً</b> عند الدخول غير المقصود لأن القلابات تسطّح الدوران، و(7) الجناح العلوي وطول الذيل الأطول يحسّنان التعافي، بينما تسطّحه حركة CG للخلف. وتضع لائحة <b>14 CFR §23.221</b> ثلاثة مسارات: التعافي خلال دورة إضافية واحدة، أو مقاومة الدوران 7 ثوانٍ/360° (مثل Icon A5)، أو استحالة الدوران بتقييد الانحرافات (مثل ERCO Ercoupe).</p>',
    },
    {
      type: 'table',
      caption: 'الجدول 11-2: مدخلات التعافي الأساسية من الدوران المغزلي حسب توزيع الكتلة (Inertia-Dependent Spin Recovery Inputs)',
      headers: [
        'فئة القصور الذاتي (Inertia Category)',
        'نطاق معامل القصور (I_xx − I_yy)/(mb²)',
        'أوامر التعافي الأساسية (Primary Recovery Control Inputs)',
      ],
      rows: [
        ['ثقيل البدن / سالب (Negative / Fuselage-Heavy)', '&lt; −0.005', 'الجنيحات والدفة عكس الدوران (Ailerons &amp; Rudder against rotation)'],
        ['متعادل الأحمال (Zero-Loaded — أغلب طائرات GA)', '−0.005 إلى +0.005', 'الدفة عكس الدوران أولاً ثم دفع الرافعة لأسفل (Rudder then Elevator down)'],
        ['ثقيل الجناح / موجب (Positive / Wing-Heavy)', '&gt; +0.005', 'الرافعة لأسفل أولاً ثم الدفة عكس الدوران (Elevator down then Rudder)'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-spin-density-inertia',
        title: 'معادلات الدوران المغزلي ومعامل الكثافة النسبية والقصور الذاتي (6-DOF Spin, μ & Inertia Parameter — Eqs. 11-7–11-12)',
        tex: String.raw`\mu = \frac{m}{\rho\,S\,b} \quad,\quad \text{IP} = \frac{I_{xx} - I_{yy}}{m\,b^2} \quad,\quad \dot{\hat{p}} = \frac{V_\infty^2}{2\mu k_x^2}\mathbf{C}_L + \frac{I_{yy}-I_{zz}}{I_{xx}}\hat{q}\hat{r} + \frac{I_{xz}}{I_{xx}}(\dot{\hat{r}}+\hat{p}\hat{q}) - \frac{1}{I_{xx}}(\hat{q}h_{SRz}-\hat{r}h_{SRy})`,
        vars: [
          { sym: '\\mu', name: 'معامل الكثافة النسبية للطائرة (Relative-Density Factor)', unit: '—' },
          { sym: '\\text{IP}', name: 'معامل القصور الذاتي للتصنيف حسب الجدول 11-2 (Inertia Parameter)', unit: '—' },
          { sym: 'I_{xx}, I_{yy}', name: 'عزم القصور الذاتي للتدحرج والخطران (Roll & Pitch Moments of Inertia)', unit: 'kg·m²' },
          { sym: 'h_{SR}', name: 'الزخم الزاوي الدوار للمحرك والمروحة (Engine Gyroscopic Momentum)', unit: 'kg·m²/s' },
        ],
        note: 'كلما ارتفع معامل الكثافة النسبية μ (طائرة أثقل أو ارتفاع أعلى)، احتاجت الطائرة إلى سلطة أكبر في الدفة والرافعة للتعافي. وهنا نقدّر μ ومعامل القصور (I_xx − I_yy)/(mb²) لحالتك الحالية مع أثر وقود الأجنحة.',
        live: (ctx) => {
          const m = ctx.output.weights.m_tot_kg;
          const rho = ctx.output.atmosphere.rho;
          const S = ctx.config.area_m2;
          const b = ctx.config.span_m;
          const L = ctx.config.fuselage_length_m;
          const mu = m / Math.max(1e-5, rho * S * b);
          // Approximate roll and pitch inertias via Roskam-style radii of gyration (kx ≈ 0.24b + fuel wing fraction, ky ≈ 0.34L)
          const mNonFuel = Math.max(50, m - ctx.config.fuel_mass_kg);
          const ixx = mNonFuel * (0.22 * b) ** 2 + ctx.config.fuel_mass_kg * (0.28 * b) ** 2;
          const iyy = m * (0.32 * L) ** 2;
          const inertiaParam = (ixx - iyy) / (m * b * b);
          const cat =
            inertiaParam < -0.005
              ? 'ثقيل البدن (Fuselage-Heavy: دفة + جنيحات عكس الدوران)'
              : inertiaParam > 0.005
                ? 'ثقيل الجناح (Wing-Heavy: رافعة لأسفل ثم دفة)'
                : 'متعادل الأحمال (Zero-Loaded: دفة عكس الدوران ثم رافعة لأسفل)';
          return {
            substitution: String.raw`\mu = \frac{${fmt(m, 0)}}{${fmt(rho, 3)}\times ${fmt(S, 1)}\times ${fmt(b, 1)}} = ${fmt(mu, 1)}\quad,\quad \frac{I_{xx}-I_{yy}}{mb^2} = ${fmt(inertiaParam, 4)}`,
            rows: [
              { label: 'معامل الكثافة النسبية (Relative-Density μ)', sym: '\\mu', value: fmt(mu, 1), unit: '—', accent: mu > 25 ? 'warn' : 'lift' },
              { label: 'عزم قصور التدحرج التقديري (Roll Inertia I_xx)', sym: 'I_{xx}', value: fmtInt(ixx), unit: 'kg·m²', accent: 'accent' },
              { label: 'عزم قصور الخطران التقديري (Pitch Inertia I_yy)', sym: 'I_{yy}', value: fmtInt(iyy), unit: 'kg·m²', accent: 'weight' },
              { label: 'معامل القصور الذاتي (Inertia Parameter)', sym: '\\text{IP}', value: fmt(inertiaParam, 4), unit: '—', accent: Math.abs(inertiaParam) <= 0.005 ? 'thrust' : 'warn' },
              { label: 'استراتيجية التعافي (Table 11-2)', value: cat, unit: '', accent: 'lift' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // SECTION 11.3
    // =========================================================================
    {
      type: 'heading',
      text: '11.3 مزايا وعيوب تكوينات الذيل وإرشادات الاختيار (Tail Configurations & Design Guidelines)',
      sub: 'تحليل شامل لاثني عشر تكويناً من الذيل التقليدي (Conventional) وT-Tail وV-Tail حتى الثلاثي الأسطح (Three-Surface) والكانارد (Canard)',
    },
    {
      type: 'prose',
      html: '<p>لا يوجد ذيل مثالي لكل الطائرات؛ كل تكوين هندسي يحل مشكلة فيفتح تحدياً في البنية أو الرفرفة (Flutter) أو الانهيار العميق (Deep Stall) أو التعقيد الميكانيكي. وفي <b>القاعدة الذهبية للتصميم</b>، يجب دائماً ترجمة كل عيب إلى رقم حقيقي (مثلاً: إضافة 1 رطل كبح في الرحلة مقابل توفير 150 قدماً من مسافة الإقلاع بفعل تيار المروحة Propwash).</p>',
    },
    {
      type: 'table',
      caption: 'الجدول الشامل لمقارنة تكوينات الذيل (Pros & Cons of All Tail Configurations — Section 11.3)',
      headers: [
        'التكوين (Configuration)',
        'أمثلة حقيقية (Examples)',
        'المزايا الرئيسية (Pros)',
        'العيوب والمخاطر الحرجة (Cons & Risks)',
      ],
      rows: [
        ['1. الذيل التقليدي (Conventional — ~80%)', 'Cessna 172, Cirrus SR22, B-747, A380', 'موثوق، استفادة من تيار المروحة لإقلاع الحقول غير الممهدة، ربط متين بالبدن يقاوم الالتواء والرفرفة، اهتزاز تحذيري قبل الانهيار', 'حجب الدفة في ما بعد الانهيار، يمنع المحركات الخلفية بالبدن، اهتزازات إجهاد وتغير عزم الخطران مع تغير قدرة المروحة'],
        ['2. الذيل الصليبي (Cruciform Tail)', 'B-1B, Falcon Jets, Jetstream, Caravelle', 'يسمح بالمحركات الخلفية، أحمال أخف من T-Tail، يفتح مؤخرة الشحن، جزء سفلي نظيف من الدفة في الدوران المغزلي', 'حمل التوائي وتعزيز أثقل للذيل العمودي، حجب الجزء العلوي من الدفة، يتطلب تقسيم الدفة أو تفريغ الرافعة (Sectored Elevator)'],
        ['3. ذيل حرف T (T-Tail)', 'B-727, King Air 350, PA-38, Learjet/G650', 'الدفة خالية تماماً من أثر HT في الدوران، يلائم المحركات الخلفية، ذراع أطول مع ارتداد VT، أثر اللوح الطرفي يقلص VT، انسيابية NLF', 'الانهيار العميق القاتل (Deep Stall: Javelin, Victor, BAC 1-11, Trident) يتطلب Stick-Shaker/Limiter، التواء عالٍ ورفرفة أبكر وصيانة مرتفعة'],
        ['4. ذيل حرف V / الفراشة (V-Tail / Ruddervators)', 'Beech V35 Bonanza, SF50 Vision, RQ-4, F-117', 'تداخل أقل مع البدن، ميل أقل لانغلاق الدفة، سلطة خطران أعلى لأن مركز الضغط فوق البدن (M = F_V·a + F_H·b)، سطحان فقط للتصنيع', 'يحتاج خلاط تحكم (Control Mixer)، تدحرج معاكس (Adverse Roll خارج الدوران)، ضعف إخماد Dutch Roll، مساحة أكبر بسبب Dihedral'],
        ['5–7. ذيل V المقلوب / Y / Y المقلوب', 'Predator, Mini IMP, Lear Fan, F-4 Phantom', 'V المقلوب يمنح تدحرجاً مواتياً (Proverse Roll داخل الدوران)؛ Y يحسّن الاستقرار الاتجاهي؛ Y المقلوب يحسّن التعافي من الانهيار', 'قرب الأطراف من الأرض يحدّ زاوية الدوران عند الإقلاع والهبوط (Rotation & Flare Clearance) ويتطلب عجلات أطول'],
        ['8–10. ذيل H و A وذيل البوم المزدوج (U / Inverted U)', 'A-10, Lockheed 14, P-38, Cessna 337, OV-10', 'سقف ارتفاع منخفض، تكرار عسكري واستقرار عند تعطل محرك (OEI Propwash)، أذرع البوم تحمي المشاة من المراوح الدافعة', 'خفض سرعة الرفرفة لثقل الأطراف (حادثة Lockheed 14)، تحكم مزدوج بالدفة، كبح تداخلي أعلى'],
        ['11. ثلاثي الأسطح (Three-Surface)', 'Piaggio P180 Avanti (402 KTAS), Su-33', 'الأسطح الثلاثة تساهم في الرفع، كبح الموازنة (Trim Drag) يقترب نظرياً من الصفر، جناح رئيسي أصغر وأخف', 'تكلفة أعلى، كبح تداخلي، 3 نقاط تثبيت، تيار هابط من الجناح الأمامي على الجناح/المحرك، تعقيد ربط القلابات'],
        ['12. الكانارد (Canard)', 'Wright Flyer, VariEze, LongEze, Starship', 'حماية من انهيار الجناح الرئيسي عند التباطؤ 1 kt/s، رفع موازنة موجب لأعلى في الرحلة', 'مسافة إقلاع وهبوط أطول لأن الجناح لا يصل C_Lmax، ذراع ذيل قصير، استقرار اتجاهي أضعف، انخفاض أنف عنيف أو حجب للرؤية'],
      ],
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'تحذير تصميمي من مقارنة النفق الرقمي (الشكل 11-36) والانهيار العميق في الأجنحة المرتدة (الأشكال 11-37 إلى 11-39)',
      html: '<p>أثبتت المقارنة العادلة عند نفس C<sub>L</sub> = 0.5 وهامش ساكن SM = 0.20 (الشكل 11-36) أن <b>الذيل التقليدي حقق أعلى كفاءة (C<sub>L</sub>/C<sub>D</sub> = 15.0)</b> مقابل <b>14.4 لثلاثي الأسطح</b> و<b>13.1 للكانارد</b> قبل التهذيب الهندسي الشاق! السبب أن التيار الهابط للكانارد (Canard Downwash) يُضعف رفع وسط الجناح الرئيسي ويستلزم زاوية انحراف δ<sub>e</sub> = +13.81° مقابل −1.13° فقط للذيل التقليدي. كما تؤكد خرائط NASA TR-1339 وTM-X-26 أن الأجنحة المرتدة للخلف ذات نسبة الاستطالة الكبيرة تحتاج تجنب المنطقتين A وB خلف الجناح وإلا واجهت ميلاً لرفع الأنف عند الانهيار (Pitch-Up) والانهيار العميق.</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-vtail-authority',
        title: 'سلطة الذيل حرف V والتحويل الهندسي (V-Tail Equivalent Area & Pitch Authority — Sec. 11.3.4)',
        tex: String.raw`S_{V\text{-tail}} = S_{HT} + S_{VT} \quad,\quad \Gamma_V = \arctan\sqrt{\frac{S_{VT}}{S_{HT}}} \quad,\quad M = F_V\,a + F_H\,b`,
        vars: [
          { sym: 'S_{V\\text{-tail}}', name: 'المساحة الكلية للذيل حرف V المكافئ (Equivalent V-Tail Planform)', unit: 'm²' },
          { sym: '\\Gamma_V', name: 'زاوية الانحراف الثنائي للذيل (Required V-Tail Dihedral Angle)', unit: 'deg' },
          { sym: 'M', name: 'عزم الخطران المتولد (V-Tail Pitch Moment around CG)', unit: 'N·m' },
        ],
        note: 'ميزة الذيل حرف V أن مركز ضغطه يرتفع فوق البدن فتضيف مركبة القوة الأفقية F_H·b إلى عزم الخطران؛ لكن المسقط الفعال للرفع يضرب في cos(Γ_V) للخطران وsin(Γ_V) للانعراج، وتبقى مشكلة التدحرج المعاكس (Adverse Roll) قائمة.',
        live: (ctx) => {
          const sht = ctx.config.h_area_m2;
          const svt = ctx.config.v_area_m2;
          const svTotal = sht + svt;
          const gammaRad = Math.atan(Math.sqrt(svt / Math.max(0.05, sht)));
          const gammaDeg = (gammaRad * 180) / Math.PI;
          const pitchEff = Math.cos(gammaRad) * 100;
          const yawEff = Math.sin(gammaRad) * 100;
          return {
            substitution: String.raw`S_{V\text{-tail}}=${fmt(sht, 2)}+${fmt(svt, 2)}=${fmt(svTotal, 2)}\ \text{m}^2 \quad,\quad \Gamma_V=\arctan\sqrt{\frac{${fmt(svt, 2)}}{${fmt(sht, 2)}}}=${fmt(gammaDeg, 1)}^\circ`,
            rows: [
              { label: 'المساحة المكافئة للذيل V (Total V-Tail Area)', sym: 'S_{V\\text{-tail}}', value: fmt(svTotal, 2), unit: 'm²', accent: 'lift' },
              { label: 'زاوية الانحراف الثنائي المثلى (Optimal Dihedral Γ_V)', sym: '\\Gamma_V', value: fmt(gammaDeg, 1), unit: 'deg', accent: 'accent' },
              { label: 'فاعلية الرفع/الخطران (Pitch Projection cos Γ_V)', sym: '\\cos\\Gamma_V', value: fmt(pitchEff, 1), unit: '%', accent: 'thrust' },
              { label: 'فاعلية الانعراج (Yaw Projection sin Γ_V)', sym: '\\sin\\Gamma_V', value: fmt(yawEff, 1), unit: '%', accent: 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'heading',
      text: 'مختبر 2: مركز الثقل وسلطة الذيل عند زوايا الهجوم الحرجة (CG Location & High-AOA Pitch Lab)',
      sub: 'حرك مركز الثقل x_CG للأمام والخلف، وارفع زاوية الهجوم α لتتأكد من بقاء الهامش الساكن ضمن حدود الأمان',
    },
    {
      type: 'lab',
      title: 'اختبار متطلبي مركز الثقل الأمامي والخلفي (Forward/Aft CG & High-AOA Trim Lab)',
      intro: 'مركز الثقل الخلفي يقلّص الهامش الساكن ويُفاقم الانهيار العميق والدوران المغزلي؛ بينما يتطلب المركز الأمامي سلطة ذيل أكبر لخفض السرعة.',
      params: [
        { key: 'x_cg_m', label: 'موقع مركز الثقل (CG Position)', symbol: 'x_{CG}', unit: 'm', min: 1.5, max: 4.0, step: 0.02, decimals: 2 },
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: '\\alpha', unit: 'deg', min: -4, max: 18, step: 0.5, decimals: 1 },
        { key: 'airspeed_ms', label: 'سرعة الطيران (Airspeed)', symbol: 'V', unit: 'm/s', min: 25, max: 120, step: 1, decimals: 0 },
        { key: 'h_arm_m', label: 'ذراع الذيل الأفقي (HT Arm)', symbol: 'l_{HT}', unit: 'm', min: 2.0, max: 9.5, step: 0.05, decimals: 2 },
      ],
      note: 'إذا تحوّل الهامش الساكن SM إلى سالب، تصبح الطائرة غير مستقرة طولياً فوراً في الحلّال.',
    },
    {
      type: 'chart',
      chart: 'dragPolar',
      title: 'القطب الأيروديناميكي وتحولات الكبح عند تغير زاوية الهجوم (Drag Polar Response)',
      caption: 'قارن زيادة الكبح عند الاقتراب البطيء مقابل الرحلة السريعة.',
    },

    // =========================================================================
    // SECTION 11.4
    // =========================================================================
    {
      type: 'heading',
      text: '11.4 طرق التحجيم الأولي للذيل وتقليل المساحة المبتلّة (Initial Tail Sizing Methods)',
      sub: 'قاعدة البيانات المرجعية (Tables 11-4 & 11-5)، النقطة المحايدة (Eq. 11-13)، والطرق الأربعة المثلى (Eqs. 11-14 إلى 11-35)',
    },
    {
      type: 'prose',
      html: '<p>تنشأ الحصة العظمى من كبح الطائرة من الاحتكاك السطحي (Skin Friction)، الذي يتناسب مباشرةً مع <b>المساحة المبتلّة (Wetted Area, S<sub>wet</sub>)</b>. إذا جعلنا ذراع الذيل l<sub>T</sub> أطول، صغرت مساحتا الذيل S<sub>HT</sub> وS<sub>VT</sub> ولكن زادت المساحة المبتلّة للبدن الخلفي S<sub>wet,FUS</sub>؛ وإذا قصّرنا الذراع، تضخمت مساحتا الذيل وقفز الكبح والوزن! يقدّم هذا القسم أربع طرق اشتقاقية دقيقة (منها حل البدن المرن المتقلص Tadpole Fuselage بالتكامل العددي) لإيجاد الذراع الأمثل الذي يجعل المشتقة <b>dS<sub>wet</sub>/dl<sub>T</sub> = 0</b>.</p>',
    },
    {
      type: 'table',
      caption: 'الجدول 11-4 و11-5: القيم التاريخية الموصى بها لحجوم الذيل (Recommended & Measured Tail Volumes)',
      headers: [
        'فئة الطائرة (Aircraft Class)',
        'V_HT (الجدول 11-4)',
        'V_VT (الجدول 11-4)',
        'متوسط العيّنة المقاسة ونطاقها (Table 11-5: AR_W, V_HT, V_VT)',
      ],
      rows: [
        ['الطائرات الشراعية (Sailplanes)', '0.50', '0.020', 'AR_W ≈ 19.81 | V_HT = 0.456–0.766 (avg 0.565) | V_VT = 0.0095–0.0192'],
        ['الطيران العام — محرك مكبسي واحد (GA Single-Piston)', '0.70', '0.040', 'AR_W ≈ 7.84 (C172: 7.45) | V_HT avg 0.640 (C172: 0.761) | V_VT avg 0.0383'],
        ['الطيران العام — بهلوانية (GA Aerobatic)', '0.58', '0.062', 'AR_W ≈ 6.10 (Extra 300: 5.41) | V_HT avg 0.578 | V_VT avg 0.0617'],
        ['الطيران العام — توربوبروب واحد (GA Single-Turboprop)', '0.82', '0.062', 'AR_W ≈ 8.33 (PC-12: 10.24) | V_HT = 0.592–0.992 | V_VT = 0.033–0.100'],
        ['الطيران العام — ثنائي المحرك المكبسي (GA Multi-Piston)', '0.80', '0.070', 'AR_W ≈ 8.04 | V_HT avg 0.715 | V_VT avg 0.0488 (للتعامل مع تعطل محرك OEI)'],
        ['توربوبروب متعدد المحركات (Multi-Engine Turboprop)', '0.90', '0.080', 'AR_W ≈ 10.46 (Q400: 12.81) | V_HT avg 1.070 | V_VT avg 0.0780'],
        ['نفاثات رجال الأعمال (Business Jets)', '0.70', '0.050', 'AR_W ≈ 6.96 (G550: 7.26) | V_HT avg 0.675 | V_VT avg 0.0471'],
        ['نفاثات النقل التجاري (Commercial Jet Transports)', '1.00', '0.090', 'AR_W ≈ 8.45 (A340: 13.53) | V_HT avg 0.969 | V_VT avg 0.0717'],
        ['المقاتلات النفاثة / طائرات التدريب النفاثة', '0.40 / 0.70', '0.070 / 0.060', 'طائرات تدريب نفاثة V_HT ≈ 0.70 و V_VT ≈ 0.060 (تطبيق تمرين 1)'],
      ],
    },
    {
      type: 'equation',
      block: {
        id: 'eq-neutral-point-vht',
        title: 'المعادلة 11-13 والشكل 11-40: النقطة المحايدة الثابتة العصا مقابل V_HT (Stick-Fixed Neutral Point)',
        tex: String.raw`h_n = -0.0852\,V_{HT}^2 + 0.544\,V_{HT} + 0.2155 \quad,\quad V_{HT} = 3.193 - 3.426\sqrt{1.084 - h_n}`,
        vars: [
          { sym: 'h_n', name: 'النقطة المحايدة اللا بُعدية نسبةً إلى c_MGC (Stick-Fixed Neutral Point x_n/c_MGC)', unit: '—' },
          { sym: 'V_{HT}', name: 'حجم الذيل الأفقي المطلوب (Required HT Volume Coefficient)', unit: '—' },
          { sym: 'h_{n,\\text{with fus}}', name: 'تقدير النقطة المحايدة بعد إزاحة البدن (−0.07 تقريباً)', unit: '—' },
        ],
        note: 'عندما تتجاوز نسبة الاستطالة AR > 4، يكاد موقع النقطة المحايدة h_n لا يعتمد على AR ويصبح دالة شبه خالصة في V_HT. ويُزيح البدن النقطة المحايدة للأمام بنحو 0.05 إلى 0.10 من الوتر.',
        live: (ctx) => {
          const S = ctx.config.area_m2;
          const mac = ctx.output.wing.mac;
          const vht = (ctx.config.h_arm_m * ctx.config.h_area_m2) / Math.max(1e-5, mac * S);
          const hnWingHt = -0.0852 * vht * vht + 0.544 * vht + 0.2155;
          const hnWithFus = hnWingHt - 0.075;
          const vhtForTargetHn50 = 3.193 - 3.426 * Math.sqrt(Math.max(0.01, 1.084 - 0.5));
          const npSolverMac = (ctx.output.x_np_m - ctx.config.x_le_root_m) / Math.max(1e-5, mac);
          return {
            substitution: String.raw`V_{HT}=${fmt(vht, 3)} \Rightarrow h_{n,\text{wing+HT}}=${fmt(hnWingHt, 3)} \xrightarrow{\text{fuselage }-0.075} h_n \approx ${fmt(hnWithFus, 3)}`,
            rows: [
              { label: 'النقطة المحايدة جناح+ذيل (Eq. Fig. 11-40)', sym: 'h_{n,w+t}', value: fmt(hnWingHt, 3), unit: 'MAC', accent: 'lift' },
              { label: 'النقطة المحايدة بعد أثر البدن (−0.075)', sym: 'h_{n,\\text{fus}}', value: fmt(hnWithFus, 3), unit: 'MAC', accent: 'thrust' },
              { label: 'النقطة المحايدة من الحلّال VLM (Solver x_NP/MAC)', sym: 'h_{n,\\text{VLM}}', value: fmt(npSolverMac, 3), unit: 'MAC', accent: 'accent' },
              { label: 'V_HT المطلوب لهدف h_n = 0.50 (Eq. 11-13)', sym: 'V_{HT}(0.50)', value: fmt(vhtForTargetHn50, 3), unit: '—', accent: 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-tail-opt-ht-vt',
        title: 'المعادلات 11-26 و11-27 و11-28: ذراع الذيل الأمثل لأقل مساحة مبتلّة (Methods 1, 2 & 3 + Twin Boom)',
        tex: String.raw`l_{HT}=\sqrt{\frac{2V_{HT}S c_{MGC}}{\pi(R_1+R_2)}} \quad,\quad l_{VT}=\sqrt{\frac{2V_{VT}S b}{\pi(R_1+R_2)}} \quad,\quad l_T=\sqrt{\frac{2S(V_{HT}c_{MGC}+V_{VT}b)}{\pi(R_1+R_2)}}`,
        vars: [
          { sym: 'l_{HT}, l_{VT}', name: 'الذراع الأمثل لطريقة 1 (HT فقط) وطريقة 2 (VT فقط)', unit: 'm' },
          { sym: 'l_T', name: 'الذراع الأمثل المشترك لطريقة 3 (Method 3: HT + VT معاً)', unit: 'm' },
          { sym: 'R_1, R_2', name: 'نصفا قطر البدن الخلفي عند ربع وتر الجناح وعند الذيل (Frustum Radii)', unit: 'm' },
        ],
        note: 'ملاحظة مهمة (الأمثلة 11-1 إلى 11-4): لطائرة Cessna 172 تعطي الطريقة 1 (12.76 ft) والطريقة 2 (8.18 ft) قيماً أقصر، بينما تقترب الطريقة 3 المشتركة (15.2 ft) بدقة مذهلة من الذراع الحقيقي (15.5 ft)! أما في تكوين البوم المزدوج (Twin Tail Boom — مثال 11-4) فيُحذف الرقم 2 من البسط لأن لدينا أنبوبَي ذيل.',
        live: (ctx) => {
          const S = ctx.config.area_m2;
          const b = ctx.config.span_m;
          const mac = ctx.output.wing.mac;
          const R1 = ctx.config.fuselage_diameter_m / 2;
          const R2 = Math.max(0.1, 0.25 * R1); // tapered aft fuselage tip radius
          const vht = (ctx.config.h_arm_m * ctx.config.h_area_m2) / Math.max(1e-5, mac * S);
          const vvt = (ctx.config.h_arm_m * ctx.config.v_area_m2) / Math.max(1e-5, b * S);
          const denom = Math.PI * (R1 + R2);
          const l1 = Math.sqrt((2 * vht * S * mac) / denom);
          const l2 = Math.sqrt((2 * vvt * S * b) / denom);
          const l3 = Math.sqrt((2 * S * (vht * mac + vvt * b)) / denom);
          const lTwin = Math.sqrt((S * (vht * mac + vvt * b)) / denom);
          const swetAt = (l: number) =>
            Math.PI * (R1 + R2) * l + (2 * vht * S * mac) / l + (2 * vvt * S * b) / l;
          const sWetOpt = swetAt(l3);
          const sWetCur = swetAt(ctx.config.h_arm_m);
          return {
            substitution: String.raw`l_T = \sqrt{\frac{2(${fmt(S, 2)})(${fmt(vht, 3)}\cdot ${fmt(mac, 2)} + ${fmt(vvt, 4)}\cdot ${fmt(b, 1)})}{\pi(${fmt(R1, 2)}+${fmt(R2, 2)})}} = ${fmt(l3, 2)}\ \text{m}`,
            rows: [
              { label: 'طريقة 1 — أفقي فقط (Method 1: l_HT)', sym: 'l_{HT}', value: fmt(l1, 2), unit: 'm', accent: 'lift' },
              { label: 'طريقة 2 — عمودي فقط (Method 2: l_VT)', sym: 'l_{VT}', value: fmt(l2, 2), unit: 'm', accent: 'warn' },
              { label: 'طريقة 3 — مثلى مشتركة (Method 3: Optimal l_T)', sym: 'l_T', value: fmt(l3, 2), unit: 'm', accent: 'thrust' },
              { label: 'تكوين البوم المزدوج (Twin Boom Ex. 11-4)', sym: 'l_{T,\\text{boom}}', value: fmt(lTwin, 2), unit: 'm', accent: 'accent' },
              { label: 'أقل مساحة مبتلّة ممكنة مقابل الحالية (S_wet opt vs cur)', sym: 'S_{\\text{wet}}', value: `${fmt(sWetOpt, 2)} مقابل ${fmt(sWetCur, 2)}`, unit: 'm²', accent: Math.abs(sWetCur - sWetOpt) < 0.3 ? 'thrust' : 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-tadpole-spline',
        title: 'المعادلات 11-31 إلى 11-35: الطريقة 4 للبدن المنحني (Tadpole Fuselage Quadratic Spline & Frustum Sum)',
        tex: String.raw`y(x) = \left(\frac{R_1 - R_2 + l_T\tan\theta_2}{l_T^2}\right)x^2 + \left(\frac{2R_2 - 2R_1 - l_T\tan\theta_2}{l_T}\right)x + R_1 \quad,\quad S_{\text{wet,FUS}} \approx 2\pi\sum_{i=1}^{N-1}\left(\frac{Y_i+Y_{i+1}}{2}\right)\Delta L`,
        vars: [
          { sym: 'y(x)', name: 'منحنى نصف قطر البدن التربيعي من المقصورة إلى الذيل (Mode 2 Spline)', unit: 'm' },
          { sym: '\\theta_2', name: 'زاوية ميل البدن عند الذيل (0° لمحاذة أفقية تامة عند HT)', unit: 'deg' },
          { sym: '\\Delta L', name: 'طول الشريحة المائلة √(ΔX² + ΔY²) في التكامل العددي (N=100)', unit: 'm' },
        ],
        note: 'مثال 11-5 في الكتاب: تحوّل بدن Cessna 172 إلى شكل شرغوف (Tadpole) بخفض سريع وراء المقصورة (θ_2 = 0°) يقلّل المساحة المبتلّة إلى أدنى قيمة عند l_T ≈ 16 ft (≈ 4.88 m) بشرط ألا يضيّق الحجم على مقاعد الركاب الخلفية!',
        live: (ctx) => {
          const S = ctx.config.area_m2;
          const b = ctx.config.span_m;
          const mac = ctx.output.wing.mac;
          const R1 = ctx.config.fuselage_diameter_m / 2;
          const R2 = Math.max(0.08, 0.25 * R1);
          const lt = ctx.config.h_arm_m;
          const theta2 = 0; // Mode 2 horizontal tangent at HT
          const a = (R1 - R2 + lt * Math.tan(theta2)) / (lt * lt);
          const bCoef = (2 * R2 - 2 * R1 - lt * Math.tan(theta2)) / lt;
          const c = R1;
          const N = 100;
          const dx = lt / N;
          let swetTadpoleFus = 0;
          let yPrev = R1;
          for (let i = 1; i <= N; i++) {
            const x = i * dx;
            const yCurr = a * x * x + bCoef * x + c;
            const dy = yCurr - yPrev;
            const dL = Math.sqrt(dx * dx + dy * dy);
            swetTadpoleFus += Math.PI * (yPrev + yCurr) * dL;
            yPrev = yCurr;
          }
          const swetConeFus = Math.PI * (R1 + R2) * lt;
          const swetTails = 2 * (ctx.config.h_area_m2 + ctx.config.v_area_m2);
          const totalTadpole = swetTadpoleFus + swetTails;
          const totalCone = swetConeFus + swetTails;
          const fusSavingPct = ((swetConeFus - swetTadpoleFus) / Math.max(1e-5, swetConeFus)) * 100;
          const vht = (lt * ctx.config.h_area_m2) / Math.max(1e-5, mac * S);
          const vvt = (lt * ctx.config.v_area_m2) / Math.max(1e-5, b * S);
          return {
            substitution: String.raw`S_{\text{wet,FUS,tadpole}}=${fmt(swetTadpoleFus, 2)}\ \text{m}^2 \quad vs \quad S_{\text{wet,FUS,cone}}=${fmt(swetConeFus, 2)}\ \text{m}^2\ (\text{V}_{HT}=${fmt(vht, 2)},\ V_{VT}=${fmt(vvt, 3)})`,
            rows: [
              { label: 'مبتل البدن المخروطي المستقيم (Linear Frustum)', sym: 'S_{\\text{fus,cone}}', value: fmt(swetConeFus, 2), unit: 'm²', accent: 'warn' },
              { label: 'مبتل بدن الشرغوف بالتكامل (Tadpole Mode 2, N=100)', sym: 'S_{\\text{fus,tad}}', value: fmt(swetTadpoleFus, 2), unit: 'm²', accent: 'thrust' },
              { label: 'وفر المساحة المبتلّة للبدن الخلفي (Fuselage Saving)', value: `${fusSavingPct >= 0 ? '−' : '+'}${fmt(Math.abs(fusSavingPct), 1)}`, unit: '%', accent: fusSavingPct > 0 ? 'lift' : 'warn' },
              { label: 'المبتل الإجمالي للذيل + البدن (Total Tail+Boom S_wet)', sym: 'S_{\\text{wet,tot}}', value: `${fmt(totalTadpole, 2)} (مقارنة بـ ${fmt(totalCone, 2)})`, unit: 'm²', accent: 'accent' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-trainer-exercise-1',
        title: 'حل تمرين الفصل (Exercise 1 — Military Jet Trainer Tail Sizing Verification)',
        tex: String.raw`c_{MGC} = \frac{2}{3}c_r\frac{1+\lambda+\lambda^2}{1+\lambda} \quad,\quad S_{HT}=\frac{V_{HT}\,S\,c_{MGC}}{l_T} \quad,\quad c_{r,HT}=\frac{2\,S_{HT}}{b_{HT}(1+\lambda_{HT})}`,
        vars: [
          { sym: 'c_{MGC}', name: 'متوسط الوتر الهندسي لجناح المدربة (S=180 ft², AR=5.9, λ=0.5)', unit: 'ft' },
          { sym: 'l_T', name: 'ذراع الذيل الأمثل بالطريقة 3 (مع R_1=1.5 ft, R_2=0.5 ft)', unit: 'ft' },
          { sym: 'b_{HT}, c_{r,HT}, c_{t,HT}', name: 'باع وجذر وطرف الذيل الأفقي لـ AR_HT=4 وλ_HT=0.5', unit: 'ft' },
        ],
        note: 'يتحقق هنا حسابياً من مسألة التدريب النفاثة في نهاية الفصل (W0=20,000 lbf, V_HT=0.70, V_VT=0.06 حسب الجدول 11-4) ويعرض التطابق مع الحل المرجعي: l_T = 18.3 ft, b_HT = 12.3 ft, c_rHT = 4.12 ft, c_tHT = 2.06 ft.',
        live: (ctx) => {
          const S_ft2 = 180;
          const AR = 5.9;
          const lam = 0.5;
          const b_ft = Math.sqrt(AR * S_ft2);
          const cr_ft = (2 * S_ft2) / (b_ft * (1 + lam));
          const cmgc_ft = ((2 / 3) * cr_ft * (1 + lam + lam * lam)) / (1 + lam);
          const Vht = 0.7;
          const Vvt = 0.06;
          const R1 = 1.5;
          const R2 = 0.5;
          const lT_ft = Math.sqrt((2 * S_ft2 * (Vht * cmgc_ft + Vvt * b_ft)) / (Math.PI * (R1 + R2)));
          const sHt_ft2 = (Vht * S_ft2 * cmgc_ft) / lT_ft;
          const bHt_ft = Math.sqrt(4.0 * sHt_ft2);
          const crHt_ft = (2 * sHt_ft2) / (bHt_ft * (1 + 0.5));
          const ctHt_ft = 0.5 * crHt_ft;
          // Current live aircraft equivalent HT chord check
          const curChAvg = ctx.config.h_area_m2 / Math.max(0.5, ctx.config.h_span_m);
          return {
            substitution: String.raw`l_T = ${fmt(lT_ft, 1)}\ \text{ft},\quad b_{HT} = ${fmt(bHt_ft, 1)}\ \text{ft},\quad c_{r,HT} = ${fmt(crHt_ft, 2)}\ \text{ft},\quad c_{t,HT} = ${fmt(ctHt_ft, 2)}\ \text{ft}`,
            rows: [
              { label: 'تمرين 1: ذراع الذيل الأمثل (Optimal Tail Arm l_T)', sym: 'l_{T,\\text{ex}}', value: `${fmt(lT_ft, 2)} ft (${fmt(lT_ft * 0.3048, 2)} m)`, unit: '', accent: 'thrust' },
              { label: 'تمرين 1: باع الذيل الأفقي (b_HT)', sym: 'b_{HT,\\text{ex}}', value: `${fmt(bHt_ft, 2)} ft (${fmt(bHt_ft * 0.3048, 2)} m)`, unit: '', accent: 'lift' },
              { label: 'تمرين 1: وتر الجذر والطرف (c_rHT / c_tHT)', sym: 'c_{r,t}', value: `${fmt(crHt_ft, 2)} / ${fmt(ctHt_ft, 2)} ft`, unit: '', accent: 'accent' },
              { label: 'طائرتك الحالية: متوسط وتر الذيل الأفقي (Live c_avg,HT)', sym: 'c_{HT}', value: fmt(curChAvg, 3), unit: 'm', accent: 'warn' },
            ],
          };
        },
      },
    },

    // Labs 3 & 4
    {
      type: 'heading',
      text: 'مختبر 3 و4: مقاومة البدن والقصور في الدوران ومواءمة المسقط (Fuselage Wetted Area & Planform Labs)',
      sub: 'تحقق من أثر طول البدن وقطره وباع الجناح على معاملات الدوران والمساحة المبتلّة',
    },
    {
      type: 'lab',
      title: 'مختبر أبعاد البدن والكتلة في الدوران والمساحة المبتلّة (Fuselage & Inertia Trade-Off Lab)',
      intro: 'زيادة قطر البدن R_1 ترفع المساحة المبتلّة للبدن الخلفي وتُقصّر الذراع الأمثل l_T في المعادلة 11-28، بينما تزيد كتلة الوقود في الجناح I_xx.',
      params: [
        { key: 'fuselage_length_m', label: 'طول البدن (Fuselage Length)', symbol: 'L_f', unit: 'm', min: 5.0, max: 15.0, step: 0.1, decimals: 1 },
        { key: 'fuselage_diameter_m', label: 'قطر البدن (Fuselage Diameter)', symbol: 'D_f', unit: 'm', min: 0.6, max: 2.5, step: 0.05, decimals: 2 },
        { key: 'span_m', label: 'باع الجناح (Wingspan)', symbol: 'b', unit: 'm', min: 7.0, max: 20.0, step: 0.2, decimals: 1 },
        { key: 'fuel_mass_kg', label: 'كتلة الوقود بالأجنحة (Wing Fuel Mass)', symbol: 'm_f', unit: 'kg', min: 20, max: 400, step: 10, decimals: 0 },
      ],
      note: 'راقب كيف يتبدّل تصنيف الطائرة في الجدول 11-2 (ثقيلة البدن مقابل ثقيلة الجناح) عند تحريك باع الجناح وكتلة الوقود!',
    },
    {
      type: 'chart',
      chart: 'power',
      title: 'منحنى القدرة المطلوبة والمتاحة (Power Required vs Power Available)',
      caption: 'ترجمة زيادة المساحة المبتلّة أو الكبح إلى قدرة مطلوبة إضافية ومعدل صعود.',
    },
    {
      type: 'lab',
      title: 'مختبر مواءمة الجناح والذيل عبر الارتفاع والارتداد (Wing-Tail Planform Matching Lab)',
      intro: 'ارتداد الجناح (Λ_c/4) يقرّب الطائرة من مخاطر pitch-up (الشكل 11-38)، بينما الارتفاع يرفع معامل الكثافة النسبية μ في الدوران المغزلي.',
      params: [
        { key: 'area_m2', label: 'مساحة الجناح (Wing Area)', symbol: 'S', unit: 'm²', min: 8.0, max: 35.0, step: 0.2, decimals: 1 },
        { key: 'taper_ratio', label: 'استدقاق الجناح (Taper Ratio)', symbol: '\\lambda', unit: '—', min: 0.25, max: 1.0, step: 0.05, decimals: 2 },
        { key: 'sweep_qc_deg', label: 'زاوية الارتداد (Quarter-Chord Sweep)', symbol: '\\Lambda_{c/4}', unit: 'deg', min: -10, max: 40, step: 1, decimals: 0 },
        { key: 'altitude_m', label: 'الارتفاع (Altitude)', symbol: 'h', unit: 'm', min: 0, max: 9000, step: 150, decimals: 0 },
      ],
    },
    {
      type: 'chart',
      chart: 'wingPlanform',
      title: 'المسقط الهندسي للجناح المرجعي أمام الذيل (Reference Wing Planform)',
      caption: 'قارن أبعاد الجناح المرجعية (S, b, c_MGC) التي تغذّي معادلات حجم الذيل مباشرة.',
    },

    // =========================================================================
    // QUIZZES
    // =========================================================================
    {
      type: 'heading',
      text: 'اختبارات الفهم الهندسي (Engineering Comprehension Checks)',
      sub: 'أربعة أسئلة تطبيقيّة تغطي انغلاق الدفة، الدوران المغزلي، تكوينات الذيل، والتحجيم الأمثل',
    },
    {
      type: 'quiz',
      question: 'ما الدور الفيزيائي الدقيق للزعنفة الظهرية (Dorsal Fin) عند زوايا الانعراج الكبيرة (High β)؟',
      options: [
        'إلغاء عزم الخطران الموجب عند زاوية هجوم 32° ومنع الانهيار العميق (Deep Stall)',
        'تقسيم الذيل العمودي إلى جزأين منخفضَي نسبة الاستطالة مما يؤخّر الانهيار الاتجاهي ويمنع انغلاق الدفة (Rudder Lock)',
        'زيادة تدفق تيار المروحة فوق الذيل الأفقي لتسريع رفع العجلة الأمامية',
        'استبدال الجنيحات لتحقيق استقرار التدحرج الهولندي بدون ذيل أفقي',
      ],
      answer: 1,
      explain: 'تقسم الزعنفة الظهرية الذيل العمودي إلى سطحين منخفضي AR يقاومان الانهيار حتى زوايا انعراج أكبر، مما يمنع انقلاب عزم الدفة وقفلها ضد المصدّات (Rudder Lock). أما منع الانهيار العميق عند 32° فهو وظيفة الزعنفة البطنية (Ventral Fin).',
    },
    {
      type: 'quiz',
      question: 'لطائرة تتوزع كتلتها أساساً في الأجنحة (Wing-Heavy Loaded: (I_xx − I_yy)/(mb²) > +0.005) ودخلت في دوران مغزلي (Spin)، ما تسلسل أوامر التعافي الأساسي حسب الجدول 11-2؟',
      options: [
        'الجنيحات والدفة عكس الدوران مع ترك الرافعة مسحوبة للخلف',
        'دفع الرافعة لأسفل أولاً (Elevator Down) ثم الدفة عكس الدوران (Rudder Against Rotation)',
        'فتح القلابات للدرجة القصوى لتسريع الدوران وإيقافه',
        'استخدام الجنيحات ضد الدوران لتسطيح مسار السقوط',
      ],
      answer: 1,
      explain: 'وفق الجدول 11-2، في الطائرات ثقيلة الجناح يكون دفع الرافعة لأسفل هو الأمر الأولي يليه تطبيق الدفة عكس الدوران؛ بينما في الطائرات متعادلة الأحمال (Zero-Loaded) تبدأ الدفة ثم الرافعة، مع تجنب سحب القلابات أو تحريك الجنيحات ضد الدوران.',
    },
    {
      type: 'quiz',
      question: 'في مقارنة الشكل 11-36 لتكوينات التقليدي والثلاثي الأسطح والكانارد عند نفس C_L = 0.5 وSM = 0.20 بدون تحسين إضافي، أيها حقق أعلى كفاءة (C_L/C_D) ولماذا؟',
      options: [
        'الكانارد (15.0) لأن سطحه الأمامي يرفع الطائرة للأعلى ولا يولد أي كبح',
        'الثلاثي الأسطح (15.0) لأن لديه ثلاثة أسطح تتشارك الحمل',
        'الذيل التقليدي (15.0 مقابل 14.4 للثلاثي و13.1 للكانارد) لأنه تطلب أصغر انحراف موازنة δ_e = −1.13° دون تشويه رفع الجناح الرئيسي بتيار هابط أمامي',
        'تساوت جميعها تماماً عند 14.0',
      ],
      answer: 2,
      explain: 'أظهر التحليل المقارن أن التيار الهابط للكانارد (Canard Downwash) يُنقص معامل الرفع المحلي في وسط الجناح ويفرض انحراف δ_e = +13.81° على الكانارد، بينما احتاج الذيل التقليدي δ_e = −1.13° فقط وحقق أعلى كفاءة 15.0.',
    },
    {
      type: 'quiz',
      question: 'لماذا استنتجت الطريقة 3 (المعادلة 11-28) ذراع ذيل 15.2 ft لطائرة Cessna 172 (مقارنة بالواقع 15.5 ft) بينما قصّرت الطريقتان 1 و2 الذراع كثيراً؟',
      options: [
        'لأن الطريقة 3 تفترض بدناً دون ذيل عمودي نهائياً',
        'لأن الطريقة 3 تُدنّي المساحة المبتلّة الكلية للبدن الخلفي مع السطحين معاً (V_HT·c_MGC + V_VT·b) على افتراض تقارب موقعيهما طولياً',
        'لأن الطريقة 3 تحذف مساحة البدن الخلفي من المشتقة',
        'لأن الطريقة 3 تضرب النتيجة في 2 لطائرات البوم المزدوج',
      ],
      answer: 1,
      explain: 'عندما يكون الذيلان الأفقي والعمودي في نفس الموقع الطولي تقريباً (كما في C172)، فإن زيادة طول الذراع l_T تُقلص كلتا المساحتين S_HT وS_VT معاً؛ ودمج أثريهما في دالة التفاضل dS_wet/dl_T = 0 يعطي الذراع الأمثل بدقة تقارب 98%.',
    },

    // =========================================================================
    // SUMMARY
    // =========================================================================
    {
      type: 'summary',
      points: [
        'تحجيم الذيل يبدأ بالمفاضلة النوعية في مصفوفة القرار ثم الحجوم التاريخية (V_HT ≈ 0.50–1.00, V_VT ≈ 0.02–0.09)، وينتهي باختبار المتطلبات الأربعة عشر وحدود الاستطالة (3 < AR_HT < 5 و 0.9 < AR_VT < 2).',
        'الزعنفة الظهرية (Dorsal Fin) تمنع انغلاق الدفة (Rudder Lock) عند زوايا الانعراج الكبيرة، بينما تمنع الزعنفة البطنية (Ventral Fin) الانهيار العميق وتحسّن إخماد Dutch Roll.',
        'قدرة التعافي من الدوران المغزلي (Spin Recovery) يحكمها معامل الكثافة النسبية μ، ومعامل القصور الذاتي (I_xx − I_yy)/(mb²)، وخلو الدفة من حجب ذيل HT، وطول الذيل الأطول، ورفع القلابات فوراً.',
        'يمثّل الذيل التقليدي المعيار المرجعي (~80% من الطائرات) بأعلى كفاءة ابتدائية؛ بينما تفرض تكوينات T-Tail حذراً صارماً من الانهيار العميق (Deep Stall)، ويضيف V-Tail تدحرجاً معاكساً وخلطاً ميكانيكياً.',
        'تتيح المعادلة 11-13 تقدير النقطة المحايدة h_n من V_HT، وتُقدّم المعادلة 11-28 والتكامل العددي بالطريقة 4 (المعادلتان 11-34 و11-35) ذراع الذيل الأمثل الذي يُدنّي المساحة المبتلّة S_wet وكبح الاحتكاك.',
      ],
    },
  ],
};
