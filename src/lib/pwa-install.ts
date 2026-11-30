export interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export type InstallMode = "installed" | "prompt" | "ios" | "mac-safari" | "manual";

export function isInstallPrompt(event: Event): event is InstallPromptEvent {
  return "prompt" in event && typeof event.prompt === "function" && "userChoice" in event;
}

export function installMode(
  installed: boolean,
  promptAvailable: boolean,
  iosSafari: boolean,
  macSafari = false,
): InstallMode {
  if (installed) return "installed";
  if (promptAvailable) return "prompt";
  if (iosSafari) return "ios";
  return macSafari ? "mac-safari" : "manual";
}

export function isIosSafari(userAgent: string, platform: string, touchPoints: number) {
  const ios = /iPad|iPhone|iPod/.test(userAgent) || (platform === "MacIntel" && touchPoints > 1);
  return ios && /Safari/.test(userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(userAgent);
}

export function isMacSafari(userAgent: string, platform: string, touchPoints: number) {
  return (
    /Macintosh/.test(userAgent) &&
    platform === "MacIntel" &&
    touchPoints <= 1 &&
    /Safari/.test(userAgent) &&
    !/Chrome|Chromium|Edg|Firefox|OPR/.test(userAgent)
  );
}
