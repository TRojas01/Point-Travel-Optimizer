import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CardDisplay } from "@/components/CardDisplay";
import { SectionHeader } from "@/components/SectionHeader";
import SmartPaySheet from "@/components/SmartPaySheet";
import TripDetailSheet from "@/components/TripDetailSheet";
import Colors from "@/constants/colors";
import { useApp, type TravelGoal } from "@/context/AppContext";

const C = Colors.light;

const DEST_IMAGES: Record<string, string> = {
  "Tokyo, Japan": "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&q=80",
  "Paris, France": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&q=80",
  "Maldives": "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=400&q=80",
  "Bali, Indonesia": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&q=80",
  "Rome, Italy": "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=400&q=80",
  "New York, USA": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400&q=80",
};

function getDestImage(dest: string): string | undefined {
  const match = Object.keys(DEST_IMAGES).find(k =>
    dest.toLowerCase().includes(k.split(",")[0].toLowerCase())
  );
  return match ? DEST_IMAGES[match] : undefined;
}

const AI_NOTIFICATIONS = [
  {
    id: "n1",
    icon: "trending-up" as const,
    title: "30% Transfer Bonus",
    body: "Chase → United MileagePlus. Transfer 50K pts for 65K miles. Perfect for Tokyo.",
    action: "View Deal",
    route: "/(tabs)/travel" as const,
    accent: C.navy,
  },
  {
    id: "n2",
    icon: "star" as const,
    title: "Maldives Deal Alert",
    body: "Amex Platinum: 5x on Emirates this week. Earn 41K pts toward your Maldives goal.",
    action: "Book Flights",
    route: "/(tabs)/travel" as const,
    accent: "#D4AF37",
  },
  {
    id: "n3",
    icon: "check-circle" as const,
    title: "You're Ready to Book",
    body: "253,850 pts exceeds the 200K needed for Maldives. Redeem through Amex Travel.",
    action: "Redeem Now",
    route: "/(tabs)/travel" as const,
    accent: C.green,
  },
];

function AiNotificationBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const isWeb = Platform.OS === "web";

  const active = AI_NOTIFICATIONS.filter(n => !dismissed.has(n.id));
  const notif = active[currentIndex % Math.max(active.length, 1)];

  useEffect(() => {
    if (active.length === 0) return;
    const timer = setInterval(() => {
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: !isWeb }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: !isWeb }),
      ]).start();
      setCurrentIndex(i => (i + 1) % active.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [active.length]);

  if (!notif || active.length === 0) return null;

  return (
    <Animated.View style={[styles.notifBanner, { opacity: fadeAnim }]}>
      <View style={[styles.notifAccent, { backgroundColor: notif.accent }]} />
      <View style={[styles.notifIconWrap, { backgroundColor: notif.accent + "15" }]}>
        <Feather name={notif.icon} size={15} color={notif.accent} />
      </View>
      <View style={styles.notifText}>
        <View style={styles.notifLabelRow}>
          <Text style={styles.notifAiLabel}>AI Alert</Text>
          <Text style={styles.notifIndicator}>
            {active.map((_, i) => i === currentIndex % active.length ? "●" : "○").join(" ")}
          </Text>
        </View>
        <Text style={styles.notifTitle}>{notif.title}</Text>
        <Text style={styles.notifBody} numberOfLines={2}>{notif.body}</Text>
        <TouchableOpacity onPress={() => router.push(notif.route)}>
          <Text style={[styles.notifAction, { color: notif.accent }]}>{notif.action} →</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        onPress={() => setDismissed(prev => new Set([...prev, notif.id]))}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Feather name="x" size={14} color={C.gray400} />
      </TouchableOpacity>
    </Animated.View>
  );
}

function GoalMiniCard({ goal, onPress }: { goal: TravelGoal; onPress: () => void }) {
  const imgUrl = getDestImage(goal.destination);
  const progress = Math.min(1, goal.currentPoints / goal.pointsNeeded);
  const statusColor = goal.status === "ready" ? C.green : goal.status === "on-track" ? C.navy : C.orange;

  return (
    <TouchableOpacity style={styles.miniGoalCard} onPress={onPress} activeOpacity={0.88}>
      <View style={styles.miniGoalImg}>
        {imgUrl ? (
          <Image source={{ uri: imgUrl }} style={styles.miniGoalImage} resizeMode="cover" />
        ) : (
          <LinearGradient colors={[C.navy, "#4a0009"]} style={styles.miniGoalImage} />
        )}
      </View>
      <View style={styles.miniGoalInfo}>
        <Text style={styles.miniGoalDest} numberOfLines={1}>{goal.destination}</Text>
        <View style={styles.miniGoalBar}>
          <View style={[styles.miniGoalFill, { width: `${Math.round(progress * 100)}%` as any, backgroundColor: statusColor }]} />
        </View>
        <Text style={styles.miniGoalPct}>{Math.round(progress * 100)}% of {(goal.pointsNeeded / 1000).toFixed(0)}K pts</Text>
      </View>
      <Feather name="chevron-right" size={14} color={C.gray400} />
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { cards, goals, totalPoints, totalValue } = useApp();
  const [smartPayVisible, setSmartPayVisible] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<TravelGoal | null>(null);

  const topCard = cards[0];
  const topPaddingWeb = Platform.OS === "web" ? 67 : 0;

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + topPaddingWeb + 16, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning</Text>
            <Text style={styles.userName}>Traveler</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.notifBtn}>
              <Feather name="bell" size={20} color={C.gray700} />
              <View style={styles.notifDot} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero Points Card */}
        <LinearGradient
          colors={[C.navy, "#4a0009"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          {/* Decorative graphic elements */}
          <View style={styles.decoCircleLarge} />
          <View style={styles.decoCircleMid} />
          <View style={styles.decoCircleSmall} />
          <View style={styles.decoCircleAccent} />
          <View style={styles.decoArcBottom} />

          <View>
            <Text style={styles.heroLabel}>Total Rewards Value</Text>
            <Text style={styles.heroValue}>${totalValue.toLocaleString()}</Text>
            <Text style={styles.heroSub}>{totalPoints.toLocaleString()} pts · {cards.length} cards</Text>
          </View>
          <View style={styles.heroStats}>
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatNum}>{goals.length}</Text>
              <Text style={styles.heroStatLbl}>Goals</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatNum}>${Math.round(totalPoints * 0.017 / 1000)}K</Text>
              <Text style={styles.heroStatLbl}>Est. Value</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatNum}>{cards.length}</Text>
              <Text style={styles.heroStatLbl}>Cards</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Smart Pay */}
        <Pressable style={styles.smartPayBtn} onPress={() => setSmartPayVisible(true)}>
          <View style={styles.smartPayLeft}>
            <View style={styles.smartPayIcon}>
              <Feather name="zap" size={18} color={C.gold} />
            </View>
            <View>
              <Text style={styles.smartPayTitle}>Smart Pay</Text>
              <Text style={styles.smartPaySub}>Picks the best card for any purchase</Text>
            </View>
          </View>
          <View style={styles.smartPayChevron}>
            <Feather name="chevron-right" size={18} color={C.gray400} />
          </View>
        </Pressable>

        {/* AI Notification */}
        <View style={styles.notifSection}>
          <AiNotificationBanner />
        </View>

        {/* Best Card */}
        {topCard && (
          <>
            <SectionHeader title="Featured Card" action="All Cards" onAction={() => router.push("/(tabs)/cards")} />
            <View style={styles.cardSection}>
              <CardDisplay card={topCard} />
              <View style={styles.cardBadge}>
                <View style={styles.cardBadgeDot} />
                <Text style={styles.cardBadgeText}>Best for travel today · 3x points</Text>
              </View>
            </View>
          </>
        )}

        {/* Travel Goals */}
        {goals.length > 0 && (
          <>
            <SectionHeader title="Travel Goals" action="See All" onAction={() => router.push("/(tabs)/travel")} />
            <View style={styles.goalsSection}>
              {goals.slice(0, 2).map(goal => (
                <GoalMiniCard
                  key={goal.id}
                  goal={goal}
                  onPress={() => setSelectedGoal(goal)}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <SmartPaySheet
        visible={smartPayVisible}
        onClose={() => setSmartPayVisible(false)}
        cards={cards}
      />

      <TripDetailSheet
        goal={selectedGoal}
        cards={cards}
        onClose={() => setSelectedGoal(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.gray50 },
  content: {},
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 22,
    marginBottom: 18,
  },
  greeting: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.gray500,
    letterSpacing: 0.2,
  },
  userName: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: C.gray900,
    letterSpacing: -0.5,
  },
  headerRight: { flexDirection: "row", gap: 10, alignItems: "center" },
  notifBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.gray200,
    position: "relative",
  },
  notifDot: {
    position: "absolute",
    top: 9,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#EF4444",
    borderWidth: 1.5,
    borderColor: C.white,
  },
  heroCard: {
    marginHorizontal: 22,
    borderRadius: 24,
    padding: 22,
    marginBottom: 14,
    gap: 18,
    overflow: "hidden",
    ...Platform.select({
      ios: { shadowColor: C.navy, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 20 },
      android: { elevation: 8 },
      web: { boxShadow: "0 8px 32px rgba(10,22,40,0.3)" },
    }),
  },
  decoCircleLarge: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "#ffffff",
    opacity: 0.07,
    top: -60,
    right: -40,
  },
  decoCircleMid: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#fedee1",
    opacity: 0.12,
    top: 20,
    right: 40,
  },
  decoCircleSmall: {
    position: "absolute",
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#ffffff",
    opacity: 0.09,
    top: -10,
    right: 100,
  },
  decoCircleAccent: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#e1c2c5",
    opacity: 0.25,
    top: 55,
    right: 20,
  },
  decoArcBottom: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 28,
    borderColor: "#fedee1",
    opacity: 0.14,
    bottom: -100,
    right: -60,
  },
  heroLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.55)",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  heroValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 38,
    color: C.white,
    letterSpacing: -1,
  },
  heroSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.45)",
    marginTop: 3,
  },
  heroStats: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 14,
    padding: 14,
  },
  heroStatItem: { flex: 1, alignItems: "center" },
  heroStatNum: { fontFamily: "Inter_700Bold", fontSize: 20, color: C.white },
  heroStatLbl: { fontFamily: "Inter_400Regular", fontSize: 11, color: "rgba(255,255,255,0.5)", marginTop: 2 },
  heroStatDivider: { width: 1, height: "100%", backgroundColor: "rgba(255,255,255,0.1)" },
  smartPayBtn: {
    marginHorizontal: 22,
    marginBottom: 14,
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: C.gray100,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10 },
      android: { elevation: 2 },
      web: { boxShadow: "0 2px 12px rgba(0,0,0,0.05)" },
    }),
  },
  smartPayLeft: { flexDirection: "row", alignItems: "center", gap: 14 },
  smartPayIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: C.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  smartPayTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: C.gray900,
  },
  smartPaySub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray500,
    marginTop: 1,
  },
  smartPayChevron: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  notifSection: {
    marginBottom: 8,
  },
  notifBanner: {
    marginHorizontal: 22,
    marginBottom: 6,
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    borderWidth: 1,
    borderColor: C.gray100,
    overflow: "hidden",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10 },
      android: { elevation: 2 },
      web: { boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
    }),
  },
  notifAccent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderRadius: 2,
  },
  notifIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginLeft: 8,
  },
  notifText: { flex: 1, gap: 2 },
  notifLabelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  notifAiLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    color: C.gray400,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  notifIndicator: {
    fontFamily: "Inter_400Regular",
    fontSize: 9,
    color: C.gray200,
    letterSpacing: 2,
  },
  notifTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: C.gray900,
  },
  notifBody: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray500,
    lineHeight: 17,
  },
  notifAction: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    marginTop: 4,
  },
  cardSection: {
    paddingHorizontal: 22,
    marginBottom: 22,
  },
  cardBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 10,
    paddingHorizontal: 13,
    paddingVertical: 7,
    backgroundColor: C.gold + "12",
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  cardBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.gold,
  },
  cardBadgeText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: C.gray700,
  },
  goalsSection: {
    paddingHorizontal: 22,
    gap: 10,
    marginBottom: 10,
  },
  miniGoalCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: C.gray100,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6 },
      android: { elevation: 1 },
      web: { boxShadow: "0 1px 8px rgba(0,0,0,0.04)" },
    }),
  },
  miniGoalImg: {
    width: 52,
    height: 52,
    borderRadius: 12,
    overflow: "hidden",
  },
  miniGoalImage: {
    width: "100%",
    height: "100%",
  },
  miniGoalInfo: { flex: 1, gap: 5 },
  miniGoalDest: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: C.gray900,
  },
  miniGoalBar: {
    height: 3,
    backgroundColor: C.gray100,
    borderRadius: 2,
    overflow: "hidden",
  },
  miniGoalFill: {
    height: "100%",
    borderRadius: 2,
  },
  miniGoalPct: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: C.gray500,
  },
});
