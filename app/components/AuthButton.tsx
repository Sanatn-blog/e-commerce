"use client";

import { useAuth } from "../context/AuthContext";
import Link from "next/link";
import Image from "next/image";
import { User, LogOut, ChevronDown, Package } from "lucide-react";
import { useState, useRef, useEffect } from "react";

const ACCOUNT_LINKS = [
  { href: "/account", label: "My Profile", icon: User },
  { href: "/orders", label: "My Orders", icon: Package },
];

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600";
const MENU_ITEM =
  "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-600";

function Avatar({ src, name }: { src?: string; name?: string }) {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-rose-50 text-sm font-semibold text-rose-700">
      {src ? (
        <Image
          src={src}
          alt=""
          width={36}
          height={36}
          className="h-full w-full object-cover"
        />
      ) : name ? (
        name.trim().charAt(0).toUpperCase()
      ) : (
        <User size={18} />
      )}
    </span>
  );
}

export default function AuthButton({
  onNavigate,
  isMobile = false,
}: {
  onNavigate?: () => void;
  isMobile?: boolean;
}) {
  const { customer, loading, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsDropdownOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDropdownOpen]);

  if (loading) {
    return isMobile ? (
      <div className="h-11 animate-pulse rounded-lg bg-gray-100" />
    ) : (
      <div className="mx-1 h-9 w-9 animate-pulse rounded-full bg-gray-100" />
    );
  }

  if (!customer) {
    if (isMobile) {
      return (
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/login"
            onClick={onNavigate}
            className={`flex min-h-11 items-center justify-center rounded-lg border border-gray-300 text-sm font-semibold text-gray-900 transition-colors hover:border-gray-900 ${FOCUS_RING}`}
          >
            Login
          </Link>
          <Link
            href="/register"
            onClick={onNavigate}
            className={`flex min-h-11 items-center justify-center rounded-lg bg-rose-600 text-sm font-semibold text-white transition-colors hover:bg-rose-700 ${FOCUS_RING}`}
          >
            Register
          </Link>
        </div>
      );
    }

    return (
      <>
        {/* Not enough room for both buttons beside the links below xl */}
        <Link
          href="/login"
          aria-label="Login or register"
          className={`flex h-11 w-11 items-center justify-center rounded-full text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 xl:hidden ${FOCUS_RING}`}
        >
          <User size={21} strokeWidth={1.75} />
        </Link>
        <div className="ml-2 hidden items-center gap-2 xl:flex">
          <Link
            href="/login"
            className={`flex h-10 items-center rounded-lg px-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 ${FOCUS_RING}`}
          >
            Login
          </Link>
          <Link
            href="/register"
            className={`flex h-10 items-center rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-700 ${FOCUS_RING}`}
          >
            Register
          </Link>
        </div>
      </>
    );
  }

  const handleNavigate = () => {
    setIsDropdownOpen(false);
    onNavigate?.();
  };

  const identity = (
    <div className="min-w-0">
      <p className="truncate text-sm font-semibold text-gray-900">
        {customer.name || "My Account"}
      </p>
      <p className="truncate text-xs text-gray-500">{customer.email}</p>
    </div>
  );

  const menuItems = (
    <>
      {ACCOUNT_LINKS.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={handleNavigate}
          className={`${MENU_ITEM} text-gray-700 hover:bg-gray-100 hover:text-gray-900`}
        >
          <Icon size={18} strokeWidth={1.75} />
          {label}
        </Link>
      ))}
      <button
        type="button"
        onClick={() => {
          handleNavigate();
          logout();
        }}
        className={`${MENU_ITEM} text-rose-600 hover:bg-rose-50`}
      >
        <LogOut size={18} strokeWidth={1.75} />
        Logout
      </button>
    </>
  );

  if (isMobile) {
    return (
      <div>
        <div className="mb-2 flex items-center gap-3 px-3">
          <Avatar src={customer.image} name={customer.name} />
          {identity}
        </div>
        {menuItems}
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        aria-label="My account"
        aria-expanded={isDropdownOpen}
        className={`flex h-11 items-center gap-1 rounded-full px-1 text-gray-600 transition-colors hover:bg-gray-100 xl:pr-2 ${FOCUS_RING}`}
      >
        <Avatar src={customer.image} name={customer.name} />
        <ChevronDown
          size={16}
          className={`hidden transition-transform xl:block ${
            isDropdownOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isDropdownOpen && (
        <div className="absolute right-0 z-50 mt-4 w-60 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg">
          <div className="mb-1.5 border-b border-gray-200 px-3 pt-2 pb-3">
            {identity}
          </div>
          {menuItems}
        </div>
      )}
    </div>
  );
}
