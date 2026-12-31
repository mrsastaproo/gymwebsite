import { Box } from "lucide-react";
import { gymConfig } from "@/config/gym";

/**
 * Reserved mount point for a future interactive 3D animation
 * (e.g., Three.js / React Three Fiber / Spline canvas).
 * Keep layout dimensions stable so swapping in a WebGL scene
 * causes zero cumulative layout shift.
 */
export function Hero3DStage() {
  const { stage3D } = gymConfig.copy.hero;

  return (
    <div
      id="hero-3d-stage"
      data-slot="hero-3d-animation"
      role="region"
      aria-label={stage3D.title}
      className="relative flex min-h-[290px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border bg-surface p-6 text-center sm:min-h-[360px] lg:min-h-[440px]"
    >
      <div
        aria-hidden="true"
        className="gym-grid-bg pointer-events-none absolute inset-0 opacity-70"
      />
      <div
        aria-hidden="true"
        className="gym-accent-glow pointer-events-none absolute inset-0"
      />

      {/* Corner registration marks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-4 h-5 w-5 border-l-2 border-t-2 border-accent/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-4 h-5 w-5 border-r-2 border-t-2 border-accent/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 h-5 w-5 border-b-2 border-l-2 border-accent/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-4 h-5 w-5 border-b-2 border-r-2 border-accent/60"
      />

      {/* Decorative geometric rings standing in for the future 3D scene */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative mb-5 flex h-28 w-28 items-center justify-center sm:h-36 sm:w-36"
      >
        <div className="absolute inset-0 rounded-full border border-border" />
        <div className="absolute inset-3 rounded-full border border-dashed border-accent/35" />
        <div className="accent-tint-bg accent-tint-border flex h-14 w-14 items-center justify-center rounded-xl border sm:h-16 sm:w-16">
          <Box className="h-7 w-7 text-accent sm:h-8 sm:w-8" />
        </div>
      </div>

      <div className="relative z-10 flex max-w-sm flex-col items-center gap-2.5">
        <span className="accent-tint-bg accent-tint-border rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-accent uppercase">
          {stage3D.badge}
        </span>
        <h2 className="font-display text-2xl font-bold tracking-wide text-foreground uppercase sm:text-3xl">
          {stage3D.title}
        </h2>
        <p className="text-xs leading-relaxed text-muted sm:text-sm">
          {stage3D.subtitle}
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          {stage3D.specs.map((spec) => (
            <span
              key={spec}
              className="rounded-md border border-border bg-background/80 px-2.5 py-1 text-[11px] font-medium text-muted"
            >
              {spec}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
