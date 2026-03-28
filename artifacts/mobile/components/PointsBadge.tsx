import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Colors from "@/constants/colors";

const C = Colors.light;

interface Props {
  points: number;
  size?: "sm" | "md" | "lg";
  style?: object;
}

export function PointsBadge({ points, size = "md", style }: Props) {
  const formatted = points >= 1000000
    ? `${(points / 1000000).toFixed(1)}M`
    : points >= 1000
    ? `${(points / 1000).toFixed(0)}K`
    : points.toString();

  return (
    <View style={[styles.badge, style]}>
      <Text style={[styles.text, size === "sm" && styles.sm, size === "lg" && styles.lg]}>
        {formatted} pts
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: C.goldLight + "22",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: C.gold + "44",
  },
  text: {
    color: C.gold,
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  sm: { fontSize: 11 },
  lg: { fontSize: 15 },
});
