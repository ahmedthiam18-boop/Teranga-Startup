import { Link } from "@tanstack/react-router";
import { LEGAL_DOCS, type LegalDocKey } from "@/lib/legal/config";

/** Short line giving access to legal documents next to a form. Consultation only, never a consent. */
export function LegalNotice({
  docs,
  intro = "À consulter :",
  className = "",
}: {
  docs: readonly LegalDocKey[];
  intro?: string;
  className?: string;
}) {
  return (
    <p className={`text-xs text-muted-foreground ${className}`}>
      {intro}{" "}
      {docs.map((k, i) => (
        <span key={k}>
          {i > 0 && " · "}
          <Link to={LEGAL_DOCS[k].path} className="font-medium text-primary underline">
            {LEGAL_DOCS[k].title}
          </Link>
        </span>
      ))}
    </p>
  );
}
