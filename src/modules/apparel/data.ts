import { rate } from "../../catalog";
export type ApparelCategory = 'hoodie' | 'pants' | 'dress';

export type ApparelSize = 'S' | 'M' | 'L' | 'XL' | '2XL' | '3XL';

export interface Colorway {
  id: string;
  name: string;
  hex: string;
  shade: string;
  accent: string;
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

export const COLORWAYS: Colorway[] = [
  { id: 'ink', name: 'فحمي', hex: '#1E1F22', shade: '#0F1012', accent: '#E5E7EB' },
  { id: 'cobalt', name: 'كوبالت', hex: '#2251D1', shade: '#13318B', accent: '#93C5FD' },
  { id: 'forest', name: 'زيتي غابة', hex: '#1F4B3B', shade: '#112B22', accent: '#D6D3C4' },
  { id: 'ash', name: 'رمادي', hex: '#C8CBD0', shade: '#9297A0', accent: '#1F2937' },
  { id: 'oat', name: 'بيج شوفان', hex: '#DDD2BE', shade: '#B5A68E', accent: '#44403C' },
  { id: 'wine', name: 'عنابي', hex: '#6E1E2E', shade: '#42101B', accent: '#FDE68A' },
];

export const APPAREL_CATEGORIES: { id: string; label: string }[] = [
  { id: 'all', label: 'الكل (6 هوديات حقيقية)' },
  ...COLORWAYS.map((c) => ({ id: c.id, label: c.name })),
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

// All 6 items map 1:1 to REAL studio-photographed heavyweight 470gsm hoodies on wooden hangers!
export const APPAREL_ITEMS: ApparelItem[] = [
  {
    id: 'hd-ink',
    category: 'hoodie',
    name: 'هودي بغداد فحمي',
    code: '01 / 06',
    price: rate("hd-ink"),
    fabric: 'قطن مصفح ثقيل 470gsm · قصة أوفرسايز مريحة',
    defaultColorId: 'ink',
  },
  {
    id: 'hd-cobalt',
    category: 'hoodie',
    name: 'هودي كوبالت ملكي',
    code: '02 / 06',
    price: rate("hd-cobalt"),
    fabric: 'فليس ناعم من الداخل · أكتاف ساقطة وقبعة مبطنة',
    defaultColorId: 'cobalt',
  },
  {
    id: 'hd-forest',
    category: 'hoodie',
    name: 'هودي أوف داي زيتي',
    code: '03 / 06',
    price: rate("hd-forest"),
    fabric: 'صباغة ألوان هادئة ثابتة · أكمام مضلعة متينة',
    defaultColorId: 'forest',
  },
  {
    id: 'hd-ash',
    category: 'hoodie',
    name: 'هودي هيذر رمادي',
    code: '04 / 06',
    price: rate("hd-ash"),
    fabric: 'قطن مصفح خفيف التموج · مثالي يومياً',
    defaultColorId: 'ash',
  },
  {
    id: 'hd-oat',
    category: 'hoodie',
    name: 'هودي شوفان كريمي',
    code: '05 / 06',
    price: rate("hd-oat"),
    fabric: 'لون بيج دافي · خامة 470gsm فاخرة',
    defaultColorId: 'oat',
  },
  {
    id: 'hd-wine',
    category: 'hoodie',
    name: 'هودي عنابي فاخر',
    code: '06 / 06',
    price: rate("hd-wine"),
    fabric: 'لون عنابي عميق · خياطة مزدوجة متينة',
    defaultColorId: 'wine',
  },
];
