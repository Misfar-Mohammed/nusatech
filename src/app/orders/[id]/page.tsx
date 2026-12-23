import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OrderTrackingClient } from "@/components/OrderTrackingClient";
import { getActiveProducts } from "@/lib/catalog";
import type { Order, OrderItem } from "@/types/database";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/login?next=/orders/${id}`);

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order) notFound();

  const [{ data: items }, { data: reviews }, products] = await Promise.all([
    supabase.from("order_items").select("*").eq("order_id", id),
    supabase.from("reviews").select("product_id").eq("order_id", id).eq("user_id", user.id),
    getActiveProducts(),
  ]);

  const productMeta: Record<string, { slug: string; image_url: string; stock: number; price_idr: number }> = {};
  products.forEach((p) => {
    productMeta[p.id] = {
      slug: p.slug,
      image_url: p.image_url,
      stock: p.stock,
      price_idr: p.price_idr,
    };
  });

  return (
    <OrderTrackingClient
      initialOrder={order as Order}
      items={(items as OrderItem[]) ?? []}
      reviewedProductIds={(reviews ?? []).map((r) => r.product_id as string)}
      productMeta={productMeta}
    />
  );
}
