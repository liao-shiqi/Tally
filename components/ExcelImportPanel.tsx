"use client";

import { useMemo, useRef, useState } from "react";
import { downloadImportTemplate } from "@/lib/export";
import {
  buildImportPreview,
  commitValidatedRows,
  type ValidatedImportRow,
} from "@/lib/import-excel";
import { formatMoney } from "@/lib/format";
import type { Entry, Ledger } from "@/types";

function statusLabel(row: ValidatedImportRow) {
  switch (row.status) {
    case "ok":
      return { text: "正常", className: "chip" };
    case "duplicate_existing":
      return {
        text: "与账本重复",
        className: "chip",
        style: { background: "#fde68a", color: "#92400e" } as const,
      };
    case "duplicate_in_file":
      return {
        text: "文件内重复",
        className: "chip",
        style: { background: "#fed7aa", color: "#9a3412" } as const,
      };
    case "error":
      return {
        text: "错误",
        className: "chip",
        style: { background: "#fee2e2", color: "#b91c1c" } as const,
      };
  }
}

export function ExcelImportPanel({
  userId,
  ledgers,
  entries,
  onDone,
}: {
  userId: string;
  ledgers: Ledger[];
  entries: Entry[];
  onDone?: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<ValidatedImportRow[] | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  const summary = useMemo(() => {
    if (!preview) return null;
    const ok = preview.filter((r) => r.status === "ok").length;
    const dup = preview.filter(
      (r) =>
        r.status === "duplicate_existing" || r.status === "duplicate_in_file"
    ).length;
    const err = preview.filter((r) => r.status === "error").length;
    const chosen = preview.filter((r) => selected.has(r.id)).length;
    return { ok, dup, err, chosen, total: preview.length };
  }, [preview, selected]);

  const problemRows = useMemo(
    () =>
      preview?.filter(
        (r) => r.needsConfirm || r.status === "error" || !r.importable
      ) || [],
    [preview]
  );

  async function handleFile(file: File) {
    setBusy(true);
    setMessage("");
    setErrors([]);
    try {
      const buf = await file.arrayBuffer();
      const rows = buildImportPreview(buf, ledgers, entries);
      setPreview(rows);
      // 默认只勾选「正常」行；重复/问题行需手动确认
      setSelected(
        new Set(rows.filter((r) => r.importable && !r.needsConfirm).map((r) => r.id))
      );
      if (rows.length === 0) {
        setMessage("文件中没有可识别的数据行");
      }
    } catch (err) {
      setPreview(null);
      setMessage(err instanceof Error ? err.message : "读取 Excel 失败");
    } finally {
      setBusy(false);
    }
  }

  function toggleRow(row: ValidatedImportRow) {
    if (!row.importable) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(row.id)) next.delete(row.id);
      else next.add(row.id);
      return next;
    });
  }

  function selectAllClean() {
    if (!preview) return;
    setSelected(
      new Set(
        preview.filter((r) => r.importable && !r.needsConfirm).map((r) => r.id)
      )
    );
  }

  function clearSelection() {
    setSelected(new Set());
  }

  async function confirmImport() {
    if (!preview) return;
    const pendingProblems = preview.filter(
      (r) => r.needsConfirm && selected.has(r.id)
    );
    if (pendingProblems.length > 0) {
      const ok = window.confirm(
        `已勾选 ${pendingProblems.length} 条重复/需确认数据，确定一并导入吗？`
      );
      if (!ok) return;
    }
    if (selected.size === 0) {
      setMessage("请至少勾选一条要导入的数据");
      return;
    }

    setBusy(true);
    setMessage("");
    setErrors([]);
    try {
      const result = await commitValidatedRows(userId, preview, selected);
      setMessage(`导入完成：成功 ${result.created} 条，跳过 ${result.skipped} 条`);
      setErrors(result.errors.slice(0, 10));
      setPreview(null);
      setSelected(new Set());
      onDone?.();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "导入失败");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card mb-4 p-5">
      <p className="muted mt-0 text-sm">
        先下载模板按列填写；选择文件后先校验并预览。与账本重复或异常的行需手动勾选确认后才会导入。
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => downloadImportTemplate()}
        >
          下载导入模板
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={busy || ledgers.length === 0}
          onClick={() => fileRef.current?.click()}
        >
          {busy ? "处理中…" : preview ? "重新选择 Excel" : "选择 Excel 校验"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = "";
          }}
        />
      </div>
      {ledgers.length === 0 ? (
        <p className="muted mt-3 mb-0 text-sm">请先创建至少一个礼金本，再导入。</p>
      ) : null}

      {preview && summary ? (
        <div className="mt-4">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="chip">共 {summary.total} 行</span>
            <span className="chip">正常 {summary.ok}</span>
            <span
              className="chip"
              style={{ background: "#fde68a", color: "#92400e" }}
            >
              需确认 {summary.dup}
            </span>
            <span
              className="chip"
              style={{ background: "#fee2e2", color: "#b91c1c" }}
            >
              错误 {summary.err}
            </span>
            <span className="muted">已勾选 {summary.chosen} 条</span>
          </div>

          {problemRows.length > 0 ? (
            <div
              className="mb-3 rounded-xl border px-3 py-2 text-sm"
              style={{ borderColor: "#f0c2bd", background: "#fff7f6" }}
            >
              <strong>需关注：</strong>
              有 {problemRows.length} 行存在重复或错误。错误行无法导入；重复行请逐条勾选确认。
            </div>
          ) : null}

          <div className="import-table-wrap mb-3 overflow-auto rounded-xl border border-[var(--line)]">
            <table className="import-table">
              <thead>
                <tr>
                  <th>导入</th>
                  <th>行号</th>
                  <th>状态</th>
                  <th>礼金本</th>
                  <th>姓名</th>
                  <th>金额</th>
                  <th>关系</th>
                  <th>日期</th>
                  <th>说明</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((row) => {
                  const badge = statusLabel(row);
                  const checked = selected.has(row.id);
                  const rowClass =
                    row.status === "error"
                      ? "row-error"
                      : row.needsConfirm
                        ? "row-warn"
                        : "";
                  return (
                    <tr key={row.id} className={rowClass}>
                      <td>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!row.importable || busy}
                          onChange={() => toggleRow(row)}
                          title={
                            row.importable
                              ? row.needsConfirm
                                ? "重复数据，勾选表示确认导入"
                                : "勾选导入"
                              : "错误行不可导入"
                          }
                        />
                      </td>
                      <td>{row.rowNumber}</td>
                      <td>
                        <span className={badge.className} style={badge.style}>
                          {badge.text}
                        </span>
                      </td>
                      <td>{row.ledgerName || "—"}</td>
                      <td>{row.input.person_name || "—"}</td>
                      <td>
                        {Number.isFinite(row.input.amount)
                          ? formatMoney(row.input.amount)
                          : "—"}
                      </td>
                      <td>{row.input.relation || "—"}</td>
                      <td>{row.input.entry_date || "—"}</td>
                      <td className="msg-cell">
                        {row.messages.length ? row.messages.join("；") : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={selectAllClean}
              disabled={busy}
            >
              仅选正常行
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={clearSelection}
              disabled={busy}
            >
              清空勾选
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setPreview(null);
                setSelected(new Set());
                setMessage("");
                setErrors([]);
              }}
              disabled={busy}
            >
              取消预览
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void confirmImport()}
              disabled={busy || selected.size === 0}
            >
              {busy ? "导入中…" : `确认导入（${selected.size}）`}
            </button>
          </div>
        </div>
      ) : null}

      {message ? (
        <p
          className={`mt-3 mb-0 text-sm ${
            message.includes("完成") || message.includes("成功")
              ? "text-[var(--ok)]"
              : "text-[var(--danger)]"
          }`}
        >
          {message}
        </p>
      ) : null}
      {errors.length > 0 ? (
        <ul className="mt-2 mb-0 list-disc pl-5 text-sm text-[var(--danger)]">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
