import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Customer, { type IAddress } from "@/models/Customer";
import Order from "@/models/Order";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { id } = await params;
    const customerId = id;

    // Fetch customer details
    const customer = await Customer.findById(customerId)
      .select("savedAddresses")
      .lean<{ savedAddresses?: IAddress[] }>();

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }

    // Fetch customer orders
    const ordersData = await Order.find({ customerId: customerId })
      .select("orderNumber total status createdAt items")
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Transform orders to include items count
    const orders = ordersData.map((order) => ({
      _id: order._id,
      orderNumber: order.orderNumber,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
      items: Array.isArray(order.items) ? order.items.length : 0,
    }));

    // The addresses the customer saved in their account, default first
    const addresses = (customer.savedAddresses ?? []).sort(
      (a, b) => Number(b.isDefault) - Number(a.isDefault)
    );

    // Calculate statistics
    const allOrders = await Order.find({ customerId: customerId }).lean();
    const totalOrders = allOrders.length;
    // The customer pays nothing for a cancelled order
    const keptOrders = allOrders.filter((order) => order.status !== "cancelled");
    const totalSpent = keptOrders.reduce(
      (sum, order) => sum + (order.total || 0),
      0
    );
    const averageOrderValue =
      keptOrders.length > 0 ? totalSpent / keptOrders.length : 0;

    return NextResponse.json({
      orders,
      addresses,
      stats: {
        totalOrders,
        totalSpent,
        averageOrderValue,
      },
    });
  } catch (error) {
    console.error("Error fetching customer details:", error);
    return NextResponse.json(
      { error: "Failed to fetch customer details" },
      { status: 500 }
    );
  }
}
