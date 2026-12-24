"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  CircleCheck,
  CreditCard,
  Lock,
} from "lucide-react";
import {
  ERROR_BOX,
  PRIMARY_BUTTON,
  TEXT_ACTION,
} from "../components/formStyles";
import OrderItems from "../components/OrderItems";
import { useCart } from "../context/CartContext";
import { formatCurrencyWithDecimals } from "@/lib/currency";

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface CheckoutDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  address2?: string;
  city: string;
  state: string;
  zipCode: string;
  landmark?: string;
}

const PAYMENT_METHODS = [
  {
    value: "razorpay",
    icon: CreditCard,
    label: "Pay online",
    description: "Card, UPI, net banking or wallet, through Razorpay",
  },
  {
    value: "cod",
    icon: Banknote,
    label: "Cash on delivery",
    description: "Pay when your order arrives",
  },
] as const;

export default function PaymentPage() {
  const router = useRouter();
  const {
    cart,
    cartLoaded,
    clearCart,
    updatePrices,
    appliedPromo,
    setAppliedPromo,
  } = useCart();
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [checkoutDetails, setCheckoutDetails] =
    useState<CheckoutDetails | null>(null);
  const [orderTotal, setOrderTotal] = useState("0.00");
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">(
    "razorpay"
  );
  const [error, setError] = useState("");
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  useEffect(() => {
    // The cart is emptied once the order is placed; stay on the success screen
    if (!cartLoaded || orderPlaced) return;

    const details = sessionStorage.getItem("checkoutDetails");
    const total = sessionStorage.getItem("orderTotal");

    if (!details || !total || cart.length === 0) {
      router.push("/cart");
      return;
    }

    setCheckoutDetails(JSON.parse(details));
    setOrderTotal(total);
    setLoading(false);

    // Load Razorpay script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setRazorpayLoaded(true);
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [cart, cartLoaded, router, orderPlaced]);

  // Sent with every order. The server works out the real total itself and
  // refuses if it differs from the one shown here.
  const orderRequest = {
    items: cart,
    promoCode: appliedPromo?.code,
    expectedTotal: parseFloat(orderTotal),
  };

  // Returns the response data, or throws with the server's message after
  // updating the page to any new prices.
  const postOrder = async (url: string, body: object) => {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();

    if (!response.ok) {
      if (data.prices) {
        const newTotal = data.total.toFixed(2);
        sessionStorage.setItem("orderTotal", newTotal);
        setOrderTotal(newTotal);
        updatePrices(data.prices);
        if (data.promoRemoved) setAppliedPromo(null);
      }
      throw new Error(data.error || "Something went wrong. Please try again.");
    }
    return data;
  };

  const handleRazorpayPayment = async () => {
    if (!razorpayLoaded) {
      setError("Online payment is still loading. Please try again in a moment.");
      return;
    }

    setProcessing(true);
    setError("");

    try {
      // Create Razorpay order
      const { orderId, amount, currency } = await postOrder(
        "/api/razorpay/create-order",
        orderRequest
      );

      // Razorpay options
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: amount,
        currency: currency,
        name: "FashionStore",
        description: "Order Payment",
        order_id: orderId,
        prefill: {
          name: checkoutDetails?.name || "",
          email: checkoutDetails?.email || "",
          contact: checkoutDetails?.phone || "",
        },
        theme: {
          color: "#e11d48",
        },
        handler: async function (response: any) {
          try {
            // The server verifies the payment before saving the order
            await postOrder("/api/customer/orders", {
              customerDetails: checkoutDetails,
              paymentMethod: "razorpay",
              paymentDetails: {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              },
            });

            // Clear cart and session storage
            clearCart();
            sessionStorage.removeItem("checkoutDetails");
            sessionStorage.removeItem("orderTotal");

            setOrderPlaced(true);

            // Redirect to orders page after 2 seconds
            setTimeout(() => {
              router.push("/account?section=orders");
            }, 2000);
          } catch {
            setError(
              `Your payment went through, but we could not save the order. Please don't pay again. Contact us with payment ID ${response.razorpay_payment_id}.`
            );
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: function () {
            setProcessing(false);
            setError("Payment cancelled");
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err: any) {
      setError(err.message || "Payment failed. Please try again.");
      setProcessing(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (paymentMethod === "razorpay") {
      await handleRazorpayPayment();
    } else {
      // Cash on Delivery
      setProcessing(true);
      setError("");

      try {
        await postOrder("/api/customer/orders", {
          ...orderRequest,
          customerDetails: checkoutDetails,
          paymentMethod: "cod",
        });

        // Clear cart and session storage
        clearCart();
        sessionStorage.removeItem("checkoutDetails");
        sessionStorage.removeItem("orderTotal");

        setOrderPlaced(true);

        // Redirect to orders page after 2 seconds
        setTimeout(() => {
          router.push("/account?section=orders");
        }, 2000);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Order placement failed. Please try again."
        );
        setProcessing(false);
      }
    }
  };

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-7xl grow px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <p role="status" className="text-gray-600">
          Loading payment...
        </p>
      </main>
    );
  }

  const total = formatCurrencyWithDecimals(parseFloat(orderTotal));

  if (orderPlaced) {
    return (
      <main className="flex grow items-start justify-center px-4 py-10 sm:py-16">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 text-center sm:p-8">
          <CircleCheck
            className="mx-auto h-12 w-12 text-green-600"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h1
            role="status"
            className="mt-4 text-2xl font-bold tracking-tight text-gray-900"
          >
            Your order is placed
          </h1>
          <p className="mt-2 text-gray-600">
            Thank you for shopping with us. You can follow it under your orders.
          </p>
          <p className="mt-6 flex justify-between gap-4 border-t border-gray-200 pt-6 font-bold text-gray-900 tabular-nums">
            <span>Total</span>
            <span>{total}</span>
          </p>
          <Link
            href="/account?section=orders"
            className={`mt-6 ${PRIMARY_BUTTON}`}
          >
            View your orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl grow px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/checkout"
        className={`inline-flex items-center gap-2 py-1 text-sm ${TEXT_ACTION}`}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to checkout
      </Link>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
        Payment
      </h1>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
        <div className="space-y-6">
          <fieldset
            disabled={processing}
            className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6"
          >
            <legend className="float-left mb-4 w-full text-lg font-semibold text-gray-900">
              How would you like to pay?
            </legend>
            <div className="clear-both space-y-3">
              {PAYMENT_METHODS.map(
                ({ value, icon: Icon, label, description }) => (
                  <label
                    key={value}
                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-300 p-4 transition-colors hover:border-gray-900 has-checked:border-gray-900 has-checked:ring-1 has-checked:ring-gray-900"
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={value}
                      checked={paymentMethod === value}
                      onChange={() => {
                        setPaymentMethod(value);
                        setError("");
                      }}
                      className="h-4 w-4 shrink-0 accent-gray-900"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-gray-900">
                        {label}
                      </span>
                      <span className="block text-sm text-gray-600">
                        {description}
                      </span>
                    </span>
                    <Icon
                      className="h-6 w-6 shrink-0 text-gray-500"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </label>
                )
              )}
            </div>
          </fieldset>

          {checkoutDetails && (
            <section
              aria-labelledby="delivery-heading"
              className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6"
            >
              <div className="flex items-center justify-between gap-4">
                <h2
                  id="delivery-heading"
                  className="text-lg font-semibold text-gray-900"
                >
                  Delivering to
                </h2>
                <Link
                  href="/checkout"
                  className={`py-1 text-sm ${TEXT_ACTION}`}
                >
                  Change
                </Link>
              </div>
              <address className="mt-2 text-sm leading-6 wrap-anywhere text-gray-600 not-italic">
                <span className="block font-medium text-gray-900">
                  {checkoutDetails.name}
                </span>
                <span className="block">
                  {[
                    checkoutDetails.address,
                    checkoutDetails.address2,
                    checkoutDetails.landmark,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
                <span className="block">
                  {checkoutDetails.city}, {checkoutDetails.state}{" "}
                  {checkoutDetails.zipCode}
                </span>
                <span className="block">+91 {checkoutDetails.phone}</span>
                <span className="block">{checkoutDetails.email}</span>
              </address>
            </section>
          )}
        </div>

        <section
          aria-labelledby="summary-heading"
          className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6 lg:sticky lg:top-24"
        >
          <h2
            id="summary-heading"
            className="text-lg font-semibold text-gray-900"
          >
            Order summary
          </h2>
          <OrderItems items={cart} />
          <p className="mt-6 flex justify-between gap-4 border-t border-gray-200 pt-4 text-lg font-bold text-gray-900 tabular-nums">
            <span>Total</span>
            <span>{total}</span>
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Includes GST, shipping and any discount.
          </p>

          {error && (
            <p role="alert" className={`mt-6 ${ERROR_BOX}`}>
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={processing}
            className={`mt-6 w-full ${PRIMARY_BUTTON}`}
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            {processing
              ? "Please wait..."
              : paymentMethod === "cod"
              ? "Place order"
              : `Pay ${total}`}
          </button>
        </section>
      </div>
    </main>
  );
}
