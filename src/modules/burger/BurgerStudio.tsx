import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Flame, Plus, Sparkles, SlidersHorizontal } from 'lucide-react';
import {
  FIXED_BURGERS,
  HERO_TEN_GRAPHICS,
  INGREDIENT_MAP,
  calcBurgerPrice,
  type FixedBurgerPreset,
} from './data';
import { BurgerStage3D } from './BurgerStage3D';
import { IngredientThumb } from './BurgerVisuals';
import { BurgerBuilder, makeLayerUid, type BurgerLayerEntry } from './BurgerBuilder';
import { formatIQD } from '../../shared/pricing';
import { useAppStore } from '../../shared/store';
import { playFoley } from '../../shared/foley';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function BurgerStudio() {
  const scope = useRef<HTMLDivElement>(null);
  const addToCart = useAppStore((s) => s.addToCart);

  const [bunId, setBunId] = useState('bun-brioche');
  const [layers, setLayers] = useState<BurgerLayerEntry[]>([
    { uid: 'init-1', id: 'veg-lettuce' },
    { uid: 'init-2', id: 'patty-iraqi' },
    { uid: 'init-3', id: 'cheese-cheddar' },
    { uid: 'init-4', id: 'sauce-dynamite' },
    { uid: 'init-5', id: 'veg-jalapeno' },
  ]);
  const [heroExploded, setHeroExploded] = useState(true);

  // GSAP SplitText-safe Arabic reveal (words only, NEVER chars!)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.hero-word', {
          y: 36,
          opacity: 0,
          duration: 0.75,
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

  const handleSurprise = () => {
    const buns = ['bun-brioche', 'bun-pretzel', 'bun-sesame', 'bun-potato'];
    const proteins = ['patty-iraqi', 'patty-crispy', 'patty-smash'];
    const cheeses = ['cheese-cheddar', 'cheese-american', 'cheese-swiss'];
    const sauces = ['sauce-dynamite', 'sauce-truffle', 'sauce-bbq', 'sauce-cheddar'];
    const veggies = ['veg-lettuce', 'veg-jalapeno', 'veg-rings', 'veg-onion', 'veg-avocado', 'veg-egg'];
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    setBunId(pick(buns));
    setLayers([
      { uid: makeLayerUid('v1'), id: pick(veggies) },
      { uid: makeLayerUid('p1'), id: pick(proteins) },
      { uid: makeLayerUid('c1'), id: pick(cheeses) },
      { uid: makeLayerUid('p2'), id: pick(proteins) },
      { uid: makeLayerUid('s1'), id: pick(sauces) },
      { uid: makeLayerUid('v2'), id: pick(veggies) },
    ]);
  };

  return (
    <div ref={scope} className="pb-10">
      {/* === HERO: "اصنع بنفسك" + LIVE 3D BURGER + 10 ANIMATED GRAPHICS BESIDE IT === */}
      <section className="relative overflow-hidden px-4 pb-12 pt-24 md:px-8 md:pt-28">
        <div
          className="pointer-events-none absolute -top-28 left-1/2 h-[520px] w-[780px] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(240,156,40,0.45), rgba(217,56,30,0.18), transparent 70%)' }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-12">
          {/* Column 1: "اصنع بنفسك" Hero Pitch */}
          <div className="text-center lg:col-span-4 lg:text-right">
            <div className="hero-word inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-3.5 py-1.5 text-xs font-extrabold shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              6 برجر ثابتة · + اصنع بنفسك 3D
            </div>

            <h1 className="hero-word mt-4 font-display text-[clamp(2.3rem,5vw,3.9rem)] font-black leading-[1.3] tracking-tight text-[#161210]">
              اصنع بنفسك
              <span className="mt-1 block" style={{ color: 'var(--accent)' }}>
                برجرك الطاير!
              </span>
            </h1>

            <p className="hero-word mt-4 text-sm leading-relaxed text-[#5E554D] md:text-base">
              اختار من 6 برجر جاهزة ثابتة بالمنيو، أو اصعد للطبقات واسحب اللحم والجبن والصلصات بإيدك وشوف البرجر يفتر ويترتب قدامك ثلاثي الأبعاد.
            </p>

            <div className="hero-word mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <button
                type="button"
                onClick={scrollToBuilder}
                className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-black text-white shadow-xl transition hover:brightness-110 active:scale-95"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                ابدأ صمّم برجرك
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  playFoley('pop');
                  setHeroExploded((v) => !v);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-5 py-3.5 text-xs font-extrabold text-[#161210] transition hover:border-black/40"
              >
                <Flame className="h-4 w-4" style={{ color: 'var(--accent-2)' }} />
                {heroExploded ? 'جمّع العرض' : 'فك الطبقات'}
              </button>
            </div>
          </div>

          {/* Column 2: LIVE 3D BURGER RIGHT BESIDE "اصنع بنفسك" */}
          <div className="relative flex flex-col items-center lg:col-span-4">
            <BurgerStage3D
              bunId={bunId}
              layers={layers}
              exploded={heroExploded}
              className="w-full"
            />
            <span className="mt-5 rounded-full bg-black/5 px-3.5 py-1.5 text-[11px] font-bold text-black/55">
              مرّر أصبعك أو الماوس لتدوير البرجر 3D
            </span>
          </div>

          {/* Column 3: 10 ANIMATED GRAPHIC DISCS ("وعشرة رسوم بصفها") */}
          <div className="min-w-0 lg:col-span-4">
            <div className="mb-3 flex items-center justify-between text-xs font-bold text-black/55">
              <span>10 رسوم تفاعلية — اضغط أي وحدة تضيفها</span>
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
                    setHeroExploded(true);
                  }}
                  style={{
                    animationDelay: `${idx * 0.25}s`,
                    ['--tilt' as string]: `${(idx % 2 === 0 ? -1 : 1) * 2}deg`,
                  }}
                  className="animate-float-slow group flex h-full min-h-[76px] flex-col items-center justify-center gap-1 rounded-2xl border border-black/10 bg-white/95 p-2 shadow-sm transition hover:scale-105 hover:border-[#D9381E]/50 hover:shadow-md lg:min-h-[56px] lg:flex-row lg:justify-start lg:gap-2.5 lg:px-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF6F0]">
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

      {/* === 6 FIXED SIGNATURE BURGERS MENU ("ست برجر ثابتة") === */}
      <section id="fixed-burgers-menu" className="px-4 py-10 md:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-extrabold" style={{ color: 'var(--accent)' }}>
                المنيو الثابت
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

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FIXED_BURGERS.map((burger) => {
              const price = calcBurgerPrice(burger.bunId, burger.layers);
              return (
                <article
                  key={burger.id}
                  className="fixed-burger-card group flex flex-col justify-between overflow-hidden rounded-[1.75rem] border border-black/10 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-extrabold">
                      <span
                        className="rounded-full px-3 py-1 text-white"
                        style={{ backgroundColor: burger.badge === 'حار' ? '#DC2626' : '#161210' }}
                      >
                        {burger.badge}
                      </span>
                      <span className="text-black/45">{burger.calories}</span>
                    </div>

                    <div className="studio-grain my-3 flex min-h-[196px] items-center justify-center rounded-2xl bg-[#FAF6F0] px-3 py-5">
                      <BurgerStage3D
                        bunId={burger.bunId}
                        layers={burger.layers.map((id, idx) => ({ uid: `${burger.id}-${idx}`, id }))}
                        compact
                        sealed
                        interactiveTilt={false}
                      />
                    </div>

                    <h3 className="font-display text-lg font-black">{burger.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5E554D]">{burger.tagline}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/10 pt-4">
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
                        className="inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[11px] font-black text-white shadow transition hover:brightness-110 active:scale-95"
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

      {/* === FULL INTERACTIVE DRAG & TAP BUILDER === */}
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
    </div>
  );
}
