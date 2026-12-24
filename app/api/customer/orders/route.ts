import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCustomerSession, verifyCustomerToken } from "@/lib/customerAuth";
import connectDB from "@/lib/mongodb";
import Order, { type IOrder } from "@/models/Order";
import PendingPayment from "@/models/PendingPayment";
import { notifyNewOrder, notifyStockShortage } from "@/lib/notificationHelper";
import { OrderError } from "@/lib/orderError";
import { priceOrder, type PricedOrder } from "@/lib/orderPricing";
import { takeAvailableStock, takeStock } from "@/lib/stock";
import { addPromoUse, claimPromoUse } from "@/lib/promoCodes";
import { isValidPaymentSignature } from "@/lib/razorpay";

export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("customer-token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const customer = await verifyCustomerToken(token);
    if (!customer) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    console.log("Fetching orders for customer:", customer.customerId);

    const orders = await Order.find({ customerId: customer.customerId }).sort({
      createdAt: -1,
    });

    console.log("Found orders:", orders.length);

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

function orderResponse(order: IOrder) {
  return NextResponse.json({
    success: true,
    order: {
      id: order._id,
      orderNumber: order.orderNumber,
      total: order.total,
      status: order.status,
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const customer = await getCustomerSession();
    if (!customer) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      items,
      promoCode,
      expectedTotal,
      customerDetails,
      paymentMethod,
      paymentDetails,
    } = await req.json();

    if (
      !customerDetails ||
      (paymentMethod !== "cod" && paymentMethod !== "razorpay")
    ) {
      return NextResponse.json(
        { error: "Missing required order information" },
        { status: 400 }
      );
    }

    const db = await connectDB();

    const isPaid = paymentMethod === "razorpay";
    let priced: PricedOrder;

    if (isPaid) {
      const { orderId, paymentId, signature } = paymentDetails ?? {};
      if (!isValidPaymentSignature(orderId, paymentId, signature)) {
        throw new OrderError("Payment verification failed");
      }

      // The same payment sent twice must not create a second order
      const existing = await Order.findOne({
        razorpayOrderId: orderId,
        customerId: customer.customerId,
      });
      if (existing) return orderResponse(existing);

      const pending = await PendingPayment.findOne({
        razorpayOrderId: orderId,
        customerId: customer.customerId,
      }).lean();
      if (!pending) throw new OrderError("Payment not found", 404);
      priced = pending.order;
    } else {
      priced = await priceOrder(items, promoCode, expectedTotal);
    }

    const orderNumber = `ORD-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 11)
      .toUpperCase()}`;

    const order: IOrder = new Order({
      ...priced,
      customerId: customer.customerId,
      orderNumber,
      status: "pending", // Valid values: pending, processing, shipped, delivered, cancelled
      shippingAddress: {
        fullName: customerDetails.name,
        phone: customerDetails.phone,
        addressLine1: customerDetails.address,
        addressLine2: customerDetails.address2 || "",
        landmark: customerDetails.landmark || "",
        city: customerDetails.city,
        state: customerDetails.state,
        zipCode: customerDetails.zipCode,
        country: "India",
      },
      paymentMethod,
      paymentStatus: isPaid ? "paid" : "pending",
      razorpayOrderId: isPaid ? paymentDetails.orderId : undefined,
      razorpayPaymentId: isPaid ? paymentDetails.paymentId : undefined,
    });

    try {
      // Stock, promo use and order are saved together or not at all
      await db.connection.transaction(async (session) => {
        if (isPaid) {
          // The customer has already paid, so the order goes through even if
          // the stock or the promo code ran out during the payment.
          for (const item of order.items) {
            item.stockTaken = await takeAvailableStock(item, session);
          }
          if (priced.promoCode) await addPromoUse(priced.promoCode, session);
        } else {
          for (const item of order.items) {
            item.stockTaken = await takeStock(item, session);
          }
          if (
            priced.promoCode &&
            !(await claimPromoUse(priced.promoCode, session))
          ) {
            throw new OrderError(
              "This promo code has reached its usage limit. Please remove it from your cart.",
              409
            );
          }
        }
        await order.save({ session });
      });
    } catch (error) {
      // The same payment was sent twice at once and the other request won
      const existing =
        isPaid &&
        (error as { code?: number }).code === 11000 &&
        (await Order.findOne({ razorpayOrderId: paymentDetails.orderId }));
      if (existing) return orderResponse(existing);
      throw error;
    }

    const short = order.items.filter(
      (item) => (item.stockTaken ?? 0) < item.quantity
    );
    if (short.length > 0) {
      await notifyStockShortage(
        String(order._id),
        order.orderNumber,
        short.map((item) => item.name)
      );
    }

    // Create notification for new order
    await notifyNewOrder(String(order._id), order.orderNumber);

    return orderResponse(order);
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json(
        { error: error.message, ...error.body },
        { status: error.status }
      );
    }
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}
