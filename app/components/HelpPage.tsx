import type { ReactNode } from "react";
import Link from "next/link";
import {
  CircleHelp,
  Mail,
  RotateCcw,
  ShieldCheck,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { FOCUS, SECONDARY_BUTTON } from "./formStyles";

const PAGES = [
  { href: "/faq", label: "FAQ", icon: CircleHelp },
  { href: "/shipping", label: "Shipping", icon: Truck },
  { href: "/returns", label: "Returns", icon: RotateCcw },
  { href: "/contact", label: "Contact us", icon: Mail },
  { href: "/privacy", label: "Privacy", icon: ShieldCheck },
];

type HelpHref = "/faq" | "/shipping" | "/returns" | "/contact" | "/privacy";

const CARD = "rounded-xl border border-gray-200 bg-white p-4 sm:p-6";

// The frame around the help pages: title, links between them and, except on
// the contact page itself, a way to reach the store
export default function HelpPage({
  current,
  title,
  description,
  children,
}: {
  current: HelpHref;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-7xl grow px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-gray-600 sm:text-lg">{description}</p>

      <div className="mt-6 grid items-start gap-6 sm:mt-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
        <nav
          aria-label="Help pages"
          className="rounded-xl border border-gray-200 bg-white p-2 lg:sticky lg:top-24"
        >
          <ul className="flex flex-wrap gap-1 lg:block lg:space-y-1">
            {PAGES.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={current === href ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors lg:gap-3 ${FOCUS} ${
                    current === href
                      ? "bg-gray-900 text-white"
                      : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  <Icon
                    className="h-4.5 w-4.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-6">
          {children}
          {current !== "/contact" && (
            <section
              aria-labelledby="more-help-heading"
              className="flex flex-col gap-4 rounded-xl border border-rose-100 bg-rose-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6"
            >
              <div>
                <h2
                  id="more-help-heading"
                  className="text-lg font-semibold text-gray-900"
                >
                  Still need help?
                </h2>
                <p className="mt-1 text-gray-600">
                  Send us a message, or call us Monday to Saturday.
                </p>
              </div>
              <Link href="/contact" className={`shrink-0 ${SECONDARY_BUTTON}`}>
                Contact us
              </Link>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

export function HelpSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={CARD}>
      <h2 id={id} className="text-lg font-semibold text-gray-900">
        {title}
      </h2>
      <div className="mt-3 max-w-prose space-y-3 leading-7 text-gray-600">
        {children}
      </div>
    </section>
  );
}

// The two or three things most people open the page to find out
export function KeyFacts({
  facts,
}: {
  facts: { icon: LucideIcon; title: string; text: string }[];
}) {
  return (
    <ul className="grid gap-5 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-3 sm:p-6">
      {facts.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex gap-3 sm:flex-col">
          <Icon
            className="h-6 w-6 shrink-0 text-rose-600"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-gray-900">{title}</p>
            <p className="mt-0.5 text-sm text-gray-600">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="space-y-5">
      {steps.map(({ title, text }, index) => (
        <li key={title} className="flex gap-4">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-900 text-sm font-semibold text-white"
          >
            {index + 1}
          </span>
          <div>
            <h3 className="leading-8 font-medium text-gray-900">{title}</h3>
            <p>{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 marker:text-gray-400">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
