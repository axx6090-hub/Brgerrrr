import { useEffect, useRef } from "react";
import { Cookie, X } from "lucide-react";
import { useAppStore } from "./store";
import { rememberSound } from "./preferences";

export function CookieNotice(){
  const ref=useRef<HTMLDialogElement>(null);
  const open=useAppStore(s=>s.cookieOpen);
  const close=()=>useAppStore.setState({cookieOpen:false});
  useEffect(()=>{
    const dialog=ref.current!;
    if(open) dialog.showModal();
    else dialog.close();
  },[open]);
  function choose(accept:boolean){
    rememberSound(accept ? useAppStore.getState().soundEnabled : undefined);
    close();
  }
  return <dialog ref={ref} aria-labelledby="cookie-heading" aria-describedby="cookie-info"
    onCancel={()=>choose(false)}
    className="m-auto w-[min(90vw,370px)] rounded-[26px] bg-white p-6 text-right text-[#211711] shadow-xl backdrop:bg-black/40">
    <div className="flex items-center justify-between">
      <Cookie className="text-amber-700" size={32}/>
      <button type="button" className="grid size-11 place-items-center rounded-full bg-stone-100" aria-label="متابعة بدون حفظ التفضيلات" onClick={()=>choose(false)}><X size={19}/></button>
    </div>
    <h2 id="cookie-heading" className="my-3 text-xl font-black">ملفات تعريف الارتباط</h2>
    <p id="cookie-info" className="text-sm leading-7 text-stone-700">نستخدم ملف كوكيز واحد حتى نتذكّر اختيارك للصوت والاهتزاز لمدة ١٨٠ يوم. تگدر تغلق النافذة من × وتكمل بدون حفظ، أو تغيّر موافقتك من القائمة.</p>
    <button className="mt-5 w-full rounded-full bg-[#211711] py-3 font-black text-white" onClick={()=>choose(true)}>موافق</button>
  </dialog>
}
