import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatIDR } from "@/lib/format";

interface ConfirmedPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderConfirmedPage({ params }: ConfirmedPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order) notFound();

  const estimatedDays = order.delivery_method === "express" ? 1 : 3;
  const estimatedDate = new Date(
    new Date(order.created_at).getTime() + estimatedDays * 86400000
  ).toLocaleDateString("en-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-[var(--nusa-border)] bg-white p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
        </div>

        <h1 className="mt-5 text-3xl font-bold text-[var(--nusa-ink)]">Order Confirmed!</h1>
        <p className="mt-2 text-base text-[var(--nusa-muted)]">
          Your order has been placed and is waiting for shop confirmation.
        </p>

        <dl className="mt-6 space-y-3 rounded-2xl border border-[var(--nusa-border)] bg-[var(--nusa-soft)] p-5 text-left text-sm">
          <div className="flex justify-between">
            <dt className="text-[var(--nusa-muted)]">Order ID</dt>
            <dd className="font-bold text-[var(--nusa-ink)]">{order.order_number}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--nusa-muted)]">Estimated delivery</dt>
            <dd className="font-semibold text-[var(--nusa-ink)]">{estimatedDate}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--nusa-muted)]">Payment</dt>
            <dd className="font-semibold text-[var(--nusa-ink)]">
              {order.payment_method === "cod" ? "Cash on Delivery" : "Demo Bank Transfer"}
            </dd>
          </div>
          <div className="flex justify-between border-t border-[var(--nusa-border)] pt-3 text-base font-bold text-[var(--nusa-ink)]">
            <dt>Total amount</dt>
            <dd>{formatIDR(order.total_idr)}</dd>
          </div>
        </dl>

        {order.payment_method === "bank_transfer" && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-xs text-amber-950">
            <strong>Demo Transfer Note:</strong> Virtual BCA Account <code>8800-1234-5678</code> (NusaTech Demo). No real transfer is required for this student project.
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3">
          <Link
            href={`/orders/${order.id}`}
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-base font-semibold text-white hover:bg-[#a64207]"
          >
            <span>Track Order Live</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/shop"
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[var(--nusa-border)] bg-white px-6 text-sm font-semibold text-[var(--nusa-ink)] hover:bg-[var(--nusa-soft)]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
