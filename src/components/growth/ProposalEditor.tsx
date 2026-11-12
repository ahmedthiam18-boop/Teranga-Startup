import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Save, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  channels,
  audiences,
  taskTypes,
  proposalSchema,
  type GrowthTask,
} from "@/lib/growth/schema";
import { generateGrowth } from "@/lib/growth/ai.functions";
import type { z } from "zod";
import {
  manualDraft,
  manualTemplates,
  registrationLink,
  type ManualTemplate,
} from "@/lib/growth/tools";

export function ProposalEditor({
  task,
  initialType = "Contenu",
  aiAvailable,
  aiReason,
  onSave,
  onCancel,
}: {
  task?: GrowthTask | undefined;
  initialType?: (typeof taskTypes)[number];
  aiAvailable: boolean;
  aiReason?: string | undefined;
  onSave: (
    proposal: z.infer<typeof proposalSchema>,
    id?: string,
    revision?: number,
  ) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    title: task?.title ?? "",
    task_type: task?.task_type ?? initialType,
    objective: task?.objective ?? "",
    audience: task?.audience ?? audiences[0],
    channel: task?.channel ?? channels[0],
    tone: task?.tone ?? "Professionnel, humain et accessible",
    body: task?.body ?? "",
  });
  const [busy, setBusy] = useState<"save" | "ai" | null>(null);
  const [error, setError] = useState("");
  const [template, setTemplate] = useState<ManualTemplate>("Publication");
  const generate = useServerFn(generateGrowth);
  const update = (key: keyof typeof form, value: string) =>
    setForm((previous) => ({ ...previous, [key]: value }));
  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const parsed = proposalSchema.safeParse(form);
    if (!parsed.success) {
      setError("Vérifiez le titre, l’objectif, le public et le ton.");
      return;
    }
    setBusy("save");
    try {
      await onSave(parsed.data, task?.id, task?.revision);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Enregistrement impossible.");
    } finally {
      setBusy(null);
    }
  }
  async function runAI() {
    const parsed = proposalSchema.safeParse(form);
    if (!parsed.success) {
      setError("Renseignez le titre et l’objectif avant de générer.");
      return;
    }
    setBusy("ai");
    setError("");
    try {
      const result = await generate({ data: parsed.data });
      if (result.error) setError(result.error);
      else {
        update("body", result.text);
        toast.success("Proposition générée, non enregistrée.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "La génération a échoué.");
    } finally {
      setBusy(null);
    }
  }
  const selectClass = "h-10 w-full rounded-md border bg-background px-3 text-sm";
  return (
    <form onSubmit={submit} className="space-y-5 border-t pt-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl">{task ? "Modifier la proposition" : "Nouvelle proposition"}</h2>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Fermer
        </Button>
      </div>
      <label className="block space-y-2 text-sm font-medium">
        Titre
        <Input
          required
          minLength={3}
          maxLength={200}
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="space-y-2 text-sm font-medium">
          Type
          <select
            className={selectClass}
            value={form.task_type}
            onChange={(e) => update("task_type", e.target.value)}
          >
            {taskTypes.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label className="space-y-2 text-sm font-medium">
          Public
          <select
            className={selectClass}
            value={form.audience}
            onChange={(e) => update("audience", e.target.value)}
          >
            {!audiences.some((x) => x === form.audience) && <option>{form.audience}</option>}
            {audiences.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label className="space-y-2 text-sm font-medium">
          Canal
          <select
            className={selectClass}
            value={form.channel}
            onChange={(e) => update("channel", e.target.value)}
          >
            {channels.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block space-y-2 text-sm font-medium">
        Objectif
        <Textarea
          required
          minLength={3}
          maxLength={2000}
          value={form.objective}
          onChange={(e) => update("objective", e.target.value)}
        />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        Ton
        <Input
          required
          minLength={2}
          maxLength={500}
          value={form.tone}
          onChange={(e) => update("tone", e.target.value)}
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <label className="space-y-2 text-sm font-medium">
          Modèle manuel
          <select
            className={selectClass}
            value={template}
            disabled={Boolean(busy)}
            onChange={(e) => {
              const value = manualTemplates.find((item) => item === e.target.value);
              if (value) setTemplate(value);
            }}
          >
            {manualTemplates.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <Button
          type="button"
          variant="outline"
          disabled={Boolean(busy)}
          onClick={() => {
            const parsed = proposalSchema.safeParse(form);
            if (!parsed.success) {
              setError("Renseignez le titre et l’objectif avant de préparer le modèle.");
              return;
            }
            if (
              form.body.trim() &&
              !window.confirm("Remplacer le texte actuel par le modèle manuel ?")
            )
              return;
            update("body", manualDraft(parsed.data, template));
            setError("");
          }}
        >
          Préparer sans IA
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={Boolean(busy)}
          onClick={() => {
            update(
              "body",
              `${form.body}\n\nInscription : ${registrationLink(window.location.origin, form.channel, form.title)}`,
            );
          }}
        >
          Ajouter le lien d’inscription UTM
        </Button>
        <Button
          type="button"
          variant="gold"
          disabled={Boolean(busy) || !aiAvailable}
          onClick={runAI}
        >
          {busy === "ai" ? <Loader2 className="animate-spin" /> : <Sparkles />}Préparer avec l’IA
        </Button>
        {!aiAvailable && (
          <p className="text-sm text-muted-foreground">
            {aiReason ?? "La génération IA n’est pas configurée."}
          </p>
        )}
      </div>
      <label className="block space-y-2 text-sm font-medium">
        Proposition
        <Textarea
          className="min-h-64"
          maxLength={30000}
          value={form.body}
          onChange={(e) => update("body", e.target.value)}
        />
      </label>
      {(task?.status === "approved" || task?.status === "pending") && (
        <p className="text-sm text-sunset">Toute modification annule l’approbation précédente.</p>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button disabled={Boolean(busy)} type="submit">
        <Save />
        {busy === "save" ? "Enregistrement…" : "Enregistrer le brouillon"}
      </Button>
    </form>
  );
}
