import { Link } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { LEGAL_DOCS, type LegalDocKey } from "@/lib/legal/config";
import { legalSections, type LegalBlock } from "@/lib/legal/content";

const URL_RE = /(https:\/\/[^\s)]+)/;

function Text({ children }: { children: string }) {
  const parts = children.split(URL_RE);
  return (
    <>
      {parts.map((p, i) =>
        URL_RE.test(p) ? (
          <a key={i} href={p} target="_blank" rel="noreferrer" className="text-primary underline">
            {p}
          </a>
        ) : (
          p
        ),
      )}
    </>
  );
}

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string")
    return (
      <p>
        <Text>{block}</Text>
      </p>
    );
  if ("list" in block)
    return (
      <ul className="space-y-2">
        {block.list.map((item) => (
          <li key={item} className="flex gap-3">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-secondary" />
            <span className="min-w-0">{item}</span>
          </li>
        ))}
      </ul>
    );
  return (
    <p className="rounded-lg border border-dashed border-accent bg-accent/5 px-4 py-3 text-sm">
      <span className="font-semibold text-accent">À compléter — </span>
      {block.todo}
    </p>
  );
}

export function LegalPage({ doc }: { doc: LegalDocKey }) {
  const meta = LEGAL_DOCS[doc];
  const sections = legalSections(doc);
  const others = (Object.keys(LEGAL_DOCS) as LegalDocKey[]).filter((k) => k !== doc);
  return (
    <>
      <PageHeader eyebrow="Informations légales" title={meta.title} />
      <div className="container-page py-10 md:py-14">
        <div
          role="note"
          className="flex gap-3 rounded-xl border-2 border-secondary bg-secondary/10 p-4 text-sm text-primary-deep"
        >
          <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p className="min-w-0">
            <strong>Document provisoire.</strong> Ce texte doit être relu et validé juridiquement
            avant le lancement. Les passages marqués « À compléter » ne sont pas encore établis.
          </p>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Version {meta.version} — mise à jour le {meta.updatedLabel}
        </p>

        <div className="mt-8 grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <nav aria-label="Sommaire" className="print:hidden lg:sticky lg:top-24 lg:self-start">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-primary-deep">
              Sommaire
            </h2>
            <ol className="mt-3 space-y-2 text-sm">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-muted-foreground hover:text-primary">
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="min-w-0 max-w-3xl space-y-10 leading-relaxed">
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-24 space-y-4">
                <h2 className="text-xl font-semibold text-primary-deep md:text-2xl">{s.title}</h2>
                {s.blocks.map((b, i) => (
                  <Block key={i} block={b} />
                ))}
              </section>
            ))}
            <footer className="border-t pt-6 text-sm print:hidden">
              <p className="font-semibold text-primary-deep">Autres documents</p>
              <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                {others.map((k) => (
                  <li key={k}>
                    <Link to={LEGAL_DOCS[k].path} className="text-primary underline">
                      {LEGAL_DOCS[k].title}
                    </Link>
                  </li>
                ))}
              </ul>
            </footer>
          </article>
        </div>
      </div>
    </>
  );
}
