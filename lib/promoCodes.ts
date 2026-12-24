import type { ClientSession } from "mongoose";
import PromoCode from "@/models/PromoCode";
import type { PromoRules } from "@/lib/pricing";

type PromoResult =
  | { promo: PromoRules; error?: undefined }
  | { promo?: undefined; error: string };

// Looks a code up and checks everything except the minimum purchase, which
// depends on the cart (see getDiscount).
export async function findUsablePromo(code: string): Promise<PromoResult> {
  const promo = await PromoCode.findOne({ code: code.trim().toUpperCase() });
  const now = new Date();

  if (!promo) return { error: "Invalid promo code" };
  if (!promo.isActive) return { error: "This promo code is not active" };
  if (promo.startDate > now) {
    return { error: "This promo code is not yet active" };
  }
  if (promo.endDate < now) return { error: "This promo code has expired" };
  if (promo.usageLimit && promo.usedCount >= promo.usageLimit) {
    return { error: "This promo code has reached its usage limit" };
  }

  return {
    promo: {
      code: promo.code,
      discountType: promo.discountType,
      discountValue: promo.discountValue,
      minPurchaseAmount: promo.minPurchaseAmount ?? 0,
      maxDiscountAmount: promo.maxDiscountAmount ?? null,
      endDate: promo.endDate.toISOString(),
    },
  };
}

// Counts one use, unless that would pass the usage limit. The check and the
// increment are a single operation so two orders can't share the last use.
export async function claimPromoUse(code: string, session: ClientSession) {
  const claimed = await PromoCode.findOneAndUpdate(
    {
      code,
      $or: [
        { usageLimit: { $in: [null, 0] } },
        { $expr: { $lt: ["$usedCount", "$usageLimit"] } },
      ],
    },
    { $inc: { usedCount: 1 } },
    { session }
  );
  return claimed !== null;
}

export async function addPromoUse(code: string, session: ClientSession) {
  await PromoCode.updateOne({ code }, { $inc: { usedCount: 1 } }, { session });
}

export async function returnPromoUse(code: string, session: ClientSession) {
  await PromoCode.updateOne(
    { code, usedCount: { $gt: 0 } },
    { $inc: { usedCount: -1 } },
    { session }
  );
}
