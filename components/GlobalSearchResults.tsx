"use client";

import Link from "next/link";
import { useMemo } from "react";
import { EmptyState } from "@/components/ui";
import { formatMoney, fuzzyMatchName } from "@/lib/format";
import type { Entry, Ledger } from "@/types";

export function GlobalSearchBox({
  query,
  onChange,
}: {
  query: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="field mb-4">
      <label htmlFor="home-global-search">搜索姓名</label>
      <input
        id="home-global-search"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder="跨所有礼金本模糊搜索，点击结果进入对应账本"
      />
    </div>
  );
}

export function GlobalSearchResults({
  query,
  ledgers,
  entries,
}: {
  query: string;
  ledgers: Ledger[];
  entries: Entry[];
}) {
  const ledgerMap = useMemo(
    () => Object.fromEntries(ledgers.map((l) => [l.id, l])),
    [ledgers]
  );

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return [] as Entry[];
    return entries
      .filter((e) => fuzzyMatchName(e.person_name, q, e.name_pinyin))
      .sort((a, b) => a.person_name.localeCompare(b.person_name, "zh"));
  }, [entries, query]);

  if (!query.trim()) return null;

  if (results.length === 0) {
    return <EmptyState text="没有找到匹配记录" />;
  }

  return (
    <div className="card mb-4 overflow-hidden">
      <div className="border-b border-[var(--line)] bg-[#eef5f1] px-4 py-2 text-sm font-semibold">
        搜索结果（{results.length}）
      </div>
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
  );
}
