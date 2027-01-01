import { useState, useEffect } from "react";
import { sections } from "./sections";
import { AnimatePresence, motion } from "motion/react";
import { Volume2, VolumeX, X, ArrowLeft, Search } from "lucide-react";
import { useAppStore } from "./store";
import { STUDIO_THEMES, type StudioId } from "./types";
import { FIXED_BURGERS, JOE, recipe, menuPrice, type FixedBurgerPreset } from "../modules/burger/data";
import { formatIQD } from "./pricing";
import { playFoley } from "./foley";

const STUDIO_ITEMS: { id: StudioId; photo: string; badge: string }[] = [
  { id: "burger", photo: "sig-classic.jpg", badge: "الأكثر طلباً" },
  { id: "feast", photo: "studio/lamb.jpg", badge: "مدخّن" },
  { id: "apparel", photo: "hoodies/hoodie-cobalt.jpg", badge: "360°" },
  { id: "pizza", photo: "pizza-hero.jpg", badge: "يدور" },
  { id: "icecream", photo: "studio/fl-strawberry.png", badge: "عجلة ذكية" },
  {id:"azbari",photo:"azbari/milk1.webp",badge:"ميلك شيك"},
  {id:"dental",photo:"clinic/services/general.png",badge:"حجز"},
  {id:"cookies",photo:"cookies/melt8.webp",badge:"طازج"},
];

const presets=[...JOE,...FIXED_BURGERS];
const terms: Record<StudioId,string> = {
  burger: "بركر برغر برگر شاورما شاورمه صاج saj برجر بوكسات burger shawarma",
  pizza: "بيتزا بوكسات pizza",
  feast: "مندي منسف صينية رز تمن دجاج لحم mandi",
  cookies: "كوكيز حلو حلويات cookies",
  apparel: "ملابس فساتين هودي تيشيرت قميص clothes",
  dental: "مركز صحي عيادة اسنان حجز موعد دكتور طبيب dental",
  icecream: "ايس كريم مثلجات بوظة ice cream",
  azbari: "ازبري عصير شيك مشروبات milkshake",
};
function normalize(text:string){
  return text.toLowerCase().normalize("NFKD").replace(/[ـ\p{Mark}\s]/gu,"").replace(/ة/g,"ه");
}

export function DrawerMenu() {
  const [query,search]=useState("");
  const [install, setInstall] = useState<Event & { prompt(): Promise<void> }>();
  useEffect(() => {
    function available(event:Event) {
      event.preventDefault();
      setInstall(event as Event & { prompt(): Promise<void> });
    }
    function installed() { setInstall(undefined); }
    window.addEventListener("beforeinstallprompt", available);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", available);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);
  const open = useAppStore((s) => s.drawerOpen);
  const setOpen = useAppStore((s) => s.setDrawerOpen);
  const activeStudio = useAppStore((s) => s.activeStudio);
  const setStudio = useAppStore((s) => s.setStudio);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const toggleSound = useAppStore((s) => s.toggleSound);

  useEffect(()=>{if(!open) search("")},[open]);
  const words=query.trim().split(/\s+/).map(normalize);
  const results=STUDIO_ITEMS.filter(({id})=>{
    const theme=STUDIO_THEMES[id];
    const text=normalize([theme.nameAr,theme.subtitleAr,terms[id]].join(" "));
    return sections.includes(id) && words.every(word=>text.includes(word) || (word.startsWith("ال") && word.length>2 && text.includes(word.slice(2))));
  });
  const wrap = words.some(w=>w.includes("شاورم") || w==="shawarma") ? "shawarma"
    : words.some(w=>w.includes("صاج") || w==="saj") ? "saj" : undefined;
  const products = query.trim() && sections.includes("burger") && !wrap ? presets.filter(item=>{
    const text=normalize(item.name+" "+item.badge+" "+recipe(item.bunId,item.layers));
    return words.every(word=>text.includes(word.replace(/بر[گكغ]ر/g,"برجر")));
  }) : [];
  function addProduct(item:FixedBurgerPreset){
    const store=useAppStore.getState();
    store.addToCart({id:item.id,studio:"burger",title:item.name,summary:recipe(item.bunId,item.layers),
      unitPrice:menuPrice(item),accentColor:"#D9381E",badgeText:"برجر"},1);
    setOpen(false);
    store.setCartOpen(true);
  }
  const pickStudio = (id: StudioId) => {
    playFoley("pop");
    setStudio(id,id==="burger"?wrap:undefined);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          />

          <motion.aside
            data-lenis-prevent
            role="dialog"
            aria-label="قائمة الأقسام"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            className="fixed overflow-y-auto inset-y-0 right-0 z-50 flex w-[min(92vw,390px)] flex-col justify-between bg-[#14110F] p-6 text-[#FAF6F0] shadow-2xl"
          >
            <div>
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <div className="font-display text-2xl font-black tracking-tight">
                    أيمن كرافت
                  </div>
                  <div className="text-xs text-white/60">
                    معرض المشاريع
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="إغلاق القائمة"
                  onClick={() => {
                    playFoley("tap");
                    setOpen(false);
                  }}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 transition hover:bg-white/15"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mb-4 flex items-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-3 focus-within:border-amber-300">
                <Search size={19} className="shrink-0 text-amber-300"/>
                <input value={query} onChange={e=>search(e.target.value)}
                  aria-label="ابحث في المشاريع" placeholder="ابحث عن قسم، برگر أو خدمة"
                  className="w-full min-w-0 bg-transparent py-3 text-base outline-none placeholder:text-white/60"
                  enterKeyHint="search" onKeyDown={e=>{
                    if(e.key==="Enter" && query.trim() && results.length===1) pickStudio(results[0].id);
                    if(e.key==="Escape") search("");
                  }}/>
                {query && <button aria-label="مسح البحث" className="p-2" onClick={()=>search("")}><X size={18}/></button>}
              </div>
              {results.length===0 && !products.length && <p role="status" className="py-5 text-sm">ما لقينا نتيجة. جرّب كلمة ثانية.</p>}

              {install && <button className="mb-4 w-full rounded-full bg-amber-300 p-3 font-bold text-black"
                onClick={() => { void install.prompt(); setInstall(undefined); }}>
                ثبّت أيمن كرافت
              </button>}
              <nav className="space-y-2.5">
                {results.map(
                  (entry, idx) => {
                    const theme = STUDIO_THEMES[entry.id];

                    const wrapName = entry.id==="burger" && wrap ? (wrap==="saj"?"صاج":"شاورما") : "";
                    const active = activeStudio === entry.id;
                    return (
                      <motion.button
                        key={entry.id}
                        data-section={entry.id}
                        type="button"
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: query ? 0 : idx * 0.025 }}
                        onClick={() => pickStudio(entry.id)}
                        className={`group flex w-full items-center gap-4 rounded-2xl border p-4 text-right transition ${
                          active
                            ? "border-white/30 bg-white text-[#14110F] shadow-xl"
                            : "border-white/10 bg-white/[0.04] text-white hover:border-white/25 hover:bg-white/[0.09]"
                        }`}
                      >
                        <span
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105"
                          style={{
                            backgroundColor: active
                              ? theme.accent
                              : "rgba(255,255,255,0.1)",
                            color: "#fff",
                          }}
                        >
                          <img
                            alt=""
                            className="w-full h-full rounded-xl bg-white object-cover"
                            src={"./assets/" + entry.photo}
                          />
                        </span>
                        <span className="flex-1">
                          <span className="flex items-center gap-2 font-ui text-base font-extrabold">
                            <span className="leading-snug">{wrapName || theme.nameAr}</span>
                            <span
                              className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                active
                                  ? "bg-[#14110F] text-white"
                                  : "bg-white/15 text-amber-300"
                              }`}
                            >
                              <bdi
                                dir={entry.id === "apparel" ? "ltr" : "auto"}
                              >
                                {entry.badge}
                              </bdi>
                            </span>
                          </span>
                          <span
                            className={`block text-xs ${active ? "text-[#5E554D]" : "text-white/60"}`}
                          >
                            {wrapName ? "اختار الحشوة والإضافات" : theme.subtitleAr}
                          </span>
                        </span>
                        <ArrowLeft
                          className={`h-4 w-4 transition-transform group-hover:-translate-x-1 ${
                            active ? "text-[#14110F]" : "text-white/40"
                          }`}
                        />
                      </motion.button>
                    );
                  },
                )}
              </nav>
              {!!products.length && <section aria-label="نتائج المنيو" className="mt-5">
                <h3 className="mb-2 text-sm font-bold text-amber-300">من المنيو · {products.length}</h3>
                {products.map(item=><div key={item.id} className="flex items-center gap-3 border-t border-white/10 py-3">
                  <img alt="" loading="lazy" className="size-16 shrink-0 rounded-xl object-cover" src={item.photo}/>
                  <div className="min-w-0 flex-1 text-sm">
                    <strong>{item.name}</strong>
                    <span className="block text-xs text-white/70">{formatIQD(menuPrice(item))}</span>
                    <details className="text-xs text-white/75"><summary className="cursor-pointer py-1">المكونات</summary>
                      {recipe(item.bunId,item.layers)}</details>
                  </div>
                  <button onClick={()=>addProduct(item)} aria-label={"أضف "+item.name+" للسلة"}
                    className="rounded-full bg-amber-300 px-3 py-2.5 text-xs font-bold text-stone-950">أضف +</button>
                </div>)}
              </section>}
            </div>

            <div className="space-y-3 border-t border-white/10 pt-5">
              <button className="w-full rounded-2xl border border-white/10 px-4 py-3 text-sm" onClick={()=>useAppStore.setState({drawerOpen:false,cookieOpen:true})}>إعدادات الكوكيز</button>
              <button
                type="button"
                onClick={() => {
                  toggleSound();
                  setTimeout(() => playFoley("tap"), 20);
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold transition hover:bg-white/10"
              >
                <span className="flex items-center gap-2.5">
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-white/50" />
                  )}
                  مؤثرات الصوت والاهتزاز
                </span>
                <span
                  className={`text-xs font-bold ${soundEnabled ? "text-emerald-400" : "text-white/40"}`}
                >
                  {soundEnabled ? "مفعّلة" : "صامت"}
                </span>
              </button>
              <div className="rounded-2xl bg-white/[0.04] px-4 py-3 text-[11px] leading-relaxed text-white/55">
                <a className="block py-3 text-center text-sm text-white" href="./?admin=1">إدارة الأسعار</a>
                <a className="block text-center text-sm text-white" href="https://wa.me/9647832882348?text=أهلاً%20أيمن،%20أريد%20أحچي%20عن%20مشروعي">احچي ويا أيمن عن مشروعك ←</a>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
