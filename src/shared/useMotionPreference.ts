import { useSyncExternalStore } from "react";

const media = window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribe(notify: () => void) {
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

export function useMotionPreference() {
  return useSyncExternalStore(subscribe, () => media.matches);
}
