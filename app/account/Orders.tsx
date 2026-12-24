"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDate, OrderStatusBadge } from "../admin/components/ui";
import {
  ERROR_BOX,
  FOCUS,
  PRIMARY_BUTTON,
} from "../components/formStyles";
import { OrderItemImage, type OrderItem } from "../components/OrderItems";
import { formatCurrencyWithDecimals } from "@/lib/currency";

interface Order {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  total: number;
  status: string;
  createdAt: string;
}

const IMAGES_SHOWN = 4;

export default function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/customer/orders")
      .then((response) => {
        if (!response.ok) throw new Error(`Status ${response.status}`);
        return response.json();
      })
      .then((data) => setOrders(data.orders))
      .catch((err) => {
        console.error("Failed to load orders:", err);
        setFailed(true);
      });
  }, []);

  return (
    <section aria-labelledby="orders-heading">
      <h2 id="orders-heading" className="text-lg font-semibold text-gray-900">
        Orders
      </h2>

      {failed ? (
        <p role="alert" className={`mt-4 ${ERROR_BOX}`}>
          We couldn&apos;t load your orders. Please refresh the page.
        </p>
      ) : !orders ? (
        <p role="status" className="mt-4 text-gray-600">
          Loading orders...
        </p>
      ) : orders.length === 0 ? (
        <div className="mt-4 rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
          <p className="font-medium text-gray-900">No orders yet</p>
          <p className="mt-1 text-gray-600">
            Orders you place will show up here.
          </p>
          <Link
            href="/products"
            className={`mt-5 w-fit ${PRIMARY_BUTTON}`}
          >
            View all products
          </Link>
        </div>
      ) : (
        <ul className="mt-4 space-y-4">
          {orders.map((order) => {
            const count = order.items.reduce((sum, i) => sum + i.quantity, 0);
            return (
              <li key={order._id}>
                <Link
                  href={`/orders/${order._id}`}
                  className={`block rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-gray-900 sm:p-6 ${FOCUS}`}
                >
                  <span className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                    <span className="min-w-0">
                      <span className="block font-semibold text-gray-900">
                        {formatDate(order.createdAt)}
                      </span>
                      <span className="block text-sm wrap-anywhere text-gray-600">
                        {order.orderNumber}
                      </span>
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </span>
                  <span className="mt-4 flex flex-wrap items-end justify-between gap-4">
                    <span className="flex items-center gap-2">
                      {order.items.slice(0, IMAGES_SHOWN).map((item) => (
                        <OrderItemImage key={item._id} image={item.image} />
                      ))}
                      {order.items.length > IMAGES_SHOWN && (
                        <span className="text-sm text-gray-600">
                          +{order.items.length - IMAGES_SHOWN}
                        </span>
                      )}
                    </span>
                    <span className="ml-auto text-right tabular-nums">
                      <span className="block text-sm text-gray-600">
                        {count} {count === 1 ? "item" : "items"}
                      </span>
                      <span className="block font-semibold text-gray-900">
                        {formatCurrencyWithDecimals(order.total)}
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
