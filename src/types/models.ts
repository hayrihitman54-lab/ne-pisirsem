export type ProfileTag =
  | 'ogrenci'      // Öğrenci / Ekonomik & Pratik
  | 'aile'         // Aile / Klasik Türk Ev Yemekleri
  | 'sporcu'       // Sporcu / Yüksek Protein
  | 'vejetaryen'   // Vejetaryen / Sağlıklı
  | 'hizli';       // 15 Dakikada Hazır / Tek Tencere

export type CostLevel = 1 | 2 | 3; // 1: Ekonomik (₺), 2: Orta (₺₺), 3: Özel (₺₺₺)

export type IngredientCategory =
  | 'sebze'
  | 'protein'
  | 'bakliyat'
  | 'sut'
  | 'temel';

export interface IngredientItem {
  id: string;
  name: string;
  category: IngredientCategory;
  emoji: string;
  aisle: 'Manav' | 'Kasap & Şarküteri' | 'Süt & Kahvaltılık' | 'Bakliyat & Market';
}

export interface RecipeIngredient {
  ingredientId: string;
  amount: number;
  unit: string;
  note?: string;
}

export interface RecipeStep {
  instruction: string;
  timerMinutes?: number;
}

export interface Recipe {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  category: 'Ana Yemek' | 'Çorba' | 'Kahvaltı & Pratik' | 'Bowl & Salata' | 'Fırın & Tencere';
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  cost: CostLevel;
  calories: number;
  proteinGrams: number;
  onePot: boolean;
  profiles: ProfileTag[];
  gradient: [string, string];
  accentColor: string;
  chefTip: string;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
}

export type DayKey = 'pzt' | 'sal' | 'car' | 'per' | 'cum' | 'cmt' | 'paz';
export type MealSlot = 'ogle' | 'aksam';

export type WeeklyPlan = Record<DayKey, Record<MealSlot, string | null>>;

export interface CustomShoppingItem {
  id: string;
  name: string;
  amountLabel: string;
  aisle: IngredientItem['aisle'];
}

export interface ShoppingListEntry {
  key: string;
  ingredientId?: string;
  name: string;
  amountLabel: string;
  aisle: IngredientItem['aisle'];
  inFridge: boolean;
  checked: boolean;
  isCustom?: boolean;
  customId?: string;
  usedInRecipes: string[];
}

export interface FridgeMatchResult {
  recipe: Recipe;
  matchedCount: number;
  totalCount: number;
  matchPercent: number;
  missingIngredients: RecipeIngredient[];
}

export interface MatchSessionConfig {
  mode: 'pass_phone' | 'online_room';
  roomCode: string;
  playerOneName: string;
  playerTwoName: string;
  profileFilter: ProfileTag | 'hepsi';
  deckRecipeIds: string[];
}

export interface MatchSessionState {
  config: MatchSessionConfig;
  playerOneLikes: string[];
  playerTwoLikes: string[];
  mutualMatchIds: string[];
  status: 'setup' | 'player1' | 'handoff' | 'player2' | 'results';
}

export interface MatchSessionService {
  createSession(params: {
    playerOneName: string;
    playerTwoName: string;
    profileFilter: ProfileTag | 'hepsi';
    deckRecipeIds: string[];
    mode?: 'pass_phone' | 'online_room';
  }): MatchSessionState;
  recordSwipe(
    session: MatchSessionState,
    player: 1 | 2,
    recipeId: string,
    liked: boolean
  ): MatchSessionState;
  computeMutualMatches(session: MatchSessionState): string[];
}

export const PROFILE_META: Record<
  ProfileTag,
  { label: string; shortLabel: string; emoji: string; description: string }
> = {
  hizli: {
    label: '15 Dk / Tek Tencere',
    shortLabel: 'Hızlı',
    emoji: '⚡',
    description: 'Az bulaşık, maksimum hız',
  },
  ogrenci: {
    label: 'Öğrenci & Ekonomik',
    shortLabel: 'Ekonomik',
    emoji: '🪙',
    description: 'Cep dostu pratik lezzetler',
  },
  aile: {
    label: 'Klasik Ev Yemeği',
    shortLabel: 'Ev Yemeği',
    emoji: '🍲',
    description: 'Anne eli değmiş tencere yemekleri',
  },
  sporcu: {
    label: 'Sporcu / Protein',
    shortLabel: 'Protein',
    emoji: '💪',
    description: 'Yüksek proteinli dengeli tabaklar',
  },
  vejetaryen: {
    label: 'Vejetaryen / Sağlıklı',
    shortLabel: 'Vejetaryen',
    emoji: '🌿',
    description: 'Sebze ağırlıklı hafif seçenekler',
  },
};

export const DAYS_META: { key: DayKey; label: string; short: string }[] = [
  { key: 'pzt', label: 'Pazartesi', short: 'Pzt' },
  { key: 'sal', label: 'Salı', short: 'Sal' },
  { key: 'car', label: 'Çarşamba', short: 'Çar' },
  { key: 'per', label: 'Perşembe', short: 'Per' },
  { key: 'cum', label: 'Cuma', short: 'Cum' },
  { key: 'cmt', label: 'Cumartesi', short: 'Cmt' },
  { key: 'paz', label: 'Pazar', short: 'Paz' },
];
