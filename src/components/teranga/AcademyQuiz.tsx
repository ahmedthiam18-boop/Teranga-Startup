import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { gradeQuiz, type QuizQuestion } from "@/lib/academy";

export function AcademyQuiz({
  questions,
  title,
  passPercent,
}: {
  questions: QuizQuestion[];
  title: string;
  passPercent?: number;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const result = gradeQuiz(questions, answers);
  return (
    <section className="space-y-5 border-t pt-6" aria-label={title}>
      <h3 className="text-xl font-semibold">{title}</h3>
      {questions.map((q) => (
        <fieldset key={q.id} className="space-y-3">
          <legend className="mb-3 font-medium">{q.question}</legend>
          <RadioGroup
            aria-label={q.question}
            value={answers[q.id] === undefined ? "" : String(answers[q.id])}
            onValueChange={(value) => {
              setAnswers((a) => ({ ...a, [q.id]: Number(value) }));
              setSubmitted(false);
            }}
          >
            {q.choices.map((choice, i) => (
              <label key={choice} className="flex items-start gap-3 rounded-lg border p-3 text-sm">
                <RadioGroupItem value={String(i)} className="mt-0.5 shrink-0" />
                {choice}
              </label>
            ))}
          </RadioGroup>
          {submitted && (
            <p
              className={
                answers[q.id] === q.correct ? "text-sm text-primary" : "text-sm text-destructive"
              }
            >
              {answers[q.id] === q.correct
                ? "Bonne réponse. "
                : `À revoir. Réponse : ${q.choices[q.correct]}. `}
              {q.explanation}
            </p>
          )}
        </fieldset>
      ))}
      <Button disabled={!result.complete} onClick={() => setSubmitted(true)}>
        Corriger le quiz
      </Button>
      {submitted && (
        <p role="status" className="font-medium">
          {result.correct} / {result.total} réponse{result.total > 1 ? "s" : ""} correcte
          {result.total > 1 ? "s" : ""}. Vous pouvez réessayer.
        </p>
      )}
      {passPercent !== undefined && (
        <p className="text-sm text-muted-foreground">
          Seuil indicatif : {passPercent} % — règle pédagogique interne, sans diplôme ni
          certification officielle.
          {submitted && result.total > 0
            ? (result.correct * 100) / result.total >= passPercent
              ? " Seuil atteint."
              : " Seuil non atteint : revoyez les corrections et réessayez."
            : ""}
        </p>
      )}
    </section>
  );
}
