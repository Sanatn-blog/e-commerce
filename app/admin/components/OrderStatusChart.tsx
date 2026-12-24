import Link from "next/link";
import Card from "./Card";
import { ORDER_STATUSES } from "./ui";

export default function OrderStatusChart({
  breakdown,
}: {
  breakdown: Record<string, number>;
}) {
  const total = Object.values(breakdown).reduce((sum, n) => sum + n, 0);

  return (
    <Card title="Orders by status" description="All time">
      <ul className="-mx-2">
        {ORDER_STATUSES.map((status) => {
          const count = breakdown[status] ?? 0;
          return (
            <li key={status}>
              <Link
                href={`/admin/orders?status=${status}`}
                className="block rounded-lg px-2 py-2.5 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-rose-600"
              >
                <span className="flex justify-between text-sm">
                  <span className="text-gray-700 capitalize">{status}</span>
                  <span className="font-semibold text-gray-900 tabular-nums">
                    {count.toLocaleString("en-IN")}
                  </span>
                </span>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-gray-100">
                  <span
                    className="block h-full rounded-full bg-gray-700"
                    style={{ width: total ? `${(count / total) * 100}%` : 0 }}
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
