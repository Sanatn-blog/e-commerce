import type { Metadata } from "next";
import HelpPage from "../components/HelpPage";
import FaqList, { type FaqGroup } from "./FaqList";
import { formatCurrency } from "@/lib/currency";
import { FREE_SHIPPING_MIN, SHIPPING_FEE } from "@/lib/pricing";
import { RETURN_DAYS } from "@/lib/storeInfo";

export const metadata: Metadata = {
  title: "FAQ | FashionStore",
  description:
    "Answers to common questions about orders, payment, shipping, returns and your account.",
};

const FAQS: FaqGroup[] = [
  {
    title: "Orders and payment",
    questions: [
      {
        question: "How can I pay?",
        answer:
          "Pay online by card, UPI, net banking or wallet through Razorpay, or choose cash on delivery and pay when your order arrives.",
      },
      {
        question: "Can I change or cancel my order?",
        answer:
          "Yes, within 1 hour of placing it. Contact us with your order number as soon as you can. After that we start preparing the order.",
        link: { href: "/contact", label: "Contact us" },
      },
      {
        question: "How do I use a promo code?",
        answer:
          "Enter the code in your cart and select Apply. The discount shows in your order summary before you pay.",
        link: { href: "/cart", label: "Go to your cart" },
      },
    ],
  },
  {
    title: "Shipping and delivery",
    questions: [
      {
        question: "How much does shipping cost?",
        answer: `Shipping is free on orders of ${formatCurrency(FREE_SHIPPING_MIN)} or more, after any promo discount and before GST. Below that it costs ${formatCurrency(SHIPPING_FEE)}.`,
      },
      {
        question: "How long does delivery take?",
        answer:
          "We prepare your order in 1 to 2 business days. Delivery then takes 5 to 7 business days.",
        link: { href: "/shipping", label: "More about shipping" },
      },
      {
        question: "Do you ship outside India?",
        answer: "No, we only deliver to addresses in India at the moment.",
      },
      {
        question: "How can I track my order?",
        answer:
          "Log in and open your orders to see the status of each one. If there is a tracking number, it's on the order's page.",
        link: { href: "/account?section=orders", label: "See your orders" },
      },
      {
        question: "What if my package is lost or damaged?",
        answer:
          "Contact us with your order number and we'll take it up with the courier. If something is damaged, keep the packaging and take a few photos.",
        link: { href: "/contact", label: "Contact us" },
      },
    ],
  },
  {
    title: "Returns and refunds",
    questions: [
      {
        question: "Can I return an item?",
        answer:
          `Yes, within ${RETURN_DAYS} days of delivery. It has to be unused, in its original packaging and with all tags attached.`,
        link: { href: "/returns", label: "How to return an item" },
      },
      {
        question: "Who pays for return shipping?",
        answer: "We do. We'll email you a prepaid label for eligible returns.",
      },
      {
        question: "When will I get my refund?",
        answer:
          "We process it within 5 to 7 business days of receiving your return. Your bank can take another 5 to 10 business days to show it.",
      },
      {
        question: "Can I exchange an item?",
        answer:
          "Return the item and place a new order for the one you want. That way you don't have to wait for the return to reach us.",
      },
    ],
  },
  {
    title: "Your account",
    questions: [
      {
        question: "Do I need an account to order?",
        answer:
          "You don't have to sign up first. Enter your details at checkout and confirm your email address with a 6-digit code. You can log in with the same address later to see your order.",
      },
      {
        question: "I don't have a password. How do I log in?",
        answer:
          "You don't need one. Enter your email address and we'll send you a 6-digit code that works for 10 minutes.",
        link: { href: "/login", label: "Log in" },
      },
      {
        question: "How do I update my details?",
        answer:
          "Log in and open your account. You can change your name, mobile number, photo and saved addresses there.",
        link: { href: "/account", label: "Go to your account" },
      },
      {
        question: "Is my information safe?",
        answer:
          "Online payments go through Razorpay, so we never see your full card details. We don't sell your personal information.",
        link: { href: "/privacy", label: "Read the privacy policy" },
      },
    ],
  },
  {
    title: "Products",
    questions: [
      {
        question: "Are your products authentic?",
        answer:
          "Yes. All our products are authentic and come directly from authorized distributors and manufacturers.",
      },
      {
        question: "Will a sold-out item come back?",
        answer:
          "We often restock popular items. Save the product to your wishlist so it's easy to check again.",
      },
    ],
  },
];

export default function FAQPage() {
  return (
    <HelpPage
      current="/faq"
      title="Frequently asked questions"
      description="Quick answers about orders, delivery, returns and your account."
    >
      <FaqList groups={FAQS} />
    </HelpPage>
  );
}
