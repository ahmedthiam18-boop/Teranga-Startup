export interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function isInstallPrompt(event: Event): event is InstallPromptEvent {
  return "prompt" in event && typeof event.prompt === "function" && "userChoice" in event;
}

export function installMode(installed: boolean, promptAvailable: boolean, iosSafari: boolean) {
  if (installed) return "hidden";
  if (promptAvailable) return "prompt";
  return iosSafari ? "ios" : "hidden";
}

export function isIosSafari(userAgent: string, platform: string, touchPoints: number) {
  const ios = /iPad|iPhone|iPod/.test(userAgent) || (platform === "MacIntel" && touchPoints > 1);
  return ios && /Safari/.test(userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(userAgent);
}
