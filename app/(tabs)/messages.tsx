import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { useMarketplace, type Conversation } from "@/context/MarketplaceContext";

function ConversationRow({ conv }: { conv: Conversation }) {
  const C = Colors.light;
  const timeAgo = () => {
    const diff = Date.now() - conv.lastMessageAt;
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 60) return `${mins}m`;
    if (hours < 24) return `${hours}h`;
    return `${days}d`;
  };

  return (
    <Pressable
      onPress={() => router.push({ pathname: "/chat/[id]", params: { id: conv.id } })}
      style={({ pressed }) => [
        styles.row,
        { opacity: pressed ? 0.85 : 1, backgroundColor: pressed ? "#F5F5F5" : "#fff" },
      ]}
    >
      {/* Avatar */}
      <View
        style={[
          styles.avatar,
          {
            backgroundColor:
              conv.otherPartyRole === "chinese"
                ? C.primary + "20"
                : "#2D7D4620",
          },
        ]}
      >
        <Text style={styles.avatarFlag}>
          {conv.otherPartyRole === "chinese" ? "🇨🇳" : "🇨🇩"}
        </Text>
        <Text
          style={[
            styles.avatarLetter,
            {
              color:
                conv.otherPartyRole === "chinese" ? C.primary : "#2D7D46",
            },
          ]}
        >
          {conv.otherPartyName.charAt(0).toUpperCase()}
        </Text>
      </View>

      {/* Content */}
      <View style={styles.rowContent}>
        <View style={styles.rowHeader}>
          <Text style={styles.senderName}>{conv.otherPartyName}</Text>
          <Text style={styles.time}>{timeAgo()}</Text>
        </View>
        <Text style={styles.listingTitle} numberOfLines={1}>
          {conv.listingTitle}
        </Text>
        <View style={styles.lastMsgRow}>
          <Text style={styles.lastMsg} numberOfLines={1}>
            {conv.lastMessage || "开始对话 · Démarrer la conversation"}
          </Text>
          {conv.unread > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{conv.unread}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

export default function MessagesScreen() {
  const { conversations } = useMarketplace();
  const insets = useSafeAreaInsets();
  const C = Colors.light;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: bottomPad }]}>
      <View style={styles.header}>
        <Text style={styles.title}>消息 / Messages</Text>
        <Text style={styles.subtitle}>{conversations.length} 个对话</Text>
      </View>

      <FlatList
        data={conversations}
        keyExtractor={(c) => c.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => (
          <View style={{ height: 1, backgroundColor: C.borderLight, marginLeft: 82 }} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="message-circle" size={56} color={C.textTertiary} />
            <Text style={styles.emptyTitle}>暂无消息</Text>
            <Text style={styles.emptySubtitle}>Aucun message</Text>
            <Text style={styles.emptyHint}>
              浏览商品并联系卖家 · Parcourez les articles et contactez les vendeurs
            </Text>
          </View>
        }
        renderItem={({ item }) => <ConversationRow conv={item} />}
        contentInsetAdjustmentBehavior="automatic"
      />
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
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: "#1A1A1A",
  },
  subtitle: {
    fontSize: 13,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  listContent: {
    paddingBottom: 100,
    backgroundColor: "#fff",
    borderRadius: 16,
    marginHorizontal: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  avatarFlag: {
    position: "absolute",
    bottom: -2,
    right: -2,
    fontSize: 14,
  },
  avatarLetter: {
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  rowContent: {
    flex: 1,
  },
  rowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  senderName: {
    fontSize: 15,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    color: "#1A1A1A",
  },
  time: {
    fontSize: 12,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
  },
  listingTitle: {
    fontSize: 12,
    color: Colors.light.primary,
    fontFamily: "Inter_500Medium",
    marginTop: 2,
  },
  lastMsgRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 3,
  },
  lastMsg: {
    flex: 1,
    fontSize: 13,
    color: Colors.light.textSecondary,
    fontFamily: "Inter_400Regular",
  },
  unreadBadge: {
    backgroundColor: Colors.light.primary,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  unreadText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 80,
    paddingHorizontal: 32,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: "#555",
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    fontFamily: "Inter_400Regular",
  },
  emptyHint: {
    fontSize: 13,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 4,
  },
});
