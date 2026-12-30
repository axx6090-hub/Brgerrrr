import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Flame, Minus, Plus, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { SteamEffect } from '../../shared/SteamEffect';
import { PriceTicker } from '../../shared/PriceTicker';
import { formatIQD } from '../../shared/pricing';
import { useAppStore } from '../../shared/store';
import { playFoley } from '../../shared/foley';

interface FeastDish {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  bgColor: string;
  accentColor: string;
  calories: string;
  imgFilter: string; // Subtle color-grade differentiation on real photography
}

const FEAST_HEROES: FeastDish[] = [
  {
    id: 'feast-mandi-mix',
    name: 'مندي لحم ودجاج مدخّن',
    subtitle: 'صينية نحاسية ملكية · لحم ضاني ذايب ودجاج محمّر فوق رز بالزعفران والدقوس واللبن',
    price: 28000,
    bgColor: '#1E1610',
    accentColor: '#E59A38',
    calories: 'يكفي 3–4 أشخاص',
    imgFilter: 'none',
  },
  {
    id: 'feast-mandi-chicken',
    name: 'صينية مندي دجاج كامل',
    subtitle: 'دجاج متبل بالهيل والزعفران ومشوي على الجمر مع مكسرات وزبيب محمّص',
    price: 18500,
    bgColor: '#2B1B0F',
    accentColor: '#F59E0B',
    calories: 'يكفي 2–3 أشخاص',
    imgFilter: 'saturate(1.12) brightness(1.04)',
  },
  {
    id: 'feast-mansaf',
    name: 'سُفرة منسف بالأصل',
    subtitle: 'قطع لحم طرية على رز أصفر وخبز شراك مع لبن الجميد الدافي واللوز المحمّص',
    price: 32000,
    bgColor: '#221C14',
    accentColor: '#D9A441',
    calories: 'يكفي 4 أشخاص',
    imgFilter: 'hue-rotate(10deg) saturate(0.92) brightness(1.05)',
  },
];

const TRAY_EXTRAS = [
  { id: 'ex-daqoos', name: 'دقوس طماطم حار', price: 1500, color: '#DC2626' },
  { id: 'ex-laban', name: 'لبن بالخيار والنعناع', price: 2000, color: '#0EA5E9' },
  { id: 'ex-nuts', name: 'إكسترا لوز وزبيب محمّص', price: 2500, color: '#B45309' },
  { id: 'ex-shrak', name: 'خبز شراك عراقي طازج', price: 1500, color: '#CA8A04' },
  { id: 'ex-kunafa', name: 'كنافة نابلسية ساخنة', price: 6500, color: '#D97706' },
  { id: 'ex-ayran', name: 'شنينة باردة بالنعناع', price: 1500, color: '#16A34A' },
];

export function FeastStudio() {
  const addToCart = useAppStore((s) => s.addToCart);
  const [activeIdx, setActiveIdx] = useState(0);
  const [extraQty, setExtraQty] = useState<Record<string, number>>({ 'ex-daqoos': 1, 'ex-laban': 1 });

  const dish = FEAST_HEROES[activeIdx];

  const totalPrice = useMemo(() => {
    const extrasSum = TRAY_EXTRAS.reduce((sum, e) => sum + (extraQty[e.id] || 0) * e.price, 0);
    return dish.price + extrasSum;
  }, [dish, extraQty]);

  const changeExtra = (id: string, delta: number) => {
    setExtraQty((prev) => {
      const next = Math.max(0, Math.min(6, (prev[id] || 0) + delta));
      playFoley(delta > 0 ? 'pop' : 'remove');
      return { ...prev, [id]: next };
    });
  };

  const handleOrderFeast = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    playFoley('slam');
    const chosen = TRAY_EXTRAS.filter((ex) => (extraQty[ex.id] || 0) > 0)
      .map((ex) => `${ex.name} ×${extraQty[ex.id]}`)
      .join(' · ');

    addToCart(
      {
        id: `${dish.id}-${Date.now()}`,
        studio: 'feast',
        title: dish.name,
        summary: chosen ? `${dish.calories} · ${chosen}` : dish.subtitle,
        unitPrice: totalPrice,
        accentColor: dish.accentColor,
        badgeText: 'سفرة',
      },
      1,
      { x: rect.left + rect.width / 2, y: rect.top }
    );
  };

  return (
    <section className="min-h-[85dvh] pb-16 pt-20">
      {/* === SUFRA COLOR-MORPH HERO WITH REAL STEAMING MANDI TRAY === */}
      <motion.div
        animate={{ backgroundColor: dish.bgColor }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden px-4 py-12 text-[#FAF6F0] md:px-8 md:py-16"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12">
          <div className="text-center lg:col-span-6 lg:text-right">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs font-extrabold text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              سُفرة بغداد · مندي ومنسف ودجاج مدخّن
            </span>

            <motion.h1
              key={dish.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mt-4 font-display text-[clamp(2.1rem,5vw,3.6rem)] font-black leading-[1.28]"
            >
              {dish.name}
            </motion.h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75 md:text-base">
              {dish.subtitle}
            </p>

            {/* Dish Selector Pills (Sufra-inspired instant theme morph!) */}
            <div className="mt-6 flex flex-wrap justify-center gap-2.5 lg:justify-start">
              {FEAST_HEROES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playFoley('pop');
                    setActiveIdx(idx);
                  }}
                  className={`rounded-full px-4 py-2.5 text-xs font-extrabold transition ${
                    idx === activeIdx
                      ? 'bg-amber-400 text-[#161210] shadow-lg'
                      : 'border border-white/20 bg-white/5 text-white/80 hover:bg-white/15'
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <div className="font-display text-3xl font-black text-amber-300 tabular-nums">
                <PriceTicker value={totalPrice} />
              </div>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white/80">
                {dish.calories}
              </span>
            </div>
          </div>

          {/* Rotating Real Steaming Platter */}
          <div className="relative mx-auto w-full max-w-[440px] lg:col-span-6">
            <motion.div
              key={dish.id}
              initial={{ scale: 0.9, rotate: -6, opacity: 0.7 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 180, damping: 20 }}
              className="relative overflow-hidden rounded-full border-4 border-amber-400/35 bg-[#EFE9DE] shadow-[0_32px_90px_-20px_rgba(229,154,56,0.45)]"
            >
              <img
                src="./assets/mandi-tray.jpg"
                alt={dish.name}
                className="block aspect-square w-full object-cover"
                style={{ filter: dish.imgFilter }}
              />
              <SteamEffect intensity="heavy" />
            </motion.div>

            {/* Live orbiting side bowls around the brass platter as user adds extras! */}
            <AnimatePresence>
              {TRAY_EXTRAS.filter((e) => (extraQty[e.id] || 0) > 0).map((ex, idx) => (
                <motion.div
                  key={ex.id}
                  initial={{ scale: 0, opacity: 0, y: 12 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                  className="pointer-events-none hidden sm:flex absolute items-center gap-1.5 rounded-full border border-white/20 bg-[#161210]/90 px-3 py-1.5 text-[11px] font-extrabold text-white shadow-xl backdrop-blur"
                  style={{
                    top: `${12 + (idx % 3) * 32}%`,
                    [idx < 3 ? 'right' : 'left']: '-18px',
                  }}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: ex.color }} />
                  <span>{ex.name}</span>
                  <span dir="ltr" className="text-amber-300">{extraQty[ex.id]}×</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* === INTERACTIVE TABLE BUILDER ("شو نحط عالسفرة؟" — Sufra!) === */}
      <div className="mx-auto mt-12 max-w-5xl px-4 md:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-black/10 bg-white p-6 shadow-xl md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
            <div className="flex items-center gap-2.5">
              <UtensilsCrossed className="h-5 w-5" style={{ color: '#B86E1D' }} />
              <h2 className="font-display text-2xl font-black">شو نحط عالسفرة؟</h2>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
              صينيتك تتحدث فوراً مع السعر
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TRAY_EXTRAS.map((ex) => {
              const q = extraQty[ex.id] || 0;
              return (
                <div
                  key={ex.id}
                  className={`flex items-center justify-between rounded-2xl border p-4 transition ${
                    q > 0 ? 'border-amber-500 bg-amber-50/70' : 'border-black/10 bg-[#FAF6F0]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: ex.color }} />
                      <span className="truncate font-ui text-sm font-extrabold">{ex.name}</span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-black/50 tabular-nums">
                      {formatIQD(ex.price)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full bg-white p-1 shadow-sm">
                    <button
                      type="button"
                      aria-label={`إنقاص ${ex.name}`}
                      onClick={() => changeExtra(ex.id, -1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-black/5 hover:bg-black/15"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[20px] text-center text-xs font-black tabular-nums">{q}</span>
                    <button
                      type="button"
                      aria-label={`زيادة ${ex.name}`}
                      onClick={() => changeExtra(ex.id, 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-white hover:bg-amber-600"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleOrderFeast}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#161210] py-4 text-sm font-black text-white shadow-xl transition hover:bg-black active:scale-[0.98]"
          >
            <ShoppingBag className="h-4 w-4 text-amber-400" />
            <span>أضف السفرة للسلة —</span>
            <PriceTicker value={totalPrice} />
          </button>
        </div>
      </div>
    </section>
  );
}
