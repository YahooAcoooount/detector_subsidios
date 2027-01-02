CREATE TABLE opportunity_discovery_reviews (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source_item_key text NOT NULL
    REFERENCES opportunity_discovery_items (source_item_key),
  decision text NOT NULL,
  note text NOT NULL,
  evidence_url text NOT NULL,
  source_excerpt_sha256 text NOT NULL,
  reviewed_by text NOT NULL,
  workflow_run_id text NOT NULL UNIQUE,
  checked_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT opportunity_discovery_reviews_decision
    CHECK (decision IN ('verified_for_follow_up', 'not_an_opportunity', 'needs_more_evidence')),
  CONSTRAINT opportunity_discovery_reviews_note
    CHECK (length(trim(note)) BETWEEN 1 AND 500 AND note !~ E'[\r\n]'),
  CONSTRAINT opportunity_discovery_reviews_evidence_url
    CHECK (
      left(evidence_url, 8) = 'https://'
      AND length(evidence_url) <= 500
      AND length(split_part(evidence_url, '/', 3)) > 0
      AND position('@' IN split_part(evidence_url, '/', 3)) = 0
      AND split_part(evidence_url, '/', 3) ~ '^(?:[A-Za-z0-9-]+\.)*(?:gov\.co|edu\.co|coop)$'
      AND evidence_url !~ E'[\r\n]'
    ),
  CONSTRAINT opportunity_discovery_reviews_excerpt_hash
    CHECK (source_excerpt_sha256 ~ '^[0-9a-f]{64}$'),
  CONSTRAINT opportunity_discovery_reviews_reviewer
    CHECK (reviewed_by ~ '^[A-Za-z0-9]([A-Za-z0-9-]{0,37}[A-Za-z0-9])?$'),
  CONSTRAINT opportunity_discovery_reviews_run_id
    CHECK (workflow_run_id ~ '^[0-9]{1,20}$')
);
--> statement-breakpoint
CREATE INDEX opportunity_discovery_reviews_history_idx
  ON opportunity_discovery_reviews (source_item_key, checked_at, id);
