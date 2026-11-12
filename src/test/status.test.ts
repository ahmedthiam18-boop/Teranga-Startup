import { describe, it, expect } from "vitest";
import { getStatus } from "@/lib/demo-data";
const now = new Date("2026-10-29T12:00:00Z");
describe("statut des opportunités", () => {
  it("clôturé après la date limite", () => expect(getStatus("2026-10-01", now)).toBe("Clôturé"));
  it("clôture proche à moins de 21 jours", () =>
    expect(getStatus("2026-11-10", now)).toBe("Clôture proche"));
  it("ouvert au-delà de 21 jours", () => expect(getStatus("2026-12-15", now)).toBe("Ouvert"));
});
