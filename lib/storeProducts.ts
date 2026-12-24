import { categorySlugs } from "@/lib/productCategories";

export interface StoreProduct {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  stock: number;
  image: string;
  category: string;
  subcategory?: string;
  sizes: string[];
  colors: string[];
}

// The share of the original price taken off: 0.4 for 40% off, 0 if not on sale
export function discountOf({ price, originalPrice }: StoreProduct) {
  return originalPrice && originalPrice > price
    ? (originalPrice - price) / originalPrice
    : 0;
}

// Products under an older slug ("mens-clothing") count as the main one ("men")
export const mainCategory = (product: StoreProduct) =>
  categorySlugs(product.category)[0];

export const SORTS = {
  newest: "Newest first",
  discount: "Biggest discount",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
};

export type Sort = keyof typeof SORTS;

// Expects products newest first, the order the store pages load them in
export function sortProducts(products: StoreProduct[], sort: Sort) {
  if (sort === "newest") return products;
  return [...products].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    return discountOf(b) - discountOf(a);
  });
}
