// Saved templates live in this browser only (the user chose no sign-in). Call these from effects
// and event handlers, never during render.
import { clonePoster, newId } from "./poster-data";
import { TEMPLATES, templateOf, type AnyPoster, type TemplateId, type Work } from "./poster-templates";

export interface SavedPoster {
  id: string;
  name: string;
  updatedAt: number;
  data: AnyPoster;
}

/** What is restored on the next visit: the open template and each template's working copy. */
export interface Workspace {
  active: TemplateId;
  work: Partial<Record<TemplateId, Work>>;
}

const LIBRARY_KEY = "poster-library-v1";
const LEGACY_DRAFT_KEY = "poster-draft-v1"; // single purple working copy, from before the second template
const WORKSPACE_KEY = "poster-workspace-v2";

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function listPosters(): SavedPoster[] {
  return (read<SavedPoster[]>(LIBRARY_KEY) ?? []).sort((a, b) => b.updatedAt - a.updatedAt);
}

/** Saves over the poster with this id, or adds a new one when id is null. Returns the saved entry. */
export function savePoster(id: string | null, name: string, data: AnyPoster): SavedPoster | null {
  const all = listPosters();
  const entry: SavedPoster = { id: id ?? newId(), name: name.trim() || "未命名模板", updatedAt: Date.now(), data: clonePoster(data) };
  const next = [entry, ...all.filter((p) => p.id !== entry.id)];
  return write(LIBRARY_KEY, next) ? entry : null;
}

export function duplicatePoster(name: string, data: AnyPoster): SavedPoster | null {
  return savePoster(null, `${name.trim() || "未命名模板"} 副本`, data);
}

export function deletePoster(id: string): void {
  write(LIBRARY_KEY, listPosters().filter((p) => p.id !== id));
}

function validWork(w: Work | null | undefined, id: TemplateId): w is Work {
  return !!w && !!w.data && Array.isArray(w.data.table?.rows) && templateOf(w.data) === id;
}

export function loadWorkspace(): Workspace | null {
  const saved = read<Workspace>(WORKSPACE_KEY);
  if (saved && saved.work) {
    const work: Partial<Record<TemplateId, Work>> = {};
    for (const t of TEMPLATES) {
      const w = saved.work[t.id];
      if (validWork(w, t.id)) work[t.id] = w;
    }
    return { active: saved.active === "red" ? "red" : "purple", work };
  }
  const legacy = read<Work>(LEGACY_DRAFT_KEY);
  return validWork(legacy, "purple") ? { active: "purple", work: { purple: legacy } } : null;
}

export function saveWorkspace(workspace: Workspace): void {
  write(WORKSPACE_KEY, workspace);
}
