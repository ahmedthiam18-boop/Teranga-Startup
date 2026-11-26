import { describe, expect, it, vi } from "vitest";
import { MEDIA_LIMIT, SIGNED_MEDIA_SECONDS, browserMediaUrl, mediaInput, mediaPath, persistMedia, requireMediaAccess } from "@/lib/growth/media";
import { readFileSync } from "node:fs";

const userId = "00000000-0000-4000-8000-000000000001";
const taskId = "00000000-0000-4000-8000-000000000002";
const id = "00000000-0000-4000-8000-000000000003";
const task = { author_id: userId, revision: 2, task_type: "Contenu", status: "approved", approved_at: "2026-11-26", manual_published_at: null };
const input = { taskId, revision: 2, mime: "image/png" as const, size: 3 };
function io() { return {
  prepare: vi.fn(async () => ({ id, path: mediaPath(userId, taskId, id, input.mime), token: "mock-token" })),
  upload: vi.fn(async () => {}), attach: vi.fn(async () => ({ oldPath: null as string | null })), cleanup: vi.fn(async () => {}),
}; }
describe("Growth private media (mocked transport)", () => {
  it("limits accepted files to PNG/JPEG/WebP/WebM/MP4 and 50 MiB", () => {
    for (const mime of ["image/png", "image/jpeg", "image/webp", "video/webm", "video/mp4"]) expect(mediaInput.safeParse({ ...input, mime, size: MEDIA_LIMIT }).success).toBe(true);
    for (const mime of ["image/svg+xml", "text/html", "video/quicktime"]) expect(mediaInput.safeParse({ ...input, mime }).success).toBe(false);
    expect(mediaInput.safeParse({ ...input, size: MEDIA_LIMIT + 1 }).success).toBe(false);
    expect(mediaInput.safeParse({ ...input, size: 0 }).success).toBe(false);
  });
  it("uses an immutable owner/task/media path, no client path traversal", () => {
    expect(mediaPath(userId, taskId, id, "video/mp4")).toBe(`${userId}/${taskId}/${id}.mp4`);
    expect(() => mediaPath("../other", taskId, id, "image/png")).toThrow();
  });
  it.each([false, true])("rejects anonymous identity even with role flag %s", (admin) => {
    expect(() => requireMediaAccess(admin, "", task, 2)).toThrow();
  });
  it("rejects non-admin, foreign owner, stale revision and published content", () => {
    expect(() => requireMediaAccess(false, userId, task, 2)).toThrow();
    expect(() => requireMediaAccess(true, id, task, 2)).toThrow();
    expect(() => requireMediaAccess(true, userId, task, 1)).toThrow();
    expect(() => requireMediaAccess(true, userId, { ...task, manual_published_at: "2026-11-26" }, 2)).toThrow();
    expect(() => requireMediaAccess(true, userId, task, 2)).not.toThrow();
  });
  it("uploads then links, never links before upload", async () => {
    const ports = io(); const blob = new Blob(["png"], { type: "image/png" });
    expect(await persistMedia(blob, input, ports)).toEqual({ cleanupPath: null });
    expect(ports.upload).toHaveBeenCalledWith(`${userId}/${taskId}/${id}.png`, "mock-token", blob);
    expect(ports.attach).toHaveBeenCalledWith({ ...input, id, path: `${userId}/${taskId}/${id}.png` });
    expect(ports.upload.mock.invocationCallOrder[0]).toBeLessThan(ports.attach.mock.invocationCallOrder[0] ?? 0);
    expect(ports.cleanup).not.toHaveBeenCalled();
  });
  it("does not link on upload failure", async () => {
    const ports = io(); ports.upload.mockRejectedValue(new Error("upload refused"));
    await expect(persistMedia(new Blob(["png"], { type: "image/png" }), input, ports)).rejects.toThrow("Téléversement impossible");
    expect(ports.attach).not.toHaveBeenCalled();
  });
  it("does not upload when private storage is unavailable", async () => {
    const ports = io(); ports.prepare.mockRejectedValue(new Error("bucket absent"));
    await expect(persistMedia(new Blob(["png"], { type: "image/png" }), input, ports)).rejects.toThrow("bucket absent");
    expect(ports.upload).not.toHaveBeenCalled();
  });
  it("cleans an uploaded file if linking fails", async () => {
    const ports = io(); ports.attach.mockRejectedValue(new Error("stale"));
    await expect(persistMedia(new Blob(["png"], { type: "image/png" }), input, ports)).rejects.toThrow("stale");
    expect(ports.cleanup).toHaveBeenCalledWith(`${userId}/${taskId}/${id}.png`);
  });
  it("removes replaced storage only after atomic replacement succeeds", async () => {
    const ports = io(); ports.attach.mockResolvedValue({ oldPath: "old-private-path" });
    await persistMedia(new Blob(["png"], { type: "image/png" }), { ...input, replaceId: id }, ports);
    expect(ports.cleanup).toHaveBeenCalledWith("old-private-path");
    expect(ports.attach.mock.invocationCallOrder[0]).toBeLessThan(ports.cleanup.mock.invocationCallOrder[0] ?? 0);
  });
  it("reports a remaining private orphan on cleanup failure", async () => {
    const ports = io(); ports.attach.mockResolvedValue({ oldPath: "old-private-path" }); ports.cleanup.mockRejectedValue(new Error("offline"));
    expect(await persistMedia(new Blob(["png"], { type: "image/png" }), input, ports)).toEqual({ cleanupPath: "old-private-path" });
  });
  it("uses temporary signed URLs on the browser-facing host", () => {
    expect(SIGNED_MEDIA_SECONDS).toBe(300);
    expect(browserMediaUrl("https://internal.invalid/storage/v1/object/sign/growth-media/a?token=mock", "https://browser.invalid")).toBe("https://browser.invalid/storage/v1/object/sign/growth-media/a?token=mock");
    expect(() => browserMediaUrl("https://internal.invalid/storage/v1/object/public/a", "https://browser.invalid")).toThrow();
  });
  it("SQL removes direct metadata writes and anon access; deletion is revision locked", () => {
    const sql = readFileSync("drizzle/migrations/0030_growth_private_media.sql", "utf8");
    expect(sql).toContain("GRANT SELECT ON public.growth_media TO authenticated");
    expect(sql).not.toMatch(/GRANT (?:ALL|INSERT|UPDATE|DELETE).*growth_media TO authenticated/);
    expect(sql).toContain("public.has_role(auth.uid(),'admin')");
    expect(sql).toContain("t.author_id IS DISTINCT FROM auth.uid()");
    expect(sql).toContain("t.revision<>p_revision");
    expect(sql).toContain("NOT EXISTS (SELECT 1 FROM public.growth_media m WHERE m.storage_path=name)");
    expect(sql).toContain("SET media_revision=media_revision+1");
    expect(sql).toContain("CREATE TRIGGER growth_media_audit");
  });
});