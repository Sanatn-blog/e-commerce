"use client";

import { useState } from "react";
import { useToast } from "../context/ToastContext";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const toast = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        const message =
          data.message || "Successfully subscribed to newsletter!";
        toast.success(message);
        setSuccessMessage(message);
        setEmail("");
      } else {
        const error = data.error || "Failed to subscribe. Please try again.";
        toast.error(error);
        setErrorMessage(error);
      }
    } catch (error) {
      console.error("Newsletter subscription error:", error);
      const errorMsg = "Something went wrong. Please try again.";
      toast.error(errorMsg);
      setErrorMessage(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="py-10 sm:py-14">
      <div className="bg-rose-50 border border-rose-100 rounded-2xl p-6 sm:p-10 grid gap-6 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            Get 10% off your first order
          </h2>
          <p className="mt-2 text-gray-600">
            Subscribe to our newsletter for new products and upcoming sales.
          </p>
        </div>
        <form onSubmit={handleSubmit}>
          <label
            htmlFor="newsletter-email"
            className="block text-sm font-medium text-gray-900 mb-2"
          >
            Email address
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="newsletter-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="sm:flex-1 min-h-12 px-4 rounded-lg bg-white text-gray-900 placeholder:text-gray-500 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-rose-600 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="min-h-12 bg-rose-600 text-white px-8 rounded-lg font-semibold hover:bg-rose-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Subscribing..." : "Subscribe"}
            </button>
          </div>
          {errorMessage && (
            <p role="alert" className="mt-3 text-red-700 text-sm">
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p role="status" className="mt-3 text-green-700 text-sm">
              {successMessage}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
