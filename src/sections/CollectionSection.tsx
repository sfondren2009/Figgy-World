import { useState } from 'react';
import { Lock, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PET_SPECIES, RARITY_TEXT_STYLES } from '../data/catalog';
import { VinylFigurine } from '../components/VinylFigurine';
import type { AppTab, Rarity } from '../types/app';

export function CollectionSection({ onNavigate }: { onNavigate: (tab: AppTab) => void }) {
  const { profile, pets, setActivePet, unlockPetWithCoins } = useApp();
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked' | Rarity>('all');

  const ownedMap = new Map(pets.map((p) => [p.speciesId, p]));
  const unlockedCount = ownedMap.size;
  const totalCount = PET_SPECIES.length;
  const completionPct = Math.round((unlockedCount / totalCount) * 100);

  const filtered = PET_SPECIES.filter((sp) => {
    const owned = ownedMap.has(sp.id);
    if (filter === 'unlocked') return owned;
    if (filter === 'locked') return !owned;
    if (filter !== 'all') return sp.rarity === filter;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#332732]">
            Fig Collection
          </h1>
          <p className="text-sm text-[#6B5A66]">
            Your starter Fig stays locked to your account until you buy another Fig in the Shop with Star Points.
          </p>
        </div>

        <div className="bg-white/90 backdrop-blur-xs rounded-2xl px-4 py-3 border border-[#F2D3DF] shadow-[0_8px_22px_-12px_rgba(216,90,130,0.18)] min-w-[210px]">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-[#5E4D59]">Completion</span>
            <span className="tabular-nums font-bold text-[#D85A82]">
              {unlockedCount} / {totalCount} ({completionPct}%)
            </span>
          </div>
          <div className="h-2 bg-[#F6EDF0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#D85A82] rounded-full transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          ['all', 'unlocked', 'locked', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Limited Edition'] as const
        ).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold capitalize whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              filter === tab
                ? 'bg-[#D85A82] text-white shadow-xs'
                : 'bg-white/90 border border-[#F2D3DF] text-[#5E4D59] hover:border-[#D85A82]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Figurine Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((sp) => {
          const owned = ownedMap.get(sp.id);
          const isActive = profile?.activePetId === sp.id;
          return (
            <div
              key={sp.id}
              className={`bg-white/90 backdrop-blur-xs rounded-3xl p-5 border shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4 ${
                isActive ? 'border-[#D85A82]' : 'border-[#F2D3DF]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className={`font-semibold ${RARITY_TEXT_STYLES[sp.rarity]}`}>
                    {sp.rarity} · {sp.animalTier ? `${sp.animalTier} ` : ''}{sp.animalType}
                  </span>
                  {owned ? (
                    <span className="text-[#3C7A52] font-semibold inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Owned
                    </span>
                  ) : (
                    <span className="text-[#8C7A85] inline-flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" /> Locked
                    </span>
                  )}
                </div>

                <div className="py-3 rounded-2xl bg-gradient-to-br from-[#FFF0F6] via-[#FFF9F4] to-[#EFEBFF] border border-[#F6DFEA] flex items-center justify-center">
                  <VinylFigurine
                    speciesId={sp.id}
                    size="md"
                    locked={!owned}
                    equippedOutfitId={owned?.equippedOutfitId}
                    equippedHatId={owned?.equippedHatId}
                    equippedAccessoryId={owned?.equippedAccessoryId}
                    equippedToyId={owned?.equippedToyId}
                  />
                </div>

                <h3 className="font-display text-lg font-bold text-[#332732] mt-3">
                  {owned ? owned.nickname : sp.name}
                </h3>
                <p className="text-xs text-[#6B5A66] mt-0.5">{sp.personality}</p>
              </div>

              {owned ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await setActivePet(owned.id);
                      onNavigate('pet');
                    }}
                    className={`flex-1 min-h-[42px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#FFF0F5] text-[#C24570]'
                        : 'bg-[#D85A82] text-white hover:bg-[#C34970]'
                    }`}
                  >
                    {isActive ? 'Active in Fig Hub' : 'Activate Fig'}
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-[11px] text-[#7A6B75]">{sp.unlockRequirementText}</p>
                  {sp.unlockCostCoins > 0 && (
                    <button
                      type="button"
                      disabled={(profile?.coins ?? 0) < sp.unlockCostCoins}
                      onClick={() => void unlockPetWithCoins(sp.id)}
                      className={`w-full min-h-[42px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        (profile?.coins ?? 0) >= sp.unlockCostCoins
                          ? 'bg-[#D85A82] text-white hover:bg-[#C34970]'
                          : 'border border-[#E5D4DD] bg-[#F8F3F5] text-[#8E7B86] cursor-not-allowed'
                      }`}
                    >
                      {(profile?.coins ?? 0) >= sp.unlockCostCoins
                        ? `Buy Fig · ${sp.unlockCostCoins} Points`
                        : `Need ${sp.unlockCostCoins} Points (${sp.unlockCostCoins - (profile?.coins ?? 0)} more)`}
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
