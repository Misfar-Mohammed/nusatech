"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  ShieldCheck,
  LogOut,
  Globe,
  Menu,
  X,
} from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { useStore } from "@/lib/store";
import { useLanguage } from "@/lib/i18n";
import { NusaLogo } from "@/components/NusaLogo";
import { NotificationBell } from "@/components/NotificationBell";
import { formatIDR } from "@/lib/format";
import type { Product } from "@/types/database";

interface NavbarProps {
  userId?: string | null;
  userEmail?: string | null;
  isAdmin?: boolean;
  products?: Product[];
}

export function Navbar({ userId, userEmail, isAdmin, products = [] }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const { cartCount } = useStore();
  const { lang, setLang, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (pathname === "/login" || pathname === "/register" || pathname === "/forgot-password") {
    return null;
  }

  const navLinks = [
    { href: "/shop", label: t.shop },
    { href: "/categories", label: t.categories },
    { href: "/compare", label: t.compare },
    { href: "/finder", label: t.finder },
    { href: "/orders", label: t.orders },
  ];

  const extraMobileLinks = [
    { href: "/wishlist", label: "Wishlist" },
    { href: "/warranty", label: "Warranty Lookup" },
    { href: "/trade-in", label: "Phone Trade-In" },
    { href: "/support", label: "Customer Support" },
    { href: "/student-discount", label: "Student Discount" },
    { href: "/bulk-orders", label: "Bulk Orders" },
  ];

  const q = searchQuery.trim().toLowerCase();
  const suggestions =
    q.length >= 2
      ? products
          .filter(
            (p) =>
              p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
          )
          .slice(0, 5)
      : [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    setMobileMenuOpen(false);
    router.push(searchQuery.trim() ? `/shop?q=${encodeURIComponent(searchQuery.trim())}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAECEF] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo Lockup */}
        <Link
          href="/"
          className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg pr-1"
          aria-label="NusaTech Home"
        >
          <span className="sm:hidden">
            <NusaLogo size="sm" />
          </span>
          <span className="hidden sm:inline-flex">
            <NusaLogo size="md" />
          </span>
        </Link>

        {/* Inline Search with Live Suggestions (Desktop) */}
        <form onSubmit={handleSearch} className="relative hidden max-w-xs flex-1 lg:block">
          <label htmlFor="nav-search" className="sr-only">
            {t.searchPlaceholder}
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nusa-muted)]"
            aria-hidden="true"
          />
          <input
            id="nav-search"
            type="search"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="h-10 w-full rounded-full border border-[#EAECEF] bg-[#F4F5F7] pl-10 pr-4 text-sm text-[var(--nusa-ink)] placeholder:text-gray-400 focus:border-[var(--nusa-orange)] focus:bg-white"
          />
          {searchFocused && suggestions.length > 0 && (
            <ul className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-2xl border border-[#EAECEF] bg-white p-1.5 shadow-xl">
              {suggestions.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/products/${item.slug}`}
                    className="flex items-center gap-3 rounded-xl p-2 hover:bg-[var(--nusa-soft)]"
                  >
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#F4F5F7]">
                      <Image src={item.image_url} alt="" fill sizes="40px" className="object-contain p-1" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-bold text-[var(--nusa-ink)]">{item.name}</div>
                      <div className="text-[11px] font-semibold text-[var(--nusa-orange-dark)]">
                        {formatIDR(item.price_idr)}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </form>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Main navigation">
          {navLinks.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-xl px-3 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[var(--nusa-soft)] font-semibold text-[var(--nusa-orange-dark)]"
                    : "text-[var(--nusa-ink)] hover:bg-[#F4F5F7]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/admin"
              className={`inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-xl px-3 text-sm font-semibold transition-colors ${
                pathname.startsWith("/admin")
                  ? "bg-[var(--nusa-ink)] text-white"
                  : "bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)] hover:bg-[#ffe5d0]"
              }`}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Admin
            </Link>
          )}
        </nav>

        {/* Right Actions (Compact on Mobile, Full on Desktop) */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "id" : "en")}
            aria-label="Switch language between English and Bahasa Indonesia"
            className="hidden min-h-[40px] items-center gap-1 rounded-xl border border-[#EAECEF] px-2.5 text-xs font-bold text-[var(--nusa-ink)] hover:bg-[#F4F5F7] md:inline-flex"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
            <span>{lang.toUpperCase()}</span>
          </button>

          {userId && <NotificationBell userId={userId} />}

          <Link
            href="/wishlist"
            aria-label="Saved items"
            className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--nusa-ink)] hover:bg-[#F4F5F7] md:inline-flex"
          >
            <Heart className="h-5 w-5" aria-hidden="true" />
          </Link>

          <Link
            href="/cart"
            aria-label={`Cart (${cartCount} items)`}
            className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--nusa-ink)] hover:bg-[#F4F5F7]"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute right-1 top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--nusa-orange)] px-1 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            href={userEmail ? "/orders" : "/login"}
            className="ml-1 hidden min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--nusa-orange-dark)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#a64207] md:inline-flex"
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span>{userEmail ? t.account : t.signIn}</span>
          </Link>

          {userEmail && (
            <form action={signOutAction} className="hidden md:block">
              <button
                type="submit"
                aria-label="Log out"
                title="Log out"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#EAECEF] text-[var(--nusa-ink)] hover:bg-[#F4F5F7]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          )}

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#EAECEF] text-[var(--nusa-ink)] hover:bg-[#F4F5F7] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Search Strip on Home & Shop */}
      {(pathname === "/" || pathname === "/shop" || pathname === "/categories") && (
        <div className="border-t border-[#F0F1F3] bg-white px-4 py-2.5 lg:hidden">
          <form onSubmit={handleSearch} className="relative">
            <label htmlFor="mobile-nav-search" className="sr-only">
              {t.searchPlaceholder}
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nusa-muted)]"
              aria-hidden="true"
            />
            <input
              id="mobile-nav-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="h-10 w-full rounded-xl border border-[#EAECEF] bg-[#F4F5F7] pl-10 pr-4 text-sm text-[var(--nusa-ink)] placeholder:text-gray-400 focus:border-[var(--nusa-orange)] focus:bg-white"
            />
          </form>
        </div>
      )}

      {/* Mobile Slide-Down Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[#EAECEF] bg-white md:hidden"
          >
            <div className="space-y-4 px-4 py-4">
              <div className="grid grid-cols-2 gap-2">
                {navLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#EAECEF] bg-[#F7F8FA] px-3 text-sm font-semibold text-[var(--nusa-ink)] hover:border-[var(--nusa-orange)]"
                  >
                    {item.label}
                  </Link>
                ))}
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--nusa-ink)] px-3 text-sm font-semibold text-white"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Admin
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-2 gap-1.5 border-t border-[#EAECEF] pt-3">
                {extraMobileLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[40px] items-center rounded-lg px-2.5 text-sm text-[var(--nusa-muted)] hover:bg-[#F7F8FA] hover:text-[var(--nusa-ink)]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="flex items-center gap-2 border-t border-[#EAECEF] pt-3">
                <button
                  type="button"
                  onClick={() => setLang(lang === "en" ? "id" : "en")}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#EAECEF] px-4 text-xs font-bold text-[var(--nusa-ink)]"
                >
                  <Globe className="h-4 w-4 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
                  {lang === "en" ? "EN / ID" : "ID / EN"}
                </button>
                {userEmail ? (
                  <form action={signOutAction} className="flex-1">
                    <button
                      type="submit"
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Log out
                    </button>
                  </form>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-4 text-sm font-semibold text-white"
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    {t.signIn}
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
