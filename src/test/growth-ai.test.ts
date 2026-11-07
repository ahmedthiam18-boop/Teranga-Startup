import { describe, expect, it, vi } from "vitest";
import {
  runGrowthGeneration,
  describeProviderError,
  buildUserPrompt,
  MAX_GENERATED_CHARS,
  type GrowthAiClient,
} from "@/lib/growth/ai-core";

const input = {
  title: "Lancement annuaire",
  task_type: "Contenu",
  objective: "Faire connaître l’annuaire",
  audience: "Entrepreneurs",
  channel: "LinkedIn",
  tone: "Professionnel",
  body: "",
};
function client(admin: unknown, settings: Record<string, unknown> | null = null) {
  const pauseAi = vi.fn(async () => ({}));
  const c: GrowthAiClient = {
    rpc: vi.fn(async () => ({ data: admin, error: null })),
    getSettings: async () => ({ data: settings, error: null }),
    pauseAi,
  };
  return { c, pauseAi };
}
const run = (
  c: GrowthAiClient,
  generate = vi.fn(async () => "Proposition"),
  extra: Partial<Parameters<typeof runGrowthGeneration>[0]> = {},
) =>
  runGrowthGeneration({
    client: c,
    userId: "u1",
    input,
    apiKey: "k",
    generate,
    toProviderError: (e) => e as never,
    ...extra,
  });

describe("Growth AI generation", () => {
  it("refuses non-admin callers before calling the provider", async () => {
    const gen = vi.fn(async () => "x");
    await expect(run(client(false).c, gen)).rejects.toThrow("administrateurs");
    expect(gen).not.toHaveBeenCalled();
  });
  it("rejects invalid input", async () => {
    const gen = vi.fn(async () => "x");
    await expect(
      run(client(true).c, gen, { input: { ...input, channel: "TikTok" } }),
    ).rejects.toThrow();
    await expect(run(client(true).c, gen, { input: { ...input, title: "a" } })).rejects.toThrow();
    expect(gen).not.toHaveBeenCalled();
  });
  it("returns unsaved text only; the client exposes no task write", async () => {
    const { c, pauseAi } = client(true);
    const r = await run(c);
    expect(r).toEqual({ text: "Proposition", error: null });
    expect(pauseAi).not.toHaveBeenCalled();
    expect(Object.keys(c)).toEqual(["rpc", "getSettings", "pauseAi"]);
  });
  it("caps generated length", async () => {
    const r = await run(
      client(true).c,
      vi.fn(async () => "a".repeat(MAX_GENERATED_CHARS + 50)),
    );
    expect(r.text.length).toBe(MAX_GENERATED_CHARS);
  });
  it("reports missing server key and pause without calling the provider", async () => {
    const gen = vi.fn(async () => "x");
    expect((await run(client(true).c, gen, { apiKey: undefined })).error).toMatch("pas configurée");
    expect((await run(client(true, { ai_pause_reason: "Crédits" }).c, gen)).error).toMatch(
      "IA en pause",
    );
    expect(gen).not.toHaveBeenCalled();
  });
  it("treats empty output as an error, not a success", async () => {
    expect(
      (
        await run(
          client(true).c,
          vi.fn(async () => "  "),
        )
      ).error,
    ).toMatch("aucun contenu");
  });
  it("maps provider errors and pauses only for 402/403", async () => {
    for (const [status, pause] of [
      [402, true],
      [403, true],
      [429, false],
      [500, false],
      [400, false],
    ] as const) {
      const { c, pauseAi } = client(true);
      const r = await run(
        c,
        vi.fn(async () => {
          throw { status };
        }),
      );
      expect(r.text).toBe("");
      expect(r.error).toMatch("Aucune proposition");
      expect(pauseAi).toHaveBeenCalledTimes(pause ? 1 : 0);
    }
    expect(
      describeProviderError({ status: 402, body: '{"message":"Ajoutez des crédits."}' }).message,
    ).toMatch("Ajoutez des crédits.");
  });
  it("builds a structured prompt from objective/audience/channel/tone/type", () => {
    const p = buildUserPrompt(input as never);
    for (const s of [
      "Type : Contenu",
      "Canal : LinkedIn",
      "Ton : Professionnel",
      "Public : Entrepreneurs",
    ])
      expect(p).toContain(s);
  });
});
