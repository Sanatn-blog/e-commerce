import { PageHeader } from "../../../components/ui";
import CategoryForm from "../../components/CategoryForm";

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Edit category" back={{ href: "/admin/categories", label: "Categories" }} />
      <CategoryForm key={id} categoryId={id} />
    </div>
  );
}
