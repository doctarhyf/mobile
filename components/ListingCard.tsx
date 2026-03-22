import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Colors from "@/constants/colors";
import { useMarketplace, type Listing } from "@/context/MarketplaceContext";

interface ListingCardProps {
  listing: Listing;
  style?: object;
}

const CATEGORY_COLORS: Record<string, string> = {
  electronics: "#2563EB",
  clothing: "#7C3AED",
  furniture: "#92400E",
  tools: "#065F46",
  relics: "#B45309",
  crafts: "#BE185D",
  food: "#15803D",
  other: "#374151",
};

const CATEGORY_LABELS: Record<string, string> = {
  electronics: "电子 / Electronics",
  clothing: "服装 / Vêtements",
  furniture: "家具 / Meubles",
  tools: "工具 / Outils",
  relics: "文物 / Reliques",
  crafts: "工艺品 / Artisanat",
  food: "食品 / Nourriture",
  other: "其他 / Autre",
};

const CONDITION_LABELS: Record<string, string> = {
  new: "全新",
  "like-new": "接近全新",
  good: "良好",
  fair: "一般",
};

export function ListingCard({ listing, style }: ListingCardProps) {
  const { toggleFavorite, favorites } = useMarketplace();
  const isFav = favorites.includes(listing.id);
  const C = Colors.light;
  const catColor = CATEGORY_COLORS[listing.category] || C.textSecondary;
  const isRelic = listing.category === "relics" || listing.category === "crafts";

  const handleFavorite = useCallback(async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(listing.id);
  }, [listing.id, toggleFavorite]);

  const handlePress = useCallback(async () => {
    await Haptics.selectionAsync();
    router.push({ pathname: "/listing/[id]", params: { id: listing.id } });
  }, [listing.id]);

  const formatPrice = () => {
    const symbol = listing.currency === "USD" ? "$" : listing.currency === "CNY" ? "¥" : "FC";
    return `${symbol}${listing.price.toLocaleString()}`;
  };

  const timeAgo = () => {
    const diff = Date.now() - listing.createdAt;
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    return `${days}d ago`;
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        { opacity: pressed ? 0.96 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] },
        style,
      ]}
    >
      {/* Image Area */}
      <View style={styles.imageContainer}>
        <LinearGradient
          colors={
            isRelic
              ? ["#5C3A1E", "#8B5E3C"]
              : listing.sellerRole === "chinese"
              ? ["#8B1A2C", "#C8102E"]
              : ["#1A4D2E", "#2D7D46"]
          }
          style={styles.imagePlaceholder}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Feather
            name={
              listing.category === "electronics"
                ? "smartphone"
                : listing.category === "relics"
                ? "shield"
                : listing.category === "crafts"
                ? "layers"
                : listing.category === "clothing"
                ? "tag"
                : listing.category === "tools"
                ? "tool"
                : "package"
            }
            size={36}
            color="rgba(255,255,255,0.6)"
          />
        </LinearGradient>

        {/* Favorite button */}
        <Pressable
          onPress={handleFavorite}
          style={styles.favoriteBtn}
          hitSlop={10}
        >
          <View style={styles.favoriteBtnInner}>
            <Ionicons
              name={isFav ? "heart" : "heart-outline"}
              size={18}
              color={isFav ? C.primary : "#fff"}
            />
          </View>
        </Pressable>

        {/* Role badge */}
        <View
          style={[
            styles.roleBadge,
            {
              backgroundColor:
                listing.sellerRole === "chinese"
                  ? "rgba(200,16,46,0.9)"
                  : "rgba(45,125,70,0.9)",
            },
          ]}
        >
          <Text style={styles.roleBadgeText}>
            {listing.sellerRole === "chinese" ? "🇨🇳" : "🇨🇩"}
          </Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Category */}
        <View style={[styles.categoryBadge, { backgroundColor: catColor + "20" }]}>
          <Text style={[styles.categoryText, { color: catColor }]}>
            {CATEGORY_LABELS[listing.category] || listing.category}
          </Text>
        </View>

        {/* Title */}
        <Text style={styles.title} numberOfLines={2}>
          {listing.title}
        </Text>
        {listing.titleZh && (
          <Text style={styles.titleZh} numberOfLines={1}>
            {listing.titleZh}
          </Text>
        )}

        {/* Bottom Row */}
        <View style={styles.bottomRow}>
          <View>
            <Text style={styles.price}>{formatPrice()}</Text>
            {listing.negotiable && (
              <Text style={styles.negotiable}>协商 · Négociable</Text>
            )}
          </View>
          <View style={styles.metaRight}>
            {listing.condition && (
              <View style={styles.conditionBadge}>
                <Text style={styles.conditionText}>
                  {CONDITION_LABELS[listing.condition] || listing.condition}
                </Text>
              </View>
            )}
            <Text style={styles.time}>{timeAgo()}</Text>
          </View>
        </View>

        {/* Seller */}
        <View style={styles.sellerRow}>
          <View style={styles.sellerAvatar}>
            <Text style={styles.sellerAvatarText}>
              {listing.sellerName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.sellerInfo}>
            <Text style={styles.sellerName}>{listing.sellerName}</Text>
            <View style={styles.locationRow}>
              <Feather name="map-pin" size={10} color={C.textTertiary} />
              <Text style={styles.location}>{listing.location}</Text>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  imageContainer: {
    height: 160,
    position: "relative",
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  favoriteBtn: {
    position: "absolute",
    top: 10,
    right: 10,
  },
  favoriteBtnInner: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  roleBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  roleBadgeText: {
    fontSize: 16,
  },
  content: {
    padding: 12,
    gap: 6,
  },
  categoryBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: "#1A1A1A",
    lineHeight: 20,
  },
  titleZh: {
    fontSize: 12,
    color: "#888",
    fontFamily: "Inter_400Regular",
    lineHeight: 16,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 2,
  },
  price: {
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: Colors.light.primary,
  },
  negotiable: {
    fontSize: 10,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
  },
  metaRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  conditionBadge: {
    backgroundColor: "#F0EBE3",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  conditionText: {
    fontSize: 10,
    color: "#8B6914",
    fontFamily: "Inter_500Medium",
  },
  time: {
    fontSize: 10,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
  },
  sellerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F0EBE3",
  },
  sellerAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.light.primary + "20",
    alignItems: "center",
    justifyContent: "center",
  },
  sellerAvatarText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.light.primary,
    fontFamily: "Inter_700Bold",
  },
  sellerInfo: {
    flex: 1,
  },
  sellerName: {
    fontSize: 11,
    fontWeight: "600",
    color: "#444",
    fontFamily: "Inter_600SemiBold",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 1,
  },
  location: {
    fontSize: 10,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
  },
});
