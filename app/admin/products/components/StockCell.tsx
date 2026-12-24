"use client";

import { useState, type FormEvent } from "react";
import { Check, Loader2, Pencil, X } from "lucide-react";
import { LOW_STOCK } from "@/lib/lowStock";
import { Badge, ICON_BUTTON, INPUT } from "../../components/ui";

function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <Badge tone="red">Out of stock</Badge>;
  if (stock <= LOW_STOCK) return <Badge tone="yellow">{stock} left</Badge>;
  return <Badge tone="green">{stock} in stock</Badge>;
}

/** The stock of a product. Press it to type a new number */
export default function StockCell({
  name,
  stock,
  onSave,
}: {
  name: string;
  stock: number;
  /** Resolves to whether the new stock was saved */
  onSave: (stock: number) => Promise<boolean>;
}) {
  const [value, setValue] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (value === null) {
    return (
      <button
        type="button"
        onClick={() => setValue(String(stock))}
        aria-label={`Change stock of ${name}, now ${stock}`}
        title="Change stock"
        className="group inline-flex min-h-10 items-center gap-1.5 rounded focus-visible:outline-2 focus-visible:outline-rose-600"
      >
        <StockBadge stock={stock} />
        <Pencil
          size={14}
          className="text-gray-400 group-hover:text-gray-900 max-sm:hidden"
        />
      </button>
    );
  }

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (Number(value) === stock) {
      setValue(null);
      return;
    }
    setSaving(true);
    const saved = await onSave(Number(value));
    setSaving(false);
    if (saved) setValue(null);
  };

  return (
    <form onSubmit={save} className="flex items-center">
      <div className="w-20 shrink-0">
        <input
          type="number"
          inputMode="numeric"
          required
          autoFocus
          min="0"
          step="1"
          aria-label={`Stock of ${name}`}
          value={value}
          disabled={saving}
          onFocus={(e) => e.target.select()}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setValue(null);
          }}
          className={INPUT}
        />
      </div>
      <button
        type="submit"
        disabled={saving}
        aria-label="Save stock"
        title="Save"
        className={ICON_BUTTON}
      >
        {saving ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <Check size={18} />
        )}
      </button>
      <button
        type="button"
        onClick={() => setValue(null)}
        disabled={saving}
        aria-label="Cancel"
        title="Cancel"
        className={ICON_BUTTON}
      >
        <X size={18} />
      </button>
    </form>
  );
}
