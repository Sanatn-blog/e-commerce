"use client";

import { Fragment, useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, RefreshCw } from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import { refreshAdminCounts } from "../../components/AdminSidebar";
import CustomAlert from "../../components/CustomAlert";
import { OrdersSkeleton } from "../../components/skeletons";
import {
  EmptyState,
  FILTER_SELECT,
  ICON_BUTTON,
  LoadError,
  ORDER_STATUSES,
  ORDER_STATUS_COLORS,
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
import OrderDetails from "./OrderDetails";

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

export default function OrdersTable() {
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { isOpen, config, showAlert, closeAlert, handleConfirm } = useCustomAlert();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  // The header search and the dashboard link here with a search or a status
  const linkedSearch = searchParams.get("q") ?? "";
  const linkedStatus = searchParams.get("status") ?? "all";
  const [searchQuery, setSearchQuery] = useState(linkedSearch);
  const [statusFilter, setStatusFilter] = useState(linkedStatus);
  const [paymentFilter, setPaymentFilter] = useState("all");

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
      setError(err instanceof Error ? err.message : "Failed to load orders");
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
        setSelectedOrder(order);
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

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Failed to update order status");
      }

      fetchOrders();
      refreshAdminCounts();
    } catch (err) {
      showAlert({
        title: "Error",
        message: err instanceof Error ? err.message : "Failed to update order",
        type: "error",
      });
    }
  };

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      searchQuery === "" ||
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.phone.includes(searchQuery) ||
      order.customer.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;

    const matchesPayment =
      paymentFilter === "all" || order.paymentStatus === paymentFilter;

    return matchesSearch && matchesStatus && matchesPayment;
  });

  // Group orders by date
  const groupedOrders = filteredOrders.reduce((groups, order) => {
    const date = new Date(order.date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    });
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

  if (error) {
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

  const isFiltered =
    searchQuery !== "" || statusFilter !== "all" || paymentFilter !== "all";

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
          onClose={() => setSelectedOrder(null)}
        />
      )}

      <div className={PANEL}>
        <div className={TOOLBAR}>
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search order, name, phone or email"
          />
          <select
            aria-label="Order status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={FILTER_SELECT}
          >
            <option value="all">All statuses</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status[0].toUpperCase() + status.slice(1)}
              </option>
            ))}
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
                            onClick={() => setSelectedOrder(order)}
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
                          {order.items}
                        </td>
                        <td className={`${TD} hidden sm:table-cell`}>
                          <span className="uppercase">
                            {order.paymentMethod}
                          </span>
                          <p
                            className={`text-xs capitalize ${
                              order.paymentStatus === "paid"
                                ? "text-green-700"
                                : "text-amber-700"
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
                          <select
                            aria-label={`Status of order ${order.orderNumber}`}
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(order.id, e.target.value)
                            }
                            className={`h-8 cursor-pointer rounded-full px-2 text-xs font-medium capitalize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 ${
                              ORDER_STATUS_COLORS[order.status]
                            }`}
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option
                                key={status}
                                value={status}
                                className="bg-white text-gray-900"
                              >
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className={`${TD} hidden text-right sm:table-cell`}>
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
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
        {isFiltered && filteredOrders.length > 0 && (
          <p className="border-t border-gray-200 px-5 py-3 text-xs text-gray-600">
            Showing {filteredOrders.length} of {plural(orders.length, "order")}
          </p>
        )}
      </div>
    </>
  );
}
