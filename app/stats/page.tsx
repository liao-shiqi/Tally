"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { StatsCharts } from "@/components/StatsCharts";
import { ColorDot, EmptyState, PageHeader, StatCards } from "@/components/ui";
import { fetchEntries, fetchLedgers, getSessionUser } from "@/lib/api";
import { exportAllExcel } from "@/lib/export";
import { computeStats, formatMoney } from "@/lib/format";
import type { Entry, Ledger } from "@/types";

export default function StatsPage() {
  const [ledgers, setLedgers] = useState<Ledger[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const user = getSessionUser();
    if (!user) {
      window.location.href = "/login";
      return;
    }
    const [ls, es] = await Promise.all([
      fetchLedgers(user.id),
      fetchEntries(user.id),
    ]);
    setLedgers(ls);
    setEntries(es);
    setLoading(false);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const allStats = useMemo(() => computeStats(entries), [entries]);

  const perLedger = useMemo(() => {
    return ledgers.map((ledger) => {
      const list = entries.filter((e) => e.ledger_id === ledger.id);
      return { ledger, stats: computeStats(list), entries: list };
    });
  }, [ledgers, entries]);

  const ledgerBars = useMemo(
    () =>
      perLedger.map(({ ledger, stats }) => ({
        name: ledger.name,
        amount: stats.totalAmount,
        color: ledger.color,
      })),
    [perLedger]
  );

  return (
    <main className="app-shell">
      <AppNav />
      <PageHeader
        title="全部统计"
        subtitle="金额分布一目了然，可导出 Excel；模板导入请到「导入」页"
        actions={
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => exportAllExcel(ledgers, entries)}
            disabled={!entries.length}
          >
            导出 Excel
          </button>
        }
      />

      {loading ? (
        <EmptyState text="加载中…" />
      ) : (
        <>
          <StatCards
            items={[
              { label: "总金额", value: formatMoney(allStats.totalAmount) },
              { label: "总人数", value: String(allStats.totalCount) },
              {
                label: "已回礼",
                value: `${allStats.returnedCount} / ${formatMoney(allStats.returnedAmount)}`,
              },
              {
                label: "未回礼",
                value: `${allStats.pendingCount} / ${formatMoney(allStats.pendingAmount)}`,
              },
            ]}
          />

          <StatsCharts ledgerBars={ledgerBars} />

          {perLedger.length === 0 ? (
            <EmptyState text="暂无礼金本" />
          ) : (
            <div className="grid gap-3">
              {perLedger.map(({ ledger, stats }) => (
                <Link
                  key={ledger.id}
                  href={`/ledgers/${ledger.id}`}
                  className="card block overflow-hidden transition hover:-translate-y-0.5"
                >
                  <div
                    className="ledger-stripe"
                    style={{ background: ledger.color }}
                  />
                  <div className="p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <ColorDot color={ledger.color} />
                      <strong>{ledger.name}</strong>
                      <span className="chip">{ledger.type_tag}</span>
                    </div>
                    <p className="muted mt-2 mb-0 text-sm">
                      {stats.totalCount} 笔 · {formatMoney(stats.totalAmount)} · 未回礼{" "}
                      {stats.pendingCount}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
