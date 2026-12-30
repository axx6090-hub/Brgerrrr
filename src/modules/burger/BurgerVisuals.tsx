import { useId } from 'react';

interface LayerArtProps {
  id: string;
  className?: string;
}

/**
 * Volumetric, multi-gradient SVG illustrations for every burger ingredient.
 * Crisp at any retina DPR, zero external image 404s, instant 60fps on mobile.
 */
export function BunTopArt({ id, className = '' }: LayerArtProps) {
  const uid = useId().replace(/:/g, '');
  if (id === 'bun-lettuce') {
    return (
      <svg viewBox="0 0 280 78" className={`w-full ${className}`} aria-hidden="true">
        <defs>
          <linearGradient id={`lt-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#95D957" />
            <stop offset="65%" stopColor="#4F9E30" />
            <stop offset="100%" stopColor="#326E1A" />
          </linearGradient>
        </defs>
        <path
          d="M22 64 C18 28, 60 8, 140 8 C220 8, 262 28, 258 64 C244 74, 212 62, 194 70 C172 78, 152 62, 140 70 C122 79, 98 63, 82 70 C58 78, 36 69, 22 64Z"
          fill={`url(#lt-${uid})`}
          stroke="#2F6619"
          strokeWidth="2"
        />
        <path d="M58 46 Q140 20 224 46" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  const isPretzel = id === 'bun-pretzel';
  const isPotato = id === 'bun-potato';
  const isSesame = id === 'bun-sesame';

  const topCol = isPretzel ? '#8F4821' : isPotato ? '#F5BD56' : '#EEA242';
  const midCol = isPretzel ? '#663014' : isPotato ? '#DE9A33' : '#CE7A24';
  const botCol = isPretzel ? '#411C0A' : isPotato ? '#B8721E' : '#9B5114';

  return (
    <svg viewBox="0 0 280 92" className={`w-full ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`bun-${uid}`} cx="42%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFE1A6" stopOpacity="0.92" />
          <stop offset="22%" stopColor={topCol} />
          <stop offset="72%" stopColor={midCol} />
          <stop offset="100%" stopColor={botCol} />
        </radialGradient>
        <linearGradient id={`rim-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5CA82" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#C98A3A" />
        </linearGradient>
      </defs>
      <path
        d="M18 70 C16 26, 68 6, 140 6 C212 6, 264 26, 262 70 C262 80, 226 86, 140 86 C54 86, 18 80, 18 70Z"
        fill={`url(#bun-${uid})`}
      />
      <ellipse cx="116" cy="26" rx="58" ry="11" fill="white" fillOpacity={isPretzel ? '0.22' : '0.3'} />
      <path
        d="M24 72 C56 83, 224 83, 256 72"
        fill="none"
        stroke={`url(#rim-${uid})`}
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      {isPretzel && (
        <g stroke="#F0D09E" strokeWidth="4.5" strokeLinecap="round" opacity="0.85">
          <path d="M98 18 L128 38" />
          <path d="M182 18 L152 38" />
          <g fill="#FFF7E8" stroke="none">
            <rect x="86" y="42" width="5" height="5" rx="1" transform="rotate(14 88 44)" />
            <rect x="136" y="25" width="5" height="5" rx="1" transform="rotate(-10 138 27)" />
            <rect x="190" y="40" width="5" height="5" rx="1" transform="rotate(24 192 42)" />
            <rect x="164" y="54" width="4" height="4" rx="1" transform="rotate(12 166 56)" />
            <rect x="114" y="52" width="4" height="4" rx="1" transform="rotate(-18 116 54)" />
          </g>
        </g>
      )}
      {!isPretzel && !isPotato && (
        <g fill="#FFF2CE" opacity={isSesame ? '0.96' : '0.45'}>
          {[
            [74, 42, -24],
            [98, 28, -12],
            [126, 22, 6],
            [156, 22, 18],
            [182, 30, 28],
            [208, 43, 20],
            [110, 44, -8],
            [142, 39, 10],
            [170, 45, -14],
            [90, 56, -20],
            [128, 56, 12],
            [158, 57, -10],
            [192, 56, 16],
          ].map(([cx, cy, r], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx="5.5" ry="2.6" transform={`rotate(${r} ${cx} ${cy})`} />
          ))}
        </g>
      )}
    </svg>
  );
}

export function BunBottomArt({ id, className = '' }: LayerArtProps) {
  const uid = useId().replace(/:/g, '');
  if (id === 'bun-lettuce') {
    return (
      <svg viewBox="0 0 280 54" className={`w-full ${className}`} aria-hidden="true">
        <path
          d="M24 22 C36 6, 70 20, 96 12 C122 4, 152 20, 182 10 C212 4, 240 16, 256 22 C258 42, 212 50, 140 50 C68 50, 22 42, 24 22Z"
          fill="#4A962D"
          stroke="#2E641A"
          strokeWidth="2"
        />
      </svg>
    );
  }
  const isPretzel = id === 'bun-pretzel';
  const top = isPretzel ? '#6E3517' : '#D98E34';
  const bot = isPretzel ? '#3E1A09' : '#9B5416';
  return (
    <svg viewBox="0 0 280 56" className={`w-full ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`bb-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bot} />
        </linearGradient>
      </defs>
      <path d="M22 16 L258 16 C258 40, 232 50, 140 50 C48 50, 22 40, 22 16Z" fill={`url(#bb-${uid})`} />
      <ellipse cx="140" cy="16" rx="118" ry="12" fill={isPretzel ? '#E5BC8A' : '#F8DA9E'} />
      <ellipse cx="140" cy="16" rx="108" ry="8" fill={isPretzel ? '#D49E62' : '#E9BC6F'} opacity="0.55" />
    </svg>
  );
}

export function BurgerLayerArt({ id, className = '' }: LayerArtProps) {
  const uid = useId().replace(/:/g, '');

  switch (id) {
    case 'patty-iraqi':
    case 'patty-smash': {
      const h = id === 'patty-smash' ? 40 : 48;
      return (
        <svg viewBox={`0 0 280 ${h}`} className={`w-full ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`pt-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C3F28" />
              <stop offset="48%" stopColor="#562616" />
              <stop offset="100%" stopColor="#321309" />
            </linearGradient>
          </defs>
          <rect x="16" y="6" width="248" height={h - 10} rx="18" fill={`url(#pt-${uid})`} />
          <g stroke="#240D06" strokeWidth="4" strokeLinecap="round" opacity="0.55">
            <line x1="54" y1="12" x2="40" y2={h - 12} />
            <line x1="94" y1="10" x2="78" y2={h - 10} />
            <line x1="138" y1="10" x2="122" y2={h - 10} />
            <line x1="184" y1="10" x2="168" y2={h - 10} />
            <line x1="226" y1="12" x2="212" y2={h - 12} />
          </g>
          <ellipse cx="95" cy="14" rx="44" ry="4" fill="#B56E4C" opacity="0.35" />
          <ellipse cx="195" cy="16" rx="30" ry="3.5" fill="#B56E4C" opacity="0.28" />
          {id === 'patty-smash' && (
            <path d="M12 22 L24 14 L22 30 Z M268 22 L256 14 L258 30 Z" fill="#3C170B" />
          )}
        </svg>
      );
    }

    case 'patty-crispy':
    case 'patty-grilled':
    case 'patty-veggie': {
      const c1 = id === 'patty-crispy' ? '#E49B34' : id === 'patty-grilled' ? '#C48142' : '#6D8C3F';
      const c2 = id === 'patty-crispy' ? '#A75516' : id === 'patty-grilled' ? '#8A4F22' : '#3F5821';
      return (
        <svg viewBox="0 0 280 50" className={`w-full ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`ch-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={c1} />
              <stop offset="100%" stopColor={c2} />
            </linearGradient>
          </defs>
          <path
            d="M14 28 C12 12, 40 6, 68 8 C96 4, 132 10, 162 6 C200 4, 240 8, 266 20 C272 34, 250 46, 212 44 C172 48, 118 46, 76 44 C34 46, 16 40, 14 28Z"
            fill={`url(#ch-${uid})`}
          />
          {id === 'patty-crispy' && (
            <g fill="#F8C868" opacity="0.58">
              <circle cx="62" cy="20" r="5" />
              <circle cx="108" cy="18" r="6" />
              <circle cx="152" cy="22" r="4.5" />
              <circle cx="204" cy="19" r="5.5" />
              <circle cx="236" cy="28" r="4" />
              <circle cx="84" cy="32" r="3.5" />
              <circle cx="176" cy="33" r="4" />
            </g>
          )}
          {id === 'patty-grilled' && (
            <g stroke="#5B2E10" strokeWidth="3.5" strokeLinecap="round" opacity="0.55">
              <line x1="70" y1="12" x2="54" y2="38" />
              <line x1="124" y1="10" x2="108" y2="38" />
              <line x1="178" y1="10" x2="162" y2="38" />
              <line x1="224" y1="14" x2="210" y2="36" />
            </g>
          )}
        </svg>
      );
    }

    case 'cheese-american':
    case 'cheese-cheddar':
    case 'cheese-swiss': {
      const top = id === 'cheese-swiss' ? '#FBF0BC' : id === 'cheese-cheddar' ? '#F59A1D' : '#FFC432';
      const bot = id === 'cheese-swiss' ? '#DEC86D' : id === 'cheese-cheddar' ? '#CC610A' : '#E89212';
      return (
        <svg viewBox="0 0 280 42" className={`w-full ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`cz-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={top} />
              <stop offset="100%" stopColor={bot} />
            </linearGradient>
          </defs>
          <path
            d="M14 8 L266 8 L254 24 C242 36, 232 18, 212 22 C194 26, 178 40, 162 24 C146 18, 128 38, 108 26 C88 18, 66 36, 50 22 C36 16, 24 26, 14 8Z"
            fill={`url(#cz-${uid})`}
          />
          {id === 'cheese-swiss' && (
            <g fill="#C6AD52" opacity="0.65">
              <ellipse cx="78" cy="15" rx="7" ry="4" />
              <ellipse cx="144" cy="16" rx="9" ry="4.5" />
              <ellipse cx="204" cy="14" rx="6" ry="3.5" />
            </g>
          )}
          <path d="M36 12 L244 12" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    case 'sauce-classic':
    case 'sauce-dynamite':
    case 'sauce-cheddar':
    case 'sauce-bbq':
    case 'sauce-garlic':
    case 'sauce-buffalo':
    case 'sauce-truffle':
    case 'sauce-honey':
    case 'sauce-ranch': {
      const palette: Record<string, [string, string]> = {
        'sauce-classic': ['#F29F72', '#C96839'],
        'sauce-dynamite': ['#FA5B2F', '#BF260C'],
        'sauce-cheddar': ['#FFD145', '#DE8D04'],
        'sauce-bbq': ['#7A3123', '#3D130B'],
        'sauce-garlic': ['#FAF5E4', '#DDD0AD'],
        'sauce-buffalo': ['#E53935', '#991B1B'],
        'sauce-truffle': ['#A89885', '#6A5B4B'],
        'sauce-honey': ['#F6C642', '#C28A0C'],
        'sauce-ranch': ['#F7F5EE', '#D8D2C0'],
      };
      const [s1, s2] = palette[id] || ['#F5A623', '#C96F12'];
      return (
        <svg viewBox="0 0 280 34" className={`w-full ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`sc-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s1} />
              <stop offset="100%" stopColor={s2} />
            </linearGradient>
          </defs>
          <path
            d="M28 8 C28 2, 252 2, 252 8 C252 16, 232 18, 224 28 C218 34, 210 18, 198 16 C182 14, 174 30, 166 28 C156 26, 154 14, 140 16 C124 18, 118 33, 108 30 C98 27, 94 14, 78 16 C64 18, 56 28, 48 22 C40 16, 28 16, 28 8Z"
            fill={`url(#sc-${uid})`}
          />
          <path d="M46 8 Q140 4 232 8" stroke="rgba(255,255,255,0.52)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    }

    case 'veg-lettuce':
      return (
        <svg viewBox="0 0 280 34" className={`w-full ${className}`} aria-hidden="true">
          <path
            d="M8 20 C22 4, 42 28, 62 10 C82 -2, 102 28, 124 10 C142 -2, 164 26, 186 8 C206 -2, 228 26, 248 10 C260 2, 270 16, 272 22 C244 34, 206 24, 182 32 C156 36, 124 24, 98 32 C68 36, 36 28, 8 20Z"
            fill="#66B836"
            stroke="#3B7E1C"
            strokeWidth="1.5"
          />
          <path d="M24 18 Q140 8 256 18" stroke="#A6E66D" strokeWidth="2.5" fill="none" opacity="0.65" />
        </svg>
      );

    case 'veg-tomato':
      return (
        <svg viewBox="0 0 280 28" className={`w-full ${className}`} aria-hidden="true">
          <rect x="26" y="4" width="112" height="20" rx="9" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />
          <rect x="142" y="4" width="112" height="20" rx="9" fill="#E12D2D" stroke="#991B1B" strokeWidth="1.5" />
          <ellipse cx="82" cy="10" rx="34" ry="2.5" fill="white" opacity="0.3" />
          <ellipse cx="198" cy="10" rx="34" ry="2.5" fill="white" opacity="0.3" />
        </svg>
      );

    case 'veg-jalapeno':
      return (
        <svg viewBox="0 0 280 26" className={`w-full ${className}`} aria-hidden="true">
          {[58, 114, 168, 222].map((cx, i) => (
            <g key={i}>
              <ellipse cx={cx} cy="13" rx="22" ry="9" fill="#468C25" stroke="#285B12" strokeWidth="2" />
              <ellipse cx={cx} cy="13" rx="12" ry="4.5" fill="#9BD163" />
              <circle cx={cx - 4} cy="13" r="1.8" fill="#FEF3C7" />
              <circle cx={cx + 4} cy="13" r="1.8" fill="#FEF3C7" />
            </g>
          ))}
        </svg>
      );

    case 'veg-onion':
      return (
        <svg viewBox="0 0 280 24" className={`w-full ${className}`} aria-hidden="true">
          {[68, 140, 212].map((cx, i) => (
            <g key={i}>
              <ellipse cx={cx} cy="12" rx="32" ry="8.5" fill="none" stroke="#8C2F6B" strokeWidth="5" />
              <ellipse cx={cx} cy="12" rx="29" ry="6.5" fill="none" stroke="#E5A2CE" strokeWidth="1.8" />
            </g>
          ))}
        </svg>
      );

    case 'veg-rings':
      return (
        <svg viewBox="0 0 280 34" className={`w-full ${className}`} aria-hidden="true">
          {[84, 196].map((cx, i) => (
            <g key={i}>
              <ellipse cx={cx} cy="18" rx="48" ry="11" fill="none" stroke="#D98B20" strokeWidth="11" />
              <ellipse cx={cx} cy="18" rx="48" ry="11" fill="none" stroke="#F8C862" strokeWidth="3.5" strokeDasharray="8 6" />
            </g>
          ))}
        </svg>
      );

    case 'veg-pickles':
      return (
        <svg viewBox="0 0 280 24" className={`w-full ${className}`} aria-hidden="true">
          {[66, 140, 214].map((cx, i) => (
            <g key={i}>
              <ellipse cx={cx} cy="12" rx="26" ry="8" fill="#7D9834" stroke="#4B6216" strokeWidth="2" />
              <ellipse cx={cx} cy="12" rx="16" ry="4" fill="#A6C153" opacity="0.65" />
            </g>
          ))}
        </svg>
      );

    case 'veg-coleslaw':
      return (
        <svg viewBox="0 0 280 30" className={`w-full ${className}`} aria-hidden="true">
          <path d="M24 22 Q140 -6 256 22 Q140 30 24 22Z" fill="#EFE6C4" stroke="#C8B986" strokeWidth="1.5" />
          <g strokeWidth="3" strokeLinecap="round">
            <line x1="60" y1="15" x2="90" y2="11" stroke="#F97316" />
            <line x1="126" y1="10" x2="158" y2="16" stroke="#A855F7" />
            <line x1="184" y1="13" x2="216" y2="9" stroke="#F97316" />
            <line x1="94" y1="18" x2="122" y2="19" stroke="#22C55E" />
          </g>
        </svg>
      );

    case 'veg-avocado':
      return (
        <svg viewBox="0 0 280 28" className={`w-full ${className}`} aria-hidden="true">
          {[76, 140, 204].map((cx, i) => (
            <path
              key={i}
              d={`M${cx - 32} 22 Q${cx} -2 ${cx + 32} 22 Q${cx} 26 ${cx - 32} 22Z`}
              fill="#A6CE4C"
              stroke="#486E1D"
              strokeWidth="2"
            />
          ))}
        </svg>
      );

    case 'veg-egg':
      return (
        <svg viewBox="0 0 280 30" className={`w-full ${className}`} aria-hidden="true">
          <path d="M24 18 C24 6, 98 4, 140 8 C192 4, 256 6, 256 18 C256 26, 204 28, 140 26 C76 28, 24 26, 24 18Z" fill="#FFFDF5" stroke="#E4DAC2" strokeWidth="1.5" />
          <ellipse cx="140" cy="14" rx="28" ry="9" fill="#FBBF24" />
          <ellipse cx="132" cy="11" rx="9" ry="3" fill="#FEF3C7" opacity="0.85" />
        </svg>
      );

    default:
      return null;
  }
}

/**
 * Rich, recognizable volumetric circular icon art for builder discs & the 10 hero badges.
 * Unlike flat side-view slices, these fill the circle with unmistakable food silhouettes!
 */
export function IngredientThumb({ id }: { id: string }) {
  switch (id) {
    case 'bun-brioche':
    case 'bun-sesame':
    case 'bun-pretzel':
    case 'bun-potato': {
      const fill =
        id === 'bun-pretzel' ? '#70381C' : id === 'bun-potato' ? '#EAA83E' : id === 'bun-sesame' ? '#D6892E' : '#E59A38';
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <circle cx="32" cy="32" r="24" fill={fill} />
          <ellipse cx="26" cy="22" rx="10" ry="5" fill="white" opacity="0.24" />
          {id === 'bun-pretzel' ? (
            <g stroke="#F0D09E" strokeWidth="3.2" strokeLinecap="round">
              <line x1="20" y1="22" x2="32" y2="34" />
              <line x1="44" y1="22" x2="32" y2="34" />
            </g>
          ) : (
            <g fill="#FFF4D6" opacity={id === 'bun-sesame' ? '0.96' : '0.55'}>
              <ellipse cx="22" cy="28" rx="3" ry="1.6" transform="rotate(-20 22 28)" />
              <ellipse cx="34" cy="20" rx="3" ry="1.6" transform="rotate(15 34 20)" />
              <ellipse cx="42" cy="30" rx="3" ry="1.6" transform="rotate(25 42 30)" />
              <ellipse cx="30" cy="38" rx="3" ry="1.6" transform="rotate(-10 30 38)" />
              <ellipse cx="40" cy="42" rx="2.8" ry="1.5" transform="rotate(12 40 42)" />
            </g>
          )}
        </svg>
      );
    }
    case 'bun-lettuce':
    case 'veg-lettuce':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <path
            d="M32 8 C42 6, 48 16, 54 22 C60 28, 52 38, 52 46 C46 54, 38 52, 32 56 C24 52, 16 56, 12 46 C10 38, 6 28, 12 20 C18 14, 24 8, 32 8Z"
            fill="#66B836"
            stroke="#3B7E1C"
            strokeWidth="2"
          />
          <path d="M32 14 L32 48 M32 28 L20 22 M32 34 L44 26 M32 40 L22 44" stroke="#B6EE7E" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'patty-iraqi':
    case 'patty-smash':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <circle cx="32" cy="33" r="23" fill={id === 'patty-smash' ? '#431C10' : '#5B2818'} stroke="#2C1108" strokeWidth="2" />
          <g stroke="#291007" strokeWidth="3.5" strokeLinecap="round" opacity="0.65">
            <line x1="18" y1="26" x2="36" y2="16" />
            <line x1="18" y1="38" x2="46" y2="22" />
            <line x1="26" y1="48" x2="48" y2="35" />
          </g>
          <ellipse cx="26" cy="24" rx="8" ry="3" fill="#B56E4C" opacity="0.35" />
        </svg>
      );
    case 'patty-crispy':
    case 'patty-grilled':
    case 'patty-veggie': {
      const bg = id === 'patty-crispy' ? '#DA8B26' : id === 'patty-grilled' ? '#B97336' : '#65853B';
      const stroke = id === 'patty-crispy' ? '#9B5112' : id === 'patty-grilled' ? '#7A4218' : '#3E5720';
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <path d="M12 34 C10 18, 22 10, 34 12 C48 10, 56 22, 52 38 C50 50, 36 56, 22 50 C14 46, 12 40, 12 34Z" fill={bg} stroke={stroke} strokeWidth="2" />
          {id === 'patty-crispy' && (
            <g fill="#FAD074" opacity="0.68">
              <circle cx="24" cy="24" r="3.5" />
              <circle cx="38" cy="26" r="4" />
              <circle cx="28" cy="38" r="3.5" />
              <circle cx="40" cy="40" r="2.8" />
            </g>
          )}
          {id === 'patty-grilled' && (
            <g stroke="#5B2E10" strokeWidth="3" strokeLinecap="round" opacity="0.6">
              <line x1="20" y1="26" x2="38" y2="18" />
              <line x1="20" y1="38" x2="44" y2="28" />
            </g>
          )}
          {id === 'patty-veggie' && (
            <g fill="#A3E635">
              <circle cx="24" cy="28" r="2.5" />
              <circle cx="38" cy="24" r="2.5" />
              <circle cx="34" cy="40" r="2.5" />
            </g>
          )}
        </svg>
      );
    }
    case 'cheese-american':
    case 'cheese-cheddar':
    case 'cheese-swiss': {
      const col = id === 'cheese-swiss' ? '#F6E499' : id === 'cheese-cheddar' ? '#F59A1D' : '#FFC533';
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <path d="M12 18 L52 14 L54 44 L10 48 Z" fill={col} stroke="#C97A0C" strokeWidth="1.5" />
          <path d="M18 47 C20 56, 26 56, 28 46 M38 45 C40 55, 46 55, 48 44" fill={col} />
          {id === 'cheese-swiss' && (
            <g fill="#C6AD52" opacity="0.7">
              <circle cx="26" cy="28" r="4" />
              <circle cx="40" cy="32" r="5" />
              <circle cx="32" cy="40" r="2.8" />
            </g>
          )}
        </svg>
      );
    }
    case 'sauce-classic':
    case 'sauce-dynamite':
    case 'sauce-cheddar':
    case 'sauce-bbq':
    case 'sauce-garlic':
    case 'sauce-buffalo':
    case 'sauce-truffle':
    case 'sauce-honey':
    case 'sauce-ranch': {
      const col: Record<string, string> = {
        'sauce-classic': '#E98B5B',
        'sauce-dynamite': '#E5421D',
        'sauce-cheddar': '#F7B41C',
        'sauce-bbq': '#632317',
        'sauce-garlic': '#F5EDD8',
        'sauce-buffalo': '#C82323',
        'sauce-truffle': '#837362',
        'sauce-honey': '#E6AA1E',
        'sauce-ranch': '#F3F0E7',
      };
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#FFFFFF" stroke="rgba(0,0,0,0.12)" strokeWidth="2" />
          <circle cx="32" cy="32" r="17" fill={col[id] || '#F5A623'} />
          <path d="M22 26 Q32 20 42 26" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.55" />
          <circle cx="24" cy="36" r="2.2" fill="white" opacity="0.4" />
        </svg>
      );
    }
    case 'veg-tomato':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <circle cx="32" cy="32" r="23" fill="#DC2626" stroke="#991B1B" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="17" fill="#EF4444" />
          <g fill="#FEE2E2" opacity="0.85">
            <ellipse cx="26" cy="24" rx="2.5" ry="4" transform="rotate(-25 26 24)" />
            <ellipse cx="38" cy="24" rx="2.5" ry="4" transform="rotate(25 38 24)" />
            <ellipse cx="26" cy="40" rx="2.5" ry="4" transform="rotate(25 26 40)" />
            <ellipse cx="38" cy="40" rx="2.5" ry="4" transform="rotate(-25 38 40)" />
          </g>
        </svg>
      );
    case 'veg-jalapeno':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#4B8E2C" stroke="#285B12" strokeWidth="3" />
          <circle cx="32" cy="32" r="14" fill="#9BD163" />
          <circle cx="27" cy="28" r="2.3" fill="#FEF3C7" />
          <circle cx="37" cy="29" r="2.3" fill="#FEF3C7" />
          <circle cx="32" cy="38" r="2.3" fill="#FEF3C7" />
        </svg>
      );
    case 'veg-onion':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="none" stroke="#8C2F6B" strokeWidth="5.5" />
          <circle cx="32" cy="32" r="15" fill="none" stroke="#D98BBF" strokeWidth="4" />
          <circle cx="32" cy="32" r="8" fill="none" stroke="#8C2F6B" strokeWidth="3.5" />
        </svg>
      );
    case 'veg-rings':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <circle cx="32" cy="32" r="20" fill="none" stroke="#D98B20" strokeWidth="11" />
          <circle cx="32" cy="32" r="20" fill="none" stroke="#FAD074" strokeWidth="3" strokeDasharray="6 5" />
        </svg>
      );
    case 'veg-pickles':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#7D9834" stroke="#4B6216" strokeWidth="3" strokeDasharray="4 2" />
          <circle cx="32" cy="32" r="14" fill="#A6C153" />
          <circle cx="28" cy="29" r="2" fill="#ECFCCB" />
          <circle cx="36" cy="35" r="2" fill="#ECFCCB" />
        </svg>
      );
    case 'veg-coleslaw':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <circle cx="32" cy="32" r="21" fill="#F2EAD0" stroke="#C8B986" strokeWidth="2" />
          <g strokeWidth="3.2" strokeLinecap="round">
            <line x1="20" y1="26" x2="34" y2="20" stroke="#F97316" />
            <line x1="26" y1="36" x2="44" y2="30" stroke="#A855F7" />
            <line x1="22" y1="42" x2="38" y2="44" stroke="#22C55E" />
          </g>
        </svg>
      );
    case 'veg-avocado':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <path d="M16 42 Q32 6 48 42 Q32 54 16 42Z" fill="#A6CE4C" stroke="#486E1D" strokeWidth="3" />
          <circle cx="32" cy="34" r="7" fill="#6E3B1E" />
        </svg>
      );
    case 'veg-egg':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
          <path d="M12 34 C10 18, 28 12, 40 16 C54 20, 56 38, 44 48 C30 56, 14 48, 12 34Z" fill="#FFFDF5" stroke="#DDD2BA" strokeWidth="2" />
          <circle cx="32" cy="32" r="10" fill="#FBBF24" />
          <circle cx="29" cy="29" r="3" fill="#FEF3C7" />
        </svg>
      );
    default:
      return <BurgerLayerArt id={id} />;
  }
}
