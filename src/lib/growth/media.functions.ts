import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  MEDIA_BUCKET,
  SIGNED_MEDIA_SECONDS,
  mediaInput,
  mediaPath,
  requireMediaAccess,
} from "./media";

async function authorize(
  db: SupabaseClient<Database>,
  userId: string,
  taskId: string,
  revision?: number,
) {
  const role = await db.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (role.error || role.data !== true) throw new Error("Accès réservé aux administrateurs.");
  const result = await db.from("growth_tasks").select("*").eq("id", taskId).single();
  requireMediaAccess(true, userId, result.error ? null : result.data, revision);
  if (!result.data) throw new Error("Brouillon introuvable.");
  return result.data;
}
export const prepareGrowthMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => mediaInput.parse(input))
  .handler(async ({ data, context }) => {
    await authorize(context.supabase, context.userId, data.taskId, data.revision);
    if (!data.replaceId) {
      const same = await context.supabase
        .from("growth_media")
        .select("id")
        .eq("task_id", data.taskId)
        .eq("mime", data.mime)
        .eq("size_bytes", data.size)
        .limit(1);
      if (same.error) throw new Error("Médias privés indisponibles.");
      if (same.data.length)
        throw new Error(
          "Doublon : un fichier identique (type et taille) est déjà lié à ce brouillon.",
        );
    }
    const id = crypto.randomUUID();
    const path = mediaPath(context.userId, data.taskId, id, data.mime);
    const result = await context.supabase.storage
      .from(MEDIA_BUCKET)
      .createSignedUploadUrl(path, { upsert: false });
    if (result.error || !result.data)
      throw new Error("Stockage privé indisponible : téléversement non démarré.");
    return { id, path, token: result.data.token };
  });
export const attachGrowthMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => {
    const extra = z.object({ id: z.string().uuid(), path: z.string().max(200) }).parse(input);
    return { ...mediaInput.parse(input), ...extra };
  })
  .handler(async ({ data, context }) => {
    await authorize(context.supabase, context.userId, data.taskId, data.revision);
    if (data.path !== mediaPath(context.userId, data.taskId, data.id, data.mime))
      throw new Error("Chemin média non autorisé.");
    const result = await context.supabase.rpc("save_growth_media", {
      p_task_id: data.taskId,
      p_revision: data.revision,
      p_media: {
        id: data.id,
        path: data.path,
        mime: data.mime,
        kind: data.mime.startsWith("image/") ? "image" : "video",
        size: data.size,
        width: data.width ?? null,
        height: data.height ?? null,
        duration: data.duration ?? null,
      },
      p_replace_id: (data.replaceId ?? null) as unknown as string,
    });
    if (result.error)
      throw new Error("Liaison impossible : rechargez le brouillon et vérifiez ses droits.");
    return { oldPath: result.data || null };
  });
export const cleanupGrowthMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        path: z
          .string()
          .regex(/^[0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(png|jpg|webp|webm|mp4)$/),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || role.data !== true || !data.path.startsWith(`${context.userId}/`))
      throw new Error("Nettoyage non autorisé.");
    const linked = await context.supabase
      .from("growth_media")
      .select("id")
      .eq("storage_path", data.path)
      .maybeSingle();
    if (linked.error || linked.data)
      throw new Error("Un média lié ne peut pas être supprimé directement.");
    const result = await context.supabase.storage.from(MEDIA_BUCKET).remove([data.path]);
    if (result.error) throw new Error("Nettoyage du fichier privé impossible.");
    return null;
  });
export const listGrowthMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ taskId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await authorize(context.supabase, context.userId, data.taskId);
    const result = await context.supabase
      .from("growth_media")
      .select("*")
      .eq("task_id", data.taskId)
      .order("created_at", { ascending: false });
    if (result.error) throw new Error("Médias privés indisponibles.");
    return result.data;
  });
export const signGrowthMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ id: z.string().uuid(), download: z.boolean().default(false) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || role.data !== true) throw new Error("Accès réservé aux administrateurs.");
    const media = await context.supabase
      .from("growth_media")
      .select("*")
      .eq("id", data.id)
      .single();
    if (media.error || !media.data) throw new Error("Média introuvable.");
    const task = await authorize(context.supabase, context.userId, media.data.task_id);
    if (data.download && (task.status !== "approved" || !task.approved_at))
      throw new Error("Approbation actuelle requise avant export.");
    const result = await context.supabase.storage
      .from(MEDIA_BUCKET)
      .createSignedUrl(media.data.storage_path, SIGNED_MEDIA_SECONDS, { download: data.download });
    if (result.error || !result.data) throw new Error("Ouverture du média impossible.");
    return { url: result.data.signedUrl, expiresIn: SIGNED_MEDIA_SECONDS };
  });
export const deleteGrowthMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ id: z.string().uuid(), revision: z.number().int().positive() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const result = await context.supabase.rpc("delete_growth_media", {
      p_id: data.id,
      p_revision: data.revision,
    });
    if (result.error || !result.data)
      throw new Error("Suppression non autorisée ou révision obsolète.");
    const removal = await context.supabase.storage.from(MEDIA_BUCKET).remove([result.data]);
    return { cleanupPath: removal.error ? result.data : null };
  });
/** Central library: every private medium with the draft, channel and state it belongs to. */
export const listAllGrowthMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || role.data !== true) throw new Error("Accès réservé aux administrateurs.");
    const result = await context.supabase
      .from("growth_media")
      .select(
        "id,task_id,mime,kind,size_bytes,width,height,duration_seconds,created_at,growth_tasks(title,channel,format,status,revision,approved_at,manual_published_at)",
      )
      .order("created_at", { ascending: false })
      .order("id")
      .limit(200);
    if (result.error) throw new Error("Bibliothèque de médias indisponible.");
    return result.data;
  });
