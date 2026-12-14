import { z } from "zod";

export const MEDIA_BUCKET = "growth-media";
export const MEDIA_LIMIT = 50 * 1024 * 1024;
export const SIGNED_MEDIA_SECONDS = 300;
export const mediaMime = z.enum([
  "image/png",
  "image/jpeg",
  "image/webp",
  "video/webm",
  "video/mp4",
]);
export const mediaInput = z
  .object({
    taskId: z.string().uuid(),
    revision: z.number().int().positive(),
    mime: mediaMime,
    size: z.number().int().positive().max(MEDIA_LIMIT),
    width: z.number().int().positive().max(8192).optional(),
    height: z.number().int().positive().max(8192).optional(),
    duration: z.number().positive().max(3600).optional(),
    replaceId: z.string().uuid().optional(),
  })
  .refine(
    (v) => v.mime.startsWith("video/") || v.duration === undefined,
    "Durée réservée aux vidéos",
  );
export type MediaInput = z.infer<typeof mediaInput>;
const extensions = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "video/webm": "webm",
  "video/mp4": "mp4",
} as const;
export function mediaPath(userId: string, taskId: string, id: string, mime: MediaInput["mime"]) {
  z.string().uuid().parse(userId);
  z.string().uuid().parse(taskId);
  z.string().uuid().parse(id);
  return `${userId}/${taskId}/${id}.${extensions[mime]}`;
}
export type MediaTask = {
  author_id: string;
  revision: number;
  task_type: string;
  status: string;
  manual_published_at: string | null;
  approved_at: string | null;
};
export function requireMediaAccess(
  admin: boolean,
  userId: string,
  task: MediaTask | null,
  revision?: number,
) {
  if (!admin || !userId || !task) throw new Error("Accès réservé aux administrateurs.");
  if (
    revision !== undefined &&
    (task.author_id !== userId ||
      task.revision !== revision ||
      task.task_type !== "Contenu" ||
      task.manual_published_at ||
      task.status === "executed")
  )
    throw new Error("Brouillon non modifiable ou révision obsolète : rechargez Growth.");
}

/** Browser orchestration: upload once, commit the reference, clean unlinked files on failure. */
export async function persistMedia(
  blob: Blob,
  input: MediaInput,
  io: {
    prepare: (input: MediaInput) => Promise<{ id: string; path: string; token: string }>;
    upload: (path: string, token: string, blob: Blob) => Promise<void>;
    attach: (
      input: MediaInput & { id: string; path: string },
    ) => Promise<{ oldPath: string | null }>;
    cleanup: (path: string) => Promise<void>;
  },
) {
  mediaInput.parse(input);
  if (blob.size !== input.size || blob.type.split(";")[0] !== input.mime)
    throw new Error("Fichier et métadonnées incohérents.");
  const prepared = await io.prepare(input);
  try {
    await io.upload(prepared.path, prepared.token, blob);
  } catch {
    throw new Error("Téléversement impossible : aucun média lié. Réessayez.");
  }
  let result: { oldPath: string | null };
  try {
    result = await io.attach({ ...input, id: prepared.id, path: prepared.path });
  } catch (error) {
    try {
      await io.cleanup(prepared.path);
    } catch {
      throw new Error(
        "Liaison échouée et nettoyage impossible. Un fichier privé non lié peut rester ; réessayez le nettoyage.",
      );
    }
    throw error;
  }
  if (result.oldPath) {
    try {
      await io.cleanup(result.oldPath);
    } catch {
      return { cleanupPath: result.oldPath };
    }
  }
  return { cleanupPath: null };
}

/** Signed server URLs use the browser-facing endpoint, never the sandbox-internal origin. */
export function browserMediaUrl(signedUrl: string, endpoint: string) {
  const url = new URL(signedUrl);
  const base = new URL(endpoint);
  if (!url.pathname.includes("/storage/v1/object/sign/growth-media/"))
    throw new Error("Adresse média invalide.");
  return `${base.origin}${base.pathname.replace(/\/$/, "")}${url.pathname}${url.search}`;
}
