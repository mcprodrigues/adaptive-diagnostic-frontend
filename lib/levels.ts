/**
 * KTH Innovation Readiness Level — Customer Readiness Level (CRL).
 * Source: kth.md (curated). Mirrors backend src/seeds/data/levels.seed.ts.
 */

export interface CrlLevel {
  index: number;
  short: string;
  description: string;
}

export const CRL_LEVELS: CrlLevel[] = [
  {
    index: 1,
    short: "Hipóteses",
    description: "Hipóteses sobre possíveis necessidades no mercado, sem validação.",
  },
  {
    index: 2,
    short: "Necessidades focadas",
    description: "Pesquisa secundária e descrição mais clara do problema.",
  },
  {
    index: 3,
    short: "Primeiro feedback",
    description: "Descoberta inicial com pesquisa primária; hipótese mais clara.",
  },
  {
    index: 4,
    short: "Problema confirmado",
    description: "Problema confirmado por múltiplos clientes; segmentação implementada.",
  },
  {
    index: 5,
    short: "Interesse estabelecido",
    description: "Adequação inicial confirmada; relacionamento com clientes-alvo.",
  },
  {
    index: 6,
    short: "Benefícios em testes",
    description: "Benefícios validados em testes; processo de vendas iniciado.",
  },
  {
    index: 7,
    short: "Primeiras vendas",
    description: "Testes extensivos ou primeiras vendas; ramp-up comercial.",
  },
  {
    index: 8,
    short: "Vendas estruturadas",
    description: "Esforços de vendas estruturados; ICP e capacidade de pagamento validados.",
  },
  {
    index: 9,
    short: "Vendas em escala",
    description: "Vendas generalizadas e escaláveis; portfólio fidelizado.",
  },
];

export const CRL_LEVEL_BY_INDEX: Record<number, CrlLevel> = Object.fromEntries(
  CRL_LEVELS.map((l) => [l.index, l]),
);

export function levelLabel(index: number | null | undefined): string {
  if (index === null || index === undefined) return "—";
  if (index === 0) return "Abaixo do CRL 1";
  return CRL_LEVEL_BY_INDEX[index]?.short ?? `CRL ${index}`;
}
