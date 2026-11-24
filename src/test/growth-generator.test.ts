import { describe, expect, it, vi } from "vitest";
import { proposalSchema } from "@/lib/growth/schema";
import { buildUserPrompt, runGrowthGeneration } from "@/lib/growth/ai-core";
import { approvedForTransfer, channelFormats } from "@/lib/growth/acquisition";

const base = {
  title: "Campagne inscription",
  task_type: "Contenu",
  objective: "Maximiser les inscriptions gratuites",
  audience: "Entrepreneurs au Sénégal",
  tone: "Professionnel",
  pillar: "",
  body: "",
  hook: "",
  visual_brief: "",
  hashtags: "",
  cta_url: "",
};
const admin = {
  rpc: vi.fn(async () => ({ data: true, error: null })),
  getSettings: async () => ({ data: {}, error: null }),
  pauseAi: vi.fn(async () => null),
};

describe("Growth multichannel generator", () => {
  it("accepts the 4 networks", () => {
    for (const channel of ["LinkedIn", "Facebook", "Instagram", "TikTok"]) {
      const format = channel === "TikTok" ? "Reel" : "Carrousel";
      expect(proposalSchema.safeParse({ ...base, channel, format }).success).toBe(true);
    }
  });
  it("TikTok accepts short video only", () => {
    expect(channelFormats("TikTok")).toEqual(["Reel"]);
    for (const format of ["Post", "Carrousel", "Story"]) {
      expect(proposalSchema.safeParse({ ...base, channel: "TikTok", format }).success).toBe(false);
    }
  });
  it("sends channel, format and empty CTA to the engine without inventing a link", () => {
    const prompt = buildUserPrompt(
      proposalSchema.parse({ ...base, channel: "TikTok", format: "Reel" }),
    );
    expect(prompt).toContain("Canal : TikTok");
    expect(prompt).toContain("Format : Reel");
    expect(prompt).toMatch(/CTA vérifié \(vide = aucun lien\) : $/m);
  });
  it("returns a clear error and never calls the engine when the key is missing", async () => {
    const generate = vi.fn();
    const r = await runGrowthGeneration({
      client: admin,
      userId: "u",
      apiKey: undefined,
      generate,
      toProviderError: () => null,
      input: { ...base, channel: "Facebook", format: "Post" },
    });
    expect(r).toEqual({ text: "", error: "La génération IA n’est pas configurée côté serveur." });
    expect(generate).not.toHaveBeenCalled();
  });
  it("returns unsaved text from the mocked engine for each channel", async () => {
    for (const channel of ["LinkedIn", "Facebook", "Instagram", "TikTok"]) {
      const generate = vi.fn(async () => `Brouillon ${channel}`);
      const r = await runGrowthGeneration({
        client: admin,
        userId: "u",
        apiKey: "k",
        generate,
        toProviderError: () => null,
        input: { ...base, channel, format: channel === "TikTok" ? "Reel" : "Post" },
      });
      expect(r).toEqual({ text: `Brouillon ${channel}`, error: null });
    }
  });
  it("forbids copy/export before approval", () => {
    expect(approvedForTransfer({ status: "pending", approved_at: null, body: "x" })).toBe(false);
    expect(approvedForTransfer({ status: "draft", approved_at: null, body: "x" })).toBe(false);
    expect(approvedForTransfer({ status: "approved", approved_at: null, body: "x" })).toBe(false);
    expect(approvedForTransfer({ status: "approved", approved_at: "2026-11-24", body: "x" })).toBe(
      true,
    );
  });
});
