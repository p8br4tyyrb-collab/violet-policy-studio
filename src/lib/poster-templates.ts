// Registry of poster templates: which data shape belongs to which template, and each one's starting content.
import { createDefaultPoster, type PosterData } from "./poster-data";
import { createDefaultRedPoster, type RedPosterData } from "./poster-red-data";

export type TemplateId = "purple" | "red";
export type AnyPoster = PosterData | RedPosterData;

/** One template's working copy: the poster being edited and the saved entry it came from. */
export interface Work {
  currentId: string | null;
  name: string;
  data: AnyPoster;
}

export const TEMPLATES: Array<{ id: TemplateId; label: string; defaultName: string }> = [
  { id: "purple", label: "紫色年金模板", defaultName: "太平优享一生年金" },
  { id: "red", label: "红色寿险模板", defaultName: "太平鸿瑞金生B款终身寿险" },
];

export function isRed(data: AnyPoster): data is RedPosterData {
  return data.template === "red";
}

/** Posters saved before the second template existed carry no template field and are purple. */
export function templateOf(data: AnyPoster): TemplateId {
  return isRed(data) ? "red" : "purple";
}

export function templateLabel(id: TemplateId): string {
  return TEMPLATES.find((t) => t.id === id)?.label ?? "";
}

export function defaultWork(id: TemplateId): Work {
  const name = TEMPLATES.find((t) => t.id === id)?.defaultName ?? "";
  return { currentId: null, name, data: id === "red" ? createDefaultRedPoster() : createDefaultPoster() };
}

export function defaultWorkspace(): Record<TemplateId, Work> {
  return { purple: defaultWork("purple"), red: defaultWork("red") };
}
