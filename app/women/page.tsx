import ProductListing, { ListingHeader } from "../components/ProductListing";
import { getStoreProducts } from "@/lib/getStoreProducts";
import { categorySlugs } from "@/lib/productCategories";
import { requireActiveCategory } from "@/lib/shopLinks";

// Refresh at most once a minute, so new stock and prices show without a deploy
export const revalidate = 60;

export default async function WomenPage() {
  await requireActiveCategory("/women");

  const products = await getStoreProducts({
    category: { $in: categorySlugs("women") },
  });

  return (
    <ProductListing
      header={
        <ListingHeader
          title="Women"
          description="Dresses, tops and denim for every occasion."
        />
      }
      products={products}
      filterBy="subcategory"
      emptyTitle="No products here yet"
    />
  );
}
