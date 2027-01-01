"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Clock, IndianRupee, MapPin, MessageCircle } from "lucide-react";
import { gymConfig, getWhatsAppUrl } from "@/config/gym";
import {
  KeyFactsAndFacilities,
  PlansToFooterSections,
} from "./FlatHomeSections";
import { GalleryLightbox } from "./GalleryLightbox";
import { Header } from "./Header";
import { ChalkUnderline } from "./SectionHeader";

// Next.js 16 rule: ssr: false must live inside a Client Component.
const GymBackdropCanvas = dynamic(
  () =>
    import("./three/GymBackdropCanvas").then((mod) => mod.GymBackdropCanvas),
  { ssr: false }
);

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

/**
 * Information-first gym home page:
 * - Normal document flow with readable solid panels & short total scroll.
 * - Phones, reduced-motion, and no-WebGL users get pure HTML (zero 3D bundle loaded).
 * - Desktop gets a calm, brightly lit background 3D scene that rests while reading
 *   and moves only between sections.
 */
export function HomeExperience() {
  const { copy, timings, area } = gymConfig;
  const whatsappUrl = getWhatsAppUrl();

  const [enable3D, setEnable3D] = useState(false);
  const [backdropReady, setBackdropReady] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [inLowerStaticArea, setInLowerStaticArea] = useState(false);
  const [hideMobileBar, setHideMobileBar] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const progressRef = useRef(0);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  // Only enable the decorative 3D backdrop on desktop with WebGL & no reduced motion
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const isDesktop = window.innerWidth >= 768;
      if (isDesktop && !reduced && detectWebGLSupport()) {
        setEnable3D(true);
      }
    });

    const onResize = () => {
      if (window.innerWidth < 768) {
        setEnable3D(false);
      }
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Pause rendering when browser tab is hidden
  useEffect(() => {
    const onVis = () => setIsTabVisible(!document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Track normalized scroll progress across the top content (Hero -> Reviews)
  // and pause 3D completely once scrolled into the Free Trial / Location / Footer area.
  useEffect(() => {
    const updateScroll = () => {
      const formEl = document.getElementById("free-trial");
      const maxScroll = formEl
        ? Math.max(1, formEl.offsetTop - window.innerHeight * 0.4)
        : Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      const y = window.scrollY;
      progressRef.current = Math.max(0, Math.min(1, y / maxScroll));
      setInLowerStaticArea(formEl ? y >= formEl.offsetTop - 80 : false);
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll);
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  // Hide the sticky phone bottom bar while the Free Trial form is visible so it never covers inputs
  useEffect(() => {
    const formEl = document.getElementById("free-trial");
    if (!formEl || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      ([entry]) => setHideMobileBar(entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(formEl);
    return () => io.disconnect();
  }, []);

  const openLightbox = useCallback((idx: number) => {
    lastFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";
    setLightboxIdx(idx);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIdx(null);
    document.body.style.overflow = "";
    requestAnimationFrame(() => lastFocusRef.current?.focus());
  }, []);

  const handleBackdropReady = useCallback(() => setBackdropReady(true), []);
  const handleContextLost = useCallback(() => setEnable3D(false), []);

  return (
    <div id="top" className="relative min-h-screen bg-background text-foreground">
      {/* Desktop-only resting 3D background (zero WebGL on phones or reduced motion) */}
      {enable3D ? (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-500 ${
            backdropReady ? "opacity-100" : "opacity-0"
          }`}
        >
          <GymBackdropCanvas
            progressRef={progressRef}
            isVisible={isTabVisible && !inLowerStaticArea && lightboxIdx === null}
            onReady={handleBackdropReady}
            onContextLost={handleContextLost}
          />
          {/* Subtle warm left vignette so text panel pops while the lit gym shines clearly on the right */}
          <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-background/16 to-transparent" />
        </div>
      ) : null}

      <div className="relative z-10">
        <Header />

        <main>
          {/* HERO: clearly states gym name, area, clear weekend timings, honest price & CTA in < 3s */}
          <section className="relative border-b border-border/80">
            {!enable3D ? (
              <>
                <div
                  aria-hidden="true"
                  className="gym-accent-glow pointer-events-none absolute inset-0"
                />
                <div
                  aria-hidden="true"
                  className="gym-grid-bg pointer-events-none absolute inset-0 opacity-50"
                />
              </>
            ) : null}

            <div className="relative mx-auto flex min-h-[70vh] max-w-7xl flex-col justify-center px-4 py-6 pb-20 sm:px-6 sm:py-12 sm:pb-12 lg:min-h-[82vh] lg:px-8">
              <div className="max-w-xl rounded-2xl border border-border bg-surface/96 p-4 shadow-2xl sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tape-label">Sample preview</span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                    <MapPin className="h-3.5 w-3.5" />
                    {area}
                  </span>
                </div>

                <h1 className="mt-3 font-display text-5xl leading-[0.94] font-extrabold tracking-tight text-foreground uppercase sm:mt-4 sm:text-7xl">
                  {copy.hero.headlineLine1} {copy.hero.headlineLine2}{" "}
                  <span className="text-accent">{copy.hero.headlineAccent}</span>
                </h1>
                <ChalkUnderline className="mt-1 w-32 sm:mt-1.5 sm:w-48" />

                <p className="mt-3 text-sm leading-relaxed text-foreground/90 sm:mt-4 sm:text-base">
                  {copy.hero.description}
                </p>

                {/* Honest price & explicit weekday + weekend timings */}
                <div className="mt-4 grid gap-3 rounded-xl border border-border bg-surface-elevated p-3.5 sm:mt-5 sm:grid-cols-2 sm:p-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-accent uppercase">
                      <IndianRupee className="h-3.5 w-3.5" />
                      Membership Price
                    </div>
                    <p className="mt-1 font-display text-3xl leading-none font-extrabold text-foreground">
                      {copy.hero.pricePrimary}
                    </p>
                    <p className="mt-1 text-xs font-medium text-muted">
                      {copy.hero.priceSecondary}
                    </p>
                  </div>

                  <div className="border-t border-border pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-accent uppercase">
                      <Clock className="h-3.5 w-3.5" />
                      Open Every Day
                    </div>
                    <ul className="mt-1.5 flex flex-col gap-1 text-xs text-foreground">
                      {timings.map((slot) => (
                        <li
                          key={slot.days}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="text-muted">{slot.days}</span>
                          <span className="font-semibold">{slot.hours}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Clear primary & secondary CTAs */}
                <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
                  <a
                    href={copy.hero.primaryCtaHref}
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-bold tracking-wider text-accent-foreground uppercase transition-opacity hover:opacity-90"
                  >
                    {copy.hero.primaryCta}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md border border-border bg-background px-5 text-sm font-bold tracking-wider text-foreground uppercase transition-colors hover:border-accent hover:text-accent"
                  >
                    <MessageCircle className="h-4 w-4 text-accent" />
                    {copy.hero.secondaryCta}
                  </a>
                </div>

                <p className="mt-3 text-xs text-muted">{copy.hero.metaNote}</p>
              </div>
            </div>
          </section>

          <KeyFactsAndFacilities />
          <PlansToFooterSections
            showSignOffLogo
            onOpenGallery={openLightbox}
          />
        </main>
      </div>

      {/* Phone-only easy-reach bottom bar — hides automatically while the trial form is visible */}
      <div
        aria-label="Quick actions"
        className={`fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-surface px-3 py-2.5 shadow-[0_-6px_24px_rgba(0,0,0,0.45)] transition-transform duration-200 md:hidden ${
          hideMobileBar || lightboxIdx !== null
            ? "pointer-events-none translate-y-full"
            : "translate-y-0"
        }`}
      >
        <div className="mx-auto flex max-w-md items-center gap-2.5">
          <a
            href={copy.hero.primaryCtaHref}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-md bg-accent px-3 text-xs font-bold tracking-wider text-accent-foreground uppercase"
          >
            {copy.hero.primaryCta}
            <ArrowRight className="h-3.5 w-3.5" />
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
        onClose={closeLightbox}
      />
    </div>
  );
}
