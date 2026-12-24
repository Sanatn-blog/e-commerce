import ProductListing, { ListingHeader } from "../components/ProductListing";
import { getStoreProducts } from "@/lib/getStoreProducts";
import { categorySlugs } from "@/lib/productCategories";
import { requireActiveCategory } from "@/lib/shopLinks";

// Refresh at most once a minute, so new stock and prices show without a deploy
export const revalidate = 60;

export default async function MenPage() {
  await requireActiveCategory("/men");

  const products = await getStoreProducts({
    category: { $in: categorySlugs("men") },
  });

  return (
    <ProductListing
      header={
        <ListingHeader
          title="Men"
          description="Shirts, trousers and jackets for every day."
        />
      }
      products={products}
      filterBy="subcategory"
      emptyTitle="No products here yet"
    />
  );
}
