import { ArrowRight, MessageCircle } from "lucide-react";
import { gymConfig, getWhatsAppUrl } from "@/config/gym";
import { Header } from "./Header";
import { Hero3DStage } from "./Hero3DStage";
import {
  KeyFactsAndFacilities,
  PlansToFooterSections,
} from "./FlatHomeSections";

type FlatHomePageProps = {
  notice?: string;
};

/**
 * Full flat home page used automatically when prefers-reduced-motion is enabled
 * or WebGL is unavailable / context is lost. Zero 3D code is loaded here.
 */
export function FlatHomePage({ notice }: FlatHomePageProps) {
  const whatsappUrl = getWhatsAppUrl();
  const { copy } = gymConfig;

  return (
    <div id="top" className="min-h-screen bg-background text-foreground">
      <Header />

      <main>
        <section className="relative overflow-hidden border-b border-border/70">
          <div
            aria-hidden="true"
            className="gym-accent-glow pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="gym-grid-bg pointer-events-none absolute inset-0 opacity-45"
          />

          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
            <div className="flex flex-col items-start lg:col-span-6">
              {notice ? (
                <p className="mb-3 rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-muted">
                  {notice}
                </p>
              ) : null}

              <span className="accent-tint-bg accent-tint-border inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-accent uppercase">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-accent"
                />
                {copy.hero.eyebrow}
              </span>

              <h1 className="mt-5 font-display text-6xl leading-[0.92] font-extrabold tracking-tight text-foreground uppercase sm:text-7xl lg:text-8xl">
                {copy.hero.headlineLine1}
                <br />
                {copy.hero.headlineLine2}
                <br />
                <span className="text-accent">{copy.hero.headlineAccent}</span>
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
                {copy.hero.description}
              </p>

              <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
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
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-border bg-surface px-6 text-sm font-bold tracking-wider text-foreground uppercase transition-colors hover:border-accent/60 hover:text-accent sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4 text-accent" />
                  {copy.hero.secondaryCta}
                </a>
              </div>

              <p className="mt-5 text-xs font-medium tracking-wide text-muted">
                {copy.hero.metaNote}
              </p>
            </div>

            <div className="lg:col-span-6">
              <Hero3DStage />
            </div>
          </div>
        </section>

        <KeyFactsAndFacilities />
        <PlansToFooterSections />
      </main>
    </div>
  );
}
