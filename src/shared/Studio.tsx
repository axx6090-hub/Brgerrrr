import type { ReactNode } from "react";
import { ShoppingBag } from "lucide-react";
import { ShimmerButton } from "./magic/shimmer-button";
import { BorderBeam } from "./magic/border-beam";
import { PriceTicker } from "./PriceTicker";
import { useAppStore } from "./store";
import { STUDIO_THEMES, type StudioId } from "./types";
import { playFoley } from "./foley";
import { useReducedMotion } from "motion/react";

export const photo = (name: string, ext = import.meta.env.PROD ? "webp" : "png") =>
  import.meta.env.BASE_URL + "assets/studio/" + name + "." + ext;

type Props = {
  id: StudioId;
  label: string;
  title: string;
  summary: string;
  price: number;
  stage: ReactNode;
  children: ReactNode;
  hint?: string;
  disabled?: string;
};
export function Studio({
  id,
  label,
  title,
  summary,
  stage,
  price,
  hint,
  children,
  disabled,
}: Props) {
  const add = useAppStore((s) => s.addToCart);
  const reduced = useReducedMotion();
  const theme = STUDIO_THEMES[id];
  return (
    <section className={"studio " + id}>
      <div className="display-pane">
        <div className="display-caption">
          <b dir="ltr">{label}</b>
          <span className="font-bold">
            <PriceTicker value={price} />
          </span>
        </div>
        <div className="preview">{stage}</div>
        {hint && <p className="text-center text-sm text-black/65">{hint}</p>}
      </div>
      <div className="config">
        <h1>{title}</h1>
        {children}
        <div className="purchase">
          <p className="text-sm text-black/70 leading-relaxed mb-3">
            {summary}
          </p>
          <ShimmerButton
            data-cart={id}
            disabled={!!disabled}
            background={disabled ? "#686560" : "var(--accent)"}
            className="w-full gap-3 font-bold min-h-14"
            onClick={(e) => {
              const { x, y, width } = e.currentTarget.getBoundingClientRect();
              playFoley("pop");
              add(
                {
                  id: id + "-" + crypto.randomUUID(),
                  studio: id,
                  title,
                  summary,
                  unitPrice: price,
                  accentColor: theme.accent,
                  badgeText: theme.shortAr,
                },
                1,
                { x: x + width / 2, y },
              );
            }}
          >
            {disabled || (
              <>
                <ShoppingBag size={18} />
                أضف للسلة <PriceTicker value={price} />
              </>
            )}
          </ShimmerButton>
        </div>
      </div>
      {!reduced && (
        <BorderBeam
          colorFrom={theme.accent2}
          colorTo={theme.accent}
          size={140}
          borderWidth={2}
          duration={10}
        />
      )}
    </section>
  );
}

export function Tabs({
  choices,
  value,
  onChange,
}: {
  choices: string[];
  value: number;
  onChange: (i: number) => void;
}) {
  return (
    <div className="choices">
      {choices.map((name, i) => (
        <button
          key={name}
          aria-pressed={i === value}
          onClick={() => {
            playFoley("tap");
            onChange(i);
          }}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
export function Option({
  name,
  src,
  price,
  selected,
  choose,
  quantity,
  basePrice,
}: {
  name: string;
  src?: string;
  price: number;
  basePrice?: boolean;
  selected: boolean;
  choose: () => void;
  quantity?: number;
}) {
  return (
    <button
      className="option"
      aria-label={name}
      aria-pressed={selected}
      onClick={() => {
        playFoley("drop");
        choose();
      }}
    >
      {src ? <img src={src} alt="" /> : <span className="no-cheese">بدون</span>}
      <strong>{name}</strong>
      <small dir="ltr">
        {price
          ? (basePrice ? "" : "+") + price.toLocaleString("en-US")
          : "بدون زيادة"}
      </small>
      {selected && <b dir="ltr">{quantity ? quantity + "×" : "✓"}</b>}
    </button>
  );
}
