import type { OpportunityStatus } from "@/lib/demo-data";

const styles: Record<OpportunityStatus, string> = {
  Ouvert: "bg-secondary text-primary",
  "Clôture proche": "bg-sunset-soft text-sunset",
  Clôturé: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status }: { status: OpportunityStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}
