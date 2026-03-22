import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CategoryFilter } from "@/components/CategoryFilter";
import { ListingCard } from "@/components/ListingCard";
import Colors from "@/constants/colors";
import { useMarketplace, type Category } from "@/context/MarketplaceContext";

const FEATURED_CATEGORIES = [
  {
    key: "relics",
    label: "文物 Relics",
    icon: "shield",
    color: "#B45309",
    bg: "#FEF3C7",
  },
  {
    key: "electronics",
    label: "电子 Tech",
    icon: "smartphone",
    color: "#2563EB",
    bg: "#EFF6FF",
  },
  {
    key: "crafts",
    label: "工艺品 Crafts",
    icon: "layers",
    color: "#BE185D",
    bg: "#FDF2F8",
  },
];

export default function MarketScreen() {
  const { getListingsByCategory } = useMarketplace();
  const [selectedCategory, setSelectedCategory] = useState<Category | "all">(
    "all",
  );
  const insets = useSafeAreaInsets();
  const C = Colors.light;

  const listings = getListingsByCategory(selectedCategory);

  const handleNewListing = useCallback(async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/new-listing");
  }, []);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      {/* Header */}
      <LinearGradient
        colors={["#C8102E", "#9B0B22"]}
        style={[styles.header, { paddingTop: topPad + 12 }]}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>刚中市场</Text>
            <Text style={styles.headerSubtitle}>Congo-China Market</Text>
          </View>
          <Pressable
            onPress={handleNewListing}
            style={({ pressed }) => [
              styles.newListingBtn,
              { opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Feather name="plus" size={20} color="#fff" />
            <Text style={styles.newListingText}>发布</Text>
          </Pressable>
        </View>

        {/* Stats Bar */}
        <View style={styles.statsBar}>
          {[
            { label: "在线商品", value: "1,248", sublabel: "Produits actifs" },
            { label: "卖家", value: "346", sublabel: "Vendeurs" },
            { label: "成交", value: "5,892", sublabel: "Transactions" },
          ].map((stat) => (
            <View key={stat.label} style={styles.stat}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text style={styles.statSublabel}>{stat.sublabel}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Featured Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>热门分类</Text>
            <Text style={styles.sectionSubtitle}>Catégories populaires</Text>
          </View>
          <View style={styles.featuredGrid}>
            {FEATURED_CATEGORIES.map((cat) => (
              <Pressable
                key={cat.key}
                onPress={() => {
                  Haptics.selectionAsync();
                  setSelectedCategory(cat.key as Category);
                }}
                style={({ pressed }) => [
                  styles.featuredCard,
                  { backgroundColor: cat.bg, opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <Feather name={cat.icon as any} size={28} color={cat.color} />
                <Text style={[styles.featuredLabel, { color: cat.color }]}>
                  {cat.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Filter */}
        <View style={styles.filterSection}>
          <CategoryFilter
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </View>

        {/* Listings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {selectedCategory === "all" ? "全部商品" : "筛选结果"}
            </Text>
            <Text style={styles.sectionCount}>{listings.length} 件</Text>
          </View>

          {listings.length === 0 ? (
            <View style={styles.emptyState}>
              <Feather name="inbox" size={48} color={C.textTertiary} />
              <Text style={styles.emptyTitle}>暂无商品</Text>
              <Text style={styles.emptySubtitle}>Aucun produit disponible</Text>
              <Pressable onPress={handleNewListing} style={styles.emptyBtn}>
                <Text style={styles.emptyBtnText}>发布第一个商品 +</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.listingsGrid}>
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  style={styles.listingCard}
                />
              ))}
            </View>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  headerSubtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  newListingBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  newListingText: {
    color: "#fff",
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  statsBar: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.15)",
    borderRadius: 12,
    padding: 12,
    gap: 1,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "rgba(255,255,255,0.15)",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.light.goldLight,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 10,
    color: "rgba(255,255,255,0.9)",
    fontFamily: "Inter_600SemiBold",
    marginTop: 2,
  },
  statSublabel: {
    fontSize: 9,
    color: "rgba(255,255,255,0.6)",
    fontFamily: "Inter_400Regular",
  },
  scroll: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: "#1A1A1A",
  },
  sectionSubtitle: {
    fontSize: 11,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
  },
  sectionCount: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    fontFamily: "Inter_500Medium",
  },
  featuredGrid: {
    flexDirection: "row",
    gap: 10,
  },
  featuredCard: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
  },
  featuredLabel: {
    fontSize: 11,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
    lineHeight: 16,
  },
  filterSection: {
    marginTop: 8,
  },
  listingsGrid: {
    gap: 14,
  },
  listingCard: {
    width: "100%",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#555",
    fontFamily: "Inter_700Bold",
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
  },
  emptyBtn: {
    marginTop: 8,
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  emptyBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
});
