import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download, Eye, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { GrowthTask } from "@/lib/growth/schema";
import {
  MEDIA_BUCKET,
  browserMediaUrl,
  mediaInput,
  persistMedia,
  type MediaInput,
} from "@/lib/growth/media";
import {
  attachGrowthMedia,
  cleanupGrowthMedia,
  deleteGrowthMedia,
  listAllGrowthMedia,
  listGrowthMedia,
  prepareGrowthMedia,
  signGrowthMedia,
} from "@/lib/growth/media.functions";
import { statuses } from "@/lib/growth/schema";

export function useSaveGrowthMedia(task: GrowthTask) {
  const prepare = useServerFn(prepareGrowthMedia);
  const attach = useServerFn(attachGrowthMedia);
  const cleanup = useServerFn(cleanupGrowthMedia);
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [cleanupPath, setCleanupPath] = useState<string | null>(null);
  const refresh = async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["growth"] }),
      qc.invalidateQueries({ queryKey: ["growth-media"] }),
    ]);
  };
  async function save(
    blob: Blob,
    details: Partial<Pick<MediaInput, "width" | "height" | "duration" | "replaceId">> = {},
  ) {
    if (busy) return;
    setBusy(true);
    try {
      const input = mediaInput.parse({
        taskId: task.id,
        revision: task.revision,
        mime: blob.type.split(";")[0],
        size: blob.size,
        ...details,
      });
      const result = await persistMedia(blob, input, {
        prepare: (data) => prepare({ data }),
        upload: async (path, token, file) => {
          const result = await supabase.storage
            .from(MEDIA_BUCKET)
            .uploadToSignedUrl(path, token, file, { contentType: input.mime });
          if (result.error) throw result.error;
        },
        attach: (data) => attach({ data }),
        cleanup: async (path) => {
          await cleanup({ data: { path } });
        },
      });
      setCleanupPath(result.cleanupPath);
      await refresh();
      toast.success("Média privé enregistré. Une nouvelle validation humaine est requise.");
      if (result.cleanupPath)
        toast.error("Ancien fichier privé non nettoyé : réessayez le nettoyage.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Enregistrement impossible.");
      await refresh();
    } finally {
      setBusy(false);
    }
  }
  return {
    save,
    busy,
    cleanupPath,
    retryCleanup: async () => {
      if (!cleanupPath) return;
      try {
        await cleanup({ data: { path: cleanupPath } });
        setCleanupPath(null);
      } catch {
        toast.error("Nettoyage impossible. Le fichier reste privé et non lié.");
      }
    },
  };
}

export function MediaLibrary({ task }: { task: GrowthTask }) {
  const list = useServerFn(listGrowthMedia);
  const sign = useServerFn(signGrowthMedia);
  const remove = useServerFn(deleteGrowthMedia);
  const cleanup = useServerFn(cleanupGrowthMedia);
  const qc = useQueryClient();
  const saver = useSaveGrowthMedia(task);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [cleanupPath, setCleanupPath] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const query = useQuery({
    queryKey: ["growth-media", task.id, task.revision],
    queryFn: () => list({ data: { taskId: task.id } }),
    retry: false,
  });
  const immutable = Boolean(task.manual_published_at) || task.status === "executed";
  async function open(id: string, download: boolean) {
    try {
      const result = await sign({ data: { id, download } });
      const url = browserMediaUrl(result.url, import.meta.env["VITE_SUPABASE_URL"]);
      if (download) {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Téléchargement impossible.");
        const blobUrl = URL.createObjectURL(await response.blob());
        const a = document.createElement("a");
        a.href = blobUrl;
        const media = query.data?.find((m) => m.id === id);
        a.download = media?.storage_path.split("/").pop() ?? "media";
        a.click();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      } else setUrls((old) => ({ ...old, [id]: url }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ouverture impossible.");
    }
  }
  async function deleteMedia(id: string) {
    if (!window.confirm("Supprimer ce média privé ? Cela révoque l’approbation du brouillon."))
      return;
    setBusy(true);
    try {
      const result = await remove({ data: { id, revision: task.revision } });
      setCleanupPath(result.cleanupPath);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["growth"] }),
        qc.invalidateQueries({ queryKey: ["growth-media"] }),
      ]);
      toast.success("Référence supprimée ; nouvelle validation requise.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Suppression impossible.");
    } finally {
      setBusy(false);
    }
  }
  if (query.isPending)
    return <p className="text-sm text-muted-foreground">Chargement des médias privés…</p>;
  if (query.error)
    return (
      <div role="alert" className="text-sm text-destructive">
        {query.error.message}{" "}
        <Button variant="ghost" size="sm" onClick={() => query.refetch()}>
          Réessayer
        </Button>
      </div>
    );
  return (
    <section className="space-y-3 border-t pt-3">
      <h4 className="text-sm font-semibold">Médias privés du brouillon</h4>
      <p className="text-xs text-muted-foreground">
        Images, slides de carrousel et vidéos rattachées à ce brouillon (types PNG, JPG, WebP, WebM,
        MP4 · 50 Mo maximum · doublons refusés). Pour modifier un visuel, recomposez-le dans le
        Studio puis remplacez-le. Téléchargement après validation uniquement.
      </p>
      {!query.data?.length && (
        <p className="text-sm text-muted-foreground">Aucun média enregistré.</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {query.data?.map((m) => (
          <article key={m.id} className="min-w-0 space-y-2 rounded-md border p-3">
            <MediaPreview
              id={m.id}
              kind={m.kind}
              revision={task.revision}
              url={urls[m.id]}
              onOpen={() => open(m.id, false)}
            />
            <p className="break-words text-xs text-muted-foreground">
              {m.mime} · {(m.size_bytes / 1024 / 1024).toFixed(2)} Mo{" "}
              {m.width && m.height ? `· ${m.width}×${m.height}` : ""}{" "}
              {m.duration_seconds ? `· ${m.duration_seconds} s` : ""} ·{" "}
              {new Date(m.created_at).toLocaleDateString("fr-SN")}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => open(m.id, false)}>
                <Eye />
                Ouvrir
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={task.status !== "approved" || !task.approved_at}
                onClick={() => open(m.id, true)}
              >
                <Download />
                Télécharger
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Supprimer le média"
                disabled={busy || saver.busy || immutable}
                onClick={() => deleteMedia(m.id)}
              >
                <Trash2 />
              </Button>
            </div>
            {!immutable && (
              <label className="block text-xs">
                Remplacer par un fichier (nouvelle validation requise)
                <input
                  className="mt-1 block w-full min-w-0 text-xs"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,video/webm,video/mp4"
                  disabled={busy || saver.busy}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f && window.confirm("Remplacer ce média et révoquer l’approbation ?"))
                      void saver.save(f, { replaceId: m.id });
                  }}
                />
              </label>
            )}
          </article>
        ))}
      </div>
      {!immutable && (
        <label className="block text-sm">
          Ajouter un média existant (50 Mo maximum)
          <input
            type="file"
            className="mt-1 block w-full min-w-0 text-sm"
            accept="image/png,image/jpeg,image/webp,video/webm,video/mp4"
            disabled={saver.busy}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void saver.save(f);
            }}
          />
        </label>
      )}
      {saver.cleanupPath && (
        <Button variant="outline" size="sm" onClick={saver.retryCleanup}>
          Réessayer le nettoyage privé
        </Button>
      )}
      {cleanupPath && (
        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            try {
              await cleanup({ data: { path: cleanupPath } });
              setCleanupPath(null);
            } catch {
              toast.error("Nettoyage impossible : le fichier reste privé.");
            }
          }}
        >
          Réessayer la suppression du fichier privé
        </Button>
      )}
    </section>
  );
}

function MediaPreview({
  id,
  kind,
  revision,
  url,
  onOpen,
}: {
  id: string;
  kind: string;
  revision: number;
  url: string | undefined;
  onOpen: () => void;
}) {
  const sign = useServerFn(signGrowthMedia);
  const preview = useQuery({
    queryKey: ["growth-media-preview", id, revision],
    queryFn: async () => {
      const result = await sign({ data: { id, download: false } });
      return browserMediaUrl(result.url, import.meta.env["VITE_SUPABASE_URL"]);
    },
    staleTime: 240000,
    refetchInterval: 240000,
    retry: false,
  });
  const src = url ?? preview.data;
  if (!src)
    return (
      <Button variant="ghost" onClick={onOpen}>
        {preview.error ? "Aperçu indisponible — réessayer" : "Chargement de l’aperçu…"}
      </Button>
    );
  return kind === "image" ? (
    <img
      src={src}
      alt="Visuel privé du brouillon"
      className="aspect-video w-full rounded-md border object-contain"
      onError={() => preview.refetch()}
    />
  ) : (
    <video
      src={src}
      controls
      preload="metadata"
      className="aspect-video w-full rounded-md border object-contain"
      onError={() => preview.refetch()}
    />
  );
}

export function SaveMediaButton({
  task,
  getBlob,
  details,
  label,
}: {
  task: GrowthTask;
  getBlob: () => Promise<Blob | null>;
  details: Partial<Pick<MediaInput, "width" | "height" | "duration">>;
  label: string;
}) {
  const saver = useSaveGrowthMedia(task);
  return (
    <div className="space-y-2">
      <Button
        disabled={saver.busy || Boolean(task.manual_published_at)}
        onClick={async () => {
          const blob = await getBlob();
          if (!blob) {
            toast.error("Aucun fichier à enregistrer.");
            return;
          }
          await saver.save(blob, details);
        }}
      >
        <Save />
        {saver.busy ? "Enregistrement…" : label}
      </Button>
      {saver.cleanupPath && (
        <Button variant="outline" size="sm" onClick={saver.retryCleanup}>
          Réessayer le nettoyage privé
        </Button>
      )}
    </div>
  );
}

/** Central library: all private media across drafts, with the draft, channel and state they belong to. */
export function CentralMediaLibrary({
  channel,
  onOpenDraft,
}: {
  channel: string;
  onOpenDraft: (taskId: string) => void;
}) {
  const list = useServerFn(listAllGrowthMedia);
  const [kind, setKind] = useState("all");
  const query = useQuery({
    queryKey: ["growth-media", "all"],
    queryFn: () => list(),
    retry: false,
  });
  const items = (query.data ?? []).filter(
    (m) =>
      (kind === "all" || m.kind === kind) &&
      (channel === "all" || m.growth_tasks?.channel === channel),
  );
  return (
    <section className="space-y-4 border-b pb-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-xl">Médias</h3>
          <p className="text-sm text-muted-foreground">
            Visuels, slides et vidéos conservés en privé, chacun rattaché à son brouillon.
          </p>
        </div>
        <select
          aria-label="Type de média"
          className="h-10 rounded-md border bg-background px-3 text-sm"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          <option value="all">Images et vidéos</option>
          <option value="image">Images</option>
          <option value="video">Vidéos</option>
        </select>
      </div>
      {query.isPending && <p className="text-sm text-muted-foreground">Chargement des médias…</p>}
      {query.error && (
        <div role="alert" className="text-sm text-destructive">
          {query.error.message}{" "}
          <Button variant="ghost" size="sm" onClick={() => query.refetch()}>
            Réessayer
          </Button>
        </div>
      )}
      {query.data && !items.length && (
        <p className="text-sm text-muted-foreground">
          Aucun média enregistré pour ce filtre. Créez-en depuis le Studio ou importez un fichier
          dans un brouillon.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((m) => (
          <article key={m.id} className="min-w-0 space-y-2">
            <MediaPreview
              id={m.id}
              kind={m.kind}
              revision={m.growth_tasks?.revision ?? 0}
              url={undefined}
              onOpen={() => query.refetch()}
            />
            <p className="truncate text-sm font-medium">
              {m.growth_tasks?.title ?? "Brouillon indisponible"}
            </p>
            <p className="break-words text-xs text-muted-foreground">
              {m.growth_tasks?.channel} · {m.growth_tasks?.format} · rév. {m.growth_tasks?.revision}{" "}
              ·{" "}
              {m.growth_tasks?.manual_published_at
                ? "Publié manuellement"
                : (statuses[m.growth_tasks?.status ?? ""] ?? "")}
              <br />
              {m.kind === "image" ? "Image" : "Vidéo"}{" "}
              {m.width && m.height ? `${m.width}×${m.height}` : ""}{" "}
              {m.duration_seconds ? `· ${m.duration_seconds} s` : ""} ·{" "}
              {(m.size_bytes / 1024 / 1024).toFixed(2)} Mo ·{" "}
              {new Date(m.created_at).toLocaleDateString("fr-SN")}
            </p>
            <Button size="sm" variant="outline" onClick={() => onOpenDraft(m.task_id)}>
              Ouvrir le brouillon
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
