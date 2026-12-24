import Link from "next/link";
import { Plus } from "lucide-react";
import { PRIMARY_BUTTON, PageHeader } from "../components/ui";
import PromoCodesTable from "./components/PromoCodesTable";

export default function PromoCodesPage() {
  return (
    <>
      <PageHeader
        title="Promo codes"
        description="Discount codes customers can use at checkout."
      >
        <Link href="/admin/promo-codes/add" className={PRIMARY_BUTTON}>
          <Plus size={16} />
          Add promo code
        </Link>
      </PageHeader>
      <PromoCodesTable />
    </>
  );
}
