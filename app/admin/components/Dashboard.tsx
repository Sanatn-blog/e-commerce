"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle,
  ChevronRight,
  MessageSquare,
  Package,
  Plus,
  RefreshCw,
  ShoppingCart,
} from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import Card from "./Card";
import OrderStatusChart from "./OrderStatusChart";
import RecentOrders, { type RecentOrder } from "./RecentOrders";
import SalesChart, { type MonthlyData } from "./SalesChart";
import StatGrid from "./StatGrid";
import TopProducts, { type TopProduct } from "./TopProducts";
import { PageHeader, PRIMARY_BUTTON, SECONDARY_BUTTON, plural } from "./ui";

interface Analytics {
  overview: {
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    avgOrderValue: number;
    newCustomersThisMonth: number;
  };
  monthlyRevenue: MonthlyData[];
  statusBreakdown: Record<string, number>;
  topProducts: TopProduct[];
}

interface Attention {
  pendingOrders: number;
  newMessages: number;
  lowStockCount: number;
  lowStockProducts: { id: string; name: string; stock: number }[];
}

interface DashboardData {
  analytics: Analytics;
  attention: Attention;
  orders: RecentOrder[];
}

const getJson = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.json();
};

const loadDashboard = async (): Promise<DashboardData> => {
  const [analytics, attention, { orders }] = await Promise.all([
    getJson("/api/admin/analytics"),
    getJson("/api/admin/attention"),
    getJson("/api/admin/orders?limit=6"),
  ]);
  return { analytics, attention, orders };
};

function AttentionList({ attention }: { attention: Attention }) {
  const items = [
    {
      icon: ShoppingCart,
      count: attention.pendingOrders,
      label: plural(attention.pendingOrders, "pending order"),
      href: "/admin/orders?status=pending",
    },
    {
      icon: Package,
      count: attention.lowStockCount,
      label: `${plural(attention.lowStockCount, "product")} low on stock`,
      href: "/admin/products?stock=low",
    },
    {
      icon: MessageSquare,
      count: attention.newMessages,
      label: plural(attention.newMessages, "new message"),
      href: "/admin/contacts",
    },
  ].filter((item) => item.count > 0);

  if (items.length === 0) {
    return (
      <p className="flex items-center gap-2 text-sm text-gray-600">
        <CheckCircle size={18} className="text-green-600" />
        Nothing needs your attention right now.
      </p>
    );
  }

  return (
    <section aria-label="Needs attention">
      <ul className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
        {items.map(({ icon: Icon, label, href }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex min-h-12 items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-950 transition-colors hover:border-amber-300 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              <Icon size={18} className="shrink-0 text-amber-700" />
              <span className="flex-1">{label}</span>
              <ChevronRight size={16} className="shrink-0 text-amber-700" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Stats({ overview, monthlyRevenue }: Analytics) {
  const thisMonth = monthlyRevenue[monthlyRevenue.length - 1];
  const lastMonth = monthlyRevenue[monthlyRevenue.length - 2];

  const stats = [
    {
      label: "Revenue this month",
      value: formatCurrency(thisMonth.revenue),
      details: [
        `${formatCurrency(lastMonth.revenue)} last month`,
        `${formatCurrency(overview.totalRevenue)} all time`,
      ],
    },
    {
      label: "Orders this month",
      value: thisMonth.orders.toLocaleString("en-IN"),
      details: [
        `${lastMonth.orders.toLocaleString("en-IN")} last month`,
        `${overview.totalOrders.toLocaleString("en-IN")} all time`,
      ],
    },
    {
      label: "Average order",
      value: formatCurrency(overview.avgOrderValue),
      details: ["Without cancelled orders"],
    },
    {
      label: "Customers",
      value: overview.totalCustomers.toLocaleString("en-IN"),
      details: [
        `${overview.newCustomersThisMonth.toLocaleString("en-IN")} new this month`,
      ],
    },
  ];

  return <StatGrid stats={stats} />;
}

function LowStock({
  products,
  totalProducts,
}: {
  products: Attention["lowStockProducts"];
  totalProducts: number;
}) {
  return (
    <Card
      title="Low stock"
      description={`${plural(totalProducts, "product")} in catalog`}
      link={{ href: "/admin/products?stock=low", label: "View all" }}
    >
      {products.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500">
          {totalProducts === 0
            ? "No products yet"
            : "Every product is well stocked"}
        </p>
      ) : (
        <ul className="-mx-2 divide-y divide-gray-100">
          {products.map((product) => (
            <li key={product.id}>
              <Link
                href={`/admin/products/edit/${product.id}`}
                className="flex items-center gap-3 rounded-lg px-2 py-3 text-sm transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-rose-600"
              >
                <span className="min-w-0 flex-1 truncate font-medium text-gray-900">
                  {product.name}
                </span>
                <span
                  className={`shrink-0 font-medium ${
                    product.stock <= 0 ? "text-red-700" : "text-amber-800"
                  }`}
                >
                  {product.stock <= 0 ? "Out of stock" : `${product.stock} left`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div role="status" className="animate-pulse space-y-4">
      <span className="sr-only">Loading dashboard</span>
      <div className="h-12 rounded-xl bg-gray-200" />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-gray-200" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="h-88 rounded-xl bg-gray-200 lg:col-span-2" />
        <div className="h-88 rounded-xl bg-gray-200" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    () =>
      loadDashboard()
        .then((loaded) => {
          setData(loaded);
          setFailed(false);
        })
        .catch((error) => {
          console.error("Failed to load dashboard:", error);
          setFailed(true);
        })
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const refresh = () => {
    setLoading(true);
    load();
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Dashboard"
        description="Sales, orders and stock at a glance."
      >
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className={SECONDARY_BUTTON}
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
        <Link href="/admin/products/add" className={PRIMARY_BUTTON}>
          <Plus size={16} />
          Add product
        </Link>
      </PageHeader>

      {failed && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
        >
          <AlertCircle size={18} className="mt-px shrink-0" />
          {data
            ? "Could not refresh. These are the last figures that loaded."
            : "Could not load the dashboard. Check your connection, then press Refresh."}
        </div>
      )}

      {!data && loading && <LoadingSkeleton />}

      {data && (
        <>
          <AttentionList attention={data.attention} />
          <Stats {...data.analytics} />
          <div className="grid gap-4 lg:grid-cols-3">
            <SalesChart data={data.analytics.monthlyRevenue.slice(-6)} />
            <OrderStatusChart breakdown={data.analytics.statusBreakdown} />
            <RecentOrders orders={data.orders} />
            <LowStock
              products={data.attention.lowStockProducts}
              totalProducts={data.analytics.overview.totalProducts}
            />
            <TopProducts
              products={data.analytics.topProducts.slice(0, 5)}
              link={{ href: "/admin/analytics", label: "Analytics" }}
            />
          </div>
        </>
      )}
    </div>
  );
}
