import { rate } from "../catalog";
import { Package } from "lucide-react";
import { Checkout } from "./Checkout";
import { AnimatePresence, motion } from "motion/react";
import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useAppStore } from "./store";
import { formatIQD } from "./pricing";
import { playFoley } from "./foley";

const UPSELLS = [
  {
    id: "upsell-fries",
    title: "بطاطا كرافت مقرمشة",
    summary: "بهارات بابريكا + صوص ثوم",
    unitPrice: rate("upsell-fries"),
    accentColor: "#E08E1B",
    badgeText: "بطاطا",
  },
  {
    id: "upsell-drink",
    title: "كولا مثلجة بالنعناع",
    summary: "مشروب بارد",
    unitPrice: rate("upsell-drink"),
    accentColor: "#1E293B",
    badgeText: "بارد",
  },
  {
    id: "upsell-cookie",
    title: "كوكيز شوكولاتة دافي",
    summary: "قطع شوكولاتة داكنة ذايبة",
    unitPrice: rate("upsell-cookie"),
    accentColor: "#7C3F23",
    badgeText: "حلى",
  },
];

export function CartCheckoutModal() {
  const open = useAppStore((s) => s.cartOpen);
  const setOpen = useAppStore((s) => s.setCartOpen);
  const items = useAppStore((s) => s.items);
  const updateQty = useAppStore((s) => s.updateQty);
  const removeItem = useAppStore((s) => s.removeItem);
  const addToCart = useAppStore((s) => s.addToCart);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          />

          <motion.section
            role="dialog"
            aria-label="سلة الطلبات"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            className="fixed inset-y-0 left-0 z-50 flex w-[min(96vw,440px)] flex-col bg-[#FAF6F0] text-[#161210] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-black/10 bg-white px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag
                  className="h-5 w-5"
                  style={{ color: "var(--accent)" }}
                />
                <h2 className="font-display text-lg font-black">
                  سلة طلباتك
                </h2>
              </div>
              <button
                type="button"
                aria-label="إغلاق السلة"
                onClick={() => {
                  playFoley("tap");
                  setOpen(false);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-black/5 transition hover:bg-black/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto px-5 py-5"
            >
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-black/5 text-black/40">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <div className="font-display text-lg font-black">
                    سلتك فارغة هسه
                  </div>
                  <p className="mt-1 max-w-[240px] text-xs text-black/55">
                    اختار من الأقسام وأضف اللي تحبّه للسلة.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <h3 className="flex items-center gap-2 text-lg font-black"><span className="rounded-full bg-rose-50 px-3 text-[#8b2031]">1</span>طلبك</h3>
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        data-line={item.studio}
                        className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-3.5 shadow-sm"
                      >
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[11px] font-black text-white"
                          style={{ backgroundColor: item.accentColor }}
                        >
                          <Package size={22} aria-label="بوكس الطلب" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="truncate font-ui text-sm font-extrabold">
                              {item.title}
                            </div>
                            <button
                              type="button"
                              aria-label="حذف"
                              onClick={() => {
                                playFoley("remove");
                                removeItem(item.id);
                              }}
                              className="text-black/35 transition hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-black/55">
                            {item.summary}
                          </p>
                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-[#FAF6F0] p-1">
                              <button
                                type="button"
                                aria-label="إنقاص"
                                onClick={() => {
                                  playFoley("tap");
                                  updateQty(item.id, -1);
                                }}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-[18px] text-center text-xs font-extrabold tabular-nums">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                aria-label="زيادة"
                                onClick={() => {
                                  playFoley("pop");
                                  updateQty(item.id, 1);
                                }}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <span
                              dir="ltr"
                              className="text-sm font-black tabular-nums"
                            >
                              {formatIQD(item.unitPrice * item.qty)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Upsells (Carte & CRUST pattern) */}
                  {items.some((item) => item.studio !== "apparel") && (
                    <div>
                      <div className="mb-2 text-xs font-extrabold text-black/60">
                        تضيف شي ويّاه؟
                      </div>
                      <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
                        {UPSELLS.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={(e) => {
                              const rect =
                                e.currentTarget.getBoundingClientRect();
                              playFoley("pop");
                              addToCart(
                                {
                                  id: u.id,
                                  studio: "burger",
                                  title: u.title,
                                  summary: u.summary,
                                  unitPrice: u.unitPrice,
                                  accentColor: u.accentColor,
                                  badgeText: u.badgeText,
                                },
                                1,
                                {
                                  x: rect.left + rect.width / 2,
                                  y: rect.top + rect.height / 2,
                                },
                              );
                            }}
                            className="flex min-w-[148px] shrink-0 flex-col justify-between rounded-2xl border border-black/10 bg-white p-3 text-right transition hover:border-black/30"
                          >
                            <div>
                              <img
                                className="h-14 mb-2 w-full object-contain"
                                alt=""
                                src={"./assets/studio/" + u.id + ".png"}
                              />
                              <div className="font-ui text-xs font-extrabold">
                                {u.title}
                              </div>
                              <div className="text-[10px] text-black/50">
                                {u.summary}
                              </div>
                            </div>
                            <div className="mt-2.5 flex items-center justify-between">
                              <span className="text-xs font-black tabular-nums">
                                {formatIQD(u.unitPrice)}
                              </span>
                              <span
                                className="flex h-6 w-6 items-center justify-center rounded-full text-white"
                                style={{ backgroundColor: "var(--accent)" }}
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <Checkout items={items} />
                </div>
              )}
            </div>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}
