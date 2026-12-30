import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatIQD } from "./pricing";

interface PriceTickerProps {
  value: number;
  className?: string;
}

export function PriceTicker({ value, className = "" }: PriceTickerProps) {
  const prevRef = useRef(value);
  const [delta, setDelta] = useState<{ id: number; amount: number } | null>(
    null,
  );
  const seqRef = useRef(0);

  useEffect(() => {
    const diff = value - prevRef.current;
    if (diff !== 0) {
      seqRef.current += 1;
      setDelta({ id: seqRef.current, amount: diff });
      prevRef.current = value;
      const t = setTimeout(() => setDelta(null), 900);
      return () => clearTimeout(t);
    }
  }, [value]);

  return (
    <span
      className={`relative inline-flex items-center tabular-nums ${className}`}
    >
      <motion.span
        dir="ltr"
        key={value}
        initial={{ y: 8, opacity: 0.4 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      >
        {formatIQD(value)}
      </motion.span>
      <AnimatePresence>
        {delta && (
          <motion.span
            dir="ltr"
            key={delta.id}
            initial={{ opacity: 1, y: -4, scale: 0.85 }}
            animate={{ opacity: 0, y: -28, scale: 1.05 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.78, ease: "easeOut" }}
            className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-2 py-0.5 text-[11px] font-bold shadow-md"
            style={{ color: delta.amount > 0 ? "#15803D" : "#B91C1C" }}
          >
            {delta.amount > 0
              ? `+${formatIQD(delta.amount)}`
              : `-${formatIQD(Math.abs(delta.amount))}`}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
