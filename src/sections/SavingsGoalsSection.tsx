import React, { useState } from 'react';
import { Plus, Calculator, ArrowUpRight, ArrowDownRight, Trash2, Edit3 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateGoalMetrics,
  calculateSavingsPlan,
  formatCurrency,
  getDefaultTargetDate,
} from '../lib/savingsMath';
import type { GoalCategory, SavingsGoal, SavingsSchedule } from '../types/app';

interface SavingsGoalsSectionProps {
  onOpenTransactionModal: (goal: SavingsGoal, defaultType?: 'deposit' | 'withdrawal') => void;
}

export function SavingsGoalsSection({ onOpenTransactionModal }: SavingsGoalsSectionProps) {
  const { profile, goals, transactions, createGoal, editGoal, deleteGoal } = useApp();
  const hide = Boolean(profile?.privacyHideBalances);

  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<GoalCategory>('Dream');
  const [targetAmount, setTargetAmount] = useState('500');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [schedule, setSchedule] = useState<SavingsSchedule>('weekly');
  const [targetDate, setTargetDate] = useState(getDefaultTargetDate(4));
  const [busy, setBusy] = useState(false);

  // Interactive Savings Calculator state
  const [calcTarget, setCalcTarget] = useState('1200');
  const [calcCurrent, setCalcCurrent] = useState('200');
  const [calcSchedule, setCalcSchedule] = useState<SavingsSchedule>('biweekly');
  const [calcDate, setCalcDate] = useState(getDefaultTargetDate(6));

  const calcResult = calculateSavingsPlan(
    Math.max(1, Number(calcTarget) || 1),
    Math.max(0, Number(calcCurrent) || 0),
    calcSchedule,
    calcDate
  );

  const openNewGoal = () => {
    setEditingGoalId(null);
    setName('');
    setCategory('Dream');
    setTargetAmount('500');
    setCurrentAmount('0');
    setSchedule('weekly');
    setTargetDate(getDefaultTargetDate(4));
    setShowGoalForm(true);
  };

  const openEditGoal = (g: SavingsGoal) => {
    setEditingGoalId(g.id);
    setName(g.name);
    setCategory(g.category);
    setTargetAmount(String(g.targetAmount));
    setCurrentAmount(String(g.currentAmount));
    setSchedule(g.schedule);
    setTargetDate(g.targetDate);
    setShowGoalForm(true);
  };

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      if (editingGoalId) {
        await editGoal(editingGoalId, {
          name,
          category,
          targetAmount: Math.max(1, Number(targetAmount) || 1),
          schedule,
          targetDate,
        });
      } else {
        await createGoal({
          name,
          category,
          targetAmount: Math.max(1, Number(targetAmount) || 1),
          currentAmount: Math.max(0, Number(currentAmount) || 0),
          schedule,
          targetDate,
        });
      }
      setShowGoalForm(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#332732]">Savings Goals</h1>
          <p className="text-sm text-[#6B5A66]">
            Manual visual savings tracker. Record deposits to earn +50 fixed XP &amp; Star Points.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewGoal}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#D85A82] text-white text-sm font-semibold hover:bg-[#C34970] transition-colors inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Goal
        </button>
      </div>

      {/* Create / Edit Goal Inline Panel */}
      {showGoalForm && (
        <form
          onSubmit={handleSaveGoal}
          className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.2)] space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#332732]">
              {editingGoalId ? 'Edit Savings Goal' : 'Create Savings Goal'}
            </h2>
            <button
              type="button"
              onClick={() => setShowGoalForm(false)}
              className="text-xs font-semibold text-[#7A6B75] hover:text-[#332732] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Goal Name</label>
              <input
                type="text"
                required
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Kyoto Spring Trip"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D4DD] text-sm focus:outline-none focus:border-[#D85A82]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GoalCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D4DD] text-sm bg-white focus:outline-none focus:border-[#D85A82]"
              >
                {(['Emergency', 'Travel', 'Dream', 'Tech', 'Gift', 'Home'] as GoalCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Target Amount ($)</label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D4DD] text-sm tabular-nums focus:outline-none focus:border-[#D85A82]"
              />
            </div>

            {!editingGoalId && (
              <div>
                <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Starting Savings ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D4DD] text-sm tabular-nums focus:outline-none focus:border-[#D85A82]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Schedule</label>
              <select
                value={schedule}
                onChange={(e) => setSchedule(e.target.value as SavingsSchedule)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D4DD] text-sm bg-white focus:outline-none focus:border-[#D85A82]"
              >
                <option value="weekly">Weekly</option>
                <option value="biweekly">Biweekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Target Date</label>
              <input
                type="date"
                required
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D4DD] text-sm focus:outline-none focus:border-[#D85A82]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={busy}
              className="px-6 py-2.5 rounded-xl bg-[#D85A82] text-white text-sm font-semibold hover:bg-[#C34970] transition-colors cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Saving...' : editingGoalId ? 'Update Goal' : 'Create Goal'}
            </button>
          </div>
        </form>
      )}

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-10 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] text-center">
          <h2 className="font-display text-lg font-bold text-[#332732] mb-1">No savings goals yet</h2>
          <p className="text-sm text-[#6B5A66] mb-5">
            Create your first savings target to start earning XP &amp; Star Points on every deposit.
          </p>
          <button
            type="button"
            onClick={openNewGoal}
            className="px-5 py-2.5 rounded-xl bg-[#D85A82] text-white text-sm font-semibold cursor-pointer"
          >
            Create Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {goals.map((goal) => {
            const m = calculateGoalMetrics(goal);
            return (
              <div
                key={goal.id}
                className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#7A6B75]">
                        {goal.category} · {goal.schedule} · Due {goal.targetDate}
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#332732] mt-1">{goal.name}</h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditGoal(goal)}
                        aria-label={`Edit ${goal.name}`}
                        className="p-2 rounded-lg text-[#7A6B75] hover:bg-[#FFF5F8] hover:text-[#332732] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteGoal(goal.id)}
                        aria-label={`Delete ${goal.name}`}
                        className="p-2 rounded-lg text-[#7A6B75] hover:bg-[#FFF0F2] hover:text-[#C23F5B] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between">
                    <span className="font-display text-2xl font-bold text-[#332732] tabular-nums">
                      {formatCurrency(goal.currentAmount, hide)}
                    </span>
                    <span className="text-xs text-[#6B5A66] tabular-nums">
                      Target {formatCurrency(goal.targetAmount, hide)} ({m.percentage}%)
                    </span>
                  </div>

                  <div className="mt-2.5 h-3 bg-[#F6EDF0] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        goal.status === 'completed' ? 'bg-[#58A372]' : 'bg-[#D85A82]'
                      }`}
                      style={{ width: `${m.percentage}%` }}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B5A66]">
                    <span className="tabular-nums">
                      {m.remaining > 0
                        ? `${formatCurrency(m.remaining, hide)} left`
                        : 'Target reached!'}
                    </span>
                    <span className="tabular-nums">
                      {m.remaining > 0
                        ? `Suggested: ${formatCurrency(m.requiredPerPeriod, hide)} / ${m.periodLabel}`
                        : `Completed`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenTransactionModal(goal, 'deposit')}
                    className="flex-1 min-h-[44px] rounded-xl bg-[#D85A82] text-white text-xs font-semibold hover:bg-[#C34970] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowUpRight className="w-4 h-4" /> Record Deposit
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenTransactionModal(goal, 'withdrawal')}
                    className="min-h-[44px] px-4 rounded-xl border border-[#E5D4DD] text-[#5E4D59] text-xs font-semibold hover:bg-[#FFF5F8] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowDownRight className="w-4 h-4" /> Withdraw
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Split: Savings Calculator + Transaction History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Savings Calculator */}
        <div className="lg:col-span-5 bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FFF3F7] flex items-center justify-center text-[#D85A82]">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#332732]">Savings Planner</h2>
              <p className="text-xs text-[#7A6B75]">Estimate your pace before starting a goal</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Target ($)</label>
              <input
                type="number"
                min="1"
                value={calcTarget}
                onChange={(e) => setCalcTarget(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5D4DD] text-sm tabular-nums focus:outline-none focus:border-[#D85A82]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Saved Now ($)</label>
              <input
                type="number"
                min="0"
                value={calcCurrent}
                onChange={(e) => setCalcCurrent(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5D4DD] text-sm tabular-nums focus:outline-none focus:border-[#D85A82]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Schedule</label>
              <select
                value={calcSchedule}
                onChange={(e) => setCalcSchedule(e.target.value as SavingsSchedule)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5D4DD] text-sm bg-white focus:outline-none focus:border-[#D85A82]"
              >
                <option value="weekly">Weekly</option>
                <option value="biweekly">Biweekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Target Date</label>
              <input
                type="date"
                value={calcDate}
                onChange={(e) => setCalcDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5D4DD] text-sm focus:outline-none focus:border-[#D85A82]"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FFF2F7] via-[#FFF8FC] to-[#F3EEFF] border border-[#F3D9E5] space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#6B5A66]">
              <span>Remaining to save</span>
              <span className="font-semibold text-[#332732] tabular-nums">
                {formatCurrency(calcResult.remaining)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#6B5A66]">
              <span>Periods until {calcDate}</span>
              <span className="font-semibold text-[#332732] tabular-nums">
                {calcResult.periodsRemaining}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#F2D3DF]">
              <span className="text-xs font-semibold text-[#332732]">Required per {calcResult.periodLabel}</span>
              <span className="font-display text-lg font-bold text-[#D85A82] tabular-nums">
                {formatCurrency(calcResult.requiredPerPeriod)}
              </span>
            </div>
          </div>
        </div>

        {/* Savings History */}
        <div className="lg:col-span-7 bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#332732]">Savings History</h2>
              <p className="text-xs text-[#7A6B75]">Immutable log of your deposits and withdrawals</p>
            </div>
            <span className="text-xs text-[#7A6B75] tabular-nums">{transactions.length} entries</span>
          </div>

          {transactions.length === 0 ? (
            <p className="text-sm text-[#7A6B75] py-10 text-center">
              No transactions yet. Record your first deposit above!
            </p>
          ) : (
            <div className="divide-y divide-[#F4E9EE] max-h-72 overflow-y-auto pr-1">
              {transactions.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#332732] truncate">{tx.goalName}</p>
                    <p className="text-xs text-[#7A6B75] truncate">
                      {tx.type === 'deposit' ? 'Deposit' : 'Withdrawal'}
                      {tx.note ? ` · ${tx.note}` : ''}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-bold tabular-nums ${
                        tx.type === 'deposit' ? 'text-[#3C7A52]' : 'text-[#8B626D]'
                      }`}
                    >
                      {tx.type === 'deposit' ? '+' : '-'}
                      {formatCurrency(tx.amount, hide)}
                    </p>
                    {tx.pointsEarned > 0 && (
                      <p className="text-xs text-[#C2841D] tabular-nums">+{tx.pointsEarned} XP</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
