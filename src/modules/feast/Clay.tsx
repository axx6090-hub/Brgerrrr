import { useState } from "react";
import { SteamEffect } from "../../shared/SteamEffect";
import { useAppStore } from "../../shared/store";
import { playFoley } from "../../shared/foley";
import { Rice, rice, halfPrice } from "./Plate";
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
  ];
// Center and bounding box as percentages of the table, in side menu order.
const places = [
  [13, 85, 25, 25],
  [89, 79, 20, 39],
  [11, 21, 21, 35],
  [79, 13, 40, 26],
  [48, 91, 36, 18],
  [37, 12, 23, 23],
];
const img = (i: number) => i === 1 ? "./assets/feast/half-roast.webp" :
  "./assets/feast/" + "toppings" + i + ".webp";
export default function Clay() {
  const [base, choose] = useState(-1),
    [meat, pick] = useState(-1),
    [sides, set] = useState<number[]>([]);
  const add = useAppStore((s) => s.addToCart);
  function toggle(k: number) {
    playFoley("pop");
    if (k < 0) choose(k === base ? -1 : k);
    else if (k < 3) pick(meat === k ? -1 : k);
    else set(sides.includes(k) ? sides.filter((x) => x !== k) : [...sides, k]);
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
                    {label}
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
                id: "clay" + base + "-" + meat + "-" + sides.join("-"),
                studio: "feast",
                title: "صينية فخار",
                summary: [
                  rice[-base - 2],
                  extras[meat],
                  ...sides.map((k) => extras[k]),
                ].join(" · "),
                unitPrice: [18500, halfPrice, 28000][meat] + sides.length * 1000,
                accentColor: "#82391a",
              },
              1,
            )
          }
        >
          أضف للسلة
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
