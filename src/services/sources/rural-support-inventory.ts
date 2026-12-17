import { antCampoMilagroSucre } from "./ant-campo-milagro";
import { createOfficialPageReader, extractReadableOfficialPage } from "./official-page-discovery";

const ruralSupportSources = {
  ant: {
    url: "https://www.ant.gov.co/prensa/noticias",
    links: /<a\s+href="(\/prensa\/noticias\/[a-z0-9-]+)"[^>]*\bclass="link-news"[^>]*>([\s\S]*?)<\/a>/gi,
  },
  finagro: {
    url: "https://www.finagro.com.co/transparencia-acceso-informacion-publica/normativa/circulares",
    links: /<a\s+href="(\/transparencia-y-acceso-informacion-publica\/normativa\/circulares\/circular-externa-[a-z0-9-]+)"\s+rel="bookmark">([\s\S]*?)<\/article>/gi,
  },
};

const supportSignal = /cofinancia|convocatoria|\bICR\b|\bLEC\b|incentivo|alivio|subsidio|compra de cartera|normalizaci[oó]n de cartera/i;

type RuralReviewSignal =
  | "possible-support"
  | "opening-wording"
  | "closing-wording"
  | "change-wording";

const reviewSignals: { signal: RuralReviewSignal; pattern: RegExp }[] = [
  { signal: "possible-support", pattern: supportSignal },
  { signal: "opening-wording", pattern: /\b(?:abri[oó](?=\s|$|[.,;:!?])|(?:abre|abierta|apertura|convocatoria|inscripciones?)\b)/i },
  { signal: "closing-wording", pattern: /\b(?:cierra|cierre|cerrada|agotamiento|hasta el|finaliza|vence|vencimiento|termina)\b/i },
  { signal: "change-wording", pattern: /\b(?:modifica|modificación|modificatoria|adiciona|amplía|prórroga|ajusta|aclaración)\b/i },
];

export async function inventoryRuralSupport(
  source: keyof typeof ruralSupportSources,
  read = createOfficialPageReader(),
) {
  const { url, links } = ruralSupportSources[source];
  const html = (await read(url)).replace(/<!--[\s\S]*?-->/g, "");
  const entries = new Map<string, { inCatalog: boolean; signals: Set<RuralReviewSignal> }>();
  let inspected = 0;
  for (const [, path, content] of html.matchAll(links)) {
    inspected += 1;
    const text = extractReadableOfficialPage(content).text;
    const signals = reviewSignals
      .filter(({ pattern }) => pattern.test(text))
      .map(({ signal }) => signal);
    if (!signals.includes("possible-support")) continue;

    const candidateUrl = new URL(path, url).href;
    const existing = entries.get(candidateUrl);
    if (existing) {
      for (const signal of signals) existing.signals.add(signal);
    } else {
      entries.set(candidateUrl, {
        inCatalog: candidateUrl === antCampoMilagroSucre.sourceUrl,
        signals: new Set(signals),
      });
    }
  }
  if (!inspected) throw new Error(`No se reconocieron entradas en el índice oficial de ${source}.`);
  return {
    inspected,
    candidates: [...entries].map(([url, entry]) => ({
      url,
      inCatalog: entry.inCatalog,
      signals: [...entry.signals],
    })),
  };
}
