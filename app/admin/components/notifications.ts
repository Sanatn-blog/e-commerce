import {
  AlertCircle,
  Bell,
  CheckCircle,
  CreditCard,
  Package,
  ShoppingCart,
  User,
  type LucideIcon,
} from "lucide-react";

export interface Notification {
  _id: string;
  type: "order" | "stock" | "delivery" | "product" | "user" | "payment";
  title: string;
  message: string;
  unread: boolean;
  createdAt: string;
  relatedId?: string;
  relatedModel?: string;
}

const STYLES: Record<string, { icon: LucideIcon; color: string }> = {
  order: { icon: ShoppingCart, color: "bg-blue-50 text-blue-700" },
  stock: { icon: AlertCircle, color: "bg-orange-50 text-orange-700" },
  delivery: { icon: CheckCircle, color: "bg-green-50 text-green-700" },
  product: { icon: Package, color: "bg-purple-50 text-purple-700" },
  user: { icon: User, color: "bg-indigo-50 text-indigo-700" },
  payment: { icon: CreditCard, color: "bg-emerald-50 text-emerald-700" },
};

export const notificationStyle = (type: string) =>
  STYLES[type] ?? { icon: Bell, color: "bg-gray-100 text-gray-700" };

// The page a notification is about, if there is one
export const notificationHref = ({ relatedId, relatedModel }: Notification) => {
  if (!relatedId) return null;
  if (relatedModel === "Order") return `/admin/orders?orderId=${relatedId}`;
  if (relatedModel === "Product") return `/admin/products/edit/${relatedId}`;
  return null;
};

export const timeAgo = (date: string) => {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;
  const days = Math.floor(seconds / 86400);
  return days === 1 ? "1 day ago" : `${days} days ago`;
};
