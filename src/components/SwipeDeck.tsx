import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Dimensions,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { FridgeMatchResult, Recipe } from '../types/models';
import { RecipeHeroCard } from './RecipeHeroCard';

const SCREEN_WIDTH = Math.min(Dimensions.get('window').width, 430);
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.24;

interface SwipeDeckProps {
  items: FridgeMatchResult[];
  onSwipeRight: (recipe: Recipe) => void;
  onSwipeLeft: (recipe: Recipe) => void;
  onPressDetail?: (recipe: Recipe) => void;
  onRandomPick?: () => void;
  onReset?: () => void;
  emptyTitle?: string;
  emptySubtitle?: string;
  compactHeight?: boolean;
  likeLabel?: string;
  passLabel?: string;
}

export function SwipeDeck({
  items,
  onSwipeRight,
  onSwipeLeft,
  onPressDetail,
  onRandomPick,
  onReset,
  emptyTitle = 'Tüm önerileri gördün!',
  emptySubtitle = 'Filtreni değiştirebilir veya desteyi baştan başlatabilirsin.',
  compactHeight = false,
  likeLabel = 'YAPARIM!',
  passLabel = 'GEÇ',
}: SwipeDeckProps) {
  const position = useRef(new Animated.ValueXY()).current;
  const topItem = items[0];
  const nextItem = items[1];

  const topRecipeRef = useRef<Recipe | undefined>(topItem?.recipe);
  const onSwipeRightRef = useRef(onSwipeRight);
  const onSwipeLeftRef = useRef(onSwipeLeft);

  topRecipeRef.current = topItem?.recipe;
  onSwipeRightRef.current = onSwipeRight;
  onSwipeLeftRef.current = onSwipeLeft;

  useEffect(() => {
    position.setValue({ x: 0, y: 0 });
  }, [topItem?.recipe.id, position]);

  const forceSwipe = (direction: 'left' | 'right') => {
    const recipe = topRecipeRef.current;
    if (!recipe) return;
    const targetX = direction === 'right' ? SCREEN_WIDTH + 90 : -SCREEN_WIDTH - 90;
    Animated.timing(position, {
      toValue: { x: targetX, y: 12 },
      duration: 210,
      useNativeDriver: false,
    }).start(() => {
      position.setValue({ x: 0, y: 0 });
      if (direction === 'right') {
        onSwipeRightRef.current(recipe);
      } else {
        onSwipeLeftRef.current(recipe);
      }
    });
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 10 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderMove: (_, gesture) => {
          position.setValue({ x: gesture.dx, y: gesture.dy * 0.25 });
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dx > SWIPE_THRESHOLD) {
            forceSwipe('right');
          } else if (gesture.dx < -SWIPE_THRESHOLD) {
            forceSwipe('left');
          } else {
            Animated.spring(position, {
              toValue: { x: 0, y: 0 },
              friction: 6,
              useNativeDriver: false,
            }).start();
          }
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [position]
  );

  if (!topItem) {
    return (
      <View style={[styles.emptyCard, SHADOWS.soft]}>
        <Text style={styles.emptyEmoji}>🍽️</Text>
        <Text style={styles.emptyTitle}>{emptyTitle}</Text>
        <Text style={styles.emptySubtitle}>{emptySubtitle}</Text>
        {onReset && (
          <TouchableOpacity
            onPress={onReset}
            activeOpacity={0.85}
            style={styles.resetButton}
          >
            <Ionicons name="refresh" size={18} color={COLORS.white} />
            <Text style={styles.resetButtonText}>Tarifleri Baştan Göster</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
    outputRange: ['-11deg', '0deg', '11deg'],
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [20, SWIPE_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const passOpacity = position.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, -20],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const nextScale = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
    outputRange: [1, 0.95, 1],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.deckArea}>
        {/* Back card preview */}
        {nextItem && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.nextCardLayer,
              {
                transform: [{ scale: nextScale }, { translateY: 10 }],
              },
            ]}
          >
            <RecipeHeroCard
              recipe={nextItem.recipe}
              matchPercent={nextItem.matchPercent}
              missingCount={nextItem.missingIngredients.length}
              compactHeight={compactHeight}
            />
          </Animated.View>
        )}

        {/* Active swipeable card */}
        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.activeCardLayer,
            {
              transform: [
                { translateX: position.x },
                { translateY: position.y },
                { rotate },
              ],
            },
          ]}
        >
          <RecipeHeroCard
            recipe={topItem.recipe}
            matchPercent={topItem.matchPercent}
            missingCount={topItem.missingIngredients.length}
            onPressDetail={
              onPressDetail ? () => onPressDetail(topItem.recipe) : undefined
            }
            compactHeight={compactHeight}
          />

          <Animated.View
            pointerEvents="none"
            style={[styles.stamp, styles.likeStamp, { opacity: likeOpacity }]}
          >
            <Text style={styles.likeStampText}>{likeLabel}</Text>
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={[styles.stamp, styles.passStamp, { opacity: passOpacity }]}
          >
            <Text style={styles.passStampText}>{passLabel}</Text>
          </Animated.View>
        </Animated.View>
      </View>

      {/* Tactile action buttons */}
      <View style={styles.controlsRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => forceSwipe('left')}
          style={[styles.circleBtn, styles.passBtn, SHADOWS.soft]}
          accessibilityLabel="Geç"
        >
          <Ionicons name="close" size={28} color={COLORS.danger} />
        </TouchableOpacity>

        {onRandomPick && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onRandomPick}
            style={[styles.pillCenterBtn, SHADOWS.soft]}
          >
            <Text style={styles.diceEmoji}>🎲</Text>
            <Text style={styles.pillCenterText}>Karar Ver</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => forceSwipe('right')}
          style={[styles.circleBtn, styles.likeBtn, SHADOWS.soft]}
          accessibilityLabel="Beğen"
        >
          <Ionicons name="heart" size={26} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <Text style={styles.swipeHint}>
        Sağa kaydır beğen • Sola kaydır geç • {items.length} öneri kaldı
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    paddingHorizontal: SPACING.lg,
  },
  deckArea: {
    position: 'relative',
    marginBottom: 14,
  },
  nextCardLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    opacity: 0.72,
  },
  activeCardLayer: {
    zIndex: 2,
  },
  stamp: {
    position: 'absolute',
    top: 28,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    borderWidth: 3,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  likeStamp: {
    left: 20,
    borderColor: COLORS.olive,
    transform: [{ rotate: '-12deg' }],
  },
  likeStampText: {
    color: COLORS.oliveDark,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },
  passStamp: {
    right: 20,
    borderColor: COLORS.danger,
    transform: [{ rotate: '12deg' }],
  },
  passStampText: {
    color: COLORS.danger,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginTop: 4,
  },
  circleBtn: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: '#F3C8C5',
  },
  likeBtn: {
    backgroundColor: COLORS.terracotta,
  },
  pillCenterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.espresso,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: RADIUS.pill,
  },
  diceEmoji: {
    fontSize: 16,
  },
  pillCenterText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  swipeHint: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.inkMuted,
    marginTop: 10,
  },
  emptyCard: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: 10,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.espresso,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13.5,
    color: COLORS.inkSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  resetButton: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.terracotta,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
  },
  resetButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
});
