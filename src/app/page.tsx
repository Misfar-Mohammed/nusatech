import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Smartphone,
  Headphones,
  Watch,
  BatteryCharging,
  GitCompare,
  Sparkles,
} from "lucide-react";
import { getActiveProducts } from "@/lib/catalog";
import { formatIDR, CATEGORY_LABELS } from "@/lib/format";
import { QuickAddButton } from "@/components/QuickAddButton";
import { RecentlyViewedStrip } from "@/components/RecentlyViewedStrip";

export default async function HomePage() {
  const products = await getActiveProducts();
  const featured = products.find((p) => p.is_featured) ?? products[0];
  const deals = products.filter((p) => p.original_price_idr && p.id !== featured?.id).slice(0, 4);
  const phones = products.filter((p) => p.category === "phones" && p.id !== featured?.id);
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
      {/* Vibrant Orange Hero Banner (inspired by reference screenshot) */}
      {featured && (
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#F26A10] to-[#C2500A] p-6 text-white shadow-sm sm:p-10 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Featured Deal
            </span>
            <h1 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-5xl">
              {featured.name}
            </h1>
            <p className="mt-3 max-w-xl text-base text-white/90">
              {featured.short_description} Official Indonesian unit with 1-year warranty.
            </p>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-bold text-white sm:text-3xl">
                {formatIDR(featured.price_idr)}
              </span>
              {featured.original_price_idr && (
                <span className="text-base text-white/75 line-through">
                  {formatIDR(featured.original_price_idr)}
                </span>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/products/${featured.slug}`}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-[var(--nusa-orange-dark)] shadow-xs transition-colors hover:bg-[#FFF3E9]"
              >
                <span>Shop Now</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/finder"
                className="inline-flex min-h-[48px] items-center rounded-xl border border-white/40 bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                Phone Finder
              </Link>
            </div>
          </div>

          <div className="mt-6 flex justify-center lg:col-span-5 lg:mt-0">
            <div className="relative aspect-[4/3] w-full max-w-md overflow-hidden rounded-2xl bg-white p-2 shadow-md">
              <Image
                src={featured.image_url}
                alt={featured.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="rounded-xl object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* Circular Category Icons Row (matching reference screenshot) */}
      <section className="mt-8" aria-labelledby="categories-heading">
        <div className="flex items-center justify-between">
          <h2 id="categories-heading" className="text-lg font-bold text-[var(--nusa-ink)] sm:text-xl">
            Categories
          </h2>
          <Link
            href="/categories"
            className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-[var(--nusa-orange-dark)] hover:underline"
          >
            View All <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-5 gap-2 sm:gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.slug}
                href={cat.href}
                className="group flex flex-col items-center gap-2 rounded-2xl border border-[#EAECEF] bg-white p-3 text-center transition-colors hover:border-[var(--nusa-orange)] sm:p-4"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)] transition-colors group-hover:bg-[var(--nusa-orange)] group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-[var(--nusa-ink)] sm:text-sm">
                  {cat.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Deals of the Day */}
      <section className="mt-10" aria-labelledby="deals-heading">
        <div className="flex items-center justify-between">
          <h2 id="deals-heading" className="text-lg font-bold text-[var(--nusa-ink)] sm:text-xl">
            Deals of the Day
          </h2>
          <Link
            href="/shop"
            className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-[var(--nusa-orange-dark)] hover:underline"
          >
            View All <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {deals.map((item) => {
            const discountPct = item.original_price_idr
              ? Math.round(
                  ((item.original_price_idr - item.price_idr) / item.original_price_idr) * 100
                )
              : 0;
            return (
              <Link
                key={item.id}
                href={`/products/${item.slug}`}
                className="group flex flex-col rounded-2xl border border-[#EAECEF] bg-white p-3 transition-shadow hover:shadow-md sm:p-4"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F7F8FA]">
                  {discountPct > 0 && (
                    <span className="absolute left-2.5 top-2.5 z-10 rounded-md bg-[var(--nusa-orange)] px-2 py-0.5 text-[11px] font-bold text-white">
                      {discountPct}% OFF
                    </span>
                  )}
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-3 flex flex-1 flex-col justify-between">
                  <div>
                    <div className="text-xs font-medium text-[var(--nusa-muted)]">{item.brand}</div>
                    <h3 className="mt-0.5 line-clamp-1 text-sm font-bold text-[var(--nusa-ink)] sm:text-base">
                      {item.name}
                    </h3>
                  </div>
                  <div className="mt-2.5 flex items-end justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-[var(--nusa-ink)] sm:text-base">
                        {formatIDR(item.price_idr)}
                      </div>
                      {item.original_price_idr && (
                        <div className="text-xs text-[var(--nusa-muted)] line-through">
                          {formatIDR(item.original_price_idr)}
                        </div>
                      )}
                    </div>
                    <QuickAddButton product={item} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Smartphones Grid */}
      <section className="mt-12" aria-labelledby="phones-heading">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="phones-heading" className="text-lg font-bold text-[var(--nusa-ink)] sm:text-xl">
              Smartphones
            </h2>
            <p className="text-xs text-[var(--nusa-muted)] sm:text-sm">
              Ready to ship across Indonesia
            </p>
          </div>
          <Link
            href="/shop?category=phones"
            className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-[var(--nusa-orange-dark)] hover:underline"
          >
            See all phones <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {phones.map((phone) => (
            <Link
              key={phone.id}
              href={`/products/${phone.slug}`}
              className="group flex flex-col rounded-2xl border border-[#EAECEF] bg-white p-3 transition-shadow hover:shadow-md sm:p-4"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F7F8FA]">
                <Image
                  src={phone.image_url}
                  alt={phone.name}
                  fill
                  sizes="(max-width: 640px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-3 flex flex-1 flex-col justify-between">
                <div>
                  <div className="text-xs font-medium text-[var(--nusa-muted)]">{phone.brand}</div>
                  <h3 className="mt-0.5 text-sm font-bold text-[var(--nusa-ink)] sm:text-base">
                    {phone.name}
                  </h3>
                  <p className="mt-1 hidden line-clamp-2 text-xs text-[var(--nusa-muted)] sm:block">
                    {phone.short_description}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--nusa-ink)] sm:text-base">
                    {formatIDR(phone.price_idr)}
                  </span>
                  <span className="rounded-md bg-[var(--nusa-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--nusa-orange-dark)]">
                    {phone.stock} left
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Audio, Wearables & Accessories */}
      <section className="mt-12" aria-labelledby="accessories-heading">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="accessories-heading" className="text-lg font-bold text-[var(--nusa-ink)] sm:text-xl">
              Audio, Wearables &amp; Power
            </h2>
            <p className="text-xs text-[var(--nusa-muted)] sm:text-sm">
              Tested to pair cleanly with Android and iPhone
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-[var(--nusa-orange-dark)] hover:underline"
          >
            Full catalog <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {accessories.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="group flex flex-col rounded-2xl border border-[#EAECEF] bg-white p-3 transition-shadow hover:shadow-md sm:p-4"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F7F8FA]">
                <Image
                  src={item.image_url}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-3 flex flex-1 flex-col justify-between">
                <div>
                  <div className="text-xs font-medium text-[var(--nusa-muted)]">
                    {CATEGORY_LABELS[item.category] ?? item.category}
                  </div>
                  <h3 className="mt-0.5 line-clamp-1 text-sm font-bold text-[var(--nusa-ink)] sm:text-base">
                    {item.name}
                  </h3>
                </div>
                <div className="mt-2.5 flex items-end justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-[var(--nusa-ink)] sm:text-base">
                      {formatIDR(item.price_idr)}
                    </span>
                    {item.original_price_idr && (
                      <span className="ml-1.5 text-xs text-[var(--nusa-muted)] line-through">
                        {formatIDR(item.original_price_idr)}
                      </span>
                    )}
                  </div>
                  <QuickAddButton product={item} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <RecentlyViewedStrip products={products} />
    </div>
  );
}
