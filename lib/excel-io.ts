import * as XLSX from "xlsx";
import type { Entry, EntryInput, Ledger } from "@/types";
import { todayISODate } from "@/lib/format";

export const EXCEL_HEADERS = [
  "礼金本",
  "姓名",
  "金额",
  "关系",
  "备注",
  "日期",
  "回礼状态",
  "回礼金额",
  "回礼备注",
] as const;

export type ExcelImportRow = {
  ledgerName: string;
  input: EntryInput;
  rowNumber: number;
};

export type ExcelImportResult = {
  created: number;
  skipped: number;
  errors: string[];
  unmatchedLedgers: string[];
};

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function sheetToBookDownload(sheet: XLSX.WorkSheet, sheetName: string, filename: string) {
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, sheetName);
  const buf = XLSX.write(book, { bookType: "xlsx", type: "array" });
  downloadBlob(
    filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`,
    new Blob([buf], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    })
  );
}

/** 下载可再导入的标准模板（含示例行与说明） */
export function downloadImportTemplate(filename = "礼金导入模板.xlsx") {
  const sample = [
    {
      礼金本: "张三婚礼礼金本",
      姓名: "李四",
      金额: 500,
      关系: "同事",
      备注: "示例数据，可删改",
      日期: todayISODate(),
      回礼状态: "未回礼",
      回礼金额: "",
      回礼备注: "",
    },
    {
      礼金本: "张三婚礼礼金本",
      姓名: "王五",
      金额: 800,
      关系: "朋友",
      备注: "",
      日期: todayISODate(),
      回礼状态: "已回礼",
      回礼金额: 800,
      回礼备注: "已回红包",
    },
  ];
  const sheet = XLSX.utils.json_to_sheet(sample, {
    header: [...EXCEL_HEADERS],
  });
  sheet["!cols"] = EXCEL_HEADERS.map((h) => ({
    wch: Math.max(10, h.length + 4),
  }));

  const guide = XLSX.utils.aoa_to_sheet([
    ["填写说明"],
    ["1. 请保持表头与「导入模板」工作表一致，勿改列名与列顺序。"],
    ["2. 「礼金本」文本必填，须与系统中已有礼金本名称完全一致。"],
    ["3. 「姓名」文本必填。"],
    ["4. 「金额」数字必填，≥0，可含小数。"],
    ["5. 「关系」文本选填，建议：亲戚/同事/朋友/同学/邻里/其他。"],
    ["6. 「备注」文本选填。"],
    ["7. 「日期」日期选填，建议 YYYY-MM-DD；留空则用导入当天。"],
    ["8. 「回礼状态」枚举选填：已回礼 / 未回礼（也可用 已回、yes、1、true）。"],
    ["9. 「回礼金额」数字选填；「回礼备注」文本选填。"],
    ["10. 导入前会校验预览；与账本重复需手动确认；导入为新增，不覆盖旧记录。"],
    [],
    ["字段", "必填", "类型", "示例"],
    ["礼金本", "是", "文本", "张三婚礼礼金本"],
    ["姓名", "是", "文本", "李四"],
    ["金额", "是", "数字", "500"],
    ["关系", "否", "文本/枚举", "同事"],
    ["备注", "否", "文本", "随份子"],
    ["日期", "否", "日期", "2026-03-01"],
    ["回礼状态", "否", "枚举文本", "未回礼"],
    ["回礼金额", "否", "数字", "800"],
    ["回礼备注", "否", "文本", "已回红包"],
  ]);

  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "导入模板");
  XLSX.utils.book_append_sheet(book, guide, "填写说明");
  const buf = XLSX.write(book, { bookType: "xlsx", type: "array" });
  downloadBlob(
    filename,
    new Blob([buf], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    })
  );
}

export function exportEntriesExcel(
  filename: string,
  ledgerName: string,
  entries: Entry[]
) {
  const rows = entries.map((e) => ({
    礼金本: ledgerName,
    姓名: e.person_name,
    金额: Number(e.amount),
    关系: e.relation,
    备注: e.note,
    日期: e.entry_date,
    回礼状态: e.gift_returned ? "已回礼" : "未回礼",
    回礼金额: e.return_amount ?? "",
    回礼备注: e.return_note,
  }));
  const sheet = XLSX.utils.json_to_sheet(rows, { header: [...EXCEL_HEADERS] });
  sheetToBookDownload(sheet, "礼金明细", filename);
}

export function exportAllExcel(
  ledgers: Ledger[],
  entries: Entry[],
  filename = "全部礼金本.xlsx"
) {
  const ledgerMap = Object.fromEntries(ledgers.map((l) => [l.id, l.name]));
  const rows = entries.map((e) => ({
    礼金本: ledgerMap[e.ledger_id] || "",
    姓名: e.person_name,
    金额: Number(e.amount),
    关系: e.relation,
    备注: e.note,
    日期: e.entry_date,
    回礼状态: e.gift_returned ? "已回礼" : "未回礼",
    回礼金额: e.return_amount ?? "",
    回礼备注: e.return_note,
  }));
  const sheet = XLSX.utils.json_to_sheet(rows, { header: [...EXCEL_HEADERS] });
  sheetToBookDownload(sheet, "全部明细", filename);
}

function cellStr(row: Record<string, unknown>, key: string): string {
  const v = row[key];
  if (v === undefined || v === null) return "";
  if (v instanceof Date) {
    const y = v.getFullYear();
    const m = String(v.getMonth() + 1).padStart(2, "0");
    const d = String(v.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  return String(v).trim();
}

function parseReturned(raw: string): boolean {
  const s = raw.trim();
  return s === "已回礼" || s === "已回" || s.toLowerCase() === "yes" || s === "1" || s === "true";
}

function normalizeDate(raw: string): string {
  if (!raw) return todayISODate();
  // Excel serial date sometimes comes as number string
  if (/^\d+(\.\d+)?$/.test(raw)) {
    const serial = Number(raw);
    const utc = Math.round((serial - 25569) * 86400 * 1000);
    const d = new Date(utc);
    if (!Number.isNaN(d.getTime())) {
      const y = d.getUTCFullYear();
      const m = String(d.getUTCMonth() + 1).padStart(2, "0");
      const day = String(d.getUTCDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    }
  }
  const m = raw.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/);
  if (m) {
    return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  }
  return raw;
}

export function parseImportFile(data: ArrayBuffer): ExcelImportRow[] {
  const book = XLSX.read(data, { type: "array", cellDates: true });
  const sheetName =
    book.SheetNames.find((n) => n.includes("导入") || n.includes("明细")) ||
    book.SheetNames[0];
  const sheet = book.Sheets[sheetName];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
  });

  const rows: ExcelImportRow[] = [];
  json.forEach((row, index) => {
    const ledgerName = cellStr(row, "礼金本");
    const personName = cellStr(row, "姓名");
    if (!ledgerName && !personName) return;

    const amountRaw = cellStr(row, "金额");
    const amount = Number(amountRaw);
    const giftReturned = parseReturned(cellStr(row, "回礼状态"));
    const returnAmountRaw = cellStr(row, "回礼金额");
    rows.push({
      rowNumber: index + 2,
      ledgerName,
      input: {
        person_name: personName,
        amount: Number.isFinite(amount) ? amount : NaN,
        relation: cellStr(row, "关系") || "其他",
        note: cellStr(row, "备注"),
        entry_date: normalizeDate(cellStr(row, "日期")),
        gift_returned: giftReturned,
        return_amount:
          giftReturned && returnAmountRaw
            ? Number(returnAmountRaw)
            : giftReturned
              ? null
              : null,
        return_note: cellStr(row, "回礼备注"),
      },
    });
  });
  return rows;
}

export function matchLedgerByName(
  ledgers: Ledger[],
  name: string
): Ledger | undefined {
  const target = name.trim();
  return ledgers.find((l) => l.name.trim() === target);
}
