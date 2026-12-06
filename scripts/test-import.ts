import * as XLSX from "xlsx";
import { buildImportPreview } from "../lib/import-excel";
import type { Entry, Ledger } from "../types";

const ledgers: Ledger[] = [
  {
    id: "L1",
    user_id: "u",
    name: "测试-张三婚礼",
    type_tag: "婚礼",
    color: "#c45c26",
    created_at: "",
    updated_at: "",
  },
];
const entries: Entry[] = [
  {
    id: "e1",
    ledger_id: "L1",
    user_id: "u",
    person_name: "测试重复人",
    amount: 100,
    relation: "其他",
    note: "",
    entry_date: "2026-12-06",
    gift_returned: false,
    return_amount: null,
    return_note: "",
    name_pinyin: "",
    name_initial: "C",
    created_at: "",
    updated_at: "",
  },
];
const rows = [
  {
    礼金本: "测试-张三婚礼",
    姓名: "新人甲",
    金额: 200,
    关系: "朋友",
    备注: "",
    日期: "2026-12-06",
    回礼状态: "未回礼",
    回礼金额: "",
    回礼备注: "",
  },
  {
    礼金本: "测试-张三婚礼",
    姓名: "测试重复人",
    金额: 100,
    关系: "其他",
    备注: "",
    日期: "2026-12-06",
    回礼状态: "未回礼",
    回礼金额: "",
    回礼备注: "",
  },
  {
    礼金本: "不存在的本",
    姓名: "某某",
    金额: 50,
    关系: "其他",
    备注: "",
    日期: "2026-12-06",
    回礼状态: "未回礼",
    回礼金额: "",
    回礼备注: "",
  },
  {
    礼金本: "测试-张三婚礼",
    姓名: "",
    金额: 50,
    关系: "其他",
    备注: "",
    日期: "2026-12-06",
    回礼状态: "未回礼",
    回礼金额: "",
    回礼备注: "",
  },
];
const sheet = XLSX.utils.json_to_sheet(rows);
const book = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(book, sheet, "导入模板");
const written = XLSX.write(book, { type: "array", bookType: "xlsx" });
const buf = written instanceof Uint8Array ? written : new Uint8Array(written as ArrayBuffer);
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
const preview = buildImportPreview(ab, ledgers, entries);
for (const p of preview) {
  console.log(
    [
      p.rowNumber,
      p.input.person_name || "(空)",
      p.status,
      `confirm=${p.needsConfirm}`,
      `importable=${p.importable}`,
      p.messages.join("|"),
    ].join(" | ")
  );
}
