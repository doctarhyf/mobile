import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback } from "react";
import {
  Alert,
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

const CATEGORY_ICONS: Record<string, string> = {
  electronics: "smartphone",
  clothing: "tag",
  furniture: "home",
  tools: "tool",
  relics: "shield",
  crafts: "layers",
  food: "coffee",
  other: "package",
};

export default function ListingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { listings, toggleFavorite, favorites, startConversation } = useMarketplace();
  const insets = useSafeAreaInsets();
  const C = Colors.light;

  const listing = listings.find((l) => l.id === id);
  if (!listing) {
    return (
      <View style={styles.notFound}>
        <Feather name="alert-circle" size={48} color={C.textTertiary} />
        <Text style={styles.notFoundText}>商品不存在 · Produit introuvable</Text>
      </View>
    );
  }

  const isFav = favorites.includes(listing.id);
  const isRelic = listing.category === "relics" || listing.category === "crafts";

  const formatPrice = () => {
    const symbol =
      listing.currency === "USD" ? "$" : listing.currency === "CNY" ? "¥" : "FC";
    return `${symbol}${listing.price.toLocaleString()}`;
  };

  const handleFavorite = useCallback(async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(listing.id);
  }, [listing.id, toggleFavorite]);

  const handleContact = useCallback(async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const convId = startConversation(listing);
    router.push({ pathname: "/chat/[id]", params: { id: convId } });
  }, [listing, startConversation]);

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero Image */}
        <LinearGradient
          colors={
            isRelic
              ? ["#3D2B1F", "#6B4423", "#8B5E3C"]
              : listing.sellerRole === "chinese"
              ? ["#6B0D1D", "#9B0B22", "#C8102E"]
              : ["#1A4D2E", "#2D7D46", "#3A9B58"]
          }
          style={styles.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Feather
            name={(CATEGORY_ICONS[listing.category] || "package") as any}
            size={80}
            color="rgba(255,255,255,0.4)"
          />
          {isRelic && (
            <View style={styles.antiqueBadge}>
              <Feather name="award" size={14} color={C.goldLight} />
              <Text style={styles.antiqueBadgeText}>珍品 · Pièce Rare</Text>
            </View>
          )}
        </LinearGradient>

        {/* Content */}
        <View style={styles.content}>
          {/* Category + Condition */}
          <View style={styles.badges}>
            <View style={styles.catBadge}>
              <Text style={styles.catBadgeText}>{listing.category}</Text>
            </View>
            {listing.condition && (
              <View style={styles.condBadge}>
                <Text style={styles.condBadgeText}>{listing.condition}</Text>
              </View>
            )}
            {listing.negotiable && (
              <View style={[styles.condBadge, { backgroundColor: "#F0FDF4" }]}>
                <Text style={[styles.condBadgeText, { color: "#16A34A" }]}>
                  可议价 · Négociable
                </Text>
              </View>
            )}
          </View>

          {/* Title */}
          <Text style={styles.title}>{listing.title}</Text>
          {listing.titleZh && (
            <Text style={styles.titleZh}>{listing.titleZh}</Text>
          )}

          {/* Price */}
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice()}</Text>
            <Pressable onPress={handleFavorite} hitSlop={12}>
              <Ionicons
                name={isFav ? "heart" : "heart-outline"}
                size={28}
                color={isFav ? C.primary : C.textTertiary}
              />
            </Pressable>
          </View>

          {/* Seller Card */}
          <View style={styles.sellerCard}>
            <View style={styles.sellerCardHeader}>
              <Text style={styles.sellerCardTitle}>卖家信息 · Vendeur</Text>
            </View>
            <View style={styles.sellerRow}>
              <View
                style={[
                  styles.sellerAvatar,
                  {
                    backgroundColor:
                      listing.sellerRole === "chinese"
                        ? C.primary + "20"
                        : "#2D7D4620",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.sellerAvatarText,
                    {
                      color:
                        listing.sellerRole === "chinese" ? C.primary : "#2D7D46",
                    },
                  ]}
                >
                  {listing.sellerName.charAt(0)}
                </Text>
                <Text style={styles.sellerFlag}>
                  {listing.sellerRole === "chinese" ? "🇨🇳" : "🇨🇩"}
                </Text>
              </View>
              <View style={styles.sellerInfo}>
                <Text style={styles.sellerName}>{listing.sellerName}</Text>
                <Text style={styles.sellerType}>
                  {listing.sellerRole === "chinese"
                    ? "中国卖家 · Vendeur Chinois"
                    : "刚果卖家 · Vendeur Congolais"}
                </Text>
                <View style={styles.sellerRating}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Feather
                      key={star}
                      name="star"
                      size={12}
                      color={star <= 4 ? C.gold : C.borderLight}
                    />
                  ))}
                  <Text style={styles.sellerRatingText}>4.8 (23 评价)</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Location */}
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Feather name="map-pin" size={16} color={C.primary} />
            </View>
            <View>
              <Text style={styles.infoLabel}>位置 · Localisation</Text>
              <Text style={styles.infoValue}>{listing.location}</Text>
            </View>
          </View>

          {/* Description */}
          <View style={styles.descSection}>
            <Text style={styles.descTitle}>描述 · Description</Text>
            <Text style={styles.desc}>{listing.description}</Text>
            {listing.descriptionZh && (
              <View style={styles.zhDescBox}>
                <Text style={styles.zhDescLabel}>中文 · Chinois</Text>
                <Text style={styles.zhDesc}>{listing.descriptionZh}</Text>
              </View>
            )}
          </View>

          {/* Posted */}
          <Text style={styles.postedAt}>
            发布时间：{new Date(listing.createdAt).toLocaleDateString("zh-CN")} ·
            Publié le {new Date(listing.createdAt).toLocaleDateString("fr-FR")}
          </Text>
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.bottomBar, { paddingBottom: bottomPad + 12 }]}>
        <View style={styles.bottomPrice}>
          <Text style={styles.bottomPriceLabel}>价格</Text>
          <Text style={styles.bottomPriceValue}>{formatPrice()}</Text>
        </View>
        <Pressable
          onPress={handleContact}
          style={({ pressed }) => [
            styles.contactBtn,
            { opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
          ]}
        >
          <LinearGradient
            colors={["#C8102E", "#9B0B22"]}
            style={styles.contactBtnGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Feather name="message-circle" size={20} color="#fff" />
            <Text style={styles.contactBtnText}>联系卖家 · Contacter</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  notFoundText: {
    fontSize: 16,
    color: Colors.light.textSecondary,
    fontFamily: "Inter_400Regular",
  },
  scroll: {
    flex: 1,
  },
  hero: {
    height: 280,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  antiqueBadge: {
    position: "absolute",
    bottom: 16,
    left: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(0,0,0,0.4)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.light.goldLight + "60",
  },
  antiqueBadgeText: {
    color: Colors.light.goldLight,
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
  },
  content: {
    padding: 20,
    gap: 16,
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  catBadge: {
    backgroundColor: Colors.light.primary + "15",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  catBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.primary,
    fontWeight: "600",
  },
  condBadge: {
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  condBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "#555",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: "#1A1A1A",
    lineHeight: 30,
  },
  titleZh: {
    fontSize: 16,
    color: Colors.light.textSecondary,
    fontFamily: "Inter_400Regular",
    marginTop: -8,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    fontSize: 32,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: Colors.light.primary,
  },
  sellerCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sellerCardHeader: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.light.backgroundTertiary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  sellerCardTitle: {
    fontSize: 12,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  sellerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
  },
  sellerAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  sellerAvatarText: {
    fontSize: 22,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  sellerFlag: {
    position: "absolute",
    bottom: -2,
    right: -2,
    fontSize: 14,
  },
  sellerInfo: {
    flex: 1,
  },
  sellerName: {
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    color: "#1A1A1A",
  },
  sellerType: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  sellerRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 4,
  },
  sellerRatingText: {
    fontSize: 11,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
    marginLeft: 4,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.light.primary + "12",
    alignItems: "center",
    justifyContent: "center",
  },
  infoLabel: {
    fontSize: 11,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "500",
    fontFamily: "Inter_500Medium",
    color: "#333",
    marginTop: 1,
  },
  descSection: {
    gap: 10,
  },
  descTitle: {
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: "#1A1A1A",
  },
  desc: {
    fontSize: 15,
    color: Colors.light.textSecondary,
    fontFamily: "Inter_400Regular",
    lineHeight: 24,
  },
  zhDescBox: {
    backgroundColor: "#FFF7ED",
    borderRadius: 10,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.gold,
    gap: 6,
  },
  zhDescLabel: {
    fontSize: 11,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.gold,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  zhDesc: {
    fontSize: 14,
    color: "#7C5A00",
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  postedAt: {
    fontSize: 12,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 14,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 4,
  },
  bottomPrice: {
    flex: 1,
  },
  bottomPriceLabel: {
    fontSize: 11,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
  },
  bottomPriceValue: {
    fontSize: 24,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: Colors.light.primary,
  },
  contactBtn: {
    flex: 2,
  },
  contactBtnGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  contactBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    fontSize: 15,
  },
});
