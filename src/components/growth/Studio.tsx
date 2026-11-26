import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Download, Film, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { GrowthTask } from "@/lib/growth/schema";
import { MediaLibrary, SaveMediaButton } from "./MediaLibrary";
import {
  clampDuration,
  extensionFor,
  moveScene,
  pickVideoMime,
  scenesFromScript,
  storyboardText,
  templatesFor,
  toSrt,
  videoEligible,
  visualTemplates,
  type Scene,
  type VisualTemplate,
} from "@/lib/growth/studio";

type Palette = { deep: string; gold: string; light: string };
function palette(): Palette {
  const s = getComputedStyle(document.documentElement);
  const v = (n: string, f: string) => s.getPropertyValue(n).trim() || f;
  return {
    deep: v("--primary-deep", "#1f4d3a"),
    gold: v("--gold", "#d4a72c"),
    light: v("--primary-foreground", "#ffffff"),
  };
}
function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  max: number,
  lh: number,
) {
  let line = "";
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > max && line) {
      ctx.fillText(line, x, y);
      y += lh;
      line = word;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y);
  return y + lh;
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
  ctx.fillStyle = p.deep;
  ctx.fillRect(0, 0, w, h);
  if (bg) {
    ctx.globalAlpha = 0.45;
    const bw = (bg as HTMLImageElement).naturalWidth || (bg as HTMLVideoElement).videoWidth || w;
    const bh = (bg as HTMLImageElement).naturalHeight || (bg as HTMLVideoElement).videoHeight || h;
    const k = Math.max(w / bw, h / bh);
    ctx.drawImage(bg, (w - bw * k) / 2, (h - bh * k) / 2, bw * k, bh * k);
    ctx.globalAlpha = 1;
  }
  // Official mark from the Logo component: rounded square with a gold diamond + wordmark.
  ctx.fillStyle = p.light;
  ctx.globalAlpha = 0.15;
  ctx.fillRect(72, 72, 84, 84);
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(114, 114);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = p.gold;
  ctx.fillRect(-14, -14, 28, 28);
  ctx.restore();
  ctx.font = "bold 40px sans-serif";
  ctx.fillStyle = p.light;
  ctx.fillText("TERANGA", 180, 128);
  ctx.fillStyle = p.gold;
  ctx.fillText(" STARTUP", 180 + ctx.measureText("TERANGA").width, 128);
  ctx.fillStyle = p.light;
  ctx.font = "bold 76px sans-serif";
  let y = wrap(ctx, c.title, 72, h * 0.36, w - 144, 88);
  ctx.font = "40px sans-serif";
  y = wrap(ctx, c.text, 72, y + 20, w - 144, 54);
  if (c.cta) {
    ctx.font = "bold 40px sans-serif";
    const tw = ctx.measureText(c.cta).width;
    ctx.fillStyle = p.gold;
    ctx.fillRect(72, h - 200, tw + 80, 96);
    ctx.fillStyle = p.deep;
    ctx.fillText(c.cta, 112, h - 138);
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

export function Studio({ tasks }: { tasks: GrowthTask[] }) {
  const drafts = tasks.filter((t) => t.task_type === "Contenu");
  const [taskId, setTaskId] = useState(drafts[0]?.id ?? "");
  const task = drafts.find((t) => t.id === taskId);
  const [mode, setMode] = useState<"visual" | "video">("visual");
  if (!drafts.length)
    return (
      <p className="text-sm text-muted-foreground">
        Aucun brouillon de contenu. Créez d’abord un brouillon (aucun contenu fictif n’est ajouté).
      </p>
    );
  return (
    <div className="space-y-4">
      <p className="rounded-md border border-gold/40 bg-gold-soft p-3 text-sm">
        Médias conservés dans un stockage privé après enregistrement explicite. Chaque ajout,
        remplacement ou suppression révoque l’approbation du brouillon. Aucun partage public ni
        publication sociale. Téléchargement des médias enregistrés après nouvelle validation.
      </p>
      <div className="flex flex-wrap gap-2">
        <select
          aria-label="Brouillon source"
          className="h-9 max-w-full rounded-md border bg-background px-2 text-sm"
          value={taskId}
          onChange={(e) => setTaskId(e.target.value)}
        >
          {drafts.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title} · {t.channel} · {t.format} · {t.status}
            </option>
          ))}
        </select>
        <Button
          variant={mode === "visual" ? "secondary" : "ghost"}
          onClick={() => setMode("visual")}
        >
          <ImageIcon />
          Studio visuel
        </Button>
        <Button
          variant={mode === "video" ? "secondary" : "ghost"}
          disabled={!task || !videoEligible(task)}
          onClick={() => setMode("video")}
        >
          <Film />
          Studio vidéo
        </Button>
      </div>
      {task &&
        (mode === "video" && videoEligible(task) ? (
          <VideoStudio key={task.id} task={task} />
        ) : (
          <VisualStudio key={task.id} task={task} />
        ))}
      {task && <MediaLibrary key={`${task.id}-${task.revision}`} task={task} />}
    </div>
  );
}

function useMedia() {
  const [media, setMedia] = useState<{ url: string; kind: "image" | "video" } | null>(null);
  useEffect(
    () => () => {
      if (media) URL.revokeObjectURL(media.url);
    },
    [media],
  );
  return [
    media,
    (f?: File) =>
      setMedia(
        f
          ? { url: URL.createObjectURL(f), kind: f.type.startsWith("video") ? "video" : "image" }
          : null,
      ),
  ] as const;
}

function VisualStudio({ task }: { task: GrowthTask }) {
  const options = templatesFor(task.channel);
  const [tpl, setTpl] = useState<VisualTemplate>(options[0] ?? "square");
  const [pages, setPages] = useState<Content[]>([
    {
      title: task.hook || task.title,
      text: (task.body || "").slice(0, 160),
      cta: "Inscription gratuite",
    },
  ]);
  const [page, setPage] = useState(0);
  const [media, setMedia] = useMedia();
  const ref = useRef<HTMLCanvasElement>(null);
  const size = visualTemplates[tpl];
  const current = pages[page] ?? pages[0] ?? { title: "", text: "", cta: "" };
  const img = useMemo(() => {
    if (!media || media.kind !== "image") return null;
    const i = new Image();
    i.src = media.url;
    return i;
  }, [media]);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const render = () => draw(ctx, size.width, size.height, current, img ?? undefined);
    render();
    if (img && !img.complete) img.onload = render;
  }, [size, current, img]);
  const update = (patch: Partial<Content>) =>
    setPages((ps) => ps.map((p, i) => (i === page ? { ...p, ...patch } : p)));
  function imageBlob(type: "image/png" | "image/jpeg"): Promise<Blob | null> {
    const canvas = ref.current;
    if (!canvas) return Promise.resolve(null);
    return new Promise((resolve) => canvas.toBlob(resolve, type, 0.92));
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-3">
        <select
          aria-label="Modèle"
          className="h-9 rounded-md border bg-background px-2 text-sm"
          value={tpl}
          onChange={(e) => {
            setTpl(e.target.value as VisualTemplate);
            setPage(0);
          }}
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {visualTemplates[o].label} · {visualTemplates[o].width}×{visualTemplates[o].height}
            </option>
          ))}
        </select>
        {tpl === "carousel" && (
          <div className="flex flex-wrap gap-2">
            {pages.map((_, i) => (
              <Button
                key={i}
                size="sm"
                variant={i === page ? "secondary" : "outline"}
                onClick={() => setPage(i)}
              >
                Page {i + 1}
              </Button>
            ))}
            <Button
              size="sm"
              variant="ghost"
              disabled={pages.length >= 10}
              onClick={() => {
                setPages((p) => [...p, { title: "", text: "", cta: "" }]);
                setPage(pages.length);
              }}
            >
              <Plus />
              Page
            </Button>
          </div>
        )}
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
          placeholder="CTA"
        />
        <label className="block text-sm">
          Image de fond (votre fichier, reste local)
          <input
            type="file"
            accept="image/*"
            className="mt-1 block text-sm"
            onChange={(e) => setMedia(e.target.files?.[0])}
          />
        </label>
        <p className="text-xs text-muted-foreground">
          N’utilisez que des photos dont vous détenez les droits ; aucun témoignage, partenaire ou
          opportunité non vérifié.
        </p>
        <div className="flex flex-wrap gap-2">
          <SaveMediaButton task={task} getBlob={() => imageBlob("image/png")} details={{ width: size.width, height: size.height }} label={`Conserver PNG · page ${page + 1}`} />
          <SaveMediaButton task={task} getBlob={() => imageBlob("image/jpeg")} details={{ width: size.width, height: size.height }} label={`Conserver JPG · page ${page + 1}`} />
        </div>
      </div>
      <canvas
        ref={ref}
        width={size.width}
        height={size.height}
        aria-label="Aperçu du visuel"
        className="w-full max-w-80 rounded-md border"
      />
    </div>
  );
}

function VideoStudio({ task }: { task: GrowthTask }) {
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
  useEffect(() => { setAssembled(null); }, [scenes]);
  const ref = useRef<HTMLCanvasElement>(null);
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
    if (!ctx) { toast.error("Assemblage vidéo impossible."); return; }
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
          Format vertical 9:16 · {scenes.length} scènes · {total} s. Voix off : script à enregistrer
          ou importer, aucune synthèse vocale ni génération IA vidéo.
        </p>
        {scenes.map((s, i) => (
          <fieldset key={s.id} className="space-y-2 rounded-md border p-3">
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
          {assembled && <SaveMediaButton task={task} getBlob={async () => assembled.blob} details={{ width: 1080, height: 1920, duration: assembled.duration }} label="Conserver la vidéo privée" />}
        </div>
        <p className="text-xs text-muted-foreground">
          La vidéo finale peut être conservée ; les fichiers sources des scènes restent locaux.
        </p>
      </div>
      <canvas
        ref={ref}
        width={1080}
        height={1920}
        aria-label="Aperçu vidéo"
        className="w-full max-w-60 rounded-md border"
      />
    </div>
  );
}
