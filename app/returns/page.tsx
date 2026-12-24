import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, PackageCheck, Wallet } from "lucide-react";
import HelpPage, {
  BulletList,
  HelpSection,
  KeyFacts,
  Steps,
} from "../components/HelpPage";
import { TEXT_ACTION } from "../components/formStyles";
import { RETURN_DAYS } from "@/lib/storeInfo";

export const metadata: Metadata = {
  title: "Returns and refunds | FashionStore",
  description: "How to return an item, what we accept and when you get a refund.",
};

export default function ReturnsPage() {
  return (
    <HelpPage
      current="/returns"
      title="Returns and refunds"
      description={`Not happy with something? You can send it back within ${RETURN_DAYS} days of delivery.`}
    >
      <KeyFacts
        facts={[
          {
            icon: CalendarDays,
            title: `${RETURN_DAYS} days to return`,
            text: "Counted from the day of delivery",
          },
          {
            icon: PackageCheck,
            title: "Free return shipping",
            text: "We send you a prepaid label",
          },
          {
            icon: Wallet,
            title: "Refund in 5 to 7 business days",
            text: "After we receive your return",
          },
        ]}
      />

      <HelpSection id="how-to-return" title="How to return an item">
        <Steps
          steps={[
            {
              title: "Contact us",
              text: "Tell us your order number and which item you want to return.",
            },
            {
              title: "Get your return label",
              text: "We'll email you a prepaid shipping label.",
            },
            {
              title: "Pack the item",
              text: "Use the original packaging and leave the tags on.",
            },
            {
              title: "Send it back",
              text: "Stick the label on the package and drop it off with the courier.",
            },
          ]}
        />
        <p>
          <Link href="/contact" className={TEXT_ACTION}>
            Start a return
          </Link>
        </p>
      </HelpSection>

      <HelpSection id="conditions" title="What we accept">
        <p>The item needs to be:</p>
        <BulletList
          items={[
            "Unused and in the condition you received it",
            "In its original packaging",
            "Complete with all tags and labels",
            "Sent with your order number or another proof of purchase",
          ]}
        />
        <p>
          We can&apos;t take back opened personal care items, or final sale and
          clearance items.
        </p>
      </HelpSection>

      <HelpSection id="refunds" title="Refunds">
        <p>
          We check your return when it arrives and process the refund within 5 to
          7 business days, to the payment method you used.
        </p>
        <p>
          Your bank or card company can take another 5 to 10 business days to
          show the money in your account.
        </p>
      </HelpSection>

      <HelpSection id="exchanges" title="Exchanges">
        <p>
          Want another size, color or product? Return the item and place a new
          order for the one you want. That way you don&apos;t have to wait for
          the return to reach us.
        </p>
      </HelpSection>
    </HelpPage>
  );
}
