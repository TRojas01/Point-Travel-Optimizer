import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";

const C = Colors.light;

const settingsItems = [
  { icon: "bell", label: "Deal Alerts", subtitle: "Get notified of new deals and bonuses", section: "Notifications" },
  { icon: "zap", label: "Auto-Activate Deals", subtitle: "Automatically enable eligible offers", section: "Notifications" },
  { icon: "credit-card", label: "Payment Optimization", subtitle: "AI selects the best card automatically", section: "Preferences" },
  { icon: "repeat", label: "Points Sync Frequency", subtitle: "Update balance every 24 hours", section: "Preferences" },
  { icon: "shield", label: "Privacy & Security", subtitle: "Manage data and permissions", section: "Account" },
  { icon: "help-circle", label: "Help & Support", subtitle: "FAQs and contact us", section: "Account" },
];

const sections = ["Notifications", "Preferences", "Account"];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { cards, goals, deals, totalPoints, totalValue } = useApp();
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
        <Text style={styles.screenTitle}>Profile</Text>
      </View>

      {/* User Card */}
      <View style={styles.userCard}>
        <View style={styles.avatar}>
          <Feather name="user" size={28} color={C.white} />
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>Rewards Traveler</Text>
          <Text style={styles.userEmail}>PointsWise Member</Text>
        </View>
        <View style={styles.memberBadge}>
          <Text style={styles.memberText}>PRO</Text>
        </View>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={[styles.statBox, { backgroundColor: C.navy }]}>
          <Text style={styles.statBoxVal}>{totalPoints.toLocaleString()}</Text>
          <Text style={styles.statBoxLabel}>Total Points</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: C.gold }]}>
          <Text style={styles.statBoxVal}>${totalValue.toLocaleString()}</Text>
          <Text style={styles.statBoxLabel}>Est. Value</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: C.green }]}>
          <Text style={styles.statBoxVal}>{cards.length}</Text>
          <Text style={styles.statBoxLabel}>Cards Linked</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: C.orange }]}>
          <Text style={styles.statBoxVal}>{goals.length}</Text>
          <Text style={styles.statBoxLabel}>Goals Set</Text>
        </View>
      </View>

      {/* AI Summary */}
      <View style={styles.aiSummary}>
        <View style={styles.aiSummaryHeader}>
          <Feather name="zap" size={16} color={C.gold} />
          <Text style={styles.aiSummaryTitle}>Your Points Strategy</Text>
        </View>
        <Text style={styles.aiSummaryBody}>
          You're earning an average of <Text style={{ fontFamily: "Inter_700Bold", color: C.navy }}>2.4x</Text> points on your spending. Transfer{" "}
          <Text style={{ fontFamily: "Inter_700Bold", color: C.navy }}>50,000 Chase UR</Text> points to United for your Tokyo trip — that's{" "}
          <Text style={{ fontFamily: "Inter_700Bold", color: C.green }}>~$850 in value</Text>.
        </Text>
      </View>

      {/* Settings Sections */}
      {sections.map(section => {
        const items = settingsItems.filter(i => i.section === section);
        return (
          <View key={section} style={styles.settingSection}>
            <Text style={styles.settingSectionTitle}>{section}</Text>
            <View style={styles.settingGroup}>
              {items.map((item, idx) => (
                <TouchableOpacity
                  key={item.label}
                  style={[
                    styles.settingRow,
                    idx < items.length - 1 && styles.settingRowBorder
                  ]}
                  activeOpacity={0.7}
                >
                  <View style={styles.settingIconBox}>
                    <Feather name={item.icon as any} size={17} color={C.navy} />
                  </View>
                  <View style={styles.settingLabel}>
                    <Text style={styles.settingLabelText}>{item.label}</Text>
                    <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                  </View>
                  <Feather name="chevron-right" size={18} color={C.gray400} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      })}

      {/* Partners Note */}
      <View style={styles.partnersCard}>
        <Feather name="link" size={18} color={C.navy} />
        <View style={{ flex: 1 }}>
          <Text style={styles.partnersTitle}>Apple Pay Sync</Text>
          <Text style={styles.partnersBody}>Connect PointsWise with Apple Pay to automatically use your best card for every purchase.</Text>
        </View>
      </View>

      <View style={styles.versionRow}>
        <Text style={styles.versionText}>PointsWise v1.0 · Made for smart travelers</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.gray50 },
  content: {},
  header: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  screenTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: C.gray900,
  },
  userCard: {
    marginHorizontal: 24,
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: C.gray100,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
      android: { elevation: 2 },
      web: { boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
    }),
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: C.navy,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  userInfo: { flex: 1 },
  userName: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: C.gray900,
  },
  userEmail: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.gray500,
    marginTop: 2,
  },
  memberBadge: {
    backgroundColor: C.gold,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  memberText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    color: C.white,
    letterSpacing: 1,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 24,
    gap: 10,
    marginBottom: 20,
  },
  statBox: {
    width: "47%",
    borderRadius: 18,
    padding: 18,
  },
  statBoxVal: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: C.white,
  },
  statBoxLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    marginTop: 4,
  },
  aiSummary: {
    marginHorizontal: 24,
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1.5,
    borderColor: C.gold + "30",
    ...Platform.select({
      ios: { shadowColor: C.gold, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12 },
      android: { elevation: 3 },
      web: { boxShadow: "0 4px 16px rgba(212,175,55,0.12)" },
    }),
  },
  aiSummaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  aiSummaryTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: C.gray900,
  },
  aiSummaryBody: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: C.gray500,
    lineHeight: 21,
  },
  settingSection: {
    marginHorizontal: 24,
    marginBottom: 20,
  },
  settingSectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: C.gray500,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
  },
  settingGroup: {
    backgroundColor: C.white,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.gray100,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  settingRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: C.gray100,
  },
  settingIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.navy + "10",
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: { flex: 1 },
  settingLabelText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: C.gray900,
  },
  settingSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray500,
    marginTop: 1,
  },
  partnersCard: {
    marginHorizontal: 24,
    backgroundColor: C.navy + "08",
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 20,
  },
  partnersTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: C.navy,
    marginBottom: 4,
  },
  partnersBody: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: C.gray500,
    lineHeight: 19,
  },
  versionRow: {
    alignItems: "center",
    paddingBottom: 8,
  },
  versionText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.gray400,
  },
});
