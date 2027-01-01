"use client";

import { useEffect } from "react";
import { Check, X } from "lucide-react";
import { gymConfig } from "@/config/gym";
import { membershipPlans } from "@/data/sample";

type ComparePlansModalProps = {
  open: boolean;
  onClose: () => void;
  onFreeTrialClick?: () => void;
};

export function ComparePlansModal({
  open,
  onClose,
  onFreeTrialClick,
}: ComparePlansModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const { copy } = gymConfig;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-plans-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-border bg-surface p-4 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <div>
            <span className="text-[10px] font-bold tracking-[0.22em] text-accent uppercase">
              SAMPLE PRICING • ₹
            </span>
            <h2
              id="compare-plans-title"
              className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground uppercase sm:text-4xl"
            >
              {copy.hero.journey.compareModalTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.hero.journey.compareCloseLabel}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {membershipPlans.map((plan) => (
            <article
              key={plan.id}
              className={`flex flex-col rounded-xl border p-4 sm:p-5 ${
                plan.featured
                  ? "border-accent bg-surface-elevated"
                  : "border-border bg-background/80"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-2xl font-extrabold tracking-tight text-foreground uppercase">
                  {plan.name}
                </h3>
                {plan.badge ? (
                  <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-accent-foreground uppercase">
                    {plan.badge}
                  </span>
                ) : null}
              </div>

              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-extrabold text-foreground">
                  {plan.priceINR}
                </span>
                <span className="text-xs text-muted">{plan.billingCycle}</span>
              </div>
              <p className="mt-0.5 text-xs font-semibold text-accent">
                {plan.effectiveRate}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-muted">
                {plan.description}
              </p>

              <ul className="mt-4 flex flex-1 flex-col gap-2 border-t border-border pt-4">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 text-xs text-foreground/90"
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <a
                href={copy.plans.ctaHref}
                onClick={(e) => {
                  onClose();
                  if (onFreeTrialClick) {
                    e.preventDefault();
                    requestAnimationFrame(() => onFreeTrialClick());
                  }
                }}
                className={`mt-5 inline-flex min-h-10 w-full items-center justify-center rounded-md px-4 text-xs font-bold tracking-wider uppercase transition-opacity hover:opacity-90 ${
                  plan.featured
                    ? "bg-accent text-accent-foreground"
                    : "border border-border bg-surface text-foreground hover:border-accent/60 hover:text-accent"
                }`}
              >
                {copy.plans.ctaLabel}
              </a>
            </article>
          ))}
        </div>

        <p className="mt-4 text-center text-xs text-muted">{copy.plans.footnote}</p>
      </div>
    </div>
  );
}
