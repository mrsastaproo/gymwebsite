type SectionHeaderProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  badge?: string;
  align?: "left" | "center";
};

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
      className={`flex flex-col gap-3 ${centered ? "mx-auto max-w-2xl items-center text-center" : "max-w-2xl items-start text-left"}`}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-accent uppercase">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
          {eyebrow}
        </span>
        {badge ? (
          <span className="accent-tint-bg accent-tint-border rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-[0.16em] text-accent uppercase">
            {badge}
          </span>
        ) : null}
      </div>
      <h2 className="font-display text-4xl font-extrabold tracking-tight text-foreground uppercase sm:text-5xl lg:text-6xl">
        {title}
      </h2>
      {subtitle ? (
        <p className="text-sm leading-relaxed text-muted sm:text-base">{subtitle}</p>
      ) : null}
    </div>
  );
}
