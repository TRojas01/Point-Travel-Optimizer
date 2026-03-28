import { Feather } from "@expo/vector-icons";
import React from "react";
import { Dimensions, Platform, StyleSheet, Text, View } from "react-native";
import Colors from "@/constants/colors";
import type { CreditCard } from "@/context/AppContext";

const C = Colors.light;
const { width } = Dimensions.get("window");
const CARD_WIDTH = width - 48;

const networkIcon: Record<string, string> = {
  visa: "VISA",
  mastercard: "MC",
  amex: "AMEX",
  discover: "DISC",
};

interface Props {
  card: CreditCard;
  compact?: boolean;
}

export function CardDisplay({ card, compact = false }: Props) {
  if (compact) {
    return (
      <View style={[styles.compactCard, { backgroundColor: card.color }]}>
        <View style={styles.compactLeft}>
          <Text style={styles.compactName} numberOfLines={1}>{card.name}</Text>
          <Text style={styles.compactLast}>•••• {card.lastFour}</Text>
        </View>
        <View style={styles.compactRight}>
          <Text style={styles.compactPoints}>{(card.points / 1000).toFixed(0)}K</Text>
          <Text style={styles.compactProgram} numberOfLines={1}>{card.pointsProgram}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: card.color, width: CARD_WIDTH }]}>
      <View style={styles.cardTop}>
        <View>
          <Text style={styles.issuer}>{card.issuer}</Text>
          <Text style={styles.cardName}>{card.name}</Text>
        </View>
        <View style={styles.networkBadge}>
          <Text style={styles.networkText}>{networkIcon[card.network]}</Text>
        </View>
      </View>

      <View style={styles.cardMiddle}>
        <View style={styles.chip}>
          <Feather name="cpu" size={18} color="rgba(255,255,255,0.8)" />
        </View>
        <Text style={styles.lastFour}>•••• •••• •••• {card.lastFour}</Text>
      </View>

      <View style={styles.cardBottom}>
        <View>
          <Text style={styles.pointsLabel}>{card.pointsProgram}</Text>
          <Text style={styles.pointsValue}>{card.points.toLocaleString()} pts</Text>
        </View>
        <View style={styles.valueBadge}>
          <Text style={styles.valueText}>~${Math.round(card.points * 0.017).toLocaleString()}</Text>
        </View>
      </View>

      <View style={styles.shimmer} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 24,
    height: 200,
    overflow: "hidden",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16 },
      android: { elevation: 10 },
      web: { boxShadow: "0 8px 32px rgba(0,0,0,0.25)" },
    }),
  },
  shimmer: {
    position: "absolute",
    top: -60,
    right: -60,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  issuer: {
    color: "rgba(255,255,255,0.7)",
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  cardName: {
    color: C.white,
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    marginTop: 2,
  },
  networkBadge: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  networkText: {
    color: C.white,
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    letterSpacing: 1,
  },
  cardMiddle: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 24,
    gap: 12,
  },
  chip: {
    width: 36,
    height: 28,
    borderRadius: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  lastFour: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    letterSpacing: 2,
  },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 16,
  },
  pointsLabel: {
    color: "rgba(255,255,255,0.6)",
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    letterSpacing: 0.5,
  },
  pointsValue: {
    color: C.white,
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    marginTop: 2,
  },
  valueBadge: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  valueText: {
    color: C.white,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  compactCard: {
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  compactLeft: { flex: 1 },
  compactRight: { alignItems: "flex-end" },
  compactName: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    flex: 1,
  },
  compactLast: {
    color: "rgba(255,255,255,0.6)",
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
    letterSpacing: 1,
  },
  compactPoints: {
    color: C.white,
    fontFamily: "Inter_700Bold",
    fontSize: 18,
  },
  compactProgram: {
    color: "rgba(255,255,255,0.6)",
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 2,
  },
});
