ALTER TABLE opportunity_discovery_items
  ADD COLUMN retrieved_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN source_kind text NOT NULL DEFAULT 'socrata_catalog',
  ADD COLUMN permission_status text NOT NULL DEFAULT 'open_data_license';
--> statement-breakpoint
UPDATE opportunity_discovery_items
SET source_kind = 'official_html',
    permission_status = 'facts_and_citations_only'
WHERE source_url LIKE 'https://prosperidadsocial.gov.co/%'
   OR source_url LIKE 'https://cooprudea.coop/%';
--> statement-breakpoint
UPDATE opportunity_discovery_items
SET proposal = proposal || jsonb_build_object(
  'region', null,
  'actionUrl', null,
  'sourceKind', source_kind,
  'dateEvidence', '[]'::jsonb
)
WHERE proposal IS NOT NULL;
--> statement-breakpoint
ALTER TABLE opportunity_discovery_items
  DROP CONSTRAINT opportunity_discovery_items_source_url;
--> statement-breakpoint
ALTER TABLE opportunity_discovery_items
  ADD CONSTRAINT opportunity_discovery_items_source_url CHECK (
    left(source_url, 8) = 'https://'
    AND split_part(source_url, '/', 3) IN (
      'www.datos.gov.co', 'prosperidadsocial.gov.co', 'cooprudea.coop'
    )
    AND position('@' IN split_part(source_url, '/', 3)) = 0
  );
--> statement-breakpoint
ALTER TABLE opportunity_discovery_items
  ADD CONSTRAINT opportunity_discovery_items_source_kind CHECK (
    source_kind IN ('official_html', 'socrata_catalog', 'public_api', 'rss', 'atom', 'sitemap')
  );
--> statement-breakpoint
ALTER TABLE opportunity_discovery_items
  ADD CONSTRAINT opportunity_discovery_items_permission_status CHECK (
    permission_status IN ('open_data_license', 'facts_and_citations_only', 'permission_required')
  );
--> statement-breakpoint
CREATE INDEX opportunity_discovery_items_source_kind_idx
  ON opportunity_discovery_items (source_kind, status, updated_at);
--> statement-breakpoint
CREATE INDEX opportunity_discovery_items_edition_idx
  ON opportunity_discovery_items (edition_identifier, id);
