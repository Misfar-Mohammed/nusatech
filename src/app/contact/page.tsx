"use client";

import { useState } from "react";
import { MapPin, Phone, Mail, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Contact NusaTech</h1>
      <p className="mt-1.5 text-base text-[var(--nusa-muted)]">
        Questions about stock, warranty, or delivery? Send us a note.
      </p>

      <div className="mt-8 grid gap-8 md:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[var(--nusa-border)] bg-[var(--nusa-soft)] p-6 md:col-span-5">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
            <div>
              <div className="font-bold text-[var(--nusa-ink)]">Showroom (Demo)</div>
              <p className="text-sm text-[var(--nusa-muted)]">
                Jl. Jenderal Sudirman Kav. 52, Jakarta Selatan 12190
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 h-5 w-5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
            <div>
              <div className="font-bold text-[var(--nusa-ink)]">WhatsApp Support</div>
              <p className="text-sm text-[var(--nusa-muted)]">+62 811-0000-2026 (09:00–20:00 WIB)</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-5 w-5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
            <div>
              <div className="font-bold text-[var(--nusa-ink)]">Email</div>
              <p className="text-sm text-[var(--nusa-muted)]">hello@nusatech-demo.id</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-7">
          {sent ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                Message received!
              </div>
              <p className="mt-2 text-sm">Thank you for reaching out. We will reply shortly.</p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-4 rounded-2xl border border-[var(--nusa-border)] bg-white p-6"
            >
              <div>
                <label htmlFor="ct-name" className="block text-sm font-semibold">Your name</label>
                <input
                  id="ct-name"
                  required
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
                />
              </div>
              <div>
                <label htmlFor="ct-email" className="block text-sm font-semibold">Email</label>
                <input
                  id="ct-email"
                  required
                  type="email"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
                />
              </div>
              <div>
                <label htmlFor="ct-msg" className="block text-sm font-semibold">Message</label>
                <textarea
                  id="ct-msg"
                  required
                  rows={4}
                  className="mt-1.5 w-full rounded-xl border border-[var(--nusa-border)] p-3.5 text-base"
                />
              </div>
              <button
                type="submit"
                className="min-h-[48px] w-full rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-base font-semibold text-white hover:bg-[#a64207]"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
