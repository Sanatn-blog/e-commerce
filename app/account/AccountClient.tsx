"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Heart, LogOut, MapPin, Package, User } from "lucide-react";
import { FOCUS } from "../components/formStyles";
import { useAuth } from "../context/AuthContext";
import Addresses from "./Addresses";
import Orders from "./Orders";
import Profile from "./Profile";

const SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "orders", label: "Orders", icon: Package },
  { id: "addresses", label: "Addresses", icon: MapPin },
];

const NAV_ITEM = `flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors lg:w-full lg:gap-3 ${FOCUS}`;
const NAV_IDLE = "text-gray-700 hover:bg-gray-100 hover:text-gray-900";

export default function AccountClient() {
  const { customer, loading, logout } = useAuth();
  const router = useRouter();
  const requested = useSearchParams().get("section");
  const section = SECTIONS.some(({ id }) => id === requested)
    ? requested
    : "profile";

  useEffect(() => {
    if (!loading && !customer) router.push("/login");
  }, [customer, loading, router]);

  if (!customer) {
    return (
      <p role="status" className="mt-6 text-gray-600">
        {loading ? "Loading your account..." : "Taking you to log in..."}
      </p>
    );
  }

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
      <nav
        aria-label="Account"
        className="rounded-xl border border-gray-200 bg-white p-2"
      >
        <ul className="flex flex-wrap gap-1 lg:block lg:space-y-1">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <Link
                href={`/account?section=${id}`}
                scroll={false}
                aria-current={section === id ? "page" : undefined}
                className={`${NAV_ITEM} ${
                  section === id ? "bg-gray-900 text-white" : NAV_IDLE
                }`}
              >
                <Icon
                  className="h-4.5 w-4.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                {label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/wishlist" className={`${NAV_ITEM} ${NAV_IDLE}`}>
              <Heart
                className="h-4.5 w-4.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Wishlist
            </Link>
          </li>
          <li>
            <button
              type="button"
              onClick={logout}
              className={`${NAV_ITEM} text-rose-600 hover:bg-rose-50`}
            >
              <LogOut
                className="h-4.5 w-4.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Log out
            </button>
          </li>
        </ul>
      </nav>

      {section === "profile" && <Profile customer={customer} />}
      {section === "orders" && <Orders />}
      {section === "addresses" && <Addresses />}
    </div>
  );
}
