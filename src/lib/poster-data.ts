// Poster data shape, the default content (the user's purple template) and pure edit operations.

export type CellStyle = "normal" | "highlight" | "note";

export interface Cell {
  text: string;
  style: CellStyle;
}

export interface Column {
  id: string;
  title: string;
  sub: string;
  group: string;
  weight: number;
}

/** Whole-row emphasis, used by templates that highlight rows instead of single cells. */
export type RowTone = "gold" | "red" | "deep";

export interface Row {
  id: string;
  cells: Cell[];
  tone?: RowTone;
}

export interface PosterTable {
  leadCount: number;
  columns: Column[];
  rows: Row[];
}

export interface Feature {
  id: string;
  title: string;
  desc: string;
}

export interface BenefitItem {
  id: string;
  strong: string;
  text: string;
}

export interface Benefit {
  id: string;
  line1: string;
  amount: string;
  line2: string;
  items: BenefitItem[];
}

export interface PosterData {
  /** Absent on posters saved before a second template existed. */
  template?: "purple";
  titleLeft: string;
  titleRight: string;
  showTrophy: boolean;
  productName: string;
  features: Feature[];
  caseLabel: string;
  caseText: string;
  table: PosterTable;
  summaryLines: string[];
  rateLabel: string;
  rate: string;
  slogan: string;
  note: string;
  riskTip: string;
  benefits: Benefit[];
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

const emptyCell = (): Cell => ({ text: "", style: "normal" });

export function addRow(table: PosterTable, afterIndex?: number): PosterTable {
  const row: Row = { id: newId(), cells: table.columns.map(emptyCell) };
  const at = afterIndex === undefined ? table.rows.length : afterIndex + 1;
  const rows = [...table.rows.slice(0, at), row, ...table.rows.slice(at)];
  return { ...table, rows };
}

export function deleteRow(table: PosterTable, index: number): PosterTable {
  return { ...table, rows: table.rows.filter((_, i) => i !== index) };
}

export function addColumn(table: PosterTable): PosterTable {
  const column: Column = { id: newId(), title: "新列", sub: "", group: "", weight: 130 };
  return {
    ...table,
    columns: [...table.columns, column],
    rows: table.rows.map((r) => ({ ...r, cells: [...r.cells, emptyCell()] })),
  };
}

export function deleteColumn(table: PosterTable, index: number): PosterTable {
  if (table.columns.length <= 1) return table;
  const columns = table.columns.filter((_, i) => i !== index);
  return {
    leadCount: Math.min(index < table.leadCount ? table.leadCount - 1 : table.leadCount, columns.length),
    columns,
    rows: table.rows.map((r) => ({ ...r, cells: r.cells.filter((_, i) => i !== index) })),
  };
}

export function setCell(table: PosterTable, rowIndex: number, colIndex: number, patch: Partial<Cell>): PosterTable {
  return {
    ...table,
    rows: table.rows.map((r, ri) =>
      ri !== rowIndex ? r : { ...r, cells: r.cells.map((c, ci) => (ci !== colIndex ? c : { ...c, ...patch })) },
    ),
  };
}

export function setColumn(table: PosterTable, index: number, patch: Partial<Column>): PosterTable {
  return { ...table, columns: table.columns.map((c, i) => (i !== index ? c : { ...c, ...patch })) };
}

export function setRowTone(table: PosterTable, index: number, tone: RowTone | null): PosterTable {
  return {
    ...table,
    rows: table.rows.map((r, i) => {
      if (i !== index) return r;
      const { tone: _old, ...rest } = r;
      return tone ? { ...rest, tone } : rest;
    }),
  };
}

/** Deep copy, used when a saved poster is loaded or duplicated into a new template. */
export function clonePoster<T>(data: T): T {
  return JSON.parse(JSON.stringify(data)) as T;
}

type RawCell = string | [string, CellStyle];

function row(n: number, raw: RawCell[]): Row {
  return {
    id: `r${n}`,
    cells: raw.map((c) => (typeof c === "string" ? { text: c, style: "normal" } : { text: c[0], style: c[1] })),
  };
}

const H = "highlight" as const;
const N = "note" as const;

export function createDefaultPoster(): PosterData {
  const cols: Array<[string, string, string, number]> = [
    ["年度", "", "", 70],
    ["年龄", "", "", 75],
    ["年交\n保费", "", "", 117],
    ["保证现金价值", "(含当年年金)", "", 162],
    ["保证\n年金", "", "", 133],
    ["预期\n红利", "", "", 133],
    ["年领比例", "", "年金+红利", 136],
    ["累积生息", "", "年金+红利", 137],
    ["生存\n总利益", "", "", 137],
    ["预期\n年化单利", "", "", 133],
  ];
  const rows: RawCell[][] = [
    ["1", "41", "200000", "88822", "", "2208", "1.1%", "2208", "91030", ""],
    ["2", "42", "200000", "200546", "", "4584", "1.15%", "6837", "207383", ["分期投入", N]],
    ["3", "43", "200000", "330726", "", "7001", "1.17%", "13978", "344704", ["边交边领", N]],
    ["4", "44", "", "467352", "", "7124", "1.19%", "21389", "488741", ["五年回正", N]],
    ["5", "45", "", ["602056", H], "", "7248", "1.21%", "29076", ["631132", H], ["1.30%", H]],
    ["6", "46", ["安全", N], "612592", ["12536", H], ["7375", H], ["3.32%", H], "49583", "649639", "1.65%"],
    ["7", "47", ["稳定", N], "610558", ["10500", H], ["7351", H], ["2.98%", H], "68450", "668508", "1.90%"],
    ["8", "48", "", "610558", "10500", "7351", "2.98%", "87704", "687762", "2.09%"],
    ["9", "49", ["两笔", N], "610560", "10500", "7351", "2.98%", "107353", "707413", "2.24%"],
    ["10", "50", ["领取", N], "610560", "10500", "7351", "2.98%", "127404", "727464", "2.36%"],
    ["20", "60", "", "610572", "10500", "7351", "2.98%", "351977", "952049", "3.09%"],
    ["30", "70", "", "610584", "10500", "7351", "2.98%", "627076", "1227160", "3.60%"],
    ["40", "80", ["优享", N], "610596", "10500", "7351", "2.98%", "964069", "1564165", "4.12%"],
    ["50", "90", ["百岁", N], "610598", "10500", "7351", "2.98%", "1376882", "1976980", "4.68%"],
    ["60", "100", "", "610554", "10500", "7351", "2.98%", "1882568", "2482622", "5.32%"],
    ["65", "105", "", "610500", "610500", "7350", "103 %", "2776594", "2776594", "5.67%"],
  ];
  const benefit = (n: number, amount: string, items: Array<[string, string]>): Benefit => ({
    id: `b${n}`,
    line1: "总保费",
    amount,
    line2: "享受权益",
    items: items.map(([strong, text], i) => ({ id: `b${n}i${i}`, strong, text })),
  });
  return {
    titleLeft: "优选年金",
    titleRight: "享好服务",
    showTrophy: true,
    productName: "太平优享一生年金保险（分红型）",
    features: [
      {
        id: "f1",
        title: "长久相伴规划随心",
        desc: "特别生存保险金：在被保险人生存的情况下，在特别生存保险金领取日零时按基本保险金额给付特别生存保险金。",
      },
      { id: "f2", title: "祝寿送福未来可期", desc: "生存至合同期满，按期满时已交保险费给付满期保险金，送福安康。" },
      {
        id: "f3",
        title: "增添惊喜优享一生",
        desc: "享有分红权益，公司经营成果每年将以现金红利的方式与客户分享，增添惊喜。",
      },
    ],
    caseLabel: "投保案例",
    caseText: "王女士40岁，投保“太平优享一生年金保险 (分红型)”，年交20万，交3年，保至105周岁",
    table: {
      leadCount: 2,
      columns: cols.map(([title, sub, group, weight], i) => ({ id: `c${i}`, title, sub, group, weight })),
      rows: rows.map((r, i) => row(i, r)),
    },
    summaryLines: [
      "分红：第1-5年1.1%-1.2%，第6年起7351元(预期1.23%)",
      "年金：第6年特别金2036元，年金10500元 (总保费1.75%)",
    ],
    rateLabel: "预期",
    rate: "2.98%",
    slogan: "可直接领取、可累积生息",
    note: "注：1、上述利益演示中，各保单年度除年度保险费及累计保险费外，其他均为保单年度末数值。2、现金价值指保险单所具有的价值，通常体现为解除合同时，根据精算原理计算的、由我们退还的那部分金额，包括基本保险金额对应的现金价值和累积红利保险金额对应的现金价值之和。上述利益演示中，保证利益下的现金价值为基本保险金额对应的现金价值，红利利益下的现金价值包括基本保险金额对应的现金价值和累积红利保险金额对应的现金价值之和。3、上述利益演示中，红利利益演示数值已包含保证利益，且各保单年度红利利益的各项演示数值均已包含各保单年度末翌日之周年日应分配的红利。4、上述利益演示中，假定无减保、无欠交的保险费或其他未还款项等情况。5、上述利益演示表数值统一采用四舍五入方式保留到整数位。6、本产品为增额分红产品，红利分配是不确定的，在某些年度红利分配可能为零。",
    riskTip: "",
    benefits: [
      benefit(1, "30万", [
        ["", "服务特色介绍："],
        ["", "关爱服务卡（5年3次）：优化就医流程、快速预约检查，安排专家门诊"],
        ["", "指定专家门诊预约（5年3次）：指定医院、科室、医生预约挂号，保证服务时效（7个工作日内）"],
      ]),
      benefit(2, "60万", [
        ["", "服务特色介绍："],
        ["", "关爱关爱服务卡（5年3次）"],
        ["", "指定专家门诊预约（5年3次）"],
        ["太平居家养老资格1个", "（30年）"],
        ["黄金级增值服务内容11项", "（如24小时电话医生、国内第二诊疗意见、心理关爱等）"],
      ]),
      benefit(3, "150万", [
        ["", "服务特色介绍："],
        ["", "太平乐享居居家养老资格2个"],
        ["", "关爱关爱服务卡（5年3次）"],
        ["", "指定专家门诊预约（5年3次）"],
        ["铂金级增值服务内容14项", "（新增专家门诊预约、健康检测服务等）"],
        ["高端养老社区入住资格1个", ""],
      ]),
      benefit(4, "300万", [
        ["", "服务特色介绍："],
        ["", "太平乐享居居家养老资格2个"],
        ["", "关爱关爱服务卡（5年3次）"],
        ["", "指定专家门诊预约（5年3次）"],
        ["", "铂金级增值服务内容14项（新增专家门诊预约、健康检测服务等）"],
        ["", "高端养老社区入住资格2个"],
        ["太平家办准会员权益", ""],
      ]),
    ],
  };
}
