import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { RotateCcw, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import teraPortrait from "@/assets/tera_assistant_portrait.webp.asset.json";
import { askAssist } from "@/lib/assist/assist.functions";
import { ASSIST_LIMITS, ASSIST_TOPICS, matchTopics, type AssistLink } from "@/lib/assist/knowledge";

type Msg = { role: "user" | "assistant"; content: string; links?: AssistLink[]; error?: boolean };

export function AssistWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const ask = useServerFn(askAssist);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [msgs, loading]);
  useEffect(() => { if (open && !loading) inputRef.current?.focus(); }, [open, loading]);

  const faq = (id: string) => {
    const t = ASSIST_TOPICS.find((x) => x.id === id)!;
    setMsgs((m) => [...m, { role: "user", content: t.question }, { role: "assistant", content: t.answer, links: t.links }]);
  };

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    if (text.length > ASSIST_LIMITS.maxChars) return;
    const history = [...msgs.filter((m) => !m.error), { role: "user" as const, content: text }];
    setMsgs((m) => [...m, { role: "user", content: text }]);
    setInput("");
    setLoading(true);
    const links = matchTopics(text).flatMap((t) => t.links);
    try {
      const res = await ask({ data: { messages: history.slice(-ASSIST_LIMITS.maxMessages).map(({ role, content }) => ({ role, content })) } });
      setMsgs((m) => [...m, res.ok ? { role: "assistant", content: res.text, links } : { role: "assistant", content: res.error, links, error: true }]);
    } catch {
      setMsgs((m) => [...m, { role: "assistant", content: "Connexion impossible avec l’assistant. Réessayez ou utilisez les questions fréquentes.", links, error: true }]);
    } finally {
      setLoading(false);
    }
  };

  if (!open)
    return (
      <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Ouvrir l’assistante TÉRA" title="Ouvrir l’assistante TÉRA"
        className="peer fixed right-4 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+var(--bottom-nav-offset,0px))] z-50 h-16 w-16 overflow-hidden rounded-full border-[3px] border-[#003822] bg-white shadow-[0_0_0_4px_rgba(0,56,34,0.18),0_8px_20px_rgba(0,0,0,0.2)] transition-transform hover:scale-105 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-[#F7BE2D] focus-visible:ring-offset-2 sm:h-[72px] sm:w-[72px]">
        <img src={teraPortrait.url} alt="" aria-hidden width={72} height={72} className="h-full w-full object-cover" />
      </button>
      <span aria-hidden className="pointer-events-none fixed right-[5.5rem] bottom-[calc(max(1rem,env(safe-area-inset-bottom))+1.25rem+var(--bottom-nav-offset,0px))] z-50 translate-x-1 whitespace-nowrap rounded-full border-l-4 border-[#F7BE2D] bg-[#003822] px-3 py-1.5 font-sans text-xs font-semibold text-white opacity-0 shadow-lg transition-all duration-200 peer-hover:translate-x-0 peer-hover:opacity-100 peer-focus-visible:translate-x-0 peer-focus-visible:opacity-100 sm:right-24 sm:bottom-[calc(max(1rem,env(safe-area-inset-bottom))+1.5rem+var(--bottom-nav-offset,0px))]">
        Bonjour, je suis TÉRA !
      </span>
      </>
    );

  return (
    <section role="dialog" aria-label="TERANGA ASSIST"
      className="fixed inset-x-2 bottom-[calc(0.5rem+var(--bottom-nav-offset,0px))] z-50 flex max-h-[min(80vh,calc(100dvh-1rem-var(--bottom-nav-offset,0px)))] flex-col rounded-2xl border bg-card shadow-2xl sm:inset-x-auto sm:right-4 sm:bottom-[calc(1rem+var(--bottom-nav-offset,0px))] sm:w-96">
      <header className="flex items-center justify-between border-b px-4 py-3">
        <div>
          <p className="font-semibold">TERANGA ASSIST</p>
          <p className="text-xs text-muted-foreground">Aide à l’utilisation de la plateforme</p>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" aria-label="Recommencer la conversation" onClick={() => setMsgs([])} disabled={loading}><RotateCcw className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" aria-label="Fermer" onClick={() => setOpen(false)}><X className="h-4 w-4" /></Button>
        </div>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm" aria-live="polite">
        {msgs.length === 0 && (
          <div>
            <p className="text-muted-foreground">Bonjour ! Posez votre question ou choisissez un sujet :</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ASSIST_TOPICS.map((t) => (
                <button key={t.id} type="button" onClick={() => faq(t.id)} className="rounded-full border px-3 py-1 text-left text-xs hover:bg-muted">{t.question}</button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "ml-8 rounded-xl bg-primary px-3 py-2 text-primary-foreground" : `mr-4 ${m.error ? "rounded-xl border border-destructive/40 px-3 py-2 text-destructive" : ""}`}>
            <p className="whitespace-pre-line">{m.content}</p>
            {m.links && m.links.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {m.links.map((l) => (
                  <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground hover:underline">{l.label} →</Link>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && <p className="text-muted-foreground" role="status">TERANGA ASSIST rédige une réponse…</p>}
        <div ref={endRef} />
      </div>
      <form className="border-t p-3" onSubmit={(e) => { e.preventDefault(); void send(); }}>
        <div className="flex items-end gap-2">
          <textarea ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} rows={2} maxLength={ASSIST_LIMITS.maxChars}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }}
            aria-label="Votre question" placeholder="Votre question…" className="flex-1 resize-none rounded-lg border bg-background px-3 py-2 text-sm" />
          <Button type="submit" size="icon" aria-label="Envoyer" disabled={loading || !input.trim()}><Send className="h-4 w-4" /></Button>
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">Réponses générées par IA, à vérifier. Ne partagez pas d’informations personnelles.</p>
      </form>
    </section>
  );
}
