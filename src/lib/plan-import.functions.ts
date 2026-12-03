import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { recognizePlanImage } from "./plan-import.server";

const Input = z.object({
  // A downscaled JPEG/PNG data URL prepared in the browser; the cap keeps one request small.
  image: z
    .string()
    .max(6_000_000)
    .regex(/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/),
  knownColumns: z.array(z.object({ group: z.string().max(60), title: z.string().max(60) })).max(40),
});

/** Public by design (the app has no sign-in): it only reads the picture it is sent and stores nothing. */
export const recognizePlanPage = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }) => recognizePlanImage(data.image, data.knownColumns));
