import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import type { Coupon, Order, Product } from "@/types/database";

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

  const [
    { data: orders, error: ordersErr },
    { data: products, error: productsErr },
    { data: studentReqs },
    { data: bulkReqs },
    { data: coupons, error: couponsErr },
    { data: returns },
    { data: tradeIns },
    { data: supportMsgs },
    { data: logs },
    { data: orderItems },
  ] = await Promise.all([
    supabase.from("orders").select("*").order("created_at", { ascending: false }),
    supabase.from("products").select("*").order("created_at", { ascending: false }),
    supabase.from("student_requests").select("*").order("created_at", { ascending: false }),
    supabase.from("bulk_requests").select("*").order("created_at", { ascending: false }),
    supabase.from("coupons").select("*").order("created_at", { ascending: false }),
    supabase.from("return_requests").select("*").order("created_at", { ascending: false }),
    supabase.from("trade_in_requests").select("*").order("created_at", { ascending: false }),
    supabase.from("support_messages").select("*").order("created_at", { ascending: false }),
    supabase.from("admin_activity_logs").select("*").order("created_at", { ascending: false }).limit(50),
    supabase.from("order_items").select("product_name, quantity, line_total_idr"),
  ]);

  const dbWarning =
    ordersErr || productsErr || couponsErr
      ? "Some Supabase tables or permissions are missing. Run supabase/migrations/0003_fix_grants_and_all.sql in Supabase SQL Editor to enable all features."
      : null;

  return (
    <div>
      {dbWarning && (
        <div
          role="alert"
          className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          <div className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3.5 text-sm font-semibold text-amber-950">
            {dbWarning}
          </div>
        </div>
      )}
      <AdminDashboardClient
        initialOrders={(orders as Order[]) ?? []}
        initialProducts={(products as Product[]) ?? []}
        studentRequests={studentReqs ?? []}
        bulkRequests={bulkReqs ?? []}
        coupons={(coupons as Coupon[]) ?? []}
        returnRequests={returns ?? []}
        tradeInRequests={tradeIns ?? []}
        supportMessages={supportMsgs ?? []}
        activityLogs={logs ?? []}
        orderItemsSummary={orderItems ?? []}
      />
    </div>
  );
}
