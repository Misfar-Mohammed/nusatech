"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Search, ShoppingBag, Heart, User, ShieldCheck, LogOut } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { useStore } from "@/lib/store";

interface NavbarProps {
  userEmail?: string | null;
  isAdmin?: boolean;
}

export function Navbar({ userEmail, isAdmin }: NavbarProps) {
  const pathname = usePathname();
  const { cartCount } = useStore();

  if (pathname === "/login" || pathname === "/register" || pathname === "/forgot-password") {
    return null;
  }

  const navLinks = [
    { href: "/shop", label: "Shop" },
    { href: "/categories", label: "Categories" },
    { href: "/compare", label: "Compare" },
    { href: "/finder", label: "Phone Finder" },
    { href: "/orders", label: "My Orders" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--nusa-border)] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-h-[48px] items-center gap-2.5 rounded-lg px-1"
          aria-label="NusaTech Home"
        >
          <Image
            src="/nusatech-orange-transparent.svg"
            alt="NusaTech"
            width={142}
            height={36}
            priority
            className="h-8 w-auto"
          />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navLinks.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`min-h-[48px] inline-flex items-center rounded-lg px-3.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)]"
                    : "text-[var(--nusa-ink)] hover:bg-[var(--nusa-soft)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/admin"
              className={`min-h-[48px] inline-flex items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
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

        <div className="flex items-center gap-1.5">
          <Link
            href="/shop"
            aria-label="Search phones and accessories"
            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg text-[var(--nusa-ink)] hover:bg-[var(--nusa-soft)]"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </Link>
          <Link
            href="/wishlist"
            aria-label="Saved items"
            className="hidden min-h-[48px] min-w-[48px] items-center justify-center rounded-lg text-[var(--nusa-ink)] hover:bg-[var(--nusa-soft)] sm:inline-flex"
          >
            <Heart className="h-5 w-5" aria-hidden="true" />
          </Link>
          <Link
            href="/cart"
            aria-label={`Cart (${cartCount} items)`}
            className="relative inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg text-[var(--nusa-ink)] hover:bg-[var(--nusa-soft)]"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--nusa-orange)] px-1 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          <Link
            href={userEmail ? "/orders" : "/login"}
            className="ml-1 inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[var(--nusa-orange-dark)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#a64207]"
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
                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg border border-[var(--nusa-border)] text-[var(--nusa-ink)] hover:bg-[var(--nusa-soft)]"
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
