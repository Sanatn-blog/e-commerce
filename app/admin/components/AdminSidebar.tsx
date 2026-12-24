"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Package,
  Settings,
  ShoppingCart,
  Tag,
  Ticket,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

// The header's menu button opens the small-screen menu by this id
export const ADMIN_MENU_ID = "admin-menu";

const COUNTS_CHANGED = "admin-counts-changed";

// Call after changing an order or message, so the sidebar counts stay right
export const refreshAdminCounts = () =>
  window.dispatchEvent(new Event(COUNTS_CHANGED));

const FOCUS =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-600";

interface MenuItem {
  icon: LucideIcon;
  label: string;
  href: string;
  count?: "pendingOrders" | "newMessages";
  countLabel?: string;
}

const menuGroups: { title: string; items: MenuItem[] }[] = [
  {
    title: "Overview",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
      { icon: BarChart3, label: "Analytics", href: "/admin/analytics" },
    ],
  },
  {
    title: "Sales",
    items: [
      {
        icon: ShoppingCart,
        label: "Orders",
        href: "/admin/orders",
        count: "pendingOrders",
        countLabel: "pending",
      },
      { icon: Users, label: "Customers", href: "/admin/customers" },
      { icon: Ticket, label: "Promo codes", href: "/admin/promo-codes" },
    ],
  },
  {
    title: "Store",
    items: [
      { icon: Package, label: "Products", href: "/admin/products" },
      { icon: Tag, label: "Categories", href: "/admin/categories" },
      { icon: ImageIcon, label: "Carousel", href: "/admin/carousel" },
    ],
  },
  {
    title: "Communication",
    items: [
      {
        icon: MessageSquare,
        label: "Messages",
        href: "/admin/contacts",
        count: "newMessages",
        countLabel: "new",
      },
      { icon: Mail, label: "Newsletter", href: "/admin/newsletter" },
    ],
  },
];

const settingsItem: MenuItem = {
  icon: Settings,
  label: "Settings",
  href: "/admin/settings",
};

interface Counts {
  pendingOrders: number;
  newMessages: number;
}

interface AdminUser {
  name: string;
  email: string;
}

function Brand() {
  return (
    <Link
      href="/admin"
      className={`flex items-baseline gap-2 rounded text-lg font-bold tracking-tight text-gray-900 ${FOCUS}`}
    >
      <span>
        <span className="text-rose-600">Fashion</span>Store
      </span>
      <span className="text-xs font-medium tracking-normal text-gray-500">
        Admin
      </span>
    </Link>
  );
}

function NavLink({ item, counts }: { item: MenuItem; counts: Counts | null }) {
  const pathname = usePathname();
  const isActive =
    item.href === "/admin"
      ? pathname === "/admin"
      : pathname === item.href || pathname.startsWith(`${item.href}/`);
  const count = item.count && counts ? counts[item.count] : 0;
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      onClick={() => document.getElementById(ADMIN_MENU_ID)?.hidePopover()}
      className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors lg:min-h-9 ${FOCUS} ${
        isActive
          ? "bg-rose-50 text-rose-700"
          : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
      }`}
    >
      <Icon
        size={18}
        className={`shrink-0 ${isActive ? "text-rose-600" : "text-gray-500"}`}
      />
      <span className="flex-1 truncate">{item.label}</span>
      {count > 0 && (
        <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-xs leading-none font-semibold text-white tabular-nums">
          {count > 99 ? "99+" : count}
          <span className="sr-only"> {item.countLabel}</span>
        </span>
      )}
    </Link>
  );
}

function SidebarContent({
  counts,
  admin,
}: {
  counts: Counts | null;
  admin: AdminUser | null;
}) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout failed");
      router.push("/e-admin/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      alert("Could not log out. Please try again.");
    }
  };

  return (
    <>
      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
        {menuGroups.map((group) => (
          <div key={group.title} className="mb-5">
            <p className="mb-1 px-3 text-xs font-medium text-gray-500">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink key={item.href} item={item} counts={counts} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-0.5 border-t border-gray-200 p-3">
        <NavLink item={settingsItem} counts={null} />
        <a
          href="/"
          target="_blank"
          rel="noopener"
          className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 lg:min-h-9 ${FOCUS}`}
        >
          <ExternalLink size={18} className="shrink-0 text-gray-500" />
          View store
        </a>
        <div className="flex items-center gap-3 pt-2 pl-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-900">
              {admin?.name ?? "Admin"}
            </p>
            <p className="truncate text-xs text-gray-500" title={admin?.email}>
              {admin?.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
            className={`flex size-11 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 lg:size-9 ${FOCUS}`}
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </>
  );
}

export default function AdminSidebar() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [admin, setAdmin] = useState<AdminUser | null>(null);

  useEffect(() => {
    const load = async <T,>(url: string, save: (data: T) => void) => {
      try {
        const response = await fetch(url);
        if (response.ok) save(await response.json());
      } catch (error) {
        console.error(`Error loading ${url}:`, error);
      }
    };

    const loadCounts = () => load("/api/admin/attention", setCounts);
    load("/api/admin/me", setAdmin);
    loadCounts();
    const interval = setInterval(loadCounts, 60000);
    window.addEventListener(COUNTS_CHANGED, loadCounts);

    return () => {
      clearInterval(interval);
      window.removeEventListener(COUNTS_CHANGED, loadCounts);
    };
  }, []);

  return (
    <>
      <aside className="hidden w-60 shrink-0 flex-col border-r border-gray-200 bg-white lg:flex">
        <div className="flex h-16 shrink-0 items-center border-b border-gray-200 px-6">
          <Brand />
        </div>
        <SidebarContent counts={counts} admin={admin} />
      </aside>

      {/* Small screens: Escape or a tap outside closes a popover */}
      <div
        id={ADMIN_MENU_ID}
        popover="auto"
        className="fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] flex-col border-r border-gray-200 bg-white shadow-xl backdrop:bg-gray-900/40 open:flex"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 pr-3 pl-6">
          <Brand />
          <button
            type="button"
            popoverTarget={ADMIN_MENU_ID}
            popoverTargetAction="hide"
            aria-label="Close menu"
            className={`flex size-11 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900 ${FOCUS}`}
          >
            <X size={20} />
          </button>
        </div>
        <SidebarContent counts={counts} admin={admin} />
      </div>
    </>
  );
}
