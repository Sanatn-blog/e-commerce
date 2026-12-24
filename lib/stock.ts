import type { ClientSession } from "mongoose";
import Product from "@/models/Product";
import { OrderError } from "@/lib/orderError";

interface StockLine {
  productId: string;
  name: string;
  quantity: number;
}

export function outOfStockError(name: string, stock: number) {
  return new OrderError(
    stock > 0
      ? `Only ${stock} of ${name} left in stock. Please reduce the quantity in your cart.`
      : `${name} is out of stock. Please remove it from your cart.`,
    409
  );
}

// Takes the full quantity, or throws if there isn't enough. The check and the
// update are a single operation so two orders can't take the same item.
export async function takeStock(line: StockLine, session: ClientSession) {
  const { productId, name, quantity } = line;
  const updated = await Product.findOneAndUpdate(
    { _id: productId, stock: { $gte: quantity } },
    { $inc: { stock: -quantity } },
    { session }
  );
  if (updated) return quantity;

  const product = await Product.findById(productId)
    .select("stock")
    .session(session);
  throw outOfStockError(name, product?.stock ?? 0);
}

// For orders that are already paid: takes what there is, down to zero, and
// returns how many that was.
export async function takeAvailableStock(
  { productId, quantity }: StockLine,
  session: ClientSession
) {
  const product = await Product.findById(productId)
    .select("stock")
    .session(session);
  const taken = Math.min(Math.max(product?.stock ?? 0, 0), quantity);
  if (taken > 0) {
    await Product.updateOne(
      { _id: productId },
      { $inc: { stock: -taken } },
      { session }
    );
  }
  return taken;
}

export async function returnStock(
  productId: string,
  quantity: number,
  session: ClientSession
) {
  await Product.updateOne(
    { _id: productId },
    { $inc: { stock: quantity } },
    { session }
  );
}
