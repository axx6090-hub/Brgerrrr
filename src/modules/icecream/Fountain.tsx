import { useMotionPreference } from "../../shared/useMotionPreference";
import { useEffect, useRef } from "react";


// Project ballistic droplets from a ring of jets around the dessert.
export function Fountain({ colour }: { colour: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useMotionPreference();
  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext("2d");
    if (!surface || !ctx || reduced) return;
    const ratio = Math.min(2, devicePixelRatio);
    const w = surface.width = Math.round(surface.clientWidth * ratio);
    const h = surface.height = Math.round(surface.clientHeight * ratio);
    const start = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const time = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);
      if (time > 1.65) return;
      for (let i = 0; i < 96; i++) {
        const jet = i % 12;
        const t = time - Math.floor(i / 12) * .047 - jet * .009;
        if (t < 0 || t > 1.18) continue;
        const angle = jet * Math.PI / 6 + .18;
        const depth = Math.sin(angle) * t;
        const perspective = 1 / (1 - depth * .27);
        const speed = 2.44 + .53 * Math.sin(jet * 9) - (i % 7) * .028;
        const x = w * (.46 + Math.cos(angle) * (.12 + .38 * t) * perspective);
        const y = h * (.77 + (.09 * depth - speed * t + 2.87 * t * t) * perspective);
        const r = w * (.009 + .002 * (i % 6)) * perspective;
        const light = ctx.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r);
        light.addColorStop(0,"white");
        light.addColorStop(.48, i % 3 ? colour : "#fff4dc");
        light.addColorStop(1,"#ffffffbd");
        ctx.globalAlpha = Math.max(0, Math.min(1, (1.06 - t) * 3));
        ctx.fillStyle = light;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, w, h);
    };
  }, [colour, reduced]);
  return reduced ? null : <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full pointer-events-none" />;
}
