import { SORTS, type Sort } from "@/lib/storeProducts";

export default function SortSelect({
  value,
  onChange,
}: {
  value: Sort;
  onChange: (sort: Sort) => void;
}) {
  return (
    <select
      aria-label="Sort products"
      value={value}
      onChange={(e) => onChange(e.target.value as Sort)}
      className="min-h-11 min-w-0 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-transparent focus:ring-2 focus:ring-rose-600 focus:outline-none"
    >
      {Object.entries(SORTS).map(([sort, label]) => (
        <option key={sort} value={sort}>
          {label}
        </option>
      ))}
    </select>
  );
}
