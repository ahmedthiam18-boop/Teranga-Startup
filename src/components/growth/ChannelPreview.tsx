import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { previewSpec, publicText, slidesFromBody, truncateFor } from "@/lib/growth/channel-guide";
import { browserMediaUrl } from "@/lib/growth/media";
import { listGrowthMedia, signGrowthMedia } from "@/lib/growth/media.functions";

type Props = {
  channel: string;
  format: string;
  hook: string;
  body: string;
  hashtags: string;
  /** Saved draft: its first private medium is shown in the frame. */
  task?: { id: string; revision: number } | undefined;
};

function useFirstMedia(task: Props["task"]) {
  const list = useServerFn(listGrowthMedia);
  const sign = useServerFn(signGrowthMedia);
  return useQuery({
    queryKey: ["growth-media-preview", "first", task?.id, task?.revision],
    enabled: Boolean(task),
    retry: false,
    staleTime: 240000,
    queryFn: async () => {
      const media = await list({ data: { taskId: task?.id ?? "" } });
      const first = media[media.length - 1];
      if (!first) return null;
      const signed = await sign({ data: { id: first.id, download: false } });
      return {
        kind: first.kind,
        count: media.length,
        url: browserMediaUrl(signed.url, import.meta.env["VITE_SUPABASE_URL"]),
      };
    },
  });
}

/** Neutral mock of how the publication reads on its network. Not a screenshot of the network. */
export function ChannelPreview({ channel, format, hook, body, hashtags, task }: Props) {
  const spec = previewSpec(channel, format);
  const media = useFirstMedia(task);
  const text = publicText(body);
  const caption = [hook && !text.startsWith(hook) ? hook : "", text].filter(Boolean).join("\n\n");
  const cut = truncateFor(caption, spec);
  const slides = format === "Carrousel" || format === "Story" ? slidesFromBody(body) : [];
  const vertical = spec.ratio === "9 / 16";
  return (
    <figure className="mx-auto w-full max-w-sm space-y-2">
      <div className="overflow-hidden rounded-md border bg-white text-[13px] leading-snug text-foreground">
        <div className="flex items-center gap-2 px-3 py-2">
          <img src="/favicon.png" alt="" width={32} height={32} className="size-8 rounded-full" />
          <div className="min-w-0">
            <p className="truncate font-semibold">TERANGA STARTUP</p>
            <p className="truncate text-xs text-muted-foreground">{spec.surface}</p>
          </div>
        </div>
        {!vertical && (
          <p className="whitespace-pre-wrap break-words px-3 pb-2">
            {cut.shown || <span className="text-muted-foreground">Texte à rédiger</span>}
            {cut.cut && <span className="text-muted-foreground">{spec.more}</span>}
          </p>
        )}
        <div
          className={`relative grid place-items-center bg-muted ${vertical ? "mx-auto max-h-96" : ""}`}
          style={{ aspectRatio: spec.ratio }}
        >
          {media.data?.kind === "image" && (
            <img
              src={media.data.url}
              alt="Visuel rattaché au brouillon"
              className="size-full object-cover"
            />
          )}
          {media.data?.kind === "video" && (
            <video
              src={media.data.url}
              controls
              preload="metadata"
              className="size-full object-cover"
            />
          )}
          {!media.data && (
            <p className="px-4 text-center text-xs text-muted-foreground">
              {media.isFetching
                ? "Chargement du média…"
                : task
                  ? "Aucun visuel rattaché à ce brouillon"
                  : "Le visuel se rattache après l’enregistrement du brouillon"}
              <br />
              {spec.ratio.replace(/ /g, "")}
            </p>
          )}
          {(media.data?.count ?? 0) > 1 && (
            <span className="absolute right-2 top-2 rounded-sm bg-white/90 px-1.5 py-0.5 text-xs">
              1 / {media.data?.count}
            </span>
          )}
        </div>
        {vertical && (
          <p className="whitespace-pre-wrap break-words px-3 py-2">
            {cut.shown || <span className="text-muted-foreground">Description à rédiger</span>}
            {cut.cut && <span className="text-muted-foreground">{spec.more}</span>}
          </p>
        )}
        {hashtags.trim() && <p className="break-words px-3 pb-3 text-primary">{hashtags.trim()}</p>}
      </div>
      <figcaption className="text-xs text-muted-foreground">
        Aperçu indicatif {channel} · {format === "Reel" ? "Vidéo courte" : format} · texte coupé
        après {spec.truncate} caractères
        {slides.length ? ` · ${slides.length} slides détectées` : ""}
        {" · "}
        {caption.length} caractères
      </figcaption>
    </figure>
  );
}
