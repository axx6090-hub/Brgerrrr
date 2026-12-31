import { formatIQD } from "./pricing";
import { playFoley } from "./foley";
import "./MealSides.css";

export const mealSides = [
  { id: "pepsi", name: "بيبسي بغداد", price: 500 },
  { id: "seven", name: "سفن أب", price: 1000 },
  { id: "water", name: "بطل مي", price: 500 },
  { id: "hummus", name: "حمص", price: 1000 },
  { id: "tahini", name: "طحينة", price: 1000 },
].map(item => ({ ...item, src: "./assets/feast/" + (item.id === "seven" ? "toppings4" : item.id) + ".webp" }));

const burgerSides = mealSides.map(item => item.id === "pepsi" ? {...item, price:1000} : item);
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
