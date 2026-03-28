import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Colors from "@/constants/colors";
import type { TravelGoal } from "@/context/AppContext";

const C = Colors.light;

const statusConfig = {
  planning: { color: C.orange, label: "Planning", icon: "clock" as const },
  "on-track": { color: C.navy, label: "On Track", icon: "trending-up" as const },
  ready: { color: C.green, label: "Ready!", icon: "check-circle" as const },
};

interface Props {
  goal: TravelGoal;
  onPress?: () => void;
  onRemove?: () => void;
}

export function GoalCard({ goal, onPress, onRemove }: Props) {
  const status = statusConfig[goal.status];
  const progress = Math.min(1, goal.currentPoints / goal.pointsNeeded);
  const remaining = Math.max(0, goal.pointsNeeded - goal.currentPoints);
  const depDate = new Date(goal.departureDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.header}>
        <View style={styles.destRow}>
          <Feather name="map-pin" size={16} color={C.gold} style={{ marginRight: 6 }} />
          <Text style={styles.destination}>{goal.destination}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: status.color + "18" }]}>
          <Feather name={status.icon} size={12} color={status.color} />
          <Text style={[styles.statusLabel, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>

      <View style={styles.meta}>
        <View style={styles.metaItem}>
          <Feather name="calendar" size={13} color={C.gray400} />
          <Text style={styles.metaText}>{depDate}</Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="users" size={13} color={C.gray400} />
          <Text style={styles.metaText}>{goal.travelers} travelers</Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="dollar-sign" size={13} color={C.gray400} />
          <Text style={styles.metaText}>${goal.estimatedCost.toLocaleString()}</Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressLabels}>
          <Text style={styles.pointsCurrent}>{goal.currentPoints.toLocaleString()} pts</Text>
          <Text style={styles.pointsNeeded}>/ {goal.pointsNeeded.toLocaleString()} needed</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, {
            width: `${Math.round(progress * 100)}%` as any,
            backgroundColor: progress >= 1 ? C.green : C.navy
          }]} />
        </View>
        <View style={styles.progressFooter}>
          <Text style={styles.progressPct}>{Math.round(progress * 100)}% there</Text>
          {remaining > 0 && (
            <Text style={styles.remaining}>{remaining.toLocaleString()} pts to go</Text>
          )}
        </View>
      </View>

      {onRemove && (
        <TouchableOpacity style={styles.removeBtn} onPress={onRemove} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather name="x" size={16} color={C.gray400} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.gray100,
    position: "relative",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
      android: { elevation: 2 },
      web: { boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
    }),
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  destRow: { flexDirection: "row", alignItems: "center", flex: 1 },
  destination: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: C.gray900,
    flex: 1,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
  },
  statusLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  meta: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16,
  },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.gray500,
  },
  progressSection: {},
  progressLabels: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 8,
  },
  pointsCurrent: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: C.navy,
  },
  pointsNeeded: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.gray400,
    marginLeft: 6,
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
  progressFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  progressPct: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: C.gray500,
  },
  remaining: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: C.orange,
  },
  removeBtn: {
    position: "absolute",
    top: 16,
    right: 56,
    padding: 4,
  },
});
