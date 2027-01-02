import { createHash } from "node:crypto";
import { sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import {
  opportunityDiscoverySearchTerms,
  type OpportunityDiscoverySearchCache,
} from "../services/sources/opportunity-discovery";
import {
  geminiOpportunityProposalSchema,
  deduplicateDiscoveryItems,
  type DiscoverySourceItem,
  type GeminiOpportunityProposal,
  type OpportunityDiscoveryStore,
  type StoredDiscoveryItem,
} from "../services/sources/gemini-opportunity-discovery";
import type {
  DiscoveryPermissionStatus,
  DiscoverySourceKind,
} from "../services/sources/discovery-source-registry";

type SqlExecutor = { execute: (query: SQL) => PromiseLike<unknown> };
type QueryRow = Record<string, unknown>;

const sourceItemSchema = z.object({
  key: z.string().regex(/^[0-9a-f]{64}$/),
  sourceKey: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/),
  sourceUrl: z.string().url(),
  title: z.string().min(1).max(200),
  license: z.enum(["CC BY-SA 4.0", "CC BY 4.0", "CC0 1.0", "No se presume licencia"]),
  sourceExcerpt: z.string().max(2_000),
  retrievedAt: z.string().datetime({ offset: true }),
  sourceKind: z.enum(["official_html", "socrata_catalog", "public_api", "rss", "atom", "sitemap"]),
  permissionStatus: z.enum(["open_data_license", "facts_and_citations_only", "permission_required"]),
}).strict();
const errorCodeSchema = z.string().regex(/^[A-Z][A-Z0-9_]{0,39}$/);
const uuidSchema = z.string().uuid();

function isRow(value: unknown): value is QueryRow {
  return typeof value === "object" && value !== null;
}

function resultRows(result: unknown): QueryRow[] {
  if (Array.isArray(result)) return result.filter(isRow);
  if (isRow(result) && Array.isArray(result.rows)) return result.rows.filter(isRow);
  throw new Error("La base devolvió un resultado inesperado en el descubrimiento de oportunidades.");
}

function dateValue(value: unknown, field: string) {
  const date = value instanceof Date ? value : new Date(String(value));
  if (!Number.isFinite(date.getTime())) {
    throw new Error(`La fecha ${field} guardada en el descubrimiento de oportunidades no es válida.`);
  }
  return date;
}

function nullableText(value: unknown) {
  return typeof value === "string" ? value : null;
}

function normalizedIdentity(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-CO").replace(/[^a-z0-9]+/g, " ").trim();
}

function assertOfficialUrl(value: string) {
  const url = new URL(value);
  if (
    url.protocol !== "https:"
    || !["www.datos.gov.co", "prosperidadsocial.gov.co", "cooprudea.coop"].includes(url.hostname)
    || url.username
    || url.password
  ) {
    throw new Error("La fuente del candidato no pertenece al dominio oficial permitido.");
  }
}

function validateSourceItem(item: DiscoverySourceItem) {
  const parsed = sourceItemSchema.parse(item);
  assertOfficialUrl(parsed.sourceUrl);
}

export function createOpportunityDiscoveryStore(db: SqlExecutor): OpportunityDiscoveryStore & {
  searchCache: OpportunityDiscoverySearchCache;
} {
  const store: OpportunityDiscoveryStore = {
    async acquire(runId, now, leaseUntil) {
      const id = uuidSchema.parse(runId);
      const [acquired] = resultRows(await db.execute(sql`
        insert into opportunity_discovery_state (
          id, last_started_at, lease_token, lease_until, status, error_code
        ) values (
          'global', ${now.toISOString()}::timestamptz, ${id},
          ${leaseUntil.toISOString()}::timestamptz, 'running'::opportunity_discovery_run_status, null
        )
        on conflict (id) do update set
          last_started_at = excluded.last_started_at,
          lease_token = excluded.lease_token,
          lease_until = excluded.lease_until,
          status = 'running'::opportunity_discovery_run_status,
          error_code = null
        where (opportunity_discovery_state.lease_until is null
          or opportunity_discovery_state.lease_until <= ${now.toISOString()}::timestamptz)
          and (opportunity_discovery_state.last_started_at is null
          or opportunity_discovery_state.last_started_at
            <= ${now.toISOString()}::timestamptz - interval '14 days')
        returning id
      `));
      if (acquired?.id === "global") return { acquired: true };

      const [state] = resultRows(await db.execute(sql`
        select last_started_at, lease_until from opportunity_discovery_state where id = 'global'
      `));
      if (!state) throw new Error("No se pudo leer el estado del gate de descubrimiento.");
      const lease = state.lease_until === null || state.lease_until === undefined
        ? null
        : dateValue(state.lease_until, "lease_until");
      return {
        acquired: false,
        reason: lease && lease > now ? "busy" : "cadence_limited",
      };
    },

    async release(runId, status, errorCode) {
      const id = uuidSchema.parse(runId);
      const code = errorCode === null ? null : errorCodeSchema.parse(errorCode);
      if (status === "completed" && code !== null) {
        throw new Error("Una ejecución completada no puede guardar un código de error.");
      }
      if (status !== "completed" && code === null) {
        throw new Error("Una ejecución fallida debe guardar un código de error seguro.");
      }
      const rows = resultRows(await db.execute(sql`
        update opportunity_discovery_state
        set lease_token = null,
            lease_until = null,
            status = ${status}::opportunity_discovery_run_status,
            error_code = ${code}
        where id = 'global' and lease_token = ${id}
        returning id
      `));
      if (rows.length !== 1) throw new Error("No se liberó el lease de descubrimiento vigente.");
    },

    async enqueue(items, now) {
      const parsed = deduplicateDiscoveryItems(items).map((item) => {
        validateSourceItem(item);
        return {
          source_item_key: item.key,
          source_key: item.sourceKey,
          source_url: item.sourceUrl,
          title: item.title,
          license: item.license,
          source_excerpt: item.sourceExcerpt,
          retrieved_at: item.retrievedAt,
          source_kind: item.sourceKind,
          permission_status: item.permissionStatus,
        };
      });
      if (parsed.length === 0) return;
      const inserted = resultRows(await db.execute(sql`
        with discovered as (
          select * from jsonb_to_recordset(${JSON.stringify(parsed)}::jsonb) as row_data(
            source_item_key text, source_key text, source_url text, title text,
            license text, source_excerpt text, retrieved_at text, source_kind text,
            permission_status text
          )
        )
        insert into opportunity_discovery_items (
          source_item_key, source_key, source_url, title, license, source_excerpt,
          retrieved_at, source_kind, permission_status, status, checkpoint_at
        )
        select source_item_key, source_key, source_url, title, license, source_excerpt,
          retrieved_at::timestamptz, source_kind, permission_status,
          'pending'::opportunity_discovery_item_status, ${now.toISOString()}::timestamptz
        from discovered
        on conflict (source_item_key) do update set
          source_key = excluded.source_key,
          source_url = excluded.source_url,
          title = excluded.title,
          license = excluded.license,
          source_excerpt = excluded.source_excerpt,
          retrieved_at = excluded.retrieved_at,
          source_kind = excluded.source_kind,
          permission_status = excluded.permission_status,
          status = case
            when opportunity_discovery_items.source_excerpt is distinct from excluded.source_excerpt
              then 'pending'::opportunity_discovery_item_status
            else opportunity_discovery_items.status
          end,
          proposal = case
            when opportunity_discovery_items.source_excerpt is distinct from excluded.source_excerpt
              then null
            else opportunity_discovery_items.proposal
          end,
          edition_identifier = case
            when opportunity_discovery_items.source_excerpt is distinct from excluded.source_excerpt
              then null
            else opportunity_discovery_items.edition_identifier
          end,
          is_complete = case
            when opportunity_discovery_items.source_excerpt is distinct from excluded.source_excerpt
              then false
            else opportunity_discovery_items.is_complete
          end,
          error_code = case
            when opportunity_discovery_items.source_excerpt is distinct from excluded.source_excerpt
              then null
            else opportunity_discovery_items.error_code
          end,
          checkpoint_at = case
            when opportunity_discovery_items.source_excerpt is distinct from excluded.source_excerpt
              then excluded.checkpoint_at
            else opportunity_discovery_items.checkpoint_at
          end,
          updated_at = case
            when opportunity_discovery_items.source_excerpt is distinct from excluded.source_excerpt
              then excluded.checkpoint_at
            else opportunity_discovery_items.updated_at
          end
        where opportunity_discovery_items.status <> 'processing'::opportunity_discovery_item_status
        returning id
      `));
      void inserted;
    },

    async pending(limit) {
      if (!Number.isInteger(limit) || limit < 1 || limit > 20) {
        throw new Error("El límite de candidatos pendientes no es válido.");
      }
      const rows = resultRows(await db.execute(sql`
        select source_item_key, source_key, source_url, title, license, source_excerpt,
          retrieved_at, source_kind, permission_status, status
        from opportunity_discovery_items
        where status in (
          'pending'::opportunity_discovery_item_status,
          'processing'::opportunity_discovery_item_status,
          'blocked_quota'::opportunity_discovery_item_status,
          'timed_out'::opportunity_discovery_item_status
        )
        order by created_at asc, id asc
        limit ${limit}
      `));
      return rows.map((row): StoredDiscoveryItem => {
        const status = row.status;
        if (
          typeof row.source_item_key !== "string"
          || typeof row.source_key !== "string"
          || typeof row.source_url !== "string"
          || typeof row.title !== "string"
          || typeof row.license !== "string"
          || typeof row.source_excerpt !== "string"
          || (typeof row.retrieved_at !== "string" && !(row.retrieved_at instanceof Date))
          || typeof row.source_kind !== "string"
          || typeof row.permission_status !== "string"
          || (status !== "pending" && status !== "processing"
            && status !== "blocked_quota" && status !== "timed_out")
        ) {
          throw new Error("La identidad guardada de un candidato pendiente no es válida.");
        }
        const license = sourceItemSchema.shape.license.parse(row.license);
        const sourceItem = {
          key: row.source_item_key,
          sourceKey: row.source_key,
          sourceUrl: row.source_url,
          title: row.title,
          license,
          sourceExcerpt: row.source_excerpt,
          retrievedAt: dateValue(row.retrieved_at, "retrieved_at").toISOString(),
          sourceKind: sourceItemSchema.shape.sourceKind.parse(row.source_kind),
          permissionStatus: sourceItemSchema.shape.permissionStatus.parse(row.permission_status),
        } satisfies DiscoverySourceItem;
        validateSourceItem(sourceItem);
        return { ...sourceItem, status } satisfies StoredDiscoveryItem;
      });
    },

    async checkpointBeforeCall(itemKey, now) {
      const key = z.string().regex(/^[0-9a-f]{64}$/).parse(itemKey);
      const rows = resultRows(await db.execute(sql`
        update opportunity_discovery_items
        set status = 'processing'::opportunity_discovery_item_status,
            error_code = null,
            checkpoint_at = ${now.toISOString()}::timestamptz,
            model_started_at = ${now.toISOString()}::timestamptz,
            model_completed_at = null,
            updated_at = ${now.toISOString()}::timestamptz
        where source_item_key = ${key}
          and status in (
            'pending'::opportunity_discovery_item_status,
            'processing'::opportunity_discovery_item_status,
            'blocked_quota'::opportunity_discovery_item_status,
            'timed_out'::opportunity_discovery_item_status
          )
        returning id
      `));
      if (rows.length !== 1) throw new Error("El checkpoint previo a Gemini no se guardó.");
    },

    async saveProposal(itemKey, proposal, isComplete, now) {
      const key = z.string().regex(/^[0-9a-f]{64}$/).parse(itemKey);
      const parsedProposal = geminiOpportunityProposalSchema.parse(proposal);
      const possibleDuplicates = resultRows(await db.execute(sql`
        select source_url, proposal from opportunity_discovery_items
        where edition_identifier is not distinct from ${parsedProposal.editionIdentifier}
          and source_item_key <> ${key}
        order by id asc
      `));
      const proposalIdentity = [
        normalizedIdentity(parsedProposal.name ?? ""),
        normalizedIdentity(parsedProposal.entity ?? ""),
      ].join("\0");
      const duplicate = possibleDuplicates.some((row) => {
        if (typeof row.source_url !== "string") return false;
        const existingProposal = row.proposal === null || row.proposal === undefined
          ? null
          : geminiOpportunityProposalSchema.parse(row.proposal);
        const existingIdentity = existingProposal
          ? [
              normalizedIdentity(existingProposal.name ?? ""),
              normalizedIdentity(existingProposal.entity ?? ""),
            ].join("\0")
          : null;
        return row.source_url === parsedProposal.canonicalUrl
          || (proposalIdentity !== "\0" && existingIdentity === proposalIdentity);
      });
      if (duplicate) {
        const rows = resultRows(await db.execute(sql`
          update opportunity_discovery_items
          set status = 'invalid_output'::opportunity_discovery_item_status,
              error_code = 'DUPLICATE_URL_EDITION',
              proposal = null,
              is_complete = false,
              model_completed_at = ${now.toISOString()}::timestamptz,
              updated_at = ${now.toISOString()}::timestamptz
          where source_item_key = ${key}
            and status = 'processing'::opportunity_discovery_item_status
          returning id
        `));
        if (rows.length !== 1) throw new Error("No se guardó el duplicado detectado.");
        return "duplicate";
      }
      const rows = resultRows(await db.execute(sql`
        update opportunity_discovery_items
        set status = 'needs_review'::opportunity_discovery_item_status,
            proposal = ${JSON.stringify(parsedProposal)}::jsonb,
            edition_identifier = ${parsedProposal.editionIdentifier},
            is_complete = ${isComplete},
            error_code = null,
            model_completed_at = ${now.toISOString()}::timestamptz,
            updated_at = ${now.toISOString()}::timestamptz
        where source_item_key = ${key}
          and status = 'processing'::opportunity_discovery_item_status
        returning id
      `));
      if (rows.length !== 1) throw new Error("No se guardó la propuesta de descubrimiento.");
      return "needs_review";
    },

    async markItemError(itemKey, status, errorCode, now) {
      const key = z.string().regex(/^[0-9a-f]{64}$/).parse(itemKey);
      const code = errorCodeSchema.parse(errorCode);
      const rows = resultRows(await db.execute(sql`
        update opportunity_discovery_items
        set status = ${status}::opportunity_discovery_item_status,
            error_code = ${code},
            proposal = null,
            is_complete = false,
            checkpoint_at = ${now.toISOString()}::timestamptz,
            model_completed_at = ${now.toISOString()}::timestamptz,
            updated_at = ${now.toISOString()}::timestamptz
        where source_item_key = ${key}
          and status = 'processing'::opportunity_discovery_item_status
        returning id
      `));
      if (rows.length !== 1) throw new Error("No se guardó el checkpoint de error del candidato.");
    },
  };

  const searchCache: OpportunityDiscoverySearchCache = {
    async read(searchKey) {
      const key = z.enum(opportunityDiscoverySearchTerms).parse(searchKey);
      const [row] = resultRows(await db.execute(sql`
        select etag, last_modified from opportunity_discovery_search_cache
        where search_key = ${key}
        limit 1
      `));
      return row
        ? { etag: nullableText(row.etag), lastModified: nullableText(row.last_modified) }
        : null;
    },
    async write(searchKey, etag, lastModified) {
      const key = z.enum(opportunityDiscoverySearchTerms).parse(searchKey);
      const validValidator = z.string().max(512).refine((value) => !/[\r\n]/.test(value)).nullable();
      const safeEtag = validValidator.parse(etag);
      const safeLastModified = validValidator.parse(lastModified);
      const rows = resultRows(await db.execute(sql`
        insert into opportunity_discovery_search_cache (search_key, etag, last_modified, checked_at)
        values (${key}, ${safeEtag}, ${safeLastModified}, now())
        on conflict (search_key) do update set
          etag = coalesce(excluded.etag, opportunity_discovery_search_cache.etag),
          last_modified = coalesce(excluded.last_modified, opportunity_discovery_search_cache.last_modified),
          checked_at = excluded.checked_at
        returning search_key
      `));
      if (rows.length !== 1) throw new Error("No se guardaron los validadores HTTP del catálogo.");
    },
  };

  return { ...store, searchCache };
}

export type OpportunityDiscoveryReview = {
  sourceItemKey: string;
  sourceKey: string;
  sourceUrl: string;
  title: string;
  license: string;
  sourceExcerpt: string;
  retrievedAt: string;
  sourceKind: DiscoverySourceKind;
  permissionStatus: DiscoveryPermissionStatus;
  status: StoredDiscoveryItem["status"];
  proposal: GeminiOpportunityProposal | null;
  isComplete: boolean;
  errorCode: string | null;
  updatedAt: Date;
  humanReview: {
    decision: OpportunityDiscoveryReviewDecision;
    note: string;
    evidenceUrl: string;
    reviewedBy: string;
    checkedAt: Date;
    matchesCurrentEvidence: boolean;
  } | null;
};

export type OpportunityDiscoveryReviewDecision =
  | "verified_for_follow_up"
  | "not_an_opportunity"
  | "needs_more_evidence";

function isOpportunityDiscoveryReviewDecision(
  value: unknown,
): value is OpportunityDiscoveryReviewDecision {
  return value === "verified_for_follow_up"
    || value === "not_an_opportunity"
    || value === "needs_more_evidence";
}

export function nextOpportunityDiscoveryCandidates(
  reviews: readonly OpportunityDiscoveryReview[],
  limit = 3,
) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 20) {
    throw new Error("El límite de la cola de revisión no es válido.");
  }
  return reviews
    .filter((review) => review.status === "needs_review"
      && !(review.humanReview?.matchesCurrentEvidence ?? false))
    .sort((left, right) =>
      Number(right.isComplete) - Number(left.isComplete)
      || left.updatedAt.getTime() - right.updatedAt.getTime()
      || left.sourceKey.localeCompare(right.sourceKey),
    )
    .slice(0, limit);
}

export async function listOpportunityDiscoveryReviews(
  db: SqlExecutor,
  options: { page?: number; pageSize?: number } = {},
): Promise<{
  kind: "unconfigured";
} | {
  kind: "ready";
  reviews: OpportunityDiscoveryReview[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}> {
  const page = options.page ?? 1;
  const pageSize = options.pageSize ?? 25;
  if (!Number.isSafeInteger(page) || page < 1 || page > 1_000_000) {
    throw new Error("El número de página de revisión no es válido.");
  }
  if (!Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100) {
    throw new Error("El tamaño de página de revisión no es válido.");
  }
  const [relation] = resultRows(await db.execute(sql`
    select
      to_regclass('public.opportunity_discovery_items') as items_relation,
      to_regclass('public.opportunity_discovery_reviews') as reviews_relation
  `));
  if (
    relation?.items_relation === null || relation?.items_relation === undefined
    || relation?.reviews_relation === null || relation?.reviews_relation === undefined
  ) {
    return { kind: "unconfigured" };
  }
  const [countRow] = resultRows(await db.execute(sql`
    select count(*)::text as total
    from opportunity_discovery_items
  `));
  const total = Number(countRow?.total);
  if (!Number.isSafeInteger(total) || total < 0) {
    throw new Error("No se pudo contar la cola de revisión de oportunidades.");
  }
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const rows = resultRows(await db.execute(sql`
    select item.source_item_key, item.source_key, item.source_url, item.title, item.license, item.source_excerpt,
      item.retrieved_at, item.source_kind, item.permission_status, item.status,
      item.proposal, item.is_complete, item.error_code, item.updated_at,
      human_review.decision as review_decision,
      human_review.note as review_note,
      human_review.evidence_url as review_evidence_url,
      human_review.source_excerpt_sha256 as review_excerpt_sha256,
      human_review.reviewed_by as review_reviewed_by,
      human_review.checked_at as review_checked_at
    from opportunity_discovery_items item
    left join lateral (
      select decision, note, evidence_url, source_excerpt_sha256, reviewed_by, checked_at
      from opportunity_discovery_reviews
      where source_item_key = item.source_item_key
      order by checked_at desc, id desc
      limit 1
    ) human_review on true
    order by
      case when item.status = 'needs_review'::opportunity_discovery_item_status then 0 else 1 end,
      item.is_complete desc,
      item.updated_at asc,
      item.id asc
    limit ${pageSize}
    offset ${(currentPage - 1) * pageSize}
  `));
  const reviews = rows.map((row): OpportunityDiscoveryReview => {
    if (
      typeof row.source_item_key !== "string"
      || !/^[0-9a-f]{64}$/.test(row.source_item_key)
      || typeof row.source_key !== "string"
      || typeof row.source_url !== "string"
      || typeof row.title !== "string"
      || typeof row.license !== "string"
      || typeof row.source_excerpt !== "string"
      || (typeof row.retrieved_at !== "string" && !(row.retrieved_at instanceof Date))
      || typeof row.source_kind !== "string"
      || typeof row.permission_status !== "string"
      || (row.status !== "pending" && row.status !== "processing"
        && row.status !== "needs_review" && row.status !== "blocked_quota"
        && row.status !== "timed_out" && row.status !== "invalid_output")
      || typeof row.is_complete !== "boolean"
    ) {
      throw new Error("La fila de revisión de descubrimiento no tiene el formato esperado.");
    }
    assertOfficialUrl(row.source_url);
    const proposal = row.proposal === null || row.proposal === undefined
      ? null
      : geminiOpportunityProposalSchema.parse(row.proposal);
    const sourceExcerpt = row.source_excerpt;
    const humanReview = row.review_decision === null || row.review_decision === undefined
      ? null
      : (() => {
          if (
            !isOpportunityDiscoveryReviewDecision(row.review_decision)
            || typeof row.review_note !== "string"
            || typeof row.review_evidence_url !== "string"
            || typeof row.review_excerpt_sha256 !== "string"
            || typeof row.review_reviewed_by !== "string"
          ) {
            throw new Error("La decisión humana de un candidato no tiene el formato esperado.");
          }
          const checkedAt = dateValue(row.review_checked_at, "review_checked_at");
          return {
            decision: row.review_decision,
            note: row.review_note,
            evidenceUrl: row.review_evidence_url,
            reviewedBy: row.review_reviewed_by,
            checkedAt,
            matchesCurrentEvidence: row.review_excerpt_sha256
              === createHash("sha256").update(sourceExcerpt).digest("hex"),
          };
        })();
    return {
      sourceItemKey: row.source_item_key,
      sourceKey: row.source_key,
      sourceUrl: row.source_url,
      title: row.title,
      license: row.license,
      sourceExcerpt,
      retrievedAt: sourceItemSchema.shape.retrievedAt.parse(
        dateValue(row.retrieved_at, "retrieved_at").toISOString(),
      ),
      sourceKind: sourceItemSchema.shape.sourceKind.parse(row.source_kind),
      permissionStatus: sourceItemSchema.shape.permissionStatus.parse(row.permission_status),
      status: row.status,
      proposal,
      isComplete: row.is_complete,
      errorCode: nullableText(row.error_code),
      updatedAt: dateValue(row.updated_at, "updated_at"),
      humanReview,
    };
  });
  return { kind: "ready", reviews, page: currentPage, pageSize, total, totalPages };
}

export async function recordOpportunityDiscoveryReview(
  db: SqlExecutor,
  input: {
    sourceItemKey: string;
    decision: string;
    note: string;
    evidenceUrl: string;
    reviewedBy: string;
    workflowRunId: string;
  },
): Promise<{
  sourceItemKey: string;
  sourceKey: string;
  decision: OpportunityDiscoveryReviewDecision;
  alreadyRecorded: boolean;
}> {
  const sourceItemKey = z.string().regex(/^[0-9a-f]{64}$/).parse(input.sourceItemKey);
  if (
    input.decision !== "verified_for_follow_up"
    && input.decision !== "not_an_opportunity"
    && input.decision !== "needs_more_evidence"
  ) {
    throw new Error("La decisión humana de oportunidad no es válida.");
  }
  const note = input.note.trim();
  if (!note || note.length > 500 || /[\r\n]/.test(note)) {
    throw new Error("La nota de revisión debe ser una línea de entre 1 y 500 caracteres.");
  }
  const evidenceUrl = z.string().url().max(500).refine((value) => {
    const url = new URL(value);
    const authority = value.match(/^https:\/\/([^/?#]+)/i)?.[1]?.toLowerCase();
    return url.protocol === "https:"
      && !url.username
      && !url.password
      && !url.port
      && authority === url.hostname
      && /^(?:[a-z0-9-]+\.)*(?:gov\.co|edu\.co|coop)$/.test(url.hostname)
      && !/[\r\n]/.test(value);
  }, "La evidencia debe ser una URL HTTPS de un dominio institucional permitido.").parse(input.evidenceUrl);
  if (!/^[A-Za-z0-9]([A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(input.reviewedBy)) {
    throw new Error("La identidad del revisor no es válida.");
  }
  if (!/^\d{1,20}$/.test(input.workflowRunId)) {
    throw new Error("El identificador de ejecución no es válido.");
  }

  const [relations] = resultRows(await db.execute(sql`
    select
      to_regclass('public.opportunity_discovery_items') as items_relation,
      to_regclass('public.opportunity_discovery_reviews') as reviews_relation
  `));
  if (!relations || relations.items_relation === null || relations.items_relation === undefined) {
    throw new Error("Aplica la migración 0019 antes de revisar candidatos de oportunidades.");
  }
  if (relations.reviews_relation === null || relations.reviews_relation === undefined) {
    throw new Error("Aplica la migración 0023 antes de registrar decisiones de candidatos.");
  }

  const [candidate] = resultRows(await db.execute(sql`
    select source_excerpt from opportunity_discovery_items
    where source_item_key = ${sourceItemKey}
      and status = 'needs_review'::opportunity_discovery_item_status
      and proposal is not null
  `));
  if (typeof candidate?.source_excerpt !== "string") {
    throw new Error("El candidato no está pendiente de revisión humana.");
  }
  const sourceExcerptSha256 = createHash("sha256").update(candidate.source_excerpt).digest("hex");

  const rows = resultRows(await db.execute(sql`
    with previous_review as (
      select review.id, review.source_item_key, item.source_key,
        review.decision, review.note, review.evidence_url, review.reviewed_by
      from opportunity_discovery_reviews review
      join opportunity_discovery_items item using (source_item_key)
      where review.workflow_run_id = ${input.workflowRunId}
    ), candidate as (
      select source_item_key, source_key
      from opportunity_discovery_items
      where source_item_key = ${sourceItemKey}
        and status = 'needs_review'::opportunity_discovery_item_status
        and proposal is not null
        and source_excerpt = ${candidate.source_excerpt}
    ), recorded as (
      insert into opportunity_discovery_reviews (
        source_item_key, decision, note, evidence_url, source_excerpt_sha256,
        reviewed_by, workflow_run_id
      )
      select candidate.source_item_key, ${input.decision}, ${note}, ${evidenceUrl},
        ${sourceExcerptSha256},
        ${input.reviewedBy}, ${input.workflowRunId}
      from candidate
      on conflict (workflow_run_id) do nothing
      returning id, source_item_key, decision, note, evidence_url, reviewed_by
    )
    select id, source_item_key, candidate.source_key, decision, note, evidence_url,
      reviewed_by, false as already_recorded
    from recorded
    join candidate using (source_item_key)
    union all
    select id, source_item_key, source_key, decision, note, evidence_url,
      reviewed_by, true as already_recorded
    from previous_review
  `));
  const [row] = rows;
  if (!row) throw new Error("El candidato no está pendiente de revisión humana.");
  if (
    row.source_item_key !== sourceItemKey
    || row.decision !== input.decision
    || row.note !== note
    || row.evidence_url !== evidenceUrl
    || row.reviewed_by !== input.reviewedBy
  ) {
    throw new Error("La ejecución ya contiene una decisión distinta.");
  }
  if (typeof row.source_key !== "string") {
    throw new Error("No se pudo identificar la fuente del candidato revisado.");
  }
  return {
    sourceItemKey,
    sourceKey: row.source_key,
    decision: input.decision,
    alreadyRecorded: row.already_recorded === true,
  };
}
