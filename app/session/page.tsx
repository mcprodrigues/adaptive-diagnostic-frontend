"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { submitAnswer } from "@/lib/api";
import type { SessionStepResponse } from "@/lib/types";

function SessionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("id");

  const [step, setStep] = useState<SessionStepResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      router.replace("/");
      return;
    }
    const stored = sessionStorage.getItem(`session:${sessionId}`);
    if (!stored) {
      router.replace("/");
      return;
    }
    setStep(JSON.parse(stored) as SessionStepResponse);
  }, [sessionId, router]);

  const handleAnswer = useCallback(
    async (value: string) => {
      if (!step?.next_question || !sessionId) return;
      setLoading(true);
      setError(null);
      try {
        const next = await submitAnswer(sessionId, step.next_question.id, value);
        sessionStorage.setItem(`session:${sessionId}`, JSON.stringify(next));
        if (next.done) {
          router.push(`/session/${sessionId}/result`);
        } else {
          setStep(next);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao enviar resposta.");
      } finally {
        setLoading(false);
      }
    },
    [step, sessionId, router]
  );

  if (!step) return null;

  const { progress, next_question } = step;
  const answeredTotal =
    (progress.current_level - 1) * progress.questions_per_level +
    progress.current_level_answered;
  const totalQuestions = progress.max_level * progress.questions_per_level;
  const progressPct = Math.round((answeredTotal / totalQuestions) * 100);

  return (
    <main className="relative min-h-screen bg-background bg-grid flex flex-col items-center justify-center px-4 py-16 overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, oklch(0.52 0.22 264 / 10%) 0%, transparent 70%)",
        }}
      />

      <div className="relative w-full max-w-lg space-y-6">
        {/* progress header */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.push("/")}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              ← Reiniciar
            </button>
            <span className="text-xs font-medium text-muted-foreground">
              {answeredTotal} de {totalQuestions} perguntas
            </span>
          </div>

          <div className="relative h-1.5 w-full rounded-full bg-border overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-primary transition-all duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/8 px-2.5 py-0.5 text-xs font-semibold text-primary">
                Nível {progress.current_level}
              </span>
              <span className="text-xs text-muted-foreground">
                {progress.current_level_answered}/{progress.questions_per_level} respondidas
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="font-mono">
                [{progress.floor}–{progress.ceiling}]
              </span>
            </div>
          </div>
        </div>

        {/* question card */}
        {next_question && (
          <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="px-6 pt-6 pb-5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
                Pergunta
              </p>
              <p className="text-lg font-semibold text-foreground leading-snug">
                {next_question.text}
              </p>
            </div>

            <div className="border-t border-border" />

            <div className="p-3 space-y-2">
              {next_question.options.map((opt, i) => (
                <button
                  key={opt.value}
                  disabled={loading}
                  onClick={() => handleAnswer(opt.value)}
                  className={[
                    "group w-full flex items-center gap-4 rounded-xl border border-border",
                    "px-4 py-3.5 text-sm font-medium text-left transition-all duration-150",
                    "hover:border-primary/60 hover:bg-primary/5 hover:text-foreground",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    "disabled:opacity-40 disabled:cursor-not-allowed",
                    loading ? "pointer-events-none" : "",
                  ].join(" ")}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-xs font-bold text-muted-foreground group-hover:border-primary/40 group-hover:bg-primary/8 group-hover:text-primary transition-all duration-150">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            {loading && (
              <div className="flex items-center justify-center gap-2 px-6 pb-4 text-xs text-muted-foreground">
                <span className="h-3 w-3 rounded-full border-2 border-muted-foreground/30 border-t-primary animate-spin" />
                Carregando próxima pergunta...
              </div>
            )}
          </div>
        )}

        {error && (
          <p className="text-sm text-destructive text-center rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-2">
            {error}
          </p>
        )}
      </div>
    </main>
  );
}

export default function SessionPage() {
  return (
    <Suspense>
      <SessionContent />
    </Suspense>
  );
}
