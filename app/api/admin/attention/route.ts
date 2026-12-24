import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { LOW_STOCK } from "@/lib/lowStock";
import connectDB from "@/lib/mongodb";
import Contact from "@/models/Contact";
import Order from "@/models/Order";
import Product from "@/models/Product";

// What is waiting for the admin: shown in the sidebar and on the dashboard
export async function GET() {
  try {
    const unauthorized = await requireAdmin();
    if (unauthorized) return unauthorized;

    await connectDB();

    const lowStock = { stock: { $lte: LOW_STOCK } };
    const [pendingOrders, newMessages, lowStockCount, lowStockProducts] =
      await Promise.all([
        Order.countDocuments({ status: "pending" }),
        Contact.countDocuments({ status: "new" }),
        Product.countDocuments(lowStock),
        Product.find(lowStock)
          .sort({ stock: 1, name: 1 })
          .limit(5)
          .select("name stock")
          .lean(),
      ]);

    return NextResponse.json({
      pendingOrders,
      newMessages,
      lowStockCount,
      lowStockProducts: lowStockProducts.map((product) => ({
        id: String(product._id),
        name: product.name,
        stock: product.stock,
      })),
    });
  } catch (error) {
    console.error("Error fetching attention counts:", error);
    return NextResponse.json(
      { error: "Failed to fetch attention counts" },
      { status: 500 }
    );
  }
}
