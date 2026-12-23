import { getActiveProducts } from "@/lib/catalog";
import { CompareClient } from "@/components/CompareClient";

interface ComparePageProps {
  searchParams: Promise<{ p1?: string }>;
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const [{ p1 }, products] = await Promise.all([searchParams, getActiveProducts()]);
  const phones = products.filter((p) => p.category === "phones");

  return <CompareClient phones={phones} initialSlug={p1} />;
}
