import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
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
import { DealCard } from "@/components/DealCard";
import { GoalCard } from "@/components/GoalCard";
import { SectionHeader } from "@/components/SectionHeader";
import SmartPaySheet from "@/components/SmartPaySheet";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";

const C = Colors.light;
const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { cards, goals, deals, totalPoints, totalValue, toggleDeal } = useApp();
  const [smartPayVisible, setSmartPayVisible] = useState(false);

  const topCard = cards[0];
  const activeDeals = deals.filter(d => d.isActive).slice(0, 2);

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
          <Feather name="zap" size={20} color={C.green} />
          <Text style={styles.statValue}>{deals.filter(d => d.isActive).length}</Text>
          <Text style={styles.statLabel}>Active Deals</Text>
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

      {/* AI Recommendation */}
      <View style={styles.aiCard}>
        <View style={styles.aiHeader}>
          <View style={styles.aiBadge}>
            <Feather name="zap" size={12} color={C.gold} />
            <Text style={styles.aiBadgeText}>AI Tip</Text>
          </View>
        </View>
        <Text style={styles.aiTitle}>Transfer Points Now</Text>
        <Text style={styles.aiBody}>
          Chase is offering a 30% bonus transferring to United MileagePlus this month. Transfer 50,000 points for 65,000 miles — perfect for your Tokyo trip.
        </Text>
        <TouchableOpacity style={styles.aiCta} onPress={() => router.push("/(tabs)/deals")}>
          <Text style={styles.aiCtaText}>View Transfer Deal</Text>
          <Feather name="arrow-right" size={14} color={C.navy} />
        </TouchableOpacity>
      </View>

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

      {/* Active Deals */}
      {activeDeals.length > 0 && (
        <>
          <SectionHeader
            title="Active Deals"
            action="See All"
            onAction={() => router.push("/(tabs)/deals")}
          />
          <View style={{ paddingHorizontal: 24 }}>
            {activeDeals.map(deal => (
              <DealCard key={deal.id} deal={deal} onToggle={() => toggleDeal(deal.id)} />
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
  aiCard: {
    marginHorizontal: 24,
    marginBottom: 24,
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1.5,
    borderColor: C.gold + "30",
    ...Platform.select({
      ios: { shadowColor: C.gold, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12 },
      android: { elevation: 4 },
      web: { boxShadow: "0 4px 20px rgba(212,175,55,0.15)" },
    }),
  },
  aiHeader: { flexDirection: "row", marginBottom: 10 },
  aiBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: C.gold + "18",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  aiBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    color: C.gold,
    letterSpacing: 0.5,
  },
  aiTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: C.gray900,
    marginBottom: 8,
  },
  aiBody: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: C.gray500,
    lineHeight: 21,
    marginBottom: 14,
  },
  aiCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  aiCtaText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: C.navy,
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
});
