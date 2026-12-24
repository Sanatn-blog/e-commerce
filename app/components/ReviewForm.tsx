"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import {
  ERROR_BOX,
  INPUT,
  LABEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "./formStyles";

interface ReviewFormProps {
  productId: string;
  orderId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

const TITLE_MAX = 100;
const COMMENT_MAX = 1000;

export default function ReviewForm({
  productId,
  orderId,
  onSuccess,
  onCancel,
}: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError("The title needs at least 3 characters.");
      return;
    }
    if (comment.trim().length < 10) {
      setError("The review needs at least 10 characters.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          orderId,
          rating,
          title: title.trim(),
          comment: comment.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "We couldn't save your review.");
      }
      onSuccess();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-xl border border-gray-200 bg-white p-4 sm:p-6"
    >
      <h3 className="text-lg font-semibold text-gray-900">Write a review</h3>

      <fieldset>
        <legend className={LABEL}>Rating</legend>
        <div className="-ml-2 flex" onMouseLeave={() => setHoveredRating(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <label
              key={star}
              onMouseEnter={() => setHoveredRating(star)}
              className="cursor-pointer rounded p-2 has-focus-visible:outline-2 has-focus-visible:outline-rose-600"
            >
              <input
                type="radio"
                name="rating"
                value={star}
                checked={rating === star}
                onChange={() => setRating(star)}
                className="sr-only"
                required
              />
              <span className="sr-only">
                {star} {star === 1 ? "star" : "stars"}
              </span>
              <Star
                className={`h-7 w-7 ${
                  star <= (hoveredRating || rating)
                    ? "fill-amber-400 text-amber-400"
                    : "fill-gray-200 text-gray-300"
                }`}
                aria-hidden="true"
              />
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="review-title" className={LABEL}>
          Title
        </label>
        <input
          type="text"
          id="review-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={TITLE_MAX}
          className={INPUT}
          required
        />
      </div>

      <div>
        <label htmlFor="review-comment" className={LABEL}>
          Review
        </label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={COMMENT_MAX}
          rows={5}
          className={`${INPUT} py-3`}
          required
        />
        <p className="mt-1 text-sm text-gray-500 tabular-nums">
          {comment.length}/{COMMENT_MAX}
        </p>
      </div>

      {error && (
        <p role="alert" className={ERROR_BOX}>
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button type="submit" disabled={isSubmitting} className={PRIMARY_BUTTON}>
          {isSubmitting ? "Saving..." : "Submit review"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className={SECONDARY_BUTTON}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
