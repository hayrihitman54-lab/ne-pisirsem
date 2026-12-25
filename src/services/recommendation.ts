import { INGREDIENT_MAP } from '../data/ingredients';
import { RECIPE_MAP } from '../data/recipes';
import {
  CustomShoppingItem,
  DAYS_META,
  FridgeMatchResult,
  ProfileTag,
  Recipe,
  ShoppingListEntry,
  WeeklyPlan,
} from '../types/models';
import { createEmptyWeeklyPlan } from './storage';

export function getTotalMinutes(recipe: Recipe): number {
  return recipe.prepMinutes + recipe.cookMinutes;
}

export function formatCost(cost: Recipe['cost']): string {
  return '₺'.repeat(cost);
}

export function formatAmount(amount: number): string {
  if (Number.isInteger(amount)) return String(amount);
  const rounded = Math.round(amount * 10) / 10;
  return String(rounded).replace('.', ',');
}

export function filterRecipesByProfile(
  recipes: Recipe[],
  profile: ProfileTag | 'hepsi',
  onlyQuick?: boolean,
  onlyOnePot?: boolean
): Recipe[] {
  return recipes.filter((r) => {
    if (profile !== 'hepsi' && !r.profiles.includes(profile)) {
      return false;
    }
    if (onlyQuick && getTotalMinutes(r) > 18) {
      return false;
    }
    if (onlyOnePot && !r.onePot) {
      return false;
    }
    return true;
  });
}

export function matchRecipesWithFridge(
  recipes: Recipe[],
  fridgeIds: string[]
): FridgeMatchResult[] {
  const fridgeSet = new Set(fridgeIds);
  return recipes
    .map((recipe) => {
      const totalCount = recipe.ingredients.length;
      const missingIngredients = recipe.ingredients.filter(
        (ing) => !fridgeSet.has(ing.ingredientId)
      );
      const matchedCount = totalCount - missingIngredients.length;
      const matchPercent =
        totalCount === 0 ? 0 : Math.round((matchedCount / totalCount) * 100);

      return {
        recipe,
        matchedCount,
        totalCount,
        matchPercent,
        missingIngredients,
      };
    })
    .sort((a, b) => {
      if (b.matchPercent !== a.matchPercent) return b.matchPercent - a.matchPercent;
      if (a.missingIngredients.length !== b.missingIngredients.length) {
        return a.missingIngredients.length - b.missingIngredients.length;
      }
      return getTotalMinutes(a.recipe) - getTotalMinutes(b.recipe);
    });
}

export function generateSmartWeeklyPlan(
  recipes: Recipe[],
  profile: ProfileTag | 'hepsi',
  fridgeIds: string[]
): WeeklyPlan {
  const filtered = filterRecipesByProfile(recipes, profile);
  const pool = filtered.length >= 6 ? filtered : recipes;
  const ranked = matchRecipesWithFridge(pool, fridgeIds).map((m) => m.recipe);

  // Add gentle shuffle within top/middle tiers so regenerating yields fresh menus
  const shuffled = [...ranked];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.max(0, i - Math.floor(Math.random() * 4));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const lightPool = shuffled.filter(
    (r) =>
      r.category === 'Çorba' ||
      r.category === 'Bowl & Salata' ||
      r.category === 'Kahvaltı & Pratik'
  );
  const mainPool = shuffled.filter(
    (r) => r.category === 'Ana Yemek' || r.category === 'Fırın & Tencere'
  );

  const plan = createEmptyWeeklyPlan();
  let lightIdx = 0;
  let mainIdx = 0;

  for (const day of DAYS_META) {
    const ogleRecipe =
      lightPool.length > 0
        ? lightPool[lightIdx++ % lightPool.length]
        : shuffled[lightIdx++ % shuffled.length];
    const aksamRecipe =
      mainPool.length > 0
        ? mainPool[mainIdx++ % mainPool.length]
        : shuffled[(mainIdx++ + 3) % shuffled.length];

    plan[day.key] = {
      ogle: ogleRecipe?.id ?? null,
      aksam: aksamRecipe?.id ?? null,
    };
  }

  return plan;
}

export function buildShoppingList(params: {
  weeklyPlan: WeeklyPlan;
  fridgeIds: string[];
  customItems: CustomShoppingItem[];
  checkedKeys: string[];
  extraIngredientIds: string[];
}): {
  toBuy: ShoppingListEntry[];
  alreadyInFridge: ShoppingListEntry[];
  totalPlannedMeals: number;
} {
  const {
    weeklyPlan,
    fridgeIds,
    customItems,
    checkedKeys,
    extraIngredientIds,
  } = params;
  const fridgeSet = new Set(fridgeIds);
  const checkedSet = new Set(checkedKeys);

  interface Bucket {
    ingredientId: string;
    units: Record<string, number>;
    recipes: Set<string>;
  }

  const buckets = new Map<string, Bucket>();
  let totalPlannedMeals = 0;

  for (const day of DAYS_META) {
    const slots = weeklyPlan[day.key];
    for (const recipeId of [slots.ogle, slots.aksam]) {
      if (!recipeId) continue;
      const recipe = RECIPE_MAP[recipeId];
      if (!recipe) continue;
      totalPlannedMeals += 1;

      for (const ing of recipe.ingredients) {
        const existing = buckets.get(ing.ingredientId) ?? {
          ingredientId: ing.ingredientId,
          units: {},
          recipes: new Set<string>(),
        };
        existing.units[ing.unit] = (existing.units[ing.unit] ?? 0) + ing.amount;
        existing.recipes.add(recipe.title);
        buckets.set(ing.ingredientId, existing);
      }
    }
  }

  // Also include ingredients explicitly sent from Fridge or Recipe Detail
  for (const extraId of extraIngredientIds) {
    if (!buckets.has(extraId) && INGREDIENT_MAP[extraId]) {
      buckets.set(extraId, {
        ingredientId: extraId,
        units: { paket: 1 },
        recipes: new Set(['Tariften eklendi']),
      });
    }
  }

  const toBuy: ShoppingListEntry[] = [];
  const alreadyInFridge: ShoppingListEntry[] = [];

  for (const [ingredientId, bucket] of buckets.entries()) {
    const meta = INGREDIENT_MAP[ingredientId];
    if (!meta) continue;
    const amountLabel = Object.entries(bucket.units)
      .map(([unit, amt]) => `${formatAmount(amt)} ${unit}`)
      .join(' + ');
    const key = `ing_${ingredientId}`;
    const inFridge = fridgeSet.has(ingredientId);
    const entry: ShoppingListEntry = {
      key,
      ingredientId,
      name: meta.name,
      amountLabel,
      aisle: meta.aisle,
      inFridge,
      checked: checkedSet.has(key),
      usedInRecipes: Array.from(bucket.recipes),
    };
    if (inFridge) {
      alreadyInFridge.push(entry);
    } else {
      toBuy.push(entry);
    }
  }

  for (const custom of customItems) {
    const key = `custom_${custom.id}`;
    toBuy.push({
      key,
      name: custom.name,
      amountLabel: custom.amountLabel || '1 adet',
      aisle: custom.aisle,
      inFridge: false,
      checked: checkedSet.has(key),
      isCustom: true,
      customId: custom.id,
      usedInRecipes: ['Manuel eklendi'],
    });
  }

  toBuy.sort((a, b) => {
    if (a.checked !== b.checked) return a.checked ? 1 : -1;
    return a.aisle.localeCompare(b.aisle, 'tr');
  });

  alreadyInFridge.sort((a, b) => a.name.localeCompare(b.name, 'tr'));

  return { toBuy, alreadyInFridge, totalPlannedMeals };
}
