"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const placeOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name"),
  customerPhone: z.string().trim().min(8, "Please enter a valid phone number"),
  deliveryAddress: z.string().trim().min(10, "Please enter your full delivery address"),
  deliveryMethod: z.enum(["standard", "express", "pickup"]),
  paymentMethod: z.enum(["cod", "bank_transfer"]),
  idempotencyKey: z.string().trim().min(8),
  couponCode: z.string().trim().optional(),
  pickupBranch: z.string().trim().optional(),
  pickupSlot: z.string().trim().optional(),
  items: z
    .array(
      z.object({
        product_id: z.string().uuid(),
        selected_color: z.string(),
        selected_storage: z.string(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1, "Your cart is empty"),
});

export async function placeOrderAction(input: z.infer<typeof placeOrderSchema>) {
  const parsed = placeOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid order details" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, error: "Please sign in to place an order." };
  }

  // Try full 10-arg RPC (supports coupons & showroom pickup)
  let { data, error } = await supabase.rpc("place_order", {
    p_customer_name: parsed.data.customerName,
    p_customer_phone: parsed.data.customerPhone,
    p_delivery_address: parsed.data.deliveryAddress,
    p_delivery_method: parsed.data.deliveryMethod,
    p_payment_method: parsed.data.paymentMethod,
    p_idempotency_key: parsed.data.idempotencyKey,
    p_items: parsed.data.items,
    p_coupon_code: parsed.data.couponCode || null,
    p_pickup_branch: parsed.data.pickupBranch || null,
    p_pickup_slot: parsed.data.pickupSlot || null,
  });

  // Backwards-compatible fallback if database only has the initial 7-arg place_order RPC
  if (error && (error.code === "PGRST202" || error.message.includes("Could not find the function"))) {
    const legacyDelivery = parsed.data.deliveryMethod === "express" ? "express" : "standard";
    const fallback = await supabase.rpc("place_order", {
      p_customer_name: parsed.data.customerName,
      p_customer_phone: parsed.data.customerPhone,
      p_delivery_address: parsed.data.deliveryAddress,
      p_delivery_method: legacyDelivery,
      p_payment_method: parsed.data.paymentMethod,
      p_idempotency_key: parsed.data.idempotencyKey,
      p_items: parsed.data.items,
    });
    data = fallback.data;
    error = fallback.error;
  }

  if (error || !data) {
    return {
      ok: false as const,
      error:
        error?.code === "42501"
          ? "Database permission error. Please run supabase/migrations/0003_fix_grants_and_all.sql in Supabase SQL Editor."
          : error?.message || "Could not place order. Please check stock and try again.",
    };
  }

  revalidateTag("products", "max");
  revalidatePath("/orders");
  revalidatePath("/shop");
  revalidatePath("/");

  return { ok: true as const, orderId: data.id as string, orderNumber: data.order_number as string };
}

export async function cancelOrderAction(orderId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, error: "Authentication required" };
  }

  const { error } = await supabase.rpc("cancel_pending_order", {
    p_order_id: orderId,
  });

  if (error) {
    return { ok: false as const, error: error.message };
  }

  revalidateTag("products", "max");
  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/shop");
  revalidatePath("/");

  return { ok: true as const };
}

const reviewSchema = z.object({
  productId: z.string().uuid(),
  orderId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5, "Please write at least 5 characters").max(500),
});

export async function submitReviewAction(input: z.infer<typeof reviewSchema>) {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid review" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, error: "Please sign in first." };
  }

  const { error } = await supabase.from("reviews").insert({
    product_id: parsed.data.productId,
    order_id: parsed.data.orderId,
    user_id: user.id,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  });

  if (error) {
    return {
      ok: false as const,
      error: error.code === "23505" ? "You already reviewed this item for this order." : error.message,
    };
  }

  revalidatePath(`/orders/${parsed.data.orderId}`);
  return { ok: true as const };
}
