import Image from "next/image";
import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import { TEXT_ACTION } from "./formStyles";

export interface OrderItem {
  // Cart items have the product's id here, saved orders in productId
  _id: string;
  productId?: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  size?: string;
  color?: string;
}

export function OrderItemImage({ image }: { image: string }) {
  // Orders for a product without a photo are saved with a placeholder path
  const hasImage = image && !image.startsWith("/placeholder");

  return (
    <span className="relative flex h-16 w-13 shrink-0 items-center justify-center overflow-hidden rounded-md bg-gray-100">
      {hasImage ? (
        <Image src={image} alt="" fill sizes="52px" className="object-cover" />
      ) : (
        <ImageIcon className="h-5 w-5 text-gray-300" aria-hidden="true" />
      )}
    </span>
  );
}

export default function OrderItems({
  items,
  buyAgain = false,
}: {
  items: OrderItem[];
  buyAgain?: boolean;
}) {
  return (
    <ul className="mt-4 space-y-4">
      {items.map((item) => (
        <li
          key={`${item._id}-${item.size ?? ""}-${item.color ?? ""}`}
          className="flex break-inside-avoid gap-3 text-sm"
        >
          <OrderItemImage image={item.image} />
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 font-medium text-gray-900">
              {item.productId ? (
                <Link
                  href={`/product/${item.productId}`}
                  className="hover:underline"
                >
                  {item.name}
                </Link>
              ) : (
                item.name
              )}
            </span>
            <span className="block text-gray-600 capitalize">
              {[
                item.size && `Size ${item.size}`,
                item.color,
                `Qty ${item.quantity}`,
              ]
                .filter(Boolean)
                .join(", ")}
            </span>
            {buyAgain && item.productId && (
              <Link
                href={`/product/${item.productId}`}
                aria-label={`Buy ${item.name} again`}
                className={`inline-block py-1 print:hidden ${TEXT_ACTION}`}
              >
                Buy again
              </Link>
            )}
          </span>
          <span className="font-medium text-gray-900 tabular-nums">
            {formatCurrency(item.price * item.quantity)}
          </span>
        </li>
      ))}
    </ul>
  );
}
