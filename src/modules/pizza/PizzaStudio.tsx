import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Dices, Flame, Pause, Play, Scissors, ShoppingBag } from 'lucide-react';
import {
  PIZZA_CHEESES,
  PIZZA_CRUSTS,
  PIZZA_SAUCES,
  PIZZA_TOPPINGS,
  calcPizzaPrice,
} from './data';
import { PriceTicker } from '../../shared/PriceTicker';
import { SteamEffect } from '../../shared/SteamEffect';
import { useAppStore } from '../../shared/store';
import { playFoley } from '../../shared/foley';

// Distinct positions inside the real pizza cheese zone (percentages relative to the 720x720 peel image)
const TOPPING_SPOTS: Record<string, { x: number; y: number; r: number }[]> = {
  'pt-pepperoni': [
    { x: 38, y: 34, r: 0 }, { x: 62, y: 36, r: 12 }, { x: 48, y: 50, r: -8 },
    { x: 34, y: 58, r: 18 }, { x: 64, y: 58, r: -14 }, { x: 50, y: 66, r: 6 },
  ],
  'pt-chicken': [
    { x: 44, y: 30, r: 22 }, { x: 66, y: 46, r: -35 }, { x: 36, y: 46, r: 40 },
    { x: 58, y: 64, r: 14 }, { x: 40, y: 66, r: -24 },
  ],
  'pt-mushroom': [
    { x: 56, y: 30, r: 15 }, { x: 32, y: 42, r: -30 }, { x: 62, y: 50, r: 45 },
    { x: 44, y: 58, r: -12 }, { x: 52, y: 42, r: 65 },
  ],
  'pt-olive': [
    { x: 42, y: 38, r: 0 }, { x: 58, y: 42, r: 0 }, { x: 38, y: 54, r: 0 },
    { x: 60, y: 60, r: 0 }, { x: 50, y: 32, r: 0 },
  ],
  'pt-pepper': [
    { x: 34, y: 38, r: 25 }, { x: 64, y: 38, r: -20 }, { x: 48, y: 58, r: 12 },
    { x: 56, y: 48, r: -40 }, { x: 40, y: 62, r: 30 },
  ],
  'pt-jalapeno': [
    { x: 48, y: 36, r: 15 }, { x: 36, y: 50, r: -25 }, { x: 62, y: 48, r: 30 },
    { x: 44, y: 62, r: -10 }, { x: 56, y: 60, r: 40 },
  ],
  'pt-basil': [
    { x: 50, y: 44, r: -15 }, { x: 36, y: 36, r: 28 }, { x: 64, y: 56, r: -32 },
    { x: 42, y: 64, r: 18 },
  ],
  'pt-tomato': [
    { x: 58, y: 34, r: 0 }, { x: 34, y: 52, r: 14 }, { x: 62, y: 44, r: -18 },
    { x: 48, y: 66, r: 8 },
  ],
};

function renderRealToppingChip(id: string) {
  switch (id) {
    case 'pt-jalapeno':
      return <img src="./assets/layers/jalapeno.png" alt="" draggable={false} className="h-7 w-9 object-contain drop-shadow" />;
    case 'pt-tomato':
      return <img src="./assets/layers/tomato.png" alt="" draggable={false} className="h-7 w-9 object-contain drop-shadow" />;
    case 'pt-chicken':
      return <img src="./assets/layers/patty-crispy.png" alt="" draggable={false} className="h-6 w-8 rounded-full object-cover shadow" />;
    case 'pt-pepperoni':
      return (
        <span className="block h-6 w-6 rounded-full border-2 border-[#7F1D1D] bg-[radial-gradient(circle_at_35%_30%,#F87171,#B91C1C_55%,#7F1D1D)] shadow-md" />
      );
    case 'pt-olive':
      return (
        <span className="block h-4.5 w-4.5 rounded-full border-[4px] border-[#18181B] bg-transparent shadow-md" />
      );
    case 'pt-basil':
      return (
        <span className="block h-4 w-7 rounded-full bg-[linear-gradient(135deg,#4ADE80,#166534)] shadow" />
      );
    case 'pt-mushroom':
      return (
        <span className="block h-4.5 w-6 rounded-t-full border border-stone-500/40 bg-[linear-gradient(180deg,#E7E5E4,#A8A29E)] shadow" />
      );
    case 'pt-pepper':
      return (
        <span className="block h-2.5 w-6 rounded-full bg-[linear-gradient(90deg,#4ADE80,#15803D)] shadow" />
      );
    default:
      return <span className="block h-4 w-4 rounded-full bg-amber-500 shadow" />;
  }
}

export function PizzaStudio() {
  const addToCart = useAppStore((s) => s.addToCart);
  const [crustId, setCrustId] = useState('crust-classic');
  const [sauceId, setSauceId] = useState('ps-tomato');
  const [cheeseId, setCheeseId] = useState('pc-mozz');
  const [toppings, setToppings] = useState<string[]>(['pt-pepperoni', 'pt-basil', 'pt-olive']);
  const [sliced, setSliced] = useState(true);
  const [spinning, setSpinning] = useState(true);
  const [ovenPulse, setOvenPulse] = useState(0);

  const crust = PIZZA_CRUSTS.find((c) => c.id === crustId) || PIZZA_CRUSTS[0];
  const sauce = PIZZA_SAUCES.find((s) => s.id === sauceId) || PIZZA_SAUCES[0];
  const cheese = PIZZA_CHEESES.find((c) => c.id === cheeseId) || PIZZA_CHEESES[0];

  const totalPrice = useMemo(
    () => calcPizzaPrice(crustId, sauceId, cheeseId, toppings),
    [crustId, sauceId, cheeseId, toppings]
  );

  // Real visual transformations reacting to EVERY crust, sauce, and cheese choice!
  const pizzaPhotoFilter = useMemo(() => {
    const parts: string[] = [];
    if (crustId === 'crust-stuffed') parts.push('saturate(1.16) contrast(1.06)');
    if (crustId === 'crust-thin') parts.push('brightness(1.06) contrast(1.03)');
    if (cheeseId === 'pc-four') parts.push('sepia(0.24) saturate(1.38)');
    if (cheeseId === 'pc-none') parts.push('saturate(0.85) hue-rotate(-6deg)');
    return parts.length ? parts.join(' ') : 'none';
  }, [crustId, cheeseId]);

  const sauceTintOpacity = sauceId === 'ps-tomato' ? 0 : sauceId === 'ps-alfredo' ? 0.52 : 0.44;
  const crustScale = crustId === 'crust-thin' ? 0.94 : crustId === 'crust-stuffed' ? 1.04 : 1;

  const triggerOvenFlash = () => setOvenPulse((n) => n + 1);

  const toggleTopping = (id: string) => {
    setToppings((prev) => {
      if (prev.includes(id)) {
        playFoley('remove');
        return prev.filter((x) => x !== id);
      }
      playFoley('drop');
      return [...prev, id];
    });
  };

  const handleSurprise = () => {
    playFoley('success');
    triggerOvenFlash();
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    setCrustId(pick(PIZZA_CRUSTS).id);
    setSauceId(pick(PIZZA_SAUCES).id);
    setCheeseId(pick([PIZZA_CHEESES[0], PIZZA_CHEESES[1]]).id);
    const shuffled = [...PIZZA_TOPPINGS].sort(() => Math.random() - 0.5).slice(0, 4);
    setToppings(shuffled.map((t) => t.id));
  };

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    playFoley('slam');
    const topNames = toppings
      .map((id) => PIZZA_TOPPINGS.find((t) => t.id === id)?.name)
      .filter(Boolean)
      .join(' · ');
    addToCart(
      {
        id: `pizza-${Date.now()}`,
        studio: 'pizza',
        title: `بيتزا ${crust.name}`,
        summary: `${sauce.name} · ${cheese.name}${topNames ? ` · ${topNames}` : ''}`,
        unitPrice: totalPrice,
        accentColor: '#C9321C',
        badgeText: 'بيتزا',
      },
      1,
      { x: rect.left + rect.width / 2, y: rect.top }
    );
  };

  // Extra toppings beyond default photo (visually drop on TOP of the spinning pizza!)
  const dynamicExtraToppings = toppings.filter(
    (id) => !['pt-pepperoni', 'pt-basil', 'pt-olive'].includes(id)
  );

  return (
    <section className="min-h-[82dvh] px-4 pb-12 pt-24 md:px-8 md:pt-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold" style={{ color: 'var(--accent)' }}>
              <Flame className="h-3.5 w-3.5" />
              فرن الحجر الإيطالي · يتغير مباشرة مع كل اختيار
            </div>
            <h1 className="mt-1 font-display text-3xl font-black md:text-5xl">صمّم بيتزتك الحية</h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                playFoley('tap');
                setSpinning((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-extrabold"
            >
              {spinning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {spinning ? 'إيقاف الدوران' : 'تدوير البيتزا'}
            </button>
            <button
              type="button"
              onClick={() => {
                playFoley('tap');
                setSliced((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-extrabold transition ${
                sliced ? 'border-[#161210] bg-[#161210] text-white' : 'border-black/15 bg-white'
              }`}
            >
              <Scissors className="h-3.5 w-3.5" />
              تقطيع 8 قطع
            </button>
            <button
              type="button"
              onClick={handleSurprise}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-extrabold"
            >
              <Dices className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              فاجئني
            </button>
          </div>
        </div>

        <div className="grid min-w-0 overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-[0_30px_80px_-40px_rgba(22,18,16,0.28)] lg:grid-cols-12">
          {/* LIVE REACTIVE REAL WOOD-FIRED PIZZA STAGE */}
          <div className="studio-grain min-w-0 flex flex-col items-center justify-center border-b border-black/10 bg-white px-5 pb-8 pt-6 lg:col-span-6 lg:border-b-0 lg:border-l">
            <div className="mb-4 flex w-full items-center justify-between text-xs font-bold">
              <span
                className="rounded-full px-3.5 py-1.5 text-white shadow"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <PriceTicker value={totalPrice} />
              </span>
              <span className="rounded-full bg-black/5 px-3 py-1 text-[11px] font-bold text-black/55">
                {crust.name} · {sauce.name.split(' ')[0]}
              </span>
            </div>

            <div className="relative flex h-[300px] w-[300px] items-center justify-center sm:h-[360px] sm:w-[360px]">
              {/* Spinning container holds real pizza + sauce glaze + live dropping toppings + slice guide! */}
              <motion.div
                key={ovenPulse}
                initial={ovenPulse > 0 ? { scale: 0.94 } : false}
                animate={{ scale: crustScale }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className={`relative h-full w-full ${spinning ? 'animate-spin-slow' : ''}`}
              >
                <img
                  src="./assets/pizza-hero.jpg"
                  alt={`بيتزا ${crust.name}`}
                  draggable={false}
                  style={{ filter: pizzaPhotoFilter }}
                  className="block h-full w-full select-none object-contain transition-[filter] duration-500"
                />

                {/* Stuffed-cheese golden crust rim ring */}
                <AnimatePresence>
                  {crustId === 'crust-stuffed' && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="pointer-events-none absolute inset-[14.5%] rounded-full border-[6px] border-amber-400/75 shadow-[0_0_24px_rgba(245,158,11,0.55)]"
                    />
                  )}
                </AnimatePresence>

                {/* Live Sauce Glaze overlay (tints ONLY inside the cheese circle, keeps blistered crust intact!) */}
                <div
                  className="pointer-events-none absolute inset-[19%] rounded-full transition-all duration-500"
                  style={{
                    backgroundColor: sauce.color,
                    opacity: sauceTintOpacity,
                    mixBlendMode: sauceId === 'ps-alfredo' ? 'screen' : 'multiply',
                  }}
                />

                {/* Live Cheese Melt Glow overlay */}
                {cheeseId === 'pc-four' && (
                  <div
                    className="pointer-events-none absolute inset-[21%] rounded-full"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(251,191,36,0.28) 0%, rgba(245,158,11,0.16) 75%, transparent 100%)',
                    }}
                  />
                )}

                {/* LIVE DROPPING TOPPINGS — every added topping visibly lands & spins ON the real pizza! */}
                <AnimatePresence>
                  {dynamicExtraToppings.map((tId) =>
                    (TOPPING_SPOTS[tId] || []).map((spot, i) => (
                      <motion.div
                        key={`${tId}-${i}`}
                        initial={{ scale: 0, opacity: 0, y: -28, rotate: -40 }}
                        animate={{ scale: 1, opacity: 1, y: 0, rotate: spot.r }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{
                          type: 'spring',
                          stiffness: 340,
                          damping: 18,
                          delay: i * 0.04,
                        }}
                        style={{
                          position: 'absolute',
                          left: `${spot.x}%`,
                          top: `${spot.y}%`,
                          transform: 'translate(-50%, -50%)',
                        }}
                        className="pointer-events-none z-10"
                      >
                        {renderRealToppingChip(tId)}
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>

                {/* Live 8-slice cut guide */}
                {sliced && (
                  <svg
                    viewBox="-120 -120 240 240"
                    className="pointer-events-none absolute inset-[16%] z-20 h-[68%] w-[68%]"
                    aria-hidden="true"
                  >
                    <g stroke="rgba(255,255,255,0.72)" strokeWidth="1.5" strokeDasharray="5 4">
                      <line x1="-108" y1="0" x2="108" y2="0" />
                      <line x1="0" y1="-108" x2="0" y2="108" />
                      <line x1="-76" y1="-76" x2="76" y2="76" />
                      <line x1="76" y1="-76" x2="-76" y2="76" />
                    </g>
                  </svg>
                )}
              </motion.div>

              <SteamEffect intensity="heavy" />
            </div>

            {/* Active selection tags pill strip */}
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {[
                crust.name,
                sauce.name,
                cheese.name,
                ...toppings.map((id) => PIZZA_TOPPINGS.find((t) => t.id === id)?.name).filter(Boolean),
              ].map((label, idx) => (
                <span
                  key={idx}
                  className="rounded-full bg-[#FCF6EC] px-2.5 py-1 text-[10px] font-bold text-[#161210]"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-between space-y-5 p-5 sm:p-6 lg:col-span-6 lg:p-8">
            <div className="space-y-5">
              <div>
                <h3 className="mb-2 text-xs font-extrabold text-black/55">أولاً · نوع العجينة</h3>
                <div className="grid grid-cols-3 gap-2">
                  {PIZZA_CRUSTS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        playFoley('pop');
                        triggerOvenFlash();
                        setCrustId(c.id);
                      }}
                      className={`rounded-2xl border p-3 text-right transition ${
                        crustId === c.id
                          ? 'border-[#C9321C] bg-[#FBE5E0] shadow-sm'
                          : 'border-black/10 bg-[#FCF8F0] hover:border-black/30'
                      }`}
                    >
                      <div className="text-xs font-extrabold">{c.name}</div>
                      <div className="mt-0.5 text-[10px] font-bold text-black/50 tabular-nums">
                        {c.price.toLocaleString('en-US')} د.ع
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-extrabold text-black/55">ثانياً · الصلصة (تتلون البيتزا فوراً)</h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {PIZZA_SAUCES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        playFoley('pop');
                        setSauceId(s.id);
                      }}
                      className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition ${
                        sauceId === s.id
                          ? 'border-[#161210] bg-[#161210] text-white'
                          : 'border-black/10 bg-white hover:border-black/30'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: s.color }}
                      />
                      <span className="truncate">{s.name.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-extrabold text-black/55">ثالثاً · الجبن</h3>
                <div className="grid grid-cols-3 gap-2">
                  {PIZZA_CHEESES.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        playFoley('tap');
                        setCheeseId(ch.id);
                      }}
                      className={`rounded-full border px-3 py-2 text-xs font-bold transition ${
                        cheeseId === ch.id
                          ? 'border-[#C9321C] bg-[#C9321C] text-white'
                          : 'border-black/10 bg-white hover:border-black/30'
                      }`}
                    >
                      {ch.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-extrabold text-black/55">رابعاً · الإضافات (تنزل فوراً على البيتزا)</h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {PIZZA_TOPPINGS.map((t) => {
                    const active = toppings.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTopping(t.id)}
                        className={`flex flex-col items-center gap-1 rounded-2xl border p-2.5 text-center transition ${
                          active
                            ? 'border-[#C9321C] bg-[#FBE5E0] shadow-sm'
                            : 'border-black/10 bg-[#FCF8F0] hover:border-black/30'
                        }`}
                      >
                        <div className="flex h-8 w-10 items-center justify-center">
                          {renderRealToppingChip(t.id)}
                        </div>
                        <span className="text-[11px] font-extrabold">{t.name}</span>
                        <span dir="ltr" className="text-[10px] font-bold text-black/45 tabular-nums">
                          +{t.price.toLocaleString('en-US')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="btn-shimmer mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-black text-white shadow-xl transition hover:brightness-110 active:scale-[0.98]"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>أضف البيتزا للسلة —</span>
              <PriceTicker value={totalPrice} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
