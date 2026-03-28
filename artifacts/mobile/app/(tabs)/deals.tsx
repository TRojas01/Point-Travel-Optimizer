import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DealCard } from "@/components/DealCard";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";

const C = Colors.light;

const categories = ["All", "Travel", "Dining", "Transfer Bonus", "Hotel", "Shopping"];

export default function DealsScreen() {
  const insets = useSafeAreaInsets();
  const { deals, toggleDeal } = useApp();
  const [activeFilter, setActiveFilter] = useState("All");

  const filtered = activeFilter === "All" ? deals : deals.filter(d => d.category === activeFilter);
  const activeCount = deals.filter(d => d.isActive).length;

  const topPaddingWeb = Platform.OS === "web" ? 67 : 0;

  return (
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
          <Text style={styles.screenTitle}>Deals</Text>
          <Text style={styles.subtitle}>{activeCount} active offers</Text>
        </View>
        <View style={styles.activeBadge}>
          <Feather name="zap" size={14} color={C.green} />
          <Text style={styles.activeText}>{activeCount} On</Text>
        </View>
      </View>

      {/* Summary Banner */}
      <View style={styles.summaryBanner}>
        <View style={styles.bannerItem}>
          <Text style={styles.bannerVal}>{deals.length}</Text>
          <Text style={styles.bannerLabel}>Total Offers</Text>
        </View>
        <View style={styles.bannerDivider} />
        <View style={styles.bannerItem}>
          <Text style={styles.bannerVal}>{activeCount}</Text>
          <Text style={styles.bannerLabel}>Activated</Text>
        </View>
        <View style={styles.bannerDivider} />
        <View style={styles.bannerItem}>
          <Text style={styles.bannerVal}>{deals.length - activeCount}</Text>
          <Text style={styles.bannerLabel}>Available</Text>
        </View>
      </View>

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScroll}
        style={{ marginBottom: 16 }}
      >
        {categories.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[styles.filterChip, activeFilter === cat && styles.filterChipActive]}
            onPress={() => setActiveFilter(cat)}
          >
            <Text style={[styles.filterText, activeFilter === cat && styles.filterTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Deals List */}
      <View style={{ paddingHorizontal: 24 }}>
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="tag" size={40} color={C.gray200} />
            <Text style={styles.emptyTitle}>No Deals</Text>
            <Text style={styles.emptyBody}>No deals in this category right now. Check back soon!</Text>
          </View>
        ) : (
          filtered.map(deal => (
            <DealCard key={deal.id} deal={deal} onToggle={() => toggleDeal(deal.id)} />
          ))
        )}
      </View>

      {/* Info Box */}
      <View style={styles.infoBox}>
        <Feather name="info" size={16} color={C.navy} />
        <Text style={styles.infoText}>
          Toggle deals on to activate cashback and bonus points automatically. We'll use the best card for each eligible purchase.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.gray50 },
  content: {},
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  screenTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: C.gray900,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: C.gray500,
    marginTop: 2,
  },
  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: C.greenLight,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 4,
  },
  activeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    color: C.green,
  },
  summaryBanner: {
    marginHorizontal: 24,
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 20,
    flexDirection: "row",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.gray100,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
      android: { elevation: 2 },
      web: { boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
    }),
  },
  bannerItem: { flex: 1, alignItems: "center" },
  bannerVal: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: C.gray900,
  },
  bannerLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray500,
    marginTop: 2,
  },
  bannerDivider: { width: 1, backgroundColor: C.gray200 },
  filterScroll: { paddingHorizontal: 24, paddingBottom: 4, gap: 8 },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: C.gray200,
    backgroundColor: C.white,
  },
  filterChipActive: {
    backgroundColor: C.navy,
    borderColor: C.navy,
  },
  filterText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: C.gray700,
  },
  filterTextActive: {
    color: C.white,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
  },
  emptyTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: C.gray700,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyBody: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: C.gray500,
    textAlign: "center",
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginHorizontal: 24,
    marginTop: 16,
    backgroundColor: C.navy + "08",
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  infoText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.gray700,
    flex: 1,
    lineHeight: 20,
  },
});
