"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  LayoutGrid,
  Loader2,
  Maximize2,
  MessageCircle,
  Star,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { gymConfig, getWhatsAppUrl } from "@/config/gym";
import {
  getGallerySceneProgress,
  getPlanStepProgress,
  getReviewsSceneProgress,
  getTrainersSceneProgress,
  JOURNEY_SCROLL_CONFIG,
  JOURNEY_TIMELINE,
} from "@/config/journey";
import {
  facilities,
  galleryItems,
  keyFacts,
  membershipPlans,
  reviews,
  trainers,
} from "@/data/sample";
import { clamp01, rangeProgress } from "@/lib/bakedPhysics";
import { ComparePlansModal } from "./ComparePlansModal";
import { FlatHomePage } from "./FlatHomePage";
import { PlansToFooterSections } from "./FlatHomeSections";
import { GalleryLightbox } from "./GalleryLightbox";
import { Header } from "./Header";
import { MobileRealPage } from "./MobileRealPage";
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

  const [mode, setMode] = useState<"checking" | "3d" | "flat" | "mobile">("checking");
  const [isMobile, setIsMobile] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [inJourneyView, setInJourneyView] = useState(true);
  const [activePlanIdx, setActivePlanIdx] = useState<0 | 1 | 2>(0);
  const [compareOpen, setCompareOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [lockedTrackHeightPx, setLockedTrackHeightPx] = useState<number | null>(null);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const fixedStageRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const heroOverlayRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const scene2HeaderRef = useRef<HTMLDivElement | null>(null);
  const facilityWrapRef = useRef<HTMLDivElement | null>(null);
  const flipBadgeRef = useRef<HTMLDivElement | null>(null);
  const scene3OverlayRef = useRef<HTMLDivElement | null>(null);
  const scene4HeaderRef = useRef<HTMLDivElement | null>(null);
  const trainerCardRefs = useRef<(HTMLElement | null)[]>([]);
  const bagBlackoutRef = useRef<HTMLDivElement | null>(null);
  const scene5OverlayRef = useRef<HTMLDivElement | null>(null);
  const scene6OverlayRef = useRef<HTMLDivElement | null>(null);
  const reviewCardRefs = useRef<(HTMLElement | null)[]>([]);
  const logoHoldRef = useRef<HTMLDivElement | null>(null);
  const lastWidthRef = useRef(0);
  const lastFocusedElRef = useRef<HTMLElement | null>(null);
  const savedScrollYRef = useRef<number | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      // Screens under 768px get the dedicated zero-WebGL real-photo mobile page (native scroll!)
      if (window.innerWidth < 768) {
        setIsMobile(true);
        lastWidthRef.current = window.innerWidth;
        setMode("mobile");
        return;
      }

      const mobile = window.matchMedia("(pointer: coarse)").matches;
      setIsMobile(mobile);
      lastWidthRef.current = window.innerWidth;
      // Lock track height in px so opening the soft keyboard doesn't jump scroll progress
      setLockedTrackHeightPx(
        Math.round((window.innerHeight * JOURNEY_TIMELINE.totalVh) / 100)
      );

      if (reducedMotion || !detectWebGLSupport()) {
        setMode("flat");
        return;
      }

      setMode("3d");
    });

    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(!document.hidden);
    };
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Scroll smoothly to any normalized progress inside #journey-track
  const scrollToProgress = useCallback(
    (targetP: number, duration: number = JOURNEY_SCROLL_CONFIG.jumpDuration) => {
      const track = trackRef.current;
      if (!track) return;
      const maxY = Math.max(0, track.offsetHeight - window.innerHeight);
      const targetY = Math.round(clamp01(targetP) * maxY);
      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { duration });
      } else {
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
    },
    []
  );

  const handleGoToPlans = useCallback(() => {
    scrollToProgress(getPlanStepProgress(1), JOURNEY_SCROLL_CONFIG.jumpDuration);
  }, [scrollToProgress]);

  const handleGoToTrainers = useCallback(() => {
    scrollToProgress(getTrainersSceneProgress(), JOURNEY_SCROLL_CONFIG.jumpDuration);
  }, [scrollToProgress]);

  const handleGoToGallery = useCallback(() => {
    scrollToProgress(getGallerySceneProgress(), JOURNEY_SCROLL_CONFIG.jumpDuration);
  }, [scrollToProgress]);

  const handleGoToReviews = useCallback(() => {
    scrollToProgress(getReviewsSceneProgress(), JOURNEY_SCROLL_CONFIG.jumpDuration);
  }, [scrollToProgress]);

  // Jump cleanly straight to normal HTML sections (#free-trial / #location) from ANY scene
  const scrollToHtmlSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, {
        offset: -64,
        duration: JOURNEY_SCROLL_CONFIG.jumpDuration,
      });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleGoToFreeTrial = useCallback(() => {
    scrollToHtmlSection("free-trial");
  }, [scrollToHtmlSection]);

  const handleGoToLocation = useCallback(() => {
    scrollToHtmlSection("location");
  }, [scrollToHtmlSection]);

  // Open lightbox safely: stop Lenis, lock page scroll, remember scrollY & focus
  const openLightbox = useCallback((idx: number) => {
    lastFocusedElRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    savedScrollYRef.current = window.scrollY;
    lenisRef.current?.stop();
    document.body.style.overflow = "hidden";
    setLightboxIdx(idx);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIdx(null);
    document.body.style.overflow = "";
    lenisRef.current?.start();
    if (savedScrollYRef.current !== null) {
      window.scrollTo({ top: savedScrollYRef.current, behavior: "instant" });
      savedScrollYRef.current = null;
    }
    requestAnimationFrame(() => {
      lastFocusedElRef.current?.focus();
    });
  }, []);

  const handlePlanTab = useCallback(
    (idx: 0 | 1 | 2) => {
      setActivePlanIdx(idx);
      scrollToProgress(
        getPlanStepProgress(idx),
        JOURNEY_SCROLL_CONFIG.planTabDuration
      );
    },
    [scrollToProgress]
  );

  // Wire Lenis + GSAP ScrollTrigger driven strictly by JOURNEY_SCROLL_CONFIG & JOURNEY_TIMELINE
  useEffect(() => {
    if (mode !== "3d") return;
    const track = trackRef.current;
    if (!track) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp: JOURNEY_SCROLL_CONFIG.lenisLerp,
      wheelMultiplier: JOURNEY_SCROLL_CONFIG.wheelMultiplier,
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

    const {
      shutter,
      drop,
      gravityFlip,
      loadBar,
      spotlightCorridor,
      ironGallery,
      chalkWallFinale,
    } = JOURNEY_TIMELINE.scenes;

    // Generous dwell windows for each trainer inside Scene 4 (quick fade-in, long hold, quick fade-out)
    const trainerCount = trainers.length;
    const tWindowStart = 0.08;
    const tWindowEnd = 0.87;
    const tSlot = (tWindowEnd - tWindowStart) / Math.max(1, trainerCount);

    const applyOverlays = (p: number) => {
      const s1P = rangeProgress(p, shutter.start, shutter.end);
      const s2P = rangeProgress(p, drop.start, drop.end);
      const flipP = rangeProgress(p, gravityFlip.start, gravityFlip.end);
      const s3P = rangeProgress(p, loadBar.start, loadBar.end);
      const s4P = rangeProgress(p, spotlightCorridor.start, spotlightCorridor.end);
      const s5P = rangeProgress(p, ironGallery.start, ironGallery.end);
      const s6P = rangeProgress(p, chalkWallFinale.start, chalkWallFinale.end);

      // Scene 1 Hero HTML visible immediately at p=0, fades cleanly as shutter opens
      if (heroOverlayRef.current) {
        const heroOpacity = clamp01(1 - s1P / 0.62);
        heroOverlayRef.current.style.opacity = `${heroOpacity}`;
        heroOverlayRef.current.style.transform = `translate3d(0, ${-s1P * 110}px, 0)`;
        heroOverlayRef.current.style.pointerEvents =
          heroOpacity > 0.2 ? "auto" : "none";
      }

      if (scrollCueRef.current) {
        const cueOpacity = clamp01(1 - s1P / 0.4);
        scrollCueRef.current.style.opacity = `${cueOpacity}`;
      }

      // Scene 2 heading + key facts + facility names fade in once and fade out cleanly before flip
      const flipFadeOut = clamp01(1 - rangeProgress(flipP, 0.0, 0.26));
      if (scene2HeaderRef.current) {
        const enter = rangeProgress(s2P, 0.0, 0.2);
        const op = Math.min(enter, flipFadeOut);
        scene2HeaderRef.current.style.opacity = `${op}`;
        scene2HeaderRef.current.style.transform = `translate3d(0, ${(1 - enter) * 14}px, 0)`;
      }

      if (facilityWrapRef.current) {
        const enter = rangeProgress(s2P, 0.14, 0.42);
        const op = Math.min(enter, flipFadeOut);
        facilityWrapRef.current.style.opacity = `${op}`;
        facilityWrapRef.current.style.transform = `translate3d(0, ${(1 - enter) * 16}px, 0)`;
      }

      // Brief Gravity Flip badge positioned near top — starts strictly AFTER Scene 2 finishes fading out (zero overlap!)
      if (flipBadgeRef.current) {
        const inFlip = rangeProgress(flipP, 0.28, 0.44);
        const outFlip = clamp01(1 - rangeProgress(flipP, 0.68, 0.90));
        const op = Math.min(inFlip, outFlip);
        flipBadgeRef.current.style.opacity = `${op}`;
        flipBadgeRef.current.style.transform = `translate3d(0, ${(1 - inFlip) * 10}px, 0)`;
      }

      // Scene 3 real HTML overlay fades in once as flip settles and fades out cleanly on Scene 4 entry
      if (scene3OverlayRef.current) {
        const enter = rangeProgress(s3P, 0.0, 0.16);
        const exit = clamp01(1 - rangeProgress(s4P, 0.0, 0.09));
        const op = Math.min(enter, exit);
        scene3OverlayRef.current.style.opacity = `${op}`;
        scene3OverlayRef.current.style.transform = `translate3d(0, ${(1 - enter) * 14}px, 0)`;
        scene3OverlayRef.current.style.pointerEvents =
          op > 0.2 ? "auto" : "none";
      }

      // Scene 4 header fades in after Scene 3 clears, exits cleanly before punching bag impact
      if (scene4HeaderRef.current) {
        const enter = rangeProgress(s4P, 0.08, 0.15);
        const exit = clamp01(1 - rangeProgress(s4P, 0.86, 0.93));
        const op = Math.min(enter, exit);
        scene4HeaderRef.current.style.opacity = `${op}`;
      }

      // Each trainer card gets a long readable hold window
      for (let i = 0; i < trainerCount; i++) {
        const el = trainerCardRefs.current[i];
        if (!el) continue;
        const winStart = tWindowStart + i * tSlot;
        const winEnd = winStart + tSlot;
        const enter = rangeProgress(s4P, winStart, winStart + tSlot * 0.16);
        const exit = clamp01(
          1 - rangeProgress(s4P, winEnd - tSlot * 0.14, winEnd)
        );
        const op = Math.min(enter, exit);
        el.style.opacity = `${op}`;
        el.style.transform = `translate3d(0, ${(1 - enter) * 12}px, 0)`;
        el.style.pointerEvents = op > 0.2 ? "auto" : "none";
      }

      // VERY SHORT punching bag lens blackout (0.935 -> 0.99 only — never lingers!)
      if (bagBlackoutRef.current) {
        const inHit = rangeProgress(s4P, 0.935, 0.968);
        const outHit = clamp01(1 - rangeProgress(s4P, 0.985, 1.0));
        const op = Math.min(inHit, outHit) * 0.92;
        bagBlackoutRef.current.style.opacity = `${op}`;
      }

      // Scene 5 Iron Gallery caption overlay
      if (scene5OverlayRef.current) {
        const enter = rangeProgress(s5P, 0.04, 0.14);
        const exit = clamp01(1 - rangeProgress(s5P, 0.9, 0.98));
        const op = Math.min(enter, exit);
        scene5OverlayRef.current.style.opacity = `${op}`;
        scene5OverlayRef.current.style.pointerEvents = op > 0.2 ? "auto" : "none";
      }

      if (p >= ironGallery.start && p <= ironGallery.end) {
        const nextIdx = Math.min(
          galleryItems.length - 1,
          Math.floor(rangeProgress(s5P, 0.144, 0.906) * galleryItems.length)
        );
        setActiveGalleryIdx((prev) => (prev === nextIdx ? prev : nextIdx));
      }

      // Scene 6: Chalk Wall Finale — 3 reviews write in, then finished logo HOLDS (0.80 -> 0.96)
      if (scene6OverlayRef.current) {
        const enter = rangeProgress(s6P, 0.0, 0.08);
        const exit = clamp01(1 - rangeProgress(s6P, 0.96, 1.0));
        scene6OverlayRef.current.style.opacity = `${Math.min(enter, exit)}`;
      }

      const rCount = reviews.length;
      const rStart = 0.04;
      const rEnd = 0.56;
      const rSlot = (rEnd - rStart) / Math.max(1, rCount);
      for (let i = 0; i < rCount; i++) {
        const card = reviewCardRefs.current[i];
        if (!card) continue;
        const w0 = rStart + i * rSlot;
        const w1 = w0 + rSlot;
        const rIn = rangeProgress(s6P, w0, w0 + rSlot * 0.2);
        const rOut = clamp01(1 - rangeProgress(s6P, w1 - rSlot * 0.16, w1));
        const op = Math.min(rIn, rOut);
        card.style.opacity = `${op}`;
        card.style.transform = `translate3d(0, ${(1 - rIn) * 12}px, 0)`;
      }

      // Simple well-lit full logo + monogram lockup holds steady from 0.68 -> 0.96 before fading into form
      if (logoHoldRef.current) {
        const lIn = rangeProgress(s6P, 0.58, 0.68);
        const lOut = clamp01(1 - rangeProgress(s6P, 0.96, 1.0));
        const op = Math.min(lIn, lOut);
        logoHoldRef.current.style.opacity = `${op}`;
        logoHoldRef.current.style.transform = `scale(${0.95 + lIn * 0.05})`;
      }

      // Update active plan tab purely when crossing step thresholds inside Scene 3
      if (p >= loadBar.start && p <= loadBar.end) {
        const nextIdx: 0 | 1 | 2 =
          s3P >= 0.66 ? 2 : s3P >= 0.34 ? 1 : 0;
        setActivePlanIdx((prev) => (prev === nextIdx ? prev : nextIdx));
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
        const stillInJourney = self.progress < 0.995;
        setInJourneyView((prev) =>
          prev === stillInJourney ? prev : stillInJourney
        );
        if (fixedStageRef.current) {
          fixedStageRef.current.style.opacity =
            self.progress > 0.988
              ? `${Math.max(0, (1 - self.progress) / 0.012)}`
              : "1";
        }
      },
    });

    // Ignore height-only resizes caused by the mobile soft keyboard opening/closing!
    const handleResize = () => {
      if (Math.abs(window.innerWidth - lastWidthRef.current) < 2) return;
      lastWidthRef.current = window.innerWidth;
      setIsMobile(window.innerWidth < 768);
      setLockedTrackHeightPx(
        Math.round((window.innerHeight * JOURNEY_TIMELINE.totalVh) / 100)
      );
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

  const handleContextLost = useCallback(() => {
    setMode("flat");
  }, []);

  const handleReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  // Dedicated zero-WebGL mobile page (< 768px) — native scroll, real photos, no Three.js/Lenis
  if (mode === "mobile") {
    return <MobileRealPage />;
  }

  // Flat fallback for reduced motion or no WebGL / context lost on desktop
  if (mode === "flat") {
    return <FlatHomePage notice={copy.hero.journey.reducedMotionNote} />;
  }

  const activePlan = membershipPlans[activePlanIdx];
  const activeGalleryItem = galleryItems[activeGalleryIdx];

  return (
    <div id="top" className="relative min-h-screen bg-background text-foreground">
      <Header
        onPlansClick={handleGoToPlans}
        onTrainersClick={handleGoToTrainers}
        onGalleryClick={handleGoToGallery}
        onReviewsClick={handleGoToReviews}
        onFreeTrialClick={handleGoToFreeTrial}
        onLocationClick={handleGoToLocation}
      />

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

      {/* Subtle 3D loading badge (Iron Underground pill removed) + Skip to plans */}
      <div
        className={`pointer-events-none fixed left-0 right-0 top-20 z-40 mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 transition-opacity duration-200 sm:top-22 sm:px-6 lg:px-8 ${
          inJourneyView ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="pointer-events-auto flex items-center gap-2">
          {mode === "3d" && !sceneReady ? (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/95 px-3 py-1 text-xs font-medium text-muted"
            >
              <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
              {copy.hero.journey.loading3D}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleGoToPlans}
          className={`inline-flex min-h-9 items-center gap-1.5 rounded-md border border-border bg-surface/95 px-3.5 text-xs font-bold tracking-wider text-foreground uppercase transition-colors hover:border-accent hover:text-accent ${
            inJourneyView ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          {copy.hero.journey.skipToPlans}
          <ArrowDown className="h-3.5 w-3.5 text-accent" />
        </button>
      </div>

      {/* Single fixed full-screen 3D viewport behind the scroll track; stops rendering & ignores taps in form */}
      <div
        ref={fixedStageRef}
        className={`fixed inset-0 z-0 overflow-hidden bg-background ${
          inJourneyView ? "visible" : "pointer-events-none invisible"
        }`}
      >
        <div
          aria-hidden="true"
          className="gym-grid-bg pointer-events-none absolute inset-0 opacity-45"
        />
        <div
          aria-hidden="true"
          className="gym-accent-glow pointer-events-none absolute inset-0 opacity-85"
        />

        {mode === "3d" ? (
          <div
            className={`absolute inset-0 transition-opacity duration-500 ${
              sceneReady ? "opacity-100" : "opacity-0"
            }`}
          >
            <IronUndergroundCanvas
              progressRef={progressRef}
              isMobile={isMobile}
              isVisible={
                isTabVisible &&
                inJourneyView &&
                !compareOpen &&
                lightboxIdx === null
              }
              onReady={handleReady}
              onContextLost={handleContextLost}
              onSelectGalleryFrame={openLightbox}
            />
          </div>
        ) : null}

        <ScrollSvgDecor
          progressRef={progressRef}
          isVisible={isTabVisible && inJourneyView}
        />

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
            <span className="tape-label font-hand text-base leading-none font-semibold tracking-wide">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-accent"
              />
              {copy.hero.eyebrow}
            </span>

            <h1 className="mt-4 font-display text-5xl leading-[0.92] font-extrabold tracking-tight text-foreground uppercase drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)] sm:text-7xl lg:text-8xl">
              {copy.hero.headlineLine1}
              <br />
              {copy.hero.headlineLine2}
              <br />
              <span className="chalk-underline text-accent">{copy.hero.headlineAccent}</span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-foreground/95 drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] sm:text-lg">
              {copy.hero.description}
            </p>

            <div className="mt-6 flex w-full flex-col gap-2.5 sm:mt-8 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
              <a
                href={copy.hero.primaryCtaHref}
                onClick={(e) => {
                  e.preventDefault();
                  handleGoToFreeTrial();
                }}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-accent px-6 text-sm font-bold tracking-wider text-accent-foreground uppercase transition-opacity hover:opacity-90 sm:w-auto"
              >
                {copy.hero.primaryCta}
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-border bg-surface/95 px-6 text-sm font-bold tracking-wider text-foreground uppercase transition-colors hover:border-accent/60 hover:text-accent sm:w-auto"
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
          <span className="font-hand text-lg leading-none font-semibold text-foreground/90">
            {copy.hero.journey.scrollHint}
          </span>
          <ArrowDown className="h-4 w-4 text-accent" />
        </div>

        {/* Facilities & key facts header */}
        <div
          ref={scene2HeaderRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute left-0 right-0 top-32 z-20 mx-auto max-w-7xl px-3 sm:top-34 sm:px-6 lg:px-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="rough-card max-w-md border border-border/80 bg-surface/92 p-3 sm:border-none sm:bg-transparent sm:p-0 sm:shadow-none">
              <span className="font-hand text-lg leading-none font-semibold text-accent">
                Our space
              </span>
              <h2 className="chalk-underline mt-1 block font-display text-3xl leading-[0.95] font-extrabold tracking-tight text-foreground uppercase sm:text-5xl lg:text-6xl">
                {copy.hero.journey.scene2Title}
              </h2>
              <p className="mt-2 text-sm leading-snug text-foreground/90 sm:text-base">
                {copy.hero.journey.scene2Subtitle}
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
              {keyFacts.map((fact) => (
                <div
                  key={fact.id}
                  className="rough-card border border-border/85 bg-surface/95 px-2.5 py-2 text-center sm:px-4 sm:py-2.5"
                >
                  <dd className="font-display text-2xl font-extrabold leading-none text-accent sm:text-3xl">
                    {fact.value}
                  </dd>
                  <dt className="mt-1 text-[11px] font-semibold tracking-wide text-muted uppercase sm:text-xs">
                    {fact.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Facility names beside/under stacked weights (readable at 360px) */}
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
                className="rough-card flex items-center gap-2 border border-border/85 bg-surface/95 px-3 py-2 sm:px-3.5 sm:py-2.5"
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full bg-accent"
                />
                <span className="min-w-0 text-xs leading-tight font-semibold text-foreground sm:text-sm">
                  {facility.title}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Floor transition cue */}
        <div
          ref={flipBadgeRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute left-0 right-0 top-32 z-20 flex flex-col items-center px-4 text-center sm:top-36"
        >
          <span className="tape-label font-hand text-base leading-none font-semibold">
            {copy.hero.journey.gravityFlipLabel}
          </span>
          <p className="chalk-underline mt-2 font-display text-4xl font-extrabold tracking-tight text-foreground uppercase drop-shadow-[0_6px_28px_rgba(0,0,0,0.8)] sm:text-6xl">
            {copy.hero.journey.gravityFlipTitle}
          </p>
        </div>

        {/* Membership plans overlay — 1M / 3M / 12M tabs + active plan card */}
        <div
          ref={scene3OverlayRef}
          style={{ opacity: 0, pointerEvents: "none" }}
          id="plans"
          className="absolute inset-0 z-20 mx-auto flex max-w-7xl flex-col justify-between px-3 pb-14 pt-30 sm:px-6 sm:pb-16 sm:pt-34 lg:px-8 lg:pb-16"
        >
          {/* Top header + 1M / 3M / 12M switcher */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-bold tracking-[0.2em] text-accent uppercase">
                {copy.hero.journey.scene3Eyebrow}
              </span>
              <h2 className="chalk-underline mt-0.5 block font-display text-3xl leading-[0.95] font-extrabold tracking-tight text-foreground uppercase sm:text-5xl">
                {copy.hero.journey.scene3Title}
              </h2>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-start">
              <div
                role="tablist"
                aria-label="Membership duration"
                className="inline-flex shrink-0 rounded-lg border border-border bg-surface/95 p-0.5 sm:p-1"
              >
                {copy.hero.journey.scene3Tabs.map((label, idx) => {
                  const selected = activePlanIdx === idx;
                  return (
                    <button
                      key={label}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => handlePlanTab(idx as 0 | 1 | 2)}
                      className={`min-h-9 rounded-md px-3 text-xs font-bold tracking-wider uppercase transition-colors sm:px-4 sm:text-sm ${
                        selected
                          ? "bg-accent text-accent-foreground"
                          : "text-muted hover:text-foreground"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-surface/95 px-3 text-xs font-bold tracking-wider text-foreground uppercase transition-colors hover:border-accent hover:text-accent sm:min-h-11 sm:px-4"
              >
                <LayoutGrid className="h-3.5 w-3.5 shrink-0 text-accent" />
                <span className="truncate">{copy.hero.journey.comparePlansLabel}</span>
              </button>
            </div>
          </div>

          {/* Bottom active plan card positioned cleanly under the barbell */}
          <div className="rough-card w-full max-w-xl border border-border/90 bg-surface/95 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-2xl font-extrabold leading-none tracking-tight text-foreground uppercase sm:text-3xl">
                    {activePlan.name}
                  </h3>
                  {activePlan.badge ? (
                    <span className="tape-label font-hand text-sm leading-none font-bold text-accent">
                      {activePlan.badge}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-xs font-semibold text-accent sm:text-sm">
                  {activePlan.effectiveRate}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <span className="font-display text-3xl font-extrabold leading-none text-foreground sm:text-4xl">
                  {activePlan.priceINR}
                </span>
                <p className="text-xs text-muted">
                  {activePlan.billingCycle}
                </p>
              </div>
            </div>

            <ul className="mt-3 grid gap-1.5 border-t border-border/80 pt-3 sm:grid-cols-2">
              {activePlan.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2 text-xs leading-snug text-foreground/95 sm:text-sm"
                >
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3.5 flex items-center justify-between gap-2">
              <span className="font-hand text-base text-muted">
                Sample pricing in ₹
              </span>
              <a
                href={copy.plans.ctaHref}
                onClick={(e) => {
                  e.preventDefault();
                  handleGoToFreeTrial();
                }}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md bg-accent px-4 text-xs font-bold tracking-wider text-accent-foreground uppercase transition-opacity hover:opacity-90 sm:text-sm"
              >
                {copy.plans.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
        {/* Coaching team overlay */}
        <div
          id="trainers"
          aria-label="Coaching team"
          className="pointer-events-none absolute inset-0 z-20"
        >
          <div
            ref={scene4HeaderRef}
            style={{ opacity: 0 }}
            className="mx-auto max-w-7xl px-3 pt-30 sm:px-6 sm:pt-34 lg:px-8"
          >
            <span className="font-hand text-lg leading-none font-semibold text-accent">
              Meet the team
            </span>
            <h2 className="chalk-underline mt-0.5 block font-display text-3xl leading-[0.95] font-extrabold tracking-tight text-foreground uppercase sm:text-5xl">
              {copy.trainers.title}
            </h2>
          </div>

          {trainers.map((trainer, idx) => {
            const onLeft = idx % 2 === 0;
            return (
              <article
                key={trainer.id}
                ref={(el) => {
                  trainerCardRefs.current[idx] = el;
                }}
                style={{ opacity: 0, pointerEvents: "none" }}
                className={`rough-card absolute bottom-16 left-3 right-3 mx-auto flex max-w-md items-center gap-3 border border-border/90 bg-surface/95 p-3 sm:bottom-20 sm:max-w-sm sm:p-4 lg:bottom-auto lg:top-1/2 lg:mx-0 lg:w-[340px] lg:-translate-y-1/2 lg:flex-col lg:items-start lg:gap-3 ${
                  onLeft
                    ? "lg:left-10 lg:right-auto"
                    : "lg:left-auto lg:right-10"
                }`}
              >
                <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-elevated lg:h-44 lg:w-full">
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
                    <span className="truncate">{trainer.certification}</span>
                    <span className="text-accent">{trainer.experience}</span>
                  </div>
                  <h3 className="mt-0.5 font-display text-2xl font-extrabold leading-tight tracking-tight text-foreground uppercase">
                    {trainer.name}
                  </h3>
                  <p className="text-xs text-muted sm:text-sm">
                    {trainer.role}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {trainer.specialties.map((specialty) => (
                      <span
                        key={specialty}
                        className="rounded border border-border bg-background/85 px-2 py-0.5 text-xs font-medium text-foreground/95"
                      >
                        {specialty}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Brief punching-bag exit blackout */}
        <div
          ref={bagBlackoutRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-30 bg-background"
        />

        {/* Photo gallery real HTML caption + tap-to-enlarge button */}
        <div
          ref={scene5OverlayRef}
          style={{ opacity: 0, pointerEvents: "none" }}
          id="gallery"
          aria-label="Photo gallery"
          className="absolute inset-0 z-20 mx-auto flex max-w-7xl flex-col justify-between px-3 pb-16 pt-30 sm:px-6 sm:pb-20 sm:pt-34 lg:px-8"
        >
          <div>
            <span className="font-hand text-lg leading-none font-semibold text-accent">
              Take a look inside
            </span>
            <h2 className="chalk-underline mt-0.5 block font-display text-3xl leading-[0.95] font-extrabold tracking-tight text-foreground uppercase sm:text-5xl">
              {copy.gallery.title}
            </h2>
          </div>

          <div className="rough-card flex w-full max-w-md items-center justify-between gap-3 border border-border/90 bg-surface/95 p-3.5 sm:p-4">
            <div className="min-w-0">
              <span className="text-xs font-bold tracking-[0.16em] text-accent uppercase">
                {activeGalleryItem.zone} • {activeGalleryIdx + 1} /{" "}
                {galleryItems.length} • Placeholder
              </span>
              <h3 className="mt-0.5 truncate font-display text-2xl font-extrabold leading-tight tracking-tight text-foreground uppercase">
                {activeGalleryItem.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => openLightbox(activeGalleryIdx)}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-md bg-accent px-3.5 text-xs font-bold tracking-wider text-accent-foreground uppercase transition-opacity hover:opacity-90 sm:px-4"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              View
            </button>
          </div>
        </div>
        {/* Reviews + simple well-lit logo reveal */}
        <div
          ref={scene6OverlayRef}
          id="reviews"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-20 mx-auto flex max-w-7xl flex-col items-center justify-center px-3 pb-16 pt-28 text-center sm:px-6 lg:px-8"
        >
          {/* Sample reviews appear sequentially over the warm concrete wall */}
          {reviews.map((review, idx) => (
            <article
              key={review.id}
              ref={(el) => {
                reviewCardRefs.current[idx] = el;
              }}
              style={{ opacity: 0 }}
              className="rough-card absolute mx-3 max-w-lg border border-border/85 bg-surface/95 p-5 text-left sm:p-7"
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
                <span className="tape-label font-hand text-sm leading-none font-semibold">
                  {review.tag}
                </span>
              </div>
              <blockquote className="mt-4 text-base leading-relaxed text-foreground sm:text-lg">
                “{review.quote}”
              </blockquote>
              <div className="mt-4 border-t border-border/70 pt-3">
                <p className="font-display text-2xl font-bold tracking-wide text-foreground uppercase">
                  {review.author}
                </p>
                <p className="text-xs text-muted sm:text-sm">{review.role}</p>
              </div>
            </article>
          ))}

          {/* Simple well-lit logo lockup (monogram OR custom logo image + FULL gym name) */}
          <div
            ref={logoHoldRef}
            style={{ opacity: 0 }}
            className="flex max-w-[290px] flex-col items-center gap-2 px-3 sm:max-w-none sm:gap-3 sm:px-4"
          >
            {gymConfig.logo.imageUrl ? (
              <img
                src={gymConfig.logo.imageUrl}
                alt={`${gymConfig.name} logo`}
                className="h-14 w-14 rounded-xl border border-accent/60 object-contain sm:h-24 sm:w-24"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-accent bg-accent font-display text-2xl font-extrabold tracking-tight text-accent-foreground sm:h-20 sm:w-20 sm:text-4xl">
                {gymConfig.logo.monogram}
              </div>
            )}
            <p className="font-display text-3xl leading-none font-extrabold tracking-tight text-foreground uppercase drop-shadow-[0_0_24px_rgba(224,106,38,0.34)] sm:text-6xl">
              {gymConfig.name}
            </p>
            <p className="font-hand text-lg leading-snug font-semibold tracking-wide text-accent sm:text-2xl">
              {gymConfig.tagline}
            </p>
          </div>
        </div>
      </div>

      {/* Scroll spacer track locked in px on mount so phone soft keyboard never jumps scroll */}
      <div
        ref={trackRef}
        id="journey-track"
        aria-hidden="true"
        style={{
          height: lockedTrackHeightPx
            ? `${lockedTrackHeightPx}px`
            : `${JOURNEY_TIMELINE.totalVh}vh`,
        }}
        className="pointer-events-none relative z-10 w-full"
      />

      {/* Normal HTML Free Trial Form, Location, and Footer — zero scroll hijack or blocking canvas */}
      <main className="relative z-30 -mt-1 bg-background">
        <PlansToFooterSections
          includePlans={false}
          includeTrainers={false}
          includeGallery={false}
          includeReviews={false}
        />
      </main>

      <ComparePlansModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onFreeTrialClick={handleGoToFreeTrial}
      />

      <GalleryLightbox
        activeIndex={lightboxIdx}
        onChangeIndex={setLightboxIdx}
        onClose={closeLightbox}
      />
    </div>
  );
}
