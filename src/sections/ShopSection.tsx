import { useEffect, useState } from 'react';
import { Check, Clock, Eye, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  RARITY_TEXT_STYLES,
  getWeeklyShopRotation,
} from '../data/catalog';
import { getIsoWeekInfo } from '../lib/savingsMath';
import { ShopItemArt } from '../components/ShopItemArt';
import { VinylFigurine } from '../components/VinylFigurine';
import type { PetSpecies, ShopItem } from '../types/app';

type ShopFilter =
  | 'all'
  | 'figurines'
  | 'hats_glasses'
  | 'snacks'
  | 'accessories'
  | 'backgrounds';

const SHOP_FILTERS: { id: ShopFilter; label: string }[] = [
  { id: 'all', label: 'All Items' },
  { id: 'figurines', label: 'Figurines' },
  { id: 'hats_glasses', label: 'Hats & Glasses' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'backgrounds', label: 'Backgrounds' },
];

function formatCountdown(targetMs: number, nowMs: number): string {
  const diff = Math.max(0, targetMs - nowMs);
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${days}d ${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function ShopSection() {
  const { profile, pets, inventory, buyShopItem, unlockPetWithCoins } = useApp();
  const [filter, setFilter] = useState<ShopFilter>('all');
  const [previewItem, setPreviewItem] = useState<ShopItem | null>(null);
  const [previewFig, setPreviewFig] = useState<PetSpecies | null>(null);
  const [busy, setBusy] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const coins = profile?.coins ?? 0;
  const invMap = new Map(inventory.map((i) => [i.itemId, i]));
  const ownedFigIds = new Set(pets.map((p) => p.speciesId));
  const activePet = pets.find((p) => p.id === profile?.activePetId) || pets[0];

  const { weekNumber, weekIndex, nextResetMs } = getIsoWeekInfo(new Date(nowMs));
  const rotation = getWeeklyShopRotation(weekIndex);
  const countdownText = formatCountdown(nextResetMs, nowMs);

  const isOwnedShopItem = (item: ShopItem) =>
    item.id === 'room_pastel_nursery' || (!item.consumable && invMap.has(item.id));

  const getItemCategoryLabel = (item: ShopItem) => {
    if (item.category === 'background') return 'Background';
    if (item.category === 'hat') return 'Hat';
    if (item.id.includes('glasses')) return 'Glasses';
    if (item.category === 'food') return 'Snack';
    if (item.category === 'toy') return 'Holdable Prop';
    return 'Accessory';
  };

  const handleConfirmPurchase = async () => {
    if (previewItem) {
      if (isOwnedShopItem(previewItem)) return;
      setBusy(true);
      await buyShopItem(previewItem.id);
      setBusy(false);
      setPreviewItem(null);
      return;
    }
    if (previewFig) {
      if (ownedFigIds.has(previewFig.id)) return;
      setBusy(true);
      await unlockPetWithCoins(previewFig.id);
      setBusy(false);
      setPreviewFig(null);
    }
  };

  const renderShopItemCard = (item: ShopItem, sectionLabel: string) => {
    const owned = isOwnedShopItem(item);
    const qtyInBag = item.consumable ? invMap.get(item.id)?.quantity ?? 0 : 0;
    const canAfford = coins >= item.price;

    return (
      <div
        key={item.id}
        className="bg-white/90 backdrop-blur-xs rounded-3xl p-5 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.2)] hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-12px_rgba(216,90,130,0.28)] transition-all duration-200 flex flex-col justify-between gap-4"
      >
        <div>
          <div className="flex items-center justify-between text-xs mb-3">
            <span className={`font-semibold ${RARITY_TEXT_STYLES[item.rarity]}`}>
              {item.rarity} · {sectionLabel}
            </span>
            {owned ? (
              <span className="text-[#3C7A52] font-semibold inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Owned
              </span>
            ) : qtyInBag > 0 ? (
              <span className="text-[#C24570] font-semibold tabular-nums">
                In Bag: x{qtyInBag}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setPreviewItem(item)}
            className={`w-full h-32 rounded-2xl bg-gradient-to-br from-[#FFF1F6] via-[#FFF8FB] to-[#F3EDFF] border border-[#F6DFEA] flex items-center justify-center overflow-hidden relative group cursor-pointer ${
              item.category === 'background' ? 'p-0' : 'p-3'
            }`}
            aria-label={`Preview ${item.name}`}
          >
            <ShopItemArt item={item} size={item.category === 'background' ? 180 : 84} />
            <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-white/90 text-[11px] font-semibold text-[#C24570] inline-flex items-center gap-1 shadow-xs">
              <Eye className="w-3 h-3" /> Preview
            </span>
          </button>

          <h3 className="font-display text-base font-bold text-[#332732] mt-3">{item.name}</h3>
          <p className="text-xs text-[#6B5A66] mt-1 leading-relaxed">{item.description}</p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="font-display text-base font-bold text-[#C2841D] tabular-nums">
            {item.price} Points
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewItem(item)}
              className="min-h-[40px] px-3 rounded-xl border border-[#ECCAD8] text-[#5E4D59] text-xs font-semibold hover:bg-[#FFF3F8] transition-colors cursor-pointer"
            >
              Preview
            </button>
            {owned ? (
              <span className="min-h-[40px] px-3.5 rounded-xl bg-[#EFF8F1] text-[#3C7A52] text-xs font-semibold inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Owned
              </span>
            ) : (
              <button
                type="button"
                disabled={!canAfford}
                onClick={() => setPreviewItem(item)}
                className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  canAfford
                    ? 'bg-[#D85A82] text-white hover:bg-[#C34970]'
                    : 'bg-[#F4ECEF] text-[#9E8B95] cursor-not-allowed'
                }`}
              >
                {canAfford ? 'Buy' : 'Need Points'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Curated Weekly Shop Banner */}
      <div className="rounded-3xl p-5 sm:p-7 bg-gradient-to-r from-[#FFE7F0] via-[#FFF3F7] to-[#EFEBFF] border border-[#F1CAD9] shadow-[0_12px_34px_-16px_rgba(216,90,130,0.28)] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#C24570]">
            Week {weekNumber} Curated Boutique · Figs, Hats, Glasses &amp; Snacks
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#332732]">
            Figgy World Shop
          </h1>
          <p className="text-sm text-[#5E4D59] max-w-2xl">
            Every Monday refreshes 16 rotating items—4 Figs across 4 distinct rarities, 4 Hats &amp; Glasses, 4 Accessories, and 4 Backgrounds—plus tasty Snacks always ready to treat your Fig!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="bg-white/90 rounded-2xl px-4 py-3 border border-[#F1CAD9] flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#C24570] shrink-0" />
            <div>
              <p className="text-[11px] text-[#7A6B75]">Next Weekly Rotation</p>
              <p className="font-mono text-sm font-bold text-[#332732] tabular-nums">
                {countdownText}
              </p>
            </div>
          </div>

          <div className="bg-white/90 rounded-2xl px-4 py-3 border border-[#F1CAD9] flex items-center gap-2">
            <Star className="w-4 h-4 text-[#C2841D] fill-[#F5CE62]" />
            <div>
              <p className="text-[11px] text-[#7A6B75]">Balance</p>
              <p className="font-display text-base font-bold text-[#332732] tabular-nums">
                {coins.toLocaleString()} pts
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Shop Category Filters */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {SHOP_FILTERS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              filter === tab.id
                ? 'bg-[#D85A82] text-white shadow-xs'
                : 'bg-white/90 border border-[#F1CAD9] text-[#5E4D59] hover:border-[#D85A82] hover:text-[#332732]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. Figurines (4 Weekly Figs across 4 Distinct Rarities) */}
      {(filter === 'all' || filter === 'figurines') && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#332732]">
                Figurines ({rotation.figurines.length})
              </h2>
              <p className="text-xs text-[#6B5A66]">
                Four collectible plush Figs this week, each from a different rarity tier.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {rotation.figurines.map((sp) => {
              const owned = ownedFigIds.has(sp.id);
              const canAfford = coins >= sp.unlockCostCoins;

              return (
                <div
                  key={sp.id}
                  className="bg-white/90 backdrop-blur-xs rounded-3xl p-5 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.2)] hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-12px_rgba(216,90,130,0.28)] transition-all duration-200 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className={`font-semibold ${RARITY_TEXT_STYLES[sp.rarity]}`}>
                        {sp.rarity} · {sp.animalType}
                      </span>
                      {owned && (
                        <span className="text-[#3C7A52] font-semibold inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Owned
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setPreviewFig(sp)}
                      className="w-full h-36 rounded-2xl bg-gradient-to-br from-[#FFF0F6] via-[#FFF9F2] to-[#EEF5FF] border border-[#F6DFEA] flex items-center justify-center overflow-hidden p-2 relative group cursor-pointer"
                      aria-label={`Preview ${sp.name}`}
                    >
                      <VinylFigurine speciesId={sp.id} size="md" />
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-white/90 text-[11px] font-semibold text-[#C24570] inline-flex items-center gap-1 shadow-xs">
                        <Eye className="w-3 h-3" /> Preview
                      </span>
                    </button>

                    <h3 className="font-display text-base font-bold text-[#332732] mt-3">
                      {sp.name} · {sp.tagline}
                    </h3>
                    <p className="text-xs text-[#6B5A66] mt-1 leading-relaxed">{sp.personality}</p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="font-display text-base font-bold text-[#C2841D] tabular-nums">
                      {sp.unlockCostCoins} Points
                    </span>

                    {owned ? (
                      <span className="min-h-[40px] px-3.5 rounded-xl bg-[#EFF8F1] text-[#3C7A52] text-xs font-semibold inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Owned
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => setPreviewFig(sp)}
                        className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          canAfford
                            ? 'bg-[#D85A82] text-white hover:bg-[#C34970]'
                            : 'bg-[#F4ECEF] text-[#9E8B95] cursor-not-allowed'
                        }`}
                      >
                        {canAfford ? 'Buy Fig' : 'Need Points'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Hats & Glasses (4 Weekly Hats & Eyewear) */}
      {(filter === 'all' || filter === 'hats_glasses') && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#332732]">
              Hats &amp; Glasses ({rotation.hatsAndGlasses.length})
            </h2>
            <p className="text-xs text-[#6B5A66]">
              Cute berets, sunhats, froggy beanies, crowns, and tinted glasses that fit right onto your Fig.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {rotation.hatsAndGlasses.map((item) =>
              renderShopItemCard(item, item.category === 'hat' ? 'Hat' : 'Glasses')
            )}
          </div>
        </section>
      )}

      {/* 3. Snacks & Treats */}
      {(filter === 'all' || filter === 'snacks') && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#332732]">
              Snacks ({rotation.snacks.length})
            </h2>
            <p className="text-xs text-[#6B5A66]">
              Pastries, boba tea, macarons, and taiyaki snacks to boost your Fig’s Fullness &amp; Happiness!
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {rotation.snacks.map((item) => renderShopItemCard(item, 'Snack'))}
          </div>
        </section>
      )}

      {/* 4. Accessories & Props (4 Weekly Accessories) */}
      {(filter === 'all' || filter === 'accessories') && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#332732]">
              Accessories ({rotation.accessories.length})
            </h2>
            <p className="text-xs text-[#6B5A66]">
              Bows, scarves, flower crowns, cheek hearts, and holdable toys.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {rotation.accessories.map((item) =>
              renderShopItemCard(item, item.category === 'toy' ? 'Holdable Prop' : 'Accessory')
            )}
          </div>
        </section>
      )}

      {/* 5. Backgrounds (4 Weekly Backgrounds) */}
      {(filter === 'all' || filter === 'backgrounds') && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#332732]">
              Backgrounds ({rotation.backgrounds.length})
            </h2>
            <p className="text-xs text-[#6B5A66]">
              Cozy pastel studios, cafés, and conservatories for your Fig’s room.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {rotation.backgrounds.map((item) => renderShopItemCard(item, 'Background'))}
          </div>
        </section>
      )}

      {/* Interactive Item / Figurine Preview & Purchase Modal */}
      {(previewItem || previewFig) && (
        <div
          className="fixed inset-0 z-50 bg-[#332732]/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => {
            setPreviewItem(null);
            setPreviewFig(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full bg-white rounded-3xl p-6 border border-[#F2D3DF] shadow-xl space-y-5"
          >
            <div className="text-center space-y-1">
              <p
                className={`text-xs font-semibold ${
                  RARITY_TEXT_STYLES[
                    (previewItem ? previewItem.rarity : previewFig?.rarity) || 'Common'
                  ]
                }`}
              >
                {previewItem
                  ? `${previewItem.rarity} · ${getItemCategoryLabel(previewItem)}`
                  : previewFig
                    ? `${previewFig.rarity} · ${previewFig.animalTier || 'Basic'} ${previewFig.animalType}`
                    : ''}
              </p>
              <h2 className="font-display text-xl font-bold text-[#332732]">
                {previewItem ? previewItem.name : previewFig?.name}
              </h2>
            </div>

            {/* Live Preview Stage */}
            <div
              className={`h-52 rounded-2xl bg-gradient-to-br from-[#FFF0F6] via-[#FFF9F4] to-[#EFEBFF] border border-[#F3D7E3] flex items-center justify-center overflow-hidden ${
                previewItem?.category === 'background' ? 'p-0' : 'p-3'
              }`}
            >
              {previewFig ? (
                <VinylFigurine speciesId={previewFig.id} size="lg" reaction="pet" />
              ) : previewItem?.category === 'background' ? (
                <ShopItemArt item={previewItem} size={260} />
              ) : previewItem?.category === 'food' ? (
                <div className="flex items-center justify-center gap-4">
                  <ShopItemArt item={previewItem} size={96} />
                  {activePet && (
                    <VinylFigurine
                      speciesId={activePet.speciesId}
                      size="md"
                      reaction="feed"
                      equippedHatId={activePet.equippedHatId}
                      equippedAccessoryId={activePet.equippedAccessoryId}
                      equippedToyId={activePet.equippedToyId}
                    />
                  )}
                </div>
              ) : previewItem && activePet ? (
                <VinylFigurine
                  speciesId={activePet.speciesId}
                  size="lg"
                  reaction="dress"
                  equippedHatId={
                    previewItem.category === 'hat' ? previewItem.id : activePet.equippedHatId
                  }
                  equippedAccessoryId={
                    previewItem.category === 'accessory'
                      ? previewItem.id
                      : activePet.equippedAccessoryId
                  }
                  equippedToyId={
                    previewItem.category === 'toy' ? previewItem.id : activePet.equippedToyId
                  }
                />
              ) : previewItem ? (
                <ShopItemArt item={previewItem} size={110} />
              ) : null}
            </div>

            <p className="text-xs text-[#6B5A66] text-center">
              {previewItem
                ? `${previewItem.description}${
                    previewItem.category !== 'background' &&
                    previewItem.category !== 'food' &&
                    activePet
                      ? ` (Previewing on ${activePet.nickname})`
                      : ''
                  }`
                : previewFig
                  ? `${previewFig.tagline} — ${previewFig.personality}. Unlocking activates this Fig in your Fig Hub!`
                  : ''}
            </p>

            {(() => {
              const price = previewItem
                ? previewItem.price
                : previewFig?.unlockCostCoins ?? 0;
              const alreadyOwned = previewItem
                ? isOwnedShopItem(previewItem)
                : previewFig
                  ? ownedFigIds.has(previewFig.id)
                  : false;
              const canAfford = coins >= price;

              return (
                <>
                  <div className="p-3.5 rounded-2xl bg-[#FFF6FA] border border-[#F4DCE6] flex items-center justify-between text-xs">
                    <span className="text-[#6B5A66]">
                      {alreadyOwned ? 'Inventory Status' : 'Balance after purchase'}
                    </span>
                    <span className="font-bold text-[#332732] tabular-nums">
                      {alreadyOwned
                        ? 'Already Owned Forever'
                        : `${coins.toLocaleString()} → ${(coins - price).toLocaleString()} pts`}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewItem(null);
                        setPreviewFig(null);
                      }}
                      className="flex-1 min-h-[44px] rounded-xl border border-[#E5D4DD] text-xs font-semibold text-[#5E4D59] cursor-pointer"
                    >
                      Close
                    </button>
                    {!alreadyOwned && (
                      <button
                        type="button"
                        disabled={busy || !canAfford}
                        onClick={handleConfirmPurchase}
                        className={`flex-1 min-h-[44px] rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                          canAfford
                            ? 'bg-[#D85A82] text-white hover:bg-[#C34970]'
                            : 'bg-[#F4ECEF] text-[#9E8B95] cursor-not-allowed'
                        }`}
                      >
                        {busy
                          ? 'Purchasing...'
                          : canAfford
                            ? `Purchase (${price} pts)`
                            : `Need ${price - coins} more pts`}
                      </button>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
