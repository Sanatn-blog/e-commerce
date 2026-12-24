import { notFound } from "next/navigation";
import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import { getStoreProducts } from "@/lib/getStoreProducts";
import { categorySlugs } from "@/lib/productCategories";
import ProductDetailClient from "./ProductDetailClient";

async function getProduct(id: string) {
  try {
    await connectDB();
    const product = await Product.findById(id).lean();

    if (!product) {
      return null;
    }

    return {
      ...product,
      _id: product._id.toString(),
      images:
        product.images?.map((img: { public_id: string; url: string }) => ({
          public_id: img.public_id,
          url: img.url,
        })) || [],
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    };
  } catch (error) {
    console.error("Failed to fetch product:", error);
    return null;
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getStoreProducts(
    { category: { $in: categorySlugs(product.category) }, _id: { $ne: id } },
    4
  );

  return (
    <ProductDetailClient product={product} relatedProducts={relatedProducts} />
  );
}
