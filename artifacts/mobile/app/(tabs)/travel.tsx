import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import TripDetailSheet from "@/components/TripDetailSheet";
import { SectionHeader } from "@/components/SectionHeader";
import Colors from "@/constants/colors";
import { useApp, type TravelGoal } from "@/context/AppContext";

const C = Colors.light;

const popularDests = [
  { name: "Tokyo, Japan", cost: 4800, pts: 120000 },
  { name: "Paris, France", cost: 3600, pts: 90000 },
  { name: "Maldives", cost: 8200, pts: 200000 },
  { name: "Bali, Indonesia", cost: 3200, pts: 80000 },
  { name: "Rome, Italy", cost: 3000, pts: 75000 },
  { name: "New York, USA", cost: 1200, pts: 30000 },
];

const transferPartners = [
  { from: "Chase UR", to: "United", ratio: "1:1", type: "✈", value: "Excellent" },
  { from: "Chase UR", to: "Hyatt", ratio: "1:1", type: "🏨", value: "Best" },
  { from: "Amex MR", to: "Delta", ratio: "1:1", type: "✈", value: "Good" },
  { from: "Amex MR", to: "Hilton", ratio: "1:2", type: "🏨", value: "Good" },
  { from: "Cap One", to: "Turkish", ratio: "1:1", type: "✈", value: "Excellent" },
  { from: "Cap One", to: "Aeroplan", ratio: "1:1", type: "✈", value: "High" },
];

const valueColors: Record<string, string> = {
  Best: C.green,
  Excellent: C.navy,
  High: C.navy,
  Good: C.orange,
};

const statusConfig = {
  planning: { color: C.orange, label: "Planning", icon: "clock" as const },
  "on-track": { color: C.navy, label: "On Track", icon: "trending-up" as const },
  ready: { color: C.green, label: "Ready!", icon: "check-circle" as const },
};

function GoalRow({ goal, onPress, onRemove }: { goal: TravelGoal; onPress: () => void; onRemove: () => void }) {
  const status = statusConfig[goal.status];
  const progress = Math.min(1, goal.currentPoints / goal.pointsNeeded);
  const depDate = new Date(goal.departureDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <TouchableOpacity style={styles.goalCard} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.goalHeader}>
        <View style={styles.goalDestRow}>
          <Feather name="map-pin" size={16} color={C.gold} style={{ marginRight: 6 }} />
          <Text style={styles.goalDest}>{goal.destination}</Text>
          <Feather name="chevron-right" size={16} color={C.gray400} />
        </View>
        <View style={[styles.statusBadge, { backgroundColor: status.color + "18" }]}>
          <Feather name={status.icon} size={12} color={status.color} />
          <Text style={[styles.statusLabel, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>

      <View style={styles.goalMeta}>
        <View style={styles.metaItem}>
          <Feather name="calendar" size={12} color={C.gray400} />
          <Text style={styles.metaText}>{depDate}</Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="users" size={12} color={C.gray400} />
          <Text style={styles.metaText}>{goal.travelers} travelers</Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="dollar-sign" size={12} color={C.gray400} />
          <Text style={styles.metaText}>${goal.estimatedCost.toLocaleString()}</Text>
        </View>
      </View>

      <View>
        <View style={styles.progressLabels}>
          <Text style={styles.ptsCurrent}>{goal.currentPoints.toLocaleString()} pts</Text>
          <Text style={styles.ptsNeeded}>/ {goal.pointsNeeded.toLocaleString()}</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, {
            width: `${Math.round(progress * 100)}%` as any,
            backgroundColor: progress >= 1 ? C.green : C.navy,
          }]} />
        </View>
        <Text style={styles.tapHint}>Tap to see card breakdown & book flights</Text>
      </View>

      <TouchableOpacity style={styles.removeBtn} onPress={onRemove} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Feather name="x" size={16} color={C.gray400} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

export default function TravelScreen() {
  const insets = useSafeAreaInsets();
  const { goals, cards, addGoal, removeGoal, totalPoints } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<TravelGoal | null>(null);
  const [form, setForm] = useState({
    destination: "",
    departureDate: "",
    returnDate: "",
    travelers: "2",
    estimatedCost: "",
    pointsNeeded: "",
  });

  const topPaddingWeb = Platform.OS === "web" ? 67 : 0;

  const handleAddGoal = () => {
    if (!form.destination || !form.departureDate) {
      Alert.alert("Missing info", "Please enter a destination and departure date.");
      return;
    }
    const ptsNeeded = parseInt(form.pointsNeeded) || Math.round(parseInt(form.estimatedCost || "0") * 25);
    addGoal({
      destination: form.destination,
      departureDate: form.departureDate || "2026-12-01",
      returnDate: form.returnDate || "2026-12-10",
      travelers: parseInt(form.travelers) || 2,
      estimatedCost: parseInt(form.estimatedCost) || 0,
      pointsNeeded: ptsNeeded,
      currentPoints: totalPoints,
      status: totalPoints >= ptsNeeded ? "ready" : totalPoints >= ptsNeeded * 0.5 ? "on-track" : "planning",
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
    setForm({ destination: "", departureDate: "", returnDate: "", travelers: "2", estimatedCost: "", pointsNeeded: "" });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + topPaddingWeb + 16, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Travel Goals</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
            <Feather name="plus" size={20} color={C.white} />
          </TouchableOpacity>
        </View>

        {/* Points Summary */}
        <View style={styles.totalCard}>
          <Feather name="star" size={24} color={C.gold} />
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.totalLabel}>Available to Redeem</Text>
            <Text style={styles.totalPts}>{totalPoints.toLocaleString()} pts</Text>
          </View>
          <View style={styles.totalValue}>
            <Text style={styles.totalValueText}>~${Math.round(totalPoints * 0.017).toLocaleString()}</Text>
          </View>
        </View>

        {/* Goals */}
        {goals.length > 0 ? (
          <>
            <SectionHeader title="Your Goals" />
            <View style={{ paddingHorizontal: 24 }}>
              {goals.map(goal => (
                <GoalRow
                  key={goal.id}
                  goal={goal}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedGoal(goal);
                  }}
                  onRemove={() => {
                    Alert.alert("Remove Goal", "Remove this travel goal?", [
                      { text: "Cancel", style: "cancel" },
                      { text: "Remove", style: "destructive", onPress: () => removeGoal(goal.id) },
                    ]);
                  }}
                />
              ))}
            </View>
          </>
        ) : (
          <View style={styles.emptyGoals}>
            <Feather name="map" size={40} color={C.gray200} />
            <Text style={styles.emptyTitle}>No Goals Yet</Text>
            <Text style={styles.emptyBody}>Add a travel goal to start tracking your points progress.</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => setShowModal(true)}>
              <Text style={styles.emptyBtnText}>Add Your First Goal</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Popular Destinations */}
        <SectionHeader title="Popular Destinations" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.destScroll}>
          {popularDests.map(dest => {
            const canAfford = totalPoints >= dest.pts;
            return (
              <TouchableOpacity
                key={dest.name}
                style={styles.destCard}
                onPress={() => {
                  setForm(f => ({
                    ...f,
                    destination: dest.name,
                    estimatedCost: dest.cost.toString(),
                    pointsNeeded: dest.pts.toString(),
                  }));
                  setShowModal(true);
                }}
                activeOpacity={0.85}
              >
                <View style={styles.destTop}>
                  <Feather name="map-pin" size={20} color={canAfford ? C.green : C.navy} />
                  {canAfford && (
                    <View style={styles.canAffordBadge}>
                      <Text style={styles.canAffordText}>Ready!</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.destName}>{dest.name}</Text>
                <Text style={styles.destPts}>{(dest.pts / 1000).toFixed(0)}K pts</Text>
                <Text style={styles.destCost}>${dest.cost.toLocaleString()} avg</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Transfer Partners */}
        <SectionHeader title="Best Transfers" />
        <View style={styles.transfersList}>
          {transferPartners.map((t, i) => (
            <View key={i} style={styles.transferRow}>
              <Text style={styles.transferType}>{t.type}</Text>
              <View style={styles.transferInfo}>
                <Text style={styles.transferFrom}>{t.from}</Text>
                <Feather name="arrow-right" size={14} color={C.gray400} style={{ marginHorizontal: 6 }} />
                <Text style={styles.transferTo}>{t.to}</Text>
              </View>
              <View style={styles.transferRight}>
                <Text style={styles.transferRatio}>{t.ratio}</Text>
                <Text style={[styles.transferValue, { color: valueColors[t.value] ?? C.navy }]}>{t.value}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Trip Detail Sheet */}
      <TripDetailSheet
        goal={selectedGoal}
        cards={cards}
        onClose={() => setSelectedGoal(null)}
      />

      {/* Add Goal Modal */}
      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHandle} />
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>New Travel Goal</Text>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Feather name="x" size={24} color={C.gray700} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}>
            <Text style={styles.fieldLabel}>Destination *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Tokyo, Japan"
              value={form.destination}
              onChangeText={t => setForm(f => ({ ...f, destination: t }))}
              placeholderTextColor={C.gray400}
            />

            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Departure Date</Text>
                <TextInput
                  style={styles.input}
                  placeholder="YYYY-MM-DD"
                  value={form.departureDate}
                  onChangeText={t => setForm(f => ({ ...f, departureDate: t }))}
                  placeholderTextColor={C.gray400}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Return Date</Text>
                <TextInput
                  style={styles.input}
                  placeholder="YYYY-MM-DD"
                  value={form.returnDate}
                  onChangeText={t => setForm(f => ({ ...f, returnDate: t }))}
                  placeholderTextColor={C.gray400}
                />
              </View>
            </View>

            <Text style={styles.fieldLabel}>Travelers</Text>
            <View style={styles.travelersRow}>
              {["1", "2", "3", "4"].map(n => (
                <TouchableOpacity
                  key={n}
                  style={[styles.travelersChip, form.travelers === n && styles.travelersChipActive]}
                  onPress={() => setForm(f => ({ ...f, travelers: n }))}
                >
                  <Text style={[styles.travelersChipText, form.travelers === n && styles.travelersChipTextActive]}>{n}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Estimated Cost ($)</Text>
            <TextInput
              style={styles.input}
              placeholder="4800"
              value={form.estimatedCost}
              onChangeText={t => setForm(f => ({ ...f, estimatedCost: t }))}
              keyboardType="numeric"
              placeholderTextColor={C.gray400}
            />

            <Text style={styles.fieldLabel}>Points Needed</Text>
            <TextInput
              style={styles.input}
              placeholder="120000 (auto-calculated if blank)"
              value={form.pointsNeeded}
              onChangeText={t => setForm(f => ({ ...f, pointsNeeded: t }))}
              keyboardType="numeric"
              placeholderTextColor={C.gray400}
            />

            <TouchableOpacity style={styles.submitBtn} onPress={handleAddGoal}>
              <Text style={styles.submitText}>Add Goal</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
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
  screenTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: C.gray900,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  totalCard: {
    marginHorizontal: 24,
    backgroundColor: C.navy,
    borderRadius: 18,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    ...Platform.select({
      ios: { shadowColor: C.navy, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 16 },
      android: { elevation: 6 },
      web: { boxShadow: "0 6px 24px rgba(10,22,40,0.3)" },
    }),
  },
  totalLabel: { fontFamily: "Inter_400Regular", fontSize: 12, color: "rgba(255,255,255,0.6)" },
  totalPts: { fontFamily: "Inter_700Bold", fontSize: 24, color: C.white },
  totalValue: { backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  totalValueText: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: C.white },
  goalCard: {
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
  goalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  goalDestRow: { flexDirection: "row", alignItems: "center", flex: 1, gap: 4 },
  goalDest: { fontFamily: "Inter_700Bold", fontSize: 16, color: C.gray900, flex: 1 },
  statusBadge: { flexDirection: "row", alignItems: "center", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, gap: 4 },
  statusLabel: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  goalMeta: { flexDirection: "row", gap: 14, marginBottom: 14 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.gray500 },
  progressLabels: { flexDirection: "row", alignItems: "baseline", marginBottom: 6 },
  ptsCurrent: { fontFamily: "Inter_700Bold", fontSize: 15, color: C.navy },
  ptsNeeded: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.gray400, marginLeft: 6 },
  progressBar: { height: 6, backgroundColor: C.gray100, borderRadius: 3, overflow: "hidden", marginBottom: 6 },
  progressFill: { height: "100%", borderRadius: 3 },
  tapHint: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.gold, marginTop: 2 },
  removeBtn: { position: "absolute", top: 16, right: 56, padding: 4 },
  emptyGoals: { alignItems: "center", paddingHorizontal: 40, paddingVertical: 40 },
  emptyTitle: { fontFamily: "Inter_700Bold", fontSize: 20, color: C.gray700, marginTop: 16, marginBottom: 8 },
  emptyBody: { fontFamily: "Inter_400Regular", fontSize: 14, color: C.gray500, textAlign: "center", lineHeight: 21, marginBottom: 20 },
  emptyBtn: { backgroundColor: C.navy, borderRadius: 14, paddingHorizontal: 24, paddingVertical: 14 },
  emptyBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: C.white },
  destScroll: { paddingHorizontal: 24, paddingBottom: 24, gap: 10 },
  destCard: {
    width: 140,
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: C.gray100,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
      android: { elevation: 2 },
      web: { boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
    }),
  },
  destTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  canAffordBadge: { backgroundColor: C.greenLight, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  canAffordText: { fontFamily: "Inter_600SemiBold", fontSize: 10, color: C.green },
  destName: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.gray900, marginBottom: 4 },
  destPts: { fontFamily: "Inter_700Bold", fontSize: 15, color: C.navy, marginBottom: 2 },
  destCost: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.gray500 },
  transfersList: {
    marginHorizontal: 24,
    backgroundColor: C.white,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.gray100,
    marginBottom: 24,
  },
  transferRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.gray100, gap: 10 },
  transferType: { fontSize: 20, width: 28 },
  transferInfo: { flex: 1, flexDirection: "row", alignItems: "center" },
  transferFrom: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.gray900 },
  transferTo: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.gray900 },
  transferRight: { alignItems: "flex-end" },
  transferRatio: { fontFamily: "Inter_700Bold", fontSize: 14, color: C.gray900 },
  transferValue: { fontFamily: "Inter_500Medium", fontSize: 11, marginTop: 1 },
  modalContainer: { flex: 1, backgroundColor: C.white },
  modalHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: C.gray200, alignSelf: "center", marginTop: 12, marginBottom: 4 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, paddingVertical: 16 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 22, color: C.gray900 },
  fieldLabel: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: C.gray700, marginBottom: 8 },
  input: { height: 50, borderRadius: 12, borderWidth: 1.5, borderColor: C.gray200, paddingHorizontal: 16, fontFamily: "Inter_400Regular", fontSize: 15, color: C.gray900, backgroundColor: C.white, marginBottom: 16 },
  travelersRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  travelersChip: { width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: C.gray200, alignItems: "center", justifyContent: "center" },
  travelersChipActive: { backgroundColor: C.navy, borderColor: C.navy },
  travelersChipText: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: C.gray700 },
  travelersChipTextActive: { color: C.white },
  submitBtn: { backgroundColor: C.navy, borderRadius: 14, paddingVertical: 16, alignItems: "center" },
  submitText: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: C.white },
});
