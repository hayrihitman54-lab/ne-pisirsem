import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { PROFILE_META, Recipe } from '../types/models';
import { formatCost, getTotalMinutes } from '../services/recommendation';

interface RecipeHeroCardProps {
  recipe: Recipe;
  matchPercent?: number;
  missingCount?: number;
  onPressDetail?: () => void;
  compactHeight?: boolean;
}

export function RecipeHeroCard({
  recipe,
  matchPercent,
  missingCount,
  onPressDetail,
  compactHeight = false,
}: RecipeHeroCardProps) {
  const totalMin = getTotalMinutes(recipe);

  return (
    <View style={[styles.card, SHADOWS.floating]}>
      <LinearGradient
        colors={recipe.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.heroArea, compactHeight && styles.heroAreaCompact]}
      >
        {/* Subtle decorative culinary rings */}
        <View style={styles.ringLarge} />
        <View style={styles.ringSmall} />

        {/* Top badges */}
        <View style={styles.topRow}>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryText}>{recipe.category}</Text>
          </View>
          {typeof matchPercent === 'number' && (
            <View
              style={[
                styles.matchPill,
                matchPercent === 100
                  ? styles.matchPillFull
                  : styles.matchPillPartial,
              ]}
            >
              <Ionicons
                name={matchPercent === 100 ? 'checkmark-circle' : 'basket-outline'}
                size={13}
                color={COLORS.white}
              />
              <Text style={styles.matchPillText}>
                {matchPercent === 100
                  ? 'Dolabınla %100 Hazır'
                  : `%${matchPercent} Uyumlu`}
              </Text>
            </View>
          )}
        </View>

        {/* Center culinary emblem */}
        <View style={styles.emojiBadge}>
          <Text style={[styles.emojiText, compactHeight && styles.emojiCompact]}>
            {recipe.emoji}
          </Text>
        </View>

        {/* Bottom quick stats inside gradient */}
        <View style={styles.metaStrip}>
          <View style={styles.metaChip}>
            <Ionicons name="time-outline" size={14} color={COLORS.white} />
            <Text style={styles.metaChipText}>{totalMin} dk</Text>
          </View>
          <View style={styles.metaChip}>
            <Ionicons name="wallet-outline" size={14} color={COLORS.white} />
            <Text style={styles.metaChipText}>{formatCost(recipe.cost)}</Text>
          </View>
          <View style={styles.metaChip}>
            <Ionicons name="flame-outline" size={14} color={COLORS.white} />
            <Text style={styles.metaChipText}>{recipe.calories} kcal</Text>
          </View>
          <View style={styles.metaChip}>
            <Ionicons name="barbell-outline" size={14} color={COLORS.white} />
            <Text style={styles.metaChipText}>{recipe.proteinGrams}g P</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Editorial white paper bottom panel */}
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <View style={styles.titleWrap}>
            <Text style={styles.title} numberOfLines={2}>
              {recipe.title}
            </Text>
            <Text style={styles.subtitle} numberOfLines={2}>
              {recipe.subtitle}
            </Text>
          </View>
        </View>

        <View style={styles.tagsRow}>
          {recipe.onePot && (
            <View style={[styles.tagPill, styles.tagOnePot]}>
              <Text style={styles.tagOnePotText}>🍳 Tek Tencere</Text>
            </View>
          )}
          {recipe.profiles.slice(0, 3).map((tag) => (
            <View key={tag} style={styles.tagPill}>
              <Text style={styles.tagText}>
                {PROFILE_META[tag].emoji} {PROFILE_META[tag].shortLabel}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.footerRow}>
          <View style={styles.fridgeSummary}>
            <Ionicons
              name={
                missingCount === 0
                  ? 'checkmark-done-circle'
                  : 'nutrition-outline'
              }
              size={16}
              color={missingCount === 0 ? COLORS.olive : COLORS.inkMuted}
            />
            <Text
              style={[
                styles.fridgeSummaryText,
                missingCount === 0 && styles.fridgeSummaryReady,
              ]}
            >
              {typeof missingCount === 'number'
                ? missingCount === 0
                  ? 'Tüm malzemeler dolabında var!'
                  : `${recipe.ingredients.length} malzeme • ${missingCount} eksik`
                : `${recipe.ingredients.length} malzeme • ${recipe.servings} kişilik`}
            </Text>
          </View>

          {onPressDetail && (
            <TouchableOpacity
              onPress={onPressDetail}
              activeOpacity={0.8}
              style={styles.detailButton}
            >
              <Text style={styles.detailButtonText}>Tarifi Gör</Text>
              <Ionicons
                name="chevron-forward"
                size={15}
                color={COLORS.terracotta}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  heroArea: {
    height: 215,
    padding: SPACING.lg,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  heroAreaCompact: {
    height: 175,
  },
  ringLarge: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    right: -45,
    top: -55,
  },
  ringSmall: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(255,255,255,0.08)',
    left: -30,
    bottom: -35,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  categoryPill: {
    backgroundColor: 'rgba(42, 33, 28, 0.28)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  categoryText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  matchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  matchPillFull: {
    backgroundColor: COLORS.olive,
  },
  matchPillPartial: {
    backgroundColor: 'rgba(42, 33, 28, 0.35)',
  },
  matchPillText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  emojiBadge: {
    alignSelf: 'center',
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.38)',
  },
  emojiText: {
    fontSize: 50,
  },
  emojiCompact: {
    fontSize: 42,
  },
  metaStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  metaChipText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  body: {
    padding: SPACING.lg,
    gap: 12,
    backgroundColor: COLORS.surface,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleWrap: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.espresso,
    lineHeight: 26,
  },
  subtitle: {
    fontSize: 13.5,
    color: COLORS.inkSecondary,
    lineHeight: 19,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagPill: {
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  tagOnePot: {
    backgroundColor: COLORS.saffronLight,
    borderColor: '#F3DCAC',
  },
  tagOnePotText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#9B5F10',
  },
  tagText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.inkSecondary,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  fridgeSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  fridgeSummaryText: {
    fontSize: 12.5,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  fridgeSummaryReady: {
    color: COLORS.oliveDark,
  },
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: COLORS.terracottaLight,
    borderRadius: RADIUS.pill,
  },
  detailButtonText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.terracotta,
  },
});
