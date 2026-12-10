import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getShopItemById } from '../data/catalog';
import type { OwnedPet, RoomDecoration } from '../types/app';
import { VinylFigurine, type PetReaction } from './VinylFigurine';
import { ShopItemArt, IllustratedRoomBackdrop } from './ShopItemArt';

interface PetRoomStageProps {
  pet: OwnedPet;
  roomId: string;
  reaction: PetReaction;
  dialogue: string;
  decorations?: RoomDecoration[];
  onPetClick?: () => void;
  compact?: boolean;
}

export function PetRoomStage({
  pet,
  roomId,
  reaction,
  dialogue,
  decorations = [],
  onPetClick,
  compact = false,
}: PetRoomStageProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [roomId]);

  const roomItem = getShopItemById(roomId) || getShopItemById('room_pastel_nursery');
  const roomDecorForActive = decorations.filter((d) => d.roomId === roomId);

  const leftDecor = roomDecorForActive.find((d) => d.slot === 'left');
  const rightDecor = roomDecorForActive.find((d) => d.slot === 'right');
  const floorDecor = roomDecorForActive.find((d) => d.slot === 'floor');

  return (
    <div
      className={`relative w-full overflow-hidden rounded-3xl border border-[#F2D3DF] shadow-[inset_0_2px_12px_rgba(216,90,130,0.08)] bg-gradient-to-b from-[#FFEAF2] via-[#FFF6FA] to-[#F3ECFF] ${
        compact ? 'h-64 sm:h-72' : 'h-80 sm:h-96'
      }`}
    >
      {/* Room Diorama Backdrop */}
      {roomItem?.roomImageUrl && !imgError ? (
        <img
          src={roomItem.roomImageUrl}
          alt={roomItem.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      ) : roomItem?.roomThemeStyle ? (
        <div className="absolute inset-0">
          <IllustratedRoomBackdrop item={roomItem} />
        </div>
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(160deg, ${roomItem?.swatchColor || '#F7D9DF'}44 0%, ${
              roomItem?.secondaryColor || '#FFF3EC'
            } 100%)`,
          }}
        />
      )}

      {/* Subtle warm vignette so figurine & dialogue bubble read crisply */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#332732]/20 via-transparent to-[#FFF9F6]/25 pointer-events-none" />

      {/* Placed Furniture Slots */}
      {leftDecor && (
        <div className="absolute left-4 bottom-6 sm:left-8 sm:bottom-8 pointer-events-none drop-shadow-md">
          {(() => {
            const item = getShopItemById(leftDecor.itemId);
            return item ? <ShopItemArt item={item} size={compact ? 44 : 56} /> : null;
          })()}
        </div>
      )}
      {rightDecor && (
        <div className="absolute right-4 bottom-6 sm:right-8 sm:bottom-8 pointer-events-none drop-shadow-md">
          {(() => {
            const item = getShopItemById(rightDecor.itemId);
            return item ? <ShopItemArt item={item} size={compact ? 44 : 56} /> : null;
          })()}
        </div>
      )}
      {floorDecor && (
        <div className="absolute left-1/4 bottom-4 pointer-events-none drop-shadow-md">
          {(() => {
            const item = getShopItemById(floorDecor.itemId);
            return item ? <ShopItemArt item={item} size={compact ? 38 : 48} /> : null;
          })()}
        </div>
      )}

      {/* Animated Speech Bubble */}
      <div className="relative z-10 flex flex-col items-center justify-end h-full pb-4 sm:pb-6 px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={dialogue}
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-1 max-w-xs sm:max-w-sm bg-white/95 backdrop-blur-sm text-[#332732] px-4 py-2 rounded-2xl shadow-sm border border-[#EFE2E8] text-center text-xs sm:text-sm font-medium relative"
          >
            {dialogue}
            <span className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-3 h-3 bg-white border-r border-b border-[#EFE2E8] rotate-45" />
          </motion.div>
        </AnimatePresence>

        {/* Interactive Vinyl Figurine */}
        <VinylFigurine
          speciesId={pet.speciesId}
          reaction={reaction}
          equippedOutfitId={pet.equippedOutfitId}
          equippedHatId={pet.equippedHatId}
          equippedAccessoryId={pet.equippedAccessoryId}
          equippedToyId={pet.equippedToyId}
          size={compact ? 'md' : 'lg'}
          onClick={onPetClick}
        />
      </div>
    </div>
  );
}
