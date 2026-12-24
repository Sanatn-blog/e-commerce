import { Suspense } from "react";
import type { Metadata } from "next";
import AccountClient from "./AccountClient";

export const metadata: Metadata = { title: "Your account | FashionStore" };

export default function AccountPage() {
  return (
    <main className="mx-auto w-full max-w-7xl grow px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
        Your account
      </h1>
      {/* The section comes from the address, which only the browser knows */}
      <Suspense>
        <AccountClient />
      </Suspense>
    </main>
  );
}
