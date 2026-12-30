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

            {/* Photorealistic-shaded 3D Layered Ice Cream Artwork */}
            <div className="relative my-4 flex h-[320px] w-full max-w-[260px] items-end justify-center">
              <svg viewBox="0 0 240 310" className="h-full w-full drop-shadow-[0_22px_30px_rgba(20,30,60,0.26)]" aria-label="معاينة الآيسكريم">
                <defs>
                  <linearGradient id="waferGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#9C5E22" />
                    <stop offset="38%" stopColor="#E6B069" />
                    <stop offset="75%" stopColor="#BA7730" />
                    <stop offset="100%" stopColor="#7C4616" />
                  </linearGradient>
                  <linearGradient id="chocoDipGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5C2D18" />
                    <stop offset="55%" stopColor="#3B1A0C" />
                    <stop offset="100%" stopColor="#240F06" />
                  </linearGradient>
                  <linearGradient id="cupGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#DCE3EE" />
                    <stop offset="35%" stopColor="#FFFFFF" />
                    <stop offset="82%" stopColor="#EEF2F8" />
                    <stop offset="100%" stopColor="#CBD5E1" />
                  </linearGradient>
                  <radialGradient id="cherryGrad" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#FF7A7A" />
                    <stop offset="35%" stopColor="#DC2626" />
                    <stop offset="100%" stopColor="#7F1D1D" />
                  </radialGradient>
                  <filter id="scoopShadow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#1E140A" floodOpacity="0.24" />
                  </filter>
                  {scoops.map((scId, idx) => {
                    const meta = ICE_ITEMS.find((i) => i.id === scId);
                    if (!meta) return null;
                    return (
                      <radialGradient key={`rg-${idx}`} id={`scoop-grad-${idx}`} cx="36%" cy="28%" r="72%">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
                        <stop offset="18%" stopColor={meta.color} />
                        <stop offset="78%" stopColor={meta.color} />
                        <stop offset="100%" stopColor={meta.shade || '#332211'} />
                      </radialGradient>
                    );
                  })}
                </defs>

                {/* Wafer Roll nestled INSIDE top scoop (diagonal right) */}
                {finishes.includes('fn-wafer') && scoops.length > 0 && (
                  <g transform={`translate(142, ${isCone ? 148 - (scoops.length - 1) * 32 : 138}) rotate(22)`} filter="url(#scoopShadow)">
                    <rect x="-10" y="-56" width="20" height="74" rx="5" fill="url(#waferGrad)" />
                    <line x1="-9" y1="-44" x2="9" y2="-32" stroke="#6E3B10" strokeWidth="2.5" opacity="0.55" />
                    <line x1="-9" y1="-26" x2="9" y2="-14" stroke="#6E3B10" strokeWidth="2.5" opacity="0.55" />
                    <line x1="-9" y1="-8" x2="9" y2="4" stroke="#6E3B10" strokeWidth="2.5" opacity="0.55" />
                    <ellipse cx="0" cy="-54" rx="9" ry="3.5" fill="#4A2508" />
                  </g>
                )}

                {/* Volumetric 3D Scoops with natural texture rim & soft drop shadow */}
                {scoops.map((scId, idx) => {
                  const meta = ICE_ITEMS.find((i) => i.id === scId);
                  if (!meta) return null;
                  const cx = isCone
                    ? 120 + (idx === 1 ? -3 : idx === 2 ? 3 : 0)
                    : idx === 0
                      ? 88
                      : idx === 1
                        ? 120
                        : 152;
                  const cy = isCone
                    ? 176 - idx * 34
                    : idx === 1
                      ? 150
                      : 168;
                  return (
                    <g key={`${scId}-${idx}`} filter="url(#scoopShadow)">
                      <ellipse cx={cx} cy={cy} rx="39" ry="35" fill={meta.color} />
                      <ellipse cx={cx} cy={cy} rx="39" ry="35" fill={`url(#scoop-grad-${idx})`} />
                      {/* Realistic gelato ruffled skirt rim */}
                      <path
                        d={`M${cx - 38} ${cy + 12} Q${cx - 24} ${cy + 28} ${cx - 10} ${cy + 18} Q${cx} ${cy + 30} ${cx + 12} ${cy + 18} Q${cx + 26} ${cy + 28} ${cx + 38} ${cy + 12}`}
                        fill="none"
                        stroke={meta.shade || 'rgba(0,0,0,0.22)'}
                        strokeWidth="3"
                        strokeLinecap="round"
                        opacity="0.4"
                      />
                      <ellipse cx={cx - 13} cy={cy - 15} rx="12" ry="5.5" transform={`rotate(-18 ${cx - 13} ${cy - 15})`} fill="white" opacity="0.38" />
                    </g>
                  );
                })}

                {/* Glossy sauce pouring naturally over top scoop */}
                {sauceMeta && scoops.length > 0 && (
                  <g filter="url(#scoopShadow)">
                    <path
                      d={`M${isCone ? 84 : 78} ${isCone ? 174 - (scoops.length - 1) * 34 : 138} Q120 ${isCone ? 132 - (scoops.length - 1) * 34 : 108} ${isCone ? 156 : 162} ${isCone ? 174 - (scoops.length - 1) * 34 : 138} Q152 ${isCone ? 196 - (scoops.length - 1) * 34 : 160} 142 ${isCone ? 182 - (scoops.length - 1) * 34 : 148} Q132 ${isCone ? 204 - (scoops.length - 1) * 34 : 172} 122 ${isCone ? 186 - (scoops.length - 1) * 34 : 152} Q112 ${isCone ? 208 - (scoops.length - 1) * 34 : 176} 102 ${isCone ? 184 - (scoops.length - 1) * 34 : 150} Q90 ${isCone ? 198 - (scoops.length - 1) * 34 : 162} ${isCone ? 84 : 78} ${isCone ? 174 - (scoops.length - 1) * 34 : 138}Z`}
                      fill={sauceMeta.color}
                      opacity="0.92"
                    />
                    <path
                      d={`M96 ${isCone ? 158 - (scoops.length - 1) * 34 : 126} Q116 ${isCone ? 142 - (scoops.length - 1) * 34 : 114} 138 ${isCone ? 152 - (scoops.length - 1) * 34 : 124}`}
                      fill="none"
                      stroke="white"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      opacity="0.48"
                    />
                  </g>
                )}

                {/* Cookie crumble / Sprinkles / Marshmallows */}
                {toppings.includes('tp-crumble') && scoops.length > 0 && (
                  <g fill="#5C3114">
                    {[
                      [94, 142], [112, 134], [132, 138], [146, 148], [104, 150], [126, 148],
                    ].map(([x, y], i) => (
                      <circle key={i} cx={x} cy={isCone ? y + 26 - (scoops.length - 1) * 34 : y} r="3.4" />
                    ))}
                  </g>
                )}
                {toppings.includes('tp-sprinkles') && scoops.length > 0 && (
                  <g strokeWidth="3.5" strokeLinecap="round">
                    <line x1="90" y1="140" x2="98" y2="145" stroke="#EC4899" />
                    <line x1="118" y1="128" x2="126" y2="132" stroke="#3B82F6" />
                    <line x1="140" y1="142" x2="148" y2="136" stroke="#F59E0B" />
                    <line x1="106" y1="150" x2="114" y2="148" stroke="#10B981" />
                  </g>
                )}
                {toppings.includes('tp-mallow') && scoops.length > 0 && (
                  <g fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2">
                    <rect x="92" y={isCone ? 148 - (scoops.length - 1) * 34 : 134} width="10" height="8" rx="3" />
                    <rect x="116" y={isCone ? 138 - (scoops.length - 1) * 34 : 124} width="10" height="8" rx="3" />
                    <rect x="136" y={isCone ? 148 - (scoops.length - 1) * 34 : 134} width="10" height="8" rx="3" />
                  </g>
                )}

                {/* Whipped cream swirl anchored on top scoop */}
                {finishes.includes('fn-cream') && scoops.length > 0 && (
                  <g filter="url(#scoopShadow)">
                    <ellipse cx="120" cy={isCone ? 142 - (scoops.length - 1) * 34 : 118} rx="28" ry="12" fill="#FFFDF7" />
                    <ellipse cx="120" cy={isCone ? 132 - (scoops.length - 1) * 34 : 108} rx="20" ry="10" fill="#FFFFFF" />
                    <path
                      d={`M108 ${isCone ? 128 - (scoops.length - 1) * 34 : 104} Q120 ${isCone ? 106 - (scoops.length - 1) * 34 : 84} 132 ${isCone ? 128 - (scoops.length - 1) * 34 : 104}`}
                      fill="#FFFDF7"
                    />
                  </g>
                )}

                {/* Glossy Cherry seated snugly on peak (zero mid-air gap!) */}
                {finishes.includes('fn-cherry') && scoops.length > 0 && (
                  <g filter="url(#scoopShadow)">
                    <path
                      d={`M120 ${isCone ? 134 - (scoops.length - 1) * 34 : 110} Q136 ${isCone ? 104 - (scoops.length - 1) * 34 : 80} 148 ${isCone ? 94 - (scoops.length - 1) * 34 : 70}`}
                      fill="none"
                      stroke="#3F7D20"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <circle cx="120" cy={isCone ? 136 - (scoops.length - 1) * 34 : 112} r="12.5" fill="url(#cherryGrad)" />
                    <ellipse cx="115" cy={isCone ? 131 - (scoops.length - 1) * 34 : 107} rx="4" ry="2.2" transform={`rotate(-30 115 ${isCone ? 131 - (scoops.length - 1) * 34 : 107})`} fill="white" opacity="0.65" />
                  </g>
                )}

                {/* Vessel FRONT mask with rich 3D cylindrical shading */}
                {isCone ? (
                  <g>
                    <path d="M74 188 L120 300 L166 188 Z" fill="url(#waferGrad)" />
                    <g stroke="#7C4616" strokeWidth="1.2" opacity="0.45">
                      <line x1="84" y1="210" x2="148" y2="232" />
                      <line x1="94" y1="238" x2="138" y2="256" />
                      <line x1="104" y1="264" x2="128" y2="278" />
                      <line x1="156" y1="210" x2="92" y2="232" />
                      <line x1="146" y1="238" x2="102" y2="256" />
                      <line x1="136" y1="264" x2="112" y2="278" />
                    </g>
                    {/* Chocolate dipped rim */}
                    <path
                      d="M72 186 L168 186 L160 212 Q146 222 134 206 Q120 228 106 208 Q92 222 80 208 Z"
                      fill="url(#chocoDipGrad)"
                    />
                    <path d="M84 192 Q120 198 156 192" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2.5" strokeLinecap="round" />
                  </g>
                ) : (
                  <g>
                    <path
                      d="M58 176 L182 176 L168 278 Q120 294 72 278 Z"
                      fill="url(#cupGrad)"
                      stroke="#CBD5E1"
                      strokeWidth="1.5"
                    />
                    <ellipse cx="120" cy="176" rx="62" ry="8.5" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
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
