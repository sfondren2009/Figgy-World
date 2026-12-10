import type { Timestamp } from 'firebase/firestore';

export type Rarity =
  | 'Common'
  | 'Uncommon'
  | 'Rare'
  | 'Epic'
  | 'Legendary'
  | 'Limited Edition';

export type GoalCategory = 'Emergency' | 'Travel' | 'Dream' | 'Tech' | 'Gift' | 'Home';
export type SavingsSchedule = 'weekly' | 'biweekly' | 'monthly';
export type ExpenseCategory = 'Food' | 'Shopping' | 'Bills' | 'Fun' | 'Transit' | 'Other';
export type ShopCategory =
  | 'clothing'
  | 'hat'
  | 'accessory'
  | 'food'
  | 'toy'
  | 'furniture'
  | 'background'
  | 'animation';

export type RoomSlot = 'left' | 'right' | 'shelf' | 'floor';

export interface UserProfile {
  uid: string;
  username: string;
  email: string;
  coins: number;
  xp?: number;
  totalDeposited: number;
  activePetId: string;
  activeRoomId: string;
  monthlySpendLimit: number;
  onboardingCompleted: boolean;
  streakCount: number;
  lastDepositDate: string;
  lastBudgetCheckWeek?: string;
  dailyMiniGameCoins?: number;
  lastMiniGameDate?: string;
  audioBgmEnabled: boolean;
  audioSfxEnabled: boolean;
  audioBgmVolume: number;
  audioSfxVolume: number;
  privacyHideBalances: boolean;
  claimedMilestones: string[];
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface SavingsGoal {
  id: string;
  ownerId: string;
  name: string;
  category: GoalCategory;
  targetAmount: number;
  currentAmount: number;
  highWaterAmount: number;
  schedule: SavingsSchedule;
  targetDate: string;
  status: 'active' | 'completed';
  rewardClaimed: boolean;
  milestonePctClaimed: number;
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface SavingsTransaction {
  id: string;
  ownerId: string;
  goalId: string;
  goalName: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  note: string;
  pointsEarned: number;
  createdAt?: Timestamp | Date;
}

export interface SpendingExpense {
  id: string;
  ownerId: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  note: string;
  createdAt?: Timestamp | Date;
}

export interface OwnedPet {
  id: string;
  ownerId: string;
  speciesId: string;
  nickname: string;
  happiness: number;
  hunger: number;
  energy: number;
  playfulness: number;
  equippedOutfitId: string;
  equippedHatId: string;
  equippedAccessoryId: string;
  equippedToyId: string;
  interactionsCount: number;
  unlockedAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface InventoryItem {
  itemId: string;
  ownerId: string;
  category: ShopCategory;
  quantity: number;
  purchasedAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface SavedOutfit {
  id: string;
  ownerId: string;
  name: string;
  petId: string;
  outfitId: string;
  hatId: string;
  accessoryId: string;
  toyId: string;
  roomId: string;
  createdAt?: Timestamp | Date;
}

export interface RoomDecoration {
  id: string;
  ownerId: string;
  itemId: string;
  roomId: string;
  slot: RoomSlot;
  updatedAt?: Timestamp | Date;
}

export interface PetSpecies {
  id: string;
  name: string;
  animalType:
    | 'Cat'
    | 'Bunny'
    | 'Duck'
    | 'Hamster'
    | 'Frog'
    | 'Bear'
    | 'Hedgehog'
    | 'Dog'
    | 'Fox'
    | 'Red Panda'
    | 'Capybara'
    | 'Cloud Spirit'
    | 'Axolotl'
    | 'Fennec'
    | 'Unicorn'
    | 'Dragon'
    | 'Snow Leopard'
    | 'Kitsune'
    | 'Phoenix';
  animalTier?: 'Basic' | 'Garden' | 'Wild' | 'Exotic' | 'Mythic';
  rarity: Rarity;
  personality: string;
  tagline: string;
  isStarter: boolean;
  unlockCostCoins: number;
  unlockRequirementText: string;
  unlockRule:
    | { type: 'starter' }
    | { type: 'total_saved'; amount: number }
    | { type: 'streak'; count: number }
    | { type: 'goals_completed'; count: number }
    | { type: 'deposits_count'; count: number };
  palette: {
    base: string;
    shade: string;
    belly: string;
    cheeks: string;
    accent: string;
  };
  dialogues: {
    idle: string[];
    pet: string[];
    feed: string[];
    play: string[];
    deposit: string[];
    dress: string[];
  };
}

export interface ShopItem {
  id: string;
  name: string;
  category: ShopCategory;
  rarity: Rarity;
  price: number;
  description: string;
  swatchColor: string;
  secondaryColor?: string;
  consumable?: boolean;
  alwaysAvailable?: boolean;
  statsBoost?: {
    happiness?: number;
    hunger?: number;
    energy?: number;
    playfulness?: number;
  };
  roomImageUrl?: string;
  roomThemeStyle?: 'loft' | 'cottage' | 'sunroom' | 'library';
  defaultSlot?: RoomSlot;
}

export type AppTab =
  | 'home'
  | 'goals'
  | 'pet'
  | 'collection'
  | 'shop'
  | 'inventory'
  | 'spending'
  | 'profile';
