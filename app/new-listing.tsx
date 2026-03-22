import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import {
  useMarketplace,
  type Category,
  type UserRole,
} from "@/context/MarketplaceContext";

const CATEGORIES: {
  key: Category;
  label: string;
  labelZh: string;
  icon: string;
}[] = [
  {
    key: "electronics",
    label: "Electronics",
    labelZh: "电子产品",
    icon: "smartphone",
  },
  { key: "relics", label: "Relics", labelZh: "文物古董", icon: "shield" },
  { key: "crafts", label: "Crafts", labelZh: "手工艺品", icon: "layers" },
  { key: "clothing", label: "Clothing", labelZh: "服装", icon: "tag" },
  { key: "furniture", label: "Furniture", labelZh: "家具", icon: "home" },
  { key: "tools", label: "Tools", labelZh: "工具设备", icon: "tool" },
  { key: "food", label: "Food", labelZh: "食品", icon: "coffee" },
  {
    key: "other",
    label: "Other",
    labelZh: "其他",
    icon: "more-horizontal",
  },
];

const CONDITIONS = [
  { key: "new", label: "全新", sublabel: "Neuf" },
  { key: "like-new", label: "接近全新", sublabel: "Comme neuf" },
  { key: "good", label: "良好", sublabel: "Bon état" },
  { key: "fair", label: "一般", sublabel: "État correct" },
];

const CURRENCIES = [
  { key: "USD", label: "USD ($)" },
  { key: "CNY", label: "CNY (¥)" },
  { key: "CDF", label: "CDF (FC)" },
  { key: "EUR", label: "EUR (€)" },
];

export default function NewListingScreen() {
  const { addListing, profile } = useMarketplace();
  const insets = useSafeAreaInsets();
  const C = Colors.light;

  const [title, setTitle] = useState("");
  const [titleZh, setTitleZh] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState<"USD" | "CDF" | "CNY">("USD");
  const [category, setCategory] = useState<Category>("electronics");
  const [condition, setCondition] = useState<
    "new" | "like-new" | "good" | "fair"
  >("good");
  const [negotiable, setNegotiable] = useState(false);
  const [location, setLocation] = useState(profile.location);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleSubmit = useCallback(async () => {
    if (!title.trim() || !price.trim() || !location.trim()) {
      Alert.alert(
        "信息不完整 / Informations incomplètes",
        "请填写标题、价格和位置 · Veuillez remplir le titre, le prix et la localisation",
      );
      return;
    }

    const priceNum = parseFloat(price.replace(/[^0-9.]/g, ""));
    if (isNaN(priceNum) || priceNum <= 0) {
      Alert.alert(
        "价格无效 / Prix invalide",
        "请输入有效价格 · Veuillez entrer un prix valide",
      );
      return;
    }

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsSubmitting(true);

    addListing({
      title: title.trim(),
      titleZh: titleZh.trim() || undefined,
      description: description.trim(),
      price: priceNum,
      currency,
      category,
      condition,
      negotiable,
      location: location.trim(),
      sellerName: profile.name,
      sellerRole: profile.role,
      images: [],
    });

    setTimeout(() => {
      setIsSubmitting(false);
      router.back();
    }, 500);
  }, [
    title,
    titleZh,
    description,
    price,
    currency,
    category,
    condition,
    negotiable,
    location,
    addListing,
    profile,
  ]);

  const SectionLabel = ({
    label,
    sublabel,
  }: {
    label: string;
    sublabel: string;
  }) => (
    <View style={styles.sectionLabel}>
      <Text style={styles.sectionTitle}>{label}</Text>
      <Text style={styles.sectionSublabel}>{sublabel}</Text>
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
    >
      {/* Seller Role Banner */}
      <View
        style={[
          styles.roleBanner,
          {
            backgroundColor:
              profile.role === "chinese" ? C.primary + "12" : "#2D7D4612",
          },
        ]}
      >
        <Text
          style={[
            styles.roleBannerText,
            { color: profile.role === "chinese" ? C.primary : "#2D7D46" },
          ]}
        >
          {profile.role === "chinese"
            ? "🇨🇳 中国卖家 · Vous publiez en tant que vendeur Chinois"
            : "🇨🇩 刚果卖家 · Vous publiez en tant que vendeur Congolais"}
        </Text>
      </View>

      <View style={styles.form}>
        {/* Title */}
        <View style={styles.field}>
          <SectionLabel label="标题 *" sublabel="Titre (requis)" />
          <TextInput
            style={styles.input}
            placeholder="例如: iPhone 13 Pro / Masque Luba"
            placeholderTextColor={C.textTertiary}
            value={title}
            onChangeText={setTitle}
            maxLength={80}
          />
        </View>

        {/* Chinese Title */}
        <View style={styles.field}>
          <SectionLabel
            label="中文标题"
            sublabel="Titre en chinois (optionnel)"
          />
          <TextInput
            style={styles.input}
            placeholder="可选 · Optionnel"
            placeholderTextColor={C.textTertiary}
            value={titleZh}
            onChangeText={setTitleZh}
            maxLength={80}
          />
        </View>

        {/* Category */}
        <View style={styles.field}>
          <SectionLabel label="分类 *" sublabel="Catégorie" />
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat.key;
              return (
                <Pressable
                  key={cat.key}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setCategory(cat.key);
                  }}
                  style={[
                    styles.categoryBtn,
                    isSelected && {
                      borderColor: C.primary,
                      backgroundColor: C.primary + "10",
                    },
                  ]}
                >
                  <Feather
                    name={cat.icon as any}
                    size={18}
                    color={isSelected ? C.primary : C.textSecondary}
                  />
                  <Text
                    style={[
                      styles.categoryBtnZh,
                      { color: isSelected ? C.primary : "#333" },
                    ]}
                  >
                    {cat.labelZh}
                  </Text>
                  <Text
                    style={[
                      styles.categoryBtnLabel,
                      { color: isSelected ? C.primary : C.textTertiary },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Price + Currency */}
        <View style={styles.field}>
          <SectionLabel label="价格 *" sublabel="Prix (requis)" />
          <View style={styles.priceRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="0.00"
              placeholderTextColor={C.textTertiary}
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              maxLength={10}
            />
            <View style={styles.currencyPicker}>
              {CURRENCIES.map((cur) => (
                <Pressable
                  key={cur.key}
                  onPress={() => setCurrency(cur.key as any)}
                  style={[
                    styles.currencyBtn,
                    currency === cur.key && {
                      backgroundColor: C.primary,
                      borderColor: C.primary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.currencyBtnText,
                      currency === cur.key && { color: "#fff" },
                    ]}
                  >
                    {cur.key}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Negotiable */}
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              setNegotiable(!negotiable);
            }}
            style={styles.negotiableRow}
          >
            <View
              style={[
                styles.checkbox,
                negotiable && {
                  backgroundColor: C.primary,
                  borderColor: C.primary,
                },
              ]}
            >
              {negotiable && <Feather name="check" size={12} color="#fff" />}
            </View>
            <Text style={styles.negotiableText}>可议价 · Négociable</Text>
          </Pressable>
        </View>

        {/* Condition */}
        <View style={styles.field}>
          <SectionLabel label="状况 *" sublabel="Condition" />
          <View style={styles.conditionRow}>
            {CONDITIONS.map((cond) => {
              const isSelected = condition === cond.key;
              return (
                <Pressable
                  key={cond.key}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setCondition(cond.key as any);
                  }}
                  style={[
                    styles.conditionBtn,
                    isSelected && {
                      borderColor: C.primary,
                      backgroundColor: C.primary + "10",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.conditionBtnLabel,
                      { color: isSelected ? C.primary : "#333" },
                    ]}
                  >
                    {cond.label}
                  </Text>
                  <Text
                    style={[
                      styles.conditionBtnSublabel,
                      { color: isSelected ? C.primary : C.textTertiary },
                    ]}
                  >
                    {cond.sublabel}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Description */}
        <View style={styles.field}>
          <SectionLabel label="描述" sublabel="Description" />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="描述商品详情、品牌、规格等 · Décrivez votre article..."
            placeholderTextColor={C.textTertiary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            maxLength={500}
          />
          <Text style={styles.charCount}>{description.length}/500</Text>
        </View>

        {/* Location */}
        <View style={styles.field}>
          <SectionLabel label="位置 *" sublabel="Localisation" />
          <TextInput
            style={styles.input}
            placeholder="例如: Kinshasa, Gombe"
            placeholderTextColor={C.textTertiary}
            value={location}
            onChangeText={setLocation}
            maxLength={60}
          />
        </View>

        {/* Submit */}
        <Pressable
          onPress={handleSubmit}
          disabled={isSubmitting}
          style={({ pressed }) => [
            styles.submitBtn,
            { opacity: isSubmitting || pressed ? 0.8 : 1 },
          ]}
        >
          {isSubmitting ? (
            <Text style={styles.submitBtnText}>发布中 · Publication...</Text>
          ) : (
            <>
              <Feather name="upload" size={18} color="#fff" />
              <Text style={styles.submitBtnText}>
                发布商品 · Publier l'annonce
              </Text>
            </>
          )}
        </Pressable>

        <View style={{ height: bottomPad + 40 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  roleBanner: {
    padding: 14,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
  },
  roleBannerText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
    lineHeight: 20,
  },
  form: {
    padding: 16,
    gap: 20,
  },
  sectionLabel: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    color: "#1A1A1A",
  },
  sectionSublabel: {
    fontSize: 11,
    color: Colors.light.textTertiary,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  field: {
    gap: 0,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#1A1A1A",
    borderWidth: 1.5,
    borderColor: Colors.light.border,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  charCount: {
    fontSize: 11,
    color: Colors.light.textTertiary,
    textAlign: "right",
    marginTop: 4,
    fontFamily: "Inter_400Regular",
  },
  priceRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  currencyPicker: {
    flexDirection: "row",
    gap: 6,
  },
  currencyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    backgroundColor: "#fff",
  },
  currencyBtnText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
  },
  negotiableRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.light.border,
    alignItems: "center",
    justifyContent: "center",
  },
  negotiableText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryBtn: {
    width: "22%",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    backgroundColor: "#fff",
    gap: 4,
  },
  categoryBtnZh: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    textAlign: "center",
  },
  categoryBtnLabel: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  conditionRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  conditionBtn: {
    flex: 1,
    minWidth: "40%",
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    backgroundColor: "#fff",
    gap: 3,
  },
  conditionBtnLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
  },
  conditionBtnSublabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.light.primary,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 8,
    shadowColor: Colors.light.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
});
