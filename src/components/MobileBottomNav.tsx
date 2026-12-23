"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ShoppingBag, Package, User } from "lucide-react";

interface MobileBottomNavProps {
  userEmail?: string | null;
}

export function MobileBottomNav({ userEmail }: MobileBottomNavProps) {
  const pathname = usePathname();

  if (pathname === "/login" || pathname === "/register" || pathname === "/forgot-password") {
    return null;
  }

  const tabs = [
    { href: "/", label: "Home", icon: Home },
    { href: "/categories", label: "Categories", icon: LayoutGrid },
    { href: "/cart", label: "Cart", icon: ShoppingBag },
    { href: "/orders", label: "Orders", icon: Package },
    { href: userEmail ? "/orders" : "/login", label: userEmail ? "Account" : "Sign In", icon: User },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--nusa-border)] bg-white/95 backdrop-blur-sm md:hidden"
    >
      <div className="grid grid-cols-5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === "/"
              ? pathname === "/"
              : pathname === tab.href || pathname.startsWith(tab.href + "/");
          return (
            <Link
              key={tab.label}
              href={tab.href}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                active ? "text-[var(--nusa-orange-dark)]" : "text-[var(--nusa-muted)]"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
