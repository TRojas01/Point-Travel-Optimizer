import React from "react";
import { Dimensions, Platform, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";
import type { CreditCard } from "@/context/AppContext";

const C = Colors.light;
const { width } = Dimensions.get("window");
const CARD_WIDTH = width - 48;
const CARD_HEIGHT = CARD_WIDTH / 1.586; // Standard credit card ratio

interface Props {
  card: CreditCard;
  compact?: boolean;
}

function NetworkLogo({ network }: { network: CreditCard["network"] }) {
  if (network === "visa") {
    return (
      <View style={nw.container}>
        <Text style={nw.visaText}>VISA</Text>
      </View>
    );
  }
  if (network === "mastercard") {
    return (
      <View style={nw.mcContainer}>
        <View style={[nw.mcCircle, { backgroundColor: "#EB001B", marginRight: -10 }]} />
        <View style={[nw.mcCircle, { backgroundColor: "#F79E1B", opacity: 0.9 }]} />
      </View>
    );
  }
  if (network === "amex") {
    return (
      <View style={nw.container}>
        <Text style={nw.amexText}>AMERICAN{"\n"}EXPRESS</Text>
      </View>
    );
  }
  if (network === "discover") {
    return (
      <View style={nw.discoverContainer}>
        <Text style={nw.discoverText}>DISCOVER</Text>
        <View style={nw.discoverCircle} />
      </View>
    );
  }
  return null;
}

function EMVChip() {
  return (
    <View style={chip.outer}>
      <View style={chip.topLeft} />
      <View style={chip.topRight} />
      <View style={chip.center} />
      <View style={chip.bottomLeft} />
      <View style={chip.bottomRight} />
      <View style={chip.lineH} />
      <View style={chip.lineV} />
    </View>
  );
}

function ContactlessIcon() {
  return (
    <View style={cl.container}>
      {[14, 10, 6].map((size, i) => (
        <View
          key={i}
          style={[
            cl.arc,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: 1.5,
              borderColor: "rgba(255,255,255,0.7)",
              borderLeftColor: "transparent",
              borderBottomColor: "transparent",
              transform: [{ rotate: "45deg" }],
              position: "absolute",
              right: 0,
              bottom: 0,
            },
          ]}
        />
      ))}
    </View>
  );
}

export function CardDisplay({ card, compact = false }: Props) {
  const gradients = card.gradients ?? [card.color, card.color + "cc"];

  if (compact) {
    return (
      <LinearGradient
        colors={[gradients[0], gradients[1]] as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.compactCard}
      >
        <View style={styles.compactLeft}>
          <Text style={styles.compactIssuer}>{card.issuer}</Text>
          <Text style={styles.compactName} numberOfLines={1}>{card.name}</Text>
          <Text style={styles.compactLast}>•••• {card.lastFour}</Text>
        </View>
        <View style={styles.compactRight}>
          <NetworkLogo network={card.network} />
          <Text style={styles.compactPoints}>{(card.points / 1000).toFixed(0)}K pts</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[gradients[0], gradients[1], gradients[2] ?? gradients[1]] as [string, string, string]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, { width: CARD_WIDTH, height: CARD_HEIGHT }]}
    >
      {/* Decorative circles for depth */}
      <View style={styles.decCircle1} />
      <View style={styles.decCircle2} />

      {/* Top row: Issuer name + Contactless */}
      <View style={styles.topRow}>
        <View>
          <Text style={styles.bankName}>{card.issuer.toUpperCase()}</Text>
        </View>
        <ContactlessIcon />
      </View>

      {/* Chip row */}
      <View style={styles.chipRow}>
        <EMVChip />
      </View>

      {/* Card Number */}
      <View style={styles.numberRow}>
        <Text style={styles.numberGroup}>••••</Text>
        <Text style={styles.numberGroup}>••••</Text>
        <Text style={styles.numberGroup}>••••</Text>
        <Text style={styles.numberGroup}>{card.lastFour}</Text>
      </View>

      {/* Bottom row: name/expiry + network */}
      <View style={styles.bottomRow}>
        <View style={styles.bottomLeft}>
          <Text style={styles.fieldLabel}>CARD HOLDER</Text>
          <Text style={styles.holderName}>{card.holderName ?? "CARD HOLDER"}</Text>
          <View style={styles.expiryRow}>
            <View>
              <Text style={styles.fieldLabel}>VALID THRU</Text>
              <Text style={styles.expiryVal}>{card.expiry ?? "12/28"}</Text>
            </View>
          </View>
        </View>
        <View style={styles.bottomRight}>
          <NetworkLogo network={card.network} />
          <View style={styles.pointsPill}>
            <Text style={styles.pointsPillText}>{(card.points / 1000).toFixed(0)}K pts</Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

const chip = StyleSheet.create({
  outer: {
    width: 42,
    height: 32,
    borderRadius: 5,
    backgroundColor: "#D4AF37",
    borderWidth: 0.5,
    borderColor: "#B8962E",
    overflow: "hidden",
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  topLeft: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 14,
    height: 10,
    borderBottomWidth: 0.5,
    borderRightWidth: 0.5,
    borderColor: "#B8962E",
  },
  topRight: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 14,
    height: 10,
    borderBottomWidth: 0.5,
    borderLeftWidth: 0.5,
    borderColor: "#B8962E",
  },
  bottomLeft: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: 14,
    height: 10,
    borderTopWidth: 0.5,
    borderRightWidth: 0.5,
    borderColor: "#B8962E",
  },
  bottomRight: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 14,
    height: 10,
    borderTopWidth: 0.5,
    borderLeftWidth: 0.5,
    borderColor: "#B8962E",
  },
  center: {
    width: 14,
    height: 12,
    borderRadius: 2,
    backgroundColor: "#C4A020",
    borderWidth: 0.5,
    borderColor: "#B8962E",
  },
  lineH: {
    position: "absolute",
    top: 10,
    left: 0,
    right: 0,
    height: 0.5,
    backgroundColor: "#B8962E",
  },
  lineV: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 14,
    width: 0.5,
    backgroundColor: "#B8962E",
  },
});

const nw = StyleSheet.create({
  container: { alignItems: "flex-end" },
  visaText: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: C.white,
    fontStyle: "italic",
    letterSpacing: -1,
  },
  mcContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  mcCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  amexText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    color: C.white,
    letterSpacing: 0.5,
    textAlign: "right",
    lineHeight: 13,
  },
  discoverContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  discoverText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    color: C.white,
    letterSpacing: 1,
  },
  discoverCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#F76F20",
  },
});

const cl = StyleSheet.create({
  container: {
    width: 18,
    height: 18,
    position: "relative",
  },
  arc: {},
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    padding: 22,
    overflow: "hidden",
    justifyContent: "space-between",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.35, shadowRadius: 20 },
      android: { elevation: 14 },
      web: { boxShadow: "0 12px 40px rgba(0,0,0,0.3)" },
    }),
  },
  decCircle1: {
    position: "absolute",
    top: -50,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  decCircle2: {
    position: "absolute",
    bottom: -60,
    left: -30,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bankName: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    color: "rgba(255,255,255,0.9)",
    letterSpacing: 2,
  },
  chipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  numberRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  numberGroup: {
    fontFamily: "Inter_500Medium",
    fontSize: 18,
    color: "rgba(255,255,255,0.95)",
    letterSpacing: 3,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  bottomLeft: { flex: 1 },
  bottomRight: {
    alignItems: "flex-end",
    gap: 8,
  },
  fieldLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 8,
    color: "rgba(255,255,255,0.55)",
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  holderName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: "rgba(255,255,255,0.95)",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  expiryRow: {
    flexDirection: "row",
    gap: 16,
  },
  expiryVal: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: "rgba(255,255,255,0.95)",
    letterSpacing: 1,
  },
  pointsPill: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pointsPillText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: "rgba(255,255,255,0.95)",
  },

  // Compact
  compactCard: {
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    overflow: "hidden",
  },
  compactLeft: { flex: 1 },
  compactRight: { alignItems: "flex-end", gap: 8 },
  compactIssuer: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    color: "rgba(255,255,255,0.6)",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  compactName: {
    color: "rgba(255,255,255,0.95)",
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  compactLast: {
    color: "rgba(255,255,255,0.6)",
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 3,
    letterSpacing: 2,
  },
  compactPoints: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
});
