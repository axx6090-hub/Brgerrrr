import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { ArrowDown, Flame, Plus, Sparkles, SlidersHorizontal } from 'lucide-react';
import {
  FIXED_BURGERS,
  HERO_TEN_GRAPHICS,
  INGREDIENT_MAP,
  calcBurgerPrice,
  type FixedBurgerPreset,
} from './data';
import { IngredientThumb } from './BurgerVisuals';
import { BurgerBuilder, makeLayerUid, type BurgerLayerEntry } from './BurgerBuilder';
import { SteamEffect } from '../../shared/SteamEffect';
import { formatIQD } from '../../shared/pricing';
import { useAppStore } from '../../shared/store';
import { playFoley } from '../../shared/foley';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function BurgerStudio() {
  const scope = useRef<HTMLDivElement>(null);
  const heroTiltRef = useRef<HTMLDivElement>(null);
  const addToCart = useAppStore((s) => s.addToCart);

  const [bunId, setBunId] = useState('bun-brioche');
  const [layers, setLayers] = useState<BurgerLayerEntry[]>([
    { uid: 'init-1', id: 'veg-rings' },
    { uid: 'init-2', id: 'patty-iraqi' },
    { uid: 'init-3', id: 'cheese-cheddar' },
    { uid: 'init-4', id: 'sauce-dynamite' },
    { uid: 'init-5', id: 'veg-jalapeno' },
    { uid: 'init-6', id: 'veg-tomato' },
    { uid: 'init-7', id: 'veg-lettuce' },
  ]);
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.hero-word', {
          y: 30,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
        });
        gsap.from('.fixed-burger-card', {
          y: 26,
          opacity: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power2.out',
          immediateRender: false,
          scrollTrigger: {
            trigger: '#fixed-burgers-menu',
            start: 'top 92%',
            once: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope }
  );

  const scrollToBuilder = () => {
    playFoley('pop');
    document.getElementById('burger-builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const loadPresetIntoBuilder = (preset: FixedBurgerPreset) => {
    playFoley('pop');
    setBunId(preset.bunId);
    setLayers(preset.layers.map((id) => ({ uid: makeLayerUid(id), id })));
    scrollToBuilder();
  };

  const handleQuickAddPreset = (preset: FixedBurgerPreset, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    playFoley('slam');
    const price = calcBurgerPrice(preset.bunId, preset.layers);
    addToCart(
      {
        id: preset.id,
        studio: 'burger',
        title: preset.name,
        summary: preset.tagline,
        unitPrice: price,
        accentColor: '#D9381E',
        badgeText: 'برجر',
      },
      1,
      { x: rect.left + rect.width / 2, y: rect.top }
    );
  };

  const handleAddMandi = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    playFoley('slam');
    addToCart(
      {
        id: 'feast-mandi',
        studio: 'burger',
        title: 'صينية المندي المدخّن الملكية',
        summary: 'لحم ضاني + دجاج محمّر + رز زعفران + مكسرات + دقوس ولبن',
        unitPrice: 28000,
        accentColor: '#B86E1D',
        badgeText: 'مندي',
      },
      1,
      { x: rect.left + rect.width / 2, y: rect.top }
    );
  };

  const handleSurprise = () => {
    const buns = ['bun-brioche', 'bun-pretzel', 'bun-sesame', 'bun-potato'];
    const proteins = ['patty-iraqi', 'patty-crispy', 'patty-smash'];
    const cheeses = ['cheese-cheddar', 'cheese-american', 'cheese-swiss'];
    const sauces = ['sauce-dynamite', 'sauce-truffle', 'sauce-bbq', 'sauce-cheddar'];
    const veggies = ['veg-lettuce', 'veg-jalapeno', 'veg-rings', 'veg-onion', 'veg-tomato'];
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    setBunId(pick(buns));
    setLayers([
      { uid: makeLayerUid('v1'), id: pick(veggies) },
      { uid: makeLayerUid('p1'), id: pick(proteins) },
      { uid: makeLayerUid('c1'), id: pick(cheeses) },
      { uid: makeLayerUid('s1'), id: pick(sauces) },
      { uid: makeLayerUid('v2'), id: pick(veggies) },
    ]);
  };

  const onHeroMove = (e: React.PointerEvent) => {
    if (!heroTiltRef.current) return;
    const rect = heroTiltRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({ rx: -ny * 10, ry: nx * 14 });
  };

  return (
    <div ref={scope} className="pb-10">
      {/* === HERO: "اصنع بنفسك" + 100% REAL EXPLODED STEAMING BURGER PHOTO + 10 REAL PHOTO CHIPS === */}
      <section className="relative overflow-hidden bg-[#EFE9DE] px-4 pb-12 pt-24 md:px-8 md:pt-28">
        <div
          className="pointer-events-none absolute -top-28 left-1/2 h-[520px] w-[780px] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(240,156,40,0.42), rgba(217,56,30,0.16), transparent 70%)' }}
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-12">
          {/* Column 1: "اصنع بنفسك" */}
          <div className="text-center lg:col-span-4 lg:text-right">
            <div className="hero-word inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/85 px-3.5 py-1.5 text-xs font-extrabold shadow-sm">
              <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              6 برجر حقيقية · + اصنع بنفسك 3D
            </div>

            <h1 className="hero-word mt-4 font-display text-[clamp(2.3rem,5vw,3.9rem)] font-black leading-[1.3] tracking-tight text-[#161210]">
              اصنع بنفسك
              <span className="mt-1 block" style={{ color: 'var(--accent)' }}>
                برجرك الطاير!
              </span>
            </h1>

            <p className="hero-word mt-4 text-sm leading-relaxed text-[#5E554D] md:text-base">
              تصوير استوديو حقيقي 100% وبخار ساخن يطلع من اللحم المشوي. اختار من 6 برجر ثابتة، أو اسحب المكونات وصمّم برجرك بيدك!
            </p>

            <div className="hero-word mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <button
                type="button"
                onClick={scrollToBuilder}
                className="btn-shimmer inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-black text-white shadow-xl transition hover:brightness-110 active:scale-95"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                ابدأ صمّم برجرك
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  playFoley('tap');
                  document.getElementById('fixed-burgers-menu')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-5 py-3.5 text-xs font-extrabold text-[#161210] transition hover:border-black/40"
              >
                <Flame className="h-4 w-4" style={{ color: 'var(--accent-2)' }} />
                المنيو الثابت (6)
              </button>
            </div>
          </div>

          {/* Column 2: 100% REAL EXPLODED STEAMING BURGER PHOTO */}
          <div
            ref={heroTiltRef}
            onPointerMove={onHeroMove}
            onPointerLeave={() => setHeroTilt({ rx: 0, ry: 0 })}
            className="perspective-stage relative flex flex-col items-center lg:col-span-4"
          >
            <motion.div
              animate={{ rotateX: heroTilt.rx, rotateY: heroTilt.ry }}
              transition={{ type: 'spring', stiffness: 150, damping: 20 }}
              className="relative w-full max-w-[360px] overflow-hidden rounded-[2rem] shadow-[0_32px_70px_-28px_rgba(22,18,16,0.48)]"
            >
              <img
                src="./assets/burger-hero.jpg"
                alt="برجر بغداد ثلاثي الأبعاد مع بخار ساخن"
                className="block aspect-[3/4] w-full object-cover"
              />
              <SteamEffect intensity="heavy" />
            </motion.div>
            <span className="mt-4 rounded-full bg-black/5 px-3.5 py-1.5 text-[11px] font-bold text-black/55">
              حرّك أصبعك أو الماوس لتدوير الصورة 3D
            </span>
          </div>

          {/* Column 3: 10 REAL PHOTOGRAPHIC INGREDIENT CHIPS */}
          <div className="min-w-0 lg:col-span-4">
            <div className="mb-3 flex items-center justify-between text-xs font-bold text-black/55">
              <span>10 مكونات حقيقية — اضغط لإضافتها</span>
              <span dir="ltr" className="font-mono text-[10px]">10 / 10</span>
            </div>
            <div className="grid grid-cols-5 gap-2 lg:grid-cols-2">
              {HERO_TEN_GRAPHICS.map((g, idx) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    const meta = INGREDIENT_MAP.get(g.ingId);
                    if (!meta) return;
                    if (meta.category === 'bun') {
                      setBunId(meta.id);
                    } else {
                      setLayers((prev) => [...prev, { uid: makeLayerUid(meta.id), id: meta.id }]);
                    }
                    playFoley('drop');
                    scrollToBuilder();
                  }}
                  style={{
                    animationDelay: `${idx * 0.28}s`,
                    ['--tilt' as string]: `${(idx % 2 === 0 ? -1 : 1) * 1.6}deg`,
                  }}
                  className="animate-float-slow group flex h-full min-h-[82px] flex-col items-center justify-center gap-1 rounded-2xl border border-black/10 bg-white/95 p-1.5 shadow-sm transition hover:scale-105 hover:border-[#D9381E]/50 hover:shadow-md lg:min-h-[60px] lg:flex-row lg:justify-start lg:gap-2.5 lg:px-2.5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#EFE9DE]">
                    <IngredientThumb id={g.ingId} />
                  </div>
                  <span className="line-clamp-2 text-center text-[9.5px] font-extrabold leading-tight text-[#161210] lg:text-right lg:text-xs">
                    {g.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* === MAGIC UI-INSPIRED INFINITE MARQUEE RIBBON === */}
      <div className="marquee-mask overflow-hidden border-y border-black/10 bg-[#161210] py-3.5 text-white">
        <div className="animate-magic-marquee items-center gap-8 text-xs font-extrabold tracking-wide md:text-sm">
          {[
            'لحم عراقي 100% مشوي على الفحم',
            'بخار حي يتحرك قدامك',
            '6 برجر ثابتة بتوقيع الشيف',
            'سُفرة مندي ومنسف ودجاج مدخّن',
            'بيتزا فرن الحجر الإيطالي',
            'هوديات ثقيلة 470gsm تدور 360°',
            'سعر موحّد شفاف بالدينار العراقي',
            'لحم عراقي 100% مشوي على الفحم',
            'بخار حي يتحرك قدامك',
            '6 برجر ثابتة بتوقيع الشيف',
            'سُفرة مندي ومنسف ودجاج مدخّن',
            'بيتزا فرن الحجر الإيطالي',
            'هوديات ثقيلة 470gsm تدور 360°',
            'سعر موحّد شفاف بالدينار العراقي',
          ].map((text, idx) => (
            <span key={idx} className="inline-flex shrink-0 items-center gap-3 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* === 6 FIXED SIGNATURE BURGERS MENU (100% REAL STUDIO PHOTOGRAPHY + STEAM!) === */}
      <section id="fixed-burgers-menu" className="px-4 py-12 md:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-extrabold" style={{ color: 'var(--accent)' }}>
                تصوير حقيقي 100% · ساخن على الفحم
              </div>
              <h2 className="mt-1 font-display text-3xl font-black md:text-4xl">
                6 برجر ثابتة بتوقيع الشيف
              </h2>
            </div>
            <button
              type="button"
              onClick={scrollToBuilder}
              className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-extrabold transition hover:border-black/40"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              لو تحب تصنع برجرك الخاص
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FIXED_BURGERS.map((burger) => {
              const price = calcBurgerPrice(burger.bunId, burger.layers);
              return (
                <article
                  key={burger.id}
                  className="fixed-burger-card group flex flex-col justify-between overflow-hidden rounded-[1.85rem] border border-black/10 bg-white shadow-sm transition hover:-translate-y-1.5 hover:shadow-2xl"
                >
                  <div>
                    {/* REAL STUDIO PHOTO + LIVE STEAM */}
                    <div className="relative overflow-hidden bg-[#EFE9DE]">
                      <div className="absolute right-3.5 top-3.5 z-20 flex items-center gap-2 text-[11px] font-extrabold">
                        <span
                          className="rounded-full px-3 py-1 text-white shadow"
                          style={{ backgroundColor: burger.badge === 'حار' ? '#DC2626' : '#161210' }}
                        >
                          {burger.badge}
                        </span>
                      </div>
                      <span className="absolute left-3.5 top-3.5 z-20 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold text-[#161210] shadow-sm backdrop-blur">
                        {burger.calories}
                      </span>

                      <img
                        src={burger.photo}
                        alt={burger.name}
                        loading="lazy"
                        className="block aspect-square w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <SteamEffect intensity={burger.badge === 'صحي' ? 'soft' : 'medium'} />
                    </div>

                    <div className="px-5 pt-4">
                      <h3 className="font-display text-lg font-black">{burger.name}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#5E554D]">{burger.tagline}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/10 px-5 py-4">
                    <div className="font-display text-lg font-black tabular-nums">{formatIQD(price)}</div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => loadPresetIntoBuilder(burger)}
                        className="rounded-full border border-black/15 px-3 py-2 text-[11px] font-extrabold text-[#161210] transition hover:border-black/40"
                      >
                        عدّل عليه
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleQuickAddPreset(burger, e)}
                        className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-[11px] font-black text-white shadow transition hover:brightness-110 active:scale-95"
                        style={{ backgroundColor: 'var(--accent)' }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        أضف
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* === FULL INTERACTIVE REAL-PHOTO BUILDER === */}
      <BurgerBuilder
        bunId={bunId}
        layers={layers}
        onSetBun={setBunId}
        onAddLayer={(id) => setLayers((prev) => [...prev, { uid: makeLayerUid(id), id }])}
        onRemoveLastOf={(id) =>
          setLayers((prev) => {
            const idx = [...prev].map((x) => x.id).lastIndexOf(id);
            if (idx === -1) return prev;
            return prev.filter((_, i) => i !== idx);
          })
        }
        onReset={() => {
          setBunId('bun-brioche');
          setLayers([]);
        }}
        onSurprise={handleSurprise}
      />

      {/* === BONUS: STEAMING MANDI FEAST SHOWCASE ("صينية المندي بيها دخان" — Sufra style!) === */}
      <section className="px-4 pt-16 md:px-8">
        <div className="mx-auto grid max-w-6xl items-center gap-8 overflow-hidden rounded-[2.25rem] bg-[#161210] p-6 text-[#FAF6F0] shadow-2xl md:grid-cols-12 md:p-10">
          <div className="space-y-4 md:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3.5 py-1.5 text-xs font-extrabold text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              من سُفرة بغداد · حار ومدخّن
            </span>
            <h2 className="font-display text-3xl font-black leading-[1.28] md:text-4xl">
              صينية المندي المدخّن الملكية
            </h2>
            <p className="text-sm leading-relaxed text-white/70">
              لحم ضاني ذايب + دجاج مشوي محمّر فوق رز بسمتي بالزعفران، لوز وزبيب محمّص، ودقوس ولبن بارد — توصل ساخنة والدخان يطلع منها!
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="font-display text-2xl font-black text-amber-300 tabular-nums">
                {formatIQD(28000)}
              </div>
              <button
                type="button"
                onClick={handleAddMandi}
                className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm font-black text-[#161210] shadow-lg transition hover:bg-amber-400 active:scale-95"
              >
                <Plus className="h-4 w-4" />
                أضف الصينية للسلة
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[1.75rem] bg-[#EFE9DE] md:col-span-6">
            <img
              src="./assets/mandi-tray.jpg"
              alt="صينية مندي لحم ودجاج مدخنة ساخنة"
              loading="lazy"
              className="block aspect-square w-full object-cover"
            />
            <SteamEffect intensity="heavy" />
          </div>
        </div>
      </section>
    </div>
  );
}
