import { PageHeader } from "../../components/ui";
import CategoryForm from "../components/CategoryForm";

export default function AddCategoryPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Add category" back={{ href: "/admin/categories", label: "Categories" }} />
      <CategoryForm />
    </div>
  );
}
