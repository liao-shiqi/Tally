export const LEDGER_TYPES = [
  "婚礼",
  "葬礼",
  "乔迁",
  "满月",
  "寿宴",
  "其他",
] as const;

export type LedgerType = (typeof LEDGER_TYPES)[number];

export const LEDGER_COLORS = [
  "#c45c26",
  "#1f6f5b",
  "#2f5d8a",
  "#8a3d5b",
  "#6b5b2e",
  "#3d5a80",
  "#7a4e2d",
  "#4a5568",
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
