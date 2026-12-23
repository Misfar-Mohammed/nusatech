"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/database";
import { formatIDR } from "@/lib/format";

interface CompareClientProps {
  phones: Product[];
  initialSlug?: string;
}

export function CompareClient({ phones, initialSlug }: CompareClientProps) {
  const defaultFirst = phones.find((p) => p.slug === initialSlug)?.slug ?? phones[0]?.slug ?? "";
  const defaultSecond = phones.find((p) => p.slug !== defaultFirst)?.slug ?? "";

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([
    defaultFirst,
    defaultSecond,
    "",
  ]);

  const activePhones = selectedSlugs
    .map((slug) => phones.find((p) => p.slug === slug))
    .filter((p): p is Product => Boolean(p));

  const specKeys = ["display", "chipset", "camera", "battery"];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Compare phones</h1>
      <p className="mt-1.5 text-base text-[var(--nusa-muted)]">
        Pick 2 or 3 phones to compare specs, storage, and Rupiah prices side by side.
      </p>

      {/* Phone Selectors */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((slotIdx) => (
          <div key={slotIdx}>
            <label
              htmlFor={`compare-slot-${slotIdx}`}
              className="block text-sm font-semibold text-[var(--nusa-ink)]"
            >
              Phone {slotIdx + 1} {slotIdx === 2 && "(Optional)"}
            </label>
            <select
              id={`compare-slot-${slotIdx}`}
              value={selectedSlugs[slotIdx]}
              onChange={(e) => {
                const next = [...selectedSlugs];
                next[slotIdx] = e.target.value;
                setSelectedSlugs(next);
              }}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] bg-white px-3 text-base text-[var(--nusa-ink)]"
            >
              {slotIdx === 2 && <option value="">None</option>}
              {phones.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name} — {formatIDR(p.price_idr)}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {/* Comparison Table */}
      <div className="mt-8 overflow-x-auto rounded-2xl border border-[var(--nusa-border)] bg-white">
        <table className="w-full min-w-[600px] text-left">
          <thead>
            <tr className="border-b border-[var(--nusa-border)] bg-[var(--nusa-soft)]">
              <th className="w-40 p-4 text-sm font-semibold text-[var(--nusa-muted)]">Feature</th>
              {activePhones.map((phone) => (
                <th key={phone.id} className="p-4 align-top">
                  <div className="relative h-28 w-28 overflow-hidden rounded-xl bg-[#F4F5F7]">
                    <Image
                      src={phone.image_url}
                      alt={phone.name}
                      fill
                      sizes="112px"
                      className="object-contain p-2"
                    />
                  </div>
                  <div className="mt-3 text-lg font-bold text-[var(--nusa-ink)]">{phone.name}</div>
                  <div className="mt-0.5 text-base font-bold text-[var(--nusa-orange-dark)]">
                    {formatIDR(phone.price_idr)}
                  </div>
                  <Link
                    href={`/products/${phone.slug}`}
                    className="mt-2 inline-flex min-h-[40px] items-center text-sm font-semibold text-[var(--nusa-ink)] underline"
                  >
                    View details
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--nusa-border)] text-sm">
            <tr>
              <th className="p-4 font-semibold text-[var(--nusa-muted)]">Brand</th>
              {activePhones.map((phone) => (
                <td key={phone.id} className="p-4 font-medium text-[var(--nusa-ink)]">
                  {phone.brand}
                </td>
              ))}
            </tr>
            <tr>
              <th className="p-4 font-semibold text-[var(--nusa-muted)]">Storage options</th>
              {activePhones.map((phone) => (
                <td key={phone.id} className="p-4 text-[var(--nusa-ink)]">
                  {phone.storages.join(", ")}
                </td>
              ))}
            </tr>
            <tr>
              <th className="p-4 font-semibold text-[var(--nusa-muted)]">Stock</th>
              {activePhones.map((phone) => (
                <td key={phone.id} className="p-4 text-[var(--nusa-ink)]">
                  {phone.stock > 0 ? `${phone.stock} available` : "Out of stock"}
                </td>
              ))}
            </tr>
            {specKeys.map((key) => (
              <tr key={key}>
                <th className="p-4 capitalize font-semibold text-[var(--nusa-muted)]">{key}</th>
                {activePhones.map((phone) => (
                  <td key={phone.id} className="p-4 text-[var(--nusa-ink)]">
                    {phone.specs?.[key] || "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
