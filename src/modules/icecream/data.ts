export type IceCategory = 'vessel' | 'flavour' | 'sauce' | 'topping' | 'finish';

export interface IceItem {
  id: string;
  name: string;
  category: IceCategory;
  price: number; // IQD
  color: string;
  shade?: string;
}

export const ICE_ITEMS: IceItem[] = [
  // Vessels
  { id: 'v-cup', name: 'كوب كراست', category: 'vessel', price: 2000, color: '#FFFFFF', shade: '#1B55E2' },
  { id: 'v-cone', name: 'بسكوتة شوكولاتة', category: 'vessel', price: 2500, color: '#C6823B', shade: '#3E1E10' },

  // Flavours (max 3 scoops!)
  { id: 'fl-vanilla', name: 'فانيلا أصلية', category: 'flavour', price: 1500, color: '#FBF1D4', shade: '#DFC78B' },
  { id: 'fl-choco', name: 'شوكولاتة داكنة', category: 'flavour', price: 1750, color: '#5A321F', shade: '#31190D' },
  { id: 'fl-pistachio', name: 'فستق حلبي', category: 'flavour', price: 2000, color: '#91B663', shade: '#5A7B35' },
  { id: 'fl-strawberry', name: 'فراولة طازجة', category: 'flavour', price: 1500, color: '#F07A97', shade: '#C44767' },
  { id: 'fl-hazelnut', name: 'بندق محمّص', category: 'flavour', price: 1750, color: '#C9986B', shade: '#8C623C' },
  { id: 'fl-mango', name: 'مانجو استوائي', category: 'flavour', price: 1750, color: '#F8B933', shade: '#D48B0B' },

  // Sauces
  { id: 'sc-straw', name: 'صوص فراولة', category: 'sauce', price: 750, color: '#DC2626' },
  { id: 'sc-caramel', name: 'صوص كراميل', price: 750, category: 'sauce', color: '#B46918' },
  { id: 'sc-choco', name: 'صوص شوكولاتة', price: 750, category: 'sauce', color: '#3E1E10' },
  { id: 'sc-pistachio', name: 'كريمة فستق', price: 1000, category: 'sauce', color: '#7FA34D' },

  // Toppings
  { id: 'tp-sprinkles', name: 'رشة ألوان', category: 'topping', price: 500, color: '#EC4899' },
  { id: 'tp-crumble', name: 'كوكيز مفتت', category: 'topping', price: 750, color: '#7C4A22' },
  { id: 'tp-mallow', name: 'مارشميلو صغير', category: 'topping', price: 750, color: '#FFFFFF' },

  // Finishes
  { id: 'fn-cream', name: 'كريمة مخفوقة', category: 'finish', price: 750, color: '#FFFDF7' },
  { id: 'fn-cherry', name: 'كرزة حمراء', category: 'finish', price: 500, color: '#DC2626' },
  { id: 'fn-wafer', name: 'ويفر رول', category: 'finish', price: 750, color: '#C9893C' },
];

export const ICE_CAT_LABELS: Record<IceCategory, string> = {
  vessel: 'الوعاء',
  flavour: 'النكهات',
  sauce: 'الصوص',
  topping: 'الإضافات',
  finish: 'اللمسة الأخيرة',
};

export function calcIcePrice(
  vesselId: string,
  scoops: string[],
  sauceId: string | null,
  toppings: string[],
  finishes: string[]
): number {
  const byId = (id: string | null) => (id ? ICE_ITEMS.find((i) => i.id === id)?.price ?? 0 : 0);
  return (
    byId(vesselId) +
    scoops.reduce((s, id) => s + byId(id), 0) +
    byId(sauceId) +
    toppings.reduce((s, id) => s + byId(id), 0) +
    finishes.reduce((s, id) => s + byId(id), 0)
  );
}
