import { gymConfig } from "@/config/gym";

type BrandLogoProps = {
  className?: string;
};

export function BrandLogo({ className = "" }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {gymConfig.logo.imageUrl ? (
        <img
          src={gymConfig.logo.imageUrl}
          alt={`${gymConfig.name} logo`}
          width={36}
          height={36}
          className="h-9 w-9 shrink-0 rounded-md border border-accent/40 object-contain"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-accent/40 bg-accent font-display text-lg font-extrabold tracking-tight text-accent-foreground"
        >
          {gymConfig.logo.monogram}
        </span>
      )}
      <span className="flex flex-col leading-none">
        <span className="font-display text-xl font-extrabold tracking-wide text-foreground">
          {gymConfig.logo.primaryText}
        </span>
        <span className="text-[10px] font-semibold tracking-[0.2em] text-muted">
          {gymConfig.logo.secondaryText}
        </span>
      </span>
    </span>
  );
}
