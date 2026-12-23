"use client";

import { useState } from "react";
import { ShieldCheck, Search, Loader2 } from "lucide-react";
import { lookupWarrantyAction } from "@/app/actions/extras";

export default function WarrantyPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<{
    order_number: string;
    status: string;
    created_at: string;
    order_items?: { product_name: string; quantity: number }[];
  } | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setResult(null);
    const res = await lookupWarrantyAction(orderNumber);
    setLoading(false);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setResult(res.order as typeof result);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)]">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Warranty Lookup</h1>
          <p className="text-sm text-[var(--nusa-muted)]">
            Check the 1-year official warranty status for your own NusaTech orders.
          </p>
        </div>
      </div>

      <form onSubmit={handleLookup} className="mt-6 flex gap-2">
        <label htmlFor="wr-num" className="sr-only">Order number</label>
        <input
          id="wr-num"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="e.g. NT-20261223-ABC123"
          className="min-h-[48px] flex-1 rounded-xl border border-[#EAECEF] bg-white px-4 text-base uppercase"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-5 text-sm font-semibold text-white hover:bg-[#a64207]"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span>Check</span>
        </button>
      </form>

      {errorMsg && (
        <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {errorMsg}
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-2xl border border-[#EAECEF] bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[var(--nusa-ink)]">{result.order_number}</span>
            <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-semibold text-emerald-900">
              {result.status === "delivered" ? "1-Year Warranty Active" : `Order ${result.status}`}
            </span>
          </div>
          <p className="mt-1 text-xs text-[var(--nusa-muted)]">
            Purchased on {new Date(result.created_at).toLocaleDateString("en-ID")} · Coverage valid
            until{" "}
            {new Date(
              new Date(result.created_at).setFullYear(new Date(result.created_at).getFullYear() + 1)
            ).toLocaleDateString("en-ID")}
          </p>
          <ul className="mt-4 list-disc pl-5 text-sm text-[var(--nusa-ink)]">
            {result.order_items?.map((i, idx) => (
              <li key={idx}>
                {i.product_name} (×{i.quantity})
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
