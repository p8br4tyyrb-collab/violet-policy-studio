// Second template: the user's red life-insurance plan sheet. Shape and default content.
import type { Benefit, BenefitItem, PosterTable, Row, RowTone } from "./poster-data";

export interface InfoCard {
  id: string;
  label: string;
  value: string;
}

export interface RedPosterData {
  template: "red";
  brand: string;
  productName: string;
  subtitle: string;
  /** Top-right badge; a line break splits it into two lines. */
  badge: string;
  featuresTitle: string;
  features: BenefitItem[];
  agesTitle: string;
  ages: BenefitItem[];
  cards: InfoCard[];
  tableTitle: string;
  tableNote: string;
  table: PosterTable;
  benefitsTitle: string;
  benefitsNote: string;
  benefits: Benefit[];
  riskTip: string;
}

const DASH = "—";

export function createDefaultRedPoster(): RedPosterData {
  const cols: Array<[string, string, number]> = [
    ["年度", "保单年度", 98],
    ["年龄", "保单年度", 98],
    ["年交保费", "保险费（元）", 147],
    ["累积保费", "保险费（元）", 160],
    ["现金价值", "保证利益", 147],
    ["身故金", "红利利益（元）", 160],
    ["重疾身故金", "红利利益（元）", 160],
    ["现金价值", "红利利益（元）", 147],
  ];
  const P = "3,000,000";
  const rows: Array<[string[], RowTone?]> = [
    [["1", "41", "1,000,000", "1,000,000", "248,500", "1,604,498", "2,770,040", "252,998"]],
    [["2", "42", "1,000,000", "2,000,000", "659,800", "2,814,414", "2,792,270", "674,214"]],
    [["3", "43", "1,000,000", P, "2,080,300", "4,249,959", "2,826,030", "2,130,259"]],
    [["4", "44", DASH, P, "2,945,000", "4,307,140", "2,860,190", "3,052,140"], "gold"],
    [["5", "45", DASH, P, "2,995,900", "4,346,405", "2,894,760", "3,142,305"]],
    [["6", "46", DASH, P, "3,047,600", "4,387,459", "2,929,740", "3,235,059"]],
    [["7", "47", DASH, P, "3,100,200", "4,430,376", "2,965,130", "3,330,576"]],
    [["8", "48", DASH, P, "3,153,600", "4,475,211", "3,000,940", "3,428,811"]],
    [["9", "49", DASH, P, "3,208,000", "4,522,019", "3,037,170", "3,530,019"]],
    [["10", "50", DASH, P, "3,263,200", "4,570,902", "3,073,830", "3,634,102"], "red"],
    [["15", "55", DASH, P, "3,554,200", "4,848,757", "3,263,720", "4,202,957"], "red"],
    [["20", "60", DASH, P, "3,871,900", "5,190,041", "3,465,110", "4,861,941"]],
    [["25", "65", DASH, P, "4,222,000", "5,628,651", "3,678,780", "5,628,651"]],
    [["28", "68", DASH, P, "4,447,400", "6,145,890", "3,813,250", "6,145,890"], "deep"],
    [["30", "70", DASH, P, "4,604,400", "6,516,983", DASH, "6,516,983"]],
    [["35", "75", DASH, P, "5,021,700", "7,545,872", DASH, "7,545,872"]],
    [["40", "80", DASH, P, "5,476,700", "8,737,066", DASH, "8,737,066"]],
    [["45", "85", DASH, P, "5,972,900", "10,116,399", DASH, "10,116,399"]],
    [["50", "90", DASH, P, "6,514,000", "11,713,206", DASH, "11,713,206"]],
    [["55", "95", DASH, P, "7,104,100", "13,561,899", DASH, "13,561,899"]],
    [["60", "100", DASH, P, "7,747,300", "15,701,792", DASH, "15,701,792"]],
    [["65", "105", DASH, P, "8,448,600", "18,179,184", DASH, "18,179,184"]],
  ];
  const pairs = (prefix: string, list: Array<[string, string]>): BenefitItem[] =>
    list.map(([strong, text], i) => ({ id: `${prefix}${i}`, strong, text }));
  const benefit = (n: number, amount: string, items: string[]): Benefit => ({
    id: `rb${n}`,
    line1: "总保费",
    amount,
    line2: "享受权益",
    items: items.map((text, i) => ({ id: `rb${n}i${i}`, strong: "", text })),
  });
  return {
    template: "red",
    brand: "中国太平 · 太平人寿",
    productName: "太平鸿瑞金生B款终身寿险（分红型）",
    subtitle: "产品计划书 · 利益演示 | 产品类型：分红型终身寿险 | 保障期间：终身",
    badge: "鸿运常伴\n瑞启金生",
    featuresTitle: "产品特色",
    features: pairs("rf", [
      ["复利双增 · 终身相伴：", "基本保额以1.75%年复利形式增加、红利保额按累积红利保额以1.75%年复利形式增加。"],
      ["增额分红 · 助力增涨：", "享有增额分红权益，分红利益推高累积红利保险金额，保单利益也随之水涨船高。"],
      ["双重呵护 · 鸿瑞承安：", "享有终身身故保障，还可通过指定身故受益人的方式，实现资产的有效传承。"],
    ]),
    agesTitle: "投保年龄",
    ages: pairs("ra", [
      ["趸  交：", "男 28天-70周岁； 女 28天-73周岁"],
      ["3年交：", "男 28天-69周岁； 女 28天-72周岁"],
      ["5年交：", "男 28天-68周岁； 女 28天-71周岁"],
      ["10年交：", "男 28天-65周岁； 女 28天-68周岁"],
    ]),
    cards: [
      ["被保险人性别", "女"],
      ["投保年龄", "40 周岁"],
      ["交费方式", "年交 · 3 年交"],
      ["年交保费", "1,000,000 元"],
      ["累积保费", "3,000,000 元"],
      ["基本保险金额", "2,759,400 元"],
    ].map(([label, value], i) => ({ id: `rc${i}`, label: label ?? "", value: value ?? "" })),
    tableTitle: "产品利益演示表",
    tableNote: "单位：元（人民币） | 金色行=回本年 · 亮红行=第10/15年 · 深红行=翻倍年",
    table: {
      leadCount: 0,
      columns: cols.map(([title, group, weight], i) => ({ id: `rk${i}`, title, sub: "", group, weight })),
      rows: rows.map(([cells, tone], i): Row => {
        const base: Row = { id: `rr${i}`, cells: cells.map((text) => ({ text, style: "normal" })) };
        return tone ? { ...base, tone } : base;
      }),
    },
    benefitsTitle: "公司服务优势",
    benefitsNote: "总保费达标即可享受对应增值服务",
    benefits: [
      benefit(1, "30万", [
        "服务特色介绍：",
        "关爱服务卡（5年3次）：优化就医流程、快速预约检查，安排专家门诊",
        "指定专家门诊预约（5年3次）：指定医院、科室、医生预约挂号，保证服务时效（7个工作日内）",
      ]),
      benefit(2, "60万", [
        "服务特色介绍：",
        "关爱关爱服务卡（5年3次）",
        "指定专家门诊预约（5年3次）",
        "太平居家养老资格1个（30年）",
        "黄金级增值服务内容11项（如24小时电话医生、国内第二诊疗意见、心理关爱等）",
      ]),
      benefit(3, "150万", [
        "服务特色介绍：",
        "太平乐享居居家养老资格2个",
        "关爱关爱服务卡（5年3次）",
        "指定专家门诊预约（5年3次）",
        "铂金级增值服务内容14项（新增专家门诊预约、健康检测服务等）",
        "高端养老社区入住资格1个",
      ]),
      benefit(4, "300万", [
        "服务特色介绍：",
        "太平乐享居居家养老资格2个",
        "关爱关爱服务卡（5年3次）",
        "指定专家门诊预约（5年3次）",
        "铂金级增值服务内容14项（新增专家门诊预约、健康检测服务等）",
        "高端养老社区入住资格2个",
        "太平家办准会员权益",
      ]),
    ],
    riskTip:
      "风险提示：本产品为增额分红产品，红利分配是不确定的，在某些年度红利分配可能为零。上述利益演示基于本公司的精算假设，不代表本公司的历史经营业绩，也不能理解为对未来的预期。本资料仅供了解保险产品之用，具体保险责任及责任免除范围等内容以产品条款及保险合同为准。",
  };
}
