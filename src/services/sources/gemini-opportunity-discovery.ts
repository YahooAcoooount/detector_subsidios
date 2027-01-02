import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import {
  OpportunityDiscoverySourceError,
  type OpportunitySourceCandidate,
} from "./opportunity-discovery";
import type {
  DiscoveryPermissionStatus,
  DiscoverySourceKind,
  DiscoverySourceObservation,
} from "./discovery-source-registry";
import { buildDiscoverySourceHealth } from "./discovery-source-registry";

export const GEMINI_DISCOVERY_CADENCE_MS = 14 * 24 * 60 * 60 * 1_000;
export const GEMINI_DISCOVERY_LEASE_MS = 20 * 60 * 1_000;
export const GEMINI_DISCOVERY_MAX_ITEMS = 3;
export const GEMINI_DISCOVERY_MODEL = "gemini-2.5-flash";

const proposalFactFields = [
  "name",
  "entity",
  "canonicalUrl",
  "directSourceUrl",
  "candidateClass",
  "programMode",
  "editionIdentifier",
  "opensOn",
  "closesAt",
  "timeZone",
  "requirementsSummary",
  "benefitType",
  "coverageSummary",
  "region",
  "actionUrl",
  "sourceKind",
  "sourceDate",
] as const;

const evidenceFieldSchema = z.enum([...proposalFactFields, "applicationStatus"]);
const candidateClassSchema = z.enum([
  "subsidy",
  "direct_benefit",
  "generic_service",
  "news",
  "award",
  "unclear",
]);
const programModeSchema = z.enum([
  "evergreen_entitlement",
  "time_limited_call",
  "payment_cycle",
  "informational",
  "unknown",
]);
const applicationStatusSchema = z.enum(["confirmed_open", "confirmed_closed", "unknown"]);
const benefitTypeSchema = z.enum([
  "grant",
  "scholarship",
  "university_discount",
  "university_fees",
  "cooperative_credit",
  "cooperative_aid",
  "household_transfer",
  "housing_support",
  "entrepreneurship_support",
  "municipal_aid",
  "subsidy",
  "transfer",
  "forgivable_credit",
  "credit",
  "free_training",
  "other",
]);
const sourceKindSchema = z.enum([
  "official_html",
  "socrata_catalog",
  "public_api",
  "rss",
  "atom",
  "sitemap",
]);

export const geminiOpportunityProposalSchema = z.object({
  name: z.string().min(1).max(200).nullable(),
  entity: z.string().min(1).max(200).nullable(),
  canonicalUrl: z.string().url().max(500).nullable(),
  directSourceUrl: z.string().url().max(500).nullable(),
  candidateClass: candidateClassSchema,
  programMode: programModeSchema,
  applicationStatus: applicationStatusSchema,
  editionIdentifier: z.string().min(1).max(120).nullable(),
  opensOn: z.string().date().nullable(),
  closesAt: z.string().datetime({ offset: true }).nullable(),
  timeZone: z.literal("America/Bogota").nullable(),
  requirementsSummary: z.string().min(1).max(400).nullable(),
  benefitType: benefitTypeSchema.nullable(),
  coverageSummary: z.string().min(1).max(300).nullable(),
  region: z.string().min(1).max(160).nullable(),
  actionUrl: z.string().url().max(500).nullable(),
  sourceKind: sourceKindSchema,
  sourceDate: z.string().date().nullable(),
  dateEvidence: z.array(z.object({
    kind: z.enum(["opening", "closing", "published", "updated", "payment_cycle"]),
    date: z.string().date().nullable(),
    quote: z.string().min(1).max(240),
  }).strict()).max(12),
  evidence: z.array(z.object({
    field: evidenceFieldSchema,
    quote: z.string().min(1).max(240),
  }).strict()).max(16),
  observedAt: z.string().datetime({ offset: true }),
  confidence: z.number().min(0).max(1),
  errorFlags: z.array(z.enum([
    "incomplete",
    "unsupported_field",
    "conflicting_dates",
    "low_confidence",
    "duplicate",
    "not_opportunity",
  ])).max(5),
}).strict();

export type GeminiOpportunityProposal = z.infer<typeof geminiOpportunityProposalSchema>;

export type DiscoverySourceItem = {
  key: string;
  sourceKey: string;
  sourceUrl: string;
  title: string;
  license: OpportunitySourceCandidate["license"];
  sourceExcerpt: string;
  retrievedAt: string;
  sourceKind: DiscoverySourceKind;
  permissionStatus: DiscoveryPermissionStatus;
};

export type StoredDiscoveryItem = DiscoverySourceItem & {
  status: "pending" | "processing" | "needs_review" | "blocked_quota" | "timed_out" | "invalid_output";
};

export type DiscoveryGate =
  | { acquired: true }
  | { acquired: false; reason: "cadence_limited" | "busy" };

export type OpportunityDiscoveryStore = {
  acquire: (runId: string, now: Date, leaseUntil: Date) => Promise<DiscoveryGate>;
  release: (
    runId: string,
    status: "completed" | "blocked_quota" | "failed",
    errorCode: string | null,
  ) => Promise<void>;
  enqueue: (items: DiscoverySourceItem[], now: Date) => Promise<void>;
  pending: (limit: number) => Promise<StoredDiscoveryItem[]>;
  checkpointBeforeCall: (itemKey: string, now: Date) => Promise<void>;
  saveProposal: (
    itemKey: string,
    proposal: GeminiOpportunityProposal,
    isComplete: boolean,
    now: Date,
  ) => Promise<"needs_review" | "duplicate">;
  markItemError: (
    itemKey: string,
    status: "blocked_quota" | "timed_out" | "invalid_output",
    errorCode: string,
    now: Date,
  ) => Promise<void>;
};

export type DiscoveryBatchMetrics = {
  sourcesChecked: number;
  pagesExtracted: number;
  skippedReasons: Record<string, number>;
  metadataSearchesByCategory: Record<string, number>;
  metadataCandidatesByCategory: Record<string, number>;
  metadataSkippedReasonsByCategory: Record<string, Record<string, number>>;
  sourceObservations?: DiscoverySourceObservation[];
};

export type DiscoveryBatch = {
  candidates: OpportunitySourceCandidate[];
  metrics: DiscoveryBatchMetrics;
};

function citationCoverage(proposal: GeminiOpportunityProposal, excerpt: string) {
  const quotes = [
    ...proposal.evidence.map(({ quote }) => quote),
    ...proposal.dateEvidence.map(({ quote }) => quote),
  ];
  const supported = quotes.filter((quote) => excerpt.includes(quote)).length;
  return { supported, total: quotes.length };
}

export type GeminiDiscoveryErrorCode = "blocked_quota" | "timed_out" | "invalid_output" | "provider_error";

export class GeminiDiscoveryError extends Error {
  constructor(
    readonly code: GeminiDiscoveryErrorCode,
    readonly errorCode: string,
  ) {
    super(errorCode);
    this.name = "GeminiDiscoveryError";
  }
}

export function discoverySourceItem(candidate: OpportunitySourceCandidate): DiscoverySourceItem {
  const canonicalSourceUrl = new URL(candidate.url);
  canonicalSourceUrl.search = "";
  canonicalSourceUrl.hash = "";
  if (canonicalSourceUrl.pathname !== "/") {
    canonicalSourceUrl.pathname = canonicalSourceUrl.pathname.replace(/\/+$/, "");
  }
  const sourceUrl = canonicalSourceUrl.href;
  const sourceExcerpt = [
    `URL oficial: ${sourceUrl}`,
    `Tipo de fuente: ${candidate.sourceKind}`,
    `Permiso y licencia: ${candidate.permissionStatus}; ${candidate.license}`,
    candidate.evidenceText,
  ].join("\n").slice(0, 2_000);
  const keyInput = `${candidate.id}\n${sourceUrl}`;
  const key = createHash("sha256").update(keyInput).digest("hex");
  return {
    key,
    sourceKey: candidate.id,
    sourceUrl,
    title: candidate.name.slice(0, 200),
    license: candidate.license,
    sourceExcerpt,
    retrievedAt: candidate.retrievedAt,
    sourceKind: candidate.sourceKind,
    permissionStatus: candidate.permissionStatus,
  };
}

export function deduplicateDiscoveryItems(items: DiscoverySourceItem[]) {
  const unique = new Map<string, DiscoverySourceItem>();
  for (const item of items) {
    if (!unique.has(item.key)) unique.set(item.key, item);
  }
  return [...unique.values()];
}

export function proposalHasEvidence(
  proposal: GeminiOpportunityProposal,
  sourceExcerpt: string,
  sourceUrl: string,
) {
  const evidenceByField = new Map<string, string[]>();
  for (const entry of proposal.evidence) {
    evidenceByField.set(entry.field, [...(evidenceByField.get(entry.field) ?? []), entry.quote]);
  }
  const requiredFields = proposal.programMode === "time_limited_call"
    ? proposalFactFields.filter((field) =>
        !["sourceDate", "region", "actionUrl"].includes(field),
      )
    : proposalFactFields.filter((field) => ![
        "editionIdentifier", "opensOn", "closesAt", "timeZone", "sourceDate", "region", "actionUrl",
      ].includes(field));
  const explicitStatusTerms = proposal.applicationStatus === "confirmed_open"
    ? /\b(?:inscripciones|postulaciones|formularios?|convocatoria)\s+(?:est[aá]n\s+)?abiert[ao]s?\b|\b(?:abierta la convocatoria|inscr[ií]bete ahora|post[uú]late ahora)\b/i
    : proposal.applicationStatus === "confirmed_closed"
      ? /\b(?:inscripciones|postulaciones|formularios?|convocatoria)\s+(?:est[aá]n\s+)?cerrad[ao]s?\b|\b(?:cerr[oó] la convocatoria|finaliz[oó] el plazo)\b/i
      : null;
  const statusSupported = proposal.applicationStatus === "unknown"
    || evidenceByField.get("applicationStatus")?.some((quote) =>
      sourceExcerpt.includes(quote) && explicitStatusTerms?.test(quote),
    ) === true;
  const unsupported = requiredFields.some((field) => {
    const value = proposal[field];
    if (value === null) return true;
    if (field === "canonicalUrl" || field === "directSourceUrl") {
      if (value !== sourceUrl) return true;
    }
    return !evidenceByField.get(field)?.some((quote) => sourceExcerpt.includes(quote));
  }) || !statusSupported;
  const unsupportedOptionalDate = proposalFactFields
    .filter((field) => ["editionIdentifier", "opensOn", "closesAt", "timeZone", "sourceDate"].includes(field))
    .some((field) => {
      const value = proposal[field];
      return value !== null && !evidenceByField.get(field)?.some((quote) => sourceExcerpt.includes(quote));
    });
  const unsupportedOptionalFacts = (["region", "actionUrl"] as const).some((field) => {
    const value = proposal[field];
    return value !== null
      && !evidenceByField.get(field)?.some((quote) => sourceExcerpt.includes(quote));
  });
  return !unsupported && !unsupportedOptionalDate && !unsupportedOptionalFacts;
}

export function assessProposal(
  proposal: GeminiOpportunityProposal,
  sourceExcerpt: string,
  sourceUrl: string,
  observedAt: Date,
  expectedSourceKind?: DiscoverySourceKind,
) {
  const flags = new Set(proposal.errorFlags);
  const assessed: GeminiOpportunityProposal = {
    ...proposal,
    canonicalUrl: proposal.canonicalUrl === sourceUrl ? proposal.canonicalUrl : null,
    directSourceUrl: proposal.directSourceUrl === sourceUrl ? proposal.directSourceUrl : null,
  };
  const actionUrl = assessed.actionUrl;
  const safeActionUrl = actionUrl
    && new URL(actionUrl).protocol === "https:"
    && new URL(actionUrl).hostname === new URL(sourceUrl).hostname
    && sourceExcerpt.includes(actionUrl)
    ? actionUrl
    : null;
  const normalized = { ...assessed, actionUrl: safeActionUrl };
  const hasEvidence = proposalHasEvidence(normalized, sourceExcerpt, sourceUrl);
  const supportedDateEvidence = proposal.dateEvidence.every(({ date, quote }) =>
    sourceExcerpt.includes(quote) && (date === null || quote.includes(date)),
  );
  const dateEvidenceMatchesFacts = [
    ["opening", proposal.opensOn],
    ["closing", proposal.closesAt?.slice(0, 10) ?? null],
    ["published", proposal.sourceDate],
  ] as const;
  const datesHaveEvidence = dateEvidenceMatchesFacts.every(([kind, date]) =>
    date === null || proposal.dateEvidence.some((entry) => entry.kind === kind && entry.date === date),
  );
  const requiredDateMissing = assessed.programMode === "time_limited_call"
    && (assessed.editionIdentifier === null || assessed.opensOn === null || assessed.closesAt === null);
  const hasMissingFact = requiredDateMissing || [
    "name", "entity", "canonicalUrl", "directSourceUrl", "candidateClass", "programMode",
    "requirementsSummary", "benefitType", "coverageSummary",
  ].some((field) => assessed[field as keyof GeminiOpportunityProposal] === null);
  const datesDoNotConflict = assessed.programMode !== "time_limited_call"
    || (assessed.opensOn !== null && assessed.closesAt !== null
      && assessed.closesAt.slice(0, 10) >= assessed.opensOn);
  if (!hasEvidence || !supportedDateEvidence || !datesHaveEvidence
    || (expectedSourceKind !== undefined && assessed.sourceKind !== expectedSourceKind)
    || (assessed.actionUrl !== null && safeActionUrl === null)) {
    flags.add("unsupported_field");
  }
  if (hasMissingFact) flags.add("incomplete");
  if (!datesDoNotConflict) flags.add("conflicting_dates");
  if (assessed.candidateClass !== "subsidy" && assessed.candidateClass !== "direct_benefit") {
    flags.add("not_opportunity");
  }
  if (proposal.confidence < 0.8) flags.add("low_confidence");
  if (proposal.observedAt !== observedAt.toISOString()) flags.add("unsupported_field");
  if (flags.size > 5) flags.add("incomplete");
  return {
    ...normalized,
    errorFlags: [...flags].slice(0, 5),
  };
}

export function proposalIsComplete(
  proposal: GeminiOpportunityProposal,
  sourceExcerpt: string,
  sourceUrl: string,
  observedAt: Date,
  expectedSourceKind?: DiscoverySourceKind,
) {
  return assessProposal(proposal, sourceExcerpt, sourceUrl, observedAt, expectedSourceKind)
    .errorFlags.length === 0;
}

export function parseGeminiApiKeys(value: string | undefined): string[] {
  const rawValue = value?.trim();
  if (!rawValue) {
    throw new Error("Configura GEMINI_API_KEY solo en el entorno protegido de la tarea programada.");
  }

  if (!rawValue.startsWith("[")) {
    if (rawValue.includes(",") || rawValue.startsWith("'") || rawValue.endsWith("'")) {
      throw new Error("GEMINI_API_KEY debe ser una clave individual o una lista entre corchetes.");
    }
    return [rawValue];
  }

  if (!rawValue.endsWith("]")) {
    throw new Error("GEMINI_API_KEY debe ser una lista válida entre corchetes.");
  }

  let remaining = rawValue.slice(1, -1).trim();
  const keys: string[] = [];
  while (remaining.length > 0) {
    if (!remaining.startsWith("'")) {
      throw new Error("Cada clave de GEMINI_API_KEY debe estar entre comillas simples.");
    }
    const closingQuote = remaining.indexOf("'", 1);
    if (closingQuote < 2) {
      throw new Error("GEMINI_API_KEY contiene una clave vacía o con comillas no válidas.");
    }
    const key = remaining.slice(1, closingQuote).trim();
    if (!key) throw new Error("GEMINI_API_KEY no admite claves vacías.");
    keys.push(key);
    remaining = remaining.slice(closingQuote + 1).trim();
    if (remaining.length === 0) break;
    if (!remaining.startsWith(",")) {
      throw new Error("La lista GEMINI_API_KEY debe separar sus claves con comas.");
    }
    remaining = remaining.slice(1).trim();
    if (remaining.length === 0) {
      throw new Error("GEMINI_API_KEY no admite una coma final.");
    }
  }
  if (keys.length === 0) throw new Error("GEMINI_API_KEY debe contener al menos una clave.");
  return [...new Set(keys)];
}

function modelPrompt(item: DiscoverySourceItem, observedAt: Date) {
  return [
    "Eres un clasificador y extractor conservador de información de beneficios públicos.",
    "Interpreta únicamente el texto de la fuente oficial entregado abajo; no navegues ni uses conocimiento externo.",
    "Devuelve solo un objeto JSON que cumpla el esquema solicitado. No escribas prosa ni Markdown.",
    "Cada hecho no nulo, salvo applicationStatus=unknown y fechas ausentes, debe tener una cita textual exacta de sourceExcerpt en evidence.",
    "Clasifica como subsidy solo un subsidio real; usa direct_benefit para otras ayudas económicas o educativas, generic_service para trámites, news para noticias y award para premios.",
    "Distingue evergreen_entitlement, time_limited_call, payment_cycle e informational. No confundas pagos a participantes con inscripción.",
    "Clasifica ayudas como subvenciones, becas, descuentos/cuotas universitarias, crédito/ayuda cooperativa, transferencias de hogares/vulnerabilidad, vivienda, emprendimiento o programas municipales; usa otros solo con evidencia.",
    "Extrae elegibilidad, región explícita, URL de acción solo si aparece en la fuente, tipo de fuente a partir de los metadatos entregados y citas de fecha exactas.",
    "applicationStatus solo puede ser confirmed_open o confirmed_closed si la página afirma explícitamente ese estado y citas el texto; las fechas solas requieren unknown.",
    "No inventes fechas, requisitos, identificadores de edición, cobertura, región, entidad ni tipo de beneficio. Una fecha editorial o de pago no demuestra apertura. En programas permanentes, editionIdentifier y fechas pueden ser null.",
    "Si falta evidencia, usa null, agrega incomplete y deja confidence por debajo de 0.8.",
    "canonicalUrl y directSourceUrl solo pueden ser exactamente sourceUrl; de lo contrario usa null.",
    `observedAt debe ser exactamente ${observedAt.toISOString()}.`,
    `sourceUrl: ${item.sourceUrl}`,
    `sourceKind: ${item.sourceKind}`,
    `institution: ${item.sourceKey}`,
    `sourceExcerpt:\n${item.sourceExcerpt}`,
  ].join("\n\n");
}

async function readLimitedText(response: Response, maxBytes: number) {
  const contentLength = response.headers.get("content-length");
  if (contentLength && Number(contentLength) > maxBytes) {
    await response.body?.cancel();
    throw new GeminiDiscoveryError("invalid_output", "GEMINI_RESPONSE_TOO_LARGE");
  }
  if (!response.body) throw new GeminiDiscoveryError("invalid_output", "GEMINI_EMPTY_RESPONSE");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new GeminiDiscoveryError("invalid_output", "GEMINI_RESPONSE_TOO_LARGE");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function responseText(value: unknown) {
  const envelope = z.object({
    candidates: z.array(z.object({
      content: z.object({
        parts: z.array(z.object({ text: z.string() }).passthrough()).min(1),
      }).passthrough(),
    }).passthrough()).min(1),
  }).passthrough().safeParse(value);
  if (!envelope.success) {
    throw new GeminiDiscoveryError("invalid_output", "GEMINI_RESPONSE_SCHEMA_INVALID");
  }
  return envelope.data.candidates[0].content.parts[0].text;
}

export async function requestGeminiOpportunityProposal(
  item: DiscoverySourceItem,
  apiKey: string,
  observedAt: Date,
  request: typeof fetch = fetch,
) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_DISCOVERY_MODEL}:generateContent`;
  let response: Response;
  try {
    response = await request(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: modelPrompt(item, observedAt) }] }],
        generationConfig: { temperature: 0, responseMimeType: "application/json" },
      }),
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    if (error instanceof GeminiDiscoveryError) throw error;
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new GeminiDiscoveryError("timed_out", "GEMINI_TIMEOUT");
    }
    throw new GeminiDiscoveryError("provider_error", "GEMINI_NETWORK_ERROR");
  }

  if ([400, 401, 403, 429].includes(response.status)) {
    await response.body?.cancel();
    throw new GeminiDiscoveryError("blocked_quota", `GEMINI_HTTP_${response.status}`);
  }
  if (!response.ok) {
    await response.body?.cancel();
    throw new GeminiDiscoveryError("provider_error", `GEMINI_HTTP_${response.status}`);
  }
  const contentType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    await response.body?.cancel();
    throw new GeminiDiscoveryError("invalid_output", "GEMINI_CONTENT_TYPE_INVALID");
  }

  let body: unknown;
  try {
    body = JSON.parse(await readLimitedText(response, 32 * 1024)) as unknown;
  } catch (error) {
    if (error instanceof GeminiDiscoveryError) throw error;
    throw new GeminiDiscoveryError("invalid_output", "GEMINI_RESPONSE_JSON_INVALID");
  }
  let result: unknown;
  try {
    result = JSON.parse(responseText(body)) as unknown;
  } catch (error) {
    if (error instanceof GeminiDiscoveryError) throw error;
    throw new GeminiDiscoveryError("invalid_output", "GEMINI_MODEL_JSON_INVALID");
  }
  const parsed = geminiOpportunityProposalSchema.safeParse(result);
  if (!parsed.success) throw new GeminiDiscoveryError("invalid_output", "GEMINI_MODEL_SCHEMA_INVALID");
  return parsed.data;
}

export async function runGeminiOpportunityDiscovery(
  store: OpportunityDiscoveryStore,
  options: {
    apiKey: string | undefined;
    discover: () => Promise<OpportunitySourceCandidate[] | DiscoveryBatch>;
    analyze: (
      item: DiscoverySourceItem,
      observedAt: Date,
      apiKey: string,
    ) => Promise<GeminiOpportunityProposal>;
    now?: () => Date;
    maxItems?: number;
  },
) {
  // Keep one credential for the run; quota and auth errors must not trigger key fallback.
  const [apiKey] = parseGeminiApiKeys(options.apiKey);
  if (!apiKey) throw new Error("GEMINI_API_KEY no contiene claves válidas.");

  const now = options.now ?? (() => new Date());
  const startedAt = now();
  const runId = randomUUID();
  const gate = await store.acquire(runId, startedAt, new Date(startedAt.getTime() + GEMINI_DISCOVERY_LEASE_MS));
  if (!gate.acquired) {
    return {
      status: gate.reason,
      processed: 0,
      incomplete: 0,
      errorCode: null,
      sourcesChecked: 0,
      pagesExtracted: 0,
      candidatesFound: 0,
      candidatesQueued: 0,
      candidatesClassified: 0,
      candidatesAwaitingHumanReview: 0,
      candidatesReviewedByHuman: 0,
      candidatesPublished: 0,
      skippedReasons: {},
      metadataSearchesByCategory: {},
      metadataCandidatesByCategory: {},
      metadataSkippedReasonsByCategory: {},
      candidatesClassifiedByBenefitType: {},
      officialCitationCoverage: null,
      sourceHealth: buildDiscoverySourceHealth([]),
    };
  }

  let runStatus: "completed" | "blocked_quota" | "failed" = "completed";
  let runError: string | null = null;
  let processed = 0;
  let incomplete = 0;
  let awaitingHumanReview = 0;
  let candidatesFound = 0;
  let candidatesQueued = 0;
  let sourcesChecked = 0;
  let pagesExtracted = 0;
  const skippedReasons: Record<string, number> = {};
  const metadataSearchesByCategory: Record<string, number> = {};
  const metadataCandidatesByCategory: Record<string, number> = {};
  const metadataSkippedReasonsByCategory: Record<string, Record<string, number>> = {};
  const candidatesClassifiedByBenefitType: Record<string, number> = {};
  let sourceObservations: DiscoverySourceObservation[] = [];
  let citationCount = 0;
  let citedCount = 0;

  try {
    const discovery = await options.discover();
    const candidates = Array.isArray(discovery) ? discovery : discovery.candidates;
    if (!Array.isArray(discovery)) {
      sourcesChecked = discovery.metrics.sourcesChecked;
      pagesExtracted = discovery.metrics.pagesExtracted;
      Object.assign(skippedReasons, discovery.metrics.skippedReasons);
      Object.assign(metadataSearchesByCategory, discovery.metrics.metadataSearchesByCategory);
      Object.assign(metadataCandidatesByCategory, discovery.metrics.metadataCandidatesByCategory);
      Object.assign(metadataSkippedReasonsByCategory, discovery.metrics.metadataSkippedReasonsByCategory);
      sourceObservations = discovery.metrics.sourceObservations ?? [];
    }
    candidatesFound = candidates.length;
    const items = deduplicateDiscoveryItems(candidates.map(discoverySourceItem));
    candidatesQueued = items.length;
    await store.enqueue(items, startedAt);
    const pending = await store.pending(options.maxItems ?? GEMINI_DISCOVERY_MAX_ITEMS);

    for (const item of pending) {
      const callStartedAt = now();
      await store.checkpointBeforeCall(item.key, callStartedAt);
      try {
        const proposal = await options.analyze(item, callStartedAt, apiKey);
        const citations = citationCoverage(proposal, item.sourceExcerpt);
        citationCount += citations.total;
        citedCount += citations.supported;
        const assessedProposal = assessProposal(
          proposal,
          item.sourceExcerpt,
          item.sourceUrl,
          callStartedAt,
          item.sourceKind,
        );
        const complete = assessedProposal.errorFlags.length === 0;
        const saveOutcome = await store.saveProposal(item.key, assessedProposal, complete, now());
        if (saveOutcome === "needs_review") awaitingHumanReview += 1;
        const benefitType = assessedProposal.benefitType ?? "unknown";
        candidatesClassifiedByBenefitType[benefitType] =
          (candidatesClassifiedByBenefitType[benefitType] ?? 0) + 1;
        processed += 1;
        if (!complete) incomplete += 1;
      } catch (error) {
        if (!(error instanceof GeminiDiscoveryError)) throw error;
        const itemStatus = error.code === "blocked_quota"
          ? "blocked_quota"
          : error.code === "timed_out"
            ? "timed_out"
            : "invalid_output";
        await store.markItemError(item.key, itemStatus, error.errorCode, now());
        runStatus = error.code === "blocked_quota" ? "blocked_quota" : "failed";
        runError = error.errorCode;
        break;
      }
    }
  } catch (error) {
    if (error instanceof OpportunityDiscoverySourceError) {
      sourceObservations = error.sourceObservations;
      runStatus = error.blockedQuota ? "blocked_quota" : "failed";
      runError = error.errorCode;
    } else {
      runStatus = "failed";
      runError = error instanceof GeminiDiscoveryError ? error.errorCode : "DISCOVERY_RUN_FAILED";
    }
    throw error;
  } finally {
    await store.release(runId, runStatus, runError);
  }

  return {
    status: runStatus,
    processed,
    incomplete,
    errorCode: runError,
    sourcesChecked,
    pagesExtracted,
    candidatesFound,
    candidatesQueued,
    candidatesClassified: processed,
    candidatesAwaitingHumanReview: awaitingHumanReview,
    candidatesReviewedByHuman: 0,
    candidatesPublished: 0,
    skippedReasons,
    metadataSearchesByCategory,
    metadataCandidatesByCategory,
    metadataSkippedReasonsByCategory,
    candidatesClassifiedByBenefitType,
    officialCitationCoverage: citationCount === 0 ? null : citedCount / citationCount,
    sourceHealth: buildDiscoverySourceHealth(sourceObservations),
  };
}
