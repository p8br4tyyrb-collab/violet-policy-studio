// Saved templates live in this browser only (the user chose no sign-in). Call these from effects
// and event handlers, never during render.
import { clonePoster, newId, type PosterData } from "./poster-data";

export interface SavedPoster {
  id: string;
  name: string;
  updatedAt: number;
  data: PosterData;
}

export interface Draft {
  currentId: string | null;
  name: string;
  data: PosterData;
}

const LIBRARY_KEY = "poster-library-v1";
const DRAFT_KEY = "poster-draft-v1";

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
export function savePoster(id: string | null, name: string, data: PosterData): SavedPoster | null {
  const all = listPosters();
  const entry: SavedPoster = { id: id ?? newId(), name: name.trim() || "未命名模板", updatedAt: Date.now(), data: clonePoster(data) };
  const next = [entry, ...all.filter((p) => p.id !== entry.id)];
  return write(LIBRARY_KEY, next) ? entry : null;
}

export function duplicatePoster(name: string, data: PosterData): SavedPoster | null {
  return savePoster(null, `${name.trim() || "未命名模板"} 副本`, data);
}

export function deletePoster(id: string): void {
  write(LIBRARY_KEY, listPosters().filter((p) => p.id !== id));
}

export function loadDraft(): Draft | null {
  const d = read<Draft>(DRAFT_KEY);
  return d && d.data && Array.isArray(d.data.table?.rows) ? d : null;
}

export function saveDraft(draft: Draft): void {
  write(DRAFT_KEY, draft);
}
