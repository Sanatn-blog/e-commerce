"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Mail, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { refreshAdminCounts } from "../components/AdminSidebar";
import CustomAlert from "../components/CustomAlert";
import { MessagesSkeleton } from "../components/skeletons";
import {
  Badge,
  DELETE_ICON_BUTTON,
  EmptyState,
  FILTER_SELECT,
  ICON_BUTTON,
  LoadError,
  PANEL,
  PRIMARY_BUTTON,
  PageHeader,
  formatDate,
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

const STATUSES: Status[] = ["new", "read", "replied"];
const FILTERS = ["all", ...STATUSES] as const;
const TONES: Record<Status, BadgeTone> = {
  new: "blue",
  read: "gray",
  replied: "green",
};

export default function MessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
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
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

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

  const confirmDelete = (message: Message) =>
    showConfirm(
      {
        title: "Delete this message?",
        message: `The message from ${message.name} will be removed. This can't be undone.`,
        confirmText: "Delete",
      },
      () => deleteMessage(message._id)
    );

  const visible = messages.filter(
    (m) => filter === "all" || m.status === filter
  );
  const selected = messages.find((m) => m._id === selectedId);

  return (
    <>
      <PageHeader
        title="Messages"
        description="Sent by customers from your contact page."
      />
      <CustomAlert
        {...config}
        isOpen={isOpen}
        onClose={closeAlert}
        onConfirm={handleConfirm}
      />

      {loading ? (
        <MessagesSkeleton />
      ) : failed || messages.length === 0 ? (
        <div className={PANEL}>
          {failed ? (
            <LoadError
              message="Could not load messages."
              onRetry={() => {
                setLoading(true);
                fetchMessages();
              }}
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
            <div
              role="group"
              aria-label="Filter messages"
              className="flex gap-1 overflow-x-auto border-b border-gray-200 p-2"
            >
              {FILTERS.map((status) => {
                const count =
                  status === "all"
                    ? messages.length
                    : messages.filter((m) => m.status === status).length;
                return (
                  <button
                    key={status}
                    type="button"
                    aria-pressed={filter === status}
                    onClick={() => setFilter(status)}
                    className={`h-10 rounded-lg px-3 text-sm font-medium whitespace-nowrap capitalize transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-600 ${
                      filter === status
                        ? "bg-rose-50 text-rose-700"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                  >
                    {status}{" "}
                    <span className="font-normal tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>
            {visible.length === 0 ? (
              <EmptyState title={`No ${filter} messages`} />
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
                          {formatDate(message.createdAt)}
                        </span>
                      </span>
                      <span className="mt-1 flex items-center justify-between gap-3">
                        <span className="truncate text-sm text-gray-600">
                          {message.subject}
                        </span>
                        <span className="shrink-0 capitalize">
                          <Badge tone={TONES[message.status]}>
                            {message.status}
                          </Badge>
                        </span>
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
                  <p className="break-all text-gray-600">{selected.email}</p>
                  <p className="text-gray-600">
                    {formatDateTime(selected.createdAt)}
                  </p>
                  <p className="mt-5 max-w-prose leading-relaxed break-words whitespace-pre-wrap text-gray-900">
                    {selected.message}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 p-4 sm:px-5">
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    Status
                    <select
                      value={selected.status}
                      onChange={(e) =>
                        updateStatus(selected._id, e.target.value as Status)
                      }
                      className={`${FILTER_SELECT} capitalize`}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                  <a
                    href={`mailto:${encodeURIComponent(selected.email)}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                    className={PRIMARY_BUTTON}
                  >
                    <Mail size={16} />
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
