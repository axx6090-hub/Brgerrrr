import { Fountain } from "./Fountain";
import { Backdrop } from "../../shared/Backdrop";
import { FlavourAir } from "../../shared/FlavourAir";
import "./style.css";
import { useState, useRef, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Option, photo, Studio, Tabs } from "../../shared/Studio";
import {
  ICE_ITEMS,
  ICE_CAT_LABELS,
  type IceCategory,
  calcIcePrice,
} from "./data";

type Mix = {
  cup: string;
  balls: string[];
  sauce: string | null;
  bits: string[];
  finish: string[];
};
const initial: Mix = {
  cup: "v-cone",
  balls: [],
  sauce: null,
  bits: [],
  finish: [],
};
const toggle = (a: string[], v: string) =>
  a.includes(v) ? a.filter((x) => x !== v) : [...a, v];
function Sundae({ cup, balls, sauce, bits, finish }: Mix) {
  const cone = cup === "v-cone";
  const cream = finish.includes("fn-cream");
  const count = balls.length;
  const y = cone ? 45 - (count - 1) * 12 : count === 3 ? 28 : 41;
  const scale = cone
    ? [1.88, 1.37, 1.14, 1][count]
    : [1.48, 1.37, 1.32, 1.18][count];
  const center = cone ? [80, 68, 62, 56][count] : [73, 61, 61, 55][count];
  const pair = !cone && count === 2;
  const crown = pair ? 61 : 50;
  // Spread garnishes over the exposed faces, keeping the crest free for cream.
  const spots = !cone && count > 1
    ? [[39, 47], [61, 49], [50, count === 3 ? 34 : 43]]
    : [[46, y + 5], [55, y + 10], [47, y + 15]];
  const reduce = useReducedMotion();
  const image = (
    id: string,
    cx: number,
    top: number,
    w: number,
    h: number,
    z: number,
    angle = 0,
    key = id,
  ) => (
    <motion.img
      key={key}
      alt=""
      draggable={false}
      src={photo(id)}
      className="absolute"
      initial={reduce ? false : { opacity: 0, y: -40 }}
      animate={{ opacity: 1, y: 0, rotate: angle }}
      style={{
        left: cx - w / 2 + "%",
        top: top + "%",
        width: w + "%",
        height: h + "%",
        zIndex: z,
      }}
      transition={{ type: "spring", damping: 15 }}
    />
  );
  return (
    <div
      className="sundae"
      style={{
        transform:
          "translate(-7%," + (50 - center) * scale + "%) scale(" + scale + ")",
      }}
    >
      {cone ? image(cup, 50, 61, 23, 38, 2) : image(cup, 50, 55, 48, 36, 2)}
      {balls.map((id, i) =>
        image(
          id,
          !cone && i < 2 && count > 1 ? 39 + i * 22 : 50,
          cone ? 45 - i * 12 : 41 - (i === 2 ? 13 : 0),
          cone ? 27 : 26,
          24,
          4 + i,
          i % 2 ? -5 : 5,
          id + i,
        ),
      )}
      {count > 0 && (
        <>
          {sauce && image(sauce, crown, y, 26, 16, 9)}
          {sauce && pair && image(sauce, 39, y, 25, 15, 9, -6, "left-sauce")}
          {bits.map((id, i) => {
            const [x, top] = spots[i];
            const width = !cone && count > 1 ? 21 : 18;
            return image(id, x, top, width, width * .59, 10 + i, [-14, 12, -5][i]);
          })}
          {finish.includes("fn-wafer") &&
            image("fn-wafer", crown + 11, y - 6, 26, 16, 3, -32)}
          {cream && image("fn-cream", crown, y - 9, 20, 16, 14)}
          {finish.includes("fn-cherry") &&
            image("fn-cherry", crown - 3, y - (cream ? 13 : 7), 11, 14, 15, 6)}
        </>
      )}
    </div>
  );
}
let visited = false;
const introKey = "baghdad-crust-intro";
export function IceCreamStudio() {
  const [intro, setIntro] = useState(() => {
    if (visited) return false;
    try { return !sessionStorage.getItem(introKey); }
    catch { return true; }
  });
  useEffect(() => {
    if (!intro) return;
    visited = true;
    try { sessionStorage.setItem(introKey, "1"); }
    catch { /* The in-memory flag still covers navigation. */ }
    const timer = setTimeout(() => setIntro(false), 1700);
    return () => clearTimeout(timer);
  }, [intro]);
  const [offset, rotate] = useState(0);
  const dragged = useRef(false);
  const scoop = useRef<HTMLImageElement>(null);
  const gesture = useRef<{ pointer: number; x: number; y: number; axis?: "wheel" | "scoop" } | null>(null);
  const flavours = ICE_ITEMS.filter((i) => i.category === "flavour");
  const [history, record] = useState<Mix[]>([initial]);
  const state = history[history.length - 1];
  const { cup, balls, sauce, bits, finish } = state;
  const [step, go] = useState(1);
  const [notice, warn] = useState("");
  const cat = (Object.keys(ICE_CAT_LABELS) as IceCategory[])[step];
  const ids = [cup, ...balls, sauce, ...bits, ...finish].filter(Boolean);
  const price = calcIcePrice(cup, balls, sauce, bits, finish);
  const save = (change: Partial<Mix>) => {
    setIntro(false);
    warn("");
    record([...history.slice(-30), { ...state, ...change }]);
  };
  function addBall(id: string) {
    go(1);
    if (balls.length === 3) warn("ثلاث كرات كحد أقصى، احذف وحدة حتى تبدّل النكهة.");
    else save({ balls: [...balls, id] });
  }
  function endDrag() {
    gesture.current = null;
    if (scoop.current) scoop.current.hidden = true;
  }
  function choose(id: string) {
    if (cat === "vessel") return save({ cup: id });
    if (cat === "flavour") return addBall(id);
    if (!balls.length) {
      go(1);
      warn("اختار نكهة بالأول");
      return;
    }
    if (cat === "sauce") return save({ sauce: sauce === id ? null : id });
    if (cat === "topping") return save({ bits: toggle(bits, id) });
    save({ finish: toggle(finish, id) });
  }
  function surprise() {
    const pick = (cat: IceCategory) => {
      const options = ICE_ITEMS.filter((i) => i.category === cat);
      return options[Math.floor(Math.random() * options.length)].id;
    };
    save({
      cup: pick("vessel"),
      balls: [pick("flavour"), pick("flavour")],
      sauce: pick("sauce"),
      bits: [pick("topping")],
      finish: [pick("finish")],
    });
  }
  const accent =
    flavours.find((f) => f.id === balls[balls.length - 1])?.color || "#edf2fa";
  function remove(i: number) {
    const next = balls.filter((_, j) => i !== j);
    save(
      next.length
        ? { balls: next }
        : { balls: [], sauce: null, bits: [], finish: [] },
    );
    if (!next.length) go(1);
  }
  return (
    <Studio
      id="icecream"
      title="آيسكريم على ذوقك"
      label="CRUST"
      price={price}
      disabled={balls.length ? undefined : "اختار نكهة بالأول"}
      summary={ids
        .map((id) => ICE_ITEMS.find((o) => o.id === id)?.name)
        .join(" · ")}
      stage={
        <>
          <Backdrop variant="gelato" colour={accent} selection={ids.join(":")} />
          {balls.length > 0 && <FlavourAir key={balls.join()} flavour={balls[balls.length - 1].slice(3)} />}
          {intro && <Fountain colour="#85baff" />}
          <Sundae {...state} />
          <div className="scoop-strip">
            <b dir="ltr">{balls.length} / 3</b>
            {balls.map((id, i) => (
              <button
                key={id + i}
                aria-label={
                  "حذف كرة " + flavours.find((f) => f.id === id)?.name
                }
                onClick={() => remove(i)}
              >
                <img src={photo(id)} alt="" />
                <span>×</span>
              </button>
            ))}
          </div>
          <img ref={scoop} hidden className="scoop-in-hand" alt="" />
          <motion.div className="flavour-wheel">
            {flavours.map((_, i) => {
              const item = flavours[(i + offset) % flavours.length];
              const n = balls.filter((id) => id === item.id).length;
              return (
                <motion.button
                  layout="position"
                  key={item.id}
                  aria-label={"أضف " + item.name}
                  style={{ marginRight: Math.round(Math.pow(i - 2.5, 2) * 4) }}
                  onPointerDown={e => {
                    if (!e.isPrimary || e.button !== 0) return;
                    dragged.current = false;
                    gesture.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY };
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={e => {
                    const g = gesture.current;
                    const ghost = scoop.current;
                    if (!g || g.pointer !== e.pointerId || !ghost) return;
                    const dx = e.clientX - g.x;
                    const dy = e.clientY - g.y;
                    if (!g.axis && Math.hypot(dx, dy) < 9) return;
                    g.axis ??= Math.abs(dx) > Math.abs(dy) ? "scoop" : "wheel";
                    dragged.current = true;
                    if (g.axis === "wheel") return;
                    const box = ghost.parentElement!.getBoundingClientRect();
                    if (ghost.hidden) ghost.src = photo(item.id);
                    ghost.hidden = false;
                    ghost.style.left = e.clientX - box.left + "px";
                    ghost.style.top = e.clientY - box.top + "px";
                  }}
                  onPointerUp={e => {
                    const g = gesture.current;
                    if (!g || g.pointer !== e.pointerId) return;
                    const dy = e.clientY - g.y;
                    if (g.axis === "wheel" && Math.abs(dy) > 14) {
                      const steps = Math.sign(dy) * Math.ceil(Math.abs(dy) / 66);
                      rotate(o => ((o - steps) % flavours.length + flavours.length) % flavours.length);
                    } else if (g.axis === "scoop") {
                      const box = scoop.current!.parentElement!.getBoundingClientRect();
                      const x = (e.clientX - box.left) / box.width;
                      if (x > .18 && x < .75 && e.clientY > box.top && e.clientY < box.bottom)
                        addBall(item.id);
                    }
                    endDrag();
                  }}
                  onLostPointerCapture={endDrag}
                  onPointerCancel={endDrag}
                  onClick={e => {
                    if (!dragged.current || !e.detail) addBall(item.id);
                  }}
                >
                  <img draggable={false} src={photo(item.id)} alt="" />
                  {n > 0 && <b dir="ltr">{n}×</b>}
                </motion.button>
              );
            })}
          </motion.div>
        </>
      }
    >
      {notice && <div role="status" className="mix-alert">{notice}</div>}
      <p className="scoop-tip">اسحب النكهة للآيسكريم أو اضغط عليها</p>
      <div className="tools">
        <button onClick={surprise}>فاجئني</button>
        <button
          disabled={history.length < 2}
          onClick={() => {
            warn("");
            record(history.slice(0, -1));
          }}
        >
          تراجع
        </button>
        <button
          onClick={() => {
            save({ balls: [], bits: [], finish: [], sauce: null });
            go(1);
          }}
        >
          ابدأ من جديد
        </button>
      </div>
      <Tabs
        choices={Object.values(ICE_CAT_LABELS)}
        onChange={(i) => {
          go(i);
          warn("");
        }}
        value={step}
      />
      <div key={cat} className={"picks " + cat}>
        {ICE_ITEMS.filter((i) => i.category === cat).map((o) => (
          <Option
            basePrice={step === 0}
            key={o.id}
            {...o}
            src={photo(o.id)}
            quantity={
              cat === "flavour" ? ids.filter((id) => id === o.id).length : 0
            }
            selected={ids.includes(o.id)}
            choose={() => choose(o.id)}
          />
        ))}
      </div>
    </Studio>
  );
}

export default IceCreamStudio;
