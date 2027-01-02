import { z } from "zod";
import {
  enabledDiscoverySources,
  type DiscoveryPermissionStatus,
  type DiscoverySourceKind,
} from "./discovery-source-registry";
import type { DiscoverySourceObservation } from "./discovery-source-registry";

export const opportunityDiscoverySearchCategories = {
  general: [
    "convocatoria",
    "subsidio",
    "apoyo económico",
    "estímulos culturales",
  ],
  education: [
    "becas",
    "formación gratuita",
    "crédito educativo",
    "auxilios educativos",
    "apoyo estudiantil",
    "becas universitarias",
    "auxilios universitarios",
    "descuentos matrícula",
    "apoyo educativo",
    "beca alimentación transporte",
    "formación técnica",
    "transporte escolar",
    "transporte estudiantes",
  ],
  student_support: [
    "bienestar universitario",
    "apoyo permanencia estudiantil",
  ],
  cooperative_finance: [
    "crédito cooperativo",
  ],
  cooperative_aid: [
    "auxilio cooperativa",
    "auxilio educativo cooperativa",
    "fondo de solidaridad cooperativa",
  ],
  household_support: [
    "transferencia hogares",
    "transferencias monetarias hogares",
    "apoyo familias vulnerables",
    "apoyo madres cabeza hogar",
    "apoyo madres comunitarias",
    "seguridad alimentaria",
    "alimentación escolar",
  ],
  housing: [
    "subsidio de vivienda",
    "subsidio arrendamiento",
    "mejoramiento vivienda",
    "mejoramiento vivienda municipal",
    "subsidio mejoramiento vivienda",
  ],
  entrepreneurship: [
    "cofinanciación productiva",
    "capital semilla",
    "capital semilla emprendimiento",
    "capital semilla para emprendimiento",
    "fondo emprender",
    "apoyo emprendimiento",
    "emprendimiento mujeres",
  ],
  rural_agriculture: [
    "incentivo a la capitalización",
    "alivio financiero agropecuario",
    "incentivo rural",
    "apoyo rural campesinos",
  ],
  municipal_regional: [
    "programa municipal ayudas",
    "subsidio alcaldía",
    "apoyo económico municipal",
  ],
  disability: [
    "ayuda discapacidad",
  ],
  older_adults: [
    "apoyo adulto mayor",
  ],
  victims: [
    "apoyo víctimas conflicto",
  ],
  youth: [
    "apoyo jóvenes vulnerables",
  ],
  essential_services: [
    "subsidio servicios públicos",
  ],
} as const;

const cachedSearchTerms = [
  "convocatoria",
  "becas",
  "subsidio",
  "apoyo económico",
  "capital semilla",
  "estímulos culturales",
  "formación gratuita",
] as const;
const searchTermCategories = new Map<string, string[]>();
for (const [category, terms] of Object.entries(opportunityDiscoverySearchCategories)) {
  for (const term of terms) {
    searchTermCategories.set(term, [...(searchTermCategories.get(term) ?? []), category]);
  }
}

const cachedSearchTermSet = new Set<string>(cachedSearchTerms);
export const opportunityDiscoverySearchTerms = [
  ...cachedSearchTerms,
  ...new Set(Object.values(opportunityDiscoverySearchCategories).flat().filter(
    (term) => !cachedSearchTermSet.has(term),
  )),
] as string[];
const pageSize = 5;
const maxResponseBytes = 512 * 1024;
const maxValidatorLength = 512;
const sensitiveField = /persona|beneficiari|c[eé]dula|documento|nombre|apellid|ganador|ganadora|postulante|seleccionad|correo|email|tel[eé]fono|direcci[oó]n|fecha.{0,12}nacimiento|id.{0,8}usuario|g[eé]nero|edad|grupo.{0,8}[eé]tnico|discapacidad|v[ií]ctima/i;
const sensitiveMetadata = /beneficiari|c[eé]dula|documento|nombre|apellid|ganador|ganadora|postulante|seleccionad|correo|email|tel[eé]fono|direcci[oó]n|fecha.{0,12}nacimiento|id.{0,8}usuario/i;
const institutionalAttribution = /\b(entidad|ministerio|secretar[ií]a|instituto|departamento|alcald[ií]a|gobernaci[oó]n|unidad|agencia|fondo|universidad|sena|icetex|dane|funci[oó]n p[uú]blica)\b/i;

const searchResponseSchema = z.object({
  results: z.array(z.object({
    resource: z.object({
      id: z.string().regex(/^[a-z0-9]{4}-[a-z0-9]{4}$/),
      name: z.string().min(1).max(300),
      type: z.string(),
      attribution: z.string().nullable().optional(),
      columns_name: z.array(z.string()).max(500).optional(),
      columns_description: z.array(z.string()).max(500).optional(),
    }).passthrough(),
    metadata: z.object({
      domain: z.string(),
      license: z.string().optional(),
    }).passthrough(),
  }).passthrough()).max(pageSize),
}).passthrough();

export type OpportunitySourceCandidate = {
  id: string;
  name: string;
  attribution: string | null;
  license: "CC BY-SA 4.0" | "CC BY 4.0" | "CC0 1.0" | "No se presume licencia";
  url: string;
  evidenceText: string;
  retrievedAt: string;
  sourceKind: DiscoverySourceKind;
  permissionStatus: DiscoveryPermissionStatus;
  reviewStatus: "metadata-only-human-review-required" | "official-page-human-review-required";
};

export type OpportunityDiscoverySearchCache = {
  read: (searchKey: string) => Promise<{ etag: string | null; lastModified: string | null } | null>;
  write: (searchKey: string, etag: string | null, lastModified: string | null) => Promise<void>;
};

export class OpportunityDiscoverySourceError extends Error {
  readonly errorCode: string;
  readonly blockedQuota: boolean;
  sourceObservations: DiscoverySourceObservation[];

  constructor(
    status: number | "timeout" | "network",
    observation: Omit<DiscoverySourceObservation, "errorCode">,
  ) {
    const errorCode = status === "timeout"
      ? "SOCRATA_TIMEOUT"
      : status === "network"
        ? "SOCRATA_REQUEST_FAILED"
        : `SOCRATA_HTTP_${status}`;
    super(status === "timeout"
      ? "La consulta al catálogo Socrata agotó el tiempo de espera."
      : status === "network"
        ? "La consulta al catálogo Socrata no pudo completarse."
        : `El catálogo Socrata respondió HTTP ${status}.`);
    this.name = "OpportunityDiscoverySourceError";
    this.errorCode = errorCode;
    this.blockedQuota = status === 401 || status === 403 || status === 429;
    this.sourceObservations = [{ ...observation, errorCode }];
  }
}

function responseValidator(response: Response, header: string) {
  const value = response.headers.get(header)?.trim();
  return value && value.length <= maxValidatorLength && !/[\r\n]/.test(value) ? value : null;
}

function recognizedLicense(value: string | undefined): OpportunitySourceCandidate["license"] | null {
  if (!value) return null;
  if (/creative commons attribution\s*\|\s*share alike 4\.0 international/i.test(value)) return "CC BY-SA 4.0";
  if (/creative commons attribution 4\.0 international/i.test(value)) return "CC BY 4.0";
  if (/public domain dedication.*cc0|cc0 1\.0/i.test(value)) return "CC0 1.0";
  return null;
}

function containsSensitiveFields(names: string[], descriptions: string[]) {
  return [...names, ...descriptions].some((field) => sensitiveField.test(field));
}

async function readJsonBody(response: Response) {
  const contentLength = response.headers.get("content-length");
  if (contentLength && Number(contentLength) > maxResponseBytes) {
    await response.body?.cancel();
    throw new Error("La respuesta del catálogo Socrata supera el tamaño máximo permitido.");
  }
  if (!response.body) throw new Error("El catálogo Socrata respondió sin contenido.");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxResponseBytes) {
      await reader.cancel();
      throw new Error("La respuesta del catálogo Socrata supera el tamaño máximo permitido.");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown;
}

export async function discoverOpportunitySourceCandidates(
  request: typeof fetch = fetch,
  wait: (milliseconds: number) => Promise<void> = (milliseconds) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds)),
  cache?: OpportunityDiscoverySearchCache,
) {
  const catalogSource = enabledDiscoverySources.find(
    (source) => source.id === "datos-gov-co-catalog" && source.sourceKind === "socrata_catalog",
  );
  if (!catalogSource) throw new Error("El catálogo Socrata no está habilitado en el registro de fuentes.");
  const candidates = new Map<string, OpportunitySourceCandidate>();
  const candidateCategories = new Map<string, Set<string>>();
  let skipped = 0;
  const skippedReasons: Record<string, number> = {};
  let pagesExtracted = 0;
  const metadataSearchesByCategory: Record<string, number> = {};
  const metadataSkippedReasonsByCategory: Record<string, Record<string, number>> = {};

  const skip = (reason: string, categories: string[]) => {
    skipped += 1;
    skippedReasons[reason] = (skippedReasons[reason] ?? 0) + 1;
    for (const category of categories) {
      metadataSkippedReasonsByCategory[category] ??= {};
      metadataSkippedReasonsByCategory[category][reason] =
        (metadataSkippedReasonsByCategory[category][reason] ?? 0) + 1;
    }
  };

  for (let index = 0; index < opportunityDiscoverySearchTerms.length; index += 1) {
    if (index > 0) await wait(1_000);
    const term = opportunityDiscoverySearchTerms[index];
    const categories = searchTermCategories.get(term) ?? ["general"];
    for (const category of categories) {
      metadataSearchesByCategory[category] = (metadataSearchesByCategory[category] ?? 0) + 1;
    }
    // La restricción de la tabla de validadores cubre las siete consultas originales.
    const termCache = index < cachedSearchTerms.length ? cache : undefined;
    const url = new URL(catalogSource.url);
    url.search = new URLSearchParams({
      search_context: "datos.gov.co",
      q: term,
      limit: String(pageSize),
    }).toString();
    const previous = await termCache?.read(term);
    const headers = new Headers({
      accept: "application/json",
      "cache-control": "max-age=3600",
      "user-agent": "DetectorSubsidios/0.1 (+https://github.com/YahooAcoooount/detector_subsidios)",
    });
    if (previous?.etag) headers.set("if-none-match", previous.etag);
    if (previous?.lastModified) headers.set("if-modified-since", previous.lastModified);
    let response: Response;
    try {
      response = await request(url, {
        headers,
        redirect: "error",
        signal: AbortSignal.timeout(10_000),
      });
    } catch (error) {
      throw new OpportunityDiscoverySourceError(
        error instanceof DOMException && error.name === "TimeoutError" ? "timeout" : "network",
        {
          sourceId: catalogSource.id,
          checked: index + 1,
          pagesExtracted,
          candidatesFound: candidates.size,
        },
      );
    }
    if (response.status === 304) {
      await response.body?.cancel();
      if (!previous?.etag && !previous?.lastModified) {
        throw new Error("El catálogo Socrata devolvió 304 sin un validador guardado.");
      }
      continue;
    }
    if (!response.ok) {
      await response.body?.cancel();
      throw new OpportunityDiscoverySourceError(response.status, {
        sourceId: catalogSource.id,
        checked: index + 1,
        pagesExtracted,
        candidatesFound: candidates.size,
      });
    }
    const contentType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    if (contentType !== "application/json") {
      await response.body?.cancel();
      throw new Error(`Tipo de contenido no admitido en el catálogo Socrata: ${contentType ?? "desconocido"}.`);
    }

    const results = searchResponseSchema.parse(await readJsonBody(response)).results;
    pagesExtracted += 1;
    await termCache?.write(
      term,
      responseValidator(response, "etag") ?? previous?.etag ?? null,
      responseValidator(response, "last-modified") ?? previous?.lastModified ?? null,
    );
    for (const { resource, metadata } of results) {
      const license = recognizedLicense(metadata.license);
      if (metadata.domain !== "www.datos.gov.co") {
        skip("non_allowlisted_domain", categories);
        continue;
      }
      if (resource.type !== "dataset") {
        skip("not_a_dataset", categories);
        continue;
      }
      if (!license) {
        skip("license_unverified", categories);
        continue;
      }
      if (
        containsSensitiveFields(resource.columns_name ?? [], resource.columns_description ?? [])
        || sensitiveMetadata.test(resource.name)
        || sensitiveMetadata.test(resource.attribution ?? "")
      ) {
        skip("possible_personal_data", categories);
        continue;
      }
      const rawAttribution = resource.attribution?.slice(0, 120) ?? null;
      const attribution = rawAttribution && institutionalAttribution.test(rawAttribution)
        ? rawAttribution
        : null;
      const evidenceText = [
        `Título: ${resource.name.slice(0, 180)}`,
        attribution ? `Entidad atribuida: ${attribution}` : null,
        `Licencia: ${license}`,
      ].filter((line): line is string => line !== null).join("\n");
      candidates.set(resource.id, {
        id: resource.id,
        name: resource.name,
        attribution,
        license,
        url: `https://www.datos.gov.co/d/${resource.id}`,
        evidenceText,
        retrievedAt: new Date().toISOString(),
        sourceKind: catalogSource.sourceKind,
        permissionStatus: catalogSource.permissionStatus,
        reviewStatus: "metadata-only-human-review-required",
      });
      const matchedCategories = candidateCategories.get(resource.id) ?? new Set<string>();
      for (const category of categories) matchedCategories.add(category);
      candidateCategories.set(resource.id, matchedCategories);
    }
  }

  const metadataCandidatesByCategory: Record<string, number> = {};
  for (const categories of candidateCategories.values()) {
    for (const category of categories) {
      metadataCandidatesByCategory[category] = (metadataCandidatesByCategory[category] ?? 0) + 1;
    }
  }

  return {
    candidates: [...candidates.values()],
    skipped,
    skippedReasons,
    searches: opportunityDiscoverySearchTerms.length,
    sourcesChecked: opportunityDiscoverySearchTerms.length,
    pagesExtracted,
    metadataSearchesByCategory,
    metadataCandidatesByCategory,
    metadataSkippedReasonsByCategory,
    sourceObservation: {
      sourceId: catalogSource.id,
      checked: opportunityDiscoverySearchTerms.length,
      pagesExtracted,
      candidatesFound: candidates.size,
      errorCode: null,
    },
  };
}
