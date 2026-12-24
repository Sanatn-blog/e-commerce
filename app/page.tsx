import HomePageClient from "./components/HomePageClient";
import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import { keepLastGoodPage } from "@/lib/pageData";
import Category from "@/models/Category";
import Carousel from "@/models/Carousel";

// Refresh at most once a minute, so new stock and prices show without a deploy
export const revalidate = 60;

type MongoDocument = {
  _id: { toString: () => string };
  [key: string]: unknown;
};

async function getProducts() {
  try {
    await connectDB();
    const products = await Product.find({})
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();

    // Convert MongoDB documents to plain objects and serialize dates
    return products.map((product) => {
      const doc = product as unknown as MongoDocument & {
        name: string;
        price: number;
        originalPrice?: number;
        category: string;
        stock?: number;
        images?: Array<{ public_id: string; url: string; _id?: unknown }>;
        createdAt: Date;
        updatedAt: Date;
      };
      return {
        ...doc,
        _id: doc._id.toString(),
        images:
          doc.images
            ?.filter((img) => img && img.public_id && img.url)
            .map((img) => ({
              public_id: img.public_id,
              url: img.url,
              // Explicitly exclude _id from subdocuments
            })) || [],
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
      };
    });
  } catch (error) {
    console.error("Failed to fetch products:", error);
    keepLastGoodPage(error);
    return [];
  }
}

async function getCategories() {
  try {
    await connectDB();
    const categories = await Category.find({
      isActive: true,
      parentCategory: null, // Only fetch main categories (no parent)
    })
      .sort({ order: 1 })
      .lean();

    return categories.map((category) => {
      const doc = category as unknown as MongoDocument & {
        name: string;
        slug: string;
        description?: string;
        image?: string;
        order: number;
      };
      return {
        _id: doc._id.toString(),
        name: doc.name,
        slug: doc.slug,
        description: doc.description || "",
        image: doc.image || "",
        order: doc.order,
      };
    });
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    keepLastGoodPage(error);
    return [];
  }
}

async function getCarousels() {
  try {
    await connectDB();
    const carousels = await Carousel.find({ isActive: true })
      .sort({ order: 1 })
      .lean();

    const mappedCarousels = carousels.map((carousel) => {
      const doc = carousel as unknown as MongoDocument & {
        title: string;
        subtitle?: string;
        image?: string;
        link: string;
        order: number;
        isActive: boolean;
      };
      const result = {
        _id: doc._id.toString(),
        title: doc.title,
        subtitle: doc.subtitle,
        image: doc.image || "",
        link: doc.link,
        order: doc.order,
        isActive: doc.isActive,
      };
      return result;
    });

    return mappedCarousels;
  } catch (error) {
    console.error("Failed to fetch carousels:", error);
    keepLastGoodPage(error);
    return [];
  }
}

export default async function Home() {
  const [products, categories, carousels] = await Promise.all([
    getProducts(),
    getCategories(),
    getCarousels(),
  ]);

  return (
    <HomePageClient
      products={products}
      categories={categories}
      carousels={carousels}
    />
  );
}
