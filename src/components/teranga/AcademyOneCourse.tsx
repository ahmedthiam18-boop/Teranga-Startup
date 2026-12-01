import { useState } from "react";
import { useAcademyNavigation } from "./use-academy-navigation";
import { useCourseProgress } from "@/hooks/use-course-progress";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Check, ExternalLink, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AcademyQuiz } from "./AcademyQuiz";
import {
  courseOne,
  courseOnePassPercent,
  courseOneProgress,
  courseOneQuiz,
  courseOneResources,
  projectFields,
  thirtyDayPlan,
} from "@/lib/academy-one";

export function AcademyOneCourse() {
  const lessons = courseOne.modules.flatMap((m) => m.lessons);
  const [index, setIndex] = useState(0);
  const { contentRef, programmeRef, showContent, showProgramme } = useAcademyNavigation();
  const saved = useCourseProgress(
    "de-lidee-au-projet-entrepreneurial",
    lessons.map((l) => l.id),
  );
  const completed = saved.completed;
  const [exercises, setExercises] = useState<Record<string, string>>({});
  const [project, setProject] = useState<Record<string, string>>({});
  const [actions, setActions] = useState<Record<string, string>>({});
  const [view, setView] = useState<"lesson" | "project" | "quiz">("lesson");
  const [guide, setGuide] = useState(false);
  const lesson = lessons[index];
  const module = courseOne.modules.find((m) => m.lessons.some((l) => l.id === lesson?.id));
  const progress = courseOneProgress(completed);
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
          <p className="mt-4 text-sm font-semibold text-primary">FORMATION 01 · DÉBUTANT</p>
          <h1 className="mt-3 max-w-4xl text-3xl font-semibold md:text-4xl">{courseOne.title}</h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">{courseOne.description}</p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <span>{courseOne.duration}</span>
            <span>Aucun prérequis</span>
            <span>5 modules · 10 leçons</span>
            <span>Exercices · Quiz final de 10 questions</span>
          </div>
          <details className="mt-5 max-w-3xl">
            <summary className="cursor-pointer font-semibold">Public et compétences visées</summary>
            <p className="mt-3">{courseOne.audience}</p>
            <ul className="mt-3 grid list-inside list-disc gap-2 sm:grid-cols-2">
              {courseOne.skills.map((skill) => (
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
            {progress.done} / {progress.total} leçons · {progress.modulesDone} / 5 modules terminés
          </p>
          <progress
            className="h-2 w-full accent-primary"
            max={100}
            value={progress.percent}
            aria-label="Progression des leçons"
          />
          <nav className="space-y-4">
            {courseOne.modules.map((m, i) => (
              <div key={m.id}>
                <p className="mb-2 text-sm font-semibold">
                  {i + 1}. {m.title}
                </p>
                <div className="space-y-1">
                  {m.lessons.map((l) => (
                    <Button
                      key={l.id}
                      variant={view === "lesson" && lesson.id === l.id ? "secondary" : "ghost"}
                      className="h-auto min-h-10 w-full justify-start px-3 py-2 text-left whitespace-normal"
                      aria-current={view === "lesson" && lesson.id === l.id ? "step" : undefined}
                      onClick={() => go(lessons.findIndex((item) => item.id === l.id))}
                    >
                      {completed.includes(l.id) ? (
                        <Check className="shrink-0" />
                      ) : (
                        <BookOpen className="shrink-0" />
                      )}
                      <span>{l.title}</span>
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <Button
            variant={view === "project" ? "secondary" : "outline"}
            className="h-auto min-h-10 w-full whitespace-normal"
            onClick={() => setView("project")}
          >
            Ma fiche projet et plan 30 jours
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
                  : "Leçons terminées enregistrées sur votre compte. Exercices et réponses restent temporaires."
              : "Progression, exercices et réponses temporaires : connectez-vous pour enregistrer les leçons terminées."}
          </p>
        </aside>
        <article
          ref={contentRef}
          tabIndex={-1}
          className="min-w-0 scroll-mt-24 space-y-7"
          aria-label={
            view === "lesson"
              ? "Leçon en cours"
              : view === "project"
                ? "Ma fiche projet"
                : "Évaluation finale"
          }
        >
          <Button variant="outline" className="lg:hidden print:hidden" onClick={showProgramme}>
            <ArrowLeft />
            Retour à la liste des leçons
          </Button>
          <p className="border-l-4 border-gold bg-gold-soft p-4 text-sm text-gold-foreground print:hidden">
            Cas fil rouge : TERANGA FRAIS est une activité fictive de jus locaux, pas une entreprise
            réelle. Tous les chiffres d’exemple sont fictifs et à adapter.
          </p>
          {view === "lesson" ? (
            <>
              <div>
                <p className="mb-2 text-sm font-semibold text-primary">
                  {module.title} · Leçon {index + 1} / 10
                </p>
                <h2 className="text-2xl font-semibold md:text-3xl">{lesson.title}</h2>
                <p className="mt-3 text-muted-foreground">Objectif : {lesson.objective}</p>
              </div>
              <div className="space-y-4 leading-relaxed">
                {lesson.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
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
                      onChange={(e) =>
                        setExercises((values) => ({ ...values, [module.id]: e.target.value }))
                      }
                    />
                  </label>
                  <Button variant="outline" onClick={() => setGuide(!guide)}>
                    {guide ? "Masquer les pistes" : "Voir les pistes de correction"}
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
                  <Button variant="outline" onClick={() => setView("project")}>
                    Préparer ma fiche projet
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
                questions={courseOneQuiz}
                title="Quiz final · De l’idée au projet"
                passPercent={courseOnePassPercent}
              />
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-3xl font-semibold">Ma fiche projet</h2>
                <Button variant="outline" className="print:hidden" onClick={() => window.print()}>
                  <Printer />
                  Imprimer ma fiche
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Document pédagogique personnel, sans validation officielle. N’inscrivez aucune
                donnée sensible. Pour TERANGA FRAIS, les exemples et montants restent fictifs.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                {projectFields.map((field) => (
                  <label key={field} className="block space-y-2">
                    <span className="font-medium">{field}</span>
                    <Textarea
                      className="print:hidden"
                      rows={4}
                      maxLength={3000}
                      value={project[field] ?? ""}
                      onChange={(e) =>
                        setProject((values) => ({ ...values, [field]: e.target.value }))
                      }
                    />
                    <p className="hidden min-h-24 whitespace-pre-wrap border-b pb-3 print:block">
                      {project[field] ||
                        "À compléter : ................................................................"}
                    </p>
                  </label>
                ))}
              </div>
              <h3 className="border-t pt-6 text-2xl font-semibold">
                Mon plan d’action sur 30 jours
              </h3>
              <p className="text-sm text-muted-foreground">
                Calendrier pédagogique adaptable, sans délai administratif ni résultat garanti.
              </p>
              <div className="space-y-5">
                {thirtyDayPlan.map((step) => (
                  <label key={step.period} className="block space-y-2">
                    <span className="font-semibold">{step.period}</span>
                    <p className="text-sm">{step.action}</p>
                    <span className="block text-sm text-muted-foreground">
                      Mes actions, responsable, date choisie et preuve attendue
                    </span>
                    <Textarea
                      className="print:hidden"
                      rows={3}
                      maxLength={3000}
                      value={actions[step.period] ?? ""}
                      onChange={(e) =>
                        setActions((values) => ({ ...values, [step.period]: e.target.value }))
                      }
                    />
                    <p className="hidden min-h-20 whitespace-pre-wrap border-b print:block">
                      {actions[step.period] ||
                        "................................................................"}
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
          <section className="space-y-3 border-t pt-6 print:hidden">
            <h3 className="text-lg font-semibold">Ressources officielles au Sénégal</h3>
            {courseOneResources.map((resource) => (
              <a
                key={resource.url}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 text-sm text-primary underline"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                <span>{resource.name} · lien consulté le 10 novembre 2026</span>
              </a>
            ))}
            <p className="text-sm text-muted-foreground">
              Pour compléter votre recherche, consultez les sites officiels d’ADEPME et de l’ANSD.
              Leurs liens n’ont pas pu être validés ici le 10 novembre 2026 et ne sont pas proposés
              comme vérifiés. Ces ressources ne constituent ni partenariat ni promesse de
              financement. Aucune procédure, aucun frais ni délai administratif n’est annoncé par
              cette formation.
            </p>
          </section>
        </article>
      </div>
    </>
  );
}
