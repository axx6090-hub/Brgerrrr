import { useEffect, useRef } from "react";
import { useAppStore } from "../../shared/store";

export default function DentalStudio() {
  const frame = useRef<HTMLIFrameElement>(null);
  const open = useAppStore(s => s.setDrawerOpen);
  useEffect(() => {
    function message(event: MessageEvent) {
      if (event.origin === location.origin && event.source === frame.current?.contentWindow &&
          event.data === "clinic-menu") open(true);
    }
    window.addEventListener("message", message);
    return () => window.removeEventListener("message", message);
  }, [open]);
  return <iframe ref={frame} title="عيادة الأسنان" data-lenis-prevent
    className="block h-[100dvh] w-full border-0" src="./assets/clinic/index.html?v=ayman2" />;
}
