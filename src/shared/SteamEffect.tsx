/**
 * Live rising hot steam / smoke plumes for burgers, pizza, and mandi feast.
 * Zero WebGL overhead — pure GPU-composited transform + opacity + soft blur.
 */
interface SteamEffectProps {
  intensity?: 'soft' | 'medium' | 'heavy';
  className?: string;
}

const PLUMES = [
  { left: '22%', delay: '0s', dur: '3.8s', w: 58, h: 120, drift: -16 },
  { left: '42%', delay: '1.1s', dur: '4.4s', w: 72, h: 145, drift: 14 },
  { left: '58%', delay: '0.5s', dur: '3.5s', w: 62, h: 128, drift: -10 },
  { left: '72%', delay: '2.0s', dur: '4.6s', w: 54, h: 112, drift: 18 },
  { left: '34%', delay: '2.6s', dur: '4.1s', w: 66, h: 138, drift: 12 },
];

export function SteamEffect({ intensity = 'medium', className = '' }: SteamEffectProps) {
  const maxOpacity = intensity === 'heavy' ? 0.58 : intensity === 'medium' ? 0.42 : 0.28;
  const activePlumes = intensity === 'soft' ? PLUMES.slice(0, 3) : PLUMES;

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 top-0 bottom-[38%] overflow-visible ${className}`}
      aria-hidden="true"
    >
      {activePlumes.map((p, idx) => (
        <span
          key={idx}
          className="steam-plume absolute bottom-[12%] rounded-full"
          style={{
            left: p.left,
            width: p.w,
            height: p.h,
            animationDelay: p.delay,
            animationDuration: p.dur,
            ['--steam-drift' as string]: `${p.drift}px`,
            ['--steam-opacity' as string]: String(maxOpacity),
          }}
        />
      ))}
    </div>
  );
}
