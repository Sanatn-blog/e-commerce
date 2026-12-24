"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Copy, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { formatCurrency } from "@/lib/currency";
import CustomAlert from "../../components/CustomAlert";
import { TableSkeleton } from "../../components/skeletons";
import {
  Badge,
  DELETE_ICON_BUTTON,
  EmptyState,
  ICON_BUTTON,
  LoadError,
  PANEL,
  PRIMARY_BUTTON,
  ROW,
  TABLE_HEAD,
  TD,
  TH,
  formatDate,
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

export default function PromoCodesTable() {
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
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
    } finally {
      setLoading(false);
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

  if (loading || failed || promoCodes.length === 0) {
    return (
      <div className={PANEL}>
        {loading ? (
          <TableSkeleton
            label="Loading promo codes"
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
            onRetry={() => {
              setLoading(true);
              fetchPromoCodes();
            }}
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
      <div className={`${PANEL} overflow-x-auto`}>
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
            {promoCodes.map((promo) => {
              const [tone, status] = getStatus(promo);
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
                  </td>
                  <td className={TD}>
                    <Badge tone={tone}>{status}</Badge>
                  </td>
                  <td className={`${TD} text-right whitespace-nowrap`}>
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
    </>
  );
}
