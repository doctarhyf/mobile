import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { useMarketplace } from "@/context/MarketplaceContext";

const MENU_ITEMS = [
  { icon: "package", label: "我的商品", sublabel: "Mes annonces", route: null },
  { icon: "heart", label: "我的收藏", sublabel: "Mes favoris", route: null },
  { icon: "star", label: "评价", sublabel: "Évaluations", route: null },
  { icon: "globe", label: "语言设置", sublabel: "Paramètres de langue", route: null },
  { icon: "bell", label: "通知", sublabel: "Notifications", route: null },
  { icon: "shield", label: "隐私设置", sublabel: "Confidentialité", route: null },
  { icon: "help-circle", label: "帮助中心", sublabel: "Centre d'aide", route: null },
];

export default function ProfileScreen() {
  const { profile, listings, favorites } = useMarketplace();
  const insets = useSafeAreaInsets();
  const C = Colors.light;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const myListings = listings.filter((l) => l.sellerRole === profile.role);

  const stats = [
    { label: "商品", sublabel: "Articles", value: myListings.length },
    { label: "收藏", sublabel: "Favoris", value: favorites.length },
    { label: "评分", sublabel: "Note", value: profile.rating.toFixed(1) },
    { label: "评价", sublabel: "Avis", value: profile.reviewCount },
  ];

  return (
    <ScrollView
      style={[styles.container, { paddingTop: topPad, paddingBottom: bottomPad }]}
      showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="automatic"
    >
      {/* Profile Header */}
      <LinearGradient
        colors={
          profile.role === "chinese"
            ? ["#C8102E", "#9B0B22"]
            : ["#2D7D46", "#1A4D2E"]
        }
        style={styles.profileHeader}
      >
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarLargeText}>
            {profile.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.profileName}>{profile.name}</Text>
        {profile.nameZh && profile.role === "chinese" && (
          <Text style={styles.profileNameZh}>{profile.nameZh}</Text>
        )}

        <View style={styles.rolePill}>
          <Text style={styles.rolePillFlag}>
            {profile.role === "chinese" ? "🇨🇳" : "🇨🇩"}
          </Text>
          <Text style={styles.rolePillText}>
            {profile.role === "chinese" ? "中国卖家 · Vendeur Chinois" : "刚果卖家 · Vendeur Congolais"}
          </Text>
        </View>

        <View style={styles.locationRow}>
          <Feather name="map-pin" size={13} color="rgba(255,255,255,0.7)" />
          <Text style={styles.locationText}>{profile.location}</Text>
        </View>
      </LinearGradient>

      {/* Stats */}
      <View style={styles.statsContainer}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.statItem}>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
            <Text style={styles.statSublabel}>{stat.sublabel}</Text>
          </View>
        ))}
      </View>

      {/* Bio */}
      {profile.bio && (
        <View style={styles.bioSection}>
          <Text style={styles.bioText}>{profile.bio}</Text>
        </View>
      )}

      {/* Verification Badge */}
      <View style={styles.verificationCard}>
        <View style={styles.verificationRow}>
          <Feather name="check-circle" size={18} color={C.success} />
          <Text style={styles.verificationText}>已验证卖家 · Vendeur Vérifié</Text>
        </View>
        <View style={styles.verificationRow}>
          <Feather name="shield" size={18} color="#2563EB" />
          <Text style={styles.verificationText}>交易保障 · Protection acheteur</Text>
        </View>
      </View>

      {/* Menu */}
      <View style={styles.menuContainer}>
        {MENU_ITEMS.map((item, index) => (
          <Pressable
            key={item.label}
            onPress={async () => {
              await Haptics.selectionAsync();
            }}
            style={({ pressed }) => [
              styles.menuItem,
              { backgroundColor: pressed ? "#F5F5F5" : "#fff" },
              index === 0 && styles.menuItemFirst,
              index === MENU_ITEMS.length - 1 && styles.menuItemLast,
            ]}
          >
            <View style={styles.menuIcon}>
              <Feather name={item.icon as any} size={18} color={C.primary} />
            </View>
            <View style={styles.menuLabels}>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuSublabel}>{item.sublabel}</Text>
            </View>
            <Feather name="chevron-right" size={16} color={C.textTertiary} />
          </Pressable>
        ))}
      </View>

      {/* Join Date */}
      <Text style={styles.joinDate}>
        加入于 {new Date(profile.joinedAt).toLocaleDateString("zh-CN", {
          year: "numeric",
          month: "long",
        })} · Membre depuis{" "}
        {new Date(profile.joinedAt).toLocaleDateString("fr-FR", {
          year: "numeric",
          month: "long",
        })}
      </Text>

      <View style={{ height: 120 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  profileHeader: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    paddingTop: 24,
    alignItems: "center",
    gap: 8,
  },
  avatarLarge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.5)",
    marginBottom: 4,
  },
  avatarLargeText: {
    fontSize: 36,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  profileName: {
    fontSize: 24,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: "#fff",
    letterSpacing: 0.3,
  },
  profileNameZh: {
    fontSize: 16,
    color: "rgba(255,255,255,0.8)",
    fontFamily: "Inter_400Regular",
  },
  rolePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  rolePillFlag: {
    fontSize: 16,
  },
  rolePillText: {
    fontSize: 12,
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  locationText: {
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
    fontFamily: "Inter_400Regular",
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: -16,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: Colors.light.border,
    paddingVertical: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: Colors.light.primary,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    color: "#444",
    marginTop: 2,
  },
  statSublabel: {
    fontSize: 9,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
  },
  bioSection: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
  },
  bioText: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  verificationCard: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  verificationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  verificationText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: "#333",
  },
  menuContainer: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: "#fff",
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.borderLight,
  },
  menuItemFirst: {
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  menuItemLast: {
    borderBottomWidth: 0,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.light.primary + "12",
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabels: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: "500",
    fontFamily: "Inter_500Medium",
    color: "#1A1A1A",
  },
  menuSublabel: {
    fontSize: 11,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  joinDate: {
    fontSize: 12,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 24,
    paddingHorizontal: 32,
    lineHeight: 18,
  },
});
