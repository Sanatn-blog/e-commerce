"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Copy, Pause, Pencil, Play, RefreshCw, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { formatCurrency } from "@/lib/currency";
import CustomAlert from "../../components/CustomAlert";
import { TableSkeleton } from "../../components/skeletons";
import {
  Badge,
  DELETE_ICON_BUTTON,
  EmptyState,
  FilterTabs,
  ICON_BUTTON,
  LoadError,
  PANEL,
  PRIMARY_BUTTON,
  ROW,
  SECONDARY_BUTTON,
  SearchInput,
  TABLE_HEAD,
  TD,
  TH,
  TOOLBAR,
  formatDate,
  plural,
  type BadgeTone,
} from "../../components/ui";
import { useCustomAlert } from "../../hooks/useCustomAlert";

interface PromoCode {
  _id: string;
  code: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minPurchaseAmount: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

const getStatus = (promo: PromoCode): [BadgeTone, string] => {
  const now = new Date();
  if (new Date(promo.endDate) < now) return ["red", "Expired"];
  if (!promo.isActive) return ["gray", "Inactive"];
  if (new Date(promo.startDate) > now) return ["yellow", "Upcoming"];
  if (promo.usageLimit && promo.usedCount >= promo.usageLimit) {
    return ["gray", "Used up"];
  }
  return ["green", "Active"];
};

const STATUS_TABS = [
  "All",
  "Active",
  "Upcoming",
  "Used up",
  "Inactive",
  "Expired",
];

const DAY = 24 * 60 * 60 * 1000;

/** "3 days left" in the last week of a code */
const getTimeLeft = (endDate: string) => {
  const days = Math.ceil(
    (new Date(endDate).getTime() - new Date().getTime()) / DAY
  );
  if (days > 7) return null;
  return days <= 1 ? "Ends within a day" : `${days} days left`;
};

export default function PromoCodesTable() {
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("All");
  const [savingId, setSavingId] = useState<string | null>(null);
  const { isOpen, config, showConfirm, closeAlert, handleConfirm } =
    useCustomAlert();

  useEffect(() => {
    fetchPromoCodes();
  }, []);

  const fetchPromoCodes = async () => {
    try {
      const response = await fetch("/api/admin/promo-codes");
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setPromoCodes(await response.json());
      setFailed(false);
    } catch (error) {
      console.error("Error fetching promo codes:", error);
      setFailed(true);
      toast.error("Could not load promo codes");
    } finally {
      setLoading(false);
    }
  };

  const refresh = () => {
    setLoading(true);
    fetchPromoCodes();
  };

  const toggleActive = async ({ _id, code, isActive }: PromoCode) => {
    setSavingId(_id);
    try {
      const response = await fetch(`/api/admin/promo-codes/${_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setPromoCodes((prev) =>
        prev.map((p) => (p._id === _id ? { ...p, isActive: !isActive } : p))
      );
      toast.success(`${code} turned ${isActive ? "off" : "on"}`);
    } catch (error) {
      console.error("Error updating promo code:", error);
      toast.error("Could not update the promo code");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = ({ _id, code }: PromoCode) => {
    showConfirm(
      {
        title: "Delete this promo code?",
        message: `${code} will stop working for customers. This can't be undone.`,
        confirmText: "Delete",
      },
      async () => {
        try {
          const response = await fetch(`/api/admin/promo-codes/${_id}`, {
            method: "DELETE",
          });

          if (response.ok) {
            toast.success(`${code} deleted`);
            fetchPromoCodes();
          } else {
            toast.error("Failed to delete promo code");
          }
        } catch {
          toast.error("Failed to delete promo code");
        }
      }
    );
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`${code} copied`);
    } catch {
      toast.error("Could not copy the code");
    }
  };

  const query = search.trim().toLowerCase();
  const matching = promoCodes
    .filter(({ code, description }) =>
      `${code} ${description}`.toLowerCase().includes(query)
    )
    .map((promo) => {
      const [tone, status] = getStatus(promo);
      return { promo, tone, status };
    });
  const visible = matching.filter(
    ({ status }) => tab === "All" || status === tab
  );

  if (promoCodes.length === 0) {
    return (
      <div className={PANEL}>
        {loading ? (
          <TableSkeleton
            label="Loading promo codes"
            tabs={6}
            filters={0}
            columns={[
              { cell: "lines" },
              { cell: "text" },
              { cell: "text", className: "hidden lg:table-cell" },
              { cell: "text", className: "hidden sm:table-cell" },
              { cell: "lines", className: "hidden md:table-cell" },
              { cell: "badge" },
              { cell: "action" },
            ]}
          />
        ) : failed ? (
          <LoadError
            message="Could not load promo codes."
            onRetry={refresh}
          />
        ) : (
          <EmptyState
            title="No promo codes yet"
            hint="Create one to offer customers a discount at checkout."
          >
            <Link href="/admin/promo-codes/add" className={PRIMARY_BUTTON}>
              Add promo code
            </Link>
          </EmptyState>
        )}
      </div>
    );
  }

  return (
    <>
      <CustomAlert
        {...config}
        isOpen={isOpen}
        onClose={closeAlert}
        onConfirm={handleConfirm}
      />
      <div className={PANEL}>
        <FilterTabs
          label="Filter by status"
          value={tab}
          onChange={setTab}
          tabs={STATUS_TABS.map((value) => ({
            value,
            count:
              value === "All"
                ? matching.length
                : matching.filter(({ status }) => status === value).length,
          }))}
        />
        <div className={TOOLBAR}>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search code or description"
          />
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            aria-label="Refresh promo codes"
            title="Refresh"
            className={`${ICON_BUTTON} max-sm:hidden`}
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
        {visible.length === 0 ? (
          <EmptyState title="No promo codes match your filters">
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setTab("All");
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
                  <th className={TH}>Code</th>
                  <th className={TH}>Discount</th>
                  <th className={`${TH} hidden lg:table-cell`}>Minimum order</th>
                  <th className={`${TH} hidden sm:table-cell`}>Used</th>
                  <th className={`${TH} hidden md:table-cell`}>Valid</th>
                  <th className={TH}>Status</th>
                  <th className={TH}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {visible.map(({ promo, tone, status }) => {
                  const timeLeft =
                    status === "Active" ? getTimeLeft(promo.endDate) : null;
                  return (
                    <tr key={promo._id} className={ROW}>
                      <td className={TD}>
                        <div className="flex items-center gap-1">
                          <Link
                            href={`/admin/promo-codes/edit/${promo._id}`}
                            className="rounded font-mono font-semibold text-gray-900 hover:text-rose-700 hover:underline focus-visible:outline-2 focus-visible:outline-rose-600"
                          >
                            {promo.code}
                          </Link>
                          <button
                            type="button"
                            onClick={() => copyCode(promo.code)}
                            aria-label={`Copy ${promo.code}`}
                            title="Copy code"
                            className={`${ICON_BUTTON} max-sm:hidden`}
                          >
                            <Copy size={16} />
                          </button>
                        </div>
                        {promo.description && (
                          <p className="max-w-xs text-xs text-gray-500">
                            {promo.description}
                          </p>
                        )}
                      </td>
                      <td className={TD}>
                        <span className="font-medium whitespace-nowrap text-gray-900">
                          {promo.discountType === "percentage"
                            ? `${promo.discountValue}%`
                            : formatCurrency(promo.discountValue)}
                        </span>
                        {promo.discountType === "percentage" &&
                          !!promo.maxDiscountAmount && (
                            <p className="text-xs text-gray-500">
                              Up to {formatCurrency(promo.maxDiscountAmount)}
                            </p>
                          )}
                      </td>
                      <td className={`${TD} hidden lg:table-cell`}>
                        {promo.minPurchaseAmount > 0
                          ? formatCurrency(promo.minPurchaseAmount)
                          : "None"}
                      </td>
                      <td className={`${TD} hidden tabular-nums sm:table-cell`}>
                        {promo.usedCount}
                        {!!promo.usageLimit && ` of ${promo.usageLimit}`}
                      </td>
                      <td className={`${TD} hidden whitespace-nowrap md:table-cell`}>
                        {formatDate(promo.startDate)}
                        <p className="text-xs text-gray-500">
                          to {formatDate(promo.endDate)}
                        </p>
                        {timeLeft && (
                          <p className="text-xs font-medium text-amber-700">
                            {timeLeft}
                          </p>
                        )}
                      </td>
                      <td className={TD}>
                        <Badge tone={tone}>{status}</Badge>
                      </td>
                      <td className={`${TD} text-right whitespace-nowrap`}>
                        {status !== "Expired" && (
                          <button
                            type="button"
                            onClick={() => toggleActive(promo)}
                            disabled={savingId === promo._id}
                            aria-label={`Turn ${promo.isActive ? "off" : "on"} ${promo.code}`}
                            title={promo.isActive ? "Turn off" : "Turn on"}
                            className={ICON_BUTTON}
                          >
                            {promo.isActive ? (
                              <Pause size={18} />
                            ) : (
                              <Play size={18} />
                            )}
                          </button>
                        )}
                        <Link
                          href={`/admin/promo-codes/edit/${promo._id}`}
                          aria-label={`Edit ${promo.code}`}
                          title="Edit"
                          className={`${ICON_BUTTON} max-sm:hidden`}
                        >
                          <Pencil size={18} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(promo)}
                          aria-label={`Delete ${promo.code}`}
                          title="Delete"
                          className={DELETE_ICON_BUTTON}
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="border-t border-gray-200 px-5 py-3 text-xs text-gray-600">
          {visible.length === promoCodes.length
            ? plural(promoCodes.length, "promo code")
            : `Showing ${visible.length} of ${plural(promoCodes.length, "promo code")}`}
        </p>
      </div>
    </>
  );
}
