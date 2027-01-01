import { conserveData } from "../../shared/preferences";
import { useMotionPreference } from "../../shared/useMotionPreference";
import { useState, useRef, useEffect } from "react";
import Booking from "./Booking";
import { ArrowUpLeft, MoveHorizontal } from "lucide-react";
import "./clinic.css";

const services = [
 ["general","طب الأسنان العام"],["cleaning","التنظيف والتلميع"],["whitening","تبييض الأسنان"],
 ["braces","تقويم الأسنان"],["implant","زراعة الأسنان"],["fillings","حشوات الأسنان"],
 ["crowns","تيجان والجسور"],["root-canal","معالجة قناة الجذر"],["dentures","أطقم الأسنان"],["extraction","استخراج سن"]
];
const base="./assets/clinic/";
export default function DentalStudio(){

 const [service,select]=useState("طب الأسنان العام");
 const [manual,setAngle]=useState(0);
 const [turn,setTurn]=useState(0);
 const [shown,show]=useState(0);
 const [lite]=useState(conserveData);
 const reduce=useMotionPreference();
 const scene=useRef<HTMLDivElement>(null);
 const angle=(manual+turn)%16;
 useEffect(()=>{
   const node=scene.current;
   if(!node) return;
   if(reduce){
     setTurn(0);
     node.style.removeProperty("--travel");
     return;
   }
   let frame=0;
   function update(){
     frame=0;
     if(!node) return;
     const progress=window.innerWidth>760
       ? Math.min(1,window.scrollY/740)
       : Math.min(1,Math.max(0,(69-node.getBoundingClientRect().top+window.innerHeight*.55)/(node.offsetHeight+window.innerHeight*.55)));
     setTurn(Math.round(progress*15));
     node.style.setProperty("--travel",String(progress));
   }
   function queue(){ if(!frame) frame=requestAnimationFrame(update); }
   update();
   window.addEventListener("scroll",queue,{passive:true});
   window.addEventListener("resize",queue);
   return ()=>{
     cancelAnimationFrame(frame);
     window.removeEventListener("scroll",queue);
     window.removeEventListener("resize",queue);
   };
 },[reduce]);
 const frames=useRef<(HTMLImageElement|null)[]>([]);
 useEffect(()=>{
   const img=frames.current[angle];
   if(img?.complete && img.naturalWidth) show(angle);
 },[angle]);
 const start=useRef(0);
 const step=(n:number)=>setAngle((n%16+16)%16);
 return <div className="clinic" dir="rtl">
  <div className="clinic-intro"><h1>احجز موعدك عند طبيب الأسنان</h1><p>املأ النموذج وسيتم تحويلك إلى واتساب لتأكيد الحجز مع العيادة.</p></div>
  <div className="clinic-grid">
  <Booking service={service} select={select}/>
  <section>
   <div className="tooth" ref={scene} onPointerDown={e=>{
     if(e.target!==e.currentTarget) return;
     start.current=e.clientX-manual*13;
     e.currentTarget.setPointerCapture(e.pointerId);
   }} onPointerMove={e=>{
     if(e.currentTarget.hasPointerCapture(e.pointerId)) step(Math.round((e.clientX-start.current)/13));
   }}>
    {Array.from({length:16},(_,i)=>{
      if(lite && i!==shown && i!==angle && i!==(angle+1)%16 && i!==(angle+15)%16) return null;
      return <img key={i} ref={el=>{frames.current[i]=el}}
        onLoad={()=>{if(i===angle) show(i)}}
        fetchPriority={i===angle?"high":"low"} draggable={false}
        alt={i===shown?"مجسّم سنّ":""} style={{opacity:i===shown?1:0}}
        src={base+"tooth-3d/frame-"+String(i).padStart(2,"0")+".png"}/>;
    })}
    <button onClick={()=>step(manual+1)}><MoveHorizontal size={18}/> مرّر أو اسحب لتدوير السنّ</button>
   </div>
   <div>
    <small>عيادة الدكتور بلال الشمري</small>
    <h2>ابتسامتك تبدأ من هنا</h2>
   </div>
  </section>
  </div>
  <h2>خدمات العيادة</h2>
  <div className="care">{services.map(([id,label])=><button key={id} onClick={()=>{select(label);document.getElementById("book")?.scrollIntoView()}}>
   <img src={base+"services/"+id+".png"} alt="" loading="lazy"/>{label}<ArrowUpLeft size={16}/>
  </button>)}</div>
 </div>
}
import "./book.css";
