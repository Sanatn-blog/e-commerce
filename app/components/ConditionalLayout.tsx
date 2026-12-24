"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import type { ShopLink } from "@/lib/shopLinks";

export default function ConditionalLayout({
  shopLinks,
  children,
}: {
  shopLinks: ShopLink[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute =
    pathname?.startsWith("/admin") || pathname?.startsWith("/e-admin");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar shopLinks={shopLinks} />
      {children}
      <Footer shopLinks={shopLinks} />
    </div>
  );
}
