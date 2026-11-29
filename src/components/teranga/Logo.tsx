import { Link } from "@tanstack/react-router";
import logoAsset from "@/assets/teranga_startup_logo.png.asset.json";

/** Official horizontal logo (exact uploaded asset). On dark surfaces it sits on a white plate to keep its colors legible. */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="TERANGA STARTUP — accueil"
      className={`flex shrink-0 items-center ${light ? "rounded-xl bg-white px-3 py-1.5" : ""}`}
    >
      <img src={logoAsset.url} alt="TERANGA STARTUP" width={1332} height={529} className="h-10 w-auto" />
    </Link>
  );
}
