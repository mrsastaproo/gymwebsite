"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, Loader2, MessageCircle } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { gymConfig, getWhatsAppUrl } from "@/config/gym";
import { facilities } from "@/data/sample";
import { FlatHomePage } from "./FlatHomePage";
import { PlansToFooterSections } from "./FlatHomeSections";
import { Header } from "./Header";
import { ScrollSvgDecor } from "./ScrollSvgDecor";

// Next.js 16 rule: ssr: false must live inside a Client Component.
const IronUndergroundCanvas = dynamic(
  () =>
    import("./three/IronUndergroundCanvas").then(
      (mod) => mod.IronUndergroundCanvas
    ),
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

export function JourneyExperience() {
  const { copy } = gymConfig;
  const whatsappUrl = getWhatsAppUrl();

  const [mode, setMode] = useState<"checking" | "3d" | "flat">("checking");
  const [isMobile, setIsMobile] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [inJourneyView, setInJourneyView] = useState(true);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const fixedStageRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const heroOverlayRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const scene2HeaderRef = useRef<HTMLDivElement | null>(null);
  const facilityWrapRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Detect reduced motion, WebGL capability, and mobile quality tier on mount.
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const mobile =
        window.innerWidth < 768 ||
        window.matchMedia("(pointer: coarse)").matches;
      setIsMobile(mobile);

      if (reducedMotion || !detectWebGLSupport()) {
        setMode("flat");
        return;
      }

      setMode("3d");
    });

    return () => cancelAnimationFrame(rafId);
  }, []);

  // Pause rendering and Lenis smoothly when tab is hidden
  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(!document.hidden);
    };
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Wire Lenis + GSAP ScrollTrigger once 3D mode is active
  useEffect(() => {
    if (mode !== "3d") return;
    const track = trackRef.current;
    if (!track) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tickerFn = (time: number) => {
      if (!document.hidden) {
        lenis.raf(time * 1000);
      }
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const applyOverlays = (p: number) => {
      // Hero HTML stays sharp at p=0 and fades smoothly out as shutter opens
      if (heroOverlayRef.current) {
        const heroOpacity = Math.max(0, 1 - p / 0.24);
        heroOverlayRef.current.style.opacity = `${heroOpacity}`;
        heroOverlayRef.current.style.transform = `translate3d(0, ${-p * 120}px, 0)`;
        heroOverlayRef.current.style.pointerEvents =
          heroOpacity > 0.2 ? "auto" : "none";
      }

      if (scrollCueRef.current) {
        const cueOpacity = Math.max(0, 1 - p / 0.14);
        scrollCueRef.current.style.opacity = `${cueOpacity}`;
      }

      // Scene 2 heading appears as camera clears the shutter (~0.36 -> 0.50)
      if (scene2HeaderRef.current) {
        const enter = Math.max(0, Math.min(1, (p - 0.36) / 0.14));
        const exit = Math.max(0, Math.min(1, (1.0 - p) / 0.06));
        const op = Math.min(enter, exit);
        scene2HeaderRef.current.style.opacity = `${op}`;
        scene2HeaderRef.current.style.transform = `translate3d(0, ${(1 - enter) * 18}px, 0)`;
      }

      // Facility callouts appear staggered beside the falling/stacked weights
      if (facilityWrapRef.current) {
        const enter = Math.max(0, Math.min(1, (p - 0.50) / 0.18));
        facilityWrapRef.current.style.opacity = `${enter}`;
        facilityWrapRef.current.style.transform = `translate3d(0, ${(1 - enter) * 20}px, 0)`;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }
    };

    applyOverlays(0);

    const st = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        progressRef.current = self.progress;
        applyOverlays(self.progress);
        const stillInJourney = self.progress < 0.998;
        setInJourneyView((prev) =>
          prev === stillInJourney ? prev : stillInJourney
        );
        if (fixedStageRef.current) {
          fixedStageRef.current.style.opacity =
            self.progress > 0.97 ? `${Math.max(0, (1 - self.progress) / 0.03)}` : "1";
        }
      },
    });

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      st.kill();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [mode]);

  const handleSkipToPlans = useCallback(() => {
    const target = document.getElementById("plans");
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -64, duration: 1.0 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleContextLost = useCallback(() => {
    setMode("flat");
  }, []);

  const handleReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  // Flat fallback for reduced motion or no WebGL / context lost
  if (mode === "flat") {
    return <FlatHomePage notice={copy.hero.journey.reducedMotionNote} />;
  }

  return (
    <div id="top" className="relative min-h-screen bg-background text-foreground">
      <Header />

      {/* Top thin scroll progress bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-16 z-40 h-[2px] bg-white/5 sm:top-18"
      >
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-accent"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Skip to plans + small 3D loading badge pinned safely below header */}
      <div
        className={`pointer-events-none fixed left-0 right-0 top-20 z-40 mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 transition-opacity duration-200 sm:top-22 sm:px-6 lg:px-8 ${
          inJourneyView ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="pointer-events-auto flex items-center gap-2">
          <span className="rounded-full border border-border/80 bg-background/75 px-2.5 py-1 text-[10px] font-bold tracking-[0.18em] text-accent uppercase backdrop-blur-md">
            {copy.hero.journey.themeLabel}
          </span>
          {mode === "3d" && !sceneReady ? (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-2.5 py-1 text-[10px] font-semibold text-muted backdrop-blur-md"
            >
              <Loader2 className="h-3 w-3 animate-spin text-accent" />
              {copy.hero.journey.loading3D}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleSkipToPlans}
          className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-background/85 px-3.5 text-[11px] font-bold tracking-wider text-foreground uppercase backdrop-blur-md transition-colors hover:border-accent hover:text-accent ${
            inJourneyView ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          {copy.hero.journey.skipToPlans}
          <ArrowDown className="h-3.5 w-3.5 text-accent" />
        </button>
      </div>

      {/* Single fixed full-screen 3D viewport behind the scroll track */}
      <div
        ref={fixedStageRef}
        className={`fixed inset-0 z-0 overflow-hidden bg-[#070807] ${
          inJourneyView ? "visible" : "invisible"
        }`}
      >
        {/* Subtle instant CSS gradient backdrop visible BEFORE WebGL loads */}
        <div
          aria-hidden="true"
          className="gym-grid-bg pointer-events-none absolute inset-0 opacity-45"
        />
        <div
          aria-hidden="true"
          className="gym-accent-glow pointer-events-none absolute inset-0 opacity-85"
        />

        {/* Single fixed WebGL canvas (lazy-loaded client-side, ZERO Rapier bytes) */}
        {mode === "3d" ? (
          <div
            className={`absolute inset-0 transition-opacity duration-500 ${
              sceneReady ? "opacity-100" : "opacity-0"
            }`}
          >
            <IronUndergroundCanvas
              progressRef={progressRef}
              isMobile={isMobile}
              isVisible={isTabVisible && inJourneyView}
              onReady={handleReady}
              onContextLost={handleContextLost}
            />
          </div>
        ) : null}

        {/* Scroll-drawn SVG hanging chains + bottom heartbeat line */}
        <ScrollSvgDecor
          progressRef={progressRef}
          isVisible={isTabVisible && inJourneyView}
        />

        {/* Dark readability vignette for real HTML overlays */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-background/55"
        />

        {/* SCENE 1: Real HTML Hero text & buttons shown IMMEDIATELY before 3D loads */}
        <div
          ref={heroOverlayRef}
          className="relative z-20 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 pb-20 pt-28 sm:px-6 lg:px-8"
        >
          <div className="max-w-2xl">
            <span className="accent-tint-bg accent-tint-border inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-accent uppercase backdrop-blur-sm sm:text-[11px]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-accent"
              />
              {copy.hero.eyebrow}
            </span>

            <h1 className="mt-4 font-display text-5xl leading-[0.92] font-extrabold tracking-tight text-foreground uppercase drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)] sm:text-7xl lg:text-8xl">
              {copy.hero.headlineLine1}
              <br />
              {copy.hero.headlineLine2}
              <br />
              <span className="text-accent">{copy.hero.headlineAccent}</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-foreground/85 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] sm:text-lg">
              {copy.hero.description}
            </p>

            <div className="mt-6 flex w-full flex-col gap-2.5 sm:mt-8 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
              <a
                href={copy.hero.primaryCtaHref}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-accent px-6 text-sm font-bold tracking-wider text-accent-foreground uppercase transition-opacity hover:opacity-90 sm:w-auto"
              >
                {copy.hero.primaryCta}
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-border bg-background/80 px-6 text-sm font-bold tracking-wider text-foreground uppercase backdrop-blur-md transition-colors hover:border-accent/60 hover:text-accent sm:w-auto"
              >
                <MessageCircle className="h-4 w-4 text-accent" />
                {copy.hero.secondaryCta}
              </a>
            </div>
          </div>
        </div>

        {/* Scene 1 scroll hint */}
        <div
          ref={scrollCueRef}
          className="pointer-events-none absolute bottom-14 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1.5 text-center sm:bottom-16"
        >
          <span className="text-[10px] font-bold tracking-[0.22em] text-muted uppercase">
            {copy.hero.journey.scrollHint}
          </span>
          <ArrowDown className="h-4 w-4 text-accent" />
        </div>

        {/* SCENE 2: Heading + readable facility names (designed cleanly for 360px+) */}
        <div
          ref={scene2HeaderRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute left-0 right-0 top-32 z-20 mx-auto max-w-7xl px-3 sm:top-34 sm:px-6 lg:px-8"
        >
          <div className="max-w-md rounded-xl border border-border/70 bg-background/70 p-3 backdrop-blur-md sm:border-none sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
            <span className="text-[10px] font-bold tracking-[0.22em] text-accent uppercase sm:text-xs">
              SCENE 02 • IRON DROP
            </span>
            <h2 className="mt-1 font-display text-3xl leading-[0.95] font-extrabold tracking-tight text-foreground uppercase sm:text-5xl lg:text-6xl">
              {copy.hero.journey.scene2Title}
            </h2>
            <p className="mt-1 text-xs leading-snug text-foreground/85 sm:text-sm">
              {copy.hero.journey.scene2Subtitle}
            </p>
          </div>
        </div>

        {/* Facility names appearing beside/around the stacked weights (readable at 360px) */}
        <div
          ref={facilityWrapRef}
          style={{ opacity: 0 }}
          aria-label="Gym facilities"
          className="pointer-events-none absolute bottom-14 left-0 right-0 z-20 mx-auto max-w-7xl px-3 sm:bottom-16 sm:px-6 lg:bottom-20 lg:px-8"
        >
          <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2.5 lg:max-w-3xl">
            {facilities.map((facility) => (
              <li
                key={facility.id}
                className="flex items-center gap-1.5 rounded-lg border border-border/80 bg-background/85 px-2.5 py-2 backdrop-blur-md sm:px-3 sm:py-2.5"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                />
                <span className="min-w-0 text-[11px] leading-tight font-semibold text-foreground sm:text-xs">
                  {facility.title}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Scenes 1 & 2 transparent scroll spacer track driving Lenis + ScrollTrigger */}
      <div
        ref={trackRef}
        id="journey-track"
        aria-hidden="true"
        className="pointer-events-none relative z-10 h-[360vh] w-full sm:h-[400vh]"
      />

      {/* Continuation below the 3D journey: Plans, Trainers, Gallery, Reviews, Free Trial, Location & Footer */}
      <main className="relative z-30 bg-background">
        <PlansToFooterSections />
      </main>
    </div>
  );
}
