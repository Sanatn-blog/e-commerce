"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  notificationHref,
  notificationStyle,
  timeAgo,
  type Notification,
} from "../components/notifications";
import { NotificationsSkeleton } from "../components/skeletons";
import {
  EmptyState,
  FILTER_SELECT,
  LoadError,
  PANEL,
  PageHeader,
  SECONDARY_BUTTON,
  SearchInput,
  TOOLBAR,
} from "../components/ui";

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const fetchNotifications = async () => {
    try {
      const response = await fetch("/api/admin/notifications?limit=100");
      const data = await response.json();
      if (!data.success) throw new Error(data.error);
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
      setFailed(false);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const openNotification = async (notification: Notification) => {
    const href = notificationHref(notification);
    if (href) router.push(href);

    if (notification.unread) {
      try {
        await fetch(`/api/admin/notifications/${notification._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ unread: false }),
        });
        if (!href) fetchNotifications();
      } catch (error) {
        console.error("Error marking notification as read:", error);
      }
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await fetch("/api/admin/notifications/mark-all-read", {
        method: "POST",
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      fetchNotifications();
    } catch (error) {
      console.error("Error marking all as read:", error);
      toast.error("Could not mark notifications as read");
    }
  };

  const query = search.trim().toLowerCase();
  const visible = notifications.filter(
    (n) =>
      (filter === "all" || (filter === "unread" ? n.unread : n.type === filter)) &&
      `${n.title} ${n.message}`.toLowerCase().includes(query)
  );

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Notifications"
        description="The latest 100 updates about orders and products."
      >
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllAsRead}
            className={SECONDARY_BUTTON}
          >
            Mark all read ({unreadCount})
          </button>
        )}
      </PageHeader>

      <div className={PANEL}>
        {loading ? (
          <NotificationsSkeleton />
        ) : failed ? (
          <LoadError
            message="Could not load notifications."
            onRetry={() => {
              setLoading(true);
              fetchNotifications();
            }}
          />
        ) : notifications.length === 0 ? (
          <EmptyState title="No notifications yet" />
        ) : (
          <>
            <div className={TOOLBAR}>
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search notifications"
              />
              <select
                aria-label="Show"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className={FILTER_SELECT}
              >
                <option value="all">All notifications</option>
                <option value="unread">Unread</option>
                <option value="order">Orders</option>
                <option value="stock">Stock</option>
                <option value="delivery">Delivery</option>
                <option value="product">Products</option>
                <option value="user">Users</option>
                <option value="payment">Payments</option>
              </select>
            </div>
            {visible.length === 0 ? (
              <EmptyState title="No notifications match your filters" />
            ) : (
              <ul className="divide-y divide-gray-100">
                {visible.map((notification) => {
                  const { icon: Icon, color } = notificationStyle(
                    notification.type
                  );
                  return (
                    <li key={notification._id}>
                      <button
                        type="button"
                        onClick={() => openNotification(notification)}
                        className="flex w-full items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-600 sm:px-5"
                      >
                        <span className={`rounded-lg p-2 ${color}`}>
                          <Icon size={18} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block text-sm text-gray-900 ${
                              notification.unread
                                ? "font-semibold"
                                : "font-medium"
                            }`}
                          >
                            {notification.title}
                          </span>
                          <span className="mt-0.5 block text-sm break-words text-gray-600">
                            {notification.message}
                          </span>
                          <span className="mt-1 block text-xs text-gray-500">
                            {timeAgo(notification.createdAt)}
                          </span>
                        </span>
                        {notification.unread && (
                          <span className="mt-1.5 size-2 shrink-0 rounded-full bg-rose-600">
                            <span className="sr-only">Unread</span>
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
