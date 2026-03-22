import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Colors from "@/constants/colors";
import type { Category } from "@/context/MarketplaceContext";

interface FilterItem {
  key: Category | "all";
  label: string;
  labelZh: string;
  icon: string;
  color: string;
}

const FILTERS: FilterItem[] = [
  { key: "all", label: "All", labelZh: "全部", icon: "grid", color: "#374151" },
  { key: "relics", label: "Relics", labelZh: "文物", icon: "shield", color: "#B45309" },
  { key: "crafts", label: "Crafts", labelZh: "工艺品", icon: "layers", color: "#BE185D" },
  { key: "electronics", label: "Electronics", labelZh: "电子", icon: "smartphone", color: "#2563EB" },
  { key: "clothing", label: "Clothing", labelZh: "服装", icon: "tag", color: "#7C3AED" },
  { key: "furniture", label: "Furniture", labelZh: "家具", icon: "home", color: "#92400E" },
  { key: "tools", label: "Tools", labelZh: "工具", icon: "tool", color: "#065F46" },
  { key: "food", label: "Food", labelZh: "食品", icon: "coffee", color: "#15803D" },
  { key: "other", label: "Other", labelZh: "其他", icon: "more-horizontal", color: "#6B7280" },
];

interface CategoryFilterProps {
  selected: Category | "all";
  onSelect: (cat: Category | "all") => void;
}

export function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  const C = Colors.light;

  const handleSelect = useCallback(
    async (key: Category | "all") => {
      await Haptics.selectionAsync();
      onSelect(key);
    },
    [onSelect]
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {FILTERS.map((filter) => {
        const isSelected = selected === filter.key;
        return (
          <Pressable
            key={filter.key}
            onPress={() => handleSelect(filter.key)}
            style={({ pressed }) => [
              styles.pill,
              isSelected && { backgroundColor: filter.color, borderColor: filter.color },
              !isSelected && { backgroundColor: "#fff", borderColor: C.border },
              { opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Feather
              name={filter.icon as any}
              size={14}
              color={isSelected ? "#fff" : filter.color}
            />
            <View style={styles.pillLabels}>
              <Text
                style={[
                  styles.pillLabelZh,
                  { color: isSelected ? "rgba(255,255,255,0.9)" : filter.color },
                ]}
              >
                {filter.labelZh}
              </Text>
              <Text
                style={[
                  styles.pillLabel,
                  { color: isSelected ? "rgba(255,255,255,0.8)" : C.textSecondary },
                ]}
              >
                {filter.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    flexDirection: "row",
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  pillLabels: {
    alignItems: "flex-start",
  },
  pillLabelZh: {
    fontSize: 13,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    lineHeight: 16,
  },
  pillLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    lineHeight: 12,
  },
});
