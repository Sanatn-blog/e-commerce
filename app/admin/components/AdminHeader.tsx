"use client";

import { Bell, Menu, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type FormEvent,
} from "react";
import { ADMIN_MENU_ID } from "./AdminSidebar";
import {
  notificationHref,
  notificationStyle,
  timeAgo,
  type Notification,
} from "./notifications";

export default function AdminHeader() {
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notificationRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/notifications?limit=20");
      const data = await response.json();

      if (data.success) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  }, []);

  const handleNotificationClick = (notification: Notification) => {
    // Mark as read
    if (notification.unread) {
      markAsRead(notification._id);
    }

    const href = notificationHref(notification);
    if (href) {
      setShowNotifications(false);
      router.push(href);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await fetch(`/api/admin/notifications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unread: false }),
      });
      fetchNotifications();
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await fetch("/api/admin/notifications/mark-all-read", {
        method: "POST",
      });
      fetchNotifications();
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  useEffect(() => {
    // Poll for new notifications every 10 seconds
    const interval = setInterval(fetchNotifications, 10000);

    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Initial fetch on mount
  useEffect(() => {
    fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowNotifications(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("q")).trim();
    if (query) router.push(`/admin/orders?q=${encodeURIComponent(query)}`);
  };

  return (
    <header className="shrink-0 border-b border-gray-200 bg-white">
      <div className="flex h-16 items-center gap-2 px-4 sm:px-6">
        <button
          type="button"
          popoverTarget={ADMIN_MENU_ID}
          aria-label="Open menu"
          className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-lg text-gray-700 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-rose-600 lg:hidden"
        >
          <Menu size={22} />
        </button>
        <form
          role="search"
          onSubmit={handleSearch}
          className="relative max-w-md min-w-0 flex-1"
        >
          <Search
            size={18}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            name="q"
            aria-label="Search orders by order number, customer name, phone or email"
            placeholder="Search orders"
            className="h-10 w-full rounded-lg border border-gray-300 bg-white pr-3 pl-10 text-base text-gray-900 transition-colors placeholder:text-gray-500 hover:border-gray-400 focus:border-rose-600 focus:ring-1 focus:ring-rose-600 focus:outline-none sm:text-sm"
          />
        </form>
        <div className="relative ml-auto" ref={notificationRef}>
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            aria-expanded={showNotifications}
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : "Notifications"
            }
            className="relative flex size-11 items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-rose-600"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] leading-none font-semibold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 z-50 mt-2 w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg sm:w-96">
              <div className="flex min-h-13 items-center justify-between border-b border-gray-200 px-4">
                <h2 className="text-sm font-semibold text-gray-900">
                  Notifications
                </h2>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="rounded py-2 text-sm font-medium text-rose-700 hover:text-rose-800 focus-visible:outline-2 focus-visible:outline-rose-600"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-96 divide-y divide-gray-100 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-4 py-10 text-center text-sm text-gray-500">
                    No notifications yet
                  </p>
                ) : (
                  notifications.map((notification) => {
                    const { icon: Icon, color } = notificationStyle(
                      notification.type
                    );
                    return (
                      <button
                        type="button"
                        key={notification._id}
                        onClick={() => handleNotificationClick(notification)}
                        className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-600"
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
                    );
                  })
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowNotifications(false);
                  router.push("/admin/notifications");
                }}
                className="min-h-11 w-full border-t border-gray-200 text-sm font-medium text-rose-700 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-600"
              >
                View all notifications
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
