import { useState } from 'react';
import { CalendarCheck, Heart, PiggyBank, ShoppingBag, Sparkles, Plus, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSpeciesById } from '../data/catalog';
import {
  calculateGoalMetrics,
  formatCurrency,
  getIsoWeekInfo,
  getXpLevelInfo,
  WEEKLY_BUDGET_CHECK_XP,
} from '../lib/savingsMath';
import { PetRoomStage } from '../components/PetRoomStage';
import type { PetReaction } from '../components/VinylFigurine';
import type { AppTab, SavingsGoal } from '../types/app';

interface HomeDashboardProps {
  onNavigate: (tab: AppTab) => void;
  onOpenQuickDeposit: (goal?: SavingsGoal) => void;
}

export function HomeDashboard({ onNavigate, onOpenQuickDeposit }: HomeDashboardProps) {
  const { profile, goals, transactions, pets, decorations, interactWithPet } = useApp();
  const activePet = pets.find((p) => p.id === profile?.activePetId) || pets[0];
  const species = activePet ? getSpeciesById(activePet.speciesId) : getSpeciesById('mochi_cat');

  const [reaction, setReaction] = useState<PetReaction>('idle');
  const [dialogue, setDialogue] = useState<string>(species.dialogues.idle[0]);

  const totalSaved = goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const overallPct = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;
  const activeGoals = goals.filter((g) => g.status === 'active').slice(0, 3);
  const hideBalances = Boolean(profile?.privacyHideBalances);
  const totalXp = profile?.xp ?? profile?.coins ?? 0;
  const xpInfo = getXpLevelInfo(totalXp);
  const { weekKey } = getIsoWeekInfo();
  const weeklyCheckedIn = profile?.lastBudgetCheckWeek === weekKey;

  // Recent 7 deposit points for a clean mini SVG bar chart
  const recentDeposits = transactions
    .filter((t) => t.type === 'deposit')
    .slice(0, 7)
    .reverse();
  const maxDep = Math.max(10, ...recentDeposits.map((d) => d.amount));

  const triggerPetAction = async (type: 'pet' | 'play') => {
    if (!activePet) return;
    setReaction(type);
    const pool = species.dialogues[type];
    setDialogue(pool[Math.floor(Math.random() * pool.length)]);
    await interactWithPet(activePet, type);
    window.setTimeout(() => setReaction('idle'), 900);
  };

  return (
    <div className="space-y-8">
      {/* Top 2-column Hero: Pet Stage + Savings Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Featured Figurine Stage */}
        <div className="lg:col-span-7 bg-white/90 backdrop-blur-xs rounded-3xl p-4 sm:p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.2)] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#7A6B75] font-medium">
                {species.rarity} · {species.animalType}
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#332732]">
                {activePet ? activePet.nickname : species.name}’s Cozy Corner
              </h1>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('pet')}
              className="px-3.5 py-2 rounded-xl bg-[#FFF3F7] text-[#C24570] text-xs font-semibold hover:bg-[#FFE6EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Fig Hub
            </button>
          </div>

          {activePet && (
            <PetRoomStage
              pet={activePet}
              roomId={profile?.activeRoomId || 'room_pastel_nursery'}
              reaction={reaction}
              dialogue={dialogue}
              decorations={decorations}
              onPetClick={() => void triggerPetAction('pet')}
              compact
            />
          )}

          {/* Happiness meter & quick pet actions */}
          {activePet && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#5E4D59]">Happiness</span>
                  <span className="tabular-nums font-semibold text-[#D85A82]">
                    {activePet.happiness}%
                  </span>
                </div>
                <div className="h-2.5 bg-[#F7ECEF] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#E87A9E] rounded-full transition-all duration-300"
                    style={{ width: `${activePet.happiness}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void triggerPetAction('pet')}
                  className="min-h-[44px] px-4 rounded-xl bg-[#FFF0F5] text-[#C24570] text-xs font-semibold hover:bg-[#FFE3ED] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Heart className="w-4 h-4" /> Pet
                </button>
                <button
                  type="button"
                  onClick={() => void triggerPetAction('play')}
                  className="min-h-[44px] px-4 rounded-xl bg-[#F3F0FF] text-[#6E56B0] text-xs font-semibold hover:bg-[#EAE4FF] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" /> Play
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Savings & Star Coins Summary */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.2)] space-y-5 flex-1">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#7A6B75]">Total Saved Across Goals</p>
                <p className="font-display text-3xl sm:text-4xl font-bold text-[#332732] tabular-nums mt-1">
                  {formatCurrency(totalSaved, hideBalances)}
                </p>
                <p className="text-xs text-[#6B5A66] mt-1 tabular-nums">
                  {overallPct}% of {formatCurrency(totalTarget, hideBalances)} target
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-[#7A6B75]">Star Points</p>
                <p className="font-display text-2xl font-bold text-[#C2841D] tabular-nums mt-1">
                  {profile?.coins ?? 0}
                </p>
                <p className="text-xs text-[#7A6B75] tabular-nums">
                  {profile?.streakCount ?? 0}d streak
                </p>
              </div>
            </div>

            <div className="h-3 bg-[#F6EDF0] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#D85A82] rounded-full transition-all duration-500"
                style={{ width: `${overallPct}%` }}
              />
            </div>

            {/* XP Level Bar */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF2F7] via-[#FFF8FC] to-[#F3EEFF] border border-[#F3D9E5] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#332732]">
                  Lv. {xpInfo.level} · {xpInfo.title}
                </span>
                <span className="tabular-nums font-semibold text-[#6E56B0]">
                  {xpInfo.currentInLevel} / {xpInfo.neededForNext} XP
                </span>
              </div>
              <div className="h-2 bg-[#EDE6F5] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#8F7AD4] rounded-full transition-all duration-500"
                  style={{ width: `${xpInfo.pct}%` }}
                />
              </div>
              {!weeklyCheckedIn && (
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span className="inline-flex items-center gap-1 text-[#6B5A66]">
                    <CalendarCheck className="w-3.5 h-3.5 text-[#6E56B0]" />
                    Weekly budget check-in ready (+{WEEKLY_BUDGET_CHECK_XP} XP)
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('spending')}
                    className="font-semibold text-[#6E56B0] hover:underline cursor-pointer"
                  >
                    Check In
                  </button>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenQuickDeposit(activeGoals[0])}
                className="min-h-[44px] px-3 py-2.5 rounded-xl bg-[#D85A82] text-white text-xs font-semibold hover:bg-[#C34970] transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Deposit</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('goals')}
                className="min-h-[44px] px-3 py-2.5 rounded-xl bg-[#FFF6F9] text-[#332732] text-xs font-semibold hover:bg-[#FCEBF1] transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer"
              >
                <PiggyBank className="w-4 h-4 text-[#D85A82]" />
                <span>Goals</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="min-h-[44px] px-3 py-2.5 rounded-xl bg-[#FFF9EC] text-[#332732] text-xs font-semibold hover:bg-[#FDF0D5] transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#C2841D]" />
                <span>Shop</span>
              </button>
            </div>
          </div>

          {/* Mini Recent Savings Chart */}
          <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.2)]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#332732]">Recent Deposit Rhythm</h2>
                <p className="text-xs text-[#7A6B75]">Last {recentDeposits.length} manual deposits</p>
              </div>
              <TrendingUp className="w-4 h-4 text-[#D85A82]" />
            </div>

            {recentDeposits.length === 0 ? (
              <p className="text-xs text-[#7A6B75] py-6 text-center">
                Log your first deposit to see your savings rhythm grow here.
              </p>
            ) : (
              <div className="h-28 flex items-end gap-2.5 pt-2">
                {recentDeposits.map((tx) => {
                  const hPct = Math.max(14, Math.round((tx.amount / maxDep) * 100));
                  return (
                    <div key={tx.id} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
                      <span className="text-[10px] text-[#7A6B75] tabular-nums truncate max-w-full">
                        {hideBalances ? '••' : `$${Math.round(tx.amount)}`}
                      </span>
                      <div className="w-full h-16 flex items-end justify-center">
                        <div
                          className="w-full max-w-[28px] rounded-t-lg bg-gradient-to-t from-[#D85A82] to-[#F7A3BD] transition-all duration-300"
                          style={{ height: `${hPct}%` }}
                          title={`${tx.goalName}: $${tx.amount}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Active Goals Strip */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#332732]">Active Savings Goals</h2>
            <p className="text-xs text-[#7A6B75]">
              {goals.length} total goal{goals.length === 1 ? '' : 's'} · Manual progress tracker
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('goals')}
            className="text-xs font-semibold text-[#D85A82] hover:underline cursor-pointer"
          >
            Manage All Goals
          </button>
        </div>

        {goals.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-8 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] text-center">
            <p className="text-sm text-[#6B5A66] mb-4">You have not created a savings goal yet.</p>
            <button
              type="button"
              onClick={() => onNavigate('goals')}
              className="px-5 py-2.5 rounded-xl bg-[#D85A82] text-white text-xs font-semibold cursor-pointer"
            >
              Create First Goal
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(activeGoals.length > 0 ? activeGoals : goals.slice(0, 3)).map((goal) => {
              const m = calculateGoalMetrics(goal);
              return (
                <div
                  key={goal.id}
                  className="bg-white/90 backdrop-blur-xs rounded-3xl p-5 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#7A6B75] mb-1">
                      <span>{goal.category} · {goal.schedule}</span>
                      <span className="tabular-nums font-semibold text-[#D85A82]">{m.percentage}%</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#332732] truncate">{goal.name}</h3>
                    <p className="text-xs text-[#6B5A66] tabular-nums mt-1">
                      {formatCurrency(goal.currentAmount, hideBalances)} of{' '}
                      {formatCurrency(goal.targetAmount, hideBalances)}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="h-2.5 bg-[#F6EDF0] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#D85A82] rounded-full transition-all duration-300"
                        style={{ width: `${m.percentage}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#7A6B75] tabular-nums">
                        {m.remaining > 0
                          ? `${formatCurrency(m.requiredPerPeriod, hideBalances)} / ${m.periodLabel}`
                          : 'Goal completed!'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenQuickDeposit(goal)}
                        className="px-3 py-1.5 rounded-lg bg-[#FFF0F5] text-[#C24570] text-xs font-semibold hover:bg-[#FFE3ED] transition-colors cursor-pointer"
                      >
                        + Log
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
