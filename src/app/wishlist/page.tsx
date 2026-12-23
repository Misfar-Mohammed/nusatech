import { getActiveProducts } from "@/lib/catalog";
import { WishlistClient } from "@/components/WishlistClient";

export default async function WishlistPage() {
  const products = await getActiveProducts();
  return <WishlistClient products={products} />;
}
