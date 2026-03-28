import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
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
import { GoalCard } from "@/components/GoalCard";
import { SectionHeader } from "@/components/SectionHeader";
import SmartPaySheet from "@/components/SmartPaySheet";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";

const C = Colors.light;
const { width } = Dimensions.get("window");

const AI_NOTIFICATIONS = [
  {
    id: "n1",
    icon: "trending-up" as const,
    title: "30% Transfer Bonus — Act Now!",
    body: "Chase is offering a 30% bonus to United MileagePlus. Transfer 50K pts → 65K miles. Perfect for your Tokyo trip.",
    action: "View Transfer",
    route: "/(tabs)/deals" as const,
    color: C.navy,
  },
  {
    id: "n2",
    icon: "star" as const,
    title: "Maldives Deal Alert!",
    body: "Amex Platinum has 5x points on Emirates flights this week. Book now and earn 41,000 pts toward your Maldives goal.",
    action: "Book Flights",
    route: "/(tabs)/travel" as const,
    color: C.gold,
  },
  {
    id: "n3",
    icon: "zap" as const,
    title: "You're Ready for Maldives!",
    body: "Your 253,850 pts exceeds the 200,000 needed. Redeem through Amex Travel for maximum value.",
    action: "Redeem Now",
    route: "/(tabs)/travel" as const,
    color: C.green,
  },
];

function AiNotificationBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const slideAnim = useRef(new Animated.Value(0)).current;
  const isWeb = Platform.OS === "web";

  const active = AI_NOTIFICATIONS.filter(n => !dismissed.has(n.id));
  const notif = active[currentIndex % Math.max(active.length, 1)];

  useEffect(() => {
    if (active.length === 0) return;
    const timer = setInterval(() => {
      Animated.sequence([
        Animated.timing(slideAnim, { toValue: -10, duration: 150, useNativeDriver: !isWeb }),
        Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: !isWeb }),
      ]).start();
      setCurrentIndex(i => (i + 1) % active.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [active.length]);

  if (!notif || active.length === 0) return null;

  return (
    <Animated.View style={[styles.notifBanner, { transform: [{ translateY: slideAnim }] }]}>
      <View style={[styles.notifIconWrap, { backgroundColor: notif.color + "18" }]}>
        <Feather name={notif.icon} size={16} color={notif.color} />
      </View>
      <View style={styles.notifContent}>
        <Text style={styles.notifTitle} numberOfLines={1}>{notif.title}</Text>
        <Text style={styles.notifBody} numberOfLines={2}>{notif.body}</Text>
        <TouchableOpacity onPress={() => router.push(notif.route)}>
          <Text style={[styles.notifAction, { color: notif.color }]}>{notif.action} →</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={styles.notifDismiss}
        onPress={() => setDismissed(prev => new Set([...prev, notif.id]))}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Feather name="x" size={14} color={C.gray400} />
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { cards, goals, totalPoints, totalValue } = useApp();
  const [smartPayVisible, setSmartPayVisible] = useState(false);

  const topCard = cards[0];
  const topPaddingWeb = Platform.OS === "web" ? 67 : 0;

  return (
    <>
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + topPaddingWeb + 16, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 100 }
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good morning,</Text>
          <Text style={styles.userName}>Traveler</Text>
        </View>
        <TouchableOpacity style={styles.notifBtn}>
          <Feather name="bell" size={22} color={C.gray700} />
          <View style={styles.notifDot} />
        </TouchableOpacity>
      </View>

      {/* Total Points Hero */}
      <View style={styles.heroCard}>
        <View style={styles.heroLeft}>
          <Text style={styles.heroLabel}>Total Points Value</Text>
          <Text style={styles.heroValue}>${totalValue.toLocaleString()}</Text>
          <Text style={styles.heroSub}>{totalPoints.toLocaleString()} pts across {cards.length} cards</Text>
        </View>
        <View style={styles.heroRight}>
          <Feather name="trending-up" size={32} color={C.gold} />
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: C.navy + "08" }]}>
          <Feather name="credit-card" size={20} color={C.navy} />
          <Text style={styles.statValue}>{cards.length}</Text>
          <Text style={styles.statLabel}>Cards</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: C.gold + "12" }]}>
          <Feather name="map-pin" size={20} color={C.gold} />
          <Text style={styles.statValue}>{goals.length}</Text>
          <Text style={styles.statLabel}>Goals</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: C.green + "10" }]}>
          <Feather name="star" size={20} color={C.green} />
          <Text style={styles.statValue}>{Math.round(totalPoints / 1000)}K</Text>
          <Text style={styles.statLabel}>Total Pts</Text>
        </View>
      </View>

      {/* Smart Pay Button */}
      <Pressable
        style={styles.smartPayBtn}
        onPress={() => setSmartPayVisible(true)}
      >
        <LinearGradient
          colors={[C.navy, "#1a3a6e"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.smartPayGradient}
        >
          <View style={styles.smartPayLeft}>
            <View style={styles.smartPayIcon}>
              <Feather name="zap" size={20} color={C.gold} />
            </View>
            <View>
              <Text style={styles.smartPayTitle}>Smart Pay</Text>
              <Text style={styles.smartPaySub}>Auto-picks best card for max points</Text>
            </View>
          </View>
          <View style={styles.smartPayArrow}>
            <Feather name="chevron-up" size={20} color="rgba(255,255,255,0.6)" />
          </View>
        </LinearGradient>
      </Pressable>

      {/* AI Notification Banner */}
      <AiNotificationBanner />

      {/* Top Card */}
      {topCard && (
        <>
          <SectionHeader
            title="Best Card to Use"
            action="All Cards"
            onAction={() => router.push("/(tabs)/cards")}
          />
          <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
            <CardDisplay card={topCard} />
            <View style={styles.recBadge}>
              <Feather name="star" size={12} color={C.gold} />
              <Text style={styles.recText}>Best for travel purchases today — 3x points</Text>
            </View>
          </View>
        </>
      )}

      {/* Travel Goals */}
      {goals.length > 0 && (
        <>
          <SectionHeader
            title="Travel Goals"
            action="See All"
            onAction={() => router.push("/(tabs)/travel")}
          />
          <View style={{ paddingHorizontal: 24 }}>
            {goals.slice(0, 2).map(goal => (
              <GoalCard key={goal.id} goal={goal} onPress={() => router.push("/(tabs)/travel")} />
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
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  greeting: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: C.gray500,
  },
  userName: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: C.gray900,
  },
  notifBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.gray200,
    position: "relative",
  },
  notifDot: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.red,
    borderWidth: 1.5,
    borderColor: C.white,
  },
  heroCard: {
    marginHorizontal: 24,
    marginBottom: 16,
    backgroundColor: C.navy,
    borderRadius: 22,
    padding: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    overflow: "hidden",
    ...Platform.select({
      ios: { shadowColor: C.navy, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 20 },
      android: { elevation: 8 },
      web: { boxShadow: "0 8px 32px rgba(10,22,40,0.35)" },
    }),
  },
  heroLeft: { flex: 1 },
  heroRight: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  heroValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    color: C.white,
  },
  heroSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.5)",
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 24,
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: C.gray900,
  },
  statLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray500,
  },
  smartPayBtn: {
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 20,
    overflow: "hidden",
    ...Platform.select({
      ios: { shadowColor: C.navy, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 16 },
      android: { elevation: 6 },
      web: { boxShadow: "0 6px 24px rgba(10,22,40,0.3)" },
    }),
  },
  smartPayGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  smartPayLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  smartPayIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.gold + "44",
  },
  smartPayTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: C.white,
  },
  smartPaySub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
    marginTop: 2,
  },
  smartPayArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  notifBanner: {
    marginHorizontal: 24,
    marginBottom: 20,
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    borderWidth: 1,
    borderColor: C.gray100,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12 },
      android: { elevation: 3 },
      web: { boxShadow: "0 4px 16px rgba(0,0,0,0.08)" },
    }),
  },
  notifIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 2,
  },
  notifContent: {
    flex: 1,
    gap: 3,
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
    lineHeight: 18,
  },
  notifAction: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    marginTop: 4,
  },
  notifDismiss: {
    padding: 4,
    flexShrink: 0,
  },
  recBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: C.gold + "12",
    borderRadius: 10,
  },
  recText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: C.gray700,
    flex: 1,
  },
});
