// Server-only: reads one plan-sheet picture with the AI Gateway and returns its table exactly as printed.
import { GatewayError, PaymentRequiredError, RateLimitError, streamResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import type { PageColumn, PageResult } from "./plan-import";

const INSTRUCTIONS = `You transcribe benefit-illustration tables (保险计划书利益演示表) from a photo or screenshot. You are a careful copyist, not an analyst.

Rules:
- Copy every data row of the table that is fully visible, top to bottom. Skip a row that is cut off by the edge of the picture.
- Copy the column headers exactly as printed, left to right. For a two-level header put the upper spanning label in "group" and the lower label in "title"; use "" for group when there is none. Do not rename, translate, merge, split, reorder or drop columns, and do not add columns that are not printed.
- Every row must have exactly one entry per column, in column order. A cell that is printed blank or as a dash is "" or the dash as printed.
- Copy numbers character by character as printed (keep %, decimal points and minus signs; drop thousands separators only).
- NEVER guess, calculate, extrapolate, round or fill in a value from neighbouring rows or from what would be plausible. If any character of a cell is blurred, covered, cut off, or you are not sure of it, write only the characters you can read with a "?" in place of each unreadable character (or "" if nothing is readable) and add that cell's zero-based column index to the row's "uncertain" list.
- If the picture shows no header row, set header_visible to false. If a column list from the previous picture is supplied and this picture's rows have the same number of columns, return that list as "columns"; otherwise return columns with empty titles, one per printed column.
- If the picture contains no such table, set table_found to false and return empty lists.
- Ignore text outside the table.`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["table_found", "header_visible", "columns", "rows"],
  properties: {
    table_found: { type: "boolean" },
    header_visible: { type: "boolean" },
    columns: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["group", "title"],
        properties: { group: { type: "string" }, title: { type: "string" } },
      },
    },
    rows: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["cells", "uncertain"],
        properties: {
          cells: { type: "array", items: { type: "string" } },
          uncertain: { type: "array", items: { type: "integer" } },
        },
      },
    },
  },
} as const;

const Output = z.object({
  table_found: z.boolean(),
  header_visible: z.boolean(),
  columns: z.array(z.object({ group: z.string(), title: z.string() })),
  rows: z.array(z.object({ cells: z.array(z.string()), uncertain: z.array(z.number()) })),
});

export type RecognizeResult = { ok: true; page: PageResult } | { ok: false; error: string };

export async function recognizePlanImage(image: string, knownColumns: PageColumn[]): Promise<RecognizeResult> {
  const hint = knownColumns.length
    ? `Column list from the previous picture, in order: ${JSON.stringify(knownColumns)}`
    : "No column list from a previous picture.";
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6.1-sol",
      instructions: INSTRUCTIONS,
      reasoning: { effort: "low" },
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: hint },
            { type: "input_image", image_url: image, detail: "high" },
          ],
        },
      ],
      text: { format: { type: "json_schema", name: "plan_table", schema: SCHEMA, strict: true } },
    });
    let text = "";
    let refused = false;
    let complete = false;
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
      else if (event.type === "response.refusal.done") refused = true;
      else if (event.type === "response.completed") complete = true;
    }
    if (refused) return { ok: false, error: "这张图片无法识别，请换一张再试" };
    if (!complete) return { ok: false, error: "识别中断，这张图片的内容可能过多，请分成几张再上传" };
    const parsed = Output.safeParse(JSON.parse(text));
    if (!parsed.success) return { ok: false, error: "识别结果格式有误，请重试" };
    const out = parsed.data;
    if (!out.table_found || out.rows.length === 0) return { ok: false, error: "这张图片里没有找到数据表" };
    return {
      ok: true,
      page: {
        headerVisible: out.header_visible && out.columns.some((c) => c.title.trim() !== ""),
        columns: out.columns,
        rows: out.rows.map((r) => ({
          cells: r.cells,
          uncertain: r.uncertain.filter((i) => Number.isInteger(i) && i >= 0 && i < r.cells.length),
        })),
      },
    };
  } catch (error) {
    if (error instanceof PaymentRequiredError) return { ok: false, error: "AI 识别额度已用完，请补充额度后再试" };
    if (error instanceof RateLimitError) return { ok: false, error: "识别请求过于频繁，请稍后再试" };
    if (error instanceof GatewayError) {
      console.error("plan image recognition failed", error.code, error.httpStatus, error.ids);
      return { ok: false, error: "识别服务暂时不可用，请稍后重试" };
    }
    console.error("plan image recognition failed", error);
    return { ok: false, error: "识别失败，请重试" };
  }
}
