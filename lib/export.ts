export {
  downloadImportTemplate,
  exportAllExcel,
  exportEntriesExcel,
  parseImportFile,
  matchLedgerByName,
} from "@/lib/excel-io";

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadJsonBackup(payload: unknown, filename = "tally-backup.json") {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  downloadBlob(filename, blob);
}
