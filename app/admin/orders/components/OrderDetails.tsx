import type { ReactNode } from "react";
import { Copy } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { formatCurrency } from "@/lib/currency";
import Modal from "../../components/Modal";
import { Badge, SECONDARY_BUTTON, formatDateTime } from "../../components/ui";
import type { Order } from "./OrdersTable";
import StatusSelect from "./StatusSelect";

// An open window covers the page, so its messages need their own toaster
export const DETAILS_TOASTER = "order-details";

const LINK =
  "rounded text-rose-700 hover:text-rose-800 hover:underline focus-visible:outline-2 focus-visible:outline-rose-600";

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
  saving,
  onStatusChange,
  onClose,
}: {
  order: Order;
  saving: boolean;
  onStatusChange: (order: Order, status: string) => void;
  onClose: () => void;
}) {
  const address = order.shippingAddress;

  const copyAddress = async () => {
    const lines = [
      address.fullName,
      address.addressLine1,
      address.addressLine2,
      address.landmark && `Landmark: ${address.landmark}`,
      `${address.city}, ${address.state} ${address.zipCode}`,
      address.country,
      `Phone: ${address.phone}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.filter(Boolean).join("\n"));
      toast.success("Address copied", { toasterId: DETAILS_TOASTER });
    } catch {
      toast.error("Could not copy the address", {
        toasterId: DETAILS_TOASTER,
      });
    }
  };

  return (
    <Modal title="Order details" onClose={onClose}>
      <Toaster toasterId={DETAILS_TOASTER} position="top-right" />
      <div className="space-y-5 text-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold break-all text-gray-900">
              {order.orderNumber}
            </p>
            <p className="mt-0.5 text-gray-600">{formatDateTime(order.date)}</p>
          </div>
          <StatusSelect
            order={order}
            saving={saving}
            onChange={onStatusChange}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Section title="Customer">
            <div className="space-y-0.5 break-words text-gray-700">
              <p className="font-medium text-gray-900">{order.customer.name}</p>
              <p>
                <a href={`tel:${order.customer.phone}`} className={LINK}>
                  {order.customer.phone}
                </a>
              </p>
              {/* The API sends "N/A" for customers without an email */}
              {order.customer.email !== "N/A" && (
                <p>
                  <a href={`mailto:${order.customer.email}`} className={LINK}>
                    {order.customer.email}
                  </a>
                </p>
              )}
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
            <button
              type="button"
              onClick={copyAddress}
              className={`${SECONDARY_BUTTON} mt-3`}
            >
              <Copy size={16} />
              Copy address
            </button>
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
