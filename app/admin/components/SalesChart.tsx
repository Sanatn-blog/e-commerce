"use client";

import { useState } from "react";
import { formatCurrency } from "@/lib/currency";
import Card from "./Card";

export interface MonthlyData {
  month: string;
  revenue: number;
  orders: number;
}

type View = "revenue" | "orders";

const formatOrders = (count: number) =>
  `${count.toLocaleString("en-IN")} ${count === 1 ? "order" : "orders"}`;

// Short axis labels: ₹500, ₹2k, ₹1.5L, ₹3Cr
const formatShort = (value: number) => {
  const units: [number, string][] = [
    [1e7, "Cr"],
    [1e5, "L"],
    [1e3, "k"],
  ];
  const unit = units.find(([size]) => value >= size);
  return unit ? `${+(value / unit[0]).toFixed(2)}${unit[1]}` : String(value);
};

// A round step that splits the axis into at most four parts
const axisStep = (max: number) => {
  const rough = Math.max(max / 4, 1);
  const power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 5, 10].map((n) => n * power).find((step) => step >= rough)!;
};

export default function SalesChart({ data }: { data: MonthlyData[] }) {
  const [view, setView] = useState<View>("revenue");

  const max = Math.max(...data.map((item) => item[view]));
  const step = axisStep(max);
  const top = Math.max(Math.ceil(max / step), 1) * step;
  const ticks = Array.from(
    { length: Math.round(top / step) + 1 },
    (_, i) => i * step
  );
  const format = view === "revenue" ? formatCurrency : formatOrders;

  return (
    <Card
      title="Sales"
      description={`Last ${data.length} months`}
      className="lg:col-span-2"
      action={
        <div
          role="group"
          aria-label="Show sales by"
          className="flex rounded-lg bg-gray-100 p-1"
        >
          {(["revenue", "orders"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => setView(option)}
              className={`min-h-9 rounded-md px-3 text-sm font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-rose-600 sm:min-h-7 ${
                view === option
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      }
    >
      {max === 0 ? (
        <p className="flex h-64 items-center justify-center text-sm text-gray-500">
          No sales in the last {data.length} months
        </p>
      ) : (
        <div className="relative h-64 pt-8 pb-7 pl-12">
          <div className="relative h-full">
            {ticks.map((tick) => (
              <div
                key={tick}
                aria-hidden="true"
                className={`absolute inset-x-0 border-t ${
                  tick === 0 ? "border-gray-300" : "border-gray-100"
                }`}
                style={{ bottom: `${(tick / top) * 100}%` }}
              >
                <span className="absolute right-full mr-2 -translate-y-1/2 text-xs whitespace-nowrap text-gray-500 tabular-nums">
                  {view === "revenue" && "₹"}
                  {formatShort(tick)}
                </span>
              </div>
            ))}
            <ul className="absolute inset-0 flex">
              {data.map((item, index) => {
                // Twelve month names only fit a phone if every other one is left out
                const skipOnPhone =
                  data.length > 6 && (data.length - index) % 2 === 0;
                const height = `${(item[view] / top) * 100}%`;
                return (
                  <li
                    key={item.month}
                    tabIndex={0}
                    aria-label={`${item.month}: ${format(item[view])}`}
                    className="group relative flex flex-1 items-end justify-center rounded outline-none focus-visible:outline-2 focus-visible:outline-rose-600"
                  >
                    <div
                      className="w-3/5 max-w-10 rounded-t bg-rose-600 transition-colors group-hover:bg-rose-700"
                      style={{ height }}
                    />
                    <div
                      className="pointer-events-none absolute left-1/2 z-10 mb-1.5 hidden -translate-x-1/2 rounded-md bg-gray-900 px-2 py-1 text-xs whitespace-nowrap text-white group-hover:block group-focus-visible:block"
                      style={{ bottom: height }}
                    >
                      <span className="font-semibold">
                        {format(item[view])}
                      </span>
                    </div>
                    <span
                      className={`absolute top-full mt-2 text-xs text-gray-600 ${
                        skipOnPhone ? "max-sm:hidden" : ""
                      }`}
                    >
                      {item.month.slice(0, 3)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </Card>
  );
}
