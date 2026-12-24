import { Suspense } from "react";
import { OrdersSkeleton } from "../components/skeletons";
import { PANEL, PageHeader } from "../components/ui";
import OrdersTable from "./components/OrdersTable";

export default function OrdersPage() {
  return (
    <>
      <PageHeader
        title="Orders"
        description="Track orders and update their status."
      />
      <Suspense
        fallback={
          <div className={PANEL}>
            <OrdersSkeleton />
          </div>
        }
      >
        <OrdersTable />
      </Suspense>
    </>
  );
}
