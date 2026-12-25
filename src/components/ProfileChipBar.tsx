import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../theme/tokens';
import { PROFILE_META, ProfileTag } from '../types/models';

const PROFILE_ORDER: (ProfileTag | 'hepsi')[] = [
  'hepsi',
  'hizli',
  'ogrenci',
  'aile',
  'sporcu',
  'vejetaryen',
];

interface ProfileChipBarProps {
  selected: ProfileTag | 'hepsi';
  onSelect: (profile: ProfileTag | 'hepsi') => void;
  compact?: boolean;
}

export function ProfileChipBar({
  selected,
  onSelect,
  compact = false,
}: ProfileChipBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {PROFILE_ORDER.map((key) => {
        const isActive = selected === key;
        const label =
          key === 'hepsi'
            ? '✨ Tümü'
            : `${PROFILE_META[key].emoji} ${
                compact ? PROFILE_META[key].shortLabel : PROFILE_META[key].label
              }`;

        return (
          <TouchableOpacity
            key={key}
            activeOpacity={0.8}
            onPress={() => onSelect(key)}
            style={[
              styles.chip,
              compact && styles.chipCompact,
              isActive && styles.chipActive,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                compact && styles.chipTextCompact,
                isActive && styles.chipTextActive,
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipCompact: {
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  chipActive: {
    backgroundColor: COLORS.terracotta,
    borderColor: COLORS.terracotta,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.espresso,
  },
  chipTextCompact: {
    fontSize: 12,
  },
  chipTextActive: {
    color: COLORS.white,
  },
});
