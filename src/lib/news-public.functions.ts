import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { parseNewsSearch } from "./news";

export const listPublishedNews = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => parseNewsSearch(z.record(z.unknown()).parse(input)))
  .handler(async ({ data }) => {
    const { newsPublicClient, readPublicNews } = await import("./news-public.server");
    return readPublicNews(newsPublicClient(), data);
  });

export const getPublishedNewsArticle = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) =>
    z
      .object({
        slug: z
          .string()
          .min(3)
          .max(180)
          .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { newsPublicClient, readPublicNewsArticle } = await import("./news-public.server");
    return readPublicNewsArticle(newsPublicClient(), data.slug);
  });
