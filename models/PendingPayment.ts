import mongoose, { Schema, Document, Model } from "mongoose";
import type { PricedOrder } from "@/lib/orderPricing";

// What an online payment is for, saved when the payment starts. The order is
// built from this once paid, so it always matches the amount charged even if
// a price or promo code changes in between.
export interface IPendingPayment extends Document {
  razorpayOrderId: string;
  customerId: string;
  order: PricedOrder;
  createdAt: Date;
}

const PendingPaymentSchema = new Schema<IPendingPayment>({
  razorpayOrderId: { type: String, required: true, unique: true },
  customerId: { type: String, required: true },
  order: { type: Schema.Types.Mixed, required: true },
  createdAt: { type: Date, default: Date.now, expires: "30d" },
});

const PendingPayment: Model<IPendingPayment> =
  mongoose.models.PendingPayment ||
  mongoose.model<IPendingPayment>("PendingPayment", PendingPaymentSchema);

export default PendingPayment;
