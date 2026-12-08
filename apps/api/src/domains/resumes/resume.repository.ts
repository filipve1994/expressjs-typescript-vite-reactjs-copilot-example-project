import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { pool } from "@/db/client.js";
import type { JsonResumeDocument, ResumeRecord, ResumeVisibility } from "@shared/index.js";

interface DbResume {
  id: string;
  owner_subject: string;
  slug: string;
  title: string;
  resume: JsonResumeDocument;
  visibility: ResumeVisibility;
  version: number;
  created_at: Date;
  updated_at: Date;
}

const mapResume = (row: DbResume): ResumeRecord => ({
  id: row.id,
  ownerSubject: row.owner_subject,
  slug: row.slug,
  title: row.title,
  resume: row.resume,
  visibility: row.visibility,
  version: row.version,
  createdAt: row.created_at.toISOString(),
  updatedAt: row.updated_at.toISOString()
});

export const resumeRepository = {
  async list(ownerSubject: string): Promise<ResumeRecord[]> {
    const result = await pool.query<DbResume>(
      "SELECT * FROM resumes WHERE owner_subject = $1 ORDER BY updated_at DESC",
      [ownerSubject]
    );
    return result.rows.map(mapResume);
  },

  async findOwned(ownerSubject: string, id: string): Promise<ResumeRecord | null> {
    const result = await pool.query<DbResume>(
      "SELECT * FROM resumes WHERE owner_subject = $1 AND id = $2",
      [ownerSubject, id]
    );
    return result.rows[0] ? mapResume(result.rows[0]) : null;
  },

  async listAll(): Promise<ResumeRecord[]> {
    const result = await pool.query<DbResume>("SELECT * FROM resumes ORDER BY updated_at DESC LIMIT 500");
    return result.rows.map(mapResume);
  },

  async findPublic(slug: string): Promise<ResumeRecord | null> {
    const result = await pool.query<DbResume>(
      "SELECT * FROM resumes WHERE slug = $1 AND visibility = 'public' LIMIT 1",
      [slug]
    );
    return result.rows[0] ? mapResume(result.rows[0]) : null;
  },

  async create(input: {
    ownerSubject: string;
    title: string;
    slug: string;
    visibility: ResumeVisibility;
    resume: JsonResumeDocument;
  }): Promise<ResumeRecord> {
    const result = await pool.query<DbResume>(
      `INSERT INTO resumes (id, owner_subject, title, slug, visibility, resume)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb) RETURNING *`,
      [randomUUID(), input.ownerSubject, input.title, input.slug, input.visibility, JSON.stringify(input.resume)]
    );
    return mapResume(result.rows[0]!);
  },

  async update(input: {
    ownerSubject: string;
    id: string;
    version: number;
    title?: string;
    slug?: string;
    visibility?: ResumeVisibility;
    resume?: JsonResumeDocument;
  }): Promise<ResumeRecord | null> {
    const result = await pool.query<DbResume>(
      `UPDATE resumes SET
         title = COALESCE($1, title), slug = COALESCE($2, slug),
         visibility = COALESCE($3, visibility), resume = COALESCE($4::jsonb, resume),
         version = version + 1, updated_at = now()
       WHERE owner_subject = $5 AND id = $6 AND version = $7
       RETURNING *`,
      [input.title ?? null, input.slug ?? null, input.visibility ?? null,
        input.resume === undefined ? null : JSON.stringify(input.resume), input.ownerSubject, input.id, input.version]
    );
    return result.rows[0] ? mapResume(result.rows[0]) : null;
  },

  async remove(ownerSubject: string, id: string): Promise<boolean> {
    const result = await pool.query(
      "DELETE FROM resumes WHERE owner_subject = $1 AND id = $2",
      [ownerSubject, id]
    );
    return result.rowCount === 1;
  }
};
