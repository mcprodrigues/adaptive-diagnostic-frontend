"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { startSession } from "@/lib/api";
import { Button } from "@/components/ui/button";
import type { SessionStepResponse } from "@/lib/types";

const LEVELS = [
  {
    value: 1,
    name: "Ideação",
    description: "Problema definido, equipe e proposta de valor no papel.",
  },
  {
    value: 2,
    name: "Descoberta",
    description: "Entrevistas com clientes, personas validadas com dados.",
  },
  {
    value: 3,
    name: "Validação",
    description: "MVP em uso por usuários reais, feedback estruturado.",
  },
  {
    value: 4,
    name: "Product-Market Fit",
    description: "Retenção, NPS, recomendação orgânica e canal validado.",
  },
  {
    value: 5,
    name: "Tração",
    description: "Clientes pagantes, CAC/LTV, processo comercial repetível.",
  },
  {
    value: 6,
    name: "Escala",
    description: "Crescimento consistente, time, captação e expansão.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    if (!selected) return;
    setLoading(true);
    setError(null);
    try {
      const step: SessionStepResponse = await startSession(selected);
      sessionStorage.setItem(`session:${step.session_id}`, JSON.stringify(step));
      router.push(`/session?id=${step.session_id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao iniciar sessão.");
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen bg-background bg-grid flex flex-col items-center justify-center px-4 py-16 overflow-hidden">
      {/* glow orb */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, oklch(0.52 0.22 264 / 12%) 0%, transparent 70%)",
        }}
      />

      <div className="relative w-full max-w-2xl space-y-10">
        {/* header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            Diagnóstico Adaptativo
          </div>
          <h1 className="text-5xl font-bold tracking-tight text-gradient leading-[1.1]">
            Descubra o nível real<br />da sua startup
          </h1>
          <p className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed">
            Usando busca binária adaptativa, chegamos ao seu nível de maturidade com o{" "}
            <span className="text-foreground font-medium">mínimo de perguntas possível</span>.
          </p>
        </div>

        {/* level selector */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest text-center">
            Qual o seu nível declarado?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LEVELS.map((level) => {
              const isSelected = selected === level.value;
              return (
                <button
                  key={level.value}
                  onClick={() => setSelected(level.value)}
                  className={[
                    "group relative text-left rounded-2xl border p-4 transition-all duration-200",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "border-primary bg-primary/5 glow"
                      : "border-border bg-card hover:border-primary/40 hover:bg-accent/50",
                  ].join(" ")}
                >
                  {isSelected && (
                    <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                      ✓
                    </span>
                  )}
                  <div className="flex items-baseline gap-2 mb-1 pr-6">
                    <span
                      className={[
                        "text-xs font-semibold uppercase tracking-wide",
                        isSelected ? "text-primary" : "text-muted-foreground",
                      ].join(" ")}
                    >
                      Nível {level.value}
                    </span>
                    <span className="font-bold text-sm text-foreground">{level.name}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {level.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p className="text-sm text-destructive text-center">{error}</p>
        )}

        <Button
          size="lg"
          className="w-full h-12 text-base font-semibold rounded-xl transition-all duration-200"
          disabled={!selected || loading}
          onClick={handleStart}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
              Iniciando...
            </span>
          ) : (
            "Iniciar Diagnóstico"
          )}
        </Button>

        {/* how it works */}
        <div className="grid grid-cols-3 gap-4 pt-2">
          {[
            { label: "6 níveis", sub: "de maturidade" },
            { label: "≤ 21 perguntas", sub: "no pior caso" },
            { label: "Adaptativo", sub: "busca binária" },
          ].map((item) => (
            <div key={item.label} className="text-center space-y-0.5">
              <p className="text-sm font-semibold text-foreground">{item.label}</p>
              <p className="text-xs text-muted-foreground">{item.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
