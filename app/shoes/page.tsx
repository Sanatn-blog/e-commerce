import CategoryProductsClient from "../components/CategoryProductsClient";
import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import { keepLastGoodPage } from "@/lib/pageData";

// Refresh at most once a minute, so new stock and prices show without a deploy
export const revalidate = 60;

async function getShoesProducts() {
  try {
    await connectDB();
    const products = await Product.find({ category: "shoes" })
      .sort({ createdAt: -1 })
      .lean();
    return products.map((product) => ({
      id: product._id.toString(),
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      stock: product.stock,
      image: product.images?.[0]?.url || "",
      category: product.category,
      subcategory: product.subcategory,
      rating: 0,
      reviews: 0,
    }));
  } catch (error) {
    console.error("Error fetching shoes products:", error);
    keepLastGoodPage(error);
    return [];
  }
}

export default async function Shoes() {
  const products = await getShoesProducts();
  return (
    <>
      <div className="bg-linear-to-r from-teal-600 to-cyan-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Shoes Collection
          </h1>
          <p className="text-lg md:text-xl text-teal-100 max-w-2xl">
            Step into comfort and style. From athletic to casual, find the
            perfect pair for every occasion.
          </p>
        </div>
      </div>

      <CategoryProductsClient
        initialProducts={products}
        category="shoes"
        subcategories={["Sneakers", "Running", "Formal"]}
        ringColor="teal"
      />
    </>
  );
}
