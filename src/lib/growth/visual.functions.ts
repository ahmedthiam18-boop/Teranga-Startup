import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import type { GrowthAiClient } from "./ai-core";
import { MEDIA_BUCKET, MEDIA_LIMIT, mediaPath } from "./media";
import {
  IMAGE_MODEL,
  VIDEO_MODEL,
  VIDEO_SECONDS,
  assertEditableDraft,
  buildVideoPrompt,
  buildVisualPrompt,
  guardedMediaCall,
  nextVideoStatus,
  runGrowthVisual,
  videoRequest,
  visualRequest,
  visualSizes,
  type VideoJobStatus,
} from "./visual-core";

type Db = SupabaseClient<Database>;
function aiClient(db: Db, userId: string): GrowthAiClient {
  return {
    rpc: (fn, args) => db.rpc(fn, args),
    getSettings: () => db.from("growth_settings").select("*").maybeSingle() as never,
    pauseAi: (reason) =>
      db
        .from("growth_settings")
        .upsert({ id: "brand", ai_pause_reason: reason, updated_by: userId }),
  };
}
async function loadTask(db: Db, id: string) {
  const result = await db.from("growth_tasks").select("*").eq("id", id).maybeSingle();
  if (result.error) throw new Error("Brouillon indisponible.");
  return result.data;
}
async function toFailure(err: unknown) {
  const { GatewayError } = await import("@lovable.dev/ai-gateway");
  return err instanceof GatewayError ? { httpStatus: err.httpStatus, message: err.message } : null;
}

/** Returns an unsaved background image. Nothing is stored until the administrator keeps the composed visual. */
export const generateGrowthVisual = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => visualRequest.parse(input))
  .handler(async ({ data, context }) => {
    const db = context.supabase;
    let failure: Awaited<ReturnType<typeof toFailure>> = null;
    return runGrowthVisual({
      client: aiClient(db, context.userId),
      userId: context.userId,
      apiKey: process.env["LOVABLE_API_KEY"],
      toFailure: () => failure,
      generate: async () => {
        const task = assertEditableDraft(await loadTask(db, data.taskId), context.userId);
        const { generateImage } = await import("@lovable.dev/ai-gateway");
        try {
          const result = await generateImage({
            model: IMAGE_MODEL,
            prompt: buildVisualPrompt({
              subject: task.title,
              brief: data.brief,
              shape: data.shape,
            }),
            size: visualSizes[data.shape].size,
            quality: "medium",
            output_format: "jpeg",
            output_compression: 85,
            n: 1,
          });
          return result.data?.[0]?.b64_json;
        } catch (err) {
          failure = await toFailure(err);
          throw err;
        }
      },
    });
  });

const providerJob = z.object({
  id: z.string().min(1).max(300),
  status: z.string(),
  progress: z.number().optional(),
  error: z.object({ message: z.string() }).partial().optional(),
});
const jobColumns = "id,task_id,status,error,media_id,duration_seconds,created_at,updated_at";

/** Starts one paid video job for a draft, on an explicit administrator action only. */
export const startGrowthVideo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => videoRequest.parse(input))
  .handler(async ({ data, context }) => {
    const db = context.supabase;
    let failure: Awaited<ReturnType<typeof toFailure>> = null;
    const result = await guardedMediaCall(
      {
        client: aiClient(db, context.userId),
        userId: context.userId,
        apiKey: process.env["LOVABLE_API_KEY"],
        toFailure: () => failure,
      },
      async () => {
        const task = assertEditableDraft(
          await loadTask(db, data.taskId),
          context.userId,
          data.revision,
        );
        const active = await db
          .from("growth_video_jobs")
          .select("id")
          .eq("task_id", data.taskId)
          .in("status", ["queued", "in_progress", "saving"])
          .limit(1);
        if (active.error) throw new Error("Suivi des vidéos indisponible.");
        if (active.data.length)
          throw new Error("Une génération vidéo est déjà en cours pour ce brouillon.");
        const prompt = buildVideoPrompt({ subject: task.title, brief: data.brief });
        const { generateVideo } = await import("@lovable.dev/ai-gateway");
        let created: z.infer<typeof providerJob>;
        try {
          created = providerJob.parse(
            await generateVideo({
              model: VIDEO_MODEL,
              input: prompt,
              response_format: {
                type: "video",
                duration: `${VIDEO_SECONDS}s`,
                resolution: "720p",
                aspect_ratio: "9:16",
              },
            }),
          );
        } catch (err) {
          failure = await toFailure(err);
          throw err;
        }
        const row = await db
          .from("growth_video_jobs")
          .insert({
            task_id: data.taskId,
            provider_job_id: created.id,
            model: VIDEO_MODEL,
            prompt,
            duration_seconds: VIDEO_SECONDS,
            status: created.status === "in_progress" ? "in_progress" : "queued",
          })
          .select(jobColumns)
          .single();
        if (row.error)
          throw new Error(
            "La génération a démarré mais son suivi n’a pas pu être enregistré. Ne relancez pas : rechargez Growth.",
          );
        return row.data;
      },
    );
    return { job: result.value, error: result.error };
  });

export const listGrowthVideoJobs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ taskId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const result = await context.supabase
      .from("growth_video_jobs")
      .select(jobColumns)
      .eq("task_id", data.taskId)
      .order("created_at", { ascending: false })
      .limit(10);
    if (result.error) throw new Error("Suivi des vidéos indisponible.");
    return result.data;
  });

/** One status lookup; a completed video is copied once into private storage and linked to its draft. */
export const checkGrowthVideo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const db = context.supabase;
    const role = await db.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || role.data !== true) throw new Error("Accès réservé aux administrateurs.");
    const found = await db.from("growth_video_jobs").select("*").eq("id", data.id).maybeSingle();
    if (found.error || !found.data || found.data.author_id !== context.userId)
      throw new Error("Demande vidéo introuvable.");
    const job = found.data;
    const current = job.status as VideoJobStatus;
    if (current === "saved" || current === "failed" || current === "saving")
      return { status: current, progress: 100, error: job.error };
    const { getVideo, downloadVideo } = await import("@lovable.dev/ai-gateway");
    let remote: z.infer<typeof providerJob>;
    try {
      remote = providerJob.parse(await getVideo(job.provider_job_id));
    } catch {
      return {
        status: current,
        progress: 0,
        error: "État de la génération momentanément indisponible.",
      };
    }
    const next = nextVideoStatus(current, remote.status);
    const set = (patch: { status: VideoJobStatus; error?: string; media_id?: string }) =>
      db.from("growth_video_jobs").update(patch).eq("id", job.id);
    if (next === "failed") {
      const message = (remote.error?.message ?? "La génération vidéo a échoué.").slice(0, 900);
      await set({ status: "failed", error: message });
      return { status: next, progress: 0, error: message };
    }
    if (next !== "saving") {
      if (next !== current) await set({ status: next });
      return { status: next, progress: remote.progress ?? 0, error: "" };
    }
    // Claim the save so two open tabs never store the same video twice.
    const claim = await db
      .from("growth_video_jobs")
      .update({ status: "saving", error: "" })
      .eq("id", job.id)
      .in("status", ["queued", "in_progress"])
      .select("id");
    if (claim.error || !claim.data.length)
      return { status: "saving" as const, progress: 100, error: "" };
    let path: string | null = null;
    try {
      const task = assertEditableDraft(await loadTask(db, job.task_id), context.userId);
      const blob = await (await downloadVideo(job.provider_job_id)).blob();
      if (!blob.size || blob.size > MEDIA_LIMIT)
        throw new Error("Vidéo vide ou supérieure à 50 Mo.");
      const id = crypto.randomUUID();
      path = mediaPath(context.userId, job.task_id, id, "video/mp4");
      const upload = await db.storage
        .from(MEDIA_BUCKET)
        .upload(path, blob, { contentType: "video/mp4", upsert: false });
      if (upload.error) throw new Error("Stockage privé indisponible.");
      const saved = await db.rpc("save_growth_media", {
        p_task_id: job.task_id,
        p_revision: task.revision,
        p_media: {
          id,
          path,
          mime: "video/mp4",
          kind: "video",
          size: blob.size,
          width: 720,
          height: 1280,
          duration: job.duration_seconds,
        },
        p_replace_id: null as unknown as string,
      });
      if (saved.error) throw new Error("Liaison au brouillon impossible.");
      await set({ status: "saved", media_id: id });
      return { status: "saved" as const, progress: 100, error: "" };
    } catch (err) {
      if (path) await db.storage.from(MEDIA_BUCKET).remove([path]);
      const message = `${err instanceof Error ? err.message : "Enregistrement impossible."} La vidéo reste disponible 48 h chez le service : réessayez l’enregistrement.`;
      await set({ status: "in_progress", error: message.slice(0, 900) });
      return { status: "in_progress" as const, progress: 100, error: message };
    }
  });
