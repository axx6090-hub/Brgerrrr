import { useState, useEffect, useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useAppStore } from "../../shared/store";
import { SteamEffect } from "../../shared/SteamEffect";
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
const names = ["برگر", "شاورما", "صاج"],
  routes = ["burger", "shawarma", "saj"];
function Spit({ chicken }: { chicken: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null),
    reduce = useReducedMotion();
  const url = path + (chicken ? "chicken" : "lamb") + ".jpg";
  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!,
      img = new Image();
    let frame = 0,
      last = -100;
    // Interpolate the photographed silhouette. Move the surface across it without rotating the skewer itself.
    const profile = chicken
      ? [
          [3, 65, 99],
          [17, 41, 140],
          [33, 20, 153],
          [66, 17, 156],
          [120, 21, 146],
          [180, 22, 135],
          [242, 23, 128],
          [280, 25, 118],
          [300, 26, 87],
        ]
      : [
          [24, 57, 95],
          [40, 40, 113],
          [72, 33, 120],
          [122, 36, 118],
          [164, 41, 113],
          [221, 46, 110],
          [276, 51, 106],
          [320, 55, 104],
        ];
    // Reproject each scan line as a cylinder. Mirror the unseen back of the spit.
    function init() {
      ctx.drawImage(img, 0, 0, 320, 640);
      if (reduce) return;
      const pixels = ctx.getImageData(0, 0, 320, 640),
        data = new Uint32Array(pixels.data.buffer),
        source = data.slice();
      const rows: { offset: number; width: number; angles: Float32Array }[] =
        [];
      for (let k = 1; k < profile.length; k++) {
        const [y, l, r] = profile[k - 1],
          [end, left, right] = profile[k];
        for (let j = y * 2; j < end * 2; j++) {
          const f = (j / 2 - y) / (end - y),
            x = Math.ceil((l + f * (left - l)) * 2) + 2,
            w = Math.floor((r + f * (right - r)) * 2) - x - 2;
          rows.push({
            offset: j * 320 + x,
            width: w,
            angles: Float32Array.from({ length: w }, (_, i) =>
              Math.asin((2 * i) / (w - 1) - 1),
            ),
          });
        }
      }
      function draw(t: number) {
        frame = requestAnimationFrame(draw);
        if (
          t - last < 45 ||
          !ctx ||
          ctx.canvas.getBoundingClientRect().bottom < 0
        )
          return;
        last = t;
        for (const { offset, width, angles } of rows) {
          for (let i = 0; i < width; i++) {
            // Keep the original photographer mark stationary.
            const pos = offset + i;
            const markRow = !chicken && pos >= 320 * 385 && pos < 320 * 420;
            if (markRow && pos % 320 >= 173) continue;
            const x = Math.round(
              (width - 1) *
                (0.5 + 0.5 * Math.sin(angles[i] + 0.52 * Math.sin(t * 0.0012))),
            );
            data[offset + i] =
              source[
                markRow
                  ? Math.min(offset + x, offset - (offset % 320) + 172)
                  : offset + x
              ];
          }
        }
        ctx.putImageData(pixels, 0, 0);
      }
      frame = requestAnimationFrame(draw);
    }
    img.onload = init;
    img.src = url;
    return () => {
      img.onload = null;
      cancelAnimationFrame(frame);
    };
  }, [url, reduce, chicken]);
  return (
    <div className={chicken ? "spit poultry" : "spit beef"}>
      <canvas
        ref={ref}
        width="320"
        height="640"
        aria-label={chicken ? "شيش كص دجاج" : "شيش كص لحم"}
      />
      {chicken && <img src={path + "cap.webp"} alt="ليّة" />}
      <SteamEffect intensity="heavy" />
    </div>
  );
}
export default function Wraps({ children }: { children: ReactNode }) {
  const [mode, set] = useState(
      Math.max(0, routes.indexOf(location.hash.slice(1))),
    ),
    [chicken, swap] = useState(true),
    [selected, update] = useState<number[]>([]),
    [closed, fold] = useState(false);
  const reduce = useReducedMotion();
  const [intro, enter] = useState(false);
  useEffect(() => {
    if (!mode || reduce) return;
    enter(true);
    const timer = setTimeout(() => enter(false), 790);
    return () => clearTimeout(timer);
  }, [mode, chicken, reduce]);
  const add = useAppStore((s) => s.addToCart),
    saj = mode === 2,
    meat = chicken ? "دجاج" : "لحم",
    title = names[mode] + " " + meat;
  function change(i: number) {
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
          <div
            className="grill-scene"
            style={{
              backgroundImage:
                "linear-gradient(90deg,#1d0e07ed,#21110cf5),url(" +
                path +
                (chicken ? "chicken" : "lamb") +
                ".jpg)",
            }}
          >
            <Spit chicken={chicken} />
            <motion.button
              key={mode + meat}
              className={
                "flatbread " + (closed || (intro && !reduce) ? "rolled" : "")
              }
              aria-label={closed ? "افتح اللفة" : "لف الخبزة"}
              onClick={() => {
                enter(false);
                fold(!closed);
              }}
              initial={
                reduce
                  ? false
                  : { x: "-72%", scale: 0.24, rotate: -195, opacity: 0 }
              }
              animate={
                reduce
                  ? {}
                  : {
                      x: ["-72%", "-118%", "-76%", "0%"],
                      y: ["-32%", "-12%", "14%", "0%"],
                      scale: [0.24, 0.45, 0.64, 1],
                      rotate: [-195, -140, -45, 0],
                      opacity: [0, 1, 1, 1],
                    }
              }
              transition={{ duration: 0.82, ease: "easeInOut" }}
            >
              <div className="bread-mid">
                <img src={pic(saj ? 0 : 1)} alt="" />
              </div>
              <img className="carving" src={pic(chicken ? 3 : 4)} alt={meat} />
              {selected.map((k) => (
                <motion.img
                  initial={reduce ? false : { scale: 1.6, y: -64, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  key={k}
                  className={"garnish gar" + k}
                  src={extras[k][1]}
                  alt={extras[k][0]}
                />
              ))}
              {["left", "right"].map((edge) => (
                <div key={edge} className={"flap " + edge}>
                  <img src={pic(saj ? 0 : 1)} alt="" />
                </div>
              ))}
            </motion.button>
            <button
              className="fold-btn"
              onClick={() => {
                playFoley("pop");
                fold(!closed);
              }}
            >
              {closed ? "افتح اللفة" : "لفّها"}
            </button>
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
                  aria-pressed={chicken === (i === 0)}
                  onClick={() => {
                    swap(!i);
                    fold(false);
                    playFoley("pop");
                  }}
                >
                  <img src={pic(i + 3)} alt="" />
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
                  onClick={() => {
                    update(
                      selected.includes(k)
                        ? selected.filter((j) => j !== k)
                        : [...selected, k],
                    );
                    fold(false);
                    playFoley("tap");
                  }}
                >
                  <img src={img} alt="" />
                  {name}
                </button>
              ))}
            </div>
            <div className="wrap-actions">
              <button
                onClick={() => {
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
                امسح الإضافات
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
