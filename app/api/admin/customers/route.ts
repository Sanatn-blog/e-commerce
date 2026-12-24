import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Customer from "@/models/Customer";
import Order from "@/models/Order";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const [customers, totals] = await Promise.all([
      Customer.find({})
        .select("name email phone image isVerified createdAt lastLogin")
        .sort({ createdAt: -1 })
        .lean(),
      Order.aggregate<{ _id: string; orders: number; spent: number }>([
        {
          $group: {
            _id: "$customerId",
            orders: { $sum: 1 },
            // The customer pays nothing for a cancelled order
            spent: {
              $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 0, "$total"] },
            },
          },
        },
      ]),
    ]);
    const totalsById = new Map(totals.map((t) => [t._id, t]));

    return NextResponse.json({
      customers: customers.map((customer) => {
        const total = totalsById.get(String(customer._id));
        return {
          ...customer,
          orders: total?.orders ?? 0,
          spent: total?.spent ?? 0,
        };
      }),
    });
  } catch (error) {
    console.error("Error fetching customers:", error);
    return NextResponse.json(
      { error: "Failed to fetch customers" },
      { status: 500 }
    );
  }
}
