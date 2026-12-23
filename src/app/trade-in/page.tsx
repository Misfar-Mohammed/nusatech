"use client";

import { useState, useMemo } from "react";
import { RefreshCw, CheckCircle2, Loader2 } from "lucide-react";
import { formatIDR } from "@/lib/format";
import { submitTradeInAction } from "@/app/actions/extras";

const BASE_VALUES: Record<string, number> = {
  "iPhone 13": 5200000,
  "iPhone 12": 3800000,
  "Samsung Galaxy A54": 3100000,
  "Samsung Galaxy S23": 5800000,
  "vivo V29": 2900000,
};

export default function TradeInPage() {
  const [deviceBrand, setDeviceBrand] = useState("Apple");
  const [deviceModel, setDeviceModel] = useState("iPhone 13");
  const [storage, setStorage] = useState("128GB");
  const [condition, setCondition] = useState<"like_new" | "good" | "fair">("good");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const estimatedValue = useMemo(() => {
    const base = BASE_VALUES[deviceModel] ?? 2200000;
    const storageBoost = storage === "256GB" ? 350000 : storage === "512GB" ? 650000 : 0;
    const mult = condition === "like_new" ? 1 : condition === "good" ? 0.85 : 0.65;
    return Math.round(((base + storageBoost) * mult) / 10000) * 10000;
  }, [deviceModel, storage, condition]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    const res = await submitTradeInAction({
      deviceBrand,
      deviceModel,
      storage,
      condition,
      estimatedValueIdr: estimatedValue,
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
          <RefreshCw className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Phone Trade-In</h1>
          <p className="text-sm text-[var(--nusa-muted)]">
            Get an instant estimate for your current phone, confirmed by our team.
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            Trade-in request submitted!
          </div>
          <p className="mt-2 text-sm">
            Estimated value: <strong>{formatIDR(estimatedValue)}</strong>. Our admin team will
            review and confirm your final trade-in credit.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-2xl border border-[#EAECEF] bg-white p-6">
          {errorMsg && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {errorMsg}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ti-brand" className="block text-sm font-semibold">Brand</label>
              <input
                id="ti-brand"
                required
                value={deviceBrand}
                onChange={(e) => setDeviceBrand(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#EAECEF] px-4 text-base"
              />
            </div>
            <div>
              <label htmlFor="ti-model" className="block text-sm font-semibold">Model</label>
              <select
                id="ti-model"
                value={deviceModel}
                onChange={(e) => setDeviceModel(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#EAECEF] px-3 text-base"
              >
                {Object.keys(BASE_VALUES).map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
                <option value="Other Smartphone">Other Smartphone</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ti-storage" className="block text-sm font-semibold">Storage</label>
              <select
                id="ti-storage"
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#EAECEF] px-3 text-base"
              >
                <option value="128GB">128GB</option>
                <option value="256GB">256GB</option>
                <option value="512GB">512GB</option>
              </select>
            </div>
            <div>
              <label htmlFor="ti-cond" className="block text-sm font-semibold">Condition</label>
              <select
                id="ti-cond"
                value={condition}
                onChange={(e) => setCondition(e.target.value as "like_new" | "good" | "fair")}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#EAECEF] px-3 text-base"
              >
                <option value="like_new">Like New (no scratches)</option>
                <option value="good">Good (light wear)</option>
                <option value="fair">Fair (visible marks)</option>
              </select>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--nusa-soft)] p-5">
            <div className="text-xs font-semibold uppercase text-[var(--nusa-orange-dark)]">
              Estimated Trade-In Value
            </div>
            <div className="mt-1 text-3xl font-bold text-[var(--nusa-ink)]">
              {formatIDR(estimatedValue)}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-base font-semibold text-white hover:bg-[#a64207]"
          >
            {loading && <Loader2 className="h-5 w-5 animate-spin" />}
            <span>Submit Trade-In Request</span>
          </button>
        </form>
      )}
    </div>
  );
}
