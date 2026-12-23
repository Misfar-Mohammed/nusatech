import { getActiveProducts } from "@/lib/catalog";
import { FinderClient } from "@/components/FinderClient";

export default async function PhoneFinderPage() {
  const products = await getActiveProducts();
  const phones = products.filter((p) => p.category === "phones");

  return <FinderClient phones={phones} />;
}
