import ProductListing, { ListingHeader } from "../components/ProductListing";
import { getStoreProducts } from "@/lib/getStoreProducts";
import { requireActiveCategory } from "@/lib/shopLinks";

// Refresh at most once a minute, so new stock and prices show without a deploy
export const revalidate = 60;

export default async function AccessoriesPage() {
  await requireActiveCategory("/accessories");

  const products = await getStoreProducts({ category: "accessories" });

  return (
    <ProductListing
      header={
        <ListingHeader
          title="Accessories"
          description="Bags, watches, eyewear and hats to finish your look."
        />
      }
      products={products}
      filterBy="subcategory"
      emptyTitle="No products here yet"
    />
  );
}
