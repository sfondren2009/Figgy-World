import React, { useState } from 'react';
import { CalendarCheck, Check, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatCurrency,
  getIsoWeekInfo,
  getTodayIso,
  WEEKLY_BUDGET_CHECK_XP,
} from '../lib/savingsMath';
import type { ExpenseCategory } from '../types/app';

const EXPENSE_CATEGORIES: ExpenseCategory[] = ['Food', 'Shopping', 'Bills', 'Fun', 'Transit', 'Other'];

export function SpendingSection() {
  const {
    profile,
    expenses,
    addExpense,
    deleteExpense,
    updatePreferences,
    claimWeeklyBudgetCheck,
  } = useApp();
  const hide = Boolean(profile?.privacyHideBalances);
  const limit = profile?.monthlySpendLimit ?? 500;
  const [checkingIn, setCheckingIn] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayIso());
  const [note, setNote] = useState('');
  const [limitInput, setLimitInput] = useState(String(limit));
  const [editingLimit, setEditingLimit] = useState(false);
  const [busy, setBusy] = useState(false);

  const todayIso = getTodayIso();
  const currentMonthPrefix = todayIso.slice(0, 7);
  const monthExpenses = expenses.filter((e) => e.date.startsWith(currentMonthPrefix));
  const monthTotal = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const limitPct = limit > 0 ? Math.min(100, Math.round((monthTotal / limit) * 100)) : 0;

  const { weekKey, weekNumber, weekStartIso } = getIsoWeekInfo();
  const weekExpenses = expenses.filter((e) => e.date >= weekStartIso && e.date <= todayIso);
  const weekTotal = weekExpenses.reduce((s, e) => s + e.amount, 0);
  const weeklyAllowance = limit > 0 ? Math.round((limit / 4) * 100) / 100 : 0;
  const alreadyCheckedIn = profile?.lastBudgetCheckWeek === weekKey;

  const byCategory = EXPENSE_CATEGORIES.map((cat) => ({
    category: cat,
    total: monthExpenses.filter((e) => e.category === cat).reduce((s, e) => s + e.amount, 0),
  })).sort((a, b) => b.total - a.total);

  const handleWeeklyCheckIn = async () => {
    setCheckingIn(true);
    try {
      await claimWeeklyBudgetCheck();
    } finally {
      setCheckingIn(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || !num || num <= 0) return;
    setBusy(true);
    try {
      await addExpense({ title, category, amount: num, date, note });
      setTitle('');
      setAmount('');
      setNote('');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveLimit = async () => {
    const val = Math.max(0, Number(limitInput) || 0);
    await updatePreferences({ monthlySpendLimit: val });
    setEditingLimit(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#332732]">
            Spending Tracker
          </h1>
          <p className="text-sm text-[#6B5A66]">
            Manually log expenses by category and complete a weekly budget check-in for bonus XP.
          </p>
        </div>
      </div>

      {/* Weekly Budget Check-In Card */}
      <div className="bg-gradient-to-r from-[#FFEBF3] via-[#FFF6FA] to-[#F1ECFF] rounded-3xl p-5 sm:p-6 border border-[#F1CAD9] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.2)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#6E56B0]">
            <CalendarCheck className="w-4 h-4" />
            <span>Week {weekNumber} Budget Check-In · +{WEEKLY_BUDGET_CHECK_XP} XP</span>
          </div>
          <h2 className="font-display text-lg font-bold text-[#332732] tabular-nums">
            Spent {formatCurrency(weekTotal, hide)} this week
            {weeklyAllowance > 0 ? ` of ${formatCurrency(weeklyAllowance, hide)} weekly guide` : ''}
          </h2>
          <p className="text-xs text-[#6B5A66]">
            {weeklyAllowance > 0 && weekTotal <= weeklyAllowance
              ? 'You are pacing comfortably within your weekly budget target.'
              : 'Review this week’s spending once a week to stay mindful and earn steady XP.'}
          </p>
        </div>

        {alreadyCheckedIn ? (
          <div className="px-4 py-2.5 rounded-xl bg-[#EFF8F1] text-[#3C7A52] text-xs font-semibold inline-flex items-center gap-1.5 self-start md:self-auto shrink-0">
            <Check className="w-4 h-4" />
            Checked In This Week
          </div>
        ) : (
          <button
            type="button"
            disabled={checkingIn}
            onClick={handleWeeklyCheckIn}
            className="min-h-[44px] px-5 rounded-xl bg-[#6E56B0] text-white text-xs font-semibold hover:bg-[#5B4596] transition-colors self-start md:self-auto shrink-0 cursor-pointer disabled:opacity-60"
          >
            {checkingIn ? 'Checking In...' : `Complete Check-In (+${WEEKLY_BUDGET_CHECK_XP} XP)`}
          </button>
        )}
      </div>

      {/* Top Row: Monthly Budget + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#7A6B75]">This Month’s Manual Spending</p>
              <p className="font-display text-3xl font-bold text-[#332732] tabular-nums mt-1">
                {formatCurrency(monthTotal, hide)}
              </p>
              <p className="text-xs text-[#6B5A66] tabular-nums mt-1">
                {limit > 0
                  ? `${limitPct}% of ${formatCurrency(limit, hide)} monthly limit`
                  : 'No monthly limit set'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setLimitInput(String(limit));
                setEditingLimit((v) => !v);
              }}
              className="text-xs font-semibold text-[#D85A82] hover:underline cursor-pointer"
            >
              {editingLimit ? 'Cancel' : 'Edit Limit'}
            </button>
          </div>

          {editingLimit && (
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                value={limitInput}
                onChange={(e) => setLimitInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-[#E5D4DD] text-sm tabular-nums"
              />
              <button
                type="button"
                onClick={handleSaveLimit}
                className="px-4 py-2 rounded-xl bg-[#D85A82] text-white text-xs font-semibold cursor-pointer"
              >
                Save
              </button>
            </div>
          )}

          <div className="h-3 bg-[#F6EDF0] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                monthTotal > limit && limit > 0 ? 'bg-[#D97A54]' : 'bg-[#8F7AD4]'
              }`}
              style={{ width: `${limitPct}%` }}
            />
          </div>

          {/* Add Expense Form */}
          <form onSubmit={handleAdd} className="space-y-3 pt-3 border-t border-[#F4E9EE]">
            <h2 className="font-display text-base font-bold text-[#332732]">Log Manual Expense</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                maxLength={60}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Item (e.g. Iced Matcha)"
                className="px-3.5 py-2.5 rounded-xl border border-[#E5D4DD] text-sm focus:outline-none focus:border-[#D85A82]"
              />
              <input
                type="number"
                required
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount ($)"
                className="px-3.5 py-2.5 rounded-xl border border-[#E5D4DD] text-sm tabular-nums focus:outline-none focus:border-[#D85A82]"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="px-3.5 py-2.5 rounded-xl border border-[#E5D4DD] text-sm bg-white focus:outline-none focus:border-[#D85A82]"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-[#E5D4DD] text-sm focus:outline-none focus:border-[#D85A82]"
              />
            </div>
            <input
              type="text"
              maxLength={140}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note"
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5D4DD] text-xs focus:outline-none focus:border-[#D85A82]"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[44px] rounded-xl bg-[#D85A82] text-white text-xs font-semibold hover:bg-[#C34970] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Plus className="w-4 h-4" /> Add Expense
            </button>
          </form>
        </div>

        {/* Category Summary & History */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] space-y-4">
            <h2 className="font-display text-lg font-bold text-[#332732]">Category Breakdown</h2>
            <div className="space-y-3">
              {byCategory.map((item) => {
                const pct = monthTotal > 0 ? Math.round((item.total / monthTotal) * 100) : 0;
                return (
                  <div key={item.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#5E4D59]">{item.category}</span>
                      <span className="tabular-nums text-[#332732]">
                        {formatCurrency(item.total, hide)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 bg-[#F6EDF0] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#B7A6E0] rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] space-y-3">
            <h2 className="font-display text-lg font-bold text-[#332732]">Recent Expenses</h2>
            {expenses.length === 0 ? (
              <p className="text-sm text-[#7A6B75] py-6 text-center">
                No expenses logged yet.
              </p>
            ) : (
              <div className="divide-y divide-[#F4E9EE] max-h-64 overflow-y-auto pr-1">
                {expenses.map((exp) => (
                  <div key={exp.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#332732] truncate">{exp.title}</p>
                      <p className="text-xs text-[#7A6B75] truncate">
                        {exp.category} · {exp.date}
                        {exp.note ? ` · ${exp.note}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-[#332732] tabular-nums">
                        {formatCurrency(exp.amount, hide)}
                      </span>
                      <button
                        type="button"
                        onClick={() => void deleteExpense(exp.id)}
                        aria-label={`Delete ${exp.title}`}
                        className="p-1.5 rounded-lg text-[#7A6B75] hover:text-[#C23F5B] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
