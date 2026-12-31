export const rice = ["تمن أصفر", "تمن أخضر", "تمن أبيض", "تمن أحمر", "تمن برتقالي"];
const pots = [1, 2, 3, 1, 1];

export function Rice({ index }: { index: number }) {
  return (
    <span className="rice-pot">
      <img src={"./assets/feast/pot" + (pots[index] ?? 0) + ".webp"}
        alt={rice[index] ?? "صحن فخاري فارغ"} />
      {index >= 3 && <img className={index === 3 ? "red-rice" : "orange-rice"}
        src="./assets/feast/pot1.webp" alt="" />}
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
