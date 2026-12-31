import { MealSides, sideSelection } from "../../shared/MealSides";
import { useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Dices,
  Flame,
  Layers,
  RotateCcw,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import {
  BURGER_CATEGORIES,
  recipe,
  BURGER_INGREDIENTS,
  INGREDIENT_MAP,
  calcBurgerPrice,
  type BurgerCategory,
} from "./data";
import { IngredientThumb } from "./BurgerVisuals";
import { BurgerStage3D } from "./BurgerStage3D";
import { PriceTicker } from "../../shared/PriceTicker";
import { useAppStore } from "../../shared/store";
import { playFoley } from "../../shared/foley";

export interface BurgerLayerEntry {
  uid: string;
  id: string;
}

interface BurgerBuilderProps {
  adjustment: number;
  sideIds: string[];
  changeSides: (ids: string[]) => void;
  bunId: string;
  layers: BurgerLayerEntry[];
  onSetBun: (bunId: string) => void;
  onAddLayer: (ingId: string) => void;
  onRemoveLastOf: (ingId: string) => void;
  onReset: () => void;
  onSurprise: () => void;
}

let addSeq = 1;
export function makeLayerUid(id: string) {
  return `${id}-${Date.now()}-${addSeq++}`;
}

export function BurgerBuilder({
  sideIds, changeSides, adjustment,
  bunId,
  layers,
  onSetBun,
  onAddLayer,
  onRemoveLastOf,
  onReset,
  onSurprise,
}: BurgerBuilderProps) {
  const [activeCat, setActiveCat] = useState<BurgerCategory>("protein");
  const [exploded, setExploded] = useState(false);
  const [sealed, setSealed] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [notice, warn] = useState("");
  const addToCart = useAppStore((s) => s.addToCart);
  const setCartOpen = useAppStore((s) => s.setCartOpen);

  // SINGLE SOURCE OF TRUTH price & summary
  const sides = sideSelection(sideIds, true);
  const totalPrice = useMemo(
    () =>
      calcBurgerPrice(
        bunId,
        layers.map((l) => l.id),
      ),
    [bunId, layers],
  ) + sides.price + adjustment;

  const countByCat = useMemo(() => {
    const map: Record<BurgerCategory, number> = {
      bun: 1,
      protein: 0,
      cheese: 0,
      sauce: 0,
      veggie: 0,
    };
    layers.forEach((l) => {
      const m = INGREDIENT_MAP.get(l.id);
      if (m) map[m.category] += 1;
    });
    return map;
  }, [layers]);

  const countById = useMemo(() => {
    const map: Record<string, number> = {};
    layers.forEach((l) => {
      map[l.id] = (map[l.id] || 0) + 1;
    });
    return map;
  }, [layers]);

  const proteinCount = countByCat.protein;
  const visibleIngredients = BURGER_INGREDIENTS.filter(
    (i) => i.category === activeCat,
  );

  const tryAddIngredient = (ingId: string) => {
    warn("");
    const meta = INGREDIENT_MAP.get(ingId);
    if (!meta) return;
    if (meta.category === "bun") {
      playFoley("pop");
      warn("");
      setSealed(false);
      onSetBun(ingId);
      return;
    }
    const catCfg = BURGER_CATEGORIES.find((c) => c.id === meta.category);
    if (catCfg?.max && countByCat[meta.category] >= catCfg.max) {
      warn("وصلت الحد الأعلى، احذف طبقة حتى تضيف غيرها");
      playFoley("remove");
      return;
    }
    warn("");
    setSealed(false);
    playFoley("drop");
    onAddLayer(ingId);
  };

  const pointer = useRef<{
    id: number;
    x: number;
    y: number;
    ghost?: HTMLImageElement;
  } | null>(null);
  const skipClick = useRef(false);
  const overPlate = (x: number, y: number) =>
    !!document.elementFromPoint(x, y)?.closest(".plate-area");
  function finish(e: React.PointerEvent<HTMLButtonElement>, cancel = false) {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    pointer.current = null;
    if (!p.ghost) return;
    p.ghost.remove();
    skipClick.current = true;
    setIsDragOver(false);
    if (!cancel && overPlate(e.clientX, e.clientY))
      tryAddIngredient(e.currentTarget.dataset.ingredient!);
  }
  function move(e: React.PointerEvent<HTMLButtonElement>) {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    if (!p.ghost) {
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 8) return;
      p.ghost = e.currentTarget
        .querySelector("img")!
        .cloneNode() as HTMLImageElement;
      p.ghost.className = "touch-ingredient";
      p.ghost.alt = "";
      document.body.append(p.ghost);
    }
    p.ghost.style.transform =
      "translate3d(" + (e.clientX - 47) + "px," + (e.clientY - 53) + "px,0)";
    setIsDragOver(overPlate(e.clientX, e.clientY));
  }

  const handleAddOrder = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (proteinCount === 0) {
      playFoley("remove");
      setActiveCat("protein");
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    // Carte signature: Top-Bun Slam seals the burger!
    setExploded(false);
    setSealed(true);
    playFoley("slam");

    const summary = recipe(
      bunId,
      layers.map((l) => l.id),
    );
    addToCart(
      {
        id: `custom-burger-${Date.now()}`,
        studio: "burger",
        title: "برجر من تصميمك",
        summary: [summary, ...sides.names].join(" · "),
        unitPrice: totalPrice,
        accentColor: "#D9381E",
        badgeText: "خاص",
      },
      1,
      { x: rect.left + rect.width / 2, y: rect.top },
    );
  };

  return (
    <section id="burger-builder" className="scroll-mt-28 px-4 pt-2 md:px-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-[0_30px_80px_-40px_rgba(22,18,16,0.3)]">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-[#FAF6F0] px-5 py-4 md:px-7">
          <div>
            <div
              className="text-[11px] font-bold"
              style={{ color: "var(--accent)" }}
            >
              اسحب الدوائر أو اضغط عليها مباشرة
            </div>
            <h2 className="font-display text-xl font-black md:text-2xl">
              اصنع برجرك بنفسك
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playFoley("pop");
                setExploded((v) => !v);
                warn("");
                setSealed(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-extrabold transition ${
                exploded
                  ? "border-[#161210] bg-[#161210] text-white"
                  : "border-black/15 bg-white text-[#161210] hover:border-black/40"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              {exploded ? "جمّع البرجر" : "فك الطبقات 3D"}
            </button>
            <button
              type="button"
              onClick={() => {
                playFoley("success");
                warn("");
                setSealed(false);
                onSurprise();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-3.5 py-2 text-xs font-extrabold text-[#161210] transition hover:border-black/40"
            >
              <Dices
                className="h-3.5 w-3.5"
                style={{ color: "var(--accent)" }}
              />
              فاجئني
            </button>
            <button
              type="button"
              aria-label="إعادة ضبط"
              onClick={() => {
                playFoley("remove");
                warn("");
                setSealed(false);
                onReset();
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15 bg-white text-black/60 transition hover:border-black/40 hover:text-black"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Split Layout — min-w-0 prevents mobile horizontal grid blowout! */}
        <div className="grid min-w-0 lg:grid-cols-12">
          {/* 3D PLATE STAGE — Spotless white studio matching Carte video! */}
          <div className="plate-area min-w-0 flex flex-col items-center justify-between border-b border-black/10 bg-[#FAF7F2] px-4 pb-6 pt-5 lg:col-span-5 lg:border-b-0 lg:border-l lg:p-7">
            <div className="relative z-30 mb-6 flex w-full items-center justify-between gap-2 text-xs font-bold">
              <span
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-white shadow"
                style={{ backgroundColor: "var(--accent)" }}
              >
                <PriceTicker value={totalPrice} />
              </span>
              <span className="truncate rounded-full bg-black/5 px-3 py-1 text-[11px] font-bold text-black/60">
                {layers.length} طبقات
              </span>
            </div>

            <BurgerStage3D
              bunId={bunId}
              layers={layers}
              exploded={exploded}
              sealed={sealed}
              isDragOver={isDragOver}
              onDragOver={() => setIsDragOver(true)}
              onDragLeave={() => setIsDragOver(false)}
              onDropIngredient={(ingId) => {
                setIsDragOver(false);
                tryAddIngredient(ingId);
              }}
              className="my-3 w-full"
            />

            <p className="mt-2 text-center text-[11px] font-semibold text-black/50">
              {notice ||
                (sealed
                  ? "تم قفل البرجر وإضافته للسلة!"
                  : "اضغط على المكوّن أو اسحبه للصحن")}
            </p>
          </div>

          {/* CONTROLS & CIRCULAR INGREDIENT DISCS */}
          <div className="flex min-w-0 flex-col justify-between p-4 sm:p-6 lg:col-span-7 lg:p-7">
            <div>
              {/* Category Tabs with live red count badges (Carte pattern!) */}
              <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1">
                {BURGER_CATEGORIES.map((cat) => {
                  const active = activeCat === cat.id;
                  const cnt = cat.id === "bun" ? 0 : countByCat[cat.id];
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        playFoley("tap");
                        warn("");
                        setActiveCat(cat.id);
                      }}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-xs font-extrabold transition ${
                        active
                          ? "bg-[#161210] text-white shadow-md"
                          : "bg-[#FAF6F0] text-black/70 hover:bg-[#EFE8DC]"
                      }`}
                    >
                      <span>{cat.label}</span>
                      {cnt > 0 && (
                        <span
                          className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black text-white"
                          style={{ backgroundColor: "var(--accent)" }}
                        >
                          {cnt}
                        </span>
                      )}
                      {false && cnt === 0 && (
                        <span
                          className={`text-[10px] ${active ? "text-white/55" : "text-black/35"}`}
                        >
                          0/{cat.max}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Circular Ingredient Grid — Draggable AND Tappable! */}
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                {visibleIngredients.map((ing) => {
                  const isBun = ing.category === "bun";
                  const selectedBun = isBun && bunId === ing.id;
                  const qty = countById[ing.id] || 0;
                  return (
                    <motion.div
                      key={ing.id}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.94 }}
                      className="flex flex-col items-center gap-1.5 text-center"
                    >
                      <button
                        type="button"
                        data-ingredient={ing.id}
                        draggable
                        aria-label={ing.name}
                        style={{ touchAction: "none" }}
                        onPointerDown={(e) => {
                          skipClick.current = false;
                          if (e.pointerType === "mouse" || !e.isPrimary) return;
                          e.currentTarget.setPointerCapture(e.pointerId);
                          pointer.current = {
                            id: e.pointerId,
                            x: e.clientX,
                            y: e.clientY,
                          };
                        }}
                        onPointerMove={move}
                        onPointerUp={(e) => finish(e)}
                        onPointerCancel={(e) => finish(e, true)}
                        onLostPointerCapture={(e) => finish(e, true)}
                        onContextMenu={(e) => e.preventDefault()}
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", ing.id);
                          playFoley("tap");
                        }}
                        onClick={(e) => {
                          if (!skipClick.current || !e.detail)
                            tryAddIngredient(ing.id);
                          skipClick.current = false;
                        }}
                        className={`relative flex h-20 w-20 cursor-grab flex-col items-center justify-center rounded-full border-2 p-2 shadow-sm transition active:cursor-grabbing ${
                          selectedBun || qty > 0
                            ? "border-[#D9381E] bg-[#FCE8E3]"
                            : "border-black/10 bg-[#FAF6F0] hover:border-black/30"
                        }`}
                      >
                        <IngredientThumb id={ing.id} />

                        {ing.spicy && (
                          <span className="absolute -bottom-1 inline-flex items-center gap-0.5 rounded-full bg-red-600 px-1.5 py-0.5 text-[9px] font-black text-white shadow">
                            <Flame className="h-2.5 w-2.5" />
                            حار
                          </span>
                        )}

                        {qty > 0 && (
                          <span className="absolute -left-1 -top-1 flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#D9381E] px-1 text-[10px] font-black text-white shadow-md">
                            {qty}×
                          </span>
                        )}
                        {selectedBun && (
                          <span className="absolute -left-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-black text-white shadow">
                            ✓
                          </span>
                        )}
                      </button>

                      <div className="line-clamp-1 text-[11px] font-extrabold text-[#161210]">
                        {ing.name}
                      </div>
                      <div className="flex h-6 items-center gap-1.5">
                        <span
                          dir="ltr"
                          className="text-[10px] font-bold text-black/50 tabular-nums"
                        >
                          {ing.price === 0
                            ? "مجاني"
                            : `+${ing.price.toLocaleString("en-US")}`}
                        </span>
                        {qty > 0 && (
                          <button
                            type="button"
                            aria-label={`حذف ${ing.name}`}
                            onClick={() => {
                              playFoley("remove");
                              warn("");
                              setSealed(false);
                              onRemoveLastOf(ing.id);
                            }}
                            className="flex h-5 w-5 items-center justify-center rounded-full bg-red-100 text-red-600 transition hover:bg-red-600 hover:text-white"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Active layer mini strip so user always sees exact stack order */}
              {layers.length > 0 && (
                <div className="mt-6 rounded-2xl bg-[#FAF6F0] p-3.5">
                  <div className="mb-2 text-[11px] font-bold text-black/50">
                    الطبقات المختارة حالياً (من الأسفل للأعلى):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {layers.map((l) => {
                      const m = INGREDIENT_MAP.get(l.id);
                      if (!m) return null;
                      return (
                        <button
                          key={l.uid}
                          type="button"
                          onClick={() => {
                            playFoley("remove");
                            warn("");
                            setSealed(false);
                            onRemoveLastOf(l.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-2.5 py-1 text-[11px] font-bold transition hover:border-red-400 hover:text-red-600"
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: m.color }}
                          />
                          {m.name} ×
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {!sealed && <MealSides burger ids={sideIds} change={changeSides} />}
            {/* Bottom CTA Bar (Carte split state!) */}
            <div className="mt-6 flex flex-col gap-2.5 border-t border-black/10 pt-5 sm:flex-row">
              {sealed ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      playFoley("tap");
                      warn("");
                      setSealed(false);
                      onReset();
                    }}
                    className="flex-1 rounded-full border border-black/15 bg-white py-3.5 text-sm font-extrabold text-[#161210] transition hover:bg-black/5"
                  >
                    اصنع واحد ثاني
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playFoley("pop");
                      setCartOpen(true);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-sm font-black text-white shadow-lg transition hover:brightness-110"
                    style={{ backgroundColor: "var(--accent)" }}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    شوف السلة الآن
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  data-cart="burger"
                  onClick={handleAddOrder}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-full py-4 text-sm font-black text-white shadow-xl transition hover:brightness-110 active:scale-[0.98]"
                  style={{
                    backgroundColor:
                      proteinCount === 0 ? "#A89F96" : "var(--accent)",
                  }}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {proteinCount === 0 ? (
                    "اختار الحشوة أولاً"
                  ) : (
                    <>
                      <span>أضف للسلة —</span>
                      <PriceTicker value={totalPrice} />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
