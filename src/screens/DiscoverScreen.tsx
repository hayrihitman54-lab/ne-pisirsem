import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { ProfileChipBar } from '../components/ProfileChipBar';
import { SwipeDeck } from '../components/SwipeDeck';
import {
  filterRecipesByProfile,
  formatCost,
  getTotalMinutes,
  matchRecipesWithFridge,
} from '../services/recommendation';

export function DiscoverScreen() {
  const {
    recipes,
    fridgeIds,
    likedRecipeIds,
    skippedRecipeIds,
    activeProfile,
    setActiveProfile,
    likeRecipe,
    skipRecipe,
    toggleFavorite,
    resetDiscoverDeck,
    openRecipe,
    showToast,
  } = useApp();

  const [mode, setMode] = useState<'swipe' | 'favorites'>('swipe');
  const [onlyQuick, setOnlyQuick] = useState(false);
  const [onlyOnePot, setOnlyOnePot] = useState(false);
  const [swipedIds, setSwipedIds] = useState<string[]>([]);

  const deckItems = useMemo(() => {
    const filtered = filterRecipesByProfile(
      recipes,
      activeProfile,
      onlyQuick,
      onlyOnePot
    ).filter(
      (r) => !skippedRecipeIds.includes(r.id) && !swipedIds.includes(r.id)
    );

    return matchRecipesWithFridge(filtered, fridgeIds);
  }, [
    recipes,
    activeProfile,
    onlyQuick,
    onlyOnePot,
    skippedRecipeIds,
    swipedIds,
    fridgeIds,
  ]);

  const handleSwipeRight = (recipeId: string) => {
    setSwipedIds((prev) => (prev.includes(recipeId) ? prev : [...prev, recipeId]));
    likeRecipe(recipeId);
  };

  const handleSwipeLeft = (recipeId: string) => {
    setSwipedIds((prev) => (prev.includes(recipeId) ? prev : [...prev, recipeId]));
    skipRecipe(recipeId);
  };

  const handleResetDeck = () => {
    setSwipedIds([]);
    resetDiscoverDeck();
  };

  const favoriteItems = useMemo(() => {
    const favRecipes = recipes.filter((r) => likedRecipeIds.includes(r.id));
    return matchRecipesWithFridge(favRecipes, fridgeIds);
  }, [recipes, likedRecipeIds, fridgeIds]);

  const handleRandomPick = () => {
    const pool = deckItems.length > 0 ? deckItems : matchRecipesWithFridge(recipes, fridgeIds);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    if (chosen) {
      showToast(`Bugünün seçimi: ${chosen.recipe.title}!`);
      openRecipe(chosen.recipe);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>KARAR YORGUNLUĞUNA SON</Text>
          <Text style={styles.heading}>Ne Pişirsem?</Text>
        </View>

        <View style={styles.segmentWrap}>
          <TouchableOpacity
            onPress={() => setMode('swipe')}
            style={[styles.segmentBtn, mode === 'swipe' && styles.segmentActive]}
          >
            <Text
              style={[
                styles.segmentText,
                mode === 'swipe' && styles.segmentTextActive,
              ]}
            >
              Keşfet
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMode('favorites')}
            style={[
              styles.segmentBtn,
              mode === 'favorites' && styles.segmentActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                mode === 'favorites' && styles.segmentTextActive,
              ]}
            >
              Favoriler ({likedRecipeIds.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {mode === 'swipe' ? (
        <>
          {/* Profile Chips */}
          <ProfileChipBar
            selected={activeProfile}
            onSelect={setActiveProfile}
          />

          {/* Quick Constraint Toggles */}
          <View style={styles.quickToggles}>
            <TouchableOpacity
              onPress={() => setOnlyQuick((v) => !v)}
              style={[styles.togglePill, onlyQuick && styles.togglePillActive]}
            >
              <Ionicons
                name="flash-outline"
                size={14}
                color={onlyQuick ? COLORS.white : COLORS.oliveDark}
              />
              <Text
                style={[
                  styles.toggleText,
                  onlyQuick && styles.toggleTextActive,
                ]}
              >
                ≤ 18 dk
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setOnlyOnePot((v) => !v)}
              style={[styles.togglePill, onlyOnePot && styles.togglePillActive]}
            >
              <Ionicons
                name="restaurant-outline"
                size={14}
                color={onlyOnePot ? COLORS.white : COLORS.oliveDark}
              />
              <Text
                style={[
                  styles.toggleText,
                  onlyOnePot && styles.toggleTextActive,
                ]}
              >
                Tek Tencere
              </Text>
            </TouchableOpacity>

            {(onlyQuick || onlyOnePot || activeProfile !== 'hepsi') && (
              <TouchableOpacity
                onPress={() => {
                  setOnlyQuick(false);
                  setOnlyOnePot(false);
                  setActiveProfile('hepsi');
                }}
                style={styles.clearLink}
              >
                <Text style={styles.clearLinkText}>Sıfırla</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Swipe Deck */}
          <View style={styles.deckSection}>
            <SwipeDeck
              items={deckItems}
              onSwipeRight={(recipe) => handleSwipeRight(recipe.id)}
              onSwipeLeft={(recipe) => handleSwipeLeft(recipe.id)}
              onPressDetail={openRecipe}
              onRandomPick={handleRandomPick}
              onReset={handleResetDeck}
            />
          </View>
        </>
      ) : (
        <View style={styles.favoritesList}>
          {favoriteItems.length === 0 ? (
            <View style={[styles.emptyFav, SHADOWS.soft]}>
              <Text style={styles.emptyFavEmoji}>🧡</Text>
              <Text style={styles.emptyFavTitle}>Henüz favori tarifin yok</Text>
              <Text style={styles.emptyFavSub}>
                Keşfet sekmesinde beğendiğin yemekleri sağa kaydırarak buraya
                kaydedebilirsin.
              </Text>
            </View>
          ) : (
            favoriteItems.map(({ recipe, matchPercent, missingIngredients }) => (
              <TouchableOpacity
                key={recipe.id}
                activeOpacity={0.85}
                onPress={() => openRecipe(recipe)}
                style={[styles.favCard, SHADOWS.soft]}
              >
                <View
                  style={[
                    styles.favIconWrap,
                    { backgroundColor: recipe.gradient[0] },
                  ]}
                >
                  <Text style={styles.favEmoji}>{recipe.emoji}</Text>
                </View>

                <View style={styles.favBody}>
                  <Text style={styles.favTitle} numberOfLines={1}>
                    {recipe.title}
                  </Text>
                  <Text style={styles.favMeta}>
                    {getTotalMinutes(recipe)} dk • {formatCost(recipe.cost)} •{' '}
                    {recipe.proteinGrams}g protein
                  </Text>
                  <Text
                    style={[
                      styles.favMatch,
                      missingIngredients.length === 0 && styles.favMatchFull,
                    ]}
                  >
                    {missingIngredients.length === 0
                      ? '✓ Tüm malzemeler dolabında var'
                      : `%${matchPercent} dolap uyumu (${missingIngredients.length} eksik)`}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => toggleFavorite(recipe.id)}
                  hitSlop={10}
                  style={styles.heartBtn}
                >
                  <Ionicons name="heart" size={22} color={COLORS.terracotta} />
                </TouchableOpacity>
              </TouchableOpacity>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  content: {
    paddingBottom: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    gap: 10,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.olive,
    marginBottom: 2,
  },
  heading: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.espresso,
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.creamDeep,
    padding: 3,
    borderRadius: RADIUS.pill,
  },
  segmentBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  segmentActive: {
    backgroundColor: COLORS.surface,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkSecondary,
  },
  segmentTextActive: {
    color: COLORS.espresso,
  },
  quickToggles: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: 6,
    paddingBottom: 10,
    gap: 8,
  },
  togglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.oliveLight,
    borderWidth: 1,
    borderColor: '#D4E2D0',
  },
  togglePillActive: {
    backgroundColor: COLORS.olive,
    borderColor: COLORS.olive,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.oliveDark,
  },
  toggleTextActive: {
    color: COLORS.white,
  },
  clearLink: {
    marginLeft: 'auto',
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  clearLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.terracotta,
  },
  deckSection: {
    marginTop: 4,
  },
  favoritesList: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    gap: 10,
  },
  emptyFav: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyFavEmoji: {
    fontSize: 40,
  },
  emptyFavTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.espresso,
  },
  emptyFavSub: {
    fontSize: 13.5,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  favCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  favIconWrap: {
    width: 54,
    height: 54,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favEmoji: {
    fontSize: 28,
  },
  favBody: {
    flex: 1,
    gap: 2,
  },
  favTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.espresso,
  },
  favMeta: {
    fontSize: 12,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  favMatch: {
    fontSize: 12,
    color: COLORS.inkSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  favMatchFull: {
    color: COLORS.oliveDark,
  },
  heartBtn: {
    padding: 6,
  },
});
