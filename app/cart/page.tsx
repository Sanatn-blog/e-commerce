"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Tag,
  ArrowRight,
  X,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { getOrderTotals } from "@/lib/pricing";
import { useState } from "react";
import dynamic from "next/dynamic";

const SparkleEffect = dynamic(() => import("../components/SparkleEffect"), {
  ssr: false,
});

export default function CartPage() {
  const {
    cart,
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

  // Prices are already in INR
  const { subtotal, discount, shipping, tax, total } = getOrderTotals(
    cartTotal,
    appliedPromo
  );
  const amountToUnlockPromo = appliedPromo
    ? appliedPromo.minPurchaseAmount - subtotal
    : 0;

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      setPromoError("Please enter a promo code");
      return;
    }

    setPromoLoading(true);
    setPromoError("");

    try {
      const response = await fetch("/api/promo-codes/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: promoCode,
          cartTotal: subtotal,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setPromoError(data.error || "Invalid promo code");
        setAppliedPromo(null);
      } else {
        setAppliedPromo(data.promoCode);
        setPromoError("");
        // Trigger sparkle animation
        setShowSparkles(true);
        setTimeout(() => setShowSparkles(false), 2000);
      }
    } catch {
      setPromoError("Failed to apply promo code");
      setAppliedPromo(null);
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
    <>
      {showSparkles && <SparkleEffect />}
      <main className="grow py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">
            Shopping Cart
          </h1>

          {/* Empty Cart State */}
          {cart.length === 0 && (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
              <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Your cart is empty
              </h2>
              <p className="text-gray-600 mb-6">
                Add items to your cart to continue shopping
              </p>
              <Link
                href="/"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Start Shopping
              </Link>
            </div>
          )}

          {cart.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                {cart.map((item, index) => (
                  <div
                    key={`${item._id}-${item.size || "nosize"}-${
                      item.color || "nocolor"
                    }-${index}`}
                    className="bg-white rounded-lg shadow-sm p-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:space-x-4">
                      <Link
                        href={`/product/${item._id}`}
                        className="relative w-full h-48 sm:w-24 sm:h-24 bg-gray-200 rounded-lg shrink-0 overflow-hidden hover:opacity-80 transition-opacity mb-3 sm:mb-0"
                      >
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <span className="text-gray-400 text-xs">Image</span>
                          </div>
                        )}
                      </Link>

                      <div className="flex-1">
                        <div className="flex justify-between mb-2">
                          <div className="flex-1">
                            <Link
                              href={`/product/${item._id}`}
                              className="hover:text-blue-600 transition-colors"
                            >
                              <h3 className="font-semibold text-gray-900 mb-1 text-base sm:text-lg line-clamp-2">
                                {item.name}
                              </h3>
                            </Link>
                            <p className="text-sm text-gray-500 capitalize mb-2">
                              {item.category}
                            </p>
                            {(item.size || item.color) && (
                              <div className="flex flex-wrap gap-2 mb-3">
                                {item.size && (
                                  <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                    Size: {item.size}
                                  </span>
                                )}
                                {item.color && (
                                  <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded capitalize">
                                    Color: {item.color}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() =>
                              removeFromCart(item._id, item.size, item.color)
                            }
                            className="text-gray-400 hover:text-red-500 h-fit"
                          >
                            <Trash2 size={18} className="sm:w-5 sm:h-5" />
                          </button>
                        </div>

                        {/* Mobile: Price on top, quantity controls below */}
                        <div className="sm:hidden">
                          <p className="text-xl font-bold text-gray-900 mb-3">
                            ₹{(item.price * item.quantity).toFixed(0)}
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center border border-gray-300 rounded-lg">
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item._id,
                                    item.quantity - 1,
                                    item.size,
                                    item.color
                                  )
                                }
                                className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 text-gray-700 rounded-l-lg"
                              >
                                <Minus size={18} />
                              </button>
                              <span className="w-12 text-center font-semibold text-gray-900 border-x border-gray-300">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item._id,
                                    item.quantity + 1,
                                    item.size,
                                    item.color
                                  )
                                }
                                className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 text-gray-700 rounded-r-lg"
                              >
                                <Plus size={18} />
                              </button>
                            </div>
                            <p className="text-sm text-gray-500">
                              ₹{item.price.toFixed(0)} each
                            </p>
                          </div>
                        </div>

                        {/* Desktop: Original layout */}
                        <div className="hidden sm:flex items-center justify-between gap-6">
                          <div className="flex items-center border border-gray-300 rounded-lg">
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item._id,
                                  item.quantity - 1,
                                  item.size,
                                  item.color
                                )
                              }
                              className="w-9 h-9 flex items-center justify-center hover:bg-gray-50 text-gray-700 rounded-l-lg"
                            >
                              <Minus size={16} />
                            </button>
                            <span className="w-12 text-center font-medium text-gray-900 border-x border-gray-300">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item._id,
                                  item.quantity + 1,
                                  item.size,
                                  item.color
                                )
                              }
                              className="w-9 h-9 flex items-center justify-center hover:bg-gray-50 text-gray-700 rounded-r-lg"
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                          <p className="text-xl font-bold text-gray-900 ml-auto">
                            ₹{(item.price * item.quantity).toFixed(0)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Promo Code */}
                {cart.length > 0 && (
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center space-x-2 mb-3">
                      <Tag size={20} className="text-gray-600" />
                      <h3 className="font-semibold text-gray-900">
                        Promo Code
                      </h3>
                    </div>

                    {appliedPromo ? (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4 animate-slide-down animate-success-pulse relative overflow-hidden">
                        {/* Shimmer effect */}
                        <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/30 to-transparent animate-shimmer" />

                        <div className="flex items-center justify-between relative z-10">
                          <div className="flex items-center space-x-3">
                            <div className="shrink-0">
                              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                                <svg
                                  className="w-6 h-6 text-white"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                              </div>
                            </div>
                            <div>
                              <p className="font-bold text-green-800 text-lg">
                                {appliedPromo.code}
                              </p>
                              <p className="text-sm text-green-600 font-medium">
                                {appliedPromo.discountType === "percentage"
                                  ? `${appliedPromo.discountValue}% off`
                                  : `₹${appliedPromo.discountValue.toFixed(
                                      0
                                    )} off`}{" "}
                                {amountToUnlockPromo > 0
                                  ? `- Add ₹${Math.ceil(
                                      amountToUnlockPromo
                                    )} more to use this code`
                                  : `- You saved ₹${discount.toFixed(0)}! 🎉`}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={handleRemovePromo}
                            className="text-green-600 hover:text-green-800 transition-colors"
                          >
                            <X size={20} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex space-x-2">
                          <input
                            type="text"
                            placeholder="Enter promo code"
                            value={promoCode}
                            onChange={(e) => {
                              setPromoCode(e.target.value.toUpperCase());
                              setPromoError("");
                            }}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                            disabled={promoLoading}
                          />
                          <button
                            onClick={handleApplyPromo}
                            disabled={promoLoading}
                            className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
                          >
                            {promoLoading ? "Applying..." : "Apply"}
                          </button>
                        </div>
                        {promoError && (
                          <p className="text-sm text-red-600 mt-2">
                            {promoError}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">
                    Order Summary
                  </h2>

                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal ({cart.length} items)</span>
                      <span>₹{subtotal.toFixed(0)}</span>
                    </div>
                    {appliedPromo && discount > 0 && (
                      <div className="flex justify-between text-green-600 font-medium">
                        <span>Discount ({appliedPromo.code})</span>
                        <span>-₹{discount.toFixed(0)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-gray-600">
                      <span>Shipping</span>
                      <span>
                        {shipping === 0 ? "FREE" : `₹${shipping.toFixed(0)}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>GST (18%)</span>
                      <span>₹{tax.toFixed(0)}</span>
                    </div>
                    <div className="border-t pt-4">
                      <div className="flex justify-between text-lg font-bold text-gray-900">
                        <span>Total</span>
                        <span>₹{total.toFixed(0)}</span>
                      </div>
                    </div>
                  </div>

                  <Link
                    href="/checkout"
                    className={`w-full py-3 rounded-lg font-medium flex items-center justify-center space-x-2 mb-3 ${
                      cart.length === 0
                        ? "bg-gray-300 cursor-not-allowed pointer-events-none"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight size={20} />
                  </Link>

                  <Link
                    href="/"
                    className="block text-center text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Continue Shopping
                  </Link>

                  {/* Trust Badges */}
                  <div className="mt-6 pt-6 border-t space-y-3">
                    <div className="flex items-center space-x-3 text-sm text-gray-600">
                      <svg
                        className="w-5 h-5 text-green-500"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>Secure checkout</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm text-gray-600">
                      <svg
                        className="w-5 h-5 text-green-500"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>30 days return & exchange</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm text-gray-600">
                      <svg
                        className="w-5 h-5 text-green-500"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>Free shipping over ₹500</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
