import { notFound } from "next/navigation";
import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import { getStoreProducts } from "@/lib/getStoreProducts";
import { categorySlugs } from "@/lib/productCategories";
import { getShopLinks } from "@/lib/shopLinks";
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

  const slugs = categorySlugs(product.category);
  const [relatedProducts, shopLinks] = await Promise.all([
    getStoreProducts({ category: { $in: slugs }, _id: { $ne: id } }, 4),
    getShopLinks(),
  ]);
  // A category that is turned off has no page to link to
  const categoryLink = shopLinks.find(({ href }) => href === `/${slugs[0]}`);

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
      parentLink={categoryLink ?? { href: "/products", label: "All products" }}
    />
  );
}
