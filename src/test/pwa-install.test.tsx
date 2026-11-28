import { readFileSync } from "node:fs";
import { fireEvent, render, screen, cleanup, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InstallApp } from "@/components/teranga/InstallApp";
import { installMode, isIosSafari } from "@/lib/pwa-install";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("home-screen manifest", () => {
  it("keeps the existing origin, routes and exact app identity", () => {
    const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
    expect(manifest).toMatchObject({
      id: "/",
      name: "TERANGA STARTUP",
      short_name: "TERANGA STARTUP",
      start_url: "/",
      scope: "/",
      display: "standalone",
      theme_color: "#003821",
      background_color: "#003821",
    });
    expect(manifest.icons).toEqual([
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ]);
    for (const [file, size] of [
      ["icon-192.png", 192],
      ["icon-512.png", 512],
      ["icon-maskable-512.png", 512],
      ["apple-touch-icon.png", 180],
    ] as const) {
      const bytes = readFileSync(`public/${file}`);
      expect(bytes.readUInt32BE(16)).toBe(size);
      expect(bytes.readUInt32BE(20)).toBe(size);
    }
  });
});

describe("installation availability", () => {
  it("never offers installation when already standalone", () => {
    expect(installMode(true, true, true)).toBe("hidden");
    expect(installMode(false, false, false)).toBe("hidden");
    expect(installMode(false, true, false)).toBe("prompt");
    expect(installMode(false, false, true)).toBe("ios");
  });
  it("recognizes iPhone Safari and iPad desktop mode, not iOS Chrome", () => {
    expect(isIosSafari("iPhone Safari", "iPhone", 1)).toBe(true);
    expect(isIosSafari("Macintosh Safari", "MacIntel", 5)).toBe(true);
    expect(isIosSafari("iPhone CriOS Safari", "iPhone", 1)).toBe(false);
  });
  it("uses the browser prompt only on click and hides after installation", async () => {
    render(<InstallApp />);
    expect(screen.queryByRole("button")).toBeNull();
    const prompt = vi.fn().mockResolvedValue(undefined);
    const event = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(event, { prompt, userChoice: Promise.resolve({ outcome: "accepted" }) });
    fireEvent(window, event);
    expect(event.defaultPrevented).toBe(true);
    expect(prompt).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Installer TERANGA STARTUP" }));
    await waitFor(() => expect(screen.queryByRole("button")).toBeNull());
    expect(prompt).toHaveBeenCalledTimes(1);
  });
  it("does not reuse a dismissed one-shot browser prompt", async () => {
    render(<InstallApp />);
    const event = new Event("beforeinstallprompt");
    const prompt = vi.fn().mockResolvedValue(undefined);
    Object.assign(event, { prompt, userChoice: Promise.resolve({ outcome: "dismissed" }) });
    fireEvent(window, event);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.queryByRole("button")).toBeNull());
    expect(prompt).toHaveBeenCalledTimes(1);
  });
  it("shows short Safari instructions without calling a nonexistent prompt", () => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("iPhone Safari");
    render(<InstallApp />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("status")).toHaveTextContent("Partager > Sur l'écran d'accueil");
    fireEvent(window, new Event("appinstalled"));
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("handles prompt errors without an unhandled rejection", async () => {
    render(<InstallApp />);
    const event = new Event("beforeinstallprompt");
    Object.assign(event, {
      prompt: vi.fn().mockRejectedValue(new Error("unavailable")),
      userChoice: Promise.resolve({ outcome: "dismissed" }),
    });
    fireEvent(window, event);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.queryByRole("button")).toBeNull());
    expect(screen.getByRole("alert")).toHaveTextContent("Installation indisponible");
  });
});
