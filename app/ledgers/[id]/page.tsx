"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { EntryForm } from "@/components/EntryForm";
import { PinyinEntryList } from "@/components/PinyinEntryList";
import { EmptyState, Modal, PageHeader, StatCards } from "@/components/ui";
import {
  createEntry,
  deleteEntry,
  fetchEntries,
  fetchLedgers,
  getSessionUser,
  updateEntry,
} from "@/lib/api";
import { exportEntriesExcel, exportEntriesPdf } from "@/lib/export";
import { computeStats, formatMoney, fuzzyMatchName } from "@/lib/format";
import type { Entry, EntryInput, Ledger } from "@/types";

export default function LedgerDetailPage() {
  const params = useParams<{ id: string }>();
  const ledgerId = params.id;

  const [userId, setUserId] = useState<string | null>(null);
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    try {
      const user = getSessionUser();
      if (!user) {
        window.location.href = "/login";
        return;
      }
      setUserId(user.id);
      const [ls, es] = await Promise.all([
        fetchLedgers(user.id),
        fetchEntries(user.id),
      ]);
      const found = ls.find((l) => l.id === ledgerId) || null;
      setLedger(found);
      setEntries(es.filter((e) => e.ledger_id === ledgerId));
    } finally {
      setLoading(false);
    }
  }, [ledgerId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const filtered = useMemo(
    () => entries.filter((e) => fuzzyMatchName(e.person_name, query)),
    [entries, query]
  );
  const stats = useMemo(() => computeStats(entries), [entries]);

  async function handleSave(input: EntryInput) {
    if (!userId || !ledger) return;
    setSaving(true);
    try {
      if (editing) {
        await updateEntry(editing.id, userId, ledger.id, input);
      } else {
        await createEntry(userId, ledger.id, input);
      }
      setModalOpen(false);
      setEditing(null);
      await reload();
    } catch (err) {
      alert(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(entry: Entry) {
    if (!window.confirm(`删除「${entry.person_name}」的记录？`)) return;
    await deleteEntry(entry.id);
    await reload();
  }

  async function handleToggleReturn(entry: Entry) {
    if (!userId) return;
    await updateEntry(entry.id, userId, entry.ledger_id, {
      person_name: entry.person_name,
      amount: Number(entry.amount),
      relation: entry.relation,
      note: entry.note,
      entry_date: entry.entry_date,
      gift_returned: !entry.gift_returned,
      return_amount: !entry.gift_returned ? entry.return_amount : null,
      return_note: entry.return_note,
    });
    await reload();
  }

  if (loading) {
    return (
      <main className="app-shell">
        <AppNav />
        <EmptyState text="加载中…" />
      </main>
    );
  }

  if (!ledger) {
    return (
      <main className="app-shell">
        <AppNav />
        <EmptyState text="未找到该礼金本" />
        <div className="mt-4">
          <Link href="/" className="btn btn-ghost">
            返回首页
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <AppNav />
      <div
        className="mb-4 h-2 rounded-full"
        style={{ background: ledger.color }}
      />
      <PageHeader
        title={ledger.name}
        subtitle={`${ledger.type_tag} · 本内搜索、拼音分组与导出`}
        actions={
          <>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              新增账目
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() =>
                exportEntriesExcel(`${ledger.name}.xlsx`, ledger.name, entries)
              }
            >
              导出 Excel
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() =>
                exportEntriesPdf(`${ledger.name}.pdf`, ledger.name, entries)
              }
            >
              导出 PDF
            </button>
          </>
        }
      />

      <StatCards
        items={[
          { label: "总金额", value: formatMoney(stats.totalAmount) },
          { label: "总人数", value: String(stats.totalCount) },
          {
            label: "已回礼",
            value: `${stats.returnedCount} / ${formatMoney(stats.returnedAmount)}`,
          },
          {
            label: "未回礼",
            value: `${stats.pendingCount} / ${formatMoney(stats.pendingAmount)}`,
          },
        ]}
      />

      <div className="mb-4">
        <div className="field">
          <label htmlFor="search">本内搜索姓名</label>
          <input
            id="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="支持模糊查找"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState text={entries.length ? "没有匹配的姓名" : "暂无账目，点击新增开始录入"} />
      ) : (
        <PinyinEntryList
          entries={filtered}
          onEdit={(entry) => {
            setEditing(entry);
            setModalOpen(true);
          }}
          onDelete={handleDelete}
          onToggleReturn={handleToggleReturn}
        />
      )}

      <Modal
        open={modalOpen}
        title={editing ? "编辑账目" : "新增账目"}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
      >
        <EntryForm
          key={editing?.id || "new"}
          initial={editing || undefined}
          onSubmit={handleSave}
          submitting={saving}
        />
      </Modal>
    </main>
  );
}
