import {useState} from "react";
import {menu,rate,connected,revision} from "./catalog";
const keys=Object.keys(menu) as (keyof typeof menu)[];
const format=(n:number)=>n.toLocaleString("en-US")+" د.ع";
export function Admin(){
 const [q,search]=useState("");
 const [group,select]=useState("");
 const [draft,set]=useState<Record<string,string>>({});
 const changed=keys.filter(k=>draft[k] && Number(draft[k])!==rate(k));
 const invalid=Object.values(draft).some(v=>v && (!/^\d+$/.test(v)||Number(v)>10000000));
 const body=JSON.stringify({revision:revision(),changes:Object.fromEntries(changed.map(k=>[k,Number(draft[k])]))});
 const url="https://github.com/axx6090-hub/Brgerrrr/issues/new?title=Catalog%20update&body="+encodeURIComponent(body);
 const rows=keys.filter(k=>(!group||menu[k].group===group)&&menu[k].name.includes(q.trim()));
 return <main dir="rtl" className="mx-auto max-w-xl px-4 py-6 text-stone-900">
 <a href="./" className="font-bold">→ رجوع للمتجر</a>
 <h1 className="mt-6 text-3xl font-black">إدارة الأسعار</h1>
 <p className="my-3 text-sm leading-7">الأسعار بالدينار العراقي. التعديلات علنية وتُنشر فقط بعد إنشاء الطلب بحساب المالك في GitHub. لا تكتب أي بيانات شخصية.</p>
 {connected?<p className="text-emerald-800">متصل · النسخة {revision()}</p>:<button onClick={()=>location.reload()}>تعذّر التحديث · اضغط لإعادة الاتصال</button>}
 <div className="sticky top-0 flex gap-2 bg-stone-100 py-3">
 <select aria-label="القسم" className="rounded-xl bg-white p-3" onChange={e=>select(e.target.value)}><option value="">كل الأقسام</option>{[...new Set(keys.map(k=>menu[k].group))].map(g=><option key={g}>{g}</option>)}</select>
 <input type="search" placeholder="ابحث عن صنف" className="min-w-0 flex-1 rounded-xl bg-white p-3" onChange={e=>search(e.target.value)}/></div>
 {!rows.length&&<p>ماكو صنف بهذا الاسم</p>}
 {rows.map(k=><label key={k} className="mb-2 flex items-center justify-between gap-2 rounded-2xl bg-white p-4">
 <span><small className="block text-stone-500">{menu[k].group}</small><b>{menu[k].name}</b><small className="block">{format(rate(k))}</small></span>
 <input inputMode="numeric" dir="ltr" placeholder={String(rate(k))} className="w-28 rounded-xl border border-stone-300 p-3 text-center focus:border-orange-600" value={draft[k]??""} onChange={e=>set({...draft,[k]:e.target.value.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632))})}/></label>)}
 <footer className="sticky bottom-0 rounded-2xl bg-stone-900 p-4 text-center text-white">
 {invalid?"اكتب رقماً صحيحاً من ٠ إلى ١٠ ملايين":url.length>1900?"قسّم التعديلات على دفعتين":connected&&changed.length?<a className="block rounded-xl bg-amber-400 p-3 font-bold text-black" href={url} target="_blank" rel="noopener noreferrer">راجع {changed.length} تعديل وأكّد عبر GitHub ↗</a>:"ماكو تعديلات جاهزة للنشر"}
 {changed.length>0&&<button className="mt-2 px-4" onClick={()=>set({})}>إلغاء التعديلات</button>}
 </footer></main>
}
