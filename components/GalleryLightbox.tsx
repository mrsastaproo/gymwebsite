"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { galleryItems, type GalleryItem } from "@/data/sample";

type GalleryLightboxProps = {
  activeIndex: number | null;
  onChangeIndex: (next: number) => void;
  onClose: () => void;
  items?: readonly GalleryItem[];
  badgeLabel?: string;
};

export function GalleryLightbox({
  activeIndex,
  onChangeIndex,
  onClose,
  items = galleryItems,
  badgeLabel = "PLACEHOLDER",
}: GalleryLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft") {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      } else if (event.key === "ArrowRight") {
        onChangeIndex((activeIndex + 1) % items.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, onChangeIndex, onClose, items.length]);

  if (activeIndex === null) return null;

  const item = items[activeIndex];
  const prevIdx = (activeIndex - 1 + items.length) % items.length;
  const nextIdx = (activeIndex + 1) % items.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-lightbox-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl rounded-2xl border border-border bg-surface p-3 shadow-2xl sm:p-5">
        <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
          <div className="min-w-0">
            <span className="text-xs font-bold tracking-[0.18em] text-accent uppercase">
              {item.zone} • {activeIndex + 1} / {items.length} • {badgeLabel}
            </span>
            <h2
              id="gallery-lightbox-title"
              className="mt-0.5 truncate font-display text-2xl font-extrabold tracking-tight text-foreground uppercase sm:text-3xl"
            >
              {item.title}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close gallery preview"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-border bg-background">
          <img
            src={item.image}
            alt={item.imageAlt}
            className="max-h-[60vh] w-full object-contain"
          />
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onChangeIndex(prevIdx)}
            aria-label="Previous gallery image"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-border bg-background px-4 text-xs font-bold tracking-wider text-foreground uppercase transition-colors hover:border-accent hover:text-accent"
          >
            <ChevronLeft className="h-4 w-4 text-accent" />
            Prev
          </button>

          <span className="hidden text-xs text-muted sm:inline">
            Use arrow keys or Escape
          </span>

          <button
            type="button"
            onClick={() => onChangeIndex(nextIdx)}
            aria-label="Next gallery image"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-border bg-background px-4 text-xs font-bold tracking-wider text-foreground uppercase transition-colors hover:border-accent hover:text-accent"
          >
            Next
            <ChevronRight className="h-4 w-4 text-accent" />
          </button>
        </div>
      </div>
    </div>
  );
}
