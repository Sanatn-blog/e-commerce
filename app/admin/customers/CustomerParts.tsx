import Image from "next/image";
import { User } from "lucide-react";
import { Badge } from "../components/ui";

export interface Customer {
  _id: string;
  phone?: string;
  name?: string;
  email?: string;
  image?: string;
  isVerified: boolean;
  createdAt: string;
  lastLogin?: string;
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
