"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, ShoppingBag, Heart, User, ShieldCheck, LogOut } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { useStore } from "@/lib/store";
import { NusaLogo } from "@/components/NusaLogo";

interface NavbarProps {
  userEmail?: string | null;
  isAdmin?: boolean;
}

export function Navbar({ userEmail, isAdmin }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount } = useStore();
  const [searchQuery, setSearchQuery] = useState("");

  if (pathname === "/login" || pathname === "/register" || pathname === "/forgot-password") {
    return null;
  }

  const navLinks = [
    { href: "/shop", label: "Shop" },
    { href: "/categories", label: "Categories" },
    { href: "/compare", label: "Compare" },
    { href: "/finder", label: "Phone Finder" },
    { href: "/orders", label: "Orders" },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAECEF] bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[48px] shrink-0 items-center rounded-lg px-1"
          aria-label="NusaTech Home"
        >
          <NusaLogo size="md" />
        </Link>

        {/* Inline Search Bar (Desktop) */}
        <form onSubmit={handleSearch} className="relative hidden max-w-xs flex-1 lg:block">
          <label htmlFor="nav-search" className="sr-only">
            Search phones and accessories
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nusa-muted)]"
            aria-hidden="true"
          />
          <input
            id="nav-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search phones, earbuds..."
            className="h-10 w-full rounded-full border border-[#EAECEF] bg-[#F7F8FA] pl-10 pr-4 text-sm text-[var(--nusa-ink)] placeholder:text-gray-400 focus:border-[var(--nusa-orange)] focus:bg-white"
          />
        </form>

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Main navigation">
          {navLinks.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`min-h-[44px] inline-flex items-center rounded-xl px-3 text-sm font-medium transition-colors ${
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
              className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition-colors ${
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
          <Link
            href="/shop"
            aria-label="Search shop"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--nusa-ink)] hover:bg-[#F7F8FA] lg:hidden"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </Link>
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
            className="ml-1 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#a64207]"
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{userEmail ? "Account" : "Sign In"}</span>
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
