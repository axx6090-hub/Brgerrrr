import { sections } from "./sections";
import { useEffect, useState } from "react";
import { ArrowUp, Clock, ShieldCheck } from "lucide-react";
import { useLenis } from "lenis/react";
import { useAppStore } from "./store";
import { STUDIO_THEMES, type StudioId } from "./types";
import { playFoley } from "./foley";

export function SiteFooter() {
  const lenis = useLenis();
  const setStudio = useAppStore((s) => s.setStudio);
  const [baghdadTime, setBaghdadTime] = useState("");

  useEffect(() => {
    const update = () => {
      try {
        setBaghdadTime(
          new Intl.DateTimeFormat("ar-IQ", {
            timeZone: "Asia/Baghdad",
            hour: "2-digit",
            minute: "2-digit",
          }).format(new Date()),
        );
      } catch {
        setBaghdadTime("GMT+3");
      }
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  const jumpTo = (id: StudioId) => {
    playFoley("pop");
    setStudio(id);
  };

  return (
    <footer className="relative mt-20 overflow-hidden bg-[#14110F] px-5 pt-16 text-[#FAF6F0] md:px-10 md:pt-24">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-bold text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              تأكيد الطلب عبر واتساب
            </div>
            <h3 className="mt-4 font-display text-2xl font-black md:text-3xl">
              على ذوقك، من بغداد.
            </h3>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/60">
              جرّب الخيارات وشوف التفاصيل قبل ما تضيف اختياراتك للسلة.
            </p>
          </div>

          <div className="md:col-span-4">
            <div className="mb-3 font-mono text-[11px] text-white/45">
              [ الأقسام التفاعلية ]
            </div>
            <div className="grid grid-cols-2 gap-2">
              {sections.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => jumpTo(id)}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-right text-sm font-bold transition hover:border-white/30 hover:bg-white/10"
                >
                  {STUDIO_THEMES[id].shortAr}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 md:col-span-3 md:items-end">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white/80">
              <Clock className="h-3.5 w-3.5 text-amber-300" />
              بغداد {baghdadTime}
            </div>
            <button
              type="button"
              onClick={() => {
                playFoley("tap");
                lenis?.scrollTo(0, {
                  immediate: matchMedia("(prefers-reduced-motion: reduce)")
                    .matches,
                  duration: 1.1,
                });
              }}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-black text-[#14110F] transition hover:scale-105"
            >
              ارجع للبداية
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Giant Full-Width Wordmark (footer.design + Sufra signature finale!) */}
        <div className="select-none overflow-hidden py-8 text-center md:py-10">
          <div
            className="font-display text-[clamp(3.6rem,13vw,13rem)] font-black leading-[0.88] tracking-tight text-white/95"
            aria-hidden="true"
          >
            بغداد كرافت
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 text-[11px] text-white/45 sm:flex-row">
          <span>© 2026 بغداد كرافت</span>
          <span>الأسعار بالدينار العراقي</span>
        </div>
      </div>
    </footer>
  );
}
