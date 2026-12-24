import { formatCurrencyWithDecimals } from "@/lib/currency";
import type { getOrderTotals } from "@/lib/pricing";

export default function OrderTotals({
  totals: { subtotal, discount, shipping, tax, total },
  promoCode,
}: {
  totals: ReturnType<typeof getOrderTotals>;
  promoCode?: string;
}) {
  return (
    <dl className="mt-6 space-y-3 border-t border-gray-200 pt-6 text-gray-600 tabular-nums">
      <div className="flex justify-between gap-4">
        <dt>Subtotal</dt>
        <dd className="text-gray-900">{formatCurrencyWithDecimals(subtotal)}</dd>
      </div>
      {discount > 0 && (
        <div className="flex justify-between gap-4 text-green-700">
          <dt>Discount{promoCode && ` (${promoCode})`}</dt>
          <dd>-{formatCurrencyWithDecimals(discount)}</dd>
        </div>
      )}
      <div className="flex justify-between gap-4">
        <dt>Shipping</dt>
        <dd className="text-gray-900">
          {shipping === 0 ? "Free" : formatCurrencyWithDecimals(shipping)}
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt>GST (18%)</dt>
        <dd className="text-gray-900">{formatCurrencyWithDecimals(tax)}</dd>
      </div>
      <div className="flex justify-between gap-4 border-t border-gray-200 pt-4 text-lg font-bold text-gray-900">
        <dt>Total</dt>
        <dd>{formatCurrencyWithDecimals(total)}</dd>
      </div>
    </dl>
  );
}
