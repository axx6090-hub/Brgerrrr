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

// Each crop is a single piece from its transparent ingredient sheet.
const pieces = [
  {layer:1, x:37, y:29, width:48, crop:"polygon(55% 0,100% 0,100% 66%,75% 66%,34% 44%,34% 33%)", origin:"67% 29%"},
  {layer:1, x:24, y:55, width:48, crop:"polygon(0 38%,31% 38%,48% 62%,48% 100%,0 100%)", origin:"22% 69%"},
  {layer:1, x:55, y:76, width:48, crop:"polygon(51% 62%,66% 62%,100% 70%,100% 100%,51% 100%)", origin:"76% 81%"},
  {layer:3, x:66, y:34, width:39, crop:"ellipse(22% 27% at 28% 26%)", origin:"28% 26%"},
  {layer:3, x:72, y:60, width:38, crop:"ellipse(21% 26% at 76% 37%)", origin:"76% 37%"},
  {layer:3, x:45, y:62, width:37, crop:"ellipse(24% 23% at 37% 74%)", origin:"37% 74%"},
];
const chips = [[25,39],[50,19],[52,43],[75,45],[34,76],[55,57],[18,48],[42,46],[64,73],[60,22],[81,55],[47,81]];

function Cocoa() {
  return <svg className="cookie-cocoa" viewBox="0 0 300 300" aria-hidden="true">
    <filter id="cocoa-dust">
      <feTurbulence type="fractalNoise" baseFrequency=".45" numOctaves="3" seed="27"/>
      <feColorMatrix values="0 0 0 0 .28  0 0 0 0 .095  0 0 0 0 .025  4 0 0 0 -1.57" />
    </filter>
    <rect width="300" height="300" filter="url(#cocoa-dust)" />
  </svg>;
}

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
          {selected.includes(0) && <Cocoa />}
          {pieces.map(({layer,x,y,width,crop,origin}) => selected.includes(layer) && (
            <span key={x} className="cookie-piece" style={{left:x+"%",top:y+"%",width:width+"%"}}>
              <img src={"./assets/cookies/layer-"+layer+".webp"} alt=""
                style={{clipPath:crop, translate:origin.split(" ").map(v=>"-"+v).join(" ")}} />
            </span>
          ))}
          {selected.includes(2) && chips.map(([x,y],i)=>(
            <span className="cookie-piece" key={i} style={{left:x+"%",top:y+"%",width:(32+i%4*3)+"%",rotate:i*57+"deg",transformOrigin:"0 0"}}>
              <img src="./assets/cookies/layer-2.webp" alt="" style={{clipPath:"circle(10% at 41% 14%)",translate:"-41% -14%"}} />
            </span>
          ))}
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
