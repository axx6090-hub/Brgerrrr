import { useMetrics } from "./shared/useMetrics";
import { CookieNotice } from "./shared/CookieNotice";
import { useMotionPreference } from "./shared/useMotionPreference";
import { AnimatePresence, motion } from "motion/react";
import { Menu, ShoppingBag } from "lucide-react";
import { useAppStore } from "./shared/store";
import { sumCartCount } from "./shared/pricing";
import { STUDIO_THEMES } from "./shared/types";
import { DrawerMenu } from "./shared/DrawerMenu";
import { CartCheckoutModal } from "./shared/CartCheckoutModal";
import { FlyToBagOverlay } from "./shared/FlyToBag";
import { SiteFooter } from "./shared/SiteFooter";
import { playFoley } from "./shared/foley";

import { sections as NAV_TABS } from "./shared/sections";
const loaded = import.meta.glob<React.ComponentType>(
  "./modules/*/*Studio.tsx",
  { eager: true, import: "default" },
);
const studios = Object.fromEntries(
  Object.entries(loaded).map(([path, component]) => [
    path.split("/")[2],
    component,
  ]),
);
export function App() {
  useMetrics();
  const activeStudio = useAppStore((s) => s.activeStudio);
  const setStudio = useAppStore((s) => s.setStudio);
  const setDrawerOpen = useAppStore((s) => s.setDrawerOpen);
  const setCartOpen = useAppStore((s) => s.setCartOpen);
  const items = useAppStore((s) => s.items);
  const bagPulse = useAppStore((s) => s.bagPulse);

  const reduced = useMotionPreference();
  const Active = studios[activeStudio];
  const count = sumCartCount(items);

  return (
    <div className="min-h-[100dvh] transition-colors">
      {/* Zero-JS CSS scroll-driven progress bar */}
      <div className="scroll-progress-bar" />

      {/* Glass Sticky Header with 3-line Hamburger Menu (☰) in Corner */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-black/[0.08] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 md:px-8">
          {/* Right corner (RTL start): 3-Lines Hamburger Menu + Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="فتح قائمة الأقسام"
              onClick={() => {
                playFoley("tap");
                setDrawerOpen(true);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white text-[#161210] shadow-sm transition hover:border-black/30 hover:scale-105"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                playFoley("pop");
                setStudio(NAV_TABS[0]);
              }}
              className="text-right"
            >
              <div className="font-display text-lg font-black leading-none tracking-tight text-[#161210]">
                أيمن كرافت
              </div>
              <div
                className="mt-0.5 text-[10px] font-bold"
                style={{ color: "var(--accent)" }}
              >
                {STUDIO_THEMES[activeStudio].shortAr}
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {activeStudio === "dental" ? <button onClick={()=>document.getElementById("book")?.scrollIntoView()} className="rounded-full bg-[#a31124] px-4 py-3 font-bold text-white text-sm">احجز موعد</button> : <motion.button
              id="header-bag-btn"
              key={bagPulse}
              initial={bagPulse > 0 ? { scale: 1.18 } : false}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 450, damping: 18 }}
              type="button"
              aria-label="افتح السلة"
              onClick={() => {
                playFoley("tap");
                setCartOpen(true);
              }}
              className="relative flex h-11 items-center gap-2 rounded-full bg-[#161210] px-4 text-xs font-black text-white shadow-lg transition hover:brightness-110"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">
                السلة
              </span>
              <span
                className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black text-white"
                style={{
                  backgroundColor:
                    count > 0
                      ? "var(--accent)"
                      : "rgba(255,255,255,0.22)",
                }}
              >
                {count}
              </span>
            </motion.button>}
          </div>
        </div>
      </header>

      {/* Active Studio View */}
      <main>
        {!reduced && (
          <div key={activeStudio} aria-hidden="true"
            className={"section-wash wash-" + activeStudio}
            style={{ backgroundColor: STUDIO_THEMES[activeStudio].accent }} />
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStudio}
            initial={reduced ? false : { opacity: .4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: .15, transition: { duration: reduced ? 0 : .1 } }}
            transition={{ duration: reduced ? 0 : .22, ease: [0.16, 1, 0.3, 1] }}
          >
            <Active />
          </motion.div>
        </AnimatePresence>
      </main>

      <SiteFooter key={activeStudio} />
      <DrawerMenu />
      <CookieNotice />
      <CartCheckoutModal />
      <FlyToBagOverlay />
    </div>
  );
}
