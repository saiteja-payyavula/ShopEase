import type { ReactNode } from "react";

export function AdminPageHeader({
  action,
  description,
  eyebrow,
  title,
}: {
  action?: ReactNode;
  description: string;
  eyebrow: string;
  title: string;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
          {eyebrow}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-5 text-text-muted">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

export function AdminPanel({
  children,
  className = "",
  title,
  subtitle,
}: {
  children: ReactNode;
  className?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-border-subtle/80 bg-surface-card p-4 shadow-sm sm:p-5 ${className}`}
    >
      <div className="mb-4">
        <h2 className="font-display text-base font-bold text-foreground">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-xs leading-5 text-text-muted">{subtitle}</p>
        )}
      </div>
      {children}
    </section>
  );
}

export function AdminMetricCard({
  label,
  value,
  detail,
  tone = "primary",
}: {
  label: string;
  value: string;
  detail: string;
  tone?: "primary" | "success" | "warning" | "danger";
}) {
  const tones = {
    primary: "bg-primary-light text-primary",
    success: "bg-feedback-success/10 text-feedback-success",
    warning: "bg-primary-light text-primary",
    danger: "bg-feedback-danger/10 text-feedback-danger",
  };

  return (
    <article className="rounded-2xl border border-border-subtle/80 bg-surface-card p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold text-text-muted">{label}</p>
        <span
          aria-hidden="true"
          className={`grid size-8 place-items-center rounded-xl text-xs font-bold ${tones[tone]}`}
        >
          {label.slice(0, 1)}
        </span>
      </div>
      <p className="mt-3 font-display text-2xl font-bold tabular-nums text-foreground">
        {value}
      </p>
      <p className="mt-1 text-[11px] text-text-muted">{detail}</p>
    </article>
  );
}

export function AdminError({ children }: { children: ReactNode }) {
  return (
    <p
      className="rounded-xl border border-feedback-danger/20 bg-feedback-danger/5 p-3 text-sm text-feedback-danger"
      role="alert"
    >
      {children}
    </p>
  );
}

export function formatAdminDate(value: string | null) {
  if (!value) {
    return "—";
  }
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export const adminPrimaryButton =
  "inline-flex min-h-10 items-center justify-center rounded-xl bg-primary-container px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50";

export const adminSecondaryButton =
  "inline-flex min-h-10 items-center justify-center rounded-xl border border-border-subtle bg-surface-card px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-surface-container-low";
