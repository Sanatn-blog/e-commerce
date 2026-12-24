import mongoose from "mongoose";
import Product from "@/models/Product";
import { getOrderTotals } from "@/lib/pricing";
import { findUsablePromo } from "@/lib/promoCodes";
import { OrderError } from "@/lib/orderError";
import { outOfStockError } from "@/lib/stock";

export interface PricedItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
}

export interface PricedOrder {
  items: PricedItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  promoCode?: string;
}

const optionalText = (value: unknown) =>
  typeof value === "string" && value ? value : undefined;

// Prices a cart from the database. Only product ids, quantities, options and
// the promo code are taken from the browser, never prices or totals.
export async function priceOrder(
  cart: unknown,
  promoCode: unknown,
  expectedTotal: unknown
): Promise<PricedOrder> {
  if (!Array.isArray(cart) || cart.length === 0) {
    throw new OrderError("Your cart is empty");
  }

  const lines = cart.map((line) => {
    const productId = String(line?._id ?? "");
    const quantity = line?.quantity;
    if (
      !mongoose.isValidObjectId(productId) ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      throw new OrderError("Your cart has an invalid item");
    }
    return {
      productId,
      quantity: quantity as number,
      name: optionalText(line.name),
      size: optionalText(line.size),
      color: optionalText(line.color),
    };
  });

  const products = await Product.find({
    _id: { $in: lines.map((line) => line.productId) },
  })
    .select("name price images stock")
    .lean();
  const productsById = new Map(products.map((p) => [String(p._id), p]));

  const items = lines.map(({ productId, quantity, name, size, color }) => {
    const product = productsById.get(productId);
    if (!product) {
      throw new OrderError(
        `${name ?? "An item in your cart"} is no longer available. Please remove it from your cart.`,
        409
      );
    }
    return {
      productId,
      name: product.name,
      image: product.images?.[0]?.url || "/placeholder.jpg",
      price: product.price,
      quantity,
      size,
      color,
    };
  });

  // The same product can be on several lines in different sizes
  const wanted = new Map<string, number>();
  for (const { productId, quantity } of items) {
    wanted.set(productId, (wanted.get(productId) ?? 0) + quantity);
  }
  for (const [productId, quantity] of wanted) {
    const { name, stock } = productsById.get(productId)!;
    if (quantity > stock) throw outOfStockError(name, stock);
  }

  const { promo = null, error: promoError } =
    typeof promoCode === "string" && promoCode
      ? await findUsablePromo(promoCode)
      : {};

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totals = getOrderTotals(subtotal, promo);

  // Never charge an amount the customer hasn't seen
  if (
    typeof expectedTotal !== "number" ||
    Math.abs(expectedTotal - totals.total) >= 0.01
  ) {
    const reason = promoError ?? "Some prices in your cart have changed";
    throw new OrderError(
      `${reason}. Your new total is ₹${totals.total.toFixed(2)}. Please check it and place the order again.`,
      409,
      {
        total: totals.total,
        prices: Object.fromEntries(
          items.map((item) => [item.productId, item.price])
        ),
        promoRemoved: Boolean(promoError),
      }
    );
  }

  return {
    items,
    ...totals,
    promoCode: totals.discount > 0 ? promo?.code : undefined,
  };
}
