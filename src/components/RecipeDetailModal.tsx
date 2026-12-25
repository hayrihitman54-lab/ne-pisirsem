import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { INGREDIENT_MAP } from '../data/ingredients';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { DAYS_META, DayKey, MealSlot } from '../types/models';
import {
  formatAmount,
  formatCost,
  getTotalMinutes,
} from '../services/recommendation';

export function RecipeDetailModal() {
  const {
    selectedRecipe,
    closeRecipe,
    fridgeIds,
    likedRecipeIds,
    toggleFavorite,
    addIngredientsToShoppingList,
    setMealSlot,
    showToast,
  } = useApp();

  const [servings, setServings] = useState(2);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [showPlanPicker, setShowPlanPicker] = useState(false);
  const [planDay, setPlanDay] = useState<DayKey>('pzt');
  const [planSlot, setPlanSlot] = useState<MealSlot>('aksam');

  useEffect(() => {
    if (selectedRecipe) {
      setServings(selectedRecipe.servings);
      setCompletedSteps([]);
      setTimerSecondsLeft(null);
      setTimerRunning(false);
      setShowPlanPicker(false);
    }
  }, [selectedRecipe]);

  useEffect(() => {
    if (!timerRunning || timerSecondsLeft === null) return;
    if (timerSecondsLeft <= 0) {
      setTimerRunning(false);
      showToast('⏰ Süre doldu! Ocağı kontrol edebilirsin.');
      return;
    }
    const id = setInterval(() => {
      setTimerSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, timerSecondsLeft, showToast]);

  const fridgeSet = useMemo(() => new Set(fridgeIds), [fridgeIds]);

  if (!selectedRecipe) return null;

  const isLiked = likedRecipeIds.includes(selectedRecipe.id);
  const ratio = servings / selectedRecipe.servings;
  const missingIds = selectedRecipe.ingredients
    .filter((ing) => !fridgeSet.has(ing.ingredientId))
    .map((ing) => ing.ingredientId);

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const startTimer = (minutes: number) => {
    setTimerSecondsLeft(minutes * 60);
    setTimerRunning(true);
  };

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <Modal
      visible={Boolean(selectedRecipe)}
      animationType="slide"
      transparent
      onRequestClose={closeRecipe}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Hero Header */}
            <LinearGradient
              colors={selectedRecipe.gradient}
              style={styles.hero}
            >
              <View style={styles.heroTopActions}>
                <TouchableOpacity
                  onPress={closeRecipe}
                  style={styles.roundIconBtn}
                >
                  <Ionicons name="close" size={22} color={COLORS.espresso} />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => toggleFavorite(selectedRecipe.id)}
                  style={styles.roundIconBtn}
                >
                  <Ionicons
                    name={isLiked ? 'heart' : 'heart-outline'}
                    size={22}
                    color={isLiked ? COLORS.terracotta : COLORS.espresso}
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.heroEmoji}>{selectedRecipe.emoji}</Text>
              <Text style={styles.heroTitle}>{selectedRecipe.title}</Text>
              <Text style={styles.heroSub}>{selectedRecipe.subtitle}</Text>

              <View style={styles.statsRow}>
                <View style={styles.statPill}>
                  <Text style={styles.statText}>
                    ⏱ {getTotalMinutes(selectedRecipe)} dk
                  </Text>
                </View>
                <View style={styles.statPill}>
                  <Text style={styles.statText}>
                    💰 {formatCost(selectedRecipe.cost)}
                  </Text>
                </View>
                <View style={styles.statPill}>
                  <Text style={styles.statText}>
                    🔥 {selectedRecipe.calories} kcal
                  </Text>
                </View>
                <View style={styles.statPill}>
                  <Text style={styles.statText}>
                    💪 {selectedRecipe.proteinGrams}g P
                  </Text>
                </View>
              </View>
            </LinearGradient>

            {/* Active Timer Banner */}
            {timerSecondsLeft !== null && (
              <View style={[styles.timerBar, SHADOWS.soft]}>
                <View style={styles.timerLeft}>
                  <Ionicons
                    name="timer-outline"
                    size={22}
                    color={COLORS.terracotta}
                  />
                  <Text style={styles.timerClock}>
                    {formatClock(timerSecondsLeft)}
                  </Text>
                </View>
                <View style={styles.timerBtns}>
                  <TouchableOpacity
                    onPress={() => setTimerRunning((v) => !v)}
                    style={styles.timerToggleBtn}
                  >
                    <Text style={styles.timerToggleText}>
                      {timerRunning ? 'Duraklat' : 'Devam'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setTimerRunning(false);
                      setTimerSecondsLeft(null);
                    }}
                    style={styles.timerClearBtn}
                  >
                    <Ionicons name="close" size={18} color={COLORS.inkSecondary} />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <View style={styles.body}>
              {/* Add to Weekly Plan Action */}
              <View style={styles.planActionWrap}>
                <TouchableOpacity
                  onPress={() => setShowPlanPicker((v) => !v)}
                  style={styles.planBtn}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={17}
                    color={COLORS.white}
                  />
                  <Text style={styles.planBtnText}>Haftalık Plana Ekle</Text>
                </TouchableOpacity>

                {missingIds.length > 0 && (
                  <TouchableOpacity
                    onPress={() => addIngredientsToShoppingList(missingIds)}
                    style={styles.missingListBtn}
                  >
                    <Ionicons
                      name="cart-outline"
                      size={17}
                      color={COLORS.terracotta}
                    />
                    <Text style={styles.missingListBtnText}>
                      {missingIds.length} Eksiği Ekle
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              {showPlanPicker && (
                <View style={styles.planPickerBox}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 6 }}
                  >
                    {DAYS_META.map((d) => (
                      <TouchableOpacity
                        key={d.key}
                        onPress={() => setPlanDay(d.key)}
                        style={[
                          styles.dayChip,
                          planDay === d.key && styles.dayChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayChipText,
                            planDay === d.key && styles.dayChipTextActive,
                          ]}
                        >
                          {d.short}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  <View style={styles.slotPickerRow}>
                    {(['ogle', 'aksam'] as MealSlot[]).map((slot) => (
                      <TouchableOpacity
                        key={slot}
                        onPress={() => setPlanSlot(slot)}
                        style={[
                          styles.slotChoice,
                          planSlot === slot && styles.slotChoiceActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.slotChoiceText,
                            planSlot === slot && styles.slotChoiceTextActive,
                          ]}
                        >
                          {slot === 'ogle' ? 'Öğle' : 'Akşam'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                    <TouchableOpacity
                      onPress={() => {
                        setMealSlot(planDay, planSlot, selectedRecipe.id);
                        setShowPlanPicker(false);
                      }}
                      style={styles.saveSlotBtn}
                    >
                      <Text style={styles.saveSlotText}>Kaydet</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Chef Tip */}
              <View style={styles.tipBox}>
                <Text style={styles.tipTitle}>👨‍🍳 Şefin Püf Noktası</Text>
                <Text style={styles.tipText}>{selectedRecipe.chefTip}</Text>
              </View>

              {/* Ingredients + Serving Scaler */}
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Malzemeler</Text>
                <View style={styles.stepper}>
                  <TouchableOpacity
                    onPress={() => setServings((s) => Math.max(1, s - 1))}
                    style={styles.stepBtn}
                  >
                    <Ionicons name="remove" size={16} color={COLORS.espresso} />
                  </TouchableOpacity>
                  <Text style={styles.servingsText}>{servings} kişilik</Text>
                  <TouchableOpacity
                    onPress={() => setServings((s) => Math.min(8, s + 1))}
                    style={styles.stepBtn}
                  >
                    <Ionicons name="add" size={16} color={COLORS.espresso} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.ingredientsList}>
                {selectedRecipe.ingredients.map((ing) => {
                  const meta = INGREDIENT_MAP[ing.ingredientId];
                  const hasIt = fridgeSet.has(ing.ingredientId);
                  return (
                    <View key={ing.ingredientId} style={styles.ingRow}>
                      <View
                        style={[
                          styles.ingDot,
                          hasIt ? styles.ingDotHave : styles.ingDotMiss,
                        ]}
                      >
                        <Ionicons
                          name={hasIt ? 'checkmark' : 'basket-outline'}
                          size={12}
                          color={hasIt ? COLORS.white : COLORS.terracotta}
                        />
                      </View>
                      <Text style={styles.ingName}>
                        {meta?.emoji} {meta?.name ?? ing.ingredientId}
                        {ing.note ? ` (${ing.note})` : ''}
                      </Text>
                      <Text style={styles.ingAmount}>
                        {formatAmount(ing.amount * ratio)} {ing.unit}
                      </Text>
                    </View>
                  );
                })}
              </View>

              {/* Steps with Checkboxes & Timers */}
              <Text style={[styles.sectionTitle, { marginTop: 18 }]}>
                Adım Adım Pişirme
              </Text>
              <View style={styles.stepsList}>
                {selectedRecipe.steps.map((step, idx) => {
                  const done = completedSteps.includes(idx);
                  return (
                    <TouchableOpacity
                      key={idx}
                      activeOpacity={0.8}
                      onPress={() => toggleStep(idx)}
                      style={[styles.stepCard, done && styles.stepCardDone]}
                    >
                      <View
                        style={[
                          styles.stepNum,
                          done && styles.stepNumDone,
                        ]}
                      >
                        {done ? (
                          <Ionicons
                            name="checkmark"
                            size={14}
                            color={COLORS.white}
                          />
                        ) : (
                          <Text style={styles.stepNumText}>{idx + 1}</Text>
                        )}
                      </View>
                      <View style={{ flex: 1, gap: 6 }}>
                        <Text
                          style={[
                            styles.stepText,
                            done && styles.stepTextDone,
                          ]}
                        >
                          {step.instruction}
                        </Text>
                        {step.timerMinutes && (
                          <TouchableOpacity
                            onPress={() => startTimer(step.timerMinutes!)}
                            style={styles.startTimerPill}
                          >
                            <Ionicons
                              name="timer-outline"
                              size={13}
                              color={COLORS.terracotta}
                            />
                            <Text style={styles.startTimerText}>
                              {step.timerMinutes} dk zamanlayıcı başlat
                            </Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '92%',
    backgroundColor: COLORS.cream,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  scrollContent: {
    paddingBottom: 34,
  },
  hero: {
    padding: SPACING.lg,
    paddingTop: SPACING.lg,
    alignItems: 'center',
    gap: 8,
  },
  heroTopActions: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  roundIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: {
    fontSize: 54,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.white,
    textAlign: 'center',
  },
  heroSub: {
    fontSize: 13.5,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginTop: 6,
  },
  statPill: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  statText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  timerBar: {
    marginHorizontal: SPACING.lg,
    marginTop: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: COLORS.terracotta,
  },
  timerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerClock: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.espresso,
    fontVariant: ['tabular-nums'],
  },
  timerBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerToggleBtn: {
    backgroundColor: COLORS.terracotta,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  timerToggleText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
  },
  timerClearBtn: {
    padding: 4,
  },
  body: {
    padding: SPACING.lg,
    gap: 12,
  },
  planActionWrap: {
    flexDirection: 'row',
    gap: 8,
  },
  planBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.espresso,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
  },
  planBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },
  missingListBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.terracottaLight,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
  },
  missingListBtnText: {
    color: COLORS.terracotta,
    fontSize: 12.5,
    fontWeight: '800',
  },
  planPickerBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  dayChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.cream,
  },
  dayChipActive: {
    backgroundColor: COLORS.terracotta,
  },
  dayChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkSecondary,
  },
  dayChipTextActive: {
    color: COLORS.white,
  },
  slotPickerRow: {
    flexDirection: 'row',
    gap: 8,
  },
  slotChoice: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.cream,
    alignItems: 'center',
  },
  slotChoiceActive: {
    backgroundColor: COLORS.espresso,
  },
  slotChoiceText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.inkSecondary,
  },
  slotChoiceTextActive: {
    color: COLORS.white,
  },
  saveSlotBtn: {
    backgroundColor: COLORS.olive,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
  },
  saveSlotText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '800',
  },
  tipBox: {
    backgroundColor: COLORS.saffronLight,
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F3DCAC',
    gap: 4,
  },
  tipTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#8C520A',
  },
  tipText: {
    fontSize: 13,
    color: COLORS.espresso,
    lineHeight: 19,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.espresso,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  stepBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servingsText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  ingredientsList: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  ingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  ingDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ingDotHave: {
    backgroundColor: COLORS.olive,
  },
  ingDotMiss: {
    backgroundColor: COLORS.terracottaLight,
  },
  ingName: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.espresso,
  },
  ingAmount: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.inkSecondary,
  },
  stepsList: {
    gap: 10,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stepCardDone: {
    backgroundColor: COLORS.oliveLight,
    borderColor: '#C9DDC5',
  },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumDone: {
    backgroundColor: COLORS.olive,
  },
  stepNumText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
  },
  stepText: {
    fontSize: 13.5,
    color: COLORS.espresso,
    lineHeight: 20,
  },
  stepTextDone: {
    textDecorationLine: 'line-through',
    color: COLORS.inkMuted,
  },
  startTimerPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.terracottaLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  startTimerText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.terracotta,
  },
});
