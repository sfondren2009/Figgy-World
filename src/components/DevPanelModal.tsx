import React, { useState } from 'react';
import { KeyRound, PackageOpen, Sparkles, Star, Terminal, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PET_SPECIES, SHOP_ITEMS } from '../data/catalog';

interface DevPanelModalProps {
  onClose: () => void;
}

type DevToolTab = 'unlock_all' | 'grant_points';

export function DevPanelModal({ onClose }: DevPanelModalProps) {
  const { profile, pets, inventory, redeemDevCode, unlockAllItemsWithDevCode } = useApp();
  const [activeTool, setActiveTool] = useState<DevToolTab>('unlock_all');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const ownedFigCount = pets.length;
  const ownedItemCount = inventory.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || busy) return;
    setErrorMsg('');
    setSuccessMsg('');
    setBusy(true);

    if (activeTool === 'unlock_all') {
      const res = await unlockAllItemsWithDevCode(code);
      setBusy(false);
      if (!res.ok) {
        setErrorMsg(res.error || 'Invalid developer code.');
        return;
      }
      setCode('');
      if ((res.figsAdded ?? 0) === 0 && (res.itemsAdded ?? 0) === 0) {
        setSuccessMsg('All figurines and shop items are already unlocked in your account.');
      } else {
        setSuccessMsg(
          `Unlocked all items! Added ${res.figsAdded ?? 0} figurines and ${res.itemsAdded ?? 0} shop items to your account.`
        );
      }
      return;
    }

    const res = await redeemDevCode(code);
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Invalid developer code.');
      return;
    }

    setCode('');
    setSuccessMsg('+1,000,000 Star Points granted to your account.');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#332732]/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-md w-full bg-[#FFFBFD] rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_20px_48px_-16px_rgba(216,90,130,0.3)] space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#332732] text-white flex items-center justify-center shrink-0">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#332732]">Secret Dev Panel</h2>
              <p className="text-xs text-[#6B5A66] tabular-nums">
                {(profile?.coins ?? 0).toLocaleString()} pts · {ownedFigCount}/{PET_SPECIES.length} Figs · {ownedItemCount}/{SHOP_ITEMS.length} items
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dev panel"
            className="p-2 rounded-xl text-[#7A6B75] hover:bg-[#FFF5F8] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tool Mode Selector */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#FFF1F6] border border-[#F4DCE6] rounded-xl">
          <button
            type="button"
            onClick={() => {
              setActiveTool('unlock_all');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTool === 'unlock_all'
                ? 'bg-white text-[#C24570] shadow-xs'
                : 'text-[#6B5A66] hover:text-[#332732]'
            }`}
          >
            <PackageOpen className="w-3.5 h-3.5" />
            Unlock All Items
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTool('grant_points');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTool === 'grant_points'
                ? 'bg-white text-[#C2841D] shadow-xs'
                : 'text-[#6B5A66] hover:text-[#332732]'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            +1M Star Points
          </button>
        </div>

        <p className="text-xs text-[#6B5A66] bg-gradient-to-r from-[#FFF3F8] to-[#F4F0FF] border border-[#F3D9E5] rounded-2xl px-3.5 py-2.5 leading-relaxed">
          {activeTool === 'unlock_all'
            ? 'Enter the developer code to unlock every Fig figurine, background, hat, glasses, snack, accessory, and collectible in your own account without spending points.'
            : 'Enter the developer code to grant +1,000,000 Star Points to your own account.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="dev-access-code" className="block text-xs font-semibold text-[#5E4D59] mb-1.5">
              Developer Access Code
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#8C7A85] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="dev-access-code"
                type="password"
                inputMode="numeric"
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter developer code..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5D4DD] bg-white text-sm font-medium text-[#332732] focus:outline-none focus:border-[#D85A82] tabular-nums"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-[#C23F5B] bg-[#FFF0F2] px-3.5 py-2.5 rounded-xl">
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p className="text-xs font-medium text-[#3C7A52] bg-[#EFF8F1] px-3.5 py-2.5 rounded-xl flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={busy || !code.trim()}
            className={`w-full min-h-[44px] rounded-xl text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
              activeTool === 'unlock_all'
                ? 'bg-[#D85A82] hover:bg-[#C34970]'
                : 'bg-[#332732] hover:bg-[#4A3949]'
            }`}
          >
            {busy
              ? 'Applying...'
              : activeTool === 'unlock_all'
                ? 'Unlock All Items'
                : 'Grant +1,000,000 Star Points'}
          </button>
        </form>
      </div>
    </div>
  );
}
