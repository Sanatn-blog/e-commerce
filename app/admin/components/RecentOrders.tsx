import Link from "next/link";
import { formatCurrency } from "@/lib/currency";
import Card from "./Card";
import { OrderStatusBadge, formatDate } from "./ui";

export interface RecentOrder {
  id: string;
  orderNumber: string;
  customer: { name: string };
  date: string;
  total: number;
  status: string;
}

export default function RecentOrders({ orders }: { orders: RecentOrder[] }) {
  return (
    <Card
      title="Recent orders"
      link={{ href: "/admin/orders", label: "View all" }}
      className="lg:col-span-2"
    >
      {orders.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500">No orders yet</p>
      ) : (
        <ul className="-mx-2 divide-y divide-gray-100">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/admin/orders?orderId=${order.id}`}
                className="flex items-center gap-4 rounded-lg px-2 py-3 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-rose-600"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-gray-900">
                    {order.customer.name}
                  </span>
                  <span className="block truncate text-xs text-gray-500">
                    {order.orderNumber} · {formatDate(order.date)}
                  </span>
                </span>
                <OrderStatusBadge status={order.status} />
                <span className="min-w-16 shrink-0 text-right text-sm font-semibold text-gray-900 tabular-nums">
                  {formatCurrency(order.total)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
