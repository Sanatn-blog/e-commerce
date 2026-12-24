import Link from "next/link";
import { Plus } from "lucide-react";
import { PRIMARY_BUTTON, PageHeader } from "../components/ui";
import CategoriesTable from "./components/CategoriesTable";

export default function CategoriesPage() {
  return (
    <>
      <PageHeader
        title="Categories"
        description="How products are grouped in your store."
      >
        <Link href="/admin/categories/add" className={PRIMARY_BUTTON}>
          <Plus size={16} />
          Add category
        </Link>
      </PageHeader>
      <CategoriesTable />
    </>
  );
}
