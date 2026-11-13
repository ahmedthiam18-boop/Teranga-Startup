import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { newsArticleFormSchema, newsSourcesSchema } from "./news";

type Ctx = { supabase: SupabaseClient<Database>; userId: string };
async function assertAdmin(context: Ctx) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || !data) throw new Error("Accès réservé aux administrateurs.");
}

function friendlyNewsError(message: string, code?: string) {
  if (code === "23505" || /duplicate key|news_articles_slug_key/.test(message))
    return "Ce slug est déjà utilisé.";
  const allowed = [
    "Accès réservé",
    "Article introuvable",
    "Certains champs",
    "Statut éditorial",
    "Choisissez une date",
    "Utilisez l’action",
    "Un nouvel article",
    "Une source",
    "Publication impossible",
    "Un article archivé",
  ];
  return allowed.some((prefix) => message.startsWith(prefix))
    ? message
    : "L’action éditoriale a échoué. Réessayez.";
}

export const listAdminNews = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("news_articles")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) throw new Error("Impossible de charger les articles.");
    return (data ?? []).map((row) => ({
      ...row,
      sources: newsSourcesSchema.catch([]).parse(row.sources),
    }));
  });

export const saveNewsArticle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ id: z.string().uuid().optional(), form: newsArticleFormSchema }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const result = await context.supabase.rpc("save_news_article", {
      p_id: data.id ?? null,
      p_form: data.form,
    } as Database["public"]["Functions"]["save_news_article"]["Args"]);
    if (result.error) throw new Error(friendlyNewsError(result.error.message, result.error.code));
    return result.data;
  });

const idSchema = z.object({ id: z.string().uuid() });
export const publishNewsArticle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const result = await context.supabase.rpc("publish_news_article", { p_id: data.id });
    if (result.error) throw new Error(friendlyNewsError(result.error.message, result.error.code));
    return null;
  });

export const archiveNewsArticle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const result = await context.supabase.rpc("archive_news_article", { p_id: data.id });
    if (result.error) throw new Error(friendlyNewsError(result.error.message, result.error.code));
    return null;
  });
