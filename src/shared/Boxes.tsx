import { rate } from "../catalog";
import { formatIQD } from "./pricing";
import { useState } from "react";
import { PackageOpen, ShoppingBag } from "lucide-react";
import { useAppStore } from "./store";
import { mealSides } from "./MealSides";
import { playFoley } from "./foley";
import "./boxes.css";

const boxes = {
  burger: {name:"بوكس البرگر", photo:"wrap-box", price:rate("box-burger"), count:2, food:"برگر لحم بالجبن × ٢، بطاطا، كاتشب وصوص جو"},
  shawarma: {name:"بوكس الشاورما", photo:"wrap-box", price:rate("box-shawarma"), count:2, food:"لفّتين شاورما دجاج مقطّعة، بطاطا، طرشي لفت، ثومية وصوص حار"},
  pizza: {name:"بوكس البيتزا", photo:"pepperoni-photo", price:rate("box-pizza"), count:2, food:"بيتزا ببروني ٨ قطع، بطاطا، صوص طماطة وثومية"},
  mixed: {name:"بوكس اللّمّة", photo:"pizza-box", price:rate("box-mixed"), count:4, food:"بيتزا خضار، ميني برگر لحم × ٢، شاورما دجاج مقطّعة، بطاطا، ثومية وصوص جو"},
};
type Kind = Exclude<keyof typeof boxes, "mixed">;
const drinks = mealSides.slice(0,3);

export function BoxShortcut({kind}:{kind:Kind}) {
  return <button type="button" className="box-shortcut" onClick={()=>{
    document.getElementById("boxes-"+kind)?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  }}><PackageOpen size={19}/>بوكسات {kind==="pizza"?"البيتزا":"الشاورما"} والمشكّل</button>;
}

export function Boxes({kind}:{kind:Kind}) {
  const add = useAppStore(s=>s.addToCart);
  return <section className="box-menu" id={"boxes-"+kind} aria-label="بوكسات المشاركة">
    {([kind,"mixed"] as const).map(id=><BoxCard key={id} id={id} add={add}/>)}
  </section>;
}

function BoxCard({id,add}:{id:keyof typeof boxes;add:ReturnType<typeof useAppStore.getState>["addToCart"]}) {
  const box=boxes[id];
  const [qty,set]=useState([0,0,0]);
  const chosen=drinks.flatMap((d,i)=>qty[i]?[d.name+" × "+qty[i]]:[]);
  const total=drinks.reduce((sum,d,i)=>sum+qty[i]*(d.id==="pepsi"?rate("burger-pepsi"):d.price),box.price);
  function adjust(i:number,delta:number) {
    playFoley(delta>0?"pop":"remove");
    set(prev=>prev.map((n,j)=>i===j?Math.min(6,Math.max(0,n+delta)):n));
  }
  return <article className="box-card">
    <figure className={"box-shot box-shot--"+box.photo}>
      <img src={id==="pizza" ? "./assets/boxes/pepperoni-1440.webp" : "./assets/boxes/"+box.photo+".jpg"}
        srcSet={id==="pizza" ? "./assets/boxes/pepperoni-1080.webp 1080w, ./assets/boxes/pepperoni-1440.webp 1440w, ./assets/boxes/pepperoni-2160.webp 2160w" : undefined}
        sizes={id==="pizza" ? "(max-width: 560px) 220vw, 1200px" : undefined}
        decoding="async" loading="lazy" alt={id==="pizza"?"بيتزا ببروني":box.name}/>
      <span>يكفي {box.count===2?"شخصين":"٤ أشخاص"}</span>
    </figure>
    <div className="box-info">
      <h2>{box.name}</h2>
      <p>{box.food}</p>
      {id === "pizza" && <a className="text-xs underline" href="./credits.html">مصدر الصورة التوضيحية</a>}
      <details>
        <summary>{chosen.length?chosen.join("، "):"تضيف مشروبات؟"}</summary>
        {drinks.map((d,i)=><div className="box-drink" key={d.id}>
          <img src={d.src} alt=""/><strong>{d.name}<small className="block">{formatIQD(d.id==="pepsi"?rate("burger-pepsi"):d.price)}</small></strong>
          <button aria-label={"زيادة "+d.name} disabled={qty[i]>=6} onClick={()=>adjust(i,1)}>+</button>
          <b>{qty[i]}</b>
          <button aria-label={"إنقاص "+d.name} disabled={!qty[i]} onClick={()=>adjust(i,-1)}>−</button>
        </div>)}
      </details>
      <button className="box-buy" onClick={e=>{
        playFoley("pop");
        const rect=e.currentTarget.getBoundingClientRect();
        add({studio:id==="pizza"?"pizza":"burger", id:"box-"+id+"-"+qty.join("-"),title:box.name,
          summary:[box.food,...chosen].join(" · "),unitPrice:total,accentColor:"#875007",badgeText:"بوكس"},1,{x:rect.left+rect.width/2,y:rect.top});
      }}><ShoppingBag size={18}/>أضف البوكس للسلة · {formatIQD(total)}</button>
    </div>
  </article>;
}
