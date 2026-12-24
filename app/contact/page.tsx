import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import HelpPage from "../components/HelpPage";
import { TEXT_ACTION } from "../components/formStyles";
import ContactForm from "./ContactForm";
import {
  EMAIL_HREF,
  PHONE_HREF,
  STORE_ADDRESS,
  STORE_EMAIL,
  STORE_HOURS,
  STORE_PHONE,
} from "@/lib/storeInfo";

export const metadata: Metadata = {
  title: "Contact us | FashionStore",
  description: "Send us a message, call us or write to us.",
};

const CONTACT_DETAILS = [
  {
    icon: Mail,
    label: "Email",
    content: (
      <a href={EMAIL_HREF} className={`wrap-anywhere ${TEXT_ACTION}`}>
        {STORE_EMAIL}
      </a>
    ),
  },
  {
    icon: Phone,
    label: "Phone",
    content: (
      <a href={PHONE_HREF} className={TEXT_ACTION}>
        {STORE_PHONE}
      </a>
    ),
  },
  {
    icon: Clock,
    label: "Opening hours",
    content: STORE_HOURS.map(({ days, hours }) => (
      <span key={days} className="block">
        {days}: {hours}
      </span>
    )),
  },
  {
    icon: MapPin,
    label: "Address",
    content: STORE_ADDRESS.map((line) => (
      <span key={line} className="block">
        {line}
      </span>
    )),
  },
];

export default function ContactPage() {
  return (
    <HelpPage
      current="/contact"
      title="Contact us"
      description="Have a question about an order or a product? Send us a message or give us a call."
    >
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <ContactForm />

        <section
          aria-labelledby="details-heading"
          className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6"
        >
          <h2
            id="details-heading"
            className="text-lg font-semibold text-gray-900"
          >
            Other ways to reach us
          </h2>
          <dl className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
            {CONTACT_DETAILS.map(({ icon: Icon, label, content }) => (
              <div key={label} className="flex gap-3">
                <Icon
                  className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div className="min-w-0 text-sm leading-6">
                  <dt className="font-medium text-gray-900">{label}</dt>
                  <dd className="text-gray-600">{content}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </HelpPage>
  );
}
