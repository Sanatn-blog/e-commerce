import type { Metadata } from "next";
import type { ReactNode } from "react";
import HelpPage, { BulletList } from "../components/HelpPage";
import { TEXT_ACTION } from "../components/formStyles";
import {
  EMAIL_HREF,
  PHONE_HREF,
  STORE_ADDRESS,
  STORE_EMAIL,
  STORE_PHONE,
} from "@/lib/storeInfo";

export const metadata: Metadata = {
  title: "Privacy policy | FashionStore",
  description: "What information we collect, why, and the choices you have.",
};

// Change this whenever the policy below changes
const LAST_UPDATED = "24 December 2026";

const SECTIONS: { id: string; title: string; content: ReactNode }[] = [
  {
    id: "information-we-collect",
    title: "Information we collect",
    content: (
      <>
        <p>We collect the information you give us when you:</p>
        <BulletList
          items={[
            "Create an account or log in",
            "Place an order",
            "Write a review",
            "Subscribe to our newsletter",
            "Contact us",
          ]}
        />
        <p>
          Depending on what you do, this includes your name, email address,
          mobile number, delivery addresses, profile photo and order history.
        </p>
        <p>
          When you visit our website, we may also automatically receive
          information about your device, such as your IP address, browser type
          and operating system.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use-it",
    title: "How we use your information",
    content: (
      <BulletList
        items={[
          "To process and deliver your orders",
          "To contact you about your orders and account",
          "To send you marketing messages, if you agreed to them",
          "To improve our website and customer service",
          "To prevent fraud and keep our website secure",
        ]}
      />
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    content: (
      <>
        <p>
          We do not sell your personal information. We may share what is needed
          with:
        </p>
        <BulletList
          items={[
            "Razorpay, which processes online payments",
            "Courier companies that deliver your orders",
            "Service providers that help us run the store, such as email and image hosting",
            "Law enforcement, when the law requires it",
          ]}
        />
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    content: (
      <p>
        We use appropriate technical and organizational measures to protect your
        personal information. However, no method of sending data over the
        internet is 100% secure, and we cannot guarantee absolute security.
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    content: (
      <>
        <p>You have the right to:</p>
        <BulletList
          items={[
            "See the personal information we have about you",
            "Correct information that is wrong",
            "Ask us to delete your information",
            "Opt out of marketing messages",
            "Object to how we use your information",
          ]}
        />
        <p>
          You can correct your name, mobile number and addresses in your
          account. For anything else, contact us.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and browser storage",
    content: (
      <p>
        We use a cookie to keep you logged in, and your browser&apos;s storage to
        remember your cart, wishlist and checkout details. You can clear or
        block both in your browser settings, but logging in and ordering will not
        work without them.
      </p>
    ),
  },
  {
    id: "children",
    title: "Children's privacy",
    content: (
      <p>
        Our website is not intended for children under 13 years of age. We do
        not knowingly collect personal information from children under 13.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    content: (
      <p>
        We may update this policy from time to time. We will post the new version
        on this page and change the date at the top.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us about privacy",
    content: (
      <>
        <p>For questions about this policy or your information:</p>
        <address className="not-italic">
          <a href={EMAIL_HREF} className={TEXT_ACTION}>
            {STORE_EMAIL}
          </a>
          <br />
          <a href={PHONE_HREF} className={TEXT_ACTION}>
            {STORE_PHONE}
          </a>
          <br />
          {STORE_ADDRESS.join(", ")}
        </address>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <HelpPage
      current="/privacy"
      title="Privacy policy"
      description="What information we collect when you shop with us, why, and the choices you have."
    >
      <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
        <p className="text-sm text-gray-600">Last updated {LAST_UPDATED}</p>
        <nav aria-labelledby="contents-heading" className="mt-4">
          <h2 id="contents-heading" className="font-semibold text-gray-900">
            On this page
          </h2>
          <ul className="mt-2 gap-x-8 sm:columns-2">
            {SECTIONS.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`} className={`inline-block py-1.5 ${TEXT_ACTION}`}>
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 divide-y divide-gray-200 border-t border-gray-200">
          {SECTIONS.map(({ id, title, content }) => (
            // Leaves room for the sticky navbar when a link jumps here
            <section
              key={id}
              id={id}
              aria-label={title}
              className="scroll-mt-20 py-6 last:pb-0"
            >
              <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
              <div className="mt-3 max-w-prose space-y-3 leading-7 text-gray-600">
                {content}
              </div>
            </section>
          ))}
        </div>
      </div>
    </HelpPage>
  );
}
