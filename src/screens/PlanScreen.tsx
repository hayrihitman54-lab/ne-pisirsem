import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RECIPE_MAP } from '../data/recipes';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import {
  DAYS_META,
  DayKey,
  IngredientItem,
  MealSlot,
  ProfileTag,
} from '../types/models';
import { ProfileChipBar } from '../components/ProfileChipBar';
import {
  buildShoppingList,
  getTotalMinutes,
} from '../services/recommendation';

const AISLES: IngredientItem['aisle'][] = [
  'Manav',
  'Kasap & Şarküteri',
  'Süt & Kahvaltılık',
  'Bakliyat & Market',
];

export function PlanScreen() {
  const {
    recipes,
    fridgeIds,
    weeklyPlan,
    customShoppingItems,
    checkedShoppingKeys,
    extraShoppingIngredientIds,
    activeProfile,
    setMealSlot,
    autoGenerateWeek,
    clearWeeklyPlan,
    toggleShoppingKey,
    addCustomShoppingItem,
    removeCustomShoppingItem,
    clearCheckedShopping,
    openRecipe,
  } = useApp();

  const [subTab, setSubTab] = useState<'plan' | 'shopping'>('plan');
  const [genProfile, setGenProfile] = useState<ProfileTag | 'hepsi'>(
    activeProfile
  );
  const [pickerTarget, setPickerTarget] = useState<{
    day: DayKey;
    slot: MealSlot;
    dayLabel: string;
  } | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');

  const [newItemName, setNewItemName] = useState('');
  const [newItemAmount, setNewItemAmount] = useState('');
  const [newItemAisle, setNewItemAisle] =
    useState<IngredientItem['aisle']>('Bakliyat & Market');

  const { toBuy, alreadyInFridge, totalPlannedMeals } = useMemo(
    () =>
      buildShoppingList({
        weeklyPlan,
        fridgeIds,
        customItems: customShoppingItems,
        checkedKeys: checkedShoppingKeys,
        extraIngredientIds: extraShoppingIngredientIds,
      }),
    [
      weeklyPlan,
      fridgeIds,
      customShoppingItems,
      checkedShoppingKeys,
      extraShoppingIngredientIds,
    ]
  );

  const groupedToBuy = useMemo(() => {
    const groups: Record<string, typeof toBuy> = {};
    for (const entry of toBuy) {
      if (!groups[entry.aisle]) groups[entry.aisle] = [];
      groups[entry.aisle].push(entry);
    }
    return Object.entries(groups);
  }, [toBuy]);

  const remainingToBuyCount = useMemo(
    () => toBuy.filter((i) => !i.checked).length,
    [toBuy]
  );

  const pickerRecipes = useMemo(() => {
    const q = pickerSearch.trim().toLocaleLowerCase('tr');
    if (!q) return recipes;
    return recipes.filter(
      (r) =>
        r.title.toLocaleLowerCase('tr').includes(q) ||
        r.category.toLocaleLowerCase('tr').includes(q)
    );
  }, [recipes, pickerSearch]);

  const handleAddCustom = () => {
    if (!newItemName.trim()) return;
    addCustomShoppingItem(newItemName, newItemAmount, newItemAisle);
    setNewItemName('');
    setNewItemAmount('');
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>HAFTALIK DÜZEN & AKILLI MARKET</Text>
            <Text style={styles.heading}>Plan & Alışveriş</Text>
          </View>

          <View style={styles.segmentWrap}>
            <TouchableOpacity
              onPress={() => setSubTab('plan')}
              style={[
                styles.segmentBtn,
                subTab === 'plan' && styles.segmentActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  subTab === 'plan' && styles.segmentTextActive,
                ]}
              >
                Menü ({totalPlannedMeals})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSubTab('shopping')}
              style={[
                styles.segmentBtn,
                subTab === 'shopping' && styles.segmentActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  subTab === 'shopping' && styles.segmentTextActive,
                ]}
              >
                Liste ({remainingToBuyCount})
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {subTab === 'plan' ? (
          <>
            {/* Smart Auto-Generator Card */}
            <View style={[styles.generatorCard, SHADOWS.soft]}>
              <View style={styles.genHeader}>
                <View style={styles.genTitleWrap}>
                  <Text style={styles.genTitle}>
                    ✨ Otomatik Haftalık Menü Oluştur
                  </Text>
                  <Text style={styles.genSub}>
                    Dolabındaki malzemeleri önceliklendirerek 7 günlük dengeli
                    menü kurar.
                  </Text>
                </View>
              </View>

              <ProfileChipBar
                selected={genProfile}
                onSelect={setGenProfile}
                compact
              />

              <View style={styles.genActions}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => autoGenerateWeek(genProfile)}
                  style={styles.genPrimaryBtn}
                >
                  <Ionicons name="sparkles" size={16} color={COLORS.white} />
                  <Text style={styles.genPrimaryText}>Haftayı Planla</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={clearWeeklyPlan}
                  style={styles.genSecondaryBtn}
                >
                  <Text style={styles.genSecondaryText}>Temizle</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* 7-Day Grid */}
            <View style={styles.daysList}>
              {DAYS_META.map((day) => {
                const slots = weeklyPlan[day.key];
                return (
                  <View key={day.key} style={[styles.dayCard, SHADOWS.soft]}>
                    <View style={styles.dayHeader}>
                      <View style={styles.dayPill}>
                        <Text style={styles.dayPillText}>{day.short}</Text>
                      </View>
                      <Text style={styles.dayName}>{day.label}</Text>
                    </View>

                    {(['ogle', 'aksam'] as MealSlot[]).map((slot) => {
                      const recipeId = slots[slot];
                      const recipe = recipeId ? RECIPE_MAP[recipeId] : null;
                      const slotLabel = slot === 'ogle' ? 'Öğle' : 'Akşam';

                      return (
                        <View key={slot} style={styles.slotRow}>
                          <Text style={styles.slotLabel}>{slotLabel}</Text>
                          {recipe ? (
                            <TouchableOpacity
                              activeOpacity={0.82}
                              onPress={() => openRecipe(recipe)}
                              style={styles.slotFilled}
                            >
                              <Text style={styles.slotEmoji}>
                                {recipe.emoji}
                              </Text>
                              <View style={styles.slotInfo}>
                                <Text
                                  style={styles.slotTitle}
                                  numberOfLines={1}
                                >
                                  {recipe.title}
                                </Text>
                                <Text style={styles.slotMeta}>
                                  {getTotalMinutes(recipe)} dk •{' '}
                                  {recipe.proteinGrams}g P
                                </Text>
                              </View>
                              <TouchableOpacity
                                hitSlop={8}
                                onPress={() =>
                                  setPickerTarget({
                                    day: day.key,
                                    slot,
                                    dayLabel: day.label,
                                  })
                                }
                                style={styles.slotActionIcon}
                              >
                                <Ionicons
                                  name="swap-horizontal"
                                  size={16}
                                  color={COLORS.inkMuted}
                                />
                              </TouchableOpacity>
                              <TouchableOpacity
                                hitSlop={8}
                                onPress={() => setMealSlot(day.key, slot, null)}
                                style={styles.slotActionIcon}
                              >
                                <Ionicons
                                  name="close"
                                  size={16}
                                  color={COLORS.inkMuted}
                                />
                              </TouchableOpacity>
                            </TouchableOpacity>
                          ) : (
                            <TouchableOpacity
                              activeOpacity={0.75}
                              onPress={() =>
                                setPickerTarget({
                                  day: day.key,
                                  slot,
                                  dayLabel: day.label,
                                })
                              }
                              style={styles.slotEmpty}
                            >
                              <Ionicons
                                name="add-circle-outline"
                                size={17}
                                color={COLORS.terracotta}
                              />
                              <Text style={styles.slotEmptyText}>
                                Yemek seç
                              </Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      );
                    })}
                  </View>
                );
              })}
            </View>
          </>
        ) : (
          <View style={styles.shoppingContainer}>
            {/* Zero-waste savings banner */}
            <View style={[styles.wasteCard, SHADOWS.soft]}>
              <View style={styles.wasteIconWrap}>
                <Ionicons name="leaf" size={20} color={COLORS.white} />
              </View>
              <View style={styles.wasteBody}>
                <Text style={styles.wasteTitle}>
                  Dolabında zaten {alreadyInFridge.length} malzeme var!
                </Text>
                <Text style={styles.wasteSub}>
                  Haftalık planın için gereken malzemelerden dolabındakileri
                  otomatik düştük — sadece eksikleri al.
                </Text>
              </View>
            </View>

            {/* Quick Add Custom Item */}
            <View style={[styles.addCard, SHADOWS.soft]}>
              <Text style={styles.addCardTitle}>Ekstra Ürün Ekle</Text>
              <View style={styles.addInputsRow}>
                <TextInput
                  value={newItemName}
                  onChangeText={setNewItemName}
                  placeholder="Ürün (ör. Zeytin)"
                  placeholderTextColor={COLORS.inkMuted}
                  style={[styles.input, { flex: 1.5 }]}
                />
                <TextInput
                  value={newItemAmount}
                  onChangeText={setNewItemAmount}
                  placeholder="Miktar"
                  placeholderTextColor={COLORS.inkMuted}
                  style={[styles.input, { flex: 0.9 }]}
                />
                <TouchableOpacity
                  onPress={handleAddCustom}
                  style={styles.addSubmitBtn}
                >
                  <Ionicons name="add" size={20} color={COLORS.white} />
                </TouchableOpacity>
              </View>
              <View style={styles.aisleChips}>
                {AISLES.map((aisle) => {
                  const active = newItemAisle === aisle;
                  return (
                    <TouchableOpacity
                      key={aisle}
                      onPress={() => setNewItemAisle(aisle)}
                      style={[
                        styles.aisleChip,
                        active && styles.aisleChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.aisleChipText,
                          active && styles.aisleChipTextActive,
                        ]}
                      >
                        {aisle}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Shopping Groups */}
            {groupedToBuy.length === 0 ? (
              <View style={[styles.emptyShopping, SHADOWS.soft]}>
                <Text style={styles.emptyShoppingEmoji}>🎉</Text>
                <Text style={styles.emptyShoppingTitle}>
                  Alışveriş listen tertemiz!
                </Text>
                <Text style={styles.emptyShoppingSub}>
                  Haftalık menündeki tüm malzemeler dolabında var veya henüz
                  yemek eklemedin.
                </Text>
              </View>
            ) : (
              <>
                <View style={styles.listActionsHeader}>
                  <Text style={styles.listHeaderTitle}>
                    Alınacaklar ({remainingToBuyCount})
                  </Text>
                  {checkedShoppingKeys.length > 0 && (
                    <TouchableOpacity onPress={clearCheckedShopping}>
                      <Text style={styles.clearCheckedText}>
                        Alınanları Temizle
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                {groupedToBuy.map(([aisle, entries]) => (
                  <View key={aisle} style={[styles.aisleGroup, SHADOWS.soft]}>
                    <Text style={styles.aisleTitle}>{aisle}</Text>
                    {entries.map((entry) => (
                      <TouchableOpacity
                        key={entry.key}
                        activeOpacity={0.75}
                        onPress={() => toggleShoppingKey(entry.key)}
                        style={styles.shopRow}
                      >
                        <View
                          style={[
                            styles.checkbox,
                            entry.checked && styles.checkboxChecked,
                          ]}
                        >
                          {entry.checked && (
                            <Ionicons
                              name="checkmark"
                              size={14}
                              color={COLORS.white}
                            />
                          )}
                        </View>
                        <View style={styles.shopInfo}>
                          <Text
                            style={[
                              styles.shopName,
                              entry.checked && styles.shopNameChecked,
                            ]}
                          >
                            {entry.name}
                          </Text>
                          <Text style={styles.shopUsedIn} numberOfLines={1}>
                            {entry.usedInRecipes.join(', ')}
                          </Text>
                        </View>
                        <Text style={styles.shopAmount}>
                          {entry.amountLabel}
                        </Text>
                        {entry.isCustom && entry.customId && (
                          <TouchableOpacity
                            hitSlop={8}
                            onPress={() =>
                              removeCustomShoppingItem(entry.customId!)
                            }
                          >
                            <Ionicons
                              name="trash-outline"
                              size={16}
                              color={COLORS.inkMuted}
                            />
                          </TouchableOpacity>
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                ))}
              </>
            )}

            {/* Already in fridge collapsible summary */}
            {alreadyInFridge.length > 0 && (
              <View style={styles.inFridgeBox}>
                <Text style={styles.inFridgeTitle}>
                  ✓ Dolabında Hazır Olanlar ({alreadyInFridge.length})
                </Text>
                <View style={styles.inFridgeChips}>
                  {alreadyInFridge.map((item) => (
                    <View key={item.key} style={styles.inFridgeChip}>
                      <Text style={styles.inFridgeChipText}>
                        {item.name} ({item.amountLabel})
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Meal Picker Modal */}
      <Modal
        visible={pickerTarget !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerTarget(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {pickerTarget?.dayLabel} •{' '}
                {pickerTarget?.slot === 'ogle' ? 'Öğle' : 'Akşam'} Yemeği Seç
              </Text>
              <TouchableOpacity onPress={() => setPickerTarget(null)}>
                <Ionicons name="close" size={24} color={COLORS.espresso} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalSearchWrap}>
              <Ionicons name="search" size={16} color={COLORS.inkMuted} />
              <TextInput
                value={pickerSearch}
                onChangeText={setPickerSearch}
                placeholder="Tarif ara..."
                placeholderTextColor={COLORS.inkMuted}
                style={styles.modalSearchInput}
              />
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalList}
            >
              {pickerRecipes.map((recipe) => (
                <TouchableOpacity
                  key={recipe.id}
                  onPress={() => {
                    if (pickerTarget) {
                      setMealSlot(pickerTarget.day, pickerTarget.slot, recipe.id);
                    }
                    setPickerTarget(null);
                    setPickerSearch('');
                  }}
                  style={styles.pickerItem}
                >
                  <Text style={styles.pickerEmoji}>{recipe.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pickerTitle}>{recipe.title}</Text>
                    <Text style={styles.pickerMeta}>
                      {getTotalMinutes(recipe)} dk • {recipe.calories} kcal •{' '}
                      {recipe.proteinGrams}g protein
                    </Text>
                  </View>
                  <Ionicons
                    name="add-circle"
                    size={22}
                    color={COLORS.terracotta}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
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
    fontSize: 25,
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
  generatorCard: {
    marginHorizontal: SPACING.lg,
    marginTop: 6,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  genHeader: {
    paddingHorizontal: 14,
  },
  genTitleWrap: {
    gap: 3,
  },
  genTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.espresso,
  },
  genSub: {
    fontSize: 12.5,
    color: COLORS.inkSecondary,
    lineHeight: 18,
  },
  genActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    marginTop: 2,
  },
  genPrimaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.terracotta,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
  },
  genPrimaryText: {
    color: COLORS.white,
    fontSize: 13.5,
    fontWeight: '800',
  },
  genSecondaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  genSecondaryText: {
    color: COLORS.inkSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  daysList: {
    paddingHorizontal: SPACING.lg,
    marginTop: 14,
    gap: 10,
  },
  dayCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  dayPill: {
    backgroundColor: COLORS.terracottaLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
  },
  dayPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.terracotta,
  },
  dayName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.espresso,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  slotLabel: {
    width: 44,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  slotFilled: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cream,
    borderRadius: RADIUS.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  slotEmoji: {
    fontSize: 20,
  },
  slotInfo: {
    flex: 1,
  },
  slotTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  slotMeta: {
    fontSize: 11,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  slotActionIcon: {
    padding: 4,
  },
  slotEmpty: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#D9CBB8',
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    backgroundColor: COLORS.surfaceWarm,
  },
  slotEmptyText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.terracotta,
  },
  shoppingContainer: {
    paddingHorizontal: SPACING.lg,
    gap: 12,
    marginTop: 6,
  },
  wasteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.olive,
    borderRadius: RADIUS.lg,
    padding: 14,
  },
  wasteIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wasteBody: {
    flex: 1,
    gap: 2,
  },
  wasteTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.white,
  },
  wasteSub: {
    fontSize: 12,
    color: '#E5EFE3',
    lineHeight: 16,
  },
  addCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  addCardTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.espresso,
  },
  addInputsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '100%',
  },
  input: {
    minWidth: 0,
    backgroundColor: COLORS.cream,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.espresso,
  },
  addSubmitBtn: {
    width: 38,
    height: 38,
    flexShrink: 0,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aisleChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  aisleChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.cream,
  },
  aisleChipActive: {
    backgroundColor: COLORS.espresso,
  },
  aisleChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.inkSecondary,
  },
  aisleChipTextActive: {
    color: COLORS.white,
  },
  listActionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  listHeaderTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.espresso,
  },
  clearCheckedText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.terracotta,
  },
  aisleGroup: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  aisleTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.terracotta,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  shopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.olive,
    borderColor: COLORS.olive,
  },
  shopInfo: {
    flex: 1,
  },
  shopName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  shopNameChecked: {
    textDecorationLine: 'line-through',
    color: COLORS.inkMuted,
  },
  shopUsedIn: {
    fontSize: 11.5,
    color: COLORS.inkMuted,
  },
  shopAmount: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.inkSecondary,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  emptyShopping: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyShoppingEmoji: {
    fontSize: 38,
  },
  emptyShoppingTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: COLORS.espresso,
  },
  emptyShoppingSub: {
    fontSize: 13,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  inFridgeBox: {
    backgroundColor: COLORS.oliveLight,
    borderRadius: RADIUS.lg,
    padding: 14,
    gap: 8,
  },
  inFridgeTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.oliveDark,
  },
  inFridgeChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  inFridgeChip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  inFridgeChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.oliveDark,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.cream,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    maxHeight: '78%',
    padding: SPACING.lg,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.espresso,
  },
  modalSearchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  modalSearchInput: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.espresso,
    padding: 0,
  },
  modalList: {
    gap: 8,
    paddingBottom: 24,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pickerEmoji: {
    fontSize: 24,
  },
  pickerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  pickerMeta: {
    fontSize: 11.5,
    color: COLORS.inkMuted,
  },
});
