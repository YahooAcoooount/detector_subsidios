import { expect, it } from "vitest";
import {
  buildDiscoverySourceHealth,
  discoverySourceRegistry,
  discoverySourceRegistrySummary,
} from "../../src/services/sources/discovery-source-registry";
import { parseFeedEntries, parseRegisteredFeed } from "../../src/services/sources/feed-discovery";

it("limits automated fetching to explicitly permitted registry entries", () => {
  expect(discoverySourceRegistrySummary).toMatchObject({
    total: discoverySourceRegistry.length,
    enabled: 4,
    permissionRequired: 9,
  });
  expect(discoverySourceRegistry.filter((source) => source.enabled).every(
    (source) => source.permissionStatus !== "permission_required",
  )).toBe(true);
  const sapienciaFeed = discoverySourceRegistry.find(({ id }) => id === "sapiencia-rss");
  expect(sapienciaFeed).toMatchObject({ enabled: false, permissionStatus: "permission_required" });
  expect(() => parseRegisteredFeed("<rss/>", sapienciaFeed!)).toThrow("requiere autorización");
});

it("reports per-source health and actionable authorization or historical-data blockers", () => {
  const report = buildDiscoverySourceHealth([
    {
      sourceId: "renta-ciudadana",
      checked: 1,
      pagesExtracted: 1,
      candidatesFound: 1,
      errorCode: null,
    },
    {
      sourceId: "renta-joven",
      checked: 1,
      pagesExtracted: 0,
      candidatesFound: 0,
      errorCode: "OFFICIAL_PAGE_BLOCKED_BY_ROBOTS",
    },
    {
      sourceId: "datos-gov-co-catalog",
      checked: 33,
      pagesExtracted: 14,
      candidatesFound: 2,
      errorCode: null,
    },
  ]);
  const byId = new Map(report.map((source) => [source.sourceId, source]));

  expect(byId.get("renta-ciudadana")).toMatchObject({
    status: "healthy",
    checked: 1,
    pagesExtracted: 1,
    candidatesFound: 1,
  });
  expect(byId.get("renta-joven")).toMatchObject({
    status: "failed",
    errorCode: "OFFICIAL_PAGE_BLOCKED_BY_ROBOTS",
    pagesExtracted: 0,
  });
  expect(byId.get("sapiencia-rss")).toMatchObject({
    status: "authorization_required",
    checked: 0,
  });
  expect(byId.get("datos-gov-co-suit-api")).toMatchObject({
    status: "historical_only",
    checked: 0,
  });
});

it.each([
  ["rss", "<rss><channel><item><title>Beca regional</title><link>https://example.gov.co/beca</link><pubDate>Thu, 01 Jan 2027 12:00:00 GMT</pubDate></item></channel></rss>"],
  ["atom", '<feed><entry><title>Apoyo universitario</title><link href="https://example.gov.co/apoyo" rel="alternate"/><updated>2027-01-01T12:00:00Z</updated></entry></feed>'],
  ["sitemap", "<urlset><url><loc>https://example.gov.co/ayuda-vivienda</loc><lastmod>2027-01-01</lastmod></url></urlset>"],
] as const)("extracts bounded %s titles, official links and editorial dates", (sourceKind, xml) => {
  const source = {
    id: `test-${sourceKind}`,
    name: "Feed oficial",
    institution: "Entidad de prueba",
    sourceKind,
    url: "https://example.gov.co/feed",
    enabled: true,
    permissionStatus: "facts_and_citations_only",
    accessPolicy: "Fixture local.",
    categories: [],
  } as const;
  const [candidate] = parseFeedEntries(xml, source, "2027-01-01T12:00:00.000Z");

  expect(candidate).toMatchObject({
    url: expect.stringMatching(/^https:\/\/example\.gov\.co\//),
    retrievedAt: "2027-01-01T12:00:00.000Z",
    sourceKind,
    permissionStatus: "facts_and_citations_only",
    reviewStatus: "official-page-human-review-required",
  });
  expect(candidate?.evidenceText).toContain("Fecha editorial: 2027-01-01");
  expect(candidate?.evidenceText).not.toContain("Descripción");
});

it("drops external feed links and rejects oversized or DTD-bearing XML", () => {
  const source = {
    id: "test-rss",
    name: "Feed oficial",
    institution: "Entidad de prueba",
    sourceKind: "rss",
    url: "https://example.gov.co/feed",
    enabled: true,
    permissionStatus: "facts_and_citations_only",
    accessPolicy: "Fixture local.",
    categories: [],
  } as const;
  const xml = "<rss><item><title>Enlace externo</title><link>https://third-party.example/item</link></item></rss>";

  expect(parseFeedEntries(xml, source, "2027-01-01T12:00:00.000Z")).toEqual([]);
  expect(() => parseFeedEntries("<!DOCTYPE rss [<!ENTITY x SYSTEM 'file:///secret'>]><rss/>", source, "2027-01-01T12:00:00.000Z"))
    .toThrow("DTD o ENTITY");
  expect(() => parseFeedEntries("x".repeat(256 * 1024 + 1), source, "2027-01-01T12:00:00.000Z"))
    .toThrow("tamaño máximo");
});
