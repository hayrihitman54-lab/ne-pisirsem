import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CustomShoppingItem,
  DAYS_META,
  DayKey,
  ProfileTag,
  WeeklyPlan,
} from '../types/models';
import { DEFAULT_FRIDGE_IDS } from '../data/ingredients';

const STORAGE_KEY = 'ne_pisirsem_state_v1';

export interface PersistedAppState {
  fridgeIds: string[];
  likedRecipeIds: string[];
  skippedRecipeIds: string[];
  weeklyPlan: WeeklyPlan;
  customShoppingItems: CustomShoppingItem[];
  checkedShoppingKeys: string[];
  extraShoppingIngredientIds: string[];
  activeProfile: ProfileTag | 'hepsi';
}

export function createEmptyWeeklyPlan(): WeeklyPlan {
  const plan = {} as WeeklyPlan;
  for (const day of DAYS_META) {
    plan[day.key as DayKey] = { ogle: null, aksam: null };
  }
  return plan;
}

export function createStarterWeeklyPlan(): WeeklyPlan {
  const plan = createEmptyWeeklyPlan();
  plan.pzt = { ogle: 'mercimek-corbasi', aksam: 'tavuk-sote' };
  plan.sal = { ogle: 'ton-balikli-salata', aksam: 'salcali-makarna' };
  plan.car = { ogle: 'nohutlu-bowl', aksam: 'kiymali-patates' };
  plan.per = { ogle: 'menemen', aksam: 'izgara-tavuk-bulgur' };
  plan.cum = { ogle: 'tavuklu-wrap', aksam: 'firinda-mucver' };
  return plan;
}

export const DEFAULT_APP_STATE: PersistedAppState = {
  fridgeIds: DEFAULT_FRIDGE_IDS,
  likedRecipeIds: ['menemen', 'tavuk-sote', 'izgara-tavuk-bulgur'],
  skippedRecipeIds: [],
  weeklyPlan: createStarterWeeklyPlan(),
  customShoppingItems: [],
  checkedShoppingKeys: [],
  extraShoppingIngredientIds: [],
  activeProfile: 'hepsi',
};

export async function loadAppState(): Promise<PersistedAppState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    return {
      ...DEFAULT_APP_STATE,
      ...parsed,
      weeklyPlan: {
        ...createEmptyWeeklyPlan(),
        ...(parsed.weeklyPlan ?? DEFAULT_APP_STATE.weeklyPlan),
      },
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export async function saveAppState(state: PersistedAppState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Non-fatal in private browsing or restricted storage environments
  }
}
