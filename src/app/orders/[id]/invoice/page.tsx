import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatIDR } from "@/lib/format";
import { PrintInvoiceButton } from "@/components/PrintInvoiceButton";
import { NusaLogo } from "@/components/NusaLogo";

interface InvoicePageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderInvoicePage({ params }: InvoicePageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/login?next=/orders/${id}/invoice`);

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order) notFound();

  const { data: items } = await supabase.from("order_items").select("*").eq("order_id", id);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <h1 className="text-xl font-bold text-[var(--nusa-ink)]">Order Invoice</h1>
        <PrintInvoiceButton />
      </div>

      <div className="rounded-2xl border border-[#EAECEF] bg-white p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAECEF] pb-6">
          <div>
            <NusaLogo size="md" />
            <p className="mt-2 text-xs text-[var(--nusa-muted)]">
              NusaTech Indonesia · Jl. Jenderal Sudirman Kav. 52, Jakarta
            </p>
          </div>
          <div className="text-right text-sm">
            <div className="font-bold text-[var(--nusa-ink)]">{order.order_number}</div>
            <div className="text-[var(--nusa-muted)]">
              {new Date(order.created_at).toLocaleDateString("en-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </div>
            <div className="mt-1 inline-block rounded-md bg-[var(--nusa-soft)] px-2 py-0.5 text-xs font-bold uppercase text-[var(--nusa-orange-dark)]">
              {order.status}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <div className="text-xs font-semibold uppercase text-[var(--nusa-muted)]">Billed To</div>
            <div className="mt-1 font-bold text-[var(--nusa-ink)]">{order.customer_name}</div>
            <div className="text-[var(--nusa-muted)]">{order.customer_phone}</div>
            <div className="text-[var(--nusa-muted)]">{order.delivery_address}</div>
          </div>
          <div className="sm:text-right">
            <div className="text-xs font-semibold uppercase text-[var(--nusa-muted)]">Payment &amp; Method</div>
            <div className="mt-1 font-semibold text-[var(--nusa-ink)]">
              {order.payment_method === "cod" ? "Cash on Delivery" : "Demo Bank Transfer"}
            </div>
            <div className="capitalize text-[var(--nusa-muted)]">
              {order.delivery_method}
              {order.pickup_slot ? ` (${order.pickup_slot})` : ""}
            </div>
          </div>
        </div>

        <table className="mt-6 w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#EAECEF] text-xs uppercase text-[var(--nusa-muted)]">
              <th className="py-2">Item</th>
              <th className="py-2 text-center">Qty</th>
              <th className="py-2 text-right">Unit Price</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAECEF]">
            {(items ?? []).map((item) => (
              <tr key={item.id}>
                <td className="py-3">
                  <div className="font-semibold text-[var(--nusa-ink)]">{item.product_name}</div>
                  <div className="text-xs text-[var(--nusa-muted)]">
                    {item.selected_color} · {item.selected_storage}
                  </div>
                </td>
                <td className="py-3 text-center">{item.quantity}</td>
                <td className="py-3 text-right">{formatIDR(item.unit_price_idr)}</td>
                <td className="py-3 text-right font-semibold">{formatIDR(item.line_total_idr)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="mt-6 ml-auto max-w-xs space-y-2 border-t border-[#EAECEF] pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-[var(--nusa-muted)]">Subtotal</dt>
            <dd>{formatIDR(order.subtotal_idr)}</dd>
          </div>
          {order.discount_idr > 0 && (
            <div className="flex justify-between text-emerald-700">
              <dt>Discount</dt>
              <dd>-{formatIDR(order.discount_idr)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-[var(--nusa-muted)]">Delivery</dt>
            <dd>{order.delivery_fee_idr === 0 ? "Free" : formatIDR(order.delivery_fee_idr)}</dd>
          </div>
          <div className="flex justify-between border-t border-[#EAECEF] pt-2 text-base font-bold text-[var(--nusa-ink)]">
            <dt>Total</dt>
            <dd>{formatIDR(order.total_idr)}</dd>
          </div>
        </dl>

        <p className="mt-8 border-t border-[#EAECEF] pt-4 text-center text-xs text-[var(--nusa-muted)]">
          University HCI Student Project — Sample invoice for demonstration purposes.
        </p>
      </div>
    </div>
  );
}
