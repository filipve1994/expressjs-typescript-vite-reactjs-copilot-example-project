export type ResumeVisibility = "private" | "public" | "unlisted";

export interface JsonResumeLocation {
  address?: string;
  postalCode?: string;
  city?: string;
  countryCode?: string;
  region?: string;
}

export interface JsonResumeProfile {
  network?: string;
  username?: string;
  url?: string;
}

export interface JsonResumeBasics {
  name?: string;
  label?: string;
  image?: string;
  email?: string;
  phone?: string;
  url?: string;
  summary?: string;
  location?: JsonResumeLocation;
  profiles?: JsonResumeProfile[];
}

export interface JsonResumeDocument {
  $schema?: string;
  basics?: JsonResumeBasics;
  work?: Record<string, unknown>[];
  volunteer?: Record<string, unknown>[];
  education?: Record<string, unknown>[];
  awards?: Record<string, unknown>[];
  certificates?: Record<string, unknown>[];
  publications?: Record<string, unknown>[];
  skills?: Record<string, unknown>[];
  languages?: Record<string, unknown>[];
  interests?: Record<string, unknown>[];
  references?: Record<string, unknown>[];
  projects?: Record<string, unknown>[];
  meta?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface ResumeRecord {
  id: string;
  ownerSubject: string;
  slug: string;
  title: string;
  resume: JsonResumeDocument;
  visibility: ResumeVisibility;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateResumeRequest {
  title: string;
  slug?: string;
  visibility?: ResumeVisibility;
  resume: JsonResumeDocument;
}

export interface UpdateResumeRequest {
  title?: string;
  slug?: string;
  visibility?: ResumeVisibility;
  resume?: JsonResumeDocument;
  version?: number;
}
