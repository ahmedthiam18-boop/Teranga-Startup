import { queryOptions } from "@tanstack/react-query";
import { getPublishedNewsArticle, listPublishedNews } from "./news-public.functions";
import type { NewsSearch } from "./news";

export const publicNewsOptions = (search: NewsSearch) =>
  queryOptions({
    queryKey: ["public-news", search],
    queryFn: () => listPublishedNews({ data: search }),
    staleTime: 30_000,
  });

export const publicNewsArticleOptions = (slug: string) =>
  queryOptions({
    queryKey: ["public-news-article", slug],
    queryFn: () => getPublishedNewsArticle({ data: { slug } }),
    staleTime: 30_000,
  });
