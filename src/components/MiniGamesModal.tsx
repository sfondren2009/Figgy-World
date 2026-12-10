import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, RotateCcw, Sparkles, Trophy, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSpeciesById } from '../data/catalog';
import { MINIGAME_DAILY_CAP, getTodayIso } from '../lib/savingsMath';
import { audioEngine } from '../lib/audio';
import { VinylFigurine } from './VinylFigurine';
import type { OwnedPet } from '../types/app';

export type MiniGameType = 'tennis' | 'bath' | 'cup_pong';
export type MiniGamesView = 'menu' | MiniGameType;

interface MiniGamesModalProps {
  pet: OwnedPet;
  initialView?: MiniGamesView;
  onClose: () => void;
}

export function MiniGamesModal({ pet, initialView = 'menu', onClose }: MiniGamesModalProps) {
  const { profile, rewardMiniGameWin } = useApp();
  const [view, setView] = useState<MiniGamesView>(initialView);
  const [statusBanner, setStatusBanner] = useState<string>('');

  const todayIso = getTodayIso();
  const usedToday = profile?.lastMiniGameDate === todayIso ? profile?.dailyMiniGameCoins ?? 0 : 0;
  const remainingToday = Math.max(0, MINIGAME_DAILY_CAP - usedToday);

  const handleWin = async (wonGame: MiniGameType) => {
    const res = await rewardMiniGameWin(pet, wonGame);
    if (res.pointsAwarded > 0) {
      setStatusBanner(`You won! +${res.pointsAwarded} Star Points & XP added.`);
    } else {
      setStatusBanner('Nice win! Daily mini-game bonus cap reached — save money for +50 XP!');
    }
  };

  const selectGame = (next: MiniGameType) => {
    setView(next);
    setStatusBanner('');
    audioEngine.playClick();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#332732]/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="max-w-lg w-full bg-[#FFFBFD] rounded-3xl p-5 sm:p-6 border border-[#F2D3DF] shadow-[0_20px_48px_-16px_rgba(216,90,130,0.3)] space-y-4 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            {view !== 'menu' && (
              <button
                type="button"
                onClick={() => {
                  setView('menu');
                  setStatusBanner('');
                  audioEngine.playClick();
                }}
                aria-label="Back to mini-games list"
                className="mt-0.5 p-2 rounded-xl bg-[#F9F2F5] text-[#5E4D59] hover:text-[#332732] hover:bg-[#F3E5EC] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <h2 className="font-display text-xl font-bold text-[#332732]">
                {view === 'menu'
                  ? `Play with ${pet.nickname}`
                  : view === 'tennis'
                    ? 'Ping Pong vs AI'
                    : view === 'bath'
                      ? 'Bubble Bath Scrub'
                      : 'Swipe Cup Pong'}
              </h2>
              <p className="text-xs text-[#6B5A66] tabular-nums">
                Mini-game bonus today: {usedToday} / {MINIGAME_DAILY_CAP} pts · {remainingToday} pts left
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mini-games"
            className="p-2 rounded-xl text-[#7A6B75] hover:bg-[#FFF5F8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mini-Games Menu View */}
        {view === 'menu' ? (
          <div className="space-y-3">
            <div className="space-y-2.5">
              {(
                [
                  {
                    id: 'tennis' as const,
                    title: 'Ping Pong vs AI',
                    subtitle: 'First to 5 points against an autonomous AI Fig paddle',
                    reward: '+4 pts',
                    accent: 'bg-[#E8F6F2] text-[#2F6F64]',
                  },
                  {
                    id: 'cup_pong' as const,
                    title: 'Swipe Cup Pong',
                    subtitle: 'Swipe & flick the ball upward into all 3 pastel cups',
                    reward: '+5 pts',
                    accent: 'bg-[#FFF0F5] text-[#C24570]',
                  },
                  {
                    id: 'bath' as const,
                    title: 'Bubble Bath Scrub',
                    subtitle: `Pop 12 soap bubbles in 20s to rinse ${pet.nickname} squeaky clean`,
                    reward: '+3 pts',
                    accent: 'bg-[#EBF4FF] text-[#3B6CA8]',
                  },
                ]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectGame(item.id)}
                  className="w-full p-4 rounded-2xl border border-[#EFE2E8] hover:border-[#D85A82] hover:bg-[#FFF9FB] text-left flex items-center justify-between gap-3 transition-all cursor-pointer group"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-base font-bold text-[#332732]">
                        {item.title}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${item.accent}`}>
                        {item.reward}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B5A66]">{item.subtitle}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#9C8B96] group-hover:text-[#D85A82] shrink-0" />
                </button>
              ))}
            </div>

            <div className="px-4 py-3 rounded-2xl bg-[#FFF6EB] border border-[#F3DFC0] text-xs text-[#8C5B14] flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0 text-[#C2841D]" />
              <span>
                <strong>Big Game Coming Soon:</strong> A brand-new Figgy World adventure game is on the way!
              </span>
            </div>
          </div>
        ) : (
          <>
            {/* Quick Switcher Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F9F2F5] rounded-xl">
              {(
                [
                  ['tennis', 'Ping Pong · +4'],
                  ['bath', 'Bath · +3'],
                  ['cup_pong', 'Cup Pong · +5'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectGame(id)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    view === id
                      ? 'bg-white text-[#332732] shadow-xs'
                      : 'text-[#6B5A66] hover:text-[#332732]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {statusBanner && (
              <div className="px-4 py-2.5 rounded-2xl bg-[#FFF6EB] border border-[#F3DFC0] text-xs font-semibold text-[#9C6516] flex items-center gap-2">
                <Trophy className="w-4 h-4 shrink-0 text-[#C2841D]" />
                <span>{statusBanner}</span>
              </div>
            )}

            {view === 'tennis' && (
              <PingPongVsAiGame
                pet={pet}
                onWin={() => handleWin('tennis')}
                onReset={() => setStatusBanner('')}
              />
            )}
            {view === 'bath' && (
              <BathMiniGame
                pet={pet}
                onWin={() => handleWin('bath')}
                onReset={() => setStatusBanner('')}
              />
            )}
            {view === 'cup_pong' && (
              <SwipeCupPongMiniGame
                pet={pet}
                onWin={() => handleWin('cup_pong')}
                onReset={() => setStatusBanner('')}
              />
            )}
          </>
        )}

        <p className="text-[11px] text-center text-[#8C7A85]">
          Mini-games give small cozy bonuses (up to {MINIGAME_DAILY_CAP} pts/day). Saving money gives +50 XP per deposit!
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. PING PONG VS AI (First to 5 points wins +4 pts)                         */
/* -------------------------------------------------------------------------- */
function PingPongVsAiGame({
  pet,
  onWin,
  onReset,
}: {
  pet: OwnedPet;
  onWin: () => Promise<void>;
  onReset: () => void;
}) {
  const aiSpeciesId = pet.speciesId === 'mochi_cat' ? 'yuzu_duck' : 'mochi_cat';
  const [phase, setPhase] = useState<'ready' | 'playing' | 'won' | 'lost'>('ready');
  const [youScore, setYouScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [pointNotice, setPointNotice] = useState('Slide to move your paddle · First to 5 wins!');
  const [playerX, setPlayerX] = useState(50);
  const [aiX, setAiX] = useState(50);
  const [ball, setBall] = useState({ x: 50, y: 50 });

  const tableRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    playerX: 50,
    aiX: 50,
    bx: 50,
    by: 50,
    vx: 0.55,
    vy: 0.72,
    youScore: 0,
    aiScore: 0,
    servePauseFrames: 0,
    active: false,
  });

  const resetServe = (towardPlayer: boolean) => {
    const s = stateRef.current;
    s.bx = 50;
    s.by = 50;
    const angleDir = Math.random() > 0.5 ? 1 : -1;
    s.vx = angleDir * (0.38 + Math.random() * 0.25);
    s.vy = towardPlayer ? 0.68 : -0.68;
    s.servePauseFrames = 26;
    setBall({ x: 50, y: 50 });
  };

  const startMatch = () => {
    onReset();
    stateRef.current = {
      playerX: 50,
      aiX: 50,
      bx: 50,
      by: 50,
      vx: (Math.random() > 0.5 ? 1 : -1) * 0.48,
      vy: 0.7,
      youScore: 0,
      aiScore: 0,
      servePauseFrames: 18,
      active: true,
    };
    setYouScore(0);
    setAiScore(0);
    setPlayerX(50);
    setAiX(50);
    setBall({ x: 50, y: 50 });
    setPointNotice('Match started! First to 5 points wins.');
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    let rafId = 0;

    const tick = () => {
      const s = stateRef.current;
      if (!s.active) return;

      // Autonomous AI paddle tracks incoming ball smoothly with realistic max speed
      const aiTargetX = s.vy < 0 ? s.bx : 50 + (s.bx - 50) * 0.45;
      const aiDiff = aiTargetX - s.aiX;
      const aiMaxStep = 0.78;
      if (Math.abs(aiDiff) <= aiMaxStep) {
        s.aiX = aiTargetX;
      } else {
        s.aiX += Math.sign(aiDiff) * aiMaxStep;
      }
      s.aiX = Math.max(14, Math.min(86, s.aiX));

      if (s.servePauseFrames > 0) {
        s.servePauseFrames -= 1;
        setAiX(s.aiX);
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      s.bx += s.vx;
      s.by += s.vy;

      // Table side walls
      if (s.bx <= 6) {
        s.bx = 6;
        s.vx = Math.abs(s.vx);
      } else if (s.bx >= 94) {
        s.bx = 94;
        s.vx = -Math.abs(s.vx);
      }

      // Top AI paddle collision
      if (s.by <= 15 && s.by >= 9 && s.vy < 0) {
        if (Math.abs(s.bx - s.aiX) <= 15.5) {
          s.by = 15;
          const offset = (s.bx - s.aiX) / 15.5;
          const nextSpeed = Math.min(1.06, Math.abs(s.vy) + 0.025);
          s.vx = Math.max(-1.05, Math.min(1.05, offset * 0.92 + (Math.random() - 0.5) * 0.14));
          s.vy = nextSpeed;
          audioEngine.playClick();
        }
      }

      // Bottom Player paddle collision
      if (s.by >= 83 && s.by <= 90 && s.vy > 0) {
        if (Math.abs(s.bx - s.playerX) <= 17) {
          s.by = 83;
          const offset = (s.bx - s.playerX) / 17;
          const nextSpeed = Math.min(1.08, Math.abs(s.vy) + 0.03);
          s.vx = Math.max(-1.12, Math.min(1.12, offset * 1.04));
          s.vy = -nextSpeed;
          audioEngine.playPlay();
        }
      }

      // Ball passed top edge -> Player scores
      if (s.by < 3) {
        s.youScore += 1;
        setYouScore(s.youScore);
        audioEngine.playCoin();

        if (s.youScore >= 5) {
          s.active = false;
          setPointNotice('You beat the AI 5 points!');
          setPhase('won');
          void onWin();
          return;
        }
        setPointNotice('Point for you! Keep rallying.');
        resetServe(true);
      } else if (s.by > 97) {
        // Ball passed bottom edge -> AI scores
        s.aiScore += 1;
        setAiScore(s.aiScore);
        audioEngine.playClick();

        if (s.aiScore >= 5) {
          s.active = false;
          setPointNotice('AI took the match — try angling your returns!');
          setPhase('lost');
          return;
        }
        setPointNotice('Point for AI! Next serve coming.');
        resetServe(false);
      }

      setAiX(s.aiX);
      setBall({ x: s.bx, y: s.by });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, onWin]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a') {
        stateRef.current.playerX = Math.max(13, stateRef.current.playerX - 7);
        setPlayerX(stateRef.current.playerX);
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        stateRef.current.playerX = Math.min(87, stateRef.current.playerX + 7);
        setPlayerX(stateRef.current.playerX);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  const handlePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!tableRef.current) return;
    const rect = tableRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(13, Math.min(87, pct));
    stateRef.current.playerX = clamped;
    setPlayerX(clamped);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs gap-2">
        <span className="text-[#6B5A66] truncate">{pointNotice}</span>
        <span className="font-bold text-[#2F6F64] tabular-nums shrink-0">
          You {youScore} — {aiScore} AI
        </span>
      </div>

      {/* Ping Pong Table */}
      <div
        ref={tableRef}
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
        className="relative w-full h-[300px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#3A7D76] via-[#458C84] to-[#34726B] border-4 border-white shadow-inner select-none touch-none cursor-ew-resize"
      >
        {/* Table Markings + Center Line + Net */}
        <div className="absolute inset-3 border-2 border-white/80 rounded-lg pointer-events-none" />
        <div className="absolute top-3 bottom-3 left-1/2 -translate-x-1/2 w-0.5 bg-white/45 pointer-events-none" />
        <div
          className="absolute left-2 right-2 top-1/2 -translate-y-1/2 h-2 rounded-full border-y border-white/90 pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.55) 0 4px, rgba(51,39,50,0.22) 4px 8px)',
          }}
        />

        {/* AI Opponent Fig + Paddle */}
        <div
          className="absolute top-2 -translate-x-1/2 flex flex-col items-center pointer-events-none"
          style={{ left: `${aiX}%` }}
        >
          <div className="scale-[0.38] origin-top -mb-10 opacity-95">
            <VinylFigurine speciesId={aiSpeciesId} size="sm" reaction="play" />
          </div>
          <div className="w-16 h-3 rounded-full bg-[#F5A3BE] border-2 border-white shadow-xs" />
        </div>

        {/* Ping Pong Ball */}
        {phase === 'playing' && (
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#FFFDF7] border-2 border-[#F5CE62] shadow-sm"
            style={{ left: `${ball.x}%`, top: `${ball.y}%` }}
          />
        )}

        {/* Player Fig + Paddle */}
        <div
          className="absolute bottom-2 -translate-x-1/2 flex flex-col items-center pointer-events-none"
          style={{ left: `${playerX}%` }}
        >
          <div className="w-16 h-3 rounded-full bg-[#D85A82] border-2 border-white mb-0.5 shadow-xs" />
          <div className="scale-[0.44] origin-bottom -mt-8">
            <VinylFigurine
              speciesId={pet.speciesId}
              size="sm"
              reaction={phase === 'won' ? 'celebrate' : 'play'}
              equippedOutfitId={pet.equippedOutfitId}
              equippedHatId={pet.equippedHatId}
              equippedAccessoryId={pet.equippedAccessoryId}
            />
          </div>
        </div>

        {phase !== 'playing' && (
          <div className="absolute inset-0 bg-[#332732]/35 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center gap-3">
            <p className="font-display text-lg font-bold text-white drop-shadow">
              {phase === 'won'
                ? `You Won ${youScore}–${aiScore}!`
                : phase === 'lost'
                  ? `AI Won ${aiScore}–${youScore}`
                  : 'Ping Pong vs AI'}
            </p>
            <button
              type="button"
              onClick={startMatch}
              className="px-5 py-2.5 rounded-xl bg-[#D85A82] text-white text-xs font-semibold hover:bg-[#C34970] shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {phase === 'ready' ? 'Start Match' : 'Play Again'}
            </button>
          </div>
        )}
      </div>

      {/* Tap step buttons for mobile thumbs */}
      <div className="grid grid-cols-2 gap-2 sm:hidden">
        <button
          type="button"
          onClick={() => {
            const next = Math.max(13, stateRef.current.playerX - 12);
            stateRef.current.playerX = next;
            setPlayerX(next);
          }}
          className="py-2.5 rounded-xl bg-[#F6EDF0] text-xs font-semibold text-[#332732] cursor-pointer"
        >
          Move Left
        </button>
        <button
          type="button"
          onClick={() => {
            const next = Math.min(87, stateRef.current.playerX + 12);
            stateRef.current.playerX = next;
            setPlayerX(next);
          }}
          className="py-2.5 rounded-xl bg-[#F6EDF0] text-xs font-semibold text-[#332732] cursor-pointer"
        >
          Move Right
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. BUBBLE BATH SCRUB (Pop 12 soap bubbles in 20s to win +3 pts)            */
/* -------------------------------------------------------------------------- */
interface SoapBubble {
  id: number;
  x: number;
  y: number;
  size: number;
}

function makeBubbles(): SoapBubble[] {
  return Array.from({ length: 12 }, (_, idx) => ({
    id: idx,
    x: 12 + ((idx * 23) % 76) + Math.random() * 6,
    y: 16 + ((idx * 19) % 56) + Math.random() * 8,
    size: 36 + (idx % 3) * 8,
  }));
}

function BathMiniGame({
  pet,
  onWin,
  onReset,
}: {
  pet: OwnedPet;
  onWin: () => Promise<void>;
  onReset: () => void;
}) {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'won' | 'lost'>('ready');
  const [bubbles, setBubbles] = useState<SoapBubble[]>(() => makeBubbles());
  const [timeLeft, setTimeLeft] = useState(20);
  const [scrubbing, setScrubbing] = useState(false);

  const popped = 12 - bubbles.length;

  const startBath = () => {
    onReset();
    setBubbles(makeBubbles());
    setTimeLeft(20);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPhase('lost');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const popBubble = (id: number) => {
    if (phase !== 'playing') return;
    audioEngine.playClick();
    setScrubbing(true);
    window.setTimeout(() => setScrubbing(false), 300);

    setBubbles((prev) => {
      const next = prev.filter((b) => b.id !== id);
      if (next.length === 0) {
        setPhase('won');
        void onWin();
      }
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#6B5A66]">Tap every soap bubble to rinse {pet.nickname} clean!</span>
        <span className="font-bold text-[#4677B5] tabular-nums">
          {popped}/12 · {timeLeft}s
        </span>
      </div>

      <div className="relative w-full h-[290px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#EBF7FF] via-[#F5FBFF] to-[#E1F1FC] border border-[#CFE4F5] select-none">
        {/* Pastel wall tiles */}
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #C3DDF2 1px, transparent 1px), linear-gradient(to bottom, #C3DDF2 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />

        {/* Fig in ceramic tub */}
        <div className="absolute inset-x-0 bottom-3 flex flex-col items-center pointer-events-none">
          <div className="-mb-8 z-0">
            <VinylFigurine
              speciesId={pet.speciesId}
              size="md"
              reaction={phase === 'won' ? 'celebrate' : scrubbing ? 'pet' : 'idle'}
              equippedHatId={pet.equippedHatId}
            />
          </div>
          <div className="relative z-10 w-56 h-20 rounded-b-[48px] rounded-t-2xl bg-white border-2 border-[#D4E3EE] shadow-sm flex items-center justify-center">
            <div className="w-44 h-4 rounded-full bg-[#D9F0FF] opacity-80" />
          </div>
        </div>

        {/* Interactive Soap Bubbles */}
        {phase === 'playing' &&
          bubbles.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => popBubble(b.id)}
              aria-label="Pop soap bubble"
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                width: `${b.size}px`,
                height: `${b.size}px`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/75 border-2 border-[#A7D8F5] shadow-sm hover:scale-110 active:scale-90 transition-transform flex items-start justify-start p-1.5 cursor-pointer z-20"
            >
              <span className="w-2 h-2 rounded-full bg-white" />
            </button>
          ))}

        {phase !== 'playing' && (
          <div className="absolute inset-0 z-30 bg-[#332732]/25 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center gap-3">
            <p className="font-display text-lg font-bold text-white drop-shadow">
              {phase === 'won'
                ? 'Squeaky Clean!'
                : phase === 'lost'
                  ? 'Bath Time Ended!'
                  : 'Cozy Bubble Bath'}
            </p>
            <button
              type="button"
              onClick={startBath}
              className="px-5 py-2.5 rounded-xl bg-[#4677B5] text-white text-xs font-semibold hover:bg-[#3A649B] shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {phase === 'ready' ? 'Start Bath' : 'Wash Again'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. SWIPE CUP PONG (Swipe the ball upward into 3 cups within 8 tosses)      */
/* -------------------------------------------------------------------------- */
const CUP_TARGETS = [
  { id: 0, x: 25, y: 24, label: 'Left' },
  { id: 1, x: 50, y: 15, label: 'Center' },
  { id: 2, x: 75, y: 24, label: 'Right' },
] as const;

const BALL_START = { x: 50, y: 81 };

function computeLandingFromSwipe(dx: number, dy: number) {
  // dy is negative when swiping upward; map swipe length & angle cleanly onto cup zone
  const upDistance = Math.max(0, -dy);
  const travelY = upDistance * 1.48;
  const ratio = upDistance > 1 ? travelY / upDistance : 1.48;
  const landX = Math.max(8, Math.min(92, BALL_START.x + dx * ratio));
  const landY = Math.max(4, Math.min(80, BALL_START.y - travelY));
  return { landX, landY };
}

function SwipeCupPongMiniGame({
  pet,
  onWin,
  onReset,
}: {
  pet: OwnedPet;
  onWin: () => Promise<void>;
  onReset: () => void;
}) {
  const species = getSpeciesById(pet.speciesId);
  const [phase, setPhase] = useState<'ready' | 'won' | 'lost'>('ready');
  const [cupsHit, setCupsHit] = useState<boolean[]>([false, false, false]);
  const [ballsLeft, setBallsLeft] = useState(8);
  const [tossing, setTossing] = useState(false);
  const [ballPos, setBallPos] = useState({ x: BALL_START.x, y: BALL_START.y, scale: 1 });
  const [dragState, setDragState] = useState<{
    active: boolean;
    startX: number;
    startY: number;
    currX: number;
    currY: number;
  } | null>(null);
  const [lastOutcome, setLastOutcome] = useState('Swipe upward from the ball to flick it into a cup!');

  const tableRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);

  const hitsCount = cupsHit.filter(Boolean).length;

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const resetGame = () => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    onReset();
    setCupsHit([false, false, false]);
    setBallsLeft(8);
    setTossing(false);
    setBallPos({ x: BALL_START.x, y: BALL_START.y, scale: 1 });
    setDragState(null);
    setPhase('ready');
    setLastOutcome('Swipe upward from the ball to flick it into a cup!');
  };

  const getTableCoords = (clientX: number, clientY: number) => {
    if (!tableRef.current) return { x: 50, y: 80 };
    const rect = tableRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'ready' || tossing || ballsLeft <= 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getTableCoords(e.clientX, e.clientY);
    setDragState({
      active: true,
      startX: pt.x,
      startY: pt.y,
      currX: pt.x,
      currY: pt.y,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState?.active) return;
    const pt = getTableCoords(e.clientX, e.clientY);
    setDragState((prev) => (prev ? { ...prev, currX: pt.x, currY: pt.y } : null));
  };

  const launchSwipeToss = (dx: number, dy: number) => {
    const { landX, landY } = computeLandingFromSwipe(dx, dy);
    setTossing(true);
    audioEngine.playPlay();

    const startTime = performance.now();
    const duration = 500;

    const animate = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Smooth ease-out flight
      const ease = 1 - Math.pow(1 - t, 2);
      const x = BALL_START.x + (landX - BALL_START.x) * ease;
      const baseY = BALL_START.y + (landY - BALL_START.y) * ease;
      const arcLift = Math.sin(t * Math.PI) * 14;
      const scale = 1 + Math.sin(t * Math.PI) * 0.52 - t * 0.22;

      setBallPos({ x, y: baseY - arcLift, scale });

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(animate);
        return;
      }

      // Check cup hit at landing point
      const nextBalls = ballsLeft - 1;
      setBallsLeft(nextBalls);

      const hitCupIndex = CUP_TARGETS.findIndex((cup, idx) => {
        if (cupsHit[idx]) return false;
        const dist = Math.hypot(landX - cup.x, landY - cup.y);
        return dist <= 11.5;
      });

      if (hitCupIndex !== -1) {
        const nextCups = [...cupsHit];
        nextCups[hitCupIndex] = true;
        setCupsHit(nextCups);
        audioEngine.playCoin();

        const nextHits = nextCups.filter(Boolean).length;
        if (nextHits >= 3) {
          setLastOutcome('Triple splash! You sank all 3 cups!');
          setTossing(false);
          setPhase('won');
          void onWin();
          return;
        }
        setLastOutcome(`Splash in ${CUP_TARGETS[hitCupIndex].label} cup! Keep swiping!`);
      } else {
        audioEngine.playClick();
        if (landY > 36) {
          setLastOutcome('Too short! Swipe a little further upward.');
        } else if (landY < 9) {
          setLastOutcome('Overshot! Use a gentler upward swipe.');
        } else {
          setLastOutcome('So close! Swipe straight toward an open cup.');
        }
      }

      if (nextBalls <= 0) {
        setTossing(false);
        setPhase('lost');
        return;
      }

      window.setTimeout(() => {
        setBallPos({ x: BALL_START.x, y: BALL_START.y, scale: 1 });
        setTossing(false);
      }, 240);
    };

    rafRef.current = window.requestAnimationFrame(animate);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState?.active) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const pt = getTableCoords(e.clientX, e.clientY);
    const dx = pt.x - dragState.startX;
    const dy = pt.y - dragState.startY;
    setDragState(null);

    if (dy > -7) {
      setLastOutcome('Swipe upward across the table toward the cups!');
      return;
    }

    launchSwipeToss(dx, dy);
  };

  const previewTarget =
    dragState && dragState.currY - dragState.startY < -6
      ? computeLandingFromSwipe(dragState.currX - dragState.startX, dragState.currY - dragState.startY)
      : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs gap-2">
        <span className="text-[#6B5A66]">{lastOutcome}</span>
        <span className="font-bold text-[#C24570] tabular-nums shrink-0">
          Cups {hitsCount}/3 · {ballsLeft} left
        </span>
      </div>

      {/* Swipe Cup Pong Table */}
      <div
        ref={tableRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => setDragState(null)}
        className="relative w-full h-[320px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#FFF3F7] via-[#FDEBF2] to-[#FAD8E6] border border-[#F2D3DF] select-none touch-none cursor-grab active:cursor-grabbing"
      >
        {/* Subtle table wood-pastel trim & center circle */}
        <div className="absolute inset-3 rounded-xl border-2 border-white/75 pointer-events-none" />
        <div className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-24 h-14 rounded-full border-2 border-white/55 pointer-events-none" />

        {/* 3 Target Cups */}
        {CUP_TARGETS.map((cup, idx) => {
          const hit = cupsHit[idx];
          return (
            <div
              key={cup.id}
              style={{ left: `${cup.x}%`, top: `${cup.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
            >
              <div
                className={`w-14 h-16 rounded-b-2xl rounded-t-md border-2 flex flex-col items-center justify-start pt-1 transition-all ${
                  hit
                    ? 'bg-[#FFF5D6] border-[#E8B84B] opacity-50 scale-90'
                    : 'bg-[#F282A4] border-white shadow-md'
                }`}
              >
                <div
                  className={`w-10 h-3 rounded-full border border-white/70 ${
                    hit ? 'bg-[#F5CE62]' : 'bg-[#FFE6EE]'
                  }`}
                />
              </div>
              <span className="mt-1 text-[10px] font-bold text-[#6E5664]">
                {hit ? 'Cleared' : cup.label}
              </span>
            </div>
          );
        })}

        {/* Aim Trajectory Preview while Swiping */}
        {previewTarget && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <line
              x1={BALL_START.x}
              y1={BALL_START.y}
              x2={previewTarget.landX}
              y2={previewTarget.landY}
              stroke="#D85A82"
              strokeWidth="0.9"
              strokeDasharray="2.2 2"
              strokeOpacity="0.7"
            />
            <circle
              cx={previewTarget.landX}
              cy={previewTarget.landY}
              r="4.2"
              fill="rgba(216, 90, 130, 0.14)"
              stroke="#D85A82"
              strokeWidth="0.7"
            />
          </svg>
        )}

        {/* Cheering Fig at corner */}
        <div className="absolute left-3 bottom-1 scale-[0.44] origin-bottom-left pointer-events-none">
          <VinylFigurine
            speciesId={species.id}
            size="sm"
            reaction={phase === 'won' ? 'celebrate' : tossing ? 'play' : 'idle'}
            equippedOutfitId={pet.equippedOutfitId}
            equippedHatId={pet.equippedHatId}
            equippedAccessoryId={pet.equippedAccessoryId}
          />
        </div>

        {/* Ping Pong Ball */}
        <div
          style={{
            left: `${ballPos.x}%`,
            top: `${ballPos.y}%`,
            transform: `translate(-50%, -50%) scale(${ballPos.scale})`,
          }}
          className="absolute w-7 h-7 rounded-full bg-white border-2 border-[#F0A868] shadow-md pointer-events-none flex items-center justify-center"
        >
          <div className="w-2 h-2 rounded-full bg-[#FFF3E0] -translate-x-1 -translate-y-1" />
        </div>

        {!tossing && !dragState && phase === 'ready' && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-xl bg-white/90 text-[11px] font-semibold text-[#5E4D59] pointer-events-none whitespace-nowrap shadow-xs">
            Drag &amp; swipe upward to throw
          </div>
        )}

        {(phase === 'won' || phase === 'lost') && (
          <div className="absolute inset-0 bg-[#332732]/30 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 p-4 text-center">
            <p className="font-display text-lg font-bold text-white drop-shadow">
              {phase === 'won' ? 'Cup Pong Champion!' : 'Out of Balls!'}
            </p>
            <button
              type="button"
              onClick={resetGame}
              className="px-5 py-2.5 rounded-xl bg-[#D85A82] text-white text-xs font-semibold hover:bg-[#C34970] shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
