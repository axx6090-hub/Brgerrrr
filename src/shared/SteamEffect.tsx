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
    // Cache a feathered puff, then vary its width and drift along each plume.
    const puff = document.createElement("canvas");
    puff.width = puff.height = 64;
    const brush = puff.getContext("2d")!;
    const mist = brush.createRadialGradient(32, 32, 0, 32, 32, 32);
    mist.addColorStop(0, "#fffef8");
    mist.addColorStop(.46, "#fffdf58c");
    mist.addColorStop(1, "#fffaf000");
    brush.fillStyle = mist;
    brush.fillRect(0, 0, 64, 64);
    let last = -1;
    function frame(time: number) {
      if (!ctx || document.hidden || time - last < 1 / 25) return;
      last = time;
      ctx.clearRect(0, 0, 320, 260);
      for (let k = 0; k < count; k++) {
        const base = streams[k] * 320;
        const speed = 2.7 + k * .23;
        for (let j = 0; j < 48; j++) {
          const age = (j / 48 + time / speed + k * .37) % 1;
          const y = rise(age);
          const birth = time - age * speed;
          const pulse = .56 + .38 * Math.sin(birth * 2.8 + k * 4);
          const curl = Math.sin(3.8 * birth + y * 3 + k * 5);
          const x = base + y * (32 * Math.sin(time + k) + 19 * curl)
            + (5 + y * 11) * Math.cos(birth * 4.8 + k);
          const radius = 5 + y * (20 + 8 * curl);
          ctx.globalAlpha = pulse * Math.sin(Math.PI * age) ** .85 * (1 - .6 * y) * .22;
          ctx.drawImage(puff, x - radius, 250 - y * 245 - radius * 1.8,
            radius * 2, radius * 3.6);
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
