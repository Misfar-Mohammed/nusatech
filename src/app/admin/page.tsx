import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import type { Order, Product } from "@/types/database";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/admin");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") redirect("/");

  const [{ data: orders }, { data: products }, { data: studentReqs }, { data: bulkReqs }] =
    await Promise.all([
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("student_requests").select("*").order("created_at", { ascending: false }),
      supabase.from("bulk_requests").select("*").order("created_at", { ascending: false }),
    ]);

  return (
    <AdminDashboardClient
      initialOrders={(orders as Order[]) ?? []}
      initialProducts={(products as Product[]) ?? []}
      studentRequests={studentReqs ?? []}
      bulkRequests={bulkReqs ?? []}
    />
  );
}
