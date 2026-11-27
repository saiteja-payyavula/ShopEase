import Image from "next/image";
import Link from "next/link";
import { StorefrontIcon } from "../storefront-icons";
import { formatPrice } from "../../lib/format-price";
import { heroImage, testimonials } from "./home-data";
import { HomeCategorySection } from "./home-category-section";
import { HomeCatalogSections } from "./home-catalog-sections";

function TestimonialCard({
  testimonial,
}: {
  testimonial: (typeof testimonials)[number];
}) {
  return (
    <article className="flex h-full flex-col justify-between rounded-xl bg-surface-card p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 sm:p-6">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <span
            aria-label="5 out of 5 stars"
            className="text-sm tracking-wide text-primary"
          >
            <StorefrontIcon className="size-3" name="star" />
            <StorefrontIcon className="size-3" name="star" />
            <StorefrontIcon className="size-3" name="star" />
            <StorefrontIcon className="size-3" name="star" />
            <StorefrontIcon className="size-3" name="star" />
          </span>
          <span className="text-xs text-text-muted">{testimonial.date}</span>
        </div>
        <p className="text-sm leading-6 text-foreground">
          &ldquo;{testimonial.quote}&rdquo;
        </p>
      </div>
      <div className="mt-5 flex items-center gap-3 border-t border-border-subtle pt-4">
        <Image
          alt={testimonial.avatarAlt}
          className="size-10 rounded-full object-cover ring-2 ring-primary-light"
          height={40}
          sizes="40px"
          src={testimonial.avatar}
          width={40}
        />
        <div>
          <div className="flex items-center gap-1 text-sm font-semibold text-foreground">
            {testimonial.name}
            <span
              aria-label="Verified buyer"
              className="text-xs font-bold text-feedback-success"
              role="img"
            >
              <StorefrontIcon className="size-3" name="shield" />
            </span>
          </div>
          <span className="text-xs text-text-muted">
            {testimonial.location}
          </span>
        </div>
      </div>
    </article>
  );
}

function HeroSection() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary-hover to-primary-hover p-6 text-white shadow-xl sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-primary-light/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-10 [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]"
        />
        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
              <StorefrontIcon className="size-3" name="sparkles" />
              Mid-Season Limited Event
            </span>
            <h1 className="max-w-2xl font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Summer Tech & Lifestyle Fest &ndash; Up to 45% Off
            </h1>
            <p className="max-w-xl text-sm leading-6 text-primary-light sm:text-base sm:leading-7">
              Discover next-generation electronics, premium audio, and smart
              living essentials with instant delivery straight to your
              doorstep.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-primary transition-all duration-200 hover:bg-primary-light hover:shadow-lg"
                href="/products?onSale=true"
                prefetch={false}
              >
                Shop Now
                <StorefrontIcon className="size-4" name="arrow-right" />
              </Link>
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white/15 px-5 text-sm font-semibold text-white transition-all duration-200 hover:bg-white/25"
                href="/products"
                prefetch={false}
              >
                Explore Deals
                <StorefrontIcon className="size-4" name="arrow-right" />
              </Link>
            </div>
            <div className="grid gap-3 pt-3 text-xs text-primary-light sm:grid-cols-3">
              <span className="inline-flex items-center gap-2">
                <StorefrontIcon className="size-4 shrink-0" name="truck" />
                Free 2-Day Delivery over {formatPrice(999)}
              </span>
              <span className="inline-flex items-center gap-2">
                <StorefrontIcon className="size-4 shrink-0" name="lock" />
                Secure Checkout
              </span>
              <span className="inline-flex items-center gap-2">
                <StorefrontIcon className="size-4 shrink-0" name="headset" />
                24/7 Verified Live Support
              </span>
            </div>
          </div>
          <div className="mx-auto w-full max-w-md lg:col-span-5">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-white/15 shadow-2xl backdrop-blur-sm">
              <Image
                alt={heroImage.alt}
                className="object-cover"
                fill
                priority
                sizes="(max-width: 1023px) 90vw, 40vw"
                src={heroImage.src}
              />
              <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-foreground shadow-md">
                <StorefrontIcon className="size-3 text-primary" name="star" />
                <span>4.9</span>
                <span className="font-normal text-text-muted">
                  (1.2k+ reviews)
                </span>
              </div>
              <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-3 rounded-lg bg-primary/90 p-3 text-white backdrop-blur-md">
                <div>
                  <span className="block text-[9px] font-bold uppercase tracking-widest text-primary-light">
                    Featured Hero Item
                  </span>
                  <span className="mt-1 block text-sm font-semibold">
                    AuraPulse Pro Max
                  </span>
                </div>
                <span className="text-sm font-bold">{formatPrice(14999)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StoreBenefitsSection() {
  const benefits: Array<{
    title: string;
    description: string;
    icon: "truck" | "headset" | "lock" | "rotate-ccw";
  }> = [
    {
      title: "Free Shipping",
      description: "On orders above \u20B9999",
      icon: "truck",
    },
    {
      title: "24/7 Customer Support",
      description: "We&apos;re here whenever you need us",
      icon: "headset",
    },
    {
      title: "Secure Payments",
      description: "Protected checkout with multiple options",
      icon: "lock",
    },
    {
      title: "Easy Returns",
      description: "Hassle-free returns within 7 days",
      icon: "rotate-ccw",
    },
  ];

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map((benefit) => (
          <div
            className="group flex items-start gap-4 rounded-xl bg-surface-card p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"
            key={benefit.title}
          >
            <span className="group-hover:scale-110 transition-transform duration-300 flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
              <StorefrontIcon className="size-5" name={benefit.icon} />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                {benefit.title}
              </h3>
              <p className="mt-1 text-xs leading-5 text-text-muted">
                {benefit.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function TestimonialsSection() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="mb-1 block text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
            Customer Reviews
          </span>
          <h2 className="max-w-3xl font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Loved by Over 50,000+ Happy Shoppers
          </h2>
        </div>
        <p className="max-w-xs text-sm text-text-muted sm:text-right">
          Real feedback from verified purchasers worldwide
        </p>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
        {testimonials.map((testimonial) => (
          <TestimonialCard key={testimonial.name} testimonial={testimonial} />
        ))}
      </div>
    </section>
  );
}

function NewsletterSection() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl bg-primary p-6 text-white shadow-xl sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-16 size-72 rounded-full bg-primary-light/30 blur-3xl"
        />
        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary-light">
              Exclusive Privilege
            </span>
            <h2 className="max-w-xl font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Get 15% Off Your First Order
            </h2>
            <p className="max-w-xl text-sm leading-6 text-primary-light/90 sm:text-base">
              Join 120,000+ newsletter subscribers. Receive early access drops,
              secret weekend vouchers, and personalized lifestyle
              recommendations.
            </p>
            <form className="flex max-w-lg flex-col gap-2 pt-1 sm:flex-row" action="/newsletter" method="POST">
              <label className="sr-only" htmlFor="homepage-newsletter-email">
                Email address
              </label>
              <div className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-lg bg-white px-4 text-text-muted">
                <StorefrontIcon className="size-4 shrink-0" name="mail" />
                <input
                  className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-text-muted"
                  id="homepage-newsletter-email"
                  placeholder="Enter your best email address..."
                  type="email"
                  required
                />
              </div>
              <button
                className="h-12 shrink-0 rounded-lg bg-primary-light px-6 text-sm font-semibold text-primary transition-all duration-200 hover:bg-primary hover:shadow-lg"
                type="submit"
              >
                Subscribe
              </button>
            </form>
            <p className="text-xs text-primary-light/70">
              Zero spam. Unsubscribe in one click whenever you choose.
            </p>
          </div>
          <div className="lg:col-span-5 lg:justify-self-end">
            <div className="w-full max-w-sm space-y-4 rounded-xl bg-white/15 p-5 backdrop-blur-md sm:p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-white/15 text-primary-light">
                  <StorefrontIcon className="size-5" name="phone" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    ShopEase Everywhere
                  </h3>
                  <p className="text-xs text-primary-light/90">
                    Native iOS & Android Apps
                  </p>
                </div>
              </div>
              <p className="text-xs leading-5 text-primary-light/90">
                Enjoy 1-tap fast checkout, live map order tracking, and
                exclusive app-only flash deals.
              </p>
              <div className="flex gap-2">
                <span className="flex-1 rounded-lg bg-white px-3 py-2 text-center text-xs font-semibold text-primary">
                  App Store
                </span>
                <span className="flex-1 rounded-lg bg-white px-3 py-2 text-center text-xs font-semibold text-primary">
                  Google Play
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  return (
    <main className="w-full bg-background">
      <HeroSection />
      <HomeCategorySection />
      <HomeCatalogSections />
      <StoreBenefitsSection />
      <TestimonialsSection />
      <NewsletterSection />
    </main>
  );
}