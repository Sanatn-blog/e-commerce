import { PageHeader } from "../../components/ui";
import PromoCodeForm from "../components/PromoCodeForm";

export default function AddPromoCodePage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Add promo code" back={{ href: "/admin/promo-codes", label: "Promo codes" }} />
      <PromoCodeForm />
    </div>
  );
}
