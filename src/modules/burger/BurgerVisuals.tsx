import { photo } from "../../shared/Studio";
import { INGREDIENT_MAP } from "./data";
const bun = (id: string, base = false) =>
  photo(id === "bun-lettuce" ? "veg-lettuce" : id + (base ? "-bottom" : ""));
type Art = { id: string; className?: string };
export function BunTopArt({ id }: Art) {
  return (
    <img
      alt=""
      src={bun(id)}
      className="mx-auto w-[78%] drop-shadow-md"
      draggable={false}
    />
  );
}
export function BunBottomArt({ id }: Art) {
  return (
    <img
      alt=""
      src={bun(id, true)}
      className="mx-auto w-[78%] drop-shadow-md"
      style={{ height: id === "bun-lettuce" ? 35 : 50 }}
      draggable={false}
    />
  );
}
export function BurgerLayerArt({ id }: Art) {
  const m = INGREDIENT_MAP.get(id)!;
  const h = m.height;
  return (
    <img
      src={photo(id)}
      alt={m.name}
      className="mx-auto pointer-events-none drop-shadow-sm"
      style={{
        width:
          m.category === "sauce"
            ? "69%"
            : m.category === "cheese"
              ? "80%"
              : "78%",
        height: h * 1.35 + 13,
      }}
      draggable={false}
    />
  );
}
export function IngredientThumb({ id }: Art) {
  return (
    <img
      draggable={false}
      src={id.startsWith("bun-") ? bun(id) : photo(id)}
      alt={INGREDIENT_MAP.get(id)?.name}
      className="pointer-events-none w-14 h-14 object-contain"
    />
  );
}
