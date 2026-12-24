"use client";

import { useEffect, useState } from "react";
import { Copy, Download, RefreshCw, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import CustomAlert from "../components/CustomAlert";
import { SubscribersSkeleton } from "../components/skeletons";
import {
  DELETE_ICON_BUTTON,
  EmptyState,
  FILTER_SELECT,
  FilterTabs,
  ICON_BUTTON,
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
  plural,
} from "../components/ui";
import { useCustomAlert } from "../hooks/useCustomAlert";

interface Subscriber {
  _id: string;
  email: string;
  subscribedAt: string;
  isActive: boolean;
}

const TABS: {
  value: string;
  label: string;
  includes: (subscriber: Subscriber) => boolean;
}[] = [
  { value: "all", label: "All", includes: () => true },
  { value: "active", label: "Active", includes: (s) => s.isActive },
  { value: "inactive", label: "Inactive", includes: (s) => !s.isActive },
];

const time = (date: string) => new Date(date).getTime();

const SORTS: Record<string, (a: Subscriber, b: Subscriber) => number> = {
  newest: (a, b) => time(b.subscribedAt) - time(a.subscribedAt),
  oldest: (a, b) => time(a.subscribedAt) - time(b.subscribedAt),
  email: (a, b) => a.email.localeCompare(b.email),
};

// Anyone can type into the sign-up box. The quote in front stops spreadsheet
// apps from running an "email" that is a formula
const csvCell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
};

export default function NewsletterPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [sort, setSort] = useState("newest");
  const [savingId, setSavingId] = useState<string | null>(null);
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
      toast.error("Could not load subscribers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const refresh = () => {
    setLoading(true);
    fetchSubscribers();
  };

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
    setSavingId(_id);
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
    } finally {
      setSavingId(null);
    }
  };

  const query = search.trim().toLowerCase();
  const matching = subscribers.filter((s) =>
    s.email.toLowerCase().includes(query)
  );
  const visible = matching
    .filter(TABS.find(({ value }) => value === tab)!.includes)
    .sort(SORTS[sort]);
  const visibleActive = visible.filter((s) => s.isActive);

  const copyEmails = async () => {
    try {
      await navigator.clipboard.writeText(
        visibleActive.map((s) => s.email).join(", ")
      );
      toast.success(`${plural(visibleActive.length, "active email")} copied`);
    } catch {
      toast.error("Could not copy the emails");
    }
  };

  // Exports the subscribers in the list, so a tab or search narrows the file
  const exportToCSV = () => {
    const csv = [
      ["Email", "Subscribed At", "Status"],
      ...visible.map((sub) => [
        sub.email,
        new Date(sub.subscribedAt).toISOString().slice(0, 10),
        sub.isActive ? "Active" : "Inactive",
      ]),
    ]
      .map((row) => row.map(csvCell).join(","))
      .join("\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader
        title="Newsletter"
        description="People who asked for updates from your store."
      >
        <button
          type="button"
          onClick={copyEmails}
          disabled={visibleActive.length === 0}
          title="Copy the active emails in this list"
          className={SECONDARY_BUTTON}
        >
          <Copy size={16} />
          Copy emails
        </button>
        <button
          type="button"
          onClick={exportToCSV}
          disabled={visible.length === 0}
          title="Download this list"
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

      {subscribers.length === 0 ? (
        <div className={PANEL}>
          {loading ? (
            <SubscribersSkeleton />
          ) : failed ? (
            <LoadError
              message="Could not load subscribers."
              onRetry={refresh}
            />
          ) : (
            <EmptyState
              title="No subscribers yet"
              hint="People appear here when they sign up in your store's newsletter box."
            />
          )}
        </div>
      ) : (
        <div className={PANEL}>
          <FilterTabs
            label="Filter subscribers"
            value={tab}
            onChange={setTab}
            tabs={TABS.map(({ value, label, includes }) => ({
              value,
              label,
              count: matching.filter(includes).length,
            }))}
          />
          <div className={TOOLBAR}>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search by email"
            />
            <select
              aria-label="Sort by"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className={FILTER_SELECT}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="email">Email A to Z</option>
            </select>
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              aria-label="Refresh subscribers"
              title="Refresh"
              className={ICON_BUTTON}
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
          {visible.length === 0 ? (
            <EmptyState title="No subscribers match your filters">
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setTab("all");
                }}
                className={SECONDARY_BUTTON}
              >
                Clear filters
              </button>
            </EmptyState>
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
                        <p className="text-xs text-gray-500 sm:hidden">
                          {formatDate(subscriber.subscribedAt)}
                        </p>
                      </td>
                      <td
                        className={`${TD} hidden whitespace-nowrap sm:table-cell`}
                      >
                        {formatDate(subscriber.subscribedAt)}
                      </td>
                      <td className={TD}>
                        <Switch
                          checked={subscriber.isActive}
                          disabled={savingId === subscriber._id}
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
          <p className="border-t border-gray-200 px-5 py-3 text-xs text-gray-600">
            {visible.length === subscribers.length
              ? plural(subscribers.length, "subscriber")
              : `Showing ${visible.length} of ${plural(subscribers.length, "subscriber")}`}
          </p>
        </div>
      )}
    </>
  );
}
