import { useState } from "react";
import { useAcademyNavigation } from "./use-academy-navigation";
import { useCourseProgress } from "@/hooks/use-course-progress";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Check, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { AcademyQuiz } from "./AcademyQuiz";
import {
  academySources,
  courseTwo,
  finalQuiz,
  formalizationChecklist,
  lessonProgress,
} from "@/lib/academy";

export function AcademyCourse() {
  const lessons = courseTwo.modules.flatMap((m) => m.lessons);
  const [index, setIndex] = useState(0);
  const { contentRef, programmeRef, showContent, showProgramme } = useAcademyNavigation();
  const saved = useCourseProgress(
    "creer-formaliser-entreprise-senegal",
    lessons.map((l) => l.id),
  );
  const completed = saved.completed;
  const [exercises, setExercises] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<number[]>([]);
  const [guide, setGuide] = useState(false);
  const [summary, setSummary] = useState(false);
  const lesson = lessons[index];
  const module = courseTwo.modules.find((m) => m.lessons.some((l) => l.id === lesson?.id));
  const progress = lessonProgress(completed);
  if (!lesson || !module) return null;
  function go(next: number) {
    showContent();
    setIndex(next);
    setGuide(false);
    setSummary(false);
  }
  return (
    <>
      <header className="border-b bg-secondary">
        <div className="container-page py-8 md:py-12">
          <Button asChild variant="link" className="px-0">
            <Link to="/formations">
              <ArrowLeft />
              Teranga Academy
            </Link>
          </Button>
          <p className="mt-4 text-sm font-semibold text-primary">FORMATION 02 · DÉBUTANT</p>
          <h1 className="mt-3 max-w-4xl text-3xl font-semibold md:text-4xl">{courseTwo.title}</h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">{courseTwo.description}</p>
          <p className="mt-5 text-sm">
            6 modules · 12 leçons · Exercices et quiz · Sources consultées le 9 novembre 2026
          </p>
        </div>
      </header>
      <div className="container-page grid gap-8 py-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside
          ref={programmeRef}
          tabIndex={-1}
          className="min-w-0 scroll-mt-24 space-y-5"
          aria-label="Programme de formation"
        >
          <div>
            <p className="mb-2 text-sm font-semibold">
              {progress.done} / {progress.total} leçons marquées terminées
            </p>
            <progress
              className="h-2 w-full accent-primary"
              max={100}
              value={progress.percent}
              aria-label="Progression des leçons"
            />
          </div>
          <nav className="space-y-4">
            {courseTwo.modules.map((m, i) => (
              <div key={m.id}>
                <p className="mb-2 text-sm font-semibold">
                  {String(i + 1).padStart(2, "0")} · {m.title}
                </p>
                <div className="space-y-1">
                  {m.lessons.map((l) => (
                    <Button
                      key={l.id}
                      variant={lesson.id === l.id && !summary ? "secondary" : "ghost"}
                      className="h-auto min-h-10 w-full justify-start rounded-lg px-3 py-2 text-left whitespace-normal"
                      aria-current={lesson.id === l.id && !summary ? "step" : undefined}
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
            variant={summary ? "secondary" : "outline"}
            className="h-auto min-h-10 w-full whitespace-normal"
            onClick={() => setSummary(true)}
          >
            Synthèse et quiz final
          </Button>
          <p className="text-xs text-muted-foreground">
            {saved.synced
              ? saved.error
                ? "Progression non synchronisée pour le moment. Réessayez plus tard."
                : saved.loading
                  ? "Chargement de votre progression…"
                  : "Leçons terminées enregistrées sur votre compte. Réponses temporaires."
              : "Progression et réponses temporaires : connectez-vous pour enregistrer les leçons terminées."}{" "}
            Aucun document administratif à saisir.
          </p>
        </aside>
        <article
          ref={contentRef}
          tabIndex={-1}
          className="min-w-0 scroll-mt-24 space-y-7"
          aria-label={summary ? "Synthèse de la formation" : "Leçon en cours"}
        >
          <Button variant="outline" className="lg:hidden print:hidden" onClick={showProgramme}>
            <ArrowLeft />
            Retour à la liste des leçons
          </Button>
          <p className="border-l-4 border-gold bg-gold-soft p-4 text-sm text-gold-foreground">
            Contenu pédagogique d’orientation, sans avis juridique personnalisé. Aucun frais ni
            délai de traitement annoncé. Les démarches restent à confirmer auprès des services
            compétents.
          </p>
          {summary ? (
            <>
              <h2 className="text-3xl font-semibold">Mon plan de formalisation</h2>
              <p className="text-muted-foreground">
                Cette checklist est une auto-vérification de votre préparation, pas une validation
                administrative.
              </p>
              <div className="space-y-3">
                {formalizationChecklist.map((item, i) => (
                  <label key={item} className="flex items-start gap-3">
                    <Checkbox
                      className="mt-1"
                      checked={checked.includes(i)}
                      onCheckedChange={(value) =>
                        setChecked((items) =>
                          value === true
                            ? [...items.filter((x) => x !== i), i]
                            : items.filter((x) => x !== i),
                        )
                      }
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
              <AcademyQuiz questions={finalQuiz} title="Quiz de synthèse" />
            </>
          ) : (
            <>
              <div>
                <p className="mb-2 text-sm font-semibold text-primary">
                  {module.title} · Leçon {index + 1} / 12
                </p>
                <h2 className="text-3xl font-semibold">{lesson.title}</h2>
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
              <section className="space-y-3 border-t pt-5">
                <h3 className="text-lg font-semibold">Sources de la leçon</h3>
                {lesson.sources.map((key) => (
                  <a
                    key={key}
                    href={academySources[key].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-2 text-sm text-primary underline"
                  >
                    <ExternalLink className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{academySources[key].name} · consulté le 9 novembre 2026</span>
                  </a>
                ))}
              </section>
              {module.lessons.at(-1)?.id === lesson.id && (
                <>
                  <section className="space-y-4 border-t pt-6">
                    <h3 className="text-xl font-semibold">Exercice · {module.title}</h3>
                    <p>{module.exercise.prompt}</p>
                    <label className="block space-y-2">
                      <span className="text-sm font-medium">Ma réponse à l’exercice</span>
                      <Textarea
                        rows={5}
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
                  <AcademyQuiz key={module.id} questions={module.quiz} title="Quiz du module" />
                </>
              )}
              <div className="flex flex-wrap items-center gap-3 border-t pt-5">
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
                  <Button variant="outline" onClick={() => setSummary(true)}>
                    Passer à la synthèse
                    <ArrowRight />
                  </Button>
                )}
              </div>
            </>
          )}
          <details className="border-t pt-5">
            <summary className="cursor-pointer font-semibold">
              Bibliographie et limites de vérification
            </summary>
            <div className="mt-4 space-y-3 text-sm">
              {Object.values(academySources).map((s) => (
                <p key={s.url}>
                  <a
                    className="text-primary underline"
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {s.name}
                  </a>{" "}
                  — consulté le 9 novembre 2026
                </p>
              ))}
              <p>
                La consultation d’une source n’atteste pas son actualisation. La fiche entreprise
                individuelle date de 2018 : reconfirmez ses pièces avant dépôt. Le lien historique
                Sénégal Services/IPRES ne restitue plus la fiche ; aucune procédure sociale
                détaillée n’en a été reprise. Les exercices sont créés par TERANGA ACADEMY et ne
                sont pas des formulaires officiels. Aucun certificat, envoi aux administrations ou
                création d’entreprise n’est réalisé.
              </p>
            </div>
          </details>
        </article>
      </div>
    </>
  );
}
