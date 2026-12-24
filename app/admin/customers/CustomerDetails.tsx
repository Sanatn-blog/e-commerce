"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { formatCurrency } from "@/lib/currency";
import Modal from "../components/Modal";
import { CustomerDetailsSkeleton } from "../components/skeletons";
import {
  Badge,
  LoadError,
  OrderStatusBadge,
  formatDate,
  formatDateTime,
  plural,
} from "../components/ui";
import {
  CustomerAvatar,
  LINK,
  VerifiedBadge,
  type Customer,
} from "./CustomerParts";

interface Details {
  orders: {
    _id: string;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
    items: number;
  }[];
  addresses: {
    _id: string;
    label: string;
    name: string;
    phone: string;
    address: string;
    address2?: string;
    landmark?: string;
    city: string;
    state: string;
    zipCode: string;
    isDefault: boolean;
  }[];
  stats: {
    totalOrders: number;
    totalSpent: number;
    averageOrderValue: number;
  };
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-gray-200 pt-4">
      <h3 className="mb-2 text-sm font-semibold text-gray-900">{title}</h3>
      {children}
    </section>
  );
}

export default function CustomerDetails({
  customer,
  onClose,
}: {
  customer: Customer;
  onClose: () => void;
}) {
  const [details, setDetails] = useState<Details | null>(null);
  const [failed, setFailed] = useState(false);

  const load = async () => {
    try {
      const response = await fetch(`/api/admin/customers/${customer._id}`);
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setDetails(await response.json());
    } catch (error) {
      console.error("Error fetching customer details:", error);
      setFailed(true);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Modal title="Customer details" onClose={onClose}>
      <div className="space-y-5 text-sm">
        <div className="flex items-center gap-4">
          <CustomerAvatar customer={customer} size={56} />
          <div className="min-w-0">
            <p className="text-base font-semibold break-words text-gray-900">
              {customer.name || "No name"}
            </p>
            <div className="mt-1">
              <VerifiedBadge verified={customer.isVerified} />
            </div>
          </div>
        </div>

        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {[
            [
              "Phone",
              customer.phone ? (
                <a key="phone" href={`tel:${customer.phone}`} className={LINK}>
                  {customer.phone}
                </a>
              ) : (
                "Not added"
              ),
            ],
            [
              "Email",
              customer.email ? (
                <a
                  key="email"
                  href={`mailto:${customer.email}`}
                  className={LINK}
                >
                  {customer.email}
                </a>
              ) : (
                "Not added"
              ),
            ],
            ["Joined", formatDateTime(customer.createdAt)],
            [
              "Last login",
              customer.lastLogin ? formatDateTime(customer.lastLogin) : "Never",
            ],
            ["Customer ID", customer._id],
          ].map(([label, value]) => (
            <div key={String(label)}>
              <dt className="text-gray-600">{label}</dt>
              <dd className="break-all text-gray-900">{value}</dd>
            </div>
          ))}
        </dl>

        {failed ? (
          <LoadError
            message="Could not load this customer's orders."
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        ) : !details ? (
          <CustomerDetailsSkeleton />
        ) : (
          <>
            <Section title="Orders">
              <dl className="mb-2 grid grid-cols-3 gap-4 rounded-lg bg-gray-50 p-4">
                {[
                  ["Orders", details.stats.totalOrders.toLocaleString("en-IN")],
                  ["Spent", formatCurrency(details.stats.totalSpent)],
                  ["Average", formatCurrency(details.stats.averageOrderValue)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-gray-600">{label}</dt>
                    <dd className="text-lg font-semibold text-gray-900">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <ul className="divide-y divide-gray-100">
                {details.orders.map((order) => (
                  <li key={order._id}>
                    <Link
                      href={`/admin/orders?orderId=${order._id}`}
                      className="flex items-center gap-3 rounded py-3 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-rose-600"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium break-all text-gray-900">
                          {order.orderNumber}
                        </span>
                        <span className="text-xs text-gray-600">
                          {plural(order.items, "item")} ·{" "}
                          {formatDate(order.createdAt)}
                        </span>
                      </span>
                      <OrderStatusBadge status={order.status} />
                      <span className="font-semibold text-gray-900 tabular-nums">
                        {formatCurrency(order.total)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {details.orders.length === 0 && (
                <p className="text-gray-600">No orders yet.</p>
              )}
              {details.stats.totalOrders > details.orders.length && (
                <p className="text-xs text-gray-600">
                  Showing the latest {details.orders.length}.{" "}
                  {customer.email && (
                    <Link
                      href={`/admin/orders?q=${encodeURIComponent(customer.email)}`}
                      className={LINK}
                    >
                      View all orders
                    </Link>
                  )}
                </p>
              )}
            </Section>

            <Section title="Saved addresses">
              {details.addresses.length === 0 ? (
                <p className="text-gray-600">No saved addresses.</p>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {details.addresses.map((address) => (
                    <li
                      key={address._id}
                      className="rounded-lg border border-gray-200 p-3 break-words text-gray-700"
                    >
                      <p className="mb-1 flex flex-wrap items-center gap-2 font-medium text-gray-900">
                        {address.name}
                        <Badge>{address.label}</Badge>
                        {address.isDefault && <Badge tone="green">Default</Badge>}
                      </p>
                      <p>{address.address}</p>
                      {address.address2 && <p>{address.address2}</p>}
                      {address.landmark && <p>Landmark: {address.landmark}</p>}
                      <p>
                        {address.city}, {address.state} {address.zipCode}
                      </p>
                      <p>{address.phone}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          </>
        )}
      </div>
    </Modal>
  );
}
