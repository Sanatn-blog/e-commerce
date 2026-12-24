import Link from "next/link";
import { Banknote, CreditCard } from "lucide-react";

const LINK_GROUPS = [
  {
    title: "Shop",
    links: [
      { href: "/men", label: "Men" },
      { href: "/women", label: "Women" },
      { href: "/kids", label: "Kids" },
      { href: "/shoes", label: "Shoes" },
      { href: "/accessories", label: "Accessories" },
      { href: "/new-arrivals", label: "New Arrivals" },
      { href: "/sale", label: "Sale" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/contact", label: "Contact us" },
      { href: "/shipping", label: "Shipping" },
      { href: "/returns", label: "Returns" },
      { href: "/faq", label: "FAQ" },
    ],
  },
  {
    title: "Your account",
    links: [
      { href: "/account", label: "Profile" },
      { href: "/account?section=orders", label: "Orders" },
      { href: "/wishlist", label: "Wishlist" },
      { href: "/cart", label: "Cart" },
    ],
  },
];

// Replace these with the store's own profile pages
const SOCIAL_LINKS = [
  {
    href: "https://facebook.com",
    label: "Facebook",
    path: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  },
  {
    href: "https://instagram.com",
    label: "Instagram",
    path: "M12 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06zM12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm7.846-10.405a1.44 1.44 0 11-2.88 0 1.44 1.44 0 012.88 0z",
  },
  {
    href: "https://x.com",
    label: "X",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
];

const FOCUS =
  "rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400";

const LINK = `text-sm text-gray-300 transition-colors hover:text-white ${FOCUS}`;

export default function Footer() {
  return (
    <footer className="mt-auto bg-gray-900 text-gray-300 print:hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 py-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)] lg:gap-16 lg:py-16">
          <div>
            <Link
              href="/"
              className={`text-xl font-bold tracking-tight text-white lg:text-[22px] ${FOCUS}`}
            >
              <span className="text-rose-400">Fashion</span>Store
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-gray-400">
              Clothing, shoes and accessories for men, women and kids.
            </p>
            <ul className="mt-4 -ml-3 flex">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.label} (opens in a new tab)`}
                    className="flex h-11 w-11 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-800 hover:text-white focus-visible:outline-2 focus-visible:outline-rose-400"
                  >
                    <svg
                      className="h-5 w-5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d={social.path} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3"
          >
            {LINK_GROUPS.map((group) => (
              // On phones the long Shop list sits beside the two short ones
              <div
                key={group.title}
                className="first:row-span-2 sm:first:row-span-1"
              >
                <h2 className="text-sm font-semibold text-white">
                  {group.title}
                </h2>
                <ul className="mt-2">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={`inline-block py-2 sm:py-1.5 ${LINK}`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-4 border-t border-gray-800 py-6 text-sm text-gray-400 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>
              &copy; {new Date().getFullYear()} FashionStore. All rights
              reserved.
            </p>
            <Link href="/about" className={`py-1 ${LINK}`}>
              About us
            </Link>
            <Link href="/privacy" className={`py-1 ${LINK}`}>
              Privacy policy
            </Link>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              Online payment
            </li>
            <li className="flex items-center gap-2">
              <Banknote className="h-4 w-4" aria-hidden="true" />
              Cash on delivery
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
