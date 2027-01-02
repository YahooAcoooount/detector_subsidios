import { expect, it } from "vitest";
import {
  discoverOpportunitySourceCandidates,
  opportunityDiscoverySearchCategories,
  opportunityDiscoverySearchTerms,
} from "../../src/services/sources/opportunity-discovery";

function response(results: unknown[], status = 200, contentType = "application/json") {
  return new Response(JSON.stringify({ results }), {
    status,
    headers: { "content-type": contentType },
  });
}

function dataset(overrides: {
  id?: string;
  domain?: string;
  name?: string;
  type?: string;
  attribution?: string;
  license?: string;
  columns?: string[];
} = {}) {
  return {
    resource: {
      id: overrides.id ?? "abcd-1234",
      name: overrides.name ?? "Becas vigentes",
      type: overrides.type ?? "dataset",
      attribution: overrides.attribution ?? "Entidad pública",
      columns_name: overrides.columns ?? ["edicion", "fecha_apertura", "fecha_cierre"],
      columns_description: [],
    },
    metadata: {
      domain: overrides.domain ?? "www.datos.gov.co",
      license: overrides.license ?? "Creative Commons Attribution | Share Alike 4.0 International",
    },
  };
}

it("amplía búsquedas categorizadas de metadatos y deduplica datasets licenciados", async () => {
  const requested: URL[] = [];
  const waits: number[] = [];
  const {
    candidates,
    searches,
    metadataSearchesByCategory,
    metadataCandidatesByCategory,
    sourceObservation,
  } = await discoverOpportunitySourceCandidates(async (input) => {
    requested.push(new URL(String(input)));
    return response([dataset(), dataset({ id: "efgh-5678", name: "Apoyos educativos", license: "Creative Commons Attribution 4.0 International" })]);
  }, async (milliseconds) => { waits.push(milliseconds); });

  expect(searches).toBe(opportunityDiscoverySearchTerms.length);
  expect(requested.map((url) => url.searchParams.get("q"))).toEqual([...opportunityDiscoverySearchTerms]);
  expect(opportunityDiscoverySearchTerms).toEqual(expect.arrayContaining([
    "becas universitarias",
    "crédito cooperativo",
    "bienestar universitario",
    "auxilio educativo cooperativa",
    "fondo de solidaridad cooperativa",
    "transferencia hogares",
    "transferencias monetarias hogares",
    "subsidio arrendamiento",
    "subsidio mejoramiento vivienda",
    "capital semilla emprendimiento",
    "capital semilla para emprendimiento",
    "programa municipal ayudas",
    "apoyo económico municipal",
    "apoyo adulto mayor",
    "apoyo víctimas conflicto",
    "seguridad alimentaria",
    "subsidio servicios públicos",
    "apoyo rural campesinos",
    "emprendimiento mujeres",
  ]));
  expect(searches).toBe(54);
  expect(sourceObservation).toMatchObject({
    sourceId: "datos-gov-co-catalog",
    checked: 54,
    candidatesFound: 2,
    errorCode: null,
  });
  expect(metadataSearchesByCategory).toMatchObject({
    education: expect.any(Number),
    student_support: expect.any(Number),
    cooperative_aid: expect.any(Number),
    cooperative_finance: expect.any(Number),
    household_support: expect.any(Number),
    housing: expect.any(Number),
    entrepreneurship: expect.any(Number),
    rural_agriculture: expect.any(Number),
    municipal_regional: expect.any(Number),
    disability: 1,
    older_adults: 1,
    victims: 1,
    youth: 1,
    essential_services: 1,
  });
  expect(requested.every((url) =>
    url.origin === "https://api.us.socrata.com"
    && url.pathname === "/api/catalog/v1"
    && url.searchParams.get("search_context") === "datos.gov.co"
    && url.searchParams.get("limit") === "5")).toBe(true);
  expect(waits).toEqual(Array(opportunityDiscoverySearchTerms.length - 1).fill(1_000));
  expect(candidates[0]).toMatchObject({
    sourceKind: "socrata_catalog",
    permissionStatus: "open_data_license",
    retrievedAt: expect.any(String),
  });
  expect(candidates).toHaveLength(2);
  expect(metadataCandidatesByCategory).toMatchObject({
    education: 2,
    student_support: 2,
    cooperative_aid: 2,
    cooperative_finance: 2,
    household_support: 2,
    housing: 2,
    entrepreneurship: 2,
    rural_agriculture: 2,
    municipal_regional: 2,
    disability: 2,
    older_adults: 2,
    victims: 2,
    youth: 2,
    essential_services: 2,
  });
  expect(candidates[0]).toMatchObject({
    id: "abcd-1234",
    license: "CC BY-SA 4.0",
    url: "https://www.datos.gov.co/d/abcd-1234",
    reviewStatus: "metadata-only-human-review-required",
  });
});

it("omite fuentes no oficiales, sin licencia explícita o con indicadores de datos personales", async () => {
  const { candidates, skipped, skippedReasons, metadataSkippedReasonsByCategory } = await discoverOpportunitySourceCandidates(async () => response([
    dataset({ domain: "otro.gov.co" }),
    dataset({ id: "ijkl-9012", license: "No especificada" }),
    dataset({ id: "mnop-3456", columns: ["id_persona", "estado"] }),
    dataset({ id: "qrst-7890", type: "story" }),
  ]), async () => {});

  expect(candidates).toEqual([]);
  expect(skipped).toBe(4 * opportunityDiscoverySearchTerms.length);
  expect(skippedReasons).toEqual({
    non_allowlisted_domain: opportunityDiscoverySearchTerms.length,
    license_unverified: opportunityDiscoverySearchTerms.length,
    possible_personal_data: opportunityDiscoverySearchTerms.length,
    not_a_dataset: opportunityDiscoverySearchTerms.length,
  });
  expect(metadataSkippedReasonsByCategory.education).toEqual({
    non_allowlisted_domain: opportunityDiscoverySearchCategories.education.length,
    license_unverified: opportunityDiscoverySearchCategories.education.length,
    possible_personal_data: opportunityDiscoverySearchCategories.education.length,
    not_a_dataset: opportunityDiscoverySearchCategories.education.length,
  });
});

it("omite datasets cuyos campos indican nombres o atributos personales", async () => {
  const { candidates, skipped } = await discoverOpportunitySourceCandidates(async () => response([
    dataset({ id: "uvwx-1234", columns: ["nombre_ganador", "a_o"] }),
    dataset({ id: "yzab-5678", columns: ["año", "género", "edad"] }),
  ]), async () => {});

  expect(candidates).toEqual([]);
  expect(skipped).toBe(2 * opportunityDiscoverySearchTerms.length);
});

it("keeps program metadata for protected populations but still filters sensitive schema fields", async () => {
  const { candidates, skipped, skippedReasons } = await discoverOpportunitySourceCandidates(
    async () => response([
      dataset({
        id: "uvwx-1234",
        name: "Programa de apoyo para personas con discapacidad",
        attribution: "Secretaría de Inclusión",
      }),
      dataset({
        id: "yzab-5678",
        name: "Apoyo municipal para víctimas",
        attribution: "Alcaldía",
        columns: ["programa", "edad"],
      }),
      dataset({
        id: "cdef-1122",
        name: "Apoyo para personas mayores",
        attribution: "Secretaría de Inclusión",
        columns: ["nombre_beneficiario"],
      }),
    ]),
    async () => {},
  );

  expect(candidates.map(({ id }) => id)).toEqual(["uvwx-1234"]);
  expect(skipped).toBe(2 * opportunityDiscoverySearchTerms.length);
  expect(skippedReasons).toEqual({
    possible_personal_data: 2 * opportunityDiscoverySearchTerms.length,
  });
});

it("no envía atribuciones que no identifican una entidad institucional", async () => {
  const { candidates } = await discoverOpportunitySourceCandidates(async () =>
    response([dataset({ attribution: "Andrea Torres" })]), async () => {});

  expect(candidates[0]?.attribution).toBeNull();
  expect(candidates[0]?.evidenceText).not.toContain("Andrea Torres");
});

it("falla explícitamente en respuestas HTTP o tipos de contenido inesperados", async () => {
  await expect(discoverOpportunitySourceCandidates(
    async () => response([], 429),
    async () => {},
  )).rejects.toThrow("HTTP 429");
  await expect(discoverOpportunitySourceCandidates(
    async () => response([], 200, "text/html"),
    async () => {},
  )).rejects.toThrow("Tipo de contenido no admitido");
});

it.each([401, 403, 429])("clasifica HTTP %s de Socrata como bloqueo y no reintenta", async (status) => {
  let requests = 0;
  await expect(discoverOpportunitySourceCandidates(async () => {
    requests += 1;
    return response([], status);
  }, async () => {})).rejects.toMatchObject({
    name: "OpportunityDiscoverySourceError",
    errorCode: `SOCRATA_HTTP_${status}`,
    blockedQuota: true,
    sourceObservations: [{
      sourceId: "datos-gov-co-catalog",
      checked: 1,
      pagesExtracted: 0,
      candidatesFound: 0,
      errorCode: `SOCRATA_HTTP_${status}`,
    }],
  });
  expect(requests).toBe(1);
});

it("reutiliza ETag y Last-Modified para el catálogo oficial y no vuelve a parsear un 304", async () => {
  const requested: Array<{ url: URL; headers: Headers }> = [];
  const reads: string[] = [];
  const writes: Array<{ key: string; etag: string | null; lastModified: string | null }> = [];
  const { candidates } = await discoverOpportunitySourceCandidates(async (input, init) => {
    const url = new URL(String(input));
    const headers = new Headers(init?.headers);
    requested.push({ url, headers });
    if (url.searchParams.get("q") === "convocatoria") {
      return new Response(null, { status: 304, headers: { etag: '"cached-v1"' } });
    }
    return new Response(JSON.stringify({ results: [] }), {
      headers: { "content-type": "application/json", etag: '"fresh-v2"', "last-modified": "Mon, 07 Dec 2026 12:00:00 GMT" },
    });
  }, async () => {}, {
    read: async (key) => {
      reads.push(key);
      return key === "convocatoria" ? { etag: '"cached-v1"', lastModified: "Mon, 30 Nov 2026 12:00:00 GMT" } : null;
    },
    write: async (key, etag, lastModified) => { writes.push({ key, etag, lastModified }); },
  });

  expect(candidates).toEqual([]);
  expect(reads).toHaveLength(7);
  expect(requested[0].headers.get("if-none-match")).toBe('"cached-v1"');
  expect(requested[0].headers.get("if-modified-since")).toBe("Mon, 30 Nov 2026 12:00:00 GMT");
  expect(requested[0].headers.get("user-agent")).toContain("DetectorSubsidios");
  expect(writes).toHaveLength(6);
  expect(requested.slice(7).every(({ headers }) => !headers.has("if-none-match"))).toBe(true);
  expect(writes[0]).toMatchObject({ etag: '"fresh-v2"', lastModified: "Mon, 07 Dec 2026 12:00:00 GMT" });
});
