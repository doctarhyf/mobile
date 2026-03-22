import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ListingCard } from "@/components/ListingCard";
import Colors from "@/constants/colors";
import { useMarketplace } from "@/context/MarketplaceContext";

const QUICK_SEARCHES = [
  "iPhone", "面具 Mask", "Drone", "Kuba", "Samsung", "木雕 Sculpture",
  "Laptop", "铜器 Copper", "DJI",
];

export default function SearchScreen() {
  const { searchListings } = useMarketplace();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ReturnType<typeof searchListings>>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const insets = useSafeAreaInsets();
  const C = Colors.light;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const handleSearch = useCallback(
    (q: string) => {
      setQuery(q);
      if (q.trim().length > 0) {
        setResults(searchListings(q.trim()));
        setHasSearched(true);
      } else {
        setResults([]);
        setHasSearched(false);
      }
    },
    [searchListings]
  );

  const handleQuickSearch = useCallback(
    async (term: string) => {
      await Haptics.selectionAsync();
      handleSearch(term);
    },
    [handleSearch]
  );

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: bottomPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>搜索 / Recherche</Text>
        <View style={styles.searchBar}>
          <Feather name="search" size={18} color={C.textTertiary} />
          <TextInput
            style={styles.input}
            placeholder="搜索商品、卖家、地点... / Chercher..."
            placeholderTextColor={C.textTertiary}
            value={query}
            onChangeText={handleSearch}
            returnKeyType="search"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable onPress={() => handleSearch("")} hitSlop={10}>
              <Feather name="x" size={18} color={C.textTertiary} />
            </Pressable>
          )}
        </View>
      </View>

      {!hasSearched ? (
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsTitle}>热门搜索 / Recherches populaires</Text>
          <View style={styles.tags}>
            {QUICK_SEARCHES.map((term) => (
              <Pressable
                key={term}
                onPress={() => handleQuickSearch(term)}
                style={({ pressed }) => [
                  styles.tag,
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Text style={styles.tagText}>{term}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.tipBox}>
            <Feather name="info" size={16} color={C.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.tipTitle}>搜索提示 / Tip de recherche</Text>
              <Text style={styles.tipText}>
                支持中文和法文搜索 · Recherchez en chinois ou en français
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsCount}>
                找到 {results.length} 件商品 · {results.length} résultats
              </Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="search" size={48} color={C.textTertiary} />
              <Text style={styles.emptyTitle}>无搜索结果</Text>
              <Text style={styles.emptySubtitle}>Aucun résultat pour "{query}"</Text>
              <Text style={styles.emptyHint}>试试其他关键词 / Essayez d'autres mots-clés</Text>
            </View>
          }
          renderItem={({ item }) => (
            <ListingCard listing={item} style={styles.listingCard} />
          )}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          contentInsetAdjustmentBehavior="automatic"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: Colors.light.background,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: "#1A1A1A",
    marginBottom: 14,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#1A1A1A",
    padding: 0,
  },
  suggestionsContainer: {
    padding: 16,
    gap: 20,
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    color: "#1A1A1A",
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  tipBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: Colors.light.primary + "10",
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.primary,
  },
  tipTitle: {
    fontSize: 13,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.primary,
    marginBottom: 2,
  },
  tipText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    lineHeight: 18,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  resultsHeader: {
    marginBottom: 12,
  },
  resultsCount: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  listingCard: {
    width: "100%",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 18,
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
    fontSize: 12,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
  },
});
