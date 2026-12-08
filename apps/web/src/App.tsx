import { useCallback, useEffect, useState } from "react";
import type { CreateResumeRequest, JsonResumeDocument, ResumeRecord, ResumeVisibility } from "@shared/index.js";
import { getRoles, getUser, initializeAuth, login, logout } from "@/auth/keycloak";
import { resumeApi } from "@/api/resumes";
import "./styles.css";

const blankResume: JsonResumeDocument = { basics: { name: "", label: "", email: "", phone: "", summary: "", profiles: [] }, work: [], education: [], skills: [], projects: [] };
const messageOf = (error: unknown): string => error instanceof Error ? error.message : "Something went wrong";

export const App = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [busy, setBusy] = useState(true);
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [selected, setSelected] = useState<ResumeRecord | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [publicSlug, setPublicSlug] = useState("");
  const [publicResume, setPublicResume] = useState<JsonResumeDocument | null>(null);

  const refresh = useCallback(async () => {
    setBusy(true);
    try { setResumes(await resumeApi.list()); setError(""); }
    catch (caught) { setError(messageOf(caught)); }
    finally { setBusy(false); }
  }, []);

  useEffect(() => {
    void initializeAuth().then((loggedIn) => { setAuthenticated(loggedIn); if (loggedIn) void refresh(); })
      .catch((caught: unknown) => setError(messageOf(caught))).finally(() => setBusy(false));
  }, [refresh]);

  const create = async () => {
    try {
      const input: CreateResumeRequest = { title: "My resume", visibility: "private", resume: blankResume };
      const record = await resumeApi.create(input);
      setResumes((current) => [record, ...current]);
      setSelected(record);
      setNotice("Resume created");
    } catch (caught) { setError(messageOf(caught)); }
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    try {
      const saved = await resumeApi.update(selected.id, {
        title: selected.title,
        slug: selected.slug,
        visibility: selected.visibility,
        resume: selected.resume,
        version: selected.version
      });
      setSelected(saved);
      setResumes((current) => current.map((item) => item.id === saved.id ? saved : item));
      setNotice("Changes saved");
      setError("");
    } catch (caught) { setError(messageOf(caught)); }
  };

  const remove = async (record: ResumeRecord) => {
    if (!window.confirm(`Delete “${record.title}”? This cannot be undone.`)) return;
    try {
      await resumeApi.remove(record.id);
      setResumes((current) => current.filter((item) => item.id !== record.id));
      if (selected?.id === record.id) setSelected(null);
      setNotice("Resume deleted");
    } catch (caught) { setError(messageOf(caught)); }
  };

  const updateResume = (field: string, value: string) => {
    if (!selected) return;
    setSelected({ ...selected, resume: { ...selected.resume, basics: { ...selected.resume.basics, [field]: value } } });
  };

  const loadPublic = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try { setPublicResume(await resumeApi.publicResume(publicSlug)); setError(""); }
    catch (caught) { setPublicResume(null); setError(messageOf(caught)); }
  };

  if (!authenticated) return <main className="login"><section className="card"><p className="eyebrow">RESUME STUDIO</p><h1>Your experience, clearly told.</h1><p>Sign in securely to build, manage, and share JSON Resume-compatible CVs.</p><button onClick={() => void login()}>Continue with Keycloak</button><PublicLookup slug={publicSlug} onSlug={setPublicSlug} onSubmit={loadPublic} resume={publicResume} /></section></main>;

  const user = getUser();
  const roles = getRoles();
  return <main className="app-shell">
    <header className="topbar"><div><p className="eyebrow">RESUME STUDIO</p><h1>My resumes</h1></div><div className="account"><span>{user?.preferred_username ?? user?.email ?? "Signed in"}</span><button className="secondary" onClick={() => void logout()}>Sign out</button></div></header>
    <section className="toolbar"><p>Manage your CVs. Each document is stored in the JSON Resume format.</p><button onClick={() => void create()}>＋ New resume</button></section>
    {error && <div role="alert" className="alert">{error}</div>}{notice && <p role="status" className="notice">{notice}</p>}
    <div className="layout"><aside className="card resume-list"><h2>Your documents</h2>{busy ? <p>Loading…</p> : resumes.length === 0 ? <p>No resumes yet. Create one to get started.</p> : resumes.map((record) => <article className={`resume-item ${selected?.id === record.id ? "active" : ""}`} key={record.id}><button className="item-select" onClick={() => setSelected(record)}><strong>{record.title}</strong><small>{record.visibility} · v{record.version}</small></button><button aria-label={`Delete ${record.title}`} className="icon-button" onClick={() => void remove(record)}>×</button></article>)}{roles.includes("resume-admin") && <p className="admin-label">Administrator role enabled</p>}</aside>
    <section className="card editor"><h2>{selected ? "Edit resume" : "Resume editor"}</h2>{!selected ? <p>Select a document or create a resume.</p> : <form onSubmit={(event) => void save(event)}>
      <label>Document title<input required maxLength={200} value={selected.title} onChange={(event) => setSelected({ ...selected, title: event.target.value })} /></label>
      <label>Public URL slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={selected.slug} onChange={(event) => setSelected({ ...selected, slug: event.target.value })} /></label>
      <label>Visibility<select value={selected.visibility} onChange={(event) => setSelected({ ...selected, visibility: event.target.value as ResumeVisibility })}><option value="private">Private</option><option value="public">Public</option><option value="unlisted">Unlisted</option></select></label>
      <div className="form-grid"><label>Name<input value={selected.resume.basics?.name ?? ""} onChange={(event) => updateResume("name", event.target.value)} /></label><label>Professional headline<input value={selected.resume.basics?.label ?? ""} onChange={(event) => updateResume("label", event.target.value)} /></label><label>Email<input type="email" value={selected.resume.basics?.email ?? ""} onChange={(event) => updateResume("email", event.target.value)} /></label><label>Phone<input value={selected.resume.basics?.phone ?? ""} onChange={(event) => updateResume("phone", event.target.value)} /></label></div>
      <label>Summary<textarea rows={5} value={selected.resume.basics?.summary ?? ""} onChange={(event) => updateResume("summary", event.target.value)} /></label>
      <label>JSON Resume document<textarea className="json-editor" rows={12} value={JSON.stringify(selected.resume, null, 2)} onChange={(event) => { try { const parsed = JSON.parse(event.target.value) as JsonResumeDocument; setSelected({ ...selected, resume: parsed }); } catch { /* preserve editable text; JSON is applied once valid */ } }} /></label>
      <div className="button-row"><button type="submit">Save changes</button><button type="button" className="secondary" onClick={() => void refresh()}>Refresh</button></div>
      {selected.visibility === "public" && <p className="share-link">Public endpoint: <code>/api/v1/public/resumes/{selected.slug}</code></p>}
    </form>}</section></div>
    <section className="card public-lookup"><h2>Preview a public resume</h2><PublicLookup slug={publicSlug} onSlug={setPublicSlug} onSubmit={loadPublic} resume={publicResume} /></section>
  </main>;
};

const PublicLookup = ({ slug, onSlug, onSubmit, resume }: { slug: string; onSlug: (slug: string) => void; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void; resume: JsonResumeDocument | null }) => <><form className="lookup-form" onSubmit={onSubmit}><label className="visually-hidden" htmlFor="public-slug">Public resume slug</label><input id="public-slug" placeholder="public-resume-slug" value={slug} onChange={(event) => onSlug(event.target.value)} /><button className="secondary">Preview public resume</button></form>{resume && <article className="public-preview"><h3>{resume.basics?.name ?? "Resume"}</h3>{resume.basics?.label && <p>{resume.basics.label}</p>}{resume.basics?.summary && <p>{resume.basics.summary}</p>}</article>}</>;
