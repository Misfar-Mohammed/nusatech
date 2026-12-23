"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Lang = "en" | "id";

const DICT = {
  en: {
    shop: "Shop",
    categories: "Categories",
    compare: "Compare",
    finder: "Phone Finder",
    orders: "Orders",
    signIn: "Sign In",
    account: "Account",
    searchPlaceholder: "Search phones, earbuds...",
    deals: "Deals of the Day",
    viewAll: "View All",
    featuredDeal: "Featured Deal",
    shopNow: "Shop Now",
    smartphones: "Smartphones",
    accessoriesTitle: "Audio, Wearables & Power",
    addToCart: "Add to Cart",
    outOfStock: "Out of Stock",
    recentlyViewed: "Recently Viewed",
  },
  id: {
    shop: "Belanja",
    categories: "Kategori",
    compare: "Bandingkan",
    finder: "Cari HP",
    orders: "Pesanan",
    signIn: "Masuk",
    account: "Akun",
    searchPlaceholder: "Cari HP, earbuds...",
    deals: "Promo Hari Ini",
    viewAll: "Lihat Semua",
    featuredDeal: "Pilihan Utama",
    shopNow: "Beli Sekarang",
    smartphones: "Smartphone",
    accessoriesTitle: "Audio, Wearable & Daya",
    addToCart: "Tambah ke Keranjang",
    outOfStock: "Stok Habis",
    recentlyViewed: "Baru Dilihat",
  },
} as const;

type Dict = Record<keyof (typeof DICT)["en"], string>;

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Dict;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: DICT.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("nusatech_lang");
    if (saved === "id" || saved === "en") setLangState(saved);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("nusatech_lang", l);
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: DICT[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
