import type { ReactNode } from "react";
import { PANEL, TABLE_HEAD, TD, TH, TOOLBAR } from "./ui";

const range = (count: number) => Array.from({ length: count }, (_, i) => i);

function Bone({ className }: { className: string }) {
  return <div className={`max-w-full rounded bg-gray-200 ${className}`} />;
}

/** Announces the label to screen readers and hides the placeholder shapes */
function Skeleton({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div
        aria-hidden="true"
        className={`animate-pulse motion-reduce:animate-none ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

function TabBones({ count }: { count: number }) {
  return (
    <div className="flex gap-2 overflow-hidden border-b border-gray-200 p-2">
      {range(count).map((i) => (
        <Bone key={i} className="h-10 w-16 shrink-0 rounded-lg" />
      ))}
    </div>
  );
}

function ToolbarBones({ filters = 0 }: { filters?: number }) {
  return (
    <div className={TOOLBAR}>
      <Bone className="h-11 w-full rounded-lg sm:h-10 sm:w-auto sm:min-w-64 sm:flex-1" />
      {range(filters).map((i) => (
        <Bone
          key={i}
          className="h-11 flex-1 rounded-lg sm:h-10 sm:w-36 sm:flex-none"
        />
      ))}
    </div>
  );
}

const CELLS = {
  image: (
    <div className="flex items-center gap-3">
      <Bone className="size-12 shrink-0 rounded-lg" />
      <Bone className="h-4 w-24 sm:w-40" />
    </div>
  ),
  avatar: (
    <div className="flex items-center gap-3">
      <Bone className="size-10 shrink-0 rounded-full" />
      <div className="space-y-2">
        <Bone className="h-4 w-24 sm:w-32" />
        <Bone className="h-3 w-28 sm:w-40" />
      </div>
    </div>
  ),
  lines: (
    <div className="space-y-2">
      <Bone className="h-4 w-24" />
      <Bone className="h-3 w-28" />
    </div>
  ),
  text: <Bone className="h-4 w-20" />,
  email: <Bone className="h-4 w-36 sm:w-56" />,
  badge: <Bone className="h-6 w-16 rounded-full" />,
  action: <Bone className="my-2 ml-auto size-6" />,
};

export interface SkeletonColumn {
  cell: keyof typeof CELLS;
  /** Responsive classes, the same as on the real column */
  className?: string;
}

function TableBones({ columns }: { columns: SkeletonColumn[] }) {
  return (
    <div className="overflow-hidden">
      <table className="w-full">
        <thead className={TABLE_HEAD}>
          <tr>
            {columns.map(({ cell, className = "" }, i) => (
              <th key={i} className={`${TH} ${className}`}>
                <Bone className={`h-4 ${cell === "action" ? "w-0" : "w-14"}`} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {range(8).map((row) => (
            <tr key={row}>
              {columns.map(({ cell, className = "" }, i) => (
                <td key={i} className={`${TD} ${className}`}>
                  {CELLS[cell]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Goes inside a panel */
export function TableSkeleton({
  label,
  tabs,
  filters,
  columns,
}: {
  label: string;
  tabs: number;
  filters: number;
  columns: SkeletonColumn[];
}) {
  return (
    <Skeleton label={label}>
      <TabBones count={tabs} />
      <ToolbarBones filters={filters} />
      <TableBones columns={columns} />
    </Skeleton>
  );
}

export function OrdersSkeleton() {
  return (
    <TableSkeleton
      label="Loading orders"
      tabs={6}
      filters={2}
      columns={[
        { cell: "lines" },
        { cell: "text", className: "hidden xl:table-cell" },
        { cell: "image", className: "hidden lg:table-cell" },
        { cell: "lines", className: "hidden sm:table-cell" },
        { cell: "text" },
        { cell: "badge" },
        { cell: "action", className: "hidden sm:table-cell" },
      ]}
    />
  );
}

export function CustomersSkeleton() {
  return (
    <TableSkeleton
      label="Loading customers"
      tabs={4}
      filters={1}
      columns={[
        { cell: "avatar" },
        { cell: "text", className: "hidden xl:table-cell" },
        { cell: "text", className: "hidden sm:table-cell" },
        { cell: "text" },
        { cell: "badge", className: "hidden sm:table-cell" },
        { cell: "text", className: "hidden lg:table-cell" },
        { cell: "text", className: "hidden xl:table-cell" },
        { cell: "action", className: "hidden sm:table-cell" },
      ]}
    />
  );
}

export function ProductsSkeleton() {
  return (
    <TableSkeleton
      label="Loading products"
      tabs={3}
      filters={2}
      columns={[
        { cell: "image" },
        { cell: "text", className: "hidden md:table-cell" },
        { cell: "text", className: "hidden sm:table-cell" },
        { cell: "badge" },
        { cell: "action" },
      ]}
    />
  );
}

function StatBones() {
  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {range(4).map((i) => (
        <div key={i} className={`${PANEL} min-w-0 p-4 sm:p-5`}>
          <Bone className="h-4 w-24" />
          <Bone className="mt-3 h-6 w-20" />
          <Bone className="mt-3 h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

/** Goes inside a panel */
export function SubscribersSkeleton() {
  return (
    <TableSkeleton
      label="Loading subscribers"
      tabs={3}
      filters={1}
      columns={[
        { cell: "email" },
        { cell: "text", className: "hidden sm:table-cell" },
        { cell: "badge" },
        { cell: "action" },
      ]}
    />
  );
}

/** Stat cards and charts, for the dashboard and the analytics page */
export function OverviewSkeleton({ label }: { label: string }) {
  return (
    <Skeleton label={label} className="space-y-4">
      <StatBones />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className={`${PANEL} p-5 lg:col-span-2`}>
          <Bone className="h-5 w-32" />
          <Bone className="mt-6 h-64 w-full rounded-lg" />
        </div>
        <div className={`${PANEL} p-5`}>
          <Bone className="h-5 w-32" />
          <div className="mt-6 space-y-6">
            {range(5).map((i) => (
              <div key={i} className="space-y-2">
                <Bone className="h-3 w-24" />
                <Bone className="h-2 w-full rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Skeleton>
  );
}

export function SlidesSkeleton() {
  return (
    <Skeleton
      label="Loading slides"
      className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      {range(3).map((i) => (
        <div key={i} className={`${PANEL} overflow-hidden`}>
          <div className="aspect-[16/7] bg-gray-200" />
          <div className="space-y-2 p-4 pb-2">
            <Bone className="h-4 w-40" />
            <Bone className="h-4 w-56" />
          </div>
          <div className="flex items-center gap-3 px-4 pt-2 pb-5">
            <Bone className="h-6 w-16 rounded-full" />
            <Bone className="h-4 w-14" />
          </div>
        </div>
      ))}
    </Skeleton>
  );
}

export function MessagesSkeleton() {
  return (
    <Skeleton
      label="Loading messages"
      className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
    >
      <div className={PANEL}>
        <TabBones count={4} />
        <ToolbarBones filters={0} />
        <div className="divide-y divide-gray-100">
          {range(6).map((i) => (
            <div key={i} className="space-y-3 px-4 py-4">
              <div className="flex justify-between gap-3">
                <Bone className="h-4 w-32" />
                <Bone className="h-3 w-20" />
              </div>
              <Bone className="h-4 w-48" />
              <Bone className="h-4 w-64" />
            </div>
          ))}
        </div>
      </div>
      <div className={`${PANEL} space-y-4 p-5 max-lg:hidden`}>
        <Bone className="h-5 w-56" />
        <Bone className="h-4 w-40" />
        <Bone className="h-32 w-full rounded-lg" />
      </div>
    </Skeleton>
  );
}

/** Goes inside a panel */
export function NotificationsSkeleton() {
  return (
    <Skeleton label="Loading notifications">
      <ToolbarBones filters={1} />
      <div className="divide-y divide-gray-100">
        {range(7).map((i) => (
          <div key={i} className="flex items-start gap-3 px-4 py-4 sm:px-5">
            <Bone className="size-9 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-2">
              <Bone className="h-4 w-40" />
              <Bone className="h-4 w-72" />
              <Bone className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
    </Skeleton>
  );
}

function FieldBones({ className = "h-11 sm:h-10" }: { className?: string }) {
  return (
    <div>
      <Bone className="mb-2 h-4 w-28" />
      <Bone className={`w-full rounded-lg ${className}`} />
    </div>
  );
}

function FormButtonBones() {
  return (
    <div className="flex justify-end gap-2">
      <Bone className="h-11 w-20 rounded-lg sm:h-10" />
      <Bone className="h-11 w-32 rounded-lg sm:h-10" />
    </div>
  );
}

/** A two-column form. Goes inside a panel */
export function FormSkeleton({
  label,
  fields,
}: {
  label: string;
  fields: number;
}) {
  return (
    <Skeleton label={label} className="p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {range(fields).map((i) => (
          <FieldBones key={i} />
        ))}
      </div>
      <div className="mt-5 border-t border-gray-200 pt-5">
        <FormButtonBones />
      </div>
    </Skeleton>
  );
}

export function ProductFormSkeleton() {
  return (
    <Skeleton label="Loading product" className="space-y-4">
      <div className={`${PANEL} space-y-4 p-5`}>
        <Bone className="h-5 w-24" />
        <FieldBones />
        <FieldBones className="h-28" />
        <div className="sm:max-w-sm">
          <FieldBones />
        </div>
      </div>
      <div className={`${PANEL} p-5`}>
        <Bone className="mb-4 h-5 w-32" />
        <div className="grid gap-4 sm:grid-cols-3">
          {range(3).map((i) => (
            <FieldBones key={i} />
          ))}
        </div>
      </div>
      <div className={`${PANEL} p-5`}>
        <Bone className="mb-4 h-5 w-24" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {range(4).map((i) => (
            <Bone key={i} className="aspect-square w-full rounded-lg" />
          ))}
        </div>
      </div>
      <FormButtonBones />
    </Skeleton>
  );
}

/** Orders and addresses in the customer details window */
export function CustomerDetailsSkeleton() {
  return (
    <Skeleton label="Loading orders and addresses" className="space-y-5">
      <div className="border-t border-gray-200 pt-4">
        <Bone className="mb-3 h-4 w-16" />
        <div className="mb-2 grid grid-cols-3 gap-4 rounded-lg bg-gray-50 p-4">
          {range(3).map((i) => (
            <div key={i} className="space-y-2">
              <Bone className="h-3 w-12" />
              <Bone className="h-5 w-16" />
            </div>
          ))}
        </div>
        <div className="divide-y divide-gray-100">
          {range(3).map((i) => (
            <div key={i} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1 space-y-2">
                <Bone className="h-4 w-32" />
                <Bone className="h-3 w-24" />
              </div>
              <Bone className="h-6 w-16 rounded-full" />
              <Bone className="h-4 w-14" />
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-gray-200 pt-4">
        <Bone className="mb-3 h-4 w-28" />
        <div className="grid gap-3 sm:grid-cols-2">
          {range(2).map((i) => (
            <Bone key={i} className="h-28 w-full rounded-lg" />
          ))}
        </div>
      </div>
    </Skeleton>
  );
}
