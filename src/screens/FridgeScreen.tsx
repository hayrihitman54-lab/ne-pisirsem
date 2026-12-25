import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import {
  FRIDGE_PRESETS,
  INGREDIENT_CATEGORIES,
  INGREDIENT_MAP,
  INGREDIENTS,
} from '../data/ingredients';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { IngredientCategory } from '../types/models';
import {
  formatCost,
  getTotalMinutes,
  matchRecipesWithFridge,
} from '../services/recommendation';

export function FridgeScreen() {
  const {
    recipes,
    fridgeIds,
    toggleFridgeItem,
    applyFridgePreset,
    addFridgeItems,
    clearFridge,
    openRecipe,
    addIngredientsToShoppingList,
  } = useApp();

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<IngredientCategory>('sebze');
  const [scanning, setScanning] = useState(false);

  const fridgeSet = useMemo(() => new Set(fridgeIds), [fridgeIds]);

  const visibleIngredients = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr');
    if (q) {
      return INGREDIENTS.filter((item) =>
        item.name.toLocaleLowerCase('tr').includes(q)
      );
    }
    return INGREDIENTS.filter((item) => item.category === activeCategory);
  }, [search, activeCategory]);

  const matchedRecipes = useMemo(
    () => matchRecipesWithFridge(recipes, fridgeIds).slice(0, 10),
    [recipes, fridgeIds]
  );

  const readyNowCount = useMemo(
    () => matchedRecipes.filter((m) => m.matchPercent === 100).length,
    [matchedRecipes]
  );

  const handleDemoPhotoScan = () => {
    if (scanning) return;
    setScanning(true);
    setTimeout(() => {
      const detected = [
        'domates',
        'yesil_biber',
        'yumurta',
        'kasar',
        'mantar',
        'tavuk_gogsu',
        'yogurt',
        'marul',
      ];
      addFridgeItems(
        detected,
        '📸 Fotoğraftan 8 malzeme tespit edildi ve dolabına eklendi!'
      );
      setScanning(false);
    }, 950);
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
          <Text style={styles.eyebrow}>SIFIR İSRAF • ELİNDEKİLERLE PİŞİR</Text>
          <Text style={styles.heading}>Dolabımda Ne Var?</Text>
        </View>
        {fridgeIds.length > 0 && (
          <TouchableOpacity onPress={clearFridge} style={styles.clearBtn}>
            <Text style={styles.clearBtnText}>Temizle ({fridgeIds.length})</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Camera Photo Scan Demo Banner */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleDemoPhotoScan}
        style={[styles.scanCard, SHADOWS.soft]}
      >
        <View style={styles.scanIconBox}>
          {scanning ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <Ionicons name="camera-outline" size={22} color={COLORS.white} />
          )}
        </View>
        <View style={styles.scanBody}>
          <Text style={styles.scanTitle}>
            {scanning ? 'Dolap taranıyor...' : 'Buzdolabını Fotoğrafla Tara (Demo)'}
          </Text>
          <Text style={styles.scanSub}>
            Tek dokunuşla örnek dolap malzemelerini otomatik algılayıp eşleştir.
          </Text>
        </View>
        <Ionicons name="sparkles" size={18} color={COLORS.saffron} />
      </TouchableOpacity>

      {/* Quick Fridge Presets */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Hızlı Dolap Şablonları</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.presetsRow}
      >
        {FRIDGE_PRESETS.map((preset) => (
          <TouchableOpacity
            key={preset.id}
            activeOpacity={0.82}
            onPress={() => applyFridgePreset(preset.ingredientIds, preset.label)}
            style={[styles.presetCard, SHADOWS.soft]}
          >
            <Text style={styles.presetEmoji}>{preset.emoji}</Text>
            <Text style={styles.presetTitle}>{preset.label}</Text>
            <Text style={styles.presetSub} numberOfLines={1}>
              {preset.ingredientIds.length} malzeme
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Ingredient Picker */}
      <View style={[styles.pickerCard, SHADOWS.soft]}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={17} color={COLORS.inkMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Malzeme ara (ör. patates, tavuk, nohut)..."
            placeholderTextColor={COLORS.inkMuted}
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.inkMuted} />
            </TouchableOpacity>
          )}
        </View>

        {!search.trim() && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catTabs}
          >
            {INGREDIENT_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.key;
              return (
                <TouchableOpacity
                  key={cat.key}
                  onPress={() => setActiveCategory(cat.key)}
                  style={[styles.catTab, active && styles.catTabActive]}
                >
                  <Text
                    style={[styles.catTabText, active && styles.catTabTextActive]}
                  >
                    {cat.emoji} {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        <View style={styles.chipsWrap}>
          {visibleIngredients.map((item) => {
            const selected = fridgeSet.has(item.id);
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.75}
                onPress={() => toggleFridgeItem(item.id)}
                style={[styles.ingChip, selected && styles.ingChipSelected]}
              >
                <Text style={styles.ingEmoji}>{item.emoji}</Text>
                <Text
                  style={[
                    styles.ingLabel,
                    selected && styles.ingLabelSelected,
                  ]}
                >
                  {item.name}
                </Text>
                {selected && (
                  <Ionicons name="checkmark" size={14} color={COLORS.white} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Matched Recipes */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Elindekilerle Yapabileceklerin</Text>
        <View style={styles.readyBadge}>
          <Text style={styles.readyBadgeText}>
            {readyNowCount} tarif %100 hazır
          </Text>
        </View>
      </View>

      <View style={styles.resultsList}>
        {matchedRecipes.map(
          ({ recipe, matchPercent, missingIngredients }) => {
            const isFull = missingIngredients.length === 0;
            const missingNames = missingIngredients
              .slice(0, 3)
              .map((m) => INGREDIENT_MAP[m.ingredientId]?.name ?? m.ingredientId)
              .join(', ');

            return (
              <TouchableOpacity
                key={recipe.id}
                activeOpacity={0.85}
                onPress={() => openRecipe(recipe)}
                style={[styles.matchCard, SHADOWS.soft]}
              >
                <View style={styles.matchTop}>
                  <View
                    style={[
                      styles.matchEmojiBox,
                      { backgroundColor: recipe.gradient[0] },
                    ]}
                  >
                    <Text style={styles.matchEmoji}>{recipe.emoji}</Text>
                  </View>

                  <View style={styles.matchInfo}>
                    <Text style={styles.matchTitle} numberOfLines={1}>
                      {recipe.title}
                    </Text>
                    <Text style={styles.matchMeta}>
                      {getTotalMinutes(recipe)} dk • {formatCost(recipe.cost)} •{' '}
                      {recipe.proteinGrams}g protein
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.percentBadge,
                      isFull
                        ? styles.percentBadgeFull
                        : styles.percentBadgeMid,
                    ]}
                  >
                    <Text
                      style={[
                        styles.percentText,
                        isFull
                          ? styles.percentTextFull
                          : styles.percentTextMid,
                      ]}
                    >
                      %{matchPercent}
                    </Text>
                  </View>
                </View>

                <View style={styles.matchBottom}>
                  {isFull ? (
                    <Text style={styles.fullReadyText}>
                      ✓ Ekstra alışverişe gerek yok, hemen pişirebilirsin!
                    </Text>
                  ) : (
                    <>
                      <Text style={styles.missingText} numberOfLines={1}>
                        Eksik ({missingIngredients.length}): {missingNames}
                        {missingIngredients.length > 3 ? '...' : ''}
                      </Text>
                      <TouchableOpacity
                        onPress={() =>
                          addIngredientsToShoppingList(
                            missingIngredients.map((m) => m.ingredientId)
                          )
                        }
                        style={styles.addMissingBtn}
                      >
                        <Ionicons
                          name="cart-outline"
                          size={13}
                          color={COLORS.terracotta}
                        />
                        <Text style={styles.addMissingText}>Listeye Ekle</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              </TouchableOpacity>
            );
          }
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  content: {
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.olive,
    marginBottom: 2,
  },
  heading: {
    fontSize: 25,
    fontWeight: '900',
    color: COLORS.espresso,
  },
  clearBtn: {
    backgroundColor: COLORS.creamDeep,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkSecondary,
  },
  scanCard: {
    marginHorizontal: SPACING.lg,
    marginTop: 6,
    backgroundColor: COLORS.espresso,
    borderRadius: RADIUS.lg,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  scanIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanBody: {
    flex: 1,
    gap: 2,
  },
  scanTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.white,
  },
  scanSub: {
    fontSize: 12,
    color: '#D4C7BC',
    lineHeight: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    marginTop: 18,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.espresso,
  },
  readyBadge: {
    backgroundColor: COLORS.oliveLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  readyBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.oliveDark,
  },
  presetsRow: {
    paddingHorizontal: SPACING.lg,
    gap: 10,
    paddingBottom: 4,
  },
  presetCard: {
    width: 136,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 3,
  },
  presetEmoji: {
    fontSize: 22,
    marginBottom: 2,
  },
  presetTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.espresso,
  },
  presetSub: {
    fontSize: 11.5,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  pickerCard: {
    marginHorizontal: SPACING.lg,
    marginTop: 14,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.cream,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.espresso,
    padding: 0,
  },
  catTabs: {
    gap: 6,
  },
  catTab: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.cream,
  },
  catTabActive: {
    backgroundColor: COLORS.espresso,
  },
  catTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkSecondary,
  },
  catTabTextActive: {
    color: COLORS.white,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  ingChipSelected: {
    backgroundColor: COLORS.olive,
    borderColor: COLORS.olive,
  },
  ingEmoji: {
    fontSize: 14,
  },
  ingLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.espresso,
  },
  ingLabelSelected: {
    color: COLORS.white,
  },
  resultsList: {
    paddingHorizontal: SPACING.lg,
    gap: 10,
  },
  matchCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  matchTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  matchEmojiBox: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchEmoji: {
    fontSize: 25,
  },
  matchInfo: {
    flex: 1,
    gap: 2,
  },
  matchTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.espresso,
  },
  matchMeta: {
    fontSize: 12,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  percentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  percentBadgeFull: {
    backgroundColor: COLORS.oliveLight,
  },
  percentBadgeMid: {
    backgroundColor: COLORS.saffronLight,
  },
  percentText: {
    fontSize: 13,
    fontWeight: '800',
  },
  percentTextFull: {
    color: COLORS.oliveDark,
  },
  percentTextMid: {
    color: '#A16207',
  },
  matchBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  fullReadyText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.oliveDark,
  },
  missingText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.inkSecondary,
    fontWeight: '600',
  },
  addMissingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.terracottaLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  addMissingText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.terracotta,
  },
});
