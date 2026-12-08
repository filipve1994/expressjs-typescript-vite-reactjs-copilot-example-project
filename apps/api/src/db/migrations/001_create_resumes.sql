CREATE TABLE IF NOT EXISTS schema_migrations (
  name TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_subject TEXT NOT NULL,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  resume JSONB NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'private'
    CHECK (visibility IN ('private', 'public', 'unlisted')),
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT resumes_owner_slug_unique UNIQUE (owner_subject, slug)
);

CREATE INDEX IF NOT EXISTS resumes_owner_subject_idx ON resumes(owner_subject);
CREATE INDEX IF NOT EXISTS resumes_visibility_slug_idx ON resumes(visibility, slug);
CREATE INDEX IF NOT EXISTS resumes_resume_gin_idx ON resumes USING GIN (resume);

INSERT INTO schema_migrations (name)
VALUES ('001_create_resumes.sql')
ON CONFLICT (name) DO NOTHING;
