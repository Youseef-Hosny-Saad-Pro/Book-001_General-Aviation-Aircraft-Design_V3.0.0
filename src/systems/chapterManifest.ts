/**
 * Book table of contents. Add a chapter folder + one entry here and it appears
 * in navigation. Content itself is lazy-loaded by ChapterRegistry.
 */
export interface ChapterMeta {
  id: string;
  number: number;
  part: string;
  title: string;
  kicker: string;
}

export const PARTS = [
  'الجزء الأول · أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
  'الجزء الثاني · أسس الديناميكا الهوائية (Aerodynamics Foundations)',
  'الجزء الثالث · تصميم الجناح (Wing Design)',
  'الجزء الرابع · طريقة الشبيكة الدوامية (Vortex Lattice Method)',
  'الجزء الخامس · تطبيقات التصميم (Design Applications)',
] as const;

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'chapter-01',
    number: 1,
    part: PARTS[0],
    kicker: 'أساسيات هندسة الطيران (Aerospace Engineering Fundamentals)',
    title: 'عملية تصميم الطائرات (The Aircraft Design Process)',
  },
  {
    id: 'chapter-02',
    number: 2,
    part: PARTS[0],
    kicker: 'تحليل التكاليف واقتصاديات التصميم (Aircraft Cost Analysis)',
    title: 'تحليل تكاليف الطائرات (Aircraft Cost Analysis)',
  },
  {
    id: 'chapter-03',
    number: 3,
    part: PARTS[0],
    kicker: 'التحجيم الأولي وتحليل القيود (Initial Sizing & Constraint Analysis)',
    title: 'التحجيم الأولي للطائرات (Initial Sizing)',
  },
  {
    id: 'chapter-04',
    number: 4,
    part: PARTS[0],
    kicker: 'تخطيط تكوين الطائرة (Aircraft Configuration Layout)',
    title: 'تخطيط تكوين الطائرة (Aircraft Configuration Layout)',
  },
  {
    id: 'chapter-05',
    number: 5,
    part: PARTS[0],
    kicker: 'التخطيط الهيكلي للطائرة (Aircraft Structural Layout)',
    title: 'التخطيط الهيكلي للطائرة (Aircraft Structural Layout)',
  },
  {
    id: 'chapter-06',
    number: 6,
    part: PARTS[0],
    kicker: 'تحليل أوزان الطائرة (Aircraft Weight Analysis)',
    title: 'تحليل أوزان الطائرة (Aircraft Weight Analysis)',
  },
  {
    id: 'chapter-07',
    number: 7,
    part: PARTS[0],
    kicker: 'اختيار وحدة القدرة والمحرك (Selecting the Powerplant)',
    title: 'اختيار وحدة القدرة والمحرك (Selecting the Powerplant)',
  },
  {
    id: 'chapter-08',
    number: 8,
    part: PARTS[1],
    kicker: 'تشريح مقطع الجناح (The Anatomy of the Airfoil)',
    title: 'تشريح مقطع الجناح (The Anatomy of the Airfoil)',
  },
  {
    id: 'chapter-09',
    number: 9,
    part: PARTS[2],
    kicker: 'تشريح الجناح (The Anatomy of the Wing)',
    title: 'تشريح الجناح (The Anatomy of the Wing)',
  },
  {
    id: 'chapter-10',
    number: 10,
    part: PARTS[2],
    kicker: 'تشريح تعزيز الرفع (The Anatomy of Lift Enhancement)',
    title: 'تشريح تعزيز الرفع (The Anatomy of Lift Enhancement)',
  },
  {
    id: 'chapter-11',
    number: 11,
    part: PARTS[2],
    kicker: 'تشريح الذيل (The Anatomy of the Tail)',
    title: 'تشريح الذيل (The Anatomy of the Tail)',
  },
  {
    id: 'chapter-12',
    number: 12,
    part: PARTS[2],
    kicker: 'تشريح جسم الطائرة (The Anatomy of the Fuselage)',
    title: 'تشريح جسم الطائرة (The Anatomy of the Fuselage)',
  },
  {
    id: 'chapter-13',
    number: 13,
    part: PARTS[2],
    kicker: 'تشريح عدة الهبوط (The Anatomy of the Landing Gear)',
    title: 'تشريح عدة الهبوط (The Anatomy of the Landing Gear)',
  },
  {
    id: 'chapter-14',
    number: 14,
    part: PARTS[4],
    kicker: 'نمذجة الدفع للتوربينات الغازية (Thrust Modeling for Gas Turbines)',
    title: 'نمذجة الدفع للتوربينات الغازية (Thrust Modeling for Gas Turbines)',
  },
  {
    id: 'chapter-15',
    number: 15,
    part: PARTS[4],
    kicker: 'نمذجة الدفع للمراوح (Thrust Modeling for Propellers)',
    title: 'نمذجة الدفع للمراوح (Thrust Modeling for Propellers)',
  },
  {
    id: 'chapter-16',
    number: 16,
    part: PARTS[4],
    kicker: 'تحليل مقاومة الطائرة (Aircraft Drag Analysis)',
    title: 'تحليل مقاومة الطائرة (Aircraft Drag Analysis)',
  },
  {
    id: 'chapter-17',
    number: 17,
    part: PARTS[4],
    kicker: 'مقدمة في أداء الطائرات (Performance—Introduction)',
    title: 'مقدمة في أداء الطائرات (Performance—Introduction)',
  },
  {
    id: 'chapter-18',
    number: 18,
    part: PARTS[4],
    kicker: 'أداء الإقلاع (Performance—Take-Off)',
    title: 'أداء الإقلاع (Performance—Take-Off)',
  },
];

export function chapterMeta(id: string): ChapterMeta {
  return CHAPTERS.find((c) => c.id === id) ?? CHAPTERS[0];
}

export function chapterIndex(id: string): number {
  const i = CHAPTERS.findIndex((c) => c.id === id);
  return i < 0 ? 0 : i;
}
