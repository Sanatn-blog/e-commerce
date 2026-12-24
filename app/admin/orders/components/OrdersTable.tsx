"use client";

import { Fragment, useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { formatCurrency } from "@/lib/currency";
import { refreshAdminCounts } from "../../components/AdminSidebar";
import CustomAlert from "../../components/CustomAlert";
import { OrdersSkeleton } from "../../components/skeletons";
import {
  EmptyState,
  FILTER_SELECT,
  FilterTabs,
  ICON_BUTTON,
  LoadError,
  ORDER_STATUSES,
  PANEL,
  ROW,
  SECONDARY_BUTTON,
  SearchInput,
  TABLE_HEAD,
  TD,
  TH,
  TOOLBAR,
  formatTime,
  plural,
} from "../../components/ui";
import { useCustomAlert } from "../../hooks/useCustomAlert";
import OrderDetails, { DETAILS_TOASTER } from "./OrderDetails";
import StatusSelect from "./StatusSelect";

interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  quantity: number;
  size?: string;
  color?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  date: string;
  items: number;
  total: number;
  subtotal: number;
  discount?: number;
  promoCode?: string;
  shipping: number;
  tax: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  orderItems: OrderItem[];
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
}

const STATUS_TABS = ["all", ...ORDER_STATUSES];

const PAYMENT_COLORS: Record<string, string> = {
  paid: "text-green-700",
  pending: "text-amber-700",
  failed: "text-red-700",
  refunded: "text-gray-600",
};

/** Midnight at the start of the day, `days` days ago */
const startOfDay = (days = 0) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return date;
};

const dayLabel = (value: string) => {
  const date = new Date(value);
  const label = date.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
  const day = date.toDateString();
  if (day === startOfDay().toDateString()) return `Today, ${label}`;
  if (day === startOfDay(1).toDateString()) return `Yesterday, ${label}`;
  return label;
};

export default function OrdersTable() {
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { isOpen, config, showConfirm, closeAlert, handleConfirm } =
    useCustomAlert();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  // The header search and the dashboard link here with a search or a status
  const linkedSearch = searchParams.get("q") ?? "";
  const linkedStatus = searchParams.get("status") ?? "all";
  const [searchQuery, setSearchQuery] = useState(linkedSearch);
  const [statusFilter, setStatusFilter] = useState(linkedStatus);
  const [paymentFilter, setPaymentFilter] = useState("all");
  // "all", or how many days back to show, counting today
  const [period, setPeriod] = useState("all");

  // Follow a new link while this page is already open
  const [appliedParams, setAppliedParams] = useState(searchParams);
  if (appliedParams !== searchParams) {
    setAppliedParams(searchParams);
    setSearchQuery(linkedSearch);
    setStatusFilter(linkedStatus);
  }

  const openedOrderId = useRef<string | null>(null);

  const fetchOrders = async () => {
    try {
      setError("");
      const response = await fetch("/api/admin/orders");

      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }

      const data = await response.json();
      setOrders(data.orders);
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("Could not load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const refresh = () => {
    setLoading(true);
    fetchOrders();
  };

  // Handle orderId from notification
  useEffect(() => {
    const orderId = searchParams.get("orderId");
    // Only once per link: orders also reload after a status change
    if (orderId && orders.length > 0 && openedOrderId.current !== orderId) {
      openedOrderId.current = orderId;
      const order = orders.find((o) => o.id === orderId);
      if (order) {
        setSelectedId(order.id);
        // Scroll to the order row
        setTimeout(() => {
          const orderRow = document.querySelector(
            `[data-order-id="${orderId}"]`
          );
          if (orderRow) {
            orderRow.scrollIntoView({ behavior: "smooth", block: "center" });
            orderRow.classList.add("bg-rose-50");
            setTimeout(() => {
              orderRow.classList.remove("bg-rose-50");
            }, 2000);
          }
        }, 100);
      }
    }
  }, [searchParams, orders]);

  const saveStatus = async (order: Order, status: string) => {
    const toasterId = selectedId ? DETAILS_TOASTER : undefined;
    setSavingId(order.id);
    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, status }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Could not update the order");
      }

      setOrders((current) =>
        current.map((o) => (o.id === order.id ? { ...o, status } : o))
      );
      toast.success(`${order.customer.name}'s order is now ${status}`, {
        toasterId,
      });
      refreshAdminCounts();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update the order",
        { toasterId }
      );
    } finally {
      setSavingId(null);
    }
  };

  const changeStatus = (order: Order, status: string) => {
    if (status !== "cancelled") {
      saveStatus(order, status);
      return;
    }
    showConfirm(
      {
        title: "Cancel this order?",
        message: `${order.customer.name}'s order of ${formatCurrency(order.total)} will be cancelled and its items put back in stock.`,
        confirmText: "Cancel order",
        cancelText: "Keep order",
      },
      () => saveStatus(order, status)
    );
  };

  // The status tabs count what the other filters leave
  const query = searchQuery.trim().toLowerCase();
  const since = period === "all" ? null : startOfDay(Number(period) - 1);
  const matchingOrders = orders.filter(
    ({ orderNumber, customer, paymentStatus, date }) =>
      [orderNumber, customer.name, customer.phone, customer.email].some(
        (value) => value.toLowerCase().includes(query)
      ) &&
      (paymentFilter === "all" || paymentStatus === paymentFilter) &&
      (!since || new Date(date) >= since)
  );
  const filteredOrders = matchingOrders.filter(
    (order) => statusFilter === "all" || order.status === statusFilter
  );

  // Group orders by date
  const groupedOrders = filteredOrders.reduce((groups, order) => {
    const date = dayLabel(order.date);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(order);
    return groups;
  }, {} as Record<string, Order[]>);

  // Sort dates in descending order (newest first)
  const sortedDates = Object.keys(groupedOrders).sort((a, b) => {
    const dateA = new Date(groupedOrders[a][0].date);
    const dateB = new Date(groupedOrders[b][0].date);
    return dateB.getTime() - dateA.getTime();
  });

  if (loading && orders.length === 0) {
    return (
      <div className={PANEL}>
        <OrdersSkeleton />
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div className={PANEL}>
        <LoadError message={error} onRetry={refresh} />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className={PANEL}>
        <EmptyState
          title="No orders yet"
          hint="Orders appear here when customers buy something."
        />
      </div>
    );
  }

  const selectedOrder = orders.find((order) => order.id === selectedId);

  return (
    <>
      <CustomAlert
        {...config}
        isOpen={isOpen}
        onClose={closeAlert}
        onConfirm={handleConfirm}
      />
      {selectedOrder && (
        <OrderDetails
          order={selectedOrder}
          saving={savingId === selectedOrder.id}
          onStatusChange={changeStatus}
          onClose={() => setSelectedId(null)}
        />
      )}

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
        >
          Could not refresh. These are the last orders that loaded.
        </p>
      )}

      <div className={PANEL}>
        <FilterTabs
          label="Filter by status"
          value={statusFilter}
          onChange={setStatusFilter}
          tabs={STATUS_TABS.map((status) => ({
            value: status,
            count:
              status === "all"
                ? matchingOrders.length
                : matchingOrders.filter((o) => o.status === status).length,
          }))}
        />
        <div className={TOOLBAR}>
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search order, name, phone or email"
          />
          <select
            aria-label="Order date"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className={FILTER_SELECT}
          >
            <option value="all">Any date</option>
            <option value="1">Today</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
          </select>
          <select
            aria-label="Payment status"
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className={FILTER_SELECT}
          >
            <option value="all">All payments</option>
            <option value="paid">Paid</option>
            <option value="pending">Payment pending</option>
            <option value="failed">Payment failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            aria-label="Refresh orders"
            title="Refresh"
            className={ICON_BUTTON}
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {filteredOrders.length === 0 ? (
          <EmptyState title="No orders match your filters">
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
                setPaymentFilter("all");
                setPeriod("all");
              }}
              className={SECONDARY_BUTTON}
            >
              Clear filters
            </button>
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className={TABLE_HEAD}>
                <tr>
                  <th className={TH}>Order</th>
                  <th className={`${TH} hidden xl:table-cell`}>Phone</th>
                  <th className={`${TH} hidden lg:table-cell`}>Items</th>
                  <th className={`${TH} hidden sm:table-cell`}>Payment</th>
                  <th className={`${TH} text-right`}>Total</th>
                  <th className={TH}>Status</th>
                  <th className={`${TH} hidden sm:table-cell`}>
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sortedDates.map((date) => (
                  <Fragment key={date}>
                    <tr>
                      <th
                        colSpan={7}
                        scope="rowgroup"
                        className="bg-gray-50/60 px-4 py-2 text-left text-xs font-medium text-gray-600 sm:px-5"
                      >
                        {date} · {plural(groupedOrders[date].length, "order")}
                      </th>
                    </tr>
                    {groupedOrders[date].map((order) => (
                      <tr key={order.id} data-order-id={order.id} className={ROW}>
                        <td className={TD}>
                          <button
                            type="button"
                            onClick={() => setSelectedId(order.id)}
                            className="rounded text-left font-medium text-gray-900 hover:text-rose-700 hover:underline focus-visible:outline-2 focus-visible:outline-rose-600"
                          >
                            {order.customer.name}
                          </button>
                          <p className="mt-0.5 text-xs break-all text-gray-500">
                            {order.orderNumber} · {formatTime(order.date)}
                          </p>
                        </td>
                        <td className={`${TD} hidden xl:table-cell`}>
                          {order.customer.phone}
                        </td>
                        <td className={`${TD} hidden lg:table-cell`}>
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={order.orderItems[0]?.image}
                              alt=""
                              loading="lazy"
                              className="size-10 shrink-0 rounded-lg bg-gray-100 object-cover"
                            />
                            <div className="min-w-0">
                              <p className="line-clamp-1 max-w-52 break-all">
                                {order.orderItems[0]?.name}
                              </p>
                              {order.items > 1 && (
                                <p className="text-xs text-gray-500">
                                  and {order.items - 1} more
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className={`${TD} hidden sm:table-cell`}>
                          <span className="uppercase">
                            {order.paymentMethod}
                          </span>
                          <p
                            className={`text-xs capitalize ${
                              PAYMENT_COLORS[order.paymentStatus]
                            }`}
                          >
                            {order.paymentStatus}
                          </p>
                        </td>
                        <td
                          className={`${TD} text-right font-semibold whitespace-nowrap text-gray-900 tabular-nums`}
                        >
                          {formatCurrency(order.total)}
                        </td>
                        <td className={TD}>
                          <StatusSelect
                            order={order}
                            saving={savingId === order.id}
                            onChange={changeStatus}
                          />
                        </td>
                        <td className={`${TD} hidden text-right sm:table-cell`}>
                          <button
                            type="button"
                            onClick={() => setSelectedId(order.id)}
                            aria-label={`View order ${order.orderNumber}`}
                            title="View details"
                            className={ICON_BUTTON}
                          >
                            <Eye size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="border-t border-gray-200 px-5 py-3 text-xs text-gray-600">
          {filteredOrders.length === orders.length
            ? plural(orders.length, "order")
            : `Showing ${filteredOrders.length} of ${plural(orders.length, "order")}`}
        </p>
      </div>
    </>
  );
}
