import "./packing.css";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Undo2, X } from "lucide-react";
import { useAppStore } from "./store";
import { playFoley } from "./foley";

export function FlyToBagOverlay({
  bagTargetId = "header-bag-btn",
}: {
  bagTargetId?: string;
}) {
  const flyQueue = useAppStore((s) => s.flyQueue);
  const consumeFly = useAppStore((s) => s.consumeFly);
  const toast = useAppStore((s) => s.toast);
  const undoLastAdd = useAppStore((s) => s.undoLastAdd);
  const clearToast = useAppStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast || flyQueue.length) return;
    const t = setTimeout(() => clearToast(), 3800);
    return () => clearTimeout(t);
  }, [toast, clearToast, flyQueue.length]);

  const targetRect =
    typeof document !== "undefined"
      ? document.getElementById(bagTargetId)?.getBoundingClientRect()
      : null;
  const toX = targetRect ? targetRect.left + targetRect.width / 2 : 60;
  const toY = targetRect ? targetRect.top + targetRect.height / 2 : 36;

  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
        {flyQueue.slice(0, 1).map((fly) => (
          <motion.div
            key={fly.id}
            initial={{ x: centerX, y: centerY, scale: .72, opacity: 0 }}
            animate={{
              x: [centerX, centerX, toX],
              y: [centerY, centerY, toY],
              scale: [.72, 1, .12],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: 1.25,
              times: [0, .64, 1],
              opacity: { duration: 1.25, times: [0, .13, .87, 1] },
            }}
            onAnimationComplete={() => consumeFly(fly.id)}
            className="absolute left-0 top-0"
          >
            <div className={"packing-view "+(fly.large ? "packing-large" : "packing-"+fly.studio)}>
              <div className="packing-box">
                <div className="packing-floor">{fly.label}</div>
                <div className="packing-wall packing-front" />
                <div className="packing-wall packing-left" />
                <div className="packing-wall packing-right" />
                <div className="packing-wall packing-back">
                  <div className="packing-lid"><strong dir="ltr">99</strong></div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="pointer-events-none fixed inset-x-0 top-[76px] z-50 flex justify-center px-3">
        <AnimatePresence>
          {toast && !flyQueue.length && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="pointer-events-auto flex w-max max-w-full items-center gap-2 rounded-2xl border border-white/15 bg-[#161210] px-4 py-2.5 text-sm font-semibold text-white shadow-2xl"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              <span className="min-w-0 leading-snug">{toast.text}</span>
              {toast.undoItemId && (
                <button
                  type="button"
                  onClick={() => {
                    playFoley("remove");
                    undoLastAdd(toast.undoItemId!);
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-bold text-amber-300 transition hover:bg-white/25"
                >
                  <Undo2 className="h-3 w-3" />
                  تراجع
                </button>
              )}
              <button
                type="button"
                aria-label="إغلاق التنبيه"
                onClick={clearToast}
                className="text-white/60 transition hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
