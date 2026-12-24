"use client";

import { useEffect, useState } from "react";
import { Eye, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { formatCurrency } from "@/lib/currency";
import { CustomersSkeleton } from "../components/skeletons";
import {
  EmptyState,
  FILTER_SELECT,
  FilterTabs,
  ICON_BUTTON,
  LoadError,
  PANEL,
  PageHeader,
  ROW,
  SECONDARY_BUTTON,
  SearchInput,
  TABLE_HEAD,
  TD,
  TH,
  TOOLBAR,
  formatDate,
  plural,
} from "../components/ui";
import CustomerDetails from "./CustomerDetails";
import { CustomerAvatar, VerifiedBadge, type Customer } from "./CustomerParts";

const TABS: {
  value: string;
  label: string;
  includes: (customer: Customer) => boolean;
}[] = [
  { value: "all", label: "All", includes: () => true },
  { value: "ordered", label: "Ordered", includes: (c) => c.orders > 0 },
  { value: "no-orders", label: "No orders", includes: (c) => c.orders === 0 },
  { value: "unverified", label: "Unverified", includes: (c) => !c.isVerified },
];

const time = (date?: string) => (date ? new Date(date).getTime() : 0);

const SORTS: Record<string, (a: Customer, b: Customer) => number> = {
  newest: (a, b) => time(b.createdAt) - time(a.createdAt),
  spent: (a, b) => b.spent - a.spent,
  orders: (a, b) => b.orders - a.orders,
  login: (a, b) => time(b.lastLogin) - time(a.lastLogin),
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [sort, setSort] = useState("newest");
  const [selected, setSelected] = useState<Customer | null>(null);

  const fetchCustomers = async () => {
    try {
      const response = await fetch("/api/admin/customers");
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setCustomers((await response.json()).customers);
      setFailed(false);
    } catch (error) {
      console.error("Error fetching customers:", error);
      setFailed(true);
      toast.error("Could not load customers");
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    setLoading(true);
    await fetchCustomers();
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const query = search.trim().toLowerCase();
  const matching = customers.filter((customer) =>
    [customer.name, customer.phone, customer.email, customer._id].some(
      (value) => value?.toLowerCase().includes(query)
    )
  );
  const visible = matching
    .filter(TABS.find(({ value }) => value === tab)!.includes)
    .sort(SORTS[sort]);

  return (
    <>
      <PageHeader
        title="Customers"
        description="People who have signed up to your store."
      />
      {selected && (
        <CustomerDetails
          customer={selected}
          onClose={() => setSelected(null)}
        />
      )}

      <div className={PANEL}>
        {loading && customers.length === 0 ? (
          <CustomersSkeleton />
        ) : failed && customers.length === 0 ? (
          <LoadError
            message="Could not load customers."
            onRetry={refresh}
          />
        ) : customers.length === 0 ? (
          <EmptyState
            title="No customers yet"
            hint="People appear here when they sign up."
          />
        ) : (
          <>
            <FilterTabs
              label="Filter customers"
              value={tab}
              onChange={setTab}
              tabs={TABS.map(({ value, label, includes }) => ({
                value,
                label,
                count: matching.filter(includes).length,
              }))}
            />
            <div className={TOOLBAR}>
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search name, phone, email or ID"
              />
              <select
                aria-label="Sort by"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className={FILTER_SELECT}
              >
                <option value="newest">Newest first</option>
                <option value="spent">Highest spending</option>
                <option value="orders">Most orders</option>
                <option value="login">Latest login</option>
              </select>
              <button
                type="button"
                onClick={refresh}
                disabled={loading}
                aria-label="Refresh customers"
                title="Refresh"
                className={ICON_BUTTON}
              >
                <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
              </button>
            </div>

            {visible.length === 0 ? (
              <EmptyState title="No customers match your filters">
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setTab("all");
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
                      <th className={TH}>Customer</th>
                      <th className={`${TH} hidden xl:table-cell`}>Phone</th>
                      <th className={`${TH} hidden text-right sm:table-cell`}>
                        Orders
                      </th>
                      <th className={`${TH} text-right`}>Spent</th>
                      <th className={`${TH} hidden sm:table-cell`}>Status</th>
                      <th className={`${TH} hidden lg:table-cell`}>Joined</th>
                      <th className={`${TH} hidden xl:table-cell`}>
                        Last login
                      </th>
                      <th className={`${TH} hidden sm:table-cell`}>
                        <span className="sr-only">Details</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {visible.map((customer) => (
                      <tr key={customer._id} className={ROW}>
                        <td className={TD}>
                          <div className="flex items-center gap-3">
                            <CustomerAvatar customer={customer} size={40} />
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => setSelected(customer)}
                                className="rounded text-left font-medium text-gray-900 hover:text-rose-700 hover:underline focus-visible:outline-2 focus-visible:outline-rose-600"
                              >
                                {customer.name || "No name"}
                              </button>
                              <p className="text-xs break-all text-gray-500">
                                {customer.email || customer.phone}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td
                          className={`${TD} hidden whitespace-nowrap xl:table-cell`}
                        >
                          {customer.phone || "Not added"}
                        </td>
                        <td
                          className={`${TD} hidden text-right tabular-nums sm:table-cell`}
                        >
                          {customer.orders.toLocaleString("en-IN")}
                        </td>
                        <td
                          className={`${TD} text-right font-semibold whitespace-nowrap text-gray-900 tabular-nums`}
                        >
                          {formatCurrency(customer.spent)}
                        </td>
                        <td className={`${TD} hidden sm:table-cell`}>
                          <VerifiedBadge verified={customer.isVerified} />
                        </td>
                        <td
                          className={`${TD} hidden whitespace-nowrap lg:table-cell`}
                        >
                          {formatDate(customer.createdAt)}
                        </td>
                        <td
                          className={`${TD} hidden whitespace-nowrap xl:table-cell`}
                        >
                          {customer.lastLogin
                            ? formatDate(customer.lastLogin)
                            : "Never"}
                        </td>
                        <td className={`${TD} hidden text-right sm:table-cell`}>
                          <button
                            type="button"
                            onClick={() => setSelected(customer)}
                            aria-label={`View ${customer.name || "customer"}`}
                            title="View details"
                            className={ICON_BUTTON}
                          >
                            <Eye size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="border-t border-gray-200 px-5 py-3 text-xs text-gray-600">
              {visible.length === customers.length
                ? plural(customers.length, "customer")
                : `Showing ${visible.length} of ${plural(customers.length, "customer")}`}
            </p>
          </>
        )}
      </div>
    </>
  );
}
