import { useRef, useEffect } from "react";
import { useReducedMotion } from "motion/react";
import { gsap } from "gsap";
import bezier from "bezier-easing";

const rise = bezier(0.16, 0.35, 0.63, 0.88);
const streams = [0.37, 0.57, 0.45, 0.64, 0.51, 0.29];
type Props = { intensity?: "soft" | "medium" | "heavy"; className?: string };

export function SteamEffect({ intensity = "medium", className = "" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas || reduced) return;
    const count = intensity === "heavy" ? 6 : intensity === "medium" ? 4 : 3;
    let last = -1;
    function frame(time: number) {
      if (!ctx || document.hidden || time - last < 1 / 25) return;
      last = time;
      ctx.clearRect(0, 0, 320, 260);
      for (let k = 0; k < count; k++) {
        const phase = (time / (3.8 + k * 0.26) + k * 0.377) % 1;
        const base = streams[k] * 320;
        const drift = Math.sin(k * 17) * 25;
        for (let j = 0; j < 42; j++) {
          const u = phase - j * 0.012;
          if (u <= 0) break;
          const y = rise(u);
          const twist = 6 * u + time * 1.65 + k * 2;
          const x =
            base +
            drift * y +
            (Math.sin(twist + u * 4) * 21 + Math.cos(twist * 1.7) * 7) *
              (y + 0.16);
          const r = 2.4 + 11 * y + 1.8 * Math.sin(7 * u + k);
          ctx.fillStyle =
            "rgba(255,253,244," +
            Math.sin(Math.PI * u) ** 0.8 *
              Math.sin((j / 42) * Math.PI) *
              (0.063 + count * 0.006) +
            ")";
          ctx.beginPath();
          ctx.ellipse(
            x,
            254 - y * 248,
            r,
            r * 1.92,
            Math.cos(twist) * 0.55,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      gsap.ticker.remove(frame);
      if (entry.isIntersecting) gsap.ticker.add(frame);
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      gsap.ticker.remove(frame);
    };
  }, [intensity, reduced]);
  if (reduced) return null;
  return (
    <canvas
      ref={ref}
      width={320}
      height={260}
      aria-hidden="true"
      className={"steam-air " + className}
    />
  );
}
