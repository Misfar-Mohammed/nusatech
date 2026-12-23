import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--nusa-border)] bg-[var(--nusa-soft)] pb-24 md:pb-10">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <Image
            src="/nusatech-orange-transparent.svg"
            alt="NusaTech"
            width={136}
            height={34}
            className="h-8 w-auto"
          />
          <p className="mt-3 max-w-md text-sm text-[var(--nusa-muted)]">
            Honest phone and accessory store for Indonesia. Clear pricing in Rupiah, official
            warranty support, and cash on delivery or bank transfer.
          </p>
          <p className="mt-4 inline-block rounded-md border border-[var(--nusa-border)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--nusa-ink)]">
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
          <h2 className="text-sm font-semibold text-[var(--nusa-ink)]">Programs & Help</h2>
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
                Help & FAQ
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
