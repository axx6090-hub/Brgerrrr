import { useState, useRef } from "react";
import { ArrowUpLeft, MoveHorizontal } from "lucide-react";
import "./clinic.css";

const services = [
 ["general","فحص الأسنان"],["cleaning","تنظيف الأسنان"],["whitening","تبييض الأسنان"],
 ["braces","تقويم الأسنان"],["implant","زراعة الأسنان"],["fillings","حشوات الأسنان"],
 ["crowns","تيجان الأسنان"],["root-canal","علاج العصب"],["dentures","أطقم الأسنان"],["extraction","خلع الأسنان"]
];
const base="./assets/clinic/";
export default function DentalStudio(){
 const detail=useRef<HTMLDialogElement>(null);
 const [[image,name],select]=useState(services[0]);
 const [angle,setAngle]=useState(0);
 const start=useRef(0);
 const step=(n:number)=>setAngle((n%16+16)%16);
 return <div className="clinic" dir="rtl">
  <section>
   <div className="tooth" onPointerDown={e=>{
     if(e.target!==e.currentTarget) return;
     start.current=e.clientX-angle*13;
     e.currentTarget.setPointerCapture(e.pointerId);
   }} onPointerMove={e=>{
     if(e.currentTarget.hasPointerCapture(e.pointerId)) step(Math.round((e.clientX-start.current)/13));
   }}>
    {Array.from({length:16},(_,i)=><img key={i} draggable={false} alt={i===angle?"مجسّم سنّ":""} style={{opacity:i===angle?1:0}} src={base+"tooth-3d/frame-"+String(i).padStart(2,"0")+".png"}/>)}
    <button onClick={()=>step(angle+1)}><MoveHorizontal size={18}/> اسحب أو اضغط لتدوير السنّ</button>
   </div>
   <div>
    <small>عيادة أسنان · نموذج تجريبي</small>
    <h1>موعدك لابتسامة <br/>أحلى</h1>
    <p>اختار الخدمة والوقت المناسب إلك بصفحة العيادة.</p>
    <a href="https://asnan-ten.vercel.app/#book">شوف المواعيد <ArrowUpLeft/></a>
   </div>
  </section>
  <h2>خدمات العيادة</h2>
  <div className="care">{services.map(([id,label])=><button key={id} onClick={()=>{select([id,label]);detail.current?.showModal()}} aria-haspopup="dialog">
   <img src={base+"services/"+id+".png"} alt="" loading="lazy"/>{label}<ArrowUpLeft size={16}/>
  </button>)}</div>
  <dialog ref={detail} aria-labelledby="care-name" onClick={e=>{if(e.target===e.currentTarget) detail.current?.close()}}>
    <article>
      <button aria-label="إغلاق" onClick={()=>detail.current?.close()}>×</button>
      <img src={base+"services/"+image+".png"} alt=""/>
      <h2 id="care-name">{name}</h2>
      <p>بصفحة الحجز، اختار «{name}» من الخدمات، وحدّد اليوم والوقت المتاح، بعدها كمّل بياناتك.</p>
      <a href="https://asnan-ten.vercel.app/#book">انتقل لحجز العيادة ←</a>
    </article>
  </dialog>
  <a className="visit" href="https://asnan-ten.vercel.app/">استكشف موقع العيادة الكامل ←</a>
 </div>
}


