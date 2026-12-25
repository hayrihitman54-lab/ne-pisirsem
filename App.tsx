import React, { useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppProvider, useApp } from './src/context/AppContext';
import { COLORS, RADIUS, SHADOWS } from './src/theme/tokens';
import { DiscoverScreen } from './src/screens/DiscoverScreen';
import { FridgeScreen } from './src/screens/FridgeScreen';
import { PlanScreen } from './src/screens/PlanScreen';
import { MatchScreen } from './src/screens/MatchScreen';
import { RecipeDetailModal } from './src/components/RecipeDetailModal';

type TabKey = 'discover' | 'fridge' | 'plan' | 'match';

const TABS: {
  key: TabKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: 'discover', label: 'Keşfet', icon: 'flame-outline', activeIcon: 'flame' },
  { key: 'fridge', label: 'Dolabım', icon: 'basket-outline', activeIcon: 'basket' },
  { key: 'plan', label: 'Plan & Liste', icon: 'calendar-outline', activeIcon: 'calendar' },
  { key: 'match', label: 'Ortak Karar', icon: 'people-outline', activeIcon: 'people' },
];

function MainAppShell() {
  const [activeTab, setActiveTab] = useState<TabKey>('discover');
  const { fridgeIds, toastMessage } = useApp();

  const renderScreen = () => {
    switch (activeTab) {
      case 'discover':
        return <DiscoverScreen />;
      case 'fridge':
        return <FridgeScreen />;
      case 'plan':
        return <PlanScreen />;
      case 'match':
        return <MatchScreen />;
    }
  };

  return (
    <View style={styles.outerBg}>
      <SafeAreaView style={styles.phoneFrame} edges={['top', 'bottom']}>
        <StatusBar style="dark" />

        {/* Screen Content */}
        <View style={styles.screenContainer}>{renderScreen()}</View>

        {/* Subtle Floating Toast */}
        {toastMessage && (
          <View pointerEvents="none" style={[styles.toast, SHADOWS.floating]}>
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        )}

        {/* Warm Bottom Tab Bar */}
        <View style={[styles.tabBar, SHADOWS.soft]}>
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                activeOpacity={0.75}
                onPress={() => setActiveTab(tab.key)}
                style={styles.tabItem}
              >
                <View style={styles.iconWrap}>
                  <Ionicons
                    name={active ? tab.activeIcon : tab.icon}
                    size={22}
                    color={active ? COLORS.terracotta : COLORS.inkMuted}
                  />
                  {tab.key === 'fridge' && fridgeIds.length > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{fridgeIds.length}</Text>
                    </View>
                  )}
                </View>
                <Text
                  style={[styles.tabLabel, active && styles.tabLabelActive]}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
                {active && <View style={styles.activeDot} />}
              </TouchableOpacity>
            );
          })}
        </View>

        <RecipeDetailModal />
      </SafeAreaView>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <MainAppShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outerBg: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#EFE6D8' : COLORS.cream,
    alignItems: 'center',
  },
  phoneFrame: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 460 : undefined,
    backgroundColor: COLORS.cream,
    ...(Platform.OS === 'web'
      ? {
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderColor: COLORS.border,
        }
      : {}),
  },
  screenContainer: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 8 : 10,
    paddingHorizontal: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconWrap: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.olive,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 9.5,
    fontWeight: '800',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  tabLabelActive: {
    color: COLORS.terracotta,
  },
  activeDot: {
    width: 18,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.terracotta,
    marginTop: 1,
  },
  toast: {
    position: 'absolute',
    bottom: 78,
    left: 20,
    right: 20,
    backgroundColor: COLORS.espresso,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
  },
  toastText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});
