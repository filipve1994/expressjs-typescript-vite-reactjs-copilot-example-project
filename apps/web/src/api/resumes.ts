import type { CreateResumeRequest, JsonResumeDocument, ResumeRecord, UpdateResumeRequest } from "@shared/index.js";
import { getToken } from "@/auth/keycloak";

const apiBase = import.meta.env.VITE_API_BASE_URL ?? "";

const request = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  const token = await getToken();
  const response = await fetch(`${apiBase}/api/v1${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...init.headers }
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => undefined) as { error?: { message?: string } } | undefined;
    throw new Error(payload?.error?.message ?? `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json() as { data: T }).data;
};

export const resumeApi = {
  list: (): Promise<ResumeRecord[]> => request("/resumes"),
  get: (id: string): Promise<ResumeRecord> => request(`/resumes/${encodeURIComponent(id)}`),
  create: (input: CreateResumeRequest): Promise<ResumeRecord> => request("/resumes", { method: "POST", body: JSON.stringify(input) }),
  update: (id: string, input: UpdateResumeRequest): Promise<ResumeRecord> => request(`/resumes/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(input) }),
  remove: (id: string): Promise<void> => request(`/resumes/${encodeURIComponent(id)}`, { method: "DELETE" }),
  publicResume: async (slug: string): Promise<JsonResumeDocument> => {
    const response = await fetch(`${apiBase}/api/v1/public/resumes/${encodeURIComponent(slug)}`);
    if (!response.ok) throw new Error("Public resume not found");
    return (await response.json() as { data: JsonResumeDocument }).data;
  }
};
