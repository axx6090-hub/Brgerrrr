import { rate } from "../../catalog";
import { formatIQD } from "../../shared/pricing";
import { Boxes, BoxShortcut } from "../../shared/Boxes";
import { MealSides, sideSelection } from "../../shared/MealSides";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useAppStore } from "../../shared/store";
import { playFoley } from "../../shared/foley";
import "./wraps.css";
const path = "./assets/wraps/",
  pic = (n: number) => path + "wraps" + n + ".webp";
const extras = [
  ["ثومية", pic(8)],
  ["طرشي لفت", pic(2)],
  ["خس", "./assets/studio/veg-lettuce.png"],
  ["بطاطا", pic(5)],
  ["مخلل", "./assets/studio/veg-pickles.png"],
  ["طماطة", "./assets/studio/veg-tomato.png"],
  ["بصل", "./assets/studio/veg-onion.png"],
  ["صوص حار", "./assets/studio/sauce-buffalo.png"],
];
// Center x, y, width (percent of the bread), rotation in degrees.
const portions = [
  [[43, 17, 19, 20], [58, 37, 18, -35], [41, 58, 20, 65], [56, 79, 18, 120]],
  [[59, 21, 22, 21], [38, 47, 24, -35], [60, 68, 23, 13]],
  [[38, 28, 41, 74], [63, 48, 49, -78], [38, 69, 42, 65]],
  [[46, 31, 32, -12], [54, 64, 34, 17]],
  [[61, 31, 33, -70], [38, 65, 33, 75]],
  [[38, 32, 32, 56], [61, 70, 30, -68]],
  [[53, 16, 22, 24], [53, 51, 28, -34], [43, 79, 24, 20]],
  [[47, 29, 33, 73], [54, 54, 32, 102], [47, 74, 26, 71]],
];
const names = ["برگر", "شاورما", "صاج"],
  routes = ["burger", "shawarma", "saj"];
export default function Wraps({ children }: { children: ReactNode }) {
  const [mode, set] = useState(
      Math.max(0, routes.indexOf(location.hash.slice(1))),
    ),
    [protein, swap] = useState<number | null>(null),
    [selected, update] = useState<number[]>([]),
    [closed, fold] = useState(false);
  const [ids, setIds] = useState<string[]>([]);
  // Selecting the burger section again in the drawer also resets the nested tab.
  useEffect(() => useAppStore.subscribe(state => {
    if (state.activeStudio !== "burger") return;
    const next = routes.indexOf(location.hash.slice(1));
    if (next >= 0 && next !== mode) {
      setIds([]);
      swap(null);
      update([]);
      fold(false);
      set(next);
    }
  }), [mode]);
  const sides = sideSelection(ids);
  const reduce = useReducedMotion();
  const chicken = protein === 0;
  const total = (chicken ? rate("wrap-chicken") : rate("wrap-beef")) + sides.price;
  const filled = protein !== null;
  const bread = useRef<HTMLButtonElement>(null);
  function choose(index: number, dropped = false) {
    fold(false);
    if (index < 0) {
      const cut = -index - 1;
      swap(!dropped && protein === cut ? null : cut);
    } else {
      update(items => !items.includes(index) ? [...items, index]
        : dropped ? items : items.filter(i => i !== index));
    }
    playFoley("tap");
  }
  function draggablePiece(index: number) {
    return {
      draggable: false,
      onPointerDown(event: React.PointerEvent<HTMLImageElement>) {
        if (!event.isPrimary || event.button !== 0) return;
        const img = event.currentTarget;
        const { clientX, clientY, pointerId } = event;
        img.setPointerCapture(pointerId);
        const ghost = img.cloneNode() as HTMLImageElement;
        ghost.className = "wrap-drag";
        ghost.alt = "";
        function move(e: PointerEvent) {
          if (e.pointerId !== pointerId) return;
          if (Math.hypot(e.clientX - clientX, e.clientY - clientY) < 7 && !ghost.isConnected) return;
          if (!ghost.isConnected) document.body.append(ghost);
          ghost.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
        }
        function finish(e: PointerEvent) {
          if (e.pointerId !== pointerId) return;
          img.removeEventListener("pointermove", move);
          img.removeEventListener("lostpointercapture", finish);
          img.removeEventListener("pointerup", finish);
          if (!ghost.isConnected) return;
          ghost.remove();
          const button = img.closest("button")!;
          const suppress = (click: MouseEvent) => click.stopPropagation();
          button.addEventListener("click", suppress, true);
          setTimeout(() => button.removeEventListener("click", suppress, true), 0);
          const box = bread.current?.getBoundingClientRect();
          if (e.type === "pointerup" && box && e.clientX >= box.left && e.clientX <= box.right &&
              e.clientY >= box.top && e.clientY <= box.bottom) choose(index, true);
        }
        img.addEventListener("pointermove", move);
        img.addEventListener("pointerup", finish);
        img.addEventListener("lostpointercapture", finish);
      },
    };
  }
  const add = useAppStore((s) => s.addToCart),
    saj = mode === 2,
    meat = !filled ? "" : chicken ? "دجاج" : "لحم",
    title = filled ? names[mode] + " " + meat : saj ? "سوّي صاجك" : "سوّي شاورمتك";
  function change(i: number) {
    if (i === mode) return;
    setIds([]);
    swap(null);
    update([]);
    set(i);
    fold(false);
    history.replaceState(null, "", "#" + routes[i]);
    window.scrollTo(0, 0);
    playFoley("tap");
  }
  return (
    <div className="grill-root">
      <nav aria-label="نوع السندويچ" className="grill-switch">
        {names.map((n, i) => (
          <button key={n} onClick={() => change(i)} aria-pressed={mode === i}>
            {n}
          </button>
        ))}
      </nav>
      {!mode ? (
        children
      ) : (
        <div className="wrap-shop">
          <div className="grill-scene">
            <motion.button
              ref={bread}
              className={"flatbread" + (closed ? " rolled" : "")}
              disabled={!filled}
              aria-label={closed ? "افتح اللفة" : "لف الخبزة"}
              onClick={() => fold(!closed)}
            >
              <div className="bread-mid">
                <img src={pic(saj ? 0 : 1)} alt="" />
              </div>
              {filled && (
                <motion.span key={meat} className="carving"
                  initial={reduce ? false : { y: -32, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}>
                  <img src={pic(chicken ? 3 : 4)} alt={meat} />
                  <img src={pic(chicken ? 3 : 4)} alt="" />
                </motion.span>
              )}
              {selected.map(k => (
                <span className="garnish" key={k}>
                  {portions[k].map(([x, y, width, angle], i) => (
                    <motion.img key={i} src={extras[k][1]} alt={i ? "" : extras[k][0]}
                      style={{ left: x + "%", top: y + "%", width: width + "%", rotate: angle }}
                      initial={reduce ? false : { y: -28, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: reduce ? 0 : .25, delay: reduce ? 0 : i * .06 }}
                    />
                  ))}
                </span>
              ))}
              {["left", "right"].map((edge) => (
                <div key={edge} className={"flap " + edge}>
                  <img src={pic(saj ? 0 : 1)} alt="" />
                </div>
              ))}
            </motion.button>
            {!filled ? <span className="wrap-hint">اضغط على المكوّن أو اسحبه للخبزة</span> :
            <button
              className="fold-btn"
              onClick={() => {
                playFoley("pop");
                fold(!closed);
              }}
            >
              {closed ? "افتح اللفة" : "لفّها"}
            </button>}
          </div>
          <section className="wrap-panel">
            <BoxShortcut kind="shawarma" />
            <div className="wrap-heading">
              <h1>{title}</h1>
              <span>{saj ? "خبز صاج" : "عيش لبناني أبيض"}</span>
            </div>
            <div className="cut-pick">
              {["دجاج", "لحم"].map((label, i) => (
                <button
                  key={label}
                  aria-pressed={protein === i}
                  onClick={() => choose(-i - 1)}
                >
                  <img {...draggablePiece(-i - 1)} src={pic(i + 3)} alt="" />
                  {label}
                </button>
              ))}
            </div>
            <h2>
              إضافاتك <small>{selected.length || ""}</small>
            </h2>
            <div className="garnishes">
              {extras.map(([name, img], k) => (
                <button
                  key={name}
                  aria-pressed={selected.includes(k)}
                  onClick={() => choose(k)}
                >
                  <img {...draggablePiece(k)} src={img} alt="" />
                  {name}
                </button>
              ))}
            </div>
            <MealSides ids={ids} change={setIds} />
            <div className="wrap-actions">
              <button disabled={!filled}
                onClick={() => {
                  if (!filled) return;
                  fold(true);
                  add(
                    {
                      studio: "burger",
                      title,
                      id: routes[mode] + meat + selected.join("-") + sides.suffix,
                      summary: [
                        title,
                        ...selected.map((k) => extras[k][0]),
                        ...sides.names,
                      ].join(" · "),
                      unitPrice: total,
                      accentColor: "#a43216",
                    },
                    1,
                  );
                }}
              >
                أضف للسلة {filled && formatIQD(total)}
              </button>
              <button
                onClick={() => {
                  fold(false);
                  swap(null);
                  setIds([]);
                  update([]);
                }}
              >
                ابدأ من جديد
              </button>
            </div>
            <a href="./credits.html" target="_blank" rel="noreferrer">
              مصادر الصور
            </a>
          </section>
        </div>
      )}
      {mode !== 0 && <Boxes kind="shawarma" />}
    </div>
  );
}
