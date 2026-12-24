import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, MapPin, Truck } from "lucide-react";
import HelpPage, {
  HelpSection,
  KeyFacts,
  Steps,
} from "../components/HelpPage";
import { TEXT_ACTION } from "../components/formStyles";
import { formatCurrency } from "@/lib/currency";
import { FREE_SHIPPING_MIN, SHIPPING_FEE } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Shipping | FashionStore",
  description: "Shipping costs, delivery times and how to track your order.",
};

export default function ShippingPage() {
  return (
    <HelpPage
      current="/shipping"
      title="Shipping"
      description="What delivery costs, how long it takes and how to follow your order."
    >
      <KeyFacts
        facts={[
          {
            icon: Truck,
            title: `Free from ${formatCurrency(FREE_SHIPPING_MIN)}`,
            text: `${formatCurrency(SHIPPING_FEE)} on smaller orders`,
          },
          {
            icon: CalendarDays,
            title: "5 to 7 business days",
            text: "After your order has shipped",
          },
          {
            icon: MapPin,
            title: "Across India",
            text: "To any address with a valid PIN code",
          },
        ]}
      />

      <HelpSection id="cost" title="Shipping cost">
        <p>
          Shipping is free when your items come to{" "}
          {formatCurrency(FREE_SHIPPING_MIN)} or more after any promo discount
          and before GST. Below that it costs {formatCurrency(SHIPPING_FEE)} per
          order. Your cart shows the exact amount before you check out.
        </p>
      </HelpSection>

      <HelpSection id="after-ordering" title="After you order">
        <Steps
          steps={[
            {
              title: "We prepare your order",
              text: "This usually takes 1 to 2 business days, and can take longer during sales and holidays.",
            },
            {
              title: "We ship it",
              text: "The status of your order changes to Shipped. If the courier gives us a tracking number, you'll find it on the order's page.",
            },
            {
              title: "It arrives",
              text: "Standard delivery takes 5 to 7 business days. If you chose cash on delivery, you pay when it arrives.",
            },
          ]}
        />
      </HelpSection>

      <HelpSection id="tracking" title="Track your order">
        <p>
          Log in and open{" "}
          <Link href="/account?section=orders" className={TEXT_ACTION}>
            your orders
          </Link>{" "}
          to see where each one is. If you ordered without logging in first, use
          the email address you entered at checkout.
        </p>
      </HelpSection>

      <HelpSection id="problems" title="Late, lost or damaged orders">
        <p>
          <Link href="/contact" className={TEXT_ACTION}>
            Contact us
          </Link>{" "}
          with your order number and we&apos;ll take it up with the courier.
        </p>
        <p>
          If something arrived damaged, keep the packaging and take a few photos
          of the damage. They help us sort it out faster.
        </p>
      </HelpSection>
    </HelpPage>
  );
}
