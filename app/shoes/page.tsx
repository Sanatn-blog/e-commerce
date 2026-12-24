import ProductListing, { ListingHeader } from "../components/ProductListing";
import { getStoreProducts } from "@/lib/getStoreProducts";
import { requireActiveCategory } from "@/lib/shopLinks";

// Refresh at most once a minute, so new stock and prices show without a deploy
export const revalidate = 60;

export default async function ShoesPage() {
  await requireActiveCategory("/shoes");

  const products = await getStoreProducts({ category: "shoes" });

  return (
    <ProductListing
      header={
        <ListingHeader
          title="Shoes"
          description="Sneakers, running shoes and formal pairs."
        />
      }
      products={products}
      filterBy="subcategory"
      emptyTitle="No products here yet"
    />
  );
}
