"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { z } from "zod";
import { Loader2, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const parsed = z.string().trim().email("Please enter a valid email address").safeParse(email);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Invalid email");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setSent(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--nusa-soft)] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[var(--nusa-border)] bg-white p-6 sm:p-8">
        <Link href="/" className="inline-flex min-h-[48px] items-center">
          <Image src="/nusatech-orange-transparent.svg" alt="NusaTech" width={132} height={32} />
        </Link>

        <h1 className="mt-6 text-2xl font-bold text-[var(--nusa-ink)]">Reset your password</h1>
        <p className="mt-1.5 text-sm text-[var(--nusa-muted)]">
          Enter the email you used to sign up. We will send a reset link.
        </p>

        {errorMsg && (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {errorMsg}
          </div>
        )}

        {sent ? (
          <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-900">
            Reset link sent to <strong>{email}</strong>. Check your inbox and spam folder.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-sm font-semibold text-[var(--nusa-ink)]">
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base text-[var(--nusa-ink)] focus:border-[var(--nusa-orange)]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-base font-semibold text-white hover:bg-[#a64207] disabled:opacity-70"
            >
              {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
              <span>Send Reset Link</span>
            </button>
          </form>
        )}

        <Link
          href="/login"
          className="mt-6 inline-flex min-h-[48px] items-center gap-2 text-sm font-semibold text-[var(--nusa-ink)] hover:text-[var(--nusa-orange-dark)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to login
        </Link>
      </div>
    </div>
  );
}
