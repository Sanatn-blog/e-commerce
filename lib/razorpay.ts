import crypto from "crypto";

// Razorpay signs "orderId|paymentId" with our secret, so a valid signature
// proves that this order was paid.
export function isValidPaymentSignature(
  orderId: unknown,
  paymentId: unknown,
  signature: unknown
) {
  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    typeof signature !== "string"
  ) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${orderId}|${paymentId}`)
    .digest();
  const received = Buffer.from(signature, "hex");

  return (
    received.length === expected.length &&
    crypto.timingSafeEqual(received, expected)
  );
}
