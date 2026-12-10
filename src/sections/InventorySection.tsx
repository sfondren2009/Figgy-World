import { useApp } from '../context/AppContext';
import { getShopItemById } from '../data/catalog';
import { ShopItemArt } from '../components/ShopItemArt';
import { parseAccessoryIds, toggleAccessorySelection } from '../lib/accessories';
import type { AppTab, ShopItem } from '../types/app';

export function InventorySection({ onNavigate }: { onNavigate: (tab: AppTab) => void }) {
  const {
    profile,
    pets,
    inventory,
    equipPetItem,
    setActiveRoom,
    interactWithPet,
  } = useApp();

  const activePet = pets.find((p) => p.id === profile?.activePetId) || pets[0];

  const isItemEquipped = (item: ShopItem): boolean => {
    if (item.category === 'background') return profile?.activeRoomId === item.id;
    if (!activePet) return false;
    if (item.category === 'accessory') {
      return parseAccessoryIds(activePet.equippedAccessoryId).includes(item.id);
    }
    return (
      activePet.equippedHatId === item.id ||
      activePet.equippedToyId === item.id
    );
  };

  const handleQuickAction = async (item: ShopItem) => {
    if (item.category === 'background') {
      await setActiveRoom(item.id);
      return;
    }
    if (!activePet) return;
    if (item.category === 'food') {
      await interactWithPet(activePet, 'feed', item.id);
      return;
    }
    if (item.category === 'accessory') {
      const next = toggleAccessorySelection(activePet.equippedAccessoryId || '', item.id);
      await equipPetItem(activePet, 'accessory', next);
      return;
    }
    const equipped = isItemEquipped(item);
    const next = equipped ? '' : item.id;
    if (item.category === 'hat') await equipPetItem(activePet, 'hat', next);
    else if (item.category === 'toy') await equipPetItem(activePet, 'toy', next);
    else if (item.category === 'animation') await interactWithPet(activePet, 'trick');
  };

  const resolvedItems = inventory
    .map((inv) => ({ inv, item: getShopItemById(inv.itemId) }))
    .filter(
      (entry): entry is { inv: typeof entry.inv; item: ShopItem } =>
        entry.item !== undefined && entry.item.category !== 'clothing'
    );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#332732]">
            My Inventory
          </h1>
          <p className="text-sm text-[#6B5A66]">
            Manage hats, glasses, snacks, accessories, and room items for {activePet ? activePet.nickname : 'your Fig'}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="px-4 py-2.5 rounded-xl bg-[#FFF0F5] text-[#C24570] text-xs font-semibold hover:bg-[#FFE3ED] self-start sm:self-auto cursor-pointer"
        >
          Browse Shop
        </button>
      </div>

      {/* Owned Items */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-[#332732]">
          Owned Items ({resolvedItems.length})
        </h2>

        {resolvedItems.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-8 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] text-center">
            <p className="text-sm text-[#6B5A66]">
              Your inventory only has the starter bedroom right now. Visit the Shop to pick up hats, glasses, snacks, and decor!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {resolvedItems.map(({ inv, item }) => {
              const equipped = isItemEquipped(item);
              const canEquip = ['hat', 'accessory', 'toy', 'background'].includes(item.category);
              const labelCategory =
                item.category === 'food'
                  ? 'snack'
                  : item.id.includes('glasses')
                    ? 'glasses'
                    : item.category;
              return (
                <div
                  key={item.id}
                  className={`bg-white/90 backdrop-blur-xs rounded-2xl p-4 border shadow-[0_8px_22px_-12px_rgba(216,90,130,0.16)] flex items-center justify-between gap-3 ${
                    equipped ? 'border-[#D85A82]' : 'border-[#F2D3DF]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FFF1F6] to-[#F3EDFF] border border-[#F4DCE6] flex items-center justify-center overflow-hidden shrink-0">
                      <ShopItemArt item={item} size={40} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#332732] truncate">{item.name}</p>
                      <p className="text-xs text-[#7A6B75]">
                        {labelCategory}
                        {item.consumable ? ` · Qty ${inv.quantity}` : ''}
                        {equipped ? ' · Equipped' : ''}
                      </p>
                    </div>
                  </div>

                  {canEquip || item.category === 'food' || item.category === 'animation' ? (
                    <button
                      type="button"
                      onClick={() => void handleQuickAction(item)}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
                        equipped
                          ? 'bg-[#FFF0F5] text-[#C24570]'
                          : 'bg-[#332732] text-white hover:bg-[#4B3A49]'
                      }`}
                    >
                      {item.category === 'food'
                        ? 'Feed'
                        : item.category === 'animation'
                          ? 'Play'
                          : equipped
                            ? 'Remove'
                            : 'Equip'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate('pet')}
                      className="px-3 py-2 rounded-xl bg-[#FFF9F6] text-[#5E4D59] text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      Place
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
