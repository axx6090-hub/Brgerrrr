import { RecipeGame } from "../../shared/RecipeGame";
import { Boxes, BoxShortcut } from "../../shared/Boxes";
import "./style.css";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Option, photo, Studio, Tabs } from "../../shared/Studio";
import { SteamEffect } from "../../shared/SteamEffect";
import {
  PIZZA_CRUSTS,
  PIZZA_CHEESES,
  PIZZA_SAUCES,
  PIZZA_TOPPINGS,
  calcPizzaPrice,
} from "./data";

const lists = [PIZZA_CRUSTS, PIZZA_SAUCES, PIZZA_CHEESES, PIZZA_TOPPINGS];
function Pieces({ id, index, slot, total }: {
  id: string; index: number; slot: number; total: number;
}) {
  const reduce = useReducedMotion();
  const size = [21, 21, 20, 12, 21, 15, 17, 16][index];
  const count = total <= 3 ? 7 : total <= 5 ? 5 : 4;
  // Interleave ingredients on staggered rings, leaving room at the crust.
  return Array.from({ length: count }, (_, i) => {
    const outer = i % 2 === 0;
    const perType = outer ? Math.ceil(count / 2) : Math.floor(count / 2);
    const turn = (Math.floor(i / 2) * total + slot) / (perType * total);
    const angle = turn * 2 * Math.PI + (outer ? 0 : .42);
    const radius = outer ? 37 - (i % 3) : 13 + (slot * 7 + i * 4) % 10;
    return (
      <motion.img
        key={i}
        src={photo(id)}
        alt=""
        className="absolute drop-shadow-sm"
        style={{
          width: size + "%",
          height: size + "%",
          objectFit: "contain",
          top: 50 - size / 2 + Math.sin(angle) * radius + "%",
          left: 50 - size / 2 + Math.cos(angle) * radius + "%",
        }}
        initial={reduce ? false : { y: -130, opacity: 0, rotate: -90, scale: 1.35 }}
        animate={{ y: 0, opacity: 1, scale: 1, rotate: i * 63 + index * 19 }}
        transition={{
          top: { duration: reduce ? 0 : .32 },
          left: { duration: reduce ? 0 : .32 },
          type: "spring",
          stiffness: 205,
          damping: 17,
          delay: i * 0.042,
        }}
      />
    );
  });
}

export function PizzaStudio() {
  const reduce = useReducedMotion();
  const [step, go] = useState(3);
  const [base, setBase] = useState(["crust-classic", "ps-tomato", "pc-mozz"]);
  const [extras, setExtras] = useState([
    "pt-pepperoni",
    "pt-basil",
    "pt-olive",
  ]);
  const [spin, setSpin] = useState(!reduce);
  const [slice, cut] = useState(false);
  const [d, s, c] = base;
  const inset = d === "crust-stuffed" ? 16 : d === "crust-thin" ? 5 : 9;
  const selected = [...base, ...extras];
  const names = lists
    .flat()
    .filter((x) => selected.includes(x.id))
    .map((x) => x.name);
  const price = calcPizzaPrice(d, s, c, extras);
  return (
    <>
    <Studio
      id="pizza"
      title="بيتزا فرن الحجر"
      hint="اسحب البيتزا حتى تبدّل العجينة"
      label="FORNO"
      price={price}
      summary={[...names, slice ? "٨ قطع" : "كاملة"].join(" · ")}
      stage={
        <motion.div
          key={base.join(":")}
          className="pizza-stage"
          style={{ touchAction: "pan-y" }}
          onPanEnd={(_, p) => {
            if (Math.abs(p.offset.x) > 40)
              setBase([
                PIZZA_CRUSTS[
                  (PIZZA_CRUSTS.findIndex((o) => o.id === d) +
                    (p.offset.x > 0 ? 1 : 2)) %
                    3
                ].id,
                s,
                c,
              ]);
          }}
        >
          <div
            className="pie"
            style={{ animationPlayState: spin ? "running" : "paused" }}
          >
            <img
              className="absolute inset-0 size-full"
              draggable={false}
              src={photo(d)}
              alt="عجينة البيتزا"
            />
            <div className="absolute" style={{ inset: inset + "%" }}>
              <img className="size-full" src={photo(s)} alt="صوص البيتزا" />
              {c !== "pc-none" && (
                <motion.img
                  key={c}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: c === "pc-four" ? 0.9 : 1 }}
                  className="absolute inset-[4%] size-[92%]"
                  src={photo(c)}
                  alt="الجبن"
                />
              )}
              {extras.map((id, slot) => (
                <Pieces
                  key={id}
                  id={id}
                  slot={slot}
                  total={extras.length}
                  index={PIZZA_TOPPINGS.findIndex((t) => t.id === id)}
                />
              ))}
            </div>
            {slice && (
              <div
                className="absolute inset-[2%] rounded-full"
                style={{
                  background:
                    "repeating-conic-gradient(#471900aa 0deg .7deg, transparent .8deg 45deg)",
                }}
              />
            )}
          </div>
          <SteamEffect intensity="heavy" />
        </motion.div>
      }
    >
      <div className="tools">
        {!reduce && (
          <button onClick={() => setSpin(!spin)}>
            {spin ? "إيقاف الدوران" : "تدوير البيتزا"}
          </button>
        )}
        <button aria-pressed={slice} onClick={() => cut(!slice)}>
          تقطيع ٨ قطع
        </button>
        <button
          onClick={() =>
            setExtras(
              PIZZA_TOPPINGS.map((x) => x.id)
                .sort(() => Math.random() - 0.5)
                .slice(0, 4),
            )
          }
        >
          فاجئني
        </button>
      </div>
      <RecipeGame kind="pizza" selected={selected} options={lists.flat()}
        reveal={id=>go(lists.findIndex(group=>group.some(item=>item.id===id)))} />
      <BoxShortcut kind="pizza" />
      <Tabs
        choices={["العجينة", "الصوص", "الجبن", "الإضافات"]}
        value={step}
        onChange={go}
      />
      <div className="picks">
        {lists[step].map((o) => (
          <Option
            basePrice={step === 0}
            key={o.id}
            {...o}
            src={o.id === "pc-none" ? undefined : photo(o.id)}
            selected={selected.includes(o.id)}
            choose={() =>
              step === 3
                ? setExtras(
                    extras.includes(o.id)
                      ? extras.filter((x) => x !== o.id)
                      : [...extras, o.id],
                  )
                : setBase(base.map((x, i) => (i === step ? o.id : x)))
            }
          />
        ))}
      </div>
    </Studio>
    <Boxes kind="pizza" />
    </>
  );
}

export default PizzaStudio;
