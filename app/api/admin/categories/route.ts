import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Category from "@/models/Category";
import Product from "@/models/Product";
import { categorySlugs } from "@/lib/productCategories";
import { Types } from "mongoose";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

interface CategoryLean {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentCategory?: {
    _id: Types.ObjectId;
    name: string;
  } | null;
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export async function GET() {
  try {
    const unauthorized = await requireAdmin();
    if (unauthorized) return unauthorized;

    await connectDB();
    const [categories, counts] = await Promise.all([
      Category.find()
        .populate("parentCategory", "name")
        .sort({ order: 1, name: 1 })
        .lean() as unknown as Promise<CategoryLean[]>,
      Product.aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
    ]);
    const countBySlug = new Map(counts.map((c) => [c._id, c.count]));

    return NextResponse.json({
      success: true,
      categories: categories.map((cat) => ({
        ...cat,
        _id: cat._id.toString(),
        parentCategory: cat.parentCategory
          ? {
              _id: cat.parentCategory._id.toString(),
              name: cat.parentCategory.name,
            }
          : undefined,
        products: categorySlugs(cat.slug).reduce(
          (sum, slug) => sum + (countBySlug.get(slug) ?? 0),
          0
        ),
      })),
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const unauthorized = await requireAdmin();
    if (unauthorized) return unauthorized;

    await connectDB();
    const body = await request.json();

    const existingCategory = await Category.findOne({
      $or: [{ name: body.name }, { slug: body.slug }],
    });

    if (existingCategory) {
      return NextResponse.json(
        { success: false, error: "Category name or slug already exists" },
        { status: 400 }
      );
    }

    // Convert empty string to null for parentCategory
    if (body.parentCategory === "") {
      body.parentCategory = null;
    }

    const category = await Category.create(body);
    const plainCategory = category.toObject();

    // Every store page links to the categories
    revalidatePath("/", "layout");

    return NextResponse.json({
      success: true,
      category: {
        ...plainCategory,
        _id: plainCategory._id.toString(),
      },
    });
  } catch (error) {
    console.error("Error creating category:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create category" },
      { status: 500 }
    );
  }
}
