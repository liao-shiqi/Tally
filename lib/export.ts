import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import type { Entry, Ledger } from "@/types";
import { computeStats, formatMoney } from "@/lib/format";

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportEntriesExcel(
  filename: string,
  ledgerName: string,
  entries: Entry[]
) {
  const rows = entries.map((e) => ({
    姓名: e.person_name,
    金额: Number(e.amount),
    关系: e.relation,
    备注: e.note,
    日期: e.entry_date,
    回礼状态: e.gift_returned ? "已回礼" : "未回礼",
    回礼金额: e.return_amount ?? "",
    回礼备注: e.return_note,
    礼金本: ledgerName,
  }));
  const sheet = XLSX.utils.json_to_sheet(rows);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "礼金明细");
  const buf = XLSX.write(book, { bookType: "xlsx", type: "array" });
  downloadBlob(
    filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`,
    new Blob([buf], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    })
  );
}

export function exportEntriesPdf(
  filename: string,
  title: string,
  entries: Entry[]
) {
  const doc = new jsPDF();
  const stats = computeStats(entries);

  doc.setFontSize(16);
  doc.text(title, 14, 18);
  doc.setFontSize(10);
  doc.text(
    `合计: ${formatMoney(stats.totalAmount)} / ${stats.totalCount} 人 | 已回礼 ${stats.returnedCount} | 未回礼 ${stats.pendingCount}`,
    14,
    26
  );

  autoTable(doc, {
    startY: 32,
    head: [["姓名", "金额", "关系", "日期", "回礼", "备注"]],
    body: entries.map((e) => [
      e.person_name,
      formatMoney(Number(e.amount)),
      e.relation,
      e.entry_date,
      e.gift_returned ? "已回" : "未回",
      e.note || "",
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [60, 60, 60] },
  });

  doc.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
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
  const sheet = XLSX.utils.json_to_sheet(rows);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "全部明细");
  const buf = XLSX.write(book, { bookType: "xlsx", type: "array" });
  downloadBlob(
    filename,
    new Blob([buf], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    })
  );
}

export function downloadJsonBackup(payload: unknown, filename = "tally-backup.json") {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  downloadBlob(filename, blob);
}
