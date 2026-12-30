import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { INGREDIENT_MAP } from './data';
import { BunBottomArt, BunTopArt, BurgerLayerArt } from './BurgerVisuals';

interface BurgerStage3DProps {
  bunId: string;
  layers: { uid: string; id: string }[];
  exploded?: boolean;
  sealed?: boolean;
  compact?: boolean;
  interactiveTilt?: boolean;
  isDragOver?: boolean;
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: () => void;
  onDropIngredient?: (ingId: string) => void;
  className?: string;
}

/**
 * Interactive 3D-depth burger stack on a dark circular slate plate.
 * Plate & contact shadow sit cleanly OUTSIDE preserve-3d to eliminate
 * Chromium gray-box compositing artifacts across Desktop & Mobile!
 */
export function BurgerStage3D({
  bunId,
  layers,
  exploded = false,
  sealed = false,
  compact = false,
  interactiveTilt = true,
  isDragOver = false,
  onDragOver,
  onDragLeave,
  onDropIngredient,
  className = '',
}: BurgerStage3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 4, ry: -5 });

  const handleMove = (e: React.PointerEvent) => {
    if (!interactiveTilt || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 16 + 4, ry: nx * 22 });
  };

  const resetTilt = () => setTilt({ rx: 4, ry: -5 });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const ingId = e.dataTransfer.getData('text/plain');
    if (ingId && onDropIngredient) onDropIngredient(ingId);
  };

  const widthPx = compact ? 148 : 230;
  const gapExtra = exploded ? (compact ? 8 : 20) : 0;
  const hoverGap = sealed ? 0 : exploded ? (compact ? 16 : 36) : layers.length === 0 ? 18 : 10;
  const stepRatio = compact ? 0.52 : 0.62;

  // Calculate cumulative vertical heights bottom-to-top (100% declarative!)
  let accY = compact ? 16 : 26;
  const positioned = layers.map((entry, idx) => {
    const meta = INGREDIENT_MAP.get(entry.id);
    const step = (meta ? meta.height : 12) + gapExtra;
    const y = accY;
    accY += step * stepRatio;
    return { ...entry, meta, y, idx, side: idx % 2 === 0 ? 1 : -1 };
  });

  const topBunY = accY + (compact ? 2 : 6) + hoverGap;
  const totalHeight = Math.max(compact ? 132 : 210, topBunY + (compact ? 58 : 88));

  return (
    <div
      ref={stageRef}
      onPointerMove={handleMove}
      onPointerLeave={resetTilt}
      onDragOver={(e) => {
        if (onDragOver) {
          e.preventDefault();
          onDragOver(e);
        }
      }}
      onDragLeave={onDragLeave}
      onDrop={handleDrop}
      className={`relative flex flex-col items-center justify-end select-none ${className}`}
      style={{ paddingBottom: compact ? 12 : 18 }}
    >
      {/* Flat 2D oval slate plate & contact shadow (zero preserve-3d box artifact!) */}
      <div
        className={`slate-plate pointer-events-none absolute bottom-0 rounded-[50%] transition-all duration-300 ${
          isDragOver ? 'ring-4 ring-amber-400/90' : ''
        }`}
        style={{
          width: compact ? 188 : 286,
          height: compact ? 36 : 54,
          zIndex: 0,
        }}
      />
      <div
        className="pointer-events-none absolute rounded-[50%] bg-black/50"
        style={{
          bottom: compact ? 12 : 18,
          width: compact ? 132 : 204,
          height: compact ? 12 : 18,
          filter: 'blur(5px)',
          zIndex: 1,
        }}
      />

      {/* Dropzone hint ring when dragging */}
      <AnimatePresence>
        {isDragOver && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            className="pointer-events-none absolute inset-x-4 -top-2 bottom-2 z-40 rounded-[36px] border-2 border-dashed border-amber-500 bg-amber-400/10"
          />
        )}
      </AnimatePresence>

      {/* 3D Tilted Stack Wrapper */}
      <div className="perspective-stage relative z-10 flex items-end justify-center">
        <motion.div
          className="preserve-3d relative origin-bottom"
          animate={interactiveTilt ? { rotateX: tilt.rx, rotateY: tilt.ry } : undefined}
          transition={{ type: 'spring', stiffness: 170, damping: 20 }}
          style={{ width: widthPx, height: totalHeight }}
        >
          {/* Bottom bun sits directly on plate shadow */}
          <div className="absolute inset-x-0 bottom-0" style={{ zIndex: 2 }}>
            <BunBottomArt id={bunId} />
          </div>

          {/* Dynamic Ingredient Layers — spin & drop from alternating sides! */}
          <AnimatePresence initial={false}>
            {positioned.map((layer) => (
              <motion.div
                key={layer.uid}
                initial={{
                  opacity: 0,
                  y: -130,
                  x: layer.side * 44,
                  rotate: layer.side * 14,
                  scale: 0.8,
                }}
                animate={{
                  opacity: 1,
                  y: -layer.y,
                  x: 0,
                  rotate: 0,
                  scale: 1,
                }}
                exit={{ opacity: 0, scale: 0.7, x: -layer.side * 50, rotate: -10 }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 22,
                  mass: 0.85,
                }}
                className="absolute inset-x-0 bottom-1 drop-shadow-[0_4px_5px_rgba(0,0,0,0.22)]"
                style={{ zIndex: 5 + layer.idx }}
              >
                <BurgerLayerArt id={layer.id} />
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Top Bun — gently hovers while building, slams down cleanly when sealed! */}
          <motion.div
            animate={{
              y: -topBunY,
              rotate: sealed ? 0 : exploded ? -5 : -1.5,
              scale: sealed ? 1.02 : 1,
            }}
            transition={{
              type: 'spring',
              stiffness: sealed ? 420 : 220,
              damping: sealed ? 16 : 22,
            }}
            className="absolute inset-x-0 bottom-1 drop-shadow-[0_8px_10px_rgba(0,0,0,0.25)]"
            style={{ zIndex: 40 }}
          >
            <BunTopArt id={bunId} />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
