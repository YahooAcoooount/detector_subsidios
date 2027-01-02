import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import {
  createOpportunityDiscoveryStore,
  listOpportunityDiscoveryReviews,
  nextOpportunityDiscoveryCandidates,
  recordOpportunityDiscoveryReview,
  type OpportunityDiscoveryReview,
} from "../../src/repositories/gemini-opportunity-discovery";
import {
  discoverySourceItem,
  geminiOpportunityProposalSchema,
} from "../../src/services/sources/gemini-opportunity-discovery";
import type { OpportunitySourceCandidate } from "../../src/services/sources/opportunity-discovery";

const now = new Date("2026-12-08T13:00:00.000Z");
const source: OpportunitySourceCandidate = {
  id: "abcd-1234",
  name: "Convocatoria de prueba",
  attribution: "Entidad de prueba",
  license: "CC BY 4.0",
  url: "https://www.datos.gov.co/d/abcd-1234",
  evidenceText: "Título: Convocatoria de prueba\nEntidad atribuida: Entidad de prueba\nLicencia: CC BY 4.0",
  retrievedAt: now.toISOString(),
  sourceKind: "socrata_catalog",
  permissionStatus: "open_data_license",
  reviewStatus: "metadata-only-human-review-required",
};

it("selects the next human reviews by citation completeness and age", () => {
  const review = (
    sourceKey: string,
    isComplete: boolean,
    updatedAt: string,
    status: OpportunityDiscoveryReview["status"] = "needs_review",
  ): OpportunityDiscoveryReview => ({
    sourceItemKey: createHash("sha256").update(sourceKey).digest("hex"),
    sourceKey,
    sourceUrl: "https://prosperidadsocial.gov.co/sgpp/transferencias/renta-joven/",
    title: sourceKey,
    license: "No se presume licencia",
    sourceExcerpt: "Evidencia oficial.",
    retrievedAt: now.toISOString(),
    sourceKind: "official_html",
    permissionStatus: "facts_and_citations_only",
    status,
    proposal: null,
    isComplete,
    errorCode: null,
    updatedAt: new Date(updatedAt),
    humanReview: null,
  });
  const reviews = [
    review("incomplete-old", false, "2026-12-01T00:00:00.000Z"),
    review("complete-new", true, "2026-12-07T00:00:00.000Z"),
    review("complete-old", true, "2026-12-02T00:00:00.000Z"),
    review("failed", true, "2026-11-01T00:00:00.000Z", "invalid_output"),
  ];

  expect(nextOpportunityDiscoveryCandidates(reviews).map(({ sourceKey }) => sourceKey)).toEqual([
    "complete-old",
    "complete-new",
    "incomplete-old",
  ]);
  expect(() => nextOpportunityDiscoveryCandidates(reviews, 21)).toThrow("límite");
});

function completeProposal(item: ReturnType<typeof discoverySourceItem>) {
  const facts = [
    ["name", "Convocatoria de prueba"],
    ["entity", "Entidad de prueba"],
    ["canonicalUrl", item.sourceUrl],
    ["directSourceUrl", item.sourceUrl],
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
  ] as const;
  return geminiOpportunityProposalSchema.parse({
    name: facts[0][1],
    entity: facts[1][1],
    canonicalUrl: item.sourceUrl,
    directSourceUrl: item.sourceUrl,
    candidateClass: "direct_benefit",
    programMode: "time_limited_call",
    applicationStatus: "unknown",
    editionIdentifier: "2027-1",
    opensOn: "2026-12-01",
    closesAt: "2027-03-01T12:00:00-05:00",
    timeZone: "America/Bogota" as const,
    requirementsSummary: "ser estudiante",
    benefitType: "scholarship" as const,
    coverageSummary: "nacional",
    region: null,
    actionUrl: null,
    sourceKind: item.sourceKind,
    sourceDate: null,
    dateEvidence: [
      { kind: "opening", date: "2026-12-01", quote: "Apertura 2026-12-01" },
      { kind: "closing", date: "2027-03-01", quote: "Cierre 2027-03-01T12:00:00-05:00" },
    ],
    evidence: facts.map(([field, quote]) => ({ field, quote })),
    observedAt: now.toISOString(),
    confidence: 0.9,
    errorFlags: [],
  });
}

it("atomically gates runs, checkpoints candidates, deduplicates, and keeps proposals separate from the catalog", async () => {
  const postgres = new PGlite();
  try {
    const migrations = (await readdir("drizzle"))
      .filter((name) => /^\d{4}_.+\.sql$/.test(name))
      .sort();
    for (const migration of migrations) {
      await postgres.exec(await readFile(`drizzle/${migration}`, "utf8"));
    }

    const store = createOpportunityDiscoveryStore(drizzle(postgres));
    const firstRun = "10000000-0000-4000-8000-000000000001";
    const secondRun = "10000000-0000-4000-8000-000000000002";
    const lease = new Date(now.getTime() + 20 * 60 * 1000);
    const acquisitions = await Promise.all([
      store.acquire(firstRun, now, lease),
      store.acquire(secondRun, now, lease),
    ]);
    expect(acquisitions.filter(({ acquired }) => acquired)).toHaveLength(1);
    expect(acquisitions.filter((result) => !result.acquired)).toEqual([
      { acquired: false, reason: "busy" },
    ]);
    const activeRun = acquisitions[0].acquired ? firstRun : secondRun;
    await store.release(activeRun, "completed", null);
    await expect(store.acquire(
      secondRun,
      new Date(now.getTime() + 13 * 24 * 60 * 60 * 1000),
      lease,
    )).resolves.toEqual({ acquired: false, reason: "cadence_limited" });
    const dueAt = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    await expect(store.acquire(secondRun, dueAt, new Date(dueAt.getTime() + 20 * 60 * 1000)))
      .resolves.toEqual({ acquired: true });
    await store.release(secondRun, "completed", null);

    const item = discoverySourceItem(source);
    await store.enqueue([item, item], now);
    const queued = await postgres.query<{ count: string }>(
      "select count(*)::text as count from opportunity_discovery_items",
    );
    expect(queued.rows[0]?.count).toBe("1");
    const [pending] = await store.pending(3);
    expect(pending?.key).toBe(item.key);
    await store.checkpointBeforeCall(item.key, now);
    await store.markItemError(item.key, "blocked_quota", "GEMINI_HTTP_429", now);
    expect((await store.pending(3))[0]?.status).toBe("blocked_quota");
    await store.checkpointBeforeCall(item.key, dueAt);
    await store.saveProposal(item.key, completeProposal(item), true, dueAt);
    expect(await store.pending(3)).toEqual([]);

    const humanDecision = {
      sourceItemKey: item.key,
      decision: "needs_more_evidence",
      note: "Falta verificar requisitos y vigencia en la fuente oficial.",
      evidenceUrl: item.sourceUrl,
      reviewedBy: "Andr3sYah",
      workflowRunId: "123456789",
    };
    await expect(recordOpportunityDiscoveryReview(drizzle(postgres), {
      ...humanDecision,
      evidenceUrl: "http://www.datos.gov.co/d/abcd-1234",
    })).rejects.toThrow("HTTPS");
    await expect(recordOpportunityDiscoveryReview(drizzle(postgres), {
      ...humanDecision,
      evidenceUrl: "https://example.com/opportunity",
    })).rejects.toThrow("dominio institucional");
    await expect(recordOpportunityDiscoveryReview(drizzle(postgres), humanDecision)).resolves.toMatchObject({
      sourceItemKey: item.key,
      sourceKey: source.id,
      decision: "needs_more_evidence",
      alreadyRecorded: false,
    });
    await expect(recordOpportunityDiscoveryReview(drizzle(postgres), humanDecision)).resolves.toMatchObject({
      alreadyRecorded: true,
    });
    const reviewedQueue = await listOpportunityDiscoveryReviews(drizzle(postgres));
    expect(reviewedQueue.kind).toBe("ready");
    if (reviewedQueue.kind !== "ready") throw new Error("La cola de revisión debe estar configurada.");
    expect(reviewedQueue.reviews[0]?.humanReview).toMatchObject({
      decision: "needs_more_evidence",
      reviewedBy: "Andr3sYah",
      matchesCurrentEvidence: true,
    });
    expect(nextOpportunityDiscoveryCandidates(reviewedQueue.reviews)).toEqual([]);

    await store.enqueue(
      Array.from({ length: 100 }, (_, index) => discoverySourceItem({
        ...source,
        id: `queue-candidate-${index}`,
        name: `Candidato ${index}`,
        url: `https://www.datos.gov.co/d/queue-${index}`,
        evidenceText: `Evidencia oficial del candidato ${index}.`,
      })),
      dueAt,
    );
    const firstPage = await listOpportunityDiscoveryReviews(drizzle(postgres), { page: 1 });
    const secondPage = await listOpportunityDiscoveryReviews(drizzle(postgres), { page: 2 });
    expect(firstPage).toMatchObject({ kind: "ready", page: 1, pageSize: 25, total: 101, totalPages: 5 });
    expect(secondPage).toMatchObject({ kind: "ready", page: 2, pageSize: 25, total: 101, totalPages: 5 });
    if (firstPage.kind !== "ready" || secondPage.kind !== "ready") {
      throw new Error("La cola de revisión debe estar configurada.");
    }
    expect(firstPage.reviews).toHaveLength(25);
    expect(secondPage.reviews).toHaveLength(25);
    await expect(listOpportunityDiscoveryReviews(drizzle(postgres), { page: 0 }))
      .rejects.toThrow("número de página");

    const refreshedItem = discoverySourceItem({
      ...source,
      evidenceText: `${source.evidenceText}\nActualizado: nueva evidencia de metadatos.`,
      retrievedAt: dueAt.toISOString(),
    });
    expect(refreshedItem.key).toBe(item.key);
    await store.enqueue([refreshedItem], dueAt);
    await store.checkpointBeforeCall(item.key, dueAt);
    await store.saveProposal(item.key, completeProposal(refreshedItem), true, dueAt);
    const refreshedQueue = await listOpportunityDiscoveryReviews(drizzle(postgres));
    expect(refreshedQueue.kind).toBe("ready");
    if (refreshedQueue.kind !== "ready") throw new Error("La cola de revisión debe estar configurada.");
    expect(refreshedQueue.reviews[0]?.humanReview?.matchesCurrentEvidence).toBe(false);
    expect(nextOpportunityDiscoveryCandidates(refreshedQueue.reviews).map(({ sourceItemKey }) => sourceItemKey))
      .toEqual([item.key]);

    const duplicateItem = {
      ...item,
      key: createHash("sha256").update("different source snapshot").digest("hex"),
      title: "Mismo URL y edición",
    };
    await store.enqueue([duplicateItem], dueAt);
    await store.checkpointBeforeCall(duplicateItem.key, dueAt);
    await store.saveProposal(duplicateItem.key, completeProposal(item), true, dueAt);
    const duplicate = await postgres.query<{ status: string; error_code: string }>(
      `select status, error_code from opportunity_discovery_items where source_item_key = $1`,
      [duplicateItem.key],
    );
    expect(duplicate.rows).toEqual([{ status: "invalid_output", error_code: "DUPLICATE_URL_EDITION" }]);

    const sameProgramDifferentSource = {
      ...item,
      key: createHash("sha256").update("same program from another official source").digest("hex"),
      sourceKey: "cooprudea-credito-educativo",
      sourceUrl: "https://cooprudea.coop/creditos/consumo-educativo",
      title: "Convocatoria de prueba",
      license: "No se presume licencia" as const,
      sourceExcerpt: "Crédito educativo oficial.",
      retrievedAt: dueAt.toISOString(),
      sourceKind: "official_html" as const,
      permissionStatus: "facts_and_citations_only" as const,
    };
    await store.enqueue([sameProgramDifferentSource], dueAt);
    await store.checkpointBeforeCall(sameProgramDifferentSource.key, dueAt);
    await store.saveProposal(
      sameProgramDifferentSource.key,
      completeProposal(sameProgramDifferentSource),
      true,
      dueAt,
    );
    const crossSourceDuplicate = await postgres.query<{ status: string; error_code: string }>(
      `select status, error_code from opportunity_discovery_items where source_item_key = $1`,
      [sameProgramDifferentSource.key],
    );
    expect(crossSourceDuplicate.rows).toEqual([
      { status: "invalid_output", error_code: "DUPLICATE_URL_EDITION" },
    ]);

    await store.searchCache.write("convocatoria", '"etag-v1"', "Mon, 07 Dec 2026 12:00:00 GMT");
    await expect(store.searchCache.read("convocatoria")).resolves.toEqual({
      etag: '"etag-v1"',
      lastModified: "Mon, 07 Dec 2026 12:00:00 GMT",
    });
    const catalogCount = await postgres.query<{ count: string }>("select count(*)::text as count from program_rounds");
    expect(catalogCount.rows[0]?.count).toBe("0");

    const officialPage: OpportunitySourceCandidate = {
      id: "renta-joven",
      name: "Renta Joven",
      attribution: "Prosperidad Social",
      license: "No se presume licencia",
      url: "https://prosperidadsocial.gov.co/sgpp/transferencias/renta-joven/",
      evidenceText: "Programa oficial de transferencias para educación superior.",
      retrievedAt: now.toISOString(),
      sourceKind: "official_html",
      permissionStatus: "facts_and_citations_only",
      reviewStatus: "official-page-human-review-required",
    };
    const officialItem = discoverySourceItem(officialPage);
    await store.enqueue([officialItem], dueAt);
    await store.enqueue([discoverySourceItem({
      ...officialPage,
      evidenceText: "Programa oficial de transferencias para educación superior y permanencia.",
    })], dueAt);
    const officialRows = await postgres.query<{ count: string; source_excerpt: string; status: string }>(
      `select count(*)::text as count, max(source_excerpt) as source_excerpt,
        max(status::text) as status from opportunity_discovery_items where source_key = 'renta-joven'`,
    );
    expect(officialRows.rows).toEqual([{
      count: "1",
      source_excerpt: expect.stringContaining("permanencia"),
      status: "pending",
    }]);
  } finally {
    await postgres.close();
  }
}, 120_000);
