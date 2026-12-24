import Image from "next/image";
import { User } from "lucide-react";
import { Badge } from "../components/ui";

export const LINK =
  "rounded text-rose-700 hover:text-rose-800 hover:underline focus-visible:outline-2 focus-visible:outline-rose-600";

export interface Customer {
  _id: string;
  phone?: string;
  name?: string;
  email?: string;
  image?: string;
  isVerified: boolean;
  createdAt: string;
  lastLogin?: string;
  orders: number;
  /** Without cancelled orders */
  spent: number;
}

export function CustomerAvatar({
  customer,
  size,
}: {
  customer: Customer;
  size: number;
}) {
  return customer.image ? (
    <Image
      src={customer.image}
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="shrink-0 rounded-full object-cover"
    />
  ) : (
    <span
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500"
    >
      <User size={size / 2} />
    </span>
  );
}

export function VerifiedBadge({ verified }: { verified: boolean }) {
  return verified ? (
    <Badge tone="green">Verified</Badge>
  ) : (
    <Badge tone="yellow">Unverified</Badge>
  );
}
