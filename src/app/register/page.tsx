"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Eye, EyeOff, CheckCircle2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { InteractiveLoginPhone } from "@/components/InteractiveLoginPhone";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name"),
  email: z.string().trim().email("That email doesn't look right"),
  phone: z.string().trim().min(8, "Enter a valid Indonesian phone number"),
  password: z.string().min(6, "Use at least 6 characters"),
});

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isTypingEmail, setIsTypingEmail] = useState(false);
  const [isTypingPassword, setIsTypingPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const emailValid = z.string().trim().email().safeParse(email).success;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const parsed = registerSchema.safeParse({ fullName, email, phone, password });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Please check your details.");
      return;
    }

    setIsSubmitting(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          full_name: parsed.data.fullName,
          phone: parsed.data.phone,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setIsSubmitting(false);
      setErrorMsg(error.message);
      return;
    }

    // Update phone in profiles if session is active immediately
    if (data.session && data.user) {
      await supabase
        .from("profiles")
        .update({ full_name: parsed.data.fullName, phone: parsed.data.phone })
        .eq("id", data.user.id);
      setIsSuccess(true);
      setIsSubmitting(false);
      setTimeout(() => {
        router.push("/");
        router.refresh();
      }, 450);
      return;
    }

    setIsSubmitting(false);
    setInfoMsg("Account created! Please check your email to confirm, then sign in.");
  };

  return (
    <div className="min-h-screen bg-[var(--nusa-orange)] lg:grid lg:grid-cols-12 lg:bg-white">
      <div className="flex flex-col items-center justify-center bg-[var(--nusa-orange)] px-6 py-6 text-white lg:col-span-5 lg:min-h-screen lg:py-12">
        <InteractiveLoginPhone
          email={email}
          displayName={fullName}
          isTypingEmail={isTypingEmail || fullName.length > 0}
          isTypingPassword={isTypingPassword}
          showPassword={showPassword}
          hasError={Boolean(errorMsg)}
          isSuccess={isSuccess}
        />
      </div>

      <div className="flex flex-col justify-center rounded-t-3xl bg-white px-6 py-8 sm:px-10 lg:col-span-7 lg:min-h-screen lg:rounded-none lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center justify-between">
            <Link href="/" className="inline-flex min-h-[48px] items-center">
              <Image
                src="/nusatech-orange-transparent.svg"
                alt="NusaTech"
                width={136}
                height={34}
              />
            </Link>
            <Link href="/" className="text-sm font-semibold text-[var(--nusa-muted)] hover:text-[var(--nusa-ink)]">
              Continue as guest →
            </Link>
          </div>

          <h1 className="mt-6 text-3xl font-bold text-[var(--nusa-ink)]">Create your account</h1>
          <p className="mt-1.5 text-base text-[var(--nusa-muted)]">
            Order phones, track delivery live, and leave verified reviews.
          </p>

          {errorMsg && (
            <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
              {errorMsg}
            </div>
          )}
          {infoMsg && (
            <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-semibold text-[var(--nusa-ink)]">
                Full name
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Budi Santoso"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base text-[var(--nusa-ink)] focus:border-[var(--nusa-orange)]"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-semibold text-[var(--nusa-ink)]">
                Email address
              </label>
              <div className="relative mt-1.5">
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onFocus={() => setIsTypingEmail(true)}
                  onBlur={() => setIsTypingEmail(false)}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="budi@email.com"
                  className="min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 pr-11 text-base text-[var(--nusa-ink)] focus:border-[var(--nusa-orange)]"
                />
                {emailValid && (
                  <CheckCircle2 className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-600" />
                )}
              </div>
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-sm font-semibold text-[var(--nusa-ink)]">
                WhatsApp / Phone number
              </label>
              <input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812 3456 7890"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base text-[var(--nusa-ink)] focus:border-[var(--nusa-orange)]"
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-semibold text-[var(--nusa-ink)]">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onFocus={() => setIsTypingPassword(true)}
                  onBlur={() => setIsTypingPassword(false)}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 pr-12 text-base text-[var(--nusa-ink)] focus:border-[var(--nusa-orange)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--nusa-muted)] hover:bg-[var(--nusa-soft)]"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-base font-semibold text-white hover:bg-[#a64207] disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>Creating account...</span>
                </>
              ) : (
                <span>Create Account</span>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--nusa-muted)]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[var(--nusa-orange-dark)] hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
