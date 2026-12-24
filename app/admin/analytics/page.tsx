"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/currency";
import OrderStatusChart from "../components/OrderStatusChart";
import SalesChart, { type MonthlyData } from "../components/SalesChart";
import StatGrid from "../components/StatGrid";
import TopProducts, { type TopProduct } from "../components/TopProducts";
import { OverviewSkeleton } from "../components/skeletons";
import { LoadError, PANEL, PageHeader } from "../components/ui";

interface Analytics {
  overview: {
    totalRevenue: number;
    completedRevenue: number;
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

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [failed, setFailed] = useState(false);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch("/api/admin/analytics");
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setAnalytics(await response.json());
    } catch (error) {
      console.error("Error fetching analytics:", error);
      setFailed(true);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const overview = analytics?.overview;

  return (
    <>
      <PageHeader
        title="Analytics"
        description="How your store has performed so far."
      />
      {!analytics || !overview ? (
        failed ? (
          <div className={PANEL}>
            <LoadError
              message="Could not load analytics."
              onRetry={() => {
                setFailed(false);
                fetchAnalytics();
              }}
            />
          </div>
        ) : (
          <OverviewSkeleton label="Loading analytics" />
        )
      ) : (
        <div className="space-y-4">
          <StatGrid
            stats={[
              {
                label: "Total revenue",
                value: formatCurrency(overview.totalRevenue),
                details: [
                  `${formatCurrency(overview.completedRevenue)} from delivered orders`,
                ],
              },
              {
                label: "Total orders",
                value: overview.totalOrders.toLocaleString("en-IN"),
                details: [
                  `${formatCurrency(overview.avgOrderValue)} average order`,
                ],
              },
              {
                label: "Customers",
                value: overview.totalCustomers.toLocaleString("en-IN"),
                details: [
                  `${overview.newCustomersThisMonth.toLocaleString("en-IN")} new this month`,
                ],
              },
              {
                label: "Products",
                value: overview.totalProducts.toLocaleString("en-IN"),
                details: ["In your catalog"],
              },
            ]}
          />
          <div className="grid gap-4 lg:grid-cols-3">
            <SalesChart data={analytics.monthlyRevenue} />
            <OrderStatusChart breakdown={analytics.statusBreakdown} />
            <TopProducts products={analytics.topProducts} />
          </div>
        </div>
      )}
    </>
  );
}
