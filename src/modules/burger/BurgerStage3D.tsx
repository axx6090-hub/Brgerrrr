import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { INGREDIENT_MAP } from "./data";
import { BunBottomArt, BunTopArt, BurgerLayerArt } from "./BurgerVisuals";
import { SteamEffect } from "../../shared/SteamEffect";

interface BurgerStage3DProps {
  bunId: string;
  layers: { uid: string; id: string }[];
  exploded?: boolean;
  sealed?: boolean;
  isDragOver?: boolean;
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: () => void;
  onDropIngredient?: (ingId: string) => void;
  className?: string;
}

/**
 * Interactive 3D photorealistic burger stack on a REAL matte black stone slate plate
 * with live rising hot steam, drag-and-drop dropzone, spin-drop entry, Exploded View,
 * and Carte-style Top-Bun Slam!
 */
export function BurgerStage3D({
  bunId,
  layers,
  exploded = false,
  sealed = false,
  isDragOver = false,
  onDragOver,
  onDragLeave,
  onDropIngredient,
  className = "",
}: BurgerStage3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 3, ry: -4 });

  const handleMove = (e: React.PointerEvent) => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !stageRef.current
    )
      return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 12 + 3, ry: nx * 18 });
  };

  const resetTilt = () => setTilt({ rx: 3, ry: -4 });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const ingId = e.dataTransfer.getData("text/plain");
    if (ingId && onDropIngredient) onDropIngredient(ingId);
  };

  const gapExtra = exploded ? 22 : 0;
  const hoverGap = sealed ? -7 : exploded ? 30 : 3;

  let accY = bunId === "bun-lettuce" ? 22 : 36;
  const positioned = layers.map((entry, idx) => {
    const meta = INGREDIENT_MAP.get(entry.id);
    const step = (meta ? meta.height : 14) + gapExtra;
    const y = accY;
    accY += step * (exploded ? 1 : 1.12);
    return { ...entry, meta, y, idx, side: idx % 2 === 0 ? 1 : -1 };
  });

  const topBunY = accY + 4 + hoverGap;
  const totalHeight = topBunY + (bunId === "bun-lettuce" ? 66 : 111);
  const zoom = Math.min(
    Math.min(1.16, (window.innerWidth - 46) / 248),
    (window.innerWidth < 1024
      ? Math.min(282, window.innerHeight * 0.31)
      : 372) / totalHeight,
  );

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
      className={`relative flex flex-col items-center justify-end overflow-visible select-none ${className}`}
      style={{
        paddingBottom: 22,
        height: Math.max(191, totalHeight * zoom + 24),
      }}
    >
      {/* Live hot steam rising behind & around the burger! */}
      <SteamEffect intensity={layers.length >= 2 ? "heavy" : "medium"} />

      {/* Spotless beveled matte black slate plate + soft contact shadow (Carte-exact!) */}
      <div
        data-plate=""
        className={`slate-plate pointer-events-none absolute bottom-1 transition-all duration-300 ${
          isDragOver ? "scale-105 ring-4 ring-amber-400/90" : ""
        }`}
        style={{
          width: 300,
          background:
            "center / 100% 100% no-repeat url(./assets/studio/plate.png)",
          filter: "drop-shadow(0 9px 6px #2f1b163a)",
          height: 58,
          zIndex: 0,
        }}
      />
      <div
        className="pointer-events-none absolute rounded-[50%] bg-black/55"
        style={{
          bottom: 18,
          width: 210,
          height: 22,
          filter: "blur(7px)",
          zIndex: 1,
        }}
      />

      {/* Dropzone ring while dragging */}
      <AnimatePresence>
        {isDragOver && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            className="pointer-events-none absolute inset-x-3 top-0 bottom-2 z-40 rounded-[36px] border-2 border-dashed border-amber-500 bg-amber-400/10"
          />
        )}
      </AnimatePresence>

      {/* 3D Tilted Stack Wrapper */}
      <div
        className="perspective-stage relative z-10 flex items-end justify-center"
        style={{ height: 0 }}
      >
        <motion.div
          className="preserve-3d relative origin-bottom"
          animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
          transition={{ type: "spring", stiffness: 170, damping: 20 }}
          style={{
            width: 248,
            height: totalHeight,
            flexShrink: 0,
            scale: zoom,
          }}
        >
          {/* Real bottom brioche / pretzel bun */}
          <div className="absolute inset-x-0 bottom-2" style={{ zIndex: 2 }}>
            <BunBottomArt id={bunId} />
          </div>

          {/* Dynamic REAL photorealistic ingredient layers */}
          <AnimatePresence initial={false}>
            {positioned.map((layer) => (
              <motion.div
                key={layer.uid}
                initial={{
                  opacity: 0,
                  y: -150,
                  x: layer.side * 46,
                  rotate: layer.side * 12,
                  scale: 0.82,
                }}
                animate={{
                  opacity: 1,
                  y: -layer.y,
                  x: 0,
                  rotate: 0,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  scale: 0.72,
                  x: -layer.side * 50,
                  rotate: -10,
                }}
                transition={{
                  type: "spring",
                  stiffness: 290,
                  damping: 22,
                  mass: 0.85,
                }}
                className="absolute inset-x-0 bottom-2"
                style={{ zIndex: 5 + layer.idx }}
              >
                <BurgerLayerArt id={layer.id} />
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Real glossy top brioche/pretzel bun — slams down when sealed! */}
          <motion.div
            animate={{
              y: -topBunY,
              rotate: sealed ? 0 : exploded ? -4 : -1,
              scale: sealed ? 1.02 : 1,
            }}
            transition={{
              type: "spring",
              stiffness: sealed ? 420 : 210,
              damping: sealed ? 16 : 22,
            }}
            className="absolute inset-x-0 bottom-2"
            style={{ zIndex: 45 }}
          >
            <BunTopArt id={bunId} />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
