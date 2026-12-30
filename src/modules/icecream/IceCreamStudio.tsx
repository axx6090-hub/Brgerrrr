import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Dices, Plus, RotateCcw, ShoppingBag } from 'lucide-react';
import { ICE_CAT_LABELS, ICE_ITEMS, calcIcePrice, type IceItem } from './data';
import { PriceTicker } from '../../shared/PriceTicker';
import { useAppStore } from '../../shared/store';
import { playFoley } from '../../shared/foley';

export function IceCreamStudio() {
  const addToCart = useAppStore((s) => s.addToCart);

  const [vesselId, setVesselId] = useState('v-cone');
  const [scoops, setScoops] = useState<string[]>(['fl-vanilla', 'fl-pistachio']);
  const [sauceId, setSauceId] = useState<string | null>('sc-straw');
  const [toppings, setToppings] = useState<string[]>(['tp-crumble']);
  const [finishes, setFinishes] = useState<string[]>(['fn-cherry', 'fn-wafer']);
  const [activeId, setActiveId] = useState('fl-pistachio');
  const [fullNotice, setFullNotice] = useState(false);

  const totalPrice = useMemo(
    () => calcIcePrice(vesselId, scoops, sauceId, toppings, finishes),
    [vesselId, scoops, sauceId, toppings, finishes]
  );

  const activeItem = ICE_ITEMS.find((i) => i.id === activeId) || ICE_ITEMS[0];
  const isCone = vesselId === 'v-cone';

  const getItemQty = (item: IceItem): number => {
    if (item.category === 'vessel') return vesselId === item.id ? 1 : 0;
    if (item.category === 'flavour') return scoops.filter((s) => s === item.id).length;
    if (item.category === 'sauce') return sauceId === item.id ? 1 : 0;
    if (item.category === 'topping') return toppings.includes(item.id) ? 1 : 0;
    return finishes.includes(item.id) ? 1 : 0;
  };

  const toggleItem = (item: IceItem) => {
    setActiveId(item.id);
    setFullNotice(false);

    if (item.category === 'vessel') {
      playFoley('pop');
      setVesselId(item.id);
      return;
    }
    if (item.category === 'flavour') {
      if (scoops.length >= 3) {
        playFoley('remove');
        setFullNotice(true);
        return;
      }
      playFoley('drop');
      setScoops((prev) => [...prev, item.id]);
      return;
    }
    if (item.category === 'sauce') {
      playFoley(sauceId === item.id ? 'remove' : 'drop');
      setSauceId((prev) => (prev === item.id ? null : item.id));
      return;
    }
    if (item.category === 'topping') {
      playFoley(toppings.includes(item.id) ? 'remove' : 'drop');
      setToppings((prev) => (prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]));
      return;
    }
    playFoley(finishes.includes(item.id) ? 'remove' : 'drop');
    setFinishes((prev) => (prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]));
  };

  const removeOne = (item: IceItem) => {
    playFoley('remove');
    setFullNotice(false);
    if (item.category === 'flavour') {
      setScoops((prev) => {
        const idx = prev.lastIndexOf(item.id);
        return idx === -1 ? prev : prev.filter((_, i) => i !== idx);
      });
    } else if (item.category === 'sauce') {
      setSauceId(null);
    } else if (item.category === 'topping') {
      setToppings((prev) => prev.filter((x) => x !== item.id));
    } else if (item.category === 'finish') {
      setFinishes((prev) => prev.filter((x) => x !== item.id));
    }
  };

  const handleSurprise = () => {
    playFoley('success');
    const fls = ICE_ITEMS.filter((i) => i.category === 'flavour');
    const scs = ICE_ITEMS.filter((i) => i.category === 'sauce');
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    setVesselId(Math.random() > 0.5 ? 'v-cone' : 'v-cup');
    setScoops([pick(fls).id, pick(fls).id, pick(fls).id]);
    setSauceId(pick(scs).id);
    setToppings(['tp-mallow', 'tp-sprinkles']);
    setFinishes(['fn-cream', 'fn-cherry', 'fn-wafer']);
    setFullNotice(false);
  };

  const handleReset = () => {
    playFoley('remove');
    setScoops([]);
    setSauceId(null);
    setToppings([]);
    setFinishes([]);
    setFullNotice(false);
  };

  const handleOrder = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (scoops.length === 0) {
      playFoley('remove');
      setActiveId('fl-vanilla');
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    playFoley('success');
    const nameOf = (id: string | null) => ICE_ITEMS.find((i) => i.id === id)?.name || '';
    const summary = [
      nameOf(vesselId),
      `${scoops.length} كرات (${scoops.map(nameOf).join('، ')})`,
      sauceId ? nameOf(sauceId) : null,
      ...toppings.map(nameOf),
      ...finishes.map(nameOf),
    ]
      .filter(Boolean)
      .join(' · ');

    addToCart(
      {
        id: `ice-${Date.now()}`,
        studio: 'icecream',
        title: isCone ? 'آيسكريم بسكوتة' : 'كوب آيسكريم كراست',
        summary,
        unitPrice: totalPrice,
        accentColor: '#1B55E2',
        badgeText: 'كراست',
      },
      1,
      { x: rect.left + rect.width / 2, y: rect.top }
    );
  };

  const sauceMeta = sauceId ? ICE_ITEMS.find((i) => i.id === sauceId) : null;
  const activeQty = getItemQty(activeItem);

  return (
    <section className="min-h-[82dvh] px-4 pb-12 pt-24 md:px-8 md:pt-28">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-[0_30px_80px_-40px_rgba(27,85,226,0.28)]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-[#F2F6FC] px-6 py-4">
          <div>
            <div className="font-display text-xs font-black tracking-widest" style={{ color: '#1B55E2' }}>
              CRUST
            </div>
            <h1 className="font-display text-2xl font-black">اصنع آيسكريمك بنفسك</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSurprise}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1B55E2]/25 bg-white px-4 py-2 text-xs font-extrabold text-[#1B55E2] shadow-sm transition hover:bg-[#E3ECFD]"
            >
              <Dices className="h-4 w-4" />
              فاجئني
            </button>
            <button
              type="button"
              aria-label="إعادة ضبط"
              onClick={handleReset}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white text-black/55 hover:text-black"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* CRUST Layout: Preview Left/Center + Right-Edge Vertical Thumb Wheel */}
        <div className="grid grid-cols-[1fr_104px] sm:grid-cols-[1fr_140px]">
          {/* Preview Stage */}
          <div className="flex flex-col items-center justify-between p-5 sm:p-8">
            <div className="flex w-full items-center justify-between text-xs font-bold">
              <span className="rounded-full bg-[#E3ECFD] px-3 py-1 text-[#1B55E2]">
                النكهات {scoops.length}/3
              </span>
              <span className="font-display text-base font-black tabular-nums">
                <PriceTicker value={totalPrice} />
              </span>
            </div>

            {/* Layered Ice Cream Artwork */}
            <div className="relative my-4 flex h-[310px] w-full max-w-[260px] items-end justify-center">
              <svg viewBox="0 0 240 310" className="h-full w-full drop-shadow-[0_18px_28px_rgba(20,30,60,0.2)]" aria-label="معاينة الآيسكريم">
                {/* Wafer Roll (diagonal peak right) */}
                {finishes.includes('fn-wafer') && (
                  <g transform="translate(148, 86) rotate(26)">
                    <rect x="-10" y="-58" width="20" height="72" rx="6" fill="#C9893C" stroke="#8C5820" strokeWidth="2" />
                    <line x1="-8" y1="-44" x2="8" y2="-32" stroke="#F4CB88" strokeWidth="3" />
                    <line x1="-8" y1="-26" x2="8" y2="-14" stroke="#F4CB88" strokeWidth="3" />
                    <line x1="-8" y1="-8" x2="8" y2="4" stroke="#F4CB88" strokeWidth="3" />
                  </g>
                )}

                {/* Back/Stacked Scoops */}
                {scoops.map((scId, idx) => {
                  const meta = ICE_ITEMS.find((i) => i.id === scId);
                  if (!meta) return null;
                  const cx = isCone
                    ? 120 + (idx === 1 ? -4 : idx === 2 ? 4 : 0)
                    : idx === 0
                      ? 86
                      : idx === 1
                        ? 120
                        : 154;
                  const cy = isCone
                    ? 172 - idx * 38
                    : idx === 1
                      ? 152
                      : 170;
                  return (
                    <g key={`${scId}-${idx}`}>
                      <circle cx={cx} cy={cy} r="36" fill={meta.color} stroke={meta.shade} strokeWidth="2" />
                      <ellipse cx={cx - 12} cy={cy - 14} rx="11" ry="6" fill="white" opacity="0.32" />
                    </g>
                  );
                })}

                {/* Sauce glossy pour over top scoops */}
                {sauceMeta && scoops.length > 0 && (
                  <path
                    d="M74 148 Q120 112 166 148 Q162 172 150 156 Q142 176 132 158 Q120 184 108 158 Q96 178 88 156 Q78 172 74 148Z"
                    fill={sauceMeta.color}
                    opacity="0.88"
                  />
                )}

                {/* Cookie crumble / Sprinkles / Marshmallows */}
                {toppings.includes('tp-crumble') && scoops.length > 0 && (
                  <g fill="#6B3D1A">
                    {[
                      [92, 146], [110, 134], [134, 140], [148, 152], [104, 156], [126, 154],
                    ].map(([x, y], i) => (
                      <circle key={i} cx={x} cy={y} r="3.5" />
                    ))}
                  </g>
                )}
                {toppings.includes('tp-sprinkles') && scoops.length > 0 && (
                  <g strokeWidth="3.5" strokeLinecap="round">
                    <line x1="88" y1="142" x2="96" y2="148" stroke="#EC4899" />
                    <line x1="118" y1="130" x2="126" y2="134" stroke="#3B82F6" />
                    <line x1="140" y1="144" x2="148" y2="138" stroke="#F59E0B" />
                    <line x1="106" y1="154" x2="114" y2="152" stroke="#10B981" />
                  </g>
                )}
                {toppings.includes('tp-mallow') && scoops.length > 0 && (
                  <g fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2">
                    <rect x="92" y="138" width="10" height="8" rx="3" />
                    <rect x="116" y="128" width="10" height="8" rx="3" />
                    <rect x="136" y="138" width="10" height="8" rx="3" />
                    <rect x="108" y="148" width="10" height="8" rx="3" />
                  </g>
                )}

                {/* Whipped cream peak */}
                {finishes.includes('fn-cream') && scoops.length > 0 && (
                  <path
                    d="M90 124 C90 104, 108 102, 120 84 C132 102, 150 104, 150 124 Z"
                    fill="#FFFDF7"
                    stroke="#E5E7EB"
                    strokeWidth="1.5"
                  />
                )}

                {/* Cherry on top */}
                {finishes.includes('fn-cherry') && scoops.length > 0 && (
                  <g>
                    <path
                      d="M120 84 Q134 56 150 48"
                      fill="none"
                      stroke="#3F7D20"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="120" cy="88" r="13" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />
                    <circle cx="115" cy="83" r="4" fill="#FCA5A5" opacity="0.8" />
                  </g>
                )}

                {/* Vessel FRONT mask (keeps scoops naturally tucked inside!) */}
                {isCone ? (
                  <g>
                    <path d="M74 188 L120 298 L166 188 Z" fill="#C6823B" stroke="#9A5F24" strokeWidth="2" />
                    {/* Chocolate dipped rim */}
                    <path
                      d="M72 188 L168 188 L160 212 Q146 220 134 206 Q120 228 106 208 Q92 222 80 208 Z"
                      fill="#3E1E10"
                    />
                    <g stroke="#E6B06B" strokeWidth="1.4" opacity="0.55">
                      <line x1="88" y1="220" x2="142" y2="246" />
                      <line x1="98" y1="248" x2="132" y2="268" />
                      <line x1="150" y1="220" x2="98" y2="246" />
                    </g>
                  </g>
                ) : (
                  <g>
                    <path
                      d="M58 176 L182 176 L168 278 Q120 292 72 278 Z"
                      fill="#FFFFFF"
                      stroke="#CBD5E1"
                      strokeWidth="2"
                    />
                    <ellipse cx="120" cy="176" rx="62" ry="9" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
                    <text
                      x="120"
                      y="236"
                      textAnchor="middle"
                      fill="#1B55E2"
                      fontSize="24"
                      fontWeight="900"
                      letterSpacing="2"
                    >
                      CRUST
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Full Limit Banner (CRUST signature) */}
            <AnimatePresence>
              {fullNotice && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-3 rounded-full bg-amber-100 px-4 py-1.5 text-center text-[11px] font-extrabold text-amber-900"
                >
                  امتلأ الكوب (3 كرات) — احذف نكهة أولاً للتبديل
                </motion.div>
              )}
            </AnimatePresence>

            {/* Active Item Bar + Bottom Blue Add CTA */}
            <div className="w-full space-y-3 border-t border-black/10 pt-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] font-extrabold text-[#1B55E2]">
                    {ICE_CAT_LABELS[activeItem.category]}
                  </div>
                  <div className="font-ui text-base font-black">{activeItem.name}</div>
                  <div className="flex items-center gap-1.5 text-xs text-black/55 tabular-nums">
                    <span dir="ltr">+{activeItem.price.toLocaleString('en-US')}</span>
                    <span>د.ع</span>
                    {activeQty > 0 && (
                      <span className="font-bold text-[#1B55E2]">
                        · مضاف <span dir="ltr">({activeQty}×)</span>
                      </span>
                    )}
                  </div>
                </div>

                {activeQty > 0 && activeItem.category !== 'vessel' ? (
                  <button
                    type="button"
                    onClick={() => removeOne(activeItem)}
                    className="rounded-full border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-extrabold text-red-600 transition hover:bg-red-600 hover:text-white"
                  >
                    إزالة واحدة
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label="إضافة"
                    onClick={() => toggleItem(activeItem)}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1B55E2] text-white shadow-lg transition hover:scale-105"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleOrder}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-black text-white shadow-lg transition hover:brightness-110 active:scale-[0.98]"
                style={{ backgroundColor: scoops.length === 0 ? '#94A3B8' : '#1B55E2' }}
              >
                <ShoppingBag className="h-4 w-4" />
                {scoops.length === 0 ? (
                  'اختار كرة نكهة واحدة على الأقل'
                ) : (
                  <>
                    <span>أضف للطلب —</span>
                    <PriceTicker value={totalPrice} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT-EDGE VERTICAL THUMB WHEEL — keeps true flavor color visible + small corner badge! */}
          <div className="relative border-r border-black/10 bg-[#F4F7FC]">
            <div className="no-scrollbar max-h-[560px] overflow-y-auto px-2 pb-10 pt-4">
              <div className="flex flex-col items-center gap-3">
                {ICE_ITEMS.map((item) => {
                  const qty = getItemQty(item);
                  const isSelected = activeId === item.id;
                  return (
                    <div key={item.id} className="relative flex flex-col items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          qty > 0 && item.category !== 'vessel' && item.category !== 'flavour'
                            ? removeOne(item)
                            : toggleItem(item)
                        }
                        className={`relative flex h-14 w-14 items-center justify-center rounded-full border-2 bg-white shadow-sm transition ${
                          isSelected
                            ? 'scale-105 border-[#1B55E2] ring-4 ring-[#1B55E2]/20'
                            : qty > 0
                              ? 'border-[#1B55E2]/80'
                              : 'border-black/10 hover:border-[#1B55E2]/60'
                        }`}
                      >
                        <span
                          className="h-9 w-9 rounded-full border border-black/15 shadow-inner"
                          style={{ backgroundColor: item.color }}
                        />

                        {qty > 0 && item.category !== 'vessel' && (
                          <span
                            dir="ltr"
                            className="absolute -left-1 -top-1 flex h-5 min-w-[22px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-black text-white shadow"
                          >
                            {qty}×
                          </span>
                        )}
                        {qty > 0 && item.category === 'vessel' && (
                          <span className="absolute -left-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[9px] font-black text-white shadow">
                            ✓
                          </span>
                        )}
                      </button>
                      <span className="max-w-[88px] truncate text-center text-[10px] font-bold text-black/75">
                        {item.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* Bottom scroll fade hint */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#F4F7FC] to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
}
