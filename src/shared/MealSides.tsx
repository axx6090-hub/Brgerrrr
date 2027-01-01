import { rate } from "../catalog";
import { formatIQD } from "./pricing";
import { playFoley } from "./foley";
import "./MealSides.css";

export const mealSides = [
  { id: "pepsi", name: "بيبسي بغداد", price: rate("pepsi") },
  { id: "seven", name: "سفن أب", price: rate("seven") },
  { id: "water", name: "بطل مي", price: rate("water") },
  { id: "hummus", name: "حمص", price: rate("hummus") },
  { id: "tahini", name: "طحينة", price: rate("tahini") },
].map(item => ({ ...item, src: "./assets/feast/" + (item.id === "seven" ? "toppings4" : item.id) + ".webp" }));

const burgerSides = mealSides.map(item => item.id === "pepsi" ? {...item, price:rate("burger-pepsi")} : item);
export function sideSelection(ids: string[] = [], burger = false) {
  const items = (burger ? burgerSides : mealSides).filter(item => ids.includes(item.id));
  return {
    price: items.reduce((sum, item) => sum + item.price, 0),
    suffix: items.map(item => "-" + item.id).join(""),
    names: items.map(item => item.name),
  };
}

export function MealSides({ ids = [], change, compact, burger }: {
  ids?: string[];
  change: (ids: string[]) => void;
  compact?: boolean;
  burger?: boolean;
}) {
  const title = "مشروبات وصوصات";
  const choices = <div className="meal-options">
    {(burger ? burgerSides : mealSides).map(({ id, name, src, price }) => {
      const picked = ids.includes(id);
      return <button type="button" key={id} aria-pressed={picked}
        onClick={() => {
          playFoley(picked ? "remove" : "pop");
          change(picked ? ids.filter(x => x !== id) : [...ids, id]);
        }}>
        <img src={src} alt="" draggable={false} />
        {name}<small>{formatIQD(price)}</small>
      </button>;
    })}
  </div>;
  return compact ? <details className="meal-group mx-4">
    <summary>{title} {ids.length > 0 && " · " + sideSelection(ids).names.join("، ")}</summary>
    {choices}
  </details> : <section className="meal-group"><h3>{title}</h3>{choices}</section>;
}
