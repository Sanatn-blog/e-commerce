"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ImageIcon,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
} from "lucide-react";
import OrderTotals from "../components/OrderTotals";
import { useCart } from "../context/CartContext";
import { formatCurrency } from "@/lib/currency";
import { FREE_SHIPPING_MIN, getOrderTotals } from "@/lib/pricing";
import { RETURN_DAYS } from "@/lib/storeInfo";

const SparkleEffect = dynamic(() => import("../components/SparkleEffect"), {
  ssr: false,
});

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600";

const QUANTITY_BUTTON =
  "flex h-11 w-11 items-center justify-center rounded-lg text-gray-700 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent";

export default function CartPage() {
  const {
    cart,
    cartLoaded,
    cartCount,
    updateQuantity,
    removeFromCart,
    cartTotal,
    appliedPromo,
    setAppliedPromo,
  } = useCart();
  const [promoCode, setPromoCode] = useState("");
  const [promoError, setPromoError] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [showSparkles, setShowSparkles] = useState(false);

  const totals = getOrderTotals(cartTotal, appliedPromo);
  const { subtotal, discount, shipping } = totals;
  const amountToUnlockPromo = appliedPromo
    ? appliedPromo.minPurchaseAmount - subtotal
    : 0;
  const amountToFreeShipping = FREE_SHIPPING_MIN - (subtotal - discount);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) {
      setPromoError("Enter a promo code");
      return;
    }

    setPromoLoading(true);
    setPromoError("");

    try {
      const response = await fetch("/api/promo-codes/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoCode, cartTotal: subtotal }),
      });
      const data = await response.json();

      if (!response.ok) {
        setPromoError(data.error || "Invalid promo code");
      } else {
        setAppliedPromo(data.promoCode);
        setShowSparkles(true);
        setTimeout(() => setShowSparkles(false), 2000);
      }
    } catch {
      setPromoError("We couldn't apply the code. Please try again.");
    } finally {
      setPromoLoading(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoCode("");
    setPromoError("");
  };

  return (
    <main className="mx-auto w-full max-w-7xl grow px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {showSparkles && <SparkleEffect />}
      <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
        Cart{" "}
        {cartCount > 0 && (
          <span className="ml-1 text-lg font-normal text-gray-500">
            {cartCount} {cartCount === 1 ? "item" : "items"}
          </span>
        )}
      </h1>

      {!cartLoaded ? (
        <p role="status" className="mt-6 text-gray-600">
          Loading your cart...
        </p>
      ) : cart.length === 0 ? (
        <div className="mt-6 rounded-xl border border-gray-200 bg-white px-6 py-14 text-center">
          <ShoppingBag
            className="mx-auto h-10 w-10 text-gray-400"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            Your cart is empty
          </h2>
          <p className="mt-1 text-gray-600">
            Products you add to your cart will show up here.
          </p>
          <Link
            href="/products"
            className={`mt-6 inline-flex min-h-11 items-center rounded-lg bg-rose-600 px-6 font-semibold text-white transition-colors hover:bg-rose-700 ${FOCUS}`}
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
          <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white px-4 sm:px-6">
            {cart.map((item) => {
              const options = [
                item.size && `Size ${item.size}`,
                item.color,
              ].filter(Boolean);

              return (
                <li
                  key={`${item._id}-${item.size ?? ""}-${item.color ?? ""}`}
                  className="flex gap-4 py-5 sm:gap-6 sm:py-6"
                >
                  <Link
                    href={`/product/${item._id}`}
                    aria-label={item.name}
                    className={`relative flex aspect-4/5 w-24 shrink-0 items-center justify-center self-start overflow-hidden rounded-lg bg-gray-100 sm:w-28 ${FOCUS}`}
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    ) : (
                      <ImageIcon
                        className="h-8 w-8 text-gray-300"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                      <div className="min-w-0">
                        <Link
                          href={`/product/${item._id}`}
                          className={`line-clamp-2 rounded font-medium text-gray-900 hover:underline ${FOCUS}`}
                        >
                          {item.name}
                        </Link>
                        {options.length > 0 && (
                          <p className="mt-1 text-sm text-gray-600 capitalize">
                            {options.join(", ")}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 sm:text-right">
                        <p className="font-bold text-gray-900 tabular-nums">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-sm text-gray-500 tabular-nums">
                            {formatCurrency(item.price)} each
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-4 pt-4">
                      <div
                        role="group"
                        aria-label={`Quantity of ${item.name}`}
                        className="flex items-center rounded-lg border border-gray-300"
                      >
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={item.quantity <= 1}
                          onClick={() =>
                            updateQuantity(
                              item._id,
                              item.quantity - 1,
                              item.size,
                              item.color
                            )
                          }
                          className={QUANTITY_BUTTON}
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span
                          aria-live="polite"
                          className="w-8 text-center font-medium text-gray-900 tabular-nums"
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            updateQuantity(
                              item._id,
                              item.quantity + 1,
                              item.size,
                              item.color
                            )
                          }
                          className={QUANTITY_BUTTON}
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() =>
                          removeFromCart(item._id, item.size, item.color)
                        }
                        className={`min-h-11 rounded px-1 text-sm font-medium text-gray-600 hover:text-rose-700 hover:underline ${FOCUS}`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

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

            {appliedPromo ? (
              <div className="mt-4 flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 py-2 pr-2 pl-4">
                <Tag
                  className="h-4 w-4 shrink-0 text-green-700"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 text-sm text-green-800">
                  <p className="font-semibold wrap-anywhere">
                    {appliedPromo.code}
                  </p>
                  <p>
                    {amountToUnlockPromo > 0
                      ? `Add ${formatCurrency(
                          Math.ceil(amountToUnlockPromo)
                        )} more to use this code`
                      : `You save ${formatCurrency(discount)}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRemovePromo}
                  aria-label={`Remove promo code ${appliedPromo.code}`}
                  className={`min-h-11 rounded px-2 text-sm font-medium text-green-800 hover:underline ${FOCUS}`}
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="mt-4">
                <label
                  htmlFor="promo-code"
                  className="mb-2 block text-sm font-medium text-gray-900"
                >
                  Promo code
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-code"
                    type="text"
                    autoComplete="off"
                    value={promoCode}
                    onChange={(e) => {
                      setPromoCode(e.target.value.toUpperCase());
                      setPromoError("");
                    }}
                    disabled={promoLoading}
                    aria-invalid={promoError !== ""}
                    aria-describedby={promoError ? "promo-error" : undefined}
                    className="min-h-11 w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 text-gray-900 focus:border-transparent focus:ring-2 focus:ring-rose-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={promoLoading}
                    className={`min-h-11 shrink-0 rounded-lg border border-gray-900 px-5 font-semibold text-gray-900 transition-colors hover:bg-gray-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`}
                  >
                    {promoLoading ? "Applying..." : "Apply"}
                  </button>
                </div>
                {promoError && (
                  <p
                    id="promo-error"
                    role="alert"
                    className="mt-2 text-sm text-red-700"
                  >
                    {promoError}
                  </p>
                )}
              </form>
            )}

            <OrderTotals totals={totals} />

            {shipping > 0 && (
              <p className="mt-4 rounded-lg bg-gray-100 px-4 py-3 text-sm text-gray-700">
                Add {formatCurrency(Math.ceil(amountToFreeShipping))} more for
                free shipping.
              </p>
            )}

            <Link
              href="/checkout"
              className={`mt-6 flex min-h-12 items-center justify-center gap-2 rounded-lg bg-rose-600 px-6 font-semibold text-white transition-colors hover:bg-rose-700 ${FOCUS}`}
            >
              Go to checkout
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link
              href="/products"
              className={`mt-2 flex min-h-11 items-center justify-center rounded-lg font-medium text-gray-700 hover:text-gray-900 hover:underline ${FOCUS}`}
            >
              Continue shopping
            </Link>

            <ul className="mt-4 space-y-2 border-t border-gray-200 pt-4 text-sm text-gray-600">
              {["Secure checkout", `${RETURN_DAYS} days return & exchange`].map((text) => (
                <li key={text} className="flex items-center gap-2">
                  <Check
                    className="h-4 w-4 shrink-0 text-green-700"
                    aria-hidden="true"
                  />
                  {text}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </main>
  );
}
