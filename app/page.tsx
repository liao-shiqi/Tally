"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AppNav } from "@/components/AppNav";
import {
  GlobalSearchBox,
  GlobalSearchResults,
} from "@/components/GlobalSearchResults";
import { InstallHint } from "@/components/InstallHint";
import { LedgerForm } from "@/components/LedgerForm";
import { ColorDot, EmptyState, Modal, PageHeader } from "@/components/ui";
import {
  createLedger,
  deleteLedger,
  fetchEntries,
  fetchLedgers,
  getSessionUser,
  updateLedger,
} from "@/lib/api";
import { computeStats, formatMoney } from "@/lib/format";
import type { Entry, Ledger, LedgerInput } from "@/types";

export default function HomePage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [ledgers, setLedgers] = useState<Ledger[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Ledger | null>(null);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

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
      setLedgers(ls);
      setEntries(es);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function handleSave(input: LedgerInput) {
    if (!userId) return;
    setSaving(true);
    try {
      if (editing) {
        await updateLedger(editing.id, input);
      } else {
        await createLedger(userId, input);
      }
      setModalOpen(false);
      setEditing(null);
      await reload();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(ledger: Ledger) {
    if (!window.confirm(`确定删除礼金本「${ledger.name}」及其全部账目？`)) return;
    try {
      await deleteLedger(ledger.id);
      await reload();
    } catch (err) {
      alert(err instanceof Error ? err.message : "删除失败");
    }
  }

  const searching = Boolean(searchQuery.trim());

  return (
    <main className="app-shell">
      <AppNav />
      <InstallHint />

      <GlobalSearchBox query={searchQuery} onChange={setSearchQuery} />

      {searching ? (
        loading ? (
          <EmptyState text="加载中…" />
        ) : (
          <GlobalSearchResults
            query={searchQuery}
            ledgers={ledgers}
            entries={entries}
          />
        )
      ) : (
        <>
          <PageHeader
            title="我的礼金本"
            subtitle="数据保存在本机 · Excel 导入请到「导入」页"
            actions={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
              >
                创建礼金本
              </button>
            }
          />

          {error ? (
            <div className="card mb-4 border-[var(--danger)] p-4 text-sm text-[var(--danger)]">
              {error}
            </div>
          ) : null}

          {loading ? (
            <EmptyState text="加载中…" />
          ) : ledgers.length === 0 ? (
            <EmptyState text="还没有礼金本，点击右上角创建第一个。" />
          ) : (
            <div className="grid gap-3">
              {ledgers.map((ledger) => {
                const ledgerEntries = entries.filter(
                  (e) => e.ledger_id === ledger.id
                );
                const stats = computeStats(ledgerEntries);
                return (
                  <div
                    key={ledger.id}
                    className="card overflow-hidden transition hover:-translate-y-0.5"
                  >
                    <div
                      className="ledger-stripe"
                      style={{ background: ledger.color }}
                    />
                    <div className="flex flex-wrap items-start justify-between gap-3 p-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <ColorDot color={ledger.color} />
                          <Link
                            href={`/ledgers/${ledger.id}`}
                            className="text-lg font-semibold"
                          >
                            {ledger.name}
                          </Link>
                          <span className="chip">{ledger.type_tag}</span>
                        </div>
                        <p className="muted mt-2 mb-0 text-sm">
                          {stats.totalCount} 笔 · {formatMoney(stats.totalAmount)} ·
                          未回礼 {stats.pendingCount}
                        </p>
                      </div>
                      <div className="action-row flex w-full flex-wrap gap-2 sm:w-auto">
                        <Link
                          href={`/ledgers/${ledger.id}`}
                          className="btn btn-primary"
                        >
                          进入
                        </Link>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => {
                            setEditing(ledger);
                            setModalOpen(true);
                          }}
                        >
                          编辑
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => handleDelete(ledger)}
                        >
                          删除
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <Modal
        open={modalOpen}
        title={editing ? "编辑礼金本" : "创建礼金本"}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
      >
        <LedgerForm
          key={editing?.id || "new"}
          initial={editing || undefined}
          onSubmit={handleSave}
          submitting={saving}
        />
      </Modal>
    </main>
  );
}
