import Link from "next/link";
import { PRIMARY_BUTTON } from "./components/formStyles";

export default function NotFound() {
  return (
    <main className="flex grow flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
        We couldn&apos;t find this page
      </h1>
      <p className="mt-2 text-gray-600">
        It may have moved, or it isn&apos;t available right now.
      </p>
      <Link href="/products" className={`mt-6 ${PRIMARY_BUTTON}`}>
        View all products
      </Link>
    </main>
  );
}
