"use server";

import { revalidatePath } from "next/cache";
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
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") throw new Error("Admin access required");
  return supabase;
}

export async function adminUpdateOrderStatusAction(
  orderId: string,
  newStatus: OrderStatus,
  reason?: string
) {
  try {
    const supabase = await requireAdmin();
    const { data, error } = await supabase.rpc("admin_update_order_status", {
      p_order_id: orderId,
      p_new_status: newStatus,
      p_reason: reason ?? null,
    });
    if (error) return { ok: false as const, error: error.message };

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
  isActive: boolean
) {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase
      .from("products")
      .update({
        stock: Math.max(0, Math.floor(stock)),
        price_idr: Math.max(0, Math.floor(priceIdr)),
        is_active: isActive,
      })
      .eq("id", productId);

    if (error) return { ok: false as const, error: error.message };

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
    const supabase = await requireAdmin();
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
    const supabase = await requireAdmin();
    const { error } = await supabase.from(table).update({ status }).eq("id", id);
    if (error) return { ok: false as const, error: error.message };

    revalidatePath("/admin");
    return { ok: true as const };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : "Failed" };
  }
}
