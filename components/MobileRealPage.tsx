"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from "lucide-react";
import { gymConfig, getWhatsAppUrl } from "@/config/gym";
import {
  facilities,
  keyFacts,
  membershipPlans,
  reviews,
  trainers,
  type GalleryItem,
} from "@/data/sample";
import { BrandLogo } from "./BrandLogo";
import { FreeTrialForm } from "./FreeTrialForm";
import { GalleryLightbox } from "./GalleryLightbox";
import { Header } from "./Header";

// Real commercially licensed Wikimedia Commons photos (see CREDITS.md)
const FACILITY_REAL_PHOTOS: Record<string, string> = {
  "strength-floor": "/media/strength-racks.jpg",
  "cardio-deck": "/media/cardio-treadmills.jpg",
  "functional-turf": "/media/turf-kettlebells.jpg",
  "pt-studio": "/media/pt-dumbbell.jpg",
  "recovery-zone": "/media/recovery-prep.jpg",
  "locker-suites": "/media/lockers-steel.jpg",
};

const MOBILE_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "m-gal-1",
    title: "Deadlift Platform",
    zone: "Floor",
    aspect: "wide",
    image: "/media/hero-deadlift.jpg",
    imageAlt: "Sample photo: chalked hand gripping loaded barbell on gym floor",
  },
  {
    id: "m-gal-2",
    title: "Power Racks",
    zone: "Strength",
    aspect: "wide",
    image: "/media/strength-racks.jpg",
    imageAlt: "Sample photo: row of steel squat and power racks",
  },
  {
    id: "m-gal-3",
    title: "Adjustable Dumbbells",
    zone: "Weights",
    aspect: "wide",
    image: "/media/gallery-dumbbells.jpg",
    imageAlt: "Sample photo: adjustable cast-iron dumbbells and weight plates",
  },
  {
    id: "m-gal-4",
    title: "Cast-Iron Kettlebells",
    zone: "Turf",
    aspect: "wide",
    image: "/media/turf-kettlebells.jpg",
    imageAlt: "Sample photo: raw cast-iron kettlebells in warm sunlight",
  },
  {
    id: "m-gal-5",
    title: "Cardio Row",
    zone: "Cardio",
    aspect: "wide",
    image: "/media/cardio-treadmills.jpg",
    imageAlt: "Sample photo: row of modern treadmills beside bright windows",
  },
  {
    id: "m-gal-6",
    title: "Olympic Collars",
    zone: "Detail",
    aspect: "wide",
    image: "/media/gallery-collars.jpg",
    imageAlt: "Sample photo: Olympic barbell collars arranged on rubber gym flooring",
  },
  {
    id: "m-gal-7",
    title: "Foundry Kettlebell",
    zone: "Iron",
    aspect: "wide",
    image: "/media/gallery-kettlebell-forge.jpg",
    imageAlt: "Sample photo: cast-iron kettlebell detail in warm workshop light",
  },
  {
    id: "m-gal-8",
    title: "Steel Lockers",
    zone: "Lockers",
    aspect: "wide",
    image: "/media/lockers-steel.jpg",
    imageAlt: "Sample photo: industrial steel lockers against concrete block wall",
  },
];

function CountUpStat({
  value,
  label,
  note,
}: {
  value: string;
  label: string;
  note: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const match = value.match(/^([\d,]+)(.*)$/);
    if (!match) return;
    const target = Number(match[1].replace(/,/g, ""));
    const suffix = match[2] || "";
    const useComma = match[1].includes(",");

    let started = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        const start = performance.now();
        const dur = 750;
        const step = (now: number) => {
          const u = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - u, 3);
          const n = Math.round(target * eased);
          setDisplay(`${useComma ? n.toLocaleString("en-IN") : n}${suffix}`);
          if (u < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value]);

  return (
    <div
      ref={ref}
      className="rough-card border border-border bg-surface px-3 py-4 text-center"
    >
      <dd className="font-display text-4xl leading-none font-extrabold text-accent">
        {display}
      </dd>
      <dt className="mt-1.5 text-xs font-semibold tracking-wide text-foreground uppercase">
        {label}
      </dt>
      <span className="mt-0.5 block font-hand text-sm text-muted">{note}</span>
    </div>
  );
}

/**
 * Scroll-linked slight image zoom (native passive scroll listener, zero Lenis/spring).
 */
function ZoomPhoto({
  src,
  alt,
  aspectClass = "aspect-[4/3]",
}: {
  src: string;
  alt: string;
  aspectClass?: string;
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = img.getBoundingClientRect();
      const vh = window.innerHeight || 740;
      if (rect.bottom < -120 || rect.top > vh + 120) return;
      const t = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      const scale = 1 + t * 0.09;
      img.style.transform = `scale(${scale.toFixed(3)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className={`w-full overflow-hidden bg-surface-elevated ${aspectClass}`}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-150 ease-out will-change-transform"
      />
    </div>
  );
}

/**
 * Mobile-only (< 768px) real-photo experience:
 * - Zero WebGL, zero Three.js, zero Lenis, zero elastic spring
 * - Native touch scrolling with lightweight CSS/transform wow moments
 * - Desktop (>= 768px) remains 100% unchanged
 */
export function MobileRealPage() {
  const { copy, contact, timings } = gymConfig;
  const whatsappUrl = getWhatsAppUrl();

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [hideStickyBar, setHideStickyBar] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const heroBgRef = useRef<HTMLImageElement | null>(null);

  // Trigger lightweight slide-in reveals for headlines & photo cards
  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>(".mobile-slide-in");
    if (!nodes.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14 }
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  // Slight native-scroll parallax on hero backdrop photo
  useEffect(() => {
    const img = heroBgRef.current;
    if (!img) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = Math.min(window.scrollY, 800);
        img.style.transform = `translate3d(0, ${(y * 0.22).toFixed(1)}px, 0)`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Hide sticky bottom bar when Free Trial form is on screen so inputs stay clear
  useEffect(() => {
    const el = document.getElementById("free-trial");
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => setHideStickyBar(entry.isIntersecting),
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div id="top" className="min-h-screen bg-background pb-20 text-foreground">
      <Header />

      <main>
        {/* HERO: Bright real barbell photo + CSS steel shutter slam + stamped headline */}
        <section className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-end overflow-hidden border-b border-border bg-background">
          {/* Slow-zoom hero photograph (Public domain) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              ref={heroBgRef}
              src="/media/hero-deadlift.jpg"
              alt=""
              className="mobile-hero-zoom h-full w-full object-cover object-center brightness-105 contrast-105"
            />
            {/* Clean bottom contrast scrim only behind text — no fog or faded wash */}
            <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#141210] via-[#141210]/85 to-transparent" />
            <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#141210]/70 to-transparent" />
          </div>

          {/* Lightweight pure-CSS steel shutter slams up once with a small bounce */}
          <div
            aria-hidden="true"
            className="mobile-shutter pointer-events-none absolute inset-0 z-30 flex flex-col justify-end"
          >
            <div className="h-3 w-full bg-accent" />
          </div>

          {/* Hero foreground text & clear gym pricing */}
          <div className="relative z-10 px-4 pb-8 pt-16">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tape-label font-hand text-base leading-none font-semibold">
                Sample media
              </span>
              <span className="rounded bg-background/90 px-2.5 py-1 text-xs font-bold tracking-wider text-accent uppercase">
                Open 5:30 AM – 10:30 PM
              </span>
            </div>

            <div className="mobile-stamp mt-4">
              <p className="text-xs font-bold tracking-[0.22em] text-accent uppercase">
                {gymConfig.name}
              </p>
              <h1 className="mt-1 font-display text-[3.4rem] leading-[0.88] font-extrabold tracking-tight text-foreground uppercase">
                BUILT FOR
                <br />
                SERIOUS
                <br />
                <span className="chalk-underline text-accent">STRENGTH.</span>
              </h1>
            </div>

            {/* Clear hero price: Monthly ₹2,499 + small annual per-month price */}
            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-l-4 border-accent pl-3">
              <span className="font-display text-3xl leading-none font-extrabold text-foreground uppercase">
                Monthly ₹2,499
              </span>
              <span className="text-xs font-medium text-muted">
                ≈ ₹1,833/mo on annual plan
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href="#free-trial"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-bold tracking-wider text-accent-foreground uppercase"
              >
                Try One Day Free
                <ArrowRight className="h-4 w-4" />
              </a>
              <p className="text-xs text-muted">
                {contact.addressLine2} • Zero obligation demo visit
              </p>
            </div>
          </div>
        </section>

        {/* Moving bold CSS marquee */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-b border-border bg-accent py-2.5 text-accent-foreground"
        >
          <div className="mobile-marquee-track font-display text-2xl font-extrabold tracking-wider uppercase">
            <span className="px-4">LIFT • SWEAT • REPEAT •</span>
            <span className="px-4">LIFT • SWEAT • REPEAT •</span>
            <span className="px-4">LIFT • SWEAT • REPEAT •</span>
            <span className="px-4">LIFT • SWEAT • REPEAT •</span>
          </div>
        </div>

        {/* Key Facts with count-up numbers */}
        <section aria-labelledby="mobile-facts" className="border-b border-border bg-surface/60 px-4 py-10">
          <div className="mobile-slide-in">
            <span className="font-hand text-lg text-accent">At a glance</span>
            <h2
              id="mobile-facts"
              className="chalk-underline mt-0.5 block font-display text-4xl leading-none font-extrabold tracking-tight text-foreground uppercase"
            >
              Numbers That Count
            </h2>
          </div>

          <dl className="mt-6 grid grid-cols-3 gap-2.5">
            {keyFacts.map((fact) => (
              <CountUpStat
                key={fact.id}
                value={fact.value}
                label={fact.label}
                note={fact.note}
              />
            ))}
          </dl>
        </section>

        {/* EQUIPMENT / FACILITIES: Full-width bright real photos with scroll zoom */}
        <section id="facilities" className="scroll-mt-16 px-4 py-12">
          <div className="mobile-slide-in">
            <span className="tape-label font-hand text-base leading-none font-semibold">
              Sample media
            </span>
            <h2 className="chalk-underline mt-3 block font-display text-4xl leading-none font-extrabold tracking-tight text-foreground uppercase">
              Equipment &amp; Spaces
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              Bright, clean zones built for progressive strength, conditioning, and recovery.
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-6">
            {facilities.map((facility) => {
              const photo = FACILITY_REAL_PHOTOS[facility.id] ?? "/media/strength-racks.jpg";
              return (
                <article
                  key={facility.id}
                  className="mobile-slide-in rough-card overflow-hidden border border-border bg-surface"
                >
                  <div className="relative">
                    <ZoomPhoto src={photo} alt={`${facility.title} (sample photo)`} aspectClass="aspect-[4/3]" />
                    <span className="absolute left-3 top-3 rounded bg-background/90 px-2 py-0.5 text-xs font-bold tracking-wider text-accent uppercase">
                      {facility.category}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-3xl leading-none font-extrabold tracking-tight text-foreground uppercase">
                      {facility.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-foreground/90">
                      {facility.description}
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {facility.features.map((f) => (
                        <li
                          key={f}
                          className="rounded border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground"
                        >
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* PLANS: Stacking sticky cards as you swipe up */}
        <section
          id="plans"
          className="scroll-mt-16 border-y border-border bg-surface px-4 py-12"
        >
          <div className="mobile-slide-in">
            <span className="font-hand text-lg text-accent">Simple pricing in ₹</span>
            <h2 className="chalk-underline mt-0.5 block font-display text-4xl leading-none font-extrabold tracking-tight text-foreground uppercase">
              Membership Plans
            </h2>
            <p className="mt-2.5 text-sm text-muted">
              Swipe up to stack each plan. All prices are sample data.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-5 pb-4">
            {membershipPlans.map((plan, idx) => (
              <article
                key={plan.id}
                style={{ top: `${74 + idx * 14}px`, zIndex: 10 + idx }}
                className={`sticky rough-card border p-5 shadow-[0_-8px_24px_rgba(0,0,0,0.45)] ${
                  plan.featured
                    ? "border-accent bg-surface-elevated"
                    : "border-border bg-background"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold tracking-[0.18em] text-accent uppercase">
                      0{idx + 1} / 03
                    </span>
                    <h3 className="mt-0.5 font-display text-3xl leading-none font-extrabold tracking-tight text-foreground uppercase">
                      {plan.name}
                    </h3>
                  </div>
                  {plan.badge ? (
                    <span className="tape-label font-hand text-sm leading-none font-bold text-accent">
                      {plan.badge}
                    </span>
                  ) : null}
                </div>

                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-display text-5xl leading-none font-extrabold text-foreground">
                    {plan.priceINR}
                  </span>
                  <span className="text-sm text-muted">{plan.billingCycle}</span>
                </div>
                <p className="mt-1 text-xs font-bold text-accent">{plan.effectiveRate}</p>

                <ul className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href="#free-trial"
                  className={`mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-md px-4 text-sm font-bold tracking-wider uppercase ${
                    plan.featured
                      ? "bg-accent text-accent-foreground"
                      : "border border-border bg-surface text-foreground"
                  }`}
                >
                  Try One Day Free
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* COACHES: Keep illustrated silhouettes (no real identifiable people!) */}
        <section id="trainers" className="scroll-mt-16 px-4 py-12">
          <div className="mobile-slide-in">
            <span className="tape-label font-hand text-base leading-none font-semibold">
              Sample silhouettes
            </span>
            <h2 className="chalk-underline mt-3 block font-display text-4xl leading-none font-extrabold tracking-tight text-foreground uppercase">
              Coaching Team
            </h2>
            <p className="mt-2.5 text-sm text-muted">
              {trainers.length} fictional coaches shown with placeholder silhouettes.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4">
            {trainers.map((trainer) => (
              <article
                key={trainer.id}
                className="mobile-slide-in rough-card flex items-center gap-3.5 border border-border bg-surface p-3.5"
              >
                <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-elevated">
                  <img
                    src={trainer.image}
                    alt={trainer.imageAlt}
                    width={480}
                    height={560}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-semibold text-muted">
                    <span>{trainer.certification}</span>
                    <span className="text-accent">{trainer.experience}</span>
                  </div>
                  <h3 className="mt-0.5 font-display text-2xl leading-tight font-extrabold text-foreground uppercase">
                    {trainer.name}
                  </h3>
                  <p className="text-sm text-muted">{trainer.role}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {trainer.specialties.map((s) => (
                      <span
                        key={s}
                        className="rounded border border-border bg-background px-2 py-0.5 text-xs text-foreground"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SWIPEABLE GALLERY: Real sharp photos + tap to enlarge */}
        <section
          id="gallery"
          className="scroll-mt-16 border-y border-border bg-surface py-12"
        >
          <div className="mobile-slide-in px-4">
            <span className="tape-label font-hand text-base leading-none font-semibold">
              Sample media • Swipe
            </span>
            <h2 className="chalk-underline mt-3 block font-display text-4xl leading-none font-extrabold tracking-tight text-foreground uppercase">
              Inside the Club
            </h2>
            <p className="mt-2.5 text-sm text-muted">
              Swipe sideways through the photos or tap any photo to view large.
            </p>
          </div>

          <div
            onScroll={(e) => {
              const el = e.currentTarget;
              const slideW = Math.max(1, el.clientWidth * 0.86);
              setActiveSlide(
                Math.min(
                  MOBILE_GALLERY_ITEMS.length - 1,
                  Math.max(0, Math.round(el.scrollLeft / slideW))
                )
              );
            }}
            className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2"
          >
            {MOBILE_GALLERY_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="rough-card w-[86%] shrink-0 snap-center overflow-hidden border border-border bg-background text-left"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-surface-elevated">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 px-3.5 py-3">
                  <div>
                    <span className="text-xs font-bold tracking-wider text-accent uppercase">
                      {item.zone} • {idx + 1} / {MOBILE_GALLERY_ITEMS.length}
                    </span>
                    <p className="font-display text-2xl leading-none font-bold text-foreground uppercase">
                      {item.title}
                    </p>
                  </div>
                  <span className="font-hand text-sm text-muted">Tap to view</span>
                </div>
              </button>
            ))}
          </div>

          {/* Slim slide indicator dots */}
          <div className="mt-4 flex items-center justify-center gap-1.5" aria-hidden="true">
            {MOBILE_GALLERY_ITEMS.map((item, idx) => (
              <span
                key={item.id}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeSlide ? "w-6 bg-accent" : "w-1.5 bg-border"
                }`}
              />
            ))}
          </div>
        </section>

        {/* REVIEWS: Normal crisp cards */}
        <section id="reviews" className="scroll-mt-16 px-4 py-12">
          <div className="mobile-slide-in">
            <span className="tape-label font-hand text-base leading-none font-semibold">
              Sample reviews
            </span>
            <h2 className="chalk-underline mt-3 block font-display text-4xl leading-none font-extrabold tracking-tight text-foreground uppercase">
              Member Stories
            </h2>
          </div>

          <div className="mt-6 flex flex-col gap-4">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="mobile-slide-in rough-card border border-border bg-surface p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-0.5 text-accent"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <span className="font-hand text-sm text-muted">{review.tag}</span>
                </div>
                <blockquote className="mt-3 text-base leading-relaxed text-foreground">
                  “{review.quote}”
                </blockquote>
                <div className="mt-4 border-t border-border pt-3">
                  <p className="font-display text-xl font-bold text-foreground uppercase">
                    {review.author}
                  </p>
                  <p className="text-xs text-muted">{review.role}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Free Trial Form */}
        <section
          id="free-trial"
          className="scroll-mt-16 border-y border-border bg-surface px-4 py-12"
        >
          <span className="tape-label font-hand text-base leading-none font-semibold">
            Demo form only
          </span>
          <h2 className="chalk-underline mt-3 block font-display text-4xl leading-none font-extrabold tracking-tight text-foreground uppercase">
            Try One Day Free
          </h2>
          <p className="mt-2.5 text-sm text-muted">
            {copy.freeTrial.subtitle}
          </p>
          <div className="mt-6">
            <FreeTrialForm />
          </div>
        </section>

        {/* Location, Timings & Contact */}
        <section id="location" className="scroll-mt-16 px-4 py-12">
          <h2 className="chalk-underline block font-display text-4xl leading-none font-extrabold tracking-tight text-foreground uppercase">
            Visit Us
          </h2>

          <div className="mt-6 flex flex-col gap-4">
            <div className="rough-card border border-border bg-surface p-5">
              <div className="flex items-center gap-2 text-accent">
                <MapPin className="h-5 w-5" />
                <h3 className="font-display text-2xl font-bold text-foreground uppercase">
                  Address
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-foreground">
                {contact.addressLine1}
                <br />
                {contact.addressLine2}
              </p>
              <a
                href={contact.mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-accent uppercase"
              >
                {contact.mapLinkLabel}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="rough-card border border-border bg-surface p-5">
              <div className="flex items-center gap-2 text-accent">
                <Clock className="h-5 w-5" />
                <h3 className="font-display text-2xl font-bold text-foreground uppercase">
                  Timings
                </h3>
              </div>
              <dl className="mt-3 flex flex-col gap-2 text-sm">
                {timings.map((slot) => (
                  <div
                    key={slot.days}
                    className="flex items-center justify-between gap-2 border-b border-border/70 pb-2 last:border-b-0 last:pb-0"
                  >
                    <dt className="text-muted">{slot.days}</dt>
                    <dd className="font-semibold text-foreground">{slot.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rough-card flex flex-col gap-2.5 border border-border bg-surface p-5">
              <a
                href={contact.phoneHref}
                className="flex min-h-11 items-center gap-2.5 rounded-md border border-border bg-background px-3.5 text-sm font-medium text-foreground"
              >
                <Phone className="h-4 w-4 text-accent" />
                {contact.phoneDisplay}
              </a>
              <a
                href={`mailto:${contact.email}`}
                className="flex min-h-11 items-center gap-2.5 rounded-md border border-border bg-background px-3.5 text-sm font-medium text-foreground"
              >
                <Mail className="h-4 w-4 text-accent" />
                <span className="break-all">{contact.email}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with required CC BY / CC BY-SA photo credits */}
      <footer className="border-t border-border bg-surface px-4 py-8 text-xs text-muted">
        <BrandLogo />
        <p className="mt-3 leading-relaxed">
          Sample photos sourced from Wikimedia Commons under Public Domain, CC0, CC BY 2.0, and CC BY-SA 4.0 licences. Credits: U.S. Air Force (Staff Sgt. Kirby Turbak, A1C Jordan Lazaro), Erik Drost, GhoziSeptiandri, OKFoundryCompany, Nenad Stojkovic, Jan Laugesen fotofyn, Singlespeedfahrer, Eamonn Leaver. Full links &amp; licence details in <code className="text-foreground">CREDITS.md</code>.
        </p>
        <p className="mt-3">
          © {new Date().getFullYear()} {gymConfig.name}. Template demo only.
        </p>
      </footer>

      {/* Sticky Bottom Bar: Try One Day Free + WhatsApp */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-surface px-3 py-2.5 transition-transform duration-200 md:hidden ${
          hideStickyBar || lightboxIdx !== null
            ? "pointer-events-none translate-y-full"
            : "translate-y-0"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <a
            href="#free-trial"
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-md bg-accent px-3 text-xs font-bold tracking-wider text-accent-foreground uppercase"
          >
            Try One Day Free
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-border bg-background px-4 text-xs font-bold tracking-wider text-foreground uppercase"
          >
            <MessageCircle className="h-4 w-4 text-accent" />
            WhatsApp
          </a>
        </div>
      </div>

      <GalleryLightbox
        activeIndex={lightboxIdx}
        onChangeIndex={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
        items={MOBILE_GALLERY_ITEMS}
        badgeLabel="SAMPLE MEDIA"
      />
    </div>
  );
}
