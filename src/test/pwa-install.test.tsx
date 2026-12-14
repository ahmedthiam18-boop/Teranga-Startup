import { readFileSync } from "node:fs";
import { fireEvent, render, screen, cleanup, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InstallApp } from "@/components/teranga/InstallApp";
import { installMode, isIosSafari, isMacSafari } from "@/lib/pwa-install";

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
      theme_color: "#003822",
      background_color: "#FFFFFF",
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
      // Opaque brand-green tile (no transparency): iOS would otherwise fill it with black.
      expect(bytes.readUInt8(25)).toBe(2);
    }
  });
});

describe("installation availability", () => {
  const NAME = "Installer l'application";
  it("maps every browser state to a visible mode", () => {
    expect(installMode(true, true, true)).toBe("installed");
    expect(installMode(false, true, false)).toBe("prompt");
    expect(installMode(false, false, true)).toBe("ios");
    expect(installMode(false, false, false, true)).toBe("mac-safari");
    expect(installMode(false, false, false)).toBe("manual");
  });
  it("recognizes iPhone Safari, iPad desktop mode and macOS Safari", () => {
    expect(isIosSafari("iPhone Safari", "iPhone", 1)).toBe(true);
    expect(isIosSafari("Macintosh Safari", "MacIntel", 5)).toBe(true);
    expect(isIosSafari("iPhone CriOS Safari", "iPhone", 1)).toBe(false);
    expect(isMacSafari("Macintosh Version/17 Safari", "MacIntel", 0)).toBe(true);
    expect(isMacSafari("Macintosh Chrome Safari", "MacIntel", 0)).toBe(false);
  });
  it("is always visible and explains the browser menu without a prompt", () => {
    render(<InstallApp />);
    const button = screen.getByRole("button", { name: NAME });
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog")).toHaveTextContent("menu du navigateur");
  });
  it("uses the native prompt only on click and then shows the installed state", async () => {
    render(<InstallApp />);
    const prompt = vi.fn().mockResolvedValue(undefined);
    const event = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(event, { prompt, userChoice: Promise.resolve({ outcome: "accepted" }) });
    fireEvent(window, event);
    expect(event.defaultPrevented).toBe(true);
    expect(prompt).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: NAME }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("Application installée"),
    );
    expect(prompt).toHaveBeenCalledTimes(1);
  });
  it("does not claim success when the prompt is dismissed", async () => {
    render(<InstallApp />);
    const event = new Event("beforeinstallprompt");
    const prompt = vi.fn().mockResolvedValue(undefined);
    Object.assign(event, { prompt, userChoice: Promise.resolve({ outcome: "dismissed" }) });
    fireEvent(window, event);
    fireEvent.click(screen.getByRole("button", { name: NAME }));
    await waitFor(() => expect(prompt).toHaveBeenCalledTimes(1));
    expect(screen.queryByText("Application installée")).toBeNull();
    expect(screen.getByRole("button", { name: NAME })).toBeInTheDocument();
  });
  it("shows the exact iPhone steps and the installed state after appinstalled", () => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("iPhone Safari");
    render(<InstallApp />);
    fireEvent.click(screen.getByRole("button", { name: NAME }));
    expect(screen.getByRole("dialog")).toHaveTextContent("Appuie sur Partager");
    expect(screen.getByRole("dialog")).toHaveTextContent("Ouvrir comme app");
    fireEvent(window, new Event("appinstalled"));
    expect(screen.getByRole("status")).toHaveTextContent("Application installée");
  });
  it("handles prompt errors with menu guidance", async () => {
    render(<InstallApp />);
    const event = new Event("beforeinstallprompt");
    Object.assign(event, {
      prompt: vi.fn().mockRejectedValue(new Error("unavailable")),
      userChoice: Promise.resolve({ outcome: "dismissed" }),
    });
    fireEvent(window, event);
    fireEvent.click(screen.getByRole("button", { name: NAME }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Installation indisponible"),
    );
  });
});
