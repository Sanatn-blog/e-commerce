import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Handshake, Users } from "lucide-react";
import Features from "../components/Features";
import {
  FOCUS,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "../components/formStyles";
import { getShopLinks } from "@/lib/shopLinks";

export const metadata: Metadata = {
  title: "About us | FashionStore",
  description:
    "FashionStore sells clothing, shoes and accessories for men, women and kids. Read what we stand for.",
};

const VALUES = [
  {
    icon: BadgeCheck,
    title: "Quality first",
    text: "We choose every product with care, and only sell what meets our standards for quality and durability.",
  },
  {
    icon: Users,
    title: "Customers come first",
    text: "If something isn't right with your order, tell us and we'll help you sort it out.",
  },
  {
    icon: Handshake,
    title: "Honest and clear",
    text: "You see the full price, with GST and shipping, before you pay.",
  },
];

const HEADING =
  "text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl";

export default async function AboutPage() {
  const shopLinks = await getShopLinks();

  return (
    <main className="grow">
      <div className="bg-rose-50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-balance text-gray-900 sm:text-5xl">
            Good clothes for everyone in the family
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-gray-600">
            FashionStore is an online store for clothing, shoes and accessories
            for men, women and kids.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/products" className={PRIMARY_BUTTON}>
              Shop all products
            </Link>
            <Link href="/contact" className={SECONDARY_BUTTON}>
              Contact us
            </Link>
          </div>
        </div>
      </div>

      <Features />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section
          aria-labelledby="story-heading"
          className="grid gap-4 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-8"
        >
          <h2 id="story-heading" className={HEADING}>
            Our story
          </h2>
          <div className="max-w-prose space-y-4 text-lg leading-8 text-gray-600">
            <p>
              We started with a simple goal: to make quality products
              accessible to everyone.
            </p>
            <p>
              That is still how we work today. We pick our collection carefully,
              and we want every customer to get good service, from the first
              visit to the day the order arrives.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="values-heading"
          className="border-t border-gray-200 py-10 sm:py-14"
        >
          <h2 id="values-heading" className={HEADING}>
            What we stand for
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3 lg:gap-6">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6"
              >
                <Icon
                  className="h-7 w-7 text-rose-600"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                  {title}
                </h3>
                <p className="mt-1 leading-7 text-gray-600">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="shop-heading"
          className="border-t border-gray-200 py-10 sm:py-14"
        >
          <h2 id="shop-heading" className={HEADING}>
            Find something you like
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {shopLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex min-h-14 items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white px-4 font-medium text-gray-900 transition-colors hover:border-gray-900 ${FOCUS}`}
                >
                  {label}
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-gray-500"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
