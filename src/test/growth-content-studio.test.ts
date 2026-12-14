import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { buildInstructions, buildUserPrompt } from "@/lib/growth/ai-core";
import {
  MAX_SLIDES,
  channelGuide,
  parseGenerated,
  previewSpec,
  publicText,
  slidesFromBody,
  truncateFor,
} from "@/lib/growth/channel-guide";
import { channels, statuses } from "@/lib/growth/schema";
import { VISUAL_MARGIN, fitLines, visualLayout, visualTemplates } from "@/lib/growth/studio";
import {
  NOT_CONFIGURED,
  assertEditableDraft,
  buildVideoPrompt,
  buildVisualPrompt,
  nextVideoStatus,
  runGrowthVisual,
  videoRequest,
  visualRequest,
  visualSizes,
} from "@/lib/growth/visual-core";

const uid = "11111111-1111-4111-8111-111111111111";
const task = {
  title: "Sujet",
  author_id: uid,
  revision: 3,
  task_type: "Contenu",
  status: "draft",
  manual_published_at: null,
};
function deps(over: { admin?: boolean; paused?: string | null; apiKey?: string | undefined } = {}) {
  const pauseAi = vi.fn(async () => null);
  return {
    pauseAi,
    base: {
      userId: uid,
      apiKey: "apiKey" in over ? over.apiKey : "key",
      toFailure: (err: unknown) =>
        err && typeof err === "object" && "httpStatus" in err
          ? { httpStatus: (err as { httpStatus: number }).httpStatus }
          : null,
      client: {
        rpc: async () => ({ data: over.admin ?? true, error: null }),
        getSettings: async () => ({ data: { ai_pause_reason: over.paused ?? null }, error: null }),
        pauseAi,
      },
    },
  };
}

describe("textes par canal", () => {
  it("donne à chaque canal des règles de longueur et de ton différentes", () => {
    const guides = channels.map((c) => channelGuide(c, c === "TikTok" ? "Reel" : "Post"));
    expect(new Set(guides).size).toBe(4);
    expect(channelGuide("LinkedIn", "Post")).toContain("900 à 1300 caractères");
    expect(channelGuide("Facebook", "Post")).toContain("400 à 700 caractères");
    expect(channelGuide("Instagram", "Post")).toContain("8 à 12 hashtags");
    expect(channelGuide("TikTok", "Reel")).toContain("Scène N");
  });
  it("décrit carrousel et story dans la demande envoyée à l'IA", () => {
    const base = {
      title: "Sujet test",
      task_type: "Contenu",
      objective: "Inscriptions",
      audience: "Entrepreneurs",
      tone: "Pro",
      body: "",
    } as const;
    const carousel = buildUserPrompt({
      ...base,
      channel: "Instagram",
      format: "Carrousel",
    } as never);
    expect(carousel).toContain("Slide N : titre — texte");
    expect(carousel).toContain(`jamais plus de ${MAX_SLIDES}`);
    expect(buildUserPrompt({ ...base, channel: "Facebook", format: "Story" } as never)).toContain(
      "Panneau N",
    );
    expect(buildInstructions(null)).toContain("===ACCROCHE===");
    expect(buildInstructions(null)).toContain("0 FCFA");
  });
  it("répartit la réponse en accroche, texte, hashtags et brief visuel", () => {
    const parsed = parseGenerated(
      "===ACCROCHE===\nVotre idée mérite un plan.\n===TEXTE===\nLigne 1\nLigne 2\n===HASHTAGS===\n#Senegal\n#Entrepreneuriat\n===BRIEF VISUEL===\nAtelier lumineux\n===A VALIDER===\nVérifier le lien",
    );
    expect(parsed.hook).toBe("Votre idée mérite un plan.");
    expect(parsed.hashtags).toBe("#Senegal #Entrepreneuriat");
    expect(parsed.visual_brief).toBe("Atelier lumineux");
    expect(parsed.body.startsWith("Ligne 1\nLigne 2")).toBe(true);
    expect(publicText(parsed.body)).toBe("Ligne 1\nLigne 2");
  });
  it("garde tout le texte dans le brouillon quand la réponse n'est pas structurée", () => {
    expect(parseGenerated("Texte libre sans marqueur")).toEqual({
      hook: "",
      body: "Texte libre sans marqueur",
      hashtags: "",
      visual_brief: "",
    });
  });
  it("lit au plus dix slides de carrousel", () => {
    const body = Array.from(
      { length: 14 },
      (_, i) => `Slide ${i + 1} : Titre ${i + 1} — texte ${i + 1}`,
    ).join("\n");
    const slides = slidesFromBody(body);
    expect(slides).toHaveLength(10);
    expect(slides[0]).toEqual({ title: "Titre 1", text: "texte 1" });
    expect(slidesFromBody("Panneau 1 : Bonjour")).toEqual([{ title: "Bonjour", text: "" }]);
  });
});

describe("aperçus et gabarits", () => {
  it("applique le bon ratio et la coupure propre à chaque réseau", () => {
    expect(previewSpec("TikTok", "Reel").ratio).toBe("9 / 16");
    expect(previewSpec("Instagram", "Story").ratio).toBe("9 / 16");
    expect(previewSpec("Instagram", "Carrousel").ratio).toBe("4 / 5");
    expect(previewSpec("LinkedIn", "Post").ratio).toBe("1 / 1");
    expect(previewSpec("LinkedIn", "Post").truncate).toBe(210);
    expect(previewSpec("Instagram", "Post").truncate).toBe(125);
    const cut = truncateFor("a".repeat(300), previewSpec("LinkedIn", "Post"));
    expect(cut).toEqual({ shown: "a".repeat(210), cut: true });
    expect(truncateFor("court", previewSpec("Facebook", "Post")).cut).toBe(false);
  });
  it("exporte en 1080×1080, 1080×1350 et 1080×1920", () => {
    expect(
      [visualTemplates.square, visualTemplates.portrait, visualTemplates.vertical].map(
        (t) => `${t.width}x${t.height}`,
      ),
    ).toEqual(["1080x1080", "1080x1350", "1080x1920"]);
    expect(Object.values(visualSizes).map((s) => s.target)).toEqual([
      "1080×1080",
      "1080×1350",
      "1080×1920",
    ]);
  });
  it("garde logo, image, texte et CTA dans les marges pour chaque format", () => {
    for (const t of Object.values(visualTemplates))
      for (const hasImage of [false, true]) {
        const g = visualLayout(t.width, t.height, hasImage);
        const boxes = [g.logo, g.text, g.cta, ...(g.image ? [g.image] : [])];
        for (const b of boxes) {
          expect(b.x).toBeGreaterThanOrEqual(VISUAL_MARGIN);
          expect(b.x + b.w).toBeLessThanOrEqual(t.width - VISUAL_MARGIN);
          expect(b.y).toBeGreaterThanOrEqual(VISUAL_MARGIN - 16);
          expect(b.y + b.h).toBeLessThanOrEqual(t.height - VISUAL_MARGIN);
        }
        expect(g.text.h).toBeGreaterThan(150);
        expect(g.text.y + g.text.h).toBeLessThan(g.cta.y);
        if (g.image) expect(g.image.y + g.image.h).toBeLessThan(g.text.y);
      }
  });
  it("réduit puis coupe un texte trop long au lieu de le laisser déborder", () => {
    const measure = (text: string, size: number) => text.length * size * 0.5;
    const short = fitLines(measure, "Titre court", 920, 3, [72, 64]);
    expect(short).toMatchObject({ size: 72, truncated: false });
    const long = fitLines(measure, "mot ".repeat(80), 920, 3, [72, 64, 56]);
    expect(long.truncated).toBe(true);
    expect(long.lines).toHaveLength(3);
    expect(long.lines[2]?.endsWith("…")).toBe(true);
    for (const line of long.lines) expect(measure(line, long.size)).toBeLessThanOrEqual(920);
  });
});

describe("génération de visuels et de vidéos", () => {
  it("demande une image sans texte ni logo, dans le bon cadrage", () => {
    const prompt = buildVisualPrompt({
      subject: "Financer son projet",
      brief: "Atelier de couture à Thiès",
      shape: "vertical",
    });
    expect(prompt).toContain("Aucun texte, lettre, chiffre, logo");
    expect(prompt).toContain("Aucune personne réelle identifiable");
    expect(prompt).toContain("9:16");
    expect(buildVideoPrompt({ subject: "S", brief: "Plan lent" })).toContain("vertical 9:16");
  });
  it("valide les demandes côté serveur", () => {
    expect(
      visualRequest.safeParse({ taskId: uid, shape: "wide", brief: "Un brief assez long" }).success,
    ).toBe(false);
    expect(visualRequest.safeParse({ taskId: uid, shape: "square", brief: "court" }).success).toBe(
      false,
    );
    expect(videoRequest.safeParse({ taskId: uid, brief: "Un brief assez long" }).success).toBe(
      false,
    );
  });
  it("refuse un non-administrateur sans appeler le service", async () => {
    const generate = vi.fn(async () => "abc");
    const d = deps({ admin: false });
    await expect(runGrowthVisual({ ...d.base, generate })).rejects.toThrow("administrateurs");
    expect(generate).not.toHaveBeenCalled();
  });
  it("affiche « Génération à configurer » sans clé et ne simule aucune image", async () => {
    const generate = vi.fn(async () => "abc");
    const result = await runGrowthVisual({ ...deps({ apiKey: undefined }).base, generate });
    expect(result).toEqual({ image: null, error: NOT_CONFIGURED });
    expect(NOT_CONFIGURED).toContain("Génération à configurer");
    expect(generate).not.toHaveBeenCalled();
  });
  it("ne génère rien quand l'IA est en pause", async () => {
    const generate = vi.fn(async () => "abc");
    const result = await runGrowthVisual({
      ...deps({ paused: "Pause manuelle du CEO" }).base,
      generate,
    });
    expect(result.image).toBeNull();
    expect(result.error).toContain("IA en pause");
    expect(generate).not.toHaveBeenCalled();
  });
  it("renvoie l'image réelle, ou une erreur quand la réponse est vide", async () => {
    const ok = await runGrowthVisual({ ...deps().base, generate: async () => "QUJD" });
    expect(ok).toEqual({ image: "data:image/jpeg;base64,QUJD", error: null });
    const empty = await runGrowthVisual({ ...deps().base, generate: async () => undefined });
    expect(empty.image).toBeNull();
    expect(empty.error).toContain("aucune image");
  });
  it("met l'IA en pause quand les crédits sont épuisés, pas sur une limite de débit", async () => {
    const credits = deps();
    const r402 = await runGrowthVisual({
      ...credits.base,
      generate: async () => Promise.reject({ httpStatus: 402 }),
    });
    expect(r402.error).toContain("Aucun média n’a été créé");
    expect(credits.pauseAi).toHaveBeenCalledOnce();
    const rate = deps();
    const r429 = await runGrowthVisual({
      ...rate.base,
      generate: async () => Promise.reject({ httpStatus: 429 }),
    });
    expect(r429.image).toBeNull();
    expect(rate.pauseAi).not.toHaveBeenCalled();
  });
  it("n'autorise que l'auteur d'un brouillon de contenu non publié, à la bonne révision", () => {
    expect(assertEditableDraft(task, uid, 3)).toBe(task);
    expect(() => assertEditableDraft(task, uid, 2)).toThrow("révision obsolète");
    expect(() => assertEditableDraft(task, "22222222-2222-4222-8222-222222222222")).toThrow();
    expect(() =>
      assertEditableDraft({ ...task, manual_published_at: "2026-01-01" }, uid),
    ).toThrow();
    expect(() => assertEditableDraft({ ...task, task_type: "Stratégie" }, uid)).toThrow();
    expect(() => assertEditableDraft(null, uid)).toThrow();
  });
  it("ne déclare une vidéo enregistrée qu'après son stockage privé", () => {
    expect(nextVideoStatus("queued", "in_progress")).toBe("in_progress");
    expect(nextVideoStatus("in_progress", "completed")).toBe("saving");
    expect(nextVideoStatus("in_progress", "failed")).toBe("failed");
    expect(nextVideoStatus("saved", "failed")).toBe("saved");
    expect(nextVideoStatus("failed", "completed")).toBe("failed");
    expect(nextVideoStatus("queued", undefined)).toBe("queued");
  });
});

describe("validation et accès", () => {
  it("affiche les quatre états brouillon, à valider, validé, refusé", () => {
    expect(statuses).toMatchObject({
      draft: "Brouillon",
      pending: "À valider",
      approved: "Validé",
      rejected: "Refusé",
    });
  });
  it("réserve le suivi des vidéos aux administrateurs, sans suppression ni accès visiteur", () => {
    const sql = readFileSync("drizzle/migrations/0034_growth_video_jobs.sql", "utf8");
    expect(sql).toContain("ENABLE ROW LEVEL SECURITY");
    expect(sql).toContain(
      "GRANT SELECT, INSERT, UPDATE ON public.growth_video_jobs TO authenticated",
    );
    expect(sql).not.toMatch(/TO anon/);
    expect(sql).not.toMatch(/GRANT[^;]*DELETE[^;]*authenticated/);
    expect(sql).toContain("author_id = (select auth.uid())");
    expect(sql).toContain("growth_video_jobs_audit");
  });
  it("garde les clés et le service IA hors du navigateur, et refuse les doublons", () => {
    const studio = readFileSync("src/components/growth/Studio.tsx", "utf8");
    expect(studio).not.toMatch(/LOVABLE_API_KEY|@lovable\.dev\/ai-gateway/);
    expect(studio).toContain("teranga_startup_logo.png.asset.json");
    const fns = readFileSync("src/lib/growth/visual.functions.ts", "utf8");
    expect(fns.match(/\.middleware\(\[requireSupabaseAuth\]\)/g)).toHaveLength(4);
    expect(fns).toContain('process.env["LOVABLE_API_KEY"]');
    expect(readFileSync("src/lib/growth/media.functions.ts", "utf8")).toContain("Doublon");
  });
});
