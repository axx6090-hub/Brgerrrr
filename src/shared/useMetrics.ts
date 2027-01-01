import {useEffect,useRef} from "react";
import {metricsURL,optedIn} from "./preferences";
import {useAppStore} from "./store";

export function useMetrics(){
 const project=useAppStore(s=>s.activeStudio);
 const open=useAppStore(s=>s.cookieOpen);
 const last=useRef("");
 useEffect(()=>{
   if(!metricsURL || open || !optedIn() || last.current===project)return;
   last.current=project;
   const connection=(navigator as Navigator & {connection?:{effectiveType?:string}}).connection;
   const device=matchMedia("(pointer:coarse)").matches ? (Math.min(screen.width,screen.height)<600?"phone":"tablet"):"desktop";
   void fetch(metricsURL,{method:"POST",credentials:"omit",referrerPolicy:"no-referrer",
     body:JSON.stringify({consent:true,project,device,network:connection?.effectiveType??"unknown"})
   }).catch(()=>{});
 },[project,open]);
}
