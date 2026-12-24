import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ProductsSkeleton } from "../components/skeletons";
import {
  PANEL,
  PRIMARY_BUTTON,
  PageHeader,
} from "../components/ui";
import ProductsTable from "./components/ProductsTable";

export default function ProductsPage() {
  return (
    <>
      <PageHeader
        title="Products"
        description="Everything in your catalog, with prices and stock."
      >
        <Link href="/admin/products/add" className={PRIMARY_BUTTON}>
          <Plus size={16} />
          Add product
        </Link>
      </PageHeader>
      <Suspense
        fallback={
          <div className={PANEL}>
            <ProductsSkeleton />
          </div>
        }
      >
        <ProductsTable />
      </Suspense>
    </>
  );
}
