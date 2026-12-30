import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  CheckCircle2,
  ChefHat,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useAppStore } from "./store";
import { formatIQD, sumCartTotal } from "./pricing";
import type { FulfillmentType } from "./types";
import { playFoley } from "./foley";

const UPSELLS = [
  {
    id: "upsell-fries",
    title: "بطاطا كرافت مقرمشة",
    summary: "بهارات بابريكا + صوص ثوم",
    unitPrice: 2500,
    accentColor: "#E08E1B",
    badgeText: "بطاطا",
  },
  {
    id: "upsell-drink",
    title: "كولا مثلجة بالنعناع",
    summary: "مشروب بارد",
    unitPrice: 1500,
    accentColor: "#1E293B",
    badgeText: "بارد",
  },
  {
    id: "upsell-cookie",
    title: "كوكيز شوكولاتة دافي",
    summary: "قطع شوكولاتة داكنة ذايبة",
    unitPrice: 3000,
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
  const placeOrder = useAppStore((s) => s.placeOrder);
  const activeOrder = useAppStore((s) => s.activeOrder);
  const advanceOrderStatus = useAppStore((s) => s.advanceOrderStatus);
  const cancelActiveOrder = useAppStore((s) => s.cancelActiveOrder);
  const dismissActiveOrder = useAppStore((s) => s.dismissActiveOrder);

  const [fulfillment, setFulfillment] = useState<FulfillmentType>("delivery");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [placing, setPlacing] = useState(false);

  const total = sumCartTotal(items);

  const handleSubmit = () => {
    if (items.length === 0 || placing) return;
    setPlacing(true);
    playFoley("success");
    setTimeout(() => {
      placeOrder({
        fulfillment,
        customerName: name,
        customerPhone: phone,
        note,
      });
      setPlacing(false);
    }, 550);
  };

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
            aria-label="سلة الطلبات وتتبع الطلب"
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
                  {activeOrder
                    ? `معاينة الطلب #${activeOrder.orderNumber}`
                    : "سلة طلباتك"}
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
              {activeOrder ? (
                <div className="space-y-5">
                  <div className="rounded-3xl border border-black/10 bg-white p-6 text-center shadow-sm">
                    <div className="mb-1 text-xs font-bold text-black/45">
                      محاكاة فقط، ما انرسل طلب فعلي
                    </div>
                    <div
                      className="font-display text-5xl font-black"
                      style={{ color: "var(--accent)" }}
                    >
                      No. {activeOrder.orderNumber}
                    </div>
                    <div className="mt-3 font-ui text-lg font-extrabold">
                      {activeOrder.status === "sent" && "تم استلام طلبك"}
                      {activeOrder.status === "preparing" && "طلبك قيد التجهيز"}
                      {activeOrder.status === "ready" && "طلبك جاهز!"}
                    </div>
                    <div className="mt-1 text-xs text-black/50">
                      أُرسل الساعة {activeOrder.createdAt} ·{" "}
                      {activeOrder.customerName}
                    </div>

                    {/* 3-step live tracker (CRUST-inspired) */}
                    <div className="mt-6 grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "sent", label: "تم الإرسال" },
                          { id: "preparing", label: "يتحضّر" },
                          { id: "ready", label: "جاهز" },
                        ] as const
                      ).map((step, i) => {
                        const orderIdx = ["sent", "preparing", "ready"].indexOf(
                          activeOrder.status,
                        );
                        const done = i <= orderIdx;
                        return (
                          <div key={step.id} className="space-y-1.5">
                            <div
                              className="h-2 rounded-full transition-colors duration-500"
                              style={{
                                backgroundColor: done
                                  ? "var(--accent)"
                                  : "rgba(0,0,0,0.1)",
                              }}
                            />
                            <div
                              className={`text-[11px] font-bold ${done ? "text-[#161210]" : "text-black/35"}`}
                            >
                              {step.label}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-5 flex flex-col gap-2">
                      {activeOrder.status !== "ready" ? (
                        <button
                          type="button"
                          onClick={() => {
                            playFoley("pop");
                            advanceOrderStatus();
                          }}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#161210] px-4 py-3 text-sm font-bold text-white transition hover:opacity-90"
                        >
                          <ChefHat className="h-4 w-4" />
                          المرحلة التالية
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={dismissActiveOrder}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-bold text-white"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          طلب جديد
                        </button>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-black/55">
                          <Bell className="h-3.5 w-3.5" />
                          مجاني للإلغاء قبل التحضير
                        </span>
                        {activeOrder.status === "sent" && (
                          <button
                            type="button"
                            onClick={() => {
                              playFoley("remove");
                              cancelActiveOrder();
                            }}
                            className="rounded-full border border-red-300 px-3 py-1 text-xs font-bold text-red-600 transition hover:bg-red-50"
                          >
                            إلغاء الطلب
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-black/10 bg-white p-4">
                    <div className="mb-3 text-xs font-bold text-black/45">
                      ملخص الطلب
                    </div>
                    <div className="space-y-2.5">
                      {activeOrder.items.map((it) => (
                        <div
                          key={it.id}
                          className="flex items-start justify-between gap-3 text-sm"
                        >
                          <div>
                            <div className="font-bold">
                              {it.qty}× {it.title}
                            </div>
                            <div className="text-xs text-black/55">
                              {it.summary}
                            </div>
                          </div>
                          <div className="shrink-0 font-bold tabular-nums">
                            {formatIQD(it.unitPrice * it.qty)}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-3 font-display font-black">
                      <span>المجموع الكلي</span>
                      <span className="tabular-nums">
                        {formatIQD(activeOrder.total)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : items.length === 0 ? (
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
                          {item.badgeText || "طلب"}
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

                  {/* Fulfillment Tabs (Carte) */}
                  <div className="rounded-2xl border border-black/10 bg-white p-4">
                    <div className="mb-2.5 text-xs font-extrabold text-black/60">
                      شلون تحب تستلم طلبك؟ (معاينة فقط)
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 rounded-full bg-black/5 p-1">
                      {(
                        [
                          { id: "delivery", label: "توصيل" },
                          { id: "pickup", label: "استلام" },
                          { id: "dine-in", label: "داخل المطعم" },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            playFoley("tap");
                            setFulfillment(tab.id);
                          }}
                          className={`rounded-full py-2 text-xs font-bold transition ${
                            fulfillment === tab.id
                              ? "bg-[#161210] text-white shadow"
                              : "text-black/60 hover:text-black"
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 space-y-2.5">
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="الاسم (اختياري)"
                        className="w-full rounded-xl border border-black/10 bg-[#FAF6F0] px-3.5 py-2.5 text-xs outline-none focus:border-black/40"
                      />
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="رقم الموبايل للتواصل (اختياري)"
                        className="w-full rounded-xl border border-black/10 bg-[#FAF6F0] px-3.5 py-2.5 text-xs outline-none focus:border-black/40"
                      />
                      <textarea
                        rows={2}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="ملاحظة للمطبخ (اختياري)"
                        className="w-full resize-none rounded-xl border border-black/10 bg-[#FAF6F0] px-3.5 py-2.5 text-xs outline-none focus:border-black/40"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Sticky CTA */}
            {!activeOrder && items.length > 0 && (
              <div className="border-t border-black/10 bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
                <div className="mb-3 flex items-center justify-between text-sm font-bold">
                  <span className="text-black/55">المجموع الكلي</span>
                  <span className="font-display text-lg font-black tabular-nums">
                    {formatIQD(total)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={placing}
                  className="flex w-full items-center justify-center gap-2 rounded-full py-3.5 font-ui text-sm font-black text-white shadow-lg transition hover:brightness-110 active:scale-[0.98] disabled:opacity-70"
                  style={{ backgroundColor: "var(--accent)" }}
                >
                  {placing ? "لحظة..." : `جرّب الطلب — ${formatIQD(total)}`}
                </button>
              </div>
            )}
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}
