"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { FormSkeleton } from "../../components/skeletons";
import {
  CHECKBOX,
  Field,
  INPUT,
  LoadError,
  PANEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "../../components/ui";

const EMPTY = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  minPurchaseAmount: "0",
  maxDiscountAmount: "",
  usageLimit: "",
  startDate: "",
  endDate: "",
  isActive: true,
};

// A date field shows and returns the admin's local time, without a time zone
const toDateField = (date: string) => {
  const local = new Date(date);
  local.setMinutes(local.getMinutes() - local.getTimezoneOffset());
  return local.toISOString().slice(0, 16);
};

// Adds a promo code, or edits the one with promoId
export default function PromoCodeForm({ promoId }: { promoId?: string }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(!!promoId);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  const update = (changes: Partial<typeof EMPTY>) =>
    setForm((prev) => ({ ...prev, ...changes }));

  const isPercentage = form.discountType === "percentage";

  const fetchPromoCode = async () => {
    try {
      const response = await fetch(`/api/admin/promo-codes/${promoId}`);
      if (!response.ok) throw new Error(`Status ${response.status}`);
      const promo = await response.json();
      setForm({
        code: promo.code,
        description: promo.description ?? "",
        discountType: promo.discountType,
        discountValue: String(promo.discountValue),
        minPurchaseAmount: String(promo.minPurchaseAmount),
        maxDiscountAmount: promo.maxDiscountAmount?.toString() ?? "",
        usageLimit: promo.usageLimit?.toString() ?? "",
        startDate: toDateField(promo.startDate),
        endDate: toDateField(promo.endDate),
        isActive: promo.isActive,
      });
      setFailed(false);
    } catch (error) {
      console.error("Error fetching promo code:", error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (promoId) fetchPromoCode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promoId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (form.endDate <= form.startDate) {
      toast.error("The end date must be after the start date");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(
        promoId
          ? `/api/admin/promo-codes/${promoId}`
          : "/api/admin/promo-codes",
        {
          method: promoId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            code: form.code.trim().toUpperCase(),
            discountValue: parseFloat(form.discountValue),
            minPurchaseAmount: parseFloat(form.minPurchaseAmount),
            maxDiscountAmount:
              isPercentage && form.maxDiscountAmount
                ? parseFloat(form.maxDiscountAmount)
                : null,
            usageLimit: form.usageLimit ? parseInt(form.usageLimit) : null,
            startDate: new Date(form.startDate).toISOString(),
            endDate: new Date(form.endDate).toISOString(),
          }),
        }
      );

      if (!response.ok) {
        const { error } = await response.json();
        throw new Error(error);
      }

      toast.success(promoId ? "Promo code updated" : "Promo code added");
      router.push("/admin/promo-codes");
    } catch (error) {
      console.error("Error saving promo code:", error);
      toast.error(
        (error instanceof Error && error.message) ||
          "Could not save the promo code"
      );
      setSaving(false);
    }
  };

  if (loading || failed) {
    return (
      <div className={PANEL}>
        {loading ? (
          <FormSkeleton label="Loading promo code" fields={8} />
        ) : (
          <LoadError
            message="Could not load this promo code."
            onRetry={() => {
              setLoading(true);
              fetchPromoCode();
            }}
          />
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`${PANEL} p-5`}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Code" required hint="What customers type at checkout.">
          <input
            type="text"
            required
            autoComplete="off"
            value={form.code}
            onChange={(e) => update({ code: e.target.value })}
            placeholder="SUMMER10"
            className={`${INPUT} uppercase`}
          />
        </Field>
        <Field label="Description">
          <input
            type="text"
            value={form.description}
            onChange={(e) => update({ description: e.target.value })}
            placeholder="Summer sale discount"
            className={INPUT}
          />
        </Field>
        <Field label="Discount type" required>
          <select
            value={form.discountType}
            onChange={(e) => update({ discountType: e.target.value })}
            className={INPUT}
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed amount (₹)</option>
          </select>
        </Field>
        <Field
          label={isPercentage ? "Discount (%)" : "Discount (₹)"}
          required
        >
          <input
            type="number"
            inputMode="decimal"
            required
            min="0"
            max={isPercentage ? 100 : undefined}
            step="0.01"
            value={form.discountValue}
            onChange={(e) => update({ discountValue: e.target.value })}
            className={INPUT}
          />
        </Field>
        {isPercentage && (
          <Field
            label="Maximum discount (₹)"
            hint="Leave empty for no maximum."
          >
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={form.maxDiscountAmount}
              onChange={(e) => update({ maxDiscountAmount: e.target.value })}
              className={INPUT}
            />
          </Field>
        )}
        <Field
          label="Minimum order (₹)"
          required
          hint="Enter 0 for no minimum."
        >
          <input
            type="number"
            inputMode="decimal"
            required
            min="0"
            step="0.01"
            value={form.minPurchaseAmount}
            onChange={(e) => update({ minPurchaseAmount: e.target.value })}
            className={INPUT}
          />
        </Field>
        <Field label="Usage limit" hint="Leave empty for unlimited use.">
          <input
            type="number"
            inputMode="numeric"
            min="1"
            value={form.usageLimit}
            onChange={(e) => update({ usageLimit: e.target.value })}
            className={INPUT}
          />
        </Field>
        <Field label="Starts" required className="sm:col-start-1">
          <input
            type="datetime-local"
            required
            value={form.startDate}
            onChange={(e) => update({ startDate: e.target.value })}
            className={INPUT}
          />
        </Field>
        <Field label="Ends" required>
          <input
            type="datetime-local"
            required
            min={form.startDate}
            value={form.endDate}
            onChange={(e) => update({ endDate: e.target.value })}
            className={INPUT}
          />
        </Field>
        <label className="flex min-h-10 items-center gap-2.5 text-sm font-medium text-gray-900 sm:col-span-2">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => update({ isActive: e.target.checked })}
            className={CHECKBOX}
          />
          Active
        </label>
      </div>

      <div className="mt-5 flex justify-end gap-2 border-t border-gray-200 pt-5">
        <Link href="/admin/promo-codes" className={SECONDARY_BUTTON}>
          Cancel
        </Link>
        <button type="submit" disabled={saving} className={PRIMARY_BUTTON}>
          {saving && <Loader2 size={16} className="animate-spin" />}
          {saving ? "Saving" : promoId ? "Save changes" : "Add promo code"}
        </button>
      </div>
    </form>
  );
}
