import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, Loader2, Save, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { generateGrowth } from "@/lib/growth/ai.functions";
import { proposalSchema, statuses } from "@/lib/growth/schema";
import { parseGenerated } from "@/lib/growth/channel-guide";
import {
  channels,
  formats,
  pillars,
  WEEKLY_TARGET,
  weekSlots,
  comparableRate,
} from "@/lib/growth/acquisition";
import type { getGrowth, GrowthAction } from "@/lib/growth/functions";

type Data = Awaited<ReturnType<typeof getGrowth>>;
type Props = { data: Data; busy: boolean; mutate: (action: GrowthAction) => Promise<void> };
const selectClass = "h-10 w-full rounded-md border bg-background px-3 text-sm";

export function AcquisitionProfile({ data, busy, mutate }: Props) {
  const [error, setError] = useState("");
  return (
    <form
      className="space-y-4 border-b pb-6"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setError("");
        try {
          await mutate({
            action: "acquisition-settings",
            value_prop: String(f.get("value_prop")),
            cta_label: String(f.get("cta_label")),
            cta_base_url: String(f.get("cta_base_url")),
            weekly_target: 6,
          });
        } catch (err) {
          setError(err instanceof Error ? err.message : "Enregistrement impossible.");
        }
      }}
    >
      <h3 className="text-xl">Acquisition entrepreneurs</h3>
      <p className="text-sm text-muted-foreground">
        6 publications principales / semaine · Inscriptions · Organique · 0 FCFA publicitaire
      </p>
      <label className="block space-y-2 text-sm font-medium">
        Proposition de valeur
        <Textarea
          name="value_prop"
          required
          minLength={3}
          maxLength={4000}
          defaultValue={
            data.settings?.acquisition_value_prop ??
            "Informer, former, orienter et connecter les entrepreneurs au Sénégal."
          }
        />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        Texte du CTA
        <Input
          name="cta_label"
          required
          minLength={3}
          maxLength={200}
          defaultValue={data.settings?.cta_label ?? "Inscription gratuite sur TERANGA STARTUP"}
        />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        Adresse publique vérifiée d’inscription
        <Input
          name="cta_base_url"
          type="url"
          maxLength={2000}
          defaultValue={data.settings?.cta_base_url ?? ""}
        />
      </label>
      <p className="text-sm text-muted-foreground">
        Champ laissé vide tant qu’aucune adresse publique publiée n’est disponible. Les générations
        IA consomment des crédits Lovable.
      </p>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <Button disabled={busy}>
        <Save />
        Enregistrer le profil d’acquisition
      </Button>
    </form>
  );
}

export function AcquisitionGenerator({ data, busy, mutate }: Props) {
  const generate = useServerFn(generateGrowth);
  const [selected, setSelected] = useState<string[]>(["LinkedIn"]);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (working) return;
    const f = new FormData(e.currentTarget);
    if (!selected.length) {
      setError("Choisissez au moins un canal.");
      return;
    }
    setWorking(true);
    setError("");
    setSaved([]);
    try {
      for (const channel of selected) {
        setCurrent(channel);
        const proposal = proposalSchema.parse({
          title: `${String(f.get("title")).slice(0, 175)} — ${channel}`,
          task_type: "Contenu",
          objective:
            "Maximiser les inscriptions gratuites d’entrepreneurs à TERANGA STARTUP. " +
            String(f.get("objective")),
          audience: "Entrepreneurs au Sénégal",
          tone: data.settings?.tone ?? "Professionnel, humain et accessible",
          channel,
          format: channel === "TikTok" ? "Reel" : String(f.get("format")),
          pillar: String(f.get("pillar")),
          body: "",
          hook: "",
          visual_brief: "",
          hashtags: "",
          cta_url: data.settings?.cta_base_url ?? "",
        });
        const result = await generate({ data: proposal });
        if (result.error) throw new Error(result.error);
        if (!result.text.trim()) throw new Error("Aucun contenu renvoyé.");
        await mutate({ action: "save", proposal: { ...proposal, ...parseGenerated(result.text) } });
        setSaved((previous) => [...previous, channel]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Génération impossible.");
    } finally {
      setWorking(false);
      setCurrent("");
    }
  }
  return (
    <form onSubmit={submit} className="space-y-4 border-b pb-6">
      <h3 className="text-xl">Générateur multicanal</h3>
      <label className="block space-y-2 text-sm font-medium">
        Sujet de la campagne
        <Input name="title" required minLength={3} maxLength={175} />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        Angle et faits vérifiés
        <Textarea name="objective" required minLength={3} maxLength={1500} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm font-medium">
          Format hors TikTok
          <select name="format" className={selectClass}>
            {formats.map((v) => (
              <option key={v} value={v}>
                {v === "Reel" ? "Vidéo courte / Reel" : v}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2 text-sm font-medium">
          Pilier éditorial
          <select name="pillar" className={selectClass}>
            {pillars.map((v) => (
              <option key={v.value} value={v.value}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <fieldset disabled={working || busy} className="flex flex-wrap gap-4">
        <legend className="mb-3 text-sm font-medium">Canaux ciblés</legend>
        {channels.map((c) => (
          <label key={c} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selected.includes(c)}
              onChange={(e) =>
                setSelected((previous) =>
                  e.target.checked ? [...previous, c] : previous.filter((v) => v !== c),
                )
              }
            />
            {c}
          </label>
        ))}
      </fieldset>
      <p className="text-sm text-muted-foreground">
        Chaque canal reçoit un texte propre (longueur, ton, structure), avec accroche, hashtags et
        brief visuel, enregistré comme brouillon distinct — jamais une publication. TikTok : script
        vidéo courte uniquement.
      </p>
      {!data.aiConfigured && (
        <p role="alert" className="text-destructive">
          La génération IA n’est pas configurée côté serveur.
        </p>
      )}
      {data.settings?.ai_pause_reason && (
        <p role="alert" className="text-destructive">
          IA en pause : {data.settings.ai_pause_reason}
        </p>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error} Les brouillons déjà enregistrés sont conservés ; les autres canaux n’ont pas été
          relancés.
        </p>
      )}
      {!!saved.length && (
        <p role="status" className="text-primary">
          Brouillons enregistrés : {saved.join(", ")}. Validation humaine requise.
        </p>
      )}
      <Button
        disabled={working || busy || !data.aiConfigured || Boolean(data.settings?.ai_pause_reason)}
        variant="gold"
      >
        {working ? <Loader2 className="animate-spin" /> : <Sparkles />}
        {working ? `Préparation ${current}…` : "Générer les brouillons par canal"}
      </Button>
    </form>
  );
}

export function WeeklyCalendar({ data, busy, mutate }: Props) {
  const [start, setStart] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState("");
  const slots = weekSlots(start);
  const monday = slots[0];
  const filled = slots.filter((d) =>
    data.calendar.some((c) => c.planned_at.slice(0, 10) === d),
  ).length;
  const sunday = monday
    ? new Date(new Date(`${monday}T00:00:00Z`).getTime() + 6 * 86400000).toISOString().slice(0, 10)
    : "";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h3 className="text-xl">Semaine · {WEEKLY_TARGET} créneaux principaux</h3>
        <label className="space-y-1 text-sm font-medium">
          Semaine du
          <Input
            aria-label="Semaine du"
            type="date"
            required
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
        </label>
      </div>
      <p role="status" className="border-l-2 border-gold pl-4 text-sm">
        <span className="font-semibold">
          {filled} / {WEEKLY_TARGET} créneaux préparés
        </span>{" "}
        cette semaine
        {filled < WEEKLY_TARGET
          ? ` · ${WEEKLY_TARGET - filled} publication(s) à planifier pour tenir la cadence.`
          : " · cadence hebdomadaire couverte."}
      </p>
      <p className="text-sm text-muted-foreground">
        Dates de préparation à Dakar (UTC), sans envoi automatique. Les déclinaisons d’un même sujet
        peuvent partager un créneau.
      </p>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {slots.map((date, index) => (
          <article key={date} className="space-y-3 rounded-md border bg-card p-4">
            <h4 className="font-semibold">
              Créneau {index + 1} ·{" "}
              {new Date(`${date}T00:00:00Z`).toLocaleDateString("fr-SN", {
                weekday: "long",
                day: "numeric",
                month: "short",
                timeZone: "Africa/Dakar",
              })}
            </h4>
            {data.calendar
              .filter((c) => c.planned_at.slice(0, 10) === date)
              .map((c) => {
                const t = data.tasks.find((t) => t.id === c.task_id);
                return (
                  <p key={c.id} className="break-words text-sm">
                    {t?.title ?? "Contenu indisponible"} · {t?.channel} · {t?.format} ·{" "}
                    {c.planned_at.slice(11, 16)} ·{" "}
                    <span className="font-medium">
                      {t?.manual_published_at
                        ? "Publié manuellement"
                        : (statuses[t?.status ?? ""] ?? "État inconnu")}
                    </span>
                  </p>
                );
              })}
            <form
              className="space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                setError("");
                try {
                  await mutate({
                    action: "schedule",
                    id: String(f.get("task")),
                    date: new Date(`${date}T${String(f.get("time"))}:00Z`).toISOString(),
                  });
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Date impossible.");
                }
              }}
            >
              <select
                aria-label={`Contenu créneau ${index + 1}`}
                name="task"
                required
                className={selectClass}
              >
                <option value="">Choisir un contenu</option>
                {data.tasks
                  .filter((t) => !t.manual_published_at && t.status !== "executed")
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} · {t.channel}
                    </option>
                  ))}
              </select>
              <Input
                aria-label={`Heure créneau ${index + 1}`}
                name="time"
                type="time"
                required
                defaultValue="09:00"
              />
              <Button
                size="sm"
                variant="outline"
                disabled={busy || date < new Date().toISOString().slice(0, 10)}
              >
                <CalendarDays />
                Enregistrer le créneau
              </Button>
            </form>
          </article>
        ))}
      </div>
      {data.calendar.some((c) => c.planned_at.slice(0, 10) === sunday) && (
        <div className="border-t pt-4">
          <h4 className="font-medium">Autres dates cette semaine · hors des six créneaux</h4>
          {data.calendar
            .filter((c) => c.planned_at.slice(0, 10) === sunday)
            .map((c) => (
              <p key={c.id} className="text-sm">
                {data.tasks.find((t) => t.id === c.task_id)?.title} · {c.planned_at}
              </p>
            ))}
        </div>
      )}
    </div>
  );
}

export function AcquisitionPerformance({ data }: { data: Data }) {
  const [channel, setChannel] = useState<string>("LinkedIn");
  const engagement = comparableRate(data.metrics, "engagement", channel);
  const conversion = comparableRate(data.metrics, "conversion", channel);
  const latest = (kind: string) =>
    [...data.metrics]
      .filter(
        (m) =>
          m.channel === channel &&
          m.metric_kind === kind &&
          m.classification === "real" &&
          m.data_origin === "manual",
      )
      .sort((a, b) => b.measured_at.localeCompare(a.measured_at))[0];
  return (
    <section className="space-y-4 border-b pb-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h3 className="text-xl">Performances d’acquisition</h3>
        <label className="space-y-1 text-sm font-medium">
          Réseau
          <select
            aria-label="Réseau de performance"
            className={selectClass}
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
          >
            {channels.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-sm text-muted-foreground">
        Saisie manuelle uniquement · dernières observations déclarées, pas des totaux. Aucune
        attribution automatique par les liens UTM.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { key: "reach", label: "Portée" },
          { key: "interactions", label: "Interactions" },
          { key: "clicks", label: "Clics" },
          { key: "registrations", label: "Inscriptions attribuées déclarées" },
        ].map(({ key, label }) => {
          const m = latest(key);
          return (
            <div key={key} className="rounded-md border bg-card p-4">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-2 text-xl font-semibold">{m ? m.value : "Non mesuré"}</p>
              {m && (
                <p className="mt-2 break-words text-xs text-muted-foreground">
                  Saisie manuelle · {m.measured_at} · {m.source}
                </p>
              )}
            </div>
          );
        })}
      </div>
      {[
        { label: "Interactions / portée", rate: engagement },
        { label: "Inscriptions / clics", rate: conversion },
      ].map(({ label, rate }) => (
        <p key={label} className="text-sm">
          {label} : <strong>{rate ? `${rate.value} %` : "Non mesuré"}</strong>
          {rate &&
            ` · ${rate.date} · ${rate.source} · contenu ${data.tasks.find((t) => t.id === rate.taskId)?.title ?? "indisponible"} · saisie manuelle`}
        </p>
      ))}
      <p className="text-xs text-muted-foreground">
        Taux uniquement pour un contenu, canal, date et source identiques, sans doublons et avec
        dénominateur positif. Les estimations et objectifs sont exclus.
      </p>
    </section>
  );
}
