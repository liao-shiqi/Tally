"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { EmptyState, PageHeader } from "@/components/ui";
import { fetchEntries, fetchLedgers, getSessionUser } from "@/lib/api";
import { formatMoney, fuzzyMatchName } from "@/lib/format";
import type { Entry, Ledger } from "@/types";

export default function SearchPage() {
  const [ledgers, setLedgers] = useState<Ledger[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [query, setQuery] = useState("");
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

  const ledgerMap = useMemo(
    () => Object.fromEntries(ledgers.map((l) => [l.id, l])),
    [ledgers]
  );

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return [] as Entry[];
    return entries
      .filter((e) => fuzzyMatchName(e.person_name, q))
      .sort((a, b) => a.person_name.localeCompare(b.person_name, "zh"));
  }, [entries, query]);

  return (
    <main className="app-shell">
      <AppNav />
      <PageHeader
        title="全局搜索"
        subtitle="跨所有礼金本按姓名模糊查找，点击结果进入对应账本"
      />
      <div className="field mb-4">
        <label htmlFor="global-search">姓名</label>
        <input
          id="global-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="输入姓名关键字"
          autoFocus
        />
      </div>

      {loading ? (
        <EmptyState text="加载中…" />
      ) : !query.trim() ? (
        <EmptyState text="输入姓名开始搜索" />
      ) : results.length === 0 ? (
        <EmptyState text="没有找到匹配记录" />
      ) : (
        <div className="card overflow-hidden">
          <ul className="m-0 list-none p-0">
            {results.map((entry) => {
              const ledger = ledgerMap[entry.ledger_id];
              return (
                <li
                  key={entry.id}
                  className="border-b border-[var(--line)] px-4 py-3 last:border-b-0"
                >
                  <Link
                    href={`/ledgers/${entry.ledger_id}`}
                    className="flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <strong>{entry.person_name}</strong>
                      <div className="muted text-sm">
                        {ledger?.name || "未知礼金本"} · {entry.entry_date} ·{" "}
                        {entry.relation}
                      </div>
                    </div>
                    <div className="font-semibold">
                      {formatMoney(Number(entry.amount))}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </main>
  );
}
