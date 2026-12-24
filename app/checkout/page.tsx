"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import {
  CODE_INPUT,
  ERROR_BOX,
  INPUT,
  LABEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  TEXT_ACTION,
} from "../components/formStyles";
import AddressFields from "../components/AddressFields";
import Dialog from "../components/Dialog";
import OrderItems from "../components/OrderItems";
import OrderTotals from "../components/OrderTotals";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { getOrderTotals } from "@/lib/pricing";

interface SavedAddress {
  _id: string;
  label: string;
  name: string;
  phone: string;
  address: string;
  address2?: string;
  city: string;
  state: string;
  zipCode: string;
  landmark?: string;
  isDefault: boolean;
}

interface CustomerDetails {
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

const EMPTY_ADDRESS = {
  address: "",
  address2: "",
  city: "",
  state: "",
  zipCode: "",
  landmark: "",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { refreshCustomer } = useAuth();
  const { cart, cartLoaded, cartTotal, appliedPromo } = useCart();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [error, setError] = useState("");
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null
  );
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [customerDetails, setCustomerDetails] = useState<CustomerDetails>({
    name: "",
    email: "",
    phone: "",
    ...EMPTY_ADDRESS,
  });

  const totals = getOrderTotals(cartTotal, appliedPromo);

  const selectAddress = (address: SavedAddress) => {
    setSelectedAddressId(address._id);
    setCustomerDetails((prev) => ({
      ...prev,
      name: address.name,
      phone: address.phone,
      address: address.address,
      address2: address.address2 || "",
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      landmark: address.landmark || "",
    }));
    setShowNewAddressForm(false);
  };

  useEffect(() => {
    if (!cartLoaded) return;
    if (cart.length === 0) {
      router.push("/cart");
      return;
    }

    // Check if user is logged in
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (data.customer) {
          setIsLoggedIn(true);
          setCustomerDetails((prev) => ({
            ...prev,
            name: data.customer.name || "",
            email: data.customer.email || "",
            phone: data.customer.phone || "",
          }));

          // Fetch saved addresses
          fetch("/api/auth/addresses")
            .then((res) => res.json())
            .then((addressData) => {
              const addresses: SavedAddress[] = addressData.addresses ?? [];
              if (addresses.length === 0) {
                setShowNewAddressForm(true);
                return;
              }
              setSavedAddresses(addresses);
              selectAddress(
                addresses.find((address) => address.isDefault) ?? addresses[0]
              );
            })
            .catch((err) => {
              console.error("Error fetching addresses:", err);
              setShowNewAddressForm(true);
            });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [cart, cartLoaded, router]);

  const updateDetails = (update: Partial<CustomerDetails>) => {
    setCustomerDetails((prev) => ({ ...prev, ...update }));
    setError("");
  };

  const validateForm = () => {
    if (!customerDetails.name.trim()) {
      setError("Name is required");
      return false;
    }
    if (!customerDetails.phone.trim()) {
      setError("Phone number is required");
      return false;
    }
    if (!/^\d{10}$/.test(customerDetails.phone.replace(/\D/g, ""))) {
      setError("Please enter a valid 10-digit phone number");
      return false;
    }
    if (!customerDetails.email.trim()) {
      setError("Email is required");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerDetails.email)) {
      setError("Please enter a valid email address");
      return false;
    }
    if (!customerDetails.address.trim()) {
      setError("Address is required");
      return false;
    }
    if (!customerDetails.city.trim()) {
      setError("City is required");
      return false;
    }
    if (!customerDetails.state.trim()) {
      setError("State is required");
      return false;
    }
    if (!customerDetails.zipCode.trim()) {
      setError("PIN code is required");
      return false;
    }
    if (!/^\d{6}$/.test(customerDetails.zipCode)) {
      setError("Please enter a valid 6-digit PIN code");
      return false;
    }
    return true;
  };

  // Customers sign in with their email, stored in lowercase
  const loginEmail = customerDetails.email.trim().toLowerCase();

  const handleSendOtp = async () => {
    if (!validateForm()) return;

    setOtpLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to send OTP");
      }

      setShowOtpModal(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP");
      return;
    }

    setOtpLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail,
          phone: customerDetails.phone,
          otp,
          name: customerDetails.name,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Invalid OTP");
      }

      // User is now logged in - update state
      setIsLoggedIn(true);
      setShowOtpModal(false);

      // Update customer profile with additional details
      await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address: customerDetails.address,
          address2: customerDetails.address2,
          city: customerDetails.city,
          state: customerDetails.state,
          zipCode: customerDetails.zipCode,
          landmark: customerDetails.landmark,
        }),
      });

      await refreshCustomer();

      // Store checkout details in session storage
      sessionStorage.setItem(
        "checkoutDetails",
        JSON.stringify(customerDetails)
      );
      sessionStorage.setItem("orderTotal", totals.total.toFixed(2));

      // Redirect to payment page
      router.push("/payment");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleAddNewAddress = () => {
    setCustomerDetails((prev) => ({ ...prev, ...EMPTY_ADDRESS }));
    setError("");
    setShowNewAddressForm(true);
  };

  // Put the chosen saved address back, or the half-filled form would be used
  const handleBackToSaved = () => {
    const selected = savedAddresses.find(
      (address) => address._id === selectedAddressId
    );
    selectAddress(selected ?? savedAddresses[0]);
    setError("");
  };

  const handleSaveNewAddress = async () => {
    if (!validateForm()) return;

    try {
      const response = await fetch("/api/auth/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: "Home", // You can add a field for this
          name: customerDetails.name,
          phone: customerDetails.phone,
          address: customerDetails.address,
          address2: customerDetails.address2,
          city: customerDetails.city,
          state: customerDetails.state,
          zipCode: customerDetails.zipCode,
          landmark: customerDetails.landmark,
          isDefault: savedAddresses.length === 0, // First address is default
        }),
      });

      const data = await response.json();
      if (data.success) {
        setSavedAddresses(data.addresses);
        setShowNewAddressForm(false);
        // Select the newly added address
        const newAddress = data.addresses[data.addresses.length - 1];
        setSelectedAddressId(newAddress._id);
      }
    } catch {
      setError("Failed to save address");
    }
  };

  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggedIn) {
      if (!validateForm()) return;

      // If using new address form, optionally save it
      if (showNewAddressForm && savedAddresses.length > 0) {
        // User is adding a new address, save it first
        await handleSaveNewAddress();
      }

      // Update profile with shipping details
      try {
        await fetch("/api/auth/update-profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            address: customerDetails.address,
            address2: customerDetails.address2,
            city: customerDetails.city,
            state: customerDetails.state,
            zipCode: customerDetails.zipCode,
            landmark: customerDetails.landmark,
          }),
        });

        sessionStorage.setItem(
          "checkoutDetails",
          JSON.stringify(customerDetails)
        );
        sessionStorage.setItem("orderTotal", totals.total.toFixed(2));
        router.push("/payment");
      } catch {
        setError("Failed to update profile");
      }
    } else {
      handleSendOtp();
    }
  };

  const closeOtpModal = () => {
    setShowOtpModal(false);
    setOtp("");
    setError("");
  };

  const showSavedAddresses =
    isLoggedIn && savedAddresses.length > 0 && !showNewAddressForm;

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-7xl grow px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <p role="status" className="text-gray-600">
          Loading checkout...
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl grow px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/cart"
        className={`inline-flex items-center gap-2 py-1 text-sm ${TEXT_ACTION}`}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to cart
      </Link>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
        Checkout
      </h1>

      <form
        onSubmit={handleProceedToPayment}
        className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8"
      >
        <div className="space-y-6">
          <section
            aria-labelledby="contact-heading"
            className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6"
          >
            <h2
              id="contact-heading"
              className="mb-4 text-lg font-semibold text-gray-900"
            >
              Contact
            </h2>
            <label htmlFor="email" className={LABEL}>
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={customerDetails.email}
              onChange={(e) => updateDetails({ email: e.target.value })}
              placeholder="you@example.com"
              aria-describedby={isLoggedIn ? undefined : "email-hint"}
              className={INPUT}
              required
            />
            {!isLoggedIn && (
              <p id="email-hint" className="mt-2 text-sm text-gray-500">
                We&apos;ll send a 6-digit code to this address before you pay.
              </p>
            )}
          </section>

          <section
            aria-labelledby="address-heading"
            className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <h2
                id="address-heading"
                className="text-lg font-semibold text-gray-900"
              >
                Delivery address
              </h2>
              {showSavedAddresses ? (
                <button
                  type="button"
                  onClick={handleAddNewAddress}
                  className={`py-1 text-sm ${TEXT_ACTION}`}
                >
                  Add a new address
                </button>
              ) : (
                isLoggedIn &&
                savedAddresses.length > 0 && (
                  <button
                    type="button"
                    onClick={handleBackToSaved}
                    className={`py-1 text-sm ${TEXT_ACTION}`}
                  >
                    Use a saved address
                  </button>
                )
              )}
            </div>

            {showSavedAddresses ? (
              <div
                role="radiogroup"
                aria-labelledby="address-heading"
                className="space-y-3"
              >
                {savedAddresses.map((address) => (
                  <label
                    key={address._id}
                    className="flex cursor-pointer gap-3 rounded-lg border border-gray-300 p-4 transition-colors hover:border-gray-900 has-checked:border-gray-900 has-checked:ring-1 has-checked:ring-gray-900"
                  >
                    <input
                      type="radio"
                      name="savedAddress"
                      checked={selectedAddressId === address._id}
                      onChange={() => selectAddress(address)}
                      className="mt-1 h-4 w-4 shrink-0 accent-gray-900"
                    />
                    <span className="min-w-0 text-sm leading-6 wrap-anywhere text-gray-600">
                      <span className="block font-semibold text-gray-900">
                        {address.name}
                        <span className="ml-2 font-normal text-gray-500">
                          {address.label}
                          {address.isDefault && ", default"}
                        </span>
                      </span>
                      <span className="block">
                        {[address.address, address.address2, address.landmark]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                      <span className="block">
                        {address.city}, {address.state} {address.zipCode}
                      </span>
                      <span className="block">{address.phone}</span>
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <AddressFields
                values={customerDetails}
                onChange={updateDetails}
              />
            )}
          </section>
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
          <OrderTotals totals={totals} />

          {error && !showOtpModal && (
            <p role="alert" className={`mt-6 ${ERROR_BOX}`}>
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={otpLoading}
            className={`mt-6 w-full ${PRIMARY_BUTTON}`}
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            {otpLoading ? "Please wait..." : "Continue to payment"}
          </button>
        </section>
      </form>

      {showOtpModal && (
        <Dialog labelledBy="otp-heading" onClose={closeOtpModal}>
          <form onSubmit={handleVerifyOtp} className="p-6 sm:p-8">
            <h2 id="otp-heading" className="text-2xl font-bold tracking-tight">
              Check your email
            </h2>
            <p className="mt-2 wrap-anywhere text-gray-600">
              We sent a 6-digit code to{" "}
              <span className="font-medium text-gray-900">{loginEmail}</span>.
            </p>
            <label htmlFor="otp" className={`mt-6 ${LABEL}`}>
              6-digit code
            </label>
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError("");
              }}
              className={CODE_INPUT}
              required
            />
            {error && (
              <p role="alert" className={`mt-4 ${ERROR_BOX}`}>
                {error}
              </p>
            )}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={closeOtpModal}
                className={SECONDARY_BUTTON}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={otpLoading || otp.length !== 6}
                className={PRIMARY_BUTTON}
              >
                {otpLoading ? "Please wait..." : "Continue"}
              </button>
            </div>
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={otpLoading}
              className={`mt-4 py-1 text-sm ${TEXT_ACTION}`}
            >
              Send a new code
            </button>
          </form>
        </Dialog>
      )}
    </main>
  );
}
