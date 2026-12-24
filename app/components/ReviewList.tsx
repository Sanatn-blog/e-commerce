import { BadgeCheck } from "lucide-react";
import Stars from "./Stars";

export interface Review {
  _id: string;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  createdAt: string;
}

interface ReviewListProps {
  reviews: Review[];
  averageRating: number;
  totalReviews: number;
}

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

export default function ReviewList({
  reviews,
  averageRating,
  totalReviews,
}: ReviewListProps) {
  if (reviews.length === 0) {
    return <p className="text-gray-600">No reviews yet.</p>;
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12">
      <div>
        <div className="flex items-center gap-3">
          <span className="text-4xl font-bold text-gray-900">
            {averageRating.toFixed(1)}
          </span>
          <div>
            <Stars rating={averageRating} />
            <p className="mt-1 text-sm text-gray-600">
              {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
            </p>
          </div>
        </div>
        <ul className="mt-4 space-y-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = reviews.filter((r) => r.rating === star).length;
            return (
              <li
                key={star}
                className="flex items-center gap-3 text-sm text-gray-600 tabular-nums"
              >
                <span className="w-12">
                  {star} {star === 1 ? "star" : "stars"}
                </span>
                <span
                  className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200"
                  aria-hidden="true"
                >
                  <span
                    className="block h-full rounded-full bg-amber-400"
                    style={{ width: `${(count / reviews.length) * 100}%` }}
                  />
                </span>
                <span className="w-6 text-right">{count}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <ul className="divide-y divide-gray-200 border-y border-gray-200">
        {reviews.map((review) => (
          <li key={review._id} className="py-6">
            <Stars rating={review.rating} />
            <h3 className="mt-2 font-semibold wrap-anywhere text-gray-900">
              {review.title}
            </h3>
            <p className="mt-1 leading-relaxed wrap-anywhere whitespace-pre-line text-gray-700">
              {review.comment}
            </p>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
              <span className="font-medium text-gray-900">
                {review.customerName}
              </span>
              <span>{formatDate(review.createdAt)}</span>
              {review.verified && (
                <span className="flex items-center gap-1 text-green-700">
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                  Verified purchase
                </span>
              )}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
