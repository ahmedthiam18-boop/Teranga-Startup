import { describe, expect, it } from "vitest";
import { ASSIST_TOPICS, assistInstructions, matchTopics } from "@/lib/assist/knowledge";
import { readdirSync } from "node:fs";

describe("TERANGA ASSIST knowledge", () => {
  it("matches questions to real topics", () => {
    expect(matchTopics("J'ai oublié mon mot de passe")[0]?.id).toBe("compte");
    expect(matchTopics("suivre ma candidature")[0]?.id).toBe("candidatures");
    expect(matchTopics("quelle météo demain")).toEqual([]);
  });
  it("only links to existing route files", () => {
    const files = [...readdirSync("src/routes"), ...readdirSync("src/routes/_authenticated")].join(" ");
    for (const l of ASSIST_TOPICS.flatMap((t) => t.links)) expect(files).toContain(l.to.slice(1).split("/")[0]);
  });
  it("contains no email or phone contact", () => {
    expect(assistInstructions()).not.toMatch(/@|\+221|\d{2} \d{3} \d{2}/);
  });
});
