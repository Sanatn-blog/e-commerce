import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import AdminHeader from "./components/AdminHeader";
import AdminSidebar from "./components/AdminSidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh bg-gray-50 text-gray-900">
      <Toaster position="top-right" />
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 scroll-pt-4 overflow-y-auto p-4 sm:scroll-pt-6 sm:p-6">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
