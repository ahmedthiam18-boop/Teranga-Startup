import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { proposalSchema } from "./schema";
import { MAX_OUTPUT_TOKENS, runGrowthGeneration } from "./ai-core";

/** Returns an unsaved proposal text. Never writes growth_tasks: only the editor's save action creates a draft. */
export const generateGrowth = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => proposalSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { APICallError } = await import("ai");
    return runGrowthGeneration({
      userId: context.userId,
      input: data,
      apiKey: process.env["LOVABLE_API_KEY"],
      client: {
        rpc: (fn, args) => context.supabase.rpc(fn, args),
        getSettings: () =>
          context.supabase.from("growth_settings").select("*").maybeSingle() as never,
        pauseAi: (reason) =>
          context.supabase
            .from("growth_settings")
            .upsert({ id: "brand", ai_pause_reason: reason, updated_by: context.userId }),
      },
      toProviderError: (err) =>
        APICallError.isInstance(err) ? { status: err.statusCode, body: err.responseBody } : null,
      generate: async (instructions, prompt) => {
        const { createResponsesCall } = await import("./responses.server");
        const { result } = createResponsesCall(
          getRequest(),
          {
            baseURL: "https://ai.gateway.lovable.dev/v1",
            apiKey: process.env["LOVABLE_API_KEY"]!,
            model: "openai/gpt-6-astra",
            maxOutputTokens: MAX_OUTPUT_TOKENS,
          },
          [{ role: "user", content: prompt }],
          instructions,
        );
        return result.text;
      },
    });
  });
