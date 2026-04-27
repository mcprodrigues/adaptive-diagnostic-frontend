import { use } from "react";
import Link from "next/link";
import { getResult } from "@/lib/api";
import { levelLabel } from "@/lib/levels";
import { buttonVariants } from "@/components/ui/button";
import { IrlRadar } from "@/components/irl-radar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const result = use(getResult(id));

  const belowMinimum = result.final_level === 0;
  const declaredName = levelLabel(result.declared_level);
  const finalName = belowMinimum
    ? "Abaixo do CRL 1"
    : levelLabel(result.final_level);

  const levelDiff =
    !belowMinimum && result.final_level != null
      ? result.final_level - result.declared_level
      : null;

  const diffLabel = belowMinimum
    ? { text: "Abaixo do nível mínimo — nenhum nível validado", color: "text-destructive" }
    : levelDiff == null
    ? { text: "—", color: "text-muted-foreground" }
    : levelDiff > 0
    ? { text: `+${levelDiff} acima do declarado`, color: "text-emerald-600 dark:text-emerald-400" }
    : levelDiff < 0
    ? { text: `${levelDiff} abaixo do declarado`, color: "text-destructive" }
    : { text: "Confirmado — exatamente o declarado", color: "text-primary" };

  const { roadmap } = result;
  const hasRoadmap =
    roadmap.next_level !== null && roadmap.missing_affirmatives.length > 0;
  const reachedTop =
    !belowMinimum &&
    result.final_level !== null &&
    roadmap.missing_affirmatives.length === 0 &&
    roadmap.next_level === null;

  return (
    <main className="relative min-h-screen bg-background bg-grid flex flex-col items-center justify-center px-4 py-16 overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, oklch(0.52 0.22 264 / 10%) 0%, transparent 70%)",
        }}
      />

      <div className="relative w-full max-w-2xl space-y-8">
        {/* hero result */}
        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="px-8 py-10 text-center space-y-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              Diagnóstico CRL · {result.total_answers} afirmativas respondidas
            </p>
            <div>
              <h1 className="text-5xl font-bold tracking-tight text-gradient">
                {belowMinimum ? "< 1" : `CRL ${result.final_level ?? "—"}`}
              </h1>
              <p className="text-xl font-semibold text-foreground mt-1">{finalName}</p>
            </div>
            <p className={`text-sm font-medium ${diffLabel.color}`}>{diffLabel.text}</p>
          </div>

          <div className="border-t border-border grid grid-cols-2 divide-x divide-border">
            <div className="px-6 py-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Nível declarado</p>
              <p className="text-2xl font-bold">CRL {result.declared_level}</p>
              <p className="text-xs text-muted-foreground">{declaredName}</p>
            </div>
            <div className="px-6 py-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Nível real</p>
              <p className={`text-2xl font-bold ${belowMinimum ? "text-destructive" : "text-primary"}`}>
                {belowMinimum ? "< 1" : `CRL ${result.final_level ?? "—"}`}
              </p>
              <p className="text-xs text-muted-foreground">{finalName}</p>
            </div>
          </div>
        </div>

        {/* IRL radar */}
        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="text-sm font-semibold">KTH Innovation Readiness Level</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Customer é a única dimensão diagnosticada hoje (Technology, Business Model, IPR, Team e Funding em breve).
            </p>
          </div>
          <div className="px-6 py-6 flex justify-center">
            <div className="w-full max-w-2xl">
              <IrlRadar crl={belowMinimum ? null : result.final_level} />
            </div>
          </div>
        </div>

        {/* roadmap */}
        {hasRoadmap && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-amber-500/20">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                Para chegar ao {roadmap.next_level_name}
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                {roadmap.missing_affirmatives.length}{" "}
                {roadmap.missing_affirmatives.length === 1 ? "afirmativa" : "afirmativas"} ainda{" "}
                {roadmap.missing_affirmatives.length === 1 ? "precisa" : "precisam"} ser atendida{roadmap.missing_affirmatives.length === 1 ? "" : "s"}
              </p>
            </div>
            <ul className="divide-y divide-amber-500/15">
              {roadmap.missing_affirmatives.map((gap) => (
                <li key={gap.question_id} className="px-6 py-3 flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-amber-500/30 bg-amber-500/10 text-[11px] font-bold text-amber-700 dark:text-amber-400">
                    {gap.order_in_level}
                  </span>
                  <p className="text-sm text-foreground leading-relaxed">{gap.text}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {reachedTop && (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 px-6 py-5 text-center">
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              CRL 9 atingido — vendas em escala validadas.
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Nenhum próximo nível restante no framework CRL.
            </p>
          </div>
        )}

        {/* trajectory */}
        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="text-sm font-semibold">Trajetória do diagnóstico</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Como a busca convergiu e como o roadmap foi mapeado
            </p>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6 w-10">#</TableHead>
                <TableHead>Fase</TableHead>
                <TableHead>Nível</TableHead>
                <TableHead>Resposta</TableHead>
                <TableHead>Intervalo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.trajectory.map((event) => (
                <TableRow key={event.step}>
                  <TableCell className="pl-6 text-muted-foreground text-xs">
                    {event.step}
                  </TableCell>
                  <TableCell className="text-xs">
                    <span
                      className={[
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                        event.phase_at_answer === "roadmap"
                          ? "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
                          : "bg-primary/10 text-primary",
                      ].join(" ")}
                    >
                      {event.phase_at_answer === "roadmap" ? "Roadmap" : "Busca"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium">CRL {event.tested_level}</span>
                  </TableCell>
                  <TableCell>
                    {event.passed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        ✓ Sim
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 dark:bg-red-900/30 px-2 py-0.5 text-xs font-semibold text-red-700 dark:text-red-400">
                        ✗ Não
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    [{event.floor_after}–{event.ceiling_after}]
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <Link
          href="/"
          className={buttonVariants({ size: "lg", className: "w-full justify-center h-12 text-base font-semibold rounded-xl" })}
        >
          ← Novo Diagnóstico
        </Link>
      </div>
    </main>
  );
}
