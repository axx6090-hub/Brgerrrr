import { rate } from "../../catalog";
export const rice = ["تمن أصفر", "تمن برتقالي"];
export const halfPrice = rate("half-roast");
const tones = ["gold", "orange"];

export function Rice({ index }: { index: number }) {
  return (
    <span className="rice-pot">
      <img src={"./assets/feast/pot" + (index < 0 ? 0 : 1) + ".webp"}
        alt={rice[index] ?? "صحن فخاري فارغ"} />
      {index >= 0 && (
        <span aria-hidden="true" className={"basmati " + tones[index]}
          style={{ backgroundImage: "url(./assets/feast/basmati.webp)" }} />
      )}
    </span>
  );
}

export function Plate({ dish, index }: { dish: string; index: number }) {
  return (
    <span className={"plated " + dish}>
      <Rice index={index} />
      {dish === "chicken" && <img className="whole" src="./assets/feast/toppings0.webp" alt="" />}
      {(dish === "mix" || dish === "half-roast") && <img className="half" src="./assets/feast/half-roast.webp" alt="" />}
      {(dish === "lamb" || dish === "mix") &&
        <img className="shank" src="./assets/feast/toppings2.webp" alt="" />}
      {dish === "mansaf" &&
        <img className="center-cut" src={"./assets/studio/" + dish + ".jpg"} alt="" />}
    </span>
  );
}
