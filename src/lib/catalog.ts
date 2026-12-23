import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/types/database";

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    slug: "samsung-galaxy-a55",
    name: "Samsung Galaxy A55",
    brand: "Samsung",
    category: "phones",
    price_idr: 5799000,
    original_price_idr: 6299000,
    stock: 18,
    short_description: '6.6" Super AMOLED 120Hz, 50MP OIS camera, metal frame.',
    description:
      "Built for daily work and photography with a crisp 120Hz Super AMOLED display, IP67 water resistance, and a 5000 mAh battery that lasts all day.",
    specs: {
      display: '6.6" FHD+ Super AMOLED 120Hz',
      chipset: "Exynos 1480",
      camera: "50MP OIS + 12MP + 5MP",
      battery: "5000 mAh, 25W",
    },
    colors: [
      { name: "Awesome Navy", hex: "#1E293B" },
      { name: "Awesome Iceblue", hex: "#BFDBFE" },
      { name: "Awesome Lilac", hex: "#DDD6FE" },
    ],
    storages: ["128GB", "256GB"],
    image_url:
      "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=900&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=900&q=80",
    ],
    is_featured: true,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    slug: "vivo-v30",
    name: "vivo V30",
    brand: "vivo",
    category: "phones",
    price_idr: 5999000,
    original_price_idr: 6499000,
    stock: 12,
    short_description: "Slim portrait phone with Aura Light and 80W FlashCharge.",
    description:
      "Thin 7.45mm body with a studio-grade Aura Light rear ring, 50MP autofocus selfie camera, and 80W fast charging.",
    specs: {
      display: '6.78" AMOLED 120Hz',
      chipset: "Snapdragon 7 Gen 3",
      camera: "50MP OIS + 50MP Ultrawide",
      battery: "5000 mAh, 80W",
    },
    colors: [
      { name: "Equatorial Green", hex: "#115E59" },
      { name: "Volcanic Black", hex: "#18181B" },
    ],
    storages: ["256GB", "512GB"],
    image_url:
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    slug: "iphone-13",
    name: "iPhone 13",
    brand: "Apple",
    category: "phones",
    price_idr: 8999000,
    original_price_idr: 9999000,
    stock: 9,
    short_description: "A15 Bionic chip, dual 12MP camera, Super Retina XDR.",
    description:
      "Reliable everyday flagship with Cinematic Mode video, Ceramic Shield front, and long-term iOS updates.",
    specs: {
      display: '6.1" Super Retina XDR OLED',
      chipset: "Apple A15 Bionic",
      camera: "Dual 12MP OIS",
      battery: "3240 mAh, MagSafe",
    },
    colors: [
      { name: "Midnight", hex: "#14171F" },
      { name: "Starlight", hex: "#F5F5F4" },
      { name: "Product Red", hex: "#DC2626" },
    ],
    storages: ["128GB", "256GB"],
    image_url:
      "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?auto=format&fit=crop&w=900&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?auto=format&fit=crop&w=900&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    slug: "samsung-galaxy-a15",
    name: "Samsung Galaxy A15",
    brand: "Samsung",
    category: "phones",
    price_idr: 3299000,
    original_price_idr: 3599000,
    stock: 25,
    short_description: "90Hz Super AMOLED display, 50MP main camera, 5000 mAh.",
    description:
      "Great value phone for students and everyday messaging, with a bright AMOLED screen and 3.5mm headphone jack.",
    specs: {
      display: '6.5" FHD+ Super AMOLED 90Hz',
      chipset: "Helio G99",
      camera: "50MP + 5MP + 2MP",
      battery: "5000 mAh, 25W",
    },
    colors: [
      { name: "Blue Black", hex: "#1E293B" },
      { name: "Light Blue", hex: "#93C5FD" },
      { name: "Yellow", hex: "#FDE047" },
    ],
    storages: ["128GB", "256GB"],
    image_url:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    slug: "galaxy-fit-3",
    name: "Galaxy Fit 3",
    brand: "Samsung",
    category: "wearables",
    price_idr: 899000,
    original_price_idr: null,
    stock: 30,
    short_description: '1.6" AMOLED fitness band, up to 13 days battery.',
    description:
      "Lightweight aluminum fitness tracker with 100+ workout modes, sleep tracking, and 5ATM water resistance.",
    specs: {
      display: '1.6" AMOLED',
      battery: "Up to 13 days",
      water_resistance: "5ATM + IP68",
    },
    colors: [
      { name: "Dark Gray", hex: "#374151" },
      { name: "Silver", hex: "#E5E7EB" },
      { name: "Pink Gold", hex: "#FBCFE8" },
    ],
    storages: ["Standard"],
    image_url:
      "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=900&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=900&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    slug: "nusa-buds-pro",
    name: "Nusa Buds Pro",
    brand: "NusaTech",
    category: "audio",
    price_idr: 649000,
    original_price_idr: 799000,
    stock: 40,
    short_description: "Active noise cancelling earbuds with 30-hour USB-C case.",
    description:
      "Clear voice calls for noisy commutes, hybrid ANC, low-latency mode, and comfortable silicone ear tips.",
    specs: {
      driver: "11mm Dynamic",
      anc: "Hybrid 42dB ANC",
      battery: "7h + 23h case",
    },
    colors: [
      { name: "Nusa Orange", hex: "#F26A10" },
      { name: "Matte Ink", hex: "#14171F" },
      { name: "Warm White", hex: "#F5F5F4" },
    ],
    storages: ["Standard"],
    image_url:
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    slug: "anker-powercore-20k",
    name: "Anker PowerCore 20K",
    brand: "Anker",
    category: "power",
    price_idr: 599000,
    original_price_idr: null,
    stock: 22,
    short_description: "20,000 mAh USB-C PD 30W fast-charging power bank.",
    description:
      "Charges an iPhone or Galaxy up to 4 times, with dual USB-C/USB-A ports and airline-safe capacity.",
    specs: {
      capacity: "20,000 mAh",
      output: "30W USB-C PD",
      ports: "1x USB-C, 1x USB-A",
    },
    colors: [{ name: "Matte Black", hex: "#18181B" }],
    storages: ["20,000 mAh"],
    image_url:
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "11111111-1111-4111-8111-111111111108",
    slug: "watch-active-s",
    name: "Watch Active S",
    brand: "NusaTech",
    category: "wearables",
    price_idr: 1249000,
    original_price_idr: 1499000,
    stock: 15,
    short_description: "AMOLED smartwatch with GPS, Bluetooth calling, 10-day battery.",
    description:
      "Clean circular smartwatch with built-in GPS for running, heart-rate and SpO2 sensors, and quick-release straps.",
    specs: {
      display: '1.43" AMOLED',
      gps: "Built-in GPS",
      battery: "Up to 10 days",
    },
    colors: [
      { name: "Graphite", hex: "#1F2937" },
      { name: "Sand", hex: "#D6D3D1" },
    ],
    storages: ["44mm"],
    image_url:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

export async function getActiveProducts(): Promise<Product[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) {
      return FALLBACK_PRODUCTS;
    }
    return data as Product[];
  } catch {
    return FALLBACK_PRODUCTS;
  }
}
