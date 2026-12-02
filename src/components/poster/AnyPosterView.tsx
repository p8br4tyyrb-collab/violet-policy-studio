import { forwardRef } from "react";
import { isRed, type AnyPoster } from "@/lib/poster-templates";
import { Poster } from "./Poster";
import { RedPoster } from "./RedPoster";

/** Renders a poster with the template its data belongs to. */
export const AnyPosterView = forwardRef<HTMLDivElement, { data: AnyPoster }>(function AnyPosterView({ data }, ref) {
  return isRed(data) ? <RedPoster ref={ref} data={data} /> : <Poster ref={ref} data={data} />;
});
