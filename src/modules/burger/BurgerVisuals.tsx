/**
 * 100% REAL PHOTOREALISTIC INGREDIENT PHOTOGRAPHY — carefully proportioned
 * so buns, patties, melted cheese, sauces, and veggies align naturally with zero seams!
 */

export function getBunTopSrc(id: string): string {
  if (id === 'bun-pretzel') return './assets/layers/bun-top-pretzel.png';
  if (id === 'bun-lettuce') return './assets/layers/lettuce.png';
  return './assets/layers/bun-top.png';
}

export function getBunBottomSrc(id: string): string {
  if (id === 'bun-pretzel') return './assets/layers/bun-bottom-pretzel.png';
  if (id === 'bun-lettuce') return './assets/layers/lettuce.png';
  return './assets/layers/bun-bottom.png';
}

export function getLayerSrc(id: string): string {
  switch (id) {
    case 'patty-iraqi':
    case 'patty-smash':
      return './assets/layers/patty.png';
    case 'patty-crispy':
    case 'patty-grilled':
      return './assets/layers/patty-crispy.png';
    case 'patty-veggie':
      return './assets/layers/lettuce.png';
    case 'cheese-american':
    case 'cheese-cheddar':
    case 'cheese-swiss':
      return './assets/layers/cheese-patty.png';
    case 'sauce-dynamite':
    case 'sauce-buffalo':
    case 'sauce-classic':
      return './assets/layers/sauce.png';
    case 'sauce-cheddar':
    case 'sauce-honey':
      return './assets/layers/sauce-cheddar.png';
    case 'sauce-bbq':
      return './assets/layers/sauce-bbq.png';
    case 'sauce-garlic':
    case 'sauce-ranch':
      return './assets/layers/sauce-garlic.png';
    case 'sauce-truffle':
      return './assets/layers/sauce-truffle.png';
    case 'veg-lettuce':
      return './assets/layers/lettuce.png';
    case 'veg-tomato':
      return './assets/layers/tomato.png';
    case 'veg-jalapeno':
      return './assets/layers/jalapeno.png';
    case 'veg-onion':
      return './assets/layers/onion-red.png';
    case 'veg-rings':
      return './assets/layers/rings.png';
    case 'veg-pickles':
      return './assets/layers/jalapeno.png';
    case 'veg-avocado':
      return './assets/layers/lettuce.png';
    case 'veg-coleslaw':
      return './assets/layers/sauce-garlic.png';
    case 'veg-egg':
      return './assets/layers/cheese-patty.png';
    default:
      return './assets/layers/patty.png';
  }
}

const SOFT_SEAM_MASK: React.CSSProperties = {
  maskImage: 'linear-gradient(to bottom, transparent 0%, black 12%, black 90%, transparent 100%)',
  WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 12%, black 90%, transparent 100%)',
};

export function BunTopArt({ id, className = '' }: { id: string; className?: string }) {
  return (
    <img
      src={getBunTopSrc(id)}
      alt=""
      draggable={false}
      className={`pointer-events-none mx-auto w-[78%] select-none object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.28)] ${className}`}
    />
  );
}

export function BunBottomArt({ id, className = '' }: { id: string; className?: string }) {
  return (
    <img
      src={getBunBottomSrc(id)}
      alt=""
      draggable={false}
      className={`pointer-events-none mx-auto w-[78%] select-none object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.3)] ${className}`}
    />
  );
}

export function BurgerLayerArt({ id, className = '' }: { id: string; className?: string }) {
  const isSauce = id.startsWith('sauce-');
  const isCheese = id.startsWith('cheese-');
  const isRings = id === 'veg-rings' || id === 'veg-onion';
  const widthCls = isSauce ? 'w-[62%]' : isRings ? 'w-[70%]' : isCheese ? 'w-[80%]' : 'w-[78%]';
  const applyFeather = isRings || id.startsWith('patty-') || isCheese || id === 'veg-tomato' || id === 'veg-jalapeno';

  return (
    <img
      src={getLayerSrc(id)}
      alt=""
      draggable={false}
      style={applyFeather ? SOFT_SEAM_MASK : undefined}
      className={`pointer-events-none mx-auto select-none object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.24)] ${widthCls} ${className}`}
    />
  );
}

export function IngredientThumb({ id }: { id: string }) {
  const src = id.startsWith('bun-') ? getBunTopSrc(id) : getLayerSrc(id);
  const isWide = id.startsWith('sauce-') || id === 'veg-rings';
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      className={`pointer-events-none select-none object-contain drop-shadow-[0_3px_5px_rgba(0,0,0,0.22)] ${
        isWide ? 'h-12 w-14' : 'h-14 w-14'
      }`}
    />
  );
}
