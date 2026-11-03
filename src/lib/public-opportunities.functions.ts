import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { parsePublicSearch } from "./public-opportunities";

export const listPublishedOpportunities = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => parsePublicSearch(z.record(z.unknown()).parse(input)))
  .handler(async ({ data }) => {
    const { publicClient, readPublicList } = await import("./public-opportunities.server");
    return readPublicList(publicClient(), data);
  });

export const getPublishedOpportunity = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { publicClient, readPublicDetail } = await import("./public-opportunities.server");
    return readPublicDetail(publicClient(), data.id);
  });
