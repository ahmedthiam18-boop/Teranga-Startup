import { useEffect, useState } from "react";
import { Download, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  installMode,
  isInstallPrompt,
  isIosSafari,
  type InstallPromptEvent,
} from "@/lib/pwa-install";

export function InstallApp() {
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [busy, setBusy] = useState(false);
  const [instructions, setInstructions] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const display = window.matchMedia("(display-mode: standalone)");
    const navigatorStandalone = "standalone" in navigator && navigator.standalone === true;
    const update = () => setInstalled(display.matches || navigatorStandalone);
    update();
    setIos(isIosSafari(navigator.userAgent, navigator.platform, navigator.maxTouchPoints));
    const ready = (event: Event) => {
      if (!isInstallPrompt(event)) return;
      event.preventDefault();
      setPrompt(event);
      setError("");
    };
    const done = () => {
      setInstalled(true);
      setPrompt(null);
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

  const mode = installMode(installed, prompt !== null, ios);
  if (mode === "hidden") {
    return error && !installed ? (
      <p role="alert" className="container-page py-4 text-center text-sm text-destructive">
        {error}
      </p>
    ) : null;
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
      setError("Installation indisponible. Réessayez depuis le menu du navigateur.");
    } finally {
      setPrompt(null);
      setBusy(false);
    }
  };

  return (
    <div className="container-page pt-4 pb-24 text-center print:hidden">
      <Button
        variant="ghost"
        size="sm"
        disabled={busy}
        aria-expanded={mode === "ios" ? instructions : undefined}
        onClick={mode === "ios" ? () => setInstructions((value) => !value) : () => void install()}
      >
        {mode === "ios" ? <Share /> : <Download />}
        Installer TERANGA STARTUP
      </Button>
      {mode === "ios" && instructions && (
        <p className="mt-2 text-sm text-muted-foreground" role="status">
          Partager &gt; Sur l'écran d'accueil
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
