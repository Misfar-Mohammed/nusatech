import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OrderTrackingClient } from "@/components/OrderTrackingClient";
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

  const [{ data: items }, { data: reviews }] = await Promise.all([
    supabase.from("order_items").select("*").eq("order_id", id),
    supabase.from("reviews").select("product_id").eq("order_id", id).eq("user_id", user.id),
  ]);

  return (
    <OrderTrackingClient
      initialOrder={order as Order}
      items={(items as OrderItem[]) ?? []}
      reviewedProductIds={(reviews ?? []).map((r) => r.product_id as string)}
    />
  );
}
