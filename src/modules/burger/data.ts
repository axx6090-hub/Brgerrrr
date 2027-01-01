import { rate } from "../../catalog";
export type BurgerCategory = "bun" | "protein" | "cheese" | "sauce" | "veggie";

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
  calories: string;
  menuPrice?: number;
  badge?: string;
  photo: string; // Real commercial studio photograph!
  bunId: string;
  layers: string[]; // Exact ingredient ids (single source of truth!)
}

export const BURGER_CATEGORIES: {
  id: BurgerCategory;
  label: string;
  max?: number;
}[] = [
  { id: "bun", label: "الخبز" },
  { id: "protein", label: "الحشوة", max: 5 },
  { id: "cheese", label: "الجبن", max: 3 },
  { id: "sauce", label: "الصوصات", max: 4 },
  { id: "veggie", label: "الخضار", max: 6 },
];

export const BURGER_INGREDIENTS: BurgerIngredient[] = [
  // Buns (base price)
  {
    id: "bun-brioche",
    name: "خبز بريوش",
    category: "bun",
    price: rate("bun-brioche"),
    color: "#D98E32",
    height: 22,
    layerWeight: 0,
    shortTag: "ذهبي",
  },
  {
    id: "bun-sesame",
    name: "خبز سمسم",
    category: "bun",
    price: rate("bun-sesame"),
    color: "#C9832E",
    height: 22,
    layerWeight: 0,
    shortTag: "كلاسيك",
  },
  {
    id: "bun-pretzel",
    name: "خبز بريتزل",
    category: "bun",
    price: rate("bun-pretzel"),
    color: "#70381C",
    height: 22,
    layerWeight: 0,
    shortTag: "فخم",
  },
  {
    id: "bun-potato",
    name: "خبز بطاطا",
    category: "bun",
    price: rate("bun-potato"),
    color: "#E3A441",
    height: 22,
    layerWeight: 0,
    shortTag: "طري",
  },
  {
    id: "bun-lettuce",
    name: "لفافة خس",
    category: "bun",
    price: rate("bun-lettuce"),
    color: "#569E3B",
    height: 18,
    layerWeight: 0,
    shortTag: "لايت",
  },

  // Proteins (max 5)
  {
    id: "patty-iraqi",
    name: "لحم عراقي مشوي",
    category: "protein",
    price: rate("patty-iraqi"),
    color: "#5E2C1B",
    height: 26,
    layerWeight: 10,
  },
  {
    id: "patty-smash",
    name: "سماش لحم مقرمش",
    category: "protein",
    price: rate("patty-smash"),
    color: "#4A2013",
    height: 20,
    layerWeight: 11,
  },
  {
    id: "patty-crispy",
    name: "كرسبي صدر دجاج",
    category: "protein",
    price: rate("patty-crispy"),
    color: "#C97B24",
    height: 27,
    layerWeight: 12,
  },
  {
    id: "patty-grilled",
    name: "دجاج مشوي بالأعشاب",
    category: "protein",
    price: rate("patty-grilled"),
    color: "#B06E35",
    height: 23,
    layerWeight: 12,
  },
  {
    id: "patty-veggie",
    name: "فطيرة خضار مقرمشة",
    category: "protein",
    price: rate("patty-veggie"),
    color: "#587032",
    height: 23,
    layerWeight: 11,
  },

  // Cheese (max 3)
  {
    id: "cheese-american",
    name: "جبن أمريكي",
    category: "cheese",
    price: rate("cheese-american"),
    color: "#F5A623",
    height: 10,
    layerWeight: 20,
  },
  {
    id: "cheese-cheddar",
    name: "جبن تشيدر معتق",
    category: "cheese",
    price: rate("cheese-cheddar"),
    color: "#E57A14",
    height: 10,
    layerWeight: 21,
  },
  {
    id: "cheese-swiss",
    name: "جبن سويسري",
    category: "cheese",
    price: rate("cheese-swiss"),
    color: "#F2DE9A",
    height: 10,
    layerWeight: 22,
  },

  // Sauces (max 4)
  {
    id: "sauce-classic",
    name: "صلصة كلاسيك",
    category: "sauce",
    price: rate("sauce-classic"),
    color: "#E28A5B",
    height: 8,
    layerWeight: 30,
  },
  {
    id: "sauce-dynamite",
    name: "صلصة ديناميت",
    category: "sauce",
    price: rate("sauce-dynamite"),
    spicy: true,
    color: "#DF4320",
    height: 8,
    layerWeight: 31,
  },
  {
    id: "sauce-cheddar",
    name: "صلصة تشيدر",
    category: "sauce",
    price: rate("sauce-cheddar"),
    color: "#F6B11B",
    height: 8,
    layerWeight: 32,
  },
  {
    id: "sauce-bbq",
    name: "مايو باربكيو",
    category: "sauce",
    price: rate("sauce-bbq"),
    color: "#572017",
    height: 8,
    layerWeight: 31,
  },
  {
    id: "sauce-garlic",
    name: "مايو ثوم",
    category: "sauce",
    price: rate("sauce-garlic"),
    color: "#F1E8D2",
    height: 8,
    layerWeight: 30,
  },
  {
    id: "sauce-buffalo",
    name: "صلصة بوفالو",
    category: "sauce",
    price: rate("sauce-buffalo"),
    spicy: true,
    color: "#C62828",
    height: 8,
    layerWeight: 31,
  },
  {
    id: "sauce-truffle",
    name: "صلصة ترافل",
    category: "sauce",
    price: rate("sauce-truffle"),
    color: "#8A7B6A",
    height: 8,
    layerWeight: 32,
  },
  {
    id: "sauce-honey",
    name: "عسل وخردل",
    category: "sauce",
    price: rate("sauce-honey"),
    color: "#E0A822",
    height: 8,
    layerWeight: 30,
  },
  {
    id: "sauce-ranch",
    name: "صلصة رانش",
    category: "sauce",
    price: rate("sauce-ranch"),
    color: "#EFECE3",
    height: 8,
    layerWeight: 30,
  },

  // Veggies & Extras (max 6)
  {
    id: "veg-lettuce",
    name: "خس مقرمش",
    category: "veggie",
    price: rate("veg-lettuce"),
    color: "#61B136",
    height: 12,
    layerWeight: 40,
  },
  {
    id: "veg-tomato",
    name: "طماطم طازجة",
    category: "veggie",
    price: rate("veg-tomato"),
    color: "#D73229",
    height: 11,
    layerWeight: 41,
  },
  {
    id: "veg-jalapeno",
    name: "هالابينو حار",
    category: "veggie",
    price: rate("veg-jalapeno"),
    spicy: true,
    color: "#4B8E2C",
    height: 9,
    layerWeight: 44,
  },
  {
    id: "veg-onion",
    name: "بصل أحمر",
    category: "veggie",
    price: rate("veg-onion"),
    color: "#9D3B78",
    height: 9,
    layerWeight: 42,
  },
  {
    id: "veg-pickles",
    name: "مخلل خيار",
    category: "veggie",
    price: rate("veg-pickles"),
    color: "#789331",
    height: 8,
    layerWeight: 43,
  },
  {
    id: "veg-coleslaw",
    name: "كول سلو",
    category: "veggie",
    price: rate("veg-coleslaw"),
    color: "#E8DFB9",
    height: 14,
    layerWeight: 45,
  },
  {
    id: "veg-rings",
    name: "حلقات بصل مقرمشة",
    category: "veggie",
    price: rate("veg-rings"),
    color: "#D28A28",
    height: 15,
    layerWeight: 46,
  },
  {
    id: "veg-avocado",
    name: "شرائح أفوكادو",
    category: "veggie",
    price: rate("veg-avocado"),
    color: "#82A83A",
    height: 11,
    layerWeight: 43,
  },
  {
    id: "veg-egg",
    name: "بيض مقلي",
    category: "veggie",
    price: rate("veg-egg"),
    color: "#F9C326",
    height: 12,
    layerWeight: 47,
  },
];

export const INGREDIENT_MAP = new Map<string, BurgerIngredient>(
  BURGER_INGREDIENTS.map((item) => [item.id, item]),
);

// Exact 6 fixed signature burgers requested by Ayman ("ست برجر ثابتة")!
export const JOE: FixedBurgerPreset[] = [
  {id:"joe-fire", name:"برجر لوسي", calories:"≈ 820 سعرة", badge:"حار جداً", menuPrice:rate("joe-fire"), photo:"./assets/joe/hd-0.webp", bunId:"bun-brioche", layers:["patty-crispy","sauce-dynamite","veg-jalapeno","veg-coleslaw"]},
  {id:"joe-ranch", name:"برجر موسي", calories:"≈ 860 سعرة", badge:"دجاج", menuPrice:rate("joe-ranch"), photo:"./assets/joe/hd-1.webp", bunId:"bun-brioche", layers:["patty-crispy","sauce-ranch","veg-lettuce"]},
  {id:"joe-honey", name:"برجر هوني", calories:"≈ 790 سعرة", badge:"دجاج", menuPrice:rate("joe-honey"), photo:"./assets/joe/hd-2.webp", bunId:"bun-brioche", layers:["patty-crispy","sauce-honey","veg-pickles"]},
  {id:"joe-nashville", name:"برجر روكي", calories:"≈ 820 سعرة", badge:"حار", menuPrice:rate("joe-nashville"), photo:"./assets/joe/hd-3.webp", bunId:"bun-brioche", layers:["patty-crispy","sauce-buffalo","veg-pickles"]},
  {id:"joe-classic", name:"برجر روني", calories:"≈ 730 سعرة", badge:"لحم", menuPrice:rate("joe-classic"), photo:"./assets/sig-classic.jpg", bunId:"bun-brioche", layers:["patty-iraqi","cheese-american","sauce-classic"]},
  {id:"joe-truffle", name:"برجر توني", calories:"≈ 740 سعرة", badge:"لحم", menuPrice:rate("joe-truffle"), photo:"./assets/sig-truffle.jpg", bunId:"bun-brioche", layers:["patty-iraqi","cheese-cheddar","sauce-truffle"]},
];

export function menuPrice(item: FixedBurgerPreset) {
  return item.menuPrice ?? calcBurgerPrice(item.bunId, item.layers);
}

export const FIXED_BURGERS: FixedBurgerPreset[] = [
  {
    id: "sig-baghdad",
    name: "برجر سموكي",
    calories: "780 سعرة",
    badge: "الأكثر طلباً",
    photo: "./assets/sig-baghdad.jpg",
    bunId: "bun-pretzel",
    layers: [
      "patty-iraqi",
      "cheese-cheddar",
      "patty-iraqi",
      "sauce-bbq",
      "veg-rings",
      "veg-pickles",
    ],
  },
  {
    id: "sig-classic",
    name: "برجر سامي",
    calories: "590 سعرة",
    badge: "كلاسيك",
    photo: "./assets/sig-classic.jpg",
    bunId: "bun-sesame",
    layers: [
      "veg-lettuce",
      "patty-iraqi",
      "cheese-american",
      "veg-tomato",
      "veg-pickles",
      "sauce-classic",
    ],
  },
  {
    id: "sig-dynamite",
    name: "برجر سبايسي",
    calories: "680 سعرة",
    badge: "حار",
    photo: "./assets/sig-dynamite.jpg",
    bunId: "bun-brioche",
    layers: [
      "veg-lettuce",
      "patty-crispy",
      "cheese-cheddar",
      "sauce-dynamite",
      "veg-jalapeno",
      "veg-coleslaw",
    ],
  },
  {
    id: "sig-truffle",
    name: "برجر سويسي",
    calories: "650 سعرة",
    badge: "شيف",
    photo: "./assets/sig-truffle.jpg",
    bunId: "bun-brioche",
    layers: [
      "patty-iraqi",
      "cheese-swiss",
      "sauce-truffle",
      "veg-onion",
      "veg-lettuce",
    ],
  },
  {
    id: "sig-smash",
    name: "برجر دوبّي",
    calories: "740 سعرة",
    badge: "مقرمش",
    photo: "./assets/sig-smash.jpg",
    bunId: "bun-potato",
    layers: [
      "patty-smash",
      "cheese-american",
      "patty-smash",
      "cheese-cheddar",
      "sauce-cheddar",
      "veg-egg",
    ],
  },
  {
    id: "sig-green",
    name: "برجر آفي",
    calories: "410 سعرة",
    badge: "صحي",
    photo: "./assets/sig-green.jpg",
    bunId: "bun-lettuce",
    layers: [
      "patty-grilled",
      "veg-avocado",
      "veg-tomato",
      "veg-lettuce",
      "sauce-ranch",
    ],
  },
];

export function recipe(bunId: string, layers: string[]) {
  const counts = new Map<string, number>();
  for (const id of [bunId, ...layers])
    counts.set(id, (counts.get(id) || 0) + 1);
  return Array.from(
    counts,
    ([id, n]) => INGREDIENT_MAP.get(id)!.name + (n > 1 ? " ×" + n : ""),
  ).join(" · ");
}
export function calcBurgerPrice(bunId: string, layerIds: string[]): number {
  const bun = INGREDIENT_MAP.get(bunId);
  const base = bun ? bun.price : 3000;
  const extras = layerIds.reduce(
    (sum, id) => sum + (INGREDIENT_MAP.get(id)?.price ?? 0),
    0,
  );
  return base + extras;
}
