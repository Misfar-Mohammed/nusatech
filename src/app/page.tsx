import Link from "next/link";
import {
  ArrowRight,
  Smartphone,
  Headphones,
  Watch,
  BatteryCharging,
  GitCompare,
} from "lucide-react";
import { getActiveProducts } from "@/lib/catalog";
import { AnimatedHeroShowcase } from "@/components/AnimatedHeroShowcase";
import { AnimatedProductCard } from "@/components/AnimatedProductCard";
import { RecentlyViewedStrip } from "@/components/RecentlyViewedStrip";

export default async function HomePage() {
  const products = await getActiveProducts();
  const featuredList = products.filter((p) => p.category === "phones").slice(0, 4);
  const deals = products.filter((p) => p.original_price_idr).slice(0, 4);
  const phones = products.filter((p) => p.category === "phones");
  const accessories = products.filter((p) => p.category !== "phones");

  const categories = [
    { slug: "phones", label: "Phones", icon: Smartphone, href: "/shop?category=phones" },
    { slug: "audio", label: "Audio", icon: Headphones, href: "/shop?category=audio" },
    { slug: "wearables", label: "Wearables", icon: Watch, href: "/shop?category=wearables" },
    { slug: "power", label: "Power", icon: BatteryCharging, href: "/shop?category=power" },
    { slug: "compare", label: "Compare", icon: GitCompare, href: "/compare" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Interactive Animated Hero Showcase */}
      <AnimatedHeroShowcase items={featuredList} />

      {/* Circular Category Icons Row */}
      <section className="mt-8" aria-labelledby="categories-heading">
        <div className="flex items-center justify-between gap-3">
          <h2 id="categories-heading" className="text-lg font-bold text-[var(--nusa-ink)] sm:text-xl">
            Categories
          </h2>
          <Link
            href="/categories"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-[var(--nusa-orange-dark)] hover:underline"
          >
            View All <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1 snap-x sm:grid sm:grid-cols-5 sm:gap-4 sm:overflow-visible sm:pb-0">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.slug}
                href={cat.href}
                className="group flex min-w-[82px] shrink-0 snap-start flex-col items-center gap-2 rounded-2xl border border-[#EAECEF] bg-white px-2.5 py-3 text-center transition-all hover:-translate-y-0.5 hover:border-[var(--nusa-orange)] hover:shadow-sm sm:min-w-0 sm:p-4"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)] transition-colors group-hover:bg-[var(--nusa-orange)] group-hover:text-white sm:h-12 sm:w-12">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="whitespace-nowrap text-xs font-semibold text-[var(--nusa-ink)] sm:text-sm">
                  {cat.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Deals of the Day */}
      <section className="mt-10" aria-labelledby="deals-heading">
        <div className="flex items-center justify-between gap-3">
          <h2 id="deals-heading" className="text-lg font-bold text-[var(--nusa-ink)] sm:text-xl">
            Deals of the Day
          </h2>
          <Link
            href="/shop"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-[var(--nusa-orange-dark)] hover:underline"
          >
            View All <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {deals.map((item) => (
            <AnimatedProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>

      {/* Smartphones Grid */}
      <section className="mt-12" aria-labelledby="phones-heading">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 id="phones-heading" className="text-lg font-bold text-[var(--nusa-ink)] sm:text-xl">
              Smartphones
            </h2>
            <p className="text-xs text-[var(--nusa-muted)] sm:text-sm">
              Ready to ship across Indonesia
            </p>
          </div>
          <Link
            href="/shop?category=phones"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-[var(--nusa-orange-dark)] hover:underline"
          >
            View All <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {phones.map((phone) => (
            <AnimatedProductCard key={phone.id} product={phone} showStockBadge />
          ))}
        </div>
      </section>

      {/* Audio, Wearables & Accessories */}
      <section className="mt-12" aria-labelledby="accessories-heading">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 id="accessories-heading" className="text-lg font-bold text-[var(--nusa-ink)] sm:text-xl">
              Audio, Wearables &amp; Power
            </h2>
            <p className="text-xs text-[var(--nusa-muted)] sm:text-sm">
              Tested to pair cleanly with Android and iPhone
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-[var(--nusa-orange-dark)] hover:underline"
          >
            View All <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {accessories.map((item) => (
            <AnimatedProductCard key={item.id} product={item} showCategory />
          ))}
        </div>
      </section>

      <RecentlyViewedStrip products={products} />
    </div>
  );
}
