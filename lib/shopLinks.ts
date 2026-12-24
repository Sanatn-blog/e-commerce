import { cache } from "react";
import { notFound } from "next/navigation";
import connectDB from "@/lib/mongodb";
import { categorySlugs } from "@/lib/productCategories";
import Category from "@/models/Category";

export interface ShopLink {
  href: string;
  label: string;
}

const NEW_ARRIVALS = { href: "/new-arrivals", label: "New Arrivals" };

// The categories that have a page in the store
const CATEGORY_LINKS: ShopLink[] = [
  { href: "/men", label: "Men" },
  { href: "/women", label: "Women" },
  { href: "/kids", label: "Kids" },
  { href: "/shoes", label: "Shoes" },
  { href: "/accessories", label: "Accessories" },
  { href: "/sale", label: "Sale" },
];

// New Arrivals isn't a category. It goes just before Sale, or last.
function withNewArrivals(links: ShopLink[]) {
  const sale = links.findIndex(({ href }) => href === "/sale");
  const at = sale === -1 ? links.length : sale;
  return [...links.slice(0, at), NEW_ARRIVALS, ...links.slice(at)];
}

// The shop links in the navbar and footer: the active main categories, with
// the names and order set in the admin panel. Read once per page render.
export const getShopLinks = cache(async (): Promise<ShopLink[]> => {
  try {
    await connectDB();
    const categories: { name: string; slug: string }[] = await Category.find({
      isActive: true,
      parentCategory: null,
    })
      .select("name slug")
      .sort({ order: 1, name: 1 })
      .lean<{ name: string; slug: string }[]>();

    return withNewArrivals(
      categories
        .map(({ name, slug }) => ({
          href: `/${categorySlugs(slug)[0]}`,
          label: name,
        }))
        .filter((link) =>
          CATEGORY_LINKS.some(({ href }) => href === link.href),
        ),
    );
  } catch (error) {
    // Every page has these links, so a database problem must not break them
    console.error("Failed to load the shop links:", error);
    return withNewArrivals(CATEGORY_LINKS);
  }
});

// Shows the "not found" page when the category of a store page is turned off
export async function requireActiveCategory(href: string) {
  const links = await getShopLinks();
  if (!links.some((link) => link.href === href)) notFound();
}
