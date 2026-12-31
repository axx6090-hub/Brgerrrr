import { useState, useRef, type ReactNode } from "react";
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
  [[46, 15, 13, 20], [54, 34, 11, -35], [45, 55, 12, 65], [52, 76, 11, 120]],
  [[54, 20, 15, 21], [45, 43, 17, -35], [56, 68, 15, 13]],
  [[45, 24, 26, 68], [56, 49, 30, -71], [44, 70, 26, 58]],
  [[47, 29, 21, -12], [53, 58, 23, 17]],
  [[56, 28, 21, -70], [43, 62, 22, 75]],
  [[44, 34, 23, 53], [56, 73, 21, -68]],
  [[52, 17, 17, 24], [50, 51, 21, -34], [46, 79, 17, 20]],
  [[50, 26, 29, 82], [49, 52, 29, 99], [52, 73, 22, 81]],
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
  const reduce = useReducedMotion();
  const chicken = protein === 0;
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
                <motion.img key={meat} className="carving" src={pic(chicken ? 3 : 4)} alt={meat}
                  initial={reduce ? false : { y: -32, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }} />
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
            <div className="wrap-actions">
              <button disabled={!filled}
                onClick={() => {
                  if (!filled) return;
                  fold(true);
                  add(
                    {
                      studio: "burger",
                      title,
                      id: routes[mode] + meat + selected.join("-"),
                      summary: [
                        title,
                        ...selected.map((k) => extras[k][0]),
                      ].join(" · "),
                      unitPrice: chicken ? 4500 : 6000,
                      accentColor: "#a43216",
                    },
                    1,
                  );
                }}
              >
                أضف للسلة
              </button>
              <button
                onClick={() => {
                  fold(false);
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
    </div>
  );
}
