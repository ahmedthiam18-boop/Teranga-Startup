import { useEffect, useId, useState } from "react";
import { CheckCircle2, Download, X } from "lucide-react";
import {
  installMode,
  isInstallPrompt,
  isIosSafari,
  isMacSafari,
  type InstallPromptEvent,
} from "@/lib/pwa-install";

const HELP: Record<"ios" | "mac-safari" | "manual", string[]> = {
  ios: [
    "1. Appuie sur Partager (carré avec flèche vers le haut).",
    "2. Choisis “Sur l’écran d’accueil”.",
    "3. Active “Ouvrir comme app” si l’option apparaît, puis Ajouter.",
  ],
  "mac-safari": ["1. Ouvre le menu Fichier.", "2. Choisis « Ajouter au Dock »."],
  manual: [
    "Ton navigateur ne propose pas l’installation automatique ici.",
    "Ouvre le menu du navigateur (⋮ ou ⋯) puis choisis « Installer l’application » ou « Ajouter à l’écran d’accueil » si l’option existe.",
  ],
};

export function InstallApp() {
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [mac, setMac] = useState(false);
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const panelId = useId();

  useEffect(() => {
    const display = window.matchMedia("(display-mode: standalone)");
    const navigatorStandalone = "standalone" in navigator && navigator.standalone === true;
    const update = () => setInstalled(display.matches || navigatorStandalone);
    update();
    const { userAgent, platform, maxTouchPoints } = navigator;
    setIos(isIosSafari(userAgent, platform, maxTouchPoints));
    setMac(isMacSafari(userAgent, platform, maxTouchPoints));
    const ready = (event: Event) => {
      if (!isInstallPrompt(event)) return;
      event.preventDefault();
      setPrompt(event);
      setError("");
    };
    const done = () => {
      setInstalled(true);
      setPrompt(null);
      setOpen(false);
    };
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", done);
    display.addEventListener("change", update);
    return () => {
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", done);
      display.removeEventListener("change", update);
    };
  }, []);

  const mode = installMode(installed, prompt !== null, ios, mac);
  const base =
    "fixed left-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 font-[Montserrat,sans-serif] print:hidden";

  if (mode === "installed") {
    return (
      <p
        role="status"
        className={`${base} flex items-center gap-1.5 rounded-full border border-[#003822]/15 bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#003822] shadow-sm`}
      >
        <CheckCircle2 className="size-4 text-[#F7BE2D]" aria-hidden="true" />
        Application installée
      </p>
    );
  }

  const install = async () => {
    if (!prompt || busy) return;
    setBusy(true);
    setError("");
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
    } catch {
      setError("Installation indisponible. Réessaie depuis le menu du navigateur.");
      setOpen(true);
    } finally {
      setPrompt(null);
      setBusy(false);
    }
  };

  const help = mode === "prompt" ? null : HELP[mode];

  return (
    <div className={`${base} max-w-[calc(100vw-2rem)] sm:max-w-sm`}>
      {open && (help || error) && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Installer l'application"
          className="mb-2 rounded-2xl border border-[#003822]/15 bg-white p-4 text-sm text-[#003822] shadow-xl"
        >
          <div className="mb-2 flex items-start justify-between gap-3">
            <p className="font-bold">Installer TERANGA STARTUP</p>
            <button
              type="button"
              aria-label="Fermer les instructions"
              onClick={() => setOpen(false)}
              className="-m-1 rounded-full p-1 hover:bg-[#003822]/5 focus-visible:outline-2 focus-visible:outline-[#E94E1B]"
            >
              <X className="size-4" />
            </button>
          </div>
          {error && (
            <p role="alert" className="mb-2 text-[#E94E1B]">
              {error}
            </p>
          )}
          {(help ?? HELP.manual).map((line) => (
            <p key={line} className="mt-1 leading-snug">
              {line}
            </p>
          ))}
        </div>
      )}
      <button
        type="button"
        disabled={busy}
        aria-haspopup={mode === "prompt" ? undefined : "dialog"}
        aria-expanded={mode === "prompt" ? undefined : open}
        aria-controls={mode === "prompt" ? undefined : panelId}
        onClick={mode === "prompt" ? () => void install() : () => setOpen((v) => !v)}
        className="flex min-h-11 items-center gap-2 rounded-full border border-[#F7BE2D]/60 bg-[#003822] px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#003822]/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#E94E1B] disabled:opacity-70"
      >
        <Download className="size-4 text-[#F7BE2D]" aria-hidden="true" />
        Installer l'application
      </button>
    </div>
  );
}
