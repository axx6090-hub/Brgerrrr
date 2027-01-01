import { rate } from "../../catalog";
import { formatIQD } from "../../shared/pricing";
import { mealSides } from "../../shared/MealSides";
import { useState } from "react";
import { SteamEffect } from "../../shared/SteamEffect";
import { useAppStore } from "../../shared/store";
import { playFoley } from "../../shared/foley";
import { Rice, rice, halfPrice } from "./Plate";
const added = mealSides.filter(item => item.id !== "seven");
const sidePrice = (k: number) => added[k - 9]?.price ?? (k === 4 ? rate("seven") : rate("clay-side"));
const extras = [
    "دجاجة كاملة",
    "نص دجاجة",
    "قطعة لحم",
    "روبة",
    "سفن أب",
    "لبن",
    "خبز",
    "خضرة",
    "دقوس سبايسي",
    ...added.map(item => item.name),
  ];
// Center and bounding box as percentages of the table, in side menu order.
const places = [
  [13, 85, 25, 25],
  [89, 79, 20, 39],
  [11, 21, 21, 35],
  [82, 12, 31, 23],
  [41, 91, 30, 18],
  [36, 12, 23, 23],
  [67, 84, 18, 31],
  [91, 40, 16, 33],
  [11, 56, 21, 21],
  [56, 11, 19, 19],
];
const img = (i: number) => i >= 9 ? added[i - 9].src : i === 1 ? "./assets/feast/half-roast.webp" :
  "./assets/feast/" + "toppings" + i + ".webp";
export default function Clay() {
  const [base, choose] = useState(-1),
    [meat, pick] = useState(-1),
    [sides, set] = useState<number[]>([]);
  const total = ([rate("chicken"), halfPrice, rate("lamb")][meat] ?? 0) + sides.reduce((sum,k) => sum + sidePrice(k), 0);
  const add = useAppStore((s) => s.addToCart);
  function toggle(k: number) {
    playFoley("pop");
    if (k < 0) choose(k === base ? -1 : k);
    else if (k < 3) pick(meat === k ? -1 : k);
    else set(prev => prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]);
  }
  return (
    <section className="clay">
      <div className="clay-preview">
        <div>
          <Rice index={-base - 2} />
          {meat >= 0 && (
            <img
              className="roast"
              key={meat}
              src={img(meat)}
              alt={extras[meat]}
            />
          )}
          {sides.map((k) => {
            const [x, y, width, height] = places[k - 3];
            return (
              <button
                key={k}
                style={{
                  left: x + "%",
                  width: width + "%",
                  top: y + "%",
                  height: height + "%",
                }}
                aria-label={"شيل " + extras[k]}
                onClick={() => toggle(k)}
              >
                <img src={img(k)} alt="" />
              </button>
            );
          })}
          {(base !== -1 || meat >= 0) && <SteamEffect intensity="heavy" />}
        </div>
      </div>
      <div className="clay-controls">
        <h1>سوّي صينيتك</h1>
        <a
          className="text-xs underline"
          href="./credits.html"
          target="_blank"
          rel="noreferrer"
        >
          مصادر صور الدجاج
        </a>
        {[rice, extras.slice(0, 3), extras.slice(3)].map((list, g) => (
          <div key={g}>
            <h2>{["اختار التمن", "دجاج لو لحم؟", "شنو تحب ويّاها؟"][g]}</h2>
            <div className={g === 0 ? "rice-picks" : undefined}>
              {list.map((label, j) => {
                let k = g ? extras.indexOf(label) : -2 - j;
                return (
                  <button
                    key={label}
                    aria-pressed={k === base || k === meat || sides.includes(k)}
                    onClick={() => toggle(k)}
                  >
                    {k < 0 ? <Rice index={j} /> : <img alt="" src={img(k)} />}
                    {label}{g === 2 && <small>{formatIQD(sidePrice(k))}</small>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <button
          className="reel-buy"
          disabled={base === -1 || meat < 0}
          onClick={() =>
            add(
              {
                id: "clay" + base + "-" + meat + "-" + [...sides].sort((a,b) => a-b).join("-"),
                studio: "feast",
                title: "صينية فخار",
                summary: [
                  rice[-base - 2],
                  extras[meat],
                  ...sides.map((k) => extras[k]),
                ].join(" · "),
                unitPrice: total,
                accentColor: "#82391a",
              },
              1,
            )
          }
        >
          أضف للسلة {meat >= 0 && base !== -1 && formatIQD(total)}
        </button>
        <button
          onClick={() => {
            choose(-1);
            pick(-1);
            set([]);
          }}
        >
          ابدأ من جديد
        </button>
      </div>
    </section>
  );
}
