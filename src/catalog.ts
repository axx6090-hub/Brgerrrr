import menu from "./prices.json";
export {menu};
type Key = keyof typeof menu;
type Prices = {revision:number; prices:Record<Key,number>};
const cache = "ayman-catalog-v1";
function valid(x: Prices) {
  return x && Number.isSafeInteger(x.revision) && x.revision >= 0 && x.prices &&
    Object.keys(x.prices).length === Object.keys(menu).length &&
    (Object.keys(menu) as Key[]).every(k => Number.isInteger(x.prices[k]) && x.prices[k]>=0 && x.prices[k]<=10000000);
}
let current: Prices | undefined;
try {
  const x=JSON.parse(localStorage.getItem(cache) || "null");
  if(valid(x)) current=x;
} catch { /* storage disabled */ }
export const rate=(k: Key)=>current?.prices[k] ?? menu[k].price;
export const revision=()=>current?.revision ?? -1;
export let connected=false;
let frozen=false;
export async function refresh(){
  try {
    const res=await fetch("https://raw.githubusercontent.com/axx6090-hub/Brgerrrr/catalog/prices.json?v="+Math.floor(Date.now()/60000),{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(8000)});
    if(!res.ok) return;
    const x:Prices=await res.json();
    if(!valid(x)||x.revision<revision()) return;
    connected=true;
    if(x.revision===revision())return;
    try {localStorage.setItem(cache,JSON.stringify(x))} catch { /* optional */ }
    if(!frozen) current=x;
    else if((Object.keys(menu) as Key[]).some(k=>rate(k)!==x.prices[k])&&!document.querySelector("#new-prices")){
      const b=document.createElement("button");
      b.id="new-prices";
      b.textContent="تغيّرت الأسعار · تحديث الصفحة ومسح السلة";
      b.style.cssText="position:fixed;bottom:10px;left:5%;width:90%;padding:12px;background:#291710;color:white;border-radius:20px;z-index:99999";
      b.onclick=()=>location.reload();
      document.body.append(b);
    }
  } catch { /* use last verified prices */ }
}
export async function start(admin:boolean){
  await Promise.race([refresh(),new Promise(resolve=>setTimeout(resolve,admin?8500:850))]);
  frozen=true;
  const check=()=>{if(!document.hidden)void refresh()};
  window.addEventListener("online",check);
  document.addEventListener("visibilitychange",check);
  setInterval(check,60000);
}
