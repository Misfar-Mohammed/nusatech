"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { motion, useReducedMotion } from "framer-motion";
import { Eye, EyeOff, CheckCircle2, Loader2, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { InteractiveLoginPhone } from "@/components/InteractiveLoginPhone";

const emailSchema = z.string().trim().email("That email doesn't look right");
const passwordSchema = z.string().min(6, "Use at least 6 characters");

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";
  const shouldReduceMotion = useReducedMotion();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isTypingEmail, setIsTypingEmail] = useState(false);
  const [isTypingPassword, setIsTypingPassword] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const emailCheck = emailSchema.safeParse(email);
  const passwordCheck = passwordSchema.safeParse(password);
  const isFormValid = emailCheck.success && passwordCheck.success;

  const showEmailError = (emailTouched || email.length > 2) && !emailCheck.success;
  const showPasswordHint = (passwordTouched || password.length > 0) && !passwordCheck.success;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailTouched(true);
    setPasswordTouched(true);
    setServerError(null);

    if (!isFormValid) return;

    setIsSubmitting(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setIsSubmitting(false);
      setServerError(
        error.message === "Invalid login credentials"
          ? "Wrong email or password. Please check and try again."
          : error.message
      );
      return;
    }

    setIsSuccess(true);
    setIsSubmitting(false);
    // Navigate immediately without blocking login
    setTimeout(() => {
      router.push(nextPath);
      router.refresh();
    }, shouldReduceMotion ? 50 : 450);
  };

  const handleGoogleSignIn = async () => {
    setServerError(null);
    setIsGoogleLoading(true);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) {
      setIsGoogleLoading(false);
      setServerError(error.message);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--nusa-orange)] lg:grid lg:grid-cols-12 lg:bg-white">
      {/* Left / Top Interactive SVG Phone Panel */}
      <div className="relative flex flex-col items-center justify-center bg-[var(--nusa-orange)] px-6 py-6 text-white lg:col-span-5 lg:min-h-screen lg:py-12">
        <div className="mb-3 flex w-full max-w-md items-center justify-between lg:hidden">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm font-semibold text-white hover:bg-white/15"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to shop
          </Link>
        </div>

        <InteractiveLoginPhone
          email={email}
          isTypingEmail={isTypingEmail}
          isTypingPassword={isTypingPassword}
          showPassword={showPassword}
          hasError={Boolean(serverError)}
          isSuccess={isSuccess}
        />

        <p className="mt-4 hidden max-w-xs text-center text-sm text-white/95 lg:block">
          Watch the phone react as you type. Your password stays private with the shutter closed.
        </p>
      </div>

      {/* Right / Bottom Login Form Sheet */}
      <div className="flex flex-col justify-center rounded-t-3xl bg-white px-6 py-8 sm:px-10 lg:col-span-7 lg:min-h-screen lg:rounded-none lg:px-16">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto w-full max-w-md"
        >
          <div className="flex items-center justify-between">
            <Link href="/" aria-label="NusaTech Home" className="inline-flex min-h-[48px] items-center">
              <Image
                src="/nusatech-orange-transparent.svg"
                alt="NusaTech"
                width={136}
                height={34}
                priority
              />
            </Link>
            <Link
              href="/"
              className="hidden min-h-[48px] items-center text-sm font-semibold text-[var(--nusa-muted)] hover:text-[var(--nusa-ink)] lg:inline-flex"
            >
              Continue as guest →
            </Link>
          </div>

          <h1 className="mt-6 text-3xl font-bold text-[var(--nusa-ink)]">Welcome back</h1>
          <p className="mt-1.5 text-base text-[var(--nusa-muted)]">
            Sign in to track your orders, save phones, and checkout faster.
          </p>

          {serverError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-sm font-semibold text-[var(--nusa-ink)]">
                Email address
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onFocus={() => setIsTypingEmail(true)}
                  onBlur={() => {
                    setIsTypingEmail(false);
                    setEmailTouched(true);
                  }}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setServerError(null);
                  }}
                  placeholder="nama@email.com"
                  aria-invalid={showEmailError}
                  className={`min-h-[48px] w-full rounded-xl border bg-white px-4 pr-11 text-base text-[var(--nusa-ink)] transition-colors placeholder:text-gray-400 ${
                    showEmailError
                      ? "border-red-500 focus:border-red-600"
                      : emailCheck.success
                        ? "border-emerald-600"
                        : "border-[var(--nusa-border)] focus:border-[var(--nusa-orange)]"
                  }`}
                />
                {emailCheck.success && (
                  <CheckCircle2
                    className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-600"
                    aria-label="Valid email"
                  />
                )}
              </div>
              {showEmailError && (
                <p className="mt-1.5 text-sm text-red-600" role="status">
                  {emailCheck.error.issues[0]?.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-sm font-semibold text-[var(--nusa-ink)]">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="inline-flex min-h-[36px] items-center text-sm font-semibold text-[var(--nusa-orange-dark)] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onFocus={() => setIsTypingPassword(true)}
                  onBlur={() => {
                    setIsTypingPassword(false);
                    setPasswordTouched(true);
                  }}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setServerError(null);
                  }}
                  placeholder="Enter your password"
                  aria-invalid={showPasswordHint}
                  className={`min-h-[48px] w-full rounded-xl border bg-white px-4 pr-12 text-base text-[var(--nusa-ink)] transition-colors placeholder:text-gray-400 ${
                    showPasswordHint
                      ? "border-amber-500"
                      : "border-[var(--nusa-border)] focus:border-[var(--nusa-orange)]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--nusa-muted)] hover:bg-[var(--nusa-soft)] hover:text-[var(--nusa-ink)]"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {showPasswordHint && (
                <p className="mt-1.5 text-sm text-amber-700" role="status">
                  {passwordCheck.error.issues[0]?.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 text-base font-semibold transition-colors ${
                isFormValid
                  ? "bg-[var(--nusa-orange-dark)] text-white hover:bg-[#a64207]"
                  : "bg-gray-200 text-gray-600 hover:bg-gray-300"
              } disabled:opacity-70`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : isSuccess ? (
                <span>Signed in</span>
              ) : (
                <span>Log In</span>
              )}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--nusa-border)]" />
            <span className="text-xs font-medium text-[var(--nusa-muted)]">or continue with</span>
            <div className="h-px flex-1 bg-[var(--nusa-border)]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading}
            className="flex min-h-[48px] w-full items-center justify-center gap-3 rounded-xl border border-[var(--nusa-border)] bg-white px-4 text-base font-semibold text-[var(--nusa-ink)] transition-colors hover:bg-[var(--nusa-soft)] disabled:opacity-70"
          >
            {isGoogleLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
            )}
            <span>Google</span>
          </button>

          <div className="mt-6 flex flex-col items-center gap-2 text-sm text-[var(--nusa-muted)] sm:flex-row sm:justify-between">
            <p>
              New to NusaTech?{" "}
              <Link href="/register" className="font-semibold text-[var(--nusa-orange-dark)] hover:underline">
                Create an account
              </Link>
            </p>
            <Link href="/" className="font-semibold text-[var(--nusa-ink)] hover:underline lg:hidden">
              Continue as guest
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--nusa-soft)]" />}>
      <LoginFormContent />
    </Suspense>
  );
}
