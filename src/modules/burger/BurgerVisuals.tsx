/**
 * 100% REAL PHOTOREALISTIC INGREDIENT PHOTOGRAPHY — zero cartoon SVG shapes!
 * All cutouts live cleanly in ./assets/layers/*.png with feathered transparency.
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

export function BunTopArt({ id, className = '' }: { id: string; className?: string }) {
  return (
    <img
      src={getBunTopSrc(id)}
      alt=""
      draggable={false}
      className={`pointer-events-none mx-auto w-[92%] select-none object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.3)] ${className}`}
    />
  );
}

export function BunBottomArt({ id, className = '' }: { id: string; className?: string }) {
  return (
    <img
      src={getBunBottomSrc(id)}
      alt=""
      draggable={false}
      className={`pointer-events-none mx-auto w-[92%] select-none object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.3)] ${className}`}
    />
  );
}

export function BurgerLayerArt({ id, className = '' }: { id: string; className?: string }) {
  const isSauce = id.startsWith('sauce-');
  const isCheese = id.startsWith('cheese-');
  return (
    <img
      src={getLayerSrc(id)}
      alt=""
      draggable={false}
      className={`pointer-events-none mx-auto select-none object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.28)] ${
        isSauce ? 'w-[86%]' : isCheese ? 'w-[96%]' : 'w-[94%]'
      } ${className}`}
    />
  );
}

export function IngredientThumb({ id }: { id: string }) {
  const src = id.startsWith('bun-') ? getBunTopSrc(id) : getLayerSrc(id);
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      className="pointer-events-none h-14 w-14 scale-110 select-none object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.25)]"
    />
  );
}
