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
 * Supports: mouse/touch 3D tilt, exploded layer separation, alternating drop+spin entry,
 * HTML5 drag-and-drop onto the plate, and the Carte-style Top-Bun Slam!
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
  const [tilt, setTilt] = useState({ rx: 6, ry: -6 });

  const handleMove = (e: React.PointerEvent) => {
    if (!interactiveTilt || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 18 + 4, ry: nx * 24 });
  };

  const resetTilt = () => setTilt({ rx: 6, ry: -6 });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const ingId = e.dataTransfer.getData('text/plain');
    if (ingId && onDropIngredient) onDropIngredient(ingId);
  };

  const scaleFactor = compact ? 0.56 : layers.length > 7 ? 0.78 : layers.length > 5 ? 0.88 : 1;
  const widthPx = compact ? 156 : 244;
  const gapExtra = exploded ? (compact ? 12 : 24) : 0;
  const hoverGap = sealed ? 0 : exploded ? (compact ? 26 : 56) : layers.length === 0 ? (compact ? 22 : 42) : compact ? 14 : 26;

  // Calculate cumulative vertical heights bottom-to-top (100% declarative!)
  let accY = 0;
  const positioned = layers.map((entry, idx) => {
    const meta = INGREDIENT_MAP.get(entry.id);
    const step = (meta ? meta.height : 12) + gapExtra;
    const y = accY + step;
    accY += step * 0.72;
    return { ...entry, meta, y, idx, side: idx % 2 === 0 ? 1 : -1 };
  });

  const topBunY = accY + (compact ? 20 : 32) + hoverGap;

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
      className={`perspective-stage relative flex items-end justify-center select-none ${className}`}
      style={{ minHeight: compact ? 145 : Math.min(350, Math.max(255, 195 + accY * scaleFactor)) }}
    >
      <motion.div
        className="preserve-3d relative flex items-end justify-center"
        animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
        transition={{ type: 'spring', stiffness: 160, damping: 20 }}
        style={{ width: widthPx }}
      >
        {/* Black circular slate plate (Carte signature!) */}
        <div
          className={`slate-plate pointer-events-none absolute -bottom-3 rounded-[50%] transition-all duration-300 ${
            isDragOver ? 'ring-4 ring-amber-400/80 ring-offset-2 ring-offset-transparent' : ''
          }`}
          style={{
            width: compact ? 190 : 300,
            height: compact ? 46 : 74,
            transform: 'rotateX(72deg) translateZ(-12px)',
          }}
        />

        {/* Dropzone hint ring when dragging */}
        <AnimatePresence>
          {isDragOver && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="pointer-events-none absolute inset-x-0 -top-4 bottom-0 z-40 rounded-[40px] border-2 border-dashed border-amber-500 bg-amber-400/10"
            />
          )}
        </AnimatePresence>

        {/* Ground contact shadow */}
        <div
          className="pointer-events-none absolute bottom-1 rounded-[50%] bg-black/45 blur-md"
          style={{ width: widthPx * 0.88, height: compact ? 16 : 24 }}
        />

        {/* Stack wrapper */}
        <div
          className="preserve-3d relative origin-bottom"
          style={{
            width: widthPx,
            height: Math.max(compact ? 120 : 210, topBunY + 70),
            transform: `scale(${scaleFactor})`,
          }}
        >
          {/* Bottom bun */}
          <div
            className="absolute inset-x-0 bottom-0"
            style={{ zIndex: 2, transform: 'translateZ(6px)' }}
          >
            <BunBottomArt id={bunId} />
          </div>

          {/* Dynamic Ingredient Layers — spin & drop from alternating sides! */}
          <AnimatePresence initial={false}>
            {positioned.map((layer) => (
              <motion.div
                key={layer.uid}
                initial={{
                  opacity: 0,
                  y: -150,
                  x: layer.side * 55,
                  rotate: layer.side * 16,
                  scale: 0.78,
                }}
                animate={{
                  opacity: 1,
                  y: -layer.y,
                  x: 0,
                  rotate: 0,
                  scale: 1,
                  z: exploded ? (layer.idx + 1) * 14 : layer.idx * 2,
                }}
                exit={{ opacity: 0, scale: 0.65, x: -layer.side * 60, rotate: -12 }}
                transition={{
                  type: 'spring',
                  stiffness: 290,
                  damping: 20,
                  mass: 0.9,
                }}
                className="absolute inset-x-0 bottom-2 drop-shadow-[0_6px_8px_rgba(0,0,0,0.28)]"
                style={{ zIndex: 5 + layer.idx }}
              >
                <BurgerLayerArt id={layer.id} />
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Top Bun — hovers while building, slams down cleanly when sealed! */}
          <motion.div
            animate={{
              y: -topBunY,
              rotate: sealed ? 0 : exploded ? -6 : -2,
              scale: sealed ? 1.03 : 1,
              z: exploded ? (layers.length + 2) * 16 : layers.length * 2 + 6,
            }}
            transition={{
              type: 'spring',
              stiffness: sealed ? 420 : 210,
              damping: sealed ? 16 : 22,
            }}
            className="absolute inset-x-0 bottom-2 drop-shadow-[0_12px_14px_rgba(0,0,0,0.3)]"
            style={{ zIndex: 35 }}
          >
            <BunTopArt id={bunId} />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
