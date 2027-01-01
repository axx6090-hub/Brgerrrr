import { rate } from "../../catalog";
export interface PizzaOption {
  id: string;
  name: string;
  price: number; // IQD
  color: string;
  accent?: string;
  spicy?: boolean;
}

export const PIZZA_CRUSTS: PizzaOption[] = [
  { id: 'crust-classic', name: 'نابولي كلاسيك', price: rate("crust-classic"), color: '#D99B52', accent: '#A86B2D' },
  { id: 'crust-stuffed', name: 'أطراف محشوة جبن', price: rate("crust-stuffed"), color: '#CF8C3A', accent: '#FBBF24' },
  { id: 'crust-thin', name: 'إيطالية رفيعة', price: rate("crust-thin"), color: '#E2AC64', accent: '#B07432' },
];

export const PIZZA_SAUCES: PizzaOption[] = [
  { id: 'ps-tomato', name: 'طماطم سان مارزانو', price: rate("ps-tomato"), color: '#C9321C' },
  { id: 'ps-bbq', name: 'باربكيو مدخن', price: rate("ps-bbq"), color: '#5A2116' },
  { id: 'ps-pesto', name: 'بيستو ريحان', price: rate("ps-pesto"), color: '#3F7D2E' },
  { id: 'ps-alfredo', name: 'ألفريدو كريمي', price: rate("ps-alfredo"), color: '#F2E7CA' },
];

export const PIZZA_CHEESES: PizzaOption[] = [
  { id: 'pc-mozz', name: 'موزاريلا طازجة', price: rate("pc-mozz"), color: '#FDE68A' },
  { id: 'pc-four', name: 'أربع أجبان فخمة', price: rate("pc-four"), color: '#F5B82E' },
  { id: 'pc-none', name: 'بدون جبن', price: rate("pc-none"), color: 'transparent' },
];

export const PIZZA_TOPPINGS: PizzaOption[] = [
  { id: 'pt-pepperoni', name: 'بيبروني مقرمش', price: rate("pt-pepperoni"), color: '#B91C1C', accent: '#F87171' },
  { id: 'pt-chicken', name: 'دجاج مشوي', price: rate("pt-chicken"), color: '#C27D38', accent: '#8D521E' },
  { id: 'pt-mushroom', name: 'فطر طازج', price: rate("pt-mushroom"), color: '#9CA3AF', accent: '#E5E7EB' },
  { id: 'pt-olive', name: 'زيتون أسود', price: rate("pt-olive"), color: '#1F2937', accent: '#4B5563' },
  { id: 'pt-pepper', name: 'فلفل أخضر', price: rate("pt-pepper"), color: '#16A34A', accent: '#86EFAC' },
  { id: 'pt-jalapeno', name: 'هالابينو حار', price: rate("pt-jalapeno"), color: '#4D7C0F', accent: '#BEF264', spicy: true },
  { id: 'pt-basil', name: 'ريحان طازج', price: rate("pt-basil"), color: '#2F7A42', accent: '#4ADE80' },
  { id: 'pt-tomato', name: 'طماطم كرزية', price: rate("pt-tomato"), color: '#DC2626', accent: '#FCA5A5' },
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
