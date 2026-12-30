import { useId } from 'react';
import type { ApparelCategory, Colorway } from './data';

interface GarmentSVGProps {
  category: ApparelCategory;
  colorway: Colorway;
  angleDeg: number; // 0 = front, 90/270 = profile, 180 = back
  showHanger?: boolean;
  className?: string;
}

/**
 * Shaded multi-angle garment SVG supporting smooth 360° swipe-to-turn inspection
 * (shows back hood/pockets/zipper when rotated past 90°–270°!).
 */
export function GarmentSVG({
  category,
  colorway,
  angleDeg,
  showHanger = true,
  className = '',
}: GarmentSVGProps) {
  const uid = useId().replace(/:/g, '');
  const norm = ((angleDeg % 360) + 360) % 360;
  const isBack = norm > 90 && norm < 270;
  const cos = Math.cos((norm * Math.PI) / 180);
  // Prevent razor-thin zero-width collapse at 90°/270° (shows realistic side profile width!)
  const widthScale = Math.max(0.28, Math.abs(cos));

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      {showHanger && (
        <svg viewBox="0 0 180 42" className="-mb-3 w-36 drop-shadow-sm" aria-hidden="true">
          {/* Metal hook over rail */}
          <path
            d="M90 2 C98 2, 100 11, 90 14 L90 20"
            fill="none"
            stroke="#9CA3AF"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Wooden shoulder bar */}
          <path
            d="M16 40 L90 18 L164 40"
            fill="none"
            stroke="#B68A5B"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22 39 L90 19 L158 39"
            fill="none"
            stroke="#D6B083"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      )}

      <div
        className="w-full origin-top transition-[transform] duration-75"
        style={{ transform: `scaleX(${widthScale})` }}
      >
        {category === 'hoodie' && (
          <svg viewBox="0 0 240 245" className="w-full drop-shadow-[0_18px_22px_rgba(0,0,0,0.22)]" aria-hidden="true">
            <defs>
              <linearGradient id={`hd-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={colorway.hex} />
                <stop offset="100%" stopColor={colorway.shade} />
              </linearGradient>
            </defs>
            {/* Sleeves + Body */}
            <path
              d="M72 44 C48 48, 22 72, 12 162 L44 168 L62 110 L62 214 C62 222, 68 228, 76 228 L164 228 C172 228, 178 222, 178 214 L178 110 L196 168 L228 162 C218 72, 192 48, 168 44 Z"
              fill={`url(#hd-${uid})`}
            />
            {/* Ribbed cuffs & hem */}
            <rect x="64" y="212" width="112" height="16" rx="4" fill={colorway.shade} opacity="0.65" />
            <rect x="13" y="156" width="32" height="12" rx="4" transform="rotate(8 29 162)" fill={colorway.shade} opacity="0.7" />
            <rect x="195" y="156" width="32" height="12" rx="4" transform="rotate(-8 211 162)" fill={colorway.shade} opacity="0.7" />
            {/* Hood */}
            {!isBack ? (
              <>
                <path
                  d="M76 46 C76 12, 164 12, 164 46 C152 60, 88 60, 76 46Z"
                  fill={colorway.shade}
                />
                <path d="M88 46 C94 24, 146 24, 152 46 C138 56, 102 56, 88 46Z" fill={colorway.accent} opacity="0.82" />
                {/* Drawstrings */}
                <line x1="108" y1="54" x2="105" y2="100" stroke={colorway.accent} strokeWidth="3.5" strokeLinecap="round" />
                <line x1="132" y1="54" x2="135" y2="96" stroke={colorway.accent} strokeWidth="3.5" strokeLinecap="round" />
                {/* Minimal chest wordmark */}
                <text
                  x="120"
                  y="112"
                  textAnchor="middle"
                  fill={colorway.accent}
                  fontSize="13"
                  fontWeight="900"
                  letterSpacing="2"
                  opacity="0.92"
                >
                  AYM/09
                </text>
                {/* Kangaroo pocket */}
                <path
                  d="M84 166 L156 166 L166 202 L74 202 Z"
                  fill={colorway.shade}
                  opacity="0.38"
                />
                <path d="M84 166 L156 166" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
              </>
            ) : (
              <>
                {/* Back resting hood drape */}
                <path
                  d="M72 44 C76 14, 164 14, 168 44 C172 78, 154 102, 120 102 C86 102, 68 78, 72 44Z"
                  fill={colorway.shade}
                  opacity="0.8"
                />
                <path d="M90 88 Q120 98 150 88" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
                <text
                  x="120"
                  y="152"
                  textAnchor="middle"
                  fill={colorway.accent}
                  fontSize="11"
                  fontWeight="700"
                  letterSpacing="3"
                  opacity="0.35"
                >
                  470 GSM
                </text>
              </>
            )}
            {/* Fabric vertical soft highlights */}
            <path d="M90 70 Q94 140 88 206" stroke="rgba(255,255,255,0.1)" strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M152 72 Q148 140 154 206" stroke="rgba(0,0,0,0.15)" strokeWidth="8" strokeLinecap="round" fill="none" />
          </svg>
        )}

        {category === 'pants' && (
          <svg viewBox="0 0 220 250" className="w-full drop-shadow-[0_18px_22px_rgba(0,0,0,0.2)]" aria-hidden="true">
            <defs>
              <linearGradient id={`pt-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={colorway.hex} />
                <stop offset="100%" stopColor={colorway.shade} />
              </linearGradient>
            </defs>
            <path
              d="M52 16 L168 16 L186 232 L128 232 L110 92 L92 232 L34 232 Z"
              fill={`url(#pt-${uid})`}
            />
            <rect x="52" y="16" width="116" height="18" rx="4" fill={colorway.shade} opacity="0.65" />
            {!isBack ? (
              <>
                <line x1="104" y1="32" x2="100" y2="62" stroke={colorway.accent} strokeWidth="3" strokeLinecap="round" />
                <line x1="116" y1="32" x2="120" y2="62" stroke={colorway.accent} strokeWidth="3" strokeLinecap="round" />
                {/* Side cargo pockets */}
                <rect x="44" y="112" width="26" height="44" rx="4" fill={colorway.shade} opacity="0.45" />
                <rect x="150" y="112" width="26" height="44" rx="4" fill={colorway.shade} opacity="0.45" />
              </>
            ) : (
              <>
                <rect x="64" y="48" width="32" height="28" rx="4" fill={colorway.shade} opacity="0.42" />
                <rect x="124" y="48" width="32" height="28" rx="4" fill={colorway.shade} opacity="0.42" />
              </>
            )}
            <path d="M74 60 L66 220" stroke="rgba(255,255,255,0.09)" strokeWidth="7" fill="none" />
          </svg>
        )}

        {category === 'dress' && (
          <svg viewBox="0 0 220 260" className="w-full drop-shadow-[0_18px_22px_rgba(0,0,0,0.22)]" aria-hidden="true">
            <defs>
              <linearGradient id={`dr-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={colorway.hex} />
                <stop offset="55%" stopColor={colorway.hex} />
                <stop offset="100%" stopColor={colorway.shade} />
              </linearGradient>
            </defs>
            {/* Straps */}
            <path d="M76 22 L76 58 M144 22 L144 58" stroke={colorway.hex} strokeWidth="6" strokeLinecap="round" />
            {/* Draped silhouette */}
            <path
              d="M72 56 Q110 72 148 56 L142 114 C168 158, 188 214, 198 242 Q110 256 22 242 C32 214, 52 158, 78 114 Z"
              fill={`url(#dr-${uid})`}
            />
            {!isBack ? (
              <>
                <path d="M78 114 Q110 124 142 114" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="2.5" />
                <path d="M90 128 C78 175, 62 215, 56 240" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="6" strokeLinecap="round" />
                <path d="M126 126 C138 176, 152 214, 158 240" fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth="7" strokeLinecap="round" />
              </>
            ) : (
              <>
                <line x1="110" y1="68" x2="110" y2="180" stroke={colorway.accent} strokeWidth="1.8" strokeDasharray="3 3" opacity="0.7" />
                <path d="M84 128 C76 175, 64 215, 58 240" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="5" strokeLinecap="round" />
              </>
            )}
          </svg>
        )}
      </div>
    </div>
  );
}
