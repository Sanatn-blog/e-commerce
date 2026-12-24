import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import connectDB from "@/lib/mongodb";
import { getCustomerSession } from "@/lib/customerAuth";
import { OrderError } from "@/lib/orderError";
import { priceOrder } from "@/lib/orderPricing";
import PendingPayment from "@/models/PendingPayment";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: NextRequest) {
  try {
    const customer = await getCustomerSession();
    if (!customer) {
      return NextResponse.json(
        { error: "Please log in to continue" },
        { status: 401 }
      );
    }

    const { items, promoCode, expectedTotal } = await req.json();

    await connectDB();
    const order = await priceOrder(items, promoCode, expectedTotal);

    const payment = await razorpay.orders.create({
      amount: Math.round(order.total * 100), // Razorpay expects amount in paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    await PendingPayment.create({
      razorpayOrderId: payment.id,
      customerId: customer.customerId,
      order,
    });

    return NextResponse.json({
      orderId: payment.id,
      amount: payment.amount,
      currency: payment.currency,
    });
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json(
        { error: error.message, ...error.body },
        { status: error.status }
      );
    }
    console.error("Razorpay order creation error:", error);
    return NextResponse.json(
      { error: "Could not start the payment. Please try again." },
      { status: 500 }
    );
  }
}
