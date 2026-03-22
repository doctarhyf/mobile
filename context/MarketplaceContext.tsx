import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Category =
  | "electronics"
  | "clothing"
  | "furniture"
  | "tools"
  | "relics"
  | "crafts"
  | "food"
  | "other";

export type UserRole = "chinese" | "congolese";

export interface Listing {
  id: string;
  title: string;
  titleZh?: string;
  description: string;
  descriptionZh?: string;
  price: number;
  currency: "USD" | "CDF" | "CNY";
  category: Category;
  sellerName: string;
  sellerRole: UserRole;
  images: string[];
  location: string;
  createdAt: number;
  isFavorited?: boolean;
  condition?: "new" | "like-new" | "good" | "fair";
  negotiable?: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  createdAt: number;
}

export interface Conversation {
  id: string;
  listingId: string;
  listingTitle: string;
  otherPartyName: string;
  otherPartyRole: UserRole;
  lastMessage: string;
  lastMessageAt: number;
  messages: Message[];
  unread: number;
}

export interface UserProfile {
  id: string;
  name: string;
  nameZh?: string;
  role: UserRole;
  location: string;
  bio?: string;
  joinedAt: number;
  rating: number;
  reviewCount: number;
  listingCount: number;
}

interface MarketplaceContextType {
  listings: Listing[];
  favorites: string[];
  conversations: Conversation[];
  profile: UserProfile;
  addListing: (listing: Omit<Listing, "id" | "createdAt">) => void;
  toggleFavorite: (id: string) => void;
  deleteListing: (id: string) => void;
  sendMessage: (conversationId: string, text: string) => void;
  startConversation: (listing: Listing) => string;
  updateProfile: (updates: Partial<UserProfile>) => void;
  getListingsByCategory: (category: Category | "all") => Listing[];
  searchListings: (query: string) => Listing[];
}

const MarketplaceContext = createContext<MarketplaceContextType | null>(null);

const SAMPLE_LISTINGS: Listing[] = [
  {
    id: "1",
    title: "iPhone 13 Pro - Excellent Condition",
    titleZh: "iPhone 13 Pro - 品相极佳",
    description: "Used for 8 months, no scratches, comes with original box and charger.",
    descriptionZh: "使用8个月，无划痕，附原装盒子和充电器。",
    price: 450,
    currency: "USD",
    category: "electronics",
    sellerName: "Wei Zhang",
    sellerRole: "chinese",
    images: [],
    location: "Kinshasa, Gombe",
    createdAt: Date.now() - 86400000 * 2,
    condition: "like-new",
    negotiable: true,
  },
  {
    id: "2",
    title: "Antique Congolese Mask - Luba Tribe",
    titleZh: "刚果古董面具 - 鲁巴部落",
    description: "Authentic hand-carved Luba ceremonial mask, over 50 years old. Certificate of authenticity available.",
    descriptionZh: "正宗手工雕刻鲁巴仪式面具，50年以上历史，提供真品证书。",
    price: 280,
    currency: "USD",
    category: "relics",
    sellerName: "Kabila Mwamba",
    sellerRole: "congolese",
    images: [],
    location: "Lubumbashi",
    createdAt: Date.now() - 86400000 * 1,
    condition: "good",
    negotiable: false,
  },
  {
    id: "3",
    title: "Samsung Galaxy Tab S8",
    titleZh: "三星 Galaxy Tab S8",
    description: "Perfect for work and entertainment. Original accessories included. WiFi + Cellular version.",
    descriptionZh: "完美的工作娱乐设备，包含原装配件，WiFi+蜂窝版本。",
    price: 320,
    currency: "USD",
    category: "electronics",
    sellerName: "Li Mei Chen",
    sellerRole: "chinese",
    images: [],
    location: "Kinshasa, Limete",
    createdAt: Date.now() - 86400000 * 3,
    condition: "good",
    negotiable: true,
  },
  {
    id: "4",
    title: "Traditional Kuba Cloth - Royal Pattern",
    titleZh: "传统库巴布 - 皇家图案",
    description: "Hand-woven raffia cloth with traditional geometric Kuba kingdom patterns. Perfect for collectors.",
    descriptionZh: "手工编织棕榈布，带有传统几何库巴王国图案，完美的收藏品。",
    price: 150,
    currency: "USD",
    category: "crafts",
    sellerName: "Tshilombo Kasongo",
    sellerRole: "congolese",
    images: [],
    location: "Mbuji-Mayi",
    createdAt: Date.now() - 86400000 * 5,
    condition: "new",
    negotiable: false,
  },
  {
    id: "5",
    title: "Xiaomi Mi Electric Scooter",
    titleZh: "小米电动滑板车",
    description: "Used 6 months. Great condition, new tires. Perfect for short commutes in Kinshasa.",
    descriptionZh: "使用6个月，状态良好，新轮胎，非常适合金沙萨市内短途通勤。",
    price: 200,
    currency: "USD",
    category: "tools",
    sellerName: "Huang Wei",
    sellerRole: "chinese",
    images: [],
    location: "Kinshasa, Ngaliema",
    createdAt: Date.now() - 86400000 * 4,
    condition: "good",
    negotiable: true,
  },
  {
    id: "6",
    title: "Congolese Okapi Wood Sculpture",
    titleZh: "刚果霍加狓木雕",
    description: "Beautifully carved hardwood Okapi sculpture by master craftsman from Ituri Forest region.",
    descriptionZh: "由伊图里森林地区工艺大师精心雕刻的硬木霍加狓雕像。",
    price: 95,
    currency: "USD",
    category: "relics",
    sellerName: "Mbeki Diallo",
    sellerRole: "congolese",
    images: [],
    location: "Kisangani",
    createdAt: Date.now() - 86400000 * 6,
    condition: "new",
    negotiable: true,
  },
  {
    id: "7",
    title: "DJI Mini 3 Drone",
    titleZh: "DJI Mini 3 无人机",
    description: "Barely used drone, 3 batteries included. Perfect aerial photography over Congo's landscapes.",
    descriptionZh: "几乎全新的无人机，含3块电池，非常适合拍摄刚果美景。",
    price: 380,
    currency: "USD",
    category: "electronics",
    sellerName: "Zhou Fang",
    sellerRole: "chinese",
    images: [],
    location: "Kinshasa",
    createdAt: Date.now() - 86400000 * 7,
    condition: "like-new",
    negotiable: false,
  },
  {
    id: "8",
    title: "Vintage Katanga Cross - Copper",
    titleZh: "卡坦加铜质十字架古董",
    description: "Authentic Katanga copper cross currency from colonial era. Rare collector's item with provenance.",
    descriptionZh: "殖民时代的卡坦加铜十字架货币，稀有藏品，有来历证明。",
    price: 500,
    currency: "USD",
    category: "relics",
    sellerName: "Ngombe Pascal",
    sellerRole: "congolese",
    images: [],
    location: "Lubumbashi",
    createdAt: Date.now() - 86400000 * 8,
    condition: "good",
    negotiable: true,
  },
];

const INITIAL_PROFILE: UserProfile = {
  id: "user_1",
  name: "Wang Fang",
  nameZh: "王芳",
  role: "chinese",
  location: "Kinshasa, DRC",
  bio: "Living in Kinshasa for 3 years. Looking to sell quality goods and find unique Congolese treasures.",
  joinedAt: Date.now() - 86400000 * 90,
  rating: 4.8,
  reviewCount: 23,
  listingCount: 7,
};

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [listings, setListings] = useState<Listing[]>(SAMPLE_LISTINGS);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: "conv_1",
      listingId: "2",
      listingTitle: "Antique Congolese Mask",
      otherPartyName: "Kabila Mwamba",
      otherPartyRole: "congolese",
      lastMessage: "Is this still available?",
      lastMessageAt: Date.now() - 3600000,
      unread: 1,
      messages: [
        {
          id: "m1",
          senderId: "user_1",
          text: "Hello! Is this mask still available?",
          createdAt: Date.now() - 7200000,
        },
        {
          id: "m2",
          senderId: "kabila",
          text: "Yes it is! Are you interested?",
          createdAt: Date.now() - 3600000,
        },
      ],
    },
  ]);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [storedListings, storedFavs, storedConvs, storedProfile] =
        await Promise.all([
          AsyncStorage.getItem("listings"),
          AsyncStorage.getItem("favorites"),
          AsyncStorage.getItem("conversations"),
          AsyncStorage.getItem("profile"),
        ]);

      if (storedListings) {
        const parsed = JSON.parse(storedListings) as Listing[];
        if (parsed.length > 0) setListings(parsed);
      }
      if (storedFavs) setFavorites(JSON.parse(storedFavs) as string[]);
      if (storedConvs) {
        const parsed = JSON.parse(storedConvs) as Conversation[];
        if (parsed.length > 0) setConversations(parsed);
      }
      if (storedProfile) setProfile(JSON.parse(storedProfile) as UserProfile);
    } catch (e) {
      // ignore
    }
  };

  const persistListings = useCallback(async (data: Listing[]) => {
    await AsyncStorage.setItem("listings", JSON.stringify(data));
  }, []);

  const persistFavorites = useCallback(async (data: string[]) => {
    await AsyncStorage.setItem("favorites", JSON.stringify(data));
  }, []);

  const persistConversations = useCallback(async (data: Conversation[]) => {
    await AsyncStorage.setItem("conversations", JSON.stringify(data));
  }, []);

  const addListing = useCallback(
    (listing: Omit<Listing, "id" | "createdAt">) => {
      const newListing: Listing = {
        ...listing,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
        createdAt: Date.now(),
      };
      setListings((prev) => {
        const updated = [newListing, ...prev];
        persistListings(updated);
        return updated;
      });
    },
    [persistListings]
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      setFavorites((prev) => {
        const updated = prev.includes(id)
          ? prev.filter((f) => f !== id)
          : [...prev, id];
        persistFavorites(updated);
        return updated;
      });
    },
    [persistFavorites]
  );

  const deleteListing = useCallback(
    (id: string) => {
      setListings((prev) => {
        const updated = prev.filter((l) => l.id !== id);
        persistListings(updated);
        return updated;
      });
    },
    [persistListings]
  );

  const sendMessage = useCallback(
    (conversationId: string, text: string) => {
      const msg: Message = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
        senderId: "user_1",
        text,
        createdAt: Date.now(),
      };
      setConversations((prev) => {
        const updated = prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                messages: [...c.messages, msg],
                lastMessage: text,
                lastMessageAt: Date.now(),
                unread: 0,
              }
            : c
        );
        persistConversations(updated);
        return updated;
      });
    },
    [persistConversations]
  );

  const startConversation = useCallback(
    (listing: Listing) => {
      const existing = conversations.find((c) => c.listingId === listing.id);
      if (existing) return existing.id;

      const newConv: Conversation = {
        id: "conv_" + Date.now().toString(),
        listingId: listing.id,
        listingTitle: listing.title,
        otherPartyName: listing.sellerName,
        otherPartyRole: listing.sellerRole,
        lastMessage: "",
        lastMessageAt: Date.now(),
        unread: 0,
        messages: [],
      };
      setConversations((prev) => {
        const updated = [newConv, ...prev];
        persistConversations(updated);
        return updated;
      });
      return newConv.id;
    },
    [conversations, persistConversations]
  );

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfile((prev) => {
      const updated = { ...prev, ...updates };
      AsyncStorage.setItem("profile", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getListingsByCategory = useCallback(
    (category: Category | "all") => {
      if (category === "all") return listings;
      return listings.filter((l) => l.category === category);
    },
    [listings]
  );

  const searchListings = useCallback(
    (query: string) => {
      const q = query.toLowerCase();
      return listings.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          (l.titleZh && l.titleZh.includes(query)) ||
          l.description.toLowerCase().includes(q) ||
          l.location.toLowerCase().includes(q) ||
          l.sellerName.toLowerCase().includes(q)
      );
    },
    [listings]
  );

  return (
    <MarketplaceContext.Provider
      value={{
        listings,
        favorites,
        conversations,
        profile,
        addListing,
        toggleFavorite,
        deleteListing,
        sendMessage,
        startConversation,
        updateProfile,
        getListingsByCategory,
        searchListings,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error("useMarketplace must be used inside MarketplaceProvider");
  return ctx;
}
