import ProductsPageClient from "../components/ProductsPageClient";
import { getStoreProducts } from "@/lib/getStoreProducts";

// Refresh at most once a minute, so new stock and prices show without a deploy
export const revalidate = 60;

export default async function ProductsPage() {
  return <ProductsPageClient products={await getStoreProducts()} />;
}
