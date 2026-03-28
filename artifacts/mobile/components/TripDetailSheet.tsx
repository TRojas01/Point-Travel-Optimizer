import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Image,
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

const AIRPORT_CODES: Record<string, string> = {
  "Tokyo": "TYO",
  "Paris": "PAR",
  "Maldives": "MLE",
  "Bali": "DPS",
  "Rome": "FCO",
  "New York": "NYC",
  "London": "LON",
  "Dubai": "DXB",
  "Bangkok": "BKK",
  "Singapore": "SIN",
  "Sydney": "SYD",
  "Barcelona": "BCN",
  "Amsterdam": "AMS",
  "Cancun": "CUN",
  "Miami": "MIA",
  "Los Angeles": "LAX",
  "Chicago": "CHI",
  "San Francisco": "SFO",
};

const DEST_IMAGES: Record<string, string> = {
  "Tokyo, Japan": "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80",
  "Paris, France": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80",
  "Maldives": "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80",
  "Bali, Indonesia": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80",
  "Rome, Italy": "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&q=80",
  "New York, USA": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&q=80",
};

function getDestImage(destination: string): string | undefined {
  const match = Object.keys(DEST_IMAGES).find(k =>
    destination.toLowerCase().includes(k.split(",")[0].toLowerCase())
  );
  return match ? DEST_IMAGES[match] : undefined;
}

function getAirportCode(destination: string): string | null {
  const city = Object.keys(AIRPORT_CODES).find(k =>
    destination.toLowerCase().includes(k.toLowerCase())
  );
  return city ? AIRPORT_CODES[city] : null;
}

function buildBookingUrl(goal: TravelGoal): string {
  const dest = goal.destination.toLowerCase();
  const dep = goal.departureDate;
  const ret = goal.returnDate;
  const pax = goal.travelers;

  // Paris → Air France Flying Blue award booking
  if (dest.includes("paris")) {
    return `https://www.airfrance.us/en/common/booking/booking.do?bookingFlow=REWARD&origin=US&destination=CDG&departure=${dep}&return=${ret}&adult=${pax}&cabin=M`;
  }

  const iata = getAirportCode(goal.destination);
  if (iata) {
    return `https://www.kayak.com/flights/anywhere-${iata}/${dep}/${ret}/${pax}adults?sort=bestflight_a`;
  }

  // Fallback: Google Flights with dates and traveler count in the query
  const depDate = new Date(dep + "T12:00:00");
  const retDate = new Date(ret + "T12:00:00");
  const depFmt = depDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const retFmt = retDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const q = `roundtrip flights to ${goal.destination} departing ${depFmt} returning ${retFmt} ${pax} passengers`;
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(q)}&hl=en&gl=us&curr=USD`;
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
  const bookingUrl = buildBookingUrl(goal);
  const depShort = new Date(goal.departureDate + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const retShort = new Date(goal.returnDate + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const destImgUrl = getDestImage(goal.destination);

  const statusLabel = goal.status === "ready" ? "Ready to Book" : goal.status === "on-track" ? "On Track" : "Planning";
  const statusColor = goal.status === "ready" ? C.green : goal.status === "on-track" ? C.navy : C.orange;

  async function handleBook() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const supported = await Linking.canOpenURL(bookingUrl);
    if (supported || isWeb) await Linking.openURL(bookingUrl);
  }

  return (
    <Modal visible={!!goal} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.container, { paddingBottom: insets.bottom + (isWeb ? 34 : 0) }]}>
        <ScrollView showsVerticalScrollIndicator={false} bounces contentContainerStyle={styles.scrollContent}>

          {/* Hero photo */}
          <View style={styles.heroWrap}>
            {destImgUrl ? (
              <Image source={{ uri: destImgUrl }} style={styles.heroImage} resizeMode="cover" />
            ) : (
              <LinearGradient colors={[C.navy, "#4a0009"]} style={styles.heroImage} />
            )}
            <LinearGradient
              colors={["rgba(0,0,0,0.0)", "rgba(0,0,0,0.65)"]}
              style={StyleSheet.absoluteFillObject}
            />

            {/* Close button */}
            <Pressable onPress={onClose} style={styles.heroClose}>
              <Feather name="x" size={18} color={C.white} />
            </Pressable>

            {/* Text at bottom of hero */}
            <View style={styles.heroText}>
              <View style={[styles.statusPill, { backgroundColor: statusColor }]}>
                <Text style={styles.statusPillText}>{statusLabel}</Text>
              </View>
              <Text style={styles.heroTitle}>{goal.destination}</Text>
              <View style={styles.heroMeta}>
                <Feather name="calendar" size={12} color="rgba(255,255,255,0.75)" />
                <Text style={styles.heroMetaText}>{depDate}</Text>
                <View style={styles.metaDot} />
                <Feather name="users" size={12} color="rgba(255,255,255,0.75)" />
                <Text style={styles.heroMetaText}>{goal.travelers} travelers</Text>
                <View style={styles.metaDot} />
                <Feather name="dollar-sign" size={12} color="rgba(255,255,255,0.75)" />
                <Text style={styles.heroMetaText}>${goal.estimatedCost.toLocaleString()}</Text>
              </View>
            </View>
          </View>

          {/* Progress strip */}
          <View style={styles.progressStrip}>
            <View style={styles.progressInfo}>
              <Text style={styles.progressLabel}>Points Progress</Text>
              <Text style={styles.progressVal}>{goal.currentPoints.toLocaleString()} / {goal.pointsNeeded.toLocaleString()}</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, {
                width: `${Math.round(progress * 100)}%` as any,
                backgroundColor: progress >= 1 ? C.green : C.navy,
              }]} />
            </View>
            <Text style={styles.progressPct}>{Math.round(progress * 100)}% complete</Text>
          </View>

          {/* Body sections */}
          <View style={styles.body}>

            {/* Best card recommendation */}
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Best Card to Book With</Text>
              <View style={styles.aiBadge}>
                <Feather name="zap" size={10} color={C.gold} />
                <Text style={styles.aiBadgeText}>AI Pick</Text>
              </View>
            </View>

            {best && (
              <View style={styles.bestCardBox}>
                <LinearGradient
                  colors={best.card.gradients
                    ? [best.card.gradients[0], best.card.gradients[best.card.gradients.length - 1]]
                    : [best.card.color, best.card.color]}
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
                    <Text style={styles.statLbl}>Points</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={[styles.statNum, { color: C.gold }]}>${best.cashValue.toFixed(0)}</Text>
                    <Text style={styles.statLbl}>Value</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statNum}>{best.multiplier}x</Text>
                    <Text style={styles.statLbl}>Travel</Text>
                  </View>
                </View>

                <Text style={styles.bestCardNote}>
                  Earn {best.multiplier}x {best.card.pointsProgram} on this booking — ${best.cashValue.toFixed(2)} in rewards value.
                </Text>
              </View>
            )}

            {/* All cards ranked */}
            <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>Card Comparison</Text>
            <Text style={styles.sectionSub}>All cards ranked by value on ${goal.estimatedCost.toLocaleString()} travel spend</Text>
            <View style={styles.cardList}>
              {ranked.map((r, i) => (
                <View key={r.card.id} style={[styles.cardRow, i === 0 && styles.cardRowTop]}>
                  <View style={[styles.rankBubble, i === 0 && styles.rankBubbleTop]}>
                    <Text style={[styles.rankNum, i === 0 && styles.rankNumTop]}>{r.rank}</Text>
                  </View>
                  <View style={[styles.cardDot, { backgroundColor: (r.card.gradients ?? [r.card.color])[0] }]} />
                  <View style={styles.cardRowInfo}>
                    <Text style={styles.cardRowName}>{r.card.issuer} {r.card.name}</Text>
                    <Text style={styles.cardRowSub}>{r.multiplier}x → {r.pointsEarned.toLocaleString()} pts</Text>
                  </View>
                  <View style={styles.cardRowRight}>
                    <Text style={[styles.cardRowVal, i === 0 && { color: C.gold }]}>${r.cashValue.toFixed(2)}</Text>
                    {i === 0 && <Text style={styles.bestTag}>BEST</Text>}
                  </View>
                </View>
              ))}
            </View>

            {/* Summary grid */}
            <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>Trip Summary</Text>
            <View style={styles.summaryGrid}>
              {[
                { icon: "calendar" as const, label: "Departs", val: depDate },
                { icon: "calendar" as const, label: "Returns", val: retDate },
                { icon: "users" as const, label: "Travelers", val: `${goal.travelers} people` },
                { icon: "dollar-sign" as const, label: "Est. Cost", val: `$${goal.estimatedCost.toLocaleString()}` },
              ].map(item => (
                <View key={item.label} style={styles.summaryItem}>
                  <Feather name={item.icon} size={15} color={C.navy} />
                  <Text style={styles.summaryLabel}>{item.label}</Text>
                  <Text style={styles.summaryVal}>{item.val}</Text>
                </View>
              ))}
            </View>

            {/* Book button */}
            <Pressable style={styles.bookBtn} onPress={handleBook}>
              <LinearGradient
                colors={[C.navy, "#4a0009"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.bookGrad}
              >
                <Feather name="external-link" size={17} color={C.white} />
                <Text style={styles.bookText}>
                  {goal.destination.toLowerCase().includes("paris")
                    ? "Transfer Points to Flying Blue & Book with Air France"
                    : `Book Flights · ${depShort} – ${retShort} · ${goal.travelers} ${goal.travelers === 1 ? "traveler" : "travelers"}`}
                </Text>
              </LinearGradient>
            </Pressable>
            {best && (
              <Text style={styles.bookNote}>
                Use {best.card.issuer} {best.card.name} at checkout for {best.multiplier}x points
              </Text>
            )}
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
  scrollContent: {
    paddingBottom: 32,
  },
  heroWrap: {
    height: 260,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroClose: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroText: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    gap: 6,
  },
  statusPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 2,
  },
  statusPillText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    color: C.white,
    letterSpacing: 0.3,
  },
  heroTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: C.white,
    letterSpacing: -0.5,
  },
  heroMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  heroMetaText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.75)",
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  progressStrip: {
    backgroundColor: C.white,
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: C.gray100,
  },
  progressInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  progressLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: C.gray500,
  },
  progressVal: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: C.gray900,
  },
  progressBar: {
    height: 6,
    backgroundColor: C.gray100,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressPct: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray500,
  },
  body: {
    padding: 20,
    gap: 0,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
    marginTop: 8,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: C.gray900,
    letterSpacing: -0.3,
    marginTop: 20,
  },
  sectionSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray500,
    marginBottom: 12,
    marginTop: -14,
  },
  aiBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: C.gold + "18",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.gold + "33",
  },
  aiBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: C.gray700,
  },
  bestCardBox: {
    backgroundColor: C.gray50,
    borderRadius: 18,
    padding: 16,
    gap: 14,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: C.gray100,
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
    color: "rgba(255,255,255,0.55)",
    letterSpacing: 1.5,
  },
  bestCardName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: C.white,
  },
  bestCardLast: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    color: "rgba(255,255,255,0.55)",
  },
  bestCardStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  statItem: { flex: 1, alignItems: "center" },
  statNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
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
    height: 32,
    backgroundColor: C.gray200,
  },
  bestCardNote: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.gray500,
    lineHeight: 19,
    backgroundColor: C.white,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: C.gray100,
  },
  cardList: { gap: 8, marginBottom: 24 },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: C.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.gray100,
  },
  cardRowTop: {
    borderColor: C.gold + "44",
    backgroundColor: C.gold + "05",
  },
  rankBubble: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: C.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  rankBubbleTop: { backgroundColor: C.navy },
  rankNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    color: C.gray500,
  },
  rankNumTop: { color: C.white },
  cardDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  cardRowInfo: { flex: 1 },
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
  cardRowRight: { alignItems: "flex-end" },
  cardRowVal: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: C.gray700,
  },
  bestTag: {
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
    marginBottom: 24,
  },
  summaryItem: {
    width: "47%",
    backgroundColor: C.gray50,
    borderRadius: 14,
    padding: 14,
    gap: 5,
    borderWidth: 1,
    borderColor: C.gray100,
  },
  summaryLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: C.gray500,
  },
  summaryVal: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: C.gray900,
  },
  bookBtn: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 10,
  },
  bookGrad: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 17,
  },
  bookText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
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
