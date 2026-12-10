import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Eye,
  EyeOff,
  Mail,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PET_SPECIES } from '../data/catalog';
import { calculateSavingsPlan, formatCurrency, getDefaultTargetDate } from '../lib/savingsMath';
import { VinylFigurine } from './VinylFigurine';
import { CherryBlossomLayer } from './CherryBlossomLayer';
import type { GoalCategory, SavingsSchedule } from '../types/app';

type AuthMode = 'welcome' | 'register' | 'login' | 'reset';

export function AuthOnboarding() {
  const {
    firebaseUser,
    profile,
    checkUsernameAvailable,
    registerWithEmail,
    loginWithEmail,
    loginWithGoogle,
    sendResetEmail,
    resendVerification,
    refreshVerification,
    logout,
    completeOnboarding,
  } = useApp();

  const [mode, setMode] = useState<AuthMode>('welcome');
  const [username, setUsername] = useState('');
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'ok' | 'taken'>('idle');
  const [usernameMessage, setUsernameMessage] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [consoleHint, setConsoleHint] = useState(false);

  // Onboarding wizard steps after email verification: 1 = starter pet, 2 = name & handle, 3 = goal, 4 = rewards intro
  const [wizardStep, setWizardStep] = useState(1);
  const [selectedSpeciesId, setSelectedSpeciesId] = useState('mochi_cat');
  const [petNickname, setPetNickname] = useState('Mochi');
  const [goalName, setGoalName] = useState('Cozy Rainy Day Fund');
  const [goalCategory, setGoalCategory] = useState<GoalCategory>('Emergency');
  const [targetAmount, setTargetAmount] = useState('500');
  const [schedule, setSchedule] = useState<SavingsSchedule>('weekly');
  const [targetDate, setTargetDate] = useState(getDefaultTargetDate(3));

  useEffect(() => {
    if (firebaseUser?.displayName && !username) {
      const sanitized = firebaseUser.displayName.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 20);
      if (sanitized.length >= 3) {
        setUsername(sanitized);
      }
    }
  }, [firebaseUser, username]);

  // Debounced username availability check
  useEffect(() => {
    const clean = username.trim();
    if (clean.length < 3) {
      setUsernameStatus('idle');
      setUsernameMessage('');
      return;
    }
    setUsernameStatus('checking');
    const timer = window.setTimeout(async () => {
      const res = await checkUsernameAvailable(clean);
      setUsernameStatus(res.available ? 'ok' : 'taken');
      setUsernameMessage(res.available ? 'Username is available' : res.reason || 'Unavailable');
    }, 350);
    return () => window.clearTimeout(timer);
  }, [username, checkUsernameAvailable]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setConsoleHint(false);
    setBusy(true);
    const res = await registerWithEmail({ username, email, password });
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Could not create account.');
      setConsoleHint(Boolean(res.needsConsoleEnable));
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setConsoleHint(false);
    setBusy(true);
    const res = await loginWithEmail({ email, password });
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Sign in failed.');
      setConsoleHint(Boolean(res.needsConsoleEnable));
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setBusy(true);
    const res = await sendResetEmail(email);
    setBusy(false);
    if (res.ok) {
      setInfoMsg('Password reset link sent! Check your inbox.');
    } else {
      setErrorMsg(res.error || 'Could not send reset email.');
    }
  };

  const handleGoogle = async () => {
    setErrorMsg('');
    setConsoleHint(false);
    setBusy(true);
    const res = await loginWithGoogle();
    setBusy(false);
    if (!res.ok) setErrorMsg(res.error || 'Google sign-in failed.');
  };

  // CASE A: Signed in, waiting for email verification
  if (firebaseUser && !firebaseUser.emailVerified) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-8">
        <CherryBlossomLayer />
        <div className="relative z-20 max-w-md w-full bg-white/90 backdrop-blur-xs rounded-3xl p-6 sm:p-8 border border-[#F2D3DF] shadow-[0_14px_34px_-16px_rgba(216,90,130,0.24)] text-center">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#FFF0F5] flex items-center justify-center text-[#D85A82]">
            <Mail className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#332732] mb-2">
            Verify your email address
          </h1>
          <p className="text-sm text-[#6B5A66] mb-6 leading-relaxed">
            We sent a verification link to <span className="font-semibold text-[#332732]">{firebaseUser.email}</span>. Click the link in your inbox to unlock cloud sync and protect your pocket.
          </p>

          {errorMsg && (
            <p className="mb-4 text-xs text-[#C23F5B] bg-[#FFF0F2] px-3 py-2 rounded-xl">{errorMsg}</p>
          )}
          {infoMsg && (
            <p className="mb-4 text-xs text-[#3C7A52] bg-[#EFF8F1] px-3 py-2 rounded-xl">{infoMsg}</p>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setErrorMsg('');
                const verified = await refreshVerification();
                setBusy(false);
                if (!verified) {
                  setErrorMsg('Not verified yet—please click the link in your email first.');
                }
              }}
              className="w-full min-h-[46px] rounded-xl bg-[#D85A82] text-white font-semibold text-sm hover:bg-[#C34970] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} />
              I’ve Verified My Email
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const res = await resendVerification();
                setBusy(false);
                if (res.ok) setInfoMsg('Verification email resent!');
                else setErrorMsg(res.error || 'Could not resend email.');
              }}
              className="w-full min-h-[44px] rounded-xl border border-[#E8D9E2] text-[#332732] text-sm font-medium hover:bg-[#FFF9F6] transition-colors cursor-pointer"
            >
              Resend Verification Email
            </button>

            <button
              type="button"
              onClick={() => void logout()}
              className="text-xs text-[#7A6B75] hover:text-[#332732] underline pt-2 cursor-pointer"
            >
              Use a different account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // CASE B: Verified user completing the virtual pet adventure onboarding
  if (firebaseUser && firebaseUser.emailVerified && (!profile || !profile.onboardingCompleted)) {
    const starters = PET_SPECIES.filter((p) => p.isStarter);
    const chosenSpecies = starters.find((s) => s.id === selectedSpeciesId) || starters[0];
    const parsedTarget = Math.max(10, Number(targetAmount) || 500);
    const plan = calculateSavingsPlan(parsedTarget, 0, schedule, targetDate);

    const handleFinishWizard = async () => {
      const avail = await checkUsernameAvailable(username);
      if (!avail.available) {
        setWizardStep(2);
        setErrorMsg(avail.reason || 'Please pick an available username.');
        return;
      }
      setBusy(true);
      setErrorMsg('');
      try {
        const res = await completeOnboarding({
          username,
          speciesId: selectedSpeciesId,
          petNickname,
          goalName,
          goalCategory,
          targetAmount: parsedTarget,
          schedule,
          targetDate,
        });
        if (!res.ok) {
          if (res.field === 'username') setWizardStep(2);
          setErrorMsg(res.error || 'Could not complete setup. Please try again.');
        }
      } finally {
        setBusy(false);
      }
    };

    return (
      <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-8">
        <CherryBlossomLayer />
        <div className="relative z-20 max-w-2xl w-full bg-white/90 backdrop-blur-xs rounded-3xl p-6 sm:p-10 border border-[#F2D3DF] shadow-[0_14px_34px_-16px_rgba(216,90,130,0.24)]">
          {/* Progress header */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <span className="text-xs font-semibold text-[#D85A82] tracking-wide">
              Step {wizardStep} of 4
            </span>
            <div className="flex-1 h-2 bg-[#F7ECEF] rounded-full overflow-hidden max-w-[200px]">
              <div
                className="h-full bg-[#D85A82] rounded-full transition-all duration-300"
                style={{ width: `${(wizardStep / 4) * 100}%` }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {wizardStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#332732] mb-2">
                    Choose your starter Fig
                  </h1>
                  <p className="text-sm text-[#6B5A66]">
                    Choose carefully — the Fig you pick when signing up is your only Fig until you purchase another one with Star Points in the Shop!
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {starters.map((pet) => {
                    const selected = pet.id === selectedSpeciesId;
                    return (
                      <button
                        key={pet.id}
                        type="button"
                        onClick={() => {
                          setSelectedSpeciesId(pet.id);
                          setPetNickname(pet.name);
                        }}
                        className={`p-4 rounded-2xl border text-center transition-all cursor-pointer ${
                          selected
                            ? 'border-[#D85A82] bg-[#FFF4F7] shadow-sm'
                            : 'border-[#EFE2E8] bg-[#FFFDFB] hover:border-[#DEC6D2]'
                        }`}
                      >
                        <div className="flex justify-center mb-2">
                          <VinylFigurine speciesId={pet.id} size="sm" reaction={selected ? 'pet' : 'idle'} />
                        </div>
                        <p className="font-display font-bold text-[#332732]">{pet.name}</p>
                        <p className="text-xs text-[#7A6B75] mt-0.5">{pet.tagline}</p>
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs text-[#6B5A66] bg-[#FFF9F6] p-3 rounded-xl border border-[#F3E5EC]">
                  {chosenSpecies.name}’s personality: {chosenSpecies.personality}
                </p>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setWizardStep(2)}
                    className="min-h-[46px] px-6 rounded-xl bg-[#D85A82] text-white text-sm font-semibold hover:bg-[#C34970] transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    Choose {chosenSpecies.name}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {wizardStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <div className="p-4 rounded-3xl bg-[#FFF6F9] border border-[#F5E0E8]">
                    <VinylFigurine speciesId={selectedSpeciesId} size="md" reaction="pet" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#332732] mb-1">
                      Personalize your studio
                    </h2>
                    <p className="text-sm text-[#6B5A66]">
                      Give your Fig a nickname and confirm your unique saver handle.
                    </p>
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs text-[#C23F5B] bg-[#FFF0F2] px-3 py-2 rounded-xl">{errorMsg}</p>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D59] mb-1.5">
                      Fig Nickname
                    </label>
                    <input
                      type="text"
                      maxLength={30}
                      value={petNickname}
                      onChange={(e) => setPetNickname(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-sm focus:outline-none focus:border-[#D85A82]"
                      placeholder="e.g. Mochi"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D59] mb-1.5">
                      Your Unique Username
                    </label>
                    <input
                      type="text"
                      maxLength={24}
                      value={username}
                      onChange={(e) => {
                        setErrorMsg('');
                        setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''));
                      }}
                      className="w-full px-4 py-3 rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-sm focus:outline-none focus:border-[#D85A82]"
                      placeholder="e.g. pastel_saver"
                    />
                    {usernameMessage && (
                      <p
                        className={`text-xs mt-1.5 ${
                          usernameStatus === 'ok' ? 'text-[#3C7A52]' : 'text-[#C23F5B]'
                        }`}
                      >
                        {usernameMessage}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setWizardStep(1)}
                    className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-[#6B5A66] hover:text-[#332732] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button
                    type="button"
                    disabled={!petNickname.trim() || username.trim().length < 3 || usernameStatus === 'taken'}
                    onClick={() => setWizardStep(3)}
                    className="min-h-[46px] px-6 rounded-xl bg-[#D85A82] text-white text-sm font-semibold hover:bg-[#C34970] transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    Next: Set First Goal
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {wizardStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5"
              >
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#332732] mb-1">
                    Create your first savings goal
                  </h2>
                  <p className="text-sm text-[#6B5A66]">
                    Manual tracking only—zero bank logins required. Log deposits whenever you save!
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D59] mb-1.5">Goal Name</label>
                    <input
                      type="text"
                      maxLength={60}
                      value={goalName}
                      onChange={(e) => setGoalName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-sm focus:outline-none focus:border-[#D85A82]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D59] mb-1.5">Category</label>
                    <select
                      value={goalCategory}
                      onChange={(e) => setGoalCategory(e.target.value as GoalCategory)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-sm focus:outline-none focus:border-[#D85A82]"
                    >
                      {(['Emergency', 'Travel', 'Dream', 'Tech', 'Gift', 'Home'] as GoalCategory[]).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D59] mb-1.5">Target Amount ($)</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={targetAmount}
                      onChange={(e) => setTargetAmount(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-sm tabular-nums focus:outline-none focus:border-[#D85A82]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5E4D59] mb-1.5">Target Date</label>
                    <input
                      type="date"
                      value={targetDate}
                      onChange={(e) => setTargetDate(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-sm focus:outline-none focus:border-[#D85A82]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5E4D59] mb-1.5">Savings Schedule</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['weekly', 'biweekly', 'monthly'] as SavingsSchedule[]).map((sched) => (
                      <button
                        key={sched}
                        type="button"
                        onClick={() => setSchedule(sched)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-semibold capitalize border transition-colors cursor-pointer ${
                          schedule === sched
                            ? 'bg-[#D85A82] text-white border-[#D85A82]'
                            : 'bg-[#FFFDFB] text-[#5E4D59] border-[#E5D4DD] hover:border-[#D85A82]'
                        }`}
                      >
                        {sched}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#FFF6F9] border border-[#F5E0E8] flex items-center justify-between">
                  <span className="text-xs text-[#6B5A66]">Suggested pace to reach your goal</span>
                  <span className="font-display font-bold text-[#D85A82] tabular-nums">
                    {formatCurrency(plan.requiredPerPeriod)} / {plan.periodLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setWizardStep(2)}
                    className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-[#6B5A66] hover:text-[#332732] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button
                    type="button"
                    disabled={!goalName.trim() || parsedTarget <= 0}
                    onClick={() => setWizardStep(4)}
                    className="min-h-[46px] px-6 rounded-xl bg-[#D85A82] text-white text-sm font-semibold hover:bg-[#C34970] transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    Next: XP &amp; Points
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {wizardStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 text-center"
              >
                <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FFF4D6] flex items-center justify-center text-[#C2841D]">
                  <Sparkles className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#332732] mb-2">
                    Earn XP &amp; Star Points as you save
                  </h2>
                  <p className="text-sm text-[#6B5A66] max-w-md mx-auto">
                    Every qualifying deposit awards a set +50 XP &amp; Star Points, plus weekly budget check-ins (+20 XP) and milestone bonuses for outfits, homes, and new Figs.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                  <div className="p-4 rounded-2xl bg-[#FFF9F6] border border-[#EFE2E8]">
                    <p className="font-display font-bold text-sm text-[#332732]">1. Save &amp; Log</p>
                    <p className="text-xs text-[#6B5A66] mt-1">Earn +50 fixed XP per qualifying deposit.</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#FFF9F6] border border-[#EFE2E8]">
                    <p className="font-display font-bold text-sm text-[#332732]">2. Weekly Check-In</p>
                    <p className="text-xs text-[#6B5A66] mt-1">Review weekly spending for +20 bonus XP.</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#FFF9F6] border border-[#EFE2E8]">
                    <p className="font-display font-bold text-sm text-[#332732]">3. Style &amp; Play</p>
                    <p className="text-xs text-[#6B5A66] mt-1">Buy basic-to-exotic Figs, homes &amp; mini-games.</p>
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs text-[#C23F5B] bg-[#FFF0F2] px-3 py-2 rounded-xl">{errorMsg}</p>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setWizardStep(3)}
                    className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-[#6B5A66] hover:text-[#332732] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleFinishWizard}
                    className="min-h-[48px] px-7 rounded-xl bg-[#D85A82] text-white text-sm font-semibold hover:bg-[#C34970] transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {busy ? 'Opening Studio...' : `Enter Figgy World (+60 Star Points)`}
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // CASE C: Unauthenticated Welcome / Sign Up / Login / Password Reset
  return (
    <div className="min-h-screen relative flex flex-col">
      <CherryBlossomLayer />
      <header className="relative z-20 max-w-6xl w-full mx-auto px-5 sm:px-8 py-5 flex items-center justify-between gap-8">
        <span className="font-display text-xl font-bold text-[#332732] whitespace-nowrap shrink-0">
          Figgy World
        </span>
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
              setInfoMsg('');
            }}
            className="text-sm font-semibold text-[#5E4D59] hover:text-[#332732] whitespace-nowrap cursor-pointer"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg('');
              setInfoMsg('');
            }}
            className="px-4 py-2 rounded-xl bg-[#D85A82] text-white text-sm font-semibold hover:bg-[#C34970] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Create Account
          </button>
        </div>
      </header>

      <main className="relative z-20 flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-6 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left: Editorial Showcase */}
        <div className="lg:col-span-7 space-y-6">
          <p className="text-xs font-semibold text-[#D85A82] tracking-wide">
            Manual Savings Tracker · Collectible Plush Figs
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#332732] leading-[1.12]">
            Turn every dollar saved into Figgy World.
          </h1>
          <p className="text-base text-[#6B5A66] max-w-xl leading-relaxed">
            Track your savings goals manually with zero bank connections, earn XP &amp; Star Points on real progress, collect basic-to-exotic Figs, and style their cozy homes.
          </p>

          <div className="rounded-3xl overflow-hidden border border-[#F2D3DF] bg-white/90 backdrop-blur-xs shadow-[0_14px_34px_-16px_rgba(216,90,130,0.28)]">
            <div className="aspect-video w-full overflow-hidden bg-[#FFF1F6]">
              <img
                src="/assets/aistudio/51C64EDA-A941-4639-843F-147AEDFEC0AA_bcb895fe.png"
                alt="Figgy World keyart featuring collectible pastel Figs in a sunny meadow"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="px-5 py-3 bg-gradient-to-r from-[#FFF1F6] via-[#FFF8FB] to-[#F3EDFF] border-t border-[#F4DCE6] flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-[#332732]">
                Your chosen Fig stays yours until you unlock more in the Shop!
              </p>
              <span className="text-[11px] font-semibold text-[#C24570] whitespace-nowrap">
                Save · Collect · Play
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-1">
            <div>
              <p className="font-display text-lg font-bold text-[#332732]">19 Figs</p>
              <p className="text-xs text-[#6B5A66]">Basic to Exotic &amp; Mythic</p>
            </div>
            <div>
              <p className="font-display text-lg font-bold text-[#332732]">40+ Items</p>
              <p className="text-xs text-[#6B5A66]">Hats, glasses, snacks &amp; homes</p>
            </div>
            <div>
              <p className="font-display text-lg font-bold text-[#332732]">100% Manual</p>
              <p className="text-xs text-[#6B5A66]">No bank credentials ever</p>
            </div>
          </div>
        </div>

        {/* Right: Auth Card */}
        <div className="lg:col-span-5">
          <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 sm:p-8 border border-[#F2D3DF] shadow-[0_14px_34px_-16px_rgba(216,90,130,0.24)]">
            {mode === 'welcome' && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#332732]">
                    Start your Figgy World adventure
                  </h2>
                  <p className="text-sm text-[#6B5A66] mt-1">
                    Your starter Fig is locked to your account until you buy another in the Shop with Star Points.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="w-full min-h-[48px] rounded-xl bg-[#D85A82] text-white font-semibold text-sm hover:bg-[#C34970] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  Create Free Account
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGoogle}
                  className="w-full min-h-[46px] rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-[#332732] font-semibold text-sm hover:bg-[#FFF5F8] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  Continue with Google
                </button>

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-sm font-medium text-[#6B5A66] hover:text-[#332732] cursor-pointer"
                  >
                    Already have an account? <span className="text-[#D85A82] font-semibold">Sign in</span>
                  </button>
                </div>

                <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#FFF9F6] border border-[#F3E5EC] text-xs text-[#6B5A66]">
                  <ShieldCheck className="w-4 h-4 text-[#4D8B62] shrink-0 mt-0.5" />
                  <span>
                    Secured with Firebase Authentication. Passwords are never stored in readable form or accessible to admins.
                  </span>
                </div>
              </div>
            )}

            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#332732]">Create account</h2>
                  <p className="text-xs text-[#6B5A66] mt-1">
                    Choose a unique username and verify your email to sync across devices.
                  </p>
                </div>

                {errorMsg && (
                  <div className="text-xs text-[#C23F5B] bg-[#FFF0F2] p-3 rounded-xl space-y-1">
                    <p>{errorMsg}</p>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Username</label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={24}
                    value={username}
                    onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                    placeholder="mochi_saver"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-sm focus:outline-none focus:border-[#D85A82]"
                  />
                  {usernameMessage && (
                    <p
                      className={`text-xs mt-1 ${
                        usernameStatus === 'ok' ? 'text-[#3C7A52]' : 'text-[#C23F5B]'
                      }`}
                    >
                      {usernameStatus === 'checking' ? 'Checking availability...' : usernameMessage}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-sm focus:outline-none focus:border-[#D85A82]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full px-4 py-2.5 pr-11 rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-sm focus:outline-none focus:border-[#D85A82]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A6B75] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy || usernameStatus === 'taken'}
                  className="w-full min-h-[46px] rounded-xl bg-[#D85A82] text-white font-semibold text-sm hover:bg-[#C34970] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {busy ? 'Creating Account...' : 'Sign Up & Send Verification'}
                </button>

                {consoleHint && (
                  <button
                    type="button"
                    onClick={handleGoogle}
                    className="w-full min-h-[44px] rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-[#332732] font-semibold text-sm hover:bg-[#FFF5F8] transition-colors cursor-pointer"
                  >
                    Continue with Google Instead
                  </button>
                )}

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-[#D85A82] font-semibold cursor-pointer"
                  >
                    Already have an account?
                  </button>
                  <button
                    type="button"
                    onClick={handleGoogle}
                    className="text-[#6B5A66] hover:text-[#332732] font-medium cursor-pointer"
                  >
                    Use Google
                  </button>
                </div>
              </form>
            )}

            {mode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#332732]">Welcome back</h2>
                  <p className="text-xs text-[#6B5A66] mt-1">
                    Sign in to check on your Figs and savings progress.
                  </p>
                </div>

                {errorMsg && (
                  <p className="text-xs text-[#C23F5B] bg-[#FFF0F2] p-3 rounded-xl">{errorMsg}</p>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-sm focus:outline-none focus:border-[#D85A82]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-[#5E4D59]">Password</label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setErrorMsg('');
                        setInfoMsg('');
                      }}
                      className="text-xs text-[#D85A82] font-medium cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-2.5 pr-11 rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-sm focus:outline-none focus:border-[#D85A82]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A6B75] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[46px] rounded-xl bg-[#D85A82] text-white font-semibold text-sm hover:bg-[#C34970] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {busy ? 'Signing In...' : 'Sign In'}
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGoogle}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-[#332732] font-semibold text-sm hover:bg-[#FFF5F8] transition-colors cursor-pointer"
                >
                  Continue with Google
                </button>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setErrorMsg('');
                    }}
                    className="text-xs text-[#6B5A66] hover:text-[#332732] cursor-pointer"
                  >
                    New here? <span className="text-[#D85A82] font-semibold">Create an account</span>
                  </button>
                </div>
              </form>
            )}

            {mode === 'reset' && (
              <form onSubmit={handleReset} className="space-y-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#332732]">Reset password</h2>
                  <p className="text-xs text-[#6B5A66] mt-1">
                    Enter your registered email and we’ll send a secure password recovery link.
                  </p>
                </div>

                {errorMsg && (
                  <p className="text-xs text-[#C23F5B] bg-[#FFF0F2] p-3 rounded-xl">{errorMsg}</p>
                )}
                {infoMsg && (
                  <p className="text-xs text-[#3C7A52] bg-[#EFF8F1] p-3 rounded-xl">{infoMsg}</p>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E5D4DD] bg-[#FFFDFB] text-sm focus:outline-none focus:border-[#D85A82]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[46px] rounded-xl bg-[#D85A82] text-white font-semibold text-sm hover:bg-[#C34970] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {busy ? 'Sending...' : 'Send Recovery Link'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg('');
                    setInfoMsg('');
                  }}
                  className="w-full text-xs text-[#6B5A66] hover:text-[#332732] cursor-pointer"
                >
                  Back to Sign In
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
