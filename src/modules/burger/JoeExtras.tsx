import { formatIQD } from "../../shared/pricing";
import { useState } from "react";
import { useAppStore } from "../../shared/store";

const sauces = ["باربكيو","رانش","بوفالو","ديناميت","هني مسترد"];
const heat = ["عادي","حار"];
type Row = [string, string, number, string, string[][]?];
const rows: Row[] = [
  ["البوكسات","جو بوكس",20000,"برجر موسي وبرجر هوني، وياهم بطاطس محمّلة بالدجاج وقوطيتين بيبسي"],
  ["مقبلات","بطاطس محملة",4000,"بطاطس بصوص جو وجبن", [["جبن","دجاج","لحم"],heat]],
  ["مقبلات","أجنحة",6500,"اختار صوص الأجنحة وصوص التغميس المجاني",[sauces,sauces]],
  ["مقبلات","تندر دجاج",6500,"أربع قطع دجاج ويا الصوص",[sauces]],
  ["مقبلات","ناشفيل كرسبي",6500,"خمس قطع ويا كول سلو وعسل",[heat]],
  ["سلطات","سلطة سيزر",5500,"خس وبارميزان وخبز محمّص"],
  ["سلطات","سلطة يونانية",5500,"فيتا وزيتون وطماطم وخيار"],
  ["حلويات","تشيز كيك",4500,"قطعة تشيز كيك كريمية"],
  ["إضافات","بطاطس",3500,"بطاطس مقلية مقرمشة"],
  ["إضافات","صلصة إضافية",1500,"صحن صوص للتغميس",[[...sauces.filter(x=>x!=="ديناميت"),"مايونيز بالثوم","ترافل","عسل","تشيدر"]]],
  ["مشروبات","مشروب غازي",1000,"قوطي بارد",[["بيبسي","بيبسي دايت","سفن أب","سفن أب دايت","ميرندا"]]],
  ["مشروبات","باربيكان",1750,"شعير بدون كحول · الفراولة غير متوفرة",[["أوريجينال"]]],
];
export const groups = ["برگر جو", ...new Set(rows.map(row=>row[0])), "بغداد كرافت"];
export function JoeExtras({group}:{group:string}) {
  const add = useAppStore(s=>s.addToCart);
  const [choices, set] = useState<Record<string,number>>({});
  return rows.map(([category,name,base,desc,options=[]],i)=>{
    if(category!==group) return null;
    const indices = options.map((_,j)=>choices[i+"-"+j] ?? 0);
    const price = base + (i===1 ? [0,1500,2500][indices[0]] : 0);
    const summary = [desc,...options.map((opts,j)=>opts[indices[j]])].join(" · ");
    return <article key={name} className="fixed-burger-card flex flex-col overflow-hidden rounded-[1.85rem] border border-black/10 bg-white shadow-sm">
      <img src={"./assets/joe/"+(i+4)+".webp"} alt={name} className="aspect-square w-full object-cover" loading="lazy"/>
      <div className="grid gap-2 p-5">
        <h3 className="font-display text-lg font-black">{name}</h3>
        <p className="text-xs text-[#5E554D]">{desc}</p>
        {options.map((opts,j)=><select key={j} aria-label={name+" اختيار "+(j+1)} className="rounded-xl bg-[#fff3e5] p-2 text-sm font-bold"
          value={indices[j]} onChange={e=>set({...choices,[i+"-"+j]:Number(e.target.value)})}>
          {opts.map((label,n)=><option key={label} value={n}>{label}</option>)}
        </select>)}
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-black/10 px-5 py-4 font-bold">
        <bdi>{formatIQD(price)}</bdi>
        <button className="rounded-full bg-[#d9381e] px-5 py-2 text-sm text-white" onClick={()=>add({
          studio:"burger", id:"joe-extra-"+i+"-"+indices.join("-"),title:name,summary,unitPrice:price,accentColor:"#D9381E",badgeText:"جو برجر"
        },1)}>أضف</button>
      </div>
    </article>;
  });
}
