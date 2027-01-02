import { icetexChinaEdition } from "./icetex-china";

export type OfficialPageReviewCandidate = {
  candidateId: string;
  canonicalProgramId: string;
  editionId: string | null;
  catalogueMatch: { programId: string; edition: string } | null;
  title: string;
  entity: string;
  category: "education" | "housing" | "household-support" | "cooperative-support" | "older-adults";
  candidateClass: "subsidy" | "direct_benefit" | "generic_service" | "news" | "award" | "unclear";
  programMode: "evergreen_entitlement" | "time_limited_call" | "payment_cycle" | "informational" | "unknown";
  applicationStatus: "source_reported_open" | "source_reported_closed" | "unknown";
  benefitType: "transfer" | "subsidy" | "credit" | "cooperative_credit" | "forgivable_credit" | "scholarship" | "free_training" | "grant" | "other";
  benefitSummary: string;
  geography: string | null;
  sourceDate: string | null;
  observedOn: string;
  retrievedAt: string;
  eligibilitySummary: string | null;
  opensOn: string | null;
  closesAt: string | null;
  applicationUrl: string | null;
  sharedCapacityGroup: string | null;
  reviewReason: string;
  evidence: readonly string[];
  sourceUrl: string;
};

export const officialPageReviewCandidates: readonly OfficialPageReviewCandidate[] = [
  {
    candidateId: "prosperidad-social-renta-ciudadana-evergreen",
    canonicalProgramId: "prosperidad-social:renta-ciudadana",
    editionId: null,
    catalogueMatch: null,
    title: "Renta Ciudadana",
    entity: "Prosperidad Social",
    category: "household-support",
    candidateClass: "direct_benefit",
    programMode: "evergreen_entitlement",
    applicationStatus: "unknown",
    benefitType: "transfer",
    benefitSummary: "Transferencias monetarias condicionadas y no condicionadas para hogares focalizados.",
    geography: "Colombia; alcance nacional.",
    sourceDate: null,
    observedOn: "2027-01-01",
    retrievedAt: "2027-01-01",
    eligibilitySummary: "Hogares en pobreza extrema, pobreza o vulnerabilidad socioeconómica, con prioridad para hogares con personas con discapacidad o niñas, niños y adolescentes.",
    opensOn: null,
    closesAt: null,
    applicationUrl: null,
    sharedCapacityGroup: null,
    reviewReason: "La ficha describe el programa y las líneas de intervención; la última resolución visible corresponde al quinto ciclo operativo de 2026 y no acredita una inscripción abierta para 2027.",
    evidence: [
      "mediante la entrega de ayudas económicas, conocidas como Transferencias Monetarias Condicionadas y No Condicionadas.",
      "Actualmente, están en ejecución las líneas de intervención Valoración del Cuidado y Colombia sin Hambre.",
      "Renta Ciudadana está dirigido a hogares en situación de pobreza extrema, pobreza y vulnerabilidad socioeconómica.",
      "10 de noviembre de 2026",
      "quinta entrega de transferencias de la Línea de Intervención Valoración del Cuidado.",
    ],
    sourceUrl: "https://prosperidadsocial.gov.co/sgpp/transferencias/renta-ciudadana/",
  },
  {
    candidateId: "prosperidad-social-renta-joven-evergreen",
    canonicalProgramId: "prosperidad-social:renta-joven",
    editionId: null,
    catalogueMatch: null,
    title: "Renta Joven",
    entity: "Prosperidad Social",
    category: "education",
    candidateClass: "direct_benefit",
    programMode: "evergreen_entitlement",
    applicationStatus: "unknown",
    benefitType: "transfer",
    benefitSummary: "Transferencias monetarias condicionadas para acceso, permanencia y graduación en educación superior o formación complementaria.",
    geography: "Colombia; alcance nacional.",
    sourceDate: null,
    observedOn: "2027-01-01",
    retrievedAt: "2027-01-01",
    eligibilitySummary: "La página indica edad de 14 a 28 años, título de bachiller, focalización socioeconómica o censal y matrícula en educación superior o formación complementaria; requiere revisar las demás condiciones oficiales.",
    opensOn: null,
    closesAt: null,
    applicationUrl: null,
    sharedCapacityGroup: null,
    reviewReason: "La página publica requisitos y dice que las nuevas inscripciones se anunciarán por canales oficiales; no indica una ventana actual.",
    evidence: [
      "Este programa fomenta el acceso, permanencia y graduación de la educación superior y formación complementaria mediante la entrega de transferencias monetarias condicionadas",
      "Renta Joven comienza a operar en 2024 y estará integrado al sistema de transferencias establecido por el Plan Nacional de Desarrollo Colombia Potencia Mundial de la Vida.",
      "Tener entre 14 y 28 años.",
      "Estar incluido en una de las siguientes bases de focalización:",
      "Estar matriculado en un proceso de formación complementaria o educación superior en los niveles técnico, tecnólogo o universitario (pregrado)",
      "Los procesos de inscripción e ingreso al Programa son TOTALMENTE GRATUITOS y serán publicados por los canales oficiales de Prosperidad Social.",
    ],
    sourceUrl: "https://prosperidadsocial.gov.co/sgpp/transferencias/renta-joven/",
  },
  {
    candidateId: "prosperidad-social-colombia-mayor-evergreen",
    canonicalProgramId: "prosperidad-social:colombia-mayor",
    editionId: null,
    catalogueMatch: null,
    title: "Colombia Mayor",
    entity: "Prosperidad Social",
    category: "older-adults",
    candidateClass: "direct_benefit",
    programMode: "evergreen_entitlement",
    applicationStatus: "unknown",
    benefitType: "subsidy",
    benefitSummary: "Subsidio monetario para personas mayores; la ficha oficial reporta $80.000 para menores de 80 años, $225.000 para mayores de 80 y $130.000 en Bogotá para menores de 80, sin fecha de vigencia identificada.",
    geography: "Colombia; asignación de cupos por municipio. Bogotá publica un valor distinto para menores de 80 años.",
    sourceDate: null,
    observedOn: "2027-01-02",
    retrievedAt: "2027-01-02",
    eligibilitySummary: "La página indica ciudadanía colombiana, residencia nacional durante 10 años, edad mínima tres años menor a la de pensión (reportada allí como 54 años para mujeres y 59 para hombres) y condiciones de ingresos/SISBÉN IV; confirmar vigencia de estos criterios.",
    opensOn: null,
    closesAt: null,
    applicationUrl: null,
    sharedCapacityGroup: null,
    reviewReason: "La página oficial describe inscripción ante la alcaldía y priorización por cupos municipales, pero no publica una fecha de actualización ni una ventana vigente por municipio. Confirmar montos, requisitos, cupos y disponibilidad actuales antes de promover; no se afirma que haya inscripción abierta.",
    evidence: [
      "busca aumentar la protección a los adultos mayores por medio de la entrega de un subsidio económico",
      "Cada beneficiario del programa recibe 80.000 pesos para personas menores de 80 años y 225.000 pesos para mayores de 80 años.",
      "En la ciudad de Bogotá, gracias a un convenio que tenemos con la Alcaldía Mayor los adultos mayores menores de 80 años reciben 130.000 pesos.",
      "La transferencia será mensual y los periodos de pago se informarán mes a mes.",
      "cada municipio tiene un número de cupos establecidos para el programa; en la medida que estos se liberan, la asignación se realiza siguiendo en estricto orden los turnos asignados en cada ciclo.",
    ],
    sourceUrl: "https://prosperidadsocial.gov.co/colombia-mayor/",
  },
  {
    candidateId: "cooprudea-educational-credit-product",
    canonicalProgramId: "cooprudea:credito-educativo",
    editionId: null,
    catalogueMatch: null,
    title: "Crédito Educativo Cooprudea",
    entity: "Cooprudea",
    category: "cooperative-support",
    candidateClass: "direct_benefit",
    programMode: "informational",
    applicationStatus: "unknown",
    benefitType: "cooperative_credit",
    benefitSummary: "Financiación reembolsable de matrícula mediante cupo rotativo de hasta 50 SMMLV a 60 meses o crédito de única vez de hasta 400 SMMLV a 72 meses.",
    geography: "No especificada en la ficha; contempla giros a instituciones educativas y estudios en el exterior.",
    sourceDate: null,
    observedOn: "2027-01-01",
    retrievedAt: "2027-01-01",
    eligibilitySummary: "Financia matrícula propia o de familiares; criterios de aprobación y condiciones personales requieren confirmación con Cooprudea.",
    opensOn: null,
    closesAt: null,
    applicationUrl: null,
    sharedCapacityGroup: null,
    reviewReason: "Es un crédito reembolsable, no un subsidio. La página no publica convocatoria, ventana de postulación ni criterios completos de aprobación.",
    evidence: [
      "Crédito Educativo Cooprudea: financia tu matrícula o la de tu familia",
      "Un cupo que usas por semestres o módulos",
      "Un crédito con tasa fija durante toda la vigencia",
      "Hasta 50 SMMLV",
      "Hasta 400 SMMLV",
      "No cubren gastos de sostenimiento, transporte, materiales, equipos ni otros costos diferentes al valor de la matrícula.",
    ],
    sourceUrl: "https://cooprudea.coop/creditos/consumo-educativo/",
  },
  {
    candidateId: "icetex-japan-mext-japanese-studies-2027",
    canonicalProgramId: "icetex:mext-japanese-studies",
    editionId: "2027",
    catalogueMatch: null,
    title: "ICETEX · Beca MEXT de estudios japoneses de pregrado 2027",
    entity: "ICETEX · Gobierno de Japón (MEXT)",
    category: "education",
    candidateClass: "direct_benefit",
    programMode: "time_limited_call",
    applicationStatus: "source_reported_open",
    benefitType: "scholarship",
    benefitSummary: "La fuente ofrece matrícula cubierta al 100 %, estipendio mensual de ¥117.000 y tiquetes internacionales de ida y regreso.",
    geography: "Estudios presenciales en Japón; dirigido a estudiantes colombianos.",
    sourceDate: null,
    observedOn: "2027-01-01",
    retrievedAt: "2027-01-01",
    eligibilitySummary: "Personas de nacionalidad colombiana, estudiantes activas de pregrado en Colombia en lengua japonesa, estudios sobre Japón o área humanística afín que cumplan las condiciones de edad y académicas publicadas.",
    opensOn: "2026-12-31",
    closesAt: "2027-01-21T17:00:00-05:00",
    applicationUrl: null,
    sharedCapacityGroup: null,
    reviewReason: "ICETEX mostraba el estado «Abierta» y un cierre futuro al consultarse. Falta comprobar el formulario y confirmar requisitos, cobertura y gastos excluidos antes de crear una edición pública.",
    evidence: [
      "Estado de la convocatoria: Abierta",
      "Apertura: 31 de diciembre de 2026",
      "Cierre: 21 de enero de 2027, a las 5:00 p. m. (hora Colombia)",
      "País: Japón",
      "estudiantes activas de pregrado en Colombia",
      "Se cubrirá el 100 % de los costos académicos de la universidad receptora.",
      "117.000 yenes al mes.",
      "becas de ida y regreso (Colombia – Japón – Colombia)",
    ],
    sourceUrl: "https://web.icetex.gov.co/es/-/2027-becas-del-100-programas-presenciales-de-estudios-sobre-japon-dirigidas-a-estudiantes-de-pregrado-mext",
  },
  {
    candidateId: "icetex-hungary-undergraduate-2027-2028",
    canonicalProgramId: "icetex:stipendium-hungaricum-undergraduate",
    editionId: "2027-2028",
    catalogueMatch: null,
    title: "ICETEX · Stipendium Hungaricum de pregrado 2027/2028",
    entity: "ICETEX · Gobierno de Hungría",
    category: "education",
    candidateClass: "direct_benefit",
    programMode: "time_limited_call",
    applicationStatus: "source_reported_open",
    benefitType: "scholarship",
    benefitSummary: "Exención de matrícula y estipendio mensual de 43.700 HUF por 12 meses.",
    geography: "Estudios presenciales en Hungría; dirigido a aspirantes colombianos.",
    sourceDate: null,
    observedOn: "2027-01-01",
    retrievedAt: "2027-01-01",
    eligibilitySummary: "Mayor de 18 años al 31 de agosto de 2027, título de bachiller, mínimo 250 puntos en Saber 11 y nivel de inglés B2, sujeto a los términos completos.",
    opensOn: "2026-12-28",
    closesAt: "2027-01-19T17:00:00-05:00",
    applicationUrl: null,
    sharedCapacityGroup: null,
    reviewReason: "ICETEX mostraba el estado «Abierta» y un cierre futuro. La fuente recomienda preparar documentos durante la indisponibilidad temporal del sitio del oferente; verificar el enlace, los dos formularios y ambos pasos de postulación antes de publicar.",
    evidence: [
      "Estado de la convocatoria: Abierta",
      "Apertura: 28 de diciembre de 2026",
      "Cierre: 19 de enero de 2027, hasta las 05:00 p. m. (hora Colombia)",
      "País: Hungría",
      "mayores de 18 años o cumplir dicha edad al inicio de los estudios, a más tardar el 31 de agosto de 2027.",
      "Exención del pago de la matrícula.",
      "estipendio mensual de 43.700 florines húngaros por 12 meses.",
      "aplicar en la plataforma del Gobierno de Hungría y ante el ICETEX.",
    ],
    sourceUrl: "https://web.icetex.gov.co/es/-/pregrado-diferentes-areas-hungria-2027-2028-application-cycle",
  },
  {
    candidateId: "icetex-china-masters-2027",
    canonicalProgramId: "icetex:csc-china-masters",
    editionId: "2027-2028",
    catalogueMatch: { programId: "icetex-beca-maestria-china", edition: icetexChinaEdition },
    title: "ICETEX · Beca de maestría en China 2027",
    entity: "ICETEX · Gobierno de China (CSC)",
    category: "education",
    candidateClass: "direct_benefit",
    programMode: "time_limited_call",
    applicationStatus: "source_reported_open",
    benefitType: "scholarship",
    benefitSummary: "La convocatoria anuncia matrícula, alojamiento y seguro médico integral cubiertos, más estipendio de ¥3.000 mensuales; comparte un total de 30 becas con doctorado.",
    geography: "Estudios presenciales en China; dirigido a profesionales colombianos.",
    sourceDate: null,
    observedOn: "2027-01-01",
    retrievedAt: "2027-01-01",
    eligibilitySummary: "Ciudadanía colombiana, título profesional de pregrado, edad entre 20 y 34 años al cierre, promedio ponderado mínimo de 3,8/5 y dominio del idioma requerido por el programa.",
    opensOn: "2026-11-18",
    closesAt: "2027-01-22T13:00:00-05:00",
    applicationUrl: null,
    sharedCapacityGroup: "icetex-csc-china-2027-2028",
    reviewReason: "ICETEX mostraba el estado «Abierta» y un cierre futuro. La postulación requiere tanto CSC como ICETEX; no se comprobó el funcionamiento de ambos formularios. Los 30 cupos publicados son compartidos con doctorado.",
    evidence: [
      "Estado de la convocatoria: Abierta",
      "Apertura: 18 de noviembre de 2026",
      "Cierre: 22 de enero de 2027, hasta la 01:00 p. m. (hora Colombia)",
      "País: República Popular de China",
      "ciudadanos colombianos interesados en realizar estudios de maestría",
      "cubren la totalidad de la matrícula, el alojamiento, un estipendio mensual y el seguro médico integral.",
      "¥3.000 yuanes chinos.",
      "otorgado treinta (30) becas para programas de maestrías y doctorados",
      "tanto en la plataforma del Consejo de Becas de China (CSC), como en la plataforma establecida por el ICETEX.",
    ],
    sourceUrl: "https://web.icetex.gov.co/es/-/maestrias-presenciales-china-2027",
  },
  {
    candidateId: "icetex-china-doctorate-2027",
    canonicalProgramId: "icetex:csc-china-doctorate",
    editionId: "2027-2028",
    catalogueMatch: { programId: "icetex-beca-doctorado-china", edition: icetexChinaEdition },
    title: "ICETEX · Beca de doctorado en China 2027",
    entity: "ICETEX · Gobierno de China (CSC)",
    category: "education",
    candidateClass: "direct_benefit",
    programMode: "time_limited_call",
    applicationStatus: "source_reported_open",
    benefitType: "scholarship",
    benefitSummary: "La convocatoria anuncia matrícula, alojamiento y seguro médico integral cubiertos, más estipendio de ¥3.500 mensuales; comparte un total de 30 becas con maestría.",
    geography: "Estudios presenciales en China; dirigido a profesionales colombianos.",
    sourceDate: null,
    observedOn: "2027-01-01",
    retrievedAt: "2027-01-01",
    eligibilitySummary: "Ciudadanía colombiana, título de maestría, edad entre 20 y 39 años al cierre, promedio ponderado mínimo de 4,0/5 y dominio del idioma requerido por el programa.",
    opensOn: "2026-11-18",
    closesAt: "2027-01-22T13:00:00-05:00",
    applicationUrl: null,
    sharedCapacityGroup: "icetex-csc-china-2027-2028",
    reviewReason: "La consulta pública del 1 de enero de 2027 reportó la convocatoria como abierta y publicó apertura y cierre. La ficha coincide con una edición ya catalogada; no se verificaron los formularios CSC e ICETEX y los 30 cupos publicados son compartidos con maestría.",
    evidence: [
      "Estado de la convocatoria: Abierta",
      "Apertura: 18 de noviembre de 2026",
      "Cierre: 22 de enero de 2027, hasta la 01:00 p. m. (hora Colombia)",
      "País: República Popular de China",
      "ciudadanos colombianos interesados en realizar estudios de doctorado",
      "cubren la totalidad de la matrícula, el alojamiento, un estipendio mensual y el seguro médico integral.",
      "¥3.500 yuanes chinos.",
      "el Gobierno chino ha otorgado treinta (30) becas para programas de maestría y doctorado",
      "tanto en la plataforma del Consejo de Becas de China (CSC), como en la plataforma establecida por el ICETEX.",
    ],
    sourceUrl: "https://web.icetex.gov.co/es/-/doctorados-presenciales-china-2027",
  },
] as const;

export const officialPageReviewCategoryLabels: Record<OfficialPageReviewCandidate["category"], string> = {
  education: "educación",
  housing: "vivienda",
  "household-support": "apoyo a hogares",
  "cooperative-support": "apoyo cooperativo",
  "older-adults": "personas mayores",
};

export type OfficialProgramLead = {
  leadId: string;
  title: string;
  category: "education" | "housing";
  sourceDate: string | null;
  observedOn: string;
  reasonForReview: string;
  evidence: readonly string[];
  sourceUrl: string;
  relatedCatalogKey: string | null;
};

export const officialProgramLeads: readonly OfficialProgramLead[] = [
  {
    leadId: "mi-casa-ya-status-refresh",
    title: "Mi Casa Ya: confirmar estado actual y condiciones",
    category: "housing",
    sourceDate: "2022-08-30",
    observedOn: "2026-12-10",
    reasonForReview: "La ficha oficial consultada está fechada en 2022 y no identifica una edición, una ventana actual de inscripción ni un estado vigente.",
    evidence: [
      "Modificado el Mar, 30/08/2022 - 07:21",
      "Tipo programa: Vivienda",
    ],
    sourceUrl: "https://ventanilla.minvivienda.gov.co/es/programa/mi-casa-ya",
    relatedCatalogKey: null,
  },
  {
    leadId: "icetex-2027-1-private-sostenimiento-scope",
    title: "ICETEX 2027-1: precisar alcance de sostenimiento en IES privadas",
    category: "education",
    sourceDate: "2026-12-04",
    observedOn: "2026-12-10",
    reasonForReview: "La mención de IES públicas y privadas podría ampliar el alcance frente a la ficha existente de IES públicas; confirmar si corresponde a una línea separada antes de proponer otra edición.",
    evidence: [
      "En el marco de la convocatoria 2027-1, se financiarán créditos educativos para la modalidad de sostenimiento para IES públicas y privadas hasta 5 SMLMV.",
      "el formulario de solicitud de crédito podrá cerrar antes de las fechas estipuladas",
    ],
    sourceUrl: "https://web.icetex.gov.co/calendario-de-pregrado",
    relatedCatalogKey: "icetex-pregrado-ies-publicas:2027-1",
  },
  {
    leadId: "meta-mi-casa-segura-2026-2-live-form",
    title: "Mi Casa Segura Meta 2026-2: confirmar operación del formulario",
    category: "housing",
    sourceDate: null,
    observedOn: "2026-12-10",
    reasonForReview: "La fecha fin publicada del 15 de diciembre de 2026 ya pasó; no tratar esta edición catalogada como abierta. El portal no confirma una edición posterior ni la operación de un nuevo formulario.",
    evidence: [
      "MI CASA SEGURA-SUBSIDIOS COMPLEMENTARIOS 2026-2",
      "Fecha fin: 15/12/2026 23:12",
    ],
    sourceUrl: "https://vivienda.meta.gov.co/",
    relatedCatalogKey: "mi-casa-segura-meta:2026-2",
  },
];

export function uniqueOfficialPageReviewCandidates(
  candidates: readonly OfficialPageReviewCandidate[],
) {
  const seen = new Set<string>();
  return candidates.filter((candidate) => {
    const key = `${candidate.canonicalProgramId}\0${candidate.editionId ?? "evergreen"}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function candidatesAwaitingOfficialPageReview(
  candidates: readonly OfficialPageReviewCandidate[],
) {
  return uniqueOfficialPageReviewCandidates(candidates)
    .filter((candidate) => candidate.catalogueMatch === null);
}

export function candidatesAlreadyInCatalogue(
  candidates: readonly OfficialPageReviewCandidate[],
) {
  return uniqueOfficialPageReviewCandidates(candidates)
    .filter((candidate) => candidate.catalogueMatch !== null);
}

export function removeCandidatesAlreadyInDiscoveryQueue(
  candidates: readonly OfficialPageReviewCandidate[],
  reviewedSourceUrls: readonly string[],
) {
  const reviewed = new Set(reviewedSourceUrls);
  return candidatesAwaitingOfficialPageReview(candidates)
    .filter((candidate) => !reviewed.has(candidate.sourceUrl));
}
