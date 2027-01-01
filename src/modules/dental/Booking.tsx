import {useEffect,useState,useRef,type FormEvent} from "react";
import {CalendarDays,Clock,Phone,User,Stethoscope,ChevronLeft,ChevronRight} from "lucide-react";
import {endpoint} from "./endpoint";

const digits=(v:string)=>v.replace(/[٠-٩۰-۹]/g,n=>String(n.charCodeAt(0)%16));
const pad=(n:number)=>String(n).padStart(2,"0");
const iso=(d:Date)=>d.toISOString().slice(0,10);
const day=(date:string,n:number)=>iso(new Date(Date.parse(date)+n*86400000));
const weekday=(date:string)=>new Date(date).getUTCDay();
const wa="https://wa.me/9647832832348";
const defaults=["طب الأسنان العام","التنظيف والتلميع","حشوات الأسنان","تبييض الأسنان","معالجة قناة الجذر","تقويم الأسنان","زراعة الأسنان","استخراج سن","تيجان والجسور","أطقم الأسنان","طب أسنان الأطفال","علاج اللثة","أخرى"];
function Calendar({today,date,off,choose}:{today:string;date:string;off:number;choose:(v:string)=>void}){
 const [month,setMonth]=useState(date.slice(0,7));
 useEffect(()=>setMonth(date.slice(0,7)),[date]);
 const first=month+"-01";
 const last=day(today,60);
 const shift=(n:number)=>{
   const d=new Date(first);
   d.setUTCMonth(d.getUTCMonth()+n);
   return iso(d).slice(0,7);
 };
 return <div className="booking-month">
   <div><button type="button" aria-label="الشهر السابق" disabled={month<=today.slice(0,7)} onClick={()=>setMonth(shift(-1))}><ChevronRight/></button>
   <b>{new Date(first).toLocaleDateString("ar-IQ",{year:"numeric",month:"long",timeZone:"UTC"})}</b>
   <button type="button" aria-label="الشهر التالي" disabled={month>=last.slice(0,7)} onClick={()=>setMonth(shift(1))}><ChevronLeft/></button></div>
   <div>{["س","ح","ن","ث","ر","خ","ج"].map(x=><span key={x}>{x}</span>)}
   {Array.from({length:(weekday(first)+1)%7},(_,i)=><span key={i}/>)}
   {Array.from({length:Number(day(shift(1)+"-01",-1).slice(-2))},(_,i)=>{
     const d=month+"-"+pad(i+1);
     return <button key={d} type="button" aria-label={d} aria-pressed={date===d} disabled={d<=today||d>last||weekday(d)===off} onClick={()=>choose(d)}>{i+1}</button>
   })}</div>
 </div>
}

export default function Booking({service,select}:{service:string;select:(name:string)=>void}){
 const [today,setToday]=useState(()=>iso(new Date(Date.now()+10800000)));
 const [off,setOff]=useState(4);
 const [services,setServices]=useState(defaults);
 const [date,setDate]=useState("");
 const [slots,setSlots]=useState<string[]>([]);
 const [slot,pick]=useState("");
 const [status,setStatus]=useState("loading");
 const [error,message]=useState("");
 const [busy,lock]=useState(false);
 const [retry,reload]=useState(0);
 const [link,setLink]=useState("");
 const current=useRef(true);
 useEffect(()=>{
   current.current=true;
   return ()=>{current.current=false};
 },[]);
 function choose(d:string){
   setDate(d); pick("");setSlots([]);setStatus("loading");reload(n=>n+1);
 }
 useEffect(()=>{
   const controller=new AbortController();
   let active=true;
   const timer=setTimeout(()=>controller.abort(),18000);
   async function load(){
     const res=await fetch(endpoint+(date?"?route=slots&date="+date:"?route=init"),{signal:controller.signal,cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"});
     const result=await res.json();
     if(!active)return;
     const list=date?result:result.slots;
     if(!res.ok||!Array.isArray(list))throw Error();
     if(!date){
       if(!result.firstOpen || !result.local || !result.settings)throw Error();
       setToday(result.local.slice(0,10));setOff(Number(result.settings.off));
       if(result.settings.services?.length){
         setServices(result.settings.services);
         if(!result.settings.services.includes(service))select(result.settings.services[0]);
       }
       setDate(result.firstOpen);
     }
     setSlots(list.filter((s:string)=>s.startsWith((date||result.firstOpen)+"T")));
     setStatus("ready");
   }
   load().catch(()=>{if(active)setStatus("failed")}).finally(()=>clearTimeout(timer));
   return ()=>{active=false;clearTimeout(timer);controller.abort()};
   // choose increments retry for every explicit date change, including retries.
 },[retry]);
 async function submit(e:FormEvent<HTMLFormElement>){
   e.preventDefault();
   if(busy||link||!slots.includes(slot))return;
   const f=new FormData(e.currentTarget);
   const name=String(f.get("name")).trim(),phone=String(f.get("phone")),note=String(f.get("note")).trim();
   if(name.length<2)return message("اكتب الاسم الكامل");
   lock(true);message("");
   try{
     const res=await fetch(endpoint,{method:"POST",credentials:"omit",referrerPolicy:"no-referrer",body:JSON.stringify({route:"book",name,phone,service,slot,note}),signal:AbortSignal.timeout(35000)});
     const result=await res.json();
     if(!current.current)return;
     if(result.error){message(String(result.error));choose(date);return}
     if(!res.ok||result.booking?.slot!==slot)throw Error();
     const url=wa+"?text="+encodeURIComponent(["طلب تأكيد حجز عيادة الأسنان",name,phone,service,date+" "+slot.slice(11)+" بتوقيت بغداد",note].filter(Boolean).join("\n"));
     setLink(url);
     location.assign(url);
   }catch{
     message("تعذّر التحقق من تسجيل الحجز. راجع العيادة على واتساب قبل إعادة الطلب.");
     choose(date);
   }finally{lock(false)}
 }
 return <form id="book" onSubmit={submit}>
   <h2><img src="./assets/clinic/tooth-3d/frame-00.png" alt=""/>حجز موعد</h2>
   <fieldset disabled={busy||!!link}>
   <label><span><User/> الاسم الكامل</span><input name="name" required autoComplete="name" maxLength={55} minLength={2}/></label>
   <label><span><Phone/> رقم الموبايل</span><input name="phone" type="tel" dir="ltr" required autoComplete="tel" inputMode="numeric" pattern="07[0-9]{9}" placeholder="07XXXXXXXXX" maxLength={11} onInput={e=>e.currentTarget.value=digits(e.currentTarget.value).replace(/\D/g,"")}/></label>
   <label><span><Stethoscope/> الخدمة المطلوبة</span><select value={services.includes(service)?service:services[0]} onChange={e=>select(e.target.value)}>{services.map(s=><option key={s}>{s}</option>)}</select></label>
   <span><CalendarDays/> اليوم</span>
   {date&&<Calendar today={today} date={date} off={off} choose={choose}/>}
   <span><Clock/> الأوقات المتاحة بتوقيت بغداد</span>
   <div id="slots" aria-live="polite">
   {status==="loading"?"جارٍ تحميل المواعيد…":status==="failed"?<p>تعذّر تحميل المواعيد. <button type="button" onClick={()=>choose(date)}>إعادة المحاولة</button></p>:slots.length?slots.map(t=><button key={t} type="button" aria-pressed={slot===t} onClick={()=>pick(t)}>{t.slice(11,16)}</button>):"ماكو وقت متاح بهذا اليوم، اختار يوم ثاني."}
   </div>
   <label><span>ملاحظة (اختياري)</span><textarea maxLength={200} name="note"/></label>
   <p>بإرسال الطلب توافق على حفظ بيانات الحجز لدى العيادة. يفتح واتساب بعدها لتأكيد الموعد مع العيادة.</p>
   <button type="submit" disabled={!slot||busy}>{busy?"جارٍ تسجيل الطلب…":"إرسال طلب الحجز"}</button>
   </fieldset>
   {error&&<p role="alert">{error} <a href={wa}>تواصل مع العيادة</a></p>}
   {link&&<a href={link}>تم تسجيل الطلب، افتح واتساب للتأكيد</a>}
 </form>
}
