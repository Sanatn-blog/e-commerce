"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, Printer } from "lucide-react";
import {
  formatDate,
  formatTime,
  OrderStatusBadge,
} from "@/app/admin/components/ui";
import {
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  TEXT_ACTION,
} from "@/app/components/formStyles";
import OrderItems, { type OrderItem } from "@/app/components/OrderItems";
import OrderTotals from "@/app/components/OrderTotals";
import { useAuth } from "@/app/context/AuthContext";

interface Order {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  discount?: number;
  promoCode?: string;
  shipping: number;
  tax: number;
  total: number;
  status: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    landmark?: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  paymentMethod: string;
  paymentStatus: string;
  trackingNumber?: string;
  createdAt: string;
}

const STEPS = [
  { status: "pending", label: "Placed" },
  { status: "processing", label: "Processing" },
  { status: "shipped", label: "Shipped" },
  { status: "delivered", label: "Delivered" },
];

const MAIN =
  "mx-auto w-full max-w-7xl grow px-4 py-8 sm:px-6 sm:py-10 lg:px-8 print:p-0";
const CARD =
  "break-inside-avoid rounded-xl border border-gray-200 bg-white p-4 sm:p-6";
const CARD_HEADING = "text-lg font-semibold text-gray-900";

function OrderProgress({ status }: { status: string }) {
  const current = STEPS.findIndex((step) => step.status === status);

  return (
    <ol className="mt-6 grid grid-cols-4 rounded-xl border border-gray-200 bg-white px-2 py-5 sm:p-6 print:hidden">
      {STEPS.map(({ label }, index) => {
        const reached = index <= current;
        return (
          <li
            key={label}
            aria-current={index === current ? "step" : undefined}
            className="relative flex flex-col items-center gap-2 text-center"
          >
            {index > 0 && (
              <span
                className={`absolute top-3.5 right-1/2 h-0.5 w-full ${
                  reached ? "bg-gray-900" : "bg-gray-200"
                }`}
                aria-hidden="true"
              />
            )}
            <span
              className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 ${
                reached
                  ? "border-gray-900 bg-gray-900 text-white"
                  : "border-gray-200 bg-white"
              }`}
            >
              {reached && (
                <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
              )}
            </span>
            <span
              className={`text-xs sm:text-sm ${
                reached ? "font-medium text-gray-900" : "text-gray-500"
              }`}
            >
              {label}
              {reached && <span className="sr-only"> (done)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default function OrderDetailsPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { customer, loading: authLoading } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<"missing" | "failed" | null>(null);
  const customerId = customer?.id;

  useEffect(() => {
    if (!authLoading && !customerId) router.push("/login");
  }, [customerId, authLoading, router]);

  useEffect(() => {
    if (!customerId) return;
    fetch(`/api/customer/orders/${id}`)
      .then(async (response) => {
        if (response.status === 404) {
          setError("missing");
          return;
        }
        if (!response.ok) throw new Error(`Status ${response.status}`);
        setOrder((await response.json()).order);
      })
      .catch((err) => {
        console.error("Failed to load the order:", err);
        setError("failed");
      });
  }, [customerId, id]);

  if (error) {
    return (
      <main className="flex grow flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          {error === "missing"
            ? "We couldn't find this order"
            : "We couldn't load this order"}
        </h1>
        <p className="mt-2 text-gray-600">
          {error === "missing"
            ? "It may belong to another account."
            : "Please refresh the page to try again."}
        </p>
        <Link
          href="/account?section=orders"
          className={`mt-6 ${PRIMARY_BUTTON}`}
        >
          View your orders
        </Link>
      </main>
    );
  }

  if (!order) {
    return (
      <main className={MAIN}>
        <p role="status" className="text-gray-600">
          Loading order...
        </p>
      </main>
    );
  }

  const address = order.shippingAddress;
  const isCod = order.paymentMethod === "cod";

  return (
    <main className={MAIN}>
      <Link
        href="/account?section=orders"
        className={`inline-flex items-center gap-2 py-1 text-sm print:hidden ${TEXT_ACTION}`}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to orders
      </Link>
      <p className="hidden text-xl font-bold text-gray-900 print:block">
        FashionStore
      </p>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Order details
          </h1>
          <p className="mt-1 text-sm wrap-anywhere text-gray-600">
            {order.orderNumber}, placed {formatDate(order.createdAt)} at{" "}
            {formatTime(order.createdAt)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {order.status !== "cancelled" && <OrderProgress status={order.status} />}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
        <div className="space-y-6">
          <section aria-labelledby="items-heading" className={CARD}>
            <h2 id="items-heading" className={CARD_HEADING}>
              Items
            </h2>
            <OrderItems
              items={order.items}
              buyAgain={order.status === "delivered"}
            />
          </section>

          <div className="grid gap-6 sm:grid-cols-2">
            <section aria-labelledby="address-heading" className={CARD}>
              <h2 id="address-heading" className={CARD_HEADING}>
                Delivery address
              </h2>
              <address className="mt-2 text-sm leading-6 wrap-anywhere text-gray-600 not-italic">
                <span className="block font-medium text-gray-900">
                  {address.fullName}
                </span>
                <span className="block">
                  {[address.addressLine1, address.addressLine2, address.landmark]
                    .filter(Boolean)
                    .join(", ")}
                </span>
                <span className="block">
                  {address.city}, {address.state} {address.zipCode}
                </span>
                <span className="block">{address.country}</span>
                <span className="block">+91 {address.phone}</span>
              </address>
              {order.trackingNumber && (
                <p className="mt-4 border-t border-gray-200 pt-4 text-sm text-gray-600">
                  Tracking number
                  <span className="block font-medium wrap-anywhere text-gray-900">
                    {order.trackingNumber}
                  </span>
                </p>
              )}
            </section>

            <section aria-labelledby="payment-heading" className={CARD}>
              <h2 id="payment-heading" className={CARD_HEADING}>
                Payment
              </h2>
              <dl className="mt-2 space-y-2 text-sm text-gray-600">
                <div className="flex justify-between gap-4">
                  <dt>Method</dt>
                  <dd className="text-right font-medium text-gray-900">
                    {isCod ? "Cash on delivery" : "Online"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Status</dt>
                  <dd className="font-medium text-gray-900 capitalize">
                    {order.paymentStatus}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </div>

        <section aria-labelledby="summary-heading" className={CARD}>
          <h2 id="summary-heading" className={CARD_HEADING}>
            Order summary
          </h2>
          <OrderTotals
            totals={{ ...order, discount: order.discount ?? 0 }}
            promoCode={order.promoCode}
          />
          <button
            type="button"
            onClick={() => window.print()}
            className={`mt-6 w-full print:hidden ${SECONDARY_BUTTON}`}
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print order
          </button>
        </section>
      </div>
    </main>
  );
}
