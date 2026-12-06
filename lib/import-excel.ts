import { createEntry } from "@/lib/api";
import {
  matchLedgerByName,
  parseImportFile,
  type ExcelImportRow,
  type ExcelImportResult,
} from "@/lib/excel-io";
import type { Entry, EntryInput, Ledger } from "@/types";

export type ImportIssueKind =
  | "ok"
  | "duplicate_existing"
  | "duplicate_in_file"
  | "error";

export type ValidatedImportRow = {
  id: string;
  rowNumber: number;
  ledgerName: string;
  ledgerId: string | null;
  input: EntryInput;
  status: ImportIssueKind;
  messages: string[];
  /** 是否需要用户手动勾选确认后才能导入 */
  needsConfirm: boolean;
  /** 错误行默认不可导入 */
  importable: boolean;
};

function dupKey(ledgerIdOrName: string, personName: string) {
  return `${ledgerIdOrName.trim()}::${personName.trim()}`;
}

export function buildImportPreview(
  fileData: ArrayBuffer,
  ledgers: Ledger[],
  existingEntries: Entry[]
): ValidatedImportRow[] {
  const rows = parseImportFile(fileData);
  const existingKeys = new Set(
    existingEntries.map((e) => dupKey(e.ledger_id, e.person_name))
  );

  const fileCount = new Map<string, number>();
  for (const row of rows) {
    const ledger = matchLedgerByName(ledgers, row.ledgerName);
    const key = dupKey(ledger?.id || row.ledgerName, row.input.person_name || "");
    fileCount.set(key, (fileCount.get(key) || 0) + 1);
  }
  const fileSeen = new Map<string, number>();

  return rows.map((row, index) => {
    const id = `r-${row.rowNumber}-${index}`;
    const messages: string[] = [];
    let status: ImportIssueKind = "ok";
    let ledgerId: string | null = null;
    let importable = true;
    let needsConfirm = false;

    if (!row.ledgerName) {
      status = "error";
      importable = false;
      messages.push("缺少礼金本名称");
    }
    if (!row.input.person_name) {
      status = "error";
      importable = false;
      messages.push("缺少姓名");
    }
    if (!Number.isFinite(row.input.amount) || row.input.amount < 0) {
      status = "error";
      importable = false;
      messages.push("金额无效");
    }

    if (status !== "error") {
      const ledger = matchLedgerByName(ledgers, row.ledgerName);
      if (!ledger) {
        status = "error";
        importable = false;
        messages.push(`找不到礼金本「${row.ledgerName}」`);
      } else {
        ledgerId = ledger.id;
        const key = dupKey(ledger.id, row.input.person_name);
        const seen = (fileSeen.get(key) || 0) + 1;
        fileSeen.set(key, seen);

        if (existingKeys.has(key)) {
          status = "duplicate_existing";
          needsConfirm = true;
          messages.push(
            `账本内已有「${row.input.person_name}」，需手动确认后才会导入`
          );
        } else if ((fileCount.get(key) || 0) > 1 && seen > 1) {
          status = "duplicate_in_file";
          needsConfirm = true;
          messages.push("文件内存在同名重复行，需手动确认");
        } else if ((fileCount.get(key) || 0) > 1 && seen === 1) {
          // first occurrence in file still ok unless also exists in ledger
          status = "ok";
        }
      }
    }

    return {
      id,
      rowNumber: row.rowNumber,
      ledgerName: row.ledgerName,
      ledgerId,
      input: row.input,
      status,
      messages,
      needsConfirm,
      importable,
    };
  });
}

export async function commitValidatedRows(
  userId: string,
  rows: ValidatedImportRow[],
  selectedIds: Set<string>
): Promise<ExcelImportResult> {
  const result: ExcelImportResult = {
    created: 0,
    skipped: 0,
    errors: [],
    unmatchedLedgers: [],
  };

  for (const row of rows) {
    if (!selectedIds.has(row.id)) {
      result.skipped += 1;
      continue;
    }
    if (!row.importable || !row.ledgerId) {
      result.skipped += 1;
      result.errors.push(`第 ${row.rowNumber} 行：不可导入（${row.messages.join("；")}）`);
      continue;
    }
    try {
      await createEntry(userId, row.ledgerId, row.input);
      result.created += 1;
    } catch (err) {
      result.skipped += 1;
      result.errors.push(
        `第 ${row.rowNumber} 行：${err instanceof Error ? err.message : "写入失败"}`
      );
    }
  }

  return result;
}

/** @deprecated 直接导入已改为预览确认流程 */
export async function importExcelToLedgers(
  userId: string,
  ledgers: Ledger[],
  fileData: ArrayBuffer,
  existingEntries: Entry[] = []
): Promise<ExcelImportResult> {
  const preview = buildImportPreview(fileData, ledgers, existingEntries);
  const selected = new Set(
    preview.filter((r) => r.importable && !r.needsConfirm).map((r) => r.id)
  );
  return commitValidatedRows(userId, preview, selected);
}

export type { ExcelImportRow };
