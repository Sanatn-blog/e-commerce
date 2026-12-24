import ProductListing, { ListingHeader } from "../components/ProductListing";
import { getStoreProducts } from "@/lib/getStoreProducts";
import { requireActiveCategory } from "@/lib/shopLinks";

// Refresh at most once a minute, so new stock and prices show without a deploy
export const revalidate = 60;

export default async function KidsPage() {
  await requireActiveCategory("/kids");

  const products = await getStoreProducts({ category: "kids" });

  return (
    <ProductListing
      header={
        <ListingHeader
          title="Kids"
          description="Comfortable clothes that are ready for play."
        />
      }
      products={products}
      filterBy="subcategory"
      emptyTitle="No products here yet"
    />
  );
}
