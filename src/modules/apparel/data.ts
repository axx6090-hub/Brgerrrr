export type ApparelCategory = 'hoodie' | 'pants' | 'dress';

export type ApparelSize = 'S' | 'M' | 'L' | 'XL' | '2XL' | '3XL';

export interface Colorway {
  id: string;
  name: string;
  hex: string;
  shade: string;
  accent: string; // lining / drawstring / zipper contrast
}

export interface ApparelItem {
  id: string;
  category: ApparelCategory;
  name: string;
  code: string;
  price: number; // IQD
  fabric: string;
  defaultColorId: string;
}

export const APPAREL_CATEGORIES: { id: ApparelCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'الكل (الخزانة)' },
  { id: 'hoodie', label: 'هوديات' },
  { id: 'pants', label: 'بنطلونات' },
  { id: 'dress', label: 'فساتين' },
];

export const COLORWAYS: Colorway[] = [
  { id: 'ink', name: 'فحمي', hex: '#1E1F22', shade: '#0F1012', accent: '#E5E7EB' },
  { id: 'cobalt', name: 'كوبالت', hex: '#2251D1', shade: '#13318B', accent: '#93C5FD' },
  { id: 'forest', name: 'زيتي غابة', hex: '#1F4B3B', shade: '#112B22', accent: '#D6D3C4' },
  { id: 'ash', name: 'رمادي', hex: '#C8CBD0', shade: '#9297A0', accent: '#1F2937' },
  { id: 'oat', name: 'بيج شوفان', hex: '#DDD2BE', shade: '#B5A68E', accent: '#44403C' },
  { id: 'wine', name: 'عنابي', hex: '#6E1E2E', shade: '#42101B', accent: '#FDE68A' },
];

export const SIZE_SPECS: Record<ApparelSize, { chest: string; length: string; scale: number }> = {
  S: { chest: '54 سم', length: '68 سم', scale: 0.92 },
  M: { chest: '57 سم', length: '70 سم', scale: 0.97 },
  L: { chest: '60 سم', length: '72 سم', scale: 1.02 },
  XL: { chest: '63 سم', length: '74 سم', scale: 1.07 },
  '2XL': { chest: '66 سم', length: '76 سم', scale: 1.11 },
  '3XL': { chest: '70 سم', length: '79 سم', scale: 1.15 },
};

export const SIZES: ApparelSize[] = ['S', 'M', 'L', 'XL', '2XL', '3XL'];

export const APPAREL_ITEMS: ApparelItem[] = [
  {
    id: 'hd-01',
    category: 'hoodie',
    name: 'هودي بغداد ثقيل',
    code: '01 / 09',
    price: 45000,
    fabric: 'قطن مصفح ثقيل 470gsm · قصة أوفرسايز مريحة',
    defaultColorId: 'ink',
  },
  {
    id: 'hd-02',
    category: 'hoodie',
    name: 'هودي كوبالت كلاسيك',
    code: '02 / 09',
    price: 48000,
    fabric: 'فليس ناعم من الداخل · أكتاف ساقطة وقبعة مبطنة',
    defaultColorId: 'cobalt',
  },
  {
    id: 'hd-03',
    category: 'hoodie',
    name: 'هودي أوف داي زيتي',
    code: '03 / 09',
    price: 46000,
    fabric: 'صباغة ألوان هادئة ثابتة · أكمام مضلعة متينة',
    defaultColorId: 'forest',
  },
  {
    id: 'pt-01',
    category: 'pants',
    name: 'بنطلون كارغو واسع',
    code: '04 / 09',
    price: 38000,
    fabric: 'قطن تويل متين · جيوب جانبية ورباط خصر مخفي',
    defaultColorId: 'oat',
  },
  {
    id: 'pt-02',
    category: 'pants',
    name: 'بنطلون سويت فحمي',
    code: '05 / 09',
    price: 34000,
    fabric: 'قطن ناعم دافي 420gsm · مثالي يومياً',
    defaultColorId: 'ink',
  },
  {
    id: 'pt-03',
    category: 'pants',
    name: 'بنطلون جينز رمادي',
    code: '06 / 09',
    price: 42000,
    fabric: 'قصة مستقيمة مريحة · خياطة مزدوجة',
    defaultColorId: 'ash',
  },
  {
    id: 'dr-01',
    category: 'dress',
    name: 'فستان سهرة عنابي',
    code: '07 / 09',
    price: 85000,
    fabric: 'ساتان انسيابي لامع · طيات جانبية أنيقة',
    defaultColorId: 'wine',
  },
  {
    id: 'dr-02',
    category: 'dress',
    name: 'فستان ميدي كريمي',
    code: '08 / 09',
    price: 78000,
    fabric: 'كريب فاخر مبطن · قصة ناعمة للمناسبات',
    defaultColorId: 'oat',
  },
  {
    id: 'dr-03',
    category: 'dress',
    name: 'فستان كلاسيك أسود',
    code: '09 / 09',
    price: 82000,
    fabric: 'مخمل خفيف راقي · سحاب خلفي مخفي',
    defaultColorId: 'ink',
  },
];
