import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
  Image,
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

const DEST_IMAGES: Record<string, string> = {
  "Tokyo, Japan": "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=80",
  "Paris, France": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=80",
  "Maldives": "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600&q=80",
  "Bali, Indonesia": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80",
  "Rome, Italy": "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&q=80",
  "New York, USA": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=600&q=80",
};

function getDestImage(destination: string): string | undefined {
  const match = Object.keys(DEST_IMAGES).find(k =>
    destination.toLowerCase().includes(k.split(",")[0].toLowerCase())
  );
  return match ? DEST_IMAGES[match] : undefined;
}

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
  const imgUrl = getDestImage(goal.destination);

  return (
    <TouchableOpacity style={styles.goalCard} onPress={onPress} activeOpacity={0.88}>
      {/* Destination Image */}
      <View style={styles.goalImageWrap}>
        {imgUrl ? (
          <Image source={{ uri: imgUrl }} style={styles.goalImage} resizeMode="cover" />
        ) : (
          <LinearGradient colors={[C.navy, "#1a3a6e"]} style={styles.goalImage}>
            <Feather name="map-pin" size={22} color="rgba(255,255,255,0.5)" />
          </LinearGradient>
        )}
        <View style={[styles.goalStatusDot, { backgroundColor: status.color }]} />
      </View>

      {/* Content */}
      <View style={styles.goalContent}>
        <View style={styles.goalTopRow}>
          <Text style={styles.goalDest} numberOfLines={1}>{goal.destination}</Text>
          <View style={[styles.statusPill, { backgroundColor: status.color + "15" }]}>
            <Text style={[styles.statusPillText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>

        <Text style={styles.goalDate}>{depDate} · {goal.travelers} travelers</Text>

        <View style={styles.goalProgressRow}>
          <View style={styles.goalProgressBar}>
            <View style={[styles.goalProgressFill, {
              width: `${Math.round(progress * 100)}%` as any,
              backgroundColor: progress >= 1 ? C.green : C.navy,
            }]} />
          </View>
          <Text style={styles.goalPct}>{Math.round(progress * 100)}%</Text>
        </View>

        <Text style={styles.tapHint}>
          <Feather name="zap" size={10} color={C.gold} /> Tap for card analysis & booking
        </Text>
      </View>

      <TouchableOpacity style={styles.goalRemove} onPress={onRemove} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Feather name="x" size={14} color={C.gray400} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

function DestCard({ dest, canAfford, onPress }: { dest: typeof popularDests[0]; canAfford: boolean; onPress: () => void }) {
  const imgUrl = DEST_IMAGES[dest.name];
  const shortName = dest.name.split(",")[0];

  return (
    <TouchableOpacity style={styles.destCard} onPress={onPress} activeOpacity={0.9}>
      <Image source={{ uri: imgUrl }} style={styles.destImage} resizeMode="cover" />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.72)"]}
        style={styles.destOverlay}
      >
        {canAfford && (
          <View style={styles.destReadyBadge}>
            <Text style={styles.destReadyText}>Ready</Text>
          </View>
        )}
        <Text style={styles.destName}>{shortName}</Text>
        <Text style={styles.destPts}>{(dest.pts / 1000).toFixed(0)}K pts</Text>
      </LinearGradient>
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
          <View>
            <Text style={styles.screenTitle}>Travel Goals</Text>
            <Text style={styles.screenSub}>{totalPoints.toLocaleString()} pts available</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
            <Feather name="plus" size={20} color={C.white} />
          </TouchableOpacity>
        </View>

        {/* Goals */}
        {goals.length > 0 ? (
          <>
            <View style={{ paddingHorizontal: 20, gap: 10, marginBottom: 28 }}>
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
            <View style={styles.emptyIcon}>
              <Feather name="map" size={28} color={C.gray400} />
            </View>
            <Text style={styles.emptyTitle}>No Goals Yet</Text>
            <Text style={styles.emptyBody}>Add a destination to start tracking your points progress toward it.</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => setShowModal(true)}>
              <Text style={styles.emptyBtnText}>Add First Goal</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Popular Destinations */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Popular Destinations</Text>
          <Text style={styles.sectionSub}>Tap to add as goal</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.destScroll}>
          {popularDests.map(dest => (
            <DestCard
              key={dest.name}
              dest={dest}
              canAfford={totalPoints >= dest.pts}
              onPress={() => {
                setForm(f => ({
                  ...f,
                  destination: dest.name,
                  estimatedCost: dest.cost.toString(),
                  pointsNeeded: dest.pts.toString(),
                }));
                setShowModal(true);
              }}
            />
          ))}
        </ScrollView>

        {/* Transfer Partners */}
        <View style={[styles.sectionHeaderRow, { marginTop: 8 }]}>
          <Text style={styles.sectionTitle}>Point Transfers</Text>
        </View>
        <View style={styles.transfersList}>
          {transferPartners.map((t, i) => (
            <View key={i} style={[styles.transferRow, i === transferPartners.length - 1 && { borderBottomWidth: 0 }]}>
              <Text style={styles.transferType}>{t.type}</Text>
              <View style={styles.transferInfo}>
                <Text style={styles.transferFrom}>{t.from}</Text>
                <Feather name="arrow-right" size={12} color={C.gray400} style={{ marginHorizontal: 6 }} />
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
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowModal(false)}>
              <Feather name="x" size={18} color={C.gray700} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}>
            <Text style={styles.fieldLabel}>Destination</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Tokyo, Japan"
              value={form.destination}
              onChangeText={t => setForm(f => ({ ...f, destination: t }))}
              placeholderTextColor={C.gray400}
            />

            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Departure</Text>
                <TextInput
                  style={styles.input}
                  placeholder="YYYY-MM-DD"
                  value={form.departureDate}
                  onChangeText={t => setForm(f => ({ ...f, departureDate: t }))}
                  placeholderTextColor={C.gray400}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Return</Text>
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
              placeholder="e.g. 4800"
              value={form.estimatedCost}
              onChangeText={t => setForm(f => ({ ...f, estimatedCost: t }))}
              keyboardType="numeric"
              placeholderTextColor={C.gray400}
            />

            <Text style={styles.fieldLabel}>Points Needed</Text>
            <TextInput
              style={styles.input}
              placeholder="Auto-calculated from cost"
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
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  screenTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: C.gray900,
    letterSpacing: -0.5,
  },
  screenSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.gray500,
    marginTop: 2,
  },
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: C.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  goalCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    flexDirection: "row",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.gray100,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10 },
      android: { elevation: 2 },
      web: { boxShadow: "0 2px 16px rgba(0,0,0,0.05)" },
    }),
  },
  goalImageWrap: {
    width: 88,
    position: "relative",
  },
  goalImage: {
    width: 88,
    height: "100%",
    minHeight: 110,
    alignItems: "center",
    justifyContent: "center",
  },
  goalStatusDot: {
    position: "absolute",
    top: 10,
    left: 10,
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: C.white,
  },
  goalContent: {
    flex: 1,
    padding: 14,
    gap: 4,
  },
  goalTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  goalDest: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: C.gray900,
    flex: 1,
  },
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusPillText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
  },
  goalDate: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray500,
  },
  goalProgressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
  },
  goalProgressBar: {
    flex: 1,
    height: 4,
    backgroundColor: C.gray100,
    borderRadius: 2,
    overflow: "hidden",
  },
  goalProgressFill: {
    height: "100%",
    borderRadius: 2,
  },
  goalPct: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: C.gray500,
    width: 30,
    textAlign: "right",
  },
  tapHint: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: C.gold,
    marginTop: 2,
  },
  goalRemove: {
    padding: 12,
    alignSelf: "flex-start",
  },
  emptyGoals: {
    alignItems: "center",
    paddingHorizontal: 40,
    paddingVertical: 44,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: C.gray100,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: C.gray900,
    marginBottom: 6,
  },
  emptyBody: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: C.gray500,
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 20,
  },
  emptyBtn: {
    backgroundColor: C.navy,
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 13,
  },
  emptyBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: C.white,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: C.gray900,
    letterSpacing: -0.3,
  },
  sectionSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray400,
  },
  destScroll: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    gap: 12,
  },
  destCard: {
    width: 148,
    height: 196,
    borderRadius: 18,
    overflow: "hidden",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.14, shadowRadius: 12 },
      android: { elevation: 4 },
      web: { boxShadow: "0 4px 20px rgba(0,0,0,0.14)" },
    }),
  },
  destImage: {
    width: "100%",
    height: "100%",
  },
  destOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "60%",
    justifyContent: "flex-end",
    padding: 12,
    gap: 2,
  },
  destReadyBadge: {
    backgroundColor: C.green,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
    alignSelf: "flex-start",
    marginBottom: 4,
  },
  destReadyText: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    color: C.white,
    letterSpacing: 0.5,
  },
  destName: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: C.white,
  },
  destPts: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.75)",
  },
  transfersList: {
    marginHorizontal: 20,
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.gray100,
    marginBottom: 24,
    overflow: "hidden",
  },
  transferRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: C.gray100,
    gap: 10,
  },
  transferType: { fontSize: 18, width: 26 },
  transferInfo: { flex: 1, flexDirection: "row", alignItems: "center" },
  transferFrom: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.gray900 },
  transferTo: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.gray900 },
  transferRight: { alignItems: "flex-end" },
  transferRatio: { fontFamily: "Inter_700Bold", fontSize: 13, color: C.gray900 },
  transferValue: { fontFamily: "Inter_500Medium", fontSize: 11, marginTop: 1 },
  modalContainer: { flex: 1, backgroundColor: C.white },
  modalHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: C.gray200, alignSelf: "center", marginTop: 12, marginBottom: 4 },
  modalHeader: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 24, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: C.gray100,
  },
  modalClose: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: C.gray100, alignItems: "center", justifyContent: "center",
  },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 20, color: C.gray900 },
  fieldLabel: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.gray700, marginBottom: 8, marginTop: 4 },
  input: {
    height: 50, borderRadius: 12, borderWidth: 1.5, borderColor: C.gray200,
    paddingHorizontal: 16, fontFamily: "Inter_400Regular", fontSize: 15,
    color: C.gray900, backgroundColor: C.white, marginBottom: 12,
  },
  travelersRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  travelersChip: {
    width: 52, height: 52, borderRadius: 26,
    borderWidth: 1.5, borderColor: C.gray200, alignItems: "center", justifyContent: "center",
  },
  travelersChipActive: { backgroundColor: C.navy, borderColor: C.navy },
  travelersChipText: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: C.gray700 },
  travelersChipTextActive: { color: C.white },
  submitBtn: { backgroundColor: C.navy, borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 8 },
  submitText: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: C.white },
});
