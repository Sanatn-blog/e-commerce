import Link from "next/link";
import Image from "next/image";

interface HeroProps {
  hasSale: boolean;
  images?: string[];
}

// Shown when no carousel banners are active in the admin panel.
export default function Hero({ hasSale, images = [] }: HeroProps) {
  const [main, side] = images;

  return (
    <section className="bg-rose-50">
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 grid gap-10 items-center ${
          main ? "lg:grid-cols-2" : ""
        }`}
      >
        <div className="max-w-xl">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance text-gray-900">
            Everyday style for the whole family
          </h1>
          <p className="mt-5 text-lg text-gray-600">
            Clothing, shoes and accessories for men, women and kids, with free
            shipping on orders over ₹500.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Link
              href="/products"
              className="inline-flex items-center justify-center min-h-12 px-8 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-700 transition-colors"
            >
              Shop all products
            </Link>
            {hasSale && (
              <Link
                href="/sale"
                className="inline-flex items-center justify-center min-h-12 px-8 rounded-lg border border-gray-300 bg-white text-gray-900 font-semibold hover:border-gray-900 transition-colors"
              >
                View sale
              </Link>
            )}
          </div>
        </div>

        {main && (
          <div className="hidden lg:grid grid-cols-5 gap-4 h-[440px]">
            <div
              className={`relative rounded-2xl overflow-hidden bg-rose-100 ${
                side ? "col-span-3" : "col-span-5"
              }`}
            >
              <Image
                src={main}
                alt=""
                fill
                priority
                sizes="(max-width: 1024px) 0px, 380px"
                className="object-cover"
              />
            </div>
            {side && (
              <div className="relative col-span-2 mt-16 rounded-2xl overflow-hidden bg-rose-100">
                <Image
                  src={side}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 0px, 250px"
                  className="object-cover"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
