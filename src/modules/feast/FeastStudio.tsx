import Showcase from "../../shared/Showcase";
import Clay from "./Clay";
import "./style.css";
import { useState } from "react";
import { motion } from "motion/react";
import { photo, Studio } from "../../shared/Studio";
import { SteamEffect } from "../../shared/SteamEffect";
import { playFoley } from "../../shared/foley";
import { computeLayeredPrice, formatIQD } from "../../shared/pricing";
const dishes = [
  {
    id: "lamb",
    name: "مندي لحم ضاني",
    price: 28000,
    desc: "ضاني مدخّن على رز بسمتي بالزعفران والمكسّرات",
  },
  {
    id: "chicken",
    name: "مندي دجاج كامل",
    price: 18500,
    desc: "دجاجة كاملة مشوية فوق تمن أصفر بالزعفران",
  },
  {
    id: "mansaf",
    name: "منسف بالجميد واللوز",
    price: 32000,
    desc: "لحم طري مع لبن الجميد وخبز الشراك واللوز المحمّص",
  },
  {
    id: "maq",
    name: "مقلوبة عراقية",
    price: 22000,
    desc: "باذنجان وطماطم ورز متبّل على الطريقة العراقية",
  },
  {
    id: "mix",
    name: "مندي لحم ودجاج",
    price: 28000,
    desc: "صينية لحم ودجاج على رز بالزعفران مع الدقوس واللبن",
  },
];
const sides = [
  { id: "daqoos", name: "دقوس حار", price: 1500 },
  { id: "laban", name: "لبن بالخيار", price: 2000 },
  { id: "kunafa", name: "كنافة نابلسية", price: 6500 },
  { id: "bread", name: "خبز شراك", price: 1500 },
  { id: "ayran", name: "شنينة بالنعناع", price: 1500 },
  { id: "nuts", name: "لوز وزبيب", price: 2500 },
];
const img = (id: string) =>
  id === "mix" ? "./assets/mandi-tray.jpg" : photo(id, "jpg");
export function FeastStudio() {
  const [idx, select] = useState(0);
  const [qty, set] = useState<Record<string, number>>({ daqoos: 1, laban: 1 });
  const main = dishes[idx];
  const chosen = sides.filter((x) => qty[x.id]);
  const change = (id: string, d: number) => {
    playFoley(d > 0 ? "pop" : "remove");
    set((q) => ({ ...q, [id]: Math.min(6, Math.max(0, (q[id] || 0) + d)) }));
  };
  return (
    <>
      {" "}
      <Showcase
        id="feast"
        slides={dishes.map((d, j) => [
          d.name,
          d.desc,
          ["#e5b673", "#efc487", "#f2e1b9", "#da986c", "#f2bd80"][j],
          d.id === "mix" ? "mandi-tray.jpg" : "studio/" + d.id + ".jpg",
        ])}
        onChange={select}
      >
        {() => <SteamEffect intensity="heavy" />}
      </Showcase>
      <Clay />
      <Studio
        id="feast"
        title={main.name}
        label="سُفرة"
        price={computeLayeredPrice(
          main.price,
          chosen.map((x) => qty[x.id] * x.price),
        )}
        summary={[
          main.name,
          ...chosen.map((x) => x.name + " ×" + qty[x.id]),
        ].join(" · ")}
        stage={
          <div
            className="tray"
            style={{
              background:
                "radial-gradient(closest-side," +
                ["#dda45b75", "#d1894f70", "#fff7db", "#a94a2c50", "#d7ac7966"][
                  idx
                ] +
                ",transparent)",
            }}
          >
            <motion.img
              className={"main-dish " + main.id}
              draggable={false}
              key={main.id}
              alt={main.name}
              src={img(main.id)}
              initial={{ opacity: 0, rotate: -24, scale: 0.8 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, p) =>
                Math.abs(p.offset.x) > 38 &&
                select(
                  (idx + (p.offset.x > 0 ? 1 : -1) + dishes.length) %
                    dishes.length,
                )
              }
            />
            <SteamEffect intensity="heavy" />
            {chosen.map((x, i) => {
              const a = Math.PI / 4 + (i * 2 * Math.PI) / chosen.length;
              return (
                <motion.button
                  key={x.id}
                  className="satellite"
                  aria-label={"أنقص " + x.name}
                  onClick={() => change(x.id, -1)}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    left: 40 + 40 * Math.cos(a) + "%",
                    top: 40 + 40 * Math.sin(a) + "%",
                  }}
                >
                  <img src={img(x.id)} alt={x.name} />
                  <b>{qty[x.id]}</b>
                  {x.id === "kunafa" && <SteamEffect intensity="soft" />}
                </motion.button>
              );
            })}
          </div>
        }
      >
        <p className="mt-2">{main.desc}</p>
        {main.id === "mansaf" && (
          <a
            href="./credits.html"
            className="text-xs underline"
            target="_blank"
            rel="noreferrer"
          >
            تصوير المنسف · Jktab
          </a>
        )}
        <div className="dish-list">
          {dishes.map((x, i) => (
            <button
              key={x.id}
              onClick={() => select(i)}
              aria-pressed={idx === i}
            >
              <img src={img(x.id)} alt="" />
              {x.name}
              <small dir="ltr">{formatIQD(x.price)}</small>
            </button>
          ))}
        </div>
        <h2 className="font-bold mb-3">شنو نضيف للسُفرة؟</h2>
        <div className="sides">
          {sides.map((x) => (
            <div key={x.id}>
              <img src={img(x.id)} alt="" />
              <div>
                {x.name}
                <small dir="ltr">+{x.price.toLocaleString("en-US")}</small>
              </div>
              <div className="adjust">
                <button
                  aria-label={"زيادة " + x.name}
                  disabled={qty[x.id] === 6}
                  onClick={() => change(x.id, 1)}
                >
                  +
                </button>
                {qty[x.id] || 0}
                <button
                  aria-label={"إنقاص " + x.name}
                  disabled={!qty[x.id]}
                  onClick={() => change(x.id, -1)}
                >
                  −
                </button>
              </div>
            </div>
          ))}
        </div>
      </Studio>
    </>
  );
}

export default FeastStudio;
