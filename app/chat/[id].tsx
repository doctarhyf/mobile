import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { useMarketplace, type Message } from "@/context/MarketplaceContext";

function MessageBubble({
  message,
  isOwn,
  senderName,
}: {
  message: Message;
  isOwn: boolean;
  senderName: string;
}) {
  const C = Colors.light;
  const time = new Date(message.createdAt).toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <View style={[styles.bubbleWrapper, isOwn && styles.bubbleWrapperOwn]}>
      {!isOwn && (
        <View style={styles.bubbleAvatar}>
          <Text style={styles.bubbleAvatarText}>
            {senderName.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}
      <View
        style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}
      >
        <Text
          style={[
            styles.bubbleText,
            isOwn ? styles.bubbleTextOwn : styles.bubbleTextOther,
          ]}
        >
          {message.text}
        </Text>
        <Text
          style={[
            styles.bubbleTime,
            isOwn ? styles.bubbleTimeOwn : styles.bubbleTimeOther,
          ]}
        >
          {time}
          {isOwn && <Text> · 已发送</Text>}
        </Text>
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { conversations, sendMessage } = useMarketplace();
  const [text, setText] = useState("");
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const C = Colors.light;
  const listRef = useRef<FlatList>(null);

  const conv = conversations.find((c) => c.id === id);

  useEffect(() => {
    if (conv) {
      navigation.setOptions({
        headerTitle: conv.otherPartyName,
        headerSubtitle: conv.listingTitle,
      });
    }
  }, [conv, navigation]);

  const handleSend = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed || !id) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendMessage(id, trimmed);
    setText("");
    setTimeout(
      () => listRef.current?.scrollToOffset({ offset: 0, animated: true }),
      100,
    );
  }, [text, id, sendMessage]);

  if (!conv) {
    return (
      <View style={styles.notFound}>
        <Feather name="alert-circle" size={48} color={C.textTertiary} />
        <Text style={styles.notFoundText}>
          对话不存在 · Conversation introuvable
        </Text>
      </View>
    );
  }

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const messages = [...conv.messages].reverse();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      {/* Listing Context Banner */}
      <View style={styles.listingBanner}>
        <Feather name="shopping-bag" size={14} color={C.primary} />
        <Text style={styles.listingBannerText} numberOfLines={1}>
          {conv.listingTitle}
        </Text>
      </View>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        inverted
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.messageList}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        ListEmptyComponent={
          <View style={styles.emptyChat}>
            <View style={styles.emptyChatIcon}>
              <Text style={styles.emptyChatFlag}>
                {conv.otherPartyRole === "chinese" ? "🇨🇳" : "🇨🇩"}
              </Text>
            </View>
            <Text style={styles.emptyChatName}>{conv.otherPartyName}</Text>
            <Text style={styles.emptyChatPrompt}>
              发送消息开始交流 · Envoyer un message pour commencer
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            isOwn={item.senderId === "user_1"}
            senderName={conv.otherPartyName}
          />
        )}
      />

      {/* Input */}
      <View style={[styles.inputBar, { paddingBottom: bottomPad + 8 }]}>
        <TextInput
          style={styles.input}
          placeholder="发送消息... / Envoyer un message..."
          placeholderTextColor={C.textTertiary}
          value={text}
          onChangeText={setText}
          multiline
          maxLength={500}
          returnKeyType="default"
        />
        <Pressable
          onPress={handleSend}
          disabled={text.trim().length === 0}
          style={({ pressed }) => [
            styles.sendBtn,
            {
              opacity: text.trim().length === 0 ? 0.4 : pressed ? 0.8 : 1,
              backgroundColor: text.trim().length === 0 ? C.border : C.primary,
            },
          ]}
        >
          <Feather name="send" size={18} color="#fff" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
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
  listingBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.light.primary + "10",
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  listingBannerText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.primary,
  },
  messageList: {
    padding: 16,
    flexGrow: 1,
  },
  bubbleWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginBottom: 10,
  },
  bubbleWrapperOwn: {
    justifyContent: "flex-end",
    flexDirection: "row-reverse",
  },
  bubbleAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.light.primary + "20",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  bubbleAvatarText: {
    fontSize: 13,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: Colors.light.primary,
  },
  bubble: {
    maxWidth: "72%",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 4,
  },
  bubbleOwn: {
    backgroundColor: Colors.light.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: "#fff",
    borderBottomLeftRadius: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 22,
  },
  bubbleTextOwn: {
    color: "#fff",
    fontFamily: "Inter_400Regular",
  },
  bubbleTextOther: {
    color: "#1A1A1A",
    fontFamily: "Inter_400Regular",
  },
  bubbleTime: {
    fontSize: 10,
  },
  bubbleTimeOwn: {
    color: "rgba(255,255,255,0.7)",
    fontFamily: "Inter_400Regular",
  },
  bubbleTimeOther: {
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
  },
  emptyChat: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyChatIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyChatFlag: {
    fontSize: 40,
  },
  emptyChatName: {
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: "#333",
  },
  emptyChatPrompt: {
    fontSize: 13,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.light.backgroundTertiary,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#1A1A1A",
    maxHeight: 120,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
});
