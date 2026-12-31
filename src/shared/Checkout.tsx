import { useState, type FormEvent } from "react";
import { LocateFixed, MapPin, MessageCircle, Phone, UserRound, X } from "lucide-react";
import type { CartItem } from "./types";
import { formatIQD, sumCartCount, sumCartTotal } from "./pricing";

const destination = "9647832882348";
const input = "block mt-1.5 w-full rounded-2xl border border-stone-300 bg-white py-3 pr-10 pl-3 text-right text-base font-normal focus:border-[#8b2031] focus:outline-none focus:ring-2 focus:ring-[#8b2031]/15";
const icon = "absolute top-4 right-3 text-stone-500 size-5";
const heading = "flex items-center gap-2 text-lg font-black";

function mobile(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, d => String(d.charCodeAt(0) % 16))
    .replace(/[\s()-]/g, "").replace(/^(?:\+?964|00964)0?/, "0");
}

export function Checkout({items}: {items: CartItem[]}) {
  const [map, setMap] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [locationError, explain] = useState("");
  const [error, warn] = useState("");
  const total = formatIQD(sumCartTotal(items));
  function locate() {
    explain("");
    if (!navigator.geolocation) return explain("تحديد الموقع غير متاح، تگدر تكمل بالعنوان المكتوب.");
    setWaiting(true);
    navigator.geolocation.getCurrentPosition(({coords}) => {
      setMap("https://www.google.com/maps?q=" + coords.latitude.toFixed(6) + "," + coords.longitude.toFixed(6));
      setWaiting(false);
    }, () => {
      explain("ما گدرنا نحدد موقعك. فعّل إذن الموقع أو كمّل بالعنوان المكتوب.");
      setWaiting(false);
    }, {enableHighAccuracy:true, timeout:12000, maximumAge:0});
  }
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (waiting || !items.length) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    const name = read("customer"), phone = mobile(read("phone")), address = read("address");
    function invalid(field:string, message:string) {
      warn(message);
      form.querySelector<HTMLInputElement>('[name="'+field+'"]')?.focus();
    }
    if (name.length < 2) return invalid("customer","اكتب اسمك حتى نعرف طلبك.");
    if (!/^07\d{9}$/.test(phone)) return invalid("phone","اكتب رقم موبايل عراقي من 11 رقم يبدأ بـ 07.");
    if (address.length < 5) return invalid("address","اكتب عنوان التوصيل الكامل وأقرب نقطة دالّة.");
    warn("");
    const message = [
      "السلام عليكم، أريد أطلب توصيل",
      "الاسم: " + name, "الهاتف: " + phone, "العنوان: " + address,
      map && "الموقع: " + map,
      read("note") && "ملاحظة: " + read("note"),
      "—— الطلب ——",
      ...items.map(it => it.qty + " × " + it.title + " — " + formatIQD(it.unitPrice*it.qty) + (it.summary ? "\n" + it.summary : "")),
      "مجموع الأصناف: " + total,
      "يرجى تأكيد الطلب وأجور التوصيل."
    ].filter(Boolean).join("\n");
    window.open("https://wa.me/" + destination + "?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
  }
  return <form noValidate onSubmit={send} onInput={()=>warn("")} className="space-y-4 rounded-3xl bg-white p-4 text-sm font-bold">
    <h3 className={heading}><span className="rounded-full bg-rose-50 px-3 text-[#8b2031]">2</span>بياناتك</h3>
    <label className="block">الاسم<div className="relative"><UserRound className={icon}/><input name="customer" required autoComplete="name" maxLength={80} placeholder="اسمك الكريم" className={input}/></div></label>
    <label className="block">رقم الهاتف<div className="relative"><Phone className={icon}/><input name="phone" required type="tel" autoComplete="tel" dir="ltr" maxLength={24} placeholder="07XX XXX XXXX" className={input}/></div></label>
    <label className="block">عنوان التوصيل الكامل<div className="relative"><MapPin className={icon}/><textarea name="address" required autoComplete="street-address" rows={2} maxLength={240} placeholder="المنطقة، الشارع، رقم الدار وأقرب نقطة دالّة" className={input}/></div></label>
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={locate} disabled={waiting} className="flex items-center gap-2 rounded-full bg-rose-50 px-4 py-3 text-[#8b2031]"><LocateFixed size={18}/>{waiting?"جاري التحديد…":map?"حدّث موقعي":"أرفق موقعي"}</button>
      {map ? <><a href={map} target="_blank" rel="noreferrer" className="underline">راجع الموقع</a><button aria-label="إزالة الموقع" type="button" onClick={()=>setMap("")}><X size={19}/></button></> : <small className="font-normal text-stone-600">اختياري · ينرفق رابط خرائط بالطلب</small>}
    </div>
    <div role="status" className="text-sm text-[#8b2031]">{locationError || (map && "تم إرفاق الموقع")}</div>
    <label className="block">ملاحظة (اختياري)<input name="note" maxLength={200} className={input.replace("pr-10","pr-3")} /></label>
    <h3 className={heading}><span className="rounded-full bg-rose-50 px-3 text-[#8b2031]">3</span>المجموع</h3>
    <div className="rounded-2xl bg-stone-50 p-4">
      <div className="flex justify-between border-b border-dashed border-stone-300 pb-3 font-normal text-stone-600"><span>الأصناف ({sumCartCount(items)})</span><bdi>{total}</bdi></div>
      <div className="flex justify-between pt-3 text-lg font-black">المجموع<bdi className="text-[#8b2031]">{total}</bdi></div>
    </div>
    {error && <p role="alert" className="text-[#8b2031]">{error}</p>}
    <button type="submit" disabled={waiting} className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#670c1c] to-[#a32a40] px-2 py-4 text-base font-black text-white shadow-md disabled:opacity-60"><MessageCircle size={21}/>إرسال الطلب عبر واتساب</button>
    <p className="text-center text-xs font-normal leading-6 text-stone-600">اضغط إرسال داخل واتساب لتأكيد طلبك. أجور التوصيل يحددها الفرع.</p>
  </form>;
}
