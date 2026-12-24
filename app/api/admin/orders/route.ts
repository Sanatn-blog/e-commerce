import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { getSession } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Order, { ORDER_STATUSES, type IOrder } from "@/models/Order";
import Customer from "@/models/Customer";
import { notifyOrderDelivered } from "@/lib/notificationHelper";
import { OrderError } from "@/lib/orderError";
import { returnStock, takeStock } from "@/lib/stock";
import { addPromoUse, returnPromoUse } from "@/lib/promoCodes";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    // Fetch all orders sorted by creation date (newest first)
    // ?limit=6 returns only the latest six; without it, all of them
    const limit = Number(req.nextUrl.searchParams.get("limit")) || 0;
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .limit(Math.max(0, Math.floor(limit)))
      .lean();

    const customers = await Customer.find({
      _id: { $in: orders.map((o) => o.customerId).filter(isValidObjectId) },
    })
      .select("name email")
      .lean<{ _id: unknown; name?: string; email?: string }[]>();
    const customersById = new Map(customers.map((c) => [String(c._id), c]));

    const ordersWithCustomers = orders.map((order) => {
      const customer = customersById.get(order.customerId);

      return {
        id: String(order._id),
        orderNumber: order.orderNumber,
        customer: {
          name: customer?.name || order.shippingAddress.fullName,
          email: customer?.email || "N/A",
          phone: order.shippingAddress.phone,
        },
        date: order.createdAt,
        items: order.items.length,
        subtotal: order.subtotal,
        discount: order.discount,
        promoCode: order.promoCode,
        shipping: order.shipping,
        tax: order.tax,
        total: order.total,
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        shippingAddress: order.shippingAddress,
        orderItems: order.items,
      };
    });

    return NextResponse.json({ orders: ordersWithCustomers });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { orderId, status } = await req.json();

    if (!orderId || !status) {
      return NextResponse.json(
        { error: "Missing orderId or status" },
        { status: 400 }
      );
    }

    if (!ORDER_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Invalid order status" },
        { status: 400 }
      );
    }

    const db = await connectDB();

    // Cancelling puts the items back in stock and gives back the promo code
    // use, and undoing a cancellation takes them again. Saved together with the status or not at all.
    await db.connection.transaction(async (session) => {
      const previous: IOrder | null = await Order.findByIdAndUpdate(
        orderId,
        { status },
        { session }
      );
      if (!previous) throw new OrderError("Order not found", 404);

      const wasCancelled = previous.status === "cancelled";
      const isCancelled = status === "cancelled";
      if (wasCancelled === isCancelled) return;

      for (const { productId, name, stockTaken } of previous.items) {
        if (!stockTaken) continue;
        if (isCancelled) {
          await returnStock(productId, stockTaken, session);
        } else {
          await takeStock({ productId, name, quantity: stockTaken }, session);
        }
      }

      if (previous.promoCode) {
        // The customer already has this discount, so restoring the order
        // counts the use even if the code has reached its limit since.
        const updatePromo = isCancelled ? returnPromoUse : addPromoUse;
        await updatePromo(previous.promoCode, session);
      }
    });

    const order = await Order.findById(orderId);

    // Create notification when order is delivered
    if (status === "delivered") {
      await notifyOrderDelivered(order._id.toString(), order.orderNumber);
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    console.error("Error updating order:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
