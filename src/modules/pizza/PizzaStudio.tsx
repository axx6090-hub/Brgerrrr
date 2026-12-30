import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Dices, Flame, Pause, Play, Scissors, ShoppingBag } from 'lucide-react';
import {
  PIZZA_CHEESES,
  PIZZA_CRUSTS,
  PIZZA_SAUCES,
  PIZZA_TOPPINGS,
  calcPizzaPrice,
} from './data';
import { PriceTicker } from '../../shared/PriceTicker';
import { useAppStore } from '../../shared/store';
import { playFoley } from '../../shared/foley';

// Distinct multi-ring scatter coordinates per topping type (fills center + mid + outer pie — zero bullseye!)
const TOPPING_SCATTERS: Record<string, [number, number][]> = {
  'pt-pepperoni': [[-36, -54], [42, -46], [62, 16], [18, 62], [-48, 44], [-64, -8], [0, -8], [26, 20], [-22, 16]],
  'pt-chicken': [[-16, -64], [52, -24], [44, 42], [-24, 62], [-60, 14], [-40, -28], [16, -24], [-8, 28]],
  'pt-mushroom': [[12, -62], [60, -8], [28, 48], [-38, 56], [-58, -22], [8, -26], [30, 8], [-22, -6]],
  'pt-olive': [[32, -60], [66, 28], [-8, 68], [-58, 36], [-48, -42], [20, -10], [-26, 22], [2, 34]],
  'pt-pepper': [[-28, -58], [58, -32], [54, 28], [-2, 58], [-56, 22], [-18, -16], [24, 18]],
  'pt-jalapeno': [[2, -56], [48, -12], [22, 42], [-42, 46], [-54, -14], [12, 12], [-26, -28]],
  'pt-basil': [[-12, -38], [34, -30], [32, 32], [-28, 28], [-4, 4], [56, 0], [-56, 4]],
  'pt-tomato': [[-44, -38], [46, -42], [50, 38], [-40, 48], [6, -64], [6, 60], [-8, -2]],
};

export function PizzaStudio() {
  const addToCart = useAppStore((s) => s.addToCart);
  const [crustId, setCrustId] = useState('crust-classic');
  const [sauceId, setSauceId] = useState('ps-tomato');
  const [cheeseId, setCheeseId] = useState('pc-mozz');
  const [toppings, setToppings] = useState<string[]>(['pt-pepperoni', 'pt-basil', 'pt-olive']);
  const [sliced, setSliced] = useState(true);
  const [spinning, setSpinning] = useState(true);

  const crust = PIZZA_CRUSTS.find((c) => c.id === crustId) || PIZZA_CRUSTS[0];
  const sauce = PIZZA_SAUCES.find((s) => s.id === sauceId) || PIZZA_SAUCES[0];
  const cheese = PIZZA_CHEESES.find((c) => c.id === cheeseId) || PIZZA_CHEESES[0];

  const totalPrice = useMemo(
    () => calcPizzaPrice(crustId, sauceId, cheeseId, toppings),
    [crustId, sauceId, cheeseId, toppings]
  );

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

  return (
    <section className="min-h-[82dvh] px-4 pb-12 pt-24 md:px-8 md:pt-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold" style={{ color: 'var(--accent)' }}>
              <Flame className="h-3.5 w-3.5" />
              فرن الحجر الإيطالي التفاعلي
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
          {/* SPINNING PIZZA STAGE (non-sticky on mobile so it never covers dough controls!) */}
          <div className="studio-grain min-w-0 flex flex-col items-center justify-center border-b border-black/10 bg-[#FCF8F0] px-5 pb-10 pt-6 lg:col-span-6 lg:border-b-0 lg:border-l">
            <div className="mb-3 flex w-full items-center justify-between text-xs font-bold">
              <span
                className="rounded-full px-3.5 py-1.5 text-white shadow"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <PriceTicker value={totalPrice} />
              </span>
              <span className="rounded-full bg-black/5 px-3 py-1 text-[11px] font-bold text-black/55">
                {toppings.length} إضافات مختارة
              </span>
            </div>

            <div className="relative flex h-[280px] w-[280px] items-center justify-center sm:h-[330px] sm:w-[330px]">
              {/* Wooden Peel handle + board */}
              <div className="absolute -bottom-6 h-16 w-8 rounded-b-xl bg-gradient-to-b from-[#9D6A3B] to-[#6E4420] shadow-md" />
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#C8945F] via-[#A97542] to-[#7D5026] shadow-[0_24px_42px_-16px_rgba(68,40,14,0.6)]" />

              {/* Spinning Pizza SVG */}
              <motion.svg
                viewBox="-120 -120 240 240"
                className={`relative h-[88%] w-[88%] drop-shadow-[0_12px_18px_rgba(0,0,0,0.32)] ${
                  spinning ? 'animate-spin-slow' : ''
                }`}
                aria-label="معاينة البيتزا"
              >
                {/* Crust rim */}
                <circle r="108" fill={crust.color} stroke={crust.accent} strokeWidth={crustId === 'crust-stuffed' ? 9 : 4} />
                {/* Sauce base */}
                <circle r="92" fill={sauce.color} />
                {/* Melted cheese layer */}
                {cheeseId !== 'pc-none' && (
                  <circle
                    r="86"
                    fill={cheese.color}
                    opacity="0.92"
                    stroke="#FDE047"
                    strokeWidth="2"
                    strokeDasharray="10 6"
                  />
                )}
                {/* Cheese bubble blisters */}
                {cheeseId !== 'pc-none' && (
                  <g fill="#D97706" opacity="0.32">
                    <circle cx="-36" cy="-22" r="5" />
                    <circle cx="42" cy="18" r="6" />
                    <circle cx="14" cy="-48" r="4" />
                    <circle cx="-24" cy="46" r="5" />
                  </g>
                )}

                {/* Multi-ring scattered Toppings (full pie coverage, zero bullseye!) */}
                {toppings.map((tId, groupIdx) => {
                  const opt = PIZZA_TOPPINGS.find((x) => x.id === tId);
                  if (!opt) return null;
                  const pts = TOPPING_SCATTERS[tId] || [];
                  return pts.map(([rx, ry], i) => {
                    if (tId === 'pt-pepperoni' || tId === 'pt-tomato') {
                      return (
                        <g key={`${tId}-${i}`} transform={`translate(${rx}, ${ry})`}>
                          <circle r={tId === 'pt-pepperoni' ? 11.5 : 8.5} fill={opt.color} stroke={opt.accent} strokeWidth="1.5" />
                          {tId === 'pt-pepperoni' && <circle cx="-3" cy="-2" r="1.6" fill="#FCA5A5" opacity="0.65" />}
                          {tId === 'pt-tomato' && <circle cx="-2" cy="-2" r="2" fill="#FEE2E2" opacity="0.7" />}
                        </g>
                      );
                    }
                    if (tId === 'pt-olive') {
                      return (
                        <circle
                          key={`${tId}-${i}`}
                          cx={rx}
                          cy={ry}
                          r="6.2"
                          fill="none"
                          stroke="#111827"
                          strokeWidth="4"
                        />
                      );
                    }
                    if (tId === 'pt-basil') {
                      return (
                        <ellipse
                          key={`${tId}-${i}`}
                          cx={rx}
                          cy={ry}
                          rx="11"
                          ry="5.5"
                          fill={opt.color}
                          transform={`rotate(${i * 45 + groupIdx * 12} ${rx} ${ry})`}
                        />
                      );
                    }
                    if (tId === 'pt-jalapeno') {
                      return (
                        <circle
                          key={`${tId}-${i}`}
                          cx={rx}
                          cy={ry}
                          r="6.5"
                          fill="#BEF264"
                          stroke={opt.color}
                          strokeWidth="2.5"
                        />
                      );
                    }
                    if (tId === 'pt-mushroom') {
                      return (
                        <g key={`${tId}-${i}`} transform={`translate(${rx}, ${ry}) rotate(${i * 40})`}>
                          <path d="M-7 1 C-7 -7, 7 -7, 7 1 Z" fill="#D6D3D1" stroke="#78716C" strokeWidth="1" />
                          <rect x="-2.5" y="1" width="5" height="6" rx="1.5" fill="#E7E5E4" />
                        </g>
                      );
                    }
                    return (
                      <rect
                        key={`${tId}-${i}`}
                        x={rx - 7}
                        y={ry - 4}
                        width="14"
                        height="8"
                        rx="3"
                        fill={opt.color}
                        transform={`rotate(${i * 38} ${rx} ${ry})`}
                      />
                    );
                  });
                })}

                {/* Optional 8-Slice cut guide */}
                {sliced && (
                  <g stroke="rgba(45,25,10,0.35)" strokeWidth="1.4" strokeDasharray="4 3">
                    <line x1="-106" y1="0" x2="106" y2="0" />
                    <line x1="0" y1="-106" x2="0" y2="106" />
                    <line x1="-75" y1="-75" x2="75" y2="75" />
                    <line x1="75" y1="-75" x2="-75" y2="75" />
                  </g>
                )}
              </motion.svg>
            </div>
          </div>

          {/* RIGHT CONTROLS */}
          <div className="flex min-w-0 flex-col justify-between space-y-5 p-5 sm:p-6 lg:col-span-6 lg:p-8">
            <div className="space-y-5">
              {/* Crust */}
              <div>
                <h3 className="mb-2 text-xs font-extrabold text-black/55">أولاً · نوع العجينة</h3>
                <div className="grid grid-cols-3 gap-2">
                  {PIZZA_CRUSTS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        playFoley('tap');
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

              {/* Sauce */}
              <div>
                <h3 className="mb-2 text-xs font-extrabold text-black/55">ثانياً · الصلصة</h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {PIZZA_SAUCES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        playFoley('tap');
                        setSauceId(s.id);
                      }}
                      className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition ${
                        sauceId === s.id
                          ? 'border-[#161210] bg-[#161210] text-white'
                          : 'border-black/10 bg-white hover:border-black/30'
                      }`}
                    >
                      <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15" style={{ backgroundColor: s.color }} />
                      <span className="truncate">{s.name.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Cheese */}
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

              {/* Toppings */}
              <div>
                <h3 className="mb-2 text-xs font-extrabold text-black/55">رابعاً · الإضافات (اضغط للتفعيل أو الإزالة)</h3>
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
                        <span
                          className="h-6 w-6 rounded-full border-2 border-white shadow"
                          style={{ backgroundColor: t.color }}
                        />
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
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-black text-white shadow-xl transition hover:brightness-110 active:scale-[0.98]"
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
