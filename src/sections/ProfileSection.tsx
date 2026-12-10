import React, { useState } from 'react';
import { Volume2, VolumeX, Shield, LogOut, Trash2, KeyRound, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DevPanelModal } from '../components/DevPanelModal';

export function ProfileSection() {
  const {
    firebaseUser,
    profile,
    updatePreferences,
    changeUsername,
    changeEmail,
    sendResetEmail,
    logout,
    deleteAccount,
  } = useApp();

  const [newUsername, setNewUsername] = useState(profile?.username || '');
  const [newEmail, setNewEmail] = useState(profile?.email || '');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [devOpen, setDevOpen] = useState(false);
  const [versionTap, setVersionTap] = useState({ count: 0, lastAt: 0 });

  if (!profile) return null;

  const hasPasswordProvider = Boolean(
    firebaseUser?.providerData.some((p) => p.providerId === 'password')
  );

  const handleUsernameSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    setBusy(true);
    const res = await changeUsername(newUsername);
    setBusy(false);
    if (!res.ok) setErrorMsg(res.error || 'Could not update username.');
    else setStatusMsg('Username updated across your account.');
  };

  const handleEmailSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    setBusy(true);
    const res = await changeEmail(newEmail);
    setBusy(false);
    if (!res.ok) setErrorMsg(res.error || 'Could not update email.');
    else setStatusMsg('Verification link sent to your new email address.');
  };

  const handlePasswordReset = async () => {
    setErrorMsg('');
    setStatusMsg('');
    const res = await sendResetEmail(firebaseUser?.email || profile.email);
    if (res.ok) setStatusMsg('Password reset link sent to your email.');
    else setErrorMsg(res.error || 'Could not send reset email.');
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    const res = await deleteAccount(hasPasswordProvider ? deletePassword : undefined);
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Account deletion failed.');
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#332732]">
          Profile &amp; Settings
        </h1>
        <p className="text-sm text-[#6B5A66]">
          Manage your account security, audio preferences, privacy, and cloud synchronization.
        </p>
      </div>

      {statusMsg && (
        <p className="text-xs font-medium text-[#3C7A52] bg-[#EFF8F1] px-4 py-3 rounded-2xl">
          {statusMsg}
        </p>
      )}
      {errorMsg && (
        <p className="text-xs font-medium text-[#C23F5B] bg-[#FFF0F2] px-4 py-3 rounded-2xl">
          {errorMsg}
        </p>
      )}

      {/* Account Details */}
      <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] space-y-6">
        <h2 className="font-display text-lg font-bold text-[#332732]">Account Information</h2>

        <form onSubmit={handleUsernameSave} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-8">
            <label className="block text-xs font-semibold text-[#5E4D59] mb-1">Username</label>
            <input
              type="text"
              minLength={3}
              maxLength={24}
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E5D4DD] text-sm focus:outline-none focus:border-[#D85A82]"
            />
          </div>
          <div className="sm:col-span-4">
            <button
              type="submit"
              disabled={busy || newUsername === profile.username}
              className="w-full min-h-[42px] rounded-xl bg-[#332732] text-white text-xs font-semibold hover:bg-[#4A3949] cursor-pointer disabled:opacity-50"
            >
              Update Username
            </button>
          </div>
        </form>

        <form onSubmit={handleEmailSave} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-8">
            <label className="block text-xs font-semibold text-[#5E4D59] mb-1">
              Email Address · {firebaseUser?.emailVerified ? 'Verified' : 'Pending Verification'}
            </label>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E5D4DD] text-sm focus:outline-none focus:border-[#D85A82]"
            />
          </div>
          <div className="sm:col-span-4">
            <button
              type="submit"
              disabled={busy || newEmail === (firebaseUser?.email || profile.email)}
              className="w-full min-h-[42px] rounded-xl border border-[#E5D4DD] text-[#332732] text-xs font-semibold hover:bg-[#FFF5F8] cursor-pointer disabled:opacity-50"
            >
              Change Email
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#F4E9EE]">
          <div className="flex items-start gap-2.5 text-xs text-[#6B5A66]">
            <Shield className="w-4 h-4 text-[#4D8B62] shrink-0 mt-0.5" />
            <span>
              Your savings data, Figs, XP, and Star Points are privately scoped to your verified account and synced across devices.
            </span>
          </div>
          {hasPasswordProvider && (
            <button
              type="button"
              onClick={handlePasswordReset}
              className="px-4 py-2 rounded-xl bg-[#FFF5F8] text-[#C24570] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" /> Send Password Reset Email
            </button>
          )}
        </div>
      </div>

      {/* Audio & Cozy Music Preferences */}
      <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] space-y-5">
        <div>
          <h2 className="font-display text-lg font-bold text-[#332732]">Sound &amp; Cozy Music</h2>
          <p className="text-xs text-[#7A6B75]">
            Gentle music-box melody and soft toy interactions. Saved to your account.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FFF2F7] to-[#F7F1FF] border border-[#F3D9E5] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#332732]">Background Music</span>
              <button
                type="button"
                onClick={() => void updatePreferences({ audioBgmEnabled: !profile.audioBgmEnabled })}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  profile.audioBgmEnabled
                    ? 'bg-[#D85A82] text-white'
                    : 'bg-white border border-[#E5D4DD] text-[#5E4D59]'
                }`}
              >
                {profile.audioBgmEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                {profile.audioBgmEnabled ? 'On' : 'Off'}
              </button>
            </div>
            <label className="block text-xs text-[#6B5A66]">
              Music Volume · {Math.round(profile.audioBgmVolume * 100)}%
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={profile.audioBgmVolume}
                onChange={(e) =>
                  void updatePreferences({ audioBgmVolume: Number(e.target.value) })
                }
                className="w-full accent-[#D85A82] mt-1.5"
              />
            </label>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FFF2F7] to-[#EEF6FF] border border-[#F3D9E5] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#332732]">Sound Effects</span>
              <button
                type="button"
                onClick={() => void updatePreferences({ audioSfxEnabled: !profile.audioSfxEnabled })}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  profile.audioSfxEnabled
                    ? 'bg-[#D85A82] text-white'
                    : 'bg-white border border-[#E5D4DD] text-[#5E4D59]'
                }`}
              >
                {profile.audioSfxEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                {profile.audioSfxEnabled ? 'On' : 'Off'}
              </button>
            </div>
            <label className="block text-xs text-[#6B5A66]">
              Effects Volume · {Math.round(profile.audioSfxVolume * 100)}%
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={profile.audioSfxVolume}
                onChange={(e) =>
                  void updatePreferences({ audioSfxVolume: Number(e.target.value) })
                }
                className="w-full accent-[#D85A82] mt-1.5"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Privacy & Session Actions */}
      <div className="bg-white/90 backdrop-blur-xs rounded-3xl p-6 border border-[#F2D3DF] shadow-[0_10px_28px_-14px_rgba(216,90,130,0.18)] space-y-5">
        <h2 className="font-display text-lg font-bold text-[#332732]">Privacy &amp; Session</h2>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <EyeOff className="w-4 h-4 text-[#7A6B75]" />
            <div>
              <p className="text-sm font-semibold text-[#332732]">Hide Dollar Amounts</p>
              <p className="text-xs text-[#7A6B75]">
                Mask savings and spending totals with dots when browsing in public.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              void updatePreferences({ privacyHideBalances: !profile.privacyHideBalances })
            }
            className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              profile.privacyHideBalances
                ? 'bg-[#332732] text-white'
                : 'bg-[#FFF9F6] border border-[#E5D4DD] text-[#5E4D59]'
            }`}
          >
            {profile.privacyHideBalances ? 'Hidden' : 'Visible'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#F4E9EE]">
          <button
            type="button"
            onClick={() => void logout()}
            className="px-5 py-2.5 rounded-xl border border-[#E5D4DD] text-xs font-semibold text-[#332732] hover:bg-[#FFF5F8] inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Log Out
          </button>

          <button
            type="button"
            onClick={() => setShowDeleteConfirm((v) => !v)}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#C23F5B] hover:bg-[#FFF0F2] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" /> Delete Account
          </button>
        </div>

        {showDeleteConfirm && (
          <form
            onSubmit={handleDeleteAccount}
            className="p-4 rounded-2xl bg-[#FFF4F6] border border-[#F2C9D2] space-y-3"
          >
            <p className="text-xs font-semibold text-[#9C2B44]">
              This permanently removes your account, savings goals, Figs, and shop inventory.
            </p>
            {hasPasswordProvider && (
              <input
                type="password"
                required
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Confirm your current password"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8B8C3] bg-white text-sm"
              />
            )}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-xl bg-white border border-[#E5D4DD] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-[#C23F5B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Deleting...' : 'Permanently Delete Account'}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="text-center pt-2">
        <button
          type="button"
          onClick={() => {
            const now = Date.now();
            const nextCount = now - versionTap.lastAt < 1800 ? versionTap.count + 1 : 1;
            if (nextCount >= 5) {
              setVersionTap({ count: 0, lastAt: 0 });
              setDevOpen(true);
            } else {
              setVersionTap({ count: nextCount, lastAt: now });
            }
          }}
          className="text-[11px] text-[#9E8D97] hover:text-[#6B5A66] select-none cursor-default"
        >
          Figgy World v1.0
        </button>
      </div>

      {devOpen && <DevPanelModal onClose={() => setDevOpen(false)} />}
    </div>
  );
}
