import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="flex min-h-[50vh] items-center justify-center bg-background px-4 py-12">
      <section className="max-w-lg rounded-2xl bg-surface-card p-8 text-center shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wider text-primary">
          Product unavailable
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold text-foreground">
          We couldn&apos;t find that product
        </h1>
        <p className="mt-2 text-sm leading-6 text-text-muted">
          It may have been removed or the product link may be incorrect.
        </p>
        <Link
          className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary-container px-5 text-sm font-semibold text-white hover:bg-primary"
          href="/products"
        >
          Browse products
        </Link>
      </section>
    </main>
  );
}
