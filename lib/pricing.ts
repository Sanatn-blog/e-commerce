// The rules of a promo code, without a fixed discount amount: the discount
// depends on the cart, so it is worked out again whenever the cart changes.
export interface PromoRules {
  code: string;
  discountType: string;
  discountValue: number;
  minPurchaseAmount: number;
  maxDiscountAmount: number | null;
  endDate: string;
}

export const FREE_SHIPPING_MIN = 500;
export const SHIPPING_FEE = 50;
const GST_RATE = 0.18;

const roundToPaise = (amount: number) => Math.round(amount * 100) / 100;

export function getDiscount(
  promo: Omit<PromoRules, "code" | "endDate"> | null,
  subtotal: number
) {
  if (!promo || subtotal < promo.minPurchaseAmount) return 0;

  let discount = promo.discountValue;
  if (promo.discountType === "percentage") {
    discount = (subtotal * promo.discountValue) / 100;
    if (promo.maxDiscountAmount) {
      discount = Math.min(discount, promo.maxDiscountAmount);
    }
  }
  return roundToPaise(Math.min(discount, subtotal));
}

// Used by the cart and checkout pages and by the server, so the customer is
// charged exactly what they were shown.
export function getOrderTotals(subtotal: number, promo: PromoRules | null) {
  const discount = getDiscount(promo, subtotal);
  const discounted = subtotal - discount;
  const shipping =
    subtotal === 0 || discounted >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
  const tax = roundToPaise(discounted * GST_RATE);
  const total = roundToPaise(discounted + shipping + tax);
  return { subtotal, discount, shipping, tax, total };
}
