"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { OrderStatus } from "@/types/database";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, email")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") throw new Error("Admin access required");
  return { supabase, adminId: user.id, adminEmail: user.email ?? profile?.email ?? "" };
}

async function logActivity(
  supabase: Awaited<ReturnType<typeof createClient>>,
  adminId: string,
  adminEmail: string,
  action: string,
  targetType: string,
  targetId: string,
  details: Record<string, unknown> = {}
) {
  try {
    await supabase.from("admin_activity_logs").insert({
      admin_id: adminId,
      admin_email: adminEmail,
      action,
      target_type: targetType,
      target_id: targetId,
      details,
    });
  } catch {
    // Do not block admin action if audit log table is not yet migrated
  }
}

export async function adminUpdateOrderStatusAction(
  orderId: string,
  newStatus: OrderStatus,
  reason?: string
) {
  try {
    const { supabase, adminId, adminEmail } = await requireAdmin();
    const { data, error } = await supabase.rpc("admin_update_order_status", {
      p_order_id: orderId,
      p_new_status: newStatus,
      p_reason: reason ?? null,
    });
    if (error) return { ok: false as const, error: error.message };

    await logActivity(supabase, adminId, adminEmail, `order_${newStatus}`, "order", orderId, {
      reason: reason ?? null,
    });

    revalidateTag("products", "max");
    revalidatePath("/admin");
    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/shop");
    return { ok: true as const, order: data };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : "Failed" };
  }
}

export async function adminUpdateProductStockAction(
  productId: string,
  stock: number,
  priceIdr: number,
  isActive: boolean,
  isFeatured: boolean
) {
  try {
    const { supabase, adminId, adminEmail } = await requireAdmin();
    const { error } = await supabase
      .from("products")
      .update({
        stock: Math.max(0, Math.floor(stock)),
        price_idr: Math.max(0, Math.floor(priceIdr)),
        is_active: isActive,
        is_featured: isFeatured,
      })
      .eq("id", productId);

    if (error) return { ok: false as const, error: error.message };

    await logActivity(supabase, adminId, adminEmail, "product_updated", "product", productId, {
      stock,
      priceIdr,
      isActive,
      isFeatured,
    });

    revalidateTag("products", "max");
    revalidatePath("/admin");
    revalidatePath("/shop");
    revalidatePath("/");
    return { ok: true as const };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : "Failed" };
  }
}

const createProductSchema = z.object({
  name: z.string().trim().min(2),
  brand: z.string().trim().min(2),
  category: z.enum(["phones", "audio", "wearables", "power", "accessories"]),
  price_idr: z.number().int().positive(),
  stock: z.number().int().min(0),
  short_description: z.string().trim().min(4),
  image_url: z.string().trim().url("Please provide a valid image URL"),
});

export async function adminCreateProductAction(input: z.infer<typeof createProductSchema>) {
  const parsed = createProductSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid product" };
  }

  try {
    const { supabase, adminId, adminEmail } = await requireAdmin();
    const slug =
      parsed.data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Math.random().toString(36).slice(2, 6);

    const { data, error } = await supabase
      .from("products")
      .insert({
        slug,
        name: parsed.data.name,
        brand: parsed.data.brand,
        category: parsed.data.category,
        price_idr: parsed.data.price_idr,
        stock: parsed.data.stock,
        short_description: parsed.data.short_description,
        description: parsed.data.short_description,
        image_url: parsed.data.image_url,
        gallery_urls: [parsed.data.image_url],
        colors: [{ name: "Standard", hex: "#14171F" }],
        storages: ["Standard"],
        specs: {},
      })
      .select()
      .single();

    if (error) return { ok: false as const, error: error.message };

    await logActivity(supabase, adminId, adminEmail, "product_created", "product", data.id, {
      name: data.name,
    });

    revalidateTag("products", "max");
    revalidatePath("/admin");
    revalidatePath("/shop");
    revalidatePath("/");
    return { ok: true as const, product: data };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : "Failed" };
  }
}

export async function adminUpdateRequestStatusAction(
  table: "student_requests" | "bulk_requests",
  id: string,
  status: string
) {
  try {
    const { supabase, adminId, adminEmail } = await requireAdmin();
    const { error } = await supabase.from(table).update({ status }).eq("id", id);
    if (error) return { ok: false as const, error: error.message };

    await logActivity(supabase, adminId, adminEmail, `${table}_${status}`, table, id);
    revalidatePath("/admin");
    return { ok: true as const };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : "Failed" };
  }
}

export async function adminCreateCouponAction(input: {
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrderIdr: number;
}) {
  try {
    const { supabase, adminId, adminEmail } = await requireAdmin();
    const { data, error } = await supabase
      .from("coupons")
      .insert({
        code: input.code.trim().toUpperCase(),
        discount_type: input.discountType,
        discount_value: input.discountValue,
        min_order_idr: input.minOrderIdr,
        is_active: true,
      })
      .select()
      .single();

    if (error) return { ok: false as const, error: error.message };
    await logActivity(supabase, adminId, adminEmail, "coupon_created", "coupon", data.id, {
      code: data.code,
    });
    revalidatePath("/admin");
    return { ok: true as const, coupon: data };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : "Failed" };
  }
}

export async function adminToggleCouponAction(id: string, isActive: boolean) {
  try {
    const { supabase, adminId, adminEmail } = await requireAdmin();
    const { error } = await supabase.from("coupons").update({ is_active: isActive }).eq("id", id);
    if (error) return { ok: false as const, error: error.message };
    await logActivity(supabase, adminId, adminEmail, "coupon_toggled", "coupon", id, { isActive });
    revalidatePath("/admin");
    return { ok: true as const };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : "Failed" };
  }
}

export async function adminReplySupportAction(id: string, reply: string) {
  try {
    const { supabase, adminId, adminEmail } = await requireAdmin();
    const { error } = await supabase
      .from("support_messages")
      .update({ admin_reply: reply.trim(), status: "replied", updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return { ok: false as const, error: error.message };
    await logActivity(supabase, adminId, adminEmail, "support_replied", "support_message", id);
    revalidatePath("/admin");
    revalidatePath("/support");
    return { ok: true as const };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : "Failed" };
  }
}

export async function adminUpdateReturnAction(id: string, status: "approved" | "rejected" | "completed") {
  try {
    const { supabase, adminId, adminEmail } = await requireAdmin();
    const { error } = await supabase.from("return_requests").update({ status }).eq("id", id);
    if (error) return { ok: false as const, error: error.message };
    await logActivity(supabase, adminId, adminEmail, `return_${status}`, "return_request", id);
    revalidatePath("/admin");
    return { ok: true as const };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : "Failed" };
  }
}

export async function adminConfirmTradeInAction(
  id: string,
  status: "confirmed" | "rejected",
  confirmedValueIdr?: number
) {
  try {
    const { supabase, adminId, adminEmail } = await requireAdmin();
    const { error } = await supabase
      .from("trade_in_requests")
      .update({
        status,
        confirmed_value_idr: confirmedValueIdr ?? null,
      })
      .eq("id", id);
    if (error) return { ok: false as const, error: error.message };
    await logActivity(supabase, adminId, adminEmail, `trade_in_${status}`, "trade_in", id, {
      confirmedValueIdr,
    });
    revalidatePath("/admin");
    return { ok: true as const };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : "Failed" };
  }
}
