import { useMotionPreference } from "./shared/useMotionPreference";
import { AnimatePresence, motion } from "motion/react";
import { Menu, ShoppingBag, Volume2, VolumeX } from "lucide-react";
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
  const activeStudio = useAppStore((s) => s.activeStudio);
  const setStudio = useAppStore((s) => s.setStudio);
  const setDrawerOpen = useAppStore((s) => s.setDrawerOpen);
  const setCartOpen = useAppStore((s) => s.setCartOpen);
  const items = useAppStore((s) => s.items);
  const bagPulse = useAppStore((s) => s.bagPulse);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const toggleSound = useAppStore((s) => s.toggleSound);
  const activeOrder = useAppStore((s) => s.activeOrder);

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
                بغداد كرافت
              </div>
              <div
                className="mt-0.5 text-[10px] font-bold"
                style={{ color: "var(--accent)" }}
              >
                {STUDIO_THEMES[activeStudio].shortAr} · أسعار تجريبية
              </div>
            </button>
          </div>

          {/* Center desktop studio switcher pills */}
          <nav
            hidden={NAV_TABS.length === 1}
            className="hidden items-center gap-1 rounded-full border border-black/10 bg-[#FAF6F0]/80 p-1 lg:flex"
          >
            {NAV_TABS.map((id) => {
              const active = activeStudio === id;
              return (
                <button
                  key={id}
                  data-studio={id}
                  aria-pressed={active}
                  type="button"
                  onClick={() => {
                    playFoley("pop");
                    setStudio(id);
                  }}
                  className={`rounded-full px-2 xl:px-4 py-1.5 text-xs font-extrabold transition ${
                    active
                      ? "bg-[#161210] text-white shadow"
                      : "text-black/65 hover:text-black"
                  }`}
                >
                  {STUDIO_THEMES[id].shortAr}
                </button>
              );
            })}
          </nav>

          {/* Left corner (RTL end): Sound Toggle + Cart Bag Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={soundEnabled ? "كتم الصوت" : "تشغيل الصوت"}
              onClick={() => {
                toggleSound();
                setTimeout(() => playFoley("tap"), 20);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-black/70 transition hover:text-black"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            <motion.button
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
                {activeOrder ? `طلب #${activeOrder.orderNumber}` : "السلة"}
              </span>
              <span
                className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black text-white"
                style={{
                  backgroundColor:
                    count > 0 || activeOrder
                      ? "var(--accent)"
                      : "rgba(255,255,255,0.22)",
                }}
              >
                {activeOrder ? "!" : count}
              </span>
            </motion.button>
          </div>
        </div>
        <nav
          hidden={NAV_TABS.length === 1}
          aria-label="الأقسام"
          className="small-nav lg:hidden"
        >
          {NAV_TABS.map((id) => (
            <button
              key={id}
              data-mobile={id}
              aria-pressed={activeStudio === id}
              onClick={() => {
                playFoley("pop");
                setStudio(id);
              }}
            >
              {id === "feast" ? "المندي" : STUDIO_THEMES[id].shortAr}
            </button>
          ))}
        </nav>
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

      <SiteFooter />
      <DrawerMenu />
      <CartCheckoutModal />
      <FlyToBagOverlay />
    </div>
  );
}
