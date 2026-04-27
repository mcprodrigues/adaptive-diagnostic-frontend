"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { submitAnswer } from "@/lib/api";
import { levelLabel } from "@/lib/levels";
import type { SessionStepResponse } from "@/lib/types";

function SessionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("id");

  const [step, setStep] = useState<SessionStepResponse | null>(null);
  const [answeredCount, setAnsweredCount] = useState(0);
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
    const counter = sessionStorage.getItem(`session:${sessionId}:answered`);
    setAnsweredCount(counter ? Number(counter) : 0);
  }, [sessionId, router]);

  const handleAnswer = useCallback(
    async (passed: boolean) => {
      if (!step?.next_question || !sessionId) return;
      setLoading(true);
      setError(null);
      try {
        const next = await submitAnswer(sessionId, step.next_question.id, passed);
        const newCount = answeredCount + 1;
        sessionStorage.setItem(`session:${sessionId}`, JSON.stringify(next));
        sessionStorage.setItem(`session:${sessionId}:answered`, String(newCount));
        setAnsweredCount(newCount);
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
    [step, sessionId, router, answeredCount]
  );

  if (!step) return null;

  const { progress, next_question, phase } = step;
  const isRoadmap = phase === "roadmap";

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
              {answeredCount} {answeredCount === 1 ? "afirmativa" : "afirmativas"} respondida{answeredCount === 1 ? "" : "s"}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className={[
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                  isRoadmap
                    ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                    : "border-primary/30 bg-primary/8 text-primary",
                ].join(" ")}
              >
                {isRoadmap
                  ? `Mapeando lacunas — CRL ${progress.current_level}`
                  : `Investigando CRL ${progress.current_level}`}
              </span>
              <span className="text-xs text-muted-foreground">
                {levelLabel(progress.current_level)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="font-mono">
                [{progress.floor}–{progress.ceiling}]
              </span>
            </div>
          </div>

          {isRoadmap && (
            <p className="text-xs text-muted-foreground rounded-md border border-amber-500/20 bg-amber-500/5 px-3 py-2 leading-relaxed">
              A busca convergiu. Agora estamos mapeando o que falta para chegar ao próximo nível —
              suas respostas alimentam o roadmap personalizado.
            </p>
          )}
        </div>

        {/* affirmative card */}
        {next_question && (
          <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="px-6 pt-6 pb-5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
                Afirmativa
              </p>
              <p className="text-lg font-semibold text-foreground leading-snug">
                {next_question.text}
              </p>
              <p className="text-xs text-muted-foreground mt-3">
                Esta afirmativa descreve a sua startup hoje?
              </p>
            </div>

            <div className="border-t border-border" />

            <div className="p-3 grid grid-cols-2 gap-2">
              <button
                disabled={loading}
                onClick={() => handleAnswer(true)}
                className={[
                  "group flex items-center justify-center gap-2 rounded-xl border border-border",
                  "px-4 py-3.5 text-sm font-semibold transition-all duration-150",
                  "hover:border-emerald-500/60 hover:bg-emerald-500/5 hover:text-emerald-700 dark:hover:text-emerald-400",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  "disabled:opacity-40 disabled:cursor-not-allowed",
                  loading ? "pointer-events-none" : "",
                ].join(" ")}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-muted text-xs font-bold group-hover:border-emerald-500/40 group-hover:bg-emerald-500/10 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-all">
                  ✓
                </span>
                Sim
              </button>
              <button
                disabled={loading}
                onClick={() => handleAnswer(false)}
                className={[
                  "group flex items-center justify-center gap-2 rounded-xl border border-border",
                  "px-4 py-3.5 text-sm font-semibold transition-all duration-150",
                  "hover:border-red-500/60 hover:bg-red-500/5 hover:text-red-700 dark:hover:text-red-400",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  "disabled:opacity-40 disabled:cursor-not-allowed",
                  loading ? "pointer-events-none" : "",
                ].join(" ")}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-muted text-xs font-bold group-hover:border-red-500/40 group-hover:bg-red-500/10 group-hover:text-red-700 dark:group-hover:text-red-400 transition-all">
                  ✗
                </span>
                Não
              </button>
            </div>

            {loading && (
              <div className="flex items-center justify-center gap-2 px-6 pb-4 text-xs text-muted-foreground">
                <span className="h-3 w-3 rounded-full border-2 border-muted-foreground/30 border-t-primary animate-spin" />
                Carregando próxima afirmativa...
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
