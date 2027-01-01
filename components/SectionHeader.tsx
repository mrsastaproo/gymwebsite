type SectionHeaderProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  badge?: string;
  align?: "left" | "center";
};

export function ChalkUnderline({ className = "w-28" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 12"
      fill="none"
      preserveAspectRatio="none"
      className={`h-3 text-accent ${className}`}
    >
      <path
        d="M3 8.5C36 3.5 84 2.5 177 7.5"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M14 10.2C56 7 108 6.5 162 9.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  badge,
  align = "left",
}: SectionHeaderProps) {
  const centered = align === "center";

  return (
    <div
      className={`flex flex-col gap-2.5 ${
        centered
          ? "mx-auto max-w-2xl items-center text-center"
          : "max-w-2xl items-start text-left"
      }`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-accent uppercase">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
          {eyebrow}
        </span>
        {badge ? <span className="tape-label">{badge}</span> : null}
      </div>
      <h2 className="font-display text-4xl leading-[0.98] font-extrabold tracking-tight text-foreground uppercase sm:text-5xl">
        {title}
      </h2>
      <ChalkUnderline className="w-24 sm:w-32" />
      {subtitle ? (
        <p className="mt-1 text-sm leading-relaxed text-muted sm:text-base">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
