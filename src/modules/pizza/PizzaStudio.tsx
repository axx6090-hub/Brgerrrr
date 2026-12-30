import { useMemo, useState } from 'react';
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
              فرن الحجر الإيطالي · تصوير حقيقي 100%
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
          {/* 100% REAL WOOD-FIRED NEAPOLITAN PIZZA PHOTO + STEAM */}
          <div className="studio-grain min-w-0 flex flex-col items-center justify-center border-b border-black/10 bg-white px-5 pb-8 pt-6 lg:col-span-6 lg:border-b-0 lg:border-l">
            <div className="mb-3 flex w-full items-center justify-between text-xs font-bold">
              <span
                className="rounded-full px-3.5 py-1.5 text-white shadow"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <PriceTicker value={totalPrice} />
              </span>
              <span className="rounded-full bg-black/5 px-3 py-1 text-[11px] font-bold text-black/55">
                {toppings.length} إضافات · ساخنة من الفرن
              </span>
            </div>

            <div className="relative flex h-[300px] w-[300px] items-center justify-center sm:h-[360px] sm:w-[360px]">
              <img
                src="./assets/pizza-hero.jpg"
                alt="بيتزا نابولي حقيقية مشوية بفرن الحجر"
                draggable={false}
                className={`block h-full w-full select-none object-contain transition-transform duration-500 ${
                  spinning ? 'animate-spin-slow' : ''
                }`}
              />
              {/* Live 8-slice cut guide */}
              {sliced && (
                <svg
                  viewBox="-120 -120 240 240"
                  className="pointer-events-none absolute inset-[16%] h-[68%] w-[68%]"
                  aria-hidden="true"
                >
                  <g stroke="rgba(255,255,255,0.68)" strokeWidth="1.4" strokeDasharray="5 4">
                    <line x1="-108" y1="0" x2="108" y2="0" />
                    <line x1="0" y1="-108" x2="0" y2="108" />
                    <line x1="-76" y1="-76" x2="76" y2="76" />
                    <line x1="76" y1="-76" x2="-76" y2="76" />
                  </g>
                </svg>
              )}
              <SteamEffect intensity="heavy" />
            </div>

            {/* Active selection tags pill strip */}
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {[crust.name, sauce.name, cheese.name, ...toppings.map((id) => PIZZA_TOPPINGS.find((t) => t.id === id)?.name).filter(Boolean)].map(
                (label, idx) => (
                  <span
                    key={idx}
                    className="rounded-full bg-[#FCF6EC] px-2.5 py-1 text-[10px] font-bold text-[#161210]"
                  >
                    {label}
                  </span>
                )
              )}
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
