import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { ASSIST_LIMITS, assistInstructions } from "./knowledge";

const schema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(ASSIST_LIMITS.maxChars * 3) }))
    .min(1)
    .max(ASSIST_LIMITS.maxMessages),
});

export type AssistReply = { ok: true; text: string } | { ok: false; error: string };

/** Public help assistant: no user data, no DB access; key stays server-side. */
export const askAssist = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => schema.parse(input))
  .handler(async ({ data }): Promise<AssistReply> => {
    const last = data.messages[data.messages.length - 1];
    if (!last || last.role !== "user" || last.content.length > ASSIST_LIMITS.maxChars)
      return { ok: false, error: `Message trop long (${ASSIST_LIMITS.maxChars} caractères maximum).` };
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { ok: false, error: "L’assistant IA n’est pas configuré. Utilisez les questions fréquentes." };
    try {
      const { createResponsesCall } = await import("@/lib/growth/responses.server");
      const { result } = createResponsesCall(
        getRequest(),
        { baseURL: "https://ai.gateway.lovable.dev/v1", apiKey, model: "openai/gpt-6-astra", maxOutputTokens: 1500 },
        data.messages,
        assistInstructions(),
      );
      const text = (await result.text).trim();
      return text ? { ok: true, text } : { ok: false, error: "Aucune réponse n’a été produite. Consultez les questions fréquentes." };
    } catch (err) {
      const { APICallError } = await import("ai");
      const status = APICallError.isInstance(err) ? err.statusCode : undefined;
      console.error("assist error", status);
      if (status === 429) return { ok: false, error: "Trop de demandes en ce moment. Réessayez dans quelques minutes." };
      if (status === 402 || status === 403) return { ok: false, error: "Le service IA est momentanément indisponible (limite atteinte). Les questions fréquentes restent disponibles." };
      return { ok: false, error: "Le service IA est indisponible. Réessayez plus tard ou utilisez les questions fréquentes." };
    }
  });
