import Link from "next/link";
import { Smartphone, Headphones, Watch, BatteryCharging, ChevronRight } from "lucide-react";
import { getActiveProducts } from "@/lib/catalog";

export default async function CategoriesPage() {
  const products = await getActiveProducts();

  const categories = [
    {
      slug: "phones",
      name: "Smartphones",
      description: "Official Samsung, vivo, and Apple phones with 1-year warranty.",
      icon: Smartphone,
      count: products.filter((p) => p.category === "phones").length,
    },
    {
      slug: "audio",
      name: "Audio & Earbuds",
      description: "Noise-cancelling earbuds built for commuting and clear calls.",
      icon: Headphones,
      count: products.filter((p) => p.category === "audio").length,
    },
    {
      slug: "wearables",
      name: "Smartwatches & Bands",
      description: "AMOLED fitness trackers and GPS watches with multi-day battery.",
      icon: Watch,
      count: products.filter((p) => p.category === "wearables").length,
    },
    {
      slug: "power",
      name: "Power & Charging",
      description: "USB-C PD fast chargers and airline-safe power banks.",
      icon: BatteryCharging,
      count: products.filter((p) => p.category === "power").length,
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Categories</h1>
      <p className="mt-1.5 text-base text-[var(--nusa-muted)]">
        Pick a category to browse available items and compare prices.
      </p>

      <div className="mt-6 space-y-3">
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="flex min-h-[84px] items-center justify-between gap-4 rounded-2xl border border-[var(--nusa-border)] bg-white p-4 transition-colors hover:border-[var(--nusa-orange)] hover:bg-[var(--nusa-soft)]"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)]">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-[var(--nusa-ink)]">
                    {cat.name}
                    <span className="ml-2 text-sm font-normal text-[var(--nusa-muted)]">
                      ({cat.count})
                    </span>
                  </h2>
                  <p className="mt-0.5 text-sm text-[var(--nusa-muted)]">{cat.description}</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[var(--nusa-muted)]" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
