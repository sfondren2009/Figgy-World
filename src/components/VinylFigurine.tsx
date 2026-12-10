import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { getSpeciesById } from '../data/catalog';
import {
  getCachedPlushSnapshot,
  renderPlushSnapshotQueued,
} from '../lib/plushFigRenderer';
import { PermanentReferenceFig, REFERENCE_FIG_CONFIG } from './FigOverlayLayer';

export type PetReaction = 'idle' | 'pet' | 'feed' | 'play' | 'celebrate' | 'dress';

interface VinylFigurineProps {
  speciesId: string;
  reaction?: PetReaction;
  equippedOutfitId?: string;
  equippedHatId?: string;
  equippedAccessoryId?: string;
  equippedToyId?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  locked?: boolean;
  onClick?: () => void;
  className?: string;
}

const SIZE_MAP = {
  sm: 96,
  md: 144,
  lg: 208,
  xl: 256,
};

export function VinylFigurine({
  speciesId,
  reaction = 'idle',
  equippedOutfitId = '',
  equippedHatId = '',
  equippedAccessoryId = '',
  equippedToyId = '',
  size = 'lg',
  locked = false,
  onClick,
  className = '',
}: VinylFigurineProps) {
  const species = getSpeciesById(speciesId);
  const px = SIZE_MAP[size];

  const isLayeredReferenceFig = speciesId === 'sakura_kitsune';

  const renderOpts = {
    speciesId,
    reaction,
    equippedOutfitId,
    equippedHatId,
    equippedAccessoryId,
    equippedToyId,
    locked,
  };

  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(() => {
    if (isLayeredReferenceFig) return null;
    return getCachedPlushSnapshot(renderOpts) ?? null;
  });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    if (isLayeredReferenceFig) {
      return;
    }

    const cached = getCachedPlushSnapshot({
      speciesId,
      reaction,
      equippedOutfitId,
      equippedHatId,
      equippedAccessoryId,
      equippedToyId,
      locked,
    });
    if (cached) {
      setSnapshotUrl(cached);
      return;
    }
    setSnapshotUrl(null);

    let cancelled = false;
    void renderPlushSnapshotQueued({
      speciesId,
      reaction,
      equippedOutfitId,
      equippedHatId,
      equippedAccessoryId,
      equippedToyId,
      locked,
    }).then((url) => {
      if (!cancelled && url) setSnapshotUrl(url);
    });

    return () => {
      cancelled = true;
    };
  }, [
    isLayeredReferenceFig,
    speciesId,
    reaction,
    equippedOutfitId,
    equippedHatId,
    equippedAccessoryId,
    equippedToyId,
    locked,
  ]);

  const isHappyReaction = reaction === 'pet' || reaction === 'celebrate';

  const getMotionAnimate = () => {
    if (locked) return { y: 0, scale: 1, rotate: 0 };
    switch (reaction) {
      case 'pet':
        return {
          y: [0, -7, 0, -4, 0],
          scale: [1, 1.05, 0.97, 1.03, 1],
          rotate: [0, -3, 3, -2, 0],
        };
      case 'feed':
        return {
          y: [0, -5, 0, -4, 0],
          scale: [1, 1.04, 0.98, 1.03, 1],
        };
      case 'play':
        return {
          y: [0, -20, 0, -12, 0],
          rotate: [0, -6, 6, -3, 0],
          scale: [1, 1.05, 0.96, 1.02, 1],
        };
      case 'celebrate':
        return {
          y: [0, -22, 0, -14, 0],
          rotate: [0, 360],
          scale: [1, 1.08, 1],
        };
      case 'dress':
        return {
          scale: [1, 1.08, 0.97, 1],
          rotate: [0, -4, 4, 0],
        };
      default:
        return {
          y: [0, -4, 0],
        };
    }
  };

  const getMotionTransition = () => {
    if (reaction === 'idle') {
      return {
        duration: 3.4,
        repeat: Infinity,
        ease: 'easeInOut' as const,
      };
    }
    return {
      duration: 0.72,
      ease: 'easeOut' as const,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (locked || size === 'sm') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 10, ry: nx * 14 });
  };

  return (
    <motion.div
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      animate={getMotionAnimate()}
      transition={getMotionTransition()}
      whileHover={onClick && !locked ? { scale: 1.04 } : undefined}
      whileTap={onClick && !locked ? { scale: 0.94 } : undefined}
      className={`relative inline-flex items-center justify-center select-none ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
      style={{
        width: px,
        height: px,
        perspective: '700px',
      }}
      role={onClick ? 'button' : undefined}
      aria-label={onClick ? `Interact with ${species.name}` : species.name}
    >
      <div
        className="w-full h-full flex items-center justify-center transition-transform duration-150 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {isLayeredReferenceFig && speciesId in REFERENCE_FIG_CONFIG ? (
          <div className="w-full h-full drop-shadow-[0_10px_18px_rgba(92,50,74,0.22)]">
            <PermanentReferenceFig
              speciesId={speciesId as 'pip_bunny' | 'sakura_kitsune'}
              alt={`${species.name} permanent base collectible Fig`}
              equippedOutfitId={equippedOutfitId}
              equippedHatId={equippedHatId}
              equippedAccessoryId={equippedAccessoryId}
              equippedToyId={equippedToyId}
              locked={locked}
            />
          </div>
        ) : snapshotUrl ? (
          <img
            src={snapshotUrl}
            alt={`${species.name} 3D plush collectible Fig`}
            referrerPolicy="no-referrer"
            draggable={false}
            className={`w-full h-full object-contain drop-shadow-[0_10px_18px_rgba(92,50,74,0.22)] ${
              locked ? 'opacity-65 saturate-50' : ''
            }`}
          />
        ) : (
          <div
            className="w-3/4 h-3/4 rounded-full opacity-40"
            style={{
              background: `radial-gradient(circle at 35% 30%, ${species.palette.belly}, ${species.palette.base} 65%, ${species.palette.shade})`,
            }}
            aria-hidden="true"
          />
        )}
      </div>

      {/* Floating hearts during pet/celebrate interactions */}
      {isHappyReaction && !locked && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.7 }}
          animate={{ opacity: [0, 1, 0], y: -24, scale: [0.7, 1.15, 0.9] }}
          transition={{ duration: 0.85 }}
          className="absolute -top-1 inset-x-0 flex justify-center gap-3 pointer-events-none"
        >
          <span className="text-[#EB688E] text-sm font-bold drop-shadow-xs">♥</span>
          <span className="text-[#F4B942] text-xs font-bold drop-shadow-xs">✦</span>
          <span className="text-[#EB688E] text-sm font-bold drop-shadow-xs">♥</span>
        </motion.div>
      )}
    </motion.div>
  );
}
