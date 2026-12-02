import { describe, expect, it } from "vitest";
import { addColumn, addRow, createDefaultPoster, deleteColumn, deleteRow, setCell } from "@/lib/poster-data";

describe("poster table editing", () => {
  const table = createDefaultPoster().table;

  it("adds a row with one empty cell per column", () => {
    const next = addRow(table);
    expect(next.rows).toHaveLength(table.rows.length + 1);
    expect(next.rows.at(-1)?.cells).toHaveLength(table.columns.length);
  });

  it("inserts a row right below the chosen row", () => {
    const next = addRow(table, 0);
    expect(next.rows[0]?.id).toBe(table.rows[0]?.id);
    expect(next.rows[2]?.id).toBe(table.rows[1]?.id);
    expect(next.rows[1]?.cells.every((c) => c.text === "")).toBe(true);
  });

  it("deletes only the chosen row", () => {
    const next = deleteRow(table, 1);
    expect(next.rows).toHaveLength(table.rows.length - 1);
    expect(next.rows.some((r) => r.id === table.rows[1]?.id)).toBe(false);
  });

  it("edits a single cell and leaves the others alone", () => {
    const next = setCell(table, 0, 3, { text: "99999" });
    expect(next.rows[0]?.cells[3]?.text).toBe("99999");
    expect(next.rows[0]?.cells[2]?.text).toBe("200000");
    expect(next.rows[1]?.cells[3]?.text).toBe("200546");
  });

  it("keeps every row aligned when columns are added or deleted", () => {
    const more = addColumn(table);
    expect(more.rows.every((r) => r.cells.length === more.columns.length)).toBe(true);
    const less = deleteColumn(table, 0);
    expect(less.columns).toHaveLength(table.columns.length - 1);
    expect(less.rows.every((r) => r.cells.length === less.columns.length)).toBe(true);
    expect(less.rows[0]?.cells[0]?.text).toBe("41");
    expect(less.leadCount).toBe(1);
  });
});

describe("poster templates", () => {
  it("tints one whole row and can clear it again", async () => {
    const { setRowTone } = await import("@/lib/poster-data");
    const table = createDefaultPoster().table;
    const gold = setRowTone(table, 2, "gold");
    expect(gold.rows[2]?.tone).toBe("gold");
    expect(gold.rows[1]?.tone).toBeUndefined();
    expect("tone" in (setRowTone(gold, 2, null).rows[2] ?? {})).toBe(false);
  });

  it("treats posters saved before the second template as purple", async () => {
    const { templateOf, defaultWork } = await import("@/lib/poster-templates");
    expect(templateOf(createDefaultPoster())).toBe("purple");
    const red = defaultWork("red").data;
    expect(templateOf(red)).toBe("red");
    expect(red.table.rows.every((r) => r.cells.length === red.table.columns.length)).toBe(true);
  });
});
