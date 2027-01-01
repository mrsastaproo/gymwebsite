import {
  Check,
  Clock,
  Dumbbell,
  ExternalLink,
  Flame,
  HeartPulse,
  Mail,
  MapPin,
  Maximize2,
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

/** Works gracefully for any number of coaches (1, 2, 3, 4, 5, ...). */
function getCoachGridClass(count: number): string {
  if (count === 1) return "grid-cols-1 max-w-sm";
  if (count === 2) return "grid-cols-1 sm:grid-cols-2 max-w-3xl";
  if (count === 3) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";
}

export function KeyFactsAndFacilities() {
  const { copy } = gymConfig;

  return (
    <>
      {/* Quick Numbers — solid readable panel */}
      <section aria-labelledby="key-facts-heading" className="py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-border bg-surface p-5 sm:p-8">
            <ScrollReveal>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-bold tracking-[0.18em] text-accent uppercase">
                      {copy.keyFacts.eyebrow}
                    </span>
                    <span className="tape-label">{copy.keyFacts.sampleBadge}</span>
                  </div>
                  <h2
                    id="key-facts-heading"
                    className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground uppercase sm:text-4xl"
                  >
                    {copy.keyFacts.title}
                  </h2>
                </div>
                <p className="text-xs text-muted sm:text-right">
                  {copy.keyFacts.disclaimer}
                </p>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {keyFacts.map((fact) => (
                  <div
                    key={fact.id}
                    className="rounded-xl border border-border bg-surface-elevated p-5 sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-display text-5xl leading-none font-extrabold tracking-tight text-accent sm:text-6xl">
                        {fact.value}
                      </span>
                      <span className="rounded border border-border bg-background px-2 py-0.5 text-[10px] font-semibold tracking-wider text-muted uppercase">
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
        </div>
      </section>

      {/* All Equipment & Zones together in one solid panel */}
      <section
        id="facilities"
        className="scroll-mt-20 py-8 sm:py-12"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-border bg-surface p-5 sm:p-8 lg:p-10">
            <SectionHeader
              eyebrow={copy.facilities.eyebrow}
              title={copy.facilities.title}
              subtitle={copy.facilities.subtitle}
            />

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {facilities.map((facility) => (
                <article
                  key={facility.id}
                  className="gym-card flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface-elevated"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-background">
                    <img
                      src={facility.image}
                      alt={facility.imageAlt}
                      width={640}
                      height={400}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-bold tracking-[0.16em] text-accent uppercase">
                        {facility.category}
                      </span>
                      <span className="accent-tint-bg accent-tint-border flex h-8 w-8 items-center justify-center rounded-lg border">
                        <FacilityIcon name={facility.icon} />
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-foreground uppercase">
                      {facility.title}
                    </h3>
                    <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">
                      {facility.description}
                    </p>
                    <ul className="mt-3.5 flex flex-wrap gap-1.5">
                      {facility.features.map((feature) => (
                        <li
                          key={feature}
                          className="rounded border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground/90"
                        >
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>

            <p className="mt-5 text-xs text-muted">
              {copy.facilities.placeholderNotice}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

type PlansToFooterSectionsProps = {
  includePlans?: boolean;
  includeTrainers?: boolean;
  includeGallery?: boolean;
  includeReviews?: boolean;
  showSignOffLogo?: boolean;
  onOpenGallery?: (index: number) => void;
};

export function PlansToFooterSections({
  includePlans = true,
  includeTrainers = true,
  includeGallery = true,
  includeReviews = true,
  showSignOffLogo = true,
  onOpenGallery,
}: PlansToFooterSectionsProps) {
  const whatsappUrl = getWhatsAppUrl();
  const { copy, contact, timings } = gymConfig;

  return (
    <>
      {includePlans ? (
        <section id="plans" className="scroll-mt-20 py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-border bg-surface p-5 sm:p-8 lg:p-10">
              <SectionHeader
                eyebrow={copy.plans.eyebrow}
                title={copy.plans.title}
                subtitle={copy.plans.subtitle}
                badge="Sample prices"
              />

              <div className="mt-8 grid gap-5 lg:grid-cols-3">
                {membershipPlans.map((plan) => (
                  <article
                    key={plan.id}
                    className={`gym-card relative flex h-full flex-col rounded-xl border p-5 sm:p-7 ${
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
                        <span className="tape-label tape-label-accent shrink-0">
                          {plan.badge}
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="font-display text-5xl font-extrabold tracking-tight text-foreground">
                        {plan.priceINR}
                      </span>
                      <span className="text-sm font-medium text-muted">
                        {plan.billingCycle}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold tracking-wide text-accent">
                      {plan.effectiveRate}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      {plan.description}
                    </p>

                    <ul className="mt-5 flex flex-1 flex-col gap-2.5 border-t border-border pt-5">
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
                      className={`mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-md px-5 text-sm font-bold tracking-wider uppercase transition-opacity hover:opacity-90 ${
                        plan.featured
                          ? "bg-accent text-accent-foreground"
                          : "border border-border bg-surface text-foreground hover:border-accent"
                      }`}
                    >
                      {copy.plans.ctaLabel}
                    </a>
                  </article>
                ))}
              </div>

              <p className="mt-5 text-xs text-muted">{copy.plans.footnote}</p>
            </div>
          </div>
        </section>
      ) : null}

      {includeTrainers ? (
        <section id="trainers" className="scroll-mt-20 py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-border bg-surface p-5 sm:p-8 lg:p-10">
              <SectionHeader
                eyebrow={copy.trainers.eyebrow}
                title={copy.trainers.title}
                subtitle={copy.trainers.subtitle}
                badge={copy.trainers.sampleBadge}
              />

              <div
                className={`mt-8 grid gap-4 ${getCoachGridClass(trainers.length)}`}
              >
                {trainers.map((trainer) => (
                  <article
                    key={trainer.id}
                    className="gym-card flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface-elevated"
                  >
                    <div className="aspect-[6/7] w-full overflow-hidden border-b border-border bg-background">
                      <img
                        src={trainer.image}
                        alt={trainer.imageAlt}
                        width={480}
                        height={560}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-muted">
                        <span>{trainer.certification}</span>
                        <span className="text-accent">{trainer.experience}</span>
                      </div>
                      <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground uppercase">
                        {trainer.name}
                      </h3>
                      <p className="text-sm text-muted">{trainer.role}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {trainer.specialties.map((specialty) => (
                          <span
                            key={specialty}
                            className="rounded border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground/90"
                          >
                            {specialty}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {includeGallery ? (
        <section id="gallery" className="scroll-mt-20 py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-border bg-surface p-5 sm:p-8 lg:p-10">
              <SectionHeader
                eyebrow={copy.gallery.eyebrow}
                title={copy.gallery.title}
                subtitle={copy.gallery.subtitle}
                badge={copy.gallery.sampleBadge}
              />

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
                {galleryItems.map((item, idx) => (
                  <figure
                    key={item.id}
                    className={`gym-card group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface-elevated ${
                      idx < 2 ? "lg:col-span-3" : "lg:col-span-2"
                    } ${idx === 0 ? "sm:col-span-2 lg:col-span-3" : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenGallery?.(idx)}
                      disabled={!onOpenGallery}
                      aria-label={`View larger photo: ${item.title}`}
                      className={`relative w-full overflow-hidden bg-background text-left ${
                        onOpenGallery ? "cursor-pointer" : "cursor-default"
                      } aspect-[16/10] lg:aspect-auto lg:h-[235px]`}
                    >
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        width={item.aspect === "wide" ? 800 : 560}
                        height={item.aspect === "wide" ? 500 : 560}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      {onOpenGallery ? (
                        <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background/90 text-foreground transition-colors group-hover:border-accent group-hover:text-accent">
                          <Maximize2 className="h-3.5 w-3.5" />
                        </span>
                      ) : null}
                    </button>
                    <figcaption className="flex items-center justify-between gap-2 border-t border-border px-4 py-3">
                      <span className="font-display text-lg font-bold tracking-wide text-foreground uppercase">
                        {item.title}
                      </span>
                      <span className="text-[11px] font-semibold tracking-wider text-accent uppercase">
                        {item.zone}
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {includeReviews ? (
        <section id="reviews" className="scroll-mt-20 py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-border bg-surface p-5 sm:p-8 lg:p-10">
              <SectionHeader
                eyebrow={copy.reviews.eyebrow}
                title={copy.reviews.title}
                subtitle={copy.reviews.subtitle}
                badge={copy.reviews.sampleBadge}
              />

              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {reviews.map((review) => (
                  <article
                    key={review.id}
                    className="gym-card flex h-full flex-col rounded-xl border border-border bg-surface-elevated p-5 sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className="flex items-center gap-0.5 text-accent"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <span className="rounded border border-border bg-background px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-muted uppercase">
                        {review.tag}
                      </span>
                    </div>

                    <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground sm:text-base">
                      “{review.quote}”
                    </blockquote>

                    <div className="mt-5 border-t border-border pt-3.5">
                      <p className="font-display text-xl font-bold tracking-wide text-foreground uppercase">
                        {review.author}
                      </p>
                      <p className="text-xs text-muted">{review.role}</p>
                    </div>
                  </article>
                ))}
              </div>

              <p className="mt-5 text-xs text-muted">{copy.reviews.disclaimer}</p>
            </div>
          </div>
        </section>
      ) : null}

      {/* Simple brand sign-off before the free trial form */}
      {showSignOffLogo ? (
        <div className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-surface px-5 py-8 text-center">
            <BrandLogo />
            <p className="mt-1 text-xs font-semibold tracking-[0.2em] text-muted uppercase">
              {gymConfig.tagline} • {gymConfig.area}
            </p>
          </div>
        </div>
      ) : null}

      {/* Free trial form — solid, instant, zero animation */}
      <section
        id="free-trial"
        className="scroll-mt-20 border-t border-border bg-surface py-12 sm:py-16"
      >
        <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="lg:col-span-6">
            <SectionHeader
              eyebrow={copy.freeTrial.eyebrow}
              title={copy.freeTrial.title}
              subtitle={copy.freeTrial.subtitle}
              badge={copy.freeTrial.demoTag}
            />

            <ul className="mt-6 flex flex-col gap-3">
              {copy.freeTrial.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-foreground sm:text-base"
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

      {/* Address, Map, Opening Hours & Contact */}
      <section
        id="location"
        className="scroll-mt-20 border-t border-border bg-background py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={copy.location.eyebrow}
            title={copy.location.title}
            subtitle={copy.location.subtitle}
          />

          <div className="mt-8 grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-surface p-5 sm:p-6">
                  <div className="flex items-center gap-2 text-accent">
                    <MapPin className="h-5 w-5" />
                    <h3 className="font-display text-2xl font-bold tracking-wide text-foreground uppercase">
                      {copy.location.addressHeading}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-foreground">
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

                <div className="rounded-xl border border-border bg-surface p-5 sm:p-6">
                  <div className="flex items-center gap-2 text-accent">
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
                        <dd className="font-semibold text-foreground">
                          {slot.hours}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="rounded-xl border border-border bg-surface p-5 sm:col-span-2 sm:p-6">
                  <h3 className="font-display text-2xl font-bold tracking-wide text-foreground uppercase">
                    {copy.location.contactHeading}
                  </h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <a
                      href={contact.phoneHref}
                      className="flex min-h-12 items-center gap-2.5 rounded-lg border border-border bg-surface-elevated px-4 py-3 text-sm text-foreground transition-colors hover:border-accent"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-accent" />
                      <span className="font-medium">{contact.phoneDisplay}</span>
                    </a>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-12 items-center gap-2.5 rounded-lg border border-border bg-surface-elevated px-4 py-3 text-sm text-foreground transition-colors hover:border-accent"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0 text-accent" />
                      <span className="font-medium">
                        {copy.location.whatsappLabel}
                      </span>
                    </a>
                    <a
                      href={`mailto:${contact.email}`}
                      className="flex min-h-12 items-center gap-2.5 rounded-lg border border-border bg-surface-elevated px-4 py-3 text-sm text-foreground transition-colors hover:border-accent sm:col-span-2"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-accent" />
                      <span className="break-all font-medium">{contact.email}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative flex h-full min-h-[250px] flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-surface p-6 text-center">
                <div
                  aria-hidden="true"
                  className="gym-grid-bg pointer-events-none absolute inset-0 opacity-70"
                />
                <div className="relative z-10 flex max-w-xs flex-col items-center gap-3">
                  <span className="tape-label">{copy.location.mapCardBadge}</span>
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

      {/* Footer (extra bottom space on phones so sticky mobile bar never covers links) */}
      <footer className="border-t border-border bg-surface pb-24 md:pb-0">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandLogo />
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
                {copy.footer.description}
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-bold tracking-[0.18em] text-foreground uppercase">
                {copy.footer.quickLinksHeading}
              </h3>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-muted">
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
              <h3 className="text-xs font-bold tracking-[0.18em] text-foreground uppercase">
                {copy.footer.contactHeading}
              </h3>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-muted">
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
                <li className="text-xs">
                  {contact.addressLine1}, {contact.addressLine2}
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-2 border-t border-border pt-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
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
