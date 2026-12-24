import type { ReactNode } from "react";
import Link from "next/link";

export default function Card({
  title,
  description,
  action,
  link,
  className = "",
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  link?: { href: string; label: string };
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-gray-200 bg-white p-5 ${className}`}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h2 className="text-base font-semibold text-gray-900">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm text-gray-600">{description}</p>
          )}
        </div>
        {action}
        {link && (
          <Link
            href={link.href}
            className="-my-1 rounded py-1 text-sm font-medium text-rose-700 hover:text-rose-800 hover:underline focus-visible:outline-2 focus-visible:outline-rose-600"
          >
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
