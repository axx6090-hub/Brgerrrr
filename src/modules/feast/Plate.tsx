export const rice = ["تمن أصفر", "تمن أخضر", "تمن أبيض", "تمن أحمر", "تمن برتقالي"];
const tones = ["gold", "herb", "white", "red", "orange"];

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
      {dish === "mix" && <img className="half" src="./assets/feast/toppings1.webp" alt="" />}
      {(dish === "lamb" || dish === "mix") &&
        <img className="shank" src="./assets/feast/toppings2.webp" alt="" />}
      {(dish === "mansaf" || dish === "maq") &&
        <img className="center-cut" src={"./assets/studio/" + dish + ".jpg"} alt="" />}
    </span>
  );
}
