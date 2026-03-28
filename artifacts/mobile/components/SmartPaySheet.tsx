import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { CreditCard } from "@/context/AppContext";

const C = Colors.light;
const { height: SCREEN_H } = Dimensions.get("window");

const POINT_VALUES: Record<string, number> = {
  "Ultimate Rewards": 0.02,
  "Membership Rewards": 0.02,
  Miles: 0.017,
};

const MERCHANT_CATEGORIES = [
  { id: "dining", label: "Dining", icon: "coffee", cardKey: "dining" as const },
  { id: "travel", label: "Travel", icon: "map-pin", cardKey: "travel" as const },
  { id: "groceries", label: "Groceries", icon: "shopping-bag", cardKey: "groceries" as const },
  { id: "gas", label: "Gas", icon: "droplet", cardKey: "gas" as const },
  { id: "shopping", label: "Shopping", icon: "tag", cardKey: "other" as const },
  { id: "entertainment", label: "Entertainment", icon: "film", cardKey: "other" as const },
  { id: "subscriptions", label: "Subscriptions", icon: "refresh-cw", cardKey: "other" as const },
];

interface CardResult {
  card: CreditCard;
  multiplier: number;
  pointsEarned: number;
  cashValue: number;
}

function calcResults(cards: CreditCard[], categoryKey: keyof CreditCard["categories"], amount: number): CardResult[] {
  return cards
    .map(card => {
      const multiplier = card.categories[categoryKey];
      const pointsEarned = Math.round(amount * multiplier);
      const pv = POINT_VALUES[card.pointsProgram] ?? 0.01;
      const cashValue = pointsEarned * pv;
      return { card, multiplier, pointsEarned, cashValue };
    })
    .sort((a, b) => b.cashValue - a.cashValue);
}

function MiniCard({ card, best }: { card: CreditCard; best: boolean }) {
  const gradients = card.gradients ?? [card.color, card.color];
  return (
    <LinearGradient
      colors={[gradients[0], gradients[gradients.length - 1]]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.miniCard, best && styles.miniCardBest]}
    >
      <Text style={styles.miniCardIssuer}>{card.issuer.toUpperCase()}</Text>
      <Text style={styles.miniCardName}>{card.name}</Text>
      <Text style={styles.miniCardLast}>•••• {card.lastFour}</Text>
    </LinearGradient>
  );
}

interface SmartPaySheetProps {
  visible: boolean;
  onClose: () => void;
  cards: CreditCard[];
}

export default function SmartPaySheet({ visible, onClose, cards }: SmartPaySheetProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(SCREEN_H)).current;
  const bgAnim = useRef(new Animated.Value(0)).current;

  const [selectedCategory, setSelectedCategory] = useState(MERCHANT_CATEGORIES[0]);
  const [amountText, setAmountText] = useState("100");
  const [confirmed, setConfirmed] = useState(false);

  const amount = parseFloat(amountText.replace(/[^0-9.]/g, "")) || 0;
  const results = calcResults(cards, selectedCategory.cardKey, amount);
  const bestCard = results[0];

  const isWeb = Platform.OS === "web";

  useEffect(() => {
    if (visible) {
      setConfirmed(false);
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          damping: 28,
          stiffness: 300,
          useNativeDriver: !isWeb,
        }),
        Animated.timing(bgAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: !isWeb,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: SCREEN_H,
          duration: 280,
          useNativeDriver: !isWeb,
        }),
        Animated.timing(bgAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: !isWeb,
        }),
      ]).start();
    }
  }, [visible]);

  function handleConfirm() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setConfirmed(true);
    setTimeout(() => {
      onClose();
      setConfirmed(false);
    }, 1800);
  }

  function handleCategorySelect(cat: typeof MERCHANT_CATEGORIES[0]) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedCategory(cat);
  }

  const bgOpacity = bgAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] });

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {/* Backdrop */}
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: "#000", opacity: bgOpacity }]}
          pointerEvents={visible ? "auto" : "none"}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        {/* Sheet */}
        <Animated.View
          style={[
            styles.sheet,
            { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) },
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Handle */}
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.applePayBadge}>
              <Feather name="zap" size={14} color={C.white} />
              <Text style={styles.applePayText}>Smart Pay</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={20} color={C.gray500} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {confirmed ? (
              <View style={styles.successState}>
                <View style={styles.successCircle}>
                  <Feather name="check" size={40} color={C.white} />
                </View>
                <Text style={styles.successTitle}>Payment Confirmed!</Text>
                <Text style={styles.successSub}>
                  Using {bestCard?.card.name} — earning {bestCard?.pointsEarned.toLocaleString()} pts
                </Text>
              </View>
            ) : (
              <>
                {/* Amount Input */}
                <View style={styles.amountSection}>
                  <Text style={styles.sectionLabel}>Purchase Amount</Text>
                  <View style={styles.amountRow}>
                    <Text style={styles.currencySign}>$</Text>
                    <TextInput
                      style={styles.amountInput}
                      value={amountText}
                      onChangeText={setAmountText}
                      keyboardType="decimal-pad"
                      selectTextOnFocus
                      placeholder="0.00"
                      placeholderTextColor={C.gray400}
                    />
                  </View>
                </View>

                {/* Category Chips */}
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Merchant Category</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
                    {MERCHANT_CATEGORIES.map(cat => (
                      <Pressable
                        key={cat.id}
                        style={[styles.categoryChip, selectedCategory.id === cat.id && styles.categoryChipActive]}
                        onPress={() => handleCategorySelect(cat)}
                      >
                        <Feather
                          name={cat.icon as any}
                          size={15}
                          color={selectedCategory.id === cat.id ? C.white : C.gray700}
                        />
                        <Text style={[
                          styles.categoryChipText,
                          selectedCategory.id === cat.id && styles.categoryChipTextActive,
                        ]}>
                          {cat.label}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>

                {/* Best Card Recommendation */}
                {bestCard && amount > 0 && (
                  <View style={styles.section}>
                    <View style={styles.bestCardHeader}>
                      <View style={styles.bestBadge}>
                        <Feather name="star" size={11} color={C.navy} />
                        <Text style={styles.bestBadgeText}>Best Choice</Text>
                      </View>
                      <Text style={styles.sectionLabel}>Recommended Card</Text>
                    </View>

                    <View style={styles.bestCardContainer}>
                      <MiniCard card={bestCard.card} best />
                      <View style={styles.bestCardStats}>
                        <View style={styles.statRow}>
                          <Text style={styles.statLabel}>Points Earned</Text>
                          <Text style={styles.statValueBig}>
                            +{bestCard.pointsEarned.toLocaleString()}
                          </Text>
                        </View>
                        <View style={styles.statRow}>
                          <Text style={styles.statLabel}>Cash Value</Text>
                          <Text style={styles.statValueGold}>
                            ${bestCard.cashValue.toFixed(2)}
                          </Text>
                        </View>
                        <View style={styles.statRow}>
                          <Text style={styles.statLabel}>Multiplier</Text>
                          <Text style={styles.statValue}>{bestCard.multiplier}x on {selectedCategory.label}</Text>
                        </View>
                        <View style={styles.statRow}>
                          <Text style={styles.statLabel}>Program</Text>
                          <Text style={styles.statValue}>{bestCard.card.pointsProgram}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                )}

                {/* All Cards Ranked */}
                {results.length > 1 && amount > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>All Cards Compared</Text>
                    <View style={styles.cardList}>
                      {results.map((r, i) => (
                        <View key={r.card.id} style={[styles.cardListItem, i === 0 && styles.cardListItemBest]}>
                          <View style={styles.cardListRank}>
                            <Text style={[styles.rankNum, i === 0 && styles.rankNumBest]}>#{i + 1}</Text>
                          </View>
                          <View style={[styles.cardListDot, { backgroundColor: (r.card.gradients ?? [r.card.color])[0] }]} />
                          <View style={styles.cardListInfo}>
                            <Text style={styles.cardListName}>{r.card.issuer} {r.card.name}</Text>
                            <Text style={styles.cardListSub}>{r.multiplier}x → {r.pointsEarned.toLocaleString()} pts</Text>
                          </View>
                          <View style={styles.cardListValue}>
                            <Text style={[styles.cardListValueText, i === 0 && styles.cardListValueBest]}>
                              ${r.cashValue.toFixed(2)}
                            </Text>
                            {i === 0 && <Feather name="award" size={12} color={C.gold} />}
                          </View>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {/* Confirm Button */}
                <View style={styles.footer}>
                  <Pressable
                    style={[styles.confirmBtn, !bestCard && styles.confirmBtnDisabled]}
                    onPress={handleConfirm}
                    disabled={!bestCard || amount === 0}
                  >
                    <LinearGradient
                      colors={[C.navy, "#1a3a6e"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.confirmGradient}
                    >
                      <Feather name="zap" size={18} color={C.gold} />
                      <Text style={styles.confirmText}>
                        Pay ${amount > 0 ? amount.toFixed(2) : "0.00"} with {bestCard?.card.issuer ?? "Best Card"}
                      </Text>
                    </LinearGradient>
                  </Pressable>
                  <Text style={styles.footerNote}>
                    Earns up to {bestCard?.pointsEarned.toLocaleString() ?? "0"} pts • ${bestCard?.cashValue.toFixed(2) ?? "0.00"} in value
                  </Text>
                </View>
              </>
            )}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: C.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: SCREEN_H * 0.9,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.12, shadowRadius: 20 },
      android: { elevation: 24 },
      web: { boxShadow: "0 -4px 30px rgba(0,0,0,0.12)" },
    }),
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.gray200,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: C.gray100,
  },
  applePayBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: C.navy,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  applePayText: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    color: C.white,
    letterSpacing: 0.3,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: C.gray500,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  amountSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    alignItems: "center",
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  currencySign: {
    fontFamily: "Inter_700Bold",
    fontSize: 40,
    color: C.gray400,
    marginTop: 4,
  },
  amountInput: {
    fontFamily: "Inter_700Bold",
    fontSize: 56,
    color: C.gray900,
    minWidth: 80,
    textAlign: "center",
  },
  categoryRow: {
    gap: 8,
    paddingBottom: 4,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.gray100,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  categoryChipActive: {
    backgroundColor: C.navy,
    borderColor: C.navy,
  },
  categoryChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: C.gray700,
  },
  categoryChipTextActive: {
    color: C.white,
  },
  bestCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  bestBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: C.gold + "22",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.gold + "44",
  },
  bestBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: C.navy,
  },
  bestCardContainer: {
    flexDirection: "row",
    gap: 14,
    backgroundColor: C.gray50,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.gold + "33",
  },
  miniCard: {
    width: 110,
    height: 70,
    borderRadius: 10,
    padding: 10,
    justifyContent: "space-between",
    flexShrink: 0,
  },
  miniCardBest: {
    ...Platform.select({
      ios: { shadowColor: C.gold, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 8 },
      android: { elevation: 4 },
      web: { boxShadow: `0 2px 12px ${C.gold}44` },
    }),
  },
  miniCardIssuer: {
    fontFamily: "Inter_700Bold",
    fontSize: 7,
    color: "rgba(255,255,255,0.7)",
    letterSpacing: 1,
  },
  miniCardName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 9,
    color: C.white,
  },
  miniCardLast: {
    fontFamily: "Inter_400Regular",
    fontSize: 8,
    color: "rgba(255,255,255,0.7)",
  },
  bestCardStats: {
    flex: 1,
    gap: 8,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray500,
  },
  statValueBig: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: C.navy,
  },
  statValueGold: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: C.gold,
  },
  statValue: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: C.gray700,
  },
  cardList: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.gray200,
  },
  cardListItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: C.white,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.gray100,
  },
  cardListItemBest: {
    backgroundColor: C.navy + "08",
  },
  cardListRank: {
    width: 24,
    alignItems: "center",
  },
  rankNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    color: C.gray400,
  },
  rankNumBest: {
    color: C.navy,
  },
  cardListDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  cardListInfo: {
    flex: 1,
  },
  cardListName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: C.gray900,
  },
  cardListSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: C.gray500,
    marginTop: 1,
  },
  cardListValue: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  cardListValueText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: C.gray700,
  },
  cardListValueBest: {
    color: C.gold,
  },
  footer: {
    padding: 20,
    paddingTop: 24,
    gap: 10,
  },
  confirmBtn: {
    borderRadius: 18,
    overflow: "hidden",
  },
  confirmBtnDisabled: {
    opacity: 0.5,
  },
  confirmGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    paddingHorizontal: 24,
  },
  confirmText: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: C.white,
  },
  footerNote: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray400,
    textAlign: "center",
  },
  successState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 16,
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: C.green,
    alignItems: "center",
    justifyContent: "center",
  },
  successTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: C.gray900,
  },
  successSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: C.gray500,
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
