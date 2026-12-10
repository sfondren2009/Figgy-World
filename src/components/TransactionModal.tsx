import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateDepositRewards, formatCurrency, getTodayIso } from '../lib/savingsMath';
import type { SavingsGoal } from '../types/app';

interface TransactionModalProps {
  initialGoal: SavingsGoal;
  initialType?: 'deposit' | 'withdrawal';
  onClose: () => void;
}

export function TransactionModal({
  initialGoal,
  initialType = 'deposit',
  onClose,
}: TransactionModalProps) {
  const { profile, goals, recordTransaction } = useApp();
  const [selectedGoalId, setSelectedGoalId] = useState(initialGoal.id);
  const [type, setType] = useState<'deposit' | 'withdrawal'>(initialType);
  const [amount, setAmount] = useState('25');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const goal = goals.find((g) => g.id === selectedGoalId) || initialGoal;
  const parsedAmount = Math.max(0, Number(amount) || 0);

  const preview =
    type === 'deposit' && parsedAmount > 0
      ? calculateDepositRewards({
          goal,
          depositAmount: parsedAmount,
          lastDepositDate: profile?.lastDepositDate || '',
          todayIso: getTodayIso(),
        })
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) return;
    setBusy(true);
    try {
      await recordTransaction({
        goal,
        type,
        amount: parsedAmount,
        note,
      });
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#332732]/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#FFFBFD] rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_18px_42px_-16px_rgba(216,90,130,0.28)] space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#332732]">
            {type === 'deposit' ? 'Record Savings Deposit' : 'Record Withdrawal'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl text-[#7A6B75] hover:bg-[#FFF5F8] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 bg-[#F9F2F5] rounded-xl">
            <button
              type="button"
              onClick={() => setType('deposit')}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                type === 'deposit' ? 'bg-white text-[#332732] shadow-xs' : 'text-[#7A6B75]'
              }`}
            >
              Deposit
            </button>
            <button
              type="button"
              onClick={() => setType('withdrawal')}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                type === 'withdrawal' ? 'bg-white text-[#332732] shadow-xs' : 'text-[#7A6B75]'
              }`}
            >
              Withdrawal
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Savings Goal</label>
            <select
              value={goal.id}
              onChange={(e) => setSelectedGoalId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D4DD] text-sm bg-white focus:outline-none focus:border-[#D85A82]"
            >
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({formatCurrency(g.currentAmount)} / {formatCurrency(g.targetAmount)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Amount ($)</label>
            <input
              type="number"
              required
              min="0.01"
              max={type === 'withdrawal' ? Math.max(0.01, goal.currentAmount) : 10000000}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D4DD] text-base font-semibold tabular-nums focus:outline-none focus:border-[#D85A82]"
            />
            {type === 'deposit' && (
              <div className="flex items-center gap-2 mt-2">
                {[10, 25, 50, 100].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className="px-3 py-1 rounded-lg bg-[#FFF5F8] text-[#C24570] text-xs font-semibold hover:bg-[#FFE3ED] tabular-nums cursor-pointer"
                  >
                    +${preset}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Note (optional)</label>
            <input
              type="text"
              maxLength={140}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Skipped coffee and saved!"
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5D4DD] text-sm focus:outline-none focus:border-[#D85A82]"
            />
          </div>

          {preview && (
            <div className="p-3.5 rounded-2xl bg-[#FFF8EB] border border-[#F5E3B8] space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[#8F6012] font-medium">
                  <Sparkles className="w-4 h-4 text-[#C2841D]" />
                  {preview.pointsEarned > 0
                    ? 'XP & Star Points earned'
                    : 'Restoring previous savings level'}
                </span>
                <span className="font-display font-bold text-[#C2841D] tabular-nums">
                  +{preview.pointsEarned} XP
                </span>
              </div>
              {preview.pointsEarned > 0 && (
                <p className="text-[11px] text-[#8F6012]/80 tabular-nums">
                  +{preview.baseDepositXp} deposit XP
                  {preview.habitBonus > 0 ? ` · +${preview.habitBonus} daily streak` : ''}
                  {preview.milestoneBonus > 0 ? ` · +${preview.milestoneBonus} milestone` : ''}
                  {preview.completionBonus > 0 ? ` · +${preview.completionBonus} goal complete` : ''}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={busy || (type === 'withdrawal' && goal.currentAmount <= 0)}
            className="w-full min-h-[46px] rounded-xl bg-[#D85A82] text-white text-sm font-semibold hover:bg-[#C34970] transition-colors cursor-pointer disabled:opacity-50"
          >
            {busy
              ? 'Recording...'
              : type === 'deposit'
                ? 'Save Deposit & Collect XP'
                : 'Record Withdrawal'}
          </button>
        </form>
      </div>
    </div>
  );
}
