import Link from "next/link";

const FAQS = [
  {
    q: "How do I pay for my order?",
    a: "Choose Cash on Delivery (pay the courier when your package arrives) or Demo Bank Transfer. This student project never collects real card numbers.",
  },
  {
    q: "Can I cancel my order?",
    a: "Yes. Open My Orders, tap your order, and click Cancel Order while the status is still Pending. Your reserved stock is returned immediately.",
  },
  {
    q: "How do live order updates work?",
    a: "When our team accepts, packs, ships, or delivers your order, your My Orders page updates automatically without refreshing.",
  },
  {
    q: "When can I leave a product review?",
    a: "To keep reviews honest, you can rate and review an item from your order page only after the order is marked Delivered.",
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Help &amp; FAQ</h1>
      <p className="mt-1.5 text-base text-[var(--nusa-muted)]">
        Quick answers about ordering, delivery, and warranty at NusaTech.
      </p>

      <div className="mt-8 space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="rounded-2xl border border-[var(--nusa-border)] bg-white p-6">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">{item.q}</h2>
            <p className="mt-2 text-base text-[var(--nusa-muted)]">{item.a}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-[var(--nusa-border)] bg-[var(--nusa-soft)] p-6">
        <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Still need help?</h2>
        <p className="mt-1 text-sm text-[var(--nusa-muted)]">
          Reach our support team directly on the contact page.
        </p>
        <Link
          href="/contact"
          className="mt-4 inline-flex min-h-[48px] items-center rounded-xl bg-[var(--nusa-orange-dark)] px-5 text-sm font-semibold text-white hover:bg-[#a64207]"
        >
          Contact NusaTech
        </Link>
      </div>
    </div>
  );
}
