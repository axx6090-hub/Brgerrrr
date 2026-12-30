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
    if (!toast) return;
    const t = setTimeout(() => clearToast(), 3800);
    return () => clearTimeout(t);
  }, [toast, clearToast]);

  const targetRect =
    typeof document !== "undefined"
      ? document.getElementById(bagTargetId)?.getBoundingClientRect()
      : null;
  const toX = targetRect ? targetRect.left + targetRect.width / 2 : 60;
  const toY = targetRect ? targetRect.top + targetRect.height / 2 : 36;

  return (
    <>
      {/* Flying parabolic item ghosts */}
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        {flyQueue.map((fly) => (
          <motion.div
            key={fly.id}
            initial={{
              x: fly.fromX - 24,
              y: fly.fromY - 24,
              scale: 1.1,
              opacity: 1,
            }}
            animate={{
              x: [fly.fromX - 24, (fly.fromX + toX) / 2, toX - 18],
              y: [fly.fromY - 24, Math.min(fly.fromY, toY) - 90, toY - 18],
              scale: [1.1, 0.9, 0.3],
              rotate: [0, -18, 22],
              opacity: [1, 1, 0.25],
            }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={() => consumeFly(fly.id)}
            className="absolute left-0 top-0 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-white text-xs font-extrabold text-white shadow-2xl"
            style={{ backgroundColor: fly.color }}
          >
            {fly.label}
          </motion.div>
        ))}
      </div>

      {/* CRUST-inspired top Undo toast */}
      <div className="pointer-events-none fixed inset-x-0 top-28 lg:top-20 z-50 flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/15 bg-[#161210] px-4 py-2.5 text-sm font-semibold text-white shadow-2xl"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              <span>{toast.text}</span>
              {toast.undoItemId && (
                <button
                  type="button"
                  onClick={() => {
                    playFoley("remove");
                    undoLastAdd(toast.undoItemId!);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-bold text-amber-300 transition hover:bg-white/25"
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
