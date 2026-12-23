import Link from "next/link";
import { NusaLogo } from "@/components/NusaLogo";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#EAECEF] bg-white pb-24 md:pb-10">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <NusaLogo size="md" />
          <p className="mt-3 max-w-md text-sm text-[var(--nusa-muted)]">
            Honest phone and accessory store for Indonesia. Clear pricing in Rupiah, official
            warranty support, and cash on delivery or bank transfer.
          </p>
          <p className="mt-4 inline-block rounded-lg border border-[#EAECEF] bg-[#F7F8FA] px-3 py-1.5 text-xs font-medium text-[var(--nusa-ink)]">
            University HCI Student Project — Sample catalog data and demo checkout only.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-[var(--nusa-ink)]">Shop</h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--nusa-muted)]">
            <li>
              <Link href="/shop" className="inline-flex min-h-[36px] items-center hover:text-[var(--nusa-orange-dark)]">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/categories" className="inline-flex min-h-[36px] items-center hover:text-[var(--nusa-orange-dark)]">
                Categories
              </Link>
            </li>
            <li>
              <Link href="/compare" className="inline-flex min-h-[36px] items-center hover:text-[var(--nusa-orange-dark)]">
                Compare Phones
              </Link>
            </li>
            <li>
              <Link href="/finder" className="inline-flex min-h-[36px] items-center hover:text-[var(--nusa-orange-dark)]">
                Phone Finder
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-[var(--nusa-ink)]">Programs &amp; Help</h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--nusa-muted)]">
            <li>
              <Link href="/student-discount" className="inline-flex min-h-[36px] items-center hover:text-[var(--nusa-orange-dark)]">
                Student Discount
              </Link>
            </li>
            <li>
              <Link href="/bulk-orders" className="inline-flex min-h-[36px] items-center hover:text-[var(--nusa-orange-dark)]">
                Business Bulk Orders
              </Link>
            </li>
            <li>
              <Link href="/help" className="inline-flex min-h-[36px] items-center hover:text-[var(--nusa-orange-dark)]">
                Help &amp; FAQ
              </Link>
            </li>
            <li>
              <Link href="/warranty" className="inline-flex min-h-[36px] items-center hover:text-[var(--nusa-orange-dark)]">
                Warranty Lookup
              </Link>
            </li>
            <li>
              <Link href="/trade-in" className="inline-flex min-h-[36px] items-center hover:text-[var(--nusa-orange-dark)]">
                Phone Trade-In
              </Link>
            </li>
            <li>
              <Link href="/support" className="inline-flex min-h-[36px] items-center hover:text-[var(--nusa-orange-dark)]">
                Support Messages
              </Link>
            </li>
            <li>
              <Link href="/contact" className="inline-flex min-h-[36px] items-center hover:text-[var(--nusa-orange-dark)]">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
