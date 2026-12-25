import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { RECIPES } from '../data/recipes';
import {
  CustomShoppingItem,
  DayKey,
  IngredientItem,
  MealSlot,
  ProfileTag,
  Recipe,
  WeeklyPlan,
} from '../types/models';
import {
  DEFAULT_APP_STATE,
  PersistedAppState,
  createEmptyWeeklyPlan,
  loadAppState,
  saveAppState,
} from '../services/storage';
import { generateSmartWeeklyPlan } from '../services/recommendation';

interface AppContextValue {
  hydrated: boolean;
  recipes: Recipe[];
  fridgeIds: string[];
  likedRecipeIds: string[];
  skippedRecipeIds: string[];
  weeklyPlan: WeeklyPlan;
  customShoppingItems: CustomShoppingItem[];
  checkedShoppingKeys: string[];
  extraShoppingIngredientIds: string[];
  activeProfile: ProfileTag | 'hepsi';
  selectedRecipe: Recipe | null;
  toastMessage: string | null;

  openRecipe: (recipe: Recipe) => void;
  closeRecipe: () => void;
  showToast: (msg: string) => void;

  setActiveProfile: (profile: ProfileTag | 'hepsi') => void;
  toggleFridgeItem: (ingredientId: string) => void;
  applyFridgePreset: (ingredientIds: string[], presetLabel: string) => void;
  addFridgeItems: (ingredientIds: string[], toast?: string) => void;
  clearFridge: () => void;

  likeRecipe: (recipeId: string) => void;
  skipRecipe: (recipeId: string) => void;
  toggleFavorite: (recipeId: string) => void;
  resetDiscoverDeck: () => void;

  setMealSlot: (day: DayKey, slot: MealSlot, recipeId: string | null) => void;
  autoGenerateWeek: (profile?: ProfileTag | 'hepsi') => void;
  clearWeeklyPlan: () => void;

  toggleShoppingKey: (key: string) => void;
  addCustomShoppingItem: (
    name: string,
    amountLabel: string,
    aisle: IngredientItem['aisle']
  ) => void;
  removeCustomShoppingItem: (id: string) => void;
  addIngredientsToShoppingList: (ingredientIds: string[]) => void;
  clearCheckedShopping: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedAppState>(DEFAULT_APP_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadAppState().then((loaded) => {
      if (active) {
        setState(loaded);
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveAppState(state);
  }, [state, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const setActiveProfile = useCallback((profile: ProfileTag | 'hepsi') => {
    setState((prev) => ({ ...prev, activeProfile: profile }));
  }, []);

  const toggleFridgeItem = useCallback((ingredientId: string) => {
    setState((prev) => {
      const exists = prev.fridgeIds.includes(ingredientId);
      return {
        ...prev,
        fridgeIds: exists
          ? prev.fridgeIds.filter((id) => id !== ingredientId)
          : [...prev.fridgeIds, ingredientId],
      };
    });
  }, []);

  const applyFridgePreset = useCallback(
    (ingredientIds: string[], presetLabel: string) => {
      setState((prev) => ({ ...prev, fridgeIds: [...ingredientIds] }));
      showToast(`${presetLabel} dolaba yüklendi!`);
    },
    [showToast]
  );

  const addFridgeItems = useCallback(
    (ingredientIds: string[], toast?: string) => {
      setState((prev) => {
        const merged = Array.from(new Set([...prev.fridgeIds, ...ingredientIds]));
        return { ...prev, fridgeIds: merged };
      });
      if (toast) showToast(toast);
    },
    [showToast]
  );

  const clearFridge = useCallback(() => {
    setState((prev) => ({ ...prev, fridgeIds: [] }));
    showToast('Dolap temizlendi.');
  }, [showToast]);

  const likeRecipe = useCallback(
    (recipeId: string) => {
      setState((prev) => ({
        ...prev,
        likedRecipeIds: prev.likedRecipeIds.includes(recipeId)
          ? prev.likedRecipeIds
          : [recipeId, ...prev.likedRecipeIds],
        skippedRecipeIds: prev.skippedRecipeIds.filter((id) => id !== recipeId),
      }));
      showToast('Favorilere eklendi!');
    },
    [showToast]
  );

  const skipRecipe = useCallback((recipeId: string) => {
    setState((prev) => ({
      ...prev,
      skippedRecipeIds: prev.skippedRecipeIds.includes(recipeId)
        ? prev.skippedRecipeIds
        : [...prev.skippedRecipeIds, recipeId],
    }));
  }, []);

  const toggleFavorite = useCallback((recipeId: string) => {
    setState((prev) => {
      const isLiked = prev.likedRecipeIds.includes(recipeId);
      return {
        ...prev,
        likedRecipeIds: isLiked
          ? prev.likedRecipeIds.filter((id) => id !== recipeId)
          : [recipeId, ...prev.likedRecipeIds],
      };
    });
  }, []);

  const resetDiscoverDeck = useCallback(() => {
    setState((prev) => ({ ...prev, skippedRecipeIds: [] }));
    showToast('Tüm tarifler yeniden sıralandı!');
  }, [showToast]);

  const setMealSlot = useCallback(
    (day: DayKey, slot: MealSlot, recipeId: string | null) => {
      setState((prev) => ({
        ...prev,
        weeklyPlan: {
          ...prev.weeklyPlan,
          [day]: {
            ...prev.weeklyPlan[day],
            [slot]: recipeId,
          },
        },
      }));
      if (recipeId) {
        showToast('Haftalık menü güncellendi!');
      }
    },
    [showToast]
  );

  const autoGenerateWeek = useCallback(
    (profile?: ProfileTag | 'hepsi') => {
      setState((prev) => {
        const targetProfile = profile ?? prev.activeProfile;
        const generated = generateSmartWeeklyPlan(
          RECIPES,
          targetProfile,
          prev.fridgeIds
        );
        return {
          ...prev,
          weeklyPlan: generated,
        };
      });
      showToast('Haftalık menü ve alışveriş listesi hazır!');
    },
    [showToast]
  );

  const clearWeeklyPlan = useCallback(() => {
    setState((prev) => ({ ...prev, weeklyPlan: createEmptyWeeklyPlan() }));
    showToast('Haftalık plan temizlendi.');
  }, [showToast]);

  const toggleShoppingKey = useCallback((key: string) => {
    setState((prev) => {
      const checked = prev.checkedShoppingKeys.includes(key);
      return {
        ...prev,
        checkedShoppingKeys: checked
          ? prev.checkedShoppingKeys.filter((k) => k !== key)
          : [...prev.checkedShoppingKeys, key],
      };
    });
  }, []);

  const addCustomShoppingItem = useCallback(
    (name: string, amountLabel: string, aisle: IngredientItem['aisle']) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const item: CustomShoppingItem = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        amountLabel: amountLabel.trim() || '1 adet',
        aisle,
      };
      setState((prev) => ({
        ...prev,
        customShoppingItems: [item, ...prev.customShoppingItems],
      }));
      showToast(`"${trimmed}" alışveriş listesine eklendi.`);
    },
    [showToast]
  );

  const removeCustomShoppingItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customShoppingItems: prev.customShoppingItems.filter((i) => i.id !== id),
      checkedShoppingKeys: prev.checkedShoppingKeys.filter(
        (k) => k !== `custom_${id}`
      ),
    }));
  }, []);

  const addIngredientsToShoppingList = useCallback(
    (ingredientIds: string[]) => {
      if (ingredientIds.length === 0) return;
      setState((prev) => ({
        ...prev,
        extraShoppingIngredientIds: Array.from(
          new Set([...prev.extraShoppingIngredientIds, ...ingredientIds])
        ),
      }));
      showToast(`${ingredientIds.length} eksik malzeme alışveriş listesine eklendi!`);
    },
    [showToast]
  );

  const clearCheckedShopping = useCallback(() => {
    setState((prev) => {
      const checkedSet = new Set(prev.checkedShoppingKeys);
      return {
        ...prev,
        customShoppingItems: prev.customShoppingItems.filter(
          (item) => !checkedSet.has(`custom_${item.id}`)
        ),
        extraShoppingIngredientIds: prev.extraShoppingIngredientIds.filter(
          (id) => !checkedSet.has(`ing_${id}`)
        ),
        checkedShoppingKeys: [],
      };
    });
    showToast('Alınan ürünler temizlendi.');
  }, [showToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      recipes: RECIPES,
      fridgeIds: state.fridgeIds,
      likedRecipeIds: state.likedRecipeIds,
      skippedRecipeIds: state.skippedRecipeIds,
      weeklyPlan: state.weeklyPlan,
      customShoppingItems: state.customShoppingItems,
      checkedShoppingKeys: state.checkedShoppingKeys,
      extraShoppingIngredientIds: state.extraShoppingIngredientIds,
      activeProfile: state.activeProfile,
      selectedRecipe,
      toastMessage,
      openRecipe: (recipe) => setSelectedRecipe(recipe),
      closeRecipe: () => setSelectedRecipe(null),
      showToast,
      setActiveProfile,
      toggleFridgeItem,
      applyFridgePreset,
      addFridgeItems,
      clearFridge,
      likeRecipe,
      skipRecipe,
      toggleFavorite,
      resetDiscoverDeck,
      setMealSlot,
      autoGenerateWeek,
      clearWeeklyPlan,
      toggleShoppingKey,
      addCustomShoppingItem,
      removeCustomShoppingItem,
      addIngredientsToShoppingList,
      clearCheckedShopping,
    }),
    [
      hydrated,
      state,
      selectedRecipe,
      toastMessage,
      showToast,
      setActiveProfile,
      toggleFridgeItem,
      applyFridgePreset,
      addFridgeItems,
      clearFridge,
      likeRecipe,
      skipRecipe,
      toggleFavorite,
      resetDiscoverDeck,
      setMealSlot,
      autoGenerateWeek,
      clearWeeklyPlan,
      toggleShoppingKey,
      addCustomShoppingItem,
      removeCustomShoppingItem,
      addIngredientsToShoppingList,
      clearCheckedShopping,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
