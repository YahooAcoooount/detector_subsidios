export type DiscoverySourceKind =
  | "official_html"
  | "socrata_catalog"
  | "public_api"
  | "rss"
  | "atom"
  | "sitemap";

export type DiscoveryPermissionStatus =
  | "open_data_license"
  | "facts_and_citations_only"
  | "permission_required";

export type DiscoveryRegistryEntry = {
  id: string;
  name: string;
  institution: string;
  sourceKind: DiscoverySourceKind;
  url: string;
  enabled: boolean;
  permissionStatus: DiscoveryPermissionStatus;
  accessPolicy: string;
  categories: readonly string[];
};

export type DiscoverySourceObservation = {
  sourceId: string;
  checked: number;
  pagesExtracted: number;
  candidatesFound: number;
  errorCode: string | null;
};

export type DiscoverySourceHealth = DiscoverySourceObservation & {
  name: string;
  institution: string;
  status: "healthy" | "failed" | "not_checked" | "authorization_required" | "historical_only" | "disabled";
  nextAction: string;
};

export const discoverySourceRegistry: readonly DiscoveryRegistryEntry[] = [
  {
    id: "datos-gov-co-catalog",
    name: "Catálogo de datos abiertos",
    institution: "Datos.gov.co",
    sourceKind: "socrata_catalog",
    url: "https://api.us.socrata.com/api/catalog/v1",
    enabled: true,
    permissionStatus: "open_data_license",
    accessPolicy: "Metadata only; each dataset must independently declare an accepted open license.",
    categories: [
      "grants",
      "scholarships",
      "student-support",
      "university-discounts",
      "cooperative-aid",
      "household-transfers",
      "housing",
      "entrepreneurship",
      "municipal-aid",
      "rural-agriculture",
      "household-support",
      "disability",
      "older-adults",
      "victims",
      "youth",
      "essential-services",
      "food-security",
      "employment-training",
    ],
  },
  {
    id: "datos-gov-co-suit-api",
    name: "Histórico de trámites SUIT",
    institution: "Función Pública",
    sourceKind: "public_api",
    url: "https://www.datos.gov.co/resource/dd24-8p6w.json?$limit=1",
    enabled: false,
    permissionStatus: "open_data_license",
    accessPolicy: "Licensed API, but historical procedure records are not benefit opportunities.",
    categories: [],
  },
  {
    id: "datos-gov-co-housing-assignment-api",
    name: "Subsidios de vivienda asignados",
    institution: "Ministerio de Vivienda",
    sourceKind: "public_api",
    url: "https://www.datos.gov.co/resource/h2yr-zfb2.json?$limit=1",
    enabled: false,
    permissionStatus: "open_data_license",
    accessPolicy: "Licensed historical assignments only; never interpret rows as an open call.",
    categories: [],
  },
  {
    id: "renta-ciudadana",
    name: "Renta Ciudadana",
    institution: "Prosperidad Social",
    sourceKind: "official_html",
    url: "https://prosperidadsocial.gov.co/sgpp/transferencias/renta-ciudadana/",
    enabled: true,
    permissionStatus: "facts_and_citations_only",
    accessPolicy: "Robots check, bounded text and short evidence quotes; reuse license is not presumed.",
    categories: ["household-transfers", "vulnerability-support"],
  },
  {
    id: "renta-joven",
    name: "Renta Joven",
    institution: "Prosperidad Social",
    sourceKind: "official_html",
    url: "https://prosperidadsocial.gov.co/sgpp/transferencias/renta-joven/",
    enabled: true,
    permissionStatus: "facts_and_citations_only",
    accessPolicy: "Robots check, bounded text and short evidence quotes; reuse license is not presumed.",
    categories: ["scholarships", "household-transfers"],
  },
  {
    id: "cooprudea-credito-educativo",
    name: "Crédito Educativo Cooprudea",
    institution: "Cooprudea",
    sourceKind: "official_html",
    url: "https://cooprudea.coop/creditos/consumo-educativo/",
    enabled: true,
    permissionStatus: "facts_and_citations_only",
    accessPolicy: "Robots check and Crawl-delay; bounded text and short evidence quotes; no license presumed.",
    categories: ["university-fees", "cooperative-credit"],
  },
  {
    id: "icetex-scholarships",
    name: "Becas vigentes",
    institution: "ICETEX",
    sourceKind: "official_html",
    url: "https://web.icetex.gov.co/becas/becas-para-estudios-en-el-exterior/becas-vigentes",
    enabled: false,
    permissionStatus: "permission_required",
    accessPolicy: "Manual inventory only; automated extraction and reuse permission is unverified.",
    categories: ["scholarships", "university-discounts"],
  },
  {
    id: "sapiencia-rss",
    name: "Feed institucional",
    institution: "Sapiencia",
    sourceKind: "rss",
    url: "https://sapiencia.gov.co/feed/",
    enabled: false,
    permissionStatus: "permission_required",
    accessPolicy: "RSS is a manual lead only; automated extraction and reuse permission is unverified.",
    categories: ["scholarships", "university-fees", "municipal-aid"],
  },
  {
    id: "sapiencia-sitemap",
    name: "Sitemap de páginas y convocatorias",
    institution: "Sapiencia",
    sourceKind: "sitemap",
    url: "https://sapiencia.gov.co/sitemap_index.xml",
    enabled: false,
    permissionStatus: "permission_required",
    accessPolicy: "Sitemap dates are editorial metadata; automated extraction permission is unverified.",
    categories: ["scholarships", "university-fees", "municipal-aid"],
  },
  {
    id: "iu-digital-antioquia-scholarships",
    name: "Becas de IU Digital de Antioquia",
    institution: "Institución Universitaria Digital de Antioquia",
    sourceKind: "socrata_catalog",
    url: "https://www.datos.gov.co/d/3r5r-5zqf",
    enabled: false,
    permissionStatus: "permission_required",
    accessPolicy: "Historical awards without a declared license or current application windows.",
    categories: ["scholarships", "university-fees"],
  },
  {
    id: "antioquia-education",
    name: "Secretaría de Educación",
    institution: "Gobernación de Antioquia",
    sourceKind: "official_html",
    url: "https://www.antioquia.gov.co/index.php/secretaria-educacion",
    enabled: false,
    permissionStatus: "permission_required",
    accessPolicy: "Official lead only; automated reuse terms and a monitored listing are unverified.",
    categories: ["scholarships", "municipal-aid"],
  },
  {
    id: "ant-rural-support",
    name: "Noticias de apoyo rural",
    institution: "Agencia Nacional de Tierras",
    sourceKind: "official_html",
    url: "https://www.ant.gov.co/prensa/noticias",
    enabled: false,
    permissionStatus: "permission_required",
    accessPolicy: "Manual inventory only; automated extraction and reuse permission is unverified.",
    categories: ["grants", "entrepreneurship", "household-transfers"],
  },
  {
    id: "finagro-circulars",
    name: "Circulares de FINAGRO",
    institution: "FINAGRO",
    sourceKind: "official_html",
    url: "https://www.finagro.com.co/transparencia-acceso-informacion-publica/normativa/circulares",
    enabled: false,
    permissionStatus: "permission_required",
    accessPolicy: "Manual inventory only; automated extraction and reuse permission is unverified.",
    categories: ["cooperative-aid", "entrepreneurship"],
  },
  {
    id: "minvivienda-mi-casa-ya",
    name: "Mi Casa Ya",
    institution: "Ministerio de Vivienda",
    sourceKind: "official_html",
    url: "https://ventanilla.minvivienda.gov.co/es/programa/mi-casa-ya",
    enabled: false,
    permissionStatus: "permission_required",
    accessPolicy: "Official information is dated and terms for automated reuse are unverified.",
    categories: ["housing"],
  },
  {
    id: "meta-mi-casa-segura",
    name: "Mi Casa Segura",
    institution: "Gobernación del Meta",
    sourceKind: "official_html",
    url: "https://vivienda.meta.gov.co/",
    enabled: false,
    permissionStatus: "permission_required",
    accessPolicy: "Official portal lead only; current application operation and automated reuse are unverified.",
    categories: ["housing", "municipal-aid"],
  },
] as const;

export const enabledDiscoverySources = discoverySourceRegistry.filter(
  (source) => source.enabled && source.permissionStatus !== "permission_required",
);

export const discoverySourceRegistrySummary = {
  total: discoverySourceRegistry.length,
  enabled: enabledDiscoverySources.length,
  permissionRequired: discoverySourceRegistry.filter(
    (source) => source.permissionStatus === "permission_required",
  ).length,
};

export function buildDiscoverySourceHealth(
  observations: readonly DiscoverySourceObservation[],
): DiscoverySourceHealth[] {
  const observationBySource = new Map(observations.map((observation) => [
    observation.sourceId,
    observation,
  ]));

  return discoverySourceRegistry.map((source) => {
    const observation = observationBySource.get(source.id);
    const status: DiscoverySourceHealth["status"] = source.permissionStatus === "permission_required"
      ? "authorization_required"
      : !source.enabled
        ? source.categories.length === 0
          ? "historical_only"
          : "disabled"
        : !observation
          ? "not_checked"
          : observation.errorCode
            ? "failed"
            : "healthy";

    return {
      sourceId: source.id,
      name: source.name,
      institution: source.institution,
      checked: observation?.checked ?? 0,
      pagesExtracted: observation?.pagesExtracted ?? 0,
      candidatesFound: observation?.candidatesFound ?? 0,
      errorCode: observation?.errorCode ?? null,
      status,
      nextAction: status === "authorization_required"
        ? source.accessPolicy
        : status === "historical_only"
          ? source.accessPolicy
          : status === "failed"
            ? "Revisar el código de error y recuperar la fuente antes de volver a clasificar candidatos."
            : status === "not_checked"
              ? "Confirmar que la fuente esté incluida en la corrida programada."
              : status === "healthy"
                ? "Revisar los candidatos encontrados; ninguno se publica automáticamente."
                : source.accessPolicy,
    };
  });
}
