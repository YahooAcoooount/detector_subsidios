import { OfficialSourceLink } from "../../../components/official-source-link";
import { SectionPage } from "../../../components/section-page";
import { connectDatabase } from "../../../db";
import {
  listOpportunityDiscoveryReviews,
  nextOpportunityDiscoveryCandidates,
} from "../../../repositories/gemini-opportunity-discovery";
import { listPendingSourceMonitorReviews } from "../../../repositories/source-monitor";
import {
  officialPageReviewCandidates,
  officialProgramLeads,
  candidatesAlreadyInCatalogue,
  officialPageReviewCategoryLabels,
  removeCandidatesAlreadyInDiscoveryQueue,
} from "../../../services/sources/official-page-review";
import {
  discoverySourceRegistry,
  discoverySourceRegistrySummary,
} from "../../../services/sources/discovery-source-registry";

export const dynamic = "force-dynamic";
export const metadata = { title: "Revisión de señales de fuentes" };

function localDateTime(date: Date) {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Bogota",
  }).format(date);
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ reviewPage?: string | string[] }>;
}) {
  const params = await searchParams;
  const requestedPage = Array.isArray(params.reviewPage) ? params.reviewPage[0] : params.reviewPage;
  const parsedPage = requestedPage && /^[1-9]\d{0,5}$/.test(requestedPage)
    ? Number(requestedPage)
    : 1;
  const invalidPage = requestedPage !== undefined && parsedPage === 1 && requestedPage !== "1";
  const db = process.env.DATABASE_URL?.trim() ? connectDatabase() : null;
  const queues = db
    ? await Promise.all([
        listPendingSourceMonitorReviews(db),
        listOpportunityDiscoveryReviews(db, { page: parsedPage }),
      ])
    : [
        { kind: "unconfigured" as const },
        { kind: "unconfigured" as const },
      ];
  const [queue, discoveryQueue] = queues;
  const nextCandidateReviews = discoveryQueue.kind === "ready"
    ? nextOpportunityDiscoveryCandidates(discoveryQueue.reviews)
    : [];
  const manualCandidates = removeCandidatesAlreadyInDiscoveryQueue(
    officialPageReviewCandidates,
    discoveryQueue.kind === "ready" ? discoveryQueue.reviews.map((review) => review.sourceUrl) : [],
  );
  const catalogueMatchedCandidates = candidatesAlreadyInCatalogue(officialPageReviewCandidates);

  return (
    <SectionPage title={metadata.title}>
      <p>
        Esta vista de solo lectura muestra señales técnicas pendientes sobre fuentes oficiales ya aprobadas.
        Pueden reflejar cambios de metadatos o respuestas que requieren revisión; no confirman que una convocatoria haya cambiado, esté abierta ni tenga cupos.
      </p>
      {queue.kind === "unconfigured" ? (
        <p className="directory-notice mt-4">
          La cola no está disponible en este entorno. Requiere configurar la base y aplicar la migración local 0016 en un entorno autorizado.
        </p>
      ) : queue.reviews.length === 0 ? (
        <p className="directory-notice mt-4">No hay señales técnicas pendientes de revisión.</p>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--line)]">
          {queue.reviews.map((review) => (
            <li key={review.sourceKey} className="grid gap-2 py-4">
              <h2 className="text-xl font-semibold">{review.name}</h2>
              <p className="font-mono text-sm">ID de dataset: {review.sourceKey}</p>
              <p>
                Última consulta: {localDateTime(review.observedAt)}
                {" · "}HTTP {review.httpStatus ?? "sin respuesta"}
              </p>
              <p>Señal detectada: {localDateTime(review.lastChangeAt)}.</p>
              <OfficialSourceLink href={review.datasetUrl} className="font-semibold text-[var(--green)] underline underline-offset-4">
                Revisar dataset oficial
              </OfficialSourceLink>
            </li>
          ))}
        </ul>
      )}
      <h2 className="mt-10 text-2xl font-semibold">Propuestas de oportunidades sin verificar</h2>
      <p className="mt-2">
        Los registros de esta cola son candidatos extraídos de fuentes oficiales o metadatos de Datos.gov.co.
        No son oportunidades verificadas, no cambian estados y no se publican en el catálogo sin revisión humana.
      </p>
      {invalidPage ? (
        <p className="directory-notice mt-4">El número de página no es válido; se muestra la primera página.</p>
      ) : null}
      {discoveryQueue.kind === "ready" ? (
        <nav className="mt-4 flex flex-wrap items-center gap-3" aria-label="Paginación de propuestas">
          <p aria-live="polite">
            {discoveryQueue.total === 0
              ? "No hay propuestas guardadas."
              : `Página ${discoveryQueue.page} de ${discoveryQueue.totalPages} · ${discoveryQueue.total} propuestas en total`}
          </p>
          {discoveryQueue.page > 1 ? (
            <a
              href={`?reviewPage=${discoveryQueue.page - 1}`}
              className="font-semibold text-[var(--green)] underline underline-offset-4"
            >
              Anteriores
            </a>
          ) : null}
          {discoveryQueue.page < discoveryQueue.totalPages ? (
            <a
              href={`?reviewPage=${discoveryQueue.page + 1}`}
              className="font-semibold text-[var(--green)] underline underline-offset-4"
            >
              Siguientes
            </a>
          ) : null}
        </nav>
      ) : null}
      {nextCandidateReviews.length > 0 ? (
        <section className="mt-4 rounded-xl border border-[var(--line)] bg-white p-4">
          <h3 className="text-lg font-semibold">Siguientes candidatos para revisar</h3>
          <p className="mt-1 text-sm">
            Se priorizan propuestas completas con citas exactas y luego las más antiguas.
            La prioridad no confirma elegibilidad, vigencia ni apertura.
          </p>
          <ol className="mt-3 list-decimal space-y-3 pl-6">
            {nextCandidateReviews.map((review) => (
              <li key={`${review.sourceKey}-${review.sourceUrl}`}>
                <strong>{review.proposal?.name ?? review.title}</strong>
                {" · "}{review.proposal?.benefitType?.replaceAll("_", " ") ?? "tipo de beneficio sin verificar"}
                {" · "}{review.isComplete ? "citas completas; requiere revisión humana" : "evidencia incompleta"}
                {" · "}confianza propuesta {review.proposal?.confidence ?? "no disponible"}
                <div>
                  <OfficialSourceLink href={review.sourceUrl} className="font-semibold text-[var(--green)] underline underline-offset-4">
                    Revisar fuente oficial
                  </OfficialSourceLink>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      <section className="mt-4 rounded-xl border border-[var(--line)] bg-white p-4">
        <h3 className="text-lg font-semibold">Registro de fuentes</h3>
        <p className="mt-1">
          {discoverySourceRegistrySummary.enabled} de {discoverySourceRegistrySummary.total} fuentes activas;
          {" "}{discoverySourceRegistrySummary.permissionRequired} requieren autorización verificada antes de automatizarse.
          Cada corrida de descubrimiento informa fuentes consultadas, páginas extraídas, candidatos encontrados y clasificados,
          motivos de omisión, cobertura de citas, revisión humana y publicaciones; Gemini no publica candidatos.
        </p>
        <ul className="mt-3 divide-y divide-[var(--line)] text-sm">
          {discoverySourceRegistry.map((source) => (
            <li key={source.id} className="py-2">
              <strong>{source.name}</strong> · {source.institution} · {source.sourceKind.replaceAll("_", " ")}
              {" · "}{source.enabled ? "activa" : "deshabilitada"}
              {" · "}{source.permissionStatus.replaceAll("_", " ")}
              {" · "}{source.accessPolicy}
            </li>
          ))}
        </ul>
      </section>
      {manualCandidates.length > 0 ? (
        <ul className="mt-4 divide-y divide-[var(--line)]">
          {manualCandidates.map((candidate) => (
            <li key={candidate.candidateId} className="grid gap-2 py-4">
              <h3 className="text-xl font-semibold">{candidate.title}</h3>
              <p>
                Revisión humana pendiente · {candidate.programMode.replaceAll("_", " ")}
                {" · "}tema: {officialPageReviewCategoryLabels[candidate.category]}
                {" · "}postulación: {candidate.applicationStatus === "source_reported_open"
                  ? "la fuente reportaba abierta al consultarse; formulario no verificado"
                  : candidate.applicationStatus === "source_reported_closed"
                    ? "la fuente reportaba cerrada al consultarse"
                    : "estado desconocido"}
                {" · "}clasificación: {candidate.candidateClass.replaceAll("_", " ")} / {candidate.benefitType}
                {" · "}sin licencia de reutilización asumida
              </p>
              <p>Entidad: {candidate.entity} · beneficio: {candidate.benefitSummary}</p>
              <p>Elegibilidad: {candidate.eligibilitySummary ?? "No publicada"} · cobertura: {candidate.geography ?? "No publicada"}</p>
              <p>
                Apertura publicada: {candidate.opensOn ?? "No publicada"} · cierre publicado: {candidate.closesAt ?? "No publicado"}
                {" · "}fecha de la fuente: {candidate.sourceDate ?? "No publicada"}
              </p>
              {candidate.sharedCapacityGroup ? (
                <p>Grupo de cupos compartidos ({candidate.sharedCapacityGroup}): no sumar como cupos independientes.</p>
              ) : null}
              <p>{candidate.reviewReason}</p>
              <p>Observado: {candidate.observedOn} · recuperado: {candidate.retrievedAt} · revisión: pendiente</p>
              {candidate.applicationUrl ? (
                <p>Enlace de postulación: {candidate.applicationUrl}</p>
              ) : (
                <p>Enlace directo de postulación: No verificado</p>
              )}
              <ul className="list-disc space-y-1 pl-6 text-sm">
                {candidate.evidence.map((quote) => <li key={quote}>Evidencia: “{quote}”</li>)}
              </ul>
              <OfficialSourceLink href={candidate.sourceUrl} className="font-semibold text-[var(--green)] underline underline-offset-4">
                Revisar fuente oficial
              </OfficialSourceLink>
            </li>
          ))}
        </ul>
      ) : null}
      {catalogueMatchedCandidates.length > 0 ? (
        <section className="mt-6 rounded-xl border border-[var(--line)] bg-white p-4">
          <h3 className="text-lg font-semibold">Candidatos ya representados en el catálogo</h3>
          <p className="mt-1 text-sm">
            No son altas nuevas. Se muestran para conservar la trazabilidad de la fuente y evitar duplicar la edición.
          </p>
          <ul className="mt-3 divide-y divide-[var(--line)]">
            {catalogueMatchedCandidates.map((candidate) => (
              <li key={candidate.candidateId} className="grid gap-2 py-3">
                <h4 className="font-semibold">{candidate.title}</h4>
                <p>
                  Coincidencia: {candidate.catalogueMatch?.programId} · edición {candidate.catalogueMatch?.edition}
                  {" · "}estado de la fuente: {candidate.applicationStatus === "source_reported_open"
                    ? "reportaba abierta al consultarse; formulario no verificado"
                    : candidate.applicationStatus === "source_reported_closed"
                      ? "reportaba cerrada al consultarse"
                      : "desconocido"}
                </p>
                <p>{candidate.reviewReason}</p>
                <p>
                  Observado: {candidate.observedOn} · cierre publicado: {candidate.closesAt ?? "No publicado"}
                  {" · "}enlace directo de postulación: {candidate.applicationUrl ?? "No verificado"}
                </p>
                <OfficialSourceLink href={candidate.sourceUrl} className="font-semibold text-[var(--green)] underline underline-offset-4">
                  Revisar fuente oficial
                </OfficialSourceLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {discoveryQueue.kind === "unconfigured" ? (
        <p className="directory-notice mt-4">
          La cola de propuestas no está disponible en este entorno. Requiere la migración local 0019.
        </p>
      ) : discoveryQueue.reviews.length === 0 ? (
        <p className="directory-notice mt-4">No hay propuestas del descubridor para revisar.</p>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--line)]">
          {discoveryQueue.reviews.map((review) => (
            <li key={`${review.sourceKey}-${review.updatedAt.toISOString()}`} className="grid gap-2 py-4">
              <h3 className="text-xl font-semibold">{review.title}</h3>
              <p className="font-mono text-xs">Clave de candidato: {review.sourceItemKey}</p>
              <p>
                Estado: {review.status === "needs_review"
                  ? "requiere verificación humana"
                  : review.status === "blocked_quota"
                    ? "bloqueado por cuota o autenticación"
                    : review.status === "timed_out"
                      ? "tiempo de espera agotado"
                      : review.status === "invalid_output"
                        ? "salida inválida o duplicada"
                        : review.status}
                {" · "}{review.license === "No se presume licencia"
                  ? "hechos y citas solamente; no se presume licencia de reutilización"
                  : `licencia declarada: ${review.license}`}
                {review.isComplete ? " · campos completos con citas; no verificados" : " · información incompleta/no respaldada"}
              </p>
              <p>
                Tipo de fuente: {review.sourceKind.replaceAll("_", " ")}
                {" · "}permiso: {review.permissionStatus.replaceAll("_", " ")}
                {" · "}recuperado: {review.retrievedAt}
              </p>
              {review.errorCode ? <p>Código de diagnóstico: {review.errorCode}</p> : null}
              <p className="text-sm">{review.sourceExcerpt}</p>
              {review.humanReview ? (
                <section className="rounded-lg border border-[var(--line)] p-3 text-sm">
                  <p>
                    Decisión humana: {review.humanReview.matchesCurrentEvidence
                      ? review.humanReview.decision === "verified_for_follow_up"
                        ? "verificado para seguimiento manual; no publicado"
                        : review.humanReview.decision === "not_an_opportunity"
                          ? "descartado como oportunidad"
                          : "en espera de evidencia adicional"
                      : "la evidencia cambió desde esta decisión; se requiere una nueva revisión"}
                  </p>
                  <p>
                    Revisado por {review.humanReview.reviewedBy} · {localDateTime(review.humanReview.checkedAt)}
                  </p>
                  <p>Evidencia revisada: {review.humanReview.evidenceUrl}</p>
                </section>
              ) : null}
              {review.proposal ? (
                <dl className="grid gap-1 text-sm">
                  <div><dt className="inline font-semibold">Nombre propuesto: </dt><dd className="inline">{review.proposal.name ?? "No publicado en los metadatos"}</dd></div>
                  <div><dt className="inline font-semibold">Entidad: </dt><dd className="inline">{review.proposal.entity ?? "No publicada en los metadatos"}</dd></div>
                  <div><dt className="inline font-semibold">Clasificación: </dt><dd className="inline">{review.proposal.candidateClass.replaceAll("_", " ")}</dd></div>
                  <div><dt className="inline font-semibold">Tipo de programa: </dt><dd className="inline">{review.proposal.programMode.replaceAll("_", " ")}</dd></div>
                  <div><dt className="inline font-semibold">Postulación: </dt><dd className="inline">{review.proposal.applicationStatus.replaceAll("_", " ")}</dd></div>
                  <div><dt className="inline font-semibold">Edición: </dt><dd className="inline">{review.proposal.editionIdentifier ?? "No publicada en los metadatos"}</dd></div>
                  <div><dt className="inline font-semibold">Apertura: </dt><dd className="inline">{review.proposal.opensOn ?? "No publicada en los metadatos"}</dd></div>
                  <div><dt className="inline font-semibold">Cierre/huso horario: </dt><dd className="inline">{review.proposal.closesAt ?? "No publicado en los metadatos"} / {review.proposal.timeZone ?? "No publicado"}</dd></div>
                  <div><dt className="inline font-semibold">Requisitos: </dt><dd className="inline">{review.proposal.requirementsSummary ?? "No publicados en los metadatos"}</dd></div>
                  <div><dt className="inline font-semibold">Región: </dt><dd className="inline">{review.proposal.region ?? "No indicada"}</dd></div>
                  <div><dt className="inline font-semibold">Enlace de acción: </dt><dd className="inline">{review.proposal.actionUrl ?? "No identificado"}</dd></div>
                  <div><dt className="inline font-semibold">Tipo/cobertura: </dt><dd className="inline">{review.proposal.benefitType ?? "No publicado"} / {review.proposal.coverageSummary ?? "No publicada"}</dd></div>
                  <div><dt className="inline font-semibold">Fecha de la fuente: </dt><dd className="inline">{review.proposal.sourceDate ?? "No publicada"}</dd></div>
                  {review.proposal.dateEvidence.map(({ kind, date, quote }, index) => (
                    <div key={`${kind}-${index}`}>
                      <dt className="inline font-semibold">Evidencia de fecha ({kind}): </dt>
                      <dd className="inline">{date ?? "sin fecha normalizada"} · “{quote}”</dd>
                    </div>
                  ))}
                  <div><dt className="inline font-semibold">Confianza propuesta: </dt><dd className="inline">{review.proposal.confidence}</dd></div>
                  <div><dt className="inline font-semibold">Observado: </dt><dd className="inline">{review.proposal.observedAt}</dd></div>
                  <div><dt className="inline font-semibold">Alertas: </dt><dd className="inline">{review.proposal.errorFlags.join(", ") || "ninguna; requiere verificación humana de todos modos"}</dd></div>
                  {review.proposal.evidence.map(({ field, quote }, index) => (
                    <div key={`${field}-${index}`}>
                      <dt className="inline font-semibold">Cita para {field}: </dt>
                      <dd className="inline">“{quote}”</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <OfficialSourceLink href={review.sourceUrl} className="font-semibold text-[var(--green)] underline underline-offset-4">
                Revisar fuente oficial
              </OfficialSourceLink>
            </li>
          ))}
        </ul>
      )}
      <h2 className="mt-10 text-2xl font-semibold">Fuentes y pistas sin ficha de oportunidad</h2>
      <p className="mt-2">
        Estas pistas no se cuentan como candidatas ni como oportunidades nuevas; pueden estar desactualizadas, carecer de datos de una edición o coincidir con el catálogo.
      </p>
      <ul className="mt-4 divide-y divide-[var(--line)]">
        {officialProgramLeads.map((lead) => (
          <li key={lead.leadId} className="grid gap-2 py-4">
            <h3 className="text-lg font-semibold">{lead.title}</h3>
            <p>{lead.reasonForReview}</p>
            <p>Fecha de fuente: {lead.sourceDate ?? "No publicada"} · observado: {lead.observedOn}</p>
            {lead.relatedCatalogKey ? <p>Posible coincidencia: {lead.relatedCatalogKey} (no crear duplicado).</p> : null}
            <ul className="list-disc space-y-1 pl-6 text-sm">
              {lead.evidence.map((quote) => <li key={quote}>Evidencia: “{quote}”</li>)}
            </ul>
            <OfficialSourceLink href={lead.sourceUrl} className="font-semibold text-[var(--green)] underline underline-offset-4">
              Revisar fuente oficial
            </OfficialSourceLink>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-base">
        Esta página no ofrece escritura pública ni modifica el catálogo. Verifica la evidencia oficial antes de decidir.
        {" "}Las decisiones de candidatos se guardan en un historial auditable y no publican oportunidades. Para registrar una decisión
        {" "}con el permiso de escritura del repositorio, usa el{" "}
        <a
          href="https://github.com/YahooAcoooount/detector_subsidios/actions/workflows/source-sync.yml"
          className="font-semibold text-[var(--green)] underline underline-offset-4"
        >
          workflow restringido de revisión en GitHub Actions
        </a>
        . Selecciona `opportunity_review`, copia la clave de 64 caracteres del candidato y registra una decisión con nota y URL HTTPS oficial revisada.
      </p>
    </SectionPage>
  );
}
