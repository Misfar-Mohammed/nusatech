import { Suspense } from "react";
import { getActiveProducts } from "@/lib/catalog";
import { ShopCatalog } from "@/components/ShopCatalog";

interface ShopPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const [{ category }, products] = await Promise.all([searchParams, getActiveProducts()]);

  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12">Loading shop...</div>}>
      <ShopCatalog products={products} initialCategory={category || "all"} />
    </Suspense>
  );
}
