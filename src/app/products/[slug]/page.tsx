import { notFound } from "next/navigation";
import { getActiveProducts } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";
import { ProductDetailView } from "@/components/ProductDetailView";
import type { Review } from "@/types/database";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const products = await getActiveProducts();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  let reviews: (Review & { reviewer_name?: string })[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("reviews")
      .select("id, product_id, user_id, order_id, rating, comment, created_at, profiles(full_name)")
      .eq("product_id", product.id)
      .order("created_at", { ascending: false });

    if (data) {
      reviews = data.map((row: Record<string, unknown>) => {
        const prof = row.profiles as { full_name?: string } | null;
        return {
          id: String(row.id),
          product_id: String(row.product_id),
          user_id: String(row.user_id),
          order_id: String(row.order_id),
          rating: Number(row.rating),
          comment: String(row.comment),
          created_at: String(row.created_at),
          reviewer_name: prof?.full_name || "Verified Buyer",
        };
      });
    }
  } catch {
    // Reviews unavailable when DB is offline
  }

  return <ProductDetailView product={product} reviews={reviews} />;
}
