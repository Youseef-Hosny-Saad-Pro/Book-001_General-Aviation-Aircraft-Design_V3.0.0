/**
 * The engineering-office cast used throughout the book.
 * Names follow the project's mandatory renaming table. The supplied 001.html
 * reference contains no characters, so these personalities are newly authored
 * for this book rather than extracted from it.
 */
export interface Character {
  name: string;
  role: string;
  initials: string;
  tone: 'chief' | 'junior' | 'aero' | 'cafe';
}

export const CAST: Record<'chief' | 'junior' | 'aero' | 'cafe', Character> = {
  chief: {
    name: 'م/ حسن حسني',
    role: 'كبير مهندسي التصميم',
    initials: 'ح.ح',
    tone: 'chief',
  },
  junior: {
    name: 'م/ هاني رمزي',
    role: 'مهندس مشروع · سنة أولى في المكتب',
    initials: 'ه.ر',
    tone: 'junior',
  },
  aero: {
    name: 'م/ نيللي كريم',
    role: 'مهندسة ديناميكا هوائية',
    initials: 'ن.ك',
    tone: 'aero',
  },
  cafe: {
    name: 'طلعت زكريا',
    role: 'مسؤول البوفيه · شاهد عيان على كل تجربة',
    initials: 'ط.ز',
    tone: 'cafe',
  },
};
