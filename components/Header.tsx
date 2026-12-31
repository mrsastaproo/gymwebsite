"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { gymConfig } from "@/config/gym";
import { BrandLogo } from "./BrandLogo";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-18 sm:px-6 lg:px-8">
        <a
          href="#top"
          aria-label={gymConfig.logo.ariaLabel}
          className="shrink-0 rounded-md focus-visible:outline-2"
          onClick={() => setMenuOpen(false)}
        >
          <BrandLogo />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {gymConfig.nav.items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={gymConfig.nav.ctaHref}
            className="inline-flex h-10 items-center justify-center rounded-md bg-accent px-4 text-xs font-bold tracking-wider text-accent-foreground uppercase transition-opacity hover:opacity-90 sm:px-5 sm:text-sm"
          >
            {gymConfig.nav.ctaLabel}
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={
              menuOpen
                ? gymConfig.nav.menuCloseLabel
                : gymConfig.nav.menuOpenLabel
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-foreground transition-colors hover:border-accent/50 lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-border bg-surface px-4 pb-5 pt-3 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {gymConfig.nav.items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-md px-3 text-base font-medium text-foreground transition-colors hover:bg-surface-elevated hover:text-accent"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={gymConfig.nav.ctaHref}
            onClick={() => setMenuOpen(false)}
            className="mt-3 flex min-h-11 w-full items-center justify-center rounded-md bg-accent px-4 text-sm font-bold tracking-wider text-accent-foreground uppercase transition-opacity hover:opacity-90"
          >
            {gymConfig.nav.ctaLabel}
          </a>
        </nav>
      ) : null}
    </header>
  );
}
