import { ORDER_STATUSES, ORDER_STATUS_COLORS } from "../../components/ui";
import type { Order } from "./OrdersTable";

export default function StatusSelect({
  order,
  saving,
  onChange,
}: {
  order: Order;
  saving: boolean;
  onChange: (order: Order, status: string) => void;
}) {
  return (
    <select
      aria-label={`Status of order ${order.orderNumber}`}
      value={order.status}
      disabled={saving}
      onChange={(e) => onChange(order, e.target.value)}
      className={`h-8 cursor-pointer rounded-full px-2 text-xs font-medium capitalize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-wait disabled:opacity-60 ${
        ORDER_STATUS_COLORS[order.status]
      }`}
    >
      {ORDER_STATUSES.map((status) => (
        <option key={status} value={status} className="bg-white text-gray-900">
          {status}
        </option>
      ))}
    </select>
  );
}
