import type { ReactNode } from "react";
import { formatCurrency } from "@/lib/currency";
import Modal from "../../components/Modal";
import { Badge, OrderStatusBadge, formatDateTime } from "../../components/ui";
import type { Order } from "./OrdersTable";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-gray-200 pt-4">
      <h3 className="mb-2 text-sm font-semibold text-gray-900">{title}</h3>
      {children}
    </section>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-gray-600">{label}</dt>
      <dd className="text-gray-900 tabular-nums">{value}</dd>
    </div>
  );
}

export default function OrderDetails({
  order,
  onClose,
}: {
  order: Order;
  onClose: () => void;
}) {
  const address = order.shippingAddress;

  return (
    <Modal title="Order details" onClose={onClose}>
      <div className="space-y-5 text-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold break-all text-gray-900">
              {order.orderNumber}
            </p>
            <p className="mt-0.5 text-gray-600">{formatDateTime(order.date)}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Section title="Customer">
            <div className="space-y-0.5 break-words text-gray-700">
              <p className="font-medium text-gray-900">{order.customer.name}</p>
              <p>{order.customer.phone}</p>
              <p>{order.customer.email}</p>
            </div>
          </Section>
          <Section title="Ship to">
            <address className="space-y-0.5 break-words text-gray-700 not-italic">
              <p className="font-medium text-gray-900">{address.fullName}</p>
              <p>{address.addressLine1}</p>
              {address.addressLine2 && <p>{address.addressLine2}</p>}
              {address.landmark && <p>Landmark: {address.landmark}</p>}
              <p>
                {address.city}, {address.state} {address.zipCode}
              </p>
              <p>{address.country}</p>
              <p>{address.phone}</p>
            </address>
          </Section>
        </div>

        <Section title="Items">
          <ul className="divide-y divide-gray-100">
            {order.orderItems.map((item, index) => (
              <li key={index} className="flex gap-3 py-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt=""
                  className="size-16 shrink-0 rounded-lg bg-gray-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900">{item.name}</p>
                  <p className="mt-0.5 text-gray-600">
                    {[
                      item.size && `Size ${item.size}`,
                      item.color,
                      `Qty ${item.quantity}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p className="font-semibold text-gray-900">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                  {item.quantity > 1 && (
                    <p className="text-xs text-gray-600">
                      {formatCurrency(item.price)} each
                    </p>
                  )}
                  {!!item.originalPrice && !!item.discount && (
                    <p className="text-xs text-gray-600">
                      <s>{formatCurrency(item.originalPrice)}</s>{" "}
                      {item.discount}% off
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Payment">
          <dl className="space-y-1.5">
            <Line label="Subtotal" value={formatCurrency(order.subtotal)} />
            {!!order.discount && (
              <Line
                label={
                  order.promoCode ? `Discount (${order.promoCode})` : "Discount"
                }
                value={`-${formatCurrency(order.discount)}`}
              />
            )}
            <Line label="Shipping" value={formatCurrency(order.shipping)} />
            <Line label="Tax" value={formatCurrency(order.tax)} />
            <div className="flex justify-between gap-4 border-t border-gray-200 pt-2 text-base font-semibold text-gray-900">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatCurrency(order.total)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 pt-1">
              <dt className="text-gray-600">
                Paid by <span className="uppercase">{order.paymentMethod}</span>
              </dt>
              <dd className="capitalize">
                <Badge tone={order.paymentStatus === "paid" ? "green" : "yellow"}>
                  {order.paymentStatus}
                </Badge>
              </dd>
            </div>
          </dl>
        </Section>
      </div>
    </Modal>
  );
}
