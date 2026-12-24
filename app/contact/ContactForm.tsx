"use client";

import { useState } from "react";
import { CircleCheck } from "lucide-react";
import {
  ERROR_BOX,
  INPUT,
  LABEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "../components/formStyles";

const EMPTY_FORM = { name: "", email: "", subject: "", message: "" };

const CARD = "rounded-xl border border-gray-200 bg-white p-4 sm:p-6";

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      setSentTo(form.email);
      setForm(EMPTY_FORM);
    } catch (err) {
      console.error("Contact form error:", err);
      setError("We couldn't send your message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (sentTo) {
    return (
      <div role="status" className={`${CARD} py-10 text-center sm:py-14`}>
        <CircleCheck
          className="mx-auto h-12 w-12 text-green-700"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <h2 className="mt-4 text-xl font-bold tracking-tight text-gray-900">
          We got your message
        </h2>
        <p className="mt-2 wrap-anywhere text-gray-600">
          We&apos;ll reply to{" "}
          <span className="font-medium text-gray-900">{sentTo}</span>.
        </p>
        <button
          type="button"
          onClick={() => setSentTo(null)}
          className={`mx-auto mt-6 ${SECONDARY_BUTTON}`}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <section aria-labelledby="message-heading" className={CARD}>
      <h2 id="message-heading" className="text-lg font-semibold text-gray-900">
        Send us a message
      </h2>
      <form onSubmit={handleSubmit} className="mt-4 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={LABEL}>
              Full name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={handleChange}
              className={INPUT}
              required
            />
          </div>
          <div>
            <label htmlFor="email" className={LABEL}>
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={INPUT}
              required
            />
          </div>
        </div>
        <div>
          <label htmlFor="subject" className={LABEL}>
            Subject
          </label>
          <input
            id="subject"
            name="subject"
            type="text"
            value={form.subject}
            onChange={handleChange}
            className={INPUT}
            required
          />
        </div>
        <div>
          <label htmlFor="message" className={LABEL}>
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={6}
            value={form.message}
            onChange={handleChange}
            aria-describedby="message-hint"
            className={`${INPUT} block py-3`}
            required
          />
          <p id="message-hint" className="mt-2 text-sm text-gray-500">
            If it&apos;s about an order, include your order number.
          </p>
        </div>
        {error && (
          <p role="alert" className={ERROR_BOX}>
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={sending}
          className={`w-full sm:w-auto ${PRIMARY_BUTTON}`}
        >
          {sending ? "Sending..." : "Send message"}
        </button>
      </form>
    </section>
  );
}
