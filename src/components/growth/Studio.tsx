import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowDown,
  ArrowUp,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import logoAsset from "@/assets/teranga_startup_logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { GrowthTask } from "@/lib/growth/schema";
import { MAX_SLIDES, publicText, slidesFromBody } from "@/lib/growth/channel-guide";
import {
  checkGrowthVideo,
  generateGrowthVisual,
  listGrowthVideoJobs,
  startGrowthVideo,
} from "@/lib/growth/visual.functions";
import {
  NOT_CONFIGURED,
  VIDEO_SECONDS,
  videoStatusLabel,
  visualSizes,
  type VideoJobStatus,
  type VisualShape,
} from "@/lib/growth/visual-core";
import { MediaLibrary, SaveMediaButton } from "./MediaLibrary";
import {
  clampDuration,
  extensionFor,
  fitLines,
  moveScene,
  pickVideoMime,
  scenesFromScript,
  storyboardText,
  templatesFor,
  toSrt,
  videoEligible,
  visualLayout,
  visualTemplates,
  type Scene,
  type VisualTemplate,
} from "@/lib/growth/studio";

export type AiState = { configured: boolean; paused: string | null };
type Palette = { deep: string; gold: string; surface: string; ink: string };
function palette(): Palette {
  const s = getComputedStyle(document.documentElement);
  const v = (n: string, f: string) => s.getPropertyValue(n).trim() || f;
  return {
    deep: v("--primary-deep", "#003822"),
    gold: v("--gold", "#F7BE2D"),
    surface: "#ffffff",
    ink: "#26332d",
  };
}
const FONT = "Montserrat, system-ui, sans-serif";
/** Official logo, same asset as the site header; never redrawn. */
let logoImage: HTMLImageElement | null = null;
function useBrandAssets() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    const img = logoImage ?? new Image();
    logoImage = img;
    if (!img.src) img.src = logoAsset.url;
    const fonts = document.fonts
      ? Promise.all([
          document.fonts.load(`700 72px ${FONT}`),
          document.fonts.load(`500 36px ${FONT}`),
        ])
      : Promise.resolve();
    Promise.all([img.decode().catch(() => undefined), fonts.catch(() => undefined)]).then(() => {
      if (live) setReady(true);
    });
    return () => {
      live = false;
    };
  }, []);
  return ready;
}
type Content = { title: string; text: string; cta: string };
function draw(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  c: Content,
  bg?: CanvasImageSource,
) {
  const p = palette();
  const grid = visualLayout(w, h, Boolean(bg));
  const measure = (weight: number) => (text: string, size: number) => {
    ctx.font = `${weight} ${size}px ${FONT}`;
    return ctx.measureText(text).width;
  };
  ctx.fillStyle = p.surface;
  ctx.fillRect(0, 0, w, h);
  if (logoImage?.complete && logoImage.naturalWidth)
    ctx.drawImage(logoImage, grid.logo.x, grid.logo.y, grid.logo.w, grid.logo.h);
  if (bg && grid.image) {
    const bw = (bg as HTMLImageElement).naturalWidth || (bg as HTMLVideoElement).videoWidth || w;
    const bh = (bg as HTMLImageElement).naturalHeight || (bg as HTMLVideoElement).videoHeight || h;
    const k = Math.max(grid.image.w / bw, grid.image.h / bh);
    ctx.save();
    ctx.beginPath();
    ctx.rect(grid.image.x, grid.image.y, grid.image.w, grid.image.h);
    ctx.clip();
    ctx.drawImage(
      bg,
      grid.image.x + (grid.image.w - bw * k) / 2,
      grid.image.y + (grid.image.h - bh * k) / 2,
      bw * k,
      bh * k,
    );
    ctx.restore();
  }
  ctx.textBaseline = "top";
  let y = grid.text.y;
  ctx.fillStyle = p.gold;
  ctx.fillRect(grid.text.x, y, 96, 8);
  y += 44;
  const title = fitLines(measure(700), c.title, grid.text.w, bg ? 3 : 4, [72, 64, 56, 48]);
  ctx.fillStyle = p.deep;
  ctx.font = `700 ${title.size}px ${FONT}`;
  for (const line of title.lines) {
    ctx.fillText(line, grid.text.x, y);
    y += Math.round(title.size * 1.18);
  }
  y += 24;
  const room = Math.max(0, Math.floor((grid.text.y + grid.text.h - y) / 52));
  const body = fitLines(measure(500), c.text, grid.text.w, Math.min(room, 6), [38, 34]);
  ctx.fillStyle = p.ink;
  ctx.font = `500 ${body.size}px ${FONT}`;
  for (const line of body.lines) {
    ctx.fillText(line, grid.text.x, y);
    y += Math.round(body.size * 1.4);
  }
  if (c.cta) {
    const label = fitLines(measure(600), c.cta, grid.cta.w - 96, 1, [34, 30]);
    ctx.font = `600 ${label.size}px ${FONT}`;
    const tw = ctx.measureText(label.lines[0] ?? "").width;
    ctx.fillStyle = p.deep;
    ctx.fillRect(grid.cta.x, grid.cta.y, tw + 96, grid.cta.h);
    ctx.fillStyle = p.surface;
    ctx.fillText(label.lines[0] ?? "", grid.cta.x + 48, grid.cta.y + (grid.cta.h - label.size) / 2);
  }
}
function download(url: string, name: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
}
const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 40);
const fieldClass = "h-10 max-w-full rounded-md border bg-background px-3 text-sm";

function AiNotice({ ai }: { ai: AiState }) {
  if (!ai.configured)
    return (
      <div role="status" className="border-l-2 border-sunset pl-4 text-sm">
        <p className="font-semibold">Génération à configurer</p>
        <p className="mt-1 text-muted-foreground">{NOT_CONFIGURED}</p>
      </div>
    );
  if (ai.paused)
    return (
      <p role="alert" className="border-l-2 border-sunset pl-4 text-sm">
        IA en pause : {ai.paused}
      </p>
    );
  return null;
}

export function Studio({ tasks, ai }: { tasks: GrowthTask[]; ai: AiState }) {
  const drafts = tasks.filter((t) => t.task_type === "Contenu");
  const [taskId, setTaskId] = useState(drafts[0]?.id ?? "");
  const task = drafts.find((t) => t.id === taskId);
  const [mode, setMode] = useState<"visual" | "video">("visual");
  const ready = useBrandAssets();
  if (!drafts.length)
    return (
      <p className="text-sm text-muted-foreground">
        Aucun brouillon de contenu. Créez d’abord un brouillon (aucun contenu fictif n’est ajouté).
      </p>
    );
  return (
    <div className="space-y-8">
      <p className="max-w-3xl border-l-2 border-gold pl-4 text-sm text-muted-foreground">
        Chaque média est conservé dans un stockage privé après enregistrement explicite et rattaché
        à son brouillon. Tout ajout, remplacement ou suppression annule la validation précédente.
        Aucun partage public, aucune publication.
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1 space-y-1 text-sm font-medium">
          Brouillon
          <select
            aria-label="Brouillon source"
            className={`${fieldClass} block w-full`}
            value={taskId}
            onChange={(e) => setTaskId(e.target.value)}
          >
            {drafts.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title} · {t.channel} · {t.format} · rév. {t.revision}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-2">
          <Button
            variant={mode === "visual" ? "default" : "outline"}
            onClick={() => setMode("visual")}
          >
            <ImageIcon />
            Visuel
          </Button>
          <Button
            variant={mode === "video" ? "default" : "outline"}
            disabled={!task || !videoEligible(task)}
            onClick={() => setMode("video")}
          >
            <Film />
            Vidéo 9:16
          </Button>
        </div>
      </div>
      {task && !videoEligible(task) && (
        <p className="text-xs text-muted-foreground">
          Le parcours vidéo s’ouvre pour les formats Vidéo courte / Reel, Story et pour TikTok.
        </p>
      )}
      {task &&
        ready &&
        (mode === "video" && videoEligible(task) ? (
          <VideoStudio key={task.id} task={task} ai={ai} />
        ) : (
          <VisualStudio key={task.id} task={task} ai={ai} />
        ))}
      {task && <MediaLibrary key={`${task.id}-${task.revision}`} task={task} />}
    </div>
  );
}

function initialPages(task: GrowthTask): Content[] {
  const slides = slidesFromBody(task.body || "");
  if (slides.length)
    return slides.map((s, i) => ({
      title: s.title,
      text: s.text,
      cta: i === slides.length - 1 ? "Inscription gratuite" : "",
    }));
  return [
    {
      title: task.hook || task.title,
      text: publicText(task.body || "")
        .replace(/[#*_>]+/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 160),
      cta: "Inscription gratuite",
    },
  ];
}
const shapeOf = (tpl: VisualTemplate): VisualShape => (tpl === "carousel" ? "square" : tpl);

function VisualStudio({ task, ai }: { task: GrowthTask; ai: AiState }) {
  const options = templatesFor(task.channel);
  const generate = useServerFn(generateGrowthVisual);
  const [pages, setPages] = useState<Content[]>(() => initialPages(task).slice(0, 1));
  const [tpl, setTplState] = useState<VisualTemplate>(options[0] ?? "square");
  const [page, setPage] = useState(0);
  const [source, setSource] = useState<{ url: string; local: boolean } | null>(null);
  const [brief, setBrief] = useState(task.visual_brief || `Illustrer : ${task.title}`);
  const [working, setWorking] = useState(false);
  const [aiError, setAiError] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  const size = visualTemplates[tpl];
  const current = pages[page] ?? pages[0] ?? { title: "", text: "", cta: "" };
  useEffect(
    () => () => {
      if (source?.local) URL.revokeObjectURL(source.url);
    },
    [source],
  );
  const img = useMemo(() => {
    if (!source) return null;
    const i = new Image();
    i.src = source.url;
    return i;
  }, [source]);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const render = () => draw(ctx, size.width, size.height, current, img ?? undefined);
    render();
    if (img && !img.complete) img.onload = render;
  }, [size, current, img]);
  const update = (patch: Partial<Content>) =>
    setPages((ps) => ps.map((p, i) => (i === page ? { ...p, ...patch } : p)));
  function setTpl(next: VisualTemplate) {
    setTplState(next);
    setPage(0);
    const all = initialPages(task);
    if (next === "carousel" && pages.length === 1 && all.length > 1) setPages(all);
  }
  function imageBlob(type: "image/png" | "image/jpeg"): Promise<Blob | null> {
    const canvas = ref.current;
    if (!canvas) return Promise.resolve(null);
    return new Promise((resolve) => canvas.toBlob(resolve, type, 0.92));
  }
  async function runAi() {
    if (working) return;
    if (
      !window.confirm(
        "Générer une image avec Lovable AI ? Chaque génération consomme des crédits de l’espace de travail.",
      )
    )
      return;
    setWorking(true);
    setAiError("");
    try {
      const result = await generate({ data: { taskId: task.id, shape: shapeOf(tpl), brief } });
      if (result.error || !result.image) setAiError(result.error ?? "Aucune image renvoyée.");
      else {
        setSource({ url: result.image, local: false });
        toast.success("Image générée, non enregistrée. Relisez-la avant de la conserver.");
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Génération impossible.");
    } finally {
      setWorking(false);
    }
  }
  const aiReady = ai.configured && !ai.paused;
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <div className="min-w-0 space-y-6">
        <label className="block space-y-1 text-sm font-medium">
          Format
          <select
            aria-label="Modèle"
            className={`${fieldClass} block w-full`}
            value={tpl}
            onChange={(e) => setTpl(e.target.value as VisualTemplate)}
          >
            {options.map((o) => (
              <option key={o} value={o}>
                {visualTemplates[o].label} · {visualTemplates[o].width}×{visualTemplates[o].height}
              </option>
            ))}
          </select>
        </label>
        {tpl === "carousel" && (
          <div className="flex flex-wrap items-center gap-2">
            {pages.map((_, i) => (
              <Button
                key={i}
                size="sm"
                variant={i === page ? "default" : "outline"}
                aria-label={`Slide ${i + 1}`}
                onClick={() => setPage(i)}
              >
                {i + 1}
              </Button>
            ))}
            <Button
              size="sm"
              variant="ghost"
              disabled={pages.length >= MAX_SLIDES}
              onClick={() => {
                setPages((p) => [...p, { title: "", text: "", cta: "" }]);
                setPage(pages.length);
              }}
            >
              <Plus />
              Slide
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={pages.length === 1}
              onClick={() => {
                setPages((p) => p.filter((_, i) => i !== page));
                setPage((i) => Math.max(0, i - 1));
              }}
            >
              <Trash2 />
              Retirer
            </Button>
            <span className="text-xs text-muted-foreground">
              {pages.length} / {MAX_SLIDES} slides
            </span>
          </div>
        )}
        <div className="space-y-3">
          <Input
            aria-label="Titre"
            value={current.title}
            maxLength={90}
            onChange={(e) => update({ title: e.target.value })}
            placeholder="Titre"
          />
          <Textarea
            aria-label="Texte court"
            value={current.text}
            maxLength={220}
            onChange={(e) => update({ text: e.target.value })}
            placeholder="Texte court"
          />
          <Input
            aria-label="CTA"
            value={current.cta}
            maxLength={40}
            onChange={(e) => update({ cta: e.target.value })}
            placeholder="Appel à l’action (facultatif)"
          />
          <p className="text-xs text-muted-foreground">
            Logo officiel, marges de 80 px et tailles de texte ajustés automatiquement ; un texte
            trop long est coupé par « … » plutôt que de déborder.
          </p>
        </div>
        <section className="space-y-3 border-t pt-6">
          <h4 className="text-sm font-semibold">Image du visuel</h4>
          <AiNotice ai={ai} />
          <label className="block space-y-1 text-sm">
            Brief du visuel
            <Textarea
              aria-label="Brief du visuel"
              value={brief}
              minLength={10}
              maxLength={1500}
              onChange={(e) => setBrief(e.target.value)}
            />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="gold"
              disabled={!aiReady || working || brief.trim().length < 10}
              onClick={runAi}
            >
              {working ? <Loader2 className="animate-spin" /> : <Sparkles />}
              {working ? "Génération…" : "Générer l’image"}
            </Button>
            {source && (
              <Button variant="ghost" onClick={() => setSource(null)}>
                Retirer l’image
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Lovable AI · {visualSizes[shapeOf(tpl)].target} · image sans texte ni logo, recadrée
            dans le gabarit. Consomme des crédits à chaque génération ; rien n’est enregistré avant
            « Conserver ».
          </p>
          {aiError && (
            <p role="alert" className="text-sm text-destructive">
              {aiError}
            </p>
          )}
          <label className="block text-sm">
            Ou importer votre image (reste locale jusqu’à l’enregistrement)
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="mt-1 block w-full min-w-0 text-sm"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setSource({ url: URL.createObjectURL(f), local: true });
              }}
            />
          </label>
          <p className="text-xs text-muted-foreground">
            N’utilisez que des images dont vous détenez les droits ; aucun témoignage, partenaire ou
            opportunité non vérifié.
          </p>
        </section>
        <div className="flex flex-wrap gap-2 border-t pt-6">
          <SaveMediaButton
            task={task}
            getBlob={() => imageBlob("image/png")}
            details={{ width: size.width, height: size.height }}
            label={tpl === "carousel" ? `Conserver la slide ${page + 1} (PNG)` : "Conserver en PNG"}
          />
          <SaveMediaButton
            task={task}
            getBlob={() => imageBlob("image/jpeg")}
            details={{ width: size.width, height: size.height }}
            label={tpl === "carousel" ? `Conserver la slide ${page + 1} (JPG)` : "Conserver en JPG"}
          />
        </div>
      </div>
      <figure className="min-w-0 space-y-2">
        <canvas
          ref={ref}
          width={size.width}
          height={size.height}
          aria-label="Aperçu du visuel"
          className="w-full max-w-88 border bg-white"
        />
        <figcaption className="text-xs text-muted-foreground">
          Aperçu à l’échelle · export {size.width}×{size.height} px
        </figcaption>
      </figure>
    </div>
  );
}

function VideoStudio({ task, ai }: { task: GrowthTask; ai: AiState }) {
  let n = 0;
  const id = () => `s${Date.now().toString(36)}${n++}`;
  const [scenes, setScenes] = useState<Scene[]>(() => {
    const s = scenesFromScript(task.body || "", id);
    return s.length
      ? s
      : [
          {
            id: id(),
            duration: 3,
            screenText: task.hook || task.title,
            voiceOver: "",
            subtitle: "",
          },
        ];
  });
  const [recording, setRecording] = useState(false);
  const [assembled, setAssembled] = useState<{ blob: Blob; duration: number } | null>(null);
  useEffect(() => {
    setAssembled(null);
  }, [scenes]);
  const ref = useRef<HTMLCanvasElement>(null);
  const [shown, setShown] = useState(0);
  const first = scenes[Math.min(shown, scenes.length - 1)];
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx || !first || recording) return;
    const paint = (bg?: HTMLImageElement) =>
      draw(ctx, 1080, 1920, { title: first.screenText, text: first.subtitle, cta: "" }, bg);
    if (first.mediaUrl && first.mediaKind === "image") {
      const bg = new Image();
      bg.onload = () => paint(bg);
      bg.src = first.mediaUrl;
    } else paint();
  }, [first, recording]);
  const total = scenes.reduce((a, s) => a + s.duration, 0);
  const set = (i: number, patch: Partial<Scene>) =>
    setScenes((ss) => ss.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  useEffect(() => () => scenes.forEach((s) => s.mediaUrl && URL.revokeObjectURL(s.mediaUrl)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const textFile = (content: string, name: string) => {
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    download(url, name);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  async function exportVideo() {
    const canvas = ref.current;
    const mime =
      typeof MediaRecorder === "undefined"
        ? null
        : pickVideoMime((t) => MediaRecorder.isTypeSupported(t));
    if (!canvas || !mime) {
      toast.error("Ce navigateur ne permet pas l’assemblage vidéo local. Exportez le storyboard.");
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      toast.error("Assemblage vidéo impossible.");
      return;
    }
    const rec = new MediaRecorder(canvas.captureStream(30), { mimeType: mime });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise<void>((r) => (rec.onstop = () => r()));
    setRecording(true);
    rec.start();
    for (const s of scenes) {
      let bg: HTMLImageElement | HTMLVideoElement | undefined;
      if (s.mediaUrl && s.mediaKind === "image") {
        bg = new Image();
        bg.src = s.mediaUrl;
        await bg.decode().catch(() => undefined);
      }
      if (s.mediaUrl && s.mediaKind === "video") {
        bg = document.createElement("video");
        bg.src = s.mediaUrl;
        bg.muted = true;
        await bg.play().catch(() => undefined);
      }
      const end = performance.now() + s.duration * 1000;
      while (performance.now() < end) {
        draw(ctx, 1080, 1920, { title: s.screenText, text: s.subtitle, cta: "" }, bg);
        await new Promise((r) => requestAnimationFrame(r));
      }
      if (bg instanceof HTMLVideoElement) bg.pause();
    }
    rec.stop();
    await done;
    setRecording(false);
    setAssembled({ blob: new Blob(chunks, { type: mime }), duration: total });
    toast.success(
      `Vidéo ${extensionFor(mime).toUpperCase()} muette assemblée ; cliquez sur Conserver pour l’enregistrer.`,
    );
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Format vertical 9:16 · {scenes.length} scènes · {total} s. Les scènes sont préparées à
          partir du script du brouillon. Voix off : texte à enregistrer vous-même, aucune synthèse
          vocale.
        </p>
        {scenes.map((s, i) => (
          <fieldset key={s.id} className="space-y-2 border-t pt-4" onFocus={() => setShown(i)}>
            <legend className="px-1 text-sm font-medium">Scène {i + 1}</legend>
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-sm">
                Durée (s){" "}
                <Input
                  type="number"
                  min={1}
                  max={15}
                  className="inline-block w-20"
                  value={s.duration}
                  onChange={(e) => set(i, { duration: clampDuration(Number(e.target.value)) })}
                />
              </label>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Monter"
                onClick={() => setScenes((ss) => moveScene(ss, i, -1))}
              >
                <ArrowUp />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Descendre"
                onClick={() => setScenes((ss) => moveScene(ss, i, 1))}
              >
                <ArrowDown />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Supprimer"
                disabled={scenes.length === 1}
                onClick={() => setScenes((ss) => ss.filter((x) => x.id !== s.id))}
              >
                <Trash2 />
              </Button>
            </div>
            <Input
              aria-label="Texte à l’écran"
              value={s.screenText}
              maxLength={90}
              onChange={(e) => set(i, { screenText: e.target.value })}
              placeholder="Texte à l’écran"
            />
            <Textarea
              aria-label="Voix off"
              value={s.voiceOver}
              onChange={(e) => set(i, { voiceOver: e.target.value })}
              placeholder="Voix off (à enregistrer)"
            />
            <Input
              aria-label="Sous-titre"
              value={s.subtitle}
              maxLength={120}
              onChange={(e) => set(i, { subtitle: e.target.value })}
              placeholder="Sous-titre"
            />
            <input
              type="file"
              accept="image/*,video/*"
              aria-label="Média de la scène"
              className="block text-sm"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f)
                  set(i, {
                    mediaUrl: URL.createObjectURL(f),
                    mediaKind: f.type.startsWith("video") ? "video" : "image",
                  });
              }}
            />
          </fieldset>
        ))}
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={scenes.length >= 20}
            onClick={() =>
              setScenes((ss) => [
                ...ss,
                { id: id(), duration: 3, screenText: "", voiceOver: "", subtitle: "" },
              ])
            }
          >
            <Plus />
            Scène
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              textFile(storyboardText(task, scenes), `${slug(task.title)}-storyboard.txt`)
            }
          >
            <Download />
            Storyboard
          </Button>
          <Button
            variant="outline"
            onClick={() => textFile(toSrt(scenes), `${slug(task.title)}.srt`)}
          >
            <Download />
            Sous-titres SRT
          </Button>
          <Button disabled={recording} onClick={exportVideo}>
            <Film />
            {recording ? "Assemblage…" : "Assembler la vidéo"}
          </Button>
          {assembled && (
            <SaveMediaButton
              task={task}
              getBlob={async () => assembled.blob}
              details={{ width: 1080, height: 1920, duration: assembled.duration }}
              label="Conserver la vidéo privée"
            />
          )}
          <SaveMediaButton
            task={task}
            getBlob={() =>
              new Promise((resolve) =>
                ref.current ? ref.current.toBlob(resolve, "image/jpeg", 0.92) : resolve(null),
              )
            }
            details={{ width: 1080, height: 1920 }}
            label={`Conserver la couverture (scène ${Math.min(shown, scenes.length - 1) + 1})`}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          « Assembler la vidéo » produit dans votre navigateur un montage muet des scènes (texte à
          l’écran et médias importés) ; la couverture est l’image de la scène affichée dans
          l’aperçu. Les fichiers sources des scènes restent locaux.
        </p>
        <VideoGeneration task={task} ai={ai} />
      </div>
      <figure className="min-w-0 space-y-2">
        <canvas
          ref={ref}
          width={1080}
          height={1920}
          aria-label="Aperçu vidéo"
          className="w-full max-w-60 border bg-white"
        />
        <figcaption className="text-xs text-muted-foreground">
          Aperçu 9:16 · scène {Math.min(shown, scenes.length - 1) + 1} / {scenes.length}
        </figcaption>
      </figure>
    </div>
  );
}

function VideoGeneration({ task, ai }: { task: GrowthTask; ai: AiState }) {
  const start = useServerFn(startGrowthVideo);
  const list = useServerFn(listGrowthVideoJobs);
  const check = useServerFn(checkGrowthVideo);
  const qc = useQueryClient();
  const [brief, setBrief] = useState(task.visual_brief || `Plan d’illustration : ${task.title}`);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const jobs = useQuery({
    queryKey: ["growth-video-jobs", task.id],
    queryFn: () => list({ data: { taskId: task.id } }),
    retry: false,
  });
  const active = jobs.data?.find((j) => ["queued", "in_progress", "saving"].includes(j.status));
  const progress = useQuery({
    queryKey: ["growth-video-check", active?.id],
    enabled: Boolean(active),
    retry: false,
    refetchInterval: (q) => (q.state.data?.error || q.state.error ? false : 10000),
    queryFn: async () => {
      const result = await check({ data: { id: active?.id ?? "" } });
      if (result.status === "saved" || result.status === "failed") {
        await Promise.all([
          qc.invalidateQueries({ queryKey: ["growth-video-jobs", task.id] }),
          qc.invalidateQueries({ queryKey: ["growth"] }),
          qc.invalidateQueries({ queryKey: ["growth-media"] }),
        ]);
      }
      return result;
    },
  });
  const aiReady = ai.configured && !ai.paused;
  async function run() {
    if (
      working ||
      !window.confirm(
        `Générer un plan vidéo de ${VIDEO_SECONDS} s avec Lovable AI ? Une vidéo consomme nettement plus de crédits qu’une image et ne peut pas être annulée une fois lancée.`,
      )
    )
      return;
    setWorking(true);
    setError("");
    try {
      const result = await start({ data: { taskId: task.id, revision: task.revision, brief } });
      if (result.error) setError(result.error);
      await qc.invalidateQueries({ queryKey: ["growth-video-jobs", task.id] });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lancement impossible.");
    } finally {
      setWorking(false);
    }
  }
  return (
    <section className="space-y-3 border-t pt-6">
      <h4 className="text-sm font-semibold">Plan vidéo généré (facultatif)</h4>
      <AiNotice ai={ai} />
      <p className="text-xs text-muted-foreground">
        Lovable AI · un plan muet de {VIDEO_SECONDS} s en 9:16 (720p), sans texte ni logo, à
        utiliser comme séquence d’illustration. Ce n’est pas le montage complet du script : les
        textes à l’écran, la voix off et les sous-titres restent ceux du storyboard. La vidéo est
        enregistrée dans les médias privés du brouillon et annule la validation précédente.
      </p>
      <label className="block space-y-1 text-sm">
        Description du plan
        <Textarea
          aria-label="Description du plan vidéo"
          value={brief}
          minLength={10}
          maxLength={1500}
          onChange={(e) => setBrief(e.target.value)}
        />
      </label>
      <Button
        variant="gold"
        disabled={
          !aiReady ||
          working ||
          Boolean(active) ||
          brief.trim().length < 10 ||
          Boolean(task.manual_published_at)
        }
        onClick={run}
      >
        {working ? <Loader2 className="animate-spin" /> : <Sparkles />}
        {working ? "Lancement…" : "Générer le plan vidéo"}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {jobs.error && (
        <p role="alert" className="text-sm text-destructive">
          {jobs.error.message}
        </p>
      )}
      {!!jobs.data?.length && (
        <ul className="divide-y text-sm">
          {jobs.data.map((j) => {
            const live = j.id === active?.id ? progress.data : undefined;
            const status = (live?.status ?? j.status) as VideoJobStatus;
            const message = live?.error || j.error;
            return (
              <li key={j.id} className="space-y-1 py-3">
                <p>
                  {new Date(j.created_at).toLocaleString("fr-SN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Africa/Dakar",
                  })}
                  {" · "}
                  <span className="font-medium">{videoStatusLabel[status] ?? status}</span>
                </p>
                {message && <p className="text-destructive">{message}</p>}
                {j.id === active?.id && message && (
                  <Button size="sm" variant="outline" onClick={() => progress.refetch()}>
                    Réessayer
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
