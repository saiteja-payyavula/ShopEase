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
    <article className="flex h-full flex-col justify-between rounded-xl bg-surface-card p-5 shadow-sm sm:p-6">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <span
            aria-label="5 out of 5 stars"
            className="text-sm tracking-wide text-primary"
          >
            ★★★★★
          </span>
          <span className="text-xs text-text-muted">{testimonial.date}</span>
        </div>
        <p className="text-sm leading-6 text-foreground">
          “{testimonial.quote}”
        </p>
      </div>
      <div className="mt-5 flex items-center gap-3 border-t border-border-subtle pt-4">
        <Image
          alt={testimonial.avatarAlt}
          className="size-10 rounded-full object-cover"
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
              ✓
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
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-container via-primary to-[#003ea8] p-6 text-white shadow-xl sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-blue-300/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-10 [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]"
        />
        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
              <span aria-hidden="true">⚡</span>
              Mid-Season Limited Event
            </span>
            <h1 className="max-w-2xl font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Summer Tech &amp; Lifestyle Fest – Up to 45% Off
            </h1>
            <p className="max-w-xl text-sm leading-6 text-blue-100 sm:text-base sm:leading-7">
              Discover next-generation electronics, premium audio, and smart
              living essentials with instant delivery straight to your
              doorstep.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-primary transition-colors hover:bg-blue-50"
                href="/products?onSale=true"
                prefetch={false}
              >
                Shop Now
                <StorefrontIcon className="size-4" name="arrow-right" />
              </Link>
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                href="/products"
                prefetch={false}
              >
                Explore Deals
                <StorefrontIcon className="size-4" name="arrow-right" />
              </Link>
            </div>
            <div className="grid gap-3 pt-3 text-xs text-blue-50 sm:grid-cols-3">
              <span className="inline-flex items-center gap-2">
                <StorefrontIcon className="size-4 shrink-0" name="truck" />
                Free 2-Day Delivery over {formatPrice(999)}
              </span>
              <span className="inline-flex items-center gap-2">
                <span aria-hidden="true" className="text-base">
                  ✓
                </span>
                30-Day Money-Back Guarantee
              </span>
              <span className="inline-flex items-center gap-2">
                <StorefrontIcon className="size-4 shrink-0" name="headset" />
                24/7 Verified Live Support
              </span>
            </div>
          </div>
          <div className="mx-auto w-full max-w-md lg:col-span-5">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-white/10 shadow-2xl">
              <Image
                alt={heroImage.alt}
                className="object-cover"
                fill
                priority
                sizes="(max-width: 1023px) 90vw, 40vw"
                src={heroImage.src}
              />
              <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-foreground shadow-md">
                <span aria-hidden="true" className="text-amber-500">
                  ★
                </span>
                4.9
                <span className="font-normal text-text-muted">
                  (1.2k+ reviews)
                </span>
              </div>
              <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-3 rounded-lg bg-slate-950/85 p-3 text-white backdrop-blur-md">
                <div>
                  <span className="block text-[9px] font-bold uppercase tracking-widest text-blue-200">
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
  const benefits = [
    {
      title: "Express Shipping",
      description: "Nationwide rapid transit delivered within 24–48 hours.",
      icon: "truck" as const,
      tone: "bg-primary-fixed text-primary",
    },
    {
      title: "100% Secure Payments",
      description: "Encrypted checkout supporting cards, UPI, and COD.",
      icon: "shopping-bag" as const,
      tone: "bg-green-100 text-feedback-success",
    },
    {
      title: "Live Status Updates",
      description: "Instant updates at every delivery milestone.",
      icon: "phone" as const,
      tone: "bg-secondary-container text-secondary",
    },
    {
      title: "Hassle-Free 7-Day Returns",
      description: "Easy doorstep pickup with a simple refund process.",
      icon: "arrow-right" as const,
      tone: "bg-indigo-100 text-indigo-800",
    },
  ];

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map((benefit) => (
          <div
            className="flex items-start gap-3 rounded-xl bg-surface-card p-4 shadow-sm sm:p-5"
            key={benefit.title}
          >
            <span
              className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${benefit.tone}`}
            >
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
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span aria-hidden="true" className="text-sm tracking-wide text-primary">
              ★★★★★
            </span>
            <span className="rounded-full bg-primary-fixed px-2 py-1 text-[10px] font-bold text-primary">
              4.9 / 5 Overall
            </span>
          </div>
          <h2 className="max-w-3xl font-display text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
            Loved by Over 50,000+ Happy Shoppers
          </h2>
        </div>
        <p className="max-w-xs text-sm text-text-muted sm:text-right">
          Real feedback from verified purchasers worldwide
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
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
      <div className="relative overflow-hidden rounded-2xl bg-[#2d3133] p-6 text-white shadow-xl sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-16 size-72 rounded-full bg-primary-container/20 blur-3xl"
        />
        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-7">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-200">
              Exclusive Privilege
            </span>
            <h2 className="max-w-xl font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Get 15% Off Your First Order
            </h2>
            <p className="max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              Join 120,000+ newsletter subscribers. Receive early access drops,
              secret weekend vouchers, and personalized lifestyle
              recommendations.
            </p>
            <div className="flex max-w-lg flex-col gap-2 pt-1 sm:flex-row">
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
                />
              </div>
              <button
                className="h-12 shrink-0 rounded-lg bg-primary-container px-6 text-sm font-semibold text-white transition-colors hover:bg-primary"
                type="button"
              >
                Subscribe
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Zero spam. Unsubscribe in one click whenever you choose.
            </p>
          </div>
          <div className="lg:col-span-5 lg:justify-self-end">
            <div className="w-full max-w-sm space-y-4 rounded-xl bg-white/10 p-5 backdrop-blur-md sm:p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-white/10 text-blue-200">
                  <StorefrontIcon className="size-5" name="phone" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold">ShopEase Everywhere</h3>
                  <p className="text-xs text-slate-300">
                    Native iOS &amp; Android Apps
                  </p>
                </div>
              </div>
              <p className="text-xs leading-5 text-slate-300">
                Enjoy 1-tap fast checkout, live map order tracking, and
                exclusive app-only flash deals.
              </p>
              <div className="flex gap-2">
                <span className="flex-1 rounded-lg bg-white px-3 py-2 text-center text-xs font-semibold text-foreground">
                  App Store
                </span>
                <span className="flex-1 rounded-lg bg-white px-3 py-2 text-center text-xs font-semibold text-foreground">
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
