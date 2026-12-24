import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { findUsablePromo } from "@/lib/promoCodes";

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const { code, cartTotal } = await request.json();

    if (typeof code !== "string" || !code.trim()) {
      return NextResponse.json(
        { error: "Promo code is required" },
        { status: 400 }
      );
    }

    const { promo, error } = await findUsablePromo(code);
    if (!promo) {
      return NextResponse.json({ error }, { status: 400 });
    }

    // Check minimum purchase amount
    if (cartTotal < promo.minPurchaseAmount) {
      return NextResponse.json(
        {
          error: `Minimum purchase amount of ₹${promo.minPurchaseAmount} required`,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      promoCode: promo,
      message: "Promo code applied successfully",
    });
  } catch (error) {
    console.error("Error validating promo code:", error);
    return NextResponse.json(
      { error: "Failed to validate promo code" },
      { status: 500 }
    );
  }
}
