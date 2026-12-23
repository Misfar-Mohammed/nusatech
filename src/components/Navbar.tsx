"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Search, ShoppingBag, Heart, User, ShieldCheck, LogOut, Globe } from "lucide-react";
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
  const { cartCount } = useStore();
  const { lang, setLang, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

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
    router.push(searchQuery.trim() ? `/shop?q=${encodeURIComponent(searchQuery.trim())}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAECEF] bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2.5 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[48px] shrink-0 items-center rounded-lg px-1"
          aria-label="NusaTech Home"
        >
          <NusaLogo size="md" />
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
            className="h-10 w-full rounded-full border border-[#EAECEF] bg-[#F7F8FA] pl-10 pr-4 text-sm text-[var(--nusa-ink)] placeholder:text-gray-400 focus:border-[var(--nusa-orange)] focus:bg-white"
          />
          {searchFocused && suggestions.length > 0 && (
            <ul className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-2xl border border-[#EAECEF] bg-white p-1.5 shadow-xl">
              {suggestions.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/products/${item.slug}`}
                    className="flex items-center gap-3 rounded-xl p-2 hover:bg-[var(--nusa-soft)]"
                  >
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#F7F8FA]">
                      <Image src={item.image_url} alt="" fill sizes="40px" className="object-cover" />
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

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Main navigation">
          {navLinks.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`min-h-[44px] inline-flex items-center rounded-xl px-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[var(--nusa-soft)] font-semibold text-[var(--nusa-orange-dark)]"
                    : "text-[var(--nusa-ink)] hover:bg-[#F7F8FA]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/admin"
              className={`min-h-[44px] inline-flex items-center gap-1 rounded-xl px-2.5 text-sm font-semibold transition-colors ${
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

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "id" : "en")}
            aria-label="Switch language between English and Bahasa Indonesia"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#EAECEF] px-2.5 text-xs font-bold text-[var(--nusa-ink)] hover:bg-[#F7F8FA]"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
            <span>{lang.toUpperCase()}</span>
          </button>

          {userId && <NotificationBell userId={userId} />}

          <Link
            href="/wishlist"
            aria-label="Saved items"
            className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--nusa-ink)] hover:bg-[#F7F8FA] sm:inline-flex"
          >
            <Heart className="h-5 w-5" aria-hidden="true" />
          </Link>
          <Link
            href="/cart"
            aria-label={`Cart (${cartCount} items)`}
            className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--nusa-ink)] hover:bg-[#F7F8FA]"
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
            className="ml-1 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--nusa-orange-dark)] px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#a64207]"
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{userEmail ? t.account : t.signIn}</span>
          </Link>
          {userEmail && (
            <form action={signOutAction}>
              <button
                type="submit"
                aria-label="Log out"
                title="Log out"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#EAECEF] text-[var(--nusa-ink)] hover:bg-[#F7F8FA]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
}
