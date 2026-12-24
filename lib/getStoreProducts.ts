import type { FilterQuery } from "mongoose";
import connectDB from "@/lib/mongodb";
import { keepLastGoodPage } from "@/lib/pageData";
import type { StoreProduct } from "@/lib/storeProducts";
import Product, { type IProduct } from "@/models/Product";

// The products a store page lists, newest first. A limit of 0 means all.
export async function getStoreProducts(
  filter: FilterQuery<IProduct> = {},
  limit = 0
): Promise<StoreProduct[]> {
  try {
    await connectDB();
    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    return products.map((product) => ({
      id: product._id.toString(),
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice ?? undefined,
      stock: product.stock,
      image: product.images?.[0]?.url ?? "",
      category: product.category,
      subcategory: product.subcategory || undefined,
      sizes: product.sizes ?? [],
      colors: product.colors ?? [],
    }));
  } catch (error) {
    console.error("Error fetching products:", error);
    keepLastGoodPage(error);
    return [];
  }
}
