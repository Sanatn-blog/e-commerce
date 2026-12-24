"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { TableSkeleton } from "../components/skeletons";
import {
  EmptyState,
  FILTER_SELECT,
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
  formatDateTime,
  plural,
} from "../components/ui";
import CustomerDetails from "./CustomerDetails";
import { CustomerAvatar, VerifiedBadge, type Customer } from "./CustomerParts";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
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
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const query = search.trim().toLowerCase();
  const visible = customers.filter(
    (customer) =>
      [customer.name, customer.phone, customer.email, customer._id].some(
        (value) => value?.toLowerCase().includes(query)
      ) &&
      (status === "all" || customer.isVerified === (status === "verified"))
  );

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
        {loading ? (
          <TableSkeleton
            label="Loading customers"
            filters={1}
            columns={[
              { cell: "avatar" },
              { cell: "text", className: "hidden md:table-cell" },
              { cell: "badge" },
              { cell: "text", className: "hidden lg:table-cell" },
              { cell: "text", className: "hidden xl:table-cell" },
              { cell: "action", className: "hidden sm:table-cell" },
            ]}
          />
        ) : failed ? (
          <LoadError
            message="Could not load customers."
            onRetry={() => {
              setLoading(true);
              fetchCustomers();
            }}
          />
        ) : customers.length === 0 ? (
          <EmptyState
            title="No customers yet"
            hint="People appear here when they sign up."
          />
        ) : (
          <>
            <div className={TOOLBAR}>
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search name, phone, email or ID"
              />
              <select
                aria-label="Verification"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={FILTER_SELECT}
              >
                <option value="all">All customers</option>
                <option value="verified">Verified</option>
                <option value="unverified">Unverified</option>
              </select>
            </div>

            {visible.length === 0 ? (
              <EmptyState title="No customers match your filters">
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatus("all");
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
                      <th className={`${TH} hidden md:table-cell`}>Phone</th>
                      <th className={TH}>Status</th>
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
                          className={`${TD} hidden whitespace-nowrap md:table-cell`}
                        >
                          {customer.phone || "Not added"}
                        </td>
                        <td className={TD}>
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
                            ? formatDateTime(customer.lastLogin)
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
