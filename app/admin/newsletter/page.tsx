"use client";

import { useEffect, useState } from "react";
import { Download, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import CustomAlert from "../components/CustomAlert";
import StatGrid from "../components/StatGrid";
import { SubscribersSkeleton } from "../components/skeletons";
import {
  DELETE_ICON_BUTTON,
  EmptyState,
  LoadError,
  PANEL,
  PageHeader,
  ROW,
  SECONDARY_BUTTON,
  SearchInput,
  Switch,
  TABLE_HEAD,
  TD,
  TH,
  TOOLBAR,
  formatDate,
} from "../components/ui";
import { useCustomAlert } from "../hooks/useCustomAlert";

interface Subscriber {
  _id: string;
  email: string;
  subscribedAt: string;
  isActive: boolean;
}

export default function NewsletterPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const { isOpen, config, showConfirm, closeAlert, handleConfirm } =
    useCustomAlert();

  const fetchSubscribers = async () => {
    try {
      const response = await fetch("/api/admin/newsletter");
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setSubscribers((await response.json()).subscribers);
      setFailed(false);
    } catch (error) {
      console.error("Error fetching subscribers:", error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const removeSubscriber = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/newsletter?id=${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setSubscribers((prev) => prev.filter((s) => s._id !== id));
      toast.success("Subscriber removed");
    } catch (error) {
      console.error("Error removing subscriber:", error);
      toast.error("Could not remove the subscriber");
    }
  };

  const confirmRemove = ({ _id, email }: Subscriber) =>
    showConfirm(
      {
        title: "Remove this subscriber?",
        message: `${email} will be removed from your list. This can't be undone.`,
        confirmText: "Remove",
      },
      () => removeSubscriber(_id)
    );

  const toggleActive = async ({ _id, isActive }: Subscriber) => {
    try {
      const response = await fetch("/api/admin/newsletter", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: _id, isActive: !isActive }),
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setSubscribers((prev) =>
        prev.map((s) => (s._id === _id ? { ...s, isActive: !isActive } : s))
      );
      toast.success(isActive ? "Subscriber paused" : "Subscriber activated");
    } catch (error) {
      console.error("Error updating subscriber:", error);
      toast.error("Could not update the subscriber");
    }
  };

  const exportToCSV = () => {
    const csv = [
      ["Email", "Subscribed At", "Status"],
      ...subscribers.map((sub) => [
        sub.email,
        new Date(sub.subscribedAt).toISOString().slice(0, 10),
        sub.isActive ? "Active" : "Inactive",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const active = subscribers.filter((s) => s.isActive).length;
  const visible = subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <>
      <PageHeader
        title="Newsletter"
        description="People who asked for updates from your store."
      >
        <button
          type="button"
          onClick={exportToCSV}
          disabled={subscribers.length === 0}
          className={SECONDARY_BUTTON}
        >
          <Download size={16} />
          Export CSV
        </button>
      </PageHeader>
      <CustomAlert
        {...config}
        isOpen={isOpen}
        onClose={closeAlert}
        onConfirm={handleConfirm}
      />

      {loading ? (
        <SubscribersSkeleton />
      ) : failed || subscribers.length === 0 ? (
        <div className={PANEL}>
          {failed ? (
            <LoadError
              message="Could not load subscribers."
              onRetry={() => {
                setLoading(true);
                fetchSubscribers();
              }}
            />
          ) : (
            <EmptyState
              title="No subscribers yet"
              hint="People appear here when they sign up in your store's newsletter box."
            />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <StatGrid
            className="grid-cols-3"
            stats={[
              {
                label: "Subscribers",
                value: subscribers.length.toLocaleString("en-IN"),
              },
              { label: "Active", value: active.toLocaleString("en-IN") },
              {
                label: "Inactive",
                value: (subscribers.length - active).toLocaleString("en-IN"),
              },
            ]}
          />
          <div className={PANEL}>
            <div className={TOOLBAR}>
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search by email"
              />
            </div>
            {visible.length === 0 ? (
              <EmptyState title="No subscribers match your search" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className={TABLE_HEAD}>
                    <tr>
                      <th className={TH}>Email</th>
                      <th className={`${TH} hidden sm:table-cell`}>
                        Subscribed
                      </th>
                      <th className={TH}>Status</th>
                      <th className={TH}>
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {visible.map((subscriber) => (
                      <tr key={subscriber._id} className={ROW}>
                        <td className={`${TD} break-all text-gray-900`}>
                          {subscriber.email}
                        </td>
                        <td
                          className={`${TD} hidden whitespace-nowrap sm:table-cell`}
                        >
                          {formatDate(subscriber.subscribedAt)}
                        </td>
                        <td className={TD}>
                          <Switch
                            checked={subscriber.isActive}
                            onChange={() => toggleActive(subscriber)}
                            label={`${subscriber.email} is active`}
                          />
                        </td>
                        <td className={`${TD} text-right`}>
                          <button
                            type="button"
                            onClick={() => confirmRemove(subscriber)}
                            aria-label={`Remove ${subscriber.email}`}
                            title="Remove"
                            className={DELETE_ICON_BUTTON}
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
