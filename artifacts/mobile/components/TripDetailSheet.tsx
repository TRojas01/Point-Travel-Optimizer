import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import type { CreditCard, TravelGoal } from "@/context/AppContext";

const C = Colors.light;

const POINT_VALUES: Record<string, number> = {
  "Ultimate Rewards": 0.02,
  "Membership Rewards": 0.02,
  Miles: 0.017,
};

const BOOKING_URLS: Record<string, string> = {
  "Maldives": "https://www.google.com/travel/flights?q=flights+to+maldives",
  "Tokyo, Japan": "https://www.google.com/travel/flights?q=flights+to+tokyo",
  "Paris, France": "https://www.google.com/travel/flights?q=flights+to+paris",
  "Bali, Indonesia": "https://www.google.com/travel/flights?q=flights+to+bali",
  "Rome, Italy": "https://www.google.com/travel/flights?q=flights+to+rome",
  "New York, USA": "https://www.google.com/travel/flights?q=flights+to+new+york",
};

function getBookingUrl(destination: string): string {
  const match = Object.keys(BOOKING_URLS).find(k =>
    destination.toLowerCase().includes(k.toLowerCase())
  );
  if (match) return BOOKING_URLS[match];
  const encoded = encodeURIComponent(`flights to ${destination}`);
  return `https://www.google.com/travel/flights?q=${encoded}`;
}

interface CardRank {
  card: CreditCard;
  multiplier: number;
  pointsEarned: number;
  cashValue: number;
  rank: number;
}

function rankCards(cards: CreditCard[], estimatedCost: number): CardRank[] {
  return cards
    .map(card => {
      const multiplier = card.categories.travel;
      const pointsEarned = Math.round(estimatedCost * multiplier);
      const pv = POINT_VALUES[card.pointsProgram] ?? 0.01;
      const cashValue = pointsEarned * pv;
      return { card, multiplier, pointsEarned, cashValue, rank: 0 };
    })
    .sort((a, b) => b.cashValue - a.cashValue)
    .map((r, i) => ({ ...r, rank: i + 1 }));
}

interface Props {
  goal: TravelGoal | null;
  cards: CreditCard[];
  onClose: () => void;
}

export default function TripDetailSheet({ goal, cards, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  if (!goal) return null;

  const ranked = rankCards(cards, goal.estimatedCost);
  const best = ranked[0];
  const progress = Math.min(1, goal.currentPoints / goal.pointsNeeded);
  const depDate = new Date(goal.departureDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const retDate = new Date(goal.returnDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const bookingUrl = getBookingUrl(goal.destination);

  async function handleBook() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const supported = await Linking.canOpenURL(bookingUrl);
    if (supported || isWeb) {
      await Linking.openURL(bookingUrl);
    }
  }

  const statusColors = {
    planning: C.orange,
    "on-track": C.navy,
    ready: C.green,
  };

  return (
    <Modal visible={!!goal} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.container, { paddingBottom: insets.bottom + (isWeb ? 34 : 0) }]}>
        {/* Handle bar */}
        <View style={styles.handle} />

        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={onClose} style={styles.backBtn}>
            <Feather name="x" size={20} color={C.gray700} />
          </Pressable>
          <Text style={styles.headerTitle}>Trip Details</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {/* Destination Hero */}
          <LinearGradient
            colors={[C.navy, "#1a3a6e"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.hero}
          >
            <View style={styles.heroTop}>
              <View style={[styles.statusDot, { backgroundColor: statusColors[goal.status] }]} />
              <Text style={styles.statusText}>
                {goal.status === "ready" ? "Ready to Book!" : goal.status === "on-track" ? "On Track" : "Planning"}
              </Text>
            </View>
            <Text style={styles.heroDestination}>{goal.destination}</Text>
            <View style={styles.heroMeta}>
              <View style={styles.heroMetaItem}>
                <Feather name="calendar" size={13} color="rgba(255,255,255,0.7)" />
                <Text style={styles.heroMetaText}>{depDate}</Text>
              </View>
              <View style={styles.heroDivider} />
              <View style={styles.heroMetaItem}>
                <Feather name="users" size={13} color="rgba(255,255,255,0.7)" />
                <Text style={styles.heroMetaText}>{goal.travelers} travelers</Text>
              </View>
              <View style={styles.heroDivider} />
              <View style={styles.heroMetaItem}>
                <Feather name="dollar-sign" size={13} color="rgba(255,255,255,0.7)" />
                <Text style={styles.heroMetaText}>${goal.estimatedCost.toLocaleString()}</Text>
              </View>
            </View>

            {/* Progress */}
            <View style={styles.progressSection}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Points Progress</Text>
                <Text style={styles.progressPct}>{Math.round(progress * 100)}%</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` as any }]} />
              </View>
              <View style={styles.progressFooter}>
                <Text style={styles.progressCurrent}>{goal.currentPoints.toLocaleString()} pts</Text>
                <Text style={styles.progressNeeded}>/ {goal.pointsNeeded.toLocaleString()} needed</Text>
              </View>
            </View>
          </LinearGradient>

          {/* Best Card to Book With */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Best Card to Book With</Text>
              <View style={styles.goldBadge}>
                <Feather name="zap" size={11} color={C.navy} />
                <Text style={styles.goldBadgeText}>AI Recommended</Text>
              </View>
            </View>

            {best && (
              <View style={[styles.bestCardBox, { borderColor: (best.card.gradients ?? [best.card.color])[0] + "33" }]}>
                <LinearGradient
                  colors={best.card.gradients ? [best.card.gradients[0], best.card.gradients[best.card.gradients.length - 1]] : [best.card.color, best.card.color]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.bestCardVisual}
                >
                  <Text style={styles.bestCardIssuer}>{best.card.issuer.toUpperCase()}</Text>
                  <Text style={styles.bestCardName}>{best.card.name}</Text>
                  <Text style={styles.bestCardLast}>•••• {best.card.lastFour}</Text>
                </LinearGradient>
                <View style={styles.bestCardStats}>
                  <View style={styles.statItem}>
                    <Text style={styles.statNum}>+{best.pointsEarned.toLocaleString()}</Text>
                    <Text style={styles.statLbl}>Points Earned</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={[styles.statNum, { color: C.gold }]}>${best.cashValue.toFixed(2)}</Text>
                    <Text style={styles.statLbl}>Cash Value</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statNum}>{best.multiplier}x</Text>
                    <Text style={styles.statLbl}>On Travel</Text>
                  </View>
                </View>
                <Text style={styles.bestCardNote}>
                  Using your {best.card.issuer} {best.card.name} earns {best.multiplier}x {best.card.pointsProgram} points on travel bookings — ${best.cashValue.toFixed(2)} in value on this trip.
                </Text>
              </View>
            )}
          </View>

          {/* All Cards Ranked */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>All Cards — Points Breakdown</Text>
            <Text style={styles.sectionSubtitle}>Ranked by value earned on ${goal.estimatedCost.toLocaleString()} travel spend</Text>
            <View style={styles.cardList}>
              {ranked.map((r, i) => (
                <View key={r.card.id} style={[styles.cardRow, i === 0 && styles.cardRowBest]}>
                  <View style={[styles.rankCircle, i === 0 && styles.rankCircleBest]}>
                    <Text style={[styles.rankText, i === 0 && styles.rankTextBest]}>#{r.rank}</Text>
                  </View>
                  <View style={[styles.cardDot, { backgroundColor: (r.card.gradients ?? [r.card.color])[0] }]} />
                  <View style={styles.cardRowInfo}>
                    <Text style={styles.cardRowName}>{r.card.issuer} {r.card.name}</Text>
                    <Text style={styles.cardRowSub}>
                      {r.multiplier}x travel → {r.pointsEarned.toLocaleString()} {r.card.pointsProgram} pts
                    </Text>
                  </View>
                  <View style={styles.cardRowRight}>
                    <Text style={[styles.cardRowValue, i === 0 && { color: C.gold }]}>
                      ${r.cashValue.toFixed(2)}
                    </Text>
                    {i === 0 && <Text style={styles.bestLabel}>BEST</Text>}
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Trip Dates */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Trip Summary</Text>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Feather name="calendar" size={16} color={C.navy} />
                <Text style={styles.summaryLabel}>Departs</Text>
                <Text style={styles.summaryValue}>{depDate}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Feather name="calendar" size={16} color={C.navy} />
                <Text style={styles.summaryLabel}>Returns</Text>
                <Text style={styles.summaryValue}>{retDate}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Feather name="users" size={16} color={C.navy} />
                <Text style={styles.summaryLabel}>Travelers</Text>
                <Text style={styles.summaryValue}>{goal.travelers} people</Text>
              </View>
              <View style={styles.summaryItem}>
                <Feather name="credit-card" size={16} color={C.navy} />
                <Text style={styles.summaryLabel}>Est. Cost</Text>
                <Text style={styles.summaryValue}>${goal.estimatedCost.toLocaleString()}</Text>
              </View>
            </View>
          </View>

          {/* Book Now Button */}
          <View style={styles.footer}>
            <Pressable style={styles.bookBtn} onPress={handleBook}>
              <LinearGradient
                colors={[C.navy, "#1a3a6e"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.bookGradient}
              >
                <Feather name="external-link" size={18} color={C.white} />
                <Text style={styles.bookText}>Search Flights on Google</Text>
              </LinearGradient>
            </Pressable>
            <Text style={styles.bookNote}>
              Opens Google Flights • Use {best?.card.issuer} {best?.card.name} at checkout to earn {best?.multiplier}x points
            </Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.white,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.gray200,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 4,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.gray100,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: C.gray900,
  },
  content: {
    paddingBottom: 32,
  },
  hero: {
    margin: 20,
    borderRadius: 24,
    padding: 24,
    gap: 8,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
    letterSpacing: 0.5,
  },
  heroDestination: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: C.white,
    marginBottom: 12,
  },
  heroMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
  },
  heroMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  heroMetaText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
  },
  heroDivider: {
    width: 1,
    height: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  progressSection: {},
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  progressLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
  },
  progressPct: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    color: C.white,
  },
  progressBar: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 6,
  },
  progressFill: {
    height: "100%",
    backgroundColor: C.gold,
    borderRadius: 3,
  },
  progressFooter: {
    flexDirection: "row",
    gap: 4,
  },
  progressCurrent: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    color: C.white,
  },
  progressNeeded: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.5)",
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: C.gray900,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray500,
    marginBottom: 12,
  },
  goldBadge: {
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
  goldBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: C.navy,
  },
  bestCardBox: {
    backgroundColor: C.gray50,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    gap: 14,
  },
  bestCardVisual: {
    height: 80,
    borderRadius: 12,
    padding: 14,
    justifyContent: "space-between",
  },
  bestCardIssuer: {
    fontFamily: "Inter_700Bold",
    fontSize: 8,
    color: "rgba(255,255,255,0.6)",
    letterSpacing: 1.5,
  },
  bestCardName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: C.white,
  },
  bestCardLast: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    color: "rgba(255,255,255,0.6)",
  },
  bestCardStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: C.navy,
  },
  statLbl: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: C.gray500,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: C.gray200,
  },
  bestCardNote: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.gray600 ?? C.gray500,
    lineHeight: 20,
    backgroundColor: C.white,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: C.gray100,
  },
  cardList: {
    gap: 8,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.white,
    borderRadius: 14,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: C.gray100,
  },
  cardRowBest: {
    borderColor: C.gold + "44",
    backgroundColor: C.gold + "06",
  },
  rankCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  rankCircleBest: {
    backgroundColor: C.navy,
  },
  rankText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    color: C.gray500,
  },
  rankTextBest: {
    color: C.white,
  },
  cardDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    flexShrink: 0,
  },
  cardRowInfo: {
    flex: 1,
  },
  cardRowName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: C.gray900,
  },
  cardRowSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: C.gray500,
    marginTop: 2,
  },
  cardRowRight: {
    alignItems: "flex-end",
  },
  cardRowValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: C.gray700,
  },
  bestLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    color: C.gold,
    letterSpacing: 0.5,
    marginTop: 1,
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  summaryItem: {
    width: "47%",
    backgroundColor: C.gray50,
    borderRadius: 14,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: C.gray100,
  },
  summaryLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: C.gray500,
  },
  summaryValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: C.gray900,
  },
  footer: {
    paddingHorizontal: 20,
    gap: 10,
  },
  bookBtn: {
    borderRadius: 18,
    overflow: "hidden",
  },
  bookGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    paddingHorizontal: 24,
  },
  bookText: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: C.white,
  },
  bookNote: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray400,
    textAlign: "center",
    lineHeight: 18,
  },
});
