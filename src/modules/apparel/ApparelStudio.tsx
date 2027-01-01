import { rate } from "../../catalog";
import { useMotionPreference } from "../../shared/useMotionPreference";
import "./style.css";
import { useState } from "react";
import { motion } from "motion/react";
import { APPAREL_ITEMS, SIZES, SIZE_SPECS, type ApparelSize } from "./data";
import { Studio, Tabs, photo } from "../../shared/Studio";
import { playFoley } from "../../shared/foley";
const groups = [
  APPAREL_ITEMS.map((x) => ({
    key: x.defaultColorId,
    name: x.name,
    price: x.price,
    desc: x.fabric,
    src: "./assets/hoodies/hoodie-" + x.defaultColorId + ".jpg",
  })),
  [
    {
      key: "cargo",
      name: "بنطلون كارغو زيتي",
      price: rate("cargo"),
      desc: "جيوب جانبية واسعة",
    },
    {
      key: "sweat",
      name: "بنطلون سويت رمادي",
      price: rate("sweat"),
      desc: "خصر مطاطي ورباط قابل للتعديل",
    },
    {
      key: "jeans",
      name: "جينز أزرق",
      price: rate("jeans"),
      desc: "قصّة مستقيمة بلون النيلي",
    },
  ].map((x) => ({ ...x, src: photo(x.key, "jpg") })),
  [
    {
      key: "emerald",
      name: "فستان زمردي",
      price: rate("emerald"),
      desc: "ساتان منسدل وثنيات عند الخصر",
    },
    {
      key: "rose",
      name: "فستان وردي",
      price: rate("rose"),
      desc: "تنورة بليسيه وأكمام طويلة شفافة",
    },
    {
      key: "burgundy",
      name: "فستان سهرة عنابي",
      price: rate("burgundy"),
      desc: "ساتان بلمعة ناعمة",
    },
    {
      key: "cream",
      name: "فستان سهرة كريمي",
      price: rate("cream"),
      desc: "ثنيات جانبية وقصّة انسيابية",
    },
    {
      key: "black",
      name: "فستان سهرة أسود",
      price: rate("black"),
      desc: "دانتيل مع تنورة طويلة",
    },
  ].map((x) => ({ ...x, src: photo(x.key, "jpg") })),
];
export function ApparelStudio() {
  const [delivery, setDelivery] = useState(true);
  const [category, setCat] = useState(0);
  const [index, setIndex] = useState(0);
  const [size, fit] = useState<ApparelSize>("L");
  const [zoom, enlarge] = useState(false);
  const [angle, turn] = useState(0);
  const [swing, sway] = useState(0);
  const reduce = useMotionPreference();
  const group = groups[category],
    item = group[index];
  const choose = (i: number, v = 9) => {
    setDelivery(false);
    enlarge(false);
    setIndex(i);
    turn(0);
    sway(v);
    playFoley("hanger");
  };
  const spin = (delta: number) => {
    setDelivery(false);
    turn((x) => x + delta);
    playFoley("hanger");
  };
  const spec = SIZE_SPECS[size];
  const rear = photo(item.key + "-back", "jpg");
  const angleShown = ((angle % 360) + 360) % 360;
  return (
    <Studio
      id="apparel"
      title={item.name}
      price={item.price}
      label={category === 0 ? "470 GSM" : "BAGHDAD"}
      summary={item.name + " · قياس " + size}
      hint="اسحب القطعة للدوران أو اضغط على القطع الجانبية"
      stage={
        <div className={zoom ? "closet closeup" : "closet"}>
          <div className="hanger-bar" />
          {delivery && !reduce && (
            <div className="delivery-flight" aria-hidden="true"
              onAnimationEnd={event => {
                if (event.animationName === "flight-end") setDelivery(false);
              }}>
              <div className="paper-flight"><i /><i /></div>
              <div className="parcel"><div className="carton">
                <i className="parcel-rear" />
                <i className="parcel-front">BC</i><i className="parcel-side" />
                <i className="parcel-left" /><i className="parcel-lid" />
              </div>
              </div>
            </div>
          )}
          {[-1, 1].map((dir) => {
            const j = (index + dir + group.length) % group.length;
            const neighbor = group[j];
            return (
              <motion.button
                key={neighbor.key + dir}
                className={"neighbor " + (dir < 0 ? "next" : "prev")}
                aria-label={"عرض " + neighbor.name}
                onClick={() => choose(j, dir * 14)}
                initial={{ rotate: dir * 10 }}
                animate={{ rotate: 0 }}
                transition={{ type: "spring", stiffness: 86, damping: 6 }}
              >
                <img draggable={false} src={neighbor.src} alt="" />
              </motion.button>
            );
          })}
          <motion.div
            key={item.key}
            className="hanger"
            style={{ touchAction: "pan-y" }}
            initial={reduce ? false : { rotate: swing, rotateY: -150, scale: .34, opacity: 0 }}
            animate={{
              rotate: 0, rotateY: 0, opacity: 1,
              scale: spec.scale * (zoom ? 1.73 : 1),
              y: zoom ? "-15%" : "0%",
            }}
            transition={{
              rotate: { type: "spring", stiffness: 95, damping: 6 },
              rotateY: { duration: .65 },
              scale: { duration: 0.36 },
            }}
            onPan={(_, info) => {
              if (!reduce) turn((v) => v + info.delta.x * 0.9);
            }}
            onPanEnd={(_, info) => {
              if (reduce && Math.abs(info.offset.x) > 35) {
                spin(180);
                return;
              }
              turn(
                (v) =>
                  Math.round(
                    (v + Math.max(-60, Math.min(60, info.velocity.x * 0.08))) /
                      180,
                  ) * 180,
              );
            }}
          >
            <motion.div
              className="turntable"
              animate={{ rotateY: angle }}
              transition={{ type: "spring", stiffness: 100, damping: 19 }}
            >
              <img
                fetchPriority="high"
                className="front"
                src={item.src}
                alt={item.name}
                draggable={false}
              />
              <img
                className="back"
                src={rear}
                alt={"ظهر " + item.name}
                draggable={false}
              />
            </motion.div>
          </motion.div>
          <div className="rotate-buttons">
            <button onClick={() => spin(180)}>
              {angleShown > 90 && angleShown < 270 ? "الأمام" : "الخلف"}
            </button>
            <button aria-pressed={zoom} onClick={() => enlarge(!zoom)}>
              {zoom ? "تصغير" : "تكبير"}
            </button>
            <button dir="ltr" onClick={() => spin(360)}>
              360°
            </button>
          </div>
        </div>
      }
    >
      <p className="mt-3">{item.desc}</p>
      <Tabs
        choices={["هوديات", "بناطيل", "فساتين"]}
        value={category}
        onChange={(i) => {
          setCat(i);
          choose(0);
        }}
      />
      <div className="rail" key={category}>
        {group.map((g, i) => (
          <motion.button
            key={g.key}
            aria-label={g.name}
            aria-pressed={index === i}
            onClick={() => choose(i, i > index ? -12 : 12)}
            onPanEnd={(_, p) => {
              if (Math.abs(p.offset.x) > 36)
                choose(
                  (i + (p.offset.x > 0 ? 1 : -1) + group.length) % group.length,
                  Math.max(-22, Math.min(22, p.velocity.x / 28)),
                );
            }}
          >
            <img draggable={false} src={g.src} alt="" />
          </motion.button>
        ))}
      </div>
      <div className="my-5 flex items-center justify-between gap-3">
        <h2 className="font-bold">القياس</h2>
        {category === 0 && (
          <span className="text-xs">
            الصدر {spec.chest} · الطول {spec.length}
          </span>
        )}
        <b dir="ltr">
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(group.length).padStart(2, "0")}
        </b>
      </div>
      <div className="sizes" dir="ltr">
        {SIZES.map((s) => (
          <button key={s} aria-pressed={size === s} onClick={() => fit(s)}>
            {s}
          </button>
        ))}
      </div>
    </Studio>
  );
}

export default ApparelStudio;
