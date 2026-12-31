import { DessertBuilder } from "./DessertBuilder";
import { formatIQD } from "./pricing";
import { Backdrop } from "./Backdrop";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { useLenis } from "lenis/react";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useAppStore } from "./store";
import { playFoley } from "./foley";
import "./showcase.css";

const shakePrice = 6000;
const cookiePrice = 3000;

type Slide = [string, string, string, string];
export default function Showcase({
  id,
  slides,
  children,
  product,
  options,
  onChange,
}: {
  id: "cookies" | "azbari" | "feast";
  slides: Slide[];
  product?: (index: number) => ReactNode;
  options?: ReactNode;
  onChange?: (i: number) => void;
  children?: (index: number) => ReactNode;
}) {
  const shell = useRef<HTMLDivElement>(null),
    start = useRef(0),
    lenis = useLenis(),
    reduce = useReducedMotion();
  const [i, set] = useState(0),
    [box, pack] = useState<number[]>([]),
    [likes, like] = useState<number[]>([]);
  const shake = id === "azbari",
    food = id === "feast",
    n = slides.length;
  const [name, desc, color, file] = slides[i],
    src = (f: string) => "./assets/" + f;
  const add = useAppStore((s) => s.addToCart);
  function unit() {
    return (
      (shell.current!.offsetHeight -
        shell.current!.firstElementChild!.clientHeight) /
      (n - 1)
    );
  }
  useEffect(() => {
    function sync() {
      if (shell.current)
        set(
          Math.min(
            n - 1,
            Math.max(
              0,
              Math.round(-shell.current.getBoundingClientRect().top / unit()),
            ),
          ),
        );
    }
    window.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    sync();
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [n]);
  function jump(j: number) {
    const y =
      scrollY +
      shell.current!.getBoundingClientRect().top +
      ((j + n) % n) * unit();
    if (lenis) lenis.scrollTo(y, { immediate: true });
    else window.scrollTo(0, y);
    set((j + n) % n);
    playFoley("pop");
  }
  function order(items: number[]) {
    add(
      {
        studio: id,
        id: id + items.join("-"),
        title: shake ? "أزبري " + name : "علبة كوكيز",
        summary: items.map((j) => slides[j][0]).join(" · "),
        unitPrice: shake ? shakePrice : items.length * cookiePrice,
        accentColor: "#512819",
      },
      1,
    );
    pack([]);
  }
  return (
    <>
    <div
      ref={shell}
      className={"reel " + id + "-reel"}
      style={{ height: 100 + (n - 1) * 54 + "svh" }}
    >
      <section
        style={{
          backgroundColor: color,
          color: color === "#432318" ? "#fff3dc" : "#361e16",
        }}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") jump(i + 1);
          if (e.key === "ArrowRight") jump(i - 1);
        }}
        onPointerDown={(e) => (start.current = e.clientX)}
        onPointerUp={(e) => {
          let d = start.current - e.clientX;
          if (Math.abs(d) > 45) jump(i + Math.sign(d));
        }}
      >
        {shake && <Backdrop variant="shake" colour={color} selection={file} />}
        <div className="reel-art">
          {food && <Backdrop variant="table" colour={color} selection={file} />}
          {shake && children?.(i)}
          {!shake && !food && i === 1 && (
            <img className="chunks" src={src("cookies/melt2.webp")} alt="" />
          )}
          {product ? (
            <motion.div className="reel-product" role="img" aria-label={name} key={file}
              initial={reduce ? false : { opacity: .65, rotate: -13, scale: .87, x: "10%", y: "6%" }}
              animate={{ opacity: 1, rotate: 0, scale: 1, x: 0, y: 0 }}
              transition={{duration: .56, ease: [.2,.75,.2,1]}}>
              {product(i)}
            </motion.div>
          ) : <motion.img
            className="reel-product"
            key={file}
            src={src(file)}
            alt={name}
            draggable={false}
            initial={
              reduce
                ? false
                : {
                    rotate: shake ? 7 : -35,
                    rotateX: shake ? 0 : 78,
                    transformPerspective: 800,
                    x: shake ? "-28%" : 0,
                    y: shake ? 0 : "28%",
                    opacity: 0,
                  }
            }
            animate={{ rotate: 0, rotateX: 0, x: 0, y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 116, damping: 16 }}
          />}
          {food && children?.(i)}
          <button aria-label="التالي" onClick={() => jump(i + 1)}>
            <ChevronLeft />
          </button>
          <button aria-label="السابق" onClick={() => jump(i - 1)}>
            <ChevronRight />
          </button>
        </div>
        <div className="reel-panel">
          <div className="reel-id">
            <strong>{shake ? "الأزبري" : food ? "سُفرة" : "MELT"}</strong>
            <b dir="ltr">
              0{i + 1} / 0{n}
            </b>
          </div>
          <h1 aria-live="polite">{name}</h1>
          <p>{desc}</p>
          {options}
          {shake && (
            <button
              aria-label="المفضلة"
              aria-pressed={likes.includes(i)}
              className="heart"
              onClick={(event) => {
                const active = likes.includes(i);
                like(active ? likes.filter(j => j !== i) : [...likes, i]);
                if (reduce || active) return;
                const fruit = shell.current?.querySelector<HTMLElement>(".flavour-air span");
                if (!fruit) return;
                const from = event.currentTarget.getBoundingClientRect();
                const to = fruit.getBoundingClientRect();
                const dx = from.left + from.width / 2 - to.left - to.width / 2;
                const dy = from.top + from.height / 2 - to.top - to.height / 2;
                fruit.animate([
                  { translate: dx + "px " + dy + "px", scale: .25, rotate: "-80deg" },
                  { translate: (dx * .5 - 22) + "px " + dy * .46 + "px", scale: 1.18, offset: .55 },
                  { translate: "0px 0px", scale: 1, rotate: "-28deg" },
                ], { duration: 760, easing: "cubic-bezier(.2,.64,.25,1)" });
              }}
            >
              <Heart size={28} fill={likes.includes(i) ? "currentColor" : "none"} />
            </button>
          )}
          <div className="reel-picker">
            {slides.map(([title, , , img], j) => (
              <button
                key={img}
                aria-label={title}
                aria-pressed={i === j}
                onClick={() => jump(j)}
              >
                {product ? product(j) : <img src={src(img)} alt="" />}
              </button>
            ))}
          </div>
          {food ? (
            <>
              {" "}
              <button
                className="reel-buy"
                onClick={() => {
                  onChange?.(i);
                  const el =
                    shell.current!.nextElementSibling!.nextElementSibling!;
                  const y = scrollY + el.getBoundingClientRect().top - 80;
                  if (lenis) lenis.scrollTo(y, { immediate: true });
                  else window.scrollTo(0, y);
                }}
              >
                اختار الطبق
              </button>
              <button
                className="reel-buy"
                onClick={() => {
                  const el = shell.current!.nextElementSibling!;
                  const y = el.getBoundingClientRect().top + scrollY - 69;
                  if (lenis) lenis.scrollTo(y, { immediate: true });
                  else window.scrollTo(0, y);
                }}
              >
                سوّي صينيتك
              </button>
            </>
          ) : shake ? (
            <>
            <a className="dessert-link" href="#azbari-builder" onClick={e=>{ e.preventDefault(); document.getElementById("azbari-builder")?.scrollIntoView(); }}>اصنع بنفسك</a>
            <button className="reel-buy" onClick={() => order([i])}>
              أضف للسلة · {formatIQD(shakePrice)}
            </button>
            </>
          ) : (
            <>
              <a className="dessert-link" href="#cookies-builder" onClick={e=>{ e.preventDefault(); document.getElementById("cookies-builder")?.scrollIntoView(); }}>اصنع بنفسك</a>
              <div className="cookie-pack">
                {Array.from({ length: 6 }, (_, k) => (
                  <button
                    key={k}
                    aria-label={
                      box[k] != null ? "احذف " + slides[box[k]][0] : "مكان فارغ"
                    }
                    disabled={box[k] == null}
                    onClick={() => pack(box.filter((_, j) => k !== j))}
                  >
                    {box[k] != null ? (
                      <img alt="" src={src(slides[box[k]][3])} />
                    ) : null}
                  </button>
                ))}
              </div>
              <button
                className="reel-buy"
                disabled={box.length >= 6}
                onClick={() => {
                  pack([...box, i]);
                  playFoley("pop");
                }}
              >
                ضيف للعلبة · {formatIQD(cookiePrice)}
              </button>
              {!!box.length && (
                <button className="reel-buy" onClick={() => order(box)}>
                  للسلة ({box.length}) · {formatIQD(box.length * cookiePrice)}
                </button>
              )}
            </>
          )}
        </div>
      </section>
    </div>
    {id !== "feast" && <DessertBuilder kind={id} flavours={slides} />}
    </>
  );
}
