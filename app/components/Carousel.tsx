"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface CarouselItem {
  _id: string;
  title: string;
  subtitle?: string;
  image: string;
  link?: string;
  order: number;
  isActive: boolean;
}

interface CarouselProps {
  items: CarouselItem[];
}

const SWIPE_THRESHOLD = 40;

export default function Carousel({ items }: CarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
  const touchStartX = useRef<number | null>(null);

  const activeItems = items.filter((item) => item.isActive);
  const count = activeItems.length;

  useEffect(() => {
    if (!isAutoPlaying || isPaused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % count);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, isPaused, count]);

  const goTo = (index: number) => {
    setCurrentIndex((index + count) % count);
    setIsAutoPlaying(false);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || count < 2) return;
    const distance = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(distance) > SWIPE_THRESHOLD) {
      goTo(currentIndex + (distance < 0 ? 1 : -1));
    }
  };

  if (count === 0) {
    return null;
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured offers"
      className="relative w-full aspect-video md:aspect-auto md:h-[460px] lg:h-[540px] overflow-hidden bg-gray-100"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={handleTouchEnd}
    >
      {activeItems.map((item, index) => {
        const isCurrent = index === currentIndex;
        const slide = imageErrors.has(item._id) ? (
          <div className="h-full flex flex-col items-center justify-center bg-gray-900 text-white text-center px-14">
            <p className="text-2xl md:text-4xl font-bold">{item.title}</p>
            {item.subtitle && (
              <p className="mt-2 text-gray-300">{item.subtitle}</p>
            )}
          </div>
        ) : (
          <>
            {/* Blurred copy fills the space around banners of any shape */}
            <Image
              src={item.image}
              alt=""
              fill
              sizes="100vw"
              className="object-cover scale-110 blur-2xl opacity-60"
              unoptimized
            />
            <Image
              src={item.image}
              alt={item.title}
              fill
              sizes="100vw"
              className="object-contain"
              onError={() =>
                setImageErrors((prev) => new Set(prev).add(item._id))
              }
              priority={index === 0}
              unoptimized
            />
          </>
        );

        return (
          <div
            key={item._id}
            // Hidden slides must not catch clicks meant for the visible one
            inert={!isCurrent}
            className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${
              isCurrent ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            {item.link ? (
              <Link href={item.link} className="relative block h-full">
                {slide}
              </Link>
            ) : (
              <div className="relative h-full">{slide}</div>
            )}
          </div>
        );
      })}

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => goTo(currentIndex - 1)}
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-white/90 hover:bg-white text-gray-900 shadow-md transition-colors"
            aria-label="Previous slide"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            type="button"
            onClick={() => goTo(currentIndex + 1)}
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-white/90 hover:bg-white text-gray-900 shadow-md transition-colors"
            aria-label="Next slide"
          >
            <ChevronRight size={24} />
          </button>

          <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex rounded-full bg-black/35 px-1.5">
            {activeItems.map((item, index) => (
              <button
                type="button"
                key={item._id}
                onClick={() => goTo(index)}
                className="px-1.5 py-2.5"
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === currentIndex}
              >
                <span
                  className={`block h-2 rounded-full transition-all ${
                    index === currentIndex ? "bg-white w-6" : "bg-white/60 w-2"
                  }`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
