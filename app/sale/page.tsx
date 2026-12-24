import ProductListing from "../components/ProductListing";
import { getStoreProducts } from "@/lib/getStoreProducts";
import { discountOf } from "@/lib/storeProducts";
import { requireActiveCategory } from "@/lib/shopLinks";

// Refresh at most once a minute, so new stock and prices show without a deploy
export const revalidate = 60;

export default async function SalePage() {
  await requireActiveCategory("/sale");

  // On sale means the price is lower than the original one
  const products = await getStoreProducts({
    $expr: { $gt: ["$originalPrice", "$price"] },
  });
  const biggestDiscount = Math.round(
    Math.max(0, ...products.map(discountOf)) * 100
  );

  return (
    <ProductListing
      header={
        <div className="rounded-2xl bg-rose-700 p-6 text-white sm:p-10">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Sale
          </h1>
          <p className="mt-2 text-rose-100 sm:text-lg">
            {biggestDiscount > 0
              ? `Up to ${biggestDiscount}% off selected styles.`
              : "Reduced prices on selected styles."}
          </p>
        </div>
      }
      products={products}
      filterBy="category"
      defaultSort="discount"
      emptyTitle="Nothing is on sale right now"
    />
  );
}
