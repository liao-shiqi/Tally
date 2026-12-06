export const LEDGER_TYPES = [
  "婚礼",
  "葬礼",
  "乔迁",
  "满月",
  "寿宴",
  "其他",
] as const;

export type LedgerType = (typeof LEDGER_TYPES)[number];

/** 礼金本封面色：偏纸质喜庆/典雅，饱和适中、彼此区分明显 */
export const LEDGER_COLORS = [
  "#c45c26", // 柿红
  "#e07a3d", // 琥珀
  "#b33b2e", // 朱砂
  "#9c2f4a", // 酒红
  "#c26b8a", // 藕粉
  "#0d5c4d", // 墨绿（品牌色）
  "#2a8f6f", // 青瓷
  "#4f8f6a", // 松绿
  "#3d6b8a", // 青灰蓝
  "#4a7ab5", // 霁蓝
  "#5b6fa8", // 靛蓝
  "#6b5b95", // 黛紫
  "#8b6b4a", // 茶褐
  "#a8895a", // 香槟金
  "#6e7a6a", // 苔灰
  "#4a5560", // 墨灰
] as const;

export const RELATION_OPTIONS = [
  "亲戚",
  "同事",
  "朋友",
  "同学",
  "邻里",
  "其他",
] as const;

export const QUICK_AMOUNTS = [200, 500, 800, 1000, 2000] as const;

export type Ledger = {
  id: string;
  user_id: string;
  name: string;
  type_tag: string;
  color: string;
  created_at: string;
  updated_at: string;
};

export type Entry = {
  id: string;
  ledger_id: string;
  user_id: string;
  person_name: string;
  amount: number;
  relation: string;
  note: string;
  entry_date: string;
  gift_returned: boolean;
  return_amount: number | null;
  return_note: string;
  name_pinyin: string;
  name_initial: string;
  created_at: string;
  updated_at: string;
};

export type EntryInput = {
  person_name: string;
  amount: number;
  relation: string;
  note: string;
  entry_date: string;
  gift_returned: boolean;
  return_amount: number | null;
  return_note: string;
};

export type LedgerInput = {
  name: string;
  type_tag: string;
  color: string;
};

export type Stats = {
  totalAmount: number;
  totalCount: number;
  returnedCount: number;
  returnedAmount: number;
  pendingCount: number;
  pendingAmount: number;
};

export type BackupPayload = {
  version: 1;
  exported_at: string;
  ledgers: Ledger[];
  entries: Entry[];
};
