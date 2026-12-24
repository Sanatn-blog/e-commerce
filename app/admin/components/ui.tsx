import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

const CONTROL =
  "rounded-lg border border-gray-300 bg-white px-3 text-base text-gray-900 transition-colors placeholder:text-gray-400 hover:border-gray-400 focus:border-rose-600 focus:ring-1 focus:ring-rose-600 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500 sm:text-sm";
export const INPUT = `${CONTROL} block h-11 w-full sm:h-10`;
export const TEXTAREA = `${CONTROL} block w-full py-2.5`;
export const FILTER_SELECT = `${CONTROL} h-11 min-w-0 flex-1 sm:h-10 sm:flex-none`;
export const CHECKBOX = "size-4 shrink-0 accent-rose-600";

const BUTTON =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-not-allowed disabled:opacity-60 sm:h-10";
export const PRIMARY_BUTTON = `${BUTTON} bg-rose-600 text-white hover:bg-rose-700`;
export const SECONDARY_BUTTON = `${BUTTON} border border-gray-300 bg-white text-gray-700 hover:bg-gray-50`;
export const DANGER_BUTTON = `${BUTTON} bg-red-700 text-white hover:bg-red-800`;

const ICON =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-not-allowed disabled:opacity-50";
export const ICON_BUTTON = `${ICON} hover:bg-gray-100 hover:text-gray-900`;
export const DELETE_ICON_BUTTON = `${ICON} hover:bg-red-50 hover:text-red-700`;

export const PANEL = "rounded-xl border border-gray-200 bg-white";
export const TOOLBAR = "flex flex-wrap items-center gap-2 border-b border-gray-200 p-4";
export const TABLE_HEAD = "border-b border-gray-200 bg-gray-50";
const CELL =
  "px-2 py-3 first:pl-4 sm:px-4 sm:first:pl-5 sm:last:pr-5";
export const TH =
  `${CELL} text-left text-xs font-medium whitespace-nowrap text-gray-600`;
export const TD = `${CELL} text-sm text-gray-700`;
export const ROW = "transition-colors hover:bg-gray-50";

export const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const BADGE_TONES = {
  gray: "bg-gray-100 text-gray-700",
  green: "bg-green-100 text-green-800",
  yellow: "bg-yellow-100 text-yellow-800",
  red: "bg-red-100 text-red-800",
  blue: "bg-blue-100 text-blue-800",
};

export type BadgeTone = keyof typeof BADGE_TONES;

const BADGE =
  "inline-block rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap";

export function Badge({
  tone = "gray",
  children,
}: {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return <span className={`${BADGE} ${BADGE_TONES[tone]}`}>{children}</span>;
}

export function OrderStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`${BADGE} capitalize ${
        ORDER_STATUS_COLORS[status] ?? BADGE_TONES.gray
      }`}
    >
      {status}
    </span>
  );
}

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const formatTime = (date: string) =>
  new Date(date).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

export const formatDateTime = (date: string) =>
  `${formatDate(date)}, ${formatTime(date)}`;

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString("en-IN")} ${count === 1 ? one : many}`;

export function PageHeader({
  title,
  description,
  back,
  children,
}: {
  title: string;
  description?: string;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <div className="mb-6">
      {back && (
        <Link
          href={back.href}
          className="-mt-2 mb-1 inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-rose-600 sm:min-h-9"
        >
          <ArrowLeft size={16} />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
            {title}
          </h1>
          {description && (
            <p className="mt-0.5 text-sm text-gray-600">{description}</p>
          )}
        </div>
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
    </div>
  );
}

export function Field({
  label,
  hint,
  required,
  className = "",
  children,
}: {
  label: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-gray-900">
          {label}
          {required && (
            <span aria-hidden="true" className="text-rose-600">
              {" "}
              *
            </span>
          )}
        </span>
        {children}
      </label>
      {hint && <p className="mt-1.5 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative w-full sm:w-auto sm:min-w-64 sm:flex-1">
      <Search
        size={18}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
      />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${INPUT} pl-10`}
      />
    </div>
  );
}

/** Filter buttons with counts, along the top of a panel */
export function FilterTabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string;
  tabs: { value: T; label?: string; count: number }[];
  value: string;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex gap-1 overflow-x-auto border-b border-gray-200 p-2"
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={`h-10 shrink-0 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-600 ${
            value === tab.value
              ? "bg-rose-50 text-rose-700"
              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          }`}
        >
          <span className="inline-block first-letter:uppercase">
            {tab.label ?? tab.value}
          </span>{" "}
          <span className="font-normal tabular-nums">{tab.count}</span>
        </button>
      ))}
    </div>
  );
}

export function Switch({
  checked,
  disabled,
  onChange,
  label,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      aria-label={label}
      onClick={onChange}
      className="group inline-flex min-h-10 items-center gap-2 rounded text-sm text-gray-700 focus-visible:outline-2 focus-visible:outline-rose-600 disabled:cursor-wait disabled:opacity-60"
    >
      <span
        className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
          checked
            ? "bg-green-700 group-hover:bg-green-800"
            : "bg-gray-400 group-hover:bg-gray-500"
        }`}
      >
        <span
          className={`size-4 rounded-full bg-white transition-transform ${
            checked ? "translate-x-4" : ""
          }`}
        />
      </span>
      <span className="max-sm:hidden">{checked ? "Active" : "Inactive"}</span>
    </button>
  );
}

export function EmptyState({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children?: ReactNode;
}) {
  return (
    <div className="px-4 py-14 text-center">
      <p className="text-sm font-medium text-gray-900">{title}</p>
      {hint && <p className="mt-1 text-sm text-gray-600">{hint}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function LoadError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div role="alert" className="px-4 py-14 text-center">
      <p className="text-sm font-medium text-gray-900">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className={`${SECONDARY_BUTTON} mt-4`}
      >
        Try again
      </button>
    </div>
  );
}
