"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export async function validateCouponAction(code: string, subtotalIdr: number) {
  const clean = code.trim().toUpperCase();
  if (!clean) return { ok: false as const, error: "Enter a coupon code." };

  const supabase = await createClient();
  const { data: coupon, error } = await supabase
    .from("coupons")
    .select("*")
    .ilike("code", clean)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    return {
      ok: false as const,
      error: "Coupons aren't set up in the database yet. Run 0003_fix_grants_and_all.sql in Supabase.",
    };
  }
  if (!coupon) {
    return { ok: false as const, error: "Invalid or inactive coupon code." };
  }
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    return { ok: false as const, error: "This coupon has expired." };
  }
  if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
    return { ok: false as const, error: "Coupon usage limit reached." };
  }
  if (subtotalIdr < coupon.min_order_idr) {
    return {
      ok: false as const,
      error: `Minimum order is Rp ${new Intl.NumberFormat("id-ID").format(coupon.min_order_idr)}.`,
    };
  }

  const discountIdr =
    coupon.discount_type === "percent"
      ? Math.floor((subtotalIdr * coupon.discount_value) / 100)
      : Math.min(subtotalIdr, coupon.discount_value);

  return { ok: true as const, code: coupon.code as string, discountIdr };
}

export async function saveAddressAction(input: {
  label: string;
  recipientName: string;
  phone: string;
  addressLine: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "Sign in required" };

  const { data, error } = await supabase
    .from("saved_addresses")
    .insert({
      user_id: user.id,
      label: input.label.trim() || "Home",
      recipient_name: input.recipientName.trim(),
      phone: input.phone.trim(),
      address_line: input.addressLine.trim(),
    })
    .select()
    .single();

  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/checkout");
  return { ok: true as const, address: data };
}

export async function subscribeProductAlertAction(
  productId: string,
  alertType: "back_in_stock" | "price_drop",
  targetPriceIdr?: number
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "Please sign in to set alerts." };

  const { error } = await supabase.from("product_alerts").upsert(
    {
      user_id: user.id,
      product_id: productId,
      alert_type: alertType,
      target_price_idr: targetPriceIdr ?? null,
    },
    { onConflict: "user_id,product_id,alert_type" }
  );

  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

export async function submitReturnRequestAction(input: {
  orderId: string;
  reason: string;
  details: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "Sign in required" };

  const { error } = await supabase.from("return_requests").insert({
    order_id: input.orderId,
    user_id: user.id,
    reason: input.reason,
    details: input.details.trim(),
  });

  if (error) {
    return {
      ok: false as const,
      error: "Returns are only available within 14 days of delivery for your own orders.",
    };
  }
  revalidatePath(`/orders/${input.orderId}`);
  return { ok: true as const };
}

const tradeInSchema = z.object({
  deviceBrand: z.string().trim().min(2),
  deviceModel: z.string().trim().min(2),
  storage: z.string().trim().min(2),
  condition: z.enum(["like_new", "good", "fair"]),
  estimatedValueIdr: z.number().int().nonnegative(),
});

export async function submitTradeInAction(input: z.infer<typeof tradeInSchema>) {
  const parsed = tradeInSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Invalid trade-in details" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "Please sign in to submit a trade-in request." };

  const { data, error } = await supabase
    .from("trade_in_requests")
    .insert({
      user_id: user.id,
      device_brand: parsed.data.deviceBrand,
      device_model: parsed.data.deviceModel,
      storage: parsed.data.storage,
      condition: parsed.data.condition,
      estimated_value_idr: parsed.data.estimatedValueIdr,
    })
    .select()
    .single();

  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/trade-in");
  return { ok: true as const, request: data };
}

export async function submitSupportMessageAction(subject: string, message: string) {
  if (subject.trim().length < 3 || message.trim().length < 5) {
    return { ok: false as const, error: "Please enter a subject and message." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "Please sign in to message support." };

  const { data, error } = await supabase
    .from("support_messages")
    .insert({
      user_id: user.id,
      subject: subject.trim(),
      message: message.trim(),
    })
    .select()
    .single();

  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/support");
  return { ok: true as const, ticket: data };
}

export async function lookupWarrantyAction(orderNumber: string) {
  const clean = orderNumber.trim().toUpperCase();
  if (!clean) return { ok: false as const, error: "Enter an order number." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "Please sign in to look up your warranty." };

  const { data: order, error } = await supabase
    .from("orders")
    .select("id, order_number, status, created_at, updated_at, order_items(product_name, quantity)")
    .eq("order_number", clean)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !order) {
    return { ok: false as const, error: "Order not found in your account." };
  }

  return { ok: true as const, order };
}
