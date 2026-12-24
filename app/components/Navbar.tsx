"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  Heart,
  Menu,
  Search,
  ShoppingCart,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import AuthButton from "./AuthButton";
import SearchBar from "./SearchBar";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";

const NAV_LINKS = [
  { href: "/men", label: "Men" },
  { href: "/women", label: "Women" },
  { href: "/kids", label: "Kids" },
  { href: "/shoes", label: "Shoes" },
  { href: "/accessories", label: "Accessories" },
  { href: "/new-arrivals", label: "New Arrivals" },
  { href: "/sale", label: "Sale" },
];

const ICON_BUTTON =
  "relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-rose-600";

function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="shrink-0 rounded text-lg font-bold tracking-tight whitespace-nowrap text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-600 sm:text-xl lg:text-[22px]"
    >
      <span className="text-rose-600">Fashion</span>Store
    </Link>
  );
}

function CountLink({
  href,
  label,
  count,
  icon: Icon,
}: {
  href: string;
  label: string;
  count: number;
  icon: LucideIcon;
}) {
  return (
    <Link
      href={href}
      className={ICON_BUTTON}
      aria-label={count > 0 ? `${label}, ${count} items` : label}
    >
      <Icon size={21} strokeWidth={1.75} />
      {count > 0 && (
        <span className="absolute top-1 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] leading-none font-semibold text-white tabular-nums ring-2 ring-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

export default function Navbar() {
  const { wishlistCount } = useWishlist();
  const { cartCount } = useCart();
  const pathname = usePathname();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);

  const isActive = (href: string) =>
    pathname === href || pathname?.startsWith(`${href}/`);

  const openMenu = () => {
    setIsSearchOpen(false);
    menuRef.current?.showModal();
  };
  const closeMenu = () => menuRef.current?.close();
  const closeSearch = () => setIsSearchOpen(false);

  // The menu only exists below the lg breakpoint, so close it when a tablet is
  // rotated or the window is widened past it.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const handleChange = () => {
      if (desktop.matches) menuRef.current?.close();
    };
    desktop.addEventListener("change", handleChange);
    return () => desktop.removeEventListener("change", handleChange);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white print:hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-15 items-center sm:h-16 lg:h-18 lg:gap-6 xl:gap-10">
            <button
              type="button"
              onClick={openMenu}
              className={`${ICON_BUTTON} -ml-2.5 sm:mr-1 lg:hidden`}
              aria-label="Open menu"
              aria-haspopup="dialog"
            >
              <Menu size={22} strokeWidth={1.75} />
            </button>

            <Logo onClick={closeSearch} />

            <nav
              aria-label="Main"
              className="hidden h-full items-stretch gap-5 lg:flex xl:gap-7"
            >
              {NAV_LINKS.map(({ href, label }) => {
                const active = isActive(href);
                const isSale = href === "/sale";
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex items-center text-sm font-medium whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:bg-rose-600 after:transition-transform after:duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-600 motion-reduce:after:transition-none ${
                      active
                        ? "after:scale-x-100"
                        : "after:scale-x-0 hover:after:scale-x-100"
                    } ${
                      isSale
                        ? "text-rose-600"
                        : active
                          ? "text-gray-900"
                          : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden min-w-0 flex-1 justify-end md:flex md:px-6 lg:px-0">
              <SearchBar />
            </div>

            <div className="-mr-2.5 ml-auto flex shrink-0 items-center sm:gap-1 md:ml-0 lg:-ml-3 xl:mr-0 xl:-ml-6">
              <button
                type="button"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className={`${ICON_BUTTON} md:hidden`}
                aria-label={isSearchOpen ? "Close search" : "Search"}
                aria-expanded={isSearchOpen}
              >
                {isSearchOpen ? (
                  <X size={21} strokeWidth={1.75} />
                ) : (
                  <Search size={21} strokeWidth={1.75} />
                )}
              </button>
              <CountLink
                href="/wishlist"
                label="Wishlist"
                count={wishlistCount}
                icon={Heart}
              />
              <CountLink
                href="/cart"
                label="Cart"
                count={cartCount}
                icon={ShoppingCart}
              />
              <div className="hidden sm:block">
                <AuthButton />
              </div>
            </div>
          </div>

          {isSearchOpen && (
            <div className="pb-3 md:hidden">
              <SearchBar autoFocus onNavigate={closeSearch} />
            </div>
          )}
        </div>
      </header>

      {/* Mobile and tablet menu. A modal dialog gives us Escape to close, focus
          trapping and an inert page behind it. */}
      <dialog
        ref={menuRef}
        aria-label="Menu"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeMenu();
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(20rem,86vw)] max-w-none -translate-x-full bg-white text-gray-900 shadow-xl transition-[translate,display,overlay] duration-250 ease-out transition-discrete backdrop:bg-gray-900/50 open:translate-x-0 motion-reduce:transition-none starting:open:-translate-x-full"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-15 shrink-0 items-center justify-between border-b border-gray-200 pr-2 pl-5 sm:h-16">
            <Logo onClick={closeMenu} />
            <button
              type="button"
              onClick={closeMenu}
              className={ICON_BUTTON}
              aria-label="Close menu"
            >
              <X size={22} strokeWidth={1.75} />
            </button>
          </div>

          <nav
            aria-label="Mobile"
            className="flex-1 overflow-y-auto overscroll-contain px-2 py-3"
          >
            {NAV_LINKS.map(({ href, label }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMenu}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 items-center justify-between rounded-lg px-3 text-base font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-600 ${
                    active
                      ? "bg-rose-50 text-rose-700"
                      : href === "/sale"
                        ? "text-rose-600 hover:bg-gray-50"
                        : "text-gray-800 hover:bg-gray-50"
                  }`}
                >
                  {label}
                  <ChevronRight
                    size={18}
                    className={active ? "text-rose-400" : "text-gray-400"}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="shrink-0 border-t border-gray-200 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <AuthButton onNavigate={closeMenu} isMobile />
          </div>
        </div>
      </dialog>
    </>
  );
}
