import type { ChapterDefinition } from '../../src/systems/chapterTypes.ts';
import { fmt, fmtInt } from '../../src/systems/chapterTypes.ts';
import { CAST } from '../../src/content/cast.ts';

export const chapter: ChapterDefinition = {
  id: 'chapter-14',
  number: 14,
  part: 'الجزء الخامس · تطبيقات التصميم (Design Applications)',
  partLabel: 'الجزء الخامس · تطبيقات التصميم (Design Applications)',
  kicker: 'الفصل الرابع عشر · نمذجة الدفع للتوربينات الغازية (Thrust Modeling for Gas Turbines)',
  title: 'نمذجة الدفع للتوربينات الغازية (Thrust Modeling for Gas Turbines)',
  subtitle: 'كيف تتحول الطاقة الكيميائية للوقود عبر قوانين حفظ الكتلة وكمية الحركة والطاقة إلى دفعٍ نفاث، وكيف ننمذج أداء محركات المروحة التوربينية والنفاثة والمروحية التوربينية بدقة عبر الارتفاع والماخ بنموذج ماتينغلي (Mattingly Model).',
  readingMinutes: 42,
  objectives: [
    'فهم مفهوم نموذج الدفع (Thrust Model) ومنصات المحركات البرمجية (Engine Decks) وخصائص الموائع الأساسية وقانون الغاز المثالي (Ideal Gas Law) ومعادلات السريان الأيزنتروبي (Isentropic Flow Relations).',
    'تطبيق قوانين الحفظ الثلاثة (Conservation of Mass, Momentum & Energy) في الصيغتين التكاملية والتفاضلية، ومعادلة برنولي للسريان غير الانضغاطي والانضغاطي.',
    'اشتقاق وتطبيق معادلة الدفع العامة (General Thrust Equation, Eq. 14-35) على المحركات النفاثة الصافية (Turbojets) والمروحية التوربينية (Turbofans) والمراوح (Propellers) والصواريخ (Rockets) ونسبة الدفع إلى الوزن (T/W).',
    'تحليل كفاءة استعادة الضغط (Pressure Recovery Efficiency η_prc) والكفاءة الدافعية (Propulsive Efficiency η_prp) والحرارية (Thermal Efficiency η_th) والكلية (Overall Efficiency η_o) وشرط الكفاءة المثلى (V_e = 2V_∞).',
    'تنفيذ نموذج ماتينغلي الكامل (Mattingly Model) ومعامل الخانق/انكسار ثيتا (Throttle Ratio TR & Theta Break) والاستهلاك النوعي للوقود (TSFC) لمحركات Turboprop وTurbojet وLow/High-BPR Turbofan عبر الارتفاع ورقم ماخ.',
  ],
  preset: {
    altitude_m: 3048.0,
    airspeed_ms: 85.0,
    alpha_deg: 1.5,
    max_power_sl_w: 280000,
    prop_efficiency: 0.84,
    payload_mass_kg: 270.0,
    fuel_mass_kg: 160.0,
    bsfc_kg_per_ws: 7.604e-8,
  },
  scene: {
    overlays: { forceVectors: true, axes: true, liftRibbon: false, cgNp: false, vlmPanels: false },
    focus: 'prop',
    cameraPreset: 'perspective',
  },
  blocks: [
    {
      type: 'dialogue',
      scene: 'أمام خريطة منحنيات الدفع مقابل رقم ماخ والارتفاع على شاشة التصميم الأولي — بداية الفصل الرابع عشر',
      lines: [
        {
          who: CAST.junior.name,
          role: CAST.junior.role,
          tone: 'junior',
          text: 'في الفصول السابقة أخذنا قيمة الدفع من كتيب المحرك عند مستوى سطح البحر؛ لكن عند 25,000 قدم وبسرعة Mach 0.45، ألا يتغيّر دفع التوربين الغازي جذرياً مع الضغط والحرارة؟',
        },
        {
          who: CAST.chief.name,
          role: CAST.chief.role,
          tone: 'chief',
          text: 'بالضبط! ولهذا نحتاج إلى "نموذج دفع" (Thrust Model) يأخذ الارتفاع ورقم ماخ ووضع الخانق (Throttle Ratio) ويعيد لنا الدفع الفعلي واستهلاك الوقود. في الصناعة تزوّد الشركات المصنعة المصممين ببرمجيات تُدعى Engine Decks لهذا الغرض.',
        },
        {
          who: CAST.aero.name,
          role: CAST.aero.role,
          tone: 'aero',
          text: 'وسنبدأ أولاً من فيزياء حفظ الكتلة وكمية الحركة والطاقة لاشتقاق معادلة الدفع العامة (General Thrust Equation)، ثم ننتقل إلى نموذج ماتينغلي (Mattingly Model) الذي يعطيك الدفع لأي محرك Turboprop أو Turbojet أو Turbofan ببضع معادلات جبرية دقيقة!',
        },
        {
          who: CAST.cafe.name,
          role: CAST.cafe.role,
          tone: 'cafe',
          text: 'ولا تنسَ درس الكفاءة الدافعية والوقود: دفع المحرك النفاث عند سرعات منخفضة يهدر نصف طاقته الحركية في العادم، ووضع طائرة برحلة بأقل من T/W كافٍ قد يؤدي لكارثة إقلاع مثل مأساة De Havilland Comet 1!',
        },
      ],
    },

    // =========================================================================
    // SECTION 14.1
    // =========================================================================
    {
      type: 'heading',
      text: '14.1 مقدمة وأساسيات ميكانيكا الموائع والديناميكا الحرارية (Fluid Mechanics & Thermodynamics Basics)',
      sub: 'نماذج الدفع (Engine Decks)، خصائص الموائع، قانون الغاز المثالي، السريان الأيزنتروبي (Isentropic Flow)، والمثال 14-1',
    },
    {
      type: 'prose',
      html: '<p>يُشير مصطلح <b>نموذج الدفع (Thrust Model)</b> إلى الصياغة الرياضية المستخدمة للتنبؤ بالدفع التشغيلي لمحركٍ معين مع احتساب أثر <b>الظروف الجوية (Atmospheric Condition)</b> و<b>السرعة الجوية (Airspeed)</b> ووضع القدرة (<b>T-O</b> للإقلاع، <b>MCC</b> لأقصى صعود مستمر، <b>MCR</b> لأقصى طواف مستمر). وتُحوّل المحركات التنفسية للهواء (<b>Air-Breathing Engines</b>) الطاقة الكيميائية في الوقود إلى طاقة حرارية عبر تفاعل طارد للحرارة (Exothermic Reaction) يرفع ضغط الهواء أو حجمه بسرعة لإنتاج شغل ميكانيكي. وفي الصناعة، تُعدّ نماذج الدفع النفاث غالباً كبرمجيات من مصنّع المحرك تُسمّى تاريخياً <b>منصات المحرك (Engine Decks)</b> نسبةً إلى حزم البطاقات المثقبة قديماً، بينما تُبنى نماذج الدفع الأولية في جداول Excel/VBA أو MATLAB أو Python.</p><p>تقوم ميكانيكا الموائع (<b>Fluid Mechanics</b>) — المنقسمة إلى <b>استاتيكا الموائع (Fluid Statics)</b> و<b>ديناميكا الموائع (Fluid Dynamics)</b> — على <b>نموذج الوسط المتصل (Continuum Model)</b> الذي يفترض أن البعد المميز للمسألة <b>δ</b> أكبر بأضعاف كثيرة من <b>متوسط المسار الحر للجزيئات (Mean-Free Path, λ)</b>، أي <b>δ ≫ λ</b>. وتُوصف الموائع بخمسة حقول عددية مكانية وزمانية: الضغط <b>p = lim[dF/dA]</b>، ودرجة الحرارة المرتبطة بطاقة الحركة الجزيئية عبر ثابت بولتزمان <b>T = (2/3) KE_avg / k</b> (حيث k = 1.380649×10⁻²³ J/K)، والكثافة <b>ρ = lim[dm/d∀]</b>، واللزوجة، و<b>سرعة الصوت للغاز الكالوري المثالي (Calorically Perfect Gas)</b>: <b>a = √(γRT)</b> حيث <b>R_air = 286.7 J/(kg·K)</b> و<b>γ = 1.4</b>.</p>',
    },
    {
      type: 'table',
      caption: 'الجدول 14-1 و14-2 و14-3: رموز خصائص الموائع، علاقات الطاقة التقليدية، والعمليات الترموديناميكية الأساسية',
      headers: [
        'المفهوم / العملية (Concept / Process)',
        'الصيغة أو الرمز القياسي (Formula / Symbol)',
        'التحليل الفيزيائي والشروط (Physics & Conditions)',
        'التطبيق في نماذج الدفع (Propulsion Application)',
      ],
      rows: [
        ['الرموز القياسية (Table 14-1)', '∀ (حجم)، T,p,ρ (ساكنة)، T_std,p_std,ρ_std (ISA)، T_0,p_0,ρ_0 (كلية/ركود)', 'الشرطة على ∀ تفرّق الحجم عن السرعة V؛ واللاحقة ∞ للتيار البعيد و0 لركود التدفق', 'تفصل بين ضغط الهواء الساكن وضغط الركود داخل مدخل المحرك.'],
        ['قانون الغاز المثالي (Eq. 14-5)', 'p = ρRT ، p∀ = nR̄T = mRT (R̄ = 8.314 J/K·mol, M_air = 0.029 kg/mol)', 'دمجه Clapeyron (1834) من قوانين بويل وشارل وغاي-لوساك وأفوغادرو', 'يربط الكثافة بالضغط ودرجة الحرارة في كل محطة من المحرك التوربيني.'],
        ['المشتقة الكلية والهيدروستاتيكا (Eqs. 14-6 to 14-11)', 'df = (∂f/∂t)dt + ∇f·dr ، −∇p + ρf_b − ρgk = 0', 'للمائع السائل p = p_0 − ρgz (z&lt;0)؛ وللغلاف الجوي p = p_0(1+κh)^(-g/RT_0κ)', 'تحسب توزيع الضغط في خزانات الوقود المتسارعة (مثال 14-1) والغلاف الجوي.'],
        ['القانون الأول للطاقة الحرارية (Eq. 14-25)', 'ΔU = Q − W (حيث KE = ½mV², PE = mgh, p∀ = mRT)', 'لا تفنى الطاقة ولا تُستحدث؛ في الأديباتي Q = 0 (ΔU = −W)، وفي الأيزنتروبي عملية عكوسية وأديباتية', 'يحكم انضغاط الهواء الأيزنتروبي في المدخل والضاغط وتمدد التوربين.'],
        ['العمليات الأساسية الأربع (Table 14-3)', 'متساوي الحرارة (T=c: ΔU=0)، متساوي الضغط (W=pΔ∀=mRΔT)، متساوي الحجم (W=0, Q=mC_vΔT)', 'تغير الإنتروبيا Δs = mC_p ln(T_2/T_1) تحت ضغط ثابت، وصفر في الأيزنتروبي', 'تمثل مراحل دورة برايتون (Brayton Cycle) للمحركات الغازية.'],
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'المشتقة الكلية والمثال 14-1 ونهجا أويلر ولاغرانج (Example 14-1 & Flow Descriptions)',
      html: '<p>في <b>المثال 14-1 (Example 14-1)</b> لحاوية ماء أبعادها 5×3×3 m (ρ = 1000 kg/m³ عند مستوى البحر 101,325 Pa) تتسارع للأعلى بمقدار a_z = 1g (+9.81 m/s²) ومع تسارعات أفقية a_x = −5.886 m/s² وa_y = −9.81 m/s²: ينحدر السطح الحر وفق معادلة المشتقة الكلية z = 3 − 5.886x − 9.81y وتبلغ قيمة الضغط الأقصى عند الزاوية السفلية (0,0,0) مقدار <b>p_max = 160,185 Pa</b>. ولدراسة الجريان نستخدم إما <b>منهج أويلر (Eulerian Approach)</b> بمراقبة حجم تحكم ثابت في الفضاء (Control Volume, CV) أو <b>منهج لاغرانج (Lagrangian Approach)</b> بمتابعة كتلة المائع المتحركة، مع التفريق بين الجريان المستقر (Steady Flow) وغير المستقر (Unsteady Flow).</p>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-isentropic-stagnation',
        title: 'خصائص السريان الأيزنتروبي وضغط الركود والضغط الديناميكي الانضغاطي (Isentropic Relations — Eqs. 14-4, 14-21 to 14-24)',
        tex: String.raw`a = \sqrt{\gamma R T} \quad,\quad T_0 = T\left(1 + \frac{\gamma-1}{2}M_\infty^2\right) \quad,\quad p_0 = p\left(1 + \frac{\gamma-1}{2}M_\infty^2\right)^{\frac{\gamma}{\gamma-1}} \quad,\quad q_c = p_0 - p`,
        vars: [
          { sym: 'a', name: 'سرعة الصوت المحلية للغاز المثالي (Local Speed of Sound, γ=1.4)', unit: 'm/s' },
          { sym: 'T_0', name: 'درجة حرارة الركود الكلية (Total / Stagnation Temperature)', unit: 'K' },
          { sym: 'p_0', name: 'ضغط الركود الكلي (Total / Stagnation Pressure)', unit: 'kPa' },
          { sym: 'q_c', name: 'الضغط الديناميكي الانضغاطي (Compressible Dynamic Pressure)', unit: 'kPa' },
          { sym: '\\rho_0', name: 'كثافة الركود الكلية (Total Stagnation Density)', unit: 'kg/m³' },
        ],
        note: 'تُحدّث مباشرةً عند تغيير الارتفاع (h) والسرعة الجوية (V_∞) في المختبر، وتُعطي أساس معاملَي Mattingly الحراري والضغطي (θ_0 و δ_0).',
        live: (ctx) => {
          const gamma = 1.4;
          const R = 286.7;
          const { T_K, P_Pa, rho, a_ms } = ctx.output.atmosphere;
          const M = ctx.output.mach;
          const factor = 1 + ((gamma - 1) / 2) * M * M;
          const T0 = T_K * factor;
          const p0 = P_Pa * Math.pow(factor, gamma / (gamma - 1));
          const qc = p0 - P_Pa;
          const rho0 = rho * Math.pow(factor, 1 / (gamma - 1));
          const T_std = 288.15;
          const P_std = 101325.0;
          const theta0 = T0 / T_std;
          const delta0 = p0 / P_std;
          return {
            substitution: `M_∞ = ${fmt(M, 3)}, T = ${fmt(T_K, 2)} K, p = ${fmt(P_Pa / 1000, 2)} kPa → θ₀ = ${fmt(theta0, 4)}, δ₀ = ${fmt(delta0, 4)}`,
            rows: [
              { label: 'سرعة الصوت ورقم ماخ (Speed of Sound & Mach)', sym: 'a / M', value: `${fmt(a_ms, 1)} m/s · M ${fmt(M, 3)}`, accent: 'accent' },
              { label: 'درجة حرارة الركود الكلية (Stagnation Temp T₀)', sym: 'T₀', value: `${fmt(T0, 2)} K (${fmt(T0 - 273.15, 1)} °C)`, accent: 'warn' },
              { label: 'ضغط الركود الكلي (Stagnation Pressure p₀)', sym: 'p₀', value: fmt(p0 / 1000, 2), unit: 'kPa', accent: 'lift' },
              { label: 'الضغط الديناميكي الانضغاطي مقابل غير الانضغاطي (q_c vs q)', sym: 'q_c', value: `${fmt(qc / 1000, 2)} vs ${fmt(ctx.output.q_pa / 1000, 2)}`, unit: 'kPa', accent: 'accent' },
              { label: 'كثافة الركود الكلية (Stagnation Density ρ₀)', sym: 'ρ₀', value: fmt(rho0, 3), unit: 'kg/m³', accent: 'accent' },
              { label: 'معاملا نسبة الحرارة والضغط الكليين (θ₀ & δ₀)', sym: 'θ₀ / δ₀', value: `${fmt(theta0, 4)} / ${fmt(delta0, 4)}`, accent: 'thrust' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // LAB 1: ATMOSPHERE, ISENTROPIC STAGNATION & FLIGHT ENVELOPE
    // =========================================================================
    {
      type: 'lab',
      title: 'مختبر (1): الغلاف الجوي القياسي والسريان الأيزنتروبي وضغط الركود',
      intro: 'حرّك الارتفاع والسرعة الجوية وزاوية الهجوم لمراقبة كيف ينخفض الضغط ودرجة الحرارة مع الارتفاع مقابل ارتفاع درجة حرارة وضغط الركود (T₀, p₀) بزيادة رقم ماخ.',
      params: [
        { key: 'altitude_m', label: 'الارتفاع القياسي ISA (Altitude)', symbol: 'h', unit: 'm', min: 0, max: 11000, step: 250, decimals: 0 },
        { key: 'airspeed_ms', label: 'السرعة الجوية الحقيقية (True Airspeed)', symbol: 'V_∞', unit: 'm/s', min: 30, max: 150, step: 2.5, decimals: 1 },
        { key: 'alpha_deg', label: 'زاوية الهجوم (Angle of Attack)', symbol: 'α', unit: 'deg', min: -2, max: 14, step: 0.5, decimals: 1 },
      ],
      note: 'لاحظ في المعادلات (14-21) و(14-22) أن زيادة رقم ماخ ترفع T₀ — وهو ما يحد لاحقاً من درجة حرارة دخول التوربين TET عبر معامل theta break.',
    },
    {
      type: 'results',
      title: 'القراءات الحيّة للغلاف الجوي والسريان الأيزنتروبي',
      metrics: [
        { label: 'رقم ماخ الحالي (Mach Number)', symbol: 'M_∞', unit: '—', digits: 3, accent: 'accent', value: (ctx) => ctx.output.mach },
        { label: 'درجة حرارة الركود (Total Temperature)', symbol: 'T₀', unit: 'K', digits: 2, accent: 'warn', value: (ctx) => ctx.output.atmosphere.T_K * (1 + 0.2 * ctx.output.mach * ctx.output.mach) },
        { label: 'ضغط الركود (Total Pressure)', symbol: 'p₀', unit: 'kPa', digits: 2, accent: 'lift', value: (ctx) => (ctx.output.atmosphere.P_Pa * Math.pow(1 + 0.2 * ctx.output.mach * ctx.output.mach, 3.5)) / 1000 },
        { label: 'الضغط الديناميكي الانضغاطي (Compressible q_c)', symbol: 'q_c', unit: 'kPa', digits: 2, accent: 'thrust', value: (ctx) => (ctx.output.atmosphere.P_Pa * (Math.pow(1 + 0.2 * ctx.output.mach * ctx.output.mach, 3.5) - 1)) / 1000 },
      ],
    },
    {
      type: 'chart',
      chart: 'atmosphere',
      title: 'ملامح الغلاف الجوي القياسي ISA (Standard Atmosphere Profiles)',
      caption: 'يوضح تغيّر درجة الحرارة والضغط والكثافة وسرعة الصوت من سطح البحر حتى طبقة التروبوبوز (11 km).',
    },

    // =========================================================================
    // SECTION 14.2
    // =========================================================================
    {
      type: 'heading',
      text: '14.2 نظرية الدفع الردّي ومعادلة الدفع العامة والكفاءة (Theory of Reactive Thrust)',
      sub: 'قوانين حفظ الكتلة وكمية الحركة والطاقة، معادلة الدفع العامة (Eq. 14-35)، التطبيقات الأربع، والكفاءة الدافعية والكلية',
    },
    {
      type: 'prose',
      html: '<p>تنشأ قوة الدفع في المحركات النفاثة والمروحية والصواريخ بفعل <b>تسريع مائع (Fluid Acceleration)</b> تغيّر كمية حركته وتُحدث رد فعل مساوياً ومضاداً وفق قانون نيوتن الثاني للأنظمة المفتوحة (<b>F + U dm/dt = m dV/dt</b>) والثالث. وتُستخلص معادلات السريان من <b>قوانين الاستمرارية والحفظ الثلاثة (Continuity &amp; Conservation Laws)</b>:</p><ul><li><b>1. حفظ الكتلة (Conservation of Mass — Eqs. 14-26 &amp; 14-27):</b> تعطي معدلات التدفق الكتلي (ṁ = ρV_n A) والتدفق الحجمي (∀̇ = VA) ومعدل التدفق الكتلي للوحدة (Mass Flux = ρV_n)؛ وفي السريان المستقر يساوي التدفق الخارج التدفق الداخل plus وقود الاحتراق: <b>ṁ_e = ṁ_i + ṁ_f = ṁ_i(1 + f)</b>.</li><li><b>2. حفظ كمية الحركة (Conservation of Momentum — Eqs. 14-28 &amp; 14-29):</b> ربط تدفق الزخم <b>ρV²A</b> (وحدته النيوتن!) وقوى الضغط والاحتكاك بقوة رد الفعل غير المتزنة <b>R</b> التي تمثل صافي الدفع؛ وتُستخدم صورتها التفاضلية في برامج ديناميكا الموائع الحسابية (<b>CFD</b>).</li><li><b>3. حفظ الطاقة وبرنولي (Conservation of Energy &amp; Bernoulli — Eqs. 14-30 to 14-34):</b> تعطي معادلة برنولي غير الانضغاطية <b>p₁ + ½ρV₁² = p₂ + ½ρV₂²</b> وصورتها الانضغاطية الأيزنتروبية <b>[γ/(γ−1)](p/ρ) + ½V² = const</b>.</li></ul>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-general-thrust-conservation',
        title: 'معادلة الدفع العامة وتطبيقاتها والاندفاع النوعي (General Thrust Equation — Eqs. 14-35 to 14-40 & 14-56)',
        tex: String.raw`F_{\text{NET}} = p_e A_e - p_i A_i + \dot{m}_e V_e - \dot{m}_i V_i \quad,\quad \dot{m}_e = \dot{m}_i(1 + f) \quad,\quad F_s = \frac{F_{\text{NET}}}{\dot{m}_i}`,
        vars: [
          { sym: 'F_{\\text{NET}}', name: 'صافي الدفع التشغيلي المتولّد على أنبوب السريان (Net Thrust)', unit: 'N' },
          { sym: '\\dot{m}_i, \\dot{m}_e', name: 'معدل تدفق كتلة الهواء عند المدخل والغازات عند المخرج (Inlet & Exit Mass Flow)', unit: 'kg/s' },
          { sym: 'V_i, V_e', name: 'سرعة دخول الهواء وسرعة قذف العادم (Inlet & Exhaust Velocities)', unit: 'm/s' },
          { sym: 'p_e A_e - p_i A_i', name: 'حد فروق الضغط الاستاتيكي بين فوهة الخروج والمدخل (Pressure Thrust Term)', unit: 'N' },
          { sym: 'F_s', name: 'الدفع النوعي لكل كيلوغرام/ثانية من الهواء (Specific Thrust = F/ṁ)', unit: 'm/s' },
        ],
        note: 'يعرض القيم الحيّة لمعدل التدفق الكتلي اللازم لتوليد قوة دفع الطائرة الحالية عند سرعة عادم مرجعية لتربوجيت (V_e = 450 m/s) مقارنة بمضاعف دافع مروحي منخفض (V_e = 1.35 V_∞).',
        live: (ctx) => {
          const Vinf = Math.max(ctx.flight.airspeed_ms, 15);
          const Tavail = ctx.output.p_avail_w / Vinf;
          const W = ctx.output.weights.weight_n;
          const VeJet = Math.max(450, Vinf + 100);
          const fRatio = 0.025; // representative Jet-A fuel-to-air ratio
          // F_net = mdot_i * ((1+f)*Ve - Vinf)
          const mdotJet = Tavail / ((1 + fRatio) * VeJet - Vinf);
          const mdotFuelJet = mdotJet * fRatio;
          const fsJet = Tavail / Math.max(mdotJet, 0.01);
          // Propeller / high-BPR slipstream comparison: Ve = 1.35 * Vinf
          const VeProp = 1.35 * Vinf;
          const mdotProp = Tavail / (VeProp - Vinf);
          const twRatio = Tavail / W;
          return {
            substitution: `T_avail = ${fmtInt(Tavail)} N, V_∞ = ${fmt(Vinf, 1)} m/s, W = ${fmtInt(W)} N → T/W = ${fmt(twRatio, 3)}`,
            rows: [
              { label: 'قوة الدفع المتاحة الحالية (Available Net Thrust)', sym: 'F_NET', value: fmtInt(Tavail), unit: 'N', accent: 'thrust' },
              { label: 'نسبة الدفع إلى الوزن الحالية (Instantaneous T/W)', sym: 'T/W', value: fmt(twRatio, 3), accent: twRatio >= 0.2 ? 'lift' : 'warn' },
              { label: 'تدفق الهواء المكافئ لنفاث (V_e=450 m/s, f=0.025)', sym: 'ṁ_jet', value: fmt(mdotJet, 2), unit: 'kg/s', accent: 'accent' },
              { label: 'الدفع النوعي المكافئ للنفاث (Specific Thrust F_s)', sym: 'F_s', value: fmt(fsJet, 1), unit: 'm/s', accent: 'accent' },
              { label: 'تدفق الهواء المكافئ لمروحة دفعية (V_e=1.35 V_∞)', sym: 'ṁ_prop', value: fmt(mdotProp, 1), unit: 'kg/s', accent: 'lift' },
              { label: 'تدفق الوقود عند f = 0.025 (Jet Fuel Flow)', sym: 'ṁ_f', value: fmt(mdotFuelJet * 3600, 1), unit: 'kg/h', accent: 'warn' },
            ],
          };
        },
      },
    },
    {
      type: 'table',
      caption: 'تطبيقات معادلة الدفع العامة الأربع ونسب الدفع إلى الوزن (Eqs. 14-37 to 14-40 & Table 14-4)',
      headers: [
        'نوع منظومة الدفع / الفئة (Propulsion Type / Class)',
        'الصيغة المبسطة للدفع (Simplified Thrust Equation)',
        'مثال مرجعي من الكتاب (Textbook Benchmark)',
        'نسبة T/W النمطية (Typical T/W — Table 14-4)',
      ],
      rows: [
        ['المحرك النفاث الصافي (Turbojet — Eq. 14-37)', 'F_NET = (p_e − p_i)A_e + ṁ_i(V_e − V_i)  [ṁ_f ≪ ṁ_i]', 'Rolls-Royce Viper (20 kg/s, 11,120 N)، والمثال 14-2 (11,095 N)، والمثال 14-3 (11,626 N عند 10 km)', 'طائرات الركاب 50–60s: 0.18–0.26 (Comet 1 عانت حوادث إقلاع عند 0.18)'],
        ['المحرك المروحي التوربيني (Turbofan — Eq. 14-38)', 'تدفق نواة (Core) + تدفق جانبي (Bypass BPR) بمخرجين منفصلين أو مختلطين', 'General Electric GE90 على Boeing 777: تدفق 1,350 kg/s، قطر 3.87 m، نسبة تمرير BPR = 9', 'طائرات الركاب الحديثة: 0.20–0.35 · المقاتلات الحديثة: 0.55–1.15'],
        ['المراوح الدافعة (Propellers — Eq. 14-39)', 'ṁ_f ≈ 0, A_e = A_i = A_prop, V_e ≈ V_i ⇒ F_NET = (p_e − p_i)A_prop', 'نظرية قرص الفعل لرانكين-فرود (Actuator-Disc / Rankine-Froude, الفصل 15)', 'الطيران العام (General Aviation): 0.20–0.45 · الشراعيات: 0'],
        ['المحركات الصاروخية (Rockets — Eq. 14-40)', 'ṁ_i = 0, V_i = 0 ⇒ F_NET = (p_e − p_a)A_e + ṁ_propellant V_e', 'تحمل الوقود والمؤكسد معاً (ṁ_propellant = ṁ_fuel + ṁ_oxidizer) وتعمل في الفراغ', 'يتجاوز غالباً 1.2–1.5+ عند الإطلاق العمودي'],
      ],
    },
    {
      type: 'callout',
      tone: 'success',
      title: 'ملاحظات وحلول المثالين 14-2 و14-3 ونسبة الدفع إلى الوزن (Examples 14-2 & 14-3)',
      html: '<ul><li><b>المثال 14-2 (Turbojet Benchmark):</b> عند p_i = 95 kPa وp_e = 101.325 kPa وV_i = 57 m/s وV_e = 515 m/s ومساحة A = 0.305 m² وحرارة T_i = 288 K ← تكون الكثافة ρ_i = 1.149 kg/m³ والتدفق ṁ_i = 20.0 kg/s وصافي الدفع <b>F_NET = 11,095 N (2500 lbf)</b>.</li><li><b>المثال 14-3 (High-Altitude Cruise):</b> طائرة كتلتها 15,000 kg بمحركين على ارتفاع 10,000 m (ρ = 0.413 kg/m³) وسرعة 280 m/s بتدفق حجمي 140 m³/s ووقود 4.0 kg/s وسرعة عادم 450 m/s ← ṁ_i = 57.8 kg/s وṁ_e = 61.8 kg/s وصافي الدفع <b>F_NET = 11,626 N</b>، ما يعطي نسبة رفع إلى كبح طواف <b>L/D = 12.7</b> ونسبة دفع إلى وزن طواف <b>T/W = 0.079</b>.</li><li><b>تحذير T/W المنخفض:</b> تحطمت طائرتا <b>De Havilland DH-106 Comet 1</b> (أكتوبر 1952 ومارس 1953) بسبب انخفاض T/W إلى <b>0.18</b>، مما تسبّب في ارتفاع حاد للكبح وفقدان التسارع عند التدوير الزائد بالأنف.</li></ul>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-propulsive-overall-efficiency',
        title: 'الكفاءة الدافعية والحرارية والكلية واستعادة الضغط (Propulsive, Thermal & Overall Efficiencies — Eqs. 14-41 to 14-55)',
        tex: String.raw`\eta_{prp} = \frac{2}{1 + V_e / V_\infty} \quad,\quad \overline{V}_e = \frac{V_{e,\text{core}} + BPR\,V_{e,\text{bypass}}}{1 + BPR} \quad,\quad \eta_{th} = \frac{V_e^2 - V_\infty^2}{2 C_p (T_5 - T_3)} \quad,\quad \eta_o = \eta_{prp}\,\eta_{th}\ \big(\max \text{ at } V_e = 2V_\infty\big)`,
        vars: [
          { sym: '\\eta_{prc}', name: 'كفاءة استعادة الضغط في المدخل: (p_0f − p_∞) / q_∞ (Pressure Recovery)', unit: '—' },
          { sym: '\\eta_{prp}', name: 'الكفاءة الدافعية لمخرج واحد أو متعدد (Propulsive Efficiency)', unit: '—' },
          { sym: '\\overline{V}_e', name: 'سرعة العادم الموزونة بالتمرير الجانبي BPR (Weighted Exhaust Speed)', unit: 'm/s' },
          { sym: '\\eta_{th}', name: 'الكفاءة الحرارية للدورة (Thermal Efficiency, C_p ≈ 1005 J/kg·K)', unit: '—' },
          { sym: '\\eta_o', name: 'الكفاءة الكلية للدفع (Overall Efficiency, حدها النظري الأقصى عند V_e = 2V_∞)', unit: '—' },
        ],
        note: 'يُظهر كيف تتفوق المروحة عند السرعات المنخفضة (V_e ≈ 1.2 V_∞ ⇒ η_prp ≈ 91%)، بينما يخسر النفاث السريع (V_e = 3 V_∞ ⇒ η_prp = 50%) نصف طاقته في العادم.',
        live: (ctx) => {
          const Vinf = Math.max(ctx.flight.airspeed_ms, 15);
          const Cp = 1005; // J/(kg*K)
          const dTcomb = 750; // representative T5 - T3 (K)
          const Tavail = ctx.output.p_avail_w / Vinf;
          // 1) Low-speed prop-like exit Ve = 1.25 * Vinf
          const VeProp = 1.25 * Vinf;
          const etaPrpProp = 2 / (1 + VeProp / Vinf);
          // 2) Ideal overall efficiency optimum Ve = 2 * Vinf
          const VeOpt = 2 * Vinf;
          const etaPrpOpt = 2 / (1 + VeOpt / Vinf); // always 0.667
          const etaThOpt = (VeOpt * VeOpt - Vinf * Vinf) / (2 * Cp * dTcomb);
          const etaOOpt = etaPrpOpt * etaThOpt;
          // 3) High-speed turbojet Ve = 450 m/s (or max 3.5*Vinf)
          const VeJet = Math.max(450, 3.0 * Vinf);
          const etaPrpJet = 2 / (1 + VeJet / Vinf);
          const mdotJet = Tavail / Math.max(VeJet - Vinf, 10);
          const keLossKw = (0.5 * mdotJet * Math.pow(VeJet - Vinf, 2)) / 1000;
          const etaThJet = Math.min((VeJet * VeJet - Vinf * Vinf) / (2 * Cp * dTcomb), 0.65);
          // 4) Turbofan BPR = 6 weighted velocity check
          const BPR = 6;
          const VeBypass = 2.0 * Vinf;
          const Vebar = (VeJet + BPR * VeBypass) / (1 + BPR);
          const etaPrpFan = 2 / (1 + Vebar / Vinf);
          return {
            substitution: `V_∞ = ${fmt(Vinf, 1)} m/s → η_prp(Prop 1.25V) = ${fmt(etaPrpProp * 100, 1)}% vs η_prp(Jet ${fmt(VeJet, 0)}m/s) = ${fmt(etaPrpJet * 100, 1)}%`,
            rows: [
              { label: 'الكفاءة الدافعية للمروحة (V_e = 1.25 V_∞)', sym: 'η_prp,prop', value: `${fmt(etaPrpProp * 100, 1)}%`, accent: 'lift' },
              { label: 'الكفاءة الدافعية لمروحي توربيني (BPR = 6)', sym: 'η_prp,fan', value: `${fmt(etaPrpFan * 100, 1)}% (V̄_e=${fmt(Vebar, 0)} m/s)`, accent: 'lift' },
              { label: 'الكفاءة الدافعية لنفاث صافي (V_e ≥ 450 m/s)', sym: 'η_prp,jet', value: `${fmt(etaPrpJet * 100, 1)}%`, accent: 'warn' },
              { label: 'القدرة الحركية المفقودة في عادم النفاث (KĖ_loss)', sym: 'KĖ_loss', value: fmt(keLossKw, 1), unit: 'kW', accent: 'drag' },
              { label: 'الكفاءة الحرارية التقديرية للنفاث (ΔT=750 K)', sym: 'η_th,jet', value: `${fmt(etaThJet * 100, 1)}%`, accent: 'accent' },
              { label: 'الكفاءة الكلية عند الشرط المثالي V_e = 2V_∞', sym: 'η_o,opt', value: `${fmt(etaOOpt * 100, 2)}% (η_prp=66.7%)`, accent: 'thrust' },
            ],
          };
        },
      },
    },

    // =========================================================================
    // SECTION 14.3
    // =========================================================================
    {
      type: 'heading',
      text: '14.3 النمذجة العامة لدفع التوربينات الغازية — نموذج ماتينغلي (Mattingly Thrust Modeling)',
      sub: 'نسبة الخانق/انكسار ثيتا (TR & Theta Break)، معادلات TSFC بعد 2010، ونماذج Turboprop وTurbojet وTurbofan وروتين الحاسوب',
    },
    {
      type: 'prose',
      html: '<p>قدّم <b>ماتينغلي وهايزر وبرات (Mattingly, Heiser &amp; Pratt, Ref. [10])</b> نموذجاً جبرياً عملياً يُقدّر دفع التوربينات الغازية في مرحلة التصميم المفهومي كدالة في <b>الارتفاع (h)</b> و<b>رقم ماخ (M_∞)</b>. يعتمد النموذج على حدَّي المواد والتبريد في المحرك: <b>درجة حرارة مخرج الضاغط (CET)</b> و<b>درجة حرارة مدخل التوربين (TET = T_05)</b>. وتُسمّى نسبة درجة حرارة التصميم الكلية إلى درجة حرارة سطح البحر القياسية (T_std = 288.15 K = 518.67 °R) باسم <b>نقطة انكسار ثيتا (Theta Break)</b> أو <b>نسبة الخانق (Throttle Ratio, TR)</b>.</p><ul><li><b>قيمة TR في التصميم:</b> إذا صُمّم المحرك ليعمل بكامل طاقته في يوم قياسي عند سطح البحر وسرعة صفر (M_∞ = 0, h = 0)، يكون <b>TR = 1.0</b>. أما إذا صُمّم ليحافظ على دفعه الثابت حتى <b>M_∞ = 0.6</b> عند سطح البحر (أو حتى درجة حرارة محيطة <b>35°C / 87°F</b> في الأيام الحارة)، فتبلغ قيمته <b>TR = 1.072</b> (وتنتقل نقطة الانكسار إلى <b>M_∞ = 1.45</b> عند ارتفاع 36,000 ft).</li><li><b>نطاقات TR الموصى بها:</b> لمحركات Turbojets وLow-BPR Turbofans يتراوح بين <b>0.8 و1.1</b> (قريباً من 1.1 للطقس الحار والطواف الفوق صوتي)؛ ولمحركات High-BPR Turbofans وTurboprops يتراوح بين <b>0.85 و1.05</b> عند قمة الصعود (Top-of-Climb)، فمثلاً عند M_∞ = 0.84 و33,000 ft حيث θ = 0.7731 نجد <b>TR = 0.8822</b> (Eq. 14-57).</li></ul>',
    },
    {
      type: 'equation',
      block: {
        id: 'eq-theta-break-tsfc',
        title: 'نسبة الخانق المستهدفة والاستهلاك النوعي للوقود المركّب بعد 2010 (TR & Installed TSFC — Eqs. 14-57 to 14-65)',
        tex: String.raw`TR = \theta\left(1 + \frac{\gamma-1}{2}M_\infty^2\right) \quad,\quad TSFC_{\text{turboprop}} = (0.18 + 0.80 M_\infty)\sqrt{\theta} \quad,\quad TSFC_{\text{HBR}} = (0.45 + 0.54 M_\infty)\sqrt{\theta}\ [\text{h}^{-1}]`,
        vars: [
          { sym: 'TR', name: 'نسبة الخانق ونقطة انكسار ثيتا المستهدفة عند ظروف التصميم (Throttle Ratio)', unit: '—' },
          { sym: '\\theta', name: 'نسبة الحرارة الساكنة إلى القياسية T / T_std (Static Temperature Ratio)', unit: '—' },
          { sym: 'TSFC', name: 'الاستهلاك النوعي للوقود منسوباً للدفع (Thrust-Specific Fuel Consumption)', unit: '1/h' },
        ],
        note: 'ملاحظة هامة من النص (ص 590): معادلة High-BPR Turbofan (Eq. 14-65) تُبالغ في التقدير قليلاً؛ فالمحركات المدنية الحديثة تحقق قيماً عملية ≤ 0.68 h⁻¹.',
        live: (ctx) => {
          const { T_K } = ctx.output.atmosphere;
          const M = ctx.output.mach;
          const theta = T_K / 288.15;
          const sqrtTheta = Math.sqrt(Math.max(theta, 0.1));
          const targetTR = theta * (1 + 0.2 * M * M);
          const tsfcTurboprop = (0.18 + 0.8 * M) * sqrtTheta;
          const tsfcHBR = (0.45 + 0.54 * M) * sqrtTheta;
          const tsfcLBRMil = (0.9 + 0.3 * M) * sqrtTheta;
          const tsfcJetMil = (1.1 + 0.3 * M) * sqrtTheta;
          const tsfcJetAB = (1.5 + 0.23 * M) * sqrtTheta;
          return {
            substitution: `θ = ${fmt(theta, 4)}, M_∞ = ${fmt(M, 3)} → TR_design = ${fmt(targetTR, 4)}`,
            rows: [
              { label: 'نسبة الخانق عند نقطة التشغيل الحالية (Target TR = θ₀)', sym: 'TR', value: fmt(targetTR, 4), accent: 'accent' },
              { label: 'TSFC لمحرك مروحي توربيني (Eq. 14-60 Turboprop)', sym: 'TSFC_TP', value: fmt(tsfcTurboprop, 3), unit: 'h⁻¹', accent: 'lift' },
              { label: 'TSFC لمروحي توربيني عالي التمرير (Eq. 14-65 HBR)', sym: 'TSFC_HBR', value: fmt(tsfcHBR, 3), unit: 'h⁻¹', accent: 'lift' },
              { label: 'TSFC لمروحي منخفض التمرير عسكري (Eq. 14-63 LBR)', sym: 'TSFC_LBR', value: fmt(tsfcLBRMil, 3), unit: 'h⁻¹', accent: 'warn' },
              { label: 'TSFC لنفاث عسكري جاف مقابل حارق لاحق (Eqs. 14-61/62)', sym: 'TSFC_TJ', value: `${fmt(tsfcJetMil, 3)} / ${fmt(tsfcJetAB, 3)}`, unit: 'h⁻¹', accent: 'drag' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-mattingly-turboprop',
        title: 'نموذج ماتينغلي لمحرك المروحة التوربينية ومقارنته بالمكبسي (Mattingly Turboprop Model — Eqs. 14-66 to 14-70)',
        tex: String.raw`F_{TP} = \begin{cases} F_{SL}\delta_0 & M_\infty \le 0.1 \\ F_{SL}\delta_0\left[1 - 0.96(M_\infty - 0.1)^{0.25}\right] & M_\infty > 0.1,\ \theta_0 \le TR \\ F_{SL}\delta_0\left[1 - 0.96(M_\infty - 0.1)^{0.25} - \dfrac{3(\theta_0 - TR)}{8.13(M_\infty - 0.1)}\right] & M_\infty > 0.1,\ \theta_0 > TR \end{cases}`,
        vars: [
          { sym: 'F_{SL}', name: 'الدفع الساكن المرجعي عند مستوى سطح البحر ISA (Sea-Level Rated Thrust)', unit: 'N' },
          { sym: '\\theta_0, \\delta_0', name: 'نسبتا حرارة الركود وضغط الركود الكليين (Eqs. 14-66 & 14-67)', unit: '—' },
          { sym: 'F_{TP}', name: 'دفع محرك Turboprop عند الارتفاع ورقم ماخ الحاليين', unit: 'N' },
          { sym: 'TR', name: 'نسبة الخانق القياسية المرجعية (TR = 1.072)', unit: '—' },
        ],
        note: 'يظهر الانخفاض الحاد في المنحنى مباشرة بعد M_∞ = 0.1 مع وصول حرارة T_0 إلى حد TET؛ وعند 7800 ft ينخفض أقصى دفع للتوربوبروب إلى ~75% من قيمته الساكنة (ص 591).',
        live: (ctx) => {
          const { T_K, P_Pa, rho } = ctx.output.atmosphere;
          const M = ctx.output.mach;
          const TR = 1.072;
          const theta0 = (T_K / 288.15) * (1 + 0.2 * M * M);
          const delta0 = (P_Pa / 101325.0) * Math.pow(1 + 0.2 * M * M, 3.5);
          const sigma = rho / 1.225;
          // Static sea-level benchmark thrust scaled cleanly from max shaft power (approx 2.2 lbf/hp -> ~0.015 N/W effective static prop thrust)
          const F_SL = (ctx.config.max_power_sl_w * ctx.config.prop_efficiency) / 38.0;
          let ratioTP = delta0;
          let branch = 'M ≤ 0.1 (منطقة الدفع الثابت مع δ₀)';
          if (M > 0.1) {
            const base = 1 - 0.96 * Math.pow(M - 0.1, 0.25);
            if (theta0 <= TR) {
              ratioTP = delta0 * base;
              branch = 'M > 0.1 و θ₀ ≤ TR (دون حد الحرارة)';
            } else {
              ratioTP = delta0 * (base - (3 * (theta0 - TR)) / (8.13 * (M - 0.1)));
              branch = 'M > 0.1 و θ₀ > TR (انكسار ثيتا نشط)';
            }
          }
          ratioTP = Math.max(ratioTP, 0);
          const F_TP = F_SL * ratioTP;
          // Gagg & Ferrar Piston Power Ratio (Mode 0 in Section 14.3.5): 1.132 * sigma - 0.132
          const pistonPowerRatio = Math.max(1.132 * sigma - 0.132, 0);
          const P_piston_kw = (ctx.config.max_power_sl_w * pistonPowerRatio) / 1000;
          return {
            substitution: `TR = 1.072, θ₀ = ${fmt(theta0, 4)}, δ₀ = ${fmt(delta0, 4)} → F_TP / F_SL = ${fmt(ratioTP, 3)}`,
            rows: [
              { label: 'نظام التشغيل النشط (Active Mattingly Branch)', sym: 'Mode 1', value: branch, accent: 'accent' },
              { label: 'نسبة دفع المروحة التوربينية (Turboprop Ratio F/F_SL)', sym: 'F/F_SL', value: fmt(ratioTP, 3), accent: 'thrust' },
              { label: 'دفع Turboprop المقدّر مقابل المرجع S-L', sym: 'F_TP', value: `${fmtInt(F_TP)} / ${fmtInt(F_SL)}`, unit: 'N', accent: 'thrust' },
              { label: 'معامل قدرة المكبس غاغ-فيرار (Gagg & Ferrar σ-factor)', sym: 'P/P_SL', value: `${fmt(pistonPowerRatio * 100, 1)}% (${fmt(P_piston_kw, 1)} kW)`, accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'equation',
      block: {
        id: 'eq-mattingly-turbojet-turbofan',
        title: 'نموذج ماتينغلي لمحركات Turbojet وTurbofan منخفضة وعالية التمرير (Mattingly Jet & Fan — Eqs. 14-71 to 14-80)',
        tex: String.raw`\frac{F_{TJ,\text{mil}}}{F_{SL}} = 0.8\delta_0\!\left[1 - 0.16\sqrt{M_\infty} - \frac{24(\theta_0 - TR)_+}{(9 + M_\infty)\theta_0}\right] \quad,\quad \frac{F_{HBR}}{F_{SL}} = \delta_0\!\left[1 - 0.49\sqrt{M_\infty} - \frac{3(\theta_0 - TR)_+}{1.5 + M_\infty}\right]`,
        vars: [
          { sym: 'F_{TJ,\\text{mil}}', name: 'الدفع العسكري بدون حارق لاحق لمحرك Turbojet (Eqs. 14-73/74)', unit: 'N' },
          { sym: 'F_{LBR}', name: 'دفع Turbofan منخفض التمرير (الأقصى والوضع العسكري Eqs. 14-75 to 78)', unit: 'N' },
          { sym: 'F_{HBR}', name: 'دفع Turbofan عالي التمرير التجاري والشخصي مثل FJ33/CFM56 (Eqs. 14-79/80)', unit: 'N' },
          { sym: '(\\theta_0 - TR)_+', name: 'الحد الموجب فقط عندما تتجاوز حرارة الركود قيمة TR', unit: '—' },
        ],
        note: 'مقارنة مباشرة بين أوضاع الكود الأربعة في القسم 14.3.5 (Modes 2–6) عند TR = 1.072 وفي ظروف الارتفاع وماخ المحددة.',
        live: (ctx) => {
          const { T_K, P_Pa } = ctx.output.atmosphere;
          const M = ctx.output.mach;
          const sqrtM = Math.sqrt(Math.max(M, 0));
          const TR = 1.072;
          const theta0 = (T_K / 288.15) * (1 + 0.2 * M * M);
          const delta0 = (P_Pa / 101325.0) * Math.pow(1 + 0.2 * M * M, 3.5);
          const overTR = theta0 > TR ? theta0 - TR : 0;
          // Turbojet Max AB (Eqs 14-71/72)
          const rTJMax = delta0 * (1 - 0.3 * (theta0 - 1) - 0.1 * sqrtM - (overTR > 0 ? (1.5 * overTR) / theta0 : 0));
          // Turbojet Mil (Eqs 14-73/74)
          const rTJMil = 0.8 * delta0 * (1 - 0.16 * sqrtM - (overTR > 0 ? (24 * overTR) / ((9 + M) * theta0) : 0));
          // LBR Turbofan Max & Mil (Eqs 14-75 to 14-78)
          const rLBRMax = delta0 * (1 - (overTR > 0 ? (3.5 * overTR) / theta0 : 0));
          const rLBRMil = 0.6 * delta0 * (1 - (overTR > 0 ? (3.8 * overTR) / theta0 : 0));
          // HBR Turbofan (Eqs 14-79/80)
          const rHBR = delta0 * (1 - 0.49 * sqrtM - (overTR > 0 ? (3 * overTR) / (1.5 + M) : 0));
          return {
            substitution: `M_∞ = ${fmt(M, 3)}, θ₀ = ${fmt(theta0, 4)}, δ₀ = ${fmt(delta0, 4)} (TR = 1.072)`,
            rows: [
              { label: 'نفاث صافي بأقصى دفع + حارق لاحق (Mode 2: TJ Max AB)', sym: 'F_TJ,max/F_SL', value: fmt(Math.max(rTJMax, 0), 3), accent: 'drag' },
              { label: 'نفاث صافي بالدفع العسكري الجاف (Mode 3: TJ Military)', sym: 'F_TJ,mil/F_SL', value: fmt(Math.max(rTJMil, 0), 3), accent: 'warn' },
              { label: 'مروحي منخفض التمرير — أقصى / عسكري (Modes 4 & 5: LBR)', sym: 'F_LBR/F_SL', value: `${fmt(Math.max(rLBRMax, 0), 3)} / ${fmt(Math.max(rLBRMil, 0), 3)}`, accent: 'accent' },
              { label: 'مروحي عالي التمرير التجاري والشخصي (Mode 6: High-BPR)', sym: 'F_HBR/F_SL', value: fmt(Math.max(rHBR, 0), 3), accent: 'lift' },
            ],
          };
        },
      },
    },
    {
      type: 'table',
      caption: 'ملخص الأوضاع السبعة في دالة الحاسوب Engine_Thrust (Section 14.3.5 Computer Code Modes 0–6)',
      headers: [
        'الوضع البرمجي (Mode)',
        'نوع المحرك (Engine Type)',
        'المعادلة الحاكمة في الروتين (Governing Code Logic)',
        'التصرف مع الارتفاع والسرعة (Altitude & Mach Behavior)',
      ],
      rows: [
        ['Mode = 0', 'محرك مكبسي (Piston Engine — Gagg & Ferrar)', 'F_SL × (1.132σ − 0.132)', 'تتغير القدرة طردياً مع نسبة الكثافة σ وتُحفظ القدرة مستقلة تقريباً عن السرعة.'],
        ['Mode = 1', 'مروحة توربينية (Turboprop)', 'δ₀ منخفضة بمعامل (M − 0.1)^0.25 فوق M = 0.1', 'انخفاض سريع للدفع بعد M = 0.1؛ عند 7800 ft يهبط الدفع لنحو 75% من S-L.'],
        ['Mode = 2 & 3', 'نفاث صافي بأقصى/عسكري (Turbojet Max / Mil)', '0.8 إلى 1.0 × δ₀ مع حدود √M وانكسار ثيتا', 'يرتفع معامل الدفع أحياناً مع ماخ نتيجة أثر ضغط الركود قُرب الماخ الواحد.'],
        ['Mode = 4 & 5', 'مروحي منخفض التمرير (Low-BPR Turbofan)', 'δ₀ (أقصى) و0.6 δ₀ (عسكري) مع تخفيض 3.5 أو 3.8×(θ₀−TR)/θ₀', 'يحافظ على دفع مستقر نسبياً عبر مدى الماخ الأقل من TR مع تدرج ارتفاعي سلس.'],
        ['Mode = 6', 'مروحي عالي التمرير (High-BPR Turbofan)', 'δ₀ [1 − 0.49√M − 3(θ₀−TR)_+/(1.5+M)]', 'أشد تأثراً بالانحدار الأولي مع √M (مشابه لتناقص كفاءة المروحة عند السرعات المنخفضة).'],
      ],
    },

    // =========================================================================
    // LAB 2, 3 & 4: POWER, PROPULSION EFFICIENCIES & FLIGHT PERFORMANCE
    // =========================================================================
    {
      type: 'lab',
      title: 'مختبر (2): مقارنة منحنيات القدرة والدفع لنماذج Mattingly والمروحة التوربينية',
      intro: 'اضبط القدرة الاسمية وكفاءة المروحة والسرعة والارتفاع لمراقبة فائض الدفع ومعدلات الفقد الحراري ونسب Mattingly F/F_SL الحية.',
      params: [
        { key: 'max_power_sl_w', label: 'القدرة المرجعية عند سطح البحر (SL Shaft Power)', symbol: 'P_SL', unit: 'W', min: 100000, max: 550000, step: 10000, decimals: 0 },
        { key: 'prop_efficiency', label: 'كفاءة الدفع المروحية (Propulsive Efficiency η_p)', symbol: 'η_p', unit: '—', min: 0.55, max: 0.92, step: 0.02, decimals: 2 },
        { key: 'airspeed_ms', label: 'سرعة الطيران المختبرة (Airspeed V_∞)', symbol: 'V_∞', unit: 'm/s', min: 35, max: 145, step: 2.5, decimals: 1 },
        { key: 'altitude_m', label: 'الارتفاع التشغيلي (Operating Altitude)', symbol: 'h', unit: 'm', min: 0, max: 10000, step: 500, decimals: 0 },
      ],
      note: 'عند ارتفاع 10,000 m تنخفض الكثافة وضغط الركود δ₀ بحدة؛ لذا تحتاج الطائرات النفاثة والمروحية التوربينية للتحليق بسرعات ماخ أعلى للاستفادة من استعادة الضغط بالركود.',
    },
    {
      type: 'results',
      title: 'مؤشرات الأداء الدفعي والوقود الحيّة',
      metrics: [
        { label: 'القدرة المتاحة الفعلية بالارتفاع (Available Power)', symbol: 'P_avail', unit: 'kW', digits: 1, accent: 'thrust', value: (ctx) => ctx.output.p_avail_w / 1000 },
        { label: 'فائض الدفع المتاح للتسارع والصعود (Excess Thrust)', symbol: 'ΔT', unit: 'N', digits: 0, accent: 'lift', value: (ctx) => ctx.derived.excessThrustN },
        { label: 'معدل الصعود الناتج (Rate of Climb)', symbol: 'ROC', unit: 'm/s', digits: 2, accent: 'lift', value: (ctx) => ctx.output.roc_ms },
        { label: 'TSFC المروحي عالي التمرير عند ماخ الحالي', symbol: 'TSFC', unit: 'h⁻¹', digits: 3, accent: 'warn', value: (ctx) => (0.45 + 0.54 * ctx.output.mach) * Math.sqrt(Math.max(ctx.output.atmosphere.T_K / 288.15, 0.1)) },
      ],
    },
    {
      type: 'chart',
      chart: 'power',
      title: 'منحنى القدرة المتاحة مقابل القدرة المطلوبة (Power Available vs. Required)',
      caption: 'قارن تقاطع المنحنيين لمعرفة أقصى سرعة أفقية وأفضل معدل صعود عند الارتفاع المحدد.',
    },
    {
      type: 'lab',
      title: 'مختبر (3): الوزن ونسبة الدفع إلى الوزن (T/W) ونسبة الرفع إلى الكبح (L/D)',
      intro: 'تتبّع أثر وزن الحمولة والوقود وأبعاد الجناح في متطلبات الدفع والمدى مثلما حللنا في المثال 14-3 وحالة Comet 1.',
      params: [
        { key: 'payload_mass_kg', label: 'كتلة الحمولة (Payload Mass)', symbol: 'm_pay', unit: 'kg', min: 50, max: 750, step: 25, decimals: 0 },
        { key: 'fuel_mass_kg', label: 'كتلة الوقود (Fuel Mass)', symbol: 'm_fuel', unit: 'kg', min: 50, max: 500, step: 25, decimals: 0 },
        { key: 'area_m2', label: 'مساحة الجناح المرجعية (Wing Area)', symbol: 'S', unit: 'm²', min: 10, max: 32, step: 0.5, decimals: 1 },
        { key: 'span_m', label: 'باع الجناح (Wing Span)', symbol: 'b', unit: 'm', min: 8, max: 20, step: 0.5, decimals: 1 },
      ],
      note: 'بما أن الدفع يساوي الكبح في الطواف المستقر (T = D)، فإن نسبة الدفع المطلوبة هي مقلوب الكفاءة الإيروديناميكية: T/W = 1 / (L/D).',
    },
    {
      type: 'chart',
      chart: 'forces',
      title: 'توازن القوى الأربع: الدفع والكبح والرفع والوزن (Four Forces Balance)',
      caption: 'يوضح تلازم D/W = 1/(L/D) مع T/W اللازم للطواف المستقر وفائض الدفع اللازم للصعود.',
    },
    {
      type: 'lab',
      title: 'مختبر (4): استهلاك الوقود النوعي (SFC) والمدى والتحمّل',
      intro: 'غيّر الاستهلاك النوعي للوقود مع معامل انحدار المحرك لمتابعة تأثيره الفوري على مدى الطائرة وزمن البقاء في الجو.',
      params: [
        { key: 'bsfc_kg_per_ws', label: 'الاستهلاك النوعي للوقود (SFC / BSFC)', symbol: 'c_p', unit: 'kg/W·s', min: 4.5e-8, max: 1.3e-7, step: 2.5e-9, decimals: 10 },
        { key: 'ult_load_factor', label: 'معامل الحمل التصميمي (Load Factor Limit)', symbol: 'n_ult', unit: 'g', min: 3.5, max: 7.5, step: 0.2, decimals: 1 },
      ],
      note: 'تحسين الاستهلاك النوعي بنسبة 20% يرفع مدى الطواف مباشرة بالقدر نفسه دون الحاجة لزيادة سعة الخزانات.',
    },
    {
      type: 'chart',
      chart: 'dragPolar',
      title: 'قطبية الكبح وتحديد أدنى دفع مطلوب للطواف (Drag Polar & Minimum Thrust Required)',
      caption: 'يحدد قاع الكبح الكلي على القطبية نقطة أفضل L/D وبالتالي أقل دفع مطلوب وأطول مدى.',
    },

    // =========================================================================
    // QUIZZES
    // =========================================================================
    {
      type: 'quiz',
      question: 'ما الشرط الرياضي الذي تتحقق عنده أقصى كفاءة كلية (Overall Efficiency η_o = η_prp · η_th) لمحرك دافع وفق المعادلة (14-55)؟',
      options: [
        'عندما تتساوى سرعة العادم مع سرعة الطيران تماماً (V_e = V_∞)',
        'عندما تكون سرعة العادم ضعف سرعة الطيران البعيدة (V_e = 2 V_∞)',
        'عندما تكون سرعة العادم عشرة أضعاف سرعة الطيران (V_e = 10 V_∞)',
        'عندما تتوقف الطائرة عن الحركة (V_∞ = 0)',
      ],
      answer: 1,
      explain: 'بمفاضلة η_o = (V_e V_∞ − V_∞²) / [C_p(T_5 − T_3)] بالنسبة لـ V_∞ ومساواتها بالصفر نحصل على شرط الكفاءة الكلية المثلى: V_e = 2 V_∞ (Section 14.2.3).',
    },
    {
      type: 'quiz',
      question: 'في نموذج ماتينغلي (Mattingly Model)، ماذا يمثل مصطلح «انكسار ثيتا» (Theta Break / Throttle Ratio TR) عملياً على أداء المحرك؟',
      options: [
        'زاوية ميل ريش الضاغط المحوري داخل المحرك',
        'نسبة حرارة تصميم الدخول الكلية للمحرك إلى حرارة سطح البحر القياسية، وهي النقطة التي يبدأ بعدها تقليص الوقود لحماية التوربين TET',
        'النسبة بين قطر المروحة الأمامية وقطر النواة BPR',
        'معامل خسارة الضغط في فوهة العادم فقط',
      ],
      answer: 1,
      explain: 'يمثل معامل TR = θ_break نسبة T_05des / T_std؛ وعندما تتجاوز حرارة الركود المحيطة θ_0 قيمة TR، يحد نظام التحكم تدفق الوقود لحماية التوربين فتتراجع نسبة الدفع F/F_SL بالحد الإضافي (θ_0 − TR) كما في المعادلات (14-70) و(14-80).',
    },
    {
      type: 'quiz',
      question: 'لماذا تتفوق المحركات المروحية (Propellers) في الكفاءة الدافعية (η_prp) عند السرعات المنخفضة على المحركات النفاثة الصافية (Turbojets)؟',
      options: [
        'لأنها تسرّع كتلة هواء صغيرة جداً إلى سرعة خارقة فتصل η_prp إلى 100%',
        'لأنها تسرّع كتلة هواء كبيرة بفارق سرعة صغير نسبياً (V_e قريبة من V_∞، مثلاً V_e = 1.2 V_∞ ⇒ η_prp = 0.91)، مما يقلل الطاقة الحركية الضائعة في العادم',
        'لأن المروحة لا تتبع قانون حفظ كمية الحركة',
        'لأن وقود المحرك المكبسي أثقل من وقود النفاث',
      ],
      answer: 1,
      explain: 'من المعادلة η_prp = 2/(1 + V_e/V_∞) ومن فاقد الطاقة الحركية ½ṁ(V_e − V_∞)² يتضح أن تسريع كتلة كبيرة بفارق سرعة ضئيل يمنح كفاءة دافعية تتجاوز 90% مقابل ~50% فقط للنفاث عندما V_e = 3 V_∞ (Section 14.2.3).',
    },
    {
      type: 'quiz',
      question: 'أين يظهر الهبوط الحاد في منحنى الدفع لمحرك Turboprop حسب نموذج ماتينغلي (Eqs. 14-68 to 14-70) عند TR = 1.072؟',
      options: [
        'مباشرة عند تجاوز M_∞ = 0.1 بسبب حد درجة حرارة دخول التوربين وارتفاع حرارة الركود',
        'عند M_∞ = 0.85 فقط في طبقة الستراتوسفير',
        'لا يتغير دفع التوربوبروب إطلاقاً لا بالارتفاع ولا بسرعة الطيران',
        'يزداد الدفع بمقدار الضعف عند ارتفاع 7800 ft',
      ],
      answer: 0,
      explain: 'بين M = 0 وM = 0.1 يعمل التوربوبروب بدفع ثابت نسبياً F = F_SL δ_0، وفوق M = 0.1 يدخل الحد −0.96(M_∞ − 0.1)^0.25 فيُحدث انحداراً حاداً، كما يهبط أقصى دفع إلى ~75% عند ارتفاع 7800 ft (Section 14.3.2).',
    },

    // =========================================================================
    // SUMMARY
    // =========================================================================
    {
      type: 'summary',
      points: [
        'يعتمد التنبؤ بدفع المحرك في التصميم المفاهيمي على معادلات حفظ الكتلة وكمية الحركة والطاقة ضمن حجم تحكم أويلري، مع التوصيف الأيزنتروبي لدرجة حرارة الركود T₀ وضغط الركود p₀.',
        'تحكم معادلة الدفع العامة F_NET = p_e A_e − p_i A_i + ṁ_e V_e − ṁ_i V_i (Eq. 14-35) جميع محركات الدفع الردّي من النفاثات الصافية والمروحية التوربينية إلى المراوح والصواريخ.',
        'الكفاءة الدافعية η_prp = 2/(1 + V_e/V_∞) تمنح المراوح تفوقاً واضحاً بالسرعات المنخفضة، بينما تتحقق الكفاءة الكلية المثلى η_o = η_prp·η_th نظرياً عند V_e = 2 V_∞.',
        'يُقدّم نموذج ماتينغلي (Mattingly Model) ومعامل الخانق/انكسار ثيتا (TR & Theta Break) علاقات جبرية دقيقة لحساب F/F_SL وTSFC كدالة في الارتفاع ورقم ماخ لمحركات Turboprop وTurbojet وLow/High-BPR Turbofan.',
        'يجمع روتين الحاسوب الشامل (Section 14.3.5) الأوضاع السبعة من المكبس (Gagg & Ferrar) إلى المروحي التوربيني عالي التمرير لربط الدفع مباشرة بمنحنيات الأداء والمدى.',
      ],
    },
  ],
};
