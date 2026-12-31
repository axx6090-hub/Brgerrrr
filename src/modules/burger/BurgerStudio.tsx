import { formatIQD } from "../../shared/pricing";
import { Boxes } from "../../shared/Boxes";
import { JoeExtras, groups } from "./JoeExtras";
import { JOE, menuPrice } from "./data";
import { MealSides, sideSelection } from "../../shared/MealSides";
import { useMotionPreference } from "../../shared/useMotionPreference";
import "./style.css";
import { Marquee } from "../../shared/magic/marquee";
import { ShimmerButton } from "../../shared/magic/shimmer-button";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import {
  FIXED_BURGERS,
  recipe,
  presetAdjustment,
  type FixedBurgerPreset,
} from "./data";

import {
  BurgerBuilder,
  makeLayerUid,
  type BurgerLayerEntry,
} from "./BurgerBuilder";
import { SteamEffect } from "../../shared/SteamEffect";
import { useAppStore } from "../../shared/store";
import { playFoley } from "../../shared/foley";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function BurgerHome() {
  const scope = useRef<HTMLDivElement>(null);
  const heroTiltRef = useRef<HTMLDivElement>(null);
  const addToCart = useAppStore((s) => s.addToCart);

  const [version, refresh] = useState(0);
  const [bunId, setBunId] = useState("bun-brioche");
  const [layers, setLayers] = useState<BurgerLayerEntry[]>([]);
  const [slide, show] = useState(0);
  const reduced = useMotionPreference();
  const [group, setGroup] = useState(groups[0]);
  const [original, setOriginal] = useState<FixedBurgerPreset>();
  const collection = group === "بغداد كرافت" ? FIXED_BURGERS : JOE;
  const featured = collection[slide - 1];
  const changeSlide = (step: number) => {
    show(
      (i) => (i + step + collection.length + 1) % (collection.length + 1),
    );
    playFoley("tap");
  };
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hero-spice", {
          y: -65,
          rotation: -42,
          opacity: 0,
          scale: 0.6,
          stagger: 0.1,
          duration: 0.9,
          delay: 0.18,
          ease: "back.out(1.25)",
        });
        gsap.to(".hero-spice", {
          yPercent: -60,
          scrollTrigger: {
            trigger: ".hero-shell",
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
        gsap.from(".hero-word", {
          y: 30,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: "power3.out",
        });
        gsap.from(".fixed-burger-card", {
          y: -96,
          rotationX: -18,
          opacity: 0,
          duration: .82,
          stagger: .09,
          ease: "bounce.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: "#fixed-burgers-menu",
            start: "top 92%",
            once: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope },
  );

  const scrollToBuilder = () => {
    playFoley("pop");
    document.getElementById("burger-builder")?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  };

  const [orders, setOrders] = useState<Record<string,string[]>>({});
  const [builderSides, setBuilderSides] = useState<string[]>([]);
  const startEmpty = () => {
    refresh((n) => n + 1);
    setOriginal(undefined);
    setBuilderSides([]);
    setBunId("bun-brioche");
    setLayers([]);
    requestAnimationFrame(scrollToBuilder);
  };

  const loadPresetIntoBuilder = (preset: FixedBurgerPreset) => {
    playFoley("pop");
    refresh((n) => n + 1);
    setOriginal(preset);
    setBuilderSides(orders[preset.id] ?? []);
    setBunId(preset.bunId);
    setLayers(preset.layers.map((id) => ({ uid: makeLayerUid(id), id })));
    scrollToBuilder();
  };

  const handleQuickAddPreset = (
    preset: FixedBurgerPreset,
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    playFoley("slam");
    const sides = sideSelection(orders[preset.id], true);
    const price = menuPrice(preset) + sides.price;
    addToCart(
      {
        id: preset.id + sides.suffix,
        studio: "burger",
        title: preset.name,
        summary: [recipe(preset.bunId, preset.layers), ...sides.names].join(" · "),
        unitPrice: price,
        accentColor: "#D9381E",
        badgeText: "برجر",
      },
      1,
      { x: rect.left + rect.width / 2, y: rect.top },
    );
  };

  const handleSurprise = () => {
    setOriginal(undefined);
    const buns = ["bun-brioche", "bun-pretzel", "bun-sesame", "bun-potato"];
    const proteins = ["patty-iraqi", "patty-crispy", "patty-smash"];
    const cheeses = ["cheese-cheddar", "cheese-american", "cheese-swiss"];
    const sauces = [
      "sauce-dynamite",
      "sauce-truffle",
      "sauce-bbq",
      "sauce-cheddar",
    ];
    const veggies = [
      "veg-lettuce",
      "veg-jalapeno",
      "veg-rings",
      "veg-onion",
      "veg-tomato",
    ];
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    setBunId(pick(buns));
    setLayers([
      { uid: makeLayerUid("v1"), id: pick(veggies) },
      { uid: makeLayerUid("p1"), id: pick(proteins) },
      { uid: makeLayerUid("c1"), id: pick(cheeses) },
      { uid: makeLayerUid("s1"), id: pick(sauces) },
      { uid: makeLayerUid("v2"), id: pick(veggies) },
    ]);
  };

  const onHeroMove = (e: React.PointerEvent) => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !heroTiltRef.current
    )
      return;
    const rect = heroTiltRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({ rx: -ny * 10, ry: nx * 14 });
  };

  return (
    <div ref={scope} className="pb-10">
      <section className="hero-shell">
        <div className="hero-type">
          <div dir="ltr" className="hero-word">
            BAGHDAD CRAFT
          </div>
          <h1 className="hero-word">
            برگرك، <br />
            <span>على كيفك.</span>
          </h1>
          <p className="hero-word">
            من الخبزة للصلصة، اختار كل طبقة بنفسك أو جرّب وحدة من وصفات الشيف
            الست.
          </p>
          <div className="hero-actions hero-word">
            <ShimmerButton
              background="var(--accent)"
              onClick={() =>
                featured ? loadPresetIntoBuilder(featured) : startEmpty()
              }
            >
              اصنع بنفسك
            </ShimmerButton>
            <button
              onClick={() =>
                document
                  .getElementById("fixed-burgers-menu")
                  ?.scrollIntoView({ block: "start" })
              }
            >
              المنيو
            </button>
          </div>
        </div>
        <div
          ref={heroTiltRef}
          onPointerMove={onHeroMove}
          onPointerLeave={() => setHeroTilt({ rx: 0, ry: 0 })}
          className="hero-product perspective-stage"
        >
          <motion.div
            className="hero-focus"
            style={{ touchAction: "pan-y" }}
            onPanEnd={(_, p) => {
              if (Math.abs(p.offset.x) > 42)
                changeSlide(p.offset.x > 0 ? 1 : -1);
            }}
          >
            <motion.div
              className="hero-camera"
              animate={{ rotateX: heroTilt.rx, rotateY: heroTilt.ry }}
              transition={{ type: "spring", stiffness: 160, damping: 22 }}
            >
              <motion.img
                className={slide ? "poster feature-preset" : "poster"}
                draggable={false}
                fetchPriority="high"
                key={slide}
                initial={reduced ? false : { y: "-12%", scale: .72, opacity: .4 }}
                animate={{ y: "0%", scale: 1, opacity: 1 }}
                transition={{
                  y: { duration: .58, ease: "easeOut" },
                  scale: { duration: .58, ease: "easeOut" },
                  opacity: { duration: .22 },
                }}
                src={featured?.photo || "./assets/studio/hero.jpg"}
                alt={
                  featured?.name || "طبقات برگر اللحم والجبن فوق الصحن الحجري"
                }
              />
              <SteamEffect intensity="medium" />
            </motion.div>
          </motion.div>
          <img
            className="hero-spice garnish-one"
            src="./assets/studio/pt-jalapeno.png"
            alt=""
            draggable={false}
          />
          <img
            className="hero-spice garnish-two"
            src="./assets/studio/pt-tomato.png"
            alt=""
            draggable={false}
          />
          <button
            className="cycle right"
            aria-label="البرگر السابق"
            onClick={() => changeSlide(-1)}
          >
            <ChevronRight />
          </button>
          <button
            className="cycle left"
            aria-label="البرگر التالي"
            onClick={() => changeSlide(1)}
          >
            <ChevronLeft />
          </button>
          <div className="slide-label" aria-live="polite">
            <bdi dir="ltr">{String(slide + 1).padStart(2, "0")} / 07</bdi>
            <span>{featured?.name || "طبقات بغداد"}</span>
            {featured && <bdi>{formatIQD(menuPrice(featured))}</bdi>}
          </div>
        </div>
      </section>
      <Marquee
        className="bg-[#1d1712] text-[#fff7e7] py-4 font-bold"
        pauseOnHover
        repeat={3}
      >
        {collection.map((b) => (
          <span
            key={b.id}
            className="inline-flex items-center gap-6 ps-3 text-sm"
          >
            {b.name}
            <span className="text-orange-400">✳</span>
          </span>
        ))}
      </Marquee>
      {/* === 6 FIXED SIGNATURE BURGERS MENU (100% REAL STUDIO PHOTOGRAPHY + STEAM!) === */}
      <section
        id="fixed-burgers-menu"
        style={{ scrollMarginTop: 69 }}
        className="px-4 py-12 md:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div
                className="text-xs font-extrabold"
                style={{ color: "var(--accent)" }}
              >
                {group === "بغداد كرافت" ? "منيو بغداد كرافت" : "منيو جو برجر"}
              </div>
              <h2 className="mt-1 font-display text-3xl font-black md:text-4xl">
                اختيارات الشيف
              </h2>
            </div>
            <button
              type="button"
              onClick={startEmpty}
              className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-extrabold transition hover:border-black/40"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              اصنع برگرك
            </button>
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            {groups.map(label=><button key={label} style={label==="البوكسات"?{background:"#ffcf39",color:"#291a09",boxShadow:group===label?"0 0 0 2px #342105":undefined}:undefined} aria-pressed={group===label} onClick={()=>{setGroup(label);show(0)}}
              className="rounded-full bg-white px-4 py-2 text-sm font-bold aria-pressed:bg-[#20130e] aria-pressed:text-white">{label}</button>)}
          </div>
          {group === "البوكسات" && <Boxes kind="burger" />}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <JoeExtras group={group} />
            {(group === groups[0] || group === "بغداد كرافت") && collection.map((burger) => {
              return (
                <article
                  key={burger.id}
                  className="fixed-burger-card group flex flex-col justify-between overflow-hidden rounded-[1.85rem] border border-black/10 bg-white shadow-sm transition hover:-translate-y-1.5 hover:shadow-2xl"
                >
                  <div>
                    {/* REAL STUDIO PHOTO + LIVE STEAM */}
                    <div className="relative overflow-hidden bg-[#EFE9DE]">
                      <div className="absolute right-3.5 top-3.5 z-20 flex items-center gap-2 text-[11px] font-extrabold">
                        <span
                          className="rounded-full px-3 py-1 text-white shadow"
                          style={{
                            backgroundColor:
                              burger.badge === "حار" ? "#DC2626" : "#161210",
                          }}
                        >
                          {burger.badge}
                        </span>
                      </div>
                      <span className="absolute left-3.5 top-3.5 z-20 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold text-[#161210] shadow-sm backdrop-blur">
                        {burger.calories}
                      </span>

                      <img
                        src={burger.photo}
                        alt={burger.name}
                        loading="lazy"
                        className="block aspect-square w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <SteamEffect
                        intensity={burger.badge === "صحي" ? "soft" : "medium"}
                      />
                    </div>

                    <div className="px-5 pt-4">
                      <h3 className="font-display text-lg font-black">
                        {burger.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#5E554D]">
                        {recipe(burger.bunId, burger.layers)}
                      </p>
                    </div>
                  </div>

                  <p className="px-5 pt-2 font-bold">{formatIQD(menuPrice(burger) + sideSelection(orders[burger.id],true).price)}</p>
                  <MealSides burger compact ids={orders[burger.id]} change={ids => setOrders(prev => ({...prev, [burger.id]: ids}))} />
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/10 px-5 py-4">
                    <div className="font-display text-lg font-black tabular-nums">
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => loadPresetIntoBuilder(burger)}
                        className="rounded-full border border-black/15 px-3 py-2 text-[11px] font-extrabold text-[#161210] transition hover:border-black/40"
                      >
                        عدّل عليه
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleQuickAddPreset(burger, e)}
                        className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-[11px] font-black text-white shadow transition hover:brightness-110 active:scale-95"
                        style={{ backgroundColor: "var(--accent)" }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        أضف
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* === FULL INTERACTIVE REAL-PHOTO BUILDER === */}
      <BurgerBuilder
        adjustment={presetAdjustment(original, bunId, layers.map(layer => layer.id))}
        sideIds={builderSides} changeSides={setBuilderSides}
        key={version}
        bunId={bunId}
        layers={layers}
        onSetBun={setBunId}
        onAddLayer={(id) =>
          setLayers((prev) => [...prev, { uid: makeLayerUid(id), id }])
        }
        onRemoveLastOf={(id) =>
          setLayers((prev) => {
            const idx = [...prev].map((x) => x.id).lastIndexOf(id);
            if (idx === -1) return prev;
            return prev.filter((_, i) => i !== idx);
          })
        }
        onReset={() => {
          setOriginal(undefined);
          setBuilderSides([]);
          setBunId("bun-brioche");
          setLayers([]);
        }}
        onSurprise={handleSurprise}
      />
    </div>
  );
}

import Wraps from "./Wraps";
export default function BurgerStudio() {
  return (
    <Wraps>
      <BurgerHome />
    </Wraps>
  );
}
export { BurgerHome };
