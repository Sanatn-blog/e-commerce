"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronRight,
  Heart,
  ImageIcon,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import {
  FOCUS,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  TEXT_ACTION,
} from "@/app/components/formStyles";
import ProductCard from "@/app/components/ProductCard";
import ReviewForm from "@/app/components/ReviewForm";
import ReviewList, { type Review } from "@/app/components/ReviewList";
import ShareButton from "@/app/components/ShareButton";
import Stars from "@/app/components/Stars";
import { useAuth } from "@/app/context/AuthContext";
import { useCart } from "@/app/context/CartContext";
import { useToast } from "@/app/context/ToastContext";
import { useWishlist } from "@/app/context/WishlistContext";
import { formatCurrency } from "@/lib/currency";
import { FREE_SHIPPING_MIN } from "@/lib/pricing";
import { RETURN_DAYS } from "@/lib/storeInfo";
import type { ShopLink } from "@/lib/shopLinks";
import type { StoreProduct } from "@/lib/storeProducts";

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  images: { public_id: string; url: string }[];
  stock: number;
  sizes?: string[];
  colors?: string[];
}

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: StoreProduct[];
  parentLink: ShopLink;
}

const LOW_STOCK = 10;

const ASSURANCES = [
  {
    icon: Truck,
    text: `Free shipping on orders over ${formatCurrency(FREE_SHIPPING_MIN)}`,
  },
  { icon: RotateCcw, text: `Returns within ${RETURN_DAYS} days of delivery` },
  { icon: ShieldCheck, text: "Secure payment" },
];

function OptionPicker({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-gray-900">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={`min-h-11 min-w-12 rounded-lg border px-4 text-sm font-medium capitalize transition-colors ${FOCUS} ${
              value === option
                ? "border-gray-900 bg-gray-900 text-white"
                : "border-gray-300 bg-white text-gray-900 hover:border-gray-900"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function ProductDetailClient({
  product,
  relatedProducts,
  parentLink,
}: ProductDetailClientProps) {
  const sizes = product.sizes ?? [];
  const colors = product.colors ?? [];

  const [selectedImage, setSelectedImage] = useState(0);
  // With a single option there is nothing to choose
  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : "");
  const [color, setColor] = useState(colors.length === 1 ? colors[0] : "");
  const [quantity, setQuantity] = useState(1);
  const [missing, setMissing] = useState("");
  const [added, setAdded] = useState(false);

  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  // The order that lets this customer review the product, if there is one
  const [reviewOrderId, setReviewOrderId] = useState<string | null>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const { customer, loading: customerLoading } = useAuth();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const toast = useToast();

  const inWishlist = isInWishlist(product._id);
  const inStock = product.stock > 0;
  const image = product.images[selectedImage]?.url;
  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : 0;

  const fetchReviews = useCallback(async () => {
    try {
      const response = await fetch(`/api/reviews?productId=${product._id}`);
      if (!response.ok) throw new Error("Failed to load reviews");
      const data = await response.json();
      setReviews(data.reviews);
      setAverageRating(data.averageRating);
      setTotalReviews(data.totalReviews);
    } catch (err) {
      console.error("Error fetching reviews:", err);
      setReviews([]);
    }
  }, [product._id]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  useEffect(() => {
    if (!customer) return;
    fetch(`/api/reviews/check-eligibility?productId=${product._id}`)
      .then((response) => response.json())
      .then((data) => setReviewOrderId(data.canReview ? data.orderId : null))
      .catch((err) => console.error("Error checking eligibility:", err));
  }, [customer, product._id]);

  const handleReviewSuccess = () => {
    setShowReviewForm(false);
    setReviewOrderId(null);
    fetchReviews();
    toast.success("Thanks, your review is saved.");
  };

  const handleAddToCart = () => {
    const unselected = [
      sizes.length > 0 && !size && "size",
      colors.length > 0 && !color && "color",
    ].filter(Boolean);
    if (unselected.length > 0) {
      setAdded(false);
      setMissing(`Choose a ${unselected.join(" and a ")} first.`);
      return;
    }

    addToCart(
      {
        _id: product._id,
        name: product.name,
        price: product.price,
        image: product.images[0]?.url ?? "",
        category: product.category,
        size: size || undefined,
        color: color || undefined,
      },
      quantity
    );
    setMissing("");
    setAdded(true);
  };

  const handleToggleWishlist = () => {
    if (inWishlist) {
      removeFromWishlist(product._id);
      return;
    }
    addToWishlist({
      _id: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0]?.url ?? "",
      category: product.category,
    });
  };

  // Any new choice makes the last message out of date
  const choose = (update: () => void) => {
    update();
    setMissing("");
    setAdded(false);
  };

  return (
    <main className="mx-auto w-full max-w-7xl grow px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-1 text-sm text-gray-600">
          <li>
            <Link href="/" className={`rounded hover:text-gray-900 ${FOCUS}`}>
              Home
            </Link>
          </li>
          <li className="flex items-center gap-1">
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <Link
              href={parentLink.href}
              className={`rounded hover:text-gray-900 ${FOCUS}`}
            >
              {parentLink.label}
            </Link>
          </li>
          <li className="flex min-w-0 items-center gap-1">
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span aria-current="page" className="truncate text-gray-900">
              {product.name}
            </span>
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid items-start gap-8 md:grid-cols-2 lg:gap-14">
        <div>
          <div className="relative flex aspect-4/5 items-center justify-center overflow-hidden rounded-2xl bg-gray-100">
            {image ? (
              <Image
                src={image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 600px"
                className="object-cover"
              />
            ) : (
              <ImageIcon
                className="h-16 w-16 text-gray-300"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            )}
          </div>

          {product.images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-3">
              {product.images.map((thumbnail, index) => (
                <button
                  key={thumbnail.public_id}
                  type="button"
                  aria-label={`Show photo ${index + 1}`}
                  aria-pressed={selectedImage === index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative aspect-4/5 overflow-hidden rounded-lg border-2 bg-gray-100 ${FOCUS} ${
                    selectedImage === index
                      ? "border-gray-900"
                      : "border-transparent hover:border-gray-300"
                  }`}
                >
                  <Image
                    src={thumbnail.url}
                    alt=""
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight wrap-anywhere text-gray-900 sm:text-3xl">
            {product.name}
          </h1>
          {totalReviews > 0 && (
            <a
              href="#reviews"
              className={`mt-2 inline-flex items-center gap-2 rounded text-sm text-gray-600 hover:underline ${FOCUS}`}
            >
              <Stars rating={averageRating} />
              {averageRating.toFixed(1)} ({totalReviews})
            </a>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-3xl font-bold text-gray-900">
              {formatCurrency(product.price)}
            </span>
            {discount > 0 && product.originalPrice && (
              <>
                <span className="text-lg text-gray-500 line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
                <span className="rounded-md bg-rose-600 px-2 py-1 text-xs font-semibold text-white">
                  {discount}% off
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-sm text-gray-600">
            GST is added in the cart.
          </p>

          <p className="mt-5 leading-relaxed wrap-anywhere whitespace-pre-line text-gray-700">
            {product.description}
          </p>

          <div className="mt-6 space-y-6 border-t border-gray-200 pt-6">
            {sizes.length > 0 && (
              <OptionPicker
                label="Size"
                options={sizes}
                value={size}
                onChange={(value) => choose(() => setSize(value))}
              />
            )}
            {colors.length > 0 && (
              <OptionPicker
                label="Color"
                options={colors}
                value={color}
                onChange={(value) => choose(() => setColor(value))}
              />
            )}

            {inStock && (
              <div>
                <p
                  id="quantity-label"
                  className="mb-2 text-sm font-medium text-gray-900"
                >
                  Quantity
                </p>
                <div className="flex items-center gap-4">
                  <div
                    role="group"
                    aria-labelledby="quantity-label"
                    className="flex items-center rounded-lg border border-gray-300 bg-white"
                  >
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={quantity <= 1}
                      onClick={() => choose(() => setQuantity(quantity - 1))}
                      className={`flex h-11 w-11 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent ${FOCUS}`}
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span
                      aria-live="polite"
                      className="w-8 text-center font-medium text-gray-900 tabular-nums"
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={quantity >= product.stock}
                      onClick={() => choose(() => setQuantity(quantity + 1))}
                      className={`flex h-11 w-11 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent ${FOCUS}`}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-600">
                    {product.stock <= LOW_STOCK
                      ? `Only ${product.stock} left`
                      : "In stock"}
                  </p>
                </div>
              </div>
            )}

            <div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!inStock}
                  className={`flex-1 ${PRIMARY_BUTTON}`}
                >
                  {inStock ? "Add to cart" : "Out of stock"}
                </button>
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  aria-pressed={inWishlist}
                  aria-label="Save to wishlist"
                  title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-rose-600 transition-colors hover:border-gray-900 ${FOCUS}`}
                >
                  <Heart
                    className={`h-5 w-5 ${inWishlist ? "fill-current" : ""}`}
                    aria-hidden="true"
                  />
                </button>
                <ShareButton productName={product.name} />
              </div>
              {missing && (
                <p role="alert" className="mt-3 text-sm text-red-700">
                  {missing}
                </p>
              )}
              {added && (
                <p
                  role="status"
                  className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
                >
                  Added to your cart.
                  <Link
                    href="/cart"
                    className={`rounded font-semibold underline ${FOCUS}`}
                  >
                    View cart
                  </Link>
                </p>
              )}
            </div>
          </div>

          <ul className="mt-6 space-y-3 border-t border-gray-200 pt-6 text-sm text-gray-700">
            {ASSURANCES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <Icon
                  className="h-5 w-5 shrink-0 text-rose-600"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section
        id="reviews"
        aria-labelledby="reviews-heading"
        className="mt-14 scroll-mt-20 border-t border-gray-200 pt-10"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2
            id="reviews-heading"
            className="text-2xl font-bold tracking-tight text-gray-900"
          >
            Reviews
          </h2>
          {reviewOrderId && customer && !showReviewForm && (
            <button
              type="button"
              onClick={() => setShowReviewForm(true)}
              className={SECONDARY_BUTTON}
            >
              Write a review
            </button>
          )}
          {!customer && !customerLoading && (
            <p className="text-sm text-gray-600">
              Bought this?{" "}
              <Link href="/login" className={TEXT_ACTION}>
                Log in to review it
              </Link>
            </p>
          )}
        </div>

        {showReviewForm && reviewOrderId && (
          <div className="mb-8">
            <ReviewForm
              productId={product._id}
              orderId={reviewOrderId}
              onSuccess={handleReviewSuccess}
              onCancel={() => setShowReviewForm(false)}
            />
          </div>
        )}

        {reviews === null ? (
          <p role="status" className="text-gray-600">
            Loading reviews...
          </p>
        ) : (
          <ReviewList
            reviews={reviews}
            averageRating={averageRating}
            totalReviews={totalReviews}
          />
        )}
      </section>

      {relatedProducts.length > 0 && (
        <section className="mt-14 border-t border-gray-200 pt-10">
          <h2 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">
            You may also like
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} {...related} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
