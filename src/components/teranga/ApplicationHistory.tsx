import { APPLICATION_STATUS_LABEL, type ApplicationEvent } from "@/lib/applications";
import { dateLabel } from "@/lib/public-opportunities";

export function ApplicationHistory({
  events,
  userId,
}: {
  events: ApplicationEvent[];
  userId: string;
}) {
  return (
    <section className="mt-8 border-t pt-6">
      <h2 className="text-xl font-semibold">Historique</h2>
      {!events.length ? (
        <p className="mt-4">Aucun événement disponible.</p>
      ) : (
        <ol className="mt-4 space-y-5">
          {events.map((event) => (
            <li key={event.id} className="border-l-2 pl-4">
              <p className="font-medium">
                {event.from_status
                  ? `${APPLICATION_STATUS_LABEL[event.from_status]} → `
                  : "Création : "}
                {APPLICATION_STATUS_LABEL[event.to_status]}
              </p>
              <p className="text-sm text-muted-foreground">
                {dateLabel(event.created_at)} ·{" "}
                {event.actor_id === userId
                  ? "Vous"
                  : event.actor_id
                    ? `Auteur : ${event.actor_id}`
                    : "Système"}
              </p>
              {event.note && <p className="mt-2 whitespace-pre-wrap break-words">{event.note}</p>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
