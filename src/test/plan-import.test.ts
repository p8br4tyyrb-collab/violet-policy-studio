import { describe, expect, it } from "vitest";
import {
  countUncertain,
  keyYearRowIds,
  mergePages,
  toPosterTable,
  yearGaps,
  yearColumnIndex,
  type PageResult,
} from "@/lib/plan-import";
import { createDefaultPoster } from "@/lib/poster-data";

const page = (rows: string[][], uncertain: number[][] = [], header = true): PageResult => ({
  headerVisible: header,
  columns: [
    { group: "保证利益", title: "年度" },
    { group: "保证利益", title: "现金价值" },
    { group: "预期利益", title: "生存总利益" },
  ],
  rows: rows.map((cells, i) => ({ cells, uncertain: uncertain[i] ?? [] })),
});

describe("plan sheet import", () => {
  it("merges pages by policy year and keeps the printed column names", () => {
    const draft = mergePages([
      page([
        ["1", "100", "110"],
        ["2", "200", "220"],
      ]),
      page(
        [
          ["3", "300", "330"],
          ["4", "400", "440"],
        ],
        [],
        false,
      ),
    ]);
    expect(draft.columns.map((c) => c.title)).toEqual(["年度", "现金价值", "生存总利益"]);
    expect(draft.rows.map((r) => r.cells[0]?.text)).toEqual(["1", "2", "3", "4"]);
    expect(draft.rows[2]?.cells[1]?.text).toBe("300");
  });

  it("sorts pages that arrive out of order and de-duplicates a repeated year", () => {
    const draft = mergePages([
      page([
        ["5", "500", "550"],
        ["6", "600", "660"],
      ]),
      page([
        ["1", "100", "110"],
        ["2", "200", "220"],
      ]),
      page([
        ["2", "200", "220"],
        ["3", "300", "330"],
      ]),
    ]);
    expect(draft.rows.map((r) => r.cells[0]?.text)).toEqual(["1", "2", "3", "5", "6"]);
    expect(draft.rows).toHaveLength(5);
  });

  it("never invents a value: uncertain stays uncertain and blanks stay blank", () => {
    const draft = mergePages([
      page(
        [
          ["1", "?", ""],
          ["2", "2?0", "220"],
        ],
        [[1, 2], [1]],
      ),
    ]);
    expect(draft.rows[0]?.cells[1]).toEqual({ text: "?", uncertain: true });
    expect(draft.rows[0]?.cells[2]).toEqual({ text: "", uncertain: true });
    expect(draft.rows[1]?.cells[1]).toEqual({ text: "2?0", uncertain: true });
    expect(countUncertain(draft)).toBe(3);
  });

  it("a certain reading wins over an uncertain duplicate; conflicts are flagged", () => {
    const draft = mergePages([page([["2", "", "2?0"]], [[1, 2]]), page([["2", "200", "220"]])]);
    expect(draft.rows[0]?.cells[1]?.text).toBe("200");
    expect(draft.rows[0]?.cells[1]?.uncertain).toBe(false);
    expect(draft.rows[0]?.cells[2]?.uncertain).toBe(false);
  });

  it("finds the year column and reports missing-year gaps", () => {
    const draft = mergePages([
      page([
        ["1", "1", "1"],
        ["2", "2", "2"],
        ["3", "3", "3"],
      ]),
      page([
        ["6", "6", "6"],
        ["7", "7", "7"],
        ["8", "8", "8"],
      ]),
    ]);
    expect(yearColumnIndex(draft.columns)).toBe(0);
    expect(yearGaps(draft)).toEqual([[4, 5]]);
  });

  it("offers key years 1-10, every tenth year and the last year", () => {
    const rows = Array.from({ length: 30 }, (_, i) => [String(i + 1), "x", "y"]);
    const selected = keyYearRowIds(mergePages([page(rows)]));
    expect(selected.size).toBe(12); // 1..10, 20, 30, plus last (30) already counted
  });

  it("maps recognised columns onto existing ones without changing their meaning", () => {
    const current = createDefaultPoster().table;
    const draft = mergePages([
      page([
        ["1", "100", "110"],
        ["2", "200", "220"],
      ]),
    ]);
    const allRows = new Set(draft.rows.map((r) => r.id));
    const allCols = new Set(draft.columns.map((c) => c.key));
    const imported = toPosterTable(draft, allRows, allCols, current);

    expect(imported.columns).toHaveLength(3);
    // Matching columns reuse the template's printed title (whitespace may differ); new ones keep the OCR title.
    expect(imported.columns.map((c) => c.title.replace(/\s/g, ""))).toEqual([
      "年度",
      "现金价值",
      "生存总利益",
    ]);
    expect(imported.rows).toHaveLength(2);
    expect(imported.rows[0]?.cells.map((c) => c.text)).toEqual(["1", "100", "110"]);
    // The table stays editable: standard Cell shape, no import-only fields.
    expect(imported.rows[0]?.cells.every((c) => c.style === "normal")).toBe(true);
  });

  it("allows selecting a subset of rows and columns", () => {
    const current = createDefaultPoster().table;
    const draft = mergePages([
      page([
        ["1", "100", "110"],
        ["2", "200", "220"],
      ]),
    ]);
    const imported = toPosterTable(
      draft,
      new Set([draft.rows[1]!.id]),
      new Set([draft.columns[0]!.key, draft.columns[1]!.key]),
      current,
    );
    expect(imported.columns).toHaveLength(2);
    expect(imported.rows).toHaveLength(1);
    expect(imported.rows[0]?.cells.map((c) => c.text)).toEqual(["2", "200"]);
  });
});
