"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Mail,
  RefreshCw,
  Reply,
  Trash2,
  Undo2,
} from "lucide-react";
import toast from "react-hot-toast";
import { refreshAdminCounts } from "../components/AdminSidebar";
import CustomAlert from "../components/CustomAlert";
import { timeAgo } from "../components/notifications";
import { MessagesSkeleton } from "../components/skeletons";
import {
  Badge,
  DELETE_ICON_BUTTON,
  EmptyState,
  FilterTabs,
  ICON_BUTTON,
  LoadError,
  PANEL,
  PRIMARY_BUTTON,
  PageHeader,
  SECONDARY_BUTTON,
  SearchInput,
  TOOLBAR,
  formatDateTime,
  type BadgeTone,
} from "../components/ui";
import { useCustomAlert } from "../hooks/useCustomAlert";

type Status = "new" | "read" | "replied";

interface Message {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: Status;
  createdAt: string;
}

const FILTERS = ["all", "new", "read", "replied"] as const;
const TONES: Record<Status, BadgeTone> = {
  new: "blue",
  read: "gray",
  replied: "green",
};

const LINK =
  "rounded text-rose-700 hover:text-rose-800 hover:underline focus-visible:outline-2 focus-visible:outline-rose-600";

// Mail apps cut off or refuse very long links
const MAX_QUOTE = 800;

/** A mail link with the subject filled in and the message quoted */
const replyLink = ({ name, email, subject, message, createdAt }: Message) => {
  const quote =
    message.length > MAX_QUOTE ? `${message.slice(0, MAX_QUOTE)}...` : message;
  const body = [
    `Hi ${name},`,
    "",
    "",
    "",
    `On ${formatDateTime(createdAt)}, ${name} wrote:`,
    ...quote.split(/\r?\n/).map((line) => `> ${line}`),
  ].join("\r\n");
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Re: ${subject}`)}&body=${encodeURIComponent(body)}`;
};

export default function MessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { isOpen, config, showConfirm, closeAlert, handleConfirm } =
    useCustomAlert();

  const fetchMessages = async () => {
    try {
      const response = await fetch("/api/admin/contacts");
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setMessages((await response.json()).contacts);
      setFailed(false);
    } catch (error) {
      console.error("Error fetching messages:", error);
      setFailed(true);
      toast.error("Could not load messages");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const refresh = () => {
    setLoading(true);
    fetchMessages();
  };

  const updateStatus = async (id: string, status: Status) => {
    try {
      const response = await fetch(`/api/admin/contacts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setMessages((prev) =>
        prev.map((m) => (m._id === id ? { ...m, status } : m))
      );
      refreshAdminCounts();
    } catch (error) {
      console.error("Error updating message:", error);
      toast.error("Could not update the message");
    }
  };

  const deleteMessage = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/contacts/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setMessages((prev) => prev.filter((m) => m._id !== id));
      setSelectedId(null);
      toast.success("Message deleted");
      refreshAdminCounts();
    } catch (error) {
      console.error("Error deleting message:", error);
      toast.error("Could not delete the message");
    }
  };

  const openMessage = (message: Message) => {
    setSelectedId(message._id);
    if (message.status === "new") updateStatus(message._id, "read");
  };

  const markUnread = (id: string) => {
    setSelectedId(null);
    updateStatus(id, "new");
  };

  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      toast.success("Email copied");
    } catch {
      toast.error("Could not copy the email");
    }
  };

  const confirmDelete = (message: Message) =>
    showConfirm(
      {
        title: "Delete this message?",
        message: `The message from ${message.name} will be removed. This can't be undone.`,
        confirmText: "Delete",
      },
      () => deleteMessage(message._id)
    );

  const query = search.trim().toLowerCase();
  const matching = messages.filter((m) =>
    [m.name, m.email, m.subject, m.message].some((value) =>
      value.toLowerCase().includes(query)
    )
  );
  // Opening a new message marks it read. It stays listed while it is open
  const visible = matching.filter(
    (m) => filter === "all" || m.status === filter || m._id === selectedId
  );
  const selected = messages.find((m) => m._id === selectedId);

  return (
    <>
      <PageHeader
        title="Messages"
        description="Sent by customers from your contact page."
      >
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className={SECONDARY_BUTTON}
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </PageHeader>
      <CustomAlert
        {...config}
        isOpen={isOpen}
        onClose={closeAlert}
        onConfirm={handleConfirm}
      />

      {loading && messages.length === 0 ? (
        <MessagesSkeleton />
      ) : messages.length === 0 ? (
        <div className={PANEL}>
          {failed ? (
            <LoadError
              message="Could not load messages."
              onRetry={refresh}
            />
          ) : (
            <EmptyState
              title="No messages yet"
              hint="Messages from your contact page appear here."
            />
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          {/* Small screens show either the list or the open message */}
          <div className={`${PANEL} ${selected ? "max-lg:hidden" : ""}`}>
            <FilterTabs
              label="Filter messages"
              value={filter}
              onChange={(value) => {
                setFilter(value);
                setSelectedId(null);
              }}
              tabs={FILTERS.map((status) => ({
                value: status,
                count:
                  status === "all"
                    ? matching.length
                    : matching.filter((m) => m.status === status).length,
              }))}
            />
            <div className={TOOLBAR}>
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search messages"
              />
            </div>
            {visible.length === 0 ? (
              <EmptyState
                title={
                  query
                    ? "No messages match your search"
                    : `No ${filter} messages`
                }
              />
            ) : (
              <ul className="divide-y divide-gray-100 lg:max-h-[65vh] lg:overflow-y-auto">
                {visible.map((message) => (
                  <li key={message._id}>
                    <button
                      type="button"
                      aria-current={message._id === selectedId}
                      onClick={() => openMessage(message)}
                      className={`block w-full px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-600 ${
                        message._id === selectedId
                          ? "bg-rose-50"
                          : "hover:bg-gray-50"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span
                          className={`truncate text-sm text-gray-900 ${
                            message.status === "new"
                              ? "font-semibold"
                              : "font-medium"
                          }`}
                        >
                          {message.name}
                        </span>
                        <span className="shrink-0 text-xs text-gray-600">
                          {timeAgo(message.createdAt)}
                        </span>
                      </span>
                      <span className="mt-1 flex items-center justify-between gap-3">
                        <span className="truncate text-sm text-gray-900">
                          {message.subject}
                        </span>
                        <span className="shrink-0 capitalize">
                          <Badge tone={TONES[message.status]}>
                            {message.status}
                          </Badge>
                        </span>
                      </span>
                      <span className="mt-1 block truncate text-sm text-gray-500">
                        {message.message}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={`${PANEL} ${selected ? "" : "max-lg:hidden"}`}>
            {selected ? (
              <article>
                <div className="flex items-center gap-2 border-b border-gray-200 py-2 pr-2 pl-5 max-lg:pl-2">
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Back to messages"
                    className={`${ICON_BUTTON} lg:hidden`}
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <h2 className="min-w-0 flex-1 text-base font-semibold break-words">
                    {selected.subject}
                  </h2>
                  <button
                    type="button"
                    onClick={() => confirmDelete(selected)}
                    aria-label="Delete message"
                    title="Delete"
                    className={DELETE_ICON_BUTTON}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="p-5 text-sm">
                  <p className="font-medium text-gray-900">{selected.name}</p>
                  <p className="flex items-center">
                    <a
                      href={`mailto:${encodeURIComponent(selected.email)}`}
                      className={`${LINK} min-w-0 break-all`}
                    >
                      {selected.email}
                    </a>
                    <button
                      type="button"
                      onClick={() => copyEmail(selected.email)}
                      aria-label="Copy email"
                      title="Copy email"
                      className={ICON_BUTTON}
                    >
                      <Copy size={16} />
                    </button>
                  </p>
                  <p className="text-gray-600">
                    {formatDateTime(selected.createdAt)}
                    {" · "}
                    <Link
                      href={`/admin/orders?q=${encodeURIComponent(selected.email)}`}
                      className={LINK}
                    >
                      Find their orders
                    </Link>
                  </p>
                  <p className="mt-5 max-w-prose leading-relaxed break-words whitespace-pre-wrap text-gray-900">
                    {selected.message}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 border-t border-gray-200 p-4 sm:justify-end sm:px-5">
                  <button
                    type="button"
                    onClick={() => markUnread(selected._id)}
                    className={SECONDARY_BUTTON}
                  >
                    <Mail size={16} />
                    Mark as new
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateStatus(
                        selected._id,
                        selected.status === "replied" ? "read" : "replied"
                      )
                    }
                    className={SECONDARY_BUTTON}
                  >
                    {selected.status === "replied" ? (
                      <Undo2 size={16} />
                    ) : (
                      <Check size={16} />
                    )}
                    {selected.status === "replied"
                      ? "Mark as not replied"
                      : "Mark as replied"}
                  </button>
                  <a href={replyLink(selected)} className={PRIMARY_BUTTON}>
                    <Reply size={16} />
                    Reply by email
                  </a>
                </div>
              </article>
            ) : (
              <EmptyState title="Select a message to read it" />
            )}
          </div>
        </div>
      )}
    </>
  );
}
