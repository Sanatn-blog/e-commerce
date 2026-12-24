import { PageHeader } from "../../../components/ui";
import ProductForm from "../../components/ProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Edit product"
        back={{ href: "/admin/products", label: "Products" }}
      />
      <ProductForm key={id} productId={id} />
    </div>
  );
}
