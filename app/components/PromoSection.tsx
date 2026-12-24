import Link from "next/link";

const PROMOS = [
  {
    title: "New arrivals",
    description: "See the styles we just added to the store.",
    href: "/new-arrivals",
    action: "Shop new arrivals",
    panel: "bg-gray-900",
    text: "text-gray-300",
  },
  {
    title: "On sale now",
    description: "Reduced prices on selected styles.",
    href: "/sale",
    action: "Shop the sale",
    panel: "bg-rose-700",
    text: "text-rose-100",
  },
];

export default function PromoSection({ hasSale }: { hasSale: boolean }) {
  const promos = PROMOS.filter(({ href }) => hasSale || href !== "/sale");

  return (
    <section className="py-10 sm:py-14 grid md:auto-cols-fr md:grid-flow-col gap-4 sm:gap-6">
      {promos.map((promo) => (
        <div
          key={promo.href}
          className={`${promo.panel} rounded-2xl p-6 sm:p-10 text-white`}
        >
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {promo.title}
          </h2>
          <p className={`mt-2 mb-6 ${promo.text}`}>{promo.description}</p>
          <Link
            href={promo.href}
            className="inline-flex items-center min-h-11 px-6 rounded-lg bg-white text-gray-900 font-semibold hover:bg-gray-100 transition-colors"
          >
            {promo.action}
          </Link>
        </div>
      ))}
    </section>
  );
}
