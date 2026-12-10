import React, { useState } from 'react';
import { Heart, Cookie, Sparkles, Gift, Edit2, Bookmark, Check, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SHOP_ITEMS, getShopItemById, getSpeciesById } from '../data/catalog';
import { PetRoomStage } from '../components/PetRoomStage';
import { ShopItemArt } from '../components/ShopItemArt';
import { MiniGamesModal } from '../components/MiniGamesModal';
import type { PetReaction } from '../components/VinylFigurine';
import type { RoomSlot } from '../types/app';
import { parseAccessoryIds, toggleAccessorySelection } from '../lib/accessories';

export function MyFigurineSection() {
  const {
    profile,
    pets,
    inventory,
    outfits,
    decorations,
    interactWithPet,
    equipPetItem,
    renamePet,
    setActiveRoom,
    saveOutfitPreset,
    applyOutfitPreset,
    deleteOutfitPreset,
    placeRoomDecoration,
    removeRoomDecoration,
  } = useApp();

  const activePet = pets.find((p) => p.id === profile?.activePetId) || pets[0];
  const species = activePet ? getSpeciesById(activePet.speciesId) : getSpeciesById('mochi_cat');
  const activeRoomId = profile?.activeRoomId || 'room_pastel_nursery';

  const [reaction, setReaction] = useState<PetReaction>('idle');
  const [dialogue, setDialogue] = useState<string>(species.dialogues.idle[0]);
  const [customTab, setCustomTab] = useState<'wardrobe' | 'treats' | 'room' | 'looks'>('wardrobe');
  const [editingName, setEditingName] = useState(false);
  const [nicknameInput, setNicknameInput] = useState(activePet?.nickname || species.name);
  const [lookName, setLookName] = useState('');
  const [miniGamesOpen, setMiniGamesOpen] = useState(false);

  if (!activePet) {
    return (
      <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-8 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] text-center">
        <p className="text-sm text-[#6B5A66]">No Fig selected yet.</p>
      </div>
    );
  }

  const ownedItemIds = new Set(inventory.map((i) => i.itemId));
  const ownedClothes = SHOP_ITEMS.filter((i) => i.category === 'clothing' && ownedItemIds.has(i.id));
  const ownedHats = SHOP_ITEMS.filter((i) => i.category === 'hat' && ownedItemIds.has(i.id));
  const ownedAcc = SHOP_ITEMS.filter((i) => i.category === 'accessory' && ownedItemIds.has(i.id));
  const ownedToys = SHOP_ITEMS.filter((i) => i.category === 'toy' && ownedItemIds.has(i.id));
  const ownedFoods = inventory
    .map((inv) => ({ inv, item: getShopItemById(inv.itemId) }))
    .filter((x) => x.item && x.item.category === 'food');
  const ownedRooms = SHOP_ITEMS.filter(
    (i) => i.category === 'background' && (i.id === 'room_pastel_nursery' || ownedItemIds.has(i.id))
  );
  const ownedFurniture = SHOP_ITEMS.filter((i) => i.category === 'furniture' && ownedItemIds.has(i.id));
  const ownedAnims = SHOP_ITEMS.filter((i) => i.category === 'animation' && ownedItemIds.has(i.id));

  const triggerAction = async (
    action: 'pet' | 'feed' | 'play' | 'gift' | 'trick',
    foodItemId?: string
  ) => {
    const mappedReaction: PetReaction =
      action === 'gift' || action === 'trick' ? 'celebrate' : action;
    setReaction(mappedReaction);
    const dialogueBucket =
      action === 'gift' || action === 'trick' ? species.dialogues.pet : species.dialogues[action];
    setDialogue(dialogueBucket[Math.floor(Math.random() * dialogueBucket.length)]);
    await interactWithPet(activePet, action, foodItemId);
    window.setTimeout(() => setReaction('idle'), 950);
  };

  const handleEquip = async (slot: 'outfit' | 'hat' | 'accessory' | 'toy', itemId: string) => {
    if (slot === 'accessory') {
      const prevList = parseAccessoryIds(activePet.equippedAccessoryId);
      const nextValue = toggleAccessorySelection(activePet.equippedAccessoryId || '', itemId);
      const added = !prevList.includes(itemId);
      await equipPetItem(activePet, 'accessory', nextValue);
      if (added) {
        setReaction('dress');
        const pool = species.dialogues.dress;
        setDialogue(pool[Math.floor(Math.random() * pool.length)]);
        window.setTimeout(() => setReaction('idle'), 800);
      }
      return;
    }

    const current =
      slot === 'outfit'
        ? activePet.equippedOutfitId
        : slot === 'hat'
          ? activePet.equippedHatId
          : activePet.equippedToyId;
    const nextId = current === itemId ? '' : itemId;
    await equipPetItem(activePet, slot, nextId);
    if (nextId) {
      setReaction('dress');
      const pool = species.dialogues.dress;
      setDialogue(pool[Math.floor(Math.random() * pool.length)]);
      window.setTimeout(() => setReaction('idle'), 800);
    }
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await renamePet(activePet, nicknameInput);
    setEditingName(false);
  };

  const handleSaveLook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookName.trim()) return;
    await saveOutfitPreset(lookName, activePet);
    setLookName('');
  };

  const indicators = [
    { label: 'Happiness', value: activePet.happiness, color: '#E87A9E' },
    { label: 'Fullness', value: activePet.hunger, color: '#F0A868' },
    { label: 'Energy', value: activePet.energy, color: '#6DB591' },
    { label: 'Playfulness', value: activePet.playfulness, color: '#8F7AD4' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            {editingName ? (
              <form onSubmit={handleRenameSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={30}
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-[#D85A82] text-lg font-display font-bold text-[#332732] focus:outline-none"
                />
                <button
                  type="submit"
                  className="p-2 rounded-xl bg-[#D85A82] text-white cursor-pointer"
                  aria-label="Save name"
                >
                  <Check className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#332732]">
                  {activePet.nickname}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setNicknameInput(activePet.nickname);
                    setEditingName(true);
                  }}
                  aria-label="Rename Fig"
                  className="p-2 rounded-lg text-[#7A6B75] hover:text-[#332732] hover:bg-[#FFF0F5] cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#6B5A66]">
            {species.rarity} · {species.animalTier ? `${species.animalTier} ` : ''}{species.animalType} · {species.personality}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Pet Room + Care Controls */}
        <div className="lg:col-span-7 bg-white/90 backdrop-blur-xs rounded-3xl p-4 sm:p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.2)] space-y-5">
          <PetRoomStage
            pet={activePet}
            roomId={activeRoomId}
            reaction={reaction}
            dialogue={dialogue}
            decorations={decorations}
            onPetClick={() => void triggerAction('pet')}
          />

          {/* Primary Care Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => void triggerAction('pet')}
              className="min-h-[46px] rounded-xl bg-[#FFF0F5] text-[#C24570] text-xs font-semibold hover:bg-[#FFE3ED] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Heart className="w-4 h-4" /> Pet
            </button>
            <button
              type="button"
              onClick={() => void triggerAction('feed')}
              className="min-h-[46px] rounded-xl bg-[#FFF6EB] text-[#BA6E24] text-xs font-semibold hover:bg-[#FEEBD6] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Cookie className="w-4 h-4" /> Snack
            </button>
            <button
              type="button"
              onClick={() => setMiniGamesOpen(true)}
              className="min-h-[46px] rounded-xl bg-[#F2EFFF] text-[#6B54AD] text-xs font-semibold hover:bg-[#E7E2FF] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Play
            </button>
            <button
              type="button"
              onClick={() => void triggerAction('gift')}
              className="min-h-[46px] rounded-xl bg-[#EFF9F2] text-[#3B7C54] text-xs font-semibold hover:bg-[#E0F3E6] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Gift className="w-4 h-4" /> Cheer
            </button>
          </div>

          <p className="text-[11px] text-[#7A6B75]">
            Tap Play for mini-games · Big new Figgy World game coming soon!
          </p>

          {ownedAnims.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-[#7A6B75]">Special tricks:</span>
              {ownedAnims.map((anim) => (
                <button
                  key={anim.id}
                  type="button"
                  onClick={() => void triggerAction('trick')}
                  className="px-3 py-1.5 rounded-lg bg-[#FFF6EC] text-[#A86A14] text-xs font-semibold hover:bg-[#FDEBD3] cursor-pointer"
                >
                  {anim.name}
                </button>
              ))}
            </div>
          )}

          {/* 4 Gentle Mood Bars */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-[#F4E9EE]">
            {indicators.map((ind) => (
              <div key={ind.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#5E4D59]">{ind.label}</span>
                  <span className="tabular-nums font-semibold text-[#332732]">{ind.value}%</span>
                </div>
                <div className="h-2 bg-[#F5ECF0] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${ind.value}%`, backgroundColor: ind.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Customization & Treats Panel */}
        <div className="lg:col-span-5 bg-white/90 backdrop-blur-xs rounded-3xl p-5 sm:p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.2)] space-y-5">
          <div className="grid grid-cols-4 gap-1 p-1 bg-[#FFF1F6] border border-[#F4DCE6] rounded-xl">
            {(
              [
                ['wardrobe', 'Dress Up'],
                ['treats', 'Treats'],
                ['room', 'Room'],
                ['looks', 'Outfits'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCustomTab(id)}
                className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  customTab === id
                    ? 'bg-white text-[#332732] shadow-sm'
                    : 'text-[#7A6B75] hover:text-[#332732]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {customTab === 'wardrobe' && (
            <div className="space-y-4 max-h-[430px] overflow-y-auto pr-1">
              {[
                { title: 'Clothing', slot: 'outfit' as const, items: ownedClothes, equipped: activePet.equippedOutfitId },
                { title: 'Hats', slot: 'hat' as const, items: ownedHats, equipped: activePet.equippedHatId },
                { title: 'Accessories', slot: 'accessory' as const, items: ownedAcc, equipped: activePet.equippedAccessoryId },
                { title: 'Holdable Toys', slot: 'toy' as const, items: ownedToys, equipped: activePet.equippedToyId },
              ].map((group) => (
                <div key={group.title} className="space-y-2">
                  <h3 className="text-xs font-bold text-[#5E4D59]">{group.title}</h3>
                  {group.items.length === 0 ? (
                    <p className="text-xs text-[#8C7A85]">
                      No {group.title.toLowerCase()} owned yet—visit the Shop to unlock some!
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {group.items.map((item) => {
                        const isEquipped =
                          group.slot === 'accessory'
                            ? parseAccessoryIds(group.equipped).includes(item.id)
                            : group.equipped === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => void handleEquip(group.slot, item.id)}
                            className={`p-2.5 rounded-2xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                              isEquipped
                                ? 'border-[#D85A82] bg-[#FFF4F7]'
                                : 'border-[#EFE2E8] hover:border-[#DEC6D2]'
                            }`}
                          >
                            <ShopItemArt item={item} size={34} />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#332732] truncate">{item.name}</p>
                              <p className="text-[11px] text-[#7A6B75]">
                                {isEquipped ? 'Equipped' : 'Tap to wear'}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {customTab === 'treats' && (
            <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
              <p className="text-xs text-[#6B5A66]">
                Feed shop pastries and boba to boost Fullness &amp; Happiness!
              </p>
              {ownedFoods.length === 0 ? (
                <p className="text-xs text-[#8C7A85] py-6 text-center">
                  Your treat pouch is empty. Visit the Shop to pick up pastries &amp; boba!
                </p>
              ) : (
                <div className="space-y-2">
                  {ownedFoods.map(({ inv, item }) =>
                    item ? (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl border border-[#EFE2E8] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ShopItemArt item={item} size={40} />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#332732] truncate">
                              {item.name} · x{inv.quantity}
                            </p>
                            <p className="text-[11px] text-[#7A6B75] truncate">{item.description}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void triggerAction('feed', item.id)}
                          className="px-3.5 py-2 rounded-xl bg-[#D85A82] text-white text-xs font-semibold hover:bg-[#C34970] shrink-0 cursor-pointer"
                        >
                          Feed
                        </button>
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </div>
          )}

          {customTab === 'room' && (
            <div className="space-y-5 max-h-[430px] overflow-y-auto pr-1">
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-[#5E4D59]">Room Backdrop</h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {ownedRooms.map((room) => {
                    const active = activeRoomId === room.id;
                    return (
                      <button
                        key={room.id}
                        type="button"
                        onClick={() => void setActiveRoom(room.id)}
                        className={`p-2 rounded-2xl border text-left transition-all cursor-pointer ${
                          active ? 'border-[#D85A82] bg-[#FFF4F7]' : 'border-[#EFE2E8]'
                        }`}
                      >
                        <div className="h-16 rounded-xl overflow-hidden mb-1.5">
                          <ShopItemArt item={room} />
                        </div>
                        <p className="text-xs font-semibold text-[#332732] truncate">{room.name}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold text-[#5E4D59]">Furniture &amp; Decor</h3>
                {ownedFurniture.length === 0 ? (
                  <p className="text-xs text-[#8C7A85]">
                    Purchase lamps, plants, or music boxes in the Shop to place them in your room.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {ownedFurniture.map((furn) => {
                      const placed = decorations.find(
                        (d) => d.roomId === activeRoomId && d.itemId === furn.id
                      );
                      return (
                        <div
                          key={furn.id}
                          className="p-2.5 rounded-2xl border border-[#EFE2E8] flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <ShopItemArt item={furn} size={36} />
                            <p className="text-xs font-semibold text-[#332732] truncate">{furn.name}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {placed ? (
                              <button
                                type="button"
                                onClick={() => void removeRoomDecoration(placed.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#FFF0F2] text-[#C23F5B] text-[11px] font-semibold cursor-pointer"
                              >
                                Remove
                              </button>
                            ) : (
                              (['left', 'right', 'floor'] as RoomSlot[]).map((slot) => (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => void placeRoomDecoration(furn.id, slot)}
                                  className="px-2 py-1 rounded-lg bg-[#FFF5F8] text-[#C24570] text-[11px] font-semibold capitalize hover:bg-[#FFE3ED] cursor-pointer"
                                >
                                  {slot}
                                </button>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {customTab === 'looks' && (
            <div className="space-y-4 max-h-[430px] overflow-y-auto pr-1">
              <form onSubmit={handleSaveLook} className="flex gap-2">
                <input
                  type="text"
                  maxLength={40}
                  value={lookName}
                  onChange={(e) => setLookName(e.target.value)}
                  placeholder="Name current outfit look..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-[#E5D4DD] text-xs focus:outline-none focus:border-[#D85A82]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#D85A82] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Bookmark className="w-3.5 h-3.5" /> Save
                </button>
              </form>

              {outfits.length === 0 ? (
                <p className="text-xs text-[#8C7A85] py-6 text-center">
                  Dress up your Fig and save favorite outfit combinations here.
                </p>
              ) : (
                <div className="space-y-2">
                  {outfits.map((preset) => (
                    <div
                      key={preset.id}
                      className="p-3 rounded-2xl border border-[#EFE2E8] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#332732] truncate">{preset.name}</p>
                        <p className="text-[11px] text-[#7A6B75]">
                          {getSpeciesById(preset.petId).name}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void applyOutfitPreset(preset)}
                          className="px-3 py-1.5 rounded-lg bg-[#FFF0F5] text-[#C24570] text-xs font-semibold cursor-pointer"
                        >
                          Wear
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteOutfitPreset(preset.id)}
                          aria-label={`Delete ${preset.name}`}
                          className="p-1.5 rounded-lg text-[#7A6B75] hover:text-[#C23F5B] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {miniGamesOpen && (
        <MiniGamesModal
          pet={activePet}
          initialView="menu"
          onClose={() => setMiniGamesOpen(false)}
        />
      )}
    </div>
  );
}
