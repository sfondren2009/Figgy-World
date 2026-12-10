import type { SavingsGoal, SavingsSchedule } from '../types/app';

export const DEPOSIT_SET_XP = 50;
export const WEEKLY_BUDGET_CHECK_XP = 20;
export const MINIGAME_DAILY_CAP = 15;

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getIsoWeekInfo(date = new Date()): {
  weekKey: string;
  weekNumber: number;
  weekIndex: number;
  year: number;
  daysUntilReset: number;
  nextResetMs: number;
  weekStartIso: string;
} {
  // Deterministic UTC ISO week so every user shares the exact same rotation & countdown
  const utcMidnight = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const utcDay = new Date(utcMidnight).getUTCDay() || 7; // Mon=1 .. Sun=7
  const currentMondayUtc = utcMidnight - (utcDay - 1) * 86400000;
  const nextResetMs = currentMondayUtc + 7 * 86400000;
  const weekIndex = Math.floor(currentMondayUtc / (7 * 86400000));

  const d = new Date(utcMidnight);
  d.setUTCDate(d.getUTCDate() + 4 - utcDay);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  const year = d.getUTCFullYear();
  const weekKey = `${year}-W${String(weekNumber).padStart(2, '0')}`;

  // Calculate Monday of current local week for weekly spending check
  const local = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const localDay = local.getDay() || 7;
  const monday = new Date(local);
  monday.setDate(local.getDate() - (localDay - 1));
  const weekStartIso = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(
    monday.getDate()
  ).padStart(2, '0')}`;

  const daysUntilReset = Math.max(1, Math.ceil((nextResetMs - date.getTime()) / 86400000));
  return { weekKey, weekNumber, weekIndex, year, daysUntilReset, nextResetMs, weekStartIso };
}

export function getDefaultTargetDate(monthsAhead = 3): string {
  const dt = new Date();
  dt.setMonth(dt.getMonth() + monthsAhead);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getXpLevelInfo(totalXp: number): {
  level: number;
  title: string;
  currentInLevel: number;
  neededForNext: number;
  pct: number;
} {
  const safeXp = Math.max(0, Math.floor(totalXp));
  const xpPerLevel = 150;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentInLevel = safeXp % xpPerLevel;
  const pct = Math.min(100, Math.round((currentInLevel / xpPerLevel) * 100));

  const titles = [
    'Pocket Beginner',
    'Coin Collector',
    'Cozy Saver',
    'Habit Builder',
    'Vinyl Curator',
    'Star Keeper',
    'Dream Architect',
    'Master Collector',
  ];
  const title = titles[Math.min(titles.length - 1, level - 1)];

  return {
    level,
    title,
    currentInLevel,
    neededForNext: xpPerLevel,
    pct,
  };
}

export function calculateGoalMetrics(
  goal: Pick<SavingsGoal, 'targetAmount' | 'currentAmount' | 'schedule' | 'targetDate'>
) {
  const target = Math.max(1, goal.targetAmount);
  const current = Math.max(0, goal.currentAmount);
  const remaining = Math.max(0, target - current);
  const percentage = Math.min(100, Math.round((current / target) * 100));

  const now = new Date();
  const end = new Date(`${goal.targetDate}T23:59:59`);
  const diffDays = Math.max(1, Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

  let periodsRemaining = 1;
  let periodLabel = 'week';
  if (goal.schedule === 'weekly') {
    periodsRemaining = Math.max(1, Math.ceil(diffDays / 7));
    periodLabel = 'week';
  } else if (goal.schedule === 'biweekly') {
    periodsRemaining = Math.max(1, Math.ceil(diffDays / 14));
    periodLabel = '2 weeks';
  } else {
    periodsRemaining = Math.max(1, Math.ceil(diffDays / 30));
    periodLabel = 'month';
  }

  const requiredPerPeriod = remaining > 0 ? remaining / periodsRemaining : 0;

  return {
    remaining,
    percentage,
    periodsRemaining,
    periodLabel,
    requiredPerPeriod,
    daysRemaining: diffDays,
  };
}

export function calculateSavingsPlan(
  targetAmount: number,
  currentAmount: number,
  schedule: SavingsSchedule,
  targetDate: string
) {
  return calculateGoalMetrics({
    targetAmount,
    currentAmount,
    schedule,
    targetDate,
  });
}

export function calculateDepositRewards(params: {
  goal: SavingsGoal;
  depositAmount: number;
  lastDepositDate: string;
  todayIso: string;
}): {
  newCurrentAmount: number;
  newHighWaterAmount: number;
  newMilestonePct: number;
  pointsEarned: number;
  baseDepositXp: number;
  milestoneBonus: number;
  habitBonus: number;
  completionBonus: number;
  newlyCompleted: boolean;
} {
  const { goal, depositAmount, lastDepositDate, todayIso } = params;
  const newCurrentAmount = Math.round((goal.currentAmount + depositAmount) * 100) / 100;
  const netNewProgress = Math.max(0, newCurrentAmount - goal.highWaterAmount);
  const newHighWaterAmount = Math.max(goal.highWaterAmount, newCurrentAmount);

  // Set XP per qualifying deposit that advances savings past previous high-water mark
  const baseDepositXp = netNewProgress > 0 ? DEPOSIT_SET_XP : 0;

  // Small daily streak XP once per day when advancing savings
  const habitBonus = netNewProgress > 0 && lastDepositDate !== todayIso ? 10 : 0;

  // Milestone XP bonuses at 25%, 50%, 75%, 100% (earned only once per goal)
  const pct = Math.min(100, Math.floor((newHighWaterAmount / Math.max(1, goal.targetAmount)) * 100));
  let milestoneBonus = 0;
  let newMilestonePct = goal.milestonePctClaimed;

  if (pct >= 25 && goal.milestonePctClaimed < 25) {
    milestoneBonus += 40;
    newMilestonePct = 25;
  }
  if (pct >= 50 && goal.milestonePctClaimed < 50) {
    milestoneBonus += 60;
    newMilestonePct = 50;
  }
  if (pct >= 75 && goal.milestonePctClaimed < 75) {
    milestoneBonus += 80;
    newMilestonePct = 75;
  }

  const newlyCompleted = newCurrentAmount >= goal.targetAmount && !goal.rewardClaimed;
  const completionBonus = newlyCompleted ? 150 : 0;
  if (pct >= 100 && newMilestonePct < 100) {
    newMilestonePct = 100;
  }

  const pointsEarned = baseDepositXp + habitBonus + milestoneBonus + completionBonus;

  return {
    newCurrentAmount,
    newHighWaterAmount,
    newMilestonePct,
    pointsEarned,
    baseDepositXp,
    milestoneBonus,
    habitBonus,
    completionBonus,
    newlyCompleted,
  };
}

export function formatCurrency(amount: number, hide = false): string {
  if (hide) return '••••';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
