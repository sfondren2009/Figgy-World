import { useEffect, useState } from 'react';
import {
  Home,
  PiggyBank,
  Heart,
  ShoppingBag,
  Grid,
  Menu,
  X,
  Backpack,
  Receipt,
  Settings,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthOnboarding } from './components/AuthOnboarding';
import { CherryBlossomLayer } from './components/CherryBlossomLayer';
import { TransactionModal } from './components/TransactionModal';
import { DevPanelModal } from './components/DevPanelModal';
import { HomeDashboard } from './sections/HomeDashboard';
import { SavingsGoalsSection } from './sections/SavingsGoalsSection';
import { MyFigurineSection } from './sections/MyFigurineSection';
import { CollectionSection } from './sections/CollectionSection';
import { ShopSection } from './sections/ShopSection';
import { InventorySection } from './sections/InventorySection';
import { SpendingSection } from './sections/SpendingSection';
import { ProfileSection } from './sections/ProfileSection';
import { audioEngine } from './lib/audio';
import { getXpLevelInfo } from './lib/savingsMath';
import type { AppTab, SavingsGoal } from './types/app';

function StudioShell() {
  const {
    authReady,
    firebaseUser,
    profile,
    profileLoading,
    goals,
    toasts,
    dismissToast,
    updatePreferences,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [devPanelOpen, setDevPanelOpen] = useState(false);
  const [logoTapState, setLogoTapState] = useState({ count: 0, lastAt: 0 });
  const [txModalState, setTxModalState] = useState<{
    goal: SavingsGoal;
    type: 'deposit' | 'withdrawal';
  } | null>(null);

  // Unlock BGM cleanly after first user interaction if user enabled it
  useEffect(() => {
    const unlock = () => {
      audioEngine.unlockAndStartBgmIfEnabled();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, [profile?.uid]);

  // Secret keyboard shortcut: Ctrl+Shift+D / Cmd+Shift+D
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setDevPanelOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!authReady || profileLoading) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-6">
        <CherryBlossomLayer />
        <div className="relative z-20 text-center space-y-3 bg-white/85 backdrop-blur-xs px-8 py-6 rounded-3xl border border-[#F2D3DF] shadow-[0_12px_30px_-14px_rgba(216,90,130,0.22)]">
          <div className="w-10 h-10 mx-auto rounded-full border-3 border-[#F5D6E1] border-t-[#D85A82] animate-spin" />
          <p className="font-display text-sm font-semibold text-[#6B5A66]">
            Opening Figgy World...
          </p>
        </div>
      </div>
    );
  }

  if (!firebaseUser || !firebaseUser.emailVerified || !profile || !profile.onboardingCompleted) {
    return <AuthOnboarding />;
  }

  const xpInfo = getXpLevelInfo(profile.xp ?? profile.coins ?? 0);

  const openQuickDeposit = (preferredGoal?: SavingsGoal, type: 'deposit' | 'withdrawal' = 'deposit') => {
    const target = preferredGoal || goals.find((g) => g.status === 'active') || goals[0];
    if (!target) {
      setActiveTab('goals');
      return;
    }
    setTxModalState({ goal: target, type });
  };

  const navigate = (tab: AppTab) => {
    audioEngine.playClick();
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const primaryHeaderLinks: { id: AppTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'goals', label: 'Goals' },
    { id: 'pet', label: 'Fig Hub' },
    { id: 'collection', label: 'Collection' },
    { id: 'shop', label: 'Shop' },
  ];

  const secondaryLinks: { id: AppTab; label: string }[] = [
    { id: 'inventory', label: 'Inventory' },
    { id: 'spending', label: 'Spending' },
    { id: 'profile', label: 'Profile' },
  ];

  return (
    <div className="min-h-screen relative text-[#332732] pb-20 md:pb-12">
      <CherryBlossomLayer />
      <div className="relative z-20">
        {/* Desktop & Mobile Top Header (3-Zone Contract on desktop, compact 54px on mobile) */}
        <header className="sticky top-0 z-30 bg-[#FFF0F6]/85 backdrop-blur-md border-b border-[#F1CAD9] shadow-[0_4px_20px_-12px_rgba(216,90,130,0.22)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 h-[54px] md:h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single-line Wordmark (tap 5x quickly for secret dev panel) */}
            <button
              type="button"
              onClick={() => {
                const now = Date.now();
                const nextCount = now - logoTapState.lastAt < 1800 ? logoTapState.count + 1 : 1;
                if (nextCount >= 5) {
                  setLogoTapState({ count: 0, lastAt: 0 });
                  setDevPanelOpen(true);
                } else {
                  setLogoTapState({ count: nextCount, lastAt: now });
                  navigate('home');
                }
              }}
              className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#332732] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Figgy World
            </button>

            {/* Zone 2: 5 concise single-line text nav links (Desktop) */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6B5A66]">
              {primaryHeaderLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigate(link.id)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    activeTab === link.id
                      ? 'border-[#D85A82] text-[#332732] font-semibold'
                      : 'border-transparent hover:text-[#332732]'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </nav>

            {/* Zone 3: 1 Primary CTA */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => openQuickDeposit()}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D85A82] to-[#E6749B] text-white text-xs sm:text-sm font-semibold hover:from-[#C34970] hover:to-[#D85A82] shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                Quick Save
              </button>
            </div>
          </div>
        </header>

        {/* Workspace Secondary Bar (Desktop/Tablet) */}
        <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-4 pb-2 flex flex-wrap items-center justify-between gap-3">
          <div className="hidden md:flex items-center gap-1 p-1 bg-white/85 backdrop-blur-xs rounded-xl border border-[#F2D3DF] shadow-[0_6px_18px_-12px_rgba(216,90,130,0.2)]">
            {secondaryLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => navigate(link.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === link.id
                    ? 'bg-[#FFEAF2] text-[#C24570]'
                    : 'text-[#6B5A66] hover:text-[#332732]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

        <div className="flex items-center justify-between w-full md:w-auto gap-4 text-xs text-[#6B5A66]">
          <span className="tabular-nums">
            @{profile.username} · Lv. {xpInfo.level} · <strong className="text-[#C2841D]">{profile.coins}</strong> Star Points
          </span>
          <button
            type="button"
            onClick={() =>
              void updatePreferences({ audioBgmEnabled: !profile.audioBgmEnabled })
            }
            aria-label={profile.audioBgmEnabled ? 'Mute background music' : 'Play background music'}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5A66] hover:text-[#332732] cursor-pointer"
          >
            {profile.audioBgmEnabled ? (
              <Volume2 className="w-4 h-4 text-[#D85A82]" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
            <span>{profile.audioBgmEnabled ? 'Music On' : 'Music Off'}</span>
          </button>
        </div>
      </div>

      {/* Main Content Canvas */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-6">
        {activeTab === 'home' && (
          <HomeDashboard
            onNavigate={navigate}
            onOpenQuickDeposit={(g) => openQuickDeposit(g, 'deposit')}
          />
        )}
        {activeTab === 'goals' && (
          <SavingsGoalsSection
            onOpenTransactionModal={(g, type) => openQuickDeposit(g, type)}
          />
        )}
        {activeTab === 'pet' && <MyFigurineSection />}
        {activeTab === 'collection' && <CollectionSection onNavigate={navigate} />}
        {activeTab === 'shop' && <ShopSection />}
        {activeTab === 'inventory' && <InventorySection onNavigate={navigate} />}
        {activeTab === 'spending' && <SpendingSection />}
        {activeTab === 'profile' && <ProfileSection />}
      </main>

      {/* Mobile Fixed Bottom Navigation (60px tall, <= 15% aggregate sticky cap) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-[#FFF4F8]/95 backdrop-blur-md border-t border-[#F1CAD9] grid grid-cols-5 items-center"
      >
        {(
          [
            { id: 'home', label: 'Home', Icon: Home },
            { id: 'goals', label: 'Goals', Icon: PiggyBank },
            { id: 'pet', label: 'Fig', Icon: Heart },
            { id: 'shop', label: 'Shop', Icon: ShoppingBag },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => navigate(id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                active ? 'text-[#D85A82]' : 'text-[#7A6B75]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold">{label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            ['collection', 'inventory', 'spending', 'profile'].includes(activeTab) || mobileMenuOpen
              ? 'text-[#D85A82]'
              : 'text-[#7A6B75]'
          }`}
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] font-semibold">More</span>
        </button>
      </nav>

      {/* Mobile Bottom Sheet Menu for Collection / Inventory / Spending / Profile */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-[#332732]/40 backdrop-blur-xs flex items-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-[#FFF7FA] rounded-t-3xl p-6 space-y-4 border-t border-[#F1CAD9]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-[#332732]">
                <Star className="w-4 h-4 text-[#C2841D] fill-[#F5CE62]" />
                <span className="tabular-nums">Lv. {xpInfo.level} · {profile.coins} Star Points</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-xl text-[#7A6B75]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { id: 'collection', label: 'Collection', Icon: Grid },
                  { id: 'inventory', label: 'Inventory', Icon: Backpack },
                  { id: 'spending', label: 'Spending', Icon: Receipt },
                  { id: 'profile', label: 'Profile', Icon: Settings },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  className={`min-h-[52px] px-4 rounded-2xl border flex items-center gap-3 text-sm font-semibold cursor-pointer ${
                    activeTab === id
                      ? 'border-[#D85A82] bg-[#FFEAF2] text-[#C24570]'
                      : 'border-[#F2D3DF] bg-white text-[#332732]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Transaction Modal */}
      {txModalState && (
        <TransactionModal
          initialGoal={txModalState.goal}
          initialType={txModalState.type}
          onClose={() => setTxModalState(null)}
        />
      )}

      {/* Secret Developer Panel */}
      {devPanelOpen && <DevPanelModal onClose={() => setDevPanelOpen(false)} />}

      {/* Toast Notifications */}
      <div className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            onClick={() => dismissToast(t.id)}
            className={`pointer-events-auto px-4 py-3 rounded-2xl shadow-md border text-xs font-semibold cursor-pointer ${
              t.tone === 'error'
                ? 'bg-[#FFF0F2] border-[#F2C9D2] text-[#A32B45]'
                : t.tone === 'success'
                  ? 'bg-white/95 border-[#D85A82] text-[#332732]'
                  : 'bg-white/95 border-[#F2D3DF] text-[#332732]'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <StudioShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
