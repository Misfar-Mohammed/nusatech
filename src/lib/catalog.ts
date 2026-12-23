import { createClient as createPublicClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import type { Product } from "@/types/database";

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    slug: "samsung-galaxy-a55",
    name: "Samsung Galaxy A55 5G",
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
      "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: true,
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    slug: "vivo-v30",
    name: "vivo V30 5G",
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
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: "2026-01-02T00:00:00.000Z",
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
      "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: "2026-01-03T00:00:00.000Z",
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
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: "2026-01-04T00:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111109",
    slug: "xiaomi-redmi-note-13-pro",
    name: "Redmi Note 13 Pro 5G",
    brand: "Xiaomi",
    category: "phones",
    price_idr: 4399000,
    original_price_idr: 4799000,
    stock: 20,
    short_description: "200MP OIS camera, 1.5K 120Hz AMOLED, 67W turbo charge.",
    description:
      "Crisp 1.5K AMOLED display with Corning Gorilla Glass Victus and a 200MP OIS main camera built for sharp night shots.",
    specs: {
      display: '6.67" 1.5K AMOLED 120Hz',
      chipset: "Snapdragon 7s Gen 2",
      camera: "200MP OIS + 8MP + 2MP",
      battery: "5100 mAh, 67W",
    },
    colors: [
      { name: "Midnight Black", hex: "#14171F" },
      { name: "Aurora Purple", hex: "#A78BFA" },
      { name: "Ocean Teal", hex: "#0D9488" },
    ],
    storages: ["256GB", "512GB"],
    image_url:
      "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: "2026-01-05T00:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111110",
    slug: "oppo-reno-11-5g",
    name: "OPPO Reno 11 5G",
    brand: "OPPO",
    category: "phones",
    price_idr: 5499000,
    original_price_idr: 5999000,
    stock: 14,
    short_description: "32MP telephoto portrait lens, 67W SUPERVOOC, slim 3D curve.",
    description:
      "Natural-looking portrait photos with a dedicated 2x telephoto lens, ColorOS smoothness, and fast 67W charging.",
    specs: {
      display: '6.7" 3D Curved AMOLED 120Hz',
      chipset: "Dimensity 7050",
      camera: "50MP OIS + 32MP Telephoto + 8MP",
      battery: "5000 mAh, 67W",
    },
    colors: [
      { name: "Wave Green", hex: "#10B981" },
      { name: "Rock Grey", hex: "#4B5563" },
    ],
    storages: ["256GB"],
    image_url:
      "https://images.unsplash.com/photo-1605236453806-6ff36851218e?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1605236453806-6ff36851218e?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: "2026-01-06T00:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111111",
    slug: "iphone-15",
    name: "iPhone 15",
    brand: "Apple",
    category: "phones",
    price_idr: 11499000,
    original_price_idr: 12499000,
    stock: 7,
    short_description: "Dynamic Island, 48MP main camera, USB-C connector.",
    description:
      "Color-infused glass back, 48MP high-resolution photos with 2x optical-quality Telephoto, and universal USB-C charging.",
    specs: {
      display: '6.1" Super Retina XDR OLED',
      chipset: "Apple A16 Bionic",
      camera: "48MP + 12MP Ultrawide",
      battery: "3349 mAh, USB-C & MagSafe",
    },
    colors: [
      { name: "Black", hex: "#14171F" },
      { name: "Blue", hex: "#DBEAFE" },
      { name: "Pink", hex: "#FCE7F3" },
    ],
    storages: ["128GB", "256GB"],
    image_url:
      "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: "2026-01-07T00:00:00.000Z",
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
      "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: "2026-01-08T00:00:00.000Z",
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
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: "2026-01-09T00:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111112",
    slug: "nusa-studio-headphones",
    name: "Nusa Studio Wireless",
    brand: "NusaTech",
    category: "audio",
    price_idr: 1199000,
    original_price_idr: 1499000,
    stock: 16,
    short_description: "Over-ear ANC headphones, 45h battery, memory foam pads.",
    description:
      "Rich balanced sound for study and travel with multipoint Bluetooth, USB-C fast charge, and soft memory foam earcups.",
    specs: {
      driver: "40mm Custom",
      anc: "Adaptive ANC",
      battery: "Up to 45 hours",
    },
    colors: [
      { name: "Sunset Orange", hex: "#F26A10" },
      { name: "Matte Black", hex: "#14171F" },
    ],
    storages: ["Standard"],
    image_url:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: "2026-01-10T00:00:00.000Z",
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
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: "2026-01-11T00:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111113",
    slug: "anker-gan-65w-charger",
    name: "Anker 65W GaN Charger",
    brand: "Anker",
    category: "power",
    price_idr: 449000,
    original_price_idr: 549000,
    stock: 28,
    short_description: "Compact 3-port GaN wall charger for laptop & phone.",
    description:
      "Charge your phone, earbuds, and laptop from one pocket-sized Indonesian EU-plug wall adapter.",
    specs: {
      output: "65W Max PD",
      ports: "2x USB-C, 1x USB-A",
      plug: "Indonesia EU Plug",
    },
    colors: [
      { name: "Matte Black", hex: "#14171F" },
      { name: "White", hex: "#F5F5F4" },
    ],
    storages: ["65W"],
    image_url:
      "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: "2026-01-12T00:00:00.000Z",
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
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: "2026-01-13T00:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111114",
    slug: "nusa-magsafe-case-kit",
    name: "Nusa MagSafe Case & Ring",
    brand: "NusaTech",
    category: "accessories",
    price_idr: 249000,
    original_price_idr: 299000,
    stock: 35,
    short_description: "Shockproof clear magnetic case with aluminum kickstand.",
    description:
      "Anti-yellowing clear polycarbonate case with strong N52 magnets and a flat-folding desk stand.",
    specs: {
      material: "TPU + Polycarbonate",
      compatibility: "iPhone 13 / 15 / Galaxy A55",
    },
    colors: [
      { name: "Crystal Clear", hex: "#E5E7EB" },
      { name: "Smoked Ink", hex: "#1F2937" },
    ],
    storages: ["Universal"],
    image_url:
      "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
    ],
    is_featured: false,
    is_active: true,
    created_at: "2026-01-14T00:00:00.000Z",
  },
];

const fetchCachedProducts = unstable_cache(
  async (): Promise<Product[]> => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return FALLBACK_PRODUCTS;

    try {
      const supabase = createPublicClient(url, key, {
        auth: { persistSession: false },
      });
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: true });

      if (error || !data || data.length === 0) {
        return FALLBACK_PRODUCTS;
      }

      // Merge any new fallback items not yet seeded in DB so catalog stays rich
      const dbSlugs = new Set(data.map((d: Product) => d.slug));
      const extras = FALLBACK_PRODUCTS.filter((f) => !dbSlugs.has(f.slug));
      return [...(data as Product[]), ...extras];
    } catch {
      return FALLBACK_PRODUCTS;
    }
  },
  ["active-products-v2"],
  { revalidate: 60, tags: ["products"] }
);

export async function getActiveProducts(): Promise<Product[]> {
  return fetchCachedProducts();
}
