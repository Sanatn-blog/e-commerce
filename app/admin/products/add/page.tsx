import { PageHeader } from "../../components/ui";
import ProductForm from "../components/ProductForm";

export default function AddProductPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Add product"
        back={{ href: "/admin/products", label: "Products" }}
      />
      <ProductForm />
    </div>
  );
}
