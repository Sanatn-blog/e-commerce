import { PageHeader } from "../../../components/ui";
import PromoCodeForm from "../../components/PromoCodeForm";

export default async function EditPromoCodePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Edit promo code" back={{ href: "/admin/promo-codes", label: "Promo codes" }} />
      <PromoCodeForm key={id} promoId={id} />
    </div>
  );
}
