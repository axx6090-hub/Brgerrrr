import { useState, type CSSProperties } from "react";
import { formatIQD } from "./pricing";
import { playFoley } from "./foley";
import { useAppStore } from "./store";
import "./dessert-builder.css";

const toppings = [
  ["كاكاو", "cookies/topping-0.webp"],
  ["كيندر", "cookies/topping-1.webp"],
  ["حبوب شوكولاتة", "cookies/topping-2.webp"],
  ["بيضات شوكولاتة", "cookies/topping-3.webp"],
];

const milkColours = ["#e77992", "#875039", "#9ab955", "#e6a441", "#9175b2", "#b3bd73"];

export function DessertBuilder({kind, flavours}:{
  kind:"cookies"|"azbari";
  flavours:[string,string,string,string][];
}) {
  const cookie = kind === "cookies";
  const options = cookie ? toppings : flavours.map(([name,,,src])=>[name,src]);
  const [selected, setSelected] = useState<number[]>([]);
  const add = useAppStore(state=>state.addToCart);
  const price = cookie ? 3000 + selected.length * 750 : 6000 + Math.max(0, selected.length - 1) * 1000;
  const names = selected.map(index=>options[index][0]);
  return <section id={kind+"-builder"} className="dessert-builder">
    <h2>{cookie ? "اصنع كوكيزك بنفسك" : "اصنع الأزبري بنفسك"}</h2>
    <div className="dessert-preview" role="img"
      aria-label={names.length ? names.join("، ") : cookie ? "كوكيز سادة" : "گلاص فارغ"}>
      {cookie ? (
        <div className="cookie-scene">
          <img className="plain-cookie" src="./assets/cookies/layer-0.webp" alt="" />
          {selected.includes(0) && <div className="cookie-cocoa" />}
          {selected.filter(index=>index>0).map(index=>
            <img key={index} className={"cookie-layer cookie-layer-"+index}
              src={"./assets/cookies/layer-"+index+".webp"} alt="" />
          )}
        </div>
      ) : (
        <div className="shake-scene">
          <img src="./assets/azbari/empty-glass.webp" alt="" />
          <div className="shake-cavity">
            {[...selected].reverse().map(index=>
              <div className="shake-layer" key={index} style={{"--milk":milkColours[index]} as CSSProperties} />
            )}
          </div>
        </div>
      )}
    </div>
    <p>{cookie ? "اختار شنو تحط فوق الكوكيز" : "اختار حتى ٣ نكهات لنفس الكاسة"}</p>
    <div className="dessert-options">
      {options.map(([name,src], index)=><button type="button" key={name} aria-pressed={selected.includes(index)}
        disabled={!cookie && selected.length===3 && !selected.includes(index)}
        onClick={()=>{
          playFoley("tap");
          setSelected(list=>list.includes(index) ? list.filter(value=>value!==index) : [...list,index]);
        }}>
        <img src={"./assets/"+src} alt="" loading="lazy" />
        <span>{name}</span>
        {cookie && <small>+{formatIQD(750)}</small>}
      </button>)}
    </div>
    {!!names.length && <p aria-live="polite">{names.join(" · ")}</p>}
    <button className="reel-buy" disabled={!cookie && !selected.length} onClick={e=>{
      const rect=e.currentTarget.getBoundingClientRect();
      playFoley("pop");
      add({id:kind+"-custom-"+[...selected].sort((a,b)=>a-b).join("-"),studio:kind,
        title:cookie ? "كوكيز من اختيارك" : "أزبري مكس",
        summary:cookie ? ["كوكيز سادة",...names].join(" · ") : names.join(" · "),
        unitPrice:price,accentColor:cookie ? "#762d21" : "#932451"},1,{x:rect.left+rect.width/2,y:rect.top});
    }}>أضف للسلة · {formatIQD(price)}</button>
  </section>;
}
