import { Headphones, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { RETURN_DAYS } from "@/lib/storeInfo";

const features = [
  {
    icon: Truck,
    title: "Free shipping",
    description: "On orders over ₹500",
  },
  {
    icon: RotateCcw,
    title: "Easy returns",
    description: `Within ${RETURN_DAYS} days of delivery`,
  },
  {
    icon: ShieldCheck,
    title: "Secure payment",
    description: "Protected checkout",
  },
  {
    icon: Headphones,
    title: "Customer support",
    description: "Monday to Saturday",
  },
];

export default function Features() {
  return (
    <section
      aria-label="Why shop with us"
      className="bg-white border-b border-gray-200"
    >
      <ul className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-5">
        {features.map(({ icon: Icon, title, description }) => (
          <li key={title} className="flex items-center gap-3">
            <Icon
              className="w-6 h-6 shrink-0 text-rose-600"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-gray-900">{title}</p>
              <p className="text-xs sm:text-sm text-gray-600">{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
