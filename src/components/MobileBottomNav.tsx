"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ShoppingBag, Package, User } from "lucide-react";
import { useStore } from "@/lib/store";

interface MobileBottomNavProps {
  userEmail?: string | null;
}

export function MobileBottomNav({ userEmail }: MobileBottomNavProps) {
  const pathname = usePathname();
  const { cartCount } = useStore();

  if (pathname === "/login" || pathname === "/register" || pathname === "/forgot-password") {
    return null;
  }

  const tabs = [
    { href: "/", label: "Home", icon: Home },
    { href: "/categories", label: "Categories", icon: LayoutGrid },
    { href: "/cart", label: "Cart", icon: ShoppingBag, badge: cartCount },
    { href: "/orders", label: "Orders", icon: Package },
    { href: userEmail ? "/orders" : "/login", label: userEmail ? "Account" : "Sign In", icon: User },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#EAECEF] bg-white/95 backdrop-blur-sm md:hidden"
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
              className={`relative flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? "font-semibold text-[var(--nusa-orange-dark)]" : "text-[var(--nusa-muted)]"
              }`}
            >
              <span className="relative">
                <Icon className="h-5 w-5" aria-hidden="true" />
                {tab.badge && tab.badge > 0 ? (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--nusa-orange)] px-1 text-[9px] font-bold text-white">
                    {tab.badge}
                  </span>
                ) : null}
              </span>
              <span className="truncate">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
