import { use } from "react";
import Link from "next/link";
import { getResult } from "@/lib/api";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const LEVEL_NAMES: Record<number, string> = {
  1: "Ideação",
  2: "Descoberta",
  3: "Validação",
  4: "Product-Market Fit",
  5: "Tração",
  6: "Escala",
};


export default function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const result = use(getResult(id));

  const belowMinimum = result.final_level === 0;

  const declaredName = LEVEL_NAMES[result.declared_level] ?? `Nível ${result.declared_level}`;
  const finalName = belowMinimum
    ? "Abaixo do nível 1"
    : result.final_level
    ? (LEVEL_NAMES[result.final_level] ?? `Nível ${result.final_level}`)
    : "—";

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
              Diagnóstico concluído · {result.total_answers} perguntas
            </p>
            <div>
              <h1 className="text-5xl font-bold tracking-tight text-gradient">
                {belowMinimum ? "< 1" : (result.final_level ?? "—")}
              </h1>
              <p className="text-xl font-semibold text-foreground mt-1">{finalName}</p>
            </div>
            <p className={`text-sm font-medium ${diffLabel.color}`}>{diffLabel.text}</p>
          </div>

          <div className="border-t border-border grid grid-cols-2 divide-x divide-border">
            <div className="px-6 py-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Nível declarado</p>
              <p className="text-2xl font-bold">{result.declared_level}</p>
              <p className="text-xs text-muted-foreground">{declaredName}</p>
            </div>
            <div className="px-6 py-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Nível real</p>
              <p className={`text-2xl font-bold ${belowMinimum ? "text-destructive" : "text-primary"}`}>
                {belowMinimum ? "< 1" : (result.final_level ?? "—")}
              </p>
              <p className="text-xs text-muted-foreground">{finalName}</p>
            </div>
          </div>
        </div>

        {/* trajectory */}
        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="text-sm font-semibold">Trajetória do Diagnóstico</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Como a busca binária convergiu para o resultado
            </p>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6 w-10">#</TableHead>
                <TableHead>Nível testado</TableHead>
                <TableHead>Resposta</TableHead>
                <TableHead>Resultado</TableHead>
                <TableHead>Intervalo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.trajectory.map((event) => (
                <TableRow key={event.step}>
                  <TableCell className="pl-6 text-muted-foreground text-xs">
                    {event.step}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium">
                      {LEVEL_NAMES[event.tested_level] ?? event.tested_level}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {event.value}
                  </TableCell>
                  <TableCell>
                    {event.passed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        ✓ Passou
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 dark:bg-red-900/30 px-2 py-0.5 text-xs font-semibold text-red-700 dark:text-red-400">
                        ✗ Não passou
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
