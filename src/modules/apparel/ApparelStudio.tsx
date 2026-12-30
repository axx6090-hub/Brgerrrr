import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Rotate3d, ShoppingBag, X } from 'lucide-react';
import {
  APPAREL_CATEGORIES,
  APPAREL_ITEMS,
  COLORWAYS,
  SIZES,
  SIZE_SPECS,
  type ApparelCategory,
  type ApparelItem,
  type ApparelSize,
} from './data';
import { GarmentSVG } from './GarmentSVG';
import { formatIQD } from '../../shared/pricing';
import { useAppStore } from '../../shared/store';
import { playFoley } from '../../shared/foley';

export function ApparelStudio() {
  const addToCart = useAppStore((s) => s.addToCart);
  const [filterCat, setFilterCat] = useState<ApparelCategory | 'all'>('all');
  const [focusedId, setFocusedId] = useState<string>(APPAREL_ITEMS[0].id);
  const [modalItem, setModalItem] = useState<ApparelItem | null>(null);
  const [selectedColorId, setSelectedColorId] = useState<string>(APPAREL_ITEMS[0].defaultColorId);
  const [selectedSize, setSelectedSize] = useState<ApparelSize>('M');
  const [angleDeg, setAngleDeg] = useState(0);
  const [swingDeg, setSwingDeg] = useState(0);
  const [addingState, setAddingState] = useState<'idle' | 'adding' | 'done'>('idle');

  const railRef = useRef<HTMLDivElement>(null);
  const lastScrollX = useRef(0);
  const swingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragStart = useRef<{ x: number; startAngle: number } | null>(null);

  const visibleItems =
    filterCat === 'all' ? APPAREL_ITEMS : APPAREL_ITEMS.filter((it) => it.category === filterCat);

  const activeColor = COLORWAYS.find((c) => c.id === selectedColorId) || COLORWAYS[0];
  const focusedItem = visibleItems.find((i) => i.id === focusedId) || visibleItems[0];

  // Offday pendulum physics driven by rail scroll velocity!
  const handleRailScroll = () => {
    const el = railRef.current;
    if (!el) return;
    const vx = el.scrollLeft - lastScrollX.current;
    lastScrollX.current = el.scrollLeft;
    if (Math.abs(vx) > 2) {
      const clamped = Math.max(-13, Math.min(13, vx * -0.22));
      setSwingDeg(clamped);
      if (Math.abs(vx) > 16) playFoley('hanger');
      if (swingTimeout.current) clearTimeout(swingTimeout.current);
      swingTimeout.current = setTimeout(() => setSwingDeg(0), 140);
    }
  };

  // Two-tap reveal: tap 1 faces forward, tap 2 opens 360° modal!
  const handleGarmentTap = (item: ApparelItem) => {
    if (focusedId !== item.id) {
      playFoley('hanger');
      setFocusedId(item.id);
      setSelectedColorId(item.defaultColorId);
      return;
    }
    playFoley('pop');
    setSelectedColorId(item.defaultColorId);
    setSelectedSize('M');
    setAngleDeg(0);
    setAddingState('idle');
    setModalItem(item);
  };

  // Pointer-capture 360° swipe-to-turn inside modal
  const onTurnStart = (e: React.PointerEvent) => {
    dragStart.current = { x: e.clientX, startAngle: angleDeg };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onTurnMove = (e: React.PointerEvent) => {
    if (!dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    setAngleDeg(dragStart.current.startAngle + dx * 0.9);
  };
  const onTurnEnd = () => {
    dragStart.current = null;
  };

  const handleAddBag = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!modalItem || addingState !== 'idle') return;
    const rect = e.currentTarget.getBoundingClientRect();
    setAddingState('adding');
    playFoley('pop');

    setTimeout(() => {
      addToCart(
        {
          id: `${modalItem.id}-${activeColor.id}-${selectedSize}`,
          studio: 'apparel',
          title: `${modalItem.name} (${selectedSize})`,
          summary: `اللون: ${activeColor.name} · الصدر ${SIZE_SPECS[selectedSize].chest} · الطول ${SIZE_SPECS[selectedSize].length}`,
          unitPrice: modalItem.price,
          accentColor: activeColor.hex,
          badgeText: selectedSize,
        },
        1,
        { x: rect.left + rect.width / 2, y: rect.top }
      );
      playFoley('success');
      setAddingState('done');
      setTimeout(() => {
        setModalItem(null);
        setAddingState('idle');
      }, 650);
    }, 350);
  };

  const normAngle = ((angleDeg % 360) + 360) % 360;
  const viewLabel =
    normAngle > 90 && normAngle < 270 ? 'الخلف · اسحب للتدوير 360°' : 'الأمام · اسحب للتدوير 360°';

  return (
    <section className="min-h-[82dvh] px-4 pb-12 pt-24 md:px-8 md:pt-28">
      <div className="mx-auto max-w-7xl">
        {/* Editorial Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-6">
          <div>
            <div dir="ltr" className="inline-block font-mono text-xs font-bold tracking-widest text-black/45">
              /// DROP 09 · HEAVYWEIGHT FLEECE · 470 GSM
            </div>
            <h1 className="mt-2 font-display text-3xl font-black leading-[1.25] md:text-5xl">
              خزانة الأزياء <span dir="ltr" className="inline-block">360°</span>
            </h1>
            <p className="mt-2 text-sm text-[#5E554D]">
              اسحب الكنتور يمين ويسار — أول لمسة تفتر القطعة لك، اللمسة الثانية تفتح القياسات (S → 3XL) وتبديل الألوان والدوران الكامل.
            </p>
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {APPAREL_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  playFoley('tap');
                  setFilterCat(c.id);
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                  filterCat === c.id
                    ? 'bg-[#18181B] text-white shadow'
                    : 'bg-white text-black/70 border border-black/10 hover:border-black/30'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* === HANGING CLOSET RAIL ("كنتور") WITH PENDULUM SWING === */}
        <div className="relative mt-10 rounded-[2rem] border border-black/10 bg-white px-4 pb-8 pt-10 shadow-sm md:px-8">
          {/* Continuous Metal Hanging Rod */}
          <div className="pointer-events-none absolute inset-x-4 top-[50px] h-2 rounded-full bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-700 shadow-md md:inset-x-8" />

          <div
            ref={railRef}
            onScroll={handleRailScroll}
            className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-4 pt-1 md:gap-10"
          >
            {visibleItems.map((item) => {
              const cw = COLORWAYS.find((c) => c.id === item.defaultColorId) || COLORWAYS[0];
              const isFocused = focusedId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleGarmentTap(item)}
                  className="group relative flex w-[180px] shrink-0 snap-center flex-col items-center focus:outline-none sm:w-[205px]"
                >
                  {/* Hanging pendulum wrapper anchored to hanger hook! */}
                  <motion.div
                    animate={{
                      rotateZ: swingDeg,
                      rotateY: isFocused ? 0 : -26,
                      scale: isFocused ? 1.08 : 0.9,
                      y: isFocused ? -4 : 6,
                    }}
                    transition={{ type: 'spring', stiffness: 180, damping: 16 }}
                    className="w-full origin-top"
                  >
                    {/* Tan hanging price tag */}
                    <span className="absolute right-6 top-9 z-10 rotate-6 rounded-sm border border-amber-900/20 bg-[#EFE4CE] px-2 py-0.5 text-[10px] font-black text-stone-800 shadow">
                      {Math.round(item.price / 1000)}k
                    </span>

                    <GarmentSVG
                      category={item.category}
                      colorway={cw}
                      angleDeg={isFocused ? 0 : 24}
                    />
                  </motion.div>

                  <div className="mt-4 text-center">
                    <div
                      className={`font-ui text-sm font-extrabold transition ${
                        isFocused ? 'text-[#18181B]' : 'text-black/45'
                      }`}
                    >
                      {item.name}
                    </div>
                    <div className="text-xs font-bold text-black/50 tabular-nums">
                      {formatIQD(item.price)}
                    </div>
                    <div
                      className={`mt-1.5 inline-block rounded-full px-3 py-1 text-[10px] font-bold transition ${
                        isFocused
                          ? 'bg-[#18181B] text-white'
                          : 'bg-black/5 text-black/45 group-hover:bg-black/10'
                      }`}
                    >
                      {isFocused ? 'اضغط ثانية للفتح 360°' : 'اضغط للمواجهة'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Focused summary bar below rail (Offday parity) */}
          {focusedItem && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-5">
              <div>
                <span dir="ltr" className="inline-block font-mono text-[11px] font-bold text-black/45">{focusedItem.code}</span>
                <div className="font-display text-lg font-black">{focusedItem.name}</div>
                <div className="text-xs text-[#5E554D]">{focusedItem.fabric}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playFoley('pop');
                  setSelectedColorId(focusedItem.defaultColorId);
                  setSelectedSize('M');
                  setAngleDeg(0);
                  setModalItem(focusedItem);
                }}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#18181B] px-6 py-3 text-xs font-black text-white shadow-lg transition hover:scale-105"
              >
                <span>افتح القياسات والألوان <span dir="ltr" className="inline-block">360°</span></span>
                <Rotate3d className="h-4 w-4 shrink-0" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* === 360° PRODUCT DETAIL MODAL (S → 3XL + COLORWAYS + VISUAL SIZE SCALING!) === */}
      <AnimatePresence>
        {modalItem && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalItem(null)}
              className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-label={modalItem.name}
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="fixed inset-4 z-50 m-auto flex max-h-[90dvh] max-w-4xl flex-col overflow-hidden rounded-[2rem] bg-[#FAF9F6] shadow-2xl md:grid md:grid-cols-12"
            >
              {/* Close */}
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setModalItem(null)}
                className="absolute left-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#18181B] shadow-md transition hover:scale-105"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Left: 360° Draggable Turntable + Color Swatches */}
              <div className="relative flex flex-col items-center justify-center bg-[#F0EDE6] px-6 py-8 md:col-span-6">
                {/* Vertical colorway swatch column (Offday signature!) */}
                <div className="absolute right-4 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-2.5">
                  {COLORWAYS.map((cw) => (
                    <button
                      key={cw.id}
                      type="button"
                      title={cw.name}
                      onClick={() => {
                        playFoley('tap');
                        setSelectedColorId(cw.id);
                      }}
                      className={`h-7 w-7 rounded-full border-2 shadow transition ${
                        selectedColorId === cw.id
                          ? 'scale-110 border-[#18181B] ring-2 ring-white'
                          : 'border-white/80 hover:scale-105'
                      }`}
                      style={{ backgroundColor: cw.hex }}
                    />
                  ))}
                  <span className="mt-1 text-center text-[9px] font-black text-black/55">
                    {activeColor.name}
                  </span>
                </div>

                {/* Drag area for 360° rotation */}
                <div
                  onPointerDown={onTurnStart}
                  onPointerMove={onTurnMove}
                  onPointerUp={onTurnEnd}
                  onPointerCancel={onTurnEnd}
                  className="touch-none-drag flex w-56 cursor-grab items-center justify-center active:cursor-grabbing sm:w-64"
                >
                  <motion.div
                    animate={{ scale: SIZE_SPECS[selectedSize].scale }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    className="w-full"
                  >
                    <GarmentSVG
                      category={modalItem.category}
                      colorway={activeColor}
                      angleDeg={angleDeg}
                    />
                  </motion.div>
                </div>

                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 text-[11px] font-bold text-[#18181B] shadow-sm">
                  <Rotate3d className="h-3.5 w-3.5" />
                  {viewLabel}
                </div>
              </div>

              {/* Right: Details + S..3XL Measurements + Bag Button */}
              <div className="flex flex-col justify-between overflow-y-auto p-6 md:col-span-6 md:p-8">
                <div>
                  <span dir="ltr" className="inline-block font-mono text-xs font-bold text-black/45">{modalItem.code}</span>
                  <h2 className="mt-1 font-display text-2xl font-black">{modalItem.name}</h2>
                  <div className="mt-1 font-display text-xl font-black tabular-nums" style={{ color: '#2563EB' }}>
                    {formatIQD(modalItem.price)}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#5E554D]">{modalItem.fabric}</p>

                  {/* Size Selector: S, M, L, XL, 2XL, 3XL */}
                  <div className="mt-6">
                    <div className="mb-2 flex items-center justify-between text-xs font-bold">
                      <span>القياس (S → 3XL)</span>
                      <span className="text-black/55">
                        الصدر {SIZE_SPECS[selectedSize].chest} · الطول {SIZE_SPECS[selectedSize].length}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {SIZES.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            playFoley('tap');
                            setSelectedSize(sz);
                          }}
                          className={`rounded-full border py-2.5 text-xs font-black transition ${
                            selectedSize === sz
                              ? 'border-[#18181B] bg-[#18181B] text-white shadow'
                              : 'border-black/15 bg-white text-[#18181B] hover:border-black/40'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4">
                  <button
                    type="button"
                    onClick={handleAddBag}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-black text-white shadow-xl transition active:scale-[0.98] ${
                      addingState === 'done'
                        ? 'bg-emerald-600'
                        : addingState === 'adding'
                          ? 'bg-zinc-500'
                          : 'bg-[#18181B] hover:bg-black'
                    }`}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {addingState === 'adding'
                      ? 'جاري الإضافة...'
                      : addingState === 'done'
                        ? 'تمت الإضافة للسلة ✓'
                        : `أضف للحقيبة — ${formatIQD(modalItem.price)}`}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
