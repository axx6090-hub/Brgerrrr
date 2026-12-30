import "./style.css";
import { useState, useRef } from "react";
import { motion } from "motion/react";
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
  balls: ["fl-choco", "fl-pistachio"],
  sauce: "sc-straw",
  bits: ["tp-crumble"],
  finish: ["fn-cherry", "fn-wafer"],
};
const toggle = (a: string[], v: string) =>
  a.includes(v) ? a.filter((x) => x !== v) : [...a, v];
function Sundae({ cup, balls, sauce, bits, finish }: Mix) {
  const cone = cup === "v-cone";
  const cream = finish.includes("fn-cream");
  const count = balls.length;
  const y = cone ? 45 - (count - 1) * 12 : count === 3 ? 28 : 41;
  const x = cone || count !== 2 ? 50 : 60;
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
      initial={{ opacity: 0, y: -40 }}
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
    <div className="sundae">
      {cone ? image(cup, 50, 61, 21, 38, 2) : image(cup, 50, 55, 48, 36, 2)}
      {balls.map((id, i) =>
        image(
          id,
          !cone && i < 2 && count > 1 ? 40 + i * 20 : 50,
          cone ? 45 - i * 12 : 41 - (i === 2 ? 13 : 0),
          cone ? 24 : 25,
          22,
          4 + i,
          i % 2 ? -5 : 5,
          id + i,
        ),
      )}
      {count > 0 && (
        <>
          {sauce && image(sauce, x, y, 22, 13, 9)}
          {bits.map((id, i) =>
            image(id, x + (i - 1) * 4, y + 4 + i * 3, 16, 9, 10 + i, i * 12),
          )}
          {finish.includes("fn-wafer") &&
            image("fn-wafer", x + 12, y - 6, 22, 13, 3, -32)}
          {cream && image("fn-cream", x, y - 8, 16, 14, 14)}
          {finish.includes("fn-cherry") &&
            image("fn-cherry", x - 2, y - (cream ? 14 : 8), 8, 12, 15, 6)}
        </>
      )}
    </div>
  );
}
export function IceCreamStudio() {
  const [offset, rotate] = useState(0);
  const dragged = useRef(false);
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
    warn("");
    record([...history.slice(-30), { ...state, ...change }]);
  };
  function choose(id: string) {
    if (cat === "vessel") return save({ cup: id });
    if (cat === "flavour")
      return balls.length === 3
        ? warn("ثلاث كرات كحد أقصى، احذف وحدة حتى تبدّل النكهة.")
        : save({ balls: [...balls, id] });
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
          <Sundae {...state} />
          <motion.div
            className="flavour-wheel"
            onPointerDown={() => (dragged.current = false)}
            onPan={(_, p) => {
              if (Math.abs(p.offset.y) > 8) dragged.current = true;
            }}
            onPanEnd={(_, p) => {
              if (Math.abs(p.offset.y) > 14)
                rotate(
                  (o) =>
                    (o -
                      Math.sign(p.offset.y) *
                        Math.ceil(Math.abs(p.offset.y) / 66) +
                      60) %
                    6,
                );
            }}
          >
            {flavours.map((_, i) => {
              const item = flavours[(i + offset) % flavours.length];
              const n = balls.filter((id) => id === item.id).length;
              return (
                <motion.button
                  layout="position"
                  key={item.id}
                  aria-label={"أضف " + item.name}
                  style={{ marginRight: Math.round(Math.pow(i - 2.5, 2) * 4) }}
                  onClick={(e) => {
                    if (dragged.current && e.detail) return;
                    go(1);
                    if (balls.length < 3) save({ balls: [...balls, item.id] });
                    else warn("احذف كرة حتى تبدّل النكهة");
                  }}
                >
                  <img draggable={false} src={photo(item.id)} alt="" />
                  {n > 0 && <b dir="ltr">{n}×</b>}
                </motion.button>
              );
            })}
          </motion.div>
          {notice && (
            <span role="status" className="mix-alert">
              {notice}
            </span>
          )}
        </>
      }
    >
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
      <div className="picks">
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

      <div className="tools">
        {balls.map((id, i) => (
          <button
            key={i}
            onClick={() => {
              const next = balls.filter((_, j) => i !== j);
              save(
                next.length
                  ? { balls: next }
                  : { balls: [], sauce: null, bits: [], finish: [] },
              );
            }}
          >
            × {ICE_ITEMS.find((x) => x.id === id)?.name}
          </button>
        ))}
      </div>
    </Studio>
  );
}

export default IceCreamStudio;
