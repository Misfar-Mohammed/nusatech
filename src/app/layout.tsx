import type { Metadata } from "next";
import { Poppins, Public_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Footer } from "@/components/Footer";
import { SplashOnboarding } from "@/components/SplashOnboarding";
import { MotionShell } from "@/components/MotionShell";
import { StoreProvider } from "@/lib/store";
import { LanguageProvider } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { getActiveProducts } from "@/lib/catalog";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "NusaTech — Phones & Accessories for Indonesia",
  description:
    "Shop phones, earbuds, smartwatches, and chargers in Indonesia with clear Rupiah pricing and live order tracking.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let userId: string | null = null;
  let userEmail: string | null = null;
  let isAdmin = false;

  const [products] = await Promise.all([getActiveProducts()]);

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      userId = user.id;
      userEmail = user.email ?? null;
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      isAdmin = profile?.role === "admin";
    }
  } catch {
    // Allow rendering when Supabase session is unavailable
  }

  return (
    <html
      lang="en"
      className={`${poppins.variable} ${publicSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col overflow-x-hidden bg-[#F7F8FA] text-[var(--nusa-ink)]">
        <LanguageProvider>
          <StoreProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--nusa-orange-dark)] focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
            >
              Skip to main content
            </a>
            <SplashOnboarding />
            <Navbar
              userId={userId}
              userEmail={userEmail}
              isAdmin={isAdmin}
              products={products}
            />
            <main id="main-content" className="flex-1 flex flex-col">
              <MotionShell>{children}</MotionShell>
            </main>
            <Footer />
            <MobileBottomNav userEmail={userEmail} />
          </StoreProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
