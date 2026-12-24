import { formatCurrency } from "@/lib/currency";
import Card from "./Card";

export interface TopProduct {
  productId: string;
  name: string;
  quantity: number;
  revenue: number;
}

export default function TopProducts({
  products,
  link,
}: {
  products: TopProduct[];
  link?: { href: string; label: string };
}) {
  return (
    <Card
      title="Top products"
      description="By revenue, all time"
      link={link}
      className="lg:col-span-3"
    >
      {products.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500">No sales yet</p>
      ) : (
        <ol className="divide-y divide-gray-100">
          {products.map((product, index) => (
            <li
              key={product.productId}
              className="flex items-center gap-3 py-3 text-sm"
            >
              <span className="w-5 shrink-0 text-gray-500 tabular-nums">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 truncate font-medium text-gray-900">
                {product.name}
              </span>
              <span className="shrink-0 text-gray-600">
                {product.quantity.toLocaleString("en-IN")} sold
              </span>
              <span className="min-w-16 shrink-0 text-right font-semibold text-gray-900 tabular-nums">
                {formatCurrency(product.revenue)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
