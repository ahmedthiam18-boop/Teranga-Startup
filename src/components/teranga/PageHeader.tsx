import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-hero text-primary-foreground">
      <div className="pattern-teranga absolute inset-0 opacity-30" />
      <div className="container-page relative py-14 md:py-20">
        {eyebrow && (
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">{eyebrow}</p>
        )}
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold md:text-5xl">{title}</h1>
        {description && (
          <p className="mt-4 max-w-2xl text-primary-foreground/80 md:text-lg">{description}</p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}

export function ComingSoon({ features }: { features: string[] }) {
  return (
    <div className="rounded-3xl border bg-card p-8 shadow-soft">
      <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-gold-foreground">
        Prochaine étape du MVP
      </span>
      <h2 className="mt-4 text-2xl font-semibold">Fonctionnalités prévues</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-sm">
            <span className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-gold" />
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}
