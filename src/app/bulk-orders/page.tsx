"use client";

import { useState } from "react";
import { Building2, CheckCircle2, Loader2 } from "lucide-react";
import { submitBulkRequestAction } from "@/app/actions/requests";

export default function BulkOrdersPage() {
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [itemSummary, setItemSummary] = useState("");
  const [quantity, setQuantity] = useState("10");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    const res = await submitBulkRequestAction({
      companyName,
      contactName,
      email,
      phone,
      itemSummary,
      quantity: Number(quantity),
      notes,
    });
    setLoading(false);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)]">
          <Building2 className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Business Bulk Orders</h1>
          <p className="text-sm text-[var(--nusa-muted)]">
            Request a quote for 3 or more phones or accessories for your team.
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            Bulk quote request sent!
          </div>
          <p className="mt-2 text-sm">
            We will send an official quotation to <strong>{email}</strong> within 1 business day.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-4 rounded-2xl border border-[var(--nusa-border)] bg-white p-6"
        >
          {errorMsg && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {errorMsg}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bk-company" className="block text-sm font-semibold">Company name</label>
              <input
                id="bk-company"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
              />
            </div>
            <div>
              <label htmlFor="bk-contact" className="block text-sm font-semibold">Contact person</label>
              <input
                id="bk-contact"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bk-email" className="block text-sm font-semibold">Work email</label>
              <input
                id="bk-email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
              />
            </div>
            <div>
              <label htmlFor="bk-phone" className="block text-sm font-semibold">Phone / WhatsApp</label>
              <input
                id="bk-phone"
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="bk-items" className="block text-sm font-semibold">Devices needed</label>
              <input
                id="bk-items"
                required
                value={itemSummary}
                onChange={(e) => setItemSummary(e.target.value)}
                placeholder="e.g. Samsung Galaxy A15 128GB"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
              />
            </div>
            <div>
              <label htmlFor="bk-qty" className="block text-sm font-semibold">Quantity</label>
              <input
                id="bk-qty"
                required
                type="number"
                min={3}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
              />
            </div>
          </div>
          <div>
            <label htmlFor="bk-notes" className="block text-sm font-semibold">Additional notes</label>
            <textarea
              id="bk-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--nusa-border)] p-3 text-base"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-base font-semibold text-white hover:bg-[#a64207]"
          >
            {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
            <span>Request Bulk Quote</span>
          </button>
        </form>
      )}
    </div>
  );
}
