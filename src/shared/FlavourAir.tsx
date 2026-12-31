import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import "./flavour-air.css";

const sprites: Record<string, number> = {
  strawberry: 0, choco: 1, kiwi: 2, mango: 3, blueberry: 4,
  pistachio: 5, vanilla: 6, hazelnut: 7,
};

export function FlavourAir({ flavour }: { flavour: string }) {
  const tile = sprites[flavour];
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current || reduced) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [reduced]);
  return (
    <div ref={ref} className="flavour-air" aria-hidden="true" data-moving={visible && !reduced}>
      {[tile, flavour === "strawberry" ? 8 : tile, tile, tile].map((cell, i) => (
        <span key={flavour + i} style={{
          backgroundImage: "url(./assets/flavours.webp)",
          backgroundPosition: (cell % 3) * 50 + "% " + Math.floor(cell / 3) * 50 + "%",
        }} />
      ))}
    </div>
  );
}
