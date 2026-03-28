import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import Colors from "@/constants/colors";
import type { Deal } from "@/context/AppContext";

const C = Colors.light;

const categoryColors: Record<string, string> = {
  Travel: C.navy,
  Dining: "#E8572A",
  "Transfer Bonus": C.gold,
  Hotel: "#7C4DFF",
  Shopping: C.green,
};

interface Props {
  deal: Deal;
  onToggle?: () => void;
}

export function DealCard({ deal, onToggle }: Props) {
  const catColor = categoryColors[deal.category] ?? C.navy;
  const exp = new Date(deal.expires).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle?.();
  };

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={[styles.catBadge, { backgroundColor: catColor + "15" }]}>
          <Text style={[styles.catText, { color: catColor }]}>{deal.category}</Text>
        </View>
        <View style={styles.rightTop}>
          <View style={[styles.discountBadge, { backgroundColor: deal.isActive ? C.green + "18" : C.gray100 }]}>
            <Text style={[styles.discountText, { color: deal.isActive ? C.green : C.gray400 }]}>{deal.discount}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.title}>{deal.title}</Text>
      <Text style={styles.desc} numberOfLines={2}>{deal.description}</Text>

      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <View style={styles.metaRow}>
            <Feather name="credit-card" size={12} color={C.gray400} />
            <Text style={styles.metaText} numberOfLines={1}>{deal.cardRequired}</Text>
          </View>
          <View style={styles.metaRow}>
            <Feather name="clock" size={12} color={C.gray400} />
            <Text style={styles.metaText}>Expires {exp}</Text>
          </View>
        </View>
        <Switch
          value={deal.isActive}
          onValueChange={handleToggle}
          trackColor={{ false: C.gray200, true: C.green + "88" }}
          thumbColor={deal.isActive ? C.green : C.white}
          ios_backgroundColor={C.gray200}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.gray100,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
      android: { elevation: 2 },
      web: { boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
    }),
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  catBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  catText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  rightTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  discountBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  discountText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: C.gray900,
    marginBottom: 6,
  },
  desc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.gray500,
    lineHeight: 19,
    marginBottom: 14,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerLeft: { gap: 4, flex: 1 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  metaText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray500,
    flex: 1,
  },
});
