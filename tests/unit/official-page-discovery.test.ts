import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";
import {
  discoverySourceItem,
} from "../../src/services/sources/gemini-opportunity-discovery";
import {
  discoverOfficialPageCandidates,
  extractReadableOfficialPage,
  inventoryIcetexScholarships,
} from "../../src/services/sources/official-page-discovery";
import {
  candidatesAlreadyInCatalogue,
  candidatesAwaitingOfficialPageReview,
  officialPageReviewCandidates,
  officialPageReviewCategoryLabels,
  officialProgramLeads,
  removeCandidatesAlreadyInDiscoveryQueue,
  uniqueOfficialPageReviewCandidates,
} from "../../src/services/sources/official-page-review";
import { icetexChinaEdition, icetexChinaRounds } from "../../src/services/sources/icetex-china";

const rentaJovenFixture = await readFile("tests/fixtures/official-pages/renta-joven.html", "utf8");
const rentaCiudadanaFixture = await readFile("tests/fixtures/official-pages/renta-ciudadana.html", "utf8");
const colombiaMayorFixture = await readFile("tests/fixtures/official-pages/colombia-mayor.html", "utf8");
const cooprudeaFixture = await readFile("tests/fixtures/official-pages/cooprudea-credito-educativo.html", "utf8");
const icetexMextFixture = await readFile("tests/fixtures/official-pages/icetex-mext-2027.html", "utf8");
const icetexChinaDoctorateFixture = await readFile("tests/fixtures/official-pages/icetex-china-doctorate-2027.html", "utf8");
const icetexFixture = await readFile("tests/fixtures/official-pages/icetex-calendar.html", "utf8");

it("inventories official ICETEX cards once and distinguishes URLs already in the curated catalog", async () => {
  const known = "https://web.icetex.gov.co/es/-/beca-conocida";
  const requests: string[] = [];
  const entries = await inventoryIcetexScholarships([known], async (input) => {
    const url = new URL(String(input));
    requests.push(url.pathname);
    if (url.pathname === "/robots.txt") {
      return new Response("User-agent: *\nDisallow:", { headers: { "content-type": "text/plain" } });
    }
    return new Response(`
      <a href="/-/beca-conocida?tracking=1" class="lnk_art_nuevo_cred">Beca conocida</a>
      <a class="link lnk_art_nuevo_cred" href="${known}#detalle">Duplicado</a>
      <a class="lnk_art_nuevo_cred" href="/es/-/beca-nueva">Beca nueva</a>
      <a class="lnk_art_nuevo_cred" href="https://example.com/es/-/externa">Otro dominio</a>
      <a href="/es/-/noticia">Navegación</a>
    `, { headers: { "content-type": "text/html" } });
  }, async () => undefined);

  expect(requests).toEqual(["/robots.txt", "/becas/becas-para-estudios-en-el-exterior/becas-vigentes"]);
  expect(entries).toEqual([
    { url: known, inCatalog: true },
    { url: "https://web.icetex.gov.co/es/-/beca-nueva", inCatalog: false },
  ]);
});

it("extracts bounded, readable official content without navigation, scripts, styles, or footer boilerplate", () => {
  const page = extractReadableOfficialPage(rentaJovenFixture);

  expect(page.title).toBe("¿Qué es Renta Joven?");
  expect(page.sourceDate).toBeNull();
  expect(page.text).toContain("transferencias monetarias condicionadas");
  expect(page.text).toContain("Tener entre 14 y 28 años.");
  expect(page.text).not.toContain("Menú de Prosperidad Social");
  expect(page.text).not.toContain("Suscríbete al boletín");
  expect(page.text).not.toContain("personalData");
  expect(page.text.length).toBeLessThanOrEqual(2_000);
});

it("extracts a labeled Spanish update date from an official calendar fixture", () => {
  const page = extractReadableOfficialPage(icetexFixture);

  expect(page.sourceDate).toBe("2026-12-04");
  expect(page.text).toContain("IES públicas y privadas hasta 5 SMLMV");
  expect(page.text).not.toContain("console.log");
});

it("matches the structured review candidates to saved official-page evidence", () => {
  const fixtures = [
    {
      url: "https://prosperidadsocial.gov.co/sgpp/transferencias/renta-ciudadana/",
      html: rentaCiudadanaFixture,
      candidateId: "prosperidad-social-renta-ciudadana-evergreen",
    },
    {
      url: "https://prosperidadsocial.gov.co/colombia-mayor/",
      html: colombiaMayorFixture,
      candidateId: "prosperidad-social-colombia-mayor-evergreen",
    },
    {
      url: "https://cooprudea.coop/creditos/consumo-educativo/",
      html: cooprudeaFixture,
      candidateId: "cooprudea-educational-credit-product",
    },
    {
      url: "https://web.icetex.gov.co/es/-/2027-becas-del-100-programas-presenciales-de-estudios-sobre-japon-dirigidas-a-estudiantes-de-pregrado-mext",
      html: icetexMextFixture,
      candidateId: "icetex-japan-mext-japanese-studies-2027",
    },
    {
      url: "https://web.icetex.gov.co/es/-/doctorados-presenciales-china-2027",
      html: icetexChinaDoctorateFixture,
      candidateId: "icetex-china-doctorate-2027",
    },
  ];

  for (const fixture of fixtures) {
    const candidate = officialPageReviewCandidates.find(({ candidateId }) =>
      candidateId === fixture.candidateId,
    );
    const page = extractReadableOfficialPage(fixture.html);
    expect(candidate?.sourceUrl).toBe(fixture.url);
    expect(page.text.length).toBeLessThanOrEqual(2_000);
    expect(candidate?.evidence.every((quote) => page.text.includes(quote))).toBe(true);
  }

  const cooperativeCredit = officialPageReviewCandidates.find(({ candidateId }) =>
    candidateId === "cooprudea-educational-credit-product",
  );
  const colombiaMayor = officialPageReviewCandidates.find(({ candidateId }) =>
    candidateId === "prosperidad-social-colombia-mayor-evergreen",
  );
  const mext = officialPageReviewCandidates.find(({ candidateId }) =>
    candidateId === "icetex-japan-mext-japanese-studies-2027",
  );
  expect(cooperativeCredit).toMatchObject({
    candidateClass: "direct_benefit",
    benefitType: "cooperative_credit",
    applicationStatus: "unknown",
  });
  expect(colombiaMayor).toMatchObject({
    category: "older-adults",
    candidateClass: "direct_benefit",
    benefitType: "subsidy",
    programMode: "evergreen_entitlement",
    applicationStatus: "unknown",
    sourceDate: null,
    opensOn: null,
    closesAt: null,
    applicationUrl: null,
    observedOn: "2027-01-02",
    sourceUrl: "https://prosperidadsocial.gov.co/colombia-mayor/",
  });
  expect(colombiaMayor?.reviewReason).toContain("no se afirma que haya inscripción abierta");
  expect(officialPageReviewCategoryLabels[colombiaMayor!.category]).toBe("personas mayores");
  expect(mext).toMatchObject({
    candidateClass: "direct_benefit",
    benefitType: "scholarship",
    applicationStatus: "source_reported_open",
    closesAt: "2027-01-21T17:00:00-05:00",
    applicationUrl: null,
  });
});

it("ignores invalid published dates instead of normalizing them", () => {
  const page = extractReadableOfficialPage(
    '<meta property="article:modified_time" content="2026-02-31"><main><p>Programa oficial.</p></main>',
  );

  expect(page.sourceDate).toBeNull();
});

it("paces direct page requests and refuses paths disallowed by robots.txt", async () => {
  const requests: string[] = [];
  const delays: number[] = [];
  const { candidates, sourcesChecked, pagesExtracted, sourceFailures, sourceObservations } = await discoverOfficialPageCandidates(
    async (input) => {
      const url = new URL(String(input));
      requests.push(url.href);
      if (url.pathname === "/robots.txt") {
        if (url.hostname === "cooprudea.coop") {
          return new Response("User-agent: *\nCrawl-delay: 10\n", {
            headers: { "content-type": "text/plain" },
          });
        }
        return new Response("User-agent: *\nDisallow: /wp-admin/\n", {
          headers: { "content-type": "text/plain" },
        });
      }
      if (url.hostname === "cooprudea.coop") {
        return new Response(
          "<html><title>Crédito Educativo Cooprudea</title><main><p>Financia tu matrícula o la de tu familia.</p></main></html>",
          { headers: { "content-type": "text/html" } },
        );
      }
      return new Response(url.pathname.endsWith("/renta-joven/")
        ? rentaJovenFixture
        : "<html><title>Renta Ciudadana</title><main><p>Transferencias para hogares.</p></main></html>", {
        headers: { "content-type": "text/html" },
      });
    },
    async (milliseconds) => { delays.push(milliseconds); },
  );

  expect(candidates.map(({ id }) => id)).toEqual([
    "renta-ciudadana", "renta-joven", "cooprudea-credito-educativo",
  ]);
  expect(sourcesChecked).toBe(3);
  expect(pagesExtracted).toBe(3);
  expect(sourceFailures).toEqual([]);
  expect(sourceObservations).toEqual([
    { sourceId: "renta-ciudadana", checked: 1, pagesExtracted: 1, candidatesFound: 1, errorCode: null },
    { sourceId: "renta-joven", checked: 1, pagesExtracted: 1, candidatesFound: 1, errorCode: null },
    { sourceId: "cooprudea-credito-educativo", checked: 1, pagesExtracted: 1, candidatesFound: 1, errorCode: null },
  ]);
  expect(requests).toHaveLength(5);
  expect(delays).toEqual([1_000, 1_000, 1_000, 10_000]);
  expect(candidates[1].license).toBe("No se presume licencia");
  expect(candidates[1].evidenceText).toContain("transferencias monetarias condicionadas");
  expect(candidates[2]).toMatchObject({
    url: "https://cooprudea.coop/creditos/consumo-educativo/",
    license: "No se presume licencia",
    reviewStatus: "official-page-human-review-required",
  });
  expect(candidates[2].evidenceText).toContain("Financia tu matrícula o la de tu familia.");

  let pageRequests = 0;
  const restricted = await discoverOfficialPageCandidates(async (input) => {
    const url = new URL(String(input));
    if (url.pathname === "/robots.txt") {
      return new Response("User-agent: *\nDisallow: /sgpp/transferencias/\n", {
        headers: { "content-type": "text/plain" },
      });
    }
    pageRequests += 1;
    return new Response(rentaJovenFixture, { headers: { "content-type": "text/html" } });
  }, async () => undefined);
  expect(pageRequests).toBe(1);
  expect(restricted.candidates.map(({ id }) => id)).toEqual(["cooprudea-credito-educativo"]);
  expect(restricted.sourceFailures).toEqual([
    { sourceId: "renta-ciudadana", errorCode: "OFFICIAL_PAGE_BLOCKED_BY_ROBOTS" },
    { sourceId: "renta-joven", errorCode: "OFFICIAL_PAGE_BLOCKED_BY_ROBOTS" },
  ]);
});

it("keeps other official pages when one source returns an HTTP error and reports the failure", async () => {
  const result = await discoverOfficialPageCandidates(async (input) => {
    const url = new URL(String(input));
    if (url.pathname === "/robots.txt") {
      return new Response("User-agent: *\nDisallow:\n", { headers: { "content-type": "text/plain" } });
    }
    if (url.pathname.includes("renta-ciudadana")) {
      return new Response(null, { status: 503 });
    }
    return new Response("<html><title>Apoyo oficial</title><main><p>Programa de ayuda.</p></main></html>", {
      headers: { "content-type": "text/html" },
    });
  }, async () => undefined);

  expect(result.candidates.map(({ id }) => id)).toEqual([
    "renta-joven", "cooprudea-credito-educativo",
  ]);
  expect(result.pagesExtracted).toBe(2);
  expect(result.sourceFailures).toEqual([
    { sourceId: "renta-ciudadana", errorCode: "OFFICIAL_PAGE_HTTP_503" },
  ]);
  expect(result.sourceObservations).toEqual([
    { sourceId: "renta-ciudadana", checked: 1, pagesExtracted: 0, candidatesFound: 0, errorCode: "OFFICIAL_PAGE_HTTP_503" },
    { sourceId: "renta-joven", checked: 1, pagesExtracted: 1, candidatesFound: 1, errorCode: null },
    { sourceId: "cooprudea-credito-educativo", checked: 1, pagesExtracted: 1, candidatesFound: 1, errorCode: null },
  ]);
});

it("keeps verified and evergreen candidates in human review and deduplicates canonical program/edition IDs", () => {
  const duplicate = { ...officialPageReviewCandidates[0], candidateId: "duplicate-copy" };
  const unique = uniqueOfficialPageReviewCandidates([...officialPageReviewCandidates, duplicate]);

  expect(unique).toHaveLength(8);
  expect(unique.filter(({ programMode }) => programMode === "evergreen_entitlement")).toHaveLength(3);
  expect(unique.every(({ retrievedAt, reviewReason }) => retrievedAt && reviewReason.length > 0)).toBe(true);
  expect(candidatesAwaitingOfficialPageReview(unique)).toHaveLength(6);
  expect(candidatesAlreadyInCatalogue(unique)).toHaveLength(2);
  expect(candidatesAwaitingOfficialPageReview(unique).every(({ catalogueMatch }) => catalogueMatch === null)).toBe(true);
  expect(removeCandidatesAlreadyInDiscoveryQueue(unique, [unique[0].sourceUrl])).toHaveLength(5);
  expect(officialProgramLeads).toHaveLength(3);
  expect(officialProgramLeads.map(({ relatedCatalogKey }) => relatedCatalogKey)).toContain(
    "icetex-pregrado-ies-publicas:2027-1",
  );
  expect(officialProgramLeads.find(({ leadId }) => leadId === "meta-mi-casa-segura-2026-2-live-form")
    ?.reasonForReview).toContain("ya pasó");
});

it("keeps ICETEX candidates' current source status separate from catalogue matches", () => {
  const currentCandidates = officialPageReviewCandidates.filter(({ canonicalProgramId }) =>
    canonicalProgramId.startsWith("icetex:"),
  );

  expect(currentCandidates).toHaveLength(4);
  expect(currentCandidates.filter(({ applicationStatus }) => applicationStatus === "source_reported_open")).toHaveLength(4);
  expect(currentCandidates.filter(({ applicationStatus }) => applicationStatus === "unknown")).toHaveLength(0);
  expect(currentCandidates.filter((candidate) => candidate.catalogueMatch === null).every((candidate) =>
    candidate.category === "education"
    && candidate.observedOn === "2027-01-01"
    && candidate.retrievedAt === "2027-01-01"
    && candidate.applicationStatus === "source_reported_open"
    && candidate.applicationUrl === null
    && candidate.reviewReason.includes("formulario")
    && candidate.evidence.some((quote) => quote === "Estado de la convocatoria: Abierta")
    && candidate.evidence.some((quote) => quote.startsWith("Cierre: ")),
  )).toBe(true);
  const chinaCalls = currentCandidates.filter(({ sharedCapacityGroup }) =>
    sharedCapacityGroup === "icetex-csc-china-2027-2028",
  );
  expect(chinaCalls).toHaveLength(2);
  expect(chinaCalls.every(({ benefitSummary }) => benefitSummary.includes("30 becas"))).toBe(true);
  for (const candidate of chinaCalls) {
    const catalogRound = icetexChinaRounds.find(({ sourceUrl }) => sourceUrl === candidate.sourceUrl);
    expect(candidate.catalogueMatch).toMatchObject({
      programId: catalogRound?.programId,
      edition: icetexChinaEdition,
    });
  }
  const doctorate = chinaCalls.find(({ candidateId }) => candidateId === "icetex-china-doctorate-2027");
  expect(doctorate).toMatchObject({
    applicationStatus: "source_reported_open",
    opensOn: "2026-11-18",
    closesAt: "2027-01-22T13:00:00-05:00",
    applicationUrl: null,
  });
  expect(doctorate?.reviewReason).toContain("no se verificaron los formularios CSC e ICETEX");
});

it("keeps one discovery identity per official program page when its text changes", () => {
  const first = {
    id: "renta-joven",
    name: "Renta Joven",
    attribution: "Prosperidad Social",
    license: "No se presume licencia" as const,
    url: "https://prosperidadsocial.gov.co/sgpp/transferencias/renta-joven/",
    evidenceText: "Programa de transferencias para educación.",
    retrievedAt: "2026-12-08T13:00:00.000Z",
    sourceKind: "official_html" as const,
    permissionStatus: "facts_and_citations_only" as const,
    reviewStatus: "official-page-human-review-required" as const,
  };
  const firstItem = discoverySourceItem(first);
  const updatedItem = discoverySourceItem({ ...first, evidenceText: "Programa de transferencias para educación superior." });

  expect(updatedItem.key).toBe(firstItem.key);
  expect(updatedItem.sourceExcerpt).not.toBe(firstItem.sourceExcerpt);
});
