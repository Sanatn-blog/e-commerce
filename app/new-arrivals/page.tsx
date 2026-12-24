import ProductListing, { ListingHeader } from "../components/ProductListing";
import { getStoreProducts } from "@/lib/getStoreProducts";

// Refresh at most once a minute, so new stock and prices show without a deploy
export const revalidate = 60;

const NEW_FOR_DAYS = 30;

export default async function NewArrivalsPage() {
  const since = new Date();
  since.setDate(since.getDate() - NEW_FOR_DAYS);
  const products = await getStoreProducts({ createdAt: { $gte: since } });

  return (
    <ProductListing
      header={
        <ListingHeader
          title="New arrivals"
          description={`Styles added in the last ${NEW_FOR_DAYS} days.`}
        />
      }
      products={products}
      filterBy="category"
      emptyTitle="No new products this month"
    />
  );
}
