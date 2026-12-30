export type BurgerCategory = 'bun' | 'protein' | 'cheese' | 'sauce' | 'veggie';

export interface BurgerIngredient {
  id: string;
  name: string;
  category: BurgerCategory;
  price: number; // Exact IQD
  spicy?: boolean;
  color: string;
  height: number; // Visual stack spacing px
  layerWeight: number; // Z-order priority inside stack
  shortTag?: string;
}

export interface FixedBurgerPreset {
  id: string;
  name: string;
  tagline: string;
  calories: string;
  badge?: string;
  photo: string; // Real commercial studio photograph!
  bunId: string;
  layers: string[]; // Exact ingredient ids (single source of truth!)
}

export const BURGER_CATEGORIES: { id: BurgerCategory; label: string; max?: number }[] = [
  { id: 'bun', label: 'الخبز' },
  { id: 'protein', label: 'اللحم', max: 5 },
  { id: 'cheese', label: 'الجبن', max: 3 },
  { id: 'sauce', label: 'الصوصات', max: 4 },
  { id: 'veggie', label: 'الخضار', max: 6 },
];

export const BURGER_INGREDIENTS: BurgerIngredient[] = [
  // Buns (base price)
  { id: 'bun-brioche', name: 'خبز بريوش', category: 'bun', price: 3000, color: '#D98E32', height: 22, layerWeight: 0, shortTag: 'ذهبي' },
  { id: 'bun-sesame', name: 'خبز سمسم', category: 'bun', price: 2500, color: '#C9832E', height: 22, layerWeight: 0, shortTag: 'كلاسيك' },
  { id: 'bun-pretzel', name: 'خبز بريتزل', category: 'bun', price: 3500, color: '#70381C', height: 22, layerWeight: 0, shortTag: 'فخم' },
  { id: 'bun-potato', name: 'خبز بطاطا', category: 'bun', price: 3000, color: '#E3A441', height: 22, layerWeight: 0, shortTag: 'طري' },
  { id: 'bun-lettuce', name: 'لفافة خس', category: 'bun', price: 2000, color: '#569E3B', height: 18, layerWeight: 0, shortTag: 'لايت' },

  // Proteins (max 5)
  { id: 'patty-iraqi', name: 'لحم عراقي مشوي', category: 'protein', price: 3500, color: '#5E2C1B', height: 26, layerWeight: 10 },
  { id: 'patty-smash', name: 'سماش لحم مقرمش', category: 'protein', price: 3000, color: '#4A2013', height: 20, layerWeight: 11 },
  { id: 'patty-crispy', name: 'كرسبي صدر دجاج', category: 'protein', price: 3500, color: '#C97B24', height: 27, layerWeight: 12 },
  { id: 'patty-grilled', name: 'دجاج مشوي بالأعشاب', category: 'protein', price: 3250, color: '#B06E35', height: 23, layerWeight: 12 },
  { id: 'patty-veggie', name: 'فطيرة خضار مقرمشة', category: 'protein', price: 2750, color: '#587032', height: 23, layerWeight: 11 },

  // Cheese (max 3)
  { id: 'cheese-american', name: 'جبن أمريكي', category: 'cheese', price: 1000, color: '#F5A623', height: 10, layerWeight: 20 },
  { id: 'cheese-cheddar', name: 'جبن تشيدر معتق', category: 'cheese', price: 1250, color: '#E57A14', height: 10, layerWeight: 21 },
  { id: 'cheese-swiss', name: 'جبن سويسري', category: 'cheese', price: 1250, color: '#F2DE9A', height: 10, layerWeight: 22 },

  // Sauces (max 4)
  { id: 'sauce-classic', name: 'صلصة كلاسيك', category: 'sauce', price: 750, color: '#E28A5B', height: 8, layerWeight: 30 },
  { id: 'sauce-dynamite', name: 'صلصة ديناميت', category: 'sauce', price: 1000, spicy: true, color: '#DF4320', height: 8, layerWeight: 31 },
  { id: 'sauce-cheddar', name: 'صلصة تشيدر', category: 'sauce', price: 1000, color: '#F6B11B', height: 8, layerWeight: 32 },
  { id: 'sauce-bbq', name: 'مايو باربكيو', category: 'sauce', price: 1000, color: '#572017', height: 8, layerWeight: 31 },
  { id: 'sauce-garlic', name: 'مايو ثوم', category: 'sauce', price: 750, color: '#F1E8D2', height: 8, layerWeight: 30 },
  { id: 'sauce-buffalo', name: 'صلصة بوفالو', category: 'sauce', price: 1000, spicy: true, color: '#C62828', height: 8, layerWeight: 31 },
  { id: 'sauce-truffle', name: 'صلصة ترافل', category: 'sauce', price: 1500, color: '#8A7B6A', height: 8, layerWeight: 32 },
  { id: 'sauce-honey', name: 'عسل وخردل', category: 'sauce', price: 1000, color: '#E0A822', height: 8, layerWeight: 30 },
  { id: 'sauce-ranch', name: 'صلصة رانش', category: 'sauce', price: 750, color: '#EFECE3', height: 8, layerWeight: 30 },

  // Veggies & Extras (max 6)
  { id: 'veg-lettuce', name: 'خس مقرمش', category: 'veggie', price: 0, color: '#61B136', height: 12, layerWeight: 40 },
  { id: 'veg-tomato', name: 'طماطم طازجة', category: 'veggie', price: 0, color: '#D73229', height: 11, layerWeight: 41 },
  { id: 'veg-jalapeno', name: 'هالابينو حار', category: 'veggie', price: 0, spicy: true, color: '#4B8E2C', height: 9, layerWeight: 44 },
  { id: 'veg-onion', name: 'بصل أحمر', category: 'veggie', price: 0, color: '#9D3B78', height: 9, layerWeight: 42 },
  { id: 'veg-pickles', name: 'مخلل خيار', category: 'veggie', price: 0, color: '#789331', height: 8, layerWeight: 43 },
  { id: 'veg-coleslaw', name: 'كول سلو', category: 'veggie', price: 500, color: '#E8DFB9', height: 14, layerWeight: 45 },
  { id: 'veg-rings', name: 'حلقات بصل مقرمشة', category: 'veggie', price: 1000, color: '#D28A28', height: 15, layerWeight: 46 },
  { id: 'veg-avocado', name: 'شرائح أفوكادو', category: 'veggie', price: 1250, color: '#82A83A', height: 11, layerWeight: 43 },
  { id: 'veg-egg', name: 'بيض مقلي', category: 'veggie', price: 1000, color: '#F9C326', height: 12, layerWeight: 47 },
];

export const INGREDIENT_MAP = new Map<string, BurgerIngredient>(
  BURGER_INGREDIENTS.map((item) => [item.id, item])
);

// Exact 6 fixed signature burgers requested by Ayman ("ست برجر ثابتة")!
export const FIXED_BURGERS: FixedBurgerPreset[] = [
  {
    id: 'sig-baghdad',
    name: 'سموكنغ بغداد',
    tagline: 'لحم عراقي مزدوج + جبن تشيدر + حلقات بصل + مايو باربكيو',
    calories: '780 سعرة',
    badge: 'الأكثر طلباً',
    photo: './assets/sig-baghdad.jpg',
    bunId: 'bun-pretzel',
    layers: ['patty-iraqi', 'cheese-cheddar', 'patty-iraqi', 'sauce-bbq', 'veg-rings', 'veg-pickles'],
  },
  {
    id: 'sig-classic',
    name: 'كلاسيك لحم عراقي',
    tagline: 'لحم مشوي على الفحم + أمريكي + خس وطماطم ومخلل + صلصة كلاسيك',
    calories: '590 سعرة',
    badge: 'كلاسيك',
    photo: './assets/sig-classic.jpg',
    bunId: 'bun-sesame',
    layers: ['veg-lettuce', 'patty-iraqi', 'cheese-american', 'veg-tomato', 'sauce-classic'],
  },
  {
    id: 'sig-dynamite',
    name: 'كرسبي دجاج ديناميت',
    tagline: 'صدر دجاج ذهبي مقرمش + هالابينو + كول سلو + صلصة ديناميت حارة',
    calories: '680 سعرة',
    badge: 'حار',
    photo: './assets/sig-dynamite.jpg',
    bunId: 'bun-brioche',
    layers: ['veg-lettuce', 'patty-crispy', 'cheese-cheddar', 'sauce-dynamite', 'veg-jalapeno'],
  },
  {
    id: 'sig-truffle',
    name: 'ترافل سويسري فخم',
    tagline: 'لحم عراقي + جبن سويسري مثقب + بصل أحمر + صلصة ترافل غنية',
    calories: '650 سعرة',
    badge: 'شيف',
    photo: './assets/sig-truffle.jpg',
    bunId: 'bun-brioche',
    layers: ['patty-iraqi', 'cheese-swiss', 'sauce-truffle', 'veg-onion', 'veg-lettuce'],
  },
  {
    id: 'sig-smash',
    name: 'دبل تشيز سماش',
    tagline: 'طبقتين سماش مقرمش + دبل جبن + بيض مقلي + صلصة تشيدر',
    calories: '740 سعرة',
    badge: 'مقرمش',
    photo: './assets/sig-smash.jpg',
    bunId: 'bun-potato',
    layers: ['patty-smash', 'cheese-american', 'patty-smash', 'sauce-cheddar', 'veg-egg'],
  },
  {
    id: 'sig-green',
    name: 'أفوكادو لايت',
    tagline: 'دجاج مشوي بالأعشاب + أفوكادو + طماطم + رانش داخل لفافة خس',
    calories: '410 سعرة',
    badge: 'صحي',
    photo: './assets/sig-green.jpg',
    bunId: 'bun-lettuce',
    layers: ['patty-grilled', 'veg-tomato', 'veg-lettuce', 'sauce-ranch'],
  },
];

// 10 animated hero visual ingredient chips ("وعشرة رسوم بصفها")
export const HERO_TEN_GRAPHICS: { id: string; label: string; color: string; ingId: string }[] = [
  { id: 'hg-1', label: 'خبز بريوش', color: '#E09B38', ingId: 'bun-brioche' },
  { id: 'hg-2', label: 'لحم عراقي', color: '#6E2D1A', ingId: 'patty-iraqi' },
  { id: 'hg-3', label: 'جبن ذايب', color: '#F5A623', ingId: 'cheese-cheddar' },
  { id: 'hg-4', label: 'كرسبي دجاج', color: '#CE7E22', ingId: 'patty-crispy' },
  { id: 'hg-5', label: 'ديناميت حار', color: '#D9381E', ingId: 'sauce-dynamite' },
  { id: 'hg-6', label: 'خس مقرمش', color: '#58A733', ingId: 'veg-lettuce' },
  { id: 'hg-7', label: 'طماطم', color: '#D33229', ingId: 'veg-tomato' },
  { id: 'hg-8', label: 'هالابينو', color: '#418322', ingId: 'veg-jalapeno' },
  { id: 'hg-9', label: 'حلقات بصل', color: '#C68222', ingId: 'veg-rings' },
  { id: 'hg-10', label: 'ترافل', color: '#6E6153', ingId: 'sauce-truffle' },
];

export function calcBurgerPrice(bunId: string, layerIds: string[]): number {
  const bun = INGREDIENT_MAP.get(bunId);
  const base = bun ? bun.price : 3000;
  const extras = layerIds.reduce((sum, id) => sum + (INGREDIENT_MAP.get(id)?.price ?? 0), 0);
  return base + extras;
}
