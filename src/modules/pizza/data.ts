export interface PizzaOption {
  id: string;
  name: string;
  price: number; // IQD
  color: string;
  accent?: string;
  spicy?: boolean;
}

export const PIZZA_CRUSTS: PizzaOption[] = [
  { id: 'crust-classic', name: 'نابولي كلاسيك', price: 7000, color: '#D99B52', accent: '#A86B2D' },
  { id: 'crust-stuffed', name: 'أطراف محشوة جبن', price: 9000, color: '#CF8C3A', accent: '#FBBF24' },
  { id: 'crust-thin', name: 'إيطالية رفيعة', price: 6500, color: '#E2AC64', accent: '#B07432' },
];

export const PIZZA_SAUCES: PizzaOption[] = [
  { id: 'ps-tomato', name: 'طماطم سان مارزانو', price: 0, color: '#C9321C' },
  { id: 'ps-bbq', name: 'باربكيو مدخن', price: 1000, color: '#5A2116' },
  { id: 'ps-pesto', name: 'بيستو ريحان', price: 1250, color: '#3F7D2E' },
  { id: 'ps-alfredo', name: 'ألفريدو كريمي', price: 1000, color: '#F2E7CA' },
];

export const PIZZA_CHEESES: PizzaOption[] = [
  { id: 'pc-mozz', name: 'موزاريلا طازجة', price: 1000, color: '#FDE68A' },
  { id: 'pc-four', name: 'أربع أجبان فخمة', price: 2000, color: '#F5B82E' },
  { id: 'pc-none', name: 'بدون جبن', price: 0, color: 'transparent' },
];

export const PIZZA_TOPPINGS: PizzaOption[] = [
  { id: 'pt-pepperoni', name: 'بيبروني مقرمش', price: 2000, color: '#B91C1C', accent: '#F87171' },
  { id: 'pt-chicken', name: 'دجاج مشوي', price: 2000, color: '#C27D38', accent: '#8D521E' },
  { id: 'pt-mushroom', name: 'فطر طازج', price: 1000, color: '#9CA3AF', accent: '#E5E7EB' },
  { id: 'pt-olive', name: 'زيتون أسود', price: 750, color: '#1F2937', accent: '#4B5563' },
  { id: 'pt-pepper', name: 'فلفل أخضر', price: 500, color: '#16A34A', accent: '#86EFAC' },
  { id: 'pt-jalapeno', name: 'هالابينو حار', price: 750, color: '#4D7C0F', accent: '#BEF264', spicy: true },
  { id: 'pt-basil', name: 'ريحان طازج', price: 500, color: '#2F7A42', accent: '#4ADE80' },
  { id: 'pt-tomato', name: 'طماطم كرزية', price: 750, color: '#DC2626', accent: '#FCA5A5' },
];

export function calcPizzaPrice(
  crustId: string,
  sauceId: string,
  cheeseId: string,
  toppingIds: string[]
): number {
  const c = PIZZA_CRUSTS.find((x) => x.id === crustId)?.price ?? 7000;
  const s = PIZZA_SAUCES.find((x) => x.id === sauceId)?.price ?? 0;
  const ch = PIZZA_CHEESES.find((x) => x.id === cheeseId)?.price ?? 0;
  const t = toppingIds.reduce(
    (sum, id) => sum + (PIZZA_TOPPINGS.find((x) => x.id === id)?.price ?? 0),
    0
  );
  return c + s + ch + t;
}
