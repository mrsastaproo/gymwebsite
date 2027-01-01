import {
  Check,
  Clock,
  Dumbbell,
  ExternalLink,
  Flame,
  HeartPulse,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
} from "lucide-react";
import { gymConfig, getWhatsAppUrl } from "@/config/gym";
import {
  facilities,
  galleryItems,
  keyFacts,
  membershipPlans,
  reviews,
  trainers,
  type FacilityIconName,
} from "@/data/sample";
import { BrandLogo } from "./BrandLogo";
import { FreeTrialForm } from "./FreeTrialForm";
import { ScrollReveal } from "./ScrollReveal";
import { SectionHeader } from "./SectionHeader";

function FacilityIcon({ name }: { name: FacilityIconName }) {
  const iconClass = "h-5 w-5 text-accent";
  switch (name) {
    case "dumbbell":
      return <Dumbbell className={iconClass} />;
    case "heartPulse":
      return <HeartPulse className={iconClass} />;
    case "flame":
      return <Flame className={iconClass} />;
    case "target":
      return <Target className={iconClass} />;
    case "sparkles":
      return <Sparkles className={iconClass} />;
    case "shieldCheck":
      return <ShieldCheck className={iconClass} />;
  }
}

export function KeyFactsAndFacilities() {
  const { copy } = gymConfig;

  return (
    <>
      {/* 3. Key facts (members, trainers, years), clearly marked as sample data */}
      <section
        aria-labelledby="key-facts-heading"
        className="border-b border-border/70 bg-surface py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-semibold tracking-[0.22em] text-accent uppercase">
                    {copy.keyFacts.eyebrow}
                  </span>
                  <span className="accent-tint-bg accent-tint-border rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-[0.16em] text-accent uppercase">
                    {copy.keyFacts.sampleBadge}
                  </span>
                </div>
                <h2
                  id="key-facts-heading"
                  className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground uppercase sm:text-4xl"
                >
                  {copy.keyFacts.title}
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-muted sm:text-right">
                {copy.keyFacts.disclaimer}
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {keyFacts.map((fact) => (
                <div
                  key={fact.id}
                  className="gym-card rounded-xl border border-border bg-background/80 p-6 sm:p-7"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-5xl font-extrabold tracking-tight text-accent sm:text-6xl">
                      {fact.value}
                    </span>
                    <span className="rounded border border-border bg-surface px-2 py-0.5 text-[10px] font-semibold tracking-wider text-muted uppercase">
                      {fact.note}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold tracking-wide text-foreground uppercase">
                    {fact.label}
                  </p>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Facilities */}
      <section id="facilities" className="scroll-mt-20 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <SectionHeader
              eyebrow={copy.facilities.eyebrow}
              title={copy.facilities.title}
              subtitle={copy.facilities.subtitle}
            />
          </ScrollReveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {facilities.map((facility, idx) => (
              <ScrollReveal key={facility.id} delayMs={Math.min(idx * 50, 200)}>
                <article className="gym-card flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface">
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-surface-elevated">
                    <img
                      src={facility.image}
                      alt={facility.imageAlt}
                      width={640}
                      height={400}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-bold tracking-[0.18em] text-accent uppercase">
                        {facility.category}
                      </span>
                      <span className="accent-tint-bg accent-tint-border flex h-9 w-9 items-center justify-center rounded-lg border">
                        <FacilityIcon name={facility.icon} />
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground uppercase">
                      {facility.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                      {facility.description}
                    </p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {facility.features.map((feature) => (
                        <li
                          key={feature}
                          className="rounded-md border border-border bg-background/70 px-2.5 py-1 text-[11px] font-medium text-foreground/90"
                        >
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>

          <p className="mt-6 text-xs text-muted">
            {copy.facilities.placeholderNotice}
          </p>
        </div>
      </section>
    </>
  );
}

/**
 * Sections 5–10 + Footer, shared between the flat fallback and the 3D journey continuation.
 */
export function PlansToFooterSections({
  includePlans = true,
  includeTrainers = true,
  includeGallery = true,
  includeReviews = true,
}: {
  includePlans?: boolean;
  includeTrainers?: boolean;
  includeGallery?: boolean;
  includeReviews?: boolean;
}) {
  const whatsappUrl = getWhatsAppUrl();
  const { copy, contact, timings } = gymConfig;

  return (
    <>
      {includePlans ? (
        <section
          id="plans"
          className="scroll-mt-20 border-y border-border/70 bg-surface py-16 sm:py-24"
        >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <SectionHeader
              eyebrow={copy.plans.eyebrow}
              title={copy.plans.title}
              subtitle={copy.plans.subtitle}
              badge="SAMPLE PRICING"
            />
          </ScrollReveal>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {membershipPlans.map((plan, idx) => (
              <ScrollReveal key={plan.id} delayMs={idx * 60}>
                <article
                  className={`gym-card relative flex h-full flex-col rounded-2xl border p-6 sm:p-8 ${
                    plan.featured
                      ? "border-accent bg-surface-elevated"
                      : "border-border bg-background/80"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-3xl font-extrabold tracking-tight text-foreground uppercase">
                      {plan.name}
                    </h3>
                    {plan.badge ? (
                      <span className="rounded-full bg-accent px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-accent-foreground uppercase">
                        {plan.badge}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="font-display text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl">
                      {plan.priceINR}
                    </span>
                    <span className="text-sm font-medium text-muted">
                      {plan.billingCycle}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold tracking-wide text-accent">
                    {plan.effectiveRate}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    {plan.description}
                  </p>

                  <ul className="mt-6 flex flex-1 flex-col gap-3 border-t border-border pt-6">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm text-foreground/90"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={copy.plans.ctaHref}
                    className={`mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-md px-5 text-sm font-bold tracking-wider uppercase transition-opacity hover:opacity-90 ${
                      plan.featured
                        ? "bg-accent text-accent-foreground"
                        : "border border-border bg-surface text-foreground hover:border-accent/60 hover:text-accent"
                    }`}
                  >
                    {copy.plans.ctaLabel}
                  </a>
                </article>
              </ScrollReveal>
            ))}
          </div>

          <p className="mt-6 text-xs text-muted">{copy.plans.footnote}</p>
        </div>
      </section>
      ) : null}

      {includeTrainers ? (
        <section id="trainers" className="scroll-mt-20 bg-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <SectionHeader
              eyebrow={copy.trainers.eyebrow}
              title={copy.trainers.title}
              subtitle={copy.trainers.subtitle}
              badge={copy.trainers.sampleBadge}
            />
          </ScrollReveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {trainers.map((trainer, idx) => (
              <ScrollReveal key={trainer.id} delayMs={idx * 50}>
                <article className="gym-card flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface">
                  <div className="aspect-[6/7] w-full overflow-hidden border-b border-border bg-surface-elevated">
                    <img
                      src={trainer.image}
                      alt={trainer.imageAlt}
                      width={480}
                      height={560}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-muted">
                      <span>{trainer.certification}</span>
                      <span className="text-accent">{trainer.experience}</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground uppercase">
                      {trainer.name}
                    </h3>
                    <p className="text-sm text-muted">{trainer.role}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {trainer.specialties.map((specialty) => (
                        <span
                          key={specialty}
                          className="rounded border border-border bg-background/70 px-2 py-0.5 text-[11px] font-medium text-foreground/85"
                        >
                          {specialty}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
      ) : null}

      {includeGallery ? (
        <section
          id="gallery"
          className="scroll-mt-20 border-y border-border/70 bg-surface py-16 sm:py-24"
        >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <SectionHeader
              eyebrow={copy.gallery.eyebrow}
              title={copy.gallery.title}
              subtitle={copy.gallery.subtitle}
              badge={copy.gallery.sampleBadge}
            />
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {galleryItems.map((item, idx) => (
              <ScrollReveal
                key={item.id}
                delayMs={Math.min(idx * 40, 200)}
                className={item.aspect === "wide" ? "sm:col-span-2" : ""}
              >
                <figure className="gym-card group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-background">
                  <div
                    className={`w-full overflow-hidden bg-surface-elevated ${
                      item.aspect === "wide"
                        ? "aspect-[16/10] lg:aspect-auto lg:h-[300px]"
                        : "aspect-square lg:aspect-auto lg:h-[300px]"
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      width={item.aspect === "wide" ? 800 : 560}
                      height={item.aspect === "wide" ? 500 : 560}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <figcaption className="flex items-center justify-between gap-2 border-t border-border px-4 py-3">
                    <span className="font-display text-lg font-bold tracking-wide text-foreground uppercase">
                      {item.title}
                    </span>
                    <span className="text-[11px] font-semibold tracking-wider text-accent uppercase">
                      {item.zone}
                    </span>
                  </figcaption>
                </figure>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
      ) : null}

      {includeReviews ? (
        <section id="reviews" className="scroll-mt-20 bg-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <SectionHeader
              eyebrow={copy.reviews.eyebrow}
              title={copy.reviews.title}
              subtitle={copy.reviews.subtitle}
              badge={copy.reviews.sampleBadge}
            />
          </ScrollReveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {reviews.map((review, idx) => (
              <ScrollReveal key={review.id} delayMs={idx * 60}>
                <article className="gym-card flex h-full flex-col rounded-2xl border border-border bg-surface p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className="flex items-center gap-0.5 text-accent"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="rounded border border-border bg-background/80 px-2 py-0.5 text-[10px] font-bold tracking-[0.14em] text-muted uppercase">
                      {review.tag}
                    </span>
                  </div>

                  <blockquote className="mt-5 flex-1 text-sm leading-relaxed text-foreground/95 sm:text-base">
                    “{review.quote}”
                  </blockquote>

                  <div className="mt-6 border-t border-border pt-4">
                    <p className="font-display text-xl font-bold tracking-wide text-foreground uppercase">
                      {review.author}
                    </p>
                    <p className="text-xs text-muted">{review.role}</p>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>

          <p className="mt-6 text-xs text-muted">{copy.reviews.disclaimer}</p>
        </div>
      </section>
      ) : null}

      {/* 9. Free trial form (name, phone, preferred time) — static instant display, no forced animation */}
      <section
        id="free-trial"
        className="scroll-mt-20 border-y border-border/70 bg-surface py-16 sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="lg:col-span-6">
            <SectionHeader
              eyebrow={copy.freeTrial.eyebrow}
              title={copy.freeTrial.title}
              subtitle={copy.freeTrial.subtitle}
              badge={copy.freeTrial.demoTag}
            />

            <ul className="mt-8 flex flex-col gap-3.5">
              {copy.freeTrial.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-foreground/90 sm:text-base"
                >
                  <span className="accent-tint-bg accent-tint-border mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border">
                    <Check className="h-3.5 w-3.5 text-accent" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <FreeTrialForm />
          </div>
        </div>
      </section>

      {/* 10. Location, timings, contact — static instant display, no forced animation */}
      <section id="location" className="scroll-mt-20 bg-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={copy.location.eyebrow}
            title={copy.location.title}
            subtitle={copy.location.subtitle}
          />

          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="gym-card rounded-2xl border border-border bg-surface p-6">
                  <div className="flex items-center gap-2.5 text-accent">
                    <MapPin className="h-5 w-5" />
                    <h3 className="font-display text-2xl font-bold tracking-wide text-foreground uppercase">
                      {copy.location.addressHeading}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-foreground/90">
                    {contact.addressLine1}
                    <br />
                    {contact.addressLine2}
                  </p>
                  <p className="mt-2 text-xs text-muted">{contact.addressNote}</p>
                  <a
                    href={contact.mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-accent uppercase hover:underline"
                  >
                    {contact.mapLinkLabel}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="gym-card rounded-2xl border border-border bg-surface p-6">
                  <div className="flex items-center gap-2.5 text-accent">
                    <Clock className="h-5 w-5" />
                    <h3 className="font-display text-2xl font-bold tracking-wide text-foreground uppercase">
                      {copy.location.timingsHeading}
                    </h3>
                  </div>
                  <dl className="mt-3 flex flex-col gap-2.5 text-sm">
                    {timings.map((slot) => (
                      <div
                        key={slot.days}
                        className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2 last:border-b-0 last:pb-0"
                      >
                        <dt className="text-muted">{slot.days}</dt>
                        <dd className="font-semibold text-foreground">{slot.hours}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="gym-card rounded-2xl border border-border bg-surface p-6 sm:col-span-2">
                  <h3 className="font-display text-2xl font-bold tracking-wide text-foreground uppercase">
                    {copy.location.contactHeading}
                  </h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <a
                      href={contact.phoneHref}
                      className="flex min-h-12 items-center gap-2.5 rounded-lg border border-border bg-background/70 px-4 py-3 text-sm text-foreground transition-colors hover:border-accent/60"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-accent" />
                      <span className="font-medium">{contact.phoneDisplay}</span>
                    </a>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-12 items-center gap-2.5 rounded-lg border border-border bg-background/70 px-4 py-3 text-sm text-foreground transition-colors hover:border-accent/60"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0 text-accent" />
                      <span className="font-medium">
                        {copy.location.whatsappLabel}
                      </span>
                    </a>
                    <a
                      href={`mailto:${contact.email}`}
                      className="flex min-h-12 items-center gap-2.5 rounded-lg border border-border bg-background/70 px-4 py-3 text-sm text-foreground transition-colors hover:border-accent/60 sm:col-span-2"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-accent" />
                      <span className="break-all font-medium">{contact.email}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative flex h-full min-h-[260px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border bg-surface p-6 text-center">
                <div
                  aria-hidden="true"
                  className="gym-grid-bg pointer-events-none absolute inset-0 opacity-70"
                />
                <div className="relative z-10 flex max-w-xs flex-col items-center gap-3">
                  <span className="accent-tint-bg accent-tint-border rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-accent uppercase">
                    {copy.location.mapCardBadge}
                  </span>
                  <div className="accent-tint-bg accent-tint-border flex h-12 w-12 items-center justify-center rounded-full border">
                    <MapPin className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="font-display text-2xl font-bold tracking-wide text-foreground uppercase">
                    {copy.location.mapCardTitle}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted">
                    {copy.location.mapCardCaption}
                  </p>
                  <a
                    href={contact.mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-accent px-5 text-xs font-bold tracking-wider text-accent-foreground uppercase transition-opacity hover:opacity-90"
                  >
                    {contact.mapLinkLabel}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandLogo />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
                {copy.footer.description}
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-bold tracking-[0.2em] text-foreground uppercase">
                {copy.footer.quickLinksHeading}
              </h3>
              <ul className="mt-4 flex flex-col gap-2.5 text-sm text-muted">
                {gymConfig.nav.items.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="transition-colors hover:text-accent"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-bold tracking-[0.2em] text-foreground uppercase">
                {copy.footer.contactHeading}
              </h3>
              <ul className="mt-4 flex flex-col gap-2.5 text-sm text-muted">
                <li>
                  <a
                    href={contact.phoneHref}
                    className="transition-colors hover:text-accent"
                  >
                    {contact.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-accent"
                  >
                    WhatsApp: {contact.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    className="transition-colors hover:text-accent"
                  >
                    {contact.email}
                  </a>
                </li>
                <li className="text-xs">{contact.addressLine1}</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {gymConfig.name}.{" "}
              {copy.footer.copyrightSuffix}
            </p>
            <p>{copy.footer.demoNotice}</p>
          </div>
        </div>
      </footer>
    </>
  );
}
