import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";
import { extractReadableOfficialPage } from "../../src/services/sources/official-page-discovery";
import {
  assessProposal,
  deduplicateDiscoveryItems,
  discoverySourceItem,
  GEMINI_DISCOVERY_CADENCE_MS,
  GeminiDiscoveryError,
  geminiOpportunityProposalSchema,
  parseGeminiApiKeys,
  requestGeminiOpportunityProposal,
  runGeminiOpportunityDiscovery,
  type DiscoverySourceItem,
  type GeminiOpportunityProposal,
  type OpportunityDiscoveryStore,
  type StoredDiscoveryItem,
} from "../../src/services/sources/gemini-opportunity-discovery";
import {
  OpportunityDiscoverySourceError,
  type OpportunitySourceCandidate,
} from "../../src/services/sources/opportunity-discovery";

const start = new Date("2026-12-08T13:00:00.000Z");
const candidate: OpportunitySourceCandidate = {
  id: "abcd-1234",
  name: "Convocatoria de apoyo educativo",
  attribution: "Entidad Educativa",
  license: "CC BY 4.0",
  url: "https://www.datos.gov.co/d/abcd-1234",
  evidenceText: [
    "Título: Convocatoria de apoyo educativo",
    "Entidad atribuida: Entidad Educativa",
    "Licencia: CC BY 4.0",
    "Edición 2027-1",
    "Apertura 2026-12-01",
    "Cierre 2027-03-01T12:00:00-05:00",
    "Requisito: ser estudiante",
    "Beneficio: beca",
    "Cobertura: nacional",
    "Zona horaria: America/Bogota",
  ].join("\n"),
  retrievedAt: start.toISOString(),
  sourceKind: "socrata_catalog",
  permissionStatus: "open_data_license",
  reviewStatus: "metadata-only-human-review-required",
};

const item = discoverySourceItem(candidate);
const cooprudeaFixture = await readFile("tests/fixtures/official-pages/cooprudea-credito-educativo.html", "utf8");

function proposal(source: DiscoverySourceItem = item, observedAt = start): GeminiOpportunityProposal {
  const facts: Array<[GeminiOpportunityProposal["evidence"][number]["field"], string]> = [
    ["name", "Convocatoria de apoyo educativo"],
    ["entity", "Entidad Educativa"],
    ["canonicalUrl", source.sourceUrl],
    ["directSourceUrl", source.sourceUrl],
    ["candidateClass", "Beneficio: beca"],
    ["programMode", "Edición 2027-1"],
    ["editionIdentifier", "2027-1"],
    ["opensOn", "2026-12-01"],
    ["closesAt", "2027-03-01T12:00:00-05:00"],
    ["timeZone", "America/Bogota"],
    ["requirementsSummary", "ser estudiante"],
    ["benefitType", "beca"],
    ["coverageSummary", "nacional"],
    ["sourceKind", "Tipo de fuente: socrata_catalog"],
  ];
  return geminiOpportunityProposalSchema.parse({
    name: facts[0][1],
    entity: facts[1][1],
    canonicalUrl: source.sourceUrl,
    directSourceUrl: source.sourceUrl,
    candidateClass: "direct_benefit",
    programMode: "time_limited_call",
    applicationStatus: "unknown",
    editionIdentifier: "2027-1",
    opensOn: "2026-12-01",
    closesAt: "2027-03-01T12:00:00-05:00",
    timeZone: "America/Bogota",
    requirementsSummary: "ser estudiante",
    benefitType: "scholarship",
    coverageSummary: "nacional",
    region: null,
    actionUrl: null,
    sourceKind: source.sourceKind,
    sourceDate: null,
    dateEvidence: [
      { kind: "opening", date: "2026-12-01", quote: "Apertura 2026-12-01" },
      { kind: "closing", date: "2027-03-01", quote: "Cierre 2027-03-01T12:00:00-05:00" },
    ],
    evidence: facts.map(([field, quote]) => ({ field, quote })),
    observedAt: observedAt.toISOString(),
    confidence: 0.95,
    errorFlags: [],
  });
}

class MemoryStore implements OpportunityDiscoveryStore {
  readonly items = new Map<string, StoredDiscoveryItem & {
    proposal?: GeminiOpportunityProposal;
    isComplete?: boolean;
    errorCode?: string;
  }>();
  readonly checkpoints: string[] = [];
  readonly releases: Array<{ status: string; errorCode: string | null }> = [];
  lastStartedAt: Date | null = null;
  leaseToken: string | null = null;

  async acquire(runId: string, now: Date) {
    if (this.leaseToken) return { acquired: false as const, reason: "busy" as const };
    if (this.lastStartedAt && now.getTime() - this.lastStartedAt.getTime() < GEMINI_DISCOVERY_CADENCE_MS) {
      return { acquired: false as const, reason: "cadence_limited" as const };
    }
    this.lastStartedAt = now;
    this.leaseToken = runId;
    return { acquired: true as const };
  }

  async release(runId: string, status: "completed" | "blocked_quota" | "failed", errorCode: string | null) {
    expect(this.leaseToken).toBe(runId);
    this.leaseToken = null;
    this.releases.push({ status, errorCode });
  }

  async enqueue(items: DiscoverySourceItem[]) {
    for (const source of items) {
      if (!this.items.has(source.key)) this.items.set(source.key, { ...source, status: "pending" });
    }
  }

  async pending(limit: number) {
    return [...this.items.values()]
      .filter(({ status }) => status !== "needs_review" && status !== "invalid_output")
      .slice(0, limit);
  }

  async checkpointBeforeCall(itemKey: string) {
    const stored = this.items.get(itemKey);
    if (!stored) throw new Error("Missing test item.");
    stored.status = "processing";
    this.checkpoints.push(`before:${itemKey}`);
  }

  async saveProposal(itemKey: string, value: GeminiOpportunityProposal, isComplete: boolean) {
    const stored = this.items.get(itemKey);
    if (!stored) throw new Error("Missing test item.");
    stored.status = "needs_review";
    stored.proposal = value;
    stored.isComplete = isComplete;
    this.checkpoints.push(`after:${itemKey}`);
    return "needs_review" as const;
  }

  async markItemError(itemKey: string, status: "blocked_quota" | "timed_out" | "invalid_output", errorCode: string) {
    const stored = this.items.get(itemKey);
    if (!stored) throw new Error("Missing test item.");
    stored.status = status;
    stored.errorCode = errorCode;
    this.checkpoints.push(`error:${itemKey}`);
  }
}

function options(overrides: Partial<Parameters<typeof runGeminiOpportunityDiscovery>[1]> = {}) {
  return {
    apiKey: "test-key",
    discover: async () => [candidate],
    analyze: async (_source: DiscoverySourceItem, observedAt: Date) => proposal(item, observedAt),
    now: () => start,
    ...overrides,
  };
}

it("parses a singleton key or the quoted-list format without including values in errors", () => {
  expect(parseGeminiApiKeys(" single-test-key ")).toEqual(["single-test-key"]);
  expect(parseGeminiApiKeys("['first-test-key', 'second-test-key']"))
    .toEqual(["first-test-key", "second-test-key"]);
  expect(parseGeminiApiKeys("['first-test-key','first-test-key']")).toEqual(["first-test-key"]);

  const invalidArray = "['secret-placeholder',null]";
  let validationMessage = "";
  try {
    parseGeminiApiKeys(invalidArray);
  } catch (error) {
    validationMessage = error instanceof Error ? error.message : String(error);
  }
  expect(validationMessage).not.toContain("secret-placeholder");
  expect(() => parseGeminiApiKeys(undefined)).toThrow("Configura GEMINI_API_KEY");
  expect(() => parseGeminiApiKeys("  ")).toThrow("Configura GEMINI_API_KEY");
  expect(() => parseGeminiApiKeys("[]")).toThrow("al menos una clave");
  expect(() => parseGeminiApiKeys("['secret-placeholder'")).toThrow("lista válida");
  expect(() => parseGeminiApiKeys("['secret-placeholder',]")).toThrow("coma final");
  expect(() => parseGeminiApiKeys("first-test-key,second-test-key")).toThrow("lista entre corchetes");
});

it("uses only the first configured key for every item in one run", async () => {
  const store = new MemoryStore();
  const secondCandidate = {
    ...candidate,
    id: "efgh-5678",
    url: "https://www.datos.gov.co/d/efgh-5678",
    name: "Otra oportunidad",
  };
  const keysUsed: string[] = [];
  const result = await runGeminiOpportunityDiscovery(store, options({
    apiKey: "['first-test-key','second-test-key']",
    discover: async () => [candidate, secondCandidate],
    analyze: async (source, observedAt, apiKey) => {
      keysUsed.push(apiKey);
      return proposal(source, observedAt);
    },
  }));

  expect(result).toMatchObject({ status: "completed", processed: 2 });
  expect(keysUsed).toEqual(["first-test-key", "first-test-key"]);
  expect(store.checkpoints).toEqual([
    `before:${item.key}`,
    `after:${item.key}`,
    `before:${discoverySourceItem(secondCandidate).key}`,
    `after:${discoverySourceItem(secondCandidate).key}`,
  ]);
});

it("queues every unique discovery candidate while respecting the per-run analysis limit", async () => {
  const store = new MemoryStore();
  const discoveredCandidates = [
    { ...candidate, id: "aaaa-1111", url: "https://www.datos.gov.co/d/aaaa-1111" },
    { ...candidate, id: "bbbb-2222", url: "https://www.datos.gov.co/d/bbbb-2222" },
    { ...candidate, id: "cccc-3333", url: "https://www.datos.gov.co/d/cccc-3333" },
    { ...candidate, id: "dddd-4444", url: "https://www.datos.gov.co/d/dddd-4444" },
    { ...candidate, id: "eeee-5555", url: "https://www.datos.gov.co/d/eeee-5555" },
  ];
  let analyzeCalls = 0;
  const result = await runGeminiOpportunityDiscovery(store, options({
    discover: async () => discoveredCandidates,
    maxItems: 2,
    analyze: async (source, observedAt) => {
      analyzeCalls += 1;
      return proposal(source, observedAt);
    },
  }));

  expect(result).toMatchObject({
    status: "completed",
    candidatesFound: 5,
    candidatesQueued: 5,
    processed: 2,
  });
  expect(analyzeCalls).toBe(2);
  expect(store.items.size).toBe(5);
  expect([...store.items.values()].filter(({ status }) => status === "pending")).toHaveLength(3);
});

it("deduplicates source URL snapshots before enqueueing", () => {
  const duplicate = discoverySourceItem({ ...candidate, evidenceText: candidate.evidenceText });
  expect(deduplicateDiscoveryItems([item, duplicate])).toEqual([item]);
});

it("returns source health and keeps every classified candidate in human review", async () => {
  const store = new MemoryStore();
  const result = await runGeminiOpportunityDiscovery(store, options({
    discover: async () => ({
      candidates: [candidate],
      metrics: {
        sourcesChecked: 46,
        pagesExtracted: 14,
        skippedReasons: {},
        metadataSearchesByCategory: {},
        metadataCandidatesByCategory: {},
        metadataSkippedReasonsByCategory: {},
        sourceObservations: [{
          sourceId: "datos-gov-co-catalog",
          checked: 46,
          pagesExtracted: 14,
          candidatesFound: 1,
          errorCode: null,
        }],
      },
    }),
  }));
  const catalogHealth = result.sourceHealth.find(({ sourceId }) => sourceId === "datos-gov-co-catalog");
  const permissionBlocked = result.sourceHealth.find(({ sourceId }) => sourceId === "sapiencia-rss");

  expect(catalogHealth).toMatchObject({
    status: "healthy",
    checked: 46,
    pagesExtracted: 14,
    candidatesFound: 1,
  });
  expect(permissionBlocked?.status).toBe("authorization_required");
  expect(result).toMatchObject({
    candidatesAwaitingHumanReview: 1,
    candidatesReviewedByHuman: 0,
    candidatesPublished: 0,
  });
  expect(store.items.get(item.key)?.status).toBe("needs_review");
});

it("stops and checkpoints Socrata auth/quota failures without analyzing candidates", async () => {
  const store = new MemoryStore();
  const error = new OpportunityDiscoverySourceError(429, {
    sourceId: "datos-gov-co-catalog",
    checked: 1,
    pagesExtracted: 0,
    candidatesFound: 0,
  });
  let analyzeCalls = 0;

  await expect(runGeminiOpportunityDiscovery(store, options({
    discover: async () => { throw error; },
    analyze: async () => {
      analyzeCalls += 1;
      return proposal();
    },
  }))).rejects.toBe(error);

  expect(analyzeCalls).toBe(0);
  expect(store.releases).toEqual([{ status: "blocked_quota", errorCode: "SOCRATA_HTTP_429" }]);
  expect(error.sourceObservations[0]).toMatchObject({
    sourceId: "datos-gov-co-catalog",
    errorCode: "SOCRATA_HTTP_429",
  });
});

it("enforces the 14-day gate and never processes a completed review item twice", async () => {
  const store = new MemoryStore();
  let calls = 0;
  const first = await runGeminiOpportunityDiscovery(store, options({
    analyze: async (source, observedAt) => {
      calls += 1;
      return proposal(source, observedAt);
    },
  }));
  expect(first).toMatchObject({ status: "completed", processed: 1, incomplete: 0 });
  expect(store.items.get(item.key)?.status).toBe("needs_review");

  const nextAt = new Date(start.getTime() + GEMINI_DISCOVERY_CADENCE_MS - 1);
  const limited = await runGeminiOpportunityDiscovery(store, options({ now: () => nextAt }));
  expect(limited.status).toBe("cadence_limited");
  expect(calls).toBe(1);

  const dueAt = new Date(start.getTime() + GEMINI_DISCOVERY_CADENCE_MS);
  await runGeminiOpportunityDiscovery(store, options({ now: () => dueAt }));
  expect(calls).toBe(1);
});

it("reports discovery coverage and classified benefit types separately", async () => {
  const store = new MemoryStore();
  const result = await runGeminiOpportunityDiscovery(store, options({
    discover: async () => ({
      candidates: [candidate],
      metrics: {
        sourcesChecked: 16,
        pagesExtracted: 3,
        skippedReasons: {},
        metadataSearchesByCategory: { education: 12, housing: 4 },
        metadataCandidatesByCategory: { education: 2, housing: 1 },
        metadataSkippedReasonsByCategory: { education: { possible_personal_data: 3 } },
      },
    }),
  }));

  expect(result).toMatchObject({
    status: "completed",
    sourcesChecked: 16,
    pagesExtracted: 3,
    candidatesFound: 1,
    metadataSearchesByCategory: { education: 12, housing: 4 },
    metadataCandidatesByCategory: { education: 2, housing: 1 },
    metadataSkippedReasonsByCategory: { education: { possible_personal_data: 3 } },
    candidatesClassifiedByBenefitType: { scholarship: 1 },
    candidatesAwaitingHumanReview: 1,
    candidatesPublished: 0,
  });
});

it("persists an incomplete proposal as needs_review when facts lack exact source evidence", async () => {
  const store = new MemoryStore();
  const unsupported = {
    ...proposal(),
    editionIdentifier: "2028-unknown",
    evidence: proposal().evidence.filter(({ field }) => field !== "editionIdentifier"),
  };
  const result = await runGeminiOpportunityDiscovery(store, options({
    analyze: async () => unsupported,
  }));

  expect(result).toMatchObject({ status: "completed", processed: 1, incomplete: 1 });
  expect(store.items.get(item.key)).toMatchObject({
    status: "needs_review",
    isComplete: false,
    proposal: { errorFlags: expect.arrayContaining(["unsupported_field"]) },
  });
});

it("requires source evidence for optional region and action URL facts", () => {
  const actionUrl = "https://www.datos.gov.co/d/abcd-1234/postular";
  const evidencedSource = {
    ...candidate,
    evidenceText: `${candidate.evidenceText}\nRegión: Antioquia\nPostulación: ${actionUrl}`,
  };
  const evidencedItem = discoverySourceItem(evidencedSource);
  const evidencedProposal = {
    ...proposal(evidencedItem),
    region: "Antioquia",
    actionUrl,
    evidence: [
      ...proposal(evidencedItem).evidence,
      { field: "region" as const, quote: "Región: Antioquia" },
      { field: "actionUrl" as const, quote: `Postulación: ${actionUrl}` },
    ],
  };

  expect(assessProposal(
    evidencedProposal,
    evidencedItem.sourceExcerpt,
    evidencedItem.sourceUrl,
    start,
  ).errorFlags).toEqual([]);
  expect(assessProposal(
    { ...evidencedProposal, evidence: evidencedProposal.evidence.filter(({ field }) => field !== "region") },
    evidencedItem.sourceExcerpt,
    evidencedItem.sourceUrl,
    start,
  ).errorFlags).toContain("unsupported_field");
});

it("keeps evergreen benefits without invented editions and does not infer an open call from dates", () => {
    const evergreenSource: OpportunitySourceCandidate = {
      id: "renta-joven",
      name: "Renta Joven",
      attribution: "Prosperidad Social",
      license: "No se presume licencia",
      url: "https://prosperidadsocial.gov.co/sgpp/transferencias/renta-joven/",
      evidenceText: [
        "Renta Joven",
        "Entidad: Prosperidad Social.",
        "Programa de transferencias monetarias condicionadas para educación superior.",
        "Programa nacional permanente desde 2024.",
      ].join("\n"),
      retrievedAt: start.toISOString(),
      sourceKind: "official_html",
      permissionStatus: "facts_and_citations_only",
      reviewStatus: "official-page-human-review-required",
    };
    const evergreenItem = discoverySourceItem(evergreenSource);
    const evergreen = geminiOpportunityProposalSchema.parse({
      name: "Renta Joven",
      entity: "Prosperidad Social",
      canonicalUrl: evergreenItem.sourceUrl,
      directSourceUrl: evergreenItem.sourceUrl,
      candidateClass: "direct_benefit",
      programMode: "evergreen_entitlement",
      applicationStatus: "unknown",
      editionIdentifier: null,
      opensOn: null,
      closesAt: null,
      timeZone: null,
      requirementsSummary: "Educación superior.",
      benefitType: "transfer",
      coverageSummary: "Nacional",
      region: null,
      actionUrl: null,
      sourceKind: "official_html",
      sourceDate: null,
      dateEvidence: [],
      evidence: [
        { field: "name", quote: "Renta Joven" },
        { field: "entity", quote: "Prosperidad Social" },
        { field: "canonicalUrl", quote: evergreenItem.sourceUrl },
        { field: "directSourceUrl", quote: evergreenItem.sourceUrl },
        { field: "candidateClass", quote: "transferencias monetarias condicionadas" },
        { field: "programMode", quote: "Programa nacional permanente desde 2024." },
        { field: "requirementsSummary", quote: "educación superior" },
        { field: "benefitType", quote: "transferencias monetarias condicionadas" },
        { field: "coverageSummary", quote: "Programa nacional permanente desde 2024." },
        { field: "sourceKind", quote: "Tipo de fuente: official_html" },
      ],
      observedAt: start.toISOString(),
      confidence: 0.9,
      errorFlags: [],
    });
    expect(assessProposal(evergreen, evergreenItem.sourceExcerpt, evergreenItem.sourceUrl, start).errorFlags).toEqual([]);

    const claimedOpen = { ...proposal(), applicationStatus: "confirmed_open" as const };
    expect(assessProposal(claimedOpen, item.sourceExcerpt, item.sourceUrl, start).errorFlags)
      .toContain("unsupported_field");
    const dateOnlyClaim = geminiOpportunityProposalSchema.parse({
      ...claimedOpen,
      evidence: [
        ...claimedOpen.evidence,
        { field: "applicationStatus" as const, quote: "Apertura 2026-12-01" },
      ],
    });
    expect(assessProposal(dateOnlyClaim, item.sourceExcerpt, item.sourceUrl, start).errorFlags)
      .toContain("unsupported_field");

    const explicitOpenSource = { ...candidate, evidenceText: `${candidate.evidenceText}\nConvocatoria abierta.` };
    const explicitOpenItem = discoverySourceItem(explicitOpenSource);
    const explicitOpenProposal = geminiOpportunityProposalSchema.parse({
      ...proposal(explicitOpenItem),
      applicationStatus: "confirmed_open" as const,
      evidence: [
        ...proposal(explicitOpenItem).evidence,
        { field: "applicationStatus" as const, quote: "Convocatoria abierta." },
      ],
    });
    expect(assessProposal(explicitOpenProposal, explicitOpenItem.sourceExcerpt, explicitOpenSource.url, start).errorFlags)
      .not.toContain("unsupported_field");

    const expiredSource = {
      ...candidate,
      evidenceText: [
        candidate.evidenceText,
        "Apertura 2026-10-01",
        "Cierre 2026-11-30T23:59:00-05:00",
      ].join("\n"),
    };
    const expiredItem = discoverySourceItem(expiredSource);
    const expiredProposal = {
      ...proposal(expiredItem),
      opensOn: "2026-10-01",
      closesAt: "2026-11-30T23:59:00-05:00",
      evidence: [
        ...proposal(expiredItem).evidence.filter(({ field }) => field !== "opensOn" && field !== "closesAt"),
        { field: "opensOn" as const, quote: "2026-10-01" },
        { field: "closesAt" as const, quote: "2026-11-30T23:59:00-05:00" },
      ],
      applicationStatus: "unknown" as const,
    };
    const assessedExpired = assessProposal(expiredProposal, expiredItem.sourceExcerpt, expiredSource.url, start);
    expect(assessedExpired.applicationStatus).toBe("unknown");
    expect(assessedExpired.errorFlags).not.toContain("conflicting_dates");
  });

  it("keeps source-backed cooperative financing distinct and incomplete without eligibility evidence", () => {
    const page = extractReadableOfficialPage(cooprudeaFixture);
    const source: OpportunitySourceCandidate = {
      id: "cooprudea-credito-educativo",
      name: "Crédito Educativo Cooprudea",
      attribution: "Cooprudea",
      license: "No se presume licencia",
      url: "https://cooprudea.coop/creditos/consumo-educativo/",
      evidenceText: page.text,
      retrievedAt: start.toISOString(),
      sourceKind: "official_html",
      permissionStatus: "facts_and_citations_only",
      reviewStatus: "official-page-human-review-required",
    };
    const sourceItem = discoverySourceItem(source);
    const creditProposal = geminiOpportunityProposalSchema.parse({
      name: "Crédito Educativo Cooprudea",
      entity: "Cooprudea",
      canonicalUrl: sourceItem.sourceUrl,
      directSourceUrl: sourceItem.sourceUrl,
      candidateClass: "direct_benefit",
      programMode: "informational",
      applicationStatus: "unknown",
      editionIdentifier: null,
      opensOn: null,
      closesAt: null,
      timeZone: null,
      requirementsSummary: null,
      benefitType: "cooperative_credit",
      coverageSummary: "Financia exclusivamente el valor de la matrícula.",
      region: null,
      actionUrl: null,
      sourceKind: "official_html",
      sourceDate: null,
      dateEvidence: [],
      evidence: [
        { field: "name", quote: "Crédito Educativo Cooprudea" },
        { field: "entity", quote: "Cooprudea" },
        { field: "canonicalUrl", quote: sourceItem.sourceUrl },
        { field: "directSourceUrl", quote: sourceItem.sourceUrl },
        { field: "candidateClass", quote: "Crédito Educativo Cooprudea: financia tu matrícula o la de tu familia" },
        { field: "programMode", quote: "Dos formas de financiar tu estudio" },
        { field: "benefitType", quote: "Crédito Educativo Cooprudea" },
        { field: "coverageSummary", quote: "Financian exclusivamente el valor de la matrícula." },
        { field: "sourceKind", quote: "Tipo de fuente: official_html" },
      ],
      observedAt: start.toISOString(),
      confidence: 0.9,
      errorFlags: [],
    });

    const assessed = assessProposal(
      creditProposal,
      sourceItem.sourceExcerpt,
      sourceItem.sourceUrl,
      start,
      sourceItem.sourceKind,
    );
    expect(assessed.benefitType).toBe("cooperative_credit");
    expect(assessed.applicationStatus).toBe("unknown");
    expect(assessed.errorFlags).toContain("incomplete");
    expect(assessProposal(
      { ...creditProposal, sourceKind: "rss" },
      sourceItem.sourceExcerpt,
      sourceItem.sourceUrl,
      start,
      sourceItem.sourceKind,
    ).errorFlags).toContain("unsupported_field");
  });

it.each(["generic_service", "news", "award", "unclear"] as const)(
  "flags %s as unsuitable for the opportunity catalog",
  (candidateClass) => {
    const notBenefit = {
      ...proposal(),
      candidateClass,
      evidence: [
        ...proposal().evidence.filter(({ field }) => field !== "candidateClass"),
        { field: "candidateClass" as const, quote: "Beneficio: beca" },
      ],
    };
    expect(assessProposal(notBenefit, item.sourceExcerpt, item.sourceUrl, start).errorFlags)
      .toContain("not_opportunity");
  },
);

it("rejects malformed Gemini JSON and saves the item checkpoint without promotion", async () => {
  const store = new MemoryStore();
  const response = new Response(JSON.stringify({
    candidates: [{ content: { parts: [{ text: "{not-json" }] } }],
  }), { headers: { "content-type": "application/json" } });
  const error = await requestGeminiOpportunityProposal(
    item,
    "test-key",
    start,
    async () => response,
  ).catch((caught: unknown) => caught);
  expect(error).toMatchObject({ code: "invalid_output", errorCode: "GEMINI_MODEL_JSON_INVALID" });

  const result = await runGeminiOpportunityDiscovery(store, options({
    analyze: async () => { throw error as GeminiDiscoveryError; },
  }));
  expect(result.status).toBe("failed");
  expect(store.checkpoints).toEqual([`before:${item.key}`, `error:${item.key}`]);
  expect(store.items.get(item.key)).toMatchObject({ status: "invalid_output" });
  expect(store.items.get(item.key)?.proposal).toBeUndefined();
  expect(store.releases).toEqual([{ status: "failed", errorCode: "GEMINI_MODEL_JSON_INVALID" }]);
});

it.each([401, 403, 429])(
  "stops at HTTP %i, retains the pre-call checkpoint, and does not rotate keys",
  async (httpStatus) => {
    const store = new MemoryStore();
    const secondCandidate = {
      ...candidate,
      id: "efgh-5678",
      url: "https://www.datos.gov.co/d/efgh-5678",
      name: "Otra oportunidad",
    };
    const secondKey = discoverySourceItem(secondCandidate).key;
    let calls = 0;
    const keysUsed: string[] = [];
    const result = await runGeminiOpportunityDiscovery(store, options({
      apiKey: "['first-test-key','second-test-key']",
      discover: async () => [candidate, { ...candidate, evidenceText: candidate.evidenceText }, secondCandidate],
      analyze: async (_source, _observedAt, apiKey) => {
        calls += 1;
        keysUsed.push(apiKey);
        throw new GeminiDiscoveryError("blocked_quota", `GEMINI_HTTP_${httpStatus}`);
      },
    }));
    expect(result).toMatchObject({ status: "blocked_quota", errorCode: `GEMINI_HTTP_${httpStatus}` });
    expect(calls).toBe(1);
    expect(keysUsed).toEqual(["first-test-key"]);
    expect(store.checkpoints).toEqual([`before:${item.key}`, `error:${item.key}`]);
    expect(store.items.get(item.key)).toMatchObject({
      status: "blocked_quota",
      errorCode: `GEMINI_HTTP_${httpStatus}`,
    });
    expect(store.items.get(secondKey)?.status).toBe("pending");
    const loggedState = JSON.stringify({ result, releases: store.releases });
    expect(loggedState).not.toContain("first-test-key");
    expect(loggedState).not.toContain("second-test-key");
  },
);

it("classifies Gemini timeout and quota responses without exposing response bodies", async () => {
  await expect(requestGeminiOpportunityProposal(
    item,
    "test-key",
    start,
    async () => { throw new DOMException("timeout", "TimeoutError"); },
  )).rejects.toMatchObject({ code: "timed_out", errorCode: "GEMINI_TIMEOUT" });

  await expect(requestGeminiOpportunityProposal(
    item,
    "test-key",
    start,
    async () => new Response("sensitive provider detail", { status: 429 }),
  )).rejects.toMatchObject({ code: "blocked_quota", errorCode: "GEMINI_HTTP_429" });

  await expect(requestGeminiOpportunityProposal(
    item,
    "test-key",
    start,
    async () => new Response("sensitive provider detail", { status: 401 }),
  )).rejects.toMatchObject({ code: "blocked_quota", errorCode: "GEMINI_HTTP_401" });

  await expect(requestGeminiOpportunityProposal(
    item,
    "test-key",
    start,
    async () => new Response("sensitive authentication detail", { status: 403 }),
  )).rejects.toMatchObject({ code: "blocked_quota", errorCode: "GEMINI_HTTP_403" });
});

it("does not allow a model-proposed URL outside the official allowlist or auto-promote complete output", async () => {
  const modelOutput = proposal();
  const altered = { ...modelOutput, canonicalUrl: "https://example.com/candidate" };
  const assessed = assessProposal(altered, item.sourceExcerpt, item.sourceUrl, start);
  expect(assessed.canonicalUrl).toBeNull();
  expect(assessed.errorFlags).toContain("unsupported_field");

  const store = new MemoryStore();
  await runGeminiOpportunityDiscovery(store, options());
  expect(store.items.get(item.key)?.status).toBe("needs_review");
  expect(store.items.get(item.key)?.isComplete).toBe(true);
});
