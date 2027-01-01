const key = "ayman_sound_v1=";
export function savedSound(){
  try {
    const value = document.cookie.split("; ").find(item=>item.startsWith(key))?.slice(key.length);
    if(value==="1" || value==="0") return value==="1";
  } catch { /* Storage can be blocked. */ }
  return undefined;
}

export function rememberSound(enabled?:boolean){
  const path = new URL(".", location.href).pathname;
  try {
    document.cookie = key + (enabled?"1":"0") + "; Path=" + path +
      "; Max-Age=" + (enabled===undefined?0:15552000) + "; SameSite=Lax" +
      (location.protocol==="https:"?"; Secure":"");
  } catch { /* Session-only preferences remain usable. */ }
}

export function conserveData(){
  const connection = (navigator as Navigator & {
    connection?:{saveData?:boolean; effectiveType?:string}
  }).connection;
  return connection?.saveData || ["slow-2g","2g","3g"].includes(connection?.effectiveType ?? "");
}

export const metricsURL = import.meta.env.VITE_METRICS_URL || "";
export function optedIn(){
  try { return document.cookie.split("; ").includes("ayman_metrics=1"); }
  catch { return false; }
}
export function setMetrics(value:boolean){
  try {
    document.cookie="ayman_metrics=1; SameSite=Lax; Secure; Path="+new URL(".", location.href).pathname+"; Max-Age="+(value?2592000:0);
  } catch { /* Optional */ }
}
