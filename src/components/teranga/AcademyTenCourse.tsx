import { useState } from "react";
import { useAcademyNavigation } from "./use-academy-navigation";
import { useCourseProgress } from "@/hooks/use-course-progress";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Check, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AcademyQuiz } from "./AcademyQuiz";
import {
  growthChecklistFields,
  courseTen,
  courseTenPassPercent,
  courseTenProgress,
  courseTenQuiz,
  growthThirtyDayPlan,
} from "@/lib/academy-ten";

export function AcademyTenCourse() {
  const lessons = courseTen.modules.flatMap((module) => module.lessons);
  const [index, setIndex] = useState(0);
  const { contentRef, programmeRef, showContent, showProgramme } = useAcademyNavigation();
  const saved = useCourseProgress(
    "developper-entreprise-croissance-partenariats-marches",
    lessons.map((lesson) => lesson.id),
  );
  const completed = saved.completed;
  const [exercises, setExercises] = useState<Record<string, string>>({});
  const [plan, setPlan] = useState<Record<string, string>>({});
  const [actions, setActions] = useState<Record<string, string>>({});
  const [view, setView] = useState<"lesson" | "plan" | "quiz">("lesson");
  const [guide, setGuide] = useState(false);
  const lesson = lessons[index];
  const module = courseTen.modules.find((item) =>
    item.lessons.some((entry) => entry.id === lesson?.id),
  );
  const progress = courseTenProgress(completed);
  if (!lesson || !module)
    return (
      <p role="alert" className="container-page py-10">
        Leçon indisponible. <Link to="/formations">Retour au catalogue</Link>
      </p>
    );
  function go(next: number) {
    showContent();
    setIndex(next);
    setView("lesson");
    setGuide(false);
  }
  return (
    <>
      <header className="border-b bg-secondary print:hidden">
        <div className="container-page py-8 md:py-12">
          <Button asChild variant="link" className="px-0">
            <Link to="/formations">
              <ArrowLeft />
              TERANGA ACADEMY
            </Link>
          </Button>
          <p className="mt-4 text-sm font-semibold text-primary">
            FORMATION 10 · INTERMÉDIAIRE/AVANCÉ
          </p>
          <h1 className="mt-3 max-w-4xl text-3xl font-semibold md:text-4xl">{courseTen.title}</h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">{courseTen.description}</p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <span>{courseTen.duration}</span>
            <span>Parcours 1–9 recommandé · Socle et moyens documentés</span>
            <span>6 modules · 12 leçons</span>
            <span>Exercices · Quiz final de 10 questions</span>
          </div>
          <details className="mt-5 max-w-3xl">
            <summary className="cursor-pointer font-semibold">Public et compétences visées</summary>
            <p className="mt-3">{courseTen.audience}</p>
            <p className="mt-3">Prérequis : {courseTen.prerequisites}</p>
            <ul className="mt-3 grid list-inside list-disc gap-2 sm:grid-cols-2">
              {courseTen.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </details>
        </div>
      </header>
      <div className="container-page grid gap-8 py-8 lg:grid-cols-[280px_minmax(0,1fr)] print:block">
        <aside
          ref={programmeRef}
          tabIndex={-1}
          className="min-w-0 scroll-mt-24 space-y-5 print:hidden"
          aria-label="Programme de formation"
        >
          <p className="text-sm font-semibold">
            {progress.done} / {progress.total} leçons · {progress.modulesDone} / 6 modules terminés
          </p>
          <progress
            className="h-2 w-full accent-primary"
            max={100}
            value={progress.percent}
            aria-label="Progression des leçons"
          />
          <nav className="space-y-4">
            {courseTen.modules.map((item, moduleIndex) => (
              <div key={item.id}>
                <p className="mb-2 text-sm font-semibold">
                  {moduleIndex + 1}. {item.title}
                </p>
                <div className="space-y-1">
                  {item.lessons.map((entry) => (
                    <Button
                      key={entry.id}
                      variant={view === "lesson" && lesson.id === entry.id ? "secondary" : "ghost"}
                      className="h-auto min-h-10 w-full justify-start px-3 py-2 text-left whitespace-normal"
                      aria-current={
                        view === "lesson" && lesson.id === entry.id ? "step" : undefined
                      }
                      onClick={() =>
                        go(lessons.findIndex((candidate) => candidate.id === entry.id))
                      }
                    >
                      {completed.includes(entry.id) ? (
                        <Check className="shrink-0" />
                      ) : (
                        <BookOpen className="shrink-0" />
                      )}
                      <span>{entry.title}</span>
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <Button
            variant={view === "plan" ? "secondary" : "outline"}
            className="h-auto min-h-10 w-full whitespace-normal"
            onClick={() => setView("plan")}
          >
            Ma checklist de croissance
          </Button>
          <Button
            variant={view === "quiz" ? "secondary" : "outline"}
            className="h-auto min-h-10 w-full whitespace-normal"
            onClick={() => setView("quiz")}
          >
            Quiz final
          </Button>
          <p className="text-xs text-muted-foreground">
            {saved.synced
              ? saved.error
                ? "Progression non synchronisée pour le moment. Réessayez plus tard."
                : saved.loading
                  ? "Chargement de votre progression…"
                  : "Leçons terminées enregistrées sur votre compte. Exercices, plan et réponses restent temporaires."
              : "Progression, exercices, plan et réponses temporaires : connectez-vous pour enregistrer les leçons terminées."}
          </p>
        </aside>
        <article
          ref={contentRef}
          tabIndex={-1}
          className="min-w-0 scroll-mt-24 space-y-7"
          aria-label={
            view === "lesson"
              ? "Leçon en cours"
              : view === "plan"
                ? "Ma checklist de croissance"
                : "Évaluation finale"
          }
        >
          <Button variant="outline" className="lg:hidden print:hidden" onClick={showProgramme}>
            <ArrowLeft />
            Retour à la liste des leçons
          </Button>
          <p className="border-l-4 border-gold bg-gold-soft p-4 text-sm text-gold-foreground print:hidden">
            Cas fil rouge : SUNU PANIER, ses personnes, partenaires et chiffres de simulation sont
            entièrement fictifs. Aucun partenaire réel, financement ouvert ni résultat de croissance
            n’est annoncé. Les UM sont des unités monétaires pédagogiques sans équivalence
            officielle. Toute exigence juridique, sectorielle ou territoriale reste à confirmer pour
            votre situation ; aucun conseil personnalisé ni garantie de conformité. Ne saisissez
            aucune donnée privée réelle.
          </p>
          {view === "lesson" ? (
            <>
              <div>
                <p className="mb-2 text-sm font-semibold text-primary">
                  {module.title} · Leçon {index + 1} / 12
                </p>
                <h2 className="text-2xl font-semibold md:text-3xl">{lesson.title}</h2>
                <p className="mt-3 text-muted-foreground">Objectif : {lesson.objective}</p>
              </div>
              <div className="space-y-4 leading-relaxed">
                {lesson.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <div className="border-l-4 border-primary pl-4">
                <h3 className="font-semibold">À retenir</h3>
                <p className="mt-2">{lesson.takeaway}</p>
              </div>
              {module.lessons.at(-1)?.id === lesson.id && (
                <section className="space-y-4 border-t pt-6">
                  <h3 className="text-xl font-semibold">Exercice pratique · {module.title}</h3>
                  <p>{module.exercise.prompt}</p>
                  <label className="block space-y-2">
                    <span className="text-sm font-medium">Ma réponse à l’exercice</span>
                    <Textarea
                      rows={6}
                      maxLength={5000}
                      value={exercises[module.id] ?? ""}
                      onChange={(event) =>
                        setExercises((values) => ({ ...values, [module.id]: event.target.value }))
                      }
                    />
                  </label>
                  <Button variant="outline" onClick={() => setGuide(!guide)}>
                    {guide ? "Masquer le corrigé" : "Voir le corrigé"}
                  </Button>
                  {guide && (
                    <p className="border-l-4 border-gold pl-4 text-sm">{module.exercise.guide}</p>
                  )}
                </section>
              )}
              <div className="flex flex-wrap gap-3 border-t pt-5 print:hidden">
                <Button
                  disabled={completed.includes(lesson.id)}
                  onClick={() => saved.markDone(lesson.id)}
                >
                  <Check />
                  {completed.includes(lesson.id) ? "Leçon terminée" : "Marquer la leçon terminée"}
                </Button>
                <Button
                  variant="outline"
                  disabled={index === 0}
                  aria-label="Leçon précédente"
                  onClick={() => go(index - 1)}
                >
                  <ArrowLeft />
                </Button>
                {index < lessons.length - 1 ? (
                  <Button variant="outline" onClick={() => go(index + 1)}>
                    Leçon suivante
                    <ArrowRight />
                  </Button>
                ) : (
                  <Button variant="outline" onClick={() => setView("plan")}>
                    Préparer mon plan de croissance
                    <ArrowRight />
                  </Button>
                )}
              </div>
            </>
          ) : view === "quiz" ? (
            <>
              <h2 className="text-2xl font-semibold">Évaluation finale</h2>
              <p>
                Répondez aux dix questions pour afficher les corrections et leurs explications. Vous
                pouvez réessayer ; ce quiz ne délivre ni diplôme, ni certification reconnue, ni
                attestation.
              </p>
              <AcademyQuiz
                questions={courseTenQuiz}
                title="Quiz final · Croissance, partenariats et nouveaux marchés"
                passPercent={courseTenPassPercent}
              />
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-3xl font-semibold">Ma checklist de croissance</h2>
                <Button variant="outline" className="print:hidden" onClick={() => window.print()}>
                  <Printer />
                  Imprimer ma checklist
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Checklist pédagogique de croissance : notez hypothèses, limites, preuves et
                décisions sans contacts, contrats, accès ou informations privées réels. Ce cours ne
                conclut aucun partenariat et ne lance aucune opération. Les notes restent
                temporaires ; imprimez-les avant de quitter la page.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                {growthChecklistFields.map((field) => (
                  <label key={field} className="block space-y-2">
                    <span className="font-medium">{field}</span>
                    <Textarea
                      className="print:hidden"
                      rows={4}
                      maxLength={3000}
                      value={plan[field] ?? ""}
                      onChange={(event) =>
                        setPlan((values) => ({ ...values, [field]: event.target.value }))
                      }
                    />
                    <p className="hidden min-h-24 whitespace-pre-wrap border-b pb-3 print:block">
                      {plan[field] || "À compléter : ........................................"}
                    </p>
                  </label>
                ))}
              </div>
              <h3 className="border-t pt-6 text-2xl font-semibold">
                Mon plan d’action sur 30 jours
              </h3>
              <p className="text-sm text-muted-foreground">
                Calendrier pédagogique adaptable à vos moyens, sans résultat garanti. Respectez les
                accords des interlocuteurs et reportez tout engagement impossible à tenir.
              </p>
              <div className="space-y-5">
                {growthThirtyDayPlan.map((step) => (
                  <label key={step.period} className="block space-y-2">
                    <span className="font-semibold">{step.period}</span>
                    <p className="text-sm">{step.action}</p>
                    <span className="block text-sm text-muted-foreground">
                      Mes actions, responsable, date choisie, preuve et décision attendue
                    </span>
                    <Textarea
                      className="print:hidden"
                      rows={3}
                      maxLength={3000}
                      value={actions[step.period] ?? ""}
                      onChange={(event) =>
                        setActions((values) => ({
                          ...values,
                          [step.period]: event.target.value,
                        }))
                      }
                    />
                    <p className="hidden min-h-20 whitespace-pre-wrap border-b print:block">
                      {actions[step.period] || "........................................"}
                    </p>
                  </label>
                ))}
              </div>
              <Button className="print:hidden" onClick={() => setView("quiz")}>
                Passer au quiz final
                <ArrowRight />
              </Button>
            </>
          )}
          <section className="space-y-4 border-t pt-6 print:hidden">
            <h3 className="text-lg font-semibold">Ressources utiles pour poursuivre</h3>
            <p className="text-sm text-muted-foreground">
              Reprenez vos preuves et moyens existants sans refaire les cours précédents. Ces
              supports internes sont pédagogiques, pas un audit, un contrat ou une certification.
              Aucun recours à une source externe n’est nécessaire pour les conventions de ce
              parcours ; droits, obligations, autorisations et conditions financières restent à
              confirmer auprès des interlocuteurs compétents avant un engagement réel.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button asChild variant="outline" className="h-auto justify-start whitespace-normal">
                <Link to="/formations/etude-de-marche-strategie-commerciale">
                  Reprendre mes preuves de marché · Formation 3
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto justify-start whitespace-normal">
                <Link to="/formations/business-plan-previsionnel-financier">
                  Reprendre mes moyens · Formation 4
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto justify-start whitespace-normal">
                <Link to="/formations/gerer-entreprise-quotidien-organisation-pilotage">
                  Reprendre ma capacité et ma qualité · Formation 8
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto justify-start whitespace-normal">
                <Link to="/formations/rechercher-financement-preparer-dossier">
                  Reprendre mes ressources vérifiables · Formation 5
                </Link>
              </Button>
            </div>
          </section>
        </article>
      </div>
    </>
  );
}
