import { Link } from "@tanstack/react-router";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-hero shadow-soft">
        <span className="absolute h-3 w-3 rotate-45 bg-gold" />
      </span>
      <span
        className={`font-display text-lg font-bold leading-none ${light ? "text-primary-foreground" : "text-primary-deep"}`}
      >
        TERANGA<span className="text-gold"> STARTUP</span>
      </span>
    </Link>
  );
}
