import { z } from "zod";
import { describeProviderError, type GrowthAiClient } from "./ai-core";

/** Models used for media; text generation keeps its own model in ai.functions.ts. */
export const IMAGE_MODEL = "openai/gpt-image-2.5-sunburst" as const;
export const VIDEO_MODEL = "google/gemini-omni-1.2-flash" as const;
export const VIDEO_SECONDS = 8;

/** Generation sizes closest to the export formats; the Studio crops them to 1080 px wide. */
export const visualSizes = {
  square: { size: "1024x1024", width: 1024, height: 1024, target: "1080×1080" },
  portrait: { size: "1024x1280", width: 1024, height: 1280, target: "1080×1350" },
  vertical: { size: "1024x1824", width: 1024, height: 1824, target: "1080×1920" },
} as const;
export type VisualShape = keyof typeof visualSizes;

export const visualRequest = z.object({
  taskId: z.string().uuid(),
  shape: z.enum(["square", "portrait", "vertical"]),
  brief: z.string().trim().min(10).max(1500),
});
export const videoRequest = z.object({
  taskId: z.string().uuid(),
  revision: z.number().int().positive(),
  brief: z.string().trim().min(10).max(1500),
});

const rules =
  "Aucun texte, lettre, chiffre, logo, filigrane ni interface dans l'image. Aucune personne réelle identifiable, aucune célébrité, aucun drapeau ou emblème officiel, aucune marque. Style photographique éditorial sobre, lumière naturelle, composition épurée avec de larges zones calmes. Couleurs neutres et claires, touches discrètes de vert profond et de jaune chaud. Contexte : entrepreneuriat au Sénégal, scènes de travail crédibles et respectueuses.";

/** The brand text and the official logo are added by the Studio, never drawn by the model. */
export function buildVisualPrompt(input: { subject: string; brief: string; shape: VisualShape }) {
  const frame =
    input.shape === "vertical"
      ? "Cadrage vertical 9:16, sujet dans le tiers central."
      : input.shape === "portrait"
        ? "Cadrage portrait 4:5."
        : "Cadrage carré.";
  return `Image d'arrière-plan pour une publication de TERANGA STARTUP.\nSujet de la campagne : ${input.subject.slice(0, 200)}\nBrief visuel : ${input.brief}\n${frame}\n${rules}`;
}
export function buildVideoPrompt(input: { subject: string; brief: string }) {
  return `Plan vidéo vertical 9:16 de ${VIDEO_SECONDS} secondes, sans parole ni musique imposée, pour TERANGA STARTUP.\nSujet : ${input.subject.slice(0, 200)}\nDescription : ${input.brief}\nMouvement de caméra lent et stable. ${rules}`;
}

export type MediaTaskRow = {
  title: string;
  author_id: string;
  revision: number;
  task_type: string;
  status: string;
  manual_published_at: string | null;
};
export function assertEditableDraft(task: MediaTaskRow | null, userId: string, revision?: number) {
  if (
    !task ||
    task.author_id !== userId ||
    task.task_type !== "Contenu" ||
    task.manual_published_at ||
    task.status === "executed" ||
    (revision !== undefined && task.revision !== revision)
  )
    throw new Error("Brouillon non modifiable ou révision obsolète : rechargez Growth.");
  return task;
}

export type GatewayFailure = { httpStatus?: number | undefined; message?: string | undefined };
export type VisualResult = { image: string | null; error: string | null };
type Deps = {
  client: GrowthAiClient;
  userId: string;
  apiKey: string | undefined;
  toFailure: (err: unknown) => GatewayFailure | null;
};
export const NOT_CONFIGURED =
  "Génération à configurer : le secret serveur LOVABLE_API_KEY (Lovable AI) est absent. L'import de vos propres médias reste disponible.";

/** Shared gate: admin only, no call while the AI is paused or unconfigured, provider denials pause the AI. */
export async function guardedMediaCall<T>(
  deps: Deps,
  call: () => Promise<T>,
): Promise<{ value: T | null; error: string | null }> {
  const { data: admin, error } = await deps.client.rpc("has_role", {
    _user_id: deps.userId,
    _role: "admin",
  });
  if (error || admin !== true) throw new Error("Accès réservé aux administrateurs.");
  const settings = await deps.client.getSettings();
  if (settings.error) throw new Error("Paramètres Growth indisponibles.");
  const paused = settings.data?.["ai_pause_reason"];
  if (typeof paused === "string" && paused)
    return { value: null, error: `IA en pause : ${paused}` };
  if (!deps.apiKey) return { value: null, error: NOT_CONFIGURED };
  try {
    return { value: await call(), error: null };
  } catch (err) {
    const failure = deps.toFailure(err);
    if (!failure) throw err;
    const { message, pause } = describeProviderError({ status: failure.httpStatus });
    const text = message.replace(
      " Aucune proposition n’a été enregistrée.",
      " Aucun média n’a été créé.",
    );
    if (pause) await deps.client.pauseAi(text);
    return { value: null, error: text };
  }
}

export async function runGrowthVisual(
  deps: Deps & { generate: () => Promise<string | undefined> },
): Promise<VisualResult> {
  const result = await guardedMediaCall(deps, deps.generate);
  if (result.error) return { image: null, error: result.error };
  if (!result.value)
    return {
      image: null,
      error:
        "Le service n’a renvoyé aucune image (refus ou réponse vide). Aucun média n’a été créé.",
    };
  return { image: `data:image/jpeg;base64,${result.value}`, error: null };
}

export type VideoJobStatus = "queued" | "in_progress" | "saving" | "saved" | "failed";
/** Maps the provider state to the stored state; a finished video is only « saved » once stored privately. */
export function nextVideoStatus(
  current: VideoJobStatus,
  provider: string | undefined,
): VideoJobStatus {
  if (current === "saved" || current === "failed" || current === "saving") return current;
  if (provider === "completed") return "saving";
  if (provider === "failed") return "failed";
  return provider === "in_progress" ? "in_progress" : current;
}
export const videoStatusLabel: Record<VideoJobStatus, string> = {
  queued: "En file d’attente",
  in_progress: "Génération en cours",
  saving: "Enregistrement privé en cours",
  saved: "Vidéo enregistrée dans les médias du brouillon",
  failed: "Échec",
};
