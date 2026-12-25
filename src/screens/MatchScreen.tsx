import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RECIPE_MAP } from '../data/recipes';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { MatchSessionState, ProfileTag, Recipe } from '../types/models';
import { ProfileChipBar } from '../components/ProfileChipBar';
import { SwipeDeck } from '../components/SwipeDeck';
import {
  filterRecipesByProfile,
  getTotalMinutes,
  matchRecipesWithFridge,
} from '../services/recommendation';
import { matchSessionService } from '../services/matchSession';

const DECK_SIZE_OPTIONS = [6, 8, 12];

export function MatchScreen() {
  const { recipes, fridgeIds, openRecipe, setMealSlot, showToast } = useApp();

  const [playerOneName, setPlayerOneName] = useState('Sen');
  const [playerTwoName, setPlayerTwoName] = useState('Partner / Ev Arkadaşı');
  const [profileFilter, setProfileFilter] = useState<ProfileTag | 'hepsi'>(
    'hepsi'
  );
  const [deckSize, setDeckSize] = useState(8);
  const [session, setSession] = useState<MatchSessionState | null>(null);
  const [cardIndex, setCardIndex] = useState(0);

  const startSession = () => {
    const filtered = filterRecipesByProfile(recipes, profileFilter);
    const pool = filtered.length >= 4 ? filtered : recipes;
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const picked = shuffled.slice(0, Math.min(deckSize, shuffled.length));

    const newSession = matchSessionService.createSession({
      playerOneName,
      playerTwoName,
      profileFilter,
      deckRecipeIds: picked.map((r) => r.id),
      mode: 'pass_phone',
    });

    setSession(newSession);
    setCardIndex(0);
  };

  const currentDeckItems = useMemo(() => {
    if (!session) return [];
    const remainingIds = session.config.deckRecipeIds.slice(cardIndex);
    const remainingRecipes = remainingIds
      .map((id) => RECIPE_MAP[id])
      .filter((r): r is Recipe => Boolean(r));
    return matchRecipesWithFridge(remainingRecipes, fridgeIds);
  }, [session, cardIndex, fridgeIds]);

  const handlePlayerSwipe = (liked: boolean, recipe: Recipe) => {
    if (!session) return;
    const player: 1 | 2 = session.status === 'player1' ? 1 : 2;
    const updated = matchSessionService.recordSwipe(
      session,
      player,
      recipe.id,
      liked
    );
    const nextIndex = cardIndex + 1;
    const isFinished = nextIndex >= session.config.deckRecipeIds.length;

    if (isFinished) {
      if (player === 1) {
        setSession({ ...updated, status: 'handoff' });
        setCardIndex(0);
      } else {
        setSession({ ...updated, status: 'results' });
        setCardIndex(0);
      }
    } else {
      setSession(updated);
      setCardIndex(nextIndex);
    }
  };

  const handleAddMatchToTonight = (recipe: Recipe) => {
    const dayKeys = ['paz', 'pzt', 'sal', 'car', 'per', 'cum', 'cmt'] as const;
    const todayKey = dayKeys[new Date().getDay()];
    setMealSlot(todayKey, 'aksam', recipe.id);
    showToast(`"${recipe.title}" bu akşamın planına eklendi!`);
  };

  // Setup State
  if (!session) {
    return (
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>ÇİFT & EV ARKADAŞI MODU</Text>
          <Text style={styles.heading}>Ortak Karar</Text>
          <Text style={styles.subtitle}>
            "Ne yesek?" tartışmasını 60 saniyede bitir! İkiniz ayrı ayrı
            kaydırın, sadece ikinizin de beğendiği ortak yemekler ortaya çıksın.
          </Text>
        </View>

        {/* Mode Banner */}
        <View style={[styles.modeCard, SHADOWS.soft]}>
          <View style={styles.modeRow}>
            <View style={styles.modeBadgeActive}>
              <Ionicons name="phone-portrait-outline" size={14} color={COLORS.white} />
              <Text style={styles.modeBadgeActiveText}>Telefonu Uzat (Aktif)</Text>
            </View>
            <TouchableOpacity
              onPress={() =>
                showToast(
                  'Online Oda Kodu mimarisi hazır! Bulut senkronizasyonu bağlandığında farklı telefonlardan eşleşebileceksiniz.'
                )
              }
              style={styles.modeBadgeFuture}
            >
              <Ionicons name="wifi-outline" size={14} color={COLORS.oliveDark} />
              <Text style={styles.modeBadgeFutureText}>Online Oda (Hazır)</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.modeNote}>
            Üyelik gerekmeden tek telefonda sırayla seçim yapın. Her oturuma
            ileride online eşleşmeye bağlanabilen benzersiz bir oda kodu atanır.
          </Text>
        </View>

        {/* Form Card */}
        <View style={[styles.setupCard, SHADOWS.soft]}>
          <Text style={styles.fieldLabel}>1. Kişinin Adı</Text>
          <TextInput
            value={playerOneName}
            onChangeText={setPlayerOneName}
            placeholder="Örn. Ayşe"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>2. Kişinin Adı</Text>
          <TextInput
            value={playerTwoName}
            onChangeText={setPlayerTwoName}
            placeholder="Örn. Mehmet"
            placeholderTextColor={COLORS.inkMuted}
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>Yemek Tarzı Filtresi</Text>
          <View style={styles.chipBarBleed}>
            <ProfileChipBar
              selected={profileFilter}
              onSelect={setProfileFilter}
              compact
            />
          </View>

          <Text style={styles.fieldLabel}>Kaç Yemek Oylansın?</Text>
          <View style={styles.countRow}>
            {DECK_SIZE_OPTIONS.map((count) => {
              const active = deckSize === count;
              return (
                <TouchableOpacity
                  key={count}
                  onPress={() => setDeckSize(count)}
                  style={[styles.countChip, active && styles.countChipActive]}
                >
                  <Text
                    style={[
                      styles.countChipText,
                      active && styles.countChipTextActive,
                    ]}
                  >
                    {count} Tarif
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={startSession}
            style={styles.startButton}
          >
            <Ionicons name="heart-half" size={20} color={COLORS.white} />
            <Text style={styles.startButtonText}>Ortak Oylamayı Başlat</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // Privacy Handoff Screen
  if (session.status === 'handoff') {
    return (
      <View style={[styles.screen, styles.centerWrap]}>
        <LinearGradient
          colors={['#D95D39', '#A83A1E']}
          style={[styles.handoffCard, SHADOWS.floating]}
        >
          <Text style={styles.handoffEmoji}>🤝</Text>
          <Text style={styles.handoffEyebrow}>
            ODA KODU: {session.config.roomCode}
          </Text>
          <Text style={styles.handoffTitle}>
            Sıra {session.config.playerTwoName} için!
          </Text>
          <Text style={styles.handoffSub}>
            {session.config.playerOneName} seçimlerini gizlice tamamladı (
            {session.playerOneLikes.length} beğeni). Şimdi telefonu{' '}
            {session.config.playerTwoName} tarafına uzat!
          </Text>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              setSession((prev) =>
                prev ? { ...prev, status: 'player2' } : null
              )
            }
            style={styles.handoffBtn}
          >
            <Text style={styles.handoffBtnText}>
              Hazırım, {session.config.playerTwoName} Başlasın!
            </Text>
            <Ionicons name="arrow-forward" size={18} color={COLORS.terracotta} />
          </TouchableOpacity>
        </LinearGradient>
      </View>
    );
  }

  // Results Screen
  if (session.status === 'results') {
    const matchedRecipes = session.mutualMatchIds
      .map((id) => RECIPE_MAP[id])
      .filter((r): r is Recipe => Boolean(r));

    const fallbackIdeas = Array.from(
      new Set([...session.playerOneLikes, ...session.playerTwoLikes])
    )
      .slice(0, 3)
      .map((id) => RECIPE_MAP[id])
      .filter((r): r is Recipe => Boolean(r));

    return (
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={
            matchedRecipes.length > 0
              ? ['#5C7457', '#3D5239']
              : ['#D95D39', '#A83A1E']
          }
          style={[styles.resultBanner, SHADOWS.floating]}
        >
          <Text style={styles.resultEmoji}>
            {matchedRecipes.length > 0 ? '🎉' : '😅'}
          </Text>
          <Text style={styles.resultTitle}>
            {matchedRecipes.length > 0
              ? `${matchedRecipes.length} Ortak Eşleşme Bulundu!`
              : 'Tam Eşleşme Çıkmadı!'}
          </Text>
          <Text style={styles.resultSub}>
            {matchedRecipes.length > 0
              ? `${session.config.playerOneName} ve ${session.config.playerTwoName} bu yemeklerde buluştu.`
              : 'İkinizin de zevki bu turda farklıydı — aşağıda en yakın adaylar var veya yeni tur başlatabilirsiniz.'}
          </Text>
        </LinearGradient>

        <View style={styles.matchesList}>
          {(matchedRecipes.length > 0 ? matchedRecipes : fallbackIdeas).map(
            (recipe) => (
              <View key={recipe.id} style={[styles.matchResultCard, SHADOWS.soft]}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => openRecipe(recipe)}
                  style={styles.matchResultTop}
                >
                  <View
                    style={[
                      styles.matchThumb,
                      { backgroundColor: recipe.gradient[0] },
                    ]}
                  >
                    <Text style={styles.matchThumbEmoji}>{recipe.emoji}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.matchResultTitle}>{recipe.title}</Text>
                    <Text style={styles.matchResultSub}>
                      {getTotalMinutes(recipe)} dk • {recipe.calories} kcal •{' '}
                      {recipe.proteinGrams}g protein
                    </Text>
                  </View>
                </TouchableOpacity>

                <View style={styles.matchResultBtns}>
                  <TouchableOpacity
                    onPress={() => openRecipe(recipe)}
                    style={styles.matchBtnPrimary}
                  >
                    <Text style={styles.matchBtnPrimaryText}>Tarifi Aç</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleAddMatchToTonight(recipe)}
                    style={styles.matchBtnSecondary}
                  >
                    <Text style={styles.matchBtnSecondaryText}>
                      Bu Akşama Ekle
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )
          )}

          <TouchableOpacity
            onPress={() => setSession(null)}
            style={styles.restartBtn}
          >
            <Ionicons name="refresh" size={18} color={COLORS.espresso} />
            <Text style={styles.restartBtnText}>Yeni Ortak Oylama Başlat</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // Active Swiping (Player 1 or Player 2)
  const activePlayerName =
    session.status === 'player1'
      ? session.config.playerOneName
      : session.config.playerTwoName;
  const totalCards = session.config.deckRecipeIds.length;
  const currentStep = Math.min(cardIndex + 1, totalCards);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.turnBar}>
        <View>
          <Text style={styles.turnEyebrow}>
            ODA {session.config.roomCode} • TUR{' '}
            {session.status === 'player1' ? '1/2' : '2/2'}
          </Text>
          <Text style={styles.turnHeading}>{activePlayerName} Seçiyor</Text>
        </View>
        <TouchableOpacity
          onPress={() => setSession(null)}
          style={styles.cancelTurnBtn}
        >
          <Text style={styles.cancelTurnText}>İptal</Text>
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${(currentStep / totalCards) * 100}%` },
          ]}
        />
      </View>

      <View style={{ marginTop: 12 }}>
        <SwipeDeck
          items={currentDeckItems}
          onSwipeRight={(r) => handlePlayerSwipe(true, r)}
          onSwipeLeft={(r) => handlePlayerSwipe(false, r)}
          onPressDetail={openRecipe}
          compactHeight
          likeLabel="CANIM ÇEKTİ!"
          passLabel="PAS"
        />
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
  centerWrap: {
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    gap: 4,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.olive,
  },
  heading: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.espresso,
  },
  subtitle: {
    fontSize: 13.5,
    color: COLORS.inkSecondary,
    lineHeight: 20,
    marginTop: 2,
  },
  modeCard: {
    marginHorizontal: SPACING.lg,
    marginTop: 8,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  modeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modeBadgeActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.espresso,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  modeBadgeActiveText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  modeBadgeFuture: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.oliveLight,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  modeBadgeFutureText: {
    color: COLORS.oliveDark,
    fontSize: 12,
    fontWeight: '700',
  },
  modeNote: {
    fontSize: 12,
    color: COLORS.inkMuted,
    lineHeight: 17,
  },
  setupCard: {
    marginHorizontal: SPACING.lg,
    marginTop: 14,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.espresso,
    marginTop: 4,
  },
  input: {
    backgroundColor: COLORS.cream,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.espresso,
  },
  chipBarBleed: {
    marginHorizontal: -16,
  },
  countRow: {
    flexDirection: 'row',
    gap: 8,
  },
  countChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  countChipActive: {
    backgroundColor: COLORS.espresso,
    borderColor: COLORS.espresso,
  },
  countChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.inkSecondary,
  },
  countChipTextActive: {
    color: COLORS.white,
  },
  startButton: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.terracotta,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
  },
  startButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  handoffCard: {
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: 12,
  },
  handoffEmoji: {
    fontSize: 54,
  },
  handoffEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: 'rgba(255,255,255,0.8)',
  },
  handoffTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.white,
    textAlign: 'center',
  },
  handoffSub: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.92)',
    textAlign: 'center',
    lineHeight: 21,
  },
  handoffBtn: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: RADIUS.pill,
  },
  handoffBtnText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.terracotta,
  },
  turnBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: 10,
  },
  turnEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
    color: COLORS.terracotta,
  },
  turnHeading: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.espresso,
  },
  cancelTurnBtn: {
    backgroundColor: COLORS.creamDeep,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  cancelTurnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.inkSecondary,
  },
  progressTrack: {
    height: 6,
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.creamDeep,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.terracotta,
    borderRadius: 3,
  },
  resultBanner: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: 8,
  },
  resultEmoji: {
    fontSize: 44,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.white,
    textAlign: 'center',
  },
  resultSub: {
    fontSize: 13.5,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 19,
  },
  matchesList: {
    paddingHorizontal: SPACING.lg,
    marginTop: 14,
    gap: 12,
  },
  matchResultCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  matchResultTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  matchThumb: {
    width: 54,
    height: 54,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchThumbEmoji: {
    fontSize: 28,
  },
  matchResultTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.espresso,
  },
  matchResultSub: {
    fontSize: 12,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  matchResultBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  matchBtnPrimary: {
    flex: 1,
    backgroundColor: COLORS.terracotta,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  matchBtnPrimaryText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },
  matchBtnSecondary: {
    flex: 1,
    backgroundColor: COLORS.oliveLight,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  matchBtnSecondaryText: {
    color: COLORS.oliveDark,
    fontSize: 13,
    fontWeight: '800',
  },
  restartBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.creamDeep,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
  },
  restartBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.espresso,
  },
});
