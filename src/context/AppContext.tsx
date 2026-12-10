import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  verifyBeforeUpdateEmail,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  increment,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { audioEngine } from '../lib/audio';
import { PET_SPECIES, SHOP_ITEMS, getSpeciesById } from '../data/catalog';
import {
  calculateDepositRewards,
  getTodayIso,
  getIsoWeekInfo,
  WEEKLY_BUDGET_CHECK_XP,
  MINIGAME_DAILY_CAP,
} from '../lib/savingsMath';
import type {
  UserProfile,
  SavingsGoal,
  SavingsTransaction,
  SpendingExpense,
  OwnedPet,
  InventoryItem,
  SavedOutfit,
  RoomDecoration,
  GoalCategory,
  SavingsSchedule,
  ExpenseCategory,
  RoomSlot,
} from '../types/app';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface AppContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  profileLoading: boolean;
  goals: SavingsGoal[];
  transactions: SavingsTransaction[];
  expenses: SpendingExpense[];
  pets: OwnedPet[];
  inventory: InventoryItem[];
  outfits: SavedOutfit[];
  decorations: RoomDecoration[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
  checkUsernameAvailable: (username: string) => Promise<{ available: boolean; reason?: string }>;
  registerWithEmail: (params: {
    username: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string; needsConsoleEnable?: boolean }>;
  loginWithEmail: (params: {
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string; needsConsoleEnable?: boolean }>;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  sendResetEmail: (email: string) => Promise<{ ok: boolean; error?: string }>;
  resendVerification: () => Promise<{ ok: boolean; error?: string }>;
  refreshVerification: () => Promise<boolean>;
  logout: () => Promise<void>;
  completeOnboarding: (params: {
    username: string;
    speciesId: string;
    petNickname: string;
    goalName: string;
    goalCategory: GoalCategory;
    targetAmount: number;
    schedule: SavingsSchedule;
    targetDate: string;
  }) => Promise<{ ok: boolean; error?: string; field?: 'username' | 'email' }>;
  createGoal: (params: {
    name: string;
    category: GoalCategory;
    targetAmount: number;
    currentAmount: number;
    schedule: SavingsSchedule;
    targetDate: string;
  }) => Promise<void>;
  editGoal: (
    goalId: string,
    updates: {
      name: string;
      category: GoalCategory;
      targetAmount: number;
      schedule: SavingsSchedule;
      targetDate: string;
    }
  ) => Promise<void>;
  deleteGoal: (goalId: string) => Promise<void>;
  recordTransaction: (params: {
    goal: SavingsGoal;
    type: 'deposit' | 'withdrawal';
    amount: number;
    note: string;
  }) => Promise<{ pointsEarned: number; unlockedPets: string[]; completedGoal: boolean }>;
  addExpense: (params: {
    title: string;
    category: ExpenseCategory;
    amount: number;
    date: string;
    note: string;
  }) => Promise<void>;
  deleteExpense: (expenseId: string) => Promise<void>;
  claimWeeklyBudgetCheck: () => Promise<boolean>;
  rewardMiniGameWin: (
    pet: OwnedPet,
    game: 'tennis' | 'bath' | 'cup_pong'
  ) => Promise<{ pointsAwarded: number; capped: boolean }>;
  interactWithPet: (
    pet: OwnedPet,
    action: 'pet' | 'feed' | 'play' | 'gift' | 'trick',
    foodItemId?: string
  ) => Promise<void>;
  equipPetItem: (
    pet: OwnedPet,
    slot: 'outfit' | 'hat' | 'accessory' | 'toy',
    itemId: string
  ) => Promise<void>;
  renamePet: (pet: OwnedPet, nickname: string) => Promise<void>;
  setActivePet: (petId: string) => Promise<void>;
  setActiveRoom: (roomId: string) => Promise<void>;
  unlockPetWithCoins: (speciesId: string, nickname?: string) => Promise<boolean>;
  buyShopItem: (itemId: string) => Promise<boolean>;
  saveOutfitPreset: (name: string, pet: OwnedPet) => Promise<void>;
  applyOutfitPreset: (preset: SavedOutfit) => Promise<void>;
  deleteOutfitPreset: (outfitId: string) => Promise<void>;
  placeRoomDecoration: (itemId: string, slot: RoomSlot) => Promise<void>;
  removeRoomDecoration: (placementId: string) => Promise<void>;
  updatePreferences: (updates: Partial<Pick<
    UserProfile,
    | 'audioBgmEnabled'
    | 'audioSfxEnabled'
    | 'audioBgmVolume'
    | 'audioSfxVolume'
    | 'privacyHideBalances'
    | 'monthlySpendLimit'
  >>) => Promise<void>;
  changeUsername: (newUsername: string) => Promise<{ ok: boolean; error?: string }>;
  changeEmail: (newEmail: string) => Promise<{ ok: boolean; error?: string }>;
  deleteAccount: (currentPassword?: string) => Promise<{ ok: boolean; error?: string }>;
  redeemDevCode: (code: string) => Promise<{ ok: boolean; error?: string }>;
  unlockAllItemsWithDevCode: (
    code: string
  ) => Promise<{ ok: boolean; figsAdded?: number; itemsAdded?: number; error?: string }>;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [verificationTick, setVerificationCheckTick] = useState(0);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [transactions, setTransactions] = useState<SavingsTransaction[]>([]);
  const [expenses, setExpenses] = useState<SpendingExpense[]>([]);
  const [pets, setPets] = useState<OwnedPet[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [outfits, setOutfits] = useState<SavedOutfit[]>([]);
  const [decorations, setDecorations] = useState<RoomDecoration[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((text: string, tone: 'success' | 'info' | 'error' = 'info') => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setProfile(null);
        setProfileLoading(false);
        setGoals([]);
        setTransactions([]);
        setExpenses([]);
        setPets([]);
        setInventory([]);
        setOutfits([]);
        setDecorations([]);
        audioEngine.stopBgm();
      } else {
        setProfileLoading(true);
      }
    });
    return unsub;
  }, []);

  // Profile & Subcollections live listeners (gated on authReady + verified email)
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    if (!firebaseUser.emailVerified) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }

    const uid = firebaseUser.uid;
    const userRef = doc(db, 'users', uid);

    const unsubProfile = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setProfile(data);
          audioEngine.syncPreferences({
            bgmEnabled: data.audioBgmEnabled,
            sfxEnabled: data.audioSfxEnabled,
            bgmVolume: data.audioBgmVolume,
            sfxVolume: data.audioSfxVolume,
          });
        } else {
          setProfile(null);
        }
        setProfileLoading(false);
      },
      (err) => {
        setProfileLoading(false);
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }
    );

    const goalsQ = query(
      collection(db, `users/${uid}/goals`),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const unsubGoals = onSnapshot(
      goalsQ,
      (snap) => setGoals(snap.docs.map((d) => d.data() as SavingsGoal)),
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/goals`)
    );

    const txQ = query(
      collection(db, `users/${uid}/transactions`),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubTx = onSnapshot(
      txQ,
      (snap) => setTransactions(snap.docs.map((d) => d.data() as SavingsTransaction)),
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/transactions`)
    );

    const expQ = query(
      collection(db, `users/${uid}/expenses`),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubExp = onSnapshot(
      expQ,
      (snap) => setExpenses(snap.docs.map((d) => d.data() as SpendingExpense)),
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/expenses`)
    );

    const petsQ = query(
      collection(db, `users/${uid}/pets`),
      where('ownerId', '==', uid),
      limit(50)
    );
    const unsubPets = onSnapshot(
      petsQ,
      (snap) => setPets(snap.docs.map((d) => d.data() as OwnedPet)),
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/pets`)
    );

    const invQ = query(
      collection(db, `users/${uid}/inventory`),
      where('ownerId', '==', uid),
      limit(120)
    );
    const unsubInv = onSnapshot(
      invQ,
      (snap) => setInventory(snap.docs.map((d) => d.data() as InventoryItem)),
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/inventory`)
    );

    const outfitsQ = query(
      collection(db, `users/${uid}/outfits`),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const unsubOutfits = onSnapshot(
      outfitsQ,
      (snap) => setOutfits(snap.docs.map((d) => d.data() as SavedOutfit)),
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/outfits`)
    );

    const decorQ = query(
      collection(db, `users/${uid}/roomLayout`),
      where('ownerId', '==', uid),
      limit(30)
    );
    const unsubDecor = onSnapshot(
      decorQ,
      (snap) => setDecorations(snap.docs.map((d) => d.data() as RoomDecoration)),
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/roomLayout`)
    );

    return () => {
      unsubProfile();
      unsubGoals();
      unsubTx();
      unsubExp();
      unsubPets();
      unsubInv();
      unsubOutfits();
      unsubDecor();
    };
  }, [authReady, firebaseUser?.uid, firebaseUser?.emailVerified, verificationTick]);

  const checkUsernameAvailable = useCallback(async (raw: string) => {
    const clean = raw.trim();
    if (clean.length < 3 || clean.length > 24) {
      return { available: false, reason: 'Use 3 to 24 characters.' };
    }
    if (!/^[a-zA-Z0-9_]+$/.test(clean)) {
      return { available: false, reason: 'Letters, numbers, and underscores only.' };
    }
    const lower = clean.toLowerCase();
    try {
      const snap = await getDoc(doc(db, 'usernames', lower));
      if (snap.exists() && snap.data()?.uid !== auth.currentUser?.uid) {
        return { available: false, reason: 'That username is already taken.' };
      }
      return { available: true };
    } catch {
      return { available: false, reason: 'Unable to check username availability right now.' };
    }
  }, []);

  const registerWithEmail = useCallback(
    async ({ username, email, password }: { username: string; email: string; password: string }) => {
      const cleanUser = username.trim();
      const avail = await checkUsernameAvailable(cleanUser);
      if (!avail.available) {
        return { ok: false, error: avail.reason || 'Invalid username.' };
      }
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: cleanUser });
        await sendEmailVerification(cred.user);
        return { ok: true };
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/operation-not-allowed') {
          return {
            ok: false,
            needsConsoleEnable: true,
            error:
              'Email/Password sign-in needs to be enabled in your Firebase Console (Authentication -> Sign-in method -> Email/Password). You can also sign in instantly with Google below.',
          };
        }
        if (code === 'auth/email-already-in-use') {
          return { ok: false, error: 'An account with this email already exists.' };
        }
        if (code === 'auth/weak-password') {
          return { ok: false, error: 'Please choose a stronger password (at least 6 characters).' };
        }
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to register right now.',
        };
      }
    },
    [checkUsernameAvailable]
  );

  const loginWithEmail = useCallback(async ({ email, password }: { email: string; password: string }) => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return { ok: true };
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        return {
          ok: false,
          needsConsoleEnable: true,
          error:
            'Email/Password sign-in is not yet enabled in Firebase Console (Authentication -> Sign-in method). Use Google Sign-In below or enable Email/Password.',
        };
      }
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        return { ok: false, error: 'Incorrect email or password.' };
      }
      return { ok: false, error: err instanceof Error ? err.message : 'Sign in failed.' };
    }
  }, []);

  const loginWithGoogle = useCallback(async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      return { ok: true };
    } catch (err: unknown) {
      return { ok: false, error: err instanceof Error ? err.message : 'Google sign-in failed.' };
    }
  }, []);

  const sendResetEmail = useCallback(async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { ok: true };
    } catch (err: unknown) {
      return { ok: false, error: err instanceof Error ? err.message : 'Could not send reset email.' };
    }
  }, []);

  const resendVerification = useCallback(async () => {
    if (!auth.currentUser) return { ok: false, error: 'Not signed in.' };
    try {
      await sendEmailVerification(auth.currentUser);
      return { ok: true };
    } catch (err: unknown) {
      return { ok: false, error: err instanceof Error ? err.message : 'Failed to send verification email.' };
    }
  }, []);

  const refreshVerification = useCallback(async () => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setFirebaseUser(auth.currentUser);
    setVerificationCheckTick((t) => t + 1);
    return auth.currentUser.emailVerified;
  }, []);

  const logout = useCallback(async () => {
    audioEngine.stopBgm();
    await signOut(auth);
  }, []);

  const completeOnboarding = useCallback(
    async (params: {
      username: string;
      speciesId: string;
      petNickname: string;
      goalName: string;
      goalCategory: GoalCategory;
      targetAmount: number;
      schedule: SavingsSchedule;
      targetDate: string;
    }): Promise<{ ok: boolean; error?: string; field?: 'username' | 'email' }> => {
      const user = auth.currentUser;
      if (!user) {
        return { ok: false, error: 'Please sign in first.' };
      }

      // Ensure the Auth token sent to Firestore reflects email_verified = true
      try {
        await user.reload();
        await user.getIdToken(true);
      } catch {
        // Proceed with current session token if reload fails offline
      }

      if (!user.emailVerified) {
        return {
          ok: false,
          field: 'email',
          error: 'Please verify your email address before completing setup.',
        };
      }

      const uid = user.uid;
      let cleanUsername = params.username
        .trim()
        .replace(/[^a-zA-Z0-9_]/g, '')
        .slice(0, 24);
      if (cleanUsername.length < 3) {
        cleanUsername = `saver_${uid.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 6)}`.slice(0, 24);
      }
      const usernameLower = cleanUsername.toLowerCase();
      const safeEmail = (user.email || `${cleanUsername}@figgyworld.app`).slice(0, 160);
      const safeTargetDate =
        params.targetDate && params.targetDate.trim().length >= 4
          ? params.targetDate.trim().slice(0, 32)
          : '2026-12-31';
      const goalId = makeId('goal');

      try {
        const [usernameSnap, userSnap, petSnap, roomSnap, existingGoalsSnap] = await Promise.all([
          getDoc(doc(db, 'usernames', usernameLower)),
          getDoc(doc(db, 'users', uid)),
          getDoc(doc(db, `users/${uid}/pets`, params.speciesId)),
          getDoc(doc(db, `users/${uid}/inventory`, 'room_pastel_nursery')),
          getDocs(
            query(collection(db, `users/${uid}/goals`), where('ownerId', '==', uid), limit(1))
          ),
        ]);

        if (usernameSnap.exists() && usernameSnap.data()?.uid !== uid) {
          return {
            ok: false,
            field: 'username',
            error: 'That username is already taken. Please pick another username.',
          };
        }

        const batch = writeBatch(db);

        if (!usernameSnap.exists()) {
          batch.set(doc(db, 'usernames', usernameLower), {
            uid,
            username: cleanUsername,
            createdAt: serverTimestamp(),
          });
        }

        if (!userSnap.exists()) {
          batch.set(doc(db, 'users', uid), {
            uid,
            username: cleanUsername,
            email: safeEmail,
            coins: 60,
            xp: 60,
            totalDeposited: 0,
            activePetId: params.speciesId,
            activeRoomId: 'room_pastel_nursery',
            monthlySpendLimit: 500,
            onboardingCompleted: true,
            streakCount: 0,
            lastDepositDate: '',
            lastBudgetCheckWeek: '',
            dailyMiniGameCoins: 0,
            lastMiniGameDate: '',
            audioBgmEnabled: false,
            audioSfxEnabled: true,
            audioBgmVolume: 0.25,
            audioSfxVolume: 0.5,
            privacyHideBalances: false,
            claimedMilestones: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.update(doc(db, 'users', uid), {
            onboardingCompleted: true,
            activePetId: params.speciesId,
            activeRoomId: 'room_pastel_nursery',
            updatedAt: serverTimestamp(),
          });
        }

        if (!petSnap.exists()) {
          batch.set(doc(db, `users/${uid}/pets`, params.speciesId), {
            id: params.speciesId,
            ownerId: uid,
            speciesId: params.speciesId,
            nickname: params.petNickname.trim().slice(0, 30) || getSpeciesById(params.speciesId).name,
            happiness: 90,
            hunger: 85,
            energy: 95,
            playfulness: 90,
            equippedOutfitId: '',
            equippedHatId: '',
            equippedAccessoryId: '',
            equippedToyId: '',
            interactionsCount: 0,
            unlockedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        if (!roomSnap.exists()) {
          batch.set(doc(db, `users/${uid}/inventory`, 'room_pastel_nursery'), {
            itemId: 'room_pastel_nursery',
            ownerId: uid,
            category: 'background',
            quantity: 1,
            purchasedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        if (existingGoalsSnap.empty) {
          batch.set(doc(db, `users/${uid}/goals`, goalId), {
            id: goalId,
            ownerId: uid,
            name: params.goalName.trim().slice(0, 60) || 'My First Dream Goal',
            category: params.goalCategory,
            targetAmount: Math.max(1, Math.min(100000000, Number(params.targetAmount) || 500)),
            currentAmount: 0,
            highWaterAmount: 0,
            schedule: params.schedule,
            targetDate: safeTargetDate,
            status: 'active',
            rewardClaimed: false,
            milestonePctClaimed: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        await batch.commit();
        audioEngine.playCelebration();
        pushToast('Welcome to Figgy World! +60 welcome Star Points gifted!', 'success');
        return { ok: true };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    },
    [pushToast]
  );

  const createGoal = useCallback(
    async (params: {
      name: string;
      category: GoalCategory;
      targetAmount: number;
      currentAmount: number;
      schedule: SavingsSchedule;
      targetDate: string;
    }) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      const goalId = makeId('goal');
      const target = Math.max(1, params.targetAmount);
      const current = Math.max(0, params.currentAmount);
      const pct = Math.min(100, Math.floor((current / target) * 100));
      const status = current >= target ? 'completed' : 'active';

      try {
        await setDoc(doc(db, `users/${uid}/goals`, goalId), {
          id: goalId,
          ownerId: uid,
          name: params.name.trim().slice(0, 60),
          category: params.category,
          targetAmount: target,
          currentAmount: current,
          highWaterAmount: current,
          schedule: params.schedule,
          targetDate: params.targetDate,
          status,
          rewardClaimed: status === 'completed',
          milestonePctClaimed: pct >= 100 ? 100 : pct >= 75 ? 75 : pct >= 50 ? 50 : pct >= 25 ? 25 : 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        audioEngine.playClick();
        pushToast(`Created goal "${params.name.trim()}"`, 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/goals/${goalId}`);
      }
    },
    [pushToast]
  );

  const editGoal = useCallback(
    async (
      goalId: string,
      updates: {
        name: string;
        category: GoalCategory;
        targetAmount: number;
        schedule: SavingsSchedule;
        targetDate: string;
      }
    ) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      const existingGoal = goals.find((g) => g.id === goalId);
      if (!existingGoal) return;
      const status = existingGoal.currentAmount >= updates.targetAmount ? 'completed' : 'active';
      try {
        await updateDoc(doc(db, `users/${uid}/goals`, goalId), {
          name: updates.name.trim().slice(0, 60),
          category: updates.category,
          targetAmount: Math.max(1, updates.targetAmount),
          schedule: updates.schedule,
          targetDate: updates.targetDate,
          status,
          updatedAt: serverTimestamp(),
        });
        audioEngine.playClick();
        pushToast('Savings goal updated.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/goals/${goalId}`);
      }
    },
    [goals, pushToast]
  );

  const deleteGoal = useCallback(
    async (goalId: string) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      try {
        await deleteDoc(doc(db, `users/${uid}/goals`, goalId));
        audioEngine.playClick();
        pushToast('Savings goal removed.', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}/goals/${goalId}`);
      }
    },
    [pushToast]
  );

  const recordTransaction = useCallback(
    async (params: {
      goal: SavingsGoal;
      type: 'deposit' | 'withdrawal';
      amount: number;
      note: string;
    }) => {
      const uid = auth.currentUser?.uid;
      if (!uid || !profile) {
        return { pointsEarned: 0, unlockedPets: [], completedGoal: false };
      }

      const txId = makeId('tx');
      const amount = Math.max(0.01, Math.round(params.amount * 100) / 100);
      const todayIso = getTodayIso();

      if (params.type === 'withdrawal') {
        const nextAmt = Math.max(0, Math.round((params.goal.currentAmount - amount) * 100) / 100);
        const nextStatus = nextAmt >= params.goal.targetAmount ? 'completed' : 'active';
        try {
          const batch = writeBatch(db);
          batch.update(doc(db, `users/${uid}/goals`, params.goal.id), {
            currentAmount: nextAmt,
            highWaterAmount: params.goal.highWaterAmount,
            status: nextStatus,
            rewardClaimed: params.goal.rewardClaimed,
            milestonePctClaimed: params.goal.milestonePctClaimed,
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, `users/${uid}/transactions`, txId), {
            id: txId,
            ownerId: uid,
            goalId: params.goal.id,
            goalName: params.goal.name,
            type: 'withdrawal',
            amount,
            note: params.note.trim().slice(0, 140),
            pointsEarned: 0,
            createdAt: serverTimestamp(),
          });
          await batch.commit();
          audioEngine.playClick();
          pushToast(`Recorded withdrawal of $${amount.toFixed(2)}.`, 'info');
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}/transactions/${txId}`);
        }
        return { pointsEarned: 0, unlockedPets: [], completedGoal: false };
      }

      // Deposit flow with XP-style set points per deposit (starter pet stays locked until purchased)
      const reward = calculateDepositRewards({
        goal: params.goal,
        depositAmount: amount,
        lastDepositDate: profile.lastDepositDate,
        todayIso,
      });

      const nextStatus = reward.newCurrentAmount >= params.goal.targetAmount ? 'completed' : 'active';
      const newStreak =
        profile.lastDepositDate === todayIso ? profile.streakCount : profile.streakCount + 1;

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, `users/${uid}/goals`, params.goal.id), {
          currentAmount: reward.newCurrentAmount,
          highWaterAmount: reward.newHighWaterAmount,
          status: nextStatus,
          rewardClaimed: params.goal.rewardClaimed || reward.newlyCompleted,
          milestonePctClaimed: reward.newMilestonePct,
          updatedAt: serverTimestamp(),
        });

        batch.set(doc(db, `users/${uid}/transactions`, txId), {
          id: txId,
          ownerId: uid,
          goalId: params.goal.id,
          goalName: params.goal.name,
          type: 'deposit',
          amount,
          note: params.note.trim().slice(0, 140),
          pointsEarned: reward.pointsEarned,
          createdAt: serverTimestamp(),
        });

        batch.update(doc(db, 'users', uid), {
          coins: increment(reward.pointsEarned),
          xp: increment(reward.pointsEarned),
          totalDeposited: increment(amount),
          streakCount: newStreak,
          lastDepositDate: todayIso,
          updatedAt: serverTimestamp(),
        });

        await batch.commit();

        if (reward.newlyCompleted) {
          audioEngine.playCelebration();
        } else {
          audioEngine.playCoin();
        }

        if (reward.pointsEarned > 0) {
          pushToast(
            `Saved $${amount.toFixed(2)}! Earned +${reward.pointsEarned} XP & Star Points`,
            'success'
          );
        } else {
          pushToast(`Saved $${amount.toFixed(2)} back toward "${params.goal.name}".`, 'info');
        }

        return {
          pointsEarned: reward.pointsEarned,
          unlockedPets: [],
          completedGoal: reward.newlyCompleted,
        };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/transactions/${txId}`);
      }
    },
    [profile, pushToast]
  );

  const claimWeeklyBudgetCheck = useCallback(async () => {
    const uid = auth.currentUser?.uid;
    if (!uid || !profile) return false;
    const { weekKey } = getIsoWeekInfo();
    if (profile.lastBudgetCheckWeek === weekKey) {
      pushToast('Weekly budget check-in already completed this week!', 'info');
      return false;
    }

    try {
      await updateDoc(doc(db, 'users', uid), {
        coins: increment(WEEKLY_BUDGET_CHECK_XP),
        xp: increment(WEEKLY_BUDGET_CHECK_XP),
        lastBudgetCheckWeek: weekKey,
        updatedAt: serverTimestamp(),
      });
      audioEngine.playCoin();
      pushToast(`Weekly budget checked! +${WEEKLY_BUDGET_CHECK_XP} XP & Star Points`, 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  }, [profile, pushToast]);

  const rewardMiniGameWin = useCallback(
    async (pet: OwnedPet, game: 'tennis' | 'bath' | 'cup_pong') => {
      const uid = auth.currentUser?.uid;
      if (!uid || !profile) return { pointsAwarded: 0, capped: false };

      const todayIso = getTodayIso();
      const basePoints = game === 'cup_pong' ? 5 : game === 'tennis' ? 4 : 3;
      const usedToday = profile.lastMiniGameDate === todayIso ? profile.dailyMiniGameCoins ?? 0 : 0;
      const remainingCap = Math.max(0, MINIGAME_DAILY_CAP - usedToday);
      const pointsAwarded = Math.min(basePoints, remainingCap);
      const capped = pointsAwarded === 0;

      const clamp = (n: number) => Math.max(20, Math.min(100, Math.round(n)));
      const dHappy = game === 'bath' ? 14 : 12;
      const dPlay = game === 'bath' ? 6 : 16;
      const dEnergy = game === 'bath' ? 10 : -3;

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, `users/${uid}/pets`, pet.id), {
          happiness: clamp(pet.happiness + dHappy),
          playfulness: clamp(pet.playfulness + dPlay),
          energy: clamp(pet.energy + dEnergy),
          interactionsCount: pet.interactionsCount + 1,
          updatedAt: serverTimestamp(),
        });

        batch.update(doc(db, 'users', uid), {
          coins: increment(pointsAwarded),
          xp: increment(pointsAwarded),
          dailyMiniGameCoins: usedToday + pointsAwarded,
          lastMiniGameDate: todayIso,
          updatedAt: serverTimestamp(),
        });

        await batch.commit();
        audioEngine.playPlay();
        if (pointsAwarded > 0) {
          pushToast(`Nice win! +${pointsAwarded} bonus XP & Star Points`, 'success');
        } else {
          pushToast('Daily mini-game bonus reached—save money for big XP!', 'info');
        }
        return { pointsAwarded, capped };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    },
    [profile, pushToast]
  );

  const redeemDevCode = useCallback(
    async (code: string): Promise<{ ok: boolean; error?: string }> => {
      const uid = auth.currentUser?.uid;
      if (!uid || !profile) {
        return { ok: false, error: 'Please sign in first.' };
      }
      if (code.trim() !== '10123') {
        return { ok: false, error: 'Invalid developer code.' };
      }

      const currentCoins = profile.coins ?? 0;
      if (currentCoins >= 10_000_000) {
        return { ok: false, error: 'Maximum Star Points cap (10,000,000) reached.' };
      }

      const nextCoins = Math.min(10_000_000, currentCoins + 1_000_000);
      try {
        await updateDoc(doc(db, 'users', uid), {
          coins: nextCoins,
          updatedAt: serverTimestamp(),
        });
        audioEngine.playCelebration();
        pushToast('+1,000,000 Star Points granted!', 'success');
        return { ok: true };
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
        return { ok: false, error: 'Could not update Star Points.' };
      }
    },
    [profile, pushToast]
  );

  const unlockAllItemsWithDevCode = useCallback(
    async (
      code: string
    ): Promise<{ ok: boolean; figsAdded?: number; itemsAdded?: number; error?: string }> => {
      const uid = auth.currentUser?.uid;
      if (!uid || !profile) {
        return { ok: false, error: 'Please sign in first.' };
      }
      if (code.trim() !== '10123') {
        return { ok: false, error: 'Invalid developer code.' };
      }

      const ownedFigIds = new Set(pets.map((p) => p.speciesId));
      const ownedItemIds = new Set(inventory.map((i) => i.itemId));

      const missingFigs = PET_SPECIES.filter((sp) => !ownedFigIds.has(sp.id));
      const missingItems = SHOP_ITEMS.filter((item) => !ownedItemIds.has(item.id));

      if (missingFigs.length === 0 && missingItems.length === 0) {
        audioEngine.playClick();
        pushToast('All figurines and shop items are already unlocked.', 'info');
        return { ok: true, figsAdded: 0, itemsAdded: 0 };
      }

      try {
        const batch = writeBatch(db);

        for (const sp of missingFigs) {
          batch.set(doc(db, `users/${uid}/pets`, sp.id), {
            id: sp.id,
            ownerId: uid,
            speciesId: sp.id,
            nickname: sp.name.slice(0, 30),
            happiness: 95,
            hunger: 90,
            energy: 95,
            playfulness: 95,
            equippedOutfitId: '',
            equippedHatId: '',
            equippedAccessoryId: '',
            equippedToyId: '',
            interactionsCount: 0,
            unlockedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        for (const item of missingItems) {
          batch.set(doc(db, `users/${uid}/inventory`, item.id), {
            itemId: item.id,
            ownerId: uid,
            category: item.category,
            quantity: item.consumable ? 5 : 1,
            purchasedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        await batch.commit();
        audioEngine.playCelebration();
        pushToast(
          `Unlocked ${missingFigs.length} figurines & ${missingItems.length} shop items!`,
          'success'
        );
        return {
          ok: true,
          figsAdded: missingFigs.length,
          itemsAdded: missingItems.length,
        };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
        return { ok: false, error: 'Could not unlock all items.' };
      }
    },
    [profile, pets, inventory, pushToast]
  );

  const addExpense = useCallback(
    async (params: {
      title: string;
      category: ExpenseCategory;
      amount: number;
      date: string;
      note: string;
    }) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      const expenseId = makeId('exp');
      try {
        await setDoc(doc(db, `users/${uid}/expenses`, expenseId), {
          id: expenseId,
          ownerId: uid,
          title: params.title.trim().slice(0, 60),
          category: params.category,
          amount: Math.max(0.01, Math.round(params.amount * 100) / 100),
          date: params.date,
          note: params.note.trim().slice(0, 140),
          createdAt: serverTimestamp(),
        });
        audioEngine.playClick();
        pushToast(`Logged expense "${params.title.trim()}".`, 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/expenses/${expenseId}`);
      }
    },
    [pushToast]
  );

  const deleteExpense = useCallback(
    async (expenseId: string) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      try {
        await deleteDoc(doc(db, `users/${uid}/expenses`, expenseId));
        audioEngine.playClick();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}/expenses/${expenseId}`);
      }
    },
    []
  );

  const interactWithPet = useCallback(
    async (
      pet: OwnedPet,
      action: 'pet' | 'feed' | 'play' | 'gift' | 'trick',
      foodItemId?: string
    ) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      let dHappy = 6;
      let dHunger = 0;
      let dEnergy = 0;
      let dPlay = 4;

      if (action === 'pet') {
        dHappy = 8;
        dPlay = 4;
        audioEngine.playPet();
      } else if (action === 'feed') {
        const foodItem = foodItemId ? SHOP_ITEMS.find((i) => i.id === foodItemId) : undefined;
        dHunger = foodItem?.statsBoost?.hunger ?? 18;
        dHappy = foodItem?.statsBoost?.happiness ?? 10;
        dEnergy = foodItem?.statsBoost?.energy ?? 8;
        dPlay = foodItem?.statsBoost?.playfulness ?? 4;
        audioEngine.playFeed();
      } else if (action === 'play') {
        dHappy = 10;
        dPlay = 16;
        dEnergy = -4;
        audioEngine.playPlay();
      } else if (action === 'gift') {
        dHappy = 14;
        dPlay = 10;
        audioEngine.playCelebration();
      } else if (action === 'trick') {
        dHappy = 10;
        dPlay = 12;
        audioEngine.playPlay();
      }

      const clamp = (n: number) => Math.max(20, Math.min(100, Math.round(n)));

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, `users/${uid}/pets`, pet.id), {
          happiness: clamp(pet.happiness + dHappy),
          hunger: clamp(pet.hunger + dHunger),
          energy: clamp(pet.energy + dEnergy),
          playfulness: clamp(pet.playfulness + dPlay),
          interactionsCount: pet.interactionsCount + 1,
          updatedAt: serverTimestamp(),
        });

        if (action === 'feed' && foodItemId) {
          const invItem = inventory.find((i) => i.itemId === foodItemId);
          if (invItem && invItem.quantity > 1) {
            batch.update(doc(db, `users/${uid}/inventory`, foodItemId), {
              quantity: invItem.quantity - 1,
              updatedAt: serverTimestamp(),
            });
          } else if (invItem) {
            batch.delete(doc(db, `users/${uid}/inventory`, foodItemId));
          }
        }

        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/pets/${pet.id}`);
      }
    },
    [inventory]
  );

  const equipPetItem = useCallback(
    async (pet: OwnedPet, slot: 'outfit' | 'hat' | 'accessory' | 'toy', itemId: string) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      const fieldMap = {
        outfit: 'equippedOutfitId',
        hat: 'equippedHatId',
        accessory: 'equippedAccessoryId',
        toy: 'equippedToyId',
      } as const;

      try {
        await updateDoc(doc(db, `users/${uid}/pets`, pet.id), {
          [fieldMap[slot]]: itemId,
          updatedAt: serverTimestamp(),
        });
        audioEngine.playClick();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/pets/${pet.id}`);
      }
    },
    []
  );

  const renamePet = useCallback(async (pet: OwnedPet, nickname: string) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const clean = nickname.trim().slice(0, 30);
    if (!clean) return;
    try {
      await updateDoc(doc(db, `users/${uid}/pets`, pet.id), {
        nickname: clean,
        updatedAt: serverTimestamp(),
      });
      audioEngine.playClick();
      pushToast(`Renamed Fig to ${clean}.`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/pets/${pet.id}`);
    }
  }, [pushToast]);

  const setActivePet = useCallback(async (petId: string) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    try {
      await updateDoc(doc(db, 'users', uid), {
        activePetId: petId,
        updatedAt: serverTimestamp(),
      });
      audioEngine.playClick();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  }, []);

  const setActiveRoom = useCallback(async (roomId: string) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    try {
      await updateDoc(doc(db, 'users', uid), {
        activeRoomId: roomId,
        updatedAt: serverTimestamp(),
      });
      audioEngine.playClick();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  }, []);

  const unlockPetWithCoins = useCallback(
    async (speciesId: string, nickname?: string) => {
      const uid = auth.currentUser?.uid;
      if (!uid || !profile) return false;
      const species = getSpeciesById(speciesId);
      if (pets.some((p) => p.speciesId === speciesId)) return false;
      if (profile.coins < species.unlockCostCoins) {
        pushToast(`Need ${species.unlockCostCoins} Star Points to unlock ${species.name}.`, 'error');
        return false;
      }

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'users', uid), {
          coins: profile.coins - species.unlockCostCoins,
          activePetId: speciesId,
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, `users/${uid}/pets`, speciesId), {
          id: speciesId,
          ownerId: uid,
          speciesId,
          nickname: (nickname || species.name).slice(0, 30),
          happiness: 95,
          hunger: 90,
          energy: 95,
          playfulness: 95,
          equippedOutfitId: '',
          equippedHatId: '',
          equippedAccessoryId: '',
          equippedToyId: '',
          interactionsCount: 0,
          unlockedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        audioEngine.playCelebration();
        pushToast(`Purchased & activated Fig: ${species.name}!`, 'success');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/pets/${speciesId}`);
      }
    },
    [profile, pets, pushToast]
  );

  const buyShopItem = useCallback(
    async (itemId: string) => {
      const uid = auth.currentUser?.uid;
      if (!uid || !profile) return false;
      const item = SHOP_ITEMS.find((i) => i.id === itemId);
      if (!item) return false;

      const existingInv = inventory.find((i) => i.itemId === itemId);
      if (!item.consumable && existingInv) {
        pushToast('You already own this item!', 'info');
        return false;
      }
      if (profile.coins < item.price) {
        pushToast(`Need ${item.price} Star Points to buy ${item.name}.`, 'error');
        return false;
      }

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'users', uid), {
          coins: profile.coins - item.price,
          updatedAt: serverTimestamp(),
        });

        if (existingInv) {
          batch.update(doc(db, `users/${uid}/inventory`, itemId), {
            quantity: existingInv.quantity + 1,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(doc(db, `users/${uid}/inventory`, itemId), {
            itemId,
            ownerId: uid,
            category: item.category,
            quantity: 1,
            purchasedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        await batch.commit();
        audioEngine.playPurchase();
        pushToast(`Purchased ${item.name}!`, 'success');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/inventory/${itemId}`);
      }
    },
    [profile, inventory, pushToast]
  );

  const saveOutfitPreset = useCallback(
    async (name: string, pet: OwnedPet) => {
      const uid = auth.currentUser?.uid;
      if (!uid || !profile) return;
      const id = makeId('look');
      try {
        await setDoc(doc(db, `users/${uid}/outfits`, id), {
          id,
          ownerId: uid,
          name: name.trim().slice(0, 40) || 'Cozy Look',
          petId: pet.id,
          outfitId: pet.equippedOutfitId,
          hatId: pet.equippedHatId,
          accessoryId: pet.equippedAccessoryId,
          toyId: pet.equippedToyId,
          roomId: profile.activeRoomId,
          createdAt: serverTimestamp(),
        });
        audioEngine.playClick();
        pushToast(`Saved outfit look "${name.trim()}".`, 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/outfits/${id}`);
      }
    },
    [profile, pushToast]
  );

  const applyOutfitPreset = useCallback(
    async (preset: SavedOutfit) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      const targetPet = pets.find((p) => p.id === preset.petId) || pets[0];
      if (!targetPet) return;
      try {
        const batch = writeBatch(db);
        batch.update(doc(db, `users/${uid}/pets`, targetPet.id), {
          equippedOutfitId: preset.outfitId,
          equippedHatId: preset.hatId,
          equippedAccessoryId: preset.accessoryId,
          equippedToyId: preset.toyId,
          updatedAt: serverTimestamp(),
        });
        if (preset.roomId) {
          batch.update(doc(db, 'users', uid), {
            activeRoomId: preset.roomId,
            activePetId: targetPet.id,
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
        audioEngine.playPurchase();
        pushToast(`Applied look "${preset.name}".`, 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/pets/${targetPet.id}`);
      }
    },
    [pets, pushToast]
  );

  const deleteOutfitPreset = useCallback(async (outfitId: string) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    try {
      await deleteDoc(doc(db, `users/${uid}/outfits`, outfitId));
      audioEngine.playClick();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${uid}/outfits/${outfitId}`);
    }
  }, []);

  const placeRoomDecoration = useCallback(
    async (itemId: string, slot: RoomSlot) => {
      const uid = auth.currentUser?.uid;
      if (!uid || !profile) return;
      const roomId = profile.activeRoomId || 'room_pastel_nursery';
      const placementId = `${roomId}_${slot}`;
      try {
        await setDoc(doc(db, `users/${uid}/roomLayout`, placementId), {
          id: placementId,
          ownerId: uid,
          itemId,
          roomId,
          slot,
          updatedAt: serverTimestamp(),
        });
        audioEngine.playClick();
        pushToast('Placed room decoration!', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/roomLayout/${placementId}`);
      }
    },
    [profile, pushToast]
  );

  const removeRoomDecoration = useCallback(async (placementId: string) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    try {
      await deleteDoc(doc(db, `users/${uid}/roomLayout`, placementId));
      audioEngine.playClick();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${uid}/roomLayout/${placementId}`);
    }
  }, []);

  const updatePreferences = useCallback(
    async (
      updates: Partial<
        Pick<
          UserProfile,
          | 'audioBgmEnabled'
          | 'audioSfxEnabled'
          | 'audioBgmVolume'
          | 'audioSfxVolume'
          | 'privacyHideBalances'
          | 'monthlySpendLimit'
        >
      >
    ) => {
      const uid = auth.currentUser?.uid;
      if (!uid || !profile) return;

      const nextBgm = updates.audioBgmEnabled ?? profile.audioBgmEnabled;
      const nextSfx = updates.audioSfxEnabled ?? profile.audioSfxEnabled;
      const nextBgmVol = updates.audioBgmVolume ?? profile.audioBgmVolume;
      const nextSfxVol = updates.audioSfxVolume ?? profile.audioSfxVolume;

      audioEngine.syncPreferences(
        {
          bgmEnabled: nextBgm,
          sfxEnabled: nextSfx,
          bgmVolume: nextBgmVol,
          sfxVolume: nextSfxVol,
        },
        true
      );

      try {
        await updateDoc(doc(db, 'users', uid), {
          ...updates,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [profile]
  );

  const changeUsername = useCallback(
    async (newUsername: string) => {
      const uid = auth.currentUser?.uid;
      if (!uid || !profile) return { ok: false, error: 'Not signed in.' };
      const clean = newUsername.trim();
      const avail = await checkUsernameAvailable(clean);
      if (!avail.available) {
        return { ok: false, error: avail.reason || 'Username unavailable.' };
      }

      const oldLower = profile.username.toLowerCase();
      const newLower = clean.toLowerCase();

      try {
        const batch = writeBatch(db);
        if (oldLower !== newLower) {
          batch.delete(doc(db, 'usernames', oldLower));
          batch.set(doc(db, 'usernames', newLower), {
            uid,
            username: clean,
            createdAt: serverTimestamp(),
          });
        }
        batch.update(doc(db, 'users', uid), {
          username: clean,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        if (auth.currentUser) {
          await updateProfile(auth.currentUser, { displayName: clean });
        }
        pushToast(`Username updated to @${clean}.`, 'success');
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Update failed.' };
      }
    },
    [profile, checkUsernameAvailable, pushToast]
  );

  const changeEmail = useCallback(
    async (newEmail: string) => {
      const user = auth.currentUser;
      if (!user) return { ok: false, error: 'Not signed in.' };
      try {
        await verifyBeforeUpdateEmail(user, newEmail.trim());
        pushToast('Verification link sent to your new email address.', 'success');
        return { ok: true };
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/requires-recent-login') {
          return {
            ok: false,
            error: 'For security, please log out and sign back in before changing your email.',
          };
        }
        return { ok: false, error: err instanceof Error ? err.message : 'Email update failed.' };
      }
    },
    [pushToast]
  );

  const deleteAccount = useCallback(
    async (currentPassword?: string) => {
      const user = auth.currentUser;
      if (!user) return { ok: false, error: 'Not signed in.' };
      const uid = user.uid;

      try {
        if (currentPassword && user.email) {
          const cred = EmailAuthProvider.credential(user.email, currentPassword);
          await reauthenticateWithCredential(user, cred);
        }

        const subcollections = [
          'goals',
          'transactions',
          'expenses',
          'pets',
          'inventory',
          'outfits',
          'roomLayout',
        ];
        for (const sub of subcollections) {
          const snap = await getDocs(
            query(collection(db, `users/${uid}/${sub}`), where('ownerId', '==', uid), limit(200))
          );
          if (!snap.empty) {
            const batch = writeBatch(db);
            snap.docs.forEach((d) => batch.delete(d.ref));
            await batch.commit();
          }
        }

        if (profile?.username) {
          await deleteDoc(doc(db, 'usernames', profile.username.toLowerCase()));
        }
        await deleteDoc(doc(db, 'users', uid));
        await deleteUser(user);
        audioEngine.stopBgm();
        return { ok: true };
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/requires-recent-login') {
          return {
            ok: false,
            error: 'Please enter your current password or re-sign in to confirm account deletion.',
          };
        }
        return { ok: false, error: err instanceof Error ? err.message : 'Could not delete account.' };
      }
    },
    [profile]
  );

  return (
    <AppContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        profileLoading,
        goals,
        transactions,
        expenses,
        pets,
        inventory,
        outfits,
        decorations,
        toasts,
        dismissToast,
        pushToast,
        checkUsernameAvailable,
        registerWithEmail,
        loginWithEmail,
        loginWithGoogle,
        sendResetEmail,
        resendVerification,
        refreshVerification,
        logout,
        completeOnboarding,
        createGoal,
        editGoal,
        deleteGoal,
        recordTransaction,
        addExpense,
        deleteExpense,
        claimWeeklyBudgetCheck,
        rewardMiniGameWin,
        interactWithPet,
        equipPetItem,
        renamePet,
        setActivePet,
        setActiveRoom,
        unlockPetWithCoins,
        buyShopItem,
        saveOutfitPreset,
        applyOutfitPreset,
        deleteOutfitPreset,
        placeRoomDecoration,
        removeRoomDecoration,
        updatePreferences,
        changeUsername,
        changeEmail,
        deleteAccount,
        redeemDevCode,
        unlockAllItemsWithDevCode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
