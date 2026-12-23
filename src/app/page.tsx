import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Smartphone, Headphones, Watch, BatteryCharging } from "lucide-react";
import { getActiveProducts } from "@/lib/catalog";
import { formatIDR, CATEGORY_LABELS } from "@/lib/format";

export default async function HomePage() {
  const products = await getActiveProducts();
  const featured = products.find((p) => p.is_featured) ?? products[0];
  const restPhones = products.filter((p) => p.category === "phones" && p.id !== featured?.id);
  const accessories = products.filter((p) => p.category !== "phones");

  const categories = [
    { slug: "phones", label: "Phones", icon: Smartphone, count: products.filter((p) => p.category === "phones").length },
    { slug: "audio", label: "Audio", icon: Headphones, count: products.filter((p) => p.category === "audio").length },
    { slug: "wearables", label: "Wearables", icon: Watch, count: products.filter((p) => p.category === "wearables").length },
    { slug: "power", label: "Power", icon: BatteryCharging, count: products.filter((p) => p.category === "power").length },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Editorial Hero: One Large Featured Phone */}
      {featured && (
        <section className="grid items-center gap-8 rounded-3xl border border-[var(--nusa-border)] bg-[var(--nusa-soft)] p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-[var(--nusa-orange-dark)]">
              Featured phone this week
            </p>
            <h1 className="mt-2 text-3xl font-bold leading-tight text-[var(--nusa-ink)] sm:text-5xl">
              {featured.name}
            </h1>
            <p className="mt-4 max-w-xl text-base text-[var(--nusa-muted)]">
              {featured.description}
            </p>

            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-bold text-[var(--nusa-ink)] sm:text-3xl">
                {formatIDR(featured.price_idr)}
              </span>
              {featured.original_price_idr && (
                <span className="text-base text-[var(--nusa-muted)] line-through">
                  {formatIDR(featured.original_price_idr)}
                </span>
              )}
              <span className="rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-[var(--nusa-ink)]">
                {featured.stock} in stock
              </span>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/products/${featured.slug}`}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-base font-semibold text-white transition-colors hover:bg-[#a64207]"
              >
                <span>View {featured.name}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/finder"
                className="inline-flex min-h-[48px] items-center rounded-xl border border-[var(--nusa-border)] bg-white px-6 text-base font-semibold text-[var(--nusa-ink)] transition-colors hover:border-[var(--nusa-ink)]"
              >
                Help me pick a phone
              </Link>
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white lg:col-span-5">
            <Image
              src={featured.image_url}
              alt={featured.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </section>
      )}

      {/* Category Strip */}
      <section className="mt-10" aria-labelledby="categories-heading">
        <div className="flex items-center justify-between">
          <h2 id="categories-heading" className="text-xl font-bold text-[var(--nusa-ink)]">
            Browse by category
          </h2>
          <Link
            href="/categories"
            className="inline-flex min-h-[48px] items-center gap-1 text-sm font-semibold text-[var(--nusa-orange-dark)] hover:underline"
          >
            All categories <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.slug}
                href={`/shop?category=${cat.slug}`}
                className="flex min-h-[72px] items-center gap-3 rounded-2xl border border-[var(--nusa-border)] bg-white p-4 transition-colors hover:border-[var(--nusa-orange)] hover:bg-[var(--nusa-soft)]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <div className="font-semibold text-[var(--nusa-ink)]">{cat.label}</div>
                  <div className="text-xs text-[var(--nusa-muted)]">{cat.count} items</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Editorial Asymmetric Section: Phones */}
      <section className="mt-14" aria-labelledby="phones-heading">
        <div className="flex items-end justify-between border-b border-[var(--nusa-border)] pb-3">
          <div>
            <h2 id="phones-heading" className="text-2xl font-bold text-[var(--nusa-ink)]">
              Phones ready to ship
            </h2>
            <p className="mt-1 text-sm text-[var(--nusa-muted)]">
              Official Indonesian units with 1-year warranty.
            </p>
          </div>
          <Link
            href="/compare"
            className="inline-flex min-h-[48px] items-center text-sm font-semibold text-[var(--nusa-orange-dark)] hover:underline"
          >
            Compare phones
          </Link>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {restPhones[0] && (
            <Link
              href={`/products/${restPhones[0].slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--nusa-border)] bg-white p-6 transition-colors hover:border-[var(--nusa-orange)] lg:col-span-6"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[var(--nusa-soft)]">
                <Image
                  src={restPhones[0].image_url}
                  alt={restPhones[0].name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="mt-5">
                <div className="text-sm font-medium text-[var(--nusa-muted)]">
                  {restPhones[0].brand}
                </div>
                <h3 className="mt-1 text-xl font-bold text-[var(--nusa-ink)]">
                  {restPhones[0].name}
                </h3>
                <p className="mt-1.5 text-sm text-[var(--nusa-muted)]">
                  {restPhones[0].short_description}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-lg font-bold text-[var(--nusa-ink)]">
                    {formatIDR(restPhones[0].price_idr)}
                  </span>
                  <span className="text-sm font-semibold text-[var(--nusa-orange-dark)]">
                    See details →
                  </span>
                </div>
              </div>
            </Link>
          )}

          <div className="flex flex-col gap-4 lg:col-span-6">
            {restPhones.slice(1).map((phone) => (
              <Link
                key={phone.id}
                href={`/products/${phone.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-[var(--nusa-border)] bg-white p-4 transition-colors hover:border-[var(--nusa-orange)]"
              >
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[var(--nusa-soft)]">
                  <Image
                    src={phone.image_url}
                    alt={phone.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-[var(--nusa-muted)]">{phone.brand}</div>
                  <h3 className="truncate text-lg font-bold text-[var(--nusa-ink)]">
                    {phone.name}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-sm text-[var(--nusa-muted)]">
                    {phone.short_description}
                  </p>
                  <div className="mt-2 font-bold text-[var(--nusa-ink)]">
                    {formatIDR(phone.price_idr)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Accessories Grid */}
      <section className="mt-14" aria-labelledby="accessories-heading">
        <div className="flex items-end justify-between border-b border-[var(--nusa-border)] pb-3">
          <div>
            <h2 id="accessories-heading" className="text-2xl font-bold text-[var(--nusa-ink)]">
              Audio, wearables &amp; power
            </h2>
            <p className="mt-1 text-sm text-[var(--nusa-muted)]">
              Everyday gear tested to pair cleanly with Android and iPhone.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex min-h-[48px] items-center text-sm font-semibold text-[var(--nusa-orange-dark)] hover:underline"
          >
            View full shop
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {accessories.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="group flex flex-col rounded-2xl border border-[var(--nusa-border)] bg-white p-4 transition-colors hover:border-[var(--nusa-orange)]"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[var(--nusa-soft)]">
                <Image
                  src={item.image_url}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-4 flex flex-1 flex-col justify-between">
                <div>
                  <div className="text-xs font-medium text-[var(--nusa-muted)]">
                    {CATEGORY_LABELS[item.category]}
                  </div>
                  <h3 className="mt-0.5 text-base font-bold text-[var(--nusa-ink)]">
                    {item.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-[var(--nusa-muted)]">
                    {item.short_description}
                  </p>
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-bold text-[var(--nusa-ink)]">
                    {formatIDR(item.price_idr)}
                  </span>
                  {item.original_price_idr && (
                    <span className="text-xs text-[var(--nusa-muted)] line-through">
                      {formatIDR(item.original_price_idr)}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
