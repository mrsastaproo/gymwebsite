"use client";

import { useEffect, useRef } from "react";
import { gymConfig } from "@/config/gym";

type ScrollSvgDecorProps = {
  progressRef: React.MutableRefObject<number>;
  isVisible: boolean;
};

/**
 * Scroll-drawn SVG hanging chains (left/right margins) and heartbeat (ECG) line.
 * Driven directly via strokeDashoffset inside rAF from progressRef so zero React
 * re-renders occur on scroll and scrolling backward erases lines cleanly.
 */
export function ScrollSvgDecor({ progressRef, isVisible }: ScrollSvgDecorProps) {
  const leftChainRef = useRef<SVGPathElement | null>(null);
  const rightChainRef = useRef<SVGPathElement | null>(null);
  const ecgRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const paths = [
      { el: leftChainRef.current, len: 0, start: 0.0, end: 0.85 },
      { el: rightChainRef.current, len: 0, start: 0.05, end: 0.92 },
      { el: ecgRef.current, len: 0, start: 0.08, end: 0.98 },
    ];

    for (const item of paths) {
      if (!item.el) continue;
      item.len = item.el.getTotalLength();
      item.el.style.strokeDasharray = `${item.len}`;
      item.el.style.strokeDashoffset = `${item.len}`;
    }

    let rafId = 0;
    let lastP = -1;

    const tick = () => {
      if (isVisible) {
        const p = Math.max(0, Math.min(1, progressRef.current));
        if (Math.abs(p - lastP) > 0.0004) {
          lastP = p;
          for (const item of paths) {
            if (!item.el || item.len === 0) continue;
            const local = Math.max(
              0,
              Math.min(1, (p - item.start) / (item.end - item.start))
            );
            item.el.style.strokeDashoffset = `${item.len * (1 - local)}`;
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [progressRef, isVisible]);

  // Vertical repeating chain-link SVG path (crisp industrial geometry)
  const chainPath = Array.from({ length: 14 })
    .map((_, i) => {
      const y = i * 44;
      return i % 2 === 0
        ? `M16 ${y + 2} C24 ${y + 2},24 ${y + 30},16 ${y + 30} C8 ${y + 30},8 ${y + 2},16 ${y + 2}`
        : `M16 ${y - 6} L16 ${y + 34}`;
    })
    .join(" ");

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {/* Left steel chain (scroll-drawn) */}
      <svg
        viewBox="0 0 32 620"
        fill="none"
        className="absolute left-1.5 top-20 hidden h-[68vh] w-6 opacity-45 sm:left-3 sm:block lg:left-6 lg:w-7"
      >
        <path
          d={chainPath}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          ref={leftChainRef}
          d={chainPath}
          stroke={gymConfig.colors.accent}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Right steel chain (scroll-drawn) */}
      <svg
        viewBox="0 0 32 620"
        fill="none"
        className="absolute right-1.5 top-20 hidden h-[68vh] w-6 opacity-45 sm:right-3 sm:block lg:right-6 lg:w-7"
      >
        <path
          d={chainPath}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          ref={rightChainRef}
          d={chainPath}
          stroke={gymConfig.colors.accent}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Bottom heartbeat / ECG line (scroll-drawn across every width including 360px) */}
      <svg
        viewBox="0 0 1200 64"
        preserveAspectRatio="none"
        fill="none"
        className="absolute bottom-3 left-0 h-10 w-full px-3 opacity-80 sm:bottom-4 sm:h-12 sm:px-8"
      >
        <path
          d="M0 36 H160 L185 36 L202 18 L218 52 L234 10 L250 48 L266 36 H460 L488 36 L505 22 L520 50 L535 6 L552 54 L568 36 H770 L795 36 L810 20 L826 52 L842 12 L858 48 L874 36 H1040 L1065 36 L1080 24 L1094 46 L1108 16 L1122 44 L1138 36 H1200"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.6"
        />
        <path
          ref={ecgRef}
          d="M0 36 H160 L185 36 L202 18 L218 52 L234 10 L250 48 L266 36 H460 L488 36 L505 22 L520 50 L535 6 L552 54 L568 36 H770 L795 36 L810 20 L826 52 L842 12 L858 48 L874 36 H1040 L1065 36 L1080 24 L1094 46 L1108 16 L1122 44 L1138 36 H1200"
          stroke={gymConfig.colors.accent}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
