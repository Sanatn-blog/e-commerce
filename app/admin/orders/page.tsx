import { Suspense } from "react";
import { Loading, PANEL, PageHeader } from "../components/ui";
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
            <Loading label="Loading orders" />
          </div>
        }
      >
        <OrdersTable />
      </Suspense>
    </>
  );
}
