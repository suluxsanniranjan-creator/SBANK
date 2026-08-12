"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Flag, Clock, ArrowRight, CheckCircle2, XCircle, BookOpen } from "lucide-react";
import { Badge, difficultyTone } from "@/components/ui/badge";
import { submitAttempt, toggleFlag, completeSession } from "../../actions";

type Option = {
  id: string;
  label: string;
  text: string;
  isCorrect: boolean;
  explanation: string | null;
};

export type QuestionVM = {
  id: string;
  stem: string;
  vignette: string | null;
  leadIn: string;
  explanation: string;
  learningPoints: string[];
  references: string[];
  difficulty: string;
  isDemo: boolean;
  isAiGenerated: boolean;
  niceReference: string | null;
  specialty: { id: string; name: string };
  topic: { id: string; name: string } | null;
  system: { id: string; name: string } | null;
  tags: { id: string; name: string }[];
  mlaContents: { id: string; title: string; code: string }[];
  guidelines: { id: string; title: string; referenceCode: string; status: string }[];
  notes: { id: string; title: string }[];
  flagged: boolean;
  options: Option[];
};

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

export function PracticeRunner({
  sessionId,
  mode,
  durationLimitSeconds,
  alreadyCompleted,
  questions,
  existingAttempts,
}: {
  sessionId: string;
  mode: string;
  durationLimitSeconds: number | null;
  alreadyCompleted: boolean;
  questions: QuestionVM[];
  existingAttempts: {
    questionId: string;
    selectedOptionId: string | null;
    isCorrect: boolean;
  }[];
}) {
  const isExam = mode === "TIMED_EXAM";
  const [index, setIndex] = useState(
    Math.min(existingAttempts.length, questions.length)
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [flaggedMap, setFlaggedMap] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(questions.map((q) => [q.id, q.flagged]))
  );
  const [correctCount, setCorrectCount] = useState(
    existingAttempts.filter((a) => a.isCorrect).length
  );
  const [answeredCount, setAnsweredCount] = useState(existingAttempts.length);
  const startTimeRef = useRef(0);
  const [remainingSeconds, setRemainingSeconds] = useState(
    durationLimitSeconds ?? 0
  );
  const [finished, setFinished] = useState(
    alreadyCompleted || existingAttempts.length >= questions.length
  );

  const current = questions[index];

  const finishSession = useCallback(() => {
    setFinished(true);
    completeSession(sessionId);
  }, [sessionId]);

  // Countdown for timed exams.
  useEffect(() => {
    if (!isExam || finished || !durationLimitSeconds) return;
    const t = setInterval(() => {
      setRemainingSeconds((s) => {
        if (s <= 1) {
          clearInterval(t);
          finishSession();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [isExam, finished, durationLimitSeconds, finishSession]);

  useEffect(() => {
    startTimeRef.current = Date.now();
  }, [index]);

  const handleSelect = useCallback(
    (optionId: string) => {
      if (answered && !isExam) return;
      setSelected(optionId);
    },
    [answered, isExam]
  );

  const goNext = useCallback(() => {
    setSelected(null);
    setAnswered(false);
    if (index + 1 >= questions.length) {
      finishSession();
    } else {
      setIndex((i) => i + 1);
    }
  }, [index, questions.length, finishSession]);

  const handleSubmit = useCallback(() => {
    if (!current || !selected) return;
    const option = current.options.find((o) => o.id === selected);
    const isCorrect = Boolean(option?.isCorrect);
    const timeSpentSeconds = Math.round((Date.now() - startTimeRef.current) / 1000);

    submitAttempt({
      sessionId,
      questionId: current.id,
      selectedOptionId: selected,
      isCorrect,
      timeSpentSeconds,
    });

    setAnsweredCount((c) => c + 1);
    if (isCorrect) setCorrectCount((c) => c + 1);

    if (isExam) {
      goNext();
    } else {
      setAnswered(true);
    }
  }, [current, selected, sessionId, isExam, goNext]);

  const handleFlag = useCallback(() => {
    if (!current) return;
    setFlaggedMap((m) => ({ ...m, [current.id]: !m[current.id] }));
    toggleFlag(current.id);
  }, [current]);

  // Keyboard shortcuts.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (finished || !current) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      const key = e.key.toLowerCase();
      const optionByKey = current.options.find(
        (o) => o.label.toLowerCase() === key
      );
      if (optionByKey) {
        e.preventDefault();
        handleSelect(optionByKey.id);
        return;
      }
      if (key === "f") {
        e.preventDefault();
        handleFlag();
      } else if (key === "enter") {
        e.preventDefault();
        if (!answered && selected) handleSubmit();
        else if (answered) goNext();
      } else if (key === "n") {
        e.preventDefault();
        if (answered) goNext();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [current, finished, answered, selected, handleSelect, handleFlag, handleSubmit, goNext]);

  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <p className="text-sm text-muted-foreground">
          This session has no questions.
        </p>
        <Link href="/practice" className="mt-4 inline-block text-sm text-primary hover:underline">
          Back to Practice
        </Link>
      </div>
    );
  }

  if (finished) {
    return (
      <ResultsScreen
        total={questions.length}
        correct={correctCount}
        answered={answeredCount}
      />
    );
  }

  const isFlagged = flaggedMap[current.id];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Question {index + 1} / {questions.length}
          </p>
          <p className="mt-1 text-xs font-medium uppercase tracking-wide text-primary">
            {current.specialty.name}
            {current.topic ? ` · ${current.topic.name}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isExam && durationLimitSeconds !== null && (
            <span className="flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1.5 text-sm font-medium tabular-nums">
              <Clock size={14} />
              {formatClock(remainingSeconds)}
            </span>
          )}
          <Badge tone={difficultyTone(current.difficulty)}>
            {current.difficulty.charAt(0) + current.difficulty.slice(1).toLowerCase()}
          </Badge>
        </div>
      </div>

      <div className="h-1 w-full overflow-hidden rounded-full bg-surface-muted">
        <div
          className="h-full bg-primary transition-all"
          style={{ width: `${((index + (answered || isExam ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      <div className="mt-6 animate-fade-in rounded-xl border border-border bg-surface p-6">
        {current.isDemo && (
          <Badge tone="accent" className="mb-3">
            Demo Question
          </Badge>
        )}
        {current.isAiGenerated && (
          <Badge tone="warning" className="mb-3 ml-2">
            AI-generated — not an official GMC question
          </Badge>
        )}

        {current.vignette && (
          <p className="mb-3 leading-relaxed">{current.vignette}</p>
        )}
        <p className="mb-4 leading-relaxed">{current.stem}</p>
        <p className="mb-5 font-medium">{current.leadIn}</p>

        <div className="space-y-2.5">
          {current.options.map((option) => {
            const isSelected = selected === option.id;
            const showCorrectness = answered && !isExam;
            const isRight = option.isCorrect;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelect(option.id)}
                disabled={answered && !isExam}
                className={optionClasses({
                  isSelected,
                  showCorrectness,
                  isRight,
                })}
              >
                <span className="flex size-6 flex-none items-center justify-center rounded-full border border-current text-xs font-semibold">
                  {option.label}
                </span>
                <span className="flex-1 text-sm leading-relaxed">{option.text}</span>
                {showCorrectness && isRight && (
                  <CheckCircle2 size={18} className="flex-none text-success" />
                )}
                {showCorrectness && isSelected && !isRight && (
                  <XCircle size={18} className="flex-none text-danger" />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={handleFlag}
            className={`focus-ring flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              isFlagged
                ? "bg-warning-tint text-warning"
                : "text-muted-foreground hover:bg-surface-muted"
            }`}
          >
            <Flag size={15} fill={isFlagged ? "currentColor" : "none"} />
            {isFlagged ? "Flagged" : "Flag question"}
          </button>

          {!answered || isExam ? (
            <button
              type="button"
              onClick={isExam ? handleSubmit : handleSubmit}
              disabled={!selected}
              className="focus-ring flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-40"
            >
              {isExam && index + 1 >= questions.length ? "Submit exam" : isExam ? "Next" : "Submit answer"}
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="button"
              onClick={goNext}
              className="focus-ring flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              Next question
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>

      {answered && !isExam && (
        <ExplanationPanel question={current} selectedOptionId={selected} />
      )}

      <p className="mt-4 text-center text-xs text-muted-foreground">
        Shortcuts: A–E select · Enter submit/next · N next · F flag
      </p>
    </div>
  );
}

function optionClasses({
  isSelected,
  showCorrectness,
  isRight,
}: {
  isSelected: boolean;
  showCorrectness: boolean;
  isRight: boolean;
}) {
  const base =
    "focus-ring flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors";
  if (showCorrectness) {
    if (isRight) return `${base} border-success bg-success-tint text-success`;
    if (isSelected) return `${base} border-danger bg-danger-tint text-danger`;
    return `${base} border-border text-foreground opacity-60`;
  }
  if (isSelected) return `${base} border-primary bg-primary-tint text-primary`;
  return `${base} border-border text-foreground hover:border-border-strong hover:bg-surface-muted`;
}

function ExplanationPanel({
  question,
  selectedOptionId,
}: {
  question: QuestionVM;
  selectedOptionId: string | null;
}) {
  const correctOption = question.options.find((o) => o.isCorrect);
  const isCorrect = selectedOptionId === correctOption?.id;

  return (
    <div className="mt-4 animate-fade-in space-y-5 rounded-xl border border-border bg-surface p-6">
      <div>
        <Badge tone={isCorrect ? "success" : "danger"} className="mb-2">
          {isCorrect ? "Correct" : "Incorrect"}
        </Badge>
        <p className="text-sm font-semibold">
          {correctOption?.label}. {correctOption?.text}
        </p>
      </div>

      <div>
        <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Explanation
        </h4>
        <p className="text-sm leading-relaxed">{question.explanation}</p>
      </div>

      <div>
        <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Why the other answers are wrong
        </h4>
        <ul className="space-y-1.5">
          {question.options.map((o) => (
            <li key={o.id} className="text-sm leading-relaxed">
              <span className="font-medium">{o.label}</span>
              {" — "}
              {o.isCorrect
                ? "Correct."
                : o.explanation ?? "This option does not fit the clinical picture described."}
            </li>
          ))}
        </ul>
      </div>

      {question.learningPoints.length > 0 && (
        <div>
          <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Key learning points
          </h4>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">
            {question.learningPoints.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      {(question.references.length > 0 ||
        question.niceReference ||
        question.guidelines.length > 0) && (
        <div>
          <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            References
          </h4>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {question.references.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
            {question.guidelines.map((g) => (
              <li key={g.id}>
                NICE {g.referenceCode} — {g.title}{" "}
                <Badge tone="neutral" className="ml-1">
                  {g.status}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      )}

      {question.notes.length > 0 && (
        <div>
          <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Related notes
          </h4>
          <ul className="space-y-1">
            {question.notes.map((n) => (
              <li key={n.id}>
                <Link
                  href={`/notes/${n.id}`}
                  className="flex items-center gap-1.5 text-sm text-primary hover:underline"
                >
                  <BookOpen size={13} />
                  {n.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {question.mlaContents.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {question.mlaContents.map((m) => (
            <Badge key={m.id} tone="accent">
              MLA: {m.title}
            </Badge>
          ))}
          {question.tags.map((t) => (
            <Badge key={t.id} tone="neutral">
              #{t.name}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

function ResultsScreen({
  total,
  correct,
  answered,
}: {
  total: number;
  correct: number;
  answered: number;
}) {
  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  return (
    <div className="mx-auto max-w-lg animate-fade-in py-12 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Session complete</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        You answered {answered} of {total} questions.
      </p>

      <div className="mt-8 grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-2xl font-semibold">{answered}</p>
          <p className="text-xs text-muted-foreground">Answered</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-2xl font-semibold text-success">{correct}</p>
          <p className="text-xs text-muted-foreground">Correct</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-2xl font-semibold">{accuracy}%</p>
          <p className="text-xs text-muted-foreground">Accuracy</p>
        </div>
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <Link
          href="/practice"
          className="focus-ring rounded-lg border border-border-strong px-5 py-2.5 text-sm font-medium hover:bg-surface-muted"
        >
          Back to Practice
        </Link>
        <Link
          href="/dashboard"
          className="focus-ring rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
