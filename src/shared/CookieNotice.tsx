import { useEffect, useRef } from "react";
import { Cookie, X } from "lucide-react";
import { useAppStore } from "./store";
import { metricsURL, optedIn, setMetrics, rememberSound } from "./preferences";

export function CookieNotice(){
  const ref=useRef<HTMLDialogElement>(null);
  const metrics=useRef<HTMLInputElement>(null);
  const open=useAppStore(s=>s.cookieOpen);
  const close=()=>useAppStore.setState({cookieOpen:false});
  useEffect(()=>{
    const dialog=ref.current!;
    if(open) { if(metrics.current) metrics.current.checked=optedIn(); dialog.show(); }
    else dialog.close();
  },[open]);
  function choose(accept:boolean){
    rememberSound(accept ? useAppStore.getState().soundEnabled : undefined);
    if(metricsURL) setMetrics(accept && !!metrics.current?.checked);
    close();
  }
  return <dialog ref={ref} aria-labelledby="cookie-heading" aria-describedby="cookie-info"
    onCancel={()=>choose(false)}
    className="fixed inset-x-0 top-auto bottom-3 z-[80] mx-auto w-[min(94vw,410px)] rounded-2xl bg-white p-3 text-right text-[#211711] shadow-xl border border-black/10">
    <div className="flex gap-2 items-center">
      <Cookie size={20} className="shrink-0 text-amber-700"/>
      <div className="flex-1">
        <h2 id="cookie-heading" className="text-xs font-black">الكوكيز</h2>
        <p id="cookie-info" className="text-xs leading-5">نحفظ تفضيل الصوت والاهتزاز ١٨٠ يوم.</p>
      </div>
      <button className="rounded-full bg-[#211711] px-4 py-2 text-sm font-bold text-white" onClick={()=>choose(true)}>موافق</button>
      <button className="grid size-9 place-items-center" aria-label="متابعة بدون حفظ التفضيلات" onClick={()=>choose(false)}><X size={17}/></button>
    </div>
    {metricsURL && <label className="flex items-start gap-2 text-xs leading-5"><input ref={metrics} type="checkbox"/>أوافق اختيارياً على إرسال نوع الجهاز والشبكة والقسم والمدينة التقريبية وعنوان IP للأدمن لتحسين الأداء لمدة ٣٠ يوماً. يمكن إيقافها من القائمة.</label>}
  </dialog>
}
