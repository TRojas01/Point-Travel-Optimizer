import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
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
import { CardDisplay } from "@/components/CardDisplay";
import Colors from "@/constants/colors";
import { useApp, type CreditCard } from "@/context/AppContext";

const C = Colors.light;
const { width } = Dimensions.get("window");

const issuers = [
  { name: "Chase", color: "#70020f", gradients: ["#70020f", "#a13751", "#4a0009"] },
  { name: "American Express", color: "#6B6B6B", gradients: ["#5A5A5A", "#A0A0A0", "#404040"] },
  { name: "Capital One", color: "#1a0033", gradients: ["#1a0033", "#3d1a6e", "#0d0020"] },
  { name: "Citi", color: "#003B70", gradients: ["#003B70", "#0066CC", "#001F3F"] },
  { name: "Bank of America", color: "#8B0000", gradients: ["#8B0000", "#CC2200", "#5C0000"] },
  { name: "Discover", color: "#1B3A5C", gradients: ["#1B3A5C", "#2E6DB4", "#0F2236"] },
];

const programs = [
  "Ultimate Rewards", "Membership Rewards", "Miles",
  "ThankYou Points", "Cash Back", "World of Hyatt", "Hilton Honors",
];

export default function CardsScreen() {
  const insets = useSafeAreaInsets();
  const { cards, addCard, removeCard, totalPoints, totalValue } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCard, setSelectedCard] = useState<CreditCard | null>(null);
  const [form, setForm] = useState({
    name: "",
    issuer: issuers[0].name,
    network: "visa" as CreditCard["network"],
    points: "",
    pointsProgram: programs[0],
    lastFour: "",
  });

  const handleAddCard = () => {
    if (!form.name || !form.lastFour || !form.points) {
      Alert.alert("Missing info", "Please fill out all required fields.");
      return;
    }
    const issuerData = issuers.find(i => i.name === form.issuer);
    addCard({
      name: form.name,
      issuer: form.issuer,
      network: form.network,
      points: parseInt(form.points) || 0,
      pointsProgram: form.pointsProgram,
      color: issuerData?.color ?? C.navy,
      gradients: issuerData?.gradients ?? [C.navy, C.navyLight, C.navy],
      lastFour: form.lastFour.slice(-4),
      holderName: "Card Holder",
      expiry: "12/28",
      monthlySpend: 0,
      annualFee: 0,
      categories: { travel: 1, dining: 1, groceries: 1, gas: 1, other: 1 },
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowAddModal(false);
    setForm({ name: "", issuer: issuers[0].name, network: "visa", points: "", pointsProgram: programs[0], lastFour: "" });
  };

  const handleRemove = (id: string) => {
    Alert.alert("Remove Card", "Are you sure you want to remove this card?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove", style: "destructive",
        onPress: () => {
          removeCard(id);
          setSelectedCard(null);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        }
      },
    ]);
  };

  const topPaddingWeb = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + topPaddingWeb + 16, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 100 }
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.screenTitle}>My Cards</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddModal(true)}>
            <Feather name="plus" size={20} color={C.white} />
          </TouchableOpacity>
        </View>

        {/* Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{totalPoints.toLocaleString()}</Text>
            <Text style={styles.summaryLabel}>Total Points</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>${totalValue.toLocaleString()}</Text>
            <Text style={styles.summaryLabel}>Est. Value</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{cards.length}</Text>
            <Text style={styles.summaryLabel}>Cards</Text>
          </View>
        </View>

        {/* Cards List */}
        <View style={styles.cardsSection}>
          {cards.map(card => (
            <TouchableOpacity
              key={card.id}
              onPress={() => {
                setSelectedCard(card);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              activeOpacity={0.9}
            >
              <View style={{ paddingHorizontal: 24, marginBottom: 12 }}>
                <CardDisplay card={card} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Transfer Partners Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Points Programs</Text>
        </View>
        {cards.map(card => (
          <View key={card.id} style={styles.programRow}>
            <View style={[styles.programDot, { backgroundColor: card.color }]} />
            <View style={styles.programInfo}>
              <Text style={styles.programName}>{card.pointsProgram}</Text>
              <Text style={styles.programCard}>{card.name}</Text>
            </View>
            <Text style={styles.programPoints}>{card.points.toLocaleString()}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Card Detail Modal */}
      <Modal visible={!!selectedCard} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSelectedCard(null)}>
        {selectedCard && (
          <View style={styles.modalContainer}>
            <View style={styles.modalHandle} />
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
              <View style={{ paddingHorizontal: 24, paddingTop: 24 }}>
                <CardDisplay card={selectedCard} />
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailSectionTitle}>Rewards Categories</Text>
                {Object.entries(selectedCard.categories).map(([cat, mult]) => (
                  <View key={cat} style={styles.catRow}>
                    <Text style={styles.catName}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</Text>
                    <View style={styles.catRight}>
                      <View style={[styles.multBadge, { backgroundColor: mult >= 3 ? C.gold + "20" : C.gray100 }]}>
                        <Text style={[styles.multText, { color: mult >= 3 ? C.gold : C.gray700 }]}>{mult}x</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailSectionTitle}>Details</Text>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Points Program</Text>
                  <Text style={styles.detailVal}>{selectedCard.pointsProgram}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Network</Text>
                  <Text style={styles.detailVal}>{selectedCard.network.toUpperCase()}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Est. Value per Point</Text>
                  <Text style={styles.detailVal}>$0.017</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.removeCardBtn}
                onPress={() => handleRemove(selectedCard.id)}
              >
                <Feather name="trash-2" size={16} color={C.red} />
                <Text style={styles.removeCardText}>Remove Card</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        )}
      </Modal>

      {/* Add Card Modal */}
      <Modal visible={showAddModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAddModal(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHandle} />
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Card</Text>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Feather name="x" size={24} color={C.gray700} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}>
            <Text style={styles.fieldLabel}>Card Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Chase Sapphire Reserve"
              value={form.name}
              onChangeText={t => setForm(f => ({ ...f, name: t }))}
              placeholderTextColor={C.gray400}
            />

            <Text style={styles.fieldLabel}>Issuer</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {issuers.map(iss => (
                <TouchableOpacity
                  key={iss.name}
                  style={[styles.issuerChip, form.issuer === iss.name && { backgroundColor: C.navy, borderColor: C.navy }]}
                  onPress={() => setForm(f => ({ ...f, issuer: iss.name }))}
                >
                  <Text style={[styles.issuerChipText, form.issuer === iss.name && { color: C.white }]}>
                    {iss.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.fieldLabel}>Last 4 Digits *</Text>
            <TextInput
              style={styles.input}
              placeholder="1234"
              value={form.lastFour}
              onChangeText={t => setForm(f => ({ ...f, lastFour: t }))}
              keyboardType="numeric"
              maxLength={4}
              placeholderTextColor={C.gray400}
            />

            <Text style={styles.fieldLabel}>Current Points *</Text>
            <TextInput
              style={styles.input}
              placeholder="50000"
              value={form.points}
              onChangeText={t => setForm(f => ({ ...f, points: t }))}
              keyboardType="numeric"
              placeholderTextColor={C.gray400}
            />

            <Text style={styles.fieldLabel}>Points Program</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 24 }}>
              {programs.map(prog => (
                <TouchableOpacity
                  key={prog}
                  style={[styles.issuerChip, form.pointsProgram === prog && { backgroundColor: C.navy, borderColor: C.navy }]}
                  onPress={() => setForm(f => ({ ...f, pointsProgram: prog }))}
                >
                  <Text style={[styles.issuerChipText, form.pointsProgram === prog && { color: C.white }]}>
                    {prog}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity style={styles.submitBtn} onPress={handleAddCard}>
              <Text style={styles.submitText}>Add Card</Text>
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
  summaryCard: {
    marginHorizontal: 24,
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 20,
    flexDirection: "row",
    marginBottom: 24,
    borderWidth: 1,
    borderColor: C.gray100,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
      android: { elevation: 2 },
      web: { boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
    }),
  },
  summaryItem: { flex: 1, alignItems: "center" },
  summaryValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: C.gray900,
  },
  summaryLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray500,
    marginTop: 2,
  },
  divider: { width: 1, backgroundColor: C.gray200 },
  cardsSection: { marginBottom: 16 },
  sectionHeader: { paddingHorizontal: 24, marginBottom: 12 },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: C.gray900,
  },
  programRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.gray100,
    gap: 12,
  },
  programDot: { width: 12, height: 12, borderRadius: 6 },
  programInfo: { flex: 1 },
  programName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: C.gray900,
  },
  programCard: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray500,
  },
  programPoints: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: C.navy,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: C.white,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.gray200,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 4,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  modalTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: C.gray900,
  },
  detailSection: {
    paddingHorizontal: 24,
    marginTop: 24,
  },
  detailSectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: C.gray900,
    marginBottom: 12,
  },
  catRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.gray100,
  },
  catName: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: C.gray700,
  },
  catRight: {},
  multBadge: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  multText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.gray100,
  },
  detailKey: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: C.gray500,
  },
  detailVal: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: C.gray900,
  },
  removeCardBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 24,
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.redLight,
    backgroundColor: C.redLight,
  },
  removeCardText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: C.red,
  },
  fieldLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: C.gray700,
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.gray200,
    paddingHorizontal: 16,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: C.gray900,
    backgroundColor: C.white,
    marginBottom: 16,
  },
  issuerChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: C.gray200,
    marginRight: 8,
    backgroundColor: C.white,
  },
  issuerChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: C.gray700,
  },
  submitBtn: {
    backgroundColor: C.navy,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  submitText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: C.white,
  },
});
